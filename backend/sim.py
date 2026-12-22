"""Crowd simulation and coach assignment.

All crowd numbers are SIMULATED. Nothing here is connected to a real metro operator.
The base crowd for a train is a repeatable pseudo-random value (same train, same numbers),
shaped like real behaviour: coaches near the stairs fill first, and rush hours are busier.
Assignments made at the gates are added on top, so you can see the crowd being spread out.
"""
import hashlib
from datetime import datetime, timedelta, timezone
from typing import Optional

from sqlalchemy import func
from sqlalchemy.orm import Session

from models import Assignment

IST = timezone(timedelta(hours=5, minutes=30))
HEADWAY = 240  # seconds between trains
MIN_ETA = 30  # a train arriving sooner than this cannot be caught
COACHES = 6
CAPACITY = 250  # passengers per coach (simulated)
STAIR_BIAS = [0.75, 1.25, 1.0, 0.8, 1.2, 0.7]  # coaches 2 and 5 are nearest the stairs

STATIONS = [
    {"id": "kashmere-gate", "en": "Kashmere Gate", "hi": "कश्मीरी गेट"},
    {"id": "chandni-chowk", "en": "Chandni Chowk", "hi": "चांदनी चौक"},
    {"id": "new-delhi", "en": "New Delhi", "hi": "नई दिल्ली"},
    {"id": "rajiv-chowk", "en": "Rajiv Chowk", "hi": "राजीव चौक"},
    {"id": "central-secretariat", "en": "Central Secretariat", "hi": "केंद्रीय सचिवालय"},
    {"id": "hauz-khas", "en": "Hauz Khas", "hi": "हौज़ ख़ास"},
    {"id": "saket", "en": "Saket", "hi": "साकेत"},
    {"id": "huda-city-centre", "en": "Huda City Centre", "hi": "हुडा सिटी सेंटर"},
]
IDS = [s["id"] for s in STATIONS]


def now_ist() -> datetime:
    return datetime.now(IST)


def station_index(station_id: str) -> int:
    return IDS.index(station_id)


def direction_for(origin: str, destination: str) -> str:
    return "down" if station_index(destination) > station_index(origin) else "up"


def toward(direction: str) -> str:
    return IDS[-1] if direction == "down" else IDS[0]


def valid_direction(station_id: str, direction: str) -> bool:
    i = station_index(station_id)
    return not ((direction == "up" and i == 0) or (direction == "down" and i == len(IDS) - 1))


def _unit(*parts: str) -> float:
    digest = hashlib.sha256("|".join(parts).encode()).digest()
    return digest[0] / 255


def gate_coach(station_id: str) -> int:
    """The coach nearest the gate stairs at this station."""
    return 1 + int(_unit("gate", station_id) * COACHES) % COACHES


def exit_coach(station_id: str) -> int:
    """The coach nearest the exit at this station."""
    return 1 + int(_unit("exit", station_id) * COACHES) % COACHES


def next_trains(station_id: str, direction: str, count: int = 3, now: Optional[datetime] = None):
    now = now or now_ist()
    epoch = int(now.timestamp())
    first = ((epoch // HEADWAY) + 1) * HEADWAY
    out = []
    for k in range(count):
        t = first + k * HEADWAY
        out.append({"train_id": f"{direction}:{station_id}:{t}", "eta_seconds": t - epoch})
    return out


def base_fraction(train_id: str, coach: int, rush: bool, hour: int) -> float:
    peak = 1.0 if (rush or 8 <= hour < 11 or 17 <= hour < 21) else 0.5
    noise = 0.75 + 0.35 * _unit(train_id, str(coach))
    return min(1.2, 0.85 * peak * STAIR_BIAS[coach - 1] * noise)


def level(pct: int) -> str:
    return "low" if pct < 60 else "medium" if pct < 85 else "high"


def coach_loads(db: Session, train_id: str, rush: bool, hour: int) -> list:
    rows = (
        db.query(Assignment.coach, func.sum(Assignment.passengers))
        .filter(Assignment.train_id == train_id)
        .group_by(Assignment.coach)
        .all()
    )
    assigned = {coach: int(total) for coach, total in rows}
    loads = []
    for c in range(1, COACHES + 1):
        base = base_fraction(train_id, c, rush, hour) * CAPACITY
        extra = assigned.get(c, 0)
        loads.append(
            {
                "coach": c,
                "base_pct": round(base / CAPACITY * 100),
                "assigned": extra,
                "load_pct": round((base + extra) / CAPACITY * 100),
                "level": level(round((base + extra) / CAPACITY * 100)),
            }
        )
    return loads


def spread(loads: list, key: str) -> int:
    values = [c[key] for c in loads]
    return max(values) - min(values)


def choose_coach(loads: list, gate: int, exit_: int, passengers: int) -> int:
    """Lowest projected crowd, with a small penalty for a long walk along the platform and
    for ending up far from the exit at the destination."""
    extra = passengers / CAPACITY * 100

    def score(c):
        return c["load_pct"] + extra + 4 * abs(c["coach"] - gate) + 2 * abs(c["coach"] - exit_)

    return min(loads, key=score)["coach"]


# ---- rush-hour simulation ----------------------------------------------------
# Runs entirely in memory, so it never touches the live assignment data.

def simulate_rush(station_id: str, passengers: int, seed: int, frames: int = 30) -> dict:
    """A train arrives part-full and `passengers` people board it.
    Without CoachIQ they mostly board the coaches nearest the stairs.
    With CoachIQ each one gets the coach that choose_coach() recommends.
    Returns the coach loads at regular steps for both, so the frontend can animate them."""
    import random

    rng = random.Random(seed)
    train_id = f"sim:{station_id}:{seed}"
    gate = gate_coach(station_id)
    start = [base_fraction(train_id, c, True, 9) * 0.6 * CAPACITY for c in range(1, COACHES + 1)]
    without, guided = start[:], start[:]
    # People without guidance board near the stairs: weight falls off with distance from the gate coach.
    weights = [STAIR_BIAS[c - 1] ** 2 / (1 + abs(c - gate)) for c in range(1, COACHES + 1)]
    dests = [s for s in IDS if s != station_id]
    every = max(1, passengers // frames)

    def pct(loads):
        return [round(x / CAPACITY * 100) for x in loads]

    out = [{"boarded": 0, "without": pct(without), "with": pct(guided)}]
    for i in range(1, passengers + 1):
        without[rng.choices(range(COACHES), weights=weights)[0]] += 1
        dest = rng.choice(dests)
        loads = [{"coach": c + 1, "load_pct": guided[c] / CAPACITY * 100} for c in range(COACHES)]
        guided[choose_coach(loads, gate, exit_coach(dest), 1) - 1] += 1
        if i % every == 0 or i == passengers:
            out.append({"boarded": i, "without": pct(without), "with": pct(guided)})

    last = out[-1]
    return {
        "station": station_id,
        "gate_coach": gate,
        "passengers": passengers,
        "frames": out,
        "spread_without": max(last["without"]) - min(last["without"]),
        "spread_with": max(last["with"]) - min(last["with"]),
        "fullest_without": max(last["without"]),
        "fullest_with": max(last["with"]),
    }

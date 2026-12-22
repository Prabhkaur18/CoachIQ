import os
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from typing import Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

load_dotenv()

import announce  # noqa: E402
import sim  # noqa: E402
from db import Base, SessionLocal, engine, get_db  # noqa: E402
from models import Assignment  # noqa: E402


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Several serverless instances can start at once and race to create the tables.
    # The losers get a harmless 'already exists' error, so we do not let it stop startup.
    try:
        Base.metadata.create_all(engine)
    except Exception as exc:
        print("create_all skipped:", repr(exc)[:200])
    yield


app = FastAPI(title="CoachIQ API", lifespan=lifespan)
origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["*"], allow_headers=["*"])

NOTE = "Simulated data. Not connected to any metro operator."


class AssignIn(BaseModel):
    origin: str
    destination: str
    passengers: int = Field(default=1, ge=1, le=10)
    rush: bool = False


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/stations")
def stations():
    return sim.STATIONS


@app.get("/api/trains")
def trains(
    station: str,
    direction: str = Query(default="down", pattern="^(up|down)$"),
    rush: bool = False,
    db: Session = Depends(get_db),
):
    if station not in sim.IDS:
        raise HTTPException(status_code=404, detail="Unknown station")
    if not sim.valid_direction(station, direction):
        raise HTTPException(status_code=422, detail="No trains run in that direction from this station")
    hour = sim.now_ist().hour
    out = []
    for t in sim.next_trains(station, direction):
        loads = sim.coach_loads(db, t["train_id"], rush, hour)
        out.append(
            {
                **t,
                "coaches": loads,
                "spread_without": sim.spread(loads, "base_pct"),
                "spread_now": sim.spread(loads, "load_pct"),
            }
        )
    return {"station": station, "direction": direction, "toward": sim.toward(direction), "trains": out, "note": NOTE}


@app.post("/api/assign", status_code=201)
def assign(body: AssignIn, db: Session = Depends(get_db)):
    if body.origin not in sim.IDS or body.destination not in sim.IDS:
        raise HTTPException(status_code=404, detail="Unknown station")
    if body.origin == body.destination:
        raise HTTPException(status_code=422, detail="Origin and destination must be different")
    direction = sim.direction_for(body.origin, body.destination)
    hour = sim.now_ist().hour
    train = next(t for t in sim.next_trains(body.origin, direction) if t["eta_seconds"] >= sim.MIN_ETA)
    loads = sim.coach_loads(db, train["train_id"], body.rush, hour)
    busiest = max(loads, key=lambda c: c["load_pct"])
    coach = sim.choose_coach(loads, sim.gate_coach(body.origin), sim.exit_coach(body.destination), body.passengers)
    chosen_before = next(c for c in loads if c["coach"] == coach)["load_pct"]

    db.add(Assignment(train_id=train["train_id"], coach=coach, passengers=body.passengers,
                      origin=body.origin, destination=body.destination))
    # Keep the table small: forget recommendations older than a day.
    db.query(Assignment).filter(Assignment.created_at < datetime.now(timezone.utc) - timedelta(days=1)).delete()
    db.commit()

    after = sim.coach_loads(db, train["train_id"], body.rush, hour)
    return {
        "coach": coach,
        "marker": coach,
        "train": train,
        "toward": sim.toward(direction),
        "direction": direction,
        "stops": abs(sim.station_index(body.destination) - sim.station_index(body.origin)),
        "coaches": after,
        "reason": {
            "chosen_pct": chosen_before,
            "busiest_coach": busiest["coach"],
            "busiest_pct": busiest["load_pct"],
        },
        "note": NOTE,
    }


@app.get("/api/simulate")
def simulate(
    station: str = "rajiv-chowk",
    passengers: int = Query(default=300, ge=30, le=1000),
    seed: int = Query(default=1, ge=0, le=1_000_000),
):
    if station not in sim.IDS:
        raise HTTPException(status_code=404, detail="Unknown station")
    return {**sim.simulate_rush(station, passengers, seed), "note": NOTE}


class AnnounceIn(BaseModel):
    station: str
    direction: str = Field(default="down", pattern="^(up|down)$")
    rush: bool = True


@app.post("/api/announce")
def make_announcement(body: AnnounceIn, db: Session = Depends(get_db)):
    if body.station not in sim.IDS:
        raise HTTPException(status_code=404, detail="Unknown station")
    if not sim.valid_direction(body.station, body.direction):
        raise HTTPException(status_code=422, detail="No trains run in that direction from this station")
    hour = sim.now_ist().hour
    first = next(t for t in sim.next_trains(body.station, body.direction) if t["eta_seconds"] >= sim.MIN_ETA)
    train = {**first, "coaches": sim.coach_loads(db, first["train_id"], body.rush, hour)}
    end = next(s for s in sim.STATIONS if s["id"] == sim.toward(body.direction))
    facts = announce.facts_for(train, end["en"], end["hi"])
    return {**announce.draft(facts), "facts": facts, "note": NOTE}

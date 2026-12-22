"""Platform announcements drafted by an LLM from the live coach loads.

The model only rewrites facts we give it (which coaches are crowded and which have space).
If no API key is set, or the model fails, a fixed template is used instead.
"""
import json
import os

import httpx

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

PROMPT = (
    "You write short platform announcements for a metro station in India. "
    "Use only the facts given. Never invent delays, safety incidents, times or numbers that are not in the facts. "
    "Tone: calm, polite, clear, like a real station announcer. Two sentences at most for each language. "
    "Return JSON only, in this form: {\"en\": \"...\", \"hi\": \"...\"}. The Hindi must be natural Devanagari Hindi, not a word-for-word translation."
)


def facts_for(train: dict, toward_en: str, toward_hi: str) -> dict:
    coaches = train["coaches"]
    crowded = [c["coach"] for c in coaches if c["level"] == "high"]
    roomy = sorted(coaches, key=lambda c: c["load_pct"])[:2]
    return {
        "train_towards_en": toward_en,
        "train_towards_hi": toward_hi,
        "arrives_in_minutes": max(1, round(train["eta_seconds"] / 60)),
        "crowded_coaches": crowded,
        "coaches_with_space": [c["coach"] for c in roomy],
    }


def template(f: dict) -> dict:
    space = " and ".join(str(c) for c in f["coaches_with_space"])
    space_hi = " और ".join(str(c) for c in f["coaches_with_space"])
    mins = f["arrives_in_minutes"]
    unit = "minute" if mins == 1 else "minutes"
    en = f"The next train towards {f['train_towards_en']} arrives in about {mins} {unit}. Coaches {space} have more space, so please spread along the platform."
    hi = f"{f['train_towards_hi']} की ओर जाने वाली अगली ट्रेन लगभग {f['arrives_in_minutes']} मिनट में आएगी। कोच {space_hi} में ज़्यादा जगह है, कृपया पूरे प्लेटफ़ॉर्म पर फैल जाएँ।"
    return {"en": en, "hi": hi}


def draft(f: dict) -> dict:
    key = os.getenv("GROQ_API_KEY")
    if not key:
        return {**template(f), "source": "template"}
    model = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")
    payload = {
        "model": model,
        "temperature": 0.4,
        "max_completion_tokens": 800,
        "response_format": {"type": "json_object"},
        "messages": [{"role": "system", "content": PROMPT}, {"role": "user", "content": json.dumps(f, ensure_ascii=False)}],
    }
    if model.startswith("openai/gpt-oss"):
        payload["reasoning_effort"] = "low"
    try:
        r = httpx.post(GROQ_URL, headers={"Authorization": f"Bearer {key}"}, json=payload, timeout=25)
        r.raise_for_status()
        data = json.loads(r.json()["choices"][0]["message"]["content"])
        if data.get("en") and data.get("hi"):
            return {"en": data["en"].strip(), "hi": data["hi"].strip(), "source": "ai"}
    except Exception as exc:
        print("announcement fallback:", repr(exc)[:200])
    return {**template(f), "source": "template"}

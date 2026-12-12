# CoachIQ

A crowd-spreading demo for metro platforms. At the gate, a passenger enters a destination and CoachIQ recommends which coach of the next train to board, so the crowd spreads along the whole train instead of piling up near the stairs.

**This is a simulation.** Crowd levels are generated, not measured, and the project is not connected to any metro operator. Station names are real, but the line and the timetable are simplified.

## Features

- **Gate screen:** pick a destination and the number of passengers, then get a coach, a platform marker and the next train's arrival time.
- **Operations view:** live crowd per coach for the next three trains, plus how uneven the crowd is with and without CoachIQ.
- **English and Hindi** (हिंदी) throughout.

## How it works

1. Each train gets a repeatable simulated crowd. Coaches near the stairs fill first, and rush hours are busier.
2. For a passenger, CoachIQ scores each coach: current crowd, plus a small penalty for a long walk along the platform and for ending up far from the exit at the destination.
3. The lowest score wins. The recommendation is saved, so the next passenger sees the effect of the last one.

## Stack

- Frontend: React, Vite
- Backend: FastAPI, SQLAlchemy (SQLite locally, Postgres in production)

## Run locally

Backend:

```bash
cd backend
python -m venv venv
source venv/Scripts/activate   # on Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

Frontend (in a second terminal):

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Limitations

- All crowd data is simulated. Real use would need live data, for example from gate counts or train load sensors.
- Coach capacity, headway and crowd shape are fixed assumptions.
- Recommendations assume passengers follow them.

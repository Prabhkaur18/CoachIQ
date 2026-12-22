# CoachIQ

A crowd-spreading demo for metro platforms. At the gate, a passenger enters a destination and CoachIQ recommends which coach of the next train to board, so the crowd spreads along the whole train instead of piling up near the stairs.

**This is a simulation.** Crowd levels are generated, not measured, and the project is not connected to any metro operator. Station names are real, but the line and the timetable are simplified.

**Live demo:** https://coach-iq-one.vercel.app

> The backend runs on a free tier, so the first request after a quiet period can take a few seconds.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/gate-result.png" alt="Gate screen showing the recommended coach, platform marker and the crowd in each coach"></td>
    <td width="50%"><img src="docs/gate-hindi.png" alt="Gate screen in Hindi"></td>
  </tr>
  <tr>
    <td align="center"><sub>Gate screen: coach, marker and crowd per coach</sub></td>
    <td align="center"><sub>The same screen in Hindi (हिंदी)</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/ops.png" alt="Operations view with crowd per coach for the next three trains"></td>
    <td width="50%"><img src="docs/home.png" alt="CoachIQ home page"></td>
  </tr>
  <tr>
    <td align="center"><sub>Operations view: next three trains</sub></td>
    <td align="center"><sub>Home</sub></td>
  </tr>
</table>

## Features

- **Gate screen:** pick a destination and the number of passengers, then get a coach, a platform marker and the next train's arrival time.
- **Rush-hour simulation:** watch 300 passengers board a part-full train, side by side without and with CoachIQ. The gap between the fullest and emptiest coach typically falls from about 55–70 points to about 10.
- **Operations view:** live crowd per coach for the next three trains, plus how uneven the crowd is with and without CoachIQ.
- **AI platform announcements:** one click drafts a short announcement in English and Hindi from the live coach loads (Groq LLM). The model only rewrites the facts it is given, and a fixed template is used if the AI is unavailable.
- **English and Hindi** (हिंदी) throughout.

## How it works

1. Each train gets a repeatable simulated crowd. Coaches near the stairs fill first, and rush hours are busier.
2. For a passenger, CoachIQ scores each coach: current crowd, plus a small penalty for a long walk along the platform and for ending up far from the exit at the destination.
3. The lowest score wins. The recommendation is saved, so the next passenger sees the effect of the last one.

The effect grows with the number of passengers who follow the recommendations. In the rush-hour simulation (300 passengers boarding a part-full train at Rajiv Chowk), the gap between the fullest and the emptiest coach falls from 72 points without guidance to 10 points with CoachIQ.

4. For announcements, the backend turns the next train's loads into a few facts (crowded coaches, coaches with space, arrival time) and asks the LLM to phrase them for a station announcer in both languages.

## Stack

- Frontend: React, Vite
- Backend: FastAPI, SQLAlchemy (SQLite locally, Postgres in production)
- AI: Groq API for announcements (set `GROQ_API_KEY`, optional `GROQ_MODEL`)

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

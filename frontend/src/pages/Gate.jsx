import { useEffect, useState } from "react";
import { api } from "../api.js";
import CoachStrip from "../components/CoachStrip.jsx";
import { useLang } from "../i18n.jsx";

export default function Gate() {
  const { t, name } = useLang();
  const [stations, setStations] = useState([]);
  const [origin, setOrigin] = useState(localStorage.getItem("cq_origin") || "rajiv-chowk");
  const [dest, setDest] = useState("");
  const [n, setN] = useState(1);
  const [rush, setRush] = useState(true);
  const [res, setRes] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { api("/api/stations").then(setStations).catch((e) => setErr(e.message)); }, []);
  useEffect(() => {
    localStorage.setItem("cq_origin", origin);
    setRes(null);
    if (dest === origin) setDest("");
  }, [origin]); // eslint-disable-line react-hooks/exhaustive-deps

  const byId = Object.fromEntries(stations.map((s) => [s.id, s]));

  async function go() {
    setBusy(true);
    setErr("");
    try {
      setRes(await api("/api/assign", { method: "POST", body: { origin, destination: dest, passengers: n, rush } }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  function reset() { setRes(null); setDest(""); setN(1); }

  const eta = res ? (res.train.eta_seconds >= 60 ? t("inMin", { m: Math.floor(res.train.eta_seconds / 60) }) : t("inSec", { s: res.train.eta_seconds })) : "";
  const chosen = res && res.coaches.find((c) => c.coach === res.coach);

  return (
    <div className="page">
      {!res && (
        <>
          <label className="field">{t("gateAt")}
            <select value={origin} onChange={(e) => setOrigin(e.target.value)}>
              {stations.map((s) => <option key={s.id} value={s.id}>{name(s)}</option>)}
            </select>
          </label>
          <h1>{t("whereTo")}</h1>
          <div className="dests" role="group" aria-label={t("whereTo")}>
            {stations.filter((s) => s.id !== origin).map((s) => (
              <button key={s.id} className={`dest ${dest === s.id ? "on" : ""}`} aria-pressed={dest === s.id} onClick={() => setDest(s.id)}>{name(s)}</button>
            ))}
          </div>
          <div className="row">
            <span>{t("passengers")}</span>
            <button className="step" aria-label="−" onClick={() => setN(Math.max(1, n - 1))}>−</button>
            <b className="count" aria-live="polite">{n}</b>
            <button className="step" aria-label="+" onClick={() => setN(Math.min(10, n + 1))}>+</button>
            <label className="check"><input type="checkbox" checked={rush} onChange={(e) => setRush(e.target.checked)} /> {t("rush")}</label>
          </div>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn big" disabled={!dest || busy} onClick={go}>{busy ? t("loading") : t("getCoach")}</button>
        </>
      )}
      {res && (
        <div className="result" aria-live="polite">
          <p className="soft">{t("boardCoach")}</p>
          <div className="bignum">{res.coach}</div>
          <p className="marker">{t("standAt", { n: res.marker })}</p>
          <p>{t("nextTrain", { s: name(byId[res.toward]) })} · <b>{eta}</b></p>
          <p className={`pill ${chosen.level}`}>{t(chosen.level)}</p>
          <CoachStrip coaches={res.coaches} chosen={res.coach} />
          {res.reason.busiest_coach !== res.coach && (
            <p className="mut">{t("why", { a: res.coach, x: res.reason.chosen_pct, b: res.reason.busiest_coach, y: res.reason.busiest_pct })}</p>
          )}
          <button className="btn big" onClick={reset}>{t("next")}</button>
        </div>
      )}
    </div>
  );
}

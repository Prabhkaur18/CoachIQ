import { useEffect, useState } from "react";
import { api } from "../api.js";
import CoachStrip from "../components/CoachStrip.jsx";
import { useLang } from "../i18n.jsx";

export default function Ops() {
  const { t, name } = useLang();
  const [stations, setStations] = useState([]);
  const [station, setStation] = useState("rajiv-chowk");
  const [direction, setDirection] = useState("down");
  const [rush, setRush] = useState(true);
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => { api("/api/stations").then(setStations).catch((e) => setErr(e.message)); }, []);
  const idx = stations.findIndex((s) => s.id === station);
  const canDown = idx !== stations.length - 1;
  const canUp = idx !== 0;
  useEffect(() => {
    if (!stations.length) return;
    if (direction === "down" && !canDown) setDirection("up");
    if (direction === "up" && !canUp) setDirection("down");
  }, [station, stations]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!stations.length) return;
    let live = true;
    const load = () =>
      api(`/api/trains?station=${station}&direction=${direction}&rush=${rush}`)
        .then((d) => { if (live) { setData(d); setErr(""); } })
        .catch((e) => live && setErr(e.message));
    load();
    const timer = setInterval(load, 5000);
    return () => { live = false; clearInterval(timer); };
  }, [station, direction, rush, stations]);

  const byId = Object.fromEntries(stations.map((s) => [s.id, s]));
  const towardName = (dir) => name(byId[dir === "down" ? stations[stations.length - 1]?.id : stations[0]?.id]);

  return (
    <div className="page">
      <h1>{t("opsTitle")}</h1>
      <div className="controls">
        <label className="field">{t("station")}
          <select value={station} onChange={(e) => setStation(e.target.value)}>
            {stations.map((s) => <option key={s.id} value={s.id}>{name(s)}</option>)}
          </select>
        </label>
        <div className="seg" role="group" aria-label={t("direction")}>
          <button aria-pressed={direction === "down"} disabled={!canDown} onClick={() => setDirection("down")}>{t("towards", { s: towardName("down") })}</button>
          <button aria-pressed={direction === "up"} disabled={!canUp} onClick={() => setDirection("up")}>{t("towards", { s: towardName("up") })}</button>
        </div>
        <label className="check"><input type="checkbox" checked={rush} onChange={(e) => setRush(e.target.checked)} /> {t("rush")}</label>
      </div>
      <p className="mut">{t("refresh")}</p>
      {err && <p className="err" role="alert">{err}</p>}
      {!data && !err && <p className="mut">{t("loading")}</p>}
      {data && data.trains.map((tr) => (
        <section key={tr.train_id} className="card">
          <p><b>{tr.eta_seconds >= 60 ? t("inMin", { m: Math.floor(tr.eta_seconds / 60) }) : t("inSec", { s: tr.eta_seconds })}</b></p>
          <CoachStrip coaches={tr.coaches} showSent />
          <p className="mut">{t("imbalance", { a: tr.spread_without, b: tr.spread_now })}</p>
        </section>
      ))}
    </div>
  );
}

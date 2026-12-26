import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import CoachStrip from "../components/CoachStrip.jsx";
import { useLang } from "../i18n.jsx";

export default function Home() {
  const { t, name } = useLang();
  const [board, setBoard] = useState(null);
  const [sim, setSim] = useState(null);
  const [stations, setStations] = useState([]);

  useEffect(() => {
    api("/api/stations").then(setStations).catch(() => {});
    const load = () => api("/api/trains?station=rajiv-chowk&direction=down&rush=true").then(setBoard).catch(() => {});
    load();
    const id = setInterval(load, 8000);
    api("/api/simulate?station=rajiv-chowk&passengers=300&seed=7").then(setSim).catch(() => {});
    return () => clearInterval(id);
  }, []);

  const next = board?.trains[0];
  const toward = stations.find((s) => s.id === board?.toward);
  const eta = next ? (next.eta_seconds >= 60 ? t("inMin", { m: Math.floor(next.eta_seconds / 60) }) : t("inSec", { s: next.eta_seconds })) : "";

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <h1>{t("heroTitle")}</h1>
          <p className="lead">{t("heroText")}</p>
          <div className="row">
            <Link className="btn grad" to="/gate">{t("tryGate")}</Link>
            <Link className="btn ghost" to="/simulate">{t("seeSim")}</Link>
          </div>
        </div>
        <div className="pids" aria-label={t("heroKicker")}>
          <p className="pids-top">{t("heroKicker")}</p>
          <p className="pids-line">
            <span>{next ? t("nextTrain", { s: name(toward) }) : t("loading")}</span>
            <b>{eta}</b>
          </p>
          {next ? <CoachStrip coaches={next.coaches} /> : <div className="train-skeleton" />}
        </div>
      </section>

      <section>
        <h2>{t("how")}</h2>
        <ol className="steps">
          <li>{t("step1")}</li>
          <li>{t("step2")}</li>
          <li>{t("step3")}</li>
        </ol>
      </section>

      {sim && (
        <section className="teaser">
          <p>{t("simTeaser", { a: sim.spread_without, b: sim.spread_with })}</p>
          <Link className="btn outline" to="/simulate">{t("seeSim")}</Link>
        </section>
      )}
    </div>
  );
}

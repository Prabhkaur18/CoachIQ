import { useEffect, useRef, useState } from "react";
import { api } from "../api.js";
import CoachStrip from "../components/CoachStrip.jsx";
import { useLang } from "../i18n.jsx";

const N = 300;
const toCoaches = (arr) => arr.map((p, i) => ({ coach: i + 1, load_pct: p }));
const gap = (arr) => Math.max(...arr) - Math.min(...arr);

export default function Simulate() {
  const { t, name } = useLang();
  const [stations, setStations] = useState([]);
  const [station, setStation] = useState("rajiv-chowk");
  const [run, setRun] = useState(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const timer = useRef(null);

  useEffect(() => { api("/api/stations").then(setStations).catch((e) => setErr(e.message)); }, []);
  useEffect(() => () => clearInterval(timer.current), []);

  async function start() {
    clearInterval(timer.current);
    setBusy(true);
    setErr("");
    try {
      const seed = Math.floor(Math.random() * 100000);
      const r = await api(`/api/simulate?station=${station}&passengers=${N}&seed=${seed}`);
      setRun(r);
      setStep(0);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) setStep(r.frames.length - 1);
      else timer.current = setInterval(() => setStep((s) => { if (s >= r.frames.length - 1) { clearInterval(timer.current); return s; } return s + 1; }), 110);
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  const f = run ? run.frames[step] : null;
  const done = run && step === run.frames.length - 1;

  return (
    <div className="page">
      <h1>{t("simTitle")}</h1>
      <p className="lead">{t("simText", { n: N })}</p>
      <div className="row">
        <label className="field inline">{t("stationLabel")}
          <select value={station} onChange={(e) => { setStation(e.target.value); setRun(null); }}>
            {stations.map((s) => <option key={s.id} value={s.id}>{name(s)}</option>)}
          </select>
        </label>
        <button className="btn" onClick={start} disabled={busy}>{busy ? t("loading") : run ? t("runAgain") : t("runSim")}</button>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      {f && (
        <>
          <p className="counter" aria-live="off">{t("boarded", { n: f.boarded, t: run.passengers })}</p>
          <div className="compare">
            <section className="panel">
              <h2>{t("without")}</h2>
              <CoachStrip coaches={toCoaches(f.without)} compact />
              <dl className="stats">
                <div><dt>{t("gap")}</dt><dd>{t("points", { n: gap(f.without) })}</dd></div>
                <div><dt>{t("fullest")}</dt><dd>{Math.max(...f.without)}%</dd></div>
              </dl>
            </section>
            <section className="panel good">
              <h2>{t("withIQ")}</h2>
              <CoachStrip coaches={toCoaches(f.with)} compact />
              <dl className="stats">
                <div><dt>{t("gap")}</dt><dd>{t("points", { n: gap(f.with) })}</dd></div>
                <div><dt>{t("fullest")}</dt><dd>{Math.max(...f.with)}%</dd></div>
              </dl>
            </section>
          </div>
          {done && <p className="verdict" role="status">{t("simDone", { a: run.spread_without, b: run.spread_with })}</p>}
        </>
      )}
    </div>
  );
}

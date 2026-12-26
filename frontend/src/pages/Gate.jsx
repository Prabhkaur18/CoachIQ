import { useEffect, useState } from "react";
import { api } from "../api.js";
import CoachStrip from "../components/CoachStrip.jsx";
import { useLang } from "../i18n.jsx";

const pad = (n) => String(n).padStart(2, "0");
const hhmm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const avg = (cs) => cs.reduce((a, c) => a + c.load_pct, 0) / cs.length;


const CardIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h2M12 15h3" />
  </svg>
);

function useNow(ms) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), ms); return () => clearInterval(id); }, [ms]);
  return now;
}

// Three dots per coach, as on the station screen: blue = seats, amber = standing, red = full.
function Dots({ level, mine }) {
  const kinds = mine ? ["yours", "yours", "empty"]
    : level === "high" ? ["full", "full", "full"]
    : level === "medium" ? ["free", "standing", "empty"]
    : ["free", "free", "empty"];
  return <span className="cdots" aria-hidden="true">{kinds.map((k, i) => <i key={i} className={`dot ${k}`} />)}</span>;
}

export default function Gate() {
  const { t, name, num, lang } = useLang();
  const now = useNow(1000);
  const [step, setStep] = useState("welcome");
  const [stations, setStations] = useState([]);
  const [origin, setOrigin] = useState(localStorage.getItem("cq_origin") || "rajiv-chowk");
  const [dest, setDest] = useState("");
  const [n, setN] = useState(1);
  const [rush, setRush] = useState(true);
  const [res, setRes] = useState(null);
  const [trains, setTrains] = useState(null);
  const [arrive, setArrive] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { api("/api/stations").then(setStations).catch((e) => setErr(e.message)); }, []);
  useEffect(() => {
    localStorage.setItem("cq_origin", origin);
    if (dest === origin) setDest("");
  }, [origin]); // eslint-disable-line react-hooks/exhaustive-deps

  const byId = Object.fromEntries(stations.map((s) => [s.id, s]));

  async function go() {
    setBusy(true);
    setErr("");
    try {
      const r = await api("/api/assign", { method: "POST", body: { origin, destination: dest, passengers: n, rush } });
      setRes(r);
      setArrive(Date.now() + r.train.eta_seconds * 1000);
      setStep("result");
      api(`/api/trains?station=${origin}&direction=${r.direction}&rush=${rush}`).then((d) => setTrains({ base: Date.now(), list: d.trains })).catch(() => setTrains({ base: Date.now(), list: [] }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }
  function reset() { setRes(null); setTrains(null); setDest(""); setN(1); setStep("welcome"); }

  const left = arrive ? Math.max(0, Math.round((arrive - now.getTime()) / 1000)) : 0;
  const countdown = left >= 60 ? t("mins", { m: num(Math.floor(left / 60)), s: num(left % 60) }) : t("secs", { s: num(left) });
  const here = byId[origin];

  return (
    <div className="page">
      <div className="gate-frame">
        <div className={`gate-screen ${step === "welcome" ? "is-welcome" : ""}`}>
          <div className="gate-top">
            <div>
              <p className="gate-station">{name(here)}</p>
              {lang === "en" && here && <p className="gate-station-hi" lang="hi">{here.hi}</p>}
            </div>
            <p className="gate-clock" aria-label="Time">{hhmm(now)}</p>
          </div>

          {step === "welcome" && (
            <div className="welcome">
              <p className="namaste">{t("namaste")}</p>
              <p className="namaste-sub">{t("welcomeSub")}</p>
              <button className="tap" onClick={() => setStep("dest")}>
                <span className="tap-ring" aria-hidden="true" />
                <span className="tap-ring r2" aria-hidden="true" />
                <span className="mini-card" aria-hidden="true">
                  <i className="mc-chip" /><b>METRO</b><em>•••• 4821</em>
                </span>
                <span className="tap-en">{t("tapCard")}</span>
                <span className="tap-sub">{t("tapSub")}</span>
              </button>
              <label className="field inline small-field">{t("gateAt")}
                <select className="pill-select" value={origin} onChange={(e) => setOrigin(e.target.value)}>
                  {stations.map((s) => <option key={s.id} value={s.id}>{name(s)}</option>)}
                </select>
              </label>
              {stations.length > 0 && (() => {
                const i = Math.max(0, stations.findIndex((s) => s.id === origin));
                const start = Math.min(Math.max(0, i - 2), Math.max(0, stations.length - 5));
                const win = stations.slice(start, start + 5);
                return (
                  <div className="route-strip" aria-hidden="true">
                    <div className="rs-line" />
                    <div className="rs-stops">
                      {win.map((s) => (
                        <div key={s.id} className={`rs-stop ${s.id === origin ? "here" : ""}`}>
                          <span className="rs-dot" /><span className="rs-name">{name(s)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {step === "dest" && (
            <div className="gate-body">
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
            </div>
          )}

          {step === "result" && res && (
            <div className="gate-result" aria-live="polite">
              <div className="route">
                <span><b>{name(here)}</b></span>
                <span className="route-arrow" aria-hidden="true">→</span>
                <span><b>{name(byId[dest])}</b></span>
              </div>

              <div className="metrocard">
                <span className="mc-chip" aria-hidden="true" />
                <div className="grow">
                  <p className="mc-label">{t("cardLabel")}</p>
                  <p className="mc-num">•••• 4821</p>
                  <p className="mc-bal">{t("balance")}</p>
                </div>
                <div className="mc-assigned"><span>{t("assigned")}</span><b>C{res.coach}</b></div>
              </div>

              <p className="sec">{t("yourAssign")}</p>
              <div className="coachblock">
                <div className="cb-left">
                  <p className="cb-lbl">{t("coachLbl")}</p>
                  <p className="cb-num">C{res.coach}</p>
                </div>
                <div className="cb-right">
                  <p className="cb-sub">{t("standAt", { n: res.marker })}</p>
                  {res.reason.busiest_coach !== res.coach && (
                    <p className="mut small">{t("why", { a: res.coach, x: res.reason.chosen_pct, b: res.reason.busiest_coach, y: res.reason.busiest_pct })}</p>
                  )}
                </div>
              </div>

              <p className="sec">{t("coachLoad")}</p>
              <div className="gate-train"><div className="train-in" key={res.train.train_id + res.coach}><CoachStrip coaches={res.coaches} chosen={res.coach} /></div></div>
              <div className="legend">
                <span><i className="sq yours" />{t("legYours")}</span>
                <span><i className="sq free" />{t("legFree")}</span>
                <span><i className="sq standing" />{t("legStanding")}</span>
                <span><i className="sq full" />{t("legFull")}</span>
              </div>

              <p className="sec">{t("upcoming")}</p>
              <div className="trainlist">
                {!trains && <p className="mut">{t("loading")}</p>}
                {trains && trains.list.map((tr) => {
                  const mine = tr.train_id === res.train.train_id;
                  const at = new Date(trains.base + tr.eta_seconds * 1000);
                  const mins = Math.max(0, Math.round((at.getTime() - now.getTime()) / 60000));
                  const pill = mine ? ["mine", t("yourTrain")] : avg(tr.coaches) < 75 ? ["free", t("seatsFree")] : ["filling", t("filling")];
                  return (
                    <div key={tr.train_id} className={`trainrow ${mine ? "mine" : ""}`}>
                      <p className="tr-time">{hhmm(at)}</p>
                      <div className="grow">
                        <p className="tr-dest">{t("towards", { s: name(byId[res.toward]) })}</p>
                        <p className="mut small">{t("stopsN", { n: res.stops })}</p>
                      </div>
                      <div className="tr-right">
                        <span className={`tpill ${pill[0]}`}>{pill[1]}</span>
                        <p className="tr-cd">{mine ? t("arriving", { t: countdown }) : t("inMinShort", { m: num(mins) })}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="gate-bottom">
                <span className="linepill">{res.direction === "down" ? t("lineDown") : t("lineUp")}</span>
                <button className="btn" onClick={reset}>{t("next")}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

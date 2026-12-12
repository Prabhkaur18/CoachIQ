import { useLang } from "../i18n.jsx";

export default function CoachStrip({ coaches, chosen, showSent = false }) {
  const { t } = useLang();
  return (
    <div className="strip" role="list">
      {coaches.map((c) => (
        <div
          key={c.coach}
          role="listitem"
          className={`coach ${c.level} ${chosen === c.coach ? "chosen" : ""}`}
          aria-label={`${t("coachWord")} ${c.coach}, ${c.load_pct}%, ${t(c.level)}`}
        >
          <span className="cn">{c.coach}</span>
          <span className="cp">{c.load_pct}%</span>
          {showSent && c.assigned > 0 && <span className="cs">{t("sent", { n: c.assigned })}</span>}
          {chosen === c.coach && <span className="you" aria-hidden="true">▲</span>}
        </div>
      ))}
    </div>
  );
}

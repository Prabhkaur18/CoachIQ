import { useLang } from "../i18n.jsx";

const levelOf = (pct) => (pct < 60 ? "low" : pct < 85 ? "medium" : "high");

// A train drawn as connected coaches. Each coach fills from the bottom with its crowd level.
export default function CoachStrip({ coaches, chosen, showSent = false, compact = false }) {
  const { t } = useLang();
  return (
    <div className={`train ${compact ? "compact" : ""}`} role="list">
      {coaches.map((c, i) => {
        const level = c.level || levelOf(c.load_pct);
        return (
          <div
            key={c.coach}
            role="listitem"
            className={`car ${level} ${chosen === c.coach ? "chosen" : ""} ${i === 0 ? "front" : ""} ${i === coaches.length - 1 ? "rear" : ""}`}
            aria-label={`${t("coachWord")} ${c.coach}, ${c.load_pct}%, ${t(level)}`}
          >
            <span className="fill" style={{ height: `${Math.min(100, c.load_pct)}%` }} />
            <span className="cn">{c.coach}</span>
            <span className="cp">{c.load_pct}%</span>
            {showSent && c.assigned > 0 && <span className="cs">{t("sent", { n: c.assigned })}</span>}
            {chosen === c.coach && <span className="you">{t("you")}</span>}
          </div>
        );
      })}
    </div>
  );
}

import { Link } from "react-router-dom";
import { useLang } from "../i18n.jsx";

export default function Home() {
  const { t } = useLang();
  return (
    <div className="page">
      <section className="hero">
        <h1>{t("heroTitle")}</h1>
        <p>{t("heroText")}</p>
        <div className="row">
          <Link className="btn" to="/gate">{t("tryGate")}</Link>
          <Link className="btn outline" to="/ops">{t("viewOps")}</Link>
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
    </div>
  );
}

import { NavLink, Route, Routes } from "react-router-dom";
import { useLang } from "./i18n.jsx";
import Home from "./pages/Home.jsx";
import Gate from "./pages/Gate.jsx";
import Ops from "./pages/Ops.jsx";
import Simulate from "./pages/Simulate.jsx";

export default function App() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="app">
      <header className="head">
        <NavLink to="/" className="brand" end>
          <span className="logo-frame"><svg className="brand-icon" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#470A38" />
            <path d="M10 20 h30 a14 14 0 0 1 14 14 v4 a4 4 0 0 1 -4 4 h-40 z" fill="#FFFFFF" /><rect x="14" y="25" width="8" height="7" rx="1.5" fill="#470A38" /><rect x="25" y="25" width="8" height="7" rx="1.5" fill="#470A38" /><path d="M37 25 h4 a8 8 0 0 1 7 7 v0 h-11 z" fill="#470A38" /><rect x="10" y="36" width="40" height="2" fill="#470A38" /><line x1="8" y1="47" x2="54" y2="47" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </svg></span>
          <span>Coach<span>IQ</span></span>
        </NavLink>
        <nav aria-label="Main">
          <NavLink to="/" end>{t("home")}</NavLink>
          <NavLink to="/gate">{t("gate")}</NavLink>
          <NavLink to="/simulate">{t("nav_sim")}</NavLink>
          <NavLink to="/ops">{t("ops")}</NavLink>
        </nav>
        <div className="lang" role="group" aria-label={t("language")}>
          <button aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
          <button aria-pressed={lang === "hi"} onClick={() => setLang("hi")}>हिंदी</button>
        </div>
      </header>
      <p className="sim">{t("simNote")}</p>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/gate" element={<Gate />} />
          <Route path="/ops" element={<Ops />} />
          <Route path="/simulate" element={<Simulate />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
    </div>
  );
}

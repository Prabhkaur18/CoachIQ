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
          <svg className="brand-icon" viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#470A38" />
            <g fill="#F1F2F0"><rect x="6" y="22" width="9" height="20" rx="2" /><rect x="18" y="22" width="9" height="20" rx="2" /><rect x="30" y="22" width="9" height="20" rx="2" /><rect x="42" y="22" width="9" height="20" rx="2" /><rect x="54" y="22" width="5" height="20" rx="2" /></g>
          </svg>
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

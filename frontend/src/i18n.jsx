import { createContext, useContext, useEffect, useState } from "react";

const DICT = {
  en: {
    home: "Home", gate: "Gate screen", ops: "Operations",
    heroTitle: "Spread the crowd, ride easier",
    heroText: "CoachIQ tells each passenger which coach to board, so the crowd spreads along the whole train instead of piling up near the stairs.",
    tryGate: "Try the gate screen", viewOps: "See the operations view",
    how: "How it works",
    step1: "The passenger taps in at the gate and picks a destination.",
    step2: "CoachIQ checks how full each coach of the next train is.",
    step3: "The gate screen shows the least crowded coach that is also easy to reach.",
    simNote: "Simulated demo. Not connected to any metro operator.",
    gateAt: "This gate is at", whereTo: "Where are you going?", passengers: "Passengers",
    getCoach: "Show my coach", boardCoach: "Board coach", standAt: "Stand at platform marker {n}",
    nextTrain: "Next train towards {s}", inMin: "in {m} min", inSec: "in {s} sec",
    why: "Coach {a} is {x}% full right now. Coach {b} is {y}% full.",
    low: "Low crowd", medium: "Moderate crowd", high: "Crowded",
    rush: "Rush hour (demo)", next: "Next passenger", coachWord: "Coach",
    opsTitle: "Operations view", station: "Station", direction: "Direction", towards: "Towards {s}",
    imbalance: "Imbalance without CoachIQ: {a} points. With CoachIQ: {b} points.",
    sent: "+{n} sent", loading: "Loading…", refresh: "Updates every 5 seconds", language: "Language",
  },
  hi: {
    home: "होम", gate: "गेट स्क्रीन", ops: "संचालन",
    heroTitle: "भीड़ बाँटें, सफ़र आसान बनाएँ",
    heroText: "कोचआईक्यू हर यात्री को बताता है कि किस कोच में चढ़ें, ताकि भीड़ सीढ़ियों के पास जमा होने के बजाय पूरी ट्रेन में बँट जाए।",
    tryGate: "गेट स्क्रीन आज़माएँ", viewOps: "संचालन दृश्य देखें",
    how: "यह कैसे काम करता है",
    step1: "यात्री गेट पर प्रवेश करके अपना गंतव्य चुनता है।",
    step2: "कोचआईक्यू अगली ट्रेन के हर कोच की भीड़ देखता है।",
    step3: "गेट स्क्रीन सबसे कम भीड़ वाला और आसानी से पहुँचने लायक कोच दिखाती है।",
    simNote: "यह एक सिम्युलेटेड डेमो है। किसी मेट्रो संचालक से जुड़ा नहीं है।",
    gateAt: "यह गेट यहाँ है", whereTo: "आप कहाँ जा रहे हैं?", passengers: "यात्री",
    getCoach: "मेरा कोच दिखाएँ", boardCoach: "इस कोच में चढ़ें", standAt: "प्लेटफ़ॉर्म पर मार्कर {n} पर खड़े हों",
    nextTrain: "{s} की ओर अगली ट्रेन", inMin: "{m} मिनट में", inSec: "{s} सेकंड में",
    why: "कोच {a} अभी {x}% भरा है। कोच {b} {y}% भरा है।",
    low: "कम भीड़", medium: "सामान्य भीड़", high: "ज़्यादा भीड़",
    rush: "भीड़ का समय (डेमो)", next: "अगला यात्री", coachWord: "कोच",
    opsTitle: "संचालन दृश्य", station: "स्टेशन", direction: "दिशा", towards: "{s} की ओर",
    imbalance: "कोचआईक्यू के बिना असंतुलन: {a} अंक। कोचआईक्यू के साथ: {b} अंक।",
    sent: "+{n} भेजे गए", loading: "लोड हो रहा है…", refresh: "हर 5 सेकंड में अपडेट", language: "भाषा",
  },
};

const Ctx = createContext(null);
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(localStorage.getItem("cq_lang") || "en");
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = (l) => { setLangState(l); localStorage.setItem("cq_lang", l); };
  const t = (key, vars = {}) => {
    let s = DICT[lang][key] ?? DICT.en[key] ?? key;
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
    return s;
  };
  const name = (st) => (st ? (lang === "hi" ? st.hi : st.en) : "");
  return <Ctx.Provider value={{ lang, setLang, t, name }}>{children}</Ctx.Provider>;
}

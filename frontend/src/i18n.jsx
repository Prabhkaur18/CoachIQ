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
    namaste: "Namaste", welcomeSub: "Welcome to the metro", tapCard: "Tap card here", tapSub: "Simulated card reader",
    sampleCard: "Smart card ···· 4821", cardLabel: "Metro smart card · sample", balance: "Balance: ₹148.50", sampleTag: "Sample card, demo only", assigned: "Assigned",
    coachLbl: "Coach", yourAssign: "Your assignment", coachLoad: "Coach load", upcoming: "Upcoming trains",
    legYours: "Yours", legFree: "Seats free", legStanding: "Standing", legFull: "Full",
    towards: "Towards {s}", stopsN: "{n} stops", yourTrain: "Your train", seatsFree: "Seats free", filling: "Filling fast",
    arriving: "Arriving in {t}", mins: "{m}m {s}s", secs: "{s}s", inMinShort: "In {m} min",
    lineDown: "Yellow Line · Southbound", lineUp: "Yellow Line · Northbound",

    you: "You", nav_sim: "Rush hour",
    heroKicker: "Live at Rajiv Chowk (simulated)",
    simTitle: "Watch a rush hour",
    simText: "A part-full train pulls in and {n} people board it. On the left they crowd the coaches nearest the stairs. On the right each one follows CoachIQ.",
    runSim: "Run rush hour", runAgain: "Run again", without: "Without CoachIQ", withIQ: "With CoachIQ",
    boarded: "{n} of {t} passengers boarded", gap: "Gap between fullest and emptiest coach", fullest: "Fullest coach",
    points: "{n} points", simDone: "CoachIQ cut the gap from {a} to {b} points.",
    simTeaser: "In a simulated rush hour with 300 passengers, CoachIQ cut the gap between the fullest and emptiest coach from {a} to {b} points.",
    seeSim: "Watch the simulation",
    announceTitle: "Platform announcement", announceBtn: "Draft announcement", announcing: "Drafting…",
    announceAi: "Written by AI from the coach loads above. Check before broadcasting.", announceTpl: "Written from a fixed template.",
    stationLabel: "Station",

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
    namaste: "नमस्ते", welcomeSub: "मेट्रो में आपका स्वागत है", tapCard: "कार्ड यहाँ टैप करें", tapSub: "सिम्युलेटेड कार्ड रीडर",
    sampleCard: "स्मार्ट कार्ड ···· 4821", cardLabel: "मेट्रो स्मार्ट कार्ड · नमूना", balance: "शेष राशि: ₹148.50", sampleTag: "नमूना कार्ड, केवल डेमो", assigned: "आवंटित",
    coachLbl: "डिब्बा", yourAssign: "आपका आवंटन", coachLoad: "डिब्बों की स्थिति", upcoming: "आगामी ट्रेनें",
    legYours: "आपका", legFree: "सीट खाली", legStanding: "खड़े", legFull: "भरा",
    towards: "{s} की ओर", stopsN: "{n} स्टेशन", yourTrain: "आपकी ट्रेन", seatsFree: "सीट खाली", filling: "तेज़ी से भर रही है",
    arriving: "{t} में आएगी", mins: "{m} मिनट {s} सेकंड", secs: "{s} सेकंड", inMinShort: "{m} मिनट में",
    lineDown: "पीली लाइन · दक्षिण की ओर", lineUp: "पीली लाइन · उत्तर की ओर",

    you: "आप", nav_sim: "भीड़ का समय",
    heroKicker: "राजीव चौक से लाइव (सिम्युलेटेड)",
    simTitle: "भीड़ का समय देखें",
    simText: "एक आधी भरी ट्रेन आती है और {n} लोग चढ़ते हैं। बाईं ओर लोग सीढ़ियों के पास वाले कोच में भीड़ लगाते हैं। दाईं ओर हर यात्री कोचआईक्यू की सलाह मानता है।",
    runSim: "भीड़ का समय चलाएँ", runAgain: "फिर से चलाएँ", without: "कोचआईक्यू के बिना", withIQ: "कोचआईक्यू के साथ",
    boarded: "{t} में से {n} यात्री चढ़े", gap: "सबसे भरे और सबसे खाली कोच में अंतर", fullest: "सबसे भरा कोच",
    points: "{n} अंक", simDone: "कोचआईक्यू ने अंतर {a} से घटाकर {b} अंक कर दिया।",
    simTeaser: "300 यात्रियों वाले सिम्युलेटेड भीड़ के समय में कोचआईक्यू ने सबसे भरे और सबसे खाली कोच का अंतर {a} से घटाकर {b} अंक कर दिया।",
    seeSim: "सिमुलेशन देखें",
    announceTitle: "प्लेटफ़ॉर्म घोषणा", announceBtn: "घोषणा तैयार करें", announcing: "तैयार हो रही है…",
    announceAi: "ऊपर दिए कोच के आँकड़ों से AI द्वारा लिखी गई। प्रसारण से पहले जाँच लें।", announceTpl: "तय टेम्पलेट से लिखी गई।",
    stationLabel: "स्टेशन",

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
  const num = (n) => String(n);
  const name = (st) => (st ? (lang === "hi" ? st.hi : st.en) : "");
  return <Ctx.Provider value={{ lang, setLang, t, name, num }}>{children}</Ctx.Provider>;
}

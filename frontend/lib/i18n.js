// i18n.js — sadə React context əsaslı dil sistemi (Azərbaycan / English)
// İstifadə: const { t, lang, setLang } = useI18n();
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "bravo.lang";

const DICT = {
  az: {
    // header
    "header.dashboard": "Dashboard",
    "header.loading": "Yüklənir…",
    "header.live": "Canlı",
    "header.off": "Bağlı",
    "header.admin": "Admin",

    // sections
    "section.kassalar": "Kassalar",
    "section.kassalar.sub":
      "Bağlı kassada müştəri yığılmır — sistem mağaza sıxlığını izləyir və lazım gəldikdə kassanın açılması üçün təlimat verir",
    "section.noKassa": "Bu filialda hələ kassa yoxdur. Admin paneldən əlavə edin.",
    "section.trend": "Canlı növbə trendi (son 5 dəqiqə)",
    "section.trend.sub": "Yalnız açıq kassalar göstərilir · sarı = 4, qırmızı = 6 səviyyə",
    "section.alerts": "Sistem təlimatları və alertlər",
    "section.alerts.sub": "Son 30 hadisə",
    "section.team": "Komanda performansı",
    "section.team.sub":
      "Kassirlər motivasiya olunmaq üçün canlı sıralanır — sürət, gündəlik məhsul həcmi və müştəri rəyinə görə",
    "footer.brand":
      "Bravo Supermarket · QueueAI · 144 filial · YOLOv8 + FastAPI + Node.js + Next.js",

    // mini stats
    "stat.open": "Açıq",
    "stat.closed": "Bağlı",
    "stat.inQueue": "Növbədə",

    // store occupancy
    "occ.title": "Mağaza sıxlığı",
    "occ.high": "Yüksək sıxlıq",
    "occ.mid": "Orta sıxlıq",
    "occ.low": "Sakit",
    "occ.customers": "müştəri",
    "occ.in5min": "5 dəq sonra",

    // kassa card
    "kassa.closed": "Bağlı",
    "kassa.cameraStandby": "Kamera · standby",
    "kassa.closedNote": "Bu kassa hazırda işləmir. Müştərilər digər kassalara yönəlir.",
    "kassa.assign": "Kassir təyin et",
    "kassa.none": "— heç kim —",
    "kassa.openAndCallNow": "İndi aç və çağır",
    "kassa.openAndCall": "Aç və kassir çağır",
    "kassa.tier.ok": "Sakit",
    "kassa.tier.warn": "Yığım",
    "kassa.tier.danger": "Sıxlıq!",
    "kassa.inQueue": "nəfər növbədə",
    "kassa.in5min": "5 dəq sonra",
    "kassa.cashier": "Kassir",
    "kassa.unassigned": "— təyin edilməyib —",
    "kassa.close": "Bağla",
    "kassa.callCashier": "Kassir çağır",

    // alerts
    "alerts.empty": "Hər şey sakitdir. Sistem heç bir alert tapmadı.",
    "alerts.latest": "Ən yeni hadisə",
    "alerts.lvl.recommend_open": "Kassa aç!",
    "alerts.lvl.forecast_open": "Proqnoz",
    "alerts.lvl.manual": "Siqnal",
    "alerts.lvl.forecast": "Proqnoz",
    "alerts.lvl.danger": "Sıxlıq",
    "alerts.lvl.call": "Çağırış",
    "alerts.lvl.escalation": "Təcili",

    // popup
    "popup.recommend_open": "Kassa açın!",
    "popup.forecast_open": "Proqnoz xəbərdarlığı",
    "popup.manual": "Kassaya siqnal göndərildi",
    "popup.danger": "Sıxlıq qeydi",
    "popup.call": "Çağırış",
    "popup.escalation": "Təcili",
    "popup.forecast": "Proqnoz xəbərdarlığı",
    "popup.default": "Bildiriş",

    // branch selector
    "branch.label": "Filial",
    "branch.pick": "Seçin",
    "branch.searchPlaceholder": "Axtar… ({count} filial)",
    "branch.openCount": "{open}/{total} açıq",
    "branch.notFound": "tapılmadı",

    // live chart
    "chart.collecting": "Tarixçə toplanır… (bir neçə saniyə)",
    "chart.call": "çağırış",
    "chart.urgent": "təcili",

    // leaderboard
    "lb.empty": "Bu filialda hələ işçi qeydə alınmayıb.",
    "lb.todayLeader": "Bugünün lideri",
    "lb.scoreSuffix": "bal",
    "lb.itemsSuffix": "məhsul",
    "lb.teamToday": "Komanda bu gün",
    "lb.teamItemsSuffix": "məhsul",
    "lb.avgSpeed": "Orta sürət",
    "lb.speedSuffix": "məh/dəq",
    "lb.activeCashiers": "Aktiv kassir",
    "lb.activeSuffix": "növbədə",
    "lb.rankingKicker": "Kassir reytinqi",
    "lb.ranking": "Sıralama",
    "lb.scoreFormula": "Bal = sürət · gündəlik həcm · rey",
    "lb.col.speed": "məh/dəq",
    "lb.col.time": "vaxt/məh",
    "lb.col.customers": "müştəri",
    "lb.dailyGoal": "Gündəlik məqsəd · {goal} məhsul",
    "lb.ach.fast": "⚡ Sürət ustası",
    "lb.ach.1k": "🏆 1000+",
    "lb.ach.500": "🎯 500+",
    "lb.ach.star": "⭐ 5-ulduzlu rey",
    "lb.ach.swift": "💨 İti sayan",
    "lb.ach.many": "👥 100+ müştəri",

    // admin
    "admin.title": "Admin Panel",
    "admin.sub": "Filiallar, kassalar və işçilərin idarəsi",
    "admin.backToDashboard": "← Dashboard",
    "admin.branches": "Filiallar",
    "admin.new": "+ Yeni",
    "admin.searchPlaceholder": "Axtar… (ad, şəhər, nömrə)",
    "admin.kassaCountInfo": "{kassa} kassa · {emp} işçi",
    "admin.delete": "sil",
    "admin.pickBranch": "Filial seçin",
    "admin.kassalar": "Kassalar",
    "admin.addKassa": "+ Kassa əlavə et",
    "admin.col.name": "Ad",
    "admin.col.status": "Status",
    "admin.col.assigned": "Təyin olunmuş işçi",
    "admin.status.open": "Açıq",
    "admin.status.closed": "Bağlı",
    "admin.noneShort": "— heç kim —",
    "admin.noKassa": "Hələ kassa əlavə edilməyib",
    "admin.employees": "İşçilər",
    "admin.addEmployee": "+ İşçi əlavə et",
    "admin.col.shift": "Smen",
    "admin.noEmployee": "İşçi əlavə edilməyib",
    "admin.prompt.branchName": "Filialın adı?",
    "admin.prompt.city": "Şəhər?",
    "admin.prompt.address": "Ünvan?",
    "admin.prompt.cityDefault": "Bakı",
    "admin.prompt.empName": "İşçinin tam adı?",
    "admin.prompt.shift": "Smen? ({shifts})",
    "admin.confirm.deleteBranch": "Filialı silmək istədiyinizə əminsiniz?",
    "admin.confirm.deleteKassa": "Kassanı silmək?",
    "admin.confirm.deleteEmployee": "İşçini silmək?",

    // language
    "lang.label": "Dil",
    "lang.az": "AZ",
    "lang.en": "EN",
  },
  en: {
    "header.dashboard": "Dashboard",
    "header.loading": "Loading…",
    "header.live": "Live",
    "header.off": "Off",
    "header.admin": "Admin",

    "section.kassalar": "Checkouts",
    "section.kassalar.sub":
      "Customers don't pile up at closed checkouts — the system watches store occupancy and prompts you to open a register when needed",
    "section.noKassa": "No checkouts in this branch yet. Add some from the admin panel.",
    "section.trend": "Live queue trend (last 5 minutes)",
    "section.trend.sub": "Only open checkouts shown · yellow = 4, red = 6 threshold",
    "section.alerts": "System guidance & alerts",
    "section.alerts.sub": "Last 30 events",
    "section.team": "Team performance",
    "section.team.sub":
      "Cashiers are ranked live to stay motivated — by speed, daily item volume and customer rating",
    "footer.brand":
      "Bravo Supermarket · QueueAI · 144 branches · YOLOv8 + FastAPI + Node.js + Next.js",

    "stat.open": "Open",
    "stat.closed": "Closed",
    "stat.inQueue": "In queue",

    "occ.title": "Store occupancy",
    "occ.high": "High density",
    "occ.mid": "Medium density",
    "occ.low": "Calm",
    "occ.customers": "customers",
    "occ.in5min": "in 5 min",

    "kassa.closed": "Closed",
    "kassa.cameraStandby": "Camera · standby",
    "kassa.closedNote": "This checkout is offline. Customers are routed to other registers.",
    "kassa.assign": "Assign cashier",
    "kassa.none": "— nobody —",
    "kassa.openAndCallNow": "Open & call now",
    "kassa.openAndCall": "Open & call cashier",
    "kassa.tier.ok": "Calm",
    "kassa.tier.warn": "Building",
    "kassa.tier.danger": "Congested!",
    "kassa.inQueue": "people in queue",
    "kassa.in5min": "in 5 min",
    "kassa.cashier": "Cashier",
    "kassa.unassigned": "— unassigned —",
    "kassa.close": "Close",
    "kassa.callCashier": "Call cashier",

    "alerts.empty": "All calm. No alerts detected.",
    "alerts.latest": "Latest event",
    "alerts.lvl.recommend_open": "Open a checkout!",
    "alerts.lvl.forecast_open": "Forecast",
    "alerts.lvl.manual": "Signal",
    "alerts.lvl.forecast": "Forecast",
    "alerts.lvl.danger": "Congestion",
    "alerts.lvl.call": "Call",
    "alerts.lvl.escalation": "Urgent",

    "popup.recommend_open": "Open a checkout!",
    "popup.forecast_open": "Forecast warning",
    "popup.manual": "Signal sent to checkout",
    "popup.danger": "Congestion notice",
    "popup.call": "Call",
    "popup.escalation": "Urgent",
    "popup.forecast": "Forecast warning",
    "popup.default": "Notification",

    "branch.label": "Branch",
    "branch.pick": "Pick",
    "branch.searchPlaceholder": "Search… ({count} branches)",
    "branch.openCount": "{open}/{total} open",
    "branch.notFound": "not found",

    "chart.collecting": "Collecting history… (a few seconds)",
    "chart.call": "call",
    "chart.urgent": "urgent",

    "lb.empty": "No employees registered in this branch yet.",
    "lb.todayLeader": "Today's leader",
    "lb.scoreSuffix": "pts",
    "lb.itemsSuffix": "items",
    "lb.teamToday": "Team today",
    "lb.teamItemsSuffix": "items",
    "lb.avgSpeed": "Avg speed",
    "lb.speedSuffix": "itm/min",
    "lb.activeCashiers": "Active cashiers",
    "lb.activeSuffix": "on shift",
    "lb.rankingKicker": "Cashier ranking",
    "lb.ranking": "Leaderboard",
    "lb.scoreFormula": "Score = speed · daily volume · rating",
    "lb.col.speed": "itm/min",
    "lb.col.time": "sec/itm",
    "lb.col.customers": "customers",
    "lb.dailyGoal": "Daily goal · {goal} items",
    "lb.ach.fast": "⚡ Speed master",
    "lb.ach.1k": "🏆 1000+",
    "lb.ach.500": "🎯 500+",
    "lb.ach.star": "⭐ 5-star rating",
    "lb.ach.swift": "💨 Fast scan",
    "lb.ach.many": "👥 100+ customers",

    "admin.title": "Admin Panel",
    "admin.sub": "Manage branches, checkouts and employees",
    "admin.backToDashboard": "← Dashboard",
    "admin.branches": "Branches",
    "admin.new": "+ New",
    "admin.searchPlaceholder": "Search… (name, city, number)",
    "admin.kassaCountInfo": "{kassa} checkouts · {emp} employees",
    "admin.delete": "delete",
    "admin.pickBranch": "Pick a branch",
    "admin.kassalar": "Checkouts",
    "admin.addKassa": "+ Add checkout",
    "admin.col.name": "Name",
    "admin.col.status": "Status",
    "admin.col.assigned": "Assigned employee",
    "admin.status.open": "Open",
    "admin.status.closed": "Closed",
    "admin.noneShort": "— nobody —",
    "admin.noKassa": "No checkouts added yet",
    "admin.employees": "Employees",
    "admin.addEmployee": "+ Add employee",
    "admin.col.shift": "Shift",
    "admin.noEmployee": "No employees added yet",
    "admin.prompt.branchName": "Branch name?",
    "admin.prompt.city": "City?",
    "admin.prompt.address": "Address?",
    "admin.prompt.cityDefault": "Baku",
    "admin.prompt.empName": "Full name of the employee?",
    "admin.prompt.shift": "Shift? ({shifts})",
    "admin.confirm.deleteBranch": "Are you sure you want to delete this branch?",
    "admin.confirm.deleteKassa": "Delete this checkout?",
    "admin.confirm.deleteEmployee": "Delete this employee?",

    "lang.label": "Language",
    "lang.az": "AZ",
    "lang.en": "EN",
  },
};

const I18nContext = createContext({
  lang: "az",
  setLang: () => {},
  t: (k) => k,
});

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState("az");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "az") setLangState(saved);
    } catch {}
  }, []);

  const setLang = (l) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {}
  };

  const value = useMemo(() => {
    const dict = DICT[lang] || DICT.az;
    const t = (key, vars) => {
      let s = dict[key];
      if (s === undefined) s = DICT.az[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          s = s.replace(new RegExp(`\\{${k}\\}`, "g"), v);
        }
      }
      return s;
    };
    return { lang, setLang, t };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

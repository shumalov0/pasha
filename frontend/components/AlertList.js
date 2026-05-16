// AlertList.js — vurğulu, motivasiyalı alert siyahısı.
// Ən son alert yuxarıdadır, animasiyalı (slide-in + pulse ring).

import { useI18n } from "../lib/i18n";

function fmtTime(ts, locale) {
  const d = new Date(ts);
  return d.toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

const LEVELS = {
  recommend_open: {
    key: "recommend_open",
    icon: "🚨",
    chip: "bg-amber-500 text-white",
    bg: "bg-amber-50",
    accent: "border-l-amber-500",
    ring: "ring-amber-300",
    dot: "bg-amber-500",
    tone: "amber",
  },
  forecast_open: {
    key: "forecast_open",
    icon: "📈",
    chip: "bg-bravo text-white",
    bg: "bg-bravo-bg",
    accent: "border-l-bravo",
    ring: "ring-bravo-light",
    dot: "bg-bravo",
    tone: "green",
  },
  manual: {
    key: "manual",
    icon: "📣",
    chip: "bg-bravo-dark text-white",
    bg: "bg-bravo-lighter/40",
    accent: "border-l-bravo-dark",
    ring: "ring-bravo",
    dot: "bg-bravo-light",
    tone: "green",
  },
  // köhnə uyğunluq
  forecast: { key: "forecast", icon: "📈", chip: "bg-amber-500 text-white", bg: "bg-amber-50", accent: "border-l-amber-500", ring: "ring-amber-300", dot: "bg-amber-500", tone: "amber" },
  danger: { key: "danger", icon: "⚠️", chip: "bg-red-600 text-white", bg: "bg-red-50", accent: "border-l-red-500", ring: "ring-red-300", dot: "bg-red-600", tone: "red" },
  call: { key: "call", icon: "📞", chip: "bg-amber-500 text-white", bg: "bg-amber-50", accent: "border-l-amber-500", ring: "ring-amber-300", dot: "bg-amber-500", tone: "amber" },
  escalation: { key: "escalation", icon: "🚨", chip: "bg-red-600 text-white", bg: "bg-red-50", accent: "border-l-red-500", ring: "ring-red-300", dot: "bg-red-600", tone: "red" },
};

export default function AlertList({ alerts }) {
  const { t, lang } = useI18n();
  const locale = lang === "en" ? "en-US" : "az-AZ";
  const sorted = [...alerts].sort((a, b) => b.ts - a.ts).slice(0, 30);
  const latest = sorted[0];

  return (
    <div className="bg-white rounded-2xl shadow-soft ring-1 ring-bravo-lighter/60 max-h-[560px] overflow-y-auto">
      {sorted.length === 0 && (
        <div className="text-sm text-bravo-ink/50 text-center py-12">
          <div className="text-3xl mb-2">✅</div>
          {t("alerts.empty")}
        </div>
      )}
      <ul className="divide-y divide-bravo-ink/5">
        {sorted.map((a, i) => {
          const l = LEVELS[a.level] || LEVELS.manual;
          const isLatest = i === 0;
          return (
            <li
              key={a.id}
              className={`relative p-4 flex items-start gap-3 border-l-4 ${l.accent} ${l.bg} ${
                isLatest ? `ring-2 ${l.ring} animate-pulse-once` : ""
              } transition-all`}
            >
              <div className="text-2xl leading-none shrink-0 mt-0.5">{l.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className={`text-[10px] uppercase tracking-[0.15em] font-bold px-2 py-0.5 rounded-full ${l.chip}`}>
                    {t(`alerts.lvl.${l.key}`)}
                  </span>
                  <span className="text-[11px] text-bravo-ink/50 font-mono">{fmtTime(a.ts, locale)}</span>
                </div>
                <p className="text-sm text-bravo-ink mt-1.5 leading-snug font-medium">
                  {a.message}
                </p>
                {isLatest && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-bravo-ink/60">
                    <span className={`w-1.5 h-1.5 rounded-full ${l.dot} pulse-green`} />
                    {t("alerts.latest")}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

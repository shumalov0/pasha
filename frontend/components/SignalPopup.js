import { useEffect, useRef } from "react";
import { useI18n } from "../lib/i18n";

// Pop-up bildiriş — HƏR alert üçün yumşaq bip çalır.
// Bip rəngə görə dəyişir:
//   recommend_open / call / danger  → 2 ardıcıl bip (xəbərdarlıq)
//   forecast_open / forecast        → 1 yumşaq bip (proqnoz)
//   manual                          → 1 dolğun bip (təsdiq)

const TONE_BY_LEVEL = {
  recommend_open: { freq: 660, beeps: 2, vol: 0.10, tone: "amber" },
  forecast_open: { freq: 520, beeps: 1, vol: 0.07, tone: "green" },
  manual: { freq: 520, beeps: 1, vol: 0.09, tone: "green" },
  danger: { freq: 740, beeps: 2, vol: 0.10, tone: "red" },
  call: { freq: 660, beeps: 2, vol: 0.10, tone: "amber" },
  escalation: { freq: 800, beeps: 3, vol: 0.11, tone: "red" },
  forecast: { freq: 520, beeps: 1, vol: 0.07, tone: "green" },
};

function playBeep(freq = 520, vol = 0.08, dur = 0.45) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur + 0.05);
    setTimeout(() => ctx.close(), (dur + 0.1) * 1000);
  } catch {
    /* noop */
  }
}

const STYLE = {
  amber: { ring: "ring-amber-300", bg: "bg-amber-50", text: "text-amber-950", chip: "bg-amber-500 text-white", icon: "🚨" },
  green: { ring: "ring-bravo-light", bg: "bg-bravo-bg", text: "text-bravo-ink", chip: "bg-bravo text-white", icon: "📣" },
  red:   { ring: "ring-red-300",   bg: "bg-red-50",   text: "text-red-950",   chip: "bg-red-600 text-white",   icon: "⚠️" },
};

const LABEL_KEY_BY_LEVEL = {
  recommend_open: "popup.recommend_open",
  forecast_open: "popup.forecast_open",
  manual: "popup.manual",
  danger: "popup.danger",
  call: "popup.call",
  escalation: "popup.escalation",
  forecast: "popup.forecast",
};

export default function SignalPopup({ alert, onClose }) {
  const { t } = useI18n();
  const timerRef = useRef(null);

  useEffect(() => {
    if (!alert) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    const cfg = TONE_BY_LEVEL[alert.level] || TONE_BY_LEVEL.forecast_open;
    // bip(lər)
    for (let i = 0; i < cfg.beeps; i++) {
      setTimeout(() => playBeep(cfg.freq, cfg.vol), i * 280);
    }
    timerRef.current = setTimeout(onClose, 5500);
    return () => clearTimeout(timerRef.current);
  }, [alert, onClose]);

  if (!alert) return null;
  const cfg = TONE_BY_LEVEL[alert.level] || TONE_BY_LEVEL.forecast_open;
  const s = STYLE[cfg.tone];
  const label = t(LABEL_KEY_BY_LEVEL[alert.level] || "popup.default");

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm animate-slide-in">
      <div className={`rounded-2xl shadow-2xl ring-2 ${s.ring} ${s.bg} ${s.text} p-4 flex items-start gap-3`}>
        <div className="text-3xl leading-none shrink-0">{s.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[10px] uppercase tracking-[0.15em] font-bold px-2 py-0.5 rounded-full ${s.chip}`}>
              {label}
            </span>
          </div>
          <div className="text-sm font-semibold leading-snug">{alert.message}</div>
        </div>
        <button
          onClick={onClose}
          className="text-xs px-2 py-1 rounded bg-black/5 hover:bg-black/10 shrink-0"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

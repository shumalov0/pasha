// StoreOccupancy.js — premium gauge + sparkline əvəzinə abstract orbit
import { useI18n } from "../lib/i18n";

export default function StoreOccupancy({ current, forecast }) {
  const { t } = useI18n();
  const max = 80;
  const pct = Math.min(100, (current / max) * 100);
  const tone =
    current >= 60
      ? { bar: "bg-gradient-to-r from-red-500 to-red-600", label: t("occ.high"), chip: "bg-red-100 text-red-700 border-red-200", num: "text-red-600" }
      : current >= 40
      ? { bar: "bg-gradient-to-r from-amber-400 to-amber-500", label: t("occ.mid"), chip: "bg-amber-100 text-amber-800 border-amber-200", num: "text-amber-600" }
      : { bar: "bg-gradient-to-r from-bravo-light to-bravo-mid", label: t("occ.low"), chip: "bg-bravo-lighter text-bravo-dark border-bravo-light/40", num: "text-bravo-dark" };

  const delta = forecast?.delta ?? 0;
  const ticks = [0, 20, 40, 60, 80];

  return (
    <div className="relative bg-white rounded-2xl shadow-soft ring-1 ring-bravo-lighter/60 p-5 overflow-hidden">
      {/* decorative blob */}
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-bravo-lighter/40 blur-2xl pointer-events-none" />

      <div className="relative flex items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-bravo-ink/50 font-bold">
              {t("occ.title")}
            </span>
            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${tone.chip}`}>
              {tone.label}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-6xl font-extrabold leading-none tabular-nums ${tone.num}`}>{current}</span>
            <span className="text-sm font-medium text-bravo-ink/60">{t("occ.customers")}</span>
          </div>
        </div>

        {/* forecast pill */}
        <div className="text-right shrink-0">
          <div className="text-[10px] uppercase tracking-[0.2em] text-bravo-ink/50 font-bold">
            {t("occ.in5min")}
          </div>
          <div className="mt-1 inline-flex items-baseline gap-1.5 bg-bravo-bg/60 rounded-full px-3 py-1 border border-bravo-lighter/50">
            <span className="text-2xl font-bold text-bravo-ink tabular-nums">
              ~{forecast?.predicted ?? "—"}
            </span>
            <span
              className={`text-xs font-bold tabular-nums ${
                delta > 0 ? "text-red-500" : delta < 0 ? "text-bravo-dark" : "text-bravo-ink/40"
              }`}
            >
              {delta > 0 ? `+${delta}` : delta}
            </span>
          </div>
        </div>
      </div>

      {/* segmented gauge */}
      <div className="relative mt-5">
        <div className="h-3 rounded-full bg-bravo-bg overflow-hidden shadow-inner">
          <div
            className={`h-full ${tone.bar} transition-all duration-700 ease-out`}
            style={{ width: `${pct}%` }}
          />
        </div>
        {/* tick markers */}
        <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-bravo-ink/40 tabular-nums">
          {ticks.map((t) => (
            <span key={t}>{t === 80 ? "80+" : t}</span>
          ))}
        </div>
        {/* current marker */}
        <div
          className="absolute -top-1 transition-all duration-700 ease-out"
          style={{ left: `calc(${pct}% - 8px)` }}
        >
          <div className="w-4 h-4 rounded-full bg-white border-2 border-bravo-ink/30 shadow" />
        </div>
      </div>
    </div>
  );
}

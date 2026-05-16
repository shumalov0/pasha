import QueueRadar from "./QueueRadar";
import { useI18n } from "../lib/i18n";

export default function KassaCard({ kassa, employees, onSignal, onToggleOpen, onAssign, recommended }) {
  const { t } = useI18n();
  const q = kassa.queue_count;
  const isClosed = kassa.cashier_status === "closed";
  const pred = kassa.prediction;
  const assigned = kassa.assigned_employee;

  // ---------------- CLOSED ----------------
  if (isClosed) {
    const recommend = recommended;
    return (
      <div
        className={`group relative rounded-2xl bg-white p-4 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-0.5 ${
          recommend
            ? "ring-2 ring-amber-400 shadow-glow-amber"
            : "ring-1 ring-bravo-ink/10 shadow-soft"
        }`}
      >
        {/* status header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex w-2.5 h-2.5">
              <span className="absolute inset-0 rounded-full bg-bravo-ink/20" />
            </span>
            <h3 className="font-bold text-bravo-ink/70 tracking-tight">{kassa.name}</h3>
          </div>
          <span className="text-[10px] uppercase tracking-[0.15em] font-bold px-2 py-1 rounded-full bg-bravo-ink/5 text-bravo-ink/50 border border-bravo-ink/10">
            {t("kassa.closed")}
          </span>
        </div>

        {/* offline screen */}
        <div className="relative w-full h-[110px] rounded-xl overflow-hidden bg-[#0B1A12] ring-1 ring-bravo-ink/10 flex items-center justify-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(126,217,87,0.08),transparent_70%)]" />
          <div className="absolute inset-0" style={{
            backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,255,255,0.02) 3px, rgba(255,255,255,0.02) 4px)"
          }} />
          <div className="relative flex flex-col items-center gap-1 text-bravo-light/60">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold">{t("kassa.cameraStandby")}</span>
          </div>
        </div>

        {/* explanation */}
        <p className="text-xs text-bravo-ink/55 leading-relaxed">
          {t("kassa.closedNote")}
        </p>

        {/* assign */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] uppercase tracking-wider text-bravo-ink/40 font-semibold">
            {t("kassa.assign")}
          </label>
          <select
            value={kassa.assigned_employee_id ?? ""}
            onChange={(e) => onAssign(kassa.id, e.target.value || null)}
            className="w-full rounded-lg border border-bravo-ink/10 bg-bravo-bg/40 px-3 py-2 text-sm text-bravo-ink focus:outline-none focus:ring-2 focus:ring-bravo-light"
          >
            <option value="">{t("kassa.none")}</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} · {e.shift}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={() => onSignal(kassa.id)}
          disabled={!kassa.assigned_employee_id}
          className={`mt-1 text-xs font-bold tracking-wide uppercase py-2.5 rounded-lg transition-all ${
            recommend
              ? "bg-amber-400 text-amber-950 hover:bg-amber-300 shadow-glow-amber animate-pulse"
              : "bg-bravo text-white hover:bg-bravo-mid disabled:bg-bravo-ink/15 disabled:cursor-not-allowed disabled:text-bravo-ink/40"
          }`}
        >
          {recommend ? t("kassa.openAndCallNow") : t("kassa.openAndCall")}
        </button>
      </div>
    );
  }

  // ---------------- OPEN ----------------
  let tier;
  if (q >= 6) tier = "danger";
  else if (q >= 4) tier = "warn";
  else tier = "ok";

  const styles = {
    ok: {
      ring: "ring-bravo-lighter shadow-soft",
      badge: "bg-bravo-light/20 text-bravo-dark border-bravo-light/40",
      label: t("kassa.tier.ok"),
      dot: "bg-bravo-light pulse-green",
      num: "text-bravo-dark",
      accent: "from-bravo-light/0 via-bravo-light/30 to-bravo-light/0",
    },
    warn: {
      ring: "ring-amber-200 shadow-soft",
      badge: "bg-amber-100 text-amber-800 border-amber-300",
      label: t("kassa.tier.warn"),
      dot: "bg-amber-500",
      num: "text-amber-700",
      accent: "from-amber-300/0 via-amber-400/40 to-amber-300/0",
    },
    danger: {
      ring: "ring-red-300 shadow-glow-red",
      badge: "bg-red-100 text-red-800 border-red-300",
      label: t("kassa.tier.danger"),
      dot: "bg-red-600 pulse-red",
      num: "text-red-600",
      accent: "from-red-300/0 via-red-500/50 to-red-300/0",
    },
  }[tier];

  const deltaText = pred ? (pred.delta > 0 ? `+${pred.delta}` : `${pred.delta}`) : "—";

  return (
    <div
      className={`relative rounded-2xl bg-white p-4 flex flex-col gap-3 ring-1 ${styles.ring} transition-all duration-300 hover:-translate-y-0.5 overflow-hidden`}
    >
      {/* top accent line */}
      <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${styles.accent}`} />

      {/* header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${styles.dot}`} />
          <h3 className="font-bold text-bravo-ink tracking-tight">{kassa.name}</h3>
        </div>
        <span
          className={`text-[10px] uppercase tracking-[0.15em] font-bold px-2 py-1 rounded-full border ${styles.badge}`}
        >
          {styles.label}
        </span>
      </div>

      {/* radar */}
      <QueueRadar count={q} kassaName={kassa.name} tone={tier} />

      {/* numbers */}
      <div className="flex items-end justify-between pt-1">
        <div>
          <div className={`text-5xl font-extrabold leading-none tabular-nums ${styles.num}`}>{q}</div>
          <div className="text-[10px] uppercase tracking-wider text-bravo-ink/40 mt-1.5 font-semibold">
            {t("kassa.inQueue")}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-bravo-ink/40 font-semibold">
            {t("kassa.in5min")}
          </div>
          <div className="mt-0.5 inline-flex items-baseline gap-1">
            <span className="text-2xl font-bold text-bravo-ink tabular-nums">
              ~{pred?.predicted_count ?? "—"}
            </span>
            <span
              className={`text-xs font-semibold tabular-nums ${
                pred && pred.delta > 0 ? "text-red-500" : "text-bravo-mid"
              }`}
            >
              {deltaText}
            </span>
          </div>
        </div>
      </div>

      {/* divider */}
      <div className="border-t border-bravo-ink/5" />

      {/* cashier info */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-bravo-lighter flex items-center justify-center text-bravo-dark font-bold text-sm">
          {assigned ? assigned.name.charAt(0) : "?"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-bravo-ink/40 font-semibold">
            {t("kassa.cashier")}
          </div>
          <div className="text-sm font-semibold text-bravo-ink truncate">
            {assigned?.name ?? t("kassa.unassigned")}
          </div>
        </div>
      </div>

      {/* actions */}
      <div className="flex gap-2 pt-1">
        <button
          onClick={() => onToggleOpen(kassa.id, "closed")}
          className="flex-1 text-xs font-semibold py-2 rounded-lg border border-bravo-ink/10 text-bravo-ink/70 hover:bg-bravo-bg transition"
        >
          {t("kassa.close")}
        </button>
        <button
          onClick={() => onSignal(kassa.id)}
          className="flex-1 text-xs font-bold tracking-wide uppercase py-2 rounded-lg bg-bravo text-white hover:bg-bravo-mid transition shadow-sm"
        >
          {t("kassa.callCashier")}
        </button>
      </div>
    </div>
  );
}

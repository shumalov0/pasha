// QueueRadar.js — minimal, sakit "AI live" göstəricisi.
// Heatmap/blob YOX. Sadəcə: kiçik canlı bar + scan xətti + "LIVE · YOLOv8 · N".
// Məqsəd: kameranın işlədiyini hiss etdirmək, gözü yormamaq.

export default function QueueRadar({ count = 0, kassaName = "", tone = "ok" }) {
  // 12 bar — son 12 "saniyə" pseudo-trend (count-a görə deterministik dalğa)
  const bars = Array.from({ length: 12 }).map((_, i) => {
    const base = Math.max(0.1, count / 10);
    const noise = ((Math.sin(i * 1.3 + count * 0.7) + 1) / 2) * 0.5;
    return Math.min(1, base * (0.6 + noise));
  });

  const palette = {
    ok: { bar: "#7ED957", text: "#C7F0A8", ring: "#1B7A4B" },
    warn: { bar: "#FBBF24", text: "#FDE68A", ring: "#92400E" },
    danger: { bar: "#F87171", text: "#FECACA", ring: "#7F1D1D" },
  }[tone];

  return (
    <div className="relative w-full rounded-xl overflow-hidden bg-[#06180F] ring-1 ring-bravo-dark/40">
      <div className="px-3 py-2 flex items-center justify-between text-[10px] font-mono">
        <div className="flex items-center gap-1.5 text-bravo-light font-bold tracking-wider">
          <span className="w-1.5 h-1.5 rounded-full bg-bravo-light pulse-green" />
          LIVE · {kassaName}
        </div>
        <div className="text-bravo-light/70 tracking-wider">YOLOv8 · {count} det</div>
      </div>

      {/* mini bar chart */}
      <div className="px-3 pb-3 h-[72px] flex items-end gap-1">
        {bars.map((v, i) => (
          <div
            key={i}
            className="flex-1 rounded-sm transition-all duration-500"
            style={{
              height: `${v * 100}%`,
              minHeight: "3px",
              backgroundColor: palette.bar,
              opacity: 0.25 + v * 0.75,
            }}
          />
        ))}
      </div>

      {/* alt status zolaqı */}
      <div className="px-3 py-1.5 border-t border-bravo-dark/60 flex items-center justify-between text-[9px] font-mono text-bravo-light/60 tracking-wider">
        <span>ROI · checkout-lane</span>
        <span>conf 0.92 · 30fps</span>
      </div>
    </div>
  );
}

export default function BravoLogo() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-11 h-11 rounded-xl bg-bravo-light flex items-center justify-center shadow-soft">
        {/* hexagon mark */}
        <svg viewBox="0 0 24 24" className="w-7 h-7 text-bravo">
          <polygon
            points="12,2 21,7 21,17 12,22 3,17 3,7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="text-[10px] tracking-[0.2em] text-bravo-light font-semibold">
          DOĞRU SEÇİM
        </div>
        <div className="text-xl font-extrabold text-white">Bravo</div>
      </div>
    </div>
  );
}

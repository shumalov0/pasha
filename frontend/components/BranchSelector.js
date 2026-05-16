import { useMemo, useState } from "react";
import { useI18n } from "../lib/i18n";

export default function BranchSelector({ branches, activeBranchId, onChange }) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return branches.slice(0, 50);
    return branches
      .filter(
        (b) =>
          b.name.toLowerCase().includes(s) ||
          b.city.toLowerCase().includes(s) ||
          String(b.number).includes(s)
      )
      .slice(0, 50);
  }, [branches, q]);

  const active = branches.find((b) => b.id === activeBranchId);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white rounded-lg px-3 py-2 text-sm"
      >
        <span className="text-white/60 text-xs uppercase tracking-wider">{t("branch.label")}</span>
        <span className="font-semibold">{active ? active.name : t("branch.pick")}</span>
        <span className="text-white/40">▾</span>
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white text-bravo-ink rounded-xl shadow-2xl ring-1 ring-bravo-lighter z-30 overflow-hidden">
          <div className="p-2 border-b border-bravo-ink/10">
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("branch.searchPlaceholder", { count: branches.length })}
              className="w-full px-2 py-1.5 text-sm rounded-md bg-bravo-bg outline-none"
            />
          </div>
          <ul className="max-h-80 overflow-y-auto">
            {filtered.map((b) => (
              <li
                key={b.id}
                onClick={() => {
                  onChange(b.id);
                  setOpen(false);
                  setQ("");
                }}
                className={`px-3 py-2 text-sm cursor-pointer hover:bg-bravo-bg flex items-center justify-between ${
                  b.id === activeBranchId ? "bg-bravo-lighter" : ""
                }`}
              >
                <span>
                  <span className="font-semibold">#{b.number}</span> · {b.city}
                  <span className="text-bravo-ink/50"> — {b.name.replace(/^Bravo #\d+ — /, "")}</span>
                </span>
                <span className="text-[10px] text-bravo-ink/50">
                  {t("branch.openCount", { open: b.openKassaCount, total: b.kassaCount })}
                </span>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-3 py-4 text-sm text-bravo-ink/50 text-center">{t("branch.notFound")}</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

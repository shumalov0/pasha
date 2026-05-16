// CashierLeaderboard.js — motivasiyalı kassir reytinqi
// Komponentlər: komanda xülasəsi, sıralanmış kassirlər, gündəlik məqsəd progress, achievement nişanları
//
// Hər kassir üçün:
//  - bal (rəng kodlu badge, top3 medallar)
//  - məhsul/dəq, vaxt/məhsul
//  - bu gün üçün progress bar (məqsəd: 600 məhsul)
//  - achievement nişanları (badge chip-lər)
import { useI18n } from "../lib/i18n";

const DAILY_GOAL = 600;

function achievements(m, t) {
  const list = [];
  if (m.items_per_min >= 30) list.push({ k: "fast", label: t("lb.ach.fast"), cls: "bg-amber-100 text-amber-800" });
  if (m.items_today >= 1000) list.push({ k: "1k", label: t("lb.ach.1k"), cls: "bg-bravo text-white" });
  else if (m.items_today >= 500) list.push({ k: "500", label: t("lb.ach.500"), cls: "bg-bravo-lighter text-bravo-dark" });
  if (m.rating >= 4.7) list.push({ k: "star", label: t("lb.ach.star"), cls: "bg-violet-100 text-violet-800" });
  if (m.avg_sec_per_item <= 1.8) list.push({ k: "swift", label: t("lb.ach.swift"), cls: "bg-cyan-100 text-cyan-800" });
  if (m.customers_today >= 100) list.push({ k: "many", label: t("lb.ach.many"), cls: "bg-pink-100 text-pink-800" });
  return list;
}

export default function CashierLeaderboard({ employees = [], kassalar = [] }) {
  const { t } = useI18n();
  const kassaByEmp = new Map(
    kassalar.filter((k) => k.assigned_employee_id).map((k) => [k.assigned_employee_id, k])
  );
  const ranked = [...employees]
    .filter((e) => e.metrics)
    .sort((a, b) => (b.metrics.score ?? 0) - (a.metrics.score ?? 0));

  if (ranked.length === 0) {
    return (
      <div className="bg-white rounded-2xl ring-1 ring-bravo-lighter/60 shadow-soft p-6 text-center text-bravo-ink/50 text-sm">
        {t("lb.empty")}
      </div>
    );
  }

  const teamItems = ranked.reduce((s, e) => s + (e.metrics.items_today ?? 0), 0);
  const teamCustomers = ranked.reduce((s, e) => s + (e.metrics.customers_today ?? 0), 0);
  const avgSpeed = +(
    ranked.reduce((s, e) => s + (e.metrics.items_per_min ?? 0), 0) / ranked.length
  ).toFixed(1);
  const onShift = ranked.filter((e) => kassaByEmp.has(e.id)).length;
  const top = ranked[0];

  return (
    <div className="space-y-4">
      {/* TEAM SUMMARY CARD */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-bravo-dark via-bravo to-bravo-mid text-white p-5 shadow-soft">
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-bravo-light/20 blur-3xl pointer-events-none" />
        <div className="relative grid grid-cols-2 md:grid-cols-5 gap-4 items-center">
          <div className="md:col-span-2 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center text-2xl">
              🏆
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-white/60 font-bold">
                {t("lb.todayLeader")}
              </div>
              <div className="text-xl font-bold tracking-tight">{top.name}</div>
              <div className="text-xs text-bravo-light font-semibold">
                {top.metrics.score} {t("lb.scoreSuffix")} · {top.metrics.items_today} {t("lb.itemsSuffix")}
              </div>
            </div>
          </div>
          <TeamStat label={t("lb.teamToday")} value={teamItems} suffix={t("lb.teamItemsSuffix")} />
          <TeamStat label={t("lb.avgSpeed")} value={avgSpeed} suffix={t("lb.speedSuffix")} />
          <TeamStat label={t("lb.activeCashiers")} value={`${onShift}/${ranked.length}`} suffix={t("lb.activeSuffix")} />
        </div>
      </div>

      {/* RANKING LIST */}
      <div className="bg-white rounded-2xl ring-1 ring-bravo-lighter/60 shadow-soft overflow-hidden">
        <div className="px-5 py-3 border-b border-bravo-ink/5 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-bravo-ink/50 font-bold">
              {t("lb.rankingKicker")}
            </div>
            <h3 className="text-base font-bold text-bravo-ink tracking-tight">{t("lb.ranking")}</h3>
          </div>
          <div className="text-[10px] text-bravo-ink/40 font-mono">
            {t("lb.scoreFormula")}
          </div>
        </div>

        <ul className="divide-y divide-bravo-ink/5">
          {ranked.map((e, i) => {
            const m = e.metrics;
            const kassa = kassaByEmp.get(e.id);
            const isOnShift = !!kassa;
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;
            const rowAccent = i === 0 ? "bg-gradient-to-r from-amber-50/70 via-amber-50/20 to-transparent" : "";
            const goalPct = Math.min(100, (m.items_today / DAILY_GOAL) * 100);
            const goalReached = m.items_today >= DAILY_GOAL;
            const achList = achievements(m, t);

            return (
              <li key={e.id} className={`px-5 py-4 ${rowAccent} hover:bg-bravo-bg/40 transition`}>
                <div className="flex items-center gap-3">
                  {/* rank */}
                  <div className="w-7 text-center font-bold text-bravo-ink/60 tabular-nums text-lg">
                    {medal ?? i + 1}
                  </div>

                  {/* avatar */}
                  <div
                    className={`relative w-10 h-10 rounded-full flex items-center justify-center font-bold shrink-0 ${
                      isOnShift ? "bg-bravo-lighter text-bravo-dark" : "bg-bravo-ink/10 text-bravo-ink/40"
                    }`}
                  >
                    {e.name.charAt(0)}
                    {isOnShift && (
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-bravo-light ring-2 ring-white" />
                    )}
                  </div>

                  {/* name + kassa */}
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-bravo-ink truncate">{e.name}</div>
                    <div className="text-[11px] text-bravo-ink/50 truncate">
                      {kassa ? `${kassa.name} · ` : "—  "}{e.shift}
                    </div>
                  </div>

                  {/* speed */}
                  <Cell label={t("lb.col.speed")} value={m.items_per_min} />
                  <Cell label={t("lb.col.time")} value={`${m.avg_sec_per_item}s`} />
                  <Cell label={t("lb.col.customers")} value={m.customers_today} />

                  {/* score */}
                  <ScoreBadge score={m.score} />
                </div>

                {/* goal progress */}
                <div className="mt-3 pl-10 flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-bravo-ink/50">
                        {t("lb.dailyGoal", { goal: DAILY_GOAL })}
                      </span>
                      <span className={`font-bold tabular-nums ${goalReached ? "text-bravo-dark" : "text-bravo-ink/70"}`}>
                        {m.items_today} {goalReached && "✓"}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-bravo-bg overflow-hidden">
                      <div
                        className={`h-full transition-all duration-700 ${
                          goalReached
                            ? "bg-gradient-to-r from-bravo-light to-bravo-mid"
                            : goalPct > 60
                            ? "bg-amber-400"
                            : "bg-bravo-light/50"
                        }`}
                        style={{ width: `${goalPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* achievements */}
                {achList.length > 0 && (
                  <div className="mt-2.5 pl-10 flex flex-wrap gap-1.5">
                    {achList.map((a) => (
                      <span
                        key={a.k}
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${a.cls}`}
                      >
                        {a.label}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function TeamStat({ label, value, suffix }) {
  return (
    <div className="flex flex-col">
      <div className="text-[10px] uppercase tracking-[0.15em] text-white/60 font-bold">{label}</div>
      <div className="text-2xl font-extrabold tabular-nums leading-tight">{value}</div>
      <div className="text-[10px] text-white/50">{suffix}</div>
    </div>
  );
}

function Cell({ label, value }) {
  return (
    <div className="hidden md:flex flex-col items-end w-16">
      <div className="font-bold text-bravo-ink tabular-nums text-sm">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-bravo-ink/40">{label}</div>
    </div>
  );
}

function ScoreBadge({ score = 0 }) {
  let tone;
  if (score >= 80) tone = "bg-bravo text-white";
  else if (score >= 65) tone = "bg-bravo-lighter text-bravo-dark";
  else if (score >= 50) tone = "bg-amber-100 text-amber-800";
  else tone = "bg-red-100 text-red-700";
  return (
    <span className={`min-w-[40px] text-center font-bold text-base rounded-lg px-2 py-1 tabular-nums shrink-0 ${tone}`}>
      {score}
    </span>
  );
}

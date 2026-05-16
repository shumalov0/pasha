import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import KassaCard from "../components/KassaCard";
import AlertList from "../components/AlertList";
import SignalPopup from "../components/SignalPopup";
import BravoLogo from "../components/BravoLogo";
import LiveQueueChart from "../components/LiveQueueChart";
import BranchSelector from "../components/BranchSelector";
import StoreOccupancy from "../components/StoreOccupancy";
import CashierLeaderboard from "../components/CashierLeaderboard";
import LanguageToggle from "../components/LanguageToggle";
import { useI18n } from "../lib/i18n";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const TREND_LIMIT = 150;

export default function Home() {
  const { t } = useI18n();
  const [snap, setSnap] = useState(null);
  const [branches, setBranches] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [popup, setPopup] = useState(null);
  const [connected, setConnected] = useState(false);
  const [trend, setTrend] = useState([]);
  const lastBranchRef = useRef(null);
  const socketRef = useRef(null);

  // branches list fetch
  useEffect(() => {
    fetch(`${API_URL}/api/branches`).then((r) => r.json()).then(setBranches);
  }, []);

  // socket
  useEffect(() => {
    const s = io(API_URL, { transports: ["websocket", "polling"] });
    socketRef.current = s;
    s.on("connect", () => setConnected(true));
    s.on("disconnect", () => setConnected(false));
    s.on("state", (sn) => {
      setSnap(sn);
      // sidebar branch list-i də sn-dən yenilə
      if (sn.branchesIndex) setBranches(sn.branchesIndex);
      // branch dəyişəndə trendi sıfırla
      if (lastBranchRef.current !== sn.activeBranchId) {
        lastBranchRef.current = sn.activeBranchId;
        setTrend([]);
      }
      if (sn.activeBranch) {
        setTrend((prev) => {
          const row = { ts: sn.ts };
          for (const k of sn.activeBranch.kassalar) row[k.name] = k.queue_count;
          const next = [...prev, row];
          if (next.length > TREND_LIMIT) next.splice(0, next.length - TREND_LIMIT);
          return next;
        });
      }
    });
    s.on("alerts", setAlerts);
    s.on("alert", (a) => {
      setAlerts((prev) => [...prev.slice(-49), a]);
      setPopup(a);
    });
    return () => s.disconnect();
  }, []);

  const branch = snap?.activeBranch;
  const kassalar = branch?.kassalar || [];
  const employees = branch?.employees || [];

  const totalQueue = useMemo(
    () => kassalar.filter((k) => k.cashier_status === "open").reduce((s, k) => s + k.queue_count, 0),
    [kassalar]
  );
  const openCount = kassalar.filter((k) => k.cashier_status === "open").length;
  const closedCount = kassalar.filter((k) => k.cashier_status === "closed").length;

  // recommend_open alertindəki bağlı kassaları flaglə
  const recommendedKassaIds = useMemo(() => {
    const ids = new Set();
    for (let i = alerts.length - 1; i >= Math.max(0, alerts.length - 10); i--) {
      const a = alerts[i];
      if ((a.level === "recommend_open" || a.level === "forecast_open") && a.kassaId) {
        ids.add(a.kassaId);
      }
    }
    return ids;
  }, [alerts]);

  // ---- actions ----
  const activateBranch = async (id) => {
    await fetch(`${API_URL}/api/branches/${id}/activate`, { method: "POST" });
  };
  const signal = async (kassaId) =>
    fetch(`${API_URL}/api/signal/activate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId: snap.activeBranchId, kassaId }),
    });
  const toggleOpen = async (kassaId, status) =>
    fetch(`${API_URL}/api/branches/${snap.activeBranchId}/kassalar/${kassaId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cashier_status: status }),
    });
  const openAndCall = async (kassaId) =>
    fetch(`${API_URL}/api/open-and-call`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ branchId: snap.activeBranchId, kassaId }),
    });
  const assign = async (kassaId, employeeId) =>
    fetch(`${API_URL}/api/branches/${snap.activeBranchId}/kassalar/${kassaId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assigned_employee_id: employeeId }),
    });

  return (
    <div className="min-h-screen">
      <header className="bg-gradient-to-br from-bravo-dark via-bravo to-bravo-mid text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 pointer-events-none" style={{
          backgroundImage: "radial-gradient(circle at 20% 0%, rgba(126,217,87,0.4), transparent 40%), radial-gradient(circle at 80% 100%, rgba(199,240,168,0.25), transparent 40%)"
        }} />
        <div className="relative max-w-7xl mx-auto px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BravoLogo />
            <div>
              <h1 className="text-2xl font-bold leading-tight tracking-tight">
                Queue<span className="text-bravo-light">AI</span>
                <span className="ml-2 text-xs font-medium uppercase tracking-[0.25em] text-white/50 align-middle">
                  {t("header.dashboard")}
                </span>
              </h1>
              <p className="text-sm text-white/70 mt-0.5">
                {branch ? `${branch.name} · ${branch.address}` : t("header.loading")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <BranchSelector
              branches={branches}
              activeBranchId={snap?.activeBranchId}
              onChange={activateBranch}
            />
            <LanguageToggle />
            <Link
              href="/admin"
              className="text-sm font-semibold bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg px-3 py-2 border border-white/10 transition"
            >
              {t("header.admin")}
            </Link>
            <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1.5 border border-white/10">
              <span
                className={`w-2 h-2 rounded-full ${
                  connected ? "bg-bravo-light pulse-green" : "bg-red-400"
                }`}
              />
              <span className="text-xs font-semibold">{connected ? t("header.live") : t("header.off")}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* üst sətir: mağaza occupancy + kassa xülasəsi */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <StoreOccupancy
              current={branch?.store_occupancy ?? 0}
              forecast={branch?.occupancy_forecast}
            />
          </div>
          <div className="bg-white rounded-2xl shadow-soft ring-1 ring-bravo-lighter/60 p-4 grid grid-cols-3 gap-2 text-center">
            <Mini label={t("stat.open")} value={openCount} tone="text-bravo-dark" icon="●" iconClass="text-bravo-light" />
            <Mini label={t("stat.closed")} value={closedCount} tone="text-bravo-ink/50" icon="○" iconClass="text-bravo-ink/30" />
            <Mini label={t("stat.inQueue")} value={totalQueue} tone="text-amber-600" icon="⏱" iconClass="text-amber-500" />
          </div>
        </section>

        {/* kassalar */}
        <section>
          <SectionTitle
            title={t("section.kassalar")}
            subtitle={t("section.kassalar.sub")}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
            {kassalar.map((k) => (
              <KassaCard
                key={k.id}
                kassa={k}
                employees={employees}
                recommended={recommendedKassaIds.has(k.id) && k.cashier_status === "closed"}
                onSignal={k.cashier_status === "closed" ? openAndCall : signal}
                onToggleOpen={toggleOpen}
                onAssign={assign}
              />
            ))}
            {kassalar.length === 0 && (
              <div className="col-span-full text-center py-12 text-bravo-ink/50">
                {t("section.noKassa")}
              </div>
            )}
          </div>
        </section>

        {/* live chart */}
        <section>
          <SectionTitle
            title={t("section.trend")}
            subtitle={t("section.trend.sub")}
          />
          <div className="mt-4 bg-white rounded-2xl shadow-soft ring-1 ring-bravo-lighter/60 p-4">
            <LiveQueueChart
              trend={trend}
              kassalar={kassalar.filter((k) => k.cashier_status === "open")}
            />
          </div>
        </section>

        {/* alerts */}
        <section>
          <SectionTitle title={t("section.alerts")} subtitle={t("section.alerts.sub")} />
          <div className="mt-4">
            <AlertList alerts={alerts} />
          </div>
        </section>

        {/* kassir reytinqi */}
        <section>
          <SectionTitle
            title={t("section.team")}
            subtitle={t("section.team.sub")}
          />
          <div className="mt-4">
            <CashierLeaderboard employees={employees} kassalar={kassalar} />
          </div>
        </section>

        <footer className="text-center text-bravo-ink/40 text-xs pt-8">
          {t("footer.brand")}
        </footer>
      </main>

      <SignalPopup alert={popup} onClose={() => setPopup(null)} />
    </div>
  );
}

function Mini({ label, value, tone, icon, iconClass }) {
  return (
    <div className="flex flex-col items-center justify-center py-1">
      <div className="flex items-center gap-1.5">
        {icon && <span className={`text-base leading-none ${iconClass}`}>{icon}</span>}
        <div className="text-[10px] uppercase tracking-[0.15em] text-bravo-ink/50 font-bold">{label}</div>
      </div>
      <div className={`text-3xl font-extrabold tabular-nums mt-1 ${tone}`}>{value}</div>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div>
      <h2 className="text-xl font-bold text-bravo-ink">{title}</h2>
      <p className="text-sm text-bravo-ink/60">{subtitle}</p>
    </div>
  );
}

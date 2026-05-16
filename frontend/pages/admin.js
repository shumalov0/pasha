import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BravoLogo from "../components/BravoLogo";
import LanguageToggle from "../components/LanguageToggle";
import { useI18n } from "../lib/i18n";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const SHIFTS = ["Səhər (08-16)", "Günorta (12-20)", "Axşam (16-00)"];

async function api(path, opts = {}) {
  const r = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  return r.json();
}

export default function Admin() {
  const { t } = useI18n();
  const [branches, setBranches] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [state, setState] = useState(null);
  const [q, setQ] = useState("");

  const reload = async () => {
    const list = await api("/api/branches");
    setBranches(list);
    if (!selectedId && list[0]) setSelectedId(list[0].id);
    const s = await api("/api/state");
    setState(s);
  };

  useEffect(() => {
    reload();
  }, []);

  useEffect(() => {
    if (selectedId) {
      api(`/api/branches/${selectedId}/activate`, { method: "POST" }).then(() =>
        api("/api/state").then(setState)
      );
    }
  }, [selectedId]);

  const selected = state?.activeBranch && state.activeBranchId === selectedId
    ? state.activeBranch
    : null;

  const employees = selected?.employees || [];
  const kassalar = selected?.kassalar || [];

  const filteredBranches = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return branches;
    return branches.filter(
      (b) =>
        b.name.toLowerCase().includes(s) ||
        b.city.toLowerCase().includes(s) ||
        String(b.number).includes(s)
    );
  }, [branches, q]);

  // ---- branch actions ----
  const addBranch = async () => {
    const name = prompt(t("admin.prompt.branchName"), `Bravo #${branches.length + 1}`);
    if (!name) return;
    const city = prompt(t("admin.prompt.city"), t("admin.prompt.cityDefault"));
    const address = prompt(t("admin.prompt.address"), "");
    const b = await api("/api/branches", { method: "POST", body: { name, city, address } });
    await reload();
    setSelectedId(b.id);
  };
  const removeBranch = async (id) => {
    if (!confirm(t("admin.confirm.deleteBranch"))) return;
    await api(`/api/branches/${id}`, { method: "DELETE" });
    setSelectedId(null);
    await reload();
  };

  // ---- kassa actions ----
  const addKassa = async () => {
    await api(`/api/branches/${selectedId}/kassalar`, { method: "POST", body: {} });
    await reload();
  };
  const removeKassa = async (kid) => {
    if (!confirm(t("admin.confirm.deleteKassa"))) return;
    await api(`/api/branches/${selectedId}/kassalar/${kid}`, { method: "DELETE" });
    await reload();
  };
  const setKassa = async (kid, patch) => {
    await api(`/api/branches/${selectedId}/kassalar/${kid}`, { method: "PUT", body: patch });
    await reload();
  };

  // ---- employee actions ----
  const addEmployee = async () => {
    const name = prompt(t("admin.prompt.empName"));
    if (!name) return;
    const shift = prompt(t("admin.prompt.shift", { shifts: SHIFTS.join(" / ") }), SHIFTS[0]) || SHIFTS[0];
    await api("/api/employees", {
      method: "POST",
      body: { name, branch_id: selectedId, shift },
    });
    await reload();
  };
  const removeEmployee = async (id) => {
    if (!confirm(t("admin.confirm.deleteEmployee"))) return;
    await api(`/api/employees/${id}`, { method: "DELETE" });
    await reload();
  };
  const updateEmpShift = async (id, shift) => {
    await api(`/api/employees/${id}`, { method: "PUT", body: { shift } });
    await reload();
  };

  return (
    <div className="min-h-screen">
      <header className="bg-bravo text-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <BravoLogo />
            <div>
              <h1 className="text-xl font-bold">{t("admin.title")}</h1>
              <p className="text-xs text-white/70">
                {t("admin.sub")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <Link
              href="/"
              className="text-sm bg-white/10 hover:bg-white/20 rounded-lg px-3 py-2"
            >
              {t("admin.backToDashboard")}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-12 gap-6">
        {/* sidebar — filiallar */}
        <aside className="col-span-12 lg:col-span-4 bg-white rounded-2xl shadow-soft ring-1 ring-bravo-lighter/60 p-3 h-fit">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h2 className="font-bold text-bravo-ink">
              {t("admin.branches")} <span className="text-bravo-ink/50 text-sm">({branches.length})</span>
            </h2>
            <button
              onClick={addBranch}
              className="text-xs font-semibold bg-bravo text-white rounded-md px-2 py-1 hover:bg-bravo-mid"
            >
              {t("admin.new")}
            </button>
          </div>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("admin.searchPlaceholder")}
            className="w-full px-2 py-1.5 text-sm rounded-md bg-bravo-bg outline-none mb-2"
          />
          <ul className="max-h-[70vh] overflow-y-auto divide-y divide-bravo-ink/5">
            {filteredBranches.map((b) => (
              <li
                key={b.id}
                onClick={() => setSelectedId(b.id)}
                className={`flex items-center justify-between gap-2 px-2 py-2 cursor-pointer text-sm rounded ${
                  selectedId === b.id ? "bg-bravo-lighter" : "hover:bg-bravo-bg"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate">
                    #{b.number} · {b.city}
                  </div>
                  <div className="text-xs text-bravo-ink/50 truncate">
                    {t("admin.kassaCountInfo", { kassa: b.kassaCount, emp: b.employeeCount })}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeBranch(b.id);
                  }}
                  className="text-xs text-red-600 hover:underline"
                >
                  {t("admin.delete")}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* sağ panel — seçilmiş filial */}
        <section className="col-span-12 lg:col-span-8 space-y-6">
          {!selected ? (
            <div className="text-center py-20 text-bravo-ink/50">{t("admin.pickBranch")}</div>
          ) : (
            <>
              <div className="bg-white rounded-2xl shadow-soft ring-1 ring-bravo-lighter/60 p-5">
                <h2 className="text-lg font-bold text-bravo-ink">{selected.name}</h2>
                <p className="text-sm text-bravo-ink/60">{selected.address}</p>
              </div>

              {/* kassalar */}
              <div className="bg-white rounded-2xl shadow-soft ring-1 ring-bravo-lighter/60 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-bravo-ink">
                    {t("admin.kassalar")} <span className="text-bravo-ink/50 text-sm">({kassalar.length})</span>
                  </h3>
                  <button
                    onClick={addKassa}
                    className="text-xs font-semibold bg-bravo text-white rounded-md px-2 py-1 hover:bg-bravo-mid"
                  >
                    {t("admin.addKassa")}
                  </button>
                </div>
                <table className="w-full text-sm">
                  <thead className="text-xs uppercase text-bravo-ink/50">
                    <tr className="border-b border-bravo-ink/10">
                      <th className="text-left py-2">{t("admin.col.name")}</th>
                      <th className="text-left">{t("admin.col.status")}</th>
                      <th className="text-left">{t("admin.col.assigned")}</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {kassalar.map((k) => (
                      <tr key={k.id} className="border-b border-bravo-ink/5">
                        <td className="py-2 font-semibold">{k.name}</td>
                        <td>
                          <select
                            value={k.cashier_status}
                            onChange={(e) => setKassa(k.id, { cashier_status: e.target.value })}
                            className="rounded-md bg-bravo-bg px-2 py-1 text-xs"
                          >
                            <option value="open">{t("admin.status.open")}</option>
                            <option value="closed">{t("admin.status.closed")}</option>
                          </select>
                        </td>
                        <td>
                          <select
                            value={k.assigned_employee_id ?? ""}
                            onChange={(e) =>
                              setKassa(k.id, { assigned_employee_id: e.target.value || null })
                            }
                            className="rounded-md bg-bravo-bg px-2 py-1 text-xs min-w-[180px]"
                          >
                            <option value="">{t("admin.noneShort")}</option>
                            {employees.map((e) => (
                              <option key={e.id} value={e.id}>
                                {e.name} · {e.shift}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="text-right">
                          <button
                            onClick={() => removeKassa(k.id)}
                            className="text-xs text-red-600 hover:underline"
                          >
                            {t("admin.delete")}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {kassalar.length === 0 && (
                      <tr>
                        <td colSpan={4} className="text-center py-6 text-bravo-ink/40">
                          {t("admin.noKassa")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* işçilər */}
              <div className="bg-white rounded-2xl shadow-soft ring-1 ring-bravo-lighter/60 p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-bravo-ink">
                    {t("admin.employees")} <span className="text-bravo-ink/50 text-sm">({employees.length})</span>
                  </h3>
                  <button
                    onClick={addEmployee}
                    className="text-xs font-semibold bg-bravo text-white rounded-md px-2 py-1 hover:bg-bravo-mid"
                  >
                    {t("admin.addEmployee")}
                  </button>
                </div>
                <table className="w-full text-sm">
                  <thead className="text-xs uppercase text-bravo-ink/50">
                    <tr className="border-b border-bravo-ink/10">
                      <th className="text-left py-2">{t("admin.col.name")}</th>
                      <th className="text-left">{t("admin.col.shift")}</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((e) => (
                      <tr key={e.id} className="border-b border-bravo-ink/5">
                        <td className="py-2 font-semibold">{e.name}</td>
                        <td>
                          <select
                            value={e.shift}
                            onChange={(ev) => updateEmpShift(e.id, ev.target.value)}
                            className="rounded-md bg-bravo-bg px-2 py-1 text-xs"
                          >
                            {SHIFTS.map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td className="text-right">
                          <button
                            onClick={() => removeEmployee(e.id)}
                            className="text-xs text-red-600 hover:underline"
                          >
                            {t("admin.delete")}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {employees.length === 0 && (
                      <tr>
                        <td colSpan={3} className="text-center py-6 text-bravo-ink/40">
                          {t("admin.noEmployee")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

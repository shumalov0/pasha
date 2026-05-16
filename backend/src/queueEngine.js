// queueEngine.js — multi-branch model
//
// Vacib məntiq:
//  * BAĞLI kassada queue_count HƏMİŞƏ 0-dır (müştəri görür, getməz).
//  * AÇIQ kassalarda real yığım simulyasiya olunur.
//  * Mağazadakı ümumi insan sayı (`store_occupancy`) ayrıca metrikadır —
//    bu artırsa, açıq kassalar onsuz da yüklənəcək, ona görə proaktiv
//    "bağlı kassanı aç" təlimatı vermək olar.

import { loadStore, saveStore, uid } from "./data.js";
import { seedStore } from "./seed.js";

export const state = loadStore() || seedStore();
saveStore(state);

const HISTORY_LIMIT = 60 * 30;

function nowIso() {
  return new Date().toISOString();
}

function step(prev, drift, max = 8) {
  const noise = (Math.random() - 0.5) * 1.4;
  let n = Math.round(prev + drift + noise);
  if (n < 0) n = 0;
  if (n > max) n = max;
  return n;
}

function activeBranch() {
  return state.branches.find((b) => b.id === state.activeBranchId);
}

export function tickActiveBranch() {
  const b = activeBranch();
  if (!b) return;

  // mağazadakı ümumi insan dalğaşlandırılır — bəlli aralıqda sabit qalır,
  // balıq deməkdir 30..55 bəndi (demo üçün realistik).
  const target = 42;
  const diff = target - b.store_occupancy;
  const occDrift = diff * 0.05 + (Math.random() - 0.5) * 1.5;
  b.store_occupancy = Math.max(15, Math.min(70, Math.round(b.store_occupancy + occDrift)));

  // hər açıq kassada — yük mağazanın ümumi sıxlığından asılı
  const opens = b.kassalar.filter((k) => k.cashier_status === "open");
  // hər kassanın optimal yükü təqribən 3 nəfərdir
  const optimalQueue = 3;
  const realDensity = opens.length > 0 ? b.store_occupancy / opens.length : 0; // məsələn 42/5 = 8.4
  // hedeф queue: 0..6 aralığında
  const targetQueue = Math.min(6, Math.max(0, realDensity * 0.4));

  for (const k of b.kassalar) {
    if (k.cashier_status !== "open") {
      k.queue_count = 0;
    } else {
      // queue tedricən hedəfə yaxınlaşsın — daşmasın
      const drift = (targetQueue - k.queue_count) * 0.35;
      k.queue_count = step(k.queue_count, drift, 8);
    }
    k.last_update = nowIso();
  }

  const ts = Date.now();
  for (const k of b.kassalar) {
    b.history.push({ ts, kassaId: k.id, queue_count: k.queue_count, store_occupancy: b.store_occupancy });
  }
  if (b.history.length > HISTORY_LIMIT) {
    b.history.splice(0, b.history.length - HISTORY_LIMIT);
  }

  // canlı işçi performans metrikləri — açıq kassada
  const empByKassa = new Map(
    b.kassalar.filter((k) => k.cashier_status === "open" && k.assigned_employee_id)
      .map((k) => [k.assigned_employee_id, k])
  );
  for (const emp of state.employees.filter((e) => e.branch_id === b.id)) {
    if (!emp.metrics) continue;
    const m = emp.metrics;
    const onKassa = empByKassa.has(emp.id);
    if (onKassa) {
      // hər 2 saniyədə təxminən items_per_min/30 məhsul tarayur
      const inc = Math.max(0, Math.round((m.items_per_min / 30) + (Math.random() - 0.5) * 1.5));
      m.items_today += inc;
      // hər ~10 məhsulda 1 müştəri
      if (Math.random() < 0.18) m.customers_today += 1;
      // sürət kısa fluktuasiya
      m.items_per_min = Math.max(
        8,
        Math.min(40, +(m.items_per_min + (Math.random() - 0.5) * 0.4).toFixed(1))
      );
      m.avg_sec_per_item = +(60 / m.items_per_min).toFixed(2);
      m.score = Math.round(
        (m.items_per_min / 36) * 50 + Math.min(1, m.items_today / 980) * 30 + (m.rating / 5) * 20
      );
    }
  }
}

// ---- mutasiyalar ----

export function setActiveBranch(branchId) {
  if (state.branches.some((b) => b.id === branchId)) {
    state.activeBranchId = branchId;
    saveStore(state);
  }
}

export function addBranch({ name, city, address }) {
  const b = {
    id: uid("br"),
    number: state.branches.length + 1,
    name: name || `Bravo #${state.branches.length + 1}`,
    city: city || "—",
    address: address || "",
    kassalar: [],
    store_occupancy: 0,
    history: [],
  };
  state.branches.push(b);
  saveStore(state);
  return b;
}

export function updateBranch(branchId, patch) {
  const b = state.branches.find((x) => x.id === branchId);
  if (!b) return null;
  Object.assign(b, patch);
  saveStore(state);
  return b;
}

export function deleteBranch(branchId) {
  const i = state.branches.findIndex((b) => b.id === branchId);
  if (i === -1) return false;
  state.branches.splice(i, 1);
  state.employees = state.employees.filter((e) => e.branch_id !== branchId);
  if (state.activeBranchId === branchId && state.branches[0]) {
    state.activeBranchId = state.branches[0].id;
  }
  saveStore(state);
  return true;
}

export function addKassa(branchId, { name } = {}) {
  const b = state.branches.find((x) => x.id === branchId);
  if (!b) return null;
  const k = {
    id: uid("ks"),
    name: name || `Kassa ${b.kassalar.length + 1}`,
    cashier_status: "closed",
    assigned_employee_id: null,
    queue_count: 0,
    last_update: nowIso(),
  };
  b.kassalar.push(k);
  saveStore(state);
  return k;
}

export function updateKassa(branchId, kassaId, patch) {
  const b = state.branches.find((x) => x.id === branchId);
  if (!b) return null;
  const k = b.kassalar.find((x) => x.id === kassaId);
  if (!k) return null;
  if (patch.cashier_status === "open" || patch.cashier_status === "closed") {
    k.cashier_status = patch.cashier_status;
    if (patch.cashier_status === "closed") k.queue_count = 0;
  }
  if ("assigned_employee_id" in patch) k.assigned_employee_id = patch.assigned_employee_id;
  if ("name" in patch && patch.name) k.name = patch.name;
  k.last_update = nowIso();
  saveStore(state);
  return k;
}

export function deleteKassa(branchId, kassaId) {
  const b = state.branches.find((x) => x.id === branchId);
  if (!b) return false;
  const i = b.kassalar.findIndex((x) => x.id === kassaId);
  if (i === -1) return false;
  b.kassalar.splice(i, 1);
  saveStore(state);
  return true;
}

export function addEmployee({ name, branch_id, shift }) {
  const itemsPerMin = +(180 + Math.random() * 180) / 10;
  const e = {
    id: uid("emp"),
    name,
    branch_id,
    shift: shift || "—",
    metrics: {
      items_per_min: +itemsPerMin.toFixed(1),
      avg_sec_per_item: +(60 / itemsPerMin).toFixed(2),
      items_today: 0,
      customers_today: 0,
      rating: 4.5,
      score: 50,
    },
  };
  state.employees.push(e);
  saveStore(state);
  return e;
}

export function updateEmployee(empId, patch) {
  const e = state.employees.find((x) => x.id === empId);
  if (!e) return null;
  Object.assign(e, patch);
  saveStore(state);
  return e;
}

export function deleteEmployee(empId) {
  const i = state.employees.findIndex((e) => e.id === empId);
  if (i === -1) return false;
  state.employees.splice(i, 1);
  // bu işçi təyin edilmiş kassaları sıfırla
  for (const b of state.branches) {
    for (const k of b.kassalar) {
      if (k.assigned_employee_id === empId) k.assigned_employee_id = null;
    }
  }
  saveStore(state);
  return true;
}

// Manual operator hərəkəti: bağlı kassanı aç + kassir çağır
export function openAndCall(branchId, kassaId, employeeId = null) {
  const b = state.branches.find((x) => x.id === branchId);
  if (!b) return null;
  const k = b.kassalar.find((x) => x.id === kassaId);
  if (!k) return null;
  k.cashier_status = "open";
  if (employeeId) k.assigned_employee_id = employeeId;
  k.last_update = nowIso();
  saveStore(state);
  return k;
}

// AI servisindən gələn real ölçü
export function setQueueCount(branchId, kassaId, count) {
  const b = state.branches.find((x) => x.id === branchId);
  if (!b) return;
  const k = b.kassalar.find((x) => x.id === kassaId);
  if (!k) return;
  if (k.cashier_status !== "open") return; // bağlı kassada məntiqsiz
  k.queue_count = Math.max(0, Math.min(50, Number(count) || 0));
  k.last_update = nowIso();
}

export function setStoreOccupancy(branchId, occ) {
  const b = state.branches.find((x) => x.id === branchId);
  if (!b) return;
  b.store_occupancy = Math.max(0, Math.min(500, Number(occ) || 0));
}

export function pushAlert(alert) {
  state.alerts.push(alert);
  if (state.alerts.length > 300) {
    state.alerts.splice(0, state.alerts.length - 300);
  }
}

export function triggerManualSignal(branchId, kassaId, message) {
  const b = state.branches.find((x) => x.id === branchId);
  const k = b?.kassalar.find((x) => x.id === kassaId);
  const a = {
    id: uid("al"),
    level: "manual",
    branchId,
    branchName: b?.name,
    kassaId,
    kassaName: k?.name,
    queue_count: k?.queue_count ?? 0,
    message: message || `${k?.name ?? "Kassa"} — siqnal göndərildi. Kassirin gəlməsi gözlənilir.`,
    ts: Date.now(),
  };
  pushAlert(a);
  saveStore(state);
  return a;
}

export function getActiveBranch() {
  return activeBranch();
}

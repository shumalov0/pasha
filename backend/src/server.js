// Bravo QueueAI backend — multi-branch + admin
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";

import {
  state,
  tickActiveBranch,
  setActiveBranch,
  addBranch,
  updateBranch,
  deleteBranch,
  addKassa,
  updateKassa,
  deleteKassa,
  addEmployee,
  updateEmployee,
  deleteEmployee,
  openAndCall,
  setQueueCount,
  setStoreOccupancy,
  triggerManualSignal,
  getActiveBranch,
} from "./queueEngine.js";
import { evaluateAlerts } from "./alertEngine.js";
import { predictKassa, predictOccupancy } from "./prediction.js";

const PORT = process.env.PORT || 4000;
const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// ---- helpers ----
function snapshot() {
  const b = getActiveBranch();
  if (!b) return { activeBranch: null, branches: [] };
  return {
    ts: Date.now(),
    activeBranchId: state.activeBranchId,
    branchesIndex: state.branches.map((x) => ({
      id: x.id,
      number: x.number,
      name: x.name,
      city: x.city,
      kassaCount: x.kassalar.length,
      openKassaCount: x.kassalar.filter((k) => k.cashier_status === "open").length,
    })),
    activeBranch: {
      id: b.id,
      name: b.name,
      city: b.city,
      address: b.address,
      store_occupancy: b.store_occupancy,
      occupancy_forecast: predictOccupancy(b.history, 5),
      kassalar: b.kassalar.map((k) => ({
        ...k,
        prediction:
          k.cashier_status === "open" ? predictKassa(k.id, b.history) : null,
        assigned_employee:
          state.employees.find((e) => e.id === k.assigned_employee_id) || null,
      })),
      employees: state.employees.filter((e) => e.branch_id === b.id),
    },
  };
}

function broadcast() {
  io.emit("state", snapshot());
}

// ---- REST ----
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// branches
app.get("/api/branches", (_req, res) => {
  res.json(
    state.branches.map((b) => ({
      id: b.id,
      number: b.number,
      name: b.name,
      city: b.city,
      address: b.address,
      kassaCount: b.kassalar.length,
      openKassaCount: b.kassalar.filter((k) => k.cashier_status === "open").length,
      employeeCount: state.employees.filter((e) => e.branch_id === b.id).length,
    }))
  );
});

app.post("/api/branches", (req, res) => {
  const b = addBranch(req.body || {});
  broadcast();
  res.json(b);
});

app.put("/api/branches/:id", (req, res) => {
  const b = updateBranch(req.params.id, req.body || {});
  if (!b) return res.status(404).json({ error: "not found" });
  broadcast();
  res.json(b);
});

app.delete("/api/branches/:id", (req, res) => {
  deleteBranch(req.params.id);
  broadcast();
  res.json({ ok: true });
});

app.post("/api/branches/:id/activate", (req, res) => {
  setActiveBranch(req.params.id);
  broadcast();
  res.json({ ok: true });
});

// kassalar
app.post("/api/branches/:bid/kassalar", (req, res) => {
  const k = addKassa(req.params.bid, req.body || {});
  if (!k) return res.status(404).json({ error: "branch not found" });
  broadcast();
  res.json(k);
});

app.put("/api/branches/:bid/kassalar/:kid", (req, res) => {
  const k = updateKassa(req.params.bid, req.params.kid, req.body || {});
  if (!k) return res.status(404).json({ error: "not found" });
  broadcast();
  res.json(k);
});

app.delete("/api/branches/:bid/kassalar/:kid", (req, res) => {
  deleteKassa(req.params.bid, req.params.kid);
  broadcast();
  res.json({ ok: true });
});

// employees
app.get("/api/employees", (req, res) => {
  const { branch_id } = req.query;
  let list = state.employees;
  if (branch_id) list = list.filter((e) => e.branch_id === branch_id);
  res.json(list);
});

app.post("/api/employees", (req, res) => {
  const e = addEmployee(req.body || {});
  broadcast();
  res.json(e);
});

app.put("/api/employees/:id", (req, res) => {
  const e = updateEmployee(req.params.id, req.body || {});
  if (!e) return res.status(404).json({ error: "not found" });
  broadcast();
  res.json(e);
});

app.delete("/api/employees/:id", (req, res) => {
  deleteEmployee(req.params.id);
  broadcast();
  res.json({ ok: true });
});

// operator hərəkətləri
app.post("/api/signal/activate", (req, res) => {
  const { branchId, kassaId } = req.body || {};
  const bid = branchId || state.activeBranchId;
  const a = triggerManualSignal(bid, kassaId);
  io.emit("alert", a);
  broadcast();
  res.json({ ok: true, alert: a });
});

app.post("/api/open-and-call", (req, res) => {
  const { branchId, kassaId, employeeId } = req.body || {};
  const bid = branchId || state.activeBranchId;
  const k = openAndCall(bid, kassaId, employeeId);
  if (!k) return res.status(404).json({ error: "not found" });
  const a = triggerManualSignal(
    bid,
    kassaId,
    `${k.name} açıldı — kassir siqnalla çağırıldı.`
  );
  io.emit("alert", a);
  broadcast();
  res.json({ ok: true, kassa: k, alert: a });
});

// Python AI endpoints
app.post("/api/queue_count", (req, res) => {
  const { branchId, kassaId, queue_count } = req.body || {};
  setQueueCount(branchId || state.activeBranchId, kassaId, queue_count);
  broadcast();
  res.json({ ok: true });
});

app.post("/api/store_occupancy", (req, res) => {
  const { branchId, occupancy } = req.body || {};
  setStoreOccupancy(branchId || state.activeBranchId, occupancy);
  broadcast();
  res.json({ ok: true });
});

// snapshot
app.get("/api/state", (_req, res) => res.json(snapshot()));

// ---- WS ----
io.on("connection", (socket) => {
  socket.emit("state", snapshot());
  socket.emit("alerts", state.alerts.slice(-30));
});

// ---- main tick ----
setInterval(() => {
  tickActiveBranch();
  const fired = evaluateAlerts(getActiveBranch());
  broadcast();
  for (const a of fired) io.emit("alert", a);
}, 2000);

server.listen(PORT, () => {
  console.log(`[bravo-backend] http://localhost:${PORT}`);
  console.log(`[bravo-backend] ${state.branches.length} filial yüklənib`);
});

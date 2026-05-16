// alertEngine.js — yeni məntiq:
//   * BAĞLI kassada heç vaxt müştəri yığılmır (queue_count daim 0)
//   * Açıq kassaların orta yükü artırsa VƏ ən az 1 bağlı kassa varsa
//       => `recommend_open` təlimatı: "Kassa N-i açın"
//   * Mağazadakı store_occupancy proqnozu yüksəkdirsə proaktiv versiya
//   * Avtomatik səs siqnalı yoxdur — operator dashboard-da düyməni basır,
//     bu manual alert göndərir (kassada fiziki siqnal çalır).

import { pushAlert } from "./queueEngine.js";
import { predictOccupancy } from "./prediction.js";

const COOLDOWN_MS = 90_000;
const lastFired = new Map();

function canFire(key) {
  const prev = lastFired.get(key) || 0;
  const now = Date.now();
  if (now - prev < COOLDOWN_MS) return false;
  lastFired.set(key, now);
  return true;
}

// Açıq kassaların yük səviyyəsinə əsasən nə qədər əlavə kassa açılmalıdır?
function recommendedOpens(openLoadAvg, occupancy) {
  if (openLoadAvg >= 5) return 2;
  if (openLoadAvg >= 3.5) return 1;
  if (occupancy >= 55) return 1;
  return 0;
}

export function evaluateAlerts(branch) {
  const fired = [];
  if (!branch) return fired;
  const opens = branch.kassalar.filter((k) => k.cashier_status === "open");
  const closeds = branch.kassalar.filter((k) => k.cashier_status === "closed");
  if (closeds.length === 0) return fired;

  const loadAvg =
    opens.length > 0 ? opens.reduce((s, k) => s + k.queue_count, 0) / opens.length : 0;
  const occ = branch.store_occupancy ?? 0;

  // 1) cari hal
  const need = recommendedOpens(loadAvg, occ);
  if (need > 0) {
    const targets = closeds.slice(0, need);
    for (const t of targets) {
      const key = `${branch.id}-open-${t.id}`;
      if (!canFire(key)) continue;
      const a = {
        id: `rec-${t.id}-${Date.now()}`,
        level: "recommend_open",
        silent: true,
        branchId: branch.id,
        branchName: branch.name,
        kassaId: t.id,
        kassaName: t.name,
        message: `Açıq kassalarda orta ${loadAvg.toFixed(1)} nəfər · mağazada ${occ} müştəri. ${t.name}-ni açın və kassir göndərin.`,
        load_avg: +loadAvg.toFixed(1),
        store_occupancy: occ,
        ts: Date.now(),
      };
      pushAlert(a);
      fired.push(a);
    }
  }

  // 2) proaktiv (5 dəq sonra mağazada nə qədər insan olacaq?)
  const occForecast = predictOccupancy(branch.history, 5);
  if (
    occForecast.predicted >= 50 &&
    occForecast.delta >= 6 &&
    canFire(`${branch.id}-forecast-occ`)
  ) {
    const target = closeds[0];
    if (target) {
      const a = {
        id: `fc-${target.id}-${Date.now()}`,
        level: "forecast_open",
        silent: true,
        branchId: branch.id,
        branchName: branch.name,
        kassaId: target.id,
        kassaName: target.name,
        message: `5 dəqiqəyə mağazada ~${occForecast.predicted} müştəri gözlənilir. İndidən ${target.name}-ni açmağa hazırlaşın.`,
        store_occupancy_forecast: occForecast.predicted,
        ts: Date.now(),
      };
      pushAlert(a);
      fired.push(a);
    }
  }

  return fired;
}

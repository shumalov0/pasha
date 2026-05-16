// seed.js — Bravo Supermarket-in 144 filialını mock yaradır
// Şəhər siyahısı təxminidir; əsas məqsəd realistik admin UX göstərməkdir.

import { uid } from "./data.js";

const CITIES = [
  "Bakı", "Sumqayıt", "Gəncə", "Mingəçevir", "Şirvan", "Lənkəran", "Şəki",
  "Naxçıvan", "Quba", "Xaçmaz", "Göyçay", "Bərdə", "Yevlax", "Salyan",
  "Cəlilabad", "Tovuz", "Qazax", "Ağdam", "Şamaxı", "Astara",
];

const STREETS = [
  "28 May", "Nizami", "Səbail", "Heydər Əliyev pr.", "Azadlıq pr.",
  "Yeni Yasamal", "Xətai", "Nəsimi", "Binəqədi", "Suraxanı", "Bakıxanov",
  "Memar Əcəmi", "Akademik Həsən Əliyev",
];

const FIRSTNAMES_M = [
  "Rəşad", "Elvin", "Cavid", "Tural", "Murad", "Orxan", "Kamran",
  "Elnur", "Anar", "Ramil", "Vüsal", "Tahir", "Kənan", "Fərid",
];
const FIRSTNAMES_F = [
  "Aysel", "Nigar", "Səbinə", "Lalə", "Günay", "Aytac", "Pərvin", "Nərmin",
  "Leyla", "Sevinc", "Aynur", "Şəhla", "Xəyalə", "Ülviyyə",
];
const LASTNAMES_M = [
  "Məmmədov", "Hüseynov", "Həsənov", "Rzayev", "Cəfərov",
  "Əliyev", "İsmayılov", "Quliyev", "Nəbiyev", "Abbasov",
];
const LASTNAMES_F = [
  "Məmmədova", "Hüseynova", "Həsənova", "Rzayeva", "Cəfərova",
  "Əliyeva", "İsmayılova", "Quliyeva", "Nəbiyeva", "Abbasova",
];

const SHIFTS = ["Səhər (08-16)", "Günorta (12-20)", "Axşam (16-00)"];

function rand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function ri(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFullName() {
  // 50/50 kişi/qadın — soyad cinsiyyətə uyğun
  if (Math.random() < 0.5) {
    return `${rand(FIRSTNAMES_M)} ${rand(LASTNAMES_M)}`;
  }
  return `${rand(FIRSTNAMES_F)} ${rand(LASTNAMES_F)}`;
}

export function seedStore() {
  const branches = [];
  const employees = [];
  let branchNumber = 1;

  // 144 filial — şəhərlərə paylanır
  for (let i = 0; i < 144; i++) {
    const city = CITIES[i % CITIES.length];
    const branchId = uid("br");
    const kassaCount = ri(3, 8);

    const kassalar = [];
    for (let k = 0; k < kassaCount; k++) {
      kassalar.push({
        id: uid("ks"),
        name: `Kassa ${k + 1}`,
        // başlanğıcda hamısı open, son 1-i bağlı (real demo üçün)
        cashier_status: k === kassaCount - 1 && kassaCount > 3 ? "closed" : "open",
        assigned_employee_id: null,
        queue_count: 0,
        last_update: new Date().toISOString(),
      });
    }

    branches.push({
      id: branchId,
      number: branchNumber++,
      name: `Bravo #${branchNumber - 1} — ${city}`,
      city,
      address: `${rand(STREETS)} küç. ${ri(1, 120)}`,
      kassalar,
      store_occupancy: ri(8, 40), // mağazadakı ümumi insan sayı
      history: [], // {ts, kassaId, queue_count, store_occupancy}
    });

    // hər filiala 2..kassaCount işçi
    const empCount = ri(2, kassaCount);
    for (let e = 0; e < empCount; e++) {
      const empId = uid("emp");
      // performans metrikləri — realistik demo üçün
      const itemsPerMin = +(ri(180, 360) / 10).toFixed(1); // 18.0 .. 36.0 məhsul/dəq
      const avgSecPerItem = +(60 / itemsPerMin).toFixed(2);
      const itemsToday = ri(120, 980);
      const customersToday = ri(20, 140);
      // bal: sürət (50%) + günlük məhsul həcmi (30%) + müştəri rəyi (20%)
      const rating = +(ri(35, 50) / 10).toFixed(1); // 3.5..5.0
      const score = Math.round(
        (itemsPerMin / 36) * 50 + (itemsToday / 980) * 30 + (rating / 5) * 20
      );
      const emp = {
        id: empId,
        name: randomFullName(),
        branch_id: branchId,
        shift: rand(SHIFTS),
        metrics: {
          items_per_min: itemsPerMin,
          avg_sec_per_item: avgSecPerItem,
          items_today: itemsToday,
          customers_today: customersToday,
          rating,
          score,
        },
      };
      employees.push(emp);
      // ilk açıq kassalara işçi təyin et
      const k = branches[branches.length - 1].kassalar.find(
        (kk) => kk.cashier_status === "open" && kk.assigned_employee_id === null
      );
      if (k) k.assigned_employee_id = empId;
    }
  }

  return {
    branches,
    employees,
    activeBranchId: branches[0].id,
    alerts: [],
    createdAt: Date.now(),
  };
}

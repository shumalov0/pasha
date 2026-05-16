// data.js — sadə JSON-əsaslı persistent store (hakaton üçün kifayət)
// Production: PostgreSQL / Prisma istifadə olunmalıdır.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, "..", "data", "store.json");

function ensureDir() {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function loadStore() {
  try {
    if (!fs.existsSync(DATA_FILE)) return null;
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveStore(store) {
  ensureDir();
  fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
}

// ID generatorlar
let lastId = Date.now();
export function uid(prefix = "id") {
  lastId += 1;
  return `${prefix}_${lastId.toString(36)}`;
}

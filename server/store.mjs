// Onde os dados ficam. STORE=file (padrão, um arquivo JSON, bom para testar)
// ou STORE=./server/store-postgres.mjs (usado na hospedagem).
import fs from "node:fs";
import path from "node:path";

export async function createStore(kind, dir) {
  if (kind !== "file") return (await import(new URL("./store-postgres.mjs", import.meta.url))).default();
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "tracker.json");
  let db = { users: {}, data: {} };
  try { db = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
  const flush = () => { const t = file + ".tmp"; fs.writeFileSync(t, JSON.stringify(db)); fs.renameSync(t, file); };
  return {
    async getSecret(fresh) { if (!db.secret) { db.secret = fresh; flush(); } return db.secret; },
    async getUserByEmail(email) { return Object.values(db.users).find(u => u.email === email) || null; },
    async getUserById(id) { return db.users[id] || null; },
    async createUser(u) { db.users[u.id] = u; flush(); return u; },
    async getStamps(id) { return Object.fromEntries(Object.entries(db.data[id] || {}).map(([k, v]) => [k, v.updated_at])); },
    async getPart(id, part) { return db.data[id]?.[part] || null; },
    async putPart(id, part, data) { const at = new Date().toISOString(); (db.data[id] ||= {})[part] = { data, updated_at: at }; flush(); return at; }
  };
}

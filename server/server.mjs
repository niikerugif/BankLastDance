// Servidor do tracker: login por e-mail e senha (ou Google) e o progresso de cada pessoa.
// Mesmo modelo do Rotino. Entrega o site e a API em /api.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { createStore } from "./store.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = (k, d = "") => process.env[k] ?? d;
const PORT = +env("PORT", 3000);
const GOOGLE_ID = env("GOOGLE_CLIENT_ID");

const store = await createStore(env("STORE", "file"), env("DATA_DIR", path.join(here, "data")));

// Chave que assina os logins: AUTH_SECRET, se existir; senão o servidor cria uma e guarda no banco.
const SECRET = env("AUTH_SECRET") || await store.getSecret(crypto.randomBytes(48).toString("hex"));
if (SECRET.length < 32) { console.error("AUTH_SECRET precisa ter pelo menos 32 caracteres."); process.exit(1); }

// O progresso é dividido em duas partes, para não reenviar saves e fotos a cada clique.
const PARTS = { progress: 5 * 1024 * 1024, files: 60 * 1024 * 1024 };

// ---- tokens assinados (HS256) ----
const sign = (p, days = 90) => { const body = Buffer.from(JSON.stringify({ ...p, exp: Date.now() + days * 864e5 })).toString("base64url"); return body + "." + crypto.createHmac("sha256", SECRET).update(body).digest("base64url"); };
function verify(t) {
  const [body, sig] = String(t || "").split("."); if (!body || !sig) return null;
  const good = crypto.createHmac("sha256", SECRET).update(body).digest("base64url");
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try { const p = JSON.parse(Buffer.from(body, "base64url")); return p.exp > Date.now() ? p : null; } catch { return null; }
}

// ---- senhas (scrypt) ----
const hashPw = pw => { const s = crypto.randomBytes(16); return s.toString("hex") + ":" + crypto.scryptSync(pw, s, 64).toString("hex"); };
function checkPw(pw, h) {
  const [s, k] = String(h || "").split(":"); if (!s || !k) return false;
  const a = crypto.scryptSync(pw, Buffer.from(s, "hex"), 64), b = Buffer.from(k, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const DUMMY = hashPw("dummy"); // evita revelar se o e-mail existe pelo tempo de resposta

// ---- limite de tentativas por IP (em memória) ----
const hits = new Map();
function limited(key, max = 20, win = 15 * 6e4) {
  const now = Date.now(), a = (hits.get(key) || []).filter(t => now - t < win); a.push(now); hits.set(key, a);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < win)) hits.delete(k);
  return a.length > max;
}

const pub = u => ({ id: u.id, email: u.email, name: u.name || "" });
const clientIp = req => String(req.headers["x-forwarded-for"] || "").split(",").map(s => s.trim()).filter(Boolean).pop() || req.socket.remoteAddress || "?";
const send = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(obj)); };
const fail = (res, code, error) => send(res, code, { error });
const validEmail = e => typeof e === "string" && e.length <= 254 && /^\S+@\S+\.\S+$/.test(e);

async function body(req, max = 64 * 1024) {
  let n = 0; const chunks = [];
  for await (const c of req) { n += c.length; if (n > max) throw Object.assign(new Error("too large"), { status: 413 }); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString() || "{}"); } catch { throw Object.assign(new Error("invalid json"), { status: 400 }); }
}

async function google(idToken) {
  if (!GOOGLE_ID) throw Object.assign(new Error("google disabled"), { status: 501 });
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idToken));
  if (!r.ok) throw Object.assign(new Error("invalid google token"), { status: 401 });
  const j = await r.json();
  if (j.aud !== GOOGLE_ID || String(j.email_verified) !== "true" || !j.email) throw Object.assign(new Error("invalid google token"), { status: 401 });
  return { email: String(j.email).toLowerCase(), name: j.name || "" };
}

async function api(req, res, url) {
  const ip = clientIp(req), p = url.pathname.replace(/^\/api/, "");
  try {
    if (req.method === "GET" && p === "/health") return send(res, 200, { ok: true, googleClientId: GOOGLE_ID });
    if (req.method === "POST" && p.startsWith("/auth/")) {
      if (limited(ip)) return fail(res, 429, "too many requests");
      const b = await body(req);
      if (p === "/auth/signup") {
        const email = String(b.email || "").trim().toLowerCase(), pw = String(b.password || "");
        if (!validEmail(email)) return fail(res, 400, "invalid email");
        if (pw.length < 8 || pw.length > 200) return fail(res, 400, "weak password");
        if (await store.getUserByEmail(email)) return fail(res, 409, "email exists");
        const u = await store.createUser({ id: crypto.randomUUID(), email, name: "", hash: hashPw(pw) });
        return send(res, 200, { token: sign({ sub: u.id }), user: pub(u) });
      }
      if (p === "/auth/login") {
        const email = String(b.email || "").trim().toLowerCase(), pw = String(b.password || "").slice(0, 200);
        const u = validEmail(email) ? await store.getUserByEmail(email) : null;
        const good = checkPw(pw, u?.hash || DUMMY) && !!u?.hash;
        if (!good) return fail(res, 401, "invalid credentials");
        return send(res, 200, { token: sign({ sub: u.id }), user: pub(u) });
      }
      if (p === "/auth/google") {
        const g = await google(String(b.idToken || ""));
        const u = await store.getUserByEmail(g.email) || await store.createUser({ id: crypto.randomUUID(), email: g.email, name: g.name, hash: null });
        return send(res, 200, { token: sign({ sub: u.id }), user: pub(u) });
      }
      return fail(res, 404, "not found");
    }
    // rotas autenticadas
    const t = verify((req.headers.authorization || "").replace(/^Bearer /, ""));
    const u = t && await store.getUserById(t.sub);
    if (!u) return fail(res, 401, "unauthorized");
    if (req.method === "GET" && p === "/me") return send(res, 200, { user: pub(u) });
    if (req.method === "GET" && p === "/data") return send(res, 200, { parts: await store.getStamps(u.id) });
    const m = /^\/data\/(progress|files)$/.exec(p);
    if (m && req.method === "GET") return send(res, 200, await store.getPart(u.id, m[1]) || { data: null, updated_at: null });
    if (m && req.method === "PUT") {
      if (limited("put:" + u.id, 300, 10 * 6e4)) return fail(res, 429, "too many requests");
      const b = await body(req, PARTS[m[1]]);
      if (!b.data || typeof b.data !== "object" || Array.isArray(b.data)) return fail(res, 400, "invalid data");
      // quem envia diz qual versão conhecia; se outro aparelho gravou depois, não sobrescreve sem avisar
      const current = (await store.getStamps(u.id))[m[1]] || null;
      if (!b.force && current !== (b.base || null)) return fail(res, 409, "changed elsewhere");
      return send(res, 200, { updated_at: await store.putPart(u.id, m[1], b.data) });
    }
    return fail(res, 404, "not found");
  } catch (e) {
    if (e.status) return fail(res, e.status, e.message);
    console.error(e); return fail(res, 500, "server error");
  }
}

// ---- site ----
const root = path.resolve(here, "..");
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png" };
// só o que faz parte do site: arquivos da raiz com essas extensões e as pastas de imagens
const PUBLIC = /^([\w-]+\.(html|css|js|json|webmanifest)|(icons|guia)\/[\w-]+\.png)$/;
const HIDDEN = new Set(["vercel.json"]);
function serve(req, res, url) {
  let rel; try { rel = decodeURIComponent(url.pathname).replace(/^\/+/, "") || "index.html"; } catch { return fail(res, 400, "bad request"); }
  if (!PUBLIC.test(rel) || HIDDEN.has(rel)) return fail(res, 404, "not found");
  const file = path.join(root, rel), ext = path.extname(file);
  if (!fs.existsSync(file)) return fail(res, 404, "not found");
  const h = { "Content-Type": MIME[ext], "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin" };
  h["Cache-Control"] = ext === ".png" || ext === ".json" ? "public, max-age=3600" : url.searchParams.has("v") ? "public, max-age=31536000, immutable" : "no-cache";
  const gz = ext !== ".png" && /\bgzip\b/.test(req.headers["accept-encoding"] || "");
  if (gz) { h["Content-Encoding"] = "gzip"; h["Vary"] = "Accept-Encoding"; }
  res.writeHead(200, h);
  if (req.method === "HEAD") return res.end();
  const stream = fs.createReadStream(file);
  gz ? stream.pipe(zlib.createGzip()).pipe(res) : stream.pipe(res);
}

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/api/")) return api(req, res, url);
  if (req.method === "GET" || req.method === "HEAD") return serve(req, res, url);
  fail(res, 404, "not found");
}).listen(PORT, () => console.log(`Tracker em http://localhost:${PORT}  (store: ${env("STORE", "file")}, Google: ${GOOGLE_ID ? "sim" : "não"})`));

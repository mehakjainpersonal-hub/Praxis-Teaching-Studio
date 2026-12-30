import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const json = (data, status = 200) => Response.json(data, { status });
export const hash = (s) => createHash("sha256").update(String(s)).digest("hex");
export const token = (n) => randomBytes(n).toString("base64url");
export const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
// Only people who were given the invite code can make an account, because AI calls cost money.
export const invited = (code) => Boolean(process.env.INVITE_CODE) && same(hash(code || ""), hash(process.env.INVITE_CODE));
export async function body(req, limit) {
  const text = await req.text();
  if (text.length > limit) throw Object.assign(new Error("Too much text."), { status: 413 });
  try { return JSON.parse(text); } catch { throw Object.assign(new Error("Unreadable request."), { status: 400 }); }
}
export const fail = (e) => { console.error(e); return json({ error: e.status ? e.message : "Something went wrong. Please try again." }, e.status || 500); };

const memory = (globalThis.studioStore ??= { forms: new Map(), responses: new Map(), users: new Map(), tokens: new Map(), accounts: new Map(), usage: new Map() });
const oops = (message, status) => Object.assign(new Error(message), { status });
// Without Supabase (only on your own computer) everything is held in memory.
const config = () => {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  if (url && key) return { url, key };
  if (process.env.VERCEL) throw oops("The database is not set up yet.", 503);
  return null;
};
const db = () => {
  const c = config();
  if (!c) return null;
  const { url, key } = c;
  return async (path, init = {}) => {
    const res = await fetch(`${url}/rest/v1/${path}`, { ...init, headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...init.headers } });
    if (!res.ok) throw new Error(`Database error ${res.status}`);
    return res.status === 201 || res.status === 204 ? null : res.json();
  };
};
export const store = {
  async addForm(id, keyHash, form) {
    const q = db();
    if (q) await q("studio_forms", { method: "POST", body: JSON.stringify({ id, key_hash: keyHash, form }) });
    else memory.forms.set(id, { key_hash: keyHash, form });
  },
  async getForm(id) {
    const q = db();
    return q ? (await q(`studio_forms?id=eq.${encodeURIComponent(id)}&select=key_hash,form`))[0] : memory.forms.get(id);
  },
  async responses(id) {
    const q = db();
    return q ? (await q(`studio_responses?form_id=eq.${encodeURIComponent(id)}&select=response&order=id&limit=500`)).map((r) => r.response) : memory.responses.get(id) ?? [];
  },
  async addResponse(id, response) {
    if ((await this.responses(id)).length >= 500) throw Object.assign(new Error("This form is full."), { status: 429 });
    const q = db();
    if (q) await q("studio_responses", { method: "POST", body: JSON.stringify({ form_id: id, response }) });
    else memory.responses.set(id, [...(memory.responses.get(id) ?? []), response]);
  },
};

// Accounts use Supabase Auth, so passwords are never stored or hashed by this app.
async function supa(path, init = {}, bearer) {
  const { url, key } = config();
  const res = await fetch(`${url}/auth/v1/${path}`, { ...init, headers: { apikey: key, Authorization: `Bearer ${bearer || key}`, "Content-Type": "application/json" } });
  return { ok: res.ok, status: res.status, data: await res.json().catch(() => ({})) };
}
const sessionFrom = (d) => ({ access: d.access_token, refresh: d.refresh_token, email: d.user?.email || "", name: d.user?.user_metadata?.name || "" });
const localSession = (user) => {
  const access = token(24), refresh = token(24);
  memory.tokens.set(access, user.email); memory.tokens.set(refresh, user.email);
  return { access, refresh, email: user.email, name: user.name };
};
export const auth = {
  async signUp(email, password, name) {
    if (!config()) {
      if (memory.users.has(email)) throw oops("An account with this email already exists.", 409);
      memory.users.set(email, { id: token(9), email, name, password: hash(password) });
    } else {
      const r = await supa("admin/users", { method: "POST", body: JSON.stringify({ email, password, email_confirm: true, user_metadata: { name } }) });
      if (!r.ok) throw r.status === 422 ? oops("An account with this email already exists, or the password is too weak.", 409) : new Error(`Sign-up failed ${r.status}`);
    }
    return this.signIn(email, password);
  },
  async signIn(email, password) {
    if (!config()) {
      const u = memory.users.get(email);
      if (!u || !same(u.password, hash(password))) throw oops("The email or password is not right.", 401);
      return localSession(u);
    }
    const r = await supa("token?grant_type=password", { method: "POST", body: JSON.stringify({ email, password }) });
    if (!r.ok) throw r.status === 429 ? oops("Too many attempts. Wait a minute.", 429) : oops("The email or password is not right.", 401);
    return sessionFrom(r.data);
  },
  async refresh(value) {
    if (!config()) {
      const u = memory.users.get(memory.tokens.get(value));
      if (!u) throw oops("Please sign in.", 401);
      return localSession(u);
    }
    const r = await supa("token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: value }) });
    if (!r.ok) throw oops("Please sign in.", 401);
    return sessionFrom(r.data);
  },
  async user(req) {
    const value = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
    if (!value) throw oops("Please sign in.", 401);
    if (!config()) {
      const u = memory.users.get(memory.tokens.get(value));
      if (!u) throw oops("Please sign in.", 401);
      return u;
    }
    const r = await supa("user", {}, value);
    if (!r.ok || !r.data.id) throw oops("Please sign in.", 401);
    return r.data;
  },
};
export const accounts = {
  async get(id) {
    const q = db();
    return q ? (await q(`studio_accounts?user_id=eq.${encodeURIComponent(id)}&select=data`))[0]?.data ?? null : memory.accounts.get(id) ?? null;
  },
  async put(id, data) {
    const q = db();
    if (q) await q("studio_accounts?on_conflict=user_id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ user_id: id, data, updated_at: new Date().toISOString() }) });
    else memory.accounts.set(id, data);
  },
  // One row per AI call, so each account has a daily ceiling.
  async spend(id) {
    const limit = Number(process.env.AI_DAILY_LIMIT) || 80, day = new Date().toISOString().slice(0, 10), q = db();
    const used = q ? (await q(`studio_usage?user_id=eq.${encodeURIComponent(id)}&day=eq.${day}&select=id&limit=${limit}`)).length : memory.usage.get(id + day) ?? 0;
    if (used >= limit) throw oops("You have reached today’s AI limit. It resets tomorrow.", 429);
    if (q) await q("studio_usage", { method: "POST", body: JSON.stringify({ user_id: id, day }) });
    else memory.usage.set(id + day, used + 1);
  },
};

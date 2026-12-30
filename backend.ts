// One interface, two homes. Inside Claude it is a try-out (answers stay in this browser).
// Hosted on the web it uses the server in /api, so students need no account.
export type Question = { id: string; text: string; type: "open" | "scale" | "choice"; options?: string[] };
export type Form = { id: string; title: string; questions: Question[] };
export type Response = { answers: Record<string, string>; name: string };

const claude = (window as any).claude;
export const preview = Boolean(claude?.use);
export const use = (n: string): Promise<any> => (preview ? claude.use(n) : Promise.resolve(null));

export type Session = { access: string; refresh: string; email: string; name: string };
const SESSION = "praxis-session";
export let session: Session | null = null;
try { session = JSON.parse(localStorage.getItem(SESSION) || "null"); } catch {}
export const setSession = (s: Session | null) => { session = s; try { s ? localStorage.setItem(SESSION, JSON.stringify(s)) : localStorage.removeItem(SESSION); } catch {} };
export let onExpired = () => {};
export const whenExpired = (f: () => void) => { onExpired = f; };

async function call(path: string, init: RequestInit = {}, retry = true): Promise<any> {
  const res = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...(session ? { Authorization: `Bearer ${session.access}` } : {}), ...(init.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && data.error === "Please sign in." && session && retry) {
    // The sign-in lasts an hour; renew it quietly, or ask the person to sign in again.
    const next = await fetch("/api/auth", { method: "POST", body: JSON.stringify({ action: "refresh", refresh: session.refresh }) });
    if (next.ok) { setSession(await next.json()); return call(path, init, false); }
    setSession(null); onExpired();
  }
  if (!res.ok) throw Object.assign(new Error(data.error || "The server did not answer."), { shown: true });
  return data;
}

export const signIn = async (fields: { action: "signin" | "signup"; email: string; password: string; name?: string; invite?: string }) => setSession(await call("/api/auth", { method: "POST", body: JSON.stringify(fields) }));
export const loadAccount = async () => (await call("/api/account")).data;
export const saveAccount = (data: unknown) => call("/api/account", { method: "PUT", body: JSON.stringify({ data }) });

export async function hostedAI() {
  try { const s = await call("/api/status"); return s.ai ? { json: (prompt: string) => call("/api/ai", { method: "POST", body: JSON.stringify({ prompt }) }) } : null; }
  catch { return null; }
}

const KEY = "studio-preview-forms";
const local = (): Record<string, { form: Form; responses: Response[] }> => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
let memory = local();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch {} };

export async function createForm(title: string, questions: Question[]): Promise<{ id: string; key: string }> {
  if (!preview) return call("/api/forms", { method: "POST", body: JSON.stringify({ title, questions }) });
  const id = Math.random().toString(36).slice(2, 10);
  memory[id] = { form: { id, title, questions }, responses: [] }; keep();
  return { id, key: "preview" };
}
export async function getForm(id: string): Promise<Form> {
  if (!preview) return call(`/api/forms?id=${encodeURIComponent(id)}`);
  if (!memory[id]) throw new Error("This form was not found.");
  return memory[id].form;
}
export async function submit(id: string, response: Response) {
  if (!preview) return call(`/api/responses?id=${encodeURIComponent(id)}`, { method: "POST", body: JSON.stringify(response) });
  memory[id]?.responses.push(response); keep();
}
export async function getResponses(id: string, key: string): Promise<Response[]> {
  if (!preview) return (await call(`/api/responses?id=${encodeURIComponent(id)}`, { headers: { "x-form-key": key } })).responses;
  return memory[id]?.responses ?? [];
}
export const formLink = (id: string) => `${location.origin}${location.pathname}?f=${id}`;

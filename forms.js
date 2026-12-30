import { auth, body, fail, hash, json, store, token } from "./_lib.js";

export async function GET(req) {
  try {
    const row = await store.getForm(new URL(req.url).searchParams.get("id") || "");
    return row ? json(row.form) : json({ error: "This form was not found." }, 404);
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req) {
  try {
    await auth.user(req);
    const input = await body(req, 20_000);
    const questions = (Array.isArray(input.questions) ? input.questions : []).slice(0, 12).map((q, i) => ({
      id: `q${i + 1}`,
      text: String(q.text || "").slice(0, 300),
      type: ["open", "scale", "choice"].includes(q.type) ? q.type : "open",
      options: (Array.isArray(q.options) ? q.options : []).slice(0, 5).map((o) => String(o).slice(0, 80)),
    })).filter((q) => q.text);
    if (!questions.length) return json({ error: "Add at least one question." }, 400);
    const id = token(6), key = token(18);
    await store.addForm(id, hash(key), { id, title: String(input.title || "Feedback").slice(0, 160), questions });
    return json({ id, key });
  } catch (e) {
    return fail(e);
  }
}

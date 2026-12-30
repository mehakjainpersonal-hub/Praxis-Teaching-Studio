import { body, fail, hash, json, same, store } from "./_lib.js";

const id = (req) => new URL(req.url).searchParams.get("id") || "";

// Only the person who made the form holds its key.
export async function GET(req) {
  try {
    const row = await store.getForm(id(req));
    if (!row || !same(hash(req.headers.get("x-form-key") || ""), row.key_hash)) return json({ error: "Not allowed." }, 401);
    return json({ responses: await store.responses(id(req)) });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req) {
  try {
    const row = await store.getForm(id(req));
    if (!row) return json({ error: "This form was not found." }, 404);
    const input = await body(req, 12_000);
    const answers = {};
    for (const q of row.form.questions) {
      const a = String(input.answers?.[q.id] ?? "").trim().slice(0, 1000);
      if (a) answers[q.id] = a;
    }
    if (!Object.keys(answers).length) return json({ error: "Answer at least one question." }, 400);
    await store.addResponse(id(req), { answers, name: String(input.name || "").trim().slice(0, 80) });
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

import { accounts, auth, body, fail, json } from "./_lib.js";

// Each person can read and write only their own saved work.
export async function GET(req) {
  try {
    return json({ data: await accounts.get((await auth.user(req)).id) });
  } catch (e) {
    return fail(e);
  }
}

export async function PUT(req) {
  try {
    const user = await auth.user(req);
    const { data } = await body(req, 2_000_000);
    if (!data || typeof data !== "object") return json({ error: "Nothing to save." }, 400);
    await accounts.put(user.id, data);
    return json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}

import { auth, body, fail, invited, json } from "./_lib.js";

export async function POST(req) {
  try {
    const input = await body(req, 4_000);
    if (input.action === "refresh") return json(await auth.refresh(String(input.refresh || "")));
    const email = String(input.email || "").trim().toLowerCase().slice(0, 200), password = String(input.password || "").slice(0, 200);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
    if (input.action === "signin") return json(await auth.signIn(email, password));
    if (input.action !== "signup") return json({ error: "Unknown request." }, 400);
    if (!invited(input.invite)) return json({ error: "That invite code is not right." }, 403);
    if (password.length < 10) return json({ error: "Use a password of at least 10 characters." }, 400);
    return json(await auth.signUp(email, password, String(input.name || "").trim().slice(0, 80)));
  } catch (e) {
    return fail(e);
  }
}

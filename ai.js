import { accounts, auth, body, fail, json } from "./_lib.js";

export const maxDuration = 60;

export async function POST(req) {
  try {
    const user = await auth.user(req);
    if (!process.env.LLM_API_KEY) return json({ error: "AI is not set up yet." }, 503);
    const { prompt } = await body(req, 120_000);
    await accounts.spend(user.id);
    const base = (process.env.LLM_BASE_URL || "https://aiplatform.googleapis.com/v1").replace(/\/$/, "");
    const model = process.env.LLM_MODEL || "gemini-3.8-flash";
    const res = await fetch(`${base}/publishers/google/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.LLM_API_KEY },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: String(prompt) }] }], generationConfig: { responseMimeType: "application/json" } }),
      signal: AbortSignal.timeout(55_000),
    });
    if (!res.ok) {
      console.error(res.status, (await res.text()).slice(0, 500));
      return json({ error: `The AI provider refused the request (status ${res.status}). Check the key, model name and billing.` }, 502);
    }
    const parts = (await res.json()).candidates?.[0]?.content?.parts ?? [];
    const text = parts.filter((p) => !p.thought).map((p) => p.text ?? "").join("");
    return json(JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, "")));
  } catch (e) {
    return fail(e);
  }
}

// Feedback: build a form, share it, collect answers, read the report.
import * as back from "./backend.ts";
import type { Question, Response } from "./backend.ts";

export type Theme = { name: string; ids: string[] };
export type Change = { text: string; ids: string[] };
export type FormRecord = { id: string; key: string; title: string; questions: Question[]; themes: Theme[]; changes: Change[]; talk: { minutes: number; words: number; questions: number } | null; analysed: number };
export type Draft = { title: string; basis: "design" | "documents" | "standard"; part: string; standard: string[]; extra: Question[] };

export const STANDARD: Question[] = [
  { id: "pace", text: "The pace was", type: "choice", options: ["Too slow", "About right", "Too fast"] },
  { id: "involved", text: "Did you feel involved?", type: "choice", options: ["Not really", "Somewhat", "Very"] },
  { id: "confidence", text: "How confident are you about today’s main ideas?", type: "scale" },
  { id: "main", text: "In your own words, what was the main idea today?", type: "open" },
  { id: "unclear", text: "What is still unclear?", type: "open" },
  { id: "change", text: "What one thing would you change?", type: "open" },
  { id: "access", text: "Was anything hard to see, hear or join in with?", type: "open" },
];
export const newDraft = (): Draft => ({ title: "", basis: "design", part: "", standard: STANDARD.map((q) => q.id), extra: [] });

// Emails and long numbers are removed before anything goes to the AI. Names are never sent.
const scrub = (s: string) => s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]").replace(/\b\d[\d\s-]{6,}\d\b/g, "[number]");

export function openComments(f: FormRecord, rs: Response[]) {
  return rs.flatMap((r, i) => f.questions.filter((q) => q.type === "open" && r.answers[q.id]).map((q) => ({ id: `R${i + 1}-${q.id}`, question: q.text, text: r.answers[q.id], name: r.name })));
}
// Counting is done by code, so the numbers are exact.
export function tally(q: Question, rs: Response[]) {
  const options = q.type === "scale" ? ["1", "2", "3", "4", "5"] : q.options ?? [];
  return options.map((o) => ({ label: o, n: rs.filter((r) => r.answers[q.id] === o).length }));
}
export const forAI = (f: FormRecord, rs: Response[]) => ({ form: f.title, comments: openComments(f, rs).slice(0, 300).map((c) => ({ id: c.id, question: c.question, text: scrub(c.text) })), counts: f.questions.filter((q) => q.type !== "open").map((q) => ({ question: q.text, counts: tally(q, rs) })) });

export function toAnalysis(raw: any, valid: Set<string>) {
  const ids = (x: unknown) => (Array.isArray(x) ? [...new Set(x.map(String))].filter((i) => valid.has(i)) : []);
  const used = new Set<string>();
  const themes: Theme[] = (Array.isArray(raw?.themes) ? raw.themes : []).slice(0, 8).map((t: any) => ({ name: String(t.name || "").slice(0, 100), ids: ids(t.ids).filter((i) => !used.has(i) && used.add(i)) })).filter((t: Theme) => t.name && t.ids.length);
  const rest = [...valid].filter((i) => !used.has(i));
  if (rest.length) themes.push({ name: "Not grouped", ids: rest });
  // A suggested change with no comment behind it is dropped.
  const changes: Change[] = (Array.isArray(raw?.changes) ? raw.changes : []).slice(0, 5).map((c: any) => ({ text: String(c.text || "").slice(0, 400), ids: ids(c.ids) })).filter((c: Change) => c.text && c.ids.length);
  return { themes, changes };
}
export { back };

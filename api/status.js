export function GET() {
  return Response.json({ ai: Boolean(process.env.LLM_API_KEY) });
}

import { buildKnowledge } from "@/lib/content/knowledge"

// Public knowledge for the chatbot's local fallback answers (no secrets in here).
export async function GET() {
  try {
    return Response.json(await buildKnowledge())
  } catch (error) {
    console.error("Knowledge API error:", error instanceof Error ? error.message : error)
    return Response.json({ error: "Knowledge is unavailable right now." }, { status: 503 })
  }
}

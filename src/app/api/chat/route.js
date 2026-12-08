import { GoogleGenAI } from "@google/genai"

import {
  MODEL,
  buildActions,
  createPrompt,
  getGeminiText,
  isRateLimited,
  loadKnowledge,
  retrieveKnowledge,
} from "@/lib/chat"

const MAX_MESSAGE_LENGTH = 800
// Room for a complete answer; the prompt itself asks for about 150 words.
const MAX_OUTPUT_TOKENS = 900

async function readBody(request) {
  try {
    return await request.json()
  } catch {
    return {}
  }
}

// Only POST is exported, so Next.js answers other methods with 405 by itself.
export async function POST(request) {
  if (isRateLimited(request)) {
    return Response.json({ error: "Too many requests. Please wait a moment." }, { status: 429 })
  }

  const { message, mode = "general", history = [] } = (await readBody(request)) || {}

  if (!message || typeof message !== "string" || message.length > MAX_MESSAGE_LENGTH) {
    return Response.json({ error: "A valid message is required." }, { status: 400 })
  }

  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "Gemini API key is not configured." }, { status: 503 })
  }

  try {
    const knowledge = await loadKnowledge()
    const retrieved = retrieveKnowledge(knowledge, message)

    if (!retrieved.length) {
      return Response.json({
        answer: "I couldn't find verified information about that in Afrid's portfolio knowledge base.",
        actions: buildActions(message, knowledge),
      })
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
    const geminiResponse = await ai.models.generateContent({
      model: MODEL,
      contents: createPrompt({ message, mode, history, knowledge, retrieved }),
      config: {
        temperature: 0.2,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
      },
    })
    const answer = getGeminiText(geminiResponse)

    return Response.json({
      answer:
        answer ||
        "I can help with Afrid's projects, skills, experience, education, achievements, CV, and contact details.",
      actions: buildActions(message, knowledge),
    })
  } catch (error) {
    console.error("Gemini chat error:", error)
    return Response.json(
      {
        error: "Portfolio assistant failed to respond.",
        detail: "The Gemini request could not be completed.",
      },
      { status: 500 }
    )
  }
}

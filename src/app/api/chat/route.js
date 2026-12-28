import { GoogleGenAI } from "@google/genai"

import {
  MODEL,
  SYSTEM_INSTRUCTION,
  buildActions,
  createContents,
  isRateLimited,
  loadKnowledge,
  normalizeMode,
  retrieveKnowledge,
  sanitizeHistory,
} from "@/lib/chat"

// Streams the answer as newline-delimited JSON events:
//   {"type":"delta","text":"..."}  ...  {"type":"done","actions":[...]}   or   {"type":"error"}
// Failures before the first token return a plain status code instead, so the browser
// can switch to its local fallback: 400 bad input, 429 rate limit, 503 Gemini
// failure or missing key, 504 timeout.

const MAX_MESSAGE_LENGTH = 500
const MAX_OUTPUT_TOKENS = 900
const REQUEST_TIMEOUT_MS = 25_000
const RETRY_AFTER_SECONDS = 30

export const maxDuration = 30

const encoder = new TextEncoder()
const encodeEvent = (event) => encoder.encode(`${JSON.stringify(event)}\n`)

const fail = (status, error, headers) => Response.json({ error }, { status, headers })

async function readBody(request) {
  try {
    return (await request.json()) || {}
  } catch {
    return {}
  }
}

// Reads the first chunk so a failed or timed-out request can still answer with a real status code.
async function openStream({ contents, signal }) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  const stream = await ai.models.generateContentStream({
    model: MODEL,
    contents,
    config: { systemInstruction: SYSTEM_INSTRUCTION, maxOutputTokens: MAX_OUTPUT_TOKENS, abortSignal: signal },
  })
  const iterator = stream[Symbol.asyncIterator]()
  const first = await iterator.next()
  return { iterator, first }
}

function toResponseStream({ iterator, first, actions, onFinish }) {
  return new ReadableStream({
    async start(controller) {
      try {
        let step = first
        while (!step.done) {
          const text = step.value?.text
          if (text) controller.enqueue(encodeEvent({ type: "delta", text }))
          step = await iterator.next()
        }
        controller.enqueue(encodeEvent({ type: "done", actions }))
      } catch (error) {
        console.error("Gemini stream error:", error instanceof Error ? error.message : error)
        controller.enqueue(encodeEvent({ type: "error" }))
      } finally {
        onFinish()
        controller.close()
      }
    },
    cancel() {
      onFinish()
    },
  })
}

// Only POST is exported, so Next.js answers other methods with 405 by itself.
export async function POST(request) {
  if (isRateLimited(request)) {
    return fail(429, "Too many requests. Please wait a moment.", { "Retry-After": String(RETRY_AFTER_SECONDS) })
  }

  const body = await readBody(request)
  const message = typeof body.message === "string" ? body.message.trim() : ""

  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return fail(400, "A valid message is required.")
  }

  if (!process.env.GEMINI_API_KEY) {
    return fail(503, "The assistant is not available right now.")
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new Error("timeout")), REQUEST_TIMEOUT_MS)
  const finish = () => clearTimeout(timer)
  request.signal.addEventListener("abort", () => controller.abort(), { once: true })

  try {
    const knowledge = await loadKnowledge()
    const retrieved = retrieveKnowledge(knowledge, message)
    const contents = createContents({
      message,
      mode: normalizeMode(body.mode),
      history: sanitizeHistory(body.history),
      knowledge,
      retrieved,
    })

    const { iterator, first } = await openStream({ contents, signal: controller.signal })

    return new Response(
      toResponseStream({ iterator, first, actions: buildActions(message, knowledge), onFinish: finish }),
      { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } },
    )
  } catch (error) {
    finish()
    console.error("Gemini chat error:", error instanceof Error ? error.message : error)
    return controller.signal.aborted
      ? fail(504, "The assistant took too long to respond.")
      : fail(503, "The assistant could not respond right now.")
  }
}

import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/lib/auth"
import { connectMongo } from "@/lib/db"

const handlers = toNextJsHandler(auth)

// Make sure the shared MongoDB client is connected (it reconnects after a failed
// attempt). If the database is unreachable, answer clearly instead of timing out.
async function withDatabase(handler, request) {
  try {
    await connectMongo()
  } catch (error) {
    console.error("Auth request: MongoDB unavailable:", error instanceof Error ? error.message : error)
    return Response.json({ message: "The database is unavailable right now. Please try again." }, { status: 503 })
  }
  return handler(request)
}

// Every Better Auth request (/api/auth/sign-in/social, /api/auth/callback/google, ...)
export const GET = (request) => withDatabase(handlers.GET, request)
export const POST = (request) => withDatabase(handlers.POST, request)

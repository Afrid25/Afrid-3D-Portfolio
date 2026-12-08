import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"

import { ADMIN_ROLE, isAdminEmail, normalizeEmail } from "@/lib/admins"
import { db, mongoClient } from "@/lib/db"

// Local: BETTER_AUTH_URL=http://localhost:3000. Production: the real domain.
// Vercel previews fall back to the deployment URL when BETTER_AUTH_URL is not set.
const baseURL =
  process.env.BETTER_AUTH_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined)

// Origins allowed to call /api/auth: BETTER_AUTH_URL plus an optional comma-separated
// BETTER_AUTH_TRUSTED_ORIGINS (e.g. the Vercel preview URL). Invalid entries are skipped.
function toOrigin(value) {
  try {
    return new URL(value.trim()).origin
  } catch {
    return null
  }
}
const trustedOrigins = [baseURL, ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS || "").split(",")]
  .filter(Boolean)
  .map(toOrigin)
  .filter(Boolean)

// Locally, BETTER_AUTH_URL must be the dev server's own origin: with any other value
// Better Auth rejects the sign-in request (403 INVALID_ORIGIN) and Google would
// redirect to that other site's callback. Say so plainly instead of failing quietly.
if (process.env.NODE_ENV === "development" && baseURL && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(toOrigin(baseURL) || "")) {
  console.error(`BETTER_AUTH_URL is "${baseURL}". For local admin sign-in set it to http://localhost:3000 in .env.`)
}

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client: mongoClient }),
  trustedOrigins,

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      prompt: "select_account",
    },
  },

  user: {
    additionalFields: {
      // input: false: nobody can set their own role through the API.
      role: { type: "string", required: false, defaultValue: ADMIN_ROLE, input: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Only emails in the "admins" collection may get an account at all.
        before: async (user) => {
          if (!(await isAdminEmail(user.email))) {
            throw new APIError("FORBIDDEN", { message: "This Google account is not allowed to sign in." })
          }
          return { data: { ...user, email: normalizeEmail(user.email), role: ADMIN_ROLE } }
        },
      },
    },
  },

  // Lets server actions set auth cookies. Must stay last.
  plugins: [nextCookies()],
})

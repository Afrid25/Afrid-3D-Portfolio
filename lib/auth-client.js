import { createAuthClient } from "better-auth/react"

// Better Auth runs in this app at /api/auth, so no baseURL is needed.
export const authClient = createAuthClient()

export const { signIn, signOut, useSession } = authClient

"use client"

import { useState } from "react"
import { FaGoogle } from "react-icons/fa6"

import { signIn } from "@/lib/auth-client"

export default function GoogleSignInButton() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleClick = async () => {
    setIsLoading(true)
    setError("")
    const result = await signIn.social({
      provider: "google",
      callbackURL: "/admin",
      errorCallbackURL: "/admin/login",
    })
    if (result?.error) {
      setError(result.error.message || "Could not start Google sign-in. Please try again.")
      setIsLoading(false)
    }
  }

  return (
    <div>
      <button type="button" onClick={handleClick} disabled={isLoading} className="btn-primary w-full">
        <FaGoogle aria-hidden="true" />
        {isLoading ? "Redirecting to Google..." : "Sign in with Google"}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  )
}

"use client"

import { createContext, useCallback, useContext, useMemo, useState } from "react"

const TOAST_MS = 4000
const ToastContext = createContext(() => {})

// Tiny toast system: useToast()("Saved", "success" | "error").
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const notify = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((current) => [...current, { id, message, type }])
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), TOAST_MS)
  }, [])

  const value = useMemo(() => notify, [notify])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col items-center gap-2 md:inset-x-auto md:right-6 md:items-end">
        {toasts.map((toast) => (
          <p
            key={toast.id}
            className={`pointer-events-auto w-full max-w-sm rounded-lg border px-4 py-3 text-sm shadow-lg shadow-black/40 ${
              toast.type === "error" ? "border-red-300/40 bg-surface text-red-300" : "border-accent/40 bg-surface text-text"
            }`}
          >
            {toast.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

"use client"

import dynamic from "next/dynamic"
import { useState } from "react"
import { FaComments } from "react-icons/fa6"

// The assistant bundle only loads after the first click.
const PortfolioChatbot = dynamic(() => import("@/components/chatbot/PortfolioChatbot"), {
  ssr: false,
  loading: () => <LauncherButton />,
})

function LauncherButton({ onClick }) {
  return (
    <button
      type="button"
      aria-label="Open assistant"
      aria-expanded="false"
      onClick={onClick}
      style={{ bottom: "var(--chat-bottom)" }}
      className="fixed right-3 z-30 grid h-14 w-14 place-items-center rounded-full bg-accent text-2xl text-on-accent shadow-lg shadow-black/40 hover:bg-accent-hover sm:right-6 sm:h-16 sm:w-16"
    >
      <FaComments aria-hidden="true" />
    </button>
  )
}

export default function ChatLauncher() {
  const [isActivated, setIsActivated] = useState(false)

  if (isActivated) return <PortfolioChatbot />
  return <LauncherButton onClick={() => setIsActivated(true)} />
}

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
      className="fixed bottom-3 right-3 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#38bdf8] text-2xl text-white shadow-[0_0_42px_rgba(56,189,248,0.42)] sm:right-6 sm:h-16 sm:w-16"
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

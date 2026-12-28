"use client"

import dynamic from "next/dynamic"
import { useCallback, useEffect, useRef, useState } from "react"
import { FaComments } from "react-icons/fa6"

import { useChatOpen } from "@/lib/hooks/useChatOpen"

const MAX_BADGE_COUNT = 9

// The assistant bundle only loads after the first click.
const PortfolioChatbot = dynamic(() => import("@/components/chatbot/PortfolioChatbot"), { ssr: false })

export default function ChatLauncher() {
  const { isOpen, openChat, closeChat } = useChatOpen()
  const [isActivated, setIsActivated] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [unread, setUnread] = useState(0)
  const buttonRef = useRef(null)
  const isOpenRef = useRef(false)

  if (isOpen && !isActivated) setIsActivated(true)
  if (isOpen && unread > 0) setUnread(0)

  // Runs after the panel has closed (child effects run first), so the button can take focus again.
  useEffect(() => {
    if (isOpenRef.current && !isOpen) buttonRef.current?.focus({ preventScroll: true })
    isOpenRef.current = isOpen
  }, [isOpen])

  const handleReady = useCallback(() => setIsReady(true), [])
  const handleReply = useCallback(() => {
    if (!isOpenRef.current) setUnread((count) => count + 1)
  }, [])

  // The button stays in place until the panel is there to replace it.
  const isHidden = isOpen && isReady

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label={unread > 0 ? `Open assistant, ${unread} unread` : "Open assistant"}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-busy={isOpen && !isReady}
        onClick={openChat}
        style={{ bottom: "var(--chat-bottom)" }}
        className={`fixed right-3 z-30 h-14 w-14 place-items-center rounded-full bg-accent text-2xl text-on-accent shadow-lg shadow-black/40 hover:bg-accent-hover sm:right-6 sm:h-16 sm:w-16 ${isHidden ? "hidden" : "grid"}`}
      >
        <FaComments aria-hidden="true" />
        {unread > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-text px-1 text-[10px] font-bold text-on-accent"
          >
            {unread > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : unread}
          </span>
        ) : null}
      </button>
      {isActivated ? (
        <PortfolioChatbot isOpen={isOpen} onClose={closeChat} onReady={handleReady} onReply={handleReply} />
      ) : null}
    </>
  )
}

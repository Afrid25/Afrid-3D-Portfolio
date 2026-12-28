"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CHAT_STATE_KEY = "chatOpen";
// Phones and touch tablets have a Back button or gesture that should close the chat first.
const BACK_CLOSES_QUERY = "(max-width: 767px), (pointer: coarse)";

const hasChatEntry = () => Boolean(window.history.state?.[CHAT_STATE_KEY]);

// Open state of the assistant. On phones, opening adds one history entry with the same URL:
// Back removes it and closes the chat, and closing any other way removes it too, so no
// extra Back press is left behind.
export function useChatOpen() {
  const [isOpen, setIsOpen] = useState(false);
  const afterCloseRef = useRef(null);

  useEffect(() => {
    const runAfterClose = () => {
      const afterClose = afterCloseRef.current;
      afterCloseRef.current = null;
      if (afterClose) requestAnimationFrame(afterClose);
    };
    const handlePopState = (event) => {
      setIsOpen(Boolean(event.state?.[CHAT_STATE_KEY]));
      runAfterClose();
    };
    // After a refresh the entry is still there, so the chat opens again.
    const frame = requestAnimationFrame(() => {
      if (hasChatEntry()) setIsOpen(true);
    });

    window.addEventListener("popstate", handlePopState);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const openChat = useCallback(() => {
    if (window.matchMedia(BACK_CLOSES_QUERY).matches && !hasChatEntry()) {
      window.history.pushState({ [CHAT_STATE_KEY]: true }, "");
    }
    setIsOpen(true);
  }, []);

  // afterClose runs once the page is free to scroll or navigate again.
  const closeChat = useCallback((afterClose) => {
    setIsOpen(false);
    if (hasChatEntry()) {
      afterCloseRef.current = afterClose || null;
      window.history.back();
    } else if (afterClose) {
      requestAnimationFrame(afterClose);
    }
  }, []);

  return { isOpen, openChat, closeChat };
}

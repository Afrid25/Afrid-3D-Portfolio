"use client";

import { useCallback, useEffect } from "react";

const PHONE_QUERY = "(max-width: 767px)";
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Keeps the chat panel sized to the visible viewport, closes on Esc, returns focus to the
// launcher, and on phones traps Tab inside the sheet and locks the page scroll.
export function useChatPanel({ open, setOpen, panelRef, fabRef }) {
  /* -------------------- Visible viewport + keyboard offset -------------------- */
  // The panel height follows the visual viewport, so it shrinks above the on-screen
  // keyboard instead of running off the top. Falls back to 100dvh in CSS.
  useEffect(() => {
    const viewport = window.visualViewport;
    const root = document.documentElement;

    const update = () => {
      const height = viewport ? viewport.height : window.innerHeight;
      root.style.setProperty("--chat-height", `${height}px`);
      root.style.setProperty("--keyboard-offset", `${Math.max(0, window.innerHeight - height)}px`);
    };

    update();
    window.addEventListener("resize", update);
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);

    return () => {
      window.removeEventListener("resize", update);
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
    };
  }, [setOpen, fabRef]);

  const closeChat = useCallback(() => {
    setOpen(false);
    fabRef.current?.focus();
  }, [setOpen, fabRef]);

  useEffect(() => {
    if (!open) return undefined;

    const isPhone = window.matchMedia(PHONE_QUERY).matches;
    const previousOverflow = document.body.style.overflow;
    if (isPhone) document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeChat();
        return;
      }
      if (event.key !== "Tab" || !isPhone || !panelRef.current) return;

      // Phones show the chat as a sheet, so keep Tab inside it (panel + launcher button).
      const focusable = [
        ...panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR),
        ...(fabRef.current ? [fabRef.current] : []),
      ];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeChat, panelRef, fabRef]);

  return { closeChat };
}

"use client";

import { useEffect } from "react";

import { lockScroll, unlockScroll } from "@/lib/scrollLock";

const MIN_KEYBOARD_HEIGHT = 120;
const MAX_UNZOOMED_SCALE = 1.01;

// Opens and closes the chat <dialog>, locks the page behind it and keeps the panel on the
// visible part of the screen, so the text box sits right above the phone keyboard.
export function useChatPanel({ isOpen, dialogRef, onOpened }) {
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return undefined;

    if (!dialog.open) dialog.showModal();
    lockScroll();
    onOpened();

    return () => {
      dialog.close();
      unlockScroll();
    };
  }, [isOpen, dialogRef, onOpened]);

  // Without visualViewport the CSS falls back to 100dvh.
  useEffect(() => {
    const viewport = window.visualViewport;
    const dialog = dialogRef.current;
    if (!viewport || !dialog || !isOpen) return undefined;

    const update = () => {
      if (viewport.scale > MAX_UNZOOMED_SCALE) return; // pinch zoom, not the keyboard
      dialog.style.setProperty("--chat-top", `${viewport.offsetTop}px`);
      dialog.style.setProperty("--chat-height", `${viewport.height}px`);
      dialog.toggleAttribute("data-keyboard", window.innerHeight - viewport.height > MIN_KEYBOARD_HEIGHT);
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [isOpen, dialogRef]);
}

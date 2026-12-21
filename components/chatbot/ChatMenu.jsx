"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaEllipsis, FaTrash } from "react-icons/fa6";

import { getActionIcon } from "@/components/chatbot/chatMessages";

const itemClass =
  "flex min-h-11 w-full items-center gap-3 px-3 text-left text-sm font-medium text-text hover:bg-raised focus-visible:bg-raised";

// The "..." menu in the chat header: contact links, resume and clear chat.
// Esc closes only the menu (not the chat) and focus goes back to the menu button.
export default function ChatMenu({ actions, onAction, onClear, buttonClass }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    rootRef.current?.querySelector('[role="menuitem"]')?.focus();

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const handleKeyDown = (event) => {
    if (!open) return;

    if (event.key === "Escape") {
      event.stopPropagation();
      event.nativeEvent.stopImmediatePropagation();
      close();
      return;
    }

    if (event.key === "Tab") {
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const items = [...rootRef.current.querySelectorAll('[role="menuitem"]')];
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = (items.indexOf(document.activeElement) + step + items.length) % items.length;
      items[next]?.focus();
    }
  };

  const choose = (callback) => {
    callback();
    close();
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="More options"
        title="More options"
        aria-haspopup="menu"
        aria-expanded={open}
        className={buttonClass}
      >
        <FaEllipsis aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Chat options"
          className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-lg border border-border bg-surface py-1 shadow-lg shadow-black/40"
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role="menuitem"
              onClick={() => choose(() => onAction(action))}
              className={itemClass}
            >
              <span className="text-muted">{getActionIcon(action)}</span>
              {action.label}
            </button>
          ))}
          <button type="button" role="menuitem" onClick={() => choose(onClear)} className={`${itemClass} border-t border-border`}>
            <FaTrash aria-hidden="true" className="text-muted" />
            Clear chat
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useRef } from "react";

import { useChatPanel } from "@/lib/hooks/useChatPanel";

// The chat surface on the native <dialog>: side panel from 768px, full screen below.
// The browser keeps focus inside. Size, position and motion: .chat-panel in globals.css.
export default function ChatPanel({ isOpen, onClose, onOpened, dialogRef, labelledBy, children }) {
  const pressedBackdropRef = useRef(false);

  useChatPanel({ isOpen, dialogRef, onOpened });

  // Esc (or Android Back) closes the dialog natively; bring the state in line.
  const handleClose = () => {
    if (isOpen && !dialogRef.current?.open) onClose();
  };

  // Only a press that also started on the backdrop counts, so selecting text and letting go
  // outside the panel does not close it.
  const handlePointerDown = (event) => {
    pressedBackdropRef.current = event.target === dialogRef.current;
  };
  const handleClick = (event) => {
    if (event.target === dialogRef.current && pressedBackdropRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby={labelledBy}
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      className="chat-panel"
    >
      <div className="chat-panel-body">{children}</div>
    </dialog>
  );
}

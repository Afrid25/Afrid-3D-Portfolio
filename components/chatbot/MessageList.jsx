"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaArrowDown } from "react-icons/fa6";

import ChatMarkdown from "@/components/chatbot/ChatMarkdown";
import { chipClass, getActionIcon } from "@/components/chatbot/chatMessages";
import TypingIndicator from "@/components/chatbot/TypingIndicator";

const BOTTOM_THRESHOLD = 80;

const smoothBehavior = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

function Message({ message, isBusy, onAction, onRetry }) {
  const isAssistant = message.role === "assistant";
  const hasActions = isAssistant && !message.streaming && message.actions?.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}
    >
      <div className={`min-w-0 ${isAssistant ? "max-w-[94%]" : "max-w-[85%]"}`}>
        <div
          className={`rounded-2xl px-4 py-2.5 text-[15px] leading-6 [overflow-wrap:anywhere] ${
            isAssistant ? "bg-raised text-text" : "bg-accent text-on-accent"
          }`}
        >
          {isAssistant ? (
            <ChatMarkdown text={message.content} />
          ) : (
            <span className="whitespace-pre-line">{message.content}</span>
          )}
          {message.streaming && (
            <span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-current" aria-hidden="true" />
          )}
        </div>
        {message.interrupted && (
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>The reply was interrupted.</span>
            <button type="button" onClick={() => onRetry(message)} disabled={isBusy} className={chipClass}>
              Try again
            </button>
          </div>
        )}
        {hasActions && (
          <div className="mt-2 flex flex-wrap gap-2">
            {message.actions.map((action) => (
              <button key={action.label} type="button" onClick={() => onAction(action)} className={chipClass}>
                {getActionIcon(action)}
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// The last question and its reply form a block at least as tall as the view, so a new
// question can sit at the top and a long answer is read from its start. The list never
// follows a reply by itself, only after "scroll to latest" and until the user scrolls up.
export default function MessageList({ isOpen, messages, isWaiting, isBusy, onAction, onRetry, children }) {
  const scrollerRef = useRef(null);
  const turnRef = useRef(null);
  const shownTurnRef = useRef(null);
  const scrollTopRef = useRef(0);
  const isFollowingRef = useRef(false);
  const [canJump, setCanJump] = useState(false);

  const turnStart = Math.max(0, messages.findLastIndex((message) => message.role === "user"));
  const turnId = messages[turnStart]?.id;

  const updateJump = useCallback(() => {
    const el = scrollerRef.current;
    if (el?.clientHeight) setCanJump(el.scrollHeight - el.scrollTop - el.clientHeight > BOTTOM_THRESHOLD);
  }, []);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el.clientHeight) return;
    if (el.scrollTop < scrollTopRef.current) isFollowingRef.current = false;
    scrollTopRef.current = el.scrollTop;
    updateJump();
  };

  const jumpToLatest = () => {
    const el = scrollerRef.current;
    isFollowingRef.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: smoothBehavior() });
  };

  // A new question goes to the top of the view; reopening returns to where the user was.
  useEffect(() => {
    const el = scrollerRef.current;
    if (!isOpen || !el) return;
    if (shownTurnRef.current === turnId) {
      el.scrollTo({ top: scrollTopRef.current });
      return;
    }

    const isNewQuestion = Boolean(shownTurnRef.current);
    shownTurnRef.current = turnId;
    isFollowingRef.current = false;
    if (!turnRef.current) {
      el.scrollTo({ top: 0 });
      return;
    }
    const offset = turnRef.current.getBoundingClientRect().top - el.getBoundingClientRect().top;
    const top = el.scrollTop + offset - parseFloat(getComputedStyle(el).paddingTop);
    el.scrollTo({ top, behavior: isNewQuestion ? smoothBehavior() : "auto" });
  }, [isOpen, turnId]);

  // The reply grew, or the keyboard changed the size of the view.
  useEffect(() => {
    const el = scrollerRef.current;
    const observer = new ResizeObserver(() => {
      if (isFollowingRef.current) el.scrollTo({ top: el.scrollHeight });
      updateJump();
    });
    observer.observe(el);
    if (turnRef.current) observer.observe(turnRef.current);
    return () => observer.disconnect();
  }, [turnId, updateJump]);

  const renderMessage = (message) => (
    <Message key={message.id} message={message} isBusy={isBusy} onAction={onAction} onRetry={onRetry} />
  );

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={scrollerRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
      >
        {messages.length > 0 ? (
          <>
            {turnStart > 0 && <div className="space-y-4 pb-4">{messages.slice(0, turnStart).map(renderMessage)}</div>}
            <div key={turnId} ref={turnRef} className="min-h-full space-y-4">
              {messages.slice(turnStart).map(renderMessage)}
              {isWaiting && <TypingIndicator />}
            </div>
          </>
        ) : (
          children
        )}
      </div>

      {messages.length > 0 && canJump && (
        <button
          type="button"
          onClick={jumpToLatest}
          aria-label="Scroll to latest message"
          title="Scroll to latest message"
          className="absolute bottom-3 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-border bg-surface text-text shadow-lg shadow-black/40 hover:border-accent hover:text-accent"
        >
          <FaArrowDown aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

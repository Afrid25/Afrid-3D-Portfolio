"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaArrowDown,
  FaBriefcase,
  FaComments,
  FaDownload,
  FaEnvelope,
  FaMicrophone,
  FaPaperPlane,
  FaTelegram,
  FaTrash,
  FaWhatsapp,
  FaXmark,
} from "react-icons/fa6";

import ChatMarkdown from "@/components/chatbot/ChatMarkdown";
import ChatMenu from "@/components/chatbot/ChatMenu";
import { createMessage, getActionIcon, getContactActions, uid } from "@/components/chatbot/chatMessages";
import TypingIndicator from "@/components/chatbot/TypingIndicator";
import { useChatPanel } from "@/lib/hooks/useChatPanel";
import { createLocalAssistantReply } from "@/lib/assistantEngine";
import { readChatStream } from "@/lib/chatStream";
import {
  flattenKnowledge,
  loadPortfolioKnowledge,
} from "@/lib/portfolioKnowledge";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "afrid-portfolio-chat";
const SCROLL_BOTTOM_THRESHOLD = 80;
const MAX_SERVER_HISTORY = 6;
const MAX_INPUT_HEIGHT = 140; // 5 lines of 24px text plus padding
const SUGGESTION_COUNT = 4;
// Contact links and the resume live in the header menu, not under replies.
const getFlowActions = (message) =>
  (message.actions || []).filter((action) => action.type !== "link" && action.type !== "download");
const MAX_HISTORY = 20;
const RATE_LIMIT_WINDOW = 60_000;
const RATE_LIMIT_MAX = 8;
const TYPING_SPEED = 14; // ms per character for streaming illusion

const DEFAULT_QUICK_PROMPTS = [
  "Quick chat with Afrid",
  "Who is Afrid?",
  "Show me your best project",
  "What tech stack do you use?",
  "Tell me about Bookeeds",
  "How can I hire you?",
  "Download your resume",
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

const PortfolioChatbot = () => {
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [knowledge, setKnowledge] = useState(null);
  const [loading, setLoading] = useState(false);
  const [streamingId, setStreamingId] = useState(null);
  const [mode, setMode] = useState("general");
  const [error, setError] = useState("");
  // Client-only component (loaded with ssr: false), so window is available here.
  const [voiceSupported] = useState(() =>
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
  );
  const [listening, setListening] = useState(false);
  const [unread, setUnread] = useState(0);
  const [countedMessages, setCountedMessages] = useState(messages);

  /* -------------------- Unread badge -------------------- */
  // Count a new assistant reply that arrives while the panel is closed.
  if (countedMessages !== messages) {
    setCountedMessages(messages);
    const last = messages[messages.length - 1];
    if (!open && messages.length > 1 && last.role === "assistant") {
      setUnread((n) => n + 1);
    }
  }
  if (open && unread !== 0) {
    setUnread(0);
  }

  const requestTimes = useRef([]);
  const scrollContainerRef = useRef(null);
  const panelRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const abortRef = useRef(null);
  const submitMessageRef = useRef(null);
  const fabRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const [showJump, setShowJump] = useState(false);

  const flatKnowledge = useMemo(
    () => (knowledge ? flattenKnowledge(knowledge) : null),
    [knowledge],
  );

  const quickPrompts =
    flatKnowledge?.profile?.assistant?.quickPrompts || DEFAULT_QUICK_PROMPTS;

  const { closeChat } = useChatPanel({ open, setOpen, panelRef, fabRef });

  /* -------------------- Load knowledge + history -------------------- */
  useEffect(() => {
    let active = true;

    loadPortfolioKnowledge()
      .then((data) => {
        if (!active) return;
        setKnowledge(data);

        const stored = sessionStorage.getItem(STORAGE_KEY);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length) {
              const repaired = parsed.map((message, index) =>
                index === 0 && message.role === "assistant"
                  ? { ...message, actions: [] }
                  : message,
              );
              setMessages(repaired);
              return;
            }
          } catch {
            /* ignore */
          }
        }

        const greeting =
          data.profile?.assistant?.greeting ||
          "Hi, I'm Afrid's portfolio assistant. Ask me about his work, projects, skills, CV, or contact details.";

        setMessages([
          createMessage("assistant", greeting),
        ]);
      })
      .catch(() => {
        setError("Assistant knowledge is temporarily unavailable.");
      });

    return () => {
      active = false;
      abortRef.current?.abort?.();
    };
  }, []);

  /* -------------------- Persist messages -------------------- */
  useEffect(() => {
    if (messages.length) {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(messages.slice(-MAX_HISTORY)),
        );
      } catch {
        /* storage full – ignore */
      }
    }
  }, [messages]);

  /* -------------------- Focus the panel when it opens -------------------- */
  // Moves keyboard and screen-reader users into the chat (the panel, not the
  // textarea, so phones don't pop up the keyboard).
  useEffect(() => {
    if (open) panelRef.current?.focus({ preventScroll: true });
  }, [open]);

  /* -------------------- Auto-scroll -------------------- */
  // Follow new text only while the reader is at the bottom; otherwise show a jump button.
  const scrollToBottom = useCallback((behavior = "smooth") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    stickToBottomRef.current = true;
    setShowJump(false);
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const handleMessagesScroll = useCallback((event) => {
    const el = event.currentTarget;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < SCROLL_BOTTOM_THRESHOLD;
    stickToBottomRef.current = atBottom;
    setShowJump(!atBottom);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (stickToBottomRef.current) {
      el.scrollTo({ top: el.scrollHeight, behavior: "auto" });
    } else {
      setShowJump(true);
    }
  }, [messages, loading, open]);

  const measureAndResize = useCallback((el) => {
    if (!el) {
      return;
    }

    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_INPUT_HEIGHT)}px`;
  }, []);

  /* -------------------- Rate limiter -------------------- */
  const canSendMessage = useCallback(() => {
    const now = Date.now();
    requestTimes.current = requestTimes.current.filter(
      (t) => now - t < RATE_LIMIT_WINDOW,
    );
    if (requestTimes.current.length >= RATE_LIMIT_MAX) {
      setError("You're sending messages a bit fast. Please wait a few seconds.");
      return false;
    }
    requestTimes.current.push(now);
    setError("");
    return true;
  }, []);

  /* -------------------- Action runner -------------------- */
  const runAction = useCallback(
    (action) => {
      if (!action) return;

      switch (action.type) {
        case "scroll": {
          const el = document.getElementById(action.value);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
            setOpen(false);
          }
          break;
        }
        case "link":
          if (action.value)
            window.open(action.value, "_blank", "noopener,noreferrer");
          break;
        case "download":
          if (action.value) {
            const a = document.createElement("a");
            a.href = action.value;
            a.download = "";
            a.rel = "noopener";
            document.body.appendChild(a);
            a.click();
            a.remove();
          }
          break;
        case "prompt":
          submitMessageRef.current?.(action.value);
          break;
        default:
          break;
      }
    },
    [],
  );

  /* -------------------- Streaming animation -------------------- */
  const streamAssistantReply = useCallback((fullText, actions = []) => {
    return new Promise((resolve) => {
      const id = `assistant-${uid()}`;
      setStreamingId(id);
      setMessages((curr) => [
        ...curr,
        createMessage("assistant", "", [], { id, streaming: true }),
      ]);

      let i = 0;
      const tick = () => {
        i += Math.max(1, Math.floor(fullText.length / 120)); // adaptive
        const slice = fullText.slice(0, i);
        setMessages((curr) =>
          curr.map((m) => (m.id === id ? { ...m, content: slice } : m)),
        );
        if (i < fullText.length) {
          setTimeout(tick, TYPING_SPEED);
        } else {
          setMessages((curr) =>
            curr.map((m) =>
              m.id === id
                ? { ...m, content: fullText, actions, streaming: false }
                : m,
            ),
          );
          setStreamingId(null);
          resolve();
        }
      };
      tick();
    });
  }, []);

  /* -------------------- API call -------------------- */
  // Streams the reply from /api/chat. Any non-2xx status (429 rate limit, 503 Gemini
  // failure or timeout, ...) throws before a single chunk arrives, which the caller
  // answers with the local engine. A break after text arrived throws StreamInterruptedError.
  const requestAssistantStream = async (question, history, onDelta) => {
    abortRef.current?.abort?.();
    const controller = new AbortController();
    abortRef.current = controller;

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        message: question,
        mode,
        history: history
          .slice(-MAX_SERVER_HISTORY)
          .map(({ role, content }) => ({ role, content })),
      }),
    });

    if (!response.ok || !response.body) throw new Error(`API ${response.status}`);
    return readChatStream(response, onDelta);
  };

  /* -------------------- Submit -------------------- */
  const submitMessage = useCallback(
    // baseMessages lets "Try again" resend a question without duplicating it in the history.
    async (value, baseMessages = messages) => {
      const question = (typeof value === "string" ? value : input).trim();

      if (!knowledge) {
        setError("Assistant is still loading. Try again in a moment.");
        return;
      }
      if (!question || loading || streamingId) return;
      if (!canSendMessage()) return;

      const nextMessages = [...baseMessages, createMessage("user", question)];
      setMessages(nextMessages);
      setInput("");
      setError("");
      setLoading(true);
      stickToBottomRef.current = true;

      const replyId = `assistant-${uid()}`;
      let streamedText = "";
      let hasStarted = false;

      const handleDelta = (chunk) => {
        streamedText += chunk;
        const text = streamedText;
        if (hasStarted) {
          setMessages((curr) => curr.map((m) => (m.id === replyId ? { ...m, content: text } : m)));
          return;
        }
        hasStarted = true;
        setLoading(false);
        setStreamingId(replyId);
        setMessages((curr) => [
          ...curr,
          createMessage("assistant", text, [], { id: replyId, streaming: true }),
        ]);
      };

      try {
        const { actions } = await requestAssistantStream(question, baseMessages, handleDelta);
        if (hasStarted) {
          setMessages((curr) =>
            curr.map((m) => (m.id === replyId ? { ...m, content: streamedText, actions, streaming: false } : m)),
          );
          return;
        }
        // Stream finished without any text: treat it like a failure and use the local engine.
        throw new Error("Empty reply");
      } catch (e) {
        if (e?.name === "AbortError") return;

        if (hasStarted) {
          // Keep what arrived and offer a retry.
          setMessages((curr) =>
            curr.map((m) =>
              m.id === replyId ? { ...m, streaming: false, interrupted: true, retryQuestion: question } : m,
            ),
          );
          return;
        }

        try {
          const local = createLocalAssistantReply({ query: question, knowledge, mode });
          setLoading(false);
          await streamAssistantReply(
            local.text || "I couldn't find an answer for that. Try asking differently?",
            local.actions || [],
          );
        } catch {
          setError("Something went wrong. Please try again.");
        }
      } finally {
        setLoading(false);
        setStreamingId(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [input, knowledge, loading, streamingId, messages, mode],
  );

  // Drops the interrupted reply and its question, then asks again.
  const retryInterrupted = useCallback(
    (message) => {
      const index = messages.findIndex((m) => m.id === message.id);
      if (index < 1 || loading || streamingId) return;
      const base = messages.slice(0, index - 1);
      setMessages(base);
      submitMessageRef.current?.(message.retryQuestion, base);
    },
    [messages, loading, streamingId],
  );

  /* -------------------- Voice input -------------------- */
  const startVoiceInput = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognitionRef.current = recognition;
    recognition.start();
  }, [listening]);

  /* -------------------- Reset conversation -------------------- */
  const resetConversation = useCallback(() => {
    if (!knowledge) return;
    const greeting =
      knowledge.profile?.assistant?.greeting ||
      "Hi, I'm Afrid's portfolio assistant. Fresh start. What would you like to know about Afrid?";
    sessionStorage.removeItem(STORAGE_KEY);
    setMessages([
      createMessage("assistant", greeting),
    ]);
    setError("");
  }, [knowledge]);

  useEffect(() => {
    submitMessageRef.current = submitMessage;
  }, [submitMessage]);

  const menuActions = knowledge
    ? [
        ...getContactActions(knowledge.profile),
        ...(knowledge.profile?.resume?.url
          ? [{ label: "Resume", type: "download", value: knowledge.profile.resume.url }]
          : []),
      ]
    : [];
  const isEmptyChat = messages.length <= 1;
  const greetingText =
    messages[0]?.content ||
    "Hi, I'm Afrid's portfolio assistant. Ask me about his work, projects, skills or CV.";

  /* ------------------------------------------------------------------ */
  /*  Styling                                                           */
  /* ------------------------------------------------------------------ */
  const iconButtonClass =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-raised text-text hover:border-accent";
  const chipClass =
    "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-raised px-3 text-xs font-semibold text-text hover:border-accent disabled:opacity-50";

  /* ------------------------------------------------------------------ */
  /*  Render                                                            */
  /* ------------------------------------------------------------------ */
  const chatbot = (
    <MotionConfig reducedMotion="user">
      <div
        className={`chat-dock pointer-events-none fixed inset-x-3 flex flex-col items-end sm:inset-x-auto sm:right-6 ${open ? "z-[60] md:z-30" : "z-30"}`}
        style={{ bottom: "calc(var(--chat-bottom) + var(--keyboard-offset, 0px))" }}
      >
        <AnimatePresence>
          {open && (
            <motion.section
              id="portfolio-chat-panel"
              ref={panelRef}
              tabIndex={-1}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Portfolio assistant chat"
              role="dialog"
              className="chat-panel pointer-events-auto z-10 flex min-w-0 flex-col overflow-hidden bg-surface text-text md:rounded-2xl md:border md:border-border md:shadow-2xl md:shadow-black/60"
            >
              {/* ---------- HEADER ---------- */}
              <header className="flex h-[52px] shrink-0 items-center gap-1.5 border-b border-border bg-raised px-3 md:h-14 md:gap-2 md:px-4">
                <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent min-[400px]:flex">
                  <FaComments aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-semibold leading-tight">
                    <span className="max-md:hidden">Portfolio </span>Assistant
                  </h2>
                  <p className="truncate text-xs leading-tight text-muted">
                    {loading || streamingId ? "Thinking..." : "Online"}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Assistant mode"
                  className="flex h-11 shrink-0 overflow-hidden rounded-lg bg-surface md:h-8 md:border md:border-border md:p-0.5"
                >
                  {[
                    { id: "general", label: "General" },
                    { id: "bookeeds", label: "Bookeeds" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={mode === item.id}
                      onClick={() => setMode(item.id)}
                      className={`px-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] md:rounded ${
                        mode === item.id ? "bg-accent text-on-accent" : "text-muted hover:text-text"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <ChatMenu
                  actions={menuActions}
                  onAction={runAction}
                  onClear={resetConversation}
                  buttonClass={iconButtonClass}
                />
                <button
                  type="button"
                  onClick={closeChat}
                  aria-label="Close assistant"
                  title="Close"
                  className={iconButtonClass}
                >
                  <FaXmark aria-hidden="true" />
                </button>
              </header>

              {/* ---------- MESSAGES ---------- */}
              <div
                ref={scrollContainerRef}
                role="log"
                aria-live="polite"
                aria-label="Conversation"
                onScroll={handleMessagesScroll}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [-webkit-overflow-scrolling:touch] sm:px-4 sm:py-5"
              >
                {isEmptyChat ? (
                  <div className="flex min-h-full flex-col items-center justify-center gap-5 py-4 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-on-accent">
                      <FaComments aria-hidden="true" className="text-xl" />
                    </span>
                    <p className="max-w-sm text-sm text-muted">{greetingText}</p>
                    <div className="grid w-full grid-cols-1 gap-2 md:grid-cols-2">
                      {quickPrompts.slice(0, SUGGESTION_COUNT).map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => submitMessage(prompt)}
                          disabled={loading || !!streamingId}
                          className="min-h-11 rounded-lg border border-border bg-raised px-3 py-2.5 text-left text-sm font-medium text-text hover:border-accent disabled:opacity-50"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                <div className="space-y-4">
                  {messages.slice(1).map((message) => {
                    const assistant = message.role === "assistant";
                    return (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className={`flex ${assistant ? "justify-start" : "justify-end"}`}
                      >
                        <div className="max-w-[92%] sm:max-w-[88%]">
                          <div
                            className={`[overflow-wrap:anywhere] rounded-2xl px-3.5 py-3 text-sm leading-6 sm:px-4 ${
                              assistant ? "border border-border bg-raised text-text" : "bg-accent text-on-accent"
                            }`}
                          >
                            {assistant ? <ChatMarkdown text={message.content} /> : <span className="whitespace-pre-line">{message.content}</span>}
                            {message.streaming && (
                              <span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-current" aria-hidden="true" />
                            )}
                          </div>
                          {message.interrupted && (
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
                              <span>The reply was interrupted.</span>
                              <button
                                type="button"
                                onClick={() => retryInterrupted(message)}
                                disabled={loading || !!streamingId}
                                className={chipClass}
                              >
                                Try again
                              </button>
                            </div>
                          )}
                          <div className={`mt-1 px-1 text-[11px] text-muted ${assistant ? "" : "text-right"}`}>
                            {message.time}
                          </div>

                          {assistant && !message.streaming && getFlowActions(message).length ? (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {getFlowActions(message).map((action, idx) => (
                                <button
                                  key={`${message.id}-${action.label}-${idx}`}
                                  type="button"
                                  onClick={() => runAction(action)}
                                  className={chipClass}
                                >
                                  {getActionIcon(action)}
                                  {action.label}
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </motion.div>
                    );
                  })}

                  {loading && <TypingIndicator />}
                </div>
                )}
              </div>

              {/* ---------- FOOTER ---------- */}
              <div className="relative shrink-0 border-t border-border bg-raised p-3">
                {showJump && (
                  <button
                    type="button"
                    onClick={() => scrollToBottom()}
                    aria-label="Scroll to latest message"
                    title="Scroll to latest message"
                    className="absolute -top-12 left-1/2 inline-flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-surface text-text shadow-lg shadow-black/40 hover:border-accent hover:text-accent"
                  >
                    <FaArrowDown aria-hidden="true" />
                  </button>
                )}
                {error && <p className="mb-2 text-xs text-red-300">{error}</p>}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitMessage();
                  }}
                  className="flex items-end gap-2 rounded-2xl border border-border bg-surface p-2 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent"
                >
                  <textarea
                    ref={(el) => {
                      textareaRef.current = el;
                      measureAndResize(el);
                    }}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onInput={(e) => measureAndResize(e.target)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        submitMessage();
                      }
                    }}
                    rows={1}
                    placeholder="Ask anything about Afrid..."
                    aria-label="Type your question"
                    className="min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 max-h-[140px] text-base text-text outline-none placeholder:text-muted focus-visible:outline-none"
                  />
                  {voiceSupported && (
                    <button
                      type="button"
                      onClick={startVoiceInput}
                      aria-label={listening ? "Stop voice input" : "Start voice input"}
                      aria-pressed={listening}
                      title={listening ? "Stop listening" : "Voice input"}
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                        listening ? "bg-accent text-on-accent" : "bg-raised text-text hover:text-accent"
                      }`}
                    >
                      <FaMicrophone aria-hidden="true" />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={loading || !!streamingId || !input.trim()}
                    aria-label="Send message"
                    title="Send"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FaPaperPlane aria-hidden="true" />
                  </button>
                </form>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ---------- FAB ---------- */}
        <button
          type="button"
          ref={fabRef}
          onClick={() => (open ? closeChat() : setOpen(true))}
          aria-label={open ? "Close assistant" : "Open assistant"}
          aria-controls="portfolio-chat-panel"
          aria-expanded={open}
          className="pointer-events-auto relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent text-on-accent shadow-lg shadow-black/40 hover:bg-accent-hover sm:h-16 sm:w-16"
        >
          <FaComments aria-hidden="true" className="text-2xl" />
          {unread > 0 && !open && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-text text-[10px] font-bold text-on-accent">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      </div>
    </MotionConfig>
  );

  if (typeof document === "undefined") {
    return chatbot;
  }

  return createPortal(chatbot, document.body);
};

export default PortfolioChatbot;

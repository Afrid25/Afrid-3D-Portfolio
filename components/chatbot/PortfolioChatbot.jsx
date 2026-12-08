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

import { createLocalAssistantReply } from "@/lib/assistantEngine";
import {
  buildCompactKnowledge,
  flattenKnowledge,
  loadPortfolioKnowledge,
} from "@/lib/portfolioKnowledge";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "afrid-portfolio-chat";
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

const nowTime = () =>
  new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date());

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const createMessage = (role, content, actions = [], extras = {}) => ({
  id: `${role}-${uid()}`,
  role,
  content,
  actions,
  time: nowTime(),
  ...extras,
});

// Contact details come from settings.socials (via /api/knowledge); missing ones are skipped.
const getContactActions = (profile = {}) =>
  [
    { label: "WhatsApp", type: "link", value: profile.links?.whatsapp },
    { label: "Telegram", type: "link", value: profile.links?.telegram },
    { label: "Email Afrid", type: "link", value: profile.email ? `mailto:${profile.email}` : "" },
  ].filter((action) => action.value);

const getActionIcon = (action) => {
  const label = (action.label || "").toLowerCase();
  if (label.includes("whatsapp")) return <FaWhatsapp aria-hidden="true" />;
  if (label.includes("telegram")) return <FaTelegram aria-hidden="true" />;
  if (label.includes("email") || label.includes("mail")) return <FaEnvelope aria-hidden="true" />;
  if (action.type === "download") return <FaDownload aria-hidden="true" />;
  if (action.type === "scroll") return <FaArrowDown aria-hidden="true" />;
  return <FaBriefcase aria-hidden="true" />;
};

/* ------------------------------------------------------------------ */
/*  Typing Indicator                                                   */
/* ------------------------------------------------------------------ */

const TypingIndicator = () => (
  <div className="flex justify-start">
    <div
      className="inline-flex items-center gap-1.5 rounded-2xl border border-border bg-raised px-4 py-3 text-muted"
      aria-label="Assistant is typing"
      role="status"
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.16 }}
          className="h-1.5 w-1.5 rounded-full bg-muted"
        />
      ))}
    </div>
  </div>
);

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

  const flatKnowledge = useMemo(
    () => (knowledge ? flattenKnowledge(knowledge) : null),
    [knowledge],
  );

  const quickPrompts =
    flatKnowledge?.profile?.assistant?.quickPrompts || DEFAULT_QUICK_PROMPTS;

  /* -------------------- Stable mobile viewport -------------------- */
  useEffect(() => {
    const setVh = () => {
      document.documentElement.style.setProperty("--chat-height", `${window.innerHeight}px`);
    };

    setVh();
    window.addEventListener("resize", setVh);

    return () => window.removeEventListener("resize", setVh);
  }, []);

  /* -------------------- Mobile keyboard offset -------------------- */
  useEffect(() => {
    if (!window.visualViewport) {
      return undefined;
    }

    const handler = () => {
      const offset = Math.max(0, window.innerHeight - window.visualViewport.height);
      document.documentElement.style.setProperty("--keyboard-offset", `${offset}px`);
    };

    handler();
    window.visualViewport.addEventListener("resize", handler);
    window.visualViewport.addEventListener("scroll", handler);

    return () => {
      window.visualViewport.removeEventListener("resize", handler);
      window.visualViewport.removeEventListener("scroll", handler);
    };
  }, []);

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
                  ? { ...message, actions: getContactActions(data.profile) }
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
          createMessage("assistant", greeting, [
            ...getContactActions(data.profile),
            { label: "Download Resume", type: "download", value: data.profile?.resume?.url },
          ]),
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
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  const measureAndResize = useCallback((el) => {
    if (!el) {
      return;
    }

    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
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
  const requestAssistantReply = async (question, history) => {
    if (!knowledge) throw new Error("Knowledge not loaded");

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
          .slice(-8)
          .map(({ role, content }) => ({ role, content })),
        knowledge: buildCompactKnowledge(knowledge),
      }),
    });

    if (!response.ok) throw new Error(`API ${response.status}`);
    return response.json();
  };

  /* -------------------- Submit -------------------- */
  const submitMessage = useCallback(
    async (value) => {
      const question = (value ?? input).trim();

      if (!knowledge) {
        setError("Assistant is still loading. Try again in a moment.");
        return;
      }
      if (!question || loading || streamingId) return;
      if (!canSendMessage()) return;

      const userMessage = createMessage("user", question);
      const nextMessages = [...messages, userMessage];
      setMessages(nextMessages);
      setInput("");
      setLoading(true);

      try {
        let reply;
        try {
          reply = await requestAssistantReply(question, nextMessages);
        } catch (e) {
          if (e?.name === "AbortError") return;
          // Fallback to local engine
          reply = createLocalAssistantReply({ query: question, knowledge, mode });
          reply = { answer: reply.text, actions: reply.actions || [] };
        }

        setLoading(false);
        await streamAssistantReply(
          reply.answer || "I couldn't find an answer for that. Try asking differently?",
          reply.actions || [],
        );
      } catch {
        setLoading(false);
        setError("Something went wrong. Please try again.");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [input, knowledge, loading, streamingId, messages, mode],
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
      createMessage("assistant", greeting, [
        ...getContactActions(knowledge.profile),
        { label: "Download Resume", type: "download", value: knowledge.profile?.resume?.url },
      ]),
    ]);
    setError("");
  }, [knowledge]);

  useEffect(() => {
    submitMessageRef.current = submitMessage;
  }, [submitMessage]);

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
        className="chat-dock pointer-events-none fixed inset-x-3 z-30 flex flex-col items-end sm:inset-x-auto sm:right-6"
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
              className="chat-panel pointer-events-auto mb-4 flex w-[calc(100vw-24px)] min-w-0 max-w-[440px] flex-col overflow-hidden rounded-2xl border border-border bg-surface text-text shadow-2xl shadow-black/60 sm:w-[420px]"
            >
              {/* ---------- HEADER ---------- */}
              <header className="border-b border-border bg-raised px-4 py-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent text-on-accent">
                      <FaComments aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-[0.12em] sm:text-sm sm:tracking-[0.16em]">
                        Portfolio Assistant
                      </h2>
                      <p className="text-xs text-muted">
                        {loading || streamingId ? "Thinking..." : "Online - Ask me anything"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={resetConversation}
                      aria-label="Clear conversation"
                      title="Clear conversation"
                      className={iconButtonClass}
                    >
                      <FaTrash aria-hidden="true" className="text-xs" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Close assistant"
                      title="Close"
                      className={iconButtonClass}
                    >
                      <FaXmark aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Mode toggle */}
                <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label="Assistant mode">
                  {[
                    { id: "general", label: "General" },
                    { id: "bookeeds", label: "Ask Bookeeds" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      aria-pressed={mode === item.id}
                      className={`min-h-11 rounded-full border px-3 text-[11px] font-semibold uppercase tracking-[0.08em] sm:text-xs sm:tracking-[0.14em] ${
                        mode === item.id
                          ? "border-accent bg-accent text-on-accent"
                          : "border-border bg-surface text-muted hover:border-accent hover:text-text"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </header>

              {/* ---------- MESSAGES ---------- */}
              <div
                ref={scrollContainerRef}
                role="log"
                aria-live="polite"
                aria-label="Conversation"
                className="flex-1 overflow-y-auto px-3 py-4 [-webkit-overflow-scrolling:touch] sm:px-4 sm:py-5"
              >
                <div className="space-y-4">
                  {messages.map((message) => {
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
                            className={`whitespace-pre-line break-words rounded-2xl px-3.5 py-3 text-sm leading-6 sm:px-4 ${
                              assistant ? "border border-border bg-raised text-text" : "bg-accent text-on-accent"
                            }`}
                          >
                            {message.content}
                            {message.streaming && (
                              <span className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-current" aria-hidden="true" />
                            )}
                          </div>
                          <div className={`mt-1 px-1 text-[11px] text-muted ${assistant ? "" : "text-right"}`}>
                            {message.time}
                          </div>

                          {assistant && !message.streaming && message.actions?.length ? (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {message.actions.map((action, idx) => (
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
              </div>

              {/* ---------- FOOTER ---------- */}
              <div className="border-t border-border bg-raised p-3 sm:p-4">
                <div className="mb-3 flex flex-nowrap gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [touch-action:pan-x] [&::-webkit-scrollbar]:hidden">
                  {quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => submitMessage(prompt)}
                      disabled={loading || !!streamingId}
                      className={`${chipClass} font-medium text-muted`}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {error && <p className="mb-2 text-xs text-red-300">{error}</p>}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitMessage();
                  }}
                  className="flex items-end gap-2 rounded-2xl border border-border bg-surface p-2 focus-within:border-accent"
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
                    className="max-h-28 min-h-11 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-text placeholder:text-muted"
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
          onClick={() => setOpen((v) => !v)}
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

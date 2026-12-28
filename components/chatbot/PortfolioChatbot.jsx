"use client";

import { MotionConfig } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import ChatHeader from "@/components/chatbot/ChatHeader";
import ChatInput from "@/components/chatbot/ChatInput";
import ChatPanel from "@/components/chatbot/ChatPanel";
import ChatStart from "@/components/chatbot/ChatStart";
import MessageList from "@/components/chatbot/MessageList";
import TypingIndicator from "@/components/chatbot/TypingIndicator";
import { chipClass, createMessage, getContactActions, uid } from "@/components/chatbot/chatMessages";
import { createLocalAssistantReply } from "@/lib/assistantEngine";
import { readChatStream } from "@/lib/chatStream";
import {
  flattenKnowledge,
  loadPortfolioKnowledge,
} from "@/lib/portfolioKnowledge";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const TITLE_ID = "portfolio-chat-title";
const STORAGE_KEY = "afrid-portfolio-chat";
const MOUSE_QUERY = "(hover: hover) and (pointer: fine)";
const MAX_SERVER_HISTORY = 6;
const SUGGESTION_COUNT = 4;
const MAX_HISTORY = 20;
const RATE_LIMIT_WINDOW = 60_000;
const RATE_LIMIT_MAX = 8;
const TYPING_SPEED = 14; // ms per character for streaming illusion

const VOICE_ERRORS = {
  "not-allowed": "Microphone access is blocked. Allow it in your browser settings, or type your question.",
  "service-not-allowed": "Voice input is not available in this browser. Please type your question.",
  "audio-capture": "No microphone was found. Please type your question.",
};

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

// A refresh during a reply leaves it half written: stop the cursor and offer "Try again".
const repairMessage = (message, index, all) => {
  if (index === 0 && message.role === "assistant") return { ...message, actions: [] };
  if (!message.streaming) return message;
  return { ...message, streaming: false, interrupted: true, retryQuestion: all[index - 1]?.content };
};

const getStatus = ({ knowledge, hasLoadFailed, loading, streamingId }) => {
  if (!knowledge) return hasLoadFailed ? "Unavailable" : "Connecting...";
  if (loading) return "Thinking...";
  return streamingId ? "Writing..." : "Online";
};

// The greeting is always first; only the messages after it are trimmed.
const trimHistory = ([greeting, ...rest]) => [greeting, ...rest.slice(1 - MAX_HISTORY)];

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

const PortfolioChatbot = ({ isOpen, onClose, onReady, onReply }) => {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [knowledge, setKnowledge] = useState(null);
  const [loading, setLoading] = useState(false);
  const [streamingId, setStreamingId] = useState(null);
  const [mode, setMode] = useState("general");
  const [error, setError] = useState(null); // { text, onRetry? }
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [hasLoadFailed, setHasLoadFailed] = useState(false);
  // A question asked before the knowledge is ready. Kept out of `messages`, which would
  // overwrite the saved conversation before it is restored.
  const [pendingQuestion, setPendingQuestion] = useState(null);
  // Client-only component (loaded with ssr: false), so window is available here.
  const [voiceSupported] = useState(() =>
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition),
  );
  const [listening, setListening] = useState(false);

  const requestTimes = useRef([]);
  const dialogRef = useRef(null);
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

  // With a mouse the text box takes focus. On touch screens it would open the keyboard, so
  // the panel itself does, unless the user is already typing.
  const focusChat = useCallback(() => {
    const textarea = textareaRef.current;
    if (window.matchMedia(MOUSE_QUERY).matches) textarea?.focus({ preventScroll: true });
    else if (document.activeElement !== textarea) dialogRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    onReady();
  }, [onReady]);

  // Never keep listening after the chat is closed.
  useEffect(() => {
    if (!isOpen) recognitionRef.current?.abort();
  }, [isOpen]);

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
              setMessages(parsed.map(repairMessage));
              const last = parsed[parsed.length - 1];
              if (last.role === "user") {
                setError({
                  text: "Your last question was not answered.",
                  onRetry: () => submitMessageRef.current?.(last.content, parsed.slice(0, -1)),
                });
              }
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
        if (!active) return;
        setHasLoadFailed(true);
      });

    return () => {
      active = false;
    };
  }, [loadAttempt]);

  const retryLoad = useCallback(() => {
    setHasLoadFailed(false);
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  /* -------------------- Persist messages -------------------- */
  useEffect(() => {
    if (messages.length) {
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(trimHistory(messages)),
        );
      } catch {
        /* storage full – ignore */
      }
    }
  }, [messages]);

  /* -------------------- Rate limiter -------------------- */
  const canSendMessage = useCallback(() => {
    const now = Date.now();
    requestTimes.current = requestTimes.current.filter(
      (t) => now - t < RATE_LIMIT_WINDOW,
    );
    if (requestTimes.current.length >= RATE_LIMIT_MAX) {
      setError({ text: "You're sending messages a bit fast. Please wait a few seconds." });
      return false;
    }
    requestTimes.current.push(now);
    setError(null);
    return true;
  }, []);

  /* -------------------- Action runner -------------------- */
  const runAction = useCallback(
    (action) => {
      if (!action) return;

      switch (action.type) {
        case "scroll": {
          // Close first: the page behind an open dialog cannot scroll.
          onClose(() => {
            const section = document.getElementById(action.value);
            if (section) section.scrollIntoView();
            else router.push(`/#${action.value}`);
          });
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
    [onClose, router],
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

      if (!question || loading || streamingId) return;
      if (!knowledge) {
        if (pendingQuestion) return;
        setPendingQuestion(createMessage("user", question));
        setInput("");
        setError(null);
        if (hasLoadFailed) retryLoad();
        focusChat();
        return;
      }
      if (!canSendMessage()) return;

      const nextMessages = [...baseMessages, createMessage("user", question)];
      setMessages(nextMessages);
      setPendingQuestion(null);
      // A question that did not come from the text box leaves the draft in it alone.
      if (typeof value !== "string") setInput("");
      setError(null);
      setLoading(true);
      focusChat();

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
          onReply();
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
          onReply();
          return;
        }

        try {
          const local = createLocalAssistantReply({ query: question, knowledge, mode });
          setLoading(false);
          await streamAssistantReply(
            local.text || "I couldn't find an answer for that. Try asking differently?",
            local.actions || [],
          );
          onReply();
        } catch {
          setError({
            text: "Something went wrong.",
            onRetry: () => submitMessageRef.current?.(question, baseMessages),
          });
        }
      } finally {
        setLoading(false);
        setStreamingId(null);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [input, knowledge, pendingQuestion, hasLoadFailed, retryLoad, loading, streamingId, messages, mode, focusChat, onReply],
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
    recognition.onerror = (event) => {
      setListening(false);
      const text = VOICE_ERRORS[event.error];
      if (text) setError({ text });
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    recognitionRef.current = recognition;
    setError(null);
    recognition.start();
  }, [listening]);

  /* -------------------- Reset conversation -------------------- */
  const resetConversation = useCallback(() => {
    if (!knowledge) return;
    abortRef.current?.abort();
    const greeting =
      knowledge.profile?.assistant?.greeting ||
      "Hi, I'm Afrid's portfolio assistant. Fresh start. What would you like to know about Afrid?";
    sessionStorage.removeItem(STORAGE_KEY);
    setMessages([
      createMessage("assistant", greeting),
    ]);
    setError(null);
    focusChat();
  }, [knowledge, focusChat]);

  useEffect(() => {
    submitMessageRef.current = submitMessage;
  }, [submitMessage]);

  // Must stay below the effect above: it needs the submitMessage that has the knowledge
  // and the restored conversation.
  useEffect(() => {
    if (!knowledge || !pendingQuestion) return;
    submitMessageRef.current(pendingQuestion.content);
  }, [knowledge, pendingQuestion]);

  const contactActions = knowledge
    ? [
        ...getContactActions(knowledge.profile),
        { label: "Resume", type: "download", value: knowledge.profile?.resume?.url },
      ].filter((action) => action.value)
    : [];
  const isBusy = loading || Boolean(streamingId) || Boolean(pendingQuestion);
  const pastMessages = messages.slice(1); // without the greeting
  const conversation = pendingQuestion ? [...pastMessages, pendingQuestion] : pastMessages;
  const status = getStatus({ knowledge, hasLoadFailed, loading, streamingId });
  const notice = hasLoadFailed
    ? { text: "The assistant could not load. Check your connection.", onRetry: retryLoad }
    : error;

  /* ------------------------------------------------------------------ */
  /*  UI                                                                 */
  /* ------------------------------------------------------------------ */
  return (
    <MotionConfig reducedMotion="user">
      <ChatPanel isOpen={isOpen} onClose={onClose} onOpened={focusChat} dialogRef={dialogRef} labelledBy={TITLE_ID}>
        <ChatHeader
          titleId={TITLE_ID}
          status={status}
          mode={mode}
          onModeChange={setMode}
          canClear={pastMessages.length > 0}
          onClear={resetConversation}
          onClose={() => onClose()}
        />

        <MessageList
          isOpen={isOpen}
          messages={conversation}
          isWaiting={loading || (Boolean(pendingQuestion) && !hasLoadFailed)}
          isBusy={isBusy}
          onAction={runAction}
          onRetry={retryInterrupted}
        >
          {knowledge ? (
            <ChatStart
              greeting={messages[0]?.content}
              prompts={quickPrompts.slice(0, SUGGESTION_COUNT)}
              contacts={contactActions}
              onPrompt={submitMessage}
              onAction={runAction}
            />
          ) : (
            !hasLoadFailed && <TypingIndicator />
          )}
        </MessageList>

        <div className="shrink-0 border-t border-border p-3 short:p-1.5">
          {notice && (
            <div role="alert" className="mb-2 flex items-center justify-between gap-3 pl-1 text-sm text-red-300">
              <span>{notice.text}</span>
              {notice.onRetry && (
                <button type="button" onClick={notice.onRetry} className={chipClass}>
                  Try again
                </button>
              )}
            </div>
          )}
          <ChatInput
            inputRef={textareaRef}
            value={input}
            onChange={setInput}
            onSubmit={submitMessage}
            isBusy={isBusy}
            voice={{ isSupported: voiceSupported, isListening: listening, onToggle: startVoiceInput }}
          />
        </div>
      </ChatPanel>
    </MotionConfig>
  );
};

export default PortfolioChatbot;

import { FaMicrophone, FaPaperPlane } from "react-icons/fa6";

const MAX_INPUT_HEIGHT = 140; // 5 lines of 24px text plus padding
const IME_KEY_CODE = 229; // Safari reports the Enter that ends a composition only this way

const roundButtonClass = "grid h-11 w-11 shrink-0 place-items-center rounded-full";

function fitHeight(el) {
  if (!el?.clientHeight) return; // hidden while the chat is closed
  el.style.height = "auto";
  el.style.height = `${Math.min(el.scrollHeight, MAX_INPUT_HEIGHT)}px`;
}

export default function ChatInput({ inputRef, value, onChange, onSubmit, isBusy, voice }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.keyCode === IME_KEY_CODE) return;
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-1 rounded-2xl border border-border bg-raised p-1 focus-within:border-accent"
    >
      <textarea
        ref={(el) => {
          inputRef.current = el;
          fitHeight(el);
        }}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        placeholder="Ask a question..."
        aria-label="Type your question"
        className="max-h-[140px] min-h-11 min-w-0 flex-1 resize-none bg-transparent px-3 py-2.5 text-base leading-6 text-text outline-none placeholder:text-muted focus-visible:outline-none"
      />
      {voice.isSupported && (
        <button
          type="button"
          onClick={voice.onToggle}
          aria-label={voice.isListening ? "Stop voice input" : "Start voice input"}
          aria-pressed={voice.isListening}
          title={voice.isListening ? "Stop listening" : "Voice input"}
          className={`${roundButtonClass} ${voice.isListening ? "bg-accent text-on-accent" : "text-muted hover:text-accent"}`}
        >
          <FaMicrophone aria-hidden="true" />
        </button>
      )}
      <button
        type="submit"
        disabled={isBusy || !value.trim()}
        aria-label="Send message"
        title="Send"
        className={`${roundButtonClass} bg-accent text-on-accent hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <FaPaperPlane aria-hidden="true" />
      </button>
    </form>
  );
}

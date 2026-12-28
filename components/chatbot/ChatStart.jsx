import { FaChevronRight } from "react-icons/fa6";

import { chipClass, getActionIcon } from "@/components/chatbot/chatMessages";

// First screen of an empty chat: greeting, quick prompts, contact buttons.
export default function ChatStart({ greeting, prompts, contacts, onPrompt, onAction }) {
  return (
    <div className="space-y-6">
      <p className="text-[15px] leading-relaxed text-text">{greeting}</p>

      <ul className="divide-y divide-border border-y border-border">
        {prompts.map((prompt) => (
          <li key={prompt}>
            <button
              type="button"
              onClick={() => onPrompt(prompt)}
              className="flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left text-[15px] font-medium text-text hover:text-accent"
            >
              {prompt}
              <FaChevronRight aria-hidden="true" className="shrink-0 text-xs text-muted" />
            </button>
          </li>
        ))}
      </ul>

      {contacts.length > 0 && (
        <div>
          <p className="mb-2 text-xs text-muted">Or reach out directly</p>
          <div className="flex flex-wrap gap-2">
            {contacts.map((action) => (
              <button key={action.label} type="button" onClick={() => onAction(action)} className={chipClass}>
                {getActionIcon(action)}
                {action.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

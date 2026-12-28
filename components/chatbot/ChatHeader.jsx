import { FaTrash, FaXmark } from "react-icons/fa6";

const MODES = [
  { id: "general", label: "General" },
  { id: "bookeeds", label: "Ask Bookeeds" },
];

const iconButtonClass =
  "grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-raised hover:text-text";

// One compact row plus the mode switch. On short screens (phone landscape) the switch moves
// into the same row, so messages keep the height.
export default function ChatHeader({ titleId, status, mode, onModeChange, canClear, onClear, onClose }) {
  return (
    <header className="flex shrink-0 flex-wrap items-center border-b border-border pl-4 pr-2 pt-1.5 short:pt-0">
      <div className="min-w-0 flex-1">
        <h2 id={titleId} className="truncate !text-[15px] !font-semibold !leading-tight !tracking-normal">
          Portfolio Assistant
        </h2>
        <p className="truncate text-xs leading-tight text-muted">{status}</p>
      </div>

      <div className="order-last -ml-2 flex basis-full short:order-none short:ml-1 short:basis-auto" role="group" aria-label="Assistant mode">
        {MODES.map((item) => {
          const isActive = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onModeChange(item.id)}
              className="group grid h-11 flex-1 place-items-stretch py-1.5"
            >
              <span
                className={`grid place-items-center whitespace-nowrap rounded-lg px-2 text-[13px] short:px-1.5 short:text-xs font-semibold ${
                  isActive ? "bg-raised text-accent" : "text-muted group-hover:text-text"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex">
        {canClear && (
          <button type="button" onClick={onClear} aria-label="Clear conversation" title="Clear conversation" className={iconButtonClass}>
            <FaTrash aria-hidden="true" className="text-sm" />
          </button>
        )}
        <button type="button" onClick={onClose} aria-label="Close assistant" title="Close" className={iconButtonClass}>
          <FaXmark aria-hidden="true" className="text-lg" />
        </button>
      </div>
    </header>
  );
}

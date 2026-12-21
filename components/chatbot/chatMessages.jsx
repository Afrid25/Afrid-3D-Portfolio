import { FaArrowDown, FaBriefcase, FaDownload, FaEnvelope, FaTelegram, FaWhatsapp } from "react-icons/fa6";

export const nowTime = () =>
  new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date());

export const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

export const createMessage = (role, content, actions = [], extras = {}) => ({
  id: `${role}-${uid()}`,
  role,
  content,
  actions,
  time: nowTime(),
  ...extras,
});

// Contact details come from settings.socials (via /api/knowledge); missing ones are skipped.
export const getContactActions = (profile = {}) =>
  [
    { label: "WhatsApp", type: "link", value: profile.links?.whatsapp },
    { label: "Telegram", type: "link", value: profile.links?.telegram },
    { label: "Email Afrid", type: "link", value: profile.email ? `mailto:${profile.email}` : "" },
  ].filter((action) => action.value);

export const getActionIcon = (action) => {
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

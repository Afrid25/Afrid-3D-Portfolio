// Minimal, safe markdown for assistant replies: **bold**, "-"/"1." lists, https links and
// line breaks. Everything is rendered as React elements (never innerHTML), so raw HTML in
// a reply shows up as plain text.

const INLINE_PATTERN = /(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\(https:\/\/[^\s)]+\)|https:\/\/[^\s<>()]+)/g;
const LINK_MARKDOWN = /^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/;
const BULLET = /^\s*[-*•]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;
const TRAILING_PUNCTUATION = /[.,;:!?]+$/;

const linkClass = "text-accent underline underline-offset-2 hover:text-accent-hover";

function Link({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {children}
    </a>
  );
}

function renderInline(text, keyPrefix) {
  return text.split(INLINE_PATTERN).map((part, index) => {
    const key = `${keyPrefix}-${index}`;

    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }

    const markdownLink = part.match(LINK_MARKDOWN);
    if (markdownLink) {
      return (
        <Link key={key} href={markdownLink[2]}>
          {markdownLink[1]}
        </Link>
      );
    }

    if (part.startsWith("https://")) {
      const trailing = part.match(TRAILING_PUNCTUATION)?.[0] || "";
      const url = trailing ? part.slice(0, -trailing.length) : part;
      return (
        <span key={key}>
          <Link href={url}>{url}</Link>
          {trailing}
        </span>
      );
    }

    return part;
  });
}

// Groups consecutive lines into paragraphs, bullet lists and numbered lists.
function parseBlocks(text) {
  const blocks = [];

  for (const line of text.split("\n")) {
    const bullet = line.match(BULLET);
    const numbered = bullet ? null : line.match(NUMBERED);
    const type = bullet ? "ul" : numbered ? "ol" : "p";
    const content = bullet ? bullet[1] : numbered ? numbered[1] : line;
    const last = blocks[blocks.length - 1];

    if (type === "p" && !line.trim()) {
      blocks.push({ type: "gap", lines: [] });
    } else if (last && last.type === type && type !== "p") {
      last.lines.push(content);
    } else if (last && last.type === "p" && type === "p") {
      last.lines.push(content);
    } else {
      blocks.push({ type, lines: [content] });
    }
  }

  return blocks.filter((block) => block.type !== "gap");
}

export default function ChatMarkdown({ text }) {
  const blocks = parseBlocks(text);

  return (
    <div className="space-y-2 [overflow-wrap:anywhere]">
      {blocks.map((block, blockIndex) => {
        const key = `b${blockIndex}`;

        if (block.type === "p") {
          return (
            <p key={key}>
              {block.lines.map((line, lineIndex) => (
                <span key={`${key}-${lineIndex}`}>
                  {lineIndex > 0 && <br />}
                  {renderInline(line, `${key}-${lineIndex}`)}
                </span>
              ))}
            </p>
          );
        }

        const List = block.type;
        return (
          <List key={key} className={`space-y-1 pl-5 ${block.type === "ul" ? "list-disc" : "list-decimal"}`}>
            {block.lines.map((line, lineIndex) => (
              <li key={`${key}-${lineIndex}`}>{renderInline(line, `${key}-${lineIndex}`)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}

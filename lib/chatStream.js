// Browser-side reader for the /api/chat stream (newline-delimited JSON events).
// Calls onDelta for each text chunk and resolves with the actions from the final "done" event.
// Throws StreamInterruptedError if the stream ends or breaks before "done".

export class StreamInterruptedError extends Error {
  constructor() {
    super("The reply was interrupted.");
    this.name = "StreamInterruptedError";
  }
}

function parseEvent(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null;
  }
}

export async function readChatStream(response, onDelta) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const handleLine = (line) => {
    const event = line.trim() ? parseEvent(line) : null;
    if (event?.type === "delta" && typeof event.text === "string") onDelta(event.text);
    if (event?.type === "error") throw new StreamInterruptedError();
    return event?.type === "done" ? { actions: Array.isArray(event.actions) ? event.actions : [] } : null;
  };

  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();

      for (const line of lines) {
        const finished = handleLine(line);
        if (finished) return finished;
      }
    }
  } catch (error) {
    if (error?.name === "AbortError") throw error;
    throw new StreamInterruptedError();
  }

  const finished = handleLine(buffer);
  if (finished) return finished;
  throw new StreamInterruptedError();
}

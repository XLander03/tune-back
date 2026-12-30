const CHARS = String.raw`((?:[^"\\]|\\u[0-9a-fA-F]{4}|\\[^u])*)`;
const THOUGHT = new RegExp(`"thought"\\s*:\\s*"${CHARS}"`);
const LINE = new RegExp(`"line"\\s*:\\s*"${CHARS}`);

const decode = (match: RegExpExecArray | null): string => (match ? JSON.parse(`"${match[1]}"`) : "");

/**
 * Reads what it can from a half-written JSON reply: the thought once it is complete,
 * and the line as far as it goes. An escape sequence cut in two is left for the next read.
 */
export function readDraft(json: string) {
  return { thought: decode(THOUGHT.exec(json)), line: decode(LINE.exec(json)) };
}

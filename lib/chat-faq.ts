export const CHAT_FAQ_CATEGORIES = [
  "আমাদের সম্পর্কে",
  "সেবা",
  "প্যাকেজ ও বুকিং",
] as const;

export const CHAT_FAQ_ACTION_TYPES = [
  "none",
  "show_packages",
  "show_guides",
  "open_booking",
  "show_contact",
] as const;

export type ChatFaqCategory = (typeof CHAT_FAQ_CATEGORIES)[number];
export type ChatFaqActionType = (typeof CHAT_FAQ_ACTION_TYPES)[number];

export const CHAT_FAQ_MATCH_THRESHOLD = 0.52;

const stopWords = new Set([
  "আমাদের",
  "আমার",
  "আপনাদের",
  "এই",
  "কি",
  "কী",
  "কিভাবে",
  "কবে",
  "কত",
  "জন্য",
  "আছে",
  "হবে",
  "হয়",
  "হয়",
  "করতে",
  "করে",
  "দয়া",
  "please",
  "what",
  "how",
  "is",
  "the",
  "for",
  "are",
  "do",
  "can",
  "i",
  "me",
  "you",
  "your",
  "we",
  "our",
  "where",
  "which",
  "who",
  "offer",
  "provide",
]);

function tokens(value: string): string[] {
  return normalizeChatText(value)
    .split(" ")
    .filter((token) => token && !stopWords.has(token));
}

export function normalizeChatText(value: string): string {
  const normalized = value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[০-৯]/g, (digit) =>
      String(digit.charCodeAt(0) - "০".charCodeAt(0)),
    );

  return (normalized.match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).join(" ");
}

export function scoreChatFaq(
  text: string,
  faq: { question: string; keywords: string[] },
): number {
  const query = normalizeChatText(text);
  const queryTokens = new Set(tokens(text));
  if (!queryTokens.size) return 0;

  const keywordTokens = new Set(faq.keywords.flatMap(tokens));
  const questionTokens = new Set(tokens(faq.question));
  const searchTokens = new Set([...keywordTokens, ...questionTokens]);
  const overlap = [...queryTokens].filter((token) => searchTokens.has(token));
  if (!overlap.length) return 0;

  const matchedTokens = new Set(overlap);
  const keywordCoverage = keywordTokens.size
    ? [...matchedTokens].filter((token) => keywordTokens.has(token)).length /
      keywordTokens.size
    : 0;
  const questionCoverage = questionTokens.size
    ? [...matchedTokens].filter((token) => questionTokens.has(token)).length /
      questionTokens.size
    : 0;
  const queryCoverage = overlap.length / queryTokens.size;
  const phraseMatch = faq.keywords.some((keyword) => {
    const phrase = normalizeChatText(keyword);
    return phrase.includes(" ") && query.includes(phrase);
  });

  return Math.min(
    1,
    queryCoverage * 0.6 +
      keywordCoverage * 0.25 +
      questionCoverage * 0.15 +
      (phraseMatch ? 0.2 : 0),
  );
}

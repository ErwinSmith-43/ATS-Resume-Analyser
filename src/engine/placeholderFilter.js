// =========================================================
// placeholderFilter.js – Deep Placeholder & Template Sanitizer
// Author: ErwinSmith-43
//
// Detects and strips common resume template dummy tokens
// before scoring so placeholders never inflate ATS metrics.
// =========================================================

export const PLACEHOLDER_PATTERNS = [
  { label: 'your name',        regex: /\byour\s+name\b/gi },
  { label: '123 your street',  regex: /\b123\s+your\s+street\b/gi },
  { label: 'your street',      regex: /\byour\s+street\b/gi },
  { label: 'your city',        regex: /\byour\s+city\b/gi },
  { label: 'st 12345',         regex: /\bst\s+12345\b/gi },
  { label: '(123) 456-7890',   regex: /\(\s*123\s*\)\s*456[-\s.]?7890/gi },
  { label: '123-456-7890',     regex: /\b123[-\s.]?456[-\s.]?7890\b/gi },
  { label: 'no_reply@example.com', regex: /\bno_reply@example\.com\b/gi },
  { label: 'example.com email', regex: /\b[a-z0-9._%+-]+@example\.(?:com|org|net)\b/gi },
  { label: 'school name',      regex: /\bschool\s+name\b/gi },
  { label: 'company name',     regex: /\bcompany\s+name\b/gi },
  { label: 'month 20xx',       regex: /\bmonth\s+20\d{2}\b/gi },
  { label: 'null',             regex: /\bnull\b/gi },
  { label: 'n/a',              regex: /\bn\/a\b/gi },
  { label: 'tbd',              regex: /\btbd\b/gi },
  { label: 'lorem ipsum',      regex: /\blorem\s+ipsum\b/gi },
  { label: 'xxx',              regex: /\bxxx+\b/gi },
]

/**
 * Strip template placeholder tokens from raw resume text.
 * Preserves newlines so downstream section segmentation remains intact.
 *
 * @param {string} rawText
 * @returns {{ cleanText: string, placeholderHits: string[] }}
 */
export function stripPlaceholders(rawText) {
  if (!rawText) return { cleanText: '', placeholderHits: [] }

  const hits = new Set()
  let cleanText = rawText

  for (const { regex } of PLACEHOLDER_PATTERNS) {
    const matches = cleanText.match(regex)
    if (matches) {
      for (const m of matches) {
        hits.add(m.trim())
      }
      cleanText = cleanText.replace(regex, ' ')
    }
  }

  cleanText = cleanText
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  return {
    cleanText,
    placeholderHits: Array.from(hits),
  }
}

/**
 * Count real non-placeholder alphanumeric words in cleaned text.
 *
 * @param {string} text
 * @returns {number}
 */
export function countRealWords(text) {
  if (!text) return 0
  return text
    .trim()
    .split(/\s+/)
    .filter((token) => /[a-zA-Z0-9]/.test(token))
    .length
}

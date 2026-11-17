// =========================================================
// bulletEvaluator.js – Line-by-Line XYZ Bullet Point Grader
// Author: ErwinSmith-43
//
// Evaluates project/experience/achievement bullets against the
// XYZ rubric (Accomplished X, measured by Y, by doing Z):
//   - Strong Ownership Action Verb
//   - Quantified Metrics & Scale
//   - Concrete Tech Stack Mention
//   - Weak Passive Phrase / Cliché Penalties
// =========================================================

import { extractSkillsFromText } from './skillTaxonomy.js'
import { countRealWords } from './placeholderFilter.js'

export const STRONG_ACTION_VERBS = [
  'Architected', 'Engineered', 'Designed', 'Implemented', 'Built',
  'Developed', 'Optimized', 'Reduced', 'Automated', 'Scaled',
  'Secured', 'Deployed', 'Integrated', 'Solved', 'Organized',
  'Managed', 'Achieved', 'Created', 'Containerized', 'Accelerated',
  'Eliminated', 'Instrumented', 'Refactored', 'Migrated', 'Streamlined',
  'Spearheaded', 'Led', 'Hosted', 'Mentored', 'Published',
  'Configured', 'Tuned', 'Established',
]

export const WEAK_PASSIVE_PHRASES = [
  { label: 'worked on',       regex: /\bworked\s+on\b/i },
  { label: 'helped with',     regex: /\bhelped\s+with\b/i },
  { label: 'responsible for', regex: /\bresponsible\s+for\b/i },
  { label: 'assisted in',     regex: /\bassisted\s+in\b/i },
  { label: 'tasked with',     regex: /\btasked\s+with\b/i },
  { label: 'team player',     regex: /\bteam\s+player\b/i },
  { label: 'hardworking',     regex: /\bhard[-\s]?working\b/i },
  { label: 'detail-oriented', regex: /\bdetail[-\s]?oriented\b/i },
  { label: 'duties included', regex: /\bduties\s+included\b/i },
  { label: 'involved in',     regex: /\binvolved\s+in\b/i },
]

// Matches verified quantified metrics, multipliers, latency, scale, ranks, CGPA
const METRIC_REGEX = /(?:\b\d+(?:\.\d+)?\s*%|\b\d+(?:\.\d+)?x\b|\b\d+(?:\.\d+)?\s*(?:ms|sec|seconds|hrs|hours)\b|\b\d+(?:\.\d+)?\s*[kKmMbB]\+?|\b\d{2,}\+|\b\d+(?:,\d{3})+\+?|\b(?:CGPA|GPA)\s*[:=]?\s*\d(?:\.\d+)?|\b(?:AIR|Rank)\s*#?\s*\d+|\bRating\s*[:=]?\s*\d{3,4}|\b#\d{1,5}\b|\b\d+\s+(?:users|teams|participants|requests|transactions|problems|microservices|endpoints|students|clients|nodes)\b)/gi

/**
 * Extract unique quantified metrics across text.
 * @param {string} cleanText
 * @returns {string[]}
 */
export function extractQuantifiedMetrics(cleanText) {
  if (!cleanText) return []
  const raw = cleanText.match(METRIC_REGEX) || []
  const seen = new Set()
  const unique = []
  for (const item of raw) {
    const cleaned = item.trim().replace(/\s+/g, ' ')
    const key = cleaned.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      unique.push(cleaned)
    }
  }
  return unique
}

/**
 * Extract unique strong ownership action verbs present in text.
 * @param {string} cleanText
 * @returns {string[]}
 */
export function extractActionVerbs(cleanText) {
  if (!cleanText) return []
  const found = []
  for (const verb of STRONG_ACTION_VERBS) {
    if (new RegExp(`\\b${verb}\\b`, 'i').test(cleanText)) {
      found.push(verb)
    }
  }
  return found
}

/**
 * Scan any text for weak passive phrases / clichés.
 * @param {string} cleanText
 * @returns {string[]}
 */
export function detectWeakPhrases(cleanText) {
  if (!cleanText) return []
  const hits = []
  for (const { label, regex } of WEAK_PASSIVE_PHRASES) {
    if (regex.test(cleanText)) {
      hits.push(label)
    }
  }
  return hits
}

/**
 * Grade a single resume bullet using the XYZ rubric.
 *
 * @param {{ text: string, sectionKey: string, sectionLabel: string, lineNumber: number }} bullet
 */
export function evaluateSingleBullet(bullet) {
  const text = bullet.text || ''
  const wordCount = countRealWords(text)
  const verbs = extractActionVerbs(text)
  const metrics = extractQuantifiedMetrics(text)
  const techStack = extractSkillsFromText(text).allDetected
  const weakPhrases = detectWeakPhrases(text)

  const hasVerb = verbs.length > 0
  const hasMetric = metrics.length > 0
  const hasTech = techStack.length > 0

  let grade
  let rewriteSuggestion = null

  if (weakPhrases.length > 0 || wordCount < 6 || (!hasVerb && !hasTech && !hasMetric)) {
    grade = 'Weak / Passive'
    if (weakPhrases.length > 0) {
      rewriteSuggestion = `Replace "${weakPhrases[0]}" with a strong ownership verb (e.g., "Engineered" or "Implemented")${hasTech ? ` highlighting ${techStack.slice(0, 2).join(', ')}` : ' and name the tech stack'}, plus a measurable outcome (%, ms, or user scale).`
    } else if (wordCount < 6) {
      rewriteSuggestion = 'Expand this short bullet using XYZ format: [Action Verb] + [What You Built + Tech Stack] + [Measured Impact (%, ms, or scale)].'
    } else {
      rewriteSuggestion = 'Start with a strong ownership verb (e.g., "Architected", "Built", "Optimized"), name the tech used, and attach a concrete metric.'
    }
  } else if (hasVerb && hasMetric) {
    grade = 'Strong XYZ'
  } else {
    grade = 'Needs Metrics'
    const techHint = hasTech ? ` using ${techStack.slice(0, 2).join(' & ')}` : ''
    rewriteSuggestion = `Good ${hasVerb ? 'action verb' : 'technical context'}${techHint} — add a quantified number (%, latency in ms, throughput, or user/team count) to prove measurable impact.`
  }

  return {
    ...bullet,
    wordCount,
    grade,
    actionVerb: verbs[0] || null,
    verbs,
    metrics,
    techStack,
    weakPhrases,
    rewriteSuggestion,
  }
}

/**
 * Evaluate all extracted bullets + full-document impact, verb, and cliché signals.
 *
 * @param {Array} bullets
 * @param {string} cleanText
 */
export function evaluateBulletsAndImpact(bullets, cleanText) {
  const evaluatedBullets = bullets.map(evaluateSingleBullet)

  const strongCount = evaluatedBullets.filter((b) => b.grade === 'Strong XYZ').length
  const needsMetricsCount = evaluatedBullets.filter((b) => b.grade === 'Needs Metrics').length
  const weakCount = evaluatedBullets.filter((b) => b.grade === 'Weak / Passive').length

  const allMetrics = extractQuantifiedMetrics(cleanText)
  const allVerbs = extractActionVerbs(cleanText)
  const allWeakPhrases = detectWeakPhrases(cleanText)

  // Pillar 3: Quantified Impact & Competitive Scale (25 pts)
  const impactScore = Math.round(Math.min(allMetrics.length / 6, 1) * 25 * 10) / 10

  // Pillar 4: Bullet Strength & Ownership Verbs (15 pts)
  const verbCredit = Math.min(allVerbs.length / 8, 1) * 6
  let bulletQualityCredit = 0
  if (evaluatedBullets.length > 0) {
    const weightedSuccess = strongCount + needsMetricsCount * 0.2
    const ratio = weightedSuccess / evaluatedBullets.length
    bulletQualityCredit = Math.min(ratio, 1) * 9
  } else if (allVerbs.length >= 4 && allMetrics.length >= 2) {
    // Fallback credit if resume uses prose instead of bullet prefixes
    bulletQualityCredit = 4.5
  }

  const weakPenalty = allWeakPhrases.length * 1.5
  const bulletStrengthScore = Math.max(
    0,
    Math.round((verbCredit + bulletQualityCredit - weakPenalty) * 10) / 10
  )

  return {
    evaluatedBullets,
    counts: {
      total: evaluatedBullets.length,
      strong: strongCount,
      needsMetrics: needsMetricsCount,
      weak: weakCount,
    },
    metrics: allMetrics,
    metricCount: allMetrics.length,
    verbs: allVerbs,
    verbCount: allVerbs.length,
    weakPhrases: allWeakPhrases,
    weakPenalty,
    impactScore,
    bulletStrengthScore: Math.min(15, bulletStrengthScore),
  }
}

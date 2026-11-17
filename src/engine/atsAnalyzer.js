// =========================================================
// atsAnalyzer.js – Calibrated 5-Pillar ATS Scoring Engine
// Author: ErwinSmith-43 (Team Lead)
//
// Modular 5-stage deterministic pipeline (Total = 100 pts):
//   Pillar 1: Hard Technical Skills & Domain Breadth      (25 pts)
//   Pillar 2: Content-Validated Sections & Chronology     (20 pts)
//   Pillar 3: Quantified Impact & Competitive Scale       (25 pts)
//   Pillar 4: Bullet Strength & Ownership Verbs           (15 pts)
//   Pillar 5: ATS Parseability, Contact & Hygiene         (15 pts)
// =========================================================

import { stripPlaceholders, countRealWords } from './placeholderFilter.js'
import { extractSectionsAndBullets } from './sectionExtractor.js'
import { SKILL_DOMAINS, TOTAL_CATALOG_SKILLS, extractSkillsFromText } from './skillTaxonomy.js'
import { evaluateBulletsAndImpact } from './bulletEvaluator.js'

export { SKILL_DOMAINS, TOTAL_CATALOG_SKILLS }

/**
 * Compute Pillar 1 (25 pts): Hard Technical Skills & Domain Breadth
 *   - Up to 18 pts for unique canonical skills (16+ skills = 18 pts; 1 skill = 2 pts)
 *   - Up to 7 pts for multi-domain breadth (4+ of 6 CS domains = 7 pts)
 */
export function scoreTechnicalSkills(cleanText) {
  const extracted = extractSkillsFromText(cleanText)
  const { totalDetected, activeDomains } = extracted

  const volumeScore =
    totalDetected === 0
      ? 0
      : Math.min(18, 2 + ((Math.min(totalDetected, 16) - 1) / 15) * 16)

  const breadthMap = [0, 1.5, 3.5, 5.5, 7, 7, 7]
  const breadthScore = breadthMap[activeDomains] ?? 7

  const score = Math.min(25, Math.round((volumeScore + breadthScore) * 10) / 10)

  return {
    score,
    volumeScore: Math.round(volumeScore * 10) / 10,
    breadthScore,
    ...extracted,
  }
}

/**
 * Compute Pillar 5 (15 pts): ATS Parseability, Contact & Formatting Hygiene
 *   - Real non-placeholder Email (3 pts)
 *   - Real non-placeholder Phone (3 pts)
 *   - Developer / Competitive Profile Links (4 pts)
 *   - Structured Bullet Formatting (>= 4 bullets = 2.5 pts)
 *   - Optimal 1-Page Word Count (300–850 real words = 2.5 pts)
 */
export function scoreHygiene(rawText, cleanText, bulletCount = 0) {
  const emailMatch = cleanText.match(/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/)
  const emailValue = emailMatch ? emailMatch[0] : null
  const emailOk = Boolean(emailValue && !/@example\.(?:com|org|net)$/i.test(emailValue))

  const phoneMatch = cleanText.match(/(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3,5}\)?[-.\s]?)?\d{3,5}[-.\s]?\d{4,5}\b/)
  const phoneDigits = phoneMatch ? phoneMatch[0].replace(/\D/g, '') : ''
  const phoneOk = Boolean(
    phoneMatch &&
    phoneDigits.length >= 10 &&
    phoneDigits.length <= 13 &&
    !/^1234567890$|^0+$|^(\d)\1{9,}$/.test(phoneDigits)
  )
  const phoneValue = phoneOk ? phoneMatch[0].trim() : null

  const linkPatterns = [
    { label: 'GitHub',     regex: /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i },
    { label: 'LinkedIn',   regex: /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i },
    { label: 'Codeforces', regex: /(?:https?:\/\/)?(?:www\.)?codeforces\.com\/profile\/[a-zA-Z0-9_.-]+|\bcodeforces\b/i },
    { label: 'CodeChef',   regex: /(?:https?:\/\/)?(?:www\.)?codechef\.com\/users\/[a-zA-Z0-9_.-]+|\bcodechef\b/i },
    { label: 'LeetCode',   regex: /(?:https?:\/\/)?(?:www\.)?leetcode\.com\/(?:u\/)?[a-zA-Z0-9_.-]+|\bleetcode\b/i },
    { label: 'Portfolio',  regex: /\b(?:https?:\/\/)?[a-zA-Z0-9-]+\.(?:dev|me|io)\b/i },
  ]

  const linksFound = []
  for (const lp of linkPatterns) {
    if (lp.regex.test(cleanText)) {
      linksFound.push(lp.label)
    }
  }
  const linksOk = linksFound.length > 0

  const wordCount = countRealWords(cleanText)
  const rawWordCount = countRealWords(rawText)
  const wordCountOk = wordCount >= 300 && wordCount <= 850
  const bulletsOk = bulletCount >= 4

  let wordScore = 0
  if (wordCountOk) wordScore = 2.5
  else if ((wordCount >= 150 && wordCount < 300) || (wordCount > 850 && wordCount <= 1100)) wordScore = 1.5
  else if (wordCount >= 100 && wordCount < 150) wordScore = 0.8

  const bulletFormatScore = bulletsOk ? 2.5 : bulletCount >= 1 ? 1.2 : 0

  const score = Math.min(
    15,
    Math.round(
      ((emailOk ? 3 : 0) +
        (phoneOk ? 3 : 0) +
        (linksOk ? 4 : 0) +
        bulletFormatScore +
        wordScore) * 10
    ) / 10
  )

  return {
    score,
    emailOk,
    emailValue,
    phoneOk,
    phoneValue,
    linksOk,
    linksFound,
    bulletsOk,
    bulletCount,
    bulletFormatScore,
    wordCountOk,
    wordCount,
    rawWordCount,
    wordScore,
  }
}

/**
 * Build High-ROI Quick Wins sorted by exact potential ATS point gain.
 */
function buildQuickWins({ skills, sectionsData, impact, hygiene, placeholderHits }) {
  const wins = []

  const addWin = (potentialGain, category, message) => {
    const pts = Math.round(potentialGain * 10) / 10
    if (pts <= 0) return
    wins.push({
      potentialGain: pts,
      category,
      priority: pts >= 5 ? 'high' : pts >= 2.5 ? 'medium' : 'low',
      message,
      label: `+${pts} pts: ${message}`,
    })
  }

  if (placeholderHits.length > 0) {
    const lostSectionPts = Math.max(0, 17 - (
      sectionsData.sections.education.score +
      sectionsData.sections.skills.score +
      sectionsData.sections.projects.score +
      (sectionsData.experienceGroupVerified ? 3 : 0)
    ))
    addWin(
      Math.max(3, lostSectionPts),
      'anti-placeholder',
      `Replace ${placeholderHits.length} template placeholder(s) (${placeholderHits.slice(0, 3).join(', ')}) and NULL markers with real personal details.`
    )
  }

  if (impact.metricCount < 6) {
    const gap = Math.round((25 - impact.impactScore) * 10) / 10
    const needed = 6 - impact.metricCount
    addWin(
      gap,
      'impact',
      `Add quantified latency, accuracy, or scale metrics (%, ms, users, rank) to ${needed} project/experience bullet${needed > 1 ? 's' : ''}.`
    )
  }

  if (skills.score < 25) {
    const gap = Math.round((25 - skills.score) * 10) / 10
    const missingNames = skills.missingDomains.map((k) => SKILL_DOMAINS[k].label)
    const domainHint = missingNames.length > 0
      ? ` covering missing domains (${missingNames.slice(0, 2).join(', ')})`
      : ''
    addWin(
      gap,
      'skills',
      `Expand verified canonical skills from ${skills.totalDetected} to 16+${domainHint}.`
    )
  }

  const weakOrNeeds = impact.counts.weak + impact.counts.needsMetrics
  if (impact.bulletStrengthScore < 15 && (weakOrNeeds > 0 || impact.verbCount < 8)) {
    const gap = Math.round((15 - impact.bulletStrengthScore) * 10) / 10
    addWin(
      gap,
      'bullets',
      impact.weakPhrases.length > 0
        ? `Remove passive clichés (${impact.weakPhrases.join(', ')}) and upgrade ${weakOrNeeds} bullet(s) to Strong XYZ format.`
        : `Lead ${Math.max(1, 8 - impact.verbCount)} more bullet(s) with ownership verbs (Architected, Engineered, Optimized) and measurable outcomes.`
    )
  }

  if (!sectionsData.experienceGroupVerified) {
    addWin(3, 'sections', 'Add an Experience, Internship, Achievements, or Positions of Responsibility section (>= 25 real chars).')
  }
  if (!sectionsData.hasValidDates) {
    addWin(3, 'chronology', 'Include valid chronological date ranges (e.g., Aug 2024 - May 2028 or May 2025 - Present).')
  }
  if (sectionsData.sections.projects.status !== 'verified') {
    addWin(4, 'sections', 'Add a verified Projects section detailing architecture and stack.')
  }
  if (sectionsData.sections.skills.status !== 'verified') {
    addWin(5, 'sections', 'Add a verified Technical Skills section (no NULL/placeholder entries).')
  }
  if (sectionsData.sections.education.status !== 'verified') {
    addWin(5, 'sections', 'Add a verified Education section with degree, institute, and graduation timeline.')
  }

  if (!hygiene.linksOk) {
    addWin(4, 'hygiene', 'Add GitHub, LinkedIn, LeetCode/Codeforces, or portfolio links in your header.')
  }
  if (!hygiene.emailOk) {
    addWin(3, 'hygiene', 'Add a real, non-placeholder contact email address.')
  }
  if (!hygiene.phoneOk) {
    addWin(3, 'hygiene', 'Add a valid 10-digit contact phone number (dummy patterns are rejected).')
  }
  if (!hygiene.bulletsOk) {
    addWin(Math.round((2.5 - hygiene.bulletFormatScore) * 10) / 10, 'hygiene', 'Format projects and experience using at least 4 structured bullet points.')
  }
  if (!hygiene.wordCountOk) {
    const gap = Math.round((2.5 - hygiene.wordScore) * 10) / 10
    addWin(
      gap,
      'hygiene',
      hygiene.wordCount < 300
        ? `Expand resume depth from ${hygiene.wordCount} to 300–850 real words of technical detail.`
        : `Tighten resume length from ${hygiene.wordCount} words to under 850 words for a crisp 1-page format.`
    )
  }

  return wins.sort((a, b) => b.potentialGain - a.potentialGain)
}

function getRatingLabel(totalScore, sections, placeholderHits) {
  const emptyCount = ['education', 'skills', 'projects', 'experience']
    .filter((k) => sections[k]?.status === 'empty').length
  if (totalScore < 35 || (placeholderHits.length >= 3 && emptyCount >= 2)) {
    return 'Incomplete / Placeholder Resume'
  }
  if (totalScore < 65) return 'Moderate — Needs Quantified Impact'
  if (totalScore < 85) return 'Good — Almost ATS-Ready'
  return 'Strong ATS-Ready Resume'
}

/**
 * Run the full deterministic 5-stage ATS analysis pipeline.
 *
 * @param {string} resumeText
 * @returns {object} structured diagnostic ATS result
 */
export function analyzeResume(resumeText) {
  if (!resumeText || !resumeText.trim()) {
    throw new Error('Resume text is required for analysis.')
  }

  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now()

  // Stage 1: Sanitize dummy template tokens
  const { cleanText, placeholderHits } = stripPlaceholders(resumeText)

  // Stage 2: Extract validated sections, bullets, and chronological dates
  const sectionsData = extractSectionsAndBullets(resumeText, cleanText)

  // Stage 3: Extract deduplicated canonical skills across 6 domains (25 pts)
  const skills = scoreTechnicalSkills(cleanText)

  // Stage 4: Grade bullets (XYZ rubric), impact metrics, verbs & clichés (25 + 15 pts)
  const impact = evaluateBulletsAndImpact(sectionsData.bullets, cleanText)

  // Stage 5: Parseability, contacts & formatting hygiene (15 pts)
  const hygiene = scoreHygiene(resumeText, cleanText, impact.counts.total)

  const rawTotal =
    skills.score +
    sectionsData.pillar2Score +
    impact.impactScore +
    impact.bulletStrengthScore +
    hygiene.score

  const totalScore = Math.min(100, Math.round(rawTotal * 10) / 10)
  const ratingLabel = getRatingLabel(totalScore, sectionsData.sections, placeholderHits)
  const quickWins = buildQuickWins({ skills, sectionsData, impact, hygiene, placeholderHits })

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const processingMs = Math.max(1, Math.round((endTime - startTime) * 10) / 10)

  return {
    totalScore,
    ratingLabel,
    processingMs,
    cleanText,
    breakdown: {
      skills: {
        key: 'skills',
        score: skills.score,
        maxScore: 25,
        label: 'Technical Skills & Domain Breadth',
        weight: '25%',
      },
      sections: {
        key: 'sections',
        score: sectionsData.pillar2Score,
        maxScore: 20,
        label: 'Validated Sections & Chronology',
        weight: '20%',
      },
      impact: {
        key: 'impact',
        score: impact.impactScore,
        maxScore: 25,
        label: 'Quantified Impact & Scale',
        weight: '25%',
      },
      bullets: {
        key: 'bullets',
        score: impact.bulletStrengthScore,
        maxScore: 15,
        label: 'Bullet Strength & Ownership Verbs',
        weight: '15%',
      },
      hygiene: {
        key: 'hygiene',
        score: hygiene.score,
        maxScore: 15,
        label: 'ATS Parseability & Hygiene',
        weight: '15%',
      },
    },
    skills: {
      totalDetected:  skills.totalDetected,
      activeDomains:  skills.activeDomains,
      byDomain:       skills.byDomain,
      missingDomains: skills.missingDomains,
      allDetected:    skills.allDetected,
      volumeScore:    skills.volumeScore,
      breadthScore:   skills.breadthScore,
    },
    sections: sectionsData.sections,
    experienceGroupVerified: sectionsData.experienceGroupVerified,
    chronology: {
      dates:         sectionsData.dates,
      hasValidDates: sectionsData.hasValidDates,
    },
    bullets: impact.evaluatedBullets,
    bulletCounts: impact.counts,
    impact: {
      metrics:     impact.metrics,
      metricCount: impact.metricCount,
      verbs:       impact.verbs,
      verbCount:   impact.verbCount,
      weakPhrases: impact.weakPhrases,
      weakPenalty: impact.weakPenalty,
    },
    hygiene,
    placeholderHits,
    wordCount: hygiene.wordCount,
    quickWins,
    topQuickWins: quickWins.slice(0, 4),
    tips: quickWins, // backwards-compatible alias
  }
}

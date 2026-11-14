// =========================================================
// sectionExtractor.js – Structural Section & Bullet Segmenter
// Author: sairishi25
//
// Parses raw resume text line-by-line into canonical sections
// (Education, Skills, Projects, Experience, Achievements, PoR),
// enforces anti-empty/anti-NULL validation, extracts bullets,
// and validates chronological date ranges.
// =========================================================

import { stripPlaceholders, countRealWords } from './placeholderFilter.js'

export const SECTION_DEFS = [
  {
    key: 'education',
    label: 'Education',
    weight: 5,
    headerRegex: /^(?:education|academic\s+background|academics|qualifications?)$/i,
  },
  {
    key: 'skills',
    label: 'Technical Skills',
    weight: 5,
    headerRegex: /^(?:skills|technical\s+skills|core\s+competencies|tech\s+stack|tools\s*(?:&|and)\s*technologies)$/i,
  },
  {
    key: 'projects',
    label: 'Projects',
    weight: 4,
    headerRegex: /^(?:projects|personal\s+projects|academic\s+projects|key\s+projects|software\s+projects)$/i,
  },
  {
    key: 'experience',
    label: 'Experience',
    weight: 3, // shared experience / achievements / PoR pillar bucket (3 pts)
    headerRegex: /^(?:experience|work\s+experience|internships?|employment|professional\s+experience)$/i,
  },
  {
    key: 'achievements',
    label: 'Achievements',
    weight: 0,
    headerRegex: /^(?:achievements|honors?\s*(?:&|and)?\s*awards?|awards?|accomplishments)$/i,
  },
  {
    key: 'por',
    label: 'Positions of Responsibility',
    weight: 0,
    headerRegex: /^(?:positions?\s+of\s+responsibility|por|leadership(?:\s+roles?)?|extracurriculars?)$/i,
  },
]

const COMBINED_ACH_POR_REGEX = /^(?:achievements?\s*(?:&|and)\s*positions?\s+of\s+responsibility|achievements?\s*(?:&|and)\s*leadership)$/i
const OTHER_BOUNDARY_REGEX = /^(?:summary|objective|profile|about\s+me|certifications?|publications?|references|hobbies|interests|coursework)$/i

const ACTION_LED_STARTER_REGEX = /^(?:architected|engineered|designed|implemented|built|developed|optimized|reduced|automated|scaled|secured|deployed|integrated|solved|organized|managed|achieved|created|configured|containerized|accelerated|eliminated|instrumented|refactored|migrated|streamlined|spearheaded|led|hosted|mentored|published|worked\s+on|helped\s+with|responsible\s+for|assisted\s+in|tasked\s+with|involved\s+in)\b/i

const BULLET_PREFIX_REGEX = /^(?:[•\-*▪▸●◦–]|(?:\d{1,2}[.)]))\s+/

/**
 * Parse a single line to check whether it is a section header.
 */
function parseSectionHeader(line) {
  const trimmed = line.trim().replace(/^[\s•\-*#|]+/, '').trim()
  if (!trimmed) return null

  const splitMatch = trimmed.match(/^([A-Za-z &/]{3,55}?)(?:\s*[:\-—|]\s*(.*))?$/)
  if (!splitMatch) return null

  const candidate = splitMatch[1].trim()
  const inlineBody = (splitMatch[2] || '').trim()

  const hasSeparator = /^([A-Za-z &/]{3,55}?)\s*[:\-—|]/.test(trimmed)
  const isAllCaps = candidate === candidate.toUpperCase() && /[A-Z]/.test(candidate)
  if (inlineBody && !hasSeparator && !isAllCaps) {
    return null
  }

  let matchedKeys = []
  if (COMBINED_ACH_POR_REGEX.test(candidate)) {
    matchedKeys = ['achievements', 'por']
  } else {
    for (const def of SECTION_DEFS) {
      if (def.headerRegex.test(candidate)) {
        matchedKeys = [def.key]
        break
      }
    }
    if (matchedKeys.length === 0 && OTHER_BOUNDARY_REGEX.test(candidate)) {
      matchedKeys = ['__other__']
    }
  }

  if (matchedKeys.length === 0) return null

  return { matchedKeys, inlineBody }
}

/**
 * Extract and validate real chronological date ranges from resume text.
 * Rejects placeholder dates such as "Month 2025".
 *
 * @param {string} cleanText
 * @returns {{ dates: string[], hasValidDates: boolean }}
 */
export function extractChronologicalDates(cleanText) {
  if (!cleanText) return { dates: [], hasValidDates: false }

  const monthNames = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t|tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)'
  const endToken = `(?:${monthNames}\\.?\\s+(?:19|20)\\d{2}|(?:19|20)\\d{2}|Present|Current|Ongoing)`

  const patterns = [
    new RegExp(`\\b${monthNames}\\.?\\s+(?:19|20)\\d{2}\\s*(?:[-–—]|to)\\s*${endToken}\\b`, 'gi'),
    /\b(?:0?[1-9]|1[0-2])\/(?:19|20)\d{2}\s*(?:[-–—]|to)\s*(?:(?:0?[1-9]|1[0-2])\/(?:19|20)\d{2}|Present|Current|Ongoing)\b/gi,
    /\b(?:19|20)\d{2}\s*(?:[-–—]|to)\s*(?:(?:19|20)\d{2}|Present|Current|Ongoing)\b/gi,
    /\b(?:0?[1-9]|1[0-2])\/(?:19|20)\d{2}\b/g,
  ]

  const found = []
  const seen = new Set()

  for (const regex of patterns) {
    const matches = cleanText.match(regex) || []
    for (const raw of matches) {
      const normalized = raw.replace(/\s+/g, ' ').trim()
      // Validate year ordering if two 4-digit years are present
      const years = normalized.match(/(?:19|20)\d{2}/g)
      if (years && years.length >= 2) {
        if (Number(years[0]) > Number(years[1])) continue
      }
      const key = normalized.toLowerCase()
      // Avoid adding standalone MM/YYYY if already covered by a wider range
      if (!seen.has(key) && !found.some((existing) => existing.toLowerCase().includes(key))) {
        seen.add(key)
        found.push(normalized)
      }
    }
  }

  return {
    dates: found,
    hasValidDates: found.length > 0,
  }
}

/**
 * Segment resume into validated sections, bullets mapped to their section,
 * and chronological dates.
 *
 * @param {string} rawText
 * @param {string} cleanText
 */
export function extractSectionsAndBullets(rawText, cleanText) {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n')

  const buckets = {}
  for (const def of SECTION_DEFS) {
    buckets[def.key] = { present: false, chunks: [] }
  }

  const bullets = []
  const bulletSections = new Set(['projects', 'experience', 'achievements', 'por'])
  let currentKeys = []

  lines.forEach((rawLine, idx) => {
    const header = parseSectionHeader(rawLine)
    if (header) {
      currentKeys = header.matchedKeys
      for (const k of currentKeys) {
        if (k !== '__other__' && buckets[k]) {
          buckets[k].present = true
          if (header.inlineBody) {
            buckets[k].chunks.push(header.inlineBody)
          }
        }
      }
      return
    }

    const trimmed = rawLine.trim()
    if (!trimmed) return

    const primaryKey = currentKeys[0]
    if (primaryKey && primaryKey !== '__other__' && buckets[primaryKey]) {
      for (const k of currentKeys) {
        if (buckets[k]) buckets[k].chunks.push(trimmed)
      }

      if (bulletSections.has(primaryKey)) {
        const isExplicitBullet = BULLET_PREFIX_REGEX.test(trimmed)
        const strippedBullet = trimmed.replace(BULLET_PREFIX_REGEX, '').trim()
        const isActionLed = !isExplicitBullet && ACTION_LED_STARTER_REGEX.test(strippedBullet)

        if ((isExplicitBullet || isActionLed) && strippedBullet.length > 0) {
          const { cleanText: bulletClean } = stripPlaceholders(strippedBullet)
          if (bulletClean) {
            const labelMap = {
              projects: 'Projects',
              experience: 'Experience',
              achievements: 'Achievements',
              por: currentKeys.includes('achievements') ? 'Achievements & PoR' : 'Positions of Responsibility',
            }
            bullets.push({
              text: bulletClean,
              rawText: strippedBullet,
              sectionKey: primaryKey,
              sectionLabel: labelMap[primaryKey] || 'Resume',
              lineNumber: idx + 1,
            })
          }
        }
      }
    }
  })

  // Validate every section with strict anti-empty / anti-NULL check
  const sections = {}
  for (const def of SECTION_DEFS) {
    const bucket = buckets[def.key]
    if (!bucket.present) {
      sections[def.key] = {
        key: def.key,
        label: def.label,
        status: 'missing',
        statusText: 'Missing',
        score: 0,
        maxScore: def.weight,
        charCount: 0,
        wordCount: 0,
      }
      continue
    }

    const rawBody = bucket.chunks.join(' ')
    const { cleanText: cleanedBody } = stripPlaceholders(rawBody)
    const substantiveText = cleanedBody
      .replace(/[^a-zA-Z0-9+#.\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    const charCount = substantiveText.length
    const wordCount = countRealWords(substantiveText)

    const isVerified = charCount >= 25 || wordCount >= 4

    sections[def.key] = {
      key: def.key,
      label: def.label,
      status: isVerified ? 'verified' : 'empty',
      statusText: isVerified ? 'Verified' : 'Empty / NULL (0 pts)',
      score: isVerified ? def.weight : 0,
      maxScore: def.weight,
      charCount,
      wordCount,
    }
  }

  // Experience / Achievements / PoR combined 3-pt credit
  const experienceGroupVerified =
    sections.experience.status === 'verified' ||
    sections.achievements.status === 'verified' ||
    sections.por.status === 'verified'

  const { dates, hasValidDates } = extractChronologicalDates(cleanText)

  const pillar2Score = Math.round((
    sections.education.score +
    sections.skills.score +
    sections.projects.score +
    (experienceGroupVerified ? 3 : 0) +
    (hasValidDates ? 3 : 0)
  ) * 10) / 10

  return {
    sections,
    experienceGroupVerified,
    bullets,
    dates,
    hasValidDates,
    pillar2Score,
  }
}

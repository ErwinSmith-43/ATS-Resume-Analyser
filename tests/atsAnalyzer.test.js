// =========================================================
// atsAnalyzer.test.js – Automated Unit & Calibration Tests
// Author: yashwin-g
//
// Run with: npm test (or node --test tests/atsAnalyzer.test.js)
// =========================================================

import test from 'node:test'
import assert from 'node:assert/strict'

import { stripPlaceholders } from '../src/engine/placeholderFilter.js'
import { extractSectionsAndBullets, extractChronologicalDates } from '../src/engine/sectionExtractor.js'
import { extractSkillsFromText } from '../src/engine/skillTaxonomy.js'
import { evaluateSingleBullet, evaluateBulletsAndImpact } from '../src/engine/bulletEvaluator.js'
import { analyzeResume, scoreTechnicalSkills, scoreHygiene } from '../src/engine/atsAnalyzer.js'
import {
  STRONG_SAMPLE_RESUME,
  BASIC_DRAFT_RESUME,
  DUMMY_TEMPLATE_RESUME,
} from '../src/data/sampleData.js'

test('1. Dummy NULL template scores below 20 (in 8–18 range)', () => {
  const res = analyzeResume(DUMMY_TEMPLATE_RESUME)
  assert.ok(res.totalScore < 20, `Expected < 20, got ${res.totalScore}`)
  assert.ok(res.totalScore >= 8 && res.totalScore <= 18, `Expected [8, 18], got ${res.totalScore}`)
  assert.equal(res.ratingLabel, 'Incomplete / Placeholder Resume')
  assert.ok(res.placeholderHits.length >= 5)
})

test('2. All-NULL dummy template earns 0 section points and scores under 15', () => {
  const allNull = `
Your Name
123 Your Street, Your City, ST 12345
(123) 456-7890
no_reply@example.com
EDUCATION
School Name, Month 2025
SKILLS
NULL, C++
EXPERIENCE
NULL
PROJECTS
N/A
`
  const res = analyzeResume(allNull)
  assert.ok(res.totalScore < 15, `Expected < 15, got ${res.totalScore}`)
  assert.equal(res.sections.education.status, 'empty')
  assert.equal(res.sections.skills.status, 'empty')
  assert.equal(res.sections.projects.status, 'empty')
  assert.equal(res.sections.experience.status, 'empty')
  assert.equal(res.breakdown.sections.score, 0)
})

test('3. Basic student draft scores in calibrated 48–62 range', () => {
  const res = analyzeResume(BASIC_DRAFT_RESUME)
  assert.ok(res.totalScore >= 48 && res.totalScore <= 62, `Expected [48, 62], got ${res.totalScore}`)
  assert.equal(res.ratingLabel, 'Moderate — Needs Quantified Impact')
})

test('4. Strong B.Tech engineering resume scores >= 85 (in 85–96 range)', () => {
  const res = analyzeResume(STRONG_SAMPLE_RESUME)
  assert.ok(res.totalScore >= 85 && res.totalScore <= 96, `Expected [85, 96], got ${res.totalScore}`)
  assert.equal(res.ratingLabel, 'Strong ATS-Ready Resume')
  assert.ok(res.skills.totalDetected >= 18)
  assert.ok(res.skills.activeDomains >= 5)
  assert.ok(res.chronology.hasValidDates)
})

test('5. Skill alias deduplication normalizes variants without double-counting', () => {
  const text = 'Tech Stack: Node.js, nodejs, PostgreSQL, postgres, C++, cpp, Next.js, nextjs, Golang, Go'
  const extracted = extractSkillsFromText(text)
  assert.equal(extracted.totalDetected, 5, `Expected 5 unique skills, got ${extracted.allDetected.join(', ')}`)
  assert.ok(extracted.allDetected.includes('Node.js'))
  assert.ok(extracted.allDetected.includes('PostgreSQL'))
  assert.ok(extracted.allDetected.includes('C++'))
  assert.ok(extracted.allDetected.includes('Next.js'))
  assert.ok(extracted.allDetected.includes('Go'))
})

test('6. Lowercase English prose word "go" does not false-trigger Go language', () => {
  const skills = scoreTechnicalSkills('We will go to the lab and see where things go next.')
  assert.ok(!skills.allDetected.includes('Go'))
})

test('7. Bullet XYZ classification distinguishes Strong XYZ, Needs Metrics, and Weak / Passive', () => {
  const strong = evaluateSingleBullet({
    text: 'Engineered a Kafka worker pipeline in Go, sustaining 12k+ requests with 40% lower latency.',
    sectionKey: 'experience',
    sectionLabel: 'Experience',
    lineNumber: 1,
  })
  const needsMetrics = evaluateSingleBullet({
    text: 'Built a real-time collaborative whiteboard dashboard using React, Tailwind CSS, and WebSockets.',
    sectionKey: 'projects',
    sectionLabel: 'Projects',
    lineNumber: 2,
  })
  const weakPassive = evaluateSingleBullet({
    text: 'Worked on backend login routes and database tasks.',
    sectionKey: 'projects',
    sectionLabel: 'Projects',
    lineNumber: 3,
  })
  const tooShort = evaluateSingleBullet({
    text: 'Built a web app.',
    sectionKey: 'projects',
    sectionLabel: 'Projects',
    lineNumber: 4,
  })

  assert.equal(strong.grade, 'Strong XYZ')
  assert.equal(strong.rewriteSuggestion, null)

  assert.equal(needsMetrics.grade, 'Needs Metrics')
  assert.ok(needsMetrics.rewriteSuggestion.length > 10)

  assert.equal(weakPassive.grade, 'Weak / Passive')
  assert.ok(weakPassive.weakPhrases.includes('worked on'))

  assert.equal(tooShort.grade, 'Weak / Passive')
})

test('8. Weak-phrase penalty deducts 1.5 pts per cliché and floors at 0', () => {
  const cleanRes = evaluateBulletsAndImpact(
    [{ text: 'Built a REST API service with Node.js and PostgreSQL.', sectionKey: 'projects', sectionLabel: 'Projects', lineNumber: 1 }],
    'Built a REST API service with Node.js and PostgreSQL.'
  )
  const clicheText = 'Hardworking team player. Worked on a REST API service with Node.js and PostgreSQL.'
  const clicheRes = evaluateBulletsAndImpact(
    [{ text: 'Worked on a REST API service with Node.js and PostgreSQL.', sectionKey: 'projects', sectionLabel: 'Projects', lineNumber: 1 }],
    clicheText
  )

  assert.equal(clicheRes.weakPhrases.length, 3)
  assert.equal(clicheRes.weakPenalty, 4.5)
  assert.ok(clicheRes.bulletStrengthScore < cleanRes.bulletStrengthScore)
})

test('9. Placeholder date rejection ignores "Month 2025" and accepts valid ranges', () => {
  const fake = stripPlaceholders('School Name, Month 2025 | TBD | xxx')
  const fakeDates = extractChronologicalDates(fake.cleanText)
  assert.equal(fakeDates.hasValidDates, false)
  assert.equal(fakeDates.dates.length, 0)

  const valid = extractChronologicalDates('B.Tech CSE (Aug 2024 - May 2028) | Intern (Aug 2026 - Present) | 05/2025 - 07/2025')
  assert.equal(valid.hasValidDates, true)
  assert.ok(valid.dates.length >= 2)
})

test('10. Anti-empty section validation requires >= 25 real chars or >= 4 words', () => {
  const raw = `
EDUCATION
B.Tech Computer Science, VIT Vellore (2022 - 2026)

SKILLS
NULL

PROJECTS
N/A
`
  const { cleanText } = stripPlaceholders(raw)
  const extracted = extractSectionsAndBullets(raw, cleanText)
  assert.equal(extracted.sections.education.status, 'verified')
  assert.equal(extracted.sections.education.score, 5)
  assert.equal(extracted.sections.skills.status, 'empty')
  assert.equal(extracted.sections.skills.score, 0)
  assert.equal(extracted.sections.projects.status, 'empty')
  assert.equal(extracted.sections.projects.score, 0)
})

test('11. Contact hygiene rejects dummy contacts and accepts real email, phone & dev links', () => {
  const bad = scoreHygiene('(123) 456-7890 no_reply@example.com', '', 0)
  assert.equal(bad.emailOk, false)
  assert.equal(bad.phoneOk, false)
  assert.equal(bad.linksOk, false)
  assert.equal(bad.score, 0)

  const goodBody = 'rohan@vitstudent.ac.in +91 98204 51290 github.com/rohan linkedin.com/in/rohan ' +
    Array(320).fill('systems').join(' ')
  const good = scoreHygiene(goodBody, goodBody, 5)
  assert.equal(good.emailOk, true)
  assert.equal(good.phoneOk, true)
  assert.equal(good.linksOk, true)
  assert.equal(good.wordCountOk, true)
  assert.equal(good.bulletsOk, true)
  assert.equal(good.score, 15)
})

test('12. Empty/whitespace input throws gracefully and scoring is 100% deterministic', () => {
  assert.throws(() => analyzeResume('   \n\t  '), /Resume text is required/)

  const first = analyzeResume(STRONG_SAMPLE_RESUME)
  const second = analyzeResume(STRONG_SAMPLE_RESUME)
  assert.equal(first.totalScore, second.totalScore)
  assert.deepEqual(first.breakdown, second.breakdown)
  assert.deepEqual(first.quickWins, second.quickWins)
})

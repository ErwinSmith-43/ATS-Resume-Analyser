#!/usr/bin/env node
/**
 * generateDeliverables.mjs
 * Generates both:
 *   1. docs/SRS_ATS_Resume_Analyser.docx
 *   2. presentation/ATS_Resume_Analyser_Presentation.pptx
 *
 * Run: node scripts/generateDeliverables.mjs
 * Author: yashwin-g
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  ShadingType,
} from 'docx'
import PptxGenJS from 'pptxgenjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

const COLORS = {
  amber:   'C64D12',
  apricot: 'F39F58',
  apriSoft:'FDF1E6',
  ivory:   'F7F5F0',
  surface: 'FFFFFF',
  border:  'E5DFD5',
  ink:     '242220',
  muted:   '6E6963',
  sage:    '2E6F40',
  sageSoft:'ECF4EE',
}

// ─────────────────────────────────────────────────────────
// 1. GENERATE SRS DOCX
// ─────────────────────────────────────────────────────────

function makeHeading(text, level = HeadingLevel.HEADING_1) {
  return new Paragraph({
    heading: level,
    spacing: { before: 240, after: 100 },
    children: [
      new TextRun({
        text,
        bold: true,
        color: level === HeadingLevel.HEADING_1 ? COLORS.amber : COLORS.ink,
        size: level === HeadingLevel.HEADING_1 ? 28 : 24,
      }),
    ],
  })
}

function makePara(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120 },
    alignment: opts.align || AlignmentType.LEFT,
    children: [
      new TextRun({
        text,
        size: opts.size || 21,
        bold: Boolean(opts.bold),
        italics: Boolean(opts.italic),
        color: opts.color || COLORS.ink,
      }),
    ],
  })
}

function makeBullet(text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 80 },
    children: [new TextRun({ text, size: 21, color: COLORS.ink })],
  })
}

function makeTable(headers, rows) {
  const cellBorders = {
    top:    { style: BorderStyle.SINGLE, size: 4, color: COLORS.border },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: COLORS.border },
    left:   { style: BorderStyle.SINGLE, size: 4, color: COLORS.border },
    right:  { style: BorderStyle.SINGLE, size: 4, color: COLORS.border },
  }

  const headerRow = new TableRow({
    children: headers.map(
      (h) =>
        new TableCell({
          borders: cellBorders,
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: COLORS.apriSoft },
          children: [
            new Paragraph({
              spacing: { before: 60, after: 60 },
              children: [new TextRun({ text: h, bold: true, size: 20, color: COLORS.amber })],
            }),
          ],
        })
    ),
  })

  const dataRows = rows.map(
    (r) =>
      new TableRow({
        children: r.map(
          (val) =>
            new TableCell({
              borders: cellBorders,
              children: [
                new Paragraph({
                  spacing: { before: 50, after: 50 },
                  children: [new TextRun({ text: val, size: 19, color: COLORS.ink })],
                }),
              ],
            })
        ),
      })
  )

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows],
  })
}

async function generateSrsDocx() {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: 'Software Requirements Specification (SRS)',
                bold: true,
                size: 36,
                color: COLORS.amber,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: 'ATS Resume Analyser — Standalone Diagnostic Workbench',
                bold: true,
                size: 26,
                color: COLORS.ink,
              }),
            ],
          }),
          makePara('Version 3.0  |  B.Tech Software Engineering Group Project  |  December 2026', {
            align: AlignmentType.CENTER,
            color: COLORS.muted,
            size: 19,
          }),

          makeHeading('1. Introduction'),
          makeHeading('1.1 Purpose', HeadingLevel.HEADING_2),
          makePara(
            'This document specifies the software requirements for the ATS Resume Analyser — a deterministic, 100% client-side web workbench that evaluates any candidate resume on its own merits (0–100) and audits every bullet point without requiring a Job Description or external AI APIs.'
          ),
          makeHeading('1.2 Single-Problem Scope', HeadingLevel.HEADING_2),
          makePara(
            'Core Problem: Qualified students and job applicants get silently filtered out by automated ATS pipelines before human review due to narrow skill coverage, empty or malformed sections, unquantified/passive bullet points, or placeholder contact metadata. Cover letter generators, chatbots, job boards, JD comparison forms, and login walls are strictly out of scope.'
          ),

          makeHeading('2. Overall Description'),
          makeHeading('2.1 Product Architecture & Privacy', HeadingLevel.HEADING_2),
          makePara(
            'Built with React 18, Vite 5, Tailwind CSS 3, pdfjs-dist for local .pdf/.txt extraction, and a modular 5-stage deterministic JavaScript pipeline (src/engine/). Zero personal resume text is ever sent to any external server.'
          ),
          makeTable(
            ['User Class', 'Description'],
            [
              ['Primary User', 'B.Tech / fresh graduate auditing and refining bullets before campus placements'],
              ['Secondary User', 'Peer reviewer or placement mentor verifying section content, chronology, and metrics'],
            ]
          ),
          makeHeading('2.2 Constraints & Assumptions', HeadingLevel.HEADING_2),
          makeBullet('Modern browser (Chrome 100+, Firefox 100+, Edge 100+) with selectable text PDFs or .txt files.'),
          makeBullet('Strictly deterministic execution: identical inputs always produce identical 0–100 scores.'),
          makeBullet('Anti-placeholder sanitization guarantees dummy templates and NULL sections receive 0 section credit.'),

          makeHeading('3. Functional Requirements (FR-1 to FR-5)'),
          makeHeading('FR-1: Local Upload, Live Editor & Score Delta Tracking (High)', HeadingLevel.HEADING_2),
          makePara(
            'Accept .pdf/.txt files via drag-and-drop or file picker (pdfjs-dist), display word and line counts, offer a Live Auto-Analyze toggle for instant re-scoring while editing, and show a Score Delta Pill (+X pts improved) next to the score ring.'
          ),
          makeHeading('FR-2: Deep Placeholder & Template Sanitization (High)', HeadingLevel.HEADING_2),
          makePara(
            'placeholderFilter.js strips dummy markers (your name, 123 your street, your city, st 12345, (123) 456-7890, no_reply@example.com, school name, company name, month 20xx, null, n/a, tbd, lorem ipsum, xxx) prior to scoring.'
          ),
          makeHeading('FR-3: Modular 5-Pillar Calibrated Scoring Engine (High)', HeadingLevel.HEADING_2),
          makeTable(
            ['Pillar', 'Weight', 'Evaluation Criteria'],
            [
              ['1. Hard Technical Skills & Domain Breadth', '25%', '180+ canonical skills with alias normalization (nodejs->Node.js, postgres->PostgreSQL, cpp->C++) across 6 CS domains; 18 pts volume (16+ skills) + 7 pts breadth (4+ domains)'],
              ['2. Content-Validated Sections & Chronology', '20%', 'Education (5), Skills (5), Projects (4), Experience/Achievements/PoR (3) — requires >=25 real chars or >=4 words (NULL=0) + Valid Chronological Dates (3 pts)'],
              ['3. Quantified Impact & Competitive Scale', '25%', 'Scales up to 25 pts for >=6 verified metrics (%, multipliers, ms latency, k+ scale, CGPA, contest ranks)'],
              ['4. Bullet Strength & Ownership Verbs', '15%', 'Grades bullets (Strong XYZ / Needs Metrics / Weak / Passive) and distinct ownership verbs (>=8), minus 1.5 pts per weak cliché (worked on, team player, hardworking)'],
              ['5. ATS Parseability, Contact & Hygiene', '15%', 'Non-placeholder email (3), phone (3), GitHub/LinkedIn/CP/Portfolio links (4), >=4 structured bullets (2.5), 300–850 real words (2.5)'],
            ]
          ),
          makeHeading('FR-4: 4-Tab Diagnostic Workbench & Report Export (High)', HeadingLevel.HEADING_2),
          makePara(
            'Hero Summary Card (Amber score ring, delta pill, latency badge, Download Audit Report .md) + 4 tabs: Overview & Quick Wins (top 4 High-ROI fixes), Bullet Grader (XYZ) (filterable bullets + rewrite tips), Skills & Domain Matrix (6-domain grid), and ATS Parser X-Ray (extracted contacts, section table, dates, placeholder alerts).'
          ),
          makeHeading('FR-5: Calibrated Sample Presets (Medium)', HeadingLevel.HEADING_2),
          makePara(
            'One-click presets: Load Strong B.Tech Sample (85–96), Load Average Draft (48–62), Load Dummy NULL Template (8–18), and Clear.'
          ),

          makeHeading('4. Non-Functional Requirements'),
          makeBullet('NFR-1 Performance: Scoring completes in < 100 ms locally in the browser.'),
          makeBullet('NFR-2 Privacy: 100% client-side processing; zero external network requests.'),
          makeBullet('NFR-3 Determinism & Anti-Gaming: Empty/NULL sections and dummy contacts earn 0 points.'),
          makeBullet('NFR-4 UI Consistency: Warm Amber (#C64D12), Apricot (#F39F58), Ivory (#F7F5F0), Ink (#242220), Sage (#2E6F40) palette.'),

          makeHeading('5. System Architecture & 5-Stage Pipeline'),
          makePara(
            'src/engine/ pipeline: placeholderFilter.js -> sectionExtractor.js -> skillTaxonomy.js -> bulletEvaluator.js -> atsAnalyzer.js. Frontend workbench: InputWorkspace.jsx -> ScoreOverview.jsx + OverviewQuickWinsTab.jsx, BulletGraderTab.jsx, SkillsMatrixTab.jsx, ParserXrayTab.jsx.'
          ),

          makeHeading('6. Calibrated Test Cases (12 Automated node:test Assertions)'),
          makeTable(
            ['Test ID', 'Scenario', 'Expected Result'],
            [
              ['TC-01', 'Dummy NULL template with placeholder contacts', 'Score < 20 (8–18), Incomplete / Placeholder Resume'],
              ['TC-02', 'All-NULL dummy sections (SKILLS: NULL, PROJECTS: N/A)', '0 / 20 section pts, score < 15'],
              ['TC-03', 'Average unquantified student draft', 'Score in 48–62, Moderate — Needs Quantified Impact'],
              ['TC-04', 'Strong B.Tech resume (18+ skills, 5+ domains, metrics, dates)', 'Score in 85–96, Strong ATS-Ready Resume'],
              ['TC-05', 'Skill alias normalization (nodejs/Node.js, postgres/PostgreSQL)', 'Counted once per canonical skill without double-counting'],
              ['TC-06', 'Bullet XYZ grading & cliché penalty', 'Separates Strong XYZ, Needs Metrics, Weak / Passive (-1.5 pts/cliché)'],
              ['TC-07', 'Placeholder date Month 2025 vs Aug 2024 - May 2028', 'Rejects fake dates; validates real chronological ranges'],
              ['TC-08', 'Empty input & deterministic re-evaluation', 'Throws on empty input; identical inputs yield exact identical scores'],
            ]
          ),
        ],
      },
    ],
  })

  const outPath = path.join(ROOT, 'docs', 'SRS_ATS_Resume_Analyser.docx')
  const buf = await Packer.toBuffer(doc)
  fs.writeFileSync(outPath, buf)
  console.log(`✓ Saved DOCX: ${outPath}`)
}

// ─────────────────────────────────────────────────────────
// 2. GENERATE 6-SLIDE PPTX
// ─────────────────────────────────────────────────────────

function addSlideChrome(slide, pptx, slideNum, titleText) {
  slide.background = { color: COLORS.ivory }

  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: 13.33, h: 0.85,
    fill: { color: COLORS.amber },
    line: { type: 'none' },
  })
  slide.addText('ATS Resume Analyser  •  Standalone ATS Evaluator', {
    x: 0.55, y: 0.18, w: 8.8, h: 0.45,
    fontSize: 18, bold: true, color: COLORS.surface, fontFace: 'Calibri',
  })
  slide.addText(`Slide ${slideNum} of 6`, {
    x: 10.5, y: 0.22, w: 2.3, h: 0.4,
    fontSize: 12, color: COLORS.apriSoft, align: 'right', fontFace: 'Calibri',
  })

  slide.addText(titleText, {
    x: 0.55, y: 1.05, w: 12.2, h: 0.65,
    fontSize: 28, bold: true, color: COLORS.amber, fontFace: 'Calibri',
  })

  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 7.08, w: 13.33, h: 0.42,
    fill: { color: COLORS.border },
    line: { type: 'none' },
  })
  slide.addText('B.Tech SE Group Project  •  5-Pillar Deterministic ATS Engine  •  100% Client-Side', {
    x: 0.5, y: 7.14, w: 12.3, h: 0.3,
    fontSize: 10, color: COLORS.muted, align: 'center', fontFace: 'Calibri',
  })
}

async function generatePptx() {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE'
  pptx.author = 'yashwin-g'
  pptx.title = 'ATS Resume Analyser — Standalone ATS Evaluator'

  // ── Slide 1: The Problem ──
  const s1 = pptx.addSlide()
  addSlideChrome(s1, pptx, 1, '1. The Problem: Silent ATS Rejection')
  s1.addText(
    'Qualified students get filtered out by automated ATS pipelines before a human recruiter ever reviews their resume.',
    { x: 0.55, y: 1.8, w: 12.2, h: 0.75, fontSize: 18, italic: true, color: COLORS.ink, fontFace: 'Calibri' }
  )
  s1.addShape(pptx.ShapeType.roundRect, {
    x: 0.55, y: 2.75, w: 4.8, h: 3.45,
    fill: { color: COLORS.apriSoft }, line: { color: COLORS.apricot, width: 1.5 }, rectRadius: 0.15,
  })
  s1.addText('75%', {
    x: 0.75, y: 3.1, w: 4.4, h: 1.1,
    fontSize: 54, bold: true, color: COLORS.amber, align: 'center', fontFace: 'Calibri',
  })
  s1.addText('of resumes are screened out by ATS before reaching a recruiter due to structural, skill & bullet gaps.', {
    x: 0.85, y: 4.35, w: 4.2, h: 1.25,
    fontSize: 14, color: COLORS.ink, align: 'center', fontFace: 'Calibri',
  })
  s1.addShape(pptx.ShapeType.roundRect, {
    x: 5.75, y: 2.75, w: 7.0, h: 3.45,
    fill: { color: COLORS.surface }, line: { color: COLORS.border, width: 1 }, rectRadius: 0.15,
  })
  s1.addText('Why B.Tech Resumes Fail Automated Screening', {
    x: 6.05, y: 2.95, w: 6.4, h: 0.45,
    fontSize: 16, bold: true, color: COLORS.ink, fontFace: 'Calibri',
  })
  s1.addText(
    [
      { text: 'Narrow skill coverage across the 6 core CS/SE engineering domains\n', options: { bullet: true } },
      { text: 'Empty, malformed, or placeholder sections (NULL, Month 2025, dummy contacts)\n', options: { bullet: true } },
      { text: 'Passive bullets ("worked on") lacking XYZ metrics and ownership verbs\n', options: { bullet: true } },
      { text: 'Missing chronological date ranges or developer links (GitHub/LinkedIn)', options: { bullet: true } },
    ],
    { x: 6.05, y: 3.5, w: 6.4, h: 2.5, fontSize: 14.5, color: COLORS.ink, paraSpaceAfter: 10, fontFace: 'Calibri' }
  )

  // ── Slide 2: Motivation ──
  const s2 = pptx.addSlide()
  addSlideChrome(s2, pptx, 2, '2. Motivation: Why This Matters for Students')
  s2.addText(
    'During campus placements, students face high applicant-to-recruiter ratios with zero feedback on why their resume failed automated screening.',
    { x: 0.55, y: 1.8, w: 12.2, h: 0.7, fontSize: 17.5, italic: true, color: COLORS.ink, fontFace: 'Calibri' }
  )
  const mCards = [
    ['250 : 1', 'Placement Funnel Bottleneck', 'High applicant volume forces companies to rely on deterministic resume parsers first.'],
    ['0%', 'Actionable Portal Feedback', 'Rejection emails never explain which section failed parsing or which skill domains are missing.'],
    ['Score Delta', 'Iterative Self-Audit', 'Students save named versions locally and track +pts gained as they refine their resume.'],
  ]
  mCards.forEach(([big, head, desc], i) => {
    const x = 0.55 + i * 4.15
    s2.addShape(pptx.ShapeType.roundRect, {
      x, y: 2.8, w: 3.9, h: 3.3,
      fill: { color: COLORS.surface }, line: { color: COLORS.apricot, width: 1.2 }, rectRadius: 0.15,
    })
    s2.addText(big, { x: x + 0.2, y: 3.05, w: 3.5, h: 0.85, fontSize: 34, bold: true, color: COLORS.amber, align: 'center', fontFace: 'Calibri' })
    s2.addText(head, { x: x + 0.2, y: 3.95, w: 3.5, h: 0.45, fontSize: 15, bold: true, color: COLORS.ink, align: 'center', fontFace: 'Calibri' })
    s2.addText(desc, { x: x + 0.25, y: 4.5, w: 3.4, h: 1.3, fontSize: 13, color: COLORS.muted, align: 'center', fontFace: 'Calibri' })
  })

  // ── Slide 3: Approach & SE Practices ──
  const s3 = pptx.addSlide()
  addSlideChrome(s3, pptx, 3, '3. 5-Stage Modular Pipeline & Software Engineering')
  const pipe = [
    ['1. Placeholder Filter', 'Sanitizes NULL, example.com & dummy tokens so templates earn 0 credit.'],
    ['2. Section & Date Parser', 'Anti-empty (>=25 chars) section check, bullet extractor & date validator.'],
    ['3. 180+ Skill Ontology', 'Canonicalizes aliases across 6 CS domains without double-counting.'],
    ['4. Bullet & 5-Pillar Scorer', 'Evaluates XYZ metrics, ownership verbs & clichés across 5 calibrated pillars.'],
  ]
  pipe.forEach(([title, body], i) => {
    const x = 0.55 + i * 3.12
    s3.addShape(pptx.ShapeType.roundRect, {
      x, y: 1.85, w: 2.92, h: 2.05,
      fill: { color: COLORS.surface }, line: { color: COLORS.apricot, width: 1.2 }, rectRadius: 0.12,
    })
    s3.addText(title, { x: x + 0.15, y: 2.0, w: 2.62, h: 0.45, fontSize: 14, bold: true, color: COLORS.amber, fontFace: 'Calibri' })
    s3.addText(body, { x: x + 0.15, y: 2.5, w: 2.62, h: 1.25, fontSize: 12.5, color: COLORS.ink, fontFace: 'Calibri' })
  })
  s3.addShape(pptx.ShapeType.roundRect, {
    x: 0.55, y: 4.18, w: 12.23, h: 2.55,
    fill: { color: COLORS.apriSoft }, line: { color: COLORS.apricot, width: 1 }, rectRadius: 0.12,
  })
  s3.addText('Role of Software Engineering Discipline & Application Architecture', {
    x: 0.85, y: 4.34, w: 11.6, h: 0.4, fontSize: 15.5, bold: true, color: COLORS.amber, fontFace: 'Calibri',
  })
  s3.addText(
    [
      { text: '5-Pillar Weighting (100 pts): 25% Skills & Domains • 20% Sections & Dates • 25% Impact • 15% Bullet Quality • 15% Hygiene.\n', options: { bullet: true } },
      { text: '2-Tab Diagnostic UI: Skills & Domain Matrix (6 CS domains, 180+ skills, catalog hints) and ATS Parser X-Ray.\n', options: { bullet: true } },
      { text: 'Version History & PDF Export: Manual Saved Versions (localStorage) with Score Delta (+pts), Scoring Index modal & jsPDF export.\n', options: { bullet: true } },
      { text: '12 Automated node:test Assertions & Clean 4-Member Git Workflow: Strict SRS scoping and modular decoupling.', options: { bullet: true } },
    ],
    { x: 0.85, y: 4.82, w: 11.6, h: 1.8, fontSize: 13, color: COLORS.ink, paraSpaceAfter: 6, fontFace: 'Calibri' }
  )

  // ── Slide 4: Engineering Trade-offs ──
  const s4 = pptx.addSlide()
  addSlideChrome(s4, pptx, 4, '4. Why This Approach? (Engineering Trade-offs)')
  const tableRows = [
    [
      { text: 'Approach', options: { bold: true, color: COLORS.surface, fill: { color: COLORS.amber } } },
      { text: 'Latency', options: { bold: true, color: COLORS.surface, fill: { color: COLORS.amber } } },
      { text: 'Determinism', options: { bold: true, color: COLORS.surface, fill: { color: COLORS.amber } } },
      { text: 'Bullet & Anti-NULL', options: { bold: true, color: COLORS.surface, fill: { color: COLORS.amber } } },
      { text: 'Privacy / Cost', options: { bold: true, color: COLORS.surface, fill: { color: COLORS.amber } } },
    ],
    ['Naive Keyword / Header Match', '< 5 ms', 'Yes', 'Fooled by NULL & clichés', '100% Local / Free'],
    ['LLM / ChatGPT API Wrapper', '2–5 sec', 'No (random drift)', 'Hallucinates / inconsistent', 'Uploads PII / Paid API'],
    ['Heavy Local ML / NLP Model', '500ms+', 'Mostly', 'Opaque weights / large bundle', 'Slow cold start'],
    [
      { text: 'Our 5-Pillar Rule Engine', options: { bold: true, color: COLORS.amber, fill: { color: COLORS.apriSoft } } },
      { text: '< 20 ms', options: { bold: true, fill: { color: COLORS.apriSoft } } },
      { text: '100% Exact', options: { bold: true, fill: { color: COLORS.apriSoft } } },
      { text: 'XYZ Metrics + Anti-NULL', options: { bold: true, fill: { color: COLORS.apriSoft } } },
      { text: '100% Client-Side / Free', options: { bold: true, fill: { color: COLORS.apriSoft } } },
    ],
  ]
  s4.addTable(tableRows, {
    x: 0.55, y: 2.0, w: 12.23, h: 3.4,
    fontSize: 13.5, color: COLORS.ink, fontFace: 'Calibri',
    border: { type: 'solid', pt: 1, color: COLORS.border },
    colW: [3.6, 1.5, 2.0, 2.5, 2.63],
    valign: 'middle',
  })
  s4.addText(
    'Design Decision: Modular deterministic rules evaluate skills, dates, metrics & XYZ bullets and catch NULL/placeholder templates without external AI servers.',
    { x: 0.55, y: 5.75, w: 12.2, h: 0.8, fontSize: 15, italic: true, color: COLORS.muted, fontFace: 'Calibri' }
  )

  // ── Slide 5: Outcomes & Calibrated Results ──
  const s5 = pptx.addSlide()
  addSlideChrome(s5, pptx, 5, '5. Outcomes & Calibrated Verification Results')
  const tiers = [
    ['8–18 / 100', 'Dummy / NULL Template', 'Sanitizes placeholder contacts, Month 2025 & NULL sections; flags Incomplete.', COLORS.apriSoft, COLORS.amber],
    ['48–62 / 100', 'Average Student Draft', 'Verifies core sections & dates, surfaces missing skill domains, metric gaps & section ratings.', COLORS.surface, COLORS.apricot],
    ['85–96 / 100', 'Strong B.Tech Resume', 'Validates 18+ canonical skills across 6 domains, Strong XYZ bullets, dates & links.', COLORS.sageSoft, COLORS.sage],
  ]
  tiers.forEach(([score, name, desc, bg, accent], i) => {
    const x = 0.55 + i * 4.15
    s5.addShape(pptx.ShapeType.roundRect, {
      x, y: 1.95, w: 3.9, h: 2.85,
      fill: { color: bg }, line: { color: accent, width: 1.5 }, rectRadius: 0.15,
    })
    s5.addText(score, { x: x + 0.2, y: 2.15, w: 3.5, h: 0.75, fontSize: 30, bold: true, color: accent, align: 'center', fontFace: 'Calibri' })
    s5.addText(name, { x: x + 0.2, y: 2.95, w: 3.5, h: 0.45, fontSize: 15, bold: true, color: COLORS.ink, align: 'center', fontFace: 'Calibri' })
    s5.addText(desc, { x: x + 0.25, y: 3.45, w: 3.4, h: 1.2, fontSize: 12.5, color: COLORS.ink, align: 'center', fontFace: 'Calibri' })
  })
  s5.addShape(pptx.ShapeType.roundRect, {
    x: 0.55, y: 5.05, w: 12.23, h: 1.65,
    fill: { color: COLORS.surface }, line: { color: COLORS.border, width: 1 }, rectRadius: 0.12,
  })
  s5.addText(
    'Verified Results:  180+ skills across 6 CS domains  •  5-Pillar deterministic scoring  •  < 20 ms local runtime  •  12/12 node:test cases passing',
    { x: 0.85, y: 5.4, w: 11.6, h: 0.9, fontSize: 14.5, bold: true, color: COLORS.ink, align: 'center', fontFace: 'Calibri' }
  )

  // ── Slide 6: Innovation ──
  const s6 = pptx.addSlide()
  addSlideChrome(s6, pptx, 6, '6. Innovation: Why Different (Not a ChatGPT Wrapper)')
  const pillars = [
    ['Anti-Placeholder Parser X-Ray', 'Shows exact ATS extraction: strips NULL/dummy tokens, validates >=25-char sections, rejects Month 2025 & rates Experience/Achievements/PoR.'],
    ['5-Pillar Calibrated Engine', 'Maps 180+ canonical skills across 6 CS domains with alias normalization, quantified metrics, ownership verbs & cliché penalties.'],
    ['Version History & PDF Export', 'Save and rename resume snapshots in localStorage, track Score Delta (+pts), inspect the Scoring Index, and export clean PDFs via jsPDF.'],
    ['100% Browser Privacy & Zero Drift', 'pdfjs-dist parsing, scoring & PDF export run strictly on-device with zero LLM hallucinations, zero API keys & exact reproducibility.'],
  ]
  pillars.forEach(([title, desc], i) => {
    const col = i % 2
    const row = Math.floor(i / 2)
    const x = 0.55 + col * 6.2
    const y = 1.95 + row * 2.15
    s6.addShape(pptx.ShapeType.roundRect, {
      x, y, w: 5.95, h: 1.9,
      fill: { color: COLORS.surface }, line: { color: COLORS.apricot, width: 1.2 }, rectRadius: 0.14,
    })
    s6.addText(title, { x: x + 0.25, y: y + 0.2, w: 5.45, h: 0.4, fontSize: 16, bold: true, color: COLORS.amber, fontFace: 'Calibri' })
    s6.addText(desc, { x: x + 0.25, y: y + 0.68, w: 5.45, h: 1.05, fontSize: 13.5, color: COLORS.ink, fontFace: 'Calibri' })
  })
  s6.addText('Team Collaborators: ErwinSmith-43  •  spiritcoffee  •  sairishi25  •  yashwin-g', {
    x: 0.55, y: 6.42, w: 12.23, h: 0.4,
    fontSize: 13, bold: true, color: COLORS.muted, align: 'center', fontFace: 'Calibri',
  })

  const outPath = path.join(ROOT, 'presentation', 'ATS_Resume_Analyser_Presentation.pptx')
  await pptx.writeFile({ fileName: outPath })
  console.log(`✓ Saved PPTX: ${outPath}`)
}

async function main() {
  await generateSrsDocx()
  await generatePptx()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

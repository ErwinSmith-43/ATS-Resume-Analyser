# ATS Resume Analyser

> **B.Tech Software Engineering Group Project**  
> A deterministic, 100% client-side **Standalone ATS Resume Diagnostic Workbench** that evaluates any resume (`0–100`) using a modular 5-stage pipeline: anti-placeholder sanitization, content-validated sections & chronology, a 180+ skill ontology across 6 CS domains, a line-by-line XYZ bullet grader, and ATS Parser X-Ray — with zero backend, zero Job Description required, and zero external API keys.

---

## The Core Problem

Many students and job applicants get silently filtered out by automated Applicant Tracking Systems (ATS) before a recruiter ever reads their resume — due to narrow technical skill breadth, empty or malformed sections, unquantified/passive bullet points, or incomplete/placeholder contact details.

## Calibrated 5-Pillar Scoring Engine (`src/engine/`)

| Pillar | Weight | What It Evaluates |
|---|---|---|
| 1. Hard Technical Skills & Domain Breadth | **25%** | 180+ canonical CS/SE skills with alias normalization across 6 domains (`Programming Languages`, `Frontend & Web`, `Backend & Distributed Systems`, `Cloud, DevOps & Observability`, `Databases & Caching`, `CS Core, Algorithms & Security`) |
| 2. Content-Validated Sections & Chronology | **20%** | `Education` (5), `Skills` (5), `Projects` (4), `Experience / Achievements / PoR` (3) — requires `>= 25` real chars or `>= 4` words (`NULL`/empty = 0) + Valid Chronological Dates (3 pts) |
| 3. Quantified Impact & Competitive Scale | **25%** | Scales smoothly up to 25 pts for `>= 6` verified metrics (%, `x` multipliers, `ms` latency, `k+` scale, CGPA, contest ranks) |
| 4. Bullet Strength & Ownership Verbs | **15%** | Line-by-line XYZ grading (`Strong XYZ`, `Needs Metrics`, `Weak / Passive`) + ownership verbs (`>= 8`), minus `1.5 pts` per cliché (`worked on`, `team player`, `hardworking`) |
| 5. ATS Parseability, Contact & Hygiene | **15%** | Non-placeholder email (3), phone (3), GitHub/LinkedIn/Codeforces/LeetCode/Portfolio links (4), `>= 4` structured bullets (2.5), `300–850` real words (2.5) |

---

## Diagnostic Workbench Features

- **Live Editor & Score Delta Tracking:** Drag-and-drop `.pdf`/`.txt` upload (`pdfjs-dist`), word/line counter, `Live Auto-Analyze` toggle, and live `+X pts improved` Score Delta Pill.
- **4-Tab Diagnostic Dashboard:**
  1. `Overview & Quick Wins` — High-ROI Action Plan ranked by exact `+pts` unlocked + strengths/bottlenecks.
  2. `Bullet Grader (XYZ)` — Filterable bullets (`All`, `Strong XYZ`, `Needs Metrics`, `Weak / Passive`) with inline XYZ rewrite patterns.
  3. `Skills & Domain Matrix` — 6-domain visual grid with domain strength bars and underrepresented domain alerts.
  4. `ATS Parser X-Ray` — Exact extracted contacts, section verification table, chronological dates, and placeholder alerts.
- **Exportable Audit Report:** One-click `Download Audit Report (.md)` directly from the browser.

---

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run 12 automated unit & calibration tests (node:test)
npm test

# Production build
npm run build

# Regenerate .docx SRS and 6-slide .pptx presentation
node scripts/generateDeliverables.mjs
```

---

## Repository Structure

```
ATS-Resume-Analyser/
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   ├── engine/
│   │   ├── placeholderFilter.js       # Stage 1: Template & dummy token sanitizer
│   │   ├── sectionExtractor.js        # Stage 2: Section segmentation, bullets & date validation
│   │   ├── skillTaxonomy.js           # Stage 3: 180+ skills across 6 domains + alias normalization
│   │   ├── bulletEvaluator.js         # Stage 4: Line-by-line XYZ bullet grader & cliché detector
│   │   └── atsAnalyzer.js             # Stage 5: 5-pillar calibrated orchestrator & Quick Wins
│   ├── parser/pdfParser.js            # Local .pdf / .txt extractor (pdfjs-dist)
│   ├── data/sampleData.js             # Strong, Average Draft, and Dummy NULL presets
│   └── components/
│       ├── InputWorkspace.jsx         # Dropzone, live editor, Live Auto-Analyze & presets
│       ├── ScoreOverview.jsx          # Hero score ring, delta pill, .md export & 5-pillar cards
│       ├── OverviewQuickWinsTab.jsx   # High-ROI Quick Wins & strengths/bottlenecks
│       ├── BulletGraderTab.jsx        # Filterable XYZ bullet cards & rewrite suggestions
│       ├── SkillsMatrixTab.jsx        # 6-domain skill matrix & underrepresented domain alerts
│       ├── ParserXrayTab.jsx          # Extracted contacts, section table, dates & placeholder audit
│       ├── ScoreRing.jsx
│       └── ProgressBar.jsx
├── tests/atsAnalyzer.test.js          # 12 automated node:test unit & calibration assertions
├── docs/
│   ├── SRS_ATS_Resume_Analyser.md
│   └── SRS_ATS_Resume_Analyser.docx
├── presentation/
│   └── ATS_Resume_Analyser_Presentation.pptx
└── scripts/
    └── generateDeliverables.mjs       # Generates .docx SRS + 6-slide .pptx
```

---

## Team Collaborators

| GitHub Handle | Role |
|---|---|
| `ErwinSmith-43` | Team Lead, Architecture & 5-Pillar ATS Scoring Pipeline |
| `sairishi25` | Resume Parser, Section/Date Extractor & Sample Presets |
| `spiritcoffee` | Frontend UI/UX & 4-Tab Diagnostic Workbench |
| `yashwin-g` | SRS Documentation, `node:test` Suite & 6-Slide PPTX |

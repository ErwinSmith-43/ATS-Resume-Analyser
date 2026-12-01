# ATS Resume Analyser

> **B.Tech Software Engineering Group Project**  
> A deterministic, 100% client-side **Standalone ATS Resume Analyser** that evaluates any resume (`0–100`) using a modular 5-stage pipeline: anti-placeholder sanitization, content-validated sections & chronology, a 180+ skill ontology across 6 CS domains, XYZ bullet/verb evaluation, and ATS Parser X-Ray — with zero backend, zero Job Description required, and zero external API keys.

---

## The Core Problem

Many students and job applicants get silently filtered out by automated Applicant Tracking Systems (ATS) before a recruiter ever reads their resume — due to narrow technical skill breadth, empty or malformed sections, unquantified/passive bullet points, or incomplete/placeholder contact details.

---

## Calibrated 5-Pillar Scoring Engine (`src/engine/`)

| Pillar | Weight | What It Evaluates |
|---|---|---|
| 1. Hard Technical Skills & Domain Breadth | **25%** | 180+ canonical CS/SE skills with alias normalization across 6 domains (`Programming Languages`, `Frontend & Web`, `Backend & Distributed Systems`, `Cloud, DevOps & Observability`, `Databases & Caching`, `CS Core, Algorithms & Security`) |
| 2. Content-Validated Sections & Chronology | **20%** | `Education` (5), `Skills` (5), `Projects` (4), `Experience / Achievements / PoR` (3) — requires `>= 25` real chars or `>= 4` words (`NULL`/empty = 0) + Valid Chronological Dates (3 pts) |
| 3. Quantified Impact & Competitive Scale | **25%** | Scales smoothly up to 25 pts for `>= 6` verified metrics (%, `x` multipliers, `ms` latency, `k+` scale, CGPA, contest ranks) |
| 4. Bullet Strength & Ownership Verbs | **15%** | Evaluates XYZ bullet strength and ownership verbs (`>= 8`), minus `1.5 pts` per weak passive cliché (`worked on`, `team player`, `hardworking`) |
| 5. ATS Parseability, Contact & Hygiene | **15%** | Non-placeholder email (3), phone (3), GitHub/LinkedIn/Codeforces/LeetCode/Portfolio links (4), `>= 4` structured bullets (2.5), `300–850` real words (2.5) |

---

## Key Features

- **Resume Input & Editor:** Drag-and-drop `.pdf`/`.txt` parsing (`pdfjs-dist`), word/line/character counters (`w / L / c`), `Copy`, **`Download PDF`** (`jsPDF` client-side export), and calibrated presets (`Strong B.Tech Sample`, `Average Draft`, `Dummy NULL Template`).
- **Manual Version Control (`Saved Versions`):** Save resume snapshots manually with an optional custom name, rename any saved version inline at any time, restore or delete versions, persisted in `localStorage`.
- **Score Overview & `Scoring Index`:** `0–100` Amber score ring, rating badge, score delta pill, clickable 5-pillar breakdown, and a `Scoring Index` modal documenting the exact weights and calibration tiers.
- **2-Tab Diagnostic View:**
  1. `Skills & Domain Matrix` — 6-domain canonical skill grid with domain strength bars and expandable catalog skill suggestions.
  2. `ATS Parser X-Ray` — Extracted contact & profile signals, Section Verification Table, chronological dates, placeholder warnings, and verified quantified metrics.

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
│   │   ├── bulletEvaluator.js         # Stage 4: XYZ bullet evaluator & cliché detector
│   │   └── atsAnalyzer.js             # Stage 5: 5-pillar calibrated orchestrator
│   ├── parser/
│   │   ├── pdfParser.js               # Local .pdf / .txt extractor (pdfjs-dist)
│   │   └── pdfExporter.js             # Local resume text to A4 PDF exporter (jsPDF)
│   ├── data/sampleData.js             # Strong, Average Draft, and Dummy NULL presets
│   └── components/
│       ├── Icons.jsx                  # Inline SVG icon set
│       ├── InputWorkspace.jsx         # Dropzone, live editor, PDF download & presets
│       ├── RevisionHistoryBar.jsx     # Manual Saved Versions with inline renaming
│       ├── RubricModal.jsx            # Scoring Index & calibration modal
│       ├── ScoreOverview.jsx          # Hero score ring, delta pill & 5-pillar cards
│       ├── SkillsMatrixTab.jsx        # 6-domain skill matrix & catalog suggestions
│       ├── ParserXrayTab.jsx          # Extracted contacts, section table, dates & metrics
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

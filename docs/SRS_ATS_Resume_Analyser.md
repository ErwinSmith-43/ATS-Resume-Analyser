# Software Requirements Specification (SRS)
## ATS Resume Analyser — Standalone Diagnostic Workbench
### Version 3.0 | B.Tech Software Engineering Group Project | December 2026

---

## 1. Introduction

### 1.1 Purpose
This document specifies the software requirements for the **ATS Resume Analyser** — a deterministic, 100% client-side web application that audits any candidate's resume on its own merits and provides a transparent ATS Readiness Score (`0–100`) along with line-by-line bullet diagnostics without requiring a Job Description or external AI APIs.

### 1.2 Single-Problem Scope
**Core Problem:** Many B.Tech students and job applicants get silently filtered out by automated Applicant Tracking Systems (ATS) before a human recruiter sees their resume due to narrow technical skill breadth, empty or poorly structured sections, unquantified/passive bullet points, or missing/placeholder contact metadata.

This project strictly solves **standalone ATS resume scoring and diagnostic auditing**. Side features such as cover letter generators, AI chatbots, job boards, JD comparison forms, and login walls are explicitly excluded.

### 1.3 Intended Audience
- B.Tech Computer Science and engineering students preparing resumes for campus placements and internships.
- Peer reviewers and placement coordinators checking section completeness, chronological validity, and bullet impact.

---

## 2. Overall Description

### 2.1 Product Architecture & Privacy
The application executes entirely inside the user's browser using React 18, Vite 5, Tailwind CSS 3, `pdfjs-dist` for local `.pdf`/`.txt` text extraction, and a modular 5-stage deterministic JavaScript scoring pipeline (`src/engine/`). Zero resume content leaves the browser.

### 2.2 User Classes
| User Class | Description |
|---|---|
| Primary User | B.Tech / fresh graduate student auditing and iterating on their resume before placements |
| Secondary User | Peer reviewer or placement mentor inspecting ATS parseability and bullet quality |

### 2.3 Assumptions & Constraints
- Modern web browser (Chrome 100+, Firefox 100+, Edge 100+).
- Uploaded PDFs contain selectable text (not flat scanned images).
- Deterministic execution: identical inputs always produce identical scores (`0–100`).
- Zero backend server, database, or paid LLM API dependencies.

---

## 3. Functional Requirements (`FR-1` to `FR-5`)

### FR-1: Local Upload, Live Editor & Score Delta Tracking
**Priority:** High  
The system shall accept `.pdf` and `.txt` uploads via drag-and-drop or file picker (`pdfjs-dist`), display real-time word and line counts, support a `Live Auto-Analyze` toggle for instant re-scoring during edits, and show a **Score Delta Pill** (`+X pts improved` / `-X pts`) comparing the current score to the previous evaluation.

### FR-2: Deep Placeholder & Template Sanitization (`placeholderFilter.js`)
**Priority:** High  
Before scoring, the system shall detect and strip dummy template markers (`your name`, `123 your street`, `your city`, `st 12345`, `(123) 456-7890`, `no_reply@example.com`, `school name`, `company name`, `month 20xx`, `null`, `n/a`, `tbd`, `lorem ipsum`, `xxx`) so placeholder templates cannot earn false points.

### FR-3: Modular 5-Pillar Calibrated Scoring Engine (`atsAnalyzer.js`)
**Priority:** High  
The system shall compute a transparent `0–100` ATS Readiness Score across 5 weighted pillars:

| Pillar | Weight | Evaluation Criteria |
|---|---|---|
| 1. Hard Technical Skills & Domain Breadth | 25% | 180+ canonical skills with alias normalization across 6 CS domains (`Programming Languages`, `Frontend & Web`, `Backend & Distributed Systems`, `Cloud, DevOps & Observability`, `Databases & Caching`, `CS Core, Algorithms & Security`); up to 18 pts volume (`16+` skills) + 7 pts breadth (`4+` domains) |
| 2. Content-Validated Sections & Chronology | 20% | `Education` (5), `Skills` (5), `Projects` (4), `Experience / Achievements / PoR` (3) — credited **only** with `>= 25` real chars or `>= 4` real words (`NULL`/empty = 0 pts) + Valid Chronological Dates (`3` pts, ignoring `Month 2025`) |
| 3. Quantified Impact & Competitive Scale | 25% | Scales smoothly up to 25 pts for `>= 6` verified metrics (%, `x` multipliers, `ms` latency, `k+` scale, CGPA, contest ranks) |
| 4. Bullet Strength & Ownership Verbs | 15% | Evaluates XYZ bullet quality (`Strong XYZ`, `Needs Metrics`, `Weak / Passive`) and distinct ownership verbs (`>= 8` verbs = full verb credit), minus `1.5 pts` per weak passive phrase/cliché (`worked on`, `team player`, `hardworking`, etc.) |
| 5. ATS Parseability, Contact & Hygiene | 15% | Non-placeholder email (3), non-placeholder phone (3), GitHub/LinkedIn/CP/Portfolio links (4), structured bullets `>= 4` (2.5), optimal 1-page length `300–850` real words (2.5) |

### FR-4: 4-Tab Diagnostic Results Workbench & Report Export
**Priority:** High  
The system shall display a Hero Summary Card (Amber score ring, rating badge, score delta, processing latency, `Download Audit Report (.md)`) and 4 diagnostic tabs:
1. **Overview & Quick Wins:** Top 4 High-ROI fixes sorted by exact potential point gain + verified strengths and bottlenecks.
2. **Bullet Grader (XYZ):** Filterable bullet list (`All`, `Strong XYZ`, `Needs Metrics`, `Weak / Passive`) with action verb, metric, tech stack badges, and expandable XYZ rewrite patterns.
3. **Skills & Domain Matrix:** 6-domain grid with strength progress bars, canonical skill pills, and underrepresented domain alerts.
4. **ATS Parser X-Ray:** Exact extracted contact fields, section verification table, chronological dates, placeholder warnings, and word/bullet hygiene checks.

### FR-5: Calibrated Sample Presets
**Priority:** Medium  
The system shall provide one-click preset buttons (`Load Strong B.Tech Sample` -> `85–96`, `Load Average Draft` -> `48–62`, `Load Dummy NULL Template` -> `8–18`, and `Clear`).

---

## 4. Non-Functional Requirements
- **NFR-1 Performance:** Synchronous scoring completes in `< 100 ms` locally in the browser.
- **NFR-2 Privacy:** 100% client-side processing; zero external API or network uploads.
- **NFR-3 Determinism & Anti-Gaming:** Identical inputs yield identical scores; empty/`NULL` sections and dummy contacts earn `0` points.
- **NFR-4 Visual Design:** Consistent warm **"AMBER / INTERFACE"** palette (`Ivory #F7F5F0`, `Surface #FFFFFF`, `Border #E5DFD5`, `Amber #C64D12`, `Apricot #F39F58`, `Ink #242220`, `Sage #2E6F40`).

---

## 5. System Architecture & 5-Stage Engine Pipeline

```
src/
├── engine/
│   ├── placeholderFilter.js   # Stage 1: Template & dummy token sanitizer
│   ├── sectionExtractor.js    # Stage 2: Section segmentation, bullet & date extraction
│   ├── skillTaxonomy.js       # Stage 3: 180+ skills across 6 domains + alias normalization
│   ├── bulletEvaluator.js     # Stage 4: Line-by-line XYZ bullet grader & cliché detector
│   └── atsAnalyzer.js         # Stage 5: 5-pillar calibrated orchestrator & Quick Wins
├── parser/pdfParser.js        # Local .pdf / .txt extractor (pdfjs-dist)
├── data/sampleData.js         # Strong, Average Draft, and Dummy NULL presets
└── components/
    ├── InputWorkspace.jsx     # Dropzone, live editor, Live Auto-Analyze toggle & presets
    ├── ScoreOverview.jsx      # Hero score ring, delta pill, .md export & 5-pillar cards
    ├── OverviewQuickWinsTab.jsx
    ├── BulletGraderTab.jsx
    ├── SkillsMatrixTab.jsx
    └── ParserXrayTab.jsx
```

---

## 6. Calibrated Verification & Test Cases (`tests/atsAnalyzer.test.js`)

| Test ID | Scenario | Expected Result |
|---|---|---|
| TC-01 | Dummy `NULL` template with placeholder contacts | Score `< 20` (`8–18`), `"Incomplete / Placeholder Resume"` |
| TC-02 | All-`NULL` dummy sections (`SKILLS: NULL`, `PROJECTS: N/A`) | `0 / 20` section points, score `< 15` |
| TC-03 | Average unquantified student draft | Score in `48–62`, `"Moderate — Needs Quantified Impact"` |
| TC-04 | Strong B.Tech resume (`18+` skills, metrics, dates, links) | Score in `85–96`, `"Strong ATS-Ready Resume"` |
| TC-05 | Skill aliases (`nodejs`/`Node.js`, `postgres`/`PostgreSQL`, `cpp`/`C++`) | Normalized to 1 canonical skill each without double-counting |
| TC-06 | Lowercase prose (`"go"` in sentence) | Does not false-trigger `Go` language |
| TC-07 | XYZ bullet classification | Accurately labels `Strong XYZ`, `Needs Metrics`, and `Weak / Passive` |
| TC-08 | Weak passive clichés (`worked on`, `team player`, `hardworking`) | Deducts `1.5 pts` per phrase, floored at `0` |
| TC-09 | Placeholder date `Month 2025` vs `Aug 2024 - May 2028` | Rejects `Month 2025`; validates real chronological ranges |
| TC-10 | Anti-empty section boundary (`>= 25` chars or `>= 4` words) | Empty/`NULL` sections marked `empty` (`0` pts) |
| TC-11 | Contact hygiene check | Rejects `@example.com` and `(123) 456-7890`; accepts valid contacts/links |
| TC-12 | Empty input & repeated runs | Throws on blank input; repeated runs return identical scores |

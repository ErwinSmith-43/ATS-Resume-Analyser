// =========================================================
// sampleData.js – Calibrated Resume Presets (Standalone ATS)
// Author: sairishi25
//
// Three calibrated presets for testing and live demo:
//   1. STRONG_SAMPLE_RESUME  -> Strong B.Tech Engineering Resume (85–96)
//   2. BASIC_DRAFT_RESUME    -> Average Student Draft (48–62)
//   3. DUMMY_TEMPLATE_RESUME -> Blank / NULL Dummy Template (8–18)
// =========================================================

export const STRONG_SAMPLE_RESUME = `Rohan Deshmukh
rohan.deshmukh@vitstudent.ac.in | +91 98204 51290 | github.com/rohandeshmukh | linkedin.com/in/rohandeshmukh | rohandev.dev

EDUCATION
B.Tech in Computer Science and Engineering — Vellore Institute of Technology, Vellore (Aug 2022 – May 2026)
CGPA: 8.84 / 10 | Coursework: Data Structures, Algorithms, Operating Systems, DBMS, Computer Networks, System Design

TECHNICAL SKILLS
Languages:          C++, Go, Python, TypeScript, JavaScript, SQL
Frontend & Web:     React, Next.js, HTML5, CSS3, Tailwind CSS, WebSockets
Backend & Systems:  Node.js, Express, Go-Gin, REST API, gRPC, Kafka, Microservices, Distributed Systems
Cloud & DevOps:     Docker, Kubernetes, AWS, Linux, Git, GitHub Actions, CI/CD, MinIO, OpenTelemetry, Nginx
Databases & Cache:  PostgreSQL, NeonDB, MongoDB, Redis, GORM, Prisma
CS Core & Security: Data Structures, Algorithms, OOP, System Design, Cryptography, E2EE, JWT

EXPERIENCE
Software Engineering Intern — FinEdge Systems, Bengaluru (May 2025 – Jul 2025)
- Built a resilient settlement worker pipeline using Go, Kafka, and PostgreSQL, sustaining 12k+ transactions per minute with automated dead-letter recovery.
- Tuned slow relational SQL joins using composite indexes and Redis read-through caching, cutting p95 API latency by 42% across merchant payment routes.
- Containerized backend microservice deployments via Docker and GitHub Actions CI/CD, eliminating manual release steps across staging and production clusters.
- Instrumented OpenTelemetry tracing spans across internal payment gateways for rapid root-cause incident triage.

PROJECTS
SecureVault — Zero-Knowledge End-to-End Encrypted Cloud Drive | Next.js, Go-Gin, MinIO, PostgreSQL, Docker
- Built client-side AES-GCM vault encryption and short-lived JWT token rotation flows so plaintext user documents never touch backend storage buckets.
- Engineered chunked multipart file transfers over gRPC and MinIO object storage, handling concurrent team uploads with automatic retry logic.
- Implemented role-based workspace permissions, signed download links, and schema migrations via GORM across PostgreSQL tables.

CollabRTC — Peer-to-Peer Code & Video Workspace | React, TypeScript, WebRTC, WebSockets, Redis
- Designed a low-latency WebSockets signaling service backed by Redis pub/sub synchronization supporting 400+ active rooms concurrently.
- Developed shared document state merging in TypeScript and deployed the containerized cluster behind Nginx load balancing on AWS virtual machines.

ACHIEVEMENTS & POSITIONS OF RESPONSIBILITY
- Achieved Global Rank #412 in Codeforces Round 946 (Max Rating 1785); solved 550+ algorithmic problems across competitive programming platforms.
- Secured 1st place out of 140+ teams at National FinTech Hackathon 2025 for building an offline UPI reconciliation prototype in 36 hours.
- Hosted weekly systems engineering workshops as Technical Lead at ACM Student Chapter for university peers.
`

export const BASIC_DRAFT_RESUME = `Ananya Sharma
ananya.sharma@gmail.com | +91 91234 56789

EDUCATION
B.Tech in Computer Science and Engineering
ABC Institute of Technology, Pune (2022 – 2026)
Relevant Study: Computer Programming, Web Technologies, Relational Databases, Software Engineering

TECHNICAL SKILLS
Languages: C++, Python, JavaScript, SQL
Web & Tools: HTML5, CSS3, React, Git
Databases: MySQL

PROJECTS
Student Attendance Management Portal
- Built a web application to mark and view daily student attendance records filtered by semester, subject, and section.
- Worked on student and faculty login pages and stored classroom attendance tables in a MySQL database using structured queries.
- Designed CSV export buttons so course instructors can download monthly attendance summaries for internal review.

Personal Expense Tracker
- Developed a clean browser dashboard where students can log daily expenses under food, travel, textbooks, and utilities.
- Implemented summary cards in React to display monthly category totals and saved entries locally in browser storage.

OBJECTIVE
Motivated computer science undergraduate seeking a software engineering internship to apply foundational programming skills, practice clean code habits, and learn modern team development workflows.
`

export const DUMMY_TEMPLATE_RESUME = `Your Name
123 Your Street
Your City, ST 12345
(123) 456-7890
no_reply@example.com

EDUCATION
School Name — Bachelor of Technology in Computer Science, Month 2025

SKILLS
NULL, C++

EXPERIENCE
NULL

PROJECTS
N/A
`

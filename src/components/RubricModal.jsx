import React from 'react'
import { CloseIcon } from './Icons.jsx'

/**
 * RubricModal – Transparent breakdown of the 5-pillar deterministic formula,
 * XYZ bullet rubric, and calibrated score tiers.
 */
export default function RubricModal({ open, onClose }) {
  if (!open) return null

  const pillars = [
    { name: '1. Hard Technical Skills & Domain Breadth', weight: '25 pts', detail: '18 pts for up to 16+ canonical skills (alias-normalized) + 7 pts for spanning 4+ of 6 CS domains.' },
    { name: '2. Content-Validated Sections & Chronology', weight: '20 pts', detail: 'Education (5), Skills (5), Projects (4), Experience/Achievements/PoR (3) with >=25 real chars + Valid Dates (3).' },
    { name: '3. Quantified Impact & Competitive Scale', weight: '25 pts', detail: 'Scales linearly up to 25 pts for >=6 distinct metrics (%, multipliers, ms latency, k+ scale, CGPA, contest ranks).' },
    { name: '4. Bullet Strength & Ownership Verbs', weight: '15 pts', detail: '6 pts for >=8 ownership action verbs + 9 pts for Strong XYZ bullet ratio, minus 1.5 pts per passive cliché.' },
    { name: '5. ATS Parseability, Contact & Hygiene', weight: '15 pts', detail: 'Real email (3), real phone (3), GitHub/LinkedIn/CP links (4), >=4 structured bullets (2.5), 300–850 words (2.5).' },
  ]

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="card max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <h2 className="text-lg font-bold text-ink">Scoring Index &amp; Calibration</h2>
            <p className="text-xs text-ink-muted mt-0.5">
              100% deterministic client-side formula — identical inputs always produce identical scores.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg border border-border text-ink-muted hover:text-ink hover:bg-card cursor-pointer"
            aria-label="Close rubric"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* 5 Pillars */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            5-Pillar Weighting (Total = 100 pts)
          </h3>
          {pillars.map((p) => (
            <div key={p.name} className="bg-card border border-border rounded-xl p-3.5">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-sm font-semibold text-ink">{p.name}</span>
                <span className="text-xs font-mono font-semibold bg-apricot-soft text-amber border border-apricot px-2.5 py-0.5 rounded-full shrink-0">
                  {p.weight}
                </span>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">{p.detail}</p>
            </div>
          ))}
        </div>

        {/* XYZ Formula */}
        <div className="bg-apricot-soft border border-apricot rounded-xl p-4 space-y-1.5">
          <h3 className="text-xs font-bold uppercase tracking-wide text-amber">
            XYZ Engineering Bullet Rubric
          </h3>
          <p className="text-xs text-ink leading-relaxed font-mono">
            [Ownership Action Verb] + [Technical Implementation / Stack] + [Quantified Outcome (%, ms, k+, Rank)]
          </p>
          <p className="text-xs text-ink-muted">
            Bullets with verb + metric earn <strong>Strong XYZ</strong>; verb/tech without numbers are flagged <strong>Needs Metrics</strong>; clichés (e.g., &ldquo;worked on&rdquo;, &ldquo;team player&rdquo;) are marked <strong>Weak / Passive</strong>.
          </p>
        </div>

        {/* Calibration Tiers */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-red-50 border border-red-200 rounded-xl p-3">
            <p className="font-mono font-bold text-red-700">8 – 18 / 100</p>
            <p className="font-semibold text-ink mt-0.5">Dummy / NULL Template</p>
            <p className="text-ink-muted mt-1">Placeholders &amp; NULL markers are stripped before scoring.</p>
          </div>
          <div className="bg-apricot-soft border border-apricot rounded-xl p-3">
            <p className="font-mono font-bold text-amber">48 – 62 / 100</p>
            <p className="font-semibold text-ink mt-0.5">Average Student Draft</p>
            <p className="text-ink-muted mt-1">Valid sections &amp; basic skills, missing metrics and dev links.</p>
          </div>
          <div className="bg-sage-soft border border-sage-border rounded-xl p-3">
            <p className="font-mono font-bold text-sage">85 – 96 / 100</p>
            <p className="font-semibold text-ink mt-0.5">Strong ATS-Ready</p>
            <p className="text-ink-muted mt-1">Multi-domain stack, Strong XYZ bullets, dates &amp; verified contacts.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

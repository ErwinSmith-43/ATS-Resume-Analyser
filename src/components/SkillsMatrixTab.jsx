import React, { useState } from 'react'
import { SKILL_DOMAINS, TOTAL_CATALOG_SKILLS } from '../engine/atsAnalyzer.js'

/**
 * SkillsMatrixTab – Tab 3: 6-Domain Skills & Domain Matrix
 * Displays detected canonical skills across 6 CS domains with strength bars
 * and expandable catalog skill suggestions.
 */
export default function SkillsMatrixTab({ result }) {
  const { skills, breakdown } = result
  const [showCatalogMap, setShowCatalogMap] = useState({})
  const domains = Object.values(SKILL_DOMAINS)

  const toggleCatalog = (key) => {
    setShowCatalogMap((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className="space-y-5">
      {/* Top Matrix Summary */}
      <div className="card p-5 flex flex-wrap items-center gap-6 num-tabular">
        <div>
          <p className="text-2xl font-bold font-mono text-amber">{skills.totalDetected}</p>
          <p className="text-xs text-ink-muted">Skills Detected ({TOTAL_CATALOG_SKILLS} catalog)</p>
        </div>
        <div className="h-8 w-px bg-border" />
        <div>
          <p className="text-2xl font-bold font-mono text-ink">{skills.activeDomains} / 6</p>
          <p className="text-xs text-ink-muted">Active CS Domains</p>
        </div>
        <div className="h-8 w-px bg-border" />
        <div>
          <p className="text-2xl font-bold font-mono text-sage">
            {breakdown.skills.score} <span className="text-sm font-normal text-ink-muted">/ {breakdown.skills.maxScore}</span>
          </p>
          <p className="text-xs text-ink-muted">Skills Score</p>
        </div>
      </div>

      {/* 6-Domain Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {domains.map((dom) => {
          const detected = skills.byDomain[dom.key] || []
          const detectedSet = new Set(detected)
          const missingCatalog = dom.skills.map((s) => s.name).filter((n) => !detectedSet.has(n))
          const isEmpty = detected.length === 0
          const isWeak  = detected.length > 0 && detected.length < 2
          const strengthPct = Math.min((detected.length / 6) * 100, 100)
          const showCatalog = Boolean(showCatalogMap[dom.key])

          return (
            <div
              key={dom.key}
              className={`card p-5 border-l-4 space-y-3 ${
                isEmpty ? 'border-apricot' : isWeak ? 'border-amber' : 'border-sage'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-ink">{dom.label}</h3>
                <span className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
                  isEmpty
                    ? 'bg-apricot-soft text-amber border-apricot'
                    : 'bg-sage-soft text-sage border-sage-border'
                }`}>
                  {detected.length} detected
                </span>
              </div>

              <div className="progress-bar-track">
                <div
                  className={`progress-bar-fill ${isEmpty ? 'bg-border' : isWeak ? 'bg-apricot' : 'bg-sage'}`}
                  style={{ width: `${strengthPct}%` }}
                />
              </div>

              {isEmpty ? (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-amber">No skills detected in this domain</p>
                  <p className="text-xs text-ink-muted leading-relaxed">{dom.hint}</p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {detected.map((skill) => (
                    <span key={skill} className="skill-pill-sage font-mono">{skill}</span>
                  ))}
                </div>
              )}

              {/* Catalog Suggestion Toggle */}
              <div className="pt-1 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => toggleCatalog(dom.key)}
                  className="text-[11px] font-semibold text-ink-muted hover:text-amber cursor-pointer"
                >
                  {showCatalog
                    ? `Hide catalog suggestions (${missingCatalog.length})`
                    : `Show catalog suggestions (${missingCatalog.length} more)`}
                </button>

                {showCatalog && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {missingCatalog.slice(0, 14).map((name) => (
                      <span
                        key={name}
                        className="text-[11px] font-mono bg-card text-ink-muted border border-border px-2 py-0.5 rounded-full"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

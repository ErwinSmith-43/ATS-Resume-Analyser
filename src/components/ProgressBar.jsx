import React from 'react'

/**
 * ProgressBar – labelled progress bar for each scoring category.
 * @param {string} label
 * @param {number} score   - actual score
 * @param {number} max     - max possible score for this category
 * @param {string} color   - Tailwind bg class (e.g. 'bg-amber')
 */
export default function ProgressBar({ label, score, max, color = 'bg-amber' }) {
  const pct = max > 0 ? Math.min((score / max) * 100, 100) : 0

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-ink font-medium">{label}</span>
        <span className="text-sm font-semibold text-ink">
          {score.toFixed(1)}<span className="text-ink-muted font-normal text-xs"> / {max}</span>
        </span>
      </div>
      <div className="progress-bar-track">
        <div
          className={`progress-bar-fill ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

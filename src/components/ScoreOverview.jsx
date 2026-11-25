import React from 'react'
import ScoreRing from './ScoreRing.jsx'
import ProgressBar from './ProgressBar.jsx'

const PILLAR_TO_TAB = {
  skills:   'skills',
  sections: 'xray',
  impact:   'xray',
  bullets:  'xray',
  hygiene:  'xray',
}

/**
 * ScoreOverview – Top Hero Summary Card + 5-Pillar Score Cards.
 */
export default function ScoreOverview({ result, previousScore, onSelectTab }) {
  const {
    totalScore,
    ratingLabel,
    processingMs,
    breakdown,
    wordCount,
    bulletCounts,
    skills,
    placeholderHits,
  } = result

  const badgeStyle =
    totalScore >= 85 ? 'bg-sage-soft text-sage border-sage-border' :
    totalScore >= 65 ? 'bg-apricot-soft text-amber border-apricot' :
    totalScore >= 35 ? 'bg-apricot-soft text-amber border-apricot' :
    'bg-red-50 text-red-700 border-red-200'

  const delta = previousScore !== null && previousScore !== undefined
    ? Math.round((totalScore - previousScore) * 10) / 10
    : null

  const barColors = ['bg-amber', 'bg-apricot', 'bg-sage', 'bg-amber', 'bg-ink-muted']
  const breakdownEntries = Object.values(breakdown)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Hero Score Ring + Delta */}
      <div className="card p-5 sm:p-6 lg:col-span-5 flex flex-col items-center justify-between text-center">
        {delta !== null && (
          <div className="w-full flex items-center justify-end text-xs mb-2 num-tabular">
            <span
              className={`font-mono font-semibold px-2.5 py-1 rounded-full border ${
                delta > 0
                  ? 'bg-sage-soft text-sage border-sage-border'
                  : delta < 0
                  ? 'bg-apricot-soft text-amber border-apricot'
                  : 'bg-card text-ink-muted border-border'
              }`}
            >
              {delta > 0 ? `+${delta} pts` : delta < 0 ? `${delta} pts` : '0 pts'}
            </span>
          </div>
        )}

        <ScoreRing score={totalScore} size={148} />

        <div className="mt-3 flex flex-col items-center">
          <span className={`text-xs font-semibold border px-3.5 py-1 rounded-full ${badgeStyle}`}>
            {ratingLabel}
          </span>
        </div>

        {placeholderHits.length > 0 && (
          <p className="mt-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 w-full">
            Filtered {placeholderHits.length} placeholder{placeholderHits.length > 1 ? 's' : ''}
          </p>
        )}

        <div className="mt-4 w-full grid grid-cols-3 gap-2 num-tabular">
          <Stat label="Words" value={wordCount} />
          <Stat label="Skills" value={skills.totalDetected} />
          <Stat label="Strong XYZ" value={`${bulletCounts.strong}/${bulletCounts.total}`} />
        </div>
      </div>

      {/* Right: 5-Pillar Breakdown */}
      <div className="card p-5 sm:p-6 lg:col-span-7 flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-ink uppercase tracking-wide mb-3.5">
            5-Pillar Score Breakdown
          </h3>

          <div className="space-y-3">
            {breakdownEntries.map((pillar, i) => {
              const targetTab = PILLAR_TO_TAB[pillar.key]
              return (
                <button
                  key={pillar.key}
                  type="button"
                  onClick={() => onSelectTab && targetTab && onSelectTab(targetTab)}
                  className="w-full text-left bg-card border border-border rounded-xl px-4 pt-2.5 pb-0.5 hover:border-apricot transition-colors cursor-pointer num-tabular"
                >
                  <ProgressBar
                    label={`${pillar.label} (${pillar.weight})`}
                    score={pillar.score}
                    max={pillar.maxScore}
                    color={barColors[i] || 'bg-amber'}
                  />
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="bg-card border border-border rounded-xl py-2 px-2">
      <p className="text-base font-bold text-ink font-mono">{value}</p>
      <p className="text-[11px] text-ink-muted">{label}</p>
    </div>
  )
}

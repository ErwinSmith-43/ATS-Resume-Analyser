import React from 'react'
import { CheckIcon } from './Icons.jsx'

/**
 * ParserXrayTab – Tab 2: ATS Parser X-Ray
 * Shows extracted Contact Fields, Section Verification Table,
 * Extracted Chronological Dates, and Verified Quantified Metrics.
 */
export default function ParserXrayTab({ result }) {
  const { sections, chronology, hygiene, placeholderHits, impact } = result
  const sectionList = Object.values(sections)

  return (
    <div className="space-y-5">
      {/* Placeholder Sanitization Alert */}
      {placeholderHits.length > 0 && (
        <div className="card p-5 bg-red-50 border-red-200">
          <h3 className="text-sm font-bold text-red-700 mb-2">
            Placeholder Tokens Stripped ({placeholderHits.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {placeholderHits.map((token) => (
              <span key={token} className="text-xs font-mono bg-white text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full">
                {token}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Parsed Contact Fields */}
      <div className="card p-5">
        <h3 className="text-sm font-bold text-ink uppercase tracking-wide mb-3">
          Extracted Contact &amp; Profile Signals
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <XrayField
            label="Email Address"
            ok={hygiene.emailOk}
            value={hygiene.emailOk ? hygiene.emailValue : 'None / @example.com rejected'}
          />
          <XrayField
            label="Phone Number"
            ok={hygiene.phoneOk}
            value={hygiene.phoneOk ? hygiene.phoneValue : 'None / dummy pattern rejected'}
          />
          <XrayField
            label="Developer / CP Profiles"
            ok={hygiene.linksOk}
            value={hygiene.linksFound.length > 0 ? hygiene.linksFound.join(', ') : 'No GitHub / LinkedIn / CP link'}
          />
          <XrayField
            label="Word & Bullet Hygiene"
            ok={hygiene.wordCountOk && hygiene.bulletsOk}
            value={`${hygiene.wordCount} real words • ${hygiene.bulletCount} bullets`}
          />
        </div>
      </div>

      {/* Section Verification Table */}
      <div className="card p-5 overflow-x-auto">
        <h3 className="text-sm font-bold text-ink uppercase tracking-wide mb-3">
          Section Verification Table
        </h3>

        <table className="w-full text-left border-collapse text-xs sm:text-sm num-tabular">
          <thead>
            <tr className="border-b border-border text-ink-muted text-xs uppercase">
              <th className="py-2.5 pr-4">Section</th>
              <th className="py-2.5 pr-4">Parser Status</th>
              <th className="py-2.5 pr-4">Real Words</th>
              <th className="py-2.5 pr-4">Real Chars</th>
              <th className="py-2.5 text-right">Points</th>
            </tr>
          </thead>
          <tbody>
            {sectionList.map((sec) => {
              const badgeCls =
                sec.status === 'verified'
                  ? 'bg-sage-soft text-sage border-sage-border'
                  : sec.status === 'empty'
                  ? 'bg-apricot-soft text-amber border-apricot'
                  : 'bg-card text-ink-muted border-border'

              const isExpBucket = ['experience', 'achievements', 'por'].includes(sec.key)
              const ptsDisplay = isExpBucket
                ? (sec.status === 'verified' ? (sec.wordCount >= 20 ? 'Strong' : 'Good') : '—')
                : `${sec.score} / ${sec.maxScore}`

              return (
                <tr key={sec.key} className="border-b border-border last:border-0">
                  <td className="py-3 pr-4 font-semibold text-ink">{sec.label}</td>
                  <td className="py-3 pr-4">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${badgeCls}`}>
                      {sec.statusText}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-ink-muted">{sec.wordCount}</td>
                  <td className="py-3 pr-4 font-mono text-ink-muted">{sec.charCount}</td>
                  <td className="py-3 text-right font-mono font-semibold text-ink">{ptsDisplay}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Chronological Dates & Detected Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">Extracted Chronological Dates</h3>
            <span className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full border ${
              chronology.hasValidDates
                ? 'bg-sage-soft text-sage border-sage-border'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}>
              {chronology.hasValidDates ? '3 / 3 pts' : '0 / 3 pts'}
            </span>
          </div>
          {chronology.dates.length === 0 ? (
            <p className="text-xs text-ink-muted italic">
              No valid chronological date ranges found (placeholder dates like &ldquo;Month 2025&rdquo; are ignored).
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {chronology.dates.map((d) => (
                <span key={d} className="skill-pill-sage font-mono">{d}</span>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">Verified Quantified Metrics ({impact.metricCount})</h3>
            <span className="text-xs font-mono font-semibold text-amber">
              {result.breakdown.impact.score} / 25 pts
            </span>
          </div>
          {impact.metrics.length === 0 ? (
            <p className="text-xs text-ink-muted italic">
              No quantified numbers, percentages, latency metrics, CGPA, or ranks detected.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {impact.metrics.map((m) => (
                <span key={m} className="skill-pill-sage font-mono">{m}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function XrayField({ label, ok, value }) {
  return (
    <div className={`rounded-xl border p-3.5 ${ok ? 'bg-sage-soft border-sage-border' : 'bg-red-50 border-red-200'}`}>
      <p className={`font-semibold flex items-center gap-1.5 ${ok ? 'text-sage' : 'text-red-700'}`}>
        {ok ? <CheckIcon className="w-3.5 h-3.5 shrink-0" /> : <span className="font-mono font-bold">x</span>}
        {label}
      </p>
      <p className="text-ink-muted font-mono text-[11px] mt-1 break-all">{value}</p>
    </div>
  )
}

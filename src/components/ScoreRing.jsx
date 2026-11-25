import React from 'react'

/**
 * ScoreRing – circular SVG score indicator.
 * @param {number} score   - 0 to 100
 * @param {number} size    - diameter in px (default 148)
 */
export default function ScoreRing({ score, size = 148 }) {
  const radius      = (size - 16) / 2
  const circumf     = 2 * Math.PI * radius
  const filled      = circumf * (Math.min(Math.max(score, 0), 100) / 100)
  const dash        = `${filled} ${circumf}`

  const strokeColor = score < 35 ? '#dc2626' : score < 65 ? '#F39F58' : '#C64D12'

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[-90deg]">
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none" stroke="#E5DFD5" strokeWidth={10}
      />
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none"
        stroke={strokeColor}
        strokeWidth={10}
        strokeDasharray={dash}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 0.7s ease' }}
      />
      <text
        x="50%" y="50%"
        textAnchor="middle" dominantBaseline="central"
        fontSize={size > 120 ? 30 : 22}
        fontWeight="700"
        fill="#242220"
        style={{ transform: `rotate(90deg)`, transformOrigin: '50% 50%' }}
      >
        {score}
      </text>
    </svg>
  )
}

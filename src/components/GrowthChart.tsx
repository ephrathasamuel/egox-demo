import type { MonitoringEntry } from '../data/types'
import { formatDate } from './ui'

// Tiny dependency free line chart of recorded height over time.
export default function GrowthChart({ history }: { history: MonitoringEntry[] }) {
  // sorted here, so the line never zigzags whatever order the history arrives in
  const points = history
    .filter((h): h is MonitoringEntry & { heightCm: number } => h.heightCm != null)
    .sort((a, b) => a.date.localeCompare(b.date))
  if (points.length < 2) {
    return <p className="mt-2 text-sm text-slate-600">At least two height measurements are needed to draw growth.</p>
  }

  const W = 600
  const H = 180
  const pad = { l: 44, r: 16, t: 16, b: 30 }
  const times = points.map((p) => new Date(p.date).getTime())
  const t0 = Math.min(...times)
  const t1 = Math.max(...times)
  // at least 1 cm of scale, so a chart of all zero heights still draws
  const maxH = Math.max(1, ...points.map((p) => p.heightCm)) * 1.15
  const x = (t: number) => pad.l + ((t - t0) / (t1 - t0 || 1)) * (W - pad.l - pad.r)
  const y = (h: number) => H - pad.b - (h / maxH) * (H - pad.t - pad.b)
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(times[i]).toFixed(1)},${y(p.heightCm).toFixed(1)}`).join(' ')
  const first = points[0]
  const last = points[points.length - 1]

  return (
    <figure className="mt-3 rounded-2xl border border-slate-200 p-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Height grew from ${first.heightCm} cm to ${last.heightCm} cm between ${formatDate(first.date)} and ${formatDate(last.date)}`}>
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={pad.l} x2={W - pad.r} y1={y(maxH * f)} y2={y(maxH * f)} stroke="#e2e8f0" />
            <text x={pad.l - 6} y={y(maxH * f) + 4} textAnchor="end" fontSize="11" fill="#64748b">
              {Math.round(maxH * f)}
            </text>
          </g>
        ))}
        <path d={path} fill="none" stroke="#3e5b3a" strokeWidth="3" strokeLinejoin="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={x(times[i])} cy={y(p.heightCm)} r="5" fill={p.health === 'Needs care' ? '#b0862a' : '#3e5b3a'} stroke="#fff" strokeWidth="2" />
            <text x={x(times[i])} y={H - 10} textAnchor="middle" fontSize="11" fill="#64748b">
              {new Date(p.date).toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="px-1 text-xs text-slate-500">
        Height in cm. Amber points mark checks where the tree needed care.
      </figcaption>
    </figure>
  )
}

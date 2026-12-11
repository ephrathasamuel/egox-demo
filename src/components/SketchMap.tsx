import { Link } from 'react-router-dom'
import type { Project } from '../data/types'
import { CATEGORY_COLORS } from './ui'

// Rough outline of Ethiopia in [lng, lat], simplified by hand for a sketch map.
const OUTLINE: [number, number][] = [
  [36.44, 14.42], [37.9, 14.9], [38.5, 14.42], [39.2, 14.55], [40.1, 14.45], [40.9, 14.1], [41.7, 13.3], [42.4, 12.47],
  [41.8, 11.6], [42.7, 11.05], [43.0, 10.9], [42.85, 10.25], [43.3, 9.5], [44.0, 9.0], [45.6, 8.45], [47.95, 7.99],
  [46.0, 6.0], [45.0, 4.95], [43.6, 4.6], [42.0, 4.0], [41.0, 3.95], [40.0, 3.55], [38.9, 3.5], [38.1, 3.6],
  [36.9, 4.45], [35.9, 4.62], [35.3, 5.5], [34.7, 6.6], [33.95, 7.0], [33.0, 7.9], [33.2, 8.4], [34.1, 8.6],
  [34.1, 9.5], [34.3, 10.6], [34.8, 10.8], [35.1, 11.7], [35.6, 12.6], [36.1, 12.7], [36.5, 13.5],
]
const proj = (lng: number, lat: number): [number, number] => [(lng - 32.8) * 26, (15.2 - lat) * 26]

export default function SketchMap({ projects, hover, onHover, note = 'Sketch, not to scale. Hover a dot or a name.' }: { projects: Project[]; hover: string | null; onHover: (id: string | null) => void; note?: string }) {
  const d = 'M' + OUTLINE.map(([lng, lat]) => proj(lng, lat).map(Math.round).join(' ')).join('L') + 'Z'
  return (
    <div className="surface p-4">
      <svg viewBox="0 0 400 320" className="w-full" role="img" aria-label="Sketch map of Ethiopia with sample project locations">
        <path d={d} fill="#e7e2cf" stroke="#3e5b3a" strokeOpacity="0.45" strokeWidth="1.5" strokeLinejoin="round" />
        {projects.map((p) => {
          const [x, y] = proj(p.lng, p.lat)
          const lit = hover === p.id
          return (
            <Link key={p.id} to={`/map?focus=${p.id}`} onMouseEnter={() => onHover(p.id)} onMouseLeave={() => onHover(null)} aria-label={p.name}>
              <circle cx={x} cy={y} r="4" fill={CATEGORY_COLORS[p.category]} className="pulse" />
              <circle cx={x} cy={y} r={lit ? 8 : 5} fill={CATEGORY_COLORS[p.category]} stroke="#fffdf8" strokeWidth="2" style={{ transition: 'r .2s' }} />
              {lit && (
                <text x={x + 12} y={y + 4} fontSize="12" fill="#1f2620" className="font-sans" paintOrder="stroke" stroke="#fffdf8" strokeWidth="4">
                  {p.place}
                </text>
              )}
            </Link>
          )
        })}
      </svg>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  )
}


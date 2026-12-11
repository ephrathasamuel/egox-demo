import type { Category } from '../data/types'
import { CATEGORY_COLORS } from './ui'

// Small line drawings, one per category (decorative; the name is always shown as text).
const ICONS: Record<Category | 'all', string> = {
  all: 'M8 1.8C12 4.8 13 9 8 14.2 3 9 4 4.8 8 1.8ZM8 4v10M8 7.5l-2-1.5M8 7.5l2-1.5M8 10.5l-2.4-1.6M8 10.5l2.4-1.6',
  Reforestation: 'M8 14.5V6.5M8 9.5C5 9.5 3.8 7.5 3.8 5.2 6 5.2 8 6.5 8 9.5M8 7.8c0-3 2-4.6 4.2-4.6 0 2.3-1.4 4.6-4.2 4.6',
  Agroforestry: 'M5.6 4.6a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0M8 7v3.4M2.5 11.8h11M3.8 14.3h8.4',
  Watershed: 'M2 5.5q1.5-1.6 3 0t3 0 3 0 3 0M2 9q1.5-1.6 3 0t3 0 3 0 3 0M2 12.5q1.5-1.6 3 0t3 0 3 0 3 0',
  'Clean energy': 'M5.6 8a2.4 2.4 0 1 0 4.8 0 2.4 2.4 0 1 0-4.8 0M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M3.5 12.5l1.1-1.1M11.4 4.6l1.1-1.1',
  'Urban greening': 'M2 14.5V8.5l3.2-2.3 3.2 2.3v6M8.4 14.5h5.6v-4M11.2 10.5c0-2.6 1.4-4.2 3-4.2 0 2.1-1 4.2-3 4.2',
  'Waste & circularity': 'M12.6 6A5 5 0 0 0 3.6 5.2M3.6 2.6v2.6h2.6M3.4 10a5 5 0 0 0 9 .8M12.4 13.4v-2.6H9.8',
}

export type FilterItem = { key: Category | 'all'; label: string; count: number; active: boolean }

/*
  Category chips. Each chip: line icon in the category colour, name, project count. A chosen chip is
  tinted in its own colour with a check mark, so the state never relies on colour alone.
*/
export default function CategoryFilter({ items, onToggle, label = 'Category' }: { items: FilterItem[]; onToggle: (key: FilterItem['key']) => void; label?: string }) {
  return (
    <div role="group" aria-label={label} className="relative">
      <div className="relative flex flex-wrap gap-2">
        {items.map((it) => {
          const c = it.key === 'all' ? '#1f2620' : CATEGORY_COLORS[it.key]
          return (
            <button
              key={it.key}
              type="button"
              aria-pressed={it.active}
              onClick={() => onToggle(it.key)}
              className={`group inline-flex h-11 items-center gap-2 rounded-full pl-1.5 pr-3.5 text-sm transition ${
                it.active ? 'font-medium text-ink shadow-sm' : 'bg-white text-slate-700 shadow-sm ring-1 ring-ink/10 hover:ring-ink/25'
              }`}
              style={it.active ? { background: `color-mix(in srgb, ${c} 13%, #fffdf8)`, boxShadow: `inset 0 0 0 2px ${c}` } : undefined}
            >
              <span
                aria-hidden
                className="flex h-8 w-8 items-center justify-center rounded-full transition-transform group-hover:-rotate-6"
                style={{ background: `color-mix(in srgb, ${c} ${it.active ? 22 : 12}%, transparent)`, color: c }}
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d={ICONS[it.key]} />
                </svg>
              </span>
              {it.label}
              <span className="rounded-full bg-ink/[0.06] px-1.5 text-xs tabular-nums text-slate-600">{it.count}</span>
              {it.active && (
                <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" style={{ color: c }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/*
  The categories as a small chart of the portfolio: one row per category with its
  share of all projects as a bar. Choosing a row filters the list; choosing it
  again (or "All projects") clears the filter.
*/
export function CategoryIndex({ items, total, onToggle }: { items: FilterItem[]; total: number; onToggle: (key: FilterItem['key']) => void }) {
  return (
    <div role="group" aria-label="Filter by what the projects do" className="surface p-2">
      <p className="px-3 pb-1 pt-2 text-sm font-medium text-ink">What the projects do</p>
      {items.map((it) => {
        const c = it.key === 'all' ? '#1f2620' : CATEGORY_COLORS[it.key]
        return (
          <button
            key={it.key}
            type="button"
            aria-pressed={it.active}
            onClick={() => onToggle(it.key)}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${it.active ? '' : 'hover:bg-paper'}`}
            style={it.active ? { background: `color-mix(in srgb, ${c} 11%, transparent)` } : undefined}
          >
            <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 shrink-0" style={{ color: c }} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d={ICONS[it.key]} />
            </svg>
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2 text-sm">
                <span className={it.active ? 'font-medium text-ink' : 'text-slate-700'}>{it.label}</span>
                <span className="tabular-nums text-slate-500">{it.count}</span>
              </span>
              <span aria-hidden className="mt-1 block h-1.5 overflow-hidden rounded-full bg-ink/[0.06]">
                <span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${total > 0 ? (it.count / total) * 100 : 0}%`, background: c, opacity: it.active ? 1 : 0.55 }} />
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}

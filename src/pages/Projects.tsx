import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useStore } from '../lib/store'
import { CATEGORIES, PROJECT_STATUSES } from '../data/types'
import { CATEGORY_COLORS, PageHeader, StatusBadge, btnSecondary, formatDate, inputClass } from '../components/ui'
import Select from '../components/Select'
import SketchMap from '../components/SketchMap'
import { CategoryIndex } from '../components/CategoryFilter'
import { categoryCounts } from '../lib/storeLogic'

/*
  Projects hang off a vertical vein, the same motif as the landing page's midrib,
  instead of sitting in a card grid. A sketch map stays beside the list on wide
  screens; hovering or focusing a project lights its place on the map.
*/
export default function Projects() {
  const { projects, trees } = useStore()
  const [hover, setHover] = useState<string | null>(null)
  // filters live in the URL, so a filtered view can be shared or linked from the assistant
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const status = params.get('status') ?? ''

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const needle = q.trim().toLowerCase()
  const list = projects.filter(
    (p) =>
      (!category || p.category === category) &&
      (!status || p.status === status) &&
      (!needle || `${p.name} ${p.place} ${p.region} ${p.summary} ${p.lead}`.toLowerCase().includes(needle)),
  )
  const filtered = Boolean(q || category || status)
  // trees and field checks per project, counted in one pass
  const evidence = new Map<string, { trees: number; checks: number }>()
  for (const t of trees) {
    const e = evidence.get(t.projectId) ?? { trees: 0, checks: 0 }
    e.trees++
    e.checks += t.history.length
    evidence.set(t.projectId, e)
  }
  const counts = categoryCounts(projects)
  const index = (
    <CategoryIndex
      total={projects.length}
      items={[
        { key: 'all', label: 'All projects', count: projects.length, active: !category },
        ...CATEGORIES.map((c) => ({ key: c, label: c, count: counts.get(c) ?? 0, active: category === c })),
      ]}
      onToggle={(k) => set('category', k === 'all' || k === category ? '' : k)}
    />
  )

  return (
    <>
      <PageHeader title="Every project, one vein">
        Sample projects across Ethiopia. Search, or narrow by category and status.
      </PageHeader>
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="flex-1 text-sm font-medium text-slate-700">
            Search
            <input className={inputClass} value={q} onChange={(e) => set('q', e.target.value)} placeholder="Name, place or organisation" />
          </label>
          <label className="text-sm font-medium text-slate-700 sm:w-48">
            Status
            <Select
              value={status}
              onChange={(v) => set('status', v)}
              options={[{ value: '', label: 'All statuses' }, ...PROJECT_STATUSES]}
            />
          </label>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="mb-6 lg:hidden">{index}</div>
            <p className="text-sm text-slate-500" aria-live="polite">
              {list.length} of {projects.length} projects
              {filtered && (
                <button className="ml-3 font-medium text-moss hover:underline" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </button>
              )}
            </p>

            {list.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-paper-2/60 p-10 text-center text-slate-600">
                <p>No projects match these filters.</p>
                <button className={`${btnSecondary} mt-4`} onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </button>
              </div>
            ) : (
              <ol className="relative mt-4">
                {/* the vein */}
                <span aria-hidden className="absolute bottom-6 left-[11px] top-6 w-[3px] rounded-full bg-gradient-to-b from-moss/70 via-moss/50 to-moss/10" />
                {list.map((p, i) => {
                  const c = CATEGORY_COLORS[p.category]
                  const ev = evidence.get(p.id) ?? { trees: 0, checks: 0 }
                  const lit = hover === p.id
                  return (
                    <li key={p.id} className="relative pl-12">
                      {/* node on the vein and the little branch to the entry */}
                      <span aria-hidden className="absolute left-[4px] top-[30px] h-[17px] w-[17px] rounded-full border-[3px] border-paper transition-transform" style={{ background: c, transform: lit ? 'scale(1.25)' : undefined }} />
                      <span aria-hidden className="absolute left-[22px] top-[38px] h-[2px] w-5 rounded-full" style={{ background: c, opacity: 0.6 }} />
                      <Link
                        to={`/projects/${p.id}`}
                        onMouseEnter={() => setHover(p.id)}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover(p.id)}
                        onBlur={() => setHover(null)}
                        className={`group block rounded-2xl px-5 py-5 transition ${lit ? 'bg-white shadow-md' : ''}`}
                      >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="font-mono text-xs text-slate-400">{String(i + 1).padStart(2, '0')}</span>
                          <span className="text-xs font-medium" style={{ color: c }}>{p.category}</span>
                          <StatusBadge status={p.status} />
                        </div>
                        <h2 className="mt-2 text-2xl font-medium text-ink sm:text-[1.7rem]">{p.name}</h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {p.place}, {p.region} · since {formatDate(p.startDate)}
                        </p>
                        <p className="mt-3 max-w-2xl leading-relaxed text-slate-700">{p.summary}</p>
                        <dl className="mt-4 flex flex-wrap gap-2 text-xs">
                          <div className="rounded-full bg-paper-2/80 px-3 py-1">
                            <dt className="inline text-slate-500">Target </dt>
                            <dd className="inline font-medium text-ink">{p.target}</dd>
                          </div>
                          <div className="rounded-full bg-paper-2/80 px-3 py-1">
                            <dt className="inline text-slate-500">Trees tagged </dt>
                            <dd className="inline font-medium text-ink">{ev.trees}</dd>
                          </div>
                          <div className="rounded-full bg-paper-2/80 px-3 py-1">
                            <dt className="inline text-slate-500">Field checks </dt>
                            <dd className="inline font-medium text-ink">{ev.checks}</dd>
                          </div>
                        </dl>
                        <p className="mt-4 text-sm font-medium text-moss">
                          View project <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">&rarr;</span>
                        </p>
                      </Link>
                    </li>
                  )
                })}
              </ol>
            )}
          </div>

          <aside className="hidden lg:block">
            {index}
            {/* only the map follows the scroll, so it never drops below the screen */}
            <div className="sticky top-24 mt-4 space-y-4">
              <SketchMap projects={list} hover={hover} onHover={setHover} note="Hover a project to find it. Sketch, not to scale." />
              <Link to="/map" className={`${btnSecondary} w-full`}>Open the full map</Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}

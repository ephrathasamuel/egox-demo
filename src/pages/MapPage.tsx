import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CircleMarker, MapContainer, Tooltip, useMap } from 'react-leaflet'
import { useStore } from '../lib/store'
import { CATEGORIES, type Category, type Project } from '../data/types'
import { CATEGORY_COLORS, CategoryTag, PageHeader, StatusBadge, btnPrimary, formatDate } from '../components/ui'
import CategoryFilter from '../components/CategoryFilter'
import { categoryCounts } from '../lib/storeLogic'
import Select from '../components/Select'
import { BaseLayers, BaseToggle, ETHIOPIA_BOUNDS, WheelPan, type BaseMap } from '../components/MiniMap'

const ETHIOPIA_CENTER: [number, number] = [9.1, 39.5]

// Moves the map when the selected project changes (from the list or a marker).
function FlyTo({ project, base }: { project?: Project; base: BaseMap }) {
  const map = useMap()
  useEffect(() => {
    // satellite view zooms in further, close enough to see tree cover around the site
    if (project) map.flyTo([project.lat, project.lng], base === 'satellite' ? 13 : 8, { duration: 0.9 })
  }, [project, map, base])
  return null
}

export default function MapPage() {
  const { projects, trees } = useStore()
  const [params, setParams] = useSearchParams()
  const [current, setCurrent] = useState<Category | 'all'>('all')
  const [hover, setHover] = useState<string | null>(null)
  const [base, setBase] = useState<BaseMap>('map')
  const selectedId = params.get('focus')
  const counts = categoryCounts(projects)
  const visible = current === 'all' ? projects : projects.filter((p) => p.category === current)
  // a project hidden by the category filter is not shown as selected
  const selected = visible.find((p) => p.id === selectedId)
  const select = (id: string) => setParams({ focus: id }, { replace: true })
  const pick = (c: Category | 'all') => {
    setCurrent(c)
    // a selection the new filter hides is dropped from the URL too
    const focused = projects.find((p) => p.id === selectedId)
    if (focused && c !== 'all' && focused.category !== c) setParams({}, { replace: true })
  }

  return (
    <>
      <PageHeader title="Where the work is">
        Hover or pick a project to find it on the map. Switch to satellite to see the land and tree cover around each site.
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
        {/* phones: one tidy dropdown; wider screens: the category chips */}
        <label className="block text-sm font-medium text-slate-700 sm:hidden">
          Category
          <Select
            value={current}
            onChange={pick}
            options={[
              { value: 'all', label: `All categories (${projects.length})` },
              ...CATEGORIES.map((c) => ({ value: c, label: `${c} (${counts.get(c) ?? 0})` })),
            ]}
          />
        </label>
        <div className="hidden sm:block">
        <CategoryFilter
            label="Show categories on the map"
            items={[
              { key: 'all', label: 'All', count: projects.length, active: current === 'all' },
              ...CATEGORIES.map((c) => ({ key: c, label: c, count: counts.get(c) ?? 0, active: current === c })),
            ]}
            onToggle={(k) => pick(k === current ? 'all' : k)}
          />
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[340px_1fr]">
          <div className="order-2 flex flex-col gap-4 lg:order-1">
            {selected ? (
              <section aria-live="polite" className="surface p-5">
                <div className="flex items-center justify-between gap-2">
                  <CategoryTag category={selected.category} />
                  <StatusBadge status={selected.status} />
                </div>
                <h2 className="mt-3 text-xl font-medium text-ink">{selected.name}</h2>
                <p className="text-sm text-slate-500">
                  {selected.place}, {selected.region}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">{selected.summary}</p>
                <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-paper p-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Target</dt>
                    <dd className="font-medium">{selected.target}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Started</dt>
                    <dd className="font-medium">{formatDate(selected.startDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Trees tagged</dt>
                    <dd className="font-medium">{trees.filter((t) => t.projectId === selected.id).length}</dd>
                  </div>
                </dl>
                <Link to={`/projects/${selected.id}`} className={`${btnPrimary} mt-4`}>
                  Open project page <span aria-hidden>&rarr;</span>
                </Link>
              </section>
            ) : (
              <p className="rounded-2xl bg-paper-2/70 p-4 text-sm text-slate-700">Pick a project to see its details here.</p>
            )}
            <ul className="surface p-1.5">
              {visible.map((p) => {
                const active = p.id === selectedId
                const lit = active || p.id === hover
                return (
                  <li key={p.id}>
                    <button
                      onClick={() => select(p.id)}
                      onMouseEnter={() => setHover(p.id)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(p.id)}
                      onBlur={() => setHover(null)}
                      aria-current={active}
                      className={`flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${active ? 'bg-moss/10' : lit ? 'bg-paper' : ''}`}
                    >
                      <span aria-hidden className="mt-1.5 h-3 w-3 shrink-0 rounded-full ring-2 ring-white" style={{ background: CATEGORY_COLORS[p.category] }} />
                      <span>
                        <span className="block text-sm font-medium text-ink">{p.name}</span>
                        <span className="block text-xs text-slate-500">
                          {p.place} · {p.status}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
              {visible.length === 0 && <li className="p-4 text-sm text-slate-500">No projects in this category.</li>}
            </ul>
          </div>

          <div className="surface relative order-1 h-[58vh] min-h-[360px] overflow-hidden lg:order-2 lg:h-[660px]">
            <BaseToggle base={base} onChange={setBase} />
            <MapContainer center={ETHIOPIA_CENTER} zoom={6} minZoom={5} maxBounds={ETHIOPIA_BOUNDS} maxBoundsViscosity={0.8} scrollWheelZoom={false} className="h-full w-full">
              <BaseLayers base={base} />
              <WheelPan />
              {visible.map((p) => {
                const lit = p.id === selectedId || p.id === hover
                return (
                  <CircleMarker
                    key={p.id}
                    center={[p.lat, p.lng]}
                    radius={lit ? 14 : 9}
                    pathOptions={{ color: '#fff', weight: lit ? 3 : 2, fillColor: CATEGORY_COLORS[p.category], fillOpacity: 0.95 }}
                    eventHandlers={{
                      click: () => select(p.id),
                      mouseover: () => setHover(p.id),
                      mouseout: () => setHover(null),
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -8]} permanent={base === 'satellite'}>
                      <strong>{p.name}</strong>
                      {base !== 'satellite' && (
                        <>
                          <br />
                          {p.category} · {p.status}
                        </>
                      )}
                    </Tooltip>
                  </CircleMarker>
                )
              })}
              <FlyTo project={selected} base={base} />
            </MapContainer>
            <p className="pointer-events-none absolute bottom-2 left-3 z-[500] hidden rounded-full bg-white/90 px-3 py-1 text-[11px] text-slate-600 shadow-sm sm:block">
              Drag or scroll to move · Ctrl + scroll or pinch to zoom
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

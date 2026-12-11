import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { useStore } from '../lib/store'
import { treeUrl } from '../lib/links'
import { latestCheck } from '../lib/storeLogic'
import { CATEGORY_COLORS, PageHeader, StatusBadge, btnPrimary, formatDate } from '../components/ui'

/* Trees hang off the same vein as the Projects page; each entry is a tagged tree. */
export default function Trees() {
  const { trees, projects } = useStore()
  const navigate = useNavigate()
  const [lookup, setLookup] = useState('')
  const [error, setError] = useState('')
  const [hover, setHover] = useState<string | null>(null)
  const projectById = new Map(projects.map((p) => [p.id, p]))

  const onLookup = (e: React.FormEvent) => {
    e.preventDefault()
    const id = lookup.trim().toUpperCase()
    if (trees.some((t) => t.id === id)) navigate(`/trees/${id}`)
    else setError(`No tree with ID "${id || '(empty)'}" in this demo.`)
  }
  // while typing, the matching tree lights up in the list
  const typed = lookup.trim().toUpperCase()
  const partial = typed.length >= 3 ? trees.find((t) => t.id.includes(typed))?.id : undefined

  return (
    <>
      <PageHeader title="Every tree, traceable">
        Each tree gets an ID and a QR tag. Scan the tag on site, or type the ID, to open its species, place, contributor
        and every field check.
      </PageHeader>
      <div className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <form onSubmit={onLookup} className="flex max-w-xl items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-sm ring-1 ring-ink/10 transition focus-within:ring-4 focus-within:ring-moss/15">
          <label htmlFor="lookup" className="sr-only">Look up a tree ID</label>
          <input
            id="lookup"
            className="min-w-0 flex-1 bg-transparent py-2 font-mono text-sm text-ink placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
            value={lookup}
            onChange={(e) => {
              setLookup(e.target.value)
              setError('')
            }}
            placeholder="Tree ID, e.g. EGX-T-0001"
            aria-describedby="lookup-error"
          />
          <button className={btnPrimary}>Find tree</button>
        </form>
        <p id="lookup-error" role="alert" className="mt-2 min-h-5 pl-5 text-sm text-cherry">
          {error}
        </p>

        <p className="mt-4 text-sm text-slate-500">{trees.length} tagged trees</p>
        <ol className="relative mt-2">
          <span aria-hidden className="absolute bottom-6 left-[11px] top-6 w-[3px] rounded-full bg-gradient-to-b from-moss/70 via-moss/50 to-moss/10" />
          {trees.map((t) => {
            const project = projectById.get(t.projectId)
            const c = project ? CATEGORY_COLORS[project.category] : '#3e5b3a'
            const last = latestCheck(t)
            const lit = hover === t.id || partial === t.id
            return (
              <li key={t.id} className="relative pl-12">
                <span aria-hidden className="absolute left-[4px] top-[34px] h-[17px] w-[17px] rounded-full border-[3px] border-paper transition-transform" style={{ background: c, transform: lit ? 'scale(1.25)' : undefined }} />
                <span aria-hidden className="absolute left-[22px] top-[42px] h-[2px] w-5 rounded-full" style={{ background: c, opacity: 0.6 }} />
                <Link
                  to={`/trees/${t.id}`}
                  onMouseEnter={() => setHover(t.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(t.id)}
                  onBlur={() => setHover(null)}
                  className={`group flex items-start gap-5 rounded-2xl px-5 py-5 transition ${lit ? 'bg-white shadow-md' : ''}`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-mono text-xs text-slate-500">{t.id}</span>
                      <StatusBadge status={t.status} />
                    </div>
                    <h2 className="mt-2 font-serif text-2xl italic text-ink sm:text-[1.7rem]">{t.species}</h2>
                    {t.localName && <p className="text-sm text-slate-600">{t.localName}</p>}
                    <p className="mt-1 text-sm text-slate-500">
                      {project?.name ?? 'Unknown project'} · {t.place}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-paper-2/80 px-3 py-1">
                        <span className="text-slate-500">Planted </span>
                        <span className="font-medium text-ink">{formatDate(t.plantedOn)}</span>
                      </span>
                      <span className="rounded-full bg-paper-2/80 px-3 py-1">
                        <span className="text-slate-500">Checks </span>
                        <span className="font-medium text-ink">{t.history.length}</span>
                      </span>
                      {last?.heightCm != null && (
                        <span className="rounded-full bg-paper-2/80 px-3 py-1">
                          <span className="text-slate-500">Last height </span>
                          <span className="font-medium text-ink">{last.heightCm} cm</span>
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm font-medium text-moss">
                      Open tree record <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">&rarr;</span>
                    </p>
                  </div>
                  {/* the tag, like the one tied to the tree */}
                  <span className={`hidden shrink-0 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-ink/5 transition-transform sm:block ${lit ? '-rotate-2' : 'rotate-1'}`}>
                    <QRCodeSVG value={treeUrl(t.id)} size={84} level="M" bgColor="transparent" fgColor="#1f2620" aria-hidden />
                  </span>
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
    </>
  )
}

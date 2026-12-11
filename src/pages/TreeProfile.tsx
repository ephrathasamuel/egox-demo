import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { useStore } from '../lib/store'
import { isLocalhost, treeUrl } from '../lib/links'
import { StatusBadge, btnPrimary, btnSecondary, formatDate } from '../components/ui'
import MiniMap from '../components/MiniMap'
import GrowthChart from '../components/GrowthChart'
import NotFound from './NotFound'

function ageText(plantedOn: string) {
  const months = Math.max(0, Math.floor((Date.now() - new Date(plantedOn).getTime()) / (30.44 * 24 * 3600 * 1000)))
  if (months < 1) return 'under a month'
  if (months < 24) return `${months} month${months === 1 ? '' : 's'}`
  return `${Math.floor(months / 12)} years`
}

export default function TreeProfile() {
  const { id = '' } = useParams()
  const { trees, projects } = useStore()
  const [copied, setCopied] = useState(false)
  // one "Copied" timer at a time, cleared if the page closes
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const tree = trees.find((t) => t.id === id)
  if (!tree) return <NotFound what="tree" />

  const project = projects.find((p) => p.id === tree.projectId)
  const url = treeUrl(tree.id)
  const newestFirst = [...tree.history].sort((a, b) => b.date.localeCompare(a.date))

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link', url)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6">
      <Link to="/trees" className={`${btnSecondary} no-print`}>
        <span aria-hidden>&larr;</span> All trees
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="no-print">
          <h1 className="text-4xl font-medium text-ink sm:text-5xl">
            <i>{tree.species}</i>
          </h1>
          <p className="mt-1 text-lg text-slate-600">
            {tree.localName && <>{tree.localName} · </>}
            <span className="font-mono text-base text-slate-500">{tree.id}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <StatusBadge status={tree.status} />
            <span className="rounded-full bg-cherry/10 px-2.5 py-0.5 text-xs font-medium text-cherry">
              Illustrative record, not verified
            </span>
          </div>

          <dl className="mt-6 grid gap-4 surface p-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Planted</dt>
              <dd className="font-medium text-ink">
                {formatDate(tree.plantedOn)} <span className="font-normal text-slate-600">({ageText(tree.plantedOn)} ago)</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Location</dt>
              <dd className="font-medium text-ink">{tree.place}</dd>
              <dd className="font-mono text-xs text-slate-500">
                {tree.lat.toFixed(3)}, {tree.lng.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Contributor</dt>
              <dd className="font-medium text-ink">{tree.contributor}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Project</dt>
              <dd className="font-semibold">
                {project ? (
                  <Link to={`/projects/${project.id}`} className="text-moss hover:underline">
                    {project.name}
                  </Link>
                ) : (
                  'Unknown'
                )}
              </dd>
            </div>
          </dl>

          <h2 className="mt-8 text-2xl font-medium text-ink">Growth</h2>
          <GrowthChart history={tree.history} />

          <h2 className="mt-8 text-2xl font-medium text-ink">Monitoring history</h2>
          {/* field checks hang off a vein, newest at the top */}
          <ol className="relative mt-4">
            <span aria-hidden className="absolute bottom-4 left-[11px] top-4 w-[3px] rounded-full bg-gradient-to-b from-moss/70 via-moss/40 to-moss/10" />
            {newestFirst.map((h, i) => (
                <li key={`${h.date}-${i}`} className="relative pb-3 pl-12">
                  <span aria-hidden className={`absolute left-[4px] top-[22px] h-[17px] w-[17px] rounded-full border-[3px] border-paper ${i === 0 ? 'bg-moss ring-4 ring-moss/15' : 'bg-moss/60'}`} />
                  <span aria-hidden className="absolute left-[22px] top-[30px] h-[2px] w-5 rounded-full bg-moss/40" />
                  <div className={`rounded-2xl px-5 py-4 ${i === 0 ? 'surface' : ''}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <time dateTime={h.date} className="font-medium text-ink">
                        {formatDate(h.date)}
                      </time>
                      <StatusBadge status={h.health} />
                      {h.heightCm != null && <span className="rounded-full bg-paper-2/80 px-2.5 py-0.5 text-xs font-medium text-ink">{h.heightCm} cm</span>}
                      {i === 0 && <span className="text-xs text-slate-500">latest check</span>}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{h.note}</p>
                    <p className="mt-1 text-xs text-slate-500">Recorded by {h.by}</p>
                  </div>
                </li>
              ))}
          </ol>
        </div>

        <aside className="flex flex-col gap-4">
          {/* The tag is the one part that prints, so it can be laminated and tied to the tree. */}
          <div className="surface p-6 text-center print:border print:border-black">
            <p className="text-sm font-medium text-moss">E-GOX tree tag</p>
            <QRCodeSVG value={url} size={200} level="M" marginSize={2} className="mx-auto mt-3 h-auto w-full max-w-[200px]" title={`QR code for tree ${tree.id}`} />
            <p className="mt-2 font-mono text-lg font-medium text-ink">{tree.id}</p>
            <p className="text-sm italic text-slate-600">{tree.species}</p>
            <p className="mt-1 text-xs text-slate-500">Scan to see this tree's record. Demo data.</p>
          </div>
          <div className="no-print flex gap-2">
            <button onClick={() => window.print()} className={`${btnPrimary} flex-1`}>
              Print tag
            </button>
            <button onClick={copy} className={`${btnSecondary} flex-1`} aria-live="polite">
              {copied ? 'Copied' : 'Copy link'}
            </button>
          </div>
          {isLocalhost() && (
            <p className="no-print rounded-xl bg-straw/15 p-3 text-xs text-slate-700">
              You are on localhost, so a phone can't open this QR link. Use the hosted demo, or run the dev server with
              --host and open it by your computer's network address.
            </p>
          )}
          <div className="no-print">
            <MiniMap lat={tree.lat} lng={tree.lng} label={`Tree ${tree.id}`} category={project?.category} />
          </div>
        </aside>
      </div>
    </div>
  )
}

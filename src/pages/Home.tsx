import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { useStore } from '../lib/store'
import { treeUrl } from '../lib/links'
import ForestHero from '../components/ForestHero'
import { CATEGORY_COLORS, StatusBadge, btnPrimary, btnSecondary, formatDate } from '../components/ui'
import { useReveal } from '../lib/useReveal'
import { latestCheck } from '../lib/storeLogic'
import SketchMap from '../components/SketchMap'
import { ask } from '../lib/assistant'
import type { Tree } from '../data/types'

/** One section hanging off the central vein; the aside fills the other side on wide screens. */
function Branch({ side, title, children, aside, id }: { side: 'left' | 'right'; title: string; children: ReactNode; aside?: ReactNode; id?: string }) {
  const [ref, seen] = useReveal<HTMLElement>()
  const left = side === 'left'
  return (
    <section ref={ref} id={id} className={`reveal ${seen ? 'in' : ''} relative grid gap-8 py-14 pl-10 md:grid-cols-2 md:gap-28 md:pl-0`}>
      {/* the side vein joining this section to the midrib */}
      <span
        aria-hidden
        className={`absolute top-[4.6rem] h-[2px] w-7 rounded-full bg-moss/70 left-[13px] md:w-14 ${
          left ? 'md:left-auto md:right-1/2 md:mr-px md:origin-right md:-rotate-[16deg]' : 'md:left-1/2 md:ml-px md:origin-left md:rotate-[16deg]'
        }`}
      />
      <div className={left ? 'md:order-1' : 'md:order-2'}>
        <h2 className="text-3xl font-medium text-ink sm:text-4xl">{title}</h2>
        <div className="mt-4 leading-relaxed text-slate-700">{children}</div>
      </div>
      {aside && <div className={`${left ? 'md:order-2' : 'md:order-1'} self-center`}>{aside}</div>}
    </section>
  )
}

/** Counts up from 0 once it is on screen. */
function CountUp({ to, run }: { to: number; run: boolean }) {
  const [n, setN] = useState(0)
  // with reduced motion the real number is shown straight away, no animation
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (!run || still) return
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 1100)
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    // if animation frames are throttled (background tab), still land on the real number
    const done = window.setTimeout(() => setN(to), 1400)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(done)
    }
  }, [to, run, still])
  return <>{still ? to : n}</>
}

function Stats({ items }: { items: [number, string][] }) {
  const [ref, seen] = useReveal<HTMLDListElement>()
  return (
    <dl ref={ref} className="grid grid-cols-2 gap-3">
      {items.map(([v, label]) => (
        // label first in the markup (valid list order); flex-col-reverse still shows the number on top
        <div key={label} className="surface flex flex-col-reverse px-5 py-4">
          <dt className="mt-1 text-sm text-slate-600">{label}</dt>
          <dd className="font-serif text-5xl font-medium text-moss">
            <CountUp to={v} run={seen} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** A tree drawn against a height ruler; it grows to each recorded height in turn. */
function GrowingTree({ checks }: { checks: { date: string; cm: number }[] }) {
  const [ref, seen] = useReveal<HTMLDivElement>()
  const max = Math.max(200, ...checks.map((c) => c.cm)) * 1.15
  const latest = checks.at(-1)?.cm ?? 0
  const y = (cm: number) => 270 - (cm / max) * 240
  const scale = seen ? latest / max : 0.05
  return (
    <div ref={ref} className="surface p-4">
      <svg viewBox="0 0 320 290" className="w-full" aria-hidden>
        <rect x="0" y="270" width="320" height="20" fill="#e7e2cf" />
        {[0, 50, 100, 150, 200].filter((v) => v < max).map((v) => (
          <g key={v}>
            <line x1="40" x2="290" y1={y(v)} y2={y(v)} stroke="#1f2620" strokeOpacity="0.07" />
            <text x="34" y={y(v) + 4} fontSize="10" textAnchor="end" fill="#6b6355">{v}</text>
          </g>
        ))}
        <g style={{ transform: `scale(${scale})`, transformOrigin: '150px 270px', transition: 'transform 1.6s cubic-bezier(.2,.7,.2,1)' }}>
          <g className="sway">
            <path d="M146 270L148 120L152 120L154 270Z" fill="#4f4739" />
            <ellipse cx="150" cy="150" rx="34" ry="40" fill="#2e4a2c" />
            <ellipse cx="132" cy="120" rx="30" ry="34" fill="#3c5638" />
            <ellipse cx="170" cy="118" rx="28" ry="32" fill="#3c5638" />
            <ellipse cx="150" cy="80" rx="30" ry="34" fill="#53704f" />
            <ellipse cx="140" cy="70" rx="14" ry="12" fill="#6a8657" />
            <ellipse cx="125" cy="112" rx="11" ry="9" fill="#6a8657" />
          </g>
        </g>
        {checks.map((c, i) => (
          <g key={c.date} style={{ opacity: seen ? 1 : 0, transition: `opacity .4s ${0.4 + i * 0.25}s` }}>
            <line x1="200" x2="236" y1={y(c.cm)} y2={y(c.cm)} stroke="#3e5b3a" strokeDasharray="3 3" />
            <circle cx="200" cy={y(c.cm)} r="3" fill="#3e5b3a" />
            <text x="242" y={y(c.cm) + 4} fontSize="11" fill="#1f2620">{c.cm} cm</text>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-xs text-slate-500">Height at each field check</p>
    </div>
  )
}

function SampleAnswer({ question }: { question: string }) {
  const reply = ask(question)
  if (reply.kind !== 'answer' || !reply.entry) return null
  return (
    <div className="space-y-3">
      <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm text-paper">{question}</p>
      <div className="surface max-w-[92%] rounded-bl-md p-4 text-sm leading-relaxed text-slate-700">
        <p className="line-clamp-4">{reply.entry.answer}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-moss/10 px-2.5 py-0.5 text-xs font-medium text-moss">
          Source {reply.entry.id}: sample knowledge base
        </p>
      </div>
    </div>
  )
}

function MiniDashboard({ trees }: { trees: Tree[] }) {
  return (
    <div className="surface overflow-hidden">
      <div className="flex items-center gap-1.5 border-b border-ink/[0.06] px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-ink/15" />
        <span className="h-2 w-2 rounded-full bg-ink/15" />
        <span className="h-2 w-2 rounded-full bg-ink/15" />
        <span className="ml-2 text-xs text-slate-500">Dashboard · Trees</span>
      </div>
      <ul className="divide-y divide-ink/[0.06]">
        {trees.slice(0, 4).map((t) => (
          <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-ink">{t.species}</span>
              <span className="font-mono text-[11px] text-slate-500">{t.id}</span>
            </span>
            <StatusBadge status={t.status} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Home() {
  const { projects, trees } = useStore()
  const navigate = useNavigate()
  const [question, setQuestion] = useState('')
  const [hover, setHover] = useState<string | null>(null)
  const regions = new Set(projects.map((p) => p.region)).size
  const checks = trees.reduce((n, t) => n + t.history.length, 0)
  const tree = trees.find((t) => t.id === 'EGX-T-0001') ?? trees[0]
  const lastCheck = tree && latestCheck(tree)
  // active projects first, then the rest in their usual order
  const listed = [...projects].sort((a, b) => Number(b.status === 'Active') - Number(a.status === 'Active')).slice(0, 5)

  return (
    <>
      <ForestHero
        caption={
          <p className="mx-auto max-w-lg font-serif text-lg text-ink">
            Every vein is a record: a project, a place, a tree, a check.
          </p>
        }
      >
        <h1 className="max-w-3xl text-4xl font-medium leading-[1.05] text-ink sm:text-[3.4rem]">
          Climate work in Ethiopia, traced down to the single tree.
        </h1>
        <p className="mt-4 max-w-md text-lg font-medium leading-relaxed text-ink [text-shadow:0_0_14px_#f3eee3,0_0_3px_#f3eee3]">
          E-GOX, the Ethiopia Green Opportunity Exchange, helps you find green projects, see where they are, and follow each planted tree through its field checks.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <Link to="/map" className={btnPrimary}>
            Open the project map
          </Link>
          <a
            href="#record"
            onClick={(e) => {
              e.preventDefault()
              document.getElementById('record')?.scrollIntoView()
            }}
            className={btnSecondary}
          >
            Skip the walk <span aria-hidden>&darr;</span>
          </a>
        </div>
      </ForestHero>

      {/* the midrib continues down the page; sections branch off it */}
      <div id="record" className="relative mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <span aria-hidden className="absolute bottom-0 left-[29px] top-0 w-[3px] rounded-full bg-gradient-to-b from-moss via-moss to-moss/0 sm:left-[37px] md:left-1/2 md:-ml-px" />

        <Branch
          side="left"
          title="What E-GOX keeps"
          aside={
            <Stats
              items={[
                [projects.length, 'projects'],
                [regions, 'regions'],
                [trees.length, 'tagged trees'],
                [checks, 'field checks'],
              ]}
            />
          }
        >
          <p>
            Planting days get photographed; what happens to the trees afterwards rarely does. E-GOX keeps one open record
            of projects, the places they work, and every tree they plant, so anyone can check progress later.
          </p>
        </Branch>

        <Branch side="right" title="Where the work is" aside={<SketchMap projects={projects} hover={hover} onHover={setHover} />}>
          <ul className="-mx-3">
            {listed.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/projects/${p.id}`}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p.id)}
                  onBlur={() => setHover(null)}
                  className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition ${hover === p.id ? 'bg-white shadow-sm' : ''}`}
                >
                  <span className="flex items-center gap-3">
                    <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATEGORY_COLORS[p.category] }} />
                    <span>
                      <span className="block font-medium text-ink">{p.name}</span>
                      <span className="text-sm text-slate-500">
                        {p.place} · {p.category}
                      </span>
                    </span>
                  </span>
                  <StatusBadge status={p.status} />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3 text-sm">
            <Link to="/map" className={btnPrimary}>See them on the map</Link>
            <Link to="/projects" className={btnSecondary}>All {projects.length} projects</Link>
          </div>
        </Branch>

        {tree && (
          <Branch
            side="left"
            title="One tree, from planting to now"
            aside={<GrowingTree checks={tree.history.filter((h) => h.heightCm != null).map((h) => ({ date: h.date, cm: h.heightCm! }))} />}
          >
            <Link to={`/trees/${tree.id}`} className="surface group flex items-center gap-5 p-5 transition-shadow hover:shadow-md">
              <span className="rounded-xl bg-paper p-2.5">
                <QRCodeSVG value={treeUrl(tree.id)} size={88} bgColor="transparent" fgColor="#1f2620" level="M" aria-hidden />
              </span>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-slate-500">Tree</dt>
                <dd className="font-mono text-ink">{tree.id}</dd>
                <dt className="text-slate-500">Species</dt>
                <dd className="font-serif italic text-ink">{tree.species}</dd>
                <dt className="text-slate-500">Planted</dt>
                <dd className="text-ink">{formatDate(tree.plantedOn)}</dd>
                <dt className="text-slate-500">Last check</dt>
                <dd className="text-ink">{lastCheck ? `${formatDate(lastCheck.date)}, ${lastCheck.health}` : 'none yet'}</dd>
              </dl>
            </Link>
            <p className="mt-4">
              Each tree carries a tag like this. Scanning it opens the tree's record: species, place, who planted it and
              every check since.
            </p>
          </Branch>
        )}

        <Branch side="right" title="Ask before you plant" aside={<SampleAnswer question="When should I plant seedlings?" />}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (question.trim()) navigate(`/assistant?q=${encodeURIComponent(question.trim())}`)
            }}
            className="flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 shadow-sm ring-1 ring-ink/10 transition focus-within:ring-4 focus-within:ring-moss/15"
          >
            <label htmlFor="home-ask" className="sr-only">Ask a climate question</label>
            <input
              id="home-ask"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ink placeholder:text-slate-400 focus:outline-none"
              placeholder="Which native trees are used?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper transition hover:bg-moss">Ask</button>
          </form>
          <p className="mt-4">
            Answers come from a small, labelled sample knowledge base. Each one names its source, and the assistant
            says so when it does not know.
          </p>
        </Branch>

        <Branch side="left" title="Run a project?" aside={<MiniDashboard trees={trees} />}>
          <p>
            The dashboard lets a project team register trees, log field checks and update status. In this prototype it
            saves to your browser only.
          </p>
          <Link to="/dashboard" className={`${btnSecondary} mt-5`}>Open the dashboard</Link>
        </Branch>
      </div>
    </>
  )
}

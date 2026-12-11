import { Link } from 'react-router-dom'
import type { Category, Project, ProjectStatus, TreeStatus } from '../data/types'

export const CATEGORY_COLORS: Record<Category, string> = {
  Reforestation: '#3e5b3a',
  Agroforestry: '#8c3a2b',
  Watershed: '#2e5a66',
  'Clean energy': '#b0862a',
  'Urban greening': '#6f8a4c',
  'Waste & circularity': '#5b5a55',
}

// Soft tinted pill per status.
const STATUS_COLORS: Record<ProjectStatus | TreeStatus, string> = {
  Planned: '#2e5a66',
  Active: '#3e5b3a',
  Completed: '#3f3a32',
  Paused: '#8a6418',
  Seedling: '#56702f',
  Growing: '#3e5b3a',
  Established: '#2f4a33',
  'Needs care': '#8a6418',
  Lost: '#8c3a2b',
}

export function StatusBadge({ status }: { status: ProjectStatus | TreeStatus }) {
  const c = STATUS_COLORS[status]
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
      style={{ color: c, background: `${c}17` }}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
      {status}
    </span>
  )
}

export function CategoryTag({ category }: { category: Category }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
      <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: CATEGORY_COLORS[category] }} />
      {category}
    </span>
  )
}

export function ProjectCard({ project }: { project: Project }) {
  const c = CATEGORY_COLORS[project.category]
  return (
    <Link
      to={`/projects/${project.id}`}
      className="group surface relative flex flex-col overflow-hidden p-5 transition-shadow hover:shadow-md"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: c, opacity: 0.7 }} />
      <div className="flex items-center justify-between gap-2">
        <CategoryTag category={project.category} />
        <StatusBadge status={project.status} />
      </div>
      <h3 className="mt-3 text-xl font-medium text-ink group-hover:text-moss">{project.name}</h3>
      <p className="mt-0.5 text-sm text-slate-500">
        {project.place}, {project.region}
      </p>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-700">{project.summary}</p>
      <p className="mt-auto pt-4 text-sm font-medium text-moss">
        View project <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">&rarr;</span>
      </p>
    </Link>
  )
}

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden">
      {/* large faint leaf on the right fills the empty side of the header */}
      <svg aria-hidden viewBox="0 0 600 1000" className="pointer-events-none absolute -right-10 -top-16 hidden h-[26rem] rotate-[28deg] text-moss opacity-[0.09] md:block">
        <path d="M300 40C470 150 560 420 300 900C40 420 130 150 300 40Z" fill="currentColor" />
        <path d="M300 60V990M300 260Q220 220 160 150M300 260Q380 220 440 150M300 420Q200 370 120 290M300 420Q400 370 480 290M300 580Q210 530 150 460M300 580Q390 530 450 460" stroke="#f3eee3" strokeWidth="6" fill="none" />
      </svg>
      <div className="relative mx-auto max-w-6xl px-4 pb-6 pt-12 sm:px-6">
        <h1 className="text-4xl font-medium text-ink sm:text-5xl">{title}</h1>
        {children && <div className="mt-3 max-w-2xl text-lg leading-relaxed text-slate-700">{children}</div>}
      </div>
    </header>
  )
}

export function formatDate(iso: string) {
  const d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso)
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const inputClass =
  'mt-1 block w-full rounded-xl border border-ink/12 bg-white px-3.5 py-2.5 text-sm text-ink shadow-[inset_0_1px_2px_rgb(31_38_32/0.04)] placeholder:text-slate-400 transition focus:border-moss/60 focus:outline-none focus:ring-4 focus:ring-moss/15'
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper shadow-sm transition hover:bg-moss disabled:opacity-40'
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-medium text-ink transition hover:border-ink/30 hover:bg-paper-2'

const ICONS = {
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4',
  delete: 'M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  check: 'M9 4h6v3H9zM7 5H5v15h14V5h-2M9 13l2 2 4-4',
}

/** Small round icon button; the label is read by screen readers and shown on hover. */
export function IconButton({ icon, label, onClick, danger }: { icon: keyof typeof ICONS; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition ${
        danger ? 'text-cherry hover:bg-cherry/10' : 'text-moss hover:bg-moss/10'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={ICONS[icon]} />
      </svg>
    </button>
  )
}

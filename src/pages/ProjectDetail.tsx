import { Link, useParams } from 'react-router-dom'
import { useStore } from '../lib/store'
import { CategoryTag, StatusBadge, btnSecondary, formatDate } from '../components/ui'
import MiniMap from '../components/MiniMap'
import NotFound from './NotFound'

export default function ProjectDetail() {
  const { id } = useParams()
  const { projects, trees } = useStore()
  const project = projects.find((p) => p.id === id)
  if (!project) return <NotFound what="project" />

  const projectTrees = trees.filter((t) => t.projectId === project.id)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6">
      <Link to="/projects" className={btnSecondary}>
        <span aria-hidden>&larr;</span> All projects
      </Link>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <CategoryTag category={project.category} />
        <StatusBadge status={project.status} />
      </div>
      <h1 className="mt-2 text-4xl font-medium text-ink sm:text-5xl">{project.name}</h1>
      <p className="mt-1 text-slate-500">
        {project.place}, {project.region}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <p className="text-lg leading-relaxed text-slate-700">{project.summary}</p>
          <dl className="mt-6 grid gap-4 surface p-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">Target</dt>
              <dd className="font-medium text-ink">{project.target}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Start date</dt>
              <dd className="font-medium text-ink">{formatDate(project.startDate)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Lead</dt>
              <dd className="font-medium text-ink">{project.lead}</dd>
            </div>
          </dl>

          <h2 className="mt-8 text-2xl font-medium text-ink">Trees in this project</h2>
          {projectTrees.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No individual trees are recorded for this project yet.</p>
          ) : (
            <ol className="relative mt-3">
              <span aria-hidden className="absolute bottom-6 left-[11px] top-6 w-[3px] rounded-full bg-gradient-to-b from-moss/70 to-moss/10" />
              {projectTrees.map((t) => (
                <li key={t.id} className="relative pl-12">
                  <span aria-hidden className="absolute left-[4px] top-[26px] h-[17px] w-[17px] rounded-full border-[3px] border-paper bg-moss" />
                  <span aria-hidden className="absolute left-[22px] top-[34px] h-[2px] w-5 rounded-full bg-moss/50" />
                  <Link to={`/trees/${t.id}`} className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4 transition hover:bg-white hover:shadow-md focus-visible:bg-white">
                    <span>
                      <span className="block font-mono text-xs text-slate-500">{t.id}</span>
                      <span className="font-serif text-xl italic text-ink">{t.species}</span>
                      <span className="block text-sm text-slate-500">
                        {t.place} · {t.history.length} checks
                      </span>
                    </span>
                    <StatusBadge status={t.status} />
                  </Link>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-6 text-xs text-slate-500">Last updated {formatDate(project.updatedAt)}. Illustrative record, not verified.</p>
        </div>
        <div>
          <MiniMap lat={project.lat} lng={project.lng} label={project.name} category={project.category} />
          <Link to={`/map?focus=${project.id}`} className={`${btnSecondary} mt-3 w-full`}>
            See it on the full map <span aria-hidden>&rarr;</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

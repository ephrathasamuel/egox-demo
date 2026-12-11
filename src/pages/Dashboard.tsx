import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../lib/store'
import Select from '../components/Select'
import {
  CATEGORIES,
  PROJECT_STATUSES,
  TREE_STATUSES,
  type Project,
  type Tree,
  type TreeStatus,
} from '../data/types'
import { isDay, localToday } from '../lib/storeLogic'
import { IconButton, StatusBadge, btnPrimary, btnSecondary, formatDate, inputClass } from '../components/ui'

const today = () => localToday()

// Rough bounding box of Ethiopia, enough to catch typos in coordinates.
/** Puts a separate error on latitude and longitude when either is outside Ethiopia. */
function checkCoords(err: Errors, lat: number, lng: number) {
  if (!(lat >= 3 && lat <= 15)) err.lat = 'Latitude must be between 3 and 15 (inside Ethiopia).'
  if (!(lng >= 33 && lng <= 48)) err.lng = 'Longitude must be between 33 and 48 (inside Ethiopia).'
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {children}
      {error && <span className="mt-1 block text-xs text-rose-700">{error}</span>}
    </label>
  )
}

type Errors = Record<string, string>

function ProjectForm({ initial, onDone }: { initial: Project; onDone: () => void }) {
  const { saveProject } = useStore()
  const [p, setP] = useState(initial)
  const [errors, setErrors] = useState<Errors>({})
  const set = <K extends keyof Project>(k: K, v: Project[K]) => setP((x) => ({ ...x, [k]: v }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const err: Errors = {}
    if (p.name.trim().length < 3) err.name = 'Name needs at least 3 characters.'
    if (!p.place.trim()) err.place = 'Place is required.'
    if (!p.region.trim()) err.region = 'Region is required.'
    checkCoords(err, p.lat, p.lng)
    if (!isDay(p.startDate)) err.startDate = 'Choose a valid start date.'
    if (p.summary.trim().length < 10) err.summary = 'Add a short summary (10+ characters).'
    setErrors(err)
    if (Object.keys(err).length) return
    saveProject({ ...p, name: p.name.trim() })
    onDone()
  }

  return (
    <form onSubmit={submit} noValidate className="surface grid gap-4 p-6 sm:grid-cols-2">
      <h3 className="text-xl font-medium text-ink sm:col-span-2">{initial.name ? `Edit "${initial.name}"` : 'New project'}</h3>
      <Field label="Name" error={errors.name}>
        <input className={inputClass} value={p.name} onChange={(e) => set('name', e.target.value)} />
      </Field>
      <Field label="Lead organisation (fictional)">
        <input className={inputClass} value={p.lead} onChange={(e) => set('lead', e.target.value)} />
      </Field>
      <Field label="Category">
        <Select value={p.category} onChange={(v) => set('category', v)} options={CATEGORIES} />
      </Field>
      <Field label="Status">
        <Select value={p.status} onChange={(v) => set('status', v)} options={PROJECT_STATUSES} />
      </Field>
      <Field label="Place" error={errors.place}>
        <input className={inputClass} value={p.place} onChange={(e) => set('place', e.target.value)} />
      </Field>
      <Field label="Region" error={errors.region}>
        <input className={inputClass} value={p.region} onChange={(e) => set('region', e.target.value)} />
      </Field>
      <Field label="Latitude" error={errors.lat}>
        <input type="number" step="0.001" className={inputClass} value={p.lat} onChange={(e) => set('lat', Number(e.target.value))} />
      </Field>
      <Field label="Longitude" error={errors.lng}>
        <input type="number" step="0.001" className={inputClass} value={p.lng} onChange={(e) => set('lng', Number(e.target.value))} />
      </Field>
      <Field label="Target">
        <input className={inputClass} value={p.target} onChange={(e) => set('target', e.target.value)} placeholder="e.g. 5,000 seedlings" />
      </Field>
      <Field label="Start date" error={errors.startDate}>
        <input type="date" className={inputClass} value={p.startDate} onChange={(e) => set('startDate', e.target.value)} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="Summary" error={errors.summary}>
          <textarea rows={3} className={inputClass} value={p.summary} onChange={(e) => set('summary', e.target.value)} />
        </Field>
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <button className={btnPrimary}>Save project</button>
        <button type="button" className={btnSecondary} onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  )
}

function TreeForm({ initial, isNew, onDone }: { initial: Tree; isNew: boolean; onDone: () => void }) {
  const { saveTree, projects } = useStore()
  const [t, setT] = useState(initial)
  const [errors, setErrors] = useState<Errors>({})
  const set = <K extends keyof Tree>(k: K, v: Tree[K]) => setT((x) => ({ ...x, [k]: v }))

  const pickProject = (id: string) => {
    const p = projects.find((x) => x.id === id)
    // new trees start at the project's location; the user can fine tune it
    setT((x) => ({ ...x, projectId: id, ...(p && isNew ? { lat: p.lat, lng: p.lng, place: p.place } : {}) }))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const err: Errors = {}
    if (!t.species.trim()) err.species = 'Species is required.'
    if (!t.projectId) err.projectId = 'Choose a project.'
    if (!t.contributor.trim()) err.contributor = 'Add a fictional contributor name.'
    checkCoords(err, t.lat, t.lng)
    if (!isDay(t.plantedOn)) err.plantedOn = 'Choose a valid planting date.'
    else if (t.plantedOn > today()) err.plantedOn = 'Planting date cannot be in the future.'
    setErrors(err)
    if (Object.keys(err).length) return
    // a new tree's first monitoring entry is its planting record
    const history = isNew
      ? [{ date: t.plantedOn, health: t.status, note: 'Tree registered on E-GOX.', by: 'Dashboard' }]
      : t.history
    saveTree({ ...t, history })
    onDone()
  }

  return (
    <form onSubmit={submit} noValidate className="surface grid gap-4 p-6 sm:grid-cols-2">
      <h3 className="text-xl font-medium text-ink sm:col-span-2">
        {isNew ? `Register new tree ${t.id}` : `Edit tree ${t.id}`}
      </h3>
      <Field label="Species" error={errors.species}>
        <input className={inputClass} value={t.species} onChange={(e) => set('species', e.target.value)} placeholder="e.g. Cordia africana" />
      </Field>
      <Field label="Local name (optional)">
        <input className={inputClass} value={t.localName ?? ''} onChange={(e) => set('localName', e.target.value)} />
      </Field>
      <Field label="Project" error={errors.projectId}>
        <Select
          value={t.projectId}
          onChange={pickProject}
          options={[{ value: '', label: 'Choose a project' }, ...projects.map((p) => ({ value: p.id, label: p.name }))]}
        />
      </Field>
      <Field label="Contributor (fictional)" error={errors.contributor}>
        <input className={inputClass} value={t.contributor} onChange={(e) => set('contributor', e.target.value)} />
      </Field>
      <Field label="Planted on" error={errors.plantedOn}>
        <input type="date" max={today()} className={inputClass} value={t.plantedOn} onChange={(e) => set('plantedOn', e.target.value)} />
      </Field>
      <Field label="Status">
        <Select value={t.status} onChange={(v) => set('status', v)} options={TREE_STATUSES} />
      </Field>
      <Field label="Place">
        <input className={inputClass} value={t.place} onChange={(e) => set('place', e.target.value)} />
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Latitude" error={errors.lat}>
          <input type="number" step="0.001" className={inputClass} value={t.lat} onChange={(e) => set('lat', Number(e.target.value))} />
        </Field>
        <Field label="Longitude" error={errors.lng}>
          <input type="number" step="0.001" className={inputClass} value={t.lng} onChange={(e) => set('lng', Number(e.target.value))} />
        </Field>
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <button className={btnPrimary}>{isNew ? 'Register tree' : 'Save tree'}</button>
        <button type="button" className={btnSecondary} onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  )
}

function MonitoringForm({ tree, onDone }: { tree: Tree; onDone: () => void }) {
  const { addMonitoring } = useStore()
  const [health, setHealth] = useState<TreeStatus>(tree.status)
  const [height, setHeight] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(today())
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const h = height === '' ? undefined : Number(height)
    if (!date) return setError('Choose the date of the check.')
    if (date < tree.plantedOn) return setError('The check cannot be before the planting date.')
    if (date > today()) return setError('The check cannot be in the future.')
    if (h !== undefined && (!Number.isFinite(h) || h < 0 || h > 6000)) return setError('Height must be between 0 and 6000 cm.')
    if (!note.trim()) return setError('Add a short note about what you saw.')
    addMonitoring(tree.id, { date, health, note: note.trim(), by: 'Dashboard user', heightCm: h })
    onDone()
  }

  return (
    <form onSubmit={submit} noValidate className="surface grid gap-3 p-6 sm:grid-cols-4">
      <h3 className="text-xl font-medium text-ink sm:col-span-4">Log a monitoring check for {tree.id}</h3>
      <Field label="Date">
        <input type="date" max={today()} min={tree.plantedOn} className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Health">
        <Select value={health} onChange={setHealth} options={TREE_STATUSES} />
      </Field>
      <Field label="Height (cm, optional)">
        <input type="number" min={0} className={inputClass} value={height} onChange={(e) => setHeight(e.target.value)} />
      </Field>
      <Field label="Note" error={error}>
        <input className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. new leaves" />
      </Field>
      <div className="flex gap-2 sm:col-span-4">
        <button className={btnPrimary}>Add check</button>
        <button type="button" className={btnSecondary} onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  )
}

type Editing =
  | { kind: 'project'; value: Project }
  | { kind: 'tree'; value: Tree; isNew: boolean }
  | { kind: 'check'; value: Tree }
  | null

export default function Dashboard() {
  const store = useStore()
  const { projects, trees } = store
  const [tab, setTab] = useState<'projects' | 'trees'>('projects')
  const [editing, setEditing] = useState<Editing>(null)
  const [notice, setNotice] = useState('')

  // one timer at a time, so an older notice never clears a newer one
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const flash = (msg: string) => {
    setNotice(msg)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNotice(''), 3000)
  }
  const projectName = new Map(projects.map((p) => [p.id, p.name]))
  const done = (msg: string) => () => {
    setEditing(null)
    flash(msg)
  }

  const newProject = (): Project => ({
    // time plus a random part, so two quick submissions cannot collide (crypto.randomUUID needs https)
    id: `p-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    category: 'Reforestation',
    status: 'Planned',
    region: '',
    place: '',
    lat: 9.03,
    lng: 38.74,
    summary: '',
    target: '',
    startDate: today(),
    lead: '',
    updatedAt: '',
  })
  const newTree = (): Tree => ({
    id: store.nextTreeId(),
    species: '',
    projectId: '',
    plantedOn: today(),
    place: '',
    lat: 9.03,
    lng: 38.74,
    contributor: '',
    status: 'Seedling',
    history: [],
    updatedAt: '',
  })

  const tabClass = (t: string) =>
    `rounded-full px-4 py-2 text-sm font-medium transition ${tab === t ? 'bg-ink text-paper' : 'text-slate-600 hover:bg-paper-2'}`

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-medium text-ink sm:text-5xl">Manage projects and trees</h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Create and edit sample records and update their status. <strong>Local demo store:</strong> changes are saved
            only in this browser (localStorage). There is no login in this prototype.
          </p>
        </div>
        <button
          className={btnSecondary}
          onClick={() => {
            if (window.confirm('Reset all projects and trees to the original sample data?')) {
              store.reset()
              setEditing(null)
              flash('Demo data reset.')
            }
          }}
        >
          Reset demo data
        </button>
      </div>

      <p role="status" className="mt-3 min-h-6 text-sm font-medium text-moss">
        {notice}
      </p>

      <div className="mt-2 flex gap-2" role="group" aria-label="Record type">
        <button aria-pressed={tab === 'projects'} className={tabClass('projects')} onClick={() => { setTab('projects'); setEditing(null) }}>
          Projects ({projects.length})
        </button>
        <button aria-pressed={tab === 'trees'} className={tabClass('trees')} onClick={() => { setTab('trees'); setEditing(null) }}>
          Trees ({trees.length})
        </button>
      </div>

      <div className="mt-4">
        {editing?.kind === 'project' && <ProjectForm key={editing.value.id} initial={editing.value} onDone={done('Project saved.')} />}
        {editing?.kind === 'tree' && <TreeForm key={editing.value.id} initial={editing.value} isNew={editing.isNew} onDone={done('Tree saved.')} />}
        {editing?.kind === 'check' && <MonitoringForm key={editing.value.id} tree={editing.value} onDone={done('Monitoring check added. The tree status was updated.')} />}
      </div>

      {tab === 'projects' ? (
        <section className="mt-4">
          <button className={btnPrimary} onClick={() => setEditing({ kind: 'project', value: newProject() })}>
            + New project
          </button>
          <div className="surface mt-4 overflow-x-auto">
            <table className="w-full sm:min-w-[640px] text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="p-3">Project</th>
                  <th className="hidden sm:table-cell p-3">Category</th>
                  <th className="p-3">Status</th>
                  <th className="hidden sm:table-cell p-3">Updated</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/[0.06]">
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3">
                      <Link to={`/projects/${p.id}`} className="font-medium text-ink hover:text-moss">
                        {p.name}
                      </Link>
                      <div className="text-xs text-slate-500">{p.place}</div>
                    </td>
                    <td className="hidden sm:table-cell p-3 text-slate-600">{p.category}</td>
                    <td className="p-3">
                      <Select
                        aria-label={`Status of ${p.name}`}
                        className="!mt-0 w-28 sm:w-36"
                        value={p.status}
                        options={PROJECT_STATUSES}
                        onChange={(v) => {
                          store.saveProject({ ...p, status: v })
                          flash(`"${p.name}" is now ${v}.`)
                        }}
                      />
                    </td>
                    <td className="hidden sm:table-cell p-3 text-slate-500">{formatDate(p.updatedAt)}</td>
                    <td className="p-3 text-right"><div className="flex justify-end gap-1">
                      <IconButton icon="edit" label={`Edit ${p.name}`} onClick={() => setEditing({ kind: 'project', value: p })} />
                      <IconButton
                        icon="delete"
                        danger
                        label={`Delete ${p.name}`}
                        onClick={() => {
                          if (!window.confirm(`Delete "${p.name}"?`)) return
                          flash(store.deleteProject(p.id) ? 'Project deleted.' : 'This project has trees. Move or delete them first.')
                        }}
                      />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="mt-4">
          <button className={btnPrimary} onClick={() => setEditing({ kind: 'tree', value: newTree(), isNew: true })}>
            + Register tree
          </button>
          <div className="surface mt-4 overflow-x-auto">
            <table className="w-full sm:min-w-[640px] text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="p-3">Tree</th>
                  <th className="hidden sm:table-cell p-3">Project</th>
                  <th className="p-3">Status</th>
                  <th className="hidden sm:table-cell p-3">Checks</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/[0.06]">
                {trees.map((t) => (
                  <tr key={t.id}>
                    <td className="p-3">
                      <Link to={`/trees/${t.id}`} className="font-mono text-xs text-slate-500 hover:text-leaf">
                        {t.id}
                      </Link>
                      <div className="font-serif italic text-ink">{t.species}</div>
                    </td>
                    <td className="hidden sm:table-cell p-3 text-slate-600">{projectName.get(t.projectId) ?? 'None'}</td>
                    <td className="p-3">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="hidden sm:table-cell p-3 text-slate-600">{t.history.length}</td>
                    <td className="p-3 text-right"><div className="flex justify-end gap-1">
                      <IconButton icon="check" label={`Log a field check for ${t.id}`} onClick={() => setEditing({ kind: 'check', value: t })} />
                      <IconButton icon="edit" label={`Edit ${t.id}`} onClick={() => setEditing({ kind: 'tree', value: t, isNew: false })} />
                      <IconButton
                        icon="delete"
                        danger
                        label={`Delete ${t.id}`}
                        onClick={() => {
                          if (!window.confirm(`Delete tree ${t.id}?`)) return
                          store.deleteTree(t.id)
                          flash('Tree deleted.')
                        }}
                      />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}

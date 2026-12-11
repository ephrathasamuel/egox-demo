import { seedProjects, seedTrees } from '../data/seed'
import { CATEGORIES, PROJECT_STATUSES, TREE_STATUSES, type Category, type MonitoringEntry, type Project, type Tree } from '../data/types'

// Pure data rules, kept free of React so they can be unit tested.

export interface Data {
  projects: Project[]
  trees: Tree[]
  /** Highest tree number ever issued. Never goes down, so a deleted tree's ID is never reused. */
  treeSeq: number
}

const treeNumber = (id: string) => Number(id.split('-').pop()) || 0

export function seedData(): Data {
  return {
    // copies, so nothing done to the live data can change the seed a reset restores
    projects: seedProjects.map((p) => ({ ...p })),
    trees: seedTrees.map((t) => ({ ...t, history: t.history.map((h) => ({ ...h })) })),
    treeSeq: seedTrees.reduce((m, t) => Math.max(m, treeNumber(t.id)), 0),
  }
}

const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const isStr = (v: unknown) => typeof v === 'string'
const allStr = (x: object, keys: string[]) => keys.every((k) => isStr((x as Record<string, unknown>)[k]))
/** A real calendar day as YYYY-MM-DD (rejects 2026-02-30). Shared by the dashboard forms. */
export const isDay = (v: unknown): v is string => {
  if (!isStr(v) || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}
const isTime = (v: unknown) =>
  isStr(v) && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(v) && isDay(v.slice(0, 10)) && !isNaN(Date.parse(v))
// same bounds the dashboard enforces: inside Ethiopia
const inEthiopia = (lat: unknown, lng: unknown) => isNum(lat) && isNum(lng) && (lat as number) >= 3 && (lat as number) <= 15 && (lng as number) >= 33 && (lng as number) <= 48

function isProject(p: unknown): p is Project {
  const x = p as Project
  return (
    !!x && allStr(x, ['id', 'name', 'region', 'place', 'summary', 'target', 'startDate', 'lead', 'updatedAt']) &&
    x.name.trim() !== '' && isDay(x.startDate) && isTime(x.updatedAt) && inEthiopia(x.lat, x.lng) &&
    CATEGORIES.includes(x.category) && PROJECT_STATUSES.includes(x.status)
  )
}

function isEntry(e: unknown): e is MonitoringEntry {
  const x = e as MonitoringEntry
  return (
    !!x && allStr(x, ['note', 'by']) && isDay(x.date) && TREE_STATUSES.includes(x.health) &&
    (x.heightCm == null || (isNum(x.heightCm) && x.heightCm >= 0 && x.heightCm <= 6000))
  )
}

function isTree(t: unknown): t is Tree {
  const x = t as Tree
  return (
    !!x && allStr(x, ['id', 'species', 'projectId', 'plantedOn', 'place', 'contributor', 'updatedAt']) &&
    /^EGX-T-\d{4,}$/.test(x.id) && isDay(x.plantedOn) && isTime(x.updatedAt) &&
    (x.localName == null || isStr(x.localName)) && inEthiopia(x.lat, x.lng) &&
    TREE_STATUSES.includes(x.status) && Array.isArray(x.history) && x.history.every(isEntry)
  )
}

/** Newest monitoring entry, found in one pass (no copy or sort). */
export const latestCheck = (t: Tree) =>
  t.history.reduce<MonitoringEntry | undefined>((a, e) => (!a || e.date > a.date ? e : a), undefined)

/** Accepts stored JSON only if every record has the fields the pages rely on. */
export function parseStored(raw: string | null): Data | null {
  if (!raw) return null
  try {
    const d = JSON.parse(raw) as Data
    if (!Array.isArray(d.projects) || !Array.isArray(d.trees)) return null
    if (!d.projects.every(isProject) || !d.trees.every(isTree)) return null
    // relationships: unique IDs, every tree belongs to an existing project
    const projectIds = new Set(d.projects.map((p) => p.id))
    const treeIds = new Set(d.trees.map((t) => t.id))
    if (projectIds.size !== d.projects.length || treeIds.size !== d.trees.length) return null
    if (!d.trees.every((t) => projectIds.has(t.projectId))) return null
    const maxId = d.trees.reduce((m, t) => Math.max(m, treeNumber(t.id)), 0)
    if (!Number.isInteger(d.treeSeq) || d.treeSeq < 0) return null
    return { ...d, treeSeq: Math.max(d.treeSeq, maxId) }
  } catch {
    return null
  }
}

export function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  const i = list.findIndex((x) => x.id === item.id)
  if (i === -1) return [item, ...list]
  const copy = list.slice()
  copy[i] = item
  return copy
}

export const formatTreeId = (n: number) => `EGX-T-${String(n).padStart(4, '0')}`

export function saveTree(d: Data, t: Tree, now: string): Data {
  return { ...d, trees: upsert(d.trees, { ...t, updatedAt: now }), treeSeq: Math.max(d.treeSeq, treeNumber(t.id)) }
}

export function addMonitoring(d: Data, treeId: string, entry: MonitoringEntry, now: string): Data {
  return {
    ...d,
    trees: d.trees.map((t) =>
      t.id === treeId ? { ...t, status: entry.health, history: [...t.history, entry], updatedAt: now } : t,
    ),
  }
}

/** A project that still has trees cannot be deleted, so no tree loses its project. */
export function canDeleteProject(d: Data, id: string) {
  return !d.trees.some((t) => t.projectId === id)
}

/** The device's local calendar date (not UTC), so "today" does not jump a day around midnight. */
export function localToday(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Number of projects per category, in one pass. */
export function categoryCounts(projects: { category: Category }[]) {
  const n = new Map<Category, number>()
  for (const p of projects) n.set(p.category, (n.get(p.category) ?? 0) + 1)
  return n
}

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { MonitoringEntry, Project, Tree } from '../data/types'
import * as L from './storeLogic'

// Demo store: everything lives in this browser's localStorage under one key.
// Swapping this file for API calls is the main step to a real backend; pages
// only use the hook below, never localStorage directly. The rules themselves
// live in storeLogic.ts so they can be tested without React.

// v3: sample sites moved onto open, degraded land (checked on satellite imagery)
const KEY = 'egox-demo-store-v3'

function load(): L.Data {
  try {
    return L.parseStored(localStorage.getItem(KEY)) ?? L.seedData()
  } catch {
    return L.seedData() // storage blocked
  }
}

interface Store {
  projects: Project[]
  trees: Tree[]
  saveProject: (p: Project) => void
  saveTree: (t: Tree) => void
  addMonitoring: (treeId: string, entry: MonitoringEntry) => void
  deleteProject: (id: string) => boolean
  deleteTree: (id: string) => void
  reset: () => void
  nextTreeId: () => string
}

const Ctx = createContext<Store | null>(null)

const now = () => new Date().toISOString()

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<L.Data>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data))
    } catch {
      // storage full or disabled: the app still works for this session
    }
  }, [data])

  const store = useMemo<Store>(
    () => ({
      projects: data.projects,
      trees: data.trees,
      saveProject: (p) => setData((d) => ({ ...d, projects: L.upsert(d.projects, { ...p, updatedAt: now() }) })),
      saveTree: (t) => setData((d) => L.saveTree(d, t, now())),
      addMonitoring: (treeId, entry) => setData((d) => L.addMonitoring(d, treeId, entry, now())),
      deleteProject: (id) => {
        if (!L.canDeleteProject(data, id)) return false
        setData((d) => ({ ...d, projects: d.projects.filter((p) => p.id !== id) }))
        return true
      },
      deleteTree: (id) => setData((d) => ({ ...d, trees: d.trees.filter((t) => t.id !== id) })),
      reset: () => setData(L.seedData()),
      nextTreeId: () => L.formatTreeId(data.treeSeq + 1),
    }),
    [data],
  )

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}

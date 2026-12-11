export const CATEGORIES = [
  'Reforestation',
  'Agroforestry',
  'Watershed',
  'Clean energy',
  'Urban greening',
  'Waste & circularity',
] as const
export type Category = (typeof CATEGORIES)[number]

export const PROJECT_STATUSES = ['Planned', 'Active', 'Completed', 'Paused'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export const TREE_STATUSES = ['Seedling', 'Growing', 'Established', 'Needs care', 'Lost'] as const
export type TreeStatus = (typeof TREE_STATUSES)[number]

export interface Project {
  id: string
  name: string
  category: Category
  status: ProjectStatus
  region: string
  place: string
  lat: number
  lng: number
  summary: string
  /** Planned target, e.g. number of trees or hectares. Free text keeps the model simple. */
  target: string
  startDate: string // ISO date
  lead: string // fictional organisation
  updatedAt: string // ISO timestamp
}

export interface MonitoringEntry {
  date: string // ISO date
  heightCm?: number
  health: TreeStatus
  note: string
  by: string
}

export interface Tree {
  id: string // e.g. EGX-T-0001, encoded in the QR code
  species: string
  localName?: string
  projectId: string
  plantedOn: string // ISO date
  place: string
  lat: number
  lng: number
  contributor: string // fictional
  status: TreeStatus
  history: MonitoringEntry[]
  updatedAt: string
}

export interface KnowledgeEntry {
  id: string // KB-01 ...
  topic: string
  question: string
  answer: string
  keywords: string[]
  source: string
  /** Optional link inside the app that helps the user act on the answer. */
  related?: { label: string; to: string }
}

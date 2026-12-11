import { describe, expect, it } from 'vitest'
import * as L from '../storeLogic'
import type { Tree } from '../../data/types'

const newTree = (id: string): Tree => ({
  id, species: 'Cordia africana', projectId: 'p-jimma', plantedOn: '2026-01-01', place: 'x',
  lat: 7.6, lng: 36.8, contributor: 'Test (fictional)', status: 'Seedling', history: [], updatedAt: '',
})

describe('store rules', () => {
  it('never reuses a tree ID after the newest tree is deleted', () => {
    let d = L.seedData()
    const id = L.formatTreeId(d.treeSeq + 1)
    d = L.saveTree(d, newTree(id), 'now')
    d = { ...d, trees: d.trees.filter((t) => t.id !== id) }
    expect(L.formatTreeId(d.treeSeq + 1)).not.toBe(id)
  })

  it('logging a check appends history and updates status', () => {
    const d = L.seedData()
    const t = d.trees[0]
    const next = L.addMonitoring(d, t.id, { date: '2026-12-01', health: 'Needs care', note: 'dry', by: 'test' }, 'now')
    const updated = next.trees.find((x) => x.id === t.id)!
    expect(updated.history).toHaveLength(t.history.length + 1)
    expect(updated.status).toBe('Needs care')
  })

  it('blocks deleting a project that still has trees', () => {
    const d = L.seedData()
    expect(L.canDeleteProject(d, 'p-entoto')).toBe(false)
    expect(L.canDeleteProject(d, 'p-tana')).toBe(true)
  })

  it('rejects corrupt or malformed stored data', () => {
    expect(L.parseStored('not json')).toBeNull()
    expect(L.parseStored('{"projects":[{"id":1}],"trees":[]}')).toBeNull()
    expect(L.parseStored(JSON.stringify(L.seedData()))).not.toBeNull()
  })

  it('uses the local calendar date', () => {
    expect(L.localToday(new Date(2026, 11, 11, 1, 30))).toBe('2026-12-11')
  })

  it('rejects stored records with an unknown category or a broken check', () => {
    const d = L.seedData()
    const badCategory = { ...d, projects: [{ ...d.projects[0], category: 'Mining' }, ...d.projects.slice(1)] }
    expect(L.parseStored(JSON.stringify(badCategory))).toBeNull()
    const t = d.trees[0]
    const badCheck = { ...d, trees: [{ ...t, history: [{ date: '2026-01-01' }] }, ...d.trees.slice(1)] }
    expect(L.parseStored(JSON.stringify(badCheck))).toBeNull()
    expect(L.parseStored(JSON.stringify(d))).not.toBeNull()
  })

  it('finds the newest check regardless of order', () => {
    const t = L.seedData().trees[0]
    const shuffled = { ...t, history: [...t.history].reverse() }
    const newest = [...t.history].sort((a, b) => b.date.localeCompare(a.date))[0]
    expect(L.latestCheck(shuffled)).toEqual(newest)
  })

  it('rejects duplicate IDs and trees whose project is missing', () => {
    const d = L.seedData()
    const dup = { ...d, trees: [...d.trees, d.trees[0]] }
    expect(L.parseStored(JSON.stringify(dup))).toBeNull()
    const orphan = { ...d, trees: [{ ...d.trees[0], projectId: 'p-gone' }, ...d.trees.slice(1)] }
    expect(L.parseStored(JSON.stringify(orphan))).toBeNull()
  })

  it('rejects bad values: tree number, dates, coordinates, duplicate projects', () => {
    const d = L.seedData()
    const bad = [
      { ...d, treeSeq: -1 },
      { ...d, treeSeq: 2.5 },
      { ...d, trees: [{ ...d.trees[0], plantedOn: 'yesterday' }, ...d.trees.slice(1)] },
      { ...d, projects: [{ ...d.projects[0], lat: 40 }, ...d.projects.slice(1)] },
      { ...d, projects: [...d.projects, d.projects[0]] },
      { ...d, projects: [{ ...d.projects[0], updatedAt: '2026-02-30T09:00:00.000Z' }, ...d.projects.slice(1)] },
    ]
    for (const b of bad) expect(L.parseStored(JSON.stringify(b))).toBeNull()
  })

  it('gives a fresh copy of the seed each time', () => {
    const a = L.seedData()
    a.trees[0].history.push({ date: '2026-12-01', health: 'Growing', note: 'x', by: 'y' })
    expect(L.seedData().trees[0].history.length).toBe(a.trees[0].history.length - 1)
  })

  it('accepts real calendar days only', () => {
    expect(L.isDay('2026-02-28')).toBe(true)
    expect(L.isDay('2026-02-30')).toBe(false)
    expect(L.isDay('')).toBe(false)
  })
})

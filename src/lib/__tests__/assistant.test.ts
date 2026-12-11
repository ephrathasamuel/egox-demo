import { describe, expect, it } from 'vitest'
import { ask } from '../assistant'

describe('mock assistant', () => {
  it.each([
    ['How do trees help with climate change?', 'KB-02'],
    ['When is the best time to plant?', 'KB-05'],
    ['When should I plant?', 'KB-05'],
    ['When should I plant seedlings?', 'KB-05'],
    ['Which native trees are used?', 'KB-03'],
    ['How does the QR code work?', 'KB-10'],
    ['eucalyptus', 'KB-04'],
  ])('answers "%s" from %s', (q, id) => {
    const r = ask(q)
    expect(r.kind).toBe('answer')
    expect(r.entry?.id).toBe(id)
    expect(r.entry?.source).toMatch(/sample knowledge base/i)
  })

  it.each(['What is the price of carbon credits?', 'carbon carbon carbon credits price', 'Who won the football match?', '', '???'])(
    'refuses "%s" instead of guessing',
    (q) => expect(ask(q).kind).toBe('unknown'),
  )
})

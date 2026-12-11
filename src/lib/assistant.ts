import { knowledgeBase } from '../data/knowledge'
import type { KnowledgeEntry } from '../data/types'

// Mock assistant: no AI model or API key. It ranks the sample knowledge base by
// keyword overlap and refuses when nothing matches well enough. This keeps
// answers traceable to a labelled source, which the brief asks for.

const STOPWORDS = new Set(
  'a an the is are was were be to of in on for and or with do does did i you we it this that what which how why when where can my me our your about there'.split(' '),
)

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
}

export interface AssistantReply {
  kind: 'answer' | 'unknown'
  entry?: KnowledgeEntry
  confidence: number // 0..1, shown to the user
  alsoSee: KnowledgeEntry[]
}

// Returns the share of question words found in the entry's keywords, and the raw hit count.
function score(tokens: string[], entry: KnowledgeEntry): { s: number; hits: number } {
  if (tokens.length === 0) return { s: 0, hits: 0 }
  const keys = new Set(entry.keywords.flatMap((k) => k.split(' ')))
  let hits = 0
  for (const t of tokens) {
    // match plural or singular forms too (tree/trees)
    if (keys.has(t) || keys.has(t.replace(/s$/, '')) || keys.has(t + 's')) hits++
  }
  return { s: hits / tokens.length, hits }
}

const THRESHOLD = 0.34
// A single shared word is not enough for longer questions: "price of carbon credits"
// shares only "carbon" with the trees entry and must be refused.
const minHits = (tokenCount: number) => Math.min(2, tokenCount)

export function ask(question: string): AssistantReply {
  // each distinct word counts once, so repeating a word cannot inflate the match
  const tokens = [...new Set(tokenize(question))]
  const ranked = knowledgeBase
    .map((entry) => ({ entry, ...score(tokens, entry) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s)

  const best = ranked[0]
  if (!best || best.s < THRESHOLD || best.hits < minHits(tokens.length)) {
    return {
      kind: 'unknown',
      confidence: best?.s ?? 0,
      alsoSee: ranked.slice(0, 3).map((r) => r.entry),
    }
  }
  return {
    kind: 'answer',
    entry: best.entry,
    confidence: Math.min(1, best.s),
    alsoSee: ranked.slice(1, 3).map((r) => r.entry),
  }
}

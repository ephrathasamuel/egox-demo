import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ask, type AssistantReply } from '../lib/assistant'
import { knowledgeBase } from '../data/knowledge'
import { btnPrimary, inputClass } from '../components/ui'

interface Message {
  id: number
  role: 'user' | 'bot'
  text: string
  reply?: AssistantReply
}

const SUGGESTIONS = [
  'How do trees help with climate change?',
  'When is the best time to plant?',
  'Which native trees are used?',
  'How does the QR code work?',
  'What is the price of carbon credits?',
]

let nextId = 1

export default function Assistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: 'bot',
      text: 'Hi! I answer climate questions from a small sample knowledge base of 12 entries. Every answer shows its source, and I will tell you when I don\'t know.',
    },
  ])
  const [input, setInput] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const [params, setParams] = useSearchParams()
  const asked = useRef(false)

  // scroll the conversation box only (not the page), and only once there is a question
  useEffect(() => {
    const el = logRef.current
    if (el && messages.length > 1) el.scrollTop = el.scrollHeight
  }, [messages])

  const send = (text: string) => {
    const q = text.trim()
    if (!q) return
    const reply = ask(q)
    setMessages((m) => [
      ...m,
      { id: nextId++, role: 'user', text: q },
      {
        id: nextId++,
        role: 'bot',
        text:
          reply.kind === 'answer'
            ? reply.entry!.answer
            : "I don't know the answer to that. It isn't covered by my sample knowledge base, and I won't guess.",
        reply,
      },
    ])
    setInput('')
  }

  // a question passed from the landing page (?q=...) is asked once on arrival
  useEffect(() => {
    const q = params.get('q')
    if (q && !asked.current) {
      asked.current = true
      send(q)
      setParams({}, { replace: true })
    }
  })

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-4xl font-medium text-ink sm:text-5xl">Ask before you plant</h1>
        <span className="rounded-full bg-cherry/10 px-2.5 py-0.5 text-xs font-medium text-cherry">
          Mock assistant · no AI model · sample knowledge base
        </span>
      </div>
      <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-600">
        This demo matches your question against {knowledgeBase.length} written entries by keywords. It does not use an AI
        model or the internet, so answers are limited but always traceable.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_300px]">
        <section aria-label="Conversation" className="surface flex h-[65vh] min-h-[420px] flex-col overflow-hidden">
          <div ref={logRef} className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
            {messages.map((m) =>
              m.role === 'user' ? (
                <div key={m.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-paper">
                  {m.text}
                </div>
              ) : (
                <div key={m.id} className="max-w-[90%] rounded-2xl rounded-bl-md bg-paper px-4 py-3">
                  <p className="text-slate-800">{m.text}</p>
                  {m.reply?.kind === 'answer' && m.reply.entry && (
                    <div className="mt-3 border-t border-ink/[0.07] pt-2 text-xs text-slate-500">
                      <p>
                        <span className="font-semibold text-slate-700">Source:</span> {m.reply.entry.id} "{m.reply.entry.topic}",{' '}
                        {m.reply.entry.source}
                      </p>
                      <p>Keyword match: {Math.round(m.reply.confidence * 100)}% of your words (a text match, not a certainty score)</p>
                      {m.reply.entry.related && (
                        <Link to={m.reply.entry.related.to} className="mt-1 inline-block font-medium text-moss hover:underline">
                          {m.reply.entry.related.label} →
                        </Link>
                      )}
                    </div>
                  )}
                  {m.reply && m.reply.alsoSee.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <span className="text-xs text-slate-500">{m.reply.kind === 'unknown' ? 'Closest topics I do know:' : 'Related:'}</span>
                      {m.reply.alsoSee.map((e) => (
                        <button key={e.id} onClick={() => send(e.question)} className="rounded-full bg-moss/10 px-3 py-1 text-xs font-medium text-moss transition hover:bg-moss/20">
                          {e.question}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-ink/[0.06] px-4 pt-3">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="rounded-full bg-paper px-3 py-1.5 text-xs text-slate-700 transition hover:bg-paper-2">
                {s}
              </button>
            ))}
          </div>
          <form
            className="flex gap-2 p-4"
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
          >
            <label htmlFor="ask" className="sr-only">
              Your question
            </label>
            <input id="ask" className={`${inputClass} mt-0`} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about trees, soil, energy..." autoComplete="off" />
            <button className={btnPrimary} disabled={!input.trim()}>
              Ask
            </button>
          </form>
        </section>

        <aside>
          <h2 className="text-xl font-medium text-ink">What I know</h2>
          <p className="mt-1 text-xs text-slate-500">The full sample knowledge base. Tap a topic to ask it.</p>
          <ul className="mt-3 space-y-1">
            {knowledgeBase.map((e) => (
              <li key={e.id}>
                <button onClick={() => send(e.question)} className="w-full rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white hover:shadow-sm">
                  <span className="font-mono text-xs text-slate-400">{e.id}</span> <span className="text-slate-700">{e.topic}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}

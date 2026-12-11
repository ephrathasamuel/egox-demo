import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

/*
  A styled dropdown. The native <select> list is drawn by the operating system and
  cannot be rounded or themed, so this renders its own list with the listbox pattern:
  arrow keys, Home/End, Enter or Space to choose, Escape to close, type a letter to jump.
  Put it inside a <label> to give it a name (a button is labelable).
*/
type Option<T extends string> = T | { value: T; label: string }

export default function Select<T extends string>({
  value,
  onChange,
  options,
  className = '',
  ...aria
}: {
  value: T
  onChange: (value: T) => void
  options: readonly Option<T>[]
  className?: string
  'aria-label'?: string
}) {
  const opts = useMemo(() => options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o)), [options])
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const id = useId()
  const current = opts.find((o) => o.value === value) ?? opts[0]

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const show = () => {
    setActive(Math.max(0, opts.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const choose = (i: number) => {
    onChange(opts[i].value)
    setOpen(false)
    button.current?.focus()
  }

  const onKey = (e: KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        show()
      }
      return
    }
    const last = opts.length - 1
    if (e.key === 'ArrowDown') setActive((a) => Math.min(last, a + 1))
    else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1))
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(last)
    else if (e.key === 'Enter' || e.key === ' ') choose(active)
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
      if (e.key === 'Tab') return
    } else if (e.key.length === 1) {
      const i = opts.findIndex((o, k) => k > active && o.label.toLowerCase().startsWith(e.key.toLowerCase()))
      const j = i >= 0 ? i : opts.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()))
      if (j >= 0) setActive(j)
      return
    } else return
    e.preventDefault()
  }

  return (
    <div ref={wrap} className={`relative mt-1 ${className}`}>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        {...aria}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm text-ink shadow-[inset_0_1px_2px_rgb(31_38_32/0.04)] transition focus:outline-none focus-visible:border-moss/60 focus-visible:ring-4 focus-visible:ring-moss/15 ${
          open ? 'border-moss/60 ring-4 ring-moss/15' : 'border-ink/12'
        }`}
      >
        <span className="truncate font-normal">{current?.label}</span>
        <svg viewBox="0 0 16 16" className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden>
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={list}
          id={id}
          role="listbox"
          tabIndex={-1}
          // inside a <label>, a click would otherwise be forwarded to the button and reopen the list
          onClick={(e) => e.preventDefault()}
          className="absolute left-0 right-0 z-[1200] mt-2 max-h-64 overflow-auto rounded-2xl bg-white p-1.5 shadow-md ring-1 ring-ink/10"
        >
          {opts.map((o, i) => {
            const selected = o.value === value
            return (
              <li
                key={o.value}
                id={`${id}-${i}`}
                data-i={i}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-normal transition-colors ${
                  i === active ? 'bg-paper text-ink' : 'text-slate-700'
                } ${selected ? 'font-medium text-moss' : ''}`}
              >
                {o.label}
                {selected && (
                  <svg viewBox="0 0 16 16" className="h-4 w-4 text-moss" aria-hidden>
                    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

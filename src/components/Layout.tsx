import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import Logo from './Logo'

const NAV = [
  { to: '/projects', label: 'Projects' },
  { to: '/map', label: 'Map' },
  { to: '/trees', label: 'Trees' },
  { to: '/assistant', label: 'Assistant' },
  { to: '/dashboard', label: 'Dashboard' },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  // go to the top on every page change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-1.5 text-sm transition ${
      isActive ? 'bg-ink text-paper' : 'text-slate-600 hover:bg-paper-2 hover:text-ink'
    }`

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        onClick={(e) => {
          // with hash routing a plain #main link would change the route, so move focus by hand
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[2000] focus:bg-paper focus:px-3 focus:py-2">
        Skip to content
      </a>
      <nav className="no-print sticky top-0 z-[1000] border-b border-ink/[0.07] bg-paper/80 backdrop-blur-md" aria-label="Main">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <NavLink to="/" className="flex items-center gap-2 text-moss">
            <Logo />
            <span className="font-serif text-xl font-medium tracking-tight text-ink">E-GOX</span>
          </NavLink>
          <button
            className="p-2 text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <div className="hidden gap-1 md:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={linkClass}>
                {n.label}
              </NavLink>
            ))}
          </div>
        </div>
        {open && (
          <div id="mobile-nav" className="flex flex-col gap-1 border-t border-ink/[0.07] px-4 pb-4 pt-2 md:hidden">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className={linkClass} onClick={() => setOpen(false)}>
                {n.label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>
      <footer className="no-print mt-8 bg-paper-2/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:justify-between sm:px-6">
          <p>
            <span className="font-serif font-medium text-ink">E-GOX</span> Ethiopia Green Opportunity Exchange, demo prototype.
          </p>
          <p>Sample data only. No institutional endorsement is claimed.</p>
        </div>
      </footer>
    </div>
  )
}

/** E-GOX mark: a leaf whose midrib is a path, the same idea as the landing scene. */
export default function Logo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 2C25 9 27 19 16 30 5 19 7 9 16 2Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M16 6v24M16 13l-4-3M16 13l4-3M16 19l-5-3.5M16 19l5-3.5M16 25l-4-3M16 25l4-3" stroke="currentColor" strokeWidth="1.2" fill="none" />
    </svg>
  )
}

import { useEffect, useRef, useState } from 'react'

/**
 * Returns a ref and whether the element has come into view (once). Uses a scroll
 * check rather than IntersectionObserver, whose callbacks did not arrive in our
 * embedded test browser and left content hidden.
 */
export function useReveal<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (seen) return
    let frame = 0
    const check = () => {
      frame = 0
      const el = ref.current
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.88) setSeen(true)
    }
    // at most one layout read per frame while scrolling; the listener goes once revealed
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [seen])
  return [ref, seen] as const
}

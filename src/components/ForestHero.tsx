import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

/*
  Landing scene: a highland forest split by a path. Scrolling walks the viewer into
  the gap; the forest parts and fades, the path narrows into a single line, and that
  line becomes the midrib of a leaf.

  How it works: the section is tall (sticky stage inside). One passive scroll listener
  turns the scroll position into p (0..1) and writes SVG attributes directly through
  refs, once per animation frame. No animation library and no React re-render per
  frame, so it stays smooth on low end phones. The scene is decorative (aria-hidden);
  the heading and links are ordinary DOM. With prefers-reduced-motion the final leaf
  is shown still and the section is not tall.
*/

const W = 1600
const H = 1000
const VX = 800 // vanishing point x
const HORIZON = 560

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t) // smoothstep
const seg = (p: number, from: number, to: number) => ease(clamp((p - from) / (to - from)))

// Blend two hex colours, used to turn the pale path into the green midrib.
function mix(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`
}

// Small seeded random, so the forest looks the same on every visit.
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

// Half width of the path at a given height on screen (it widens toward the viewer).
const pathHalf = (y: number) => 6 + ((y - HORIZON) / (H - HORIZON)) * 290

/*
  Trees are drawn from many soft, slightly ragged leaf clumps in three tones
  (shadow, body, sunlit side), so they read as foliage rather than flat icons.
  Species are ones you meet in the Ethiopian highlands and Rift Valley:
  African juniper (tall narrow), Acacia abyssinica (flat umbrella crown),
  Podocarpus / Cordia (rounded broadleaf) and the candelabra euphorbia.
  Far layers use fewer clumps and tones, which keeps the SVG small.
*/
type Kind = 'juniper' | 'acacia' | 'broadleaf' | 'euphorbia'
type Tones = {
  trunk: string[]; dark: string[]; mid: string[]; light: string[]; arm: string[]; armLight: string[]
  shadow: string[]; markDark: string[]; markLight: string[]
  box: { x0: number; y0: number; x1: number; y1: number }
}
type Detail = { pts: number; tones: 1 | 2 | 3 }
const R = Math.round

function blob(out: string[], cx: number, cy: number, rx: number, ry: number, r: () => number, n: number, jag: number) {
  const pts: [number, number][] = []
  const off = r() * Math.PI * 2
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * Math.PI * 2
    const k = 1 - jag * r()
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k])
  }
  const mid = (i: number) => {
    const a = pts[i]
    const b = pts[(i + 1) % n]
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  }
  const m0 = mid(n - 1)
  let d = `M${R(m0[0])} ${R(m0[1])}`
  for (let i = 0; i < n; i++) {
    const m = mid(i)
    d += `Q${R(pts[i][0])} ${R(pts[i][1])} ${R(m[0])} ${R(m[1])}`
  }
  out.push(d + 'Z')
}

// A tapered limb (trunk or branch) as a four point polygon.
function limb(out: string[], x1: number, y1: number, x2: number, y2: number, w1: number, w2: number) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const nx = -(y2 - y1) / len
  const ny = (x2 - x1) / len
  out.push(
    `M${R(x1 + nx * w1)} ${R(y1 + ny * w1)}L${R(x2 + nx * w2)} ${R(y2 + ny * w2)}L${R(x2 - nx * w2)} ${R(y2 - ny * w2)}L${R(x1 - nx * w1)} ${R(y1 - ny * w1)}Z`,
  )
}

// One leaf clump: shadow below right, body, sunlit patch above left.
function clump(T: Tones, cx: number, cy: number, rx: number, ry: number, r: () => number, det: Detail) {
  if (det.tones > 1) blob(T.dark, cx + rx * 0.12, cy + ry * 0.22, rx, ry, r, det.pts, 0.22)
  blob(T.mid, cx, cy, rx * 0.94, ry * 0.9, r, det.pts, 0.24)
  if (det.tones > 2) blob(T.light, cx - rx * 0.3, cy - ry * 0.34, rx * 0.5, ry * 0.42, r, Math.max(7, det.pts - 4), 0.3)
  if (det.tones > 1) leafMarks(T, cx, cy, rx, ry, r, det.tones > 2 ? 1 : 0.45)
}

/*
  Small leaf marks scattered over a clump: sunlit ones top left, shaded ones bottom right,
  some just past the edge so the outline reads as foliage. Each mark is a tiny diamond
  (cheap to draw); the layer is rasterised once anyway, so their number does not affect scrolling.
*/
function leafMarks(T: Tones, cx: number, cy: number, rx: number, ry: number, r: () => number, density: number) {
  const size = Math.max(1.6, Math.min(rx, ry) * 0.13)
  const n = Math.round(Math.min(90, ((rx * ry) / (size * size)) * 0.5) * density)
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2
    const d = Math.sqrt(r()) * 1.08
    const u = Math.cos(a) * d
    const v = Math.sin(a) * d
    const lit = u * 0.5 + v
    const out = lit < -0.25 ? T.markLight : lit > 0.3 ? T.markDark : r() < 0.5 ? T.markDark : null
    if (!out) continue
    const x = cx + u * rx
    const y = cy + v * ry
    const len = size * (0.7 + r() * 0.8)
    const ang = -0.6 + r() * 1.2 - (u > 0 ? 0.5 : -0.5)
    const dx = Math.cos(ang - Math.PI / 2) * len
    const dy = Math.sin(ang - Math.PI / 2) * len
    const wx = -dy * 0.32
    const wy = dx * 0.32
    out.push(`M${(x - dx / 2).toFixed(1)} ${(y - dy / 2).toFixed(1)}l${(dx / 2 + wx).toFixed(1)} ${(dy / 2 + wy).toFixed(1)}l${(dx / 2 - wx).toFixed(1)} ${(dy / 2 - wy).toFixed(1)}l${(-dx / 2 - wx).toFixed(1)} ${(-dy / 2 - wy).toFixed(1)}Z`)
  }
}

function drawTree(T: Tones, kind: Kind, x: number, y: number, h: number, r: () => number, det: Detail) {
  const full = det.tones > 2
  const half = h * (kind === 'acacia' ? 0.75 : 0.5)
  T.box.x0 = Math.min(T.box.x0, x - half)
  T.box.x1 = Math.max(T.box.x1, x + half)
  T.box.y0 = Math.min(T.box.y0, y - h * 1.08)
  T.box.y1 = Math.max(T.box.y1, y + h * 0.06)
  // soft ground shadow, cast slightly to the right (light from the upper left)
  if (det.tones > 1) blob(T.shadow, x + h * 0.12, y + h * 0.012, half * 0.9, h * 0.035, r, 10, 0.1)
  if (kind === 'juniper') {
    limb(T.trunk, x, y, x, y - h * 0.5, h * 0.035, h * 0.018)
    const n = full ? 11 : 5
    const w = h * 0.36
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1)
      const spread = w * Math.pow(1 - t, 0.9) * 0.5 + h * 0.03
      const cx = x + (r() - 0.5) * spread * 0.9
      const rx = spread * (0.55 + r() * 0.35)
      clump(T, cx, y - h * (0.16 + 0.8 * t) + (r() - 0.5) * h * 0.03, rx, h * (0.07 + r() * 0.04), r, det)
    }
  } else if (kind === 'acacia') {
    const w = h * 1.2
    const top = y - h * 0.86
    const fx = x + h * 0.03
    const fy = y - h * 0.48
    limb(T.trunk, x, y, fx, fy, h * 0.04, h * 0.03)
    for (const dx of [-0.34, -0.1, 0.12, 0.36]) limb(T.trunk, fx, fy, x + dx * w, top + h * 0.07, h * 0.024, h * 0.01)
    const m = full ? 6 : 3
    for (let i = 0; i < m; i++) {
      const t = i / (m - 1)
      clump(T, x + (t - 0.5) * w * 0.82, top + Math.abs(t - 0.5) * h * 0.07 + (r() - 0.5) * h * 0.03, w * (0.16 + r() * 0.05), h * 0.075, r, det)
    }
    if (full) for (let i = 0; i < 3; i++) clump(T, x + (i - 1) * w * 0.24, top - h * 0.05, w * 0.15, h * 0.06, r, det)
  } else if (kind === 'broadleaf') {
    const rad = h * 0.34
    const cy = y - h * 0.6
    limb(T.trunk, x, y, x, cy + rad * 0.2, h * 0.05, h * 0.03)
    limb(T.trunk, x, cy + rad * 0.5, x - rad * 0.5, cy, h * 0.02, h * 0.01)
    limb(T.trunk, x, cy + rad * 0.4, x + rad * 0.45, cy - rad * 0.1, h * 0.02, h * 0.01)
    clump(T, x, cy + rad * 0.1, rad * 0.7, rad * 0.55, r, det)
    const m = full ? 7 : 3
    for (let i = 0; i < m; i++) {
      const a = Math.PI + (i / (m - 1)) * Math.PI
      clump(T, x + Math.cos(a) * rad * 0.62, cy + Math.sin(a) * rad * 0.5 + rad * 0.12, rad * (0.42 + r() * 0.12), rad * 0.36, r, det)
    }
  } else {
    // candelabra euphorbia: short trunk, upturned succulent arms (drawn as round capped strokes)
    const base = y - h * 0.3
    limb(T.trunk, x, y, x, base, h * 0.045, h * 0.04)
    const k = full ? 7 : 4
    for (let i = 0; i < k; i++) {
      const t = i / (k - 1)
      const ox = (t - 0.5) * 2 * h * 0.36 * (0.8 + r() * 0.25)
      const elbow = base - h * (0.08 + r() * 0.06)
      const tip = y - h * (0.97 - Math.abs(t - 0.5) * 0.35 - r() * 0.1)
      const d = `M${R(x)} ${R(base)}Q${R(x + ox)} ${R(base)} ${R(x + ox)} ${R(elbow)}L${R(x + ox)} ${R(tip)}`
      T.arm.push(d)
      if (full) T.armLight.push(`M${R(x + ox - h * 0.012)} ${R(elbow)}L${R(x + ox - h * 0.012)} ${R(tip + h * 0.02)}`)
    }
  }
  // low shrubs hide where the trunk meets the ground
  if (full) clump(T, x + (r() - 0.5) * h * 0.25, y - h * 0.02, h * 0.13, h * 0.05, r, det)
}

// Four depth layers, back to front. Nearer layers are taller, darker, sharper and move more.
type Layer = { ground: number; h: number; push: number; grow: number; det: Detail; kinds: Kind[]; c: Record<'trunk' | 'dark' | 'mid' | 'light' | 'deep' | 'shine', string> }
const LAYERS: Layer[] = [
  {
    ground: 585, h: 70, push: 80, grow: 0.15, det: { pts: 9, tones: 1 },
    kinds: ['juniper', 'broadleaf', 'juniper', 'acacia'],
    c: { trunk: '#a9a993', dark: '#a0a68f', mid: '#aeb49e', light: '#bcc1ac', deep: '#9aa088', shine: '#c3c8b3' },
  },
  {
    ground: 650, h: 130, push: 260, grow: 0.35, det: { pts: 11, tones: 2 },
    kinds: ['juniper', 'acacia', 'broadleaf', 'juniper', 'broadleaf'],
    c: { trunk: '#7b7966', dark: '#6c7d62', mid: '#83957a', light: '#98a88d', deep: '#62735a', shine: '#a3b298' },
  },
  {
    ground: 770, h: 250, push: 620, grow: 0.7, det: { pts: 14, tones: 3 },
    kinds: ['juniper', 'acacia', 'broadleaf', 'euphorbia', 'juniper', 'acacia'],
    c: { trunk: '#4f4739', dark: '#3c5638', mid: '#53704f', light: '#6a8657', deep: '#2f472d', shine: '#86a06a' },
  },
  {
    ground: 985, h: 430, push: 1200, grow: 1.2, det: { pts: 16, tones: 3 },
    kinds: ['acacia', 'juniper', 'euphorbia', 'broadleaf', 'juniper'],
    c: { trunk: '#382f26', dark: '#1d311f', mid: '#2e4a2c', light: '#42613a', deep: '#14241a', shine: '#5f7f48' },
  },
]

function buildLayer(i: number, side: -1 | 1): Tones {
  const L = LAYERS[i]
  const r = rng(1000 + i * 37 + (side > 0 ? 11 : 0))
  const T: Tones = { trunk: [], dark: [], mid: [], light: [], arm: [], armLight: [], shadow: [], markDark: [], markLight: [], box: { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity } }
  let x = VX + side * (pathHalf(L.ground) + L.h * 0.22)
  const trees: [Kind, number, number, number][] = []
  while (side < 0 ? x > -L.h : x < W + L.h) {
    const kind = L.kinds[Math.floor(r() * L.kinds.length)]
    const h = L.h * (0.75 + r() * 0.5)
    trees.push([kind, x, L.ground + r() * 12, h])
    x += side * h * (kind === 'acacia' ? 0.6 : 0.36) * (0.8 + r() * 0.5)
  }
  // draw far to near on screen (outer trees first) so trees by the path overlap the rest
  trees.reverse().forEach(([k, tx, ty, h]) => drawTree(T, k, tx, ty, h, r, L.det))
  return T
}

// Leaf drawn in its own viewBox so it always fits the screen (meet), centred on the path.
const LEAF = 'M300 40C470 150 560 420 300 900C40 420 130 150 300 40Z'
const VEINS = [180, 290, 400, 510, 620, 730].flatMap((y, i) => {
  const reach = [120, 175, 205, 205, 170, 110][i]
  return [
    `M300 ${y + 40}Q${300 - reach * 0.45} ${y + 5} ${300 - reach} ${y - 50}`,
    `M300 ${y + 40}Q${300 + reach * 0.45} ${y + 5} ${300 + reach} ${y - 50}`,
  ]
})

// The same drawing as an SVG string, used to rasterise a layer once.
function sideMarkup(T: Tones, L: Layer) {
  const p = (d: string[], fill: string, extra = '') => (d.length ? `<path d="${d.join('')}" fill="${fill}"${extra}/>` : '')
  const stroke = (d: string[], c: string, w: number, extra = '') =>
    d.length ? `<path d="${d.join('')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>` : ''
  return (
    p(T.shadow, '#1f2620', ' opacity="0.16"') +
    p(T.trunk, L.c.trunk) +
    p(T.dark, L.c.dark) +
    p(T.mid, L.c.mid) +
    p(T.light, L.c.light) +
    p(T.markDark, L.c.deep, ' opacity="0.7"') +
    p(T.markLight, L.c.shine, ' opacity="0.85"') +
    stroke(T.arm, L.c.dark, L.h * 0.058, ` transform="translate(${L.h * 0.012} 0)"`) +
    stroke(T.arm, L.c.mid, L.h * 0.045) +
    stroke(T.armLight, L.c.light, L.h * 0.016)
  )
}

type Raster = { href: string; x: number; y: number; w: number; h: number }

/** Draws one layer side to a bitmap once, so scrolling only moves a picture. */
async function rasterise(T: Tones, L: Layer, k: number, track: (url: string) => void): Promise<Raster> {
  const { x0, y0, x1, y1 } = T.box
  const x = Math.floor(x0)
  const y = Math.floor(y0)
  const w = Math.ceil(x1 - x)
  const h = Math.ceil(y1 - y)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${Math.round(w * k)}" height="${Math.round(h * k)}">${sideMarkup(T, L)}</svg>`
  const img = new Image()
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * k)
  canvas.height = Math.round(h * k)
  try {
    await img.decode()
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  } finally {
    URL.revokeObjectURL(img.src)
  }
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', 0.9))
  if (!blob) throw new Error('raster failed')
  const href = URL.createObjectURL(blob)
  track(href)
  return { href, x, y, w, h }
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduced(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

export default function ForestHero({ children, caption }: { children: ReactNode; caption: ReactNode }) {
  const reduced = usePrefersReducedMotion()
  const section = useRef<HTMLElement>(null)
  const layerRefs = useRef<(SVGGElement | null)[]>([])
  const forest = useRef<SVGGElement>(null)
  const ridge = useRef<SVGGElement>(null)
  const path = useRef<SVGPolygonElement>(null)
  const ground = useRef<SVGRectElement>(null)
  const leafOutline = useRef<SVGPathElement>(null)
  const leafFill = useRef<SVGPathElement>(null)
  const midrib = useRef<SVGLineElement>(null)
  const veins = useRef<SVGGElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  const cap = useRef<HTMLDivElement>(null)

  const layers = useMemo(
    () => LAYERS.map((_, i) => ({ left: buildLayer(i, -1), right: buildLayer(i, 1) })),
    [],
  )
  // detailed layers as bitmaps; until they are ready the vector version is shown
  const [rasters, setRasters] = useState<Raster[][] | null>(null)
  useEffect(() => {
    let alive = true
    const urls: string[] = []
    const revokeAll = () => urls.forEach((u) => URL.revokeObjectURL(u))
    // every bitmap URL is recorded as soon as it exists; one made after unmount is freed at once
    const track = (u: string) => (alive ? urls.push(u) : URL.revokeObjectURL(u))
    // enough resolution for the screen and for the layers growing as we walk in, capped for memory
    const k = Math.min(2, Math.max(window.innerWidth / W, window.innerHeight / H) * Math.min(2, window.devicePixelRatio || 1) * 1.3)
    Promise.all(layers.map((l, i) => Promise.all([rasterise(l.left, LAYERS[i], k, track), rasterise(l.right, LAYERS[i], k, track)])))
      .then((r) => {
        if (alive) setRasters(r)
      })
      .catch(() => {
        // keep the vector trees; free partial bitmaps and any that finish later
        alive = false
        revokeAll()
      })
    return () => {
      alive = false
      revokeAll()
    }
  }, [layers])

  useEffect(() => {
    const render = (p: number) => {
      const walk = seg(p, 0, 0.62) // walking into the gap
      const fade = seg(p, 0.42, 0.72) // forest fades out
      const narrow = seg(p, 0.4, 0.72) // path becomes a line
      const draw = seg(p, 0.6, 0.86) // leaf outline draws
      const vein = seg(p, 0.74, 0.97) // side veins grow

      LAYERS.forEach((L, i) => {
        const s = 1 + walk * L.grow
        const g = layerRefs.current[i]
        if (!g) return
        const [left, right] = g.children as unknown as SVGGElement[]
        // scale around the point where this layer meets the path, then push sideways
        const tf = (side: number) =>
          `translate(${side * walk * L.push} ${walk * L.grow * 40}) translate(${VX} ${L.ground}) scale(${s}) translate(${-VX} ${-L.ground})`
        left.setAttribute('transform', tf(-1))
        right.setAttribute('transform', tf(1))
      })
      forest.current?.setAttribute('opacity', String(1 - fade))
      ridge.current?.setAttribute('opacity', String(1 - seg(p, 0.2, 0.55)))

      // path wedge: bottom narrows and the top climbs, until it is a thin vertical line
      const half = lerp(300, 2, narrow)
      const top = lerp(HORIZON, 70, narrow)
      const pts = `${VX - 3} ${top} ${VX + 3} ${top} ${VX + half} ${H} ${VX - half} ${H}`
      path.current?.setAttribute('points', pts)
      path.current?.setAttribute('fill', mix('#eee3c8', '#3e5b3a', narrow))
      // the path hands over to the leaf's midrib, which sits on the same axis
      path.current?.setAttribute('opacity', String(1 - seg(p, 0.68, 0.8)))
      ground.current?.setAttribute('opacity', String(1 - fade))

      midrib.current?.setAttribute('opacity', String(seg(p, 0.62, 0.74)))
      leafOutline.current?.setAttribute('stroke-dashoffset', String(1 - draw))
      leafFill.current?.setAttribute('opacity', String(draw * 0.14))
      veins.current?.setAttribute('stroke-dashoffset', String(1 - vein))
      veins.current?.setAttribute('opacity', vein > 0 ? '1' : '0')

      if (scrim.current) scrim.current.style.opacity = String(1 - seg(p, 0.1, 0.32))
      if (copy.current) {
        copy.current.style.opacity = String(1 - seg(p, 0.08, 0.3))
        copy.current.style.transform = `translateY(${-seg(p, 0.08, 0.3) * 30}px)`
      }
      if (cap.current) cap.current.style.opacity = String(seg(p, 0.86, 0.98))
    }

    if (reduced) {
      render(1)
      if (copy.current) {
        copy.current.style.opacity = '1'
        copy.current.style.transform = 'none'
      }
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const el = section.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const span = el.offsetHeight - window.innerHeight
      render(span > 0 ? clamp(-rect.top / span) : 0)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [reduced])

  return (
    <section ref={section} className={reduced ? 'relative' : 'relative h-[300svh]'} aria-label="Introduction">
      <div className={`${reduced ? 'relative h-[88svh]' : 'sticky top-0 h-svh'} overflow-hidden bg-paper`}>
        {/* forest and path: fills the screen, cropped at the sides on phones */}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6f2e8" />
              <stop offset="1" stopColor="#e4e6da" />
            </linearGradient>
            <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d9d3b8" />
              <stop offset="1" stopColor="#c2b48e" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width={W} height={HORIZON} fill="url(#sky)" />
          <g ref={ridge}>
            {/* flat topped highland "amba" mountains: a far hazy range and a nearer, darker one */}
            <path fill="#cfc9b4" d="M0 545L0 440L70 432L120 400L260 396L300 420L420 414L470 380L640 376L690 405L760 402L800 430L850 398L940 392L990 360L1150 356L1200 392L1290 388L1340 370L1480 366L1530 398L1600 402L1600 545Z" />
            <path fill="#b7b195" d="M0 560L0 488L90 470L150 474L200 440L340 436L390 468L480 478L560 452L690 448L740 482L800 522L860 488L930 458L1070 454L1110 430L1250 426L1300 462L1400 472L1460 448L1600 452L1600 560Z" />
          </g>
          <rect ref={ground} x="0" y={HORIZON} width={W} height={H - HORIZON} fill="url(#soil)" />
          <g ref={forest}>
            {layers.map((l, i) => (
              <g key={i} ref={(el) => { layerRefs.current[i] = el }}>
                {[l.left, l.right].map((t, j) => {
                  const img = rasters?.[i]?.[j]
                  return (
                    <g key={j}>
                      {img ? (
                        <image href={img.href} x={img.x} y={img.y} width={img.w} height={img.h} preserveAspectRatio="none" />
                      ) : (
                        <g dangerouslySetInnerHTML={{ __html: sideMarkup(t, LAYERS[i]) }} />
                      )}
                    </g>
                  )
                })}
              </g>
            ))}
          </g>
          <polygon ref={path} fill="#eee3c8" />
        </svg>

        {/* leaf: always fully visible (meet), centred on the same axis as the path */}
        <svg viewBox="0 0 600 1000" preserveAspectRatio="xMidYMid meet" className="absolute inset-x-0 bottom-24 top-16 h-[calc(100%-10rem)] w-full" aria-hidden>
          <defs>
            <clipPath id="leaf-clip">
              <path d={LEAF} />
            </clipPath>
          </defs>
          <path ref={leafFill} d={LEAF} fill="#3e5b3a" opacity="0" />
          <path ref={leafOutline} d={LEAF} fill="none" stroke="#1f2620" strokeWidth="2.5" pathLength={1} strokeDasharray="1" strokeDashoffset="1" />
          <line ref={midrib} x1="300" y1="60" x2="300" y2="990" stroke="#3e5b3a" strokeWidth="5" strokeLinecap="round" opacity="0" />
          <g ref={veins} clipPath="url(#leaf-clip)" fill="none" stroke="#3e5b3a" strokeWidth="2.5" strokeLinecap="round" opacity="0" strokeDasharray="1" strokeDashoffset="1">
            {VEINS.map((d, i) => (
              <path key={i} d={d} pathLength={1} />
            ))}
          </g>
        </svg>

        {/* soft paper wash behind the heading so the text stays readable over the trees */}
        <div ref={scrim} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[46%] bg-gradient-to-b from-paper via-paper/85 to-transparent" />
        <div ref={copy} className="relative mx-auto max-w-6xl px-4 pt-[7svh] sm:px-6">
          {children}
        </div>
        <div ref={cap} className="pointer-events-none absolute inset-x-0 bottom-8 px-4 text-center opacity-0" style={reduced ? { opacity: 1 } : undefined}>
          {caption}
        </div>
      </div>
    </section>
  )
}

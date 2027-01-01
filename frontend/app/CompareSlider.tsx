'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'

const photo = 'absolute inset-0 h-full w-full object-cover object-top'

const SEGMENTS = 40
const MAX_BEND = 18 // how far the grab point can pull ahead of the ends, in % of width
const STIFFNESS = 40 // soft, so the bend stays visible while dragging
const DAMPING = 11 // high enough that it settles without wobbling

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

// the divider as points: it passes through (pos, grabY) and is pinned to `end` at top and bottom
function curve(pos: number, end: number, grabY: number) {
  return Array.from({ length: SEGMENTS + 1 }, (_, i) => {
    const y = i / SEGMENTS
    const t = y < grabY ? y / grabY : (1 - y) / (1 - grabY)
    // eases in at both ends and rounds off at the grab point, with no kink anywhere
    const x = end + (pos - end) * t * t * (3 - 2 * t)
    return [x, y * 100]
  })
}

export default function CompareSlider() {
  const [pos, setPos] = useState(50) // where the user has the handle
  const [grabY, setGrabY] = useState(0.5) // height of the grab, 0 to 1
  const [end, setEnd] = useState(50) // the ends trail behind on a spring
  const spring = useRef({ x: 50, v: 0 })

  useEffect(() => {
    const s = spring.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let last = performance.now()

    const step = (now: number) => {
      const dt = clamp((now - last) / 1000, 0, 1 / 30)
      last = now
      s.v += ((pos - s.x) * STIFFNESS - s.v * DAMPING) * dt
      s.x = clamp(s.x + s.v * dt, pos - MAX_BEND, pos + MAX_BEND)

      const done = still || (Math.abs(pos - s.x) < 0.05 && Math.abs(s.v) < 0.5)
      if (done) {
        s.x = pos
        s.v = 0
      }
      setEnd(s.x)
      if (!done) frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [pos])

  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    setPos(clamp(((e.clientX - box.left) / box.width) * 100, 0, 100))
    setGrabY(clamp((e.clientY - box.top) / box.height, 0.15, 0.85)) // too close to an edge, the bend turns into a sharp hook
  }

  const points = curve(pos, end, grabY)
  const line = points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
  const clip = `polygon(0% 0%, ${points.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(', ')}, 0% 100%)`

  return (
    <div className="glass mx-auto mt-10 max-w-md rounded-3xl p-2 sm:p-3">
      <div
        className="relative isolate aspect-[600/876] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-2xl bg-silver has-focus-visible:outline-2 has-focus-visible:outline-orange"
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag(e)
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e)
        }}
      >
        <img src="/looks/g5.webp" alt="The man wearing the pink stripe shirt" draggable={false} className={photo} />
        {/* the original sits on top and is clipped to the left of the handle */}
        <div className="absolute inset-0 bg-silver" style={{ clipPath: clip }}>
          <img src="/looks/original-aligned.webp" alt="The same man in his original maroon polo shirt" draggable={false} className={`${photo} mix-blend-multiply`} />
        </div>

        <span className="absolute left-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">Before</span>
        <span className="absolute right-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">After</span>

        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          <polyline points={line} fill="none" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-orange" />
        </svg>
        <span aria-hidden className="pointer-events-none absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-orange font-bold text-ink shadow-lg" style={{ left: `${pos}%`, top: `${grabY * 100}%` }}>↔</span>

        {/* a hidden range input keeps keyboard and screen reader control */}
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Compare the original photo with the try-on result"
          className="sr-only"
        />
      </div>
    </div>
  )
}

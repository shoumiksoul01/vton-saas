'use client'

import { useState } from 'react'

const photo = 'absolute inset-0 h-full w-full object-cover object-top'

export default function CompareSlider() {
  const [pos, setPos] = useState(50)

  return (
    <div className="glass mx-auto mt-10 max-w-md rounded-3xl p-2 sm:p-3">
      <div className="relative isolate aspect-[600/876] touch-pan-y select-none overflow-hidden rounded-2xl bg-silver has-focus-visible:outline-2 has-focus-visible:outline-orange">
        <img src="/looks/g5.webp" alt="The man wearing the pink stripe shirt" draggable={false} className={photo} />
        {/* the original sits on top and is clipped to the left of the handle */}
        <div className="absolute inset-0 bg-silver" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src="/looks/original-aligned.webp" alt="The same man in his original maroon polo shirt" draggable={false} className={`${photo} mix-blend-multiply`} />
        </div>

        <span className="absolute left-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">Before</span>
        <span className="absolute right-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur">After</span>

        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-orange" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-orange font-bold text-ink shadow-lg">↔</span>
        </div>

        {/* an invisible range input gives mouse, touch and keyboard control */}
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Compare the original photo with the try-on result"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  )
}

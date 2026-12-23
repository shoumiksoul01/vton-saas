'use client'

import { useRef } from 'react'

export interface Garment {
  id: string
  name: string
  image: string // original photo, sent to the try-on model
  cutout: string // transparent version, shown on the runway
  description: string
  word: string
  color: string
}

interface Props {
  garments: Garment[]
  index: number
  disabled: boolean
  onChange: (index: number) => void
}

export default function GarmentRunway({ garments, index, disabled, onChange }: Props) {
  const startX = useRef<number | null>(null)
  const count = garments.length
  const current = garments[index]

  function go(next: number) {
    if (!disabled) onChange((next + count) % count)
  }

  return (
    <section
      aria-label="Choose a garment"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(index - 1)
        if (e.key === 'ArrowRight') go(index + 1)
      }}
      className="relative overflow-hidden rounded-3xl select-none text-white transition-colors duration-700 motion-reduce:transition-none"
      style={{ backgroundColor: current.color }}
    >
      <div
        className="relative h-[360px] sm:h-[500px] touch-pan-y [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        onPointerDown={(e) => { startX.current = e.clientX }}
        onPointerUp={(e) => {
          if (startX.current === null) return
          const moved = e.clientX - startX.current
          startX.current = null
          if (Math.abs(moved) > 40) go(index + (moved < 0 ? 1 : -1))
        }}
        onPointerCancel={() => { startX.current = null }}
      >
        <span aria-hidden className="absolute inset-x-0 top-2 text-center leading-none text-8xl sm:text-[12rem] font-bold tracking-tighter opacity-10">
          {current.word}
        </span>

        {garments.map((g, i) => {
          // shortest distance around the loop: 0 is centre, negative is left
          let offset = (i - index + count) % count
          if (offset > count / 2) offset -= count
          const distance = Math.abs(offset)

          return (
            <button
              key={g.id}
              type="button"
              tabIndex={-1}
              aria-hidden={distance > 0}
              aria-label={g.name}
              onClick={() => go(i)}
              className="absolute left-1/2 top-1/2 h-[75%] w-[55%] sm:w-[34%] transition-all duration-700 ease-out motion-reduce:transition-none"
              style={{
                transform: `translate(calc(-50% + ${offset * 75}%), -50%) scale(${1 - distance * 0.2})`,
                filter: `blur(${distance * 2.5}px)`,
                opacity: distance > 2 ? 0 : 1 - distance * 0.15,
                zIndex: 10 - distance,
                pointerEvents: distance > 2 ? 'none' : 'auto',
              }}
            >
              <img src={g.cutout} alt="" draggable={false} className="h-full w-full object-contain drop-shadow-xl" />
            </button>
          )
        })}
      </div>

      <div className="flex flex-col items-center gap-3 p-4 sm:p-6">
        <p aria-live="polite" className="text-xl font-semibold">{current.name}</p>
        <div className="flex items-center justify-center gap-1">
          <button type="button" aria-label="Previous garment" disabled={disabled} onClick={() => go(index - 1)} className="btn glass h-10 w-10 rounded-full text-xl disabled:opacity-30">←</button>
          {garments.map((g, i) => (
            <button
              key={g.id}
              type="button"
              aria-label={g.name}
              aria-pressed={i === index}
              disabled={disabled}
              onClick={() => go(i)}
              className={`h-10 w-8 rounded border p-0.5 ${i === index ? 'border-white/40 bg-white/5' : 'border-transparent'}`}
            >
              <img src={g.cutout} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
          <button type="button" aria-label="Next garment" disabled={disabled} onClick={() => go(index + 1)} className="btn glass h-10 w-10 rounded-full text-xl disabled:opacity-30">→</button>
        </div>
      </div>
    </section>
  )
}

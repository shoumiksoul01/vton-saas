'use client'

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'

// Every look shares one base photo at one size, so the wipe lines up.
const items = [
  { name: 'Striped Blue Shirt', file: 'striped-blue-shirt', look: '/looks/g6.webp' },
  { name: 'Pink Stripe Shirt', file: 'pink-stripe-shirt', look: '/looks/g5.webp' },
  { name: 'Striped Oxford', file: 'striped-oxford', look: '/looks/g3.webp' },
  { name: 'Lapel Shirt', file: 'lapel-shirt', look: '/looks/g7.webp' },
]
const original = '/looks/original-cutout.webp'
const cutout = (file: string) => `/garments/cutouts/${file}.webp`

export default function FittingRoomHero() {
  // -1 is the model's own clothes
  const [wearing, setWearing] = useState({ now: -1, before: -1, turn: 0 })
  const stage = useRef<HTMLDivElement>(null)
  const rail = useRef<(HTMLButtonElement | null)[]>([])
  const flight = useRef<HTMLImageElement | null>(null)
  const opening = useRef<ReturnType<typeof setTimeout>>(undefined)

  const change = (i: number) =>
    setWearing((w) => (w.now === i ? w : { now: i, before: w.now, turn: w.turn + 1 }))

  // fly the shirt from the rail to the model's chest, then sweep it on
  const wear = useCallback((i: number) => {
    clearTimeout(opening.current)
    flight.current?.remove()
    const from = rail.current[i]?.querySelector('img')?.getBoundingClientRect()
    const to = stage.current?.getBoundingClientRect()
    if (!from || !to || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return change(i)

    const shirt = new Image()
    shirt.src = cutout(items[i].file)
    shirt.alt = ''
    Object.assign(shirt.style, {
      position: 'fixed', zIndex: '40', pointerEvents: 'none', objectFit: 'contain',
      left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`,
    })
    document.body.appendChild(shirt)
    flight.current = shirt

    const dx = to.left + to.width / 2 - (from.left + from.width / 2)
    const dy = to.top + to.height * 0.34 - (from.top + from.height / 2)
    const scale = (to.height * 0.36) / from.height
    const fly = shirt.animate(
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0.9 }],
      { duration: 550, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' },
    )
    fly.onfinish = () => {
      change(i)
      shirt.animate([{ opacity: 0 }], { duration: 250, fill: 'forwards' }).onfinish = () => shirt.remove()
    }
  }, [])

  // plays once: the first shirt goes on by itself
  useEffect(() => {
    items.forEach((item) => { new Image().src = item.look })
    opening.current = setTimeout(() => wear(0), 1200)
    return () => {
      clearTimeout(opening.current)
      flight.current?.remove()
    }
  }, [wear])

  const src = (i: number) => (i < 0 ? original : items[i].look)
  const photo = 'fade-legs absolute inset-0 h-full w-full object-contain object-bottom'
  const sweeping = wearing.turn > 0

  return (
    <section
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_0%_55%,#8a3a1a,#453027_35%,#161316_75%)] text-white"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        const i = e.dataTransfer.getData('text/shirt')
        if (i) { clearTimeout(opening.current); change(Number(i)) }
      }}
    >
      <div className="relative mx-auto h-[820px] max-w-7xl lg:h-[min(720px,calc(100svh-4.5rem))] lg:min-h-[560px] [container-type:inline-size]">
        <h1>
          <span className="display absolute inset-x-0 top-6 z-0 block whitespace-nowrap text-center text-[25cqw] leading-none text-orange sm:top-4">Try it on</span>{' '}
          <span className="display absolute inset-x-6 bottom-24 z-20 text-center text-3xl leading-tight [text-shadow:0_2px_12px_rgb(0_0_0/0.9)] sm:text-5xl lg:bottom-48 lg:left-8 lg:right-auto lg:w-[30%] lg:text-balance lg:text-left lg:text-6xl">before you buy it</span>
        </h1>

        <div ref={stage} className="absolute bottom-64 left-1/2 z-10 aspect-[2/3] h-[calc(100%-20.5rem)] -translate-x-1/2 sm:h-[calc(100%-18rem)] lg:bottom-0 lg:h-[92%]">
          {wearing.before !== wearing.now && (
            <img key={`old-${wearing.turn}`} src={src(wearing.before)} alt="" aria-hidden className={`${photo} ${sweeping ? 'wipe-out' : ''}`} />
          )}
          <img
            key={`new-${wearing.turn}`}
            src={src(wearing.now)}
            alt={wearing.now < 0 ? 'Model in his own clothes' : `Model wearing the ${items[wearing.now].name}`}
            className={`${photo} ${sweeping ? 'wipe-in' : ''}`}
          />
          {sweeping && <span key={`band-${wearing.turn}`} aria-hidden className="wipe-band" />}
        </div>

        <div role="group" aria-label="Choose a shirt" className="absolute inset-x-4 bottom-40 z-30 flex justify-center gap-3 border-t-2 border-silver/50 lg:left-auto lg:right-8 lg:bottom-12">
          {items.map((item, i) => (
            <button
              key={item.file}
              ref={(el) => { rail.current[i] = el }}
              type="button"
              aria-label={`Try on ${item.name}`}
              aria-pressed={wearing.now === i}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/shirt', String(i))}
              onClick={() => wear(i)}
              className={`btn relative mt-3 h-20 w-[4.5rem] rounded-2xl p-1.5 lg:h-28 lg:w-[4.75rem] ${wearing.now === i ? 'bg-orange/30 ring-2 ring-orange' : 'glass'}`}
              style={{ '--i': i } as CSSProperties}
            >
              {/* the hook that hangs the shirt on the rail */}
              <span aria-hidden className="absolute -top-3 left-1/2 h-3 w-0.5 bg-silver/60" />
              <img src={cutout(item.file)} alt="" draggable={false} className="h-full w-full object-contain" />
            </button>
          ))}
        </div>

        <div className="absolute inset-x-6 bottom-4 z-20 flex flex-col items-center gap-3 lg:bottom-12 lg:left-8 lg:right-auto lg:w-[30%] lg:items-start">
          <p className="max-w-xs text-center text-sm text-white lg:text-left lg:text-base">A virtual try-on widget for online clothing shops.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/auth/signup" className="btn btn-shine rounded-full bg-orange px-6 py-3 font-semibold text-ink">Start free</Link>
            <Link href="/demo" className="btn glass rounded-full px-6 py-3 font-semibold">See live demo</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

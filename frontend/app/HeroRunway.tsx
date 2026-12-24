'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

// Every look comes from the same base photo at the same size, so they line up.
const items: { name: string; file: string; look: string }[] = [
  { name: 'Striped Blue Shirt', file: 'striped-blue-shirt', look: '/looks/g6.webp' },
  { name: 'Pink Stripe Shirt', file: 'pink-stripe-shirt', look: '/looks/g5.webp' },
  { name: 'Striped Oxford', file: 'striped-oxford', look: '/looks/g3.webp' },
  { name: 'Lapel Shirt', file: 'lapel-shirt', look: '/looks/g7.webp' },
]

export default function HeroRunway() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const count = items.length

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), 3500)
    return () => clearTimeout(timer)
  }, [index, paused, count])

  const go = (step: number) => setIndex((i) => (i + step + count) % count)

  return (
    <section
      className="relative overflow-hidden bg-[radial-gradient(ellipse_at_0%_55%,#8a3a1a,#453027_35%,#161316_75%)] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative mx-auto flex max-w-7xl flex-col lg:block lg:h-[min(640px,calc(100svh-4.5rem))] lg:min-h-[440px]">
        <div className="relative z-20 px-6 pt-12 lg:absolute lg:top-1/2 lg:w-[34%] lg:-translate-y-1/2 lg:pt-0">
          <h1 className="text-[2rem] min-[420px]:text-4xl font-extrabold uppercase leading-[1.05] tracking-tight sm:text-5xl">
            <span className="block text-orange">Try it on</span>
            before you buy it
          </h1>
          <p className="mt-4 max-w-sm text-silver">A virtual try-on widget for online clothing shops.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/auth/signup" className="btn btn-shine rounded-full bg-orange px-6 py-3 font-semibold text-ink">Start free</Link>
            <Link href="/demo" className="btn glass rounded-full px-6 py-3 font-semibold">See live demo</Link>
          </div>
        </div>

        <div className="relative mt-8 h-[500px] lg:ml-[34%] lg:mt-0 lg:h-full">
          {items.map((item, i) => {
            let offset = (i - index + count) % count
            if (offset > count / 2) offset -= count
            const side = Math.abs(offset) === 1
            return (
              <img
                key={item.file}
                src={`/garments/cutouts/${item.file}.webp`}
                alt=""
                aria-hidden
                className="absolute top-1/2 h-[42%] w-[30%] -translate-x-1/2 -translate-y-1/2 object-contain brightness-125 saturate-[.7] drop-shadow-[0_0_28px_rgb(255_255_255/0.18)] transition-all duration-700 motion-reduce:transition-none lg:w-[20%]"
                style={{ left: `${offset < 0 ? (side ? 12 : -20) : offset > 0 ? (side ? 86 : 120) : 50}%`, opacity: side ? 0.8 : 0 }}
              />
            )
          })}

          {items.map((item, i) => (
            <img
              key={item.file}
              src={item.look}
              alt={i === index ? `Model wearing the ${item.name}` : ''}
              aria-hidden={i !== index}
              className={`absolute left-1/2 -translate-x-1/2 fade-legs object-contain drop-shadow-xl transition-opacity duration-700 motion-reduce:transition-none bottom-0 h-[96%] object-bottom ${i === index ? 'opacity-100' : 'opacity-0'}`}
              style={{ maxWidth: 'none' }}
            />
          ))}

          <button type="button" aria-label="Previous garment" onClick={() => go(-1)} className="absolute bottom-4 left-4 z-10 h-11 w-11 rounded-full btn glass lg:left-[24%]">←</button>
          <button type="button" aria-label="Next garment" onClick={() => go(1)} className="absolute bottom-4 right-4 z-10 h-11 w-11 rounded-full btn glass lg:right-[24%]">→</button>
        </div>
      </div>
    </section>
  )
}

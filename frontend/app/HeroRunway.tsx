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
      className="relative overflow-hidden bg-[linear-gradient(to_bottom,transparent_calc(100%-10rem),#161316),radial-gradient(ellipse_at_0%_55%,#8a3a1a,#453027_35%,#161316_75%)] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* magazine cover: the headline sits behind the model, everything else in front */}
      <div className="relative mx-auto h-[640px] max-w-7xl overflow-hidden sm:h-[720px] lg:h-[min(720px,calc(100svh-4.5rem))] lg:min-h-[560px] [container-type:inline-size]">
        <h1>
          <span className="display absolute inset-x-0 top-20 z-0 block whitespace-nowrap text-center text-[25cqw] leading-none text-orange sm:top-4">Try it on</span>{' '}
          <span className="display absolute inset-x-6 bottom-36 z-20 text-center text-3xl leading-tight [text-shadow:0_2px_12px_rgb(0_0_0/0.9)] sm:text-5xl lg:bottom-28 lg:left-8 lg:right-auto lg:w-[30%] text-balance lg:text-left lg:text-6xl">before you buy it</span>
        </h1>

        {items.map((item, i) => (
          <img
            key={item.file}
            src={item.look}
            alt={i === index ? `Model wearing the ${item.name}` : ''}
            aria-hidden={i !== index}
            className={`absolute bottom-0 left-1/2 z-10 h-[88%] -translate-x-1/2 fade-legs object-contain object-bottom drop-shadow-2xl transition-opacity duration-700 motion-reduce:transition-none sm:h-[92%] ${i === index ? 'opacity-100' : 'opacity-0'}`}
            style={{ maxWidth: 'none' }}
          />
        ))}

        <div className="absolute inset-x-6 bottom-6 z-20 flex flex-col items-center gap-3 lg:bottom-8 lg:left-auto lg:right-8 lg:w-[28%] lg:items-end lg:text-right">
          <p className="max-w-xs text-balance text-center text-sm text-white [text-shadow:0_2px_8px_rgb(0_0_0/0.9)] lg:text-right lg:text-base">A virtual try-on widget for online clothing shops.</p>
          <div className="flex flex-wrap justify-center gap-3 lg:justify-end">
            <Link href="/demo" className="btn btn-shine demo-pulse flex items-center gap-2.5 rounded-full bg-orange py-2 pl-2 pr-6 text-lg font-bold text-ink">
              <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-orange">
                <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4 fill-current"><path d="M6 4l14 8-14 8z" /></svg>
              </span>
              See live demo
            </Link>
            <Link href="/auth/signup" className="btn glass flex items-center rounded-full px-6 py-3 font-semibold">Start free</Link>
          </div>
        </div>

        <button type="button" aria-label="Previous garment" onClick={() => go(-1)} className="btn glass absolute left-4 top-[68%] z-20 h-11 w-11 rounded-full lg:left-[31%] lg:top-1/2">←</button>
        <button type="button" aria-label="Next garment" onClick={() => go(1)} className="btn glass absolute right-4 top-[68%] z-20 h-11 w-11 rounded-full lg:right-[31%] lg:top-1/2">→</button>
      </div>
    </section>
  )
}

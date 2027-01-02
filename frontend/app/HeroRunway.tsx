'use client'

import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'

// Every look comes from the same base photo at the same size, so they line up.
const items: { name: string; file: string; look: string }[] = [
  { name: 'Striped Blue Shirt', file: 'striped-blue-shirt', look: '/looks/g6.webp' },
  { name: 'Pink Stripe Shirt', file: 'pink-stripe-shirt', look: '/looks/g5.webp' },
  { name: 'Striped Oxford', file: 'striped-oxford', look: '/looks/g3.webp' },
  { name: 'Lapel Shirt', file: 'lapel-shirt', look: '/looks/g7.webp' },
]

const SETTLE_AT = 0.58 // share of the scroll story after which the normal hero takes over
const FLY_AT = 0.68 // from here the camera flies through the "O"
const RINGS = 6 // "O" shaped hoops in the tunnel behind the headline
const HOLD = 450 // ms each look stays up, so a fast flick still shows every change

// controls stay hidden (and unfocusable) until the headline has risen into place
const extras = 'leaves transition-[opacity,visibility] duration-500 group-data-[settled=false]:invisible group-data-[settled=false]:opacity-0 motion-reduce:!visible motion-reduce:!opacity-100'

export default function HeroRunway() {
  const section = useRef<HTMLElement>(null)
  const [settled, setSettled] = useState(false)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [target, setTarget] = useState<number | null>(null) // look the scroll is heading for
  const count = items.length

  // scrolling drives the intro: the headline and model rise, and he changes clothes
  useEffect(() => {
    const el = section.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = 1 // previous rise, so landing is noticed once
    let fly = -1 // eased flight progress; -1 until first drawn

    const update = () => {
      frame = 0
      const pin = el.firstElementChild as HTMLElement
      const distance = el.offsetHeight - pin.offsetHeight
      const scrolled = parseFloat(getComputedStyle(pin).top) - el.getBoundingClientRect().top
      const p = still.matches || distance <= 0 ? 1 : Math.min(1, Math.max(0, scrolled / distance))
      const rise = Math.min(1, p / SETTLE_AT)
      // the movement eases out so it lands softly; outfit changes stay evenly spaced
      el.style.setProperty('--rise', String(rise * (2 - rise)))
      setSettled(rise === 1)

      // glide toward where the scroll is, so touch and wheel steps don't show as jumps
      const aim = still.matches ? 0 : Math.max(0, (p - FLY_AT) / (1 - FLY_AT))
      fly = fly < 0 || Math.abs(aim - fly) < 0.001 ? aim : fly + (aim - fly) * 0.12
      if (fly !== aim) schedule()
      el.dataset.flying = String(fly > 0)
      const zoom = el.querySelector<HTMLElement>('.zoom')
      const hole = el.querySelector<HTMLElement>('.portal')
      if (fly > 0 && zoom && hole) {
        // layout offsets ignore transforms, so these hold steady while zooming
        const centre = (node: HTMLElement) => {
          let x = node.offsetWidth / 2
          let y = node.offsetHeight / 2
          for (let n: HTMLElement | null = node; n && n !== pin; n = n.offsetParent as HTMLElement | null) {
            x += n.offsetLeft
            y += n.offsetTop
          }
          return { x, y }
        }
        const h = centre(hole)
        const z = centre(zoom)
        const full = 1.6 * Math.max(pin.offsetWidth / hole.offsetWidth, pin.offsetHeight / hole.offsetHeight)
        const near = Math.min(1, fly / 0.65) // share of the approach to the "O"
        const smooth = near * near * (3 - 2 * near)
        const pan = Math.min(1, smooth * 1.5)

        // past the "O": hoops rush at the camera, sized by true perspective (1 / distance)
        const travel = Math.max(0, (fly - 0.48) / 0.52) * (RINGS + 1)
        const sway = parseFloat(el.style.getPropertyValue('--mx')) || 0
        el.querySelectorAll<HTMLElement>('.ring').forEach((ring, i) => {
          const far = i + 1 - travel
          const size = 1 / Math.max(far, 0.12)
          const bend = Math.sin(i * 0.7 + fly * 5) * 60 - sway * 50
          ring.style.transform = `translate(${bend * (1 - Math.min(1, size))}px, 0) rotate(${(i - travel) * 5}deg) scale(${size})`
          ring.style.opacity = String(Math.min(1, size * 2.5) * Math.min(1, Math.max(0, (far - 0.12) * 4)))
        })
        const vars = {
          '--fly': fly,
          '--stay': Math.max(0, 1 - fly * 3),
          '--tunnel': Math.min(1, Math.max(0, (fly - 0.5) / 0.15)),
          '--zoom': Math.pow(full, smooth),
          '--ox': `${h.x - z.x + zoom.offsetWidth / 2}px`,
          '--oy': `${h.y - z.y + zoom.offsetHeight / 2}px`,
          '--fx': `${(pin.offsetWidth / 2 - h.x) * pan}px`,
          '--fy': `${(pin.offsetHeight / 2 - h.y) * pan}px`,
        }
        for (const [name, value] of Object.entries(vars)) el.style.setProperty(name, String(value))
      }
      if (rise < 1) setTarget(Math.min(count - 1, Math.floor(rise * count)))
      else if (last < 1 && !still.matches) setTarget(count - 1)
      last = rise
    }
    const schedule = () => { frame ||= requestAnimationFrame(update) }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    still.addEventListener('change', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      still.removeEventListener('change', schedule)
    }
  }, [count])

  // walk to the target one look at a time
  const walking = target !== null && target !== index
  useEffect(() => {
    if (target === null || target === index) return
    const timer = setTimeout(() => setIndex(index + Math.sign(target - index)), HOLD)
    return () => clearTimeout(timer)
  }, [index, target])

  // depth: ease --mx and --my (-1 to 1) toward the mouse, or the phone's tilt where no permission is needed
  useEffect(() => {
    const el = section.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const now = { x: 0, y: 0 }
    const to = { x: 0, y: 0 }
    const clamp = (v: number) => Math.min(1, Math.max(-1, v))
    let frame = 0

    const step = () => {
      now.x += (to.x - now.x) * 0.08
      now.y += (to.y - now.y) * 0.08
      el.style.setProperty('--mx', now.x.toFixed(3))
      el.style.setProperty('--my', now.y.toFixed(3))
      frame = Math.abs(to.x - now.x) + Math.abs(to.y - now.y) > 0.002 ? requestAnimationFrame(step) : 0
    }
    const aim = (x: number, y: number) => {
      to.x = clamp(x)
      to.y = clamp(y)
      frame ||= requestAnimationFrame(step)
    }
    const mouse = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') aim((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
    }
    // iPhones only share tilt after a permission prompt, so they are left still
    const tilts = typeof DeviceOrientationEvent !== 'undefined' && !('requestPermission' in DeviceOrientationEvent)
    const tilt = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) aim(e.gamma / 25, (e.beta - 45) / 25)
    }

    window.addEventListener('pointermove', mouse, { passive: true })
    if (tilts) window.addEventListener('deviceorientation', tilt)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', mouse)
      window.removeEventListener('deviceorientation', tilt)
    }
  }, [])

  useEffect(() => {
    if (!settled || paused || walking || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => {
      setTarget(null)
      setIndex((i) => (i + 1) % count)
    }, 3500)
    return () => clearTimeout(timer)
  }, [index, settled, paused, walking, count])

  const go = (step: number) => {
    setTarget(null)
    setIndex((i) => (i + step + count) % count)
  }

  return (
    <section
      ref={section}
      data-settled={settled}
      className="group relative -mb-[30svh] h-[calc(420svh-4.5rem)] bg-ink text-white motion-reduce:mb-0 motion-reduce:h-auto"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* pinned below the nav while the tall section scrolls past */}
      <div className="sticky top-[4.5rem] h-[calc(100svh-4.5rem)] min-h-[560px] overflow-clip bg-ink motion-reduce:static motion-reduce:h-auto motion-reduce:min-h-0">
      {/* warm glow on its own layer so it can drift behind everything */}
      <div aria-hidden className="depth absolute -inset-8 bg-[radial-gradient(ellipse_at_0%_55%,#8a3a1a,#453027_35%,#161316_75%)] [--depth:-24px]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(to_bottom,transparent,#161316)]" />
      {/* magazine cover: the headline sits behind the model, everything else in front */}
      <div className="stage relative mx-auto h-full max-w-7xl overflow-hidden motion-reduce:h-[640px] lg:max-h-[720px] [container-type:inline-size]">
        {/* a lit floor and soft shadow, so he stands in a space; the legs fade out over it */}
        <div aria-hidden className="leaves depth pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[28%] [--depth:8px]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_42%_at_50%_55%,rgb(255_109_41/0.28),transparent_100%)]" />
          <div className="absolute bottom-[14%] left-1/2 h-[22%] w-[75cqw] -translate-x-1/2 rounded-[50%] bg-black/70 blur-xl sm:w-[26cqw]" />
        </div>

        <h1>
          <span className="zoom display absolute inset-x-0 top-20 z-0 block whitespace-nowrap text-center text-[25cqw] leading-none text-orange [translate:0_calc((1-var(--rise,0))*10svh)] sm:[translate:0_calc((1-var(--rise,0))*24svh)] [scale:calc(1.08-var(--rise,0)*0.08)] motion-reduce:[translate:none] motion-reduce:[scale:none] sm:top-4">
            <span className="sr-only">Try it on</span>
            <span aria-hidden className="depth block [--depth:-10px] [perspective:900px]">
              {Array.from('Try it on', (letter, i) => (
                <span key={i} className="hero-letter relative" style={{ '--i': i } as CSSProperties}>
                  {letter === ' ' ? '\u00a0' : letter}
                  {/* the inside of the "O": the way through to the next section */}
                  {i === 7 && <span className="portal" />}
                </span>
              ))}
            </span>
          </span>{' '}
          <span className={`${extras} display absolute inset-x-6 bottom-36 z-20 text-center text-3xl leading-tight [text-shadow:0_2px_12px_rgb(0_0_0/0.9)] sm:text-5xl lg:bottom-28 lg:left-8 lg:right-auto lg:w-[30%] text-balance lg:text-left lg:text-6xl`}>
            <span className="sr-only">before you buy it</span>
            <span aria-hidden>
              {['before', 'you', 'buy', 'it'].map((word, i) => (
                <Fragment key={word}>
                  <span className="inline-block overflow-hidden align-bottom">
                    <span className="inline-block transition-[translate] duration-700 ease-out group-data-[settled=false]:translate-y-full motion-reduce:!translate-y-0 motion-reduce:transition-none" style={{ transitionDelay: `${i * 110}ms` }}>{word}</span>
                  </span>{' '}
                </Fragment>
              ))}
            </span>
          </span>
        </h1>

        <div aria-hidden className="tunnel pointer-events-none absolute inset-0 z-[15]">
          {Array.from({ length: RINGS }, (_, i) => <span key={i} className="ring" />)}
        </div>

        <div className="leaves absolute inset-0 z-10">
        {items.map((item, i) => (
          <img
            key={item.file}
            src={item.look}
            alt={i === index ? `Model wearing the ${item.name}` : ''}
            aria-hidden={i !== index}
            className={`depth [--depth:16px] absolute bottom-0 left-1/2 h-[88%] origin-bottom -translate-x-1/2 translate-y-[calc((1-var(--rise,0))*4svh)] [scale:calc(0.92+var(--rise,0)*0.08)] will-change-transform sm:translate-y-[calc((1-var(--rise,0))*8svh)] motion-reduce:translate-y-0 motion-reduce:[scale:none] fade-legs object-contain object-bottom drop-shadow-2xl transition-opacity duration-0 motion-reduce:transition-none sm:h-[92%] ${i === index ? 'look-in z-[11] opacity-100' : 'z-10 opacity-0 delay-[450ms]'}`}
            style={{ maxWidth: 'none' }}
          />
        ))}
        </div>

        {/* a line of light that follows each outfit change down the model */}
        <div className="leaves pointer-events-none absolute inset-0 z-[12]">
          <span key={index} aria-hidden className="look-line depth [--depth:16px] pointer-events-none absolute left-1/2 z-[12] h-0.5 w-[70cqw] -translate-x-1/2 sm:w-[24cqw]" />
        </div>

        <div className={`${extras} absolute inset-x-6 bottom-6 z-20 flex flex-col items-center gap-3 lg:bottom-8 lg:left-auto lg:right-8 lg:w-[28%] lg:items-end lg:text-right`}>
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

        <button type="button" aria-label="Previous garment" onClick={() => go(-1)} className={`${extras} btn glass absolute left-4 top-[68%] z-20 h-11 w-11 rounded-full lg:left-[31%] lg:top-1/2`}>←</button>
        <button type="button" aria-label="Next garment" onClick={() => go(1)} className={`${extras} btn glass absolute right-4 top-[68%] z-20 h-11 w-11 rounded-full lg:right-[31%] lg:top-1/2`}>→</button>
      </div>
      </div>
    </section>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { tilt } from '@/lib/tilt'

const card = 'w-full max-w-xs glass rounded-2xl p-6'
const line = 'h-9 rounded-lg border border-white/15 px-3 text-sm leading-9 text-white'

const steps = [
  {
    title: 'Create your account',
    text: 'Sign up with your shop name and email. Your API key is ready on the dashboard straight away.',
    visual: (
      <div className={`${card} space-y-3`}>
        <p className="text-center font-semibold text-white">Welcome to TryOn.ai</p>
        <div className={line}>My Clothing Shop</div>
        <div className={line}>you@example.com</div>
        <div className="rounded-full bg-orange py-2 text-center text-sm font-semibold text-ink">Create free account</div>
      </div>
    ),
  },
  {
    title: 'Paste the script',
    text: 'Copy the script tag from your dashboard and add it once to your product pages.',
    visual: (
      <pre className="w-full max-w-xs overflow-hidden rounded-2xl bg-ink p-5 text-xs leading-6 text-silver">{`<script
  src=".../widget.js"
  data-api-key="YOUR_KEY"
  data-api-url="...">
</script>`}</pre>
    ),
  },
  {
    title: 'Add a try-on button',
    text: 'Put one button beside each product and point it at that product’s photo.',
    visual: (
      <div className={`${card} text-center`}>
        <img src="/garments/cutouts/pink-stripe-shirt.webp" alt="" className="mx-auto h-44 object-contain" />
        <p className="mt-3 text-sm font-semibold text-white">Pink Stripe Shirt</p>
        <div className="mt-3 rounded-full bg-orange py-2 text-sm font-semibold text-ink">Try it on</div>
      </div>
    ),
  },
  {
    title: 'Customers try it on',
    text: 'They upload a photo and see themselves wearing your product, usually within two minutes.',
    visual: (
      <div className={`${card} overflow-hidden !pb-0`}>
        <img src="/looks/g5.webp" alt="A model wearing the pink stripe shirt" className="mx-auto h-72 object-cover object-top" />
      </div>
    ),
  },
]

const panel = 'flex aspect-square w-full items-center justify-center rounded-[2.5rem] border border-white/15 p-8 backdrop-blur-xl'
// one palette colour per step
const tones = ['bg-orange/40', 'bg-white/15', 'bg-ink/60', 'bg-orange/20']

export default function HowItWorks() {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    // eased wheel scrolling, left off for people who prefer reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true })
    lenisRef.current = lenis
    return () => {
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  function goTo(i: number) {
    const el = refs.current[i]
    if (!el) return
    const offset = -(window.innerHeight - el.offsetHeight) / 2
    if (lenisRef.current) lenisRef.current.scrollTo(el, { offset })
    else el.scrollIntoView({ block: 'center' })
  }

  useEffect(() => {
    // the step crossing the middle of the screen becomes the active one
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step))
      }),
      { rootMargin: '-50% 0px -50% 0px' }
    )
    refs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <section id="how-it-works" className="scroll-mt-16 fade-bark px-6 py-28 sm:py-36">
      <div className="mx-auto max-w-6xl">
      <h2 className="display text-center text-5xl leading-tight text-orange sm:text-7xl sm:leading-tight">
        <span className="block">Easy to set up,</span>
        <span className="block"><span className="rounded-lg bg-orange px-2 text-ink">simple</span> to use</span>
      </h2>

      <div className="mt-16 lg:grid lg:grid-cols-[1fr_1fr_auto] lg:gap-12">
        <ol>
          {steps.map((step, i) => (
            <li key={step.title} data-step={i} ref={(el) => { refs.current[i] = el }} className="flex flex-col justify-center py-8 lg:min-h-[60vh] lg:py-0">
              <p className="text-base font-semibold text-orange">How it works, step {i + 1}</p>
              <h3 className="display mt-3 text-4xl leading-tight text-white sm:text-6xl">{step.title}</h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-silver sm:text-xl">{step.text}</p>
              <div {...tilt} className={`tilt ${panel} ${tones[i]} mt-6 max-w-md lg:hidden`}>{step.visual}</div>
            </li>
          ))}
        </ol>

        <div className="hidden lg:block">
          <div className="sticky top-[20vh] flex h-[60vh] items-center">
            <div className="relative mx-auto aspect-square w-full max-w-[60vh] [perspective:1200px]">
              {steps.map((step, i) => (
                <div key={step.title} aria-hidden={i !== active} className={`absolute inset-0 transition-all duration-500 [backface-visibility:hidden] motion-reduce:transform-none motion-reduce:transition-none ${i === active ? 'opacity-100 delay-300 ease-out' : `pointer-events-none opacity-0 ease-in ${i < active ? '[transform:rotateY(-90deg)]' : '[transform:rotateY(90deg)]'}`}`}>
                  <div {...tilt} className={`tilt ${panel} ${tones[i]} h-full`}>
                    {step.visual}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-[20vh] flex h-[60vh] flex-col items-center justify-center gap-3">
            {steps.map((step, i) => (
              <button
                key={step.title}
                type="button"
                aria-label={`Step ${i + 1}: ${step.title}`}
                aria-current={i === active ? 'step' : undefined}
                onClick={() => goTo(i)}
                className={`btn h-9 w-9 rounded-full text-base font-semibold ${i === active ? 'bg-orange text-ink' : 'glass text-silver'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
      </div>
    </section>
  )
}

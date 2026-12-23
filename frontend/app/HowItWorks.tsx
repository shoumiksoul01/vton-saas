'use client'

import { useEffect, useRef, useState } from 'react'

const card = 'w-full max-w-xs rounded-2xl bg-white p-6 shadow-sm'
const line = 'h-9 rounded-lg border border-gray-200 px-3 text-sm leading-9 text-gray-400'

const steps = [
  {
    title: 'Create your account',
    text: 'Sign up with your shop name and email. Your API key is ready on the dashboard straight away.',
    visual: (
      <div className={`${card} space-y-3`}>
        <p className="text-center font-semibold text-gray-900">Welcome to TryOn.ai</p>
        <div className={line}>My Clothing Shop</div>
        <div className={line}>you@example.com</div>
        <div className="rounded-full bg-indigo-600 py-2 text-center text-sm font-semibold text-white">Create free account</div>
      </div>
    ),
  },
  {
    title: 'Paste the script',
    text: 'Copy the script tag from your dashboard and add it once to your product pages.',
    visual: (
      <pre className="w-full max-w-xs overflow-hidden rounded-2xl bg-gray-900 p-5 text-xs leading-6 text-indigo-200">{`<script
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
        <p className="mt-3 text-sm font-semibold text-gray-900">Pink Stripe Shirt</p>
        <div className="mt-3 rounded-full bg-gray-900 py-2 text-sm font-semibold text-white">Try it on</div>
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

const panel = 'flex aspect-square w-full items-center justify-center rounded-[2.5rem] bg-indigo-100 p-8'

export default function HowItWorks() {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])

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
    <section className="mx-auto max-w-6xl px-6 py-24">
      <h2 className="mx-auto max-w-2xl text-center text-4xl font-medium tracking-tight text-gray-900 sm:text-6xl">
        Easy to set up, <span className="rounded-lg bg-indigo-100 px-2">simple</span> to use
      </h2>

      <div className="mt-12 lg:grid lg:grid-cols-[1fr_1fr_auto] lg:gap-12">
        <ol>
          {steps.map((step, i) => (
            <li key={step.title} data-step={i} ref={(el) => { refs.current[i] = el }} className="flex flex-col justify-center py-10 lg:min-h-[70vh] lg:py-0">
              <p className="text-sm text-gray-500">How it works, step {i + 1}</p>
              <h3 className="mt-3 font-serif text-4xl leading-tight text-gray-900 sm:text-5xl">{step.title}</h3>
              <p className="mt-4 max-w-sm text-gray-600">{step.text}</p>
              <div className={`${panel} mt-6 max-w-md lg:hidden`}>{step.visual}</div>
            </li>
          ))}
        </ol>

        <div className="hidden lg:block">
          <div className="sticky top-0 flex h-screen items-center">
            <div className="relative aspect-square w-full">
              {steps.map((step, i) => (
                <div key={step.title} aria-hidden={i !== active} className={`${panel} absolute inset-0 transition-all duration-500 motion-reduce:transition-none ${i === active ? 'opacity-100' : 'translate-y-4 opacity-0'}`}>
                  {step.visual}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-0 flex h-screen flex-col items-center justify-center gap-3">
            {steps.map((step, i) => (
              <button
                key={step.title}
                type="button"
                aria-label={`Step ${i + 1}: ${step.title}`}
                aria-current={i === active ? 'step' : undefined}
                onClick={() => refs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                className={`h-7 w-7 rounded-full text-sm ${i === active ? 'bg-indigo-600 text-white' : 'text-gray-600'}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import Link from 'next/link'
import { tilt } from '@/lib/tilt'

const plans = [
  {
    name: 'Starter',
    price: 'Free',
    per: '',
    note: 'Perfect for small shops getting started',
    features: ['50 try-ons per month', 'AI-powered results', 'Easy embed widget', 'Email support'],
    href: '/auth/signup',
    cta: 'Get started free',
  },
  {
    name: 'Pro',
    price: '৳2,500',
    per: '/mo',
    note: 'For growing shops that need more',
    features: ['Unlimited try-ons', 'Premium AI quality', 'Priority support'],
    href: null,
    cta: 'Coming soon',
  },
]

const button = 'mt-auto block rounded-full px-6 py-3 text-center font-semibold'

export default function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-16 overflow-clip bg-[linear-gradient(to_bottom,#161316,transparent_14rem,transparent_calc(100%-14rem),#161316),radial-gradient(ellipse_at_100%_50%,#8a3a1a,#453027_35%,#161316_75%)] px-6 py-28 sm:py-36">
      <div className="relative mx-auto max-w-3xl">
        {/* the oversized heading rises slowly behind the glass cards as you scroll */}
        <h2 className="price-rise select-none text-center display text-[31vw] leading-none text-orange md:text-[16rem]">
          Pricing
        </h2>

        <div className="relative -mt-[9vw] grid gap-4 md:-mt-20 md:grid-cols-2">
          {plans.map((plan) => (
            <div key={plan.name} {...tilt} className="tilt flex flex-col rounded-3xl border border-white/20 bg-white/5 p-8 shadow-xl shadow-black/40 backdrop-blur-lg">
              <h3 className="font-semibold text-white">{plan.name} plan</h3>
              <p className="mt-3 text-5xl font-bold tracking-tight text-white">
                {plan.price}
                <span className="text-3xl text-silver">{plan.per}</span>
              </p>
              <p className="mt-2 text-sm text-white">{plan.note}</p>

              <ul className="my-8 space-y-4 border-t border-white/15 pt-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-white">
                    <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange/20 text-xs text-orange">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              {plan.href ? (
                <Link href={plan.href} className={`${button} btn btn-shine bg-orange text-ink`}>{plan.cta}</Link>
              ) : (
                <span className={`${button} bg-white/10 text-white`}>{plan.cta}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

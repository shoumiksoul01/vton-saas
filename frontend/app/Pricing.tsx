import Link from 'next/link'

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
    <section className="overflow-hidden bg-[#ecebe7] px-6 py-20">
      <div className="relative mx-auto max-w-3xl">
        {/* the oversized heading sits behind the glass cards */}
        <h2 className="select-none text-center text-[25vw] font-extrabold leading-none tracking-tighter text-indigo-600 md:text-[13rem]">
          Pricing
        </h2>

        <div className="relative -mt-[9vw] grid gap-4 md:-mt-20 md:grid-cols-2">
          {plans.map((plan) => (
            <div key={plan.name} className="flex flex-col rounded-3xl border border-white/80 bg-white/30 p-8 shadow-xl shadow-indigo-950/10 backdrop-blur-lg">
              <h3 className="font-semibold text-gray-900">{plan.name} plan</h3>
              <p className="mt-3 text-5xl font-bold tracking-tight text-gray-950">
                {plan.price}
                <span className="text-3xl text-gray-600">{plan.per}</span>
              </p>
              <p className="mt-2 text-sm text-gray-700">{plan.note}</p>

              <ul className="my-8 space-y-4 border-t border-gray-900/10 pt-8">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm text-gray-800">
                    <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs text-indigo-700">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              {plan.href ? (
                <Link href={plan.href} className={`${button} bg-indigo-600 text-white hover:bg-indigo-700`}>{plan.cta}</Link>
              ) : (
                <span className={`${button} bg-gray-900/10 text-gray-700`}>{plan.cta}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

import Link from 'next/link'
import HeroRunway from './HeroRunway'
import HowItWorks from './HowItWorks'
import Pricing from './Pricing'
import BeforeAfter from './BeforeAfter'
import Footer from './Footer'

export default function Home() {
  return (
    <main className="min-h-screen bg-ink text-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-white/10">
        <span className="text-xl font-bold text-orange">TryOn.ai</span>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-silver hover:text-orange">Login</Link>
          <Link href="/auth/signup" className="bg-orange text-ink px-4 py-2 rounded-lg hover:bg-orange/90">Get Started Free</Link>
        </div>
      </nav>

      <HeroRunway />

      <BeforeAfter />

      <HowItWorks />

      <Pricing />

      <section className="bg-orange px-6 py-16 text-center text-ink">
        <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Add try-on to your shop</h2>
        <p className="mx-auto mt-4 max-w-md text-lg font-semibold text-ink">Start free with 50 try-ons per month.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/auth/signup" className="rounded-full bg-ink px-6 py-3 font-semibold text-white">Get started free</Link>
          <Link href="/demo" className="rounded-full border border-ink px-6 py-3 font-semibold">Try the live demo</Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}
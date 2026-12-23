import Link from 'next/link'
import HeroRunway from './HeroRunway'
import HowItWorks from './HowItWorks'
import Pricing from './Pricing'
import BeforeAfter from './BeforeAfter'
import Footer from './Footer'

export default function Home() {
  return (
    <main className="min-h-screen bg-cream">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 border-b">
        <span className="text-xl font-bold text-brand-600">TryOn.ai</span>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-gray-600 hover:text-brand-600">Login</Link>
          <Link href="/auth/signup" className="bg-brand-600 text-cream px-4 py-2 rounded-lg hover:bg-brand-700">Get Started Free</Link>
        </div>
      </nav>

      <HeroRunway />

      <BeforeAfter />

      <HowItWorks />

      <Pricing />

      <section className="bg-red px-6 py-16 text-center text-cream">
        <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Add try-on to your shop</h2>
        <p className="mx-auto mt-4 max-w-md text-lg font-semibold text-cream">Start free with 50 try-ons per month.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/auth/signup" className="rounded-full bg-plum px-6 py-3 font-semibold text-cream">Get started free</Link>
          <Link href="/demo" className="rounded-full border border-cream px-6 py-3 font-semibold">Try the live demo</Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}
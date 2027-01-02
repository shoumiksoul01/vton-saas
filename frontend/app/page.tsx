import Link from 'next/link'
import HeroRunway from './HeroRunway'
import HowItWorks from './HowItWorks'
import Pricing from './Pricing'
import BeforeAfter from './BeforeAfter'
import Footer from './Footer'
import Nav from './Nav'
import Ribbon from './Ribbon'
import Faq from './Faq'
import WidgetPreview from './WidgetPreview'

export default function Home() {
  return (
    <main className="min-h-screen bg-ink text-white">
      <Nav />
      <Ribbon />

      <HeroRunway />

      <BeforeAfter />

      <HowItWorks />

      <WidgetPreview />

      <Pricing />

      <Faq />

      <section className="bg-orange px-6 py-28 text-center text-ink">
        <h2 className="display text-4xl sm:text-7xl">Add try-on to your shop</h2>
        <p className="mx-auto mt-6 max-w-md text-lg font-semibold text-ink">Start free with 50 try-ons per month.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/auth/signup" className="btn rounded-full bg-ink px-6 py-3 font-semibold text-white">Get started free</Link>
          <Link href="/demo" className="btn rounded-full border border-ink bg-white/20 backdrop-blur px-6 py-3 font-semibold">Try the live demo</Link>
        </div>
      </section>

      <Footer />
    </main>
  )
}
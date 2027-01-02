import Link from 'next/link'
import CompareSlider from './CompareSlider'

export default function BeforeAfter() {
  return (
    <section className="glow relative bg-ink px-6 py-28 text-center sm:py-36">
      <h2 className="arrive display text-4xl text-white sm:text-6xl">Before and after</h2>
      <p className="mt-6 text-silver">Drag the handle to compare.</p>
      <div className="arrive">
        <CompareSlider />
      </div>
      <Link href="/demo" className="btn btn-shine mt-10 inline-block rounded-full bg-orange px-6 py-3 font-semibold text-ink">Try the live demo</Link>
    </section>
  )
}

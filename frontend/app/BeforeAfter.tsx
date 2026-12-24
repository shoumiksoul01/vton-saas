import Link from 'next/link'
import CompareSlider from './CompareSlider'

export default function BeforeAfter() {
  return (
    <section className="glow bg-ink px-6 py-20 text-center">
      <h2 className="reveal text-3xl font-semibold tracking-tight text-white sm:text-5xl">Before and after</h2>
      <p className="mt-3 text-silver">Drag the handle to compare.</p>
      <div className="reveal">
        <CompareSlider />
      </div>
      <Link href="/demo" className="btn btn-shine mt-10 inline-block rounded-full bg-orange px-6 py-3 font-semibold text-ink">Try the live demo</Link>
    </section>
  )
}

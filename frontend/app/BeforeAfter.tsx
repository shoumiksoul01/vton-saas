import Link from 'next/link'

const photos = [
  { src: '/looks/original.webp', label: 'Original photo', alt: 'A man wearing a maroon polo shirt' },
  { src: '/looks/g5.webp', label: 'With the pink stripe shirt', alt: 'The same man wearing the pink stripe shirt' },
]

export default function BeforeAfter() {
  return (
    <section className="bg-cream px-6 py-20 text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-brand-950 sm:text-5xl">Before and after</h2>
      <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:gap-6">
        {photos.map((p) => (
          <figure key={p.src}>
            <div className="overflow-hidden rounded-3xl border border-gray-200 bg-cream">
              <img src={p.src} alt={p.alt} width={600} height={900} loading="lazy" className="h-auto w-full mix-blend-multiply" />
            </div>
            <figcaption className="mt-3 text-sm font-semibold text-gray-800 sm:text-base">{p.label}</figcaption>
          </figure>
        ))}
      </div>
      <Link href="/demo" className="mt-10 inline-block rounded-full bg-brand-600 px-6 py-3 font-semibold text-cream hover:bg-brand-700">Try the live demo</Link>
    </section>
  )
}

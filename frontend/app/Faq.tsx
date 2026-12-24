import Link from 'next/link'

const snippet = `<button class="tryon-trigger"
  data-garment-image="YOUR_PRODUCT_IMAGE_URL"
  data-garment-desc="white cotton shirt">Try it on</button>`

const faqs = [
  {
    q: 'What happens to customers’ photos?',
    a: <>The photo goes to our server and then to an outside AI service to make the preview. Our server deletes its temporary copy when the request finishes, and we do not save it in our database. The AI provider’s own terms apply too. See the <Link href="/privacy" className="text-orange underline">privacy policy</Link>.</>,
  },
  {
    q: 'How long does a try-on take?',
    a: <>It can take up to 2 minutes, and longer or fail when the AI service is busy. Customers should keep the window open.</>,
  },
  {
    q: 'Which clothing is supported?',
    a: <>Upper-body clothing such as shirts, T-shirts and polos. Trousers, shoes and accessories are not supported on the free plan. A clear, front-facing photo of the customer and of the garment works best.</>,
  },
  {
    q: 'How do I install the widget?',
    a: (
      <>
        <p>Sign up, copy the script tag from your dashboard and add it to your product page. Then add a button for each product:</p>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-ink p-4 text-xs text-silver">{snippet}</pre>
        <p className="mt-3">For the dark popup, add <code className="text-orange">data-theme=&quot;dark&quot;</code> to the script tag. Product images must be on your own site, or on a host that allows cross-site requests.</p>
      </>
    ),
  },
]

export default function Faq() {
  return (
    <section id="faq" className="glow scroll-mt-16 bg-ink px-6 py-20">
      <div className="mx-auto max-w-2xl">
        <h2 className="reveal text-center text-3xl font-semibold tracking-tight text-white sm:text-5xl">Questions from shop owners</h2>
        <div className="mt-10 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="glass group rounded-2xl">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 font-semibold text-white hover:text-orange focus-visible:outline-2 focus-visible:outline-orange [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="text-2xl leading-none text-orange transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
              </summary>
              <div className="px-5 pb-5 leading-relaxed text-silver">{f.a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

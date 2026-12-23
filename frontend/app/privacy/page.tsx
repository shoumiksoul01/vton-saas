import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '../Footer'

export const metadata: Metadata = { title: 'Privacy policy | TryOn.ai' }

const sections = [
  ['Photos you upload', 'Your photo and the garment image are sent to our server to create the try-on. Our server deletes its temporary copies of them when the request finishes, and we do not save them in our database.'],
  ['AI providers', 'To generate the result, the images are sent to an outside AI service: IDM-VTON on Hugging Face for the demo and Starter shops, or fashn.ai for Pro shops. Their own privacy terms apply to what they receive.'],
  ['Colour suggestions', 'When you use the try-on on a shop’s website, your photo is also analysed for skin tone so that we can suggest colours.'],
  ['Shop accounts', 'We store the shop name, email address, plan, API key and try-on count. Sign-in is handled by Supabase.'],
  ['Usage and hosting', 'The website uses Vercel Analytics. The public demo keeps your IP address in server memory for up to about a day to limit how often it can be used. Our hosting providers may keep their own logs.'],
  ['Questions or deletion requests', 'Email sheikhshoumik64@gmail.com to ask about your data or to have a shop account deleted.'],
]

export default function Privacy() {
  return (
    <main className="min-h-screen bg-white text-gray-800">
      <div className="mx-auto max-w-2xl px-6 py-16">
        <Link href="/" className="font-bold text-brand-600">TryOn.ai</Link>
        <h1 className="mt-8 text-4xl font-bold text-brand-950">Privacy policy</h1>
        <p className="mt-2 text-sm text-gray-500">Last updated 24 December 2026</p>
        {sections.map(([title, text]) => (
          <section key={title} className="mt-8">
            <h2 className="text-xl font-semibold text-brand-950">{title}</h2>
            <p className="mt-2 leading-relaxed">{text}</p>
          </section>
        ))}
      </div>
      <Footer />
    </main>
  )
}

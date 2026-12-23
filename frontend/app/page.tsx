import Link from 'next/link'
import HeroRunway from './HeroRunway'

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 border-b">
        <span className="text-xl font-bold text-indigo-600">TryOn.ai</span>
        <div className="flex gap-4">
          <Link href="/auth/login" className="text-gray-600 hover:text-indigo-600">Login</Link>
          <Link href="/auth/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">Get Started Free</Link>
        </div>
      </nav>

      <HeroRunway />

      {/* How It Works */}
      <section className="px-8 py-20 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: '1', title: 'Sign Up & Get API Key', desc: 'Create your free account and get a unique API key instantly.' },
            { step: '2', title: 'Embed One Line of Code', desc: 'Paste a single script tag into your website. No coding skills needed.' },
            { step: '3', title: 'Customers Try On Clothes', desc: 'Your customers upload their photo and see themselves wearing your products.' },
          ].map((item) => (
            <div key={item.step} className="flex flex-col items-center text-center p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xl font-bold mb-4">{item.step}</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
              <p className="text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="px-8 py-20 bg-gray-50">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Simple Pricing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Starter */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Starter</h3>
            <div className="text-4xl font-bold text-gray-900 mb-1">Free</div>
            <p className="text-gray-500 mb-6">Perfect for small shops getting started</p>
            <ul className="space-y-3 mb-8">
              {['50 try-ons per month', 'AI-powered results', 'Easy embed widget', 'Email support'].map((f) => (
                <li key={f} className="flex items-center gap-2 text-gray-700">
                  <span className="text-indigo-600">✓</span>{f}
                </li>
              ))}
            </ul>
            <Link href="/auth/signup" className="block text-center bg-gray-100 text-gray-800 px-6 py-3 rounded-xl font-semibold hover:bg-gray-200">Get Started Free</Link>
          </div>
          {/* Pro */}
          <div className="bg-indigo-600 rounded-2xl p-8 text-white">
            <h3 className="text-xl font-bold mb-2">Pro</h3>
            <div className="text-4xl font-bold mb-1">৳2,500<span className="text-lg font-normal">/mo</span></div>
            <p className="text-indigo-200 mb-6">For growing shops that need more</p>
            <ul className="space-y-3 mb-8">
              {['Unlimited try-ons', 'Premium AI quality', 'Priority support'].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span>✓</span>{f}
                </li>
              ))}
            </ul>
            <span className="block text-center border border-indigo-300 px-6 py-3 rounded-xl font-semibold">Coming soon</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-400 text-sm border-t">
        © 2025 TryOn.ai — Built for clothing shops in Bangladesh
      </footer>
    </main>
  )
}
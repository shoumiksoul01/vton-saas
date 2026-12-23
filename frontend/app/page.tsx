import Link from 'next/link'
import HeroRunway from './HeroRunway'
import HowItWorks from './HowItWorks'
import Pricing from './Pricing'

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

      <HowItWorks />

      <Pricing />

      {/* Footer */}
      <footer className="text-center py-8 text-gray-400 text-sm border-t">
        © 2025 TryOn.ai — Built for clothing shops in Bangladesh
      </footer>
    </main>
  )
}
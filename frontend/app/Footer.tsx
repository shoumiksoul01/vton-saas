import Link from 'next/link'

const link = 'hover:text-white'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-ink px-6 py-12 text-sm text-silver">
      <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-white">TryOn.ai</p>
          <p className="mt-2">Built for clothing shops in Bangladesh.</p>
        </div>
        <nav aria-label="Product" className="flex flex-col items-start gap-2">
          <p className="font-semibold text-orange">Product</p>
          <Link href="/demo" className={link}>Live demo</Link>
          <Link href="/auth/signup" className={link}>Sign up</Link>
          <Link href="/privacy" className={link}>Privacy policy</Link>
        </nav>
        <div className="flex flex-col items-start gap-2">
          <p className="font-semibold text-orange">Contact</p>
          <a href="mailto:sheikhshoumik64@gmail.com" className={link}>sheikhshoumik64@gmail.com</a>
          <a href="https://github.com/shoumiksoul01" className={link}>GitHub</a>
          <a href="https://linkedin.com/in/sheikh-shoumik-haque" className={link}>LinkedIn</a>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-5xl border-t border-white/10 pt-6">© 2026 TryOn.ai</p>
    </footer>
  )
}

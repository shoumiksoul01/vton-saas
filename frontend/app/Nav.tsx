'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

const sections = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
]

const link = 'text-silver hover:text-orange'
const cta = 'btn btn-shine rounded-lg bg-orange px-4 py-2 text-ink'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between border-b border-white/10 bg-ink/60 px-5 py-4 backdrop-blur-xl md:px-8">
      <img src="/logo.svg" alt="TryOn.ai" className="h-9 w-auto" />

      <div className="hidden items-center gap-8 md:flex">
        {sections.map((s) => <a key={s.href} href={s.href} className={link}>{s.label}</a>)}
      </div>
      <div className="hidden items-center gap-4 md:flex">
        <Link href="/auth/login" className={link}>Login</Link>
        <Link href="/auth/signup" className={cta}>Get Started Free</Link>
      </div>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="btn glass flex h-10 w-10 items-center justify-center rounded-lg text-xl md:hidden"
      >
        {open ? '✕' : '☰'}
      </button>

      {open && (
        <div id="mobile-menu" className="menu-in absolute inset-x-0 top-full flex flex-col gap-1 border-b border-white/10 bg-ink px-5 py-4 md:hidden">
          {sections.map((s) => <a key={s.href} href={s.href} onClick={close} className={`${link} py-3`}>{s.label}</a>)}
          <Link href="/auth/login" onClick={close} className={`${link} py-3`}>Login</Link>
          <Link href="/auth/signup" onClick={close} className={`${cta} mt-2 text-center`}>Get Started Free</Link>
        </div>
      )}
    </nav>
  )
}

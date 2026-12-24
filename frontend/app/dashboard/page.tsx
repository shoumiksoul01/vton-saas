'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function Dashboard() {
  const router = useRouter()
  const [apiKey, setApiKey] = useState('')
  const [email, setEmail] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const key = localStorage.getItem('api_key')
    const em = localStorage.getItem('email')
    if (!key) {
      router.push('/auth/login')
      return
    }
    setApiKey(key)
    setEmail(em || '')
  }, [router])

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleLogout = () => {
    localStorage.removeItem('api_key')
    localStorage.removeItem('email')
    router.push('/')
  }

  const embedCode = `<script src="https://vton-saas-zeta.vercel.app/widget.js"
  data-api-key="${apiKey}"
  data-api-url="https://tryon-saas-backend.onrender.com"></script>`

  const buttonCode = `<button class="tryon-trigger"
  data-garment-image="YOUR_PRODUCT_IMAGE_URL"
  data-garment-desc="white cotton shirt">Try it on</button>`

  return (
    <main className="glow min-h-screen bg-ink">
      <nav className="sticky top-0 z-50 bg-ink/60 backdrop-blur-xl border-b border-white/10 px-6 py-4 flex justify-between items-center">
        <Link href="/"><img src="/logo.svg" alt="TryOn.ai" className="inline-block h-9 w-auto" /></Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-white font-medium">{email}</span>
          <button
            onClick={handleLogout}
            className="text-sm text-white font-medium hover:text-red-400"
          >
            Log out
          </button>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="display text-4xl text-white mb-1">Dashboard</h1>
        <p className="text-silver text-sm mb-8">Manage your TryOn.ai integration</p>

        <div className="glass rounded-2xl p-6 mb-6">
          <h2 className="text-base font-semibold text-white mb-1">Your API Key</h2>
          <p className="text-xs text-silver mb-3">Keep this private. Use it in your embed code below.</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={apiKey}
              readOnly
              className="flex-1 border border-white/15 rounded-lg px-4 py-2 text-sm font-mono bg-ink text-white"
            />
            <button
              onClick={handleCopy}
              className="btn btn-shine px-4 py-2 bg-orange text-ink rounded-lg text-sm font-medium"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 mb-6">
          <h2 className="text-base font-semibold text-white mb-1">Embed Code</h2>
          <p className="text-xs text-silver mb-3">
            1. Paste this script once, just before the closing body tag of your product pages.
          </p>
          <div className="bg-ink rounded-lg p-4 text-orange text-xs font-mono overflow-x-auto whitespace-pre">{embedCode}</div>
          <p className="text-xs text-silver mt-4 mb-3">
            2. Add this button next to each product, with that product&apos;s own image address.
          </p>
          <div className="bg-ink rounded-lg p-4 text-orange text-xs font-mono overflow-x-auto whitespace-pre">{buttonCode}</div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="text-base font-semibold text-white mb-1">Plan</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white">Current plan: <span className="font-semibold text-orange">Starter (Free)</span></p>
              <p className="text-xs text-silver mt-1">50 try-ons per month included</p>
            </div>
            <span className="text-sm text-silver">Pro coming soon</span>
          </div>
        </div>
      </div>
    </main>
  )
}
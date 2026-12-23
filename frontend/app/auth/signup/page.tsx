'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signUp } from '@/lib/api'

export default function SignUp() {
  const router = useRouter()
  const [shopName, setShopName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    setLoading(true)
    setError('')
    try {
      const res = await signUp(email, password, shopName)
      if (res.user?.api_key) {
        localStorage.setItem('api_key', res.user.api_key)
        localStorage.setItem('email', email)
        router.push('/dashboard')
      } else {
        setError(res.detail || 'Signup failed. Please try again.')
      }
    } catch {
      setError('Something went wrong. Please try again.')
    }
    setLoading(false)
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-bark to-ink flex items-center justify-center px-4">
      <div className="bg-bark rounded-2xl shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-orange">TryOn.ai</Link>
          <p className="text-silver mt-2">Create your free account</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1">Shop Name</label>
            <input
              type="text"
              value={shopName}
              onChange={e => setShopName(e.target.value)}
              placeholder="My Clothing Shop"
              className="w-full border border-white/15 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange text-white bg-bark"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-white/15 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange text-white bg-bark"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full border border-white/15 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange text-white bg-bark"
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-orange text-ink py-3 rounded-xl font-semibold hover:bg-orange/90 disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create Free Account'}
          </button>
        </div>

        <p className="text-center text-silver text-sm mt-6">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-orange font-medium hover:underline">Log in</Link>
        </p>
      </div>
    </main>
  )
}
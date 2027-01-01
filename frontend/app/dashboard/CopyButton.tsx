'use client'

import { useEffect, useState } from 'react'

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      // the browser blocked the clipboard: show no checkmark
    }
  }

  return (
    <button type="button" onClick={copy} aria-label={`Copy ${label}`} className="btn btn-shine flex h-9 w-24 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-orange text-sm font-medium text-ink">
      {copied ? (
        <svg aria-hidden viewBox="0 0 24 24" className="check-draw h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 13l4 4L19 7" pathLength="1" />
        </svg>
      ) : 'Copy'}
      <span role="status" className="sr-only">{copied ? 'Copied' : ''}</span>
    </button>
  )
}

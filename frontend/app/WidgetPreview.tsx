'use client'

import { useEffect, useState } from 'react'

// A look-alike of public/widget.js inside a fake shop. It never calls the API.
type Step = 'closed' | 'upload' | 'ready' | 'loading' | 'result'

const themes = {
  dark: { modal: 'bg-ink text-white border-white/15', muted: 'text-silver', line: 'border-white/15', button: 'bg-orange text-ink' },
  light: { modal: 'bg-white text-ink border-[#ddd]', muted: 'text-[#666]', line: 'border-[#ddd]', button: 'bg-ink text-white' },
}

export default function WidgetPreview() {
  const [step, setStep] = useState<Step>('closed')
  const [theme, setTheme] = useState<keyof typeof themes>('dark')
  const t = themes[theme]
  const open = step !== 'closed'
  const primary = `btn mt-3 w-full rounded-full py-3 text-sm font-semibold ${t.button}`

  useEffect(() => {
    if (step !== 'loading') return
    const timer = setTimeout(() => setStep('result'), 1800)
    return () => clearTimeout(timer)
  }, [step])

  return (
    <section id="preview" className="glow scroll-mt-16 bg-ink px-6 py-20 text-center">
      <h2 className="reveal display text-4xl text-white sm:text-6xl">See it in your store</h2>
      <p className="mx-auto mt-3 max-w-md text-silver">Tap “Try it on” in this sample shop. The preview uses a sample photo and result.</p>

      <div role="group" aria-label="Popup theme" className="mt-6 flex justify-center gap-2">
        {(['dark', 'light'] as const).map((name) => (
          <button key={name} type="button" aria-pressed={theme === name} onClick={() => setTheme(name)}
            className={`btn rounded-full px-5 py-1.5 text-sm font-semibold capitalize ${theme === name ? 'bg-orange text-ink' : 'glass text-silver'}`}>
            {name} popup
          </button>
        ))}
      </div>

      <div className="glass mx-auto mt-8 w-full max-w-[320px] rounded-[2.75rem] p-2.5">
        <div
          className="relative h-[600px] overflow-hidden rounded-[2.2rem] bg-[#f4efe9] text-left text-ink"
          onKeyDown={(e) => e.key === 'Escape' && setStep('closed')}
        >
          {/* the fake product page */}
          <div inert={open} className="flex h-full flex-col p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold">Your Shop</span>
              <span className="text-[#666]">Cart (0)</span>
            </div>
            <div className="mt-4 flex min-h-0 flex-1 items-center justify-center rounded-2xl bg-silver/40 p-4">
              <img src="/garments/cutouts/pink-stripe-shirt.webp" alt="Pink stripe shirt" className="max-h-full object-contain" />
            </div>
            <p className="mt-4 font-semibold">Pink Stripe Shirt</p>
            <p className="text-sm text-[#666]">৳1,450</p>
            <button type="button" onClick={() => setStep('upload')} className="btn btn-shine mt-3 w-full rounded-full bg-ink py-3 text-sm font-semibold text-white">
              Try it on
            </button>
            <span className="mt-2 w-full rounded-full border border-ink/20 py-3 text-center text-sm font-semibold">Add to cart</span>
          </div>

          {open && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
              <div role="dialog" aria-label="Try It On" className={`relative max-h-full w-full overflow-y-auto rounded-3xl border p-5 ${t.modal}`}>
                <h3 className="mb-4 font-bold">Try It On</h3>
                <button type="button" autoFocus aria-label="Close" onClick={() => setStep('closed')} className={`absolute right-4 top-3 cursor-pointer text-2xl ${t.muted}`}>×</button>

                {step === 'result' ? (
                  <>
                    <img src="/looks/g5.webp" alt="Sample customer wearing the pink stripe shirt" className="h-80 w-full rounded-2xl bg-silver object-cover object-top" />
                    <button type="button" onClick={() => setStep('upload')} className={primary}>Start again</button>
                  </>
                ) : (
                  <>
                    <div className={`flex h-52 items-center justify-center rounded-2xl border-2 border-dashed p-3 text-center text-sm ${t.line} ${t.muted}`}>
                      {step === 'upload' ? 'Your customer uploads a photo here' : <img src="/looks/original.webp" alt="Sample customer photo" className="h-full rounded-lg object-contain" />}
                    </div>
                    {step === 'upload' ? (
                      <button type="button" onClick={() => setStep('ready')} className={primary}>Use sample photo</button>
                    ) : (
                      <button type="button" disabled={step === 'loading'} onClick={() => setStep('loading')} className={`${primary} disabled:opacity-60`}>
                        {step === 'loading' ? 'Generating…' : 'Try it on'}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="mt-4 text-sm text-silver">A real try-on can take up to 2 minutes.</p>
    </section>
  )
}

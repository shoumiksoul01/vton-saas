'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { demoTryOn } from '@/lib/api'
import GarmentRunway, { type Garment } from './GarmentRunway'

const garments: Garment[] = [
  { id: 'g1', name: 'Classic White Shirt', image: '/garments/white-shirt.jpg', cutout: '/garments/cutouts/white-shirt.webp', description: 'a white formal cotton shirt', word: 'white' },
  { id: 'g2', name: 'Navy Blue Polo', image: '/garments/navy-polo.jpg', cutout: '/garments/cutouts/navy-polo.webp', description: 'a navy blue polo t-shirt', word: 'polo' },
  { id: 'g3', name: 'Striped Oxford', image: '/garments/striped-oxford.jpg', cutout: '/garments/cutouts/striped-oxford.webp', description: 'a blue and white striped oxford shirt', word: 'oxford' },
  { id: 'g4', name: 'Black Crew Neck Tee', image: '/garments/black-tee.jpg', cutout: '/garments/cutouts/black-tee.webp', description: 'a plain black crew neck t-shirt', word: 'tee' },
  { id: 'g5', name: 'Pink Stripe Shirt', image: '/garments/pink-stripe-shirt.jpg', cutout: '/garments/cutouts/pink-stripe-shirt.webp', description: 'a pink and white striped shirt', word: 'stripe' },
  { id: 'g6', name: 'Striped Blue Shirt', image: '/garments/striped-blue-shirt.webp', cutout: '/garments/cutouts/striped-blue-shirt.webp', description: 'a royal blue shirt with white stripes', word: 'blue' },
  { id: 'g7', name: 'Lapel Shirt', image: '/garments/lapel-shirt.jpg', cutout: '/garments/cutouts/lapel-shirt.webp', description: 'a teal blue pinstriped button-down shirt', word: 'lapel' },
]

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

async function imageUrlToBase64(url: string): Promise<string> {
  const res = await fetch(url)
  const blob = await res.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve((reader.result as string).split(',')[1])
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

// messages follow elapsed time only: the server does not report progress
function statusMessage(seconds: number) {
  if (seconds < 8) return 'Sending your photo…'
  if (seconds < 45) return 'Waiting for the AI to fit the garment…'
  if (seconds < 120) return 'Still working. Keep this page open.'
  return 'This is taking longer than usual. The server may be busy.'
}

export default function DemoPage() {
  const [garmentIndex, setGarmentIndex] = useState(0)
  const selectedGarment = garments[garmentIndex]
  const [personFile, setPersonFile] = useState<File | null>(null)
  const [personPreview, setPersonPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [showBefore, setShowBefore] = useState(false)
  const [dragging, setDragging] = useState(false)

  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    if (!loading) return
    const timer = setInterval(() => setSeconds((n) => n + 1), 1000)
    return () => clearInterval(timer)
  }, [loading])

  function choosePhoto(file: File | undefined) {
    if (!file || loading) return
    if (!file.type.startsWith('image/')) {
      setError('That file is not an image. Choose a JPG, PNG or WebP photo.')
      return
    }
    setPersonFile(file)
    setPersonPreview(URL.createObjectURL(file))
    setResultImage(null)
    setError(null)
  }

  async function useSamplePhoto() {
    setError(null)
    try {
      const res = await fetch('/looks/original.webp')
      if (!res.ok) throw new Error()
      const blob = await res.blob()
      choosePhoto(new File([blob], 'sample.webp', { type: 'image/webp' }))
    } catch {
      setError('The sample photo could not be loaded. Please try again.')
    }
  }

  async function handleTryOn() {
    if (!personFile) {
      setError('Please upload a photo.')
      return
    }

    setSeconds(0)
    setLoading(true)
    setError(null)
    setResultImage(null)
    setShowBefore(false)

    try {
      const personBase64 = await fileToBase64(personFile)
      const garmentBase64 = await imageUrlToBase64(selectedGarment.image)

      const res = await demoTryOn(personBase64, garmentBase64, selectedGarment.description)

      if (res.result_image) {
        setResultImage(`data:image/png;base64,${res.result_image}`)
      } else {
        setError(res.detail || res.error || 'Try-on failed. Please try again.')
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleDownload() {
    if (!resultImage) return
    const link = document.createElement('a')
    link.href = resultImage
    link.download = 'tryon-result.png'
    link.click()
  }

  const disabledLook = !personFile && !resultImage

  return (
    <div className="glow flex min-h-screen flex-col bg-ink font-sans text-white">
      <header className="mx-auto flex w-full max-w-7xl items-baseline justify-between px-6 py-5">
        <h1 className="text-xl font-semibold tracking-tight">Fashion Store BD</h1>
        <Link href="/" className="text-sm text-silver hover:text-orange">Powered by TryOn.ai</Link>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 content-center gap-6 px-4 pb-10 sm:px-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-center">
        <GarmentRunway
          garments={garments}
          index={garmentIndex}
          disabled={loading}
          onChange={(next) => {
            setGarmentIndex(next)
            setResultImage(null)
            setError(null)
          }}
        />

        <section aria-label="Your try-on" className="glass rounded-3xl p-5 sm:p-6">
          <h2 className="display text-3xl">{resultImage ? 'Here’s your look' : 'See it on you'}</h2>
          <p className="mt-1 mb-4 text-sm text-silver">
            Your photo is sent to a third-party AI model to make the preview.
          </p>

          {/* one fixed frame for every state, so nothing jumps when the result arrives */}
          <div className="relative h-[420px]">
            {(loading || resultImage) && personPreview ? (
              <div className="absolute inset-0 overflow-hidden rounded-2xl bg-white/5">
                <img
                  src={personPreview}
                  alt={loading ? 'Your photo, being processed' : showBefore ? 'Your original photo' : ''}
                  className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 motion-reduce:transition-none ${loading ? 'opacity-70' : showBefore ? 'opacity-100' : 'opacity-0'}`}
                />
                {loading && <span aria-hidden className="scan pointer-events-none absolute inset-x-0 h-1/4" />}
                {resultImage && (
                  <>
                    <img
                      src={resultImage}
                      alt={showBefore ? '' : `You wearing the ${selectedGarment.name}`}
                      className={`handoff absolute inset-0 h-full w-full object-contain transition-opacity duration-500 motion-reduce:transition-none ${showBefore ? 'opacity-0' : 'opacity-100'}`}
                    />
                  <div role="group" aria-label="Compare" className="absolute inset-x-0 top-3 z-10 flex justify-center gap-1">
                    {[true, false].map((before) => (
                      <button
                        key={String(before)}
                        type="button"
                        aria-pressed={showBefore === before}
                        onClick={() => setShowBefore(before)}
                        className={`btn rounded-full px-5 py-1.5 text-sm font-semibold ${showBefore === before ? 'bg-orange text-ink' : 'glass text-silver'}`}
                      >
                        {before ? 'Before' : 'After'}
                      </button>
                    ))}
                  </div>
                  </>
                )}
              </div>
            ) : (
            <label
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={(e) => {
                // moving over a child also fires this, so ignore it
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false)
              }}
              onDrop={(e) => {
                e.preventDefault()
                setDragging(false)
                choosePhoto(e.dataTransfer.files[0])
              }}
              className={`absolute inset-0 flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-3 text-center transition duration-200 hover:border-orange focus-within:border-orange motion-reduce:transition-none ${dragging ? 'scale-[1.03] border-orange bg-orange/15 motion-reduce:scale-100' : 'border-white/15 bg-white/5'}`}
            >
              <input type="file" accept="image/*" disabled={loading} onChange={(e) => choosePhoto(e.target.files?.[0])} className="sr-only" />
              {personPreview ? (
                <img src={personPreview} alt="Your photo" className="max-h-full rounded-xl" />
              ) : (
                <>
                  <svg aria-hidden width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="text-orange">
                    <path d="M12 16V4M7 9l5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
                  </svg>
                  <span className="mt-3 font-medium">Drop your photo here, or click to choose</span>
                  <span className="mt-4 space-y-1 text-sm text-silver">
                    <span className="block">Face the camera</span>
                    <span className="block">Use good light</span>
                    <span className="block">Keep your upper body visible</span>
                  </span>
                </>
              )}
            </label>
            )}
          </div>

          {!resultImage && !loading && (
            <button type="button" onClick={useSamplePhoto} className="btn glass mt-3 w-full rounded-full py-2.5 text-sm font-medium">
              Use a sample photo
            </button>
          )}

          <button
            onClick={resultImage ? handleDownload : handleTryOn}
            disabled={loading || disabledLook}
            aria-busy={loading}
            className={`btn relative mt-3 w-full overflow-hidden rounded-full py-3.5 font-medium ${loading ? 'glass text-white' : disabledLook ? 'glass text-silver' : 'btn-shine bg-orange text-ink'}`}
          >
            {/* loops, because the server does not report real progress */}
            {loading && <span aria-hidden className="progress-bar absolute inset-y-0 left-0 w-1/3 bg-orange/50 motion-reduce:hidden" />}
            <span className="relative">{loading ? `Creating your look… ${seconds}s` : resultImage ? 'Download' : personFile ? 'Try it on' : 'Upload a photo first'}</span>
          </button>
          {resultImage && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setGarmentIndex((garmentIndex + 1) % garments.length)
                  setResultImage(null)
                }}
                className="btn glass rounded-full py-2.5 text-sm font-medium"
              >
                Try another shirt
              </button>
              <button
                type="button"
                onClick={() => {
                  setResultImage(null)
                  setPersonFile(null)
                  setPersonPreview(null)
                }}
                className="btn glass rounded-full py-2.5 text-sm font-medium"
              >
                Change photo
              </button>
            </div>
          )}

          {loading && <p role="status" className="mt-3 text-center text-sm text-silver">{statusMessage(seconds)}</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
        </section>
      </main>
    </div>
  )
}

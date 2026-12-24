'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { demoTryOn } from '@/lib/api'
import GarmentRunway, { type Garment } from './GarmentRunway'

const garments: Garment[] = [
  { id: 'g1', name: 'Classic White Shirt', image: '/garments/white-shirt.jpg', cutout: '/garments/cutouts/white-shirt.webp', description: 'a white formal cotton shirt', word: 'white', color: '#453027' },
  { id: 'g2', name: 'Navy Blue Polo', image: '/garments/navy-polo.jpg', cutout: '/garments/cutouts/navy-polo.webp', description: 'a navy blue polo t-shirt', word: 'polo', color: '#453027' },
  { id: 'g3', name: 'Striped Oxford', image: '/garments/striped-oxford.jpg', cutout: '/garments/cutouts/striped-oxford.webp', description: 'a blue and white striped oxford shirt', word: 'oxford', color: '#453027' },
  { id: 'g4', name: 'Black Crew Neck Tee', image: '/garments/black-tee.jpg', cutout: '/garments/cutouts/black-tee.webp', description: 'a plain black crew neck t-shirt', word: 'tee', color: '#453027' },
  { id: 'g5', name: 'Pink Stripe Shirt', image: '/garments/pink-stripe-shirt.jpg', cutout: '/garments/cutouts/pink-stripe-shirt.webp', description: 'a pink and white striped shirt', word: 'stripe', color: '#453027' },
  { id: 'g6', name: 'Striped Blue Shirt', image: '/garments/striped-blue-shirt.webp', cutout: '/garments/cutouts/striped-blue-shirt.webp', description: 'a royal blue shirt with white stripes', word: 'blue', color: '#453027' },
  { id: 'g7', name: 'Lapel Shirt', image: '/garments/lapel-shirt.jpg', cutout: '/garments/cutouts/lapel-shirt.webp', description: 'a teal blue pinstriped button-down shirt', word: 'lapel', color: '#453027' },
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

  async function handleTryOn() {
    if (!personFile) {
      setError('Please upload a photo.')
      return
    }

    setSeconds(0)
    setLoading(true)
    setError(null)
    setResultImage(null)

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

  return (
    <div
      className="min-h-screen font-sans text-white transition-colors duration-700 motion-reduce:transition-none"
      style={{ backgroundColor: selectedGarment.color }}
    >
      <header className="mx-auto flex max-w-7xl items-baseline justify-between px-6 py-5">
        <h1 className="text-xl font-semibold tracking-tight">Fashion Store BD</h1>
        <Link href="/" className="text-sm text-silver hover:text-white">Powered by TryOn.ai</Link>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 pb-10 sm:px-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-center">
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
          <h2 className="text-2xl font-semibold tracking-tight">{resultImage ? 'Here’s your look' : 'See it on you'}</h2>
          <p className="mt-1 mb-4 text-sm text-silver">
            Use a front-facing, well-lit photo showing your upper body. It is sent to a third-party AI model to make the preview.
          </p>

          {loading && personPreview ? (
            <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-2xl bg-white/5 p-3">
              <img src={personPreview} alt="Your photo, being processed" className="max-h-full rounded-xl opacity-70" />
              <span aria-hidden className="scan pointer-events-none absolute inset-x-0 h-1/4" />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-1.5 overflow-hidden bg-white/10">
                <span className="progress-bar block h-full w-1/3 bg-orange" />
              </span>
            </div>
          ) : resultImage ? (
            <img src={resultImage} alt={`You wearing the ${selectedGarment.name}`} className="mx-auto max-h-[420px] rounded-2xl" />
          ) : (
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                choosePhoto(e.dataTransfer.files[0])
              }}
              className="flex h-72 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-white/15 bg-white/5 p-3 text-center focus-within:border-white/40"
            >
              <input type="file" accept="image/*" disabled={loading} onChange={(e) => choosePhoto(e.target.files?.[0])} className="sr-only" />
              {personPreview ? (
                <img src={personPreview} alt="Your photo" className="max-h-full rounded-xl" />
              ) : (
                <span className="text-silver">Drop your photo here, or click to choose</span>
              )}
            </label>
          )}

          <button
            onClick={resultImage ? handleDownload : handleTryOn}
            disabled={loading || !personFile}
            className="btn btn-shine mt-4 w-full rounded-full bg-orange py-3.5 font-medium text-ink disabled:opacity-40"
          >
            {loading ? `Creating your look… ${seconds}s` : resultImage ? 'Download' : 'Try it on'}
          </button>
          {resultImage && (
            <button onClick={() => setResultImage(null)} className="mt-2 w-full py-2 text-sm underline">Use a different photo</button>
          )}

          {loading && <p role="status" className="mt-3 text-center text-sm text-silver">{statusMessage(seconds)}</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-400">{error}</p>}
        </section>
      </main>
    </div>
  )
}

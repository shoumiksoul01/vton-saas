'use client'

import { useState } from 'react'
import { demoTryOn } from '@/lib/api'
import GarmentRunway, { type Garment } from './GarmentRunway'

const garments: Garment[] = [
  { id: 'g1', name: 'Classic White Shirt', image: '/garments/white-shirt.jpg', cutout: '/garments/cutouts/white-shirt.webp', description: 'a white formal cotton shirt', word: 'white', color: '#dfe3e8' },
  { id: 'g2', name: 'Navy Blue Polo', image: '/garments/navy-polo.jpg', cutout: '/garments/cutouts/navy-polo.webp', description: 'a navy blue polo t-shirt', word: 'polo', color: '#d3d9ea' },
  { id: 'g3', name: 'Striped Oxford', image: '/garments/striped-oxford.jpg', cutout: '/garments/cutouts/striped-oxford.webp', description: 'a blue and white striped oxford shirt', word: 'oxford', color: '#d5e6f3' },
  { id: 'g4', name: 'Black Crew Neck Tee', image: '/garments/black-tee.jpg', cutout: '/garments/cutouts/black-tee.webp', description: 'a plain black crew neck t-shirt', word: 'tee', color: '#e4e1dc' },
  { id: 'g5', name: 'Pink Stripe Shirt', image: '/garments/pink-stripe-shirt.jpg', cutout: '/garments/cutouts/pink-stripe-shirt.webp', description: 'a pink and white striped shirt', word: 'stripe', color: '#f1dcdd' },
  { id: 'g6', name: 'Striped Blue Shirt', image: '/garments/striped-blue-shirt.webp', cutout: '/garments/cutouts/striped-blue-shirt.webp', description: 'a royal blue shirt with white stripes', word: 'blue', color: '#d0dbf2' },
  { id: 'g7', name: 'Lapel Shirt', image: '/garments/lapel-shirt.jpg', cutout: '/garments/cutouts/lapel-shirt.webp', description: 'a teal blue pinstriped button-down shirt', word: 'lapel', color: '#d4e4e6' },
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

export default function DemoPage() {
  const [garmentIndex, setGarmentIndex] = useState(0)
  const selectedGarment = garments[garmentIndex]
  const [personFile, setPersonFile] = useState<File | null>(null)
  const [personPreview, setPersonPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resultImage, setResultImage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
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
    <div className="min-h-screen bg-gray-50">
      {/* Fake shop header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">Fashion Store BD</h1>
        <p className="text-sm text-gray-500">Powered by TryOn.ai</p>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">1 — Pick a garment</h2>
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
        </section>

        {/* Step 2: Upload photo */}
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">2 — Upload your photo</h2>
          <label className="block border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer bg-white text-gray-900">
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
            {personPreview ? (
              <img src={personPreview} alt="preview" className="max-h-64 mx-auto rounded" />
            ) : (
              <span className="text-gray-500">Click or drag image here</span>
            )}
          </label>
        </section>

        {/* Try on button */}
        <button
          onClick={handleTryOn}
          disabled={loading}
          className="w-full bg-gray-900 text-white py-3 rounded-lg font-medium disabled:opacity-50"
        >
          {loading ? 'Generating (this may take up to 2 minutes)...' : 'Try it on'}
        </button>

        {error && <p className="text-red-600 text-sm mt-3">{error}</p>}

        {/* Result */}
        {resultImage && (
          <section className="mt-8">
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-sm font-semibold text-gray-900">Result</h2>
            </div>
            <img src={resultImage} alt="result" className="rounded-lg max-w-md w-full" />
            <button
              onClick={handleDownload}
              className="mt-4 block bg-white border border-gray-300 text-gray-900 px-4 py-2 rounded-lg text-sm"
            >
              Download
            </button>
          </section>
        )}
      </main>
    </div>
  )
}
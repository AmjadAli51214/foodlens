'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'

// ── Types ──────────────────────────────────────────────
type Status = 'idle' | 'analyzing' | 'success' | 'notfood' | 'error'

interface ApiResult {
  food: string | null
  confidence: number
  distance: number
  message: string
}

// ── Helpers ────────────────────────────────────────────
const FOOD_TAGS: Record<string, string[]> = {
  pizza:      ['Italian', 'Baked', 'Popular'],
  burger:     ['American', 'Fast Food'],
  sushi:      ['Japanese', 'Seafood'],
  pasta:      ['Italian', 'Comfort Food'],
  'ice cream':['Dessert', 'Sweet'],
  bruschetta: ['Italian', 'Appetizer'],
  curry:      ['South Asian', 'Spicy'],
  biryani:    ['Pakistani', 'Rice'],
}

function getTags(name: string): string[] {
  const key = Object.keys(FOOD_TAGS).find(k => name.toLowerCase().includes(k))
  return key ? FOOD_TAGS[key] : ['Food', 'Food-101']
}

// ── Main Component ─────────────────────────────────────
export default function FoodDetector() {
  const [status, setStatus]     = useState<Status>('idle')
  const [preview, setPreview]   = useState<string | null>(null)
  const [result, setResult]     = useState<ApiResult | null>(null)
  const [confWidth, setConfWidth] = useState(0)

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'

  const handleFile = useCallback(async (file: File) => {
    // Preview
    const reader = new FileReader()
    reader.onload = e => setPreview(e.target?.result as string)
    reader.readAsDataURL(file)

    setStatus('analyzing')
    setConfWidth(0)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res  = await fetch(`${API_URL}/upload-image/`, { method: 'POST', body: formData })
      const data: ApiResult = await res.json()

      setResult(data)

      if (!data.food) {
        setStatus('notfood')
      } else {
        setStatus('success')
        setTimeout(() => setConfWidth(data.confidence), 100)
      }
    } catch {
      setStatus('error')
    }
  }, [API_URL])

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) handleFile(accepted[0])
  }, [handleFile])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
  })

  const reset = () => {
    setStatus('idle')
    setPreview(null)
    setResult(null)
    setConfWidth(0)
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] relative overflow-x-hidden">

      {/* Bg gradients */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-orange-100/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-green-100/20 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-6 pb-16">

        {/* Header */}
        <header className="pt-12 pb-6 text-center">
          <div className="inline-flex items-center gap-2 bg-[#1A1208] text-[#FAF7F2] text-xs font-medium tracking-widest uppercase px-4 py-1.5 rounded-full mb-5">
            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-[pulseDot_2s_infinite]" />
            AI Powered
          </div>
          <h1 className="font-display font-black text-[clamp(48px,8vw,80px)] leading-none tracking-tight text-[#1A1208]">
            Food<span className="text-orange-500 italic">Lens</span>
          </h1>
          <p className="mt-4 text-base text-[#8A7A6A] font-light">
            Drop any food photo — AI will identify it instantly
          </p>
        </header>

        {/* Upload Zone */}
        {status === 'idle' && (
          <div className="mt-10">
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer bg-white transition-all duration-300
                ${isDragActive
                  ? 'border-orange-500 shadow-[0_20px_60px_rgba(232,98,42,0.12)] -translate-y-0.5'
                  : 'border-[#E8E0D4] hover:border-orange-400 hover:shadow-[0_20px_60px_rgba(232,98,42,0.08)] hover:-translate-y-0.5'
                }`}
            >
              <input {...getInputProps()} />
              <div className={`w-16 h-16 rounded-2xl border border-[#E8E0D4] flex items-center justify-center text-3xl mx-auto mb-5 transition-all duration-300
                ${isDragActive ? 'bg-orange-500 border-orange-500 scale-105 -rotate-3' : 'bg-[#FAF7F2]'}`}>
                🍽️
              </div>
              <p className="font-display text-xl font-bold text-[#1A1208] mb-2">
                {isDragActive ? 'Drop it here!' : 'Drop your food photo here'}
              </p>
              <p className="text-sm text-[#8A7A6A]">
                or <span className="text-orange-500 font-medium">click to browse</span> — JPG, PNG, WEBP
              </p>
            </div>
          </div>
        )}

        {/* Result Card */}
        {status !== 'idle' && (
          <div className="mt-10 animate-[fadeUp_0.5s_ease_forwards]">
            <div className="bg-white rounded-3xl overflow-hidden border border-[#E8E0D4] shadow-[0_8px_40px_rgba(26,18,8,0.06)]">
              <div className="grid grid-cols-1 md:grid-cols-2">

                {/* Image pane */}
                <div className="relative aspect-square overflow-hidden bg-[#FAF7F2] group">
                  {preview && (
                    <Image
                      src={preview}
                      alt="Food preview"
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm text-white text-[11px] tracking-widest uppercase px-3 py-1 rounded-full font-medium">
                    Your Photo
                  </div>
                </div>

                {/* Info pane */}
                <div className="p-10 flex flex-col justify-center">

                  {/* Analyzing */}
                  {status === 'analyzing' && (
                    <div className="text-center">
                      <div className="w-12 h-12 border-[3px] border-[#E8E0D4] border-t-orange-500 rounded-full animate-spin mx-auto mb-5" />
                      <p className="font-display text-xl font-bold text-[#1A1208] mb-2">Analyzing your photo...</p>
                      <p className="text-sm text-[#8A7A6A]">Running AI model</p>
                    </div>
                  )}

                  {/* Success */}
                  {status === 'success' && result?.food && (
                    <div>
                      <p className="text-[11px] tracking-widest uppercase text-orange-500 font-medium mb-3">
                        ✦ Detected Food
                      </p>
                      <h2 className="font-display font-black text-[clamp(28px,4vw,42px)] text-[#1A1208] leading-tight mb-5">
                        {result.food}
                      </h2>

                      {/* Confidence bar */}
                      <div className="mb-6">
                        <div className="flex justify-between text-xs text-[#8A7A6A] mb-2">
                          <span>Match confidence</span>
                          <span>{result.confidence}%</span>
                        </div>
                        <div className="h-1.5 bg-[#E8E0D4] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-orange-500 to-orange-300 rounded-full transition-all duration-1000"
                            style={{ width: `${confWidth}%` }}
                          />
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-2 mb-7">
                        {getTags(result.food).map((tag, i) => (
                          <span
                            key={tag}
                            className={`text-xs font-medium px-3 py-1 rounded-full border ${
                              i === 0
                                ? 'bg-green-50 border-green-200 text-green-700'
                                : 'border-[#E8E0D4] text-[#8A7A6A]'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <button
                        onClick={reset}
                        className="inline-flex items-center gap-2 bg-[#1A1208] text-[#FAF7F2] px-6 py-3 rounded-full text-sm font-medium transition-all hover:bg-orange-500 hover:-translate-y-0.5"
                      >
                        ↺ Try another photo
                      </button>
                    </div>
                  )}

                  {/* Not Food */}
                  {status === 'notfood' && (
                    <div className="text-center">
                      <div className="text-5xl mb-4 animate-[shake_0.5s_ease]">🚫</div>
                      <h3 className="font-display text-2xl font-bold text-[#1A1208] mb-3">
                        That&apos;s not food!
                      </h3>
                      <p className="text-sm text-[#8A7A6A] leading-relaxed mb-4">
                        This image does not look like a food item.<br />
                        Please upload a clear photo of food.
                      </p>
                      <span className="inline-block bg-red-50 text-red-600 text-xs font-medium px-4 py-1.5 rounded-full border border-red-200 mb-6">
                        Only {result?.confidence}% confidence — only upload food image 🍽️
                      </span>
                      <br />
                      <button
                        onClick={reset}
                        className="inline-flex items-center gap-2 bg-[#1A1208] text-[#FAF7F2] px-6 py-3 rounded-full text-sm font-medium transition-all hover:bg-orange-500 hover:-translate-y-0.5"
                      >
                        ↺ Upload food image
                      </button>
                    </div>
                  )}

                  {/* Error */}
                  {status === 'error' && (
                    <div className="text-center">
                      <div className="text-4xl mb-3">⚠️</div>
                      <p className="text-sm text-red-600 mb-5">
                        Cannot connect to API.<br />Make sure backend server is running.
                      </p>
                      <button
                        onClick={reset}
                        className="inline-flex items-center gap-2 bg-[#1A1208] text-[#FAF7F2] px-6 py-3 rounded-full text-sm font-medium transition-all hover:bg-orange-500"
                      >
                        ↺ Try again
                      </button>
                    </div>
                  )}

                </div>
              </div>
            </div>
          </div>
        )}

        <footer className="text-center pt-12 text-sm text-[#8A7A6A]">
          Powered by <span className="text-orange-500">CLIP + FAISS</span> — Food-101 · 101 categories
        </footer>
      </div>
    </div>
  )
}

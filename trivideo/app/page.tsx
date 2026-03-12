'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function Home() {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const trimmed = url.trim()
    if (!trimmed) return

    setLoading(true)

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }

      // Store result in sessionStorage so results + quiz pages can read it
      sessionStorage.setItem(`analysis_${data.videoId}`, JSON.stringify(data))
      router.push(`/results/${data.videoId}`)
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-65px)] px-4">
      <div className="w-full max-w-xl">
        {/* Hero */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold tracking-tight mb-3">
            Learn anything from{' '}
            <span className="text-violet-400">any video</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Paste a YouTube URL. We'll identify the key moments, build flashcards, and quiz you.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex gap-2">
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm placeholder:text-gray-500 focus:outline-none focus:border-violet-500 transition-colors"
              required
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className="bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-medium px-5 py-3 rounded-lg text-sm transition-colors whitespace-nowrap"
            >
              {loading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>

          {error && (
            <p className="text-red-400 text-sm bg-red-900/20 border border-red-800 rounded-lg px-4 py-3">
              {error}
            </p>
          )}
        </form>

        {/* Loading state */}
        {loading && (
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="w-full bg-gray-800 rounded-full h-1.5">
              <div className="bg-violet-500 h-1.5 rounded-full animate-pulse w-2/3" />
            </div>
            <div className="text-sm text-gray-400 space-y-1 text-center">
              <p>Fetching transcript...</p>
              <p className="text-gray-600">Then Claude will identify key sections and build your flashcards.</p>
            </div>
          </div>
        )}

        {/* Feature hints */}
        {!loading && (
          <div className="mt-12 grid grid-cols-3 gap-4 text-center">
            {[
              { icon: '🎯', label: 'Key sections', sub: 'Scored by importance' },
              { icon: '🃏', label: 'Flashcards', sub: 'Auto-generated Q&A' },
              { icon: '📝', label: 'Quiz', sub: 'Multiple choice test' },
            ].map((f) => (
              <div key={f.label} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
                <div className="text-2xl mb-2">{f.icon}</div>
                <div className="text-sm font-medium">{f.label}</div>
                <div className="text-xs text-gray-500 mt-1">{f.sub}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

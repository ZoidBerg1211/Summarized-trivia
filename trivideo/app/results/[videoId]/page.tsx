'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { VideoAnalysis } from '@/lib/types'
import ImportanceBar from '@/components/ImportanceBar'
import FlashCardPreview from '@/components/FlashCardPreview'

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function ResultsPage() {
  const { videoId } = useParams<{ videoId: string }>()
  const router = useRouter()
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null)

  useEffect(() => {
    const raw = sessionStorage.getItem(`analysis_${videoId}`)
    if (raw) {
      setAnalysis(JSON.parse(raw))
    } else {
      router.push('/')
    }
  }, [videoId, router])

  if (!analysis) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-65px)]">
        <p className="text-gray-400">Loading...</p>
      </div>
    )
  }

  const sortedSections = [...analysis.keySections].sort(
    (a, b) => b.importanceScore - a.importanceScore
  )

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-12">
      {/* Header */}
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">{analysis.title}</h1>
        <div className="flex gap-3">
          <a
            href={`https://www.youtube.com/watch?v=${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-violet-400 hover:underline"
          >
            Watch on YouTube ↗
          </a>
        </div>
      </div>

      {/* Summary */}
      <section>
        <h2 className="text-lg font-semibold mb-3 text-gray-100">Summary</h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{analysis.summary}</p>
        </div>
      </section>

      {/* YouTube Embed */}
      <section>
        <h2 className="text-lg font-semibold mb-3 text-gray-100">Video</h2>
        <div className="relative w-full rounded-xl overflow-hidden border border-gray-800" style={{ paddingTop: '56.25%' }}>
          <iframe
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube.com/embed/${videoId}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </section>

      {/* Key Sections */}
      <section>
        <h2 className="text-lg font-semibold mb-1 text-gray-100">Key Sections</h2>
        <p className="text-sm text-gray-500 mb-4">Sorted by importance score. Click a timestamp to jump to that moment.</p>
        <div className="space-y-3">
          {sortedSections.map((section, i) => (
            <div
              key={i}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <a
                    href={`https://www.youtube.com/watch?v=${videoId}&t=${section.timestampSeconds}s`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-violet-400 hover:underline font-mono"
                  >
                    {formatTime(section.timestampSeconds)}
                  </a>
                  <h3 className="font-medium text-gray-100 mt-0.5">{section.title}</h3>
                </div>
                <div className="w-32 flex-shrink-0">
                  <ImportanceBar score={section.importanceScore} />
                </div>
              </div>

              <p className="text-sm text-gray-400">{section.description}</p>

              {section.concepts.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {section.concepts.map((c) => (
                    <span
                      key={c}
                      className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded-full"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Flashcards Preview */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-100">Flashcards</h2>
            <p className="text-sm text-gray-500">{analysis.flashcards.length} cards — click any to reveal the answer</p>
          </div>
          <button
            onClick={() => router.push(`/quiz/${videoId}`)}
            className="bg-violet-600 hover:bg-violet-500 text-white font-medium px-5 py-2.5 rounded-lg text-sm transition-colors"
          >
            Start Quiz →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {analysis.flashcards.map((card) => (
            <FlashCardPreview key={card.id} card={card} />
          ))}
        </div>
      </section>

      {/* Quiz CTA */}
      <div className="bg-violet-900/20 border border-violet-800 rounded-xl p-6 flex items-center justify-between">
        <div>
          <p className="font-semibold text-gray-100">Ready to test yourself?</p>
          <p className="text-sm text-gray-400 mt-1">{analysis.flashcards.length} multiple-choice questions await.</p>
        </div>
        <button
          onClick={() => router.push(`/quiz/${videoId}`)}
          className="bg-violet-600 hover:bg-violet-500 text-white font-medium px-6 py-3 rounded-lg text-sm transition-colors"
        >
          Start Quiz
        </button>
      </div>
    </div>
  )
}

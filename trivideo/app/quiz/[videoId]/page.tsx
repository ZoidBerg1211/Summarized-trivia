'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import type { VideoAnalysis, Flashcard, QuizResult } from '@/lib/types'

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

// ---------- Sub-components ----------

function QuizCard({
  card,
  index,
  total,
  onAnswer,
}: {
  card: Flashcard
  index: number
  total: number
  onAnswer: (label: string) => void
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const revealed = selected !== null

  function choose(label: string) {
    if (revealed) return
    setSelected(label)
  }

  function next() {
    if (!selected) return
    onAnswer(selected)
    setSelected(null)
  }

  const optionBase =
    'w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors'

  function optionClass(label: string) {
    if (!revealed) return `${optionBase} border-gray-700 bg-gray-900 hover:border-violet-500 hover:bg-gray-800`
    if (label === card.correctLabel) return `${optionBase} border-green-600 bg-green-900/30 text-green-300`
    if (label === selected) return `${optionBase} border-red-600 bg-red-900/30 text-red-300`
    return `${optionBase} border-gray-800 bg-gray-900 text-gray-600`
  }

  return (
    <div className="max-w-xl mx-auto w-full space-y-6">
      {/* Progress */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-gray-500">
          <span>Question {index + 1} of {total}</span>
          <span className="font-mono">{formatTime(card.timestampSeconds)}</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-1">
          <div
            className="bg-violet-500 h-1 rounded-full transition-all"
            style={{ width: `${((index + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <p className="text-xs text-gray-500 mb-2">{card.sectionTitle}</p>
        <p className="text-base font-medium text-gray-100">{card.question}</p>
      </div>

      {/* Options */}
      <div className="space-y-2">
        {card.options.map((opt) => (
          <button key={opt.label} className={optionClass(opt.label)} onClick={() => choose(opt.label)}>
            <span className="font-mono font-bold text-gray-400 mr-3">{opt.label}.</span>
            {opt.text}
          </button>
        ))}
      </div>

      {/* Feedback + Next */}
      {revealed && (
        <div className="space-y-4">
          {selected === card.correctLabel ? (
            <p className="text-green-400 text-sm font-medium">Correct!</p>
          ) : (
            <p className="text-red-400 text-sm">
              <span className="font-medium">Incorrect.</span> The correct answer is{' '}
              <span className="font-bold">{card.correctLabel}</span>:{' '}
              {card.options.find((o) => o.label === card.correctLabel)?.text}
            </p>
          )}
          <p className="text-xs text-gray-500 border-t border-gray-800 pt-3">{card.answer}</p>
          <button
            onClick={next}
            className="w-full bg-violet-600 hover:bg-violet-500 text-white font-medium py-3 rounded-lg text-sm transition-colors"
          >
            {index + 1 < total ? 'Next Question →' : 'See Results →'}
          </button>
        </div>
      )}
    </div>
  )
}

function ScoreScreen({
  results,
  videoId,
  title,
  onRetry,
}: {
  results: QuizResult[]
  videoId: string
  title: string
  onRetry: () => void
}) {
  const router = useRouter()
  const correct = results.filter((r) => r.isCorrect).length
  const total = results.length
  const pct = Math.round((correct / total) * 100)

  const grade =
    pct >= 90 ? { label: 'Excellent', color: 'text-green-400' }
    : pct >= 70 ? { label: 'Good', color: 'text-yellow-400' }
    : pct >= 50 ? { label: 'Keep practicing', color: 'text-orange-400' }
    : { label: 'Review the material', color: 'text-red-400' }

  return (
    <div className="max-w-xl mx-auto w-full space-y-8">
      <div className="text-center space-y-2">
        <div className="text-6xl font-bold text-violet-400">{pct}%</div>
        <p className={`text-lg font-semibold ${grade.color}`}>{grade.label}</p>
        <p className="text-sm text-gray-400">
          {correct} / {total} correct — <span className="italic">{title}</span>
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onRetry}
          className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-100 font-medium py-3 rounded-lg text-sm transition-colors"
        >
          Retry Quiz
        </button>
        <button
          onClick={() => router.push(`/results/${videoId}`)}
          className="flex-1 bg-violet-600 hover:bg-violet-500 text-white font-medium py-3 rounded-lg text-sm transition-colors"
        >
          Back to Results
        </button>
      </div>

      {/* Missed questions */}
      {results.some((r) => !r.isCorrect) && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-300">Missed questions</h3>
          {results
            .filter((r) => !r.isCorrect)
            .map((r, i) => (
              <div key={i} className="bg-gray-900 border border-red-900 rounded-xl p-4 space-y-1">
                <p className="text-sm text-gray-200">{r.question}</p>
                <p className="text-xs text-red-400">
                  You answered: <span className="font-bold">{r.selectedLabel}</span>
                </p>
                <p className="text-xs text-green-400">
                  Correct: <span className="font-bold">{r.correctLabel}</span>
                </p>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

// ---------- Main Page ----------

export default function QuizPage() {
  const { videoId } = useParams<{ videoId: string }>()
  const router = useRouter()
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null)
  const [cards, setCards] = useState<Flashcard[]>([])
  const [index, setIndex] = useState(0)
  const [results, setResults] = useState<QuizResult[]>([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    const raw = sessionStorage.getItem(`analysis_${videoId}`)
    if (raw) {
      const data: VideoAnalysis = JSON.parse(raw)
      setAnalysis(data)
      // Shuffle cards for variety
      setCards([...data.flashcards].sort(() => Math.random() - 0.5))
    } else {
      router.push('/')
    }
  }, [videoId, router])

  function handleAnswer(selectedLabel: string) {
    if (!cards[index]) return
    const card = cards[index]
    const result: QuizResult = {
      flashcardId: card.id,
      question: card.question,
      selectedLabel,
      correctLabel: card.correctLabel,
      isCorrect: selectedLabel === card.correctLabel,
    }
    const updated = [...results, result]
    setResults(updated)

    if (index + 1 >= cards.length) {
      setDone(true)
    } else {
      setIndex(index + 1)
    }
  }

  function retry() {
    setCards((prev) => [...prev].sort(() => Math.random() - 0.5))
    setIndex(0)
    setResults([])
    setDone(false)
  }

  if (!analysis || cards.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-65px)]">
        <p className="text-gray-400">Loading quiz...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-start min-h-[calc(100vh-65px)] px-4 py-12">
      {done ? (
        <ScoreScreen
          results={results}
          videoId={videoId}
          title={analysis.title}
          onRetry={retry}
        />
      ) : (
        <QuizCard
          card={cards[index]}
          index={index}
          total={cards.length}
          onAnswer={handleAnswer}
        />
      )}
    </div>
  )
}

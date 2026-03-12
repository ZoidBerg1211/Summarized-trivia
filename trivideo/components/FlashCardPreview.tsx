'use client'

import { useState } from 'react'
import type { Flashcard } from '@/lib/types'

type Props = { card: Flashcard }

const difficultyColor = {
  easy: 'text-green-400 bg-green-900/30',
  medium: 'text-yellow-400 bg-yellow-900/30',
  hard: 'text-red-400 bg-red-900/30',
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function FlashCardPreview({ card }: Props) {
  const [revealed, setRevealed] = useState(false)

  return (
    <div
      className="bg-gray-900 border border-gray-800 rounded-xl p-5 cursor-pointer hover:border-gray-700 transition-colors select-none"
      onClick={() => setRevealed((v) => !v)}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${difficultyColor[card.difficulty]}`}>
          {card.difficulty}
        </span>
        <span className="text-xs text-gray-500">{formatTime(card.timestampSeconds)}</span>
      </div>

      <p className="text-sm font-medium text-gray-100 mb-3">{card.question}</p>

      {revealed ? (
        <p className="text-sm text-violet-300 border-t border-gray-800 pt-3">{card.answer}</p>
      ) : (
        <p className="text-xs text-gray-600 border-t border-gray-800 pt-3">Click to reveal answer</p>
      )}
    </div>
  )
}

export type Difficulty = 'easy' | 'medium' | 'hard'

export type KeySection = {
  timestampSeconds: number
  title: string
  description: string
  importanceScore: number // 1–10
  concepts: string[]
}

export type MultipleChoiceOption = {
  label: string // A, B, C, D
  text: string
}

export type Flashcard = {
  id: string
  question: string
  answer: string
  options: MultipleChoiceOption[] // 4 options, one correct
  correctLabel: string // 'A' | 'B' | 'C' | 'D'
  timestampSeconds: number
  difficulty: Difficulty
  sectionTitle: string
}

export type VideoAnalysis = {
  videoId: string
  title: string
  summary: string
  keySections: KeySection[]
  flashcards: Flashcard[]
}

export type QuizResult = {
  flashcardId: string
  question: string
  selectedLabel: string
  correctLabel: string
  isCorrect: boolean
}

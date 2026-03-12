type Props = { score: number } // 1–10

export default function ImportanceBar({ score }: Props) {
  const pct = (score / 10) * 100
  const color =
    score >= 8 ? 'bg-green-500' : score >= 5 ? 'bg-yellow-500' : 'bg-gray-500'

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-800 rounded-full h-1.5">
        <div className={`${color} h-1.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-400 w-5 text-right">{score}</span>
    </div>
  )
}

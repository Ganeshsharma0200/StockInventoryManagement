import { RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'

const samples = [
  'Learning is fun when we practice every day.',
  'I can read, write, count, and solve problems.',
  'A good student asks questions and tries again.',
]

export default function TypingPractice() {
  const [sampleIndex, setSampleIndex] = useState(0)
  const [typed, setTyped] = useState('')
  const [startedAt, setStartedAt] = useState(null)
  const sentence = samples[sampleIndex]

  const stats = useMemo(() => {
    const correct = typed.split('').filter((char, index) => char === sentence[index]).length
    const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100
    const elapsedMinutes = startedAt ? Math.max((Date.now() - startedAt) / 60000, 0.01) : 0.01
    const words = typed.trim() ? typed.trim().split(/\s+/).length : 0
    return { accuracy, wpm: Math.round(words / elapsedMinutes) }
  }, [sentence, startedAt, typed])

  const reset = () => {
    setTyped('')
    setStartedAt(null)
    setSampleIndex((value) => (value + 1) % samples.length)
  }

  return (
    <section className="tool-box">
      <div className="typing-target">{sentence}</div>
      <textarea
        value={typed}
        onChange={(event) => {
          if (!startedAt) setStartedAt(Date.now())
          setTyped(event.target.value)
        }}
        placeholder="Start typing here..."
        rows={5}
      />
      <div className="stat-grid">
        <span><strong>{stats.wpm}</strong> WPM</span>
        <span><strong>{stats.accuracy}%</strong> Accuracy</span>
        <span><strong>{typed.length}</strong> Characters</span>
      </div>
      <button className="button muted-button" type="button" onClick={reset}>
        <RotateCcw size={18} /> New Sentence
      </button>
    </section>
  )
}

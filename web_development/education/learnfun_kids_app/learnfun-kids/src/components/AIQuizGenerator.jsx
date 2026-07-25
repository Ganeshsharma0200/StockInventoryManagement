import { BrainCircuit, Loader2, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { classLevels, subjects } from '../data/siteData.js'
import QuizRunner from './QuizRunner.jsx'

const difficulties = ['Easy', 'Medium', 'Hard']

export default function AIQuizGenerator({ defaults = {} }) {
  const [form, setForm] = useState({
    classLevel: defaults.classLevel || 'Class 1',
    subject: defaults.subject || 'Maths',
    topic: defaults.topic || '',
    difficulty: defaults.difficulty || 'Easy',
    questionCount: defaults.questionCount || 10,
  })
  const [generatedQuiz, setGeneratedQuiz] = useState(null)
  const [model, setModel] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const generateQuiz = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setGeneratedQuiz(null)

    try {
      const response = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate quiz questions.')
      }

      setGeneratedQuiz(data.quiz)
      setModel(data.model)
    } catch (err) {
      setError(err.message || 'Unable to generate quiz questions.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="ai-quiz-panel">
      <div className="section-heading compact">
        <p className="eyebrow">AI quiz generator</p>
        <h2>Generate Fresh Quiz Questions</h2>
        <p>
          Use Gemini from a server-side API route to create new child-friendly multiple-choice
          questions on demand.
        </p>
      </div>

      <form className="ai-quiz-form" onSubmit={generateQuiz}>
        <label>
          <span>Class</span>
          <select value={form.classLevel} onChange={(event) => updateField('classLevel', event.target.value)}>
            {classLevels.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Subject</span>
          <select value={form.subject} onChange={(event) => updateField('subject', event.target.value)}>
            {subjects.map((subject) => (
              <option key={subject}>{subject}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Topic</span>
          <input
            value={form.topic}
            onChange={(event) => updateField('topic', event.target.value)}
            placeholder="Example: addition, nouns, planets"
          />
        </label>
        <label>
          <span>Difficulty</span>
          <select value={form.difficulty} onChange={(event) => updateField('difficulty', event.target.value)}>
            {difficulties.map((difficulty) => (
              <option key={difficulty}>{difficulty}</option>
            ))}
          </select>
        </label>
        <label>
          <span>Questions</span>
          <select
            value={form.questionCount}
            onChange={(event) => updateField('questionCount', Number(event.target.value))}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
          </select>
        </label>
        <button className="button" type="submit" disabled={loading}>
          {loading ? <Loader2 className="spin" size={18} /> : <Sparkles size={18} />}
          {loading ? 'Generating...' : 'Generate Quiz'}
        </button>
      </form>

      {error && (
        <div className="setup-message" role="alert">
          <BrainCircuit size={20} />
          <span>{error}</span>
        </div>
      )}

      {generatedQuiz && (
        <div className="generated-quiz">
          <p className="eyebrow">Generated with {model}</p>
          <QuizRunner key={generatedQuiz.id} quiz={generatedQuiz} />
        </div>
      )}
    </section>
  )
}

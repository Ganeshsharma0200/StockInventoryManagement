import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'

export default function QuizRunner({ quiz, compact = false }) {
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const current = quiz.questions[index]
  const score = useMemo(
    () =>
      quiz.questions.reduce(
        (total, question, questionIndex) =>
          total + (answers[questionIndex] === question.answer ? 1 : 0),
        0,
      ),
    [answers, quiz.questions],
  )

  const reset = () => {
    setStarted(false)
    setIndex(0)
    setAnswers({})
    setSubmitted(false)
  }

  if (!started) {
    return (
      <section className={compact ? 'quiz-box compact' : 'quiz-box'}>
        <p className="eyebrow">{quiz.classLevel || 'Kids'} | {quiz.subject}</p>
        <h2>{quiz.title}</h2>
        <p>{quiz.description}</p>
        <ul className="check-list">
          <li>{quiz.questions.length} questions</li>
          <li>{quiz.difficulty} difficulty</li>
          <li>Instant score and answer review</li>
        </ul>
        <button className="button" type="button" onClick={() => setStarted(true)}>
          Start Quiz
        </button>
      </section>
    )
  }

  if (submitted) {
    return (
      <section className="quiz-box">
        <p className="eyebrow">Quiz Result</p>
        <h2>Your Score: {score}/{quiz.questions.length}</h2>
        <p className="result-message">
          {score >= quiz.questions.length * 0.8
            ? 'Great job! Keep practicing and try another quiz.'
            : 'Good try. Review the answers and play again when you are ready.'}
        </p>
        <div className="answer-review">
          {quiz.questions.map((question, questionIndex) => {
            const chosen = answers[questionIndex]
            const correct = chosen === question.answer
            return (
              <article key={question.question} className="review-card">
                <div>
                  <strong>{questionIndex + 1}. {question.question}</strong>
                  <p>Your answer: {chosen || 'Not answered'}</p>
                  <p>Correct answer: {question.answer}</p>
                  {question.explanation && <p>{question.explanation}</p>}
                </div>
                {correct ? <CheckCircle2 className="success-icon" /> : <XCircle className="error-icon" />}
              </article>
            )
          })}
        </div>
        <button className="button secondary-button" type="button" onClick={reset}>
          <RotateCcw size={18} /> Retry Quiz
        </button>
      </section>
    )
  }

  const progress = ((index + 1) / quiz.questions.length) * 100

  return (
    <section className="quiz-box">
      <div className="quiz-progress-row">
        <span>Question {index + 1} of {quiz.questions.length}</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
      <h2>{current.question}</h2>
      <div className="option-grid">
        {current.options.map((option) => {
          const selected = answers[index] === option
          return (
            <button
              className={selected ? 'option-button selected' : 'option-button'}
              key={option}
              type="button"
              onClick={() => setAnswers((value) => ({ ...value, [index]: option }))}
            >
              {option}
            </button>
          )
        })}
      </div>
      <div className="quiz-controls">
        <button
          className="button muted-button"
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((value) => value - 1)}
        >
          Previous
        </button>
        {index < quiz.questions.length - 1 ? (
          <button
            className="button"
            type="button"
            disabled={!answers[index]}
            onClick={() => setIndex((value) => value + 1)}
          >
            Next
          </button>
        ) : (
          <button
            className="button"
            type="button"
            disabled={!answers[index]}
            onClick={() => setSubmitted(true)}
          >
            Submit Quiz
          </button>
        )}
      </div>
    </section>
  )
}

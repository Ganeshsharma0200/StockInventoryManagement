import { BrainCircuit } from 'lucide-react'
import AIQuizGenerator from '../components/AIQuizGenerator.jsx'
import ContentCard from '../components/ContentCard.jsx'
import SEO from '../components/SEO.jsx'
import { quizzes } from '../data/siteData.js'

export default function Quizzes() {
  return (
    <>
      <SEO
        title="Kids Quizzes - Maths, English, Hindi, GK and Science"
        description="Play class-wise and subject-wise quizzes for kids with score, retry and answer review."
        path="/quizzes"
      />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Quiz section</p>
          <h1>Kids Quizzes with Score</h1>
          <p>Answer simple questions, get your score, review correct answers and try again.</p>
        </div>
      </section>
      <section className="container section-block">
        <AIQuizGenerator />
      </section>
      <section className="container section-block">
        <div className="section-heading">
          <p className="eyebrow">Ready-made quizzes</p>
          <h2>Start from the Library</h2>
        </div>
        <div className="card-grid three">
          {quizzes.map((quiz) => (
            <ContentCard
              key={quiz.slug}
              icon={BrainCircuit}
              tone="green"
              eyebrow={`${quiz.classLevel} | ${quiz.subject} | ${quiz.questions.length} questions`}
              title={quiz.title}
              description={quiz.description}
              to={`/quizzes/${quiz.slug}`}
              action="Start quiz"
            />
          ))}
        </div>
      </section>
    </>
  )
}

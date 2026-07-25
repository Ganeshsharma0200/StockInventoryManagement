import { Link, useParams } from 'react-router-dom'
import AIQuizGenerator from '../components/AIQuizGenerator.jsx'
import QuizRunner from '../components/QuizRunner.jsx'
import SEO from '../components/SEO.jsx'
import { quizzes } from '../data/siteData.js'
import NotFound from './NotFound.jsx'

export default function QuizDetail() {
  const { slug } = useParams()
  const quiz = quizzes.find((item) => item.slug === slug)
  if (!quiz) return <NotFound />

  return (
    <>
      <SEO
        title={`${quiz.title} - Free Kids Quiz`}
        description={quiz.description}
        path={`/quizzes/${quiz.slug}`}
      />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{quiz.classLevel} | {quiz.subject}</p>
          <h1>{quiz.title}</h1>
          <p>{quiz.description}</p>
        </div>
      </section>
      <section className="container section-block narrow">
        <QuizRunner quiz={quiz} />
        <div className="center-actions">
          <Link className="button muted-button" to="/quizzes">Try another quiz</Link>
        </div>
      </section>
      <section className="container section-block narrow">
        <AIQuizGenerator
          defaults={{
            classLevel: quiz.classLevel,
            subject: quiz.subject,
            difficulty: quiz.difficulty,
            topic: quiz.title,
          }}
        />
      </section>
    </>
  )
}

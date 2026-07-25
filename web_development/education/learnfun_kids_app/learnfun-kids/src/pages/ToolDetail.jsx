import { Link, useParams } from 'react-router-dom'
import QuizRunner from '../components/QuizRunner.jsx'
import SEO from '../components/SEO.jsx'
import { quizzes, tools } from '../data/siteData.js'
import HindiVarnamala from '../tools/HindiVarnamala.jsx'
import MultiplicationTable from '../tools/MultiplicationTable.jsx'
import TypingPractice from '../tools/TypingPractice.jsx'
import NotFound from './NotFound.jsx'

const quizByTool = {
  'maths-quiz': 'class-1-maths-quiz',
  'spelling-quiz': 'spelling-quiz-for-kids',
  'gk-quiz': 'gk-quiz-for-kids',
}

export default function ToolDetail() {
  const { slug } = useParams()
  const tool = tools.find((item) => item.slug === slug)
  if (!tool) return <NotFound />

  const quiz = quizByTool[slug] ? quizzes.find((item) => item.slug === quizByTool[slug]) : null

  return (
    <>
      <SEO title={`${tool.title} - LearnFun Kids`} description={tool.description} path={`/tools/${tool.slug}`} />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{tool.subject} tool</p>
          <h1>{tool.title}</h1>
          <p>{tool.description}</p>
        </div>
      </section>
      <section className="container section-block narrow">
        {slug === 'multiplication-table-generator' && <MultiplicationTable />}
        {slug === 'typing-practice' && <TypingPractice />}
        {slug === 'hindi-varnamala-practice' && <HindiVarnamala />}
        {quiz && <QuizRunner quiz={quiz} />}
        <div className="center-actions">
          <Link className="button muted-button" to="/tools">Back to all tools</Link>
        </div>
      </section>
    </>
  )
}

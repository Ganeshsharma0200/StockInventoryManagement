import { Calculator, Globe2, Keyboard, Languages, PenLine } from 'lucide-react'
import ContentCard from '../components/ContentCard.jsx'
import SEO from '../components/SEO.jsx'
import { tools } from '../data/siteData.js'

const iconMap = {
  Maths: Calculator,
  English: PenLine,
  Hindi: Languages,
  GK: Globe2,
}

export default function Tools() {
  return (
    <>
      <SEO
        title="Free Learning Tools for Kids - LearnFun Kids"
        description="Use multiplication table generator, spelling quiz, Hindi varnamala practice, GK quiz, and typing practice tools."
        path="/tools"
      />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Learning tools</p>
          <h1>Practice with Free Interactive Tools</h1>
          <p>Simple frontend tools for tables, quizzes, spelling, typing, Hindi letters and GK practice.</p>
        </div>
      </section>
      <section className="container section-block">
        <div className="card-grid three">
          {tools.map((tool) => (
            <ContentCard
              key={tool.slug}
              icon={tool.slug === 'typing-practice' ? Keyboard : iconMap[tool.subject] || Calculator}
              tone={tool.subject === 'Maths' ? 'blue' : tool.subject === 'Hindi' ? 'yellow' : 'green'}
              eyebrow={tool.subject}
              title={tool.title}
              description={tool.description}
              to={`/tools/${tool.slug}`}
              action="Use tool"
            />
          ))}
        </div>
      </section>
    </>
  )
}

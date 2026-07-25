import {
  BookOpen,
  BrainCircuit,
  Calculator,
  Download,
  FileText,
  GraduationCap,
  PenLine,
  Search,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import ContentCard from '../components/ContentCard.jsx'
import SEO from '../components/SEO.jsx'
import { blogs, classLevels, quizzes, stories, tools, worksheets } from '../data/siteData.js'

const categoryCards = [
  {
    title: 'Worksheets',
    description: 'Download printable practice sheets for Maths, English, Hindi, EVS and GK.',
    to: '/worksheets',
    icon: FileText,
    tone: 'orange',
  },
  {
    title: 'Quizzes',
    description: 'Play simple subject quizzes and see score with answer review.',
    to: '/quizzes',
    icon: BrainCircuit,
    tone: 'green',
  },
  {
    title: 'Learning Tools',
    description: 'Use tables, typing, spelling, Hindi varnamala and GK practice tools.',
    to: '/tools',
    icon: Calculator,
    tone: 'blue',
  },
  {
    title: 'Stories',
    description: 'Read short moral, bedtime, animal, Hindi and English stories.',
    to: '/stories',
    icon: BookOpen,
    tone: 'yellow',
  },
]

export default function Home() {
  return (
    <>
      <SEO path="/" />

      <section className="hero-section" aria-label="Colorful learning desk with books, pencils, worksheets and numbers">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Free learning library for Class 1 to Class 8</p>
            <h1>Free Worksheets, Quizzes & Learning Tools for Kids</h1>
            <p>
              Practice Maths, English, Hindi, GK and more with simple printable worksheets,
              child-friendly quizzes, short stories and useful study tools.
            </p>
            <div className="hero-actions">
              <Link className="button" to="/worksheets">
                <Download size={19} /> Download Worksheets
              </Link>
              <Link className="button secondary-button" to="/quizzes">
                <BrainCircuit size={19} /> Start Quiz
              </Link>
              <Link className="button muted-button" to="/tools">
                <Sparkles size={19} /> Use Tools
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container search-panel" aria-label="Search shortcuts">
        <div className="search-box">
          <Search size={22} />
          <span>Search worksheets, quizzes, stories...</span>
        </div>
        <div className="chip-row">
          {['Class 1', 'Class 2', 'Maths', 'English', 'Hindi', 'GK', 'Stories'].map((chip) => (
            <Link key={chip} to={chip === 'Stories' ? '/stories' : `/worksheets?search=${encodeURIComponent(chip)}`}>
              {chip}
            </Link>
          ))}
        </div>
      </section>

      <section className="container section-block">
        <div className="section-heading">
          <p className="eyebrow">Start here</p>
          <h2>Choose a Learning Area</h2>
        </div>
        <div className="card-grid four">
          {categoryCards.map((card) => (
            <ContentCard key={card.title} {...card} action="Explore" />
          ))}
        </div>
      </section>

      <section className="container section-block">
        <div className="section-heading">
          <p className="eyebrow">Class-wise learning</p>
          <h2>Practice by Class</h2>
        </div>
        <div className="class-grid">
          {classLevels.map((level, index) => (
            <Link className="class-card" key={level} to={`/worksheets?class=${encodeURIComponent(level)}`}>
              <span>Class</span>
              <strong>{index + 1}</strong>
              <small>{subjectsForLevel(level)} subjects</small>
            </Link>
          ))}
        </div>
      </section>

      <section className="container section-block">
        <div className="section-heading">
          <p className="eyebrow">Popular worksheets</p>
          <h2>Printable Practice Sheets</h2>
          <Link to="/worksheets">View all worksheets</Link>
        </div>
        <div className="card-grid three">
          {worksheets.slice(0, 3).map((worksheet) => (
            <ContentCard
              key={worksheet.id}
              title={worksheet.title}
              eyebrow={`${worksheet.classLevel} | ${worksheet.subject}`}
              description={worksheet.description}
              to={`/worksheets/${worksheet.slug}`}
              action="View worksheet"
              icon={FileText}
              tone="orange"
            />
          ))}
        </div>
      </section>

      <section className="learning-band">
        <div className="container section-block">
          <div className="section-heading">
            <p className="eyebrow">Interactive tools</p>
            <h2>Practice by Playing</h2>
            <Link to="/tools">View all tools</Link>
          </div>
          <div className="card-grid three">
            {tools.slice(0, 6).map((tool) => (
              <ContentCard
                key={tool.slug}
                title={tool.title}
                eyebrow={tool.subject}
                description={tool.description}
                to={`/tools/${tool.slug}`}
                action="Use tool"
                icon={tool.subject === 'Maths' ? Calculator : tool.subject === 'English' ? PenLine : GraduationCap}
                tone={tool.subject === 'Maths' ? 'blue' : tool.subject === 'Hindi' ? 'yellow' : 'green'}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="container section-block split-section">
        <div>
          <div className="section-heading compact">
            <p className="eyebrow">Stories</p>
            <h2>Short Reads with Morals</h2>
          </div>
          <div className="stack-list">
            {stories.slice(0, 3).map((story) => (
              <Link key={story.slug} to={`/stories/${story.slug}`} className="list-row">
                <BookOpen size={22} />
                <span>
                  <strong>{story.title}</strong>
                  <small>{story.excerpt}</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <div className="section-heading compact">
            <p className="eyebrow">Latest blog</p>
            <h2>Study Help for Parents</h2>
          </div>
          <div className="stack-list">
            {blogs.slice(0, 3).map((blog) => (
              <Link key={blog.slug} to={`/blog/${blog.slug}`} className="list-row">
                <GraduationCap size={22} />
                <span>
                  <strong>{blog.title}</strong>
                  <small>{blog.excerpt}</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container section-block cta-section">
        <div>
          <p className="eyebrow">MVP ready path</p>
          <h2>Start with free content, grow into AdSense and paid worksheet packs.</h2>
          <p>
            The site is structured for useful SEO pages, policy visibility, clear downloads,
            and future backend/admin expansion.
          </p>
        </div>
        <Link className="button" to="/contact">Request Custom Worksheet</Link>
      </section>
    </>
  )
}

function subjectsForLevel(level) {
  return worksheets.filter((worksheet) => worksheet.classLevel === level).length || 6
}

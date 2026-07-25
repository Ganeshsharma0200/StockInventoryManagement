import { BookOpen, Clock } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import SEO from '../components/SEO.jsx'
import { stories } from '../data/siteData.js'
import NotFound from './NotFound.jsx'

export default function StoryDetail() {
  const { slug } = useParams()
  const story = stories.find((item) => item.slug === slug)
  if (!story) return <NotFound />

  const related = stories.filter((item) => item.slug !== slug).slice(0, 3)

  return (
    <>
      <SEO title={`${story.title} - Kids Story`} description={story.excerpt} path={`/stories/${story.slug}`} />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{story.category}</p>
          <h1>{story.title}</h1>
          <p>{story.excerpt}</p>
          <div className="meta-row">
            <span><Clock size={17} /> {story.readingTime}</span>
            <span><BookOpen size={17} /> {story.language}</span>
          </div>
        </div>
      </section>
      <section className="container section-block article-layout">
        <article className="article-body story-body">
          {story.story.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}

          <div className="moral-box">
            <h2>Moral of the Story</h2>
            <p>{story.moral}</p>
          </div>

          <h2>New Words</h2>
          <div className="word-grid">
            {story.words.map(([word, meaning]) => (
              <span key={word}>
                <strong>{word}</strong>
                <small>{meaning}</small>
              </span>
            ))}
          </div>

          <h2>Questions from the Story</h2>
          <ol className="question-list">
            {story.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </article>
        <aside className="side-panel">
          <div className="ad-placeholder">Advertisement</div>
          <h2>Related Stories</h2>
          <div className="mini-list">
            {related.map((item) => (
              <Link key={item.slug} to={`/stories/${item.slug}`}>{item.title}</Link>
            ))}
          </div>
        </aside>
      </section>
    </>
  )
}

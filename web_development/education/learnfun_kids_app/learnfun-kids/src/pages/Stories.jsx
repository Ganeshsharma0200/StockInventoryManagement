import { BookOpen } from 'lucide-react'
import { useMemo, useState } from 'react'
import ContentCard from '../components/ContentCard.jsx'
import SEO from '../components/SEO.jsx'
import { stories } from '../data/siteData.js'

const categories = ['All', 'Moral Story', 'Bedtime Story', 'Animal Story', 'Hindi Story']

export default function Stories() {
  const [category, setCategory] = useState('All')
  const filtered = useMemo(
    () => stories.filter((story) => category === 'All' || story.category === category),
    [category],
  )

  return (
    <>
      <SEO
        title="Short Moral Stories for Kids - LearnFun Kids"
        description="Read short moral, bedtime, animal, Hindi and English stories with morals, new words and questions."
        path="/stories"
      />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Stories section</p>
          <h1>Short Stories for Kids</h1>
          <p>Simple stories with morals, new words, questions and related reading practice.</p>
        </div>
      </section>
      <section className="container section-block">
        <div className="chip-row page-chips">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? 'active' : ''}
              type="button"
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="card-grid three">
          {filtered.map((story) => (
            <ContentCard
              key={story.slug}
              icon={BookOpen}
              tone={story.category === 'Hindi Story' ? 'yellow' : 'green'}
              eyebrow={`${story.category} | ${story.readingTime}`}
              title={story.title}
              description={story.excerpt}
              to={`/stories/${story.slug}`}
              action="Read story"
            />
          ))}
        </div>
      </section>
    </>
  )
}

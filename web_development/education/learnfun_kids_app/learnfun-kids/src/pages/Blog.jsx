import { GraduationCap } from 'lucide-react'
import ContentCard from '../components/ContentCard.jsx'
import SEO from '../components/SEO.jsx'
import { blogs } from '../data/siteData.js'

export default function Blog() {
  return (
    <>
      <SEO
        title="Kids Study Tips Blog - LearnFun Kids"
        description="Read study tips for handwriting, multiplication, English grammar, maths practice and routines for kids."
        path="/blog"
      />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Parent and teacher guide</p>
          <h1>Study Tips Blog</h1>
          <p>Helpful learning articles for parents, students, teachers and tuition classes.</p>
        </div>
      </section>
      <section className="container section-block">
        <div className="card-grid three">
          {blogs.map((blog) => (
            <ContentCard
              key={blog.slug}
              icon={GraduationCap}
              tone="blue"
              eyebrow={blog.category}
              title={blog.title}
              description={blog.excerpt}
              to={`/blog/${blog.slug}`}
              action="Read more"
            />
          ))}
        </div>
      </section>
    </>
  )
}

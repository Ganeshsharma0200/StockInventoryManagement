import { Link, useParams } from 'react-router-dom'
import FAQ from '../components/FAQ.jsx'
import SEO from '../components/SEO.jsx'
import { blogs, worksheets } from '../data/siteData.js'
import NotFound from './NotFound.jsx'

export default function BlogDetail() {
  const { slug } = useParams()
  const blog = blogs.find((item) => item.slug === slug)
  if (!blog) return <NotFound />

  return (
    <>
      <SEO title={`${blog.title} - LearnFun Kids`} description={blog.excerpt} path={`/blog/${blog.slug}`} />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{blog.category}</p>
          <h1>{blog.title}</h1>
          <p>{blog.excerpt}</p>
        </div>
      </section>
      <section className="container section-block article-layout">
        <article className="article-body">
          <p className="article-intro">{blog.excerpt}</p>
          <div className="ad-placeholder wide">Advertisement</div>
          {blog.sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
            </section>
          ))}
          <FAQ items={blog.faq} />
        </article>
        <aside className="side-panel">
          <h2>Useful Worksheets</h2>
          <div className="mini-list">
            {worksheets.slice(0, 5).map((worksheet) => (
              <Link key={worksheet.slug} to={`/worksheets/${worksheet.slug}`}>{worksheet.title}</Link>
            ))}
          </div>
        </aside>
      </section>
    </>
  )
}

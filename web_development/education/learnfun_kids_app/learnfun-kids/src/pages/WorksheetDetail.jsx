import { Download, FileText, Printer } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import FAQ from '../components/FAQ.jsx'
import SEO from '../components/SEO.jsx'
import WorksheetPreview from '../components/WorksheetPreview.jsx'
import { worksheets } from '../data/siteData.js'
import { downloadWorksheetPdf } from '../utils/pdf.js'
import NotFound from './NotFound.jsx'

export default function WorksheetDetail() {
  const { slug } = useParams()
  const worksheet = worksheets.find((item) => item.slug === slug)

  if (!worksheet) return <NotFound />

  const related = worksheets
    .filter((item) => item.slug !== slug && (item.subject === worksheet.subject || item.classLevel === worksheet.classLevel))
    .slice(0, 3)

  return (
    <>
      <SEO
        title={`${worksheet.title} PDF Free Download - LearnFun Kids`}
        description={`Download free ${worksheet.title} for ${worksheet.classLevel}. ${worksheet.description}`}
        path={`/worksheets/${worksheet.slug}`}
      />
      <section className="page-hero detail-hero">
        <div className="container detail-grid">
          <div>
            <p className="eyebrow">{worksheet.classLevel} | {worksheet.subject} | {worksheet.topic}</p>
            <h1>{worksheet.title} PDF Free Download</h1>
            <p>{worksheet.intro}</p>
            <div className="hero-actions">
              <button className="button" type="button" onClick={() => downloadWorksheetPdf(worksheet)}>
                <Download size={19} /> Download Free PDF
              </button>
              <button className="button muted-button" type="button" onClick={() => window.print()}>
                <Printer size={19} /> Print Page
              </button>
            </div>
            <p className="trust-note">Free printable worksheet for home and classroom practice.</p>
          </div>
          <WorksheetPreview worksheet={worksheet} />
        </div>
      </section>

      <section className="container section-block article-layout">
        <article className="article-body">
          <h2>How to Use This Worksheet</h2>
          <ul className="check-list">
            {worksheet.howToUse.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h2>Benefits for Kids</h2>
          <ul className="check-list">
            {worksheet.benefits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <h2>Sample Questions</h2>
          <div className="question-grid">
            {worksheet.sampleQuestions.map((question) => (
              <span key={question}>{question}</span>
            ))}
          </div>
        </article>

        <aside className="side-panel">
          <div className="ad-placeholder">Advertisement</div>
          <h2>Worksheet Details</h2>
          <p><strong>Class:</strong> {worksheet.classLevel}</p>
          <p><strong>Subject:</strong> {worksheet.subject}</p>
          <p><strong>Difficulty:</strong> {worksheet.difficulty}</p>
          <button className="button full-width" type="button" onClick={() => downloadWorksheetPdf(worksheet)}>
            <Download size={18} /> Download PDF
          </button>
        </aside>
      </section>

      <section className="container">
        <FAQ items={worksheet.faq} />
      </section>

      <section className="container section-block">
        <div className="section-heading">
          <p className="eyebrow">Related worksheets</p>
          <h2>Keep Practicing</h2>
        </div>
        <div className="card-grid three">
          {related.map((item) => (
            <Link className="related-card" key={item.slug} to={`/worksheets/${item.slug}`}>
              <FileText size={22} />
              <span>
                <strong>{item.title}</strong>
                <small>{item.classLevel} | {item.subject}</small>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

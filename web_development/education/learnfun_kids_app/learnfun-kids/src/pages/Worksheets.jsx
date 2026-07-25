import { Download, Filter, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ContentCard from '../components/ContentCard.jsx'
import SEO from '../components/SEO.jsx'
import { classLevels, subjects, worksheets } from '../data/siteData.js'

export default function Worksheets() {
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('search') || '')
  const [classFilter, setClassFilter] = useState(params.get('class') || 'All')
  const [subjectFilter, setSubjectFilter] = useState('All')

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return worksheets.filter((worksheet) => {
      const matchesQuery =
        !normalized ||
        [worksheet.title, worksheet.subject, worksheet.classLevel, worksheet.topic, worksheet.description]
          .join(' ')
          .toLowerCase()
          .includes(normalized)
      const matchesClass = classFilter === 'All' || worksheet.classLevel === classFilter
      const matchesSubject = subjectFilter === 'All' || worksheet.subject === subjectFilter
      return matchesQuery && matchesClass && matchesSubject
    })
  }, [classFilter, query, subjectFilter])

  return (
    <>
      <SEO
        title="Free Worksheets for Kids - LearnFun Kids"
        description="Download free printable worksheets for Maths, English, Hindi, EVS, GK and Science."
        path="/worksheets"
      />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Printable PDF practice</p>
          <h1>Free Worksheets for Kids</h1>
          <p>Download class-wise worksheets for Maths, English, Hindi, EVS, GK and Science.</p>
        </div>
      </section>

      <section className="container filter-panel" aria-label="Worksheet filters">
        <label className="input-with-icon">
          <Search size={20} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search worksheets..."
          />
        </label>
        <label>
          <span><Filter size={16} /> Class</span>
          <select value={classFilter} onChange={(event) => setClassFilter(event.target.value)}>
            <option>All</option>
            {classLevels.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </select>
        </label>
        <label>
          <span><Filter size={16} /> Subject</span>
          <select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)}>
            <option>All</option>
            {subjects.map((subject) => (
              <option key={subject}>{subject}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="container section-block">
        <div className="section-heading">
          <p className="eyebrow">{filtered.length} worksheets found</p>
          <h2>Worksheet Library</h2>
        </div>
        <div className="card-grid three">
          {filtered.map((worksheet) => (
            <ContentCard
              key={worksheet.id}
              icon={Download}
              tone="orange"
              eyebrow={`${worksheet.classLevel} | ${worksheet.subject} | ${worksheet.difficulty}`}
              title={worksheet.title}
              description={worksheet.description}
              to={`/worksheets/${worksheet.slug}`}
              action="View and download"
            />
          ))}
        </div>
        {!filtered.length && (
          <div className="empty-state">
            <h2>No worksheets found</h2>
            <p>Try a different class, subject, or search term.</p>
            <Link className="button secondary-button" to="/worksheets">Reset filters</Link>
          </div>
        )}
      </section>
    </>
  )
}

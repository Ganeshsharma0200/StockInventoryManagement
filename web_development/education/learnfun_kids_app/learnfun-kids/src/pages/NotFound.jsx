import { Link } from 'react-router-dom'
import SEO from '../components/SEO.jsx'

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found - LearnFun Kids" description="The page you are looking for was not found." path="/404" />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">404</p>
          <h1>Page not found</h1>
          <p>The learning page you opened does not exist yet.</p>
          <Link className="button" to="/">Go Home</Link>
        </div>
      </section>
    </>
  )
}

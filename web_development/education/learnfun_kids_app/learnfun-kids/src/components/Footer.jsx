import { BookOpen, Mail, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

const columns = [
  {
    title: 'Quick Links',
    links: [
      ['Worksheets', '/worksheets'],
      ['Quizzes', '/quizzes'],
      ['Learning Tools', '/tools'],
      ['Stories', '/stories'],
      ['Blog', '/blog'],
    ],
  },
  {
    title: 'Classes',
    links: [
      ['Class 1', '/worksheets?class=Class%201'],
      ['Class 2', '/worksheets?class=Class%202'],
      ['Class 3', '/worksheets?class=Class%203'],
      ['Class 4', '/worksheets?class=Class%204'],
      ['Class 5', '/worksheets?class=Class%205'],
    ],
  },
  {
    title: 'Legal',
    links: [
      ['Privacy Policy', '/privacy-policy'],
      ['Terms', '/terms'],
      ['Disclaimer', '/disclaimer'],
      ['Contact', '/contact'],
    ],
  },
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <section className="footer-about">
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark">LF</span>
            <span>
              <strong>LearnFun Kids</strong>
              <small>Free learning for curious kids</small>
            </span>
          </Link>
          <p>
            Printable worksheets, quizzes, stories, and simple learning tools for parents,
            students, and teachers.
          </p>
          <div className="trust-row" aria-label="Trust signals">
            <span>
              <ShieldCheck size={17} /> Parent-friendly
            </span>
            <span>
              <BookOpen size={17} /> Original content
            </span>
            <span>
              <Mail size={17} /> Easy contact
            </span>
          </div>
        </section>

        {columns.map((column) => (
          <section key={column.title}>
            <h2>{column.title}</h2>
            <ul>
              {column.links.map(([label, href]) => (
                <li key={href}>
                  <Link to={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="container footer-bottom">
        <span>Copyright 2026 LearnFun Kids. All rights reserved.</span>
        <span>Built for worksheets, quizzes, tools, stories, and future AdSense readiness.</span>
      </div>
    </footer>
  )
}

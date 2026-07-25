import { Menu, Search, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'

const navItems = [
  ['Worksheets', '/worksheets'],
  ['Quizzes', '/quizzes'],
  ['Tools', '/tools'],
  ['Stories', '/stories'],
  ['Blog', '/blog'],
  ['Contact', '/contact'],
]

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/" onClick={() => setOpen(false)}>
          <span className="brand-mark">LF</span>
          <span>
            <strong>LearnFun Kids</strong>
            <small>Learn, Practice & Play</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(([label, href]) => (
            <NavLink key={href} to={href}>
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <Link className="icon-button" to="/worksheets" aria-label="Search worksheets">
            <Search size={20} />
          </Link>
          <Link className="button small-button" to="/quizzes">
            Start Learning
          </Link>
          <button
            className="icon-button menu-button"
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navItems.map(([label, href]) => (
            <NavLink key={href} to={href} onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
          <NavLink to="/about" onClick={() => setOpen(false)}>
            About
          </NavLink>
        </nav>
      )}
    </header>
  )
}

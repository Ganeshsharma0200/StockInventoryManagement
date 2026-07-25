import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ContentCard({
  eyebrow,
  title,
  description,
  icon: Icon,
  to,
  action = 'Open',
  children,
  tone = 'blue',
}) {
  const body = (
    <>
      <div className={`card-icon ${tone}`}>{Icon ? <Icon size={24} /> : null}</div>
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>
      {children}
      {to && (
        <span className="card-action">
          {action} <ArrowRight size={16} />
        </span>
      )}
    </>
  )

  if (to) {
    return (
      <Link className="content-card" to={to}>
        {body}
      </Link>
    )
  }

  return <article className="content-card">{body}</article>
}

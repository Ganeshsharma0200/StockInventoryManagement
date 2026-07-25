import { ChevronDown } from 'lucide-react'

export default function FAQ({ items = [] }) {
  if (!items.length) return null

  return (
    <section className="section-block">
      <div className="section-heading compact">
        <p className="eyebrow">FAQ</p>
        <h2>Common Questions</h2>
      </div>
      <div className="faq-list">
        {items.map((item) => (
          <details key={item.question}>
            <summary>
              {item.question}
              <ChevronDown size={18} />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

import { Clipboard, Printer } from 'lucide-react'
import { useMemo, useState } from 'react'

export default function MultiplicationTable() {
  const [number, setNumber] = useState(2)
  const [range, setRange] = useState(10)
  const table = useMemo(
    () => Array.from({ length: Number(range) || 10 }, (_, index) => {
      const multiplier = index + 1
      return `${number} x ${multiplier} = ${Number(number) * multiplier}`
    }),
    [number, range],
  )

  const copyTable = async () => {
    await navigator.clipboard.writeText(table.join('\n'))
  }

  return (
    <section className="tool-box">
      <div className="tool-controls">
        <label>
          <span>Enter number</span>
          <input type="number" min="1" max="999" value={number} onChange={(event) => setNumber(event.target.value)} />
        </label>
        <label>
          <span>Table range</span>
          <input type="number" min="1" max="30" value={range} onChange={(event) => setRange(event.target.value)} />
        </label>
      </div>
      <div className="table-result">
        {table.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
      <div className="hero-actions">
        <button className="button secondary-button" type="button" onClick={copyTable}>
          <Clipboard size={18} /> Copy
        </button>
        <button className="button muted-button" type="button" onClick={() => window.print()}>
          <Printer size={18} /> Print
        </button>
      </div>
    </section>
  )
}

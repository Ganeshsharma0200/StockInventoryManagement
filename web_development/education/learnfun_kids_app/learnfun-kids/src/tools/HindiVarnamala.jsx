import { useState } from 'react'

const swar = [
  ['अ', 'anar'],
  ['आ', 'aam'],
  ['इ', 'imli'],
  ['ई', 'eekh'],
  ['उ', 'ullu'],
  ['ऊ', 'oon'],
  ['ए', 'ek'],
  ['ऐ', 'ainak'],
  ['ओ', 'okhli'],
  ['औ', 'aurat'],
]

const vyanjan = [
  ['क', 'kamal'],
  ['ख', 'kharghosh'],
  ['ग', 'gamla'],
  ['घ', 'ghar'],
  ['च', 'chammach'],
  ['ज', 'jahaj'],
  ['ट', 'tamatar'],
  ['ड', 'damru'],
  ['त', 'tarbooz'],
  ['द', 'dawat'],
  ['न', 'nal'],
  ['प', 'patang'],
  ['फ', 'phal'],
  ['ब', 'batakh'],
  ['म', 'machhli'],
  ['य', 'yagya'],
  ['र', 'rath'],
  ['ल', 'laddu'],
  ['व', 'vriksh'],
  ['स', 'suraj'],
]

export default function HindiVarnamala() {
  const [selected, setSelected] = useState(swar[0])
  return (
    <section className="tool-box">
      <div className="letter-focus">
        <span>{selected[0]}</span>
        <p>Example word: {selected[1]}</p>
      </div>
      <div className="letter-section">
        <h2>Swar</h2>
        <div className="letter-grid">
          {swar.map((letter) => (
            <button key={letter[0]} type="button" onClick={() => setSelected(letter)}>
              {letter[0]}
            </button>
          ))}
        </div>
      </div>
      <div className="letter-section">
        <h2>Vyanjan</h2>
        <div className="letter-grid">
          {vyanjan.map((letter) => (
            <button key={letter[0]} type="button" onClick={() => setSelected(letter)}>
              {letter[0]}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

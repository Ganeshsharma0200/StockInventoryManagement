import SEO from '../components/SEO.jsx'

export default function Disclaimer() {
  return (
    <>
      <SEO title="Disclaimer - LearnFun Kids" description="Disclaimer for LearnFun Kids educational content and worksheet downloads." path="/disclaimer" />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Legal</p>
          <h1>Disclaimer</h1>
          <p>LearnFun Kids provides helpful educational practice material, not official school board content.</p>
        </div>
      </section>
      <section className="container section-block article-body narrow">
        <h2>Educational Guidance</h2>
        <p>Content is created for practice and revision. Parents and teachers should adapt it to each child needs.</p>
        <h2>Accuracy</h2>
        <p>We aim to keep content accurate and child-friendly. Users can report corrections through the contact page.</p>
        <h2>Downloads</h2>
        <p>Download buttons generate simple practice PDFs for learning use. Future worksheet packs may include richer printable designs.</p>
      </section>
    </>
  )
}

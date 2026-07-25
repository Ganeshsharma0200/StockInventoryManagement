import SEO from '../components/SEO.jsx'

export default function About() {
  return (
    <>
      <SEO title="About LearnFun Kids" description="Learn about LearnFun Kids, a free learning website for worksheets, quizzes, tools and stories." path="/about" />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">About</p>
          <h1>LearnFun Kids makes practice simple.</h1>
          <p>
            LearnFun Kids is a free education website for primary and middle school learners.
            It helps parents, students and teachers find worksheets, quizzes, tools, stories and study notes quickly.
          </p>
        </div>
      </section>
      <section className="container section-block article-body narrow">
        <h2>Our Goal</h2>
        <p>
          The goal is to provide useful, original, kid-friendly learning material that can grow into a complete worksheet library.
          The first version is static and fast, while the future roadmap includes admin content management, PDF packs and dashboards.
        </p>
        <h2>Who It Helps</h2>
        <ul className="check-list">
          <li>Parents who need quick practice material at home.</li>
          <li>Students who want quizzes and stories in a simple interface.</li>
          <li>Teachers and tutors who need printable class activities.</li>
        </ul>
      </section>
    </>
  )
}

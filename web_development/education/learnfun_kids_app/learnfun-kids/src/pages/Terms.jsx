import SEO from '../components/SEO.jsx'

export default function Terms() {
  return (
    <>
      <SEO title="Terms & Conditions - LearnFun Kids" description="Terms and conditions for using LearnFun Kids worksheets, quizzes, tools and stories." path="/terms" />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Legal</p>
          <h1>Terms & Conditions</h1>
          <p>By using LearnFun Kids, users agree to use the content responsibly for learning and practice.</p>
        </div>
      </section>
      <section className="container section-block article-body narrow">
        <h2>Educational Use</h2>
        <p>Free worksheets, quizzes and stories are intended for home, school and tuition practice.</p>
        <h2>No Misuse</h2>
        <p>Users should not copy the full website, create misleading download links, or present the content as official school material.</p>
        <h2>Future Paid Products</h2>
        <p>Paid worksheet packs may be added later with separate purchase and refund details.</p>
      </section>
    </>
  )
}

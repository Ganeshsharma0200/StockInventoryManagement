import SEO from '../components/SEO.jsx'

export default function PrivacyPolicy() {
  return (
    <PolicyPage
      title="Privacy Policy"
      path="/privacy-policy"
      sections={[
        ['Information We Collect', 'The MVP contact form may collect name, email, purpose and message when a user submits it. Static page visits may be measured later through privacy-friendly analytics.'],
        ['How We Use Information', 'Information is used to respond to worksheet requests, improve content and understand which learning resources are helpful.'],
        ['Children Privacy', 'The website is designed for kids learning, but contact forms should be submitted by parents, guardians or teachers.'],
        ['Future Analytics and Ads', 'Google Analytics and AdSense may be added after the website has enough original content and proper policy readiness.'],
      ]}
    />
  )
}

function PolicyPage({ title, path, sections }) {
  return (
    <>
      <SEO title={`${title} - LearnFun Kids`} description={`${title} for LearnFun Kids education website.`} path={path} />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Legal</p>
          <h1>{title}</h1>
          <p>Clear policies help parents and teachers understand how the website works.</p>
        </div>
      </section>
      <section className="container section-block article-body narrow">
        {sections.map(([heading, body]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
          </section>
        ))}
      </section>
    </>
  )
}

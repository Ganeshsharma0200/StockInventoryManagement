import { Mail, MessageSquare, User } from 'lucide-react'
import { useState } from 'react'
import SEO from '../components/SEO.jsx'

export default function Contact() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <>
      <SEO title="Contact LearnFun Kids" description="Contact LearnFun Kids for worksheet requests, feedback, teacher material, and custom learning help." path="/contact" />
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Contact</p>
          <h1>Need a worksheet or want to share feedback?</h1>
          <p>Parents, teachers and students can send a request for custom worksheets, errors, or learning material ideas.</p>
        </div>
      </section>
      <section className="container section-block contact-grid">
        <form
          className="contact-form"
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(true)
          }}
        >
          <label>
            <span><User size={17} /> Name</span>
            <input required name="name" placeholder="Parent or teacher name" />
          </label>
          <label>
            <span><Mail size={17} /> Email</span>
            <input required type="email" name="email" placeholder="you@example.com" />
          </label>
          <label>
            <span>Purpose</span>
            <select name="purpose" defaultValue="Custom worksheet">
              <option>Custom worksheet</option>
              <option>Teacher material</option>
              <option>Feedback</option>
              <option>Report an issue</option>
            </select>
          </label>
          <label>
            <span><MessageSquare size={17} /> Message</span>
            <textarea required name="message" rows={6} placeholder="Tell us what you need..." />
          </label>
          <button className="button" type="submit">Submit Message</button>
          {submitted && <p className="success-text">Thanks. Your message is ready for the future backend/contact integration.</p>}
        </form>
        <aside className="side-panel">
          <h2>Contact Form MVP</h2>
          <p>
            This frontend form is ready for Formspree, Netlify Forms, Google Forms, or a future Node/Express API.
          </p>
          <p><strong>Future endpoint:</strong> POST /api/contact</p>
          <p><strong>Fields:</strong> name, email, purpose, message</p>
        </aside>
      </section>
    </>
  )
}

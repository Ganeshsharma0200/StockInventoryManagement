import { Helmet } from 'react-helmet-async'

const siteName = 'LearnFun Kids'
const origin = 'https://learnfunkids.com'

export default function SEO({
  title = 'LearnFun Kids - Free Worksheets, Quizzes & Learning Tools',
  description = 'Free printable worksheets, quizzes, stories, and learning tools for Class 1 to Class 8 students.',
  path = '/',
}) {
  const url = `${origin}${path}`

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
    </Helmet>
  )
}

import { handleGenerateQuizRequest } from './_geminiQuiz.js'

export default async function handler(req, res) {
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body
    const result = await handleGenerateQuizRequest({
      method: req.method,
      body,
      env: process.env,
    })

    if (result.status === 204) {
      res.status(204).end()
      return
    }

    res.status(result.status).json(result.body)
  } catch (error) {
    res.status(500).json({
      error: error.message || 'Unable to generate quiz questions.',
    })
  }
}

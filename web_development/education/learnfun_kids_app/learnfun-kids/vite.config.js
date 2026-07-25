import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { handleGenerateQuizRequest } from './api/_geminiQuiz.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), geminiQuizApiPlugin(env)],
  }
})

function geminiQuizApiPlugin(env) {
  return {
    name: 'learnfun-gemini-quiz-api',
    configureServer(server) {
      server.middlewares.use('/api/generate-quiz', async (req, res) => {
        try {
          const body = await readJson(req)
          const result = await handleGenerateQuizRequest({
            method: req.method,
            body,
            env,
          })

          res.statusCode = result.status
          res.setHeader('Content-Type', 'application/json')
          res.end(result.body ? JSON.stringify(result.body) : '')
        } catch (error) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: error.message || 'Unable to generate quiz questions.' }))
        }
      })
    },
  }
}

async function readJson(req) {
  if (req.method === 'OPTIONS') return {}

  let raw = ''
  for await (const chunk of req) {
    raw += chunk
  }

  if (!raw) return {}
  return JSON.parse(raw)
}

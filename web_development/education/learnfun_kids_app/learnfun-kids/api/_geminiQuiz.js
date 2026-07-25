const DEFAULT_MODEL = 'gemini-2.5-flash-lite'

const subjects = ['Maths', 'English', 'Hindi', 'EVS', 'GK', 'Science']
const classes = ['Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8']
const difficulties = ['Easy', 'Medium', 'Hard']

export async function handleGenerateQuizRequest({ method, body, env = process.env }) {
  if (method === 'OPTIONS') {
    return { status: 204, body: null }
  }

  if (method !== 'POST') {
    return { status: 405, body: { error: 'Only POST requests are supported.' } }
  }

  const apiKey = env.GEMINI_API_KEY
  if (!apiKey) {
    return {
      status: 501,
      body: {
        error: 'Gemini API key is not configured. Add GEMINI_API_KEY to your .env file or hosting environment.',
      },
    }
  }

  const request = normalizeQuizRequest(body || {})
  const model = sanitizeModel(env.GEMINI_MODEL || body?.model || DEFAULT_MODEL)
  const prompt = buildPrompt(request)

  const geminiResponse = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.75,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
          responseJsonSchema: quizSchema,
        },
      }),
    },
  )

  const data = await geminiResponse.json().catch(() => ({}))

  if (!geminiResponse.ok) {
    return {
      status: geminiResponse.status,
      body: {
        error: data?.error?.message || 'Gemini could not generate quiz questions right now.',
      },
    }
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) {
    return { status: 502, body: { error: 'Gemini returned an empty response.' } }
  }

  let quiz
  try {
    quiz = parseAndValidateQuiz(text, request)
  } catch (error) {
    return {
      status: 502,
      body: {
        error: error.message || 'Gemini returned a quiz format that could not be used.',
      },
    }
  }

  return { status: 200, body: { quiz, model } }
}

function normalizeQuizRequest(input) {
  const classLevel = classes.includes(input.classLevel) ? input.classLevel : 'Class 1'
  const subject = subjects.includes(input.subject) ? input.subject : 'Maths'
  const difficulty = difficulties.includes(input.difficulty) ? input.difficulty : 'Easy'
  const questionCount = clamp(Number(input.questionCount) || 10, 5, 10)
  const topic = cleanText(input.topic || defaultTopicForSubject(subject), 80)

  return { classLevel, subject, difficulty, questionCount, topic }
}

function buildPrompt(request) {
  return [
    'Create a fresh multiple-choice quiz for a kids education website named LearnFun Kids.',
    `Class level: ${request.classLevel}`,
    `Subject: ${request.subject}`,
    `Topic: ${request.topic}`,
    `Difficulty: ${request.difficulty}`,
    `Question count: exactly ${request.questionCount}`,
    'Audience: children aged 5 to 13, plus parents and teachers.',
    'Rules:',
    '- Use original, age-appropriate questions.',
    '- Keep language simple and encouraging.',
    '- Do not include unsafe, adult, political, religious, or copyrighted character content.',
    '- Each question must have exactly 4 short options.',
    '- The answer must exactly match one of the options.',
    '- Add a one-sentence explanation for each question.',
    '- Output only JSON that matches the schema.',
  ].join('\n')
}

function parseAndValidateQuiz(text, request) {
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Gemini returned invalid JSON.')
  }

  const questions = Array.isArray(parsed.questions) ? parsed.questions : []
  const cleanedQuestions = questions
    .map((question) => {
      const options = Array.isArray(question.options)
        ? question.options.map((option) => cleanText(option, 80)).filter(Boolean).slice(0, 4)
        : []
      const answer = cleanText(question.answer, 80)
      return {
        question: cleanText(question.question, 180),
        options,
        answer,
        explanation: cleanText(question.explanation, 220),
      }
    })
    .filter(
      (question) =>
        question.question &&
        question.options.length === 4 &&
        question.answer &&
        question.options.includes(question.answer),
    )
    .slice(0, request.questionCount)

  if (cleanedQuestions.length < Math.min(5, request.questionCount)) {
    throw new Error('Gemini did not return enough valid questions.')
  }

  const now = Date.now()

  return {
    id: `ai-${now}`,
    title: cleanText(parsed.title, 120) || `${request.classLevel} ${request.subject} AI Quiz`,
    slug: `ai-${now}`,
    classLevel: request.classLevel,
    subject: request.subject,
    difficulty: request.difficulty,
    description:
      cleanText(parsed.description, 180) ||
      `Fresh AI-generated ${request.subject} questions for ${request.classLevel}.`,
    topic: request.topic,
    questions: cleanedQuestions,
  }
}

function cleanText(value, maxLength) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
}

function sanitizeModel(value) {
  const model = cleanText(value, 80)
  return /^[a-z0-9._-]+$/.test(model) ? model : DEFAULT_MODEL
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function defaultTopicForSubject(subject) {
  const map = {
    Maths: 'addition, subtraction and basic number practice',
    English: 'spelling, nouns and simple grammar',
    Hindi: 'Hindi varnamala, matra and simple words',
    EVS: 'plants, animals, family and surroundings',
    GK: 'animals, India, planets and daily life',
    Science: 'plants, body, water and environment',
  }
  return map[subject] || 'general practice'
}

const quizSchema = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Short quiz title.',
    },
    description: {
      type: 'string',
      description: 'One sentence description of the quiz.',
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: {
            type: 'string',
            description: 'A clear question for a child.',
          },
          options: {
            type: 'array',
            items: { type: 'string' },
          },
          answer: {
            type: 'string',
            description: 'The correct answer. It must exactly match one option.',
          },
          explanation: {
            type: 'string',
            description: 'A short child-friendly explanation.',
          },
        },
        required: ['question', 'options', 'answer', 'explanation'],
      },
    },
  },
  required: ['title', 'description', 'questions'],
}

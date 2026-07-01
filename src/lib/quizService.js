import quizData from '../data/quizData.json'

// Firebase config - set env vars or replace below
// Environment variables: VITE_FB_KEY, VITE_FB_DOMAIN, VITE_FB_PROJECT, etc.
function getFirebaseConfig() {
  const env = import.meta.env
  return {
    api_key: env['VITE_FB_KEY'] || 'demo-key-only',
    auth_domain: env['VITE_FB_DOMAIN'] || '',
    project_id: env['VITE_FB_PROJECT'] || '',
    storage_bucket: env['VITE_FB_BUCKET'] || '',
    messaging_sender_id: env['VITE_FB_SENDER'] || '',
    app_id: env['VITE_FB_APPID'] || '',
  }
}

// Mode: 'json' for local JSON, 'firestore' for Firebase
const MODE = import.meta.env['VITE_USE_FIRESTORE'] === 'true' ? 'firestore' : 'json'

let firestore = null
let app = null

async function initFirestore() {
  if (MODE !== 'firestore' || firestore) return firestore

  const { initializeApp } = await import('firebase/app')
  const { getFirestore, collection, getDocs } = await import('firebase/firestore')

  const cfg = getFirebaseConfig()
  const configObj = {
    api_key: cfg.api_key,
    auth_domain: cfg.auth_domain,
    project_id: cfg.project_id,
    storage_bucket: cfg.storage_bucket,
    messaging_sender_id: cfg.messaging_sender_id,
    app_id: cfg.app_id,
  }
  app = initializeApp(configObj)
  firestore = getFirestore(app)
  return firestore
}

const quizService = {
  async getQuestions() {
    if (MODE === 'firestore') {
      return await this._fetchFromFirestore()
    }
    // Return shuffled questions from JSON
    return this._shuffleArray([...quizData])
  },

  async _fetchFromFirestore() {
    await initFirestore()

    try {
      const db = firestore
      const qCollection = collection(db, 'questions')
      const snapshot = await getDocs(qCollection)

      const questions = []
      snapshot.forEach(doc => {
        const data = doc.data()
        questions.push({
          id: doc.id,
          question: data.question || '',
          options: data.options || [],
          correct: data.correctIndex ?? data.correct ?? 0,
          explanation: data.explanation || '',
        })
      })

      return this._shuffleArray(questions)
    } catch (err) {
      console.error('Firestore fetch failed:', err)
      throw new Error(`Failed to load questions from Firestore: ${err.message}`)
    }
  },

  _shuffleArray(array) {
    return array.map(q => {
      const opts = [...q.options]
      const correctText = q.options[q.correct]
      // Fisher-Yates shuffle
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[opts[i], opts[j]] = [opts[j], opts[i]]
      }
      // Find where the original correct answer text ended up
      const newCorrect = opts.indexOf(correctText)
      return { ...q, options: opts, correct: newCorrect }
    })
  },
}

export { quizService }

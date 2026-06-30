import { useState, useEffect, useCallback } from 'react'
import { quizService } from '../lib/quizService'

export function useQuizData() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    const loadQuiz = async () => {
      try {
        const data = await quizService.getQuestions()
        if (!cancelled) {
          setQuestions(data)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadQuiz()

    return () => {
      cancelled = true
    }
  }, [])

  return { questions, loading, error }
}

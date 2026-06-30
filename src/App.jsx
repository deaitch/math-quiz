import { useState, useRef, useCallback } from 'react'
import QuizCard from './components/QuizCard'
import LoadingScreen from './components/LoadingScreen'
import { useQuizData } from './hooks/useQuizData'

export default function App() {
  const { questions, loading, error } = useQuizData()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [answeredCorrectly, setAnsweredCorrectly] = useState(false)
  const [timeUp, setTimeUp] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const answeredRef = useRef(false)

  const resetForNext = useCallback(() => {
    answeredRef.current = false
    setAnsweredCorrectly(false)
    setTimeUp(false)
  }, [])

  const handleAnswer = useCallback((optionIndex, correctIndex) => {
    if (answeredRef.current) return
    answeredRef.current = true

    const correct = optionIndex === correctIndex
    setAnsweredCorrectly(correct)

    if (correct) {
      setScore(s => s + 1)
      setStreak(s => {
        const newStreak = s + 1
        setBestStreak(b => Math.max(b, newStreak))
        return newStreak
      })
    } else {
      setStreak(0)
    }
  }, [])

  const handleTimeout = useCallback(() => {
    if (answeredRef.current) return
    answeredRef.current = true
    setTimeUp(true)
    setStreak(0)
  }, [])

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1)
      resetForNext()
    } else {
      setIsFinished(true)
    }
  }, [currentIndex, questions.length, resetForNext])

  const handleRestart = useCallback(() => {
    setCurrentIndex(0)
    setScore(0)
    setStreak(0)
    setBestStreak(0)
    setAnsweredCorrectly(false)
    setTimeUp(false)
    setIsFinished(false)
    answeredRef.current = false
    resetForNext()
  }, [resetForNext])

  if (loading) return <LoadingScreen message="Loading questions..." />
  if (error) return <LoadingScreen message={`Error: ${error}`} />
  if (questions.length === 0) return <LoadingScreen message="No questions found." />

  if (isFinished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm animate-slide-up">
          <div className="bg-gray-800 rounded-3xl p-8 text-center shadow-2xl border border-gray-700">
            <h1 className="text-3xl font-bold mb-2">Quiz Complete!</h1>
            <p className="text-gray-400 mb-8">Here's how you did</p>

            <div className="text-6xl font-bold text-green-400 mb-2">
              {score}<span className="text-3xl text-gray-500">/{questions.length}</span>
            </div>
            <p className="text-gray-400 mb-6">
              {score === questions.length ? 'Perfect score! 🎉' :
               score >= questions.length * 0.7 ? 'Great job! 👏' :
               score >= questions.length * 0.5 ? 'Not bad! 👍' :
               'Keep practicing! 💪'}
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-gray-700 rounded-2xl p-4">
                <div className="text-2xl font-bold text-yellow-400">{bestStreak}</div>
                <div className="text-xs text-gray-400">Best Streak</div>
              </div>
              <div className="bg-gray-700 rounded-2xl p-4">
                <div className="text-2xl font-bold text-blue-400">
                  {Math.round((score / questions.length) * 100)}%
                </div>
                <div className="text-xs text-gray-400">Accuracy</div>
              </div>
            </div>

            <button
              onClick={handleRestart}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 text-lg"
            >
              Play Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  const current = questions[currentIndex]
  const progress = ((currentIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen flex flex-col p-4 sm:p-6">
      {/* Header */}
      <header className="w-full max-w-sm mx-auto mb-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-400">
            Question {currentIndex + 1}<span className="text-gray-600"> / {questions.length}</span>
          </span>
          <div className="flex items-center gap-3">
            {streak > 1 && (
              <span className="text-xs text-yellow-400 font-bold animate-pulse">
                🔥 {streak} streak
              </span>
            )}
            <span className="text-sm font-bold text-green-400">{score}</span>
          </div>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      {/* Timer Bar */}
      <div className="w-full max-w-sm mx-auto mb-4">
        <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              timeUp
                ? 'bg-red-500'
                : answeredCorrectly
                ? 'bg-green-500'
                : 'bg-orange-500'
            } ${!answeredRef.current && !timeUp ? 'animate-countdown' : ''}`}
            style={{
              width: answeredRef.current ? (timeUp ? '100%' : '100%') : '100%',
            }}
          />
        </div>
        <p className="text-center text-xs text-gray-500 mt-1">
          {timeUp ? 'Time up!' : answeredRef.current ? 'Answered' : 'Choose quickly!'}
        </p>
      </div>

      {/* Quiz Card */}
      <div className="flex-1 flex items-center justify-center">
        <QuizCard
          question={current}
          answeredRef={answeredRef}
          answeredCorrectly={answeredCorrectly}
          timeUp={timeUp}
          onAnswer={handleAnswer}
          onTimeout={handleTimeout}
          onNext={handleNext}
        />
      </div>
    </div>
  )
}

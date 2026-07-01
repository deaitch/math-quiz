import React, { useState, useEffect, useRef } from 'react'

export default function QuizCard({ question, answeredCorrectly, timeUp, answeredRef, onAnswer, onTimeout, onNext }) {
  const [timeLeft, setTimeLeft] = useState(3)
  const [showAnswer, setShowAnswer] = useState(false)
  const [selectedOption, setSelectedOption] = useState(null)
  const [isResultCorrect, setIsResultCorrect] = useState(null)
  const timerRef = useRef(null)
  const intervalRef = useRef(null)

  useEffect(() => {
    setTimeLeft(3)
    setShowAnswer(false)
    setSelectedOption(null)
    setIsResultCorrect(null)
    answeredRef.current = false

    timerRef.current = setTimeout(() => {
      if (!answeredRef.current) {
        setTimeUp(true)
        answeredRef.current = true
        onTimeout()
      }
    }, 3000)

    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 0.1))
    }, 100)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [question.id, onTimeout])

  const handleOptionClick = (optionIndex) => {
    if (answeredRef.current) return
    answeredRef.current = true
    setShowAnswer(true)
    setSelectedOption(optionIndex)
    setIsResultCorrect(optionIndex === question.correct)

    if (timerRef.current) clearTimeout(timerRef.current)
    if (intervalRef.current) clearInterval(intervalRef.current)

    onAnswer(optionIndex, question.correct)
  }

  const handleNext = () => {
    onNext()
  }

  const getOptionClasses = (optionIndex) => {
    const baseClasses = "w-full p-4 rounded-2xl font-medium text-lg transition-all duration-300 border-2"

    if (!showAnswer) {
      return `${baseClasses} bg-gray-700 border-gray-600 text-white hover:bg-gray-600 hover:border-purple-500 active:scale-95`
    }

    if (optionIndex === question.correct) {
      return `${baseClasses} bg-green-600 border-green-400 text-white animate-correct-pulse`
    }

    if (optionIndex === selectedOption && !isResultCorrect) {
      return `${baseClasses} bg-red-600 border-red-400 text-white animate-wrong-shake`
    }

    return `${baseClasses} bg-gray-700 border-gray-600 text-gray-400`
  }

  const getResultMessage = () => {
    if (timeUp && selectedOption === null) return '⏰ Time\'s Up!'
    if (isResultCorrect) return '✓ Correct!'
    return '✗ Wrong!'
  }

  const getResultClasses = () => {
    if (timeUp && selectedOption === null) return 'bg-red-600/20 border border-red-500 text-red-400'
    if (isResultCorrect) return 'bg-green-600/20 border border-green-500 text-green-400'
    return 'bg-red-600/20 border border-red-500 text-red-400'
  }

  return (
    <div className="w-full max-w-sm animate-fade-in">
      {/* Question Card */}
      <div className="bg-gray-800 rounded-3xl p-6 shadow-2xl border border-gray-700 mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-2">
          {question.question}
        </h2>

        {/* Timer display */}
        {!showAnswer && (
          <div className="text-center mt-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-500/20 border-2 border-orange-500">
              <span className="text-2xl font-bold text-orange-400">
                {timeLeft.toFixed(1)}
              </span>
            </div>
          </div>
        )}

        {/* Answer reveal */}
        {showAnswer && (
          <div className="mt-4 animate-fade-in">
            <div className={`text-center p-4 rounded-2xl ${getResultClasses()}`}>
              <div className="text-lg font-bold mb-1">
                {getResultMessage()}
              </div>
              {question.explanation && (
                <div className="text-sm text-gray-300">{question.explanation}</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="space-y-3">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleOptionClick(index)}
            disabled={showAnswer}
            className={getOptionClasses(index)}
          >
            <span className="flex items-center justify-between">
              <span>{option}</span>
              {showAnswer && index === question.correct && (
                <span className="text-xl">✓</span>
              )}
              {showAnswer && index === selectedOption && !isResultCorrect && (
                <span className="text-xl">✗</span>
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Next button */}
      {showAnswer && (
        <div className="mt-6 animate-fade-in">
          <button
            onClick={handleNext}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-4 px-8 rounded-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 text-lg"
          >
            Next Question →
          </button>
        </div>
      )}
    </div>
  )
}

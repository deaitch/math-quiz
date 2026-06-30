import React from 'react'

export default function ScoreBoard({ score, total, streak }) {
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0

  return (
    <div className="w-full max-w-sm mx-auto mb-6 animate-fade-in">
      <div className="bg-gray-800 rounded-3xl p-6 border border-gray-700 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">{score}</div>
            <div className="text-xs text-gray-400">Score</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">{streak}</div>
            <div className="text-xs text-gray-400">Streak</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-400">{percentage}%</div>
            <div className="text-xs text-gray-400">Accuracy</div>
          </div>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  )
}

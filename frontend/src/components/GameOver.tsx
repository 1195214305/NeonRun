import { useState } from 'react'
import { useGameStore } from '../store/gameStore'

export default function GameOver() {
  const { score, distance, highScore, playerName, setPlayerName, startGame, setGameStatus } = useGameStore()
  const [name, setName] = useState(playerName)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const isNewHighScore = score >= highScore && score > 0

  const handleSubmitScore = async () => {
    if (!name.trim()) return

    setSubmitting(true)
    setPlayerName(name.trim())

    try {
      await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          score,
          distance: Math.floor(distance),
        }),
      })
      setSubmitted(true)
    } catch (error) {
      console.error('提交分数失败:', error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-cyber-darker/90 backdrop-blur-sm z-50">
      <div className="glass rounded-xl p-8 max-w-sm w-full mx-4 neon-border-pink">
        {/* 标题 */}
        <h2 className="text-3xl font-cyber text-center mb-6 neon-text-pink">
          GAME OVER
        </h2>

        {/* 新纪录提示 */}
        {isNewHighScore && (
          <div className="text-center mb-4 animate-pulse">
            <span className="text-neon-yellow font-cyber text-lg">NEW HIGH SCORE!</span>
          </div>
        )}

        {/* 分数显示 */}
        <div className="space-y-4 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-mono">分数</span>
            <span className="text-2xl font-cyber neon-text-cyan">{score}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-mono">距离</span>
            <span className="text-xl font-cyber neon-text-green">{Math.floor(distance)}m</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-400 font-mono">最高分</span>
            <span className="text-xl font-cyber neon-text-yellow">{highScore}</span>
          </div>
        </div>

        {/* 提交分数 */}
        {!submitted && (
          <div className="mb-6">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="输入你的名字"
              maxLength={12}
              className="w-full bg-cyber-dark border border-neon-cyan/30 rounded-lg px-4 py-3 text-white font-mono focus:outline-none focus:border-neon-cyan"
            />
            <button
              onClick={handleSubmitScore}
              disabled={submitting || !name.trim()}
              className="w-full mt-3 cyber-btn py-3 text-neon-cyan font-cyber rounded-lg disabled:opacity-50"
            >
              {submitting ? '提交中...' : '提交分数'}
            </button>
          </div>
        )}

        {submitted && (
          <div className="text-center mb-6 text-neon-green font-mono">
            分数已提交到排行榜!
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex gap-3">
          <button
            onClick={startGame}
            className="flex-1 cyber-btn py-3 text-neon-cyan font-cyber rounded-lg"
          >
            再来一局
          </button>
          <button
            onClick={() => setGameStatus('menu')}
            className="flex-1 cyber-btn py-3 text-neon-pink font-cyber rounded-lg"
          >
            返回菜单
          </button>
        </div>
      </div>
    </div>
  )
}

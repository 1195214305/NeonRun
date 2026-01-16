import { useEffect, useState } from 'react'
import { useGameStore } from '../store/gameStore'

export default function Leaderboard() {
  const { setGameStatus, leaderboard, setLeaderboard } = useGameStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('/api/leaderboard')
        if (response.ok) {
          const data = await response.json()
          setLeaderboard(data.entries || [])
        }
      } catch (error) {
        console.error('获取排行榜失败:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchLeaderboard()
  }, [setLeaderboard])

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-400'
    if (rank === 2) return 'text-gray-300'
    if (rank === 3) return 'text-amber-600'
    return 'text-gray-500'
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return '◆'
    if (rank === 2) return '◇'
    if (rank === 3) return '○'
    return rank.toString()
  }

  return (
    <div className="min-h-screen p-4 grid-bg">
      <div className="max-w-md mx-auto pt-8">
        <h1 className="text-3xl font-cyber text-center mb-8 neon-text-pink">
          排行榜
        </h1>

        <div className="glass rounded-xl p-4 mb-6 neon-border-cyan">
          {loading ? (
            <div className="text-center py-8">
              <div className="inline-block w-8 h-8 border-2 border-neon-cyan border-t-transparent rounded-full animate-spin" />
              <p className="text-gray-400 mt-2 font-mono">加载中...</p>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-8 text-gray-400 font-mono">
              暂无记录，成为第一个上榜的玩家吧！
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboard.map((entry, index) => (
                <div
                  key={index}
                  className={`flex items-center p-3 rounded-lg ${
                    index < 3 ? 'bg-cyber-dark/50' : ''
                  }`}
                >
                  <span className={`w-8 font-cyber text-lg ${getRankColor(index + 1)}`}>
                    {getRankIcon(index + 1)}
                  </span>
                  <span className="flex-1 font-mono text-white truncate">
                    {entry.name}
                  </span>
                  <span className="font-cyber text-neon-cyan ml-2">
                    {entry.score}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => setGameStatus('menu')}
          className="w-full cyber-btn py-3 text-neon-cyan font-cyber rounded-lg"
        >
          返回菜单
        </button>
      </div>
    </div>
  )
}

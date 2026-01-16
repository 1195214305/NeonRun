import { useGameStore } from '../store/gameStore'
import GameCanvas from './GameCanvas'

export default function GameScreen() {
  const { pauseGame } = useGameStore()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 grid-bg">
      {/* 暂停按钮 */}
      <button
        onClick={pauseGame}
        className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center cyber-btn rounded-lg z-10"
      >
        <svg className="w-5 h-5 text-neon-cyan" fill="currentColor" viewBox="0 0 24 24">
          <rect x="6" y="4" width="4" height="16" />
          <rect x="14" y="4" width="4" height="16" />
        </svg>
      </button>

      {/* 游戏画布 */}
      <GameCanvas />

      {/* 移动端控制提示 */}
      <div className="mt-4 text-center text-gray-500 text-xs font-mono md:hidden">
        左右滑动移动 | 点击/上滑跳跃
      </div>
    </div>
  )
}

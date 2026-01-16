import { useGameStore } from '../store/gameStore'

export default function MainMenu() {
  const { startGame, setGameStatus, highScore } = useGameStore()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 grid-bg">
      {/* 标题 */}
      <div className="text-center mb-12">
        <h1 className="text-5xl md:text-7xl font-cyber font-black mb-2 neon-text-cyan neon-flicker">
          NEON
        </h1>
        <h1 className="text-5xl md:text-7xl font-cyber font-black neon-text-pink">
          RUN
        </h1>
        <p className="text-gray-400 mt-4 font-mono text-sm">
          霓虹跑酷 | 边缘竞速
        </p>
      </div>

      {/* 最高分 */}
      {highScore > 0 && (
        <div className="mb-8 text-center">
          <p className="text-gray-500 text-sm font-mono">最高分</p>
          <p className="text-2xl font-cyber neon-text-yellow">{highScore}</p>
        </div>
      )}

      {/* 菜单按钮 */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button
          onClick={startGame}
          className="cyber-btn py-4 px-8 text-xl font-cyber text-neon-cyan rounded-lg overflow-hidden"
        >
          开始游戏
        </button>

        <button
          onClick={() => setGameStatus('leaderboard')}
          className="cyber-btn py-3 px-8 text-lg font-cyber text-neon-pink rounded-lg overflow-hidden"
        >
          排行榜
        </button>

        <button
          onClick={() => setGameStatus('settings')}
          className="cyber-btn py-3 px-8 text-lg font-cyber text-neon-yellow rounded-lg overflow-hidden"
        >
          设置
        </button>
      </div>

      {/* 操作提示 */}
      <div className="mt-12 text-center text-gray-500 text-sm font-mono">
        <p className="mb-2">操作方式</p>
        <div className="flex gap-6 justify-center">
          <div>
            <span className="text-neon-cyan">←→</span> 移动
          </div>
          <div>
            <span className="text-neon-cyan">↑/空格</span> 跳跃
          </div>
        </div>
        <p className="mt-2 text-xs">移动端：左右滑动移动，点击/上滑跳跃</p>
      </div>

      {/* 装饰元素 */}
      <div className="absolute top-10 left-10 w-20 h-20 border border-neon-cyan/20 rotate-45 animate-pulse" />
      <div className="absolute bottom-10 right-10 w-16 h-16 border border-neon-pink/20 rotate-12 animate-pulse" />
    </div>
  )
}

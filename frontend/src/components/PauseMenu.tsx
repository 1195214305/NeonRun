import { useGameStore } from '../store/gameStore'

export default function PauseMenu() {
  const { resumeGame, setGameStatus } = useGameStore()

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-cyber-darker/90 backdrop-blur-sm z-50">
      <div className="glass rounded-xl p-8 max-w-xs w-full mx-4 neon-border-cyan">
        <h2 className="text-3xl font-cyber text-center mb-8 neon-text-cyan">
          暂停
        </h2>

        <div className="flex flex-col gap-4">
          <button
            onClick={resumeGame}
            className="cyber-btn py-3 text-neon-cyan font-cyber rounded-lg"
          >
            继续游戏
          </button>

          <button
            onClick={() => setGameStatus('menu')}
            className="cyber-btn py-3 text-neon-pink font-cyber rounded-lg"
          >
            返回菜单
          </button>
        </div>
      </div>
    </div>
  )
}

import { useGameStore } from './store/gameStore'
import MainMenu from './components/MainMenu'
import GameScreen from './components/GameScreen'
import GameOver from './components/GameOver'
import PauseMenu from './components/PauseMenu'
import Settings from './components/Settings'
import Leaderboard from './components/Leaderboard'

export default function App() {
  const { gameStatus } = useGameStore()

  return (
    <div className="min-h-screen bg-cyber-darker scanlines">
      {gameStatus === 'menu' && <MainMenu />}
      {gameStatus === 'playing' && <GameScreen />}
      {gameStatus === 'paused' && (
        <>
          <GameScreen />
          <PauseMenu />
        </>
      )}
      {gameStatus === 'gameover' && <GameOver />}
      {gameStatus === 'settings' && <Settings />}
      {gameStatus === 'leaderboard' && <Leaderboard />}
    </div>
  )
}

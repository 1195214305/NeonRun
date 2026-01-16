import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Obstacle {
  id: number
  x: number
  y: number
  width: number
  height: number
  type: 'block' | 'spike' | 'laser' | 'moving'
  color: string
  speed?: number
  direction?: number
}

export interface PowerUp {
  id: number
  x: number
  y: number
  type: 'shield' | 'slowmo' | 'magnet' | 'double'
  collected: boolean
}

export interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  size: number
}

export interface LeaderboardEntry {
  rank: number
  name: string
  score: number
  distance: number
  timestamp: number
}

interface GameState {
  // 游戏状态
  gameStatus: 'menu' | 'playing' | 'paused' | 'gameover' | 'settings' | 'leaderboard'
  score: number
  highScore: number
  distance: number
  speed: number
  lives: number

  // 玩家状态
  playerY: number
  playerLane: number
  isJumping: boolean
  isSliding: boolean
  hasShield: boolean

  // 游戏对象
  obstacles: Obstacle[]
  powerUps: PowerUp[]
  particles: Particle[]

  // 排行榜
  leaderboard: LeaderboardEntry[]
  playerName: string

  // 设置
  settings: {
    apiKey: string
    soundEnabled: boolean
    vibrationEnabled: boolean
    difficulty: 'easy' | 'normal' | 'hard'
  }

  // 动作
  setGameStatus: (status: GameState['gameStatus']) => void
  startGame: () => void
  pauseGame: () => void
  resumeGame: () => void
  gameOver: () => void
  updateScore: (delta: number) => void
  updateDistance: (delta: number) => void
  setPlayerY: (y: number) => void
  setPlayerLane: (lane: number) => void
  jump: () => void
  slide: () => void
  endJump: () => void
  endSlide: () => void
  addObstacle: (obstacle: Obstacle) => void
  removeObstacle: (id: number) => void
  updateObstacles: (obstacles: Obstacle[]) => void
  addPowerUp: (powerUp: PowerUp) => void
  collectPowerUp: (id: number) => void
  activateShield: () => void
  deactivateShield: () => void
  loseLife: () => void
  addParticle: (particle: Particle) => void
  updateParticles: (particles: Particle[]) => void
  setLeaderboard: (entries: LeaderboardEntry[]) => void
  setPlayerName: (name: string) => void
  updateSettings: (settings: Partial<GameState['settings']>) => void
  resetGame: () => void
  increaseSpeed: () => void
}

const initialState = {
  gameStatus: 'menu' as const,
  score: 0,
  highScore: 0,
  distance: 0,
  speed: 5,
  lives: 3,
  playerY: 0,
  playerLane: 1,
  isJumping: false,
  isSliding: false,
  hasShield: false,
  obstacles: [],
  powerUps: [],
  particles: [],
  leaderboard: [],
  playerName: '',
  settings: {
    apiKey: '',
    soundEnabled: true,
    vibrationEnabled: true,
    difficulty: 'normal' as const,
  },
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...initialState,

      setGameStatus: (status) => set({ gameStatus: status }),

      startGame: () => set({
        gameStatus: 'playing',
        score: 0,
        distance: 0,
        speed: 5,
        lives: 3,
        playerY: 0,
        playerLane: 1,
        isJumping: false,
        isSliding: false,
        hasShield: false,
        obstacles: [],
        powerUps: [],
        particles: [],
      }),

      pauseGame: () => set({ gameStatus: 'paused' }),

      resumeGame: () => set({ gameStatus: 'playing' }),

      gameOver: () => {
        const { score, highScore } = get()
        set({
          gameStatus: 'gameover',
          highScore: Math.max(score, highScore),
        })
      },

      updateScore: (delta) => set((state) => ({ score: state.score + delta })),

      updateDistance: (delta) => set((state) => ({ distance: state.distance + delta })),

      setPlayerY: (y) => set({ playerY: y }),

      setPlayerLane: (lane) => set({ playerLane: Math.max(0, Math.min(2, lane)) }),

      jump: () => set({ isJumping: true, isSliding: false }),

      slide: () => set({ isSliding: true, isJumping: false }),

      endJump: () => set({ isJumping: false }),

      endSlide: () => set({ isSliding: false }),

      addObstacle: (obstacle) => set((state) => ({
        obstacles: [...state.obstacles, obstacle]
      })),

      removeObstacle: (id) => set((state) => ({
        obstacles: state.obstacles.filter((o) => o.id !== id)
      })),

      updateObstacles: (obstacles) => set({ obstacles }),

      addPowerUp: (powerUp) => set((state) => ({
        powerUps: [...state.powerUps, powerUp]
      })),

      collectPowerUp: (id) => set((state) => ({
        powerUps: state.powerUps.map((p) =>
          p.id === id ? { ...p, collected: true } : p
        )
      })),

      activateShield: () => set({ hasShield: true }),

      deactivateShield: () => set({ hasShield: false }),

      loseLife: () => {
        const { lives } = get()
        if (lives <= 1) {
          get().gameOver()
        } else {
          set({ lives: lives - 1 })
        }
      },

      addParticle: (particle) => set((state) => ({
        particles: [...state.particles, particle]
      })),

      updateParticles: (particles) => set({ particles }),

      setLeaderboard: (entries) => set({ leaderboard: entries }),

      setPlayerName: (name) => set({ playerName: name }),

      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),

      resetGame: () => set({
        gameStatus: 'menu',
        score: 0,
        distance: 0,
        speed: 5,
        lives: 3,
        obstacles: [],
        powerUps: [],
        particles: [],
      }),

      increaseSpeed: () => set((state) => ({
        speed: Math.min(state.speed + 0.5, 15)
      })),
    }),
    {
      name: 'neon-run-storage',
      partialize: (state) => ({
        highScore: state.highScore,
        playerName: state.playerName,
        settings: state.settings,
      }),
    }
  )
)

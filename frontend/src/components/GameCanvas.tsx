import { useRef, useEffect } from 'react'
import { useGameStore } from '../store/gameStore'

const CANVAS_WIDTH = 400
const CANVAS_HEIGHT = 600
const PLAYER_WIDTH = 40
const PLAYER_HEIGHT = 60
const LANE_WIDTH = CANVAS_WIDTH / 3
const GROUND_Y = CANVAS_HEIGHT - 100

const COLORS = {
  cyan: '#00fff5',
  pink: '#ff00ff',
  yellow: '#ffff00',
  orange: '#ff6b00',
  green: '#00ff88',
}

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const animationRef = useRef<number>()
  const lastTimeRef = useRef<number>(0)
  const obstacleIdRef = useRef<number>(0)
  const spawnTimerRef = useRef<number>(0)
  const playerYRef = useRef(0)
  const jumpVelocityRef = useRef(0)
  const isJumpingRef = useRef(false)
  const gridOffsetRef = useRef(0)
  const obstaclesRef = useRef<any[]>([])

  const gameStore = useGameStore()

  // 游戏主循环
  useEffect(() => {
    if (gameStore.gameStatus !== 'playing') return

    const gameLoop = (timestamp: number) => {
      const store = useGameStore.getState()
      if (store.gameStatus !== 'playing') return

      const deltaTime = timestamp - lastTimeRef.current
      lastTimeRef.current = timestamp

      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const speed = store.speed

      // 更新分数和距离
      store.updateScore(Math.floor(speed * 0.1))
      store.updateDistance(speed * 0.05)

      // 更新跳跃
      if (isJumpingRef.current) {
        jumpVelocityRef.current -= 0.8
        playerYRef.current += jumpVelocityRef.current

        if (playerYRef.current <= 0) {
          playerYRef.current = 0
          isJumpingRef.current = false
          jumpVelocityRef.current = 0
        }
      }

      // 生成障碍物
      spawnTimerRef.current += deltaTime
      const spawnInterval = Math.max(800, 1500 - speed * 50)
      if (spawnTimerRef.current > spawnInterval) {
        const lane = Math.floor(Math.random() * 3)
        const types = ['block', 'spike', 'laser'] as const
        const type = types[Math.floor(Math.random() * types.length)]
        const colorKeys = Object.keys(COLORS) as (keyof typeof COLORS)[]
        const color = COLORS[colorKeys[Math.floor(Math.random() * colorKeys.length)]]

        const newObstacle = {
          id: obstacleIdRef.current++,
          x: lane * LANE_WIDTH + (LANE_WIDTH - 40) / 2,
          y: -50,
          width: type === 'laser' ? 10 : 40,
          height: type === 'spike' ? 30 : type === 'laser' ? 80 : 40,
          type,
          color,
        }
        obstaclesRef.current.push(newObstacle)
        spawnTimerRef.current = 0
      }

      // 更新障碍物位置
      obstaclesRef.current = obstaclesRef.current
        .map(obs => ({ ...obs, y: obs.y + speed }))
        .filter(obs => obs.y < CANVAS_HEIGHT + 100)

      // 碰撞检测
      const playerLane = store.playerLane
      const playerX = playerLane * LANE_WIDTH + LANE_WIDTH / 2
      const playerLeft = playerX - PLAYER_WIDTH / 2 + 5
      const playerRight = playerX + PLAYER_WIDTH / 2 - 5
      const playerTop = GROUND_Y - playerYRef.current - PLAYER_HEIGHT + 10
      const playerBottom = GROUND_Y - playerYRef.current - 5

      for (const obstacle of obstaclesRef.current) {
        if (
          playerLeft < obstacle.x + obstacle.width &&
          playerRight > obstacle.x &&
          playerTop < obstacle.y + obstacle.height &&
          playerBottom > obstacle.y
        ) {
          if (!store.hasShield) {
            store.loseLife()
            obstaclesRef.current = obstaclesRef.current.filter(o => o.id !== obstacle.id)
          }
          break
        }
      }

      // 更新网格偏移
      gridOffsetRef.current = (gridOffsetRef.current + speed * 0.5) % 50

      // 绘制背景
      ctx.fillStyle = '#0a0a0f'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // 绘制网格
      ctx.strokeStyle = 'rgba(0, 255, 245, 0.1)'
      ctx.lineWidth = 1
      for (let y = gridOffsetRef.current; y < CANVAS_HEIGHT; y += 50) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(CANVAS_WIDTH, y)
        ctx.stroke()
      }
      for (let x = 0; x < CANVAS_WIDTH; x += 50) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, CANVAS_HEIGHT)
        ctx.stroke()
      }

      // 跑道分隔线
      ctx.strokeStyle = 'rgba(255, 0, 255, 0.3)'
      ctx.lineWidth = 2
      ctx.setLineDash([20, 10])
      ctx.beginPath()
      ctx.moveTo(LANE_WIDTH, 0)
      ctx.lineTo(LANE_WIDTH, CANVAS_HEIGHT)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(LANE_WIDTH * 2, 0)
      ctx.lineTo(LANE_WIDTH * 2, CANVAS_HEIGHT)
      ctx.stroke()
      ctx.setLineDash([])

      // 地面线
      ctx.strokeStyle = COLORS.cyan
      ctx.lineWidth = 3
      ctx.shadowColor = COLORS.cyan
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.moveTo(0, GROUND_Y)
      ctx.lineTo(CANVAS_WIDTH, GROUND_Y)
      ctx.stroke()
      ctx.shadowBlur = 0

      // 绘制障碍物
      obstaclesRef.current.forEach(obstacle => {
        ctx.save()
        ctx.shadowColor = obstacle.color
        ctx.shadowBlur = 15

        if (obstacle.type === 'spike') {
          ctx.beginPath()
          ctx.moveTo(obstacle.x + obstacle.width / 2, obstacle.y)
          ctx.lineTo(obstacle.x, obstacle.y + obstacle.height)
          ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height)
          ctx.closePath()
          ctx.fillStyle = obstacle.color
          ctx.fill()
        } else if (obstacle.type === 'laser') {
          ctx.fillStyle = obstacle.color
          ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(obstacle.x + 3, obstacle.y, 4, obstacle.height)
        } else {
          ctx.fillStyle = obstacle.color
          ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = 2
          ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height)
        }
        ctx.restore()
      })

      // 绘制玩家
      ctx.save()
      const pX = playerLane * LANE_WIDTH + LANE_WIDTH / 2
      const pY = GROUND_Y - playerYRef.current - PLAYER_HEIGHT

      if (store.hasShield) {
        ctx.beginPath()
        ctx.arc(pX, pY + PLAYER_HEIGHT / 2, 35, 0, Math.PI * 2)
        ctx.strokeStyle = COLORS.cyan
        ctx.lineWidth = 2
        ctx.shadowColor = COLORS.cyan
        ctx.shadowBlur = 15
        ctx.stroke()
      }

      ctx.beginPath()
      ctx.moveTo(pX, pY)
      ctx.lineTo(pX - PLAYER_WIDTH / 2, pY + PLAYER_HEIGHT)
      ctx.lineTo(pX + PLAYER_WIDTH / 2, pY + PLAYER_HEIGHT)
      ctx.closePath()

      const gradient = ctx.createLinearGradient(pX, pY, pX, pY + PLAYER_HEIGHT)
      gradient.addColorStop(0, COLORS.cyan)
      gradient.addColorStop(1, COLORS.pink)
      ctx.fillStyle = gradient
      ctx.shadowColor = COLORS.cyan
      ctx.shadowBlur = 20
      ctx.fill()

      ctx.beginPath()
      ctx.arc(pX, pY + PLAYER_HEIGHT * 0.6, 8, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.shadowColor = '#ffffff'
      ctx.shadowBlur = 10
      ctx.fill()
      ctx.restore()

      // 绘制UI
      const currentStore = useGameStore.getState()
      ctx.save()
      ctx.font = 'bold 20px Orbitron'
      ctx.fillStyle = COLORS.cyan
      ctx.shadowColor = COLORS.cyan
      ctx.shadowBlur = 10
      ctx.fillText(`SCORE: ${currentStore.score}`, 10, 30)

      ctx.fillStyle = COLORS.pink
      ctx.shadowColor = COLORS.pink
      ctx.fillText(`${Math.floor(currentStore.distance)}m`, 10, 55)

      ctx.fillStyle = COLORS.yellow
      ctx.shadowColor = COLORS.yellow
      for (let i = 0; i < currentStore.lives; i++) {
        ctx.fillText('◆', CANVAS_WIDTH - 30 - i * 25, 30)
      }
      ctx.restore()

      animationRef.current = requestAnimationFrame(gameLoop)
    }

    // 初始化
    lastTimeRef.current = performance.now()
    playerYRef.current = 0
    isJumpingRef.current = false
    jumpVelocityRef.current = 0
    spawnTimerRef.current = 0
    gridOffsetRef.current = 0
    obstaclesRef.current = []

    animationRef.current = requestAnimationFrame(gameLoop)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [gameStore.gameStatus])

  // 处理跳跃
  const handleJump = () => {
    if (!isJumpingRef.current && gameStore.gameStatus === 'playing') {
      isJumpingRef.current = true
      jumpVelocityRef.current = 15
    }
  }

  // 处理移动
  const handleMove = (direction: 'left' | 'right') => {
    const store = useGameStore.getState()
    if (store.gameStatus !== 'playing') return
    if (direction === 'left' && store.playerLane > 0) {
      store.setPlayerLane(store.playerLane - 1)
    } else if (direction === 'right' && store.playerLane < 2) {
      store.setPlayerLane(store.playerLane + 1)
    }
  }

  // 键盘控制
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const store = useGameStore.getState()
      if (store.gameStatus !== 'playing') return

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
        case ' ':
          e.preventDefault()
          handleJump()
          break
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault()
          handleMove('left')
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault()
          handleMove('right')
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // 触摸控制
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let touchStartX = 0
    let touchStartY = 0

    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
    }

    const handleTouchEnd = (e: TouchEvent) => {
      const store = useGameStore.getState()
      if (store.gameStatus !== 'playing') return

      const touchEndX = e.changedTouches[0].clientX
      const touchEndY = e.changedTouches[0].clientY
      const deltaX = touchEndX - touchStartX
      const deltaY = touchEndY - touchStartY

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX > 30) handleMove('right')
        else if (deltaX < -30) handleMove('left')
      } else {
        if (deltaY < -30) handleJump()
        else if (Math.abs(deltaY) < 10 && Math.abs(deltaX) < 10) handleJump()
      }
    }

    container.addEventListener('touchstart', handleTouchStart, { passive: true })
    container.addEventListener('touchend', handleTouchEnd, { passive: true })

    return () => {
      container.removeEventListener('touchstart', handleTouchStart)
      container.removeEventListener('touchend', handleTouchEnd)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[400px] mx-auto touch-action-manipulation"
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-auto rounded-lg neon-border-cyan game-canvas"
      />
    </div>
  )
}

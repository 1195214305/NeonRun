import { useCallback, useEffect, useRef } from 'react'
import { useGameStore, Obstacle } from '../store/gameStore'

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

export function useGameEngine(canvasRef: React.RefObject<HTMLCanvasElement>) {
  const animationRef = useRef<number>()
  const lastTimeRef = useRef<number>(0)
  const obstacleIdRef = useRef<number>(0)
  const spawnTimerRef = useRef<number>(0)

  const {
    gameStatus,
    distance,
    speed,
    playerLane,
    isJumping,
    hasShield,
    obstacles,
    updateScore,
    updateDistance,
    updateObstacles,
    loseLife,
    increaseSpeed,
  } = useGameStore()

  const playerYRef = useRef(0)
  const jumpVelocityRef = useRef(0)
  const isJumpingRef = useRef(false)

  // 生成障碍物
  const spawnObstacle = useCallback(() => {
    const lane = Math.floor(Math.random() * 3)
    const types: Obstacle['type'][] = ['block', 'spike', 'laser']
    const type = types[Math.floor(Math.random() * types.length)]

    const colorKeys = Object.keys(COLORS) as (keyof typeof COLORS)[]
    const color = COLORS[colorKeys[Math.floor(Math.random() * colorKeys.length)]]

    const obstacle: Obstacle = {
      id: obstacleIdRef.current++,
      x: lane * LANE_WIDTH + LANE_WIDTH / 2 - 20,
      y: -50,
      width: type === 'laser' ? 10 : 40,
      height: type === 'spike' ? 30 : type === 'laser' ? 80 : 40,
      type,
      color,
    }

    return obstacle
  }, [])

  // 碰撞检测
  const checkCollision = useCallback((
    playerX: number,
    playerY: number,
    obstacle: Obstacle
  ) => {
    const playerLeft = playerX - PLAYER_WIDTH / 2
    const playerRight = playerX + PLAYER_WIDTH / 2
    const playerTop = GROUND_Y - playerY - PLAYER_HEIGHT
    const playerBottom = GROUND_Y - playerY

    const obstacleLeft = obstacle.x
    const obstacleRight = obstacle.x + obstacle.width
    const obstacleTop = obstacle.y
    const obstacleBottom = obstacle.y + obstacle.height

    return (
      playerLeft < obstacleRight &&
      playerRight > obstacleLeft &&
      playerTop < obstacleBottom &&
      playerBottom > obstacleTop
    )
  }, [])

  // 游戏主循环
  const gameLoop = useCallback((timestamp: number) => {
    if (gameStatus !== 'playing') return

    const deltaTime = timestamp - lastTimeRef.current
    lastTimeRef.current = timestamp

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 更新分数和距离
    updateScore(Math.floor(speed * 0.1))
    updateDistance(speed * 0.05)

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
    if (spawnTimerRef.current > 1500 - speed * 50) {
      const newObstacle = spawnObstacle()
      useGameStore.getState().addObstacle(newObstacle)
      spawnTimerRef.current = 0
    }

    // 更新障碍物位置
    const updatedObstacles = obstacles
      .map(obs => ({ ...obs, y: obs.y + speed }))
      .filter(obs => obs.y < CANVAS_HEIGHT + 100)

    updateObstacles(updatedObstacles)

    // 碰撞检测
    const playerX = playerLane * LANE_WIDTH + LANE_WIDTH / 2
    for (const obstacle of updatedObstacles) {
      if (checkCollision(playerX, playerYRef.current, obstacle)) {
        if (!hasShield) {
          loseLife()
          // 移除碰撞的障碍物
          updateObstacles(updatedObstacles.filter(o => o.id !== obstacle.id))
        }
        break
      }
    }

    // 增加速度
    if (Math.floor(distance) % 100 === 0 && distance > 0) {
      increaseSpeed()
    }

    animationRef.current = requestAnimationFrame(gameLoop)
  }, [
    gameStatus, speed, playerLane, isJumping, hasShield, obstacles,
    updateScore, updateDistance, updateObstacles, loseLife, increaseSpeed,
    spawnObstacle, checkCollision, canvasRef
  ])

  // 开始跳跃
  const startJump = useCallback(() => {
    if (!isJumpingRef.current && gameStatus === 'playing') {
      isJumpingRef.current = true
      jumpVelocityRef.current = 15
    }
  }, [gameStatus])

  // 启动游戏循环
  useEffect(() => {
    if (gameStatus === 'playing') {
      lastTimeRef.current = performance.now()
      animationRef.current = requestAnimationFrame(gameLoop)
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [gameStatus, gameLoop])

  return {
    startJump,
    playerY: playerYRef.current,
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    PLAYER_WIDTH,
    PLAYER_HEIGHT,
    LANE_WIDTH,
    GROUND_Y,
    COLORS,
  }
}

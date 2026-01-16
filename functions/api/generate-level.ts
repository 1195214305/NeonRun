interface Env {
  QWEN_API_KEY?: string
  NEON_RUN_KV: KVNamespace
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

interface ObstaclePattern {
  type: 'block' | 'spike' | 'laser'
  lane: number
  delay: number
}

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: '方法不允许' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  try {
    const body = await request.json() as { apiKey?: string; difficulty?: string }
    const apiKey = body.apiKey || env.QWEN_API_KEY
    const difficulty = body.difficulty || 'normal'

    // 尝试从缓存获取
    const cache = caches.default
    const cacheKey = new Request(`https://cache/neon-run-pattern-${difficulty}`)
    const cached = await cache.match(cacheKey)

    if (cached) {
      return new Response(cached.body, {
        headers: { ...corsHeaders, 'Content-Type': 'application/json', 'X-Cache': 'HIT' },
      })
    }

    // 如果没有API Key，返回预设模式
    if (!apiKey) {
      const defaultPatterns = generateDefaultPatterns(difficulty)
      return new Response(JSON.stringify({ patterns: defaultPatterns }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // 使用千问生成关卡模式
    const prompt = `你是一个游戏关卡设计师。请为一个跑酷游戏生成10个障碍物模式。
游戏有3条跑道(0,1,2)，障碍物类型有：block(方块)、spike(尖刺)、laser(激光)。
难度：${difficulty}
请返回JSON数组格式，每个元素包含：type(类型)、lane(跑道0-2)、delay(延迟毫秒100-2000)
只返回JSON数组，不要其他文字。`

    const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'qwen-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 500,
      }),
    })

    if (!response.ok) {
      const defaultPatterns = generateDefaultPatterns(difficulty)
      return new Response(JSON.stringify({ patterns: defaultPatterns }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const data = await response.json() as any
    const content = data.choices?.[0]?.message?.content || ''

    let patterns: ObstaclePattern[]
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/)
      patterns = jsonMatch ? JSON.parse(jsonMatch[0]) : generateDefaultPatterns(difficulty)
    } catch {
      patterns = generateDefaultPatterns(difficulty)
    }

    const result = JSON.stringify({ patterns })
    const cacheResponse = new Response(result, {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=300' },
    })
    await cache.put(cacheKey, cacheResponse)

    return new Response(result, {
      headers: { ...corsHeaders, 'Content-Type': 'application/json', 'X-Cache': 'MISS' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: '生成失败' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
}

function generateDefaultPatterns(difficulty: string): ObstaclePattern[] {
  const patterns: ObstaclePattern[] = []
  const types: ('block' | 'spike' | 'laser')[] = ['block', 'spike', 'laser']
  const baseDelay = difficulty === 'easy' ? 1500 : difficulty === 'hard' ? 800 : 1000

  for (let i = 0; i < 10; i++) {
    patterns.push({
      type: types[Math.floor(Math.random() * types.length)],
      lane: Math.floor(Math.random() * 3),
      delay: baseDelay + Math.floor(Math.random() * 500),
    })
  }

  return patterns
}

export default { onRequest }

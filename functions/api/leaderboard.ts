interface Env {
  NEON_RUN_KV: KVNamespace
}

interface LeaderboardEntry {
  name: string
  score: number
  distance: number
  timestamp: number
}

const LEADERBOARD_KEY = 'leaderboard'
const MAX_ENTRIES = 100

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export async function onRequest(context: { request: Request; env: Env }): Promise<Response> {
  const { request, env } = context

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    // 使用边缘缓存
    const cache = caches.default
    const cacheKey = new Request('https://cache/neon-run-leaderboard')

    if (request.method === 'GET') {
      // 尝试从缓存获取
      const cached = await cache.match(cacheKey)
      if (cached) {
        return new Response(cached.body, {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'X-Cache': 'HIT',
          },
        })
      }

      // 从KV获取排行榜
      const data = await env.NEON_RUN_KV?.get(LEADERBOARD_KEY, 'json') as LeaderboardEntry[] | null
      const entries = data || []

      const response = new Response(JSON.stringify({ entries }), {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'max-age=30',
        },
      })

      // 写入缓存
      await cache.put(cacheKey, response.clone())

      return new Response(JSON.stringify({ entries }), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'X-Cache': 'MISS',
        },
      })
    }

    if (request.method === 'POST') {
      const body = await request.json() as { name: string; score: number; distance: number }
      const { name, score, distance } = body

      if (!name || typeof score !== 'number') {
        return new Response(JSON.stringify({ error: '无效的数据' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      // 获取现有排行榜
      const data = await env.NEON_RUN_KV?.get(LEADERBOARD_KEY, 'json') as LeaderboardEntry[] | null
      const entries = data || []

      // 添加新记录
      const newEntry: LeaderboardEntry = {
        name: name.slice(0, 12),
        score,
        distance,
        timestamp: Date.now(),
      }

      entries.push(newEntry)

      // 排序并限制数量
      entries.sort((a, b) => b.score - a.score)
      const trimmedEntries = entries.slice(0, MAX_ENTRIES)

      // 保存到KV
      await env.NEON_RUN_KV?.put(LEADERBOARD_KEY, JSON.stringify(trimmedEntries))

      // 清除缓存
      await cache.delete(cacheKey)

      // 计算排名
      const rank = trimmedEntries.findIndex(e => e.timestamp === newEntry.timestamp) + 1

      return new Response(JSON.stringify({ success: true, rank }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: '方法不允许' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: '服务器错误' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
}

export default { onRequest }

import { useState } from 'react'
import { useGameStore } from '../store/gameStore'

export default function Settings() {
  const { settings, updateSettings, setGameStatus } = useGameStore()
  const [apiKey, setApiKey] = useState(settings.apiKey)
  const [testResult, setTestResult] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')

  const handleSaveApiKey = () => {
    updateSettings({ apiKey })
  }

  const handleTestApiKey = async () => {
    if (!apiKey.trim()) return

    setTestResult('testing')
    try {
      const response = await fetch('/api/test-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey }),
      })

      if (response.ok) {
        setTestResult('success')
        handleSaveApiKey()
      } else {
        setTestResult('error')
      }
    } catch {
      setTestResult('error')
    }
  }

  return (
    <div className="min-h-screen p-4 grid-bg">
      <div className="max-w-md mx-auto pt-8">
        {/* 标题 */}
        <h1 className="text-3xl font-cyber text-center mb-8 neon-text-yellow">
          设置
        </h1>

        {/* API Key 设置 */}
        <div className="glass rounded-xl p-6 mb-6 neon-border-cyan">
          <h2 className="text-lg font-cyber text-neon-cyan mb-4">千问 API 配置</h2>
          <p className="text-gray-400 text-sm font-mono mb-4">
            配置通义千问 API Key 可解锁 AI 生成关卡功能
          </p>

          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="输入你的 API Key"
            className="w-full bg-cyber-dark border border-neon-cyan/30 rounded-lg px-4 py-3 text-white font-mono focus:outline-none focus:border-neon-cyan mb-3"
          />

          <div className="flex gap-3">
            <button
              onClick={handleTestApiKey}
              disabled={!apiKey.trim() || testResult === 'testing'}
              className="flex-1 cyber-btn py-2 text-neon-cyan font-mono text-sm rounded-lg disabled:opacity-50"
            >
              {testResult === 'testing' ? '测试中...' : '测试连接'}
            </button>
            <button
              onClick={handleSaveApiKey}
              className="flex-1 cyber-btn py-2 text-neon-green font-mono text-sm rounded-lg"
            >
              保存
            </button>
          </div>

          {testResult === 'success' && (
            <p className="text-neon-green text-sm mt-3 font-mono">API 连接成功!</p>
          )}
          {testResult === 'error' && (
            <p className="text-red-500 text-sm mt-3 font-mono">API 连接失败，请检查 Key</p>
          )}
        </div>

        {/* 游戏设置 */}
        <div className="glass rounded-xl p-6 mb-6 neon-border-pink">
          <h2 className="text-lg font-cyber text-neon-pink mb-4">游戏设置</h2>

          {/* 难度选择 */}
          <div className="mb-4">
            <label className="text-gray-400 text-sm font-mono block mb-2">难度</label>
            <div className="flex gap-2">
              {(['easy', 'normal', 'hard'] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => updateSettings({ difficulty: diff })}
                  className={`flex-1 py-2 rounded-lg font-mono text-sm transition-all ${
                    settings.difficulty === diff
                      ? 'bg-neon-cyan/20 border border-neon-cyan text-neon-cyan'
                      : 'bg-cyber-dark border border-gray-700 text-gray-400'
                  }`}
                >
                  {diff === 'easy' ? '简单' : diff === 'normal' ? '普通' : '困难'}
                </button>
              ))}
            </div>
          </div>

          {/* 音效开关 */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400 font-mono">音效</span>
            <button
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className={`w-12 h-6 rounded-full transition-all ${
                settings.soundEnabled ? 'bg-neon-cyan' : 'bg-gray-700'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* 震动开关 */}
          <div className="flex items-center justify-between">
            <span className="text-gray-400 font-mono">震动反馈</span>
            <button
              onClick={() => updateSettings({ vibrationEnabled: !settings.vibrationEnabled })}
              className={`w-12 h-6 rounded-full transition-all ${
                settings.vibrationEnabled ? 'bg-neon-pink' : 'bg-gray-700'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  settings.vibrationEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 返回按钮 */}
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

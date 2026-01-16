# NeonRun - 霓虹跑酷

一款赛博朋克风格的无限跑酷游戏，在霓虹闪烁的数字世界中挑战你的反应极限！

## 本项目由[阿里云ESA](https://www.aliyun.com/product/esa)提供加速、计算和保护

![阿里云ESA](https://img.alicdn.com/imgextra/i3/O1CN01H1UU3i1Cti9lYtFrs_!!6000000000139-2-tps-7534-844.png)

## 项目预览

游戏采用赛博朋克霓虹美学设计，深色背景搭配青色、粉色、黄色霓虹灯效，营造沉浸式的未来感游戏体验。

### 核心玩法
- 三条跑道自由切换
- 躲避方块、尖刺、激光等障碍物
- 收集能量提升分数
- 挑战全球排行榜

### 操作方式
- **PC端**: 方向键←→移动，↑或空格跳跃
- **移动端**: 左右滑动移动，点击或上滑跳跃

## 创意卓越

### 视觉设计
- **霓虹赛博朋克风格**: 摒弃常见的蓝紫渐变，采用青色(#00fff5)、粉色(#ff00ff)、黄色(#ffff00)的霓虹配色
- **动态光效**: 霓虹发光、扫描线、网格背景等视觉特效
- **流畅动画**: 60fps游戏循环，丝滑的跳跃和移动体验

### 游戏创新
- **AI关卡生成**: 集成通义千问API，可生成动态关卡模式
- **自适应难度**: 随着游戏进行，速度逐渐提升
- **全球竞技**: 实时排行榜系统，与全球玩家一较高下

## 应用价值

### 即开即玩
- 无需下载安装，浏览器直接运行
- 完美适配PC和移动端
- 本地存储游戏进度和设置

### 休闲娱乐
- 简单易上手的操作
- 适合碎片化时间游玩
- 具有社交传播潜力（排行榜竞争）

### 可扩展性
- 支持自定义API Key
- 可配置游戏难度
- 模块化代码架构便于二次开发

## 技术探索

### How We Use Edge

本项目深度整合阿里云ESA边缘生态，充分发挥边缘计算的优势：

#### 1. 边缘函数 (Edge Functions)
```
functions/
├── api/
│   ├── leaderboard.ts    # 排行榜API
│   ├── test-ai.ts        # AI连接测试
│   └── generate-level.ts # AI关卡生成
```

- **排行榜服务**: 在边缘节点处理分数提交和查询，实现毫秒级响应
- **AI关卡生成**: 边缘函数调用千问API生成动态关卡，减少主服务器压力
- **API测试**: 边缘验证用户API Key有效性

#### 2. 边缘KV存储 (Edge KV)
- **全球排行榜**: 使用KV存储玩家分数，支持全球同步
- **关卡缓存**: 缓存AI生成的关卡模式，减少重复调用

#### 3. 边缘缓存 (Edge Cache)
- **排行榜缓存**: 30秒缓存策略，平衡实时性和性能
- **关卡模式缓存**: 5分钟缓存AI生成的关卡，降低API调用成本
- **静态资源**: 游戏资源通过CDN全球加速

#### 4. 边缘计算优势
- **低延迟**: 游戏数据在离用户最近的边缘节点处理
- **高可用**: 全球边缘节点分布，保证服务稳定性
- **弹性扩展**: 自动应对流量高峰，无需手动扩容

### 技术栈
- **前端**: React 18 + TypeScript + Tailwind CSS + Zustand
- **构建**: Vite 5
- **边缘**: ESA Pages + Edge Functions + Edge KV
- **AI**: 通义千问 API

## 项目结构

```
23_NeonRun_霓虹跑酷/
├── frontend/
│   ├── src/
│   │   ├── components/     # React组件
│   │   │   ├── GameCanvas.tsx
│   │   │   ├── MainMenu.tsx
│   │   │   ├── GameOver.tsx
│   │   │   ├── Settings.tsx
│   │   │   └── ...
│   │   ├── store/          # 状态管理
│   │   ├── hooks/          # 自定义Hooks
│   │   └── utils/          # 工具函数
│   ├── public/
│   └── package.json
├── functions/              # 边缘函数
│   └── api/
├── screenshots/
├── esa.jsonc              # ESA配置
└── README.md
```

## 本地开发

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 部署说明

1. 将代码推送到GitHub仓库
2. 在阿里云ESA控制台创建Pages项目
3. 关联GitHub仓库
4. 配置构建命令：
   - 安装命令: `cd frontend && npm install`
   - 构建命令: `cd frontend && npm run build`
   - 静态资源目录: `frontend/dist`
   - 函数文件路径: `functions`
5. 配置KV命名空间: `NEON_RUN_KV`
6. 部署完成！

## 千问API配置

游戏支持通义千问API实现AI关卡生成功能：

1. 访问[阿里云百炼平台](https://bailian.console.aliyun.com/)获取API Key
2. 在游戏设置页面输入API Key
3. 点击"测试连接"验证
4. 保存后即可体验AI生成关卡

## License

MIT License

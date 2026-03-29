# Minecraft 像素风个人主页

## 项目概述

Minecraft 像素风横版游戏式个人主页。3 个全屏场景（职业经历/兴趣爱好/家庭），通过 Phaser 游戏引擎实现角色控制、物理碰撞、交互元素，React 负责 HUD 层和弹层内容。

## 技术栈

- **Phaser 3** — 游戏引擎（主导层：场景渲染、角色控制、物理碰撞）
- **React 18** — HUD 层（头像、场景切换按钮、气泡弹层、加载页）
- **TypeScript** — 类型安全
- **Vite** — 构建工具
- **EventEmitter3** — Phaser ↔ React 事件总线通信

## 架构原则

- Phaser Canvas 为全屏底层，React DOM 绝对定位覆盖其上（`pointer-events: none`，子元素按需开启）
- 两层通过 `src/bridge/EventBus.ts` 单例通信，事件类型定义在 `src/bridge/events.ts`
- 场景状态各自独立管理，键盘切换保留状态，HUD 按钮切换重置状态
- 使用 Phaser Arcade Physics，不使用 Matter.js

## 目录结构

```
src/
├── game/           # Phaser 游戏核心
│   ├── scenes/     # BootScene, ScenePlain, SceneForest, SceneVillage
│   ├── entities/   # Player, InteractableBase, QuestionBlock, Staircase, NPC...
│   ├── systems/    # InputManager, CameraManager, SceneTransition, ParallaxSystem
│   └── data/       # SceneConfig, PlayerConfig
├── ui/             # React HUD 层
│   ├── components/ # HUD, Avatar, SceneNav, BubbleOverlay, LoadingScreen...
│   ├── hooks/      # useGameEvents, useBubblePosition
│   └── styles/
├── bridge/         # EventBus 单例 + 事件类型 + 坐标转换
├── types/          # 全局 TypeScript 类型
└── main.tsx        # 入口
```

素材位于 `public/assets/`，按用途分子目录（sprites, tilesets, backgrounds, interactables, decorations, hobbies）。

## 开发命令

```bash
npm install          # 安装依赖
npm run dev          # 启动开发服务器 (localhost:3000)
npm run build        # 构建生产版本 → dist/
npm run preview      # 预览生产构建
```

## 像素渲染规范

- 全局像素精度：16x16 或 32x32
- Phaser 配置：`pixelArt: true`, `roundPixels: true`
- CSS：`image-rendering: pixelated`
- 缩放模式：Nearest Neighbor（禁止双线性插值）
- 设计基准分辨率：1920x1080 (16:9)，仅 PC 端

## 关键约束

- 仅适配 PC 端 16:9 屏幕（Chrome 100+, Edge 100+, Firefox 100+）
- 不包含音效和背景音乐（后期添加）
- 兴趣爱好素材（`public/assets/hobbies/`）为占位预留
- 方向思考弹层（场景3）为框架预留
- 素材基础：Kenney pixel-platformer（`art/kenney_pixel-platformer/`）

## 文档

- PRD：`docs/PRD-个人主页.md`
- 技术设计：`docs/技术设计文档-个人主页.md`
- 设计大纲：`docs/resources/个人主页设计大纲.md`
- 美术素材规格：`docs/resources/meishu/`

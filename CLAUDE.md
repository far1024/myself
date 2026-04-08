# Minecraft 像素风个人主页

## 项目概述

Minecraft 像素风横版游戏式个人主页。2 个全屏场景（职业经历/兴趣爱好+家庭），通过 Phaser 游戏引擎实现角色控制、物理碰撞、交互元素，React 负责 HUD 层。

## 技术栈

- **Phaser 3** — 游戏引擎（主导层：场景渲染、角色控制、物理碰撞、气泡渲染）
- **React 18** — HUD 层（头像、场景切换按钮、加载页）
- **TypeScript** — 类型安全
- **Vite** — 构建工具
- **EventEmitter3** — Phaser ↔ React 事件总线通信

## 架构原则

- Phaser Canvas 为全屏底层，React DOM 绝对定位覆盖其上（`pointer-events: none`，子元素按需开启）
- 两层通过 `src/bridge/EventBus.ts` 单例通信，事件类型定义在 `src/bridge/events.ts`
- **气泡/弹层在 Phaser 内渲染**（PhaserBubble/PhaserFanImages），不使用 React DOM——因为 Canvas 内容和 DOM 无法交错叠放，玩家需要显示在气泡上层
- 场景状态各自独立管理，键盘切换保留状态，HUD 按钮切换重置状态
- 使用 Phaser Arcade Physics，不使用 Matter.js
- 相机状态需每帧同步到 React 层：在 scene update() 中调用 `updateCameraState(cam.scrollX, cam.scrollY, cam.zoom)`

## 场景结构（2 个场景）

- **ScenePlain**（场景1 - 职业经历）：路牌换装 → 工地 → 问号方块 → 阶梯
- **SceneVillage**（场景2 - 兴趣+家庭）：宝箱（音乐/游戏/性格） → 村庄房屋 → NPC
- SceneForest 已删除，内容合并到 SceneVillage

## 目录结构

```
src/
├── game/           # Phaser 游戏核心
│   ├── scenes/     # BootScene, ScenePlain, SceneVillage
│   ├── entities/   # Player, PhaserBubble, PhaserFanImages, NPC, QuestionBlock...
│   ├── systems/    # InputManager, CameraManager, SceneTransition, ParallaxSystem
│   └── data/       # SceneConfig, PlayerConfig
├── ui/             # React HUD 层
│   ├── components/ # HUD, Avatar, SceneNav, LoadingScreen...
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
npm run test         # 运行测试 (92 个)
```

## 像素渲染规范

- Kenney pixel-platformer 原始 tile 18×18px，游戏中 2x 缩放至 36×36px
- Phaser 配置：`pixelArt: true`, `roundPixels: true`
- CSS：`image-rendering: pixelated`
- 缩放模式：Nearest Neighbor（禁止双线性插值）
- 设计基准分辨率：1920x1080 (16:9)，仅 PC 端
- 所有场景元素使用 `setScale(2)` 统一缩放

## 关键配置位置

- **玩家移动/跳跃速度**：`src/game/data/PlayerConfig.ts`（walkSpeed, jumpVelocity 等）
- **场景元素位置**：`src/game/data/SceneConfig.ts`（每个元素的 x, y 坐标）
- **气泡位置**：`src/game/scenes/ScenePlain.ts` 中搜索 `createBubble`（4 处调用的 bx, by）
- **Spritesheet 帧尺寸**：`src/game/scenes/BootScene.ts`（frameWidth: 94, frameHeight: 96）

## 部署

- **服务器**：192.168.49.55（VirtualBox Ubuntu 虚拟机），用户 hong
- **SSH**：`ssh hong@192.168.49.55`（端口 22，密钥认证）
- **Web 服务器**：nginx，站点配置在 `/etc/nginx/sites-enabled/pixel-homepage`
- **部署方式**：本地 `npm run build` → scp dist/ → nginx 静态服务
- **注意**：服务器 80 端口可能被其他应用占用，需先禁用：`sudo rm /etc/nginx/sites-enabled/data-extraction && sudo systemctl reload nginx`

## 关键约束

- 仅适配 PC 端 16:9 屏幕（Chrome 100+, Edge 100+, Firefox 100+）
- 不包含音效和背景音乐（后期添加）
- 素材基础：Kenney pixel-platformer（`art/kenney_pixel-platformer/`）

## 开发踩坑记录

### 1. Canvas 与 DOM 图层无法交错
**问题**：气泡用 React DOM 渲染时，玩家（Canvas 内）始终在气泡下方，z-index 无法解决。
**结论**：Canvas 内容和 DOM 元素无法交错叠放，需要在同一渲染系统中才能控制叠放顺序。
**方案**：气泡改用 Phaser 内部渲染（PhaserBubble），通过 depth 控制层级：玩家 depth=200 > 气泡 depth=50 > 场景元素 depth=0。

### 2. 气泡世界坐标需要相机同步
**问题**：`useBubblePosition` 依赖 `_cameraScrollX/Y` 做坐标转换，但这些值始终为 0，气泡不随相机移动。
**原因**：`updateCameraState()` 从未被调用。
**方案**：每个场景的 `update()` 中必须调用 `updateCameraState(cam.scrollX, cam.scrollY, cam.zoom)`。

### 3. Worktree 目录导致 dev server 路径错误
**问题**：Claude Code 的 shell cwd 会被自动重置到 worktree 目录（`.claude/worktrees/xxx`），preview_start 从 worktree 启动 vite，但代码在主目录，导致页面空白或启动失败。
**方案**：不依赖 preview_start，直接用 `cd D:/project/myself && npx vite --port 3000` 从主目录启动。命令中必须用绝对路径 cd。

### 4. 端口占用
**问题**：vite dev server 启动时端口 3000 可能被未关闭的进程占用，自动跳到 3001、3002。
**方案**：启动前检查并释放端口，或接受 vite 自动分配的端口号。

### 5. AI 生图 spritesheet 处理要点
- 每帧独立处理：split → 每帧单独 flood_fill 去背景 → 独立 content_bbox 裁切
- 帧间留 2px 间距避免边缘污染：`crop((i*fw+2, 0, (i+1)*fw-2, h))`
- 底部对齐：所有帧按最大内容高度等比缩放后底部对齐
- 统一帧宽：所有造型 pad 到相同帧宽（当前 94px），保证动画切换不变形
- 白色主体素材降低 flood_fill 容差（tolerance=15），碰到轮廓线停止

### 6. Kenney Tile 填充规则
- **地面**：tile_0002（草地）+ tile_0004/0005/0024/0025 按 TL/TR/BL/BR 2×2 pattern 实心填充
- **阶梯**：梯面用 tile_0060/0061，下方用相同 dirt pattern 填充
- **缩放**：原始 18×18 tile 用 `Image.NEAREST` 2x 缩放到 36×36

### 7. 物理碰撞同步
**问题**：Player 的 velocityX/Y 不会自动同步到 Phaser physics body。
**方案**：每个场景 `update()` 中手动同步：`body.setVelocityX(player.velocityX)` + `player.setOnGround(body.blocked.down)`。

### 8. 服务器部署注意事项
- SSH 密码认证在非交互模式下不可用（无 sshpass/expect），需要配置密钥认证
- 密钥传输：生成 `~/.ssh/id_rsa.pub` → 通过文件传输（非命令行粘贴）到服务器 → `cat id_rsa.pub >> ~/.ssh/authorized_keys`
- nginx 多站点冲突：`/etc/nginx/sites-enabled/` 下多个配置同时监听 80 端口时需禁用非目标站点

## 文档

- PRD：`docs/PRD-个人主页.md`
- 技术设计：`docs/技术设计文档-个人主页.md`
- 设计大纲：`docs/resources/个人主页设计大纲.md`
- 美术素材规格：`docs/resources/meishu/`

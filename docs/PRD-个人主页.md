# PRD：Minecraft 像素风个人主页

> **版本：** v1.0
> **日期：** 2026-03-27
> **状态：** 草稿

---

## Changelog

**v1.0** (2026-03-27)
- 初始 PRD，基于设计大纲和多轮沟通确认

---

## 1. Executive Summary

**问题陈述：** 传统个人主页以静态展示为主，缺乏沉浸感和趣味性，难以让访问者真正了解页面主人的职业历程、性格特征和生活面貌。

**解决方案：** 构建一个 Minecraft 像素风横版游戏式个人主页，通过 3 个可交互的游戏关卡场景（职业经历、兴趣爱好、家庭情况），让访问者在"玩游戏"的过程中了解页面主人。

**成功指标：**
- 页面首屏加载完成时间 < 5s（含资源预加载）
- 游戏帧率稳定在 60fps（PC 端 Chrome/Edge/Firefox）
- 3 个场景的所有可交互元素均可正常触发且无卡顿
- 场景切换动画流畅，切换耗时 < 800ms
- 所有已交互状态在场景切换后正确保留

---

## 2. Context & Background

### 为什么做这个项目？

这是一个纯粹的自我表达项目。页面主人希望用一种独特、有创意的方式展示自己的职业经历、兴趣爱好和家庭生活，而不是传统的简历式个人页面。

### 战略对齐

- 个人技术能力展示（Phaser 游戏开发 + React 前端工程）
- 个人品牌建设的创意载体
- 像素风游戏的个人兴趣表达

### 不做会怎样？

没有影响。这是一个自驱动的创意项目，没有商业压力或外部截止日期。

---

## 3. Goals & Success Metrics

### 产品目标

| 目标 | 指标 | 目标值 |
|------|------|--------|
| 流畅的游戏体验 | 帧率 (FPS) | 稳定 60fps，最低不低于 45fps |
| 快速加载 | 首屏可交互时间 | < 5s（4G 网络） |
| 完整的内容呈现 | 可交互元素完成率 | 100% 可交互元素可正常触发 |
| 视觉一致性 | 像素精度 | 全局统一 16x16/32x32，无模糊/抗锯齿 |
| 稳定运行 | 崩溃率 | 30 分钟连续操作无崩溃 |

### 用户目标

| 目标 | 描述 |
|------|------|
| 沉浸感 | 访问者感受到像素游戏的氛围，而非"在看网页" |
| 可探索性 | 通过键盘/鼠标自由探索每个场景中的内容 |
| 信息获取 | 通过交互了解页面主人的职业、爱好和家庭 |

---

## 4. Target Users & Personas

### 主要用户：页面主人自己

这是一个自我表达项目，页面主人既是创作者也是主要"用户"。核心诉求是将自己的人生经历以有趣的游戏形式呈现。

### 次要用户：PC 端访问者

- 使用 PC 端浏览器（Chrome、Edge、Firefox）
- 屏幕比例 16:9
- 有键盘和鼠标
- 可能对像素风格/游戏有一定认知

**不考虑的用户：**
- 移动端用户
- 非 16:9 屏幕比例用户
- 无键盘设备用户

---

## 5. User Stories & Use Cases

### Epic 1：页面加载与初始化

#### US-1.1：像素风加载体验

```
As a 访问者,
I want to 看到一个像素风格的加载进度条,
So that 我知道页面正在加载，且加载体验与页面风格一致。
```

**Acceptance Criteria:**

```gherkin
Scenario: 正常加载
  Given 访问者打开页面 URL
  When 页面开始加载资源
  Then 显示像素风格的加载进度条
  And 进度条反映真实的资源加载进度（非模拟动画）
  And 进度条样式为 Minecraft 风格（方块填充）

Scenario: 加载完成
  Given 所有必要资源加载完毕
  When 加载进度达到 100%
  Then 加载页面淡出
  And 自动进入场景1（平原）
  And 角色出现在场景1 左侧约 20% 位置

Scenario: 加载失败
  Given 某个关键资源加载失败
  When 加载超时（> 30s）
  Then 显示像素风格的错误提示
  And 提供"重新加载"按钮
```

**MoSCoW：** Must Have

---

### Epic 2：角色控制系统

#### US-2.1：键盘移动控制

```
As a 访问者,
I want to 用键盘控制角色左右移动,
So that 我可以探索场景中的内容。
```

**Acceptance Criteria:**

```gherkin
Scenario: 按下移动键
  Given 角色处于待机状态
  When 按下 A 键或 ← 键
  Then 角色面朝左方
  And 播放移动动画
  And 角色以 200px/s 的速度向左移动

Scenario: 按下右移键
  Given 角色处于待机状态
  When 按下 D 键或 → 键
  Then 角色面朝右方
  And 播放移动动画
  And 角色以 200px/s 的速度向右移动

Scenario: 释放移动键
  Given 角色正在移动
  When 释放移动键
  Then 角色停止移动
  And 切换回待机动画

Scenario: 场景边界
  Given 角色到达场景横向边界
  When 继续按同方向移动键
  Then 角色停止在边界位置（不超出场景范围）
  And 移动动画继续播放

Scenario: 移动中切换方向
  Given 角色正在向右移动
  When 按下 A 键或 ← 键
  Then 角色立即面朝左方
  And 开始向左移动
```

**MoSCoW：** Must Have

---

#### US-2.2：跳跃控制

```
As a 访问者,
I want to 让角色跳跃,
So that 我可以与需要跳跃才能触发的元素交互（如问号方块、阶梯）。
```

**Acceptance Criteria:**

```gherkin
Scenario: 地面跳跃
  Given 角色站在地面上
  When 按下空格键或鼠标右键
  Then 角色播放跳跃动画
  And 角色向上跳起（跳跃高度约为角色身高的 2.5 倍）
  And 受重力影响自然下落回地面

Scenario: 移动中跳跃
  Given 角色正在向右移动
  When 按下空格键
  Then 角色保持水平速度向上跳起
  And 跳跃轨迹为抛物线

Scenario: 空中不可二次跳跃
  Given 角色正在空中（跳跃中）
  When 再次按下空格键
  Then 无反应（不支持二段跳）

Scenario: 着陆
  Given 角色从跳跃中下落
  When 角色接触地面或平台
  Then 角色恢复站立状态
  And 可以再次跳跃
```

**MoSCoW：** Must Have

---

#### US-2.3：鼠标点击交互（事件元素）

```
As a 访问者,
I want to 点击场景中的可交互元素,
So that 角色自动移动到该元素并触发事件。
```

**Acceptance Criteria:**

```gherkin
Scenario: 点击事件触发元素
  Given 场景中存在一个事件触发元素（如未建成的房子）
  When 我点击该元素
  Then 角色播放加速动画
  And 角色切换为跑动动画向元素位置移动
  And 角色到达元素附近时播放刹车动画
  And 触发该元素的事件

Scenario: 点击动效元素
  Given 场景中存在一个动效元素（如云、太阳、树）
  When 我点击该元素
  Then 该元素播放轻微抖动动效
  And 角色不移动（保持当前位置和状态）

Scenario: 角色到达前再次点击其他元素
  Given 角色正在自动移动到元素 A
  When 我点击元素 B
  Then 角色中断对元素 A 的移动
  And 角色转向并开始向元素 B 移动

Scenario: 点击空白区域
  Given 场景中存在可交互和不可交互区域
  When 我点击空白区域（无元素）
  Then 无反应
```

**动作序列状态机：**

```
待机 → [点击事件元素] → 加速(3帧) → 跑动 → [到达目标附近] → 刹车(3帧) → 交互动作 → 待机
```

**MoSCoW：** Must Have

---

#### US-2.4：鼠标拖拽场景画布

```
As a 访问者,
I want to 通过鼠标拖拽来左右移动场景画布,
So that 我可以快速浏览场景全貌。
```

**Acceptance Criteria:**

```gherkin
Scenario: 拖拽移动画布
  Given 鼠标在游戏画布上
  When 我按住鼠标左键并左右拖动
  Then 场景画布随鼠标移动方向平移
  And 移动速度与鼠标拖动距离成正比

Scenario: 角色出画
  Given 画布已被拖拽到角色不在可视范围内
  When 松开鼠标
  Then 画布停留在当前位置
  And 角色仍在原位（只是不在屏幕内）

Scenario: 释放拖拽
  Given 正在拖拽画布
  When 松开鼠标
  Then 画布停止移动（无惯性滑动）

Scenario: 画布边界
  Given 画布已到达场景横向边界
  When 继续向同方向拖拽
  Then 画布不再移动（不超出场景范围）
```

**MoSCoW：** Must Have

---

### Epic 3：场景切换系统

#### US-3.1：键盘场景切换

```
As a 访问者,
I want to 用键盘上下键切换场景,
So that 我可以在三个场景之间自由浏览。
```

**Acceptance Criteria:**

```gherkin
Scenario: 向上切换场景
  Given 当前在场景2
  When 按下 W 键或 ↑ 键
  Then 角色播放举臂冲刺动画并向上飞出画面
  And 画面过渡到场景1
  And 角色从场景1底部进入
  And 角色横向位置与切出时一致

Scenario: 向下切换场景
  Given 当前在场景1
  When 按下 S 键或 ↓ 键
  Then 角色播放下蹲→跳下动画并向下飞出画面
  And 画面过渡到场景2
  And 角色从场景2顶部进入
  And 角色横向位置与切出时一致

Scenario: 边界场景切换
  Given 当前在场景1（最顶部场景）
  When 按下 W 键或 ↑ 键
  Then 无反应（不能再往上）

Scenario: 边界场景切换（底部）
  Given 当前在场景3（最底部场景）
  When 按下 S 键或 ↓ 键
  Then 无反应（不能再往下）

Scenario: 交互状态保留
  Given 在场景1中已触发了"盖房子"交互
  When 切换到场景2再切换回场景1
  Then 场景1中"盖房子"的交互结果仍然保留（房子已建成状态）

Scenario: 切换动画时长
  Given 触发场景切换
  When 切换动画播放
  Then 整个切换过程（切出动画 + 过渡 + 切入动画）< 800ms
```

**场景顺序：** 场景1（上）↔ 场景2（中）↔ 场景3（下）

**MoSCoW：** Must Have

---

#### US-3.2：HUD 场景快速切换按钮

```
As a 访问者,
I want to 点击右上角的场景按钮直接跳转到指定场景,
So that 我可以快速到达想看的内容。
```

**Acceptance Criteria:**

```gherkin
Scenario: 点击场景按钮
  Given 当前在场景1
  And 右上角显示 [1] [2] [3] 三个按钮
  When 我点击按钮 [3]
  Then 当前场景淡出
  And 场景3淡入
  And 目标场景被初始化（角色回到初始位置，交互状态重置）

Scenario: 当前场景按钮状态
  Given 当前在场景2
  When 查看右上角按钮
  Then 按钮 [2] 显示为高亮/选中状态
  And 按钮 [1] [3] 显示为普通状态

Scenario: 初始化行为
  Given 通过快速切换按钮跳转到场景
  When 场景加载完成
  Then 角色出现在该场景的默认初始位置
  And 所有交互元素恢复为未交互状态
```

**注意：** 快速切换按钮会初始化目标场景，与键盘切换（保留状态）行为不同。

**MoSCoW：** Must Have

---

### Epic 4：场景1 — 职业经历（平原，晴天早晨）

#### US-4.1：场景1 视觉呈现

```
As a 访问者,
I want to 看到一个 Minecraft 风格的平原场景,
So that 我能感受到游戏的氛围。
```

**Acceptance Criteria:**

```gherkin
Scenario: 场景视觉层级
  Given 场景1已加载
  When 查看画面
  Then 上部 60% 为蓝天白云，太阳在左上方
  And 左侧云朵被朝霞染成暖色调
  And 白云分布松散自然
  And 中部 40% 为职业经历内容区域（与上部有重叠）
  And 下部 20% 为绿色草地平台

Scenario: 视差滚动
  Given 角色在场景中移动
  When 画面跟随角色横向滚动
  Then 天空层移动最慢（约角色移动速度的 10%）
  And 中景层移动中速（约角色移动速度的 50%）
  And 地面层与角色同步移动

Scenario: 装饰元素动效
  Given 场景中有云、太阳、树等装饰元素
  When 点击任一装饰元素
  Then 该元素播放轻微抖动动效（持续 0.3s）
  And 动效结束后恢复原位
```

**MoSCoW：** Must Have

---

#### US-4.2：第一段 — 国企房地产（盖房子）

```
As a 访问者,
I want to 与未建成的房子交互,
So that 我能了解页面主人的第一段职业经历。
```

**Acceptance Criteria:**

```gherkin
Scenario: 触发盖房子交互
  Given 角色靠近或点击未建成的房子
  When 交互触发
  Then 角色形象切换为"安全帽 + 铁锹"
  And 角色播放挥动铁锹敲击动画
  And 敲击落点散出碎石粒子效果（3-5 个像素碎石）

Scenario: 形象切换
  Given 角色当前为默认形象
  When 与房子元素交互
  Then 角色精灵图切换为"安全帽 + 铁锹"版本
  And 切换无过渡动画（直接替换）

Scenario: 离开交互区域
  Given 角色已触发盖房子交互并完成
  When 角色移动离开房子区域
  Then 房子保持已交互后的状态（已建成/部分建成）
  And 角色形象保持"安全帽 + 铁锹"直到与下一段事件元素交互
```

**元素位置：** 场景横向约 15%-30% 区域

**MoSCoW：** Must Have

---

#### US-4.3：第二段 — 产品经理探索（迷宫）

```
As a 访问者,
I want to 沿迷宫路径探索问号道具,
So that 我能了解页面主人探索不同行业的经历。
```

**Acceptance Criteria:**

```gherkin
Scenario: 迷宫路径
  Given 场景中有一个视觉化迷宫
  When 角色进入迷宫区域
  Then 角色沿固定路径行走（不可自由选择路线）
  And 路径上有 4 个问号道具

Scenario: 触碰/点击问号道具
  Given 角色行进到问号道具位置
  When 角色触碰道具或玩家点击道具
  Then 角色形象切换为"白色T恤大学生"（首次触发时切换）
  And 问号道具消失
  And 道具上方弹出气泡

Scenario: 气泡内容 — 约会社交
  Given 第 1 个问号道具被触发
  When 气泡弹出
  Then 气泡中显示约会社交的像素风图形化图标（如爱心、聊天气泡等）

Scenario: 气泡内容 — 生活服务
  Given 第 2 个问号道具被触发
  When 气泡弹出
  Then 气泡中显示生活服务的像素风图形化图标（如外卖、家政等）

Scenario: 气泡内容 — 电商
  Given 第 3 个问号道具被触发
  When 气泡弹出
  Then 气泡中显示电商的像素风图形化图标（如购物车、商品箱等）

Scenario: 气泡内容 — 智慧社区
  Given 第 4 个问号道具被触发
  When 气泡弹出
  Then 气泡中显示智慧社区的像素风图形化图标（如智能门禁、社区地图等）

Scenario: 气泡消失
  Given 气泡已弹出
  When 角色离开道具区域或一定时间后（5s）
  Then 气泡淡出消失
```

**元素位置：** 场景横向约 35%-60% 区域

**MoSCoW：** Must Have

---

#### US-4.4：第三段 — e签宝阶梯

```
As a 访问者,
I want to 跳上阶梯的不同台阶,
So that 我能了解页面主人在电子签名行业的成长历程。
```

**Acceptance Criteria:**

```gherkin
Scenario: 进入阶梯区域
  Given 角色移动到阶梯区域
  When 与阶梯区域的事件元素交互
  Then 角色形象切换为"西装成年人"

Scenario: 左侧阶梯 — 第 1 级
  Given 角色在左侧阶梯区域
  When 角色跳上第 1 级台阶
  Then 弹出气泡，内容："2020  天印5.3  1400万"

Scenario: 左侧阶梯 — 第 4 级
  Given 角色在左侧阶梯区域
  When 角色跳上第 4 级台阶
  Then 弹出气泡，内容："2022  天印5.3→天印6.  3700万"
  And "天印5.3"字样的字号 > "天印6.0"字样的字号

Scenario: 左侧阶梯 — 第 10 级
  Given 角色在左侧阶梯区域
  When 角色跳上第 10 级台阶
  Then 弹出气泡，内容："2025  天印6.0  8900万"

Scenario: 左侧阶梯 — 其他台阶
  Given 角色在左侧阶梯区域
  When 角色跳上第 2/3/5/6/7/8/9 级台阶
  Then 角色正常站立在台阶上，无气泡弹出

Scenario: 右侧阶梯 — 第 1 级
  Given 角色从左侧阶梯顶部移动到右侧阶梯
  When 角色跳上右侧第 1 级台阶
  Then 台阶平坦，角色可以稳定站立
  And 弹出气泡，内容："2026  大数据  新故事"

Scenario: 右侧阶梯 — 第 2-10 级（崎岖台面）
  Given 角色在右侧阶梯
  When 角色跳上第 2-10 级中的任一台阶
  Then 角色落在崎岖台面上
  And 角色被弹起
  And 角色落回右侧第 1 级台阶

Scenario: 气泡消失
  Given 阶梯气泡已弹出
  When 角色跳离当前台阶或 5s 后
  Then 气泡淡出消失
```

**阶梯物理规格：**
- 左侧阶梯：10 级，每级高度约 40px，宽度约 60px，均为平坦台面
- 右侧阶梯：10 级，同尺寸，第 1 级平坦，第 2-10 级台面设置弹力属性（bounciness: 1.2）

**元素位置：** 场景横向约 65%-95% 区域

**MoSCoW：** Must Have

---

### Epic 5：场景2 — 兴趣爱好（橡木森林，晴天中午）

#### US-5.1：场景2 视觉呈现

```
As a 访问者,
I want to 看到一个橡木森林场景,
So that 我能感受到轻松愉快的探索氛围。
```

**Acceptance Criteria:**

```gherkin
Scenario: 场景视觉层级
  Given 场景2已加载
  When 查看画面
  Then 上部 60% 为蓝天白云，太阳在中上方
  And 无朝霞/晚霞效果（正午阳光）
  And 中部有从左到右间隔排列的浮空问号方块
  And 下部 20% 为绿色草地
  And 背景有橡木森林（高度约占画面 10%）
```

**MoSCoW：** Must Have

---

#### US-5.2：问号方块交互

```
As a 访问者,
I want to 跳起顶到浮空的问号方块,
So that 我能了解页面主人的兴趣爱好。
```

**Acceptance Criteria:**

```gherkin
Scenario: 顶方块
  Given 场景中有浮空的问号方块
  When 角色跳起头部触碰到方块底部
  Then 方块弹起动画（向上微移后回弹）
  And 方块上的问号图案消失
  And 方块上方弹出气泡
  And 方块变为已激活状态（不可再次触发）

Scenario: 未触碰方块
  Given 角色跳起但未触碰到方块
  When 角色头部未接触方块底部碰撞体
  Then 方块无反应

Scenario: 已激活方块
  Given 方块已被顶过
  When 角色再次跳起触碰该方块
  Then 方块无反应（已激活）
```

**方块高度：** 方块底部距地面高度 = 角色跳跃最高点 - 角色身高的 20%（确保可以够到但需要精确跳跃）

**MoSCoW：** Must Have

---

#### US-5.3：兴趣气泡内容 — 音乐

```
As a 访问者,
I want to 在音乐气泡中浏览和试听音乐,
So that 我能了解页面主人的音乐品味。
```

**Acceptance Criteria:**

```gherkin
Scenario: 气泡弹出
  Given 顶到第 1 个问号方块
  When 气泡弹出
  Then 气泡中显示 3 张图片，以交叠方式排列（扑克牌扇形效果）

Scenario: Hover 图片
  Given 气泡中有 3 张交叠图片
  When 鼠标 hover 到某张图片上
  Then 该图片移到图层最顶部
  And 播放跳动动效（scale 从 1.0 → 1.05 → 1.0，持续 0.3s）

Scenario: 点击图片播放音频
  Given 鼠标 hover 在某张图片上
  When 点击该图片
  Then 播放该图片对应的指定音频
  And 图片显示"正在播放"的视觉反馈（如边框闪烁）

Scenario: 切换播放
  Given 音频 A 正在播放
  When 点击另一张图片
  Then 音频 A 停止
  And 开始播放音频 B

Scenario: 气泡关闭
  Given 音乐气泡已弹出
  When 角色移动离开方块区域或点击气泡外区域
  Then 停止正在播放的音频
  And 气泡淡出消失
```

**素材路径：** `assets/hobbies/music/`（图片和音频，后续准备）

**MoSCoW：** Must Have（交互框架），Should Have（实际素材填充）

---

#### US-5.4：兴趣气泡内容 — 游戏

```
As a 访问者,
I want to 在游戏气泡中浏览游戏相关内容,
So that 我能了解页面主人的游戏爱好。
```

**Acceptance Criteria:**

与 US-5.3（音乐）完全一致的交互模式：3 张图片交叠，hover 置顶 + 跳动，点击播放音频。

**素材路径：** `assets/hobbies/games/`（图片和音频，后续准备）

**MoSCoW：** Must Have（交互框架），Should Have（实际素材填充）

---

#### US-5.5：兴趣气泡内容 — 做饭

```
As a 访问者,
I want to 在做饭气泡中浏览美食图片,
So that 我能了解页面主人的烹饪爱好。
```

**Acceptance Criteria:**

与 US-5.3 类似的交互模式：3 张图片交叠，hover 置顶 + 跳动。**无音频播放功能**（与音乐/游戏不同）。

**素材路径：** `assets/hobbies/cooking/`（仅图片，后续准备）

**MoSCoW：** Must Have（交互框架），Should Have（实际素材填充）

---

#### US-5.6：兴趣气泡内容 — 性格

```
As a 访问者,
I want to 看到页面主人的性格标签,
So that 我能了解页面主人的性格特征。
```

**Acceptance Criteria:**

```gherkin
Scenario: 气泡内容
  Given 顶到第 4 个问号方块
  When 气泡弹出
  Then 气泡中显示 3 个像素风格字样：INFJ、天蝎座、军师
  And 3 个字样以交叠方式排列

Scenario: Hover 字样
  Given 气泡中有 3 个交叠字样
  When 鼠标 hover 到某个字样上
  Then 该字样移到图层最顶部
  And 无跳动动效（仅置顶）
```

**MoSCoW：** Must Have

---

### Epic 6：场景3 — 家庭（村庄，黄昏）

#### US-6.1：场景3 视觉呈现

```
As a 访问者,
I want to 看到一个温馨的黄昏村庄场景,
So that 我能感受到家庭的温暖氛围。
```

**Acceptance Criteria:**

```gherkin
Scenario: 场景视觉层级
  Given 场景3已加载
  When 查看画面
  Then 上部 60% 为蓝天白云，太阳在右上方
  And 右侧云朵被晚霞染成暖色调（橙红色渐变）
  And 中部有 4 幢并排的小房子
  And 每幢房子都有烟囱持续冒烟（烟雾粒子效果）
  And 房子与地面相接
  And 下部 20% 为绿色草地

Scenario: 房屋差异
  Given 4 幢房子并排
  When 查看每幢房子
  Then 4 幢房子风格相似但各有差异（屋顶颜色、窗户样式、大小略有不同）
  And 第 3 幢房子门口趴着一只白猫
  And 第 3 幢房子门口站着一个女人，手里牵着小男孩
```

**MoSCoW：** Must Have

---

#### US-6.2：牵手交互

```
As a 访问者,
I want to 看到角色与女人牵手,
So that 我能感受到家庭的温馨。
```

**Acceptance Criteria:**

```gherkin
Scenario: 靠近女人触发牵手
  Given 角色移动到第 3 幢房子门口
  When 角色与女人的碰撞体重叠
  Then 角色自动播放牵手动画
  And 角色和女人进入牵手状态（手部连接）

Scenario: 牵手后移动
  Given 角色与女人已牵手
  When 按移动键
  Then 角色正常移动
  And 牵手状态解除
```

**MoSCoW：** Must Have

---

#### US-6.3：主角问号气泡（方向思考预留）

```
As a 访问者,
I want to 点击主角看到问号气泡,
So that 我能触发更深层的内容。
```

**Acceptance Criteria:**

```gherkin
Scenario: 点击主角
  Given 角色在场景3中
  When 点击主角
  Then 角色头顶弹出问号气泡

Scenario: 点击问号气泡
  Given 问号气泡已弹出
  When 点击问号气泡
  Then 弹出弹层（React HUD 层渲染）
  And 弹层内容为"敬请期待"占位文案（方向思考功能预留）

Scenario: 关闭弹层
  Given 弹层已弹出
  When 点击弹层外区域或弹层关闭按钮
  Then 弹层关闭
  And 问号气泡消失
```

**MoSCoW：** Must Have（交互框架），Won't Have（方向思考实际内容，后续实现）

---

#### US-6.4：白猫交互

```
As a 访问者,
I want to 点击白猫看到可爱的动效,
So that 增加场景趣味性。
```

**Acceptance Criteria:**

```gherkin
Scenario: 点击白猫
  Given 场景3中第 3 幢房子门口趴着白猫
  When 点击白猫
  Then 白猫播放轻微抖动动效（与云/太阳/树一致）
```

**MoSCoW：** Must Have

---

### Epic 7：HUD 系统

#### US-7.1：角色头像显示

```
As a 访问者,
I want to 在左上角看到角色头像,
So that 我能感受到游戏 UI 的氛围。
```

**Acceptance Criteria:**

```gherkin
Scenario: 头像显示
  Given 任意场景已加载
  When 查看画面左上角
  Then 显示角色头像（像素风格）
  And 头像固定在屏幕左上角（不随场景滚动）
  And 头像大小约 48x48px

Scenario: 头像不遮挡交互
  Given 头像在左上角显示
  When 点击头像区域
  Then 不触发任何事件（纯展示）
```

**MoSCoW：** Must Have

---

## 6. 非功能性需求

### 性能要求

| 指标 | 目标值 | 测量方法 |
|------|--------|----------|
| 帧率 | 稳定 60fps，最低 45fps | Phaser 内置帧率计数器 |
| 首屏加载 | < 5s（4G 网络）| Lighthouse / Performance API |
| 场景切换 | < 800ms | 从按键到新场景渲染完成 |
| 内存占用 | < 300MB | Chrome DevTools Memory |
| 资源总大小 | < 20MB（gzip 后）| 构建产物统计 |

### 兼容性要求

| 项目 | 要求 |
|------|------|
| 平台 | 仅 PC 端 |
| 屏幕比例 | 16:9（1920x1080 为设计基准）|
| 浏览器 | Chrome 100+、Edge 100+、Firefox 100+ |
| 最低分辨率 | 1366x768 |
| 最大分辨率 | 3840x2160（4K）|
| 输入设备 | 键盘 + 鼠标 |

### 视觉一致性要求

| 项目 | 要求 |
|------|------|
| 像素精度 | 全局统一 16x16 或 32x32 |
| 抗锯齿 | 关闭（保持像素锐利边缘）|
| 缩放模式 | 最近邻插值（Nearest Neighbor）|
| 颜色风格 | Minecraft 原版色调 |

---

## 7. Out of Scope（明确不做）

### 本期不做

- 移动端适配
- 音效和背景音乐（后期添加）
- 方向思考弹层实际内容（预留框架）
- 兴趣爱好的实际图片和音频素材（预留路径）
- 用户登录/注册系统
- 数据统计/埋点
- SEO 优化
- 多语言支持
- 夜间/暗色模式

### 未来可能做

- 音效系统（交互音效 + 场景 BGM）
- 方向思考完整内容
- 更多场景扩展
- 移动端简化版本
- 访问数据统计

---

## 8. Design & UX

### 设计文件

- 设计大纲：`docs/resources/个人主页设计大纲.md`
- 美术素材规格：`docs/resources/meishu/Minecraft 像素风横版关卡式 React 网页 美术素材全拆解.md`

### 关键设计决策

| 决策 | 选择 | 原因 |
|------|------|------|
| 游戏引擎 | Phaser 3 | 成熟的 2D 游戏框架，社区活跃 |
| UI 框架 | React 18 | 处理 HUD 和弹层内容更灵活 |
| 架构模式 | Phaser 主导 + React HUD | 游戏体验流畅性优先 |
| 像素精度 | 16x16/32x32 | Minecraft 原版风格统一 |
| 素材基础 | Kenney pixel-platformer | 免费高质量像素素材，风格匹配 |

### 无障碍（Accessibility）

本项目为游戏型个人主页，核心交互依赖键盘和鼠标操作，暂不考虑 WCAG 无障碍标准。

---

## 9. Technical Considerations

### 架构概述

```
┌─────────────────────────────────────────┐
│           Browser Window (PC)           │
├─────────────────────────────────────────┤
│  React HUD Layer (pointer-events: none) │
│  ┌───────┐              ┌─────────────┐ │
│  │ Avatar│              │ Scene 1/2/3 │ │
│  └───────┘              └─────────────┘ │
│         ┌─────────────┐                 │
│         │ Bubble/Modal │                │
│         └─────────────┘                 │
├─────────────────────────────────────────┤
│        Phaser Canvas (fullscreen)       │
│  ┌────────────────────────────────────┐ │
│  │ Active Scene (Plain/Forest/Village)│ │
│  │  - Background layers (parallax)    │ │
│  │  - Terrain & platforms             │ │
│  │  - Interactive elements            │ │
│  │  - Decorative elements             │ │
│  │  - Player character                │ │
│  └────────────────────────────────────┘ │
├─────────────────────────────────────────┤
│       EventEmitter3 (Event Bus)         │
│  Phaser ←→ React communication          │
└─────────────────────────────────────────┘
```

### 依赖

- Phaser 3（已在 package.json）
- EventEmitter3（已在 package.json）
- React 18（需新增）
- ReactDOM 18（需新增）
- Vite（需新增）
- TypeScript（需新增）

### 数据模型

**场景状态（每个场景独立维护）：**

```typescript
interface SceneState {
  sceneId: 1 | 2 | 3;
  playerX: number;           // 角色横向位置
  playerCostume: string;     // 当前角色形象
  interactedElements: Set<string>;  // 已交互的元素 ID 集合
  activeBubble: string | null;      // 当前显示的气泡 ID
}
```

**角色状态机：**

```
States: IDLE | WALK | RUN | SPRINT | BRAKE | JUMP | INTERACT
```

```
IDLE ──[move key]──→ WALK
IDLE ──[click event element]──→ SPRINT → RUN → BRAKE → INTERACT → IDLE
IDLE ──[jump key]──→ JUMP → IDLE (on land)
WALK ──[release key]──→ IDLE
WALK ──[jump key]──→ JUMP → IDLE (on land)
JUMP ──[land on platform]──→ IDLE
INTERACT ──[animation complete]──→ IDLE
```

---

## 10. Rollout & Launch Plan

### 阶段计划

| 阶段 | 内容 | 验证标准 |
|------|------|----------|
| Phase 1 | 基础框架搭建（Phaser + React + 场景切换） | 空场景可切换，角色可移动跳跃 |
| Phase 2 | 场景1 完整实现 | 三段职业经历交互完整可用 |
| Phase 3 | 场景2 完整实现 | 四个问号方块交互完整可用 |
| Phase 4 | 场景3 完整实现 | 牵手、白猫、问号气泡交互完整可用 |
| Phase 5 | HUD + 加载页 + 打磨 | 完整 HUD，加载进度条，视觉打磨 |
| Phase 6 | 素材替换 + 部署 | 正式素材替换占位素材，部署到自有服务器 |

### 部署方案

- 构建产物为纯静态文件（HTML + JS + CSS + 资源）
- 部署到自有服务器
- 无需后端服务

---

## 11. Open Questions & Risks

### 开放问题

| # | 问题 | 状态 | 备注 |
|---|------|------|------|
| Q1 | 兴趣爱好的具体图片和音频素材 | 待准备 | 路径已预留 |
| Q2 | 方向思考弹层的具体内容 | 后续确定 | 框架已预留 |
| Q3 | 角色精灵图是用 Kenney 还是自定义 | 待确定 | Kenney 素材包中有基础角色 |
| Q4 | 迷宫路径的具体形状设计 | 待确定 | 需要视觉设计 |
| Q5 | 场景的具体横向宽度 | 开发时确定 | 自适应内容 |

### 风险

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| Kenney 素材不足以覆盖所有需求 | 需要额外制作/采购素材 | 先用 Kenney 搭建原型，不足部分后续补充 |
| Phaser + React 通信复杂度 | 可能导致状态不同步 | 使用单一 EventEmitter 实例，明确事件契约 |
| 资源加载时间过长 | 用户等待体验差 | 资源压缩、懒加载、进度条反馈 |
| 像素风格一致性维护困难 | 视觉不统一 | 严格遵循 16x16/32x32 精度，关闭抗锯齿 |

---

## 素材需求清单

### 角色精灵图

| 素材 | 规格 | 优先级 | 来源 |
|------|------|--------|------|
| 默认形象 idle | 4帧循环 Sprite Sheet | Must | Kenney / 自定义 |
| 默认形象 walk | 8帧循环 Sprite Sheet | Must | Kenney / 自定义 |
| 默认形象 run | 8帧循环 Sprite Sheet | Must | Kenney / 自定义 |
| 默认形象 jump | 4帧 Sprite Sheet | Must | Kenney / 自定义 |
| 默认形象 brake | 3帧 Sprite Sheet | Must | Kenney / 自定义 |
| 安全帽+铁锹形象 idle + 挥锹 | 4帧+6帧 Sprite Sheet | Must | 自定义 |
| 白色T恤大学生形象 idle + walk | 4帧+8帧 Sprite Sheet | Must | 自定义 |
| 西装形象 idle + walk + jump | 4帧+8帧+4帧 Sprite Sheet | Must | 自定义 |
| 牵手动画 | 6帧 Sprite Sheet | Must | 自定义 |

### 场景素材

| 素材 | 规格 | 优先级 |
|------|------|--------|
| 天空背景 x3（晨/午/昏） | 分层 PNG，16:9 | Must |
| 云层 x3（普通/朝霞/晚霞） | 透明 PNG | Must |
| 太阳 x3（不同位置） | 透明 PNG，含抖动帧 | Must |
| 草地地形 | Tileset 128x128 | Must |
| 树木装饰 x3 | 透明 PNG，含抖动帧 | Must |
| 未建成的房子 | 多状态 PNG | Must |
| 迷宫背景 | PNG | Must |
| 问号道具 x4 | 透明 PNG | Must |
| 阶梯 x2（平坦/崎岖） | Tileset | Must |
| 问号方块（常态/已激活） | 2状态 PNG | Must |
| 村庄房子 x4 | 透明 PNG | Must |
| 烟囱烟雾 | 粒子/序列帧 | Must |
| 白猫 | 透明 PNG，含抖动帧 | Must |
| 女人+小男孩 | 透明 PNG | Must |

### 兴趣爱好素材（后续准备）

| 素材 | 路径 | 数量 |
|------|------|------|
| 音乐图片 | `assets/hobbies/music/*.png` | 3 张 |
| 音乐音频 | `assets/hobbies/music/*.mp3` | 3 个 |
| 游戏图片 | `assets/hobbies/games/*.png` | 3 张 |
| 游戏音频 | `assets/hobbies/games/*.mp3` | 3 个 |
| 做饭图片 | `assets/hobbies/cooking/*.png` | 3 张 |

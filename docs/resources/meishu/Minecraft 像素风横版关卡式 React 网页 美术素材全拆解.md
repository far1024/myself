# Minecraft 像素风横版关卡式 React 网页 美术素材全拆解

## 核心定位先明确

本网页为**垂直滚动分页的单页 React 应用**，核心体验为：上下滚动切换全屏视口，每个视口对应一个 Minecraft 正统像素风的横版游戏关卡，整体采用 2D 横版侧视视角（非 3D 自由视角），16x16/32x32 统一像素精度，适配 PC 端 16:9 主流屏幕比例，兼顾游戏沉浸感与网页内容承载能力。

---

## 一、全局通用基础素材（全关卡复用，风格统一核心）

### 1. 天空盒 / 远景背景素材集

表格

| 素材用途                               | 核心规格                                                             | 生成提示词核心要素                                                                                                                                  |
| ---------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 每个关卡的远景底层背景，支持视差滚动，营造 MC 昼夜 / 天气氛围 | 4K 3840x2160 分辨率，16:9 横版比例，无缝横向拼接，分层导出（天空 / 云层 / 远山），PNG/WebP 格式 | 必带关键词：`Minecraft vanilla style`，像素艺术 pixel art，2D 横版侧视天空盒，16x16 像素精度，无缝拼接，横版卷轴游戏背景，分层天空，锐利边缘无抗锯齿，无噪点无水印<br><br>必做版本：晴天、日落、雨夜、雪天、末地虚空 5 个版本 |

### 2. 通用方块地形元件库

网页关卡搭建的核心积木，React 中可直接拼接生成地形，所有方块统一侧视无透视、透明背景。

表格

|素材分类|核心规格|生成提示词核心要素|
|---|---|---|
|基础地形方块|单方块 128x128px，16x16 原生 MC 纹理，PNG 透明背景，无缝边缘|`Minecraft vanilla texture`，16x16 像素纹理，2D 横版纯侧视，无透视，锐利边缘无抗锯齿，透明背景，无缝拼接<br><br>必做方块：草方块、泥土、石头、沙子、木板、圆石、地狱岩、末地石|
|功能性交互方块|单方块 128x128px，带常态 / 触发 2 种状态，PNG 透明背景|Minecraft 像素风格，2D 横版侧视，功能性交互方块，16x16 像素精度，透明背景，无透视<br><br>必做方块：梯子、藤蔓、木门、栅栏、红石按钮、压力板、下界 / 末地传送门|
|装饰性动效方块|单方块 128x128px，循环动画帧，Sprite Sheet 精灵图格式|Minecraft 像素艺术，2D 横版侧视，循环动画序列帧，16x16 像素精度，透明背景，无缝循环<br><br>必做方块：花草、蘑菇、流动水 / 岩浆、火把、雪、珊瑚|

### 3. 视差滚动分层素材

用于 React 滚动时实现前后层差速移动，营造横版游戏景深，所有素材均为透明背景、无缝横向拼接。

表格

| 分层层级     | 核心规格                    | 生成提示词核心要素                                                       |
| -------- | ----------------------- | --------------------------------------------------------------- |
| 远景层（最底层） | 4K 分辨率，16:9 比例，PNG 透明背景 | Minecraft 像素风，横版侧视远景剪影，低饱和度低对比度，远山 / 森林 / 村庄 / 洞穴轮廓，无缝拼接，适合视差滚动 |
| 中景层      | 4K 分辨率，16:9 比例，PNG 透明背景 | Minecraft 像素风，横版侧视中景元素，中等饱和度，独立树木 / 建筑 / 山体，透明背景，无缝拼接           |
| 近景层（最上层） | 4K 分辨率，16:9 比例，PNG 透明背景 | Minecraft 像素风，横版侧视前景元素，高饱和度，前景草丛 / 花 / 岩石，透明背景，独立分层             |

---

## 二、关卡场景专属素材（网页核心内容载体）

### 推荐关卡主题递进（对应单页网站核心板块）

上下滚动的关卡需符合 MC 世界观递进逻辑，推荐 5 个核心关卡，覆盖完整网页功能：

1. 关卡 1：平原村庄（首页 / 欢迎页）
2. 关卡 2：橡木森林・矿洞入口（关于我 / 介绍页）
3. 关卡 3：地下废弃矿井（项目作品 / 经历页）
4. 关卡 4：下界绯红森林（技能栈 / 能力页）
5. 关卡 5：末地・末地城（联系我 / 结尾页）

### 1. 关卡核心场景底图

表格

|素材用途|核心规格|通用提示词模板|
|---|---|---|
|每个全屏视口的核心基底，固定在对应滚动页，承载内容与交互元素|1920x1080 16:9 全屏尺寸，32x32 像素精度，PNG/WebP 格式，分层导出（地形 / 建筑 / 装饰层）|`Minecraft pixel art style, 2D side view, [关卡主题] horizontal scroll game level scene, 16:9 full screen, 16x16 pixel precision, sharp edges, no anti-aliasing, no perspective, bright clean MC color, no watermark, no noise, suitable for web page level background`<br><br>替换`[关卡主题]`即可生成对应场景，例如「平原村庄关卡」「地下废弃矿井关卡」「末地城关卡」|

### 2. 关卡专属建筑素材

表格

|素材用途|核心规格|生成提示词核心要素|
|---|---|---|
|关卡核心视觉锚点，可作为内容容器（点击建筑弹出项目 / 介绍），适配场景底图|横版纯侧视无透视，PNG 透明背景，16x16 像素精度，尺寸适配 1080P 视口，单个建筑独立导出|`Minecraft pixel art, 2D side view, [建筑名称，如橡木村庄小屋/下界堡垒/末地城塔楼], no perspective, 16x16 pixel texture, transparent background, sharp edges, no anti-aliasing, no watermark, suitable for web level decoration`|

### 3. 关卡互动元素素材

表格

|素材用途|核心规格|生成提示词核心要素|
|---|---|---|
|对应 React 交互事件，如点击宝箱弹出作品、点击传送门跳转关卡、平台跳跃交互|单个元素独立 PNG，透明背景，128x128/256x256px，带常态 /hover/ 触发 3 种状态，循环动画帧用 Sprite Sheet 导出|`Minecraft pixel art, 2D side view, [元素名称，如宝箱/告示牌/红石机关/末地水晶], 3 states(normal/hover/active), 16x16 pixel precision, transparent background, sharp edges, no anti-aliasing, loop animation frames, sprite sheet, no watermark`|

---

## 三、主角与生物素材（游戏沉浸感核心）

### 1. 主角核心形象素材

网页的核心 IP，加载后常驻页面，滚动时跟随关卡移动，支持键盘 / 点击交互，所有动作均为横版纯侧视。

表格

| 动作分类   | 核心规格                                        | 生成提示词核心要素                                                                                                                                                                                                |
| ------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 基础待机动作 | 单帧 256x512px，4 帧循环，Sprite Sheet 格式，PNG 透明背景 | `Minecraft Steve/Alex, 2D side view, pixel art, idle loop animation, 4 frames, 16x16 pixel precision, transparent background, no perspective, sharp edges, no anti-aliasing, sprite sheet, no watermark` |
| 移动动作   | 单帧 256x512px，8 帧循环，Sprite Sheet 格式，PNG 透明背景 | `Minecraft protagonist, 2D side view, walk/run loop animation, 8 frames, pixel art, 16x16 pixel precision, transparent background, sprite sheet`                                                         |
| 交互动作   | 单帧 256x512px，关键帧序列，Sprite Sheet 格式，PNG 透明背景 | `Minecraft protagonist, 2D side view, [动作名称，如jump/climb/open chest/wave], keyframe animation, pixel art, 16x16 pixel precision, transparent background`                                                  |
| 关卡专属动作 | 单帧 256x512px，关键帧序列，Sprite Sheet 格式          | `Minecraft protagonist, 2D side view, [场景专属动作，如矿洞举火把/下界躲避/末地飞行], pixel art, 16x16 pixel precision, transparent background`                                                                               |

### 2. 装饰性生物素材（可选）

用于丰富关卡氛围，支持点击触发彩蛋，所有素材均为横版侧视、循环待机动画、Sprite Sheet 格式。

- 必做生物：村民、牛羊、僵尸、骷髅、猪灵、末影人
- 提示词核心：`Minecraft [生物名称], 2D side view, pixel art, idle loop animation, 16x16 pixel precision, transparent background, sharp edges, no anti-aliasing, sprite sheet`

---

## 四、MC 风格 UI 界面素材（内容展示与交互核心）

所有 UI 完全贴合 MC 原生 GUI 风格，无透视、像素边缘锐利，透明背景，适配网页布局。

### 1. 导航与关卡进度 UI

表格

|素材分类|核心规格|生成提示词核心要素|
|---|---|---|
|导航栏基底与按钮|适配网页导航栏尺寸，常态 /hover/ 点击 3 种状态，PNG 透明背景|`Minecraft GUI style, pixel art, horizontal navigation bar background, button with 3 states, 16x16 pixel texture, wood/stone material, transparent background, sharp edges, no anti-aliasing, no watermark`|
|关卡进度指示器|进度条 + 关卡节点图标，PNG 透明背景|`Minecraft pixel art, experience bar style level progress indicator, node icons, 16x16 pixel precision, transparent background, no watermark`|

### 2. 内容展示 UI

表格

|素材分类|核心用途|生成提示词核心要素|
|---|---|---|
|文本对话框|介绍文本展示，告示牌 / 书本样式|`Minecraft GUI pixel art, sign/book style dialog box, pixel border, transparent background, 16x16 pixel precision, suitable for text display, no watermark`|
|项目卡片容器|作品 / 项目展示，箱子 / 物品展示框样式|`Minecraft GUI pixel art, chest/item frame style card container, slot design, pixel border, transparent background, 16x16 pixel precision, suitable for project display, no watermark`|
|技能进度条|技能栈熟练度展示，MC 经验条样式|`Minecraft pixel art, experience bar style skill progress bar, 16x16 pixel precision, transparent background, no watermark`|

### 3. 交互反馈特效素材

用于按钮点击、宝箱开启、关卡切换的反馈，均为 PNG 序列帧、Sprite Sheet 格式、透明背景。

- 必做特效：按钮点击闪光、宝箱开启粒子、经验值上升、传送门过渡、关卡完成提示
- 提示词核心：`Minecraft pixel art, [特效名称] animation sequence frames, 2D, transparent background, 16x16 pixel precision, sharp edges, no anti-aliasing, sprite sheet, no watermark`

---

## 五、动效过渡素材（体验升级必备）

1. **关卡切换过渡素材**：1920x1080 全屏尺寸，PNG 序列帧，透明背景，30 帧循环，用于滚动切换关卡时的过渡动画
    
    - 提示词核心：`Minecraft pixel art, chunk loading animation/nether portal transition animation, full screen 16:9, 2D animation sequence frames, transparent background, 16x16 pixel precision, seamless loop, no watermark`
    
2. **场景循环动效素材**：无缝循环序列帧，用于滚动时的背景氛围动效，如云朵移动、水流流动、火把闪烁、树叶晃动
    
    - 提示词核心：`Minecraft pixel art, [元素名称] loop animation, 2D sequence frames, transparent background, 16x16 pixel precision, seamless loop, no watermark`
    

---

## 六、音频素材（可选，沉浸感拉满）

1. 全局背景音乐：C418 风格 MC 轻音乐，分关卡定制不同氛围（平原舒缓、矿洞悬疑、下界紧张、末地宏大），无缝循环，MP3 格式
2. 交互音效：MC 原生风格的按钮点击、宝箱开启、门开关、跳跃、传送门激活、关卡完成音效，WAV/MP3 格式
3. 环境音效：每个关卡专属环境音，如平原鸟叫、森林风声、矿洞水滴、岩浆沸腾、末地虚空风声，MP3 格式

---

## 七、素材生成 & React 适配关键指南

### 1. 通用提示词万能模板（直接套用）

plaintext

```
Minecraft vanilla pixel art, 2D side view, [你的素材名称], [素材用途], 16x16 pixel precision, sharp edges, no anti-aliasing, no perspective, transparent background, no watermark, no noise, [动画需求，如4 frames loop animation, sprite sheet]
```

### 2. 素材优先级排序（避免开发混乱）

1. 第一优先级（网页可运行核心）：通用方块库、5 个关卡核心场景底图、主角基础动作、核心 UI 按钮与对话框
2. 第二优先级（体验与内容核心）：视差分层素材、关卡建筑与互动元素、内容展示 UI、主角交互动作
3. 第三优先级（锦上添花）：装饰生物、过渡动效、音频素材、彩蛋元素

### 3. React 开发适配要求

- 所有图片优先使用 WebP 格式，压缩体积，提升加载速度
- 动画素材统一导出 Sprite Sheet 精灵图，适配 React Spring/Framer Motion/CSS 动画实现
- 分层素材必须独立导出透明背景 PNG，方便实现视差滚动效果
- 所有素材像素精度统一（推荐 16x16），禁止混用，避免风格割裂
- 场景底图固定 1920x1080（1080P）基础尺寸，适配主流 PC 屏幕 100vh 全屏视口
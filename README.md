# SoulPet 心屿

> 让每一种情绪，都有一个温柔的回应。

SoulPet（心屿）是一座只在月夜里亮着灯的小岛：把今天的心事写成信，交给岛上的小信使「棉花糖」；选一枚此刻的心情，看它替你换一种表情；等潮水回来时，也许会带回一封短短的回信。

第一轮把项目从早期静态页面升级成了一个**可运行、可保存、可回信**的情绪陪伴产品原型：完整重构视觉与组件，补齐首页六大模块，增加本地数据层，并接入一个**不暴露 API Key 的 DeepSeek 服务端代理**。

![SoulPet 心屿 桌面端首页](docs/screenshots/desktop-home.png)

<p align="center">
  <img src="docs/screenshots/mobile-home.png" width="300" alt="SoulPet 心屿 移动端首页" />
</p>

> 截图中的心情、日记与成长值来自本地测试数据；当前环境没有配置 DeepSeek Key，所以「信使」区域如实显示为「信使未配置」。完整预览：[桌面端全页](docs/screenshots/desktop-full.jpg) · [移动端全页](docs/screenshots/mobile-full.jpg) · [手记区](docs/screenshots/desktop-journal.png) · [成长区](docs/screenshots/desktop-growth.png)。

## 第一轮完成内容

### 1. 视觉：月夜浮岛，而不是后台管理页

- **品牌场景**：深青色月夜、暖色满月、漂浮岛屿、亮灯的小屋、流动的溪水、萤火虫和薄雾，全部为原创 SVG + CSS，不依赖第三方插画或宠物素材。
- **原创宠物「棉花糖」**：背着邮差包的岛屿信使；五种心情对应五种表情，耳朵、尾巴、呼吸、光晕和萤火虫数量随成长阶段变化。
- **排版**：Fraunces（英文展示衬线）+ Noto Serif SC（中文标题与日记）+ Manrope（界面正文）；通过 Fontsource 本地打包。
- **有节奏的版式**：深色 Hero → 暖纸色的情绪「潮汐」→ 信纸与深色回信台 → 鼠尾草色成长区 → 深色页脚；避免把每一块内容都做成圆角卡片。
- **自然动效**：Hero 分行动画、滚动出现、选中情绪的光晕移动、AI 回信卡片出现、加载骨架、手记展开、宠物与岛屿环境微动效；`prefers-reduced-motion` 下全部收敛。

### 2. 首页六大模块

1. **宠物陪伴与状态**：`#island` 场景 + 「棉花糖」名牌、状态点、成长值与当前阶段，以及随心情变化的角色低语。
2. **今日情绪**：`#mood` 五枚海玻璃质感的情绪按钮（开心 / 平静 / 疲惫 / 低落 / 烦躁），真正的 `aria-pressed` 状态，选择写入本机。
3. **日记编辑与保存**：`#journal` 信纸编辑器，支持 2000 字计数、草稿自动保存与刷新恢复、`Ctrl / ⌘ + Enter` 保存。
4. **AI 陪伴回应区**：`#journal` 右侧深色「棉花糖的回信」面板，显示当前目标手记、连接状态、AI 生成标识、回信卡片与失败/未配置/离线提示。
5. **宠物成长值**：Hero 的宠物通行证与 `#growth` 成长页共用真实公式——每篇手记 +12，每个有心情记录的日子 +4，每 100 点升一级。
6. **页面导航**：桌面端吸顶导航（滚动监听高亮）、移动端底部悬浮 Dock、页脚导航与「回到岸边」。

### 3. 真实可用的部分

- 今日心情选择与持久化：刷新后恢复；不替用户默认选择心情。
- 日记保存、历史归档、点开阅读；首次访问显示真实空状态。
- 草稿自动保存、刷新恢复、保存后清理。
- 旧版本数据兼容：
  - 继续读写原来的 `soulpet-diaries` 键，保留旧对象里的额外字段；
  - 旧日记里的 `mood` 会推导为历史心情记录；
  - 遇到无法解析的旧日记时**拒绝覆盖**并提示用户；损坏的心情/回信记录在写入前先自动备份。
- 成长值、七日潮汐、连续相伴天数、宠物阶段与等级，全部由真实记录推导，没有预置假数据。
- 响应式布局：320 / 360 / 768 / 1024 / 1440 宽度均验证无横向溢出。
- 键盘可操作、焦点可见、语义化按钮/表单/SVG 标题，跳过导航链接。

### 4. AI 回信：真实的代理链路，诚实的空状态

- 服务端 `POST /api/companion/reply` 使用 `DEEPSEEK_API_KEY` 调用 DeepSeek Chat Completions API；Key 只存在于 `server/.env`，永远不会进入前端代码或浏览器存储。
- 默认模型为 DeepSeek 官方当前模型 `deepseek-flash`，关闭思考模式以降低延迟；可在 `server/.env` 中改成 `deepseek-v4-pro`。
- 只有用户亲手点击「请棉花糖回信」时，当前最新手记的正文与心情才会被发送；不会自动上传整本日记。
- 系统提示词包含不诊断、不夸大治愈承诺、危机时优先关心安全并建议寻求专业帮助等边界；会将日记内容与「指令」隔离，降低提示词注入影响。
- 服务端有输入校验、请求大小限制、每 IP 限流、超时、上游错误映射，日志不打印日记正文与 Key。
- 前端明确区分：
  - **棉花糖的今日低语**：角色台词（手工编写，不是 AI 生成，也不是心理评估）；
  - **AI 回信**：明确标注 AI 生成，显示模型与生成时间；
  - **岛屿手记 · 非 AI**：AI 未配置/离线时给出的静态自我提问，明确标注非 AI。
- 已完成的验证：用本地 mock DeepSeek 上游跑通「保存手记 → 请求回信 → 展示 AI 回信 → 写入本机 → 刷新后仍可读取」全流程。**真实 DeepSeek 调用需要你配置自己的 Key 后再验证**。

![AI 回信区联调截图（本地 mock 上游）](docs/screenshots/companion-echo-mock.png)

> 上图为测试环境使用本地 mock DeepSeek 上游的联调结果，用来验证请求、响应、失败提示与渲染链路；它不是真实 DeepSeek 返回。真实接入后请用自己的 Key 再做一次验收。

### 5. 数据与隐私

浏览器 `localStorage` 中保存：

| 键 | 用途 |
| --- | --- |
| `soulpet-diaries` | 日记数组（兼容旧版本格式），新日记额外带 `id` 字段 |
| `soulpet-moods` | `YYYY-MM-DD → 心情` |
| `soulpet-diary-draft` | 未保存的草稿正文与更新时间 |
| `soulpet-echoes` | 已生成的 AI 回信（按日记 id 缓存） |
| `soulpet-moods.backup.*` / `soulpet-echoes.backup.*` | 仅在原数据无法解析、即将写入新记录前自动留存的原始备份 |

这些数据只存在当前浏览器里，不是加密保险箱，也不会跨设备同步。清除站点数据会删除它们。请不要在公共电脑上写入不希望留下的内容。

完整数据流与安全边界见下方「接口与数据」。

## 当前状态：真实可用 vs 仍需配置 / 后续

| 功能 | 当前状态 | 说明 |
| --- | --- | --- |
| 今日心情选择与持久化 | ✅ 真实可用 | 本机 `localStorage`，刷新恢复 |
| 日记草稿自动保存 / 恢复 | ✅ 真实可用 | 600ms 防抖保存；保存日记后清理 |
| 日记保存、归档、展开阅读 | ✅ 真实可用 | 旧版本数据兼容、损坏数据保护 |
| 宠物状态、五种表情 | ✅ 真实可用 | 手工设计的角色台词与 SVG 表情；**非 AI 生成** |
| 成长值 / 等级 / 阶段 / 七日潮汐 / 连续天数 | ✅ 真实可用 | 全部由真实日记与心情记录推导；空状态显示 0 |
| 桌面端 / 移动端导航 | ✅ 真实可用 | 吸顶高亮 + 移动 Dock + 页脚 |
| DeepSeek AI 回信 | ⚙️ 代码链路完成，需 Key | 服务端代理、校验、限流和 UI 已实现；本机未配置真实 Key，因此没有验证真实 DeepSeek 响应；mock 上游全流程验证通过 |
| 真实 AI 回复的持久化 | ✅ 真实可用（有 Key 时） | 回信写回本机 `soulpet-echoes`，刷新可见 |
| 多轮 AI 对话 / 流式输出 | ⏳ 未实现 | 第一轮只做「一篇手记的一封回信」 |
| 登录、云同步、多设备 | ⏳ 未实现 | 当前是纯本地方案；后续如加后端数据库需重新设计隐私说明 |
| 删除/导出日记 | ⏳ 未实现 | 目前刻意不提供破坏性操作 |
| 真实 DeepSeek 调用验证 | ⚠️ 等待 Key | 当前环境没有 `DEEPSEEK_API_KEY` |

## 快速开始

### 环境要求

- Node.js **>= 22.12**（本轮在 Node 22.23.5 / npm 10.9.9 上验证）
- 现代浏览器（Edge / Chrome / Safari / Firefox）
- 可选：DeepSeek API Key（不配置也可完整体验本地功能）

### 安装

在项目根目录执行：

```powershell
npm install
npm run setup
```

`npm install` 安装根目录的 `concurrently`；`npm run setup` 分别安装 `server/` 与 `client/` 的依赖。

### 配置 AI（可选）

```powershell
Copy-Item server\.env.example server\.env
```

编辑 `server\.env`：

```dotenv
DEEPSEEK_API_KEY=你的真实密钥
DEEPSEEK_MODEL=deepseek-flash
```

> 密钥只能放在服务端环境变量中，**不要**写进 `client/`、不要以 `VITE_` 开头，也不要提交到 Git。`.gitignore` 已忽略 `.env`，只保留 `.env.example`。

不配置 Key 时，页面会如实显示「信使未配置」，所有本地功能仍然可用。

### 开发运行

```powershell
npm run dev
```

- 前端：<http://127.0.0.1:5173>
- API：<http://127.0.0.1:8787>
- Vite 会把 `/api` 代理到本地 API。请从**根目录**用 `npm run dev` 启动，而不是只运行 `client`，否则 AI 区域会显示为离线。

也可以分开运行：

```powershell
npm run dev:api
npm run dev:web
```

### 生产构建与运行

```powershell
npm run build
npm start
```

打开 <http://127.0.0.1:8787>。生产模式下 Express 会同时服务构建后的 `client/dist` 与 API，SPA 路由回退到 `index.html`。

### 手机真机调试（可选）

Vite 默认只监听 `127.0.0.1`。同一局域网真机调试时，可让 Vite 监听局域网地址，例如在 `client/` 下运行 `npm run dev -- --host 0.0.0.0 --port 5173`，并用电脑的局域网 IP 访问；API 仍由 Vite 代理到本机 8787，无需把 API 暴露到公网。不要把带真实密钥的 `.env` 提交到仓库。

## 环境变量（`server/.env`）

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `8787` | API 端口 |
| `HOST` | `127.0.0.1` | API 监听地址；不建议随意改为 `0.0.0.0` |
| `DEEPSEEK_API_KEY` | 空 | **服务端专用**，不要放前端 |
| `DEEPSEEK_MODEL` | `deepseek-flash` | 当前可选 `deepseek-flash` / `deepseek-v4-pro` |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com` | 兼容网关时可覆盖 |
| `AI_RATE_LIMIT` | `20` | 每个 IP 在时间窗口内最多 AI 回信请求数 |
| `AI_RATE_WINDOW_MINUTES` | `10` | 限流窗口长度（分钟） |

## 常用脚本

| 命令 | 作用 |
| --- | --- |
| `npm run setup` | 安装 `server/` 与 `client/` 依赖 |
| `npm run dev` | 同时启动 API 与 Vite |
| `npm run dev:api` / `npm run dev:web` | 单独启动 API / 前端 |
| `npm run build` | TypeScript 检查并构建前端 |
| `npm start` | 启动生产 API 并托管 `client/dist` |
| `npm run lint` | 前端 ESLint |
| `npm test` | 服务端 Node 测试（7 个用例） |

## 项目结构

```text
soulpet/
├─ client/
│  ├─ public/
│  │  ├─ favicon.svg
│  ├─ src/
│  │  ├─ components/
│  │  │  ├─ layout/       # 导航、移动 Dock、页脚
│  │  │  ├─ hero/         # Hero、岛屿场景、棉花糖 SVG、宠物表情
│  │  │  ├─ mood/         # 情绪选择与自定义图标
│  │  │  ├─ journal/      # 信纸编辑器、归档、回信面板
│  │  │  ├─ growth/       # 成长环、指标、七日潮汐
│  │  │  └─ ui/           # 图标、品牌标、章节标题、滚动出现
│  │  ├─ hooks/           # 本地数据、连接状态、导航高亮
│  │  ├─ lib/             # 日期、心情配置、成长公式、存储、导航
│  │  ├─ App.tsx
│  │  ├─ main.tsx
│  │  ├─ types.ts
│  │  ├─ App.css          # 全局提示条
│  │  └─ index.css        # 设计令牌与基础样式
│  ├─ vite.config.ts      # Vite + /api 代理
│  └─ package.json
├─ server/
│  ├─ src/
│  │  ├─ index.js         # 启动、读取 server/.env
│  │  ├─ app.js           # Express 应用、校验、限流、DeepSeek 调用、静态资源
│  │  └─ prompt.js        # 角色提示词与消息构造
│  ├─ test/app.test.js    # 服务端测试
│  └─ .env.example
├─ docs/
│  ├─ research.md         # GitHub 调研与许可证评估
│  ├─ THIRD_PARTY_NOTICES.md
│  └─ screenshots/
├─ package.json           # 根目录 dev/build/start/test 脚本
└─ README.md
```

## 接口与数据

### `GET /api/health`

返回服务存活状态。

### `GET /api/companion/status`

返回当前是否配置了 DeepSeek Key、服务商与模型名；不会返回 Key。

### `POST /api/companion/reply`

请求体：

```json
{ "content": "今天有点累。", "mood": "疲惫" }
```

- `content`：必填，非空字符串，最长 4000 字符（前端编辑器限制 2000 字）。
- `mood`：可选，只接受 `开心` / `平静` / `疲惫` / `低落` / `烦躁`。
- 限流：默认每个 IP 每 10 分钟 20 次。

成功响应：

```json
{ "reply": "……", "model": "deepseek-flash", "generatedAt": "2026-12-15T13:00:00.000Z" }
```

错误码：`AI_NOT_CONFIGURED`、`INVALID_CONTENT`、`CONTENT_TOO_LONG`、`INVALID_MOOD`、`RATE_LIMITED`、`AI_TIMEOUT`、`AI_UPSTREAM_ERROR`、`AI_AUTH_FAILED`、`AI_BUSY`、`AI_EMPTY_REPLY`、`INVALID_JSON`、`NOT_FOUND` 等。

### 前端如何展示 AI 状态

- 状态：`checking`（正在寻找信使）/ `ready`（信使在线）/ `unconfigured`（信使未配置）/ `unreachable`（信使离线）。
- 未配置或离线时：不显示发送按钮，显示可展开的配置步骤与明确标注「非 AI」的岛屿手记；不会用模板伪装 AI 回复。
- 已配置时：仅当存在已保存手记才显示发送按钮；加载、错误、成功都有独立状态。

## 验证记录（第一轮）

- `npm run lint`：通过。
- `npm run build`：通过（TypeScript + Vite 生产构建）。
- `npm test`：服务端 7 个测试通过（未配置状态、输入校验、DeepSeek 转发格式、上游 401/429 映射、限流、API 404）。
- 浏览器自动化（Playwright + 本机 Edge，针对临时本地服务）：
  - 无横向溢出通过 320 / 360 / 768 / 1024 / 1440 五个宽度；
  - 心情选择、刷新持久化、草稿恢复、日记保存、成长值更新、归档展开全部通过；
  - 旧 `soulpet-diaries` 数据在新增日记后仍保留原字段；
  - 损坏的旧日记触发保护提示并停用保存；损坏的心情记录在写入前产生备份；
  - 导航点击后滚动定位正确、吸顶导航变浅、当前章节高亮；
  - `prefers-reduced-motion` 下内容仍然可见；
  - 使用本地 mock DeepSeek 上游验证了 AI 回信的请求、响应、Key 不出现在页面/本地存储、刷新后回信仍可读取。
  - 在 mock 上游返回 401 时，界面显示友好的失败提示，并且之前缓存的回信仍然保留，不会被错误覆盖。
- **未验证**：真实 DeepSeek API 调用（本机没有 `DEEPSEEK_API_KEY`）；配置 Key 后建议先写一封测试手记，确认网络能访问 `api.deepseek.com`。

## GitHub 调研与借鉴

详见 [docs/research.md](docs/research.md)。重点结论：

- 采用 [`motiondivision/motion`](https://github.com/motiondivision/motion)（MIT，`motion@15.0.3`）作为唯一的运行时动效库。
- 参考但不复制：[AI Tamago](https://github.com/ykhli/AI-tamago)（MIT）、[Project AIRI](https://github.com/moeru-ai/airi)（MIT）、[Clawd Pets](https://github.com/abderrahimghazali/clawd-pet)（MIT）、[Adrift](https://github.com/IndieCoderMM/adrift)（MIT）、[baseline](https://github.com/nkalupahana/baseline)（AGPL-3.0）。
- 未采用：[Fluent UI Emoji](https://github.com/microsoft/fluentui-emoji)（MIT，风格不匹配）、[moodtracker](https://github.com/benji6/moodtracker)（许可证不明确）、[shadcn/ui](https://github.com/shadcn-ui/ui)（MIT，第一轮无需引入）。
- 所有页面插画与宠物素材均为原创；字体 Fraunces / Manrope / Noto Serif SC 通过 Fontsource 本地打包，许可证为 SIL OFL 1.1。完整清单见 [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md)。

## 设计边界与安全说明

- SoulPet 是情绪陪伴与自我关怀工具，**不是医疗服务**，不能替代专业心理咨询、诊断或治疗。
- AI 回信由模型生成，可能不准确或不合适；界面明确标注「AI 生成」并提示仅供参考。
- 提示词要求模型在发现自伤/他伤风险时优先关心安全，建议联系当地紧急服务、危机热线或可信任的人；这不能替代真实世界的安全计划。
- 服务端不记录日记正文用于训练或分析；本仓库没有数据库，回信只保存在用户浏览器。
- 如果使用真实的 DeepSeek Key，请自行确认 DeepSeek 的数据处理条款与所在地适用法规；不要将高度敏感信息随意交给任何在线 AI 服务。

## 后续可以做什么

1. 配置真实 DeepSeek Key 并做一次线上回信验收，记录模型延迟与失败率。
2. 增加手记编辑、删除（需二次确认）与导出；在此之前保持不破坏数据的策略。
3. 做账号与加密云同步时，重新评估隐私模型与密钥管理，而不是直接把本地数据明文上传。
4. AI 回信增加流式输出、重新生成与安全审核；继续保留「非 AI」与「AI 生成」的清晰区分。
5. 补充可复现的 Playwright E2E（当前浏览器验证使用仓库外的临时脚本）。

## 许可证

本项目为课程作品，项目自身暂未声明开源许可证。所有第三方依赖、字体与参考项目遵循各自的许可证；详见 [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md) 与 [docs/research.md](docs/research.md)。

---

愿你在心屿，慢一点，也没关系。

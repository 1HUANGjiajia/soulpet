# SoulPet 心屿

> 让每一种情绪，都有一个温柔的回应。

SoulPet（心屿）是一座漂浮在云海上的晨雾花园：云鹿「棉花糖」住在拱门下，守着一间玻璃花房、一棵挂着灯的老树和一片会开花的岛。写下今天的心情，盖上情绪花印；等潮水回来时，也许会带回一封短短的回信。

第一轮的单页「月夜浮岛」已经完成历史使命。本轮将前端整体替换为「晨雾云上花园」四页应用：**首页、日记、历史记录、成长记录**；宠物、场景、排版和所有页面视觉都重新设计，同时保留本地数据、成长公式和 DeepSeek 服务端代理。

![SoulPet 心屿 桌面端首页](docs/screenshots/desktop-home.png)

<p align="center">
  <img src="docs/screenshots/mobile-home.png" width="300" alt="SoulPet 心屿 移动端首页" />
</p>

> 截图使用本地测试数据。完整页面：[首页全页](docs/screenshots/desktop-full.jpg) · [日记](docs/screenshots/desktop-journal.png) · [历史](docs/screenshots/desktop-history.png) · [成长](docs/screenshots/desktop-growth.png) · [移动端首页](docs/screenshots/mobile-home.png) · [移动端日记](docs/screenshots/mobile-journal.png) · [移动端历史](docs/screenshots/mobile-history.png) · [移动端成长](docs/screenshots/mobile-growth.png)。
> 交互截图：[停一停 · 呼吸练习](docs/screenshots/desktop-breathing.png) · [历史手记详情](docs/screenshots/desktop-history-detail.png)。日记页截图中的回信，是本地验证时由真实 DeepSeek 调用生成的测试文本。

## 本轮模板替换汇报

### 1. 最终主模板

没有单一项目能同时满足许可证兼容、React + Vite、视觉气质和 SoulPet 的业务场景，因此采用**组合方案**：

- **主工程 / UI 基础模板**：[satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin)（MIT）。
- **领域多页流程参考**：[Sani-Mohibur/mental-health-tracker](https://github.com/Sani-Mohibur/mental-health-tracker)（MIT）。
- **只作设计思路参考**：[Hala06/MoodSpace](https://github.com/Hala06/MoodSpace)、[sanchi1905/mindease](https://github.com/sanchi1905/mindease)（两者都没有明确的 LICENSE 文件，按无明确授权处理）。

视觉方向不是四个项目中任何一个的换皮，而是本轮全新设计的「晨雾云上花园」。

### 2. 选择理由

- **shadcn-admin**：MIT、维护活跃（调研日 17,370 stars，最新提交 `de00d9a` 2026-12-04），React 19 + Vite + TypeScript + Tailwind CSS 4 + shadcn/ui 控件结构成熟；其 `Button / Input / Textarea / Dialog / Badge` 和 `cn` 工具可以直接迁移。它的后台侧边栏、指标卡和仪表盘外壳与 SoulPet 的产品气质完全不符，所以只取工程层和少量基础控件，视觉全部重写。
- **mental-health-tracker**：MIT、React + Vite + React Router 多页结构与我们需要的「首页 / 日记 / 历史 / 成长」产品流程更接近。它的视觉非常基础（纯色导航、大欢迎标题、纯 textarea、emoji 选择器），只作为多页结构参考；呼吸练习的节奏和暂停/继续思路被重新实现为「停一停」对话框。
- **MoodSpace / mindease**：实际启动后分别是霓虹玻璃风 3D 落地页与依赖 Firebase 配置的后台式界面，许可证也不明确；没有复制任何代码或素材。
- 四个项目的完整实际运行结果、许可证、技术栈和取舍见 [docs/template-research.md](docs/template-research.md)。

### 3. 直接迁移的组件

来自 shadcn-admin（MIT，附来源注释，许可证原文在 `docs/licenses/`）：

- `client/src/components/ui/button.tsx`
- `client/src/components/ui/input.tsx`
- `client/src/components/ui/textarea.tsx`
- `client/src/components/ui/dialog.tsx`
- `client/src/components/ui/badge.tsx`
- `client/src/lib/utils.ts` 的 `cn`
- Tailwind CSS 4 的 CSS 变量主题方式、`components.json` 配置结构、`tw-animate-css`

来自 mental-health-tracker（MIT）：

- 呼吸练习的 4 秒吸气 / 2 秒停留 / 5 秒呼气 / 2 秒停留节奏与暂停/继续交互；在 `client/src/components/layout/BreathPause.tsx` 中用 Radix Dialog、`requestAnimationFrame` 和原创视觉重写。

### 4. 重新设计的部分

- **信息架构**：从单页滚动改为真正多页：`/` 首页、`/journal` 日记、`/history` 历史记录、`/growth` 成长记录，共用顶部导航和移动端底部 Dock。
- **品牌视觉**：暖纸色、晨光、云海、拱门；新品牌标记、favicon、页面文案。
- **宠物与场景**：云鹿「棉花糖」重画（长鹿角、花苞、围巾、邮差包、五种表情、随成长增加花苞）；岛屿、树林、玻璃花房、瀑布、云海、拱门全部重画为原创 SVG + CSS。
- **页面**：晨雾首页、信纸日记与暗色回信面板、带宠物拱窗的历史时间线、五阶段成长藤蔓和七日潮汐、呼吸练习对话框。
- **排版**：Cormorant Garamond（英文/数字）+ Noto Serif SC（中文标题与正文）+ Manrope（界面）；从旧版 Fraunces 换成 Cormorant Garamond。
- **情绪选择**：重做为五枚情绪花朵，中心是原有原创图标，选中时花瓣与光环变化。
- **页面统一**：所有页面共用同一套颜色、字体、眉题、章号、卡片/纸张边缘语言、章节编号、移动端交互和动效。

### 5. 保留的功能

- 今日心情选择与本地持久化（`开心 / 平静 / 疲惫 / 低落 / 烦躁`）。
- 日记保存、草稿自动保存与恢复、字数限制（2000 字）、`Ctrl / ⌘ + Enter` 保存；新增页面卸载时的草稿刷新保存。
- 历史记录搜索、心情筛选、点开阅读完整手记。
- 宠物状态、五种情绪、成长值、等级、阶段、七日潮汐和连续记录。
- 本地存储键保持不变：
  - `soulpet-diaries`
  - `soulpet-moods`
  - `soulpet-diary-draft`
  - `soulpet-echoes`
- 旧日记数组只在前面追加新对象，旧对象及其额外字段保留；损坏数据仍按旧策略保护或备份。
- DeepSeek API 能力：服务端代理、真实回信、连接状态、`checking / ready / unconfigured / unreachable`、AI 内容标注与失败时保留已有回信。

### 6. 修改文件与依赖

**主要新增**

- `client/src/pages/`：`HomePage`、`JournalPage`、`HistoryPage`、`GrowthPage`、`NotFoundPage`
- `client/src/components/art/`：`CloudDeer`、`CompanionPortrait`、`GardenIslandScene`
- `client/src/components/companion/`：`CompanionRail`、`CompanionReply`
- `client/src/components/journal/DiaryComposer.tsx`、`client/src/components/mood/MoodPicker.tsx`
- `client/src/components/layout/`：`PageIntro`、`PageTransition`、`ScrollToTop`、`StorageNotice`、`BreathPause`
- `client/src/app/`：`SoulpetProvider`、`SoulpetContext`、`useSoulpet`
- `client/src/styles/`：`index.css`、`scene.css`、`site.css`、`home.css`、`pages.css`
- `client/src/hooks/useDiaryDraft.ts`、`usePageTitle.ts`
- `docs/template-research.md`、`docs/research-round1.md`、`docs/licenses/`

**主要修改**

- `client/src/App.tsx`、`main.tsx`、`index.html`、`vite.config.ts`、`tsconfig.app.json`、`public/favicon.svg`
- `client/src/lib/moods.ts`（配色与台词调整）、`growth.ts`（阶段名改为花园主题）、`navigation.ts`（路由导航）
- `client/src/components/layout/` 下的站点头部、移动端 Dock、页脚
- `README.md`、`docs/THIRD_PARTY_NOTICES.md`

**新增依赖**

- 运行时：`react-router-dom`、`lucide-react`、`class-variance-authority`、`clsx`、`tailwind-merge`、`@radix-ui/react-dialog`、`@radix-ui/react-slot`、`@fontsource-variable/cormorant-garamond`
- 构建/样式：`tailwindcss`、`@tailwindcss/vite`、`tw-animate-css`
- 移除：`@fontsource-variable/fraunces`（旧版展示字体）

**删除**

- 旧版单页视觉组件：`components/hero/`、旧 `components/journal/` 组件、`components/growth/`、`components/mood/MoodTide`、旧 `components/ui/Icons / Reveal / SectionIntro`、旧全局 CSS 和滚动监听 `useActiveSection`。

### 7. 运行验证结果

见下方「验证记录」。本轮验证覆盖了旧日记数据、草稿、真实 DeepSeek 回信、未配置状态、401 失败状态、呼吸对话框、移动端导航和 320–1440 五个宽度。

## 视觉与页面

### 首页 `/`

- 沉浸式晨雾花园：拱门、晨光、云海、花园浮岛、老树、玻璃花房、瀑布和云鹿。
- 主标题「今天的心情，会在岛上开花。」；情绪花朵、写一封信和翻阅来信入口。
- 宠物纸签显示名字、状态、当前低语、等级与成长值。
- 下方「岛上的三扇门」用真实数据展示最近一封信、成长等级等。

### 日记 `/journal`

- 左侧信纸：日期、情绪花印、情绪选择、编辑区、字数、草稿状态、隐私提示。
- 右侧「棉花糖的回信」暗色面板：最新手记、连接状态、真实回信的请求与缓存显示。
- 未配置 / 不可达时明确显示说明，不出现发送按钮，并保留标有「非 AI」的自问提示。

### 历史 `/history`

- 左侧宠物拱窗与状态；右侧搜索、心情筛选、按时间排列的来信。
- 点击任意来信打开 Dialog，阅读完整内容；有回信时显示缓存回信。
- 首次使用和筛选无结果有各自的空状态。

### 成长 `/growth`

- 左侧宠物拱窗；右侧 Lv. / 阶段 / 当前进度。
- 五个成长阶段的藤蔓节点；收好的信、有心情的日子、连续记录；最近七天潮汐。
- 成长公式公开：每一封信 +12，每一个有心情的日子 +4，每 100 升一级。

### 其他

- 404 页、存储警告、页面标题、移动端 Dock、跳至主要内容链接、`aria-*` 状态与 `prefers-reduced-motion` 支持。

## 快速开始

### 环境

- Node.js >= 22.12（本轮在 Node 22.23.5 / npm 10.9.9 上验证）
- 现代浏览器（Edge / Chrome / Safari / Firefox）

### 安装

```powershell
npm install
npm run setup
```

### 配置 DeepSeek（可选）

```powershell
Copy-Item server\.env.example server\.env
```

编辑 `server\.env`：

```dotenv
DEEPSEEK_API_KEY=你的真实密钥
DEEPSEEK_MODEL=deepseek-flash
```

密钥只保存在服务端；不要写入 `client/`，不要使用 `VITE_` 前缀，也不要提交 `server/.env`。`.gitignore` 已忽略 `.env`，只提交不带密钥的 `.env.example`。

### 开发运行

```powershell
npm run dev
```

- 前端：<http://127.0.0.1:5173>
- API：<http://127.0.0.1:8787>
- 也可以分别运行 `npm run dev:api` 和 `npm run dev:web`。

### 生产构建

```powershell
npm run build
npm start
```

打开 <http://127.0.0.1:8787>。Express 同时提供构建后的 `client/dist` 与 API，并对 SPA 路由进行回退。

## DeepSeek 与数据边界

- `GET /api/companion/status`：是否已配置、服务商、当前模型；不返回 Key。
- `POST /api/companion/reply`：请求体 `{ "content": "...", "mood": "..." }`；由服务端调用 DeepSeek。
- 只有用户点击「请棉花糖回信」时，最新一篇手记才会被发送；不会自动上传全部日记。
- AI 回信写入 `soulpet-echoes` 缓存；刷新后仍可读。
- 手记、心情、草稿与回信都在当前浏览器 `localStorage`；没有登录、云同步或跨设备同步。
- SoulPet 不是医疗服务，不能替代专业心理咨询；AI 生成内容仅供参考。

## 验证记录（本轮）

- `npm run lint`：通过。
- `npm run build`：通过（TypeScript + Vite 生产构建）。
- 生产模式：用独立端口启动 `server` 后，`/`、`/journal`、`/history`、`/growth` 均返回 SPA 的 `index.html`（HTTP 200），`/api/companion/status` 正常返回 JSON。
- `npm test`：服务端测试通过（7 个用例）。
- Playwright + 本机 Edge 自动化（测试脚本位于仓库外的临时目录）：
  - **55/55 项检查通过**。
  - 验证旧格式 `soulpet-diaries` 条目在历史页显示；保存新日记后旧对象及额外字段仍保留。
  - 验证心情点击、刷新后恢复、宠物台词变化。
  - 验证草稿自动保存、立即导航时保存、保存后清理。
  - 验证真实 DeepSeek 回信能显示并写入 `soulpet-echoes`。
  - 验证模拟 401 时显示错误且保留已有缓存回信。
  - 验证未配置状态不显示发送按钮并显示配置说明。
  - 验证呼吸对话框可打开、阶段会推进、可暂停。
  - 验证 320 / 360 / 768 / 1024 / 1440 五个宽度、四个路由均无横向溢出。
  - 验证桌面顶部导航与移动端底部 Dock 均可导航。
- 本轮已使用本机 `server/.env` 中的真实 DeepSeek Key 完成一次回信调用并验证成功；不会在文档、日志或前端中输出 Key。

## 项目结构

```text
soulpet/
├─ client/
│  ├─ public/favicon.svg
│  ├─ components.json             # shadcn 风格配置
│  ├─ src/
│  │  ├─ app/                     # Soulpet 数据上下文
│  │  ├─ components/
│  │  │  ├─ art/                  # 云鹿、拱窗、花园场景、情绪图标
│  │  │  ├─ brand/                # 品牌标记
│  │  │  ├─ companion/            # 回信面板、宠物侧栏
│  │  │  ├─ journal/              # 信纸编辑器
│  │  │  ├─ layout/               # 站点壳层、导航、呼吸练习
│  │  │  ├─ mood/                 # 情绪花朵
│  │  │  └─ ui/                   # shadcn 风格基础控件
│  │  ├─ hooks/                   # 数据、连接、草稿、标题
│  │  ├─ lib/                     # 日期、情绪、成长、存储、导航、工具
│  │  ├─ pages/                   # 首页、日记、历史、成长、404
│  │  ├─ styles/                  # Tailwind 与各页面样式
│  │  ├─ App.tsx
│  │  ├─ main.tsx
│  │  └─ types.ts
│  ├─ vite.config.ts              # Vite + Tailwind + /api 代理
│  └─ package.json
├─ server/
│  ├─ src/                        # Express API、提示词、DeepSeek 调用
│  ├─ test/app.test.js
│  └─ .env.example
├─ docs/
│  ├─ template-research.md        # 本轮模板调研与决策
│  ├─ research-round1.md          # 第一轮历史调研
│  ├─ THIRD_PARTY_NOTICES.md
│  ├─ licenses/                   # 直接来源项目许可证
│  └─ screenshots/
├─ package.json
└─ README.md
```

## 第三方来源与许可证

- 本项目为课程作品，项目自身暂未声明开源许可证。
- 直接迁移自 shadcn-admin（MIT）与 mental-health-tracker（MIT），许可证见 `docs/licenses/`。
- MoodSpace、mindease 仅作只读参考，未复制代码或素材。
- 所有本轮插画、宠物、场景、品牌标记均为原创 SVG / CSS。
- 完整清单见 [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md)。

## 设计边界

- SoulPet 是情绪陪伴与自我关怀工具，不是治疗或诊断服务。
- AI 生成内容可能不准确或不适；界面明确标注「AI 生成」，并提示仅供参考。
- 如果正在经历危机，请立即联系当地紧急服务或可信任的人。
- 请勿在公共电脑上写入不希望留下的内容。

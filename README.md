# SoulPet 心屿

> 把今天的心事，轻轻放进潮汐。

SoulPet（心屿）是一座只在蓝调时刻亮灯的夜光浮岛。云鲸信使「棉花糖」在月潮上空慢慢游动，脊背上亮着细小的星座；你选一种今日潮色、写一封给今天的信，潮水会带回一封短短的回信。

本轮（2026-12-18）把整体视觉从上一版「晨雾云上花园」重做为 **「蓝调潮汐 · 夜光浮岛」**：深海靛青、海玻璃与月光琥珀的色彩系统，站酷小薇展示字，月轮潮光品牌标记，云鲸棉花糖，整幅夜海浮岛场景，以及直接承载「选情绪 → 写日记 → 收好 → 请棉花糖回信 → 看成长」的首页。功能、本地存储键、成长公式与 DeepSeek 服务端代理全部保留。

![SoulPet 心屿 桌面端首页](docs/screenshots/desktop-home.png)

<p align="center">
  <img src="docs/screenshots/mobile-home.png" width="300" alt="SoulPet 心屿 移动端首页" />
</p>

> 截图使用本地测试数据；回信示例来自本地验证时的真实 DeepSeek 调用。
> 完整页面：[首页全页](docs/screenshots/desktop-full.jpg) · [日记首页](docs/screenshots/desktop-journal.png) · [历史](docs/screenshots/desktop-history.png) · [成长](docs/screenshots/desktop-growth.png) · [移动端首页](docs/screenshots/mobile-home.png) · [移动端日记](docs/screenshots/mobile-journal.png) · [移动端历史](docs/screenshots/mobile-history.png) · [移动端成长](docs/screenshots/mobile-growth.png)。
> 细节与交互：[今日潮汐](docs/screenshots/desktop-mood.png) · [信纸与回信](docs/screenshots/desktop-reply.png) · [日记页编辑区](docs/screenshots/desktop-journal-editor.png) · [成长数据](docs/screenshots/desktop-growth-stats.png) · [历史手记详情](docs/screenshots/desktop-history-detail.png) · [停一停 · 呼吸练习](docs/screenshots/desktop-breathing.png)。

## 视觉方向：蓝调潮汐 · 夜光浮岛

| 维度 | 选择 |
| --- | --- |
| 色彩 | 夜海 `#071923` / 深潮 `#0e2b36` / 潟湖 `#14515a` / 海玻璃 `#8fc7bc` / 盐雾纸 `#edf2ec` / 月光琥珀 `#f0d09a`；珊瑚只留给「烦躁」与错误提示 |
| 字体 | 展示：ZCOOL XiaoWei（站酷小薇）；信纸标题：阿里妈妈刀隶体；正文：Noto Serif SC；拉丁展示与大数字：Cormorant Garamond；界面：Manrope + 系统中文 |
| 版式 | 整幅色场、细线分栏、编辑式引题；重要面板只在斜对角做大圆角（「潮汐切角」），不做后台卡片与指标卡堆叠 |
| 场景 | 月潮浮岛满幅主场景，桌面作为英雄背景、移动端收为独立场景窗；云鲸肖像贯穿回信、同行者护照、404 与子页暗纹 |
| 宠物 | 云鲸「棉花糖」：闭眼、珍珠白身体、海玻璃半透明鳍；心情决定光晕与低语，成长等级点亮脊背 1–5 颗星 |
| 动效 | 场景 30s 呼吸、光晕 7s 明暗、星点交错闪烁、潮位管 0.75s 涨落、页面淡入与对话框缩放；全面尊重 `prefers-reduced-motion` |

完整的 token、版式线框、两遍法自检、字形修正与两张定制插画的英文提示词见 **[docs/design-system.md](docs/design-system.md)**。

## 页面

### 首页 `/`

- **蓝调时刻英雄**：满幅浮岛与云鲸场景，主标题「把今天的心事，轻轻放进潮汐。」；主按钮「写下今天」直达信纸，次按钮「听棉花糖回信」直达回信面板；底部玻璃状态条展示棉花糖的名字、在线状态、随心情变化的低语、等级、阶段与成长值进度。
- **今日潮汐**：五支潮位管对应开心 / 平静 / 疲惫 / 低落 / 烦躁；点选后水位升起，左侧大字、英文、情绪台词、章节环境光与全站潮色同步变化，并立即写入本地。
- **信纸与回信**：左侧横线信纸可直接编辑、自动保存草稿、显示字数与快捷保存提示；点「收好这封信」后右侧立刻读取最新一篇，可点「请棉花糖回信」并获得真实 DeepSeek 回信。空邮袋、加载中、未配置、离线、失败与已缓存回信各有独立状态。
- **一起游过的海域**：等级、阶段、当前成长值进度条、收好的信 / 有心情的日子 / 连续记录三个真实数字，以及最近七天潮汐。
- **收束与页脚**：诗意收束「岛不催你靠岸。」与全站导航、数据边界说明。

### 日记 `/journal`

独立的写信页：左侧信纸额外提供五枚情绪印章（适合直接来写日记的人），右侧为同样的回信面板；草稿与首页共用，跨页不丢。

### 历史 `/history`

左侧深色「同行者护照」（云鲸肖像、当前低语与成长值）；右侧按时间倒序的来信列表、关键词搜索、潮色筛选和「有回音」标记。点击任意来信打开无障碍 Dialog 阅读全文与缓存回信；首次使用与筛选无结果各有可操作的空状态。

### 成长 `/growth`

左侧同行者护照；右侧当前等级与阶段、五站「慢慢亮起的航线」（初醒的潮汐 → 微光浮游 → 半湾月潮 → 星群回游 → 整片心海）、三个统计数字与最近七天潮汐面板。

### 其他

- 404 页、呼吸练习「停一停」（4s 吸气 / 2s 停留 / 5s 呼气 / 2s 停留，可暂停继续）、本地存储警告、页面标题、移动端底部玻璃 Dock、跳至主要内容链接与 `aria-*` 状态。
- 桌面顶部导航与移动端 Dock 均为四项：岛屿、日记、历史、成长。

## 保留的功能与数据

- 今日心情（`开心 / 平静 / 疲惫 / 低落 / 烦躁`）本地持久化，宠物台词、印章与光晕同步。
- 日记保存、草稿自动保存与恢复、2000 字上限、`Ctrl / ⌘ + Enter` 保存、离开页面时刷新保存草稿。
- 历史搜索、心情筛选、阅读完整手记与缓存回信。
- 成长值、等级、阶段、连续记录与七日潮汐；公式不变：每封信 +12，每一个有心情的日子 +4，每累计 100 升一级。
- 本地存储键保持不变：`soulpet-diaries`、`soulpet-moods`、`soulpet-diary-draft`、`soulpet-echoes`。
- 旧日记仍在数组前面追加，旧对象及额外字段保留；损坏数据继续保护或备份。
- DeepSeek 代理：`checking / ready / unconfigured / unreachable` 四态、AI 内容标注、失败时保留已有回信、仅点击按钮才发送最新一篇。

## 快速开始

### 环境

- Node.js >= 22.12（本轮在 Node 22.23.4 / npm 10.9.9 上验证）
- 现代浏览器（Edge / Chrome / Safari / Firefox；使用 `color-mix()`、`backdrop-filter` 与 `field-sizing` 渐进增强）

### 安装与配置

```powershell
npm install
npm run setup
Copy-Item server\.env.example server\.env
```

编辑 `server\.env`，填入 `DEEPSEEK_API_KEY`（模型默认 `deepseek-flash`）。密钥只保存在服务端，不要写入 `client/`，不要使用 `VITE_` 前缀，也不要提交 `server/.env`。

### 开发运行

```powershell
npm run dev
```

- 前端：<http://127.0.0.1:5173>
- API：<http://127.0.0.1:8787>

### 生产构建

```powershell
npm run build
npm start
```

打开 <http://127.0.0.1:8787>。Express 同时提供构建后的 `client/dist` 与 API，并对 SPA 路由回退。

## DeepSeek 与数据边界

- `GET /api/companion/status`：是否已配置、服务商与当前模型；不返回 Key。
- `POST /api/companion/reply`：请求体 `{ "content": "...", "mood": "..." }`；由服务端调用 DeepSeek。
- 只有用户点击「请棉花糖回信」时，最新一篇手记才会被发送；不会自动上传全部日记。
- 手记、心情、草稿与回信都在当前浏览器 `localStorage`；没有登录、云同步或跨设备同步。
- SoulPet 不是医疗服务，不能替代专业心理咨询；AI 生成内容仅供参考。如处于危机中，请立即联系当地紧急服务或可信任的人。

## 本轮验证记录（2026-12-18）

- `npm run lint`：通过。
- `npm run build`：通过（TypeScript + Vite 生产构建；`dist/art/` 已包含两张 WebP 插画）。
- `npm test`：服务端测试 7/7 通过。
- 浏览器端验收（Playwright + 本机 Edge，测试脚本位于仓库外）：
  - **32/32 项交互检查通过**，覆盖桌面 1440×900 与手机 390×844。
  - 首页空状态：未选心情时显示默认低语，成长统计为 0；点选「开心」后大字、台词、光晕与本地 `soulpet-moods` 同步。
  - 草稿自动保存、保存按钮启用、保存后读取到最新手记与当日心情、草稿清理、成长统计从 0 更新为 1 封 / 1 天。
  - 首页真实 DeepSeek 回信返回并渲染 169 字，写入 `soulpet-echoes`；历史页可搜索、可打开手记 Dialog 并读到回信。
  - 模拟未配置与离线状态：分别显示「信使未配置」「信使离线」说明与非 AI 自问，不出现发送按钮。
  - 呼吸对话框可打开、暂停 / 继续与关闭；移动端 Dock 可完成首页 → 日记 → 历史导航，并成功选印章、保存日记。
  - 5 个路由在 1440 / 390 / 320 宽度下 `document.scrollWidth === innerWidth`，无横向溢出、无页面运行时错误。
- 自动无障碍扫描（axe-core，WCAG 2 A/AA + 2.1 AA）：首页、日记、历史、成长（桌面）与首页（手机）均 **0 项违规**。
- 视觉核对：桌面与移动端、320px 窄屏截图均已人工查看并修正标题断行、ZCOOL 标点与「回」字字形、页脚换行与移动端状态条位置。

## 项目结构

```text
soulpet/
├─ client/
│  ├─ public/
│  │  ├─ favicon.svg                  # 月轮潮光标记
│  │  └─ art/                         # island-hero.webp · companion-whale.webp
│  ├─ src/
│  │  ├─ app/                         # Soulpet 数据上下文
│  │  ├─ components/
│  │  │  ├─ art/CompanionPortrait.tsx # 云鲸肖像（光晕 + 等级星点）
│  │  │  ├─ brand/BrandMark.tsx       # 品牌标记
│  │  │  ├─ companion/                # CompanionReply · CompanionRail
│  │  │  ├─ growth/TideWeek.tsx       # 七日潮汐
│  │  │  ├─ journal/DiaryComposer.tsx # 横线信纸编辑器
│  │  │  ├─ layout/                   # 站点头尾、导航、Dock、PageIntro、呼吸练习
│  │  │  ├─ mood/                     # MoodPicker（潮位管 / 纸面印章）· MoodGlyph
│  │  │  └─ ui/                       # Button / Dialog / Input / Textarea / Badge / DisplayText
│  │  ├─ hooks/                       # 数据、连接、草稿、标题
│  │  ├─ lib/                         # 日期、情绪、成长、存储、导航、工具
│  │  ├─ pages/                       # Home · Journal · History · Growth · NotFound
│  │  ├─ styles/                      # index（token/控件/弹层）· scene · site · home · pages
│  │  ├─ App.tsx · main.tsx · types.ts
│  ├─ vite.config.ts
│  └─ package.json
├─ server/
│  ├─ src/                            # Express API、云鲸提示词、DeepSeek 调用
│  └─ test/app.test.js
├─ docs/
│  ├─ design-system.md                # 本轮设计系统、线框、插画提示词与自检
│  ├─ THIRD_PARTY_NOTICES.md
│  ├─ template-research.md · research-round1.md
│  ├─ licenses/
│  └─ screenshots/
├─ package.json
└─ README.md
```

## 第三方来源与许可证

- 本项目为课程作品，项目自身暂未声明开源许可证。
- 控件结构与 `cn` 工具迁移自 [satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin)（MIT）；呼吸节奏参考 [Sani-Mohibur/mental-health-tracker](https://github.com/Sani-Mohibur/mental-health-tracker)（MIT）。许可证见 `docs/licenses/`。
- 字体：ZCOOL XiaoWei、Noto Serif SC、Cormorant Garamond、Manrope，均为 SIL OFL 1.1，通过 Fontsource 本地打包；信纸标题另用阿里妈妈刀隶体（阿里妈妈字体法律声明，免费商用、允许嵌入，文件随 `client/public/fonts/` 本地打包）。
- 两张主视觉插画为本项目通过 ImageGen 生成的专属素材；品牌标记、潮位管、信纸、星点与全部版式为原创 SVG / CSS。AI 生成素材如需商业发布，请按平台条款自行确认版权规范。
- 完整清单见 [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md)。

## 设计边界

- SoulPet 是情绪陪伴与自我关怀工具，不是治疗或诊断服务。
- AI 生成内容可能不准确或不适；界面明确标注「AI 生成」，并提示仅供参考。
- 如果正在经历危机，请立即联系当地紧急服务或可信任的人。
- 请勿在公共电脑上写入不希望留下的内容。

# 模板替换调研与决策（第二轮）

调研日期：2026-12-18

本轮不是继续修改「月夜浮岛」单页，而是重新选择工程模板和视觉方向。四个候选项目都进行了**浅克隆、源码与 package.json 检查、许可证核对、本地安装并实际启动**，再用 Playwright + 本机 Edge 打开真实页面截图。下列信息是调研当日的快照。

## 结论

**没有一个候选项目能同时满足「许可证兼容、React + Vite、视觉气质、SoulPet 的日记/心情业务」这四个条件。**

最终采用组合方案：

- **主工程与 UI 基础模板：[satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin)**（MIT）。采用其 React 19 + Vite + TypeScript + Tailwind CSS 4 的工程层、shadcn 风格控件和主题变量方式；不使用它的后台仪表盘外壳、侧边栏、表格和图表。
- **领域多页流程参考：[Sani-Mohibur/mental-health-tracker](https://github.com/Sani-Mohibur/mental-health-tracker)**（MIT）。参考它的 React Router 多页产品流程；把其中的呼吸练习节奏（4 秒吸气 / 2 秒停留 / 4 秒呼气 / 2 秒停留、可暂停继续）重新实现为「停一停」对话框。
- **只做设计思路参考、不复制代码和素材：[Hala06/MoodSpace](https://github.com/Hala06/MoodSpace)、[sanchi1905/mindease](https://github.com/sanchi1905/mindease)**。两者仓库都没有明确的 LICENSE 文件（GitHub API 许可证字段为空），按无明确授权处理。

**视觉方向不是四个项目中的任一个的换皮。** 本轮重新设计了「晨雾云上花园 / Dawn Cloud Garden」：暖纸色、晨光、云海、拱门、玻璃花房、老树、瀑布和一只云鹿「棉花糖」。字体从旧版 Fraunces 改为 Cormorant Garamond + Noto Serif SC + Manrope；场景、宠物、情绪花朵、拱窗、品牌标记和全部页面版式均为本轮原创 SVG / CSS 重做。

## 四个项目的实际核查

| 项目 | 许可证 / 维护快照 | 技术栈 | 实际运行与源码结论 | 本轮取舍 |
| --- | --- | --- | --- | --- |
| [Hala06/MoodSpace](https://github.com/Hala06/MoodSpace) | 无 LICENSE 文件；0 stars；最新提交 `5b97129`，2025-10-26 | React 19、Vite 7、Tailwind 4、React Router 7、Three.js / @react-three/fiber / drei、framer-motion、recharts | 落地页是深色霓虹玻璃风，巨大 3D 球体/菱形；首页含「10k+ Active Users」「95% Feel Better」等无来源数据；游客仪表盘和 journal 是通用指标卡、emoji 与演示日记。安装后 npm 报告 23 个漏洞。 | **不采用**。无许可证，不能复制代码/素材；视觉是典型的紫色霓虹渐变 + glassmorphism，不符合「避免廉价渐变、避免后台感」的要求。仅保留「沉浸场景 + AI 陪伴」的抽象思路。 |
| [sanchi1905/mindease](https://github.com/sanchi1905/mindease) | 无 LICENSE 文件；0 stars；最新提交 `c7d4f79`，2026-01-06 | React 18、Vite 7、Tailwind 3、Firebase 12、framer-motion、react-router-dom、recharts | 第一次 `npm install` 报 `Cannot read properties of null (reading 'edgesOut')`，加 `--legacy-peer-deps` 才装完；启动后页面空白，控制台为 `Firebase: Error (auth/invalid-api-key)`。`MainLayout` 是标准后台式侧边导航 + 玻璃拟态；MoodTracker 使用 emoji 和紫粉蓝渐变。 | **不采用**。无许可证；强依赖 Firebase Auth 配置才能运行；页面与组件规模和 SoulPet 不匹配。只参考了功能分组与页面覆盖范围，没有复制代码或素材。 |
| [Sani-Mohibur/mental-health-tracker](https://github.com/Sani-Mohibur/mental-health-tracker) | MIT；LICENSE 版权 2025 Mohibur Rahman Sani；1 star；最新提交 `27f6f1c`，2025-07-07 | React 19、Vite 7、Tailwind 4、framer-motion、react-router-dom 7、recharts、lottie-react | 可运行，但页面基础：纯色顶部导航、巨大的 “Welcome to Mental Health Tracker”、三张 pastel 操作卡；日记是纯 textarea；心情页是 emoji 横排 + 折线图，没有统一容器；呼吸练习是蓝色圆形。安装后 npm 报告 20 个漏洞。本地存储键为 `mood-history`、`journal-history`。 | **采用为领域结构与呼吸练习参考**。许可证兼容、React + Vite + React Router 结构适合「首页 / 日记 / 历史 / 成长」的多页产品流程；视觉基础很弱，不能直接沿用。 |
| [satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin) | MIT；LICENSE 版权 2024 Sat Naing；17,370 stars；最新提交 `de00d9a`，2026-12-04 | React 19.2.5、Vite 8.1.6、TypeScript 6、Tailwind CSS 4.2.2、shadcn/ui（new-york）、Radix、TanStack Router/Query/Table、Zustand、Vitest | 本地安装并运行成功；实际页面是成熟、干净的经典后台 Dashboard：左侧 sidebar、顶部 tabs、四个指标卡、柱状图和最近销售列表。技术和可访问性基础好，但完全没有宠物、疗愈与场景感。 | **采用为主工程/UI 基础模板**。只取工程层和少量基础控件，彻底舍弃后台壳体与数据看板视觉，视觉重新设计。 |

### 许可证处理

- `satnaing/shadcn-admin`：MIT，许可证原文保留在 [docs/licenses/shadcn-admin-LICENSE.txt](./licenses/shadcn-admin-LICENSE.txt)。
- `Sani-Mohibur/mental-health-tracker`：MIT，许可证原文保留在 [docs/licenses/mental-health-tracker-LICENSE.txt](./licenses/mental-health-tracker-LICENSE.txt)。
- `MoodSpace`、`mindease`：作为产品/视觉反例与只读参考，没有把其源码、图片、插画或 CSS 复制进本项目。

## 直接迁移与本轮重设计

### 直接迁移自 shadcn-admin

- `client/src/components/ui/button.tsx`
- `client/src/components/ui/input.tsx`
- `client/src/components/ui/textarea.tsx`
- `client/src/components/ui/dialog.tsx`
- `client/src/components/ui/badge.tsx`
- `client/src/lib/utils.ts` 的 `cn` 工具
- Tailwind CSS 4 的设计令牌 / CSS 变量方式、`components.json` 配置结构、`tw-animate-css` 动画基础

这些文件保留了源码来源注释；统一按 SoulPet 的色板、字体、圆角和交互状态重写了主题样式。

### 直接迁移自 mental-health-tracker（重写实现）

- `client/src/components/layout/BreathPause.tsx`：迁移并重写了呼吸阶段顺序（吸气 4 秒 / 停留 2 秒 / 呼气 5 秒 / 停留 2 秒）和暂停/继续交互；改用可访问的 Dialog、`requestAnimationFrame` 和原创圆形视觉，不再使用原项目的蓝色圆形组件。

### 本轮重新设计的部分

- 多页路由和应用壳层：`/`、`/journal`、`/history`、`/growth`，共用顶部导航、移动端底部 Dock、页脚、存储提醒和页面切换动画。
- 全部页面视觉：PageIntro、晨雾首页、岛屿与云鹿场景、情绪花朵、日记信纸、AI 回信暗色面板、历史时间线、成长藤蔓、七日潮汐、404。
- 品牌资产：`BrandMark`、favicon、页面标题与文案。
- 字体：Cormorant Garamond + Noto Serif SC + Manrope。
- 所有原创 SVG：`CloudDeer`、`CompanionPortrait`、`GardenIslandScene`、`MoodGlyph` 以及 CSS 场景动效。
- 与视觉强耦合的页面组件：`MoodPicker`、`DiaryComposer`、`CompanionReply`、`CompanionRail`、`Archive` 时间线、`GrowthTrellis` 等。

## 视觉决策

- **主场景**：漂浮在云海上的晨光花园。拱门作视觉母题，云鹿站在拱门下，老树、玻璃花房、瀑布、花朵和菜园般的浮岛构成主体。
- **宠物**：从旧的圆脸兔子改为云鹿「棉花糖」。鹿角随成长阶段增加花苞/光点，悬浮邮差包、围巾和眼神随心情变化；整体保留柔和、治愈，但通过长腿、鹿角、低饱和配色和 Cormorant 字体避免儿童卡通感。
- **页面结构**：首页是沉浸式场景；日记页是一张展开的信纸 + 一块「信使回信」的暗色小房间；历史页保留宠物拱窗与信件时间线；成长页用一根五阶段的藤与七日潮汐，而不是指标卡 Dashboard。
- **排版**：大号中文衬线标题、细小的拉丁大写眉题、Cormorant 斜体数字与英文副标；避免过多圆角卡片和大面积玻璃拟态。
- **动效**：页面淡入、花朵旋转高亮、云和花瓣漂移、鹿的呼吸与鹿角花苞闪烁、萤火虫、回信出现；全局支持 `prefers-reduced-motion`。

## 功能是否保留

模板替换没有改动业务数据和 DeepSeek 链路：

- `soulpet-diaries`、`soulpet-moods`、`soulpet-diary-draft`、`soulpet-echoes` 四个键继续使用。
- 旧日记对象会追加保留，不覆盖其额外字段；损坏的数据仍会保护原内容并生成备份。
- 心情仍为 `开心 / 平静 / 疲惫 / 低落 / 烦躁`，选择会写入本机。
- 草稿自动保存改为 650ms 防抖，并在页面卸载时立即保存剩余草稿。
- 成长值公式、等级、阶段、七日潮汐、连续天数仍全部由真实记录推导。
- AI 连接状态仍为 `checking / ready / unconfigured / unreachable`；未配置或离线时不出现发送按钮，并显示标有「非 AI」的自问提示。

详细实现说明、运行方式与验证记录见根目录 [README.md](../README.md)，第三方依赖与直接来源见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。

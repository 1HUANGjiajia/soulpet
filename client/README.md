# SoulPet 心屿 · client

SoulPet 的 React + Vite + TypeScript 前端。完整项目说明、快速开始、数据模型与验证记录请见仓库根目录的 [README.md](../README.md)。

常用命令（在本目录执行）：

```powershell
npm run dev      # 启动 Vite，/api 代理到 127.0.0.1:8787
npm run build    # tsc -b && vite build
npm run lint     # ESLint
```

推荐从根目录执行 `npm run dev`，它会同时启动 API 与 Vite；只启动本目录时，AI 回信区会诚实显示为「信使离线」。

页面入口设计：

- `src/App.tsx`：组合页面；首页 `/` 是沉浸式潮汐流程，不渲染站点头尾与移动端 Dock，其余路由保持原样。
- `src/pages/HomePage.tsx`：`cover → mood → write → reply` 四步状态机；另有独立的 `archiveOpen` 与 `dashboardOpen` 状态，分别用于「往日来信」和「数据看板」全屏覆盖页。只做状态切换，不新增路由，不请求 API / AI。
- `src/components/tide/`：四步页面、静态封面、固定夜海星光层、水波按钮与流程进度条；其中 `TideArchive.tsx` 是往日来信页，支持查看 / 收起对应回信、经确认删除单封信（复用现有 Dialog 与 `deleteEntry`）；`TideDashboard.tsx` 是数据看板页，按最近 7 天展示本地信件统计与纯 CSS 柱状图。
- `src/components/tide/TideCover.tsx`：封面主按钮旁新增小号半透明的「往日来信」「数据看板」两枚入口，不改封面鲸鱼动画。
- `src/styles/tide-flow.css`：四步流程样式；复用 `.home-hero`、`.tide-stage`、`.diary-composer` 与既有设计 token。
- `src/styles/tide-archive.css`：往日来信覆盖页、信件卡片、封面小按钮、回信展开区与删除确认弹窗的新增样式。
- `src/styles/tide-dashboard.css`：数据看板入口、静态夜海背景、统计卡、情绪次数与 7 天柱状图的专属样式。
- `src/lib/tideReply.ts` 与 `src/lib/tideFlow.ts`：本地假回信生成与流程标题/进度定义。
- `src/lib/tideArchive.ts`：读取现有 `soulpet-diaries`、收好信时追加同结构记录并把假回信存入 `soulpet-tide-replies`、按信件 id 合并读取旧 `soulpet-echoes` 回信、删除对应假回信、本地日期时间格式化。
- `src/lib/tideDashboard.ts`：只读 `soulpet-diaries` 的最近 7 天统计（固定日期窗口、每日信件数、有记录天数、情绪次数与未记录数量），以及对应单元测试。
- `src/components/mood/`：潮色定义与图形。
- `src/components/journal/`：独立日记页的信纸编辑器、AI 回信面板（`/journal` 仍保留）。
- `src/components/growth/`：成长环、指标与七日潮汐。
- `src/lib/` 与 `src/hooks/`：本地数据、日期、心情配置、成长公式与连接状态。


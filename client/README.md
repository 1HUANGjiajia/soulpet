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

- `src/App.tsx` 只负责组合页面。
- `src/components/hero/`：Hero、原创岛屿场景与棉花糖 SVG。
- `src/components/mood/`：今日情绪。
- `src/components/journal/`：信纸编辑器、归档、AI 回信面板。
- `src/components/growth/`：成长环、指标与七日潮汐。
- `src/lib/` 与 `src/hooks/`：本地数据、日期、心情配置、成长公式与连接状态。


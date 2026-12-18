# 第三方依赖、迁移来源与许可证说明

本项目为课程作品，项目自身暂未声明开源许可证。以下为本轮直接使用或直接迁移的主要第三方依赖、字体与代码来源；间接依赖的许可证以各自 `node_modules` 中的 LICENSE 为准。

## 运行时依赖

| 依赖 | 实际安装版本 | 许可证 | 用途 |
| --- | --- | --- | --- |
| react / react-dom | 19.3.1 | MIT | UI 运行时 |
| react-router-dom | 7.18.8 | MIT | 多页路由（首页 / 日记 / 历史 / 成长） |
| motion | 15.0.3 | MIT | 页面入场与交互过渡 |
| lucide-react | 1.94.0 | ISC | 界面线性图标 |
| @radix-ui/react-dialog | 1.3.6 | MIT | 无障碍对话框基础（历史详情、呼吸练习） |
| @radix-ui/react-slot | 1.5.4 | MIT | Button / Badge 的 `asChild` 组合 |
| class-variance-authority | 0.7.1 | Apache-2.0 | 控件变体 |
| clsx | 2.1.1 | MIT | 类名拼接 |
| tailwind-merge | 3.7.3 | MIT | Tailwind 类名合并 |
| tailwindcss / @tailwindcss/vite | 4.3.5 | MIT | 样式工具链 |
| tw-animate-css | 1.5.0 | MIT | Radix 状态动画工具类 |
| @fontsource-variable/cormorant-garamond | 5.3.1 | SIL OFL 1.1 | 英文展示字体 |
| @fontsource-variable/manrope | 5.3.2 | SIL OFL 1.1 | 界面正文与标签 |
| @fontsource-variable/noto-serif-sc | 5.3.2 | SIL OFL 1.1 | 中文正文、回信与信纸 |
| @fontsource/zcool-xiaowei | 5.3.1 | SIL OFL 1.1 | 中文展示标题（站酷小薇） |
| express | 5.3.0 | MIT | 服务端 API 与静态资源 |
| vitest | 5.1.2 | MIT | 仅开发：客户端核心逻辑单元测试（`npm test --prefix client`） |
| dotenv | 18.0.10 | BSD-2-Clause | 读取 `server/.env` |

## 根目录与构建工具

| 依赖 | 实际安装版本 | 许可证 | 用途 |
| --- | --- | --- | --- |
| concurrently | 10.1.0 | MIT | 同时运行 API 与 Vite 开发服务器 |
| vite | 8.4.4 | MIT | 前端构建 |
| typescript | 6.0.3 | Apache-2.0 | 类型检查 |
| @vitejs/plugin-react | 6.3.1 | MIT | React Vite 插件 |
| eslint | 10.17.0 | MIT | 前端代码检查 |
| typescript-eslint | 8.76.0 | MIT | TypeScript ESLint 规则 |
| eslint-plugin-react-hooks | 7.1.1 | MIT | React Hooks 规则 |
| eslint-plugin-react-refresh | 0.5.8 | MIT | Fast Refresh 规则 |
| @eslint/js | 10.0.1 | MIT | ESLint 基础规则 |
| globals | 17.15.0 | MIT | 全局变量配置 |
| @types/react / @types/react-dom / @types/node | 19.3.4 / 19.3.0 / 26.6.12 | MIT | 类型声明 |

## 直接迁移的源码

### shadcn-admin（MIT）

来源：[satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin)。直接迁移其组件结构与 `cn` 工具，并在 2026-12-18 的「蓝调潮汐」重设计中把视觉层改写为项目原生 CSS 类：

- `client/src/components/ui/button.tsx`
- `client/src/components/ui/input.tsx`
- `client/src/components/ui/textarea.tsx`
- `client/src/components/ui/dialog.tsx`
- `client/src/components/ui/badge.tsx`
- `client/src/lib/utils.ts` 中的 `cn`
- `client/components.json` 与 Tailwind CSS 4 / CSS 变量式主题工程结构（当前视觉样式位于 `client/src/styles/`，由设计 token 驱动）

许可证原文：[licenses/shadcn-admin-LICENSE.txt](./licenses/shadcn-admin-LICENSE.txt)（Copyright © 2024 Sat Naing）。相关文件保留了来源注释。

### mental-health-tracker（MIT）

来源：[Sani-Mohibur/mental-health-tracker](https://github.com/Sani-Mohibur/mental-health-tracker)。直接迁移并重构的内容：

- 呼吸练习的阶段顺序、暂停/继续思路 → `client/src/components/layout/BreathPause.tsx`。该组件改用可访问的 Dialog、`requestAnimationFrame` 计时和原创视觉，不再使用原项目组件或样式。

许可证原文：[licenses/mental-health-tracker-LICENSE.txt](./licenses/mental-health-tracker-LICENSE.txt)（Copyright © 2025 Mohibur Rahman Sani）。组件文件保留了来源注释。

### 只作为参考、未复制代码/素材的项目

- [Hala06/MoodSpace](https://github.com/Hala06/MoodSpace)：仓库无明确 LICENSE 文件，按无明确授权处理；未复制代码、字体、图片或插画。
- [sanchi1905/mindease](https://github.com/sanchi1905/mindease)：仓库无明确 LICENSE 文件，按无明确授权处理；未复制代码、样式或素材。
- 第一轮调研记录见 [research-round1.md](./research-round1.md)，本轮完整评估见 [template-research.md](./template-research.md)。

## 字体来源

- Cormorant Garamond：https://github.com/CatharsisFonts/Cormorant （SIL OFL 1.1）
- Manrope：https://github.com/sharanda/manrope （SIL OFL 1.1）
- Noto Serif SC：https://github.com/notofonts/noto-cjk （SIL OFL 1.1）
- ZCOOL XiaoWei（站酷小薇）：https://github.com/google/fonts/tree/main/ofl/zcoolxiaowei （SIL OFL 1.1）
- 阿里妈妈刀隶体（Alimama DaoLiTi）：https://www.iconfont.cn/fonts/detail?cnid=1ntUmJ7Q4Jhw ，版权归阿里巴巴（中国）有限公司所有；按阿里妈妈字体法律声明免费用于商业与非商业用途、允许嵌入式使用（不得修改、拆分或转售）。本项目仅将其原始 WOFF2 文件用于「给今天的自己，留一封信」标题的 `@font-face`，文件位于 `client/public/fonts/alimama-dao-li-ti.woff2`。
- 字体通过 `@fontsource-variable/*` 与 `@fontsource/*` 在本地打包，不依赖 Google Fonts 运行时网络请求。许可证原文位于各包的 `node_modules/@fontsource*/*/LICENSE`。

## 视觉资产

- **AI 生成插画（本项目专属素材）**：`client/public/art/island-hero.webp`（蓝调浮岛主场景）与 `client/public/art/companion-whale.webp`（云鲸棉花糖肖像）由本项目在 2026-12-18 重设计期间通过 WorkBuddy ImageGen 生成，生成画幅分别为 16:9 2K 与 1:1 2K，随后压缩为 WebP。完整英文提示词与用途见 [design-system.md](./design-system.md) 第 5 节。两张图均为 AI 生成视觉素材，如需商业发布请按平台条款自行确认版权与素材规范。
- **原创 SVG / CSS**：品牌标记（`components/brand/BrandMark.tsx`）、favicon、潮位管与潮汐印章、信纸横线、成长航线、星点与光晕、呼吸月轮、页面装饰与全部版式由本项目以 SVG / CSS 手工实现。
- 界面线性图标来自 `lucide-react`（ISC）；未复制或下载其他第三方插画、宠物或图片素材。

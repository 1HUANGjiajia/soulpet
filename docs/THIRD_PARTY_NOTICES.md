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
| @fontsource-variable/noto-serif-sc | 5.3.2 | SIL OFL 1.1 | 中文标题与日记正文 |
| express | 5.3.0 | MIT | 服务端 API 与静态资源 |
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

来源：[satnaing/shadcn-admin](https://github.com/satnaing/shadcn-admin)。本轮直接迁移并按 SoulPet 主题重写的文件：

- `client/src/components/ui/button.tsx`
- `client/src/components/ui/input.tsx`
- `client/src/components/ui/textarea.tsx`
- `client/src/components/ui/dialog.tsx`
- `client/src/components/ui/badge.tsx`
- `client/src/lib/utils.ts` 中的 `cn`
- `client/components.json` 与 Tailwind CSS 4 / CSS 变量式主题结构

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
- 字体通过 `@fontsource-variable/*` 在本地打包，不依赖 Google Fonts 运行时网络请求。许可证原文位于各包的 `node_modules/@fontsource-variable/*/LICENSE`。

## 原创资产

- 云鹿「棉花糖」、岛屿花园、晨光拱门、玻璃花房、老树、瀑布、云海、情绪花朵、品牌标记与所有页面装饰插画，均为本轮重新设计的原创 SVG / CSS。
- 没有复制或下载任何第三方插画、宠物素材、图片或图标素材；界面线性图标来自 `lucide-react`。

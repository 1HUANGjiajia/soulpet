# 第三方依赖与许可证说明

本项目为课程作品，项目自身暂未声明开源许可证。以下为直接使用的主要第三方依赖；间接依赖的许可证以各自 `node_modules` 中的 LICENSE 为准。

## 运行与打包到前端的依赖

| 依赖 | 版本（本轮安装） | 许可证 | 用途 |
| --- | --- | --- | --- |
| react / react-dom | 19.3.1 | MIT | UI 运行时 |
| motion | 15.0.3 | MIT | React 动效 |
| @fontsource-variable/fraunces | 5.3.2 | SIL OFL 1.1 | 本地打包的 Fraunces 字体 |
| @fontsource-variable/manrope | 5.3.2 | SIL OFL 1.1 | 本地打包的 Manrope 字体 |
| @fontsource-variable/noto-serif-sc | 5.3.2 | SIL OFL 1.1 | 本地打包的 Noto Serif SC 字体 |
| express | 5.3.0 | MIT | 服务端 API 与静态资源 |
| dotenv | 18.0.10 | BSD-2-Clause | 读取 `server/.env` |

## 根目录开发工具

| 依赖 | 版本 | 许可证 | 用途 |
| --- | --- | --- | --- |
| concurrently | 10.1.0 | MIT | 同时运行 API 与 Vite 开发服务器 |

## 前端构建与代码质量工具

| 依赖 | 版本 | 许可证 |
| --- | --- | --- |
| vite | 8.4.4 | MIT |
| typescript | 6.0.3 | Apache-2.0 |
| eslint | 10.17.0 | MIT |
| @vitejs/plugin-react | 6.3.1 | MIT |
| typescript-eslint | 8.76.0 | MIT |
| eslint-plugin-react-hooks | 7.1.1 | MIT |
| eslint-plugin-react-refresh | 0.5.8 | MIT |
| @eslint/js | 10.0.1 | MIT |
| globals | 17.15.0 | MIT |
| @types/react / @types/react-dom / @types/node | 19.3.4 / 19.3.0 / 26.6.12 | MIT |

## 字体来源与许可证

- Fraunces：https://github.com/undercasetype/Fraunces （SIL OFL 1.1）
- Manrope：https://github.com/sharanda/manrope （SIL OFL 1.1）
- Noto Serif SC：https://github.com/notofonts/noto-cjk （SIL OFL 1.1）
- Fontsource 打包的许可证原文位于各包的 `node_modules/@fontsource-variable/*/LICENSE`；该文件随 npm 包一同分发。

## 代码与素材来源

- 岛屿、月亮、棉花糖、邮差包、树木、小屋、图标与所有页面插画：本项目原创 SVG / CSS。
- 没有复制任何第三方项目中的源代码、图标、插画或宠物素材。
- 借鉴的 GitHub 项目与许可证评估见 [research.md](./research.md)。

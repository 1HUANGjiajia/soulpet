# GitHub 开源项目调研（第一轮）

> 这是一份历史调研，记录第一轮单页「月夜浮岛」方案的取舍。本轮模板替换的完整调研与决策见 [template-research.md](./template-research.md)；当前产品设计已按后者重构。

调研日期：2026-12-15  
调研方式：GitHub REST API（仓库元数据、许可证、星标、最近推送时间）、README 阅读与官方文档核对。  
星标与维护时间会变化，下表只代表调研当日快照。

## 结论先说

1. **采用** [`motiondivision/motion`](https://github.com/motiondivision/motion)（MIT，当前安装 `motion@15.0.3`）：只用于 Hero 入场、滚动出现与心情选择的高亮过渡。
2. **借鉴设计与交互思路、不复制代码**：Adrift、AI Tamago、Project AIRI、Clawd Pets、baseline、moodtracker。
3. **评估后不采用**：
   - 带 AGPL-3.0 的 baseline、许可证不明确的 moodtracker：存在 copyleft 或许可证不清风险，不适合直接粘贴进课程项目。
   - Fluent UI Emoji：风格过于通用，会削弱「棉花糖」的品牌辨识度；改用原创 SVG。
   - shadcn/ui：质量很高，但第一轮需要的组件很少，引入组件体系反而增加依赖与样式协调成本。
   - AI Tamago / Project AIRI 的全套架构：依赖 Ollama、Supabase、Inngest、LangChain 等，体量远超第一轮需求。
4. **插画与宠物素材 100% 原创 SVG**：岛屿、月亮、小屋、树、棉花糖、背包与五种表情均为本项目手写；没有下载或复制第三方图片、SVG 或图标库。

## 重点项目评估

| 项目 | 许可证 | 星标 / 最近推送（调研日） | 技术与定位 | 评估与取舍 |
| --- | --- | --- | --- | --- |
| [motiondivision/motion](https://github.com/motiondivision/motion) | MIT | 36,610 / 2026-12-15 | React + JS 动效库，前身 Framer Motion | **采用**。维护活跃、React 19 兼容、体积可控；用于入场、`whileInView` 和 `layoutId` 心情高亮。 |
| [IndieCoderMM/adrift](https://github.com/IndieCoderMM/adrift) | MIT | 4 / 2025-07-28 | Next.js、Zustand、Recharts、Motion 的 AI 日记应用 | **借鉴**「先引导书写，再生成洞察」的流程与情感可视化思路。项目较新、体量小，且依赖 Puter.js 云服务，不直接复用代码。 |
| [ykhli/AI-tamago](https://github.com/ykhli/AI-tamago) | MIT | 532 / 2025-05-27 | Next.js + Ollama/OpenAI + Supabase pgvector + Inngest 的 AI 电子宠物 | **借鉴**「宠物有状态和性格、由 AI 驱动回应」的概念。技术栈需要 Docker、本地模型与定时任务，第一轮不引入；我们的宠物表情/台词是在前端手工设计的，AI 回信单独成区并明确标注「AI 生成」。 |
| [moeru-ai/airi](https://github.com/moeru-ai/airi) | MIT | 52,371 / 2026-12-15 | 自托管 AI 虚拟角色与陪伴平台，体量很大 | **架构参考**：关注其陪伴角色与长期状态的边界。第一轮只做轻量的日记回信，不引入整套运行时；未复制代码。 |
| [abderrahimghazali/clawd-pet](https://github.com/abderrahimghazali/clawd-pet) | MIT | 51 / 2026-05-28 | 90+ 个纯 CSS 动画的 SVG 像素宠物，无 JS 依赖 | **借鉴**「SVG 宠物用 CSS 做呼吸、耳朵等微动效」的技术路线。像素风不符合「高级治愈系」方向，因此没有使用其素材，而是设计原创棉花糖。 |
| [nkalupahana/baseline](https://github.com/nkalupahana/baseline) | AGPL-3.0 | 90 / 2026-12-09 | Ionic + React + Capacitor 的日记与心情追踪平台，含后端与移动端 | **仅作功能清单参考**：日记、心情追踪、连续记录。AGPL-3.0 对复制代码有较强约束，且产品范围大，不采用其代码。 |
| [benji6/moodtracker](https://github.com/benji6/moodtracker) | 未声明标准许可证（GitHub API: NOASSERTION / other） | 57 / 2026-12-05 | 离线优先的 PWA 心情追踪器 | **借鉴**离线优先与轻量记录的产品方向。许可证不明确，不复制代码；我们的方案是浏览器 `localStorage` 本地数据层。 |
| [microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji) | MIT | 10,300 / 2026-08-24 | 微软 Fluent 风格 emoji 素材库 | **评估后不采用**：虽然许可证友好、维护活跃，但与品牌视觉不统一，容易让界面回到通用聊天应用的观感。 |
| [shadcn-ui/ui](https://github.com/shadcn-ui/ui) | MIT | 130,654 / 2026-12-10 | 可组合、可访问的 React 组件与设计系统 | **设计与可访问性参考**：表单标签、focus-visible、`aria-*`、渐进增强的状态提示。没有安装其组件或 Radix 依赖，当前页面以原生语义元素 + 自写 CSS 为主。 |

## 技术选型说明

- **前端**：沿用项目已有的 React 19 + Vite 8 + TypeScript；样式继续使用原生 CSS，通过 CSS 变量、分层样式文件和 BEM 式命名组织，没有引入 Tailwind。
- **动效**：`motion` 是唯一新增的运行时视觉依赖；其余微动效（呼吸、耳朵、海浪、萤火虫、加载骨架）用 CSS keyframes 实现。
- **字体**：
  - [Fraunces](https://github.com/undercasetype/Fraunces)（SIL OFL 1.1）：英文标题与数字的展示衬线；
  - [Manrope](https://github.com/sharanda/manrope)（SIL OFL 1.1）：界面正文、标签与按钮；
  - [Noto Serif SC](https://github.com/notofonts/noto-cjk)（SIL OFL 1.1）：中文标题与日记正文。
  - 全部通过 `@fontsource-variable/*` 本地打包，不依赖 Google Fonts 运行时网络请求。
- **后端**：在本轮新增一个**很小的 Express 代理**，而不是直接采用某个 AI Companion 后端，原因如下：
  - API Key 必须留在服务端；
  - 只需一个 `POST /api/companion/reply`，不需要数据库、登录、定时任务或向量检索；
  - 根据 [DeepSeek API 文档](https://api-docs.deepseek.com/zh-cn/) 与 [Chat Completions API](https://api-docs.deepseek.com/zh-cn/api/create-chat-completion/)（2026-12-15 访问），当前模型列表为 `deepseek-flash` / `deepseek-v4-pro`；服务端默认 `deepseek-flash`，并显式关闭思考模式以降低延迟和费用。
- **插画**：未采用第三方插画/宠物素材；全部原创 SVG，保证风格统一且不存在素材授权问题。

## 不能直接照搬的原因（风险记录）

- 复制 AGPL-3.0 项目的代码可能触发开源义务，尤其是项目未来若希望闭源或仅提交课程作业时。
- 许可证为 `NOASSERTION` 的项目缺少明确授权，不应假定可以自由复制。
- AI Companion 类项目常见的风险是：把聊天包装成心理治疗、没有危机转介、过重的多智能体架构、以及 API Key 残留前端。本项目在系统提示词、隐私边界与界面文案中明确「不是医疗服务」「不替代专业心理咨询」，并在前端把「非 AI 的岛屿手记」与「DeepSeek 生成的 AI 回信」分开标示。

## 参考但未安装

- `Recharts`：图表库，当前成长页用原生 SVG 环形进度和七日潮汐条展示真实数据，第一轮无需额外依赖。
- `Zustand`：当前本地状态用 React 自带状态与自定义 hook 即可覆盖，避免为一个小应用增加全局状态库。
- `lucide-react` / `fanfan-icons`：当前图标全部手写为内联 SVG，数量可控，也保持了品牌线条手感。

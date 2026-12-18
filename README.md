# SoulPet 心屿

> 把今天的心事，轻轻放进潮汐。

SoulPet（心屿）是一座只在蓝调时刻亮灯的夜光浮岛。云鲸信使「棉花糖」在月潮上空慢慢游动，脊背上亮着细小的星座；你选一种今日潮色、写一封给今天的信，潮水会带回一封短短的回信。

本轮（2026-12-18）把整体视觉从上一版「晨雾云上花园」重做为 **「蓝调潮汐 · 夜光浮岛」**：深海靛青、海玻璃与月光琥珀的色彩系统，站酷小薇展示字，月轮潮光品牌标记，云鲸棉花糖，整幅夜海浮岛场景，以及直接承载「选情绪 → 写日记 → 收好 → 请棉花糖回信 → 看成长」的首页。功能、本地存储键、成长公式与 DeepSeek 服务端代理全部保留。

在随后的 **AI 情绪理解、长期记忆与宠物行为联动** 阶段，SoulPet 从「AI 回信」往前多走了一步：DeepSeek 先读懂日记里的情绪（结构化 JSON + 服务端校验），棉花糖把值得长期记住的事收进本地的「漂流瓶」，下一次回信会自然接上之前的经历，云鲸也会根据情绪做出对应动作。视觉仍是同一套「蓝调潮汐 · 夜光浮岛」，没有推翻重做。

![SoulPet 心屿 桌面端首页](docs/screenshots/desktop-home.png)

<p align="center">
  <img src="docs/screenshots/mobile-home.png" width="300" alt="SoulPet 心屿 移动端首页" />
</p>

> 截图使用本地测试数据；回信示例来自本地验证时的真实 DeepSeek 调用。
> 完整页面：[首页全页](docs/screenshots/desktop-full.jpg) · [日记首页](docs/screenshots/desktop-journal.png) · [历史](docs/screenshots/desktop-history.png) · [成长](docs/screenshots/desktop-growth.png) · [移动端首页](docs/screenshots/mobile-home.png) · [移动端日记](docs/screenshots/mobile-journal.png) · [移动端历史](docs/screenshots/mobile-history.png) · [移动端成长](docs/screenshots/mobile-growth.png)。
> 细节与交互：[今日潮汐](docs/screenshots/desktop-mood.png) · [信纸与回信](docs/screenshots/desktop-reply.png) · [日记页编辑区](docs/screenshots/desktop-journal-editor.png) · [成长数据](docs/screenshots/desktop-growth-stats.png) · [历史手记详情](docs/screenshots/desktop-history-detail.png) · [停一停 · 呼吸练习](docs/screenshots/desktop-breathing.png)。
> AI 情绪理解阶段新增：[情绪解读与带记忆的回信](docs/screenshots/desktop-reply-memory.jpg) · [岛屿记忆收藏](docs/screenshots/desktop-memories.jpg) · [移动端记忆收藏](docs/screenshots/mobile-memories.jpg) · [成长页 · 共同经历与陪伴动作](docs/screenshots/desktop-growth-full.jpg) · [升级动画](docs/screenshots/desktop-levelup.jpg) · [删除日记前联动确认](docs/screenshots/desktop-history-delete.jpg) · [情绪分析失败与重试](docs/screenshots/desktop-analysis-retry.jpg)。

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
- **信纸与回信**：左侧横线信纸可直接编辑、自动保存草稿、显示字数与快捷保存提示；点「收好这封信」后右侧立刻读取最新一篇。点「请棉花糖回信」会依次完成 **读懂情绪 → 收藏记忆 → 生成回信**：情绪解读直接长在回信面板里（主要情绪、强度潮位、情绪原因、需要的陪伴、棉花糖的动作、记忆收藏情况与「重新读懂这封信」）；回信失败不会覆盖旧回信，「重新生成回信」也不会重复保存日记。空邮袋、加载中、未配置、离线、失败与已缓存回信各有独立状态。
- **一起游过的海域**：等级、阶段、当前成长值进度条、收好的信 / 有心情的日子 / 连续记录三个真实数字，以及最近七天潮汐；首页的云鲸状态条会显示由情绪解读驱动的行为（如「温柔回应」「开心游动」）与对应动画。
- **收束与页脚**：诗意收束「岛不催你靠岸。」与全站导航、数据边界说明、页脚「岛屿记忆收藏」入口。

### 日记 `/journal`

独立的写信页：左侧信纸额外提供五枚情绪印章（适合直接来写日记的人），右侧为同样的回信面板、情绪解读与记忆状态；草稿与首页共用，跨页不丢。

### 历史 `/history`

左侧深色「同行者护照」（云鲸肖像、当前低语与成长值）；右侧按时间倒序的来信列表、关键词搜索、潮色筛选和「有回音」标记。点击任意来信打开无障碍 Dialog 阅读全文、情绪解读与缓存回信；可以在二次确认后删除这封信，并联动清理它的回信、情绪解读、由它留下的记忆，以及由它触发的宠物状态。首次使用与筛选无结果各有可操作的空状态。

### 成长 `/growth`

左侧同行者护照；右侧当前等级与阶段、五站「慢慢亮起的航线」、四个真实统计（多加了「被记住的事」）、**共同经历里程碑**（第一封信 / 第一次被读懂 / 第一个漂流瓶 / 第一封回信 / 五封信之后 / 十件小事）、**陪伴动作解锁**（按互动次数自然学会，不扣分、不要求连续签到）、通往记忆收藏的入口与最近七天潮汐面板。等级跨过 100 成长值时弹出一次升级动画，关闭后不再重复出现。

### 记忆 `/memories`

岛屿记忆收藏：夜海上的「漂流瓶」列表，可按类别筛选；每条记忆展示内容、类别、重要度星点、记于何时与来源信件（来源被删除时会明确标出），可以单条「放回海里」。页面明确说明记忆只保存在当前浏览器；底部「整理岛上的收藏」提供 **清空全部记忆**（保留日记与回信）和 **清空本机全部数据**（需勾选确认）两个二次确认流程。

### 其他

- 404 页、呼吸练习「停一停」（4s 吸气 / 2s 停留 / 5s 呼气 / 2s 停留，可暂停继续）、本地存储警告、页面标题、移动端底部玻璃 Dock、跳至主要内容链接与 `aria-*` 状态。
- 桌面顶部导航与移动端 Dock 仍为四项：岛屿、日记、历史、成长；记忆收藏从成长页、回信面板与页脚进入，不挤占主导航。
- 升级动画、记忆收藏与删除确认对话框都沿用「蓝调潮汐」的夜海 / 海玻璃 / 月光琥珀配色与潮汐切角，并尊重 `prefers-reduced-motion`。

## AI 情绪理解、长期记忆与宠物联动

### 一条完整链路

```text
写下日记（保存在本机）
  → POST /api/companion/analyze   结构化情绪解读（服务端校验 + 规范化）
  → POST /api/memory/extract      提取 0–5 条候选记忆 → 客户端去重 / 合并进本地漂流瓶
  → 客户端本地检索相关旧记忆（最多 5 条，排除本篇同源记忆）
  → POST /api/companion/reply     注入当前日记 + 心情 + 情绪解读 + 相关记忆 → 真实回信
  → 宠物行为（action / mood / message）持久化并驱动首页、回信面板与同行者护照的云鲸动作
```

- **情绪解读**：`primaryEmotion`、`secondaryEmotions`（≤3）、`emotionIntensity`（1–5）、`emotionReason`、`companionshipNeed`、`suggestedAction`、`responseStyle` 全部先定义有限枚举；模型返回的代码块围栏、前后解释、别名、越界强度、非法枚举都会被规范化或回退到合法默认值，无法修复的结构返回 502 `AI_INVALID_ANALYSIS`，前端显示可重试错误且绝不伪造成功。动作与主要情绪保持一致（例如「开心 / 满足」不会被落到沉重动作，「平静 + 次要开心」的松了一口气会回到轻快动作）。
- **长期记忆**：分类为 `important_event / preference / ongoing_goal / relationship / concern / personal_fact`，重要度 1–5，附带 `sourceEntryId`、`createdAt`、`updatedAt`；提取时过滤碎念、重复、无分类与一次性内容，没有值得记住的事时返回空数组（真实演示中的「看到柯基」日记就得到 0 条）。合并时内容相同或字符二元组 Jaccard 相似度 ≥ 0.72 视为同一件事，只更新重要度与时间。
- **记忆检索**：不引入向量库。`client/src/lib/memory.ts` 用「主题词典 + 字符二元组 + 去停用字后的共享汉字」计算相关性，再叠加重要度、45 天半衰期的时间衰减与类别权重，只保留相关性达标的记忆，按总分取前 5 条。真实演示里，第二篇「考完试」只召回了第一篇的考试压力记忆，没有注入「海盐拿铁」「橘猫」等无关内容。
- **Prompt 结构**：拆分在 `server/src/prompts/analysis.js`、`memory.js`、`reply.js`，回信 Prompt 按「系统角色 → 陪伴原则 → 当前日记 → 手动心情 → 情绪解读 → 相关长期记忆 → 回信要求」组织；长期记忆只在自然相关时轻轻带过，不能生硬罗列或编造。危机表达优先鼓励联系可信任的人与专业援助。
- **宠物行为**：`client/src/lib/pet.ts` 把 6 种 `suggestedAction` 固定映射到动作、情绪光、英文小标与一句低语（无随机数、无惩罚、不制造负罪感）；`PetBehavior` 保存在 `soulpet-pet`，刷新后仍保留；`CompanionPortrait` 通过 `motion-*` 类做出游动 / 靠近 / 安静 / 温柔 / 活泼 / 星光安抚六种克制的动画。
- **成长升级**：公式完全不变（每封信 +12，每个有心情的日子 +4，每 100 升一级）；新增共同经历里程碑、按「信 + 回信 + 记忆」互动次数解锁的 5 个陪伴动作、升级弹层与记忆入口。中断记录不会扣除任何成长值或已解锁动作。

### 本地数据结构与兼容

| localStorage 键 | 内容 | 说明 |
| --- | --- | --- |
| `soulpet-diaries` | `DiaryEntry[]` | 旧数据原样保留；新增条目与旧版本一致 |
| `soulpet-moods` | `Record<dateKey, MoodId>` | 不变 |
| `soulpet-diary-draft` | `DiaryDraft` | 不变 |
| `soulpet-echoes` | `Record<entryId, CompanionEcho>` | 新增可选 `usedMemoryIds`（旧回信没有也兼容） |
| `soulpet-analyses` | `Record<entryId, EmotionAnalysisRecord>` | 情绪解读 + `model / analyzedAt / memoryExtraction` 状态 |
| `soulpet-memories` | `UserMemory[]` | 漂流瓶记忆 |
| `soulpet-pet` | `PetBehavior \| null` | 最近一次由情绪解读驱动的行为 |
| `soulpet-meta` | `SoulpetMeta` | `schemaVersion`（当前为 2）、`lastSeenLevel`、创建 / 更新时间 |

- 迁移是非破坏性的：没有 `soulpet-meta` 或版本低于 2 时，只补写 `schemaVersion: 2` 并把 `lastSeenLevel` 对齐当前等级（老用户不会一打开就看到历史升级动画），不重写旧日记、心情、草稿与回信；旧日记缺失 id 时继续沿用原先的 `legacy-*` 规则。
- 删除规则：删除日记会依次移除该条目、`soulpet-echoes[entryId]`、`soulpet-analyses[entryId]`、所有 `sourceEntryId === entryId` 的记忆，以及 `sourceEntryId === entryId` 的宠物状态；其它日记及其回信 / 解读 / 记忆不受影响。已生成的旧回信正文会保留，但它引用过的记忆被删除后不再计入「想起了 N 件旧事」。
- 清空全部数据只清理 `soulpet-` 前缀的键（含草稿与备份），不会动同域其它应用的数据，清空后重建一份新的 `soulpet-meta`。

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

## API 接口

| 接口 | 请求体 | 成功响应 | 说明 |
| --- | --- | --- | --- |
| `GET /api/companion/status` | — | `{ configured, provider, model }` | 不返回 Key |
| `POST /api/companion/analyze` | `{ content, mood? }` | `{ analysis, model, analyzedAt }` | 结构化情绪解读；JSON 不可解析或缺少主要情绪返回 `502 AI_INVALID_ANALYSIS` |
| `POST /api/memory/extract` | `{ content, mood?, analysis? }` | `{ memories, model, extractedAt }` | 0–5 条候选记忆；结构非法返回 `502 AI_INVALID_MEMORIES`，空数组合法 |
| `POST /api/companion/reply` | `{ content, mood?, analysis?, memories? }` | `{ reply, model, generatedAt }` | 回信；服务端只取最多 5 条记忆、裁剪字段后写入 Prompt |

- 三个 AI 接口共用同一个按 IP 的限流器（默认 20 次 / 10 分钟，`AI_RATE_LIMIT` 可调）。完整写完一封新信需要 3 次调用（分析 + 记忆提取 + 回信），重新生成回信 1 次，重新解读 2 次；演示或频繁使用时可以把 `AI_RATE_LIMIT` 调大。
- 统一错误码：`INVALID_CONTENT`（400）、`CONTENT_TOO_LONG`（413）、`INVALID_MOOD`（400）、`INVALID_JSON`（400）、`AI_NOT_CONFIGURED`（503）、`RATE_LIMITED`（429，带 `Retry-After`）、`AI_BUSY`（503）、`AI_AUTH_FAILED`（502）、`AI_TIMEOUT`（504）、`AI_UPSTREAM_ERROR`（502）、`AI_INVALID_ANALYSIS` / `AI_INVALID_MEMORIES` / `AI_EMPTY_REPLY`（502）。

## DeepSeek 与数据边界

- 只有用户主动点击「请棉花糖回信」「先读懂这封信」「重新读懂这封信」或记忆重试时，才会把当前这一篇手记（以及最多 5 条经本地检索出的相关旧记忆）发给服务端和 DeepSeek；不会自动上传全部日记或全部记忆。
- 服务端不持久化任何日记、情绪解读或记忆；只打印请求状态、错误码和上游错误类型，**不记录日记正文、记忆正文或 API Key**（有自动化测试断言日志不含正文与密钥）。
- Key 只在 `server/.env` 中，由 Express 代理携带；前端构建产物不含 Key。
- 手记、心情、草稿、回信、情绪解读、记忆与宠物状态全部在当前浏览器 `localStorage`；没有登录、云同步或跨设备同步。
- SoulPet 不是医疗服务，不能替代专业心理咨询；AI 生成内容仅供参考。如处于危机中，请立即联系当地紧急服务或可信任的人。

## 验证记录（2026-12-18）

### AI 情绪理解、长期记忆与宠物联动阶段（本轮）

- `npm run lint`：通过（ESLint）。
- `npm run build`：通过（`tsc -b` + Vite 生产构建）。
- `npm test`：服务端 **21/21** 通过（原 7 项 + 新增 14 项：结构化 JSON 容错、枚举 / 强度规范化、动作与情绪一致性、记忆过滤 / 去重 / 上限、回信 Prompt 注入记忆上限、超时 / 鉴权 / 限流、日志不泄露正文与密钥、共享限流）；客户端 **17/17** 通过（Vitest：记忆合并去重、相关性检索阈值与上限、时间衰减、宠物行为映射、里程碑与动作解锁、schema 迁移、旧数据兼容、日记 / 记忆删除与全量清空）。
- **真实 DeepSeek 演示**（Playwright + 本机 Edge，脚本在仓库外 `.qa/`，全程使用真实接口，无写死回复）：
  - 第一次写下「最近一直在准备期末考试，感觉压力很大，尤其担心西方经济学，晚上也睡得不太好。」→ 解读为 `焦虑 / 担忧 / 疲惫`、强度 `4`、原因「期末考试压力大，尤其担心西方经济学，晚上睡不好」、需要「安慰」、棉花糖动作「温柔回应」；自动收好 2 条记忆（`important_event`「你最近在准备期末考试，压力很大，尤其担心西方经济学」与 `concern`「备考期间你晚上睡得不太好，有些疲惫」）；回信 173 字，回应了复习、西方经济学和睡不好，没有套话模板。
  - 第二次写下「今天终于考完了，感觉整个人轻松了不少。」→ 解读为 `开心 / 满足`、强度 `3`、动作「开心游动」（首页云鲸低语与动画同步）；回信只引用了第一篇留下的考试压力记忆（`usedMemoryIds` 命中 1 条，未注入无关记忆），自然提到「之前一直惦记的西方经济学，现在也总算翻篇了」；同时新收好 1 条记忆。
  - 刷新首页后云鲸行为、动作类名与低语仍保持「开心游动」；「重新生成回信」模拟网络中断时旧回信与旧时间戳完整保留，恢复后重新生成成功且日记仍为 2 篇、没有重复保存。
  - 记忆页：3 只漂流瓶可筛选、可删除单条；删除后刷新页面仍不存在，日记与回信不受影响。删除来源日记后，该日记的回信、情绪解读与 2 条同源记忆一并清理，另一篇及其回信完整保留。
  - 分析失败（模拟 502）时日记仍安全保存、没有生成假的解读或回信、页面显示「再试一次」；恢复后重试得到真实解读（`开心`、强度 3、动作「活泼互动」，柯基日记按规则提取 0 条记忆）。
- **兼容与数据安全**：旧格式（无 `id` 的日记、旧心情、旧回信、没有 `soulpet-meta`）加载后记录完整、原始额外字段保留，自动补写 `schemaVersion: 2` 与 `lastSeenLevel`，不会弹历史升级动画。升级弹层在 96 → 108 XP 时出现一次，关闭后刷新不再出现；清空全部记忆只删记忆；清空本机全部数据在未勾选确认前按钮禁用，确认后只清 `soulpet-` 键、不影响无关 localStorage 键，界面回到空状态。
- **响应式与无障碍**：`/`、`/journal`、`/history`、`/growth`、`/memories`、404 在 1440 / 390 / 320 宽度下均无横向溢出、无运行时错误；手记弹窗在 320px 下完整落在视口内；移动端记忆页删除、成长页正常。axe-core（WCAG 2 A/AA + 2.1 AA）扫描记忆页、首页、成长页（桌面）与记忆页（手机）均为 **0 项违规**。

### 视觉重做阶段（上一轮）

- `npm run lint`、`npm run build` 通过；服务端测试 7/7、浏览器交互 32/32 通过，axe-core 关键页 0 违规，1440 / 390 / 320 宽度下无横向溢出。
- 视觉核对：桌面与移动端、320px 窄屏截图均已人工查看并修正标题断行、ZCOOL 标点与「回」字字形、页脚换行与移动端状态条位置。

## 已知边界

- 记忆检索是可解释的主题词典 + 字符二元组 + 重要度 + 时间衰减，不是语义向量检索：换了说法的同一件事可能召回不到，演示与单测覆盖的是常见生活主题；后续可以在本地引入轻量 embedding，但需要重新评估隐私与包体积。
- 回信接口只读取最新一篇日记（与上一版一致），暂不支持在历史页对任意旧信重新生成回信或做多轮对话。
- 记忆提取的「不推测、不记敏感信息」主要依赖 Prompt 约束与服务端的结构过滤，仍可能存在模型误提取；界面提供单条删除与一键清空作为兜底。
- 默认限流 20 次 / 10 分钟对完整流程（3 次调用 / 封）较紧，属于保护上游的保守设置，可通过 `AI_RATE_LIMIT` 调整。
- 没有账号体系、云同步、跨设备同步与后台定时任务；宠物不会在用户不打开页面时主动推送消息。

## 项目结构

```text
soulpet/
├─ client/
│  ├─ public/
│  │  ├─ favicon.svg                  # 月轮潮光标记
│  │  ├─ art/                         # island-hero.webp · companion-whale.webp
│  │  └─ fonts/                       # 阿里妈妈刀隶体 WOFF2（仅信纸标题）
│  ├─ src/
│  │  ├─ app/                         # Soulpet 数据上下文
│  │  ├─ components/
│  │  │  ├─ art/CompanionPortrait.tsx # 云鲸肖像（光晕 + 等级星点 + 6 种行为动画）
│  │  │  ├─ brand/BrandMark.tsx       # 品牌标记
│  │  │  ├─ companion/                # CompanionReply（流程编排）· EmotionReading · CompanionRail
│  │  │  ├─ growth/                   # TideWeek · LevelUpOverlay
│  │  │  ├─ journal/DiaryComposer.tsx # 横线信纸编辑器
│  │  │  ├─ layout/                   # 站点头尾、导航、Dock、PageIntro、呼吸练习
│  │  │  ├─ mood/                     # MoodPicker（潮位管 / 纸面印章）· MoodGlyph
│  │  │  └─ ui/                       # Button / Dialog / Input / Textarea / Badge / DisplayText
│  │  ├─ hooks/                       # useSoulpetVault（状态 + 持久化 + 联动删除）· 连接 · 草稿 · 标题
│  │  ├─ lib/
│  │  │  ├─ ai.ts                     # analyze / memory extract / reply 的客户端封装与错误映射
│  │  │  ├─ emotion.ts                # 情绪枚举、元数据与响应校验
│  │  │  ├─ memory.ts                 # 记忆去重合并、主题词典检索、评分与上限
│  │  │  ├─ pet.ts                    # AI 动作 → 宠物行为 / 情绪光 / 文案 / 动画映射
│  │  │  ├─ experiences.ts            # 共同经历里程碑与陪伴动作解锁
│  │  │  ├─ storage.ts                # schema v2、迁移、存储、联动删除、全量清空
│  │  │  ├─ core.test.ts              # Vitest 核心逻辑单测（17 项）
│  │  │  └─ date.ts · growth.ts · moods.ts · navigation.ts · utils.ts
│  │  ├─ pages/                       # Home · Journal · History · Growth · Memory · NotFound
│  │  ├─ styles/                      # index · scene · site · home · pages · care（本轮新增）
│  │  ├─ App.tsx · main.tsx · types.ts
│  ├─ vite.config.ts
│  └─ package.json
├─ server/
│  ├─ src/
│  │  ├─ app.js                       # Express 路由、输入校验、限流、错误映射
│  │  ├─ deepseek.js                  # DeepSeek 调用与错误分类（不打印正文 / 密钥）
│  │  ├─ schema.js                    # 枚举、JSON 提取、情绪 / 记忆规范化
│  │  ├─ prompts/                     # analysis.js · memory.js · reply.js
│  │  ├─ prompt.js                    # 兼容旧引用的再导出
│  │  └─ index.js
│  └─ test/
│     ├─ app.test.js                  # 既有接口测试
│     └─ ai.test.js                   # 本轮新增 14 项服务端测试
├─ docs/
│  ├─ design-system.md                # 蓝调潮汐设计系统、线框、插画提示词与自检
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
- 测试：新增开发依赖 Vitest（MIT），仅用于客户端核心逻辑单测，不进入生产构建。
- 两张主视觉插画为本项目通过 ImageGen 生成的专属素材；品牌标记、潮位管、信纸、星点与全部版式为原创 SVG / CSS。AI 生成素材如需商业发布，请按平台条款自行确认版权规范。
- 完整清单见 [docs/THIRD_PARTY_NOTICES.md](docs/THIRD_PARTY_NOTICES.md)。

## 设计边界

- SoulPet 是情绪陪伴与自我关怀工具，不是治疗或诊断服务。
- AI 生成内容可能不准确或不适；界面明确标注「AI 生成」，并提示仅供参考。
- 如果正在经历危机，请立即联系当地紧急服务或可信任的人。
- 请勿在公共电脑上写入不希望留下的内容。

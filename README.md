# SoulPet 心屿

> 把今天的心事，轻轻放进潮汐。

SoulPet（心屿）是一座只在蓝调时刻亮灯的夜光浮岛。云鲸信使「棉花糖」在月潮上空慢慢游动，脊背上亮着细小的星座；你选一种今日潮色、写一封给今天的信，潮水会带回一封短短的回信。

本轮（2026-12-18）把整体视觉从上一版「晨雾云上花园」重做为 **「蓝调潮汐 · 夜光浮岛」**：深海靛青、海玻璃与月光琥珀的色彩系统，站酷小薇展示字，月轮潮光品牌标记，云鲸棉花糖，整幅夜海浮岛场景，以及直接承载「选情绪 → 写日记 → 收好 → 请棉花糖回信 → 看成长」的首页。功能、本地存储键、成长公式与 DeepSeek 服务端代理全部保留。

在随后的 **AI 情绪理解、长期记忆与宠物行为联动** 阶段，SoulPet 从「AI 回信」往前多走了一步：DeepSeek 先读懂日记里的情绪（结构化 JSON + 服务端校验），棉花糖把值得长期记住的事收进本地的「漂流瓶」，下一次回信会自然接上之前的经历，云鲸也会根据情绪做出对应动作。视觉仍是同一套「蓝调潮汐 · 夜光浮岛」，没有推翻重做。

最新一轮（2026-12-19）把首页 `/` 收束为四步「潮汐来信」：**封面 → 潮色 → 写信 → 回信**。封面继续使用原来的 `island-hero.webp`、标题与夜色，但云鲸与海面不再做呼吸、漂浮、跟随或点击动画；主按钮仍是「进入潮汐」，旁边新增小号、半透明的「往日来信」「数据看板」入口；四步由 `HomePage` 内的单一状态切换，回信由 `client/src/lib/tideReply.ts` 在本地生成，**不请求 `/api`、不调用 AI、不读写数据库**。原有 `/journal`、`/history`、`/growth`、`/pet-space`、`/memories` 路由与 DeepSeek 代理保持可用，可直接访问。

同日新增的「往日来信」从现有 `soulpet-diaries` 读取已保存的信（含 `/journal` 写过的旧信），按时间倒序展示；首页四步里点「收好这封信」时会用现有存储函数追加同结构记录，并把同一封假回信存进独立键 `soulpet-tide-replies`。往日来信按信件 id 对应读取这份假回信或旧有的 `soulpet-echoes`，都没有时如实显示「这封信当时没有留下回信」；每封信可展开 / 收起回信，也可经确认后删除（沿用现有 `deleteEntry` 清理规则）。不改四步切换、假回信显示、宠物与成长逻辑。

同日封面还加入了「数据看板」入口：只读 `soulpet-diaries`，按本地日期统计最近 7 天（含今天）的信件总数、有记录的天数、五种潮色次数与每日信件柱状图；缺少情绪字段归入「未落笔 / 未记录」，最近 7 天为空时显示「这一周还没有记录，慢慢来，岛一直都在。」。不新增存储键，不接 API / AI / 数据库。

![SoulPet 心屿 · 数据看板入口封面](docs/screenshots/tide-dashboard-cover.png)

<p align="center">
  <img src="docs/screenshots/tide-dashboard-mobile-cover.png" width="300" alt="SoulPet 心屿 · 数据看板移动端封面" />
</p>

> 数据看板截图：[数据看板](docs/screenshots/tide-dashboard-desktop.png) · [空状态](docs/screenshots/tide-dashboard-empty.png) · [封面三入口](docs/screenshots/tide-dashboard-cover.png) · [移动端封面](docs/screenshots/tide-dashboard-mobile-cover.png) · [移动端看板](docs/screenshots/tide-dashboard-mobile.png)。
> 往日来信截图（数据看板入口出现前；回信和删除交互保持不变）：[封面双入口](docs/screenshots/tide-archive-cover.png) · [回信展开](docs/screenshots/tide-archive-replies.png) · [旧 AI 回信](docs/screenshots/tide-archive-old-reply.png) · [无回信提示](docs/screenshots/tide-archive-no-reply.png) · [删除确认](docs/screenshots/tide-archive-delete-confirm.png) · [空状态](docs/screenshots/tide-archive-empty.png) · [移动端封面](docs/screenshots/tide-archive-mobile-cover.png) · [移动端回信](docs/screenshots/tide-archive-mobile-replies.png)。
> 往日来信（加入回信 / 删除之前的版本）：[首页写下的信](docs/screenshots/tide-archive-desktop.png) · [含旧信与无情绪标签](docs/screenshots/tide-archive-legacy.png) · [移动端往日来信](docs/screenshots/tide-archive-mobile.png)。
> 四步流程截图（往日来信入口出现前的版本）：[封面](docs/screenshots/tide-flow-cover.png) · [情绪选择](docs/screenshots/tide-flow-mood.png) · [写信](docs/screenshots/tide-flow-letter.png) · [回信](docs/screenshots/tide-flow-reply.png) · [移动端封面](docs/screenshots/tide-flow-mobile-cover.png) · [移动端回信](docs/screenshots/tide-flow-mobile-reply.png)。
> 上一版首页与其它页面：[上一版首页全页](docs/screenshots/desktop-full.jpg) · [上一版首页首屏](docs/screenshots/desktop-home.png) · [日记首页](docs/screenshots/desktop-journal.png) · [历史](docs/screenshots/desktop-history.png) · [成长](docs/screenshots/desktop-growth.png) · [移动端首页](docs/screenshots/mobile-home.png) · [移动端日记](docs/screenshots/mobile-journal.png) · [移动端历史](docs/screenshots/mobile-history.png) · [移动端成长](docs/screenshots/mobile-growth.png)。
> 旧截图使用当时本地的测试数据，回信示例来自本地验证时的真实 DeepSeek 调用；新流程回信为本机静态示例。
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
| 动效 | 首页封面保持静止；内页与既有子页面保留场景 30s 呼吸、光晕明暗、星点交错闪烁、潮位管 0.75s 涨落、页面淡入与对话框缩放；全面尊重 `prefers-reduced-motion` |

完整的 token、版式线框、两遍法自检、字形修正与两张定制插画的英文提示词见 **[docs/design-system.md](docs/design-system.md)**。

## 页面

### 首页 `/`：四步「潮汐来信」

- **封面**：继续使用 `public/art/island-hero.webp`，浮岛、月亮、云鲸、标题「把今天的心事，轻轻放进潮汐。」与原有夜色全部保留；封面里的鲸鱼与海面不做任何呼吸、漂浮、跟随或点击动画，也移除了原来的云鲸状态条；主按钮仍是「进入潮汐」，旁边新增小号、半透明的「往日来信」「数据看板」两枚入口（窄屏时主按钮保持完整一行，两枚小入口并排换行）。桌面为满幅场景，移动端保留场景窗。
- **情绪选择**：沿用原「今日潮汐」的潮位管、左侧读字与渐变夜海；五个潮色选项（开心 / 平静 / 疲惫 / 低落 / 烦躁）选中后水位升起、左侧字词与台词更新、环境光随潮色微亮；主按钮从静止玻璃态变成月光金，文字变为「下一步 · 写下心事」。下方新增「情绪乐声」开关与悬停音乐：桌面悬停卡片播放对应歌曲的 10–15 秒代表片段、移开约 0.5 秒淡出，切歌先停上一首；手机首次轻触播放、再次轻触停止；开关状态存 `soulpet-mood-music`。**歌曲音频素材尚未随项目提供**，缺少文件时不会伪造播放状态，只提示素材未接入；需要你提供的 5 个文件见 [docs/mood-music.md](docs/mood-music.md)。
- **写信**：顶部保留「把心事写下来，潮水会替你回信。」，信纸沿用 `.diary-composer` 的纸面、横线与泪滴印章；输入框聚焦时背景海面、月晕与反射变柔，失焦后恢复；支持字数、`Ctrl/⌘ + Enter`、空内容禁用与按钮水波。底部保留「上一步 · 换一种潮色」。点「收好这封信」时先生成原有假回信，再用现有 `createEntryId` / `appendDiaryEntry` 把内容、选中的潮色与此刻的 ISO 时间追加到 `soulpet-diaries`，并把同一封假回信和 `createdAt` 存入独立键 `soulpet-tide-replies`；不走 `saveDiary` 的宠物 / 成长联动，也不改变回信文案和回信页显示。
- **回信**：静态白鲸、深色回信卡片、星光与海面；先显示「潮水正在把回信送上来」，约 1.1 秒后回信段落逐段淡入。下方提供「再写一封」与「返回封面」。回信不展示 AI 标识，因为它来自本地静态模板。
- **往日来信**：封面按钮打开一个独立的 `archiveOpen` 全屏淡入页（`role="dialog"`），不新增路由，也不改动四步 `step` 切换。标题「往日来信」，读取 `soulpet-diaries` 并按时间倒序显示每封信的完整本地日期时间与内容；有潮色时显示 `.diary-stamp`，`mood` 为空则不加标签。无信时显示「这里还没有信，以后写下的心事会留在这里。」；右上角「返回封面」、`Esc`、键盘焦点陷阱、背景滚动锁定与关闭后的焦点归位都只属于这个新页面。全屏页复用 `.tide-sky` 的星空、月晕与海面。
- **往日来信 · 回信与删除**：每封信底部有「查看回信 / 收起回信」与「删除这封信」两个小按钮。回信按信件 `id` 对应：先读新键 `soulpet-tide-replies` 里保存的首页假回信，再读旧 `soulpet-echoes` 里 `/journal` 留下的 AI 回信，两边都没有时只显示「这封信当时没有留下回信」，不会编造。删除复用现有 `Dialog` 确认（两句提示语「确定要删掉这封信吗？」「删除之后就找不回来了。」），取消、`Esc` 或关闭弹窗不改数据；确认后调用现有 `deleteEntry`（清理该信的回信、情绪解读、来源记忆与相关宠物关联），再按 id 清掉新键里的假回信，列表立即刷新，其他信件不受影响。
- **数据看板**：封面「数据看板」入口打开独立全屏页（独立 `dashboardOpen`，复用往日来信壳层与返回按钮视觉，不新增路由，不改 `archiveOpen` 与四步切换）。只读 `soulpet-diaries`：以本地日期取「今天 + 前 6 天」共 7 个自然日，顶部显示「本周信件总数」「有记录的天数」，下面显示开心 / 平静 / 疲惫 / 低落 / 烦躁五种潮色次数与最近 7 天纯 HTML + CSS 柱状图；没有信的日期显示 0，`mood` 缺失或不合法归入「未落笔 / 未记录」，日期为空或无法解析的旧信跳过，不报错也不编造进某一天。7 天总数为 0 时主体只显示「这一周还没有记录，慢慢来，岛一直都在。」；每次打开重新读取 localStorage，所以在往日来信删除信件后会同步。背景为静态夜海与静态星点，不加柱状图动画、鼠标星光跟随或新依赖，也不请求 `/api` / AI / 数据库。
- **每日一句**：首页封面「进入潮汐」旁新增一枚安静的「每日一句」小按钮（与往日来信 / 数据看板 / 成长足迹同款，桌面端一行排列，窄屏与它们排成 2×2）。点击后在封面之上弹出紧凑的深色玻璃卡片（`role="dialog"`，沿用星点、月金细线与潮汐切角），显示栏目标题「每日一句」、今日文字、作者或出处与内容类型（名人名言 / 文学摘录 / 棉花糖寄语）；写信页与信纸保持原样，不放置任何每日一句内容。读法只依赖本地日历日期：`dayNumber` 乘一个与内容库长度互质的固定步长再取模，不使用随机数，所以同一天刷新或早晚打开都是同一句，连续 36 天不重不漏；跨过本地零点（含页面开着）会自动换句。点「收藏」把整句快照（正文、作者、出处、类型、收藏日期）写入独立键 `soulpet-quote-favorites`，支持取消收藏与刷新保留；「收藏夹」在其上方打开全屏模态叠层，可按时间倒序回顾、单条取消收藏，空状态有明确提示。卡片可用 Esc、点遮罩、点「合上」关闭并把焦点还给封面按钮；打开收藏夹时卡片留在下层，Esc 先关收藏夹、焦点回到卡片。不新增路由、不请求 `/api`、不调用 AI。
- **流程与边界**：`HomePage.tsx` 用 `step` 状态切换四页，不新增路由；`/` 不渲染站点头尾与移动端 Dock。页面只做淡入淡出，内页内容上浮，背景星光随鼠标轻微聚光，全部尊重 `prefers-reduced-motion`。`/` 不发起 `/api` 请求、不调用 AI、不写数据库；原有首页分区样式仍保留在样式文件中，继续服务独立子页面。

> 每日一句截图：[桌面端卡片](docs/screenshots/daily-quote-desktop.png) · [收藏夹（桌面端）](docs/screenshots/daily-quote-collection.png) · [移动端卡片](docs/screenshots/daily-quote-mobile.png) · [收藏夹（移动端）](docs/screenshots/daily-quote-mobile-collection.png)。

### 每日一句

- **内容来源与核实**：中国古典与近现代公版作品（《道德经》《论语》《孟子》《庄子》《周易》、王阳明《传习录》、苏轼、王维、王勃、张九龄、陆游、李白、鲁迅《故乡》、朱自清《春》、林徽因《你是人间的四月天》、戴望舒《偶成》等）与公版外国作品（泰戈尔《飞鸟集》郑振铎译；加缪《重返蒂巴萨》由项目按法文原文标注「编者译」）。所有引用保持通行原文、不改写；不收录无法确认作者或出处的网络流传句。棉花糖寄语 12 条为本项目原创，统一署名「棉花糖 · 云鲸信使 原创寄语」，不归属给任何名人。完整条目与出处见 `client/src/lib/dailyQuotes.ts`。
- **实现位置**：类型在 `client/src/types.ts`（`DailyQuote`、`QuoteFavorite`、`DailyQuoteType`、`DailyQuoteTheme`）；纯函数与内容库在 `client/src/lib/dailyQuotes.ts`；收藏读写与校验在 `client/src/lib/storage.ts`；状态与跨零点计时在 `client/src/hooks/useDailyQuote.ts`；每日卡片、弹层与收藏夹在 `client/src/components/tide/DailyQuoteCard.tsx`、`DailyQuoteDialog.tsx`、`TideQuoteCollection.tsx`；样式在 `client/src/styles/daily-quote.css`；接入点为 `TideCover.tsx`（按钮）与 `HomePage.tsx`（弹层状态）。
- **存储与兼容**：`STORAGE_SCHEMA_VERSION` 升到 5，只追加 `soulpet-quote-favorites` 键，不迁移或重写日记、心情、草稿、回信、记忆、宠物状态；非法或损坏的收藏数据会先另存备份再忽略，写入失败（如配额已满）时界面不假装已收藏并显示原因。
- **测试**：`client/src/lib/dailyQuotes.test.ts` 覆盖内容库配比、同日稳定、跨日切换、36 天不重不漏、收藏读写 / 清洗 / 损坏备份 / 全量清空；另用本机 Edge + Playwright 实测桌面（1440、1024、768、640）与手机（390、320）的封面按钮布局、弹层打开 / 关闭与焦点归位、收藏、刷新持久化、跨零点自动换句、收藏夹叠层与焦点循环、存储失败、36 句无溢出，axe WCAG A/AA 检查 0 违规。

### 情绪卡片悬停音乐

- **当前素材状态**：完整交互、播放器、全局开关与持久化已接入；**项目内没有任何歌曲音频文件**，因此当前悬停 / 轻触不会出声，开关下方会如实显示「这段乐声还没接入音频文件，选潮色不受影响。」，卡片不显示假的播放标记。需要你提供的 5 个 MP3 固定为：`client/public/audio/moods/happy.mp3`（开心 · 汪苏泷《有点甜》）、`calm.mp3`（平静 · 《Hanabi》）、`tired.mp3`（疲惫 · 《情根儿》（求求这老天爷））、`low.mp3`（低落 · 《泪海》）、`restless.mp3`（烦躁 · 《想自由》），每段 10–15 秒代表片段；格式、响度、剪法与运行后自查步骤见 **[docs/mood-music.md](docs/mood-music.md)**。
- **桌面端**：鼠标进入卡片即播放对应片段，移开在 500ms 内淡出后暂停；切换到另一张卡片先暂停上一首再播放新歌，全站只用一个 `Audio` 实例；快速划过多个卡片用递增 token 丢弃过期的加载结果，只响最后停留的一张；点击卡片仍只负责选中情绪，若此前被自动播放策略拦下，则借点击手势重试播放。
- **移动端**：触屏不依赖 hover；首次轻触同时选中并播放，再次轻触同卡片保持选中并停止，轻触另一张卡片先停旧歌再放新歌。
- **播放体验**：主音量 0.24 × 单曲增益（约 0.21），280ms 淡入；片段到达 15 秒上限或音频实际结尾时 180ms 收尾淡出并暂停，不循环；浏览器拦截自动播放（`NotAllowedError`）或素材缺失 / 加载失败都只给出一句安静提示，不抛错、不影响情绪选择；页面隐藏、切换步骤或组件卸载立即静音。
- **视觉与无障碍**：五张卡片原有布局、潮位管动效与选择状态不变；仅在真正出声的卡片顶部出现一枚取自 `--mood-tone` 的小药丸标记（音符 + 三根声波），下方新增同风格的低调「情绪乐声」开关（`role="switch"`），全部按钮触控高度 ≥ 44px；`prefers-reduced-motion` 下标记律动静止；情绪卡片的无障碍名称补上了可见英文副标（如「开心 Bright」）以消除标签不一致。
- **实现位置**：配置在 `client/src/lib/moodMusicConfig.ts`；单例播放器在 `client/src/lib/moodMusicPlayer.ts`；React 接入在 `client/src/hooks/useMoodMusic.ts`；开关、卡片事件与提示在 `client/src/components/tide/TideMoodStep.tsx`；样式在 `client/src/styles/mood-music.css`；开关读写 `loadMoodMusicEnabled / saveMoodMusicEnabled` 在 `client/src/lib/storage.ts`，`STORAGE_SCHEMA_VERSION` 升到 6，只追加独立键 `soulpet-mood-music`（`'on'` / `'off'`，默认开启），不改写旧数据。
- **测试**：`client/src/lib/moodMusic.test.ts` 15 项（固定映射、片段收拢、音量上限、偏好持久化与清空、单曲切换、竞态、淡入淡出、片段结束、自动播放拦截、素材缺失）；浏览器实测覆盖桌面（1440 / 1024 / 768）与手机（390 / 320）的布局、开关持久化、无素材提示与 axe；另用临时生成的本地测试音（仅测试时通过请求拦截提供，未写入项目）实测真实播放、淡入淡出、切歌不叠音、快速划过、片段自动停止、被拦截重试与触屏轻触流程。

> 悬停音乐当前界面（尚无音频素材，悬停后如实提示）：[桌面端](docs/screenshots/mood-music-desktop.png) · [移动端](docs/screenshots/mood-music-mobile.png)。

### 日记 `/journal`

独立的写信页：左侧信纸提供五枚情绪印章与自动草稿（沿用原来的 `soulpet-diary-draft` 键，跨页不丢），右侧为回信面板、情绪解读与记忆状态；这里的 AI 回信仍走 `/api` + DeepSeek，与首页的四步静态流程互不影响。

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
  → 宠物行为（action / mood / message）持久化并驱动小岛、回信面板与同行者护照的云鲸动作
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
| `soulpet-quote-favorites` | `QuoteFavorite[]` | 每日一句收藏快照（句子、作者、出处、类型、收藏日期），独立键，旧数据不需要迁移 |
| `soulpet-mood-music` | `'on' \| 'off'` | 情绪卡片悬停音乐开关，默认开启；独立键，旧数据不需要迁移 |
| `soulpet-meta` | `SoulpetMeta` | `schemaVersion`（当前为 6）、`lastSeenLevel`、`celebratedUnlocks`、创建 / 更新时间 |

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

## 验证记录（2026-12-19 · 数据看板）

- 修改前备份：工作区 `backups/soulpet-before-dashboard-20261219-203742`（源码，不含 `node_modules` / `dist` / `.git` / `server/.env`）。
- `npm run lint`：通过；`npm test`：客户端 **37/37** 通过（新增 5 项数据看板测试：固定 7 天窗口与空数据、按本地日期归组并忽略窗外 / 无效日期、缺失或非法情绪归入未记录、从 `soulpet-diaries` 读取并兼容缺字段旧信、损坏存储返回读取错误）；`npm run build`：通过。
- **浏览器回归**（Playwright + 本机 Edge，1440×900 / 390×844 / 320×568）：
  - 空数据：从封面打开看板、返回封面、`Esc` 关闭都正常，焦点回到「数据看板」入口；顶部两个数字为 0，主体显示「这一周还没有记录，慢慢来，岛一直都在。」，不绘制空柱状图。
  - 统计：测试数据最近 7 天共 4 封、跨 3 天，五种潮色为开心 1 / 平静 1 / 疲惫 0 / 低落 0 / 烦躁 0，缺失或非法情绪 2 封归入「未落笔 / 未记录」；窗外日期、未来日期和无法解析日期的旧信不计入；7 天日期、星期、每日封数 1/0/0/0/0/1/2 与柱高 50%/50%/100% 均和实际数据对应，今天高亮。
  - 删除与刷新：在往日来信删除那封缺少情绪字段的信后，重新打开看板变为总数 3、有记录 2 天、未记录 1 封，另一封今天的信仍在；刷新后数据保持一致。
  - 封面与边界：封面入口顺序为「进入潮汐 / 往日来信 / 数据看板」，鲸鱼图与素材 hash 未变，`animation-name: none`、`getAnimations().length === 0`；390 / 320 宽度下主按钮单独一行、两枚小入口并排，看板和封面均无横向溢出；看板没有启用鼠标星光跟随或图表动画，也没有 `/api` 请求和控制台错误。
  - 原有功能：往日来信桌面、移动端回归脚本再次通过（查看 / 收起回信、旧 AI 回信、无回信提示、删除确认与取消 / `Esc`、刷新持久化、进入潮汐）；封面和原有接口状态正常。

## 验证记录（2026-12-19 · 往日来信回信与删除）

- 修改前备份：工作区 `backups/soulpet-before-archive-replies-20261219-184120`（源码，不含 `node_modules` / `dist` / `.git` / `server/.env`）。
- `npm run lint`：通过；`npm test`：客户端 **32/32** 通过（往日来信 9 项，其中新增 3 项：收好信时假回信写入独立新键且不写 `soulpet-echoes`、旧 AI 回信 / 新假回信 / 无回信按 id 对应、删除假回信只清理对应 id）；`npm run build`：通过。
- **浏览器回归**（Playwright + 本机 Edge，1440×900 / 390×844 / 320×568）：
  - 通过原有四步连续收好两封不同潮色的信：假回信页显示不变，`soulpet-diaries` 增加 2 条，`soulpet-tide-replies` 保存的回信文本与回信页各段逐字一致（此时 `soulpet-echoes` 仍为 null）。
  - 往日来信按日期倒序展示这 2 封；逐封展开 / 收起时回信只对应本信，按钮在「查看回信 / 收起回信」切换，`aria-expanded` 同步；刷新后内容和回信仍在。
  - 混入旧信：有旧 AI 回信的信只显示它自己的旧回信；上一版首页保存但未存回信的信、`mood: null` 且无回信的信都显示「这封信当时没有留下回信」，不补造；顺序、日期时间与潮色标签正确。
  - 删除确认弹窗文案完整；点「取消」与按 `Esc` 都只关闭确认弹窗，往日来信仍开着，`soulpet-diaries` / `soulpet-tide-replies` / `soulpet-echoes` 原始字符串完全不变，焦点回到原「删除这封信」按钮。
  - 确认删除一封新信：只从 `soulpet-diaries` 和 `soulpet-tide-replies` 消失，另一封新信及其回信保留，原本展开的另一封信仍展开，焦点回到往日来信标题。确认删除一封带旧 AI 回信的信：`soulpet-echoes` 中对应回信也被清理，其余信件保留；刷新后只剩预期的 3 封。
  - 全程无控制台错误、无 `/api` 请求；封面仍是「进入潮汐」「往日来信」两个按钮，封面图 `getAnimations().length === 0`、`animation-name: none`；「进入潮汐」与返回封面正常；390 / 320 宽度下回信展开区与删除确认弹窗无横向溢出。

## 验证记录（2026-12-19 · 往日来信阶段）

- 修改前备份：工作区 `backups/soulpet-before-archive-20261219-181853`（源码，不含 `node_modules` / `dist` / `.git` / `server/.env`）。
- `npm run lint`：通过；`npm test`：客户端 **29/29** 通过（新增 6 项往日来信测试：空库、写入与倒序读回、保留已有旧信与额外字段、拒绝空内容与超长内容、稳定排序、本地日期时间格式）；`npm run build`：通过。
- **浏览器回归**（Playwright + 本机 Edge，1440×900 / 390×844 / 320×568）：
  - 空库：打开「往日来信」显示标题与指定空状态文案；顶部「返回封面」按钮与 `Esc` 都能关闭，关闭后焦点回到封面「往日来信」按钮，页面滚动恢复。
  - 写入：通过原有四步连续收好两封不同潮色的信，假回信正常；`localStorage['soulpet-diaries']` 新增 2 条，写到 `soulpet-diaries` 的旧信与额外字段原样保留。
  - 展示：往日来信按日期倒序显示新信、日期时间与潮色；旧信 `mood: null` 不显示标签；刷新后仍能读取；混入旧信后四封顺序正确，换行保留。
  - 封面：`进入潮汐` 与 `往日来信` 并排，原有主按钮位置与样式保留；封面图 `getAnimations().length === 0`、`animation-name: none`，没有云鲸状态条。320px 下两个按钮、往日来信页均无横向溢出。
  - 全程无控制台错误、无 `/api` 请求；`Esc`、`Tab` 焦点陷阱与焦点归还正常。

## 验证记录（2026-12-19 · 首页四步潮汐流程阶段）

- `npm run lint`：通过（ESLint；含新流程，并顺带修复 4 个原有文件里的 7 个 lint 报错）。
- `npm test`：客户端 **23/23** 通过（原 18 项 + 新增 5 项本地假回信测试：五种潮色、稳定输出、关键词线索、危机求助与空内容）。
- `npm run build`：通过（`tsc -b` + Vite 生产构建）。
- **浏览器流程回归**（Playwright + 本机 Edge，脚本在仓库外 `.qa/`）：在 1440×900、1366×768、390×844、320×568 下完整走通「封面 → 进入潮汐 → 选潮色 → 下一步 → 写信 → 收好这封信 → 回信 → 再写一封 / 返回封面」；无横向溢出、无控制台错误、无 `/api` 请求。
  - 封面 DOM 中只有一个 `button`（进入潮汐），不渲染 `SiteHeader` / `SiteFooter` / `MobileDock` / 旧云鲸状态条；桌面与移动端封面图的 `animation-name` 均为 `none`。
  - 情绪选择后 `aria-pressed`、读字与背景环境光同步更新；写信页聚焦时 `.tide-sky__sea` 透明度与亮度下降，失焦恢复；按钮 `pointerdown` 产生 `.tide-button__ripple`。
  - 回信页先显示等待态，再让回信段落逐段淡入；`prefers-reduced-motion` 下等待与上浮延迟归零，键盘 `Tab / Enter / Ctrl+Enter` 流程可用。
- **旧路由回归**：`/journal`、`/pet-space`、`/growth`、`/history`、`/memories` 与 404 仍带原站点头尾、页面标题与主标题正常渲染；首页路由已隐藏站点头尾和移动端 Dock。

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

# SoulPet 心屿 · 蓝调潮汐设计系统

> 本轮视觉重设计：**蓝调潮汐 · 夜光浮岛**（Blue Hour Archipelago）。
> 目标不是把旧版“晨雾花园”换一层皮，而是给 SoulPet 一套只属于它的色彩、字体、场景与交互语言。

## 1. 设计主张

| 维度 | 结论 |
| --- | --- |
| 产品 | 情绪记录与自我关怀工具：选今日心情、写日记、请云鲸信使回信、看成长期 |
| 受众 | 需要低压力倾诉与陪伴的年轻人、学生；不想被“治疗感”或“儿童感”包围 |
| 视觉温度 | 安静、通透、略带神秘；像蓝调时刻海面亮起的第一盏灯 |
| 视觉母题 | 月潮浮岛 × 云鲸信使 × 潮汐水位 × 海玻璃与月光 |
| 设计读数 | 视觉差异 8/10 · 动效强度 5/10 · 信息密度 4/10 · 素材依赖 8/10 · 品牌保真 7/10 |

### 两遍法：先计划，再对照 brief 自检

**第一遍（初始计划）**：沿用暖米色 + 衬线大标题 + 陶土色强调，加一些云朵与圆角卡片，做成“治愈系”。

**第二遍（自检后改掉）**：
- 暖奶油底 + 陶土强调是当下 AI 生成页最常见的安全牌，既不像一座岛，也无法让 SoulPet 被记住 → 换成**深海靛青 / 海玻璃 / 月光琥珀**的蓝调夜海。
- 圆角卡片堆叠会回到“后台管理系统 + 指标卡”的结构 → 改用**整幅场景、连续色场、细线分栏、潮汐切角面板、潮位管**。
- 编号章节、全大写眉题、中文标题旁的斜体英文标签会显得模板化 → 去掉所有章节编号（成长等级除外，它本身就是序列），改用“中文小标 + 小写拉丁手写体”的编辑式引题。
- 儿童卡通鹿与动物表情不符合“高级治愈” → 宠物改为**云鲸「棉花糖」**：闭眼、半透明海玻璃鳍、脊背星座，靠光晕、星点与低语表达情绪，而不是靠夸张表情。
- 首页原先只把写日记与回信放在子页面 → 首页直接嵌入可编辑、可保存、可请求 AI 回信的完整流程。

## 2. Token

### 色彩

| 名称 | Hex | 角色 |
| --- | --- | --- |
| Abyss 深渊 | `#05141d` | 页脚、最深背景 |
| Night 夜海 | `#071923` | 全站基础底色 |
| Deep 深潮 | `#0e2b36` | 暗面板、渐变中段 |
| Lagoon 潟湖 | `#14515a` | 暗面板高光、按钮 |
| Sea Glass 海玻璃 | `#8fc7bc` | 主强调、宠物光晕、暗底链接 |
| Sea Soft 浅潮 | `#b9ded4` | 暗底次级文字、标题渐变起点 |
| Paper 盐雾纸 | `#edf2ec` | 亮色内容区（冷调，不是奶油色） |
| Sheet 信纸 | `#fbf8f0` | 信纸面板、对话弹层 |
| Pearl 珍珠白 | `#f3efe5` | 深底正文、反白按钮文字 |
| Moon 月光琥珀 | `#f0d09a` | 主 CTA、高亮、成长星光 |
| Coral 珊瑚 | `#e38e76` | 只用于「烦躁」与错误/离线提示 |
| Ink 墨海 | `#0c2530` | 亮底标题与正文 |

情绪色（`lib/moods.ts`）与宠物光晕联动：开心 `#f0c36a`、平静 `#7fc2b2`、疲惫 `#93a4d4`、低落 `#a892cc`、烦躁 `#e28f77`。所有情绪色同时提供 `tint / ink`，保证浅底印章对比度。

### 字体

| 角色 | 字族 | 用法 |
| --- | --- | --- |
| 展示中文 | **ZCOOL XiaoWei（站酷小薇）** | 首页主标题、页面标题、分区大标题、等级名 |
| 信纸标题 | **阿里妈妈刀隶体** | 仅「给今天的自己，留一封信」一处，`--font-lishu` |
| 正文中文 | **Noto Serif SC Variable（思源宋体）** | 导语、正文、信纸与回信、说明 |
| 拉丁展示 | **Cormorant Garamond Variable** | 品牌字 SoulPet、大数字、斜体引题 `an island that writes back` |
| 界面 | **Manrope Variable** + 苹方/微软雅黑 | 按钮、标签、元信息、表单与图表刻度 |

字号：展示标题 `clamp(2.7rem, 5vw, 4.5rem)`；首页主标题 `clamp(3.1rem, 6.3vw, 6rem)`，移动端 `clamp(2.35rem, 12vw, 3.5rem)`；正文 16–18px，行高 1.85–2.05；行宽控制在 30–36em。

> **字形修正**：ZCOOL XiaoWei 的全角标点自带很宽的右侧留白，且「回」字在字体中是一个实心方块。`components/ui/display-text.tsx` 会在展示标题中把 `，。？！、：；` 收紧（`.punct`），并把「回」切换为思源宋体（`.glyph-fix`）。

### 版式、切角与阴影

- 栅格：`shell-container` 最大 1320px，左右留白 `clamp(2.25rem, 6vw, 6rem)`；亮暗色块整幅铺满，不做悬浮卡片。
- **潮汐切角**：重要面板只在一到两个对角使用大圆角，其余保持小圆角——`8px 48px 8px 48px`（信纸）、`48px 8px 48px 8px`（回信）、`48px 8px 8px 8px`（同行者护照）。按钮与印章保持胶囊/圆形。
- 阴影只给真正浮起的表面：信纸 `0 34px 64px -44px`，回信面板 `0 44px 80px -44px`，夜间护照 `0 38px 80px -48px`。
- 分隔靠 1px 细线与色场变化，不靠卡片描边。

### 动效

| 场景 | 实现 | 曲线/时长 |
| --- | --- | --- |
| 主场景呼吸 | 背景海岛极缓慢推近与左移 | 30s ease-in-out alternate |
| 云鲸光晕 | 随心情变色的径向光，缓慢明暗与缩放 | 7s ease-in-out infinite |
| 脊背星点 | 随等级点亮 1–5 颗，交错闪烁 | 3.8s，逐颗 delay |
| 潮位管 | 选中时水位从 18% 升到 84%，管体上浮 | 0.75s `cubic-bezier(.32,.72,0,1)`；上浮 `spring` |
| 页面切换 | 淡入 + 14px 上移 | 0.6s `cubic-bezier(.22,.8,.26,1)` |
| 弹出层 | 缩放 0.97→1 + 上移 + 淡入 | 0.42s；遮罩淡入 0.28s |
| 加载回信 | 金色骨架屏流光 | 2.2s linear |
| 全局 | `prefers-reduced-motion` 下全部降至 0.01ms；`MotionConfig reducedMotion="user"` | — |

## 3. 版式规划

**桌面端首页（≥1280px）**

```
┌──────────────────────────────────────────────────────────────┐
│  ◉ SoulPet │ 心屿        [岛屿][日记][历史][成长]     日期 停一停 │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│   SoulPet 心屿  an island that writes back        ◯ 月亮     │
│   把今天的心事，                                    ╱ 云鲸     │
│   轻轻放进潮汐。                              ▒ 浮岛 / 花房    │
│   蓝调时刻，浮岛亮起第一盏灯……                    ╲ 瀑布      │
│   [ 写下今天 ]  [ 听棉花糖回信 ]                    潮汐       │
│   ● 蓝调时刻 · 岛灯已亮   12月18日  翻开来信                   │
│  ┌───────────────────────────────────────────────────────┐   │
│  │ (鲸) 棉花糖 云鲸信使 在月潮上空   “今天的你……”  Lv.2 ──  │   │
│  └───────────────────────────────────────────────────────┘   │
├──────────────────────────────────────────────────────────────┤
│  今日潮汐                         五支潮位管（水位随选择升降）   │
│  平静 Still   [大字号情绪名]        ▯  ▯  ▮  ▯  ▯              │
│  “海面很平，我陪你慢慢浮一会儿。”    开心 平静 疲惫 低落 烦躁    │
├──────────────────────────────────────────────────────────────┤
│  [亮色盐雾纸]  把心事写下来，潮水会替你回信。                    │
│  ┌─ 信纸 8/48 切角 ─────────┐  ┌─ 深水回信 48/8 切角 ───────┐  │
│  │ 日期 · 印章 · 提示        │  │ 云鲸肖像（情绪光晕）        │  │
│  │ ─ 横线信纸编辑区 ─        │  │ 棉花糖的回信 · 连接状态     │  │
│  │ 草稿状态        字数      │  │ 最新一封 · 回信 / 空状态    │  │
│  │ 隐私提示      [收好这封信] │  │ [ 请棉花糖回信 ]           │  │
│  └──────────────────────────┘  └────────────────────────────┘  │
├──────────────────────────────────────────────────────────────┤
│  [深色] 一起游过的海域   Lv.02 微光浮游 │ 3 个大数字 + 七日潮汐   │
├──────────────────────────────────────────────────────────────┤
│  岛不催你靠岸。  [写今天的信] [翻阅来信]                        │
├──────────────────────────────────────────────────────────────┤
│  页脚：品牌宣言 / 导航 / 数据与 AI 边界 / 免责声明               │
└──────────────────────────────────────────────────────────────┘
```

**手机端（≤390px）**

```
┌──────────────────────────────┐
│ ◉ SoulPet │ 心屿      [停一停] │
│                              │
│ SoulPet 心屿                │
│ 把今天的心事，                │
│ 轻轻放进潮汐。                │
│ 蓝调时刻……                   │
│ [ 写下今天 ] [ 听棉花糖回信 ]  │
│ ● 蓝调时刻 12月18日 翻开来信   │
│ ┌──────────────────────────┐ │
│ │  海岛主场景 56vw 高       │ │
│ └──────────────────────────┘ │
│ (鲸) 棉花糖 …“低语……”        │  ← 与场景下沿叠压
├──────────────────────────────┤
│ 今日潮汐 → 情绪大字 → 5 支潮位管 │
│ 信纸（整宽）→ 深水回信（整宽）    │
│ 成长海域（单列）→ 收束 → 页脚    │
├──────────────────────────────┤
│  [岛屿]  [日记]  [历史]  [成长]  │  ← 固定底部玻璃 Dock
└──────────────────────────────┘
```

对齐：暗场大标题左对齐；收束页与呼吸对话框居中；元信息、标签与数据刻度普遍左对齐，数字使用 Cormorant 的旧式比例形成编辑感。

## 4. 品牌与角色

- **品牌标记**：一枚缺口圆环（月轮）包住一滴潮光，底部一道波纹；在 20px 与 favicon 中仍可辨认。页眉采用 `SoulPet │ 心屿` 字标组合，去掉旧版橙色方印。
- **云鲸信使「棉花糖」**：闭眼、珍珠白身体、海玻璃色半透明鳍，脊背上有金色星座细线。它不靠夸张表情卖萌，而是靠**光晕颜色、低语文本、星点数量**表达状态：
  - 心情 → `--mood-tone` 决定肖像光晕、状态条圆环、信纸印章与首页潮汐环境光。
  - 成长等级 → 脊背星座点亮 `min(level, 5)` 颗星（`CompanionPortrait`）。
  - 口吻 → 服务器提示词同步改为「在月潮上空慢慢游动的云鲸」，保留原有的克制、具体、不诊断、不空泛安慰等原则。
- **成长阶段**（`lib/growth.ts`）：初醒的潮汐 → 微光浮游 → 半湾月潮 → 星群回游 → 整片心海；公式不变（信 +12、有心情的日子 +4、每 100 升一级）。

## 5. 定制插画资产

| 文件 | 规格 | 用途 |
| --- | --- | --- |
| `client/public/art/island-hero.webp` | 2400×1371 · WebP q88 · 244KB | 首页桌面满幅主场景 / 手机端场景窗 |
| `client/public/art/companion-whale.webp` | 1400×1400 · WebP q88 · 81KB | 回信面板、同行者护照、404、子页标题暗纹 |

两张均为本次重设计通过 ImageGen 生成、再压缩为 WebP 的项目专属素材（生成画幅 16:9 2K 与 1:1 2K）。

**主场景英文 prompt**

> A breathtaking wide cinematic matte painting of a dreamlike floating island at blue hour, viewed from across a calm luminous sea. The island sits in the right two-thirds of the frame: white chalk cliffs and mossy terraces, an ancient wind-bent tree strung with tiny warm lanterns, a small glass conservatory glowing amber, thin waterfalls dissolving into drifting mist, bioluminescent turquoise tide pools along the shore, floating rocks and strands of sea-glass light. A giant pearl-white full moon hangs low behind the island, casting a soft silver-gold path across the water. A gentle celestial sky whale with a pearl-white luminous body and translucent sea-glass fins glides gracefully through the air above the lagoon on the right, tiny golden constellation dots along its back, calm and elegant, not cartoonish. The left third of the frame is open, calm, deep indigo-teal sky and still dark water with soft mist, clean negative space for typography. Color palette: deep indigo #0B1E2C, deep teal #14515A, sea-glass aqua #8FC7BC, pearl white #F3EFE5, muted moon gold #F0D09A, very restrained warm coral glints. Painterly, atmospheric, rich detail, soft volumetric light, serene, premium, sophisticated, dreamy but not childish. No people, no text, no words, no letters, no logo, no watermark, no border, no frame.

**云鲸肖像英文 prompt**

> A serene square portrait of a celestial sky whale spirit floating in a deep indigo-teal night sky filled with soft mist and a few tiny stars. The whale is centered, three-quarter view, with a pearl-white luminous body, translucent sea-glass aqua fins like frosted glass, a calm closed-eye expression, tiny golden constellation dots and fine star-lines along its back, and a faint warm amber glow beneath its belly. Small luminous pearls, sea-glass bubbles, and drifting mist surround it. Painterly, atmospheric, premium storybook illustration for adults, soft volumetric lighting, elegant and gentle, not cartoonish, not a toy. Color palette: deep indigo #0B1E2C, deep teal #14515A, sea-glass aqua #8FC7BC, pearl white #F3EFE5, muted moon gold #F0D09A. Centered composition with soft dark negative space around the subject, subtle vignette. No text, no words, no letters, no logo, no watermark, no border, no frame, no island, no buildings.

> 说明：以上为 AI 生成视觉素材，不等同于矢量终稿；如需商业发布，请按使用平台的条款自行确认版权与素材规范。

## 6. 文案原则

- 动词开头、句子大小写：按钮说「写下今天」就滚到写信区；说「收好这封信」就显示「收好了」；说「请棉花糖回信」就出现「棉花糖的回信」。
- 不道歉、不空泛：空邮袋写「棉花糖的邮袋还是空的。先写下今天的第一封信，它才有话可回。」并给出「去写第一封信」。
- 边界透明：信纸下注明本地存储；回信按钮下注明会发送给 DeepSeek；页脚保留非医疗与危机求助提示。
- AI 状态可读：`正在寻找棉花糖 / 云鲸在线 / 信使未配置 / 信使离线` 四种信号；离线与未配置时不出现发送按钮，改为说明与「非 AI」自问提示。

## 7. 自审：出门前摘掉一件配饰

- 摘掉了旧版的橙色方印、章节数字 `01–04`、全大写英文眉题与大量同尺寸圆角卡片。
- 摘掉了宠物卡片里的重复装饰；场景只保留一个记忆点——**月潮上的云鲸与浮岛**。
- 全页只在「潮位管升起」这一处使用较强的弹性动效，其余动效保持缓慢、可预期。
- 亮暗色场严格交替：暗（英雄）→ 暗（潮汐）→ 亮（写信）→ 暗（成长/收束/页脚），节奏清楚，不用每段都加装饰。

## AI 情绪理解阶段的界面补充（2026-12-18）

本阶段没有更换视觉方向，只是在蓝调潮汐里新增四处界面，沿用同一套 token 与「潮汐切角」语言：

- **情绪解读卡**：长在回信面板内部，顶部一条月光渐变细线；「此刻主要是」后接思源宋体月光色的大号情绪词；强度用 5 根由矮到高的「潮位刻度」表示（与首页潮位管呼应）；情绪原因左侧一条月光细线；「你需要的 / 棉花糖会」用两道细线分栏；记忆状态行用 `14px 3px` 的潮汐切角与浅海玻璃描边，失败时切到珊瑚提示色。没有新增独立圆角卡片。
- **记忆收藏页 `/memories`**：夜海底 + 漂流瓶式行列表（细线分隔、无卡片堆叠）；每行左侧一颗光点按类别区分（月光 / 珊瑚 / 海玻璃）；类别英文用 Cormorant 斜体小标；删除是安静的文字按钮「放回海里」，悬停才转为珊瑚色。
- **成长页新增**：里程碑行（细线 + 月光圆章，未点亮为空心锁）、陪伴动作星座网格（未解锁降低存在感但不消失）、记忆收藏入口带（月光渐变底的宽条，展示最新一条记忆）。
- **升级弹层**：深色对话框 + 散落星点 + 发光品牌标记 + Cormorant 斜体 `Lv.02` 与站酷小薇阶段名，关闭按钮文字「继续一起往前游」。
- **危险操作**：新增 `.btn--danger`（珊瑚渐变 `#f0a48d → #d9755c`）与 `.btn--danger-outline`；深色区按钮单独调亮描边与文字，保持 AA 对比度（axe-core 0 违规）。
- **云鲸行为动画**：`motion-swim / near / quiet / gentle / playful / soothe` 六组低幅度动画（7–11s 循环，游动 ±1.8% 位移、活泼 4.4s 轻跃、星光安抚只让光晕与星点呼吸），全部在 `prefers-reduced-motion` 下停用；不引入随机位移或假的情绪反应。

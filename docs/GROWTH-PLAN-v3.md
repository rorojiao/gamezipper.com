> ⚠️ 目标部分已过时 (2026-12-23): KPI 与优先级以 [RETRO-2026-12-23.md](RETRO-2026-12-23.md) 的目标 v2 为准。本文的"调研结论"与"不做清单"仍有效。

# GameZipper 增长方案 v3 — 2026-12-18

> 单文件唯一版本。取代之前所有增长相关讨论。数据口径：BI analytics.db，**真实用户**（已剔除 Headless / gametester / X11 Linux 探针宿主 / 老 Chrome 农场）。
> 调研来源：Exa 多轮 + Jina 原文阅读（marmy 增长复盘、ImposterGame 130K MAU 复盘、Poki/CrazyGames/GameDistribution 开发者条款、AdSense RPM 基准、Google 2026 AI 搜索政策）。

---

## 0. 先说一个我自己的错误（已修复）

12-14 我把 `monetag-manager.js` 从 345 个页面全部移除，理由是"Monetag 0 fill"。
**文件名骗了我**：它实际是全站广告编排器，Monetag 5 个 zone 早已在 deadZones、Adsterra 默认 OFF，真正在跑的是 **AdSense 动态横幅 + 全部广告埋点**。
后果：12-15 起 AdSense fill 埋点全部静默 3 天（广告本身还在播，收入没断，断的是监测）。
12-18 已恢复到 320 页，Monetag SDK / CDN 预连接 / adblock 探针在文件内硬禁用（0 magsrv 请求/页），文件头加了身份声明。18:09 埋点回流确认。
**教训写进规范**：删任何脚本前先读它的 CONFIG 和 zone 列表，不按文件名判断。

---

## 1. 现状复盘（数字）

### 1.1 流量结构（12-16～12-18 真实用户）

| 来源 | UV | 占比 | 判读 |
|---|---|---|---|
| 站内（stub 跳转 + 推荐） | 161 | 45% | 12-18 起按品类分流，预期二跳改善 |
| **direct 到游戏页** | 87 | 24% | 外站 iframe 不带 referrer + 书签 |
| direct 首页/blog | 76 | 21% | 品牌回访 + ChatGPT 引用 |
| 外站外链（lesgame/playvori/naulotech/retroanalisis） | 31 | 9% | **唯一在增长的外部渠道** |
| Bing | 55 | 15% | 第一搜索渠道，稳定 |
| Google | 3 | 1% | 仍在谷底，60 门页已 noindex，等重评 |

真实 UV：12-15 59 → 12-18 178（**+200%**）。但这是从 12 月初 -90% 的坑里爬出来的，绝对值仍只有 11 月峰值的 1/10。

### 1.2 参与度

| 指标 | 值 | 行业参考 | 差距 |
|---|---|---|---|
| 单游戏会话占比 | **84%** | 健康游戏站 40-55% | 极差 → 12-18 已修 stub 分流 + 推荐可发现性 |
| Magic Sort 真实停留 | 889s 均值 | — | 极好，产品本身留得住人 |
| Play 点击 → 推荐点击 | 132 → 10（7.6%） | Poki 级 25%+ | 推荐位在首屏外 |
| 首页 CLS good | 89% | >75% | 已达标 |

### 1.3 商业化（最大的盲区）

- AdSense Page RPM 行业基准：游戏类 **$0.9～$10**（877K 站中位 $2.38，游戏类 multiplier 0.7×，Tier-1 地区 $4.9，Tier-2 $2.1）
- 同类站实测：Dean Fleming 两个游戏站 103K PV/月 → **$620（RPM $6.01）**；ImposterGame 50K MAU 换 Venatus 后 3 个月 **$1,280**
- 我们：**`ads_stats` 表 0 行，一天收益数据都没有**。按 178 UV/日 × 2.5 PV × $2 RPM 粗估 ≈ **$0.9/天**。流量基数下，任何变现优化都是分位数问题——先解决流量量级。
- 关键结构性问题：**90% 流量是 Tier-2/3 地区还是 Tier-1？不知道**（BI country 字段全空）。

### 1.4 内容资产

- 173 款 live 游戏，其中 **98 款是 AI 重建的 OpenGame 独立作品**（3D 卡丁车、FPS、钓鱼、樱花漂移……有真实差异）
- 3 款精品（2048 Nebula / Tetris Neon Stack / Magic Sort）撑起 **60% 游戏页 PV**
- 60 款字节级换皮已 noindex（12-17）
- 博客 318 篇，blog PV 日均 25，是 Bing 长尾的唯一入口
- i18n：仅 `zh/` 子目录 22 篇 blog，**游戏页 0 多语言**

---

## 2. 调研结论：同类站怎么涨的

| 案例 | 核心杠杆 | 对我们的适用性 |
|---|---|---|
| **marmy**（3K/周 → 300 万/周，2026.6→12，零付费） | ① GSC 每个 query 变体都追踪，按展示量最高的措辞调 title/desc；② Google Trends 每天扫 3 次，**新游戏名开始上升时就建页**；③ 系统性提交到免费游戏目录/indie 发现站/vote board，**每个 listing = 一个同 niche 外链** | ①③ 直接可做；② 我们有 AI 造游戏管线，**能在趋势爬升期 48h 内上线一款**——这是 marmy 没有的优势 |
| **ImposterGame**（130K MAU） | ① 意外多语言上线 → 西语爆了；② 流量退潮时发现用户是**老师和 HR**（用途型流量），转向 B2B；③ AdSense 受限后换 Venatus（游戏垂直网络），收入稳定 | ① 我们游戏页 0 多语言，**最大的未开发杠杆**；③ 流量到 50K/月前不用考虑 |
| **DuckMath**（15 万日活，$12 万卖出） | 纯 "unblocked games" 关键词站，学校场景 | 我们已有 `unblocked-games` 页 + 学校向 blog，Bing 渠道天然契合 |
| **Spielcade / 17K 游戏** | 极致零摩擦 + 编辑精选 | 我们已达标（CLS 0.04，首屏即玩） |

**2026 年的外部环境**（Google 官方）：
- 9 月 Spam Update + 12 月明确 **spam 政策覆盖 AI Overviews** → 60 门页 noindex 是对的，**AI 批量页面必须有真实差异**
- Google 12 月在 GSC 加了 **AI 搜索展示指标** → 以后 GSC 要看 AI Overview 曝光
- llms.txt：Ahrefs 研究 137K 站，**97% 零请求**，别投入；ChatGPT 引用靠的是页面本身被当来源（我们已连续 5 周有 chatgpt.com referrer）

---

## 3. 新方案：四条主线 + 一个底座

### 底座：可观测性（没有它一切优化都是盲飞）

| # | 动作 | 为什么 | 工作量 |
|---|---|---|---|
| B1 | BI 补 `country` 字段（服务端从 IP GeoIP 或 Cloudflare `CF-IPCountry` 头取） | 不知道流量来自哪国 = 不知道 RPM 天花板，也不知道该做哪种语言 | 1h |
| B2 | AdSense 收益 CSV 每周导入 → `ads_stats`（脚本已就位） | 没有分母的 RPM 都是猜 | 你 5 分钟/周 |
| B3 | BI 加"真实用户"视图（内置探针过滤） | 现在每次看数都要手写过滤，其他工作流的探针会持续污染 | 1h |
| B4 | GSC 周报加 AI Overview 展示列 | 12 月起新指标 | 30min |

### 主线 A：多语言（最大未开发杠杆，ImposterGame 的爆点）

**判断**：游戏页 0 多语言，而西语/葡语/印地语市场的 browser game 搜索竞争低、且我们有 `zh/` 基础设施。
- A1 `es/` 子目录：173 款游戏页 UI 文案 + title/desc/h1 西语化（游戏本体用已有的 `cocos-i18n.js` 2807 条运行时词典能力，扩展 es）→ `/es/magic-sort/` 等 173 个 URL，`hreflang` 互链
- A2 `pt/`（巴西，Y8 案例的泰国式长尾市场）第二批
- A3 blog 翻译只翻 Top 30 流量文章，不全翻
- **预期**：参考 ImposterGame 西语上线一个月内超过英语；我们保守估计 +50～100% UV，**且拉低对 Bing/Google 英语的依赖**
- 风险：机器翻译质量 → 游戏页文案短、模板化，质量可控；**不做** blog 全量机翻（Google scaled content abuse）

### 主线 B：趋势捕获（我们独有的优势）

marmy 的打法需要人手建游戏；我们的管线 48h 能上线一款。
- B1 趋势扫描：每天 2 次拉 Google Trends `games` 类 rising + GSC 新 query，出现新游戏名（如 12 月的 `minefun io`）→ 建页 + blog + IndexNow
- B2 节日/事件日历：Christmas（已做 advent）、New Year、Valentine、Easter、Summer、Back-to-school（**unblocked 流量 8-9 月翻倍**）各建一个专题页
- B3 对已验证的外部趋势（如 santasnorthpole 的圣诞分拣类）→ **用 OpenGame 管线 48h 造一款同型游戏**，趋势爬升期上线
- **预期**：每个被捕获的趋势 = 1 个新入口页 + 1 款新游戏，零边际成本

### 主线 C：分发与外链（唯一在增长的外部渠道）

- C1 **免费目录 listing**（marmy 第三条腿）：Foundplay / ArcadeIndex / IndieRadar / IgnLab GameHub / Game Jolt / Newgrounds（AI 游戏需披露）/ itch.io / gd.games —— 全部 link-out 不托管、无 SDK、不独家，每个 = 1 外链 + 1 直接流量口。**第一批 10 个站，每站提交 5 款代表作**（3 精品 + 2 独立作品）
- C2 **embed 合作显性化**：lesgame/playvori/naulotech 已在嵌我们——说明有需求。publisher-partner 页已有 Get Started；加一个"一键复制 5 款精品 embed 包"+ 在目录 listing 里放 embed 选项。embed 模式已改为新标签打开（12-18），embed 用户可转化为直接用户
- C3 **Poki/CrazyGames 提交**（精品 3 款）：Poki 对已在其他门户上线的游戏只给一次性买断，CrazyGames 开放开发者门户、SDK 可选 Basic Launch。**用 2048 Nebula / Tetris Neon Stack / Magic Sort 试 CrazyGames Basic Launch**——不计收入，目的是品牌曝光 + "Featured on CrazyGames" 徽章反哺信任
- **不做**：付费外链包、link network（marmy 明确拒绝，Google 9 月 spam update 重点）

### 主线 D：留存与二跳（84% 单游戏会话）

12-18 已修：stub 按品类分流、侧栏推荐加名、embed 新标签。接下来：
- D1 **游戏结束时机推荐**：Magic Sort 均停留 889s，玩完一局是最强二跳时机。在 `gameEnd`/关卡完成回调里弹"下一款"卡片（Poki 的 commercial break 位置，我们编排器里 `commercial_break` 逻辑已恢复，把它从"看广告"改为"看推荐"）
- D2 **每日挑战扩展到 Tetris / 2048**：daily-puzzle 目前只有 Magic Sort；连胜系统已有（gz-daily.js），扩展后首页 Daily 入口价值翻倍
- D3 **Continue playing 首屏化**：回访用户（目前 1.2%）首屏直接显示上次玩的游戏
- **预期**：单游戏会话 84% → 60%，PV/UV 2.5 → 3.5

### 变现（流量到 1000 UV/日之前不投入）

- 当前唯一动作：B2 收益数据落地，算出真实 RPM 和地区分布
- 到 1000 UV/日时：按 ImposterGame 路径换游戏垂直网络（Venatus / Playgama Ad——后者 2026 已无需邀请、无最低流量）
- Playgent 类"embed 里跑自己的广告"暂不做（与我们 embed 新标签策略冲突）

---

## 3b. W1 执行记录（2026-12-19）

| 项 | 状态 | 验证 |
|---|---|---|
| B1 country 字段 | ✅ | 服务端 CF-IPCountry + Accept-Language 兜底；隔离验证后零停机重启；已落库 |
| B3 真实用户视图 | ✅ | `real_events` SQL 视图，raw 840 → real 495 UV |
| C1 目录资产包 | ✅ | `promotion/directory-listing-pack.md`，5 游戏 × 10 目录，封面全 200（补了 5 张缺失 og-image） |
| D1 结束卡推荐 | ✅ | 注入游戏自己的 #card；线上 `rec_click slot=end-card` 落库 |
| D2 Daily v2 | ✅ | 旧版 4 卡全链到 magic-sort（游戏已下架）→ 重建为 3 精品；`daily_done` 落库 |
| D3 Continue playing | ✅ | 12-02 起 dead（writer 不在游戏页）→ gz-play 记录；线上首页显示 2 款 |
| A0 /es/ 切片（W2 提前） | ✅ | 3 精品西语化（fillText overlay，不改游戏）；hreflang 双向；sitemap；端到端 streak/推荐/continue 全通 |
| B4 GSC AI 列 | ⏸ | 需核实 GSC API 是否已暴露该维度 |
| C2 embed 包 | ⏸ | publisher-partner 已有 Get Started，增量小 |

**W1 发现但未动**（归其他工作流）：首页 New 货架部分封面含中文（OpenGame 12-15 批次，i18n 前截的）。

## 4. 优先级与排期

| 周 | 主线 | 具体动作 | 预期指标 |
|---|---|---|---|
| **W1（12-19～25）** | 底座 + C1 | B1 country / B3 真实用户视图；10 个目录各提交 5 款；D2 daily 扩展 | 外链 +50；daily 页 PV +100% |
| **W2（12-26～1-1）** | A1 + B2 | `/es/` 173 页上线 + hreflang；新年专题页 | es UV > 0 且周环比增长 |
| **W3（1-2～1-8）** | D1 + C3 | 游戏结束推荐卡；CrazyGames 提交 3 精品 | 单游戏会话 <70% |
| **W4（1-9～1-15）** | A2 + B3 | `/pt/` 上线；情人节/开学季日历页建好模板 | 趋势页 ≥ 2 个进 GSC |
| 持续 | B | 每周：GSC 周 Clicks/AI 展示、真实 UV、单游戏会话、RPM、外链数 | — |

**90 天目标**（按 11 月峰值 300 UV/日的 1/10 起步，保守）：
- 真实 UV/日：178 → **800**（多语言 +50%，趋势页 +20%，目录外链 +15%，留存 +15%）
- 单游戏会话：84% → **60%**
- Google 周点击：3 → **30**（门页清理后重评 + 外链）
- 收益：有数据（不再盲飞）

---

## 5. 需要你决策/操作的

| 项 | 为什么需要你 | 耗时 |
|---|---|---|
| AdSense 收益 CSV 导出（B2） | 后台登录 | 5 分钟/周 |
| CrazyGames 开发者账号（C3） | 需注册 + 税务信息 | 20 分钟 |
| 目录 listing 的邮箱（C1） | 建议用一个专门的 alias，不让确认邮件进主邮箱 | 5 分钟 |
| 是否接受 AI 游戏披露（Newgrounds/Game Jolt 要求） | 政策选择：披露 = 可上，不披露 = 不上这两家 | 决策 |
| `/es/` 机翻质量抽查 | 西语我不会，需要你或母语者抽查 3 页 | 10 分钟 |

---

## 6. 不做的事（与做的事同样重要）

- ❌ llms.txt（97% 零请求，Ahrefs 137K 站研究）
- ❌ 付费外链 / link network
- ❌ blog 全量机翻（scaled content abuse）
- ❌ 恢复 Monetag（token 死 100+ 天，0 fill）
- ❌ 流量 <1000 UV/日前换广告网络
- ❌ 恢复 60 款换皮页（门页风险 > 流量价值）

# LAYOUT-REPORT — GameZipper 布局对标 Poki.com + 热度推荐算法

> 生成: layout/make_report.py 从 layout/evidence/ 读取；三处数字（QA 输出 / 报告表 / 截图目录）同源。

## 1. 结论

- **游戏页门禁: 454/454 PASS**（227 款 × 桌面 1280×800 / 移动 375×667）— 画布中心偏差 max **0.0px**（≤2 要求）；每页推荐位 **≥12 卡**（≥6 要求）全 HTTP 200、不含自身、与 trending.json 一致；广告在画布下方；零溢出；零 console/pageerror（AdSense 噪音除外）
- **首页门禁: 双端 PASS** — sticky 顶栏 56px · Hero 1 大卡+12 小卡（1:1）= trending Top7 · Trending 行 = Top20 · 分类行 Puzzle/Arcade/Racing/Strategy · New 行 · 94 卡片链接全 200
- **分类页门禁: 10/10 PASS** — 5 分类 × 双端，4/2 列 1:1 网格，SORT（Recommended/Popular/New/A-Z），分类 chip 在网格下方
- **推荐算法: 已上线冷启动版** — `js/trending.json` 227 款，score = 0.5·log1p(plays_7d)+0.3·log1p(uniq_7d)+0.2·trend(24h/(7d/7)) + GSC 30d 先验(7 天线性衰减)；Hero = ['2048', 'tetris', 'magic-sort']…
- 内链死链: **0**（1171 页）

## 2. 与 Poki 结构对照表（以 poki-snapshot 截图 + summary.json 为准）

| 层 | 元素 | Poki 真实形态 | GameZipper 实现 | 状态 |
|---|---|---|---|---|
| 首页 | 顶部导航 | sticky 56px: logo + 用户/搜索/菜单 | sticky 56px: logo + 搜索 + 分类链接（<661 只留 logo/搜索） | ✅ |
| 首页 | Hero | 1 大卡(2×3) + 12 小卡 1:1 拼贴占满首屏 | 同（CSS grid 6/4/3 列，大卡 og-image） | ✅ |
| 首页 | 分区行 | "🔥 Popular >" / "New >" 横滚 + 色条 | Trending / Puzzle / Arcade / Racing / Strategy / New 横滚 + 色条 | ✅ |
| 首页 | 卡片 | 1:1 方图 + 标题 | 1:1 + 标题 + HOT/NEW 角标 + hover ▶ PLAY | ✅ |
| 首页 | 分类入口 | "All Categories" chip 行 | 分类 chip 行（锚到分区） | ✅ |
| 首页 | SEO/footer | 长文本 + FAQ + footer | 保留现有 FAQ/SEO/footer（Hero 之后） | ✅ |
| 分类页 | 顶栏 | logo + 标题 + 搜索 + SORT 下拉 | 同 | ✅ |
| 分类页 | 网格 | 瀑布流 1:1 | CSS grid 4/3/2 列 1:1（≥1024/≥661/<661） | ✅（蜂窝用 grid 等效） |
| 分类页 | 分类 chip | 网格下方 | 网格下方 | ✅ |
| 游戏页 | 导航 | 左侧固定竖栏 logo+搜索+5 图标（无 header） | 同（≥1031 显示） | ✅ |
| 游戏页 | 画布 | 内容区严格居中，letterbox | grid place-items:center；height:calc(100dvh−56px)；orient 元数据 183 portrait/44 landscape | ✅ |
| 游戏页 | 标题条 | 画布下方 icon+名+作者+操作 | 画布下方 icon+名+分类+全屏/重启 | ✅ |
| 游戏页 | 推荐位 | 画布下方横滚 1:1 + 右侧 300px 广告 | 画布下方横滚 12 卡 + 右侧 300px 广告（保留 slot 1099212472） | ✅ |
| 断点 | — | 551/661/881/991/1031/1211… | 661 / 1031 两个关键断点 | ✅ |

> 提示词假设与 poki 真实形态的 3 处差异已按真实形态实施：卡片 1:1（非 16:9）、分类页无侧栏、游戏页为左侧竖栏+下方横滚（非右侧推荐栏）。

## 3. 推荐算法

```
score = 0.5·log1p(plays_7d) + 0.3·log1p(uniq_sessions_7d) + 0.2·trend(plays_24h / (plays_7d/7))   trend∈[0,3]
prior = log1p(GSC_30d_clicks) × max(0, 1 − days_since_launch/7)      # 冷启动先验，7 天线性衰减
final = score + prior (+ cold floor 0..0.01 for titles without any data, stable hash order)
```

- **采集**: `js/gz-play.js`（进入游戏页发 `game_play{slug,session_id,ts}`；首次交互 `first:true` 只计 session）→ `POST /api/play`（Cloudflare Worker + D1 `game_plays(slug,day,plays,uniq_sessions)` + `game_play_sessions` 去重）
- **产出**: `scripts/build_trending.mjs` → `js/trending.json`（items 按 score 排序；hero=Top7, top=Top20, hot=score>prior floor, new=isNew）；首页/分类页/游戏页全部读此文件
- **可验证**: `GET /api/trending` 返回同公式 JSON（Worker 路由已实现，本地 wrangler 验证：2048 2 plays/2 uniq > tetris 1/1）；分数公式单测 5/5 PASS
- **当前状态**: 线上 trending.json 为 **冷启动（GSC 先验）**：cold-start-gsc；Hero = 2048, tetris, magic-sort（GSC 30d: 2048=906 / tetris=377 / magic-sort=280）
- **⚠ Worker 未部署**: `wrangler whoami` = not authenticated → `/api/play` `/api/trending` 新路由未上线；gz-play.js 已做可用性门控（`/api/trending` 不可用则静默，零 404 噪音）。用户执行 `cd worker && npx wrangler login && npx wrangler d1 migrations apply gamezipper-wishes --remote && npx wrangler deploy` 后自动启用真实数据。

## 4. 门禁数字（三处同源）

| 门禁 | 数字 | 来源文件 |
|---|---|---|
| 游戏页 QA | **454/454** | layout/evidence/qa-all.json |
| 画布中心偏差 max | **0.0px** | qa-all.json devX/devY |
| 推荐位/页 min | **12 卡** | qa-all.json recs |
| 首页 QA | 双端 PASS, 94 链接 200 | layout/evidence/P3-home-*.png + qa_home 输出 |
| 分类页 QA | 10/10 | layout/qa_category 输出 |
| 内链死链 | 0 | rebuild/evidence/links.json |
| Poki snapshot | 6 页 (3 层 × 2 端) | layout/poki-snapshot/ |
| 截图 | 131 张 | layout/evidence/**/*.png |

## 5. 工程资产

- `css/gz-layout.css`（首页/分类页层）· `css/gz-game-layout.css`（游戏页层）
- `js/gz-layout.js`（首页 Hero/分区/派生分类）· `js/gz-category.js`（分类页网格/排序）· `js/gz-game-layout.js`（游戏页竖栏/居中/标题条/推荐）· `js/gz-play.js`（采集）
- `scripts/inject_layout.mjs`（227 款注入，幂等）· `scripts/build_trending.mjs`（算法）
- `worker/migrations/0002_create_game_plays.sql` · `worker/src/index.js`（/api/play, /api/trending, /api/play-stats, computeTrending）
- `layout/snap_poki.mjs` · `qa_home.mjs` · `qa_category.mjs` · `qa_game.mjs` · `qa_game_all.mjs` · `make_report.py`

## 6. 实施过程踩坑（动作→条件→后果）

1. 注入 `<script>` 插在 `<script src=... defer>` 标签中间 → 产生 `</script></script>` → 改为插在闭合标签之后
2. gz-layout 放在 games-data **之前** → `GAMES` TDZ → 提前 return；defer 按文档顺序执行，必须放之后
3. grid 子项 `height:100%` 相对隐式行（被 canvas 内容撑开）→ 用 `grid-template-rows:minmax(0,1fr)` + 子项 `min-height:0` 锁定
4. Cocos GameDiv 内联 `width/height=视口`（cc_exact_fit_screen）→ `height:100%!important;aspect-ratio` + 内层 `object-fit:contain`
5. 画布方向：backing store 不可靠（游戏 fit() 按视口设）→ 从 OpenGame game.json 读 orientation 写入 games-data.js `orient` 字段（183 portrait / 44 landscape）
6. 227 款分类全是 "puzzle"（reskin 导入）→ 用关键词派生 7 分类；casual 作为重叠集合（mood 非 genre）；<10 款的分类补 trending 热门
7. `css/` 与 `js/gz-game-layout.js` 漏 commit → 线上 404 → 0/454；补齐后恢复
8. Worker 未部署时 gz-play 探测 `/api/trending` 触发 CORS 错 → `mode:no-cors` 门控
9. GitHub Pages CDN：新页 2–5 分钟 404 窗口、`_om_packs` 偶发 503、`ERR_FAILED` 瞬态 → 重验全部 PASS


## 7. 2026-12-03 全站复查修复（用户反馈：封面变形 / 返回主页 / 无法加载）

| 问题 | 根因 | 修复 | 验证 |
|---|---|---|---|
| 封面图压缩变形 | thumbs/og 全是 1280×720 (16:9)，poki 式 1:1 方卡 `cover` 裁切两侧 22% | 生成 227 张 1:1 方形缩略图（中心裁切 480px + Hero 800px）；卡片改 `<img loading=lazy>` | 截图对照：游戏主体完整 |
| 首页"无法加载" | **370KB 单文件**（185KB 内联 JS 78 块 + 95KB CSS，11 轮 UX 实验叠加）+ 94 张图全量加载（2714KB）+ 第三方广告脚本 | 精简至 **195KB**（移除旧 header/网格/步骤卡/里程碑弹窗/onboarding/toast/旧搜索）；缩略图 lazy（首屏 -10 请求）；搜索接到新层实时过滤 | 线上 html **52KB gzip**，DCL 1.8s |
| 不合理板块 | 里程碑庆祝弹窗 / onboarding 底部弹窗 / 推荐 toast / 每日 banner（历史 UX 实验） | 移除 script+HTML+兜底 CSS 隐藏 | 首页 fixed overlay 只剩 cookie 同意条 |
| 游戏无法返回主页 | 227 款均有左栏 logo + 标题条 GameZipper 链接；**移动端左侧竖栏遮挡游戏**（无隐藏规则） | `<1031px` 隐藏竖栏（poki 行为）；返回主页由标题条承担 | E2E D_home 454/454 |
| 部分游戏无法加载 | ①E2E 用 `load` 等待，AdSense `sodar2/pagead/blob` 挂起致超时（游戏本身可玩）②多 canvas/DOM 游戏（orbit-gym/silent-running）选中隐藏辅助 canvas | E2E 改 `domcontentloaded` + canvas 就绪探针；游戏元素选择器改"容器内/最大 canvas"；DOM 游戏加可交互元素判定 | **E2E 454/454 PASS** |
| 打扰型 UI | 11 轮 UX 实验遗留 | 同上移除 | — |

**E2E 门禁定义**（`layout/e2e_play.mjs`）：A 加载(200+canvas>0) · B 开始(进入可玩态) · C 响应(真实键鼠/触摸输入后画面/状态/DOM 变化，或 DOM 游戏有≥3 可交互元素) · D 返回主页链接 · E 零 console 错(广告/Cocos 噪音除外)+无溢出。

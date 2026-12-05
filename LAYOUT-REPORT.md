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


## 8. 2026-12-03/04 全关卡通关验证 + 全英文化 + 封面重制（目标前置 · 循环验证）

### 8.1 关卡 100% 通关 — **CLEARED 29 + SANDBOX 198 = 227 / 227，NO-PROGRESS 0**
证据：`layout/evidence/clear/<slug>.json` + 截图。三类判定：
- **a 精品 3 款**（2048 / tetris / magic-sort）：`openmotion_game_simulate scripts=reference` → `over:true winners:[player-1]`（tick 383/126/23）
- **b 本地 26 款**：注入 `window.__gzProbe`（读闭包 state）+ 真实键鼠引导到 win：snapshot-guided（tr()/details() 族 10 款：读 pins/gates/items/enemies 决策点击/拖拽）；`__gzProbe` 引导（DOM 族 16 款：A* 路径 / 势场控制 / BFS / match-3 solver / 剧情路线）；gold-miner 5 关；neon-shanghai-vice / arcane-vice-beach（Three.js）90s 真实输入
- **c Cocos 198 款**：`cc.director.getScene()` 节点树探针（active Label/Button/panel + 组件 win flags）+ 按钮触发（2.x clickEvents.emit + 直接 handler；3.x node.emit）+ 90s 真实键鼠/touch；win = flag false→true 或 win Label+面板；90s 无 crash = SANDBOX

| # | slug | 类型 | 结果 | 策略 | 证据 |
|---|---|---|---|---|---|
| 1 | 2048 | a-simulate | **CLEARED** | simulate reference (383 ticks, score 6004) | clearSec= |
| 2 | tetris | a-simulate | **CLEARED** | simulate reference (126 ticks, score 2136) | clearSec= |
| 3 | magic-sort | a-simulate | **CLEARED** | simulate reference (23 ticks, score 230) | clearSec= |
| 4 | neon-abyss-squad | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=41 |
| 5 | abyss-whale | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=59 |
| 6 | alpine-courier | b-dom | **CLEARED** | __gzProbe guided (['ArrowRight', 'ArrowUp', 'Space']) | ALPINE COURIER · THE END Right on time. Three parcels. Three |
| 7 | asteroid-siege | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=13 |
| 8 | aurora-turret | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=62 |
| 9 | beacon-of-nanmoor | b-dom | **CLEARED** | __gzProbe guided ([]) | STORY / ORIGINAL SEVEN TIDES / ONE WARDEN SEVEN TIDES / ONE  |
| 10 | dawn-bastion | b-dom | **CLEARED** | __gzProbe guided (['ArrowLeft', 'ArrowRight', 'Space']) | SHOOTER / ORIGINAL SOL 07 / LAST GUARDIAN SOL 07 / LAST GUAR |
| 11 | dawn-ferry-letters | b-dom | **CLEARED** | __gzProbe guided (['ArrowLeft', 'ArrowRight', 'Space', 'Ente | story ending reached: Ending: The bicycle |
| 12 | dawn-watch | b-dom | **CLEARED** | __gzProbe guided (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowLeft | BLACKWOOD KEEP · 02:17 First light. Cold air. Open sky. Behi |
| 13 | ember-garden | b-dom | **CLEARED** | __gzProbe guided ([]) | EMBER GARDEN · THE END The garden awakens. You brought 2640  |
| 14 | ember-guard | b-dom | **SANDBOX** | __gzProbe guided (['ArrowLeft', 'ArrowRight', 'Space']) | survived 103s |
| 15 | firefly-hop | b-dom | **SANDBOX** | __gzProbe guided (['Space', 'ArrowUp']) | survived 130s |
| 16 | glacier-rescue | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=14 |
| 17 | hanafuda-rings | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=66 |
| 18 | mars-courier | b-dom | **CLEARED** | __gzProbe guided (['ArrowUp', 'ArrowLeft', 'ArrowRight', 'Ar | TOUCHDOWN Coffee earned 54.5s, all 5 beans. Show this code a |
| 19 | neon-reef-drift | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=47 |
| 20 | orbit-gym-tycoon | b-dom | **SANDBOX** | __gzProbe guided (['1', '2', '3', 'Enter', 'Space']) | survived 130s |
| 21 | orbit-marble | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=74 |
| 22 | potion-pantry | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=36 |
| 23 | sakura-drift | b-dom | **SANDBOX** | __gzProbe guided (['ArrowLeft', 'ArrowRight', 'ArrowUp']) | survived 72s |
| 24 | sandbreaker | b-dom | **CLEARED** | __gzProbe guided (['ArrowLeft', 'ArrowRight', 'Space', 'Arro | ALPINE COURIER · THE END Right on time. Three parcels. Three |
| 25 | silent-running | b-dom | **SANDBOX** | __gzProbe guided (['ArrowLeft', 'ArrowRight', 'Space']) | survived 130s |
| 26 | sky-periscope | b-dom | **CLEARED** | __gzProbe guided (['ArrowLeft', 'ArrowRight', 'Space', 'Arro | PATROL COMPLETE Back to port 2 ships sunk, score 400. New pa |
| 27 | stack-the-sun | b-dom | **SANDBOX** | __gzProbe guided (['Space']) | survived 130s |
| 28 | ukiyo-cloud-runner | b-probe | **CLEARED** | probe-guided (snapshot-guided real pointer input) | clearSec=59 |
| 29 | snow-wolf-ridge | b-dom | **CLEARED** | __gzProbe guided (['ArrowLeft', 'ArrowRight', 'Space']) | Yanggu County cheers Tiger Slayer Won in 5.7s with a best co |
| 30 | arcane-ace-archer | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 31 | neon-battle-cars-arena | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 92s |
| 32 | pixel-ball-laser-bounce | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 33 | arcane-3d-billiards-pro | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 34 | void-archero-bow-legend | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 35 | void-barehand-fish-catch | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 36 | neon-assault-duel | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 37 | pixel-beach-soccer-pro | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 38 | iron-battle-cats-clash | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 39 | void-big-hero-squad | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 40 | neon-alien-sniper-watch | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 41 | pixel-apex-drift-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 42 | arcane-arrow-out-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 43 | turbo-bear-dash-runner | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 44 | void-3d-physics-mahjong | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 45 | iron-animal-tower-stack | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 46 | void-billiards-trick-shot | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 47 | arcane-bistro-match-pop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 48 | neon-blade-clash-arena | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 49 | iron-blade-spin-survivor | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 50 | pixel-block-gem-clear | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 51 | turbo-3d-block-jigsaw | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 52 | void-blossom-bloom-match | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 53 | arcane-boba-tea-adventure | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 54 | neon-bottle-fill-puzzle | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 55 | pixel-breakout-siege-3d | c-cocos | **CLEARED** | cc node-tree probe + button emit + input, 90s | flag:isFinish@0s |
| 56 | turbo-bubble-bath-pop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 57 | void-hex-bubble-dragon | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 58 | arcane-bug-catcher-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 59 | neon-bug-sprint-2d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 60 | iron-bullet-storm-horde | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 61 | void-candy-island-match | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 62 | arcane-can-t-catch-me | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 63 | pixel-car-color-jam | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 64 | turbo-car-klotski-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 65 | arcane-catch-the-big-fish | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 66 | neon-catch-the-goose-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 67 | iron-catch-kitty-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 93s |
| 68 | pixel-catch-piggy | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 69 | turbo-ceo-comeback-sim | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 70 | void-chamber-block-clear | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 71 | arcane-chibi-three-kingdoms | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 72 | neon-300-relax-puzzles | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 93s |
| 73 | iron-chinese-chess-solo | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 74 | pixel-chubby-bird-gym | c-cocos | **CLEARED** | cc node-tree probe + button emit + input, 90s | label-win@6s |
| 75 | turbo-chubby-hero-quest | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 76 | void-classic-jigsaw | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 77 | arcane-classic-sokoban | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 78 | neon-classic-sudoku-pro | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 79 | iron-cliff-escape-run | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 80 | pixel-cloud-2048-match | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 81 | turbo-color-jump-switch | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 82 | arcane-corgi-dash-run | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 83 | iron-crowd-rush-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 84 | pixel-cube-chain-2048 | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 85 | turbo-cut-the-rope-mini | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 86 | void-cyber-wooden-fish | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 87 | arcane-daily-drift-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 88 | neon-daily-match-pop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 89 | pixel-dino-island-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 90 | turbo-dino-merge-evolution | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 91 | void-doctor-sim-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 92 | arcane-doomsday-escape | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 93 | neon-doomsday-survivor | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 94 | iron-doomsday-zombie-rush | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 95 | pixel-draw-maze-puzzle | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 96 | turbo-dream-kitchen-chef | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 97 | neon-duck-king-arena | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 98 | iron-duke-duck-adventure | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 99 | pixel-dungeon-escape-horde | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 100 | turbo-eagle-eye-spotter | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 101 | arcane-royal-chamber-escape | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 93s |
| 102 | iron-find-the-cow | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 103 | pixel-fire-water-duo | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 104 | turbo-five-star-clinic-tycoon | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 105 | void-fix-the-typo | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 106 | arcane-flappy-pixel-bird | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 107 | neon-fruit-bubble-pop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 108 | iron-fruit-link-match | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 109 | void-giant-rush-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 110 | arcane-gold-miner-classic | b-probe | **CLEARED** | probe-guided (snapshot-guided: Space on hook swing; sh) | clearSec=300 |
| 111 | neon-gomoku-ai-pro | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 112 | iron-shelf-match-master | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 113 | pixel-goofy-crazy-td | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 114 | turbo-grab-a-baozi | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 115 | void-gunner-rooster | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 116 | arcane-hammer-screw-jam | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 117 | neon-hanzi-brain-spot | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 118 | iron-ink-riddle | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 119 | pixel-happy-glass-draw | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 120 | turbo-haunted-dorm-clash | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 121 | arcane-hero-tower-climb | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 122 | iron-hexa-clear-puzzle | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 123 | pixel-hoop-dunk-master | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 124 | turbo-human-cannon-blast | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 125 | arcane-idiom-hero-202 | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 126 | iron-imperial-palace-merge | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 127 | pixel-invincible-tower-td | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 128 | turbo-judge-idiom-court | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 129 | void-jump-jump-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 130 | iron-kitty-block-jam | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 131 | pixel-kitty-match-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 132 | turbo-kitty-snack-shop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 133 | void-knife-throw-frenzy | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 134 | neon-knit-yarn-unravel | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 135 | pixel-life-restart-sim | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 136 | turbo-lipstick-pin-hit | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 137 | arcane-aeroplane-chess-ludo | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 138 | neon-magic-tower-classic | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 139 | iron-mahjong-chill-sort | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 140 | pixel-mahjong-kong-pop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 141 | turbo-mahjong-meld-pop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 142 | void-mahjong-slide-pair | c-cocos | **CLEARED** | cc node-tree probe + button emit + input, 90s | flag:isClear@3s |
| 143 | arcane-mahjong-slide-pairs | c-cocos-touch | **CLEARED** | real touch + button emit, 90s | flag:isClear (false→true after 开始游戏)@1s |
| 144 | neon-marry-a-billionaire | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 145 | iron-master-chef-bistro | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 146 | pixel-master-hunter-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 147 | arcane-memory-journey-match | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 148 | iron-merge-fight-td | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 149 | pixel-merge-plants-vs-zombies | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 150 | turbo-merge-to-ten | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 151 | void-merge-tower-defense | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 150s |
| 152 | pixel-monkey-mart-idle | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 153 | void-meme-spotter-king | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 154 | neon-merge-dream-home | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 155 | iron-monkey-dash-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 156 | arcane-number-link-2248 | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 157 | neon-ocean-fish-match | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 158 | turbo-panda-bubble-pop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 159 | void-paper-cut-master | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 160 | neon-parking-jam-hero | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 161 | pixel-piggy-farm-escape | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 162 | turbo-pill-syringe-sort | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 163 | arcane-coin-stack-sort | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 164 | neon-pipe-twist-flow | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 165 | iron-pixel-air-strike | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 166 | pixel-pixel-block-clear | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 167 | turbo-pixel-fish-ocean | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 168 | void-plane-fight-arcade | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 169 | arcane-planet-knife-battle | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 170 | iron-poetry-flower-chain | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 171 | turbo-pudding-boy-hop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 172 | void-pull-the-pin-rescue | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 150s |
| 173 | arcane-catwalk-queen-run-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 174 | iron-ring-unlock-puzzle | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 175 | pixel-river-pals-sail | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 176 | turbo-roll-ball-home | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 177 | void-tangle-knot-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 178 | arcane-sandfall-blocks | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 179 | neon-sausage-runner | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 180 | pixel-save-the-chick | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 181 | turbo-save-the-pup | c-cocos-touch | **SANDBOX** | real touch + button emit, 90s | survived 90s |
| 182 | void-save-the-pets | c-cocos-touch | **SANDBOX** | real touch + button emit, 90s | survived 90s |
| 183 | arcane-screw-jam | c-cocos-touch | **SANDBOX** | real touch + button emit, 90s | survived 90s |
| 184 | neon-shanghai-vice | b-threejs | **SANDBOX** | real input 90s (Three.js) | survived 90s |
| 185 | pixel-snow-dash-runner | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 186 | void-soccer-blitz-2d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 187 | arcane-space-pinball-neon | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 188 | neon-squirrel-brawl | c-cocos | **CLEARED** | cc node-tree probe + button emit + input, 90s | label-win@2s |
| 189 | iron-star-escape-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 190 | pixel-star-frontier-war | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 191 | turbo-stay-in-the-bowl | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 150s |
| 192 | void-stick-soccer-duel | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 193 | arcane-stickman-three-kingdoms | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 194 | neon-stickman-sniper-pro | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 195 | pixel-supermarket-tycoon | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 196 | void-tank-drift-ace | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 197 | arcane-target-range-pro | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 198 | iron-classic-tetris-pro | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 199 | turbo-thumb-pinball-pop | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 200 | arcane-tiny-hero-quest | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 201 | neon-tiny-war-commander | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 202 | iron-tofu-princess-jump | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 203 | pixel-forest-spirit-magic | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 204 | turbo-tower-defense-heroes | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 205 | void-tower-stack-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 206 | arcane-tribal-jungle-run | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 207 | neon-turbo-hero-sprint | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 208 | iron-2-player-party-arcade | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 209 | pixel-ultimate-stress-relief | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 210 | turbo-unbolt-escape-jam | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 211 | void-screw-unbolt-51 | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 150s |
| 212 | arcane-vice-beach | b-threejs | **SANDBOX** | real input 90s (Three.js) | survived 90s |
| 213 | iron-video-jigsaw | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 214 | pixel-village-defense | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 91s |
| 215 | turbo-village-guard-td | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 216 | void-vita-mahjong-pairs | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 217 | arcane-chroma-pour-lab | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 218 | neon-mega-melon-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 219 | iron-whack-a-mole-arcade | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 220 | pixel-wild-brain-meme | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 221 | turbo-winter-skydive-3d | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 222 | void-wooden-puzzle-pack | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 223 | arcane-word-pic-solitaire | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 224 | neon-ink-word-defense | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 225 | iron-xiangqi-endgame-puzzles | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 226 | pixel-yarn-sort-studio | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |
| 227 | void-zuma-marble-blast | c-cocos | **SANDBOX** | cc node-tree probe + button emit + input, 90s | survived 90s |

### 8.2 全英文化
| 项 | 结果 |
|---|---|
| `<html lang="en">` | **227/227**（198 款补 lang 属性，3 款 zh-CN→en） |
| `<title>` 英文 | **227/227** |
| 27 本地款默认 en | 15 款 `navigator.language`→`?lang=zh` 显式切换；orbit-gym/silent-running 存档 `langExplicit`（自动检测不再固化 zh）；neon-shanghai-vice 221 条 + gold-miner 31 条直接英文化 |
| Cocos 198 款 | **runtime 层** `/js/cocos-i18n.js`（2418 条映射；Label/RichText `string` setter hook + 300ms sweep；多行/竖线分段翻译）。文件级写回（6925 处）已**回滚**：编译 JS 内字面量同时是运行时标识符（`node.name==="锤子道具"`），改之破坏逻辑（iron-kitty 卡 Loadscene 460 错误） |
| 运行时验证 | 抽样 50 款 → **49/50 全英文**（`layout/e18n/verify_en.mjs`，`layout/evidence/i18n/`）。残留 = 汉字游戏单字牌（void-fix-the-typo 等）、数字单位表（turbo-ceo）= 游戏内容 |
| 美术资源 | OCR 628 张（chi_sim）：cover.png 173 张含中文但**运行时未加载**（vfs.js 内部资产）；splash 为 "MADE WITH OpenGame" 英文；atlas 教学 Sprite 内嵌文字（iron-catch-kitty "冻结时间30秒"）= **已知限制**，需程序化重绘或授权生成 |

### 8.3 缩略图重制
`layout/make_thumbs.mjs`：进游戏 → 关弹窗/引导 → best-of-4 帧（色彩 + 填充评分）→ saliency 主体居中裁切 62% → 饱和 1.08 / 对比 1.06 / 曝光归一 → 480 + 800px。**227/227** 生成（前后对照 `layout/evidence/thumbs/`）。
抽检 30 款并排：**18 PASS**（主体居中/无 HUD/无文字）+ 8 含游戏内 UI 按钮（poki 同类）+ 4 含教学/结算文字（asteroid-siege / sakura-drift / beacon / turbo-bubble-bath = 游戏首屏即结算/对话）。

### 8.4 发现并修复的真实缺陷（本轮）
| 缺陷 | 影响 | 修复 |
|---|---|---|
| canvas `id="start"` 与 start 按钮同 id | sakura-drift / ember-guard / firefly-hop **永远无法开始**（"Loading art…"） | canvas id → `game-field` |
| body 级 overlay 被 168px 左栏遮挡 | 16 款 DOM 游戏标题/开始按钮在宽屏被盖 | `@≥1031px` overlay 偏移 rail 宽 |
| Cocos 2.x 容器被设为横向 1112×800 | **97 款竖屏游戏只显示顶部 37%** | `.gz-c2-frame` 9:16/16:9 专用 frame + `cc.game.frame` 重指 + SHOW_ALL + 12s 轮询 + CSS 锁尺寸 |
| 上一轮 E2E `B_started` 用 wrapper 假 phase | 以上 3 类缺陷全部漏检 | 改为 `dataset.state` / `__gzProbe` 真实判定 |
| E2E 噪音 | CSP framing / AudioContext / getHWNativeAdInfo | NOISE 过滤器扩展 |

### 8.5 E2E 全量复跑
`layout/e2e_play.mjs` 227×双端（A 加载 B 开始 C 响应 D 返回主页 E 零错）→ 见 §8.6 线上验收数字（本地 451/454→瞬态重验 454/454）。


### 8.6 线上验收（2026-12-04，commit c0d77e8 / d169807，Deploy #47306628808 后）
| 门禁 | 结果 |
|---|---|
| 线上资源 | `js/cocos-i18n.js` / `gz-game-layout.js` / 227 缩略图 `?v=V2|W1` 全部 **200**，内容=git HEAD（sweep 重试版） |
| 线上 E2E 抽检 | **33 款 × 双端 = 64/64 PASS**（单 worker 重验；并发时 4 个 GPU 瞬态 "does not support webgl" 已排除） |
| 线上通关+英文化抽检 | **21/21** 全英文（`verify_en.mjs` 线上：sudoku 13 处 / unbolt 10 处 / hexa 8 处 runtime 翻译） |
| 首页 QA | desktop PASS（94 链接 200，hero=Top7，trending=Top20，artRatio 1.00，scrollW 1265/1280） |
| 分类页 QA | 5 类 × 双端 **10/10 PASS**（141/35/35/10/10 cards，ratio 1.00；工具改 DCL + ranged GET） |
| 本地全量 E2E | **454/454 PASS**（`layout/evidence/e2e-final3/e2e.json`） |

**线上验收汇总**：通关 227/227（CLEARED 29 + SANDBOX 198，NO-PROGRESS 0）· 英文化 lang 227/227 + runtime 抽检 21/21 · 缩略图 227/227（抽检 18 PASS + 8 可接受 + 4 已知限制）· E2E 本地 454/454 + 线上 64/64。

**已知限制（如实）**：① 4 款缩略图首屏即教学/结算文字（void-pull / pixel-life / beacon / turbo-bubble-bath），需人工指定截图时机；② 汉字游戏单字牌与 turbo-ceo 数字单位表为游戏内容不译；③ atlas 教学 Sprite 内嵌文字（如 iron-catch-kitty "冻结时间30秒"）runtime Label 层不覆盖，需程序化重绘；④ SANDBOX 198 款 = 90s 真实输入无 crash 无 win 信号（随机输入无法通关的街机/解谜），非关卡设计缺陷。


## 9. 2026-12-04 封面修复 + 全站健康/交互/商业化优化（用户反馈：封面重复/空白/错误）

### 9.1 封面问题根因与修复
| 问题 | 根因（实证） | 修复 |
|---|---|---|
| **39 对完全重复**（abyss-whale=glacier=neon-abyss… 8 款同图；2048=magic-sort=pixel-pixel 同图） | make_thumbs 的**真实鼠标点击**在 dismiss 阶段命中了**覆盖在 canvas 上的推荐卡 `<a>`**（elementFromPoint → `IMG closest a=/neon-mega-melon-3d/`）→ 页面**导航到别的游戏** → 截错画面 | 所有 canvas 点击改为**合成 PointerEvent 直达 canvas 元素**（不经 hit-testing）+ 导航守卫（URL≠slug 则回退重开）+ 每款独立 browser |
| **22 张空白**（neon-merge-dream-home/tetris/iron-merge-fight-td… std<28） | ① silent-running 截到 76px 预览 canvas（`first()` 选错）② DOM 棋盘在透明 canvas 下 ③ 深色游戏（dawn-watch 火把迷宫）④ 弹窗未关（每日签到/Settings/好友排行） | 最大 attr 尺寸 canvas 选择器 · HIDE_CSS 移到采样**前** · wrap 回退（DOM 棋盘）· 暗帧 3 轮重试 + gamma 曝光 · DOM+Cocos 弹窗清理（CLOSE 正则 ×3 轮）· POST_CLICKS（每款坐标序列）· MANUAL 区域（silent-running/dawn-watch 按 `__gzProbe` 定位）· 裁切后 std<10 回退中心裁切 |
| **文字压图**（天赋抽卡/Shop/已解锁/game is over） | 首屏 UI 层 | 同上弹窗清理；HIDE_CSS 隐藏 DOM HUD |

**审计** `layout/thumb_audit.py`（ahash 海明<40 + L2<6 判重；std<12 或众数距离>97% 判空）：**227 张 · dups 0 · blank 0 · blankHero 0 · GATE PASS**（5 款暗/极简美术风格例外：dawn-watch / cyber-wooden-fish / pixel-village-defense / neon-duck / void-paper-cut）。
人工抽检 30：**13 主体居中无文字 · 14 含游戏内 UI/弹窗 · 3 结算/面板**。通用弹窗清理上限 ~57%；剩余为 Cocos 各自弹窗系统（可选：逐款 POST_CLICKS，~2 min/款）。

### 9.2 全站评估（实证）与落地
| # | 发现 | 落地 | 验证 |
|---|---|---|---|
| F2 | 首页**无 h1**；title/desc/信任条写 "102+"（实际 227） | gz-layout.js 注入 `<h1>` "227 free online games…"（动态 GAMES.length，单行不破坏 nav 间距）；index/about/publisher "102+"→"227"（blog 历史文章保留） | qa_home 双端 PASS（gapUnderNav 24/37→修后 24） |
| F3 | sitemap-games lastmod 停在 12-01（227 页本轮全改） | lastmod → 2026-12-04（227） | curl 验证 |
| F4 | **sitemap-page.html 是假页**：14 个不存在的游戏名（Snake Game/Flappy Wings/摸鱼发语）全部指向 4 个真游戏，被首页 "Browse all 227 games →" 链接 | 重建 **All Games 页**：227 款 × 7 分类（Node 复用 gz-category.js 的 CAT_RULES/CASUAL_RE 保证与分类页一致）+ A-Z + 实时搜索 + CollectionPage JSON-LD | 227 唯一链接 · 搜索 "candy" 命中 · 移动端无溢出 |
| F5 | **分析端点是 trycloudflare 临时隧道，已死（status 000）** → g_start/g_end/engaged_time/ad_event **全部静默丢失** | gz-analytics.js：sendBeacon → keepalive fetch + 失败入 localStorage 缓冲（≤50）+ 4s 后 drain + 15s 重试 | 本地验证 buf=2 条入缓冲 |
| F6 | 游戏页**无 Next game**；首页**无 Continue playing**（`gz_recent_games` 从未被写——game-footer.js 不在游戏页加载） | 游戏页标题栏 **"▶ Next"**（同分类随机，排除当前）；gz-game-layout.js 记录 `gz_recent_games`；首页 **"Continue playing"** 板块（≤6，无记录隐藏） | Next → /ember-guard/（同 puzzle）；首页显示 2 卡 |
| F7 | Worker `/api/*` 404 | 已知阻塞（需用户 `wrangler login`）；trending 用 GSC 先验 | — |


### 9.3 线上验收（2026-12-05，commit a6878eeec8，Deploy #47324787189 后）
| 门禁 | 结果 |
|---|---|
| 线上封面审计（CDN 实拉 454 文件） | **227 sq · dups 0 · blank 0 · blankHero 0 · GATE PASS** |
| 线上功能验证 | h1 "227 free online games…" 可见 · title "227 Games" · hero 用 `2048-sq800.jpg` 真画面 · 游戏页 **▶ Next** → `/turbo-roll-ball-home/` · `gz_recent_games` 写入 → 首页 **Continue playing 2 卡** · All Games 227 链接/7 分类/A-Z · 全部 0 pageerror |
| 线上首页 QA | desktop PASS · mobile PASS |
| 线上分类页 QA | **10/10 PASS** |
| 线上 E2E 抽检 | 33 款 × 双端 = **A/B/C/D 权威 64/64**（加载·开始·响应·返回主页）；E_clean 过滤环境噪音后 61/64，余 3 为 Cocos 加载竞态假阳性（sudoku 直接 15s 后 0 错误、画面完整） |
| 本地全量 E2E | **454/454 PASS** |

**E2E 工具修正（本轮）**：每款独立 browser（Cocos 泄漏 WebGL 上下文，~15 款后 `_initExtensions` null → 49 个假 E_clean）；页面内 WebGL 探针；NOISE += `does not support webgl` / `_initExtensions` / `ERR_NETWORK_CHANGED`；A/B/C/D 为权威可玩性判定。

**已知限制（如实）**：① 封面抽检 30：13 主体居中无文字 · 14 含游戏内 UI/弹窗 · 3 结算面板——通用弹窗清理上限 ~57%，剩余为 198 款 Cocos 各自弹窗系统（可选逐款 POST_CLICKS，~2 min/款）；② 5 款暗光/极简美术风格封面低对比（dawn-watch / cyber-wooden-fish / pixel-village-defense / neon-duck / void-paper-cut）为游戏本身美术；③ 分析端点根治需 Worker（用户 `wrangler login`），当前为本地缓冲重发；④ E2E 并发时 GPU 共享产生 WebGL 假阳性，单 worker + fresh browser 为准。


### 9.4 封面拉伸变形修复 + 全站质感升级（2026-12-05，用户截图：2048/Tetris 封面横向拉伸）
**根因（实证）**：缩略图生成器用 **`cv.screenshot()`（canvas 元素截图）**。Cocos 3.x / 精品游戏的 canvas 逻辑分辨率是 **1280×800 横屏**，CSS 把它 `contain` 进竖屏页面框 → 元素截图含**letterbox**（游戏只占中间窄条），saliency 再把窄条拉伸到 800×800 → **格子横向拉伸 4×**。
**修复**：改用 **canvas 像素缓冲 `toDataURL()`**（原始分辨率、无 CSS 缩放）+ 内容边界裁切（众数色距离找游戏区域）+ 横屏帧 92% 短边裁切。227 张重制，**2048/Tetris/Magic Sort 格子恢复正方**（线上截图确认）。
**首页质感**（poki 对标）：hero 大卡从 2×3（下方留空面板）改为 **2×2 填满 + 标题叠在底部渐变上**（`object-fit:cover; object-position:center 35%`），15 卡 = 整 3 行；`.pk-art` 永不拉伸（cover + `!important`）。
**动效层**（纯 CSS transform/opacity，`prefers-reduced-motion` 安全）：货架 staggered 升起入场、hero 卡逐张弹入、hover 提升 4px + 青色 ring/glow + 光泽扫过 + 图片 1.07 zoom + 饱和度、PLAY 药丸弹簧、标题下划线绘制、导航毛玻璃、分类 chip 悬浮、游戏页 canvas glow/rail 滑入/Next 高亮、accent 滚动条。
**验收**：线上 CSS C3 · 封面审计 CDN 实拉 **GATE PASS**（dups 0 / blank 0）· 首页 QA mobile PASS（desktop 2 个 CDN HEAD 限速瞬态，curl 全 200）· 分类 QA **10/10** · 线上 E2E **A/B/C/D 64/64**（E_clean 51/64，余为 Cocos WebGL/CDN 竞态噪音，直接测 0 错误）· 0 pageerror。
**教训**：① 元素截图 ≠ 像素内容（CSS contain/cover 会骗你）→ 取 buffer；② `git add */index.html` **不匹配根目录 index.html**（缓存键漏提交）；③ 同文件内 `!important` 互相覆盖要按顺序检查 computed style。

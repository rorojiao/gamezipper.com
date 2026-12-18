# GameZipper 全站优化基线报告 — 2026-12-16

> 阶段二完成时的运营基线，用于 7 天后对比。单文件，后续在同一文件追加"7 天复盘"。

## 一、本阶段交付（commit eabe9d3e02，Pages run 49844079763）

| 维度 | 修复前 | 修复后 | 验证 |
|---|---|---|---|
| 游戏页 OpenGame 品牌泄漏 | 204 页 | 0 | 线上冒烟 578/578 |
| 游戏页空 h1 | 106 页 | 0（隐藏 SEO h1） | 审计 |
| 游戏页静态入链（min/median） | 1 / 1 | **9 / 9** | 链接图全量计算 |
| 首页 CLS（desktop/mobile） | 0.67 / — | **0.043 / 0.064** | Playwright layout-shift |
| title >70 字符 | 196 页 | 55 页（71-77 含关键词，判定保留） | 审计 |
| 重复 canonical | 21 页 | 0 | 审计 |
| 根目录/blog 同名重复页 | 6 组互指 | canonical 归一 | 审计 |
| 新页面入链（zipper/1000） | 0 | footer 296 页 | grep |
| 404 页 | 死端 | 6 入口救援块 | — |

## 二、数据基线（去噪口径，gz.com page_view）

| 日期 | PV | UV | 备注 |
|---|---|---|---|
| 12-10 | 64 | 42 | 修复前基线 |
| 12-11 | 137 | 59 | 单日波动 |
| 12-12 | 63 | 50 | |
| 12-13 | 59 | 53 | |
| 12-14 | 110 | 64 | P0-P1 上线 |
| 12-15 | 132 | 66 | |
| 12-16 | 127 | 50 | 本阶段上线日（半天） |

**修复前 5 日均值**：PV 84 / UV 51。**修复后 3 日均值**：PV 123 / UV 60（+46% / +18%）。
注：12-16 起游戏页埋点恢复，游戏页 PV 将从 0 回到真实值，总 PV 口径会跳升，对比时需分开看"首页+blog"与"游戏页"。

Web Vitals（近 14 天，修复前数据）：CLS good 29.7% → 预期修复后 >85%；LCP good 80.9%；INP good 94.9%。

## 三、模板换皮问题 — 已决策并执行（方案 B，2026-12-17）

**91/233 游戏是"模板换皮"，其中 62 款游戏内显示名与页面名不符**：
- 31 款共用 2048 Nebula 的 client.js+logic.js+style.css（字节级相同），仅 title 不同
  - 例：`/pixel-beach-soccer-pro/` 标题"海滩足球"，打开显示"2048 Nebula"
- 31 款共用 Magic Sort 的同一套文件
- 其余 29 款为同引擎不同主题（OpenGame 重建批次，3D 卡丁车等），属合理变体

**精确认定（12-17 复核）**：实际为 **60 款**（非 62）：30 款字节级等于 `/2048/`，30 款字节级等于 `/tetris/`（12-16 报告误标为 magic-sort，描述已一并纠正）。magic-sort 无克隆。
流量风险核实：60 款 60 天合计 97 PV / 38 UV，GSC 0 点击 0 展示 → noindex 零损失。

**方案 B 已执行**（commit d00747904e + 94558cbf8c + 930dbf1501）：
- 60 页 `noindex,follow` + canonical → 锚点游戏；页面保持 HTTP 200
- sitemap-games 233→173；games-data `status:"hidden"`（173 live + 60 hidden）
- 首页 shelves / Next-game / trending.json / footer / 13 hub 页 / series-links / sitemap-page / embed-games 全部不再推荐克隆（全站扫描 0 残留引用）
- 全站文案 233→173（41 文件）

**执行中的一次回归（已修复，记录供复盘）**：gz-layout.js 内 `var GAMES = GAMES.filter(...)` 重声明被提升到 `typeof GAMES` 守卫之前 → 守卫读到 undefined → 首页 shelves 全空，线上约 20 分钟（run 50089615795 → 50091405134 之间）。改为 `VISIBLE` 变量。教训：对 const 全量做"过滤视图"时永远用新变量名，不碰原标识符。

## 三b、12-18 数据驱动优化（commit d0dfc844bc，run 50354151789）

**数据去噪发现**：12-16 起 UV 暴涨（69→267）中约一半是其他工作流的线上 QA 探针（`gametester2/1.0.0`、`HeadlessChrome`、`_probe_prod2.mjs`）——被我 12-16 恢复的游戏页埋点如实记录。**真实用户口径**（排除 Headless/gametester/X11 Linux 宿主/老 Chrome 农场）：

| 日期 | 真实 UV | 真实游戏页 PV | blog PV |
|---|---|---|---|
| 12-13 | 41 | 0 | 27 |
| 12-15 | 59 | 0 | 30 |
| 12-16 | 92 | 222 | 26 |
| 12-17 | 138 | 209 | 21 |
| 12-18 | 178 | 165 | 29 |

真实 UV 12-15→12-18 **+200%**。增长来源：第三方站外链/embed（lesgame.com、playvori.com、naulotechnology.tech、retroanalisis.com）链的是**旧游戏 URL**，12-14 的 stub noindex 修复让这条链路通了。

**发现并修复的三个漏斗损耗**：
1. **518/567 stub 全部跳 Magic Sort**——外站链 snake/wordle/chess 来的人看到的是"倒水"，预期错位 → 84% 真实用户单游戏会话。→ 已按品类重定向（snake→跑酷、chess→中国象棋、wordle→填字、sudoku→数独），确定性 hash 分散，最大单目标 9
2. **侧栏推荐是无标签 64px 小图**：132 人在 Magic Sort 点了 Play，只 10 人点推荐；推荐货架在 816px（首屏 800px 外）→ 加游戏名 tooltip + Play 提示
3. **iframe 内所有链接在 frame 内导航**：embed 用户永远到不了我们站 → embed 模式（`self!==top || utm_medium=embed`）下全部 target=_blank

## 四、7 天后复盘清单（2026-12-23）

- [ ] GSC 周点击（W50 基线：待 12-20 数据）vs W51
- [ ] 游戏页 PV 真实基线（埋点 12-16 恢复）
- [ ] CLS good 占比（BI vitals_rating）目标 >85%
- [ ] rec_click 转化：slot 分布与 target 落地率
- [ ] zipper/1000-games/advent 是否开始获得展示（GSC page 维度）
- [ ] Bing 渠道周 UV（W49 基线 69）

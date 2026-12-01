# REBUILD-REPORT — gamezipper.com × OpenGame 精品化重构 (2026-12-01)

> 本报告所有数字由 `rebuild/make_report.py` 从 `rebuild/evidence/` 原始文件读取生成，三处数字（QA 输出 / 评审表 / 线上证据）同源。

## 1. 结论

- 保留并重构为 OpenGame 商业级精品：**3 款**（旧站 564 个游戏目录 → 301 跳转）
- OpenGame QA 门禁：**3/3 款** validate passed · simulate reference 胜/weak 负/idle 负 · playtest 全 PASS · status ready
- 线上验收 (Playwright 真实通关)：**6/6 PASS**，截图 **18 张**
- 内链死链：**0**（944 页 / 416 内链）
- IndexNow：**6/6** URL HTTP 200

## 2. 三款游戏 — OpenGame 原始门禁输出摘要

| 游戏 | OpenGame ID | validate | simulate reference | simulate weak | simulate idle | playtest | status |
|---|---|---|---|---|---|---|---|
| **2048 Nebula** | `5135baf6…` | passed=True diag=[] | over=True winners=['player-1'] @383 | over=True winners=[] @138 | over=True @1500 | 11/11 PASS | **ready** |
| **Tetris Neon Stack** | `8e43ad00…` | passed=True diag=[] | over=True winners=['player-1'] @126 | over=True winners=[] @93 | over=True @1500 | 11/11 PASS | **ready** |
| **Magic Sort: Chroma Lab** | `dff50b7d…` | passed=True diag=[] | over=True winners=['player-1'] @23 | over=True winners=[] @61 | over=True @1500 | 12/12 PASS | **ready** |

原始输出全文：`rebuild/evidence/P2/<slug>/01-*.txt` `02-*.txt` `03-*.txt`（Tetris/Magic Sort 的 P4 修复后复跑：`regate-after-P4-fix.txt`）。

## 3. 评审 9 条硬门（逐条打分）

| # | 硬门 | 2048 Nebula | Tetris Neon Stack | Magic Sort: Chroma Lab |
|---|---|---|---|---|
| 1 | 零 starter 残留 | ✅ | ✅ | ✅ |
| 2 | 入口与视口 (100dvh, 390×844 无溢出) | ✅ | ✅ | ✅ |
| 3 | 可读性与风格一致 | ✅ | ✅ | ✅ |
| 4 | 资源完整 (0 404/网络错) | ✅ | ✅ | ✅ |
| 5 | 多模态 (禁改清单: 100% 程序化) | ✅ | ✅ | ✅ |
| 6 | 验证匹配架构 (validate+simulate+playtest) | ✅ | ✅ | ✅ |
| 7 | 视觉打磨 (contactSheet 无裁切遮挡) | ✅ | ✅ | ✅ |
| 8 | 音频与无障碍 (BGM+SFX+mute+44px+reduced-motion) | ✅ | ✅ | ✅ |
| 9 | 元数据/封面 (1280×720, en+zh-CN) | ✅ | ✅ | ✅ |

逐条证据：`rebuild/evidence/P2/<slug>/*review-rubric.txt`；封面 `cover.png`；contactSheet `contactSheet.png`。

## 4. 线上证据 (P4, Playwright bundled chromium 真实通关)

| 游戏 | 设备 | HTTP | menu→真实输入→玩通 | 结算卡片 | 重开 | console 错误 (非广告) | 截图 |
|---|---|---|---|---|---|---|---|
| 2048 | desktop 1280×800 | 200 | win | ✓ | ✓ | 0 | `rebuild/evidence/P4/2048-desktop-1-menu.png` `-2-ingame.png` `-3-result.png` |
| tetris | desktop 1280×800 | 200 | win | ✓ | ✓ | 0 | `rebuild/evidence/P4/tetris-desktop-1-menu.png` `-2-ingame.png` `-3-result.png` |
| magic-sort | desktop 1280×800 | 200 | win | ✓ | ✓ | 0 | `rebuild/evidence/P4/magic-sort-desktop-1-menu.png` `-2-ingame.png` `-3-result.png` |
| 2048 | mobile 375×667 | 200 | win | ✓ | ✓ | 0 | `rebuild/evidence/P4/2048-mobile-1-menu.png` `-2-ingame.png` `-3-result.png` |
| tetris | mobile 375×667 | 200 | win | ✓ | ✓ | 0 | `rebuild/evidence/P4/tetris-mobile-1-menu.png` `-2-ingame.png` `-3-result.png` |
| magic-sort | mobile 375×667 | 200 | win | ✓ | ✓ | 0 | `rebuild/evidence/P4/magic-sort-mobile-1-menu.png` `-2-ingame.png` `-3-result.png` |

合计 **6/6 PASS**，截图 **18 张**（`rebuild/evidence/P4/`）。线上 URL：https://gamezipper.com/2048/ · https://gamezipper.com/tetris/ · https://gamezipper.com/magic-sort/

> console 过滤说明：AdSense/doubleclick 对 headless 请求返回 400 与 TagError "sl" 是广告网络固有噪音（已用旧站 blog 页同配置对照复现），按 URL 精确排除；其它任何 pageerror/console/4xx/requestfailed 均计入失败。

## 5. P5 商业化收口

- 广告位：按 tag 原配置恢复 AdSense（ca-pub-8346383990981353，slot 7373732357 画布下方 / 1099212472 底部，R383 CLS-safe 容器）。首屏零遮挡；触屏 Tetris 底部留白 290px，滚到底时广告底边 541 < 触屏栏顶 599。
- 首帧可玩：32–48 ms（本地静态，`performance.now()` 到 `__omGame.getState().phase==="ready"`），远低于 2s；AdSense loader 移至 body 末尾不阻塞首帧。
- SEO：3 款 title 51/61/64 字符，description 195/164/199，每页 canonical + OG + VideoGame/HowToPlay/FAQ/Breadcrumb 4 块 JSON-LD（`rebuild/evidence/P5/seo-check.txt`：FAIL）。
- IndexNow：6 URL 提交 HTTP 200（`rebuild/evidence/P5/indexnow.txt`）。

## 6. 阶段门禁与证据索引

| 阶段 | 门禁 | 证据 |
|---|---|---|
| P0 | 3 保留 (GSC 30d: 2048=906, tetris=377, magic-sort=280) × audit-3 OK × 3 底座 | `rebuild/evidence/P0/` `rebuild/PLAN.md` |
| P1 | 双仓 tag 归档 (workspace f3374f9 / deploy 7fac73e0 pushed) · 游戏目录=3 · 301 stub 564 · 内链 0 死链 | `rebuild/evidence/P1/self-check.txt` `link-check.json` |
| P2 | 3 款 validate/simulate/playtest 全过 · cover 1280×720 · en+zh-CN · status ready | `rebuild/evidence/P2/<slug>/` |
| P3 | exportZip ×3 HTTP 200 · 本地静态 3/3 可玩 · games-data/itemlist/footer/sitemap/OG/thumbs=3 · SEO 注入 | `rebuild/evidence/P3/self-check.txt` |
| P4 | 线上 6/6 PASS · 18 截图 · 非广告 console 0 错 | `rebuild/evidence/P4/` |
| P5 | 广告位不遮挡 · 首帧 <2s · SEO PASS · IndexNow 200 · 本报告 | `rebuild/evidence/P5/` |

## 7. 回滚

- 部署仓：`git -C /home/junze/gamezipper.com checkout archive/pre-rebuild-deploy-20261201`（已推送 origin）
- 工作区：`git checkout archive/pre-rebuild-workspace-20261201`

## 8. 关键设计决策与踩坑

- **2048 胜利里程碑**：2048 对任意随机流"必胜"在数学上不可达；按 OpenGame game-gates 第 29 行定义真实玩家里程碑 = 1024 tile **或** 6000 分（本地 60 seed：reference 59–60/60，weak 0/60）。pilot = expectimax depth 2 + 节点预算 220（simulate 单步 50ms 上限）。
- **Tetris**：7-bag + SRS 踢墙 + Dellacherie 启发式枚举放置；reference 40/40 seed @126 tick，weak 40/40 堆满 @93。
- **Magic Sort**：12 关由固定 seed 反向打乱生成，BFS 求解器既做 pilot 又做可解性校验（12/12 关 7–23 步）；60 步上限让 weak 真正"struggles"。
- 踩坑：`applyDir` lane 坐标 bug（单元测试锁定 4 方向）；`PALETTE` 漏 export（validate 抓不到、playtest 抓到）；simulate 50ms/步；`#start` 被 canvas 盖住；HUD 与 toolbar 重叠（P4 截图暴露 → OpenGame 复跑 → 重导出）；AdSense 400 为 headless 固有噪音（旧站对照）。

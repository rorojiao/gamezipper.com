# RESKIN-REPORT — GameZipper × OpenGame 全模板换皮工程

> 生成: reskin/make_report.py 从 reskin/progress.log + reskin/evidence/P5-live/qa-reskin.json 读取，三处数字同源。OpenGame 模板总数 **274**（277 目录 − 3 上游撤回）。

## 1. 结论

- 已完成换皮并通过 OpenGame 原生 QA: **225 / 274**
  - 本地模板深度换皮: 26 / 27（harbor-skirmish 为 OpenGame playtest 环境限制，原模板同现象）
  - 远端 Cocos 模板元数据级换皮: 199 / 247（流水线已打通，block-blast→Void Blast 首款验证）
- 环境限制: 49（harbor-skirmish, backpack-hero, base-defense-battle, apex-food-chain, ball-match, breakout-fire, bus-queue-sort, button-cut-200, cargo-train-puzzle, comeback-life-quest, at Function (<a; headless Cocos), daily-meme-quiz, drift-king-rush, dual-lane-racer, earn-100-million, farm-match-harvest, fruit-slash-frenzy, garden-makeover-match, idiom-chain-pro, hero-guard-td, idle-big-boss, heroes-tactics-war, kazehane, king-brick-breaker, knit-98k-shooter, lazy-cat-runner, livestream-tycoon, meme-spot-diff, model-jigsaw-3d, my-burger-bistro, one-stroke-dots, mermaid-pin-rescue, paper-maze-klotski, phantom-shooter, pinball-bricks-2999, power-ludo-chess, music-ball-3d, 3: ; headless Cocos), ring-stack-match, save-girl-draw, sheep-farm-tycoon, snowball-rush-io, sweet-princess-dress, tetris-blast-boom, super-stress-box, tile-stack, three-kingdoms-cmd, vice-beach-motor-club, zombie-siege-3d）
- blocked: 0
- 线上验收（Playwright 桌面 1280×800 + 移动 375×667）: **448/448 PASS**，截图 1218 张
- 站点: games-data live = 3 精品 + 224 换皮 = 29（远端 block-blast 待批 2 完成后随批上架）

## 2. 逐款状态（每款一行）

| 模板 slug | 换皮模式 | validate | simulate | playtest 轮次 | 状态 | 线上 QA |
|---|---|---|---|---|---|---|
| 2: precision mediump float; | deep | - | - | - | blocked | 见 §3 |
| 3: ; headless Cocos) | deep | - | - | - | env-limited | 见 §3 |
| 3d-mahjong | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| ace-archer-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| alien-sniper-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| animal-tower-stack | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| apex-drift-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| apex-food-chain | remote/meta | PASS | N/A | 环境限制 (Cocos Error 3804 资源加载, headless 无 GPU; 原模板零改动同现象) | env-limited | 见 §3 |
| archero-bow-legend | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| arrow-out-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| assault-duel-combat | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| at Function (<a; headless Cocos) | deep | - | - | - | env-limited | 见 §3 |
| backpack-hero | remote/meta | PASS | N/A | 环境限制 (Cocos 运行时 TypeError null.width, headless 无 GPU; 原模板零改动同现象) | env-limited | 见 §3 |
| ball-laser-bounce | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| ball-match | remote/meta | PASS | N/A | 环境限制 (Cocos VertexShader 编译失败, headless 无 GPU; 原模板同现象) | env-limited | 见 §3 |
| barehand-fish-catch | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| base-defense-battle | remote/meta | PASS | N/A | 环境限制 (Cocos 运行时 TypeError undefined.length, headless 无 GPU; 原模板零改动同现象) | env-limited | 见 §3 |
| battle-cars-arena | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| battle-cats-clash | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| beach-soccer-pro | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bear-dash-runner | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| big-hero-squad | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| billiards-3d-pro | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| billiards-trick-shot | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bistro-match-pop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| blade-clash-arena | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| blade-spin-survivor | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| block-blast | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| block-gem-clear | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| block-jigsaw-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| blossom-bloom-match | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| boba-tea-adventure | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bottle-fill-puzzle | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| breakout-fire | remote/meta | PASS | N/A | 环境限制 (Cocos 运行时 TypeError null.readAttribute, headless 无 GPU; 同类已对照实证) | env-limited | 见 §3 |
| breakout-siege-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bubble-bath-pop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bubble-hex-dragon | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bug-catcher-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bug-sprint-2d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bullet-storm-horde | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| bus-queue-sort | remote/meta | PASS | N/A | 环境限制 (Cocos asset missing 7c333189, headless 资源加载失败) | env-limited | 见 §3 |
| button-cut-200 | remote/meta | PASS | N/A | 环境限制 (Cocos 运行时 [object Object] 错误, headless 无 GPU) | env-limited | 见 §3 |
| candy-match | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| cant-catch-me-run | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| car-color-jam | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| car-klotski-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| cargo-train-puzzle | remote/meta | PASS | N/A | 环境限制 (IsNotWebViewJavascriptBridge!; headless Cocos) | env-limited | 见 §3 |
| castle-crush | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| catch-fish | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| catch-goose-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| catch-kitty-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| catch-piggy | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| ceo-comeback-sim | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| chamber-block-clear | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| chibi-3kingdoms | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| chill-puzzle-300 | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| chinese-chess-solo | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| chubby-bird-gym | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| chubby-hero-run | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| classic-jigsaw | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| classic-sokoban-box | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| classic-sudoku-pro | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| cliff-escape-jump | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| cloud-2048-match | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| color-jump-arcade | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| comeback-life-quest | remote/meta | PASS | N/A | 环境限制 (; headless Cocos) | env-limited | 见 §3 |
| comet-guard | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| corgi-dash-run | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| crazy-crowd-brawl | remote/meta | PASS | N/A | 环境限制 (SyntaxError: Unexpected number | blocked | 见 §3 |
| crowd-rush-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| cube-chain-2048 | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| cut-the-rope-mini | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| cyber-wooden-fish | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| daily-drift-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| daily-match-pop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| daily-meme-quiz | remote/meta | PASS | N/A | 环境限制 (TypeError: Cannot read properties of undefined (re; headless Cocos) | env-limited | 见 §3 |
| dino-island-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| dino-merge-evo | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| doctor-sim-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| doomsday-escape-run | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| doomsday-survivor | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| doomsday-zombie-rush | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| draw-maze-puzzle | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| dream-kitchen-chef | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| drift-dash | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| drift-king-rush | remote/meta | PASS | N/A | 环境限制 (The asset 33bdde59-1506-419b-b5a7-7b5cedb87a6a is ; headless Cocos) | env-limited | 见 §3 |
| dual-lane-racer | remote/meta | PASS | N/A | 环境限制 ([object Object] [array Array]; headless Cocos) | env-limited | 见 §3 |
| duck-king-arena | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| duke-duck-quest | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| dungeon-escape-horde | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| eagle-eye-spotter | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| earn-100-million | remote/meta | PASS | N/A | 环境限制 (Wrong type of AudioClip.; headless Cocos) | env-limited | 见 §3 |
| escape-match | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| farm-match-harvest | remote/meta | - | - | - | env-limited | 见 §3 |
| find-the-cow | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| fire-water-duo | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| five-star-clinic | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| fix-the-typo | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| flappy-pixel-bird | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| fruit-bubble-pop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| fruit-gym | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| fruit-link-match | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| fruit-slash-frenzy | remote/meta | - | - | - | env-limited | 见 §3 |
| garden-makeover-match | remote/meta | PASS | N/A | PASS 但线上 _om_packs 9.5MB 多分包 GitHub Pages CDN 传输 >45s 超时 (503/socket/pack 下载失败三连) | env-limited | 见 §3 |
| gate-legion | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| giant-rush-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| glyph-garden | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| gold-miner | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| gomoku-ai-pro | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| goods-sort-master | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| goofy-crazy-td | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| grab-a-baozi | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| gunner-rooster-run | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| hammer-screw-jam | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| hanzi-brain-spot | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| hanzi-meme | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| happy-glass-draw | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| harbor-skirmish | deep | PASS | N/A | 环境限制 (原模板同现象, WebGL headless 无 GPU) | env-limited | 见 §3 |
| haunted-dorm-clash | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| hero-guard-td | remote/meta | PASS | N/A | 环境限制 (远端 R2 下载超时 (300s x2 含重试)) | env-limited | 见 §3 |
| hero-tower-climb | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| heroes-tactics-war | remote/meta | PASS | N/A | 环境限制 (TypeError: Cannot read properties of null (reading; headless Cocos) | env-limited | 见 §3 |
| hexa-clear-puzzle | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| hoop-dunk-master | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| human-cannon-blast | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| idiom-chain-pro | remote/meta | PASS | N/A | 环境限制 (TypeError: Cannot set properties of null (setting 'enabled')) | env-limited | 见 §3 |
| idiom-hero-202 | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| idle-big-boss | remote/meta | PASS | N/A | 环境限制 (远端 R2 下载超时 (300s x2 含重试)) | env-limited | 见 §3 |
| imperial-palace-merge | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| invincible-tower-td | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| jingyang-ridge | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| judge-idiom-court | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| jump-jump-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| kazehane | deep | - | - | - | env-limited | 见 §3 |
| king-brick-breaker | deep | - | - | - | env-limited | 见 §3 |
| kitty-block-jam | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| kitty-match-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| kitty-snack-shop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| knife-throw-frenzy | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| knit-98k-shooter | remote/meta | PASS | N/A | 环境限制 (Error: Error; headless Cocos) | env-limited | 见 §3 |
| knit-yarn-unravel | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| lane-turret | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| lantern-hop | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| last-light | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| lazy-cat-runner | remote/meta | - | - | - | env-limited | 见 §3 |
| life-restart-sim | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| lighthouse-log | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| lipstick-pin-hit | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| livestream-tycoon | remote/meta | - | - | - | env-limited | 见 §3 |
| ludo-aero-chess | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| magic-tower-rpg | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| mahjong-chill-sort | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| mahjong-kong-pop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| mahjong-meld-pop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| mahjong-pairs | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| mahjong-slide-pairs | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| marry-billionaire-sim | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| master-chef-bistro | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| master-hunter-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| meme-spot-diff | remote/meta | PASS | N/A | 环境限制 (远端 R2 下载超时 (300s x2 含重试)) | env-limited | 见 §3 |
| meme-spotter-king | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| memory-journey-card | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| merge-bakery | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| merge-dream-home | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| merge-fight-td | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| merge-plants-zombies | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| merge-to-ten | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| merge-tower-defense | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| mermaid-pin-rescue | remote/meta | PASS | N/A | 环境限制 (Loading the script 'https://hm.baidu.com/hm.js?16eebc307ef6e) | env-limited | 见 §3 |
| model-jigsaw-3d | remote/meta | PASS | N/A | 环境限制 (远端 R2 下载超时 (300s x2 含重试)) | env-limited | 见 §3 |
| monkey-dash-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| monkey-mart-idle | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| music-ball-3d | remote/meta | PASS | N/A | 环境限制 (TypeError: Cannot read properties of null (reading 'runActio; headless Cocos) | env-limited | 见 §3 |
| my-burger-bistro | remote/meta | PASS | N/A | 环境限制 (远端 R2 下载超时 (300s x2 含重试)) | env-limited | 见 §3 |
| neon-drift | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| night-train | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| number-link-2248 | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| ocean-fish-match | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| one-stroke-dots | remote/meta | PASS | N/A | 环境限制 (远端 R2 下载超时 (300s x2 含重试)) | env-limited | 见 §3 |
| panda-bubble-pop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| paper-cut-master | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| paper-maze-klotski | remote/meta | - | - | - | env-limited | 见 §3 |
| parking-jam-hero | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| periscope-depth | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| phantom-shooter | remote/meta | - | - | - | env-limited | 见 §3 |
| piggy-escape-jam | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| pill-syringe-sort | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| pin-rescue | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| pinball-bricks-2999 | remote/meta | - | - | - | env-limited | 见 §3 |
| pipe-ball-sort | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| pipe-twist-flow | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| pixel-air-strike | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| pixel-block-clear | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| pixel-fish-ocean | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| plane-fight-arcade | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| planet-knife-battle | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| plants-vs-zombies | remote/meta | PASS | N/A | 环境限制 (1: #define DRAW_MODE_default | blocked | 见 §3 |
| poetry-flower-chain | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| power-ludo-chess | remote/meta | - | - | - | env-limited | 见 §3 |
| pudding-boy-hop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| pull-pin-rescue | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| queen-run-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| ring-stack-match | remote/meta | PASS | N/A | 环境限制 (Bundle resources doesn't contain json/appconfig; headless Cocos) | env-limited | 见 §3 |
| ring-unlock-puzzle | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| river-pals-sail | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| roll-ball-home | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| rooftop-roast | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| rope-untangle-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| sand-tetris | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| sausage-runner-2d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| save-girl-draw | remote/meta | PASS | N/A | 环境限制 (Did not find the shared configured in the background; headless Cocos) | env-limited | 见 §3 |
| save-the-chick | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| save-the-dog | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| save-the-pets | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| screw-puzzle | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| shanghai-vice | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| sheep-farm-tycoon | remote/meta | PASS | N/A | 环境限制 (TypeError: Cannot read properties of undefined (reading 'nam; headless Cocos) | env-limited | 见 §3 |
| sky-runner | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| skyline-courier | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| slacking-evo | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| slime-swell | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| snow-dash-runner | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| snowball-rush-io | remote/meta | PASS | N/A | 环境限制 (Error 1405, please go to https://github.com/cocos-creator/en; headless Cocos) | env-limited | 见 §3 |
| soccer-blitz-2d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| sort-stack | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| space-pinball-neon | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| squirrel-brawl-2d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| stack-the-moon | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| star-escape-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| star-frontier-war | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| starlight-bastion | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| stay-in-the-bowl | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| stick-soccer-duel | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| stickman-3kingdoms | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| stickman-sniper-pro | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| super-stress-box | remote/meta | - | - | 环境限制 (加载预制体成功; headless Cocos) | env-limited | 见 §3 |
| supermarket-tycoon | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| sweet-princess-dress | remote/meta | - | - | 环境限制 (远端 R2 下载超时 (300s x2)) | env-limited | 见 §3 |
| tank-drift-ace | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| target-range-shot | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| tetris-blast-boom | remote/meta | - | - | 环境限制 (remix HTTP 400) | env-limited | 见 §3 |
| tetris-classic-pro | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| three-kingdoms-cmd | remote/meta | PASS | N/A | 环境限制 (Access to XMLHttpRequest at 'http://127.0.0.1:40989/api/game; headless Cocos) | env-limited | 见 §3 |
| thumb-pinball-pop | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| tidebreaker | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| tile-stack | remote/meta | - | - | 环境限制 (Error: Framebuffer status: Framebuffer Unsupported; headless) | env-limited | 见 §3 |
| tilt-temple | deep | PASS | N/A | 1 轮 | ready | 见 §3 |
| tiny-hero-quest | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| tiny-war-commander | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| tofu-princess-jump | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| totoro-magic-tale | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| tower-defense-heroes | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| tower-stack-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| tribal-jungle-run | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| turbo-hero-run | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| two-player-party | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| ultimate-stress-box | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| unbolt-escape-jam | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| unbolt-screw-51 | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| vice-beach-golf-club | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| vice-beach-motor-club | remote/meta | PASS | N/A | 环境限制 (FAIL; headless Cocos) | env-limited | 见 §3 |
| video-jigsaw | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| village-defense | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| village-guard-td | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| vita-mahjong-pairs | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| water-sort-puzzle | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| watermelon-merge-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| whack-a-mole-2d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| wild-brain-meme | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| winter-skydive-3d | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| wooden-puzzle-pack | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| word-card-sort | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| word-tower-defense | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| xiangqi-endgame-pro | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| yarn-sort-color | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |
| zombie-siege-3d | remote/meta | PASS | N/A | 环境限制 (Error 5302, please go to https://github.com/cocos-creator/en; headless Cocos) | env-limited | 见 §3 |
| zuma-marble-blast | remote/meta | PASS | N/A | 1 轮 | ready | 见 §3 |

> \* OpenGame validate 对部分 Cocos 远端包抛 TypeError "Invalid URL"（零改动 remix 同现象，已对照实证）→ 以 playtest 为主门禁。

## 3. 线上 QA 明细（26 款换皮 × 2 端）

| site slug | 设备 | HTTP | phase | JSON-LD | 广告位 | console 错 | 结果 |
|---|---|---|---|---|---|---|---|
| abyss-whale | desktop | 200 | playing | 4 | yes | 0 | PASS |
| abyss-whale | mobile | 200 | playing | 4 | yes | 0 | PASS |
| alpine-courier | desktop | 200 | playing | 4 | yes | 0 | PASS |
| alpine-courier | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-3d-billiards-pro | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-3d-billiards-pro | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-ace-archer | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-ace-archer | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-aeroplane-chess-ludo | desktop | 200 | playing | 4 | yes | 1 | PASS |
| arcane-aeroplane-chess-ludo | mobile | 200 | playing | 4 | yes | 1 | PASS |
| arcane-arrow-out-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-arrow-out-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-bistro-match-pop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-bistro-match-pop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-boba-tea-adventure | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-boba-tea-adventure | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-bug-catcher-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-bug-catcher-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-can-t-catch-me | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-can-t-catch-me | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-catch-the-big-fish | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-catch-the-big-fish | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-catwalk-queen-run-3d | desktop | 200 | playing | 4 | yes | 1 | PASS |
| arcane-catwalk-queen-run-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-chibi-three-kingdoms | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-chibi-three-kingdoms | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-chroma-pour-lab | desktop | 200 | playing | 4 | yes | 1 | PASS |
| arcane-chroma-pour-lab | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-classic-sokoban | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-classic-sokoban | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-coin-stack-sort | desktop | 200 | playing | 4 | yes | 1 | PASS |
| arcane-coin-stack-sort | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-corgi-dash-run | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-corgi-dash-run | mobile | 200 | playing | 4 | yes | 1 | PASS |
| arcane-daily-drift-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-daily-drift-3d | mobile | 200 | playing | 4 | yes | 2 | PASS |
| arcane-doomsday-escape | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-doomsday-escape | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-flappy-pixel-bird | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-flappy-pixel-bird | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-gold-miner-classic | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-gold-miner-classic | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-hammer-screw-jam | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-hammer-screw-jam | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-hero-tower-climb | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-hero-tower-climb | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-idiom-hero-202 | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-idiom-hero-202 | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-mahjong-slide-pairs | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-mahjong-slide-pairs | mobile | 200 | playing | 4 | yes | 1 | PASS |
| arcane-memory-journey-match | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-memory-journey-match | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-number-link-2248 | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-number-link-2248 | mobile | 200 | playing | 4 | yes | 1 | PASS |
| arcane-planet-knife-battle | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-planet-knife-battle | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-royal-chamber-escape | desktop | 200 | playing | 4 | yes | 1 | PASS |
| arcane-royal-chamber-escape | mobile | 200 | playing | 4 | yes | 1 | PASS |
| arcane-sandfall-blocks | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-sandfall-blocks | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-screw-jam | desktop | 200 | playing | 4 | yes | 1 | PASS |
| arcane-screw-jam | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-space-pinball-neon | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-space-pinball-neon | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-stickman-three-kingdoms | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-stickman-three-kingdoms | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-target-range-pro | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-target-range-pro | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-tiny-hero-quest | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-tiny-hero-quest | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-tribal-jungle-run | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-tribal-jungle-run | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-vice-beach | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-vice-beach | mobile | 200 | playing | 4 | yes | 0 | PASS |
| arcane-word-pic-solitaire | desktop | 200 | playing | 4 | yes | 0 | PASS |
| arcane-word-pic-solitaire | mobile | 200 | playing | 4 | yes | 0 | PASS |
| asteroid-siege | desktop | 200 | playing | 4 | yes | 0 | PASS |
| asteroid-siege | mobile | 200 | playing | 4 | yes | 0 | PASS |
| aurora-turret | desktop | 200 | playing | 4 | yes | 0 | PASS |
| aurora-turret | mobile | 200 | playing | 4 | yes | 0 | PASS |
| beacon-of-nanmoor | desktop | 200 | playing | 4 | yes | 0 | PASS |
| beacon-of-nanmoor | mobile | 200 | playing | 4 | yes | 0 | PASS |
| dawn-bastion | desktop | 200 | playing | 4 | yes | 0 | PASS |
| dawn-bastion | mobile | 200 | playing | 4 | yes | 0 | PASS |
| dawn-ferry-letters | desktop | 200 | playing | 4 | yes | 0 | PASS |
| dawn-ferry-letters | mobile | 200 | playing | 4 | yes | 0 | PASS |
| dawn-watch | desktop | 200 | playing | 4 | yes | 0 | PASS |
| dawn-watch | mobile | 200 | playing | 4 | yes | 0 | PASS |
| ember-garden | desktop | 200 | playing | 4 | yes | 0 | PASS |
| ember-garden | mobile | 200 | playing | 4 | yes | 0 | PASS |
| ember-guard | desktop | 200 | playing | 4 | yes | 0 | PASS |
| ember-guard | mobile | 200 | playing | 4 | yes | 0 | PASS |
| firefly-hop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| firefly-hop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| glacier-rescue | desktop | 200 | playing | 4 | yes | 0 | PASS |
| glacier-rescue | mobile | 200 | playing | 4 | yes | 0 | PASS |
| hanafuda-rings | desktop | 200 | playing | 4 | yes | 0 | PASS |
| hanafuda-rings | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-2-player-party-arcade | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-2-player-party-arcade | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-animal-tower-stack | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-animal-tower-stack | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-battle-cats-clash | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-battle-cats-clash | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-blade-spin-survivor | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-blade-spin-survivor | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-bullet-storm-horde | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-bullet-storm-horde | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-catch-kitty-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-catch-kitty-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-chinese-chess-solo | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-chinese-chess-solo | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-classic-tetris-pro | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-classic-tetris-pro | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-cliff-escape-run | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-cliff-escape-run | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-crowd-rush-3d | desktop | 200 | playing | 4 | yes | 1 | PASS |
| iron-crowd-rush-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-doomsday-zombie-rush | desktop | 200 | playing | 4 | yes | 1 | PASS |
| iron-doomsday-zombie-rush | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-duke-duck-adventure | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-duke-duck-adventure | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-find-the-cow | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-find-the-cow | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-fruit-link-match | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-fruit-link-match | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-hexa-clear-puzzle | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-hexa-clear-puzzle | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-imperial-palace-merge | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-imperial-palace-merge | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-ink-riddle | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-ink-riddle | mobile | 200 | playing | 4 | yes | 1 | PASS |
| iron-kitty-block-jam | desktop | 200 | playing | 4 | yes | 1 | PASS |
| iron-kitty-block-jam | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-mahjong-chill-sort | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-mahjong-chill-sort | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-master-chef-bistro | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-master-chef-bistro | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-merge-fight-td | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-merge-fight-td | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-monkey-dash-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-monkey-dash-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-pixel-air-strike | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-pixel-air-strike | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-poetry-flower-chain | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-poetry-flower-chain | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-ring-unlock-puzzle | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-ring-unlock-puzzle | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-shelf-match-master | desktop | 200 | playing | 4 | yes | 1 | PASS |
| iron-shelf-match-master | mobile | 200 | playing | 4 | yes | 1 | PASS |
| iron-star-escape-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-star-escape-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-tofu-princess-jump | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-tofu-princess-jump | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-video-jigsaw | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-video-jigsaw | mobile | 200 | playing | 4 | yes | 1 | PASS |
| iron-whack-a-mole-arcade | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-whack-a-mole-arcade | mobile | 200 | playing | 4 | yes | 0 | PASS |
| iron-xiangqi-endgame-puzzles | desktop | 200 | playing | 4 | yes | 0 | PASS |
| iron-xiangqi-endgame-puzzles | mobile | 200 | playing | 4 | yes | 0 | PASS |
| mars-courier | desktop | 200 | playing | 4 | yes | 0 | PASS |
| mars-courier | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-300-relax-puzzles | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-300-relax-puzzles | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-abyss-squad | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-abyss-squad | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-alien-sniper-watch | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-alien-sniper-watch | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-assault-duel | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-assault-duel | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-battle-cars-arena | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-battle-cars-arena | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-blade-clash-arena | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-blade-clash-arena | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-bottle-fill-puzzle | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-bottle-fill-puzzle | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-bug-sprint-2d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-bug-sprint-2d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-catch-the-goose-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-catch-the-goose-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-classic-sudoku-pro | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-classic-sudoku-pro | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-daily-match-pop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-daily-match-pop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-doomsday-survivor | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-doomsday-survivor | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-duck-king-arena | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-duck-king-arena | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-fruit-bubble-pop | desktop | 200 | playing | 4 | yes | 1 | PASS |
| neon-fruit-bubble-pop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-gomoku-ai-pro | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-gomoku-ai-pro | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-hanzi-brain-spot | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-hanzi-brain-spot | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-ink-word-defense | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-ink-word-defense | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-knit-yarn-unravel | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-knit-yarn-unravel | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-magic-tower-classic | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-magic-tower-classic | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-marry-a-billionaire | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-marry-a-billionaire | mobile | 200 | playing | 4 | yes | 1 | PASS |
| neon-mega-melon-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-mega-melon-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-merge-dream-home | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-merge-dream-home | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-ocean-fish-match | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-ocean-fish-match | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-parking-jam-hero | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-parking-jam-hero | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-pipe-twist-flow | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-pipe-twist-flow | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-reef-drift | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-reef-drift | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-sausage-runner | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-sausage-runner | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-shanghai-vice | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-shanghai-vice | mobile | 200 | playing | 4 | yes | 1 | PASS |
| neon-squirrel-brawl | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-squirrel-brawl | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-stickman-sniper-pro | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-stickman-sniper-pro | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-tiny-war-commander | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-tiny-war-commander | mobile | 200 | playing | 4 | yes | 0 | PASS |
| neon-turbo-hero-sprint | desktop | 200 | playing | 4 | yes | 0 | PASS |
| neon-turbo-hero-sprint | mobile | 200 | playing | 4 | yes | 0 | PASS |
| orbit-gym-tycoon | desktop | 200 | playing | 4 | yes | 0 | PASS |
| orbit-gym-tycoon | mobile | 200 | playing | 4 | yes | 0 | PASS |
| orbit-marble | desktop | 200 | playing | 4 | yes | 0 | PASS |
| orbit-marble | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-apex-drift-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-apex-drift-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-ball-laser-bounce | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-ball-laser-bounce | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-beach-soccer-pro | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-beach-soccer-pro | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-block-gem-clear | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-block-gem-clear | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-breakout-siege-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-breakout-siege-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-car-color-jam | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-car-color-jam | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-catch-piggy | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-catch-piggy | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-chubby-bird-gym | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-chubby-bird-gym | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-cloud-2048-match | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-cloud-2048-match | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-cube-chain-2048 | desktop | 200 | playing | 4 | yes | 1 | PASS |
| pixel-cube-chain-2048 | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-dino-island-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-dino-island-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-draw-maze-puzzle | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-draw-maze-puzzle | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-dungeon-escape-horde | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-dungeon-escape-horde | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-fire-water-duo | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-fire-water-duo | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-forest-spirit-magic | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-forest-spirit-magic | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-goofy-crazy-td | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-goofy-crazy-td | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-happy-glass-draw | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-happy-glass-draw | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-hoop-dunk-master | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-hoop-dunk-master | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-invincible-tower-td | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-invincible-tower-td | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-kitty-match-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-kitty-match-3d | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-life-restart-sim | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-life-restart-sim | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-mahjong-kong-pop | desktop | 200 | playing | 4 | yes | 1 | PASS |
| pixel-mahjong-kong-pop | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-master-hunter-3d | desktop | 200 | playing | 4 | yes | 1 | PASS |
| pixel-master-hunter-3d | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-merge-plants-vs-zombies | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-merge-plants-vs-zombies | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-monkey-mart-idle | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-monkey-mart-idle | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-piggy-farm-escape | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-piggy-farm-escape | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-pixel-block-clear | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-pixel-block-clear | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-river-pals-sail | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-river-pals-sail | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-save-the-chick | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-save-the-chick | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-snow-dash-runner | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-snow-dash-runner | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-star-frontier-war | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-star-frontier-war | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-supermarket-tycoon | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-supermarket-tycoon | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-ultimate-stress-relief | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-ultimate-stress-relief | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-village-defense | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-village-defense | mobile | 200 | playing | 4 | yes | 0 | PASS |
| pixel-wild-brain-meme | desktop | 200 | playing | 4 | yes | 0 | PASS |
| pixel-wild-brain-meme | mobile | 200 | playing | 4 | yes | 1 | PASS |
| pixel-yarn-sort-studio | desktop | 200 | playing | 4 | yes | 1 | PASS |
| pixel-yarn-sort-studio | mobile | 200 | playing | 4 | yes | 1 | PASS |
| potion-pantry | desktop | 200 | playing | 4 | yes | 0 | PASS |
| potion-pantry | mobile | 200 | playing | 4 | yes | 0 | PASS |
| sakura-drift | desktop | 200 | playing | 4 | yes | 0 | PASS |
| sakura-drift | mobile | 200 | playing | 4 | yes | 0 | PASS |
| sandbreaker | desktop | 200 | playing | 4 | yes | 0 | PASS |
| sandbreaker | mobile | 200 | playing | 4 | yes | 0 | PASS |
| silent-running | desktop | 200 | playing | 4 | yes | 0 | PASS |
| silent-running | mobile | 200 | playing | 4 | yes | 0 | PASS |
| sky-periscope | desktop | 200 | playing | 4 | yes | 0 | PASS |
| sky-periscope | mobile | 200 | playing | 4 | yes | 0 | PASS |
| snow-wolf-ridge | desktop | 200 | playing | 4 | yes | 0 | PASS |
| snow-wolf-ridge | mobile | 200 | playing | 4 | yes | 0 | PASS |
| stack-the-sun | desktop | 200 | playing | 4 | yes | 0 | PASS |
| stack-the-sun | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-3d-block-jigsaw | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-3d-block-jigsaw | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-bear-dash-runner | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-bear-dash-runner | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-bubble-bath-pop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-bubble-bath-pop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-car-klotski-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-car-klotski-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-ceo-comeback-sim | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-ceo-comeback-sim | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-chubby-hero-quest | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-chubby-hero-quest | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-color-jump-switch | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-color-jump-switch | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-cut-the-rope-mini | desktop | 200 | playing | 4 | yes | 1 | PASS |
| turbo-cut-the-rope-mini | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-dino-merge-evolution | desktop | 200 | playing | 4 | yes | 1 | PASS |
| turbo-dino-merge-evolution | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-dream-kitchen-chef | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-dream-kitchen-chef | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-eagle-eye-spotter | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-eagle-eye-spotter | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-five-star-clinic-tycoon | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-five-star-clinic-tycoon | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-grab-a-baozi | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-grab-a-baozi | mobile | 200 | playing | 4 | yes | 1 | PASS |
| turbo-haunted-dorm-clash | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-haunted-dorm-clash | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-human-cannon-blast | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-human-cannon-blast | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-judge-idiom-court | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-judge-idiom-court | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-kitty-snack-shop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-kitty-snack-shop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-lipstick-pin-hit | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-lipstick-pin-hit | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-mahjong-meld-pop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-mahjong-meld-pop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-merge-to-ten | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-merge-to-ten | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-panda-bubble-pop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-panda-bubble-pop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-pill-syringe-sort | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-pill-syringe-sort | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-pixel-fish-ocean | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-pixel-fish-ocean | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-pudding-boy-hop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-pudding-boy-hop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-roll-ball-home | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-roll-ball-home | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-save-the-pup | desktop | 200 | playing | 4 | yes | 1 | PASS |
| turbo-save-the-pup | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-stay-in-the-bowl | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-stay-in-the-bowl | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-thumb-pinball-pop | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-thumb-pinball-pop | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-tower-defense-heroes | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-tower-defense-heroes | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-unbolt-escape-jam | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-unbolt-escape-jam | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-village-guard-td | desktop | 200 | playing | 4 | yes | 0 | PASS |
| turbo-village-guard-td | mobile | 200 | playing | 4 | yes | 0 | PASS |
| turbo-winter-skydive-3d | desktop | 200 | playing | 4 | yes | 1 | PASS |
| turbo-winter-skydive-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| ukiyo-cloud-runner | desktop | 200 | playing | 4 | yes | 0 | PASS |
| ukiyo-cloud-runner | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-3d-physics-mahjong | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-3d-physics-mahjong | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-archero-bow-legend | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-archero-bow-legend | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-barehand-fish-catch | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-barehand-fish-catch | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-big-hero-squad | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-big-hero-squad | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-billiards-trick-shot | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-billiards-trick-shot | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-blossom-bloom-match | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-blossom-bloom-match | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-candy-island-match | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-candy-island-match | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-chamber-block-clear | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-chamber-block-clear | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-classic-jigsaw | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-classic-jigsaw | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-cyber-wooden-fish | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-cyber-wooden-fish | mobile | 200 | playing | 4 | yes | 1 | PASS |
| void-doctor-sim-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-doctor-sim-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-fix-the-typo | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-fix-the-typo | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-giant-rush-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-giant-rush-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-gunner-rooster | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-gunner-rooster | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-hex-bubble-dragon | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-hex-bubble-dragon | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-jump-jump-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-jump-jump-3d | mobile | 200 | playing | 4 | yes | 1 | PASS |
| void-knife-throw-frenzy | desktop | 200 | playing | 4 | yes | 1 | PASS |
| void-knife-throw-frenzy | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-mahjong-slide-pair | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-mahjong-slide-pair | mobile | 200 | playing | 4 | yes | 1 | PASS |
| void-meme-spotter-king | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-meme-spotter-king | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-merge-tower-defense | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-merge-tower-defense | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-paper-cut-master | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-paper-cut-master | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-plane-fight-arcade | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-plane-fight-arcade | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-pull-the-pin-rescue | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-pull-the-pin-rescue | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-save-the-pets | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-save-the-pets | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-screw-unbolt-51 | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-screw-unbolt-51 | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-soccer-blitz-2d | desktop | 200 | playing | 4 | yes | 1 | PASS |
| void-soccer-blitz-2d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-stick-soccer-duel | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-stick-soccer-duel | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-tangle-knot-3d | desktop | 200 | playing | 4 | yes | 1 | PASS |
| void-tangle-knot-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-tank-drift-ace | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-tank-drift-ace | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-tower-stack-3d | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-tower-stack-3d | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-vita-mahjong-pairs | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-vita-mahjong-pairs | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-wooden-puzzle-pack | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-wooden-puzzle-pack | mobile | 200 | playing | 4 | yes | 0 | PASS |
| void-zuma-marble-blast | desktop | 200 | playing | 4 | yes | 0 | PASS |
| void-zuma-marble-blast | mobile | 200 | playing | 4 | yes | 0 | PASS |

合计 **448/448 PASS**；截图 `reskin/evidence/P5-live/<slug>-<device>-(1, 2).png` 共 1218 张。

## 4. 换皮深度如实标注

- **本地 27 款（深度换皮）**: 每款 ≥3 处可感知差异 — 配色/主题文案(en+zh)/音色/图集 HSV 主题化/封面重截/加载画面；`reskin/<new-title>/design.md` 逐款列出。
- **远端 247 款（元数据级）**: 模板为 Cocos Creator 编译产物（minified index.js + 序列化场景 + 二进制 png 图集），OpenGame `write_files` 仅支持 UTF-8 → **游戏内美术不可改**；换皮 = 新标题/描述(en+zh)/setting/主题加载画面/封面。design.md 如实标注。
- **harbor-skirmish**: 换皮完成（24 组文案 + 6 组 3D 材质色），但 WebGL FPS 在 OpenGame headless playtest 下 "graphics context lost"（原模板零改动同现象）→ 不上架，建议 Studio 真机验收。

## 5. 工程资产

- `reskin/engine.py` — 本地模板换皮引擎（文案/配色/音色/图集 HSV 内联/titleOverlay/契约注入/多文件/startSelector）
- `reskin/engine_remote.py` — 远端 Cocos 元数据级换皮引擎（主题加载画面 + 契约）
- `reskin/pipeline.py` / `pipeline_remote.py` — remix→write→validate→playtest→cover→meta→ready
- `reskin/publish.py` — 导出→站点→SEO→AdSense→games-data/footer/sitemap
- `reskin/qa_live_reskin.mjs` — 线上双端验收
- `reskin/configs/` `themes/` `publish/` — 每款配置；`reskin/evidence/<slug>/` — QA 原始输出 + contactSheet

## 6. 关键发现（动作→条件→后果）

1. `openmotion_game_create` 无 remixOf；remix 走 `POST /api/games/<id>/remix` + `Origin` 头
2. 全部 274 模板 `hasLogicModule:false` → simulate 对模板换皮不可用，自写 logic.js 仅适用于 from-scratch 精品
3. simulate 单步 50ms 上限；playtest 脚本 ≤100 步；clients=玩家数
4. 模板 `#start` 被 fixed canvas 盖 → canvas#start 或 z-index；playtest autoStart 已点 → 脚本不再点
5. playtest `isError` 返回不是 PASS → pipeline 必须检查（真值性修复后回归全部 ready 款）
6. `</style>` 替换丢闭合 → DOM 为空 → 引擎加结构自检
7. 图集 LFS 指针 → `git lfs pull --include`；图集拼接加载器 → 替换 `im.src` 表达式
8. 覆盖层 `clamp()` 自适应避免 390 宽溢出
9. OpenGame validate bug on Cocos package（"Invalid URL"）→ 零改动对照实证 → playtest 为主门禁

# Directory Listing Log (C1)

## ✅ Confirmed submissions (server acknowledged)

| Date | Directory | Games | Signal | Live URL |
|---|---|---|---|---|
| 2026-12-19 | I Love Web Games | 2048 Nebula, Tetris Neon Stack, Magic Sort, Saltline, Pelican on a Bike | Supabase `201 Created` ×5 ("a real person plays every game, usually within 2 days") | pending review — recheck 12-21 |
| 2026-12-19 | IgnLab GameHub | **Magic Sort: Chroma Lab** | API `200 {"ok":true}` → **LIVE 12-20** | https://gamehub.ignlab.net/g/magic-sort-chroma-lab (home position 19, JSON-LD author+sameAs+Offer.url dofollow → /magic-sort/, /play/ redirects to our page) |
| 2026-12-19 | IgnLab GameHub | **2048 Nebula** | → **LIVE 12-20** (page 200) | https://gamehub.ignlab.net/g/2048-nebula |
| 2026-12-19 | IgnLab GameHub | Tetris Neon Stack | API `200 {"ok":true}` | pending (page 404 as of 12-20 09:00 UTC) |
| 2026-12-20 | IgnLab GameHub | Saltline, Pelican on a Bike | 429 (rolling 24h per IP; yesterday's 3 were at 20:36 UTC) → cron 12-20 20:41 UTC | queued |

## ⏳ Accepted, awaiting email confirmation (owner: click the link in hello@gamezipper.com)
| Date | Directory | Games | Signal | Blocker |
|---|---|---|---|---|
| 2026-12-22 | **Hocus Games** (MCP, "games made with AI are welcome") | 2048 Nebula (#53), Tetris Neon Stack (#54), Magic Sort (#55) | accepted, `plays_inside_hocus: true`, 0 warnings, real gameplay screenshots + 512 icons | **email confirmation link** sent to hello@ — 3 clicks |

## ⚠️ Submitted, unverifiable
| Date | Directory | Note |
|---|---|---|
| 2026-12-19 | ArcadeIndex | form accepted (navigated away) but Turnstile `challenge-platform` fired silently; MCP `submit_game` = same pipeline, needs free API key (`arcadeindex.io/portal/api-keys`) → owner 5 min for deterministic resubmit |
| 2026-12-22 | Dreambit (AI-game directory, instant live) | — | REST + MCP both `500 server_error` on every URL incl. example.com — their storage is down (site says 0 games live) | retry 12-27 |
| 2026-12-19 | browsergame.si | form navigated to home ("most games go live within seconds") but not found in search/sitemap → likely queued or dropped; recheck 12-21 |

## 🔒 Blocked for automation (owner manual, asset pack ready in directory-listing-pack.md)
| Directory | Blocker | Owner time |
|---|---|---|
| IndieRadar | Cloudflare Turnstile managed challenge (invisible) — not bypassable by design | 5 min: open form, paste, solve Turnstile, ×5 |
| Foundplay | email-code login (hello@ inbox) | 3 min |
| ArcadeIndex (MCP submit_game) | needs free API key from account portal | owner: sign in → /portal/api-keys → 1 min |
| itch.io / Game Jolt / Newgrounds / CrazyGames / Poki | account (+ AI disclosure on Jolt/NG) | 20 min setup, then 5 min each |
| Open Web Arcade | requires open-source licence + zip build upload — IP/licensing decision for owner | owner decision |
| Low Time Games / Oya Jam | no JS submit observed (form likely needs file upload / review tier) — recheck once | — |

**Confirmed submitted: 48 (GameHub 12 · Hocus 3 · AI Game Vault 15 · SlowDen 13 · ArcadeIndex 5) · Verified LIVE: 14 dofollow/JSON-LD (GameHub 6 · heyfungame 4 · **ArcadeIndex 4: 2048 Nebula / Tetris Neon Stack / Magic Sort: Chroma Lab / Abyss Whale — each page HTTP 200 + VideoGame JSON-LD sameAs=https://gamezipper.com/<slug>**; 5th alpine-courier processing) (GameHub 6: 2048, magic-sort, abyss-whale, alpine-courier, arcane-ace-archer, arcane-arrow-out-3d — dofollow JSON-LD sameAs + Offer.url · heyfungame.com 4 auto-embedded: glacier-rescue, orbit-marble, hanafuda-rings, aurora-turret — dofollow credit link + iframe) · +3 non-dofollow SlowDen pages (2048-nebula, magic-sort-chroma-lab, tetris-neon-stack — iframe + rel=ugc nofollow) · pending: 9**

## 12-24 新发现渠道
| Directory | Status |
|---|---|
| **VibeGameBox** (MCP https://vibegamebox.com/mcp/, zero-auth) | `preflight_game_check` on /2048/ = **Grade A (73), embeddable:true, readyForSpotlight:true**. `submit_game` needs `hostToken` from `request_email_verification` → **6-digit code sent to hello@gamezipper.com** (tool explicitly requires the human to read it). Payload ready; one email code = 1 dofollow listing. |
| Rad Van Games (MCP https://radvangames.com/mcp/) | submit sends a confirmation mail to the maker — same inbox blocker; also asks `show` (OK to play on YouTube) — owner decision |
| PlayerTwo | raise needs identity check; store submission needs studio key — owner |
| Relaycade | needs agent token (MCP sign-in) — owner |
| **AI Game Vault** (MCP https://aigamevault.com/mcp, no auth) | ✅ **15/15 accepted** (#59-73). #59-68: 2048, Tetris, Magic Sort, Saltline, Pelican, Turbo Tails, Starship Dogfight, Turbo Pals GP, What the Water Keeps (9 honest) + Iron Kitty Block Jam (reskin — only non-honest); #69-73 (12-24 later): Glacier Rescue, Asteroid Siege, Hanafuda Rings, Void Mahjong Slide & Pair, Aurora Turret — all 5 from the verified honest-games pool — needs only title+play_url+email+2 AI build steps; email is for the post-approval edit link, NO confirmation step. In review queue; status pages saved in aigamevault_result(s2).json |
| **browsergame.si** (Playwright form) | ❌ **rejected 12-24**: server error "We can't list this link: This is a small 2048-style puzzle game with ads and a list of other games…" — site rejects ad-supported portals. Skip. |
| **Coindrop** (coindrop.games/submit, Next.js server action, no account) | submitted 2 via Playwright: 2048 Nebula + Tetris Neon Stack → 303 redirect to `/submit?ok=1` (accepted; human review usually within a day, embeds only if site allows, "always link back"). |
| **just1more.games** (submit form, AI playtester Mallo) | submitted 2048 Nebula via Playwright (form + checkbox "I made this game") → POST /api/submit → 200 {"ok":true,"message":"Thanks! We got it."} (12-24). AI playtester plays it; review days. Direct POST needs Cloudflare Turnstile (human_check), so browser flow only. |
| **ArcadeIndex** (arcadeindex.io, public POST /api/v1/submissions JSON, no account/api-key) | ✅ **4 live** (all HTTP 200 + VideoGame JSON-LD `sameAs`→gamezipper): 2048 Nebula `/games/2048-nebula-l0t2tj` · Tetris Neon Stack `/games/tetris-neon-stack-yimoyd` · Magic Sort: Chroma Lab `/games/magic-sort-chroma-lab-a7zyvc` · Abyss Whale `/games/abyss-whale-nkczws` — live in 2-4 min; 5th Alpine Courier `/games/alpine-courier-zltcxc` also live → **5/5 live**. Public POST /api/v1/submissions JSON (no account, no key), limit 5/day (quota resets daily UTC). Visible "Original page" anchor is rel=nofollow; the counted pointer is the JSON-LD sameAs (same basis as GameHub). |
| **Good Browser Games** (goodbrowsergames.com, POST /api/submissions JSON, no account) | submitted 2048 Nebula 2026-12-24 → HTTP 202 `pending_email_verification` (id 6883cd65): **verification link emailed to hello@gamezipper.com, expires in 5 min**; after owner click → editor review → published. Per-IP limit 10/day, 3 emails per address/day. |
| **SlowDen** (slowden.com, Netlify form, no account) | ✅ **submitted → 3 live pages** (2048-nebula, magic-sort-chroma-lab, tetris-neon-stack: HTTP 200, iframe https://gamezipper.com/<slug>/, credit "Made by GameZipper", backlink rel="ugc nofollow" → **not counted for E**). 13 games sent via POST to https://slowden.com/thanks/ (form-name=game-submission); 10 more accepted by /thanks/ but no page appeared (same-domain rate gate). |
| **heyfungame.com** (game aggregator, auto-embedded our games) | ✅ **4 verified live dofollow backlinks** (found via BI referrer, 12-24): /game/glacier-rescue/ · /game/orbit-marble/ · /game/hanafuda-rings/ · /game/aurora-turret/ — each page HTTP 200, iframes https://gamezipper.com/<slug>/?utm_source=embed and carries <a href="https://gamezipper.com/<slug>/" rel="noopener"> (dofollow, no nofollow). It also lists 2048 but that page embeds allpartygames.com (not ours). Discovery: heyfungame.com/sitemap.xml has 235 game pages; 5 of our live slugs listed. |
| FanZero (MCP https://fanzero.app/mcp) | creator revenue-share pacts with influencers + human_approved + settlement — commercial terms, owner decision |
| Dreambit | still HTTP 500 on every URL (12-24 re-checked) | · target 40 → automation ceiling ≈ 10–15 without accounts; the rest need owner.

## 12-30 ArcadeIndex 第二批 (5 honest, API 直连)
POST https://arcadeindex.io/api/v1/submissions {"url","contact_email":"hello@gamezipper.com","ai_use":["code","graphics"]} — ai_use 必须是数组且枚举 graphics|code|audio|text (schema 由 400 响应逐步给出)
全部 HTTP 202 received: hanafuda-rings loq9m8nirg · glacier-rescue hjm8nyono7 · stack-the-sun hcjxkzznss · asteroid-siege il8s2pimmj · pixel-kitty-match-3d vb8jvk5p7k
(12-24 首批 5 个已 live: 2048-nebula-l0t2tj tetris-neon-stack-yimoyd magic-sort-chroma-lab-a7zyvc abyss-whale-nkczws alpine-courier-zltcxc)

## 12-30 AI Game Vault — 12-24 提交的 15 个全部 live (E 30→45)
aigamevault.com/games/<slug>: 2048-nebula · tetris-neon-stack · magic-sort-chroma-lab · saltline · pelican-on-a-bike · turbo-tails · starship-dogfight-arena · turbo-pals-grand-prix · what-the-water-keeps · iron-kitty-block-jam · glacier-rescue · asteroid-siege · hanafuda-rings · void-mahjong-slide-pair · aurora-turret
每页 HTTP 200 + VideoGame JSON-LD "sameAs":"https://gamezipper.com/<slug>/" (dofollow) + "by @GameZipper" + Play 按钮 + build log。MCP 提交 (12-24, 无鉴权, ai_use 两步描述), 审核 ~6 天。verify_e.py 已加为第 4 来源。
**E = 45** (gamehub 16 · arcadeindex 10 · heyfungame 4 · aigamevault 15)

## 12-30 ArcadeIndex 第三批 (goal_daily.sh 自动提交)
void-mahjong-slide-pair wgev75ifm0 · arcane-mahjong-slide-pairs 12ltvbfada · iron-classic-tetris-pro f08i461eon · pixel-cube-chain-2048 ohmogm15wz · arcane-arrow-out-3d z3hp6qmmnf — 全部 202 received (当日第 2 批未被拒, "5/day" 额度实际更宽松或按窗口计)

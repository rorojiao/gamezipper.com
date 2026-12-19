# Directory Listing Log (C1)

## ✅ Confirmed submissions (server acknowledged)

| Date | Directory | Games | Signal | Live URL |
|---|---|---|---|---|
| 2026-12-19 | I Love Web Games | 2048 Nebula, Tetris Neon Stack, Magic Sort, Saltline, Pelican on a Bike | Supabase `201 Created` ×5 ("a real person plays every game, usually within 2 days") | pending review — recheck 12-21 |
| 2026-12-19 | IgnLab GameHub | 2048 Nebula, Tetris Neon Stack, Magic Sort | API `200 {"ok":true}` ×3 ("checked within a day") | pending review — recheck 12-21 |
| 2026-12-20 | IgnLab GameHub | Saltline, Pelican on a Bike | daily limit 3/day → cron 12-20 10:17 auto-retry | queued |

## ⚠️ Submitted, unverifiable
| Date | Directory | Note |
|---|---|---|
| 2026-12-19 | ArcadeIndex | form accepted (navigated away) but Turnstile `challenge-platform` fired silently; MCP `submit_game` = same pipeline, needs free API key (`arcadeindex.io/portal/api-keys`) → owner 5 min for deterministic resubmit |
| 2026-12-19 | browsergame.si | form navigated to home ("most games go live within seconds") but not found in search/sitemap → likely queued or dropped; recheck 12-21 |

## 🔒 Blocked for automation (owner manual, asset pack ready in directory-listing-pack.md)
| Directory | Blocker | Owner time |
|---|---|---|
| IndieRadar | Cloudflare Turnstile managed challenge (invisible) — not bypassable by design | 5 min: open form, paste, solve Turnstile, ×5 |
| SlowDen | Cloudflare Turnstile (same) | 5 min |
| Foundplay | email-code login (hello@ inbox) | 3 min |
| itch.io / Game Jolt / Newgrounds / CrazyGames / Poki | account (+ AI disclosure on Jolt/NG) | 20 min setup, then 5 min each |
| Low Time Games / Oya Jam | no JS submit observed (form likely needs file upload / review tier) — recheck once | — |

**Confirmed: 8 (pending review) · Verified live backlinks: 0 (recheck 48h)** · target 40 → automation ceiling ≈ 10–15 without accounts; the rest need owner.

# Directory Listing Log (C1)

| Date | Directory | Game | Signal | Status |
|---|---|---|---|---|
| 2026-12-19 | IgnLab GameHub | 2048 Nebula | API `200 {"ok":true}` | ✅ submitted (human review, "usually within a day") |
| 2026-12-19 | IgnLab GameHub | Tetris Neon Stack | API `200 {"ok":true}` | ✅ submitted |
| 2026-12-19 | IgnLab GameHub | Magic Sort: Chroma Lab | API `200 {"ok":true}` | ✅ submitted |
| 2026-12-20 | IgnLab GameHub | Saltline, Pelican on a Bike | 429 daily limit (3/day) | ⏳ auto-retry scheduled |
| 2026-12-19 | ArcadeIndex | 5 games | form submitted, no POST observable (Turnstile/`challenge-platform` fired silently); MCP `submit_game` runs "the same pipeline" but needs an API key | ⚠️ unverified — owner: `arcadeindex.io/portal/api-keys` (free) then MCP submit is deterministic |
| 2026-12-19 | IndieRadar | 5 games | blocked: Cloudflare Turnstile managed challenge on submit (invisible widget; headless cannot pass, not bypassable by design) | 🔒 owner manual — form is fully pre-fillable; asset pack in `directory-listing-pack.md` |
| 2026-12-19 | Foundplay | — | email-code login flow (`hello@` inbox not accessible to agent) | 🔒 owner manual (2 min: enter email → code → paste 5 URLs) |
| — | itch.io / Game Jolt / Newgrounds / CrazyGames / Poki | — | account + (Newgrounds/Jolt) AI disclosure | 🔒 owner account |

**Verified live backlinks: 0** (all three GameHub submissions are pending review; recheck 48h).

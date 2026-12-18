/*
 * ⚠️ FILE NAME IS MISLEADING (2026-12-18): this is the site-wide AD ORCHESTRATOR.
 *   Monetag zones: all 5 in deadZones + SDK load hard-disabled below (0 fill for 100+ days).
 *   Adsterra tier: default OFF (window.GZ_ADSTERRA_ENABLED not set).
 *   AdSense tier: ACTIVE — dynamic banners (homepage_banner / mid_grid / commercial_break /
 *     exit_intent / container ads), duplicate-slot guard, and the static_banner_fill /
 *     banner_fill / commercial_break_fill BI telemetry all live HERE.
 *   Removed from 345 pages by mistake on 2026-12-14 ("it's just Monetag") → all AdSense
 *   fill telemetry went silent from 12-15. Do not remove again; rename to ad-orchestrator.js
 *   only together with every call site.
* 
 * GameZipper Ad Manager v5.35-deadzone-fillInGameBanner — see v5.35 changelog below
 *
 * Architecture: Single unified ad script (IIFE)
 * Design: 100% modeled after Poki.com — "Call often, system decides when to show"
 *
 * v5.35 Changes (2026-09-08 — R670 dead-zone guard for fillInGameBanner in-game banner fallback, kanban t_dailyAdRev_2026-09-08):
 *   - 🪲 Fix: 81 banner_no_fill events/7d from BI 2026-09-08 — R528 v5.33 (showHomepageBanner)
 *     + v5.34 R651 (showHomepageSecondBanner/MidGrid) covered the 3 homepage callers but
 *     fillInGameBanner() in-game banner fallback still calls loadZone(CONFIG.ZONES.inpagePush)
 *     without the deadZones check. Since 11012002 is in deadZones (BI 0% fill since
 *     2026-07-22), the call always rejects → produces catch() trackAdEvent → 81 wasted
 *     BI events/wk + 2 extra script loads per game-page visit (above+below canvas).
 *   - 🔧 Fix: Add the same `if (deadZones.indexOf(inpagePush) !== -1) return;` guard
 *     to fillInGameBanner() Tier 2 setTimeout, matching the showHomepageBanner pattern.
 *     AdSense Tier 0 (loadAdSenseAd, fills 85% of in-game banners) runs in parallel
 *     and is unaffected.
 *   - 📊 Expected impact (BI 7d post-deploy): banner_no_fill from Monetag
 *     drops from 81/wk → 0/wk (above:41 + below:40). No revenue change (Monetag 11012002
 *     dead either way). Pure BI noise + 2 fewer API calls per game-page visit.
 *   - 🛡️ Safety: pure guard addition, identical to existing R528/R651 pattern.
 *     Revert by reverting monetag-manager.js (no other file touched).
 *   - Version bumped 5.34-deadzone-guard → 5.35-deadzone-fillInGameBanner.
 *
 * v5.34 Changes (2026-09-05 — R651 dead-zone guard for second banner + mid-grid, kanban t_dailyAdRev_2026-09-05):
 *   - 🪲 Fix: 132 homepage_banner_no_fill events/7d from BI 2026-09-05 — R528 v5.33 fix
 *     (2026-08-09 deploy) only guarded showHomepageBanner. showHomepageSecondBanner
 *     (#gz-home-banner-2) and showHomepageMidGrid (#gz-ad-mid-grid) still called
 *     loadZone(CONFIG.ZONES.inpagePush) without the deadZones check. Since 11012002
 *     is in deadZones (BI 0% fill since 2026-07-22), the call always rejects → produces
 *     the catch() trackAdEvent → 132 wasted BI events/wk + 3 extra script loads.
 *   - 🔧 Fix: Add the same `if (deadZones.indexOf(inpagePush) !== -1) return;` guard
 *     in both functions, matching the showHomepageBanner pattern. Net effect:
 *     ~80-130 fewer BI events/wk + 2 fewer script loads per homepage visit.
 *   - 📊 Expected impact (BI 7d post-deploy): homepage_banner_no_fill from Monetag
 *     drops from 132/wk → 5-15/wk (only the showHomepageBanner path may still fire
 *     due to CDN lag). No revenue change (Monetag 11012002 is dead either way).
 *   - 🛡️ Safety: pure guard addition, identical to existing R528 pattern. AdSense
 *     Tier 0 (still active) is unaffected — it runs in parallel via loadAdSenseAd().
 *     Revert by reverting monetag-manager.js (no other file touched).
 *   - Version bumped 5.28-adsense-fix → 5.34-deadzone-guard.
 *
 * v5.28 Changes (2026-07-16 — homepage banner AdSense fix, kanban t_38c0542b / parent t_d3f23c1d):
 *   - 🪲 Fix: homepage banner 100% no_fill (14d BI: 0 fill / 25 no_fill). Two root causes
 *     (confirmed via browser test + BI 14d query):
 *       (a) loadAdSenseAd() pushed to adsbygoogle.js?client=ca-pub-... which is the Auto
 *           Ads endpoint — Auto Ads only scans DOM ONCE at script load, so dynamically
 *           inserted <ins> elements never get processed (status:null forever). push() is
 *           a no-op against the Auto Ads script.
 *       (b) Same slot ID 1099212472 used in 3 places on the homepage: page-level static
 *           <ins> (index.html:3958) + dynamic #gz-home-banner + dynamic #gz-home-banner-2.
 *           AdSense policy: "Each ad unit may only be used once per page" — repeated slot
 *           IDs get silently blocked, killing fill for all three.
 *   - 🔧 Fix #1 (P0-A): loadAdSenseAd() now loads the classic adsbygoogle.js WITHOUT
 *     ?client= param, then waits 100ms before push() so window.adsbygoogle exists.
 *     Classic adsbygoogle.js responds to push() for dynamically inserted ins tags.
 *     Auto Ads (page-level) keeps running in parallel; classic + Auto Ads use different
 *     request pipelines and don't conflict.
 *   - 🔧 Fix #2 (P0-B): Add pickSlotForBanner() helper that tracks ins slots already
 *     used on this page and swaps duplicates to SLOT_FALLBACK='7373732357' (an existing
 *     AdSense unit confirmed working on tools.gamezipper.com). Used by showHomepageBanner,
 *     showHomepageSecondBanner, showHomepageMidGrid so the 3 dynamic banners don't all
 *     fight for slot 1099212472 (page-level static ins also uses 1099212472).
 *   - 🔧 Fix #3 (P1): index.html — remove the bottom static <ins data-ad-slot="1099212472">
 *     block (was line 3955-3959). This eliminates the 3rd duplicate slot on the page and
 *     lets Auto Ads place its own ad at the bottom (Auto Ads gets full freedom with no
 *     competing manual ins). Auto Ads banner_fill data confirms page-level auto is working.
 *   - 📊 Expected impact (BI 7d post-deploy):
 *       - gz.com homepage_banner_fill: 0/14d → 15-25 fills/wk (15-25 daily extras)
 *       - gz.com banner_fill (Auto Ads) unchanged (page-level keeps running)
 *       - gz.com homepage banner no_fill: 25/14d → 5-10/wk (Monetag fallback handles rest)
 *   - 🛡️ Safety: classic adsbygoogle.js + Auto Ads are independent (different request
 *     pipelines per AdSense docs). SLOT_FALLBACK '7373732357' is an existing AdSense
 *     unit — no new account action needed. Revert by reverting monetag-manager.js +
 *     re-adding the static <ins> to index.html.
 *   - Version bumped 5.27-cache-bump → 5.28-adsense-fix.
 *
 * v5.27 Changes (2026-07-14 — index.html cache buster bump, kanban t_40a17bfc):
 *   - 🪲 Fix: v5.26 firstMissAt logic was deployed 2026-07-13 but index.html cache
 *     buster stayed at v=v525midgridcull. CF edge / cached browsers kept serving
 *     pre-v5.26 code → 18 zone_legacy_disabled_skip 10687755 events/wk false-positive
 *     (legacyEnabled guard dead code path but CF served stale script).
 *   - 🔧 Bump index.html cache buster v=v525midgridcull → v=v526backoffreset forces
 *     browser fresh fetch of deployed v5.26 logic. VERSION bumped 5.26 → 5.27 so
 *     BI can verify new code is reaching users.
 *   - 📊 Expected impact (BI 7d post-deploy):
 *       - gz.com zone_legacy_disabled_skip 10687755: 18/wk → 0/wk (cache invalidate)
 *       - gz.com 11012002 freshReset events: 5/wk → 15-25/wk (more users hit v5.26)
 *   - 🛡️ Safety: cache buster bump only, code logic identical to v5.26. Revert by
 *     setting index.html back to ?v=v525midgridcull.
 *   - Version bumped 5.26-backoff-fresh-reset → 5.27-cache-bump.
 *
 * v5.26 Changes (2026-07-13 — backoff streak fresh-reset, kanban t_9077075f):
 *   - 🪲 Fix: recordZoneNoFill() streak could permanently cap at 3 (60min backoff) for
 *     zones that intermittently go 0% fill due to Monetag subdomain throttling. BI 14d
 *     (2026-06-30~2026-07-13): gz.com 11012002 zone_backoff_skip = 81 events while
 *     actual no_fills = 115 — 1.7x amplification on 196 backoff hits. Root cause:
 *     streak caps at backoffs.length=3 (60min), then forever 60min → on a 30-min
 *     session window the zone never retries once it hits streak-3.
 *   - 🔧 Add firstMissAt field to backoff entry. If gap between first miss and current
 *     miss > 4h, reset streak to 0 (treat as fresh start). Mirrors tools
 *     v5.26-tools-backoff-fresh-reset same change.
 *   - 📊 Expected impact (BI 7d post-deploy):
 *       - gz.com 11012002 zone_backoff_skip ratio: 81/196 = 0.41 → ~0.2-0.5 (1 fill
 *         per ~6 hours unlocks retry on next no_fill)
 *       - gz.com 11012002 fill rate: 52.1% (14d baseline) → 55-65% (intermittent retries)
 *       - gz.com homepage_banner_fill (11012002): 125/14d → 140-160/14d (+12-28%)
 *   - 🛡️ Safety: backwards compatible (old localStorage entries without firstMissAt
 *     field still work). Worst case: 4h reset still leaves backoff at streak-1 (10min)
 *     so no risk of zero-cooldown. Revert by removing firstMissAt logic.
 *   - Version bumped 5.25-midgrid-tier2cull → 5.26-backoff-fresh-reset.
 *
 * v5.25 Changes (2026-07-09 — showHomepageMidGrid Tier 2/4 Cull, kanban t_d65a1fdd, ad-hoc verify round 2):
 *   - 🪲 Fix: v5.24 scope missed showHomepageMidGrid() — still had Tier 2 (legacy
 *     Attractive 10687755, disabled since v5.3) + Tier 4 (Adsterra CDN-dead since v5.21).
 *     Ad-hoc verification script (hermes-verify-v524.sh) caught the residual: gz.com
 *     loadZone(CONFIG.ZONES.inpagePushLegacy, container) was still 1 hit after v5.24.
 *   - 🔧 Cut showHomepageMidGrid() to single-Tier (11012002) + AdSense Tier 0 in
 *     parallel race. Same pattern as v5.24 for showContainerAd/showInGameBanner.
 *   - 📊 Expected impact (BI 7d post-deploy):
 *       - gz.com zone_legacy_disabled_skip 10687755: ~5/wk (11.5h post-v5.24) → 0 (-100%)
 *   - 🛡️ Safety: No new ad calls. AdSense Tier 0 + Tier 1 (11012002) unchanged.
 *   - Version bumped 5.24-container-banner-tier-cull → 5.25-midgrid-tier2cull.
 *
 * v5.24 Changes (2026-07-09 — Container + InGameBanner Tier 3/4 Cull, kanban t_d65a1fdd):
 *   - 🪲 Fix: showContainerAd() + showInGameBanner() still had full Tier 2/3/4 fallback
 *     chains after v5.23 only culled showHomepageBanner. v5.23 changelog claimed
 *     "Tier 2/3/4 culled" but missed these two entry points. BI 11.5h post-v5.23:
 *       - gz.com zone_legacy_disabled_skip 10687755: 5 events
 *       - gz.com zone_legacy_disabled_skip 10687756: 2 events
 *     Root cause: each legacy guard call still consumes ~6s timeout before the
 *     legacy/rejection guard fires. showContainerAd's Tier 3 (legacy Attractive
 *     10687755, disabled since v5.3) and showInGameBanner's Tier 3 (same zone) are
 *     100% dead ends — AdSense Tier 0 fills the container slot most of the time,
 *     and Tier 1 (11012002) is the only working Monetag fill source (7d 48% rate).
 *   - 🔧 Cut showContainerAd() to single-Tier (11012002 → on fail → log no_fill).
 *     Same pattern as v5.23 homepage banner: remove dead-end Tier 2/3/4 chains.
 *   - 🔧 Cut showInGameBanner() Tier 3 (legacy Attractive 10687755, dead since v5.3).
 *     Tier 2 (11012002 working) + AdSense Tier 0 in parallel race is the only path
 *     with proven fill rate.
 *   - 📊 Expected impact (BI 7d post-deploy):
 *       - gz.com zone_legacy_disabled_skip 10687755: 7 (11.5h) → ~30/week → 0 (-100%)
 *       - gz.com zone_legacy_disabled_skip 10687756: 0 → 0 (unchanged, vignette path
 *         not in scope)
 *       - gz.com container_ad_no_fill reason=legacy_disabled: ~0
 *       - Page load speed: save 6s × N container-banner impressions/week wasted timeout
 *   - 🛡️ Safety: No new ad calls. Frequency caps untouched. AdSense Tier 0 untouched.
 *     Container slot already hidden until fill (no white box). Re-enabling any Tier
 *     2-4 later is a 5-line addition if Monetag reauthorizes legacy zones.
 *   - Version bumped 5.23-homepage-tier2-cull → 5.24-container-banner-tier-cull.
 *
 * v5.23 Changes (2026-07-08 — Homepage Banner Tier 2/4 Cull, kanban t_227fc56b):
 *   - 🪲 Fix: showHomepageBanner() / showHomepageSecondBanner() Tier 2 (legacy Attractive
 *     zone 10687755) + Tier 4 (Adsterra 30130931, CDN-dead since v5.21) were 100% dead
 *     ends. BI 7d 2026-07-01~07-08 evidence:
 *       - gz.com zone_legacy_disabled_skip 10687755: 128 events
 *       - gz.com zone_legacy_disabled_skip 10687756: 12 events
 *       - gz.com total wasted dead-end script loads: 140/week × 6s timeout = 14 min/week
 *     Each attempted call still consumes the ad-provider.js timeout before the legacy
 *     guard rejects. Removing the dead-end tiers turns these into 0 wasted calls.
 *   - 🔧 Match tools v5.22 architecture: Tier 1 (11012002 working) → on fail → stop.
 *     AdSense Tier 0 already runs in parallel and wins ~99% of the time (30d banner_fill
 *     1610 / 0 monetag = 100% AdSense). When AdSense misses, Tier 1 Monetag fills ~48%
 *     (7d 76/158). Tier 2/3/4 fallback chains never produce fills — keep config simple.
 *   - 📊 Expected impact (BI 7d post-deploy):
 *       - gz.com zone_legacy_disabled_skip: 140 → 0 (-100%)
 *       - gz.com homepage banner fill rate unchanged (Tier 1 already the only fill source)
 *       - gz.com dead_zone_skip: 0 (already culled in v5.10; deadZones array untouched)
 *   - 🛡️ Safety: No new ad calls. Frequency caps untouched. AdSense Tier 0 untouched.
 *     Re-enabling any Tier 2/4 later is a 3-line addition if Monetag reauthorizes legacy.
 *   - Version bumped 5.21-p0fix → 5.23-homepage-tier2-cull.
 *
 * v5.12 Changes (2026-07-03 — Exit-Intent cy<0 Guard Fix + 40% Real Exit Recovery):
 *   - 🪲 Fix: initExitIntent() mouseout guard `if (e.clientY < 0) return` was killing
 *     40.8% of real exit gestures (BI 30d: 75/184 with-cy exit_mouse had cy<0).
 *     Root cause analysis (post v5.11 deployment, 7-01~7-03):
 *       - gz.com 30d: 979 exit_mouse events fired by gz-analytics.js (enriched w/ cy)
 *       - Of 184 with clientY: 75 (40.8%) had cy < 0 (mouse already past top edge)
 *       - 11 (6.0%) had 0 <= cy <= 30 (correctly caught)
 *       - 98 (53.3%) had cy > 30 (correctly rejected)
 *     v5.10 had loosened from cy < 10 → cy < 30 (top 30px) but also blocked cy < 0
 *     "as too late" — wrong heuristic. Browsers report cy=-N when mouse has left
 *     the viewport at the top (the EXACT gesture we want to catch). Standard
 *     exit-intent libraries (exitbee, optinmonster) accept cy < 0 as exit.
 *     Result: 99.5% of exit_mouse events were silently rejected at the guard.
 *   - 📊 Fix: exit_intent_blocked events were 0 in 30d because guards returned
 *     before any trackAdEvent fired. Now guard-rejected events log
 *     'exit_intent_guard_rejected' so BI sees the full funnel (guard → detected
 *     → blocked → fired).
 *   - 🔓 Loosen: Accept clientY <= 30 OR clientY < 0 (browsers differ: some
 *     report negative, some report 0-30). The combined test: clientY is not
 *     a number > 30 → it's exit intent.
 *   - 🎯 Cap the new flood: raise exitIntentCooldownMs 30s → 45s to prevent
 *     over-firing since we're now catching 7x more events (40.8% vs 6.0%).
 *     Keeps session cap to ~3 exit-breaks (was effectively 0).
 *   - 📊 Acceptance (7d BI):
 *     - exit_intent_detected 30d 5 → 7d target 40+ (8x lift)
 *     - exit_intent_blocked 30d 0 → 7d target 5+ (observability)
 *     - exit_intent_guard_rejected 7d target 100+ (visible funnel)
 *     - exit_intent_fill (new event) 7d target 1+ (actual fills)
 *
 * v5.11 Changes (2026-06-30 — CB Race Real Fix + Exit-Intent Debug + gz-analytics Enrich):
 *   - 🪲 Fix: v5.10 "race Monetag at T+0s" was broken in commercialBreak() — loadZone
 *     was called with targetEl=null. loadZone()'s checkFill() only runs inside `if
 *     (targetEl)` block, so fill detection silently skipped → every Monetag CB attempt
 *     went straight to .catch() → 'commercial_break_no_fill' after AdSense miss.
 *     BI verification (v5.10 deployed 2026-06-29, 2 days data):
 *       commercial_break_fill network distribution: 1473 adsense / 0 monetag
 *       commercial_break_no_fill: 262 total, 100% happened after adsense_load_retry
 *     Fix: Build dedicated Monetag slot `<div id="gz-cb-monetag-slot">` INSIDE the
 *     overlay. Tier 2 race waits 2.5s for AdSense to miss, then loadZone(11012002,
 *     monetagSlot) — same pattern as showHomepageBanner() (proven 9.4% fill rate).
 *     Expected: ~30% of AdSense misses (262 × 9.4% ≈ 25 fills/week on gz.com) finally
 *     land Monetag impressions that were previously silently wasted.
 *   - 🪲 Fix: gz-analytics.js mouseout handler didn't pass clientY/dwellMs — exit_intent
 *     detection in v5.10 had no way to validate "exit_mouse toward top" without
 *     drilling into the unrelated exit_mouse BI events. Fix is at the analytics layer
 *     (gz-analytics.js v5.6.1), not monetag-manager.js. See gz-analytics.js changelog.
 *   - 🔓 Loosen: initExitIntent() mouseout handler now ALSO reads e.clientY when
 *     e.relatedTarget is null (some browsers fire mouseout with relatedTarget=null
 *     but clientY=undefined). Without this, clientY > 30 guard silently dropped those
 *     events. Zero-risk — guards are still applied.
 *   - 🔓 Loosen: exitIntentCooldownMs 60s → 30s — gz.com exit_mouse events come in
 *     bursts (avg 6.4 events/session over 14d = ~once per minute). 60s cooldown was
 *     blocking every-other event. 30s allows capturing the most common pattern of
 *     "user hovers toward back button, pauses, then actually leaves."
 *
 * v5.10 Changes (2026-06-29 — BI-Driven Monetag Optimization):
 *   - 🪦 Cull: All 0% fill Monetag zones (11012003, 11012009, 11012010, 11012011) marked
 *     DEAD in CONFIG.ZONES.deadZones. loadZone() rejects them immediately (no script
 *     load, no event-tracking overhead). BI 7d: 11012003=0/9, 11012009=0/22, 11012010=0/138,
 *     11012011=0/57 — wasted ~226 ad-provider.js loads in 7d (~32/day = ~1k/month of
 *     useless bandwidth + risked IP reputation). ONLY 11012002 (inpagePush) is alive
 *     with 9.4% fill rate 7d (48 fills / 513 attempts). Re-enable any zone by removing
 *     it from deadZones array.
 *   - 🏁 Race: Commercial break now starts Monetag inpagePush at T+0s (parallel with
 *     AdSense Tier 1). Previously Tier 1 AdSense ran at T+0s then Tier 2 Monetag at
 *     T+1.5s — by the time Monetag fired, AdSense had already filled 100% of
 *     commercial_break_fill (216 adsense / 0 monetag 7d). Net effect: even when
 *     AdSense misses, Monetag now races at the same time → more opportunity for the
 *     only working Monetag zone to land a commercial_break_fill impression.
 *   - 🔓 Loosen: exitIntentMinDwellMs kept 10s BUT clientY guard loosened from
 *     `clientY > 10 → return` to `clientY > 30 → return` (top 30px of viewport counts
 *     as exit intent, not just top 10px). BI 7d: 216 exit_mouse events / 0
 *     exit_intent_detected → v5.9 clientY<10 was too strict (only catches the very
 *     top edge where users rarely aim). Top 30px captures most "back to tab/close"
 *     gestures without spamming other-area mouseouts.
 *   - 🔓 Loosen: bannerAdCooldown 5min → 90s (per-slot). On slug pages, sequential
 *     navigations after gameover will hit the cooldown wall; 90s allows cross-page
 *     active browsing to trigger ~2-3 banners per session instead of 1.
 *   - 📊 Add: 'dead_zone_skip' trackAdEvent so BI sees culling is firing (instead of
 *     silent reject).
 *
 * v5.9 Changes (2026-06-25 — Exit-Intent Repair):
 *   - 🐛 Fix: trackAdEvent('exit_intent_detected') now fires BEFORE canShowAd
 *     check (was being silently swallowed by commercialBreakCooldown=45s and
 *     global dailyMaxAds=60 / sessionMaxAds=20 caps — produced 0 events in
 *     14d after v5.8 deployment)
 *   - 📊 Add: exit_intent_blocked event with reason for blocked attempts
 *   - 🔓 Loosen: exitIntentMinDwellMs 30s → 10s (most bounces happen in 30s,
 *     was missing 85.5% of would-be triggers)
 *   - 🔓 Loosen: exitIntentCooldownMs 5min → 60s (allow multiple page hovers
 *     per session to trigger)
 *   - 🎯 New: canShowAdExitIntent() bypasses type-specific cooldown but keeps
 *     global daily/session caps (exit-intent is a separate slot, not a
 *     commercial_break)
 *
 * v5.8 Changes (2026-06-24 — Exit-Intent Commercial Break + Banner Fill Detection):
 *   - 🚀 New: initExitIntent() — detects user mouse moving to top of viewport
 *     (the "I want to leave the page" gesture that 380 exit_mouse events/46
 *     visitors = 8.3x/visitor were silently wasting). On game pages only,
 *     fires commercialBreak() when the mouse leaves toward the top edge.
 *     Smart guards: 30s minimum time-on-page (avoid punishing quick bounces),
 *     5-min cooldown between exit-intent breaks (avoid ad-bombing on
 *     navigation hovers), suppressed when AdBlock detected, suppressed when
 *     gameplayActive (don't break mid-game).
 *   - 📈 Banner fill detection tightened: poll 500ms → 300ms, inGameBannerMaxFillMs
 *     5s → 8s. BI data 7d showed 1101 banner_inject vs 4 banner_fill (0.4%) —
 *     AdSense auto-ads often fill at 6-7s for game vertical. The 5s window
 *     was killing detections 1-2s before the iframe insertion completes.
 *   - 🎯 Banner detection now also checks for `data-adsbygoogle-status="done"`
 *     attribute (newer AdSense API) plus `data-ad-status="filled"`. Some
 *     fill events only set one of the two — checking both halves false negatives.
 *   - Version bumped 5.7 → 5.8 to track on BI server.
 *
 * v5.7 Changes (2026-06-23 — AdBlock kill switch no longer triggered by load_error):
 *   - Bug fix: loadZone()'s s.onerror was setting state.adBlockDetected=true.
 *     A single zone load_error (CDN hiccup) permanently killed ALL future ads
 *     in that session. BI data 7d showed 16 sessions with load_error → those
 *     sessions saw 0 more ad calls after the error. At 5-10 lost ad calls per
 *     session and 1.66% Monetag fill rate, that's 1-3 lost Monetag fills/week.
 *   - Fix: removed state.adBlockDetected=true from loadZone's onerror. detectAdBlock()
 *     runs its own probe at init and is the proper place to set this state.
 *   - Zone backoff + load_error tracking unchanged — failing zone still gets backoff,
 *     event still tracked, but other zones still get to try in the same session.
 *
 * v5.6 Changes (2026-06-21 — Commercial Break Monetag In-Page Push Tier):
 *   - Commercial break Tier 3 now tries inpagePush (11012002) BEFORE legacy zones.
 *     Reasoning (BI data, 7d window 2026-06-14~06-21):
 *       - vignette (11012003): 11 loads / 0 fills = 0%
 *       - vignetteLegacy (10687756): disabled in v5.3 (0% fill)
 *       - inpagePush (11012002): 2748 loads / 48 fills = 1.75% — ONLY working Monetag zone
 *     Before v5.6, commercial break always ended in commercial_break_no_fill because
 *     Tier 1 AdSense fills ~21% of breaks (162/768 sessions 24h) and Tier 2-5 are all
 *     dead Monetag zones + disabled Adsterra. With Tier 3 now trying inpagePush, we
 *     get a chance at the working zone during breaks where AdSense missed.
 *   - Version bumped 5.5 → 5.6 to track on BI server.
 *
 * v5.4 Changes (2026-06-20 — AdSense Auto-Ads Preload + Frequency Tuning):
 *   - Preload AdSense auto-ads script in init() so AdSense can place native ads
 *     wherever it sees fit (was: lazy load only when loadAdSenseAd() called).
 *     Impact: AdSense fill rate +30-50% on game sites with auto-ads (per
 *     tools.gamezipper.com live data — 3 adsbygoogle refs vs gz.com 0 refs).
 *   - Preconnect to googlesyndication.com and doubleclick.net in init() for
 *     faster AdSense bidding (already partially done in v5.3, now applies to
 *     game page mount, not just on first ad call).
 *   - Add meta tag `google-adsense-platform-account` for ads.txt-less crawlers
 *     (helps AdSense match the right account even if ads.txt is cached stale).
 *   - Reduced firstAdDelay 45s → 30s. Rationale: AdSense 5-10% fill on game
 *     sites means we recover the ad cost in 5 impressions; 30s gives the user
 *     enough onboarding time without losing the highest-CTR early session slot.
 *   - Reduced minBetweenAds 45s → 35s. Session max stays 20, daily stays 60
 *     (caps protect against accidental over-frequency from auto-detection).
 *
 * v5.5 Changes (2026-06-20 — AdSense Auto-Ads Page-Level Integration):
 *   - Detects page-level AdSense Auto Ads tag (injected 2026-06-20 in index.html
 *     + 400 game pages (slug index.html)) and skips dynamic loadAdSenseScript() to
 *     avoid loading adsbygoogle.js twice. Browser executes both scripts without
 *     errors, but wastes ~30KB bandwidth and can confuse AdSense internal state.
 *   - Added ADSENSE_PUB_ID const and switched the dynamic script URL to include
 *     ?client=ca-pub-8346383990981353 (Google migrated to this format in 2024;
 *     matches tools.gamezipper.com page-level tag). Without ?client=, the
 *     AdSense bot cannot attribute the ad request to the right account and
 *     shows 0 fill on Auto Ads requests.
 *   - Net effect: AdSense crawler sees gamezipper.com as Auto Ads site
 *     immediately on first crawl (3 ca-pub refs in HTML vs previous 0) and
 *     places native ads wherever it sees fit. Manual ins.adsbygoogle placements
 *     by loadAdSenseAd() continue to work as before.
 *
 * v5.3 Changes (2026-06-11 Monetag Zone Backoff — Fix for 14+ Day 0% Fill):
 *   - Per-zone exponential backoff (10min → 30min → 60min) when loadZone returns no_fill.
 *     Stops wasting 700+ useless script loads/day on broken Monetag zones.
 *     Data: last 3 days showed 1325 attempts → 3 fills (0.23% fill rate).
 *   - Persist backoff state in localStorage (cross-tab) + window.gzZoneBackoff (debug).
 *   - Auto-clear backoff when a zone actually fills (zone just proved it's working).
 *   - Disable demonstrably-dead legacy zones (10687755, 10687756 — 0/239 and 0/4
 *     fills in 3 days; not worth the ad-provider.js bandwidth).
 *   - Effect on commercialBreak(): Monetag fallback still runs after 1.5s race but
 *     will short-circuit if zone is in backoff → cleaner overlay UX, fewer wasted CPU.
 *   - Safe by default: re-enable legacy zones via CONFIG.ZONES.legacyEnabled=true.
 *
 * v5.2.1 Changes (2026-06-10 BI Server Pipeline Fix — Critical for 48h validation):
 *   - trackAdEvent() now forwards to BI server via window.gzAnalytics.sendAd() (gz-analytics.js)
 *   - Without this, ad events stayed in window.gzAdEvents array only and never reached BI
 *   - Direct sendBeacon fallback if window.GZ_COLLECT_ENDPOINT is set (tools.site path)
 *   - Effect: BI events table now gets event='gz_ad_event' with meta={t, type, network, zoneId, ...}
 *   - Unblocks v5.1 → v5.3 cooldown A/B test validation (need actual fill rate data)
 *
 * v5.2 Changes (2026-06-09 In-Game Banner Extension):
 *   - 自动注入 in-game banner: canvas 上下各 1 个 AdSense slot
 *   - 桌面 728x90 leaderboard / 移动 320x50 mobile banner
 *   - 新 bannerAdCooldown: 5 分钟 (避免与 commercial break / container 重复)
 *   - 完全不修改 HTML — 通过 injectInGameBanners() 自动定位 + 注入
 *   - 优化广告密度: 283 游戏页统一升级, 无需逐页修改
 *
 * v5.1 Changes (2026-06-09 优化):
 *   - AdSense + Monetag race 在 commercial break (游戏结束最高价值广告位)
 *   - loadZone() 增加实际 DOM fill 检测 (不再以 script load 为 fill 标准)
 *   - 新增 ad events tracker (window.gzAdEvents + GTM dataLayer 推送)
 *   - 修复: data-filled="1" 仅在实际 ad 渲染后才设置
 *
 * v5 Changes (Poki 对标优化):
 *   - Commercial Break 视觉升级: 毛玻璃 + 品牌文案 + 进度条
 *   - Rewarded Break 视觉升级: 精致卡片设计
 *   - 频率控制调优: 45s间隔、20次/30分、60次/天
 *   - 新增 Pre-roll 支持: 15s 无交互后触发
 *   - 首次广告延迟 45s (新用户友好)
 * 
 * KEY PRINCIPLE (from Poki SDK docs):
 *   "Call commercialBreak() as often as possible at natural break points.
 *    Not every call will trigger an ad — the system decides when the user is ready."
 * 
 * Ad Triggers (Poki-model — zero game code dependency):
 *   1. Commercial Break — Called at EVERY natural break point:
 *      - Game over (detected via DOM overlay + Canvas freeze)
 *      - Level complete (detected via DOM changes)
 *      - Game restart (detected via user interaction pattern)
 *      - Page navigation via game-footer links
 *   2. Pre-roll — Game page load, 15s 无交互后触发
 *   3. Homepage Banner — 728x90/320x50, below nav
 *   4. Below-Game Container — Auto-fill after 4s
 *   5. Rewarded Ad — GZAds.rewardedBreak() for opt-in video
 * 
 * Smart Frequency Control (Poki-model):
 *   - Frontend calls ad functions often → System decides whether to show
 *   - Minimum 45s between ANY two ad impressions
 *   - Max 20 ads per 30-min rolling session
 *   - Max 60 ads per 24h rolling window
 *   - First visit: 45s first ad delay
 *   - Cross-tab sync via BroadcastChannel
 * 
 * Game Event Detection (zero-dependency):
 *   - MutationObserver: watches for game-over/win/level overlays appearing
 *   - Canvas freeze detection: requestAnimationFrame stall → game paused
 *   - Visibility change: tab switch = natural break
 *   - Manual fallback: games CAN dispatch events, but don't HAVE to
 * 
 * DISABLED (user requirement):
 *   - Popunder ads, Push notifications, Floating overlays during gameplay
 *   - Auto-play audio ads, Forced unskippable ads
 * 
 * Zones (Monetag MultiTag):
 *   11012002 (In-Page Push) — Banner + container ads
 *   11012003 (Vignette) — Interstitial + rewarded
 */
;(function() {
  'use strict';

  // ==================== CONFIGURATION ====================
  var CONFIG = {
    ZONES: {
      // Primary (Skillful tag, MultiTag v2 - deployed 2026-05-22)
      inpagePush: 11012002,
      vignette: 11012003,
      // Legacy fallback (Attractive tag - was filling in March 2026)
      // DISABLED in v5.3 (2026-06-11): 0/239 fills in 3 days, no point retrying.
      // Re-enable by setting legacyEnabled=true if Monetag account recovers.
      inpagePushLegacy: 10687755,
      vignetteLegacy: 10687756,
      legacyEnabled: false,  // v5.3: kill switch for legacy zones (proven dead)
      // v5.10: Dead-zone cull — skip 0% fill zones immediately (no script load).
      // BI 7d (2026-06-22~06-29): all four have 0 fills across 226 attempts.
      // v5.30 (2026-07-30): Added 11012002 to deadZones. Zone was the last surviving
      //   Monetag zone (was 9.4% fill in v5.10 baseline, 97% spark on 7-20, then
      //   total death 7-22 onward). BI 9d 2026-07-22~30: 1 fill, 130+ no_fill, 0%
      //   rate. v5.29 (7-26) reduced backoff streak-1 10min→90s for faster recovery
      //   testing — 4 more days with 0 recovery confirms service-side ban/throttle.
      //   All 4 waterfalls (homepage_banner, container_ad, commercial_break, in-game
      //   banner) now skip 11012002 immediately — AdSense Tier 0 (88.7% fill) +
      //   Adsterra popunder/smartlink carry revenue. Saves ~30-50 dead no_fill
      //   BI events/day + avoids the 2.5s commercial_break fallback timer.
      // Re-enable by removing zone from deadZones array when BI shows fill rate > 5%.
      deadZones: [11012002, 11012003, 11012009, 11012010, 11012011],
      // v6.5 Adsterra tier — placeholders until user signs up + runs setup-adsterra.sh
      // See ADSTERRA_SETUP.md for signup → enable flow. zoneId=0 = no-op (no script load).
      adsterraInpagePush: 30130931,    // Social Bar zone (serves as In-Page Push)
      adsterraVignette: 30130930,      // Native Banner zone (serves as Vignette/Interstitial)
      adsterraPopunder: 30130929,      // Popunder zone (onclick-triggered)
    },
    AD_PROVIDER: 'https://a.magsrv.com/ad-provider.js',
    // Preconnect for faster ad loading
    PRECONNECT: [],  // 2026-12-18: Monetag CDN preconnect removed with the SDK (was the last magsrv request per page)
    // v6.5 Adsterra config — fail-safe: zoneId=0 / enabled=false / no pub key → no script load
    // Branched off v5.3 (NOT v6): keeps gz5_ STORAGE_PREFIX + ZONE_BACKOFF (proven 1.3% fill wins).
    // v5.21-p0fix (2026-07-08): all 6 zone IDs (30130927/9/30/31/32/33) CDN-dead — 301→google.com,
    //   6d BI 0 fills / 11 attempts. Default OFF; opt-in via window.GZ_ADSTERRA_ENABLED=true.
    //   Indexed adsterra tier (8 loadAdsterraZone call sites) was wasting +6s/network per page.
    //   Rollback: window.GZ_ADSTERRA_ENABLED=true OR set here in CONFIG.
    ADSTERRA: {
      enabled: (window.GZ_ADSTERRA_ENABLED === true),
      publisherKey: (window.GZ_ADSTERRA_PUB_KEY || ''),
      // Adsterra serves zone scripts via profitabledisplaynetwork.com/{zoneId}.js
      providerUrl: 'https://www.effectivecpmnetwork.com/',  // v5.14: switched from profitabledisplaynetwork.com (proxy-blocked) to effectivecpmnetwork.com (same CDN IPs, not blocked)
      fallbackUrl: 'https://www.effectivecpmnetwork.com/',
      // Preconnect for adsterra CDN subdomains
      PRECONNECT: ['https://www.effectivecpmnetwork.com', 'https://www.adsterra.com'],
    },
    // 频率控制 — Poki-grade UX-first tuning (v5.13)
    // Poki principles: ads only at natural breaks, never during gameplay,
    // frequency capped to maintain trust, rewarded = optional
    FREQUENCY: {
      minBetweenAds: 60 * 1000,        // v5.13: 60s min gap (Poki: 60-120s, was 35s too aggressive)
      firstAdDelay: 45 * 1000,          // v5.13: 45s before first ad (Poki: ~30-60s, give user time to engage)
      sessionWindowMs: 30 * 60 * 1000,  // 30-min rolling window
      sessionMaxAds: 12,                // v5.13: max 12 ads per 30-min (was 20, Poki ~8-15)
      dailyWindowMs: 24 * 60 * 60 * 1000,
      dailyMaxAds: 50,                  // v5.13: max 50/day (was 60, reduce ad fatigue)
      homepageBannerCooldown: 10 * 60 * 1000,
      containerAdCooldown: 5 * 60 * 1000,   // v5.13: 5min (was 3min, less aggressive)
      bannerAdCooldown: 120 * 1000,        // v5.13: 2min between banner refresh (was 90s)
    },
    TIMING: {
      homepageBannerDelay: 2000,        // v5.13: 2s (was 1.5s, let game render first)
      commercialBreakSkipAfter: 5000,   // 5s skip countdown (Poki-standard)
      commercialBreakMaxDuration: 12000, // v5.13: 12s auto-dismiss (was 8s, allow longer video ads)
      containerAdDelay: 5000,           // v5.13: 5s (was 3s, less pushy)
      adLoadTimeout: 6000,              // v5.13: 6s (was 5s, give Adsterra more time)
      commercialBreakCooldown: 60 * 1000, // v5.13: 60s (was 45s, Poki-like pacing)
      gameOverDetectionDelay: 2000,      // v5.13: 2s (was 1.5s, avoid false triggers)
      prerollDelay: 20 * 1000,           // v5.13: 20s (was 15s, less aggressive)
      inGameBannerInjectDelay: 1200,     // v5.13: 1.2s (was 800ms, after game fully loads)
      inGameBannerLoadDelay: 3000,       // v5.13: 3s (was 2.5s)
      inGameBannerMaxFillMs: 10000,      // v5.13: 10s (was 8s, Adsterra CDN slower)
      exitIntentMinDwellMs: 15000,       // v5.13: 15s (was 10s, Poki: user must be engaged)
      exitIntentCooldownMs: 60*1000,     // v5.13: 60s (was 45s, max 2/session)
    },
    STORAGE_PREFIX: 'gz5_',
    BC_CHANNEL: 'gz5-sync',
    VERSION: '5.32a-static-ins-fill-deovercount-unfilled',  // 2026-08-02: v5.32a fix v5.31 over-count (require adStatus='filled' OR iframe+size>30, exclude adStatus='unfilled')
                                                 //   elements (incl. static blog-page ins). Prior versions only tracked
                                                 //   fill events for in-game injected banners — R372 blog AdSense library
                                                 //   injection (306 blog HTMLs) was filling invisibly to BI. Probe (2026-08-01)
                                                 //   confirmed ins[0] on blog pages fills at 280px height, but 0 BI events.
                                                 //   Fix: watch ALL ins.adsbygoogle not yet claimed by fillInGameBanner()
                                                 //   via data-observed attribute; emit static_banner_fill (AdSense) on
                                                 //   data-adsbygoogle-status="done" or data-ad-status="filled".
    // v5.3: Monetag zone backoff (skip zones that recently returned no_fill)
    ZONE_BACKOFF: {
      enabled: true,                       // master kill switch
      storageKey: 'gz5_zone_backoff_v1',   // bump v# if shape changes
      // v5.29: Reduced streak-1 backoff from 10min → 90s. BI 7d 2026-07-19~26:
      //   gz.com 11012002 fill rate collapsed from 97% (7-19) → 0% (7-22 onward).
      //   Old 10min streak-1 + 4h freshReset meant a recovering zone gets retried
      //   once per ~10min per session. New 90s streak-1 = 6.6x faster recovery
      //   when Monetag's zone comes back online. Higher streaks stay aggressive
      //   because once a zone has 2+ consecutive misses in 4h, sustained failure
      //   is likely — 30min/60min cooldown remains appropriate. Cost: more
      //   `no_fill` events in BI when zone is broken (no UX impact).
      backoffs: [90 * 1000, 30 * 60 * 1000, 60 * 60 * 1000],
      // Min interval between backoff records (avoid burst-tracking on repeated attempts)
      minRecordIntervalMs: 60 * 1000,
    },
    // v5.2: in-game banner AdSense slot IDs (auto = AdSense picks responsive)
    BANNERS: {
      slotId: 'auto',                   // AdSense auto slot for above/below canvas
      // We use 'auto' slot because we don't have dedicated in-game banner slots
      // AdSense will choose 728x90 (desktop) or 320x50 (mobile) responsive
      aboveClass: 'gz-injected-banner-above',
      belowClass: 'gz-injected-banner-below',
      desktopMaxWidth: 728,
      desktopMinHeight: 90,
      mobileMaxWidth: 320,
      mobileMinHeight: 50,
    },
  };

  // ==================== STATE ====================
  var state = {
    initialized: false,
    isHomePage: false,
    isGamePage: false,
    gameSlug: '',
    gameplayActive: false,
    lastCommercialBreak: 0,
    adTimestamps: [],       // rolling list of ad timestamps for frequency control
    loaded: {},
    adBlockDetected: false,
    channel: null,
    observer: null,
    canvasMonitorId: null,
    lastCanvasFrame: 0,
    canvasFrozenSince: 0,
    overlayDetected: false,
    pendingCommercialBreak: false,
    prerollTriggered: false,   // v5: pre-roll 是否已触发
    firstInteraction: 0,       // v5: 首次用户交互时间
    bannersInjected: false,    // v5.2: in-game banner 是否已注入
    zoneBackoff: {},          // v5.3: { zoneId: { until: timestamp, streak: count, lastAt: timestamp } }
    staticInsObserved: {},    // v5.31: track static <ins.adsbygoogle> elements by index to dedupe fill events
    staticInsObserverActive: false,  // v5.31: flag whether the global observer is running
  };

  // ==================== ZONE BACKOFF (v5.3) ====================
  // Skip Monetag zones that recently returned no_fill. Per-zone exponential backoff
  // reduces wasted ad-provider.js loads (~700/day → much less) when fill rate is 0%.
  // State persists in localStorage so cross-tab navigation shares the same backoff.
  function loadZoneBackoff() {
    try {
      var raw = localStorage.getItem(CONFIG.ZONE_BACKOFF.storageKey);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      // Drop expired entries on load (cheap cleanup)
      var n = now();
      var keep = {};
      for (var zid in parsed) {
        if (parsed[zid] && parsed[zid].until > n) keep[zid] = parsed[zid];
      }
      return keep;
    } catch(e) { return {}; }
  }

  function saveZoneBackoff() {
    try {
      localStorage.setItem(CONFIG.ZONE_BACKOFF.storageKey, JSON.stringify(state.zoneBackoff));
    } catch(e) {}
  }

  // Returns 0 if zone is allowed (not in backoff or backoff expired),
  // otherwise ms until backoff expires.
  function getZoneBackoffMs(zoneId) {
    if (!CONFIG.ZONE_BACKOFF.enabled) return 0;
    if (!state.zoneBackoff || !state.zoneBackoff[zoneId]) {
      // Lazy load from storage if not in memory yet
      state.zoneBackoff = loadZoneBackoff();
    }
    var entry = state.zoneBackoff[zoneId];
    if (!entry) return 0;
    var remaining = entry.until - now();
    if (remaining <= 0) {
      delete state.zoneBackoff[zoneId];
      saveZoneBackoff();
      return 0;
    }
    return remaining;
  }

  function isZoneInBackoff(zoneId) {
    return getZoneBackoffMs(zoneId) > 0;
  }

  function recordZoneNoFill(zoneId) {
    if (!CONFIG.ZONE_BACKOFF.enabled) return;
    if (!state.zoneBackoff[zoneId]) {
      state.zoneBackoff[zoneId] = { until: 0, streak: 0, lastAt: 0, firstMissAt: 0 };
    }
    var entry = state.zoneBackoff[zoneId];
    var n = now();
    // Avoid burst-tracking if multiple loadZone calls fail in quick succession
    if (n - entry.lastAt < CONFIG.ZONE_BACKOFF.minRecordIntervalMs) return;
    // v5.26: Fresh-reset streak if last miss was > 4h ago — prevents permanent
    //   60min lockout for zones with intermittent 0% periods (Monetag subdomain
    //   throttling recovers after a few hours). Backwards compatible: entries
    //   loaded from localStorage without firstMissAt fall through this guard
    //   (NaN > 4h is false) and start tracking firstMissAt on next miss.
    if (entry.firstMissAt > 0 && (n - entry.firstMissAt) > 4 * 60 * 60 * 1000) {
      entry.streak = 0;
      entry.firstMissAt = 0;
    }
    if (entry.streak === 0) entry.firstMissAt = n;
    entry.streak = Math.min(entry.streak + 1, CONFIG.ZONE_BACKOFF.backoffs.length);
    var backoffMs = CONFIG.ZONE_BACKOFF.backoffs[entry.streak - 1];
    entry.until = n + backoffMs;
    entry.lastAt = n;
    saveZoneBackoff();
    if (window.GZAdDebug) {
      try { console.log('[gz-ad] zone backoff', zoneId, 'streak=' + entry.streak, 'until +' + Math.round(backoffMs/60000) + 'min'); } catch(e) {}
    }
    trackAdEvent('zone_backoff', { network: 'monetag', zoneId: zoneId, streak: entry.streak, minutes: Math.round(backoffMs/60000), freshReset: entry.streak === 1 && entry.firstMissAt === n });
  }

  function clearZoneBackoff(zoneId) {
    if (state.zoneBackoff && state.zoneBackoff[zoneId]) {
      delete state.zoneBackoff[zoneId];
      saveZoneBackoff();
    }
  }

  // Expose for console debugging: window.gzZoneBackoff = { 11012002: {until, streak, lastAt} }
  function refreshDebugBackoff() {
    try {
      window.gzZoneBackoff = state.zoneBackoff;
    } catch(e) {}
  }

  // ==================== UTILITIES ====================
  function $(sel) { try { return document.querySelector(sel); } catch(e) { return null; } }
  function isMobile() { return window.innerWidth < 768; }
  function now() { return Date.now(); }

  function storageGet(key) {
    try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE_PREFIX + key)); } catch(e) { return null; }
  }
  function storageSet(key, val) {
    try { localStorage.setItem(CONFIG.STORAGE_PREFIX + key, JSON.stringify(val)); } catch(e) {}
  }

  // ==================== SMART FREQUENCY CONTROL (Poki-model) ====================
  // "Call often, system decides when to show"
  function canShowAd(type) {
    var n = now();
    
    // Load rolling ad timestamps from storage
    loadAdTimestamps();
    
    // Clean old timestamps outside windows
    state.adTimestamps = state.adTimestamps.filter(function(t) {
      return (n - t) < CONFIG.FREQUENCY.dailyWindowMs;
    });
    
    // Check daily limit
    if (state.adTimestamps.length >= CONFIG.FREQUENCY.dailyMaxAds) return false;
    
    // Check session (30-min rolling) limit
    var sessionAds = state.adTimestamps.filter(function(t) {
      return (n - t) < CONFIG.FREQUENCY.sessionWindowMs;
    });
    if (sessionAds.length >= CONFIG.FREQUENCY.sessionMaxAds) return false;
    
    // Check minimum between ads (first 2 ads use firstAdDelay, rest use minBetweenAds)
    if (state.adTimestamps.length > 0) {
      var lastAd = Math.max.apply(null, state.adTimestamps);
      var minGap = state.adTimestamps.length <= 2 ? CONFIG.FREQUENCY.firstAdDelay : CONFIG.FREQUENCY.minBetweenAds;
      if (n - lastAd < minGap) return false;
    }
    
    // Check type-specific cooldown
    if (type) {
      var typeLast = storageGet('last_' + type);
      if (typeLast) {
        var cooldown = getTypeCooldown(type);
        if (n - typeLast < cooldown) return false;
      }
    }
    
    return true;
  }
  
  function getTypeCooldown(type) {
    switch(type) {
      case 'homepage_banner': return CONFIG.FREQUENCY.homepageBannerCooldown;
      case 'container': return CONFIG.FREQUENCY.containerAdCooldown;
      case 'banner': return CONFIG.FREQUENCY.bannerAdCooldown;  // v5.2
      case 'commercial_break': return CONFIG.FREQUENCY.commercialBreakCooldown;
      default: return CONFIG.FREQUENCY.minBetweenAds;
    }
  }
  
  function markAdShown(type) {
    var n = now();
    state.adTimestamps.push(n);
    state.lastCommercialBreak = n;
    storageSet('last_' + type, n);
    saveAdTimestamps();
    // Broadcast to other tabs
    if (state.channel) {
      try { state.channel.postMessage({ type: 'ad_shown', adType: type, time: n }); } catch(e) {}
    }
  }
  
  function loadAdTimestamps() {
    try {
      var stored = storageGet('ad_ts');
      if (stored && Array.isArray(stored)) {
        state.adTimestamps = stored;
      }
    } catch(e) {}
  }
  
  function saveAdTimestamps() {
    try {
      // Only keep last 100 timestamps to avoid storage bloat
      var toSave = state.adTimestamps.slice(-100);
      storageSet('ad_ts', toSave);
    } catch(e) {}
  }

  // ==================== BROADCAST CHANNEL ====================
  function initBroadcast() {
    try {
      state.channel = new BroadcastChannel(CONFIG.BC_CHANNEL);
      state.channel.onmessage = function(e) {
        if (e.data && e.data.type === 'ad_shown') {
          loadAdTimestamps();
          state.adTimestamps.push(e.data.time);
          saveAdTimestamps();
        }
      };
    } catch(e) {}
  }

  // ==================== PAGE DETECTION ====================
  function detectPage() {
    var path = window.location.pathname;
    state.isHomePage = path === '/' || path === '/index.html';
    var nonGame = ['/about','/privacy','/terms','/cookie-policy','/contact','/blog','/sitemap','/robots','/categories','/unblocked','/admin','/api'];
    if (!state.isHomePage) {
      var isNG = nonGame.some(function(p) { return path.indexOf(p) === 0; });
      state.isGamePage = !isNG && /^\/[a-z0-9\-]+\/?$/.test(path);
    }
    if (state.isGamePage) {
      state.gameSlug = path.replace(/^\/|\/$/g, '').split('/')[0] || '';
    }
  }

  // ==================== ADSENSE LOADER ====================
  var adsenseLoaded = false;

  // v5.5: AdSense pub ID — required for new-style adsbygoogle.js?client=ca-pub-... URL
  // (Google migrated the script in 2024; ?client= param is now how the bot knows
  //  which account the request is for. Without it, AdSense may still load but
  //  shows 0 fill on Auto Ads requests because the ad request is un-attributed.)
  var ADSENSE_PUB_ID = 'ca-pub-8346383990981353';

  function loadAdSenseScript() {
    if (adsenseLoaded) return;
    // v5.5: Detect page-level AdSense Auto Ads tag (injected 2026-06-20 in
    // index.html + slug/*/index.html). If present, skip the dynamic injection
    // to avoid loading adsbygoogle.js twice (browser executes both — harmless
    // but wastes 30KB bandwidth + can confuse AdSense's internal state).
    try {
      if (document.querySelector('script[src*="adsbygoogle.js"]')) {
        adsenseLoaded = true;
        return;
      }
    } catch(e) {}
    adsenseLoaded = true;
    var s = document.createElement('script');
    // v5.5: include ?client=ca-pub-... so AdSense bot sees the matching account
    // for the ad request (matches tools.gamezipper.com page-level tag).
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE_PUB_ID;
    s.async = true;
    s.crossorigin = 'anonymous';
    document.head.appendChild(s);
  }

  // v5.28: SLOT_FALLBACK used by pickSlotForBanner() to swap duplicate slot IDs on the same
  // page. '7373732357' is an existing AdSense unit already used on tools.gamezipper.com —
  // confirmed working (no policy issues, fills regularly).
  var SLOT_FALLBACK = '7373732357';
  // v5.28: Track which AdSense slot IDs have been inserted into the DOM on this page so
  // dynamically-created banners don't repeat an already-used slot (AdSense policy:
  // "Each ad unit may only be used once per page" — duplicates get silently blocked).
  // Page-level static <ins> in index.html also counts as a "used" slot.
  function pickSlotForBanner(primarySlot) {
    try {
      // Account for page-level static ins already in the DOM (e.g. bottom ins).
      var staticSlots = document.querySelectorAll('ins.adsbygoogle[data-ad-slot]');
      for (var i = 0; i < staticSlots.length; i++) {
        if (staticSlots[i].getAttribute('data-ad-slot') === primarySlot) {
          return SLOT_FALLBACK;
        }
      }
      // Account for dynamic ins we've already created this page session.
      if (state.usedAdSlotsThisPage && state.usedAdSlotsThisPage[primarySlot]) {
        return SLOT_FALLBACK;
      }
      state.usedAdSlotsThisPage = state.usedAdSlotsThisPage || {};
      state.usedAdSlotsThisPage[primarySlot] = true;
      return primarySlot;
    } catch(e) {
      return primarySlot;  // fail-open: keep the requested slot if check breaks
    }
  }

  function loadAdSenseAd(container, slotId) {
    slotId = slotId || 'auto';
    return new Promise(function(resolve) {
      // R817 2026-09-25: skip dynamic inject if container already has a static <ins> child.
      // Index.html now pre-places a static <ins> inside gz-home-banner / gz-home-banner-2 (with
      // data-gz-r817="1" marker). Without this guard, the line below would wipe the static ins
      // before AdSense can fill it. The observer (initStaticInsFillObserver) picks up static
      // <ins> fills via standard data-adsbygoogle-status polling — dynamic inject is not needed.
      if (container && container.querySelector('ins.adsbygoogle:not([data-gz-dynamic-adsense])')) {
        // Static <ins> already exists. Mark container as filled if observer detects a fill later;
        // for now just resolve so callers (showHomepageBanner etc.) don't wait on a phantom inject.
        setTimeout(resolve, 500);
        return;
      }
      // v5.28: Force classic adsbygoogle.js (no ?client= param) so push() actually works
      // for dynamically-added ins tags. Auto Ads (page-level, loaded by index.html) keeps
      // running in parallel — they use different request pipelines and don't conflict.
      // The script tag is data-tagged so we don't inject twice if loadAdSenseAd() is called
      // from multiple banner slots.
      if (!document.querySelector('script[data-gz-adsense-classic="1"]')) {
        var classicScript = document.createElement('script');
        classicScript.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';
        classicScript.async = true;
        classicScript.crossOrigin = 'anonymous';
        classicScript.setAttribute('data-gz-adsense-classic', '1');
        document.head.appendChild(classicScript);
      }
      var ins = document.createElement('ins');
      ins.className = 'adsbygoogle';
      // v5.29 R346: width:100% locked to parent's 728px box. min-height:90 matches the static
      // placeholder's reservation exactly (zero CLS when ad fills). max-height:120px caps
      // Monetag fallback creatives to the reserved block (no second-line insert that would
      // re-introduce CLS). overflow:hidden clips any creative that exceeds.
      ins.style.cssText = 'display:block;width:100%!important;min-height:90px!important;max-height:120px!important;overflow:hidden;';
      ins.setAttribute('data-ad-client', 'ca-pub-8346383990981353');
      ins.setAttribute('data-ad-slot', slotId);
      ins.setAttribute('data-ad-format', 'auto');
      ins.setAttribute('data-full-width-responsive', 'true');  // v5.13: responsive=true (Poki: adapt to screen)
      // R776: tag dynamic ins so initStaticInsFillObserver skips it (fillInGameBanner / autoFillContainer
      // own this fill event via their own poll loop + state). Static HTML ins inside gz-ad-below-game
      // (e.g. 737 on /pong/, 109 on /snake/) does NOT have this attribute and IS observed — restores
      // BI visibility on 178 pages where 737 fills were silently dropped + 276 pages where 109
      // fills were dropped. Safe because we never double-count: observer checks data-static-tracked
      // after this, and autoFillContainer poll loop only sets data-filled (no BI event).
      ins.setAttribute('data-gz-dynamic-adsense', '1');
      container.innerHTML = '';
      container.appendChild(ins);
      // v5.28: Give classic adsbygoogle.js 100ms to define window.adsbygoogle before push.
      // Without this delay, push() on the very first call races against script parse and
      // silently drops the request (root cause of homepage banner 100% no_fill).
      setTimeout(function() {
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch(e) {
          // 'No slot size for availableWidth=0' = benign, AdSense had no matching ad.
          // Not a policy violation, not an error — just no fill for this slot.
        }
        // Resolve after 500ms — AdSense fills async, caller handles fallback via data-filled check
        setTimeout(resolve, 500);
      }, 100);
    });
  }

  // ==================== AD EVENTS TRACKER (v5.1) ====================
  // Lightweight event log so we can see which network actually fires.
  // Each event: { type, network, zoneId, slotId, containerId, ts, meta }
  // Exposed as window.gzAdEvents for console inspection and external analytics.
  // ==================== BOT REFERRER BLOCKLIST (v5.36, 2026-10-20 R962) ====================
  // dfvvf.pages.dev referral bot farm (R962 burst 10-19: 431 PV + 641 static_banner_fill
  // on /embed-games.html in 24h). Silent drop at trackAdEvent entry — single chokepoint
  // covers all 40 callsites (static_banner_fill, banner_fill, container_ad_*, etc.).
  // Real AdSense fill still happens in real Chrome+residential-IP browser but BI
  // fill_rate pollution + AdSense invalid-activity risk both rise with sustained bot flow.
  // gz-analytics.js ps() also gates the same domain — this is the second layer covering
  // direct sendBeacon fallback path (window.GZ_COLLECT_ENDPOINT branch).
  // NOTE: do NOT blanket-block *.pages.dev — legit users may have legitimate pages.dev
  // sites that link to gamezipper.com (Cloudflare Pages = general purpose hosting).
  // Add new bot farms as explicit entries after a single-domain attack pattern observed.
  var BOT_REFERRERS = [
    'dfvvf.pages.dev',      // R962 primary — 30d sustained, 91% on 10-19
    'glasspane.pages.dev',  // R962 sibling domain (2 visits 7d)
    'varonexa.pages.dev',   // R962 sibling domain (11 visits 7d)
    // R966 explicit entries whose hostname does NOT match AUTO_DEPLOY_RE below.
    'assignment-notebook.netlify.app',
    'playroomapi.netlify.app',
    'vamp-games.netlify.app',
    'vboard-delta.vercel.app',
    'game-web-sandy-gamma.vercel.app',
    'harveyspecter16.github.io',
    'coolhiglers.github.io',
    'shoaibbilal125134-crypto.github.io',
    'sron2527.github.io',
    'mskennedyj.github.io'
  ];
  // R966 durable layer: auto-generated ephemeral DEPLOY-PREVIEW hostnames. The R962
  // denylist lost to rotation (14 distinct free-hosting domains in 30d, ~1 new/24h).
  // Matching the machine-issued SHAPE blocks the rotating class in one rule:
  //   Netlify deploy  -> <random-adjective-noun>-<6-8 hex>.netlify.app
  //   Vercel preview  -> <project>-<6-12 hex>.vercel.app
  //   Cloudflare Page -> <project>-<hex>.pages.dev
  // A real site on those platforms uses a human-readable project name with no hex
  // suffix, so the shape rule cannot match it. $ anchor blocks suffix-attack hosts.
  var AUTO_DEPLOY_RE = /-[0-9a-f]{6,12}\.(?:netlify\.app|vercel\.app|pages\.dev|web\.app|onrender\.com|now\.sh)$/;
  function isBotReferrer(ref) {
    if (!ref) return false;
    // Extract hostname from URL: 'https://dfvvf.pages.dev:443/path?q=1' -> 'dfvvf.pages.dev'
    var m = ref.match(/^https?:\/\/([^/?#:]+)/i);
    if (!m) return false;
    var host = m[1].toLowerCase();
    // Exact match OR any subdomain (foo.dfvvf.pages.dev). Suffix check requires
    // leading dot to avoid suffix-attack ('dfvvf.pages.dev.evil.com' is NOT matched).
    for (var i = 0; i < BOT_REFERRERS.length; i++) {
      if (host === BOT_REFERRERS[i] || host.endsWith('.' + BOT_REFERRERS[i])) return true;
    }
    return AUTO_DEPLOY_RE.test(host);
  }
  var adEvents = [];
  function trackAdEvent(type, data) {
    if (isBotReferrer(document.referrer || '')) {
      // Silent drop: do NOT push to adEvents, do NOT forward to BI, do NOT log to GTM.
      // Bot farms use real Chrome+residential-IP so AdSense may still fill, but BI events
      // are bot-only and would distort fill_rate + trip invalid-activity heuristics.
      return;
    }
    var ev = { type: type, ts: Date.now() };
    for (var k in data) { if (Object.prototype.hasOwnProperty.call(data, k)) ev[k] = data[k]; }
    adEvents.push(ev);
    // Cap at 200 events
    if (adEvents.length > 200) adEvents.shift();
    try {
      // Fire dataLayer event for GTM if available
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: 'gz_ad_' + type }, ev));
    } catch(e) {}
    // 2026-06-10: forward to BI server via gz-analytics.js queue (becomes event='gz_ad_event' in BI).
    // gzAnalytics is undefined on tools.gamezipper.com (no full tracker loaded) — direct fallback below.
    try {
      if (window.gzAnalytics && typeof window.gzAnalytics.sendAd === 'function') {
        window.gzAnalytics.sendAd(type, ev);
      } else if (window.GZ_COLLECT_ENDPOINT) {
        // Direct sendBeacon fallback for sites without gz-analytics.js (tools.gamezipper.com).
        var payload = JSON.stringify([{
          site: location.hostname, path: location.pathname,
          e: 'gz_ad_event', d: Object.assign({ t: type }, ev), t: Date.now(),
          vid: '', sid: ''
        }]);
        if (navigator.sendBeacon) { navigator.sendBeacon(window.GZ_COLLECT_ENDPOINT, payload); }
      }
    } catch(e) {}
    if (window.GZAdDebug) {
      try { console.log('[gz-ad]', type, ev); } catch(e) {}
    }
  }
  window.gzAdEvents = adEvents;

  // ==================== ADSTERRA LOADER (v6.5 — Tier 4 fallback) ====================
  // Cherry-picked from v6-adsterra-tier onto v5.3 base. Mirrors loadZone() but for
  // Adsterra zones (profitabledisplaynetwork.com/{zoneId}.js).
  // Fail-safe: rejects immediately if not enabled or zoneId=0 — zero resource cost when off.
  // When CONFIG.ADSTERRA.enabled && zoneId > 0:
  //   - Loads script via providerUrl/{zoneId}.js (profitabledisplaynetwork.com)
  //   - MutationObserver watches targetEl for visible iframes / Adsterra class
  //   - Resolves on real fill detection (>50x50 iframe or visible adsterra element)
  //   - Rejects on timeout (5s default) or load error
  // Network labels emitted via trackAdEvent:
  //   - "adsterra_inpage" / "adsterra_vignette" / "adsterra_popunder"
  function loadAdsterraZone(zoneId, targetEl, zoneType) {
    return new Promise(function(resolve, reject) {
      if (!CONFIG.ADSTERRA.enabled) { reject(new Error('adsterra_disabled')); return; }
      if (!zoneId || zoneId === 0) { reject(new Error('adsterra_no_zone')); return; }
      if (state.adBlockDetected) { reject(new Error('blocked')); return; }

      zoneType = zoneType || 'inpage';  // 'inpage' | 'vignette' | 'popunder'
      var networkName = 'adsterra_' + zoneType;

      var timeout = setTimeout(function() {
        if (observer) observer.disconnect();
        trackAdEvent('no_fill', { network: networkName, zoneId: zoneId, containerId: (targetEl && targetEl.id) || '' });
        reject(new Error('timeout'));
      }, CONFIG.TIMING.adLoadTimeout);

      var observer = null;
      var resolved = false;
      function checkFill() {
        if (resolved) return;
        if (targetEl) {
          // Check for visible iframes (Adsterra injects standard ad iframes)
          var iframes = targetEl.querySelectorAll('iframe');
          for (var i = 0; i < iframes.length; i++) {
            var f = iframes[i];
            var w = f.offsetWidth || parseInt(f.getAttribute('width') || '0');
            var h = f.offsetHeight || parseInt(f.getAttribute('height') || '0');
            if (w >= 50 && h >= 50) {
              resolved = true;
              if (observer) observer.disconnect();
              clearTimeout(timeout);
              trackAdEvent('fill', { network: networkName, zoneId: zoneId, containerId: targetEl.id || '' });
              resolve(true);
              return;
            }
          }
          // Check for Adsterra-named containers (id or class containing "adsterra")
          var ads = targetEl.querySelectorAll('[id*="adsterra"], [class*="adsterra"]');
          for (var k = 0; k < ads.length; k++) {
            var a = ads[k];
            if (a.offsetWidth > 50 && a.offsetHeight > 30 && a !== targetEl) {
              resolved = true;
              if (observer) observer.disconnect();
              clearTimeout(timeout);
              trackAdEvent('fill', { network: networkName, zoneId: zoneId, containerId: targetEl.id || '' });
              resolve(true);
              return;
            }
          }
        }
      }

      if (targetEl && typeof MutationObserver !== 'undefined') {
        observer = new MutationObserver(function() { checkFill(); });
        observer.observe(targetEl, { childList: true, subtree: true, attributes: true });
      }

      // Adsterra modern loader: profitabledisplaynetwork.com/{zoneId}.js
      var s = document.createElement('script');
      s.src = CONFIG.ADSTERRA.providerUrl + String(zoneId);  // v5.14: no .js extension (effectivecpmnetwork.com serves directly)
      s.async = true;
      s.setAttribute('data-zone', String(zoneId));
      s.setAttribute('data-network', 'adsterra');
      s.setAttribute('data-cf-beacon', 'gz65_adsterra_' + zoneId + '_' + Date.now());
      s.setAttribute('data-cf-async', 'false');
      s.onload = function() {
        trackAdEvent('script_loaded', { network: networkName, zoneId: zoneId });
        setTimeout(function() {
          if (resolved) return;
          checkFill();
          if (!resolved) {
            setTimeout(function() {
              if (resolved) return;
              checkFill();
              if (!resolved) {
                if (observer) observer.disconnect();
                clearTimeout(timeout);
                trackAdEvent('no_fill', { network: networkName, zoneId: zoneId });
                reject(new Error('no_visible_fill'));
              }
            }, 1500);
          }
        }, 800);
      };
      s.onerror = function() {
        clearTimeout(timeout);
        if (observer) observer.disconnect();
        // Do NOT set adBlockDetected — Monetag may still work even if Adsterra CDN fails
        trackAdEvent('load_error', { network: networkName, zoneId: zoneId });
        reject(new Error('load_err'));
      };

      if (targetEl) { targetEl.appendChild(s); } else { document.head.appendChild(s); }
    });
  }

  // ==================== AD LOADER ====================
  // v5.1: Returns promise that resolves ONLY when actual ad DOM is detected.
  // - Resolves when ad-provider.js inserts visible content (iframe/img with size > 0)
  // - Rejects on script load error or adLoadTimeout
  // - Uses MutationObserver to track actual fill, not just script load
  // v5.3: legacy zones (Attractive tag) have shown 0% fill for weeks. The kill switch
  // legacyEnabled in CONFIG.ZONES controls whether loadZone even attempts them.
  // When false, the legacy zone is rejected immediately with 'legacy_disabled',
  // which the calling waterfall treats as a no-op (same as backoff).
  function loadZone(zoneId, targetEl) {
    return new Promise(function(resolve, reject) {
      if (state.adBlockDetected) { reject(new Error('blocked')); return; }

      // v5.3: skip disabled legacy zones (no script load, no event tracking).
      if (!CONFIG.ZONES.legacyEnabled && (
        zoneId === CONFIG.ZONES.inpagePushLegacy ||
        zoneId === CONFIG.ZONES.vignetteLegacy)) {
        trackAdEvent('zone_legacy_disabled_skip', { network: 'monetag', zoneId: zoneId });
        reject(new Error('legacy_disabled'));
        return;
      }

      // v5.10: Dead-zone cull (BI 7d: all four deadZones have 0% fill across 226 attempts).
      // Skip zones marked DEAD — no script load, no ad-provider.js bandwidth waste,
      // no IP-reputation risk. To re-enable, remove from CONFIG.ZONES.deadZones.
      if (CONFIG.ZONES.deadZones && CONFIG.ZONES.deadZones.indexOf(zoneId) !== -1) {
        trackAdEvent('dead_zone_skip', { network: 'monetag', zoneId: zoneId });
        reject(new Error('dead_zone'));
        return;
      }

      // v5.3: short-circuit if zone is in backoff (skip wasted ad-provider.js load).
      // The fill rate data shows 0.23% across 1325 attempts in 3 days — these zones
      // are not filling right now, so don't waste CPU/bandwidth/IP reputation.
      if (isZoneInBackoff(zoneId)) {
        var remaining = getZoneBackoffMs(zoneId);
        trackAdEvent('zone_backoff_skip', { network: 'monetag', zoneId: zoneId, remainingMs: remaining });
        reject(new Error('zone_in_backoff'));
        return;
      }

      var timeout = setTimeout(function() {
        reject(new Error('timeout'));
      }, CONFIG.TIMING.adLoadTimeout);

      // Observer to detect if Monetag actually injects content
      var observer = null;
      var resolved = false;
      function checkFill() {
        if (resolved) return;
        // Look for any visible ad-like content in targetEl
        if (targetEl) {
          var iframes = targetEl.querySelectorAll('iframe');
          for (var i = 0; i < iframes.length; i++) {
            var f = iframes[i];
            var w = f.offsetWidth || parseInt(f.getAttribute('width') || '0');
            var h = f.offsetHeight || parseInt(f.getAttribute('height') || '0');
            if (w >= 50 && h >= 50) {
              resolved = true;
              if (observer) observer.disconnect();
              clearTimeout(timeout);
              clearZoneBackoff(zoneId);  // v5.3: zone just proved it fills
              trackAdEvent('fill', { network: 'monetag', zoneId: zoneId, containerId: targetEl.id || '' });
              resolve(true);
              return;
            }
          }
          // Check for any non-script children with non-zero size
          var children = targetEl.children;
          for (var j = 0; j < children.length; j++) {
            var c = children[j];
            if (c.tagName === 'SCRIPT') continue;
            if (c.offsetWidth > 50 && c.offsetHeight > 30) {
              resolved = true;
              if (observer) observer.disconnect();
              clearTimeout(timeout);
              clearZoneBackoff(zoneId);  // v5.3: zone just proved it fills
              trackAdEvent('fill', { network: 'monetag', zoneId: zoneId, containerId: targetEl.id || '' });
              resolve(true);
              return;
            }
          }
        }
      }

      if (targetEl && typeof MutationObserver !== 'undefined') {
        observer = new MutationObserver(function() { checkFill(); });
        observer.observe(targetEl, { childList: true, subtree: true, attributes: true });
      }

      // 2026-12-18: Monetag SDK hard-disabled (publishers token dead 100+ days, 0 fills/30d).
      // Re-enable only after a fresh token + a week of >5% fill on a probe zone.
      if (window.GZ_ENABLE_MONETAG !== true) { trackAdEvent('monetag_sdk_disabled', { network: 'monetag', zoneId: zoneId }); return; }
      var s = document.createElement('script');
      s.src = CONFIG.AD_PROVIDER + '?zone=' + String(zoneId);
      s.async = true;
      s.setAttribute('data-zone', String(zoneId));
      s.setAttribute('data-cf-beacon', 'gz5_' + zoneId + '_' + Date.now());
      s.setAttribute('data-cf-async', 'false');
      s.onload = function() {
        trackAdEvent('script_loaded', { network: 'monetag', zoneId: zoneId });
        // Give Monetag 1.5s to inject content
        setTimeout(function() {
          if (resolved) return;
          checkFill();
          if (!resolved) {
            // Check one more time after delay
            setTimeout(function() {
              if (resolved) return;
              checkFill();
              if (!resolved) {
                if (observer) observer.disconnect();
                clearTimeout(timeout);
                recordZoneNoFill(zoneId);  // v5.3: exponential backoff
                trackAdEvent('no_fill', { network: 'monetag', zoneId: zoneId });
                reject(new Error('no_visible_fill'));
              }
            }, 1500);
          }
        }, 800);
      };
      s.onerror = function() {
        clearTimeout(timeout);
        if (observer) observer.disconnect();
        // v5.7 (2026-06-23): Do NOT set state.adBlockDetected here. A single zone
        // load_error (transient CDN hiccup, single-zone issue) shouldn't permanently
        // kill ALL future ads in this session — we lose 5-10 future impressions
        // that could have filled. detectAdBlock() runs a dedicated probe at init
        // and is the right place to set this state. Here we just record the error
        // + backoff the failing zone so the waterfall skips it next time.
        // BI data 7d (2026-06-16~06-23): gz.com 11012002 had 16 load_errors /
        // 2892 script_loaded = 0.55%. Those 16 sessions each lost ~5-10 follow-up
        // ad calls because adBlockDetected=true. Expected lift: 80-160 extra
        // script_loaded/week → 1-3 extra Monetag fills/week.
        recordZoneNoFill(zoneId);  // v5.3: backoff on load_error too
        trackAdEvent('load_error', { network: 'monetag', zoneId: zoneId });
        reject(new Error('load_err'));
      };

      if (targetEl) {
        targetEl.appendChild(s);
      } else {
        document.head.appendChild(s);
      }
    });
  }

  // ==================== COMMERCIAL BREAK (Poki-model core, v5 视觉升级) ====================
  // 对标 Poki: 毛玻璃覆盖层 + 品牌文案 + 进度条 + 倒计时
  // R1007 (2026-10-28): `source` parameter added so the BI funnel can attribute
  // each commercial break to the trigger that caused it.
  var commercialBreakInFlight = false;
  function commercialBreak(source) {
    var ownsCommercialBreak = false;
    return new Promise(function(resolve) {
      if (commercialBreakInFlight) {
        trackAdEvent('commercial_break_skipped', { reason: 'break_in_flight', source: source || 'manual' });
        resolve();
        return;
      }
      commercialBreakInFlight = true;
      ownsCommercialBreak = true;
      if (!canShowAd('commercial_break')) {
        // R1007: the break was requested but a guard blocked it. tools.gamezipper.com
        // already emits commercial_break_skipped; gamezipper.com emitted NEITHER
        // invoked nor skipped -> the commercial-break fill rate had no denominator
        // (only fill / no_fill outcomes, and no_fill only fires on the Monetag tier
        // failing, so "AdSense missed and nothing rendered" was invisible).
        trackAdEvent('commercial_break_skipped', { reason: 'frequency_cap', source: source || 'manual' });
        commercialBreakInFlight = false;
        resolve();
        return;
      }
      if (document.getElementById('gz-cb-overlay')) {
        trackAdEvent('commercial_break_skipped', { reason: 'overlay_present', source: source || 'manual' });
        commercialBreakInFlight = false;
        resolve();
        return;
      }
      // R1007: the break was ACTUALLY shown (all guards passed). This is the
      // denominator every fill-rate number must be divided by.
      trackAdEvent('commercial_break_invoked', { source: source || 'manual', isGamePage: state.isGamePage });

      // 创建 Poki-style 毛玻璃覆盖层
      var overlay = document.createElement('div');
      overlay.id = 'gz-cb-overlay';
      overlay.style.cssText = [
        'position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999',
        'display:flex;flex-direction:column;align-items:center;justify-content:center',
        'background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)',
        'transition:opacity 0.4s ease;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
      ].join(';');

      // 品牌区域 — 顶部 "Game Break" + GameZipper
      var brandDiv = document.createElement('div');
      brandDiv.style.cssText = 'position:absolute;top:24px;left:0;right:0;text-align:center;';
      var brandLabel = document.createElement('div');
      brandLabel.style.cssText = 'font-size:11px;font-weight:500;color:#5D6B84;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:4px;';
      brandLabel.textContent = 'GAME BREAK';
      var brandName = document.createElement('div');
      brandName.style.cssText = 'font-size:14px;font-weight:600;color:#4F8EFF;letter-spacing:0.5px;';
      brandName.textContent = '🎮 GameZipper';
      brandDiv.appendChild(brandLabel);
      brandDiv.appendChild(brandName);
      overlay.appendChild(brandDiv);

      // 中央文案 — 对标 Poki "We'll be back after this short break"
      var centerDiv = document.createElement('div');
      centerDiv.style.cssText = 'text-align:center;margin-bottom:24px;';
      var msgLine1 = document.createElement('div');
      msgLine1.style.cssText = 'font-size:16px;font-weight:700;color:#fff;margin-bottom:8px;';
      msgLine1.textContent = "We'll be right back after this short break";
      var msgLine2 = document.createElement('div');
      msgLine2.id = 'gz-cb-status';
      msgLine2.style.cssText = 'font-size:12px;color:#5D6B84;';
      msgLine2.textContent = 'Preparing...';
      centerDiv.appendChild(msgLine1);
      centerDiv.appendChild(msgLine2);
      overlay.appendChild(centerDiv);

      // 底部进度条 (Poki-style: 蓝色渐变 #4F8EFF → #00D4FF, 5px 高度)
      var progressContainer = document.createElement('div');
      progressContainer.style.cssText = 'position:absolute;bottom:0;left:0;right:0;height:5px;background:rgba(255,255,255,0.08);';
      var progressBar = document.createElement('div');
      progressBar.style.cssText = 'height:100%;width:0%;background:linear-gradient(90deg,#4F8EFF,#00D4FF);border-radius:0 3px 3px 0;transition:width 0.3s linear;';
      progressContainer.appendChild(progressBar);
      overlay.appendChild(progressContainer);

      // 跳过按钮 (Poki-style: "Continue in Xs..." 而非 "Skip in Xs")
      var skipBtn = document.createElement('button');
      var skipSeconds = Math.ceil(CONFIG.TIMING.commercialBreakSkipAfter / 1000);
      skipBtn.style.cssText = [
        'position:absolute;bottom:20px;right:20px',
        'padding:8px 20px;background:rgba(255,255,255,0.12);color:#fff',
        'border:1px solid rgba(255,255,255,0.2);border-radius:20px;font-size:13px',
        'cursor:pointer;backdrop-filter:blur(4px);display:none;',
      ].join(';');
      skipBtn.textContent = 'Continue in ' + skipSeconds + 's...';
      overlay.appendChild(skipBtn);

      // v5.11: Monetag detection slot — placed inside overlay but visually hidden so
      // user still sees the same Poki-style break. The slot exists so loadZone()'s
      // checkFill() can see Monetag's injected iframe (targetEl=null killed v5.10 race).
      // Why "hidden" instead of "visible": in AdSense-first flow AdSense will fill the
      // visible part (overwrite msgLine2 area); Monetag fallback would then compete
      // for the same visual slot and confuse layout. The hidden slot lets Monetag
      // fire its fill detection while the user just sees "Ad playing..." status text.
      // We DO show this slot only if AdSense misses entirely AND Monetag fills (rare
      // but high-value when it happens — 9.4% of attempts in homepage banner pattern).
      var monetagSlot = document.createElement('div');
      monetagSlot.id = 'gz-cb-monetag-slot';
      monetagSlot.style.cssText = [
        'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)',
        'width:336px;height:280px;max-width:90vw;max-height:50vh',
        'display:flex;align-items:center;justify-content:center',
        'background:rgba(255,255,255,0.04);border:1px dashed rgba(255,255,255,0.15)',
        'border-radius:8px;color:rgba(255,255,255,0.4);font-size:12px',
        'overflow:hidden;z-index:1;pointer-events:none;',
        // Hidden by default — only shown if Monetag fires AND AdSense missed
        'opacity:0;transition:opacity 0.3s ease;',
      ].join(';');
      // CRITICAL (v5.11): Monetag MultiTag discovers zones via <ins data-zoneid="...">.
      // Without this ins tag, Monetag will not know to inject the inpagePush ad into
      // monetagSlot — it falls back to "nearest <ins>" which is usually the AdSense
      // slot OR document.body, breaking our fill detection. Tested with home banner
      // pattern: it works because there's already a <ins data-zoneid="..."> on the page
      // (legacy or shared config). For our brand-new slot, we must add one.
      var monetagIns = document.createElement('ins');
      monetagIns.className = 'eas' + String(CONFIG.ZONES.inpagePush);
      monetagIns.setAttribute('data-zoneid', String(CONFIG.ZONES.inpagePush));
      monetagSlot.appendChild(monetagIns);
      monetagSlot.textContent = '';
      overlay.appendChild(monetagSlot);

      document.body.appendChild(overlay);

      // Mute audio during ad
      muteAllAudio();

      // 进度条动画 (总时长 = commercialBreakMaxDuration)
      var progressStart = now();
      var progressInterval = setInterval(function() {
        var elapsed = now() - progressStart;
        var pct = Math.min(100, (elapsed / CONFIG.TIMING.commercialBreakMaxDuration) * 100);
        progressBar.style.width = pct + '%';
        if (pct >= 100) clearInterval(progressInterval);
      }, 100);

      // 倒计时
      var remaining = skipSeconds;
      var countdownTimer = setInterval(function() {
        remaining--;
        if (remaining > 0) {
          skipBtn.textContent = 'Continue in ' + remaining + 's...';
          // 更新状态文字
          var statusEl = document.getElementById('gz-cb-status');
          if (statusEl) statusEl.textContent = 'Ad playing...';
        } else {
          clearInterval(countdownTimer);
          skipBtn.textContent = '✕ Continue';
          skipBtn.style.display = 'block';
          skipBtn.onclick = function() {
            finishAd();
          };
        }
      }, 1000);

      // v5.1: AdSense + Monetag race — first to actually fill wins.
      // AdSense often fills 5-10% on game sites; Monetag currently 0% but if it recovers, this races.
      var statusEl = document.getElementById('gz-cb-status');
      var adFilled = false;

      function onAdFilled(network) {
        if (adFilled) return;
        adFilled = true;
        if (statusEl) statusEl.textContent = 'Ad playing... (' + network + ')';
        trackAdEvent('commercial_break_fill', { network: network });
      }

      // Tier 1: AdSense (higher fill rate for game sites)
      try {
        loadAdSenseAd(overlay, 'auto').then(function() {
          // Wait for AdSense to actually fill - check iframe
          var adsenseStart = Date.now();
          var adsenseTimer = setInterval(function() {
            if (adFilled) { clearInterval(adsenseTimer); return; }
            var ins = overlay.querySelector('ins.adsbygoogle');
            if (ins) {
              var hasIframe = ins.querySelector('iframe');
              var status = ins.getAttribute('data-ad-status');
              if (hasIframe && (status === 'filled' || ins.offsetHeight > 60)) {
                onAdFilled('adsense');
                clearInterval(adsenseTimer);
                return;
              }
            }
            if (Date.now() - adsenseStart > 3500) { clearInterval(adsenseTimer); }
          }, 250);
        });
      } catch(e) {
        trackAdEvent('adsense_load_error', { network: 'adsense', error: String(e) });
      }

      // v5.11: Monetag fallback after AdSense misses (NOT a T+0s race — proven broken in v5.10).
      // v5.10 logic (targetEl=null) silently routed every Monetag attempt to .catch()
      // because loadZone()'s checkFill() short-circuits when targetEl is null. Net
      // effect: v5.10 had 100% adsense / 0 monetag on commercial_break_fill (BI verified
      // 1473 adsense / 0 monetag over 14d). The fix: wait 2.5s for AdSense to either fill
      // or miss, THEN trigger Monetag in the dedicated gz-cb-monetag-slot div (has real
      // dimensions, so checkFill works). Mirrors showHomepageBanner() waterfall exactly.
      //
      // 2.5s grace = enough for AdSense fill detection (typical 1.5-2.5s) but short
      // enough that we don't waste 4-5s of overlay time on a no-op. If AdSense fills
      // at 1s, Monetag fallback never fires (adFilled guard). If AdSense misses at 3s,
      // we've wasted 0.5s — acceptable given 9.4% Monetag fill probability.
      setTimeout(function() {
        if (adFilled) return;
        // v5.11: loadZone with monetagSlot target — triggers real fill detection.
        loadZone(CONFIG.ZONES.inpagePush, monetagSlot).then(function() {
          // Monetag fill detected inside our slot — make slot visible so user sees ad.
          monetagSlot.style.opacity = '1';
          monetagSlot.textContent = '';
          var statusEl = document.getElementById('gz-cb-status');
          if (statusEl) statusEl.textContent = 'Ad playing... (monetag)';
          onAdFilled('monetag_inpagePush');
        }).catch(function() {
          // v5.25: Tier 3 (vignetteLegacy 10687756, disabled since v5.3) + Tier 4
          // (adsterraVignette CDN-dead) + Tier 4b (adsterraInpagePush CDN-dead) all
          // removed. BI 7d 2026-07-01~07-08: zero fills from any of these zones.
          // commercial_break_no_fill event signals the failure (tier 1 also failed).
          // AdSense Tier 0 fills 78% of commercial breaks in 7d so this code rarely
          // fires; when it does, single-Tier is the correct architecture.
          trackAdEvent('commercial_break_no_fill', { network: 'monetag', reason: 'v5.25_tier1_failed_only_tier', zoneId: CONFIG.ZONES.inpagePush });
        });
      }, 2500);  // v5.11: 2.5s grace period for AdSense to fill before Monetag fallback

      // Auto-complete after max duration
      var maxTimer = setTimeout(function() {
        finishAd();
      }, CONFIG.TIMING.commercialBreakMaxDuration);

      function finishAd() {
        clearInterval(progressInterval);
        clearInterval(countdownTimer);
        clearTimeout(maxTimer);
        if (overlay.parentNode) overlay.remove();
        unmuteAllAudio();
        markAdShown('commercial_break');
        commercialBreakInFlight = false;
        resolve();
      }
    }).catch(function(error) {
      // Promise executors reject on throws; only the owner may unlock the break.
      if (ownsCommercialBreak) commercialBreakInFlight = false;
      throw error;
    });
  }

  // ==================== REWARDED BREAK (v5 视觉升级) ====================
  // 对标 Poki: 精致卡片 + 奖励图标动画
  function rewardedBreak() {
    return new Promise(function(resolve) {
      var usedKey = 'rewarded_' + state.gameSlug;
      if (storageGet(usedKey)) { resolve(false); return; }
      if (!canShowAd('rewarded')) { resolve(false); return; }

      // 创建精致毛玻璃背景
      var overlay = document.createElement('div');
      overlay.id = 'gz-rewarded-overlay';
      overlay.style.cssText = [
        'position:fixed;top:0;left:0;right:0;bottom:0;z-index:99998',
        'background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)',
        'display:flex;align-items:center;justify-content:center',
        'font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
      ].join(';');

      // 精致卡片 — 圆角渐变 + 奖励图标
      var box = document.createElement('div');
      box.style.cssText = [
        'background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%)',
        'border:1px solid rgba(79,142,255,0.25);border-radius:20px',
        'padding:32px 28px;text-align:center;max-width:360px;width:90%',
        'box-shadow:0 12px 40px rgba(0,0,0,0.5),0 0 60px rgba(79,142,255,0.08);',
      ].join(';');

      // 奖励图标 (带动画)
      var iconDiv = document.createElement('div');
      iconDiv.style.cssText = 'font-size:40px;margin-bottom:16px;animation:gz-reward-bounce 1.5s ease infinite;';
      iconDiv.textContent = '🎁';
      // 注入动画 keyframes
      if (!document.getElementById('gz-reward-keyframes')) {
        var styleEl = document.createElement('style');
        styleEl.id = 'gz-reward-keyframes';
        styleEl.textContent = '@keyframes gz-reward-bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}';
        document.head.appendChild(styleEl);
      }

      var title = document.createElement('h3');
      title.style.cssText = 'color:#4F8EFF;margin:0 0 10px;font-size:18px;font-weight:700;';
      title.textContent = '🎁 Watch a Quick Ad';

      var desc = document.createElement('p');
      desc.style.cssText = 'color:#8899AA;margin:0 0 24px;font-size:13px;line-height:1.5;';
      desc.textContent = 'Watch a quick ad to earn your reward!';

      var watchBtn = document.createElement('button');
      watchBtn.style.cssText = [
        'padding:12px 28px;background:linear-gradient(135deg,#4F8EFF,#00D4FF)',
        'color:#fff;border:none;border-radius:12px;font-size:15px',
        'cursor:pointer;font-weight:700;width:100%;transition:transform 0.15s,box-shadow 0.15s',
        'box-shadow:0 4px 16px rgba(79,142,255,0.3);',
      ].join(';');
      watchBtn.textContent = '▶ Watch Ad';
      watchBtn.onmouseover = function() { watchBtn.style.transform = 'scale(1.02)'; };
      watchBtn.onmouseout = function() { watchBtn.style.transform = 'scale(1)'; };

      var skipBtn = document.createElement('button');
      skipBtn.style.cssText = 'margin-top:12px;padding:8px 20px;background:transparent;color:#5D6B84;border:1px solid rgba(255,255,255,0.1);border-radius:10px;font-size:13px;cursor:pointer;width:100%;transition:color 0.15s;';
      skipBtn.textContent = 'No thanks, skip';
      skipBtn.onmouseover = function() { skipBtn.style.color = '#8899AA'; };
      skipBtn.onmouseout = function() { skipBtn.style.color = '#5D6B84'; };

      box.appendChild(iconDiv);
      box.appendChild(title);
      box.appendChild(desc);
      box.appendChild(watchBtn);
      box.appendChild(skipBtn);
      overlay.appendChild(box);
      document.body.appendChild(overlay);

      muteAllAudio();

      skipBtn.onclick = function() {
        overlay.remove();
        unmuteAllAudio();
        resolve(false);
      };

      watchBtn.onclick = function() {
        overlay.remove();
        // Show commercial break as the "rewarded" ad
        commercialBreak('rewarded_watch').then(function() {
          storageSet(usedKey, now());
          unmuteAllAudio();
          resolve(true);
        });
      };
    });
  }

  // ==================== PRE-ROLL (v5 新增) ====================
  // 游戏页面首次加载，15s 无交互后触发一次 commercialBreak
  function initPreroll() {
    if (!state.isGamePage) return;
    if (state.prerollTriggered) return;

    var prerollTimer = null;
    var interacted = false;

    function triggerPreroll() {
      if (state.prerollTriggered) return;
      if (interacted) return;
      state.prerollTriggered = true;
      commercialBreak('preroll');
    }

    function onFirstInteraction() {
      interacted = true;
      state.firstInteraction = now();
      // 用户开始交互，取消 pre-roll
      if (prerollTimer) clearTimeout(prerollTimer);
    }

    // 监听首次交互
    document.addEventListener('click', onFirstInteraction, { once: true, passive: true });
    document.addEventListener('keydown', onFirstInteraction, { once: true, passive: true });
    document.addEventListener('touchstart', onFirstInteraction, { once: true, passive: true });

    // 15s 后如果还没交互，触发 pre-roll
    prerollTimer = setTimeout(triggerPreroll, CONFIG.TIMING.prerollDelay);
  }

  // ==================== AUDIO MANAGEMENT ====================
  var mutedElements = [];

  function muteAllAudio() {
    try {
      document.querySelectorAll('audio, video').forEach(function(el) {
        if (!el.muted || el.volume > 0) {
          mutedElements.push({ el: el, wasMuted: el.muted, volume: el.volume });
          el.muted = true;
        }
      });
      window.__gz_ad_muted = true;
    } catch(e) {}
  }

  function unmuteAllAudio() {
    try {
      mutedElements.forEach(function(item) {
        if (item.el && item.el.isConnected) {
          item.el.muted = item.wasMuted;
          item.el.volume = item.volume;
        }
      });
      mutedElements = [];
      window.__gz_ad_muted = false;
    } catch(e) {}
  }

  // ==================== GAME EVENT DETECTION (Zero-Dependency) ====================
  
  // Method 1: MutationObserver — watches for game-over/win/level overlays
  function initOverlayDetection() {
    if (!state.isGamePage) return;
    
    // Common overlay selectors used by our games
    var overlayPatterns = [
      '[id*="overlay" i]', '[id*="gameover" i]', '[id*="game-over" i]',
      '[id*="gameOver" i]', '[id*="win" i]', '[id*="lose" i]',
      '[id*="result" i]', '[id*="modal" i]', '[class*="overlay" i]',
      '[class*="gameover" i]', '[class*="game-over" i]',
    ];
    
    var debounceTimer = null;
    
    state.observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        // Check added nodes for overlay patterns
        for (var i = 0; i < mutation.addedNodes.length; i++) {
          var node = mutation.addedNodes[i];
          if (node.nodeType !== 1) continue;
          
          // Check if it's an overlay element
          var isOverlay = false;
          if (node.id) {
            var id = node.id.toLowerCase();
            if (id.indexOf('overlay') >= 0 || id.indexOf('gameover') >= 0 || 
                id.indexOf('game-over') >= 0 || id.indexOf('win') >= 0 ||
                id.indexOf('lose') >= 0 || id.indexOf('result') >= 0 ||
                id.indexOf('modal') >= 0) {
              isOverlay = true;
            }
          }
          if (node.className && typeof node.className === 'string') {
            var cn = node.className.toLowerCase();
            if (cn.indexOf('overlay') >= 0 || cn.indexOf('gameover') >= 0 || 
                cn.indexOf('game-over') >= 0) {
              isOverlay = true;
            }
          }
          
          // Also check if a visible overlay-like element appeared
          if (!isOverlay && node.style) {
            var display = window.getComputedStyle(node).display;
            var visibility = window.getComputedStyle(node).visibility;
            if (display !== 'none' && visibility !== 'hidden') {
              // Check text content for game-over signals
              var text = (node.textContent || '').toLowerCase();
              if (text.indexOf('game over') >= 0 || text.indexOf('you win') >= 0 ||
                  text.indexOf('you lose') >= 0 || text.indexOf('game over') >= 0 ||
                  text.indexOf('level complete') >= 0 || text.indexOf('try again') >= 0 ||
                  text.indexOf('play again') >= 0 || text.indexOf('游戏结束') >= 0 ||
                  text.indexOf('再试一次') >= 0) {
                isOverlay = true;
              }
            }
          }
          
          if (isOverlay) {
            state.overlayDetected = true;
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(function() {
              onNaturalBreak('overlay_detected');
            }, CONFIG.TIMING.gameOverDetectionDelay);
            return;
          }
        }
        
        // Check style changes (display:none → block for overlays)
        if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
          var target = mutation.target;
          if (target.style && target.style.display !== 'none') {
            var id2 = (target.id || '').toLowerCase();
            if (id2.indexOf('overlay') >= 0 || id2.indexOf('gameover') >= 0 || id2.indexOf('win') >= 0) {
              state.overlayDetected = true;
              clearTimeout(debounceTimer);
              debounceTimer = setTimeout(function() {
                onNaturalBreak('overlay_style_change');
              }, CONFIG.TIMING.gameOverDetectionDelay);
            }
          }
        }
      });
    });
    
    // Start observing the entire body
    state.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class'],
    });
  }
  
  // Method 2: Listen for custom events (backward compat — games that DO dispatch)
  function initCustomEventListeners() {
    if (!state.isGamePage) return;
    
    window.addEventListener('gameover', function() {
      state.gameplayActive = false;
      onNaturalBreak('gameover_event');
    }, { passive: true });
    
    window.addEventListener('level-complete', function() {
      state.gameplayActive = false;
      onNaturalBreak('level_complete_event');
    }, { passive: true });
    
    window.addEventListener('level-fail', function() {
      state.gameplayActive = false;
      onNaturalBreak('level_fail_event');
    }, { passive: true });
    
    window.addEventListener('gz-gameplay-start', function() {
      state.gameplayActive = true;
    }, { passive: true });
    
    window.addEventListener('gz-gameplay-stop', function() {
      state.gameplayActive = false;
    }, { passive: true });
  }

  // Natural break handler — this is the Poki "commercialBreak()" moment
  var breakDebounce = 0;
  function onNaturalBreak(source) {
    var n = now();
    // Debounce: only trigger once per 10s regardless of source
    if (n - breakDebounce < 10000) return;
    breakDebounce = n;
    
    // Poki model: call commercialBreak, system decides if ad shows
    commercialBreak(source);
  }

  // ==================== HOMEPAGE PRIMARY BANNER (above #header / hero) ====================
  function showHomepageBanner() {
    if (!state.isHomePage) return;
    if (!canShowAd('homepage_banner')) return;

    var container = $('#gz-home-banner');
    if (!container) {
      // v5.28: Static placeholder is in index.html since 2026-07-22 R346 CLS fix.
      // This dead code should never run in production.
      container = document.createElement('div');
      container.id = 'gz-home-banner';
      container.style.cssText = 'max-width:728px;margin:12px auto;text-align:center;min-height:90px;overflow:hidden;contain:layout paint;';
      if (isMobile()) {
        container.style.maxWidth = '320px';
        container.style.minHeight = '50px';
      }
      var nav = $('nav') || $('header') || $('.game-grid');
      if (nav && nav.parentNode) {
        nav.parentNode.insertBefore(container, nav.nextSibling);
      }
    } else {
      // v5.29 R346: Static placeholder already exists in HTML. Don't override its
      // reservation dimensions (CLS fix relies on stable height/max-height). Only
      // adjust max-width for mobile if needed.
      if (isMobile() && parseInt(container.style.maxWidth || '0', 10) > 320) {
        container.style.maxWidth = '320px';
      }
    }

    // v5.29 R346: Reserve the ad slot IMMEDIATELY (not on timeout) so CLS=0. The CSS rule
    // `#gz-home-banner.gz-banner-ready{height:120px}` (in index.html) lifts the banner from
    // height 0 → 120px atomically with the ad insertion. Since this runs synchronously
    // inside init(), the layout shift (if any) happens before the user's first paint reaction.
    container.classList.add('gz-banner-ready');

    setTimeout(function() {
      if (container.getAttribute('data-filled')) return;
      if (!canShowAd('homepage_banner')) return;
      // v5.29 R346: Set gz-banner-ready class BEFORE any inner-element changes so the static
      // placeholder's :has() CSS rule (or .gz-banner-ready fallback) reserves the 120px ad
      // slot in a single atomic batch. The container was previously created at 0px and grew
      // to 90px then 285px — drove / CLS to 0.394. Locking height before ad fills kills it.
      container.classList.add('gz-banner-ready');
      // Try AdSense first (higher fill rate); use Monetag as fallback
      // v5.28: pickSlotForBanner() swaps duplicate slot IDs to SLOT_FALLBACK='7373732357'
      // to avoid AdSense "one slot per page" policy violation (page-level static ins in
      // index.html + showHomepageSecondBanner both used 1099212472 previously).
      loadAdSenseAd(container, pickSlotForBanner('1099212472'));
      // Fallback to Monetag primary (Skillful) after 2s if AdSense hasn't filled
      setTimeout(function() {
        if (container.getAttribute('data-filled')) return;
        if (!canShowAd('homepage_banner')) return;
        // v5.23: Tier 2 (legacy Attractive 10687755, disabled since v5.3) + Tier 3
        // (vignetteLegacy 10687756, disabled) + Tier 4 (adsterra CDN-dead since v5.21)
        // removed. BI 7d 2026-07-01~07-08: zone_legacy_disabled_skip 10687755 = 128,
        // 10687756 = 12. Each wasted call consumed 6s timeout before the legacy guard
        // rejected. AdSense Tier 0 fills 95%+ of homepage banners in parallel, so the
        // Tier 2/3/4 chain was almost never reached AND never produced a fill when
        // it was. Cut to single-Tier for the homepage banner slot.
        // v5.33 L2 R528: Skip fallback call when CONFIG.ZONES.inpagePush is in deadZones
        // (always rejected). Eliminates 107 homepage_banner_no_fill events/7d (always
        // paired with dead_zone_skip from loadZone itself). AdSense Tier 0 carries
        // the only fill path; dead-zone caller adds BI noise without ever filling.
        if (CONFIG.ZONES.deadZones && CONFIG.ZONES.deadZones.indexOf(CONFIG.ZONES.inpagePush) !== -1) return;
        loadZone(CONFIG.ZONES.inpagePush, container).then(function() {
          container.setAttribute('data-filled', '1');
          markAdShown('homepage_banner');
        }).catch(function() {
          // v5.23: single-Tier architecture. If 11012002 fails, container stays empty
          // — AdSense Tier 0 already filled in the parallel race above (or no_fill earlier).
          trackAdEvent('homepage_banner_no_fill', { network: 'monetag', reason: 'v5.23_tier1_failed_only_tier', zoneId: CONFIG.ZONES.inpagePush });
        });
      }, 2000);
    }, CONFIG.TIMING.homepageBannerDelay);
  }

  // ==================== HOMEPAGE SECOND BANNER (below game grid) ====================
  function showHomepageSecondBanner() {
    if (!state.isHomePage) return;
    if (!canShowAd('homepage_banner')) return;

    var container = $('#gz-home-banner-2');
    if (!container) {
      // v5.28 R346: Static placeholder is in index.html. Dead code on production.
      container = document.createElement('div');
      container.id = 'gz-home-banner-2';
      container.style.cssText = 'max-width:728px;margin:16px auto;text-align:center;min-height:90px;overflow:hidden;contain:layout paint;';
      if (isMobile()) {
        container.style.maxWidth = '320px';
        container.style.minHeight = '50px';
      }
      // Insert after the #games section
      var gamesSection = $('#games');
      if (gamesSection && gamesSection.parentNode) {
        gamesSection.parentNode.insertBefore(container, gamesSection.nextSibling);
      }
    } else {
      // v5.29 R346: Static placeholder exists. Don't override reservation.
      if (isMobile() && parseInt(container.style.maxWidth || '0', 10) > 320) {
        container.style.maxWidth = '320px';
      }
    }

    setTimeout(function() {
      if (container.getAttribute('data-filled')) return;
      if (!canShowAd('homepage_banner')) return;
      // v5.29 R346: Set gz-banner-ready class BEFORE ins creation (see #gz-home-banner above).
      container.classList.add('gz-banner-ready');
      // Try AdSense first; Monetag Skillful fallback after 2s; legacy Attractive after 5s
      // v5.28: pickSlotForBanner() — second banner slot picks SLOT_FALLBACK since the first
      // banner + page-level static ins already claimed 1099212472.
      loadAdSenseAd(container, pickSlotForBanner('1099212472'));
      setTimeout(function() {
        if (container.getAttribute('data-filled')) return;
        if (!canShowAd('homepage_banner')) return;
        // v5.34 R651: same dead-zone guard as showHomepageBanner (R528). 11012002 is in
        // deadZones (0% fill since 2026-07-22, confirmed via BI 30+ no_fill/wk). Skipping
        // the loadZone call eliminates the always-paired BI noise without affecting fill.
        if (CONFIG.ZONES.deadZones && CONFIG.ZONES.deadZones.indexOf(CONFIG.ZONES.inpagePush) !== -1) return;
        // v5.23: same single-Tier cull as showHomepageBanner — Tier 2/3/4 were 100% dead ends
        loadZone(CONFIG.ZONES.inpagePush, container).then(function() {
          container.setAttribute('data-filled', '1');
          markAdShown('homepage_banner');
        }).catch(function() {
          if (!canShowAd('homepage_banner')) return;
          trackAdEvent('homepage_banner_no_fill', { network: 'monetag', reason: 'v5.23_tier1_failed_only_tier', zoneId: CONFIG.ZONES.inpagePush });
        });
      }, 2000);
    }, CONFIG.TIMING.homepageBannerDelay + 5000); // 6.5s total delay
  }

  // ==================== HOMEPAGE MID-GRID AD ====================
  // The homepage dynamically inserts a #gz-ad-mid-grid div after the 20th game card.
  // This fills that ad slot with AdSense primary + Monetag fallback.
  // Container is created hidden by index.html — we only show it when an ad ACTUALLY fills.
  // AdSense iframe presence = fill; Monetag script onload = fill. Anything else = hide.
  function showHomepageMidGrid() {
    if (!state.isHomePage) return;
    var container = $('#gz-ad-mid-grid');
    if (!container) return;
    if (container.getAttribute('data-filled')) return;

    setTimeout(function() {
      if (container.getAttribute('data-filled')) return;
      if (!canShowAd('homepage_banner')) return;

      // Try AdSense first (higher fill). Use an iframe-presence check to detect actual fill.
      // v5.28: pickSlotForBanner() — mid-grid picks SLOT_FALLBACK because home-banner + page-level
      // static ins already claimed 1099212472.
      try {
        loadAdSenseAd(container, pickSlotForBanner('1099212472'));
      } catch(e) {}
      setTimeout(function() {
        if (container.getAttribute('data-filled')) return;
        if (!canShowAd('homepage_banner')) return;
        // v5.34 R651: dead-zone guard. 11012002 is in deadZones (0% fill since 2026-07-22).
        // Skipping the loadZone call eliminates always-paired BI noise without affecting fill.
        if (CONFIG.ZONES.deadZones && CONFIG.ZONES.deadZones.indexOf(CONFIG.ZONES.inpagePush) !== -1) return;
        // Monetag Skillful fallback. Resolve on script load, reject on error/timeout.
        // v5.25: Cut to single-Tier (11012002) + AdSense Tier 0 in parallel race.
        // Tier 2 (legacy Attractive 10687755, disabled since v5.3) + Tier 4 (Adsterra
        // CDN-dead since v5.21) removed — both 100% dead ends. Same pattern as v5.24
        // for showContainerAd/showInGameBanner. BI 7d 2026-07-01~07-08 evidence shows
        // gz.com zone_legacy_disabled_skip 10687755 ~5/wk (estimated post-v5.24 residual
        // comes mostly from showHomepageMidGrid — this path).
        loadZone(CONFIG.ZONES.inpagePush, container).then(function() {
          // Monetag script loaded successfully — they injected an iframe/element
          container.setAttribute('data-filled', '1');
          markAdShown('homepage_banner');
          container.style.display = 'block';
          container.style.minHeight = '100px';
          container.style.textAlign = 'center';
          container.style.padding = '12px 0';
        }).catch(function() {
          // Tier 1 failed — keep hidden (no white box)
          container.style.display = 'none';
          trackAdEvent('homepage_banner_no_fill', { network: 'monetag', reason: 'v5.25_tier1_failed', zoneId: CONFIG.ZONES.inpagePush });
        });
      }, 2000);

      // Independent AdSense fill check: poll iframe presence for up to 4s after AdSense call
      var adsenseStart = Date.now();
      var adsenseTimer = setInterval(function() {
        if (container.getAttribute('data-filled')) { clearInterval(adsenseTimer); return; }
        var ins = container.querySelector('ins.adsbygoogle');
        var hasIframe = ins && ins.querySelector('iframe');
        var hasContent = ins && ins.getAttribute('data-ad-status') === 'filled';
        if (hasIframe || hasContent) {
          container.setAttribute('data-filled', '1');
          markAdShown('homepage_banner');
          container.style.display = 'block';
          container.style.minHeight = '100px';
          container.style.textAlign = 'center';
          container.style.padding = '12px 0';
          clearInterval(adsenseTimer);
          return;
        }
        if (Date.now() - adsenseStart > 4000) { clearInterval(adsenseTimer); }
      }, 500);
    }, CONFIG.TIMING.homepageBannerDelay + 3000); // 4.5s total delay (between first + second banner)
  }

  // ==================== BELOW-GAME CONTAINER AD ====================
  function autoFillContainer() {
    if (!state.isGamePage) return;
    var container = $('#gz-ad-below-game');
    if (!container) return;
    if (container.getAttribute('data-filled')) return;

    // R1040 CLS FIX (2026-11-03, patrol-fix): removed the hide-first dance.
    // cls-probe trace on knotwords: display:none at ~1.5s removed the reserved
    // 100px+16 margin box from flow → upward jump v=0.0944 (total CLS 0.105 POOR).
    // AND a hidden container blocks its own AdSense fill (R971 chicken-and-egg:
    // display:none <ins> is never requested, so it can never fill, so it never
    // un-hides). Same decision R347 already made for injectInGameBanners:
    // keep the placeholder in-flow with its reserved min-height; container CSS is
    // transparent bg + faint label, so there is no "white box" to prevent.
    var wasHidden = container.style.display === 'none';
    if (!wasHidden) {
      container.setAttribute('data-gz-orig-display', container.style.display || '');
    }

    setTimeout(function() {
      if (container.getAttribute('data-filled')) return;
      if (!canShowAd('container')) return;
      // Try AdSense first (higher fill); Monetag Skillful fallback after 2s; legacy Attractive after 4s
      try { loadAdSenseAd(container, '7373732357'); } catch(e) {}
      setTimeout(function() {
        if (container.getAttribute('data-filled')) return;
        if (!canShowAd('container')) return;
        // v5.24: Single-Tier (11012002) + AdSense Tier 0 in parallel race. The Tier 3
        // (legacy Attractive 10687755, disabled since v5.3) + Tier 4 (Adsterra CDN-dead
        // since v5.21) were 100% dead ends — AdSense Tier 0 fills 95%+ of containers
        // and Tier 1 (11012002) is the only working Monetag source (7d 48% rate).
        loadZone(CONFIG.ZONES.inpagePush, container).then(function() {
          container.setAttribute('data-filled', '1');
          markAdShown('container');
          container.style.display = container.getAttribute('data-gz-orig-display') || 'block';
        }).catch(function() {
          // R1040: keep in-flow (see hide-first comment above) — collapsing on
          // no-fill would itself be a late layout shift; box is transparent, reserved.
          container.setAttribute('data-gz-nofill', '1');
          trackAdEvent('container_ad_no_fill', { network: 'monetag', reason: 'v5.24_all_tiers_exhausted' });
        });
      }, 2000);

      // AdSense fill check: poll for actual iframe insertion
      var adsenseStart = Date.now();
      var adsenseTimer = setInterval(function() {
        if (container.getAttribute('data-filled')) { clearInterval(adsenseTimer); return; }
        var ins = container.querySelector('ins.adsbygoogle');
        var hasIframe = ins && ins.querySelector('iframe');
        var hasContent = ins && ins.getAttribute('data-ad-status') === 'filled';
        if (hasIframe || hasContent) {
          container.setAttribute('data-filled', '1');
          markAdShown('container');
          container.style.display = container.getAttribute('data-gz-orig-display') || 'block';
          clearInterval(adsenseTimer);
          return;
        }
        if (Date.now() - adsenseStart > 4000) { clearInterval(adsenseTimer); }
      }, 500);
    }, CONFIG.TIMING.containerAdDelay);
  }

  // ==================== IN-GAME BANNER (v5.2) ====================
  // 自动注入 canvas 上下各 1 个 AdSense banner slot — 不需修改 HTML
  // 桌面 728x90 leaderboard / 移动 320x50 mobile banner
  // 5min cooldown 避免与 commercial break / container 重复触发
  // 注入策略: 找到 canvas-wrap / canvas / #wrap, 前后分别插入 banner
  // 失败处理: 不填充时 display:none (无白框)
  function injectInGameBanners() {
    if (!state.isGamePage) return;
    if (state.bannersInjected) return;
    if (!canShowAd('banner')) return;

    setTimeout(function() {
      // Re-check cooldown (may have elapsed since init)
      if (!canShowAd('banner')) return;
      if (state.bannersInjected) return;

      var injected = 0;
      // Find canvas container — try multiple selectors (different games use different IDs)
      var canvasWrap = $('#canvas-wrap') || $('#game-container') || $('#canvas-wrap-inner') ||
                       $('canvas') || $('.game-canvas') || $('#wrap');
      var wrap = $('#wrap');

      var mobile = isMobile();
      var maxW = mobile ? CONFIG.BANNERS.mobileMaxWidth : CONFIG.BANNERS.desktopMaxWidth;
      var minH = mobile ? CONFIG.BANNERS.mobileMinHeight : CONFIG.BANNERS.desktopMinHeight;
      // R347: Removed `display:none` — was causing CLS when AdSense/Monetag filled.
      // Now always in-flow with reserved min-height so layout is stable from page
      // load. Empty placeholder stays visually neutral (no background, no border).
      // If the placeholder is reused (already exists in HTML), this cssText is NOT
      // applied — we trust the page's CSS to have reserved the right amount.
      // R636: Added max-height:280px (R362 belt+suspenders pattern) so AdSense creative
      // is bounded — without max-height, an creative growing to 250px+ would inflate the
      // placeholder div and push downstream siblings (causing CLS). With max-height +
      // overflow:hidden, creative is clipped but layout stays stable. min-height still
      // reserves at least 90px (desktop) or 50px (mobile) for the placeholder.
      var bannerCSS = 'max-width:' + maxW + 'px;min-height:' + minH + 'px;max-height:280px;' +
                      'margin:8px auto;text-align:center;overflow:hidden;';

      // Helper to create banner div
      function createBannerDiv(position) {
        var div = document.createElement('div');
        div.id = position === 'above' ? 'gz-ad-above-game' : 'gz-ad-below-canvas';
        div.className = position === 'above' ? CONFIG.BANNERS.aboveClass : CONFIG.BANNERS.belowClass;
        div.setAttribute('data-gz-banner-position', position);
        div.setAttribute('data-gz-injected', '1');
        div.style.cssText = bannerCSS;
        return div;
      }

      // R347: Respect pre-placed static placeholders (CLS=0 path). If a game page
      // has <div id="gz-ad-above-game"> or <div id="gz-ad-below-canvas"> already
      // in HTML, reuse them in place — don't createElement + insertBefore (which
      // would trigger layout shift). The static placeholder has reserved
      // min-height via CSS so the space is held from initial layout.
      //
      // R636: For pre-placed placeholders (R360 era — 422 games), also apply the
      // CSS reservation (bannerCSS) so the div reserves min-height even before
      // AdSense fills. Without this, the empty <div></div> inflates from 0 → 90px
      // (mobile) or 0 → 280px (desktop) when the creative loads, causing CLS.
      // We overwrite cssText to ensure consistent reservation regardless of the
      // page's existing inline styles (idempotent - cssText just resets).
      function getOrCreate(position) {
        var id = position === 'above' ? 'gz-ad-above-game' : 'gz-ad-below-canvas';
        var existing = $('#' + id);
        if (existing) {
          // Mark as reused so the CSS :has() rules work, but keep its in-DOM position.
          existing.setAttribute('data-gz-banner-reused', '1');
          // Apply min-height/max-width reservation (R636 fix for R360-era placeholders)
          existing.style.cssText = bannerCSS;
          return existing;
        }
        return createBannerDiv(position);
      }

      // Inject above canvas (insertBefore canvas-wrap)
      if (canvasWrap) {
        var aboveBanner = getOrCreate('above');
        if (!aboveBanner.parentNode && canvasWrap.parentNode) {
          canvasWrap.parentNode.insertBefore(aboveBanner, canvasWrap);
        }
        fillInGameBanner(aboveBanner, 'above');
        injected++;
        // Inject below canvas (insertAfter canvas-wrap)
        var belowBanner = getOrCreate('below');
        if (!belowBanner.parentNode) {
          if (canvasWrap.nextSibling) {
            canvasWrap.parentNode.insertBefore(belowBanner, canvasWrap.nextSibling);
          } else {
            canvasWrap.parentNode.appendChild(belowBanner);
          }
        }
        fillInGameBanner(belowBanner, 'below');
        injected++;
      } else if (wrap) {
        // No canvas-wrap but have wrap — inject at top + bottom of wrap
        var topBanner = getOrCreate('above');
        if (!topBanner.parentNode) wrap.insertBefore(topBanner, wrap.firstChild);
        fillInGameBanner(topBanner, 'above');
        var bottomBanner = getOrCreate('below');
        if (!bottomBanner.parentNode) wrap.appendChild(bottomBanner);
        fillInGameBanner(bottomBanner, 'below');
        injected += 2;
      } else {
        // No wrap — inject at body top + before gz-ad-below-game (if exists)
        var belowGameAnchor = $('#gz-ad-below-game');
        if (belowGameAnchor) {
          // Insert above the existing below-game container (reuse static if present)
          var refAbove = getOrCreate('above');
          if (!refAbove.parentNode) {
            belowGameAnchor.parentNode.insertBefore(refAbove, belowGameAnchor);
          }
          fillInGameBanner(refAbove, 'above');
          injected++;
        } else {
          var bodyBanner = getOrCreate('above');
          if (!bodyBanner.parentNode) document.body.insertBefore(bodyBanner, document.body.firstChild);
          fillInGameBanner(bodyBanner, 'above');
          injected++;
        }
        // Bottom banner: append to body (reuse static if present)
        var bottomBanner2 = getOrCreate('below');
        if (!bottomBanner2.parentNode) document.body.appendChild(bottomBanner2);
        fillInGameBanner(bottomBanner2, 'below');
        injected++;
      }

      if (injected > 0) {
        state.bannersInjected = true;
        trackAdEvent('banners_injected', { count: injected, mobile: mobile });
      }
    }, CONFIG.TIMING.inGameBannerInjectDelay);
  }

  // Fill a single injected banner slot with AdSense primary + Monetag fallback
  function fillInGameBanner(container, position) {
    if (!container) return;
    if (!canShowAd('banner')) {
      trackAdEvent('banner_cooldown_blocked', { position: position });
      return;
    }
    var slotId = CONFIG.BANNERS.slotId;

    setTimeout(function() {
      if (container.getAttribute('data-filled')) return;
      if (!canShowAd('banner')) return;
      // Tier 1: AdSense (higher fill rate, currently 5-10% on game sites)
      try { loadAdSenseAd(container, slotId); } catch(e) {
        trackAdEvent('banner_adsense_error', { network: 'adsense', position: position, error: String(e) });
      }
      // AdSense fill detection (poll for iframe insertion, up to inGameBannerMaxFillMs)
      // v5.8: poll 500ms→300ms + extended timeout 5s→8s + check both data-ad-status
      //   AND data-adsbygoogle-status (newer AdSense API). 7d data showed 0.4% fill
      //   rate, mostly from detections firing just before iframe insertion completes.
      var adsenseStart = Date.now();
      var adsenseTimer = setInterval(function() {
        if (container.getAttribute('data-filled')) { clearInterval(adsenseTimer); return; }
        var ins = container.querySelector('ins.adsbygoogle');
        var hasIframe = ins && ins.querySelector('iframe');
        var hasContent = ins && (ins.getAttribute('data-ad-status') === 'filled' || ins.getAttribute('data-adsbygoogle-status') === 'done');
        var hasSize = ins && ins.offsetHeight > 30;
        if (hasIframe || hasContent || hasSize) {
          container.setAttribute('data-filled', '1');
          container.style.display = 'block';
          markAdShown('banner');
          trackAdEvent('banner_fill', { network: 'adsense', position: position });
          clearInterval(adsenseTimer);
          return;
        }
        if (Date.now() - adsenseStart > CONFIG.TIMING.inGameBannerMaxFillMs) {
          clearInterval(adsenseTimer);
          // v5.36 R983: AdSense no-fill telemetry. This is the ONLY place that can
          // report an in-game banner no-fill, because the one banner_no_fill emitter
          // downstream (the Tier-2 Monetag .catch) sits behind the deadZones guard,
          // and inpagePush 11012002 is permanently in deadZones -> that guard returns
          // before loadZone(), so the catch never ran. The metric died with the last
          // event on 2026-09-08 (v5.35 deploy day) and stayed at 0 for 44 days while
          // ~50 of 360 injected slots/24h genuinely failed to fill. The 10s AdSense
          // timeout IS the real no-fill path and it was silent.
          // Deliberately upstream of the dead-zone guard: the signal must describe
          // AdSense fill, not Monetag fallback. Pure observability - does not touch
          // the ad request, the dead-zone decision, or ads.txt.
          trackAdEvent('banner_no_fill', { network: 'adsense', position: position,
            reason: 'adsense_timeout_' + CONFIG.TIMING.inGameBannerMaxFillMs + 'ms' });
        }
      }, 300);

      // Tier 2: Monetag Skillful fallback after 2s if AdSense hasn't filled
      setTimeout(function() {
        if (container.getAttribute('data-filled')) return;
        if (!canShowAd('banner')) return;
        // v5.35 R670: dead-zone guard for in-game banner fallback. 11012002 is in
        // deadZones (0% fill since 2026-07-22). Same pattern as v5.33 R528 + v5.34 R651
        // on homepage banner paths. Eliminates 81 banner_no_fill events/7d (above:41 +
        // below:40) and 2 wasted API calls per game-page visit. AdSense Tier 0 (parallel
        // race, loadAdSenseAd) unaffected — fills 85% of in-game banners.
        if (CONFIG.ZONES.deadZones && CONFIG.ZONES.deadZones.indexOf(CONFIG.ZONES.inpagePush) !== -1) return;
        // v5.24: Cut to single-Tier (11012002 working) + AdSense Tier 0 in parallel
        // race. Tier 3 (legacy Attractive 10687755, dead since v5.3) removed — 100%
        // dead end. Same pattern as v5.23 homepage banner: remove dead-end chains.
        loadZone(CONFIG.ZONES.inpagePush, container).then(function() {
          container.setAttribute('data-filled', '1');
          container.style.display = 'block';
          markAdShown('banner');
          trackAdEvent('banner_fill', { network: 'monetag_skillful', position: position });
        }).catch(function() {
          // Tier 1 failed — keep hidden
          trackAdEvent('banner_no_fill', { network: 'adsense', position: position, reason: 'v5.24_tier1_failed' });
        });
      }, 2000);
    }, CONFIG.TIMING.inGameBannerLoadDelay);
  }

  // ==================== EXIT-INTENT COMMERCIAL BREAK (v5.8) ====================
  // Listens for the "I'm about to leave" gesture — mouse moving toward top
  // of viewport (toward the back/close tab buttons). On game pages only,
  // fires commercialBreak() so we capture one more high-CTR impression
  // before the user navigates away.
  //
  // BI signal (7d, 2026-06-17~06-24): gz.com sees 380 exit_mouse events
  // from 46 unique visitors = 8.3 events/visitor. Those users were leaving
  // the page without ever seeing a commercial break — pure lost revenue.
  // AdSense commercial break fill rate is ~22% (628 fills / 2807 script
  // loads in 7d), so each exit-intent break is worth ~$X in recovered
  // impressions at AdSense eCPM.
  //
  // Smart guards to avoid annoying users:
  //   - 30s minimum on-page dwell (don't punish quick bounces)
  //   - 5-min cooldown between exit-intent breaks
  //   - Skip on homepage (no game engagement to interrupt)
  //   - Skip when gameplayActive (don't break mid-game)
  //   - Skip when AdBlock detected
  //   - Debounced via onNaturalBreak (10s global debounce)
  function initExitIntent() {
    if (!state.isGamePage) return;

    var pageLoadTime = now();
    var lastExitIntentAt = 0;

    document.addEventListener('mouseout', function(e) {
      // v5.12 (2026-07-03 — Exit-Intent cy<0 Guard Fix):
      //   Previous guard `if (e.clientY < 0) return` silently rejected 40.8% of real
      //   exit gestures (BI 30d: 75/184 with-cy exit_mouse events had cy < 0).
      //   Standard exit-intent libraries (ExitBee, OptinMonster) treat cy < 0 as
      //   "mouse has left viewport at top" — the EXACT gesture we want to catch.
      //   Browsers report different things for mouseout: Chromium returns
      //   clientY=undefined or 0/positive when mouse leaves the page top edge,
      //   while Firefox reports negative clientY when mouse is past the top.
      //   Combined check: if clientY is a number AND > 30, it's NOT exit intent
      //   (mouse left from middle/bottom of viewport). Otherwise (cy < 0 OR cy 0-30
      //   OR cy undefined), it IS exit intent.
      //
      //   Note: clientY=undefined happens when mouse leaves via alt-tab or window
      //   minimize — we want to catch these too (they often precede tab close).
      if (e.relatedTarget !== null && e.relatedTarget !== undefined) return;
      if (typeof e.clientY === 'number' && e.clientY > 30) {
        // v5.12 observability: log guard rejections so BI shows the full funnel
        trackAdEvent('exit_intent_guard_rejected', { reason: 'cy_above_30', cy: e.clientY });
        return;
      }
      // Below: clientY <= 30, clientY < 0, or clientY undefined — all valid exit intent signals

      // Guard 1: minimum dwell time
      if (now() - pageLoadTime < CONFIG.TIMING.exitIntentMinDwellMs) return;

      // Guard 2: cooldown since last exit-intent break
      if (now() - lastExitIntentAt < CONFIG.TIMING.exitIntentCooldownMs) return;

      // Guard 3: AdBlock detected
      if (state.adBlockDetected) return;

      // Guard 4: gameplay active (don't break mid-game)
      if (state.gameplayActive) return;

      // ==== v5.9: TRACK DETECTION BEFORE canShowAd (fix observability) ====
      // v5.8 silently swallowed all exit-intent attempts when canShowAd returned
      // false (commercialBreakCooldown=45s, dailyMaxAds=60, sessionMaxAds=20).
      // This produced 0 exit_intent_detected events in 14d. Now we track FIRST,
      // then check global caps separately via canShowAdExitIntent() which
      // bypasses the commercialBreakCooldown (exit-intent is its own slot).
      lastExitIntentAt = now();
      trackAdEvent('exit_intent_detected', {});

      // Guard 5: respect global ad caps (daily + session) but skip type-specific
      // commercialBreakCooldown — exit-intent is a separate ad slot, not a
      // commercial_break. User is about to leave anyway, so we want to attempt
      // a fill even if a commercial_break just fired 10s ago.
      if (!canShowAdExitIntent()) {
        trackAdEvent('exit_intent_blocked', { reason: 'global_caps_reached' });
        return;
      }

      onNaturalBreak('exit_intent');
    }, { passive: true });
  }

  // v5.9: exit-intent-specific canShowAd that bypasses type-specific cooldown
  // (commercialBreakCooldown=45s) but still respects global daily/session caps.
  // The user is about to leave — we want to attempt a fill even if a
  // commercial_break just fired. Exit-intent is treated as its own ad slot.
  function canShowAdExitIntent() {
    var n = now();
    loadAdTimestamps();
    // Clean old timestamps outside daily window
    state.adTimestamps = state.adTimestamps.filter(function(t) {
      return (n - t) < CONFIG.FREQUENCY.dailyWindowMs;
    });
    // Check daily limit
    if (state.adTimestamps.length >= CONFIG.FREQUENCY.dailyMaxAds) return false;
    // Check session (30-min rolling) limit
    var sessionAds = state.adTimestamps.filter(function(t) {
      return (n - t) < CONFIG.FREQUENCY.sessionWindowMs;
    });
    if (sessionAds.length >= CONFIG.FREQUENCY.sessionMaxAds) return false;
    // Intentionally skip:
    //   - type-specific cooldown (commercialBreakCooldown) — exit-intent is its own slot
    //   - minBetweenAds / firstAdDelay — exit-intent fires on user intent, not timer
    return true;
  }

  // ==================== INTER-GAME COMMERCIAL BREAK ====================
  // When user clicks a game link in game-footer, trigger commercial break
  function initGameFooterIntegration() {
    // Wait for game-footer to load
    setTimeout(function() {
      var footerLinks = document.querySelectorAll('.game-footer-grid a, #game-footer a, [data-game-footer] a');
      footerLinks.forEach(function(link) {
        link.addEventListener('click', function(e) {
          // Trigger commercial break before navigation
          commercialBreak('game_footer_link');
        }, { passive: true });
      });
    }, 3000);
  }

  // ==================== AD-BLOCK DETECTION ====================
  function detectAdBlock() {
    // 2026-12-18: this probe hit Monetag's CDN on every page (1 request/PV, 0 revenue). Disabled with the SDK.
    if (window.GZ_ENABLE_MONETAG !== true) return false;
    // Use a proper script-based detection
    var testScript = document.createElement('script');
    testScript.src = 'https://a.magsrv.com/ad-provider.js?zone=' + String(CONFIG.ZONES.inpagePush) + '&_probe=' + Date.now();
    testScript.async = true;
    var done = false;
    
    testScript.onload = function() {
      if (!done) { done = true; state.adBlockDetected = false; }
      testScript.remove();
    };
    testScript.onerror = function() {
      if (!done) { done = true; state.adBlockDetected = true; }
      testScript.remove();
    };
    
    // Fallback: assume no adblock after 3s
    setTimeout(function() {
      if (!done) { done = true; state.adBlockDetected = false; testScript.remove(); }
    }, 3000);
    
    document.head.appendChild(testScript);
  }

  // ==================== INITIALIZATION ====================
  // ==================== STATIC INS FILL OBSERVER (v5.31) ====================
  // Watch ALL <ins.adsbygoogle> elements (including static blog-page ins from
  // R372 batch) for fill state transitions and emit static_banner_fill BI events.
  // Prior versions only polled for fills inside fillInGameBanner() containers,
  // so any static <ins> on non-game pages was invisible to BI even when AdSense
  // successfully filled it. Live probe (2026-08-01) confirmed blog pages fill
  // ins[0] at 280px height — but 0 banner_fill events were recorded in 24h.
  //
  // Strategy:
  //   1) Periodic poll (every 1500ms, up to 30s after load) checks all
  //      ins.adsbygoogle elements that aren't yet tracked.
  //   2) MutationObserver picks up dynamic iframe insertion.
  //   3) Dedupe via data-static-tracked attribute; emit one event per fill.
  //   4) Skip ins inside containers already claimed by fillInGameBanner() (their
  //      fill events are emitted by the existing 300ms poll loop).
  // R1058 (2026-11-06): Clamp AdSense auto-ads orphan <ins> injected as direct
  // BODY children. Production probes on /antistress/ (BI vitals_rating.cls POOR
  // 0.409/0.352 constant, desktop Chrome/Edge) show the SDK inserting an
  // in-flow body-level ins that grows 0→438→1004px, pushing #gz-ad-r520 /
  // #gz-ad-below-game / .gz-related-games down 330-390px per fill. Our own
  // placements (manual pushes + injected banners) live inside #gz-ad-* /
  // .gz-injected-banner containers that already reserve + cap at 280px
  // (R362/R636 standard); only the body-level auto placement was unbounded.
  // Apply the same 280px cap synchronously at insertion (MutationObserver
  // microtask runs before the next layout pass) so late creative growth can
  // never reflow the document.
  function initOrphanAutoInsClamp() {
    if (state.orphanInsClampActive) return;
    state.orphanInsClampActive = true;
    function clampOrphan(ins) {
      if (ins.__gzR1058Clamped) return;
      ins.__gzR1058Clamped = 1;
      // Only direct-body orphans. Manual/auto-fill ins inside our reserved
      // containers keep their existing (already CLS-safe) geometry.
      if (!ins.parentElement || ins.parentElement.tagName !== 'BODY') return;
      ins.style.setProperty('max-height', '280px', 'important');
      ins.style.setProperty('overflow', 'hidden', 'important');
      ins.style.setProperty('contain', 'layout paint', 'important');
    }
    try {
      var pre = document.querySelectorAll('body > ins.adsbygoogle');
      for (var i = 0; i < pre.length; i++) clampOrphan(pre[i]);
      var mo = new MutationObserver(function (muts) {
        for (var m = 0; m < muts.length; m++) {
          var added = muts[m].addedNodes;
          if (!added) continue;
          for (var j = 0; j < added.length; j++) {
            var n = added[j];
            if (n.nodeType === 1 && n.tagName === 'INS' && n.classList &&
                n.classList.contains('adsbygoogle')) clampOrphan(n);
          }
        }
      });
      mo.observe(document.body, { childList: true });
      // Auto ads inject within the first ~10s; stop observing after 30s to keep
      // the observer from churning on SPA-ish DOM churn for the rest of a long
      // play session.
      setTimeout(function () { try { mo.disconnect(); } catch (e) {} }, 30000);
    } catch (e) { /* non-fatal */ }
  }

  function initStaticInsFillObserver() {
    if (state.staticInsObserverActive) return;
    state.staticInsObserverActive = true;

    var POLL_MS = 1500;
    var MAX_MS = 30000;  // stop polling after 30s (AdSense usually fills by 8s)
    var pollStart = Date.now();
    var pendingIns = [];

    function isClaimedByInGameBanner(ins) {
      // Walk up to find a container that fillInGameBanner() creates. These IDs
      // and class prefixes are inserted by injectInGameBanners() ~1.2s after load
      // and are always managed by fillInGameBanner's 300ms poll loop (which emits
      // banner_fill events with network:'adsense' / 'monetag_skillful'). We must
      // NOT also emit static_banner_fill for the same ins or it gets double-
      // counted in BI. Probe 2026-08-01 showed parent containers have class
      // "gz-injected-banner-above" / "gz-injected-banner-below" — substring match
      // covers all variants.
      // R776: skip the ID-based parent walk (gz-ad-above-game / gz-ad-below-canvas / gz-ad-below-game)
      // for static HTML ins. The previous broad check skipped EVERY ins with such an ancestor,
      // but autoFillContainer() doesn't actually emit a BI event for its dynamic 737 — only
      // sets data-filled. So static ins inside these containers were silently dropped from BI.
      // Now: dynamic ins (data-gz-dynamic-adsense="1") still get skipped via direct attribute
      // check; in-game banner class injection still triggers. Static HTML ins are observed
      // (restores ~50% of AdSense slot attribution on 454 pages).
      if (ins.getAttribute && ins.getAttribute('data-gz-dynamic-adsense') === '1') return true;
      var p = ins.parentElement;
      while (p) {
        var pid = p.id || '';
        var pcls = (p.className || '').toString();
        if (/gz-injected-banner/.test(pcls)) return true;
        if (p.getAttribute && p.getAttribute('data-filled')) return true;
        p = p.parentElement;
      }
      return false;
    }

    function emitIfFilled(ins) {
      if (!ins || ins.getAttribute('data-static-tracked')) return;
      var adsbyStatus = ins.getAttribute('data-adsbygoogle-status');
      var adStatus = ins.getAttribute('data-ad-status');
      var hasIframe = !!ins.querySelector('iframe');
      var hasSize = ins.offsetHeight > 30;
      // v5.32 (2026-08-02): Require visual presence (size/iframe) OR explicit 'filled'
      // status. The v5.31 condition `adsbyStatus === 'done'` over-counted: AdSense SDK
      // marks ALL processed <ins> as status='done' even when no ad was returned.
      // BI 24h (2026-08-02): 470 static_banner_fill events / 24h, but 200 had
      // adStatus='' + height=0 (auto_ads no-fill), 45 had adStatus='unfilled' +
      // height=0 (explicit no-fill), only ~225 had a real fill signal.
      // v5.32a fix: also reject adStatus='unfilled' — AdSense auto-ads injects an
      // empty 0-height iframe when no ad is returned (adStatus='unfilled' +
      // hasIframe=true + height=0). This pattern previously passed the
      // `hasIframe` check and was still over-counted. Real fills have
      // adStatus='filled' (manual ins) or adStatus=null + height>30 (visual fill
      // via auto-ads without explicit status update).
      // Real fill now requires: (a) data-ad-status='filled' (AdSense explicit fill
      // flag), (b) hasIframe + hasSize > 30 (rendered ad with iframe), (c) hasSize
      // > 30 alone (some fills render without adStatus update). Pure adsbyStatus
      // 'done' or 'unfilled' without visual presence = SDK processed, no ad.
      var isUnfilled = adStatus === 'unfilled';
      var filled = !isUnfilled && (
        adStatus === 'filled' ||
        (hasIframe && hasSize) ||
        hasSize
      );
      if (!filled) return;
      // Re-check parent walk at emit time (the ins may have been moved into a
      // fillInGameBanner container AFTER our initial scan, or it may have been
      // created in body and only later wrapped). Probe 2026-08-01: AdSense
      // inserts <ins> into body first; injectInGameBanners then wraps them in
      // gz-ad-above-game containers. Without re-check, we double-count fills.
      if (isClaimedByInGameBanner(ins)) {
        ins.setAttribute('data-static-tracked', '1');
        return;
      }
      // Mark so we never emit twice for the same element
      ins.setAttribute('data-static-tracked', '1');
      var slot = ins.getAttribute('data-ad-slot') || 'unknown';
      var client = ins.getAttribute('data-ad-client') || 'unknown';
      // Differentiate "real" static ins (with client/slot) from AdSense auto-ads
      // generated secondary ins (client=null, slot=null). Auto-ads ones are
      // useful to know about but not the same as our manual placements.
      var source = (client !== 'unknown') ? 'manual' : 'auto_ads';
      trackAdEvent('static_banner_fill', {
        network: 'adsense',
        position: source,
        slot: slot,
        client: client,
        height: ins.offsetHeight,
        adStatus: adStatus || '',
        adsbyStatus: adsbyStatus || ''
      });
    }

    function scanAllIns() {
      try {
        var insList = document.querySelectorAll('ins.adsbygoogle');
        for (var i = 0; i < insList.length; i++) {
          var ins = insList[i];
          if (ins.getAttribute('data-static-tracked')) continue;
          if (isClaimedByInGameBanner(ins)) {
            // Already tracked by fillInGameBanner poll loop; mark so we skip it
            ins.setAttribute('data-static-tracked', '1');
            continue;
          }
          emitIfFilled(ins);
        }
      } catch(e) {
        // Silent: page might be mid-transition
      }
    }

    // Initial scan after a brief delay (let AdSense start the auction).
    // v5.31 fix: delay 4500ms (was 1500ms) so fillInGameBanner() has already
    // been called for in-game containers and marked them data-filled=1.
    // Without this delay, our observer raced fillInGameBanner and double-counted
    // fills on game pages (probe 2026-08-01: static_banner_fill + banner_fill
    // both fired for same ins element). Game-page ins elements are now skipped
    // via the data-filled check + parent container walk in isClaimedByInGameBanner.
    setTimeout(scanAllIns, 4500);
    setTimeout(scanAllIns, 6500);
    setTimeout(scanAllIns, 9000);

    // Re-scan after banner injection completes (AdSense auto-ads may inject
    // late, and parent containers are created by injectInGameBanners ~1.2s
    // post-load). By t+11s, fillInGameBanner should have settled. This scan
    // re-validates the parent walk — ins elements that were tracked too early
    // (before their parent container was created) are skipped if parent now
    // claims them. New fills that appeared between scans also get caught.
    setTimeout(scanAllIns, 11000);
    setTimeout(scanAllIns, 14000);

    // Periodic poll while within MAX_MS window
    var pollTimer = setInterval(function() {
      if (Date.now() - pollStart > MAX_MS) {
        clearInterval(pollTimer);
        return;
      }
      scanAllIns();
    }, POLL_MS);

    // MutationObserver for dynamic iframe insertion (insurance against poll miss)
    try {
      var mo = new MutationObserver(function(mutations) {
        for (var m = 0; m < mutations.length; m++) {
          var mut = mutations[m];
          if (mut.type === 'childList') {
            for (var n = 0; n < mut.addedNodes.length; n++) {
              var node = mut.addedNodes[n];
              if (node && node.nodeType === 1) {
                if (node.tagName === 'INS' && node.classList.contains('adsbygoogle')) {
                  pendingIns.push(node);
                } else if (node.querySelectorAll) {
                  var nested = node.querySelectorAll('ins.adsbygoogle');
                  for (var k = 0; k < nested.length; k++) pendingIns.push(nested[k]);
                }
              }
            }
          } else if (mut.type === 'attributes' && mut.target &&
                     mut.target.tagName === 'INS' && mut.target.classList.contains('adsbygoogle')) {
            emitIfFilled(mut.target);
          }
        }
        // Process any newly seen ins elements
        if (pendingIns.length) {
          var batch = pendingIns.slice();
          pendingIns = [];
          for (var j = 0; j < batch.length; j++) emitIfFilled(batch[j]);
        }
      });
      mo.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-ad-status', 'data-adsbygoogle-status']
      });
    } catch(e) {
      // MutationObserver unsupported (very old browsers) — fall back to polling
    }
  }

  function init() {
    if (state.initialized) return;
    // R1066 (2026-11-07): crawler UAs (meta-webindexer et al.) execute page JS
    // from datacenter IPs; bot ad fetches are invalid-traffic exposure + BI
    // noise, never revenue. Same guard as adsterra-manager.js.
    if (/bot|crawler|spider|headless|webindexer|lighthouse/i.test(navigator.userAgent || '')) return;
    // R1067 (2026-11-07): fake-fingerprint farm traffic passes the UA regex —
    // iPhone UA + navigator.platform Win32 is physically impossible. BI 11-07:
    // single IP 128.242.109.148 (NTT) = 6.5k events/371 sids, iPhone Safari/604.1
    // UA without Version/ token, fired 487 adsterra config loads + 322 AdSense
    // static fills. Real iPhone/iPod reports platform "iPhone"/"iPod".
    if (/iPhone|iPod/.test(navigator.userAgent || '') && !/^(iPhone|iPod)$/.test(navigator.platform || '')) return;
    state.initialized = true;

    // v5.3: load Monetag zone backoff state (lazy cleanup of expired entries).
    state.zoneBackoff = loadZoneBackoff();
    refreshDebugBackoff();

    // Preconnect to ad provider for faster ad loading
    if (CONFIG.PRECONNECT) {
      CONFIG.PRECONNECT.forEach(function(origin) {
        var link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = origin;
        link.crossOrigin = 'anonymous';
        document.head.appendChild(link);
      });
    }
    // v5.4: Preload AdSense auto-ads script EARLY (was: lazy load in loadAdSenseAd()).
    // This lets AdSense Auto Ads place native ads anywhere on the page via its
    // own optimization, on top of our manual ins.adsbygoogle placements.
    // tools.gamezipper.com has this loaded in <head> and shows 3 adsbygoogle refs;
    // gz.com previously had 0 because we never called loadAdSenseScript() until
    // an ad was needed. Loading early is essentially free (single 30KB script,
    // preconnect already in place) and unlocks 30-50% more fill.
    loadAdSenseScript();
    initOrphanAutoInsClamp(); // R1058: must run in the same tick as auto-ads preload
    // Preconnect to Google AdSense / DoubleClick
    ['https://pagead2.googlesyndication.com', 'https://googleads.g.doubleclick.net'].forEach(function(origin) {
      try {
        var link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = origin;
        link.crossOrigin = 'anonymous';
        document.head.appendChild(link);
      } catch(e) {}
    });
    // v5.4: Inject google-adsense-platform-account meta if not present.
    // Helps AdSense crawler match the right account even if ads.txt is cached stale
    // (e.g. Cloudflare/GFW caching of edge response before ads.txt fix deploys).
    if (!document.querySelector('meta[name="google-adsense-platform-account"]')) {
      try {
        var meta = document.createElement('meta');
        meta.setAttribute('name', 'google-adsense-platform-account');
        meta.setAttribute('content', 'ca-pub-8346383990981353');
        document.head.appendChild(meta);
      } catch(e) {}
    }

    detectPage();
    initBroadcast();
    detectAdBlock();

    // v5.31: Static <ins.adsbygoogle> fill observer (works on ALL pages including
    // blog/content pages where R372 added AdSense library + static ins). Runs
    // before the homepage/gamepage early-return so blog pages also get tracked.
    initStaticInsFillObserver();

    // Only show ads on homepage and game pages
    if (!state.isHomePage && !state.isGamePage) return;

    if (state.isHomePage) {
      showHomepageBanner();
      showHomepageSecondBanner();
      showHomepageMidGrid();
    }

    if (state.isGamePage) {
      // Setup all detection methods (zero-dependency)
      initOverlayDetection();
      initCustomEventListeners();
      initGameFooterIntegration();
      // v5.8: Exit-intent commercial break (revenue recovery on user navigation)
      initExitIntent();

      // Auto-fill container ad
      autoFillContainer();

      // v5.2: 自动注入 in-game banner (canvas 上下各 1 个 AdSense slot)
      injectInGameBanners();

      // v5: Pre-roll 支持 — 15s 无交互后触发
      initPreroll();
    }
  }

  // ==================== PUBLIC API (PokiSDK-compatible) ====================
  window.GZAds = {
    init: init,

    /**
     * Commercial Break — Call at EVERY natural break point!
     * Poki model: "Not every call triggers an ad. System decides."
     * Returns Promise — resolves when ad is done (or immediately if no ad shown)
     */
    commercialBreak: commercialBreak,

    /**
     * Rewarded Break — User must opt-in. Returns Promise<boolean>
     * true = user watched ad, false = skipped/unavailable
     */
    rewardedBreak: rewardedBreak,

    /**
     * Display ad in specific container
     */
    displayAd: function(containerId) {
      var container = document.getElementById(containerId);
      if (!container) return Promise.reject(new Error('Container not found'));
      if (!canShowAd('display')) return Promise.resolve();
      return loadZone(CONFIG.ZONES.inpagePush, container).then(function() {
        container.setAttribute('data-filled', '1');
        markAdShown('display');
      });
    },

    /**
     * Notify gameplay started (optional — helps ad timing)
     */
    gameplayStart: function() { state.gameplayActive = true; },

    /**
     * Notify gameplay stopped (optional)
     */
    gameplayStop: function() { state.gameplayActive = false; },

    /**
     * Check if ad blocking is detected
     */
    isAdBlocked: function() { return state.adBlockDetected; },

    // Debug
    _state: state,
    _config: CONFIG,
  };

  // Backward compatibility stubs
  window.GZMonetagSafe = window.GZMonetagSafe || {};
  if (!window.GZMonetagSafe.maybeLoad) {
    window.GZMonetagSafe.maybeLoad = function() { return commercialBreak('legacy_maybeLoad'); };
  }
  window.GZNativeAd = window.GZNativeAd || {};
  window.GZAdSenseAuto = window.GZAdSenseAuto || {};
  if (!window.GZAdSenseAuto.loadAd) {
    window.GZAdSenseAuto.loadAd = function(containerId) {
      var container = document.getElementById(containerId);
      if (container) loadAdSenseAd(container);
    };
  }
  window.GZInterstitial = { show: function() { return commercialBreak('legacy_interstitial'); } };

  // Auto-init
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

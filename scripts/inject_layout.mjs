// #!/usr/bin/env python3
// scripts/inject_layout.mjs — P4: inject the Poki game-page layer into all 227 game index.html files (idempotent).
// Adds: <link css/gz-layout.css + css/gz-game-layout.css> in head; <script games-data.js>, <script gz-play.js>, <script gz-game-layout.js> before </body>.
// Never modifies game source. Usage: node scripts/inject_layout.mjs <site-root> [slug ...]   (no slugs = all game dirs)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = process.argv[2] || '/home/junze/gamezipper.com';
const only = process.argv.slice(3);
const SKIP = new Set(['admin', 'api', 'blog', 'zh', 'wishes', 'outreach', 'promotion', 'docs', 'public', 'js', 'css', 'audio', 'worker', 'tests', 'scripts', 'rebuild', 'layout', 'contact', 'rule-rewrite', 'og-images', 'thumbs', 'node_modules']);
const HEAD_CSS = '<link rel="stylesheet" href="/css/gz-layout.css?v=20261202L1">\n<link rel="stylesheet" href="/css/gz-game-layout.css?v=20261202L4">';
const BODY_JS = '<script src="/js/games-data.js?v=20261127MS1"></script>\n<script src="/js/gz-play.js?v=20261202L1"></script>\n<script src="/js/gz-game-layout.js?v=20261202L1"></script>';
const dirs = readdirSync(ROOT).filter(d => { try { return statSync(join(ROOT, d)).isDirectory() && !SKIP.has(d) && statSync(join(ROOT, d, 'index.html')).isFile(); } catch { return false; } });
const targets = only.length ? dirs.filter(d => only.includes(d)) : dirs;
let injected = 0, skipped = 0, stubs = 0;
for (const d of targets) {
  const f = join(ROOT, d, 'index.html'); let t = readFileSync(f, 'utf8');
  if (t.includes('http-equiv="refresh"') && t.includes('location.replace')) { stubs++; continue; }
  if (t.includes('gz-game-layout.js')) { skipped++; continue; }
  if (t.includes('</head>')) t = t.replace('</head>', HEAD_CSS + '\n</head>'); else t = HEAD_CSS + t;
  if (t.includes('</body>')) t = t.replace('</body>', BODY_JS + '\n</body>'); else t += BODY_JS;
  writeFileSync(f, t); injected++;
}
console.log(JSON.stringify({ injected, skipped, stubs, total: targets.length }));

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import net from 'node:net';

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
  const { port } = server.address();
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('Node/SQLite play tracking applies every migration and implements D1 batch + numbered bindings', async t => {
  const directory = mkdtempSync(path.join(tmpdir(), 'gamezipper-play-sqlite-'));
  const databasePath = path.join(directory, 'wishes.db');
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['server/index.js'], {
    cwd: path.resolve('.'),
    env: {
      ...process.env,
      WISH_ADMIN_PASSWORD: 'local-play-test-password',
      WISH_ALLOWED_ORIGINS: 'https://gamezipper.com',
      WISH_DB_PATH: databasePath,
      HOST: '127.0.0.1',
      PORT: String(port),
      SMTP_VERIFY_ON_START: 'false',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serviceLog = '';
  child.stdout.on('data', chunk => { serviceLog += chunk; });
  child.stderr.on('data', chunk => { serviceLog += chunk; });
  t.after(async () => {
    if (child.exitCode == null) {
      child.kill('SIGTERM');
      await Promise.race([new Promise(resolve => child.once('exit', resolve)), new Promise(resolve => setTimeout(resolve, 3000))]);
    }
    rmSync(directory, { recursive: true, force: true });
    assert.doesNotMatch(serviceLog, /Wish API error|Node adapter error/, serviceLog);
  });

  let healthy = false;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`${base}/api/health`);
      healthy = response.ok;
      if (healthy) break;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(healthy, `Node service did not become healthy:\n${serviceLog}`);

  const post = async body => {
    const response = await fetch(`${base}/api/play`, {
      method: 'POST',
      headers: { Origin: 'https://gamezipper.com', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    assert.equal(response.status, 200, JSON.stringify(data));
    return data;
  };
  await post({ slug: '2048', session_id: 'sqlite-session-a' });
  await post({ slug: '2048', session_id: 'sqlite-session-a', first: true }); // interaction: dedup only, no extra play
  await post({ slug: '2048', session_id: 'sqlite-session-b' });

  const [trendingResponse, statsResponse, wishesResponse] = await Promise.all([
    fetch(`${base}/api/trending`, { headers: { Origin: 'https://gamezipper.com' } }),
    fetch(`${base}/api/play-stats?days=7`, { headers: { Origin: 'https://gamezipper.com' } }),
    fetch(`${base}/api/wishes`),
  ]);
  const trending = await trendingResponse.json();
  const stats = await statsResponse.json();
  const wishes = await wishesResponse.json();
  assert.equal(trendingResponse.status, 200, JSON.stringify(trending));
  assert.equal(statsResponse.status, 200, JSON.stringify(stats));
  assert.equal(wishesResponse.status, 200, JSON.stringify(wishes));
  assert.equal(trending.count, 1);
  assert.equal(trending.items[0].plays_7d, 2);
  assert.equal(trending.items[0].uniq_7d, 2);
  assert.equal(stats.rows.length, 1);
  assert.equal(wishes.total, 0, 'the existing wishes API must remain intact');

  const { default: Database } = await import('../server/node_modules/better-sqlite3/lib/index.js');
  const database = new Database(databasePath, { readonly: true });
  t.after(() => database.close());
  const plays = database.prepare('SELECT slug, plays, uniq_sessions FROM game_plays').all();
  const sessions = database.prepare('SELECT COUNT(*) AS count FROM game_play_sessions').get();
  assert.deepEqual(plays, [{ slug: '2048', plays: 2, uniq_sessions: 2 }]);
  assert.equal(sessions.count, 2, 'same session on enter + first interaction must be deduplicated');
});

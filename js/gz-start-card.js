// The game module owns state and score. Keep the surrounding instructions in
// sync without editing its bundle, its result card or its action listeners.
(() => {
  const root = document.documentElement;
  const stack = root.dataset.board === 'stack';
  const hero = root.classList.contains('gz-home-2048');
  const touch = matchMedia('(pointer:coarse)');
  const card = document.getElementById('card');
  const title = document.getElementById('card-title');
  const goal = document.getElementById('card-sub');
  const hint = document.getElementById('board-help');
  const start = document.getElementById('start');
  const language = document.getElementById('lang');
  const name = title.textContent;
  const engine = document.querySelector('script[type="module"][src*="client.js"]');
  const text = (node, value) => { if (node.textContent !== value) node.textContent = value; };
  const zh = () => language.textContent.trim() === '中';
  const shortName = name === '2048 Nebula' ? '2048 星云' : name === 'Tetris Neon Stack' ? '霓虹方块' : name;
  function describe() {
    if (card.hidden || start.dataset.action === 'restart' || card.dataset.error) return;
    const cn = zh();
    card.lang = cn ? 'zh-CN' : 'en';
    text(title, cn ? shortName : name);
    text(goal, stack ? (cn ? '消除 10 行获胜' : 'Clear 10 lines to win') :
      (cn ? '合成 1024 或拿到 6000 分' : 'Make 1,024 or score 6,000'));
    text(hint, stack ? (touch.matches ?
      (cn ? '↻ 旋转 · ⤓ 落底 · H 暂存' : '↻ Rotate · ⤓ Drop · H Hold') :
      (cn ? '← → 移动 · ↑ 旋转 · 空格落底 · C 暂存' : '← → Move · ↑ Rotate · Space Drop · C Hold')) :
      (cn ? '滑动或按方向键合并相同数字' : 'Swipe or use arrow keys to merge tiles'));
    if (!start.disabled) text(start, cn ? '开始游戏' : 'Play');
  }
  const changes = new MutationObserver(describe);
  for (const node of [language, title, goal]) changes.observe(node, {childList:true});
  touch.addEventListener('change', describe);
  engine.addEventListener('load', () => {
    start.disabled = false;
    describe();
  }, {once:true});
  engine.addEventListener('error', () => {
    card.dataset.error = 'true';
    text(goal, zh() ? '加载失败，请重试。' : 'The game could not load.');
    text(start, zh() ? '重新加载' : 'Try again');
    start.disabled = false;
    start.addEventListener('click', () => location.reload(), {once:true});
  }, {once:true});
  describe();
  if (hero) return;

  // The bundles use innerHeight, with hard minima for cell size and HUD.
  // On short mobile screens give the board room in the layout viewport,
  // keeping the controls at their original physical size. Leave pinch zoom
  // available. Never resize the top-level viewport from an embed.
  const viewport = document.querySelector('meta[name="viewport"]');
  const original = viewport.content;
  const minHeight = stack ? 568 : 460;
  let scale = 1;
  function fit() {
    const height = Math.round(innerHeight * scale);
    const next = Math.min(1, height / minHeight);
    if (window.top !== window || !touch.matches || !window.visualViewport) return;
    if (Math.abs(next - scale) < .004) return;
    scale = next;
    viewport.content = scale === 1 ? original : 'width=device-width,initial-scale=' + scale + ',viewport-fit=cover';
    root.style.setProperty('--board-zoom', String(1 / scale));
    root.toggleAttribute('data-board-fit', scale < 1);
  }
  window.addEventListener('resize', fit, {passive:true});
  fit();
})();

(() => {
  const form = document.querySelector('#find-guides');
  const field = form.querySelector('input');
  const topic = form.querySelector('select');
  const status = document.querySelector('#guide-count');
  const sections = Array.from(document.querySelectorAll('section.guide-group'));
  const groups = sections.map(el => Array.from(el.querySelectorAll('li'), item =>
    ({item, text: item.textContent.toLowerCase()})));
  function update() {
    const words = field.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    sections.forEach((section, i) => {
      const available = !topic.value || section.id === topic.value;
      let shown = 0;
      for (const row of groups[i]) {
        row.item.hidden = !available || !words.every(word => row.text.includes(word));
        if (!row.item.hidden) shown++;
      }
      count += shown;
      section.hidden = !shown;
      section.querySelector('span').textContent = shown;
    });
    status.textContent = count ? count + (count === 1 ? ' guide' : ' guides') : 'No guides found. Try a shorter search or choose All topics.';
    document.querySelector('#featured').hidden = !!(topic.value || field.value.trim());
    form.querySelector('button').hidden = !(topic.value || field.value);
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('reset', () => {requestAnimationFrame(update);field.focus()});
  window.addEventListener('pageshow', update);
  form.hidden = false;
  update();
})();

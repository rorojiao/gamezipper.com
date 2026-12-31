/* No game request until the reader chooses to play. A second click resumes the same board. */
document.querySelectorAll('.gz-try').forEach(panel => {
  const frame = panel.querySelector('iframe[data-src]');
  const toggle = panel.querySelector('button');
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    const show = frame.hidden;
    if (show && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
    frame.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
    toggle.textContent = show ? 'Hide board' : 'Resume game';
    if (show) {
      frame.focus({preventScroll: true});
      frame.scrollIntoView({block: 'nearest'});
    }
  });
});

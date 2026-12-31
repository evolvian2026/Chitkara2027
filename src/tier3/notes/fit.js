// Runs in the page before printing: shrinks figure labels until they fit their boxes.
window.__fit = function () {
  let over = 0; const samples = [];
  const fits = (el) => el.scrollHeight <= el.clientHeight + 0.5 && el.scrollWidth <= el.clientWidth + 0.5;
  document.querySelectorAll('.fit').forEach(el => {
    const min = parseFloat(el.dataset.min || '6.5');
    let size = parseFloat(el.style.fontSize) || 11;
    while (!fits(el) && size > min) { size -= 0.25; el.style.fontSize = size + 'px'; }
    if (!fits(el)) {
      el.style.overflowWrap = 'anywhere';
      if (!fits(el)) { over++; if (samples.length < 6) samples.push(el.textContent.trim().slice(0, 40)); }
    }
  });
  // code and terminals inside figures: shrink to the width only
  document.querySelectorAll('.fitw').forEach(el => {
    const min = parseFloat(el.dataset.min || '6');
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 0.5 && size > min) { size -= 0.25; el.style.fontSize = size + 'px'; }
  });
  return { over, samples };
};

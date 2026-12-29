// Headings that always fill their line: letters nearest the pointer grow wide and the rest give up the space.
// Letters are placed with transforms, so nothing around them ever moves.
(() => {
  const heads = [...document.querySelectorAll('.kin')], root = document.documentElement;
  if (!heads.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), WG = 720;
  const ruler = document.createElement('span'); ruler.className = 'kin-ruler'; ruler.setAttribute('aria-hidden', 'true'); document.body.append(ruler);
  const known = {};
  const advance = (ch) => known[ch] || (known[ch] = [50, 75, 100, 125, 150].map((w) => { ruler.style.fontVariationSettings = `"wdth" ${w}, "wght" ${WG}`; ruler.textContent = ch.repeat(8); return ruler.getBoundingClientRect().width / 800; }));
  const width = (ch, w) => { const a = advance(ch), i = Math.min(3, Math.floor((w - 50) / 25)), f = (w - 50) / 25 - i; return a[i] + (a[i + 1] - a[i]) * f; };
  const pointer = { x: 0, y: -1e4 };
  let items = [];

  function setup() {
    items = heads.map((el) => {
      const text = el.dataset.text || (el.dataset.text = el.textContent.trim());
      const wrap = innerWidth < 768 && el.dataset.rows ? el.dataset.rows.split('|') : [text];
      el.innerHTML = `<span class="sr">${text}</span>` + wrap.map((r) => `<span class="kin-row" aria-hidden="true">${[...r].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</span>`).join('');
      el.classList.add('ready');
      const cap = parseFloat(el.dataset.max || 36) / 100 * innerHeight;
      return [...el.querySelectorAll('.kin-row')].map((row) => {
        const cells = [...row.children], chars = cells.map((c) => c.textContent), space = row.clientWidth;
        const natural = chars.reduce((s, c) => s + width(c, 92), 0), size = Math.min(cap, space / natural);
        row.style.fontSize = size + 'px'; row.style.height = size * .78 + 'px';
        return { el, row, cells, chars, size, space, focus: .5, old: -9 };
      });
    }).flat();
  }

  function lay(it, focus, strength) {
    const n = it.chars.length, want = it.space / it.size, mids = it.mids || it.chars.map((_, i) => (i + .5) / n);
    const lift = mids.map((m) => Math.exp(-(((m - focus) * 4.2) ** 2)) * strength);
    let lo = 20, hi = 150;
    const w = (base) => lift.map((l) => Math.min(150, Math.max(50, base + l)));
    for (let i = 0; i < 16; i++) { const mid = (lo + hi) / 2, sum = w(mid).reduce((s, v, j) => s + width(it.chars[j], v), 0); if (sum > want) hi = mid; else lo = mid; }
    let x = 0; const ws = w(lo); it.mids = [];
    ws.forEach((v, i) => { const a = width(it.chars[i], v) * it.size; it.cells[i].style.fontVariationSettings = `"wdth" ${v.toFixed(1)}, "wght" ${WG}`; it.cells[i].style.transform = `translateX(${x.toFixed(1)}px)`; it.mids.push((x + a / 2) / it.space); x += a; });
  }

  function frame() {
    requestAnimationFrame(frame);
    const quiet = calm.matches || root.classList.contains('paused');
    for (const it of items) {
      const r = it.row.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) continue;
      const near = Math.abs(pointer.y - (r.top + r.height / 2)) < r.height * 1.1, travel = 1 - (r.top + r.height / 2) / innerHeight;
      const goal = quiet ? .5 : near ? (pointer.x - r.left) / r.width : -.1 + travel * 1.2;
      it.focus += (goal - it.focus) * (quiet ? 1 : .1);
      if (Math.abs(it.focus - it.old) < .0015) continue;
      it.old = it.focus; lay(it, it.focus, quiet ? 0 : 34);
    }
  }
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { pointer.x = e.clientX; pointer.y = e.clientY; } }, { passive: true });
  let wide = 0, tall = 0; addEventListener('resize', () => { if (innerWidth !== wide || Math.abs(innerHeight - tall) > tall * .2) { wide = innerWidth; tall = innerHeight; setup(); } }); // ignores a phone's sliding address bar
  document.fonts.load('900 100px Anybody').then(() => { wide = innerWidth; tall = innerHeight; setup(); frame(); });
})();

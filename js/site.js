(() => {
  const root = document.documentElement, bar = document.querySelector('.bar'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const worlds = [...document.querySelectorAll('[class^="w-"], [class*=" w-"]')].filter((e) => !e.closest('.nobar') && e !== document.body);

  // Pause everything that moves on its own. The choice is remembered.
  const key = 'motion', button = document.querySelector('.motion');
  const setPaused = (on) => { root.classList.toggle('paused', on); button.setAttribute('aria-label', on ? 'Play motion' : 'Pause motion'); };
  let saved = null; try { saved = localStorage.getItem(key); } catch {}
  setPaused(saved === 'off');
  button.addEventListener('click', () => { const on = !root.classList.contains('paused'); setPaused(on); try { localStorage.setItem(key, on ? 'off' : 'on'); } catch {} });

  // The bar borrows the colours of the section beneath it and steps aside while you read down.
  let old = scrollY, queued = false;
  const track = document.querySelector('.reel-track'), reel = document.querySelector('.reel'), shots = track ? [...track.querySelectorAll('img')] : [], wide = matchMedia('(min-width: 48.01rem)');
  let lean = 0;
  function onScroll() {
    queued = false;
    const y = scrollY, under = worlds.filter((w) => { const r = w.getBoundingClientRect(); return r.top <= 30 && r.bottom > 30; }).pop();
    if (under) { const css = getComputedStyle(under); bar.style.setProperty('--bar-ink', css.getPropertyValue('--ink')); bar.style.setProperty('--bar-bg', y > 40 ? css.getPropertyValue('--bg') : 'transparent'); }
    if (Math.abs(y - old) > 4) { bar.classList.toggle('away', y > old && y > 200); }
    if (track && wide.matches) {
      const r = reel.getBoundingClientRect(), go = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      track.style.transform = `translateX(${-go * (track.scrollWidth - innerWidth)}px)`;
      lean += (Math.max(-7, Math.min(7, (y - old) * .09)) - lean) * .3; const k = calm.matches || root.classList.contains('paused') ? 0 : lean;
      shots.forEach((s, i) => { s.style.setProperty('--k', -k + 'deg'); s.style.setProperty('--r', (i % 2 ? 2 : -2) + 'deg'); });
      if (Math.abs(lean) > .05) { queued = true; requestAnimationFrame(onScroll); }
    }
    old = y;
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll); onScroll();

  // The wheel glides: each notch sets a goal and the page eases towards it. Keys, touch, links and the scroll bar stay as the browser made them.
  { let goal = null, at = 0, then = 0;
    const glide = (now) => { if (goal === null) return; if (Math.abs(scrollY - at) > 3) { goal = null; return; } const dt = Math.min(.05, (now - then) / 1000); then = now; at += (goal - at) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(goal - at) < .5) at = goal; scrollTo({ top: at, behavior: 'instant' }); if (at === goal) goal = null; else requestAnimationFrame(glide); };
    const inner = (el, d) => { for (; el && el !== document.body && el !== root; el = el.parentElement) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) && (d > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0)) return true; return false; };
    addEventListener('wheel', (e) => { if (calm.matches || root.classList.contains('paused') || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || inner(e.target, e.deltaY)) return; e.preventDefault(); const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), run = goal !== null; if (!run) { at = scrollY; then = performance.now(); } goal = Math.max(0, Math.min(root.scrollHeight - innerHeight, (run ? goal : at) + d)); if (!run) requestAnimationFrame(glide); }, { passive: false });
    for (const n of ['keydown', 'pointerdown', 'hashchange', 'resize']) addEventListener(n, () => { goal = null; }); }

  // Certificates show themselves beside the pointer.
  const peek = document.querySelector('.peek');
  if (peek && matchMedia('(hover: hover)').matches) document.querySelectorAll('.certs a').forEach((a) => {
    a.addEventListener('pointerenter', () => { peek.src = a.href; peek.classList.add('on'); });
    a.addEventListener('pointerleave', () => peek.classList.remove('on'));
    a.addEventListener('pointermove', (e) => { peek.style.transform = `translate(${Math.max(8, e.clientX - 380)}px, ${Math.min(innerHeight - 280, Math.max(8, e.clientY - 130))}px)`; });
  });

  // Letters of project names are set one by one, so they can climb into place. Screen readers get the whole name.
  document.querySelectorAll('[data-letters]').forEach((el) => { const t = el.textContent; let i = 0; el.innerHTML = `<span class="sr">${t}</span><span aria-hidden="true">${[...t].map((c) => (c === ' ' ? ' ' : `<span class="ch" style="--i: ${i++}"><span>${c}</span></span>`)).join('')}</span>`; });
  const enter = [...document.querySelectorAll('.scene-text, .next-in')];
  const near = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('here', e.isIntersecting)), { rootMargin: '-22% 0px -22% 0px', threshold: .25 }); enter.forEach((e) => near.observe(e));
  const solo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('here'); solo.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.big, .huge, .skills li, .certs li, .part > *, .reel-text > *, .job > *, .wv figure, .wv-team > *, .facts > div, .chap > h2, .chap > .body, .flow h2, .demo, .shot').forEach((e) => { if (e.getBoundingClientRect().top > innerHeight) { e.classList.add('rise'); const sib = [...e.parentElement.children].indexOf(e); e.style.setProperty('--d', e.tagName === 'LI' ? sib % 3 : 0); solo.observe(e); } });

  // The project list under the scenes fills as you pass each one; project pages show how far you have read.
  const dock = document.querySelector('.dock'), scenes = [...document.querySelectorAll('.scene')], tabs = dock ? [...dock.children] : [], story = document.querySelector('.story'), next = document.querySelector('.next');
  const progress = () => {
    if (dock) { const at = scenes.map((s) => { const b = s.getBoundingClientRect(); return Math.min(1, Math.max(0, (innerHeight * .5 - b.top) / b.height)); }), on = at.reduce((k, v, i) => (v > 0 ? i : k), 0); tabs.forEach((t, i) => { t.style.setProperty('--go', at[i].toFixed(3)); if (i === on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); }); }
    if (story && next) { const a = story.getBoundingClientRect().top + scrollY, z = next.getBoundingClientRect().top + scrollY - innerHeight; root.style.setProperty('--read', Math.min(1, Math.max(0, (scrollY - a) / (z - a))).toFixed(4)); }
  };
  { let q = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; progress(); }); }, { passive: true }); progress(); }

  // Big statements light up word by word as they cross the screen.
  const pulls = [...document.querySelectorAll('.pull p')].map((p) => { p.innerHTML = p.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' '); return [p, [...p.children]]; });
  const light = () => pulls.forEach(([p, words]) => {
    const r = p.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const go = calm.matches || root.classList.contains('paused') ? 9 : (innerHeight * .96 - r.top) / (innerHeight * .5);
    words.forEach((w, i) => w.style.setProperty('--lit', Math.min(1, Math.max(.14, (go * (words.length + 2) - i) / 2)).toFixed(2)));
  });
  if (pulls.length) { let q = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; light(); }); }, { passive: true }); light(); }

  // Pipeline steps open once, when you reach them.
  const steps = document.querySelectorAll('.flow li');
  if (calm.matches) steps.forEach((s) => s.classList.add('on'));
  else { const eye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); eye.unobserve(e.target); } }), { rootMargin: '0px 0px -22% 0px' }); steps.forEach((s) => eye.observe(s)); }
})();

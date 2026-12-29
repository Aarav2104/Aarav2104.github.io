// One set of dots, drawn with WebGL, that becomes a different object for each section (the objects are in forms.js).
// A section opts in with data-shape. Between neighbours the dots travel, always by spreading out, mixing and gathering; where ordinary page content comes between, the object rides with its section, so nothing waits behind the page.
// The pointer never touches the objects. In the opening screen the dots are unseen, resting where the big orb of guide.js sits, and pour out when you scroll.
(() => {
  const canvas = document.getElementById('dots'), stops = [...document.querySelectorAll('[data-shape]')];
  if (!canvas || !stops.length) return;
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true, premultipliedAlpha: true }), root = document.documentElement, fail = () => root.classList.add('no-dots');
  if (!gl) return fail();
  const small = matchMedia('(max-width: 48rem)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const N = small.matches ? 44000 : 120000, F = window.Forms(N), clamp = F.clamp, rnd = Math.random;

  /* ---------- program ---------- */
  // Every change is the same: the dots leave one object, spread across the whole screen, drift and mix, then gather as the next. w is how far a dot has wandered, 0 at both ends.
  // The robot has joints: bot holds its head tilt, head turn, arm swing and how open its eyes are; look holds where it looks, how happy the eyes are and how far the elbow bends.
  const move = `
    uniform vec4 bot, look; uniform vec2 who;
    vec2 spin(vec2 v, float a) { float c = cos(a), d = sin(a); return vec2(v.x * c - v.y * d, v.x * d + v.y * c); }
    void joint(inout vec3 v, inout vec3 n, float g, float on) {
      if (on < .5) return; float keep = step(g, .25);
      if (v.y > .2) {
        if (g > .25 && v.z > .3) { float o = v.x > 0. ? .133 : -.133; vec2 e = v.xy - vec2(o, .72); e = mix(vec2(e.x, e.y * bot.w), vec2(e.x * 1.75, e.y * .3 + .03 - e.x * e.x * 20.), look.z); v.xy = vec2(o, .72) + e + look.xy; }
        v.y -= .25; v.xy = spin(v.xy, bot.x); v.xz = spin(v.xz, bot.y); v.y += .25;
        if (keep > .5) { n.xy = spin(n.xy, bot.x); n.xz = spin(n.xz, bot.y); }
      } else if (v.x > .455) { vec2 c = vec2(.595, -.318); if (v.y < c.y) { v.xy = c + spin(v.xy - c, look.w); if (keep > .5) n.xy = spin(n.xy, look.w); } c = vec2(.56, .03); v.xy = c + spin(v.xy - c, bot.z); if (keep > .5) n.xy = spin(n.xy, bot.z); }
    }
    vec2 wander() { float a = s * 6283.18, r = sqrt(fract(s * 91.7)); return vec2(cos(a) * r * max(aspect, .8) * 1.08, sin(a) * r * 1.12) + .1 * vec2(sin(now * .5 + s * 40.), cos(now * .42 + s * 57.)); }`;
  // The same program is made in four versions: the dots or their unseen veil, travelling or at rest. At rest there is one object and no journey, which is far less work.
  const vs = (veil, rest) => `precision highp float; attribute vec4 a, b, ca, cb; attribute vec3 na, nb; attribute float s;
    uniform mat3 ra, rb; uniform vec3 oa, ob, lamp; uniform float p, aspect, unit, now, cover, words; varying vec4 tint;` + move + `
    // x scales a dot's own tone; y is added along edges lit from behind.
    vec2 light(mat3 m, vec3 n, float tone, float g, float z) {
      if (g > .75) return vec2(.42 + .95 * pow(.5 + .5 * cos(6.28318 * n.x - now * 2.), 5.), 0.);
      if (g > .25 || dot(n, n) < .1) return vec2(clamp(.85 + z * .3, .4, 1.1), 0.);
      vec3 v = normalize(m * n); if (tone < 0. && v.z < 0.) v = -v;
      float front = smoothstep(-.04, .16, v.z), key = max(dot(v, lamp), 0.), fill = max(dot(v, normalize(vec3(.75, .1, .6))), 0.), rim = pow(1. - max(v.z, 0.), 2.6) * max(dot(v, normalize(vec3(.9, .35, -.1))), max(dot(v, normalize(vec3(-.9, .5, -.2))), 0.));
      return vec2(.2 + key * .98 + fill * .3, rim * .45) * front;
    }
    void main() {` + (rest ? `
      vec3 a0 = a.xyz, n0 = na; joint(a0, n0, ca.a, who.x); vec3 L = ra * a0; float k = oa.z, deep = 1. / (1. - clamp(L.z, -2., 2.) * .3), size = unit * k * deep; vec2 q = oa.xy + L.xy * deep * k; vec4 at = vec4(q.x / aspect, q.y, -L.z * .3 - .014 - .045 * step(.25, ca.a), 1.);
      ` + (veil ? `tint = vec4(0.); gl_PointSize = size * 4.2 * step(ca.a, .2) * step(.1, dot(na, na)); at.z += .03; gl_Position = gl_PointSize < 1. ? vec4(9.) : at; }`
      : `vec2 la = light(ra, n0, a.w, ca.a, L.z); float lum = clamp(la.x * abs(a.w) + la.y * (.3 + .7 * abs(a.w)), 0., 1.35); tint = vec4(mix(ca.rgb, vec3(1.), clamp(lum - .82, 0., .5) * .55), lum); gl_Position = lum < .02 ? vec4(9.) : at; gl_PointSize = max(size * (.45 + 1.05 * min(lum, 1.1)), 1.); }`) : `
      vec3 a0 = a.xyz, b0 = b.xyz, n0 = na, n1 = nb; joint(a0, n0, ca.a, who.x); joint(b0, n1, cb.a, who.y); vec3 A = ra * a0, B = rb * b0;
      float e = clamp(p * 1.4 - fract(s * 37.3) * .4, 0., 1.); e = e * e * e * (e * (e * 6. - 15.) + 10.); float w = sin(3.14159 * e); w *= w * (3. - 2. * w);
      float k = mix(oa.z, ob.z, e); vec3 L = mix(A, B, e); L.xz = spin(L.xz, w * 1.2);
      float deep = 1. / (1. - clamp(L.z, -2., 2.) * .3); vec2 q = mix(oa.xy, ob.xy, e) + L.xy * deep * k; vec2 far = wander(); q = mix(q, far, w * .92); q += w * (1. - w) * .5 * vec2(-far.y, far.x);
      vec2 la = light(ra, n0, a.w, ca.a, A.z), lb = light(rb, n1, b.w, cb.a, B.z), lit = mix(la * vec2(abs(a.w), .3 + .7 * abs(a.w)), lb * vec2(abs(b.w), .3 + .7 * abs(b.w)), e);
      float lum = clamp(lit.x + lit.y, 0., 1.35); lum = mix(lum, (.28 + .55 * fract(s * 311.)) * (aspect > 1. ? mix(.42, 1., smoothstep(-.25, .15, q.x / aspect * words)) : .6), w * .9); // quieter behind the words
      vec3 c = mix(ca.rgb, cb.rgb, e); c = mix(c, vec3(1.), clamp(lum - .82, 0., .5) * .55); tint = vec4(c, lum);
      gl_Position = vec4(q.x / aspect, q.y, -L.z * .3 - .014 - .045 * step(.25, mix(ca.a, cb.a, step(.5, e))), 1.); float size = unit * k * deep;
      ` + (veil ? `float solid = mix(step(ca.a, .2) * step(.1, dot(na, na)), step(cb.a, .2) * step(.1, dot(nb, nb)), step(.5, e)); gl_PointSize = size * 4.2 * solid * max(0., 1. - w * 2.5) * cover; gl_Position.z += .03; if (gl_PointSize < 1.) gl_Position = vec4(9.);`
      : `gl_PointSize = max(size * (.45 + 1.05 * min(lum, 1.1)), 1.);`) + `
    }`);
  const fs = `precision mediump float; varying vec4 tint; void main() { float r = length(gl_PointCoord - .5), o = smoothstep(.5, .34, r) * min(1., .12 + .95 * tint.a) * smoothstep(.015, .06, tint.a); if (o < .02) discard; gl_FragColor = vec4(tint.rgb * o, o); }`;
  const names = 'ra rb oa ob lamp p aspect unit now cover words bot look who', hide = 'precision mediump float; varying vec4 tint; void main() { if (length(gl_PointCoord - .5) > .5) discard; gl_FragColor = vec4(0.); }';
  const made = Solids.program(gl, vs(false), fs, names), veil = Solids.program(gl, vs(true), hide, names), madeRest = Solids.program(gl, vs(false, true), fs, names), veilRest = Solids.program(gl, vs(true, true), hide, names);
  if (!made || !veil || !madeRest || !veilRest) return fail();
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);

  /* ---------- buffers ---------- */
  const store = {}, jobs = {};
  const send = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  // Place, facing and colour of one dot side by side, 28 bytes each.
  const pack = (d) => { const o = new ArrayBuffer(N * 28), f = new Float32Array(o), h = new Int16Array(o), c = new Uint8Array(o); for (let i = 0; i < N; i++) { for (let k = 0; k < 4; k++) { f[i * 7 + k] = d.a[i * 4 + k]; c[i * 28 + 24 + k] = d.c[i * 4 + k]; } const pulse = d.c[i * 4 + 3] > 190; for (let k = 0; k < 3; k++) { let v = d.n[i * 3 + k]; if (pulse && !k) v -= Math.floor(v); h[i * 14 + 8 + k] = clamp(v, -1, 1) * 32767; } } return send(o); };
  const advance = (name, until) => { if (store[name]) return true; const j = jobs[name] || (jobs[name] = F.job(name, accents[name])); for (;;) { const r = j.next(); if (r.done) { store[name] = pack(r.value); delete jobs[name]; return true; } if (performance.now() > until) return false; } };
  const bufferOf = (name) => { advance(name, Infinity); return store[name]; };
  const slots = (p) => Object.fromEntries(['a', 'b', 'na', 'nb', 'ca', 'cb', 's'].map((n) => [n, gl.getAttribLocation(p, n)])), at = new Map([made, veil, madeRest, veilRest].map((g) => [g, slots(g.p)]));
  const attr = (l, buf, size, type = gl.FLOAT, stride = 0, off = 0) => { if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, type, type !== gl.FLOAT, stride, off); };
  const free = () => { for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); };
  const seed = send(Float32Array.from({ length: N }, rnd));

  /* ---------- where each object sits, and how the dots get there ---------- */
  const accents = {}, info = [];
  stops.forEach((el) => { const hex = getComputedStyle(el).getPropertyValue('--spark').trim(), list = el.dataset.shape.split(' '); list.forEach((shape, i) => { accents[shape] = accents[shape] || [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)); info.push({ el, shape, part: i, of: list.length }); }); });
  const covers = [...document.querySelectorAll('.cover')], after = (a, b) => a.compareDocumentPosition(b) & 4;
  info.forEach((s, i) => { const n = info[i + 1]; s.gap = n && n.el !== s.el ? covers.find((c) => after(s.el, c) && after(c, n.el)) : i === info.length - 1 ? null : undefined; if (!n) s.gap = covers.find((c) => after(s.el, c)); });
  const seat = (s) => { const [x, y, z] = ((small.matches && s.el.dataset.seatSmall) || s.el.dataset.seat || '0 0 .8').split(' ').map(Number); const squat = small.matches && aspect > .7 && !s.el.matches('.hero'); if (squat && s.el.matches('.end')) return [.46 * aspect, .24, z * 1.25]; if (s.shape === 'disc' && inside) return [...inside]; return [x * (small.matches ? aspect : Math.min(aspect, 1.9)), y + (squat ? .06 : 0), z * (squat ? .84 : 1)]; }; // a wide, low window leaves less room above the title
  const GRAIN = { papers: 1.15, agent: 1.2, place: 1.15, cell: 1.2, berry: 1.2, shield: 1.15, robot: 1.3 }; // bigger objects need slightly bigger dots to close their surface
  // Resting angle [x, y], how far it swings, how fast.
  const POSE = { disc: [0, 0, 0, 0], papers: [.06, -.25, .4, .4], agent: [.08, -.1, .5, .4], place: [.34, -.1, .5, .35], shield: [.04, -.15, .45, .4], cell: [.3, 0, 0, .22], berry: [.2, 0, 0, .4], robot: [.06, -.12, .22, .5], scatter: [0, 0, .1, .2], bell: [.42, 0, 0, .14] };
  const pose = (name, t) => { const [x, y, far, fast] = POSE[name] || [.08, -.3, .36, .4], ry = y + (far ? Math.sin(t * fast) * far : t * fast), a = Math.cos(x), b = Math.sin(x), c = Math.cos(ry), d = Math.sin(ry); return [c, b * d, -a * d, 0, a, b, d, -b * c, a * c]; };

  let inside = null, W = 0, H = 0, aspect = 1, ready = false, intro = 0, time = 0, hello = -9, last = 0, drawn = '', drift = null;
  const bot = document.querySelector('.bot'); if (bot) window.dotsHello = () => { hello = time; }; // guide.js greets
  const still = () => calm.matches || root.classList.contains('paused');
  let heavy = 0, fine = 1, met = false;
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75) * fine, w = canvas.clientWidth, h = canvas.clientHeight;
    W = Math.round(w * dpr); H = Math.round(h * dpr); aspect = w / h;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } gl.viewport(0, 0, W, H); drawn = '';
    const nest = document.querySelector('.nest'); if (nest && nest.offsetWidth) { const a = nest.offsetWidth; inside = [((nest.offsetLeft + a / 2) / w * 2 - 1) * aspect, 1 - (nest.offsetTop + a / 2) / h * 2, a * .42 / h * 2]; } // the middle and size of the orb
    const at = bot && info.find((q) => q.shape === 'robot'); if (at) { const [x, y, z] = seat(at); for (const [k, v] of [['x', (x / aspect + 1) * w / 2], ['y', (1 - y) * h / 2], ['z', z * h / 2]]) bot.parentElement.style.setProperty('--bot-' + k, v.toFixed(1) + 'px'); }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const gone = (now - last) / 1000 || 0, dt = Math.min(.05, gone); last = now;
    if (!ready || document.hidden) return;
    const vh = canvas.clientHeight, boxes = new Map(stops.map((el) => [el, el.getBoundingClientRect()])), quiet = still();
    const exact = info.map((s) => { const r = boxes.get(s.el); return r.top + (s.of > 1 ? s.part * (r.height - vh) / (s.of - 1) : 0); });
    drift = drift === null || quiet || Math.abs(scrollY - drift) > vh * 1.5 ? scrollY : drift + (scrollY - drift) * (1 - Math.exp(-dt * 11)); const lag = scrollY - drift; // the journey between two objects glides a touch behind the scroll
    const top = (i) => (info[i - 1] && info[i - 1].gap ? exact[i] : exact[i] + lag);
    let k = 0; while (k < info.length - 1 && top(k + 1) <= 0) k++;
    let A = info[k], B = info[k + 1] || A, p = 0, slide = 0;
    if (A.gap) { // page content follows: ride away with this section, or arrive with the next
      if (B !== A && exact[k + 1] < vh) { if (B.of > 1 && boxes.get(B.el).height < vh * 1.2) B = info[k + B.of]; // no room to travel: show the last object only
        slide = exact[k + 1]; p = quiet ? 1 : .5 + .5 * clamp((vh - slide) / (vh * .9)); A = B; }
      else { slide = Math.min(0, A.gap.getBoundingClientRect().top - vh); B = A; if (slide <= -vh) { if (drawn !== 'none') { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); drawn = 'none'; } return; } }
    } else if (B !== A) { p = clamp((vh - top(k + 1)) / vh * 1.16 - .08); if (quiet) p = p > .5 ? 1 : 0; }
    if (intro >= 1) slow(gone); // hiccups while the page is still loading do not count
    if (!quiet) time += dt;
    intro = quiet ? 1 : Math.min(1, intro + Math.min(gone, .5) / 2.6); // by the clock, so a slow computer waits no longer
    let from = A.shape, to = B.shape, oa = seat(A), ob = seat(B);
    if (intro < 1 && p < .05) { from = 'scatter'; to = A.shape; oa = [0, 0, 1]; ob = seat(A); p = 1 - (1 - intro) ** 2.2; }
    // The robot floats. When the dots have formed it, and when it is greeted, it hops, waves and smiles.
    const formed = (B.shape === 'robot' && p >= 1) || (A.shape === 'robot' && p <= 0 && intro >= 1); if (formed && !met) hello = time; met = formed;
    const g = time - hello, hi = quiet || g > 3.2 ? 0 : Math.min(1, g / .45, (3.2 - g) / .6), ease = hi * hi * (3 - 2 * hi), wink = Math.min(Math.abs((time % 4.3) - 4), g < .5 ? Math.abs(g - .2) : 9), joints = [.09 + (quiet ? 0 : Math.sin(time * .7) * .05) - ease * .17, quiet ? 0 : Math.sin(time * .43) * .22 * (1 - ease), .02 + (quiet ? 0 : Math.sin(time * 1.1) * .05) + ease * .95, quiet ? 1 : clamp(wink / .1, .07)], gaze = [quiet ? 0 : clamp(Math.sin(time * .43) * 1.6, -1) * .07 * (1 - ease), quiet ? 0 : clamp(Math.sin(time * .31 + 1) * 1.6, -1) * .035 * (1 - ease), ease, ease * (1.75 + Math.sin(time * 9) * .32)];
    const rise = quiet ? 0 : Math.sin(time * 1.3) * .035 + ease * .05; if (A.shape === 'robot') oa[1] += rise; if (B.shape === 'robot') ob[1] += rise;
    oa[1] -= slide / vh * 2; ob[1] -= slide / vh * 2;
    // Nothing shows while the dots rest behind the orb, so that is drawn once.
    if (quiet || (from === 'disc' && p <= 0)) { const key = [from, to, p, slide | 0, W, H].join(); if (key === drawn) return; drawn = key; } else drawn = '';
    const ba = bufferOf(from), bb = bufferOf(to), Ra = pose(from, time), Rb = pose(to, time), sway = quiet ? 0 : Math.sin(time * .35) * .16, l = Math.hypot(-.5 + sway, .5, .75), lamp = [(-.5 + sway) / l, .5 / l, .75 / l];
    gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
    const rest = p <= 0 || p >= 1, end = p >= 1;
    const cloud = (g, cover) => { // the veil needs only every second dot, drawn larger
      const U = g.U, s = at.get(g), u8 = gl.UNSIGNED_BYTE, sh = gl.SHORT, m = cover ? 2 : 1, step = 28 * m, one = rest && end ? bb : ba; gl.useProgram(g.p); free();
      attr(s.a, one, 4, gl.FLOAT, step, 0); attr(s.na, one, 3, sh, step, 16); attr(s.ca, one, 4, u8, step, 24);
      if (!rest) { attr(s.b, bb, 4, gl.FLOAT, step, 0); attr(s.nb, bb, 3, sh, step, 16); attr(s.cb, bb, 4, u8, step, 24); attr(s.s, seed, 1, gl.FLOAT, 4 * m, 0); }
      gl.uniformMatrix3fv(U.ra, false, rest && end ? Rb : Ra); gl.uniformMatrix3fv(U.rb, false, Rb); gl.uniform3fv(U.lamp, lamp); gl.uniform3fv(U.oa, rest && end ? ob : oa); gl.uniform3fv(U.ob, ob);
      gl.uniform1f(U.p, p); gl.uniform1f(U.aspect, aspect); gl.uniform1f(U.unit, H * .5 * .0112 * Math.sqrt(27600 / N) * ((GRAIN[from] || 1) * (1 - p) + (GRAIN[to] || 1) * p)); gl.uniform4fv(U.bot, joints); gl.uniform4fv(U.look, gaze); gl.uniform2f(U.who, (rest && end ? to : from) === 'robot' ? 1 : 0, to === 'robot' ? 1 : 0); gl.uniform1f(U.now, time); gl.uniform1f(U.cover, cover); gl.uniform1f(U.words, (oa[0] < 0 ? -1 : 1) * (1 - p) + (ob[0] < 0 ? -1 : 1) * p); gl.drawArrays(gl.POINTS, 0, N / m);
    };
    // First an unseen pass that lets near surfaces hide far ones, then the dots themselves.
    gl.colorMask(false, false, false, false); cloud(rest ? veilRest : veil, 1); gl.colorMask(true, true, true, true);
    gl.depthMask(false); cloud(rest ? madeRest : made, 0);
  }
  // A slower computer gets fewer pixels, not fewer frames.
  const slow = (gone) => { if (gone > .2) return; heavy = Math.max(0, heavy + (gone > .024 ? 1 : -.15)); if (heavy > 24 && fine > .55) { fine -= .15; heavy = 0; size(); } };

  addEventListener('resize', size); small.addEventListener('change', size); calm.addEventListener('change', () => { drawn = ''; });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ready = false; fail(); });
  size(); requestAnimationFrame(frame);
  // Build what is on screen first, the rest in short slices while the page is idle.
  const begin = () => { let k = 0; while (k < info.length - 1 && info[k + 1].el.getBoundingClientRect().top <= innerHeight * .5) k++; bufferOf('scatter'); bufferOf(info[k].shape); ready = true; root.classList.add('dots-on'); const queue = [...info.slice(k), ...info.slice(0, k)].map((s) => s.shape).filter((n) => F.has(n)); const step = () => { while (queue.length && store[queue[0]]) queue.shift(); if (!queue.length) return; advance(queue[0], performance.now() + 5); setTimeout(step, 12); }; step(); };
  begin();
})();

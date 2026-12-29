// A royal pawn made only of micro dots. It turns, its dots drift loose, and the same dots gather as a king, still dots.
// Scrolling is the clock: down is forward, up is back. There is no solid surface: light on each dot gives the pieces their shape.
(() => {
  const root = document.documentElement, home = document.getElementById('promote'), canvas = document.getElementById('piece'); if (!home) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 48rem)').matches, words = home.querySelectorAll('.crown span');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) return;
  const TAU = Math.PI * 2, CELL = phone ? .0215 : .0158;

  /* Outlines, part by part, as [radius, height]. Parts meet in a crisp turned edge. */
  const dome = (r, y, from, to) => Array.from({ length: 14 }, (_, i) => { const a = from + (to - from) * i / 13; return [r * Math.sin(a), y - r * Math.cos(a)]; });
  const PAWN = { top: 2.135, parts: [
    { p: [[0, 0], [.655, 0], [.7, .028], [.705, .065], [.7, .105], [.67, .13]] }, { p: [[.67, .13], [.625, .137], [.612, .165], [.6, .2]] }, { pearls: 30, r: .6, y: [.2, .285] },
    { p: [[.6, .285], [.585, .305], [.555, .37], [.47, .475], [.375, .56], [.31, .63]] }, { p: [[.31, .63], [.348, .642], [.358, .664], [.345, .686], [.3, .7]] },
    { p: [[.3, .7], [.258, .8], [.22, .95], [.203, 1.1], [.212, 1.2], [.25, 1.285]], flutes: 14, deep: .12 }, { p: [[.25, 1.285], [.36, 1.302], [.415, 1.326], [.42, 1.345], [.4, 1.366], [.305, 1.385]] }, { pearls: 20, r: .3, y: [1.385, 1.453] },
    { p: [[.3, 1.453], [.235, 1.468], [.205, 1.49], [.2, 1.53]] }, { p: [[.2, 1.53], [.255, 1.548], [.315, 1.6], [.352, 1.675]], tips: 12, rise: (f) => f * f }, { p: [[.352, 1.675], [.338, 1.672], [.27, 1.6]], tips: 12, rise: (f) => (1 - f) ** 2 }, { p: dome(.335, 1.8, .7, Math.PI) }] };
  const KING = { top: 3.1, parts: [
    { p: [[0, 0], [.83, 0], [.885, .034], [.89, .08], [.885, .13], [.85, .162]] }, { p: [[.85, .162], [.795, .17], [.78, .205], [.768, .25]] }, { pearls: 36, r: .768, y: [.25, .35] },
    { p: [[.768, .35], [.745, .375], [.7, .46], [.59, .61], [.47, .73], [.395, .82]] }, { p: [[.395, .82], [.44, .836], [.452, .864], [.436, .892], [.385, .91]] },
    { p: [[.385, .91], [.325, 1.07], [.275, 1.32], [.254, 1.58], [.263, 1.74], [.31, 1.86]], flutes: 14, deep: .12 }, { p: [[.31, 1.86], [.45, 1.88], [.512, 1.912], [.518, 1.938], [.495, 1.966], [.365, 1.99]] }, { pearls: 24, r: .36, y: [1.99, 2.068] },
    { p: [[.36, 2.068], [.29, 2.086], [.264, 2.112], [.262, 2.15]] }, { p: [[.262, 2.15], [.272, 2.27], [.312, 2.46], [.38, 2.64], [.435, 2.735]] }, { p: [[.435, 2.735], [.468, 2.747], [.476, 2.765], [.466, 2.783], [.43, 2.792]] }, { pearls: 28, r: .418, y: [2.792, 2.852] },
    { p: [[.418, 2.852], [.385, 2.89], [.29, 2.935], [.17, 2.962], [.09, 2.975]] },
    { p: [[.09, 2.975], [.078, 2.99], [.108, 3.02], [.112, 3.045], [.085, 3.082], [.04, 3.098], [0, 3.1]] }] };
  const curve = (pts, n) => { // a smooth line through the points, n + 1 of them evenly spaced
    const fine = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 24; k++) { const t = k / 24, [a, b, c, d] = [-1, 0, 1, 2].map((j) => pts[Math.max(0, Math.min(pts.length - 1, i + j))]); fine.push([0, 1].map((x) => .5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t))); }
    fine.push(pts[pts.length - 1]); const len = [0]; for (let i = 1; i < fine.length; i++) len.push(len[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
    let j = 0; const out = Array.from({ length: n + 1 }, (_, i) => { const want = len[len.length - 1] * i / n; while (j < len.length - 2 && len[j + 1] < want) j++; const f = (want - len[j]) / (len[j + 1] - len[j] || 1); return [0, 1].map((x) => Math.max(0, fine[j][x] + (fine[j + 1][x] - fine[j][x]) * f)); }); out.long = len[len.length - 1]; return out;
  };
  // Where a part's surface is, at f along its outline and angle a around it: [radius, height].
  const surface = (part) => {
    if (part.pearls) { const [y0, y1] = part.y, b = (y1 - y0) / 2; return { long: Math.PI * b, at: (f, a) => [part.r + b * 1.05 * Math.sin(Math.PI * f) * Math.abs(Math.sin(part.pearls * a / 2)) ** .55, y0 + b - b * Math.cos(Math.PI * f)] }; }
    const line = curve(part.p, 200); return { long: line.long, at: (f, a) => { const x = Math.min(199.999, Math.max(0, f * 200)), i = x | 0, k = x - i; let r = line[i][0] + (line[i + 1][0] - line[i][0]) * k, y = line[i][1] + (line[i + 1][1] - line[i][1]) * k;
      if (part.flutes) r *= 1 - part.deep * Math.min(1, Math.sin(Math.PI * f) * 1.7) * Math.abs(Math.sin(part.flutes * a / 2)); if (part.tips) { const c = Math.cos(part.tips * a), w = part.rise(f); r *= 1 + .05 * w * c; y += .042 * w * c; } return [r, y]; } };
  };
  const normal = (s, f, a) => { const e = .004, f0 = Math.max(0, f - e), f1 = Math.min(1, f + e), [r0, y0] = s.at(f0, a), [r1, y1] = s.at(f1, a), d = .006, r = s.at(f, a), p = s.at(f, a + d), q = s.at(f, a - d), dr = r1 - r0, dy = y1 - y0, tr = (p[0] - q[0]) / (2 * d), ty = (p[1] - q[1]) / (2 * d); // in the frame (outward, around, up)
    const n = [r[0] * dy, dr * ty - dy * tr, -dr * r[0]], l = Math.hypot(...n); return l < 1e-9 ? [0, 0, y0 > .5 ? 1 : -1] : n.map((v) => v / l); };
  const make = ({ parts, top }, cell) => { // dots spread evenly over the piece, each row staggered and a little loose so no grid shows
    const dots = [], off = () => (Math.random() - .5) * .7;
    for (const part of parts) { const s = surface(part), k = Math.max(2, Math.round(s.long / cell));
      for (let i = 0; i < k; i++) { const n = Math.max(3, Math.round(TAU * s.at((i + .5) / k, .11)[0] / cell)); for (let j = 0; j < n; j++) { const f = (i + .5 + off()) / k, a = (j + .5 + (i % 2) / 2 + off()) / n * TAU, [r, y] = s.at(f, a); dots.push([r, a, y, ...normal(s, f, a), y / top, a]); } } }
    return dots;
  };

  /* When each dot lets go and lands, as parts of the whole journey M */
  const CLOCK = `
  float leaves(float h, float a) { return .09 + .20 * (1. - h) + .003 * sin(a * 3. + h * 9.); }
  float lands(float h, float a) { return .63 + .20 * h + .003 * sin(a * 3. + h * 7.); }`;
  const DOTS = `#version 300 es
  precision highp float; in vec3 pa, na, pb, nb; in vec4 when; in float seed; uniform mat4 cam; uniform vec3 eye; uniform float M, turn, px, now; out float vL, vA;` + CLOCK + `
  void main() {
    float go = leaves(when.x, when.y), end = lands(when.z, when.w), u = clamp((M - go) / (end - go), 0., 1.), e = u * u * u * (u * (u * 6. - 15.) + 10.), w = sin(3.14159 * e), g = fract(seed * 57.31), k = fract(seed * 913.7);
    float loose = g > .86 ? .25 + (g - .86) * 6. : .05 + g * .07; // most dots keep the shape, a few drift wide
    float halo = smoothstep(.975, 1., g) * (.5 + .5 * sin(now * .7 + seed * 90.)) * .16; // at rest a handful hover just off the surface
    float r = mix(pa.x, pb.x, e) + w * loose + halo, a = mix(pa.y, pb.y, e) + 6.2831853 * e + turn, y = mix(pa.z, pb.z, e) + w * (seed - .5) * (g > .86 ? .9 : .10) + sin(now * 1.3 + seed * 60.) * (.0015 + .012 * w);
    vec3 n = normalize(mix(na, nb, e) + 1e-4), P = vec3(cos(a) * r, y, sin(a) * r), N = vec3(n.x * cos(a) - n.y * sin(a), n.z, n.x * sin(a) + n.y * cos(a)), V = normalize(eye - P);
    float f = dot(N, V), key = max(dot(N, normalize(vec3(-.6, .65, .62))), 0.), side = max(dot(N, normalize(vec3(.95, .1, .1))), 0.), shine = pow(max(dot(reflect(-V, N), normalize(vec3(-.6, .65, .62))), 0.), 14.);
    vL = .15 + key * .76 + side * side * .30 + shine * .5 + (k - .5) * .16; vL = f > 0. ? vL : vL * .5; vL = mix(vL, .95, g > .86 ? w * .8 : w * .15);
    vA = mix(mix(.07, 1., smoothstep(-.12, .10, f) * smoothstep(-.4, -.12, dot(vec3(cos(a), 0., sin(a)), V))), 1., max(smoothstep(0., .5, w), step(.02, halo))); // the far side stays faint until the dots fly
    gl_Position = cam * vec4(P, 1.); gl_PointSize = max(1.3, px / gl_Position.w * (.85 + k * .3));
  }`;
  const DOT = `#version 300 es
  precision highp float; in float vL, vA; out vec4 o; void main() { float d = length(gl_PointCoord - .5) * 2., a = 1. - smoothstep(.6, 1., d); if (a < .15) discard; o = vec4(mix(vec3(.16, .25, .45), vec3(1.), smoothstep(.05, .9, vL)), 1.) * a * vA; }`;
  const FLOOR = `#version 300 es
  in vec2 at; uniform mat4 cam; out vec2 v; void main() { v = at * 3.4; gl_Position = cam * vec4(v.x, -.004, v.y, 1.); }`;
  const POOL = `#version 300 es
  precision highp float; in vec2 v; uniform float M, foot; out vec4 o;
  void main() { float d = length(v), l = exp(-dot(v - vec2(.35, -.1), v - vec2(.35, -.1)) * .95) * .34, s = 1. - smoothstep(foot * .8, foot * 1.75, length(v - vec2(.16, -.05))); float r = clamp((M - .84) / .16, 0., 1.), ring = exp(-pow((d - foot - r * 2.1) * 9., 2.)) * sin(r * 3.1416) * .55;
    vec3 c = vec3(.20, .34, .66) * l * (1. - s * .92) + vec3(.44, .62, 1.) * ring; o = vec4(c, max(max(c.r, c.g), c.b) + s * .35 * step(foot * .5, d)); }`;
  const build = (vs, fs) => { const p = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
  const mesh = (prog, attrs, data) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); const all = attrs.reduce((n, x) => n + x[1], 0) * 4; let o = 0; for (const [name, size] of attrs) { const l = gl.getAttribLocation(prog.p, name); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, all, o); } o += size * 4; } gl.bindVertexArray(null); return { vao, n: data.length / (all / 4) }; };

  // The cross: a flared outline with a bevelled edge.
  const plus = [[-.045, 0], [.045, 0], [.04, .17], [.15, .145], [.15, .275], [.04, .25], [.065, .41], [-.065, .41], [-.04, .25], [-.15, .275], [-.15, .145], [-.04, .17]];
  const D = .055, SEAT = 3.075;
  const prog = { dots: build(DOTS, DOT), floor: build(FLOOR, POOL) }, king = make(KING, CELL), fit = CELL * Math.sqrt(make(PAWN, CELL).length / king.length);
  const inPlus = (x, y) => { let k = false; for (let i = 0, j = 11; i < 12; j = i++) { const [a, b] = plus[i], [c, d] = plus[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) k = !k; } return k; };
  const onCross = (x, y, z, nx, ny, nz) => { const a = Math.atan2(z, x), c = Math.cos(a), q = Math.sin(a); king.push([Math.hypot(x, z), (a + TAU) % TAU, y + SEAT, nx * c + nz * q, nz * c - nx * q, ny, 1 + .1 * y, 0]); }, C = CELL * .85;
  for (let i = -14; i < 14; i++) for (let j = 0; j < 34; j++) { const x = (i + .5 + (j % 2) / 2) * C, y = (j + .5) * C; if (inPlus(x, y)) for (const z of [1, -1]) onCross(x, y, D * z, 0, 0, z); }
  plus.forEach(([x, y], i) => { const [u, v] = plus[(i + 1) % 12], l = Math.hypot(u - x, v - y), n = Math.max(1, Math.round(l / C)); for (let j = 0; j < n; j++) for (let k = 0; k < 6; k++) { const t = (j + .5) / n; onCross(x + (u - x) * t, y + (v - y) * t, D * ((k + .5) / 3 - 1), (v - y) / l, (x - u) / l, 0); } });
  const pawn = make(PAWN, fit); // a finer spread on the smaller piece, so both use the same number of dots
  // Pair the dots: slice both pieces by height, then match around the circle, so neighbours travel together.
  const slices = (list, n) => { const s = [...list].sort((a, b) => a[2] - b[2]); return Array.from({ length: n }, (_, i) => s.slice(s.length * i / n | 0, s.length * (i + 1) / n | 0).sort((a, b) => a[1] - b[1])); };
  const A = slices(pawn, 60), B = slices(king, 60), pairs = []; B.forEach((slice, i) => slice.forEach((b, j) => { const a = A[i][j * A[i].length / slice.length | 0]; let t = b[1]; while (t - a[1] > Math.PI) t -= TAU; while (t - a[1] < -Math.PI) t += TAU; pairs.push(...a.slice(0, 6), b[0], t, ...b.slice(2, 6), a[6], a[7], b[6], b[7], Math.random()); }));
  const G = { dots: mesh(prog.dots, [['pa', 3], ['na', 3], ['pb', 3], ['nb', 3], ['when', 4], ['seed', 1]], pairs), floor: mesh(prog.floor, [['at', 2]], [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]) };

  /* Camera and drawing */
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.min(1, Math.max(0, v)), soft = (t) => t * t * (3 - 2 * t);
  const camera = (eye, to, wide, side) => { const f = [0, 1, 2].map((i) => to[i] - eye[i]), l = Math.hypot(...f); f.forEach((v, i) => { f[i] = v / l; }); const rl = Math.hypot(f[2], f[0]), r = [-f[2] / rl, 0, f[0] / rl], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], d = (a) => a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2], S = 1 / Math.tan(.5 * .5), X = S / wide, zn = .5, zf = 40, A = (zf + zn) / (zn - zf), B = 2 * zf * zn / (zn - zf);
    const v = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -d(r), -d(u), d(f), 1], out = new Float32Array(16); for (let c = 0; c < 4; c++) { const [x, y, z, w] = v.slice(c * 4, c * 4 + 4); out.set([x * X - z * side, y * S, z * A + w * B, -z], c * 4); } return out; };
  let w = 0, h = 0, dpr = 1, fine = 1, slow = 0; const size = () => { dpr = Math.min(devicePixelRatio || 1, phone ? 2 : 1.5) * fine; w = Math.round(canvas.clientWidth * dpr); h = Math.round(canvas.clientHeight * dpr); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  const draw = (m, turn, now, lift) => {
    size(); if (!w || !h) return; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const g = soft(clamp((m - .2) / .6)), back = mix(7.1, 9.0, g) * Math.max(1, .74 * h / w), eye = [0, mix(1.95, 2.35, g) + lift, back], cam = camera(eye, [0, mix(1.05, 1.62, g), 0], w / h, 0);
    const use = (p) => { gl.useProgram(p.p); gl.uniformMatrix4fv(p.u('cam'), false, cam); gl.uniform1f(p.u('M'), m); gl.uniform1f(p.u('turn'), turn); gl.uniform3f(p.u('eye'), ...eye); };
    const put = (x, kind) => { gl.bindVertexArray(x.vao); gl.drawArrays(kind, 0, x.n); };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); use(prog.floor); gl.uniform1f(prog.floor.u('foot'), mix(.7, .89, g)); put(G.floor, gl.TRIANGLES);
    gl.enable(gl.DEPTH_TEST); use(prog.dots); gl.uniform1f(prog.dots.u('px'), .68 * mix(fit, CELL, g) * h * .5 / Math.tan(.25)); gl.uniform1f(prog.dots.u('now'), now); put(G.dots, gl.POINTS);
  };

  /* Scroll */
  let p = null, near = false, before = 0;
  new IntersectionObserver((e) => { near = e[0].isIntersecting; }, { rootMargin: '10% 0px' }).observe(home);
  const place = () => { const r = home.getBoundingClientRect(); return -r.top / (r.height - innerHeight); };
  const still = () => { root.classList.remove('live'); root.classList.add('still'); draw(1, Math.PI * 6, 0, 0); };
  const frame = (now) => {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - before) / 1000); before = now; if (calm.matches || !near) { p = null; return; }
    slow = Math.max(0, slow + (dt > .024 ? 1 : -.12)); if (slow > 12 && fine > .6) { fine -= .15; slow = 0; } // a slower computer gets fewer pixels, not fewer frames
    const goal = Math.max(-.4, Math.min(1.4, place())), quiet = root.classList.contains('paused'); p = p === null ? goal : p + (goal - p) * (1 - Math.exp(-dt * 7));
    const m = clamp((p - .06) / .84), sway = quiet ? 0 : Math.sin(now / 1900) * .16;
    draw(m, p * Math.PI * 6 + sway, now / 1000, 0);
    const s = soft(clamp((m - .34) / .34)); words[0].style.transform = `translate3d(${(-s * 115).toFixed(2)}vw, 0, 0)`; words[1].style.transform = `translate3d(${((1 - s) * 115).toFixed(2)}vw, 0, 0)`;
  };
  const mode = () => { if (calm.matches) still(); else { root.classList.remove('still'); root.classList.add('live'); } };
  mode(); calm.addEventListener('change', mode); addEventListener('resize', () => { if (calm.matches) still(); }); canvas.addEventListener('webglcontextlost', () => { root.classList.remove('live', 'still'); }); requestAnimationFrame(frame);
})();

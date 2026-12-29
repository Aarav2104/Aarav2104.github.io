// Solid 3D pieces shared by the portrait and the closing screen: a pair of spectacles and a chess knight.
// A mesh is { v: [x, y, z, nx, ny, nz, ...], i: [triangles] }. y is up and z comes towards you.
window.Solids = (() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mesh = () => ({ v: [], i: [] });

  // Smooth curve through points of any dimension.
  function curve(p, closed, n = 6) {
    const L = p.length, at = (i) => (closed ? p[(i + L) % L] : p[clamp(i, 0, L - 1)]), out = [];
    for (let i = 0; i < (closed ? L : L - 1); i++) for (let k = 0; k < n; k++) {
      const t = k / n, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
    if (!closed) out.push(p[L - 1].slice());
    return out;
  }

  // Sweep an oval along a path. Each point is x, y, z, radius across, radius along `ref`.
  function sweep(m, path, ref, closed, sides = 12) {
    const base = m.v.length / 6, n = path.length;
    path.forEach((p, k) => {
      const t = unit(sub(path[closed ? (k + 1) % n : Math.min(n - 1, k + 1)], path[closed ? (k - 1 + n) % n : Math.max(0, k - 1)]));
      const u = unit(cross(t, ref)), w = cross(u, t);
      for (let s = 0; s < sides; s++) {
        const a = s / sides * TAU, c = Math.cos(a), d = Math.sin(a), pw = (x) => Math.sign(x) * Math.abs(x) ** .7; // slightly squared, like cut acetate
        const nrm = unit([0, 1, 2].map((j) => u[j] * c / p[3] + w[j] * d / p[4]));
        m.v.push(...[0, 1, 2].map((j) => p[j] + u[j] * pw(c) * p[3] + w[j] * pw(d) * p[4]), ...nrm);
      }
    });
    for (let k = 0; k < (closed ? n : n - 1); k++) for (let s = 0; s < sides; s++) {
      const a = base + k * sides + s, b = base + k * sides + (s + 1) % sides, c = base + ((k + 1) % n) * sides + s, d = base + ((k + 1) % n) * sides + (s + 1) % sides;
      m.i.push(a, b, c, b, d, c);
    }
    if (!closed) for (const k of [0, n - 1]) { const at = m.v.length / 6, t = unit(sub(path[k], path[k ? n - 2 : 1])); m.v.push(...path[k].slice(0, 3), ...t); for (let s = 0; s < sides; s++) m.i.push(at, base + k * sides + s, base + k * sides + (s + 1) % sides); }
  }

  /* The spectacles, measured in the photograph's own pixels: x, y as printed, z away from the camera. */
  const HEAD = { x: 270, y: 313, z: 62, s: 299 };
  const toHead = (x, y, z) => [(x - HEAD.x) / HEAD.s, (HEAD.y - y) / HEAD.s, (HEAD.z - z) / HEAD.s];
  function specs() {
    const left = [[181, 198], [201, 195.5], [222, 196], [242, 198.5], [257, 204.5], [262, 220], [257, 237], [246, 250], [225, 257.5], [204, 255], [190, 243], [183, 221]];
    const right = [[287.5, 206], [303, 199], [325, 196.5], [347, 196], [363, 198.5], [366, 217], [360, 240], [346, 253.5], [320, 258], [301, 250], [291, 236], [287, 221]];
    const front = (x, y) => -37 + ((x - 273) / 100) ** 2 * 24 + (y - 226) * .1, r = 1 / HEAD.s;
    const frame = mesh(), glass = mesh();
    for (const lens of [left, right]) {
      const ring = curve(lens, true, 6), top = (y) => clamp((236 - y) / 40);
      sweep(frame, ring.map(([x, y]) => [...toHead(x, y, front(x, y)), (1.9 + 1.7 * top(y)) * r, 3.1 * r]), [0, 0, 1], true);
      const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cy = ring.reduce((s, p) => s + p[1], 0) / ring.length, at = glass.v.length / 6, steps = 6;
      for (let k = 0; k <= steps; k++) for (const [x, y] of ring) { const f = k / steps, a = cx + (x - cx) * f, b = cy + (y - cy) * f, dome = 5 * (1 - f * f); glass.v.push(...toHead(a, b, front(a, b) - dome), ...unit([(a - cx) / 70, (cy - b) / 70, 1])); }
      const n = ring.length; for (let k = 0; k < steps; k++) for (let s = 0; s < n; s++) { const a = at + k * n + s, b = at + k * n + (s + 1) % n; glass.i.push(a, b, a + n, b, b + n, a + n); }
    }
    const bar = (pts, ref, w, h) => sweep(frame, curve(pts.map(([x, y, z, k = 1]) => [...toHead(x, y, z), w * r * k, h * r * k]), false, 7), ref, false);
    bar([[258, 209, -36], [266, 205.5, -39], [274.5, 204.5, -40], [283, 206, -39], [291, 210, -36]], [0, 0, 1], 3.2, 3);
    for (const d of [-1, 1]) {
      const X = (o) => 273.5 + d * o; // hinge, then the arm, over the ear and down behind it
      bar([[X(88), 201, -17], [X(97), 200, -14], [X(103), 200, -5]], [0, 1, 0], 3, 5);
      bar([[X(103), 200, -7], [X(106.5), 200, 12], [X(110), 201, 45], [X(111.5), 203, 76], [X(107), 207, 98, .95], [X(98), 216, 114, .85], [X(92), 230, 122, .8]], [0, 1, 0], 1.9, 3.7);
    }
    return { frame, glass };
  }

  /* The knight: an outline given depth by its distance to the edge, standing on a turned base. */
  let cached;
  function knight() {
    if (cached) return cached;
    const S = 220, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true });
    x.scale(S / 45, S / 45); x.fill(new Path2D('M22 9.200c10.800 1 16 8.500 15.600 29.800H15.400c0-9 9.600-6.500 7.600-21M24 18c.38 2.910-5.550 7.370-8 9-3 2-2.820 4.340-5 4-1.042-.94 1.410-3.040 0-3-1 0 .19 1.230-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.890-1.900 2-3.500c-.73-.994-.5-2-.5-3 1-1 3 2.500 3 2.500h2s.78-1.992 2.500-3c1 0 1 3 1 3'));
    const a = x.getImageData(0, 0, S, S).data, INF = 1e9;
    // Exact distance to the nearest pixel of the other kind, one axis at a time.
    const pass = (f, n) => { const d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1); let k = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < n; q++) { let s; do { s = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k > -1); v[++k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } return d; };
    const edt = (inside) => { const g = new Float64Array(S * S); for (let i = 0; i < S * S; i++) g[i] = (a[i * 4 + 3] > 127) === inside ? 0 : INF; for (let i = 0; i < S; i++) { const col = pass(Float64Array.from({ length: S }, (_, j) => g[j * S + i]), S); for (let j = 0; j < S; j++) g[j * S + i] = col[j]; } for (let j = 0; j < S; j++) g.set(pass(g.slice(j * S, j * S + S), S), j * S); return g.map(Math.sqrt); };
    const out = edt(false), inn = edt(true); let D = Float64Array.from(out, (v, i) => v - inn[i]);
    for (let k = 0; k < 3; k++) { const e = D.slice(); for (let j = 1; j < S - 1; j++) for (let i = 1; i < S - 1; i++) { const o = j * S + i; e[o] = (D[o] * 4 + (D[o - 1] + D[o + 1] + D[o - S] + D[o + S]) * 2 + D[o - S - 1] + D[o - S + 1] + D[o + S - 1] + D[o + S + 1]) / 16; } D = e; }
    const K = 45 / S / 16, sd = (px, py) => { const i = clamp((px * 16 + 26.5) / 45 * S - .5, 0, S - 2), j = clamp((26 - py * 16) / 45 * S - .5, 0, S - 2), p = i | 0, q = j | 0, f = i - p, g = j - q, o = q * S + p; return ((D[o] * (1 - f) + D[o + 1] * f) * (1 - g) + (D[o + S] * (1 - f) + D[o + S + 1] * f) * g) * K; };
    const seg = (px, py, p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((px - p[0]) * dx + (py - p[1]) * dy) / (dx * dx + dy * dy)); return Math.hypot(px - p[0] - dx * t, py - p[1] - dy * t); };
    const thick = (px, py) => {
      const d = sd(px, py); if (d <= 0) return 0;
      const low = clamp((.35 - py) / 1.1), T = .27 + .36 * low * low, R = .3 + .36 * low, h = T * Math.sqrt(1 - (1 - Math.min(1, d / R)) ** 2);
      const eye = Math.hypot(px + .73, py - .66), jaw = seg(px, py, [-1.02, -.02], [-.7, .13]), cheek = Math.abs(Math.hypot(px + .33, py - .42) - .36), back = clamp(1 - d / .3) * clamp((px + .25) * 3) * clamp((py + .55) * 3);
      return h - .045 * Math.exp(-((eye / .055) ** 2)) + .03 * Math.exp(-(((eye - .1) / .05) ** 2)) - .05 * Math.exp(-((jaw / .035) ** 2)) - (px > -.5 && py < .5 && py > -.1 ? .03 * Math.exp(-((cheek / .04) ** 2)) : 0) + back * .035 * Math.sin((py * 1.0 - px * .55) * 30);
    };
    const m = mesh(), G = 120, W = 2.9, id = new Map(), e = .004;
    const put = (i, j, side) => {
      const key = side * G * G * 4 + j * (G + 1) + i; if (id.has(key)) return id.get(key);
      let px = i / G * W - 1.5, py = 1.3 - j / G * W; let d = sd(px, py); const gx = (sd(px + e, py) - sd(px - e, py)) / (2 * e), gy = (sd(px, py + e) - sd(px, py - e)) / (2 * e), gl = gx * gx + gy * gy || 1;
      if (d < W / G * .5) { px -= gx * d / gl; py -= gy * d / gl; d = 0; } // pull ragged edges onto the outline
      const h = d <= 0 ? 0 : thick(px, py), q = Math.max(d, .012), nx = d <= 0 ? -gx : -(thick(px + e, py) - thick(px - e, py)) / (2 * e), ny = d <= 0 ? -gy : -(thick(px, py + e) - thick(px, py - e)) / (2 * e);
      m.v.push(px, py, h * side, ...unit([nx, ny, d <= 0 ? .0 : side * (q > 0 ? 1 : 0)])); const n = m.v.length / 6 - 1; id.set(key, n); return n;
    };
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const px = (i + .5) / G * W - 1.5, py = 1.3 - (j + .5) / G * W; if (py < -.74 || sd(px, py) <= 0) continue; for (const s of [1, -1]) { const p = put(i, j, s), q = put(i + 1, j, s), r = put(i, j + 1, s), t = put(i + 1, j + 1, s); m.i.push(p, q, r, q, t, r); } }
    // Collar, stem and foot, turned on a lathe.
    const prof = curve([[0, -.6], [.52, -.61], [.62, -.66], [.63, -.72], [.55, -.78], [.56, -.84], [.7, -.96], [.79, -1.06], [.81, -1.14], [.86, -1.19], [.86, -1.3], [.8, -1.34], [0, -1.35]], false, 5), T = 56, at = m.v.length / 6;
    prof.forEach((p, k) => { const q = prof[Math.min(prof.length - 1, k + 1)], o = prof[Math.max(0, k - 1)], nr = -(q[1] - o[1]), ny = q[0] - o[0], l = Math.hypot(nr, ny) || 1; for (let s = 0; s < T; s++) { const t = s / T * TAU; m.v.push(Math.cos(t) * Math.max(0, p[0]) , p[1], Math.sin(t) * Math.max(0, p[0]), Math.cos(t) * nr / l, ny / l, Math.sin(t) * nr / l); } });
    for (let k = 0; k < prof.length - 1; k++) for (let s = 0; s < T; s++) { const p = at + k * T + s, q = at + k * T + (s + 1) % T; m.i.push(p, q, p + T, q, q + T, p + T); }
    return (cached = m);
  }

  // n random points spread evenly over a mesh, with their normals.
  function sample(m, n) {
    const T = m.i.length / 3, sum = new Float64Array(T); let total = 0; const P = (k) => [m.v[k * 6], m.v[k * 6 + 1], m.v[k * 6 + 2]];
    for (let t = 0; t < T; t++) { const [a, b, c] = [P(m.i[t * 3]), P(m.i[t * 3 + 1]), P(m.i[t * 3 + 2])]; total += Math.hypot(...cross(sub(b, a), sub(c, a))); sum[t] = total; }
    return Array.from({ length: n }, () => { const r = Math.random() * total; let lo = 0, hi = T - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (sum[mid] < r) lo = mid + 1; else hi = mid; } let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const k = [0, 1, 2].map((j) => m.i[lo * 3 + j] * 6); return Array.from({ length: 6 }, (_, j) => m.v[k[0] + j] * (1 - u - v) + m.v[k[1] + j] * u + m.v[k[2] + j] * v); });
  }

  const upload = (gl, m) => { const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i), gl.STATIC_DRAW); return { v, i, n: m.i.length }; };
  const program = (gl, vs, fs, names) => {
    const make = (type, src) => { const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); return sh; }, p = gl.createProgram();
    gl.attachShader(p, make(gl.VERTEX_SHADER, vs)); gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('3D:', gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s))); return null; }
    const U = {}; for (const n of names.split(' ')) U[n] = gl.getUniformLocation(p, n); return { p, U };
  };
  return { specs, knight, sample, curve, upload, program, HEAD };
})();

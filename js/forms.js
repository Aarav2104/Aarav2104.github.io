// The objects the dots become. Every form is a list of parts, and every part is a small function that returns one dot:
// [x, y, z,  nx, ny, nz,  colour, tone, glow]
// tone is how pale the material is (below zero: lit from both sides). glow 0 is lit by the lamp, .5 is a steady light, 1 is a light that travels, with its phase in nx.
window.Forms = (N) => {
  // Plain chance leaves clumps and holes. While dots are being placed, each number comes from an even sequence instead: one step per dot, one column per question asked.
  const STEP = [.7548776662, .5698402910, .4142135624, .7320508076, .2360679775, .6457513111, .3166247904, .6055512755]; let live = false, nth = 0, ask = 0;
  const rnd = () => { if (!live || ask > 7) return Math.random(); const v = .5 + nth * STEP[ask++] + (Math.random() - .5) * .8 / Math.sqrt(nth + 30); return v - Math.floor(v); };
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5, pick = (l) => l[(rnd() * l.length) | 0], mix = (a, b, t) => a + (b - a) * t, blend = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const unit = (a) => { const l = hyp(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const ball = () => { const z = rnd() * 2 - 1, a = rnd() * TAU, q = Math.sqrt(1 - z * z); return [q * cos(a), z, q * sin(a)]; };
  const fib = (i, n) => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [q * cos(a), y, q * sin(a)]; };

  // Every object has one colour, its section's. The robot is white with neon blue lights.
  const C = { ice: [219, 230, 248], gold: [228, 186, 108], neon: [96, 222, 255] };

  /* ---------- tools ---------- */
  const mixOf = (parts) => { const sum = parts.reduce((s, p) => s + p[0], 0); let at = 0; const ends = parts.map((p) => (at += p[0] / sum)); const count = parts.map(() => 0); let turn = 0; return (t = (turn++ * .6180339887) % 1) => { let k = 0; while (k < ends.length - 1 && t >= ends[k]) k++; nth = count[k]++; ask = 0; return parts[k][1](); }; };
  const place = (f, pos, k = 1, rx = 0, ry = 0, rz = 0) => { const a = cos(rx), b = sin(rx), c = cos(ry), d = sin(ry), e = cos(rz), g = sin(rz); const turn = (x, y, z) => { let u = x * e - y * g, v = x * g + y * e; const v2 = v * a - z * b, w = v * b + z * a; return [u * c + w * d, v2, w * c - u * d]; }; return () => { const p = f(), q = turn(p[0], p[1], p[2]), n = p[8] ? [p[3], p[4], p[5]] : turn(p[3], p[4], p[5]); return [q[0] * k + pos[0], q[1] * k + pos[1], q[2] * k + pos[2], n[0], n[1], n[2], p[6], p[7], p[8]]; }; };
  const orb = (r, col, tone = .85, glow = 0) => () => { const d = ball(); return [d[0] * r, d[1] * r, d[2] * r, d[0], d[1], d[2], col, tone, glow]; };
  // A pipe along a path; light can run through it.
  const pipe = (path, r, col, tone = .8, glow = 0, waves = 1, shift = 0) => () => { const t = rnd(), p = path(t), q = path(t < .99 ? t + .01 : t - .01), d = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), u = unit(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), v = cross(u, d), a = rnd() * TAU, c = cos(a), s = sin(a), R = typeof r === 'function' ? r(t) : r, n = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]; return [p[0] + n[0] * R, p[1] + n[1] * R, p[2] + n[2] * R, ...(glow ? [t * waves + shift, 0, 0] : n), typeof col === 'function' ? col(t) : col, tone, glow]; };
  const bez = (a, b, c, d) => (t) => { const u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1, 2].map((i) => a[i] * w[0] + b[i] * w[1] + c[i] * w[2] + d[i] * w[3]); };
  const hoop = (R, r, col, tone, glow = 0, waves = 3) => pipe((t) => [cos(t * TAU) * R, 0, sin(t * TAU) * R], r, col, tone, glow, waves);
  const sheetOf = (w, h, paint) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); paint(x); return x.getImageData(0, 0, w, h).data; };
  const line = (x, w, ...p) => { x.lineWidth = w; x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(...q) : x.moveTo(...q))); x.stroke(); };
  const ring = (x, w, a, b, q, from = 0, to = TAU) => { x.lineWidth = w; x.beginPath(); x.arc(a, b, q, from, to); x.stroke(); };
  const disc = (x, a, b, q) => { x.beginPath(); x.arc(a, b, q, 0, TAU); x.fill(); };
  const puff = (x, dy) => { disc(x, 7, 11 + dy, 4); disc(x, 12, 8 + dy, 5.2); disc(x, 17.4, 11.2 + dy, 3.8); x.fillRect(7, 10 + dy, 10.4, 5); };

  // A solid turned on a lathe: [radius, height] points from top to bottom, rounded between them. paint(point, angle) gives tone, glow and colour.
  const even = (list) => { const ends = []; let sum = 0; for (const v of list) ends.push(sum += v); return (t) => { t *= sum; let a = 0, b = ends.length - 1; while (a < b) { const m = (a + b) >> 1; if (ends[m] < t) a = m + 1; else b = m; } return [a, 1 - (ends[a] - t) / (list[a] || 1)]; }; };
  const lathe = (pts, col, paint = () => [.85], deep = 1) => {
    const P = (i) => pts[clamp(i, 0, pts.length - 1)], path = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 14; k++) { const t = k / 14, q = [P(i - 1), P(i), P(i + 1), P(i + 2)]; path.push([0, 1].map((c) => .5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * t + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * t * t + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * t * t * t))); } path.push(pts[pts.length - 1]);
    const find = even(path.slice(1).map((q, i) => hyp(q[0] - path[i][0], q[1] - path[i][1]) * Math.max(.002, q[0] + path[i][0])));
    return () => { const [i, f] = find(rnd()), a = rnd() * TAU, u = path[i], v = path[i + 1], r = Math.max(0, mix(u[0], v[0], f)), n = unit([-(v[1] - u[1]) * cos(a), v[0] - u[0], -(v[1] - u[1]) * sin(a) / deep]), p = [r * cos(a), mix(u[1], v[1], f), r * sin(a) * deep], [tone, glow = 0, c = col] = paint(p, a); return [...p, ...n, c, tone, glow]; };
  };
  // A box with soft corners; m is how square it is. Dots are thinned where the surface is close, so they lie evenly.
  const soft = (a, b, c, m, col, paint = () => [.85]) => {
    const at = (d) => { const s = [Math.abs(d[0]) / a, Math.abs(d[1]) / b, Math.abs(d[2]) / c], r = (s[0] ** m + s[1] ** m + s[2] ** m) ** (-1 / m), n = unit([Math.sign(d[0]) * (s[0] * r) ** (m - 1) / a, Math.sign(d[1]) * (s[1] * r) ** (m - 1) / b, Math.sign(d[2]) * (s[2] * r) ** (m - 1) / c]); return [r, n, r * r / (n[0] * d[0] + n[1] * d[1] + n[2] * d[2])]; };
    let top = 0; for (let i = 0; i < 4000; i++) top = Math.max(top, at(fib(i, 4000))[2]);
    return () => { let d, s, k = 0; do { d = ball(); s = at(d); } while (rnd() * top > s[2] && k++ < 60); const p = d.map((v) => v * s[0]), [tone, glow = 0, q = col, lift = 0] = paint(p, s[1]); return [p[0] + s[1][0] * lift, p[1] + s[1][1] * lift, p[2] + s[1][2] * lift, ...s[1], q, tone, glow]; };
  };
  // A disc that faces the viewer.
  const plate = (r, z, col, tone, glow = 0) => () => { const q = Math.sqrt(rnd()) * r, a = rnd() * TAU; return [cos(a) * q, sin(a) * q, z, 0, 0, 1, col, tone, glow]; };
  const round = (R, r, col, tone, glow = 0) => place(hoop(R, r, col, tone, glow), [0, 0, 0], 1, Math.PI / 2);

  // A flat drawing cut out of a thick plate. White is the plate, red the brighter inlay. Both share the section's colour.
  const carve = (draw) => (hue) => {
    const S = 300, d = sheetOf(S, S, (x) => { x.scale(S / 24, S / 24); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; draw(x, () => { x.fillStyle = x.strokeStyle = '#f00'; }); });
    const on = (a, b) => a >= 0 && b >= 0 && a < S && b < S && d[(b * S + a) * 4 + 3] > 120, inside = [], rim = [];
    for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) if (on(a, b)) { const hot = d[(b * S + a) * 4 + 1] < 128; let nx = 0, ny = 0; for (let k = 0; k < 8; k++) { const u = Math.round(cos(k * TAU / 8) * 3), v = Math.round(sin(k * TAU / 8) * 3); if (!on(a + u, b + v)) { nx += u; ny -= v; } } (nx || ny ? rim : inside).push([a, b, hot, ...unit([nx, ny, 0])]); }
    const X = (a) => (a + rnd()) / S * 2 - 1, Y = (b) => 1 - (b + rnd()) / S * 2, T = .17;
    const edge = () => { const q = pick(rim), z = (rnd() * 2 - 1) * T; return [X(q[0]), Y(q[1]), z + (q[2] ? .05 : 0), q[3], q[4], z > T * .7 ? .8 : .1, hue, 1, 0]; };
    const side = () => { const q = pick(inside.length ? inside : rim), s = rnd() < .72 ? 1 : -1; return [X(q[0]), Y(q[1]), s * T + (q[2] ? .05 * s : 0), 0, 0, s, hue, q[2] ? 1.1 : .55, 0]; };
    return mixOf([[34, edge], [46, side]]);
  };

  const forms = {
    scatter: () => () => { const d = ball(), r = 1.1 + rnd() * 1.9; return [d[0] * r * 1.6, d[1] * r, d[2] * r * .5, 0, 0, 0, C.ice, .3 + rnd() * .5, .5]; },
    quote: carve((x, hot) => { for (const a of [2.5, 13]) { x.beginPath(); x.moveTo(a, 18); x.lineTo(a, 11.5); x.quadraticCurveTo(a, 5, a + 7, 4.5); x.lineTo(a + 7, 8); x.quadraticCurveTo(a + 4.4, 8.2, a + 4.3, 10.5); x.lineTo(a + 8.5, 10.5); x.lineTo(a + 8.5, 18); x.fill(); hot(); } }),
    lens: carve((x, hot) => { ring(x, 2.4, 10, 10, 7.4); hot(); line(x, 3.4, [15.8, 15.8], [21, 21]); }),
    lock: carve((x, hot) => { ring(x, 2.4, 12, 8.4, 5, Math.PI, TAU); line(x, 2.4, [7, 8.4], [7, 11]); line(x, 2.4, [17, 8.4], [17, 11]); x.fillRect(3.6, 11, 16.8, 11); hot(); disc(x, 12, 15.4, 1.9); line(x, 1.7, [12, 16], [12, 18.8]); }),
    compass: carve((x, hot) => { ring(x, 2, 12, 12, 9.6); for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) line(x, 1.2, [12 + a * 7, 12 + b * 7], [12 + a * 8.6, 12 + b * 8.6]); hot(); x.beginPath(); x.moveTo(16.4, 7.6); x.lineTo(13.7, 13.7); x.lineTo(7.6, 16.4); x.lineTo(10.3, 10.3); x.fill(); }),
    clock: carve((x, hot) => { ring(x, 1.9, 12, 12, 9.6); for (let i = 0; i < 12; i += 3) { const a = i / 12 * TAU; line(x, .9, [12 + cos(a) * 6.9, 12 + sin(a) * 6.9], [12 + cos(a) * 8.6, 12 + sin(a) * 8.6]); } hot(); line(x, 1.5, [12, 12], [12, 6.6]); line(x, 1.5, [12, 12], [15.8, 14.2]); }),
    stop: carve((x, hot) => { ring(x, 2.8, 12, 12, 9); hot(); line(x, 2.8, [5.9, 5.9], [18.1, 18.1]); }),
    pen: carve((x, hot) => { line(x, 4, [18.6, 3.6], [8.4, 14.2]); x.beginPath(); x.moveTo(6.6, 12.8); x.lineTo(9.9, 16); x.lineTo(4.6, 18); x.fill(); hot(); x.lineWidth = 1.1; x.beginPath(); x.moveTo(3, 21); x.bezierCurveTo(7, 17.5, 8, 23.5, 11, 20.6); x.bezierCurveTo(13, 18.6, 14, 23, 16.4, 20.8); x.lineTo(21.4, 20.4); x.stroke(); }),
    rain: carve((x, hot) => { puff(x, -1.6); hot(); for (const [a, b] of [[6, 15.6], [10, 17.4], [14, 15.6], [18, 17.4]]) line(x, 1.2, [a, b], [a - 1.1, b + 2.8]); }),
    cloud: carve((x, hot) => { puff(x, 1); hot(); line(x, 1.4, [12, 21.6], [12, 11.4]); line(x, 1.4, [8.6, 14.6], [12, 11.2], [15.4, 14.6]); }),
    // The bell curve, as a hill.
    bell: (hue) => () => { const a = rnd() * TAU, q = Math.sqrt(rnd()) * 1.08, y = 1.35 * Math.exp(-q * q * 6), s = y * 12 * q, l = hyp(s, 1); return [cos(a) * q, y - .6, sin(a) * q, cos(a) * s / l, 1 / l, sin(a) * s / l, hue, (q * 9) % 1 < .14 ? 1.1 : .6, 0]; },

    /* RE-Gen Core: one paper with a folded corner, its lines, and a list of sources. */
    papers: (hue) => {
      const W = 232, H = 320, F = 62, w = 1.3, h = w * H / W, bend = (u) => .22 * u * u * 1.4, slope = (u) => unit([-.6 * u, 0, 1]);
      const d = sheetOf(W, H, (x) => { x.fillStyle = '#fff'; x.fillRect(26, 34, 104, 20); [[182], [182], [182], [120]].forEach(([n], i) => x.fillRect(26, 84 + i * 22, n, 9)); [[0, 148], [1, 118], [2, 136]].forEach(([i, n]) => { x.font = '900 25px Arial'; x.fillText('[' + (i + 1) + ']', 25, 208 + i * 36); x.fillRect(70, 195 + i * 36, n, 9); }); });
      const spot = () => { let i, j; do { i = rnd() * W; j = rnd() * H; } while (i - (W - F) > j); return [i, j]; };
      const front = () => { const [i, j] = spot(), u = i / W - .5, ink = d[((j | 0) * W + (i | 0)) * 4 + 3] > 110; return [u * w, (.5 - j / H) * h, bend(u) + .035 - (ink ? .012 : 0), ...slope(u), hue, ink ? .07 : .84, 0]; };
      const back = () => { const [i, j] = spot(), u = i / W - .5, n = slope(u); return [u * w, (.5 - j / H) * h, bend(u) - .035, -n[0], 0, -n[2], hue, .6, 0]; };
      const hem = [[0, 0], [W - F, 0], [W, F], [W, H], [0, H], [0, 0]], along = even(hem.slice(1).map((p, i) => hyp(p[0] - hem[i][0], p[1] - hem[i][1])));
      const edge = () => { const [k, f] = along(rnd()), a = hem[k], b = hem[k + 1], i = mix(a[0], b[0], f), j = mix(a[1], b[1], f), u = i / W - .5, n = unit([b[1] - a[1], b[0] - a[0], 0]); return [u * w, (.5 - j / H) * h, bend(u) + (rnd() - .5) * .07, n[0], n[1], .5, hue, 1.1, 0]; };
      const flap = () => { let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const q = [W - F + a * F, a * F + (F - a * F) * b / Math.max(.001, 1 - a)]; const v = q[0] / W - .5, up = (q[1] - a * F) / F; return [v * w, (.5 - q[1] / H) * h, bend(v) + .045 + up * .12, -.35, -.35, .87, hue, 1.15, 0]; };
      return mixOf([[60, front], [22, back], [9, edge], [6, flap]]);
    },

    /* Agent Conflux: an assistant with a dark visor, two lit eyes and a headset. */
    agent: (hue) => {
      const visor = (x, y) => ((Math.abs(x) / .54) ** 4 + (Math.abs(y + .02) / .33) ** 4) ** .25;
      const head = soft(.76, .66, .64, 2.7, hue, (p) => { const v = p[2] > 0 ? visor(p[0], p[1]) : 9; return v < 1 ? [.09, 0, hue, -.025] : v < 1.13 ? [1.15, 0, hue, .03] : [.72]; });
      const front = (x, y) => .64 * (1 - (Math.abs(x) / .76) ** 2.7 - (Math.abs(y) / .66) ** 2.7) ** (1 / 2.7);
      const eye = (s) => () => { let a, b; do { a = (rnd() * 2 - 1) * .085; b = (rnd() * 2 - 1) * .15; } while (hyp(a, Math.max(0, Math.abs(b) - .065)) > .085); const x = s * .23 + a, y = .03 + b; return [x, y, front(x, y) + .02, 0, 0, 1, hue, 1.3, .5]; };
      const cup = (s) => place(lathe([[0, .1], [.15, .1], [.21, .06], [.23, -.02], [.2, -.1], [0, -.1]], hue, (p) => [hyp(p[0], p[2]) < .1 ? .3 : .95]), [s * .82, -.02, 0], 1, 0, 0, s * -Math.PI / 2);
      return place(mixOf([[56, head], [3.2, eye(1)], [3.2, eye(-1)], [9, cup(1)], [9, cup(-1)],
        [9, pipe((t) => { const a = Math.PI * t; return [cos(a) * .86, .1 + sin(a) * .74, 0]; }, .05, hue, 1)],
        [2.6, pipe(bez([-.84, -.2, .06], [-.86, -.62, .3], [-.5, -.66, .66], [-.2, -.5, .74]), .022, hue, 1.1)], [1.6, place(soft(.1, .055, .06, 2.4, hue, () => [1.15]), [-.17, -.49, .74])],
        [3, lathe([[.24, -.56], [.24, -.8]], hue, (p) => [(p[1] * 22 % 1 + 1) % 1 < .5 ? .3 : .8])],
        [22, lathe([[.24, -.76], [.4, -.82], [.66, -.92], [.8, -1.1], [.82, -1.26]], hue, (p) => [p[1] < -1.22 ? 1.1 : .72], .62)]]), [0, .2, 0], .92);
    },

    /* Wayfarer: one map pin standing on a folded map. */
    place: (hue) => {
      const hole = (p) => hyp(p[0], p[1] - .5), pin = lathe([[0, 1], [.2, .955], [.38, .82], [.49, .62], [.5, .45], [.43, .24], [.3, 0], [.15, -.28], [.02, -.56]], hue, (p) => { const q = hole(p); return q < .19 ? [.07] : q < .235 ? [1.25] : [.86]; });
      const w = 2.1, d = 1.36, fold = (u) => { const k = (u + .5) * 4, i = Math.min(3, k | 0), f = k - i; return [(i % 2 ? 1 - f : f) * .13, i % 2 ? 1 : -1]; }, seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return [hyp(x - a[0] - dx * t, y - a[1] - dy * t), t]; };
      const roads = [[[-.5, -.2], [.5, .1]], [[-.3, -.5], [-.18, .5]], [[.2, -.5], [.32, .5]]];
      const map = (s) => () => { const u = rnd() - .5, v = rnd() - .5, [y, k] = fold(u), n = unit([k * .25, 1, 0]), road = s > 0 && roads.some(([a, b]) => seg(u, v, a, b)[0] < .021), lip = Math.abs(u) > .487 || Math.abs(v) > .482, crease = Math.abs(((u + .5) * 4 + .02) % 1) < .04; return [u * w, y - .72 - (s < 0 ? .015 : 0), v * d, n[0] * s, n[1] * s, n[2], hue, lip || road ? 1.15 : crease ? .75 : .32, 0]; };
      const shade = () => { const a = rnd() * TAU, q = .12 + rnd() * .03; return [cos(a) * q, -.58, sin(a) * q, 0, 1, 0, hue, 1.2, 0]; };
      return mixOf([[46, pin], [34, map(1)], [8, map(-1)], [1.5, shade]]);
    },

    /* Real Guard: one plain shield with a tick. */
    shield: (hue) => {
      const half = (y) => (y > .25 ? .82 - .1 * sin((y - .25) / .7 * Math.PI) : .82 * Math.sqrt(Math.max(0, 1 - ((.25 - y) / 1.28) ** 1.9))), dome = (x, y) => .4 * (1 - (x / .85) ** 2) - .1 - .06 * y * y, face = (x, y) => unit([.8 * x / .72, .12 * y, 1]);
      const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return hyp(x - a[0] - dx * t, y - a[1] - dy * t); };
      const spot = () => { let x, y; do { y = rnd() * 2 - 1.03; x = (rnd() * 2 - 1) * .85; } while (Math.abs(x) > half(y) - .03); return [x, y]; };
      const front = () => { const [x, y] = spot(), d = Math.min(seg(x, y, [-.36, .06], [-.08, -.24]), seg(x, y, [-.08, -.24], [.4, .38])), n = face(x, y), z = dome(x, y); return d < .1 ? [x, y, z + .09, ...n, hue, 1.3, 0] : [x, y, z, ...n, hue, d < .135 ? .05 : .5, 0]; };
      const back = () => { const [x, y] = spot(), n = face(x, y); return [x, y, dome(x, y) - .1, -n[0], -n[1], -n[2], hue, .55, 0]; };
      const edge = (t) => { if (t < .16) { const x = mix(-half(.94), half(.94), t / .16); return [x, .94 + .05 * (1 - Math.abs(x) / .8), dome(x, .94)]; } const s = t < .58 ? 1 : -1, f = s > 0 ? (t - .16) / .42 : 1 - (t - .58) / .42, y = f < .32 ? .94 - .69 * f / .32 : .25 - 1.28 * sin((f - .32) / .68 * Math.PI / 2); return [s * half(y), y, dome(half(y), y)]; };
      return mixOf([[52, front], [16, back], [15, pipe(edge, .06, hue, 1.05)]]);
    },

    // The opening screen: unseen dots resting behind the big orb.
    disc: () => () => { const a = rnd() * TAU, r = Math.sqrt(rnd()); return [cos(a) * r, sin(a) * r, 0, 0, 0, 0, C.ice, 0, .5]; },

    /* Bio-SentinelX: one virus. */
    cell: (hue) => {
      const M = 46, dirs = Array.from({ length: M }, (_, i) => fib(i, M)), fr = dirs.map((d) => { const u = unit(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); return [u, cross(u, d)]; });
      const near = (d) => Math.max(...dirs.map((q) => q[0] * d[0] + q[1] * d[1] + q[2] * d[2]));
      const body = () => { const d = ball(), c = near(d); return [d[0] * .62, d[1] * .62, d[2] * .62, ...d, hue, c > .985 ? .12 : .6, 0]; };
      const stem = () => { const i = (rnd() * M) | 0, d = dirs[i], [u, v] = fr[i], h = rnd(), r = .61 + h * .24, a = rnd() * TAU, w = .03 + .022 * (1 - h) ** 2, n = [0, 1, 2].map((k) => u[k] * cos(a) + v[k] * sin(a)); return [d[0] * r + n[0] * w, d[1] * r + n[1] * w, d[2] * r + n[2] * w, ...n, hue, .75, 0]; };
      const knob = () => { const i = (rnd() * M) | 0, d = dirs[i], s = ball(), o = s[0] * d[0] + s[1] * d[1] + s[2] * d[2], f = .5; const q = s.map((v, k) => v - d[k] * o * f); return [d[0] * .89 + q[0] * .098, d[1] * .89 + q[1] * .098, d[2] * .89 + q[2] * .098, ...s, hue, 1.1, 0]; };
      return mixOf([[44, body], [9, stem], [30, knob]]);
    },

    /* BerryBox: one upright berry with its cap of leaves. */
    berry: (hue) => {
      const M = 74, r = .185, s = Array.from({ length: M }, (_, i) => { const d = fib(i, M), w = .56 * (1 + .16 * d[1]); return [d[0] * w, d[1] * .7, d[2] * w, unit([d[0], d[1] * .8, d[2]])]; });
      const drupe = () => { const q = s[(rnd() * M) | 0]; let p, k = 0; do p = ball(); while (p[0] * q[3][0] + p[1] * q[3][1] + p[2] * q[3][2] < .1 && k++ < 30); const top = Math.max(0, p[0] * q[3][0] + p[1] * q[3][1] + p[2] * q[3][2]); return [q[0] + p[0] * r, q[1] + p[1] * r, q[2] + p[2] * r, ...p, hue, .1 + 1 * top ** 1.3, 0]; };
      const leaf = (a) => place(() => { const t = rnd(), w = .15 * sin(Math.PI * t ** .7) + .004, u = rnd() * 2 - 1, rib = Math.abs(u) < .09; return [u * w, .05 * Math.abs(u) + .1 * sin(t * 2.6) - .3 * t * t, t * .68, -.3 * Math.sign(u), 1, .5 * t, hue, rib ? -.35 : -1.25, 0]; }, [0, .83, 0], 1, 0, a, 0);
      return place(mixOf([[70, drupe], ...Array.from({ length: 6 }, (_, i) => [2.6, leaf(i / 6 * TAU)]), [2.4, pipe((t) => [t * t * .12, .84 + t * .38, 0], (t) => .045 - .012 * t, hue, 1.15)]]), [0, -.12, 0], .98);
    },

    /* The closing robot is the solid one of jarvis.js, in dots. dots.js moves everything above y = .2 as the head and everything beyond x = .455 as the waving arm. */
    robot: () => {
      const s = Jarvis.standing(), areas = [], w = C.ice, neon = C.neon, [, Y] = Jarvis.HEAD;
      const LOOK = [[.84, 0, w, 1], [.13, 0, w, .7], [.5, 0, w, 1.3], [1.35, .5, neon, 2.6], [.05, 0, w, .55], [1.25, .5, neon, 2]]; // pearl, black, steel, ring, glass, teal light: tone, glow, colour, how densely
      for (let i = 0; i < s.length; i += 21) { const a = [s[i + 7] - s[i], s[i + 8] - s[i + 1], s[i + 9] - s[i + 2]], b = [s[i + 14] - s[i], s[i + 15] - s[i + 1], s[i + 16] - s[i + 2]]; areas.push(hyp(...cross(a, b)) * LOOK[s[i + 6]][3]); }
      const find = even(areas), skin = () => { const i = find(rnd())[0] * 21; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const q = [0, 1, 2, 3, 4, 5].map((k) => s[i + k] * (1 - u - v) + s[i + 7 + k] * u + s[i + 14 + k] * v), [tone, glow, col] = LOOK[s[i + 6]]; return [...q, col, tone, glow]; };
      const eye = (side) => () => { const t = rnd() * 2 - 1, a = rnd() * TAU, r = Math.sqrt(rnd()) * .034, x = side * .133 + cos(a) * r + t * t * .012, y = t * .062 + sin(a) * r; return [x, Y + y, .392 - (x * x + y * y) * .75, 0, 0, 1, [240, 252, 255], 1.5, .5]; };
      return mixOf([[92, skin], [2.6, eye(-1)], [2.6, eye(1)]]);
    }
  };

  /* ---------- building: a little at a time, so scrolling never waits ---------- */
  // Dots are put in order by height, then by angle. Two forms sorted alike hand over dot for dot, and neighbours travel together.
  function* job(name, accent, custom) {
    const f = custom || forms[name](accent || C.gold), raw = new Float32Array(N * 7), hue = new Uint8Array(N * 4); yield;
    for (let i = 0; i < N; i++) { live = true; nth = i; ask = 0; const p = f((i + .5) / N, i), o = i * 7, q = i * 4, c = p[6]; raw[o] = p[0]; raw[o + 1] = p[1]; raw[o + 2] = p[2]; raw[o + 3] = p[7]; raw[o + 4] = p[3]; raw[o + 5] = p[4]; raw[o + 6] = p[5]; hue[q] = c[0]; hue[q + 1] = c[1]; hue[q + 2] = c[2]; hue[q + 3] = p[8] * 255; if (i % 1500 === 1499) { live = false; yield; } }
    live = false;
    const K = 2 ** 18, key = new Float64Array(N); for (let i = 0; i < N; i++) key[i] = Math.floor((raw[i * 7 + 1] + 8) * 65536) * K + i; key.sort(); yield;
    const bands = 60, order = new Uint32Array(N); for (let b = 0; b < bands; b++) { const s = (N * b / bands) | 0, e = (N * (b + 1) / bands) | 0, sub = new Float64Array(e - s); for (let i = s; i < e; i++) { const o = (key[i] % K) * 7; sub[i - s] = Math.floor((Math.atan2(raw[o + 2], raw[o]) + 4) * 65536) * K + (key[i] % K); } sub.sort(); for (let i = s; i < e; i++) order[i] = sub[i - s] % K; if (b % 20 === 19) yield; }
    const a = new Float32Array(N * 4), n = new Float32Array(N * 3), c = new Uint8Array(N * 4);
    for (let i = 0; i < N; i++) { const o = order[i] * 7, q = order[i] * 4; for (let k = 0; k < 4; k++) { a[i * 4 + k] = raw[o + k]; c[i * 4 + k] = hue[q + k]; } for (let k = 0; k < 3; k++) n[i * 3 + k] = raw[o + 4 + k]; }
    return { a, n, c };
  }
  return { job, has: (n) => n in forms, C, ball, clamp, rnd, mix, unit, cross, even, mixOf, place, pipe, bez };
};

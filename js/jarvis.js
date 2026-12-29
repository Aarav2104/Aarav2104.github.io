// Jarvis 2.1, one robot with two looks. forms.js scatters dots over this model for the last section; guide.js draws it here as a solid: pearl shell, black glass, a ring of light.
// y is up and z comes towards you. A part is a flat list of triangles, seven numbers a corner: place, facing, material.
window.Jarvis = (() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), PEARL = 0, BLACK = 1, STEEL = 2, RING = 3, GLASS = 4, TEAL = 5;
  const HEAD = [0, .72, 0], NECK = [0, .25, 0], ARM = [.56, .03, 0], UPPER = .35, FORE = .34, FACE = .405; // FACE is the radius of the glass

  /* ---------- 4 by 4 matrices, column by column ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; };
  const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]), scale = (x, y, z) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }, ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }, rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const all = (...m) => m.reduce(mul), at = (m, p, w = 1) => [0, 1, 2].map((r) => m[r] * p[0] + m[r + 4] * p[1] + m[r + 8] * p[2] + m[r + 12] * w);

  /* ---------- the model ---------- */
  // A solid turned on a lathe: [radius, height] points, rounded between them. mat may depend on the height (0 to 1 along the outline) and the angle.
  function lathe(out, pts, mat, { deep = 1, seg = 44, sub = 5, m = null } = {}) {
    const P = (i) => pts[clamp(i, 0, pts.length - 1)], path = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < sub; k++) { const t = k / sub, q = [P(i - 1), P(i), P(i + 1), P(i + 2)]; path.push([0, 1].map((c) => .5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * t + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * t * t + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * t ** 3))); }
    path.push(pts[pts.length - 1]); const L = path.length;
    const slope = path.map((_, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(L - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
    const corner = (i, a, k) => { const c = Math.cos(a), s = Math.sin(a), r = Math.max(0, path[i][0]); let p = [r * c, path[i][1], r * s * deep], n = [slope[i][0] * c, slope[i][1], slope[i][0] * s / deep]; if (m) { p = at(m, p); n = at(m, n, 0); } const l = Math.hypot(...n) || 1; out.push(p[0], p[1], p[2], n[0] / l, n[1] / l, n[2] / l, k); };
    for (let i = 0; i < L - 1; i++) for (let j = 0; j < seg; j++) { const a = j / seg * TAU, b = (j + 1) / seg * TAU, k = typeof mat === 'function' ? mat((i + .5) / (L - 1), (a + b) / 2) : mat; corner(i, a, k); corner(i + 1, a, k); corner(i, b, k); corner(i, b, k); corner(i + 1, a, k); corner(i + 1, b, k); }
  }
  const tube = (R, r, flat = 1) => Array.from({ length: 13 }, (_, i) => { const a = -i / 12 * TAU; return [R + Math.cos(a) * r, Math.sin(a) * r * flat]; });
  const rod = (r0, r1, len, cap = .8) => [[0, r0 * cap], [r0 * .62, r0 * cap * .78], [r0, 0], [(r0 + r1) / 2, -len / 2], [r1, -len], [r1 * .62, -len - r1 * cap * .78], [0, -len - r1 * cap]];

  let parts;
  function model() {
    if (parts) return parts; const p = parts = { body: [], head: [], upper: [], fore: [], hand: [], near: [], tip: [] }, front = all(move(...HEAD), rx(Math.PI / 2)); // lathe height becomes the way forward
    // Head: a pearl helmet, the ring of light set in its rim, and a dome of black glass.
    const R = .5, shell = []; for (let i = 0; i <= 11; i++) { const a = i / 11 * 2.02; shell.push([Math.sin(a) * R, -Math.cos(a) * R * .98]); } shell.push([.447, .235], [.44, .215]);
    lathe(p.head, shell.reverse(), PEARL, { seg: 72, m: front });
    lathe(p.head, tube(.432, .031, 1.15).map(([r, y]) => [r, y + .232]), RING, { seg: 88, sub: 2, m: front });
    lathe(p.head, [[0, .365], [.1, .357], [.2, .333], [.3, .29], [.37, .245], [FACE, .21]], GLASS, { seg: 72, sub: 4, m: front });
    for (const s of [-1, 1]) { const m = all(move(s * .485, HEAD[1], -.04), rz(-s * Math.PI / 2)); lathe(p.head, [[0, .062], [.06, .06], [.088, .046], [.094, .01], [.094, -.05]], (t) => (t < .34 ? BLACK : t < .46 ? TEAL : STEEL), { seg: 40, m }); }
    // Body: an egg with a dark collar, a fine seam, and a hover light below.
    lathe(p.body, [[.15, .3], [.17, .25], [.168, .22], [.185, .19], [.2, .165]], (t) => (Math.floor(t * 7) % 2 ? STEEL : BLACK), { seg: 48, sub: 4 });
    lathe(p.body, [[.19, .165], [.235, .168], [.31, .13], [.375, .05], [.412, -.08], [.424, -.23], [.41, -.4], [.365, -.57], [.29, -.72], [.2, -.83]], (t) => (t < .07 ? BLACK : Math.abs(t - .735) < .006 ? BLACK : PEARL), { deep: .86, seg: 72, sub: 9 });
    lathe(p.body, [[.2, -.83], [.196, -.85], [.17, -.875]], BLACK, { deep: .86, seg: 48 });
    lathe(p.body, tube(.152, .02).map(([r, y]) => [r, y - .895]), TEAL, { deep: .9, seg: 48, sub: 2 });
    lathe(p.body, [[.14, -.9], [.1, -.95], [.05, -.975], [0, -.98]], STEEL, { deep: .9, seg: 36 });
    for (const s of [-1, 1]) lathe(p.body, [[.07, .14], [.074, .05], [.066, -.04]], STEEL, { seg: 28, m: all(move(s * .5, ARM[1], 0), rz(s * Math.PI / 2)) });
    // Arms: pearl outside, black along the inside, like a sleeve over the machinery.
    const inner = (from, to) => (t, a) => (t < from || t > to || Math.abs(a - Math.PI) < .62 ? BLACK : PEARL);
    lathe(p.upper, [[0, .098], [.055, .086], [.09, .05], [.098, 0], [.088, -.1], [.078, -.2], [.074, -.28], [.06, -.31], [0, -.32]], inner(0, .84), { seg: 40 });
    lathe(p.upper, [[0, .064], [.045, .06], [.064, .03], [.066, -.03], [.045, -.06], [0, -.064]], STEEL, { seg: 28, m: all(move(0, -UPPER, 0), rz(Math.PI / 2)) });
    lathe(p.fore, [[0, -.02], [.05, -.03], [.07, -.055], [.08, -.13], [.086, -.23], [.092, -.3], [.09, -.315], [.075, -.32], [0, -.318]], inner(0, .85), { seg: 40 });
    lathe(p.fore, tube(.0905, .0075).map(([r, y]) => [r, y - .278]), TEAL, { seg: 40, sub: 1 });
    // Hands: black glossy fingers with steel knuckles. The palm looks inwards, the thumb forwards.
    lathe(p.hand, [[.036, .03], [.038, 0], [.05, -.025], [.066, -.06], [.068, -.1], [.058, -.128], [0, -.135]], (t) => (t < .22 ? STEEL : BLACK), { seg: 28, m: scale(.55, 1, 1) });
    lathe(p.near, rod(.0185, .0165, .068), (t) => (t < .3 ? STEEL : BLACK), { seg: 16, sub: 3 });
    lathe(p.tip, rod(.0165, .0125, .056), (t) => (t < .28 ? STEEL : BLACK), { seg: 16, sub: 3 });
    for (const k in p) p[k] = new Float32Array(p[k]); return p;
  }

  /* ---------- the skeleton ---------- */
  // One arm: up (raised to the side), fwd (raised forwards), bend and side (the elbow), twist (the forearm), wrist, and how far each finger is curled: thumb, index, the others.
  const REST = { up: .1, fwd: .02, bend: .26, side: 0, twist: 0, wrist: 0, thumb: .25, index: .3, rest: .42 };
  function pose(root, head, arms) {
    const out = [['body', root], ['head', all(root, move(...NECK), rz(head.tilt), ry(head.turn), rx(head.nod), move(-NECK[0], -NECK[1], -NECK[2]))]];
    arms.forEach((a, i) => {
      const side = i ? scale(-1, 1, 1) : null, base = side ? mul(root, side) : root, up = all(base, move(...ARM), rx(-a.fwd), rz(a.up)), fore = all(up, move(0, -UPPER, 0), rz(a.side), rx(-a.bend), ry(a.twist)), hand = all(fore, move(0, -FORE, 0), rz(a.wrist), scale(1.18, 1.18, 1.18));
      out.push(['upper', up], ['fore', fore], ['hand', hand]);
      const finger = (m, curl, k) => { const near = all(m, rz(-curl), scale(k, k, k)); out.push(['near', near], ['tip', all(near, move(0, -.076, 0), rz(-curl * 1.15))]); };
      [.047, .016, -.016, -.046].forEach((z, f) => finger(all(hand, move(0, -.118, z), rx(-z * 2.2)), f ? a.rest : a.index, [1, 1.08, 1, .86][f])); finger(all(hand, move(-.006, -.05, .054), rx(-.75)), a.thumb, .98);
    });
    return out;
  }
  // The robot standing still, in one list, for the dots.
  const standing = () => { const P = model(), out = []; for (const [k, m] of pose(move(0, 0, 0), { tilt: 0, turn: 0, nod: 0 }, [REST, REST])) { const d = P[k]; for (let i = 0; i < d.length; i += 7) { const p = at(m, [d[i], d[i + 1], d[i + 2]]), n = at(m, [d[i + 3], d[i + 4], d[i + 5]], 0), l = Math.hypot(...n) || 1; out.push(...p, n[0] / l, n[1] / l, n[2] / l, d[i + 6]); } } return out; };

  /* ---------- the solid robot ---------- */
  const TOP = .13, ZOOM = .7, DEEP = .3; // the middle of the picture, its size, and how strong the perspective is
  const vs = (ratio) => `precision highp float; attribute vec3 a, n; attribute float m; uniform mat4 M; varying vec3 P, N, L; varying float kind;
    void main() { vec4 w = M * vec4(a, 1.); P = w.xyz; N = mat3(M[0].xyz, M[1].xyz, M[2].xyz) * n; L = a; kind = m; float d = 1. / (1. - P.z * ${DEEP}); gl_Position = vec4(P.x * d * ${(ratio * ZOOM).toFixed(4)}, (P.y - ${TOP}) * d * ${ZOOM}, -P.z * .4, 1.); }`;
  const fs = `precision highp float; varying vec3 P, N, L; varying float kind; uniform mat4 H; uniform vec2 eye[6]; uniform vec2 thick; uniform float form, pulse, part;
    float box(vec3 d, vec3 to, vec3 across, vec2 size, float blur) { float f = dot(d, to); if (f <= 0.) return 0.; vec3 up = cross(to, across); vec2 q = abs(vec2(dot(d, across), dot(d, up)) / f); vec2 e = smoothstep(size + blur, size - blur, q); return e.x * e.y; }
    // The room the robot reflects: a dark teal studio with a big soft lamp, two strips and a warm floor.
    vec3 room(vec3 d, float r) {
      vec3 c = mix(vec3(.010, .030, .036), vec3(.045, .15, .18), smoothstep(-.5, 1., d.y)); c += vec3(.02, .17, .2) * exp(-pow(d.y / (.22 + r), 2.)); c += vec3(.085, .06, .05) * smoothstep(-.15, -.8, d.y);
      c += vec3(3.1, 3.35, 3.45) * box(d, normalize(vec3(-.52, .62, .58)), normalize(vec3(.75, 0., .67)), vec2(.42, .3), .03 + r * .8);
      c += vec3(.35, 2.5, 2.9) * box(d, normalize(vec3(.96, .1, .12)), vec3(-.124, 0., .992), vec2(.17, 1.1), .03 + r * .7);
      c += vec3(.3, 1.9, 2.3) * box(d, normalize(vec3(-.95, -.05, -.22)), vec3(-.226, 0., .974), vec2(.2, .9), .04 + r * .7);
      c += vec3(.9, 1.05, 1.1) * box(d, normalize(vec3(.35, .25, .9)), normalize(vec3(.93, 0., -.36)), vec2(.05, .5), .02 + r * .5) * .55; return c; }
    float away(vec3 o, vec3 d, vec3 c, float r) { vec3 q = o - c; float b = dot(q, d), h = b * b - dot(q, q) + r * r; return h < 0. || b > 0. ? -1. : -b - sqrt(h); }
    float hide(vec3 p, vec3 n, vec3 c, float r) { vec3 q = c - p; float l = length(q); return clamp(dot(n, q / l) * .5 + .5, 0., 1.) * min(1., r * r / (l * l)); }
    float curve(vec2 p, vec2 a, vec2 b, vec2 c) { float d = 1e3; vec2 u = a; for (int i = 1; i <= 9; i++) { float t = float(i) / 9.; vec2 v = mix(mix(a, b, t), mix(b, c, t), t), w = p - u, e = v - u; d = min(d, length(w - e * clamp(dot(w, e) / (dot(e, e) + 1e-4), 0., 1.))); u = v; } return d; }
    float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    const vec3 GLOW = vec3(.03, .78, .92);
    void main() {
      float edge = 1.; if (form < 1.) { float k = form * 1.35 - .5 * hash(floor(P * 46.)) - .5 * (P.y + 1.05) / 2.4; if (k < 0.) discard; edge = smoothstep(0., .14, k); }
      vec3 n = normalize(N), v = normalize(vec3(0., 0., ${(1 / DEEP).toFixed(3)}) - P); if (dot(n, v) < 0.) n = -n; vec3 r = reflect(-v, n), c; float nv = clamp(dot(n, v), 0., 1.), fr = pow(1. - nv, 5.);
      vec3 head = (H * vec4(${HEAD.join('., ').replace('0.72.', '.72')}., 1.)).xyz, ahead = normalize(H[2].xyz), lit = head + ahead * .3 + vec3(0., -.32, 0.), sun = normalize(vec3(-.52, .62, .58)); bool own = part > .5 && part < 1.5;
      float ao = 1., shade = 1.; if (!own) { ao -= .8 * hide(P, n, head, .5); vec3 q = head - P; float b = dot(q, sun), miss = length(q - sun * b); if (b > 0.) shade = .25 + .75 * smoothstep(.38, .72, miss); if (part > 1.5) ao -= .55 * hide(P, n, (H * vec4(0., 0., 0., 1.)).xyz + vec3(0., -.36, 0.), .4); }
      vec3 to = lit - P; float far = dot(to, to), near = pulse / (1. + far * 7.); vec3 ringed = GLOW * near * (dot(n, normalize(to)) * .55 + .45) * (own ? 0. : 1.);
      // What a shiny surface below the head sees of the head itself.
      vec3 seen = room(r, .035); if (!own) { float t = away(P, r, head, .5); if (t > 0.) { vec3 h = normalize(P + r * t - head); float f = dot(h, ahead); seen = mix(room(reflect(r, h), .2) * .5 + .05, vec3(.004), smoothstep(.5, .56, f)); seen += vec3(.6, 1.6, 1.75) * pulse * smoothstep(.09, .03, abs(f - .46)); } }
      if (kind < .5) { // pearl over metal
        vec3 base = vec3(.80, .87, .89), E = mix(vec3(.06, .055, .055), vec3(.12, .24, .28), n.y * .5 + .5) * 1.25 * ao; E += vec3(1.12, 1.14, 1.13) * max(dot(n, sun) * .9 + .1, 0.) * shade; E += vec3(.03, .42, .5) * max(dot(n, normalize(vec3(.95, .05, .1))), 0.); E += vec3(.02, .3, .36) * max(dot(n, normalize(vec3(-.95, -.1, -.1))), 0.); E += ringed * 2.6;
        c = base * E * .3 * mix(.5, 1.06, smoothstep(-1., .15, P.y)) + room(r, .3) * base * .34 * mix(.4, 1., ao) + seen * (.2 + .8 * fr) * mix(.55, 1., ao);
        if (own) { float z = L.z - .235, rim = length(L.xy - vec2(0., ${HEAD[1]})); c += GLOW * pulse * .75 * exp(-abs(z) * 11.) * smoothstep(.36, .46, rim); }
      } else if (kind < 1.5) c = vec3(.012, .017, .02) + ringed * .12 + seen * (.055 + .945 * fr) * mix(.4, 1., ao) + room(r, .4) * .03;
      else if (kind < 2.5) c = (mix(seen, room(r, .3), .6) * vec3(.42, .47, .5) + ringed * .4) * mix(.35, 1., ao) + vec3(.01);
      else if (kind < 3.5) c = mix(GLOW * 1.6, vec3(2.1, 2.7, 2.8), smoothstep(.1, .75, nv)) * pulse;
      else if (kind < 4.5) { // black glass, with the eyes a little way behind it
        vec3 lv = vec3(dot(v, normalize(H[0].xyz)), dot(v, normalize(H[1].xyz)), dot(v, ahead)); vec2 flat_ = L.xy - vec2(0., ${HEAD[1]}); float rad = length(flat_) / ${FACE};
        c = vec3(.003, .007, .010) + GLOW * pulse * (.34 * pow(rad, 9.) + .035 * smoothstep(.02, 0., abs(rad - .86)) + .02 * smoothstep(.03, 0., abs(rad - .74))) * (.55 - .6 * flat_.y / ${FACE});
        vec2 q = (flat_ - lv.xy / max(lv.z, .3) * .045) / ${FACE} * 82. * vec2(1., -1.); float a = curve(q, eye[0], eye[1], eye[2]) - thick.x, b = curve(q, eye[3], eye[4], eye[5]) - thick.y, d = min(a, b), px = .8;
        c += vec3(1.7, 2., 2.05) * smoothstep(px, -px, d) + GLOW * .34 * exp(-max(d, 0.) * .1) + vec3(.35, .5, .55) * exp(-max(d, 0.) * .35) * step(0., d);
        c += room(r, .015) * (.045 + .955 * fr) * .85;
      } else c = mix(GLOW * .9, vec3(.7, 2.1, 2.3), smoothstep(.2, .9, nv)) * pulse;
      c += GLOW * 2.4 * (1. - edge); c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(.4545)), 1.); }`;
  // Light spilling into the air around the ring and under the body.
  const haloVs = (ratio) => `precision highp float; attribute vec2 q; uniform mat4 H; uniform float low; varying vec2 u; void main() { u = q * (low > .5 ? vec2(.6, .3) : vec2(.92)); vec3 w = (H * vec4(low > .5 ? vec3(u.x, u.y - 1., 0.) : vec3(u.x, u.y + ${HEAD[1]}, .232), 1.)).xyz; float d = 1. / (1. - w.z * ${DEEP}); gl_Position = vec4(w.x * ${(ratio * ZOOM).toFixed(4)}, (w.y - ${TOP}) * ${ZOOM}, 0., 1. / d); }`;
  const haloFs = `precision highp float; varying vec2 u; uniform float low, power; void main() { float k; if (low > .5) k = .3 * exp(-dot(u / vec2(.24, .1), u / vec2(.24, .1))); else { float r = length(u), d = abs(r - .432); k = (.5 * exp(-d * 17.) + .2 * exp(-d * 6.5)) * smoothstep(.84, .5, r) * (r < .432 ? .45 : 1.); } gl_FragColor = vec4(vec3(.1, .82, .95) * k * power, k * power * .12); }`;

  function solid(canvas, ratio) {
    const gl = window.Solids && canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
    const main = Solids.program(gl, vs(ratio), fs, 'M H eye thick form pulse part'), halo = Solids.program(gl, haloVs(ratio), haloFs, 'H low power'); if (!main || !halo) return null;
    const P = model(), bufs = {}, make = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; }; for (const k in P) bufs[k] = [make(P[k]), P[k].length / 7]; const quad = make(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
    const loc = (g, n) => gl.getAttribLocation(g.p, n), A = ['a', 'n', 'm'].map((n) => loc(main, n)), Q = loc(halo, 'q'); gl.enable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
    return (state) => {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(main.p);
      const root = all(move(0, state.rise || 0, 0), ry(state.turn), rz(-state.lean), rx(.05)), list = pose(root, state.head, state.arms), H = list[1][1], U = main.U; for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i); A.forEach((l) => gl.enableVertexAttribArray(l));
      gl.uniformMatrix4fv(U.H, false, H); gl.uniform2fv(U.eye, state.eyes); gl.uniform2fv(U.thick, state.thick); gl.uniform1f(U.form, state.form); gl.uniform1f(U.pulse, state.pulse);
      for (const [k, m] of list) { const [b, n] = bufs[k]; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(A[0], 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(A[1], 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(A[2], 1, gl.FLOAT, false, 28, 24); gl.uniformMatrix4fv(U.M, false, m); gl.uniform1f(U.part, k === 'head' ? 1 : k === 'body' ? 0 : 2); gl.drawArrays(gl.TRIANGLES, 0, n); }
      gl.disable(gl.DEPTH_TEST); gl.useProgram(halo.p); for (const l of A) gl.disableVertexAttribArray(l); gl.enableVertexAttribArray(Q); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(Q, 2, gl.FLOAT, false, 0, 0);
      for (const low of [0, 1]) { gl.uniformMatrix4fv(halo.U.H, false, low ? root : H); gl.uniform1f(halo.U.low, low); gl.uniform1f(halo.U.power, state.pulse * state.form); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    };
  }
  return { standing, solid, REST, HEAD, FACE, ARM, TOP, ZOOM };
})();

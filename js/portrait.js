// The portrait: one photograph in very fine separate dots, evenly spread but never lined up, so no pattern shows. A bright spot gets a big dot, a dark one a small dot.
// assets/me.webp holds the brightness (black = no dot) and is made by tools/portrait.py.
window.Portrait = (img, F, N) => {
  const c = document.createElement('canvas'), W = c.width = img.width, H = c.height = img.height, x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, W, H).data, { clamp } = F, ROWS = N > 60000 ? 372 : 226, gap = H / ROWS, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
  const read = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : d[((j | 0) * W + (i | 0)) * 4]);
  const dots = []; for (let v = gap / 2, k = 0; v < H; v += gap * .866, k++) for (let u = (k % 2 ? 1 : .5) * gap; u < W; u += gap) {
    const i = u + (Math.random() - .5) * gap * .62, j = v + (Math.random() - .5) * gap * .62;
    // Dark dots are both smaller and dimmer, which deepens shadows twice; the power of .7 puts the middle tones back.
    if (read(i, j) < 20) continue; let sum = 0, n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = read(i + a * gap * .3, j + b * gap * .3); if (q > 20) { sum += q; n++; } } // the average under this dot
    const tone = clamp((sum / n - 28) / 227) ** .7, low = ease((j / H - .74) / .12), side = Math.min(ease((i / W - .05) / .16), ease((.95 - i / W) / .16)), fade = ease((1 - j / H) / .16) * (1 - low + low * side); // only the shoulders fade out
    dots.push([(i / W - .5) * 2 * W / H, 1 - j / H * 2, (.05 + 1.12 * tone) * fade]);
  }
  for (let i = dots.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [dots[i], dots[j]] = [dots[j], dots[i]]; }
  // The other objects need more dots than this one. The spare ones wait unseen behind it, spread over the same places.
  let n = 0; const next = () => { const k = n++, [px, py, tone] = dots[k % dots.length]; return [px, py, 0, 0, 0, 0, F.C.ice, k < dots.length ? tone : 0, 0]; };
  next.grain = 1.08 / ROWS / (.0056 * Math.sqrt(27600 / N) * 1.4); // the largest dots just touch
  return next;
};

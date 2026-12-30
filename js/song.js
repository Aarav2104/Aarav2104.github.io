// The song of the big orb: an original tune, written here as notes and played by the browser itself. There is no sound file, and nothing in it is taken from a record.
// Song.play(ended) starts it and must be called from a click; Song.stop() fades it out; Song.beat() is how many beats have gone by (null when it is silent), so the orb can dance in time.
window.Song = (() => {
  const BPM = 112, STEP = 60 / BPM / 4, BAR = STEP * 16, hz = (n) => 440 * 2 ** ((n - 69) / 12);
  // A part is four bars: [bass note, chord, melody], and a melody note is [step, note, length in steps]. 60 is middle C.
  const A = [
    [41, [57, 60, 64, 65], [[0, 69, 3], [3, 72, 3], [6, 74, 2], [8, 76, 4], [14, 74, 2]]], [43, [59, 62, 65, 67], [[0, 74, 3], [3, 71, 3], [6, 67, 6]]],
    [40, [59, 62, 64, 67], [[0, 67, 3], [3, 71, 3], [6, 74, 2], [8, 76, 3], [11, 74, 3]]], [45, [57, 60, 64, 67], [[0, 72, 6], [8, 69, 2], [10, 72, 2], [12, 74, 4]]]
  ], B = [
    [38, [57, 60, 62, 65], [[0, 77, 4], [4, 76, 2], [6, 74, 4], [10, 76, 2], [12, 77, 4]]], [43, [59, 62, 65, 67], [[0, 79, 6], [6, 77, 2], [8, 74, 6]]],
    [36, [55, 59, 60, 64], [[0, 76, 4], [4, 79, 2], [6, 76, 4], [10, 74, 2], [12, 72, 4]]], [45, [57, 60, 64, 67], [[0, 69, 2], [2, 72, 2], [4, 76, 6], [12, 74, 2], [14, 76, 2]]]
  ];
  // The order of the song: i = opening without melody, then the parts, and one last chord.
  const FORM = [...A.slice(2).map((b) => ['i', b]), ...A.map((b) => ['a', b]), ...A.map((b) => ['b', b]), ...B.map((b) => ['b', b]), ...B.map((b) => ['b', b]), ...A.map((b) => ['b', b]), ['end', [36, [55, 60, 64, 71], [[0, 72, 12]]]]];

  let hiss = null;
  function desk(ctx) { // everything runs through here: a soft echo, then a limiter so it never crackles
    const out = ctx.createGain(), lid = ctx.createDynamicsCompressor(), echo = ctx.createDelay(1), back = ctx.createGain(), wet = ctx.createGain(); out.gain.value = .6; lid.threshold.value = -12; lid.ratio.value = 6; echo.delayTime.value = STEP * 3; back.gain.value = .3; wet.gain.value = .26;
    out.connect(lid); lid.connect(ctx.destination); echo.connect(back); back.connect(echo); echo.connect(wet); wet.connect(out); hiss = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return { out, echo };
  }
  function note(ctx, to, t, type, n, len, vol, cut, soft = .008) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = type; o.frequency.value = hz(n); f.type = 'lowpass'; f.frequency.setValueAtTime(cut * 1.8, t); f.frequency.exponentialRampToValueAtTime(cut, t + Math.min(.25, len));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + soft); g.gain.setTargetAtTime(vol * .5, t + soft, .16); g.gain.setTargetAtTime(0, t + len * .85, .045); o.connect(f); f.connect(g); to.forEach((x) => g.connect(x)); o.start(t); o.stop(t + len + .3); return o;
  }
  const kick = (ctx, to, t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + .11); g.gain.setValueAtTime(.85, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(to); o.start(t); o.stop(t + .32); };
  const noise = (ctx, to, t, type, freq, vol, len) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(g); g.connect(to); s.start(t); s.stop(t + len + .02); };
  function bar(ctx, { out, echo }, i, t) {
    const [part, [bass, chord, tune]] = FORM[i], at = (s) => t + s * STEP + (s % 2 ? STEP * .16 : 0); // a little swing
    if (part === 'end') { kick(ctx, out, t); chord.forEach((n) => note(ctx, [out, echo], t, 'triangle', n, 2, .12, 1800)); note(ctx, [out], t, 'triangle', bass, 2, .4, 400); note(ctx, [out, echo], t, 'triangle', 84, 1.6, .12, 3000); return; }
    for (const s of [0, 4, 8, 12]) kick(ctx, out, at(s)); if (part !== 'i') for (const s of [4, 12]) { noise(ctx, out, at(s), 'bandpass', 1900, .42, .16); note(ctx, [out], at(s), 'triangle', 55, .08, .14, 900); }
    for (let s = 0; s < 16; s += part === 'b' ? 1 : 2) noise(ctx, out, at(s), 'highpass', 7800, s % 4 === 2 ? .17 : s % 2 ? .045 : .08, s % 4 === 2 ? .1 : .04);
    for (const [s, up] of [[0, 0], [3, 0], [6, 12], [8, 0], [11, 0], [14, 12]]) note(ctx, [out], at(s), 'sawtooth', bass + up, STEP * 1.8, .3, 420);
    for (const s of part === 'i' ? [2, 6, 10, 14] : [2, 6, 7, 10, 14]) chord.forEach((n) => note(ctx, [out, echo], at(s), 'sawtooth', n, STEP * 1.3, .05, 1500));
    if (part !== 'i') for (const [s, n, len] of tune) { const o = note(ctx, [out, echo], at(s), 'triangle', n, len * STEP, .3, 3200, .012); note(ctx, [out], at(s), 'square', n, len * STEP, .035, 2400, .012); if (len > 3) { const v = ctx.createOscillator(), d = ctx.createGain(); v.frequency.value = 5.4; d.gain.setValueAtTime(0, at(s)); d.gain.linearRampToValueAtTime(9, at(s) + .35); v.connect(d); d.connect(o.detune); v.start(at(s)); v.stop(at(s) + len * STEP + .3); } }
  }

  let now = null;
  function play(ended) {
    stop(); const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch {} // an iPhone on silent still plays it
    const ctx = new AC(), d = desk(ctx), me = now = { ctx, d, t0: ctx.currentTime + .12, next: 0 }; ctx.resume();
    const fill = () => { while (me.next < FORM.length && me.t0 + me.next * BAR < ctx.currentTime + 1.3) { bar(ctx, d, me.next, me.t0 + me.next * BAR); me.next++; } if (ctx.currentTime > me.t0 + (FORM.length - 1) * BAR + 2.6) { stop(); if (ended) ended(); } }; fill(); me.timer = setInterval(fill, 200); return true;
  }
  function stop() { if (!now) return; const { ctx, d, timer } = now; now = null; clearInterval(timer); d.out.gain.setTargetAtTime(0, ctx.currentTime, .09); setTimeout(() => { ctx.close(); if (navigator.audioSession && !now) try { navigator.audioSession.type = 'auto'; } catch {} }, 600); }
  const beat = () => (now ? Math.max(0, (now.ctx.currentTime - (now.ctx.outputLatency || 0) - now.t0) / (STEP * 4)) : null);
  return { play, stop, beat, bar, desk, FORM, BAR };
})();

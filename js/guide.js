// The guide. A glowing orb with live eyes sits large in the opening screen, where a click makes it play a song (song.js), turn purple and dance; scroll, and it shrinks into the corner and waits there as a button. Click it and Jarvis 2.1 comes: the robot of the last section, solid now, at full size, with a chat to ask it something. While it explains, the chat is gone: it flies to the part of the page that holds the answer, points, gestures and speaks, with nothing written on the screen. Only when the voice is off, or the browser cannot speak, are the words shown. When the work is done it goes back to its place and turns into dots again.
// What it says is in answers.js. Questions are matched here, in the browser, and are never sent anywhere.
(() => {
  const A = window.Answers, root = document.documentElement; if (!A) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 48rem)'), still = () => calm.matches || root.classList.contains('paused');
  const $ = (s, el = document) => el.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const here = (location.pathname.match(/projects\/([\w-]+)\.html/) || [])[1] || null, homeUrl = here ? '../index.html' : 'index.html';
  const keep = { get: (s, k) => { try { return s.getItem(k); } catch { return null; } }, set: (s, k, v) => { try { v === null ? s.removeItem(k) : s.setItem(k, v); } catch {} } };

  /* ---------- finding the answer ---------- */
  const byId = Object.fromEntries(A.list.map((a) => [a.id, a])), clean = (t) => ' ' + t.toLowerCase().replace(/c\+\+/g, 'cpp').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const filler = new Set('a an the is are was were do does did can could would should will you your yours he his him she her they their them it its this that these those me my mine i we us our of in on at to for with and or any some about have has had be been tell show give explain describe please what which who how why when where aarav aaravs garg know use used using work works much many more also so just want'.split(' '));
  const far = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; let old = [], row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) { next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], old[j - 2] + 1); } old = row; row = next; } return row[b.length]; }; // two swapped letters count as one mistake
  const REAL = new Set('contact contract prime prize forest format story store police policy board broad quite quiet'.split(' ')), stem = (w) => w.replace(/s$/, ''), apart = (a, b) => stem(a) !== stem(b) && REAL.has(stem(a)) && REAL.has(stem(b)); // real words that only look like spelling mistakes of each other
  const same = (a, b) => a === b || (!apart(a, b) && ((a.length > 3 && (a + 's' === b || b + 's' === a)) || (a.length > 4 && b.length > 4 && far(a, b) <= (Math.min(a.length, b.length) > 7 ? 2 : 1))));
  const pairs = new Map(), alike = (a, b) => { if (Math.abs(a.length - b.length) > 2) return false; const k = a + ' ' + b; let v = pairs.get(k); if (v === undefined) pairs.set(k, v = same(a, b)); return v; }; // each pair of words is compared once
  // Longer phrases count for more, so "best project" beats "project". A word may be misspelt a little.
  const known = new Map(), read = (key) => { let r = known.get(key); if (!r) { const k = clean(key).trim(), n = k.split(' '); known.set(key, r = { k, n, whole: key[0] === '=', base: k.length / 40, pad: ` ${k} ` }); } return r; };
  const score = (keys, text) => {
    const words = text.trim().split(' '); let best = 0;
    for (const key of keys) {
      const { k, n, whole, base, pad } = read(key); if (whole) { if (text.replace(/^ (so|ok|okay|hey|and|now|please|well) /, ' ') === pad) best = Math.max(best, 9); continue; }
      if (1 + n.length * 1.5 + base <= best) continue; // it could not win anyway
      let hit = 0; if (text.includes(pad)) hit = 1 + n.length * 1.5 + base;
      else if (n.length > 1 || !filler.has(k)) { let from = 0; if (n.every((w) => { const at = words.findIndex((x, i) => i >= from && alike(x, w)); if (at < 0 || (from && at > from + 1)) return false; from = at + 1; return true; })) hit = .7 + n.length * 1.4 + base; }
      best = Math.max(best, hit);
    } return best;
  };
  const rank = (text) => A.list.map((a) => [score(a.keys, text) - (a.broad ? .5 : 0), a]).filter((r) => r[0] > 0).sort((a, b) => b[0] - a[0]);
  let lastProject = here;

  // Three ways to talk about a project: one side of it at its own chapter, a short word on the home page, or the whole walk through its page.
  const NEXT = ['why', 'approach', 'how', 'stack', 'choice', 'hard', 'learned', 'try', 'test', 'limit', 'next', 'scale', 'code'], follow = (id, told) => NEXT.filter((s) => !told.includes(s)).slice(0, 4).map((s) => `${id}:${s}`);
  const projectAnswer = (id, side) => { const p = A.projects[id]; lastProject = id; return { id: `${id}:${side}`, on: id, steps: [[p.spots[side], p[side]]], more: [...follow(id, [side, ...NEXT.slice(0, NEXT.indexOf(side))]), `deep:${id}`, 'projects'] }; };
  const briefAnswer = (id) => { const p = A.projects[id]; return { id: 'brief:' + id, steps: [[`${p.id} .say`, p.what]], more: [`open:${id}`, `${id}:how`, `${id}:hard`, 'top-projects'] }; };
  const openAnswer = (id) => { const p = A.projects[id]; lastProject = id; return here ? deepAnswer(id) : { id, steps: [[`${p.id} .say`, p.line], [`${p.id} .btns a`, 'Let me open it and walk you through the whole story.']], then: 'deep:' + id, more: [] }; };
  const deepAnswer = (id) => {
    const p = A.projects[id], order = ['what', 'why', 'approach', 'how', 'hard', 'choice', 'limit', 'next']; lastProject = id; const steps = order.map((s) => [p.spots[s], p[s]]);
    if (here === id) { const top = ([s]) => { const el = $(s); return el ? el.getBoundingClientRect().top + scrollY : 0; }; steps.sort((a, b) => top(a) - top(b)); } // down the page, never back and forth
    return { id: 'deep:' + id, on: id, steps, more: [`${id}:stack`, `${id}:try`, `${id}:learned`, `${id}:test`, 'projects', 'hire'] };
  };
  const fetchAnswer = (id) => { const [p, side] = id.split(':'); if (p === 'deep' || p === 'open') return deepAnswer(side); if (p === 'brief') return briefAnswer(side); return A.projects[p] ? (side ? projectAnswer(p, side) : openAnswer(p)) : byId[id]; };
  const label = (id) => { const [p, side] = id.split(':'); if (p === 'deep') return 'Explain this project'; if (p === 'open') return here || !side ? 'Open the full story' : `Open ${A.projects[side].name}`; return A.projects[p] ? (side ? A.sides[side].q : `Explain ${A.projects[p].name}`) : byId[id].q; };
  // Polite words around a question are not the question: "Hey Jarvis, can you please tell me ... in detail".
  const plain = (q) => { const t = q.replace(/^((hey|hi|hello|ok|okay|so|well|now|please|jarvis)\b[\s,.!]*)+(?!there\b|please\b)(?=.*\w{3})/i, '').replace(/^(i (just )?want to know|(can|could|would) you (please )?tell me)\s+(?=.{8,})/i, '').replace(/[\s,]+(please|jarvis|in (more )?detail)(?=[\s?.!]*$)/gi, ''); return t.trim() ? t : q; };
  // "The second project" and "the last one" become names, and a few words are orders and not questions.
  const ORDER = Object.keys(A.projects), NUM = { first: 0, one: 0, 1: 0, '1st': 0, second: 1, two: 1, 2: 1, '2nd': 1, third: 2, three: 2, 3: 2, '3rd': 2, fourth: 3, four: 3, 4: 3, '4th': 3, fifth: 4, five: 4, 5: 4, '5th': 4, sixth: 5, six: 5, 6: 5, '6th': 5, last: 5, final: 5 };
  const named = (q) => q.replace(/\b(first|second|third|fourth|fifth|sixth|last|final|1st|2nd|3rd|4th|5th|6th) project\b(?! ever)|\bproject (?:number |no\.? ?)?([1-6]|one|two|three|four|five|six)\b/gi, (_, a, b) => A.projects[ORDER[NUM[(a || b).toLowerCase()]]].name);
  const ORDERS = [
    ['repeat', /^ (please )?(can you |could you )?(repeat|say (that|it|this) again|again|once more|one more time|pardon|come again|what did you say)( (it|that|this))?( again)?( please)? $/],
    ['more', /^ (please )?(tell me more|more|what else|anything else|go on|continue|keep going|and|then)( about (it|that|this))?( please)? $/],
    ['next', /^ (please )?(now )?(explain |describe )?((go|move|take me|show me|open)( to)? )?(the )?(next)( (project|one|page))?( please)? $/], ['previous', /^ (please )?(now )?(explain |describe )?((go|move|take me|show me|open)( to)? )?(the )?(previous|last one|back)( (project|one|page))?( please)? $/],
    ['mute', /^ (please )?(mute|be quiet|quiet|silence|shut up|stop talking|stop speaking|(turn|switch) off (the |your )?(sound|voice)|(sound|voice) off|no sound)( please)? $/], ['unmute', /^ (please )?(unmute|speak|speak up|talk to me|(turn|switch) on (the |your )?(sound|voice)|(sound|voice) on)( please)? $/],
    ['stop', /^ (please )?(stop|close|exit|quit|cancel|go away|never ?mind|leave|hide)( it| this| the chat)?( please)? $/]
  ];

  function find(asked) {
    const order = ORDERS.find(([, r]) => r.test(clean(asked))); if (order) return { answers: [], order: order[0] };
    const question = named(plain(asked)), whole = clean(question), found = [], add = (a) => { if (a && !found.some((f) => f.id === a.id)) found.push(a); };
    const look = (text) => {
      const ones = Object.entries(A.projects).map(([id, p]) => [score(p.keys, text), id]).filter((r) => r[0] >= 2).sort((a, b) => b[0] - a[0]);
      const side = Object.entries(A.sides).map(([id, s]) => [score(s.keys, text), id]).sort((a, b) => b[0] - a[0])[0], best = rank(text)[0];
      const page = best && best[1].on, about = side[0] >= 2 ? side[1] : null;
      if (ones.length) { // a detail of the project named wins over the project itself, and a side wins over the whole story
        const two = ones.filter((r) => r[0] >= 2.5).slice(0, 3), own = rank(text).find((r) => r[1].on === ones[0][1] && r[0] >= 2 && r[0] > ones[0][0] - 1.5 && r[1].keys.some((k) => !A.projects[ones[0][1]].keys.includes(k) && score([k], text) >= 2)); if (two.length < 2 && own && own[0] >= side[0] - .3) return [own[1]];
        if (best && !page && !about && best[0] > ones[0][0] + 1.2 && !best[1].broad) return [best[1]];
        const all = two.length ? two : ones.slice(0, 1); return all.map((r) => (about ? projectAnswer(r[1], about) : all.length > 1 ? briefAnswer(r[1]) : here === r[1] ? deepAnswer(r[1]) : openAnswer(r[1]))); }
      const it = / it | its | this | that | the project /.test(text), person = / (aarav|aaravs|you|your|yourself) /.test(text) && !it;
      if (about && lastProject && (!best || (person ? side[0] > best[0] + .8 : side[0] >= best[0] - .2 || (it && best[0] < 5.5)))) return [projectAnswer(lastProject, about)];
      if (here && /\b(this|the) (project|page|story)\b|\bit\b/.test(text) && (!best || best[1].id === 'projects' || best[1].id === 'about')) return [deepAnswer(here)];
      if (about === 'learned' && !it && !(best && best[0] >= 2)) return [byId.learn];
      return best && best[0] >= (best[1].broad ? 1.5 : 2) ? [best[1]] : [];
    };
    const missing = A.unknown.find((u) => whole.includes(` ${clean(u).trim()} `));
    if (missing && !(rank(whole)[0] && rank(whole)[0][0] >= 5)) return { answers: [{ id: 'unknown', steps: [[null, `${(question.match(new RegExp(missing.replace(' ', '.'), 'i'))?.[0] || missing).replace(/^./, (c) => c.toUpperCase())} is not on Aarav’s resume yet. Aarav learns new tools by building with them, and here is the base they would start from.`], ...byId.skills.steps.slice(0, 3)], more: byId.skills.more }] };
    // "About yourself and your projects" is two questions; each part finds its own answer.
    const bits = question.split(/[?.!;,]+\s|[?!;]|\b(?:and then|and also|and|also|then|plus)\b/i).map(clean).filter((b) => b.trim()), parts = bits.length > 1 ? bits.map(look) : [];
    const full = look(whole), strong = full.length === 1 && rank(whole)[0] && rank(whole)[0][0] >= 5.5;
    // Two complete questions in one sentence: both get an answer, even if one of them matches very well.
    const two = parts.length > 1 && parts.every((p) => p.length) && bits.every((b) => b.trim().split(' ').length > 2 && !/ (it|that|them) /.test(b)) && new Set(parts.map((p) => p[0].id)).size === parts.length && parts.some((p) => p[0].id === full[0]?.id);
    if ((strong && !two) || !parts.some((p) => p.length)) full.forEach(add); else parts.forEach((p) => p.forEach(add));
    const real = found.filter((a) => !['hello', 'thanks'].includes(a.id)); if (real.length) return { answers: real.length > 1 ? real.slice(0, 4).map((a) => (A.projects[a.id] ? briefAnswer(a.id) : a)) : real };
    if (found.length) return { answers: found.slice(0, 1) };
    return { answers: [], near: [...new Set([...rank(whole).slice(0, 2).map((r) => r[1].id), 'contact', 'projects', 'hire'])].slice(0, 4) };
  }

  /* ---------- the robot and its bubble ---------- */
  const box = document.createElement('div'); box.className = 'guide'; box.innerHTML = `
    <div class="g-bot" aria-hidden="true"><canvas width="1" height="1"></canvas></div>
    <button class="g-orb" type="button" aria-expanded="false" aria-controls="g-talk" aria-label="Ask about Aarav"><span class="g-ball"><svg viewBox="-100 -100 200 200" aria-hidden="true"><g><path/><path/><path/><path/><path class="g-sign"/><path class="g-sign"/></g></svg></span><span class="g-notes" aria-hidden="true">${'<svg viewBox="0 0 24 24"><path d="M9 18.5V5l11-2.5v13"/><circle cx="6" cy="18.5" r="3"/><circle cx="17" cy="15.5" r="3"/></svg>'.repeat(4)}</span><span class="g-tag" aria-hidden="true">Ask me</span></button>
    <section class="g-talk" id="g-talk" aria-label="Jarvis 2.1, the guide" hidden>
      <div class="g-head"><strong>Jarvis 2.1</strong>
        <button class="g-icon g-sound" type="button"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.500h3l4.500-4v13l-4.500-4H3z"/><path class="g-wave" d="M13 7a4 4 0 010 6M15.200 4.800a7 7 0 010 10.400" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/><path class="g-mute" d="M13.200 7.700l4.600 4.600M17.800 7.700l-4.600 4.600" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/></svg></button>
        <button class="g-icon g-close" type="button" aria-label="Close the guide"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
      <p class="g-say" aria-hidden="true"></p><p class="sr" role="status"></p>
      <div class="g-tour"><span class="g-count"></span><button class="g-icon g-sound" type="button"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.500h3l4.500-4v13l-4.500-4H3z"/><path class="g-wave" d="M13 7a4 4 0 010 6M15.200 4.800a7 7 0 010 10.400" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/><path class="g-mute" d="M13.200 7.700l4.600 4.600M17.800 7.700l-4.600 4.600" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/></svg></button><button type="button" class="g-next">Next</button><button type="button" class="g-stop">Stop</button></div>
      <div class="g-ask"><div class="g-chips"></div>
        <form class="g-form"><label class="sr" for="g-q">Ask about Aarav</label><input id="g-q" type="text" autocomplete="off" maxlength="160" placeholder="Ask an interview question"><button type="submit">Ask</button></form></div>
    </section>`;
  document.body.append(box); box.append(box.querySelector('[role=status]')); // stays readable for screen readers while the bubble is hidden
  const bot = $('.g-bot', box), orb = $('.g-orb', box), talk = $('.g-talk', box), said = $('.g-say', box), live = $('[role=status]', box), chips = $('.g-chips', box), form = $('.g-form', box), input = $('#g-q', box), count = $('.g-count', box), sounds = [...box.querySelectorAll('.g-sound')], contact = $('#contact'), bigBot = $('.bot'), bigSpeech = $('.speech');
  let mode = 'rest', aim = null, out = false; // out: the robot has left its place to explain. rest, ask or tour

  /* ---------- voice ---------- */
  const synth = window.speechSynthesis; let loud = keep.get(localStorage, 'voice') !== 'off' && !!synth, voice = null, speaking = false;
  const pickVoice = () => { const all = synth ? synth.getVoices().filter((v) => /^en/i.test(v.lang)) : [], order = [/natural.*(guy|ryan|prabhat|andrew|brian)|(guy|ryan|prabhat|andrew|brian).*natural/i, /natural/i, /google uk english male/i, /david|mark|ravi|daniel|george/i]; voice = order.map((r) => all.find((v) => r.test(v.name))).find(Boolean) || all[0] || null; };
  if (synth) { pickVoice(); synth.addEventListener?.('voiceschanged', pickVoice); } else sounds.forEach((b) => { b.hidden = true; });
  const showSound = () => sounds.forEach((b) => { b.setAttribute('aria-label', loud ? 'Turn the voice off' : 'Turn the voice on'); b.classList.toggle('off', !loud); }); showSound();
  let hush = () => {}, dumb = false; // dumb: the browser refused to speak
  const showWords = () => { const show = !loud || dumb || !voice; if (box.classList.contains('words') !== show) { box.classList.toggle('words', show); return true; } return false; };
  for (const b of sounds) b.addEventListener('click', () => { loud = !loud; keep.set(localStorage, 'voice', loud ? 'on' : 'off'); showSound(); showWords(); if (!loud && synth) synth.cancel(); });

  // Says one text: spoken if the voice is on, and written letter by letter at the same pace. Resolves when it is finished or skipped.
  // In the chat the whole text stays; while explaining, only the sentence being said is shown.
  const sentences = (text) => (text.match(/[^.!?:]+(?:[.!?:](?=\S)[^.!?:]+)*[.!?:]*\s*/g) || [text]).reduce((l, p) => { if (l.length && l[l.length - 1].length < 42) l[l.length - 1] += p; else l.push(p); return l; }, []);
  let turn = 0, line = 0, phrase = '', lineAt = 0;
  function speak(text) {
    const mine = ++turn, parts = sentences(text), short = mode === 'tour'; let head = 0, tail = short ? parts[0].length : text.length; line = 0; phrase = parts[0]; lineAt = clock; live.textContent = text; speaking = true; if (synth) synth.cancel();
    let shown = 0, over; const paint = (n) => { shown = Math.max(shown, Math.min(text.length, n)); said.innerHTML = ''; said.append(text.slice(head, shown)); const rest = document.createElement('span'); rest.className = 'g-rest'; rest.textContent = text.slice(shown, tail); said.append(rest); };
    paint(still() ? text.length : 0);
    const done = new Promise((r) => { over = r; }); hush = () => { if (mine === turn) turn++; if (synth) synth.cancel(); paint(text.length); speaking = false; over(false); }; const next = (from, part) => { phrase = part; lineAt = clock; if (short) { head = from; tail = from + part.length; } paint(from); };
    (async () => {
      let start = 0;
      for (const part of parts) {
        if (start) { line++; next(start, part); }
        let words = part.trim(); for (const [a, b] of A.aloud) words = words.replace(a, b);
        const t0 = performance.now(); let began = 0, ended = !loud, pace = loud ? 15.5 : 24; const u = loud && voice !== undefined ? new SpeechSynthesisUtterance(words) : null;
        if (u) { if (voice) { u.voice = voice; u.lang = voice.lang; } u.rate = 1.04; u.pitch = 1.08; u.onstart = () => { began = performance.now(); dumb = false; }; u.onend = u.onerror = () => { ended = true; }; speak.now = u; synth.speak(u); }
        for (;;) {
          if (mine !== turn) return; const now = performance.now(); let from = began || t0;
          if (u && !began && !ended) { if (now - t0 < 1500) { await wait(30); continue; } synth.cancel(); ended = true; from = t0 + 1500; dumb = true; if (showWords() && short) { fit(text); paint(start); arrange(); } } // the browser would not speak: write instead
          const n = (now - from) / 1000 * pace; if (!still()) paint(start + Math.min(part.length, n));
          if (ended && (n >= part.length || (began && loud))) break; if (u && now - from > words.length * 130 + 4000) { synth.cancel(); break; }
          await wait(30);
        }
        start += part.length; if (!still()) paint(start); else if (short) await wait(500 + part.length * 45); if (mine !== turn) return;
      }
      if (mine !== turn) return; if (!loud) await wait(still() ? (short ? 600 : 1200 + text.length * 45) : 900 + text.length * 16); if (mine !== turn) return; paint(text.length); speaking = false; over(true);
    })();
    return done;
  }

  /* ---------- drawing: the solid robot of jarvis.js, in its own canvas ---------- */
  const canvas = $('canvas', bot); let draw = null;
  const VIEW = [216, 203], UNIT = VIEW[1] / 2 * Jarvis.ZOOM; // the canvas before scaling, and one unit of the robot in it
  const full = () => innerHeight * (small.matches ? .3 : .52) / 2 / UNIT; // the same size as in the last section
  let tried = false;
  function build() {
    if (tried || !window.Solids) return; tried = true;
    draw = Jarvis.solid(canvas, VIEW[1] / VIEW[0]); if (!draw) return;
    const fitCanvas = () => { const q = Math.min(2, Math.max(1.25, devicePixelRatio || 1)) * full(); canvas.width = Math.round(VIEW[0] * q); canvas.height = Math.round(VIEW[1] * q); frame.key = ''; }; fitCanvas(); addEventListener('resize', fitCanvas); box.classList.add('drawn');
  }
  canvas.addEventListener('webglcontextlost', () => { draw = null; box.classList.remove('drawn'); });

  /* ---------- where it stands ---------- */
  const nest = $('.nest'), corner = { x: 0, y: 0, size: 62 }, held = {}; let big = nest && scrollY < innerHeight * .3 ? 1 : 0;
  const spot = { x: 0, y: 0, k: .5 }, goal = { x: 0, y: 0, k: .5 }; let trip = null, seen = 0, clock = 0, lastNow = 0, greeted = -9, homeNow = false;
  const atHome = () => { if (!contact || !root.classList.contains('dots-on')) return false; return contact.getBoundingClientRect().top < innerHeight * .45; }; // the big robot of the last section is on screen: they are the same robot
  const bigRect = () => bigBot.getBoundingClientRect();
  const overlap = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  // The robot's place is the last section. When that is further down the page, it waits just below the screen.
  const lair = () => { const r = bigBot && root.classList.contains('dots-on') ? bigRect() : null, h = innerHeight; if (r && r.top < h) { const k = r.height / 2.4 / UNIT, cy = r.top + r.height * 1.3 / 2.4; return { k, x: r.left + r.width / 2 - VIEW[0] * k / 2, y: cy - (VIEW[1] / 2 + .13 * UNIT) * k }; } const k = full(); return { k, x: root.clientWidth * (small.matches ? .5 : .74) - VIEW[0] * k / 2, y: h + 30 }; };
  const body = (x, y, k) => ({ left: x + 57 * k, right: x + 159 * k, top: y + 17 * k, bottom: y + 188 * k }); // the robot without the empty edge around it
  // While the robot stands in front of an object made of dots, that object steps back.
  function dim() {
    const h = innerHeight, mid = [...document.querySelectorAll('[data-shape]')].find((e) => { const r = e.getBoundingClientRect(); return r.top < h * .5 && r.bottom > h * .5; }), front = out && !!mid && mid !== contact && !(mid.matches('.hero') && !small.matches);
    root.classList.toggle('guide-front', front); root.classList.toggle('guide-away', metal > .4 && !!contact && contact.getBoundingClientRect().top < h * .6);
  }
  function arrange(move = true) {
    const w = root.clientWidth, h = innerHeight, phone = small.matches, dock = $('.dock'), dr = dock && dock.getBoundingClientRect(), floor = dr && dr.top < h && dr.bottom > h - 4 ? h - dr.height - 6 : h - 14, home = atHome(), R = phone ? 50 : 62; homeNow = home;
    Object.assign(corner, { x: w - R - 12, y: phone ? 64 : floor - R - 34, size: R }); if (!move) seatOrb(1); talk.hidden = mode === 'rest'; box.classList.toggle('out', out);
    if (mode !== 'rest') {
      const k = full() * (phone ? 1 : Math.min(1, w / 1150)), bw = VIEW[0] * k, bh = VIEW[1] * k, tw = talk.offsetWidth, th = talk.offsetHeight, hot = [], bar = phone ? 58 : 74, free = !out || home;
      if (mode === 'tour' && aim) hot.push([aim.getBoundingClientRect(), 24]);
      for (const e of document.querySelectorAll('.scene-text, .hero-text, .p-in, .next-in')) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < h) hot.push([r, phone ? .4 : 3]); }
      const hero = $('.hero'), front = hero && !phone && hero.getBoundingClientRect().bottom > h * .6; 
      if (home) hot.push([bigRect(), phone ? 1 : 5], [$('.end-text').getBoundingClientRect(), phone ? .4 : 2]);
      const spots = phone ? [['mid', (w - bw) / 2 - 6, bar - 4], ['mid', (w - bw) / 2 - 6, floor - bh]] : [['right', w - bw - R + 41 * k, floor - bh + 6 * k], ['left', 36 - 47 * k, floor - bh + 6 * k], ...(front ? [['mid', w * .455 - bw / 2, floor - bh + 6 * k]] : [])], all = [];
      for (const [side, bx, by] of free ? [['none', 0, 0]] : spots) {
        const B = body(bx, by, k), xs = phone ? [(w - tw) / 2] : free ? [w - R - 26 - tw, 22] : side === 'right' ? [B.left - tw + 6 * k] : side === 'left' ? [B.right - 6 * k] : [B.left - tw + 6 * k, B.right - 6 * k], ys = phone ? [floor - th, bar, bar + bh * .55] : free ? [floor - th - 8, bar] : [floor - th - 8, B.top + 20, bar];
        for (const tx of xs) for (const ty of ys) { const T = { left: tx, right: tx + tw, top: ty, bottom: ty + th }; if (tx < 6 || tx + tw > w - 6) continue; all.push({ bx, by, tx, ty, side, cost: hot.reduce((s, [r, m]) => s + (overlap(T, r) * 1.2 + (free ? 0 : overlap(B, r))) * m, 0) + (free ? 0 : overlap(T, { ...B, bottom: B.top + 100 * k }) * 2 + (phone && mode === 'ask' ? overlap(T, B) * 5 : 0)) + (side === 'left' ? 900 : 0) + (phone && !free && by > h * .4 ? 30000 : 0) + ys.indexOf(ty) * 600 + xs.indexOf(tx) * 500 + (spot.side && spot.side !== side ? 2500 : 0) }); }
      }
      const best = all.sort((a, b) => a.cost - b.cost)[0]; if (best) { spot.side = best.side; Object.assign(goal, { k, x: best.bx, y: best.by }); talk.style.transform = `translate(${best.tx.toFixed(1)}px, ${clamp(best.ty, 8, Math.max(8, h - th - 8)).toFixed(1)}px)`; }
    }
    if (!out || home) Object.assign(goal, lair());
    dim(); const gone = Math.hypot(goal.x - spot.x, goal.y - spot.y);
    if (!move || still() || !seen) { Object.assign(spot, goal); trip = null; place(); }
    else if (gone > 60) trip = { x: spot.x, y: spot.y, k: spot.k, t: 0, time: clamp(gone / 700, .9, 1.5), lift: Math.min(70, gone * .1) }; else if (!trip) trip = { x: spot.x, y: spot.y, k: spot.k, t: 0, time: .35, lift: 0 };
  }
  // The robot leaves from where it lives now, which moves as the page scrolls.
  const come = () => { if (!draw && !tried) build(); if (!out) { Object.assign(spot, lair()); trip = null; out = true; if (!still()) metal = Math.min(metal, .02); } };
  const place = () => { bot.style.transform = `translate(${spot.x.toFixed(2)}px, ${spot.y.toFixed(2)}px) scale(${spot.k.toFixed(4)})`; };
  /* ---------- how it moves and what its face says ---------- */
  // Every gesture sets where both arms, the head and the eyes want to be; they always glide there.
  const REST = Jarvis.REST, arm = (o) => ({ ...REST, ...o }), me = { arms: [arm(), arm()], head: { tilt: 0, turn: 0, nod: 0 }, lean: 0, turn: 0 }; let metal = 0, mouth = 0; // metal: 0 is dots, 1 is metal
  const GESTURE = {
    idle: (t) => ({ arms: [arm({ bend: .3 + Math.sin(t * 1.1) * .05 }), arm({ bend: .3 + Math.sin(t * 1.1 + .6) * .05 })], look: 'calm' }),
    wave: (t) => ({ arms: [arm({ up: 1, side: 1.75 + Math.sin(t * 9) * .32, bend: 0, twist: 1.57, thumb: .1, index: .05, rest: .08 }), arm({ bend: .5 })], head: { tilt: .12 }, look: 'happy' }),
    fly: () => ({ arms: [arm({ up: .38, fwd: -.35, bend: .3 }), arm({ up: .38, fwd: -.35, bend: .3 })], look: 'wide' }),
    open: (t) => ({ arms: [arm({ fwd: .32 + Math.sin(t * 2.6) * .1, bend: 1.3 + Math.sin(t * 3.1) * .16, up: .26 + Math.sin(t * 1.7) * .1, twist: 1.15, thumb: .1, index: .1, rest: .2 }), arm({ fwd: .3 + Math.sin(t * 2.6 + 1.4) * .1, bend: 1.25 + Math.sin(t * 3.1 + 1) * .16, up: .26 + Math.sin(t * 1.7 + 1) * .1, twist: 1.15, thumb: .1, index: .1, rest: .2 })], look: 'talk' }),
    count: (t) => ({ arms: [arm({ fwd: .55, up: .3, bend: 2.05 + Math.sin(t * 4) * .1, twist: -1.35, index: 0, rest: 1.5, thumb: 1 }), arm({ bend: .7, fwd: .1 })], head: { nod: -.04, tilt: -.05 }, look: 'wide' }),
    think: (t) => ({ arms: [arm({ fwd: .75, up: -.22, bend: 2.15 + Math.sin(t * 1.5) * .05, twist: .2, index: .5, rest: 1.1, thumb: .3 }), arm({ fwd: .3, up: -.1, bend: 1.45, twist: .3 })], head: { tilt: -.14, nod: .05 }, look: 'curious' }),
    joy: (t) => ({ arms: [arm({ up: .85 + Math.sin(t * 5) * .1, side: 1.15, twist: 1.5, bend: .2, thumb: .1, index: .05, rest: .1 }), arm({ up: .85 + Math.sin(t * 5 + .5) * .1, side: 1.15, twist: 1.5, bend: .2, thumb: .1, index: .05, rest: .1 })], head: { tilt: Math.sin(t * 2.5) * .08, nod: -.06 }, look: 'happy' }),
    shrug: () => ({ arms: [arm({ up: .42, bend: 1.15, side: .55, twist: 1.6, thumb: .1, index: .1, rest: .2 }), arm({ up: .42, bend: 1.15, side: .55, twist: 1.6, thumb: .1, index: .1, rest: .2 })], head: { tilt: .16, nod: .06 }, look: 'sorry' })
  };
  // Pointing at the marked text, with the arm on that side.
  const reach = (t, dx, dy, hand) => { const k = dx < 0 ? 1 : 0, up = clamp(Math.atan2(Math.abs(dx), dy), .55, 2.15), one = hand ? arm({ up, side: .12, bend: .35, twist: 1.3, thumb: .1, index: .06, rest: .12 }) : arm({ up, side: .1, bend: .3 + Math.sin(t * 2.2) * .07, index: 0, rest: 1.5, thumb: 1 }), other = arm({ bend: .9, fwd: .15, up: .15, twist: .7 }); return { arms: k ? [other, one] : [one, other], look: hand ? 'talk' : 'calm' }; };
  function act() {
    const t = clock, g = t - greeted; if (box.classList.contains('going') || (trip && trip.lift > 20 && trip.t < .8)) return GESTURE.fly(); if (t < mood.until && mood.look === 'sorry') return GESTURE.shrug(); if (g < 2.6) return GESTURE.wave(t);
    if (!out) return GESTURE.idle(t); if (mode !== 'tour') return speaking ? GESTURE.open(t) : GESTURE.idle(t);
    if (!speaking) return GESTURE.joy(t); const long = t - lineAt > 3.4, a = aim && aim.getBoundingClientRect(), dx = a ? a.left + a.width / 2 - spot.x - VIEW[0] * spot.k / 2 : 0, dy = a ? spot.y + VIEW[1] * spot.k * .5 - a.top - a.height / 2 : 0, to = () => reach(t, dx, -dy, line % 2);
    if (a && !long && line === 0) return to(); if (long) return GESTURE.open(t);
    if (/\b(not|no|but|hard|harder|problem|weak|weakness|limits?|never|without|cannot|fail\w*|wrong|mistake)\b/i.test(phrase)) return GESTURE.think(t); if (/\b(best|proud|love|goal|hire|job|strong\w*|works|won|top)\b|!/i.test(phrase)) return GESTURE.joy(t); if (/\b(one|two|three|four|five|six|twelve|first|second|\d+)\b/i.test(phrase)) return GESTURE.count(t);
    return line % 3 === 1 ? GESTURE.open(t) : a ? to() : GESTURE.open(t);
  }
  const glance = { on: true, next: 0 };
  function frame(now) {
    requestAnimationFrame(frame); const gone = (now - lastNow) / 1000 || 0, dt = Math.min(.05, gone); lastNow = now; if (document.hidden) return; const quiet = still(); if (!quiet) clock += dt;
    if (bigSpeech) bigSpeech.style.visibility = mode === 'rest' ? '' : 'hidden';
    if (!out || homeNow) { Object.assign(goal, lair()); if (out && !trip) { Object.assign(spot, goal); place(); } }
    let vx = 0; if (trip) { trip.t = Math.min(1, trip.t + Math.min(gone, .4) / trip.time); const t = trip.t, e = t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2, x = spot.x; spot.x = trip.x + (goal.x - trip.x) * e; spot.y = trip.y + (goal.y - trip.y) * e - Math.sin(Math.PI * e) * trip.lift; spot.k = trip.k + (goal.k - trip.k) * e; vx = (spot.x - x) / Math.max(dt, .001); place(); if (trip.t >= 1) trip = null; }
    seatOrb(quiet ? 1 : 1 - Math.exp(-Math.min(gone, .1) * 9)); face(quiet, dt);
    // Dots gather into metal when it is called, and let go again when it is back in its place.
    const was = metal, near = !out && !trip && !(contact && root.classList.contains('dots-on') && bigRect().top < innerHeight); metal = quiet ? +out : near || (!out && !metal) ? 0 : clamp(metal + (out || trip ? 1 : -1) * Math.min(gone, .2) / .95); const shown = metal > 0; if (box.classList.contains('seen') !== shown) box.classList.toggle('seen', shown); if (was > .4 !== metal > .4) dim();
    if (!draw || !shown) return; if (quiet && frame.key === (frame.key = [mode, line, spot.k, spot.side, canvas.width, homeNow].join())) return;
    const G = act(), f = quiet ? 1 : 1 - Math.exp(-dt * 7.5), a = aim && mode === 'tour' ? aim.getBoundingClientRect() : mode === 'ask' ? talk.getBoundingClientRect() : null, hx = spot.x + VIEW[0] * spot.k / 2, hy = spot.y + VIEW[1] * spot.k * .3, dx = a ? clamp((a.left + a.width / 2 - hx) / 420, -1) : 0, dy = a ? clamp((a.top + a.height / 2 - hy) / 380, -1) : 0;
    if (clock > glance.next) { glance.on = !glance.on; glance.next = clock + (glance.on ? 1.5 + Math.random() * 1.4 : 1.2 + Math.random() * 1.6); } // looks at what it explains, then at the visitor
    const there = glance.on ? 1 : .25, H = { tilt: 0, turn: 0, nod: 0, ...G.head }; mouth += ((speaking ? 1 : 0) - mouth) * Math.min(1, dt * 6);
    H.turn += dx * .5 * there + (quiet ? 0 : Math.sin(clock * .5) * .06); H.nod += dy * .22 * there + (quiet ? 0 : mouth * Math.sin(clock * 5.2) * .035); H.tilt += quiet ? 0 : Math.sin(clock * .8) * .03 + mouth * Math.sin(clock * 2.3) * .03;
    for (const k in H) me.head[k] += (H[k] - me.head[k]) * f; G.arms.forEach((o, i) => { for (const k in REST) me.arms[i][k] += (o[k] - me.arms[i][k]) * f; }); me.lean += (clamp(vx / 1400, -.28, .28) - me.lean) * f; me.turn += (dx * .2 + clamp(vx / 1800, -.35, .35) - me.turn) * f;
    const look = clock < mood.until ? mood.look : G.look, hum = speaking && !quiet ? Math.sin(clock * 13) * .07 + Math.sin(clock * 8.3) * .05 : 0, E = shape(mine, look, [dx * 17 * there, dy * 20 * there + 2], quiet, dt, hum);
    draw({ ...me, form: metal * metal * (3 - 2 * metal), rise: quiet ? 0 : Math.sin(clock * 1.6) * .028, eyes: new Float32Array([...E.l, ...E.r]), thick: E.t.map((v) => v / 2), pulse: quiet ? 1 : 1 + Math.sin(clock * 1.9) * .05 + mouth * hum * 1.6 });
  }

  /* ---------- the orb's face ---------- */
  // Each eye is one thick, round-ended curve through three points, so every expression can melt into the next. left/right: [x, y] of the three points.
  const bean = (h, bend = -2.2) => [2, -h, bend, 0, -1, h], arc = (w, up) => [-w, up * .45, 0, -up * .95, w, up * .45], LOOKS = {
    calm: { l: bean(12), r: bean(12.5), t: 17 }, wide: { l: bean(15), r: bean(15.5), t: 21 }, happy: { l: arc(11, 11), r: arc(11, 11), t: 13 }, curious: { l: bean(8), r: bean(16), t: 18 },
    sleepy: { l: [-9, 1, 0, 5, 9, 1], r: [-9, 1, 0, 5, 9, 1], t: 11 }, talk: { l: bean(11), r: bean(11.5), t: 18 }, sorry: { l: [5, -8, 0, 0, -6, 7], r: [-5, -8, 0, 0, 6, 7], t: 15 }, wink: { l: arc(10, 9), r: bean(14), t: 16 },
    // Only the orb wears these. brow: [height, slant] of each eyebrow; tip: how far the ball leans, in degrees; hop: it bounces; sign: the eyes turn into hearts or stars; gaze: where it looks.
    laugh: { l: arc(14, 14), r: arc(14, 14), t: 14, hop: 1, brow: [[-40, -3], [-40, 3]] }, surprise: { l: bean(5, 1), r: bean(5, 1), t: 33, brow: [[-43, -4], [-43, 4]], gaze: [0, 2] }, focus: { l: [-10, -3, 0, 0, 10, 3], r: [-10, 3, 0, 0, 10, -3], t: 17, brow: [[-25, 3], [-25, -3]], gaze: [0, 4] },
    think: { l: bean(13), r: bean(9), t: 18, brow: [[-42, -4], [-27, -3]], tip: -9, gaze: [26, -26] }, sly: { l: [-11, 0, 0, 3, 11, 0], r: [-11, 0, 0, 3, 11, 0], t: 15, brow: [[-19, 3], [-36, 4]], tip: 6, gaze: [-24, 2] }, shy: { l: [-10, -3, 0, 8, 10, -3], r: [-10, -3, 0, 8, 10, -3], t: 12, brow: [[-22, -4], [-22, 4]], tip: 8, gaze: [-12, 22] },
    sad: { l: [3, -9, 1, 0, -2, 9], r: [-3, -9, -1, 0, 2, 9], t: 17, brow: [[-31, -8], [-31, 8]], tip: 5, gaze: [0, 18] }, dizzy: { l: bean(3, 0), r: bean(3, 0), t: 20, brow: [[-32, -6], [-28, 6]] }, love: { l: bean(8), r: bean(8), t: 16, sign: 'heart', gaze: [0, 0] }, star: { l: bean(8), r: bean(8), t: 16, sign: 'star', hop: .6, gaze: [0, -2] } };
  Object.assign(LOOKS.curious, { tip: -7, brow: [[-24, 2], [-39, 3]] }); Object.assign(LOOKS.happy, { hop: .35 }); LOOKS.wink.tip = 7;
  const SHUT = new Set(['happy', 'sleepy', 'laugh', 'shy', 'sly']), SIGN = { heart: 'M0 19C-30 0-22-21-10-20-4-20-1-16 0-12 1-16 4-20 10-20 22-21 30 0 0 19Z', star: 'M0-23 6.5-8 22-7 10 3.5 14 19 0 10.5-14 19-10 3.5-22-7-6.5-8Z' };
  const ball = $('.g-ball', orb), eyes = [...orb.querySelectorAll('path')], mask = $('.g-ball g', orb), newFace = () => ({ l: [...LOOKS.calm.l], r: [...LOOKS.calm.r], t: 17, x: 0, y: 0, blink: 2 }), now3 = Object.assign(newFace(), { x: -38, y: -16, s: 1, tip: 0, hop: 0, sign: 0, shape: '', brow: [[-30, 0], [-30, 0]], show: 0 }), mine = newFace(), mood = { look: 'calm', until: 0, next: 2.5, x: -38, y: -16 }, mouse = { x: 0, y: 0, at: -99, over: false }; let lastAct = 0;
  // One step of a face towards a look and a place to look at. The orb and the robot share it, so they share every expression.
  function shape(F, look, to, quiet, dt, hum) {
    const L = LOOKS[look], f = quiet ? 1 : 1 - Math.exp(-dt * 11), slow = quiet ? 1 : 1 - Math.exp(-dt * 7); for (const e of ['l', 'r']) for (let i = 0; i < 6; i++) F[e][i] += (L[e][i] - F[e][i]) * f; F.t += (L.t - F.t) * f; F.x += (to[0] - F.x) * slow; F.y += (to[1] - F.y) * slow;
    if (clock > F.blink + .18) F.blink = clock + (Math.random() < .2 ? .12 : 1.8 + Math.random() * 3); const shut = quiet || SHUT.has(look) ? 1 : clamp(Math.abs(clock - F.blink - .09) / .09, .08), out = { t: [] };
    ['l', 'r'].forEach((e, i) => { const x = F.x + (i ? 27 : -27) * (1 - Math.abs(F.x) / 260), near = 1 - Math.max(0, (Math.abs(x) - 30) / 150), q = F[e]; out[e] = [0, 2, 4].flatMap((k) => [x + q[k] * near, F.y + q[k + 1] * (shut + hum)]); out.t.push(F.t * near * (.55 + .45 * shut)); }); return out;
  }
  const feel = (look, secs) => { mood.look = look; mood.until = clock + secs; };
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const gone = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y); mouse.shake = (mouse.shake || 0) * Math.exp(-(clock - mouse.at) * 2) + (mouse.at > 0 ? gone : 0); mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = lastAct = clock; if (big > .6 && mouse.shake > 4200 && clock > mood.until && !song) { mouse.shake = 0; feel('dizzy', 2.6); } }, { passive: true });
  // In the opening screen it reacts to what the pointer is on.
  let hover = ''; document.addEventListener('pointerover', (e) => { const on = (q) => e.target.closest?.(q); hover = e.pointerType === 'touch' ? '' : on('.hero .btn.solid') ? 'star' : on('.hero .btn') ? 'laugh' : on('.hero .kin') ? 'happy' : on('.hero-text .say') ? 'think' : on('.bar a') ? 'curious' : on('.motion') ? 'sleepy' : ''; }); addEventListener('scroll', () => { lastAct = clock; }, { passive: true });
  orb.addEventListener('pointerenter', () => { mouse.over = true; mouse.since = clock; }); orb.addEventListener('pointerleave', () => { mouse.over = false; });
  const lookAt = (x, y) => { const r = ball.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / (r.width * .5 + 130)); return [dx / d * 40 * m, dy / d * 32 * m]; };
  // Where the ball is: in its nest in the opening screen, in the corner everywhere else, and in between while you scroll. It also leaves the nest when Jarvis comes.
  function seatOrb(f) {
    const box = nest && nest.getBoundingClientRect(), t = box && mode === 'rest' ? clamp(1 - scrollY / (innerHeight * .55)) : 0, want = still() ? +(t > .5) : t * t * (3 - 2 * t), was = big; big += (want - big) * f; if (Math.abs(want - big) < .0015) big = want;
    for (const k of ['x', 'y', 'size']) held[k] = held[k] === undefined ? corner[k] : held[k] + (corner[k] - held[k]) * f;
    if (was > .5 !== big > .5 && mode === 'rest') { names(); if (seen) feel(big > .5 ? 'laugh' : 'wink', 1.5); }
    const mix = (a, b) => b + (a - b) * big, size = box ? mix(box.width, held.size) : held.size, x = box ? mix(box.left, held.x) : held.x, y = box ? mix(box.top, held.y) : held.y, key = [x.toFixed(1), y.toFixed(1), size.toFixed(1)].join(); if (key === seatOrb.key) return; seatOrb.key = key;
    orb.style.setProperty('--orb', size.toFixed(1) + 'px'); orb.style.setProperty('--big', big.toFixed(3)); orb.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; mask.setAttribute('transform', `scale(${(1 + big * .22).toFixed(3)})`);
  }
  // Large, it goes through its moods one after another, never the same one twice.
  const MOODS = ['happy', 'curious', 'surprise', 'wink', 'think', 'laugh', 'sly', 'love', 'shy', 'star', 'focus', 'sad', 'happy', 'wide']; let turnOf = 0;
  // The song: only the big orb plays it. Leaving the opening screen, calling Jarvis or going to another tab ends it.
  const Song = nest && window.Song, DANCE = ['laugh', 'happy', 'laugh', 'wink', 'happy', 'star', 'laugh', 'love']; let song = 0;
  const sing = (on) => { if (!Song) return; if (on) { if (!Song.play(() => { feel('star', 2.4); sing(false); })) return feel('sad', 2); mood.until = 0; } else Song.stop(); orb.classList.toggle('singing', !!on); names(); };
  const names = () => { // the same ball is two buttons, so it also has two names
    if (mode !== 'rest') return; const on = Song && Song.beat() !== null, large = Song && big > .5; orb.setAttribute('aria-label', !large ? 'Ask about Aarav' : on ? 'Stop the song' : 'Play a song'); if (large) { orb.title = on ? 'Stop the song' : 'Play a song'; orb.removeAttribute('aria-expanded'); } else { orb.removeAttribute('title'); orb.setAttribute('aria-expanded', 'false'); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && song) sing(false); });
  function face(quiet, dt) {
    let look = 'calm', to = null; const beat = Song ? Song.beat() : null, awake = clock < mood.until && beat === null; if (beat !== null && (big < .5 || mode !== 'rest')) sing(false);
    song += ((beat === null ? 0 : 1) - song) * (1 - Math.exp(-dt * 9)); if (song < .002) song = 0; if (song !== face.song) orb.style.setProperty('--song', (face.song = song).toFixed(3));
    if (beat !== null) { look = DANCE[(beat / 4 | 0) % DANCE.length]; to = [Math.sin(beat * Math.PI) * 26, -4]; lastAct = clock; } else if (awake) look = mood.look; else if (mouse.over && mode === 'rest') look = big > .6 ? (clock - mouse.since > 1.1 ? 'love' : 'laugh') : 'happy'; else if (big > .6 && hover) look = hover; else if (mode === 'tour') look = speaking ? 'talk' : 'wide'; else if (mode === 'ask') look = document.activeElement === input && input.value ? 'wide' : speaking ? 'talk' : 'calm'; else if (clock - lastAct > 40) look = 'sleepy';
    if (to) mood.next = clock + 1; else if (out && !homeNow) to = lookAt(spot.x + VIEW[0] * spot.k / 2, spot.y + VIEW[1] * spot.k * .3); else if (mode !== 'rest') { const r = talk.getBoundingClientRect(); to = lookAt(r.left + r.width / 2, r.bottom - 40); } else if (clock - mouse.at < 2.5) to = lookAt(mouse.x, mouse.y);
    if (!to) { // nobody is about: it looks around by itself and tries on a face now and then
      if (big > .6 && clock > mood.next) { mood.next = clock + 2.9 + Math.random() * .9; [mood.x, mood.y] = [[-24, -12], [22, -10], [0, 0], [-20, 12], [16, 14]][Math.random() * 5 | 0]; if (look === 'calm') feel(MOODS[turnOf++ % MOODS.length], 2.1); } else if (clock > mood.next) { mood.next = clock + 1.6 + Math.random() * 2.6; [mood.x, mood.y] = [[-38, -16], [-40, 6], [-14, -30], [34, -12], [0, 0], [-30, 22]][Math.random() * 6 | 0]; if (look === 'calm' && Math.random() < .5) feel(['happy', 'curious', 'wide', 'wink', 'curious'][Math.random() * 5 | 0], 1.5); } to = [mood.x, mood.y];
    }
    const L = LOOKS[look]; if (look === 'dizzy') to = [Math.cos(clock * 9) * 20, Math.sin(clock * 9) * 16]; else if (L.gaze && beat === null && big > .4 && !(mouse.over || hover)) to = L.gaze;
    if (quiet) { to = big > .5 ? [0, 0] : [-38, -16]; if (look !== 'happy' && look !== 'sorry') look = 'calm'; }
    to = to.map((v) => v * (1 - big * .48)); // the big face stays well inside the ball
    const f = quiet ? 1 : 1 - Math.exp(-dt * 11), hum = speaking && !quiet ? Math.sin(clock * 13) * .06 + Math.sin(clock * 8.3) * .05 : 0, E = shape(now3, look, to, quiet, dt, hum);
    ['l', 'r'].forEach((e, i) => { const q = E[e].map((v) => v.toFixed(1)); eyes[i].setAttribute('d', `M${q[0]} ${q[1]}Q${q[2]} ${q[3]} ${q[4]} ${q[5]}`); eyes[i].setAttribute('stroke-width', (E.t[i] * (1 - now3.sign)).toFixed(1)); eyes[i].style.opacity = now3.sign > .9 ? 0 : 1;
      const cx = now3.x + (i ? 29 : -29) * (1 - Math.abs(now3.x) / 260), brow = L.brow && !quiet ? L.brow[i] : null, B = now3.brow[i]; if (brow) { B[0] += (brow[0] - B[0]) * f; B[1] += (brow[1] - B[1]) * f; }
      const by = now3.y + B[0], b = eyes[i + 2]; b.setAttribute('d', `M${(cx - 13).toFixed(1)} ${(by - B[1]).toFixed(1)}Q${cx.toFixed(1)} ${(by - 4).toFixed(1)} ${(cx + 13).toFixed(1)} ${(by + B[1]).toFixed(1)}`); b.setAttribute('stroke-width', (6.5 * now3.show).toFixed(1)); b.style.opacity = (now3.show * big).toFixed(2);
      const g = eyes[i + 4]; g.style.opacity = now3.sign < .05 ? 0 : 1; if (now3.sign >= .05) { if (g.dataset.of !== now3.shape) { g.dataset.of = now3.shape; g.setAttribute('d', SIGN[now3.shape]); } g.setAttribute('transform', `translate(${cx.toFixed(1)} ${now3.y.toFixed(1)}) scale(${(now3.sign * (1 + (quiet ? 0 : Math.sin(clock * 7) * .08))).toFixed(3)})`); } });
    now3.show += ((L.brow && !quiet ? 1 : 0) - now3.show) * f; if (L.sign && now3.sign < .1) now3.shape = L.sign; now3.sign += ((L.sign && !quiet && now3.shape === L.sign ? 1 : 0) - now3.sign) * f; now3.tip += ((quiet ? 0 : L.tip || 0) - now3.tip) * f * .6; now3.hop += ((quiet ? 0 : L.hop || 0) - now3.hop) * f * .6;
    const size = 1 + (quiet ? 0 : Math.sin(clock * 1.7) * .018 + hum * .5) + (mouse.over ? .07 - big * .04 : 0); now3.s += (size - now3.s) * f; const far = 1 + big * 3, step = beat === null ? 0 : beat * Math.PI, hop = now3.hop * (1 - song) + song * 1.15, up = Math.abs(Math.sin(beat === null ? clock * 6.5 : step)) * hop, flat = hop * .05 * Math.max(0, 1 - up * 3) * big, sway = Math.sin(step) * song * big; ball.style.transform = quiet ? '' : `translate(${(now3.x * .03 * far + sway * 16).toFixed(2)}px, ${((Math.sin(clock * 1.3) * 2.5 + now3.y * .03) * far - up * big * 20).toFixed(2)}px) rotate(${(now3.tip * (.4 + .6 * big) + sway * 9).toFixed(2)}deg) scale(${(now3.s * (1 + flat)).toFixed(4)}, ${(now3.s * (1 - flat)).toFixed(4)})`; box.style.setProperty('--glow', (quiet ? .8 : .72 + Math.sin(clock * 1.7) * .1 + (speaking ? .22 + hum : 0) + (mouse.over ? .2 : 0) + (beat === null ? 0 : (1 - beat % 1) * .3 * song)).toFixed(3));
  }

  /* ---------- moving the page ---------- */
  let ride = 0; // the visitor's own scrolling always wins
  const stopRide = () => { ride++; };
  for (const n of ['wheel', 'touchmove']) addEventListener(n, stopRide, { passive: true }); addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End)/.test(e.key) && e.target !== input) stopRide(); });
  function targetY(el) {
    const vh = innerHeight, top = (q) => q.getBoundingClientRect().top + scrollY, part = (q, f) => top(q) + Math.max(0, q.offsetHeight - vh) * f, scene = el.closest('.scene'), max = root.scrollHeight - vh; let y;
    if (el.closest('.hero, .p-hero')) y = 0; else if (el.closest('#contact')) y = max; else if (scene) y = part(scene, .4); else if (el.closest('.reel')) y = small.matches ? top(el) - 90 : part(el.closest('.reel'), 0); else if (el.closest('#promote')) y = part(el.closest('#promote'), .62);
    else if (el.closest('.story') && el.matches('h2')) y = top(el) - 120;
    else { const r = el.getBoundingClientRect(), tall = r.height > vh * .6; y = r.top + scrollY - (tall ? 110 : (vh - r.height) * (small.matches ? .3 : .42)); } return clamp(Math.round(y), 0, max);
  }
  function rideTo(el) {
    const mine = ++ride, from = scrollY; let to = targetY(el); const dist = Math.abs(to - from); if (dist < 4) return Promise.resolve(); if (still()) { scrollTo({ top: to, behavior: 'instant' }); return Promise.resolve(); }
    const time = clamp(700 + dist * .32, 900, 2600), t0 = performance.now();
    return new Promise((res) => { const step = () => { if (mine !== ride) return res(); const t = clamp((performance.now() - t0) / time), e = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; if (t > .5) to = targetY(el); scrollTo({ top: from + (to - from) * e, behavior: 'instant' }); if (t < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); setTimeout(res, time + 1500); });
  }

  /* ---------- a tour: go there, point, explain, next ---------- */
  let tour = 0, skip = () => {};
  const mark = (el) => { document.querySelectorAll('.told').forEach((e) => e.classList.remove('told')); aim = el; if (el) el.classList.add('told'); };
  const visible = (sel) => { if (!sel) return null; const el = $(sel); if (!el) return undefined; if (el.offsetWidth) return (el.offsetHeight > innerHeight * .6 && $('h2', el)) || el; // of a long chapter, the heading
    const near = el.closest('section, footer'); return (near && [...near.querySelectorAll('.say, h2, h3')].find((e) => e.offsetWidth)) || near; };
  function offer(ids) { chips.replaceChildren(...ids.filter((id) => id !== `open:${here}`).slice(0, 6).map((id) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = A.short[id] || label(id); b.addEventListener('click', () => choose(id)); return b; })); }
  // Answers can live on several pages. What is told here is told; the rest travels along and goes on over there.
  const pack = (a) => (byId[a.id] || /^(deep|brief):/.test(a.id) || A.projects[a.id.split(':')[0]] ? a.id : a), unpack = (a) => (typeof a === 'string' ? fetchAnswer(a) : a), pageOf = (a) => a.on || (a.steps.some(([s]) => s) ? null : here);
  const travel = (page, answers) => { keep.set(sessionStorage, 'guide', JSON.stringify({ answers: answers.map(pack), at: Date.now() })); location.href = page ? `${here ? '' : 'projects/'}${page}.html` : homeUrl; };
  const choose = (id) => run([fetchAnswer(id)]);

  let latest = null;
  async function run(answers) {
    latest = answers; hush(); const mine = ++tour, cut = answers.findIndex((a) => pageOf(a) !== here), now = cut < 0 ? answers : answers.slice(0, cut), rest = cut < 0 ? [] : answers.slice(cut), steps = now.flatMap((a) => a.steps);
    if (!now.length) return travel(pageOf(rest[0]), rest);
    come(); mode = 'tour'; orb.setAttribute('aria-expanded', 'true'); showWords(); box.classList.add('touring'); orb.setAttribute('aria-label', orb.title = 'Stop explaining'); if (box.contains(document.activeElement)) (box.classList.contains('words') ? $('.g-stop', box) : orb).focus({ preventScroll: true });
    for (let i = 0; i < steps.length; i++) {
      const [sel, text] = steps[i], el = visible(sel) || null; count.textContent = steps.length > 1 ? `${i + 1} of ${steps.length}` : ''; $('.g-next', box).hidden = i === steps.length - 1;
      fit(text); box.classList.add('going'); mark(null); aim = el; let skipped = false; skip = () => { skipped = true; hush(); stopRide(); };
      if (i === 0) arrange(); if (el) { await rideTo(el); if (mine !== tour) return; mark(el); }
      box.classList.remove('going'); arrange();
      if (skipped) continue; await speak(text); if (mine !== tour) return; if (!skipped) await Promise.race([wait(loud ? 450 : 300), new Promise((r) => { const old = skip; skip = () => { old(); r(); }; })]); if (mine !== tour) return;
    }
    const then = now[now.length - 1].then; if (then) rest.unshift(fetchAnswer(then)); if (rest.length) return run(rest); // on to the next page
    feel('happy', 2.2); finish(now[now.length - 1].more);
  }
  // The bubble takes its final size before the words appear, so it never jumps while writing.
  const fit = (text) => { said.style.minHeight = ''; said.innerHTML = ''; const s = document.createElement('span'); s.className = 'g-rest'; s.textContent = mode === 'tour' ? sentences(text).reduce((a, b) => (b.length > a.length ? b : a)) : text; said.append(s); if (mode === 'tour') said.style.minHeight = said.offsetHeight + 'px'; };
  // The work is done: back to its place. The next click opens the chat with questions that follow on.
  let then = null;
  function finish(more) { then = more; feel('happy', 1.6); close(); }
  const askAgain = () => { orb.setAttribute('aria-label', 'Ask about Aarav'); orb.removeAttribute('title'); };
  function open() { askAgain(); come(); feel('wide', 1); mode = 'ask'; orb.setAttribute('aria-expanded', 'true'); box.classList.remove('touring', 'fresh'); greeted = clock + .5; const text = then ? A.again : A.greet; offer(then || (here ? ['deep:' + here, `${here}:why`, `${here}:stack`, `${here}:try`, 'about', 'hire'] : A.start)); fit(text); arrange(); speak(text); if (matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true }); }
  function close() { askAgain(); tour++; hush(); stopRide(); mark(null); const inside = talk.contains(document.activeElement); mode = 'rest'; out = false; box.classList.remove('touring', 'going'); orb.setAttribute('aria-expanded', 'false'); arrange(); names(); if (inside) orb.focus({ preventScroll: true }); }
  const stop = () => finish(lastProject ? [`deep:${lastProject}`, ...follow(lastProject, []).slice(0, 3), 'top-projects', 'hire'] : null);
  // Orders: next, previous, repeat, sound and stop.
  function obey(order) {
    if (order === 'more') return lastProject && lastProject !== here ? run([deepAnswer(lastProject)]) : (close(), open()); if (order === 'repeat') return latest ? run(latest) : open(); if (order === 'stop') return close();
    if (order === 'mute' || order === 'unmute') { if (loud !== (order === 'unmute')) sounds[0].click(); return close(); }
    const at = ORDER.indexOf(here || lastProject), step = order === 'next' ? 1 : -1; run([fetchAnswer(ORDER[at < 0 ? (step > 0 ? 0 : 5) : (at + step + 6) % 6])]);
  }

  orb.addEventListener('click', () => (mode === 'rest' ? (Song && big > .5 ? sing(Song.beat() === null) : open()) : mode === 'tour' ? stop() : close())); if (bigBot) bigBot.addEventListener('click', () => (mode === 'rest' ? open() : close()));
  $('.g-close', box).addEventListener('click', close); $('.g-stop', box).addEventListener('click', stop); $('.g-next', box).addEventListener('click', () => skip());
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && mode !== 'rest') close(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ''; const r = find(q); if (small.matches) input.blur(); if (r.order) return obey(r.order);
    if (r.answers.length) return run(r.answers); tour++; hush(); mark(null); feel('sorry', 3); mode = 'ask'; box.classList.remove('touring', 'going'); offer(r.near); fit(A.lost); arrange(); speak(A.lost);
  });
  let late = 0; addEventListener('scroll', () => { if (!late) late = requestAnimationFrame(() => { late = 0; const was = homeNow, now = atHome(); if (was !== now || mode === 'rest') arrange(); else dim(); }); }, { passive: true });
  addEventListener('resize', () => arrange(false));

  /* ---------- begin ---------- */
  const later = (f, most) => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: most }) : f());
  const start = () => { if (nest) setTimeout(() => later(build, 1500), 1500); else build(); feel('surprise', 1.1); setTimeout(() => { if (mode === 'rest' && big > .5) feel('laugh', 1.6); }, 1150); arrange(false); names(); seen = 1; box.classList.add('on'); requestAnimationFrame(frame); let left = null; try { left = JSON.parse(keep.get(sessionStorage, 'guide')); } catch {} keep.set(sessionStorage, 'guide', null); if (left && Date.now() - left.at < 60000) setTimeout(() => run(left.answers.map(unpack)), here ? 900 : 1600); };
  window.Guide = { run, close, feel, find: (q) => find(q).answers.map((a) => a.id), ask: (q) => { input.value = q; form.requestSubmit(); } };
  setTimeout(() => later(start, nest ? 300 : 1500), nest ? 100 : keep.get(sessionStorage, 'guide') ? 200 : 1800);
  addEventListener('pagehide', () => { if (synth) synth.cancel(); if (song) sing(false); });
})();

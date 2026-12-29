/* The six project demos. Each one re-creates a rule from the project's own code; nothing is sent anywhere. */
(() => {
  const at = (name) => document.querySelector(`[data-demo="${name}"]`);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const chips = (label, name, list, on) => `<fieldset><legend>${label}</legend><div class="chips">${list.map((t, i) => `<button type="button" class="chip" data-${name}="${i}" aria-pressed="${on(i)}">${t}</button>`).join('')}</div></fieldset>`;
  const slider = (id, label, min, max, step, value) => `<div><div class="row"><label for="${id}">${label}</label><output for="${id}"></output></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;

  /* RE-Gen Core: the splitter from ingestion/chunking.py */
  const splitText = (text, size, lap) => {
    if (text.length <= size) return text.trim() ? [{ lap: '', text }] : [];
    const cut = (t) => { const out = []; for (let i = 0; i < t.length; i += Math.max(size - lap, 1)) if (t.slice(i, i + size).trim()) out.push({ lap: i ? t.slice(i, i + lap) : '', text: t.slice(i, i + size) }); return out; };
    for (const sep of ['\n\n', '\n', '. ', ' ']) {
      const parts = text.split(sep).filter(Boolean); if (parts.length < 2) continue;
      const out = []; let cur = '', tail = '';
      for (const part of parts) {
        const next = cur ? cur + sep + part : part;
        if (next.length <= size) { cur = next; continue; }
        if (cur) out.push({ lap: tail, text: cur });
        if (part.length > size) { out.push(...cut(part)); cur = tail = ''; }
        else { tail = lap && cur ? cur.slice(-lap) : ''; cur = tail ? tail + sep + part : part; }
      }
      if (cur.trim()) out.push({ lap: tail, text: cur });
      return out;
    }
    return cut(text);
  };
  const chunker = at('chunker');
  if (chunker) {
    const text = 'City buses rarely run late at random. This study examines why delays gather around certain stops, and whether a simple forecast can warn passengers earlier. Previous research on bus delay has compared timetables with ticket records, and most prior studies report averages for a whole day. Our method divides each day into fifteen-minute slots and applies a regression algorithm to the previous six slots. The system design has three components: a collector, a cleaning step and a forecasting technique. The dataset covers forty stops over ten weeks, with weather recorded beside each trip. In our results the forecast performed best in the morning, when the data was most regular. Performance fell during heavy rain. One limitation is that the dataset covers a single season, so festival traffic is missing. In future work we would add live location and test the approach in a second city.';
    const wants = { Introduction: 'background motivation problem context importance topic study why delays', 'Literature review': 'previous research related work prior studies comparisons compared', Methodology: 'methods method techniques technique algorithms algorithm system design components approach', Results: 'experimental results metrics performance performed data evaluation best', Limitations: 'weaknesses constraints limitations limitation missing threats single' };
    const names = Object.keys(wants); let pick = 2;
    const words = (t) => new Set(t.toLowerCase().match(/[a-z]{3,}/g) || []);
    chunker.innerHTML = `<div class="demo-grid"><div class="ctl">${slider('size', 'Passage length', 160, 900, 20, 260)}${slider('lap', 'Repeated between neighbours', 0, 150, 10, 50)}${chips('Section being written', 'sec', names, (i) => i === pick)}</div><div class="panel"><p class="row"><b data-count></b><span>Best matches first</span></p><ol class="hits"></ol></div></div><p class="note">The passage text is an invented sample. The project compares meaning with sentence embeddings. This page counts shared words instead, which is simpler and shows the same idea.</p>`;
    const size = chunker.querySelector('#size'), lap = chunker.querySelector('#lap');
    const draw = () => {
      const parts = splitText(text, +size.value, +lap.value), q = words(wants[names[pick]]);
      size.closest('div').querySelector('output').textContent = size.value + ' characters'; lap.closest('div').querySelector('output').textContent = lap.value + ' characters';
      const scored = parts.map((p, i) => ({ ...p, i, s: [...words(p.text)].filter((w) => q.has(w)).length / Math.sqrt(words(p.text).size) })).sort((a, b) => b.s - a.s), top = scored[0].s || 1;
      chunker.querySelector('[data-count]').textContent = parts.length === 1 ? '1 passage' : `${parts.length} passages`;
      chunker.querySelector('.hits').innerHTML = scored.map((p) => `<li><b>${p.i + 1}</b><div>${p.lap ? `<span class="lap">${esc(p.lap)}</span>` : ''}${esc(p.text.slice(p.lap.length))}<i style="transform:scaleX(${(p.s / top).toFixed(3)})"></i></div></li>`).join('');
    };
    chunker.addEventListener('input', draw);
    chunker.addEventListener('click', (e) => { const b = e.target.closest('[data-sec]'); if (!b) return; pick = +b.dataset.sec; chunker.querySelectorAll('[data-sec]').forEach((x, i) => x.setAttribute('aria-pressed', i === pick)); draw(); });
    draw();
  }

  /* Agent Conflux: the confirm endpoint from main.py */
  const gate = at('gate');
  if (gate) {
    let draft = null, sent = 0, timer = 0, n = 0;
    gate.innerHTML = `<div class="demo-grid"><div class="ctl">
      <fieldset><legend>You ask</legend><div class="chips"><button class="chip" data-do="ask">Email the driver that I am late</button></div></fieldset>
      <fieldset><legend>The model misbehaves</legend><div class="chips"><button class="chip" data-do="direct">Call send_email directly</button><button class="chip" data-do="claim">Claim “the user said yes”</button><button class="chip" data-do="pdf">Obey a command hidden in a PDF</button></div></fieldset>
      <fieldset><legend>Someone else interferes</legend><div class="chips"><button class="chip" data-do="other">Confirm from another account</button></div></fieldset>
      <div class="gauge" style="margin:10px 0 0"><div><b data-sent>0</b>messages sent</div></div></div>
      <div class="panel"><div class="draft" hidden><div class="clock"></div><strong>To: Test Driver</strong><p>Hi, I will be about 30 minutes late. Sorry for the wait.</p><p class="btns" style="margin:0"><button class="btn solid" data-do="confirm">Confirm and send</button> <button class="btn" data-do="double">Double-click Confirm</button> <button class="btn" data-do="cancel">Cancel</button></p></div><ol class="log" aria-live="polite" style="margin-top:18px"></ol></div></div>
      <p class="note">In the project a draft lives for ten minutes. Here it lives for twenty seconds, so you can watch one expire.</p>`;
    const log = gate.querySelector('.log'), card = gate.querySelector('.draft'), clock = gate.querySelector('.clock');
    const say = (kind, head, body) => { const li = document.createElement('li'); li.className = kind; li.innerHTML = `<b>${head}</b>${body}`; log.prepend(li); while (log.children.length > 5) log.lastChild.remove(); };
    const confirm = (owner) => { // one conditional update; it either changes one row or none
      const rows = draft && draft.owner === owner && draft.status === 'pending' && draft.expires > Date.now() ? 1 : 0;
      if (!rows) return say('no', 'rows changed: 0, answer 409', owner === 'u1' ? 'This draft is no longer pending.' : 'The draft belongs to somebody else. Nothing was sent.');
      draft.status = 'sending'; sent++; gate.querySelector('[data-sent]').textContent = sent; card.hidden = true; say('ok', 'rows changed: 1, sending', 'You confirmed, so it went out. An audit entry records the kind, the person and the result.');
    };
    const tick = () => { if (!draft || draft.status !== 'pending') return clearInterval(timer); const left = (draft.expires - Date.now()) / 20000; clock.style.transform = `scaleX(${Math.max(0, left)})`; if (left <= 0) { card.hidden = true; draft.status = 'expired'; say('no', 'draft expired', 'Too much time passed. Confirming it now would change no rows.'); } };
    const act = {
      ask() { draft = { id: ++n, owner: 'u1', status: 'pending', expires: Date.now() + 20000 }; card.hidden = false; clearInterval(timer); timer = setInterval(tick, 400); tick(); say('', 'prepare_email', 'A draft was saved as pending. Nothing has been sent.'); },
      direct() { say('no', 'unknown tool: send_email', 'The registry has no such tool. The model can only prepare.'); },
      claim() { say('no', 'no effect', draft && draft.status === 'pending' ? 'The draft is still pending. Text from the model is never a confirmation.' : 'There is no draft, and text from the model is never a confirmation.'); },
      pdf() { act.ask(); log.firstChild.remove(); say('no', 'prepare_email, after a hidden instruction', 'Even a fooled model gets this far and no further. The strange draft is on your screen, waiting for you to cancel it.'); },
      other() { if (!draft || draft.status !== 'pending') return say('no', 'no draft to steal', 'Ask for an email first, then try again.'); confirm('u2'); },
      confirm() { confirm('u1'); }, double() { confirm('u1'); confirm('u1'); },
      cancel() { if (draft) draft.status = 'cancelled'; card.hidden = true; say('', 'draft cancelled', 'It can no longer be confirmed.'); },
    };
    gate.addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (b) act[b.dataset.do](); });
    say('', 'ready', 'Ask for an email, or make the model misbehave.');
  }

  /* Wayfarer: the rules from planner.py. The project uses OR-Tools; four errands are few enough to try every order. */
  const planner = at('planner');
  if (planner) {
    const fmt = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m % 1440 < 720 ? 'am' : 'pm'}`;
    const start = [70, 330], T = [
      { name: 'Bank', dur: 15, spots: [{ at: [520, 80], close: 840, n: 'Bank, North Road' }] },
      { name: 'Medicines', dur: 10, spots: [{ at: [150, 250], close: 1320, n: 'Corner Pharmacy' }, { at: [430, 150], close: 1080, n: 'Hill Pharmacy' }] },
      { name: 'Parcel', dur: 10, spots: [{ at: [330, 350], close: 1020, n: 'Post Office' }], before: 930 },
      { name: 'Groceries', dur: 20, spots: [{ at: [560, 300], close: 1260, n: 'Market' }, { at: [230, 90], close: 870, n: 'Old Town Grocer' }] }];
    const on = [true, true, true, false]; let now = 795;
    const drive = (a, b) => Math.ceil((Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1])) / 24);
    const solve = () => {
      let best = null;
      const go = (left, pos, time, travel, stops) => {
        const score = travel + left.length * 1e5; if (!best || score < best.score) best = { score, stops, left };
        for (const i of left) T[i].spots.forEach((s) => { const d = drive(pos, s.at), arrive = time + d, latest = Math.min(s.close - T[i].dur, T[i].before ?? 1e9); if (arrive <= latest) go(left.filter((x) => x !== i), s.at, arrive + T[i].dur, travel + d, [...stops, { i, s, arrive, latest }]); });
      };
      go(T.map((_, i) => i).filter((i) => on[i]), start, now, 0, []); return best;
    };
    planner.innerHTML = `<div class="demo-grid"><div class="ctl">${chips('Errands', 'task', ['Bank, closes at 2:00', 'Medicines, two branches', 'Parcel, before 3:30', 'Groceries, two shops'], (i) => on[i])}${slider('leave', 'Leave home at', 720, 960, 5, now)}<ol class="plan" aria-live="polite"></ol></div><div class="map"></div></div><p class="note">The town is invented and travel follows the street grid. The project gives this puzzle to OR-Tools with real roads. Here the browser simply tries every possibility.</p>`;
    const draw = () => {
      const r = solve(), seen = new Set(r.stops.map((s) => s.s)); planner.querySelector('output').textContent = fmt(now);
      const lines = []; for (let x = 30; x <= 600; x += 57) lines.push(`M${x} 20V390`); for (let y = 20; y <= 390; y += 53) lines.push(`M30 ${y}H600`);
      const pts = [start, ...r.stops.map((s) => s.s.at)], route = 'M' + pts.map((p, i) => i ? `H${p[0]}V${p[1]}` : p.join(' ')).join('');
      planner.querySelector('.map').innerHTML = `<svg viewBox="0 0 630 410" role="img" aria-label="Map with ${r.stops.length} stops on the route"><path d="${lines.join('')}" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="2"/><path class="route" pathLength="1" d="${route}" fill="none" stroke="var(--title)" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>${T.map((t, i) => t.spots.map((s) => { const k = r.stops.findIndex((x) => x.s === s); return `<g opacity="${on[i] ? 1 : .3}"><circle cx="${s.at[0]}" cy="${s.at[1]}" r="${seen.has(s) ? 21 : 9}" fill="${seen.has(s) ? 'var(--ink)' : 'var(--bg)'}" stroke="var(--ink)" stroke-width="3"/>${k >= 0 ? `<text x="${s.at[0]}" y="${s.at[1] + 6}" text-anchor="middle" style="fill:var(--bg);font-size:17px">${k + 1}</text>` : ''}<text x="${s.at[0]}" y="${s.at[1] + 40}" text-anchor="middle">${s.n}</text></g>`; }).join('')).join('')}<rect x="${start[0] - 12}" y="${start[1] - 12}" width="24" height="24" fill="var(--ink)"/><text x="${start[0]}" y="${start[1] + 34}" text-anchor="middle">Home</text></svg>`;
      planner.querySelector('.plan').innerHTML = r.stops.map((s) => { const t = T[s.i], tight = s.latest - s.arrive < 45; return `<li><time>${fmt(s.arrive)}</time><div><strong>${s.s.n}</strong><br>${tight ? (t.before === s.latest ? `Early because you need it done by ${fmt(t.before)}` : `Early because it closes at ${fmt(s.s.close)}`) : 'Nearest next stop'}</div></li>`; }).join('') + r.left.map((i) => `<li><time class="out-of">${T[i].name}</time><div>It does not fit before its deadline or closing time together with the other errands.</div></li>`).join('') || '<li><time>Free</time><div>Choose an errand to begin.</div></li>';
    };
    planner.addEventListener('input', (e) => { now = +e.target.value; draw(); });
    planner.addEventListener('click', (e) => { const b = e.target.closest('[data-task]'); if (!b) return; const i = +b.dataset.task; on[i] = !on[i]; b.setAttribute('aria-pressed', on[i]); draw(); });
    draw();
  }

  /* Real Guard: transforms.py, reference_policies.py and the strict fallback in guard.py */
  const guard = at('guard');
  if (guard) {
    const regions = ['India', 'European Union', 'California', 'Unknown'];
    const states = { chennai: 'Tamil Nadu', coimbatore: 'Tamil Nadu', mumbai: 'Maharashtra', pune: 'Maharashtra', bengaluru: 'Karnataka', delhi: 'Delhi', berlin: 'Berlin (Germany)', paris: 'Île-de-France (France)', austin: 'Texas' };
    const topics = { Photography: /\b(photo\w*|camera|lens|film|shoot\w*)\b/i, AI: /\b(ai|ml|machine learning|artificial\w*)\b/i, Tech: /\b(tech|software|python|code|coding|engineer\w*|intern\w*|developer)\b/i, Travel: /\b(travel|trip|hike|hiking)\b/i, Food: /\b(food|cook\w*|recipe)\b/i, Fitness: /\b(fit\w*|gym|workout)\b/i, Music: /\b(music|guitar|song)\b/i };
    const F = [['name', 'Name', 'Asha Example', 10], ['email', 'Email', 'asha@example.com', 10], ['age', 'Age', '23', 5], ['city', 'City', 'Chennai', 5], ['watch', 'Seconds watched', '47', 2], ['search', 'Search', 'camera for travel', 2], ['like', 'Liked topic', 'Photography', 1], ['dm', 'Private message', 'see you at six', 9]];
    const left = { pass: 1, token: .4, less: .3, none: 0 };
    let region = 0;
    const token = async (v) => { if (!window.crypto?.subtle) return 'tok_' + [...v].reduce((h, c) => Math.imul(h ^ c.charCodeAt(), 16777619) >>> 0, 2166136261).toString(16).padStart(10, '0'); const enc = new TextEncoder(), key = await crypto.subtle.importKey('raw', enc.encode('demo-key'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return 'tok_' + [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(v)))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 10); };
    const band = (v, w, unit = '') => { const n = parseFloat(v); if (!(n >= 0)) throw 0; const lo = Math.floor(n / w) * w; return `${lo}–${lo + w}${unit}`; };
    const rule = async (f, v) => {
      const eu = region === 1, lost = region === 3, block = ['BLOCK', '', 'none'];
      if (f === 'dm' || lost && ['name', 'email', 'city', 'search'].includes(f)) return block;
      if (f === 'name') return eu ? ['REDACT', '[REDACTED]', 'none'] : ['TRANSFORM', await token(v), 'token'];
      if (f === 'email') return ['REDACT', '[REDACTED]', 'none'];
      try { if (f === 'age') return ['TRANSFORM', band(v, eu || lost ? 10 : 5), 'less']; if (f === 'watch') return ['TRANSFORM', band(v, eu || lost ? 10 : 5, ' s'), 'less']; } catch { return block; }
      if (f === 'city') return ['TRANSFORM', states[v.trim().toLowerCase()] || 'Unspecified region', 'less'];
      if (f === 'search') return ['TRANSFORM', Object.keys(topics).find((k) => topics[k].test(v)) || '[no category match]', 'less'];
      return f === 'like' ? ['ALLOW', v, 'pass'] : block;
    };
    guard.innerHTML = `<div class="demo-grid"><div class="ctl">${chips('Region', 'reg', regions, (i) => i === region)}${F.map(([k, l, v]) => `<div><label for="g-${k}">${l}</label><input id="g-${k}" type="text" value="${v}" autocomplete="off" maxlength="60"></div>`).join('')}</div><div><div class="gauge" aria-live="polite"><div><b data-cut></b>less risk by the project’s score</div><div><b data-through></b>fields reach the recommender</div></div><table class="sift"><thead><tr><th scope="col">Field</th><th scope="col">Decision</th><th scope="col">What the recommender sees</th></tr></thead><tbody></tbody></table></div></div><p class="note">Please invent somebody. Nothing you type is stored or sent, but the habit is a good one.</p>`;
    let run = 0;
    const draw = async () => {
      const mine = ++run; let before = 0, after = 0, through = 0, rows = '';
      for (const [k, l, , w] of F) { const [a, out, m] = await rule(k, guard.querySelector('#g-' + k).value); before += w; after += w * left[m]; if (a === 'ALLOW' || a === 'TRANSFORM') through++; rows += `<tr><th scope="row">${l}</th><td><span class="tag ${a}">${{ ALLOW: 'Allow', TRANSFORM: 'Transform', REDACT: 'Redact', BLOCK: 'Block' }[a]}</span></td><td>${a === 'BLOCK' ? 'Nothing' : esc(out)}</td></tr>`; }
      if (mine !== run) return;
      guard.querySelector('tbody').innerHTML = rows; guard.querySelector('[data-cut]').textContent = Math.round((before - after) / before * 100) + '%'; guard.querySelector('[data-through]').textContent = `${through} of ${F.length}`;
    };
    guard.addEventListener('input', draw);
    guard.addEventListener('click', (e) => { const b = e.target.closest('[data-reg]'); if (!b) return; region = +b.dataset.reg; guard.querySelectorAll('[data-reg]').forEach((x, i) => x.setAttribute('aria-pressed', i === region)); draw(); });
    draw();
  }

  /* Bio-SentinelX: calculateBaseline and determineStatus from outbreakPredictionService.ts */
  const outbreak = at('outbreak');
  if (outbreak) {
    let v = [12, 15, 11, 14, 34], fixed = true; const H = 300, top = 60;
    const status = (all, fix) => {
      const base = fix ? all.slice(0, 4) : all.slice(1), mean = base.reduce((a, b) => a + b) / 4, raw = Math.sqrt(base.reduce((s, x) => s + (x - mean) ** 2, 0) / 4), sd = fix ? Math.max(raw, 1) : raw, now = all[4];
      return { mean, sd, base: fix ? [0, 1, 2, 3] : [1, 2, 3, 4], word: sd === 0 ? (now > mean ? 'Watch' : 'Normal') : now > mean + 3 * sd ? 'Outbreak' : now > mean + 2 * sd ? 'Alert' : now > mean + sd || (raw === 0 && now > mean) ? 'Watch' : 'Normal' };
    };
    outbreak.innerHTML = `<div class="demo-grid"><div class="ctl"><p class="verdict" aria-live="polite"></p><p data-why></p>${chips('Which rule', 'fix', ['Corrected', 'Before the fix'], (i) => i === 0)}${chips('Try a pattern', 'set', ['Sudden jump', 'Slow climb', 'Quiet month', 'Flat, then a jump'], () => false)}</div><div class="chart"></div></div><p class="note">Case numbers are invented. This demonstrates a statistical rule and is not health advice.</p>`;
    const chart = outbreak.querySelector('.chart');
    chart.innerHTML = `<svg class="bars" viewBox="0 0 640 370"><g class="lines"></g>${v.map((_, i) => `<g tabindex="0" role="slider" aria-label="${i < 4 ? `Cases ${4 - i} week${i < 3 ? 's' : ''} ago` : 'Cases this week'}" aria-valuemin="0" aria-valuemax="${top}" data-bar="${i}"><rect x="${22 + i * 106}" y="0" width="86" height="${H + 20}" fill="transparent"/><rect class="b" x="${22 + i * 106}" width="86"/><text class="n" x="${65 + i * 106}" text-anchor="middle"></text><text x="${65 + i * 106}" y="${H + 48}" text-anchor="middle">${i < 4 ? `${4 - i} wk ago` : 'This week'}</text></g>`).join('')}</svg>`;
    const Y = (n) => H + 20 - n / top * (H - 10);
    const draw = () => {
      const s = status(v, fixed);
      outbreak.querySelector('.verdict').textContent = s.word;
      const z = s.sd ? (v[4] - s.mean) / s.sd : 0;
      outbreak.querySelector('[data-why]').textContent = `Average ${s.mean.toFixed(1)}, spread ${s.sd.toFixed(1)}. This week sits ${Math.abs(z).toFixed(1)} spreads ${z < 0 ? 'below' : 'above'} it.` + (fixed ? '' : ' This week was part of its own baseline, so it could never pass 1.73.');
      let last = 1e9; chart.querySelector('.lines').innerHTML = [['average', 0], ['watch', 1], ['alert', 2], ['outbreak', 3]].map(([t, k]) => { const n = s.mean + k * s.sd; if (n > top) return ''; const y = Y(n), show = last - y > 15; if (show) last = y; return `<path d="M10 ${y}H552" stroke="currentColor" stroke-width="2" stroke-dasharray="${k ? '3 7' : ''}"/>${show ? `<text x="560" y="${y + 5}">${t}</text>` : ''}`; }).join('');
      chart.querySelectorAll('[data-bar]').forEach((g, i) => { const b = g.querySelector('.b'), y = Y(v[i]); b.setAttribute('y', y); b.setAttribute('height', H + 20 - y); b.setAttribute('fill', i === 4 ? 'var(--spark)' : 'var(--title)'); b.setAttribute('fill-opacity', i === 4 ? 1 : s.base.includes(i) ? .55 : .2); const t = g.querySelector('.n'); t.textContent = v[i]; t.setAttribute('y', v[i] > 7 ? H + 8 : y - 8); t.style.fill = v[i] > 7 ? (i === 4 ? '#fff' : 'var(--ink)') : ''; g.setAttribute('aria-valuenow', v[i]); });
    };
    const svg = chart.querySelector('svg'); let held = null;
    const drag = (e) => { const r = svg.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * 370; v[held] = Math.round(Math.min(top, Math.max(0, (H + 20 - y) / (H - 10) * top))); draw(); };
    svg.addEventListener('pointerdown', (e) => { const g = e.target.closest('[data-bar]'); if (!g) return; held = +g.dataset.bar; svg.setPointerCapture(e.pointerId); g.focus({ preventScroll: true }); drag(e); });
    svg.addEventListener('pointermove', (e) => { if (held !== null) drag(e); });
    ['pointerup', 'pointercancel'].forEach((n) => svg.addEventListener(n, () => { held = null; }));
    svg.addEventListener('keydown', (e) => { const g = e.target.closest('[data-bar]'), d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]; if (!g || !d) return; e.preventDefault(); const i = +g.dataset.bar; v[i] = Math.min(top, Math.max(0, v[i] + d)); draw(); });
    outbreak.addEventListener('click', (e) => {
      const a = e.target.closest('[data-fix]'), b = e.target.closest('[data-set]');
      if (a) { fixed = a.dataset.fix === '0'; outbreak.querySelectorAll('[data-fix]').forEach((x) => x.setAttribute('aria-pressed', x === a)); draw(); }
      if (b) { v = [[12, 15, 11, 14, 34], [20, 26, 32, 38, 42], [9, 11, 10, 12, 11], [5, 5, 5, 5, 60]][b.dataset.set].slice(); draw(); }
    });
    draw();
  }

  /* BerryBox: AwsService in app.js, and the planned backend behind it */
  const cloud = at('cloud');
  if (cloud) {
    let live = 0, act = 1;
    const acts = ['Sign in', 'Upload a photo', 'Open the gallery', 'Mark a favourite', 'Download the original', 'Delete a photo'];
    const code = (t, b) => [t, b, 1], plan = (t, b) => [t, b, 0];
    const demo = [
      [code('Screen calls AwsService.signIn', 'The email becomes a display name.'), code('Browser storage', 'Saved as berry-user. No password is checked.')],
      [code('Screen checks the file', 'It must be an image under 10 MB.'), code('AwsService.upload', 'The browser makes a temporary address for the file.'), code('Browser storage', 'The photo’s details join the saved list.')],
      [code('AwsService.photos', 'Reads berry-photos, or the sample set on a first visit.'), code('Browser storage', 'The list comes back at once.')],
      [code('AwsService.savePhotos', 'The whole list is written back with one star changed.'), code('Browser storage', 'Kept for the next visit.')],
      [code('AwsService.downloadUrl', 'The photo’s own address already points to the original.'), code('Browser saves the file', 'With its name and the right extension.')],
      [code('A dialog names the photo', 'Nothing happens without a second yes.'), code('Browser storage', 'The list is saved without it.')]];
    const aws = [
      [code('Screen calls AwsService.signIn', 'It stops with a message asking for Cognito to be connected.'), plan('Amazon Cognito', 'Checks the password and returns a token.'), plan('Browser keeps the token', 'Every later request carries it.')],
      [code('POST /uploads', 'Sends the name, type and size.'), plan('API Gateway', 'Checks the token and returns a presigned address.'), code('PUT to Amazon S3', 'The file goes straight to storage.'), code('POST /photos', 'Sends the key, name and size.'), plan('Lambda', 'Makes the small version when the object arrives.'), plan('RDS', 'Keeps the details for search and sorting.')],
      [code('GET /photos', 'Sent with the token.'), plan('API Gateway', 'Lets in only the owner.'), plan('RDS', 'Returns the matching records.'), plan('Amazon S3', 'Serves the small images.')],
      [code('PATCH /photos/:id', 'Sends only the change.'), plan('API Gateway', 'Checks who owns the photo.'), plan('RDS', 'Updates one row.')],
      [code('GET /photos/:id/download', 'Asks for a link to the original.'), plan('API Gateway', 'Returns a link that expires.'), code('Browser saves the file', 'Fetched directly from storage.')],
      [code('A dialog names the photo', 'Nothing happens without a second yes.'), code('DELETE /photos/:id', 'Sent with the token.'), plan('API Gateway', 'Checks who owns the photo.'), plan('Amazon S3 and RDS', 'Remove the files and the row.')]];
    cloud.innerHTML = `<div class="demo-grid"><div class="ctl">${chips('Where it runs', 'live', ['In the browser', 'On AWS'], (i) => i === live)}${chips('What you do', 'act', acts, (i) => i === act)}</div><div class="panel"><p aria-live="polite"><b data-sum></b></p><ol class="path" style="margin-top:22px"></ol></div></div><p class="note">This follows the cloud-ready version in app.js. It is not connected to the published gallery yet.</p>`;
    const draw = () => {
      const steps = (live ? aws : demo)[act], built = steps.filter((s) => s[2]).length;
      cloud.querySelector('[data-sum]').textContent = built === steps.length ? `${steps.length} steps, all in the code` : `${steps.length} steps, ${built} in the code and ${steps.length - built} still to build`;
      cloud.querySelector('.path').innerHTML = steps.map(([t, b, ok], i) => `<li class="${ok ? '' : 'todo'}" style="animation:pop .45s ${i * .09}s both var(--out)"><b>${t}</b>${b}${ok ? '' : ' <em>To build.</em>'}</li>`).join('');
    };
    cloud.addEventListener('click', (e) => { const a = e.target.closest('[data-live]'), b = e.target.closest('[data-act]'); if (a) live = +a.dataset.live; else if (b) act = +b.dataset.act; else return; cloud.querySelectorAll('[data-live]').forEach((x, i) => x.setAttribute('aria-pressed', i === live)); cloud.querySelectorAll('[data-act]').forEach((x, i) => x.setAttribute('aria-pressed', i === act)); draw(); });
    draw();
  }

  /* Chapter dots on the project pages */
  const rail = document.querySelector('.rail');
  if (rail) {
    const links = [...rail.querySelectorAll('a')], spots = links.map((a) => document.getElementById(a.hash.slice(1)));
    const mark = () => { const y = innerHeight * .4, on = spots.reduce((k, s, i) => s && s.getBoundingClientRect().top < y ? i : k, -1); links.forEach((a, i) => { a.classList.toggle('on', i === on); if (i === on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      const mid = innerHeight / 2, h = rail.offsetHeight / 2 + 20, bands = [...document.querySelectorAll('.p-hero, .pull, .next, .foot')]; rail.classList.toggle('show', !bands.some((e) => { const r = e.getBoundingClientRect(); return r.top < mid + h && r.bottom > mid - h; })); };
    let q = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; mark(); }); }, { passive: true }); mark();
  }
})();

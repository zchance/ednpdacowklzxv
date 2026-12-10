/* Math Blast (game mb): an arcade drill of math facts. Its own hub tile and its own screen ('mb' in js/app.js); it is not a kit game.
   - The selector: + Add (sums to 10 / 20 / 50 / 100), − Subtract (from 10 / 20 / 50 / 100), × Multiply (any of the tables 1 to 12, or All),
     and an "Easy" switch (pick the answer from 4 instead of typing it). The last choice is kept per player (p.mb.last).
   - A round is 60 seconds on a countdown bar. One fact at a time, very large; the answer is typed on a big number pad and goes in by
     itself as soon as it has as many digits as the right answer (GO sends it sooner). A wrong answer flashes, shows the right fact for
     about a second, then the next fact comes.
   - Scoring: a right answer is worth base points (100, +20 a level) plus a speed bonus (up to 100, shrinking to 0 over 5 seconds), times
     the streak multiplier: x2 at 5 right in a row, x3 at 10, x4 at 15. A wrong answer resets the streak. Every 10 right is a level up:
     the level number goes up, 5 seconds are added to the clock and a fanfare plays.
   - The end: score, best score (per mode and range, and per Easy), facts right, average time, best streak; "New high score!" fireworks.
     Stars grow with the score (1 per 1,500 points, starting at 1 for any right answer, at most 10) and a new best earns a sticker
     (the app's own S.awardSticker).
   - Fact boards (the plastic times-table toy): × is 1-12 by 1-12, + is 0-10 by 0-10, − is "start at 0-10, take away 0-10". A fact lights up
     when it was answered right in under 3 seconds on two different days. Tapping a cell slides it open to show the answer.
   - Adaptive: facts that were missed or slow are weighted up when the next fact is picked (within the chosen range), and a missed fact
     comes back three facts later. Never the same fact twice in a row (nor 7 × 8 straight after 8 × 7).
   - Sounds: files in audio/arcade/ (music, go, right, wrong, combo, levelup, tick, coin, win, highscore). A missing file is silent and is
     not asked for again. Sound effects follow the player's sfx setting; the music has its own switch in the header (p.mb.music, on).
   - The scene (presentation only: no rule above depends on it): a night sky with drifting stars; Ollie flies a little rocket at the
     bottom; each fact rides down on a round, friendly space critter holding a sign, taking T.bonusMs (the speed-bonus window) to get
     low, then it hovers until answered. Right: the rocket fires (thicker and coloured by multiplier) and the critter pops in a burst
     (at most 40 particles). Wrong: the critter flickers grey, fizzles into a puff ("pfft") while its sign shows the right fact. A level up
     is a "Wave N!" banner and a new critter shape and colours. At the end the critters fly away. Reduce motion: no shaking, no star
     drift, no particles (fades instead).
   - Ollie says only the mode name and "Ready, set, go!" (instructions: quiet when the child reads the questions) and a cheer at the end.
     Facts are never read aloud: reading them is the drill.
   Saved on the player: p.mb = { last, music, best: { 'mul:2-5-10': 3400, ... }, rounds: [newest 60], facts: { 'mul:7:8': stats } }. */
(function (LG) {
  const { art, store: S, audio: AU } = LG;
  const $app = document.getElementById('app'), $ov = document.getElementById('overlay');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const $ = s => document.querySelector(s);
  const app = () => LG.app;

  const SYM = { add: '+', sub: '−', mul: '×' }, NAME = { add: 'Add', sub: 'Subtract', mul: 'Multiply' };
  const RANGES = [10, 20, 50, 100], ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], DEF_TABLES = [2, 5, 10];
  const T = { round: 60000, levelEvery: 10, levelAdd: 5000, fast: 3000, slow: 5000, bonusMs: 5000, reveal: 1100, rightPause: 260, base: 100, levelBase: 20, bonus: 100, again: 3 };
  /* New spoken lines (keys new_mb_<name>, listed in tools/new-clips/mb.json by tools/map-clips.js). Instructions: the mode name, "Ready, set, go!". */
  const NEW = { title: 'Math Blast', add: 'Adding!', sub: 'Subtracting!', mul: 'Multiplying!', ready: 'Ready, set, go!', best: 'A new high score!' };
  const line = k => ({ k: 'new_mb_' + k, t: NEW[k] });

  /* ---------------- saved progress ---------------- */
  function clean(c) {
    c = Object.assign({ op: 'add', add: 10, sub: 10, mul: DEF_TABLES.slice(), easy: false }, c || {});
    if (!SYM[c.op]) c.op = 'add';
    if (!RANGES.includes(+c.add)) c.add = 10; else c.add = +c.add;
    if (!RANGES.includes(+c.sub)) c.sub = 10; else c.sub = +c.sub;
    c.mul = Array.from(new Set((Array.isArray(c.mul) ? c.mul : []).map(Number).filter(n => ALL.includes(n)))).sort((a, b) => a - b);
    if (!c.mul.length) c.mul = DEF_TABLES.slice();
    c.easy = !!c.easy; return c;
  }
  function prog(p) {
    const m = p.mb = p.mb && typeof p.mb === 'object' ? p.mb : {};
    m.last = clean(m.last); m.best = m.best || {}; m.rounds = Array.isArray(m.rounds) ? m.rounds : []; m.facts = m.facts || {};
    if (m.music === undefined) m.music = true;
    return m;
  }
  const rangeKey = c => (c.op === 'mul' ? (c.mul.length === 12 ? 'all' : c.mul.join('-')) : String(c[c.op]));
  const bestKey = c => c.op + ':' + rangeKey(c) + (c.easy ? ':easy' : '');
  function rangeLabel(op, rk, easy) {
    const r = op === 'add' ? 'sums to ' + rk : op === 'sub' ? 'from ' + rk : rk === 'all' ? 'all tables' : (rk.includes('-') ? 'tables ' : 'table ') + rk.split('-').join(', ');
    return r + (easy ? ' (easy)' : '');
  }

  /* ---------------- facts ---------------- */
  const fkey = (op, a, b) => op + ':' + a + ':' + b;
  const mkFact = (op, a, b) => ({ k: fkey(op, a, b), op, a, b, ans: op === 'add' ? a + b : op === 'sub' ? a - b : a * b });
  const factText = f => `${f.a} ${SYM[f.op]} ${f.b}`;
  const keyText = k => { const [op, a, b] = k.split(':'); return `${a} ${SYM[op]} ${b} = ${mkFact(op, +a, +b).ans}`; };
  const memo = {};
  /* Every fact of a mode and range. Sums to N: a + b <= N. From N: a <= N and the answer is never below 0. From 50 up, facts with 0 are left
     out (too easy among thousands). Multiply: every fact with one of the chosen tables as a factor, 1 to 12, both ways round. */
  function pool(cfg) {
    const c = clean(cfg), rk = c.op + ':' + rangeKey(c); if (memo[rk]) return memo[rk];
    const out = [];
    if (c.op === 'mul') {
      const seen = new Set();
      c.mul.forEach(t => { for (let k = 1; k <= 12; k++) [[t, k], [k, t]].forEach(([a, b]) => { const f = mkFact('mul', a, b); if (!seen.has(f.k)) { seen.add(f.k); out.push(f); } }); });
    } else {
      const N = c[c.op], lo = N >= 50 ? 1 : 0;
      if (c.op === 'add') { for (let a = lo; a <= N; a++) for (let b = lo; a + b <= N; b++) out.push(mkFact('add', a, b)); }
      else { for (let a = lo; a <= N; a++) for (let b = lo; b <= a - lo; b++) out.push(mkFact('sub', a, b)); }
    }
    return (memo[rk] = out);
  }
  /* Adaptive weight: m grows with misses, s with slow answers; fast right answers bring both down again. */
  const weight = st => (st ? Math.min(9, 1 + 3 * (st.m || 0) + 1.5 * (st.s || 0)) : 1);
  function pick(list, facts, last, r = Math.random) {
    let c = list;
    if (last) {
      const twin = last.op === 'mul' ? fkey('mul', last.b, last.a) : null;
      c = list.filter(f => f.k !== last.k && f.k !== twin);
      if (!c.length) c = list.filter(f => f.k !== last.k);
      if (!c.length) c = list;
    }
    let tot = 0; const w = c.map(f => { const x = weight(facts && facts[f.k]); tot += x; return x; });
    let x = r() * tot;
    for (let i = 0; i < c.length; i++) { x -= w[i]; if (x < 0) return c[i]; }
    return c[c.length - 1];
  }
  /* Easy mode: the answer and three near misses, never below 0, all different. */
  function choices(f, r = Math.random) {
    const a = f.ans, set = new Set([a]);
    const near = f.op === 'mul' ? [(f.a + 1) * f.b, (f.a - 1) * f.b, f.a * (f.b + 1), f.a * (f.b - 1), a + 1, a - 1, a + 2, a + 10] : [a + 1, a - 1, a + 2, a - 2, a + 10, a - 10, a + 3];
    for (const n of shuffle(near, r)) { if (set.size >= 4) break; if (n >= 0 && !set.has(n)) set.add(n); }
    for (let d = 1; set.size < 4; d++) { if (!set.has(a + d)) set.add(a + d); }
    return shuffle(Array.from(set), r);
  }

  /* ---------------- scoring ---------------- */
  const multFor = streak => (streak >= 15 ? 4 : streak >= 10 ? 3 : streak >= 5 ? 2 : 1);
  const speedBonus = ms => Math.round(T.bonus * Math.max(0, 1 - ms / T.bonusMs));
  const points = (ms, level) => T.base + T.levelBase * ((level || 1) - 1) + speedBonus(ms);
  const starsFor = (score, right) => (right ? Math.min(10, 1 + Math.floor(score / 1500)) : 0);

  /* ---------------- one round (no screen: the tests drive this directly) ---------------- */
  function newRound(cfg, p, now, r) {
    const m = prog(p), c = clean(cfg);
    return { cfg: c, key: bestKey(c), list: pool(c), facts: m.facts, r: r || Math.random, t0: now, end: now + T.round, score: 0, streak: 0, bestStreak: 0, right: 0, total: 0, level: 1, times: [], f: null, shown: now, typed: '', queue: [], choices: null, over: false, busy: false, paused: 0 };
  }
  function nextFact(R, now) {
    const twin = R.f && R.f.op === 'mul' ? fkey('mul', R.f.b, R.f.a) : null;
    const qi = R.queue.findIndex(q => q.due <= R.total && (!R.f || (q.f.k !== R.f.k && q.f.k !== twin)));
    const f = qi >= 0 ? R.queue.splice(qi, 1)[0].f : pick(R.list, R.facts, R.f, R.r);
    R.f = f; R.shown = now; R.typed = ''; R.choices = R.cfg.easy ? choices(f, R.r) : null;
    return f;
  }
  function answer(R, val, now) {
    if (R.over || !R.f) return null;
    const f = R.f, t = Math.max(0, now - R.shown), ok = Number(val) === f.ans;
    R.total++; R.times.push(t); R.typed = '';
    const st = R.facts[f.k] = R.facts[f.k] || { n: 0, ok: 0, x: 0, sl: 0, tt: 0, m: 0, s: 0 };
    st.n++;
    const out = { ok, t, f, val: Number(val), pts: 0, mult: 1, comboUp: false, levelUp: false, lit: false };
    if (ok) {
      R.right++; R.streak++; R.bestStreak = Math.max(R.bestStreak, R.streak);
      out.mult = multFor(R.streak); out.comboUp = out.mult > multFor(R.streak - 1);
      out.pts = points(t, R.level) * out.mult; R.score += out.pts;
      if (R.right % T.levelEvery === 0) { R.level++; R.end += T.levelAdd; out.levelUp = true; }
      st.ok++; st.tt += t;
      if (t < T.fast) {
        st.m = Math.max(0, st.m - 0.5); st.s = Math.max(0, st.s - 0.5);
        if (!st.lit) { const d = S.today(); st.fd = st.fd || []; if (!st.fd.includes(d)) st.fd.push(d); if (st.fd.length >= 2) { st.lit = d; delete st.fd; out.lit = true; } }
      } else if (t >= T.slow) { st.sl++; st.s = Math.min(4, st.s + 1); }
      else st.s = Math.max(0, st.s - 0.25);
    } else {
      R.streak = 0; st.x++; st.m = Math.min(4, st.m + 1);
      R.queue.push({ f, due: R.total + T.again });   // a missed fact comes back a few facts later
    }
    return out;
  }
  /* A key on the number pad: digits fill the answer and it goes in by itself at the right answer's number of digits. */
  function press(R, k, now) {
    if (R.over || !R.f || R.busy) return null;
    k = String(k);
    if (/^\d$/.test(k)) {
      const len = String(R.f.ans).length; if (R.typed.length >= len) return null;
      R.typed += k;
      return R.typed.length === len ? answer(R, R.typed, now) : { typed: R.typed };
    }
    if (k === 'del') { R.typed = R.typed.slice(0, -1); return { typed: R.typed }; }
    if (k === 'go') return R.typed ? answer(R, R.typed, now) : null;
    return null;
  }
  const timeLeft = (R, now) => Math.max(0, R.end - (R.paused || now));
  function finish(R, p) {
    R.over = true;
    const m = prog(p), prev = m.best[R.key] || 0, newBest = R.score > prev && R.score > 0;
    if (newBest) m.best[R.key] = R.score;
    const avg = R.times.length ? Math.round(R.times.reduce((a, b) => a + b, 0) / R.times.length) : 0;
    const rec = { d: S.today(), op: R.cfg.op, rk: rangeKey(R.cfg), e: R.cfg.easy ? 1 : 0, sc: R.score, ok: R.right, n: R.total, avg, st: R.bestStreak, lv: R.level };
    m.rounds.push(rec); if (m.rounds.length > 60) m.rounds.splice(0, m.rounds.length - 60);
    const stars = starsFor(R.score, R.right); p.stars += stars;
    const sticker = newBest ? S.awardSticker(p) : null;
    S.save();
    return { rec, prev, best: Math.max(prev, R.score), newBest, stars, sticker, avg };
  }

  /* ---------------- fact boards ---------------- */
  const BOARD = {
    mul: { lo: 1, hi: 12, cell: (r, c) => mkFact('mul', r, c), rows: 'first number', cols: 'second number' },
    add: { lo: 0, hi: 10, cell: (r, c) => mkFact('add', r, c) },
    sub: { lo: 0, hi: 10, cell: (r, c) => (c <= r ? mkFact('sub', r, c) : null) },   // row: start at; column: take away
  };
  function cellOf(k) {   // where a fact sits on its board, or null
    const [op, a, b] = k.split(':'), B = BOARD[op], x = +a, y = +b; if (!B) return null;
    return x >= B.lo && x <= B.hi && y >= B.lo && y <= B.hi && B.cell(x, y) ? [x, y] : null;
  }
  function boardOf(p, op) {
    const m = prog(p), B = BOARD[op]; let total = 0, lit = 0;
    for (let r = B.lo; r <= B.hi; r++) for (let c = B.lo; c <= B.hi; c++) { const f = B.cell(r, c); if (!f) continue; total++; const st = m.facts[f.k]; if (st && st.lit) lit++; }
    const other = Object.keys(m.facts).filter(k => k.startsWith(op + ':') && m.facts[k].lit && !cellOf(k)).length;
    return { total, lit, other };
  }

  /* ---------------- sounds ---------------- */
  const SND = ['music', 'go', 'right', 'wrong', 'combo', 'levelup', 'tick', 'coin', 'win', 'highscore'];
  const snd = { bad: {}, music: null, made: 0 };
  const MB = {};
  MB._mk = url => new Audio(url);   // the tests swap this for a stand-in
  const url = n => 'audio/arcade/' + n + '.mp3';
  const sfxOn = () => { const p = S.current(); return !p || !p.settings || p.settings.sfx !== false; };
  function mkAudio(n) {
    if (snd.bad[n]) return null;
    let a; try { a = MB._mk(url(n)); snd.made++; } catch (e) { snd.bad[n] = true; return null; }
    if (!a) { snd.bad[n] = true; return null; }
    const bad = () => { snd.bad[n] = true; if (n === 'music' && snd.music === a) snd.music = null; };
    try { if (a.addEventListener) a.addEventListener('error', bad); else a.onerror = bad; } catch (e) {}
    return a;
  }
  function play(n, vol) {
    if (!sfxOn()) return null;
    const a = mkAudio(n); if (!a) return null;
    try { if (vol != null) a.volume = vol; const pr = a.play && a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
    return a;
  }
  const musicOn = () => { const p = S.current(); return !!(p && prog(p).music); };
  function startMusic() {
    if (snd.music || !musicOn()) return;
    const a = mkAudio('music'); if (!a) return;
    snd.music = a;
    try { a.loop = true; a.volume = 0.28; const pr = a.play && a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
  }
  function stopMusic() { const a = snd.music; snd.music = null; if (a) { try { a.pause(); a.currentTime = 0; } catch (e) {} } }

  /* ---------------- the scene: night sky, Ollie's rocket, the fact critters ---------------- */
  const MAX_PARTS = 40, SPARK = ['#ffd93d', '#ff4fa3', '#4dd4ff', '#9be15d', '#ff9f43', '#b79bff'];
  const shapeOf = R => (R.level - 1) % 3;                      // a new critter shape every wave
  const colorOf = (R, k) => (k + (R.level - 1) * 2) % 6;        // six colours, shifted every wave
  const DOME = 'M18 84C18 42 44 14 80 14s62 28 62 70z';
  const starPts = (cx, cy, ro, ri) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 5 * i - Math.PI / 2, r = i % 2 ? ri : ro; return (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }).join(' ');
  /* A space critter: a round dome with big eyes and antennae (3 shapes); colours come from CSS (--b, --bd) so one drawing serves all six.
     cur: the critter carrying the fact, which also gets the static lines it shows when it fizzles. */
  function alienSVG(v, cur) {
    const ant = [
      '<path d="M62 20Q54 8 44 5" fill="none"/><path d="M98 20Q106 8 116 5" fill="none"/><circle class="al-d" cx="43" cy="5" r="6.5"/><circle class="al-d" cx="117" cy="5" r="6.5"/>',
      `<path d="M80 15V3" fill="none"/><polygon points="${starPts(80, 0, 10, 4.5)}" fill="#ffd93d"/>`,
      '<path d="M64 19q-9-9-3-15q6-4 8 2q1 5-4 5" fill="none"/><path d="M96 19q9-9 3-15q-6-4-8 2q-1 5 4 5" fill="none"/>',
    ][v];
    const d1 = n => +n.toFixed(1), eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="ns" cx="${d1(x + r * 0.15)}" cy="${d1(y + r * 0.15)}" r="${d1(r * 0.55)}" fill="#3b2f63"/><circle class="ns" cx="${d1(x + r * 0.32)}" cy="${d1(y - r * 0.12)}" r="${d1(r * 0.2)}" fill="#fff"/>`;
    const eyes = [eye(62, 40, 12) + eye(98, 40, 12), eye(80, 38, 16), eye(57, 44, 9.5) + eye(80, 34, 10.5) + eye(103, 44, 9.5)][v];
    const stat = cur ? `<clipPath id="mb-clip"><path d="${DOME}"/></clipPath><g class="al-static ns" clip-path="url(#mb-clip)">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="10" y="${16 + i * 10}" width="140" height="4" fill="${i % 2 ? '#fff' : '#8a86a8'}"/>`).join('')}</g>` : '';
    return art.mk(`${ant}<path class="al-b" d="${DOME}"/><ellipse class="ns" cx="50" cy="28" rx="11" ry="5" fill="#fff" opacity=".55" transform="rotate(-30 50 28)"/>
      ${eyes}<ellipse class="ns" cx="40" cy="58" rx="7" ry="4" fill="#ff7fa0" opacity=".75"/><ellipse class="ns" cx="120" cy="58" rx="7" ry="4" fill="#ff7fa0" opacity=".75"/>
      <path d="M72 58q8 7 16 0" fill="none"/>${stat}`, '0 0 160 84', 'art mb-al');
  }
  /* Ollie's rocket: a glass dome with Ollie in it, on a round hull with fins; the little cannon on top fires the laser. */
  function shipSVG(mood) {
    const pilot = art.mascot(mood).replace(/<svg class="art mascot"/, '<svg class="mb-pilot" x="50" y="24" width="60" height="61"');
    return art.mk(`<g class="mb-thrust"><path class="ns" d="M62 104Q80 142 98 104z" fill="#ff9f43"/><path class="ns" d="M70 104Q80 128 90 104z" fill="#ffd93d"/></g>
      <rect x="73" y="5" width="14" height="20" rx="5" fill="#ffd93d"/>
      <circle class="ns" cx="80" cy="56" r="36" fill="#c9ecff"/>${pilot}<circle cx="80" cy="56" r="36" fill="none"/>
      <path class="ns" d="M57 40q8-14 24-17" fill="none" stroke="#fff" stroke-width="5" opacity=".75"/>
      <path d="M24 90L5 110q-2 8 7 7l24-12z" fill="#ff7a1a"/><path d="M136 90l19 20q2 8-7 7l-24-12z" fill="#ff7a1a"/>
      <path d="M16 92q0-19 64-20q64 1 64 20q0 18-64 18q-64 0-64-18z" fill="#4d96ff"/>
      <circle cx="48" cy="93" r="5" fill="#ffd93d"/><circle cx="80" cy="97" r="5" fill="#ffd93d"/><circle cx="112" cy="93" r="5" fill="#ffd93d"/>`, '0 0 160 130', 'art mb-shipart');
  }
  /* How wide the sign is in em (so a long fact is made a little smaller rather than spill over a narrow phone). */
  function signW(f) {
    const s = factText(f) + ' =', n = re => (s.match(re) || []).length;
    return (n(/\d/g) * 0.6 + n(/[+−×=]/g) * 0.62 + n(/ /g) * 0.27 + Math.max(1.6, String(f.ans).length * 0.6 + 0.36) + 0.85).toFixed(2);
  }
  /* The critter with the fact (one per fact) and two small faded ones waiting at the top. Its drop is a CSS animation started
     (negative delay) at the time the fact has already been showing, so a redraw or coming back to the app keeps it in step with the clock. */
  function invaderHTML(R) {
    const f = R.f; if (!f) return '';
    const v = shapeOf(R), el = Math.max(0, (R.paused || Date.now()) - R.shown);
    const wait = [1, 2].map(k => `<div class="mb-qinv q${k} al-c${colorOf(R, R.total + k)}" aria-hidden="true">${alienSVG(v, false)}</div>`).join('');
    return `${wait}<div class="mb-inv v${v} al-c${colorOf(R, R.total)}" id="mb-inv" style="--dl:-${el}ms;--dur:${T.bonusMs}ms;--w:${signW(f)}"><div class="mb-bob">
      <div class="mb-alien" aria-hidden="true">${alienSVG(v, true)}<span class="mb-puff"><i></i><i></i><i></i><em>pfft</em></span></div>
      <div class="mb-sign"><div class="mb-fact" id="mb-fact">${factHTML(R)}</div></div></div></div>`;
  }
  const TW = [[8, 14], [22, 62], [37, 30], [55, 8], [68, 48], [83, 22], [92, 70], [14, 84]];
  const skyHTML = () => `<div class="mb-sky" aria-hidden="true"><i class="mb-stars s1"></i><i class="mb-stars s2"></i><i class="mb-planet"></i>${TW.map(([x, y], i) => `<b class="mb-tw" style="left:${x}%;top:${y}%;--d:${(i * 0.37).toFixed(2)}s"></b>`).join('')}</div>`;
  /* The burst where a critter was hit: a ring and up to MAX_PARTS sparks and stars (none with reduce motion: a soft glow fades instead). */
  function popHTML(x, y, n, mult) {
    let h = `<div class="mb-pop" style="left:${Math.round(x)}px;top:${Math.round(y)}px"><i class="mb-ring"></i><i class="mb-glow"></i>`;
    for (let k = 0; k < n; k++) { const st = k % 4 === 3; h += `<b class="${st ? 'st' : ''}" style="--a:${Math.round(k * 360 / n + (k % 2) * 9)}deg;--r:${(st ? 15 : 9) + (k * 7) % 9}vmin;--c:${SPARK[(k + mult) % 6]}"></b>`; }
    return h + '</div>';
  }

  /* ---------------- the screen ---------------- */
  const V = { view: 'menu', R: null, res: null, loop: null, lastSec: null, timers: [], fx: { inv: '', parts: 0, shake: false, laser: 0 }, mood: 'happy' };
  const later = (f, ms) => { const id = setTimeout(f, ms); V.timers.push(id); return id; };
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));
  const UIX = () => (LG.kit && LG.kit.api && LG.kit.api.UI) || {};
  const PLAY_SVG = `<svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg>`;
  const NOTE = on => `<svg viewBox="0 0 48 48" class="ui"><path d="M18 34V10l22-5v24" fill="none" stroke-width="4.5"/><ellipse cx="13" cy="35" rx="7" ry="5.5" fill="#fff" stroke-width="0"/><ellipse cx="35" cy="30" rx="7" ry="5.5" fill="#fff" stroke-width="0"/>${on ? '' : '<path d="M6 6l36 36" fill="none" stroke="#ff5a5f" stroke-width="5"/>'}</svg>`;
  const GRID = `<svg viewBox="0 0 48 48" class="ui"><g fill="#fff" stroke-width="0"><rect x="6" y="6" width="10" height="10" rx="2"/><rect x="19" y="6" width="10" height="10" rx="2"/><rect x="32" y="6" width="10" height="10" rx="2"/><rect x="6" y="19" width="10" height="10" rx="2"/><rect x="32" y="19" width="10" height="10" rx="2"/><rect x="6" y="32" width="10" height="10" rx="2"/><rect x="19" y="32" width="10" height="10" rx="2"/><rect x="32" y="32" width="10" height="10" rx="2"/></g><rect x="19" y="19" width="10" height="10" rx="2" fill="#ffd93d" stroke-width="0"/></svg>`;
  const FLAME = `<svg viewBox="0 0 40 52" class="mb-flame-svg" aria-hidden="true"><path d="M20 2c4 10 16 16 16 30a16 16 0 01-32 0c0-8 4-12 7-16 1 5 3 7 5 7C16 16 17 9 20 2z" fill="#ff7a1a"/><path d="M20 22c3 6 9 8 9 15a9 9 0 01-18 0c0-5 3-7 5-9 1 3 2 4 3 4-1-4 0-7 1-10z" fill="#ffd93d"/></svg>`;
  const homeBtn = () => `<button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UIX().home || ''}</button>`;
  const musicBtn = () => `<button class="btn round mb-music ${musicOn() ? 'on' : 'off'}" data-act="mb-music" aria-label="Music ${musicOn() ? 'on' : 'off'}" aria-pressed="${musicOn()}" style="--c:#b46cff;--cd:#8a46d6">${NOTE(musicOn())}</button>`;
  const live = R => app() && app().screen === 'mb' && V.R === R;

  function open() { const p = S.current(); if (!p) return; stopRound(); V.view = 'menu'; V.res = null; app().nav('mb'); }
  function render() {
    const p = S.current(); if (!p) return app().nav('profiles', false);
    if (V.view === 'play' || V.view === 'count') return drawPlay();
    if (V.view === 'end') return drawEnd();
    drawMenu();
  }

  /* --- the selector --- */
  function rangeHTML(c) {
    if (c.op === 'mul') {
      const all = c.mul.length === 12;
      return `<div class="mb-rlab">Tables</div><div class="mb-chips mb-tables">${ALL.map(n => `<button class="mb-chip ${c.mul.includes(n) ? 'on' : ''}" data-act="mb-tab" data-n="${n}" aria-pressed="${c.mul.includes(n)}">${n}</button>`).join('')}<button class="mb-chip mb-all ${all ? 'on' : ''}" data-act="mb-all" aria-pressed="${all}">All</button></div>`;
    }
    return `<div class="mb-rlab">${c.op === 'add' ? 'Sums to' : 'From'}</div><div class="mb-chips">${RANGES.map(n => `<button class="mb-chip ${c[c.op] === n ? 'on' : ''}" data-act="mb-rng" data-n="${n}" aria-pressed="${c[c.op] === n}">${n}</button>`).join('')}</div>`;
  }
  function drawMenu() {
    const p = S.current(), m = prog(p), c = m.last;
    $app.innerHTML = `<section class="mb mb-menu op-${c.op}">
      <header class="mb-top">${homeBtn()}<h1 class="mb-title"><span class="mb-ticon">${art.icon('mb')}</span>Math Blast</h1>
        <button class="btn round" data-act="mb-board" aria-label="Fact board" style="--c:#ffb800;--cd:#d98f00">${GRID}</button>${musicBtn()}</header>
      <div class="mb-modes" role="group" aria-label="What to practise">${['add', 'sub', 'mul'].map(op => `<button class="mb-mode m-${op} ${c.op === op ? 'on' : ''}" data-act="mb-op" data-op="${op}" aria-pressed="${c.op === op}"><b>${SYM[op]}</b><span>${NAME[op]}</span></button>`).join('')}</div>
      <div class="mb-range">${rangeHTML(c)}</div>
      <div class="mb-row"><button class="mb-easy ${c.easy ? 'on' : ''}" data-act="mb-easy" aria-pressed="${c.easy}"><i></i>Easy: pick from 4</button>
        <div class="mb-bestline">Best <b>${(m.best[bestKey(c)] || 0).toLocaleString()}</b></div></div>
      <button class="btn huge mb-start" data-act="mb-start" aria-label="Start" style="--c:#3fc46a;--cd:#25963f">${PLAY_SVG}<span>Go!</span></button>
    </section>`;
  }

  /* --- a round --- */
  function stopRound() {
    V.timers.forEach(clearTimeout); V.timers = [];
    if (V.loop) { clearInterval(V.loop); V.loop = null; }
    stopMusic(); V.R = null;
  }
  function startRound() {
    const p = S.current(); if (!p) return;
    if (app().limitReached()) return app().wrapUp();
    stopRound();
    const m = prog(p), now = Date.now(), R = V.R = newRound(m.last, p, now);
    V.view = 'count'; V.res = null; V.lastSec = null; V.cd = 0;
    if (app().screen !== 'mb') app().nav('mb'); else render();
    AU.say([line(R.cfg.op), line('ready')], { instr: true });
    const words = ['Ready', 'Set', 'GO!'];
    words.forEach((w, i) => later(() => { if (!live(R)) return; V.cd = i; const e = $('#mb-cd'); if (e) { e.textContent = w; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }, i * 750));
    later(() => begin(R), words.length * 750);
  }
  function begin(R) {
    if (!live(R)) return;
    const now = Date.now(); R.t0 = now; R.end = now + T.round; V.view = 'play';
    nextFact(R, now); drawPlay(); play('go'); startMusic();
    V.loop = setInterval(() => tickUI(R), 100);
  }
  function factHTML(R) {
    const f = R.f; if (!f) return '';
    return `<span class="mb-q">${factText(f)} =</span> <span class="mb-ans ${R.typed ? 'typed' : ''}" id="mb-ans">${R.typed ? esc(R.typed) : '?'}</span>`;
  }
  function padHTML(R) {
    if (R.cfg.easy) return `<div class="mb-pad mb-choices" id="mb-pad">${(R.choices || []).map(n => `<button class="mb-key mb-choice" data-act="mb-choice" data-v="${n}">${n}</button>`).join('')}</div>`;
    const k = (v, lab, cls) => `<button class="mb-key ${cls || ''}" data-act="mb-key" data-k="${v}" aria-label="${lab || v}">${lab && v !== 'del' ? lab : v === 'del' ? '&#9003;' : v}</button>`;
    return `<div class="mb-pad" id="mb-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => k(n)).join('')}${k('del', 'Delete', 'mb-del')}${k(0)}${k('go', 'GO', 'mb-gokey')}</div>`;
  }
  function meter(R) { const s = R.streak, lo = s >= 15 ? 15 : s >= 10 ? 10 : s >= 5 ? 5 : 0; return s >= 15 ? 1 : (s - lo) / 5; }
  function drawPlay() {
    const R = V.R; if (!R) { V.view = 'menu'; return drawMenu(); }
    const left = V.view === 'count' ? T.round : timeLeft(R, Date.now()), mult = multFor(R.streak);
    const cd = V.view === 'count'; V.mood = 'happy';
    $app.innerHTML = `<section class="mb mb-play op-${R.cfg.op} ${R.cfg.easy ? 'easy' : ''}" id="mb-sec">${skyHTML()}
      <header class="mb-top">${homeBtn()}
        <div class="mb-bar" role="timer" aria-label="Time left"><i id="mb-fill" style="--f:${(left / T.round).toFixed(3)}"></i><b id="mb-secs">${Math.ceil(left / 1000)}</b></div>
        <div class="mb-score" aria-live="polite"><small>Score</small><b id="mb-score">${R.score.toLocaleString()}</b></div>${musicBtn()}</header>
      <div class="mb-hud"><div class="mb-lvl">Wave <b id="mb-lvl">${R.level}</b></div>
        <div class="mb-streak x${mult}" id="mb-streak"><span class="mb-flame">${FLAME}</span><b id="mb-mult">x${mult}</b><span class="mb-meter"><i id="mb-meter" style="--f:${meter(R)}"></i></span></div></div>
      <div class="mb-stage mb-scene" id="mb-stage"><i class="mb-ground" aria-hidden="true"></i>
        <div class="mb-invhost" id="mb-invhost" aria-live="polite">${cd ? '' : invaderHTML(R)}</div>
        <div class="mb-laser" id="mb-laser" aria-hidden="true"></div><div class="mb-ship" id="mb-ship" aria-hidden="true">${shipSVG('happy')}</div>
        <div class="mb-fx" id="mb-fx" aria-hidden="true"></div><div class="mb-float" id="mb-float"></div><div class="mb-wave" id="mb-wave" aria-hidden="true"></div>
        ${cd ? `<div class="mb-cd pop" id="mb-cd">${['Ready', 'Set', 'GO!'][V.cd || 0]}</div>` : ''}</div>
      ${padHTML(R)}
    </section>`;
  }
  function setText(sel, t) { const e = $(sel); if (e) e.textContent = t; }
  function bump(sel, cls) { const e = $(sel); if (!e || !e.classList) return; cls = cls || 'bump'; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
  function tickUI(R) {
    if (!live(R) || V.view !== 'play') { if (V.loop && !live(R)) { clearInterval(V.loop); V.loop = null; } return; }
    if (R.paused) return;
    const now = Date.now(), left = timeLeft(R, now), sec = Math.ceil(left / 1000);
    const fill = $('#mb-fill'); if (fill && fill.style) fill.style.setProperty('--f', (Math.min(1, left / T.round)).toFixed(3));
    if (sec !== V.lastSec) {
      V.lastSec = sec; setText('#mb-secs', sec);
      const bar = $('.mb-bar'); if (bar && bar.classList) bar.classList.toggle('hurry', sec <= 5);
      if (sec <= 5 && sec > 0) play('tick', 0.6);
    }
    if (left <= 0 && !R.busy) endRound(R);
  }
  function updateHud(R) {
    setText('#mb-score', R.score.toLocaleString()); setText('#mb-lvl', R.level);
    const mult = multFor(R.streak); setText('#mb-mult', 'x' + mult);
    const st = $('#mb-streak'); if (st) st.className = 'mb-streak x' + mult;
    const mt = $('#mb-meter'); if (mt && mt.style) mt.style.setProperty('--f', meter(R));
  }
  function floatText(t, cls, y) {
    const e = $('#mb-float'); if (!e) return;
    if (y != null && e.style && isFinite(y)) e.style.top = Math.round(y) + 'px';
    e.innerHTML = `<span class="${cls || ''}">${t}</span>`;
  }
  function setMood(m) { if (V.mood === m) return; V.mood = m; const s = $('#mb-ship'); if (s) s.innerHTML = shipSVG(m); }
  /* A right answer: the rocket fires up to the critter, which pops in a burst. One read of positions per answer (no layout thrash). */
  function shoot(res) {
    const rm = reduced(), n = rm ? 0 : Math.min(MAX_PARTS, 22 + 6 * (res.mult - 1));
    V.fx = { inv: 'hit', parts: n, shake: false, laser: res.mult };
    const sg = $('#mb-stage'), inv = $('#mb-inv'), lz = $('#mb-laser'), fx = $('#mb-fx'), ship = $('#mb-ship');
    if (inv && inv.classList) inv.classList.add('hit');
    setMood('cheer'); bump('#mb-ship', 'fire');
    if (!sg || !inv || !sg.getBoundingClientRect || !inv.getBoundingClientRect) { if (fx) fx.innerHTML = ''; return null; }
    const s = sg.getBoundingClientRect(), i = inv.getBoundingClientRect(), sh = ship && ship.getBoundingClientRect ? ship.getBoundingClientRect() : { top: s.top + s.height, height: 0 };
    const top = i.top - s.top, bottom = top + i.height, gun = sh.top - s.top + sh.height * 0.04;
    if (lz && lz.style) { lz.className = 'mb-laser x' + res.mult; lz.style.top = Math.round(bottom - i.height * 0.15) + 'px'; lz.style.height = Math.max(0, Math.round(gun - bottom + i.height * 0.15)) + 'px'; bump('#mb-laser', 'on'); }
    if (fx) fx.innerHTML = popHTML(s.width / 2, top + i.height * 0.25, n, res.mult);
    return top;
  }
  /* A wrong answer: the critter flickers, goes grey and static-y and fizzles into a puff; its sign keeps showing the right fact. */
  function fizzle() {
    V.fx = { inv: 'fizzle', parts: 0, shake: false, laser: 0 };
    const inv = $('#mb-inv'); if (inv && inv.classList) inv.classList.add('fizzle');
    const fx = $('#mb-fx'); if (fx) fx.innerHTML = '';
    setMood('think');
  }
  function wave(n) { const w = $('#mb-wave'); if (!w) return; w.innerHTML = `<span>Wave ${n}!</span><em>+5 s</em>`; bump('#mb-wave', 'go'); }
  function onKey(k) {
    const R = V.R; if (V.view !== 'play' || !R || R.busy || R.over) return;
    const res = press(R, k, Date.now()); if (!res) return;
    if (res.ok === undefined) { const a = $('#mb-ans'); if (a) { a.textContent = R.typed || '?'; a.classList && a.classList.toggle('typed', !!R.typed); } return; }
    result(R, res);
  }
  function onChoice(v) {
    const R = V.R; if (V.view !== 'play' || !R || R.busy || R.over || !R.cfg.easy) return;
    const res = answer(R, +v, Date.now()); if (res) result(R, res);
  }
  function result(R, res) {
    R.busy = true; S.save();
    const fe = $('#mb-fact');
    if (res.ok) {
      play('right', 0.8);
      if (fe) { fe.innerHTML = `<span class="mb-q">${factText(res.f)} =</span> <span class="mb-ans ok">${res.f.ans}</span>`; bump('#mb-fact', 'good'); }
      const y = shoot(res);
      floatText(`+${res.pts}${res.mult > 1 ? ' <em>x' + res.mult + '</em>' : ''}`, 'up', y);
      updateHud(R); bump('.mb-score');
      if (res.comboUp) { later(() => play('combo'), 120); bump('#mb-streak', 'combo'); if (!reduced()) { bump('#mb-sec', 'shake'); V.fx.shake = true; } }
      if (res.levelUp) { later(() => play('levelup'), res.comboUp ? 500 : 150); wave(R.level); bump('.mb-lvl', 'combo'); }
      later(() => onward(R), T.rightPause + (res.levelUp ? 500 : 0));
    } else {
      play('wrong', 0.5); updateHud(R);
      if (fe) { fe.innerHTML = `<span class="mb-q">${factText(res.f)} =</span> <span class="mb-ans fix">${res.f.ans}</span>`; bump('#mb-fact', 'miss'); }
      fizzle(); floatText('', '');
      later(() => onward(R), T.reveal);
    }
  }
  function onward(R) {
    if (!live(R) || R.over) return;
    R.busy = false;
    if (timeLeft(R, Date.now()) <= 0) return endRound(R);
    nextFact(R, Date.now());
    const host = $('#mb-invhost'); if (host) host.innerHTML = invaderHTML(R);   // the next critter, from the top
    setMood('happy');
    if (R.cfg.easy) { const pd = $('#mb-pad'); if (pd) pd.outerHTML = padHTML(R); }
  }
  function endRound(R) {
    if (!live(R) || R.over) return;
    if (V.loop) { clearInterval(V.loop); V.loop = null; }
    stopMusic();
    const p = S.current(); V.res = finish(R, p); V.view = 'end';
    const sg = $('#mb-stage');   // the critters fly away, then the end screen
    if (sg && sg.classList && !reduced()) { sg.classList.add('away'); later(() => { if (live(R) && V.view === 'end') render(); }, 650); } else render();
    play('win');
    if (V.res.newBest) later(() => play('highscore'), 900);
    const lim = app().limitReached();
    AU.say([{ k: 'cel_great', t: 'Great job!' }].concat(V.res.newBest ? [line('best')] : [], V.res.sticker && !V.res.sticker.dup ? [{ k: 'cel_new_sticker', t: 'You got a new sticker!' }] : [], lim ? [{ k: 'cel_limit', t: "That's all for today. See you tomorrow!" }] : []));
  }

  /* --- the end of a round --- */
  const secs = ms => (ms / 1000).toFixed(1) + ' s';
  function drawEnd() {
    const R = V.R, x = V.res; if (!R || !x) { V.view = 'menu'; return drawMenu(); }
    const lim = app().limitReached(), fw = x.newBest ? `<div class="mb-fw" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i style="--x:${12 + i * 19}%;--y:${18 + (i % 2) * 22}%;--d:${(i * 0.35).toFixed(2)}s">${Array.from({ length: 12 }, (_, j) => `<b style="--a:${j * 30}deg;--c:${['#ffd93d', '#ff4fa3', '#4dd4ff', '#9be15d', '#ff9f43', '#b79bff'][(i + j) % 6]}"></b>`).join('')}</i>`).join('')}</div>` : '';
    $app.innerHTML = `<section class="mb mb-end op-${R.cfg.op}">${fw}
      <header class="mb-top">${homeBtn()}<h1 class="mb-title">${SYM[R.cfg.op]} ${esc(rangeLabel(R.cfg.op, rangeKey(R.cfg), R.cfg.easy))}</h1>${musicBtn()}</header>
      <div class="mb-result">
        ${x.newBest ? '<div class="mb-new">New high score!</div>' : ''}
        <div class="mb-big"><small>Score</small><b id="mb-count" data-v="${R.score}">${R.score.toLocaleString()}</b></div>
        <div class="mb-stats">
          <div><small>Best</small><b>${x.best.toLocaleString()}</b></div>
          <div><small>Facts right</small><b>${R.right ? `<span class="mb-zap" aria-hidden="true">${Array.from({ length: Math.min(3, R.right) }, (_, i) => `<i class="al-c${(i * 2 + 1) % 6}">${alienSVG(i, false)}</i>`).join('')}</span>` : ''}${R.right} / ${R.total}</b></div>
          <div><small>Average time</small><b>${R.total ? secs(x.avg) : '–'}</b></div>
          <div><small>Best streak</small><b>${R.bestStreak}</b></div>
        </div>
        <div class="mb-earn">${x.stars ? `<span class="mb-stars">${Array.from({ length: x.stars }, (_, i) => `<span style="--i:${i}">${art.star('#ffd93d')}</span>`).join('')}</span>` : ''}${x.sticker ? `<span class="mb-sticker">${art.sticker(x.sticker.id)}</span>` : ''}</div>
        <div class="mb-btns">${lim ? '' : `<button class="btn huge" data-act="mb-start" aria-label="Play again" style="--c:#3fc46a;--cd:#25963f">${UIX().again || PLAY_SVG}</button>`}
          <button class="btn huge mb-tomenu" data-act="mb-menu" aria-label="Choose another" style="--c:#ffb800;--cd:#d98f00"><b class="mb-ops">+ − ×</b></button>
          ${homeBtn().replace('btn round', 'btn huge')}</div>
      </div></section>`;
    countUp(R.score);
  }
  function countUp(target) {
    const e = $('#mb-count'); if (!e || reduced() || target <= 0) return;
    const R = V.R, t0 = Date.now(), dur = Math.min(1800, 500 + target / 8);
    e.textContent = '0'; let n = 0;
    const id = setInterval(() => {
      if (!live(R) || V.view !== 'end') { clearInterval(id); return; }
      const f = Math.min(1, (Date.now() - t0) / dur); e.textContent = Math.round(target * f).toLocaleString();
      if (n++ % 3 === 0) play('coin', 0.5);
      if (f >= 1) clearInterval(id);
    }, 50);
  }

  /* --- the fact board: the toy's grid --- */
  function boardHTML(p, op) {
    const m = prog(p), B = BOARD[op], b = boardOf(p, op), rng = []; for (let i = B.lo; i <= B.hi; i++) rng.push(i);
    const head = `<div class="mb-gc mb-corner">${SYM[op]}</div>` + rng.map(c => `<div class="mb-gc mb-ch" data-hc="${c}">${c}</div>`).join('');
    const rows = rng.map(r => `<div class="mb-gc mb-rh" data-hr="${r}">${r}</div>` + rng.map(c => {
      const f = B.cell(r, c); if (!f) return '<div class="mb-gc mb-none"></div>';
      const st = m.facts[f.k], lit = !!(st && st.lit);
      return `<button class="mb-gc mb-cell ${lit ? 'lit' : ''}" data-act="mb-cell" data-r="${r}" data-c="${c}" aria-label="${factText(f)}${lit ? ', lit' : ''}"><span class="mb-v">${f.ans}</span><i class="mb-slide"></i></button>`;
    }).join('')).join('');
    return `<div class="modal"><div class="panel mb-board op-${op}" role="dialog" aria-modal="true" aria-label="Fact board">
      <div class="mb-btabs">${['mul', 'add', 'sub'].map(o => `<button class="mb-chip ${o === op ? 'on' : ''}" data-act="mb-btab" data-op="${o}" aria-pressed="${o === op}">${SYM[o]}</button>`).join('')}</div>
      <div class="mb-bprog"><span class="mb-pbar"><i style="--f:${(b.lit / b.total).toFixed(3)}"></i></span><b>${b.lit} of ${b.total} lit</b>${b.other ? `<small>+ ${b.other} bigger facts</small>` : ''}</div>
      <p class="mb-bnote">${op === 'sub' ? 'Start at a row number, take away a column number. ' : ''}Tap a square to see the answer. A square lights up when you answer it fast on two different days.</p>
      <div class="mb-grid" style="--n:${rng.length + 1}">${head}${rows}</div>
      <button class="btn round close" data-act="close-modal" aria-label="Close">${UIX().x || ''}</button></div></div>`;
  }
  function openBoard(op) { const p = S.current(); if (!p) return; V.board = op; $ov.innerHTML = boardHTML(p, op); }
  function tapCell(t) {
    const open = !t.classList.contains('open');
    document.querySelectorAll('.mb-cell.open').forEach(e => e.classList.remove('open'));
    document.querySelectorAll('.mb-gc.hl').forEach(e => e.classList.remove('hl'));
    if (!open) return;
    t.classList.add('open');
    document.querySelectorAll(`[data-hr="${t.dataset.r}"],[data-hc="${t.dataset.c}"]`).forEach(e => e.classList.add('hl'));
    play('coin', 0.4);
  }

  /* ---------------- grown-up area ---------------- */
  function trouble(m, n) {
    return Object.entries(m.facts).map(([k, s]) => ({ k, s, v: 2 * (s.x || 0) + (s.sl || 0) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n || 8);
  }
  function parentCard(p) {
    const m = prog(p), rs = m.rounds.slice().reverse();
    const rows = rs.slice(0, 10).map(r => `<tr><td>${esc(r.d)}</td><td>${SYM[r.op]} ${esc(NAME[r.op])}</td><td>${esc(rangeLabel(r.op, r.rk, r.e))}</td><td>${r.sc.toLocaleString()}</td><td>${r.ok} of ${r.n}</td><td>${r.n ? secs(r.avg) : '&ndash;'}</td><td>${r.st}</td><td>${r.lv}</td></tr>`).join('');
    const tr = trouble(m).map(({ k, s }) => `<li><b>${esc(keyText(k))}</b>: ${s.x ? `missed ${s.x} time${s.x === 1 ? '' : 's'}` : ''}${s.x && s.sl ? ', ' : ''}${s.sl ? `slow (5 s or more) ${s.sl} time${s.sl === 1 ? '' : 's'}` : ''}${s.ok ? ` &middot; right ${s.ok} of ${s.n}, ${secs(s.tt / s.ok)} on average` : ''}</li>`).join('');
    const bests = Object.entries(m.best).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const [op, rk, e] = k.split(':'); return `${SYM[op]} ${esc(rangeLabel(op, rk, e === 'easy'))}: <b>${v.toLocaleString()}</b>`; }).join(' &middot; ');
    const bd = op => { const b = boardOf(p, op); return `<li>${SYM[op]} board: <b>${b.lit} of ${b.total}</b> lit${b.other ? ` (and ${b.other} bigger facts)` : ''}</li>`; };
    return `<div class="card-a" id="mb-card"><h3>Math Blast</h3>
      <p>${rs.length ? `${rs.length} round${rs.length === 1 ? '' : 's'} kept (the newest 60).` : 'No rounds yet.'}${bests ? ' Best scores: ' + bests + '.' : ''}</p>
      ${rows ? `<div class="table-wrap"><table><thead><tr><th>Day</th><th>Mode</th><th>Range</th><th>Score</th><th>Right</th><th>Average time</th><th>Best streak</th><th>Level</th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}
      <h4>Facts missed most or slow</h4>${tr ? `<ul>${tr}</ul>` : '<p class="note">None yet.</p>'}
      <h4>Fact boards</h4><ul>${['mul', 'add', 'sub'].map(bd).join('')}</ul>
      <p class="note">A 60-second drill: speed and accuracy both score. A fact lights up on its board when it is answered right in under 3 seconds on two different days. Missed and slow facts come up more often. Facts are not read aloud (reading them is part of the drill). Math Blast rounds are kept here, not in the answer history, so they do not count toward any game's mastery.</p></div>`;
  }
  function textLines(p) {
    const m = prog(p); if (!m.rounds.length) return [];
    const L = ['Math Blast', `  Rounds kept: ${m.rounds.length}. Boards lit: × ${boardOf(p, 'mul').lit}/144, + ${boardOf(p, 'add').lit}/121, − ${boardOf(p, 'sub').lit}/66.`];
    m.rounds.slice(-5).forEach(r => L.push(`  ${r.d}: ${SYM[r.op]} ${rangeLabel(r.op, r.rk, r.e)}, score ${r.sc}, ${r.ok} of ${r.n} right, ${secs(r.avg)} average, best streak ${r.st}`));
    const t = trouble(m, 5); if (t.length) L.push('  To practise: ' + t.map(x => keyText(x.k)).join(', '));
    L.push(''); return L;
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t || !/^mb-/.test(t.dataset.act)) return;
    const p = S.current(); if (!p) return; const m = prog(p), c = m.last;
    switch (t.dataset.act) {
      case 'mb-op': c.op = t.dataset.op; S.save(); drawMenu(); play('coin', 0.4); break;
      case 'mb-rng': c[c.op] = +t.dataset.n; m.last = clean(c); S.save(); drawMenu(); break;
      case 'mb-tab': { const n = +t.dataset.n, has = c.mul.includes(n); if (has && c.mul.length === 1) break; c.mul = has ? c.mul.filter(x => x !== n) : c.mul.concat(n); m.last = clean(c); S.save(); drawMenu(); break; }
      case 'mb-all': c.mul = c.mul.length === 12 ? DEF_TABLES.slice() : ALL.slice(); m.last = clean(c); S.save(); drawMenu(); break;
      case 'mb-easy': c.easy = !c.easy; S.save(); drawMenu(); break;
      case 'mb-music': m.music = !m.music; S.save(); if (!m.music) stopMusic(); else if (V.view === 'play' && V.R && !V.R.over) startMusic(); t.outerHTML = musicBtn(); break;
      case 'mb-start': $ov.innerHTML = ''; startRound(); break;
      case 'mb-menu': stopRound(); V.view = 'menu'; V.res = null; drawMenu(); break;
      case 'mb-key': onKey(t.dataset.k); break;
      case 'mb-choice': onChoice(t.dataset.v); break;
      case 'mb-board': openBoard(c.op); break;
      case 'mb-btab': openBoard(t.dataset.op); break;
      case 'mb-cell': tapCell(t); break;
    }
  }
  $app.addEventListener('click', onClick); $ov.addEventListener('click', onClick);
  document.addEventListener('keydown', e => {
    if (!app() || app().screen !== 'mb' || V.view !== 'play') return;
    if (/^\d$/.test(e.key)) onKey(e.key); else if (e.key === 'Backspace') onKey('del'); else if (e.key === 'Enter') onKey('go'); else return;
    e.preventDefault && e.preventDefault();
  });
  /* The clock stops while the app is hidden, and so does the music. */
  document.addEventListener('visibilitychange', () => {
    const R = V.R; if (!R || V.view !== 'play' || R.over) return;
    if (document.hidden) { if (!R.paused) { R.paused = Date.now(); stopMusic(); } }
    else if (R.paused) {
      const d = Date.now() - R.paused; R.end += d; R.shown += d; R.paused = 0; startMusic();
      if (!R.busy) { const host = $('#mb-invhost'); if (host) host.innerHTML = invaderHTML(R); }   // the critter picks up where it was
    }
  });

  Object.assign(MB, { NEW, line, SYM, T, MAX_PARTS, factText, invaderHTML, alienSVG, RANGES, ALL, clean, prog, pool, pick, weight, choices, multFor, speedBonus, points, starsFor, newRound, nextFact, answer, press, timeLeft, finish,
    rangeKey, bestKey, rangeLabel, fkey, keyText, cellOf, boardOf, boardHTML, parentCard, textLines, open, render, stop: stopRound, startRound, onKey, onChoice, play, startMusic, stopMusic, snd, SND });
  Object.defineProperties(MB, { view: { get: () => V.view }, fx: { get: () => V.fx }, round: { get: () => V.R }, result: { get: () => V.res } });
  LG.mb = MB;
})(window.LG = window.LG || {});

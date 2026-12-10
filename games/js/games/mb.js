/* Math Blast (game mb): an arcade drill of math facts, the first game of Ollie's Arcade. It is built on the shared arcade engine
   (js/arcade.js, LG.arcade), which owns the clock, scoring, waves, the HUD, the pad, the end screen, tickets, saving and the ghost of the
   best round; this file has the facts, the modes and the space scene. It is the worked example of LG.arcade.register (see js/arcade.js).
   - Modes: + Add (sums to 10 / 20 / 50 / 100), − Subtract (from 10 / 20 / 50 / 100), × Multiply (any of the tables 1 to 12, or All),
     ÷ Divide (the same tables: 42 ÷ 6 and 42 ÷ 7 from 6 × 7; whole answers only), ? Missing numbers (7 + ? = 10, ? − 4 = 9, 6 × ? = 42,
     numbers to 10 / 20 / 50 / 100), Doubles and halves (double 1 to 10 / 20 / 50, half of the even numbers to 20 / 40 / 100) and Mix
     (+ − × ÷ facts she has practised, weighted toward the weaker kinds and facts). "Easy" picks the answer from 4 instead of typing it.
     The last choice is kept per player (p.arcade.mb.last); each mode and range (and Easy) has its own best score.
   - A round is 60 seconds on a countdown bar. One fact at a time, very large; the answer is typed on a big number pad and goes in by
     itself as soon as it has as many digits as the right answer (GO sends it sooner). A wrong answer flashes, shows the right fact for
     about a second, then the next fact comes.
   - Scoring (the engine): base points (100, +20 a wave) plus a speed bonus (up to 100, shrinking to 0 over 5 seconds), times the streak
     multiplier: x2 at 5 right in a row, x3 at 10, x4 at 15. A wrong answer resets the streak. Every 10 right is a new wave: +5 seconds.
   - The end: score, best score, facts right, average time, best streak; "New high score!" fireworks; stars (1 per 1,500 points, starting
     at 1 for any right answer, at most 10), a sticker for a new best, tickets (Math Blast counts as its own game: 'ab:mb').
   - Fact boards (the plastic times-table toy): × is 1-12 by 1-12, ÷ is "divide by 1-12, answer 1-12" (a square shows the number divided),
     + is 0-10 by 0-10, − is "start at 0-10, take away 0-10". A fact lights up when it was answered right in under 3 seconds on two
     different days. Tapping a cell slides it open to show the answer.
   - Adaptive (the engine): missed or slow facts are weighted up when the next fact is picked (within the chosen range), and a missed
     fact comes back three facts later. Never the same fact twice in a row (nor 7 × 8 straight after 8 × 7).
   - The scene (presentation only: no rule above depends on it): a night sky with drifting stars; Ollie flies a little rocket at the
     bottom; each fact rides down on a round, friendly space critter holding a sign, taking T.bonusMs (the speed-bonus window) to get
     low, then it hovers until answered. Right: the rocket fires (thicker and coloured by multiplier) and the critter pops in a burst
     (at most 40 particles). Wrong: the critter flickers grey, fizzles into a puff ("pfft") while its sign shows the right fact. A wave
     brings a new critter shape and colours. At the end the critters fly away. Reduce motion: no shaking, no star drift, no particles.
   - Motion that tells the child something (D42): the rocket glides under each critter, kicks back when it fires; the critter flinches
     at every typed digit and sweats while an answer is being typed (the same for any digit: no hint); typed digits fly into the sign;
     coins fly from a hit to the Score box, which rolls up as they land; a bonus chip shows the real speed bonus counting down; the rocket
     powers up with the streak and sputters when it is lost; the queue hops forward; a wave's last critters march off; Ollie cheers,
     shakes his head, looks around and spins at a new wave. None of it holds up input; with reduce motion nothing travels or flies.
   - Ollie says only the mode name and "Ready, set, go!" (instructions: quiet when the child reads the questions) and a cheer at the end.
     Facts are never read aloud: reading them is the drill.
   Saved on the player: p.arcade.mb = { last, music, best: { 'mul:2-5-10': 3400, ... }, rounds: [newest 60], facts: { 'mul:7:8': stats },
   ghost: { bestKey: timeline } } (the older p.mb is moved there by js/store.js). */
(function (LG) {
  const { art, store: S } = LG, AB = LG.arcade;
  const $ov = document.getElementById('overlay');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const $ = s => document.querySelector(s);

  const OPS = ['add', 'sub', 'mul', 'div', 'miss', 'dbl', 'mix'];
  const SYM = { add: '+', sub: '−', mul: '×', div: '÷', miss: '?', dbl: '2×', mix: '+−×÷' };
  const NAME = { add: 'Add', sub: 'Subtract', mul: 'Multiply', div: 'Divide', miss: 'Missing', dbl: 'Doubles', mix: 'Mix' };
  const RANGES = [10, 20, 50, 100], DBL = [10, 20, 50], ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], DEF_TABLES = [2, 5, 10];
  const T = AB.T;
  /* New spoken lines (keys new_mb_<name>, listed in tools/new-clips/mb.json by tools/map-clips.js). Instructions: the mode name, "Ready, set, go!". */
  const NEW = { title: 'Math Blast', add: 'Adding!', sub: 'Subtracting!', mul: 'Multiplying!', ready: 'Ready, set, go!', best: 'A new high score!',
    div: 'Division!', miss: 'Missing numbers!', dbl: 'Doubles and halves!', mix: 'Mix it up!' };
  const line = k => ({ k: 'new_mb_' + k, t: NEW[k] });
  const MB = {};

  /* ---------------- choices ---------------- */
  const tables = v => { const t = Array.from(new Set((Array.isArray(v) ? v : []).map(Number).filter(n => ALL.includes(n)))).sort((a, b) => a - b); return t.length ? t : DEF_TABLES.slice(); };
  function clean(c) {
    c = Object.assign({ op: 'add', add: 10, sub: 10, mul: DEF_TABLES.slice(), div: DEF_TABLES.slice(), miss: 10, dbl: 10, easy: false }, c || {});
    if (!OPS.includes(c.op)) c.op = 'add';
    ['add', 'sub', 'miss'].forEach(k => { c[k] = RANGES.includes(+c[k]) ? +c[k] : 10; });
    c.dbl = DBL.includes(+c.dbl) ? +c.dbl : 10;
    c.mul = tables(c.mul); c.div = tables(c.div);
    c.easy = !!c.easy; return c;
  }
  const prog = p => AB.rec(p, 'mb');
  const rangeKey = c => (c.op === 'mul' || c.op === 'div' ? (c[c.op].length === 12 ? 'all' : c[c.op].join('-')) : c.op === 'mix' ? 'all' : String(c[c.op]));
  const bestKey = c => c.op + ':' + rangeKey(c) + (c.easy ? ':easy' : '');
  function rangeLabel(op, rk, easy) {
    const tb = () => (rk === 'all' ? 'all tables' : (String(rk).includes('-') ? 'tables ' : 'table ') + String(rk).split('-').join(', '));
    const r = op === 'add' ? 'sums to ' + rk : op === 'sub' ? 'from ' + rk : op === 'mul' || op === 'div' ? tb() : op === 'miss' ? 'missing numbers to ' + rk
      : op === 'dbl' ? `doubles to ${rk}, halves to ${2 * rk}` : 'mixed facts';
    return r + (easy ? ' (easy)' : '');
  }

  /* ---------------- facts ---------------- */
  /* key: 'add:3:4', 'sub:9:4', 'mul:6:7', 'div:42:6' (42 ÷ 6), 'miss:add:7:3:1' (7 + ? = 10: the second number is missing), 'dbl:d:7' (double 7), 'dbl:h:14' (half of 14) */
  const fkey = (op, a, b) => op + ':' + a + ':' + b;
  const calc = (op, a, b) => (op === 'add' ? a + b : op === 'sub' ? a - b : op === 'mul' ? a * b : a / b);
  const mkFact = (op, a, b) => ({ k: fkey(op, a, b), op, a, b, ans: calc(op, a, b) });
  /* a missing number: of = + − ×; pos 0: the first number is missing, 1: the second; c is the result shown */
  const mkMiss = (of, a, b, pos) => ({ k: `miss:${of}:${a}:${b}:${pos}`, op: 'miss', of, a, b, pos, c: calc(of, a, b), ans: pos ? b : a });
  const mkDbl = (kind, n) => ({ k: `dbl:${kind}:${n}`, op: 'dbl', kind, n, ans: kind === 'd' ? 2 * n : n / 2 });
  function fromKey(k) {
    const x = String(k).split(':');
    if (x[0] === 'miss') return mkMiss(x[1], +x[2], +x[3], +x[4]);
    if (x[0] === 'dbl') return mkDbl(x[1], +x[2]);
    return mkFact(x[0], +x[1], +x[2]);
  }
  /* the words around the answer box: [before, after] */
  function sides(f) {
    if (f.op === 'miss') return f.pos ? [`${f.a} ${SYM[f.of]}`, `= ${f.c}`] : ['', `${SYM[f.of]} ${f.b} = ${f.c}`];
    if (f.op === 'dbl') return [f.kind === 'd' ? `Double ${f.n} =` : `Half of ${f.n} =`, ''];
    return [`${f.a} ${SYM[f.op]} ${f.b} =`, ''];
  }
  /* the fact as words, its answer left out: '6 × 7', '7 + ? = 10', 'Double 7' */
  const factText = f => (f.op === 'miss' ? [sides(f)[0], '?', sides(f)[1]].filter(Boolean).join(' ') : f.op === 'dbl' ? sides(f)[0].replace(/ =$/, '') : `${f.a} ${SYM[f.op]} ${f.b}`);
  const keyText = k => { const f = fromKey(k), [a, b] = sides(f); return [a, f.ans, b].filter(x => x !== '').join(' '); };
  const memo = {};
  const addPool = (N) => { const out = [], lo = N >= 50 ? 1 : 0; for (let a = lo; a <= N; a++) for (let b = lo; a + b <= N; b++) out.push(mkFact('add', a, b)); return out; };
  const subPool = (N) => { const out = [], lo = N >= 50 ? 1 : 0; for (let a = lo; a <= N; a++) for (let b = lo; b <= a - lo; b++) out.push(mkFact('sub', a, b)); return out; };
  function mulPool(ts) {
    const seen = new Set(), out = [];
    ts.forEach(t => { for (let k = 1; k <= 12; k++) [[t, k], [k, t]].forEach(([a, b]) => { const f = mkFact('mul', a, b); if (!seen.has(f.k)) { seen.add(f.k); out.push(f); } }); });
    return out;
  }
  /* ÷: every fact of the chosen tables turned round: t × k = n gives n ÷ t = k and n ÷ k = t (whole answers only, never ÷ 0) */
  function divPool(ts) {
    const seen = new Set(), out = [];
    ts.forEach(t => { for (let k = 1; k <= 12; k++) [[t * k, t], [t * k, k]].forEach(([a, b]) => { const f = mkFact('div', a, b); if (!seen.has(f.k)) { seen.add(f.k); out.push(f); } }); });
    return out;
  }
  /* missing numbers to N: the + and − facts of that range with either number missing (none with 0), and the × facts with a product up to N */
  function missPool(N) {
    const out = [];
    addPool(N).forEach(f => { if (f.a && f.b) [0, 1].forEach(pos => out.push(mkMiss('add', f.a, f.b, pos))); });
    subPool(N).forEach(f => { if (f.b && f.ans) [0, 1].forEach(pos => out.push(mkMiss('sub', f.a, f.b, pos))); });
    for (let a = 1; a <= 12; a++) for (let b = 1; b <= 12 && a * b <= N; b++) [0, 1].forEach(pos => out.push(mkMiss('mul', a, b, pos)));
    return out;
  }
  /* doubles and halves: double 1 to N, half of the even numbers 2 to 2N */
  function dblPool(N) { const out = []; for (let n = 1; n <= N; n++) { out.push(mkDbl('d', n)); out.push(mkDbl('h', 2 * n)); } return out; }
  /* the facts she has practised (Mix): every + − × ÷ fact answered at least once */
  const practised = facts => Object.keys(facts || {}).filter(k => /^(add|sub|mul|div):\d+:\d+$/.test(k) && facts[k] && facts[k].n > 0).map(fromKey);
  /* Every fact of a mode and range. Sums to N: a + b <= N. From N: a <= N and the answer is never below 0. From 50 up, facts with 0 are left
     out (too easy among thousands). Multiply: every fact with one of the chosen tables as a factor, 1 to 12, both ways round.
     Mix (facts: her saved fact stats): what she has practised; nothing yet: + and − of her chosen ranges. */
  function pool(cfg, facts) {
    const c = clean(cfg);
    if (c.op === 'mix') { const pr = practised(facts); return pr.length >= 6 ? pr : addPool(c.add).concat(subPool(c.sub)); }
    const rk = c.op + ':' + rangeKey(c); if (memo[rk]) return memo[rk];
    const out = c.op === 'add' ? addPool(c.add) : c.op === 'sub' ? subPool(c.sub) : c.op === 'mul' ? mulPool(c.mul) : c.op === 'div' ? divPool(c.div) : c.op === 'miss' ? missPool(c.miss) : dblPool(c.dbl);
    return (memo[rk] = out);
  }
  /* the groups a round picks from first, so a small kind is not drowned by a big one: missing numbers + − × alike, doubles and halves
     alike; Mix: each kind weighted by how weak it is (more misses and slow answers: more often). One group for the plain modes. */
  const kindOf = f => (f.op === 'miss' ? f.of : f.op === 'dbl' ? f.kind : f.op);
  function kindWeight(facts, list) {
    let n = 0, x = 0, sl = 0; list.forEach(f => { const st = facts && facts[f.k]; if (st) { n += st.n || 0; x += st.x || 0; sl += st.sl || 0; } });
    return n ? 1 + 6 * (x / n) + 3 * (sl / n) : 1;
  }
  function groupsOf(c, list, facts) {
    if (!['miss', 'dbl', 'mix'].includes(c.op)) return null;
    const by = {}; list.forEach(f => { (by[kindOf(f)] = by[kindOf(f)] || []).push(f); });
    return Object.keys(by).map(k => ({ k, list: by[k], w: c.op === 'mix' ? kindWeight(facts, by[k]) : 1 }));
  }
  const weight = AB.weight;
  const twin = f => (f && f.op === 'mul' ? fkey('mul', f.b, f.a) : null);
  const pick = (list, facts, last, r = Math.random) => AB.pick(list, facts, last, r, twin);
  /* a round's next fact: first the group (by its weight), then the fact (by its own weight) */
  function makeItem(ctx) {
    const R = ctx.R;
    if (!R.groups || R.groups.length < 2) return ctx.pick(R.list);
    let tot = 0; R.groups.forEach(g => { tot += g.w; });
    let x = R.r() * tot, g = R.groups[R.groups.length - 1];
    for (const y of R.groups) { x -= y.w; if (x < 0) { g = y; break; } }
    return ctx.pick(g.list.length > 1 || !R.f || g.list[0].k !== R.f.k ? g.list : R.list);
  }
  /* Easy mode: the answer and three near misses, never below 0, all different. */
  function choices(f, r = Math.random) {
    const a = f.ans, set = new Set([a]);
    const near = f.op === 'mul' ? [(f.a + 1) * f.b, (f.a - 1) * f.b, f.a * (f.b + 1), f.a * (f.b - 1), a + 1, a - 1, a + 2, a + 10] : [a + 1, a - 1, a + 2, a - 2, a + 10, a - 10, a + 3];
    for (const n of shuffle(near, r)) { if (set.size >= 4) break; if (n >= 0 && !set.has(n)) set.add(n); }
    for (let d = 1; set.size < 4; d++) { if (!set.has(a + d)) set.add(a + d); }
    return shuffle(Array.from(set), r);
  }

  /* ---------------- one round (the engine's, with the Math Blast setup) ---------------- */
  function begin(R) { R.list = pool(R.cfg, R.facts); R.groups = groupsOf(R.cfg, R.list, R.facts); }
  const newRound = (cfg, p, now, r) => AB.newRound('mb', cfg, p, now, r);
  const nextFact = (R, now) => AB.nextItem(R, now);

  /* ---------------- fact boards ---------------- */
  const BOARD = {
    mul: { lo: 1, hi: 12, cell: (r, c) => mkFact('mul', r, c), at: f => [f.a, f.b] },
    div: { lo: 1, hi: 12, cell: (r, c) => mkFact('div', r * c, r), at: f => [f.b, f.ans], show: f => f.a },   // row: divide by; column: the answer
    add: { lo: 0, hi: 10, cell: (r, c) => mkFact('add', r, c), at: f => [f.a, f.b] },
    sub: { lo: 0, hi: 10, cell: (r, c) => (c <= r ? mkFact('sub', r, c) : null), at: f => [f.a, f.b] },   // row: start at; column: take away
  };
  const BOARDS = ['mul', 'div', 'add', 'sub'];
  function cellOf(k) {   // where a fact sits on its board, or null
    const op = String(k).split(':')[0], B = BOARD[op]; if (!B || !/^\w+:\d+:\d+$/.test(k)) return null;
    const [x, y] = B.at(fromKey(k));
    return x >= B.lo && x <= B.hi && y >= B.lo && y <= B.hi && Number.isInteger(y) && B.cell(x, y) && B.cell(x, y).k === k ? [x, y] : null;
  }
  function boardOf(p, op) {
    const m = prog(p), B = BOARD[op]; let total = 0, lit = 0;
    for (let r = B.lo; r <= B.hi; r++) for (let c = B.lo; c <= B.hi; c++) { const f = B.cell(r, c); if (!f) continue; total++; const st = m.facts[f.k]; if (st && st.lit) lit++; }
    const other = Object.keys(m.facts).filter(k => k.startsWith(op + ':') && m.facts[k].lit && !cellOf(k)).length;
    return { total, lit, other };
  }

  /* ---------------- the scene: night sky, Ollie's rocket, the fact critters ---------------- */
  const MAX_PARTS = 40, SPARK = ['#ffd93d', '#ff4fa3', '#4dd4ff', '#9be15d', '#ff9f43', '#b79bff'];
  const V = { mood: 'happy', aim: 0, power: 1, bonus: null };   // the scene's own state (the round's is the engine's)
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));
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
    const sweat = cur ? '<path class="al-sweat ns" d="M134 22q7 10 0 14q-7-4 0-14z" fill="#8fe3ff"/>' : '';
    return art.mk(`<g class="al-ant">${ant}</g><path class="al-b" d="${DOME}"/><ellipse class="ns" cx="50" cy="28" rx="11" ry="5" fill="#fff" opacity=".55" transform="rotate(-30 50 28)"/>
 <g class="al-eyes">${eyes}</g><ellipse class="ns" cx="40" cy="58" rx="7" ry="4" fill="#ff7fa0" opacity=".75"/><ellipse class="ns" cx="120" cy="58" rx="7" ry="4" fill="#ff7fa0" opacity=".75"/>
      <path d="M72 58q8 7 16 0" fill="none"/>${stat}${sweat}`, '0 0 160 84', 'art mb-al');
  }
  /* Ollie's rocket: a glass dome with Ollie in it, on a round hull with fins; the little cannon on top fires the laser. */
  /* look: the rocket's paint and decoration bought in the Prize Corner (js/tickets.js LG.tix.look); left out, the current player's */
  function shipSVG(mood, look) {
    const L = look || (LG.tix ? LG.tix.look() : null) || { hull: '#4d96ff', fin: '#ff7a1a', nose: '#ffd93d', deco: null }, deco = L.deco && LG.tix ? LG.tix.decoSVG(L.deco) : '';
    const pilot = art.mascot(mood).replace(/<svg class="art mascot"/, '<svg class="mb-pilot" x="50" y="24" width="60" height="61"');
    return art.mk(`<g class="mb-thrustw"><g class="mb-thrust"><path class="ns" d="M62 104Q80 142 98 104z" fill="#ff9f43"/><path class="ns" d="M70 104Q80 128 90 104z" fill="#ffd93d"/></g></g>
      ${L.deco === 'd_flag' ? `<rect x="73" y="13" width="14" height="12" rx="4" fill="${L.nose}"/>` : `<rect x="73" y="5" width="14" height="20" rx="5" fill="${L.nose}"/>`}
      <g class="mb-cann2"><rect x="31" y="62" width="11" height="20" rx="4" fill="#ffd93d"/><rect x="118" y="62" width="11" height="20" rx="4" fill="#ffd93d"/></g>
      <circle class="ns" cx="80" cy="56" r="36" fill="#c9ecff"/>${pilot}<circle cx="80" cy="56" r="36" fill="none"/>
      <path class="ns" d="M57 40q8-14 24-17" fill="none" stroke="#fff" stroke-width="5" opacity=".75"/>
      <path d="M24 90L5 110q-2 8 7 7l24-12z" fill="${L.fin}"/><path d="M136 90l19 20q2 8-7 7l-24-12z" fill="${L.fin}"/>
      <path class="mb-hull" d="M16 92q0-19 64-20q64 1 64 20q0 18-64 18q-64 0-64-18z" fill="${L.hull}"/>
      ${L.deco === 'd_stars' ? '' : '<circle cx="48" cy="93" r="5" fill="#ffd93d"/><circle cx="80" cy="97" r="5" fill="#ffd93d"/><circle cx="112" cy="93" r="5" fill="#ffd93d"/>'}${deco}
      <g class="mb-stripes ns" fill="none" stroke="#7df9ff" stroke-width="4"><path d="M12 108l16-14"/><path d="M148 108l-16-14"/><path d="M30 96q50 10 100 0"/></g>`, '0 0 160 130', 'art mb-shipart');
  }
  /* How wide the sign is in em (so a long fact is made a little smaller rather than spill over a narrow phone). */
  function signW(f) {
    const s = sides(f).join(' '), n = re => (s.match(re) || []).length;
    return (n(/\d/g) * 0.6 + n(/[+−×÷=]/g) * 0.62 + n(/[A-Za-z]/g) * 0.52 + n(/ /g) * 0.27 + Math.max(1.6, String(f.ans).length * 0.6 + 0.36) + 0.85).toFixed(2);
  }
  /* the fact on the sign: the answer box where the missing number is */
  function signHTML(f, ans, cls) {
    const [a, b] = sides(f);
    return `${a ? `<span class="mb-q">${esc(a)}</span> ` : ''}<span class="mb-ans ${cls || ''}"${cls ? '' : ' id="mb-ans"'}>${ans}</span>${b ? ` <span class="mb-q">${esc(b)}</span>` : ''}`;
  }
  const factHTML = R => (R.f ? signHTML(R.f, R.typed ? esc(R.typed) : '?', '').replace('class="mb-ans "', `class="mb-ans ${R.typed ? 'typed' : ''}"`) : '');
  /* The critter with the fact (one per fact) and two small faded ones waiting at the top. Its drop is a CSS animation started
     (negative delay) at the time the fact has already been showing, so a redraw or coming back to the app keeps it in step with the clock. */
  /* move: the fact before was just done, so the queue hops forward and this critter swoops in from the front of the queue.
     wasWave: a wave just ended, so that wave's waiting critters march off in formation and the new wave's queue drops in. */
  function invaderHTML(R, move, wasWave) {
    const f = R.f; if (!f) return '';
    const v = shapeOf(R), el = Math.max(0, (R.paused || Date.now()) - R.shown), bonus = AB.speedBonus(el); V.bonus = bonus;
    const enter = !move ? '' : wasWave ? 'drop' : 'in';
    const march = wasWave && !reduced() ? `<div class="mb-march" aria-hidden="true">${[0, 1, 2, 3].map(k => `<i class="al-c${(k + (wasWave - 1) * 2) % 6}">${alienSVG((wasWave - 1) % 3, false)}</i>`).join('')}</div>` : '';
    const wait = [1, 2].map(k => `<div class="mb-qinv q${k} ${enter} al-c${colorOf(R, R.total + k)}" aria-hidden="true">${alienSVG(v, false)}</div>`).join('');
    return `${march}${wait}<div class="mb-inv v${v} al-c${colorOf(R, R.total)}" id="mb-inv" style="--dl:-${el}ms;--dur:${T.bonusMs}ms;--bk:${(3 + Math.random() * 2.5).toFixed(2)}s"><div class="mb-swoop ${move ? 'in' : ''}"><div class="mb-bob">
      <div class="mb-alien" id="mb-alien" aria-hidden="true">${alienSVG(v, true)}<span class="mb-puff"><i></i><i></i><i></i><em>pfft</em></span><span class="mb-bonus ${bonus ? '' : 'zero'}" id="mb-bonus">+${bonus}</span></div>
      <div class="mb-sign"><div class="mb-fact" id="mb-fact">${factHTML(R)}</div></div></div></div></div>`;
  }
  /* Where the next critter comes in, across the safe width (-1 left .. 1 right; CSS turns it into pixels so the sign never clips).
     The rocket uses the same value, so it glides under the critter. Presentation only: Math.random, never the round's own random. */
  function aim(R) {
    let x = Math.round((Math.random() * 1.7 - 0.85) * 100) / 100;
    if (Math.abs(x - V.aim) < 0.35) x = V.aim > 0 ? -0.6 : 0.6;
    V.aim = x;
    const fd = $('#mb-field'); if (fd && fd.style && fd.style.setProperty) { fd.style.setProperty('--x', String(x)); if (R.f) fd.style.setProperty('--w', signW(R.f)); }
  }
  const TW = [[8, 14], [22, 62], [37, 30], [55, 8], [68, 48], [83, 22], [92, 70], [14, 84]];
  const skyHTML = () => `<div class="mb-sky" aria-hidden="true"><i class="mb-stars s1"></i><i class="mb-stars s2"></i><i class="mb-stars s3"></i><i class="mb-planet"></i>${TW.map(([x, y], i) => `<b class="mb-tw" style="left:${x}%;top:${y}%;--d:${(i * 0.37).toFixed(2)}s"></b>`).join('')}</div>`;
  /* Coins from the pop to the Score box (section coordinates). */
  function coinsHTML(x, y, tx, ty, n) {
    return Array.from({ length: n }, (_, k) => `<b class="mb-coin" style="left:${Math.round(x)}px;top:${Math.round(y)}px;--dx:${Math.round(tx - x)}px;--dy:${Math.round(ty - y)}px;--j:${(k % 2 ? 1 : -1) * (3 + k * 2)}vmin;--d:${(k * 0.07).toFixed(2)}s"></b>`).join('');
  }
  /* The burst where a critter was hit: a ring and up to MAX_PARTS sparks and stars (none with reduce motion: a soft glow fades instead). */
  function popHTML(x, y, n, mult) {
    let h = `<div class="mb-pop" style="left:${Math.round(x)}px;top:${Math.round(y)}px"><i class="mb-ring"></i><i class="mb-glow"></i>`;
    for (let k = 0; k < n; k++) { const st = k % 4 === 3; h += `<b class="${st ? 'st' : ''}" style="--a:${Math.round(k * 360 / n + (k % 2) * 9)}deg;--r:${(st ? 15 : 9) + (k * 7) % 9}vmin;--c:${SPARK[(k + mult) % 6]}"></b>`; }
    return h + '</div>';
  }
  /* The streak powers the rocket up (classes pw1..pw4); losing it sputters back down. */
  function setPower(ctx, m) {
    const s = $('#mb-ship'); if (!s || !s.classList) { V.power = m; return; }
    ['pw1', 'pw2', 'pw3', 'pw4'].forEach(c => s.classList.remove(c)); s.classList.add('pw' + m);
    if (m < V.power && V.power > 1) ctx.bump('#mb-ship', 'sputter');
    V.power = m;
  }
  function setMood(m) { if (V.mood === m) return; V.mood = m; const s = $('#mb-ship'); if (s) s.innerHTML = shipSVG(m); }
  /* A right answer: the rocket fires up to the critter, which pops in a burst. One read of positions per answer (no layout thrash). */
  function shoot(ctx, res) {
    const rm = reduced(), coins = rm ? 0 : Math.min(6, 2 + res.mult), n = rm ? 0 : Math.min(MAX_PARTS - coins, 22 + 6 * (res.mult - 1));
    ctx.fx = { inv: 'hit', parts: n, coins, shake: false, laser: res.mult, aim: V.aim };
    const sg = $('#ab-stage'), inv = $('#mb-inv'), lz = $('#mb-laser'), fx = $('#mb-fx'), ship = $('#mb-ship'), sec = $('#ab-sec'), sco = $('.ab-score'), co = $('#mb-coins');
    if (inv && inv.classList) inv.classList.add('hit');
    setMood('cheer'); ctx.bump('#mb-ship', 'fire'); ctx.bump('#mb-ship', 'yay');
    if (!sg || !inv || !sg.getBoundingClientRect || !inv.getBoundingClientRect) { if (fx) fx.innerHTML = ''; ctx.fx.coins = 0; return null; }
    const s = sg.getBoundingClientRect(), i = inv.getBoundingClientRect(), sh = ship && ship.getBoundingClientRect ? ship.getBoundingClientRect() : { top: s.top + s.height, height: 0 };
    const top = i.top - s.top, bottom = top + i.height, gun = sh.top - s.top + sh.height * 0.04, cx = i.left + i.width / 2 - s.left, cy = top + i.height * 0.25;
    if (lz && lz.style) { lz.className = 'mb-laser x' + res.mult; lz.style.left = Math.round(cx) + 'px'; lz.style.top = Math.round(bottom - i.height * 0.15) + 'px'; lz.style.height = Math.max(0, Math.round(gun - bottom + i.height * 0.15)) + 'px'; ctx.bump('#mb-laser', 'on'); }
    if (fx) fx.innerHTML = popHTML(cx, cy, n, res.mult);
    if (co) co.innerHTML = '';
    if (coins && co && sec && sco && sec.getBoundingClientRect && sco.getBoundingClientRect) {
      const q = sec.getBoundingClientRect(), c = sco.getBoundingClientRect();
      co.innerHTML = coinsHTML(s.left - q.left + cx, s.top - q.top + cy, c.left + c.width / 2 - q.left, c.top + c.height / 2 - q.top, coins);
    } else ctx.fx.coins = 0;
    return top;
  }
  /* A wrong answer: the critter flickers, goes grey and static-y and fizzles into a puff; its sign keeps showing the right fact. */
  function fizzle(ctx) {
    ctx.fx = { inv: 'fizzle', parts: 0, coins: 0, shake: false, laser: 0, aim: V.aim };
    const inv = $('#mb-inv'); if (inv && inv.classList) { inv.classList.remove('typing'); inv.classList.add('fizzle'); }
    const fx = $('#mb-fx'); if (fx) fx.innerHTML = '';
    setMood('think'); ctx.bump('#mb-ship', 'nope');
  }
  const scene = {
    stageCls: 'mb-scene', float: true, away: 650,
    back: () => skyHTML(),
    render(ctx, o) {
      const R = ctx.R, cd = o.cd, mult = AB.multFor(R.streak);
      V.mood = 'happy'; V.power = mult; if (cd) V.aim = 0;
      return `<i class="mb-ground" aria-hidden="true"></i>
        <div class="mb-field" id="mb-field" style="--x:${V.aim};--w:${R.f && !cd ? signW(R.f) : 7}">
        <div class="mb-invhost" id="mb-invhost" aria-live="polite">${cd ? '' : invaderHTML(R)}</div>
        <div class="mb-laser" id="mb-laser" aria-hidden="true"></div><div class="mb-ship pw${mult}" id="mb-ship" aria-hidden="true">${shipSVG('happy')}</div>
        <div class="mb-fx" id="mb-fx" aria-hidden="true"></div><div class="ab-float" id="ab-float"></div></div>`;
    },
    overlay: () => '<div class="mb-coins" id="mb-coins" aria-hidden="true"></div>',
    onStart: ctx => aim(ctx.R),
    /* the critter flinches (eyes wide) at every digit and sweats while an answer is being typed: the same for any digit, so it gives nothing away */
    onTyped(ctx, o) {
      const R = ctx.R, a = $('#mb-ans'); if (a) { a.textContent = R.typed || '?'; a.classList && a.classList.toggle('typed', !!R.typed); }
      if (o.digit) ctx.bump('#mb-alien', 'flinch');
      const inv = $('#mb-inv'); if (inv && inv.classList) inv.classList.toggle('typing', !!R.typed);
    },
    onRight(ctx, res) {
      const fe = $('#mb-fact'); if (fe) { fe.innerHTML = signHTML(res.f, res.f.ans, 'ok'); ctx.bump('#mb-fact', 'good'); }
      const y = shoot(ctx, res);
      return { hold: ctx.fx.coins ? 620 : 0, floatY: y };
    },
    onWrong(ctx, res) {
      const fe = $('#mb-fact'); if (fe) { fe.innerHTML = signHTML(res.f, res.f.ans, 'fix'); ctx.bump('#mb-fact', 'miss'); }
      fizzle(ctx);
    },
    onWave: ctx => ctx.bump('#mb-ship', 'spin'),
    onMult: (ctx, m) => setPower(ctx, m),
    onItem(ctx, o) {   // the queue hops, the next critter swoops in
      const R = ctx.R, host = $('#mb-invhost'); if (host) host.innerHTML = invaderHTML(R, o.move, o.wasWave);
      aim(R);
      const sh = $('#mb-ship'); if (sh && sh.classList) sh.classList.remove('yay', 'nope', 'spin', 'fire');
      setMood('happy');
    },
    /* the bonus chip: the real speed bonus this answer would get now */
    tick(ctx, now) {
      const b = AB.speedBonus(now - ctx.R.shown);
      if (b !== V.bonus) { V.bonus = b; const c = $('#mb-bonus'); if (c) { c.textContent = '+' + b; if (!b && c.classList) c.classList.add('zero'); } }
    },
    onResume(ctx) { const host = $('#mb-invhost'); if (host) host.innerHTML = invaderHTML(ctx.R); },   // the critter picks up where it was
    endIcons: R => `<span class="mb-zap" aria-hidden="true">${Array.from({ length: Math.min(3, R.right) }, (_, i) => `<i class="al-c${(i * 2 + 1) % 6}" style="--i:${i}">${alienSVG(i, false)}</i>`).join('')}</span>`,
  };

  /* ---------------- the selector's range and the fact board ---------------- */
  const GRID = `<svg viewBox="0 0 48 48" class="ui"><g fill="#fff" stroke-width="0"><rect x="6" y="6" width="10" height="10" rx="2"/><rect x="19" y="6" width="10" height="10" rx="2"/><rect x="32" y="6" width="10" height="10" rx="2"/><rect x="6" y="19" width="10" height="10" rx="2"/><rect x="32" y="19" width="10" height="10" rx="2"/><rect x="6" y="32" width="10" height="10" rx="2"/><rect x="19" y="32" width="10" height="10" rx="2"/><rect x="32" y="32" width="10" height="10" rx="2"/></g><rect x="19" y="19" width="10" height="10" rx="2" fill="#ffd93d" stroke-width="0"/></svg>`;
  const UIX = () => (LG.kit && LG.kit.api && LG.kit.api.UI) || {};
  function rangeHTML(c) {
    const chip = (act, n, on, lab) => `<button class="ab-chip ${on ? 'on' : ''}" data-act="${act}" data-n="${n}" aria-pressed="${on}">${lab || n}</button>`;
    if (c.op === 'mul' || c.op === 'div') {
      const t = c[c.op], all = t.length === 12;
      return `<div class="ab-rlab">Tables</div><div class="ab-chips mb-tables">${ALL.map(n => chip('mb-tab', n, t.includes(n))).join('')}<button class="ab-chip mb-all ${all ? 'on' : ''}" data-act="mb-all" aria-pressed="${all}">All</button></div>`;
    }
    if (c.op === 'mix') return `<div class="ab-rlab">+ − × ÷ facts you have practised, more of the tricky ones</div>`;
    if (c.op === 'dbl') return `<div class="ab-rlab">Double up to</div><div class="ab-chips">${DBL.map(n => chip('mb-rng', n, c.dbl === n)).join('')}</div>`;
    return `<div class="ab-rlab">${c.op === 'add' ? 'Sums to' : c.op === 'sub' ? 'From' : 'Numbers to'}</div><div class="ab-chips">${RANGES.map(n => chip('mb-rng', n, c[c.op] === n)).join('')}</div>`;
  }
  function boardHTML(p, op) {
    const m = prog(p), B = BOARD[op], b = boardOf(p, op), rng = []; for (let i = B.lo; i <= B.hi; i++) rng.push(i);
    const head = `<div class="mb-gc mb-corner">${SYM[op]}</div>` + rng.map(c => `<div class="mb-gc mb-ch" data-hc="${c}">${c}</div>`).join('');
    const rows = rng.map(r => `<div class="mb-gc mb-rh" data-hr="${r}">${r}</div>` + rng.map(c => {
      const f = B.cell(r, c); if (!f) return '<div class="mb-gc mb-none"></div>';
      const st = m.facts[f.k], lit = !!(st && st.lit);
      return `<button class="mb-gc mb-cell ${lit ? 'lit' : ''}" data-act="mb-cell" data-r="${r}" data-c="${c}" aria-label="${factText(f)}${lit ? ', lit' : ''}"><span class="mb-v">${B.show ? B.show(f) : f.ans}</span><i class="mb-slide"></i></button>`;
    }).join('')).join('');
    return `<div class="modal"><div class="panel mb-board op-${op}" role="dialog" aria-modal="true" aria-label="Fact board">
      <div class="mb-btabs">${BOARDS.map(o => `<button class="ab-chip ${o === op ? 'on' : ''}" data-act="mb-btab" data-op="${o}" aria-pressed="${o === op}">${SYM[o]}</button>`).join('')}</div>
      <div class="mb-bprog"><span class="mb-pbar"><i style="--f:${(b.lit / b.total).toFixed(3)}"></i></span><b>${b.lit} of ${b.total} lit</b>${b.other ? `<small>+ ${b.other} bigger facts</small>` : ''}</div>
      <p class="mb-bnote">${op === 'sub' ? 'Start at a row number, take away a column number. ' : op === 'div' ? 'Divide by the row number to get the column number: the square hides the number to divide. ' : ''}Tap a square to see the answer. A square lights up when you answer it fast on two different days.</p>
      <div class="mb-grid" style="--n:${rng.length + 1}">${head}${rows}</div>
      <button class="btn round close" data-act="close-modal" aria-label="Close">${UIX().x || ''}</button></div></div>`;
  }
  function openBoard(op) { const p = S.current(); if (!p) return; $ov.innerHTML = boardHTML(p, BOARD[op] ? op : 'mul'); }
  function tapCell(t, api) {
    const open = !t.classList.contains('open');
    document.querySelectorAll('.mb-cell.open').forEach(e => e.classList.remove('open'));
    document.querySelectorAll('.mb-gc.hl').forEach(e => e.classList.remove('hl'));
    if (!open) return;
    t.classList.add('open');
    document.querySelectorAll(`[data-hr="${t.dataset.r}"],[data-hc="${t.dataset.c}"]`).forEach(e => e.classList.add('hl'));
    api.play('coin', 0.4);
  }
  /* Math Blast's own taps (the engine passes every data-act "mb-..." here) */
  function onAct(act, t, api) {
    const c = api.cfg;
    switch (act) {
      case 'mb-rng': c[c.op] = +t.dataset.n; api.redraw(); break;
      case 'mb-tab': { const k = c.op === 'div' ? 'div' : 'mul', n = +t.dataset.n, has = c[k].includes(n); if (has && c[k].length === 1) break; c[k] = has ? c[k].filter(x => x !== n) : c[k].concat(n); api.redraw(); break; }
      case 'mb-all': { const k = c.op === 'div' ? 'div' : 'mul'; c[k] = c[k].length === 12 ? DEF_TABLES.slice() : ALL.slice(); api.redraw(); break; }
      case 'mb-board': openBoard(c.op); break;
      case 'mb-btab': openBoard(t.dataset.op); break;
      case 'mb-cell': tapCell(t, api); break;
    }
  }

  /* ---------------- grown-up area ---------------- */
  const secs = ms => (ms / 1000).toFixed(1) + ' s';
  function trouble(m, n) {
    return Object.entries(m.facts).map(([k, s]) => ({ k, s, v: 2 * (s.x || 0) + (s.sl || 0) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n || 8);
  }
  function parentCard(p) {
    const m = prog(p), rs = m.rounds.slice().reverse();
    const rows = rs.slice(0, 10).map(r => `<tr><td>${esc(r.d)}</td><td>${SYM[r.op] || ''} ${esc(NAME[r.op] || r.op)}</td><td>${esc(rangeLabel(r.op, r.rk, r.e))}</td><td>${r.sc.toLocaleString()}</td><td>${r.ok} of ${r.n}</td><td>${r.n ? secs(r.avg) : '&ndash;'}</td><td>${r.st}</td><td>${r.lv}</td></tr>`).join('');
    const tr = trouble(m).map(({ k, s }) => `<li><b>${esc(keyText(k))}</b>: ${s.x ? `missed ${s.x} time${s.x === 1 ? '' : 's'}` : ''}${s.x && s.sl ? ', ' : ''}${s.sl ? `slow (5 s or more) ${s.sl} time${s.sl === 1 ? '' : 's'}` : ''}${s.ok ? ` &middot; right ${s.ok} of ${s.n}, ${secs(s.tt / s.ok)} on average` : ''}</li>`).join('');
    const bests = Object.entries(m.best).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const [op, rk, e] = k.split(':'); return `${SYM[op] || ''} ${esc(rangeLabel(op, rk, e === 'easy'))}: <b>${v.toLocaleString()}</b>`; }).join(' &middot; ');
    const bd = op => { const b = boardOf(p, op); return `<li>${SYM[op]} board: <b>${b.lit} of ${b.total}</b> lit${b.other ? ` (and ${b.other} bigger facts)` : ''}</li>`; };
    return `<div class="card-a" id="mb-card"><h3>Math Blast (Ollie's Arcade)</h3>
      <p>${rs.length ? `${rs.length} round${rs.length === 1 ? '' : 's'} kept (the newest 60).` : 'No rounds yet.'}${bests ? ' Best scores: ' + bests + '.' : ''}</p>
      ${rows ? `<div class="table-wrap"><table><thead><tr><th>Day</th><th>Mode</th><th>Range</th><th>Score</th><th>Right</th><th>Average time</th><th>Best streak</th><th>Wave</th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}
      <h4>Facts missed most or slow</h4>${tr ? `<ul>${tr}</ul>` : '<p class="note">None yet.</p>'}
      <h4>Fact boards</h4><ul>${BOARDS.map(bd).join('')}</ul>
      <p class="note">A 60-second drill: speed and accuracy both score. Modes: + − × ÷, missing numbers, doubles and halves, and Mix (the + − × ÷ facts she has practised, more of the weaker kinds). A fact lights up on its board when it is answered right in under 3 seconds on two different days. Missed and slow facts come up more often. Facts are not read aloud (reading them is part of the drill). Math Blast rounds are kept here, not in the answer history, so they do not count toward any game's mastery.</p></div>`;
  }
  function textLines(p) {
    const m = prog(p); if (!m.rounds.length) return [];
    const L = ['Math Blast (Ollie\'s Arcade)', `  Rounds kept: ${m.rounds.length}. Boards lit: × ${boardOf(p, 'mul').lit}/144, ÷ ${boardOf(p, 'div').lit}/144, + ${boardOf(p, 'add').lit}/121, − ${boardOf(p, 'sub').lit}/66.`];
    m.rounds.slice(-5).forEach(r => L.push(`  ${r.d}: ${SYM[r.op] || ''} ${rangeLabel(r.op, r.rk, r.e)}, score ${r.sc}, ${r.ok} of ${r.n} right, ${secs(r.avg)} average, best streak ${r.st}`));
    const t = trouble(m, 5); if (t.length) L.push('  To practise: ' + t.map(x => keyText(x.k)).join(', '));
    L.push(''); return L;
  }

  /* ---------------- registering with Ollie's Arcade ---------------- */
  const MODE_COL = { add: ['#2fbf71', '#1d8f50'], sub: ['#2f9bff', '#1c6fd0'], mul: ['#ff7a1a', '#d0560a'], div: ['#e0459b', '#b02a74'], miss: ['#14b8a6', '#0d8a7c'], dbl: ['#f2b300', '#c28c00'], mix: ['#8a5cf6', '#6339d0'] };
  AB.register({
    id: 'mb', name: 'Math Blast', icon: art.icon('mb'), color: ['#ff4fa3', '#7b3fe4'],
    modes: OPS.map(op => ({ id: op, label: NAME[op], sym: SYM[op], color: MODE_COL[op] })), modeField: 'op',
    clean, bestKey, label: c => `${SYM[c.op]} ${rangeLabel(c.op, rangeKey(c), c.easy)}`, rangeHTML, onAct,
    menuButtons: () => `<button class="btn round" data-act="mb-board" aria-label="Fact board" style="--c:#ffb800;--cd:#d98f00">${GRID}</button>`,
    begin, makeItem, twin, choices, input: 'keypad', easy: true,
    rightLabel: 'Facts right', menuIcon: '<b class="mb-ops">+ − ×</b>', ansSel: '#mb-ans', cls: c => 'op-' + c.op,
    lines: { title: line('title'), mode: c => line(c.op) },
    rec: c => ({ op: c.op, rk: rangeKey(c), e: c.easy ? 1 : 0 }),
    parent: p => parentCard(p), text: p => textLines(p),
    scene,
  });

  const play = (n, v) => AB.play(n, v);
  Object.assign(MB, { shipArt: shipSVG, NEW, line, SYM, NAME, OPS, T, MAX_PARTS, factText, keyText, invaderHTML, alienSVG, RANGES, DBL, ALL, clean, prog, pool, pick, weight, choices, twin,
    multFor: AB.multFor, speedBonus: AB.speedBonus, points: AB.points, starsFor: AB.starsFor, newRound, nextFact, makeItem, groupsOf, kindWeight, practised, fromKey, sides,
    answer: AB.answer, press: AB.press, timeLeft: AB.timeLeft, finish: AB.finish, rangeKey, bestKey, rangeLabel, fkey, cellOf, boardOf, boardHTML, parentCard, textLines,
    open: () => AB.open('mb'), render: AB.render, stop: AB.stop, startRound: () => AB.startRound('mb'), onKey: AB.onKey, onChoice: AB.onChoice, play,
    startMusic: AB.startMusic, stopMusic: AB.stopMusic, snd: AB.snd, SND: AB.SND, tick: AB.tick });
  Object.defineProperties(MB, { view: { get: () => AB.view }, fx: { get: () => AB.fx }, flying: { get: () => AB.flying }, aimX: { get: () => V.aim }, round: { get: () => AB.round }, result: { get: () => AB.result },
    _mk: { get: () => AB._mk, set: f => { AB._mk = f; } } });
  LG.mb = MB;
})(window.LG = window.LG || {});

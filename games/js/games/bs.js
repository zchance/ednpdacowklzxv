/* Bigger or Smaller (arcade game bs): two amounts side by side; tap (or swipe toward) the one the crocodile wants. Built on the shared
   arcade engine (js/arcade.js, LG.arcade), which owns the clock, scoring, streaks, waves, the HUD, the end screen, tickets, saving and
   the ghost of the best round. This file has the pairs, the modes and the pond scene.
   - Modes: Dots (two tidy groups of 1 to 20 dots: dice patterns up to 6, rows of five like a ten-frame above), Numbers to 20, Numbers to
     100, Numbers to 1000 (close pairs and digit swaps such as 38 / 83 or 427 / 472 come more often as the waves rise), and Sums and facts
     (3 × 4 against 2 × 7, 9 + 6 against 8 + 5: + − × facts, sums and differences within 20, tables to 10 × 10; the grown-up picks the
     signs). The two amounts are never equal. Easy: the two are always far apart.
   - Who wants what: the BIG crocodile wants the BIGGER one; the BABY crocodile wants the SMALLER one. The banner at the top says
     "Bigger" or "Smaller" with a picture (two blobs, the wanted one lit), so pre-readers can play. A round starts with a run of "bigger"
     and switches every 3 to 6 pairs (a missed pair coming back carries its own target, and the run follows it); at a switch Ollie says "Which one is bigger / smaller" (recorded clips; an instruction, quiet when
     the child reads the questions herself). The amounts themselves are never read aloud.
   - Input (custom): tap a panel, swipe toward it (left or right), or the arrow keys. A swipe swallows the click that follows it.
   - Right: the crocodile lunges and chomps the panel (it shrinks into its mouth, "Gulp!", a little burst), Ollie cheers at the side, the
     next pair slides in. Wrong: the crocodile shakes its head with worried brows, the right panel flashes green, the picked one dims,
     and a > or < sign between them shows how they compare, for about a second. A wave: Ollie spins and a new flower opens on the pond.
     The streak makes the crocodile glow. Reduce motion: nothing travels, flies or shakes; panels fade in and out, no particles.
   - Adaptive: each pair has a stable key ('n100:big:38|83', 'sums:small:2x7|3x4', the smaller amount first); missed and slow pairs are
     mixed back in (the engine's weighting), a missed pair comes back three pairs later.
   Saved on the player: p.arcade.bs = { last: { mode, ops, easy }, best: { 'n100': ..., 'sums:add-sub:easy': ... }, rounds, facts, ghost }. */
(function (LG) {
  const { art } = LG, AB = LG.arcade;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));

  /* ---------------- modes, lines ---------------- */
  const MODES = [
    { id: 'dots', label: 'Dots', sym: '●●', color: ['#ff7a1a', '#d0560a'] },
    { id: 'n20', label: 'Numbers to 20', sym: '20', color: ['#2fbf71', '#1d8f50'] },
    { id: 'n100', label: 'Numbers to 100', sym: '100', color: ['#2f9bff', '#1c6fd0'] },
    { id: 'n1000', label: 'Numbers to 1000', sym: '1000', color: ['#8a5cf6', '#6339d0'] },
    { id: 'sums', label: 'Sums and facts', sym: '3×4', color: ['#e0459b', '#b02a74'] },
  ];
  const IDS = MODES.map(m => m.id);
  const TOP = { dots: 20, n20: 20, n100: 100, n1000: 1000 };
  const OPS = ['add', 'sub', 'mul'], OSYM = { add: '+', sub: '−', mul: '×' }, OCH = { add: 'p', sub: 'm', mul: 'x' }, CHO = { p: 'add', m: 'sub', x: 'mul' };
  /* New spoken lines (tools/new-clips/bs.json). The switch cue reuses I Spy's recorded "Which one is" + "bigger" / "smaller". */
  const NEW = { title: 'Bigger or Smaller!', dots: 'Dots!', n20: 'Numbers to twenty!', n100: 'Numbers to one hundred!', n1000: 'Numbers to one thousand!', sums: 'Sums and facts!',
    how: 'The big crocodile eats the bigger one. The baby crocodile eats the smaller one.' };
  const line = k => ({ k: 'new_bs_' + k, t: NEW[k] });
  const CUE = { which: { k: 'new_spy_which_is', t: 'Which one is' }, big: { k: 'new_spy_bigger', t: 'bigger' }, small: { k: 'new_spy_smaller', t: 'smaller' } };
  const WORD = { big: 'Bigger', small: 'Smaller' };
  const MAX_PARTS = 40;

  /* ---------------- choices ---------------- */
  function clean(c) {
    c = Object.assign({ mode: 'dots', ops: ['add', 'sub'], easy: false }, c || {});
    if (!IDS.includes(c.mode)) c.mode = 'dots';
    const ops = OPS.filter(o => Array.isArray(c.ops) && c.ops.includes(o)); c.ops = ops.length ? ops : ['add', 'sub'];
    c.easy = !!c.easy; return c;
  }
  const bestKey = c => (c = clean(c), c.mode) + (c.mode === 'sums' ? ':' + c.ops.join('-') : '') + (c.easy ? ':easy' : '');
  const label = c => (MODES.find(m => m.id === c.mode) || MODES[0]).label + (c.mode === 'sums' ? ': ' + c.ops.map(o => OSYM[o]).join(' ') : '') + (c.easy ? ' (easy)' : '');

  /* ---------------- the pairs ---------------- */
  const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  /* a side: { v: its value, t: what the panel shows, tok: its part of the key, op/a/b for a fact } */
  const numSide = n => ({ v: n, t: String(n), tok: String(n) });
  const exprSide = (op, a, b) => ({ v: op === 'add' ? a + b : op === 'sub' ? a - b : a * b, t: `${a} ${OSYM[op]} ${b}`, tok: `${a}${OCH[op]}${b}`, op, a, b });
  function sideOf(tok) {
    const m = /^(\d+)([pmx])(\d+)$/.exec(tok); if (m) return exprSide(CHO[m[2]], +m[1], +m[3]);
    return /^\d+$/.test(tok) ? numSide(+tok) : null;
  }
  const DOTC = ['#ff4fa3', '#4d96ff', '#ff7a1a', '#2fbf71', '#8a5cf6', '#f2b300'];
  /* an item from two sides: which side each goes (the round's random), the right side, the key (smaller amount first) */
  function mkItem(mode, want, s1, s2, r) {
    const lo = s1.v < s2.v ? s1 : s2, hi = lo === s1 ? s2 : s1;
    const [L, R] = r() < 0.5 ? [s1, s2] : [s2, s1];
    const answer = want === 'big' ? (L.v > R.v ? 'L' : 'R') : (L.v < R.v ? 'L' : 'R');
    const c = Math.floor(Math.random() * 6);   // dot colours: presentation only
    return { key: `${mode}:${want}:${lo.tok}|${hi.tok}`, mode, want, L, R, answer, input: 'custom', prompt: `${esc(L.t)} or ${esc(R.t)}`, ca: DOTC[c], cb: DOTC[(c + 1 + Math.floor(Math.random() * 5)) % 6] };
  }
  function fromKey(key, r = Math.random) {
    const m = /^(\w+):(big|small):([\dpmx]+)\|([\dpmx]+)$/.exec(String(key)); if (!m || !IDS.includes(m[1])) return null;
    const a = sideOf(m[3]), b = sideOf(m[4]); if (!a || !b || a.v === b.v) return null;
    return mkItem(m[1], m[2], a, b, r);
  }
  /* sample until ok(a, b) holds (a few hundred tries), else the last pair that is at least different */
  function sample(gen, ok, r) {
    let last = null;
    for (let i = 0; i < 600; i++) { const [a, b] = gen(); if (a.v === b.v) continue; last = [a, b]; if (ok(a.v, b.v)) return last; }
    if (last) return last;
    const a = gen()[0]; return [a, numSide(a.v + 1)];
  }
  const d = (a, b) => Math.abs(a - b), mx = (a, b) => Math.max(a, b), mn = (a, b) => Math.min(a, b);
  /* Easy: always far apart */
  function easyOk(mode, a, b) {
    if (mode === 'dots') return mx(a, b) >= 2 * mn(a, b) && d(a, b) >= 3;
    if (mode === 'sums') return d(a, b) >= Math.max(5, Math.ceil(0.4 * mx(a, b)));
    return d(a, b) >= Math.ceil(0.35 * TOP[mode]);
  }
  /* numbers: the gap at each wave (spread pairs), then close pairs and digit swaps more often as the waves rise */
  const GAPS = { n20: [5, 4, 3, 2, 2, 1], n100: [25, 15, 10, 5, 3, 1], n1000: [250, 150, 80, 30, 10, 1] };
  const pSwap = lv => Math.min(0.35, 0.06 * lv), pClose = lv => Math.min(0.55, 0.1 * (lv - 1));
  function swapPair(N, r) {
    if (N === 100) { let x, y; do { x = ri(r, 1, 9); y = ri(r, 1, 9); } while (x === y); return [10 * x + y, 10 * y + x]; }
    for (;;) {
      const g = [ri(r, 1, 9), ri(r, 0, 9), ri(r, 0, 9)], a = +g.join('');
      const perms = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => p.map(i => g[i])).filter(p => p[0] !== 0).map(p => +p.join('')).filter(n => n !== a);
      if (perms.length) return [a, perms[ri(r, 0, perms.length - 1)]];
    }
  }
  function closePair(N, r) {
    for (;;) {
      let a, b;
      if (N === 20) { a = ri(r, 1, 20); b = a + (r() < 0.5 ? -1 : 1) * ri(r, 1, 2); }
      else if (r() < 0.5) { const u = N / 10; const t = ri(r, 1, 9) * u; a = t + ri(r, 0, u - 1); b = t + ri(r, 0, u - 1); }   // same tens (to 100) / same hundreds (to 1000)
      else { a = ri(r, 1, N); b = a + (r() < 0.5 ? -1 : 1) * ri(r, 1, N === 100 ? 5 : 9); }
      if (b >= 1 && b <= N && a !== b) return [a, b];
    }
  }
  function numPair(mode, lv, easy, r) {
    const N = TOP[mode], any = () => [numSide(ri(r, 1, N)), numSide(ri(r, 1, N))];
    if (easy) return sample(any, (a, b) => easyOk(mode, a, b), r);
    if (mode === 'dots') {
      if (lv >= 4 && r() < Math.min(0.5, 0.12 * (lv - 3))) return sample(any, (a, b) => d(a, b) <= 2, r);
      const g = m => (lv <= 1 ? Math.max(3, Math.ceil(0.35 * m)) : lv === 2 ? Math.max(2, Math.ceil(0.25 * m)) : lv === 3 ? Math.max(2, Math.ceil(0.15 * m)) : 1);
      return sample(any, (a, b) => d(a, b) >= g(mx(a, b)), r);
    }
    if (N >= 100 && r() < pSwap(lv)) return swapPair(N, r).map(numSide);
    if (r() < pClose(lv)) return closePair(N, r).map(numSide);
    const gp = GAPS[mode], gap = gp[Math.min(gp.length, Math.max(1, lv)) - 1];
    return sample(any, (a, b) => d(a, b) >= gap, r);
  }
  /* facts: sums to 20, differences from 20 (never below 1), tables 2-10 by 1-10 */
  function expr(op, r) {
    if (op === 'add') { const a = ri(r, 1, 19); return exprSide('add', a, ri(r, 1, 20 - a)); }
    if (op === 'sub') { const a = ri(r, 2, 20); return exprSide('sub', a, ri(r, 1, a - 1)); }
    return exprSide('mul', ri(r, 2, 10), ri(r, 1, 10));
  }
  function sumPair(ops, lv, easy, r) {
    const one = () => ops[ri(r, 0, ops.length - 1)];
    const gen = () => {
      const o1 = one(), o2 = lv <= 1 ? o1 : one(), a = expr(o1, r);
      if (lv >= 3 && r() < 0.2) return [a, numSide(ri(r, 1, Math.max(20, a.v + 10)))];   // sometimes a plain number on one side
      return [a, expr(o2, r)];
    };
    if (easy) return sample(gen, (a, b) => easyOk('sums', a, b), r);
    if (lv <= 1) return sample(gen, (a, b) => d(a, b) >= Math.max(3, Math.ceil(0.25 * mx(a, b))), r);
    if (lv === 2) return sample(gen, (a, b) => d(a, b) >= 2, r);
    if (r() < Math.min(0.6, 0.2 + 0.1 * (lv - 3))) return sample(gen, (a, b) => d(a, b) <= (mx(a, b) > 30 ? 4 : 2), r);
    return sample(gen, () => true, r);
  }
  /* a fresh pair for a choice, wave and target */
  function gen(cfg, lv, want, r) {
    const c = clean(cfg), [a, b] = c.mode === 'sums' ? sumPair(c.ops, lv, c.easy, r) : numPair(c.mode, lv, c.easy, r);
    return mkItem(c.mode, want, a, b, r);
  }
  /* does a (saved) pair belong to this choice: the mode, its range, the chosen signs, and far apart for Easy */
  function inRange(f, cfg) {
    const c = clean(cfg); if (!f || f.mode !== c.mode || f.L.v === f.R.v) return false;
    const ok = s => {
      if (c.mode !== 'sums') return !s.op && s.v >= 1 && s.v <= TOP[c.mode];
      if (!s.op) return s.v >= 1 && s.v <= 110;
      if (!c.ops.includes(s.op)) return false;
      return s.op === 'add' ? s.a >= 1 && s.b >= 1 && s.v <= 20 : s.op === 'sub' ? s.a <= 20 && s.b >= 1 && s.v >= 1 : s.a >= 2 && s.a <= 10 && s.b >= 1 && s.b <= 10;
    };
    return ok(f.L) && ok(f.R) && (!c.easy || easyOk(c.mode, f.L.v, f.R.v));
  }

  /* ---------------- a round ---------------- */
  /* the target runs: "bigger" for the first 4-6 pairs, then it switches every 3-6 */
  function begin(R) { R.bsWant = 'big'; R.bsRun = 4 + Math.floor(R.r() * 3); }
  function makeItem(ctx) {
    const R = ctx.R, last = R.f;
    /* a missed pair that came back (the engine's queue) carries its own target: the run follows it, so the target never flickers */
    if (last && last.want !== R.bsWant) { R.bsWant = last.want; R.bsRun = 2 + Math.floor(R.r() * 3); }
    if (R.bsRun <= 0) { R.bsWant = R.bsWant === 'big' ? 'small' : 'big'; R.bsRun = 3 + Math.floor(R.r() * 4); }
    R.bsRun--;
    const want = R.bsWant, list = [];
    for (let i = 0; i < 8; i++) list.push(gen(R.cfg, R.level, want, R.r));
    /* pairs she missed or was slow on (same choice and target) are mixed in, at most 3, at a reduced weight */
    const pre = R.cfg.mode + ':' + want + ':';
    const tr = Object.keys(R.facts).filter(k => k.startsWith(pre) && ctx.weight(k) > 1).sort((a, b) => ctx.weight(b) - ctx.weight(a))
      .map(k => fromKey(k, R.r)).filter(f => inRange(f, R.cfg)).slice(0, 3);
    tr.forEach(f => { f.again = true; list.push(f); });
    return ctx.pick(list, f => (f.again ? 0.4 : 1));
  }

  /* ---------------- drawings ---------------- */
  /* the crocodile, side on, facing right, mouth open; the upper jaw (bs-jaw) snaps shut on a chomp. Colours by class (the baby is lighter). */
  function crocInner() {
    const up = [126, 138, 150, 162, 174].map(x => `<path d="M${x} 86l4 7l4-7z" fill="#fff" stroke-width="1.5"/>`).join('');
    const lo = [132, 144, 156, 168].map(x => { const y = (88 + (x - 106) / 78 * 4).toFixed(1); return `<path d="M${x} ${y}l4-7l4 7z" fill="#fff" stroke-width="1.5"/>`; }).join('');
    return `<g class="bs-body"><path class="bs-cb" fill="#4cbf5a" d="M40 82Q12 86 4 60Q22 72 44 100Z"/>
      <ellipse class="bs-cb" fill="#4cbf5a" cx="52" cy="114" rx="11" ry="7"/><ellipse class="bs-cb" fill="#4cbf5a" cx="102" cy="114" rx="11" ry="7"/>
      <ellipse class="bs-cb" fill="#4cbf5a" cx="78" cy="90" rx="52" ry="26"/><ellipse class="bs-belly ns" fill="#e4f7b5" cx="82" cy="101" rx="38" ry="10"/>
      <g class="bs-cd ns" fill="#2f9a48"><circle cx="50" cy="70" r="5.5"/><circle cx="66" cy="66.5" r="5.5"/><circle cx="82" cy="65.5" r="5.5"/><circle cx="98" cy="67" r="5.5"/></g></g>
      <g class="bs-head"><path class="bs-mouth ns" fill="#c2416b" d="M110 88L172 64L190 80L186 93L110 93Z"/>
      <path class="bs-cb" fill="#4cbf5a" d="M106 88L184 92Q196 93 194 101Q192 110 178 110L108 110Q98 100 106 88Z"/>
      <ellipse class="bs-tongue ns" fill="#ff8fab" cx="152" cy="93" rx="18" ry="3"/>${lo}
      <g class="bs-jaw"><path class="bs-cb" fill="#4cbf5a" d="M106 86L110 64Q118 52 140 55L184 63Q197 67 196 77Q195 86 184 86Z"/>${up}
        <circle class="bs-cb" fill="#4cbf5a" cx="186" cy="66" r="5"/><circle class="ns" fill="#3b2f63" cx="188" cy="64.5" r="1.6"/>
        <ellipse class="ns" fill="#ff7fa0" opacity=".7" cx="140" cy="77" rx="7" ry="4"/></g>
      <circle class="bs-cb" fill="#4cbf5a" cx="118" cy="68" r="17"/>
      <g class="bs-bow"><path d="M100 46l-12-7v14z" fill="#ff6fa8"/><path d="M100 46l12-7v14z" fill="#ff6fa8"/><circle cx="100" cy="46" r="3.5" fill="#ffd93d"/></g>
      <circle class="bs-cb" fill="#4cbf5a" cx="112" cy="51" r="12"/><circle class="bs-cb" fill="#4cbf5a" cx="132" cy="48" r="13"/>
      <circle cx="112" cy="50" r="8" fill="#fff"/><circle cx="132" cy="47" r="9" fill="#fff"/>
      <circle class="ns" cx="114" cy="51" r="4.5" fill="#3b2f63"/><circle class="ns" cx="134.5" cy="48" r="5" fill="#3b2f63"/>
      <circle class="ns" cx="115.5" cy="49" r="1.6" fill="#fff"/><circle class="ns" cx="136" cy="46" r="1.8" fill="#fff"/>
      <g class="bs-brow" fill="none"><path d="M103 40l13-5"/><path d="M128 32l14 5"/></g></g>`;
  }
  const crocSVG = () => art.mk(crocInner(), '0 0 200 130', 'art bs-crocsvg');
  const ICON = art.mk(crocInner() + '<circle cx="176" cy="40" r="11" fill="#ffd93d"/><circle cx="152" cy="24" r="6" fill="#ffd93d"/>', '0 8 200 118', 'art bs-crocsvg');
  /* dots: dice patterns up to 6, then rows of five (a ten-frame gap after two rows); always the same dot size, so more dots is more */
  const DICE = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 3, 6, 2, 5, 8] };
  const ROWY = { 2: [36, 56], 3: [20, 40, 66], 4: [10, 30, 56, 76] };
  function dotPts(n) {
    if (n <= 6) return DICE[n].map(i => [28 + 22 * (i % 3), 24 + 22 * Math.floor(i / 3)]);
    const rows = Math.ceil(n / 5), ys = ROWY[rows];
    return Array.from({ length: n }, (_, i) => [10 + 20 * (i % 5), ys[Math.floor(i / 5)]]);
  }
  const dotsSVG = (n, c) => `<svg class="bs-dots" viewBox="0 0 100 92" aria-hidden="true">${dotPts(n).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${c}" stroke="#3b2f63" stroke-width="2.2"/>`).join('')}</svg>`;
  /* how big a number or fact is drawn (cqw of its panel), so "10 × 10" fits as well as "7" */
  function fsOf(t) {
    const s = String(t), n = re => (s.match(re) || []).length;
    const w = n(/\d/g) * 0.6 + n(/[+−×]/g) * 0.62 + n(/ /g) * 0.27;
    return +Math.min(160, 86 / Math.max(0.6, w)).toFixed(1);
  }
  function panelHTML(f, side, cls) {
    const s = f[side], c = side === 'L' ? f.ca : f.cb;
    const inner = f.mode === 'dots' ? dotsSVG(s.v, c) : `<b class="bs-num" style="--fs:${fsOf(s.t)}cqw">${esc(s.t)}</b>`;
    const what = f.mode === 'dots' ? `${s.v} dot${s.v === 1 ? '' : 's'}` : s.t;
    return `<button class="bs-panel bs-${side} ${cls || ''}" id="bs-p${side}" data-act="bs-pick" data-side="${side}" aria-label="${side === 'L' ? 'Left' : 'Right'}: ${esc(what)}">${inner}</button>`;
  }
  const pairHTML = (f, cls) => (f ? panelHTML(f, 'L', cls) + panelHTML(f, 'R', cls) + '<div class="bs-cmp" id="bs-cmp" aria-hidden="true"></div>'
    : '<div class="bs-panel bs-L bs-wait" aria-hidden="true"></div><div class="bs-panel bs-R bs-wait" aria-hidden="true"></div>');
  /* the banner: the word and a picture (a big and a small blob, the wanted one lit) */
  function wantIcon(w) {
    const lit = 'fill="#ffd93d" stroke="#3b2f63" stroke-width="3"', dim = 'fill="#fff" fill-opacity=".45" stroke="#fff" stroke-width="2.5" stroke-dasharray="5 4"';
    return `<svg class="bs-wicon" viewBox="0 0 96 52" aria-hidden="true"><circle cx="27" cy="26" r="22" ${w === 'big' ? lit : dim}/><circle cx="76" cy="34" r="12" ${w === 'small' ? lit : dim}/></svg>`;
  }
  const wantHTML = w => `<div class="bs-want bs-w${w}" id="bs-want" role="status">${wantIcon(w)}<b>${WORD[w]}</b></div>`;
  const crocHTML = (w, mult) => `<div class="bs-croc bs-pw${mult}" id="bs-croc" aria-hidden="true"><div class="bs-crocsz ${w === 'small' ? 'bs-baby' : ''}" id="bs-crocsz"><div class="bs-crocart">${crocSVG()}</div></div></div>`;
  /* the pond: lily pads, and one more flower open for every wave reached */
  const FLOWERS = [[62, 10], [86, 16], [74, 4], [94, 6], [54, 4], [68, 18], [80, 10], [90, 22]];
  const flowerHTML = (i, cls) => `<i class="bs-flower ${cls || ''}" style="left:${FLOWERS[i][0]}%;bottom:${FLOWERS[i][1]}%"></i>`;
  const padsHTML = lv => `<i class="bs-pad" style="left:60%;bottom:3%"></i><i class="bs-pad bs-pad2" style="left:80%;bottom:12%"></i><i class="bs-pad bs-pad3" style="left:88%;bottom:1%"></i>`
    + Array.from({ length: Math.min(FLOWERS.length, Math.max(0, lv - 1)) }, (_, i) => flowerHTML(i)).join('');
  function burstHTML(side, n, mult) {
    let h = `<div class="bs-burst bs-b${side}">`;
    for (let k = 0; k < n; k++) h += `<b style="--a:${Math.round(k * 360 / n + (k % 2) * 11)}deg;--r:${8 + (k * 7) % 9}cqmin;--c:${DOTC[(k + mult) % 6]}"></b>`;
    return h + '</div>';
  }

  /* ---------------- the scene ---------------- */
  const V = { want: 'big', mood: 'happy', swT: 0, sw: null, quiet: 0 };
  function setMood(m) { if (V.mood === m) return; V.mood = m; const o = $('#bs-ollie'); if (o) o.innerHTML = art.mascot(m); }
  /* the switch cue; never over Ollie's explanation at the start of a round (it finishes first: QA-5) */
  function cue(w) { if (Date.now() < V.quiet || !LG.audio || !LG.audio.say) return; LG.audio.say([CUE.which, CUE[w]], { instr: true }); }
  const cls = (sel, add, ...rm) => { const e = $(sel); if (!e || !e.classList) return null; if (rm.length) e.classList.remove(...rm); if (add) e.classList.add(add); return e; };
  const scene = {
    stageCls: 'bs-stage', float: true,
    back: () => '<div class="bs-back" aria-hidden="true"><i class="bs-rip bs-r1"></i><i class="bs-rip bs-r2"></i><i class="bs-rip bs-r3"></i></div>',
    render(ctx, o) {
      const R = ctx.R, f = o.cd ? null : R.f, w = f ? f.want : 'big';
      V.want = w; V.mood = 'happy';
      return `<div class="bs-scene" id="bs-scene">
        <div class="bs-pads" aria-hidden="true" id="bs-pads">${padsHTML(R.level)}</div>
        ${wantHTML(w)}
        <div class="bs-pair" id="bs-pair">${pairHTML(f, '')}</div>
        ${crocHTML(w, AB.multFor(R.streak))}
        <div class="bs-ollie" id="bs-ollie" aria-hidden="true">${art.mascot('happy')}</div>
        <div class="bs-fx" id="bs-fx" aria-hidden="true"></div><div class="ab-float" id="ab-float"></div></div>`;
    },
    /* the first rounds: Ollie explains who eats what (an instruction), once the "Ready, set, go!" is done */
    onStart(ctx) { V.quiet = 0; if ((ctx.rec.rounds || []).length < 3) { V.quiet = Date.now() + 7000; ctx.later(() => { if (LG.audio && LG.audio.say) LG.audio.say([line('how')], { instr: true }); }, 500); } },
    onItem(ctx, o) {
      const f = ctx.R.f; if (!f) return;
      const pr = $('#bs-pair'); if (pr) pr.innerHTML = pairHTML(f, o.move ? 'bs-in' : '');
      if (f.want !== V.want) {
        V.want = f.want;
        const w = $('#bs-want'); if (w) w.outerHTML = wantHTML(f.want);
        ctx.bump('#bs-want', 'bs-flip');
        const sz = $('#bs-crocsz'); if (sz && sz.classList) sz.classList.toggle('bs-baby', f.want === 'small');
        cue(f.want);
      }
      cls('#bs-croc', null, 'bs-no', ...(reduced() ? ['bs-eatL', 'bs-eatR'] : []));
      cls('#bs-ollie', null, 'bs-hop', 'bs-think');
      setMood('happy');
    },
    /* right: the crocodile lunges at the panel and chomps; the panel shrinks into its mouth; Gulp! */
    onRight(ctx, res) {
      const side = res.val === 'L' ? 'L' : 'R', other = side === 'L' ? 'R' : 'L', n = reduced() ? 0 : Math.min(MAX_PARTS, 12 + 5 * (res.mult - 1));
      ctx.fx = { inv: 'hit', parts: n, side, coins: 0, shake: false, laser: 0 };
      cls('#bs-p' + side, 'bs-eat'); cls('#bs-p' + other, 'bs-dim');
      cls('#bs-croc', null, 'bs-eatL', 'bs-eatR', 'bs-no'); ctx.bump('#bs-croc', 'bs-eat' + side);
      const fx = $('#bs-fx'); if (fx) fx.innerHTML = burstHTML(side, n, res.mult) + `<span class="bs-gulp bs-g${side}">Gulp!</span>`;
      setMood('cheer'); ctx.bump('#bs-ollie', 'bs-hop');
      return {};
    },
    /* wrong: the crocodile shakes its head, the right panel flashes, the sign between them shows how they compare */
    onWrong(ctx, res) {
      const f = res.f, right = f.answer, picked = res.val === 'L' || res.val === 'R' ? res.val : null;
      ctx.fx = { inv: 'fizzle', parts: 0, side: right, coins: 0, shake: false, laser: 0 };
      cls('#bs-p' + right, 'bs-flash');
      if (picked && picked !== right) cls('#bs-p' + picked, 'bs-nope');
      const cm = $('#bs-cmp'); if (cm) { cm.textContent = f.L.v > f.R.v ? '>' : '<'; if (cm.classList) cm.classList.add('bs-on'); }
      cls('#bs-croc', null, 'bs-eatL', 'bs-eatR'); ctx.bump('#bs-croc', 'bs-no');
      const fx = $('#bs-fx'); if (fx) fx.innerHTML = '';
      setMood('think'); cls('#bs-ollie', 'bs-think');
    },
    onWave(ctx, n) {
      ctx.bump('#bs-ollie', 'bs-spin');
      const p = $('#bs-pads'); if (p && n - 2 < FLOWERS.length) p.innerHTML = padsHTML(n - 1) + flowerHTML(n - 2, 'bs-new');
    },
    onMult(ctx, m) { const c = $('#bs-croc'); if (c && c.classList) { ['bs-pw1', 'bs-pw2', 'bs-pw3', 'bs-pw4'].forEach(k => c.classList.remove(k)); c.classList.add('bs-pw' + m); } },
    endIcons: () => `<span class="bs-endic" aria-hidden="true">${crocSVG()}</span>`,
  };

  /* ---------------- input: taps (onAct), swipes and arrow keys ---------------- */
  const playing = () => !!(AB.current === 'bs' && AB.view === 'play' && AB.round && LG.app && LG.app.screen === 'ab');
  const send = side => (playing() ? AB.submit(AB.round, side) : null);
  /* a swipe: mostly sideways and at least 40 px; toward the panel she means */
  const swipeSide = (dx, dy) => (Math.abs(dx) >= 40 && Math.abs(dx) > 1.3 * Math.abs(dy) ? (dx < 0 ? 'L' : 'R') : null);
  function onDown(e) {
    V.sw = null; if (!playing()) return;
    const t = e.target; if (!t || !t.closest || !t.closest('#bs-scene')) return;
    V.sw = { x: e.clientX, y: e.clientY };
  }
  function onUp(e) {
    const s = V.sw; V.sw = null; if (!s || !playing()) return null;
    const side = swipeSide(e.clientX - s.x, e.clientY - s.y); if (!side) return null;
    V.swT = Date.now(); return send(side);
  }
  function onKey(e) {
    if (!playing()) return null;
    const side = e.key === 'ArrowLeft' ? 'L' : e.key === 'ArrowRight' ? 'R' : null; if (!side) return null;
    if (e.preventDefault) e.preventDefault();
    return send(side);
  }
  document.addEventListener('pointerdown', onDown);
  document.addEventListener('pointerup', onUp);
  document.addEventListener('pointercancel', () => { V.sw = null; });
  document.addEventListener('keydown', onKey);

  /* ---------------- the selector ---------------- */
  function rangeHTML(c) {
    const how = `<div class="bs-how"><span class="bs-howc">${crocSVG()}</span><b>${WORD.big}</b><span class="bs-howc bs-baby">${crocSVG()}</span><b>${WORD.small}</b></div>`;
    if (c.mode !== 'sums') return how;
    return `${how}<div class="ab-chips bs-ops">${OPS.map(o => `<button class="ab-chip ${c.ops.includes(o) ? 'on' : ''}" data-act="bs-op" data-op="${o}" aria-pressed="${c.ops.includes(o)}" aria-label="${o === 'add' ? 'Adding' : o === 'sub' ? 'Taking away' : 'Times'}">${OSYM[o]}</button>`).join('')}</div>`;
  }
  function onAct(act, el, api) {
    if (act === 'bs-pick') { if (Date.now() - V.swT < 450) return; api.answer(el.dataset.side === 'L' ? 'L' : 'R'); return; }   // a swipe's own click is swallowed
    if (act === 'bs-op') {
      const c = api.cfg, o = el.dataset.op; if (!OPS.includes(o)) return;
      const has = c.ops.includes(o); if (has && c.ops.length === 1) return;
      c.ops = has ? c.ops.filter(x => x !== o) : c.ops.concat(o); api.redraw(); api.play('coin', 0.4);
    }
  }

  /* ---------------- registering with Ollie's Arcade ---------------- */
  AB.register({
    id: 'bs', name: 'Bigger or Smaller', icon: ICON, color: ['#2fbf71', '#1c6fd0'],
    modes: MODES.map(m => ({ id: m.id, label: m.label, sym: m.sym, color: m.color })),
    clean, bestKey, label, rangeHTML, onAct,
    begin, makeItem, input: 'custom', easy: true,
    rightLabel: 'Right', T: { rightPause: 320 },
    lines: { title: line('title'), mode: c => line(clean(c).mode) },
    rec: c => ({ mode: c.mode, k: label(c) }),
    scene,
  });

  LG.bs = { NEW, CUE, MODES, IDS, TOP, OPS, MAX_PARTS, clean, bestKey, label, gen, fromKey, mkItem, inRange, easyOk, dotPts, fsOf, crocInner, swipeSide, onDown, onUp, onKey, makeItem, begin,
    get want() { return V.want; } };
})(window.LG = window.LG || {});

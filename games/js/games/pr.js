/* Pair Pop (game pr): a fast arcade drill of number pairs that make a target, on the shared arcade engine (js/arcade.js, LG.arcade).
   Its cousin Make Ten (mt) teaches the bonds slowly; this is the speed drill: a pond full of floating number bubbles.
   - The board: 12 number bubbles (Easy: 3 x 3) float on a pond under a big "Make 10!" sign. She taps two bubbles that add up to the
     target. Tapping the same bubble again lets go of it. Custom input: the scene sends ctx.answer when the second bubble is tapped.
   - Modes: Make 10 (1-9), Make 20 (1-19), Make 100 (tens: 10-90, pairs like 30 + 70) and Make 100 (1-99, pairs like 37 + 63).
     Every bubble's partner is a number of the mode (so nothing like 11 in Make 10, or 35 in the tens mode).
   - The board always balances: every bubble's partner is on it too (for each v, as many v as target - v; an even number of halves), so
     there are always several pairs (six on a full board) and a wrong first tap always has a partner to light up.
     Easy: 9 bubbles with exactly ONE pair that makes the target; the other 7 can never make it with anything on the board.
   - One pair is one item for the engine. The item is "the next pair": makeItem picks a pair (weighted by the engine: missed and slow pairs
     come more often), and the scene floats that pair in when a pair is made. Its key is the unordered pair ('pr:10:3+7'), so a missed pair
     comes back (the engine re-queues it three items later and it floats in again). When she makes a different right pair than the one
     the item named, the answer is credited to the pair she made; a wrong pair is charged to the pair her first bubble needed (3 then 5:
     'pr:10:3+7'). The time of an item runs from when the previous pair finished (the engine's clock).
   - Right: the two bubbles fly together and merge into a burst that shows the target; two new bubbles float in where they were.
     Wrong: the two bubbles bonk apart and stay; the partner the first bubble needed glows for a moment (in Easy, where that partner
     may not be on the board, a ghost of it shows on the first bubble), and the sign shows the right fact.
   - Reduce motion: no flying, bobbing, bonking or particles; the pair fades out and the new one fades in.
   Saved on the player: p.arcade.pr = { last: { mode, easy }, music, best, rounds, facts: { 'pr:10:3+7': stats }, ghost } (the engine's). */
(function (LG) {
  const { art } = LG, AB = LG.arcade;
  const $ = s => document.querySelector(s);
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));

  /* ---------------- modes and pairs ---------------- */
  const range = (lo, hi, st) => { const a = []; for (let v = lo; v <= hi; v += st) a.push(v); return a; };
  const MODES = [
    { id: 'm10', label: 'Make 10', sym: '10', T: 10, vals: range(1, 9, 1), color: ['#2fbf71', '#1d8f50'] },
    { id: 'm20', label: 'Make 20', sym: '20', T: 20, vals: range(1, 19, 1), color: ['#2f9bff', '#1c6fd0'] },
    { id: 't100', label: 'Make 100 (tens)', sym: '100', T: 100, vals: range(10, 90, 10), color: ['#f2b300', '#c28c00'] },
    { id: 'm100', label: 'Make 100', sym: '100', T: 100, vals: range(1, 99, 1), color: ['#e0459b', '#b02a74'] },
  ];
  const MODE = {}; MODES.forEach(m => { MODE[m.id] = m; });
  const N = { full: 12, easy: 9 };
  const keyOf = (T, x, y) => `pr:${T}:${Math.min(x, y)}+${Math.max(x, y)}`;
  const mkPair = (T, x, y) => ({ key: keyOf(T, x, y), T, a: Math.min(x, y), b: Math.max(x, y), prompt: '', answer: `${Math.min(x, y)}+${Math.max(x, y)}`, input: 'custom' });
  const memo = {};
  /* every pair of a mode: a <= b, a + b = T, both numbers of the mode */
  function pairs(mode) {
    const m = MODE[mode] || MODES[0]; if (memo[m.id]) return memo[m.id];
    const out = []; m.vals.forEach(a => { const b = m.T - a; if (a <= b && m.vals.includes(b)) out.push(mkPair(m.T, a, b)); });
    return (memo[m.id] = out);
  }

  /* ---------------- choices ---------------- */
  const clean = c => { c = Object.assign({ mode: 'm10', easy: false }, c || {}); if (!MODE[c.mode]) c.mode = 'm10'; c.easy = !!c.easy; return c; };
  const label = c => MODE[c.mode].label + (c.easy ? ' (easy)' : '');
  /* New spoken lines (tools/new-clips/pr.json). Make 10 reuses Make Ten's recorded "make ten!" */
  const NEW = { new_pr_title: 'Pair Pop!', new_pr_m20: 'Make twenty!', new_pr_t100: 'Make one hundred with tens!', new_pr_m100: 'Make one hundred!' };
  const MODE_LINE = { m10: { k: 'mt_make_10', t: 'make ten!' }, m20: { k: 'new_pr_m20', t: NEW.new_pr_m20 }, t100: { k: 'new_pr_t100', t: NEW.new_pr_t100 }, m100: { k: 'new_pr_m100', t: NEW.new_pr_m100 } };

  /* ---------------- the board (no screen: the tests drive this directly) ---------------- */
  /* R.pr = { T, vals, list, easy, n, slots: [bubble | null], sel: bubble id | null, wait: [items not floated in yet], seq, last, pend }
     bubble = { id, v, c (colour 0-5) } */
  const pal = r => Math.floor(r() * 6);
  function setup(R) {
    const m = MODE[R.cfg.mode];
    R.list = pairs(m.id);
    R.pr = { T: m.T, vals: m.vals, list: R.list, easy: !!R.cfg.easy, n: R.cfg.easy ? N.easy : N.full, slots: [], sel: null, wait: [], seq: 0, last: null, pend: null };
    for (let i = 0; i < R.pr.n; i++) R.pr.slots.push(null);
  }
  const bub = (P, v, r) => ({ id: ++P.seq, v, c: pal(r) });
  const present = P => P.slots.filter(Boolean);
  const countOf = (P, v) => P.slots.reduce((n, b) => n + (b && b.v === v ? 1 : 0), 0);
  /* how many different pairs of bubbles make the target */
  function validPairs(P) {
    const b = present(P); let n = 0;
    for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) if (b[i].v + b[j].v === P.T) n++;
    return n;
  }
  /* every bubble has its partner on the board (counted: as many 3s as 7s; an even number of 5s) */
  function balanced(P) {
    const c = {}; present(P).forEach(b => { c[b.v] = (c[b.v] || 0) + 1; });
    return Object.keys(c).every(v => (+v * 2 === P.T ? c[v] % 2 === 0 : c[v] === (c[P.T - v] || 0)));
  }
  /* Easy: a number for a bubble that can never make the target with any other bubble on the board: not of the pair's own class, only one
     side of each class (only 1s or only 9s), at most one half (one 5). New numbers first, so the board is not all the same. */
  function decoy(P, banKey, r) {
    const side = {}, half = present(P).some(b => b.v * 2 === P.T && isDecoy(P, b));
    present(P).forEach(b => { if (isDecoy(P, b)) side[keyOf(P.T, b.v, P.T - b.v)] = b.v; });
    const opts = [];
    P.list.forEach(f => {
      if (f.key === banKey) return;
      if (f.a === f.b) { if (!half) opts.push(f.a); return; }
      if (side[f.key] !== undefined) opts.push(side[f.key]); else opts.push(f.a, f.b);
    });
    const fresh = opts.filter(v => !countOf(P, v));
    const from = fresh.length ? fresh : opts;
    return from[Math.floor(r() * from.length)];
  }
  /* in Easy, the bubbles that are not the one pair */
  const isDecoy = (P, b) => !P.slots.some(o => o && o !== b && o.v + b.v === P.T);
  /* the next pair to float in: the waiting one that needs practice most (fewer than two of it on the board), else a fresh pick */
  function takePair(R) {
    const P = R.pr, ctx = R.ctx;
    if (P.wait.length) {
      const order = P.wait.map((f, i) => ({ f, i, w: ctx.weight(f.key) })).sort((x, y) => y.w - x.w || x.i - y.i);
      const on = f => P.slots.filter(b => b && b.v === f.a).length;
      const pick = order.find(o => on(o.f) < 2) || order[0];
      P.wait.splice(pick.i, 1); return pick.f;
    }
    return ctx.pick(R.list);
  }
  function pushWait(R, f) {
    const P = R.pr; if (!f || P.wait.some(w => w.key === f.key)) return;
    P.wait.push(f);
    while (P.wait.length > 3) { let lo = 0; P.wait.forEach((w, i) => { if (R.ctx.weight(w.key) < R.ctx.weight(P.wait[lo].key)) lo = i; }); P.wait.splice(lo, 1); }
  }
  /* place a pair in two empty slots (in a random order) */
  function placePair(R, f, empties) {
    const P = R.pr, r = R.r, i = empties.splice(Math.floor(r() * empties.length), 1)[0], j = empties.splice(Math.floor(r() * empties.length), 1)[0];
    const flip = r() < 0.5; P.slots[i] = bub(P, flip ? f.b : f.a, r); P.slots[j] = bub(P, flip ? f.a : f.b, r);
    return [i, j];
  }
  /* The first board of a round: the round's first item, then (full board) more pairs by the adaptive pick, different ones first;
     (Easy) seven bubbles that can never make the target. */
  function build(R) {
    const P = R.pr, r = R.r, empties = P.slots.map((_, i) => i);
    P.slots = P.slots.map(() => null); P.sel = null; P.wait = []; P.pend = null;
    placePair(R, R.f, empties);
    if (P.easy) { empties.slice().forEach(i => { P.slots[i] = bub(P, decoy(P, R.f.key, r), r); }); return; }
    const used = new Set([R.f.key]);
    while (empties.length >= 2) { const f = R.ctx.pick(R.list, x => (used.has(x.key) ? 0.15 : 1)); used.add(f.key); placePair(R, f, empties); }
  }
  /* After an item: the new item waits to float in; the empty slots (a pair was made) get the next waiting pair. In Easy, any bubble that
     would make the target with the new pair changes into a safe number. Returns { fresh: [slots], swap: [slots] }. */
  function refill(R) {
    const P = R.pr, out = { fresh: [], swap: [] }; if (!P) return out;
    pushWait(R, R.f);
    const empties = P.slots.map((b, i) => (b ? -1 : i)).filter(i => i >= 0);
    while (empties.length >= 2) {
      const f = takePair(R), ij = placePair(R, f, empties); out.fresh.push(...ij);
      if (P.easy) {
        const pairIds = new Set(ij.map(i => P.slots[i].id));
        P.slots.forEach((b, i) => {
          if (!b || pairIds.has(b.id)) return;
          if (P.slots.some(o => o && o !== b && o.v + b.v === P.T)) { P.slots[i] = null; P.slots[i] = bub(P, decoy(P, f.key, R.r), R.r); out.swap.push(i); }
        });
      }
    }
    return out;
  }
  const slotOf = (P, id) => P.slots.findIndex(b => b && b.id === id);
  /* Two bubbles chosen: credit the pair she made (right), or the pair her first bubble needed (wrong). The item is copied, never changed.
     Returns { ok, val, f } and sets R.f to the copy; undo() puts the item back if the engine did not take the answer. */
  function choose(R, idA, idB) {
    const P = R.pr, i = slotOf(P, idA), j = slotOf(P, idB); if (i < 0 || j < 0 || i === j) return null;
    const a = P.slots[i], b = P.slots[j], ok = a.v + b.v === P.T, was = R.f;
    const f = Object.assign({}, was || {}, mkPair(P.T, a.v, ok ? b.v : P.T - a.v), { tap: [a.v, b.v] });
    R.f = f; P.last = { i, j, a, b, ok, f };
    return { ok, val: `${a.v}+${b.v}`, f, undo: () => { R.f = was; P.last = null; } };
  }
  /* after the engine took a right answer: the pair leaves the board */
  function clear(R) { const P = R.pr, L = P.last; if (L && L.ok) { P.slots[L.i] = null; P.slots[L.j] = null; } }
  /* a whole pair with no screen (the tests): choose, answer, clear, next item, refill */
  function playPair(R, idA, idB, now) {
    const c = choose(R, idA, idB); if (!c) return null;
    const res = AB.answer(R, c.val, now); if (!res) { c.undo(); return null; }
    clear(R); AB.nextItem(R, now); res.refill = refill(R);
    return res;
  }
  /* the answer: the two numbers tapped make the target */
  const check = (f, val) => { const m = /^(\d+)\+(\d+)$/.exec(String(val)); return !!m && +m[1] + +m[2] === f.T; };
  function begin(R) { setup(R); }
  const makeItem = ctx => ctx.pick(ctx.R.list);

  /* ---------------- the scene: a pond at sunrise, number bubbles, Ollie on a lily pad holding the sign ---------------- */
  const MAX_PARTS = 40, SPARK = ['#ffd93d', '#ff9fd0', '#8fe3ff', '#b8f08a', '#ffc078', '#c7b5ff'];
  const V = { mood: 'happy', sign: null };
  const JIT = [[-6, 4], [5, -5], [-3, -6], [6, 3], [-5, -2], [4, 6], [-6, -4], [3, 5], [6, -3], [-4, 6], [5, 2], [-2, -5]];
  const pips = (P, v) => (P.T === 10 && P.easy ? `<i class="pr-pips" aria-hidden="true">${'<b></b>'.repeat(v)}</i>` : '');
  function bubHTML(R, b, cls) {
    const P = R.pr, on = P.sel === b.id;
    return `<button class="pr-bub pr-c${b.c} ${on ? 'pr-on' : ''} ${cls || ''}" id="pr-b${b.id}" data-act="pr-bub" data-id="${b.id}" aria-label="${b.v}" aria-pressed="${on}"><span class="pr-num">${b.v}</span>${pips(P, b.v)}</button>`;
  }
  const slotInner = (R, i, cls) => { const b = R.pr.slots[i]; return b ? bubHTML(R, b, cls) : ''; };
  const slotHTML = (R, i) => { const [x, y] = JIT[i % JIT.length]; return `<div class="pr-slot" id="pr-s${i}" style="--jx:${x}%;--jy:${y}%;--bd:${(3.2 + (i * 0.37) % 1.6).toFixed(2)}s;--bl:-${((i * 0.53) % 2.4).toFixed(2)}s">${slotInner(R, i)}</div>`; };
  const owlHTML = mood => art.mascot(mood);
  const goalText = T => `Make <em>${T}</em>!`;
  const factText = (x, y, T) => `${x} + ${y} = <em>${T}</em>`;
  function setSign(html, cls) {
    const g = $('#pr-goal'); if (!g) return;
    g.innerHTML = html; if (g.classList) { g.classList.remove('pr-good', 'pr-fix'); if (cls) g.classList.add(cls); }
  }
  function setMood(m) { if (V.mood === m) return; V.mood = m; const o = $('#pr-owl'); if (o) o.innerHTML = owlHTML(m); }
  const LILY = (x, y, s, rot) => `<svg class="pr-lily" style="left:${x}%;top:${y}%;--s:${s};--r:${rot}deg" viewBox="0 0 100 60" aria-hidden="true"><path d="M50 30L96 22A48 26 0 1 1 82 12z" fill="#4fbf6a"/><path d="M50 30L96 22A48 26 0 1 1 82 12z" fill="none" stroke="#2f9a4c" stroke-width="3"/><path d="M50 30L20 18M50 30L18 44M50 30L60 54" stroke="#7ad68c" stroke-width="2.5" fill="none"/></svg>`;
  const back = () => `<div class="pr-back" aria-hidden="true"><i class="pr-sun"></i><i class="pr-hill"></i><i class="pr-water"></i>
    ${LILY(4, 74, 1.1, -8)}${LILY(80, 86, 0.9, 12)}${LILY(62, 62, 0.7, 170)}<i class="pr-rip pr-r1"></i><i class="pr-rip pr-r2"></i><i class="pr-rip pr-r3"></i></div>`;
  /* the burst where a pair merged: a ring, the target number swelling, up to MAX_PARTS droplets (none with reduce motion) */
  function burstHTML(x, y, n, T, mult) {
    let h = `<div class="pr-burst" style="left:${Math.round(x)}px;top:${Math.round(y)}px"><i class="pr-ring"></i><b class="pr-sum">${T}</b>`;
    for (let k = 0; k < n; k++) h += `<s style="--a:${Math.round(k * 360 / n)}deg;--r:${(10 + (k * 5) % 9)}vmin;--c:${SPARK[(k + mult) % 6]}"></s>`;
    return h + '</div>';
  }
  /* centres of two bubbles, in the board's own pixels */
  function centres(i, j) {
    const host = $('#pr-grid'), a = $(`#pr-s${i}`), b = $(`#pr-s${j}`);
    if (!host || !a || !b || !host.getBoundingClientRect || !a.getBoundingClientRect || !b.getBoundingClientRect) return null;
    const h = host.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const c = r => [r.left + r.width / 2 - h.left, r.top + r.height / 2 - h.top];
    return { a: c(ra), b: c(rb), top: h.top };
  }
  function setVar(e, k, v) { if (e && e.style && e.style.setProperty) e.style.setProperty(k, v); }
  /* select / let go of a bubble on screen */
  function mark(id, on) { const e = $('#pr-b' + id); if (!e) return; if (e.classList) e.classList.toggle('pr-on', on); if (e.setAttribute) e.setAttribute('aria-pressed', String(on)); }
  /* a tap on a bubble (the scene's custom input). Returns what happened: 'on', 'off', 'wait' (a pair while the last one finishes), or the engine's answer. */
  function tap(R, id) {
    const P = R && R.pr; if (!P || R.over) return null;
    if (slotOf(P, id) < 0) return null;
    if (P.sel === id) { P.sel = null; mark(id, false); return 'off'; }
    if (P.sel === null || slotOf(P, P.sel) < 0) { P.sel = id; mark(id, true); AB.play('coin', 0.3); return 'on'; }
    const first = P.sel; P.sel = null;
    if (R.busy) { if (P.pend) P.pend.forEach(x => mark(x, false)); P.pend = [first, id]; mark(id, true); return 'wait'; }
    return send(R, first, id);
  }
  function send(R, idA, idB) {
    const c = choose(R, idA, idB); if (!c) { mark(idA, false); mark(idB, false); return null; }
    const res = R.ctx.answer(c.val);
    if (!res) { c.undo(); mark(idA, false); mark(idB, false); return null; }
    return res;
  }
  /* right: the pair flies together and pops into the target; with reduce motion it fades */
  function popPair(ctx, res) {
    const R = ctx.R, P = R.pr, L = P.last, rm = reduced();
    const ea = $('#pr-b' + L.a.id), eb = $('#pr-b' + L.b.id);
    [ea, eb].forEach(e => { if (e && e.classList) { e.classList.remove('pr-on', 'pr-in', 'pr-swap'); e.classList.add(rm ? 'pr-fade' : 'pr-go'); } });
    const n = rm ? 0 : Math.min(MAX_PARTS, 12 + 3 * (res.mult - 1));
    ctx.fx = { pop: 'hit', parts: n, fly: rm ? 0 : 2, pair: [L.a.v, L.b.v] };
    clear(R);
    const at = centres(L.i, L.j), fx = $('#pr-fx');
    if (!at) { if (fx) fx.innerHTML = ''; return null; }
    const mx = (at.a[0] + at.b[0]) / 2, my = (at.a[1] + at.b[1]) / 2;
    if (!rm) { setVar(ea, '--tx', Math.round(mx - at.a[0]) + 'px'); setVar(ea, '--ty', Math.round(my - at.a[1]) + 'px'); setVar(eb, '--tx', Math.round(mx - at.b[0]) + 'px'); setVar(eb, '--ty', Math.round(my - at.b[1]) + 'px'); }
    if (fx) fx.innerHTML = rm ? '' : burstHTML(mx, my, n, P.T, res.mult);
    const sg = $('#ab-stage'); const st = sg && sg.getBoundingClientRect ? sg.getBoundingClientRect().top : 0;
    return at.top - st + my;
  }
  /* wrong: the two bonk apart (with reduce motion they only flash), the partner the first one needed glows */
  function bonk(ctx) {
    const R = ctx.R, P = R.pr, L = P.last, rm = reduced(), need = P.T - L.a.v;
    const ea = $('#pr-b' + L.a.id), eb = $('#pr-b' + L.b.id);
    const at = rm ? null : centres(L.i, L.j);
    [[ea, 1], [eb, -1]].forEach(([e, s]) => {
      if (!e || !e.classList) return;
      e.classList.remove('pr-on', 'pr-in', 'pr-swap', 'pr-bonk'); void e.offsetWidth; e.classList.add('pr-bonk');
      if (at) { const dx = at.b[0] - at.a[0], dy = at.b[1] - at.a[1], d = Math.hypot(dx, dy) || 1; setVar(e, '--bx', (-s * dx / d * 14).toFixed(1) + 'px'); setVar(e, '--by', (-s * dy / d * 14).toFixed(1) + 'px'); }
    });
    const partner = P.slots.find(b => b && b.v === need && b.id !== L.a.id);
    let glow = null;
    if (partner) { glow = partner.id; const g = $('#pr-b' + partner.id); if (g && g.classList) { g.classList.remove('pr-glow'); void g.offsetWidth; g.classList.add('pr-glow'); } }
    else if (ea && ea.insertAdjacentHTML) ea.insertAdjacentHTML('beforeend', `<span class="pr-ghost" aria-hidden="true">${need}</span>`);
    ctx.fx = { pop: 'bonk', parts: 0, fly: 0, glow, need };
    ctx.later(() => { [ea, eb].forEach(e => { if (e && e.classList) e.classList.remove('pr-bonk'); }); const g = glow && $('#pr-b' + glow); if (g && g.classList) g.classList.remove('pr-glow'); const gh = ea && ea.querySelector && ea.querySelector('.pr-ghost'); if (gh && gh.remove) gh.remove(); }, ctx.T.reveal);
  }
  const scene = {
    stageCls: 'pr-scene', away: 600,
    back: () => back(),
    render(ctx, o) {
      const R = ctx.R, P = R.pr, T = MODE[R.cfg.mode].T; V.mood = 'happy';
      const slots = P ? P.slots.map((_, i) => (o.cd ? `<div class="pr-slot" id="pr-s${i}"></div>` : slotHTML(R, i))).join('') : '';
      return `<div class="pr-top"><span class="pr-owl" id="pr-owl" aria-hidden="true">${owlHTML('happy')}</span>
        <div class="pr-goal" id="pr-goal" aria-live="polite">${goalText(T)}</div></div>
        <div class="pr-grid pr-n${P ? P.n : N.full} pr-x${AB.multFor(R.streak)} pr-w${(R.level - 1) % 3}" id="pr-grid">${slots}<div class="pr-fx" id="pr-fx" aria-hidden="true"></div></div>`;
    },
    onStart(ctx) { build(ctx.R); },
    onRight(ctx, res) {
      const R = ctx.R, L = R.pr.last, T = R.pr.T;
      setSign(factText(L.a.v, L.b.v, T), 'pr-good'); ctx.bump('#pr-goal', 'pr-yes');
      setMood('cheer'); ctx.bump('#pr-owl', 'pr-hop');
      const y = popPair(ctx, res);
      return y == null ? {} : { floatY: Math.max(0, y - 40) };
    },
    onWrong(ctx) {
      const R = ctx.R, L = R.pr.last, T = R.pr.T;
      setSign(factText(L.a.v, T - L.a.v, T), 'pr-fix'); ctx.bump('#pr-goal', 'pr-no');
      setMood('think');
      bonk(ctx);
    },
    onWave(ctx, n) { ctx.bump('#pr-owl', 'pr-spin'); const g = $('#pr-grid'); if (g && g.classList) { g.classList.remove('pr-w0', 'pr-w1', 'pr-w2'); g.classList.add('pr-w' + ((n - 1) % 3)); } },
    onMult(ctx, m) { const g = $('#pr-grid'); if (g && g.classList) { ['pr-x1', 'pr-x2', 'pr-x3', 'pr-x4'].forEach(c => g.classList.remove(c)); g.classList.add('pr-x' + m); } },
    onItem(ctx) {
      const R = ctx.R, P = R.pr; if (!P) return;
      const ch = refill(R), rm = reduced();
      ch.fresh.forEach((i, k) => { const s = $('#pr-s' + i); if (s) s.innerHTML = slotInner(R, i, 'pr-in'); setVar(s && s.firstChild, '--in', (k % 2 ? 0.12 : 0) + 's'); });
      ch.swap.forEach(i => { const s = $('#pr-s' + i); if (s) s.innerHTML = slotInner(R, i, 'pr-swap'); });
      if (ch.fresh.length || rm) { const fx = $('#pr-fx'); if (fx) fx.innerHTML = ''; }
      setSign(goalText(P.T), ''); setMood('happy');
      if (P.pend) { const [a, b] = P.pend; P.pend = null; if (slotOf(P, a) >= 0 && slotOf(P, b) >= 0) send(R, a, b); else { mark(a, false); mark(b, false); } }
    },
    endIcons: () => `<span class="pr-endb" aria-hidden="true"><i class="pr-c1"></i><i class="pr-c3"></i></span>`,
  };

  /* ---------------- the selector: what it is, and Easy (one pair on a 3 x 3 board) ---------------- */
  function rangeHTML(c) {
    const m = MODE[c.mode], ex = { m10: '3 + 7', m20: '13 + 7', t100: '30 + 70', m100: '37 + 63' }[m.id];
    return `<div class="ab-rlab pr-how"><span class="pr-mini" aria-hidden="true"><i>${ex.split(' + ')[0]}</i><i>${ex.split(' + ')[1]}</i></span>Pop two bubbles that make ${m.T}</div>
      <button class="ab-easy pr-easy ${c.easy ? 'pr-eon' : ''}" data-act="pr-easy" aria-pressed="${c.easy}"><i></i>Easy: one pair to find</button>`;
  }
  function onAct(act, el, api) {
    if (act === 'pr-easy') { api.cfg.easy = !api.cfg.easy; api.redraw(); return; }
    if (act === 'pr-bub') { const R = api.round; if (R && R.pr) tap(R, +el.dataset.id); }
  }

  const ICON = art.mk(`<circle cx="34" cy="54" r="26" fill="#bfeaff"/><circle cx="34" cy="54" r="26" fill="none" stroke="#2a7de1" stroke-width="4"/><circle cx="25" cy="44" r="6" fill="#fff" opacity=".8"/>
    <circle cx="70" cy="40" r="22" fill="#ffd6ea"/><circle cx="70" cy="40" r="22" fill="none" stroke="#e0459b" stroke-width="4"/><circle cx="63" cy="32" r="5" fill="#fff" opacity=".8"/>
    <text x="34" y="64" text-anchor="middle" font-size="28" font-weight="700" fill="#1d3b6a" font-family="inherit">3</text><text x="70" y="49" text-anchor="middle" font-size="24" font-weight="700" fill="#7a1d4f" font-family="inherit">7</text>
    <g fill="#ffd93d"><circle cx="84" cy="76" r="4"/><circle cx="92" cy="66" r="3"/><circle cx="76" cy="86" r="3"/></g>`);

  AB.register({
    id: 'pr', name: 'Pair Pop', icon: ICON, color: ['#22c1c3', '#2a7de1'],
    modes: MODES.map(m => ({ id: m.id, label: m.label, sym: m.sym, color: m.color })),
    clean, label, rangeHTML, onAct,
    begin, makeItem, check, input: 'custom', easy: true,
    rightLabel: 'Pairs made', cls: c => 'pr-' + c.mode,
    lines: { title: { k: 'new_pr_title', t: NEW.new_pr_title }, mode: c => MODE_LINE[c.mode] },
    rec: c => ({ mode: c.mode, k: label(c) }),
    scene,
  });

  LG.pr = { MODES, MODE, N, NEW, MODE_LINE, MAX_PARTS, pairs, keyOf, clean, label, check, setup, build, refill, choose, clear, playPair, tap, validPairs, balanced, isDecoy, slotOf, scene,
    newRound: (cfg, p, now, r) => { const R = AB.newRound('pr', cfg, p, now, r); AB.nextItem(R, now); build(R); return R; } };
})(window.LG = window.LG || {});

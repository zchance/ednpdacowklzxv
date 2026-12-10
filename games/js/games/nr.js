/* Number Runner (game nr): an arcade drill of number sense in Ollie's Arcade, built on the shared engine (js/arcade.js, LG.arcade), which
   owns the clock, speed points, streaks, waves, the HUD, the end screen, tickets, saving and the ghost of the best round. This file has the
   items, the modes and the forest-path scene with its own input (lanes, swipes, arrow keys).
   - Modes (easy to harder): "Before & after" (What comes after 59? / before 60?, numbers to 20 or to 100, after, before or both),
     "Count by" (skip counting by 2, 5, 10, 3 or 4, forwards or backwards: "24, 28, 32, ?") and "Quick sums" (+, − or both, within 10 or 20).
     Each mode and its chips have their own best score. No Easy switch: there are always three gates.
   - A round: Ollie runs up a forest path with three lanes, and a row of three gates comes toward him, each carrying a number; the question
     sits on a banner at the top. She steers Ollie into the lane with the right gate: tap a lane (the middle one too), swipe left / right
     (swipe up: run through the gate in front), or the arrow keys (Up, Space or Enter: the gate in front). Ollie starts each row in the
     middle lane; any step or tap is his choice at once (from the middle a single step reaches either side), so there is never a half-way lane.
   - Speed: the gates take T.bonusMs (the engine's speed-bonus window, 5 s) to reach him, so moving early scores more. If they reach him
     with no lane chosen, it counts as wrong: the scene sends the engine a wrong value itself (ctx.answer(-1); the engine has no timeout).
   - Right: Ollie bursts through, the gate shatters into sparkles (at most 40 pieces), the path whooshes (a little speed boost) and Ollie
     cheers. Wrong: a soft bonk, Ollie squashes and dizzy stars circle his head for a moment, the right gate glows and the banner shows the
     answer. A wave makes the scenery run a little faster and changes the light (day, golden, dusk). At the end Ollie runs off up the path.
   - Reduce motion: no scrolling scenery, the gates simply appear (a thin bar under the banner shows the time they have left), lane changes
     are instant, no particles, no speed lines; hits and misses are fades and glows.
   - Ollie says only the game's name and the mode name (instructions, quiet when the child reads the questions); numbers are not read
     aloud (reading them is the drill). Saved on the player by the engine: p.arcade.nr = { last, music, best, rounds, facts, ghost }. */
(function (LG) {
  const { art } = LG, AB = LG.arcade;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const $ = s => document.querySelector(s);
  const NR = {};

  const MODES = ['ba', 'skip', 'sum'];
  const NAME = { ba: 'Before & after', skip: 'Count by', sum: 'Quick sums' };
  const SYM = { ba: '8 ?', skip: '2 4', sum: '+ −' };
  const STEPS = [2, 5, 10, 3, 4], SOPS = ['add', 'sub', 'mix'], SUMS = [10, 20], BAS = ['after', 'before', 'both'], UPTO = [20, 100];
  /* New spoken lines (tools/new-clips/nr.json): the game's name and one line per mode, all instructions (the engine marks them). */
  const NEW = { title: 'Number Runner!', ba: 'Before and after!', skip: 'Skip counting!', sum: "Let's do some quick sums!" };
  const line = k => ({ k: 'new_nr_' + k, t: NEW[k] });
  const T = AB.T, ARRIVE = T.bonusMs, GRACE = 150, S0 = 0.52, MAX_PARTS = 40, MISS = -1;
  const GX = [1 / 6, 1 / 2, 5 / 6];   // the lanes' centres, as a part of the road's width

  /* ---------------- choices ---------------- */
  function clean(c) {
    c = Object.assign({ mode: 'ba', step: 2, dir: 'f', sop: 'add', sum: 10, ba: 'after', upto: 20 }, c || {});
    if (!MODES.includes(c.mode)) c.mode = 'ba';
    c.step = STEPS.includes(+c.step) ? +c.step : 2;
    c.dir = c.dir === 'b' ? 'b' : 'f';
    c.sop = SOPS.includes(c.sop) ? c.sop : 'add';
    c.sum = SUMS.includes(+c.sum) ? +c.sum : 10;
    c.ba = BAS.includes(c.ba) ? c.ba : 'after';
    c.upto = UPTO.includes(+c.upto) ? +c.upto : 20;
    c.easy = false; return c;
  }
  const rangeKey = c => (c.mode === 'skip' ? c.step + ':' + c.dir : c.mode === 'sum' ? c.sop + ':' + c.sum : c.ba + ':' + c.upto);
  const bestKey = c => c.mode + ':' + rangeKey(c);
  function label(c) {
    if (c.mode === 'skip') return `Count by ${c.step}, ${c.dir === 'f' ? 'forwards' : 'backwards'}`;
    if (c.mode === 'sum') return `Quick sums: ${c.sop === 'add' ? '+' : c.sop === 'sub' ? '−' : '+ and −'} to ${c.sum}`;
    return `${c.ba === 'after' ? 'After' : c.ba === 'before' ? 'Before' : 'Before and after'}, to ${c.upto}`;
  }

  /* ---------------- items ----------------
     keys: 'ba:a:59' (what comes after 59), 'ba:b:60' (before 60), 'sk:4:f:24' (count by 4 forwards from 24: 24, 28, 32, ?),
     'sk:4:b:32' (backwards: 32, 28, 24, ?), 'sum:add:7:5', 'sum:sub:12:5'. A key names the question only; the gates are made fresh. */
  function baList(kind, upto) {
    const out = [];
    if (kind !== 'before') for (let n = 0; n < upto; n++) out.push({ key: 'ba:a:' + n, kind: 'ba', side: 'a', n, ans: n + 1, upto });
    if (kind !== 'after') for (let n = 1; n <= upto; n++) out.push({ key: 'ba:b:' + n, kind: 'ba', side: 'b', n, ans: n - 1, upto });
    return out;
  }
  function skipList(s, dir) {
    const out = [];
    if (dir === 'f') for (let a = 0; a + 3 * s <= 100; a += s) out.push({ key: `sk:${s}:f:${a}`, kind: 'skip', s, dir, seq: [a, a + s, a + 2 * s], ans: a + 3 * s });
    else for (let a = 3 * s; a <= 100; a += s) out.push({ key: `sk:${s}:b:${a}`, kind: 'skip', s, dir, seq: [a, a - s, a - 2 * s], ans: a - 3 * s });
    return out;
  }
  function sumList(sop, N) {
    const out = [];
    if (sop !== 'sub') for (let a = 1; a < N; a++) for (let b = 1; a + b <= N; b++) out.push({ key: `sum:add:${a}:${b}`, kind: 'sum', op: 'add', a, b, ans: a + b, N });
    if (sop !== 'add') for (let a = 1; a <= N; a++) for (let b = 1; b <= a; b++) out.push({ key: `sum:sub:${a}:${b}`, kind: 'sum', op: 'sub', a, b, ans: a - b, N });
    return out;
  }
  const memo = {};
  function pool(cfg) {
    const c = clean(cfg), k = bestKey(c);
    return memo[k] || (memo[k] = c.mode === 'skip' ? skipList(c.step, c.dir) : c.mode === 'sum' ? sumList(c.sop, c.sum) : baList(c.ba, c.upto));
  }
  /* The three gates: the right number and two plausible wrong ones, all different and never below 0.
     Count by: the count off by one step (one step too far; backwards: one step too far, or the last number shown when that would be
     below 0) and a near miss (one more or one less: counting by ones). Quick sums: one off, and the other operation's result or two off.
     Before & after: the other side (after 59: 58), and over a tens line the tens slip (after 59: 50; before 60: 50), else two or ten off. */
  function gatesOf(f, r = Math.random) {
    const a = f.ans, set = new Set([a]), add = n => { if (Number.isInteger(n) && n >= 0 && !set.has(n)) { set.add(n); return true; } return false; };
    const pm = d => (r() < 0.5 ? [a + d, a - d] : [a - d, a + d]);
    if (f.kind === 'skip') {
      add(f.dir === 'f' ? a + f.s : a - f.s >= 0 ? a - f.s : a + f.s);
      pm(1).some(add);
    } else if (f.kind === 'sum') {
      pm(1).some(add);
      const other = f.op === 'add' ? Math.abs(f.a - f.b) : f.a + f.b;
      if (!(other <= f.N && r() < 0.5 && add(other))) pm(2).some(add);
    } else {
      const n = f.n;
      if (f.side === 'a') { add(n - 1) || add(n + 2); if (!(n % 10 === 9 && add(n - 9))) shuffle([n + 2, n + 10, a + 2], r).some(add); }
      else { add(n + 1); if (!(n % 10 === 0 && add(n - 10))) shuffle([n - 2, n + 10, n - 10, n + 2], r).some(add); }
    }
    for (let d = 1; set.size < 3; d++) add(a + d);
    return shuffle(Array.from(set).slice(0, 3), r);
  }
  const promptText = f => (f.kind === 'ba' ? `What comes ${f.side === 'a' ? 'after' : 'before'} ${f.n}?` : f.kind === 'skip' ? `${f.seq.join(', ')}, ?` : `${f.a} ${f.op === 'add' ? '+' : '−'} ${f.b} = ?`);
  function build(f, r) {
    return Object.assign({}, f, { answer: f.ans, gates: gatesOf(f, r), prompt: esc(promptText(f)), input: 'custom' });
  }
  /* Before & after: a number at a tens line (59 → 60, before 60) comes up twice as often: it is the tricky one. */
  const tensW = f => (f.kind === 'ba' && ((f.side === 'a' && f.n % 10 === 9) || (f.side === 'b' && f.n % 10 === 0)) ? 2 : 1);
  function makeItem(ctx) { return build(ctx.pick(ctx.R.list, tensW), ctx.r); }
  function begin(R) { R.list = pool(R.cfg); }

  /* ---------------- the scene: a forest path, three lanes, gates coming toward Ollie ---------------- */
  const V = { lane: 1, done: false, miss: false, mood: 'happy', swAt: 0, sw: null };
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));
  const speedOf = R => Math.max(1.4, 2.6 - 0.2 * ((R.level || 1) - 1)).toFixed(2) + 's';   // the scenery runs a little faster each wave
  const lightOf = R => ((R.level || 1) - 1) % 3;                                          // day, golden, dusk
  /* the gates' scale on their way in: an even run toward the eye (1/scale falls evenly), from S0 to 1 over ARRIVE ms (css: nrCome) */
  const scaleAt = el => { const f = Math.max(0, Math.min(1, el / ARRIVE)); return 1 / (1 / S0 - (1 / S0 - 1) * f); };
  const SPARK = ['#ffd93d', '#ff4fa3', '#4dd4ff', '#9be15d', '#ff9f43', '#b79bff'];
  const TREE = [
    '<rect x="44" y="60" width="12" height="38" rx="4" fill="#8a5a3c"/><circle cx="50" cy="40" r="30" fill="#3fae5a"/><circle cx="36" cy="50" r="18" fill="#2f9a4c"/><circle cx="62" cy="30" r="12" fill="#6fd17f" opacity=".7"/>',
    '<rect x="45" y="70" width="10" height="28" rx="3" fill="#7a4d31"/><path d="M50 4L80 50H64L86 80H14L36 50H20z" fill="#2f8f5b"/><path d="M50 4L64 26H44z" fill="#5fc27f" opacity=".7"/>',
    '<circle cx="30" cy="74" r="22" fill="#3fae5a"/><circle cx="66" cy="72" r="24" fill="#34a052"/><circle cx="24" cy="64" r="5" fill="#ff7fa0"/><circle cx="70" cy="60" r="5" fill="#ffd93d"/><circle cx="52" cy="80" r="5" fill="#fff"/>',
  ];
  const svg = (inner, vb, cls) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
  /* the movers: trees and bushes beside the path and pebbles on the lane lines; each one runs toward the eye from the far end (css: nrScen) */
  const MOVERS = [
    [-0.16, 0, 0], [-0.34, 0.33, 1], [-0.2, 0.66, 2], [1.16, 0.17, 1], [1.32, 0.5, 0], [1.2, 0.83, 2],
  ];
  const movers = () => MOVERS.map(([x, k, t]) => `<i class="nr-mv nr-tree" style="--tx:${x};--k:${k}">${svg(TREE[t], '0 0 100 100', 'nr-svg')}</i>`).join('')
    + [[1 / 3, 0.1], [2 / 3, 0.35], [1 / 3, 0.6], [2 / 3, 0.85]].map(([x, k]) => `<i class="nr-mv nr-peb" style="--tx:${x.toFixed(4)};--k:${k}"></i>`).join('');
  const roadSVG = () => svg(`<polygon points="49.2,28 50.8,28 106,100 -6,100" fill="#e3c08a"/><polygon points="49.5,28 50.5,28 99,100 1,100" fill="#f0d3a0"/>
    <path d="M49.77 28L33.33 100M50.23 28L66.67 100" fill="none" stroke="#fff6dc" stroke-width="3" stroke-dasharray="6 7" vector-effect="non-scaling-stroke"/>`, '0 0 100 100', 'nr-roadsvg" preserveAspectRatio="none');
  const hillsSVG = () => svg('<path d="M0 40Q8 14 18 30Q26 8 38 28Q48 12 58 30Q68 6 80 28Q90 14 100 34V40z" fill="#5aa86a"/><path d="M0 40Q12 26 24 36Q40 22 56 36Q72 24 86 36Q94 30 100 38V40z" fill="#4a9a5c"/>', '0 0 100 40', 'nr-hills" preserveAspectRatio="none');
  const SPEED = Array.from({ length: 8 }, (_, i) => `<i style="--a:${-70 + i * 20}deg;--d:${(i % 3) * 0.06}s"></i>`).join('');
  const lanesLabel = v => `Run through the gate with ${v}`;
  function bannerInner(f) {
    if (!f) return '';
    const q = '<i class="nr-ans" id="nr-ans">?</i>';
    if (f.kind === 'ba') return `<small class="nr-lab">What comes ${f.side === 'a' ? 'after' : 'before'}?</small><span class="nr-q">${f.side === 'a' ? `${f.n}<em class="nr-arr">→</em>${q}` : `${q}<em class="nr-arr">→</em>${f.n}`}</span>`;
    if (f.kind === 'skip') return `<small class="nr-lab">${f.dir === 'f' ? `Count by ${f.s} →` : `← Count back by ${f.s}`}</small><span class="nr-q">${f.seq.join(', ')}, ${q}</span>`;
    return `<small class="nr-lab">Quick sum</small><span class="nr-q">${f.a} ${f.op === 'add' ? '+' : '−'} ${f.b} = ${q}</span>`;
  }
  /* the row of gates (its approach is a CSS animation started with a negative delay at the time the row has been showing, so a redraw or
     coming back to the app keeps it in step with the clock) and the three lane buttons over the path */
  function hostHTML(R) {
    const f = R.f; if (!f) return '';
    const el = Math.max(0, (R.paused || Date.now()) - R.shown);
    const gates = f.gates.map((v, i) => `<div class="nr-gate nr-c${i}" id="nr-g${i}" data-v="${v}" style="--gx:${GX[i].toFixed(4)}"><i class="nr-post nr-pl"></i><i class="nr-post nr-pr"></i><i class="nr-tape"></i><b class="nr-sign">${v}</b><span class="nr-burst" id="nr-b${i}"></span></div>`).join('');
    return `<div class="nr-gates" id="nr-gates" style="--dl:-${el}ms;--dur:${ARRIVE}ms">${gates}</div>
      <div class="nr-lanes" role="group" aria-label="Lanes">${f.gates.map((v, i) => `<button class="nr-lane" data-act="nr-lane" data-l="${i}" aria-label="${lanesLabel(v)}"></button>`).join('')}</div>`;
  }
  const ollieHTML = mood => art.mascot(mood);
  function setMood(m) { if (V.mood === m) return; V.mood = m; const o = $('#nr-ollie'); if (o) o.innerHTML = ollieHTML(m); }
  function place() { const r = $('#nr-runner'); if (r && r.style && r.style.setProperty) r.style.setProperty('--ln', String(V.lane)); }
  function setWorld(R) {
    const w = $('#nr-world'); if (!w) return;
    if (w.style && w.style.setProperty) w.style.setProperty('--spd', speedOf(R));
    if (w.classList) { [0, 1, 2].forEach(i => w.classList.remove('nr-l' + i)); w.classList.add('nr-l' + lightOf(R)); }
  }
  /* the burst where a gate shatters: shards and sparkles (none with reduce motion) */
  function burstHTML(n, mult) {
    let h = '<i class="nr-ring"></i>';
    for (let k = 0; k < n; k++) { const st = k % 3 === 2; h += `<b class="nr-sp${st ? ' nr-st' : ''}" style="--a:${Math.round(k * 360 / n + (k % 2) * 11)}deg;--r:${(st ? 1.6 : 1.1) + ((k * 7) % 5) * 0.12}em;--c:${SPARK[(k + mult) % 6]}"></b>`; }
    return h;
  }
  const reset = () => { V.lane = 1; V.done = false; V.miss = false; };
  const live = R => !!(R && LG.app && LG.app.screen === 'ab' && AB.current === 'nr' && AB.view === 'play' && AB.round === R);

  /* ---------------- input: a lane tap, a swipe, an arrow key. Every move is the choice. ---------------- */
  function go(R, lane) {
    if (!live(R) || R.busy || R.over || V.done || !R.f) return null;
    V.lane = lane; V.done = true; V.miss = false; place();
    const res = R.ctx.answer(R.f.gates[lane]);
    if (!res) V.done = false;
    return res;
  }
  const step = d => { const R = AB.round; if (!live(R) || V.done) return null; const l = Math.max(0, Math.min(2, V.lane + d)); return l === V.lane ? null : go(R, l); };
  const ahead = () => go(AB.round, V.lane);
  function key(k) {
    if (k === 'ArrowLeft') { step(-1); return true; }
    if (k === 'ArrowRight') { step(1); return true; }
    if (k === 'ArrowUp' || k === ' ' || k === 'Spacebar' || k === 'Enter') { ahead(); return true; }
    return false;
  }
  /* a swipe: left / right steps a lane, up runs through the gate in front; a short drag is a tap (the lane button takes it) */
  function swipe(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy); if (Math.max(ax, ay) < 30) return false;
    V.swAt = Date.now();
    if (ax >= ay) step(dx > 0 ? 1 : -1); else if (dy < 0) ahead();
    return true;
  }
  function onAct(act, el, api) {
    const c = api.cfg;
    switch (act) {
      case 'nr-lane': if (Date.now() - V.swAt < 400) return; if (api.round) go(api.round, +el.dataset.l); return;
      case 'nr-step': c.step = +el.dataset.n; break;
      case 'nr-dir': c.dir = el.dataset.n; break;
      case 'nr-sop': c.sop = el.dataset.n; break;
      case 'nr-sum': c.sum = +el.dataset.n; break;
      case 'nr-ba': c.ba = el.dataset.n; break;
      case 'nr-upto': c.upto = +el.dataset.n; break;
      default: return;
    }
    api.redraw(); api.play('coin', 0.35);
  }
  const playing = () => LG.app && LG.app.screen === 'ab' && AB.current === 'nr' && AB.view === 'play';
  document.addEventListener('keydown', e => { if (playing() && key(e.key) && e.preventDefault) e.preventDefault(); });
  const onStage = t => !!(t && t.closest && t.closest('#ab-stage'));
  document.addEventListener('pointerdown', e => { V.sw = playing() && onStage(e.target) ? { x: e.clientX, y: e.clientY } : null; });
  document.addEventListener('pointerup', e => { const s = V.sw; V.sw = null; if (s && playing()) swipe(e.clientX - s.x, e.clientY - s.y); });
  document.addEventListener('pointercancel', () => { V.sw = null; });

  /* ---------------- the scene's hooks ---------------- */
  function timeout(ctx) {
    V.done = true; V.miss = true;
    const res = ctx.answer(MISS);   // no lane chosen when the gates arrive: a wrong answer, sent by the scene itself
    if (!res) { V.done = false; V.miss = false; }
    return res;
  }
  const scene = {
    stageCls: 'nr-stage', away: 550,
    render(ctx, o) {
      const R = ctx.R, cd = o.cd; if (cd) reset();
      V.mood = 'happy';
      return `<div class="nr-world nr-l${lightOf(R)}" id="nr-world" style="--spd:${speedOf(R)}">
        <i class="nr-sun" aria-hidden="true"></i>${hillsSVG()}
        <div class="nr-road">${roadSVG()}<div class="nr-scen" aria-hidden="true">${movers()}</div>
          <div class="nr-speed" aria-hidden="true">${SPEED}</div>
          <div class="nr-host" id="nr-host">${cd ? '' : hostHTML(R)}</div>
          <div class="nr-runner" id="nr-runner" style="--ln:${V.lane}" aria-hidden="true"><i class="nr-shadow"></i><div class="nr-bob"><div class="nr-ollie" id="nr-ollie">${ollieHTML('happy')}</div></div>
            <span class="nr-dizzy"><i></i><i></i><i></i></span></div>
        </div>
        <div class="nr-banner ${cd ? 'nr-off' : ''}" id="nr-banner" aria-live="polite">${cd ? '' : bannerInner(R.f)}</div>
        <div class="nr-timer" aria-hidden="true"><i id="nr-tfill" style="--f:1"></i></div></div>`;
    },
    onStart(ctx) { reset(); setWorld(ctx.R); },
    onItem(ctx, o) {
      const R = ctx.R; reset();
      if (R.f && R.f.gates) R.f.gates = shuffle(R.f.gates);   // a missed item that comes back has its gates in new lanes
      const host = $('#nr-host'); if (host) host.innerHTML = hostHTML(R);
      const b = $('#nr-banner'); if (b) { b.innerHTML = bannerInner(R.f); if (b.classList) b.classList.remove('nr-off'); ctx.bump('#nr-banner', 'nr-new'); }
      const r = $('#nr-runner'); if (r && r.classList) r.classList.remove('nr-dash', 'nr-bonk', 'nr-dizzy-on', 'nr-huh', 'nr-yay');
      place(); setMood('happy');
      const tf = $('#nr-tfill'); if (tf && tf.style && tf.style.setProperty) tf.style.setProperty('--f', '1');
      if (o && o.wasWave) setWorld(R);
    },
    onRight(ctx, res) {
      const f = res.f, rm = ctx.reduced(), n = rm ? 0 : Math.min(MAX_PARTS, 16 + 4 * res.mult), gi = f.gates.indexOf(f.answer);
      ctx.fx = { inv: 'hit', parts: n, coins: 0, shake: false, laser: 0, lane: gi };
      const row = $('#nr-gates'); if (row) { if (row.style && row.style.setProperty) row.style.setProperty('--s0', scaleAt(Date.now() - ctx.R.shown).toFixed(3)); if (row.classList) row.classList.add('nr-pass'); }
      f.gates.forEach((v, i) => { const g = $('#nr-g' + i); if (g && g.classList) g.classList.add(i === gi ? 'nr-hit' : 'nr-gone'); });
      const bu = $('#nr-b' + gi); if (bu) bu.innerHTML = rm ? '' : burstHTML(n, res.mult);
      const a = $('#nr-ans'); if (a) { a.textContent = f.answer; a.className = 'nr-ans nr-ok'; }
      setMood('cheer'); ctx.bump('#nr-runner', 'nr-dash'); if (!rm) ctx.bump('#nr-world', 'nr-boost');
      const sg = $('#ab-stage'), h = sg && sg.getBoundingClientRect ? sg.getBoundingClientRect().height : 0;
      return h ? { floatY: h * 0.36 } : {};
    },
    onWrong(ctx, res) {
      const f = res.f, gi = f.gates.indexOf(f.answer), miss = V.miss;
      ctx.fx = { inv: 'fizzle', parts: 0, coins: 0, shake: false, laser: 0, lane: miss ? -1 : V.lane };
      const row = $('#nr-gates'); if (row) { if (row.style && row.style.setProperty) row.style.setProperty('--s0', scaleAt(Date.now() - ctx.R.shown).toFixed(3)); if (row.classList) row.classList.add('nr-stop'); }
      const g = $('#nr-g' + gi); if (g && g.classList) g.classList.add('nr-glow');
      if (!miss) { const w = $('#nr-g' + V.lane); if (w && w.classList) w.classList.add('nr-fizzle'); }
      const a = $('#nr-ans'); if (a) { a.textContent = f.answer; a.className = 'nr-ans nr-fix'; }
      setMood('think');
      if (miss) ctx.bump('#nr-runner', 'nr-huh');
      else { ctx.bump('#nr-runner', 'nr-bonk'); const r = $('#nr-runner'); if (r && r.classList) r.classList.add('nr-dizzy-on'); }
    },
    onWave(ctx) { setWorld(ctx.R); ctx.bump('#nr-runner', 'nr-yay'); },
    tick(ctx, now) {
      const R = ctx.R; if (!R.f || V.done) return;
      const el = now - R.shown;
      const tf = $('#nr-tfill'); if (tf && tf.style && tf.style.setProperty) tf.style.setProperty('--f', Math.max(0, 1 - el / ARRIVE).toFixed(3));
      if (el >= ARRIVE + GRACE && AB.timeLeft(R, now) > 0) timeout(ctx);   // the round's own end comes first
    },
    onResume(ctx) { if (V.done) return; const host = $('#nr-host'); if (host) host.innerHTML = hostHTML(ctx.R); },   // the gates pick up where they were
  };

  /* ---------------- the selector's chips (pictures as well as words, for a child who does not read yet) ---------------- */
  function rangeHTML(c) {
    const chip = (act, n, on, lab, aria) => `<button class="ab-chip ${on ? 'on' : ''}" data-act="${act}" data-n="${n}" aria-pressed="${on}"${aria ? ` aria-label="${aria}"` : ''}>${lab == null ? n : lab}</button>`;
    const row = (lab, chips) => `<div class="nr-row"><span class="ab-rlab nr-rlab">${lab}</span><div class="ab-chips">${chips}</div></div>`;
    if (c.mode === 'skip') return row('Count by', STEPS.map(n => chip('nr-step', n, c.step === n)).join(''))
      + row('Which way', chip('nr-dir', 'f', c.dir === 'f', '1 2 3 →', 'Forwards') + chip('nr-dir', 'b', c.dir === 'b', '← 3 2 1', 'Backwards'));
    if (c.mode === 'sum') return row('Sums', chip('nr-sop', 'add', c.sop === 'add', '+', 'Adding') + chip('nr-sop', 'sub', c.sop === 'sub', '−', 'Taking away') + chip('nr-sop', 'mix', c.sop === 'mix', '+ −', 'Both'))
      + row('Up to', SUMS.map(n => chip('nr-sum', n, c.sum === n)).join(''));
    return row('Which', chip('nr-ba', 'after', c.ba === 'after', '8 → ?', 'After') + chip('nr-ba', 'before', c.ba === 'before', '? → 8', 'Before') + chip('nr-ba', 'both', c.ba === 'both', '? 8 ?', 'Both'))
      + row('Up to', UPTO.map(n => chip('nr-upto', n, c.upto === n)).join(''));
  }

  /* ---------------- registering with Ollie's Arcade ---------------- */
  const ICON = art.mk(`<path d="M42 34h16l30 62H12z" fill="#f0d3a0"/><path d="M50 40v52" fill="none" stroke="#fff6dc" stroke-dasharray="6 6"/>
    <rect x="18" y="24" width="10" height="52" rx="4" fill="#8a5a3c"/><rect x="72" y="24" width="10" height="52" rx="4" fill="#8a5a3c"/>
    <path d="M28 62h44" fill="none" stroke="#ff4fa3" stroke-width="6"/><rect x="10" y="6" width="80" height="34" rx="10" fill="#fffdf4"/>
    <text x="50" y="33" text-anchor="middle" font-size="26" font-weight="700" fill="#2f8f5b" stroke="none">10</text>`);
  const MODE_COL = { ba: ['#14b8a6', '#0d8a7c'], skip: ['#ff7a1a', '#d0560a'], sum: ['#8a5cf6', '#6339d0'] };
  AB.register({
    id: 'nr', name: 'Number Runner', icon: ICON, color: ['#2fbf71', '#1c6fd0'],
    modes: MODES.map(m => ({ id: m, label: NAME[m], sym: SYM[m], color: MODE_COL[m] })),
    clean, bestKey, label, rangeHTML, onAct,
    begin, makeItem, input: 'custom', easy: false,
    rightLabel: 'Gates right', T: { rightPause: 420 },
    lines: { title: line('title'), mode: c => line(c.mode) },
    rec: c => ({ mode: c.mode, k: label(c) }),
    scene,
  });

  Object.assign(NR, { NEW, line, MODES, STEPS, SOPS, SUMS, BAS, UPTO, ARRIVE, GRACE, MISS, MAX_PARTS, S0, clean, bestKey, rangeKey, label, pool, gatesOf, build, promptText, makeItem, tensW, scaleAt,
    key, swipe, step, ahead, go, bannerInner, hostHTML, rangeHTML, scene });
  Object.defineProperties(NR, { lane: { get: () => V.lane }, done: { get: () => V.done }, missed: { get: () => V.miss } });
  LG.nr = NR;
})(window.LG = window.LG || {});

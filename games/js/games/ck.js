/* Clock Dash (game ck): an Ollie's Arcade drill for telling the time on a clock with hands. Built on the shared arcade engine (js/arcade.js,
   LG.arcade), which owns the clock, scoring, waves, the HUD, the choice pad, the end screen, tickets, saving and the ghost of the best round.
   - Modes (each with its own best score): O'clock and half past (3:00, 3:30), Quarter past and to (3:15, 3:45), 5 minutes (3:25),
     Any minute (3:27; the clock gets its minute marks), and Which clock? (the reverse: the digital time is shown, she picks the right clock
     out of 4 small clocks, at 5-minute times).
   - The clocks are the app's own drawing (LG.mq.D.clock, as in Math Trail; the same face as Clock Detective): the short hand sits between
     the hours as the minutes go by (at 3:30 it is halfway from 3 to 4).
   - The three wrong choices are the classic mistakes: the hands read the other way round (3:30 read as 6:15), the hour read as the next or
     the previous hour near the half (3:45 read as 4:45), the number the long hand points to read as minutes (3:15 read as 3:03; 3:00 as
     3:12) and 5-minute steps miscounted (3:25 as 3:20 or 3:30), and quarter past mixed up with quarter to. The modes with round minutes
     prefer wrong choices with round minutes too. There is no a.m. or p.m. Every item has exactly one right answer.
   - Adaptive (the engine): each time is its own key ('3:30'; the reverse mode 'w:3:30'), so missed or slow times come back more often.
   - The scene: a cuckoo clock on the wall. Right: the hands spin a happy full turn, Ollie pops out of the little door with a tick-tock
     ding, a few sparkles. Wrong: the clock wobbles and the right digital time appears under it for a moment (the reverse: the picked
     clock wobbles and shows what it really says, the right one lights up). The pendulum swings faster as the streak grows; a wave makes
     Ollie pop out and wave. Reduce motion: no spin, no wobble, no swing, no sparkles: simple fades.
   - Ollie says the game's name and the mode (instructions: quiet when the child reads the questions). Times are never read aloud:
     reading the clock is the drill.
   Saved on the player (the engine): p.arcade.ck = { last: { mode, easy }, music, best: { oh: 3400, ... }, rounds, facts: { '3:30': stats }, ghost }. */
(function (LG) {
  const { art } = LG, AB = LG.arcade;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const INK = '#3b2f63';

  const MODES = ['oh', 'qt', 'five', 'any', 'which'];
  const NAME = { oh: "O'clock and half past", qt: 'Quarter past and to', five: '5 minutes', any: 'Any minute', which: 'Which clock?' };
  const SYM = { oh: '3:30', qt: '3:15', five: '3:25', any: '3:27', which: '?' };
  const COL = { oh: ['#2fbf71', '#1d8f50'], qt: ['#2f9bff', '#1c6fd0'], five: ['#ff7a1a', '#d0560a'], any: ['#e0459b', '#b02a74'], which: ['#8a5cf6', '#6339d0'] };
  /* New spoken lines (tools/new-clips/ck.json): the name and one line per mode, all instructions. */
  const NEW = { title: 'Clock Dash', oh: "O'clock and half past!", qt: 'Quarter past and quarter to!', five: 'Five minutes!', any: 'Any minute!', which: 'Which clock shows the time?' };
  const line = k => ({ k: 'new_ck_' + k, t: NEW[k] });

  /* ---------------- times ---------------- */
  const pad = m => String(m).padStart(2, '0');
  const lab = (h, m) => `${h}:${pad(m)}`;
  const parse = s => { const x = /^(\d{1,2}):(\d\d)$/.exec(String(s)); return x ? [+x[1], +x[2]] : null; };
  const nx = h => (h % 12) + 1, pv = h => ((h + 10) % 12) + 1;
  const valid = (h, m) => Number.isInteger(h) && Number.isInteger(m) && h >= 1 && h <= 12 && m >= 0 && m <= 59;
  /* the minutes of a mode */
  const MINS = { oh: [0, 30], qt: [15, 45], five: Array.from({ length: 12 }, (_, i) => i * 5), any: Array.from({ length: 60 }, (_, i) => i) };
  MINS.which = MINS.five;
  const inMode = (mode, m) => MINS[mode].includes(m);
  /* wrong choices that look like the mode: o'clock/half past keep to :00 and :30, quarters to the quarters, 5 minutes to 5-minute times */
  const PREF = { oh: m => m % 30 === 0, qt: m => m % 15 === 0, five: m => m % 5 === 0, which: m => m % 5 === 0, any: () => true };
  const memo = {};
  function pool(mode) {
    if (memo[mode]) return memo[mode];
    const out = [];
    for (let h = 1; h <= 12; h++) MINS[mode].forEach(m => out.push({ key: (mode === 'which' ? 'w:' : '') + lab(h, m), h, m }));
    return (memo[mode] = out);
  }
  /* The likely wrong readings of h:m, most classic first. Each is [h, m, why]. */
  function mistakes(h, m) {
    const a = [], b = [];
    /* the hands read the other way round: the long hand's number as the hour, the short hand's number as minutes */
    a.push([Math.floor(m / 5) || 12, (h % 12) * 5, 'swap']);
    /* the hour read as the next or the previous hour near the half (the short hand has moved on toward the next number) */
    if (m >= 30) { a.push([nx(h), m, 'next']); b.push([pv(h), m, 'prev']); }
    else if (m > 0) { a.push([pv(h), m, 'prev']); b.push([nx(h), m, 'next']); }
    else { b.push([nx(h), m, 'next'], [pv(h), m, 'prev']); }
    /* the number the long hand points to read as minutes (the 3 as 3 minutes, not 15; on the 12 as 12) */
    a.push([h, m === 0 ? 12 : Math.floor(m / 5), 'num']);
    /* quarter past and quarter to mixed up; o'clock and half past mixed up */
    if (m === 15 || m === 45) a.push([h, 60 - m, 'quarter']);
    if (m === 0 || m === 30) a.push([h, 30 - m, 'half']);
    /* 5-minute steps miscounted by one */
    b.push([h, m + 5, 'step'], [h, m - 5, 'step']);
    return { a, b };
  }
  /* Three wrong choices for h:m in a mode: all different, never the answer, the classic mistakes first (shuffled within each tier) */
  function distractors(h, m, mode, r = Math.random) {
    const { a, b } = mistakes(h, m), pref = PREF[mode] || PREF.any;
    const far = [[h, (m + 15) % 60, 'far'], [h, (m + 30) % 60, 'far'], [((h + 1) % 12) + 1, m, 'far'], [((h + 8) % 12) + 1, m, 'far'], [h, (m + 10) % 60, 'far'], [h, (m + 50) % 60, 'far']];
    const tiers = [a.filter(x => pref(x[1])), b.filter(x => pref(x[1])), far.filter(x => pref(x[1])), a.filter(x => !pref(x[1])), b.filter(x => !pref(x[1])), far];
    const seen = new Set([lab(h, m)]), out = [];
    tiers.forEach(t => shuffle(t, r).forEach(([x, y, why]) => { if (out.length < 3 && valid(x, y) && !seen.has(lab(x, y))) { seen.add(lab(x, y)); out.push([x, y, why]); } }));
    return out;
  }

  /* ---------------- items ---------------- */
  function clean(c) {
    c = Object.assign({ mode: 'oh', easy: false }, c || {});
    if (!MODES.includes(c.mode)) c.mode = 'oh';
    c.easy = false; return c;
  }
  function begin(R) { R.list = pool(R.cfg.mode); }
  function makeItem(ctx) {
    const R = ctx.R, mode = R.cfg.mode, f = ctx.pick(R.list), { h, m } = f;
    const wrong = distractors(h, m, mode, R.r), opts = shuffle([[h, m, 'ok']].concat(wrong), R.r);
    const it = { key: f.key, h, m, mode, answer: lab(h, m), why: {}, prompt: lab(h, m) };
    opts.forEach(([x, y, w]) => { it.why[lab(x, y)] = w; });
    if (mode === 'which') { it.input = 'custom'; it.opts = opts.map(([x, y]) => [x, y]); }
    else { it.input = 'choices'; it.choices = opts.map(([x, y]) => lab(x, y)); }
    return it;
  }
  const check = (f, v) => String(v) === f.answer;

  /* ---------------- drawings ---------------- */
  const at = (deg, r) => { const a = deg * Math.PI / 180; return [+(50 + r * Math.sin(a)).toFixed(2), +(50 - r * Math.cos(a)).toFixed(2)]; };
  /* the minute marks between the numbers (Any minute), on the same face: the hour marks run 41.5 to 39 */
  const MARKS = Array.from({ length: 60 }, (_, i) => (i % 5 ? `<path d="M${at(i * 6, 41.5).join(' ')}L${at(i * 6, 39.6).join(' ')}" stroke="${INK}" stroke-width=".7"/>` : '')).join('');
  /* the app's own clock face (LG.mq.D.clock: Math Trail; the hour hand moves on with the minutes) */
  function face(h, m, marks) {
    const s = LG.mq.D.clock(h, m);
    return marks ? s.replace('<path class="mq-mh"', MARKS + '<path class="mq-mh"') : s;
  }
  const digital = (h, m) => LG.mq.D.digital(h, m);
  /* the cuckoo clock's case: a roof with a little door (Ollie lives behind it), the case, and a pendulum underneath */
  /* (viewBox 120 x 172: roof 0-44 with the door at 49-71 x 20-40, the case 38-144, the face sits over 41-141, the pendulum hangs from 142) */
  const CASE = art.mk(`<g class="ck-pend"><path d="M60 138V160" stroke="#8a5a3c" stroke-width="3"/><circle cx="60" cy="162" r="8" fill="#ffd93d" stroke="#c28c00" stroke-width="2"/></g>
    <rect x="5" y="38" width="110" height="106" rx="16" fill="#b5652f" stroke="#8a4f26" stroke-width="3"/>
    <path d="M60 2L117 44H3z" fill="#c8743c" stroke="#8a4f26" stroke-width="3" stroke-linejoin="round"/><path d="M17 41L60 10l43 31" fill="none" stroke="#e8a06a" stroke-width="3"/>
    <rect x="49" y="20" width="22" height="20" rx="9" fill="#5a3418"/><rect class="ck-shut" x="49" y="20" width="22" height="20" rx="9" fill="#a8622f" stroke="#8a4f26" stroke-width="2"/>`, '0 0 120 172', 'ck-case');
  const BIRD = () => art.mascot('cheer');
  /* a few sparkles around the clock on a right answer (none with reduce motion) */
  const SPARK = ['#ffd93d', '#ff4fa3', '#4dd4ff', '#9be15d', '#ff9f43', '#b79bff'], MAX_PARTS = 12;
  const sparks = n => Array.from({ length: n }, (_, k) => `<b style="--a:${Math.round(k * 360 / n)}deg;--c:${SPARK[k % 6]}"></b>`).join('');

  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));
  /* the reverse mode's four clocks: buttons that send their time */
  const optHTML = f => (f.opts || []).map(([h, m], i) => `<button class="ck-opt ck-o${i}" data-act="ck-pick" data-v="${lab(h, m)}" aria-label="Clock ${i + 1}"><span class="ck-oface">${face(h, m, false)}</span><span class="ck-olab">${lab(h, m)}</span></button>`).join('');
  function sceneHTML(ctx, cd) {
    const R = ctx.R, f = cd ? null : R.f;
    if (R.cfg.mode === 'which') {
      return `<div class="ck-rev" id="ck-host"><div class="ck-signw"><div class="ck-sign" id="ck-sign">${f ? digital(f.h, f.m) : digital(12, 0)}</div><span class="ck-bird" id="ck-bird" aria-hidden="true">${BIRD()}</span></div>
        <div class="ck-opts" id="ck-opts" role="group" aria-label="Pick the clock">${f ? optHTML(f) : ''}</div><div class="ck-fx" id="ck-fx" aria-hidden="true"></div></div>`;
    }
    const h = f ? f.h : 12, m = f ? f.m : 0;
    return `<div class="ck-wallw"><div class="ck-house x${AB.multFor(R.streak)}" id="ck-house">${CASE}<span class="ck-bird" id="ck-bird" aria-hidden="true">${BIRD()}</span>
      <div class="ck-face in" id="ck-face" role="img" aria-label="A clock">${face(h, m, R.cfg.mode === 'any')}</div>
      <div class="ck-fix" id="ck-fix" aria-live="polite"></div><div class="ck-fx" id="ck-fx" aria-hidden="true"></div></div></div>`;
  }
  /* the next item: a new face (forward) or a new sign and four new clocks (reverse); Ollie's pop keeps going */
  function showItem(ctx) {
    const R = ctx.R, f = R.f; if (!f) return;
    if (R.cfg.mode === 'which') {
      const s = $('#ck-sign'); if (s) s.innerHTML = digital(f.h, f.m);
      const o = $('#ck-opts'); if (o) o.innerHTML = optHTML(f);
      ctx.bump('#ck-sign', 'in');
    } else {
      const fc = $('#ck-face'); if (fc) { fc.innerHTML = face(f.h, f.m, R.cfg.mode === 'any'); if (fc.classList) fc.classList.remove('ck-yay'); }
      ctx.bump('#ck-face', 'in');
      const fx = $('#ck-fix'); if (fx) { fx.textContent = ''; fx.className = 'ck-fix'; }
      const hs = $('#ck-house'); if (hs && hs.classList) hs.classList.remove('ck-wob');
    }
  }
  const choiceEl = v => $(`.ab-choice[data-v="${v}"]`);
  const optEl = v => $(`.ck-opt[data-v="${v}"]`);
  /* right: tick, tock, ding; the hands spin a full turn; Ollie pops out of the door */
  function cheer(ctx, res) {
    const rm = reduced(), n = rm ? 0 : Math.min(MAX_PARTS, 6 + 2 * res.mult);
    ctx.fx = { inv: 'hit', parts: n, coins: 0, shake: false, laser: 0 };
    ctx.play('tick', 0.5); ctx.later(() => ctx.play('tick', 0.35), 170); ctx.later(() => ctx.play('coin', 0.5), 340);
    const f = res.f, which = f.mode === 'which';
    const el = which ? optEl(f.answer) : $('#ck-face');
    if (el && el.classList) el.classList.add('ck-yay');
    if (!which) { const b = choiceEl(f.answer); if (b && b.classList) b.classList.add('ck-ok'); }
    ctx.bump('#ck-bird', 'pop'); if (!which) ctx.bump('#ck-house', 'ck-open');
    const fx = $('#ck-fx'); if (fx) fx.innerHTML = n ? `<span class="ck-burst">${sparks(n)}</span>` : '';
  }
  /* wrong: the clock wobbles, then the right time shows under it for a moment */
  function oops(ctx, res) {
    ctx.fx = { inv: 'fizzle', parts: 0, coins: 0, shake: false, laser: 0 };
    const f = res.f, fx = $('#ck-fx'); if (fx) fx.innerHTML = '';
    if (f.mode === 'which') {
      const w = optEl(res.val); if (w && w.classList) w.classList.add('ck-wob');
      const r = optEl(f.answer); if (r && r.classList) r.classList.add('ck-show');
      return;
    }
    const hs = $('#ck-house'); if (hs && hs.classList) hs.classList.add('ck-wob');
    const b = choiceEl(res.val); if (b && b.classList) b.classList.add('ck-no');
    const g = choiceEl(f.answer); if (g && g.classList) g.classList.add('ck-ok');
    const fx2 = $('#ck-fix'); if (fx2) { fx2.textContent = f.answer; fx2.className = 'ck-fix on'; }
  }
  const scene = {
    stageCls: 'ck-scene', away: 500,
    render: (ctx, o) => sceneHTML(ctx, o.cd),
    onRight(ctx, res) { cheer(ctx, res); return {}; },
    onWrong: (ctx, res) => oops(ctx, res),
    onItem: ctx => showItem(ctx),
    onResume: ctx => showItem(ctx),
    onWave: ctx => { ctx.bump('#ck-bird', 'wave'); ctx.bump('#ck-house', 'ck-dance'); ctx.bump('#ck-house', 'ck-open'); },
    onMult(ctx, m) { const hs = $('#ck-house'); if (hs && hs.classList) { ['x1', 'x2', 'x3', 'x4'].forEach(c => hs.classList.remove(c)); hs.classList.add('x' + m); } },
    endIcons: () => `<span class="ck-endic">${face(3, 30, false)}</span>`,
  };

  /* ---------------- grown-up area ---------------- */
  const prog = p => AB.rec(p, 'ck');
  const secs = ms => (ms / 1000).toFixed(1) + ' s';
  const keyText = k => (/^w:/.test(k) ? `${k.slice(2)} (find the clock)` : k);
  function trouble(m, n) {
    return Object.entries(m.facts).map(([k, s]) => ({ k, s, v: 2 * (s.x || 0) + (s.sl || 0) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n || 8);
  }
  function parentCard(p) {
    const m = prog(p), rs = m.rounds.slice().reverse();
    const rows = rs.slice(0, 10).map(r => `<tr><td>${esc(r.d)}</td><td>${esc(NAME[r.mode] || r.mode || '')}</td><td>${(r.sc || 0).toLocaleString()}</td><td>${r.ok} of ${r.n}</td><td>${r.n ? secs(r.avg) : '&ndash;'}</td><td>${r.st}</td></tr>`).join('');
    const bests = Object.entries(m.best).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(NAME[k] || k)}: <b>${v.toLocaleString()}</b>`).join(' &middot; ');
    const tr = trouble(m).map(({ k, s }) => `<li><b>${esc(keyText(k))}</b>: ${s.x ? `missed ${s.x} time${s.x === 1 ? '' : 's'}` : ''}${s.x && s.sl ? ', ' : ''}${s.sl ? `slow (5 s or more) ${s.sl} time${s.sl === 1 ? '' : 's'}` : ''}</li>`).join('');
    return `<div class="card-a" id="ck-card"><h3>Clock Dash (Ollie's Arcade)</h3>
      <p>${rs.length ? `${rs.length} round${rs.length === 1 ? '' : 's'} kept (the newest 60).` : 'No rounds yet.'}${bests ? ' Best scores: ' + bests + '.' : ''}</p>
      ${rows ? `<div class="table-wrap"><table><thead><tr><th>Day</th><th>Mode</th><th>Score</th><th>Right</th><th>Average time</th><th>Best streak</th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}
      <h4>Times missed most or slow</h4>${tr ? `<ul>${tr}</ul>` : '<p class="note">None yet.</p>'}
      <p class="note">A 60-second drill: read the clock with hands and pick the digital time (or, in "Which clock?", the other way round). The wrong choices are the usual mistakes: the hands read the other way round, the next or previous hour near the half, the number the long hand points to read as minutes, 5-minute steps miscounted. Missed and slow times come up more often. Times are not read aloud.</p></div>`;
  }
  function textLines(p) {
    const m = prog(p); if (!m.rounds.length) return [];
    const L = ["Clock Dash (Ollie's Arcade)", `  Rounds kept: ${m.rounds.length}. Best: ${Math.max(0, ...Object.values(m.best))}.`];
    m.rounds.slice(-5).forEach(r => L.push(`  ${r.d}: ${NAME[r.mode] || r.mode}, score ${r.sc}, ${r.ok} of ${r.n} right, ${secs(r.avg)} average, best streak ${r.st}`));
    const t = trouble(m, 5); if (t.length) L.push('  To practise: ' + t.map(x => keyText(x.k)).join(', '));
    L.push(''); return L;
  }

  /* ---------------- registering with Ollie's Arcade ---------------- */
  const ICON = art.mk(`<path d="M50 4L94 34H6z" fill="#c8743c" stroke="#8a4f26" stroke-width="4" stroke-linejoin="round"/><rect x="12" y="30" width="76" height="66" rx="12" fill="#b5652f" stroke="#8a4f26" stroke-width="4"/>
    <circle cx="50" cy="63" r="27" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M50 63V44M50 63l13 7" stroke="${INK}" stroke-width="5.5" stroke-linecap="round" fill="none"/><circle cx="50" cy="63" r="3.5" fill="${INK}"/>`);
  AB.register({
    id: 'ck', name: 'Clock Dash', icon: ICON, color: ['#2fbfb0', '#ff9f43'],
    modes: MODES.map(id => ({ id, label: NAME[id], sym: SYM[id], color: COL[id] })),
    clean, label: c => NAME[c.mode] || '',
    begin, makeItem, check, input: 'choices', easy: false,
    T: { rightPause: 480 },
    onAct(act, el, api) { if (act === 'ck-pick') api.answer(el.dataset.v); },
    rightLabel: 'Clocks right', menuIcon: `<span class="ab-micon">${ICON}</span>`, cls: c => 'ck-m-' + c.mode,
    lines: { title: line('title'), mode: c => line(c.mode) },
    rec: c => ({ mode: c.mode }),
    parent: p => parentCard(p), text: p => textLines(p),
    scene,
  });

  LG.ck = { NEW, NAME, MODES, MINS, PREF, MAX_PARTS, pool, mistakes, distractors, lab, parse, valid, inMode, face, clean, makeItem, check, parentCard, textLines, line };
})(window.LG = window.LG || {});

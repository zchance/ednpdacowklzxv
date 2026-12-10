/* Coin Rush (arcade game cr): US coins drop and bounce into a tray, and she types how many cents they make. Built on the shared arcade
   engine (js/arcade.js, LG.arcade), which owns the clock, scoring, waves, the HUD, the pad (or Easy's four choices), the end screen,
   tickets, saving and the ghost of the best round; this file has the coin sets, the modes and the scene.
   - Coins: penny 1¢, nickel 5¢, dime 10¢, quarter 25¢, drawn with Math Trail's own coin drawing (LG.mq.D.coin, js/map/math.js), so
     they look the same everywhere: real relative sizes, copper or silver, the value written on each.
   - Modes: "Pennies and nickels" (up to 30¢, always a nickel), "Add dimes" (up to 60¢, always a dime), "All four coins" (up to 99¢,
     always a quarter), "Big money" (70¢ to $1.25, always a quarter; the answer is typed in cents, so $1.15 is typed 115). 2 to 8 coins.
     Easy picks from 4: the total and near misses (a nickel counted as 1, a dime as 5, a quarter as 10, a penny as 5, one coin left out...).
   - The item key is the coin set (the multiset): 'q1d2n0p3'. Each coin set has exactly one total, so exactly one right answer.
   - Waves: as the waves go on the sets get bigger (wave 1 about 3 coins, one more each wave, up to 8) and the larger coins more often
     land first (biggest first, so she can count on from the quarter): 30% of sets in wave 1, then 20% more each wave, at most 90%.
   - Right: the coins sweep into Ollie's piggy bank with a jingle and the bank's counter shows the cents banked this round.
     Wrong: the coins wobble, then each coin's value pops up over it as a running count (25, 30, 31...), about 1.2 s in all.
   - Reduce motion: the coins appear without falling, nothing sweeps, wobbles or sparkles; the running count fades in.
   - Ollie (the owl) sits by the answer box; tapping him asks "How much money is this?" (a recorded line). He cheers on a right answer
     and thinks on a wrong one. Nothing is read aloud during play on its own.
   Saved on the player by the engine: p.arcade.cr = { last, music, best: { 'pn': 2400, 'big:easy': ... }, rounds, facts: { 'q1d2n0p3': stats }, ghost }. */
(function (LG) {
  const { art } = LG, AB = LG.arcade, D = LG.mq && LG.mq.D;
  const $ = s => document.querySelector(s);
  const $$ = s => (document.querySelectorAll ? Array.from(document.querySelectorAll(s) || []) : []);
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------------- coins and coin sets ---------------- */
  const KINDS = ['quarter', 'dime', 'nickel', 'penny'];   // biggest first
  const VAL = { quarter: 25, dime: 10, nickel: 5, penny: 1 }, SH = { quarter: 'q', dime: 'd', nickel: 'n', penny: 'p' };
  const MAX = { quarter: 5, dime: 6, nickel: 6, penny: 7 }, MINN = 2, MAXN = 8;
  /* the modes: which coins, the one every set has, the totals allowed, the size of a set in wave 1 */
  const MODES = [
    { id: 'pn', label: 'Pennies and nickels', sym: '5¢', kinds: ['nickel', 'penny'], must: 'nickel', lo: 1, hi: 30, base: 3, color: ['#e07b39', '#b4561c'] },
    { id: 'dm', label: 'Add dimes', sym: '10¢', kinds: ['dime', 'nickel', 'penny'], must: 'dime', lo: 1, hi: 60, base: 3, color: ['#2f9bff', '#1c6fd0'] },
    { id: 'all', label: 'All four coins', sym: '25¢', kinds: KINDS, must: 'quarter', lo: 1, hi: 99, base: 3, color: ['#2fbf71', '#1d8f50'] },
    { id: 'big', label: 'Big money', sym: '$1', kinds: KINDS, must: 'quarter', lo: 70, hi: 125, base: 4, color: ['#8a5cf6', '#6339d0'] },
  ];
  const MODE = {}; MODES.forEach(m => { MODE[m.id] = m; });
  /* New spoken lines (tools/new-clips/cr.json). The title and mode names are instructions (the engine marks them). */
  const NEW = { title: 'Coin Rush', pn: 'Pennies and nickels!', dm: 'Add dimes!', all: 'All four coins!', big: 'Big money!' };
  const line = k => ({ k: 'new_cr_' + k, t: NEW[k] });
  const ASK = { k: 'snk_hm_money', t: 'How much money is this?' };   // an existing recorded line

  const keyOf = c => KINDS.map(k => SH[k] + (c[k] || 0)).join('');
  const fromKey = key => { const m = /^q(\d+)d(\d+)n(\d+)p(\d+)$/.exec(String(key)); return m ? { quarter: +m[1], dime: +m[2], nickel: +m[3], penny: +m[4] } : null; };
  const totalOf = c => KINDS.reduce((s, k) => s + VAL[k] * (c[k] || 0), 0);
  const countOf = c => KINDS.reduce((s, k) => s + (c[k] || 0), 0);
  const listOf = c => KINDS.flatMap(k => Array.from({ length: c[k] || 0 }, () => k));   // biggest first
  const mkSet = c => ({ key: keyOf(c), c, total: totalOf(c), n: countOf(c) });
  /* every coin set of a mode: only its coins, at least one of its new coin, 2 to 8 coins, the total in its range */
  const memo = {};
  function pool(id) {
    const m = MODE[id] || MODES[0]; if (memo[m.id]) return memo[m.id];
    const out = [], lim = k => (m.kinds.includes(k) ? MAX[k] : 0);
    for (let q = 0; q <= lim('quarter'); q++) for (let d = 0; d <= lim('dime'); d++) for (let n = 0; n <= lim('nickel'); n++) for (let p = 0; p <= lim('penny'); p++) {
      const c = { quarter: q, dime: d, nickel: n, penny: p }, s = mkSet(c);
      if (s.n >= MINN && s.n <= MAXN && c[m.must] >= 1 && s.total >= m.lo && s.total <= m.hi) out.push(s);
    }
    return (memo[m.id] = out);
  }
  /* how big a set suits this wave, and how often the larger coins land first */
  const target = (id, wave) => Math.min(MAXN, (MODE[id] || MODES[0]).base + Math.max(0, (wave || 1) - 1));
  const fit = (s, t) => 1 / (1 + (s.n - t) * (s.n - t));
  const sortedChance = wave => Math.min(0.9, 0.3 + 0.2 * Math.max(0, (wave || 1) - 1));
  function orderOf(c, wave, r = Math.random) { const l = listOf(c); return r() < sortedChance(wave) ? l : shuffle(l, r); }
  function makeItem(ctx) {
    const R = ctx.R, t = target(R.cfg.mode, R.level);
    /* each size of set gets its share by fit alone (there are many more sets of 8 coins than of 3), then the engine's adaptive weight */
    const s = ctx.pick(R.list, x => fit(x, t) / (R.sizes[x.n] || 1) * (R.cfg.mode === 'big' && x.total >= 100 ? 1.5 : 1));
    return { key: s.key, c: Object.assign({}, s.c), total: s.total, n: s.n, order: orderOf(s.c, R.level, R.r), prompt: '', answer: s.total, input: 'keypad' };
  }
  /* Easy: the total and three near misses: first the counting slips (a nickel counted as 1, a dime as 5, a quarter as 10 or 20, a penny
     as 5, a nickel as 10, one coin left out, the number of coins), then near numbers. Never 0, never the total, all different. */
  function choices(f, r = Math.random) {
    const a = f.answer, c = f.c || fromKey(f.key) || {}, set = new Set([a]);
    const slips = [];
    if (c.nickel) slips.push(a - 4, a + 5);
    if (c.dime) slips.push(a - 5, a - 9);
    if (c.quarter) slips.push(a - 15, a - 5);
    if (c.penny) slips.push(a + 4);
    KINDS.forEach(k => { if (c[k] && f.n > 2) slips.push(a - VAL[k]); });
    if (f.n) slips.push(f.n);
    const near = [a + 1, a - 1, a + 5, a - 5, a + 10, a - 10, a + 2, a - 2];
    for (const n of shuffle(slips, r).concat(shuffle(near, r))) { if (set.size >= 4) break; if (Number.isInteger(n) && n > 0 && !set.has(n)) set.add(n); }
    for (let d = 1; set.size < 4; d++) if (!set.has(a + d)) set.add(a + d);
    return shuffle(Array.from(set), r);
  }
  const money = n => (n >= 100 ? `$${Math.floor(n / 100)}.${String(n % 100).padStart(2, '0')}` : n + '¢');

  /* ---------------- the scene: a coin tray, Ollie, and his piggy bank ---------------- */
  const V = { bank: 0, mood: 'happy', fxId: 0 };
  const coinSVG = k => (D && D.coin ? D.coin(k) : `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${{ penny: 33, nickel: 37, dime: 31, quarter: 42 }[k]}" fill="${k === 'penny' ? '#d9905a' : '#d5dae0'}"/></svg>`);
  const PIG = `<path class="cr-tail" d="M16 50q-10-2-8-10q3-6 8-1" fill="none"/>
    <rect x="30" y="70" width="14" height="20" rx="5" fill="#f37aa8"/><rect x="72" y="70" width="14" height="20" rx="5" fill="#f37aa8"/>
    <ellipse cx="58" cy="54" rx="44" ry="32" fill="#ff9cc2"/><path d="M38 28l-4-16 16 10z" fill="#f37aa8"/>
    <ellipse cx="100" cy="56" rx="10" ry="12" fill="#ff7fb0"/><circle class="ns" cx="97" cy="52" r="2.2" fill="#3b2f63"/><circle class="ns" cx="97" cy="60" r="2.2" fill="#3b2f63"/>
    <circle class="ns" cx="80" cy="42" r="4" fill="#3b2f63"/><circle class="ns" cx="81.4" cy="40.6" r="1.4" fill="#fff"/>
    <ellipse class="ns" cx="70" cy="62" rx="7" ry="4" fill="#ff6f9f" opacity=".6"/><ellipse class="ns" cx="42" cy="40" rx="10" ry="6" fill="#fff" opacity=".45" transform="rotate(-20 42 40)"/>
    <rect class="cr-slot" x="46" y="21" width="26" height="6" rx="3" fill="#3b2f63"/>`;
  const pigSVG = () => art.mk(PIG, '0 0 120 96', 'art cr-pigart');
  const ICON = art.mk(`<g transform="translate(4 18) scale(.78)">${PIG}</g><circle cx="52" cy="14" r="11" fill="#ffd93d"/><path d="M47 14h10" stroke-width="2.6"/>`, '0 0 100 96');
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));

  /* the coins in the tray, in the order they land; o.drop: they fall in one by one; o.run: the running count over each coin (a miss) */
  function trayHTML(f, o) {
    o = o || {}; if (!f) return '';
    const n = f.order.length, rows = n > 4 ? 2 : 1, cols = Math.ceil(n / rows), rm = reduced();
    const step = Math.min(170, Math.floor(750 / Math.max(1, n))), wob = rm ? 0 : 250; let run = 0;
    const coins = f.order.map((k, i) => { run += VAL[k];
      return `<div class="cr-coin cr-${SH[k]}" data-coin="${k}" style="--i:${i}">${coinSVG(k)}${o.run ? `<b class="cr-run" style="--d:${wob + i * step}ms">${run}</b>` : ''}</div>`; }).join('');
    return `<div class="cr-coins ${o.drop ? (rm ? 'cr-fadein' : 'cr-drop') : ''}" style="--cols:${cols};--rows:${rows}" data-total="${f.total}">${coins}</div>`;
  }
  const runEnd = f => (reduced() ? 0 : 250) + f.order.length * Math.min(170, Math.floor(750 / Math.max(1, f.order.length)));
  const ollieHTML = mood => art.mascot(mood);
  function setMood(m) { if (V.mood === m) return; V.mood = m; const o = $('#cr-ollie'); if (o) o.innerHTML = ollieHTML(m); }
  function ansHTML(R) { return R.typed ? R.typed : '?'; }
  function setAns(text, cls, delay) {
    const a = $('#cr-ans'); if (!a) return;
    a.textContent = text; a.className = 'cr-ans' + (cls ? ' ' + cls : '');
    if (a.style && a.style.setProperty) a.style.setProperty('--d', (delay || 0) + 'ms');
  }
  function setDol(f, show) { const e = $('#cr-dol'); if (e) e.textContent = show && f && f.total >= 100 ? '= ' + money(f.total) : ''; }
  function setBank() { const e = $('#cr-cnt'); if (e) e.textContent = V.bank + '¢'; }

  /* A right answer: the coins sweep up into the piggy bank's slot (copies of them fly in #cr-fx while the next set drops in), a few
     sparkles at the slot, a jingle, and the bank counts the cents. One read of positions per answer. */
  function sweep(ctx, f) {
    const rm = reduced(), tray = $('#cr-tray'), fx = $('#cr-fx'), sg = $('#ab-stage'), pig = $('#cr-pig');
    if (tray && tray.classList) { tray.classList.remove('cr-fizz', 'cr-wob'); tray.classList.add('cr-hit'); }
    ctx.fx = { inv: 'hit', parts: 0, coins: 0, shake: false, laser: 0 }; V.fxId++;
    if (fx) fx.innerHTML = '';
    if (rm || !fx || !sg || !pig || !sg.getBoundingClientRect || !pig.getBoundingClientRect) return;
    const els = $$('#cr-tray .cr-coin'); if (!els.length) return;
    const s = sg.getBoundingClientRect(), p = pig.getBoundingClientRect(), tx = p.left + p.width * 0.49 - s.left, ty = p.top + p.height * 0.25 - s.top;
    let h = '';
    els.slice(0, MAXN).forEach((e, i) => {
      const b = e.getBoundingClientRect ? e.getBoundingClientRect() : null; if (!b) return;
      const x = b.left - s.left, y = b.top - s.top;
      h += `<div class="cr-gocoin" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(b.width)}px;height:${Math.round(b.height)}px;--dx:${Math.round(tx - x - b.width / 2)}px;--dy:${Math.round(ty - y - b.height / 2)}px;--i:${i}">${coinSVG(e.dataset ? e.dataset.coin : 'penny')}</div>`;
      ctx.fx.coins++;
    });
    const sp = 6; for (let k = 0; k < sp; k++) h += `<b class="cr-spark" style="left:${Math.round(tx)}px;top:${Math.round(ty)}px;--a:${k * 60}deg;--c:${['#ffd93d', '#ffffff', '#ff9cc2'][k % 3]}"></b>`;
    ctx.fx.parts = ctx.fx.coins + sp;
    fx.innerHTML = h;
    if (tray && tray.classList) tray.classList.add('cr-swept');
  }
  const scene = {
    stageCls: 'cr-scene', away: 500,
    render(ctx, o) {
      const R = ctx.R, cd = o.cd; if (cd) V.bank = 0; V.mood = 'happy';
      return `<div class="cr-top">
          <button class="cr-ollie" id="cr-ollie" data-act="cr-ask" aria-label="How much money is this?">${ollieHTML('happy')}</button>
          <div class="cr-q" aria-live="polite"><span class="cr-ans" id="cr-ans">${cd ? '?' : ansHTML(R)}</span><span class="cr-c">¢</span><small class="cr-dol" id="cr-dol"></small></div>
          <div class="cr-bank" id="cr-bank"><div class="cr-pig" id="cr-pig" aria-hidden="true">${pigSVG()}</div><b class="cr-cnt" id="cr-cnt" aria-label="Cents in the bank">${V.bank}¢</b></div>
        </div>
        <div class="cr-tray" id="cr-tray" aria-label="Coins">${cd ? '' : trayHTML(R.f, { drop: true })}</div>
        <div class="cr-fx" id="cr-fx" aria-hidden="true"></div>`;
    },
    onStart() { V.bank = 0; setBank(); },
    onTyped(ctx) { const R = ctx.R; setAns(ansHTML(R), R.typed ? 'cr-typed' : ''); },
    onRight(ctx, res) {
      const f = res.f; setAns(String(f.total), 'cr-ok'); setDol(f, true);
      sweep(ctx, f); setMood('cheer');
      V.bank += f.total;
      const rm = reduced();
      if (rm) setBank(); else ctx.later(() => { setBank(); ctx.bump('#cr-cnt', 'cr-bump'); }, 420);
      ctx.bump('#cr-pig', 'cr-yum');
      for (let i = 0; i < Math.min(3, f.n); i++) ctx.later(() => ctx.play('coin', 0.5), rm ? 60 * i : 280 + 90 * i);   // the jingle
      return { hold: 0 };
    },
    onWrong(ctx, res) {
      const f = res.f, tray = $('#cr-tray');
      ctx.fx = { inv: 'fizzle', parts: 0, coins: 0, shake: false, laser: 0 };
      const fx = $('#cr-fx'); if (fx) fx.innerHTML = '';
      if (tray) { tray.innerHTML = trayHTML(f, { run: true }); if (tray.classList) { tray.classList.remove('cr-hit', 'cr-swept'); tray.classList.add('cr-fizz'); } }
      if (!reduced()) ctx.bump('#cr-tray', 'cr-wob');
      setAns(String(f.total), 'cr-fix', runEnd(f)); setDol(f, true);
      setMood('think');
    },
    onWave: ctx => ctx.bump('#cr-bank', 'cr-party'),
    onItem(ctx) {
      const R = ctx.R, tray = $('#cr-tray');
      if (tray) { tray.innerHTML = trayHTML(R.f, { drop: true }); if (tray.classList) tray.classList.remove('cr-hit', 'cr-fizz', 'cr-swept', 'cr-wob'); }
      setAns('?', ''); setDol(null, false); setMood('happy');
      const id = V.fxId; ctx.later(() => { const fx = $('#cr-fx'); if (fx && id === V.fxId) fx.innerHTML = ''; }, 900);   // the flown copies are gone by then
    },
    onResume(ctx) { const tray = $('#cr-tray'); if (tray) tray.innerHTML = trayHTML(ctx.R.f, {}); },
    endIcons: R => `<span class="cr-endc" aria-hidden="true">${['quarter', 'dime', 'nickel'].slice(0, Math.min(3, R.right)).map((k, i) => `<i style="--i:${i}">${coinSVG(k)}</i>`).join('')}</span>`,
  };

  /* ---------------- registering with Ollie's Arcade ---------------- */
  const label = c => (MODE[c.mode] || MODES[0]).label + (c.easy ? ' (easy)' : '');
  const game = AB.register({
    id: 'cr', name: 'Coin Rush', icon: ICON, color: ['#ffb800', '#e0459b'],
    modes: MODES.map(m => ({ id: m.id, label: m.label, sym: m.sym, color: m.color })),
    label, input: 'keypad', easy: true, rightLabel: 'Totals right', ansSel: '#cr-ans',
    rangeHTML: c => { const m = MODE[c.mode] || MODES[0]; return `<div class="ab-rlab">${m.id === 'big' ? 'Up to $1.25: type it in cents (115 for $1.15)' : 'Up to ' + m.hi + '¢'}</div><div class="cr-menucoins" aria-hidden="true">${m.kinds.slice().reverse().map(k => `<i>${coinSVG(k)}</i>`).join('')}</div>`; },
    onAct(act, el, api) { if (act === 'cr-ask') LG.audio.say([ASK]); },
    begin(R) { R.list = pool(R.cfg.mode); R.sizes = {}; R.list.forEach(x => { R.sizes[x.n] = (R.sizes[x.n] || 0) + 1; }); },
    makeItem, choices,
    lines: { title: line('title'), mode: c => line((MODE[c.mode] || MODES[0]).id) },
    T: { reveal: 1250 },
    scene,
  });

  LG.cr = { NEW, ASK, MODES, MODE, KINDS, VAL, MAXN, MINN, pool, keyOf, fromKey, totalOf, countOf, listOf, target, sortedChance, orderOf, choices, makeItem, money, trayHTML, runEnd, game,
    get bank() { return V.bank; } };
})(window.LG = window.LG || {});

/* Snack Shop Counting. An animal customer orders snacks; later the learner also adds, takes away, pays with real-looking
   US coins and bills, checks the shopkeeper's bag and makes change.
   Beginner: orders 1-5 then 6-10 (tray of 6 or 12), and "is the bag right?" checks (SNK-001, SNK-008, SNK-010).
   Kindergarten: orders 11-20 on a double ten-frame, two-part totals and take-away within 10, check the bag (SNK-011).
   1st grade: add/subtract and missing parts within 20, coin names and values (penny, dime, nickel, quarter), paying up to 20 cents (SNK-012).
   2nd grade: two-step problems within 100, mixed coin totals up to $1.00, paying with dollar bills, making change from $1.00 (SNK-013).
   3rd grade (beyond the numbered requirements, see ALIGNMENT.md): equal groups, equal sharing, multi-step money, change from $5 and $10 (SNK-014 extension). */
(function (LG) {
  const M = LG.art.more, art = LG.art;
  const SNACKS = { cookie: 'cookies', apple: 'apples', cupcake: 'cupcakes', strawberry: 'strawberries' };
  const SING = { cookie: { k: 'snk_s_cookie', t: 'cookie, please!' }, apple: { k: 'snk_s_apple', t: 'apple, please!' }, cupcake: { k: 'snk_s_cupcake', t: 'cupcake, please!' }, strawberry: { k: 'snk_s_strawberry', t: 'strawberry, please!' } };
  const PLUR = { cookie: { k: 'snk_cookies', t: 'cookies, please!' }, apple: { k: 'snk_apples', t: 'apples, please!' }, cupcake: { k: 'snk_cupcakes', t: 'cupcakes, please!' }, strawberry: { k: 'snk_strawberries', t: 'strawberries, please!' } };
  const CUSTOMERS = ['cat', 'dog', 'pig', 'cow', 'mouse', 'bear', 'fox', 'frog', 'duck', 'hen'];
  const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => ({ k: 'num_' + n, t: String(WORDS[n] || n) });
  const NP = n => LG.kit.numParts(n), MP = c => LG.kit.moneyParts(c);
  const fmt = c => (c < 100 ? c + '¢' : '$' + (c / 100).toFixed(2));
  const say$ = c => (c < 100 ? `${c} cents` : c % 100 === 0 ? `${c / 100} dollar${c === 100 ? '' : 's'}` : `${Math.floor(c / 100)} dollar${c < 200 ? '' : 's'} and ${c % 100} cents`);
  const PLUS = { k: 'nw_plus', t: 'plus' }, MINUS = { k: 'nw_minus', t: 'minus' }, TIMES = { k: 'nw_times', t: 'times' };
  const check = `<svg viewBox="0 0 48 48" class="ui"><path d="M10 25l9 9 19-21" fill="none" stroke-width="8"/></svg>`;
  const flipIco = `<svg viewBox="0 0 48 48" class="ui"><path d="M10 22a14 14 0 0 1 25-6M38 26a14 14 0 0 1-25 6" fill="none" stroke-width="5" stroke-linecap="round"/><path d="M35 6v10H25M13 42V32h10" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ---------- coins and bills (realistic colours, sizes, both sides) ---------- */
  const CU = { base: '#c8743f', rim: '#a65a2b', hi: '#e49c69', ink: '#8c4520' }, AG = { base: '#c6cbd3', rim: '#9aa2ad', hi: '#e8ecf1', ink: '#6c7480' };
  const COIN = {
    penny: { v: 1, r: 39, m: CU, clip: 'coin_penny', name: 'nm_penny', nameT: 'penny', word: 'ONE CENT', say: 'A penny. One cent.' },
    nickel: { v: 5, r: 44, m: AG, clip: 'coin_nickel', name: 'nm_nickel', nameT: 'nickel', word: 'FIVE CENTS', say: 'A nickel. Five cents.' },
    dime: { v: 10, r: 35, m: AG, clip: 'coin_dime', name: 'nm_dime', nameT: 'dime', word: 'ONE DIME', say: 'A dime. Ten cents.', reed: 1 },
    quarter: { v: 25, r: 49, m: AG, clip: 'coin_quarter', name: 'nm_quarter', nameT: 'quarter', word: 'QUARTER DOLLAR', say: 'A quarter. Twenty-five cents.', reed: 1 },
  };
  const BILL = { 1: { clip: 'bill_1', say: 'A one dollar bill. One dollar.', bg: '#d6e4cd', ed: '#4f7a4c', sl: '#2f6f3a', word: 'ONE DOLLAR', back: 'ONE' }, 5: { clip: 'bill_5', say: 'A five dollar bill. Five dollars.', bg: '#dfe4ee', ed: '#5d7a5a', sl: '#6b4fa0', word: 'FIVE DOLLARS', back: 'FIVE' }, 10: { clip: 'bill_10', say: 'A ten dollar bill. Ten dollars.', bg: '#efe4cb', ed: '#6b7a4a', sl: '#d9822b', word: 'TEN DOLLARS', back: 'TEN' } };
  const head = (x, ink) => `<path transform="translate(${x} 0)" d="M38 78l2-12c-4-4-2-10 0-14-2-6 0-14 6-18 4-6 14-6 17 0 3 4 1 10 3 13l3 3-4 2c1 3 0 6-2 7 1 3 3 7 1 11l2 8z" fill="${ink}" fill-opacity=".62" stroke="${ink}" stroke-width="1"/><circle cx="${x + 56}" cy="40" r="1.6" fill="${ink}"/>`;
  const txt = (s, x, y, size, fill, w) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${size}" fill="${fill}" textLength="${w}" lengthAdjust="spacingAndGlyphs">${s}</text>`;
  function coinSVG(id, side) {
    const C = COIN[id], m = C.m, r = C.r;
    let s = `<svg viewBox="0 0 100 100" class="coin" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="${m.rim}"/><circle cx="50" cy="50" r="${r - 2.6}" fill="${m.base}"/>`;
    if (C.reed) s += `<circle cx="50" cy="50" r="${r - 1.3}" fill="none" stroke="${m.hi}" stroke-width="1.6" stroke-dasharray="1 1.5" opacity=".9"/>`;
    s += `<circle cx="50" cy="50" r="${r - 6}" fill="none" stroke="${m.hi}" stroke-width="1.2" opacity=".75"/>`;
    const top = 50 - r + 13, w = r * 1.05;
    if (side === 'f') {
      s += txt('IN GOD WE TRUST', 50, top, id === 'dime' ? 4.2 : 5, m.ink, w) + head(id === 'penny' ? 4 : id === 'nickel' ? 0 : -2, m.ink) + txt('LIBERTY', 50, 50 + r - 10, 4.6, m.ink, r * .7);
      s += `<ellipse cx="${44 + (id === 'dime' ? 1 : 0)}" cy="48" rx="${r * .52}" ry="${r * .62}" fill="${m.hi}" opacity=".18"/>`;
    } else {
      s += txt('UNITED STATES', 50, top, id === 'dime' ? 4.2 : 5, m.ink, w);
      if (id === 'penny') s += `<path d="M36 36h28v18c0 9-7 14-14 17-7-3-14-8-14-17z" fill="${m.hi}" stroke="${m.ink}" stroke-width="1.8"/><path d="M36 41h28" stroke="${m.ink}" stroke-width="2"/><path d="M43 41v28M50 41v30M57 41v28" stroke="${m.ink}" stroke-width="1.6"/>`;
      if (id === 'nickel') s += `<g fill="${m.hi}" stroke="${m.ink}" stroke-width="1.6"><path d="M25 62h50v7H25z"/><path d="M30 56h40v6H30z"/><path d="M38 56l12-9 12 9z"/><path d="M44 47a6 6 0 0 1 12 0z"/></g><path d="M35 62v-6M42 62v-6M50 62v-6M58 62v-6M65 62v-6" stroke="${m.ink}" stroke-width="1.6"/>`;
      if (id === 'dime') s += `<g fill="${m.hi}" stroke="${m.ink}" stroke-width="1.5"><path d="M47 52h6v20h-6z"/><path d="M50 30c8 6 6 14 0 20-6-6-8-14 0-20z"/></g><path d="M34 70c-6-10-4-20 2-26M66 70c6-10 4-20-2-26" fill="none" stroke="${m.ink}" stroke-width="2.4" stroke-linecap="round"/>`;
      if (id === 'quarter') s += `<g fill="${m.hi}" stroke="${m.ink}" stroke-width="1.5"><ellipse cx="50" cy="56" rx="7" ry="12"/><circle cx="50" cy="40" r="5.5"/><path d="M43 52C30 48 22 42 18 34c10 2 18 6 26 10zM57 52c13-4 21-10 25-18-10 2-18 6-26 10z"/><path d="M45 66l-5 10h20l-5-10z"/></g>`;
      s += txt(C.word, 50, 50 + r - 9, id === 'quarter' ? 4.4 : 4.8, m.ink, r * (id === 'quarter' ? 1.0 : .9));
    }
    return s + '</svg>';
  }
  function billSVG(v, side) {
    const B = BILL[v];
    let s = `<svg viewBox="0 0 160 72" class="bill" aria-hidden="true"><rect x="1" y="1" width="158" height="70" rx="5" fill="${B.bg}" stroke="${B.ed}" stroke-width="2"/><rect x="6" y="6" width="148" height="60" rx="3" fill="none" stroke="${B.ed}" stroke-width="1.2" opacity=".8"/>`;
    if (side === 'f') {
      s += `<ellipse cx="80" cy="37" rx="19" ry="25" fill="#fff" opacity=".55" stroke="${B.ed}" stroke-width="1.4"/><g transform="translate(18 -7) scale(.78)">${head(0, B.ed)}</g><path d="M62 62c6-8 30-8 36 0z" fill="${B.ed}" opacity=".55"/>`;
      s += `<circle cx="22" cy="20" r="10" fill="${B.ed}" opacity=".9"/><text x="22" y="25" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${v === 10 ? 11 : 14}" fill="#fff">${v}</text>`;
      s += `<circle cx="138" cy="52" r="10" fill="${B.ed}" opacity=".9"/><text x="138" y="57" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${v === 10 ? 11 : 14}" fill="#fff">${v}</text>`;
      s += `<circle cx="126" cy="26" r="9" fill="none" stroke="${B.sl}" stroke-width="2.4"/><circle cx="126" cy="26" r="4" fill="${B.sl}" opacity=".6"/><circle cx="34" cy="50" r="8" fill="none" stroke="${B.sl}" stroke-width="2"/>`;
      s += txt(B.word, 80, 13, 5.4, B.ed, 60);
    } else {
      s += `<rect x="6" y="6" width="148" height="60" rx="3" fill="${B.ed}" opacity=".16"/>`;
      if (v === 1) s += `<text x="80" y="47" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" fill="${B.ed}" textLength="64">ONE</text><circle cx="30" cy="36" r="17" fill="none" stroke="${B.ed}" stroke-width="2.4"/><circle cx="130" cy="36" r="17" fill="none" stroke="${B.ed}" stroke-width="2.4"/>`;
      else s += `<g fill="${B.ed}" opacity=".85"><rect x="46" y="42" width="68" height="8"/><rect x="52" y="34" width="56" height="8"/><path d="M52 34l28-14 28 14z"/></g><path d="M58 42v8M68 42v8M78 42v8M88 42v8M98 42v8" stroke="${B.bg}" stroke-width="2"/>` + txt(B.back, 80, 16, 8, B.ed, 40);
      s += `<text x="20" y="22" font-family="Georgia,serif" font-weight="700" font-size="11" fill="${B.ed}">${v}</text><text x="140" y="62" text-anchor="end" font-family="Georgia,serif" font-weight="700" font-size="11" fill="${B.ed}">${v}</text>`;
    }
    return s + '</svg>';
  }
  const both = (front, back) => `<span class="cf">${front}</span><span class="cb">${back}</span>`;
  const coinFace = id => both(coinSVG(id, 'f'), coinSVG(id, 'b'));
  const billFace = v => both(billSVG(v, 'f'), billSVG(v, 'b'));
  const DENOM = { b10: { v: 1000, bill: 10 }, b5: { v: 500, bill: 5 }, b1: { v: 100, bill: 1 }, quarter: { v: 25, coin: 'quarter' }, dime: { v: 10, coin: 'dime' }, nickel: { v: 5, coin: 'nickel' }, penny: { v: 1, coin: 'penny' } };
  const dFace = d => (DENOM[d].bill ? billFace(DENOM[d].bill) : coinFace(DENOM[d].coin));
  const dClip = d => (DENOM[d].bill ? { k: BILL[DENOM[d].bill].clip, t: BILL[DENOM[d].bill].say } : { k: COIN[DENOM[d].coin].clip, t: COIN[DENOM[d].coin].say });
  const dName = d => (DENOM[d].bill ? '$' + DENOM[d].bill + ' bill' : DENOM[d].coin);

  /* ---------- helpers ---------- */
  function others(c, ans, deltas, lo, hi, step) {
    step = step || 1; const pool = [];
    deltas.forEach(d => [ans + d, ans - d].forEach(x => { if (x >= lo && x <= hi && x !== ans) pool.push(x); }));
    let w = c.shuffle([...new Set(pool)]).slice(0, 2);
    for (let d = step; w.length < 2 && d < 2000; d += step) [ans + d, ans - d].forEach(x => { if (w.length < 2 && x >= lo && x <= hi && x !== ans && !w.includes(x)) w.push(x); });
    return w;
  }
  const numCard = n => ({ id: 'n' + n, label: String(n), hear: NP(n), html: `<span class="num"><b>${n}</b></span>` });
  const valCard = v => ({ id: 'v' + v, label: fmt(v), hear: MP(v), html: `<span class="num${v >= 100 ? ' money' : ''}"><b>${fmt(v)}</b></span>` });
  const icons = (snack, n, cls, gone) => `<span class="snk-grp ${cls || ''}">${Array.from({ length: n }, (_, i) => `<i class="${gone && i >= n - gone ? 'gone' : ''}">${art.pic(snack)}</i>`).join('')}</span>`;
  const who = w => `<span class="qpic snk-who">${art.pic(w)}</span>`;
  const tag = c => `<b class="snk-tag">${fmt(c)}</b>`;
  const fresh = (c, arr, pre) => { const f = arr.filter(x => !c.recent.includes(pre + x)); return c.pick(f.length ? f : arr); };
  const statN = (c, sk) => { try { return LG.kit.skillStat(c.p.id, 'snk', sk).n; } catch (e) { return 0; } };

  /* a card question: picture/equation on the left, three numeral or money cards */
  function pickQ(c, o) {
    const ans = o.ans, w = o.wrong, cards = c.shuffle([ans].concat(w)).map(v => Object.assign(o.money ? valCard(v) : numCard(v), { ok: v === ans }));
    const full = o.full;
    return {
      key: o.key, skill: o.skill, type: 'pick', answer: (o.money ? 'v' : 'n') + ans, cards, cls: 'n' + cards.length + ' snk snk-pick', caption: o.caption, prompt: o.prompt, promptShort: o.prompt,
      target: `<span class="snk-q">${o.target}</span>`,
      right: () => ({ caption: `Yes! ${o.say(ans)}`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(full || (o.money ? MP(ans) : NP(ans))) }),
      wrong: cd => ({ caption: "Let's try another one.", parts: [{ k: 'fb_try', t: "Let's try another one." }] }),
      hint1: o.prompt, hint2Drop: true, hint3: full || (o.money ? MP(ans) : NP(ans)), hint3Caption: `${o.say(ans)}! Can you tap it?`,
    };
  }

  /* ---------- order items: tap snacks into the bag ---------- */
  function bagItem(c, o) {
    const n = o.n, snack = c.pick(Object.keys(SNACKS)), w = c.pick(CUSTOMERS), size = o.size, tray = Array.from({ length: size }, (_, i) => 's' + i);
    const order = n >= 2 && n <= 10 ? [{ k: 'snk_have_' + n, t: 'Can I have ' + WORDS[n] }, { k: 'snk_' + SNACKS[snack], t: SNACKS[snack] + ', please!' }]
      : [{ k: 'snk_can', t: 'Can I have' }, num(n), n === 1 ? SING[snack] : PLUR[snack]];
    const it = {
      key: snack + ':' + n, n, snack, who: w, tray, bag: [], mode: 'snack', skill: o.skill, cls: 'snk snk' + size,
      cards: tray.map(id => ({ id, label: snack, html: art.pic(snack) })),
      caption: `Can I have ${n === 1 ? 'one' : WORDS[n] || n} ${n === 1 ? snack : SNACKS[snack]}, please?`,
      prompt: order,
      target: `<span class="qpic snk-who">${art.pic(w)}</span><span class="snk-order"><b class="qbig">${n}</b>${o.dots ? M.dots(n, '#ff5a5f') : ''}</span>`,
      demoEl: () => document.querySelector('[data-act="k-card"]'),
      hintEl: () => it.bag.length >= n ? document.querySelector('[data-act="k-done"]') : document.querySelector('[data-act="k-card"]:not(.used)'),
      hint2Replace: [{ k: 'snk_hint', t: 'Count with me! Tap one snack at a time.' }], hint2Caption: 'Count with me! Tap one snack at a time.',
      hint3Caption: 'This one! Can you tap it?',
    };
    return it;
  }

  /* ---------- pay items: tap coins and bills into the till ---------- */
  function trayOf(spec) { const t = []; Object.keys(spec).forEach(d => { for (let i = 0; i < spec[d]; i++) t.push({ id: d + i, d, v: DENOM[d].v }); }); return t; }
  const TRAYS = { p14: { penny: 14 }, dp12: { dime: 2, penny: 10 }, dnp: { dime: 2, nickel: 2, penny: 8 }, dollars: { b1: 3, quarter: 3, dime: 3, nickel: 2, penny: 5 }, change100: { quarter: 3, dime: 4, nickel: 4, penny: 5 }, change5: { b1: 4, quarter: 3, dime: 3, nickel: 2, penny: 5 } };
  function solve(tray, target) { const sol = []; let rem = target; tray.slice().sort((a, b) => b.v - a.v).forEach(c => { if (c.v <= rem) { sol.push(c.id); rem -= c.v; } }); return rem ? null : sol; }
  const sumBag = it => it.bag.reduce((s, id) => s + it.coinOf[id].v, 0);
  function payItem(c, o) {
    const tray = trayOf(TRAYS[o.tray]), target = o.target, snack = c.pick(Object.keys(SNACKS)), w = c.pick(CUSTOMERS), sol = solve(tray, target);
    const coinOf = {}; tray.forEach(t => { coinOf[t.id] = t; });
    const it = {
      key: o.key, skill: o.skill, mode: 'pay', target$: target, tray, coinOf, sol, bag: [], cls: 'snk snk-paymode snk-t' + o.tray + ' n0',
      cards: tray.map(t => ({ id: t.id, label: dName(t.d), html: dFace(t.d), v: fmt(t.v), cls: 'snk-coin snk-' + t.d })),
      caption: o.caption, prompt: o.prompt, promptShort: o.prompt,
      target: o.targetHTML(snack, w),
      demoEl: () => document.querySelector('[data-act="k-card"]'),
      hintEl: () => { const ids = it.sol || []; const rest = ids.filter(id => !it.bag.includes(id)); return sumBag(it) === target ? document.querySelector('[data-act="k-done"]') : sumBag(it) > target ? document.querySelector('.snk-bag') : rest.length ? document.querySelector(`[data-act="k-card"][data-id="${rest[0]}"]`) : null; },
      onHint: (n) => { if (n >= 2) { const b = document.querySelector('.snk-board'); if (b) b.classList.add('vals'); } },
      hint2Replace: [{ k: 'snk_hint', t: 'Count with me! Tap one snack at a time.' }].slice(0, 0).concat(o.hint2 || []), hint2Caption: 'Look at the coin values! Pay the right amount.',
      hint3: o.hint3 || [], hint3Caption: o.hint3Caption || 'This one! Can you tap it?',
    };
    if (!it.hint2Replace.length) delete it.hint2Replace;
    return it;
  }
  function chip(it, id) { const t = it.coinOf[id]; return `<i class="chip ${DENOM[t.d].bill ? 'bl' : ''}">${DENOM[t.d].bill ? billSVG(DENOM[t.d].bill, 'f') : coinSVG(DENOM[t.d].coin, 'f')}</i>`; }
  function bagHTML(it) {
    if (it.mode === 'pay') return `<span class="snk-bagart">${art.pic('bag')}</span><span class="snk-in pay">${it.bag.slice(-9).map(id => chip(it, id)).join('')}</span><b class="snk-count pay">${fmt(sumBag(it))}</b>`;
    const shown = it.bag.slice(-10).map(() => `<i>${art.pic(it.snack)}</i>`).join('');
    return `<span class="snk-bagart">${art.pic('bag')}</span><span class="snk-in">${shown}</span><b class="snk-count">${it.bag.length}</b>`;
  }
  function refresh(it, api) {
    const b = document.querySelector('.snk-bag'); if (b) b.innerHTML = bagHTML(it);
    it.tray.forEach(t => { const id = t.id || t, e = api.el(id); if (e) e.classList.toggle('used', it.bag.includes(id)); });
  }
  const TAPS = { snack: 1, pay: 1 };

  /* ---------- check items: is the shopkeeper's bag right? ---------- */
  function checkItem(c, o) {
    const snack = c.pick(Object.keys(SNACKS)), w = c.pick(CUSTOMERS), n = o.n, bad = c.rnd(3) === 0 && !o.easy ? true : c.rnd(5) === 0;
    let got = n; if (bad) { got = n + (c.rnd(2) ? 1 : -1); if (got < 1 || got > o.max) got = n + (got < 1 ? 1 : -1); }
    const right = got === n, ids = ['yes', 'no'];
    const order = n >= 2 && n <= 10 ? [{ k: 'snk_have_' + n, t: 'Can I have ' + WORDS[n] }, PLUR[snack]] : [{ k: 'snk_i_asked', t: 'I asked for' }, num(n), n === 1 ? SING[snack] : PLUR[snack]];
    const cards = [
      { id: 'yes', label: 'Yes, it is right', ok: right, hear: [{ k: 'snk_yes_right', t: "Yes it's right!" }], html: `<span class="snk-yn yes"><svg viewBox="0 0 48 48"><path d="M10 25l9 9 19-21" fill="none" stroke="#2f9e44" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>` },
      { id: 'no', label: 'No, not right', ok: !right, hear: [{ k: 'snk_no_wrong', t: "No it's not right." }], html: `<span class="snk-yn no"><svg viewBox="0 0 48 48"><path d="M13 13l22 22M35 13L13 35" fill="none" stroke="#e03131" stroke-width="7" stroke-linecap="round"/></svg></span>` },
    ];
    const prompt = [{ k: 'snk_i_asked', t: 'I asked for' }, num(n), n === 1 ? SING[snack] : PLUR[snack], { k: 'snk_isright', t: 'Is the bag right?' }];
    return {
      key: `chk:${snack}:${n}:${got}`, skill: o.skill, type: 'check', answer: right ? 'yes' : 'no', cards, cls: 'n2 snk snk-check', caption: `I asked for ${n} ${n === 1 ? snack : SNACKS[snack]}. Is the bag right?`, prompt, promptShort: prompt,
      target: `<span class="snk-order"><b class="qbig">${n}</b>${M.dots(Math.min(n, 10), '#ff5a5f')}</span><span class="snk-showbag"><span class="snk-bagart">${art.pic('bag')}</span>${icons(snack, got, 'in-bag')}</span>`,
      right: () => ({ caption: right ? "Yes! It's right." : `Yes! There are ${got}, not ${n}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(right ? [{ k: 'snk_thanks', t: "Thank you! That's just right." }] : [num(Math.min(20, got)), { k: 'snk_no_wrong', t: "No it's not right." }]) }),
      wrong: cd => ({ caption: "Let's count the snacks.", parts: [{ k: 'snk_again', t: "Let's count again." }] }),
      hint1: prompt, hint2Drop: true, hint3: Array.from({ length: Math.min(10, got) }, (_, i) => num(i + 1)).concat([right ? { k: 'snk_yes_right', t: "Yes it's right!" } : { k: 'snk_no_wrong', t: "No it's not right." }]), hint3Caption: `Count: ${got}. Can you tap it?`,
    };
  }

  /* ---------- generators per skill ---------- */
  const GEN = {
    c5: c => { let n; do { n = 1 + c.rnd(5); } while (c.recent.slice(-2).some(k => k.endsWith(':' + n)) && c.rnd(4)); return bagItem(c, { n, size: 6, dots: true, skill: 'c5' }); },
    c10: c => { let n; do { n = 6 + c.rnd(5); } while (c.recent.slice(-2).some(k => k.endsWith(':' + n)) && c.rnd(4)); return bagItem(c, { n, size: 12, dots: true, skill: 'c10' }); },
    cmp: c => checkItem(c, { n: 2 + c.rnd(7), max: 10, skill: 'cmp', easy: c.easy }),
    c20: c => { let n; do { n = 11 + c.rnd(10); } while (c.recent.slice(-2).some(k => k.endsWith(':' + n)) && c.rnd(4)); return bagItem(c, { n, size: 20, dots: false, skill: 'c20' }); },
    add10: c => {
      const a = 1 + c.rnd(8), b = 1 + c.rnd(Math.min(9, 10 - a)), s1 = c.pick(Object.keys(SNACKS)); let s2; do { s2 = c.pick(Object.keys(SNACKS)); } while (s2 === s1);
      return pickQ(c, { key: `add10:${a}+${b}`, skill: 'add10', ans: a + b, wrong: others(c, a + b, [1, 2, 3], 1, 12), caption: `${a} + ${b}. How many in all?`, prompt: NP(a).concat([PLUS], NP(b), [{ k: 'snk_hm_all', t: 'How many in all?' }]), say: x => `${a} + ${b} = ${x}`,
        target: `<span class="snk-eq">${icons(s1, a, 'sm')}<b class="op">+</b>${icons(s2, b, 'sm')}</span>` });
    },
    sub10: c => {
      const n = 3 + c.rnd(8), k = 1 + c.rnd(n - 1), s = c.pick(Object.keys(SNACKS));
      return pickQ(c, { key: `sub10:${n}-${k}`, skill: 'sub10', ans: n - k, wrong: others(c, n - k, [1, 2, k], 0, 10), caption: `${n} − ${k}. How many are left?`, prompt: NP(n).concat([MINUS], NP(k), [{ k: 'snk_hm_left', t: 'How many are left?' }]), say: x => `${n} − ${k} = ${x}`,
        target: `<span class="snk-eq">${icons(s, n, 'sm', k)}</span>` });
    },
    cmp10: c => checkItem(c, { n: 8 + c.rnd(13), max: 20, skill: 'cmp10', easy: c.easy }),
    addsub20: c => {
      const s = c.pick(Object.keys(SNACKS)); let a, b, plus = c.rnd(2) === 0;
      if (plus) { a = 3 + c.rnd(10); b = 2 + c.rnd(Math.min(9, 20 - a) - 1); const ans = a + b;
        return pickQ(c, { key: `as20:${a}+${b}`, skill: 'addsub20', ans, wrong: others(c, ans, [1, 2, 10], 0, 20), caption: `${a} + ${b}. How many in all?`, prompt: NP(a).concat([PLUS], NP(b), [{ k: 'snk_hm_all', t: 'How many in all?' }]), say: x => `${a} + ${b} = ${x}`, target: `<span class="snk-eq"><b class="big">${a}</b><b class="op">+</b><b class="big">${b}</b>${icons(s, Math.min(a, 10), 'xs')}</span>` }); }
      a = 10 + c.rnd(10); b = 2 + c.rnd(8); const ans = a - b;
      return pickQ(c, { key: `as20:${a}-${b}`, skill: 'addsub20', ans, wrong: others(c, ans, [1, 2, 10], 0, 20), caption: `${a} − ${b}. How many are left?`, prompt: NP(a).concat([MINUS], NP(b), [{ k: 'snk_hm_left', t: 'How many are left?' }]), say: x => `${a} − ${b} = ${x}`, target: `<span class="snk-eq"><b class="big">${a}</b><b class="op">−</b><b class="big">${b}</b>${icons(s, Math.min(a, 10), 'xs')}</span>` });
    },
    missing20: c => {
      const need = 8 + c.rnd(13), have = 2 + c.rnd(need - 3), ans = need - have, s = c.pick(Object.keys(SNACKS));
      return pickQ(c, { key: `miss20:${need}:${have}`, skill: 'missing20', ans, wrong: others(c, ans, [1, 2, have], 1, 20), caption: `I need ${need}. I have ${have}. How many more?`,
        prompt: [{ k: 'snk_need', t: 'I need' }].concat(NP(need), [{ k: 'snk_have', t: 'I have' }], NP(have), [{ k: 'snk_hm_more', t: 'How many more do I need?' }]), say: x => `${have} + ${x} = ${need}`,
        target: `<span class="snk-eq"><b class="big">${need}</b><span class="snk-lbl">need</span>${icons(s, Math.min(have, 10), 'xs')}<b class="big">${have}</b><span class="snk-lbl">have</span></span>` });
    },
    coins: c => {
      const n = statN(c, 'coins'), pool = n < 5 ? ['penny', 'dime'] : n < 10 ? ['penny', 'dime', 'nickel'] : ['penny', 'dime', 'nickel', 'quarter'];
      const id = fresh(c, pool, 'coins:'), side = c.rnd(2) ? 'f' : 'b';
      if (c.rnd(2) === 0 && pool.length >= 3) { // how many cents?
        const vals = pool.map(p => COIN[p].v), ans = COIN[id].v, w = c.shuffle(vals.filter(v => v !== ans)).slice(0, 2);
        const cardsV = c.shuffle([ans].concat(w)).map(v => Object.assign(valCard(v), { ok: v === ans }));
        const prompt = [{ k: 'snk_hm_cents', t: 'How many cents is this coin?' }];
        return { key: 'coins:' + id + ':v', skill: 'coins', type: 'pick', answer: 'v' + ans, cards: cardsV, cls: 'n3 snk snk-pick', caption: 'How many cents is this coin?', prompt, promptShort: prompt,
          target: `<span class="snk-q"><span class="snk-bigcoin">${coinSVG(id, side)}</span></span>`,
          right: () => ({ caption: `Yes! A ${COIN[id].nameT} is ${say$(ans)}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: COIN[id].clip, t: COIN[id].say }] }), wrong: () => ({ caption: "Let's try another one.", parts: [{ k: 'fb_try', t: "Let's try another one." }] }),
          hint1: prompt, hint2Drop: true, hint3: [{ k: COIN[id].clip, t: COIN[id].say }], hint3Caption: `A ${COIN[id].nameT} is ${say$(ans)}. Can you tap it?` };
      }
      const w = c.shuffle(pool.filter(p => p !== id)).slice(0, 2), ids = c.shuffle([id].concat(w));
      const cards = ids.map(p => ({ id: p, label: COIN[p].nameT, ok: p === id, hear: [{ k: COIN[p].clip, t: COIN[p].say }], html: `<span class="snk-bigcoin">${coinSVG(p, side)}</span>` }));
      const prompt = [{ k: 'snk_tapthe', t: 'Tap the' }, { k: COIN[id].name, t: COIN[id].nameT }];
      return { key: 'coins:' + id, skill: 'coins', type: 'pick', answer: id, cards, cls: 'n' + cards.length + ' snk snk-pick snk-coinpick', caption: `Tap the ${COIN[id].nameT}.`, prompt, promptShort: prompt,
        target: `<span class="snk-q snk-word"><b class="qbig">${COIN[id].nameT}</b></span>`,
        right: () => ({ caption: `Yes! ${COIN[id].say}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: COIN[id].clip, t: COIN[id].say }] }), wrong: cd => ({ caption: `That is a ${COIN[cd.id].nameT}.`, parts: [{ k: COIN[cd.id].clip, t: COIN[cd.id].say }] }),
        hint1: prompt, hint2Drop: true, hint3: [{ k: COIN[id].clip, t: COIN[id].say }], hint3Caption: `This is the ${COIN[id].nameT}. Can you tap it?` };
    },
    pay: c => {
      const n = statN(c, 'pay'), stage = n < 6 ? 0 : n < 14 ? 1 : 2, tray = ['p14', 'dp12', 'dnp'][stage];
      let price; do { price = stage === 0 ? 3 + c.rnd(10) : stage === 1 ? 5 + c.rnd(16) : 6 + c.rnd(15); } while (c.recent.some(k => k === 'pay:' + price) && c.rnd(3));
      const s = c.pick(Object.keys(SNACKS));
      return payItem(c, { key: 'pay:' + price, skill: 'pay', tray, target: price, caption: `It costs ${price} cents. Pay for it.`, prompt: [{ k: 'snk_costs', t: 'It costs' }].concat(MP(price), [{ k: 'snk_pay', t: 'Pay for it.' }]),
        targetHTML: (sn, w) => `<span class="snk-q">${who(w)}<span class="snk-priced">${art.pic(s)}${tag(price)}</span></span>`, hint3: [] }); },
  };
  /* 2nd and 3rd grade generators are defined below */
  GEN.twostep100 = c => {
    const s = c.pick(Object.keys(SNACKS)); let a, b, d, ans, tk;
    for (let t = 0; t < 40; t++) {
      a = 20 + c.rnd(60); b = 5 + c.rnd(30); d = 3 + c.rnd(25);
      if (c.rnd(2)) { tk = [a, '+', b, '+', d]; ans = a + b + d; } else { tk = [a, '+', b, '−', d]; ans = a + b - d; }
      if (ans >= 5 && ans <= 99 && Math.max(a + b, ans) <= 100) break;
    }
    const sp = [NP(tk[0]), [tk[1] === '+' ? PLUS : MINUS], NP(tk[2]), [tk[3] === '+' ? PLUS : MINUS], NP(tk[4])].flat();
    return pickQ(c, { key: 'two:' + tk.join(''), skill: 'twostep100', ans, wrong: others(c, ans, [1, 10, 2, 20], 0, 120), caption: tk.join(' ') + ' = ?', prompt: [].concat(sp, [{ k: 'nw_equals', t: 'equals' }, { k: 'nw_what', t: 'what number' }]),
      say: x => tk.join(' ') + ' = ' + x, target: `<span class="snk-eq tight"><span class="eqline">${tk.map(x => `<b class="${x === '+' || x === '−' ? 'op' : 'big'}">${x}</b>`).join('')}<b class="op">=</b><i class="mt-blank">?</i></span>${icons(s, 3, 'xs')}</span>` });
  };
  const COMBOS = () => { };
  GEN.mixedcoins = c => {
    let q, d, n, p, tot;
    for (let t = 0; t < 60; t++) { q = c.rnd(4); d = c.rnd(4); n = c.rnd(3); p = c.rnd(5); tot = q * 25 + d * 10 + n * 5 + p; if (tot >= 15 && tot <= 100 && q + d + n + p <= 8 && q + d + n + p >= 3) break; }
    const row = [].concat(Array(q).fill('quarter'), Array(d).fill('dime'), Array(n).fill('nickel'), Array(p).fill('penny'));
    const wrongs = others(c, tot, [5, 10, 1, 15, 25], 5, 100);
    return pickQ(c, { key: `mix:${q}.${d}.${n}.${p}`, skill: 'mixedcoins', money: true, ans: tot, wrong: wrongs, caption: 'How much money is this?', prompt: [{ k: 'snk_hm_money', t: 'How much money is this?' }],
      say: x => fmt(x), target: `<span class="snk-coinrow">${row.map(id => `<i class="rc ${id}">${coinSVG(id, 'f')}</i>`).join('')}</span>`, full: MP(tot) });
  };
  GEN.dollars = c => {
    let price; do { price = 105 + 5 * c.rnd(60); } while (price > 395 || c.recent.some(k => k === 'dol:' + price));
    const s = c.pick(Object.keys(SNACKS));
    return payItem(c, { key: 'dol:' + price, skill: 'dollars', tray: 'dollars', target: price, caption: `It costs ${fmt(price)}. Pay for it.`, prompt: [{ k: 'snk_costs', t: 'It costs' }].concat(MP(price), [{ k: 'snk_pay', t: 'Pay for it.' }]),
      targetHTML: (sn, w) => `<span class="snk-q">${who(w)}<span class="snk-priced">${art.pic(s)}${tag(price)}</span></span>`, hint3: [] });
  };
  GEN.change100 = c => {
    let price; do { price = 5 * (1 + c.rnd(19)); } while (c.recent.some(k => k === 'chg:' + price) && c.rnd(3));
    const chg = 100 - price, s = c.pick(Object.keys(SNACKS));
    // counting up: from the price to $1.00 with the biggest coins that fit
    const steps = []; let cur = price; [25, 10, 5, 1].forEach(v => { while (cur + v <= 100) { steps.push(cur + v); cur += v; } });
    const hint3 = [];
    steps.forEach((v, i) => { hint3.push(...(v === 100 ? MP(100) : NP(v))); });
    return payItem(c, { key: 'chg:' + price, skill: 'change100', tray: 'change100', target: chg, caption: `It costs ${fmt(price)}. I paid $1.00. Give me my change.`,
      prompt: [{ k: 'snk_costs', t: 'It costs' }].concat(MP(price), [{ k: 'snk_ipaid', t: 'I paid' }], MP(100), [{ k: 'snk_givechange', t: 'Give me my change.' }]),
      targetHTML: (sn, w) => `<span class="snk-q">${who(w)}<span class="snk-priced">${art.pic(s)}${tag(price)}</span><span class="snk-paid">${billSVG(1, 'f')}</span></span>`, hint3, hint3Caption: `Count up: ${[price].concat(steps).map(fmt).join(', ')}` });
  };
  GEN.groups = c => {
    let g, k; do { g = 2 + c.rnd(9); k = 2 + c.rnd(9); } while (g * k > 100 || c.recent.includes(`grp:${g}x${k}`));
    const s = c.pick(Object.keys(SNACKS)), ans = g * k;
    return pickQ(c, { key: `grp:${g}x${k}`, skill: 'groups', ans, wrong: others(c, ans, [g, k, 10, 2], 1, 100), caption: `${g} bags with ${k} in each bag. How many in all?`, prompt: NP(g).concat([{ k: 'snk_bags', t: 'bags.' }], NP(k), [{ k: 'snk_each_all', t: 'In each bag. How many in all?' }]), say: x => `${g} × ${k} = ${x}`,
      target: `<span class="snk-bags">${Array.from({ length: g }, () => `<span class="gbag"><span class="snk-bagart">${art.pic('bag')}</span><b>${k}</b></span>`).join('')}</span>` });
  };
  GEN.share = c => {
    let g, q; do { g = 2 + c.rnd(4); q = 2 + c.rnd(9); } while (c.recent.includes(`shr:${g}:${q}`));
    const n = g * q, s = c.pick(Object.keys(SNACKS)), friends = c.shuffle(CUSTOMERS).slice(0, g);
    return pickQ(c, { key: `shr:${g}:${q}`, skill: 'share', ans: q, wrong: others(c, q, [1, 2, g], 1, 20), caption: `Share ${n} snacks equally with ${g} friends. How many does each get?`,
      prompt: [{ k: 'snk_share', t: 'Share' }].concat(NP(n), [{ k: 'snk_snacks_p', t: 'snacks.' }], NP(g), [{ k: 'snk_friends_p', t: 'friends.' }, { k: 'snk_friends_q', t: 'How many does each one get?' }]), say: x => `${n} ÷ ${g} = ${x}`,
      target: `<span class="snk-share"><span class="pile">${n}${icons(s, Math.min(n, 12), 'xs')}</span><span class="fr">${friends.map(f => `<i>${art.pic(f)}</i>`).join('')}</span></span>` });
  };
  GEN.money = c => {
    let p1, p2; do { p1 = 5 * (20 + c.rnd(120)); p2 = 5 * (20 + c.rnd(120)); } while (p1 + p2 > 1000 || c.recent.includes(`mon:${p1}:${p2}`));
    const tot = p1 + p2, s1 = c.pick(Object.keys(SNACKS)); let s2; do { s2 = c.pick(Object.keys(SNACKS)); } while (s2 === s1);
    return pickQ(c, { key: `mon:${p1}:${p2}`, skill: 'money', money: true, ans: tot, wrong: others(c, tot, [10, 100, 5, 50, 20], 5, 1100, 5), caption: `${fmt(p1)} and ${fmt(p2)}. How much in all?`,
      prompt: [{ k: 'snk_first', t: 'The first one costs' }].concat(MP(p1), [{ k: 'snk_second', t: 'The second one costs' }], MP(p2), [{ k: 'snk_hm_total', t: 'How much in all?' }]), say: x => `${fmt(p1)} + ${fmt(p2)} = ${fmt(x)}`,
      target: `<span class="snk-eq"><span class="snk-priced">${art.pic(s1)}${tag(p1)}</span><b class="op">+</b><span class="snk-priced">${art.pic(s2)}${tag(p2)}</span></span>` });
  };
  GEN.change510 = c => {
    const from = c.rnd(2) ? 500 : 1000; let price; do { price = from === 500 ? 5 * (10 + c.rnd(89)) : 500 + 5 * (1 + c.rnd(99)); } while (price >= from || from - price > 495 || c.recent.includes('c5:' + from + ':' + price));
    const chg = from - price, s = c.pick(Object.keys(SNACKS)), steps = []; let cur = price;
    [500, 100, 25, 10, 5, 1].forEach(v => { while (cur + v <= from && steps.length < 12) { steps.push(cur + v); cur += v; } });
    const hint3 = []; steps.forEach(v => hint3.push(...MP(v)));
    return payItem(c, { key: 'c5:' + from + ':' + price, skill: 'change510', tray: 'change5', target: chg, caption: `It costs ${fmt(price)}. I paid ${fmt(from)}. Give me my change.`,
      prompt: [{ k: 'snk_costs', t: 'It costs' }].concat(MP(price), [{ k: 'snk_ipaid', t: 'I paid' }], MP(from), [{ k: 'snk_givechange', t: 'Give me my change.' }]),
      targetHTML: (sn, w) => `<span class="snk-q">${who(w)}<span class="snk-priced">${art.pic(s)}${tag(price)}</span><span class="snk-paid">${billSVG(from === 500 ? 5 : 10, 'f')}</span></span>`, hint3, hint3Caption: `Count up: ${[price].concat(steps).map(fmt).join(', ')}` });
  };

  const DEF = { B: 'c5', K: 'c20', 1: 'addsub20', 2: 'twostep100', 3: 'groups' };
  LG.kit.register({
    id: 'snk', total: lv => (lv === 'B' || lv === 'K' ? 5 : 6),
    skills: {
      B: [{ id: 'c5', label: 'Orders of 1 to 5' }, { id: 'c10', label: 'Orders of 6 to 10' }, { id: 'cmp', label: 'Is the bag right?' }],
      K: [{ id: 'c20', label: 'Orders up to 20' }, { id: 'add10', label: 'Totals within 10' }, { id: 'sub10', label: 'Take away within 10' }, { id: 'cmp10', label: 'Check the bag up to 20' }],
      1: [{ id: 'addsub20', label: 'Add and subtract within 20' }, { id: 'missing20', label: 'Missing part within 20' }, { id: 'coins', label: 'Coin names and values' }, { id: 'pay', label: 'Pay up to 20 cents' }],
      2: [{ id: 'twostep100', label: 'Two-step within 100' }, { id: 'mixedcoins', label: 'Mixed coins to $1.00' }, { id: 'dollars', label: 'Pay with dollar bills' }, { id: 'change100', label: 'Change from $1.00' }],
      3: [{ id: 'groups', label: 'Equal groups' }, { id: 'share', label: 'Equal sharing' }, { id: 'money', label: 'Money in two steps' }, { id: 'change510', label: 'Change from $5 and $10' }],
    },
    how: lv => (lv === 'B' || lv === 'K' ? [{ k: 'snk_how', t: 'Tap the snacks to put them in the bag. Then tap the green check.' }] : [{ k: 'snk_how2', t: 'Tap the right answer or tap coins to pay and then tap the green check.' }]),
    make(level, c) {
      const sk = c.skill || DEF[level]; let it = GEN[sk](c);
      for (let t = 0; t < 8 && c.recent.includes(it.key); t++) it = GEN[sk](c);
      it.extraKeys = (it.extraKeys || []).concat(['snk_thanks', 'snk_thats', 'snk_again', 'snk_morefewer', 'snk_tryagain', 'fb_yes', 'fb_try']);
      return it;
    },
    board(it) {
      if (it.mode !== 'snack' && it.mode !== 'pay') return `<div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div>`;
      const pay = it.mode === 'pay';
      return `<div class="snk-board ${pay ? 'pay' : ''}"><div class="cards snk-tray">${it.cards.map(c => `<div class="card snk-snack ${c.cls || ''}" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}"><span class="pic"${c.v ? ` data-v="${c.v}"` : ''}>${c.html}</span></div>`).join('')}</div>
        <div class="snk-bar"><button class="snk-bag" data-act="k-bag" aria-label="Bag (tap to take one out)">${bagHTML(it)}</button>${pay ? `<button class="btn big snk-flip" data-act="k-flip" aria-label="Flip the coins over" style="--c:#6c8cff;--cd:#4a62c4">${flipIco}</button>` : ''}
        <button class="btn huge snk-done" data-act="k-done" aria-label="Done" style="--c:#3fc46a;--cd:#25963f">${check}</button></div></div>`;
    },
    tap(id, api) {
      const it = api.K.item; if (!TAPS[it.mode]) return api.defaultTap(id); if (it.bag.includes(id)) return;
      it.bag.push(id); api.sfx('pop'); refresh(it, api);
      const bag = document.querySelector('.snk-bag'); if (bag) { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); }
      if (it.mode === 'pay') { api.setCap(fmt(sumBag(it))); const d = it.coinOf[id].d; api.say([dClip(d)]).then(ok => { if (ok) api.armIdle(); }); return; }
      api.setCap(String(it.bag.length));
      api.say(num(Math.min(20, it.bag.length))).then(ok => { if (ok) api.armIdle(); });
    },
    act(act, t, api) {
      const K = api.K; if (!api.live() || K.lock || K.done) return;
      const it = K.item; if (!TAPS[it.mode]) return; api.clearIdle();
      if (act === 'k-flip') { const b = document.querySelector('.snk-board'); if (b) b.classList.toggle('flipped'); api.sfx('soft'); return; }
      if (act === 'k-bag') {
        if (!it.bag.length) return;
        it.bag.pop(); api.sfx('soft'); refresh(it, api); api.setCap(it.mode === 'pay' ? fmt(sumBag(it)) : String(it.bag.length));
        if (it.mode === 'pay') { api.armIdle(); return; }
        api.say(it.bag.length ? num(Math.min(20, it.bag.length)) : []).then(ok => { if (ok) api.armIdle(); });
      } else if (act === 'k-done') {
        const bag = document.querySelector('.snk-bag');
        if (it.mode === 'pay') {
          const got = sumBag(it);
          if (got === it.target$) { api.right(bag, { caption: `Thank you! That's just right.`, parts: [{ k: 'snk_thanks', t: "Thank you! That's just right." }] }, { a: got }); return; }
          const parts = (got ? [{ k: 'snk_thats', t: "That's" }].concat(MP(got)) : []).concat([{ k: 'snk_tryagain', t: "Let's try paying again." }]);
          it.bag = []; refresh(it, api);
          api.wrong(bag, { caption: got ? `That's ${fmt(got)}. Let's try paying again.` : "Let's try paying again.", parts }, { a: got }); return;
        }
        const got = it.bag.length;
        if (got === it.n) { api.right(bag, { caption: `Thank you! That's just right.`, parts: [{ k: 'snk_thanks', t: "Thank you! That's just right." }] }, { a: got }); return; }
        // SNK-018: count the bag aloud with her, then ask "more or fewer?" (the bag stays so she can add or take one out)
        const parts = (got > 0 && got <= 10 ? Array.from({ length: got }, (_, i) => num(i + 1)) : got ? [{ k: 'snk_thats', t: "That's" }, num(Math.min(20, got))] : []).concat([{ k: 'snk_morefewer', t: 'Do we need more or fewer?' }]);
        api.wrong(bag, { caption: got ? `That's ${got}. Do we need more or fewer?` : 'Do we need more or fewer?', parts }, { a: got });
      }
    },
    check(it, lv) {
      if (it.mode === 'snack') { if (it.tray.length < it.n) return 'tray too small'; if (lv === 'B' && (it.n < 1 || it.n > 10)) return 'B range'; if (lv === 'K' && (it.n < 11 || it.n > 20)) return 'K range'; }
      if (it.mode === 'pay') {
        if (!it.sol) return 'no way to pay ' + it.target$;
        const pen = it.tray.every(t => t.d === 'penny');
        if (it.skill === 'pay' && it.target$ > 20) return 'pay over 20';
        if (it.skill === 'pay' && it.tray.some(t => t.d === 'quarter' || DENOM[t.d].bill)) return 'pay tray has quarters or bills';
        if (it.skill === 'change100' && (it.target$ < 5 || it.target$ > 95)) return 'change range';
        if (it.skill === 'change510' && (it.target$ < 5 || it.target$ > 495)) return 'change510 range';
        if (it.skill === 'dollars' && (it.target$ < 105 || it.target$ > 395)) return 'dollars range';
      }
      if (it.type === 'pick') {
        const ok = it.cards.filter(c => c.ok); if (ok.length !== 1) return 'right answers ' + ok.length;
        if (it.skill === 'addsub20' || it.skill === 'missing20') { const a = +it.answer.slice(1); if (a < 0 || a > 20) return 'out of 20'; }
        if (it.skill === 'twostep100' && +it.answer.slice(1) > 100) return 'over 100';
        if (it.skill === 'groups' && +it.answer.slice(1) > 100) return 'groups over 100';
      }
    },
  });
})(window.LG = window.LG || {});

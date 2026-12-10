/* Snack Shop Counting. An animal customer orders snacks; later the learner also adds, takes away, pays with real-looking
   US coins and bills, checks the shopkeeper's bag and makes change.
   Beginner: orders 1-5 then 6-10 into a bag that is a five-frame or a ten-frame; fix the shopkeeper's bag (add or take out);
     who has more / fewer / the same with 1-6 (spread out and bunched up); numeral and quantity 0-5 (SNK-001, SNK-008, SNK-010).
   Kindergarten: orders 11-20 into two ten-frames, two-part totals and take-away within 10, "is the bag right?" (about one bag in five
     is wrong), comparing 4-10, how many are hiding, numeral and ten-frame 0-10 (SNK-011).
   1st grade: add/subtract and missing parts within 20, coin names and values (penny, dime, nickel, then quarter), paying up to 20 cents (SNK-012).
   2nd grade: two-step problems within 100, mixed coin totals up to $1.00, paying with dollar bills, making change from $1.00 (SNK-013).
   3rd grade (an extension beyond the numbered requirements): equal groups, equal sharing, multi-step money, change from $5 and $10 (SNK-014).
   Counting support fades: after 10 first-try answers on a counting skill the running numeral and the voice count stop; any hint brings them back. */
(function (LG) {
  const M = LG.art.more, art = LG.art;
  const SNACKS = { cookie: 'cookies', apple: 'apples', cupcake: 'cupcakes', strawberry: 'strawberries' };
  const SING = { cookie: { k: 'snk_s_cookie', t: 'cookie, please!' }, apple: { k: 'snk_s_apple', t: 'apple, please!' }, cupcake: { k: 'snk_s_cupcake', t: 'cupcake, please!' }, strawberry: { k: 'snk_s_strawberry', t: 'strawberry, please!' } };
  const PLUR = { cookie: { k: 'snk_cookies', t: 'cookies, please!' }, apple: { k: 'snk_apples', t: 'apples, please!' }, cupcake: { k: 'snk_cupcakes', t: 'cupcakes, please!' }, strawberry: { k: 'snk_strawberries', t: 'strawberries, please!' } };
  const CUSTOMERS = ['cat', 'dog', 'pig', 'cow', 'mouse', 'bear', 'fox', 'frog', 'duck', 'hen'];
  const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => ({ k: 'num_' + n, t: String(WORDS[n] || n) });
  const NP = n => LG.kit.numParts(n), MP = c => LG.kit.moneyParts(c);
  const fmt = c => (c < 100 ? c + '¢' : '$' + (c / 100).toFixed(2));
  const say$ = c => (c < 100 ? `${c} cents` : c % 100 === 0 ? `${c / 100} dollar${c === 100 ? '' : 's'}` : `${Math.floor(c / 100)} dollar${c < 200 ? '' : 's'} and ${c % 100} cents`);
  const PLUS = { k: 'nw_plus', t: 'plus' }, MINUS = { k: 'nw_minus', t: 'minus' }, TIMES = { k: 'nw_times', t: 'times' };
  /* lines with no recorded clip yet (tools/new-clips/snk.json): the device voice says them */
  const L = {
    fix: { k: 'new_snk_fix', t: 'Make it just right. Then tap the green check.' },
    check: { k: 'new_snk_check', t: 'Now tap the green check.' },
    takeout: { k: 'new_snk_takeout', t: 'That is too many. Tap the bag to take one out.' },
    whomore: { k: 'new_snk_whomore', t: 'Who has more?' },
    whofewer: { k: 'new_snk_whofewer', t: 'Who has fewer?' },
    orsame: { k: 'new_snk_orsame', t: 'Or do they have the same?' },
    same: { k: 'new_snk_same', t: 'They have the same.' },
    morethan: { k: 'new_snk_morethan', t: 'is more than' },
    fewerthan: { k: 'new_snk_fewerthan', t: 'is fewer than' },
    lineup: { k: 'new_snk_lineup', t: "Let's line them up." },
    thismany: { k: 'new_snk_thismany', t: 'Tap the plate with this many.' },
    hiding: { k: 'new_snk_hiding', t: 'Some went in the bag. How many are hiding?' },
  };
  const AGAIN = { k: 'snk_again', t: "Let's count again." }, YES = { k: 'fb_yes', t: 'Yes!' }, TRY = { k: 'fb_try', t: "Let's try another one." }, THATS = { k: 'snk_thats', t: "That's" };
  const ASKED = { k: 'snk_i_asked', t: 'I asked for' }, ISRIGHT = { k: 'snk_isright', t: 'Is the bag right?' }, AND = { k: 'mt_and', t: 'and' }, MAKE = { k: 'mt_makes', t: 'make' };
  const H3 = { k: 'hint3', t: 'This one.' }, H3B = { k: 'hint3b', t: 'Can you tap it?' };
  const count = n => Array.from({ length: Math.min(20, n) }, (_, i) => num(i + 1));   // "one, two, three ..." with the recorded number clips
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
  const statN = (c, sk) => { try { return LG.kit.skillStat(c.p.id, 'snk', sk).n; } catch (e) { return 0; } };

  const ftN = (c, sk) => (c.history || []).filter(i => i.s === 'snk:' + sk && i.ft).length;   // first-try answers so far on one skill
  const qs = sel => document.querySelector(sel);

  /* ---------- hint state (the kit keeps it; pictures follow it) ---------- */
  const KS = () => LG.kit.state;
  const hinted = () => { const K = KS(); return !!(K && K.hinted); };
  const hintAt = n => { const K = KS(); return !!(K && K.maxHint >= n); };
  /* Step 2 puts class snk-h2 on the game (frames, line-ups, counting numbers on the bag), step 3 adds snk-h3 (the counted answer). */
  function hintable(it) {
    const base = it.cls, own = it.onHint;
    Object.defineProperty(it, 'cls', { enumerable: true, get: () => base + (hintAt(2) ? ' snk-h2' : '') + (hintAt(3) ? ' snk-h3' : '') });
    it.onHint = (n, api) => { const g = qs('.game.k-snk'); if (g) { if (n >= 2) g.classList.add('snk-h2'); if (n >= 3) g.classList.add('snk-h3'); } if (own) own(n, api); };
    return it;
  }

  /* ---------- frames, dots and plates (drawn here) ---------- */
  /* Five-frame (cap 5), ten-frame (cap 10) or two ten-frames (cap 20). Boxes fill in order, top row first; anything past the last box sits outside. */
  function frames(snack, n, cap, added) {
    const pic = art.pic(snack), per = cap === 5 ? 5 : 10, nf = cap === 20 ? 2 : 1;
    const cell = i => (i < n ? `<i class="on${added && i === n - 1 ? ' new' : ''}" data-n="${i + 1}">${pic}</i>` : '<i></i>');
    let s = '';
    for (let f = 0; f < nf; f++) s += `<span class="snk-fr f${per}">${Array.from({ length: per }, (_, i) => cell(f * per + i)).join('')}</span>`;
    if (n > cap) s += `<span class="snk-spill">${Array.from({ length: n - cap }, (_, i) => cell(cap + i)).join('')}</span>`;
    return `<span class="snk-frames c${cap}">${s}</span>`;
  }
  /* order dots in rows of five, a gap after every ten (so 14 reads as ten and four) */
  function tenDots(n) {
    let s = '';
    for (let i = 0; i < n; i++) { const t = Math.floor(i / 10), j = i % 10; s += `<circle cx="${9 + (j % 5) * 16 + t * 92}" cy="${9 + Math.floor(j / 5) * 16}" r="6.2" fill="#ff5a5f"/>`; }
    return `<svg class="snk-dots" viewBox="0 0 ${Math.max(1, Math.ceil(n / 10)) * 92 - 10} 34" aria-hidden="true">${s}</svg>`;
  }
  /* snacks in rows of ten (five and five): the real amount for big piles */
  const tens = (snack, n) => `<span class="snk-tens">${Array.from({ length: Math.ceil(n / 10) }, (_, r) => `<span class="trow">${Array.from({ length: Math.min(10, n - r * 10) }, () => `<i>${art.pic(snack)}</i>`).join('')}</span>`).join('')}</span>`;
  const inner = id => { const s = art.pic(id); return s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>')); };
  /* Where n snacks sit on a plate: bunched up in the middle, or spread out over the whole plate (the widest of a few random tries).
     Plates on cards are tall (200 x 240); the plate in the question button is wide (200 x 140). big = up to 6 bigger snacks, else up to 10. */
  function spots(c, n, lay, big, tall) {
    const S = tall ? (big ? 54 : 40) : (big ? 40 : 30), H = tall ? 240 : 140;
    if (lay === 'bunch') {
      const cols = tall ? Math.max(1, Math.min(n, big ? 2 : 3)) : n <= 3 ? Math.max(1, n) : Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols), d = S * 0.9;
      return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), k = r === rows - 1 ? n - r * cols : cols; return [100 + (i % cols - (k - 1) / 2) * d, H / 2 + (r - (rows - 1) / 2) * d]; });
    }
    const cols = tall ? (big ? 2 : 3) : (big ? 3 : 5), rows = tall ? (big ? 3 : 4) : 2, cw = 172 / cols, rh = (H - 28) / rows, all = Array.from({ length: cols * rows }, (_, i) => i); let best = null, bs = -1;
    for (let t = 0; t < 10; t++) {
      const pickd = c.shuffle(all).slice(0, n), xs = pickd.map(i => i % cols), ys = pickd.map(i => Math.floor(i / cols));
      const sc = n ? (Math.max(...xs) - Math.min(...xs)) * cw + (Math.max(...ys) - Math.min(...ys)) * rh : 0;
      if (sc > bs) { bs = sc; best = pickd; }
    }
    const jx = Math.max(0, (cw - S) / 2 - 2), jy = Math.max(0, (rh - S) / 2 - 2), j = m => (c.rnd(7) - 3) / 3 * m;
    return best.sort((p, q) => p - q).map(i => [14 + cw * (i % cols + 0.5) + j(jx), 14 + rh * (Math.floor(i / cols) + 0.5) + j(jy)]);
  }
  function plate(snack, pts, big, tall) {
    const S = tall ? (big ? 54 : 40) : (big ? 40 : 30), H = tall ? 240 : 140, pic = inner(snack);
    return `<svg class="art snk-plate${tall ? ' tall' : ''}" viewBox="0 0 200 ${H}" aria-hidden="true"><rect x="3" y="3" width="194" height="${H - 6}" rx="30" fill="#fff"/><rect class="ns" x="13" y="13" width="174" height="${H - 26}" rx="22" fill="#eef0f7"/>${pts.map(p => `<svg class="sn" x="${(p[0] - S / 2).toFixed(1)}" y="${(p[1] - S / 2).toFixed(1)}" width="${S}" height="${S}" viewBox="0 0 100 100" overflow="visible">${pic}</svg>`).join('')}</svg>`;
  }
  const dotNum = n => ({ id: 'n' + n, label: String(n), hear: NP(n), html: `<span class="num"><b>${n}</b>${M.dots(n)}</span>` });
  const cardsHTML = cards => `<div class="cards">${cards.map(cd => LG.kit.api.cardHTML(cd)).join('')}</div>`;

  const TAPIT = 'This one! Can you tap it?';   // B and K captions never print the answer
  /* a card question: picture/equation on the left, three numeral or money cards */
  function pickQ(c, o) {
    const ans = o.ans, w = o.wrong, cards = c.shuffle([ans].concat(w)).map(v => Object.assign(o.money ? valCard(v) : numCard(v), { ok: v === ans }));
    const full = o.full;
    return {
      key: o.key, skill: o.skill, type: 'pick', answer: (o.money ? 'v' : 'n') + ans, cards, cls: 'n' + cards.length + ' snk snk-pick', caption: o.caption, prompt: o.prompt, promptShort: o.prompt,
      target: `<span class="snk-q">${o.target}</span>`,
      right: () => ({ caption: `Yes! ${o.say(ans)}`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(full || (o.money ? MP(ans) : NP(ans))) }),
      wrong: cd => ({ caption: "Let's try another one.", parts: [{ k: 'fb_try', t: "Let's try another one." }] }),
      hint1: o.prompt, hint2Drop: true, hint3: full || (o.money ? MP(ans) : NP(ans)), hint3Caption: o.h3cap || `${o.say(ans)}! Can you tap it?`,
    };
  }

  /* ---------- order items: tap snacks into the bag (a five-frame, a ten-frame or two ten-frames) ---------- */
  const whereEl = w => (w === 'bag' ? qs('.snk-bag') : w === 'done' ? qs('[data-act="k-done"]') : w ? LG.kit.api.el(w) : null);
  /* o: n (the order), size (snacks on the tray), cap (boxes in the bag), skill, dots, fade (no running numeral, no voice count until a hint),
        start (fix the bag: how many snacks the shopkeeper already put in) */
  function bagItem(c, o) {
    const n = o.n, snack = c.pick(Object.keys(SNACKS)), w = c.pick(CUSTOMERS), size = o.size, tray = Array.from({ length: size }, (_, i) => 's' + i);
    const fix = o.start != null, words = n === 1 ? 'one ' + snack : (WORDS[n] || n) + ' ' + SNACKS[snack];
    const asked = [ASKED, num(n), n === 1 ? SING[snack] : PLUR[snack], ISRIGHT];
    const order = n >= 2 && n <= 10 ? [{ k: 'snk_have_' + n, t: 'Can I have ' + WORDS[n] }, { k: 'snk_' + SNACKS[snack], t: SNACKS[snack] + ', please!' }]
      : [{ k: 'snk_can', t: 'Can I have' }, num(n), n === 1 ? SING[snack] : PLUR[snack]];
    const it = {
      key: fix ? `fix:${snack}:${o.start}>${n}` : snack + ':' + n, n, snack, who: w, tray, bag: fix ? tray.slice(0, o.start) : [], start: fix ? o.start : 0, fix, cap: o.cap, fade: !!o.fade,
      mode: 'snack', skill: o.skill, cls: 'snk snk' + size + (fix ? ' snk-fix' : ''),
      cards: tray.map(id => ({ id, label: snack, html: art.pic(snack) })),
      caption: fix ? `I asked for ${words}. Is the bag right? Make it just right.` : `Can I have ${words}, please?`,
      readCap: fix ? `I asked for ${words}. Is the bag right? ${L.fix.t}` : null,   // reading mode (js/kit.js): "then tap the green check" is not said, so it is shown
      prompt: fix ? asked.concat([L.fix]) : order, promptShort: fix ? asked : order,
      target: `<span class="qpic snk-who">${art.pic(w)}</span><span class="snk-order"><b class="qbig">${n}</b><span class="snk-osub"><i class="snk-osn">${art.pic(snack)}</i>${o.dots ? M.dots(n, '#ff5a5f') : ''}</span></span>`,
      demoEl: () => qs('[data-act="k-card"]:not(.used)'),
      /* the next right move from the bag as it is now: take one out when there are too many, the green check when it is right, else one more snack */
      where: () => (it.bag.length > n ? 'bag' : it.bag.length === n ? 'done' : tray.find(id => !it.bag.includes(id))),
      hintEl: () => whereEl(it.where()),
      onHint: (step, api) => refresh(it, api),   // any hint brings the numeral back; step 2 also numbers the snacks in the bag (css)
      get hint2Replace() { return (fix ? [AGAIN] : [{ k: 'snk_hint', t: 'Count with me! Tap one snack at a time.' }]).concat(count(it.bag.length)); },
      hint2Caption: fix ? "Let's count the bag." : 'Count with me! Tap one snack at a time.',
      get hint3Replace() { const s = it.where(); return s === 'bag' ? [L.takeout] : s === 'done' ? [num(n), L.check] : [H3, H3B]; },
      get hint3Caption() { const s = it.where(); return s === 'bag' ? 'Too many. Tap the bag to take one out.' : s === 'done' ? 'Now tap the green check.' : 'This one! Can you tap it?'; },
    };
    return hintable(it);
  }

  /* ---------- pay items: tap coins and bills into the till ---------- */
  function trayOf(spec) { const t = []; Object.keys(spec).forEach(d => { for (let i = 0; i < spec[d]; i++) t.push({ id: d + i, d, v: DENOM[d].v }); }); return t; }
  const TRAYS = { p14: { penny: 14 }, dp12: { dime: 2, penny: 10 }, dnp: { dime: 2, nickel: 2, penny: 8 }, dollars: { b1: 3, quarter: 3, dime: 3, nickel: 2, penny: 5 }, change100: { quarter: 3, dime: 4, nickel: 4, penny: 5 }, change5: { b1: 4, quarter: 3, dime: 3, nickel: 2, penny: 5 } };
  function solve(tray, target) { const sol = []; let rem = target; tray.slice().sort((a, b) => b.v - a.v).forEach(c => { if (c.v <= rem) { sol.push(c.id); rem -= c.v; } }); return rem ? null : sol; }
  const sumBag = it => it.bag.reduce((s, id) => s + it.coinOf[id].v, 0);
  /* The coins still on the tray that finish the payment from what is in the till now (biggest first): [] when it is already right,
     null when it cannot be finished without giving one back. The hint follows this, so it always gets there: every "take one out"
     makes the till smaller, and every coin it points at leaves a payment that can still be finished. */
  function finishPay(it) {
    const rem = it.target$ - sumBag(it); if (rem < 0) return null; if (!rem) return [];
    const left = it.tray.filter(t => !it.bag.includes(t.id)).sort((a, b) => b.v - a.v);
    const go = (i, r) => { if (!r) return []; for (let j = i; j < left.length; j++) { if (left[j].v > r || (j > i && left[j].v === left[j - 1].v)) continue; const rest = go(j + 1, r - left[j].v); if (rest) return [left[j].id].concat(rest); } return null; };
    return go(0, rem);
  }
  function payItem(c, o) {
    const tray = trayOf(TRAYS[o.tray]), target = o.target, snack = c.pick(Object.keys(SNACKS)), w = c.pick(CUSTOMERS), sol = solve(tray, target);
    const coinOf = {}; tray.forEach(t => { coinOf[t.id] = t; });
    const it = {
      key: o.key, skill: o.skill, mode: 'pay', target$: target, tray, coinOf, sol, bag: [], cls: 'snk snk-paymode snk-t' + o.tray + ' n0',
      cards: tray.map(t => ({ id: t.id, label: dName(t.d), html: dFace(t.d), v: fmt(t.v), cls: 'snk-coin snk-' + t.d })),
      caption: o.caption, prompt: o.prompt, promptShort: o.prompt,
      target: o.targetHTML(snack, w),
      demoEl: () => qs('[data-act="k-card"]'),
      where: () => { const f = finishPay(it); return f ? (f.length ? f[0] : 'done') : it.bag.length ? 'bag' : null; },
      hintEl: () => whereEl(it.where()),
      onHint: (n) => { if (n >= 2) { const b = qs('.snk-board'); if (b) b.classList.add('vals'); } },
      hint2Replace: o.hint2, hint2Caption: 'Look at the coin values! Pay the right amount.',
      hint3: o.hint3 || [], hint3Caption: o.hint3Caption || 'This one! Can you tap it?',
    };
    if (!it.hint2Replace || !it.hint2Replace.length) delete it.hint2Replace;
    return hintable(it);
  }
  function chip(it, id) { const t = it.coinOf[id]; return `<i class="chip ${DENOM[t.d].bill ? 'bl' : ''}">${DENOM[t.d].bill ? billSVG(DENOM[t.d].bill, 'f') : coinSVG(DENOM[t.d].coin, 'f')}</i>`; }
  function bagHTML(it, added) {
    if (it.mode === 'pay') return `<span class="snk-bagart">${art.pic('bag')}</span><span class="snk-in pay">${it.bag.slice(-9).map(id => chip(it, id)).join('')}</span><b class="snk-count pay">${fmt(sumBag(it))}</b>`;
    /* SNK-010/011: the bag is the frame. The running numeral is support that fades (it.fade) and comes back with any hint. */
    return `<span class="snk-bagart">${art.pic('bag')}</span>${frames(it.snack, it.bag.length, it.cap, added)}${!it.fade || hinted() ? `<b class="snk-count">${it.bag.length}</b>` : ''}`;
  }
  function refresh(it, api, added) {
    const b = qs('.snk-bag'); if (b) b.innerHTML = bagHTML(it, added);
    it.tray.forEach(t => { const id = t.id || t, e = api.el(id); if (e) e.classList.toggle('used', it.bag.includes(id)); });
  }
  /* at the model step the glow moves with her: the next snack or coin, the bag when there is too much, the green check when it is right */
  function reglow(it, api) {
    const K = api.K; if (!K || K.hint < 3 || K.done || !it.hintEl) return;
    document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
    const t = it.hintEl(); if (t) t.classList.add('glow', 'arrow');
  }
  const TAPS = { snack: 1, pay: 1 };

  /* ---------- check items (Kindergarten): is the shopkeeper's bag right? About one bag in five is wrong (SNK-008). ---------- */
  function checkItem(c, o) {
    const snack = c.pick(Object.keys(SNACKS)), w = c.pick(CUSTOMERS), n = o.n, bad = c.rnd(5) === 0;
    let got = n; if (bad) { const d = (o.easy ? 2 : 1 + c.rnd(2)) * (c.rnd(2) ? 1 : -1); got = n + d; if (got < 1 || got > o.max) got = n - d; }
    const right = got === n;
    const cards = [
      { id: 'yes', label: 'Yes, it is right', ok: right, hear: [{ k: 'snk_yes_right', t: "Yes it's right!" }], html: `<span class="snk-yn yes"><svg viewBox="0 0 48 48"><path d="M10 25l9 9 19-21" fill="none" stroke="#2f9e44" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>` },
      { id: 'no', label: 'No, not right', ok: !right, hear: [{ k: 'snk_no_wrong', t: "No it's not right." }], html: `<span class="snk-yn no"><svg viewBox="0 0 48 48"><path d="M13 13l22 22M35 13L13 35" fill="none" stroke="#e03131" stroke-width="7" stroke-linecap="round"/></svg></span>` },
    ];
    const prompt = [ASKED, num(n), n === 1 ? SING[snack] : PLUR[snack], ISRIGHT];
    return hintable({
      key: `chk:${snack}:${n}:${got}`, skill: o.skill, type: 'check', n, got, answer: right ? 'yes' : 'no', cards, cls: 'n2 snk snk-check', caption: `I asked for ${n} ${n === 1 ? snack : SNACKS[snack]}. Is the bag right?`, prompt, promptShort: prompt,
      target: `<span class="qpic snk-who">${art.pic(w)}</span><span class="snk-order"><b class="qbig">${n}</b>${tenDots(n)}</span>`,
      board: it => `<div class="snk-chk"><div class="snk-chkbag"><span class="snk-bagart">${art.pic('bag')}</span>${frames(snack, got, 20)}</div>${cardsHTML(it.cards)}</div>`,
      /* catching the wrong bag: "That's 13. I asked for 14." (no "Yes! ... No it's not right.") */
      right: () => (right ? { caption: "Yes! It's just right.", parts: [YES, { k: 'snk_thanks', t: "Thank you! That's just right." }] }
        : { caption: `Good catch! That's ${got}. I asked for ${n}.`, parts: [THATS, num(got), ASKED, num(n)] }),
      wrong: () => ({ caption: "Let's look again.", parts: [TRY] }),
      hint1: prompt, hint2Replace: [AGAIN], hint2Caption: "Let's count the snacks in the bag.",   // step 2 numbers the snacks in the bag (css); she still compares with the order
      hint3Replace: count(got).concat(right ? [{ k: 'snk_yes_right', t: "Yes it's right!" }] : [ASKED, num(n), { k: 'snk_no_wrong', t: "No it's not right." }], [H3B]),
      hint3Caption: TAPIT,
    });
  }

  /* ---------- who has more / fewer / the same: two customers' plates side by side ---------- */
  const askIcon = q => `<svg class="snk-ask" viewBox="0 0 120 60" aria-hidden="true"><g fill="#ff8a3d">${[[18, 46], [34, 46], [50, 46], [26, 32], [42, 32], [34, 18]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="7"/>`).join('')}<circle cx="91" cy="46" r="7"/><circle cx="107" cy="46" r="7"/></g>${q === 'more' ? '<ellipse cx="34" cy="33" rx="31" ry="27"' : '<ellipse cx="99" cy="46" rx="20" ry="13"'} fill="none" stroke="#2f6fd6" stroke-width="4" stroke-dasharray="7 5"/></svg>`;
  const sameIcon = `<svg class="snk-sameic" viewBox="0 0 120 60" aria-hidden="true"><g fill="#fff" stroke="#3b2f63" stroke-width="3"><rect x="4" y="14" width="42" height="32" rx="9"/><rect x="74" y="14" width="42" height="32" rx="9"/></g><g fill="#ff8a3d"><circle cx="17" cy="30" r="6.5"/><circle cx="33" cy="30" r="6.5"/><circle cx="87" cy="30" r="6.5"/><circle cx="103" cy="30" r="6.5"/></g><path d="M53 25h14M53 35h14" fill="none" stroke="#2f6fd6" stroke-width="5" stroke-linecap="round"/></svg>`;
  /* o: lo, hi (quantities), big (bigger snacks, plates of up to 6), skill */
  function moreItem(c, o) {
    const snack = c.pick(Object.keys(SNACKS)), ws = c.shuffle(CUSTOMERS).slice(0, 2), easy = !!c.easy, q = c.rnd(2) ? 'more' : 'fewer';
    /* A third card, "the same", is there in two questions out of five (never when easing off); it is the answer for one in three of those. */
    const three = !easy && c.rnd(5) < 2, same = three && c.rnd(3) === 0, R = lo => lo + c.rnd(o.hi - lo + 1);
    let a, b;
    if (same) a = b = R(Math.max(3, o.lo)); else do { a = R(o.lo); b = R(o.lo); } while (a === b || (easy && Math.abs(a - b) < 2));
    /* Conservation: the same number spread out and bunched up; or the smaller group spread wide so it looks bigger. Counting beats looks. */
    let la, lb, trap = false; const few = a < b ? 0 : 1, r = c.rnd(4);
    if (same) { [la, lb] = c.shuffle(['spread', 'bunch']); trap = true; }
    else if (easy || r === 3) la = lb = c.pick(['spread', 'bunch']);
    else { const lay = r < 2 ? ['spread', 'bunch'] : ['bunch', 'spread']; la = lay[few]; lb = lay[1 - few]; trap = r < 2 && Math.min(a, b) >= 2; }
    const big = a > b ? a : b, small = a > b ? b : a, ans = same ? 'same' : (q === 'more') === (a > b) ? 'pa' : 'pb';
    const pc = (id, w, n, lay) => ({ id, n, label: `the ${w}'s plate`, ok: id === ans, cls: 'snk-plc', html: `<span class="snk-pc"><span class="snk-pcw">${art.pic(w)}</span>${plate(snack, spots(c, n, lay, o.big, true), o.big, true)}</span>` });
    const cards = [pc('pa', ws[0], a, la), pc('pb', ws[1], b, lb)];
    if (three) cards.push({ id: 'same', label: 'the same', ok: same, cls: 'snk-samec', hear: [L.same], html: sameIcon });
    const ask = [q === 'more' ? L.whomore : L.whofewer].concat(three ? [L.orsame] : []), cap = (q === 'more' ? 'Who has more?' : 'Who has fewer?') + (three ? ' Or do they have the same?' : '');
    const fact = same ? [L.same] : q === 'more' ? [num(big), L.morethan, num(small)] : [num(small), L.fewerthan, num(big)];
    const factT = same ? `${a} and ${b}: they have the same.` : q === 'more' ? `${big} is more than ${small}.` : `${small} is fewer than ${big}.`;
    const row = (w, n) => `<div class="lrow"><span class="lw">${art.pic(w)}</span>${Array.from({ length: n }, (_, i) => `<i data-n="${i + 1}">${art.pic(snack)}</i>`).join('')}<b class="ln">${n}</b></div>`;
    return hintable({
      key: `${o.skill}:${q}:${a}:${b}:${cards.length}`, skill: o.skill, type: 'more', meta: { a, b, q, same, three, la, lb, trap }, answer: ans, cards, cls: 'n' + cards.length + ' snk snk-more', caption: cap, prompt: ask, promptShort: ask,
      target: `<span class="snk-q">${askIcon(q)}</span>`,
      board: it => `<div class="snk-cmpb"><div class="snk-lineup">${row(ws[0], a)}${row(ws[1], b)}</div>${cardsHTML(it.cards)}</div>`,
      right: () => ({ caption: 'Yes! ' + factT, parts: [YES].concat(same ? [num(a), AND, num(b)] : [], fact) }),
      wrong: () => ({ caption: "Let's count them.", parts: [AGAIN] }),
      /* step 2 lines the two groups up one-to-one above the plates; step 3 counts both rows aloud and says which is more */
      hint1: ask, hint2Replace: [L.lineup].concat(ask), hint2Caption: "Let's line them up. " + cap,
      hint3Replace: count(a).concat(count(b), fact, [H3B]), hint3Caption: TAPIT,
    });
  }

  /* ---------- numeral and quantity, both ways: see a numeral and tap the plate with that many; see a plate and tap the numeral ---------- */
  /* o: hi (5 or 10), ten (ten-frame plates), skill */
  function matchItem(c, o) {
    const snack = c.pick(Object.keys(SNACKS)), easy = !!c.easy, toNum = c.rnd(2) === 0;
    const used = c.recent.filter(k => k.startsWith(o.skill + ':')).slice(-2).map(k => +k.split(':')[2]);
    let n; do { n = c.rnd(o.hi + 1); } while (used.includes(n));
    const wr = others(c, n, easy ? [2, 3] : [1, 2], 0, o.hi), cnt = n ? count(n) : [num(0)];
    /* a plate: loose snacks (Beginner) that step 2 puts into a five-frame, or a ten-frame tray (Kindergarten) */
    const pl = (k, tall) => (o.ten ? `<span class="snk-pm ten">${frames(snack, k, 10)}</span>` : `<span class="snk-pm"><span class="loose">${plate(snack, spots(c, k, c.pick(['spread', 'bunch']), true, tall), true, tall)}</span><span class="framed">${frames(snack, k, 5)}</span></span>`);
    const base = { key: `${o.skill}:${toNum ? 'q' : 'n'}:${n}`, skill: o.skill, type: 'match', meta: { n, toNum }, hint2Drop: !!o.ten };
    if (toNum) {
      const ask = [{ k: 'snk_hm_all', t: 'How many in all?' }];
      return hintable(Object.assign(base, {
        answer: 'n' + n, cards: c.shuffle([n].concat(wr)).map(v => Object.assign(numCard(v), { n: v, ok: v === n })), cls: 'n3 snk snk-pick snk-match', caption: 'How many in all?', prompt: ask, promptShort: ask,
        target: `<span class="snk-q"><span class="snk-tp">${pl(n)}</span></span>`,
        right: () => ({ caption: `Yes! ${n}.`, parts: [YES, num(n)] }),
        wrong: cd => ({ caption: "Let's count again.", parts: [THATS, num(cd.n), AGAIN] }),
        hint1: ask, hint2Replace: o.ten ? undefined : [L.lineup].concat(ask), hint2Caption: o.ten ? undefined : "Let's line them up. How many in all?",
        hint3: cnt, hint3Caption: 'Count with me. Can you tap it?',
      }));
    }
    /* the numeral is not read out in the question (that is the skill); the first hint step reads it */
    const ask = [L.thismany], named = ask.concat([num(n)]);
    return hintable(Object.assign(base, {
      answer: 'p' + n, cards: c.shuffle([n].concat(wr)).map(v => ({ id: 'p' + v, n: v, label: 'a plate', ok: v === n, cls: 'snk-plc', html: pl(v, true) })), cls: 'n3 snk snk-match', caption: 'Tap the plate with this many.', prompt: ask, promptShort: ask,
      target: `<span class="snk-q"><b class="qbig">${n}</b></span>`,
      right: () => ({ caption: `Yes! ${n}.`, parts: [YES, num(n)] }),
      wrong: cd => ({ caption: "Let's count again.", parts: [THATS, num(cd.n), AGAIN] }),
      hint1: named, hint2Replace: o.ten ? undefined : [L.lineup].concat(named), hint2Caption: o.ten ? undefined : "Let's line them up. Tap the plate with this many.",
      hint3: cnt, hint3Caption: 'Count with me. Can you tap it?',
    }));
  }

  /* ---------- how many are hiding? N snacks, some go into the closed bag, the rest stay in view ---------- */
  function hideItem(c) {
    const snack = c.pick(Object.keys(SNACKS)), w = c.pick(CUSTOMERS), easy = !!c.easy;
    let N, k; do { N = easy ? 3 + c.rnd(4) : 4 + c.rnd(7); k = 1 + c.rnd(N - 1); } while (c.recent.includes(`hide:${N}:${k}`) && c.rnd(4));
    const vis = N - k, wr = others(c, k, [1, 2], 0, N);
    if (!easy && vis !== k && !wr.includes(vis) && c.rnd(2)) wr[0] = vis;   // the ones still in view are a tempting wrong answer
    const cards = c.shuffle([k].concat(wr)).map(v => Object.assign(dotNum(v), { n: v, ok: v === k }));
    const ask = [{ k: 'snk_have', t: 'I have' }, num(N), L.hiding];
    const cell = i => (i < vis ? `<i class="v">${art.pic(snack)}</i>` : `<i class="h" data-n="${i - vis + 1}" style="--j:${i - vis}">${art.pic(snack)}</i>`);
    return hintable({
      key: `hide:${N}:${k}`, skill: 'hide', type: 'hide', meta: { N, k, vis }, answer: 'n' + k, cards, cls: 'n3 snk snk-pick snk-hide', caption: `I have ${N}. Some went in the bag. How many are hiding?`, prompt: ask, promptShort: ask,
      target: `<span class="snk-q"><span class="qpic snk-who">${art.pic(w)}</span><span class="snk-order"><b class="qbig">${N}</b><span class="snk-osub"><i class="snk-osn">${art.pic(snack)}</i></span></span></span>`,
      board: it => `<div class="snk-hideb"><div class="snk-scene"><span class="snk-strip">${Array.from({ length: N }, (_, i) => cell(i)).join('')}</span><span class="snk-hbag">${art.pic('bag')}<b>?</b></span></div>${cardsHTML(it.cards)}</div>`,
      right: () => ({ caption: `Yes! ${k} and ${vis} make ${N}.`, parts: [YES, num(k), AND, num(vis), MAKE, num(N)] }),
      wrong: () => ({ caption: "Let's try another one.", parts: [TRY] }),
      /* step 2 draws a box for every one of the N snacks (the hidden ones are empty boxes); step 3 opens the bag and counts the hidden ones */
      hint1: ask, hint2Replace: [{ k: 'mt_empty', t: 'Count the empty boxes.' }], hint2Caption: 'Count the empty boxes.',
      hint3: count(k), hint3Caption: 'Count the empty boxes. Can you tap it?',
    });
  }

  /* ---------- generators per skill ---------- */
  const GEN = {
    /* counting skills: once she has 10 first-try answers the running numeral and the voice count stop (they come back with any hint) */
    c5: c => { let n; do { n = 1 + c.rnd(5); } while (c.recent.slice(-2).some(k => k.endsWith(':' + n)) && c.rnd(4)); return bagItem(c, { n, size: 6, cap: 5, dots: true, skill: 'c5', fade: ftN(c, 'c5') >= 10 }); },
    c10: c => { let n; do { n = 6 + c.rnd(5); } while (c.recent.slice(-2).some(k => k.endsWith(':' + n)) && c.rnd(4)); return bagItem(c, { n, size: 12, cap: 10, dots: true, skill: 'c10', fade: ftN(c, 'c10') >= 10 }); },
    /* fix the bag: the shopkeeper's bag arrives one or two off (right about one time in five); she adds or takes out, then taps the check.
       No running numeral here: reading the bag's number off would skip the counting. Easing off: orders to 5, one off only. */
    cmp: c => {
      const easy = !!c.easy, n = 2 + c.rnd(easy ? 4 : 7), small = n <= 5, size = small ? 6 : 12;
      const starts = (c.rnd(5) === 0 ? [0] : easy ? [-1, 1] : [-2, -1, 1, 2]).map(d => n + d).filter(g => g >= 1 && g <= size);
      return bagItem(c, { n, size, cap: small ? 5 : 10, dots: true, skill: 'cmp', start: c.pick(starts), fade: true });
    },
    c20: c => { let n; do { n = 11 + c.rnd(10); } while (c.recent.slice(-2).some(k => k.endsWith(':' + n)) && c.rnd(4)); return bagItem(c, { n, size: 20, cap: 20, dots: false, skill: 'c20', fade: ftN(c, 'c20') >= 10 }); },
    more: c => moreItem(c, { lo: 1, hi: 6, big: true, skill: 'more' }),
    match: c => matchItem(c, { hi: 5, skill: 'match' }),
    more10: c => moreItem(c, { lo: 4, hi: 10, big: false, skill: 'more10' }),
    hide: c => hideItem(c),
    match10: c => matchItem(c, { hi: 10, ten: true, skill: 'match10' }),
    add10: c => {
      const a = 1 + c.rnd(8), b = 1 + c.rnd(Math.min(9, 10 - a)), s1 = c.pick(Object.keys(SNACKS)); let s2; do { s2 = c.pick(Object.keys(SNACKS)); } while (s2 === s1);
      return pickQ(c, { h3cap: TAPIT, key: `add10:${a}+${b}`, skill: 'add10', ans: a + b, wrong: others(c, a + b, [1, 2, 3], 1, 12), caption: `${a} + ${b}. How many in all?`, prompt: NP(a).concat([PLUS], NP(b), [{ k: 'snk_hm_all', t: 'How many in all?' }]), say: x => `${a} + ${b} = ${x}`,
        target: `<span class="snk-eq">${icons(s1, a, 'sm')}<b class="op">+</b>${icons(s2, b, 'sm')}</span>` });
    },
    sub10: c => {
      const n = 3 + c.rnd(8), k = 1 + c.rnd(n - 1), s = c.pick(Object.keys(SNACKS));
      return pickQ(c, { h3cap: TAPIT, key: `sub10:${n}-${k}`, skill: 'sub10', ans: n - k, wrong: others(c, n - k, [1, 2, k], 0, 10), caption: `${n} − ${k}. How many are left?`, prompt: NP(n).concat([MINUS], NP(k), [{ k: 'snk_hm_left', t: 'How many are left?' }]), say: x => `${n} − ${k} = ${x}`,
        target: `<span class="snk-eq">${icons(s, n, 'sm', k)}</span>` });
    },
    cmp10: c => checkItem(c, { n: 8 + c.rnd(c.easy ? 7 : 13), max: 20, skill: 'cmp10', easy: c.easy }),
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
      /* three coins from the first question (never a two-card coin flip); the quarter joins after 8 right answers (SNK-012 order) */
      const n = statN(c, 'coins'), pool = n < 8 ? ['penny', 'dime', 'nickel'] : ['penny', 'dime', 'nickel', 'quarter'];
      /* never the same coin twice running: take a coin not asked lately, or at least not the one just asked */
      const seen = c.recent.filter(k => k.startsWith('coins:')).map(k => k.split(':')[1]), prev = (c.recent[c.recent.length - 1] || '').split(':');
      let opts = pool.filter(x => !seen.includes(x)); if (!opts.length) opts = pool.filter(x => !(prev[0] === 'coins' && prev[1] === x));
      const id = c.pick(opts), side = c.rnd(2) ? 'f' : 'b';
      if (c.rnd(2) === 0) { // how many cents?
        const vals = pool.map(p => COIN[p].v), ans = COIN[id].v, w = c.shuffle(vals.filter(v => v !== ans)).slice(0, 2);
        const cardsV = c.shuffle([ans].concat(w)).map(v => Object.assign(valCard(v), { ok: v === ans }));
        const prompt = [{ k: 'snk_hm_cents', t: 'How many cents is this coin?' }];
        return { key: 'coins:' + id + ':v', skill: 'coins', type: 'pick', coin: id, answer: 'v' + ans, cards: cardsV, cls: 'n3 snk snk-pick', caption: 'How many cents is this coin?', prompt, promptShort: prompt,
          target: `<span class="snk-q"><span class="snk-bigcoin">${coinSVG(id, side)}</span></span>`,
          right: () => ({ caption: `Yes! A ${COIN[id].nameT} is ${say$(ans)}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: COIN[id].clip, t: COIN[id].say }] }), wrong: () => ({ caption: "Let's try another one.", parts: [{ k: 'fb_try', t: "Let's try another one." }] }),
          hint1: prompt, hint2Drop: true, hint3: [{ k: COIN[id].clip, t: COIN[id].say }], hint3Caption: `A ${COIN[id].nameT} is ${say$(ans)}. Can you tap it?` };
      }
      const w = c.shuffle(pool.filter(p => p !== id)).slice(0, 2), ids = c.shuffle([id].concat(w));
      const cards = ids.map(p => ({ id: p, label: COIN[p].nameT, ok: p === id, hear: [{ k: COIN[p].clip, t: COIN[p].say }], html: `<span class="snk-bigcoin">${coinSVG(p, side)}</span>` }));
      const prompt = [{ k: 'snk_tapthe', t: 'Tap the' }, { k: COIN[id].name, t: COIN[id].nameT }];
      /* each coin's speaker says its name, which is the answer here: pressing one turns the question into practice (hearHint) */
      return { key: 'coins:' + id, skill: 'coins', type: 'pick', coin: id, hearHint: true, answer: id, cards, cls: 'n' + cards.length + ' snk snk-pick snk-coinpick', caption: `Tap the ${COIN[id].nameT}.`, prompt, promptShort: prompt,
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
      target: `<span class="snk-share"><span class="pile"><b>${n}</b>${tens(s, n)}</span><span class="fr">${friends.map(f => `<i>${art.pic(f)}</i>`).join('')}</span></span>` });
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
      B: [{ id: 'c5', label: 'Orders of 1 to 5' }, { id: 'c10', label: 'Orders of 6 to 10' }, { id: 'cmp', label: 'Fix the bag (add or take out)' },
        { id: 'more', label: 'Who has more, fewer or the same (1 to 6)' }, { id: 'match', label: 'Match numbers and amounts, 0 to 5' }],
      K: [{ id: 'c20', label: 'Orders up to 20' }, { id: 'add10', label: 'Totals within 10' }, { id: 'sub10', label: 'Take away within 10' }, { id: 'cmp10', label: 'Check the bag up to 20' },
        { id: 'more10', label: 'Who has more, fewer or the same (4 to 10)' }, { id: 'hide', label: 'How many are hiding (within 10)' }, { id: 'match10', label: 'Match numbers and ten-frames, 0 to 10' }],
      1: [{ id: 'addsub20', label: 'Add and subtract within 20' }, { id: 'missing20', label: 'Missing part within 20' }, { id: 'coins', label: 'Coin names and values' }, { id: 'pay', label: 'Pay up to 20 cents' }],
      2: [{ id: 'twostep100', label: 'Two-step within 100' }, { id: 'mixedcoins', label: 'Mixed coins to $1.00' }, { id: 'dollars', label: 'Pay with dollar bills' }, { id: 'change100', label: 'Change from $1.00' }],
      3: [{ id: 'groups', label: 'Equal groups' }, { id: 'share', label: 'Equal sharing' }, { id: 'money', label: 'Money in two steps' }, { id: 'change510', label: 'Change from $5 and $10' }],
    },
    /* the "how to play" line fits the first question: filling the bag, or (from 1st grade) answer cards and coins */
    how(lv) {
      const K = LG.kit.state, it = K && K.item;
      if (it && it.mode === 'snack' && !it.fix) return [{ k: 'snk_how', t: 'Tap the snacks to put them in the bag. Then tap the green check.' }];
      if (it && lv !== 'B' && lv !== 'K') return [{ k: 'snk_how2', t: 'Tap the right answer or tap coins to pay and then tap the green check.' }];
      return [];
    },
    make(level, c) {
      const sk = c.skill && GEN[c.skill] ? c.skill : DEF[level]; let it = GEN[sk](c);
      for (let t = 0; t < 8 && c.recent.includes(it.key); t++) it = GEN[sk](c);
      it.extraKeys = (it.extraKeys || []).concat(['snk_thanks', 'snk_thats', 'snk_again', 'snk_morefewer', 'snk_tryagain', 'fb_yes', 'fb_try', 'snk_how', 'snk_how2', L.check.k]);
      return it;
    },
    board(it) {
      if (it.mode !== 'snack' && it.mode !== 'pay') return cardsHTML(it.cards);
      const pay = it.mode === 'pay';
      return `<div class="snk-board ${pay ? 'pay' : ''}${pay && hintAt(2) ? ' vals' : ''}"><div class="cards snk-tray">${it.cards.map(c => `<div class="card snk-snack ${c.cls || ''}${it.bag.includes(c.id) ? ' used' : ''}" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}"><span class="pic"${c.v ? ` data-v="${c.v}"` : ''}>${c.html}</span></div>`).join('')}</div>
        <div class="snk-bar"><button class="snk-bag" data-act="k-bag" aria-label="Bag (tap to take one out)">${bagHTML(it)}</button>${pay ? `<button class="btn big snk-flip" data-act="k-flip" aria-label="Flip the coins over" style="--c:#6c8cff;--cd:#4a62c4">${flipIco}</button>` : ''}
        <button class="btn huge snk-done" data-act="k-done" aria-label="Done" style="--c:#3fc46a;--cd:#25963f">${check}</button></div></div>`;
    },
    tap(id, api) {
      const K = api.K, it = K.item; if (!TAPS[it.mode]) return api.defaultTap(id); if (it.bag.includes(id)) return;
      it.bag.push(id); api.sfx('pop'); refresh(it, api, true);
      const bag = qs('.snk-bag'); if (bag) { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); }
      reglow(it, api);
      const model = K.hint >= 3 && it.where() === 'done' ? [L.check] : [];   // at the model step Ollie says when to stop
      if (it.mode === 'pay') { api.setCap(fmt(sumBag(it))); const d = it.coinOf[id].d; api.say([dClip(d)].concat(model)).then(ok => { if (ok) api.armIdle(); }); return; }
      if (it.fade && !K.hinted) { api.armIdle(); return; }   // counting support has faded: no numeral, no voice count
      api.setCap(String(it.bag.length));
      api.say([num(Math.min(20, it.bag.length))].concat(model)).then(ok => { if (ok) api.armIdle(); });
    },
    act(act, t, api) {
      const K = api.K; if (!api.live() || K.lock || K.done) return;
      const it = K.item; if (!TAPS[it.mode]) return; api.clearIdle();
      if (act === 'k-flip') { const b = qs('.snk-board'); if (b) b.classList.toggle('flipped'); api.sfx('soft'); return; }
      if (act === 'k-bag') {
        if (!it.bag.length) return;
        it.bag.pop(); api.sfx('soft'); refresh(it, api); reglow(it, api);
        if (it.mode === 'pay') { api.setCap(fmt(sumBag(it))); api.armIdle(); return; }
        if (it.fade && !K.hinted) { api.armIdle(); return; }
        api.setCap(String(it.bag.length));
        api.say((it.bag.length ? [num(Math.min(20, it.bag.length))] : []).concat(K.hint >= 3 && it.where() === 'done' ? [L.check] : [])).then(ok => { if (ok) api.armIdle(); });
      } else if (act === 'k-done') {
        const bag = qs('.snk-bag');
        if (it.mode === 'pay') {
          const got = sumBag(it);
          if (got === it.target$) { api.right(bag, { caption: `Thank you! That's just right.`, parts: [{ k: 'snk_thanks', t: "Thank you! That's just right." }] }, { a: got }); return; }
          const parts = (got ? [THATS].concat(MP(got)) : []).concat([{ k: 'snk_tryagain', t: "Let's try paying again." }]);
          it.bag = []; refresh(it, api);
          api.wrong(bag, { caption: got ? `That's ${fmt(got)}. Let's try paying again.` : "Let's try paying again.", parts }, { a: got }); return;
        }
        const got = it.bag.length;
        if (got === it.n) { api.right(bag, { caption: `${got}! Thank you! That's just right.`, parts: [num(got), { k: 'snk_thanks', t: "Thank you! That's just right." }] }, { a: got }); return; }
        // SNK-018: count the whole bag aloud with her (up to 20), then ask "more or fewer?" (the bag stays so she can add or take one out)
        const parts = count(got).concat([{ k: 'snk_morefewer', t: 'Do we need more or fewer?' }]);
        api.wrong(bag, { caption: got ? `That's ${got}. Do we need more or fewer?` : 'Do we need more or fewer?', parts, wait: 8000 + got * 1300 }, { a: got });
      }
    },
    check(it, lv) {
      if (it.mode === 'snack') { if (it.tray.length < it.n) return 'tray too small'; if (it.n > it.cap) return 'order does not fit the frame'; if (lv === 'B' && (it.n < 1 || it.n > 10)) return 'B range'; if (lv === 'K' && (it.n < 11 || it.n > 20)) return 'K range'; }
      if (it.type === 'more' || it.type === 'match' || it.type === 'hide' || it.type === 'check') { if (it.cards.filter(c => c.ok).length !== 1) return 'right answers'; }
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

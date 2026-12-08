/* Snack Shop Counting: generator and rule checks.  Run: node tools/t-snk.js */
const assert = require('assert'), fs = require('fs'), path = require('path');
const h = require('./harness')(), { LG, S, kit } = h;
const NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'snk.json'), 'utf8'));
const game = kit.games.snk; assert.ok(game, 'snk is registered');
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });
const ctxOf = (level, skill, o) => Object.assign({ idx: 0, recent: [], p, shuffle, pick, rnd, round: { id: 'snk', level, total: 5, idx: 0, recent: [] }, history: [], skill, easy: false, adult: false }, o || {});
const count = (s, sub) => s.split(sub).length - 1;
const usedNew = new Set();
function keysOk(parts, where) {
  assert.ok(Array.isArray(parts), where + ': spoken parts are a list');
  parts.forEach(x => {
    assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every part is {k, t}: ' + JSON.stringify(x));
    if (/^new_/.test(x.k)) { assert.strictEqual(NEW[x.k], x.t, where + ': ' + x.k + ' is listed in new-clips/snk.json with the same words'); usedNew.add(x.k); }
    else assert.ok(LG.audioPack[x.k], where + ': ' + x.k + ' is a recorded clip');
  });
}
/* every line an item can speak, in whatever state it is in now */
function speak(it, where) {
  ['prompt', 'promptShort', 'hint1', 'hint2', 'hint2Replace', 'hint3', 'hint3Replace'].forEach(f => { if (it[f] !== undefined) keysOk(it[f], where + '.' + f); });
  it.cards.forEach(cd => {
    if (cd.hear) keysOk(cd.hear, where + '.hear');
    if (it.right && cd.ok) { const fb = it.right(cd); keysOk(fb.parts, where + '.right'); assert.ok(fb.caption); }
    if (it.wrong && !cd.ok && !it.mode) { const fb = it.wrong(cd); keysOk(fb.parts, where + '.wrong'); }
  });
  (it.extraKeys || []).forEach(k => assert.ok(LG.audioPack[k] || NEW[k], where + ': extra key ' + k));
}
/* follow the model step ("where is the next right move") until it says the green check; it must get there */
function walk(it, max) {
  for (let i = 0; i < max; i++) {
    const w = it.where();
    if (w === 'done') return i;
    if (w === 'bag') { assert.ok(it.bag.length, 'never points at an empty bag'); it.bag.pop(); }
    else { assert.ok(w && !it.bag.includes(w) && it.cards.some(c => c.id === w), 'points at something still on the tray'); it.bag.push(w); }
  }
  return -1;
}

const seen = {}; let made = 0;
function generateAll() {
  for (const level of kit.LV) {
  const skills = kit.skillsOf(game, level); assert.ok(skills && skills.length, level + ' declares skills');
  for (const sk of skills) {
    const recent = [], st = seen[sk.id] = { n: 0, types: new Set() };
    for (let i = 0; i < 400; i++) {
      const easy = i % 4 === 1, adult = i % 3 === 0;
      const it = game.make(level, ctxOf(level, sk.id, { idx: i % 5, recent, easy, adult }));
      const where = `${level}/${sk.id}`; made++; st.n++; st.types.add(it.type || it.mode);
      assert.strictEqual(it.skill, sk.id, where + ': the item is for the skill asked for');
      assert.ok(!it.say, where + ': Snack Shop has no say-aloud items');
      assert.ok(it.key && typeof it.target === 'string' && it.caption && it.cls, where + ': key, target, caption, cls');
      const ids = it.cards.map(c => String(c.id)); assert.strictEqual(new Set(ids).size, ids.length, where + ': card ids are unique');
      if (!it.mode) {
        const ok = it.cards.filter(c => c.ok); assert.strictEqual(ok.length, 1, where + ': exactly one right card');
        assert.strictEqual(String(ok[0].id), String(it.answer), where + ': answer points at the right card');
        assert.ok(it.cards.length >= 2 && it.cards.length <= 3, where + ': two or three cards');
        const html = it.board ? it.board(it) : game.board(it); it.cards.forEach(c => assert.ok(html.includes(`data-id="${c.id}"`), where + ': every card is on the board'));
      } else {
        assert.ok(typeof it.where === 'function' && it.hintEl && Array.isArray(it.bag), where + ': bag item');
        assert.ok(game.board(it).includes('data-act="k-done"'));
        /* speak in three bag states: as it arrives, over-full, exactly right */
        speak(it, where);
        const keep = it.bag.slice();
        if (it.mode === 'snack') { it.bag = it.tray.slice(0, Math.min(it.tray.length, it.n + 1)); speak(it, where + '(over)'); it.bag = it.tray.slice(0, it.n); speak(it, where + '(exact)'); }
        it.bag = keep;
      }
      speak(it, where);
      if (level === 'B' || level === 'K') {
        assert.ok(!/\bshe\b|\bher\b/i.test(it.caption), where + ': caption has no she/her');
        /* hint captions at B and K never print a number (so never the answer) */
        [it.hint2Caption, it.hint3Caption].forEach(t => assert.ok(!/\d/.test(t || ''), where + ': hint caption prints a number: ' + t));
      }
      check[sk.id] && check[sk.id](it, { level, easy, where, recent });
      recent.push(it.key); if (recent.length > 6) recent.shift();
    }
    if (tally[sk.id]) tally[sk.id]();
  }
  }
}
/* ---------- the specific fixes, one check per skill ---------- */
function bagChecks(cap, size) {
  return (it, o) => {
    assert.strictEqual(it.mode, 'snack'); assert.strictEqual(it.cap, cap); assert.strictEqual(it.tray.length, size); assert.ok(it.n <= cap && it.n >= 1);
    /* the bag is a frame that fills in order */
    it.bag = it.tray.slice(0, Math.min(it.n, 3));
    const html = game.board(it), per = cap === 5 ? 5 : 10;
    assert.strictEqual(count(html, `class="snk-fr f${per}"`), cap === 20 ? 2 : 1, o.where + ': five-frame, ten-frame or two ten-frames');
    const cells = html.slice(html.indexOf('snk-frames')).match(/<i( class="on[^"]*" data-n="\d+")?>/g).slice(0, cap).map(x => (x.includes('on') ? 1 : 0));
    assert.strictEqual(cells.length, cap); assert.deepStrictEqual(cells, cells.slice().sort((a, b) => b - a), o.where + ': boxes fill from the first box');
    assert.strictEqual(cells.filter(Boolean).length, it.bag.length);
    /* BUG over-filled bag: the model step points at the bag, never at the check */
    it.bag = it.tray.slice(0, it.n + 1); if (it.bag.length > it.n) { assert.strictEqual(it.where(), 'bag', o.where + ': too many -> the bag'); assert.strictEqual(it.hint3Replace[0].k, 'new_snk_takeout'); if (it.bag.length > cap) assert.ok(game.board(it).includes('snk-spill'), 'snacks that do not fit sit outside the frame'); }
    it.bag = it.tray.slice(0, it.n); assert.strictEqual(it.where(), 'done', o.where + ': exactly the order -> the check');
    it.bag = it.tray.slice(0, it.n - 1); assert.ok(it.tray.includes(it.where()) && !it.bag.includes(it.where()), o.where + ': too few -> a snack');
    it.bag = shuffle(it.tray).slice(0, rnd(it.tray.length + 1)); assert.ok(walk(it, 60) >= 0); assert.strictEqual(it.bag.length, it.n, o.where + ': following the model ends on the order');
    assert.strictEqual(it.hint2Replace.filter(x => /^num_/.test(x.k)).length, it.bag.length, 'step 2 counts what is in the bag');
    it.bag = it.fix ? it.tray.slice(0, it.start) : [];
  };
}
const R = { cmpRight: 0, cmpN: 0, chkBad: 0, chkN: 0, chkTeen: 0, same3: 0, three: 0, sameConserve: 0, trap: 0, toNum: 0, toPlate: 0, zeroAsked: 0, zeroPlate: 0, coinsPrev: null };
const check = {
  c5: bagChecks(5, 6), c10: bagChecks(10, 12), c20: bagChecks(20, 20),
  cmp(it, o) {   // fix the bag (was a yes/no coin flip)
    assert.ok(it.fix && it.mode === 'snack' && !it.cards.some(c => c.id === 'yes' || c.id === 'no'), 'Beginner check is "fix the bag"');
    assert.ok(it.fade, 'no running numeral on a bag she has to check');
    assert.strictEqual(it.bag.length, it.start); assert.ok(it.start >= 1 && it.start <= it.tray.length);
    const d = Math.abs(it.start - it.n); assert.ok(d <= (o.easy ? 1 : 2), 'one or two off'); if (o.easy) assert.ok(it.n <= 5);
    R.cmpN++; if (!d) R.cmpRight++;
    assert.ok(!game.board(it).includes('snk-count'), 'the bag does not show its number');
    assert.strictEqual(count(game.board(it), 'snk-snack  used') + count(game.board(it), 'snk-snack used'), it.start, 'snacks already in the bag are off the tray');
    bagChecks(it.cap, it.tray.length)(it, o);
  },
  cmp10(it, o) {
    assert.strictEqual(it.cards.map(c => c.id).join(), 'yes,no'); R.chkN++; if (it.got !== it.n) R.chkBad++; if (it.n > 10) R.chkTeen++;
    assert.ok(it.n >= 8 && it.n <= 20 && it.got >= 1 && it.got <= 20 && Math.abs(it.got - it.n) <= 2);
    assert.strictEqual(count(it.target.slice(it.target.indexOf('snk-dots')), '<circle'), it.n, 'BUG cmp10: the order shows every dot, past 10 too');
    assert.strictEqual(count(it.board(it), 'class="on"'), it.got, 'the bag shows every snack');
    assert.strictEqual(it.hint3Replace.filter(x => /^num_/.test(x.k)).length - (it.got === it.n ? 0 : 1), it.got, 'BUG cmp10: the model counts the whole bag, past 10 too');
    assert.strictEqual(it.answer, it.got === it.n ? 'yes' : 'no');
    const fb = it.right(it.cards.find(c => c.ok)).parts.map(x => x.k);
    if (it.got !== it.n) assert.ok(!fb.includes('fb_yes') && !fb.includes('snk_no_wrong') && !fb.includes('snk_yes_right'), 'BUG praise: no "Yes! ... No it\'s not right."');
  },
  more(it, o) { moreCheck(it, o, 1, 6); }, more10(it, o) { moreCheck(it, o, 4, 10); },
  match(it, o) { matchCheck(it, o, 5); }, match10(it, o) { matchCheck(it, o, 10); },
  hide(it, o) {
    const { N, k, vis } = it.meta; assert.ok(N <= 10 && N >= 3 && k >= 1 && k < N && vis === N - k); if (o.easy) assert.ok(N <= 6);
    const b = it.board(it); assert.strictEqual(count(b, '<i class="v">'), vis, 'the rest stay in view'); assert.strictEqual(count(b, '<i class="h"'), k, 'the hidden ones');
    assert.strictEqual(it.answer, 'n' + k);
    it.cards.forEach(c => { assert.strictEqual(count(c.html, '<circle'), c.n, 'numeral cards carry dots'); assert.ok(c.n >= 0 && c.n <= N); });
    assert.strictEqual(it.hint3.length, k, 'step 3 counts the hidden ones'); assert.ok(!it.caption.includes(String(k) + ' are'), 'caption does not print the answer');
  },
  coins(it, o) {
    assert.strictEqual(it.cards.length, 3, 'BUG coins: three cards from the first question');
    assert.notStrictEqual(it.coin, R.coinsPrev, 'BUG coins: never the same coin twice running'); R.coinsPrev = it.coin;
    if (it.cards[0].id in { penny: 1, nickel: 1, dime: 1, quarter: 1 }) assert.strictEqual(it.hearHint, true, 'coin-name speakers count as a hint'); else assert.ok(!it.hearHint);
  },
  share(it) {
    const [, g, q] = it.key.split(':').map(Number), pile = it.target.slice(it.target.indexOf('snk-tens'), it.target.indexOf('class="fr"'));
    assert.strictEqual(count(pile, '<i>'), g * q, 'BUG share: the picture shows the whole pile');
  },
  pay: payCheck, dollars: payCheck, change100: payCheck, change510: payCheck,
};
const tally = {
  cmp: () => assert.ok(R.cmpRight / R.cmpN > 0.13 && R.cmpRight / R.cmpN < 0.28, 'the bag arrives right about one time in five: ' + R.cmpRight / R.cmpN),
  cmp10: () => { assert.ok(R.chkBad / R.chkN > 0.13 && R.chkBad / R.chkN < 0.28, 'BUG SNK-008: about one bag in five is wrong: ' + R.chkBad / R.chkN); assert.ok(R.chkTeen > 50); },
  more: () => { assert.ok(R.three > 40 && R.same3 / R.three > 0.18 && R.same3 / R.three < 0.5, '"the same" is one of three choices, right about a third of the time'); assert.ok(R.sameConserve > 5 && R.trap > 20, 'conservation layouts appear'); },
  match: () => { assert.ok(R.toNum > 60 && R.toPlate > 60, 'both directions'); assert.ok(R.zeroAsked > 5 && R.zeroPlate > 5, 'zero and the empty plate appear'); },
};
function moreCheck(it, o, lo, hi) {
  const { a, b, q, same, three, la, lb, trap } = it.meta, where = o.where;
  assert.ok(a >= lo && a <= hi && b >= lo && b <= hi, where + ': quantities in range');
  assert.strictEqual(it.cards.length, three ? 3 : 2); assert.strictEqual(it.cards[0].n, a); assert.strictEqual(it.cards[1].n, b);
  it.cards.slice(0, 2).forEach(c => { assert.strictEqual(count(c.html, 'class="sn"'), c.n, where + ': the plate shows that many'); assert.ok(!c.hear); });
  if (o.easy) { assert.ok(Math.abs(a - b) >= 2, where + ': easy differs by 2 or more'); assert.ok(!three); }
  if (same) assert.ok(three && a === b && it.answer === 'same'); else { assert.notStrictEqual(a, b); const want = (q === 'more') === (a > b) ? 'pa' : 'pb'; assert.strictEqual(it.answer, want, where + ': the right plate'); }
  if (three) { R.three++; if (same) R.same3++; }
  if (same && la !== lb) R.sameConserve++;
  if (trap && !same) { R.trap++; assert.strictEqual(a < b ? la : lb, 'spread', 'the smaller group is the one spread out'); }
  const b2 = it.board(it); assert.strictEqual(count(b2, '<i data-n='), a + b, 'the line-up has every snack');
  assert.strictEqual(it.hint3Replace.filter(x => /^num_/.test(x.k)).length, a + b + (same ? 0 : 2), 'step 3 counts both plates');
  assert.ok(!/\d/.test(it.caption), 'caption does not print numbers');
}
function matchCheck(it, o, hi) {
  const { n, toNum } = it.meta; assert.ok(n >= 0 && n <= hi); if (toNum) R.toNum++; else R.toPlate++; if (!n) R.zeroAsked++;
  it.cards.forEach(c => assert.ok(c.n >= 0 && c.n <= hi));
  const amount = html => (html.includes('snk-pm ten') ? count(html, 'class="on"') : count(html, 'class="sn"'));
  if (toNum) { assert.strictEqual(it.answer, 'n' + n); assert.strictEqual(amount(it.target), n, 'the plate shows the amount'); assert.ok(!/\d/.test(it.caption)); }
  else {
    assert.strictEqual(it.answer, 'p' + n); it.cards.forEach(c => { assert.strictEqual(amount(c.html), c.n, 'each plate shows its amount'); if (!c.n) R.zeroPlate++; assert.ok(!c.hear); });
    assert.ok(!it.prompt.some(x => /^num_/.test(x.k)), 'the numeral is not read out in the question'); assert.ok(it.hint1.some(x => x.k === 'num_' + n), 'the first hint reads it');
    assert.ok(it.target.includes(`>${n}<`));
  }
  if (o.easy) it.cards.forEach(c => assert.ok(c.n === n || Math.abs(c.n - n) >= 2, 'easy: the wrong choices are not next-door numbers'));
  assert.strictEqual(it.hint3.length, Math.max(1, n), 'step 3 counts the answer');
  if (hi === 5 && !toNum) assert.ok(it.cards.every(c => c.html.includes('snk-fr f5')), 'five-frames ready for hint step 2');
}
/* BUG pay hint: from any till the hint path reaches the right amount */
function payCheck(it, o) {
  assert.ok(it.sol, o.where + ': can be paid');
  for (let t = 0; t < 3; t++) {
    it.bag = shuffle(it.tray.map(x => x.id)).slice(0, rnd(it.tray.length + 1));
    const start = it.bag.length, steps = walk(it, start + it.tray.length + 2);
    assert.ok(steps >= 0, o.where + ': the hint path converges');
    assert.strictEqual(it.bag.reduce((s, id) => s + it.coinOf[id].v, 0), it.target$, o.where + ': and ends on the price');
  }
  it.bag = [];
}

generateAll();

/* ---------- targeted cases ---------- */
/* the audit's pay case: 14 cents due, ten pennies already in the till (dimes and pennies tray) */
for (let i = 0; i < 6; i++) S.logItem(p, { g: 'snk', l: '1', s: 'snk:pay', q: 'x', ok: true, ft: true });
let found14 = null; for (let i = 0; i < 3000 && !found14; i++) { const it = game.make('1', ctxOf('1', 'pay')); if (it.target$ === 14 && it.tray.some(t => t.d === 'dime')) found14 = it; }
assert.ok(found14, 'a 14 cent item on the dime tray');
found14.bag = found14.tray.filter(t => t.d === 'penny').map(t => t.id); assert.strictEqual(found14.bag.length, 10);
const trail = []; for (let i = 0; i < 40; i++) { const w = found14.where(); trail.push(w); if (w === 'done') break; if (w === 'bag') found14.bag.pop(); else found14.bag.push(w); }
assert.strictEqual(trail[trail.length - 1], 'done', '14 cents with ten pennies in: the hint no longer goes round in circles (' + trail.join(',') + ')');
assert.ok(trail.length <= 9);
/* coins: the quarter joins later, still three cards and no repeats */
for (let i = 0; i < 8; i++) S.logItem(p, { g: 'snk', l: '1', s: 'snk:coins', q: 'x', ok: true, ft: true });
{ const recent = []; let prev = null, q = 0; for (let i = 0; i < 300; i++) { const it = game.make('1', ctxOf('1', 'coins', { recent })); assert.strictEqual(it.cards.length, 3); assert.notStrictEqual(it.coin, prev); prev = it.coin; if (it.coin === 'quarter') q++; recent.push(it.key); if (recent.length > 6) recent.shift(); } assert.ok(q > 20, 'the quarter is asked once it is unlocked'); }
/* fading: 10 first-try answers on a counting skill take the running numeral away */
for (const [lv, sk] of [['B', 'c5'], ['B', 'c10'], ['K', 'c20']]) {
  const ft = n => Array.from({ length: n }, () => ({ p: p.id, g: 'snk', l: lv, s: 'snk:' + sk, ok: true, ft: true })).concat([{ p: p.id, g: 'snk', l: lv, s: 'snk:' + sk, ok: true, ft: false, h: 2 }]);
  const before = game.make(lv, ctxOf(lv, sk, { history: ft(9) })), after = game.make(lv, ctxOf(lv, sk, { history: ft(10) }));
  assert.strictEqual(before.fade, false); assert.ok(game.board(before).includes('snk-count'), sk + ': the numeral shows while she is learning');
  assert.strictEqual(after.fade, true); assert.ok(!game.board(after).includes('snk-count'), sk + ': the numeral is gone after 10 first-try answers');
}

/* ---------- play a few bag questions through the real loop (no page: the handlers must not need one) ---------- */
(async () => {
  const micro = async () => { for (let i = 0; i < 8; i++) await new Promise(r => setImmediate(r)); };   // let spoken lines "finish" without running the idle timers
  const flushAll = micro, begin = async () => { await h.flush(); await micro(); };
  const said = []; LG.audio.say = parts => { said.push(...[].concat(parts).map(x => x.k)); return Promise.resolve(true); };
  for (const [lv, sk] of [['B', 'c5'], ['B', 'cmp'], ['K', 'c20'], ['1', 'pay']]) {
    S.db.items = S.db.items.filter(i => i.s !== 'snk:' + sk);   // start fresh so the bag is not faded
    const orig = game.make; game.make = (level, c) => orig.call(game, level, Object.assign({}, c, { skill: sk }));
    kit.start('snk', lv); await begin();
    const K = kit.state; assert.ok(K && K.item && K.item.skill === sk, sk + ': round started');
    const it = K.item, api = kit.api;
    if (it.mode === 'snack') {
      /* over-fill, press the check: a miss, the bag is counted aloud, and the model then walks back to the right amount */
      while (it.bag.length <= it.n && it.bag.length < it.tray.length) game.tap(it.tray.find(id => !it.bag.includes(id)), api);
      const over = it.bag.length > it.n; said.length = 0;
      if (over) {
        game.act('k-done', null, api); await flushAll();
        assert.strictEqual(K.wrongs, 1, sk + ': an over-full bag is a miss'); assert.ok(said.includes('snk_morefewer'));
        assert.strictEqual(said.filter(k => /^num_/.test(k)).length >= it.bag.length, true, sk + ': the whole bag is counted aloud');
        assert.ok(K.hinted && !K.lock, sk + ': a hint step followed');
        api.nextHint(true); api.nextHint(true); await flushAll(); assert.strictEqual(K.hint, 3);
      }
      for (let g = 0; g < 50 && it.where() !== 'done'; g++) { const w = it.where(); if (w === 'bag') game.act('k-bag', null, api); else game.tap(w, api); await flushAll(); }
      assert.strictEqual(it.bag.length, it.n, sk + ': the model ends on the order');
      if (over) assert.ok(said.includes('new_snk_check'), sk + ': Ollie says when to tap the check');
      game.act('k-done', null, api);
      assert.ok(K.done, sk + ': the right bag is accepted');
      const last = S.db.items[S.db.items.length - 1]; assert.ok(last.ok && last.s === 'snk:' + sk); if (over) assert.strictEqual(last.ft, false);
    } else {
      it.sol.forEach(id => game.tap(id, api)); await flushAll(); game.act('k-done', null, api); assert.ok(K.done, 'pay: the right coins are accepted');
    }
    kit.stop(); game.make = orig;
  }
  /* a faded bag says no numbers until a hint is active */
  for (let i = 0; i < 10; i++) S.logItem(p, { g: 'snk', l: 'B', s: 'snk:c5', q: 'x', ok: true, ft: true });
  { const orig = game.make; game.make = (level, c) => orig.call(game, level, Object.assign({}, c, { skill: 'c5' }));
    kit.start('snk', 'B'); await begin(); const K = kit.state, it = K.item, api = kit.api; assert.ok(it.fade, 'c5 has faded');
    said.length = 0; game.tap(it.tray[0], api); await flushAll(); assert.ok(!said.some(k => /^num_/.test(k)), 'faded: no voice count');
    api.nextHint(true); await flushAll(); said.length = 0; game.tap(it.tray[1], api); await flushAll(); assert.ok(said.includes('num_2'), 'a hint brings the voice count back');
    assert.ok(game.board(it).includes('snk-count'), 'and the numeral');
    kit.stop(); game.make = orig; }

  Object.keys(NEW).forEach(k => assert.ok(usedNew.has(k) || k === 'new_snk_check', 'new line ' + k + ' is used'));
  assert.ok(usedNew.has('new_snk_check'));
  for (const lv of kit.LV) for (const sk of kit.skillsOf(game, lv)) assert.ok(seen[sk.id] && seen[sk.id].n >= 300, sk.id + ' was generated');
  console.log(`snk: ${made} items across ${Object.keys(seen).length} skills; new lines ${Object.keys(NEW).length}`);
  console.log(`fix-the-bag arrives right ${(100 * R.cmpRight / R.cmpN).toFixed(0)}%; K check wrong bag ${(100 * R.chkBad / R.chkN).toFixed(0)}%; "the same" right in ${(100 * R.same3 / R.three).toFixed(0)}% of 3-card compares`);
  console.log('snk checks passed');
})().catch(e => { console.error(e); process.exit(1); });

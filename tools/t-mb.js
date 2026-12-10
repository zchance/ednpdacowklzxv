/* Math Blast (games/js/games/mb.js): facts, scoring, levels, the number pad, best scores, the fact board, the adaptive pick, and a whole
   round played through the screen with every sound file missing, and the space scene (critters, hits, fizzles, reduce motion, Easy).  Run: node tools/t-mb.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const h = boot(), { LG, S } = h, MB = LG.mb;
assert.ok(MB, 'Math Blast is loaded');
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
let seed = 7; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const cfg = (op, x, easy) => (op === 'mul' ? { op, mul: x, easy: !!easy } : { op, [op]: x, easy: !!easy });
const findFact = (R, ans, op) => R.list.find(f => f.ans === ans && (!op || f.op === op));
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };

/* 1. every fact is right and in range, for every mode and range */
for (const op of ['add', 'sub']) for (const N of MB.RANGES) {
  const list = MB.pool(cfg(op, N)); ok(list.length > 0, op + N + ' has facts');
  const keys = new Set();
  list.forEach(f => {
    ok(!keys.has(f.k), 'no fact twice in a pool'); keys.add(f.k);
    ok(f.a >= 0 && f.b >= 0 && Number.isInteger(f.a) && Number.isInteger(f.b), 'whole numbers, never negative');
    if (op === 'add') { ok(f.ans === f.a + f.b, 'sum right'); ok(f.ans <= N, `sum ${f.k} within ${N}`); }
    else { ok(f.ans === f.a - f.b, 'difference right'); ok(f.a <= N, `${f.k} starts within ${N}`); ok(f.ans >= 0, `subtraction never goes negative: ${f.k}`); }
  });
  if (N === 10) assert.strictEqual(list.length, 66, op + ' to 10: all 66 facts with 0 to 10');
}
/* multiplication: only the chosen tables, factors 1 to 12 */
const TSETS = MB.ALL.map(n => [n]).concat([[2, 5, 10], [3, 4], [7, 8, 9], MB.ALL]);
TSETS.forEach(ts => {
  const list = MB.pool(cfg('mul', ts));
  list.forEach(f => { ok(f.ans === f.a * f.b, 'product right'); ok(ts.includes(f.a) || ts.includes(f.b), `${f.k} uses table ${ts}`); ok(f.a >= 1 && f.a <= 12 && f.b >= 1 && f.b <= 12, '1 to 12'); });
  ts.forEach(t => { for (let k = 1; k <= 12; k++) ok(list.some(f => f.a === t && f.b === k) && list.some(f => f.a === k && f.b === t), `table ${t} has ${t} x ${k} both ways`); });
});
assert.strictEqual(MB.pool(cfg('mul', MB.ALL)).length, 144, 'all tables: the 144 facts of the toy');
/* a bad saved choice is cleaned up */
{ const c = MB.clean({ op: 'mul', mul: [0, 13, 'x'], add: 7 }); assert.deepStrictEqual([...c.mul], [2, 5, 10]); assert.strictEqual(c.add, 10); }

/* 2. never the same fact twice in a row (nor its turned-round twin), also with missed facts coming back */
for (const c of [cfg('add', 10), cfg('sub', 20), cfg('mul', [1]), cfg('mul', [7]), cfg('add', 100), cfg('mul', [2, 5, 10], true)]) {
  const R = MB.newRound(c, p, 0, rand); let prev = null;
  for (let i = 0; i < 1500; i++) {
    const f = MB.nextFact(R, i * 1000);
    ok(R.list.some(x => x.k === f.k), 'the fact is from the chosen range');
    if (prev) { ok(f.k !== prev.k, `no repeat: ${prev.k} then ${f.k}`); if (f.op === 'mul' && R.list.length > 2) ok(f.k !== MB.fkey('mul', prev.b, prev.a), 'not the twin straight after'); }
    if (c.easy) { ok(R.choices.length === 4 && new Set(R.choices).size === 4 && R.choices.includes(f.ans) && R.choices.every(n => n >= 0), 'easy: 4 different choices with the answer'); }
    MB.answer(R, rand() < 0.3 ? f.ans + 1 : f.ans, i * 1000 + 800); prev = f;
  }
}

/* 3. scoring: the speed bonus shrinks over 5 s; x2 at 5 in a row, x3 at 10, x4 at 15; a wrong answer resets the streak */
assert.strictEqual(MB.speedBonus(0), 100); assert.strictEqual(MB.speedBonus(2500), 50); assert.strictEqual(MB.speedBonus(5000), 0); assert.strictEqual(MB.speedBonus(9000), 0);
ok(MB.speedBonus(1000) > MB.speedBonus(3000), 'faster scores more');
assert.strictEqual(MB.points(1000, 1), 180); assert.strictEqual(MB.points(1000, 2), 200);
[[0, 1], [4, 1], [5, 2], [9, 2], [10, 3], [14, 3], [15, 4], [40, 4]].forEach(([s, m]) => assert.strictEqual(MB.multFor(s), m, 'multiplier at ' + s));
{
  const R = MB.newRound(cfg('add', 10), p, 0, rand); let now = 0, want = 0; const combos = [];
  for (let i = 1; i <= 16; i++) {
    MB.nextFact(R, now); now += 1000; const r = MB.answer(R, R.f.ans, now); now += 300;
    const lvl = i > 10 ? 2 : 1; want += MB.points(1000, lvl) * MB.multFor(i);   // the 10th right is scored before the level goes up
    assert.strictEqual(r.mult, MB.multFor(i)); if (r.comboUp) combos.push(i);
  }
  assert.deepStrictEqual(combos, [5, 10, 15], 'the multiplier goes up at 5, 10 and 15 in a row');
  assert.strictEqual(R.score, want, 'score = (base + speed bonus) x multiplier');
  MB.nextFact(R, now); const w = MB.answer(R, R.f.ans + 1, now + 500);
  ok(!w.ok && w.pts === 0 && R.streak === 0 && R.bestStreak === 16, 'a wrong answer scores nothing and resets the streak');
  MB.nextFact(R, now + 1000); const r2 = MB.answer(R, R.f.ans, now + 2000); assert.strictEqual(r2.mult, 1, 'back to x1 after a wrong answer');
}

/* 4. level up every 10 right: +5 s on the clock */
{
  const R = MB.newRound(cfg('mul', [3]), p, 0, rand); const end0 = R.end; let now = 0, ups = 0;
  assert.strictEqual(MB.timeLeft(R, 0), 60000, 'a round is 60 seconds');
  for (let i = 1; i <= 25; i++) { MB.nextFact(R, now); now += 900; if (i === 13) MB.answer(R, -1, now); const r = MB.answer(R, R.f.ans, now); if (r.levelUp) { ups++; assert.strictEqual(R.right % 10, 0); } }
  assert.strictEqual(ups, 2); assert.strictEqual(R.level, 3); assert.strictEqual(R.end, end0 + 10000, '+5 s for each level up');
}

/* 5. the number pad: the answer goes in by itself at the right answer's number of digits */
{
  const R = MB.newRound(cfg('mul', [7, 8]), p, 0, rand); MB.nextFact(R, 0);
  R.f = findFact(R, 56); R.shown = 0;
  assert.deepStrictEqual(JSON.parse(JSON.stringify(MB.press(R, '5', 100))), { typed: '5' }, 'one digit of two: waits');
  const r = MB.press(R, '6', 200); ok(r && r.ok === true && r.val === 56, 'the second digit sends it');
  R.f = findFact(R, 56); R.shown = 0; MB.press(R, '6', 10); const w = MB.press(R, '5', 20); ok(w && w.ok === false, '65 for 56 is wrong');
  R.f = findFact(R, 56); R.shown = 0; MB.press(R, '9', 10); MB.press(R, 'del', 20); assert.strictEqual(R.typed, ''); MB.press(R, '5', 30);
  const g = MB.press(R, 'go', 40); ok(g && g.ok === false && g.val === 5, 'GO sends a shorter answer');
  assert.strictEqual(MB.press(R, 'go', 50), null, 'GO with nothing typed does nothing');
  R.f = findFact(R, 7); R.shown = 0; const one = MB.press(R, '7', 10); ok(one && one.ok, 'a one-digit answer goes in at once');
  R.f = findFact(R, 56); R.busy = true; assert.strictEqual(MB.press(R, '5', 10), null, 'keys wait while a wrong answer is shown'); R.busy = false;
  const R2 = MB.newRound(cfg('add', 100), p, 0, rand); MB.nextFact(R2, 0); R2.f = findFact(R2, 100); R2.shown = 0; MB.press(R2, '1', 1); MB.press(R2, '0', 2); const t = MB.press(R2, '0', 3); ok(t && t.ok, 'three digits for 100');
}

/* 6. best score kept per mode and range (and Easy apart); stars grow with the score; a new best brings a sticker */
{
  const m = MB.prog(p); m.best = {}; const st0 = p.stickers.length;
  const play = (c, score, right) => { const R = MB.newRound(c, p, 0, rand); R.score = score; R.right = right; R.total = right + 1; R.times = [1000, 2000]; return MB.finish(R, p); };
  let x = play(cfg('add', 10), 3000, 15); ok(x.newBest && x.sticker && x.stars === 3, 'first round: new best, sticker, 3 stars');
  x = play(cfg('add', 10), 2000, 12); ok(!x.newBest && !x.sticker && x.best === 3000, 'a lower score keeps the best');
  x = play(cfg('add', 20), 1000, 6); ok(x.newBest, 'another range has its own best');
  x = play(cfg('add', 10, true), 500, 3); ok(x.newBest, 'Easy has its own best');
  x = play(cfg('mul', [5, 2, 10]), 4000, 20); ok(x.newBest);
  x = play(cfg('mul', [2, 5, 10]), 3900, 20); ok(!x.newBest, 'the same tables in another order are the same range');
  x = play(cfg('sub', 50), 0, 0); ok(!x.newBest && x.stars === 0 && !x.sticker, 'nothing right: no stars, no best');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(m.best)), { 'add:10': 3000, 'add:20': 1000, 'add:10:easy': 500, 'mul:2-5-10': 4000 });
  assert.strictEqual(p.stickers.length, st0 + 4, 'a sticker for each new best');
  assert.strictEqual(MB.starsFor(14000, 20), 10); assert.strictEqual(MB.starsFor(100, 1), 1); ok(MB.starsFor(6000, 20) > MB.starsFor(2000, 20), 'stars grow with the score');
  ok(m.rounds.length >= 7 && m.rounds.every(r => r.d && r.op && 'sc' in r && 'ok' in r && 'n' in r && 'avg' in r && 'st' in r), 'rounds are logged');
}

/* 7. the fact board: right and under 3 s on two different days lights a cell */
{
  const m = MB.prog(p); m.facts = {}; h.day(0);
  const R = MB.newRound(cfg('mul', MB.ALL), p, 0, rand); const at = (ans, ms) => { R.f = R.list.find(f => f.k === 'mul:6:7'); R.shown = 0; return MB.answer(R, ans, ms); };
  at(42, 1500); at(42, 2000); ok(!m.facts['mul:6:7'].lit, 'twice on one day is not enough');
  h.day(1); at(42, 4000); ok(!m.facts['mul:6:7'].lit, 'slow does not count');
  at(41, 500); ok(!m.facts['mul:6:7'].lit, 'wrong does not count');
  const r = at(42, 2900); ok(r.lit && m.facts['mul:6:7'].lit, 'fast and right on a second day lights it');
  const b = MB.boardOf(p, 'mul'); assert.strictEqual(b.total, 144); assert.strictEqual(b.lit, 1);
  ok(/mb-cell lit[^>]*data-r="6" data-c="7"/.test(MB.boardHTML(p, 'mul')), 'the lit cell is drawn lit');
  assert.strictEqual(MB.boardOf(p, 'add').total, 121); assert.strictEqual(MB.boardOf(p, 'sub').total, 66);
  assert.deepStrictEqual(MB.cellOf('sub:9:4') && [...MB.cellOf('sub:9:4')], [9, 4]); assert.strictEqual(MB.cellOf('add:30:5'), null);
  const R2 = MB.newRound(cfg('add', 50), p, 0, rand); h.day(2); R2.f = R2.list.find(f => f.k === 'add:30:5'); R2.shown = 0; MB.answer(R2, 35, 100); h.day(3); R2.f = R2.list.find(f => f.k === 'add:30:5'); R2.shown = 0; MB.answer(R2, 35, 100);
  assert.strictEqual(MB.boardOf(p, 'add').other, 1, 'a lit fact off the board is counted apart');
  h.day(0);
}

/* 8. the adaptive pick: missed or slow facts come up more often; a missed fact comes back a few facts later */
{
  const m = MB.prog(p); m.facts = {};
  assert.strictEqual(MB.weight(undefined), 1);
  const R = MB.newRound(cfg('add', 10), p, 0, rand); R.f = R.list.find(f => f.k === 'add:3:4'); R.shown = 0;
  MB.answer(R, 6, 1000); ok(MB.weight(m.facts['add:3:4']) > 1, 'a miss raises the weight');
  MB.answer(R, 6, 1000); const wMiss = MB.weight(m.facts['add:3:4']);
  R.f = R.list.find(f => f.k === 'add:5:2'); R.shown = 0; MB.answer(R, 7, 7000); const wSlow = MB.weight(m.facts['add:5:2']);
  ok(wMiss > wSlow && wSlow > 1, 'slow raises it too, less than a miss');
  R.f = R.list.find(f => f.k === 'add:3:4'); R.shown = 0; MB.answer(R, 7, 1000); ok(MB.weight(m.facts['add:3:4']) < wMiss, 'a fast right answer brings it down');
  let hits = 0, other = 0; const N = 20000;
  for (let i = 0; i < N; i++) { const f = MB.pick(R.list, m.facts, null, rand); if (f.k === 'add:3:4') hits++; if (f.k === 'add:1:1') other++; }
  ok(hits > other * 3, `the missed fact is picked far more often (${hits} vs ${other})`);
  ok(R.list.every(f => f.ans <= 10), 'weighting stays within the range');
  /* a missed fact comes back within the next four facts */
  const R2 = MB.newRound(cfg('add', 20), p, 0, rand); MB.nextFact(R2, 0); const missed = R2.f.k; MB.answer(R2, R2.f.ans + 1, 500);
  const next = []; for (let i = 0; i < 4; i++) { MB.nextFact(R2, i * 1000 + 1000); next.push(R2.f.k); MB.answer(R2, R2.f.ans, i * 1000 + 1500); }
  ok(next.includes(missed) && next[0] !== missed, 'the missed fact comes back a few facts later, not straight away');
}

/* 8b. the new modes (D44): division, missing numbers, doubles and halves, mix; each with its own best score */
{
  const m = MB.prog(p);
  /* ÷: whole answers only, from the chosen tables, never ÷ 0 */
  for (const ts of TSETS) {
    const list = MB.pool({ op: 'div', div: ts });
    list.forEach(f => { ok(Number.isInteger(f.ans) && f.ans >= 1 && f.ans <= 12 && f.b >= 1 && f.a === f.ans * f.b, `${f.k}: a whole answer`); ok(ts.includes(f.b) || ts.includes(f.ans), `${f.k} is from tables ${ts}`); });
    ts.forEach(t => { for (let k = 1; k <= 12; k++) ok(list.some(f => f.a === t * k && f.b === t), `${t * k} ÷ ${t} is there`); });
  }
  assert.strictEqual(MB.pool({ op: 'div', div: MB.ALL }).length, 144, '÷ all tables: 144 facts');
  /* missing numbers: every item is right, over thousands of rounds' worth of picks, and within the range */
  for (const N of MB.RANGES) {
    const list = MB.pool({ op: 'miss', miss: N }); ok(list.length > 0 && ['add', 'sub', 'mul'].every(o => list.some(f => f.of === o)), `missing numbers to ${N}: + − × facts`);
    list.forEach(f => {
      const a = f.pos ? f.a : f.ans, b = f.pos ? f.ans : f.b;   // put the answer back where the ? is
      ok(({ add: a + b, sub: a - b, mul: a * b })[f.of] === f.c, `${MB.factText(f)} with ${f.ans} is right`);
      ok(f.ans > 0 && Number.isInteger(f.ans) && f.c >= 0, 'a whole missing number');
      ok(f.of === 'mul' ? f.c <= N : f.of === 'add' ? f.c <= N : f.a <= N, `${f.k} within ${N}`);
      ok(/\?/.test(MB.factText(f)), 'the ? is shown where the missing number goes');
    });
  }
  ok(MB.factText({ op: 'miss', of: 'add', a: 7, b: 3, pos: 1, c: 10, ans: 3 }) === '7 + ? = 10' && MB.factText({ op: 'miss', of: 'sub', a: 13, b: 4, pos: 0, c: 9, ans: 13 }) === '? − 4 = 9', 'missing numbers read 7 + ? = 10 and ? − 4 = 9');
  { const R = MB.newRound({ op: 'miss', miss: 20 }, p, 0, rand); const kinds = { add: 0, sub: 0, mul: 0 };
    for (let i = 0; i < 6000; i++) { const f = MB.nextFact(R, i * 1000); kinds[f.of]++; const a = f.pos ? f.a : f.ans, b = f.pos ? f.ans : f.b; ok(({ add: a + b, sub: a - b, mul: a * b })[f.of] === f.c, 'every missing-number item in play is right'); MB.answer(R, rand() < 0.2 ? f.ans + 1 : f.ans, i * 1000 + 700); }
    ok(kinds.mul > 1000 && kinds.add > 1000 && kinds.sub > 1000, `+ − × missing numbers come up alike (${JSON.stringify(kinds)})`); }
  ok(MB.newRound({ op: 'miss', miss: 10 }, p, 0, rand).list.every(f => f.c <= 10 && f.a <= 10), 'missing numbers to 10 stay within 10');
  /* doubles and halves: double up to 50, half of even numbers up to 100 */
  for (const N of MB.DBL) {
    const list = MB.pool({ op: 'dbl', dbl: N }); assert.strictEqual(list.length, 2 * N);
    list.forEach(f => { if (f.kind === 'd') ok(f.n >= 1 && f.n <= N && N <= 50 && f.ans === 2 * f.n, `double ${f.n}`); else ok(f.n % 2 === 0 && f.n <= 2 * N && f.n <= 100 && f.ans * 2 === f.n && Number.isInteger(f.ans), `half of ${f.n}`); });
  }
  ok(MB.factText(MB.fromKey('dbl:d:7')) === 'Double 7' && MB.keyText('dbl:h:14') === 'Half of 14 = 7', 'doubles and halves read as words');
  /* mix: what she has practised, weighted toward the weaker kinds */
  m.facts = {};
  ok(MB.pool({ op: 'mix' }, m.facts).every(f => f.op === 'add' || f.op === 'sub'), 'mix with nothing practised: + and − of her ranges');
  const seed = (k, n, x, sl) => { m.facts[k] = { n, ok: n - x, x, sl, tt: 1000 * (n - x), m: 0, s: 0 }; };
  for (let a = 1; a <= 6; a++) { seed(`add:${a}:2`, 5, 0, 0); seed(`mul:${a}:3`, 5, 0, 0); seed(`sub:${a + 5}:${a}`, 5, 3, 2); seed(`div:${a * 4}:4`, 5, 0, 0); }
  const mix = MB.pool({ op: 'mix' }, m.facts); ok(mix.length === 24 && ['add', 'sub', 'mul', 'div'].every(o => mix.some(f => f.op === o)), 'mix: the 24 practised + − × ÷ facts');
  { const R = MB.newRound({ op: 'mix' }, p, 0, rand), n = { add: 0, sub: 0, mul: 0, div: 0 };
    ok(R.groups.length === 4 && R.groups.find(g => g.k === 'sub').w > R.groups.find(g => g.k === 'add').w * 3, 'the weak kind (−) weighs far more');
    for (let i = 0; i < 4000; i++) { const f = MB.nextFact(R, i); n[f.op]++; ok(mix.some(x => x.k === f.k), 'only practised facts'); }
    ok(n.sub > 2 * n.add && n.sub > 2 * n.mul && n.sub > 2 * n.div, `mix is weighted toward the weaker kind (${JSON.stringify(n)})`); }
  m.facts = {};
  /* own best scores; Easy works on the new modes */
  const play1 = (c, score) => { const R = MB.newRound(c, p, 0, rand); R.score = score; R.right = 5; R.total = 6; R.times = [1000]; return MB.finish(R, p); };
  ok(play1({ op: 'div', div: [2, 5, 10] }, 900).newBest && play1({ op: 'miss', miss: 20 }, 800).newBest && play1({ op: 'dbl', dbl: 10 }, 700).newBest && play1({ op: 'mix' }, 600).newBest, 'each new mode has its own best');
  ok(m.best['div:2-5-10'] === 900 && m.best['miss:20'] === 800 && m.best['dbl:10'] === 700 && m.best['mix:all'] === 600, 'kept under div:, miss:, dbl:, mix:');
  for (const c of [{ op: 'div', div: [7], easy: true }, { op: 'miss', miss: 50, easy: true }, { op: 'dbl', dbl: 50, easy: true }]) {
    const R = MB.newRound(c, p, 0, rand); for (let i = 0; i < 300; i++) { const f = MB.nextFact(R, i * 1000); ok(R.choices.length === 4 && new Set(R.choices).size === 4 && R.choices.includes(f.ans) && R.choices.every(x => x >= 0), 'easy choices for ' + c.op); MB.answer(R, f.ans, i * 1000 + 500); }
  }
  /* the ÷ fact board: 1-12 by 1-12; a lit ÷ fact sits at (divide by, answer) */
  assert.strictEqual(MB.boardOf(p, 'div').total, 144); assert.deepStrictEqual([...MB.cellOf('div:42:6')], [6, 7]); assert.strictEqual(MB.cellOf('miss:add:7:3:1'), null);
  ok(/data-act="mb-btab" data-op="div"/.test(MB.boardHTML(p, 'div')), 'the board has a ÷ tab');
  ok(['div', 'miss', 'dbl', 'mix'].every(k => MB.NEW[k]) && MB.NEW.div === 'Division!' && MB.NEW.mix === 'Mix it up!', 'Ollie names each new mode');
  m.best = {};
}

/* 9. a whole round on the screen with every sound file missing, and the hub, report and files */
(async () => {
  const made = [], errs = [];
  MB._mk = url => { const a = { url, play() { return Promise.reject(new Error('404')); }, pause() {}, addEventListener(ev, f) { if (ev === 'error') errs.push(f); } }; made.push(url); return a; };
  MB.snd.bad = {};
  const m = MB.prog(p); m.music = true; p.settings.sfx = true;
  MB.open(); assert.strictEqual(LG.app.screen, 'ab', 'Math Blast plays on the arcade engine screen (js/arcade.js)'); assert.strictEqual(MB.view, 'menu');
  ok(/data-act="ab-mode" data-m="div"/.test(h.doc.getElementById('app').innerHTML) && /data-act="ab-mode"/.test(h.doc.getElementById('app').innerHTML) && /Math Blast/.test(h.doc.getElementById('app').innerHTML), 'the selector is drawn');
  m.last = MB.clean(cfg('mul', [3]));
  h.setNow(Date.parse('2026-12-01T10:00:00'));
  MB.startRound(); assert.strictEqual(MB.view, 'count'); await h.flush();
  assert.strictEqual(MB.view, 'play', 'after Ready, set, go the round is on');
  ok(made.some(u => /arcade\/go\.mp3$/.test(u)) && made.some(u => /arcade\/music\.mp3$/.test(u)), 'go and the music were asked for');
  errs.splice(0).forEach(f => f()); ok(MB.snd.bad.go && MB.snd.bad.music, 'missing files are noted');
  const R = MB.round; let t = R.t0;
  for (let i = 0; i < 12; i++) {
    t += 900; h.setNow(t);
    String(i === 4 ? R.f.ans + 1 : R.f.ans).split('').forEach(d => MB.onKey(d));
    errs.splice(0).forEach(f => f());
    await h.flush();
  }
  assert.strictEqual(R.right, 11); assert.strictEqual(R.total, 12); assert.strictEqual(R.level, 2);
  const n0 = made.length; MB.play('right'); MB.play('wrong'); MB.startMusic(); assert.strictEqual(made.length, n0, 'a missing file is not asked for again');
  p.settings.sfx = false; MB.snd.bad = {}; const n1 = made.length; MB.play('right'); assert.strictEqual(made.length, n1, 'sound effects off: nothing is played'); p.settings.sfx = true;
  h.setNow(R.end + 1); MB.onKey(String(R.f.ans).slice(0, 1)); String(R.f.ans).slice(1).split('').forEach(d => MB.onKey(d)); await h.flush();
  assert.strictEqual(MB.view, 'end', 'the round ends when the clock runs out'); ok(MB.result && MB.result.rec.ok === 12, 'the result is kept');
  ok(/Facts right/.test(h.doc.getElementById('app').innerHTML), 'the end screen is drawn');
  /* the time limit is checked before a new round */
  p.settings.dailyMin = 10; p.time[S.today()] = 3600; MB.startRound(); assert.strictEqual(MB.view, 'end', 'no new round after the daily limit'); p.time[S.today()] = 0;
  /* the hub tile, the grown-up report, the files */
  LG.app.nav('hub'); const hub = h.doc.getElementById('app').innerHTML; ok(/data-id="arcade"/.test(hub) && !/data-id="mb"/.test(hub), "Math Blast is played from the Ollie's Arcade hub tile (D44), not a tile of its own");
  ok(hub.indexOf('data-act="tr-open"') < hub.indexOf('data-id="arcade"') && hub.indexOf('data-id="arcade"') < hub.indexOf('data-act="th-open"'), 'the arcade tile sits under the map, before Ollie\'s Treehouse (D46)');
  LG.arcade.openHub(); ok(LG.app.screen === 'arcade' && /data-act="ab-open" data-id="mb"/.test(h.doc.getElementById('app').innerHTML), "Math Blast is listed in Ollie's Arcade");
  ok(LG.art.icon('mb').includes('<svg'), 'it has an icon');
  ok(!LG.kit.checkGames().includes('mb') && !LG.report.games().includes('mb'), 'not in the warm-up check or the kit summary');
  const card = MB.parentCard(p); ok(/Math Blast/.test(card) && /× board/.test(card) && /<td>/.test(card) && /missed/.test(card), 'the report card shows rounds, trouble facts and boards');
  LG.app.nav('parent'); ok(/id="mb-card"/.test(h.doc.getElementById('app').innerHTML), 'the grown-up area shows the card');
  ok(/Math Blast/.test(LG.report.text(p)), 'the text summary has Math Blast');
  const root = path.join(__dirname, '..', 'games'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  ['js/arcade.js', 'css/arcade.css', 'js/games/mb.js', 'css/mb.css'].forEach(f => { ok(sw.includes(`'${f}'`), 'sw.js caches ' + f); ok(html.includes(f), 'index.html loads ' + f); });
  ok(!/audio\/arcade/.test((sw.match(/const SHELL = \[[^\]]*\]/) || [''])[0]), 'the arcade sounds are not in the shell');
  ok(/\(\?:arcade\\\/\)\?/.test(sw), 'arcade sounds go to the sound cache on first use');
  const listed = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'mb.json'), 'utf8'));
  Object.keys(MB.NEW).forEach(k => assert.strictEqual(listed['new_mb_' + k], MB.NEW[k], 'new-clips/mb.json lists new_mb_' + k));
  const src = fs.readFileSync(path.join(root, 'js', 'games', 'mb.js'), 'utf8');
  ok(!/name_|nw_/.test(src.replace(/\/\*[\s\S]*?\*\//g, '')), 'facts are never read aloud');
  /* 10. the space scene: sky, Ollie's rocket, one critter per fact carrying it; a hit pops, a miss fizzles; reduce motion; Easy */
  const css = fs.readFileSync(path.join(root, 'css', 'mb.css'), 'utf8');
  const fake = {}; const q0 = h.doc.querySelector;
  const fresh = () => { const s = new Set(); return { innerHTML: '', outerHTML: '', className: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, getBoundingClientRect: () => ({ left: 0, top: 100, width: 400, height: 120 }) }; };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  const count = (s, re) => (s.match(re) || []).length;
  const textOf = f => `${f.a} ${MB.SYM[f.op]} ${f.b}`;
  const hit = R => String(R.f.ans).split('').forEach(d => MB.onKey(d));
  const startScene = async c => { reset(); m.last = MB.clean(c); MB.open(); MB.startRound(); await h.flush(); assert.strictEqual(MB.view, 'play'); return MB.round; };
  h.doc.body.classList.remove('rm');
  {
    const R = await startScene(cfg('add', 20)); const html = h.doc.getElementById('app').innerHTML;
    ok(/class="mb-sky"/.test(html) && /mb-stars s1/.test(html) && /class="ab-stage mb-scene"/.test(html) && /id="mb-ship"/.test(html) && /id="mb-laser"/.test(html) && /id="ab-wave"/.test(html), 'the scene: sky, stage, rocket, laser, wave banner');
    ok(/class="mb-pilot"/.test(html) && /pip-eyes/.test(html), 'Ollie (the owl mascot) flies the rocket');
    ok(count(html, /class="mb-inv /g) === 1 && count(html, /mb-qinv/g) === 2, 'one critter with the fact, two small ones waiting');
    ok(html.includes(textOf(R.f)) && /id="mb-inv"[\s\S]*class="mb-sign"[\s\S]*id="mb-fact"/.test(html), 'the critter carries the fact on its sign');
    ok(/id="ab-pad"/.test(html) && count(html, /data-act="ab-key"/g) === 12, 'the number pad is unchanged');
    /* one critter per fact, each carrying its own fact; right pops (hit), wrong fizzles */
    for (let i = 0; i < 6; i++) {
      const wrong = i === 2, f = R.f; fake['#mb-inv'] = fresh(); const inv = fake['#mb-inv'];
      String(wrong ? f.ans + 1 : f.ans).split('').forEach(d => MB.onKey(d));
      ok(inv.classList.contains(wrong ? 'fizzle' : 'hit') && !inv.classList.contains(wrong ? 'hit' : 'fizzle'), (wrong ? 'a wrong answer fizzles' : 'a right answer pops') + ' the critter');
      assert.strictEqual(MB.fx.inv, wrong ? 'fizzle' : 'hit');
      if (wrong) { ok(/mb-ans fix/.test(fake['#mb-fact'].innerHTML) && fake['#mb-fact'].innerHTML.includes(textOf(f)), 'the fizzling sign shows the right fact'); ok(MB.fx.parts === 0 && !/<b /.test(fake['#mb-fx'].innerHTML), 'no burst on a miss'); }
      else {
        const n = count(fake['#mb-fx'].innerHTML, /<b /g); ok(n > 0 && n <= MB.MAX_PARTS && n === MB.fx.parts, `a burst of ${n} particles (at most ${MB.MAX_PARTS})`);
        ok(fake['#mb-laser'].className === 'mb-laser x' + MB.multFor(R.streak) && fake['#mb-laser'].classList.contains('on'), 'the laser fires, coloured by the multiplier');
        ok(/^\+\d+/.test(fake['#ab-float'].innerHTML.replace(/<[^>]+>/g, '')), '+points float up');
      }
      await h.flush();
      const host = fake['#mb-invhost'].innerHTML;
      ok(count(host, /class="mb-inv /g) === 1 && host.includes(textOf(R.f)) && R.f !== f, 'the next fact comes on a new critter');
    }
    /* a combo shakes and thickens the laser; a level up shows the wave banner */
    while (R.streak < 4) { hit(R); await h.flush(); }
    fake['#ab-sec'] = fresh(); hit(R);
    ok(R.streak === 5 && fake['#ab-sec'].classList.contains('shake') && MB.fx.shake && fake['#mb-laser'].className === 'mb-laser x2', 'x2: the screen shakes and the laser is the x2 laser');
    ok(MB.fx.parts <= MB.MAX_PARTS && MB.fx.parts > 22, 'a bigger burst with a multiplier, still capped');
    await h.flush();
    /* reduce motion: no particles, no shaking (the critter still pops and fizzles, as fades) */
    h.doc.body.classList.add('rm');
    while (R.right < 9) { hit(R); ok(MB.fx.parts === 0 && !/<b /.test(fake['#mb-fx'].innerHTML), 'reduce motion: no particles'); await h.flush(); }
    fake['#mb-inv'] = fresh(); const lvl = R.level, inv = fake['#mb-inv']; hit(R);
    ok(R.level === lvl + 1 && /Wave 2!/.test(fake['#ab-wave'].innerHTML) && fake['#ab-wave'].classList.contains('go'), 'a level up shows the "Wave 2!" banner');
    ok(inv.classList.contains('hit') && MB.fx.parts === 0, 'reduce motion: the critter still pops, with no particles');
    await h.flush();
    ok(/class="mb-inv v1 /.test(fake['#mb-invhost'].innerHTML), 'wave 2 brings a new critter shape');
    while (R.streak < 9) { hit(R); await h.flush(); }
    fake['#ab-sec'] = fresh(); hit(R);
    ok(R.streak === 10 && MB.multFor(R.streak) === 3 && !fake['#ab-sec'].classList.contains('shake') && !MB.fx.shake, 'reduce motion: no shaking at a combo');
    ok(/body\.rm \.mb-stars[^{]*\{[^}]*animation:\s*none/.test(css) && /body\.rm \.mb-pop b[^{]*\{[^}]*display:\s*none/.test(css), 'reduce motion: no star drift and no particles in the CSS');
    await h.flush();
    fake['#mb-inv'] = fresh(); String(R.f.ans + 1).split('').forEach(d => MB.onKey(d));
    ok(fake['#mb-inv'].classList.contains('fizzle') && MB.fx.parts === 0, 'reduce motion: a miss still fizzles (a fade)');
    await h.flush();
    h.doc.body.classList.remove('rm');
    /* the end: the critters fly away, then the end screen with a few popped critters */
    fake['#ab-stage'] = fresh(); h.setNow(R.end + 1); hit(R);
    await h.flush();
    ok(fake['#ab-stage'].classList.contains('away'), 'at the end the critters fly away');
    const end = h.doc.getElementById('app').innerHTML;
    ok(MB.view === 'end' && /Facts right/.test(end) && count(end, /class="al-c\d" style="--i:\d"><svg class="art mb-al"/g) === 3, 'the end screen shows popped critters');
  }
  { /* Easy: the same scene, the four choices where the pad is */
    const R = await startScene(cfg('mul', [2, 5, 10], true)); const html = h.doc.getElementById('app').innerHTML;
    ok(/class="ab-stage mb-scene"/.test(html) && count(html, /class="mb-inv /g) === 1 && html.includes(textOf(R.f)), 'Easy: the same scene with the fact on a critter');
    ok(count(html, /data-act="ab-choice"/g) === 4 && !/data-act="ab-key"/.test(html), 'Easy: four big choice buttons where the pad is');
    const f1 = R.f; fake['#mb-inv'] = fresh(); let inv = fake['#mb-inv']; MB.onChoice(R.f.ans);
    ok(inv.classList.contains('hit') && R.right === 1, 'Easy: a right choice pops the critter'); await h.flush();
    ok(R.f !== f1 && fake['#mb-invhost'].innerHTML.includes(textOf(R.f)) && count(fake['#ab-pad'].outerHTML, /data-act="ab-choice"/g) === 4, 'Easy: the next critter and new choices');
    fake['#mb-inv'] = fresh(); inv = fake['#mb-inv']; MB.onChoice(R.choices.find(n => n !== R.f.ans));
    ok(inv.classList.contains('fizzle') && R.streak === 0, 'Easy: a wrong choice fizzles it'); await h.flush();
    MB.stop();
  }
  /* 11. motion that tells the child something: aim, coins, bonus chip, rocket power-ups, digits that fly; none of it with reduce motion */
  {
    const made = []; const ce0 = h.doc.createElement;
    h.doc.createElement = tag => { const e = fresh(); e.tag = tag; e.removed = false; e.remove = () => { e.removed = true; }; made.push(e); return e; };
    const R = await startScene(cfg('add', 20));
    ok(/id="mb-field" style="--x:[-\d.]+;--w:[\d.]+"/.test(h.doc.getElementById('app').innerHTML), 'the field carries the aim (--x) and the sign width (--w)');
    ok(/class="mb-ship pw1"/.test(h.doc.getElementById('app').innerHTML), 'the rocket starts unpowered (x1)');
    /* the bonus chip shows the real speed bonus, counting down as the clock runs */
    h.setNow(R.shown + 700); ok(MB.invaderHTML(R).includes(`id="mb-bonus">+${MB.speedBonus(700)}<`) && MB.speedBonus(700) === 86, 'the chip starts at the real bonus');
    const t0 = R.shown; h.setNow(t0 + 2500); MB.tick(); assert.strictEqual(fake['#mb-bonus'].textContent, '+' + MB.speedBonus(2500)); ok(MB.speedBonus(2500) === 50, 'half way: +50');
    h.setNow(t0 + 1234); MB.tick(); assert.strictEqual(fake['#mb-bonus'].textContent, '+' + MB.speedBonus(1234));
    h.setNow(t0 + 6000); MB.tick(); ok(fake['#mb-bonus'].textContent === '+0' && fake['#mb-bonus'].classList.contains('zero'), 'after 5 s the chip shows +0');
    h.setNow(t0 + 6100);
    /* a typed digit flies from its key to the sign and is cleaned up when it lands; the critter flinches and sweats */
    R.f = R.list.find(f => f.ans >= 10 && f.ans <= 20); R.typed = ''; R.shown = t0 + 6100;
    const sec = fake['#ab-sec'] = Object.assign(fresh(), { kids: [], appendChild(c) { this.kids.push(c); } });
    const n0 = made.length; fake['#mb-inv'] = fresh(); fake['#mb-alien'] = fresh();
    MB.onKey(String(R.f.ans)[0]);
    const d = made[n0]; ok(made.length === n0 + 1 && d.className === 'ab-digit' && d.textContent === String(R.f.ans)[0] && sec.kids.includes(d) && MB.flying === 1, 'a typed digit makes one flying digit');
    ok('--dx' in d.style && '--dy' in d.style, 'it is sent toward the answer box');
    ok(fake['#mb-alien'].classList.contains('flinch') && fake['#mb-inv'].classList.contains('typing'), 'the critter flinches and sweats while an answer is typed');
    await h.flush(); ok(MB.flying === 0 && d.removed, 'the flying digit is removed when it lands');
    MB.onKey('del'); ok(!fake['#mb-inv'].classList.contains('typing'), 'nothing typed: no sweat');
    /* aim: every critter gets its own spot, the same value goes to the rocket's field */
    const xs = new Set();
    for (let i = 0; i < 8; i++) {
      const before = R.score; fake['#mb-inv'] = fresh(); fake['#mb-coins'] = fresh(); fake['#ab-score'] = Object.assign(fresh(), { textContent: before.toLocaleString() });
      hit(R);
      const c = MB.fx.coins; ok(c >= 3 && c <= 6 && c === Math.min(6, 2 + MB.multFor(R.streak)), 'coins: 3 to 6, more with the multiplier');
      ok(c + MB.fx.parts <= MB.MAX_PARTS, `coins and particles together are capped (${c} + ${MB.fx.parts} <= ${MB.MAX_PARTS})`);
      ok(count(fake['#mb-coins'].innerHTML, /class="mb-coin"/g) === c, 'that many coins fly to the Score box');
      ok(fake['#ab-score'].textContent === before.toLocaleString(), 'the score waits for the coins');
      ok(fake['#mb-ship'].classList.contains('pw' + MB.multFor(R.streak)) && ['pw1', 'pw2', 'pw3', 'pw4'].filter(k => fake['#mb-ship'].classList.contains(k)).length === 1, 'the rocket power-up matches the multiplier');
      await h.flush();
      ok(fake['#ab-score'].textContent === R.score.toLocaleString(), 'the score rolls up when the coins land');
      const x = fake['#mb-field'].style['--x']; ok(x === String(MB.aimX) && Math.abs(+x) <= 0.85, 'the aim is set for the new critter'); xs.add(x);
      ok(/^\d+\.\d\d$/.test(fake['#mb-field'].style['--w']), 'and the sign width');
    }
    ok(xs.size >= 4, `critters arrive at varied spots (${[...xs].join(', ')})`);
    ok(R.streak >= 5 && fake['#mb-ship'].classList.contains('pw2'), 'x2 powers the rocket up');
    fake['#mb-ship'] = fresh(); fake['#mb-ship'].classList.add('pw2'); String(R.f.ans + 1).split('').forEach(dg => MB.onKey(dg));
    ok(fake['#mb-ship'].classList.contains('pw1') && !fake['#mb-ship'].classList.contains('pw2') && fake['#mb-ship'].classList.contains('sputter'), 'losing the streak powers it back down with a sputter');
    await h.flush();
    /* reduce motion: no flying digits, no coins, no particles; the score shows at once */
    h.doc.body.classList.add('rm');
    for (let i = 0; i < 3; i++) {
      const n1 = made.length; R.f = R.list.find(f => f.ans >= 10 && f.ans <= 20 && f.k !== R.f.k); R.typed = ''; R.shown = t0 + 6100; fake['#mb-coins'] = fresh();
      hit(R);
      ok(made.length === n1 && MB.flying === 0, 'reduce motion: no flying digits');
      ok(MB.fx.coins === 0 && MB.fx.parts === 0 && !/mb-coin/.test(fake['#mb-coins'].innerHTML) && !/<b /.test(fake['#mb-fx'].innerHTML), 'reduce motion: no coins and no particles');
      ok(fake['#ab-score'].textContent === R.score.toLocaleString(), 'reduce motion: the score shows at once');
      await h.flush();
      ok(!/mb-march/.test(fake['#mb-invhost'].innerHTML), 'reduce motion: no marching critters');
    }
    ok(/body\.rm \.mb-march, body\.rm \.mb-coin[^{]*\{\s*display:\s*none/.test(css) && /body\.rm \.ab-digit[^{]*\{\s*display:\s*none/.test(fs.readFileSync(path.join(root, 'css', 'arcade.css'), 'utf8')), 'reduce motion: the CSS hides anything that travels');
    h.doc.body.classList.remove('rm');
    /* a wave ends: the old wave marches off, the new queue drops in */
    while (R.right % 10 !== 9) { hit(R); await h.flush(); }
    hit(R); const lv = R.level; await h.flush();
    ok(/class="mb-march"/.test(fake['#mb-invhost'].innerHTML) && /mb-qinv q1 drop/.test(fake['#mb-invhost'].innerHTML) && lv >= 2, 'a new wave: the old one marches off, the new queue drops in');
    hit(R); await h.flush(); ok(!/mb-march/.test(fake['#mb-invhost'].innerHTML) && /mb-qinv q1 in/.test(fake['#mb-invhost'].innerHTML) && /mb-swoop in/.test(fake['#mb-invhost'].innerHTML), 'then the queue hops and the next critter swoops in');
    MB.stop(); h.doc.createElement = ce0;
  }
  h.doc.querySelector = q0;
  console.log(`t-mb: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

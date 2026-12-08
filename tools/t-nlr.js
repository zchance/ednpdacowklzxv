/* Number Line Race checks: every level and skill generates sound items, every spoken key exists, and the fixed bugs stay fixed.
   Run: node tools/t-nlr.js */
const boot = require('./harness'); const assert = require('assert'); const fs = require('fs'), path = require('path');
const h = boot(), { LG, S, kit } = h, G = kit.games.nlr;
const NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'nlr.json'), 'utf8'));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });
const said = []; LG.audio.say = parts => { said.push(Array.isArray(parts) ? parts : [parts]); return Promise.resolve(true); };
const used = new Set();
function parts(ps, where) {
  assert.ok(Array.isArray(ps), where + ': parts must be a list');
  ps.forEach(x => {
    assert.ok(x && typeof x.k === 'string' && typeof x.t === 'string' && x.t.length, where + ': every part is {k, t}: ' + JSON.stringify(x));
    assert.ok(x.k in LG.audioPack || x.k in NEW, `${where}: clip key "${x.k}" is neither recorded nor listed in new-clips/nlr.json`);
    if (/^new_/.test(x.k)) assert.strictEqual(x.t, NEW[x.k], `${where}: words for ${x.k} differ from new-clips/nlr.json`);
    used.add(x.k);
  });
}
const ctx = (skill, easy, adult, extra) => Object.assign({ idx: rnd(5), recent: [], p, shuffle, pick, rnd, round: { idx: 0, total: 5 }, history: [], skill, easy, adult }, extra);
const numberIn = (n, text) => new RegExp('(^|[^0-9])' + n + '([^0-9]|$)').test(text);

/* ---------- 1. every level, every skill: 300 items for each of easy x adult ---------- */
const seen = {}; let made = 0;
for (const lv of kit.LV) {
  const skills = kit.skillsOf(G, lv); assert.ok(skills && skills.length, `level ${lv} declares skills`);
  for (const { id: sk, label } of skills) {
    assert.ok(label && !/she|her\b/i.test(label), `${sk} has a plain label`);
    for (const easy of [false, true]) for (const adult of [false, true]) {
      const recent = [];
      for (let n = 0; n < 300; n++) {
        const c = ctx(sk, easy, adult, { recent: recent.slice(-6) }), it = G.make(lv, c), tag = `${lv}/${sk}${easy ? '/easy' : ''} ${it.key}`; made++;
        recent.push(it.key);
        assert.strictEqual(it.skill, sk, tag + ': skill');
        assert.ok(!it.say, tag + ': no say items in this game (and never when adult is false)');
        assert.ok(it.key && typeof it.target === 'string' && typeof it.caption === 'string' && it.caption, tag + ': key, target, caption');
        const ids = it.cards.map(cd => String(cd.id)); assert.strictEqual(new Set(ids).size, ids.length, tag + ': card ids are unique');
        const ok = it.cards.filter(cd => cd.ok); assert.strictEqual(ok.length, 1, tag + ': exactly one right card');
        assert.strictEqual(String(it.answer), String(ok[0].id), tag + ': answer points at the right card');
        ['prompt', 'promptShort', 'hint1', 'hint2', 'hint2Replace', 'hint3', 'hint3Replace'].forEach(f => { if (it[f] !== undefined) parts(it[f], tag + ' ' + f); });
        assert.ok(it.prompt && it.prompt.length, tag + ': has a prompt');
        it.cards.forEach(cd => { if (cd.hear) parts(cd.hear, tag + ' hear ' + cd.id); });
        if (it.mode !== 'hop') {
          assert.strictEqual(typeof it.right, 'function'); assert.strictEqual(typeof it.wrong, 'function');
          const r = it.right(ok[0]); parts(r.parts, tag + ' right'); assert.ok(r.caption);
          it.cards.filter(cd => !cd.ok).forEach(cd => { const w = it.wrong(cd); parts(w.parts, tag + ' wrong ' + cd.id); assert.ok(w.caption); });
        }
        const html = G.board(it, { idx: 2, total: 5, nlrDuck: 1 }); assert.ok(html.includes('nlr-lane'), tag + ': the race lane is on the board');
        assert.strictEqual(G.check(it, lv), undefined, tag + ': check()');
        (seen[sk] = seen[sk] || new Set()).add(it.kind || it.type);

        if (it.mode === 'hop') {
          assert.ok(it.x >= 0 && it.x <= 10 && it.k >= 1 && it.x === it.p + it.dir * it.k, tag + ': hop stays on the line');
          assert.ok(it.k <= (sk === 'die3' ? 3 : sk === 'die6' ? 6 : 5), tag + ': hop size');
          assert.strictEqual(it.dir, sk === 'minus' ? -1 : 1, tag + ': direction');
          assert.ok(html.includes('data-act="nlr-here"'), tag + ': the Here! button is on the board');
          assert.strictEqual((it.target.match(/<circle/g) || []).length, it.k, tag + ': the die shows the amount in dots');   // K minus used to show "← −3" with no dots
          if (lv === 'K') assert.ok(it.target.includes('nlr-arr'), tag + ': a direction arrow at Kindergarten');
          if (easy) assert.ok(it.k <= (sk === 'die3' ? 2 : 3) && it.p >= 3 && it.p <= 7, tag + ': easy means small hops from near the middle');
        }
        if (sk === 'near') {   // label says "across 11 to 20": every item stays from 10 to 20 and reaches the teens
          const m = it.key.match(/^near:(\d+)([+-])(\d+)$/), a = +m[1], b = +m[3], e = m[2] === '+' ? a + b : a - b;
          assert.ok(Math.min(a, e) >= 10 && Math.max(a, e) >= 11 && Math.max(a, e) <= 20, tag + ': near stays in 10 to 20');
          assert.strictEqual(it.answer, 'n' + e);
        }
        if (it.type === 'seq') {
          const top = sk === 'next' ? 10 : sk === 'between' ? 20 : 100, st = sk === 'bytens' ? 10 : 1;
          assert.ok(it.ans >= 0 && it.ans <= top && it.ans % st === 0, tag + ': answer in range');
          it.cards.forEach(cd => assert.ok(cd.v >= 0 && cd.v <= top && cd.v % st === 0, tag + ': choices are on the line'));
          assert.strictEqual(it.cards.length, 3);
          assert.ok(!numberIn(it.ans, it.caption), tag + ': the caption does not print the answer');
          assert.ok(it.strip.includes(`data-v="${it.ans}"><b>?</b>`), tag + ': the answer is hidden on the line');
          assert.ok(it.cnt.length >= 1 && !it.cnt.includes(it.ans), tag + ': the count-with-me clue stops short of the answer');
          assert.ok(!numberIn(it.ans, it.hint2Caption), tag + ': the clue caption does not print the answer');
          assert.ok(Math.abs(it.cnt[it.cnt.length - 1] - it.ans) === st, tag + ': the clue counts from a nearby number');
          if (it.kind === 'after') assert.strictEqual(it.ref, it.ans - st); if (it.kind === 'before') assert.strictEqual(it.ref, it.ans + st);
          if (it.kind !== 'hide') assert.ok(it.ref >= 0 && it.ref <= top, tag + ': the number asked about is on the line');
          if (it.kind === 'between') assert.ok(it.ans - st >= 0 && it.ans + st <= top);
        }
        if (sk === 'bigger') {
          assert.strictEqual(it.cards.length, 2); const vs = it.cards.map(cd => cd.v);
          assert.strictEqual(ok[0].v, Math.max(...vs), tag + ': the bigger number is right'); assert.ok(vs[0] !== vs[1] && Math.max(...vs) <= 20 && Math.min(...vs) >= 0);
          assert.ok(Math.max(...vs) <= 10, tag + ': starts with numbers up to 10');
          assert.ok(/nlr-strip[^"]*wait/.test(it.strip), tag + ': the number line is kept back for the clue');
          assert.ok(!numberIn(it.big, it.caption) && !numberIn(it.big, it.hint2Caption));
          if (easy) assert.ok(Math.abs(vs[0] - vs[1]) >= 3, tag + ': easy means far apart');
        }
        if (sk === 'ordinal') {
          assert.strictEqual(it.cards.length, 5); assert.strictEqual(ok[0].pos, it.which);
          const i = it.cards.indexOf(ok[0]); assert.strictEqual(it.front === 'l' ? i + 1 : 5 - i, it.which, tag + ': position is counted from the flag end');
          assert.ok(html.includes('front-' + it.front) && html.includes('nlr-gate'));
          assert.ok(!it.caption.includes(ok[0].id), tag + ': the caption does not name the answer');
          assert.strictEqual(it.hint2Replace.length, it.which, tag + ': the clue counts from the front and stops before the answer');
        }
        if (it.type === 'frac' && n > 0) {   // the variety filter was dead code: the same kind of parts could repeat forever
          const d = k => +k.split('/')[1].split(':')[0]; assert.notStrictEqual(d(it.key), d(recent[recent.length - 2]), tag + ': a different denominator from the last question');
        }
      }
    }
  }
}
assert.deepStrictEqual([...seen.next].sort(), ['after', 'before', 'hide']);
assert.deepStrictEqual([...seen.between].sort(), ['after', 'before', 'between', 'hide']);
assert.deepStrictEqual([...seen.bytens].sort(), ['after', 'before', 'hide']);
/* "then 20": after a dozen right answers the numbers go up to 20 */
{ const hist = Array.from({ length: 12 }, () => ({ s: 'nlr:bigger', ok: true })); let over = 0; for (let i = 0; i < 300; i++) { const it = G.make('K', ctx('bigger', false, false, { history: hist })); if (it.big > 10) over++; assert.ok(it.big <= 20); } assert.ok(over > 60, 'bigger reaches 20 with practice'); }
/* new skills sit at the end of their lists, and old ids keep their place */
assert.deepStrictEqual([...kit.skillsOf(G, 'B')].map(s => s.id), ['die3', 'die6', 'next']);
assert.deepStrictEqual([...kit.skillsOf(G, 'K')].map(s => s.id), ['plus', 'minus', 'near', 'between', 'ordinal', 'bytens', 'bigger']);
const allIds = [...kit.LV].flatMap(l => [...kit.skillsOf(G, l)].map(s => s.id)); assert.strictEqual(new Set(allIds).size, allIds.length, 'skill ids are unique across levels (records are stored by skill id)');

/* ---------- 2. the hop flow, through the real kit ---------- */
const tick = async n => { for (let i = 0; i < (n || 6); i++) { await new Promise(r => setImmediate(r)); await h.flush(); } };
const recs = () => S.db.items.filter(i => i.p === p.id && i.g === 'nlr');
function hop(skill, lv, want) {   // start a round and put a chosen hop item in front
  kit.start('nlr', lv); let it; do { it = G.make(lv, ctx(skill, false, false)); } while (!want(it));
  const K = kit.state; Object.assign(K, { item: it, hint: 0, hintReq: false, lock: false, wrongs: 0, idleN: 0, done: false, modelled: false, hinted: false, maxHint: 0 });
  return it;
}
const far = it => it.k >= 3 && it.p >= 1 && it.p <= 5;
(async () => {
  /* the "how" line fits the question type */
  let it = hop('die3', 'B', far); parts(G.how('B'), 'how B'); assert.ok(G.how('B').some(x => x.k === 'nlr_how_ollie'), 'hop questions get the stone instruction');
  kit.state.item = G.make('1', ctx('add20', false, false)); assert.ok(!G.how('1').some(x => /stone/i.test(x.t)), 'no "tap the stone" where there are no stones');

  /* A. tapping the neighbouring stone never finishes the question by itself */
  it = hop('die3', 'B', far); let n0 = recs().length;
  for (let i = 1; i <= it.k; i++) { G.tap('s' + (it.p + i), kit.api); assert.strictEqual(it.cur, it.p + i); }
  assert.strictEqual(kit.state.done, false, 'reaching the landing stone does not score the question'); assert.strictEqual(recs().length, n0, 'nothing is logged until she commits');
  G.tap('s' + (it.x + 1), kit.api); G.tap('s' + (it.x + 2), kit.api); assert.strictEqual(it.cur, it.x + 2, 'she can hop past'); assert.strictEqual(kit.state.done, false);
  G.tap('s' + (it.x + 1), kit.api); G.tap('s' + it.x, kit.api); assert.strictEqual(it.cur, it.x, 'and hop back'); assert.strictEqual(recs().length, n0);
  G.act('nlr-here', null, kit.api);
  let r = recs().pop(); assert.strictEqual(recs().length, n0 + 1); assert.ok(r.ok && r.ft, 'Here! on the right stone is right on the first try'); assert.strictEqual(kit.state.done, true);
  assert.strictEqual(kit.state.nlrStep, kit.state.idx, 'the finished question moves Ollie along the race lane');
  await tick();

  /* B. a second tap on the stone just reached does nothing */
  it = hop('die6', 'B', far); n0 = recs().length;
  G.tap('s' + (it.p + 1), kit.api); G.tap('s' + (it.p + 1), kit.api); G.tap('s' + (it.p + 1), kit.api);
  assert.strictEqual(it.cur, it.p + 1, 'a double tap keeps the hop'); assert.strictEqual(recs().length, n0); assert.strictEqual(kit.state.wrongs, 0);
  G.tap('s' + it.p, kit.api); G.tap('s' + it.p, kit.api); assert.strictEqual(it.cur, it.p);
  G.act('nlr-here', null, kit.api); assert.strictEqual(recs().length, n0, 'Here! before any hop only repeats the question'); assert.strictEqual(kit.state.wrongs, 0);
  await tick();

  /* C. a direct tap on the right landing stone is right (then the hops are shown and counted) */
  it = hop('plus', 'K', far); n0 = recs().length; said.length = 0;
  G.tap('s' + it.x, kit.api); assert.strictEqual(kit.state.lock, true, 'locked while the hops are counted');
  await tick(10);
  r = recs().slice(n0); assert.strictEqual(r.length, 1); assert.ok(r[0].ok && r[0].ft && r[0].direct === 1, 'knowing the answer is first-try right');
  const counted = said.filter(s => s.length === 1 && /^num_/.test(s[0].k)).map(s => s[0].k); assert.deepStrictEqual(counted.slice(0, it.k), Array.from({ length: it.k }, (_, i) => 'num_' + (i + 1)), 'every hop is counted');
  said.forEach(s => parts(s, 'spoken in C'));

  /* D. a direct tap on a wrong far stone is one wrong answer, and it is scored as a miss */
  it = hop('plus', 'K', far); n0 = recs().length; said.length = 0;
  const bad = it.x + 2 <= 10 ? it.x + 2 : it.x - 2; assert.ok(Math.abs(bad - it.p) >= 2 && bad !== it.x);
  G.tap('s' + bad, kit.api);
  r = recs().slice(n0); assert.strictEqual(r.length, 1); assert.ok(!r[0].ok && S.isMiss(r[0]), 'a wrong far stone is a miss'); assert.strictEqual(kit.state.wrongs, 1); assert.strictEqual(kit.state.done, false);
  await tick(); assert.strictEqual(it.cur, it.p); said.forEach(s => parts(s, 'spoken in D'));

  /* E. the wrong landing: one wrong answer, and Ollie says where he is and what was asked */
  it = hop('minus', 'K', i => i.k >= 3); n0 = recs().length; said.length = 0;
  G.tap('s' + (it.p - 1), kit.api); G.tap('s' + (it.p - 2), kit.api); G.act('nlr-here', null, kit.api);
  r = recs().slice(n0); assert.strictEqual(r.length, 1); assert.ok(!r[0].ok && S.isMiss(r[0]), 'a wrong landing is a miss');
  const fb = [...said[said.length - 1]].map(x => x.k); assert.deepStrictEqual(fb, ['nlr_on_ollie', 'num_' + (it.p - 2), 'num_' + it.p, 'nw_minus', 'num_' + it.k], 'feedback: where Ollie is, then what was asked');
  G.act('nlr-here', null, kit.api); assert.strictEqual(recs().length, n0 + 1, 'the check is locked while Ollie is talking');
  await tick(); assert.strictEqual(it.cur, it.p, 'Ollie goes back to the start for the next try'); assert.strictEqual(kit.state.lock, false); assert.ok(kit.state.hinted, 'the hint ladder followed the wrong answer');
  for (let i = 1; i <= it.k; i++) G.tap('s' + (it.p - i), kit.api); G.act('nlr-here', null, kit.api);
  r = recs().slice(n0); assert.strictEqual(r.length, 2); assert.ok(r[1].ok && !r[1].ft && r[1].w === 1, 'right after a miss is not first-try');
  said.forEach(s => parts(s, 'spoken in E')); await tick();

  /* F. the round ends with "Good race!" */
  kit.start('nlr', 'B'); said.length = 0; const o = G.outro(kit.api, kit.state); assert.ok(o && typeof o.then === 'function');
  assert.ok(said.some(s => s.some(x => x.k === 'nlr_goodrace')), 'the recorded clip nlr_goodrace plays at the end of the round'); said.forEach(s => parts(s, 'outro'));
  assert.strictEqual(typeof G.round, 'function'); assert.strictEqual(kit.state.nlrDuck, 0);

  const newUsed = Object.keys(NEW).filter(k => used.has(k)), unusedNew = Object.keys(NEW).filter(k => !used.has(k));
  assert.deepStrictEqual(unusedNew, [], 'every line in new-clips/nlr.json is used');
  console.log(`nlr: ${made} items made over ${allIds.length} skills; ${used.size} clip keys used, ${newUsed.length} of them new`);
  console.log('nlr checks passed');
})().catch(e => { console.error(e); process.exit(1); });

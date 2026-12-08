/* Number Nook and the math trails of Ollie's Adventure Map (the other trails: tools/t-map.js).  Run: node tools/t-nn.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const h = boot(), { LG, S, kit } = h;
const G = kit.games.nn; assert.ok(G, 'Number Nook is registered');
const pack = LG.audioPack || {};
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const keysOk = (parts, where) => (parts || []).forEach(x => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); });

/* 1. every skill, thousands of items: exactly one right card, unique ids, the answer is that card, numbers in range, speech is well formed */
for (const lv of ['B', 'K', '1']) for (const sk of G.skills[lv]) for (const easy of [false, true]) for (let i = 0; i < 1500; i++) {
  const it = G.make(lv, ctx(sk.id, { easy })), where = `${lv} ${sk.id} ${it.key}`;
  assert.strictEqual(it.skill, sk.id, where + ': skill');
  assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it));
  keysOk(it.prompt, where + ' prompt'); keysOk(it.hint2, where + ' hint2'); keysOk(it.hint3, where + ' hint3');
  const ok = it.cards.find(c => c.ok); keysOk(it.right(ok).parts, where + ' right'); it.cards.filter(c => !c.ok).forEach(c => keysOk(it.wrong(c).parts, where + ' wrong'));
  if (sk.id === 'find') { const n = +ok.label; assert.ok(n >= 0 && n <= (easy ? 5 : 10)); assert.ok(it.cards.every(c => +c.label >= 0 && +c.label <= 10)); }
  if (sk.id === 'words') assert.ok(it.cards.every(c => /^[a-z]+$/.test(c.label)), where + ': word cards show words only');
  if (sk.id === 'same') { const [, kind, top, bot] = it.key.split(':'); const want = +top === +bot ? 'same' : +top > +bot ? 'top' : 'bot'; assert.strictEqual(kind, want, where + ': the answer matches the counts');
    assert.ok(/wide/.test(it.board(it)), where + ': one row is spread out');
    if (want !== 'same') { const rows = [...it.board(it).matchAll(/class="nn-row( wide)? *"/g)]; assert.strictEqual(rows.length, 2); assert.strictEqual(!!rows[0][1], want === 'bot', where + ': the row with fewer is the spread-out one'); } }
  if (sk.id === 'cmp100') { const [, g, a, b] = it.key.split(':'); const want = g === 'greater' ? Math.max(+a, +b) : Math.min(+a, +b); assert.strictEqual(ok.label, String(want)); assert.notStrictEqual(+a, +b); assert.ok(+a >= 10 && +a <= 99 && +b >= 10 && +b <= 99); }
  if (sk.id === 'bars') { const [, v, a, b] = it.key.split(':'); assert.strictEqual(+ok.label, v === 'total' ? +a + +b : +b, where + ': bar answer'); assert.ok(+ok.label <= 20); }
  if (sk.id === 'length' || sk.id === 'ruler') assert.strictEqual(+ok.label, +it.key.split(':')[1]);
  if (sk.id === 'graph' && /most|fewest/.test(it.key)) assert.ok(ok.id.startsWith('s_'));
}
/* the clue lines are all listed for recording */
const nnJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'nn.json'), 'utf8'));
Object.keys(G.newLines).forEach(k => assert.strictEqual(nnJson['new_nn_' + k], G.newLines[k], 'new-clips/nn.json lists new_nn_' + k));

/* 2. the trail: every stop is a real game, level and skill; lines are listed; nothing names a country */
const TR = LG.trail.TRAILS; assert.strictEqual(TR.ls.steps.length, 24); assert.strictEqual(TR.mt.steps.length, 36);
assert.strictEqual(TR.ls.lands.length * TR.ls.per, 24); assert.strictEqual(TR.mt.lands.length * TR.mt.per, 36);
const trJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'trail.json'), 'utf8'));
for (const t of Object.values(TR).filter(x => x.math)) t.steps.forEach(([title, text, pic, stops], i) => {
  const where = `${t.id} step ${i + 1}`;
  assert.ok(title && text && typeof pic === 'function' && /<svg|<div/.test(pic()), where + ': title, text and picture');
  assert.ok(stops.length >= 1 && stops.length <= 4, where + ': 1 to 4 stops');
  const n = stops.reduce((s, x) => s + x[3], 0); assert.ok(n >= 6 && n <= 12, where + ': 6 to 12 questions in all (' + n + ')');
  stops.forEach(([g, lv, ss, q, kind]) => { assert.ok(kit.games[g], where + ': game ' + g); const have = (kit.skillsOf(kit.games[g], lv) || []).map(x => x.id); ss.forEach(s => assert.ok(have.includes(s), `${where}: ${g} ${lv} has skill ${s}`)); assert.ok('cpa'.includes(kind) && kind.length === 1); });
  for (let k = 1; k < stops.length; k++) assert.ok('cpa'.indexOf(stops[k][4]) >= 'cpa'.indexOf(stops[k - 1][4]), where + ': objects, then pictures, then numbers');
  assert.strictEqual(trJson[`new_tr_${t.id}_${i + 1}`], `${title}! ${text}`, where + ': intro is listed in new-clips/trail.json');
});
Object.keys(LG.trail.NEW).forEach(k => assert.strictEqual(trJson['new_tr_' + k], LG.trail.NEW[k], 'trail.json lists new_tr_' + k));
const COUNTRY = new RegExp(['sing', 'apore'].join(''), 'i');   // the owner asked that the method's country of origin is never named
const scan = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'audio' || e.name === 'fonts' ? [] : scan(path.join(d, e.name))) : [path.join(d, e.name)]);
scan(path.join(__dirname, '..', 'games')).concat(['HANDOFF.md', 'CLAUDE.md', 'QA_LEDGER.md', 'tools/NEW-CLIPS.md'].map(f => path.join(__dirname, '..', f)).filter(f => fs.existsSync(f))).filter(f => /\.(js|html|css|json|md)$/.test(f)).forEach(f => assert.ok(!COUNTRY.test(fs.readFileSync(f, 'utf8')), 'no country named in ' + f));

/* 3. playing a step: stops run in order with their own skills and lengths, stars come from first-try answers, 2 stars opens the next stone */
(async () => {
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' }); S.setCurrent(p.id);
  const T = LG.trail; assert.strictEqual(T.nextStep(p, 'ls'), 1); assert.ok(T.isOpen(p, 'ls', 1)); assert.ok(!T.isOpen(p, 'ls', 2));
  const play = async (tr, n, right) => {
    T._setRun({ tr, n, i: 0, got: 0, total: 0 }); const stops = T.TRAILS[tr].steps[n - 1][3]; let info;
    for (let i = 0; i < stops.length; i++) {
      const st = stops[i]; T.run.i = i; kit.start(st[0], st[1], { skills: st[2], total: st[3], trail: { tr, n, i } });
      assert.strictEqual(kit.state.total, st[3], 'round length from the trail'); assert.ok(kit.state.skillPlan.every(s => st[2].includes(s)), 'only the trail skills');
      let guard = 0;
      while (kit.state && guard++ < 40) { await h.flush(); const K = kit.state; if (!K) break; if (K.done) continue;
        assert.ok(st[2].includes(K.item.skill), `${tr} ${n}: question is for ${st[2]}`);
        if (right) kit.api.right(null, { caption: 'Yes', parts: [] }); else { kit.api.wrong(null, { caption: 'no', parts: [] }); await h.flush(); if (kit.state && !kit.state.done) kit.api.right(null, { caption: 'Yes', parts: [] }); } }
      await h.flush(); info = LG.app.G && LG.app.G.trailInfo; assert.ok(info, 'the celebration knows it was a trail round'); assert.strictEqual(info.more, i < stops.length - 1);
    }
    return info;
  };
  let info = await play('ls', 1, true); assert.strictEqual(info.stars, 3); assert.strictEqual(T.prog(p).ls[1], 3); assert.strictEqual(T.nextStep(p, 'ls'), 2, 'next stone open');
  assert.ok(S.db.items.some(i => i.p === p.id && i.g === 'snk' && i.s === 'snk:c5'), 'trail answers count for the game');
  info = await play('ls', 2, false); assert.strictEqual(info.stars, 1, 'wrong first taps: 1 star'); assert.strictEqual(T.nextStep(p, 'ls'), 2, 'one star does not open the next stone');
  assert.strictEqual(info.parts[0].k, 'new_tr_again');
  info = await play('ls', 2, true); assert.strictEqual(T.prog(p).ls[2], 3, 'best stars kept'); assert.strictEqual(T.nextStep(p, 'ls'), 3);
  T.prog(p).open = true; assert.ok(T.isOpen(p, 'mt', 30), 'a grown-up can open every stone');
  assert.ok(/Ollie's Adventure Map/.test(T.parentCard(p))); assert.ok(!/Coming soon/.test(T.parentCard(p)), 'places not built yet are not listed');
  console.log('t-nn: ok');
})().catch(e => { console.error(e); process.exit(1); });

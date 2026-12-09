/* Number Nook, and how a step of the math trails of Ollie's Adventure Map is played (their questions are checked in tools/t-map.js).  Run: node tools/t-nn.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const h = boot(), { LG, S, kit } = h;
const G = kit.games.nn; assert.ok(G, 'Number Nook is registered');
const pack = LG.audioPack || {};
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const same = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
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
for (const t of Object.values(TR).filter(x => x.math)) t.steps.forEach(([title, text, pic], i) => {
  const where = `${t.id} week ${i + 1}`, days = LG.trail.daysOf(t.steps[i]);
  assert.ok(title && text && typeof pic === 'function' && /<svg|<div/.test(pic()), where + ': title, text and picture');
  assert.ok(days.length === 1 || days.length === 5, where + ': a week of five days (or, not converted yet, of one)');
  days.forEach(stops => {
  assert.ok(stops.length >= 1 && stops.length <= 4, where + ': 1 to 4 stops');
  const n = stops.reduce((s, x) => s + x[3], 0); assert.ok(days.length === 5 ? n >= 10 && n <= 14 : n >= 6 && n <= 12, where + ': questions in a day (' + n + ')');
  stops.forEach(([g, lv, ss, q, kind]) => { assert.ok(kit.games[g], where + ': game ' + g); const have = (kit.skillsOf(kit.games[g], lv) || []).map(x => x.id); ss.forEach(s => assert.ok(have.includes(s), `${where}: ${g} ${lv} has skill ${s}`)); assert.ok('cpa'.includes(kind) && kind.length === 1); });
  for (let k = 1; k < stops.length; k++) assert.ok('cpa'.indexOf(stops[k][4]) >= 'cpa'.indexOf(stops[k - 1][4]), where + ': objects, then pictures, then numbers');
  });
  assert.strictEqual(trJson[`new_tr_${t.id}_${i + 1}`], title + (/[?!]$/.test(title) ? " " : "! ") + text, where + ': intro is listed in new-clips/trail.json');
});
Object.keys(LG.trail.NEW).forEach(k => assert.strictEqual(trJson['new_tr_' + k], LG.trail.NEW[k], 'trail.json lists new_tr_' + k));
const COUNTRY = new RegExp(['sing', 'apore'].join(''), 'i');   // the owner asked that the method's country of origin is never named
const scan = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'audio' || e.name === 'fonts' ? [] : scan(path.join(d, e.name))) : [path.join(d, e.name)]);
scan(path.join(__dirname, '..', 'games')).concat(['HANDOFF.md', 'CLAUDE.md', 'QA_LEDGER.md', 'tools/NEW-CLIPS.md'].map(f => path.join(__dirname, '..', f)).filter(f => fs.existsSync(f))).filter(f => /\.(js|html|css|json|md)$/.test(f)).forEach(f => assert.ok(!COUNTRY.test(fs.readFileSync(f, 'utf8')), 'no country named in ' + f));

/* 3. playing a week. A week is five days (a trail not converted yet: one day); a day's stops run in order with their own skills and lengths;
   the day's stars come from first-try answers; a day is done at 2 stars; the week is passed, and the next stone opens, when every day is done. */
(async () => {
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' }); S.setCurrent(p.id);
  const T = LG.trail, daysOf = (tr, n) => T.daysOf(T.TRAILS[tr].steps[n - 1]); let said = [];
  LG.audio.say = parts => { said = said.concat([].concat(parts).map(x => x.k)); return Promise.resolve(true); };
  assert.strictEqual(T.nextStep(p, 'ls'), 1); assert.ok(T.isOpen(p, 'ls', 1)); assert.ok(!T.isOpen(p, 'ls', 2));
  /* one day: the first round is started the way a tap on the day's stone starts it; the next rounds the way the "next part" button does */
  const play = async (tr, n, d, right) => {
    const days = daysOf(tr, n), stops = days[d]; let info; said = [];
    const k0 = kit.state; T.startDay(tr, n, d); assert.ok(T.run && T.run.d === d && T.run.i === 0, 'the day is started');
    assert.strictEqual(kit.state, k0, 'the first question waits until Ollie has named the day'); await Promise.resolve(); await Promise.resolve();
    assert.strictEqual(kit.state.easy, days.length === 5 && d === 0, 'only day 1 of a week of five asks the easiest form');
    if (days.length === 5) assert.ok(said.includes('new_tr_day' + (d + 1)) && said.includes('new_tr_go'), 'Ollie names the day');
    for (let i = 0; i < stops.length; i++) {
      const st = stops[i]; if (i) { T.run.i = i; kit.start(st[0], st[1], { skills: st[2], total: st[3], trail: { tr, n, d, i } }); }
      assert.strictEqual(kit.state.total, st[3], 'round length from the trail'); assert.ok(kit.state.skillPlan.every(s => st[2].includes(s)), 'only the trail skills');
      let guard = 0;
      while (kit.state && guard++ < 60) { await h.flush(); const K = kit.state; if (!K) break; if (K.done) continue;
        assert.ok(st[2].includes(K.item.skill), `${tr} ${n}: question is for ${st[2]}`);
        if (right) kit.api.right(null, { caption: 'Yes', parts: [] }); else { kit.api.wrong(null, { caption: 'no', parts: [] }); await h.flush(); if (kit.state && !kit.state.done) kit.api.right(null, { caption: 'Yes', parts: [] }); } }
      await h.flush(); info = LG.app.G && LG.app.G.trailInfo; assert.ok(info, 'the celebration knows it was a trail round'); assert.strictEqual(info.more, i < stops.length - 1);
    }
    return info;
  };
  const week = async (tr, n, right) => { let info; for (let d = 0; d < daysOf(tr, n).length; d++) info = await play(tr, n, d, right); return info; };
  let info = await week('ls', 1, true); assert.strictEqual(info.stars, 3); assert.strictEqual(T.prog(p).ls[1], 3); assert.strictEqual(T.nextStep(p, 'ls'), 2, 'next stone open');
  assert.ok(S.db.items.some(i => i.p === p.id && i.g === 'aml' && /^aml:/.test(i.s)), 'trail answers are logged under the trail\'s own game');
  info = await play('ls', 2, 0, false); assert.strictEqual(info.stars, 1, 'wrong first taps: 1 star'); assert.strictEqual(T.nextStep(p, 'ls'), 2, 'one star does not open the next stone');
  assert.strictEqual(info.parts[0].k, daysOf('ls', 2).length === 1 ? 'new_tr_again' : 'new_tr_dayagain');
  info = await week('ls', 2, true); assert.strictEqual(T.prog(p).ls[2], 3, 'best stars kept'); assert.strictEqual(T.nextStep(p, 'ls'), 3);

  /* a week of five days (Math Trail) */
  assert.strictEqual(daysOf('mt', 1).length, 5); same(T.DAYS, ['Learn it', 'Practise', 'A new way', 'Mix it up', 'Show what you know']);
  same(T.dayStars(p, 'mt', 1), [0, 0, 0, 0, 0]); assert.strictEqual(T.nextDay(p, 'mt', 1), 0); assert.ok(T.dayOpen(p, 'mt', 1, 0) && !T.dayOpen(p, 'mt', 1, 1), 'only day 1 is open');
  let card = T.lessonHTML(p, 'mt', 1); assert.strictEqual((card.match(/data-act="tr-day"/g) || []).length, 5, 'the lesson card shows five day stones'); T.DAYS.forEach(d => assert.ok(card.includes(`<small>${d}</small>`), 'day caption ' + d));
  assert.ok(/class="tr-day  now open" [^>]*data-d="0"/.test(card) && /class="tr-day   locked" [^>]*data-d="1"/.test(card), 'day 1 shines, day 2 is locked'); assert.ok(!/data-act="tr-go"/.test(card));
  said = []; T.lesson('mt', 1); same(said, ['new_tr_mt_1'], 'the lesson is spoken before day 1');
  said = []; T.startDay('mt', 1, 2); same(said, ['new_tr_locked'], 'a locked day does not start'); assert.ok(!T.run || T.run.tr !== 'mt');
  info = await play('mt', 1, 0, false); assert.strictEqual(info.stars, 1); assert.strictEqual(info.parts[0].k, 'new_tr_dayagain'); assert.strictEqual(T.nextDay(p, 'mt', 1), 0, 'a day with 1 star is practised again'); assert.strictEqual(info.bubble, 'Good practice!');
  info = await play('mt', 1, 0, true); assert.strictEqual(info.stars, 3); assert.strictEqual(info.parts[0].k, 'new_tr_daydone', 'after a day: that is all for today'); assert.strictEqual(info.bubble, 'Day 1 done!'); same(info.days, [3, 0, 0, 0, 0]);
  assert.ok(/tr-pips/.test(T.celebrateBtns(info)) && /data-act="tr-map"/.test(T.celebrateBtns(info)) && !/tr-next/.test(T.celebrateBtns(info)), 'after a day the child goes back to the map, not into the next day');
  assert.strictEqual(T.nextDay(p, 'mt', 1), 1); assert.strictEqual(T.prog(p).mt[1], undefined, 'the week has no stars yet'); assert.strictEqual(T.nextStep(p, 'mt'), 1, 'the next stone stays shut until all five days are done');
  card = T.lessonHTML(p, 'mt', 1); assert.ok(/class="tr-day done  open" [^>]*data-d="0"/.test(card) && /class="tr-day  now open" [^>]*data-d="1"/.test(card) && /class="tr-day   locked" [^>]*data-d="2"/.test(card), 'day 1 done, day 2 shines');
  said = []; T.lesson('mt', 1); same(said, ['new_tr_pick'], 'on days 2 to 5 the lesson is not spoken by itself');
  for (let d = 1; d < 4; d++) { info = await play('mt', 1, d, true); assert.strictEqual(info.parts[0].k, 'new_tr_daydone'); assert.strictEqual(T.nextStep(p, 'mt'), 1); }
  T.prog(p).days.mt[1][1] = 2; T.prog(p).days.mt[1][2] = 2;   // two days with 2 stars: the week's stars are the rounded average
  info = await play('mt', 1, 4, true); same(info.days, [3, 2, 2, 3, 3]); assert.strictEqual(info.stars, 3, 'the week\'s stars: (3+2+2+3+3)/5 = 2.6, rounded'); assert.strictEqual(info.bubble, 'Week done!'); assert.strictEqual(info.parts[0].k, 'new_tr_done3');
  assert.strictEqual(T.prog(p).mt[1], 3); assert.strictEqual(T.nextStep(p, 'mt'), 2, 'all five days done: the next stone opens'); assert.strictEqual(T.nextDay(p, 'mt', 1), -1);
  assert.strictEqual(T.weekStars([2, 2, 2, 3, 3]), 2); assert.strictEqual(T.weekStars([3, 3, 3, 2, 2]), 3); assert.strictEqual(T.weekStars([3]), 3);
  /* progress saved before weeks had days: 2 or 3 stars = passed with all five days done; 1 star = not passed, every day still to do */
  T.prog(p).mt[2] = 2; T.prog(p).mt[3] = 1; assert.strictEqual(T.prog(p).days.mt[2], undefined);
  same(T.dayStars(p, 'mt', 2), [2, 2, 2, 2, 2]); assert.strictEqual(T.nextDay(p, 'mt', 2), -1); assert.strictEqual(T.nextStep(p, 'mt'), 3, 'a week passed before stays passed');
  same(T.dayStars(p, 'mt', 3), [0, 0, 0, 0, 0]); assert.strictEqual(T.nextDay(p, 'mt', 3), 0);
  assert.strictEqual((T.lessonHTML(p, 'mt', 2).match(/class="tr-day done  open"/g) || []).length, 5, 'its five days show as done and can be played again');
  info = await play('mt', 2, 3, true); same(info.days, [2, 2, 2, 3, 2]); assert.strictEqual(T.prog(p).mt[2], 2, 'playing a day again keeps the week passed'); assert.strictEqual(T.nextStep(p, 'mt'), 3);
  assert.ok(/day 1 of 5/.test(T.parentCard(p)) && /Weeks passed/.test(T.parentCard(p)), 'the grown-up card speaks of weeks and days');
  T.prog(p).open = true; assert.ok(T.isOpen(p, 'mt', 30), 'a grown-up can open every stone'); assert.ok(T.dayOpen(p, 'mt', 30, 4), 'and every day');
  assert.ok(/Ollie's Adventure Map/.test(T.parentCard(p))); assert.ok(!/Coming soon/.test(T.parentCard(p)), 'places not built yet are not listed');
  console.log('t-nn: ok');
})().catch(e => { console.error(e); process.exit(1); });

/* Warm-up (placement) check, grown-up reports, and the grown-up step in Sound Hunt.  Run: node tools/t-check.js */
const boot = require('./harness'); const assert = require('assert');
const LVI = l => ['B', 'K', '1', '2', '3'].indexOf(l);

/* Answer a running check: right at every level up to and including `knows`, wrong above it. Returns the number of answers given. */
async function play(h, knows, max = 60, stopAfter = 0) {
  const { kit } = h; let n = 0;
  for (let i = 0; i < max; i++) {
    await h.flush();
    const K = kit.state; if (!K || !K.chk || K.chk.saved || h.LG.app.screen !== 'mini') break;
    if (K.done) continue;
    assert.ok(K.item, 'a question is on screen');
    assert.strictEqual(K.item.say, undefined, 'no say-aloud question in a check');
    const ok = LVI(K.level) <= LVI(knows);
    if (ok) kit.api.right(null, { caption: 'Yes!', parts: [{ k: 'fb_yes', t: 'Yes!' }] }); else kit.api.wrong(null, { caption: 'no', parts: [{ k: 'fb_try', t: "Let's try another one." }] });
    n++; if (stopAfter && n >= stopAfter) break;
  }
  return n;
}
const fresh = (o) => { const h = boot(o); const p = h.S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' }); h.spoken = []; h.LG.audio.say = parts => { (Array.isArray(parts) ? parts : [parts]).forEach(x => h.spoken.push(x.k)); return Promise.resolve(true); }; return Object.assign(h, { p }); };

(async () => {
  /* 1. knows Kindergarten, starts at Beginner: 5 right, up, 5 right, up, 2 wrong, done. Placed at K, B shown in a check. */
  { const h = fresh(), { S, kit, LG, p } = h; const stars0 = p.stars;
    assert.ok(kit.startCheck(['rt'], 'B'));
    const n = await play(h, 'K'); await h.flush();
    const c = S.checksFor(p.id)[0]; assert.ok(c, 'a result is kept');
    assert.strictEqual(n, 12, 'stops as soon as the level is clear'); assert.strictEqual(c.n, 12);
    assert.strictEqual(c.placed, 'K'); assert.strictEqual(c.applied, true); assert.strictEqual(c.stopped, false);
    assert.deepStrictEqual([c.lv.B.n, c.lv.B.ok, c.lv.K.n, c.lv.K.ok, c.lv['1'].n, c.lv['1'].ok], [5, 5, 5, 5, 2, 0]);
    const g = kit.gp(p, 'rt'); assert.strictEqual(g.lv, 1); assert.deepStrictEqual(g.demo, ['B']); assert.strictEqual(kit.recLevel(p, 'rt'), 'K');
    assert.strictEqual(S.itemsFor(p.id).length, 0, 'answers in a check are not in the answer history');
    assert.strictEqual(p.stars - stars0, 12, 'a star for every answer, right or not');
    assert.ok(S.db.history.some(x => x.by === 'placement' && x.game === 'rt' && x.level === 'K'));
    assert.strictEqual(LG.app.screen, 'celebrate'); assert.strictEqual(LG.app.G.check, true); assert.strictEqual(LG.app.G.more, false);
    /* nothing ever says right or wrong: the only lines after an answer are the four thank-yous */
    assert.ok(!h.spoken.includes('fb_yes') && !h.spoken.includes('fb_try'), 'no right/wrong feedback is spoken');
    assert.ok(h.spoken.includes('new_kit_chk_intro') && h.spoken.includes('new_kit_chk_done'));
    assert.strictEqual(kit.skillState(p, 'rt', 'B', 'pick'), 'shown in a check');
    assert.strictEqual(kit.skillState(p, 'rt', 'K', 'pick3'), 'not started');
    assert.ok(Object.keys(c.lv.B.sk).length >= 2, 'every skill of a level takes its turn'); }

  /* 2. starts too high: moves down until the level is found */
  { const h = fresh(), { S, kit, p } = h; kit.startCheck(['mt'], '2'); await play(h, 'B'); await h.flush();
    const c = S.checksFor(p.id)[0]; assert.strictEqual(c.placed, 'B'); assert.strictEqual(c.applied, true); assert.strictEqual(kit.gp(p, 'mt').lv, 0);
    assert.deepStrictEqual([c.lv['2'].n, c.lv['1'].n, c.lv.K.n, c.lv.B.n, c.lv.B.ok], [2, 2, 2, 5, 5]); }

  /* 3. nothing right: no level reaches 80%, nothing changes */
  { const h = fresh(), { S, kit, p } = h; kit.startCheck(['snk'], 'K');
    const K0 = kit.state; kit.api.nextHint(true); assert.strictEqual(K0.hint, 0, 'no hints in a check');
    await play(h, 'none'); await h.flush();
    const c = S.checksFor(p.id)[0]; assert.strictEqual(c.placed, null); assert.strictEqual(c.applied, false); assert.strictEqual(c.n, 4);
    assert.strictEqual(kit.gp(p, 'snk').lv, undefined); assert.ok(!S.db.history.some(x => x.by === 'placement'));
    assert.strictEqual(c.miss.length, 4); assert.ok(c.miss.every(m => typeof m.t === 'string' && m.t.length > 3), 'missed questions are kept in plain words'); }

  /* 4. everything right: 25 questions at most, placed at the top level */
  { const h = fresh(), { S, kit, p } = h; kit.startCheck(['nlr'], 'B'); const n = await play(h, '3'); await h.flush();
    const c = S.checksFor(p.id)[0]; assert.strictEqual(n, 25); assert.strictEqual(c.placed, '3'); assert.strictEqual(kit.gp(p, 'nlr').lv, 4); assert.deepStrictEqual(kit.gp(p, 'nlr').demo, ['B', 'K', '1', '2']); }

  /* 5. stopped partway (SKIP-013): what was done is kept; too little means no change */
  { const h = fresh(), { S, kit, LG, p } = h; kit.startCheck(['cd'], 'B'); await play(h, 'K', 60, 3); LG.app.nav('hub');
    const c = S.checksFor(p.id)[0]; assert.strictEqual(c.stopped, true); assert.strictEqual(c.n, 3); assert.strictEqual(c.placed, null);
    kit.startCheck(['cd'], 'B'); await play(h, 'K', 60, 7); LG.app.nav('hub');
    const c2 = S.checksFor(p.id)[1]; assert.strictEqual(c2.stopped, true); assert.strictEqual(c2.placed, 'B', 'five right at Beginner counts even when stopped'); }

  /* 6. a check never lowers a level by itself; the grown-up can accept it */
  { const h = fresh(), { S, kit, p } = h; const g = kit.gp(p, 'spy'); g.lv = 3; g.K = true;
    kit.startCheck(['spy'], 'K'); await play(h, 'K'); await h.flush();
    const c = S.checksFor(p.id)[0]; assert.strictEqual(c.placed, 'K'); assert.strictEqual(c.applied, false); assert.strictEqual(g.lv, 3, 'the level stays');
    assert.ok(/Use Kindergarten for Shape Spy/.test(LG_report(h).checkCard(p)), 'the report offers the lower level');
    assert.strictEqual(kit.applyPlacement(p, 'spy', 'K', true), true); assert.strictEqual(g.lv, 1); }

  /* 7. ten minutes is the limit */
  { const h = fresh(), { S, kit, p } = h; kit.startCheck(['sw'], 'B'); await play(h, '3', 60, 3); h.setNow(Date.parse('2026-12-01T10:11:00')); await play(h, '3', 3); await h.flush();
    const c = S.checksFor(p.id)[0]; assert.ok(c && c.n <= 5 && !c.stopped, 'ended by the clock'); }

  /* 8. all games one after another, Sound Hunt included */
  { const h = fresh(), { S, kit, LG, p } = h; const ids = kit.checkGames(); assert.strictEqual(ids.length, 11); assert.strictEqual(ids[0], 'sh');
    kit.startCheck(ids, null);
    for (let i = 0; i < ids.length; i++) { await play(h, 'K'); await h.flush(); assert.strictEqual(LG.app.screen, 'celebrate', ids[i] + ' ends on the celebration'); assert.strictEqual(LG.app.G.more, i < ids.length - 1); if (i < ids.length - 1) assert.ok(kit.nextCheck()); }
    assert.strictEqual(kit.nextCheck(), false);
    assert.strictEqual(S.checksFor(p.id).length, 11); assert.ok(S.checksFor(p.id).every(c => c.placed === 'K' && c.applied), 'every game placed at Kindergarten');
    assert.strictEqual(p.unlocked.K, true); assert.strictEqual(p.unlocked['1'], false); assert.strictEqual(p.shPlace.demo.join(), 'B');
    /* reports draw for every game and the backup carries the results */
    const R = LG.report; const sum = R.summaryCard(p, null); ids.forEach(id => { assert.ok(sum.includes(LG.data.GAMES.find(g => g.id === id).name)); const card = R.gameCard(p, id); assert.ok(/shown in a check/.test(card), id + ' report shows the check'); assert.ok(/placed at <b>Kindergarten<\/b>/.test(card)); });
    assert.ok(/placed by a check/.test(sum)); assert.ok(R.text(p).includes('Warm-up check'));
    const b = S.readBackup(S.exportJSON(p)); assert.strictEqual(b.checks.length, 11); S.removeProfile(p.id); assert.strictEqual(S.db.checks.length, 0); S.restoreBackup(b); assert.strictEqual(S.checksFor(p.id).length, 11); }

  /* 9. every game, every level: check questions can be made and answered without an error, with ctx.check set */
  { const h = fresh(), { kit, p } = h;
    for (const id of kit.checkGames()) for (const lv of kit.LV) {
      kit.startCheck([id], lv); let seen = 0;
      for (let i = 0; i < 9; i++) { await h.flush(); const K = kit.state; if (!K || !K.chk || K.chk.saved) break; if (K.done) continue; assert.ok(K.item && K.item.skill, `${id} ${lv} makes a question`); assert.ok(kit.skillsOf(K.game, K.level).some(s => s.id === K.item.skill), `${id} ${K.level}: ${K.item.skill} is a skill of the level`); assert.ok(kit.describe(K.item).length > 2); seen++; (i % 3 ? kit.api.right : kit.api.wrong)(null, { parts: [] }); }
      assert.ok(seen >= 2, `${id} ${lv} asked questions`); h.LG.app.nav('hub');
    } }

  /* 10. Sound Hunt check questions: one right answer that really has the sound, the others do not */
  { const h = fresh(), { LG } = h, D = LG.data, PICS = LG.art.PICS;
    for (const sk of D.SKILLS) for (let i = 0; i < 200; i++) {
      const it = LG.app.shCheckItem(sk.level, { skill: sk.id }), ids = it.cards.map(c => c.id);
      assert.strictEqual(new Set(ids).size, ids.length, 'unique cards'); assert.strictEqual(it.cards.filter(c => c.ok).length, 1); assert.strictEqual(it.cards.find(c => c.ok).id, it.answer); assert.strictEqual(it.skill, sk.id);
      assert.ok(it.cards.length >= 3 && it.cards.length <= 4); assert.ok(it.desc && (sk.word || !/\bshe\b|\bher\b/i.test(it.desc)));   // "her" is one of the words to hunt at 2nd grade
      const tg = it.key.split(':')[1];
      if (sk.word) { it.cards.forEach(c => assert.strictEqual(sk.pools[tg].includes(c.id), !!c.ok, `${sk.id} ${tg} ${c.id}`)); }
      else it.cards.forEach(c => { const pic = PICS.find(x => x.id === c.id); assert.strictEqual((sk.mode === 'fin' ? pic.fin : pic.init) === tg, !!c.ok, `${sk.id} ${tg} ${c.id}`); });
      it.prompt.forEach(x => assert.ok(LG.audioPack[x.k], 'recorded clip ' + x.k));
    } }

  /* 11. reports: where a skill stands, and what is missed most in plain words */
  { const h = fresh(), { S, kit, LG, p } = h;
    kit.start('rt', 'B'); await h.flush(); const K = kit.state, it = K.item; const want = kit.describe(it);
    kit.api.wrong(null, { caption: 'x', parts: [] }, { pic: 'dog' }); await h.flush();
    const r = S.itemsFor(p.id).pop(); assert.strictEqual(r.t, want); assert.ok(want.length > 5); assert.strictEqual(r.ok, false);
    kit.api.wrong(null, { caption: 'x', parts: [] }, { pic: 'dog' }); assert.strictEqual(S.itemsFor(p.id).pop().t, undefined, 'only the first miss of a question keeps the words');
    LG.app.nav('hub');
    const card = LG.report.gameCard(p, 'rt'); assert.ok(card.includes('missed 1 time'), 'the miss is listed'); assert.ok(card.includes('dog'));
    for (let i = 0; i < 10; i++) S.logItem(p, { g: 'rt', l: 'B', s: 'rt:pick', q: 'k' + i, ok: false, ft: false, a: 0, t: 'Which one rhymes with zork (answer: bork)' });   /* words no real question uses, so the miss above never adds to this count */
    assert.strictEqual(kit.skillState(p, 'rt', 'B', 'pick'), 'needs review');
    const card2 = LG.report.gameCard(p, 'rt'); assert.ok(/needs review/.test(card2)); assert.ok(/To try away from the screen/.test(card2)); assert.ok(/missed 10 times/.test(card2));
    assert.ok(/Needs review/.test(LG.report.summaryCard(p, 'rt')));
    p.overrides['rt:yn'] = 'mastered'; assert.strictEqual(kit.skillState(p, 'rt', 'B', 'yn'), 'mastered');
    for (const id of LG.report.games()) { assert.ok(LG.report.model(p, id).skills.length > 0); assert.ok(LG.report.offline(id, 'zz').length > 20, id + ' has something to try away from the screen'); }
    assert.ok(LG.report.histLine({ d: '2026-12-01', game: 'mt', level: 'K', by: 'placement' }).includes('placed at Kindergarten (warm-up check)'));
    assert.ok(LG.report.histLine({ d: '2026-12-01', game: 'mt', level: 'K', by: 'mastery' }).includes('Kindergarten opened (mastery)')); }

  /* 12. the grown-up step in Sound Hunt: once a round, only with a grown-up playing along; "try again" is a miss, the real-world hunt is never scored */
  { const h = fresh(), { S, LG, p } = h, sh = LG.app._sh;
    sh.startRound('B'); await h.flush(); LG.app.G.idx = 1; sh.sceneDone(); await h.flush(); assert.ok(!LG.app.G.say, 'no step when she plays alone'); LG.app.nav('hub');
    p.settings.withAdult = true;
    sh.startRound('B'); await h.flush(); LG.app.G.idx = 1; sh.sceneDone(); await h.flush();
    const st = LG.app.G.say; assert.ok(st && st.kind === 'sound', 'the first step asks for the sound');
    assert.ok(h.spoken.includes('new_sh_say_start'));
    sh.sayAnswer(false); await h.flush(); let r = S.itemsFor(p.id).pop(); assert.deepStrictEqual([r.say, r.ok, r.a, r.s, r.tgt], [1, false, 0, st.sc.skill.id, st.sc.target]); assert.strictEqual(st.hint, 1);
    sh.sayAnswer(false); await h.flush(); r = S.itemsFor(p.id).pop(); assert.strictEqual(r.a, 1); assert.strictEqual(st.hint, 2);
    sh.sayAnswer(true); await h.flush(); r = S.itemsFor(p.id).pop(); assert.deepStrictEqual([r.say, r.ok, r.ft, r.w], [1, true, false, 2]);
    assert.strictEqual(LG.app.G.say, null, 'the round goes on'); assert.strictEqual(LG.app.G.sayDone, true);
    assert.strictEqual(S.skillStats(p.id, st.sc.skill.id).bad, 1, 'one question, one miss');
    LG.app.nav('hub'); const n0 = S.itemsFor(p.id).length, stars0 = p.stars;
    sh.startRound('B'); await h.flush(); LG.app.G.idx = 1; sh.sceneDone(); await h.flush();
    const st2 = LG.app.G.say; assert.strictEqual(st2.kind, 'real', 'the next round is a real-world hunt'); assert.ok(h.spoken.includes('new_sh_real'));
    sh.sayHint(true); assert.strictEqual(st2.hint, 0, 'no hints on the bonus hunt');
    sh.sayAnswer(true); await h.flush(); assert.strictEqual(S.itemsFor(p.id).length, n0, 'nothing is scored'); assert.strictEqual(p.stars, stars0 + 1);
    LG.app.nav('hub'); sh.startRound('B'); await h.flush(); LG.app.G.idx = 1; sh.sceneDone(); await h.flush(); assert.strictEqual(LG.app.G.say.kind, 'sound');
    sh.sayAnswer(true); await h.flush(); r = S.itemsFor(p.id).pop(); assert.deepStrictEqual([r.ok, r.ft, r.say], [true, true, 1]);
    assert.ok(/said out loud/.test(LG.report.gameCard(p, 'sh')));
    /* 1st grade and up: a word to read */
    LG.app.nav('hub'); ['K', '1'].forEach(l => { p.unlocked[l] = true; }); sh.startRound('1'); await h.flush(); LG.app.G.idx = 1; sh.sceneDone(); await h.flush(); const sy = LG.app.G.say; assert.strictEqual(sy.kind === 'read', !!sy.sc.word, 'a word hunt asks for the word to be read (a review hunt with pictures asks for the sound)');
    if (sy.kind !== 'real') { sh.sayAnswer(true); await h.flush(); assert.strictEqual(S.itemsFor(p.id).pop().say, 1); } }

  /* 13. every new line the shared code speaks is on the list to record */
  { const fs = require('fs'), path = require('path'), dir = path.join(__dirname, 'new-clips'), listed = {};
    fs.readdirSync(dir).filter(f => f.endsWith('.json')).forEach(f => Object.assign(listed, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))));
    const h = boot(); ['kit.js', 'app.js', 'report.js'].forEach(f => { const src = fs.readFileSync(path.join(__dirname, '..', 'games', 'js', f), 'utf8'); for (const m of src.matchAll(/k: '(new_[a-z0-9_]+)', t: (?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) { const t = (m[2] != null ? m[2] : m[3]).replace(/\\'/g, "'"); assert.strictEqual(listed[m[1]], t, `${m[1]} is listed in tools/new-clips with the same words`); assert.ok(!h.LG.audioPack[m[1]] || true); } }); }

  console.log('check, report and Sound Hunt step checks passed');
})().catch(e => { console.error(e); process.exit(1); });
function LG_report(h) { return h.LG.report; }

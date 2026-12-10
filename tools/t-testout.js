/* The Adventure Map's "I know this!" challenge (test-out, js/trail.js + the kit's test-out mode in js/kit.js).  Run: node tools/t-testout.js
   Checks: who sees the button (the next week only, not when partly done, once a day, not with the grown-up setting off); the 12 questions
   come from the week's own skills only (every trail, every week); no lightbulb, no hints, no pairs, one try per question, nothing in the
   answer history; 10 of 12 passes (five days done, the next stone opens, the history and the grown-up area say "tested out"); 9 of 12
   changes nothing; the end-of-challenge buttons; and in "Child reads the questions" mode the opening line is quiet and shown. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const h = require('./harness')(), { LG, S, kit } = h, T = LG.trail;
const same = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
const daysOf = (tr, n) => T.daysOf(T.TRAILS[tr].steps[n - 1]);
const click = act => T._click({ target: { closest: () => ({ dataset: { act } }) } });
let log = [];
LG.audio.say = (parts, o) => { const raw = [].concat(parts); log.push({ raw, said: LG.audio.filter(raw, o), o: o || {} }); return Promise.resolve(true); };
const keys = () => log.flatMap(r => r.raw.map(x => x && x.k));

/* play the running challenge: right(i) says whether question i is answered right */
async function playTest(right, tr, n, ts) {
  let i = 0, guard = 0, info = null;
  while (kit.state && guard++ < 80) {
    await h.flush(); const K = kit.state; if (!K) break; if (K.done) continue;
    assert.ok(K.tst, 'the round is a challenge'); assert.ok(ts.skills.includes(K.item.skill), `${tr} ${n}: question ${i + 1} is for the week's own skills (${K.item.skill})`);
    assert.ok(!/data-act="k-help"/.test(h.doc.getElementById('app').innerHTML), 'no lightbulb');
    K.hint = 0; kit.api.nextHint(true); assert.strictEqual(K.hint, 0, 'no hints'); assert.ok(!K.hinted);
    if (right(i)) kit.api.right(null, { caption: 'Yes', parts: [] }); else kit.api.wrong(null, { caption: 'no', parts: [] });
    assert.ok(K.done && K.lock, 'one try: the question is over after one answer'); assert.strictEqual(K.pair, null, 'no pairs');
    assert.ok(!kit.api.right(null, { caption: 'Yes', parts: [] }), 'a second answer is ignored');
    i++;
  }
  await h.flush(); info = LG.app.G && LG.app.G.trailInfo;
  assert.strictEqual(i, 12, 'twelve questions'); return info;
}

(async () => {
  /* 1. the week's own skills: every trail, every week, played in test-out mode by the kit (hands-on questions included) */
  const p0 = S.addProfile({ nick: 'A', avatar: 'cat', level: 'B' }); S.setCurrent(p0.id);
  let weeks = 0;
  for (const t of Object.values(T.TRAILS).filter(t => !t.soon)) {
    const seen = new Set();
    t.steps.forEach((st, i) => { const n = i + 1, ts = T.testSkills(t.id, n), before = new Set(seen), days = T.daysOf(st);
      days.flat().forEach(s => s[2].forEach(k => seen.add(s[0] + '|' + k)));
      assert.ok(ts && ts.skills.length, `${t.id} week ${n}: has skills of its own`);
      ts.skills.forEach(k => assert.ok(!before.has(ts.game + '|' + k), `${t.id} week ${n}: ${k} is not a review skill from an earlier week`));
      const d5 = days[4].flatMap(s => s[2].map(k => s[0] + '|' + k)).filter(x => !before.has(x));
      if (d5.length) ts.skills.forEach(k => assert.ok(d5.includes(ts.game + '|' + k), `${t.id} week ${n}: ${k} comes from day 5`));
      assert.ok((kit.skillsOf(kit.games[ts.game], ts.level) || []).some(x => x.id === ts.skills[0]), `${t.id} week ${n}: the game has the skill`);
    });
    for (let n = 1; n <= t.steps.length; n++) {
      const ts = T.testSkills(t.id, n);
      kit.start(ts.game, ts.level, { skills: ts.skills, total: 12, trail: { tr: t.id, n, d: 0, i: 0, test: true }, testout: { intro: { k: 'x', t: 'x' } } });
      const K = kit.state; assert.strictEqual(K.total, 12); assert.ok(K.skillPlan.every(k => ts.skills.includes(k)), `${t.id} ${n}: only own skills`);
      assert.strictEqual(new Set(K.skillPlan).size, Math.min(12, ts.skills.length), `${t.id} ${n}: every own skill takes part`);
      let guard = 0, c = 0; while (kit.state && guard++ < 80) { await h.flush(); const k = kit.state; if (!k) break; if (k.done) continue; assert.ok(ts.skills.includes(k.item.skill)); kit.api.right(null, { caption: 'Yes', parts: [] }); c++; }
      await h.flush(); assert.strictEqual(c, 12, `${t.id} ${n}: 12 questions`); weeks++;
    }
  }
  assert.ok(!S.db.items.some(i => i.p === p0.id), 'challenge answers are never in the answer history');

  /* 2. who sees the button */
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' }); S.setCurrent(p.id);
  const tr = 'mt', btn = n => T.lessonHTML(p, tr, n);
  assert.ok(T.canTestOut(p, tr, 1), 'the next week to do offers the challenge');
  assert.ok(/data-act="tr-test"/.test(btn(1)) && /I know this!/.test(btn(1)) && /Take the challenge/.test(btn(1)) && /aria-label="I know this! Take the challenge"/.test(btn(1)), 'the button: icon, label, words');
  assert.ok(/<svg[^>]*class="ui"/.test(btn(1).split('data-act="tr-test"')[1]), 'the button has an icon');
  assert.ok(!T.canTestOut(p, tr, 2) && !/data-act="tr-test"/.test(btn(2)), 'not on a later week');
  T.prog(p).days[tr][1] = [1, 0, 0, 0, 0]; assert.ok(T.canTestOut(p, tr, 1), 'a day played with 1 star is not done: still offered');
  T.prog(p).days[tr][1] = [2, 0, 0, 0, 0]; assert.ok(!T.canTestOut(p, tr, 1) && !/data-act="tr-test"/.test(btn(1)), 'not on a week that is partly done');
  T.prog(p).days[tr][1] = []; p.settings.testOut = false; assert.ok(!T.canTestOut(p, tr, 1) && !/data-act="tr-test"/.test(btn(1)), 'not with the setting off');
  assert.ok(!T.startTest(tr, 1), 'the setting off: the challenge does not start'); delete p.settings.testOut; assert.ok(T.canTestOut(p, tr, 1), 'on unless turned off');
  T.prog(p)[tr][1] = 2; assert.ok(!T.canTestOut(p, tr, 1), 'not on a passed week'); assert.ok(T.canTestOut(p, tr, 2), 'the next week is now the one'); delete T.prog(p)[tr][1];

  /* 3. a failed try (9 of 12): nothing changes, nothing is logged, the button is gone until tomorrow */
  const items0 = S.db.items.length, hist0 = S.db.history.length, before = JSON.stringify([T.prog(p)[tr], T.prog(p).days[tr]]);
  log = []; assert.ok(T.startTest(tr, 1), 'the challenge starts'); assert.ok(T.run && T.run.test);
  assert.ok(!T.canTestOut(p, tr, 1), 'once a day: the try is noted as it starts');
  let info = await playTest(i => i < 9, tr, 1, T.testSkills(tr, 1));
  assert.ok(info && info.test && !info.pass, 'a failed try'); assert.strictEqual(info.bubble, "Good try! Let's learn it together."); assert.strictEqual(info.parts[0].k, 'new_tr_to_fail');
  assert.strictEqual(JSON.stringify([T.prog(p)[tr], T.prog(p).days[tr]]), before, 'the week stays exactly as it was');
  assert.strictEqual(S.db.items.length, items0, 'no answers in the mastery history'); assert.strictEqual(S.db.history.length, hist0, 'no history entry');
  const rec = T.prog(p).tests[T.prog(p).tests.length - 1]; assert.ok(rec.tr === tr && rec.n === 1 && rec.got === 9 && rec.of === 12 && rec.pass === false && rec.miss.length === 3, 'the try is in its own record');
  assert.ok(keys().filter(k => /^new_kit_chk_[a-d]$/.test(k)).length >= 12, 'the same neutral word after every answer');
  assert.ok(!keys().some(k => k === 'fb_yes' || k === 'fb_try'), 'nothing says right or wrong');
  let btns = T.celebrateBtns(info); assert.ok(/data-act="tr-goon"/.test(btns) && /data-act="tr-map"/.test(btns) && !/tr-result/.test(btns), 'after a fail: next lesson and the map, no stars');
  assert.ok(!/data-act="tr-test"/.test(btn(1)), 'the button is hidden until tomorrow');
  click('tr-goon'); await Promise.resolve(); await Promise.resolve();
  assert.ok(T.run && !T.run.test && T.run.tr === tr && T.run.n === 1 && T.run.d === 0, 'after a fail "Next lesson" starts day 1 of the week'); kit.stop(); T._setRun(null);
  h.day(1); assert.ok(T.canTestOut(p, tr, 1), 'offered again the next day');

  /* 4. a pass at 10 of 12: five days done at 2 stars, the week passed, the next stone opens */
  log = []; assert.ok(T.startTest(tr, 1)); info = await playTest(i => i >= 2, tr, 1, T.testSkills(tr, 1));
  assert.ok(info.test && info.pass, 'a pass'); same(T.dayStars(p, tr, 1), [2, 2, 2, 2, 2], 'all five days done, 2 stars each'); assert.strictEqual(T.prog(p)[tr][1], 2, 'the week passed with 2 stars');
  assert.strictEqual(T.nextStep(p, tr), 2, 'the next stone opens'); assert.ok(info.opened); assert.strictEqual(info.bubble, 'You already know this! Week done!'); assert.strictEqual(info.parts[0].k, 'new_tr_to_pass');
  assert.strictEqual(S.db.items.length, items0, 'still nothing in the answer history');
  const hs = S.db.history.filter(x => x.p === p.id && x.by === 'testout'); assert.strictEqual(hs.length, 1); assert.ok(hs[0].trail === tr && hs[0].week === 1 && hs[0].got === 10 && hs[0].of === 12, 'history: { by: testout, ... }');
  assert.ok(/tested out/.test(LG.report.histLine(hs[0])), 'the history line says "tested out"');
  same(T.prog(p).tested[tr][1], { d: S.today(), got: 10, of: 12 }, 'kept in progress');
  btns = T.celebrateBtns(info); assert.ok(/tr-result/.test(btns) && /data-act="tr-goon"/.test(btns) && /data-act="tr-map"/.test(btns), 'after a pass: stars, next lesson and the map');
  click('tr-goon'); assert.ok(/<small>Week 2<\/small>/.test(h.doc.getElementById('overlay').innerHTML), 'after a pass "Next lesson" opens the next week\'s lesson card');
  assert.ok(/data-act="tr-test"/.test(h.doc.getElementById('overlay').innerHTML), 'and the next week offers its own challenge');

  /* 12 of 12: three stars each */
  T.startTest(tr, 2); info = await playTest(() => true, tr, 2, T.testSkills(tr, 2)); same(T.dayStars(p, tr, 2), [3, 3, 3, 3, 3]); assert.strictEqual(T.prog(p)[tr][2], 3); assert.strictEqual(T.nextStep(p, tr), 3);

  /* 5. the grown-up area: the setting and the weeks tested out */
  const card = T.parentCard(p);
  assert.ok(/data-trail-testout checked/.test(card) && /Allow 'I know this!' challenges on the map/.test(card), 'the setting, on by default');
  assert.ok(card.includes(`week 1 (${S.today()}, 10 of 12)`) && card.includes(`week 2 (${S.today()}, 12 of 12)`) && /Weeks tested out/.test(card), 'the report lists the weeks tested out with date and score');
  p.settings.testOut = false; assert.ok(!/data-trail-testout checked/.test(T.parentCard(p))); delete p.settings.testOut;

  /* 6. "Child reads the questions": the opening line is an instruction (quiet, shown); pass and fail lines are spoken */
  const caps = []; { const g = h.doc.getElementById('gcap'); let v = ''; Object.defineProperty(g, 'textContent', { get: () => v, set: x => { v = x; caps.push(x); } }); }
  p.settings.readSelf = true; log = []; T.startTest(tr, 3); await h.flush();
  const first = log.find(r => r.raw.some(x => x && x.k === 'new_tr_to_intro'));
  assert.ok(first, 'the opening line is said with the first question'); assert.ok(!first.said.some(x => x.k === 'new_tr_to_intro'), 'reading mode: the opening line is quiet');
  assert.ok(caps.some(c => c.includes(T.NEW.to_intro)), 'and it is shown in the bubble');
  assert.strictEqual(LG.audio.filter([{ k: 'new_tr_to_pass', t: T.NEW.to_pass }]).length, 1); assert.strictEqual(LG.audio.filter([{ k: 'new_tr_to_fail', t: T.NEW.to_fail }]).length, 1);
  kit.stop(); p.settings.readSelf = false;
  log = []; T._setRun(null); h.day(2); T.prog(p).tried = {}; T.startTest(tr, 3); await h.flush(); assert.ok(log.some(r => r.said.some(x => x.k === 'new_tr_to_intro')), 'with the setting off the opening line is spoken'); kit.stop();

  /* 7. the new lines are listed for recording */
  const tj = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'trail.json'), 'utf8'));
  ['to_intro', 'to_pass', 'to_fail'].forEach(k => assert.strictEqual(tj['new_tr_' + k], T.NEW[k], 'new-clips/trail.json lists new_tr_' + k + ' (run node tools/map-clips.js)'));

  console.log(`t-testout: ${weeks} weeks played as a challenge; eligibility, pass, fail, report and reading mode ok`);
})().catch(e => { console.error(e); process.exit(1); });

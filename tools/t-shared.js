const boot = require('./harness'); const assert = require('assert');
const h = boot(), { LG, S, kit } = h;
assert.strictEqual(S.profiles().length, 0, 'no seeded profile on a fresh device');
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });
const rec = (g, sk, o) => S.logItem(p, Object.assign({ g, l: 'B', s: g + ':' + sk, q: 'x' }, o));
// 1 first-try + 19 hinted must NOT master
h.day(0); rec('rt', 'a', { ok: true, ft: true, h: 0 }); for (let i = 0; i < 19; i++) rec('rt', 'a', { ok: true, ft: false, h: 2 });
h.day(1); rec('rt', 'a', { ok: true, ft: false, h: 2 });
assert.strictEqual(kit.skillMastered(p, 'rt', 'a'), false, 'hinted answers do not master');
// 19 first-try + one question with 4 wrong taps => 19/20 = 95% => mastered once on 2 days
h.day(0); for (let i = 0; i < 10; i++) rec('rt', 'b', { ok: true, ft: true, h: 0 });
assert.strictEqual(kit.skillMastered(p, 'rt', 'b'), false, 'needs 20 scored');
h.day(1); for (let i = 0; i < 9; i++) rec('rt', 'b', { ok: true, ft: true, h: 0 });
for (let a = 0; a < 4; a++) rec('rt', 'b', { ok: false, ft: false, a }); rec('rt', 'b', { ok: true, ft: false, w: 4, h: 3 });
const st = kit.skillStat(p.id, 'rt', 'b'); assert.strictEqual(st.scored, 20); assert.strictEqual(Math.round(st.acc * 100), 95);
assert.strictEqual(kit.skillMastered(p, 'rt', 'b'), true, 'one question with four wrong taps is one miss');
// same day only => not mastered (days, not page loads)
h.day(3); for (let i = 0; i < 25; i++) rec('rt', 'c', { ok: true, ft: true });
assert.strictEqual(kit.skillMastered(p, 'rt', 'c'), false, 'one day is not two sessions');
// Sound Hunt hold: master B, hold at B, checkUnlock must not reopen K
const SH = LG.data.SKILLS.filter(s => s.level === 'B');
[4, 5].forEach(d => { h.day(d); SH.forEach(sk => { for (let i = 0; i < 12; i++) S.logItem(p, { l: 'B', s: sk.id, ok: true, ft: true, h: 0 }); }); });
assert.strictEqual(S.levelComplete(p, 'B'), true);
p.shHold = true; assert.strictEqual(S.checkUnlock(p), null, 'held level stays'); assert.strictEqual(p.unlocked.K, false);
p.shHold = false; assert.strictEqual(S.checkUnlock(p), 'K', 'automatic reopens');
// every level of every kit game can be mastered (catches a level with no skills)
const p2 = S.addProfile({ nick: 'U', avatar: 'dog', level: 'B' });
for (const id of Object.keys(kit.games)) for (const lv of kit.LV) {
  if (!kit.hasLevel(id, lv)) continue; const ss = kit.skillsOf(kit.games[id], lv);
  assert.ok(ss && ss.length, `${id} ${lv} declares skills`);
  [10, 11].forEach(d => { h.day(d); ss.forEach(sk => { for (let i = 0; i < 12; i++) S.logItem(p2, { g: id, l: lv, s: id + ':' + sk.id, q: 'x', ok: true, ft: true }); }); });
  assert.strictEqual(kit.levelMastered(p2, id, lv), true, `${id} ${lv} masters`);
}
// backup round trip
const b = S.readBackup(S.exportJSON(p)); S.removeProfile(p.id); assert.strictEqual(S.profile(p.id), undefined);
const r = S.restoreBackup(b); assert.strictEqual(r.replaced, false); assert.ok(S.itemsFor(p.id).length > 50);
assert.throws(() => S.readBackup('{"x":1}'));
// quota: saving trims instead of failing silently
const q = boot({ quota: 60000 }), p3 = q.S.addProfile({ nick: 'Q' });
for (let i = 0; i < 1500; i++) q.S.logItem(p3, { g: 'rt', l: 'B', s: 'rt:a', q: 'k' + i, ok: true, ft: true });
assert.strictEqual(q.S.saveError, false); assert.ok(q.S.trimmed > 0); assert.ok(q.S.itemsFor(p3.id).length >= 200 && q.S.itemsFor(p3.id).length < 1500);   // trimmed back to the newest 200 each time the store fills
// a game cannot overwrite the scoring fields of a record (a wrong tap stays a miss)
{ const h2 = boot(), p4 = h2.S.addProfile({ nick: 'X' }); h2.kit.start('mt', 'B'); const K2 = h2.kit.api; K2.wrong(null, { caption: 'x', parts: [] }, { a: 7, ok: true, pic: 'z' }); const r2 = h2.S.itemsFor(p4.id).pop(); assert.strictEqual(r2.ok, false); assert.strictEqual(r2.a, 0); assert.strictEqual(r2.pic, 'z'); }
console.log('shared checks passed');

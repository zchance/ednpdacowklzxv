/* Upgrade check: a device that already has a player and answers saved by the previous version must open, show the grown-up
   card, and play every game at every level without an error.  Run: node tools/t-upgrade.js */
const assert = require('assert'), boot = require('./harness');
const old = { v: 1, current: 'p1', passcode: null, storiesGate: false, seeded: true, history: [{ p: 'p1', d: '2026-11-02', game: 'sh', level: 'K', by: 'mastery' }],
  profiles: [{ id: 'p1', nick: 'Sam', name: 'Sample', avatar: 'cat', created: '2026-10-01', unlocked: { B: true, K: true, '1': false, '2': false, '3': false }, startLevel: 'B', stickers: ['s1'], stars: 40,
    time: { '2026-11-02': 600 }, extra: {}, overrides: {}, settings: { slow: false, sfx: true, reduceMotion: false, dailyMin: 20, bigText: false }, kit: { wb: { lv: 0 }, rt: { lv: 1 } } }],
  items: [] };
const add = (g, l, s, ok, extra) => old.items.push(Object.assign({ p: 'p1', d: '2026-11-0' + (1 + old.items.length % 3), sess: 'x', g, l, s, q: 'k', ok, ft: ok, h: 0, hr: false }, extra));
for (let i = 0; i < 30; i++) { add('sh', 'B', 'B1', i % 5 > 0, { tgt: 'm', mode: 'init', pic: 'moon' }); add('wb', 'B', 'wb:first', i % 4 > 0); add('rt', 'B', 'rt-B', true); add('mt', 'B', 'mt:m5', i % 6 > 0); add('snk', 'B', 'snk:c5', true); add('sw', 'B', 'sw:match', true, { q: 'w:the' }); }
const h = boot({ store: { 'lg.v1': JSON.stringify(old) } }), { S, kit, LG } = h, p = S.current();
assert.ok(p && p.nick === 'Sam', 'the saved player is still there');
assert.strictEqual(p.settings.withAdult, false); assert.strictEqual(S.db.mastery.items, 20);
assert.ok(S.itemsFor(p.id).length >= 180, 'answers kept');
assert.ok(typeof kit.parentCard(p) === 'string' && kit.parentCard(p).length > 500, 'grown-up card renders');
S.skillStatus(p, 'B1'); S.checkUnlock(p);
(async () => {
  for (const id of Object.keys(kit.games)) for (const lv of kit.LV) {
    if (!kit.hasLevel(id, lv)) continue;
    kit.start(id, lv); await h.flush(); assert.ok(kit.state && kit.state.item, `${id} ${lv} starts for an upgraded player`);
    kit.checkUnlock(p, id); kit.levelMastered(p, id, lv);
  }
  assert.ok(!S.itemsFor(p.id).some(i => i.g === 'wb' && i.l === 'B' && i.s === 'wb:first'), 'old Beginner Word Builder answers were relabelled');
  console.log('upgrade checks passed');
})().catch(e => { console.error(e); process.exit(1); });

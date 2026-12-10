/* D47: the child never sees or picks a level. Every game starts where she is: the level a grown-up set, or the highest one she
   has earned. Run: node tools/t-nopick.js */
const boot = require('./harness'); const assert = require('assert');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const KIT = ['rt', 'wb', 'sw', 'ss', 'snk', 'nlr', 'mt', 'cd', 'spy'];

(async () => {
  /* 1. a player a grown-up started at Kindergarten: every game starts at Kindergarten, no picker */
  {
    const h = boot(), { LG, S, kit } = h; const ov = h.doc.getElementById('ov');
    const p = S.addProfile({ nick: 'K', avatar: 'cat', level: 'K' }); S.setCurrent(p.id); p.settings.dailyMin = 0;
    ok(p.startLevel === 'K', 'the grown-up picked Kindergarten');
    for (const id of KIT) {
      ov.innerHTML = ''; kit.open(id); await h.flush();
      ok(!/choose|data-act="k-level"/.test(ov.innerHTML), `${id}: no level picker`);
      ok(LG.app.screen === 'mini' && kit.state.id === id && kit.state.level === (kit.hasLevel(id, 'K') ? 'K' : 'B'), `${id}: starts at Kindergarten`);
    }
    ov.innerHTML = ''; LG.app.tileTap('sh'); await h.flush();
    ok(!/choose|data-act="level"/.test(ov.innerHTML) && LG.app.screen === 'game' && LG.app.G.level === 'K', 'Sound Hunt: starts at Kindergarten, no picker');
  }
  /* 2. a Beginner player starts at Beginner; a grown-up moving a game sets where she is; an earned level is where she is */
  {
    const h = boot(), { LG, S, kit } = h; const ov = h.doc.getElementById('ov');
    const p = S.addProfile({ nick: 'B', avatar: 'dog', level: 'B' }); S.setCurrent(p.id); p.settings.dailyMin = 0;
    kit.open('rt'); await h.flush(); ok(kit.state.level === 'B', 'a Beginner player starts at Beginner');
    Object.assign(kit.gp(p, 'rt'), { hold: true, lv: 1, K: true });
    ov.innerHTML = ''; kit.open('rt'); await h.flush(); ok(kit.state.level === 'K' && !/choose/.test(ov.innerHTML), 'a grown-up moves Rhyme Time to Kindergarten: it starts there, no picker');
    Object.assign(kit.gp(p, 'rt'), { hold: true, lv: 0, K: false });
    kit.open('rt'); await h.flush(); ok(kit.state.level === 'B', 'a grown-up moves it back to Beginner: it starts there');
    p.unlocked.K = true; ov.innerHTML = ''; LG.app.tileTap('sh'); await h.flush();
    ok(!/choose/.test(ov.innerHTML) && LG.app.G.level === 'K', 'Sound Hunt: an open (earned) Kindergarten is where she plays, no picker');
  }
  console.log(`t-nopick: ${checks} checks passed`);
})().catch(e => { console.error(e); process.exit(1); });

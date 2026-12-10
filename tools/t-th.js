/* Ollie's Treehouse (games/js/app.js rTh, D46): the original games and Stories on a screen of their own. The home screen keeps the
   Adventure Map, Ollie's Arcade, the Treehouse and My Stickers. A game started from the Treehouse returns to it: the home button, the
   end screen and the back gesture. Run: node tools/t-th.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const root = path.join(__dirname, '..', 'games');

(async () => {
  const h = boot(), { LG, S, kit } = h, D = LG.data;
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  const app = () => h.doc.getElementById('app').innerHTML;
  const click = (act, data) => LG.app._click({ target: { closest: () => ({ dataset: Object.assign({ act }, data || {}) }) }, preventDefault() {}, stopPropagation() {} });
  const ids = s => [...s.matchAll(/data-id="([^"]+)"/g)].map(m => m[1]);
  const TH = D.GAMES.filter(g => g.hub !== false && !g.top).map(g => g.id);

  /* 1. the home screen: four tiles, no original game and no Stories */
  LG.app.nav('hub'); const hub = app();
  ok(/data-act="tr-open"/.test(hub) && /data-act="th-open"/.test(hub) && /data-act="stickers"/.test(hub), 'home: the map, the treehouse and stickers');
  assert.deepStrictEqual(ids(hub), ['arcade'], 'home: the only game tile is Ollie\'s Arcade');
  ok(!/data-act="stories"/.test(hub), 'home: Stories moved into the treehouse');
  ok(hub.indexOf('tr-open') < hub.indexOf('data-id="arcade"') && hub.indexOf('data-id="arcade"') < hub.indexOf('th-open') && hub.indexOf('th-open') < hub.indexOf('data-act="stickers"'), 'home order: map, arcade, treehouse, stickers');
  ok(/class="tiles home4"/.test(hub), 'home: the four-tile layout');
  ok(LG.art.icon('th').includes('<svg'), 'the treehouse has its own icon');

  /* 2. the treehouse: the ten original games in their old order, then Stories; Ollie names it */
  ok(TH.length === 10 && TH[0] === 'sh' && TH[9] === 'spy', 'ten original games');
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  click('th-open'); ok(LG.app.screen === 'th', 'the tile opens the treehouse');
  const th = app(); assert.deepStrictEqual(ids(th).join(), TH.join(), 'every original game, in order'); ok(th.lastIndexOf('data-act="stories"') > th.indexOf('data-id="spy"'), 'Stories last');
  ok(/Ollie's Treehouse/.test(th) && /data-act="home-final"/.test(th), 'its name and a home button');
  ok(said.some(x => x.parts.some(q => q.k === 'new_th_title' && q.instr)), 'Ollie names the treehouse (an instruction)');
  ok('new_th_title' in LG.audioPack, 'the line is recorded');
  click('home-final'); ok(LG.app.screen === 'hub', 'its home button goes home');
  click('th-open'); LG.app._back(); ok(LG.app.screen === 'hub', 'back from the treehouse goes home');

  /* 3. a game started from the treehouse returns there: kit game and Sound Hunt home buttons, back gesture */
  click('th-open'); LG.app.tileTap('rt'); kit.start('rt', 'B'); await h.flush(); ok(LG.app.screen === 'mini', 'Rhyme Time is playing');
  click('home'); ok(LG.app.screen === 'th', 'its home button returns to the treehouse');
  LG.app.tileTap('rt'); kit.start('rt', 'B'); await h.flush(); LG.app._back(); ok(LG.app.screen === 'th', 'back returns to the treehouse');
  LG.app.tileTap('sh'); LG.app._sh.startRound('B'); await h.flush(); ok(LG.app.screen === 'game', 'Sound Hunt is playing');
  click('home'); ok(LG.app.screen === 'th', 'Sound Hunt\'s home button returns to the treehouse');
  /* a treehouse game started from elsewhere (a suggestion at the ticket limit goes through tileTap) also comes back to the treehouse */
  LG.app.nav('hub'); LG.app.tileTap('cd'); kit.start('cd', 'B'); await h.flush(); click('home'); ok(LG.app.screen === 'th', 'a suggested treehouse game returns to the treehouse');

  /* 4. everywhere else still goes home */
  LG.app.nav('trail'); ok(LG.app.screen === 'trail', 'the map opens'); kit.start('rt', 'B'); await h.flush(); click('home'); ok(LG.app.screen === 'hub', 'a game played from the map goes home');
  LG.app.tileTap('arcade'); ok(LG.app.screen === 'arcade', 'the arcade opens'); click('home-final'); ok(LG.app.screen === 'hub', 'the arcade goes home');
  click('stickers'); click('home-final'); ok(LG.app.screen === 'hub', 'stickers go home');

  /* 5. shipped: the stylesheet is linked and cached offline */
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  ok(/href="css\/th\.css"/.test(html) && /'css\/th\.css'/.test(sw), 'css/th.css is linked and in the offline shell');
  ok(fs.existsSync(path.join(root, 'audio', 'new_th_title.mp3')), 'the clip is installed');

  console.log(`t-th: ${checks} checks passed`);
})().catch(e => { console.error(e); process.exit(1); });

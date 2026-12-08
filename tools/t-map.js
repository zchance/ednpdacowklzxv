/* Ollie's Adventure Map: the trails that stand on their own (js/aq.js, js/map/*.js).  Run: node tools/t-map.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map');
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const keysOk = (parts, where) => (parts || []).forEach(x => assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'));
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const T = LG.trail.TRAILS;

/* 1. the map: seven places, each on the map picture; the ones not built yet say so */
assert.deepStrictEqual(Object.keys(T), ['ls', 'mt', 'words', 'world', 'feel', 'art', 'safe']);
Object.values(T).forEach(t => { assert.ok(t.pos && t.pos.length === 2 && t.col && t.icon, t.id + ': a place on the map'); assert.ok(have(t.icon), t.id + ': icon picture ' + t.icon); assert.strictEqual(!!t.soon, t.steps.length === 0); });
assert.ok(have('map_home'), 'the map picture');

/* 2. every trail of its own: steps, pictures, stops; its game is never another game's */
const OWN = { feel: 'amf' };
for (const [tid, gid] of Object.entries(OWN)) {
  const t = T[tid], G = kit.games[gid], lv = 'K', NEW = G.newLines, spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', tid + '.json'), 'utf8'));
  const clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', tid + '.json'), 'utf8'));
  assert.ok(!t.soon && !t.math); assert.strictEqual(t.lands.length * t.per, t.steps.length, tid + ': lands times steps');
  const used = new Set();
  t.steps.forEach(([title, text, pic, stops], i) => {
    const where = `${tid} step ${i + 1}`;
    assert.ok(title && text && typeof pic === 'string' && have(pic), where + ': title, text and a painted picture');
    const n = stops.reduce((s, x) => s + x[3], 0); assert.ok(n >= 6 && n <= 12, where + ': 6 to 12 questions (' + n + ')');
    stops.forEach(([g, l, ss, q, kind]) => { assert.strictEqual(g, gid, where + ': only its own questions'); assert.strictEqual(l, lv); ss.forEach(s => { assert.ok(G.skills[lv].some(x => x.id === s), where + ': skill ' + s); used.add(s); }); assert.ok(t.kinds[kind] && have(t.kinds[kind][2]), where + ': kind ' + kind); });
    assert.strictEqual(clips[`new_tr_${tid}_${i + 1}`], `${title}! ${text}`, where + ': intro listed for recording');
  });
  G.skills[lv].forEach(s => assert.ok(used.has(s.id), `${tid}: skill ${s.id} is used by a step`));
  Object.keys(NEW).forEach(k => assert.strictEqual(clips[`new_am_${tid}_${k}`], NEW[k], `${tid}.json lists new_am_${tid}_${k}`));
  assert.strictEqual(Object.keys(clips).length, Object.keys(NEW).length + t.steps.length, tid + '.json has nothing extra');

  /* 3. thousands of questions: one right answer, every picture exists, every line is listed, the right answer is really right */
  const said = new Set();
  for (const sk of G.skills[lv]) for (const easy of [false, true]) for (let i = 0; i < 600; i++) {
    const it = G.make(lv, ctx(sk.id, { easy })), where = `${gid} ${sk.id} ${it.key}`;
    assert.strictEqual(it.skill, sk.id); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it));
    assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 answers');
    const ok = it.cards.find(c => c.ok), board = it.board ? it.board(it) : '';
    imgs(board + it.cards.map(c => c.html).join('')).forEach(id => { assert.ok(have(id), where + ': picture ' + id); assert.ok(id in spec, where + ': ' + id + ' is in the picture list'); });
    const all = [it.prompt, it.hint2, it.hint3, it.right(ok).parts].concat(it.cards.filter(c => !c.ok).map(c => it.wrong(c).parts), it.cards.map(c => c.hear || []));
    all.forEach(p => { keysOk(p, where); p.forEach(x => { said.add(x.k); if (x.k.startsWith('new_am_')) assert.strictEqual(clips[x.k], x.t, where + ': ' + x.k + ' is listed'); else assert.ok(LG.audioPack[x.k], where + ': ' + x.k + ' is a recorded line'); }); });
    assert.ok(it.caption && it.hint2Caption && it.hint3Caption, where + ': captions');
    if (tid === 'feel') {
      const k = it.key.split(':');
      if (['hs', 'as', 'st'].includes(sk.id)) { assert.ok(ok.id.startsWith(`p_${k[1]}_`), where + ': the right face'); it.cards.filter(c => !c.ok).forEach(c => assert.ok(!c.id.startsWith(`p_${k[1]}_`), where + ': no second face with that feeling')); assert.ok(it.cards.every(c => !c.hear), where + ': faces do not say their feeling'); }
      if (sk.id === 'story') assert.ok(NEW[k[1]].endsWith(`feels ${ok.id}.`), where + ': the story names the feeling');
      if (sk.id === 'body') { const f = ok.label; assert.ok({ b_tears: 'sad', b_fists: 'angry', b_shake: 'scared', b_yawn: 'tired', b_smile: 'happy', b_jump: 'surprised' }[k[1]] === f, where + ': body clue'); it.cards.filter(c => !c.ok).forEach(c => assert.notStrictEqual(c.label, f)); }
      if (sk.id === 'kind') assert.strictEqual(ok.id, /^u_/.test(k[1]) ? 'unkind' : 'kind', where);
      if (sk.id === 'calm') { assert.ok(ok.id.startsWith('c_')); assert.ok(it.cards.filter(c => !c.ok).every(c => c.id.startsWith('n_'))); }
      if (sk.id === 'comfort') { assert.ok(ok.id.startsWith('k_')); assert.ok(it.cards.filter(c => !c.ok).every(c => c.id.startsWith('u_'))); }
      if (sk.id === 'help') { assert.ok(ok.id.startsWith('h_')); assert.ok(it.cards.filter(c => !c.ok).every(c => c.id.startsWith('x_'))); }
      if (sk.id === 'share') assert.ok(it.cards.filter(c => !c.ok).every(c => c.id.startsWith('u_')));
      if (sk.id === 'sorry') assert.strictEqual(ok.id, 'p_sorry');
    }
  }
  Object.keys(NEW).forEach(k => assert.ok(said.has(`new_am_${tid}_${k}`) || k === 'how', `${tid}: line ${k} is used`));
  Object.keys(spec).filter(k => !k.startsWith('_')).forEach(k => assert.ok(have(k), `${tid}: ${k} was built into games/img/map`));
}
/* 4. the map's own games are not on the hub and not in a warm-up check; the service worker keeps the pictures */
Object.values(OWN).forEach(g => { const d = LG.data.GAMES.find(x => x.id === g); assert.ok(d && d.hub === false && d.map); assert.ok(!kit.checkGames().includes(g)); });
const sw = fs.readFileSync(path.join(root, 'games', 'sw.js'), 'utf8'); ['js/aq.js', 'js/map/feel.js', 'css/aq.css'].forEach(f => assert.ok(sw.includes(`'${f}'`), 'sw.js caches ' + f)); assert.ok(/img\\\/map/.test(sw));
console.log('t-map: ok');

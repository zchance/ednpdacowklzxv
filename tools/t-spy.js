/* Shape Spy: every level and skill makes sound questions, every spoken key exists, and the December 2026 fixes stay fixed.
   Run: node tools/t-spy.js */
const assert = require('assert'), fs = require('fs'), path = require('path');
const h = require('./harness')(); const { LG, S, kit } = h;
const G = kit.games.spy, PACK = LG.audioPack, NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'spy.json'), 'utf8'));
const SRC = fs.readFileSync(path.join(__dirname, '..', 'games', 'js', 'games', 'spy.js'), 'utf8');
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });

/* a page that answers every lookup with a harmless element, so hint and feedback code can run */
const cls = () => { const s = new Set(); return { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), contains: x => s.has(x) }; };
const mkEl = () => { const lab = { textContent: '' }; return { classList: cls(), style: { setProperty(k, v) { this[k] = v; } }, lab, querySelector: () => lab, innerHTML: '', hidden: true, offsetWidth: 0 }; };
const page = kit.register.constructor('return this')();
page.document.querySelector = () => mkEl(); page.document.querySelectorAll = () => [];

const used = new Set();
function part(x, where) {
  assert.ok(x && typeof x.k === 'string' && typeof x.t === 'string' && x.t, `${where}: a spoken part needs k and t (${JSON.stringify(x)})`);
  assert.ok(x.k in PACK || x.k in NEW, `${where}: key ${x.k} is neither recorded nor in new-clips/spy.json`);
  if (x.k in NEW) assert.strictEqual(x.t, NEW[x.k], `${where}: words for ${x.k} differ from new-clips/spy.json`);
  assert.ok(!/^ph_/.test(x.k), 'no bare speech sounds');
  assert.notStrictEqual(x.k, 'spy_fact_rectangle', `${where}: the old rectangle clip must not play`);
  assert.ok(!/two long sides/.test(x.t), `${where}: old rectangle wording`);
  assert.ok(!/\b(wrong|fail|bad)\b/i.test(x.t), `${where}: scolding word in "${x.t}"`);
  used.add(x.k);
}
const parts = (a, where) => { assert.ok(Array.isArray(a), where + ': parts must be a list'); a.forEach(x => part(x, where)); };
const fb = (f, where) => { assert.ok(f && typeof f.caption === 'string', where + ': feedback needs a caption'); parts(f.parts, where); assert.ok(!/undefined|NaN/.test(f.caption), where + ': ' + f.caption); };

function fakeApi() {
  const els = {}, log = { said: [], right: null, wrongs: [], caps: [] };
  const api = { K: { hint: 3, lock: false, done: false }, el: id => (els[id] = els[id] || mkEl()), say: a => { parts(a, 'say'); log.said.push(a); return Promise.resolve(true); },
    sfx() {}, burst() {}, armIdle() {}, setCap: t => log.caps.push(t), right: (e, f) => { fb(f, 'right'); log.right = f; }, wrong: (e, f) => { fb(f, 'wrong'); log.wrongs.push(f); }, shuffle, pick, rnd };
  return { api, log, els };
}
const keys = a => Array.from(a, x => x.k);   // a plain list of this realm, so deepStrictEqual can compare it
const polys = html => [...html.matchAll(/<polygon data-s="(\w+)" data-v="(\w+)" points="([^"]+)"[^>]*?(?:transform="rotate\((-?[\d.]+) 50 50\)")?\/>/g)].map(m => { const n = m[3].split(' ').map(Number), P = []; for (let i = 0; i < n.length; i += 2) P.push([n[i], n[i + 1]]); return { s: m[1], v: m[2], P, rot: +(m[4] || 0) }; });
const seenVar = {}, FLAT = ['circle', 'square', 'triangle', 'rectangle', 'hexagon'];
function checkShapes(html, where) {
  polys(html).forEach(x => {
    (seenVar[x.s] = seenVar[x.s] || new Set()).add(x.v);
    if (x.s === 'rectangle') { const w = Math.hypot(x.P[1][0] - x.P[0][0], x.P[1][1] - x.P[0][1]), ht = Math.hypot(x.P[2][0] - x.P[1][0], x.P[2][1] - x.P[1][1]); assert.ok(Math.max(w, ht) / Math.min(w, ht) >= 1.3, where + ': a rectangle example must not be (nearly) a square'); }
  });
}
const periodic = (row, L) => row.every((x, i) => i < L || x === row[i - L]);
const letters = (row, unit) => { const m = {}; return row.every((x, i) => { const ch = unit[i % unit.length]; if (!(ch in m)) { if (Object.values(m).includes(x)) return false; m[ch] = x; } return m[ch] === x; }); };

const count = {};
function checkItem(lv, sk, it, ctx) {
  const w = `${lv}/${sk}/${it.key}`;
  count[it.type] = (count[it.type] || 0) + 1;
  assert.strictEqual(it.skill, sk, w + ': skill'); assert.ok(G.skills[lv].some(s => s.id === sk), w + ': skill declared for the level');
  assert.ok(!it.say, w + ': Shape Spy makes no say items');
  assert.strictEqual(G.check(it, lv), undefined, w + ': check()');
  assert.ok(typeof it.key === 'string' && it.key && typeof it.target === 'string' && typeof it.caption === 'string' && it.caption, w + ': key, target, caption');
  const ids = it.cards.map(c => String(c.id)); assert.strictEqual(new Set(ids).size, ids.length, w + ': card ids are unique');
  const board = it.board ? it.board(it, {}) : kit.api.cards(it); assert.ok(typeof board === 'string' && board.length > 20 && !/undefined|NaN/.test(board), w + ': board html');
  assert.ok(!/undefined|NaN/.test(it.target + it.caption), w + ': target/caption text');
  checkShapes(board + it.target, w);
  parts(it.prompt, w + ' prompt'); if (it.promptShort) parts(it.promptShort, w + ' promptShort');
  ['hint1', 'hint2', 'hint2Replace', 'hint3', 'hint3Replace'].forEach(f => { if (it[f]) parts(it[f], w + ' ' + f); });
  it.cards.forEach(c => { if (c.hear) parts(c.hear, w + ' hear'); });
  const okc = it.cards.filter(c => c.ok), plain = !it.tap && !it.act;
  if (plain) {
    assert.strictEqual(okc.length, 1, w + ': exactly one right card'); assert.strictEqual(String(it.answer), String(okc[0].id), w + ': answer points at the right card');
    assert.ok(it.cards.length >= 2, w + ': at least two choices');
    it.cards.forEach(c => { if (!c.ok) fb(it.wrong(c), w + ' wrong'); });
    [1, 2, 3].forEach(k => { if (it.onHint) it.onHint(k, fakeApi().api); });
    fb(it.right(okc[0]), w + ' right');
    /* step 2 is a clue: it never consists of just the answer's name, and with three or more choices one wrong one goes away */
    if (it.hint2 && it.hint2.length === 1 && it.hint3 && it.hint3.length === 1) assert.notStrictEqual(it.hint2[0].k, it.hint3[0].k, w + ': step 2 must not be step 3');
    if (it.cards.length >= 3 && it.type !== 'patodd') assert.strictEqual(it.hint2Drop, true, w + ': one wrong choice goes away at step 2');
  }
  /* speakers: where the name is asked for, no card says its name */
  if (keys(it.prompt).includes('spy_find')) assert.ok(!it.hearHint && it.cards.every(c => !c.hear || c.hearHint), w + ': a name speaker would give the answer away');
  /* a square is a rectangle */
  if (/^(pick|same):rectangle$/.test(it.key)) assert.ok(!ids.includes('square'), w + ': square offered as a wrong rectangle');
  if (it.key === 'scene:rectangle') assert.ok(it.objs.every(o => o.s !== 'square'), w + ': square in a find-the-rectangles scene');
  if ((lv === 'B' || lv === 'K') && it.hint2Caption) assert.ok(typeof it.hint2Caption === 'string', w);

  if (it.type === 'scene') {
    assert.strictEqual(okc.length, it.need, w + ': scene count'); assert.ok(it.need >= 2 && it.cards.length - it.need >= 2, w + ': things to find and things to leave');
    assert.ok(it.objs.find(o => o.id === it.answer).ok, w + ': answer is one to find');
    const { api, log } = fakeApi(), yes = it.objs.filter(o => o.ok), no = it.objs.filter(o => !o.ok);
    it.tap(no[0].id, api); assert.strictEqual(log.wrongs.length, 1, w + ': wrong tap'); assert.ok(keys(log.wrongs[0].parts).includes('spy_' + no[0].s), w + ': a wrong tap names the shape');
    it.tap(yes[0].id, api);
    assert.strictEqual(log.said.length, 1, w + ': a right tap speaks'); assert.strictEqual(log.said[0][0].k, 'spy_' + yes[0].s, w + ': a right tap says the shape name (SPY-009)');
    assert.ok(!keys(log.said[0]).some(k => /^num_/.test(k)), w + ': a right tap does not say a number');
    it.tap(yes[0].id, api); assert.strictEqual(it.found.length, 1, w + ': a found shape is not counted twice');
    yes.slice(1).forEach(o => it.tap(o.id, api)); assert.ok(log.right, w + ': finding them all ends the question');
    if (it.key === 'sort:all:corners') assert.ok(yes.every(o => o.s !== 'circle') && no.every(o => o.s === 'circle'), w + ': corners scene');
  }
  if (it.type === 'count') {
    assert.strictEqual(okc.length, 1, w + ': one right number'); assert.strictEqual(okc[0].id, 'n' + it.n, w);
    const { api, log, els } = fakeApi(), P = it.cards.filter(c => c.id[0] === 'p'); assert.strictEqual(P.length, it.n, w + ': one mark per side or corner');
    assert.strictEqual(it.prompt[0].k, 'spy_' + it.what + '_q', w);
    P.forEach(c => it.tap(c.id, api)); it.tap(P[0].id, api);
    assert.strictEqual(it.phase, 2, w + ': counting done');
    const spoken = log.said.map(keys).flat(), lastMark = log.said[it.n - 1];
    assert.deepStrictEqual(keys(lastMark), ['spy_hm_' + it.what], w + ': after the last mark only "How many?" is said');
    assert.ok(!spoken.includes('num_' + it.n), w + ': the total is not said before she answers');
    assert.strictEqual(els[P[it.n - 1].id].lab.textContent, '', w + ': the last mark shows no number');
    assert.strictEqual(String(els[P[it.n - 2].id].lab.textContent), String(it.n - 1), w + ': earlier marks are numbered');
    assert.ok(log.caps.every(t => !/\d/.test(t)), w + ': no number in the caption');
    assert.strictEqual(it.prompt[0].k, 'spy_hm_' + it.what, w + ': the repeated question is now "How many?"');
    parts(it.hint2, w + ' hint2'); assert.ok(!keys(it.hint2).some(k => /^num_/.test(k)), w + ': step 2 does not say the number');
    it.onHint(2, api); const nums = it.cards.filter(c => c.id[0] === 'n');
    assert.strictEqual(nums.filter(c => els[c.id] && els[c.id].classList.contains('gone')).length, 1, w + ': step 2 takes one wrong number away'); assert.ok(!api.el('n' + it.n).classList.contains('gone'), w);
    parts(it.hint3, w + ' hint3'); assert.deepStrictEqual(keys(it.hint3), ['num_' + it.n], w);
    const bad = nums.find(c => !c.ok && !api.el(c.id).classList.contains('gone')); it.tap(bad.id, api);
    assert.strictEqual(log.wrongs.length, 1, w); assert.ok(!keys(log.wrongs[0].parts).includes('num_' + it.n), w + ': feedback on a wrong number does not say the answer');
    it.tap('n' + it.n, api); assert.ok(log.right, w + ': right number');
  }
  if (it.type === 'real') {
    const st = it.cards.map(c => (c.html.match(/style="(fill:[^"]+)"/) || [])[1]); assert.ok(st[0] && /^fill:none;/.test(st[0]) && st.every(x => x === st[0]), w + ': the three outlines are drawn the same way');
    const tf = it.cards.map(c => (c.html.match(/<g transform="([^"]+)"/) || [])[1]); assert.ok(tf.every(x => x === tf[0]), w + ': same turn');
    assert.strictEqual(new Set(it.cards.map(c => (c.html.match(/ d="([^"]+)"/) || [])[1])).size, 3, w + ': three different outlines');
    assert.ok(/Z"/.test(it.cards.find(c => c.ok).html) && !/Z"/.test(it.cards.find(c => c.id === 'gap').html), w + ': real is closed, gap is open');
  }
  if (it.type === 'flat') { assert.ok(!it.target.includes('M18 40h46v46H18z'), w + ': the question icon is not a cube'); assert.strictEqual(FLAT.filter(s => ids.includes(s)).length, 2, w); }
  if (it.type === 'attrs') {
    const s = it.key.split(':')[1], ex = it.target.split('spy-ex"').slice(1);
    assert.strictEqual(ex.length, 3, w);
    if (s === 'circle') assert.ok(!ids.includes('turn'), w + ': circles never ask about turning');
    else { /* turns are compared after allowing for the shape's own symmetry (the triangle drawn here is nearly equilateral, so 120) */
      const sym = { triangle: 120, square: 90, rectangle: 180, hexagon: 60 }[s], t = ex.map(x => { const m = x.match(/rotate\((-?[\d.]+) 50 50\)/); return (((m ? +m[1] : 0) % sym) + sym) % sym; });
      const gap = (a, b) => Math.min(Math.abs(a - b), sym - Math.abs(a - b));
      assert.ok(gap(t[0], t[1]) >= 20 && gap(t[0], t[2]) >= 20 && gap(t[1], t[2]) >= 20, w + ': the three examples look turned three different ways (' + t + ')'); }
    const fills = ex.map(x => (x.match(/fill="(#\w+)"/) || [])[1]);
    assert.strictEqual(new Set(fills).size, 3, w + ': three colours');
    [['#3fc46a', '#2ec4b6'], ['#ffb020', '#ff9f43'], ['#ff5a5f', '#ff8fc7']].forEach(p => assert.ok(!(fills.includes(p[0]) && fills.includes(p[1])), w + ': no two look-alike colours (' + fills + ')'));
  }
  if (it.type === 'pattern') {
    const full = it.seq.concat([it.answer]), L = it.unit.length;
    assert.ok(periodic(full, L) && letters(full, it.unit), w + ': the answer continues the pattern ' + full.join(','));
    assert.ok(it.seq.length >= 2 * L - 1 && it.seq.length <= 8, w + ': the pattern is shown (all but) twice, in a row of at most nine places');
    assert.strictEqual(it.hint2.length, it.seq.length, w + ': step 2 says the row and stops at the empty place');
    assert.ok(!(ids.includes('square') && ids.includes('rectangle')), w); assert.ok(!(ids.includes('red') && ids.includes('green')), w);
    assert.ok(lv === 'B' ? ['AB', 'AAB', 'ABB'].includes(it.unit) : ['ABC', 'AABB'].includes(it.unit), w + ': unit ' + it.unit);
    if (ctx.easy) assert.ok(it.unit === (lv === 'B' ? 'AB' : 'ABC') && it.attr === 'both', w + ': easier pattern');
  }
  if (it.type === 'patodd') {
    const L = it.unit.length, fixed = it.row.slice(); fixed[it.bad] = it.fix;
    assert.ok(!periodic(it.row, L) && periodic(fixed, L) && letters(fixed, it.unit), w + ': one shape breaks the pattern');
    assert.ok(it.bad >= L, w + ': the first run is whole');
    const all = [...new Set(it.row.concat([it.fix]))];
    it.row.forEach((_, i) => { if (i !== it.bad) all.forEach(e => { const r = it.row.slice(); r[i] = e; assert.ok(!periodic(r, L), w + ': only one place can be the odd one'); }); });
    assert.strictEqual(it.hint2.length, it.row.length, w);
  }
  if (it.type === 'sort') {
    const odd = okc[0], rest = it.cards.filter(c => !c.ok); assert.strictEqual(it.cards.length, 4, w);
    if (it.kind === 'corners') assert.ok(odd.s === 'circle' && rest.every(c => c.s !== 'circle') && new Set(rest.map(c => c.s)).size === 3, w + ': three with corners and a circle');
    else { assert.ok(rest.every(c => c.s === rest[0].s) && odd.s !== rest[0].s, w + ': three alike'); assert.ok(!([odd.s, rest[0].s].includes('square') && [odd.s, rest[0].s].includes('rectangle')), w + ': square against rectangle'); }
    assert.ok(it.cards.every(c => !c.hear), w + ': hearing four names would sort them for her');
  }
  if (it.type === 'size') {
    const ms = it.cards.map(c => c.m).sort((a, b) => a - b), q = it.key.split(':')[1], want = /bigger|longer|taller|biggest/.test(q) ? ms[ms.length - 1] : q === 'middle' ? ms[1] : ms[0];
    assert.strictEqual(okc[0].m, want, w + ': the right picture'); ms.forEach((m, i) => { if (i) assert.ok(m / ms[i - 1] >= 1.3, w + ': sizes clearly differ'); });
    assert.strictEqual(it.cards.length, /biggest|smallest|middle/.test(q) ? 3 : 2, w);
    assert.strictEqual(it.hint2[0].k, 'new_spy_lineup', w + ': step 2 lines them up'); assert.ok(it.cards.every(c => /class="spy-szg"/.test(c.html) && /spy-base/.test(c.html)), w);
    assert.strictEqual(/spy-lined/.test(it.cls), !!ctx.easy, w + ': an easier one starts lined up');
  }
  if (it.type === 'where') {
    const B = it.boxes, yes = it.objs.filter(o => o.ok); assert.strictEqual(yes.length, 1, w); assert.ok(it.objs.length >= 3 && it.objs.length <= 4, w + ': three or four shapes');
    assert.strictEqual(new Set(it.objs.map(o => o.s)).size, it.objs.length, w + ': different shapes'); assert.strictEqual(B.length, it.word === 'between' ? 2 : 1, w);
    const rel = o => { const r = o.sz * 0.36, hit = B.filter(b => o.x + r > b[0] && o.x - r < b[0] + b[2]);
      if (B.some(b => o.x - r > b[0] && o.x + r < b[0] + b[2] && o.y - r > b[1] && o.y + r < b[1] + b[2])) return 'inside';
      if (hit.length && o.y + r < hit[0][1]) return 'above'; if (hit.length && o.y - r > hit[0][1] + hit[0][2]) return 'below';
      if (B.length === 2 && o.x - r > B[0][0] + B[0][2] && o.x + r < B[1][0]) return 'between';
      return !hit.length && o.y > B[0][1] && o.y < B[0][1] + B[0][2] ? 'nextto' : '?'; };
    it.objs.forEach(o => assert.strictEqual(rel(o), o.rel, w + ': the picture shows "' + o.rel + '"'));
    assert.strictEqual(yes[0].rel, it.word, w); assert.strictEqual(it.objs.filter(o => o.rel === it.word).length, 1, w + ': only one shape fits the word');
    it.objs.forEach((a, i) => it.objs.forEach((b, j) => { if (i < j) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > (a.sz + b.sz) * 0.5, w + ': shapes do not overlap'); }));
    assert.strictEqual(it.hint2[0].k, 'new_spy_def_' + it.word, w);
  }
}

const tgt = k => k.split(':')[1], SHAPEY = /^(pick|same|scene|real|count|3d|flat):/;
let total = 0;
for (const lv of kit.LV) {
  const ss = G.skills[lv]; assert.ok(ss && ss.length, lv + ' declares skills');
  for (const sk of ss.map(s => s.id)) for (const easy of [false, true]) for (const adult of [false, true]) {
    const recent = []; let prev = null, same = 0;
    for (let i = 0; i < 160; i++) {
      const ctx = { idx: i % 7, recent, p, shuffle, pick, rnd, round: { id: 'spy', level: lv, idx: i % 7, total: 7, recent }, history: [], skill: sk, easy, adult };
      const it = G.make(lv, ctx); checkItem(lv, sk, it, ctx); total++;
      /* never the same question, or the same shape to find, twice running */
      if (prev && (lv === 'B' || lv === 'K')) {
        assert.notStrictEqual(it.key, prev, `${lv}/${sk}: the same question twice running (${it.key})`);
        if (SHAPEY.test(it.key) && SHAPEY.test(prev)) assert.notStrictEqual(tgt(it.key), tgt(prev), `${lv}/${sk}: the same target twice running (${prev} then ${it.key})`);
      }
      if (prev === it.key) same++;
      prev = it.key; recent.push(it.key); if (recent.length > 6) recent.shift();
    }
    if (lv !== 'B' && lv !== 'K') assert.ok(same < 40, `${lv}/${sk}: too many repeats (${same})`);
  }
  /* mixed rounds, as the kit plans them (a review question from another skill): still no target twice running at B and K */
  if (lv === 'B' || lv === 'K') for (let r = 0; r < 300; r++) {
    const recent = []; let prev = null;
    for (let i = 0; i < 7; i++) {
      const sk = pick(ss).id, ctx = { idx: i, recent, p, shuffle, pick, rnd, round: {}, history: [], skill: sk, easy: false, adult: false }, it = G.make(lv, ctx);
      if (prev) { assert.notStrictEqual(it.key, prev, `${lv} mixed: same question twice running`); if (SHAPEY.test(it.key) && SHAPEY.test(prev)) assert.notStrictEqual(tgt(it.key), tgt(prev), `${lv} mixed: ${prev} then ${it.key}`); }
      prev = it.key; recent.push(it.key); if (recent.length > 6) recent.shift(); total++;
    }
  }
}
/* with no skill asked for (or an unknown one) a question of the level still comes back */
kit.LV.forEach(lv => { for (let i = 0; i < 50; i++) { const it = G.make(lv, { idx: 0, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: i % 2 ? 'nope' : null, easy: false, adult: false }); assert.ok(G.skills[lv].some(s => s.id === it.skill)); } });

/* every item type was really made */
['pick', 'same', 'scene', 'pattern', 'sort', 'size', 'real', '3d', 'flat', 'count', 'patodd', 'where', 'attrs', 'compose', 'color', 'cut', 'shows', 'sa', 'fev', 'tile', 'quad', 'area', 'per', 'uf'].forEach(t => assert.ok(count[t] > 20, 'item type made: ' + t + ' (' + (count[t] || 0) + ')'));
/* proportions vary (SPY-004) */
['iso', 'skinny', 'wide', 'right'].forEach(v => assert.ok(seenVar.triangle.has(v), 'triangle drawn ' + v)); ['wide', 'long', 'near'].forEach(v => assert.ok(seenVar.rectangle.has(v), 'rectangle drawn ' + v));
/* the rectangle fact */
assert.strictEqual(G.newLines.fact_rectangle, 'A rectangle has four sides and four square corners.');
assert.ok(!/two long sides/.test(SRC), 'the old rectangle wording is gone from the game file');
{ let seen = 0; for (let i = 0; i < 3000 && seen < 5; i++) { const it = G.make('3', { idx: 0, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: 'quad', easy: false, adult: false });
  if (it.key === 'also:squarerectangle') { seen++; const r = it.right(it.cards.find(c => c.ok)); assert.ok(/four sides and four square corners/.test(r.caption) && keys(r.parts).includes('new_spy_fact_rectangle')); } }
  assert.ok(seen, 'the "a square is also a rectangle" question was made'); }
/* every key written in the game file exists, the new-lines list is exactly the game's table, and every new line is really used */
[...SRC.matchAll(/\bk: '([a-z0-9_]+)'(?!\s*\+)/g)].map(m => m[1]).forEach(k => assert.ok(k in PACK || k in NEW, 'key in spy.js: ' + k));
const table = {}; Object.keys(G.newLines).forEach(k => { table['new_spy_' + k] = G.newLines[k]; });
assert.deepStrictEqual(NEW, table, 'tools/new-clips/spy.json lists exactly the new lines of the game');
Object.keys(NEW).forEach(k => { assert.ok(!(k in PACK) || PACK[k] === 'audio/' + k + '.mp3', 'pack path for ' + k); assert.ok(used.has(k), 'new line never spoken: ' + k); assert.ok(!/\b(buh|duh|tuh|puh|kuh|guh)\b|\/\w\//i.test(NEW[k]), 'bare sound in ' + k); });
parts(typeof G.how === 'function' ? G.how('B') : G.how, 'how');
/* B and K levels can be mastered with the new skills, and the plan reaches them */
assert.deepStrictEqual(Array.from(G.skills.B, s => s.id), ['name4', 'same', 'find', 'pattern', 'sort', 'size']); assert.deepStrictEqual(Array.from(G.skills.K, s => s.id), ['name2d', 'solid', 'sides', 'orient', 'pattern2', 'where']);
console.log(`spy: ${total} questions checked, ${used.size} spoken keys (${Object.keys(NEW).length} new)`);
console.log('spy checks passed');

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

/* 1. the map: eight places, each on the map picture. All eight are built: a place without weeks would still say "soon" */
assert.deepStrictEqual(Object.keys(T), ['ls', 'mt', 'mt2', 'words', 'world', 'feel', 'art', 'safe']);
Object.values(T).forEach(t => { assert.ok(t.pos && t.pos.length === 2 && t.col && t.icon, t.id + ': a place on the map'); assert.ok(have(t.icon), t.id + ': icon picture ' + t.icon); assert.strictEqual(!!t.soon, t.steps.length === 0); assert.ok(!t.soon, t.id + ' is built: no place says "soon" any more'); });
assert.ok(have('map_home'), 'the map picture');

/* 2. the weeks. Every step of a trail is a week: [title, text, picture, days]. The trails in WEEKS are finished and must obey the week rules:
      five days; a day is two or three stops and 10 to 14 questions; at least three skills (question forms) of its own in every week, that is skills
      no earlier week of the trail has used; from the second week on, days 4 and 5 bring back a skill of an earlier week.
   A trail that is not in WEEKS yet may still use the old format (the 4th item is the list of stops: one day). Add a trail here when it is converted.
   (The painted trails have their own question checks: tools/t-map-feel.js, t-map-words.js, t-map-world.js, t-map-art.js, t-map-safe.js; the math trails are checked in 3b below.) */
const WEEKS = ['ls', 'mt', 'mt2', 'feel', 'words', 'world', 'art', 'safe'];
const daysOf = LG.trail.daysOf;
const OWN = { feel: 'amf', words: 'amw', world: 'amd', art: 'ama', safe: 'amh', mt2: 'amn' };   // Math Trail 2's questions are checked in tools/t-map-mt2.js
Object.values(T).filter(t => !t.soon).forEach(t => {
  const seen = new Set(), weeks = WEEKS.includes(t.id);
  t.steps.forEach((s, i) => { const where = `${t.id} week ${i + 1}`, days = daysOf(s), before = new Set(seen), mine = new Set();
    assert.ok(s[0] && s[1] && s.length === 4, where + ': title, text, picture, days');
    assert.ok(days.length === 5 || (!weeks && days.length === 1 && days[0] === s[3]), where + ': five days (' + days.length + ')');
    days.forEach((day, d) => { const n = day.reduce((x, st) => x + st[3], 0);
      day.forEach(st => { assert.ok(st.length === 5 && typeof st[0] === 'string' && Array.isArray(st[2]) && st[2].length && st[3] >= 1, `${where} day ${d + 1}: a stop is [game, level, skills, questions, kind]`); assert.ok(kit.games[st[0]], where + ': game ' + st[0]);
        const have = (kit.skillsOf(kit.games[st[0]], st[1]) || []).map(x => x.id); st[2].forEach(k => { assert.ok(have.includes(k), `${where}: ${st[0]} has skill ${k}`); if (!before.has(k)) mine.add(k); seen.add(k); }); });
      if (days.length === 5) { assert.ok(day.length >= 2 && day.length <= 3, `${where} day ${d + 1}: two or three stops (${day.length})`); assert.ok(n >= 10 && n <= 14, `${where} day ${d + 1}: 10 to 14 questions (${n})`); } });
    if (days.length === 5) { assert.ok(mine.size >= 3, `${where}: at least three skills of its own (${[...mine]})`);
      const d123 = new Set(days.slice(0, 3).flat().flatMap(st => st[2]));
      if (weeks) [...mine].slice(0, 3).forEach(k => assert.ok(d123.has(k), `${where}: its own skill ${k} is met in the first three days`));
      if (i > 0 && weeks) [3, 4].forEach(d => assert.ok(days[d].some(st => st[2].some(k => before.has(k))), `${where} day ${d + 1}: brings back an earlier week`)); } });
  if (weeks) assert.ok(t.steps.length > 0 && t.steps.every(s => daysOf(s).length === 5), t.id + ': every week has five days');
});
WEEKS.forEach(id => assert.ok(T[id] && !T[id].soon, id + ' is a trail with weeks'));
const same = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);   // the game runs in its own realm: compare plain copies
/* 3b. the math trails that stand on their own (js/map/math.js + js/map/<trail>.js): the steps, then 300 questions of every skill, easy and hard.
   The right card is worked out HERE from what is drawn (objects, counters, hops, shapes and the ball are counted or measured in the HTML),
   not taken from the card's ok flag; a wrong card must never be right as well. */
const MATH = { ls: 'aml', mt: 'amm' };
const CLIPS = { mt: 'amm' };   // Math Trail's recording list is named after its game: tools/new-clips/mt.json is the list of the game Make Ten
const OLD = ['snk', 'mt', 'nlr', 'spy', 'cd', 'nn'];
Object.values(T).filter(t => !t.soon).forEach(t => {
  const own = OWN[t.id] || MATH[t.id]; assert.ok(own, t.id + ': a trail with steps has its own game');
  t.steps.forEach((s, i) => daysOf(s).flat().forEach(st => { assert.strictEqual(st[0], own, `${t.id} step ${i + 1}: every stop plays the trail's own game, never ${st[0]}`); assert.ok(!OLD.includes(st[0])); }));
  assert.ok(LG.trail.alone(t), t.id + ' stands on its own'); if (t.math) assert.strictEqual(t.game, own, t.id + ' names its own game');
});
assert.ok(!/'(snk|mt|nlr|spy|cd|nn)'|kit\.(games|start)|LG\.games/.test(fs.readFileSync(path.join(root, 'games', 'js', 'map', 'ls.js'), 'utf8')), 'ls.js never calls into another game');
/* mt.js: its own id is 'mt', and the one thing it reads from another trail is the list of lines Little Steps has listed for recording (so the same words are not recorded twice) */
assert.ok(!/'(snk|nlr|spy|cd|nn|aml)'|kit\.(games|start)|LG\.games/.test(fs.readFileSync(path.join(root, 'games', 'js', 'map', 'mt.js'), 'utf8').replace('LG.kit.games.aml.newLines', '')), 'mt.js never calls into another game');
assert.ok(!/MTR|MT_LANDS|borrow/.test(fs.readFileSync(path.join(root, 'games', 'js', 'trail.js'), 'utf8')), 'trail.js holds no borrowed steps any more');
const cnt = (html, cls) => (String(html).match(new RegExp('class="' + cls + '"', 'g')) || []).length;
const text = html => String(html).replace(/<[^>]+>/g, '').trim();
const svgTexts = html => [...String(html).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
const shapesIn = html => [...String(html).matchAll(/data-shape="([a-z]+)"[^>]*><[a-z]+[^>]*fill="(#[0-9a-f]+)"/g)].map(m => m[1] + ' ' + m[2]);
const shapeOf = html => { const s = shapesIn(html); return s.length === 1 ? s[0].split(' ')[0] : null; };
const imgW = html => [...String(html).matchAll(/<image[^>]*width="([0-9.]+)"/g)].map(m => +m[1]);
const lastX = html => Math.max(...[...String(html).matchAll(/<image[^>]*x="([0-9.]+)"/g)].map(m => +m[1]));
const SIDES = { circle: 0, triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const SOLID = { sphere: ['m_ball', 'm_orange'], cube: ['m_box', 'm_block'], cylinder: ['m_can'], cone: ['m_cone', 'm_trafficcone'] };
const PAINTED = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', 'math.json'), 'utf8'))).filter(k => k.startsWith('m_'));   // the painted single objects that exist
/* where the ball is, measured from the drawing: the box is the square behind it */
const whereIs = html => { const b = /class="mq-ball" cx="([0-9.]+)" cy="([0-9.]+)" r="([0-9.]+)"/.exec(html), q = /class="mq-boxback" x="([0-9.]+)" y="([0-9.]+)" width="([0-9.]+)"/.exec(html);
  const [cx, cy, r] = b.slice(1).map(Number), [x, y, s] = q.slice(1).map(Number), over = cx > x && cx < x + s;
  if (cx - r >= x && cx + r <= x + s && cy - r >= y && cy + r <= y + s) { assert.ok(html.indexOf('mq-boxback') < html.indexOf('mq-ball') && html.indexOf('mq-ball') < html.indexOf('mq-boxfront'), 'inside: back of the box, the ball, then the front of the box'); return 'inside'; }
  assert.ok(html.indexOf('mq-ball') > html.indexOf('mq-boxfront'), 'a ball outside the box is not hidden by it');
  if (over && Math.abs(cy + r - y) < 0.01) return 'on'; if (over && cy + r < y - 8) return 'above'; if (over && cy - r > y + s + 8) return 'below';
  if (!over && cy > y && cy < y + s && (cx - r > x + s || cx + r < x) && Math.min(Math.abs(cx - r - x - s), Math.abs(x - cx - r)) < 20) return 'nextto';
  return 'nowhere'; };
/* each returns [what the right card must be, card => what a card is]; exactly one card may match */
const VERIFY = { aml: {
  c5: (it, st) => [cnt(st, 'mq-ob'), c => +text(c.html)], c10: (it, st) => [cnt(st, 'mq-ob'), c => +text(c.html)], c20: (it, st) => [cnt(st, 'mq-ob'), c => +text(c.html)],
  glance: (it, st) => [cnt(st, 'mq-dot'), c => +text(c.html)], frame10: (it, st) => [cnt(st, 'mq-dot'), c => +text(c.html)], frames20: (it, st) => [cnt(st, 'mq-dot'), c => +text(c.html)],
  between: (it, st) => { const t = svgTexts(st); assert.strictEqual(t.length, 3); assert.strictEqual(t[1], '?'); assert.strictEqual(+t[2], +t[0] + 2); same(it.prompt.map(x => x.k), ['new_nlr_between', 'num_' + t[0], 'mt_and', 'num_' + t[2]]); return [+t[0] + 1, c => +text(c.html)]; },
  next: (it, st) => { const t = svgTexts(st), aft = t[1] === '?'; assert.strictEqual(t.length, 2); assert.ok(t.includes('?')); const x = +t[aft ? 0 : 1]; same(it.prompt.map(x => x.k), [aft ? 'new_nlr_after' : 'new_nlr_before', 'num_' + x]); return [aft ? x + 1 : x - 1, c => +text(c.html)]; },
  show5: (it, st) => { assert.strictEqual(it.prompt[1].k, 'num_' + text(st)); return [+text(st), c => cnt(c.html, 'mq-ob')]; },
  show10: (it, st) => { assert.strictEqual(it.prompt[1].k, 'num_' + text(st)); return [+text(st), c => cnt(c.html, 'mq-dot')]; },
  find: it => [+it.prompt[1].k.slice(4), c => +text(c.html)],
  words: (it, st) => (/^\d+$/.test(text(st)) ? [WORDS[+text(st)], c => text(c.html)] : [WORDS.indexOf(text(st)), c => +text(c.html)]),
  more5: it => { const f = c => cnt(c.html, 'mq-ob'), v = it.cards.map(f); return [it.prompt[0].k === 'new_am_ls_more_q' ? Math.max(...v) : Math.min(...v), f]; },
  more10: it => { const f = c => cnt(c.html, 'mq-dot'), v = it.cards.map(f); return [it.prompt[0].k === 'new_am_ls_more_q' ? Math.max(...v) : Math.min(...v), f]; },
  same: (it, st) => { const n = cnt(st, 'mq-ob'); assert.ok(it.cards.some(c => cnt(c.html, 'mq-ob') !== n && Math.abs(lastX(c.html) - lastX(st)) < 0.2), 'a row with a different number is as long as the row above');
    assert.ok(Math.abs(lastX(it.cards.find(c => c.ok).html) - lastX(st)) > 20, 'the right row is not laid out like the row above'); return [n, c => cnt(c.html, 'mq-ob')]; },
  size: it => { const f = c => imgW(c.html)[0], v = it.cards.map(f), w = it.prompt[1].k.replace('new_spy_', ''); assert.ok(Math.min(...v) / Math.max(...v) < 0.75);
    assert.strictEqual(it.cards.length, /est$/.test(w) ? 3 : 2, 'two things for bigger, three for biggest'); return [/^(bigger|biggest|taller|longer)$/.test(w) ? Math.max(...v) : Math.min(...v), f]; },
  bigger: (it, st) => { const f = c => +text(c.html), v = it.cards.map(f); same([...st.matchAll(/class="mq-mark mq-hid" data-n="(\d+)"/g)].map(m => +m[1]).sort((a, b) => a - b), v.slice().sort((a, b) => a - b), 'the clue marks both numbers on the line'); return [Math.max(...v), f]; },
  odd: it => { const n = {}; it.cards.forEach(c => { n[c.html] = (n[c.html] || 0) + 1; }); same(Object.values(n).sort(), [1, 3], 'three alike and one different'); return [1, c => n[c.html]]; },
  pat: (it, st) => { const s = shapesIn(st), u = it.m.unit.length; let p = 1; while (p < s.length && !s.every((x, i) => i < p || x === s[i - p])) p++;
    assert.strictEqual(p, u, 'the part that repeats can be seen: ' + s.join(', ')); assert.ok(s.length >= 2 * u - 1 && s.length >= 4); assert.strictEqual(new Set(s.map(x => x.split(' ')[0])).size, new Set(s).size, 'each part has its own shape'); assert.strictEqual(svgTexts(st).join(''), '?');
    return [s[s.length - p], c => shapesIn(c.html)[0]]; },
  parts: (it, st) => { const t = it.prompt[1].k === 'mt_q5' ? 5 : 10, a = cnt(st, 'mq-ob'); assert.strictEqual((st.match(/<rect[^>]*fill="#fff"/g) || []).length, t, 'a frame of ' + t); assert.strictEqual(it.prompt[0].k, 'num_' + a); return [t - a, c => +text(c.html)]; },
  bond: (it, st) => { const t = svgTexts(st); assert.strictEqual(t[2], '?'); assert.strictEqual(+t[0], it.prompt[1].k === 'mt_q5' ? 5 : 10); assert.strictEqual(it.prompt[0].k, 'num_' + t[1]); return [+t[0] - +t[1], c => +text(c.html)]; },
  add: (it, st) => { const n = cnt(st, 'mq-ob'); assert.strictEqual(it.m.a + it.m.b, n); assert.ok(it.m.a >= 1 && it.m.b >= 1 && n <= 10); return [n, c => +text(c.html)]; },
  sub: (it, st) => { const left = cnt(st, 'mq-ob'), gone = cnt(st, 'mq-ob mq-x'); assert.ok(gone >= 1 && left >= 1 && left + gone <= 10); assert.strictEqual(cnt(st, 'mq-cross'), gone); return [left, c => +text(c.html)]; },
  hop: (it, st) => { const from = +/class="mq-start" data-n="(\d+)"/.exec(st)[1], k = cnt(st, 'mq-hop'), e = /class="mq-eq">(\d+) (.) (\d+) = \?/.exec(st), sub = e[2] !== '+';
    assert.strictEqual(+e[1], from); assert.strictEqual(+e[3], k); same(it.prompt.map(x => x.k), ['num_' + from, sub ? 'nw_minus' : 'nw_plus', 'num_' + k, 'nw_equals', 'nw_what']);
    const xs = [...st.matchAll(/class="mq-hop" d="M([0-9.]+) 60Q[0-9.]+ 6 ([0-9.]+) 60"/g)].map(m => +m[2] - +m[1]); assert.ok(xs.every(d => (sub ? d < 0 : d > 0)), 'hops go right for plus and left for minus');
    const n = sub ? from - k : from + k; assert.ok(n >= 0 && n <= 10, 'the answer is on the line'); return [n, c => +text(c.html)]; },
  shape4: it => { const s = it.prompt[1].k.replace('spy_', ''), all = it.cards.map(c => shapeOf(c.html)); assert.ok(!(all.includes('square') && all.includes('rectangle')) || !['square', 'rectangle'].includes(s), 'a square is never the wrong answer for a rectangle'); return [s, c => shapeOf(c.html)]; },
  sameshape: (it, st) => { const s = shapeOf(st), all = it.cards.map(c => shapeOf(c.html)), ok = it.cards.find(c => c.ok); assert.ok(!(all.includes('square') && all.includes('rectangle')) || !['square', 'rectangle'].includes(s));
    assert.notStrictEqual(shapesIn(ok.html)[0], shapesIn(st)[0], 'the right card is another color'); assert.ok(it.cards.some(c => !c.ok && shapesIn(c.html)[0].split(' ')[1] === shapesIn(st)[0].split(' ')[1]), 'a wrong card has the color of the shape above');
    if (it.skill === 'turn') assert.ok(!/rotate\(0\)/.test(ok.html), 'the right card is turned'); return [s, c => shapeOf(c.html)]; },
  sides: (it, st) => { const n = SIDES[shapeOf(st)]; assert.ok(n >= 3); assert.strictEqual(cnt(st, 'mq-mark mq-hid'), n, 'the clue marks each one'); assert.ok(['spy_hm_sides', 'spy_hm_corners'].includes(it.prompt[0].k)); return [n, c => +text(c.html)]; },
  hassides: it => [+it.prompt[1].k.slice(4), c => SIDES[shapeOf(c.html)]],
  flat: it => [true, c => { const p = imgs(c.html), s = shapeOf(c.html); assert.ok((p.length === 1) !== !!s, 'a painted solid or a drawn flat shape'); return p.length === 1 && Object.values(SOLID).some(l => l.includes(p[0])); }],
  solid: it => { const k = it.prompt[1].k.replace('spy_', ''); assert.ok(SOLID[k]); return [true, c => SOLID[k].includes(imgs(c.html)[0])]; },
  where: it => { const k = it.prompt[1].k, w = k === 'new_am_ls_on' ? 'on' : k.replace('new_spy_', ''), all = it.cards.map(c => whereIs(c.html)); assert.ok(!all.includes('nowhere'));
    assert.ok(!(all.includes('on') && all.includes('above')) || !['on', 'above'].includes(w), 'a ball on the box is also above it: never both'); it.cards.forEach(c => assert.strictEqual(whereIs(c.html), c.rel)); return [w, c => whereIs(c.html)]; },
} };
const AL = VERIFY.aml; Object.assign(AL, { between20: AL.between, pat3: AL.pat, parts5: AL.parts, parts10: AL.parts, bond5: AL.bond, bond10: AL.bond, addline: AL.hop, subline: AL.hop, turn: AL.sameshape });
/* Little Steps' other question forms (still the aml table). "Is this right?": what is true is worked out from the drawing, what is claimed from what is
   said or shown; the line is the Math Trail's (new_am_mt_right_q), said with the same words. */
const lsYN = (it, truth, claim) => { const q = it.prompt[it.prompt.length - 1]; assert.strictEqual(q.k, 'new_am_mt_right_q'); assert.strictEqual(q.t, 'Is this right?'); assert.strictEqual(it.cards.length, 2);
  same(it.cards.map(c => /class="mq-yn" data-yn="(\w+)"/.exec(c.html)[1]).sort(), ['no', 'yes']); assert.ok(/ Is this right\?$/.test(it.caption)); assert.ok(truth != null && claim != null && !Number.isNaN(truth) && !Number.isNaN(claim));
  return [truth === claim ? 'yes' : 'no', c => /class="mq-yn" data-yn="(\w+)"/.exec(c.html)[1]]; };
const lsThat = (it, truth) => { assert.strictEqual(it.prompt[0].k, 'new_nn_that_is'); assert.strictEqual(it.prompt.length, 3); return lsYN(it, truth, +it.prompt[1].k.slice(4)); };
const lsTop = st => st.split('<svg ').slice(1), lsIn = st => st.split('<svg x="').slice(1), lsPick = st => +/class="mq-pick" data-i="(\d+)"/.exec(st)[1];   // drawings stacked; drawings side by side in one picture; which one has the ring
const lsScale = html => +/data-shape="[a-z]+" transform="[^"]*scale\(([0-9.]+)\)/.exec(html)[1], lsKeys = it => it.prompt.map(x => x.k), lsNum = c => +text(c.html);
const lsOne = (v, what) => { const odd = v.filter(x => v.filter(y => y === x).length === 1); assert.ok(odd.length === 1 && v.length >= 3 && new Set(v).size === 2, what + ': all alike but one: ' + v); return odd[0]; };
const lsSolid = html => { const p = imgs(html); assert.strictEqual(p.length, 1); return Object.keys(SOLID).find(k => SOLID[k].includes(p[0])); };
const lsPair = (a, b) => [a, b].sort().join() === 'rectangle,square' || [a, b].sort().join() === 'above,on';   // never offered against each other
/* where the painted thing is, measured from the drawing: the box is the square behind it */
const lsWhere = html => { const m = /<image[^>]*x="([0-9.-]+)" y="([0-9.-]+)" width="([0-9.]+)"/.exec(html), q = /class="mq-boxback" x="([0-9.]+)" y="([0-9.]+)" width="([0-9.]+)"/.exec(html);
  const [x, y, w] = m.slice(1).map(Number), [bx, by, s] = q.slice(1).map(Number), over = x >= bx && x + w <= bx + s; assert.ok(x >= -16 && y >= 0 && x + w <= 216 && y + w <= 240, 'the thing is in the picture');
  if (over && y >= by && y + w <= by + s) { assert.ok(html.indexOf('mq-boxback') < html.indexOf('<image') && html.indexOf('<image') < html.indexOf('mq-boxfront'), 'inside: back of the box, the thing, then the front'); return 'inside'; }
  assert.ok(html.indexOf('<image') > html.indexOf('mq-boxfront'), 'a thing outside the box is not hidden by it');
  if (over && y + w <= by - 8) return 'above'; if (over && y >= by + s + 8) return 'below'; if ((x >= bx + s || x + w <= bx) && y >= by && y + w <= by + s && Math.min(Math.abs(x - bx - s), Math.abs(bx - x - w)) < 20) return 'nextto';
  return 'nowhere'; };
Object.assign(AL, {
  f20right: (it, st) => { assert.strictEqual((st.match(/fill="#fff" stroke/g) || []).length, 20, 'two ten frames'); return lsThat(it, cnt(st, 'mq-dot')); },
  showdice: (it, st) => { same(lsKeys(it), ['spy_which_shows', 'num_' + text(st)]); return [+text(st), c => cnt(c.html, 'mq-dot')]; },
  tagright: (it, st) => { assert.strictEqual(it.prompt.length, 1, 'the tile is not read out'); const v = +svgTexts(st)[0]; assert.strictEqual(svgTexts(st).length, 1); assert.ok(it.caption.startsWith(v + '. ')); return lsYN(it, cnt(st, 'mq-ob'), v); },
  wordpic: (it, st) => { same(lsKeys(it), ['new_am_ls_word_num_q']); const n = WORDS.indexOf(text(st)); assert.ok(n >= 1); return [n, c => cnt(c.html, 'mq-dot')]; },
  wordright: (it, st) => { assert.strictEqual(it.prompt[0].k, 'new_nn_word_says'); const n = WORDS.indexOf(text(st)); assert.ok(n >= 0); return lsYN(it, n, +it.prompt[1].k.slice(4)); },
  moredice: it => AL.more10(it),
  moreright: (it, st) => { const v = lsTop(st).map(x => cnt(x, 'mq-ob')), more = it.prompt[1].k === 'new_nlr_is_more', said = +it.prompt[0].k.slice(4); assert.ok(v.length === 2 && v[0] !== v[1] && v.includes(said), 'two rows, and the number said is one of them: ' + v + ' / ' + said);
    assert.ok(more || it.prompt[1].k === 'new_am_ls_is_fewer'); assert.strictEqual(new Set(imgs(st)).size, 2, 'two kinds of things'); return lsYN(it, more ? Math.max(...v) : Math.min(...v), said); },
  spread: (it, st) => { const at = [...st.matchAll(/<image[^>]*x="([0-9.]+)" y="([0-9.]+)"/g)].map(m => [+m[1], +m[2]]); assert.strictEqual(same(lsKeys(it), ['new_am_ls_hm']), undefined);
    at.forEach((p, i) => at.forEach((q, j) => assert.ok(i === j || Math.abs(p[0] - q[0]) >= 72 || Math.abs(p[1] - q[1]) >= 72, 'no two things overlap'))); return [cnt(st, 'mq-ob'), lsNum]; },
  sameright: (it, st) => { const r = lsTop(st), a = cnt(r[0], 'mq-ob'), b = cnt(r[1], 'mq-ob'); assert.strictEqual(r.length, 2); same(lsKeys(it).slice(0, -1), ['new_am_ls_same_claim']); assert.strictEqual(new Set(imgs(st)).size, 1);
    if (a === b) assert.ok(Math.abs(lastX(r[0]) - lastX(r[1])) > 20, 'the same number is laid out differently'); else { assert.strictEqual(Math.abs(a - b), 1); assert.ok(Math.abs(lastX(r[0]) - lastX(r[1])) < 0.2, 'a row with one more or fewer is as long as the other'); }
    return lsYN(it, a, b); },
  sizeshape: it => { const v = it.cards.map(c => lsScale(c.html)), w = it.prompt[1].k.replace('new_spy_', ''); assert.strictEqual(it.prompt[0].k, 'new_spy_which_is'); assert.ok(/^(bigger|smaller|biggest|smallest)$/.test(w));
    assert.strictEqual(new Set(it.cards.map(c => shapesIn(c.html)[0])).size, 1, 'one shape in one color'); assert.strictEqual(it.cards.length, /est$/.test(w) ? 3 : 2); assert.ok(v.slice().sort().every((x, i, l) => !i || l[i - 1] / x < 0.75));
    return [/^bigg/.test(w) ? Math.max(...v) : Math.min(...v), c => lsScale(c.html)]; },
  biggerpic: it => { const f = c => { const n = cnt(c.html, 'mq-dot'); same(svgTexts(c.html), [String(n)], 'the tile says how many dots'); return n; }, v = it.cards.map(f); same(lsKeys(it), ['new_nlr_which_more']); assert.strictEqual(v.length, 2); return [Math.max(...v), f]; },
  biggerright: (it, st) => { const v = [...st.matchAll(/class="mq-mark" data-n="(\d+)"/g)].map(m => +m[1]), said = +it.prompt[0].k.slice(4); assert.ok(v.length === 2 && v[0] !== v[1] && v.includes(said)); assert.strictEqual(it.prompt[1].k, 'new_nlr_is_more'); return lsYN(it, Math.max(...v), said); },
  numodd: it => { const f = c => cnt(c.html, 'mq-dot'), v = it.cards.map(f), odd = lsOne(v, 'dots'); same(lsKeys(it), ['new_spy_sort_q']); assert.ok(v.every(x => Math.abs(x - odd) <= 1 && x >= 1 && x <= 6)); assert.ok(it.cards.every(c => !imgs(c.html).length)); return [odd, f]; },
  gapline: (it, st) => { const g = +/class="mq-gap" data-n="(\d+)"/.exec(st)[1]; assert.ok(g >= 1 && g <= 9); same(lsKeys(it), ['new_nlr_between', 'num_' + (g - 1), 'mt_and', 'num_' + (g + 1)]);
    same(svgTexts(st), Array.from({ length: 11 }, (_, i) => (i === g ? '?' : String(i))), 'the line, with the number left out'); return [g, lsNum]; },
  patpic: (it, st) => { const s = imgs(st), u = it.m.unit.length; let p = 1; while (p < s.length && !s.every((x, i) => i < p || x === s[i - p])) p++;
    assert.strictEqual(p, u, 'the part that repeats can be seen: ' + s.join(', ')); assert.ok(s.length >= 2 * u - 1 && s.length >= 4); assert.strictEqual(new Set(s).size, new Set(it.m.unit).size); assert.strictEqual(svgTexts(st).join(''), '?'); same(lsKeys(it), ['new_spy_pat_q']);
    return [s[s.length - p], c => imgs(c.html)[0]]; },
  patright: (it, st) => { const all = shapesIn(st), s = all.slice(0, -1), last = all[all.length - 1], u = it.m.unit.length; let p = 1; while (p < s.length && !s.every((x, i) => i < p || x === s[i - p])) p++;
    assert.strictEqual(p, u, 'the part that repeats can be seen: ' + s.join(', ')); assert.ok(s.length >= 2 * u - 1 && s.length >= 4); assert.strictEqual(new Set(s.map(x => x.split(' ')[0])).size, new Set(s).size, 'each part has its own shape');
    assert.strictEqual(lsPick(st), s.length, 'the ring is around the last one'); assert.ok(s.includes(last), 'the one at the end is a part of the pattern'); same(lsKeys(it).slice(0, -1), ['new_spy_pat_fits']); return lsYN(it, s[s.length - p], last); },
  cup: (it, st) => { const a = cnt(st, 'mq-dot'), t = +it.prompt[0].k.slice(4); assert.strictEqual(t, it.skill === 'cup5' ? 5 : 10); same(lsKeys(it).slice(1), ['new_mt_hide_lead', 'new_mt_hide_q']); assert.ok(/class="mq-cup"/.test(st)); assert.ok(a >= 1 && a < t);
    same(svgTexts(st), ['?', String(a)], 'the clue writes how many can be seen'); return [t - a, lsNum]; },
  addframe: (it, st) => { const a = cnt(st, 'mq-dot'), b = cnt(st, 'mq-dot mq-b'); assert.ok(a >= 1 && b >= 1 && a + b <= 10); same(lsKeys(it), ['snk_hm_all']); return [a + b, lsNum]; },
  subframe: (it, st) => { const left = cnt(st, 'mq-dot'), gone = cnt(st, 'mq-dot mq-x'); assert.ok(gone >= 1 && left >= 1 && left + gone <= 10); assert.strictEqual(cnt(st, 'mq-cross'), gone); same(lsKeys(it), ['snk_hm_left']); return [left, lsNum]; },
  addright: (it, st) => { const e = /class="mq-eq">(\d+) \+ (\d+) = (\d+)</.exec(st).slice(1).map(Number), n = cnt(st, 'mq-ob'); assert.strictEqual(e[0] + e[1], n, 'the picture shows the two numbers of the sum'); assert.strictEqual((st.match(/fill="#f4f1ff"/g) || []).length, 2, 'two groups');
    assert.ok(e[0] >= 1 && e[1] >= 1 && n <= 10 && Math.abs(e[2] - n) <= 1); same(lsKeys(it).slice(0, -1), ['num_' + e[0], 'nw_plus', 'num_' + e[1], 'nw_equals', 'num_' + e[2]]); return lsYN(it, n, e[2]); },
  subright: (it, st) => { const e = /class="mq-eq">(\d+) − (\d+) = (\d+)</.exec(st).slice(1).map(Number), left = cnt(st, 'mq-ob'), gone = cnt(st, 'mq-ob mq-x'); assert.strictEqual(e[0], left + gone); assert.strictEqual(e[1], gone); assert.strictEqual(cnt(st, 'mq-cross'), gone);
    assert.ok(gone >= 1 && left >= 1 && e[0] <= 10 && Math.abs(e[2] - left) <= 1); same(lsKeys(it).slice(0, -1), ['num_' + e[0], 'nw_minus', 'num_' + e[1], 'nw_equals', 'num_' + e[2]]); return lsYN(it, left, e[2]); },
  shapeodd: it => { const f = c => shapeOf(c.html), v = it.cards.map(f), odd = lsOne(v, 'shapes'); same(lsKeys(it), ['new_spy_sort_q']); assert.ok(!lsPair(odd, v.find(x => x !== odd)));
    assert.strictEqual(new Set(it.cards.map(c => shapesIn(c.html)[0].split(' ')[1])).size, v.length, 'every card has its own color'); assert.strictEqual(new Set(it.cards.filter(c => f(c) !== odd).map(c => lsScale(c.html))).size, v.length - 1, 'the ones alike differ in size'); return [odd, f]; },
  spyturn: it => { const s = it.prompt[1].k.replace('spy_', ''), all = it.cards.map(c => shapeOf(c.html)); assert.strictEqual(it.prompt[0].k, 'spy_find'); assert.ok(!(all.includes('square') && all.includes('rectangle')) || !['square', 'rectangle'].includes(s));
    assert.strictEqual(new Set(it.cards.map(c => shapesIn(c.html)[0].split(' ')[1])).size, 1, 'all one color'); return [s, c => shapeOf(c.html)]; },
  sidesright: (it, st) => { const n = SIDES[shapeOf(st)]; assert.ok(n >= 3); assert.strictEqual(cnt(st, 'mq-mark mq-hid'), n, 'the clue marks each one'); assert.ok(['spy_sides', 'spy_corners'].includes(it.prompt[1].k)); assert.strictEqual(it.prompt.length, 3);
    const said = +it.prompt[0].k.slice(4); assert.ok(Math.abs(said - n) <= 1); return lsYN(it, n, said); },
  solidsame: (it, st) => { const k = lsSolid(st), ok = it.cards.find(c => c.ok); assert.ok(k); same(lsKeys(it), ['spy_same_q']); assert.notStrictEqual(imgs(ok.html)[0], imgs(st)[0], 'the right card is another thing'); return [k, c => lsSolid(c.html)]; },
  solidright: (it, st) => { const k = lsSolid(st), said = it.prompt[0].k.replace('spy_', ''); assert.ok(k && SOLID[said]); assert.strictEqual(it.prompt.length, 2); return lsYN(it, k, said); },
  wherepic: it => { const w = it.prompt[1].k.replace('new_spy_', ''), all = it.cards.map(c => lsWhere(c.html)); assert.strictEqual(it.prompt[0].k, 'new_spy_which_is'); assert.ok(!all.includes('nowhere') && ['above', 'below', 'nextto', 'inside'].includes(w));
    assert.strictEqual(new Set(it.cards.flatMap(c => imgs(c.html))).size, 1, 'the same thing on every card'); it.cards.forEach(c => assert.strictEqual(lsWhere(c.html), c.rel)); return [w, c => lsWhere(c.html)]; },
  whereright: (it, st) => { const k = it.prompt[1].k, said = k === 'new_am_ls_on' ? 'on' : k.replace('new_spy_', ''), w = whereIs(st); assert.strictEqual(it.prompt[0].k, 'new_spy_this_is'); assert.ok(w !== 'nowhere' && ['above', 'below', 'nextto', 'inside', 'on'].includes(said));
    assert.ok(!lsPair(w, said), 'a ball on the box is also above it: never one claimed for the other'); return lsYN(it, w, said); },
});
Object.assign(AL, { patpic3: AL.patpic, cup5: AL.cup, cup10: AL.cup });
/* Math Trail (game amm): each checker works the right answer out again from the item's plain facts (it.m), reads what every card shows from its
   drawing (the numeral, the clock's hands, the cents on the coins, the rods and cubes), and checks the stage against the same facts. */
const numOf = c => parseInt(text(c.html), 10);
const clockOf = html => { const m = /class="mq-(clock|digital)" data-h="(\d+)" data-m="(\d+)"/.exec(html), h = +m[2], mi = +m[3];
  if (m[1] === 'digital') assert.ok(svgTexts(html).includes(`${h}:${mi < 10 ? '0' + mi : mi}`), 'the digital clock reads ' + h + ':' + mi);
  else { const ang = cl => { const p = new RegExp(`class="${cl}" d="M50 50L([0-9.]+) ([0-9.]+)"`).exec(html), a = Math.atan2(+p[1] - 50, 50 - +p[2]) * 180 / Math.PI; return [(a + 360) % 360, Math.hypot(+p[1] - 50, +p[2] - 50)]; }, [ha, hl] = ang('mq-hh'), [ma, ml] = ang('mq-mh');
    const near0 = (a, b) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b)) < 0.3;
    assert.ok(near0(ma, mi * 6), 'the long hand points to the minutes'); assert.ok(near0(ha, (h % 12 + mi / 60) * 30), 'the short hand is where the hour and the minutes put it (halfway on at half past)'); assert.ok(hl < ml * 0.7, 'the short hand is clearly shorter');
    assert.strictEqual(svgTexts(html).join(','), '1,2,3,4,5,6,7,8,9,10,11,12'); }
  return h + ':' + mi; };
const centsOf = html => [...String(html).matchAll(/class="mq-coin" data-coin="(\w+)" data-c="(\d+)"><circle cx="[0-9.]+" cy="[0-9.]+" r="([0-9.]+)"/g)].reduce((s, m) => { assert.strictEqual(+m[2], { penny: 1, nickel: 5, dime: 10, quarter: 25 }[m[1]]); assert.strictEqual(+m[3], { penny: 33.3, nickel: 37.1, dime: 31.3, quarter: 42.5 }[m[1]], 'coins keep their real sizes'); return s + +m[2]; }, 0);
const coinLabels = html => svgTexts(html).filter(t => /¢$/.test(t)).reduce((s, t) => s + parseInt(t, 10), 0);
const blocksOf = html => cnt(html, 'mq-rod') * 10 + cnt(html, 'mq-one');
const barsOf = st => [...st.matchAll(/class="mq-bar" data-n="(\d+)" x="([0-9.]+)" y="[0-9.]+" width="([0-9.]+)"/g)].map(m => { assert.strictEqual(+m[3], +m[1] * 30, 'the bar is drawn to scale'); return +m[1]; });
const graphOf = st => st.split('<g class="mq-grow"').slice(1).map(r => { const m = /^ data-pic="(\w+)" data-n="(\d+)" data-hl="(\d)"/.exec(r); assert.strictEqual(imgs(r).length, +m[2], 'a graph row shows its number'); assert.ok(imgs(r).every(p => p === m[1])); return { pic: m[1], n: +m[2], hl: m[3] === '1' }; });
const eqOf = st => /class="mq-eq">([^<]*)</.exec(st)[1];
const JOINS = { tri2sq: 'square', sq2rect: 'rectangle', half2circle: 'circle', tri2rect: 'rectangle', trap2hex: 'hexagon', sq4sq: 'square', tri2tri: 'triangle', rect2sq: 'square' };
const cutOf = html => { const m = /class="mq-cut" data-shape="(\w+)" data-parts="(\d)" data-eq="(\d)" data-sh="(\d)"/.exec(html), parts = cnt(html, 'mq-part'); assert.ok(parts === +m[2] || (parts === 0 && m[1] === 'circle' && m[3] === '0' && m[4] === '0'), 'the parts drawn are the parts counted');
  assert.strictEqual((html.match(/class="mq-part" d="[^"]*" fill="#fff"/g) || []).length, +m[4] ? +m[2] - +m[4] : 0, 'the colored parts'); return { parts: +m[2], eq: m[3] === '1', sh: +m[4] }; };
const sumLine = max => (it, st) => { const { a, k, sub } = it.m, n = sub ? a - k : a + k, from = +/class="mq-start" data-n="(\d+)"/.exec(st)[1], hops = [...st.matchAll(/class="mq-hop( mq-hid)?" d="M([0-9.]+) 60Q[0-9.]+ 6 ([0-9.]+) 60"/g)];
  assert.strictEqual(eqOf(st), `${a} ${sub ? '\u2212' : '+'} ${k} = ?`); assert.strictEqual(from, a); assert.strictEqual(hops.length, k); assert.ok(hops.every(m => (sub ? +m[3] < +m[2] : +m[3] > +m[2])), 'hops go right for plus and left for minus');
  same(it.prompt.map(x => x.k), ['num_' + a, sub ? 'nw_minus' : 'nw_plus', 'num_' + k, 'nw_equals', 'nw_what']); assert.ok(n >= 0 && n <= max && a <= max, 'the sum stays on the line'); assert.ok(k >= 1);
  if (it.skill === 'bridge') { assert.ok(a < 10 && n > 10, 'the sum goes through ten'); assert.strictEqual((st.match(/stroke="#ff5a5f" stroke-width="4.5"/g) || []).length, 10 - a, 'the red hops reach ten'); assert.ok(/class="mq-mark" data-n="10"/.test(st)); }
  if (max === 10) assert.ok(hops.every(m => m[1]), 'the hops wait for the clue'); return [n, numOf]; };
const bondOf = (it, st) => { const { w, a, b, whole } = it.m; assert.strictEqual(a + b, w); assert.ok(a >= 1 && b >= 1 && a <= 10 && b <= 10 && w <= 20); same(svgTexts(st), whole ? ['?', String(a), String(b)] : [String(w), String(a), '?']);
  same(it.prompt.map(x => x.k), whole ? ['new_nn_bar_parts', 'num_' + a, 'mt_and', 'num_' + b, 'new_nn_bar_all'] : ['new_nn_bar_whole', 'num_' + w, 'new_nn_bar_onepart', 'num_' + a, 'new_nn_bar_missing']); return [whole ? a + b : w - a, numOf]; };
const barOf = (it, st) => { const { w, a, b, whole } = it.m; assert.strictEqual(a + b, w); assert.ok(w <= 20 && a >= 2 && b >= 2); same(barsOf(st), [a, b]); same(svgTexts(st), whole ? ['?', String(a), String(b)] : [String(w), String(a), '?']);
  same(it.prompt.map(x => x.k), whole ? ['new_nn_bar_parts', 'num_' + a, 'mt_and', 'num_' + b, 'new_nn_bar_all'] : ['new_nn_bar_whole', 'num_' + w, 'new_nn_bar_onepart', 'num_' + a, 'new_nn_bar_missing']); return [whole ? a + b : w - a, numOf]; };
const moreNum = max => (it, st) => { const v = it.cards.map(numOf); same(v.slice().sort((a, b) => a - b), [it.m.lo, it.m.n]); assert.ok(it.m.lo < it.m.n && it.m.n <= max && it.m.lo >= 0);
  same([...st.matchAll(/class="mq-mark mq-hid" data-n="(\d+)"/g)].map(m => +m[1]).sort((a, b) => a - b), [it.m.lo, it.m.n], 'the clue rings both numbers on the line'); return [Math.max(it.m.n, it.m.lo), numOf]; };
const timeSaid = (it, at) => { const k = it.prompt[at].k, { h, m } = it.m; assert.strictEqual(k, (m ? 'cd_half_' : 'cd_h_') + h, 'the time that is said is the time that is right'); };
const clockPick = said => (it, st) => { const { h, m } = it.m; assert.ok(h >= 1 && h <= 12 && (m === 0 || m === 30), 'time to the hour and the half hour'); if (said) timeSaid(it, 1); if (st) assert.strictEqual(clockOf(st), h + ':' + m, 'the clock above shows the time');
  it.cards.forEach(c => { const [hh, mm] = clockOf(c.html).split(':').map(Number); assert.ok(hh >= 1 && hh <= 12 && mm % 5 === 0, 'every clock shows a real time'); }); return [h + ':' + m, c => clockOf(c.html)]; };
const tensNum = (it, st) => { const n = it.m.n; assert.ok(n >= 20 && n <= 99 && n % 10 !== 1); return n; };
const measured = unit => (it, st) => { const m = /class="mq-thing" data-thing="(\w+)" data-len="(\d+)"/.exec(st), n = it.m.n; assert.strictEqual(m[1], it.m.thing); assert.strictEqual(+m[2], n); assert.ok(it.prompt[0].k.endsWith('_' + it.m.thing), 'the thing that is named is the thing that is drawn');
  if (unit === 'cubes') assert.strictEqual(cnt(st, 'mq-cube'), n, 'as many cubes as it is long'); else { const x = /data-x0="([0-9.]+)" data-x1="([0-9.]+)"/.exec(st), tick = k => +new RegExp(`class="mq-tick" data-n="${k}" d="M([0-9.]+) `).exec(st)[1]; assert.strictEqual(+x[1], tick(0), 'it starts at zero'); assert.strictEqual(+x[2], tick(n), 'it ends at the number'); }
  return [n, numOf]; };
VERIFY.amm = {
  tf: (it, st) => { assert.strictEqual(cnt(st, 'mq-ob'), it.m.n); assert.ok(it.m.n >= 1 && it.m.n <= 10); return [it.m.n, numOf]; },
  more10: moreNum(10), more20: moreNum(20), bondw: bondOf, bondp: bondOf, bond20: bondOf, barw: barOf, barp: barOf,
  addobj: (it, st) => { const { a, b } = it.m; assert.strictEqual(cnt(st, 'mq-ob'), a + b); assert.ok(a >= 1 && b >= 1 && a + b <= 10); return [a + b, numOf]; },
  tenobj: (it, st) => { const { a, b } = it.m; assert.strictEqual(a, 10); assert.strictEqual(cnt(st, 'mq-ob'), 10 + b); assert.ok(b >= 1 && b <= 10); return [10 + b, numOf]; },
  add10: sumLine(10), sub10: sumLine(10), add20: sumLine(20), sub20: sumLine(20), bridge: sumLine(20),
  subobj: (it, st) => { const { t, k } = it.m; assert.strictEqual(cnt(st, 'mq-ob mq-x'), k); assert.strictEqual(cnt(st, 'mq-cross'), k); assert.strictEqual(cnt(st, 'mq-ob'), t - k); assert.ok(k >= 1 && t - k >= 1 && t <= (it.skill === 'subobj' ? 10 : 20)); return [t - k, numOf]; },
  ord: (it, st) => { const { len, pos, pics } = it.m, said = it.prompt[1].k; same(imgs(st), pics, 'the line is the one drawn'); assert.strictEqual(new Set(pics).size, len); assert.ok(len === 4 || len === 5);
    const want = { sw_w_first: 1, new_nlr_second: 2, nw_third: 3, nw_fourth: 4, new_nlr_last: len }[said]; assert.strictEqual(want, pos, 'the place that is said'); if (said === 'nw_fourth') assert.strictEqual(len, 5, 'fourth is never also the last');
    assert.ok(st.indexOf('<path') < st.indexOf('<image'), 'the flag is at the front of the line'); return [pics[want - 1], c => imgs(c.html)[0]]; },
  kinds: it => { const s = it.prompt[1].k.replace('spy_', ''), all = it.cards.map(c => shapeOf(c.html)); assert.strictEqual(s, it.m.shape); assert.ok(!(all.includes('square') && all.includes('rectangle')) || !['square', 'rectangle'].includes(s), 'a square is never the wrong answer for a rectangle'); return [s, c => shapeOf(c.html)]; },
  attr: it => { const n = it.m.n; assert.strictEqual(it.prompt[1].k, 'num_' + n); assert.strictEqual(it.prompt[2].k, 'new_am_ls_' + it.m.what + '_q'); assert.ok(it.cards.filter(c => SIDES[shapeOf(c.html)] === 4).length <= 1); return [n, c => SIDES[shapeOf(c.html)]]; },
  pat: (it, st) => VERIFY.aml.pat(it, st),
  moreobj: it => { const f = c => cnt(c.html, 'mq-ob'), v = it.cards.map(f); assert.strictEqual(it.prompt[0].k, it.m.more ? 'new_am_ls_more_q' : 'new_am_ls_fewer_q'); assert.strictEqual(new Set(v).size, v.length, 'never a tie'); assert.ok(v.includes(it.m.n)); return [it.m.more ? Math.max(...v) : Math.min(...v), f]; },
  teen: (it, st) => { const n = it.m.n; assert.ok(n >= 11 && n <= 19); assert.strictEqual(cnt(st, 'mq-dot'), n); assert.strictEqual((st.match(/fill="#fff" stroke/g) || []).length, 20, 'two ten frames'); return [n, numOf]; },
  teenshow: (it, st) => { const n = it.m.n; assert.strictEqual(+text(st), n); assert.strictEqual(it.prompt[1].k, 'num_' + n); return [n, c => cnt(c.html, 'mq-dot')]; },
  c20: (it, st) => { assert.strictEqual(cnt(st, 'mq-ob'), it.m.n); assert.ok(it.m.n >= 11 && it.m.n <= 20); return [it.m.n, numOf]; },
  near20: (it, st) => { const { x, how } = it.m, t = svgTexts(st); same(t, how === 'a' ? [String(x), '?'] : how === 'b' ? ['?', String(x)] : [String(x), '?', String(x + 2)]);
    same(it.prompt.map(p => p.k), how === 'a' ? ['new_nlr_after', 'num_' + x] : how === 'b' ? ['new_nlr_before', 'num_' + x] : ['new_nlr_between', 'num_' + x, 'mt_and', 'num_' + (x + 2)]); return [how === 'b' ? x - 1 : x + 1, numOf]; },
  maketen: (it, st) => { const { a, b } = it.m; assert.strictEqual(eqOf(st), `${a} + ${b} = ?`); assert.strictEqual(cnt(st, 'mq-dot'), a, 'red counters for the first number'); assert.strictEqual(cnt(st, 'mq-dot mq-b'), b, 'blue counters for the second');
    assert.ok(a < 10 && a + b > 10 && a + b <= 20); same(it.prompt.map(x => x.k), ['num_' + a, 'nw_plus', 'num_' + b, 'nw_equals', 'nw_what']); return [a + b, numOf]; },
  sub20obj: (it, st) => VERIFY.amm.subobj(it, st),
  cubes: measured('cubes'), ruler: measured('ruler'),
  family: (it, st) => { const { w, a, b, x, y, sub } = it.m, n = sub ? x - y : x + y; assert.strictEqual(a + b, w); assert.notStrictEqual(a, b); same(svgTexts(st), [w, a, b].map(String), 'the bond shows the family'); assert.strictEqual(eqOf(st), `${x} ${sub ? '\u2212' : '+'} ${y} = ?`);
    assert.ok([x, y, n].every(v => [w, a, b].includes(v)) && new Set([x, y, n]).size === 3, 'the fact uses the three numbers of the family'); same(it.cards.map(numOf), [a, b, w].sort((p, q) => p - q)); same(it.prompt.map(p => p.k), ['num_' + x, sub ? 'nw_minus' : 'nw_plus', 'num_' + y, 'nw_equals', 'nw_what']); return [n, numOf]; },
  missing: (it, st) => { const { w, b, form } = it.m, n = w - b; assert.ok(n >= 1 && b >= 1 && w <= 20); assert.strictEqual(eqOf(st), { x: `? + ${b} = ${w}`, y: `${b} + ? = ${w}`, z: `${w} \u2212 ? = ${b}` }[form]); same(svgTexts(st), [String(w), '?', String(b)]);
    same(it.prompt.map(p => p.k), { x: ['nw_what', 'nw_plus', 'num_' + b, 'nw_equals', 'num_' + w], y: ['num_' + b, 'nw_plus', 'nw_what', 'nw_equals', 'num_' + w], z: ['num_' + w, 'nw_minus', 'nw_what', 'nw_equals', 'num_' + b] }[form]); return [n, numOf]; },
  blocks: (it, st) => { const n = tensNum(it); assert.strictEqual(blocksOf(st), n, 'the rods and cubes show the number'); return [n, numOf]; },
  showblocks: (it, st) => { const n = tensNum(it); assert.strictEqual(+text(st), n); same(it.prompt.slice(1).map(x => x.k), kit.api.numParts(n).map(x => x.k)); return [n, c => blocksOf(c.html)]; },
  rods: (it, st) => { const n = it.m.n; assert.ok(n % 10 === 0 && n >= 20 && n <= 100); assert.strictEqual(cnt(st, 'mq-rod'), n / 10); assert.strictEqual(cnt(st, 'mq-one'), 0); it.cards.forEach(c => assert.strictEqual(numOf(c) % 10, 0)); return [n, numOf]; },
  bytens: (it, st) => { const t = svgTexts(st), at = t.indexOf('?'), row = it.m.row; assert.ok(row.every((v, i) => v % 10 === 0 && v >= 10 && v <= 100 && (!i || v === row[i - 1] + 10)), 'counting by tens: ' + row); same(t, row.map((v, i) => (i === at ? '?' : String(v))));
    assert.strictEqual(at, it.m.next ? row.length - 1 : 1); assert.strictEqual(it.prompt[0].k, it.m.next ? 'new_spy_pat_q' : 'new_nlr_hiding'); it.cards.forEach(c => assert.ok(numOf(c) % 10 === 0 && (numOf(c) === row[at] || !row.includes(numOf(c))))); return [at ? row[at - 1] + 10 : row[1] - 10, numOf]; },
  cmp100: it => { const f = it.skill === 'cmpblocks' ? c => { assert.strictEqual(blocksOf(c.html), +svgTexts(c.html)[0], 'the blocks show the numeral above them'); return blocksOf(c.html); } : numOf, v = it.cards.map(f), big = it.prompt[0].k === 'new_nn_cmp_greater';
    assert.strictEqual(v.length, 2); assert.ok(v.every(x => x >= 10 && x <= 99)); assert.notStrictEqual(Math.floor(v[0] / 10), Math.floor(v[1] / 10), 'the tens differ, as the clue says'); assert.strictEqual(big, it.m.big); return [big ? Math.max(...v) : Math.min(...v), f]; },
  graphcount: (it, st) => { const rows = graphOf(st), hl = rows.filter(r => r.hl); assert.strictEqual(rows.length, 3); assert.strictEqual(hl.length, 1, 'one row is lit'); assert.strictEqual(new Set(rows.map(r => r.pic)).size, 3); assert.strictEqual(hl[0].n, it.m.n); return [hl[0].n, numOf]; },
  graphmost: (it, st) => { const rows = graphOf(st), ns = rows.map(r => r.n), most = it.prompt[0].k === 'new_nn_g_most', want = most ? Math.max(...ns) : Math.min(...ns); assert.strictEqual(rows.length, 3); assert.strictEqual(new Set(ns).size, 3, 'never a tie'); assert.strictEqual(most, it.m.most); assert.ok(rows.every(r => !r.hl));
    assert.strictEqual(want, it.m.n); return [rows.find(r => r.n === want).pic, c => imgs(c.html)[0]]; },
  compose: (it, st) => { const id = /class="mq-join" data-join="(\w+)"/.exec(st)[1], res = JOINS[id], all = it.cards.map(c => shapeOf(c.html)); assert.strictEqual(id, it.m.join); assert.ok(res); assert.ok(cnt(st, 'mq-pc') >= 2); assert.ok(!(all.includes('square') && all.includes('rectangle')) || !['square', 'rectangle'].includes(res), 'a square is never the wrong answer for a rectangle'); return [res, c => shapeOf(c.html)]; },
  halves: it => { const half = ['nw_halves', 'nw_half'].includes(it.prompt[it.prompt.length - 1].k), shade = it.skill === 'shade', parts = half ? 2 : 4; assert.strictEqual(parts, it.m.parts); if (shade) assert.strictEqual(it.prompt[1].k, 'num_1');
    const cuts = it.cards.map(c => cutOf(c.html)); cuts.forEach((k, i) => { assert.strictEqual(k.sh > 0, shade); if (shade && k.eq && !it.cards[i].ok) assert.notStrictEqual(k.sh / k.parts, 1 / parts, 'no wrong card has the same amount colored'); });
    return [`${parts} equal ${shade ? 1 : 0}`, c => { const k = cutOf(c.html); return `${k.parts} ${k.eq ? 'equal' : 'unequal'} ${k.sh}`; }]; },
  oclock: clockPick(true), half: clockPick(true), set: clockPick(true), readhour: clockPick(false), match: clockPick(false),
  coinfind: it => { const k = it.m.coin; assert.strictEqual(it.prompt[1].k, 'nm_' + k); it.cards.forEach(c => assert.strictEqual(centsOf(c.html), coinLabels(c.html), 'the value written on the coin')); return [k, c => /data-coin="(\w+)"/.exec(c.html)[1]]; },
  coinval: (it, st) => { const v = { penny: 1, nickel: 5, dime: 10, quarter: 25 }[it.m.coin]; assert.strictEqual(centsOf(st), v); assert.strictEqual(coinLabels(st), v); assert.strictEqual(cnt(st, 'mq-coin'), 1); return [v, numOf]; },
  coinsum: (it, st) => { const v = centsOf(st), vs = [...st.matchAll(/data-c="(\d+)"/g)].map(m => +m[1]); assert.strictEqual(v, it.m.v); assert.ok(v <= 50 && vs.length >= 2 && vs.length <= 5); same(vs, vs.slice().sort((a, b) => b - a), 'the biggest coin first');
    let run = 0; same(svgTexts(st).filter(t => !/¢/.test(t)).map(Number), vs.map(x => (run += x)), 'the running totals for the clue'); assert.strictEqual(cnt(st, 'mq-hid'), vs.length); return [v, numOf]; },
  pay: it => { const v = it.m.v; same(it.prompt.slice(1).map(x => x.k), kit.api.moneyParts(v).map(x => x.k), 'the amount that is said'); it.cards.forEach(c => { assert.strictEqual(centsOf(c.html), coinLabels(c.html)); assert.ok(centsOf(c.html) <= 50); }); return [v, c => centsOf(c.html)]; },
  barmore: (it, st) => { const [a, b] = barsOf(st); assert.strictEqual(a, it.m.a); assert.strictEqual(b, it.m.b); assert.ok(a > b && b >= 1 && a <= 20); same(it.prompt.map(x => x.k), ['new_nn_bar_top', 'num_' + a, 'new_nn_bar_bottom', 'num_' + b, 'new_nn_bar_more']); return [a - b, numOf]; },
};
Object.assign(VERIFY.amm, { cmpblocks: VERIFY.amm.cmp100, shade: VERIFY.amm.halves });
/* ----- the other question forms of the Math Trail's weeks ----- */
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const pk = (it, a, b) => it.prompt.slice(a, b).map(x => x.k), NPk = v => kit.api.numParts(v).map(x => x.k), MPk = v => kit.api.moneyParts(v).map(x => x.k), eqk = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* the number, the amount of money or the time that a run of spoken parts says: found by saying every candidate again */
const numSaid = keys => { const v = range(0, 100).find(x => eqk(NPk(x), keys)); assert.ok(v != null, 'a number is said: ' + keys); return v; };
const centsSaid = keys => { const v = range(1, 99).find(x => eqk(MPk(x), keys)); assert.ok(v != null, 'an amount is said: ' + keys); return v; };
const timeKeys = (h, m) => (m === 0 ? ['cd_h_' + h] : m === 30 ? ['cd_half_' + h] : ['num_' + h].concat(m < 10 ? ['cd_oh'] : [], NPk(m)));
const timeSaidIn = keys => { for (let h = 1; h <= 12; h++) for (let m = 0; m < 60; m += 5) if (eqk(timeKeys(h, m), keys)) return h + ':' + m; assert.fail('a time is said: ' + keys); };
const ynOf = c => /class="mq-yn" data-yn="(\w+)"/.exec(c.html)[1];
/* "Is this right?": what is true is worked out from the drawing, what is claimed from the words that are said */
const isRight = (it, truth, claim) => { assert.strictEqual(it.prompt[it.prompt.length - 1].k, 'new_am_mt_right_q'); assert.strictEqual(it.cards.length, 2); same(it.cards.map(ynOf).sort(), ['no', 'yes']); assert.ok(/right\?$/.test(it.caption));
  assert.strictEqual(it.m.truth, truth, 'what is true'); assert.strictEqual(it.m.claim, claim, 'what is claimed'); return [truth === claim ? 'yes' : 'no', ynOf]; };
const thatNum = (it, truth) => { assert.strictEqual(it.prompt[0].k, 'new_nn_that_is'); return isRight(it, truth, numSaid(pk(it, 1, -1))); };
const eqParts = st => { const m = /^(\d+) ([+−]) (\d+) = (\d+|\?)$/.exec(eqOf(st)); assert.ok(m, 'a sum: ' + eqOf(st)); return { a: +m[1], sub: m[2] !== '+', k: +m[3], v: m[4] === '?' ? '?' : +m[4] }; };
/* a sum that is claimed, above its picture: pic(st, a, k, sub) checks that the picture shows a and k */
const sumRightOf = pic => (it, st) => { const { a, sub, k, v } = eqParts(st), n = sub ? a - k : a + k; pic(st, a, k, sub); same(pk(it, 0, -1), ['num_' + a, sub ? 'nw_minus' : 'nw_plus', 'num_' + k, 'nw_equals', 'num_' + v]); assert.ok(n >= 0 && n <= 20 && v >= 0 && v <= 20 && Math.abs(v - n) <= 1); return isRight(it, n, v); };
const sumAsked = (it, st) => { const e = eqParts(st); assert.strictEqual(e.v, '?'); same(pk(it), ['num_' + e.a, e.sub ? 'nw_minus' : 'nw_plus', 'num_' + e.k, 'nw_equals', 'nw_what']); return e; };
/* two groups of things side by side: the gap between them is wider than the gaps inside them */
const twoGroups = st => { const xs = [...String(st).matchAll(/<image[^>]*x="([0-9.]+)"/g)].map(m => +m[1]), u = [...new Set(xs)].sort((p, q) => p - q); let cut = null; for (let i = 1; i < u.length; i++) if (u[i] - u[i - 1] > 100) { assert.strictEqual(cut, null, 'one gap'); cut = u[i]; }
  assert.ok(cut != null, 'two groups'); return [xs.filter(x => x < cut).length, xs.filter(x => x >= cut).length]; };
const crossedObs = (st, a, k) => { assert.strictEqual(cnt(st, 'mq-ob mq-x'), k); assert.strictEqual(cnt(st, 'mq-cross'), k); assert.strictEqual(cnt(st, 'mq-ob'), a - k); };
const lineOf = st => ({ from: +/class="mq-start" data-n="(\d+)"/.exec(st)[1], hops: [...st.matchAll(/class="mq-hop( mq-hid)?" d="M([0-9.]+) 60Q[0-9.]+ 6 ([0-9.]+) 60"/g)].map(m => Math.sign(+m[3] - +m[2])) });
const hopsShow = hid => (st, a, k, sub) => { const l = lineOf(st); assert.strictEqual(l.from, a); assert.strictEqual(l.hops.length, k); assert.ok(l.hops.every(d => d === (sub ? -1 : 1))); assert.strictEqual(/class="mq-hop mq-hid"/.test(st), hid); };
const partsRightOf = bar => (it, st) => { const t = svgTexts(st).map(Number), [v, a, b] = t; assert.strictEqual(t.length, 3); if (bar) same(barsOf(st), [a, b]); same(pk(it, 0, -1), ['num_' + a, 'mt_and', 'num_' + b, 'mt_makes', 'num_' + v]); assert.ok(a >= 1 && b >= 1 && a + b <= 20 && v > Math.max(a, b)); return isRight(it, a + b, v); };
const lenOf = (html, ruler) => { const m = /class="mq-thing" data-thing="(\w+)" data-len="(\d+)"/.exec(html), n = +m[2];
  if (!ruler) assert.strictEqual(cnt(html, 'mq-cube'), n, 'as many cubes as it is long'); else { const x = /data-x0="([0-9.]+)" data-x1="([0-9.]+)"/.exec(html), tick = k => +new RegExp(`class="mq-tick" data-n="${k}" d="M([0-9.]+) `).exec(html)[1]; assert.strictEqual(+x[1], tick(0), 'it starts at zero'); assert.strictEqual(+x[2], tick(n), 'it ends at the number'); }
  return n; };
const measureRightOf = ruler => (it, st) => { same(pk(it, 1, -1), [ruler ? 'new_nn_cm' : 'new_nn_cubes']); return isRight(it, lenOf(st, ruler), +it.prompt[0].k.slice(4)); };
const vbOf = html => /viewBox="0 0 ([0-9.]+) /.exec(html)[1];
const whichLong = ruler => it => { same(pk(it), ['new_spy_which_is', 'num_' + it.m.n, ruler ? 'new_nn_cm' : 'new_nn_cubes']); assert.strictEqual(new Set(it.cards.map(c => vbOf(c.html))).size, 1, 'every card has the same scale'); assert.ok(/mq-rows/.test(it.cls)); return [+it.prompt[1].k.slice(4), c => lenOf(c.html, ruler)]; };
const period = s => { let p = 1; while (p < s.length && !s.every((x, i) => i < p || x === s[i - p])) p++; return p; };
const patOf = read => (it, st) => { const s = read(st), u = it.m.unit.length, p = period(s); assert.strictEqual(p, u, 'the part that repeats can be seen: ' + s.join(', ')); assert.ok(s.length >= 2 * u - 1 && s.length >= 4); assert.ok(svgTexts(st).includes('?'));
  assert.strictEqual(it.prompt[0].k, 'new_spy_pat_q'); return [String(s[s.length - p]), c => String(read(c.html)[0])]; };
const oneOdd = (it, is) => { const v = it.cards.map(is), n = x => v.filter(y => y === x).length; assert.strictEqual(it.cards.length, 4); same(v.map(n).sort(), [1, 3, 3, 3], 'three alike and one different: ' + v); assert.strictEqual(it.prompt[0].k, 'new_spy_sort_q'); return [1, c => n(is(c))]; };
const exprVal = c => { const m = /^(\d+) ([+−]) (\d+)$/.exec(text(c.html)); assert.ok(m, 'a sum on the card: ' + text(c.html)); const v = m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3]; assert.ok(v >= 1 && v <= 20 && +m[1] <= 20); return v; };
const nearOf = (lo, hi) => (it, st) => { const { x, how } = it.m, t = svgTexts(st), n = how === 'b' ? x - 1 : x + 1; same(t, how === 'a' ? [String(x), '?'] : how === 'b' ? ['?', String(x)] : [String(x), '?', String(x + 2)]);
  same(pk(it), how === 'a' ? ['new_nlr_after'].concat(NPk(x)) : how === 'b' ? ['new_nlr_before'].concat(NPk(x)) : ['new_nlr_between'].concat(NPk(x), ['mt_and'], NPk(x + 2))); assert.ok(n >= lo - 1 && n <= hi && x >= lo && x <= hi); return [n, numOf]; };
const cupOf = (it, st) => { const a = cnt(st, 'mq-dot'), w = +it.prompt[0].k.slice(4); same(pk(it, 1), ['new_mt_hide_lead', 'new_mt_hide_q']); assert.ok(/class="mq-cup"/.test(st)); same(svgTexts(st), ['?', String(a)], 'the clue writes how many can be seen'); assert.ok(a >= 1 && w - a >= 1 && w - a <= 10 && w <= 20); return [w - a, numOf]; };
const frameSumOf = (it, st) => { const e = sumAsked(it, st); if (e.sub) { assert.strictEqual(cnt(st, 'mq-dot'), e.a - e.k, 'the counters that stay'); assert.strictEqual(cnt(st, 'mq-dot mq-x'), e.k, 'the counters that are crossed out'); assert.strictEqual(cnt(st, 'mq-cross'), e.k); assert.ok(e.a - e.k >= 1); }
  else { assert.strictEqual(cnt(st, 'mq-dot'), e.a); assert.strictEqual(cnt(st, 'mq-dot mq-b'), e.k); assert.ok(e.a + e.k <= 10); } return [e.sub ? e.a - e.k : e.a + e.k, numOf]; };
const ORDK = { sw_w_first: 1, new_nlr_second: 2, nw_third: 3, nw_fourth: 4 };
const joinOf = c => JOINS[/class="mq-join" data-join="(\w+)"/.exec(c.html)[1]];
const joinPickOf = spy => (it, st) => { const res = spy ? it.prompt[1].k.replace('spy_', '') : shapeOf(st), all = it.cards.map(joinOf); assert.strictEqual(res, it.m.shape); assert.strictEqual(new Set(all).size, all.length, 'every card makes another shape'); assert.ok(!(all.includes('square') && all.includes('rectangle')), 'a square and a rectangle are never both offered');
  assert.strictEqual(it.prompt[0].k, spy ? 'spy_find' : 'spy_same_q'); return [res, joinOf]; };
const clockRightOf = (it, st) => { assert.strictEqual(it.prompt[0].k, 'cd_this'); const t = clockOf(st), [h, m] = t.split(':').map(Number); assert.ok(h >= 1 && h <= 12 && (m === 0 || m === 30)); return isRight(it, h + '_' + m, timeSaidIn(pk(it, 1, -1)).replace(':', '_')); };
const modelOf = c => (/mq-chart/.test(c.html) ? ['chart', +/data-t="(\d)" data-u="(\d)"/.exec(c.html)[1] * 10 + +/data-t="(\d)" data-u="(\d)"/.exec(c.html)[2]] : /mq-rod|mq-one/.test(c.html) ? ['blocks', blocksOf(c.html)] : /mq-dot/.test(c.html) ? ['frames', cnt(c.html, 'mq-dot')] : ['numeral', numOf(c)]);
const minutes = c => { const [h, m] = clockOf(c.html).split(':').map(Number); assert.ok(h >= 1 && h <= 11, 'both times are in the same half of the day, before twelve'); return h * 60 + m; };
Object.assign(VERIFY.amm, {
  tfshow: (it, st) => { const n = +text(st); same(pk(it), ['spy_which_shows', 'num_' + n]); return [n, c => cnt(c.html, 'mq-dot')]; },
  near10: nearOf(1, 10), after100: nearOf(21, 99),
  blocksright: (it, st) => thatNum(it, blocksOf(st)), rodsright: (it, st) => { assert.strictEqual(cnt(st, 'mq-one'), 0); assert.strictEqual(it.m.claim % 10, 0); return thatNum(it, blocksOf(st)); },
  graphright: (it, st) => { const hl = graphOf(st).filter(r => r.hl); assert.strictEqual(hl.length, 1, 'one row is lit'); return thatNum(it, hl[0].n); },
  make10: (it, st) => { const a = cnt(st, 'mq-dot'); same(pk(it), ['num_' + a, 'mt_q10']); assert.strictEqual((st.match(/fill="#fff" stroke/g) || []).length, 10, 'a ten frame'); assert.ok(a >= 1 && a <= 9); return [10 - a, numOf]; },
  cup10: cupOf, cup20: cupOf, barright: partsRightOf(true),
  addframe: frameSumOf, subframe: frameSumOf, sub20frame: frameSumOf,
  subright: sumRightOf(crossedObs), sub20right: sumRightOf(crossedObs),
  eqright10: sumRightOf(hopsShow(true)), add20right: sumRightOf(hopsShow(false)),
  famright: sumRightOf((st, a, k, sub) => { const f = svgTexts(st).map(Number).sort((p, q) => p - q); assert.strictEqual(f.length, 3); assert.strictEqual(f[0] + f[1], f[2], 'the bond is a family'); same([a, k, sub ? a - k : a + k].sort((p, q) => p - q), f, 'the fact is one of the family'); }),
  ordshape: (it, st) => { const line = shapesIn(st), pos = it.prompt[1].k === 'new_nlr_last' ? line.length : ORDK[it.prompt[1].k]; assert.strictEqual(it.prompt[0].k, 'new_spy_which_is'); assert.ok(line.length === 4 || line.length === 5); assert.strictEqual(new Set(line.map(x => x.split(' ')[0])).size, line.length, 'every shape in the line is different');
    if (it.prompt[1].k === 'nw_fourth') assert.strictEqual(line.length, 5, 'fourth is never also the last'); assert.ok(st.indexOf('<path') < st.indexOf('data-shape'), 'the flag is at the front of the line'); return [line[pos - 1], c => shapesIn(c.html)[0]]; },
  ordright: (it, st) => { const i = +/class="mq-pick" data-i="(\d)"/.exec(st)[1], n = imgs(st).length; assert.strictEqual((st.match(/class="mq-pick"/g) || []).length, 1, 'one in the line is lit'); assert.strictEqual(it.prompt[0].k, 'new_spy_this_is'); assert.ok(i < n && (n === 4 || n === 5));
    assert.ok(st.indexOf('<path') < st.indexOf('<image'), 'the flag is at the front of the line'); return isRight(it, i + 1, ORDK[it.prompt[1].k]); },
  sidesn: (it, st) => { const s = shapeOf(st), k = it.prompt[0].k; assert.ok(k === 'spy_hm_sides' || k === 'spy_hm_corners'); assert.ok(SIDES[s] >= 3); assert.strictEqual(cnt(st, 'mq-mark mq-hid'), SIDES[s], 'the clue marks each one'); return [SIDES[s], numOf]; },
  sameshape: (it, st) => VERIFY.aml.sameshape(it, st),
  shapeodd: it => { const all = it.cards.map(c => shapeOf(c.html)); assert.ok(!(all.includes('square') && all.includes('rectangle')), 'a square is a rectangle too: never told apart here'); return oneOdd(it, c => shapeOf(c.html)); },
  patpic: patOf(html => imgs(html)), patnum: patOf(html => (/<svg/.test(html) ? svgTexts(html).filter(t => t !== '?') : [text(html)])),
  moreframe: it => { const f = c => cnt(c.html, 'mq-dot'), v = it.cards.map(f), more = it.prompt[0].k === 'new_am_ls_more_q'; assert.ok(more || it.prompt[0].k === 'new_am_ls_fewer_q'); assert.strictEqual(new Set(v).size, v.length, 'never a tie'); return [more ? Math.max(...v) : Math.min(...v), f]; },
  moreright: (it, st) => { const rows = st.split('<svg').slice(1).map(r => cnt(r, 'mq-ob')), w = { new_snk_morethan: 'more', new_snk_fewerthan: 'fewer' }[it.prompt[1].k]; assert.strictEqual(rows.length, 2); assert.notStrictEqual(rows[0], rows[1]); same(pk(it, 0, 1).concat(pk(it, 2, 3)), ['num_' + rows[0], 'num_' + rows[1]]);
    assert.strictEqual((st.match(/xMinYMid/g) || []).length, 2, 'both rows start at the left edge'); return isRight(it, rows[0] > rows[1] ? 'more' : 'fewer', w); },
  story: (it, st) => { const p = imgs(st), kinds = [...new Set(p)], [a, b] = twoGroups(st); assert.strictEqual(kinds.length, 2, 'two kinds of things'); same([p.filter(x => x === p[0]).length, p.filter(x => x !== p[0]).length], [a, b], 'each group is one kind'); assert.strictEqual(it.prompt[0].k, 'snk_hm_all'); assert.ok(a + b <= 10); return [a + b, numOf]; },
  need: (it, st) => { const w = cnt(st, 'mq-slot'), a = cnt(st, 'mq-ob'); same(pk(it), ['snk_need', 'num_' + w, 'snk_have', 'num_' + a, 'snk_hm_more']); assert.ok(a >= 1 && a < w && w <= 10); return [w - a, numOf]; },
  teenfind: it => { const n = +it.prompt[1].k.slice(4); assert.strictEqual(it.prompt[0].k, 'new_nn_find'); assert.ok(n >= 11 && n <= 19); return [n, numOf]; },
  find100: it => { const n = numSaid(pk(it, 1)); assert.strictEqual(it.prompt[0].k, 'new_nn_find'); assert.ok(n >= 20 && n <= 99); return [n, numOf]; },
  hide20: (it, st) => { const n = +/class="mq-gap" data-n="(\d+)"/.exec(st)[1], t = svgTexts(st); same(t, range(0, t.length - 1).map(i => (i === n ? '?' : String(i))), 'the line counts on, with one number left out'); assert.ok(t.length === 11 || t.length === 21); assert.ok(n >= 1 && n < t.length - 1); assert.strictEqual(it.prompt[0].k, 'new_nlr_hiding'); return [n, numOf]; },
  add20obj: (it, st) => { const [a, b] = twoGroups(st); assert.ok(a + b >= 11 && a + b <= 20 && b >= 1); assert.strictEqual(it.prompt[0].k, 'snk_hm_all'); return [a + b, numOf]; },
  maketenshow: (it, st) => { const m = /^(\d+) \+ (\d+)$/.exec(text(st)); same(pk(it), ['spy_which_shows', 'num_' + m[1], 'nw_plus', 'num_' + m[2]]); assert.ok(+m[1] < 10 && +m[1] + +m[2] > 10); return [`${m[1]}+${m[2]}`, c => `${cnt(c.html, 'mq-dot')}+${cnt(c.html, 'mq-dot mq-b')}`]; },
  barshow: (it, st) => { const [a, b] = twoGroups(st); same(pk(it), ['spy_which_shows', 'num_' + a, 'mt_and', 'num_' + b]); return [`${a}+${b}`, c => { const [x, y] = barsOf(c.html); same(svgTexts(c.html), [x + y, x, y].map(String), 'the bar is labelled with its own numbers'); return `${x}+${y}`; }]; },
  cubeshow: whichLong(false), rulershow: whichLong(true), rulerright: measureRightOf(true),
  longer: it => { const f = c => lenOf(c.html), v = it.cards.map(f), w = it.prompt[1].k; assert.strictEqual(it.prompt[0].k, 'new_spy_which_is'); assert.ok(w === 'new_spy_longer' || w === 'new_spy_shorter'); assert.strictEqual(v.length, 2); assert.notStrictEqual(v[0], v[1]); assert.strictEqual(new Set(it.cards.map(c => vbOf(c.html))).size, 1, 'both have the same scale');
    assert.ok(/mq-rows/.test(it.cls) && it.cards.every(c => /xMinYMid/.test(c.html)), 'both start at the left edge'); return [w === 'new_spy_longer' ? Math.max(...v) : Math.min(...v), f]; },
  sumshow: (it, st) => { const n = +text(st); same(pk(it), ['spy_which_shows', 'num_' + n]); return [n, exprVal]; },
  cmpsum: it => { const v = it.cards.map(exprVal); assert.strictEqual(v.length, 2); assert.notStrictEqual(v[0], v[1]); assert.strictEqual(it.prompt[0].k, 'new_nlr_which_more'); return [Math.max(...v), exprVal]; },
  sumodd: it => oneOdd(it, exprVal),
  famodd: (it, st) => { const f = svgTexts(st).map(Number).sort((p, q) => p - q); assert.strictEqual(f[0] + f[1], f[2]); assert.notStrictEqual(f[0], f[1]);
    const fam = c => { const m = /^(\d+) ([+−]) (\d+) = (\d+)$/.exec(text(c.html)); assert.ok(m); assert.strictEqual(m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3], +m[4], 'every fact on a card is true'); return eqk([+m[1], +m[3], +m[4]].sort((p, q) => p - q), f) ? 'in' : 'out'; };
    return oneOdd(it, fam); },
  missline: (it, st) => { const m = /^(\d+) \+ \? = (\d+)$/.exec(eqOf(st)), a = +m[1], w = +m[2], l = lineOf(st); assert.strictEqual(l.from, a); assert.strictEqual(l.hops.length, w - a, 'the hops are the missing number'); assert.ok(l.hops.every(d => d === 1)); assert.ok(new RegExp(`class="mq-mark" data-n="${w}"`).test(st), 'the end is ringed');
    same(pk(it), ['num_' + a, 'nw_plus', 'nw_what', 'nw_equals', 'num_' + w]); return [w - a, numOf]; },
  misseq: (it, st) => { const t = text(st), s = /^\? − (\d+) = (\d+)$/.exec(t), e = /^(\d+) = (\d+) \+ \?$/.exec(t); assert.ok(s || e, t); assert.strictEqual(it.prompt[0].k, 'mt_eq_q'); const n = s ? +s[1] + +s[2] : +e[1] - +e[2]; assert.ok(n >= 1 && n <= 20); return [n, numOf]; },
  tenrows: (it, st) => { const n = cnt(st, 'mq-ob'); assert.ok(n % 10 === 0 && n >= 20 && n <= 60); it.cards.forEach(c => assert.strictEqual(numOf(c) % 10, 0)); return [n, numOf]; },
  graphall: (it, st) => { const rows = graphOf(st), n = rows.reduce((s, r) => s + r.n, 0); assert.strictEqual(rows.length, 3); assert.strictEqual(new Set(rows.map(r => r.pic)).size, 3); assert.ok(rows.every(r => !r.hl && r.n >= 1)); assert.strictEqual(it.prompt[0].k, 'snk_hm_all'); assert.ok(n <= 20); return [n, numOf]; },
  composesame: joinPickOf(false), composespy: joinPickOf(true),
  equal: (it, st) => { const k = cutOf(st); assert.strictEqual(it.prompt[0].k, 'spy_sameparts'); assert.ok(k.parts === 2 || k.parts === 4); same(it.cards.map(ynOf).sort(), ['no', 'yes']); const why = it.hint3.map(x => x.k).join(); assert.strictEqual(why, k.eq ? (k.parts === 2 ? 'nw_halves' : 'new_am_mt_quarters') : 'spy_notequal', 'what Ollie says about the parts'); return [k.eq ? 'yes' : 'no', ynOf]; },
  tenschart: (it, st) => { const m = /class="mq-chart" data-t="(\d)" data-u="(\d)"/.exec(st), t = +m[1], u = +m[2]; same(svgTexts(st), [String(t), String(u)]); same(pk(it), NPk(t).concat(['nlr_tens', 'mt_and'], NPk(u), ['nlr_ones', 'mt_makes', 'nw_what'])); assert.ok(t >= 2 && u >= 2); return [t * 10 + u, numOf]; },
  modelodd: it => { const ms = it.cards.map(modelOf), n = v => ms.filter(x => x[1] === v).length, three = ms.filter(x => n(x[1]) === 3); assert.strictEqual(new Set(three.map(x => x[0])).size, 3, 'the same number is shown in three different ways'); return oneOdd(it, c => modelOf(c)[1]); },
  halfright: clockRightOf, digright: clockRightOf,
  halfany: it => { same(pk(it), ['spy_which_shows', 'cd_halfpast']); const t = it.cards.map(c => clockOf(c.html)); assert.strictEqual(new Set(t).size, t.length); return [30, c => +clockOf(c.html).split(':')[1]]; },
  digsay: it => { assert.strictEqual(it.prompt[0].k, 'spy_which_shows'); it.cards.forEach(c => assert.ok(/mq-digital/.test(c.html))); return [timeSaidIn(pk(it, 1)), c => clockOf(c.html)]; },
  later: it => { const v = it.cards.map(minutes), late = it.prompt[0].k === 'cd_later_q'; assert.ok(late || it.prompt[0].k === 'cd_earlier_q'); assert.strictEqual(v.length, 2); assert.notStrictEqual(v[0], v[1]); assert.ok(v.every(x => x % 30 === 0)); assert.strictEqual(it.hint2[0].k, late ? 'new_cd_later_c' : 'new_cd_earlier_c'); return [late ? Math.max(...v) : Math.min(...v), minutes]; },
  setright: (it, st) => { const d = /class="mq-digital" data-h="(\d+)" data-m="(\d+)"/.exec(st), dig = d[1] + ':' + d[2], face = clockOf(st.slice(st.indexOf('<g class="mq-clock"'))); assert.ok(st.indexOf('mq-digital') < st.indexOf('mq-clock')); assert.ok(svgTexts(st).includes(`${d[1]}:${+d[2] < 10 ? '0' + d[2] : d[2]}`));
    assert.strictEqual(timeSaidIn(pk(it, 0, -1)), dig, 'the time that is said is the time on the digital clock'); assert.ok(+d[2] === 0 || +d[2] === 30); return isRight(it, dig.replace(':', '_'), face.replace(':', '_')); },
  coinmore: it => { const v = it.cards.map(c => centsOf(c.html)); assert.strictEqual(v.length, 2); assert.notStrictEqual(v[0], v[1]); it.cards.forEach(c => { assert.strictEqual((c.html.match(/class="mq-coin"/g) || []).length, 1); assert.strictEqual(centsOf(c.html), coinLabels(c.html)); }); assert.strictEqual(it.prompt[0].k, 'new_nlr_which_more'); return [Math.max(...v), c => centsOf(c.html)]; },
  pursemore: it => { const v = it.cards.map(c => centsOf(c.html)); assert.strictEqual(v.length, 2); assert.notStrictEqual(v[0], v[1]); it.cards.forEach(c => { assert.strictEqual(centsOf(c.html), coinLabels(c.html)); assert.ok(centsOf(c.html) <= 50); }); assert.strictEqual(it.prompt[0].k, 'new_nlr_which_more'); return [Math.max(...v), c => centsOf(c.html)]; },
  payright: (it, st) => { const v = centsOf(st); assert.strictEqual(v, coinLabels(st)); assert.ok(v <= 50); assert.strictEqual(it.prompt[0].k, 'new_nn_that_is'); return isRight(it, v, centsSaid(pk(it, 1, -1))); },
  barmoreshow: it => { const d = +it.prompt[1].k.slice(4); same(pk(it), ['spy_which_shows', 'num_' + d, 'new_nn_bar_more_is']); return [d, c => { const [a, b] = barsOf(c.html); assert.ok(a > b && b >= 1); return a - b; }]; },
  barmoreright: (it, st) => { const [a, b] = barsOf(st); assert.ok(a > b && b >= 1); same(pk(it, 1, -1), ['new_nn_bar_more_is']); return isRight(it, a - b, +it.prompt[0].k.slice(4)); },
  buy2: (it, st) => { const v = [...st.matchAll(/class="mq-priced" data-c="(\d+)"/g)].map(m => +m[1]); assert.strictEqual(v.length, 2); same(svgTexts(st), v.map(x => x + '¢'), 'the price tags'); assert.strictEqual(new Set(imgs(st)).size, 2); same(pk(it), ['snk_first'].concat(MPk(v[0]), ['snk_second'], MPk(v[1]), ['snk_hm_total']));
    assert.ok(v[0] + v[1] <= 20 && v.every(x => x >= 2 && x <= 10)); return [v[0] + v[1], numOf]; },
  needbar: (it, st) => { const [w, a] = barsOf(st); assert.ok(w > a && a >= 1 && w <= 20); same(pk(it), ['snk_need', 'num_' + w, 'snk_have', 'num_' + a, 'snk_hm_more']); return [w - a, numOf]; },
  coinodd: it => { it.cards.forEach(c => { assert.strictEqual(centsOf(c.html), coinLabels(c.html)); const n = (c.html.match(/class="mq-coin"/g) || []).length; assert.ok(n >= 1 && n <= 6); }); return oneOdd(it, c => centsOf(c.html)); },
});
const NUMERIC = { aml: ['c5', 'glance', 'c10', 'frame10', 'c20', 'frames20', 'between', 'between20', 'next', 'find', 'parts5', 'parts10', 'bond5', 'bond10', 'add', 'addline', 'sub', 'subline', 'sides'],
  amm: ['tf', 'bondw', 'bondp', 'bond20', 'addobj', 'tenobj', 'add10', 'sub10', 'add20', 'sub20', 'bridge', 'subobj', 'sub20obj', 'teen', 'c20', 'near20', 'maketen', 'barw', 'barp', 'barmore', 'cubes', 'ruler', 'missing', 'graphcount',
    'near10', 'make10', 'cup10', 'cup20', 'addframe', 'subframe', 'sub20frame', 'sidesn', 'story', 'need', 'hide20', 'add20obj', 'missline', 'misseq', 'graphall', 'needbar'] };
const ODD = ['odd', 'shapeodd', 'sumodd', 'famodd', 'modelodd', 'coinodd'];
/* ----- the hands-on forms (LG.aq.build, order, sort; js/aq.js): checked by their own rules. Each checker reads what is asked from the spoken
   parts and what each thing is from its drawing, then checks the item against that: a frame is checked against the number that is asked;
   the cards of an order go smallest first (each card fits only the place of its value); every token of a sort belongs to its bin. ----- */
const HXB = (it, n, have, size) => { assert.strictEqual(it.n, n, 'the frame is checked against the number that is asked (' + n + ')'); assert.strictEqual(it.have, have, 'the counters already there');
  assert.strictEqual(it.size, size, 'a frame of ' + size); assert.ok(have >= 0 && have < n && n <= size, 'something is left to put in');
  const b = it.board(); assert.strictEqual((b.match(/class="hx-cell[ "]/g) || []).length, size, 'the boxes drawn'); assert.strictEqual(cnt(b, 'hx-cell hx-on hx-lock'), have, 'the counters that are there are drawn, and stay'); };
const hxSaid = it => it.prompt.map(x => x.k);
const hxN = k => { assert.ok(/^num_\d+$/.test(k), 'a number is said: ' + k); return +k.slice(4); };
/* "Show 7." (and "Show 9 plus 4."): the number on the frame is the number that is said */
const hxShow = (lo, hi, size) => it => { const k = hxSaid(it); assert.strictEqual(k[0], 'mt_show'); if (k.length === 2) { const n = hxN(k[1]); assert.ok(n >= lo && n <= hi); return HXB(it, n, 0, size); }
  same(k.slice(2, 3), ['nw_plus']); const a = hxN(k[1]), b = hxN(k[3]); assert.ok(a + b >= lo && a + b <= hi && b >= 1); HXB(it, a + b, a, size); };
const hxNum = t => { const v = +text(t.html); assert.ok(Number.isInteger(v), 'a numeral card: ' + t.html); return v; };
/* the cards and their places: sorted by what each card IS (read from its drawing), card i goes in place i, and only there */
const HXO = (it, val, lo, hi) => { const vs = it.toks.map(val), up = vs.slice().sort((a, b) => a - b); assert.strictEqual(it.hx, 'order'); assert.ok(vs.length === 3 || vs.length === 4, '3 or 4 cards');
  assert.strictEqual(new Set(vs).size, vs.length, 'no two cards are the same: ' + vs); assert.strictEqual(it.zones.length, vs.length); assert.ok(up[0] >= lo && up[up.length - 1] <= hi, 'in range: ' + up);
  it.toks.forEach((t, i) => same(t.fits, it.zones.filter((z, j) => up[j] === vs[i]).map(z => z.id), 'card ' + t.id + ' fits only its place, smallest first: ' + up)); return up; };
/* every token goes in one bin, the one its drawing says */
const HXS = (it, binOf) => { assert.strictEqual(it.hx, 'sort'); assert.ok(it.toks.length >= 4 && it.toks.length <= 6, '4 to 6 things'); assert.strictEqual(it.zones.length, 2, 'two bins');
  it.toks.forEach(t => same(t.fits, [binOf(t)], t.id + ' belongs in ' + binOf(t))); it.zones.forEach(z => assert.ok(it.toks.some(t => t.fits.includes(z.id)), 'something goes in ' + z.id)); };
const HXCOL = { '#ff5a5f': 'red', '#4d96ff': 'blue', '#3fc46a': 'green', '#ffc93d': 'yellow' };
Object.assign(VERIFY.aml, {
  build5: hxShow(1, 5, 5), build10: hxShow(1, 10, 10), build20: hxShow(11, 20, 20),
  buildon: it => { const k = hxSaid(it); same([k[0], k[2]], ['snk_need', 'snk_have']); const m = hxN(k[1]), a = hxN(k[3]); assert.ok(m <= 10); HXB(it, m, a, 10);
    const p = imgs(it.board()); assert.strictEqual(p.length, a + 1, 'the things that are there, and one on the pile'); assert.strictEqual(new Set(p).size, 1); },
  buildpart5: it => { const k = hxSaid(it); same(k.slice(1), ['mt_q5']); HXB(it, 5, hxN(k[0]), 5); }, buildpart10: it => { const k = hxSaid(it); same(k.slice(1), ['mt_q10']); HXB(it, 10, hxN(k[0]), 10); },
  ordnum5: it => { same(hxSaid(it), ['new_am_ls_order_q']); HXO(it, hxNum, 1, 5); }, ordnum10: it => { same(hxSaid(it), ['new_am_ls_order_q']); HXO(it, hxNum, 0, 10); }, ordnum20: it => { same(hxSaid(it), ['new_am_ls_order_q']); HXO(it, hxNum, 5, 20); },
  ordsize: it => { same(hxSaid(it), ['new_am_ls_order_q']); assert.strictEqual(new Set(it.toks.flatMap(t => imgs(t.html))).size, 1, 'one thing at different sizes'); const up = HXO(it, t => imgW(t.html)[0], 1, 100);
    assert.ok(up.every((x, i) => !i || up[i - 1] / x < 0.85), 'the sizes are clearly different: ' + up); },
  patgrow: it => { same(hxSaid(it), ['new_am_ls_grow_q']); const up = HXO(it, t => cnt(t.html, 'mq-cube'), 1, 10); assert.ok(up.every((x, i) => !i || x === up[i - 1] + 1), 'one more each time: ' + up);
    assert.strictEqual(new Set(it.toks.map(t => vbOf(t.html))).size, 1, 'the towers have the same scale'); },
  sortcolor: it => { same(hxSaid(it), ['new_am_ls_sort_q']); HXS(it, t => HXCOL[shapesIn(t.html)[0].split(' ')[1]]);
    it.zones.forEach(z => { const sh = it.toks.filter(t => t.fits[0] === z.id).map(t => shapeOf(t.html)); assert.strictEqual(new Set(sh).size, sh.length, 'in a bin every shape is different: only the color tells'); }); },
  sortshape: it => { same(hxSaid(it), ['new_am_ls_sort_q']); HXS(it, t => shapeOf(t.html)); assert.ok(!lsPair(it.zones[0].id, it.zones[1].id), 'never a square and a rectangle'); },
  sortsize: it => { same(hxSaid(it), ['new_am_ls_sort_q']); HXS(it, t => ({ 1: 'big', 0.5: 'small' }[lsScale(t.html)])); },
});
const hxBond = (lo, hi) => it => { const k = hxSaid(it); same([k[0], k[2], k[4]], ['new_nn_bar_whole', 'new_nn_bar_onepart', 'new_am_mt_add_part']); const w = hxN(k[1]), a = hxN(k[3]); assert.ok(w >= lo && w <= hi && w - a <= 10, 'a bond of ' + w);
  HXB(it, w, a, w > 10 ? 20 : 10); };
Object.assign(VERIFY.amm, {
  buildtf: hxShow(1, 10, 10), buildteen: hxShow(11, 19, 20), buildadd: hxShow(2, 10, 10),
  buildmaketen: it => { hxShow(11, 18, 20)(it); assert.ok(it.have < 10 && it.have >= it.n - it.have, 'the bigger number is there; the rest goes through ten'); },
  buildbond: hxBond(3, 10), buildbond20: hxBond(11, 20),
  ord20: it => { same(hxSaid(it), ['new_am_ls_order_q']); HXO(it, hxNum, 0, 20); }, ordnum100: it => { same(hxSaid(it), ['new_am_ls_order_q']); HXO(it, hxNum, 10, 99); },
  ordlen: it => { same(hxSaid(it), ['new_am_mt_short_first']); HXO(it, t => lenOf(t.html), 2, 8); assert.strictEqual(new Set(it.toks.map(t => vbOf(t.html))).size, 1, 'every length has the same scale');
    assert.strictEqual(new Set(it.toks.map(t => /data-thing="(\w+)"/.exec(t.html)[1])).size, 1, 'one kind of thing'); },
  ordtime: it => { same(hxSaid(it), ['new_am_mt_early_first']); HXO(it, t => minutes(t), 6 * 60, 11 * 60); it.toks.forEach(t => same(t.says.map(x => x.k), ['cd_this', 'cd_h_' + clockOf(t.html).split(':')[0]], 'what a clock says is its time')); },
  sortsides: it => { same(hxSaid(it), ['new_am_ls_sort_q']); HXS(it, t => 's' + SIDES[shapeOf(t.html)]); it.zones.forEach(z => same(z.hear.map(x => x.k), ['num_' + z.id.slice(1), 'spy_sides'], 'the bin says its sides')); },
  sortcmp: it => { const x = it.m.x; same(hxSaid(it), ['new_am_ls_sort_q']); HXS(it, t => { const v = hxNum(t); assert.notStrictEqual(v, x); return v > x ? 'more' : 'less'; });
    it.zones.forEach(z => { assert.ok(z.label.endsWith(' ' + x), 'the bin names its number'); same(z.hear.slice(1).map(y => y.k), kit.api.numParts(x).map(y => y.k)); }); },
  sortcoin: it => { same(hxSaid(it), ['new_am_ls_sort_q']); HXS(it, t => { assert.strictEqual(centsOf(t.html), coinLabels(t.html)); assert.strictEqual(cnt(t.html, 'mq-coin'), 1); return centsOf(t.html) >= 10 ? 'ten' : 'less'; }); },
});
   // "which one does not belong" always has four cards: three alike and one different
const lsJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'ls.json'), 'utf8'));
const trailJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'trail.json'), 'utf8'));
const WAS = { ls: { name: 'Little Steps', sub: 'Math: Beginner and Kindergarten', icon: 'ic_ls', col: '#ffb020', pos: [14, 30], per: 6, lands: ['Counting Corner', 'Compare Cove', 'Pattern Pond', 'Shape Garden'],
  titles: ['Counting to 5', 'Counting to 10', 'Counting to 20', 'Finding numbers', 'Number and how many', 'Number words', 'More, fewer, same', 'Still the same', 'Big, small, tall, short', 'Which number is more?', 'Odd one out', 'Before and after',
    'Patterns: AB', 'Patterns: ABC', 'Parts of 5', 'Parts of 10', 'Putting together', 'Taking away', 'Four shapes', 'Same shape', 'Sides and corners', 'Flat and solid', 'Where is it?', 'Big review'] },
  /* Math Trail as it was recorded: the same 36 weeks in the same order */
  mt: { name: 'Math Trail', sub: 'Math: 1st grade', icon: 'ic_mt', col: '#b79bff', pos: [36, 20], per: 9, lands: ['Number Meadow', 'Twenty Woods', 'Hundred Hills', 'Clock Tower Town'],
    titles: ['Numbers to 10', 'Number bonds to 10', 'Adding within 10', 'Subtracting within 10', 'First, second, third', 'What makes a shape', 'Patterns', 'More and fewer', 'Review: Number Meadow', 'Teen numbers', 'Numbers to 20', 'Adding within 20', 'Make a ten', 'Subtracting within 20', 'Bonds to 20', 'Bar models', 'Measuring with cubes', 'Review: Twenty Woods', 'Fact families', 'Missing numbers', 'Tens and ones', 'Counting by tens', 'Comparing to 100', 'Picture graphs', 'Putting shapes together', 'Halves and quarters', 'Review: Hundred Hills', 'O\'clock', 'Half past', 'Matching clocks', 'Setting the clock', 'Measuring with a ruler', 'Coins', 'Paying with coins', 'Bar models: how many more', 'Big review'] } };
for (const [tid, gid] of Object.entries(MATH)) {
  const t = T[tid], G = kit.games[gid], lv = 'K', NEW = G.newLines, clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', (CLIPS[tid] || tid) + '.json'), 'utf8')), W = WAS[tid];
  /* the trail is the one that was recorded: same place on the map, same lands, same steps in the same order with the same words */
  assert.ok(t.math && !t.soon); ['name', 'sub', 'icon', 'col', 'per'].forEach(k => assert.strictEqual(t[k], W[k], `${tid}.${k}`)); same(Array.from(t.pos), W.pos); same(t.lands.map(l => l[0]), W.lands);
  same(t.steps.map(s => s[0]), W.titles, tid + ': the steps and their order'); assert.strictEqual(t.lands.length * t.per, t.steps.length);
  const used = new Set();
  const POOL = {};   // how many different questions a skill has (the fewest of hard and easy), filled in below
  t.steps.forEach(([title, txt, pic], i) => { const where = `${tid} week ${i + 1}`;
    assert.strictEqual(title + (/[?!]$/.test(title) ? " " : "! ") + txt, trailJson[`new_tr_${tid}_${i + 1}`], where + ': the lesson line is the recorded one'); assert.ok(LG.audioPack[`new_tr_${tid}_${i + 1}`], where + ': the lesson line has its clip');
    assert.ok(typeof pic === 'function' && /<svg|<div/.test(pic()), where + ': a lesson diagram');
    daysOf(t.steps[i]).forEach(stops => { const n = stops.reduce((s, x) => s + x[3], 0); assert.ok(stops.length <= 4 && (WEEKS.includes(tid) ? n >= 10 && n <= 14 : n >= 6 && n <= 12), where + ': questions in a day (' + n + ')');
    stops.forEach(([g, l, ss, q, kind], k) => { assert.strictEqual(g, gid); assert.strictEqual(l, lv); assert.ok(q >= 2); ss.forEach(s => { assert.ok(G.skills[lv].some(x => x.id === s), where + ': skill ' + s); used.add(s); });
      assert.ok('cpa'.includes(kind) && kind.length === 1); if (k) assert.ok('cpa'.indexOf(kind) >= 'cpa'.indexOf(stops[k - 1][4]), where + ': objects, then pictures, then numbers'); }); }); });
  G.skills[lv].forEach(s => { assert.ok(used.has(s.id), `${tid}: skill ${s.id} is used by a step`); assert.ok(VERIFY[gid][s.id], `${gid}: the test can check skill ${s.id}`); assert.ok(s.label && LG.report.offline(gid, s.id).length > 20); });
  same(clips, Object.fromEntries(Object.keys(NEW).map(k => [`new_am_${tid}_${k}`, NEW[k]])), `${CLIPS[tid] || tid}.json lists exactly the trail's new lines`);
  Object.values(NEW).forEach(x => assert.ok(x.length <= 60, 'a new line stays short: ' + x));
  /* painted pictures: each use has its own list in the trail; all of them are pictures the owner is painting */
  const lists = t.pics, allowed = new Set(Object.values(lists).flatMap(x => (Array.isArray(x) ? x : Object.values(x).flat())));
  allowed.forEach(id => { assert.ok(PAINTED.includes(id), `${tid}: ${id} is in tools/map-art/math.json`); assert.ok(have(id), `${tid}: ${id} was built into games/img/map`); });
  const said = new Set(), seen = new Set();
  /* every spoken part has its clip: recorded, or listed for recording with the same words */
  const speak = (p, where) => { assert.ok(p.length, where + ': something is said'); keysOk(p, where); p.forEach(x => { said.add(x.k); if (x.k.startsWith(`new_am_${tid}_`)) assert.strictEqual(clips[x.k], x.t, where + ': ' + x.k + ' is listed');
    else if (x.k.startsWith('new_am_ls_')) assert.strictEqual(lsJson[x.k], x.t, where + ': ' + x.k + ' is a line Little Steps lists, with the same words');   // Math Trail says some of Little Steps' lines: listed once
    else if (x.k === 'new_am_mt_right_q') assert.strictEqual(x.t, 'Is this right?', where + ': the Math Trail\'s line, with the same words');   // Little Steps says this one line of the Math Trail: listed once, in amm.json
    else assert.ok(LG.audioPack[x.k], where + ': ' + x.k + ' is a recorded line'); }); };
  /* a hands-on question: its lines, its pictures, its facts (VERIFY), then it is played through: a wrong move bounces back and is a wrong
     tap; the right frame, or every thing in its place, is right once (G.check(it) has already checked its shape) */
  const hands = (it, sid, where) => {
    assert.ok(['build', 'order', 'sort'].includes(it.hx) && it.type === it.hx, where + ': a hands-on form'); assert.ok(/\baq\b/.test(it.cls) && /\bhx\b/.test(it.cls));
    assert.ok(it.caption && it.hint2Caption && it.hint3Caption && it.right().caption && it.desc, where + ': captions and words for the grown-up');
    same(it.hint2.slice(-it.prompt.length), it.prompt, where + ': the clue ends with the question again');
    const board = it.board(); imgs(board).forEach(id => { assert.ok(allowed.has(id), where + ': picture ' + id + ' is in the trail\'s lists'); seen.add(id); });
    const wrongs = it.hx === 'build' ? [it.wrong(it.n < it.size ? it.n + 1 : it.n - 1)] : it.toks.map(t => it.wrong(t));
    wrongs.forEach(w => assert.ok(w.caption, where + ': a caption for a wrong move'));
    [it.prompt, it.hint2, it.hint3, it.right().parts].concat(wrongs.map(w => w.parts)).forEach(p => speak(p, where));
    if (it.hx !== 'build') { it.toks.forEach(t => t.why.length && speak(t.why, where)); it.zones.forEach(z => z.hear && z.hear.length && speak(z.hear, where)); }
    VERIFY[gid][sid](it, board);
    const r = { right: 0, wrong: 0 }, api = { sfx() {}, armIdle() {}, right() { r.right++; }, wrong() { r.wrong++; } };
    if (it.hx === 'build') { const over = it.n < it.size; for (let i = it.have; i < it.n + (over ? 1 : -1); i++) it.tap('tray', api); it.tap('check', api);
      assert.ok(r.wrong === 1 && r.right === 0, where + ': one too many (or too few) is not right'); it.tap(over ? 'c' + it.n : 'tray', api); assert.strictEqual(it.count(), it.n); it.tap('check', api);
      assert.ok(r.right === 1 && r.wrong === 1, where + ': the frame with the number is right'); return; }
    it.toks.forEach(t => { const full = new Set(Object.values(it.st.at)), bad = it.zones.find(z => !t.fits.includes(z.id) && (z.cap == null || !full.has(z.id)));
      if (bad) { const w = r.wrong; assert.strictEqual(it.place(t.id, bad.id, it.hx === 'order' ? api : api), false); assert.strictEqual(r.wrong, w + 1, where + ': ' + t.id + ' bounces back from ' + bad.id); }
      const home = it.home(t.id); assert.ok(home, where + ': ' + t.id + ' has a free place'); assert.strictEqual(it.place(t.id, home, api), true); });
    assert.strictEqual(r.right, 1, where + ': right once, when everything is in its place'); assert.strictEqual(it.left().length, 0); };
  for (const sk of G.skills[lv]) for (const easy of [false, true]) { const keys = new Set(); let recent = [];
    for (let i = 0; i < 300; i++) {
      const it = G.make(lv, ctx(sk.id, { easy, recent })), where = `${gid} ${sk.id} ${it.key}`;
      assert.strictEqual(it.skill, sk.id); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it)); assert.ok(it.key.startsWith(sk.id + ':'), where + ': a key of its own');
      if (recent.length) assert.ok(it.key !== recent[recent.length - 1] || keys.size < 2, where + ': not the question that was just asked');
      keys.add(it.key); recent = recent.concat([it.key]).slice(-6);
      if (it.hx) { hands(it, sk.id, where); continue; }   // built, put in order or sorted: no cards
      assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 answers'); assert.ok(it.cards.length <= (easy ? 3 : 4) || ODD.includes(sk.id));
      assert.strictEqual(new Set(it.cards.map(c => c.id)).size, it.cards.length); assert.strictEqual(it.cards.filter(c => c.ok).length, 1); assert.ok(it.cards.every(c => c.html && c.label && /mq-card/.test(c.cls)));
      const ok = it.cards.find(c => c.ok), board = it.board(it), at = board.indexOf('<div class="cards">'), stage = board.slice(0, at);
      assert.ok(at >= 0 && it.cards.every(c => board.includes(`data-id="${c.id}"`)), where + ': every card is on the board'); assert.ok(/\bmq\b/.test(it.cls) && it.cls.includes('n' + it.cards.length));
      assert.strictEqual(/mq-stage/.test(stage), /mq-staged/.test(it.cls));
      imgs(board).forEach(id => { assert.ok(allowed.has(id), where + ': picture ' + id + ' is in the trail\'s lists'); seen.add(id); });
      const all = [it.prompt, it.hint2, it.hint3, it.right(ok).parts].concat(it.cards.filter(c => !c.ok).map(c => it.wrong(c).parts));
      all.forEach(p => speak(p, where));
      assert.ok(it.caption && it.hint2Caption && it.hint3Caption && it.right(ok).caption && it.cards.every(c => c.ok || it.wrong(c).caption), where + ': captions'); assert.ok(it.hint2Drop && it.cards.every(c => !c.hear));
      same(it.hint2.slice(-it.prompt.length), it.prompt, where + ': the clue ends with the question again');
      /* the math, worked out from the drawing */
      const [want, is] = VERIFY[gid][sk.id](it, stage), got = it.cards.filter(c => is(c) === want);
      assert.strictEqual(got.length, 1, `${where}: exactly one card is right (${want}): ${it.cards.map(is).join(', ')}`); assert.ok(got[0].ok, `${where}: the card marked right is the right one (${want})`);
      if (sk.id !== 'odd') assert.strictEqual(new Set(it.cards.map(c => c.html.replace(/cx="[0-9.]+"/g, ''))).size, it.cards.length, where + ': no two cards look the same');
      if (NUMERIC[gid].includes(sk.id)) { const v = it.cards.map(c => +text(c.html)); assert.ok(v.every(x => Number.isInteger(x) && x >= 0 && x <= 20 && Math.abs(x - want) <= 3), where + ': near misses, never negative: ' + v); }
    }
    assert.ok(keys.size >= (sk.id === 'pat' || (sk.id === 'odd' && easy) ? 1 : 3), `${gid} ${sk.id}: different questions (${keys.size})`);
    POOL[sk.id] = Math.min(POOL[sk.id] || 999, keys.size);
  }
  /* a round never has to ask the same question twice: each skill of a stop has at least as many different questions as its share of the round */
  if (WEEKS.includes(tid)) t.steps.forEach((s, i) => daysOf(s).forEach((day, d) => day.forEach(([, , ss, q]) => ss.forEach((k, j) => { const share = Math.ceil((q - j) / ss.length);
    assert.ok(POOL[k] >= share, `${tid} week ${i + 1} day ${d + 1}: ${k} is asked ${share} times in a round but has only ${POOL[k]} different questions`); }))));
  Object.keys(NEW).forEach(k => assert.ok(said.has(`new_am_${tid}_${k}`), `${tid}: line ${k} is used`));
  allowed.forEach(id => assert.ok(seen.has(id), `${tid}: painted picture ${id} is used by a question`));
}
/* 4. the map's own games are not on the hub and not in a warm-up check; the service worker keeps the pictures */
Object.values(OWN).concat(Object.values(MATH)).forEach(g => { const d = LG.data.GAMES.find(x => x.id === g); assert.ok(d && d.hub === false && d.map); assert.ok(!kit.checkGames().includes(g)); });
const sw = fs.readFileSync(path.join(root, 'games', 'sw.js'), 'utf8'); ['js/aq.js', 'js/map/feel.js', 'js/map/words.js', 'js/map/world.js', 'js/map/art.js', 'js/map/safe.js', 'css/aq.css', 'js/map/math.js', 'js/map/ls.js', 'js/map/mt.js', 'js/map/mt2.js', 'css/hands.css', 'css/math.css'].forEach(f => assert.ok(sw.includes(`'${f}'`), 'sw.js caches ' + f)); assert.ok(/img\\\/map/.test(sw));
console.log('t-map: ok');

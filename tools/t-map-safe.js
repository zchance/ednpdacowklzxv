/* Healthy & Safe, a trail of Ollie's Adventure Map (games/js/map/safe.js).  Run: node tools/t-map-safe.js
   Loads what t-map.js loads (the whole app through the harness) plus safe.js, and checks every skill over many random draws against
   the tables of facts written HERE (not taken from the game): one right card, the right card is right, no other card could be right,
   every picture exists, every spoken part is recorded or one of the trail's new lines; then the week rules (5 days, 2-3 stops, 10-14 questions,
   3 skills of its own per week, pools big enough for every stop); and every skill has at least 6 different questions, in the normal and in the easy form. */
const boot = require('./harness'); const assert = require('assert');
/* now that the trail is wired into index.html it runs in the harness's own realm, where an array is not this file's Array: lists are compared as plain copies (as tools/t-map.js does) */
{ const dse = assert.deepStrictEqual, plain = x => JSON.parse(JSON.stringify(x)); assert.deepStrictEqual = (a, b, m) => dse(plain(a), plain(b), m); }
const fs = require('fs'), path = require('path');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map'), file = path.join(root, 'games', 'js', 'map', 'safe.js');
const src = fs.readFileSync(file, 'utf8');
if (!(LG.mapTrails && LG.mapTrails.safe)) new Function('window', 'document', src)({ LG }, undefined);   // not in index.html yet: load it here
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const T = LG.mapTrails.safe, G = kit.games.amh, NEW = G.newLines, SKILLS = G.skills.K.map(s => s.id);
const packFiles = ['audiopack.js', 'audiopack-games.js'].map(f => fs.readFileSync(path.join(root, 'games', 'js', f), 'utf8')).join('\n');
const recorded = k => new RegExp(`\\bA\\.${k} = `).test(packFiles);

/* ---------- the facts, written independently of the game ---------- */
const S = s => new Set(s.split(' '));
const FRUITVEG = S('m_apple m_banana m_strawberry m_orange m_carrot h_broccoli h_tomato h_peas w_pear'), EVERY = new Set([...FRUITVEG, 'h_bread', 'h_cheese', 'w_egg', 'h_milk', 'h_water']);
const TREAT = S('h_candy h_lollipop h_chips h_soda h_donut m_cookie m_cupcake d_icecream w_cake'), SUGARY = S('h_candy h_lollipop h_soda h_donut m_cookie m_cupcake d_icecream w_cake');
const DRINK = S('h_water h_milk h_soda'), EAT = new Set([...EVERY, ...TREAT].filter(x => !DRINK.has(x)));
const CLEAN = S('h_soap h_bathtub h_toothbrush h_toothpaste h_tissues h_towel d_tap'), TOY = S('m_teddy m_ball m_block x_teddy');
const DANGER = S('h_stove h_kettle h_iron h_candle h_matches h_medicine h_cleaner h_socket'), HOT = S('h_stove h_kettle h_iron h_candle h_matches');
const TOUCH = S('m_teddy m_ball m_block d_pillow h_towel h_shoes m_cup w_sock w_spoon w_hat'), KEEP = S('h_medicine h_cleaner h_socket');
const GROWN = S('h_mom h_teacher h_police h_doctor h_grandpa'), NOHELP = S('x_baby x_cat x_teddy x_fish d_puppy m_duck');
const WORD = { m_apple: 'apple', m_banana: 'banana', m_strawberry: 'strawberry', m_orange: 'orange', m_carrot: 'carrot', h_broccoli: 'broccoli', h_tomato: 'tomato', h_peas: 'peas', h_bread: 'bread', h_cheese: 'cheese', h_milk: 'milk', h_water: 'water',
  h_candy: 'candy', h_lollipop: 'lollipop', h_chips: 'chips', h_soda: 'soda', h_donut: 'donut', m_cookie: 'cookie', m_cupcake: 'cupcake', h_soap: 'soap', h_towel: 'towel', h_toothbrush: 'toothbrush', h_toothpaste: 'toothpaste', h_bathtub: 'bath', h_tissues: 'tissues',
  d_tap: 'faucet', d_hand: 'hand', d_bin: 'trash can', h_stove: 'stove', h_kettle: 'kettle', h_iron: 'iron', h_candle: 'candle', h_matches: 'matches', h_medicine: 'medicine', h_cleaner: 'cleaning spray', h_socket: 'outlet',
  m_teddy: 'bear', x_teddy: 'bear', m_ball: 'ball', m_block: 'block', d_pillow: 'pillow', h_shoes: 'shoes', m_cup: 'cup', a_drum: 'drum', w_bed: 'bed', w_moon: 'moon', w_sun: 'sun', ds_day: 'day', ds_night: 'night',
  h_firstaid: 'first-aid kit', h_mom: 'mom', h_teacher: 'teacher', h_doctor: 'doctor', h_grandpa: 'grandpa', h_police: 'police officer', x_baby: 'baby', x_cat: 'cat', x_fish: 'fish', d_eye: 'eye', d_ear: 'ear', d_nose: 'nose', d_mouth: 'mouth',
  w_pear: 'pear', w_egg: 'egg', d_icecream: 'ice cream', w_cake: 'cake', d_bottle: 'bottle', w_sock: 'sock', w_spoon: 'spoon', w_hat: 'hat', w_kite: 'kite', a_crayons: 'crayons', a_trumpet: 'trumpet', d_sunglasses: 'sunglasses',
  m_star: 'star', w_quilt: 'quilt', w_coat: 'coat', d_scarf: 'scarf', d_puppy: 'puppy', m_duck: 'duck' };
/* pictures a small child could take for each other, or that share a name: one is never the right card with the other beside it */
const ALIKE = [['h_candy', 'h_lollipop'], ['d_pillow', 'w_bed'], ['m_teddy', 'x_teddy'], ['m_apple', 'h_tomato'], ['m_cup', 'h_water'], ['m_cup', 'h_milk'], ['m_cup', 'h_soda'], ['w_moon', 'ds_night'], ['w_sun', 'ds_day'],
  ['m_cupcake', 'w_cake'], ['m_star', 'w_sun'], ['w_quilt', 'w_bed'], ['h_water', 'd_bottle'], ['h_water', 'd_tap']];
/* a little story -> the right picture(s), and everything that would also be a fair answer (so may not be a wrong card) */
const P = (right, also) => ({ right: S(right), fair: S(right + (also ? ' ' + also : '')) });
const BRUSH = P('h_toothbrush h_toothpaste', 'h_water m_cup d_tap'), WASH = P('h_soap d_tap', 'h_towel h_water h_bathtub h_tissues');
const BEST = P('h_water', 'h_milk'), NIGHT = P('ds_night', 'w_moon m_star'), DAY = P('ds_day', 'w_sun'), EYE = P('d_eye'), EAR = P('d_ear');
const STORY = {
  d_best: { thirsty: BEST, hot_play: BEST, walk: BEST, sunny: BEST, treat: P('h_soda'), 'every:h_water': P('h_water h_milk'), 'every:h_milk': P('h_water h_milk') },
  b_tools: Object.assign(Object.fromEntries(['morning', 'bedtime', 'after_treat'].flatMap(o => ['h_toothbrush', 'h_toothpaste'].map(a => [o + ':' + a, BRUSH]))), { squeeze: P('h_toothpaste', 'h_soap h_cleaner h_toothbrush'), where: P('d_mouth') }),
  w_need: Object.fromEntries(['occ_eat', 'occ_potty', 'occ_play', 'occ_sneeze'].flatMap(o => ['h_soap', 'd_tap'].map(a => [o + ':' + a, WASH]))),
  w_seq: { first: P('d_tap'), next: P('h_soap'), last: P('h_towel') },
  w_riddle: { dry: P('h_towel', 'h_tissues'), part: P('d_hand'), bubbles: P('h_soap', 'h_bathtub h_toothpaste h_cleaner'), faucet: P('d_tap', 'h_bathtub h_water h_kettle'),
    off: P('d_tap', 'h_bathtub h_kettle h_stove h_iron h_water'), rub: P('h_soap', 'h_towel h_toothpaste h_cleaner h_water d_tap'), wet: P('h_water', 'd_tap h_bathtub h_soap h_milk h_soda m_cup h_kettle') },
  c_use: { sneeze: P('h_tissues', 'h_towel d_hand'), runny: P('h_tissues', 'h_towel d_hand'), bin: P('d_bin'), bath: P('h_bathtub', 'd_tap'), dry: P('h_towel', 'h_tissues'),
    soap: P('h_soap', 'h_towel d_tap h_water h_bathtub h_toothbrush'), blew: P('d_hand', 'd_nose') },
  s_when: { sleep: NIGHT, bed: NIGHT, dark: NIGHT, night: NIGHT, wake: DAY, day: DAY, breakfast: DAY },
  s_use: { head: P('d_pillow', 'w_bed m_teddy x_teddy w_quilt'), bed: P('w_bed', 'd_pillow w_quilt'), cuddle: P('m_teddy', 'x_teddy d_pillow w_quilt'), moon: P('w_moon', 'ds_night m_star'),
    star: P('m_star', 'w_moon w_sun ds_night'), warm: P('w_quilt', 'w_bed d_pillow m_teddy x_teddy w_coat d_scarf h_towel w_sock w_hat'), teeth: P('h_toothbrush h_toothpaste', 'h_water m_cup d_tap') },
  s_body: { tired: P('w_bed', 'd_pillow w_quilt'), thirsty: P('h_water', 'h_milk h_soda m_cup d_tap d_bottle'), hungry: P('h_bread m_apple m_banana', [...EAT, 'h_milk'].join(' ')), dirty: P('h_soap', 'd_tap h_towel h_water h_bathtub h_tissues'), runny: P('h_tissues', 'h_towel'),
    cold: P('w_coat d_scarf', 'w_quilt w_bed w_hat w_sock h_shoes h_towel d_pillow h_bathtub'), muddy: P('h_bathtub', 'h_soap d_tap h_towel h_water h_tissues') },
  h_job: { doctor: P('h_doctor', 'h_mom'), teacher: P('h_teacher', 'h_mom'), police: P('h_police'), kit: P('h_firstaid', [...GROWN].join(' ')), sick: P('h_doctor', 'h_mom'), class: P('h_teacher', 'h_mom') },
  rd_look: { look: EYE, see: EYE, listen: EAR, hear: EAR, honk: EAR, hold: P('d_hand') },
};
const SAID = { 'd_best:thirsty': 'thirsty', 'd_best:hot_play': 'hot', 'd_best:walk': 'walk', 'd_best:sunny': 'sunny', 'd_best:treat': 'sometimes treat', 'd_best:every:h_water': 'every day', 'd_best:every:h_milk': 'every day',
  's_body:tired': 'tired', 's_body:thirsty': 'thirsty', 's_body:hungry': 'hungry', 's_body:dirty': 'dirty', 's_body:runny': 'runny', 's_body:cold': 'cold', 's_body:muddy': 'muddy', 'w_seq:first': 'first', 'w_seq:next': 'next', 'w_seq:last': 'last',
  'w_riddle:dry': 'dry', 'w_riddle:part': 'part', 'w_riddle:bubbles': 'bubbles', 'w_riddle:faucet': 'water', 'w_riddle:off': 'turn off', 'w_riddle:rub': 'rub', 'w_riddle:wet': 'wet',
  'c_use:sneeze': 'sneeze', 'c_use:runny': 'runny', 'c_use:bin': 'tissue', 'c_use:bath': 'whole body', 'c_use:dry': 'dry', 'c_use:soap': 'wash with', 'c_use:blew': 'blew your nose',
  's_when:sleep': 'sleep', 's_when:wake': 'wake', 's_when:bed': 'go to bed', 's_when:dark': 'dark', 's_when:night': 'night', 's_when:day': 'day', 's_when:breakfast': 'breakfast',
  's_use:head': 'head', 's_use:bed': 'sleep', 's_use:cuddle': 'cuddle', 's_use:moon': 'night', 's_use:star': 'twinkles', 's_use:warm': 'warm', 's_use:teeth': 'brush your teeth',
  'h_job:doctor': 'heart', 'h_job:teacher': 'school', 'h_job:police': 'uniform', 'h_job:kit': 'bandages', 'h_job:sick': 'sick', 'h_job:class': 'class',
  'rd_look:look': 'look', 'rd_look:listen': 'listen', 'rd_look:see': 'see with', 'rd_look:hear': 'hear with', 'rd_look:honk': 'hear', 'rd_look:hold': 'hold', 'b_tools:squeeze': 'squeeze', 'b_tools:where': 'teeth' };
/* choose it: the pictures that are right, what a wrong card must be, and words the question must say */
const CHOOSE = { e_eat: [EAT, x => !EAT.has(x) && !DRINK.has(x), 'can you eat'], t_treat: [TREAT, x => EVERY.has(x), 'sometimes treat'], t_every: [EVERY, x => TREAT.has(x), 'every day'], d_drink: [DRINK, x => !DRINK.has(x) && !['m_cup', 'd_bottle', 'd_tap'].includes(x), 'can you drink'],
  b_teeth: [S('h_water h_milk h_cheese m_carrot h_broccoli h_peas h_tomato'), x => SUGARY.has(x), 'kinder to your teeth'], b_sugar: [SUGARY, x => ['h_water', 'h_cheese', 'm_carrot', 'h_broccoli', 'h_peas', 'h_tomato'].includes(x), 'sugary treat'],
  h_who: [GROWN, x => NOHELP.has(x), 'Who can help you'], rd_hand: [GROWN, x => NOHELP.has(x), 'cross the street. Whose hand'], n_who: [S('h_mom h_doctor h_grandpa'), x => NOHELP.has(x), 'Who gives you medicine'],
  x_hot: [HOT, x => TOUCH.has(x), 'not for touching'], n_not: [KEEP, x => TOUCH.has(x), 'not for touching'], x_safe: [TOUCH, x => HOT.has(x), 'safe to touch'],
  n_mouth: [new Set([...EVERY]), x => !EAT.has(x) && !DRINK.has(x) && x !== 'h_medicine' && x !== 'h_toothpaste', 'safe to eat or drink'] };
/* the same idea from the other side, or in another little story: the key starts with the word before the colon */
const OTHER = { d_drink: { not: [x => !DRINK.has(x) && !['m_cup', 'd_bottle', 'd_tap'].includes(x), x => DRINK.has(x), 'not a drink'] }, h_who: { not: [x => NOHELP.has(x), x => GROWN.has(x), 'cannot help'] },
  x_hot: { hot: [x => ['h_stove', 'h_kettle', 'h_iron', 'h_candle'].includes(x), x => TOUCH.has(x), 'gets very hot'] }, n_not: { safe: [x => TOUCH.has(x), x => KEEP.has(x), 'safe to touch'] },
  n_who: { tell: [x => GROWN.has(x), x => NOHELP.has(x), 'found some medicine. Who do you tell'] }, rd_hand: { park: [x => GROWN.has(x), x => NOHELP.has(x), 'parking lot. Whose hand'] } };
/* sort it: the picture -> the right answer card */
const SORT = { e_yn: p => (EAT.has(p) ? 'yes' : 'no'), d_yn: p => (DRINK.has(p) ? 'yes' : 'no'), c_sort: p => (CLEAN.has(p) ? 'yes' : 'no'), s_sort: p => (['w_bed', 'd_pillow', 'm_teddy', 'w_quilt'].includes(p) ? 'yes' : 'no'), h_sort: p => (GROWN.has(p) ? 'yes' : NOHELP.has(p) ? 'no' : '?'),
  t_sort: p => (EVERY.has(p) ? 'every' : TREAT.has(p) ? 'some' : '?'), x_sort: p => (HOT.has(p) ? 'ask' : TOUCH.has(p) ? 'safe' : '?'), n_sort: p => (DANGER.has(p) ? 'ask' : TOUCH.has(p) ? 'safe' : '?') };
const SORTPICS = { e_yn: p => EAT.has(p) || !DRINK.has(p) && !CLEAN.has(p) || p === 'h_towel', d_yn: p => p !== 'm_cup', c_sort: p => !DRINK.has(p), s_sort: p => ['w_bed', 'd_pillow', 'm_teddy', 'w_quilt', 'a_drum', 'm_ball', 'h_shoes', 'a_trumpet', 'w_kite', 'd_sunglasses'].includes(p) };
const kindOf = id => (EAT.has(id) ? 'food' : CLEAN.has(id) ? 'clean' : TOY.has(id) ? 'toy' : DANGER.has(id) ? 'danger' : '?');
const PAIR = { h_toothbrush: 'h_toothpaste', h_toothpaste: 'h_toothbrush', d_pillow: 'w_bed', w_bed: 'd_pillow', h_soap: 'd_tap', d_tap: 'h_soap', h_tissues: 'd_bin', m_cup: 'h_water', h_water: 'm_cup' };
const UNRELATED = S('h_shoes m_ball m_block a_drum h_bread m_carrot');
const LIGHT = { red: '#ff3b30', yellow: '#ffcc00', green: '#34c759' };
/* a traffic light, read from the drawing: red on top, yellow in the middle, green at the bottom, exactly one lamp lit; returns the lit colour */
const readLight = html => { assert.ok(!/<text/.test(html), 'no words on a traffic light');
  const lamps = [...String(html).matchAll(/<circle class="sf-lamp" data-c="([a-z]+)" data-on="([01])" cx="([0-9.]+)" cy="([0-9.]+)" r="([0-9.]+)" fill="(#[0-9a-f]+)"/g)].map(m => ({ c: m[1], on: m[2] === '1', x: +m[3], y: +m[4], fill: m[6] }));
  assert.strictEqual(lamps.length, 3, 'three lamps'); assert.deepStrictEqual(lamps.slice().sort((a, b) => a.y - b.y).map(l => l.c), ['red', 'yellow', 'green'], 'red on top, yellow in the middle, green at the bottom');
  assert.ok(lamps.every(l => l.x === lamps[0].x), 'the lamps are one above the other'); const on = lamps.filter(l => l.on); assert.strictEqual(on.length, 1, 'exactly one lamp is lit');
  lamps.forEach(l => (l.on ? assert.strictEqual(l.fill, LIGHT[l.c], 'the lit lamp has its own colour') : assert.ok(!Object.values(LIGHT).includes(l.fill), 'an unlit lamp is dark')));
  return on[0].c; };

/* ---------- 1. the trail: 12 weeks in 3 lands, each week five days ---------- */
assert.strictEqual(T.id, 'safe'); assert.strictEqual(T.name, 'Healthy & Safe'); assert.strictEqual(T.sub, 'Ages 3 to 6'); assert.strictEqual(T.col, '#2ec4b6', 'the colour of the place on the map'); assert.ok(have(T.icon));
assert.strictEqual(T.steps.length, 12); assert.strictEqual(T.lands.length, 3); assert.strictEqual(T.per, 4);
assert.strictEqual(G.how[0].t, 'Listen to Ollie, then tap the picture.'); assert.ok(recorded(G.how[0].k), 'the how-to line is recorded');
const first = {}, plan = (ss, n) => { const o = {}; for (let i = 0; i < n; i++) o[ss[i % ss.length]] = (o[ss[i % ss.length]] || 0) + 1; return o; };
const lessons = {};
T.steps.forEach(([title, text, pic, days], w) => {
  const where = `week ${w + 1}`;
  assert.ok(title && text && !(new RegExp('sing' + 'apore', 'i')).test(title + text), where + ': title and text');
  if (typeof pic === 'function') { const svg = pic(); assert.ok(/^<svg/.test(svg) && !/<text/.test(svg), where + ': a drawn lesson picture without words'); assert.strictEqual(readLight(svg), 'red'); } else assert.ok(have(pic), where + ': lesson picture ' + pic);
  lessons[`new_tr_safe_${w + 1}`] = title + (/[?!]$/.test(title) ? " " : "! ") + text;
  assert.ok(Array.isArray(days) && days.length === 5, where + ': five days');
  days.forEach((day, d) => { const at = `${where} day ${d + 1}`;
    assert.ok(Array.isArray(day) && day.length >= 2 && day.length <= 3, at + ': 2 or 3 stops');
    const n = day.reduce((s, x) => s + x[3], 0); assert.ok(n >= 10 && n <= 14, at + ': 10 to 14 questions (' + n + ')');
    day.forEach(([g, l, ss, q, kind]) => { assert.strictEqual(g, 'amh', at + ': only its own game'); assert.strictEqual(l, 'K'); assert.ok(q >= 2 && q <= 6, at + ': a stop is 2 to 6 questions');
      assert.ok(T.kinds[kind] && have(T.kinds[kind][2]), at + ': kind ' + kind); assert.ok(ss.length && new Set(ss).size === ss.length);
      ss.forEach(s => { assert.ok(SKILLS.includes(s), at + ': skill ' + s); if (!(s in first)) first[s] = w; }); });
    const old = day.flatMap(x => x[2]).filter(s => first[s] < w), own = day.flatMap(x => x[2]).filter(s => first[s] === w);
    assert.ok(own.length, at + ': the week\'s own idea is practised every day');
    if (d === 0) assert.ok(!old.length, at + ': day 1 is only the new idea');
    if (d >= 3 && w > 0) assert.ok(old.length, at + ': days 4 and 5 mix in earlier weeks');
  });
  const own = SKILLS.filter(s => first[s] === w), early = new Set(days.slice(0, 3).flatMap(day => day.flatMap(x => x[2])));
  assert.ok(own.length >= 3, where + ': at least three skills of its own (' + own.join(', ') + ')');
  own.forEach(s => assert.ok(early.has(s), `${where}: its skill ${s} is taught in days 1 to 3`));
});
SKILLS.forEach(s => assert.ok(s in first, 'skill ' + s + ' is used by a week'));
assert.strictEqual(new Set(G.skills.K.map(s => s.label)).size, SKILLS.length, 'every skill has its own label');

/* ---------- 2. thousands of questions ---------- */
const said = new Set(), asked = new Set(), pool = {}, forms = {}, seenPics = new Set();
const part = (x, where) => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); said.add(x.k);
  if (x.k.startsWith('new_am_safe_')) assert.strictEqual(NEW[x.k.slice(12)], x.t, where + ': ' + x.k + ' is one of the new lines'); else assert.ok(recorded(x.k), where + ': ' + x.k + ' is a recorded line'); };
for (const sk of SKILLS) { pool[sk] = new Set(); forms[sk] = [new Set(), new Set()]; for (const easy of [false, true]) for (let i = 0; i < 700; i++) {
  const it = G.make('K', ctx(sk, { easy })), where = `amh ${it.key}${easy ? ' (easy)' : ''}`, k = it.key.slice(sk.length + 1);
  assert.strictEqual(it.skill, sk); assert.ok(it.key.startsWith(sk + ':')); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it)); pool[sk].add(it.key); forms[sk][+easy].add(it.key);
  assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 cards'); assert.strictEqual(new Set(it.cards.map(c => c.id)).size, it.cards.length);
  const oks = it.cards.filter(c => c.ok), ok = oks[0], bad = it.cards.filter(c => !c.ok), board = it.board ? it.board(it) : '', stage = (/<div class="aq-stage">([\s\S]*?)<\/div><div class="cards">/.exec(board) || [])[1] || '';
  assert.strictEqual(oks.length, 1, where + ': exactly one right card'); assert.strictEqual(it.answer, ok.id);
  const all = board + it.cards.map(c => c.html).join(''), pics = imgs(all), stagePic = imgs(stage)[0];
  pics.forEach(id => { assert.ok(have(id), where + ': picture ' + id); assert.ok(LG.mapPics.includes(id), where + ': ' + id + ' is saved for offline play'); seenPics.add(id); });
  assert.ok(!/<text/.test(all), where + ': no words inside a drawing');
  if (sk !== 'r_pair') ALIKE.forEach(([a, b]) => assert.ok(!(pics.includes(a) && pics.includes(b) && [a, b].includes(ok.id)), `${where}: ${a} and ${b} are too alike for one of them to be the right card beside the other`));
  assert.ok(!(pics.includes('h_medicine') && pics.some(p => TREAT.has(p))), where + ': medicine is never shown with a treat');
  [it.prompt, it.hint2, it.right(ok).parts].concat(bad.map(c => it.wrong(c).parts)).forEach(p => { assert.ok(Array.isArray(p) && p.length, where + ': something is said'); p.forEach(x => part(x, where)); });
  it.cards.forEach(c => (c.hear || []).forEach(x => part(x, where))); it.hint3.forEach(x => part(x, where));
  assert.ok(it.caption && it.hint2Caption && it.hint3Caption && it.right(ok).caption, where + ': captions');
  assert.strictEqual(it.right(ok).parts[0].k, ok.id === 'no' ? 'cel_great' : 'fb_yes', where + ': "Great job!" after a right No, "Yes!" otherwise'); bad.forEach(c => { const w = it.wrong(c).parts; assert.strictEqual(w[w.length - 1].k, 'fb_try', where + ': a wrong tap ends with "Let\'s try another one."'); });
  assert.strictEqual(it.caption, it.prompt.map(x => x.t).join(' ') + (it.prompt[0].k === 'snk_tapthe' ? '.' : ''), where + ': the caption is what is said');
  const picCards = it.cards.every(c => imgs(c.html).length === 1 && imgs(c.html)[0] === c.id);
  if (picCards) it.cards.forEach(c => assert.strictEqual(c.label, WORD[c.id], where + ': ' + c.id + ' is called ' + WORD[c.id]));
  const ask = it.prompt.map(x => x.k.replace('new_am_safe_', '')), q = it.prompt.map(x => x.t).join(' ');
  /* a choice of pictures is four cards, three in the easy form (fewer only where the idea has fewer: day or night, the three washing things, the three drinks) */
  if (picCards && sk !== 's_when') { assert.ok(it.cards.length >= 3, where + ': at least three pictures to choose from'); if (!['w_seq', 'd_best'].includes(sk)) assert.strictEqual(it.cards.length, easy ? 3 : 4, where + ': four cards, three in the easy form'); }

  if (/_name$/.test(sk)) { assert.ok(picCards); asked.add(it.prompt[1].k); assert.strictEqual(ok.id, k); assert.deepStrictEqual(it.prompt.map(x => x.t), ['Tap the', WORD[k]], where + ': asks for the picture by its name'); assert.ok(bad.every(c => WORD[c.id] !== WORD[k])); }
  else if (CHOOSE[sk]) { assert.ok(picCards); const pre = k.includes(':') ? k.split(':')[0] : '', o = pre ? (OTHER[sk] || {})[pre] : null;
    assert.strictEqual(ok.id, pre ? k.slice(pre.length + 1) : k, where + ': the key names the right picture');
    if (pre) { assert.ok(o, where + ': a known form'); assert.ok(o[0](ok.id), where + ': the right card is right'); bad.forEach(c => { assert.ok(!o[0](c.id), where + ': ' + c.id + ' could also be right'); assert.ok(o[1](c.id), where + ': ' + c.id + ' is a fair wrong card'); }); assert.ok(q.includes(o[2]), where + ': the question says "' + o[2] + '"'); }
    else { assert.ok(CHOOSE[sk][0].has(ok.id), where + ': the right card is right'); bad.forEach(c => { assert.ok(!CHOOSE[sk][0].has(c.id), where + ': ' + c.id + ' could also be right'); assert.ok(CHOOSE[sk][1](c.id), where + ': ' + c.id + ' is a fair wrong card'); }); assert.ok(q.includes(CHOOSE[sk][2]), where + ': the question says "' + CHOOSE[sk][2] + '"'); }
    if (sk === 'x_hot' && pre) assert.ok(!pics.includes('h_matches'), where + ': matches are not a card of "gets very hot"');
    if (['x_hot', 'n_not'].includes(sk) && DANGER.has(ok.id)) assert.ok(it.right(ok).parts[1].k.endsWith('y_' + ok.id.slice(2)), where + ': says why this one is not for touching');
    if (['x_safe', 'n_not'].includes(sk) && TOUCH.has(ok.id)) bad.forEach(c => assert.ok(it.wrong(c).parts[0].k.endsWith('y_' + c.id.slice(2)), where + ': a wrong tap says why ' + c.id + ' is not for touching')); }
  else if (sk === 'w_seq' && /^when:/.test(k)) { assert.strictEqual(k.slice(5), stagePic, where + ': one big picture'); assert.deepStrictEqual(it.cards.map(c => c.id), ['first', 'second', 'last'], where + ': first, second, last, in that order');
    assert.strictEqual(ok.id, { d_tap: 'first', h_soap: 'second', h_towel: 'last' }[stagePic], where + ': first water, then soap, then a towel'); assert.ok(it.cards.every(c => c.hear && c.hear[0].t === c.id && c.label === c.id), 'the answer cards say their word');
    assert.deepStrictEqual(it.cards.map(c => (c.html.match(/<circle/g) || []).length), [1, 2, 3], where + ': one, two and three dots'); assert.ok(/first, second or last/.test(q)); }
  else if (STORY[sk]) { assert.ok(picCards); const f = STORY[sk][k]; assert.ok(f, where + ': a known story'); assert.ok(f.right.has(ok.id), where + ': the right card is right'); bad.forEach(c => assert.ok(!f.fair.has(c.id), where + ': ' + c.id + ' would be a fair answer too'));
    if (SAID[sk + ':' + k]) assert.ok(q.toLowerCase().includes(SAID[sk + ':' + k]), where + ': the question says "' + SAID[sk + ':' + k] + '"');
    if (sk === 'w_need') { assert.strictEqual(ask[0], k.split(':')[0]); assert.ok(/wash your hands/.test(q) && /What do you need\?$/.test(q)); }
    if (sk === 'b_tools' && k.includes(':')) { assert.strictEqual(ask[0], k.split(':')[0]); assert.ok(/brush your teeth/.test(q)); }
    if (sk === 'w_seq') assert.deepStrictEqual(it.cards.map(c => c.id).sort(), ['d_tap', 'h_soap', 'h_towel'], 'water, soap and towel are all there');
    if (sk === 's_when') assert.deepStrictEqual(it.cards.map(c => c.id).sort(), ['ds_day', 'ds_night']); }
  else if (SORT[sk]) { assert.ok(stagePic && imgs(stage).length === 1, where + ': one big picture'); assert.strictEqual(k, stagePic); assert.strictEqual(it.cards.length, 2); assert.strictEqual(ok.id, SORT[sk](stagePic), where + ': the right answer for ' + stagePic);
    assert.ok(!SORTPICS[sk] || SORTPICS[sk](stagePic), where + ': ' + stagePic + ' is a clear case'); assert.ok(it.cards.every(c => c.hear && c.hear.length), 'answer cards can be heard');
    const order = { yes: ['yes', 'no'], no: ['yes', 'no'], every: ['every', 'some'], some: ['every', 'some'], safe: ['safe', 'ask'], ask: ['safe', 'ask'] }[ok.id]; assert.deepStrictEqual(it.cards.map(c => c.id), order, where + ': the answer cards keep their places');
    if (sk === 't_sort') assert.ok(it.cards.every(c => !/bad|no\b/i.test(c.label)), 'no food is called bad');
    if (ok.id === 'ask') { assert.ok(it.right(ok).parts[1].k.endsWith('y_' + stagePic.slice(2))); assert.deepStrictEqual(imgs(ok.html), ['d_hand']); } }
  else if (sk === 'e_odd') { assert.ok(!EAT.has(ok.id) && !DRINK.has(ok.id)); assert.ok(bad.every(c => EAT.has(c.id))); assert.ok(bad.length >= 2); }
  else if (sk === 'c_odd') { assert.ok(!CLEAN.has(ok.id) && !DRINK.has(ok.id)); assert.ok(bad.every(c => CLEAN.has(c.id))); assert.ok(bad.length >= 2); }
  else if (sk === 'r_odd') { const ks = bad.map(c => kindOf(c.id)); assert.ok(bad.length >= 2 && ks[0] !== '?' && ks.every(x => x === ks[0]), where + ': the others are one kind'); assert.ok(kindOf(ok.id) !== ks[0] && kindOf(ok.id) !== '?', where + ': the odd one is another kind');
    assert.strictEqual(it.right(ok).parts[1].k, 'new_am_safe_' + { food: 'g_food', clean: 'g_clean', toy: 'g_toy', danger: 'g_hot' }[ks[0]]); assert.ok(!pics.includes('h_medicine')); }
  else if (sk === 'r_which') { const want = { eat_q: 'food', clean_q: 'clean', toy_q: 'toy', not_q: 'danger' }[ask[0]]; assert.ok(want, where); assert.strictEqual(kindOf(ok.id), want, where + ': the right kind'); bad.forEach(c => assert.ok(kindOf(c.id) !== want && kindOf(c.id) !== '?', where + ': ' + c.id));
    assert.strictEqual(new Set(it.cards.map(c => kindOf(c.id))).size, it.cards.length, 'one card of each kind'); assert.ok(!pics.includes('h_medicine')); }
  else if (sk === 'r_pair') { assert.strictEqual(k, stagePic); assert.strictEqual(ok.id, PAIR[stagePic], where + ': what goes with ' + stagePic); assert.ok(bad.every(c => UNRELATED.has(c.id)), where + ': the other cards have nothing to do with it'); }
  else if (sk === 'tl_color' && /^is:/.test(k)) { const lit = readLight(stage); assert.strictEqual(lit, k.slice(3)); assert.strictEqual(ok.id, lit, where + ': the colour of the lit lamp'); assert.deepStrictEqual(it.cards.map(c => c.id), ['red', 'yellow', 'green']); assert.strictEqual(q, 'What color is this light?');
    it.cards.forEach(c => { assert.ok(c.html.includes(`fill="${LIGHT[c.id]}"`) && Object.keys(LIGHT).every(x => x === c.id || !c.html.includes(LIGHT[x])), where + ': the card ' + c.id + ' has its colour'); assert.ok(c.hear && c.hear[0].t === c.id && c.label === c.id, 'a colour card says its colour'); }); }
  else if (sk === 'tl_do' && k.includes(':')) { const lit = readLight(stage), w = k.split(':')[0]; assert.ok(['stop', 'go'].includes(w) && ['red', 'green'].includes(lit) && k === w + ':' + lit, where); assert.strictEqual(q, `Does this light mean ${w}?`);
    assert.deepStrictEqual(it.cards.map(c => c.id), ['yes', 'no']); assert.strictEqual(ok.id, (lit === 'red') === (w === 'stop') ? 'yes' : 'no', where); assert.strictEqual(it.right(ok).parts[1].t, lit === 'red' ? 'Red means stop.' : 'Green means go.'); }
  else if (sk === 'tl_color' || sk === 'tl_which') { assert.deepStrictEqual(it.cards.map(c => readLight(c.html)), ['red', 'yellow', 'green'], where + ': one light of each colour, in the order of the lamps'); assert.deepStrictEqual(it.cards.map(c => c.id), ['red', 'yellow', 'green']);
    assert.ok(it.cards.every(c => !c.hear), 'a light does not say its colour');
    if (sk === 'tl_which') assert.ok(['red', 'green', 'cars_stop', 'cars_go', 'wait', 'turn'].includes(k), where + ': a known question');
    if (sk === 'tl_color') { assert.strictEqual(ok.id, k); assert.deepStrictEqual(it.prompt.map(x => x.t), ['Tap the', k, 'light']); }
    else { assert.strictEqual(ok.id, /\b(stop|wait)\b/.test(q) ? 'red' : 'green', where + ': stop and wait are red'); assert.strictEqual(/\bgo\b/.test(q), ok.id === 'green', where + ': go is green'); assert.ok(!/yellow/i.test(q), 'yellow is not asked'); assert.strictEqual(it.right(ok).parts[1].t, ok.id === 'red' ? 'Red means stop.' : 'Green means go.'); } }
  else if (sk === 'tl_do') { const lit = readLight(stage); assert.strictEqual(k, lit); assert.strictEqual(q, 'What does this light tell us?'); assert.ok(lit === 'red' || lit === 'green', 'only red and green are asked'); assert.strictEqual(ok.id, lit === 'red' ? 'stop' : 'go', where); assert.deepStrictEqual(it.cards.map(c => c.id), ['stop', 'go']); assert.strictEqual(it.right(ok).parts[1].t, lit === 'red' ? 'Red means stop.' : 'Green means go.'); }
  else assert.fail('no facts written for skill ' + sk);
} }

/* ---------- 3. the lines ---------- */
Object.keys(NEW).forEach(k => { assert.ok(said.has('new_am_safe_' + k), 'line ' + k + ' is used'); });
const everything = Object.values(NEW).concat(Object.values(lessons), G.skills.K.map(s => s.label));
everything.forEach(t => { assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(t)); assert.ok(!/\b(bad|junk|unhealthy|naughty|poison|burn|burns|burned|die|dead|blood|kill|danger|dangerous|scary)\b/i.test(t), 'calm words only: ' + t); });
const names = Object.keys(NEW).filter(k => /^n_/.test(k));
names.forEach(k => { assert.ok(Object.values(WORD).includes(NEW[k]), 'a name line is the name of a picture: ' + NEW[k]); assert.ok(asked.has('new_am_safe_' + k), 'a new name is recorded only for a picture the child is asked to find: ' + NEW[k]); });
assert.ok(Object.keys(NEW).length <= 135, 'at most 135 new question lines (' + Object.keys(NEW).length + ')');
Object.values(NEW).forEach(t => assert.ok(t.length <= 60, 'a new line stays short: ' + t));
['wb_w_bin', 'rw_tap', 'rw_socket'].forEach(k => assert.ok(!said.has(k), 'bin, tap and socket are not what an American child says'));
[...TREAT, ...EVERY, ...CLEAN, ...DANGER, ...TOUCH, ...GROWN, 'h_firstaid'].forEach(id => assert.ok(seenPics.has(id), id + ' is used by the trail'));
T.steps.forEach(([title, text]) => { assert.ok(text.length <= 190, title + ': a short lesson'); });
assert.ok(!/kit\.(games|start)|LG\.games|'(amf|aml|amm|snk|nlr|spy|cd|nn)'/.test(src), 'safe.js never plays another game');

/* ---------- 4. every stop has enough different questions: nothing repeats inside a stop ---------- */
T.steps.forEach(([title, , , days], w) => days.forEach((day, d) => day.forEach(([, , ss, q]) => { const at = `week ${w + 1} day ${d + 1} [${ss.join(' ')}] x${q}`, need = plan(ss, q);
  Object.keys(need).forEach(s => assert.ok(pool[s].size >= need[s], `${at}: ${s} has ${pool[s].size} questions, ${need[s]} are asked`));
  for (let r = 0; r < 25; r++) { const recent = [], keys = [];
    for (let i = 0; i < q; i++) { const it = G.make('K', ctx(ss[i % ss.length], { idx: i, recent })); keys.push(it.key); recent.push(it.key); if (recent.length > 6) recent.shift(); }
    assert.strictEqual(new Set(keys).size, q, at + ': a question came twice: ' + keys.join(', ')); }
})));
/* ---------- 5. every skill has at least six different questions, in the normal and in the easy form, so that a week of 50 to 70 questions is not the same two or three over and over.
   A different question is another thing asked or another right picture; other wrong cards beside the same question do not count (the key does not name them).
   WAITING: skills that cannot reach six with the pictures that are painted, with the fewest they must still have. It is empty: add a skill here only with a note of the paintings it waits for. ---------- */
const MIN = 6, WAITING = {};
SKILLS.forEach(s => forms[s].forEach((keys, e) => assert.ok(keys.size >= (WAITING[s] || MIN), `${s}${e ? ' (easy)' : ''}: ${keys.size} different questions, at least ${WAITING[s] || MIN} are wanted`)));
Object.keys(WAITING).forEach(s => assert.ok(SKILLS.includes(s) && WAITING[s] < MIN && pool[s].size < MIN, s + ' no longer waits for paintings: take it off the list'));
const weekQ = T.steps.map(s => s[3].reduce((a, day) => a + day.reduce((b, x) => b + x[3], 0), 0));
weekQ.forEach((n, w) => assert.ok(n >= 50 && n <= 70, `week ${w + 1}: 50 to 70 questions (${n})`));

const newQ = Object.keys(NEW).length, notRec = Object.keys(NEW).filter(k => !recorded('new_am_safe_' + k)).length;
console.log(`t-map-safe: ok. ${SKILLS.length} skills, ${T.steps.length} weeks, ${weekQ.reduce((a, b) => a + b, 0)} questions (${weekQ.join(' ')}), pools ${SKILLS.map(s => s + ' ' + pool[s].size).join(', ')}`);
console.log(`new lines: ${newQ} question lines (${Object.keys(NEW).filter(k => /^n_/.test(k)).length} of them picture names, ${notRec} not recorded yet) + ${Object.keys(lessons).length} lesson lines`);
if (process.argv.includes('--clips')) console.log(JSON.stringify(Object.assign(Object.fromEntries(Object.keys(NEW).map(k => ['new_am_safe_' + k, NEW[k]])), lessons), null, 2));

/* Words & Letters, a trail of Ollie's Adventure Map (games/js/map/words.js).  Run: node tools/t-map-words.js
   Loads the app as tools/t-map.js does (plus words.js when index.html does not list it yet) and checks, over many random draws
   of every skill: one right card; the right answer agrees with the tables written out below (not taken from the game); no wrong
   card that could also be right (also under another fair name for its picture); every picture exists; every spoken part is a
   recorded clip or one of the trail's new lines. Then the week rules: 12 weeks of 5 days, 2 or 3 stops a day, 10 to 14 questions
   a day, at least 3 skills of its own per week, days 4 and 5 bring back earlier weeks, no question twice in one stop. */
const boot = require('./harness'); const assert = require('assert');
/* now that the trail is wired into index.html it runs in the harness's own realm, where an array is not this file's Array: lists are compared as plain copies (as tools/t-map.js does) */
{ const dse = assert.deepStrictEqual, plain = x => JSON.parse(JSON.stringify(x)); assert.deepStrictEqual = (a, b, m) => dse(plain(a), plain(b), m); }
const fs = require('fs'), path = require('path');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map'), file = path.join(root, 'games', 'js', 'map', 'words.js');
const src = fs.readFileSync(file, 'utf8');
if (!h.scripts.includes('js/map/words.js')) new Function('window', src)({ LG });   // not wired into index.html yet: load it the same way a script tag would
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const T = LG.mapTrails.words, G = kit.games.amw, NEW = G.newLines, lv = 'K';
const art = f => JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', f + '.json'), 'utf8'));
const spec = Object.assign({}, art('math'), art('world'), art('words'));
assert.ok(T && G, 'the trail and its game are there');
assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(src), 'the word is never written');

/* ---------- what is true, written out by hand ---------- */
const group = o => { const m = {}; Object.entries(o).forEach(([k, ws]) => ws.split(' ').forEach(w => { assert.ok(!(w in m), w + ' listed twice'); m[w] = k; })); return m; };
const FIRST = group({ m: 'map mop moon mouse', s: 'sun sock spoon snake', f: 'fan fox', b: 'bat bed bag bib bell boat bear', p: 'pig pan pot pin pear', t: 'top', h: 'hat hen house', d: 'dog',
  k: 'cat cap key cake coat kite quilt', g: 'goat', l: 'log lock lion', r: 'ring', n: 'nest', j: 'jam jar', w: 'wig', v: 'vest violin', y: 'yarn', z: 'zip', ch: 'chair', e: 'egg', i: 'igloo', u: 'umbrella' });
const LAST = group({ t: 'cat hat bat pot goat boat coat nest vest kite quilt', g: 'dog log pig wig bag egg', n: 'sun hen fan pan pin moon spoon lion violin yarn', p: 'map cap mop top zip', d: 'bed', m: 'jam', b: 'bib',
  l: 'bell', k: 'sock lock cake snake', s: 'mouse house', ks: 'fox', ng: 'ring', r: 'chair bear pear jar', ee: 'key', oo: 'igloo', uh: 'umbrella' });
const RIME = group({ at: 'cat hat bat', og: 'dog log', ig: 'pig wig', ap: 'map cap', an: 'fan pan', op: 'mop top', ock: 'sock lock', oon: 'moon spoon', ake: 'cake snake', oat: 'goat boat coat', ouse: 'mouse house', air: 'chair bear pear', est: 'nest vest',
  un: 'sun', ed: 'bed', en: 'hen', ox: 'fox', ot: 'pot', am: 'jam', ag: 'bag', ib: 'bib', in: 'pin', ip: 'zip', ell: 'bell', ee: 'key', ing: 'ring', eg: 'egg', oo: 'igloo', ite: 'kite', ion: 'lion', ilt: 'quilt', ella: 'umbrella', olin: 'violin', arn: 'yarn', ar: 'jar' });
const WORDS = Object.keys(FIRST), CLAPS = w => ({ igloo: 2, apple: 2, cupcake: 2, monkey: 2, rainbow: 2, feather: 2, violin: 3, umbrella: 3, banana: 3, butterfly: 3 }[w] || 1);
/* longer words for clapping, with pictures painted for the other trails; "lion" is never clapped (one clap or two) */
const LENT = { apple: 'm_apple', cupcake: 'm_cupcake', banana: 'm_banana', butterfly: 'm_butterfly', monkey: 'd_monkey', rainbow: 'd_rainbow', feather: 'd_feather' }, picOf = w => LENT[w] || 'w_' + w;
const CLAP_SK = ['syl_long', 'syl_count', 'syl_pick'];
const CVC = 'cat hat bat dog log sun pig wig bed hen map cap fan pan fox mop top pot jam bag bib pin zip'.split(' ');
assert.strictEqual(WORDS.length, 51); [LAST, RIME].forEach(m => assert.deepStrictEqual(Object.keys(m).sort(), WORDS.slice().sort()));
CVC.forEach(w => assert.ok(/^[bcdfghjlmnprstwxz][aeiou][bdgmnptx]$/.test(w), w + ' is consonant, vowel, consonant'));
/* another name a child might fairly give a picture: its first sound, last sound, and the ending it would rhyme with */
const OTHER = { cap: ['hat', 'h', 't', 'at'], hen: ['chicken', 'ch', 'n', ''], coat: ['jacket', 'j', 't', ''], mouse: ['rat', 'r', 't', 'at'], pot: ['pan', 'p', 'n', 'an'], pan: ['pot', 'p', 't', 'ot'], wig: ['hair', 'h', 'r', 'air'],
  jar: ['glass', 'g', 's', ''], jam: ['jar', 'j', 'r', 'ar'], log: ['wood', 'w', 'd', ''], quilt: ['blanket', 'b', 't', ''], dog: ['puppy', 'p', 'ee', ''], violin: ['guitar', 'g', 'r', ''], lock: ['padlock', 'p', 'k', 'ock'], yarn: ['ball', 'b', 'l', ''], mop: ['broom', 'b', 'm', ''], top: ['toy', 't', 'ee', ''] };
const startsF = (w, s) => FIRST[w] === s || (OTHER[w] || [])[1] === s, endsL = (w, s) => LAST[w] === s || (OTHER[w] || [])[2] === s || (LAST[w] === 'ks' && (s === 's' || s === 'k')) || (LAST[w] === 'ng' && (s === 'n' || s === 'g'));
const rhymes = (a, b) => a !== b && RIME[a] === RIME[b], mayRhyme = (a, b) => rhymes(a, b) || (OTHER[a] || [])[3] === RIME[b] || (OTHER[b] || [])[3] === RIME[a] || [['hen', 'pin'], ['pin', 'violin'], ['pin', 'ring']].some(p => p.includes(a) && p.includes(b));
const lookAlike = (a, b) => [['hat', 'cap'], ['pot', 'pan'], ['jam', 'jar']].some(p => p.includes(a) && p.includes(b));
const snd = l => (l === 'c' ? 'k' : l), spell = w => w.split('').map(l => 'ph_' + snd(l));
const MIX = ['bd', 'bp', 'dp', 'pq', 'mn', 'nh', 'nu', 'il', 'ij', 'vw', 'vy', 'ck', 'ei', 'ou', 'sz', 'fv', 'dt', 'gk', 'mw'];   // letters too alike in shape or sound
const mixed = (a, b) => MIX.some(p => p.includes(a) && p.includes(b) && a !== b);

/* ---------- 1. the trail ---------- */
assert.strictEqual(T.id, 'words'); assert.strictEqual(T.name, 'Words & Letters'); assert.strictEqual(T.sub, 'Ages 3 to 6'); assert.strictEqual(T.col, '#4d96ff'); assert.ok(have(T.icon), 'icon');
assert.strictEqual(T.steps.length, 12); assert.strictEqual(T.lands.length, 3); assert.strictEqual(T.per, 4);
assert.strictEqual(T.steps[11][0], 'Big review');
const skillIds = G.skills[lv].map(s => s.id), seen = new Set(), ownOf = [], stops = [];
T.steps.forEach(([title, text, pic, days], i) => {
  const where = 'week ' + (i + 1);
  assert.ok(title && text && typeof pic === 'string' && have(pic), where + ': title, text and a picture that exists');
  assert.ok(text.length < 170 && !(new RegExp('sing' + 'apore', 'i')).test(title + text), where + ': a short lesson');
  assert.ok(Array.isArray(days) && days.length === 5, where + ': five days');
  const before = new Set(seen), own = new Set();
  days.forEach((day, d) => {
    const at = `${where} day ${d + 1}`;
    assert.ok(day.length >= 2 && day.length <= 3, at + ': 2 or 3 stops');
    const n = day.reduce((s, x) => s + x[3], 0); assert.ok(n >= 10 && n <= 14, at + ': 10 to 14 questions (' + n + ')');
    let old = 0;
    day.forEach(([g, l, ss, q, kind]) => {
      assert.strictEqual(g, 'amw', at + ': only its own game'); assert.strictEqual(l, lv); assert.ok(q >= 3 && q <= 6, at + ': 3 to 6 questions a stop');
      assert.ok(T.kinds[kind] && have(T.kinds[kind][2]), at + ': kind ' + kind); assert.ok(ss.length >= 1 && ss.length <= q && new Set(ss).size === ss.length, at + ': every skill of a stop gets a turn');
      ss.forEach(s => { assert.ok(skillIds.includes(s), at + ': skill ' + s); if (before.has(s)) old++; else own.add(s); seen.add(s); });
      stops.push({ at, ss, q });
    });
    if (d < 3) assert.strictEqual(old, 0, at + ': days 1 to 3 are about this week only');
    else if (i > 0) assert.ok(old > 0, at + ': days 4 and 5 bring back an earlier week');
  });
  /* each of the week's own skills is met on days 1 to 3, before it is mixed with anything else */
  const early = new Set(days.slice(0, 3).flatMap(day => day.flatMap(x => x[2])));
  own.forEach(s => assert.ok(early.has(s), `${where}: ${s} is taught before day 4`));
  assert.ok(own.size >= 3, `${where}: at least three skills of its own (${[...own].join(', ')})`);
  ownOf.push([...own]);
});
skillIds.forEach(s => assert.ok(seen.has(s), 'skill ' + s + ' is used by a week'));
assert.strictEqual(new Set(T.steps.map(s => s[0])).size, 12, 'twelve different titles');

/* ---------- 2. thousands of questions ---------- */
const said = new Set(), pool = {}, newWord = new Set();
const recorded = k => !!LG.audioPack[k];
const part = (x, where) => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); said.add(x.k);
  if (x.k.startsWith('new_am_words_')) { const k = x.k.slice(13); assert.strictEqual(NEW[k], x.t, where + ': ' + x.k + ' is one of the new lines'); if (k.startsWith('w_')) newWord.add(k.slice(2)); }
  else assert.ok(recorded(x.k), where + ': ' + x.k + ' is a recorded line'); };
const phOf = x => { assert.ok(/^ph_/.test(x.k), 'a speech sound: ' + x.k); return x.k.slice(3); };
const letterOf = c => { assert.ok(/^l_[a-z]$/.test(c.id), 'a letter card: ' + c.id); return c.id.slice(2); };
const stageText = b => [...String(b).matchAll(/<span class="aq-phrase"[^>]*>([^<]*)<\/span>/g)].map(m => m[1]);
for (const sk of G.skills[lv]) { pool[sk.id] = new Set(); for (const easy of [false, true]) for (let i = 0; i < 700; i++) {
  const it = G.make(lv, ctx(sk.id, { easy })), where = `${sk.id} ${it.key}`;
  assert.strictEqual(it.skill, sk.id); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it)); assert.ok(it.key.startsWith(sk.id + ':'), where + ': key');
  pool[sk.id].add(it.key);
  assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 cards');
  const ok = it.cards.filter(c => c.ok), bad = it.cards.filter(c => !c.ok), board = it.board ? it.board(it) : '', R = ok[0];
  assert.strictEqual(ok.length, 1, where + ': one right card'); assert.strictEqual(it.answer, R.id);
  assert.strictEqual(new Set(it.cards.map(c => c.id)).size, it.cards.length, where + ': no card twice');
  const stage = board.split('<div class="cards">')[0];
  const pics = imgs(stage), cardPics = imgs(it.cards.map(c => c.html).join(''));
  pics.concat(cardPics).forEach(id => { assert.ok(have(id), where + ': picture ' + id); assert.ok(id in spec && (/^w_/.test(id) || (CLAP_SK.includes(sk.id) && Object.values(LENT).includes(id))), where + ': ' + id + ' is one of the trail pictures'); });
  const all = [it.prompt, it.hint1 || [], it.hint2, it.hint3, it.right(R).parts].concat(bad.map(c => it.wrong(c).parts), it.cards.map(c => c.hear || []));
  all.forEach(p => { assert.ok(Array.isArray(p), where + ': parts'); p.forEach(x => part(x, where)); });
  assert.ok(it.prompt.length && it.hint3.length && it.right(R).parts.length, where + ': something is said');
  bad.forEach(c => { const p = it.wrong(c).parts; assert.strictEqual(p[p.length - 1].k, 'fb_try', where + ': a wrong tap ends with "Let\'s try another one."'); });
  assert.ok(it.caption && it.hint2Caption && it.hint3Caption && it.right(R).caption && bad.every(c => it.wrong(c).caption), where + ': captions');
  /* a picture card says its word; a printed word never reads itself out */
  it.cards.forEach(c => { const p = imgs(c.html); if (p.length) { assert.deepStrictEqual(p, [picOf(c.id)], where + ': the card shows its word'); assert.ok(WORDS.includes(c.id) || (CLAP_SK.includes(sk.id) && c.id in LENT)); assert.ok(!CLAP_SK.includes(sk.id) || c.id !== 'lion', where + ': lion is not clapped'); assert.strictEqual(c.hear[0].t, c.id, where + ': a picture says its word'); }
    else if (CVC.includes(c.id)) { assert.ok(!c.hear, where + ': a printed word is not read out'); assert.ok(c.html.includes('>' + c.id + '<'), where + ': the word is printed'); } });
  const P = it.prompt, wd = bad.map(c => c.id), yn = R.id === 'yes' || R.id === 'no', yes = R.id === 'yes', m = it.meta, txt = stageText(stage);
  if (yn) assert.deepStrictEqual(it.cards.map(c => c.id), ['yes', 'no'], where + ': yes then no');
  switch (sk.id) {
    case 'fs_pick': case 'end_pick': { const s = phOf(P[1]), F = sk.id === 'fs_pick' ? startsF : endsL, TBL = sk.id === 'fs_pick' ? FIRST : LAST;
      assert.strictEqual(P[0].k, sk.id === 'fs_pick' ? 'tap_start' : 'tap_end'); assert.strictEqual(TBL[R.id], s, where + ': the right picture'); assert.ok(!OTHER[R.id] || OTHER[R.id][sk.id === 'fs_pick' ? 1 : 2] === s || !['cap', 'hen', 'coat', 'wig', 'jar', 'log', 'quilt', 'violin', 'yarn'].includes(R.id), where + ': an answer a child can name');
      wd.forEach(w => assert.ok(!F(w, s), where + ': ' + w + ' is clearly wrong')); break; }
    case 'fs_yn': case 'end_yn': { const s = phOf(P[2]), w = P[0].t, F = sk.id === 'fs_yn' ? startsF : endsL, TBL = sk.id === 'fs_yn' ? FIRST : LAST;
      assert.deepStrictEqual(pics, ['w_' + w]); assert.strictEqual(yes, TBL[w] === s, where); if (!yes) assert.ok(!F(w, s), where + ': a clear no'); break; }
    case 'fs_not': { const s = phOf(P[1]); assert.ok(!startsF(R.id, s), where); wd.forEach(w => assert.strictEqual(FIRST[w], s, where + ': ' + w + ' starts with the sound')); assert.strictEqual(wd.length, 2); break; }
    case 'fs_same': { const mo = P[1].t; assert.deepStrictEqual(pics, ['w_' + mo]); assert.notStrictEqual(R.id, mo); assert.strictEqual(FIRST[R.id], FIRST[mo], where); wd.forEach(w => assert.ok(!startsF(w, FIRST[mo]) && w !== mo, where + ': ' + w)); break; }
    case 'fs_pair': { const a = P[0].t, b = P[1].t; assert.deepStrictEqual(pics, ['w_' + a, 'w_' + b]); assert.notStrictEqual(a, b); assert.strictEqual(yes, FIRST[a] === FIRST[b], where); if (!yes) assert.ok(!startsF(a, FIRST[b]) && !startsF(b, FIRST[a]) && !rhymes(a, b), where + ': a clear no'); break; }
    case 'fs_odd': { assert.deepStrictEqual(P.slice(0, 3).map(x => x.t), it.cards.map(c => c.id), where + ': the pictures are named in order'); assert.strictEqual(FIRST[wd[0]], FIRST[wd[1]], where + ': two start the same');
      assert.ok(!startsF(R.id, FIRST[wd[0]]) && wd.every(w => !startsF(w, FIRST[R.id])), where + ': the odd one is clear'); break; }
    case 'lt_same': { const l = letterOf(R); assert.deepStrictEqual(txt, [l], where + ': the letter is shown'); bad.forEach(c => assert.ok(!mixed(letterOf(c), l), where + ': not a look-alike')); break; }
    case 'lt_hear': case 'vw_hear': { const s = phOf(P[1]), l = letterOf(R); assert.strictEqual(snd(l), s, where); assert.ok(!it.cards.some(c => c.hear), where + ': the letters do not say the answer');
      bad.forEach(c => assert.ok(snd(letterOf(c)) !== s && !mixed(letterOf(c), l), where + ': ' + c.id + ' is clearly wrong')); if (sk.id === 'vw_hear') assert.ok(it.cards.every(c => 'aeiou'.includes(letterOf(c)))); break; }
    case 'lt_says': { const s = phOf(P[1]), l = txt[0]; assert.strictEqual(txt.length, 1); assert.strictEqual(yes, snd(l) === s, where); if (!yes) assert.ok(!mixed(l, s) && !(l === 'g' && s === 'j') && !(l === 'c' && s === 's'), where + ': a clear no'); break; }
    case 'lt_pic': { const l = txt[0], s = snd(l); assert.strictEqual(R.id[0], l, where); assert.strictEqual(FIRST[R.id], s, where); wd.forEach(w => assert.ok(!startsF(w, s), where + ': ' + w)); break; }
    case 'lt_first': case 'rd_miss': { const w = P[0].t, l = letterOf(R); assert.strictEqual(l, w[0], where); assert.strictEqual(snd(l), FIRST[w], where + ': the letter says the first sound'); assert.ok(pics.includes('w_' + w));
      bad.forEach(c => assert.ok(!startsF(w, snd(letterOf(c))) && !mixed(letterOf(c), l), where + ': ' + c.id)); if (sk.id === 'rd_miss') { assert.ok(CVC.includes(w)); assert.deepStrictEqual(txt, [`_ ${w[1]} ${w[2]}`], where); } break; }
    case 'lt_fit': { const w = P[0].t, l = txt[0]; assert.deepStrictEqual(pics, ['w_' + w]); assert.strictEqual(yes, l === w[0], where); assert.strictEqual(snd(w[0]), FIRST[w]); if (!yes) assert.ok(!startsF(w, snd(l)) && !mixed(l, w[0]), where + ': a clear no'); break; }
    case 'rh_pick': case 'rd_fam': { const t = P[1].t; assert.strictEqual(P[0].k, 'rt_prompt'); assert.ok(rhymes(t, R.id), where + ': they rhyme'); wd.forEach(w => assert.ok(!mayRhyme(w, t) && w !== t, where + ': ' + w + ' does not rhyme'));
      if (sk.id === 'rh_pick') { assert.deepStrictEqual(pics, ['w_' + t]); assert.ok(!mayRhyme(wd[0], wd[1]), where + ': the wrong two do not rhyme with each other'); } else { assert.deepStrictEqual(txt, [t]); assert.ok(it.cards.every(c => CVC.includes(c.id)) && CVC.includes(t)); wd.forEach(w => assert.notStrictEqual(w.slice(1), t.slice(1))); } break; }
    case 'rh_yn': { const a = P[0].t, b = P[1].t; assert.deepStrictEqual(pics, ['w_' + a, 'w_' + b]); assert.strictEqual(yes, rhymes(a, b), where); if (!yes) assert.ok(!mayRhyme(a, b) && a !== b, where + ': a clear no'); break; }
    case 'rh_odd': case 'rd_odd': { assert.deepStrictEqual(P.slice(0, 3).map(x => x.t), it.cards.map(c => c.id), where + ': named in order'); assert.ok(rhymes(wd[0], wd[1]), where + ': two rhyme'); wd.forEach(w => assert.ok(!mayRhyme(R.id, w), where + ': the odd one is clear'));
      if (sk.id === 'rd_odd') assert.ok(it.cards.every(c => CVC.includes(c.id) && !imgs(c.html).length)); break; }
    case 'syl_long': { assert.strictEqual(it.cards.length, 2); assert.ok(CLAPS(R.id) > CLAPS(wd[0]), where); assert.deepStrictEqual(P.slice(1).map(x => x.t), it.cards.map(c => c.id), where + ': named in order'); break; }
    case 'syl_count': { const w = P[0].t; assert.notStrictEqual(w, 'lion'); assert.deepStrictEqual(pics, [picOf(w)]); assert.deepStrictEqual(it.cards.map(c => c.id), ['n1', 'n2', 'n3']); assert.strictEqual(R.id, 'n' + CLAPS(w), where); assert.strictEqual(it.right(R).parts[2].k, 'new_am_words_clap' + CLAPS(w), where + ': the count is said'); break; }
    case 'syl_pick': { const n = +P[0].k.slice(-1); assert.ok(/syl_pick[123]$/.test(P[0].k)); assert.strictEqual(CLAPS(R.id), n, where); wd.forEach(w => assert.notStrictEqual(CLAPS(w), n, where)); assert.deepStrictEqual(P.slice(1).map(x => x.t), it.cards.map(c => c.id)); break; }
    case 'end_letter': case 'rd_last': { const w = P[0].t, l = letterOf(R); assert.ok(CVC.includes(w) && pics.includes('w_' + w)); assert.strictEqual(l, w[2], where); bad.forEach(c => assert.ok(!endsL(w, snd(letterOf(c))) && !mixed(letterOf(c), l), where + ': ' + c.id));
      if (sk.id === 'rd_last') assert.deepStrictEqual(txt, [`${w[0]} ${w[1]} _`], where); break; }
    case 'rd_mid': { const w = P[0].t, l = letterOf(R); assert.ok(CVC.includes(w) && pics.includes('w_' + w)); assert.strictEqual(l, w[1], where); assert.deepStrictEqual(txt, [`${w[0]} _ ${w[2]}`]); bad.forEach(c => assert.ok('aeiou'.includes(letterOf(c)) && !mixed(letterOf(c), l), where + ': ' + c.id)); break; }
    case 'bl_pick': case 'bl_tiles': case 'bl_word': { const w = R.id; assert.ok(it.cards.every(c => CVC.includes(c.id))); assert.strictEqual(P[0].k, 'new_sw_sounds'); assert.deepStrictEqual(P.slice(1, 4).map(x => x.k), spell(w), where + ': the sounds spell the word');
      wd.forEach(x => assert.ok(!lookAlike(x, w), where + ': ' + x)); if (sk.id !== 'bl_tiles') wd.forEach(x => assert.notStrictEqual(x[0], w[0], where)); if (sk.id === 'bl_tiles') assert.deepStrictEqual(txt, [w.split('').join(' ')]); break; }
    case 'bl_yn': { const w = m.word, s = CVC.find(x => spell(x).join() === P.slice(1, 4).map(x => x.k).join()); assert.deepStrictEqual(pics, ['w_' + w]); assert.ok(s && CVC.includes(w)); assert.strictEqual(yes, s === w, where); if (!yes) assert.ok(!lookAlike(s, w) && s[0] !== w[0] && !rhymes(s, w), where + ': a clear no'); break; }
    case 'rd_pic': { const w = txt[0]; assert.strictEqual(R.id, w, where); assert.ok(it.cards.every(c => CVC.includes(c.id) && imgs(c.html).length)); wd.forEach(x => assert.ok(!lookAlike(x, w) && x[0] !== w[0], where + ': ' + x)); assert.strictEqual(P.length, 1, where + ': the word is not read out'); break; }
    case 'rd_word': { assert.deepStrictEqual(pics, ['w_' + R.id], where); wd.forEach(x => assert.ok(!lookAlike(x, R.id) && x[0] !== R.id[0], where + ': ' + x)); assert.strictEqual(P.length, 1, where + ': the picture is not named'); break; }
    case 'rd_hear': { assert.strictEqual(P[1].t, R.id, where); assert.ok(!board, where + ': nothing shown but the words'); wd.forEach(x => assert.notStrictEqual(x[0], R.id[0])); break; }
    case 'rd_yn': { const w = pics[0].slice(2), s = txt[0]; assert.ok(CVC.includes(w) && CVC.includes(s)); assert.strictEqual(yes, w === s, where); if (!yes) assert.ok(!lookAlike(w, s) && w[0] !== s[0], where + ': a clear no'); break; }
    case 'rd_first': case 'rd_end': { const s = phOf(P[1]), at = sk.id === 'rd_first' ? 0 : 2; assert.ok(it.cards.every(c => CVC.includes(c.id) && c.id !== 'fox')); assert.strictEqual(snd(R.id[at]), s, where); assert.strictEqual((at ? LAST : FIRST)[R.id], s, where); wd.forEach(x => assert.notStrictEqual(snd(x[at]), s, where)); break; }
    default: assert.fail('no check written for ' + sk.id);
  }
} }

/* ---------- 3. the new lines, and the pools ---------- */
Object.keys(NEW).forEach(k => assert.ok(said.has('new_am_words_' + k), 'new line ' + k + ' is used'));
Object.keys(LENT).forEach(w => assert.ok(have(LENT[w]) && ['name_', 'wb_w_', 'rw_'].some(p => recorded(p + w)), w + ': a painted picture and a recorded name'));
const noClip = WORDS.filter(w => !['name_', 'wb_w_', 'rw_'].some(p => recorded(p + w)));
assert.deepStrictEqual(Object.keys(NEW).filter(k => k.startsWith('w_')).map(k => k.slice(2)).sort(), noClip.slice().sort(), 'the new word clips are exactly the words with no recording');
assert.deepStrictEqual([...newWord].sort(), noClip.slice().sort());
Object.values(NEW).forEach(t => assert.ok(t.length <= 60 && !(new RegExp('sing' + 'apore', 'i')).test(t), 'a short line: ' + t));
WORDS.forEach(w => assert.ok(have('w_' + w) && ('w_' + w) in spec, 'picture w_' + w));
/* a stop is played the way js/kit.js plays it: its skills in turn, never a question that was asked in the last six */
for (const { at, ss, q } of stops) {
  ss.forEach(s => assert.ok(pool[s].size >= Math.ceil(q / ss.length), `${at}: ${s} has ${pool[s].size} questions for ${Math.ceil(q / ss.length)}`));
  for (let t = 0; t < 150; t++) { const recent = [], keys = [];
    for (let i = 0; i < q; i++) { const it = G.make(lv, ctx(ss[i % ss.length], { idx: i, recent })); keys.push(it.key); recent.push(it.key); if (recent.length > 6) recent.shift(); }
    assert.strictEqual(new Set(keys).size, q, `${at}: no question twice in a stop (${keys.join(' ')})`); }
}
/* a week is not the same handful of questions five times: its own skills have many more questions than a day asks */
ownOf.forEach((own, i) => { const n = own.reduce((s, k) => s + pool[k].size, 0); assert.ok(n >= 30, `week ${i + 1}: ${n} different questions of its own`); });

const lessons = T.steps.map((s, i) => [`new_tr_words_${i + 1}`, s[0] + (/[?!]$/.test(s[0]) ? ' ' : '! ') + s[1]]);
const perWeek = T.steps.map(s => s[3].reduce((a, d) => a + d.reduce((b, x) => b + x[3], 0), 0));
console.log(`words: ${skillIds.length} skills, 12 weeks, ${perWeek.reduce((a, b) => a + b, 0)} questions (${Math.min(...perWeek)} to ${Math.max(...perWeek)} a week)`);
console.log(`new lines: ${Object.keys(NEW).length} (${noClip.length} words, ${Object.keys(NEW).length - noClip.length} question lines), ${lessons.length} lesson lines; not recorded yet: ${Object.keys(NEW).filter(k => !recorded('new_am_words_' + k)).length + lessons.filter(l => !recorded(l[0])).length}`);
console.log('smallest pools: ' + Object.entries(pool).sort((a, b) => a[1].size - b[1].size).slice(0, 6).map(([k, v]) => `${k} ${v.size}`).join(', '));
console.log('t-map-words: ok');

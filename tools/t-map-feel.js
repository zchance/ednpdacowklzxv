/* Feelings & Friends (js/map/feel.js): twelve weeks of five days.  Run: node tools/t-map-feel.js
   The right answer of every question is worked out HERE, from the pictures on the screen and the lines that are spoken, with this file's own tables
   (which feeling a picture shows, which feelings are too close to tell apart, which pictures are calm, kind, helpers ...): never from the card's ok flag. */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map');
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const G = kit.games.amf, T = LG.mapTrails.feel, lv = 'K', NEW = G.newLines, P = 'new_am_feel_';
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', 'feel.json'), 'utf8'));
const clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'feel.json'), 'utf8'));
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
assert.ok(G && T, 'the game amf and the trail feel');
const eq = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);   // the game runs in its own realm: compare plain copies

/* ---- this file's own tables ---- */
const FEELS = ['happy', 'sad', 'angry', 'scared', 'surprised', 'tired'];
const SCENE = { s_cake: 'happy', s_icecream: 'happy', s_tower: 'sad', s_balloon: 'sad', s_mud: 'angry', s_broken: 'angry', s_storm: 'scared', s_dog: 'scared', s_present: 'surprised', s_butterfly: 'surprised', s_bed: 'tired', s_bench: 'tired' };
const BODY = { b_tears: 'sad', b_wet: 'sad', b_fists: 'angry', b_stomp: 'angry', b_shake: 'scared', b_hide: 'scared', b_yawn: 'tired', b_heavy: 'tired', b_smile: 'happy', b_laugh: 'happy', b_jump: 'surprised', b_gasp: 'surprised' };
const PAIRS = [['happy', 'surprised'], ['sad', 'angry'], ['sad', 'tired'], ['sad', 'scared'], ['scared', 'surprised']];   // too close to be right and wrong together
const close = (a, b) => PAIRS.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
const feelOf = id => { const m = /^p_([a-z]+)_[1-4]$/.exec(id); return m && FEELS.includes(m[1]) ? m[1] : SCENE[id] || null; };
const CAT = {};   // every action picture belongs to exactly one group
const cat = (name, ids) => ids.split(' ').forEach(id => { assert.ok(!(id in CAT), id + ' is in one group only'); CAT[id] = name; });
cat('calm', 'c_breathe c_teddy c_book c_draw c_hug'); cat('wild', 'n_throw n_shout n_stomp n_kick');
cat('helper', 'h_mom h_teacher h_police h_doctor h_grandpa'); cat('nohelp', 'x_baby x_cat x_teddy x_fish');
cat('kind', 'k_hugfriend k_ask k_give k_tissue k_turns k_crayons k_flower o_sorry o_fixtower'); cat('unkind', 'u_laugh u_walkaway u_whisper u_grab u_push u_knock u_leftout');
const SHARING = ['k_turns', 'k_crayons', 'k_give', 'o_fixtower'], NOTSHARING = ['u_grab', 'u_push', 'u_knock'];
const ALLSMILE = ['k_turns', 'k_crayons', 'k_flower', 'o_fixtower'];   // kind pictures where nobody is crying
const SITUATION = ['o_bump', 'u_knock', 'u_grab', 'u_push'];
const SET = { hs: ['happy', 'sad'], name1: ['happy', 'sad'], same1: ['happy', 'sad'], as: FEELS.slice(0, 4), name2: FEELS.slice(0, 4), odd2: FEELS.slice(0, 4), same2: FEELS.slice(0, 4) };   // the feelings a skill may show
/* the week a skill belongs to, and its way of asking (a week needs three different ways of its own) */
const WEEK = { hs: [1, 'find'], name1: [1, 'name'], same1: [1, 'same'], as: [2, 'find'], name2: [2, 'name'], odd2: [2, 'odd'], same2: [2, 'same'], st: [3, 'find'], name3: [3, 'name'], odd3: [3, 'odd'], same3: [3, 'same'],
  story: [4, 'story to feeling'], sfind: [4, 'feeling to story'], match: [4, 'face to story'], body: [5, 'clue to feeling'], bodyface: [5, 'clue to face'], bodyscene: [5, 'clue to story'],
  calm: [6, 'which helps'], calmno: [6, 'which does not'], calmyn: [6, 'yes or no'], comfort: [7, 'which helps'], notkind: [7, 'which does not'], friend: [7, 'see the friend, choose'],
  help: [8, 'which helps'], helpno: [8, 'which does not'], helpyn: [8, 'yes or no'], share: [9, 'which helps'], shareno: [9, 'which does not'], shareyn: [9, 'yes or no'],
  kind: [10, 'sort'], kindfind: [10, 'which is kind'], kindfeel: [10, 'how the friend feels'], sorry: [11, 'what to say'], said: [11, 'judge the words'], fix: [11, 'make it better'],
  sceneface: [12, 'story to face'], pairscene: [12, 'same'], belong: [12, 'odd group']
};
const ids = G.skills[lv].map(s => s.id);
eq(ids.slice().sort(), Object.keys(WEEK).sort(), 'the skills are the ones this test knows');
['hs', 'as', 'st', 'story', 'body', 'calm', 'comfort', 'help', 'share', 'kind', 'sorry'].forEach(s => assert.ok(ids.includes(s), 'the first skill ' + s + ' is kept'));

/* ---- 1. the recorded lines have not changed ---- */
let recorded = 0;
Object.keys(LG.audioPack).filter(k => k.startsWith(P)).forEach(k => { recorded++; assert.strictEqual(NEW[k.slice(P.length)], clips[k], k + ': a recorded line keeps its words'); });
assert.ok(recorded >= 71, 'the recorded lines are found (' + recorded + ')');
Object.keys(clips).filter(k => k.startsWith(P)).forEach(k => assert.strictEqual(NEW[k.slice(P.length)], clips[k], k + ': a listed line keeps its words'));
Object.values(NEW).forEach(t => assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(t) && t.length <= 90, 'a short line: ' + t));

/* ---- 2. the weeks ---- */
assert.strictEqual(T.steps.length, 12); assert.strictEqual(T.lands.length * T.per, 12);
const firstWeek = {}, usedIn = T.steps.map(() => new Set());
T.steps.forEach(([title, text, pic, days], i) => {
  const w = i + 1, where = `week ${w}`;
  assert.strictEqual(clips[`new_tr_feel_${w}`], title + (/[?!]$/.test(title) ? " " : "! ") + text, where + ': the lesson line is the recorded one');
  assert.strictEqual(pic, 'L' + w); assert.ok(have(pic), where + ': lesson picture');
  assert.ok(Array.isArray(days) && days.length === 5, where + ': five days');
  days.forEach((stops, d) => {
    const at = `${where} day ${d + 1}`;
    assert.ok(Array.isArray(stops) && stops.length >= 2 && stops.length <= 3, at + ': 2 or 3 stops');
    const n = stops.reduce((s, x) => s + x[3], 0); assert.ok(n >= 10 && n <= 14, at + ': 10 to 14 questions (' + n + ')');
    stops.forEach(st => { const [g, l, ss, q, kind] = st; assert.strictEqual(st.length, 5); assert.strictEqual(g, 'amf'); assert.strictEqual(l, lv); assert.ok(Number.isInteger(q) && q >= 2 && q <= 6, at + ': 2 to 6 questions in a stop');
      assert.ok(T.kinds[kind] && have(T.kinds[kind][2]), at + ': kind ' + kind); assert.ok(ss.length >= 1 && ss.length <= q && new Set(ss).size === ss.length, at + ': every skill of a stop is asked');
      ss.forEach(s => { assert.ok(WEEK[s], at + ': skill ' + s); assert.ok(WEEK[s][0] <= w, at + ': ' + s + ' is taught in week ' + WEEK[s][0] + ', not yet'); usedIn[i].add(s); if (!(s in firstWeek)) firstWeek[s] = w; }); });
    const sk = new Set(stops.flatMap(x => x[2])), own = [...sk].filter(s => WEEK[s][0] === w), old = [...sk].filter(s => WEEK[s][0] < w);
    assert.ok(own.length >= 1, at + ': the week\'s own idea is asked every day');
    if (d < 3 && w < 12) assert.ok(stops.reduce((s, x) => s + (x[2].every(k => WEEK[k][0] === w) ? x[3] : 0), 0) >= n - 4, at + ': days 1 to 3 are about this week');
    if (d >= 3 && w > 1) assert.ok(old.length >= 1, at + ': an earlier week comes back');
    if (d === 4) assert.ok(own.length >= 3, at + ': the last day checks at least three ways of asking');
  });
  const own = ids.filter(s => WEEK[s][0] === w);
  own.forEach(s => assert.ok(usedIn[i].has(s) && firstWeek[s] === w, where + ': its own skill ' + s + ' starts here'));
  assert.ok(own.length >= 3 && new Set(own.map(s => WEEK[s][1])).size >= 3, where + ': three ways of asking of its own');
  assert.ok(new Set(days.slice(0, 3).flatMap(d => d.flatMap(x => x[2])).filter(s => WEEK[s][0] === w).map(s => WEEK[s][1])).size >= 3, where + ': three ways by day 3');
  assert.notStrictEqual(JSON.stringify(days[0]), JSON.stringify(days[1]), where + ': day 2 is not day 1 again');
});
ids.forEach(s => assert.ok(s in firstWeek, 'skill ' + s + ' is used by a week'));

/* ---- 3. every question of every skill ---- */
const said = new Set(), seen = {};
const part = (x, where) => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); said.add(x.k);
  if (x.k.startsWith(P)) assert.strictEqual(NEW[x.k.slice(P.length)], x.t, where + ': ' + x.k + ' is a line of this game'); else assert.ok(LG.audioPack[x.k], where + ': ' + x.k + ' is a recorded line'); };
const allOf = (list, names, where) => list.forEach(c => assert.ok(names.includes(CAT[c.id]), `${where}: ${c.id} must be ${names.join(' or ')}`));
function answer(sk, it, where) {   // the id of the card that is right, worked out from what is shown and said
  const board = it.board ? it.board(it) : '', stage = imgs(board.split('<div class="cards">')[0]), cards = it.cards, asks = it.prompt.map(x => x.k.startsWith(P) ? x.k.slice(P.length) : x.k);
  const cf = c => feelOf(imgs(c.html)[0]), one = list => { assert.strictEqual(list.length, 1, where + ': exactly one card fits (' + list.map(c => c.id) + ')'); return list[0].id; };
  const fair = f => cards.forEach(c => { const g = /^(yes|no)$/.test(c.id) ? null : cf(c); if (g && g !== f) assert.ok(!close(f, g), `${where}: ${g} is too close to ${f}`); });
  const allow = fs2 => (SET[sk] ? fs2.forEach(f => assert.ok(SET[sk].includes(f), `${where}: ${f} is not taught yet`)) : 0);
  const yn = yes => { eq(cards.map(c => c.id), ['yes', 'no'], where + ': yes then no'); cards.forEach(c => assert.strictEqual(c.hear[0].k, 'sw_w_' + c.id)); return yes ? 'yes' : 'no'; };
  const form = WEEK[sk][1];
  if (form === 'find' || sk === 'sfind') { const f = asks[0].replace('who_', ''); assert.ok(FEELS.includes(f), where); assert.strictEqual(stage.length, 0); cards.forEach(c => assert.ok(!c.hear && !/aq-word/.test(c.html), where + ': the pictures do not say their feeling'));
    cards.forEach(c => assert.ok(sk === 'sfind' ? c.id in SCENE : /^p_/.test(c.id), where)); allow(cards.map(cf)); fair(f); return one(cards.filter(c => cf(c) === f)); }
  if (form === 'name' || sk === 'story') { eq(asks, ['how_feel']); assert.strictEqual(stage.length, 1); const f = feelOf(stage[0]); assert.ok(f && (sk === 'story') === (stage[0] in SCENE), where);
    cards.forEach(c => { assert.ok(FEELS.includes(c.id) && cf(c) === c.id && imgs(c.html)[0] !== stage[0], where + ': the card shows its own feeling on another child'); assert.strictEqual(c.hear[0].k, P + 'w_' + c.id); assert.ok(c.html.includes(`>${c.id}<`)); });
    allow(cards.map(c => c.id)); fair(f); return one(cards.filter(c => c.id === f)); }
  if (form === 'same') { eq(asks, ['same_q']); assert.strictEqual(stage.length, 2); assert.notStrictEqual(stage[0], stage[1]); const a = feelOf(stage[0]), b = feelOf(stage[1]); assert.ok(a && b, where);
    assert.strictEqual(sk === 'pairscene', stage.filter(x => x in SCENE).length === 1, where); if (sk !== 'pairscene') assert.ok(stage.every(x => /^p_/.test(x))); allow([a, b]); if (a !== b) assert.ok(!close(a, b), `${where}: ${a} and ${b} are too close to call different`); return yn(a === b); }
  if (form === 'odd') { eq(asks, ['odd_q']); const fsx = cards.map(cf), kinds = [...new Set(fsx)]; assert.strictEqual(kinds.length, 2, where + ': two feelings'); allow(fsx); assert.ok(!close(kinds[0], kinds[1]), where + ': ' + kinds + ' are too close');
    cards.forEach(c => assert.ok(!c.hear && /^p_/.test(c.id))); assert.ok(cards.length >= 3); return one(cards.filter(c => fsx.filter(f => f === cf(c)).length === 1)); }
  if (sk === 'match' || sk === 'sceneface') { eq(asks, ['match_q']); assert.strictEqual(stage.length, 1); const f = feelOf(stage[0]); assert.strictEqual(stage[0] in SCENE, sk === 'sceneface');
    cards.forEach(c => { assert.strictEqual(c.id in SCENE, sk === 'match', where); assert.ok(!c.hear && !/aq-word/.test(c.html)); }); fair(f); return one(cards.filter(c => cf(c) === f)); }
  if (/^body/.test(sk)) { assert.strictEqual(asks.length, 1); const f = BODY[asks[0]]; assert.ok(f, where + ': a body clue'); assert.strictEqual(stage.length, 0); assert.ok(NEW[asks[0]].endsWith('How do you feel?'));
    cards.forEach(c => assert.strictEqual(c.id in SCENE, sk === 'bodyscene', where)); if (sk === 'body') cards.forEach(c => assert.strictEqual(c.hear[0].k, P + 'w_' + cf(c))); else cards.forEach(c => assert.ok(!c.hear)); fair(f); return one(cards.filter(c => cf(c) === f)); }
  const pickOne = (q, yes, no, among) => { eq(asks, [q], where); assert.strictEqual(stage.length, 0); cards.forEach(c => assert.ok(!c.hear && (!among || among.includes(c.id)), where + ': ' + c.id)); allOf(cards, [yes, no], where); return one(cards.filter(c => CAT[c.id] === yes)); };
  const yesNo = (q, yes, no, among) => { eq(asks, [q], where); assert.strictEqual(stage.length, 1); assert.ok([yes, no].includes(CAT[stage[0]]) && (!among || among.includes(stage[0])), where + ': ' + stage[0]); return yn(CAT[stage[0]] === yes); };
  if (sk === 'calm') return pickOne('calm_q', 'calm', 'wild');
  if (sk === 'calmno') return pickOne('calmno_q', 'wild', 'calm');
  if (sk === 'calmyn') return yesNo('calmyn_q', 'calm', 'wild');
  if (sk === 'comfort') return pickOne('comfort_q', 'kind', 'unkind');
  if (sk === 'notkind') return pickOne('notkind_q', 'unkind', 'kind');
  if (sk === 'friend') { eq(asks, ['comfort_q']); assert.strictEqual(stage.length, 1); assert.strictEqual(feelOf(stage[0]), 'sad', where + ': the friend above is sad'); allOf(cards, ['kind', 'unkind'], where); return one(cards.filter(c => CAT[c.id] === 'kind')); }
  if (sk === 'help') return pickOne('help_q', 'helper', 'nohelp');
  if (sk === 'helpno') return pickOne('helpno_q', 'nohelp', 'helper');
  if (sk === 'helpyn') return yesNo('helpyn_q', 'helper', 'nohelp');
  const SH = SHARING.concat(NOTSHARING);
  if (sk === 'share') { pickOne('share_q', 'kind', 'unkind', SH); return one(cards.filter(c => SHARING.includes(c.id))); }
  if (sk === 'shareno') { pickOne('shareno_q', 'unkind', 'kind', SH); return one(cards.filter(c => NOTSHARING.includes(c.id))); }
  if (sk === 'shareyn') return yesNo('shareyn_q', 'kind', 'unkind', SH);
  if (sk === 'kind') { eq(asks, ['kind_q']); assert.strictEqual(stage.length, 1); eq(cards.map(c => c.id).sort(), ['kind', 'unkind']); cards.forEach(c => eq(imgs(c.html), ['i_' + c.id])); assert.ok(['kind', 'unkind'].includes(CAT[stage[0]]), where); return CAT[stage[0]]; }
  if (sk === 'kindfind') return pickOne('kindfind_q', 'kind', 'unkind');
  if (sk === 'kindfeel') { eq(asks, ['kindfeel_q']); assert.strictEqual(stage.length, 1); const k = CAT[stage[0]]; assert.ok(k === 'unkind' || ALLSMILE.includes(stage[0]), where + ': the friend in the picture shows the feeling');
    eq(cards.map(c => c.id).sort(), ['happy', 'sad']); cards.forEach(c => assert.strictEqual(cf(c), c.id)); return k === 'unkind' ? 'sad' : 'happy'; }
  if (sk === 'sorry') { assert.strictEqual(asks.length, 2); assert.ok(SITUATION.includes(asks[0]) && asks[1] === 'sorry_q' && stage[0] === asks[0], where); cards.forEach(c => { assert.ok(/^p_(sorry|haha|away|notme)$/.test(c.id)); assert.strictEqual(c.hear[0].k, P + c.id); }); return one(cards.filter(c => c.id === 'p_sorry')); }
  if (sk === 'said') { assert.strictEqual(asks.length, 4); assert.ok(SITUATION.includes(asks[0]) && stage[0] === asks[0] && asks[1] === 'then_said' && asks[3] === 'kind_q', where); assert.ok(['p_sorry', 'p_haha', 'p_away'].includes(asks[2]), where + ': words that are clearly kind or unkind');
    eq(cards.map(c => c.id).sort(), ['kind', 'unkind']); cards.forEach(c => eq(imgs(c.html), ['i_' + c.id])); return asks[2] === 'p_sorry' ? 'kind' : 'unkind'; }
  if (sk === 'fix') return pickOne('fix_q', 'kind', 'unkind');
  if (sk === 'belong') { eq(asks, ['new_spy_sort_q']); assert.strictEqual(cards.length, 4); const cs = cards.map(c => CAT[c.id]), groups = [...new Set(cs)]; assert.strictEqual(groups.length, 2, where + ': two groups');
    assert.ok(['calm,wild', 'helper,nohelp', 'kind,unkind'].includes(groups.slice().sort().join()), where + ': the two groups are opposites: ' + groups); const odd = one(cards.filter(c => cs.filter(x => x === CAT[c.id]).length === 1));
    assert.notStrictEqual(CAT[odd], 'helper', where + ': a baby among the others would be a second person'); cards.filter(c => CAT[c.id] === 'kind').forEach(c => assert.ok(ALLSMILE.includes(c.id), where + ': a kind picture with a crying child would not stand out')); return odd; }
  assert.fail('no rule for ' + sk);
}
for (const sk of ids) { seen[sk] = new Set(); for (const easy of [false, true]) for (let i = 0; i < 500; i++) {
  const it = G.make(lv, ctx(sk, { easy })), where = `amf ${sk} ${it.key}`; seen[sk].add(it.key);
  assert.strictEqual(it.skill, sk); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it));
  assert.ok(it.key.startsWith(sk === 'hs' || sk === 'as' || sk === 'st' ? 'fq:' : sk + ':'), where + ': the key names the skill');
  assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 answers');
  const ok = it.cards.filter(c => c.ok); assert.strictEqual(ok.length, 1, where + ': exactly one right card');
  const board = it.board ? it.board(it) : '', pics = imgs(board || it.cards.map(c => c.html).join(''));   // a board draws its cards itself
  assert.ok(pics.length >= it.cards.length - (it.cards[0].id === 'yes' || /^p_(sorry|haha|away|notme)$/.test(it.cards[0].id) ? it.cards.length : 0), where + ': pictures');
  pics.forEach(id => { assert.ok(have(id), where + ': picture ' + id); assert.ok(id in spec, where + ': ' + id + ' is in the picture list'); });
  assert.strictEqual(new Set(pics).size, pics.length, where + ': no picture twice on the screen');
  assert.strictEqual(answer(sk, it, where), ok[0].id, where + ': the right card is the one this test works out'); assert.strictEqual(it.answer, ok[0].id);
  const yes = it.right(ok[0]); [it.prompt, it.hint2, it.hint3, yes.parts].concat(it.cards.filter(c => !c.ok).map(c => it.wrong(c).parts), it.cards.map(c => c.hear || [])).forEach(p => { assert.ok(Array.isArray(p)); p.forEach(x => part(x, where)); });
  assert.ok(it.prompt.length && it.hint3.length && it.caption && it.hint2Caption && it.hint3Caption && yes.caption, where + ': words on the screen and a spoken answer');
  assert.strictEqual(yes.parts[0].k, ok[0].id === 'no' ? 'cel_great' : 'fb_yes', where + ': "Yes!" is never said after the No card');
  it.cards.filter(c => !c.ok).forEach(c => { const w = it.wrong(c).parts; assert.strictEqual(w[w.length - 1].k, 'fb_try', where + ': a wrong tap ends gently'); });
} }
Object.keys(NEW).forEach(k => assert.ok(said.has(P + k) || k === 'how', 'line ' + k + ' is used'));
ids.filter(s => /^(same|pairscene|.*yn$|kind$|kindfeel|said)/.test(s)).forEach(s => { let y = 0; const N = 400; for (let i = 0; i < N; i++) { const it = G.make(lv, ctx(s)); if (['yes', 'kind', 'happy'].includes(it.answer)) y++; } assert.ok(y > N * 0.3 && y < N * 0.7, s + ': about half are yes (' + y + ')'); });

/* ---- 4. a stop never asks the same question twice (played as the kit plays it: the skills in turn, the last six questions remembered) ---- */
const weekKeys = T.steps.map(() => new Set());
T.steps.forEach(([, , , days], i) => days.forEach((stops, d) => stops.forEach(([, , ss, q]) => { for (let run = 0; run < 150; run++) { const recent = [], keys = [];
  for (let n = 0; n < q; n++) { const it = G.make(lv, ctx(ss[n % ss.length], { idx: n, recent })); keys.push(it.key); recent.push(it.key); if (recent.length > 6) recent.shift(); if (WEEK[ss[n % ss.length]][0] === i + 1) weekKeys[i].add(it.key); }
  assert.strictEqual(new Set(keys).size, keys.length, `week ${i + 1} day ${d + 1} [${ss}] x${q}: no question twice in a stop (${keys})`); } })));
weekKeys.forEach((s, i) => assert.ok(s.size >= 12, `week ${i + 1}: at least 12 different questions of its own (${s.size})`));

const total = T.steps.map(s => s[3].reduce((a, d) => a + d.reduce((b, x) => b + x[3], 0), 0));
console.log('ok: Feelings & Friends, ' + ids.length + ' skills, questions per week ' + total.join(' ') + ', lines ' + Object.keys(NEW).length + ' (' + Object.keys(NEW).filter(k => !LG.audioPack[P + k]).length + ' not recorded), own questions per week ' + weekKeys.map(s => s.size).join(' '));

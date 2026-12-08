/* Make Ten: generator and play checks.  node tools/t-mt.js
   Every level and skill is generated 300 times for each of easy/not easy, adult/not adult and warm-up check/ordinary play, as the
   kit would ask for it (rounds of 6 or 7 with the same "recent" list the kit keeps). Tap-driven questions (fill the frame, pair
   match, two ways, the fact-family house) are played through with a stand-in for the kit's api, so their spoken lines and their
   scoring calls are checked too. At the end fact-family houses are played through the real kit and the stored records are read
   back from LG.store.db.items (MT-015: one house = one scored question). */
const assert = require('assert'), fs = require('fs'), path = require('path');
const h = require('./harness')(); const { LG, S, kit } = h;
const NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'mt.json'), 'utf8'));
const mt = kit.games.mt; assert.ok(mt, 'mt is registered');
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });
const used = new Set();
const same = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);   // the game's arrays come from the harness's own script context
function parts(ps, where) {
  assert.ok(Array.isArray(ps), where + ': not a list of parts');
  for (const x of ps) {
    assert.ok(x && typeof x.k === 'string' && typeof x.t === 'string' && x.t.length, where + ': bad part ' + JSON.stringify(x));
    assert.ok(x.k in LG.audioPack || x.k in NEW, `${where}: clip key "${x.k}" is neither recorded nor in tools/new-clips/mt.json`);
    if (/^new_/.test(x.k)) assert.strictEqual(x.t, NEW[x.k], `${where}: words for ${x.k} differ from the new-clips list`);
    used.add(x.k);
  }
}
const fb = (f, where) => { assert.ok(f && typeof f.caption === 'string', where + ': feedback has no caption'); parts(f.parts, where); return f; };
/* a stand-in for the kit's api: records what the question does with it */
function fake() {
  const els = {}, rec = { right: [], wrong: [], said: [], logs: 0 };
  const el = id => (els[id] = els[id] || (() => { const s = new Set(); return { id, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => (f ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, getAttribute: () => null }; })());
  const K = { hint: 0, hinted: false, maxHint: 0, wrongs: 0, lock: false, done: false, modelled: false };
  return { rec, K, el, sfx() {}, setCap() {}, armIdle() {}, clearIdle() {}, live: () => true, log() { rec.logs++; },
    say(ps) { parts(ps, 'said in play'); rec.said.push(ps); return Promise.resolve(true); },
    right(e, f, extra) { fb(f, 'right'); rec.right.push({ f, extra }); K.done = true; },
    wrong(e, f, extra) { fb(f, 'wrong'); assert.ok(!extra || !('a' in extra), 'a wrong tap must not overwrite the kit\'s "a" (wrong taps so far): it decides whether the tap is scored'); rec.wrong.push({ f, extra }); K.wrongs++; } };
}
const finger = (i, on) => ({ classList: { contains: c => c === 'on' && on }, getAttribute: a => (a === 'data-i' ? String(i) : null) });
const stageOf = it => it.board().split('<div class="cards">')[0];
const countOf = (s, re) => (s.match(re) || []).length;

const DECL = { B: ['m5', 'glance', 'm10', 'hide5'], K: ['pairs10', 'apart', 'teen', 'hide10'], 1: ['bonds20', 'family', 'strategy', 'missing'], 2: ['fluency20', 'hundred', 'nextten', 'bonds100'], 3: ['factfam', 'missingfactor', 'divfact', 'bonds1000'] };
for (const lv of kit.LV) same(mt.skills[lv].map(s => s.id), DECL[lv], `skills of ${lv}: the old ids keep their order and the new one is last`);
mt.skills.B.concat(mt.skills.K).forEach(s => assert.ok(s.label && !/[_:]/.test(s.label), 'plain label ' + s.id));
same(mt.how('B'), [], 'no "how" line when no question is on screen');

const seen = { forms: {}, keys: {}, types: {}, chkForms: {}, dbl: {}, pos: {}, arr: {}, tiles: {} };
const HOUSE = { family: 20, fluency20: 20, hundred: 100, factfam: 100 };   // skills with houses, and the largest number allowed in one
const ARR = { factfam: 'array', missingfactor: 'array', divfact: 'groups' };
const calc = (x, o, y) => (o === '+' ? x + y : o === '−' ? x - y : o === '×' ? x * y : o === '÷' ? x / y : NaN);
const svgOf = html => { const i = html.indexOf('<svg class="mt-arr'); return i < 0 ? '' : html.slice(i, html.indexOf('</svg>', i) + 6); };
const keysOf = ps => ps.map(x => x.k).join(' ');
const bondNums = html => (html.match(/>(\d+)<\/text>/g) || []).map(x => parseInt(x.slice(1), 10));
let made = 0, houses = 0;
async function checkItem(it, lv, sk, easy, adult, ctx) {
  const chk = !!ctx.check, where = `${lv}/${sk}${easy ? '/easy' : ''}${chk ? '/check' : ''} ${it.key}`, BK = lv === 'B' || lv === 'K';
  /* desc: one short plain phrase for the grown-up report */
  assert.ok(typeof it.desc === 'string' && it.desc.trim().length >= 5 && it.desc.length <= 110, where + ': desc is a short phrase: ' + it.desc);
  assert.ok(!/undefined|NaN|null|\b(she|her|he|his)\b/i.test(it.desc), where + ': desc wording: ' + it.desc);
  const before = (it.board ? it.board() : '') + it.target;
  assert.strictEqual(it.skill, sk, where + ': skill'); assert.ok(DECL[lv].includes(it.skill), where + ': skill is declared');
  assert.ok(!it.say, where + ': no say item' + (adult ? '' : ' when no grown-up is there'));
  assert.ok(typeof it.key === 'string' && it.key.length > 2, where + ': key'); assert.ok(typeof it.caption === 'string' && it.caption, where + ': caption');
  assert.strictEqual(typeof it.target, 'string', where + ': target');
  seen.types[lv + it.type] = 1; (seen.keys[lv + sk] = seen.keys[lv + sk] || new Set()).add(it.key);
  ['prompt', 'promptShort'].forEach(f => parts(it[f], where + ' ' + f));
  ['hint1', 'hint2', 'hint2Replace', 'hint3', 'hint3Replace', 'how'].forEach(f => { if (it[f] != null) parts(it[f], where + ' ' + f); });
  (it.extraKeys || []).forEach(k => assert.ok(k in LG.audioPack || k in NEW, where + ': extraKeys ' + k));
  if (it.cards) { assert.strictEqual(new Set(it.cards.map(c => c.id)).size, it.cards.length, where + ': card ids are unique'); it.cards.forEach(c => { if (c.hear) parts(c.hear, where + ' hear'); }); }
  const html = (it.board ? it.board() : '') + it.target; assert.ok(!/undefined|NaN|\bnull\b/.test(html), where + ': drawing has a hole in it');
  /* the "how" line fits the question (bug: "Look at the boxes..." used to play before every kind of question) */
  const how = (it.how || []).map(x => x.k);
  if (how.includes('mt_how')) assert.ok(it.type === 'more' && it.form === 'pick', where + ': "Look at the boxes... tap the number" only before a frame with number cards');
  if (how.includes('new_mt_fill')) assert.ok(it.form === 'build' && it.a > 0, where + ': "put one in every empty box" only before a frame she fills');
  if (!(it.type === 'more' && it.form !== 'fingers')) assert.strictEqual(how.length, 0, where + ': no "how" line for this kind of question');

  const plain = ['glance', 'teen', 'hide', 'eq', 'apart1'].includes(it.type) || (it.type === 'more' && it.form !== 'build');
  if (chk) {
    /* the warm-up check: a one-answer number-card question, and answering it changes nothing on screen (no right/wrong feedback) */
    assert.ok(plain, where + ': a warm-up check only gets one-answer card questions, not ' + it.type + (it.form ? ':' + it.form : ''));
    assert.ok(Array.isArray(it.cards) && it.cards.length >= 2 && it.cards.filter(c => c.ok).length === 1 && !it.tap && !it.say, where + ': cards, exactly one right, no own tap');
    it.cards.forEach(c => assert.ok(/^n\d+$/.test(c.id) && /class="num"/.test(c.html), where + ': number cards'));
    it.cards.filter(c => !c.ok).forEach(c => it.wrong(c)); assert.strictEqual((it.board ? it.board() : '') + it.target, before, where + ': a wrong answer in a check shows nothing');
    it.right(it.cards.find(c => c.ok)); assert.strictEqual((it.board ? it.board() : '') + it.target, before, where + ': a right answer in a check shows nothing');
    await h.flush(); assert.strictEqual((it.board ? it.board() : '') + it.target, before, where + ': and nothing changes a moment later');
    (seen.chkForms[lv + sk] = seen.chkForms[lv + sk] || new Set()).add(it.type + (it.form ? ':' + it.form : ''));
  } else assert.notStrictEqual(it.type, 'apart1', where + ': the one-answer "two parts" form is only for the warm-up check');
  if (plain) {
    const ok = it.cards.filter(c => c.ok); assert.strictEqual(ok.length, 1, where + ': exactly one right card');
    assert.strictEqual(it.answer, ok[0].id, where + ': answer points at the right card');
    assert.strictEqual(it.cards.length, BK && easy ? 2 : 3, where + ': number of choices');
    assert.ok(!it.tap, where + ': plain choice uses the kit flow');
    it.cards.filter(c => !c.ok).forEach(c => fb(it.wrong(c), where + ' wrong()'));
    fb(it.right(ok[0]), where + ' right()');
  }
  if (it.type === 'more') {
    if (!chk) (seen.forms[lv + sk] = seen.forms[lv + sk] || new Set()).add(it.form + (easy ? ':easy' : ''));
    assert.strictEqual(it.f + it.a, it.size, where + ': parts add up'); assert.strictEqual(it.key, `m${it.size}:${it.f}`, where + ': key');
    assert.strictEqual(it.size, sk === 'm5' ? 5 : 10, where + ': total'); if (sk === 'm5') assert.ok(/^m5:/.test(it.key), 'MT-AC-001');
    if (chk) assert.notStrictEqual(it.form, 'build', where + ': no frame to fill in a warm-up check');
    else assert.ok(easy ? it.form !== 'build' : it.form !== 'pick', where + ': numeral pick is for easy and fingers questions; otherwise she fills the frame');
    assert.strictEqual(it.desc, `${it.f} and ? make ${it.size}${it.form === 'fingers' ? ' (fingers)' : ''}`, where + ': desc');
    if (lv === 'K') assert.notStrictEqual(it.form, 'fingers', where);
    if (easy) assert.ok(it.a >= 1 && it.a <= (it.size === 5 ? 3 : 4), where + ': easy keeps the missing part small and not zero');
    if (lv === 'B' && !easy && ctx.idx === 0) assert.ok(it.f > 0 && it.f < it.size, where + ': a round does not open on a zero question');
    /* the number bond beside the frame: whole and the known part, the missing part empty */
    assert.ok(/mt-bond/.test(it.target) && countOf(it.target, /mt-bn [a-z]+ empty/g) === 1, where + ': bond with one empty part');
    same((it.target.match(/>(\d+)<\/text>/g) || []).map(x => parseInt(x.slice(1), 10)), [it.size, it.f], where + ': bond shows the whole and the known part only');
    assert.ok(!/make \d+!|\d and \d/.test(it.caption), where + ': caption does not print the answer');
  }
  if (it.type === 'more' && it.form === 'build') {
    assert.strictEqual(it.answer, 'check'); assert.ok(!it.cards, where + ': no number cards');
    const b = it.board(); assert.strictEqual(countOf(b, /class="mt-box"/g), it.a, where + ': one empty box per missing counter'); assert.strictEqual(countOf(b, /data-id="check"/g), 1);
    const api = fake();
    if (it.a > 0) {   // check pressed too soon: one wrong, "still empty", nothing over
      it.tap('check', api); assert.strictEqual(api.rec.wrong.length, 1, where + ': check with empty boxes is a miss'); assert.strictEqual(api.rec.wrong[0].f.parts[0].k, 'mt_under');
      it.tap('b' + it.f, api); same(it.put, [it.f]); it.tap('b' + it.f, api); same(it.put, [], where + ': a counter can be taken out again');
    }
    for (let i = it.f; i < it.size; i++) it.tap('b' + i, api);
    it.tap('b' + (it.f - 1), api); it.tap('b' + it.size, api);   // boxes that are not hers to fill
    assert.strictEqual(it.put.length, it.a, where + ': she can only fill the empty boxes'); assert.strictEqual(countOf(it.board(), /class="mt-box on"/g), it.a, where + ': the board is drawn from what she placed');
    if (it.a) assert.strictEqual(api.rec.said[api.rec.said.length - 1][0].k, 'num_' + it.a, where + ': Ollie counts the counters as they go in');
    it.tap('check', api); assert.strictEqual(api.rec.right.length, 1, where + ': full frame + check is right'); assert.strictEqual(api.rec.wrong.length, it.a > 0 ? 1 : 0);
    assert.ok(api.rec.right[0].f.parts.some(x => x.k === 'mt_make_' + it.size), where + ': Ollie says the bond');
    assert.ok(api.rec.right[0].f.caption.includes(`${it.f} and ${it.a} make ${it.size}`), where + ': the number is confirmed');
    it.onHint(2); it.onHint(3); assert.ok(/mt-build clue model/.test(it.board()));
  }
  if (it.type === 'more' && it.form !== 'build') {
    /* finger tool: taps change the count, say it, and are never an answer */
    const api = fake(), up = () => it.f + it.add; it.add = 0; it.over = 0;   // right() above put the answer on the hand
    assert.strictEqual(countOf(it.board(), /data-act="mt-finger"/g), it.size, where + ': one tappable finger each'); assert.strictEqual(countOf(it.board(), /class="mt-finger on[" ]/g), it.f, where + ': the question\'s fingers start up');
    let n = 0;
    if (it.f > 0) { it.act('mt-finger', finger(0, true), api); assert.strictEqual(it.add, 0, where + ': the question\'s own fingers stay up'); }
    while (up() < it.size) { it.act('mt-finger', finger(up(), false), api); n++; assert.strictEqual(it.add, n, where + ': finger count goes up'); assert.strictEqual(api.rec.said[api.rec.said.length - 1][0].k, 'num_' + n, where + ': Ollie says the count'); }
    assert.strictEqual(n, it.a, where + ': fingers she can put up = the answer'); assert.ok(it.board().includes(`>${n}</b>`), where + ': the count shows beside the hands');
    assert.strictEqual(countOf(it.board(), /mt-finger on mt-add/g), n, where + ': her fingers are marked');
    if (n) { it.act('mt-finger', finger(up() - 1, true), api); assert.strictEqual(it.add, n - 1, where + ': a finger can go down again'); }
    api.K.lock = true; const before = it.add; it.act('mt-finger', finger(up(), false), api); assert.strictEqual(it.add, before, where + ': no finger taps while Ollie is answering');
    assert.strictEqual(api.rec.right.length + api.rec.wrong.length + api.rec.logs, 0, where + ': finger taps are not answers and are not logged');
    it.add = 0;
  }
  if (it.type === 'more' && it.form === 'pick' && !chk) {
    /* stale overlay timer: wrong, then right before the 2.6 s reset; the frame must stay full */
    const bad = it.cards.find(c => !c.ok), n = +bad.id.slice(1); await h.flush();
    it.wrong(bad); assert.strictEqual(it.fill, n, where + ': the wrong number is shown on the frame');
    it.right(it.cards.find(c => c.ok)); assert.strictEqual(it.fill, it.a);
    await h.flush(); assert.strictEqual(it.fill, it.a, where + ': the old timer does not empty the frame during "Yes!"');
    it.wrong(bad); await h.flush(); assert.strictEqual(it.fill, 0, where + ': with no answer after it, the wrong fill is cleared');
    assert.ok(/mt-stage mt-fr/.test(it.board()));
  }
  if (it.type === 'glance') { const n = +it.answer.slice(1); assert.ok(n >= 1 && n <= (easy ? 3 : 5)); assert.strictEqual(countOf(it.target, /<circle/g), n, where + ': dots shown'); it.cards.filter(c => !c.ok).forEach(c => assert.ok(!it.wrong(c).parts.some(x => x.k === 'num_' + n), where + ': a wrong tap does not say the answer')); }
  if (it.type === 'teen') { const n = +it.answer.slice(1); assert.ok(n >= 11 && n <= (easy ? 15 : 19)); it.cards.forEach(c => assert.ok(+c.id.slice(1) >= 11 && +c.id.slice(1) <= 20)); }
  if (it.type === 'hide') {
    const total = sk === 'hide5' ? 5 : 10; assert.strictEqual(it.total, total); assert.strictEqual(it.v + it.h, total); assert.ok(it.h >= 1 && it.h <= (easy ? (total === 5 ? 2 : 3) : total), where + ': how many hide');
    assert.strictEqual(it.answer, 'n' + it.h); assert.strictEqual(it.key, `h${total}:${it.h}`);
    if (!easy && it.v !== it.h) assert.ok(it.cards.some(c => c.id === 'n' + it.v), where + ': the number she can see is one of the choices');
    if (easy) assert.ok(!it.cards.some(c => c.id === 'n' + it.v && !c.ok), where + ': easy leaves the see-count out');
    it.cards.forEach(c => assert.ok(/dots-art/.test(c.html), where + ': numerals with dots'));
    const fresh0 = hOf(lv, sk, easy, it);   // a fresh copy: right() above lifted the cup on this one
    let s = stageOf(fresh0); assert.strictEqual(countOf(s, /fill="#ff5a5f"/g), fresh0.v, where + ': only the dots in view are drawn'); assert.strictEqual(countOf(s, /fill="#4d96ff"/g), 0, where + ': nothing under the cup shows'); assert.ok(!/mt-hidesvg clue/.test(s) && !/mt-cup up/.test(s));
    same((fresh0.target.match(/>(\d+)<\/text>/g) || []).map(x => parseInt(x.slice(1), 10)), [total, fresh0.v], where + ': bond shows the whole and the part in view');
    fresh0.onHint(2); s = stageOf(fresh0); assert.ok(/mt-hidesvg clue/.test(s) && !/mt-cup up/.test(s), where + ': clue shows the frame, cup stays down'); assert.strictEqual(countOf(s, /mt-hbox e"/g), fresh0.h, where + ': empty boxes = hidden dots');
    fresh0.onHint(3); s = stageOf(fresh0); assert.ok(/mt-cup up/.test(s), where + ': model lifts the cup'); assert.strictEqual(countOf(s, /fill="#4d96ff"/g), fresh0.h, where + ': the hidden dots are shown');
    same(fresh0.hint3.map(x => x.k), Array.from({ length: fresh0.h }, (_, i) => 'num_' + (i + 1)), where + ': model counts the hidden dots');
    if (fresh0.v !== fresh0.h && !easy) assert.strictEqual(fresh0.wrong({ id: 'n' + fresh0.v }).parts[0].k, 'new_mt_hide_see');
  }
  if (it.type === 'pairs') {
    const t = it.t, n = easy ? 4 : 6; assert.strictEqual(it.deck.length, n, where + ': deck size'); assert.strictEqual(it.cards.length, n);
    const b = it.board(); assert.strictEqual(countOf(b, /class="card mt-pc up/g), n, where + ': every card is face up'); assert.ok(!/mt-back|mt-memory/.test(b + it.cls), where + ': no face-down memory cards');
    const vs = it.deck.map(d => d.v).sort((x, y) => x - y); for (let i = 0; i < n / 2; i++) assert.strictEqual(vs[i] + vs[n - 1 - i], t, where + ': the deck is made of pairs');
    if (easy) assert.ok(!vs.includes(0), where + ': easy has no zero card');
    const api = fake();
    /* a pair that does not make the total: cards were in view, so one real miss; then choose and un-choose (not an answer); then perfect play */
    const x = it.deck[0], y = it.deck.find(d => d.id !== x.id && d.v + x.v !== t); assert.ok(y, where);
    it.tap(x.id, api); assert.strictEqual(it.sel, x.id); if (it.hint2Replace) parts(it.hint2Replace, where + ' pair clue');
    it.tap(y.id, api); assert.strictEqual(api.rec.wrong.length, 1); assert.strictEqual(it.sel, null); assert.strictEqual(it.hint2Replace, null);
    it.tap(x.id, api); it.tap(x.id, api); assert.strictEqual(it.sel, null, where + ': tapping the chosen card again lets go of it'); assert.strictEqual(api.rec.wrong.length, 1);
    api.K.wrongs = 0; api.rec.wrong = [];
    for (const d of it.deck) { if (it.matched.includes(d.id)) continue; const q = it.deck.find(o => o.id !== d.id && !it.matched.includes(o.id) && o.v + d.v === t); it.tap(d.id, api); it.tap(q.id, api); }
    assert.strictEqual(api.rec.wrong.length, 0, where + ': a child who knows every pair is never marked wrong'); assert.strictEqual(api.rec.right.length, 1, where + ': all pairs found = right, once');
    assert.strictEqual(countOf(it.board(), /mt-pc up found/g), n);
  }
  if (it.type === 'apart') {
    const n = +it.key.slice(3); assert.ok(n >= 4 && n <= (easy ? 6 : 10)); assert.strictEqual(it.cards.length, 4);
    const ok = it.cards.filter(c => c.ok), bad = it.cards.filter(c => !c.ok); assert.strictEqual(ok.length, 2, where + ': two ways'); assert.ok(ok.some(c => c.id === it.answer));
    ok.forEach(c => assert.strictEqual(c.x + c.y, n)); bad.forEach(c => { assert.notStrictEqual(c.x + c.y, n); assert.ok(c.x >= 1 && c.y >= 1 && c.x <= 10 && c.y <= 10); if (easy) assert.ok(Math.abs(c.x + c.y - n) >= 2, where + ': easy wrong cards are well off'); });
    assert.strictEqual(new Set(it.cards.map(c => c.x + ',' + c.y)).size, 4, where + ': four different cards');
    /* hint laundering: a hinted first way, then the second way; the kit's hint counters must be left alone */
    const api = fake(); Object.assign(api.K, { hint: 2, hinted: true, maxHint: 2 });
    it.tap(bad[0].id, api); assert.strictEqual(api.rec.wrong.length, 1);
    it.tap(ok[0].id, api); same([api.K.hint, api.K.hinted, api.K.maxHint], [2, true, 2], where + ': the hint count is not reset after the first way');
    assert.strictEqual(it.answer, ok[1].id); it.tap(ok[0].id, api); it.tap(ok[1].id, api); assert.strictEqual(api.rec.right.length, 1);
  }
  if (it.type === 'apart1') {
    /* "3 and what number make 8?": the bond with one part empty and number cards */
    assert.strictEqual(sk, 'apart'); const n = +it.key.slice(4), m = /^(\d+) and \? make (\d+)$/.exec(it.desc); assert.ok(m && +m[2] === n, where + ': desc');
    const a = +m[1], b = +it.answer.slice(1); assert.ok(n >= 4 && n <= (easy ? 6 : 10) && a >= 1 && b >= 1 && a + b === n, where + ': parts');
    same(it.prompt.map(x => x.k), ['num_' + a, 'mt_and', 'nw_what', 'mt_makes', 'num_' + n], where + ': the question is made of recorded words');
    same(bondNums(it.target), [n, a], where + ': bond shows the whole and one part'); assert.strictEqual(countOf(it.target, /mt-bn [a-z]+ empty/g), 1);
    it.cards.forEach(c => assert.ok(+c.id.slice(1) >= 0 && +c.id.slice(1) <= 10 && /dots-art|<b>0<\/b>/.test(c.html), where + ': cards'));
    same((it.caption.match(/\d+/g) || []).map(Number), [a, n], where + ': the caption names the part and the whole only');
  }
  /* MT-012: arrays and equal groups. Rows times columns is the product, the picture has that many dots, and no numeral. */
  if (it.type === 'eq' || it.type === 'house') {
    const want = it.type === 'house' ? (sk === 'factfam' ? 'array' : null) : ARR[sk] || null;
    if (!want) assert.ok(!it.array && !/mt-arr/.test(before), where + ': no array here');
    else {
      const A0 = it.array; assert.ok(A0 && A0.kind === want && A0.r >= 2 && A0.c >= 2 && A0.r <= 9 && A0.c <= 9, where + ': ' + want + ' ' + JSON.stringify(A0));
      const product = it.type === 'house' ? it.roof[2] : Math.max(+it.answer.slice(1), ...it.key.split(/[^0-9]+/).filter(Boolean).map(Number));
      assert.strictEqual(A0.r * A0.c, product, where + ': rows × columns = the product');
      const svg = svgOf(before); assert.ok(svg && new RegExp('class="mt-arr mt-' + (want === 'groups' ? 'groups' : 'array') + '"').test(svg), where + ': the drawing is there and not lit up yet');
      assert.strictEqual(countOf(svg, /<circle/g), product, where + ': one dot for each'); assert.strictEqual(countOf(svg, /class="mt-arow"/g), A0.r, where + ': the rows (or rings) are grouped');
      assert.ok(!/<text|>\s*\d/.test(svg), where + ': the drawing prints no numeral');
      if (it.type === 'eq') {
        const ans = +it.answer.slice(1), tk = it.key.split(':')[1];
        if (sk === 'missingfactor') assert.strictEqual(/^Q/.test(tk) ? A0.r : A0.c, ans, where + ': the missing factor is the rows (or the columns)');
        if (sk === 'divfact') assert.strictEqual(/Q$/.test(tk) ? A0.c : A0.r, ans, where + ': the answer is how many in a group (or how many groups)');
        same(it.hint2Replace.map(x => x.k), [want === 'groups' ? 'new_mt_groups' : 'new_mt_rows'], where + ': the clue says what to count');
        assert.ok(!/\d/.test(it.hint2Caption + it.hint2Replace.map(x => x.t).join(' ')), where + ': the clue names no number'); assert.strictEqual(it.hint2Drop, true);
        assert.strictEqual(it.desc, it.caption + (want === 'groups' ? ' with equal groups' : ' with an array'), where + ': desc');
        (seen.arr[sk] = seen.arr[sk] || new Set()).add(A0.r + 'x' + A0.c);
      }
    }
  }
  if (it.type === 'house') {
    houses++;
    const lim = HOUSE[sk]; assert.ok(lim && lv !== 'B' && lv !== 'K', where + ': houses belong to the family skills from 1st grade on');
    assert.ok(!chk && ctx.idx > 0, where + ': never in a warm-up check, never the first question of a round');
    assert.ok(!/^hs:/.test(ctx.recent[ctx.recent.length - 1] || ''), where + ': never two houses running');
    const [a, b, T] = it.roof, mul = sk === 'factfam', dbl = a === b, F = it.facts, own = new Set(it.roof);
    assert.ok(a <= b && (mul ? a * b : a + b) === T && a >= (sk === 'hundred' ? 10 : 2) && T <= lim, where + ': roof ' + it.roof);
    if (sk === 'hundred') assert.ok(T === 100 && a % 10 === 0 && b % 10 === 0, where + ': tens that make 100');
    if (sk === 'family' || sk === 'fluency20') assert.ok(T <= 20, where + ': within 20');
    if (mul) assert.ok(T <= 100 && a <= 9 && b <= 9, where + ': within 100');
    assert.strictEqual(it.desc, `Fact family ${a}, ${b}, ${T}${mul ? ' with an array' : ''}`, where + ': desc');
    /* the facts: true, only the roof's numbers, no row twice, a double has two rows */
    assert.strictEqual(F.length, dbl ? 2 : 4, where + ': ' + (dbl ? 'a double has two facts' : 'four facts'));
    assert.strictEqual(new Set(F.map(f => f.text)).size, F.length, where + ': no duplicate rows');
    F.forEach(f => {
      assert.strictEqual(calc(f.x, f.o, f.y), f.z, where + ': true fact ' + f.text); [f.x, f.y, f.z].forEach(v => assert.ok(own.has(v) && v >= 0 && v <= lim, where + ': only roof numbers in ' + f.text));
      assert.ok((mul ? ['×', '÷'] : ['+', '−']).includes(f.o), where + ': operation'); assert.strictEqual(f.text, `${f.x} ${f.o} ${f.y} = ${f.z}`);
      assert.strictEqual(f.tk.filter(x => x === 'Q').length, 1, where + ': one empty box in ' + f.tk.join(' ')); assert.strictEqual(f.ans, [f.x, f.y, f.z][f.pos]);
      same(f.tk.map(x => (x === 'Q' ? f.ans : x)), [f.x, f.o, f.y, '=', f.z], where + ': the box holds the number that is missing');
      (seen.pos[sk] = seen.pos[sk] || new Set()).add(f.pos);
    });
    assert.ok(F.some(f => f.pos !== 2), where + ': the empty box is not always the result'); assert.ok(F.some(f => f.pos === 2), where + ': and sometimes it is');
    assert.strictEqual(new Set(F.map(f => f.o)).size, 2, where + ': both operations of the family');
    if (dbl) seen.dbl[sk] = 1;
    /* the tiles: every roof number, near misses up to four (three when easier), all in range, in order */
    const tn = it.tiles.map(t => t.n); assert.strictEqual(new Set(tn).size, tn.length, where + ': tile numbers are different'); same(tn, tn.slice().sort((x, y) => x - y), where + ': tiles in order');
    own.forEach(v => assert.ok(tn.includes(v), where + ': tile for ' + v)); assert.strictEqual(tn.length, easy ? 3 : 4, where + ': number of tiles');
    it.tiles.forEach(t => { assert.strictEqual(t.own, own.has(t.n)); assert.ok(t.n >= 1 && t.n <= lim, where + ': tile in range ' + t.n); assert.strictEqual(t.id, 'n' + t.n); });
    (seen.tiles[sk] = seen.tiles[sk] || new Set()).add(tn.length + (dbl ? 'd' : ''));
    assert.ok(!it.cards && typeof it.tap === 'function' && !it.hint2Drop, where + ': the house runs its own taps');
    /* the drawing: three numbers in the roof, one row per fact, the first is the one to do, one tile each */
    const b0 = it.board();
    same((b0.match(/class="mt-rn">(\d+)</g) || []).map(x => parseInt(x.split('>')[1], 10)), it.roof, where + ': the roof holds the three numbers');
    assert.strictEqual(countOf(b0, /class="mt-hrow /g), F.length); assert.strictEqual(countOf(b0, /class="mt-hrow cur"/g), 1); assert.strictEqual(countOf(b0, /class="mt-hrow todo"/g), F.length - 1);
    assert.strictEqual(countOf(b0, /class="mt-blank/g), F.length, where + ': one empty box in every row'); assert.strictEqual(countOf(b0, /data-act="k-card" data-id="n\d+"/g), tn.length);
    assert.ok(!/mt-blank (in|ghost|bad)/.test(b0) && !/mt-bond/.test(it.target) && !/ hi"/.test(b0), where + ': nothing is given away at the start');
    /* every tile has a speaker that says its own number (free: it names the tile, not the one that fits) */
    assert.strictEqual(countOf(b0, /data-act="k-hear" data-id="n\d+"/g), tn.length, where + ': a speaker on every tile');
    it.tiles.forEach(t => { const hp = mt.hear(t.id, it); assert.ok(hp && hp.length && hp.every(x => x.k in LG.audioPack), where + ': tile ' + t.n + ' says its number'); });
    assert.ok(!it.hearHint, where + ': hearing a tile is not a hint');
    assert.strictEqual(it.answer, 'n' + F[0].ans); assert.strictEqual(it.caption, F[0].tk.map(x => (x === 'Q' ? '?' : x)).join(' '));
    same(it.hint2Replace.map(x => x.k), ['new_mt_same'], where + ': the clue line'); assert.ok(!/\d/.test(it.hint2Caption), where + ': the clue names no number');
    const api = fake(), script = houses % 2 === 0, step = async () => { await h.flush(); };
    let wrongs = 0;
    if (script) {
      /* a wrong tile: one api.wrong, the number sits in the box for a moment, the fact stays the one to do */
      const bad = it.tiles.find(t => t.n !== F[0].ans); it.tap(bad.id, api); wrongs = 1;
      assert.strictEqual(api.rec.wrong.length, 1, where + ': a wrong tile is a miss'); assert.ok(api.rec.wrong[0].extra && api.rec.wrong[0].extra.pic, where + ': what was chosen is kept');
      assert.ok(new RegExp(`mt-blank bad">${bad.n}<`).test(it.board()) && it.cur === 0, where + ': the wrong number shows in the box'); await step();
      assert.ok(!/mt-blank bad/.test(it.board()), where + ': and is taken out again'); Object.assign(api.K, { hint: 1, hinted: true, maxHint: 1 });   // as the kit does after a wrong tap
      /* step 1: the fact again */
      assert.strictEqual(keysOf(it.hint1), 'mt_fam ' + keysOf(it.promptShort), where + ': step 1 repeats the fact'); assert.ok(it.promptShort.some(x => x.k === 'nw_what'), where + ': the question leaves the number out');
      /* step 2, the clue: no answer. The bond (or the lit rows), and one tile that is not in the roof goes while more than three are left */
      it.onHint(2, api); Object.assign(api.K, { hint: 2, maxHint: 2 });
      const gone = it.tiles.filter(t => t.gone); assert.strictEqual(gone.length, tn.length > 3 ? 1 : 0, where + ': tiles dropped at the clue'); gone.forEach(t => assert.ok(!t.own, where + ': a roof number never goes away'));
      assert.strictEqual(countOf(it.board(), /class="card gone"/g), gone.length); assert.ok(!/mt-blank (in|ghost)/.test(it.board()), where + ': the clue does not fill the box');
      if (mul) assert.ok(/mt-arr mt-array hi"/.test(it.board()), where + ': the clue lights the rows'); else same(bondNums(it.target.split('mt-eqt')[0]), [T, a, b], where + ': the clue shows the family as a number bond');
      it.onHint(2, api); assert.strictEqual(it.tiles.filter(t => t.gone).length, gone.length, where + ': the clue drops a tile once only');
      if (gone.length) { it.tap(gone[0].id, api); assert.strictEqual(api.rec.wrong.length, 1, where + ': a tile that went away cannot be tapped'); }
      /* step 3, the model: the number shows faintly, Ollie says the whole fact, the tile to tap is the answer */
      it.onHint(3, api); Object.assign(api.K, { hint: 3, maxHint: 3, modelled: true });
      assert.ok(new RegExp(`mt-blank ghost">${F[0].ans}<`).test(it.board()), where + ': the model shows the number in the box'); parts(it.hint3, where + ' model'); assert.ok(!it.hint3.some(x => x.k === 'nw_what'), where + ': the model says the whole fact');
      assert.ok(it.hint3Caption.includes(F[0].text), where + ': model caption'); assert.strictEqual(it.hintEl(), null);   // no page here; on the page it is the tile whose data-id is it.answer
    }
    for (let i = 0; i < F.length; i++) {
      const f = F[i], last = i === F.length - 1;
      assert.strictEqual(it.cur, i); assert.strictEqual(it.answer, 'n' + f.ans); ['prompt', 'promptShort', 'hint1', 'hint3'].forEach(k => parts(it[k], where + ' fact ' + i + ' ' + k));
      assert.ok(typeof it.target === 'string' && it.target.includes('mt-eqt') && !/undefined|NaN|\bnull\b/.test(it.target + it.board()), where + ': drawing at fact ' + i);
      const said = api.rec.said.length; it.tap('n' + f.ans, api);
      assert.strictEqual(it.cur, i + 1, where + ': the right tile fills the box'); assert.strictEqual(countOf(it.board(), /class="mt-hrow done"/g), i + 1); assert.ok(new RegExp(`mt-blank in">${f.ans}<`).test(it.board()));
      assert.ok(!it.model && !/mt-blank ghost/.test(it.board()), where + ': the model is for one fact only');
      if (!last) {
        assert.strictEqual(api.rec.right.length, 0, where + ': the house is not finished until every fact is in');
        if (script) same([api.K.hint, api.K.hinted, api.K.maxHint], [0, true, 3], where + ': the next fact starts the ladder again, but the house stays hinted');
        assert.strictEqual(api.rec.said.length, said + 1); const line = api.rec.said[said], q = line.findIndex(x => x.k === 'nw_what');
        assert.ok(q >= 5 && line.slice(0, q).filter(x => x.k === 'nw_equals').length >= 1, where + ': Ollie says the finished fact, then asks the next: ' + keysOf(line));
        const dt = it.tiles.find(t => !t.gone && t.n !== F[i + 1].ans); it.tap(dt.id, api); assert.strictEqual(api.rec.wrong.length, wrongs, where + ': a double tap is not an answer to the next fact'); assert.strictEqual(it.cur, i + 1);
        await step();
      }
    }
    assert.strictEqual(api.rec.right.length, 1, where + ': one api.right for the whole house'); assert.strictEqual(api.rec.wrong.length, wrongs, where + ': and no other wrongs'); assert.strictEqual(api.rec.logs, 0, where + ': facts are not logged one by one');
    assert.strictEqual(api.rec.right[0].f.parts[0].k, 'fb_yes'); assert.strictEqual(countOf(it.board(), /class="mt-hrow done"/g), F.length);
    it.tiles.forEach(t => it.tap(t.id, api)); assert.strictEqual(api.rec.right.length + api.rec.wrong.length, 1 + wrongs, where + ': taps after the last fact do nothing');
    await step();
  }
  if (it.type === 'eq') {
    assert.ok(!/mt-tri/.test(it.target), where + ': no triangle');
    assert.strictEqual(it.desc.indexOf(it.caption), 0, where + ': desc starts with the equation');
    if (sk === 'family' || sk === 'factfam') {
      assert.ok(it.fam && /mt-bond/.test(it.target), where + ': fact family shows the number bond'); assert.strictEqual(countOf(it.target, /mt-bn [a-z]+ empty/g), 1, where + ': one number of the family is left empty');
      const ans = +it.answer.slice(1), [a, b, T] = it.fam, shown = (it.target.split('mt-eqt')[0].match(/>(\d+)<\/text>/g) || []).map(x => parseInt(x.slice(1), 10));
      assert.strictEqual({ whole: T, pa: a, pb: b }[it.miss], ans, where + ': the empty one is the answer');
      same(shown, [T, a, b].filter((x, i) => ['whole', 'pa', 'pb'][i] !== it.miss), where + ': the bond shows the other two numbers, not the answer');
    } else assert.ok(!/mt-bond/.test(it.target));
  }
}
/* a second copy of the same hide question, untouched by the checks above */
function hOf(lv, sk, easy, like) { for (let i = 0; i < 2000; i++) { const it = mt.make(lv, { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: sk, easy, adult: false }); if (it.key === like.key) return it; } throw new Error('no copy of ' + like.key); }

/* ---- MT-015 through the real kit: a house is one scored question. The records are read back from LG.store.db.items. ---- */
const settle = async () => { for (let r = 0; r < 3; r++) { for (let i = 0; i < 8; i++) await Promise.resolve(); await h.flush(); } for (let i = 0; i < 8; i++) await Promise.resolve(); };
async function stage(lv, sk, pred) {
  kit.start('mt', lv); await settle(); await settle();   // the round's own first question and its timers are out of the way
  const K = kit.state; assert.ok(K && K.item && K.id === 'mt' && K.level === lv, 'a round is running');
  let it; for (let i = 0; i < 20000 && !(it && it.type === 'house' && (!pred || pred(it))); i++) it = mt.make(lv, { idx: 2, recent: [], p, shuffle, pick, rnd, round: K, history: [], skill: sk, easy: false, adult: false, check: false });
  assert.ok(it && it.type === 'house', 'a house for ' + sk);
  Object.assign(K, { item: it, idx: 1, hint: 0, hintReq: false, lock: false, wrongs: 0, idleN: 0, done: false, modelled: false, hinted: false, maxHint: 0 });   // what kit.js next() sets for a new question
  return { K, it, from: S.db.items.length, stars: K.stars };
}
const recsFrom = n => S.db.items.slice(n);
async function finishHouse(it, K) { while (it.cur < it.facts.length) { assert.ok(!K.lock, 'tiles are open'); it.tap('n' + it.facts[it.cur].ans, kit.api); await settle(); } }
async function playHouses() {
  assert.strictEqual(S.current().id, p.id);
  for (const [lv, sk] of [['1', 'family'], ['2', 'fluency20'], ['2', 'hundred'], ['3', 'factfam']]) for (const dbl of [false, true]) {
    const pred = it => (it.roof[0] === it.roof[1]) === dbl, tag = `${lv}/${sk}${dbl ? ' (double)' : ''}`;
    /* (a) every fact right the first time: exactly one record, right and first-try, and the star */
    { const { K, it, from, stars } = await stage(lv, sk, pred); await finishHouse(it, K);
      const r = recsFrom(from); assert.strictEqual(r.length, 1, tag + ' (a): one record for the whole house, not one per fact');
      assert.ok(r[0].ok === true && r[0].ft === true && r[0].g === 'mt' && r[0].l === lv && r[0].s === 'mt:' + sk && r[0].q === it.key && r[0].h === 0 && !r[0].w && r[0].p === p.id, tag + ' (a): ' + JSON.stringify(r[0]));
      assert.strictEqual(K.stars, stars + 1, tag + ' (a): a star'); assert.ok(K.idx === 2 && K.item !== it, tag + ' (a): the round moves on to the next question'); }
    /* (b) one wrong fact, then all right: one miss (a = 0) and one right record that is not first-try */
    { const { K, it, from, stars } = await stage(lv, sk, pred);
      it.tap('n' + it.facts[0].ans, kit.api); await settle(); assert.strictEqual(it.cur, 1);
      const bad = it.tiles.find(t => t.n !== it.facts[1].ans); it.tap(bad.id, kit.api); assert.ok(K.lock, tag + ' (b): tiles lock while Ollie answers');
      await settle(); assert.strictEqual(K.hint, 1, tag + ' (b): the wrong tile starts the hint ladder'); assert.strictEqual(it.cur, 1); await finishHouse(it, K);
      const r = recsFrom(from); assert.strictEqual(r.length, 2, tag + ' (b): a miss and the finished house');
      assert.ok(r[0].ok === false && r[0].a === 0 && r[0].ft === false && S.isMiss(r[0]) && r[0].pic && r[0].s === 'mt:' + sk, tag + ' (b) miss: ' + JSON.stringify(r[0]));
      assert.ok(r[1].ok === true && r[1].ft === false && r[1].w === 1 && r[1].q === it.key, tag + ' (b) right: ' + JSON.stringify(r[1]));
      assert.strictEqual(K.stars, stars, tag + ' (b): no star after a wrong tile');
      if (kit.describe) assert.strictEqual(kit.describe(it), it.desc, tag + ': the report line is desc');
      if ('t' in r[0]) assert.strictEqual(r[0].t, it.desc, tag + ' (b): the miss says what was asked'); }
    /* two wrong facts: still one scored miss */
    { const { K, it, from } = await stage(lv, sk, pred);
      let bad = it.tiles.find(t => t.n !== it.facts[0].ans); it.tap(bad.id, kit.api); await settle();
      it.tap('n' + it.facts[0].ans, kit.api); await settle(); assert.strictEqual(K.hint, 0);
      bad = it.tiles.find(t => !t.gone && t.n !== it.facts[1].ans); it.tap(bad.id, kit.api); await settle();
      await finishHouse(it, K);
      const r = recsFrom(from); assert.strictEqual(r.length, 3, tag + ': two wrong tiles and the house'); same(r.map(x => x.ok), [false, false, true]); same([r[0].a, r[1].a], [0, 1]);
      assert.strictEqual(r.filter(S.isMiss).length, 1, tag + ': only the first wrong fact is scored'); assert.ok(r[2].ft === false && r[2].w === 2); }
    /* (c) the lightbulb three times (repeat, clue, model), then she places every fact: the house completes, as practice */
    { const { K, it, from, stars } = await stage(lv, sk, pred);
      for (let s2 = 1; s2 <= 3; s2++) { kit.api.nextHint(true); await settle(); assert.strictEqual(K.hint, s2); }
      assert.ok(K.modelled && it.model && it.clue && new RegExp(`mt-blank ghost">${it.facts[0].ans}<`).test(it.board()), tag + ' (c): the model shows the first fact');
      it.tap('n' + it.facts[0].ans, kit.api); await settle();
      same([K.hint, K.hinted, K.maxHint, it.model], [0, true, 3, false], tag + ' (c): the next fact has its own ladder, the house stays hinted');
      kit.api.nextHint(true); await settle(); assert.strictEqual(K.hint, 1, tag + ' (c): step 1 again on the second fact');
      await finishHouse(it, K);
      const r = recsFrom(from); assert.strictEqual(r.length, 1, tag + ' (c): one record');
      assert.ok(r[0].ok === true && r[0].ft === false && r[0].h === 3 && r[0].hr === true && !r[0].w, tag + ' (c): ' + JSON.stringify(r[0])); assert.strictEqual(K.stars, stars, tag + ' (c): no star after the model'); }
  }
  /* mastery sees each house as one question: per skill above, 2 first-try houses and 4 that were missed or hinted */
  const st = kit.skillStat(p.id, 'mt', 'hundred'); assert.strictEqual(st.n, 8, 'eight houses finished in "hundred": ' + JSON.stringify(st)); assert.strictEqual(st.scored, 6, 'two first-try and four missed houses are six scored questions');
}

(async () => {
  const freq = {};
  for (const lv of kit.LV) for (const sk of DECL[lv]) for (const easy of [false, true]) for (const adult of [false, true]) for (const check of [false, true]) {
    const total = mt.total(lv); let recent = [], last = null;
    for (let i = 0; i < 300; i++) {
      const idx = i % total; if (idx === 0) { recent = []; last = null; }
      const ctx = { idx, recent, p, shuffle, pick, rnd, round: { id: 'mt', level: lv, total, idx }, history: [], skill: sk, easy, adult, check };
      const it = mt.make(lv, ctx); made++;
      if (!check) { const q = freq[lv + sk] = freq[lv + sk] || { n: 0, h: 0 }; q.n++; if (it.type === 'house') q.h++; }
      await checkItem(it, lv, sk, easy, adult, ctx); await h.flush();   // run the question's timers so none are left for the next one
      assert.strictEqual(mt.check(it, lv), undefined, `${lv}/${sk} check()`);
      if (lv === 'B' || lv === 'K') assert.notStrictEqual(it.key, last, `${lv}/${sk}${easy ? '/easy' : ''}: the same question twice running (${it.key})`);
      last = it.key; recent.push(it.key); if (recent.length > 6) recent.shift();   // as kit.js next() does
    }
  }
  /* tiny pools: many more rounds, no question twice running, and the zero cases turn up */
  for (const [lv, sk] of [['B', 'm5'], ['B', 'glance'], ['B', 'm10'], ['B', 'hide5'], ['K', 'pairs10'], ['K', 'apart'], ['K', 'teen'], ['K', 'hide10']]) for (const easy of [false, true]) {
    const total = mt.total(lv);
    for (let r = 0; r < 1500; r++) { const recent = []; let last = null; for (let idx = 0; idx < total; idx++) { const it = mt.make(lv, { idx, recent, p, shuffle, pick, rnd, round: {}, history: [], skill: sk, easy, adult: false }); assert.notStrictEqual(it.key, last, `${lv}/${sk}: ${it.key} twice running`); last = it.key; recent.push(it.key); if (recent.length > 6) recent.shift(); if (!easy) seen.keys[lv + sk].add(it.key); if (it.type === 'more') seen.forms[lv + sk].add(it.form + ':' + it.f); } }
  }
  const m5 = seen.keys.Bm5; ['m5:0', 'm5:1', 'm5:2', 'm5:3', 'm5:4', 'm5:5', 'p5:0,1,2'].forEach(k => assert.ok(m5.has(k), 'make 5 includes ' + k));
  ['build:0', 'build:5', 'fingers:0', 'fingers:5'].forEach(k => assert.ok(seen.forms.Bm5.has(k), 'zero case on make 5: ' + k));   // empty frame, full frame ("zero more"), no fingers, all fingers
  assert.strictEqual(seen.keys.Bglance.size, 5); assert.strictEqual(seen.keys.Bhide5.size, 5); assert.strictEqual(seen.keys.Khide10.size, 10);
  for (let f = 0; f <= 10; f++) assert.ok(seen.keys.Kpairs10.has('m10:' + f), 'K pairs to 10 include ' + f);
  assert.ok(seen.forms.Bm5.has('build') && seen.forms.Bm5.has('fingers') && seen.forms.Bm5.has('pick:easy') && seen.forms.Bm5.has('fingers:easy') && !seen.forms.Bm5.has('pick') && !seen.forms.Bm5.has('build:easy'), 'B make 5 forms: ' + [...seen.forms.Bm5].filter(x => !/:\d/.test(x)));
  assert.ok(seen.forms.Kpairs10.has('build') && seen.forms.Kpairs10.has('pick:easy') && !seen.forms.Kpairs10.has('pick'), 'K pairs10 forms');
  ['Bmore', 'Bglance', 'Bpairs', 'Bhide', 'Kmore', 'Kpairs', 'Kapart', 'Kapart1', 'Kteen', 'Khide', '1eq', '2eq', '3eq', '1house', '2house', '3house'].forEach(t => assert.ok(seen.types[t], 'type seen: ' + t));
  /* the warm-up check got its number-card form at every level and skill */
  for (const lv of kit.LV) for (const sk of DECL[lv]) assert.ok(seen.chkForms[lv + sk] && seen.chkForms[lv + sk].size, `check questions for ${lv}/${sk}`);
  same([...seen.chkForms.Kapart], ['apart1']); same([...seen.chkForms.Kpairs10], ['more:pick']); same([...seen.chkForms.Bm5].sort(), ['more:fingers', 'more:pick']);
  /* MT-006: about one question in three of a family skill is a house; the other skills have none */
  for (const lv of ['1', '2', '3']) for (const sk of DECL[lv]) {
    const q = freq[lv + sk], share = q.h / q.n;
    if (HOUSE[sk]) assert.ok(share > 0.22 && share < 0.4, `${lv}/${sk}: houses are ${Math.round(share * 100)}% of the questions`); else assert.strictEqual(q.h, 0, `${lv}/${sk} has no houses`);
  }
  for (const sk of Object.keys(HOUSE)) {
    assert.ok(seen.dbl[sk], 'a double came up in ' + sk); same([...seen.pos[sk]].sort(), [0, 1, 2], 'the empty box is in every position in ' + sk);
    ['4', '3', '4d', '3d'].forEach(k => assert.ok(seen.tiles[sk].has(k), 'tile sets in ' + sk + ': ' + [...seen.tiles[sk]]));
  }
  for (const sk of Object.keys(ARR)) assert.ok(seen.arr[sk].size > 20, 'many different arrays in ' + sk);
  { const css = fs.readFileSync(path.join(__dirname, '..', 'games', 'css', 'mt.css'), 'utf8');   // MT-006: touch targets of at least 60 px
    assert.ok(/\.mt-tiles \.card \{ min-width: 64px; min-height: 64px; \}/.test(css) && /\.mt-tiles \{[^}]*minmax\(64px, 1fr\)/.test(css), 'number tiles are never smaller than 64 px'); }
  await playHouses();
  /* a zero question on a full frame: nothing to place, the check alone is right, and Ollie says "... and zero make five" */
  { let it; for (let i = 0; i < 5000 && !(it && it.form === 'build' && it.f === 5); i++) it = mt.make('B', { idx: 2, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: 'm5', easy: false, adult: false });
    const api = fake(); it.tap('check', api); assert.strictEqual(api.rec.right.length, 1); assert.ok(api.rec.right[0].f.parts.some(x => x.k === 'num_0'), 'zero is said'); same(it.hint3.map(x => x.k), ['num_5', 'mt_and', 'num_0', 'mt_make_5']); }
  /* what the kit would store for a pair-match miss is one scored miss, and later wrong taps on the same question are not */
  assert.strictEqual(S.isMiss(Object.assign({ ok: false, a: 0 }, { pic: '3+4' })), true); assert.strictEqual(S.isMiss(Object.assign({ ok: false, a: 1 }, { pic: '3+4' })), false);
  /* every new line is used, and nothing else is in the list */
  Object.keys(NEW).forEach(k => { assert.ok(/^new_mt_[a-z_]+$/.test(k), 'new key name ' + k); assert.ok(used.has(k), 'new line never used: ' + k); assert.ok(!(k in LG.audioPack) || LG.audioPack[k] === 'audio/' + k + '.mp3', 'pack path for ' + k); });
  const src = fs.readFileSync(path.join(__dirname, '..', 'games', 'js', 'games', 'mt.js'), 'utf8');
  (src.match(/k: '([a-z0-9_]+)', t:/g) || []).map(x => x.slice(4, -5)).forEach(k => assert.ok(k in LG.audioPack || k in NEW, 'key in mt.js not recorded and not listed: ' + k));
  assert.ok(!/K\.hinted\s*=|K\.maxHint\s*=|K\.wrongs\s*=|K\.modelled\s*=/.test(src), 'mt.js never resets what the kit keeps about a question (hinted, the highest hint, wrong taps)');
  assert.strictEqual((src.match(/\bK\.hint\s*=/g) || []).length, 1, 'the hint step is started again in one place only: between the facts of a house');
  console.log(`mt: ${made} questions generated and played; ${used.size} clip keys used (${Object.keys(NEW).length} new)`);
  console.log('mt checks passed');
})().catch(e => { console.error(e); process.exit(1); });

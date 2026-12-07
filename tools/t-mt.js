/* Make Ten: generator and play checks.  node tools/t-mt.js
   Every level and skill is generated 300 times for each of easy/not easy and adult/not adult, as the kit would ask for it
   (rounds of 6 or 7 with the same "recent" list the kit keeps). Tap-driven questions (fill the frame, pair match, two ways)
   are played through with a stand-in for the kit's api, so their spoken lines and their scoring calls are checked too. */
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

const seen = { forms: {}, keys: {}, types: {} };
let made = 0;
async function checkItem(it, lv, sk, easy, adult, ctx) {
  const where = `${lv}/${sk}${easy ? '/easy' : ''} ${it.key}`, BK = lv === 'B' || lv === 'K';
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

  const plain = ['glance', 'teen', 'hide', 'eq'].includes(it.type) || (it.type === 'more' && it.form !== 'build');
  if (plain) {
    const ok = it.cards.filter(c => c.ok); assert.strictEqual(ok.length, 1, where + ': exactly one right card');
    assert.strictEqual(it.answer, ok[0].id, where + ': answer points at the right card');
    assert.strictEqual(it.cards.length, BK && easy ? 2 : 3, where + ': number of choices');
    assert.ok(!it.tap, where + ': plain choice uses the kit flow');
    it.cards.filter(c => !c.ok).forEach(c => fb(it.wrong(c), where + ' wrong()'));
    fb(it.right(ok[0]), where + ' right()');
  }
  if (it.type === 'more') {
    (seen.forms[lv + sk] = seen.forms[lv + sk] || new Set()).add(it.form + (easy ? ':easy' : ''));
    assert.strictEqual(it.f + it.a, it.size, where + ': parts add up'); assert.strictEqual(it.key, `m${it.size}:${it.f}`, where + ': key');
    assert.strictEqual(it.size, sk === 'm5' ? 5 : 10, where + ': total'); if (sk === 'm5') assert.ok(/^m5:/.test(it.key), 'MT-AC-001');
    assert.ok(easy ? it.form !== 'build' : it.form !== 'pick', where + ': numeral pick is for easy and fingers questions; otherwise she fills the frame');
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
    if (it.a) assert.strictEqual(api.rec.said[api.rec.said.length - 1][0].k, 'num_' + it.a, where + ': Pip counts the counters as they go in');
    it.tap('check', api); assert.strictEqual(api.rec.right.length, 1, where + ': full frame + check is right'); assert.strictEqual(api.rec.wrong.length, it.a > 0 ? 1 : 0);
    assert.ok(api.rec.right[0].f.parts.some(x => x.k === 'mt_make_' + it.size), where + ': Pip says the bond');
    assert.ok(api.rec.right[0].f.caption.includes(`${it.f} and ${it.a} make ${it.size}`), where + ': the number is confirmed');
    it.onHint(2); it.onHint(3); assert.ok(/mt-build clue model/.test(it.board()));
  }
  if (it.type === 'more' && it.form !== 'build') {
    /* finger tool: taps change the count, say it, and are never an answer */
    const api = fake(), up = () => it.f + it.add; it.add = 0; it.over = 0;   // right() above put the answer on the hand
    assert.strictEqual(countOf(it.board(), /data-act="mt-finger"/g), it.size, where + ': one tappable finger each'); assert.strictEqual(countOf(it.board(), /class="mt-finger on[" ]/g), it.f, where + ': the question\'s fingers start up');
    let n = 0;
    if (it.f > 0) { it.act('mt-finger', finger(0, true), api); assert.strictEqual(it.add, 0, where + ': the question\'s own fingers stay up'); }
    while (up() < it.size) { it.act('mt-finger', finger(up(), false), api); n++; assert.strictEqual(it.add, n, where + ': finger count goes up'); assert.strictEqual(api.rec.said[api.rec.said.length - 1][0].k, 'num_' + n, where + ': Pip says the count'); }
    assert.strictEqual(n, it.a, where + ': fingers she can put up = the answer'); assert.ok(it.board().includes(`>${n}</b>`), where + ': the count shows beside the hands');
    assert.strictEqual(countOf(it.board(), /mt-finger on mt-add/g), n, where + ': her fingers are marked');
    if (n) { it.act('mt-finger', finger(up() - 1, true), api); assert.strictEqual(it.add, n - 1, where + ': a finger can go down again'); }
    api.K.lock = true; const before = it.add; it.act('mt-finger', finger(up(), false), api); assert.strictEqual(it.add, before, where + ': no finger taps while Pip is answering');
    assert.strictEqual(api.rec.right.length + api.rec.wrong.length + api.rec.logs, 0, where + ': finger taps are not answers and are not logged');
    it.add = 0;
  }
  if (it.type === 'more' && it.form === 'pick') {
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
  if (it.type === 'eq') {
    assert.ok(!/mt-tri/.test(it.target), where + ': no triangle');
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

(async () => {
  for (const lv of kit.LV) for (const sk of DECL[lv]) for (const easy of [false, true]) for (const adult of [false, true]) {
    const total = mt.total(lv); let recent = [], last = null;
    for (let i = 0; i < 300; i++) {
      const idx = i % total; if (idx === 0) { recent = []; last = null; }
      const ctx = { idx, recent, p, shuffle, pick, rnd, round: { id: 'mt', level: lv, total, idx }, history: [], skill: sk, easy, adult };
      const it = mt.make(lv, ctx); made++;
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
  ['Bmore', 'Bglance', 'Bpairs', 'Bhide', 'Kmore', 'Kpairs', 'Kapart', 'Kteen', 'Khide', '1eq', '2eq', '3eq'].forEach(t => assert.ok(seen.types[t], 'type seen: ' + t));
  /* a zero question on a full frame: nothing to place, the check alone is right, and Pip says "... and zero make five" */
  { let it; for (let i = 0; i < 5000 && !(it && it.form === 'build' && it.f === 5); i++) it = mt.make('B', { idx: 2, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: 'm5', easy: false, adult: false });
    const api = fake(); it.tap('check', api); assert.strictEqual(api.rec.right.length, 1); assert.ok(api.rec.right[0].f.parts.some(x => x.k === 'num_0'), 'zero is said'); same(it.hint3.map(x => x.k), ['num_5', 'mt_and', 'num_0', 'mt_make_5']); }
  /* what the kit would store for a pair-match miss is one scored miss, and later wrong taps on the same question are not */
  assert.strictEqual(S.isMiss(Object.assign({ ok: false, a: 0 }, { pic: '3+4' })), true); assert.strictEqual(S.isMiss(Object.assign({ ok: false, a: 1 }, { pic: '3+4' })), false);
  /* every new line is used, and nothing else is in the list */
  Object.keys(NEW).forEach(k => { assert.ok(/^new_mt_[a-z_]+$/.test(k), 'new key name ' + k); assert.ok(used.has(k), 'new line never used: ' + k); assert.ok(!(k in LG.audioPack)); });
  const src = fs.readFileSync(path.join(__dirname, '..', 'games', 'js', 'games', 'mt.js'), 'utf8');
  (src.match(/k: '([a-z0-9_]+)', t:/g) || []).map(x => x.slice(4, -5)).forEach(k => assert.ok(k in LG.audioPack || k in NEW, 'key in mt.js not recorded and not listed: ' + k));
  assert.ok(!/api\.K\.hint\s*=|K\.hinted\s*=|K\.maxHint\s*=/.test(src), 'mt.js never resets the kit\'s hint counters');
  console.log(`mt: ${made} questions generated and played; ${used.size} clip keys used (${Object.keys(NEW).length} new)`);
  console.log('mt checks passed');
})().catch(e => { console.error(e); process.exit(1); });

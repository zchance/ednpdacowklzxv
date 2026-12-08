/* Word Builder checks. Run: node tools/t-wb.js
   Plays at least 300 questions for every level, skill, easy/normal and adult/alone combination (each one is generated with a realistic ctx and then
   tapped through with a stand-in for the kit's api), checks the rules in kit-contract.md, and has one block per fixed audit finding.
   The last part runs real rounds through kit.js (wb-hear, the hint ladder, scoring, the Beginner skill). */
const boot = require('./harness'); const assert = require('assert'); const fs = require('fs'), path = require('path');
const h = boot(), { LG, S, kit } = h;
const game = kit.games.wb, T = game.t, PACK = LG.audioPack;
const NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'wb.json'), 'utf8'));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const LV = ['B', 'K', '1', '2', '3'];
const J = u => u.join(''), strip = s => String(s || '').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&rarr;/g, ' ');
const CONT = 'f h l m n r s v w z'.split(' '), VOW = 'a e i o u'.split(' ');
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });
/* values made inside the harness's sandbox are compared as text */
const eq = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);

/* keep what the game hands to sayItem, so the grown-up strip and the clue/model/right/again lines can be checked too */
const realSay = kit.sayItem;
kit.sayItem = o => { const it = realSay(o); it._o = o; return it; };

const usedNew = new Set();
function checkParts(list, where) {
  assert.ok(Array.isArray(list), where + ': parts is a list');
  for (const x of list) {
    assert.ok(x && typeof x.k === 'string' && typeof x.t === 'string' && x.t.length, where + ': part has k and t ' + JSON.stringify(x));
    assert.ok(PACK[x.k] || x.k in NEW, `${where}: key ${x.k} is neither recorded nor in new-clips/wb.json`);
    if (x.k in NEW) { assert.strictEqual(x.t, NEW[x.k], where + ': words of ' + x.k + ' match the new-clips list'); usedNew.add(x.k); }
    if (/^ph_/.test(x.k)) assert.ok(PACK[x.k], where + ': a speech sound is always a recorded clip ' + x.k);
  }
}
/* a made-up word must never reach the device voice: every word-like part has to be a recorded clip of a real word */
const noVoice = (parts, word, where) => assert.ok(!parts.some(x => x.t === word && !/^wb_(to|change|made|more)$/.test(x.k)), `${where}: the made-up word "${word}" is not spoken`);

/* a stand-in for the kit's api: records what the game says and scores */
function fakeApi(round) {
  const api = { K: round, ev: [], said: [], caps: [], el: () => null, sfx() {}, armIdle() {}, clearIdle() {}, live: () => true,
    setCap(t) { api.caps.push(t); },
    say(parts) { checkParts(parts, 'api.say'); api.said.push(parts); return Promise.resolve(true); },
    right(el, fb) { checkParts(fb.parts, 'right'); api.ev.push({ t: 'right', fb }); round.done = true; },
    wrong(el, fb, extra) { checkParts(fb.parts, 'wrong'); api.ev.push({ t: 'wrong', fb, extra }); round.wrongs = (round.wrongs || 0) + 1; } };
  return api;
}
const hintKeys = it => { for (const k of ['prompt', 'promptShort', 'hint1', 'hint2', 'hint2Replace', 'hint3', 'hint3Replace']) if (it[k]) checkParts(it[k], k); };
const capsOf = it => [it.caption, it.hint1Caption, it.hint2Caption, it.hint3Caption].filter(Boolean);

const stat = { say: {}, all: {}, gap: {}, flip: { 0: {}, 1: {} }, sizes: {}, fb: { real: 0, madeUp: 0, plain: 0 }, vowelE: 0, eItems: 0, look: { want: 0, got: 0 }, early: { n: 0, clean: 0 } };
const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };

/* ---------- one chain step: every static rule, then tapped through (wrong place, wrong tiles, right tile, meaning check) ---------- */
function playStep(it, lv, want, ctx, round) {
  const e = it.e, where = `wb ${lv} ${want} (${it.key})`, to = J(e.to), from = J(e.from), ins = e.type === 'insert', api = fakeApi(round);
  const ids = it.cards.map(c => c.id);
  assert.strictEqual(new Set(ids).size, ids.length, where + ': tile ids are unique');
  assert.strictEqual(it.cards.filter(c => c.ok).length, 1, where + ': exactly one right tile');
  assert.ok(it.cards.find(c => c.id === it.answer && c.ok), where + ': answer points at the right tile');
  it.cards.forEach(c => checkParts(c.hear, where + ' hear ' + c.id));
  (it.extraKeys || []).forEach(k => assert.ok(PACK[k] || k in NEW, where + ': extraKeys ' + k));
  bump(stat.sizes, lv + ':' + it.cards.length);
  /* bug 2: the word to make is never printed before it is built (bubble, hint captions, chip), at any level */
  const chip = strip(it.target).replace(/\s+/g, '');
  assert.ok(chip === from || chip === from + '?', where + ': the chip shows only the start word: ' + chip);
  if (lv === 'B') assert.ok(/<svg/.test(it.target), where + ': Beginner chip has the picture of the word to make');
  assert.ok(/^(Change the word|Add a tile to make the new word)\. Listen!$/.test(it.caption), where + ': caption says what to do: ' + it.caption);
  const printed = t => new RegExp('\\b' + to + '\\b', 'i').test(strip(t));
  const html0 = game.board(it);
  assert.ok(!printed(html0.replace(/aria-label="[^"]*"/g, '')) || from.includes(to), where + ': the board does not print the target');
  /* bug 3: c and k (or any two tiles with one sound) never share a bank; no tile repeats the start word; nothing rude can be built */
  for (const a of it.cards) for (const b of it.cards) assert.ok(!T.twin(a.label, b.label), where + `: ${a.label} and ${b.label} sound the same`);
  for (const c of it.cards) if (!c.ok) { const r = T.apply(e.from, e, c.label); assert.notStrictEqual(J(r), from, where + ': a wrong tile gives the start word back'); assert.notStrictEqual(T.kind(J(r)), 'bad', where + ': rude word ' + J(r)); }
  /* letter bank at Beginner / Kindergarten */
  if (it.sk === 'bfirst' || it.sk === 'kfirst' || it.sk === 'klast') {
    const wrongs = it.cards.filter(c => !c.ok).map(c => c.label), u = e.unit, fromU = e.from[e.i];
    const early = ctx.easy || ctx.history.filter(i => i.s === 'wb:' + it.skill && i.ok).length < 20;
    if (early) { stat.early.n++; if (wrongs.every(x => CONT.includes(x))) stat.early.clean++; if (it.sk !== 'klast') assert.ok(wrongs.every(x => CONT.includes(x)), where + ': early wrong tiles are continuants: ' + wrongs); else assert.ok(wrongs.filter(x => !CONT.includes(x)).length <= 2, where + ': early last-letter tiles are mostly continuants: ' + wrongs); }
    else {
      const pair = { b: 'p', p: 'b', d: 't', t: 'd' }[u];
      if (pair && pair !== fromU && T.kind(J(T.apply(e.from, e, pair))) !== 'bad') { stat.look.want++; assert.ok(wrongs.includes(pair), where + `: the look-alike ${pair} is one wrong tile for ${u}: ${wrongs}`); stat.look.got++; }
      if (u === 'g' && it.sk !== 'klast') { const alt = /^[ei]/.test(e.from[1]) ? 'k' : 'c'; if (alt !== fromU && T.kind(J(T.apply(e.from, e, alt))) !== 'bad') { stat.look.want++; assert.ok(wrongs.includes(alt), where + `: the look-alike ${alt} is one wrong tile for g: ${wrongs}`); stat.look.got++; } }
      assert.ok(wrongs.some(x => !CONT.includes(x)), where + ': once the skill is known a stop is among the wrong tiles: ' + wrongs);
    }
    assert.ok(!wrongs.includes('c') || /^[^eiy]/.test(e.from[1]), where + ': no soft c tile');
  }
  if (lv === 'B') { assert.strictEqual(it.cards.length, 3, where + ': Beginner has 3 tiles'); assert.ok(it.sel && it.stage === 'tile', where + ': Beginner place is ready'); }
  if (lv === 'K') assert.ok(it.cards.length >= 3 && it.cards.length <= (ctx.easy ? 4 : 5), where + ': K bank size ' + it.cards.length);
  /* bug 6: other vowels beside the silent e; which gap is right is counted below */
  if (it.sk === 'silente' && e.unit === 'e') { stat.eItems++; if (it.cards.some(c => c.label !== 'e' && VOW.includes(c.label))) stat.vowelE++; assert.ok(it.cards.some(c => c.label !== 'e' && VOW.includes(c.label)), where + ': another vowel is offered beside e'); }
  if (ins) bump(stat.gap[it.sk] = stat.gap[it.sk] || {}, 'g' + e.at);

  /* hint ladder before the place is chosen (WB-019) */
  hintKeys(it); capsOf(it).forEach(c => assert.ok(!printed(c), where + ': a caption prints the target: ' + c));
  const h1 = it.hint1; assert.strictEqual(h1[h1.length - 1].t, to, where + ': step 1 ends with the whole target word');
  h1.slice(0, -1).forEach(x => assert.ok(/^ph_/.test(x.k) || T.REAL.has(x.t), where + ': step 1 is the word in recorded sounds or parts: ' + x.k));
  if (lv !== 'B') {
    assert.strictEqual(it.stage, 'slot', where + ': she chooses the place');
    assert.ok(!it.hint2Drop, where + ': step 2 does not take a tile away before the place is chosen');
    it.onHint(2, api); assert.strictEqual(it.here, ins ? 'g' + e.at : 's' + e.i, where + ': step 2 lights the place that changes'); assert.strictEqual(it.sel, null, where + ': step 2 does not choose it for her');
    assert.ok(/wb-here/.test(game.board(it)), where + ': the lit place is drawn');
    /* a wrong place is a miss; the feedback does not print the target */
    const badSlot = ins ? 'g' + (1 - e.at) : 's' + (e.i === 0 ? 1 : 0);
    it.tap(badSlot, api); assert.strictEqual(api.ev.length, 1, where + ': a wrong place is scored'); assert.strictEqual(api.ev[0].t, 'wrong');
    assert.ok(!printed(api.ev[0].fb.caption), where + ': wrong-place caption prints the target');
    it.tap(it.cards[0].id, api); assert.strictEqual(api.ev.length, 1, where + ': a tile before the place is only a reminder');
    it.tap(ins ? 'g' + e.at : 's' + e.i, api); assert.strictEqual(api.ev.length, 1, where + ': the right place is not an answer yet');
  } else {
    it.tap('s' + (e.i === 0 ? 1 : 0), api); assert.strictEqual(api.ev.length, 0, where + ': Beginner tap on another tile is not scored');
  }
  assert.strictEqual(it.stage, 'tile'); assert.ok(it.hint2Drop, where + ': with the place chosen, step 2 takes one wrong tile away');
  hintKeys(it); capsOf(it).forEach(c => assert.ok(!printed(c), where + ': a caption prints the target: ' + c));
  if (it.hint2) assert.ok(it.hint2.some(x => x.k === 'fb_starts' || x.k === 'fb_ends'), where + ': step 2 clue is about the sound');
  assert.ok(!it.cards.some(c => (it.hint2 || []).some(x => x.t === c.label && c.ok && c.label.length === 1 && !/^ph_/.test(x.k))), where + ': step 2 does not name the letter');
  if (!(it.sk === 'silente' && e.unit === 'e')) assert.ok(it.hint3.length, where + ': step 3 says the tile sound');

  /* every wrong tile: scored, her word stays on show, the right kind of feedback, the target is not printed */
  for (const c of it.cards.filter(x => !x.ok)) {
    const n = api.ev.length, res = T.apply(e.from, e, c.label), word = J(res);
    it.tap(c.id, api); assert.strictEqual(api.ev.length, n + 1, where + ': a wrong tile is scored'); const fb = api.ev[n].fb;
    assert.ok(it.shown, where + ': her word stays on show');
    assert.ok(!printed(fb.caption), where + ': wrong-tile caption prints the target: ' + fb.caption);
    eq(fb.parts.slice(-4).map(x => x.t), ['Change', from, 'to', to], where + ': the clue is said again');
    const keys = fb.parts.map(x => x.k);
    if (T.kind(word) === 'real') { stat.fb.real++; assert.ok(keys.includes('wb_real') && fb.parts.some(x => x.t === word && PACK[x.k]), where + ': a real word is named from a recorded clip'); }
    else if (T.madeUp(res)) { stat.fb.madeUp++; assert.ok(keys.includes('new_wb_notword'), where + ': a made-up word is called that'); noVoice(fb.parts, word, where); assert.ok(fb.caption.includes(`"${word}"`), where + ': her word is shown'); }
    else { stat.fb.plain++; assert.ok(!keys.includes('new_wb_notword') && !keys.includes('wb_real'), where + ': a word Ollie cannot judge gets plain feedback'); noVoice(fb.parts, word, where); }
    it.onHint(1, api); assert.ok(!it.shown, where + ': the row goes back when the hint starts');
  }
  /* step 3 chooses the place for her; then the right tile */
  it.sel = null; it.stage = lv === 'B' ? 'tile' : 'slot'; if (lv === 'B') it.sel = 's' + e.i;
  it.hintEl(); assert.strictEqual(it.sel, ins ? 'g' + e.at : 's' + e.i, where + ': step 3 shows the place');
  const n = api.ev.length; it.tap(it.answer, api);
  assert.strictEqual(J(it.cur), to, where + ': the word is built'); assert.ok(it.built);
  assert.strictEqual(round.wb.built[round.wb.built.length - 1].w, to, where + ': the built word is remembered for reading');
  const done = game.board(it); assert.ok(!/data-id="g[01]"/.test(done), where + ': no "+" places after the word is built');
  if (e.aff && lv === '3') {
    /* bug 5: meaning check */
    assert.strictEqual(api.ev.length, n, where + ': building is not the end at 3rd grade'); assert.strictEqual(it.stage, 'mean');
    assert.strictEqual(it.cards.length, 2); assert.strictEqual(it.cards.filter(c => c.ok).length, 1); assert.ok(it.cards.find(c => c.id === it.answer && c.ok), where + ': meaning answer');
    bump(stat.flip[ctx.idx % 2], it.cards[0].id);
    hintKeys(it); it.cards.forEach(c => checkParts(c.hear, 'mean hear'));
    it.tap('s0', api); it.tap('g0', api); it.tap('g1', api); assert.strictEqual(api.ev.length, n, where + ': a tap on the word is not scored');
    it.tap('m_no', api); assert.strictEqual(api.ev[n].t, 'wrong');
    it.tap('m_ok', api); assert.strictEqual(api.ev[n + 1].t, 'right');
  } else { assert.strictEqual(api.ev[n].t, 'right', where + ': the right tile ends the step'); assert.ok(api.ev[n].fb.parts.some(x => x.t === to)); }
}

/* ---------- free build (bug 4) ---------- */
function playFree(it, lv, round) {
  const where = `wb free (${it.key})`, api = fakeApi(round), w = it.cur.slice();
  assert.strictEqual(it.cards.length, 6, where + ': six tiles'); assert.strictEqual(new Set(it.cards.map(c => c.id)).size, 6);
  for (const a of it.cards) for (const b of it.cards) assert.ok(!T.twin(a.label, b.label), where + ': same-sound tiles');
  assert.ok(it.nb.length >= 4, where + ': at least four words to find');
  it.nb.forEach(x => assert.ok(it.cards.find(c => c.label === x.unit), where + ': every word she can be shown has its tile in the bank'));
  assert.ok(it.cards.find(c => c.id === it.answer), where + ': the hinted tile is in the bank');
  hintKeys(it); it.cards.forEach(c => checkParts(c.hear, where)); (it.extraKeys || []).forEach(k => assert.ok(PACK[k] || k in NEW, where + ': extraKeys ' + k));
  let misses = 0, tried = 0;
  for (const c of it.cards) for (let i = 0; i < 3 && !round.done; i++) {
    const res = w.map((y, k) => (k === i ? c.label : y)), word = J(res), n = api.ev.length, found = it.found.length;
    assert.notStrictEqual(T.kind(word), 'bad', where + ': rude word ' + word);
    it.tap('s' + i, api); it.tap(c.id, api); tried++;
    if (T.madeUp(res)) { misses++; assert.strictEqual(api.ev.length, n + 1, where + ': a made-up word is a miss: ' + word); assert.strictEqual(api.ev[n].t, 'wrong'); noVoice(api.ev[n].fb.parts, word, where); assert.ok(api.ev[n].fb.parts.some(x => x.k === 'new_wb_notword')); it.onHint(1, api); }
    else if (T.kind(word) === 'real' && word !== J(w)) { assert.strictEqual(it.found.length, found + 1, where + ': a real word is found: ' + word); if (it.found.length < 3) assert.strictEqual(api.ev.length, n); }
    else assert.strictEqual(api.ev.length, n, where + ': a word Ollie cannot judge is not scored: ' + word);
    if (!round.done) { const el = it.hintEl(); assert.ok(it.cards.find(x => x.id === it.answer), where + ': step 3 tile exists'); checkParts(it.hint3, where); it.onHint(2, api); assert.ok(/^s[012]$/.test(it.here)); it.sel = null; }
  }
  if (!round.done) { for (const x of it.nb) { if (round.done) break; it.tap('s' + x.i, api); it.tap('t:' + x.unit, api); } }
  assert.ok(round.done && it.found.length === 3, where + ': three words finish it');
  assert.strictEqual(api.ev[api.ev.length - 1].t, 'right');
  return misses;
}

/* ---------- a read-aloud question (WB-017) ---------- */
function checkSay(it, lv, want, ctx, round, lastWasSay) {
  const where = `wb ${lv} ${want} say (${it.key})`, o = it._o, small = lv === 'B' || lv === 'K';
  assert.ok(ctx.adult, where + ': no say item without a grown-up');
  assert.ok(ctx.idx > 0, where + ': never the first question'); assert.ok(!lastWasSay, where + ': never two in a row');
  const built = round.wb.built.map(b => b.w), words = it.key.replace('read:', '').split('+');
  assert.ok(words.length >= 1 && words.length <= (small ? 1 : 3), where + ': one word at B/K, up to three later');
  eq(words, built.slice(-words.length), where + ': it is the word(s) she just built');
  words.forEach(w => assert.ok(o.stim.includes(`>${w}<`) && /say-stim/.test(o.stim), where + ': the word is shown big'));
  assert.ok(!/<svg/.test(o.stim), where + ': no picture beside the word to read');
  assert.ok(/^Grown-up: /.test(o.ask) && !/\b(she|her)\b/i.test(o.ask + o.caption), where + ': the grown-up line');
  hintKeys(it); checkParts(o.prompt, where); checkParts(o.model.parts, where); checkParts(o.right.parts, where); checkParts(o.again.parts, where);
  eq(o.model.parts.map(x => x.t), words, where + ': the model is the word itself');
  if (o.clue) { checkParts(o.clue.parts, where); assert.ok(!o.clue.parts.some(x => words.includes(x.t)), where + ': the clue does not say the whole word'); assert.ok(o.clue.parts.every(x => /^(ph_|rt_end_)/.test(x.k) || T.REAL.has(x.t)), where + ': the clue is recorded sounds'); }
  if (small && words[0].length === 3) assert.ok(o.clue && /^ph_/.test(o.clue.parts[0].k), where + ': a short word gets a first-sound clue');
}

/* ---------- every level, every skill, alone and with a grown-up, normal and eased ---------- */
const answered = sk => Array.from({ length: 25 }, () => ({ g: 'wb', s: 'wb:' + sk, ok: true, ft: true }));
for (const lv of LV) for (const sk of kit.skillsOf(game, lv)) for (const adult of [false, true]) for (const easy of [false, true]) {
  const want = sk.id, total = game.total(lv); let made = 0, says = 0, r = 0;
  while (made < 300) {
    const round = { id: 'wb', level: lv, total, recent: [], wrongs: 0 }, history = r++ % 2 ? answered(want) : []; let lastSay = false;
    for (let idx = 0; idx < total; idx++) {
      const ctx = { idx, recent: round.recent, p, shuffle, pick, rnd, round, history, skill: want, easy, adult };
      round.idx = idx; round.done = false; round.wrongs = 0;
      const it = game.make(lv, ctx); made++; round.item = it;
      const where = `wb ${lv} ${want} (${it.key})`;
      assert.strictEqual(it.skill, want, where + ': item is for the requested skill');
      assert.ok(kit.skillsOf(game, lv).some(s => s.id === it.skill), where + ': skill is declared for the level');
      assert.strictEqual(game.check(it, lv), '', where + ': game self-check');
      bump(stat.all, lv + (adult ? '+' : ''));
      if (it.say) { says++; bump(stat.say, lv); checkSay(it, lv, want, ctx, round, lastSay); lastSay = true; }
      else {
        lastSay = false;
        if (it.homo) {
          assert.strictEqual(it.cards.filter(c => c.ok).length, 1); assert.ok(it.cards.find(c => c.id === it.answer && c.ok)); assert.strictEqual(new Set(it.cards.map(c => c.id)).size, 2);
          hintKeys(it); it.cards.forEach(c => { checkParts(c.hear, where); checkParts(c.ok ? it.right(c).parts : it.wrong(c).parts, where); });
          assert.ok(!new RegExp('\\b' + it.answer + '\\b', 'i').test(strip(it.caption + ' ' + it.target)), where + ': the missing word is not printed');
        } else if (it.free) playFree(it, lv, round);
        else playStep(it, lv, want, ctx, round);
      }
      round.recent.push(it.key); if (round.recent.length > 6) round.recent.shift();
    }
  }
  if (!adult) assert.strictEqual(says, 0, `wb ${lv} ${want}: no say item when no grown-up is there`);
  else if (want !== 'homophone') assert.ok(says / made > 0.18 && says / made < 0.42, `wb ${lv} ${want}: about one question in three is read aloud with a grown-up (${says}/${made})`);
}

/* ---------- counts across everything generated ---------- */
assert.ok(stat.fb.real > 500 && stat.fb.madeUp > 500 && stat.fb.plain > 500, 'all three kinds of wrong-tile feedback occur ' + JSON.stringify(stat.fb));
assert.ok(stat.look.want > 200 && stat.look.got === stat.look.want, 'the look-alike stop is offered whenever it can be ' + JSON.stringify(stat.look));
assert.ok(stat.early.clean / stat.early.n > 0.9, 'early banks are continuants ' + JSON.stringify(stat.early));
/* bug 6: both gaps are really used inside each pattern skill */
for (const sk of ['silente', 'endings', 'prefix', 'suffix']) { const g = stat.gap[sk], share = (g.g0 || 0) / ((g.g0 || 0) + (g.g1 || 0)); assert.ok(share > 0.1 && share < 0.9, `${sk}: the tile goes in front in some steps and at the end in others ` + JSON.stringify(g)); }
assert.ok(stat.gap.affix.g0 > 50 && stat.gap.affix.g1 > 50);
/* bug 5: the right meaning is first or second whatever the question number */
for (const par of [0, 1]) assert.ok(stat.flip[par].m_ok > 30 && stat.flip[par].m_no > 30, 'meaning options are in a random order ' + JSON.stringify(stat.flip));

/* ---------- sounds: only true clips; odd spellings are not sounded out wrongly ---------- */
const seg = w => T.segs(w.split('-'));
eq(seg('h-a-t').map(x => x.k), ['ph_h', 'ph_a', 'ph_t']);
eq(seg('c-a-t').map(x => x.k), ['ph_k', 'ph_a', 'ph_t']);
eq(seg('m-a-d-e').map(x => x.k), ['ph_m', 'ph_ay', 'ph_d'], 'silent e: long vowel, e not sounded');
eq(seg('sh-i-p').map(x => x.k), ['ph_sh', 'ph_i', 'ph_p']);
for (const w of ['b-ea-r', 'p-ea-r', 'm-ou-se', 'h-ou-se', 'f-oo-t']) assert.strictEqual(seg(w), null, w + ' is not sounded out');
eq(T.readClue({ w: 'hat', u: ['h', 'a', 't'] }).map(x => x.k), ['ph_h', 'rt_end_at'], 'reading clue: first sound + rime');
eq(T.readClue({ w: 'bear', u: ['b', 'ea', 'r'] }).map(x => x.k), ['ph_b', 'rt_end_air']);
eq(T.readClue({ w: 'house', u: ['h', 'ou', 'se'] }).map(x => x.k), ['ph_h', 'rt_end_ouse']);
eq(T.readClue({ w: 'bad', u: ['b', 'a', 'd'] }).map(x => x.k), ['ph_b', 'ph_a', 'ph_d'], 'no rime clip: sound by sound');
/* words: our lists are all recorded; nothing on our lists is rude; same-sound swaps are not steps; "kid" never meets a "c" tile */
for (const w of T.REAL) { assert.ok(['wb_w_', 'name_', 'rw_', 'sw_w_', 'w_'].some(pre => PACK[pre + w]), 'recorded clip for ' + w); assert.ok(!T.BAD.has(w), 'list word is fine: ' + w); }
for (const k of Object.keys(T.EDGES)) for (const e of T.EDGES[k]()) assert.ok(!T.twin(e.from[e.i], e.unit), 'no same-sound step ' + J(e.from) + '>' + J(e.to));
assert.ok(!T.EDGES.teams().some(e => J(e.from) === 'meet' && J(e.to) === 'meat'));
assert.ok(T.EDGES.kfirst().some(e => J(e.from) === 'lid' && J(e.to) === 'kid'), 'lid > kid is still a step');
assert.ok(!T.INS.silente().some(e => ['hate', 'wine'].includes(J(e.to))), 'hate and wine are out of the silent-e list');
assert.strictEqual(T.kind('hot'), 'real'); assert.strictEqual(T.kind('zat'), 'non'); assert.strictEqual(T.kind('gap'), 'maybe'); assert.strictEqual(T.kind('wat'), 'maybe'); assert.strictEqual(T.kind('bil'), 'maybe');
assert.ok(T.madeUp(['z', 'a', 't']) && !T.madeUp(['g', 'a', 'p']) && !T.madeUp(['j', 'ea', 'r']) && T.madeUp(['c', 'b', 't']));

/* ---------- real rounds through kit.js ---------- */
const tick = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
/* the harness keeps timers in a queue (the played items above left many behind): run them until the thing we wait for has happened */
const drain = async (cond, what) => { for (let i = 0; i < 20000 && !cond(); i++) { await h.flush(); await tick(); } assert.ok(cond(), 'timers ran: ' + what); };
(async () => {
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts, o }); return Promise.resolve(true); };
  const recs = () => S.db.items.filter(i => i.p === p.id && i.g === 'wb');
  /* bug 1: Beginner has its own skill, can be planned and mastered, and old Beginner records still count for it (and no longer for Kindergarten) */
  eq(kit.skillsOf(game, 'B').map(s => s.id), ['bfirst']);
  eq(kit.skillsOf(game, 'K').map(s => s.id), ['first', 'last', 'middle'], 'Kindergarten ids are unchanged');
  assert.ok(!kit.skillsOf(game, 'K').some(s => s.id === 'bfirst'));
  eq(kit.planSkills(p, 'wb', game, 'B', 5).plan, Array(5).fill('bfirst'));
  const old = S.addProfile({ nick: 'Old', avatar: 'dog', level: 'B' });
  [0, 1, 2].forEach(d => { h.day(d); for (let i = 0; i < 20; i++) S.logItem(old, { g: 'wb', l: 'B', s: 'wb:first', q: 'cat>hat', ok: true, ft: true, h: 0 }); });
  for (let i = 0; i < 5; i++) S.logItem(old, { g: 'wb', l: 'K', s: 'wb:first', q: 'cat>mat', ok: true, ft: true, h: 0 });
  assert.strictEqual(kit.levelMastered(old, 'wb', 'B'), false, 'before the relabel the old records do not count for Beginner');
  assert.strictEqual(kit.skillMastered(old, 'wb', 'first'), true, 'and they wrongly master the Kindergarten skill');
  assert.strictEqual(game.relabel(), 60); assert.strictEqual(game.relabel(), 0, 'the relabel runs once');
  assert.strictEqual(kit.skillStat(old.id, 'wb', 'bfirst').scored, 30); assert.strictEqual(kit.levelMastered(old, 'wb', 'B'), true, '60 perfect Beginner steps on 3 days master Beginner');
  assert.strictEqual(kit.skillStat(old.id, 'wb', 'first').n, 5, 'Kindergarten keeps only its own answers'); assert.strictEqual(kit.skillMastered(old, 'wb', 'first'), false);
  assert.strictEqual(kit.checkUnlock(old, 'wb'), 'K', 'Kindergarten opens from Beginner mastery');
  S.setCurrent(p.id); h.day(5);

  /* a Beginner round: wb-hear is free, a first-try answer logs wb:bfirst */
  p.kitDemo = { wb: true }; kit.start('wb', 'B'); await drain(() => said.length > 0, 'the first question is asked');
  let K = kit.state, it = K.item; assert.ok(K && it && it.skill === 'bfirst');
  eq(said[0].parts.map(x => x.t), ['Change', J(it.e.from), 'to', J(it.e.to)], 'the question is spoken');
  const start = J(it.cur); said.length = 0;
  game.act('wb-hear', null, kit.api); await tick();
  assert.strictEqual(said.length, 1, 'wb-hear speaks'); checkParts(said[0].parts, 'wb-hear');
  assert.strictEqual(said[0].parts[said[0].parts.length - 1].t, start, 'wb-hear says the word on the tiles');
  assert.ok(said[0].parts.length === 1 || said[0].parts.slice(0, -1).every(x => /^ph_/.test(x.k)), 'sound by sound first');
  assert.ok(!K.hinted && K.maxHint === 0 && !K.hintReq && K.hint === 0, 'wb-hear does not count as a hint');
  it.tap(it.answer, kit.api); await tick();
  let last = recs().slice(-1)[0];
  assert.strictEqual(last.s, 'wb:bfirst'); assert.strictEqual(last.l, 'B'); assert.ok(last.ok && last.ft, 'hearing the word and answering is first try');
  assert.strictEqual(K.stars, 1);
  await drain(() => kit.state.item !== it, 'the next question comes');

  /* the ladder on a wrong tile: 1 = the word slowly in sounds, 2 = a clue (place lit, nothing chosen for her), 3 = the tile; no star, not first try */
  K = kit.state; it = K.item; assert.ok(it && !it.say && K.idx === 1);
  const bad = it.cards.filter(c => !c.ok).map(c => c.id), to = J(it.e.to);
  said.length = 0; it.tap(bad[0], kit.api); await tick();
  assert.strictEqual(K.hint, 1); assert.ok(said[1].o && said[1].o.slow, 'step 1 is said slowly');
  eq(said[1].parts.map(x => x.t).slice(-1), [to]); assert.ok(said[1].parts.length === 1 || /^ph_/.test(said[1].parts[0].k), 'step 1 is sound by sound');
  it.tap(bad[1], kit.api); await tick();
  assert.strictEqual(K.hint, 2); assert.strictEqual(it.here, 's0', 'step 2 lights the place'); assert.ok(!K.modelled);
  it.tap(bad[0], kit.api); await tick();
  assert.strictEqual(K.hint, 3); assert.ok(K.modelled, 'step 3 is the model');
  const s3 = said[said.length - 1].parts.map(x => x.k); assert.strictEqual(s3[0], 'hint3'); assert.ok(/^ph_/.test(s3[1]), 'step 3 says the tile sound');
  it.tap(it.answer, kit.api); await tick();
  last = recs().slice(-1)[0]; assert.ok(last.ok && !last.ft && last.w === 3 && last.h === 3, 'answered after the model: practice, not first try');
  assert.strictEqual(recs().filter(i => i.q === it.key && S.isMiss(i)).length, 1, 'three wrong taps are one miss');
  assert.strictEqual(K.stars, 1, 'no star after wrong taps');
  kit.stop();

  /* free build through the kit: a made-up word is logged as a miss and the item is not first try */
  h.day(6); kit.start('wb', '1'); await tick(); K = kit.state;
  K.skillPlan = K.skillPlan.map(() => 'free'); K.idx = 1;
  let fr = null; for (let t = 0; t < 50 && !fr; t++) { const x = game.make('1', { idx: 1, recent: [], p, shuffle, pick, rnd, round: K, history: [], skill: 'free', easy: false, adult: false }); if (x.cards.some(c => [0, 1, 2].some(i => T.madeUp(x.cur.map((y, k) => (k === i ? c.label : y)))))) fr = x; }
  assert.ok(fr, 'a free-build item');
  K.item = fr; K.done = false; K.lock = false; K.wrongs = 0; K.hinted = false; K.maxHint = 0; K.hint = 0;
  let mu = null; for (const c of fr.cards) for (let i = 0; i < 3 && !mu; i++) if (T.madeUp(fr.cur.map((y, k) => (k === i ? c.label : y)))) mu = { i, id: c.id };
  const before = recs().length; fr.tap('s' + mu.i, kit.api); fr.tap(mu.id, kit.api); await tick();
  assert.strictEqual(recs().length, before + 1); assert.ok(S.isMiss(recs().slice(-1)[0]), 'free build: a made-up word is logged as a miss');
  for (const x of fr.nb.slice(0, 3)) { fr.tap('s' + x.i, kit.api); await tick(); fr.tap('t:' + x.unit, kit.api); await tick(); }
  last = recs().slice(-1)[0]; assert.ok(last.ok && !last.ft && last.s === 'wb:free', 'free build after a made-up word is not first try');
  kit.stop();

  /* with a grown-up: a read-aloud question appears in a real round, the tick is first try, "try again" is a miss */
  p.settings.withAdult = true; let sawSay = false;
  for (let r = 0; r < 12 && !sawSay; r++) {
    kit.start('wb', 'K'); await tick(); K = kit.state; let prevSay = false;
    for (let q = 0; q < 5 && kit.state === K; q++) {
      it = K.item; assert.ok(!(it.say && (q === 0 || prevSay)), 'say items: not first, not twice running');
      if (it.say) {
        prevSay = true; assert.ok(/say-stim/.test(it.board()) && !/undefined/.test(it.board()), 'the read-aloud board draws');
        /* the kit's own say-item buttons need a real page, so the test does what they do: "try again" = wrong(), the tick = right() */
        if (!sawSay) { kit.api.wrong(null, it._o.again, it._o.extra); await tick(); const miss = recs().slice(-1)[0]; assert.ok(miss.say && S.isMiss(miss), '"try again" is a miss'); assert.strictEqual(K.hint, 1, 'and starts the ladder'); }
        const first = !sawSay; sawSay = true;
        kit.api.right(null, it._o.right, it._o.extra); await tick(); const rec = recs().slice(-1)[0]; assert.ok(rec.say && rec.ok && rec.ft === !first && rec.s === 'wb:' + it.skill, 'the tick is scored');
      }
      else { prevSay = false; if (it.stage === 'slot') it.tap(it.e.type === 'insert' ? 'g' + it.e.at : 's' + it.e.i, kit.api); await tick(); it.tap(it.answer, kit.api); await tick(); }
      await drain(() => kit.state !== K || K.item !== it, 'the round moves on');
    }
    kit.stop();
  }
  assert.ok(sawSay, 'a read-aloud question turns up with a grown-up');
  p.settings.withAdult = false;

  eq([...usedNew].sort(), Object.keys(NEW).sort(), 'every line in new-clips/wb.json is used, and no other new line is');
  console.log(`wb: ${Object.values(stat.all).reduce((a, b) => a + b, 0)} questions generated and played; read-aloud ${JSON.stringify(stat.say)}; wrong-tile feedback ${JSON.stringify(stat.fb)}`);
  console.log(`wb: look-alike stops ${stat.look.got}/${stat.look.want}; early continuant banks ${stat.early.clean}/${stat.early.n}; silent-e with another vowel ${stat.vowelE}/${stat.eItems}; gaps ${JSON.stringify(stat.gap)}`);
  console.log(`wb: ${Object.keys(NEW).length} new lines; Word Builder checks passed`);
})().catch(e => { console.error(e); process.exit(1); });

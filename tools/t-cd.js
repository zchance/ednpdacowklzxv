/* Clock Detective checks. Run: node tools/t-cd.js
   Every level and skill is generated many times with a realistic ctx; the bugs fixed in December 2026 each have an assertion. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const h = require('./harness')(); const { LG, S, kit } = h;
const G = kit.games.cd, NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'cd.json'), 'utf8'));
const SRC = fs.readFileSync(path.join(__dirname, '..', 'games', 'js', 'games', 'cd.js'), 'utf8');
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });
const N = 300, LEVELS = ['B', 'K', '1', '2', '3'];
const cdist = (x, y) => Math.min(Math.abs(x - y), 12 - Math.abs(x - y));
const keysOf = parts => Array.from(parts || [], x => x.k);
const noSvg = s => String(s).replace(/<svg[\s\S]*?<\/svg>/g, '');
const used = new Set();
function okParts(parts, where) {
  assert.ok(Array.isArray(parts), where + ': parts is a list');
  parts.forEach(x => {
    assert.ok(x && typeof x.k === 'string' && typeof x.t === 'string' && x.t.length, `${where}: a spoken part needs k and t (${JSON.stringify(x)})`);
    assert.ok(x.k in LG.audioPack || x.k in NEW, `${where}: "${x.k}" is neither recorded nor listed in new-clips/cd.json`);
    assert.ok(!/\bshe\b|\bher\b/i.test(x.t), `${where}: no she/her in "${x.t}"`);
    used.add(x.k);
  });
}
/* a stand-in for the kit's api, for items that handle their own taps */
function fake(K) {
  const log = { right: [], wrong: [], said: [] };
  const el = () => ({ classList: { add() {}, remove() {}, contains: () => false, toggle() {} }, insertAdjacentHTML() {}, style: {}, dataset: {} });
  const api = { K: Object.assign({ lock: false, done: false, hint: 0, maxHint: 0, hinted: false }, K || {}), el, sfx() {}, setCap() {}, armIdle() {}, clearIdle() {},
    say: parts => { log.said.push(parts); return Promise.resolve(true); },
    right: (e, fb, extra) => { log.right.push({ fb, extra }); api.K.done = true; }, wrong: (e, fb, extra) => log.wrong.push({ fb, extra }) };
  return { api, log, el };
}
const fbOk = (list, where) => list.forEach(r => {
  okParts(r.fb.parts, where); assert.ok(r.fb.caption, where + ': caption');
  assert.ok(!r.extra || !('a' in r.extra), where + ': the extra log fields must not overwrite "a" (a wrong tap would stop counting as a miss)');
});
const mk = (level, skill, o) => G.make(level, Object.assign({ idx: 1, recent: [], p, shuffle, pick, rnd, round: { id: 'cd', level, idx: 1, total: G.total(level) }, history: [], skill, easy: false, adult: false }, o || {}));

/* what a five-year-old could fairly answer: a wrong choice must never be one of these */
const PLAUS = { wakeup: ['morning'], breakfast: ['morning'], park: ['morning', 'afternoon', 'evening'], dinner: ['evening', 'night'], bath: ['evening', 'night'], bedtime: ['evening', 'night'] };
const TODOF = { wakeup: 'morning', breakfast: 'morning', park: 'afternoon', dinner: 'evening', bath: 'evening', bedtime: 'night' };
const DAY = ['wakeup', 'breakfast', 'lunch', 'park', 'dinner', 'bath', 'bedtime'];
const TIMEKEY = /^(cd_h_|cd_half_|num_|nw_)/;   // a part that says a time or a number
const keyTime = {}, seenTypes = {}, count = {};
let halfSaid = 0, halfItems = 0;

function checkItem(it, level, skill, ctx) {
  const where = `${level}/${skill}/${it.type}`;
  seenTypes[level + ':' + it.type] = 1; count[where] = (count[where] || 0) + 1;
  assert.strictEqual(it.skill, skill, where + ': skill');
  assert.ok(G.skills[level].some(s => s.id === skill), where + ': skill is declared for the level');
  assert.ok(!it.say, where + ': Clock Detective never makes a say item');
  assert.strictEqual(G.check(it, level), undefined, where + ': level check');
  assert.ok(typeof it.key === 'string' && /^[\w-]+(:[\w-]+)+$/.test(it.key), where + ': key ' + it.key);
  assert.ok(it.target && it.caption, where + ': target and caption');
  const ids = it.cards.map(c => String(c.id));
  assert.strictEqual(new Set(ids).size, ids.length, where + ': card ids are unique');
  assert.ok(ids.includes(String(it.answer)), where + ': answer is a card');
  const oks = it.cards.filter(c => c.ok);
  if (!it.tap || it.type === 'num' || it.type === 'set') { assert.strictEqual(oks.length, 1, where + ': exactly one right card'); assert.strictEqual(String(oks[0].id), String(it.answer), where + ': answer points at the right card'); }
  /* spoken lines */
  okParts(it.prompt, where + ' prompt'); okParts(it.promptShort, where + ' promptShort'); okParts(it.hint1, where + ' hint1');
  const clue = it.hint2Replace || it.hint2;
  assert.ok(clue && clue.length, where + ': step 2 has a clue of its own');
  okParts(clue, where + ' hint2'); okParts(it.hint3Replace || it.hint3, where + ' hint3');
  assert.ok(it.hint3 && it.hint3.length && it.hint3Caption, where + ': step 3 names the answer');
  assert.notStrictEqual(keysOf(clue).join(' '), keysOf(it.hint3).join(' '), where + ': the clue is not the answer');
  it.cards.forEach(c => { if (c.hear) okParts(c.hear, where + ' hear'); });
  (it.extraKeys || []).forEach(k => assert.ok(k in LG.audioPack || k in NEW, where + ': extraKeys ' + k));
  if (!it.tap) it.cards.forEach(c => { const fb = c.ok ? it.right(c) : it.wrong(c); okParts(fb.parts, where + (c.ok ? ' right' : ' wrong')); assert.ok(fb.caption, where + ': feedback caption'); });
  /* captions at Beginner and Kindergarten are for the grown-up: no numerals to match, and the step-2 caption never prints the answer */
  if (level === 'B' || level === 'K') {
    assert.ok(!/\d/.test(it.caption), where + ': caption has no numeral: ' + it.caption);
    assert.ok(!/\d/.test(it.hint2Caption || ''), where + ': hint2 caption has no numeral');
  }
  /* a speaker that reads a clock or a time out is a hint */
  if (['pick', 'read', 'earlier', 'around'].includes(it.type) || it.kind === 'pickT' || it.kind === 'matchT')
    it.cards.forEach(c => assert.ok(!c.hear || c.hearHint || it.hearHint, where + ': clock/time speakers are hints'));
  /* step 2 on clock items is about the hands or the idea, never a time */
  if (['pick', 'read', 'earlier', 'around', 'set', 'quarter'].includes(it.type) || it.kind)
    assert.ok(!keysOf(clue).some(k => TIMEKEY.test(k)), where + ': the clue does not say a time');
  /* keys: hour and minute are kept apart */
  if (it.time) {
    const [hh, mm] = it.time; assert.ok(it.key.endsWith(`:${hh}:${mm}`), where + ': key ends with :hour:minute');
    const sig = it.kind + '|' + hh + '|' + mm + '|' + it.key.split(':').slice(0, -2).join(':');
    assert.ok(!keyTime[it.key] || keyTime[it.key] === sig, where + ': one key, one time'); keyTime[it.key] = sig;
  }
  if (it.type === 'quarter') assert.ok(/^qt:\d+:\d+$/.test(it.key), where + ': key');
  if (it.type === 'elapsed') assert.ok(/^el3:\d+:\d+:\d+$/.test(it.key), where + ': key');

  if (it.type === 'sky') {
    const a = it.key.split(':')[1];
    assert.strictEqual(it.answer, TODOF[a], where + ': keyed part of the day');
    it.cards.filter(c => !c.ok).forEach(c => assert.ok(!PLAUS[a].includes(c.id), `${where}: "${a}" must not offer "${c.id}" as a wrong choice`));
    assert.strictEqual(it.cards.length, ctx.easy ? 2 : Math.min(3, 1 + G.FAR[TODOF[a]].length), where + ': number of choices');
    const ks = keysOf(clue); assert.ok(!ks.includes('cd_' + it.answer) && !ks.includes('cd_f_' + a), where + ': the clue does not say the part of the day');
    assert.ok(!(it.hint2Caption || '').includes(it.answer), where + ': clue caption does not print the answer');
  }
  if (it.type === 'when') {
    const a = it.answer, b = it.cards.find(c => !c.ok).id, t = TODOF[a];
    assert.ok(!PLAUS[b].includes(t), `${where}: "${b}" could fairly be "${t}"`);
    assert.ok(!keysOf(clue).some(k => k.startsWith('cd_f_')), where + ': the clue is not the fact');
    it.cards.forEach(c => assert.ok(keysOf(clue).includes('cd_a_' + c.id), where + ': the clue names both pictures'));
  }
  if (it.type === 'order') {
    const s = it.seq; assert.ok(DAY.indexOf(s[0]) < DAY.indexOf(s[1]) && DAY.indexOf(s[1]) < DAY.indexOf(s[2]), where + ': day order');
    assert.ok(!(s.includes('lunch') && s.includes('park')) && !(s.includes('dinner') && s.includes('bath')), where + ': no pair that could go either way');
    const f = fake({ hint: 2, maxHint: 2, hinted: true });
    assert.strictEqual(keysOf(it.hint2).filter(k => k.startsWith('cd_a_')).length, 3, where + ': the clue names the three pictures');
    it.tap(s[2], f.api); assert.strictEqual(f.log.wrong.length, 1, where + ': last tapped first is wrong'); fbOk(f.log.wrong, where + ' wrong');
    it.tap(s[0], f.api); assert.strictEqual(it.step, 1); assert.strictEqual(it.answer, s[1]);
    assert.strictEqual(f.api.K.hint, 2, where + ': a new step does not reset the hint ladder');
    assert.ok(f.api.K.hinted && f.api.K.maxHint === 2, where + ': hinted / maxHint untouched');
    assert.strictEqual(keysOf(it.hint2).filter(k => k.startsWith('cd_a_')).length, 2, where + ': the clue names what is left');
    assert.strictEqual(keysOf(it.hint3).join(' '), 'cd_a_' + s[1]); okParts(it.hint2, where + ' hint2 step 2'); okParts(it.prompt, where + ' prompt step 2');
    it.tap(s[0], f.api); assert.strictEqual(it.step, 1, where + ': a used card does nothing');
    it.tap(s[1], f.api); it.tap(s[2], f.api);
    assert.strictEqual(f.log.right.length, 1); assert.strictEqual(f.log.wrong.length, 1); fbOk(f.log.right, where + ' right'); f.log.said.forEach(x => okParts(x, where + ' said'));
  }
  if (it.type === 'num') {
    const n = +it.answer.slice(1), f = fake();
    assert.strictEqual(clue[0].k, 'new_cd_countclock'); assert.strictEqual(clue.length, n + 1, where + ': count-with-me up to the number');
    it.onHint(2, f.api); it.tap('h' + (n % 12 + 1), f.api); it.tap('h' + n, f.api);
    assert.strictEqual(f.log.wrong.length, 1); assert.strictEqual(f.log.right.length, 1); fbOk(f.log.wrong, where + ' wrong'); fbOk(f.log.right, where + ' right');
  }
  if (it.type === 'pick') {
    const hh = +it.answer.slice(1), plain = it.cards.filter(c => !c.ok && !c.swap), nearN = plain.filter(c => cdist(+c.id.slice(1), hh) === 1).length;
    const reliable = !ctx.easy && ctx.history.filter(i => i.s === 'cd:hour' && i.ft).length >= 10;
    assert.strictEqual(nearN, reliable ? 1 : 0, where + ': one adjacent-hour near miss only once reliable and not easy');
    assert.strictEqual(it.cards.length, ctx.easy ? 2 : 3, where + ': number of clocks');
    if (ctx.easy) assert.ok(!it.cards.some(c => c.swap), where + ': no swapped-hands clock when easy');
    assert.ok(/cd-digi/.test(it.target), where + ': pick-the-clock still shows the digital time');
  }
  if (it.type === 'read') assert.strictEqual(it.cards.length, ctx.easy ? 2 : 3, where + ': number of cards');
  if (it.type === 'around') assert.strictEqual(it.cards.length, ctx.easy ? 2 : 3, where + ': number of clocks');
  if (it.type === 'earlier') { const [x, y] = it.key.slice(3).split('-').map(Number); assert.ok(y - x >= (ctx.easy ? 4 : 2) && y <= 11 && x >= 1, where + ': gap'); }
  if (it.type === 'set') {   // Kindergarten set-the-clock
    const hh = +it.answer.slice(1), f = fake(), btn = f.el();
    assert.ok(!/cd-digi/.test(it.target) && !/\d/.test(noSvg(it.target)), where + ': the digital time is not shown');
    assert.ok(/data-act="cd-check"/.test(it.board()), where + ': there is a check button');
    assert.ok(/class="cd-hand min" style="transform:rotate\(0deg\)"/.test(it.board()), where + ': the long hand stays on 12');
    const start = +/cd-hand hr" style="transform:rotate\((\d+)deg\)"/.exec(it.board())[1] / 30 || 12;
    assert.ok(cdist(start, hh) > 2, where + ': the hand starts away from the answer');
    [hh, hh % 12 + 1, (hh + 5) % 12 + 1].forEach(x => it.tap('h' + x, f.api));
    assert.strictEqual(f.log.right.length + f.log.wrong.length, 0, where + ': tapping numbers only moves the hand');
    it.act('cd-check', btn, f.api); assert.strictEqual(f.log.wrong.length, 1, where + ': one answer per check'); fbOk(f.log.wrong, where + ' wrong');
    assert.ok(keysOf(f.log.wrong[0].fb.parts).includes('cd_yours') && keysOf(f.log.wrong[0].fb.parts).includes('cd_h_' + hh), where + ': says her time, then the clue again (CD-016)');
    f.api.K.lock = true; it.act('cd-check', btn, f.api); assert.strictEqual(f.log.wrong.length, 1, where + ': no answer while Ollie is talking'); f.api.K.lock = false;
    it.tap('h' + hh, f.api); assert.ok(new RegExp(`cd-hand hr" style="transform:rotate\\(${(hh % 12) * 30}deg\\)"`).test(it.board()), where + ': the board keeps the hand where it was put');
    it.act('cd-check', btn, f.api); assert.strictEqual(f.log.right.length, 1, where + ': right after the check'); fbOk(f.log.right, where + ' right');
    assert.ok(keysOf(it.prompt).includes('spy_thencheck'), where + ': the prompt says to tap the check');
  }
  if (it.kind === 'pickT' || it.kind === 'matchT') {
    assert.strictEqual(it.cards.length, 3, where + ': three choices');
    if (level === '1') it.cards.forEach(c => assert.ok(c.t[1] === 0 || c.t[1] === 30, `${where}: 1st grade choice ${c.t.join(':')} is not o'clock or half past`));
    if (level === '2') it.cards.forEach(c => assert.strictEqual(c.t[1] % 5, 0, where + ': 2nd grade is five-minute times'));
  }
  if (level === '1' && it.time) {
    const [hh, mm] = it.time; assert.ok(mm === 0 || mm === 30, where + ': 1st grade time');
    const said = keysOf(it.prompt).concat(keysOf(it.hint3));
    if (mm === 30) {
      halfItems++;
      const digitalRead = it.kind === 'matchT' && /cd-read/.test(it.cls);   // analog shown, digital cards: the question does not say the time
      if (!digitalRead) { assert.ok(keysOf(it.prompt).includes('cd_half_' + hh), where + ': "half past" is said in the clue'); halfSaid++; }
      if (it.right) { const r = keysOf(it.right(it.cards.find(c => c.ok)).parts); assert.ok(r.includes('cd_half_' + hh) && r.includes('nw_30'), where + ': the answer gives "half past four" and "four thirty"'); }
    } else assert.ok(!said.some(k => k.startsWith('cd_half_')), where + ": o'clock is not called half past");
  }
  if (it.kind === 'setT') {
    const [hh, mm] = it.time, m5 = Math.floor(mm / 5) || 12, btn = d => Object.assign(fake().el(), { dataset: d || {} });
    assert.ok(/data-act="cd-check"/.test(it.board()) && /data-act="cd-hsel"/.test(it.board()), where + ': controls');
    if (level === '3') assert.ok(/class="cd-now" hidden/.test(it.board()), where + ': the live read-out starts hidden'); else assert.ok(!/cd-now/.test(it.board()), where + ': no read-out below 3rd');
    const f = fake();
    it.act('cd-check', btn(), f.api); assert.strictEqual(f.log.wrong.length, 1, where + ': unset clock is one wrong answer'); fbOk(f.log.wrong, where + ' wrong');
    if (level === '3') { it.onHint(1, f.api); assert.ok(/class="cd-now" hidden/.test(it.board()), where + ': still hidden at step 1'); it.onHint(2, f.api); assert.ok(/class="cd-now">/.test(it.board()), where + ': shown from step 2'); }
    okParts(it.hint2, where + ' hint2 getter'); assert.ok(it.hint2Caption && it.hint3Caption);
    if (mm % 5 === 0 && !(m5 === hh && (hh % 12) * 5 === mm)) {   // swapped hands get their own line (CD-018)
      it.act('cd-hsel', btn({ h: 'hr' }), f.api); it.tap('h' + m5, f.api); it.tap('h' + hh, f.api); it.act('cd-check', btn(), f.api);
      const w = f.log.wrong[f.log.wrong.length - 1]; assert.ok(w.extra.swap && keysOf(w.fb.parts).includes('cd_swap2'), where + ': swapped hands'); fbOk([w], where + ' swap');
    }
    it.act('cd-hsel', btn({ h: 'hr' }), f.api); it.tap('h' + hh, f.api); it.tap('h' + m5, f.api);
    for (let i = 0; i < mm % 5; i++) it.act('cd-mstep', btn({ d: '1' }), f.api);
    const deg = (hh % 12) * 30 + mm / 2;
    assert.ok(it.board().includes(`cd-hand hr" style="transform:rotate(${deg}deg)"`), `${where}: the short hand is drawn part-way round for ${hh}:${mm} (${deg}deg)`);
    assert.strictEqual(f.log.right.length, 0); it.act('cd-check', btn(), f.api);
    assert.strictEqual(f.log.right.length, 1, `${where}: ${hh}:${mm} is accepted`); fbOk(f.log.right, where + ' right');
    if (level === '1' && mm === 30) assert.ok(keysOf(f.log.right[0].fb.parts).includes('cd_half_' + hh), where + ': half past in the answer');
  }
  if (it.type === 'ampm') assert.strictEqual(it.cards.length, 2);
  if (it.type === 'elapsed' && ctx.easy) { const [, sh, , ] = it.key.split(':'); assert.strictEqual(it.answer.split('_')[0], 't' + sh, where + ': easier elapsed time stays inside the hour'); }
}

/* ---------- every level, every skill, easy and not, with and without a grown-up ---------- */
let made = 0;
for (const level of LEVELS) for (const sk of G.skills[level]) for (const easy of [false, true]) for (const adult of [false, true]) {
  const total = G.total(level); let recent = [];
  for (let i = 0; i < N; i++) {
    const idx = i % total; if (idx === 0) recent = [];
    const ctx = { idx, recent, p, shuffle, pick, rnd, round: { id: 'cd', level, idx, total }, history: [], skill: sk.id, easy, adult };
    const it = G.make(level, ctx); made++;
    checkItem(it, level, sk.id, ctx);
    recent.push(it.key); if (recent.length > 6) recent.shift();
  }
  okParts(G.how(level), level + ' how');
}
assert.ok(halfItems > 100 && halfSaid > 100, '"half past" is spoken at 1st grade');
['B:when', 'B:sky', 'B:order', 'B:num', 'K:pick', 'K:read', 'K:earlier', 'K:around', 'K:set', '1:half', '1:matchHalf', '1:setHalf', '2:five', '2:ampm', '2:quarter', '2:set5', '3:minute', '3:elapsed', '3:setmin']
  .forEach(t => assert.ok(seenTypes[t], 'item type seen: ' + t));

/* ---------- order: more sequences, and never the same one back to back (within a round or across rounds) ---------- */
assert.ok(G.ORDERS.length >= 12, 'more day sequences than the original seven: ' + G.ORDERS.length);
{
  const history = []; let prev = null;
  for (let r = 0; r < 300; r++) {
    const recent = [], inRound = new Set();
    for (let idx = 0; idx < 6; idx++) {
      const it = mk('B', 'order', { idx, recent, history, easy: r % 5 === 4 });
      assert.notStrictEqual(it.key, prev, 'order: the same sequence twice running'); assert.ok(!inRound.has(it.key), 'order: a sequence repeats inside a round');
      prev = it.key; inRound.add(it.key); recent.push(it.key); history.push({ g: 'cd', s: 'cd:order', q: it.key, ok: true, ft: true });
    }
  }
}
assert.ok(!/K\.hint\s*=/.test(SRC) && !/K\.hinted\s*=/.test(SRC) && !/K\.maxHint\s*=/.test(SRC), 'the game never resets the hint counters');

/* ---------- Kindergarten pick-the-clock: a near miss after 10 first-try answers on the skill ---------- */
{
  const ten = Array.from({ length: 10 }, () => ({ g: 'cd', l: 'K', s: 'cd:hour', q: 'x', ok: true, ft: true }));
  const nine = ten.slice(1).concat([{ g: 'cd', l: 'K', s: 'cd:hour', q: 'x', ok: true, ft: false }, { g: 'cd', l: 'K', s: 'cd:setHour', q: 'x', ok: true, ft: true }]);
  let n = 0;
  for (let i = 0; i < 600; i++) for (const [history, easy] of [[ten, false], [ten, true], [nine, false]]) {
    const ctx = { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history, skill: 'hour', easy, adult: false }, it = G.make('K', ctx);
    if (it.type === 'pick') { checkItem(it, 'K', 'hour', ctx); if (history === ten && !easy) n++; }
  }
  assert.ok(n > 100);
}

/* ---------- the two times that used to share a key ---------- */
{
  const keys = new Set(Object.keys(keyTime));
  assert.ok(keys.size > 200);
  const a = [...keys].filter(k => /:1:10$/.test(k)), b = [...keys].filter(k => /:11:0$/.test(k));
  assert.ok(a.length && b.length && !a.some(k => b.includes(k)), '1:10 and 11:00 have different keys');
}

/* ---------- mastery bar: 90% (CD-013), through the real kit ---------- */
assert.strictEqual(G.masteryAcc, 0.9);
{
  const rec = (sk, o) => S.logItem(p, Object.assign({ g: 'cd', l: 'K', s: 'cd:' + sk, q: 'x' }, o));
  h.day(0); for (let i = 0; i < 9; i++) { rec('hour', { ok: true, ft: true }); rec('setHour', { ok: true, ft: true }); }
  h.day(1); for (let i = 0; i < 9; i++) rec('hour', { ok: true, ft: true }); for (let i = 0; i < 8; i++) rec('setHour', { ok: true, ft: true });
  for (let i = 0; i < 2; i++) rec('hour', { ok: false, a: 0 }); for (let i = 0; i < 3; i++) rec('setHour', { ok: false, a: 0 });
  assert.strictEqual(kit.skillMastered(p, 'cd', 'hour'), true, '18 of 20 first-try (90%) masters');
  assert.strictEqual(kit.skillMastered(p, 'cd', 'setHour'), false, '17 of 20 first-try (85%) does not master Clock Detective');
}

/* ---------- through the real play loop: a wrong check is one miss, and only the check answers ---------- */
(async () => {
  const p2 = S.addProfile({ nick: 'U', avatar: 'dog', level: 'B' }); S.setCurrent(p2.id); p2.kitDemo = { cd: true };
  kit.start('cd', 'K'); await h.flush();
  const K = kit.state; assert.ok(K && K.item, 'a round started');
  K.item = mk('K', 'setHour', { p: p2, round: K }); const it = K.item, before = S.db.items.length, btn = fake().el();
  it.act('cd-check', btn, kit.api);
  const recs = S.db.items.slice(before); assert.strictEqual(recs.length, 1); assert.strictEqual(S.isMiss(recs[0]), true, 'the first wrong check is scored as a miss');
  assert.strictEqual(K.lock, true); it.act('cd-check', btn, kit.api); assert.strictEqual(S.db.items.length, before + 1, 'locked while Ollie answers');
  await h.flush();
  assert.ok(K.hinted && K.maxHint >= 1, 'the wrong answer walked the hint ladder');

  Object.keys(NEW).forEach(k => { assert.ok(/^new_cd_/.test(k), 'new line key ' + k); assert.ok(used.has(k), 'new line is used: ' + k); assert.ok(!/\b[a-z]{1,2}h\b|\/[a-z]\//i.test(NEW[k]), 'no bare speech sound'); });
  const types = Object.keys(count).length;
  console.log(`cd: ${made} items made across ${LEVELS.length} levels, ${types} level/skill/type groups; ${G.ORDERS.length} day sequences; ${Object.keys(NEW).length} new lines`);
  console.log('cd checks passed');
})().catch(e => { console.error(e); process.exit(1); });

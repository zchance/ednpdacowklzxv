/* Game kit: the shared play loop for every game after Sound Hunt.
   One tap chooses. Ollie shows how on the very first round, and the prompt replays when nothing happens for a while.
   The lightbulb (or a wrong tap) climbs the hint ladder (FB-005..007):
     1 the question again, more slowly;
     2 a clue that narrows the choice (one wrong choice goes away, or the game shows the key feature). The answer is NOT shown;
     3 the model: Ollie shows and says the answer, and the learner then gives it herself.
   Waiting never climbs the ladder by itself. Choices stay locked while Ollie is answering a wrong tap, so fast guessing is not faster.
   A star is earned for a question answered without a wrong tap and without a clue; finishing the round always earns the sticker.
   A question that ended with the model comes back later (FB-009); after three wrong taps the next question is an easier one (FB-010).
   Spoken lines are recorded Samara clips from LG.audioPack; a line with no clip yet is spoken by the device voice (see NEW-CLIPS.md).
   The same loop also runs the "warm-up adventure" (the placement check a grown-up starts, SKIP-001..013): no hints, the same friendly
   word after every answer whether it was right or not, and the level moves up or down as she goes. See "warm-up adventure" below.
   The Adventure Map's "I know this!" challenge (test-out, js/trail.js) runs in the same way: start(id, level, { testout }) plays a round with
   no lightbulb and no hints, the same friendly word after every answer, one try per question, and keeps its own tally. See "test-out" below.
   Two-choice questions come in pairs in a game registered with pair2: true (the Adventure Map trails): a guess is right half the time,
   so the star needs two of the same kind right in a row. See "two-choice questions come in pairs" below. */
(function (LG) {
  const { art, store: S, audio: AU } = LG;
  const $app = document.getElementById('app'), $ov = document.getElementById('overlay');
  const GAMES = {};
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = a => a[rnd(a.length)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UI = {
    home: `<svg viewBox="0 0 48 48" class="ui"><path d="M6 24L24 8l18 16" fill="none" stroke-width="5"/><path d="M12 22v18h24V22" fill="#fff" stroke-width="0"/><path d="M12 22v18h24V22" fill="none" stroke-width="5"/><rect x="20" y="28" width="8" height="12" fill="#fff" stroke-width="0"/></svg>`,
    speaker: `<svg viewBox="0 0 48 48" class="ui"><path d="M6 18h8l10-8v28l-10-8H6z" fill="#fff" stroke-width="0"/><path d="M30 17q6 7 0 14M35 12q11 12 0 24" fill="none" stroke-width="4.5"/></svg>`,
    bulb: `<svg viewBox="0 0 48 48" class="ui"><path d="M24 5a13 13 0 00-7 24c2 2 2 4 2 6h10c0-2 0-4 2-6A13 13 0 0024 5z" fill="#fff" stroke-width="0"/><path d="M19 40h10M20 44h8" fill="none" stroke-width="4.5"/></svg>`,
    x: `<svg viewBox="0 0 48 48" class="ui"><path d="M10 10l28 28M38 10L10 38" fill="none" stroke-width="7"/></svg>`,
    check: `<svg viewBox="0 0 48 48" class="ui"><path d="M10 25l9 9 19-21" fill="none" stroke-width="8"/></svg>`,
    again: `<svg viewBox="0 0 48 48" class="ui"><path d="M38 24a14 14 0 11-5-11" fill="none" stroke-width="6"/><path d="M36 4v12H24z" fill="#fff" stroke-width="0"/></svg>`,
    hand: `<svg viewBox="0 0 80 80" class="ui hand-svg" aria-hidden="true">
      <path d="M32 74c-8 0-14-5-14-14V38c0-3.2 2.4-5.6 5.4-5.6s5.4 2.4 5.4 5.6v4" fill="#ffd0a8"/>
      <path d="M29 42V22.5c0-3.4 2.4-6 5.6-6s5.6 2.6 5.6 6V38" fill="#ffd0a8"/><path d="M40 40V16.5c0-3.6 2.6-6.4 6-6.4s6 2.8 6 6.4V38" fill="#ffd0a8"/>
      <path d="M52 40V20.5c0-3.2 2.4-5.8 5.6-5.8s5.6 2.6 5.6 5.8V42" fill="#ffd0a8"/><path d="M63 43v-8.4c0-3 2.4-5.4 5.4-5.4 2.8 0 5 2.2 5 5.2V50c0 14-9 24-22 24H32" fill="#ffd0a8"/>
      <path d="M18 38c0-3.2 2.4-5.6 5.4-5.6s5.4 2.4 5.4 5.6v16c0 9 6 14 14 14h9c13 0 22-10 22-24V35.8c0-3-2.2-5.2-5-5.2-3.2 0-5.6 2.6-5.6 5.8M29 22.5c0-3.4 2.4-6 5.6-6s5.6 2.6 5.6 6V38M40 16.5c0-3.6 2.6-6.4 6-6.4s6 2.8 6 6.4V38M52 20.5c0-3.2 2.4-5.8 5.6-5.8s5.6 2.6 5.6 5.8V42" fill="none" stroke="#3b2f63" stroke-width="3.4"/></svg>`,
  };
  const star = c => art.star(c);
  const app = () => LG.app;
  const sfx = n => AU.sfx(n, !S.current() || S.current().settings.sfx);
  const say = (parts, o) => AU.say(parts, o);
  /* "Child reads the questions" (p.settings.readSelf, js/audio.js): the question, the how-to-play, hint 1 and "hear it again" are
     instructions. In that mode Ollie says only their content sounds (speech sounds, words to judge by ear); the words are on screen. */
  const ask = (parts, o) => AU.say(parts, Object.assign({}, o, { instr: true }));
  const reading = () => !!(AU.readSelf && AU.readSelf());
  const words = parts => [].concat(parts || []).map(x => (x && typeof x === 'object' ? x.t : x)).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const howOf = () => (typeof K.game.how === 'function' ? K.game.how(K.level) : K.game.how) || [];
  /* What the bubble shows. In reading mode a question may show more than it does with Ollie talking (item.readCap: words Ollie no longer
     says, such as a round's opening line), and how to play is written out (game.readHow, for a game whose spoken how-to says "listen to Ollie"). */
  const capOf = it => (reading() && it.readCap) || it.caption;
  const howText = () => { const r = K.game.readHow, t = typeof r === 'function' ? r(K.level) : r; return t || words(howOf()); };
  const live = () => app() && app().screen === 'mini' && K;

  let K = null;   // the running round

  /* ---------- per-game progress (PROG-001 records, LVL-001..012) ---------- */
  const LV = ['B', 'K', '1', '2', '3'];
  const LVN = { B: 'Beginner', K: 'Kindergarten', '1': '1st Grade', '2': '2nd Grade', '3': '3rd Grade' };
  const LVC = { B: '#6aa9ff', K: '#ff8fc7', '1': '#6fcf5a', '2': '#ff9f43', '3': '#b79bff' };
  function gp(p, id) { p.games = p.games || {}; return (p.games[id] = p.games[id] || { K: false, rounds: 0 }); }
  function items(pid, id, level) { return S.db.items.filter(i => i.p === pid && i.g === id && (!level || i.l === level)); }
  function stats(pid, id, level) {
    const its = items(pid, id, level), ftOk = its.filter(i => i.ft).length, bad = its.filter(S.isMiss).length, denom = ftOk + bad;
    return { n: its.filter(i => i.ok).length, acc: denom ? ftOk / denom : 0, sessions: S.days(its), hints: its.filter(i => i.ok && (i.h > 0 || i.hr)).length };
  }
  const skillsOf = (game, level) => (game && game.skills && game.skills[level]) || null;
  /* a level exists for a game when it has skills (B and K always exist) */
  const hasLevel = (id, level) => level === 'B' || level === 'K' || !!skillsOf(GAMES[id], level);
  /* LVL-003/004: a skill is mastered at 85% first-try (Clock Detective 90%) over its last 30 questions, with at least 20 of them scored,
     on at least 2 different days. A question is scored once: first-try, or missed (its first wrong tap). Right after a hint is practice and is
     neither for nor against her. The three numbers can be changed in the grown-up area (ADM-004). */
  const cfg = id => S.masteryCfg(GAMES[id] && GAMES[id].masteryAcc);
  function skillStat(pid, id, sk) {
    const its = S.db.items.filter(i => i.p === pid && i.g === id && i.s === id + ':' + sk && (i.ok || S.isMiss(i))), last = its.slice(-30);
    const ft = last.filter(i => i.ft).length, bad = last.filter(S.isMiss).length, den = ft + bad;
    return { n: its.filter(i => i.ok).length, scored: den, acc: den ? ft / den : 0, sessions: S.days(its), hints: its.filter(i => i.ok && (i.h > 0 || i.hr)).length };
  }
  function skillMastered(p, id, sk) {
    const ov = (p.overrides || {})[id + ':' + sk]; if (ov) return ov === 'mastered';
    const st = skillStat(p.id, id, sk), m = cfg(id); return st.scored >= m.items && st.acc >= m.acc && st.sessions >= m.days;
  }
  /* progress made before skills were tracked (items logged as "<game>-<level>") still counts: the old whole-level rule */
  function legacyMastered(p, id, level) {
    const its = S.db.items.filter(i => i.p === p.id && i.g === id && i.l === level && i.s === id + '-' + level), ft = its.filter(i => i.ft).length, bad = its.filter(S.isMiss).length, m = cfg(id);
    return ft + bad >= m.items && ft / (ft + bad) >= m.acc && S.days(its) >= m.days;
  }
  function levelMastered(p, id, level) {
    const ss = skillsOf(GAMES[id], level);
    if (legacyMastered(p, id, level)) return true;
    return !!ss && ss.every(s => skillMastered(p, id, s.id));
  }
  function mastered(p, id, level) { return levelMastered(p, id, level); }
  /* highest unlocked level index (adult setting, mastery, or the starting level) */
  function topIdx(p, id) { const g = gp(p, id); let i = g.lv != null ? g.lv : (g.K ? 1 : 0); if (p.startLevel === 'K' && !g.hold && g.start == null) i = Math.max(i, 1); return Math.min(i, LV.length - 1); }
  const maxIdx = id => { let m = 1; LV.forEach((l, i) => { if (hasLevel(id, l)) m = i; }); return m; };
  function unlockedLevels(p, id) { return LV.slice(0, topIdx(p, id) + 1).filter(l => hasLevel(id, l)); }
  function kUnlocked(p, id) { return topIdx(p, id) >= 1; }
  /* the level to suggest: the highest unlocked level that is not mastered yet */
  function recLevel(p, id) { const g = gp(p, id), all = unlockedLevels(p, id), fl = all.filter(l => LV.indexOf(l) >= (g.start || 0)), u = fl.length ? fl : all; return u.slice().reverse().find((l, i, a) => !levelMastered(p, id, l) && (i === a.length - 1 || levelMastered(p, id, a[i + 1]))) || u.find(l => !levelMastered(p, id, l)) || u[u.length - 1]; }
  /* LVL-006/010: mastering the top level unlocks the next one (never moves down by itself). Returns the level that opened, or 'done'. */
  function checkUnlock(p, id) {
    const g = gp(p, id); if (g.hold) return null;
    let top = topIdx(p, id), up = null;
    while (top < maxIdx(id) && levelMastered(p, id, LV[top])) { top++; up = LV[top]; S.db.history.push({ p: p.id, d: S.today(), game: id, level: up, by: 'mastery' }); }
    if (up) { g.lv = top; g.K = top >= 1; S.save(); return up; }
    if (!g.done && top === maxIdx(id) && top >= 2 && levelMastered(p, id, LV[top])) { g.done = true; S.save(); return 'done'; }
    return null;
  }
  /* Grown-up reset (t54u): clear one game's mastery and item history, start again at the chosen level, back on Automatic.
     Stickers, stars, rounds and other players are left alone; the reset is written to Level history. */
  function resetGame(p, id, level) {
    const ix = Math.min(Math.max(0, LV.indexOf(level)), maxIdx(id)), g = gp(p, id);
    S.db.items = S.db.items.filter(i => !(i.p === p.id && i.g === id));
    Object.keys(p.overrides || {}).forEach(k => { if (k.startsWith(id + ':')) delete p.overrides[k]; });
    Object.assign(g, { lv: ix, K: ix >= 1, hold: false, done: false, start: ix, fresh: true });
    S.db.history.push({ p: p.id, d: S.today(), game: id, level: LV[ix], by: 'adult reset' }); S.save();
    return LV[ix];
  }
  /* LVL-007/008/009: the skill to practise next, a review of a mastered skill, and whether to ease off */
  function planSkills(p, id, game, level, total) {
    const ss = skillsOf(game, level); if (!ss) return { plan: [], easy: false, focus: null };
    const st = ss.map(s => ({ id: s.id, m: skillMastered(p, id, s.id) })), cur = st.find(x => !x.m);
    const done = st.filter(x => x.m).map(x => x.id);
    const last10 = cur ? S.scored(S.db.items.filter(i => i.p === p.id && i.g === id && i.s === id + ':' + cur.id)).slice(-10) : [];
    const easy = !!cur && last10.length >= 10 && (last10.filter(i => i.ft).length / last10.length) < 0.6;   // LVL-009: hinted answers are not misses here either
    const idx = cur ? st.indexOf(cur) : 0, prev = idx > 0 ? st[idx - 1].id : null;
    const plan = [];
    for (let i = 0; i < total; i++) plan.push(cur ? cur.id : ss[(i + rnd(ss.length)) % ss.length].id);
    if (cur && total >= 4) {
      const pool = easy && prev ? [prev] : done;
      if (pool.length) plan[Math.min(2, total - 1)] = pool[rnd(pool.length)];
      if (easy && prev && total >= 6) plan[total - 2] = prev;
    }
    return { plan, easy, focus: cur ? cur.id : null, prev };
  }

  /* ---------- open / start ---------- */
  function open(id) {
    const p = S.current(); if (!p || !GAMES[id]) return;
    const up = checkUnlock(p, id);
    if (up && up !== 'done') return app().levelUpScreen({ game: id, level: up, from: LV[LV.indexOf(up) - 1] });   // progress carried over from earlier play
    const g = gp(p, id); if (g.fresh) { g.fresh = false; S.save(); return start(id, LV[g.lv || 0]); }   // first play after a grown-up reset starts at the chosen level
    if (unlockedLevels(p, id).length > 1) chooser(id); else start(id, 'B');
  }
  /* shared by every game: one button per unlocked level, the suggested one pulses */
  function levelChoices(levels, rec, attrs) {
    return `<div class="choices n${levels.length}">${levels.map(l => `<button class="big-choice ${l === rec ? 'rec' : ''}" ${attrs} data-l="${l}" style="--a:${LVC[l]}" aria-label="${LVN[l]}"><span>${Array.from({ length: LV.indexOf(l) + 1 }, () => star('#ffd93d')).join('')}</span><b>${LVN[l]}</b></button>`).join('')}</div>`;
  }
  function chooser(id) {
    const p = S.current();
    $ov.innerHTML = `<div class="modal"><div class="panel choose">${levelChoices(unlockedLevels(p, id), recLevel(p, id), `data-act="k-level" data-g="${id}"`)}
      <button class="btn round close" data-act="close-modal" aria-label="Close">${UI.x}</button></div></div>`;
  }
  /* opts (from Ollie's Adventure Map, js/trail.js): { skills: [skill ids to practise, in turn], total: questions in this round, trail: what to report back, easy: the easiest form of each question (day 1 of a week),
     testout: { intro: line said before the first question } = the "I know this!" challenge (see "test-out" below) } */
  function start(id, level, opts) {
    const game = GAMES[id], p = S.current(); if (!game || !p) return;
    stop(); opts = opts || {};
    K = { id, game, level, idx: 0, total: opts.total || (typeof game.total === 'function' ? game.total(level, p) : game.total) || 5, trail: opts.trail || null, stars: 0, items: 0, hint: 0, hintReq: false, lock: false, item: null, recent: [], idleN: 0 };
    const sp = planSkills(p, id, game, level, K.total); K.skillPlan = sp.plan; K.easy = sp.easy; K.focus = sp.focus; K.prev = sp.prev;
    if (opts.skills && opts.skills.length) { const ok = opts.skills.filter(s => (skillsOf(game, level) || []).some(x => x.id === s)); if (ok.length) { K.skillPlan = Array.from({ length: K.total }, (_, i) => ok[i % ok.length]); K.prev = null; K.easy = !!opts.easy; } }
    K.adult = !!p.settings.withAdult;   // a grown-up is sitting alongside: games may ask for spoken answers the grown-up confirms (AUD-007)
    if (opts.testout) { K.tst = { got: 0, n: 0, miss: [], intro: opts.testout.intro || null }; K.adult = false; K.easy = false; K.prev = null; K.skillPlan = shuffle(K.skillPlan); }   // the skills mixed, nothing spoken to judge
    const g = gp(p, id); if (g.redo && g.redo.l === level && K.skillPlan.length && !K.trail) { K.skillPlan[0] = g.redo.s; } if (g.redo) { delete g.redo; S.save(); }   // FB-009: last round's modelled question comes back first
    if (game.round) game.round(K, p);
    app().nav('mini');
    next();
  }
  function stop() { if (K) { clearIdle(); clearTimeout(K.nextT); clearTimeout(K.nextT2); clearTimeout(K.lockT); if (K.chk && !K.chk.saved) endCheck(true); } AU.stop(); }
  function next() {
    if (!live()) return;
    const C = K.chk;
    if (C) {   // warm-up adventure: stop at the limits, change level when the answers say so, start another leg when this one is used up
      if (C.end || C.n >= CHK.items || Date.now() - C.t0 > CHK.sec * 1000) return endCheck(false);
      if (C.move) { const L = C.move; C.move = null; return leg(C, L); }
      if (K.idx >= K.total) return leg(C, K.level);
    } else if (K.idx >= K.total || K.end) return finish();
    const p = S.current();   // SESS-003: a round that has started is allowed to finish, even if the daily limit runs out during it
    const ease = !!K.easeNext; K.easeNext = false;   // FB-010: the question after three wrong taps is an easier one (the previous skill when there is one)
    const want = (ease && K.prev) || K.skillPlan[K.idx] || null, ctx = { idx: K.idx, recent: K.recent, p, shuffle, pick, rnd, round: K, history: items(p.id, K.id), skill: want, easy: K.easy || ease, adult: K.adult, check: !!C };
    let it = K.game.make(K.level, ctx);
    for (let t = 0; want && it.skill && it.skill !== want && t < 30; t++) it = K.game.make(K.level, ctx);   // ask again until the item is for the skill we want
    if (want && !it.skill) it.skill = want;
    K.item = it; K.qctx = ctx; K.pair = null;
    K.recent.push(K.item.key); if (K.recent.length > 6) K.recent.shift();
    resetQ();
    draw();
    setTimeout(() => { if (!live()) return; if (C) chkPrompt(); else if (K.tst) tstPrompt(); else if (needsDemo()) demo(); else prompt(); }, 350);
  }
  /* a new question (or the second half of a pair) starts with a clean slate */
  function resetQ() { K.hint = 0; K.hintReq = false; K.lock = false; K.wrongs = 0; K.idleN = 0; K.done = false; K.modelled = false; K.hinted = false; K.maxHint = 0; }
  function finish() {
    if (K.game.outro && !K.outroDone) {   // e.g. Clock Detective closes the case before the celebration
      K.outroDone = true; clearIdle();
      return Promise.resolve(K.game.outro(api, K)).then(() => { if (live()) finish(); });
    }
    const p = S.current(), g = gp(p, K.id); if (!K.tst) { g.rounds++; S.save(); }
    const unlocked = K.tst ? null : checkUnlock(p, K.id);
    const res = { game: K.id, level: K.level, stars: K.stars, total: K.total, unlocked, trail: K.trail };
    if (K.tst) res.testout = { got: K.tst.got, n: K.tst.n, miss: K.tst.miss.slice() };
    clearIdle(); K = null;
    app().finishMini(res);
  }

  /* ---------- warm-up adventure: the placement check (SKIP-001, 006..013, 028) ----------
     A grown-up starts it for one game or for all of them. The child sees ordinary questions with no lightbulb: every answer gets the same
     friendly word and a star, right or not, and nothing is ever marked wrong. It starts at the level the grown-up picked; 4 right out of
     the last 5 at a level moves up, 2 wrong out of the last 3 moves down. It ends after 25 questions or 10 minutes, or as soon as the level
     is clear (right at one level, not at the next). She is placed at the highest level with at least 5 questions and 80% of them right; the
     levels below are marked "shown in a check". A check never lowers a level by itself: that stays a suggestion for the grown-up.
     Answers in a check are tallied in the check's own record (S.addCheck); they are not part of the answer history or of mastery. */
  const CHK = { items: 25, sec: 600, up: 4, of: 5, down: 2, in: 3, place: 0.8, min: 5 };
  const CHEER = [{ k: 'new_kit_chk_a', t: 'Okay!' }, { k: 'new_kit_chk_b', t: 'Got it!' }, { k: 'new_kit_chk_c', t: 'Thank you!' }, { k: 'new_kit_chk_d', t: 'Keep going!' }];
  const CHK_INTRO = { k: 'new_kit_chk_intro', t: "Let's go on a warm-up adventure! Just try your best." };
  let pendingQ = null;   // the games still to come when a grown-up chose "all games"
  /* Sound Hunt has its own play loop (js/app.js); for a check it lends the kit one-answer questions. */
  const SHX = { id: 'sh', total: 6, how: [], get skills() { const o = {}; LG.data.SKILLS.forEach(k => (o[k.level] = o[k.level] || []).push({ id: k.id, label: k.label })); return o; }, make: (l, c) => app().shCheckItem(l, c) };
  const gameOf = id => (id === 'sh' ? SHX : GAMES[id]);
  const checkGames = () => LG.data.GAMES.filter(g => g.play && !g.map && gameOf(g.id)).map(g => g.id);
  const topOf = (p, id) => (id === 'sh' ? LV.reduce((m, l, i) => (p.unlocked[l] ? i : m), 0) : topIdx(p, id));
  function startCheck(ids, startLevel) {
    const p = S.current(), queue = (ids || []).filter(id => gameOf(id)); if (!p || !queue.length) return false;
    stop(); K = null; pendingQ = null;
    runCheck({ queue, start: startLevel || null });
    return true;
  }
  /* "all games": the next game's check, from the play button on the celebration screen */
  function nextCheck() { if (!pendingQ) return false; const Q = pendingQ; pendingQ = null; runCheck(Q); return true; }
  function runCheck(Q) {
    const id = Q.queue[0], game = gameOf(id), p = S.current(), lvls = LV.filter(l => skillsOf(game, l));
    const L = lvls.includes(Q.start) ? Q.start : lvls[Math.min(topOf(p, id), lvls.length - 1)];   // no level picked: start where she is now
    leg({ Q, id, lvls, start: L, from: LV[topOf(p, id)], n: 0, t0: Date.now(), lv: {}, miss: [], win: [], passed: {}, failed: {}, off: {}, stars: 0 }, L);
  }
  /* One stretch of questions at one level. A game sets itself up per round (a hopscotch board, a race), so each stretch is a fresh round for it. */
  function leg(C, L) {
    const game = gameOf(C.id), p = S.current(), ss = skillsOf(game, L), nat = (typeof game.total === 'function' ? game.total(L, p) : game.total) || 5, off = C.off[L] || 0;
    if (K) { clearIdle(); clearTimeout(K.nextT); clearTimeout(K.nextT2); clearTimeout(K.lockT); }
    K = { id: C.id, game, level: L, idx: 0, total: nat, stars: C.stars, items: 0, hint: 0, hintReq: false, lock: false, item: null, recent: [], idleN: 0, chk: C, easy: false, adult: false, focus: null, prev: null };
    K.skillPlan = Array.from({ length: nat }, (_, i) => ss[(off + i) % ss.length].id);   // every skill of the level takes its turn
    if (game.round) game.round(K, p);
    if (app().screen !== 'mini') app().nav('mini');
    next();
  }
  function chkPrompt() {
    if (!live()) return; const it = K.item, C = K.chk, p = S.current();
    setCap(capOf(it)); pulse('.k-target');
    let parts = it.prompt;
    if (!C.intro) {   // the first question of a game: the welcome, and how to play if she has never played this game
      C.intro = true; const seen = K.id === 'sh' ? p.shDemo : p.kitDemo && p.kitDemo[K.id], how = seen ? [] : howOf();
      parts = [CHK_INTRO].concat(how, it.prompt);
      if (reading()) setCap([CHK_INTRO.t, how.length ? howText() : '', capOf(it)].filter(Boolean).join(' '));   // reading mode: the welcome is read, not heard
    }
    ask(parts).then(ok => { if (ok && live()) armIdle(); });
  }
  function chkAnswer(ok, e) {
    if (!live() || K.done) return; const C = K.chk, it = K.item, L = K.level, p = S.current(), sk = it.skill || '-';
    K.lock = true; K.done = true; clearIdle();
    const lv = C.lv[L] = C.lv[L] || { n: 0, ok: 0, sk: {} }, st = lv.sk[sk] = lv.sk[sk] || [0, 0];
    lv.n++; st[0]++; if (ok) { lv.ok++; st[1]++; } else if (C.miss.length < 15) C.miss.push({ l: L, s: sk, t: describe(it) });
    C.n++; C.win.push(ok ? 1 : 0); C.off[L] = (C.off[L] || 0) + 1;
    /* the same thank-you and a star whether it was right or not (SKIP-012) */
    C.stars++; K.stars = C.stars; p.stars++; S.save();
    if (e) e.classList.add('picked'); sfx('pop'); setMood('cheer');
    const sc = document.getElementById('sc'); if (sc) sc.textContent = K.stars; bumpCount();
    const w = C.win, i = C.lvls.indexOf(L), sum = a => a.reduce((x, y) => x + y, 0);
    if (w.length >= CHK.of && sum(w.slice(-CHK.of)) >= CHK.up) { C.passed[L] = 1; const up = C.lvls[i + 1]; if (!up || C.failed[up]) C.end = true; else { C.move = up; C.win = []; } }
    else if (w.length >= CHK.down && w.slice(-CHK.in).filter(x => !x).length >= CHK.down) { C.failed[L] = 1; const dn = C.lvls[i - 1]; if (!dn || C.passed[dn]) C.end = true; else { C.move = dn; C.win = []; } }
    const line = CHEER[C.n % CHEER.length]; setCap(line.t);
    let moved = false;
    const go = () => { if (moved || !live() || K.item !== it) return; moved = true; K.idx++; K.nextT = setTimeout(next, 450); };
    say([line]).then(done => { if (done) go(); }); K.nextT2 = setTimeout(go, 2600);
  }
  /* The end of one game's check (stopped = she or the grown-up left partway, SKIP-013): work out the level, keep the record, set the level. */
  function endCheck(stopped) {
    const C = K && K.chk; if (!C || C.saved) return; C.saved = true;
    const p = S.current(), id = C.id;
    const good = C.lvls.filter(l => C.lv[l] && C.lv[l].n >= CHK.min && C.lv[l].ok / C.lv[l].n >= CHK.place), placed = good.length ? good[good.length - 1] : null;
    const rec = { p: p.id, d: S.today(), g: id, start: C.start, from: C.from, n: C.n, sec: Math.round((Date.now() - C.t0) / 1000), lv: C.lv, miss: C.miss, placed, stopped: !!stopped };
    rec.applied = placed ? applyPlacement(p, id, placed, false) : false;
    if (C.n) S.addCheck(rec);
    if (stopped) { pendingQ = null; return; }
    clearIdle(); K = null; C.Q.queue.shift(); pendingQ = C.Q.queue.length ? C.Q : null;
    app().finishCheck({ game: id, stars: C.stars, more: !!pendingQ });
  }
  /* Put a player at the level a check found. The levels below it are marked as shown in a check (SKIP-011). A check never lowers a level by
     itself: force means the grown-up pressed "Use this level". Returns true when the level was set. */
  function applyPlacement(p, id, level, force) {
    const ix = LV.indexOf(level), top = topOf(p, id); if (ix < 0 || !gameOf(id) || (ix < top && !force)) return false;
    const below = LV.slice(0, ix).filter(l => skillsOf(gameOf(id), l));
    if (id === 'sh') { LV.forEach((l, i) => { p.unlocked[l] = i <= ix; }); p.shHold = false; p.shPlace = { level, demo: below, d: S.today() }; }
    else { const g = gp(p, id); Object.assign(g, { lv: ix, K: ix >= 1, start: ix, hold: false, done: false, placed: { level, d: S.today() } }); g.demo = Array.from(new Set((g.demo || []).concat(below))); }
    S.db.history.push({ p: p.id, d: S.today(), game: id, level, by: 'placement' }); S.save();
    return true;
  }
  /* ---------- test-out: the Adventure Map's "I know this!" challenge (js/trail.js) ----------
     One round of the trail's own game made of the week's own skills, mixed. Like the warm-up check: no lightbulb, no hints, no pairs, nothing
     to say aloud for a grown-up, and the demo hand never points at an answer. Every answer gets the same friendly word (CHEER) and the next
     question follows: one try per question, so only first tries count. The answers are tallied in K.tst and handed back with the round's
     result (res.testout); they are never written to the answer history, so they do not count for mastery. js/trail.js decides pass or fail. */
  function tstPrompt() {
    if (!live()) return; const it = K.item, T = K.tst, p = S.current();
    setCap(capOf(it)); pulse('.k-target'); if (reading()) pulse('#gcap');
    let parts = it.prompt;
    if (!T.said) {   // the first question: the challenge's opening line, and how to play if she has never played this game
      T.said = true; const how = p.kitDemo && p.kitDemo[K.id] ? [] : howOf(), intro = T.intro ? [T.intro] : [];
      parts = intro.concat(how, it.prompt);
      if (reading()) setCap([T.intro ? T.intro.t : '', how.length ? howText() : '', capOf(it)].filter(Boolean).join(' '));   // reading mode: the opening line is read, not heard
    }
    ask(parts).then(ok => { if (ok && live()) armIdle(); });
  }
  function tstAnswer(ok, e) {
    if (!live() || K.done) return; const T = K.tst, it = K.item;
    K.lock = true; K.done = true; clearIdle();
    T.n++; if (ok) T.got++; else if (T.miss.length < 12) T.miss.push({ s: it.skill || '-', t: describe(it) });
    K.stars++;   // the round's own count goes up for every answer, right or not: nothing says which it was
    if (e) e.classList.add('picked'); sfx('pop'); setMood('cheer');
    const sc = document.getElementById('sc'); if (sc) sc.textContent = K.stars; bumpCount();
    const line = CHEER[T.n % CHEER.length]; setCap(line.t);
    let moved = false;
    const go = () => { if (moved || !live() || K.item !== it) return; moved = true; K.idx++; K.nextT = setTimeout(next, 450); };
    say([line]).then(done => { if (done) go(); }); K.nextT2 = setTimeout(go, 2600);
  }

  /* PROG-003: where a skill stands, in the report's words */
  function skillState(p, id, level, sk) {
    const ov = (p.overrides || {})[id + ':' + sk], st = skillStat(p.id, id, sk);
    if (ov) return ov === 'mastered' ? 'mastered' : 'needs review';
    if (skillMastered(p, id, sk)) return 'mastered';
    if (st.scored >= 10 && st.acc < 0.6) return 'needs review';
    if (((gp(p, id).demo) || []).includes(level)) return 'shown in a check';
    return st.n || st.scored ? 'practicing' : 'not started';
  }

  /* ---------- drawing ---------- */
  function draw() {
    const it = K.item, game = K.game;
    const board = it.board ? it.board(it, K) : game.board ? game.board(it, K) : `<div class="cards">${it.cards.map(c => cardHTML(c)).join('')}</div>`;
    $app.innerHTML = `<section class="game kit k-${K.id} lvl-${K.level} ${K.chk ? 'chk ' : ''}${K.tst ? 'chk tst ' : ''}${K.pair ? 'pair2 ' : ''}${it.cls || 'n' + (it.cards ? it.cards.length : 0)}">
      <header class="g-top">
        <button class="btn round" data-act="home" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI.home}</button>
        <div class="dots" aria-label="Progress">${Array.from({ length: K.total }, (_, i) => `<span class="dot ${i < K.idx ? 'done' : i === K.idx ? 'now' : ''}">${star(i < K.idx ? '#ffd93d' : '#ffffff')}</span>`).join('')}</div>
        <div class="count big-count">${star('#ffd93d')}<b id="sc">${K.stars}</b></div>
        ${K.chk || K.tst ? '<span class="btn round chk-nohelp" aria-hidden="true"></span>' : `<button class="btn round" data-act="k-help" aria-label="Help" style="--c:#ff9f43;--cd:#d97a1a">${UI.bulb}</button>`}
      </header>
      <aside class="g-target">
        <div class="pip">${art.mascot('happy')}</div>
        <div class="bubble" id="gcap" aria-live="polite"></div>
        <button class="target k-target" data-act="k-replay" aria-label="Hear it again"><span class="spk">${UI.speaker}</span><span class="k-q">${it.target}</span></button>
      </aside>
      ${board}
      <div class="tap-hand" id="tap-hand" hidden aria-hidden="true">${UI.hand}</div>
    </section>`;
  }
  function cardHTML(c) {
    return `<div class="card ${c.cls || ''}" role="button" tabindex="0" data-act="k-card" data-id="${esc(c.id)}" aria-label="${esc(c.label || c.id)}">
      <span class="pic">${c.html}</span>
      ${c.hear ? `<button type="button" class="hear" data-act="k-hear" data-id="${esc(c.id)}" aria-label="Hear ${esc(c.label || c.id)}">${UI.speaker}</button>` : ''}
      <span class="fnd">${star('#ffd93d')}</span></div>`;
  }
  const el = id => document.querySelector(`[data-act="k-card"][data-id="${CSS.escape(String(id))}"]`);
  function setCap(t) { const c = document.getElementById('gcap'); if (c) c.textContent = t; }
  function setMood(m) { const e = document.querySelector('.g-target .pip'); if (e) { e.innerHTML = art.mascot(m); e.classList.remove('hop'); void e.offsetWidth; if (m === 'cheer') e.classList.add('hop'); } }
  function pulse(sel) { const e = document.querySelector(sel); if (!e) return; e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); }
  function bumpCount() { const e = document.querySelector('.big-count'); if (!e) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }

  /* ---------- prompt, idle, demo ---------- */
  function prompt(short) {
    if (!live()) return; const it = K.item;
    setCap(capOf(it)); pulse('.k-target'); if (reading()) pulse('#gcap');   // reading mode: the caption is the question
    return ask(short && it.promptShort ? it.promptShort : it.prompt).then(ok => { if (ok && live()) armIdle(); });
  }
  function clearIdle() { if (K && K.idleT) { clearTimeout(K.idleT); K.idleT = null; } }
  /* Nothing happening: the cards pulse and the question is said again, after a longer wait each time, and at most four times.
     Waiting never gives a hint: a child who is thinking keeps her first try. "More time" (ACC-009) doubles the waits. */
  function armIdle() {
    clearIdle(); if (!live() || K.done || K.idleN >= 4) return;
    const p = S.current(), slow = p && p.settings.moreTime ? 2 : 1;
    K.idleT = setTimeout(() => {
      if (!live() || K.lock || K.done) return;
      K.idleN++;
      document.querySelectorAll('[data-act="k-card"]:not(.found):not(.used)').forEach(e => { e.classList.remove('idle-pulse'); void e.offsetWidth; e.classList.add('idle-pulse'); });
      prompt(true);
    }, [8000, 14000, 22000, 30000][K.idleN] * slow);
  }
  function needsDemo() { const p = S.current(); return !!(p && !(p.kitDemo && p.kitDemo[K.id]) && K.idx === 0 && !K.item.say); }
  function demo() {
    const p = S.current(), it = K.item; p.kitDemo = p.kitDemo || {}; p.kitDemo[K.id] = true; S.save();
    const target = it.demoEl ? it.demoEl() : el(it.answer);
    pointAt(target, true);
    const how = howOf();
    setMood('cheer'); setCap(reading() && !it.howCaption && how.length ? howText() + ' ' + capOf(it) : it.howCaption || capOf(it)); pulse('.k-target');   // reading mode: how to play is shown, not said
    ask(how.concat(it.prompt)).then(ok => { if (ok && live()) { setMood('happy'); armIdle(); } });
  }
  function pointAt(target, press) {
    const hand = document.getElementById('tap-hand'); if (!target || !hand) return;
    const r = target.getBoundingClientRect();
    hand.hidden = false; hand.style.left = (r.left + r.width * 0.55) + 'px'; hand.style.top = (r.top + r.height * 0.5) + 'px';
    hand.classList.remove('go'); void hand.offsetWidth; hand.classList.add('go');
    if (press) { setTimeout(() => target.classList.add('demo-press'), 900); setTimeout(() => target.classList.remove('demo-press'), 1400); }
    setTimeout(() => { hand.classList.remove('go'); hand.hidden = true; }, 2300);
  }

  /* ---------- answering ---------- */
  /* One record per tap. ok + ft = first try. A wrong tap carries a = how many wrong taps came before it on this question (only a = 0 is scored). */
  /* What a question asked, in plain words for the grown-up report: the game's own item.desc, or the question as Ollie says it. */
  function describe(it) {
    let t = it.desc || (it.prompt || []).map(x => x && x.t).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    const c = !it.desc && it.cards && !it.tap && it.cards.filter(x => x.ok); if (c && c.length === 1 && c[0].label) t += ' (answer: ' + c[0].label + ')';
    return String(t || it.key || '').slice(0, 110);
  }
  function log(ok, extra) {
    if (K.chk || K.tst) return;   // a warm-up check (and the test-out challenge) keeps its own tally and never touches the answer history
    const p = S.current(), it = K.item;
    const rec = { g: K.id, l: K.level, s: it.skill ? K.id + ':' + it.skill : K.id + '-' + K.level, q: it.key, ok, ft: ok && !K.wrongs && !K.hinted, h: K.maxHint, hr: K.hintReq };
    if (ok) { if (K.wrongs) rec.w = K.wrongs; } else rec.a = K.wrongs;
    if (it.say) rec.say = 1;
    if (K.pair) rec.pr = K.pair.n;   // 1 or 2: this tap answered the first or the second half of a pair
    if (!ok && !K.wrongs) rec.t = describe(it);   // PROG-006: what was asked, in plain words, kept for the misses the report lists
    /* A game may add its own fields (which picture was tapped, say), but never the scoring ones. */
    S.logItem(p, Object.assign({}, extra || {}, rec));
    K.items++;
  }
  /* A star is for an answer she found herself: no wrong tap and no clue (hearing the question again is fine). Otherwise Ollie still cheers. */
  const earned = () => !K.wrongs && K.maxHint <= 1;
  function addStar(target) {
    if (K.chk || K.tst) return false;
    const p = S.current(); setMood('cheer'); sfx('ok');
    if (!earned()) return false;
    K.stars++; p.stars++; S.save();
    const sc = document.getElementById('sc'); if (sc) sc.textContent = K.stars; bumpCount();
    if (target) app().burst(target);
    return true;
  }
  /* Default one-answer flow. Games with several steps pass their own tap(). */
  function tap(id) {
    if (!live() || K.lock || K.done) return;
    clearIdle();
    const it = K.item;
    if (it.tap) return it.tap(id, api);
    if (K.game.tap) return K.game.tap(id, api);
    const c = it.cards.find(x => String(x.id) === String(id)), e = el(id); if (!c || !e) return;
    if (e.classList.contains('gone')) return;
    if (c.ok) right(e, it.right(c)); else wrong(e, it.wrong(c), { pic: String(id) });
  }
  /* ---------- two-choice questions come in pairs ----------
     With two cards a guess is right half the time. In a game registered with pair2: true, a two-card question answered right on the first
     try with no clue does not give its star yet: Ollie says "Yes! One more." and a second question of the same skill (another key, made
     with the same context) follows at once as the second half of the same question. The star is earned when the second half is also right
     with no wrong tap and no clue. The pair is ONE question of the round (K.idx, K.total and the dots do not change); each half is logged
     as its own record (pr: 1 and pr: 2). Never in a warm-up check, never for a spoken answer, never twice in a row; when the skill cannot
     make a different second question the star is given as before. */
  const PAIR = { k: 'new_kit_pair', t: 'Yes! One more.' };
  const pairWanted = () => { const it = K.item; return !!(K.game.pair2 && !K.chk && !K.tst && !K.pair && it && !it.say && it.cards && it.cards.length === 2 && earned()); };
  function pairItem() {
    const it = K.item, ctx = K.qctx; if (!ctx) return null;
    for (let t = 0; t < 8; t++) {
      let x = null; try { x = K.game.make(K.level, ctx); } catch (err) { return null; }
      if (!x || x.say || !x.key || x.key === it.key || (it.skill && x.skill && x.skill !== it.skill)) continue;
      if (it.skill && !x.skill) x.skill = it.skill;
      return x;
    }
    return null;
  }
  function pairBridge(e, it2, extra) {
    const it = K.item;
    K.pair = { n: 1, first: it.key }; K.lock = true; K.done = true; clearIdle(); log(true, extra);
    document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
    if (e) e.classList.add('found'); setMood('cheer'); sfx('ok'); setCap(PAIR.t);
    let moved = false;
    const swap = () => {
      if (!live() || K.item !== it) return;
      K.pair.n = 2; K.item = it2; K.recent.push(it2.key); if (K.recent.length > 6) K.recent.shift();
      resetQ(); draw();
      setTimeout(() => { if (live() && K.item === it2) prompt(); }, 350);
    };
    const go = () => { if (moved || !live() || K.item !== it) return; moved = true; K.nextT = setTimeout(swap, 450); };
    say([PAIR]).then(ok => { if (ok) go(); }); K.nextT2 = setTimeout(go, 4000);
  }
  function right(e, fb, extra) {
    if (K.chk) return chkAnswer(true, e);
    if (K.tst) return tstAnswer(true, e);
    const second = pairWanted() ? pairItem() : null;
    if (second) return pairBridge(e, second, extra);
    K.lock = true; K.done = true; log(true, extra);
    document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
    if (e) e.classList.add('found'); addStar(e);
    /* FB-009: a question that needed the model comes back two questions later, or first thing next round. */
    const it = K.item;
    if (K.modelled && it.skill) { const at = K.idx + 2; if (at < K.total) K.skillPlan[at] = it.skill; else { gp(S.current(), K.id).redo = { s: it.skill, l: K.level }; S.save(); } }
    if (K.wrongs >= 3) K.easeNext = true;
    setCap(fb.caption || 'Yes!');
    let moved = false;
    const go = () => { if (moved || !live()) return; moved = true; K.idx++; K.nextT = setTimeout(next, 600); };
    say(fb.parts).then(ok => { if (ok) go(); });
    K.nextT2 = setTimeout(() => { if (live() && K.done) go(); }, fb.wait || 7000);
  }
  /* A wrong tap: Ollie says what was picked, and only then can she tap again. The next hint step always follows, so a fast second tap cannot skip it. */
  function wrong(e, fb, extra) {
    if (K.chk) return chkAnswer(false, e);
    if (K.tst) return tstAnswer(false, e);   // test-out: one try, a neutral word, the next question
    log(false, extra); K.wrongs++; sfx('soft');
    if (e) { e.classList.add('oops'); }
    const item = K.item; K.lock = true;
    let over = false;
    const after = ok => {
      if (over) return; over = true; clearTimeout(K.lockT);
      if (e) e.classList.remove('oops');
      if (!K || K.item !== item || K.done) return;
      K.lock = false;
      if (ok && live()) nextHint(false); else { K.hint = Math.min(3, K.hint + 1); K.hinted = true; K.maxHint = Math.max(K.maxHint, K.hint); }   // the speech was cut short (she pressed "hear it again"): the step still counts
    };
    K.lockT = setTimeout(() => after(false), fb.wait || 12000);
    setCap(fb.caption || "Let's try another one.");
    say(fb.parts).then(after);
  }
  /* A clue that ends with the question itself ("Look at the start. Which one starts with b?"): the question part is marked as an
     instruction, so in reading mode only the clue is said. Outside reading mode nothing changes. */
  const pk = x => (x && typeof x === 'object' ? x.k || x.t : x);
  function quietAsk(clue, it) {
    let head = clue, tail = [];
    for (const q of [it.prompt, it.promptShort, it.hint1]) {
      const n = (q || []).length;
      if (n && clue.length >= n && q.every((x, i) => pk(x) === pk(clue[clue.length - n + i]))) { head = clue.slice(0, clue.length - n); tail = AU.instr(clue.slice(clue.length - n)); break; }
    }
    /* what is left is the question once more (a clue that only repeats it): that is quiet too */
    if (head.length && [it.prompt, it.promptShort].some(q => q && q.length === head.length && q.every((x, i) => pk(x) === pk(head[i])))) head = AU.instr(head);
    return head.concat(tail);
  }
  function nextHint(requested) {
    if (!live() || K.done || K.chk || K.tst) return; const it = K.item;   // SKIP-012: no hints in a warm-up check (nor in the test-out challenge)
    clearIdle();
    K.hint = Math.min(3, K.hint + 1); if (requested) K.hintReq = true;
    K.hinted = true; K.maxHint = Math.max(K.maxHint, K.hint);   // games with several steps may reset K.hint for the next step; the question still counts as hinted
    setMood('think'); sfx('hint');
    let p;
    if (K.hint === 1) { setCap(it.hint1Caption || capOf(it)); pulse('.k-target'); if (it.onHint) it.onHint(1, api); p = ask(it.hint1 || it.prompt, { slow: true }); }
    else if (K.hint === 2) {
      /* The clue. One wrong choice goes away while at least two would still be left; the game may also show its key feature (onHint). The answer is not marked. */
      let dropped = false;
      if (it.hint2Drop && it.cards) { const w = shuffle(it.cards.filter(c => !c.ok).map(c => el(c.id)).filter(x => x && !x.classList.contains('gone'))); if (w.length > 1) { w[0].classList.add('gone'); dropped = true; } }
      if (it.onHint) it.onHint(2, api);
      const clue = it.hint2Replace || it.hint2;
      setCap((it.hint2Caption || (dropped ? 'One is gone. Listen again.' : it.hint1Caption || it.caption)).replace(dropped ? /^$^/ : /^One is gone. /, ''));   // with two choices nothing goes away, so the caption must not say so
      /* the clue is help she asked for and is spoken in reading mode too, but the question inside it is not said again there */
      p = clue && clue.length ? say(quietAsk(clue, it)) : ask(it.hint1 || it.prompt, { slow: true });
    } else {
      /* The model: Ollie shows and says the answer; she then gives it herself (FB-007). The question will come back (FB-009). */
      K.modelled = true;
      const target = it.hintEl ? it.hintEl() : el(it.answer);
      if (target) target.classList.add('glow', 'arrow');
      if (it.onHint) it.onHint(3, api);
      setCap(it.hint3Caption || 'This one! Can you tap it?');
      /* an item may run the model itself (item.hint3Run(api) returns a promise like say()): a frame that fills while Ollie counts */
      p = it.hint3Run ? Promise.resolve(it.hint3Run(api)) : say(it.hint3Replace || [{ k: 'hint3', t: 'This one.' }].concat(it.hint3 || [], [{ k: 'hint3b', t: 'Can you tap it?' }]));
    }
    p.then(ok => { if (ok && live()) { setMood('happy'); armIdle(); } });
  }

  /* ---------- spoken answers a grown-up confirms (AUD-007, ROLE-006) ----------
     sayItem() builds a question with nothing to tap for the child: she says or reads something aloud and the grown-up beside her taps
     the tick ("I heard it") or the round arrow ("try again"). "Try again" is scored like a wrong tap and walks the same hint ladder;
     step 3 is the model (Ollie says it, she repeats it, the grown-up ticks). Games only make these when ctx.adult is true.
       o: { key, skill, target, caption, prompt, stim (html shown big), ask (short line for the grown-up strip),
            clue: {caption, parts}, model: {caption, parts}, right: {caption, parts}, again: {caption, parts} } */
  function sayItem(o) {
    const strip = `<div class="say-strip" role="group" aria-label="For the grown-up"><span class="say-lab">${esc(o.ask || 'Grown-up: did you hear it?')}</span>
      <button class="say-btn yes" data-act="k-card" data-id="say_yes" aria-label="Yes, I heard it">${UI.check}</button>
      <button class="say-btn no" data-act="k-card" data-id="say_no" aria-label="Not yet, try again">${UI.again}</button></div>`;
    const it = {
      key: o.key, skill: o.skill, target: o.target || '', caption: o.caption, prompt: o.prompt, promptShort: o.promptShort, say: true, answer: 'say_yes', cls: 'say ' + (o.cls || ''),
      board: () => `<div class="say-board">${o.stim || ''}${strip}</div>`,
      hintEl: () => document.querySelector('.say-stim') || null,
      hint1: o.hint1 || o.prompt, hint1Caption: o.caption,
      hint2Replace: o.clue && o.clue.parts, hint2Caption: o.clue && o.clue.caption,
      hint3Replace: (o.model.parts || []).concat([{ k: 'sw_echo', t: 'Say it with me!' }]), hint3Caption: o.model.caption,
      onHint: o.onHint,
      tap(id, api) {
        const e = el(id); if (!e) return;
        if (id === 'say_yes') return right(null, o.right || { caption: 'Yes!', parts: [{ k: 'fb_yes', t: 'Yes!' }] }, o.extra);
        wrong(null, o.again || { caption: "Let's listen and try again.", parts: [] }, o.extra);
      },
    };
    return it;
  }

  /* ---------- events ---------- */
  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t) return; const act = t.dataset.act;
    /* k-* belongs to the kit; a game's own controls are named <game id>-* (mt-finger, wb-hear) and go to that game while it is on screen. */
    if (!act.startsWith('k-') && !(live() && act.startsWith(K.id + '-'))) return;
    switch (act) {
      case 'k-level': $ov.innerHTML = ''; $ov.onclick = null; start(t.dataset.g, t.dataset.l); break;
      case 'k-card': e.stopPropagation(); tap(t.dataset.id); break;
      case 'k-hear': {
        e.stopPropagation(); if (!live() || K.lock) return;
        const c = K.item.cards && K.item.cards.find(x => String(x.id) === t.dataset.id);
        const h = (c && c.hear) || (typeof K.item.hear === 'function' && K.item.hear(t.dataset.id)) || (K.game.hear && K.game.hear(t.dataset.id, K.item));
        /* A speaker that would read out the answer (card.hearHint, or item.hearHint for every card) counts as asking for help: the question becomes practice. */
        if (h && (K.chk || K.tst) && ((c && c.hearHint) || K.item.hearHint)) break;   // a speaker that reads out the answer stays quiet in a warm-up check
        if (h) { if ((c && c.hearHint) || K.item.hearHint) { K.hinted = true; K.hintReq = true; } clearIdle(); sfx('pop'); say(h).then(ok => { if (ok && live()) armIdle(); }); }
        break;
      }
      case 'k-replay': if (live()) { clearIdle(); prompt(); } break;
      case 'k-help': if (live() && !K.lock && !K.done) nextHint(true); break;
      case 'k-chk-next': nextCheck(); break;
      default: if (K && K.item && K.item.act) K.item.act(act, t, api, e); else if (K && K.game.act) K.game.act(act, t, api, e);
    }
  }
  $app.addEventListener('click', onClick); $ov.addEventListener('click', onClick);
  $app.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target.closest('[data-act]'); if (!t || e.target.closest('.hear')) return;
    if (t.dataset.act === 'k-card') { e.preventDefault(); tap(t.dataset.id); }
    /* a game's own controls that are not real buttons (a finger, a box in a frame) answer to the keyboard too; buttons already do */
    else if (live() && t.dataset.act.startsWith(K.id + '-') && t.tagName !== 'BUTTON') { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });

  /* Grown-up area card: one row per finished game (ADM-001) with every level and every skill's status. */
  function parentCard(p) {
    const ids = Object.keys(GAMES).filter(id => (LG.data.GAMES.find(g => g.id === id) || {}).play);
    if (!ids.length) return '';
    const pct = x => Math.round(x * 100) + '%';
    const rows = ids.map(id => {
      const game = GAMES[id], name = (LG.data.GAMES.find(g => g.id === id) || {}).name || id, g = gp(p, id), top = topIdx(p, id);
      const cells = LV.map((l, i) => {
        if (!hasLevel(id, l)) return '<td class="note">-</td>';
        const st = stats(p.id, id, l), ss = skillsOf(game, l);
        const det = ss ? `<details><summary>skills</summary>${ss.map(sk => { const x = skillStat(p.id, id, sk.id), key = id + ':' + sk.id, ov = (p.overrides || {})[key]; return `<div class="note">${skillMastered(p, id, sk.id) ? '✓' : '•'} ${esc(sk.label)}: ${x.n} answered${x.scored ? ', ' + pct(x.acc) + ' first-try' : ''}${x.hints ? ', ' + x.hints + ' with a hint' : ''}${ov ? ' (set by adult)' : ''}
            <button class="mini" data-act="ov" data-s="${key}" data-v="mastered">Mastered</button> <button class="mini" data-act="ov" data-s="${key}" data-v="practicing">Needs practice</button>${ov ? ` <button class="mini" data-act="ov" data-s="${key}" data-v="">Clear</button>` : ''}</div>`; }).join('')}</details>` : '';
        return `<td>${st.n}${st.n ? ' (' + pct(st.acc) + ')' : ''}${levelMastered(p, id, l) ? ' ✓' : ''}${(g.demo || []).includes(l) && !levelMastered(p, id, l) ? ' <span class="note">(shown in a check)</span>' : ''}${i > top ? ' <span class="note">(locked)</span>' : ''}${det}</td>`;
      }).join('');
      const opt = (v, t, sel) => `<option value="${v}" ${sel ? 'selected' : ''}>${t}</option>`;
      const sel = `<select data-kgame="${id}">${opt('auto', 'Automatic (by mastery)', !g.hold)}${LV.filter(l => hasLevel(id, l)).map((l, i) => opt(l, i === 0 ? 'Beginner only' : 'Up to ' + LVN[l], g.hold && top === LV.indexOf(l))).join('')}</select>`;
      const rs = `<select data-kreset-lv="${id}" aria-label="Start ${esc(name)} again at">${LV.filter(l => hasLevel(id, l)).map(l => opt(l, LVN[l], l === 'B')).join('')}</select> <button class="mini danger" data-act="kreset" data-g="${id}">Reset level</button>`;
      return `<tr><td>${esc(name)}</td>${cells}<td>${g.rounds}</td><td>${sel}</td><td class="kreset">${rs}</td></tr>`;
    }).join('');
    return `<div class="card-a"><h3>Other games</h3><div class="table-wrap"><table><thead><tr><th>Game</th>${LV.map(l => `<th>${LVN[l]} (first-try)</th>`).join('')}<th>Rounds</th><th>Level</th><th>Start over</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="row kreset-all">Reset all games to <select data-kreset-lv="all" aria-label="Start every game again at">${LV.map(l => `<option value="${l}" ${l === 'B' ? 'selected' : ''}>${LVN[l]}</option>`).join('')}</select> <button class="mini danger" data-act="kreset-all">Reset all games</button></div>
      <p class="note">Reset clears a game's mastery and answer history and starts it again at the level you pick, back on Automatic. Stickers and stars stay. Games without that level start at their highest level.</p>
      <p class="note">A skill counts as mastered when enough of its last 30 questions were right on the first try, with no hint and no wrong tap first (the numbers are under "Mastery rule" below). A question answered after a hint is practice: it counts neither for nor against. When every skill in a level is mastered the next level opens by itself with a cheer. Levels never move down on their own; use the setting here to change the level. Earlier play carries over.</p></div>`;
  }
  $app.addEventListener('change', e => {
    const t = e.target; if (!t.dataset || !t.dataset.kgame) return;
    const pid = (document.querySelector('.chip.on[data-act=ppick]') || {}).dataset; const p = S.profile(pid ? pid.id : S.db.current); if (!p) return;
    const g = gp(p, t.dataset.kgame);
    if (t.value === 'auto') { g.hold = false; } else { g.hold = true; g.lv = LV.indexOf(t.value); g.K = g.lv >= 1; }
    S.db.history.push({ p: p.id, d: S.today(), game: t.dataset.kgame, level: t.value, by: 'adult override' }); S.save();
  });

  /* Speech for any whole number up to 9,999: "one hundred twenty-five" = one + hundred + twenty + five (clips num_0..20, nw_30..90, nw_hundred, nw_thousand). */
  const wnum = k => ({ k: 'num_' + k, t: String(k) });
  function numParts(n) {
    n = Math.round(n); const P = [];
    if (n >= 1000) { P.push(wnum(Math.floor(n / 1000)), { k: 'nw_thousand', t: 'thousand' }); n %= 1000; if (!n) return P; }
    if (n >= 100) { P.push(wnum(Math.floor(n / 100)), { k: 'nw_hundred', t: 'hundred' }); n %= 100; if (!n) return P; }
    if (n <= 20) P.push(wnum(n)); else { const t = Math.floor(n / 10) * 10, o = n % 10; P.push(t === 20 ? wnum(20) : { k: 'nw_' + t, t: String(t) }); if (o) P.push(wnum(o)); }
    return P;
  }
  /* "3 dollars and 75 cents" from a number of cents */
  function moneyParts(c) {
    const d = Math.floor(c / 100), r = c % 100, P = [];
    if (d) P.push(...numParts(d), d === 1 ? { k: 'nw_dollar', t: 'dollar' } : { k: 'nw_dollars', t: 'dollars' });
    if (d && r) P.push({ k: 'mt_and', t: 'and' });
    if (r || !d) P.push(...numParts(r), r === 1 ? { k: 'nw_cent', t: 'cent' } : { k: 'nw_cents', t: 'cents' });
    return P;
  }
  const api = {
    get K() { return K; }, el, say: (parts, o) => (K && (K.chk || K.tst) && K.done ? Promise.resolve(false) : say(parts, o)), sfx, setCap, setMood, pulse, right, wrong, nextHint, log, addStar, earned, armIdle, clearIdle, prompt, pointAt, draw, sayItem,
    burst: x => app().burst(x), shuffle, pick, rnd, esc, UI, live, cardHTML, numParts, moneyParts,
    cards: it => `<div class="cards">${it.cards.map(c => cardHTML(c)).join('')}</div>`,
    defaultTap: id => { const it = K.item, c = it.cards.find(x => String(x.id) === String(id)), e = el(id); if (!c || !e || e.classList.contains('gone')) return; if (c.ok) right(e, it.right(c)); else wrong(e, it.wrong(c), { pic: String(id) }); },
  };
  LG.kit = {
    capOf,
    register(g) { GAMES[g.id] = g; },
    has: id => !!GAMES[id], open, start, stop, render() { if (K && K.item) draw(); },
    numParts, moneyParts, sayItem, resetGame, stats, mastered, kUnlocked, gp, items, api, games: GAMES, parentCard, LV, LVN, LVC, levelChoices, unlockedLevels, recLevel, levelMastered, skillMastered, skillStat, skillsOf, checkUnlock, planSkills, hasLevel,
    startCheck, nextCheck, checkGames, applyPlacement, skillState, gameOf, topOf, describe, CHK,
    get state() { return K; },
  };
})(window.LG = window.LG || {});

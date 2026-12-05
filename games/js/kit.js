/* Game kit: the shared play loop for every game after Sound Hunt.
   One tap chooses. Pip shows how on the very first round, the cards pulse and the prompt replays
   when nothing happens for a while, and the lightbulb (or a wrong tap) climbs the hint ladder:
   1 replay the question, 2 the answer wiggles, 3 Pip points at it.
   Every spoken line is a recorded Samara clip from LG.audioPack (see audiopack-games.js). */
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
    hand: `<svg viewBox="0 0 80 80" class="ui hand-svg" aria-hidden="true">
      <path d="M32 74c-8 0-14-5-14-14V38c0-3.2 2.4-5.6 5.4-5.6s5.4 2.4 5.4 5.6v4" fill="#ffd0a8"/>
      <path d="M29 42V22.5c0-3.4 2.4-6 5.6-6s5.6 2.6 5.6 6V38" fill="#ffd0a8"/><path d="M40 40V16.5c0-3.6 2.6-6.4 6-6.4s6 2.8 6 6.4V38" fill="#ffd0a8"/>
      <path d="M52 40V20.5c0-3.2 2.4-5.8 5.6-5.8s5.6 2.6 5.6 5.8V42" fill="#ffd0a8"/><path d="M63 43v-8.4c0-3 2.4-5.4 5.4-5.4 2.8 0 5 2.2 5 5.2V50c0 14-9 24-22 24H32" fill="#ffd0a8"/>
      <path d="M18 38c0-3.2 2.4-5.6 5.4-5.6s5.4 2.4 5.4 5.6v16c0 9 6 14 14 14h9c13 0 22-10 22-24V35.8c0-3-2.2-5.2-5-5.2-3.2 0-5.6 2.6-5.6 5.8M29 22.5c0-3.4 2.4-6 5.6-6s5.6 2.6 5.6 6V38M40 16.5c0-3.6 2.6-6.4 6-6.4s6 2.8 6 6.4V38M52 20.5c0-3.2 2.4-5.8 5.6-5.8s5.6 2.6 5.6 5.8V42" fill="none" stroke="#3b2f63" stroke-width="3.4"/></svg>`,
  };
  const star = c => art.star(c);
  const app = () => LG.app;
  const sfx = n => AU.sfx(n, !S.current() || S.current().settings.sfx);
  const say = parts => AU.say(parts);
  const live = () => app() && app().screen === 'mini' && K;

  let K = null;   // the running round

  /* ---------- per-game progress (PROG-001 records, LVL-001..012) ---------- */
  const LV = ['B', 'K', '1', '2', '3'];
  const LVN = { B: 'Beginner', K: 'Kindergarten', '1': '1st Grade', '2': '2nd Grade', '3': '3rd Grade' };
  const LVC = { B: '#6aa9ff', K: '#ff8fc7', '1': '#6fcf5a', '2': '#ff9f43', '3': '#b79bff' };
  function gp(p, id) { p.games = p.games || {}; return (p.games[id] = p.games[id] || { K: false, rounds: 0 }); }
  function items(pid, id, level) { return S.db.items.filter(i => i.p === pid && i.g === id && (!level || i.l === level)); }
  function stats(pid, id, level) {
    const its = items(pid, id, level), ftOk = its.filter(i => i.ft).length, bad = its.filter(i => !i.ok).length, denom = ftOk + bad;
    return { n: its.length, acc: denom ? ftOk / denom : 0, sessions: new Set(its.map(i => i.sess)).size, hints: its.filter(i => i.h > 0 || i.hr).length };
  }
  const skillsOf = (game, level) => (game && game.skills && game.skills[level]) || null;
  /* a level exists for a game when it has skills (B and K always exist) */
  const hasLevel = (id, level) => level === 'B' || level === 'K' || !!skillsOf(GAMES[id], level);
  /* LVL-003/004: a skill is mastered at 85% first-try over its last 30 items, at least 20 items, in at least 2 sessions. Correct-after-hint is practice, not a miss. */
  function skillStat(pid, id, sk) {
    const its = S.db.items.filter(i => i.p === pid && i.g === id && i.s === id + ':' + sk), last = its.slice(-30);
    const ft = last.filter(i => i.ft).length, bad = last.filter(i => !i.ok).length, den = ft + bad;
    return { n: its.length, acc: den ? ft / den : 0, sessions: new Set(its.map(i => i.sess)).size };
  }
  function skillMastered(p, id, sk) {
    const ov = (p.overrides || {})[id + ':' + sk]; if (ov) return ov === 'mastered';
    const st = skillStat(p.id, id, sk); return st.n >= 20 && st.acc >= 0.85 && st.sessions >= 2;
  }
  /* progress made before skills were tracked (items logged as "<game>-<level>") still counts: the old whole-level rule */
  function legacyMastered(p, id, level) {
    const its = S.db.items.filter(i => i.p === p.id && i.g === id && i.l === level && i.s === id + '-' + level), ft = its.filter(i => i.ft).length, bad = its.filter(i => !i.ok).length;
    return its.length >= 20 && ft + bad > 0 && ft / (ft + bad) >= 0.85 && new Set(its.map(i => i.sess)).size >= 2;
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
    const last10 = cur ? S.db.items.filter(i => i.p === p.id && i.g === id && i.s === id + ':' + cur.id).slice(-10) : [];
    const easy = !!cur && last10.length >= 10 && (last10.filter(i => i.ft).length / last10.length) < 0.6;
    const idx = cur ? st.indexOf(cur) : 0, prev = idx > 0 ? st[idx - 1].id : null;
    const plan = [];
    for (let i = 0; i < total; i++) plan.push(cur ? cur.id : ss[(i + rnd(ss.length)) % ss.length].id);
    if (cur && total >= 4) {
      const pool = easy && prev ? [prev] : done;
      if (pool.length) plan[Math.min(2, total - 1)] = pool[rnd(pool.length)];
      if (easy && prev && total >= 6) plan[total - 2] = prev;
    }
    return { plan, easy, focus: cur ? cur.id : null };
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
  function start(id, level) {
    const game = GAMES[id], p = S.current(); if (!game || !p) return;
    stop();
    K = { id, game, level, idx: 0, total: (typeof game.total === 'function' ? game.total(level, p) : game.total) || 5, stars: 0, items: 0, hint: 0, hintReq: false, lock: false, item: null, recent: [], idleN: 0 };
    const sp = planSkills(p, id, game, level, K.total); K.skillPlan = sp.plan; K.easy = sp.easy; K.focus = sp.focus;
    if (game.round) game.round(K, p);
    app().nav('mini');
    next();
  }
  function stop() { if (K) { clearIdle(); clearTimeout(K.nextT); clearTimeout(K.nextT2); } AU.stop(); }
  function next() {
    if (!live()) return;
    if (K.idx >= K.total || K.end) return finish();
    if (app().limitReached() && K.idx > 0) return finish();
    const p = S.current();
    const want = K.skillPlan[K.idx] || null, ctx = { idx: K.idx, recent: K.recent, p, shuffle, pick, rnd, round: K, history: items(p.id, K.id), skill: want, easy: K.easy };
    let it = K.game.make(K.level, ctx);
    for (let t = 0; want && it.skill && it.skill !== want && t < 30; t++) it = K.game.make(K.level, ctx);   // ask again until the item is for the skill we want
    if (want && !it.skill) it.skill = want;
    K.item = it;
    K.recent.push(K.item.key); if (K.recent.length > 6) K.recent.shift();
    K.hint = 0; K.hintReq = false; K.lock = false; K.wrongs = 0; K.idleN = 0; K.done = false;
    draw();
    setTimeout(() => { if (!live()) return; if (needsDemo()) demo(); else prompt(); }, 350);
  }
  function finish() {
    if (K.game.outro && !K.outroDone) {   // e.g. Clock Detective closes the case before the celebration
      K.outroDone = true; clearIdle();
      return Promise.resolve(K.game.outro(api, K)).then(() => { if (live()) finish(); });
    }
    const p = S.current(), g = gp(p, K.id); g.rounds++; S.save();
    const unlocked = checkUnlock(p, K.id);
    const res = { game: K.id, level: K.level, stars: K.stars, unlocked };
    clearIdle(); K = null;
    app().finishMini(res);
  }

  /* ---------- drawing ---------- */
  function draw() {
    const it = K.item, game = K.game;
    const board = it.board ? it.board(it, K) : game.board ? game.board(it, K) : `<div class="cards">${it.cards.map(c => cardHTML(c)).join('')}</div>`;
    $app.innerHTML = `<section class="game kit k-${K.id} lvl-${K.level} ${it.cls || 'n' + (it.cards ? it.cards.length : 0)}">
      <header class="g-top">
        <button class="btn round" data-act="home" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI.home}</button>
        <div class="dots" aria-label="Progress">${Array.from({ length: K.total }, (_, i) => `<span class="dot ${i < K.idx ? 'done' : i === K.idx ? 'now' : ''}">${star(i < K.idx ? '#ffd93d' : '#ffffff')}</span>`).join('')}</div>
        <div class="count big-count">${star('#ffd93d')}<b id="sc">${K.stars}</b></div>
        <button class="btn round" data-act="k-help" aria-label="Help" style="--c:#ff9f43;--cd:#d97a1a">${UI.bulb}</button>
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
    setCap(it.caption); pulse('.k-target');
    return say(short && it.promptShort ? it.promptShort : it.prompt).then(ok => { if (ok && live()) armIdle(); });
  }
  function clearIdle() { if (K && K.idleT) { clearTimeout(K.idleT); K.idleT = null; } }
  function armIdle() {
    clearIdle(); if (!live() || K.done) return;
    K.idleT = setTimeout(() => {
      if (!live() || K.lock || K.done) return;
      K.idleN++;
      document.querySelectorAll('[data-act="k-card"]:not(.found):not(.used)').forEach(e => { e.classList.remove('idle-pulse'); void e.offsetWidth; e.classList.add('idle-pulse'); });
      if (K.idleN >= 3 && K.hint < 2) nextHint(false); else prompt(true);
    }, K.idleN ? 8000 : 6000);
  }
  function needsDemo() { const p = S.current(); return !!(p && !(p.kitDemo && p.kitDemo[K.id]) && K.idx === 0); }
  function demo() {
    const p = S.current(), it = K.item; p.kitDemo = p.kitDemo || {}; p.kitDemo[K.id] = true; S.save();
    const target = it.demoEl ? it.demoEl() : el(it.answer);
    pointAt(target, true);
    setMood('cheer'); setCap(it.howCaption || it.caption); pulse('.k-target');
    say((typeof K.game.how === 'function' ? K.game.how(K.level) : K.game.how || []).concat(it.prompt)).then(ok => { if (ok && live()) { setMood('happy'); armIdle(); } });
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
  function log(ok, extra) {
    const p = S.current(), it = K.item;
    S.logItem(p, Object.assign({ g: K.id, l: K.level, s: it.skill ? K.id + ':' + it.skill : K.id + '-' + K.level, q: it.key, ok, ft: ok && K.hint === 0 && !K.wrongs, h: K.hint, hr: K.hintReq }, extra || {}));
    K.items++;
  }
  function addStar(target) {
    const p = S.current(); K.stars++; p.stars++; S.save();
    const sc = document.getElementById('sc'); if (sc) sc.textContent = K.stars; bumpCount();
    if (target) app().burst(target); sfx('ok'); setMood('cheer');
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
  function right(e, fb, extra) {
    K.lock = true; K.done = true; log(true, extra);
    document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
    if (e) e.classList.add('found'); addStar(e);
    setCap(fb.caption || 'Yes!');
    let moved = false;
    const go = () => { if (moved || !live()) return; moved = true; K.idx++; K.nextT = setTimeout(next, 600); };
    say(fb.parts).then(ok => { if (ok) go(); });
    K.nextT2 = setTimeout(() => { if (live() && K.done) go(); }, fb.wait || 7000);
  }
  function wrong(e, fb, extra) {
    K.wrongs++; log(false, extra); sfx('soft');
    if (e) { e.classList.add('oops'); }
    K.lock = true; setTimeout(() => { if (K) K.lock = false; }, 450);
    setCap(fb.caption || "Let's try another one.");
    say(fb.parts).then(ok => { if (e) e.classList.remove('oops'); if (ok && live()) nextHint(false); });
  }
  function nextHint(requested) {
    if (!live() || K.done) return; const it = K.item;
    clearIdle();
    K.hint = Math.min(3, K.hint + 1); if (requested) K.hintReq = true;
    setMood('think'); sfx('hint');
    const target = it.hintEl ? it.hintEl() : el(it.answer);
    let p;
    if (K.hint === 1) { setCap(it.hint1Caption || it.caption); pulse('.k-target'); if (it.onHint) it.onHint(1, api); p = say(it.hint1 || it.prompt); }
    else if (K.hint === 2) {
      if (target) target.classList.add('glow');
      if (it.hint2Drop && it.cards) { const w = it.cards.filter(c => !c.ok).map(c => el(c.id)).filter(x => x && !x.classList.contains('gone')); if (w.length > 1) w[0].classList.add('gone'); }
      if (it.onHint) it.onHint(2, api);
      setCap(it.hint2Caption || 'Look at the one that wiggles!'); p = say(it.hint2Replace || [{ k: 'hint_one', t: 'Look at the one that wiggles.' }].concat(it.hint2 || []));
    } else {
      if (target) target.classList.add('glow', 'arrow');
      if (it.onHint) it.onHint(3, api);
      setCap(it.hint3Caption || 'This one! Can you tap it?');
      p = say([{ k: 'hint3', t: 'This one.' }].concat(it.hint3 || [], [{ k: 'hint3b', t: 'Can you tap it?' }]));
    }
    p.then(ok => { if (ok && live()) { setMood('happy'); armIdle(); } });
  }

  /* ---------- events ---------- */
  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t) return; const act = t.dataset.act;
    if (!act.startsWith('k-')) return;
    switch (act) {
      case 'k-level': $ov.innerHTML = ''; $ov.onclick = null; start(t.dataset.g, t.dataset.l); break;
      case 'k-card': e.stopPropagation(); tap(t.dataset.id); break;
      case 'k-hear': {
        e.stopPropagation(); if (!live() || K.lock) return;
        const c = K.item.cards && K.item.cards.find(x => String(x.id) === t.dataset.id);
        const h = (c && c.hear) || (K.game.hear && K.game.hear(t.dataset.id, K.item));
        if (h) { clearIdle(); sfx('pop'); say(h).then(ok => { if (ok && live()) armIdle(); }); }
        break;
      }
      case 'k-replay': if (live()) { clearIdle(); K.hint === 0 ? prompt() : prompt(); } break;
      case 'k-help': if (live() && !K.lock && !K.done) nextHint(true); break;
      default: if (K && K.item && K.item.act) K.item.act(act, t, api, e); else if (K && K.game.act) K.game.act(act, t, api, e);
    }
  }
  $app.addEventListener('click', onClick); $ov.addEventListener('click', onClick);
  $app.addEventListener('keydown', e => {
    const t = e.target.closest('[data-act="k-card"]'); if (!t || e.target.closest('.hear')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(t.dataset.id); }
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
        const det = ss ? `<details><summary>skills</summary>${ss.map(sk => { const x = skillStat(p.id, id, sk.id); return `<div class="note">${skillMastered(p, id, sk.id) ? '✓' : '•'} ${esc(sk.label)}: ${x.n} items${x.n ? ' (' + pct(x.acc) + ')' : ''}</div>`; }).join('')}</details>` : '';
        return `<td>${st.n}${st.n ? ' (' + pct(st.acc) + ')' : ''}${levelMastered(p, id, l) ? ' ✓' : ''}${i > top ? ' <span class="note">(locked)</span>' : ''}${det}</td>`;
      }).join('');
      const opt = (v, t, sel) => `<option value="${v}" ${sel ? 'selected' : ''}>${t}</option>`;
      const sel = `<select data-kgame="${id}">${opt('auto', 'Automatic (by mastery)', !g.hold)}${LV.filter(l => hasLevel(id, l)).map((l, i) => opt(l, i === 0 ? 'Beginner only' : 'Up to ' + LVN[l], g.hold && top === LV.indexOf(l))).join('')}</select>`;
      const rs = `<select data-kreset-lv="${id}" aria-label="Start ${esc(name)} again at">${LV.filter(l => hasLevel(id, l)).map(l => opt(l, LVN[l], l === 'B')).join('')}</select> <button class="mini danger" data-act="kreset" data-g="${id}">Reset level</button>`;
      return `<tr><td>${esc(name)}</td>${cells}<td>${g.rounds}</td><td>${sel}</td><td class="kreset">${rs}</td></tr>`;
    }).join('');
    return `<div class="card-a"><h3>Other games</h3><div class="table-wrap"><table><thead><tr><th>Game</th>${LV.map(l => `<th>${LVN[l]} (first-try)</th>`).join('')}<th>Rounds</th><th>Level</th><th>Start over</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="row kreset-all">Reset all games to <select data-kreset-lv="all" aria-label="Start every game again at">${LV.map(l => `<option value="${l}" ${l === 'B' ? 'selected' : ''}>${LVN[l]}</option>`).join('')}</select> <button class="mini danger" data-act="kreset-all">Reset all games</button></div>
      <p class="note">Reset clears a game's mastery and answer history and starts it again at the level you pick, back on Automatic. Stickers and stars stay. Games without that level start at their highest level.</p>
      <p class="note">A skill counts as mastered at 85% first-try over its last 30 items, with at least 20 items in at least 2 sessions. When every skill in a level is mastered the next level opens by itself and she is cheered on. Levels never move down on their own; use the setting here to move her. Earlier play carries over.</p></div>`;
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
    get K() { return K; }, el, say, sfx, setCap, setMood, pulse, right, wrong, nextHint, log, addStar, armIdle, clearIdle, prompt, pointAt, draw,
    burst: x => app().burst(x), shuffle, pick, rnd, esc, UI, live, cardHTML, numParts, moneyParts,
    cards: it => `<div class="cards">${it.cards.map(c => cardHTML(c)).join('')}</div>`,
    defaultTap: id => { const it = K.item, c = it.cards.find(x => String(x.id) === String(id)), e = el(id); if (!c || !e || e.classList.contains('gone')) return; if (c.ok) right(e, it.right(c)); else wrong(e, it.wrong(c), { pic: String(id) }); },
  };
  LG.kit = {
    register(g) { GAMES[g.id] = g; },
    has: id => !!GAMES[id], open, start, stop, render() { if (K && K.item) draw(); },
    numParts, moneyParts, resetGame, stats, mastered, kUnlocked, gp, items, api, games: GAMES, parentCard, LV, LVN, LVC, levelChoices, unlockedLevels, recLevel, levelMastered, skillMastered, skillStat, skillsOf, checkUnlock, planSkills, hasLevel,
    get state() { return K; },
  };
})(window.LG = window.LG || {});

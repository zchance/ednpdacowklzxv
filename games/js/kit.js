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

  /* ---------- per-game progress (PROG-001 records, LVL-003 mastery) ---------- */
  function gp(p, id) { p.games = p.games || {}; return (p.games[id] = p.games[id] || { K: false, rounds: 0 }); }
  function items(pid, id, level) { return S.db.items.filter(i => i.p === pid && i.g === id && (!level || i.l === level)); }
  function stats(pid, id, level) {
    const its = items(pid, id, level), ftOk = its.filter(i => i.ft).length, bad = its.filter(i => !i.ok).length, denom = ftOk + bad;
    return { n: its.length, acc: denom ? ftOk / denom : 0, sessions: new Set(its.map(i => i.sess)).size, hints: its.filter(i => i.h > 0 || i.hr).length };
  }
  function mastered(p, id, level) { const st = stats(p.id, id, level); return st.n >= 20 && st.acc >= 0.85 && st.sessions >= 2; }
  function kUnlocked(p, id) { return !!(gp(p, id).K || p.startLevel === 'K'); }
  function checkUnlock(p, id) {
    const g = gp(p, id);
    if (!g.K && mastered(p, id, 'B')) { g.K = true; S.db.history.push({ p: p.id, d: S.today(), game: id, level: 'K', by: 'mastery' }); S.save(); return 'K'; }
    return null;
  }

  /* ---------- open / start ---------- */
  function open(id) {
    const p = S.current(); if (!p || !GAMES[id]) return;
    if (kUnlocked(p, id)) chooser(id); else start(id, 'B');
  }
  function chooser(id) {
    $ov.innerHTML = `<div class="modal"><div class="panel choose"><div class="choices">
      <button class="big-choice" data-act="k-level" data-g="${id}" data-l="B" style="--a:#6aa9ff" aria-label="Beginner"><span>${star('#ffd93d')}</span><b>Beginner</b></button>
      <button class="big-choice rec" data-act="k-level" data-g="${id}" data-l="K" style="--a:#ff8fc7" aria-label="Kindergarten"><span>${star('#ffd93d')}${star('#ffd93d')}</span><b>Kindergarten</b></button></div>
      <button class="btn round close" data-act="close-modal" aria-label="Close">${UI.x}</button></div></div>`;
  }
  function start(id, level) {
    const game = GAMES[id], p = S.current(); if (!game || !p) return;
    stop();
    K = { id, game, level, idx: 0, total: (typeof game.total === 'function' ? game.total(level, p) : game.total) || 5, stars: 0, items: 0, hint: 0, hintReq: false, lock: false, item: null, recent: [], idleN: 0 };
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
    K.item = K.game.make(K.level, { idx: K.idx, recent: K.recent, p, shuffle, pick, rnd, round: K, history: items(p.id, K.id) });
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
    S.logItem(p, Object.assign({ g: K.id, l: K.level, s: K.id + '-' + K.level, q: it.key, ok, ft: ok && K.hint === 0 && !K.wrongs, h: K.hint, hr: K.hintReq }, extra || {}));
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

  /* Grown-up area card: one row per finished game (ADM-001). */
  function parentCard(p) {
    const ids = Object.keys(GAMES).filter(id => (LG.data.GAMES.find(g => g.id === id) || {}).play);
    if (!ids.length) return '';
    const pct = x => Math.round(x * 100) + '%';
    const rows = ids.map(id => {
      const name = (LG.data.GAMES.find(g => g.id === id) || {}).name || id, b = stats(p.id, id, 'B'), k = stats(p.id, id, 'K'), g = gp(p, id);
      return `<tr><td>${esc(name)}</td><td>${b.n}${b.n ? ' (' + pct(b.acc) + ')' : ''}${mastered(p, id, 'B') ? ' ✓' : ''}</td><td>${k.n}${k.n ? ' (' + pct(k.acc) + ')' : ''}</td><td>${g.rounds}</td>
        <td><select data-kgame="${id}"><option value="B" ${!kUnlocked(p, id) ? 'selected' : ''}>Beginner only</option><option value="K" ${kUnlocked(p, id) ? 'selected' : ''}>Beginner + Kindergarten</option></select></td></tr>`;
    }).join('');
    return `<div class="card-a"><h3>Other games</h3><div class="table-wrap"><table><thead><tr><th>Game</th><th>Beginner items (first-try)</th><th>Kindergarten items</th><th>Rounds</th><th>Level</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="note">Kindergarten opens by itself after 85% first-try over at least 20 Beginner answers in at least 2 sessions.</p></div>`;
  }
  $app.addEventListener('change', e => {
    const t = e.target; if (!t.dataset || !t.dataset.kgame) return;
    const pid = (document.querySelector('.chip.on[data-act=ppick]') || {}).dataset; const p = S.profile(pid ? pid.id : S.db.current); if (!p) return;
    gp(p, t.dataset.kgame).K = t.value === 'K'; S.db.history.push({ p: p.id, d: S.today(), game: t.dataset.kgame, level: t.value, by: 'adult override' }); S.save();
  });

  const api = {
    get K() { return K; }, el, say, sfx, setCap, setMood, pulse, right, wrong, nextHint, log, addStar, armIdle, clearIdle, prompt, pointAt, draw,
    burst: x => app().burst(x), shuffle, pick, rnd, esc, UI, live, cardHTML,
    cards: it => `<div class="cards">${it.cards.map(c => cardHTML(c)).join('')}</div>`,
    defaultTap: id => { const it = K.item, c = it.cards.find(x => String(x.id) === String(id)), e = el(id); if (!c || !e || e.classList.contains('gone')) return; if (c.ok) right(e, it.right(c)); else wrong(e, it.wrong(c), { pic: String(id) }); },
  };
  LG.kit = {
    register(g) { GAMES[g.id] = g; },
    has: id => !!GAMES[id], open, start, stop, render() { if (K && K.item) draw(); },
    stats, mastered, kUnlocked, gp, items, api, games: GAMES, parentCard,
    get state() { return K; },
  };
})(window.LG = window.LG || {});

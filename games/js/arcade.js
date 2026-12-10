/* Ollie's Arcade: the shared engine for the arcade drill games (LG.arcade, D44). Math Blast (js/games/mb.js) is the first game on it.

   HOW TO ADD AN ARCADE GAME (a checklist; the game lives entirely in its own files)
   1. Write games/js/games/<id>.js that calls LG.arcade.register({...}) (the API below), and games/css/<id>.css for its scene.
      Keep every class and id of your own prefixed with "<id>-", and every data-act of your own "<id>-..." (they reach your onAct).
   2. The coordinator adds two lines to games/index.html (the <script> after js/arcade.js, the <link> after css/arcade.css) and the two
      files to SHELL in games/sw.js. Nothing else that is shared is touched: not app.js, store.js, tickets.js, report.js, data.js or the
      hub. The engine lists the game in Ollie's Arcade (in the order the scripts register), saves it (p.arcade[<id>]), times and scores
      it, gives tickets (its own per-game daily limit, key 'ab:<id>'), draws the HUD, the selector, the end screen, the ghost of the best
      round, and its card in the grown-up area and line in the printed report.
   3. New spoken lines: keys 'new_<id>_<name>', listed in tools/new-clips/<id>.json ({ key: words }); until a line is recorded the
      device voice says it. Instruction lines (the game's name, the mode name) are spoken by the engine with { instr: true }.
   4. Test it in tools/t-<id>.js with the harness (it loads index.html's scripts); tools/t-arcade.js shows a whole game written as one file.
   5. Never read a question aloud if reading it is the drill; keep a round to one screen with no scrolling; the mascot is Ollie only.

   THE API
   LG.arcade.register(game) where game is:
     id        string   short id, letters only ('mb'); also the class put on the game's screen and the prefix of its acts
     name      string   'Math Blast'
     icon      string   an SVG string (art.mk(...)) for its tile, the selector and the grown-up card
     color     [a, b]   two colours for its tile ('#ff4fa3', '#7b3fe4')
     modes     [{ id, label, sym?, color?: [c, dark] }]   the big mode buttons on the selector (at least one)
     modeField string?  the cfg field that holds the mode id (default 'mode'; Math Blast keeps its old 'op')
     clean     (cfg) -> cfg      normalise a saved or new choice (must keep cfg.easy as a boolean)
     bestKey   (cfg) -> string   the best-score key of a choice (default: mode, plus ':easy')
     label     (cfg) -> string   a short text of the choice for the end screen and the grown-up card (default: the mode label)
     rangeHTML (cfg) -> html     optional: what goes under the mode buttons (range chips ...), with data-act="<id>-..." buttons
     onAct     (act, el, api)    optional: its own taps; api = { cfg, rec, p, round, answer(value) (custom input), save(), redraw(),
                                 play(name, vol), overlay(html), stop() }
     menuButtons () -> html      optional: extra round buttons in the selector header (Math Blast: the fact board)
     begin     (R, ctx)          optional: set up a round (Math Blast puts the fact list in R.list)
     makeItem  (ctx) -> item     the next question. item = { key: string, prompt: html, answer: number|string, choices?: [4], input?:
                                 'keypad' | 'choices' | 'custom', ...anything of its own }. Use ctx.pick(list) for the adaptive pick.
     twin      (item) -> key     optional: a key never to show straight after this item (7 x 8 after 8 x 7)
     choices   (item, r) -> [4]  optional: the four choices of Easy mode (default: the answer and three near numbers)
     check     (item, val) -> bool   optional: is val right (default: the same number, or the same text)
     input     'keypad' | 'choices' | 'custom'   default input (keypad: the number pad, typed; Easy switches it to choices)
     easy      boolean  offer the Easy switch (default true for keypad games)
     rightLabel string  the end screen's "right" box ('Facts right'; default 'Right')
     menuIcon  html     what the end screen's "choose another" button shows (default: the icon)
     ansSel    string   where typed digits fly to (default '#ab-ans', the engine's own answer box)
     cls       (cfg) -> string   optional: extra classes for the game's screen
     lines     { title: {k, t}, mode: (cfg) -> {k, t} }   the game's name and the mode line said before "Ready, set, go!"
     rec       (cfg) -> object   optional: extra fields kept with each round in the grown-up log
     parent    (p, rec) -> html  optional: its own grown-up card (default: a card with the rounds and best scores)
     text      (p, rec) -> [lines]   optional: its lines in the printed report
     T         object   optional: timing and scoring overrides of LG.arcade.T
     scene     { render(ctx, o) -> html (the stage; o.cd during the countdown), overlay?(ctx) -> html (over the whole screen),
                 onStart?(ctx), onItem?(ctx, { move, wasWave }), onTyped?(ctx, { digit }), onRight?(ctx, res) -> { hold?: ms (wait to
                 roll the score up), noFloat?: true }, onWrong?(ctx, res), onWave?(ctx, n), onMult?(ctx, m), tick?(ctx, now),
                 onResume?(ctx), endIcons?(R) -> html, away?: ms (the stage gets class "away" this long before the end screen),
                 back?(ctx) -> html (behind everything: a sky), stageCls?: string (extra classes of #ab-stage), float?: true (the scene
                 draws its own <div class="ab-float" id="ab-float"> for the "+points"); onRight may return floatY (px) for it }
                 With no scene the engine draws the prompt big with its answer box (#ab-ans).
   ctx (one per round) = { R, item, cfg, p, rec, r (the round's random), game, pick(list), stats(key), weight(key), answer(value)
     (custom input: send an answer), reduced(), $(sel), bump(sel, cls), later(fn, ms), play(name, vol), fx (the effects record), T }
   res (an answer) = { ok, t (ms), f (the item), val, pts, mult, comboUp, levelUp, lit }
   The engine owns: the 60 s clock (paused while the app is hidden), speed points, streak multipliers (x2 at 5, x3 at 10, x4 at 15),
   waves (every 10 right: +5 s), the HUD, the countdown, sounds (audio/arcade/) and music, the adaptive weighting by item key (missed and
   slow items come up more; a missed item comes back three items later), the end screen (score, best per bestKey, right, average time,
   best streak, fireworks, stars, a sticker for a new best, tickets), the ghost of the best round, saving and reduce motion. Lines that
   give an instruction are marked { instr: true } so "Child reads the questions" keeps them quiet.

   Worked example: js/games/mb.js (Math Blast). A minimal game is in tools/arcade-example.js (loaded only by tools/t-arcade.js).
   Saved per player: p.arcade[id] = { last (the cfg), music, best: { key: score }, rounds: [newest 60], facts: { itemKey: stats },
   ghost: { bestKey: { d, s, tl: [[ms, score], ...] } } }. Math Blast's older p.mb is moved there (js/store.js). */
(function (LG) {
  const { art, store: S, audio: AU } = LG;
  const $app = document.getElementById('app'), $ov = document.getElementById('overlay');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const $ = s => document.querySelector(s);
  const app = () => LG.app;
  const A = {}, GAMES = [], BY = {};
  const T = { round: 60000, levelEvery: 10, levelAdd: 5000, fast: 3000, slow: 5000, bonusMs: 5000, reveal: 1100, rightPause: 260, base: 100, levelBase: 20, bonus: 100, again: 3 };
  const GHOST = { points: 200, keys: 40 };   // the stored best-round timelines: at most 200 samples each, 40 choices per game
  /* the engine's own lines (tools/new-clips/arcade.json); "Ready, set, go!" and the high-score cheer are Math Blast's recorded-to-be lines */
  const NEW = { new_ab_title: "Ollie's Arcade!" }, AHEAD = 'Ahead of your best!';
  const READY = { k: 'new_mb_ready', t: 'Ready, set, go!' }, BEST = { k: 'new_mb_best', t: 'A new high score!' };

  /* ---------------- games ---------------- */
  function register(g) {
    if (!g || !/^[a-z][a-z0-9]*$/.test(g.id || '') || typeof g.makeItem !== 'function' || !Array.isArray(g.modes) || !g.modes.length) throw new Error('arcade: a game needs id, modes and makeItem');
    if (BY[g.id]) { GAMES.splice(GAMES.indexOf(BY[g.id]), 1); }
    g.modeField = g.modeField || 'mode'; g.input = g.input || 'keypad'; if (g.easy === undefined) g.easy = g.input === 'keypad';
    g.T = Object.assign({}, T, g.T || {}); g.scene = g.scene || {};
    GAMES.push(g); BY[g.id] = g; return g;
  }
  const game = id => BY[id];
  const modeOf = (g, c) => c[g.modeField];
  const clean = (g, c) => { c = Object.assign({}, g.defaults || {}, c || {}); if (g.clean) c = g.clean(c); if (!g.modes.some(m => m.id === c[g.modeField])) c[g.modeField] = g.modes[0].id; c.easy = !!c.easy && g.easy !== false; return c; };
  const bestKey = (g, c) => (g.bestKey ? g.bestKey(c) : modeOf(g, c) + (c.easy ? ':easy' : ''));
  const labelOf = (g, c) => (g.label ? g.label(c) : (g.modes.find(m => m.id === modeOf(g, c)) || {}).label || '');
  /* the saved record of a game for a player (Math Blast's old p.mb is moved into p.arcade.mb by js/store.js, and here as well) */
  function rec(p, id) {
    const g = BY[id]; p.arcade = p.arcade && typeof p.arcade === 'object' ? p.arcade : {};
    if (id === 'mb' && p.mb && typeof p.mb === 'object' && !p.arcade.mb) { p.arcade.mb = p.mb; delete p.mb; }
    const m = p.arcade[id] = p.arcade[id] && typeof p.arcade[id] === 'object' ? p.arcade[id] : {};
    m.last = g ? clean(g, m.last) : m.last || {}; m.best = m.best && typeof m.best === 'object' ? m.best : {}; m.rounds = Array.isArray(m.rounds) ? m.rounds : [];
    m.facts = m.facts && typeof m.facts === 'object' ? m.facts : {}; m.ghost = m.ghost && typeof m.ghost === 'object' ? m.ghost : {};
    if (m.music === undefined) m.music = true;
    return m;
  }

  /* ---------------- scoring and the adaptive pick ---------------- */
  const multFor = streak => (streak >= 15 ? 4 : streak >= 10 ? 3 : streak >= 5 ? 2 : 1);
  const speedBonus = (ms, t = T) => Math.round(t.bonus * Math.max(0, 1 - ms / t.bonusMs));
  const points = (ms, level, t = T) => t.base + t.levelBase * ((level || 1) - 1) + speedBonus(ms, t);
  const starsFor = (score, right) => (right ? Math.min(10, 1 + Math.floor(score / 1500)) : 0);
  /* adaptive weight: m grows with misses, s with slow answers; fast right answers bring both down again */
  const weight = st => (st ? Math.min(9, 1 + 3 * (st.m || 0) + 1.5 * (st.s || 0)) : 1);
  const keyOf = f => (f ? (f.key !== undefined ? f.key : f.k) : null);
  const ansOf = f => (f ? (f.answer !== undefined ? f.answer : f.ans) : null);
  /* a weighted pick from a list of items, never the last item again nor its twin; w(item) multiplies an item's weight */
  function pick(list, facts, last, r = Math.random, twin, w) {
    let c = list;
    if (last) {
      const lk = keyOf(last), tw = twin ? twin(last) : null;
      c = list.filter(f => keyOf(f) !== lk && keyOf(f) !== tw);
      if (!c.length) c = list.filter(f => keyOf(f) !== lk);
      if (!c.length) c = list;
    }
    let tot = 0; const ws = c.map(f => { const x = weight(facts && facts[keyOf(f)]) * (w ? w(f) : 1); tot += x; return x; });
    let x = r() * tot;
    for (let i = 0; i < c.length; i++) { x -= ws[i]; if (x < 0) return c[i]; }
    return c[c.length - 1];
  }
  /* Easy: the answer and three near numbers, never below 0, all different */
  function nearChoices(a, r = Math.random) {
    if (typeof a !== 'number') return [a];
    const set = new Set([a]);
    for (const n of shuffle([a + 1, a - 1, a + 2, a - 2, a + 10, a - 10, a + 3], r)) { if (set.size >= 4) break; if (n >= 0 && !set.has(n)) set.add(n); }
    for (let d = 1; set.size < 4; d++) { if (!set.has(a + d)) set.add(a + d); }
    return shuffle(Array.from(set), r);
  }

  /* ---------------- one round (no screen: the tests drive this directly) ---------------- */
  function mkCtx(R) {
    const g = BY[R.game];
    return {
      R, game: g, get item() { return R.f; }, get cfg() { return R.cfg; }, get p() { return R.p; }, get rec() { return R.rec; }, get r() { return R.r; }, T: g.T,
      pick: (list, w) => pick(list, R.facts, R.f, R.r, g.twin, w), stats: k => R.facts[k], weight: k => weight(R.facts[k]),
      answer: v => submit(R, v), reduced, $, bump, later, play, get fx() { return V.fx; }, set fx(v) { V.fx = v; },
    };
  }
  function newRound(id, cfg, p, now, r) {
    const g = BY[id], m = rec(p, id), c = clean(g, cfg);
    const R = { game: id, cfg: c, key: bestKey(g, c), p, rec: m, facts: m.facts, r: r || Math.random, t0: now, end: now + g.T.round, score: 0, streak: 0, bestStreak: 0, right: 0, total: 0, level: 1,
      times: [], f: null, shown: now, typed: '', queue: [], choices: null, over: false, busy: false, paused: 0, pz: 0, tl: [], ahead: false, aheadSaid: false };
    R.ctx = mkCtx(R);
    if (g.begin) g.begin(R, R.ctx);
    return R;
  }
  const inputOf = R => { const g = BY[R.game], f = R.f, i = (f && f.input) || g.input; return i === 'keypad' && R.cfg.easy ? 'choices' : i; };
  function nextItem(R, now) {
    const g = BY[R.game], last = R.f, tw = last && g.twin ? g.twin(last) : null;
    const qi = R.queue.findIndex(q => q.due <= R.total && (!last || (keyOf(q.f) !== keyOf(last) && keyOf(q.f) !== tw)));
    const f = qi >= 0 ? R.queue.splice(qi, 1)[0].f : g.makeItem(R.ctx);
    R.f = f; R.shown = now; R.typed = '';
    const inp = inputOf(R);
    R.choices = inp === 'choices' ? (f.choices && !R.cfg.easy ? f.choices.slice() : g.choices ? g.choices(f, R.r) : nearChoices(ansOf(f), R.r)) : null;
    return f;
  }
  function isRight(R, f, val) {
    const g = BY[R.game]; if (g.check) return !!g.check(f, val);
    const a = ansOf(f); return typeof a === 'number' ? val !== '' && val !== null && Number(val) === a : String(val) === String(a);
  }
  function answer(R, val, now) {
    if (R.over || !R.f) return null;
    const g = BY[R.game], t0 = g.T, f = R.f, k = keyOf(f), t = Math.max(0, now - R.shown), ok = isRight(R, f, val);
    R.total++; R.times.push(t); R.typed = '';
    const st = R.facts[k] = R.facts[k] || { n: 0, ok: 0, x: 0, sl: 0, tt: 0, m: 0, s: 0 };
    st.n++;
    const out = { ok, t, f, val: typeof ansOf(f) === 'number' ? Number(val) : val, pts: 0, mult: 1, comboUp: false, levelUp: false, lit: false };
    if (ok) {
      R.right++; R.streak++; R.bestStreak = Math.max(R.bestStreak, R.streak);
      out.mult = multFor(R.streak); out.comboUp = out.mult > multFor(R.streak - 1);
      out.pts = points(t, R.level, t0) * out.mult; R.score += out.pts;
      if (R.right % t0.levelEvery === 0) { R.level++; R.end += t0.levelAdd; out.levelUp = true; }
      st.ok++; st.tt += t;
      if (t < t0.fast) {
        st.m = Math.max(0, st.m - 0.5); st.s = Math.max(0, st.s - 0.5);
        if (!st.lit) { const d = S.today(); st.fd = st.fd || []; if (!st.fd.includes(d)) st.fd.push(d); if (st.fd.length >= 2) { st.lit = d; delete st.fd; out.lit = true; } }
      } else if (t >= t0.slow) { st.sl++; st.s = Math.min(4, st.s + 1); }
      else st.s = Math.max(0, st.s - 0.25);
    } else {
      R.streak = 0; st.x++; st.m = Math.min(4, st.m + 1);
      R.queue.push({ f, due: R.total + t0.again });   // a missed item comes back a few items later
    }
    R.tl.push([Math.max(0, Math.round(now - R.t0 - R.pz)), R.score]);   // the score timeline, for the ghost
    return out;
  }
  /* a key on the number pad: digits fill the answer, which goes in by itself at the right answer's number of digits */
  function press(R, k, now) {
    if (R.over || !R.f || R.busy) return null;
    k = String(k);
    if (/^\d$/.test(k)) {
      const len = String(ansOf(R.f)).length; if (R.typed.length >= len) return null;
      R.typed += k;
      return R.typed.length === len ? answer(R, R.typed, now) : { typed: R.typed };
    }
    if (k === 'del') { R.typed = R.typed.slice(0, -1); return { typed: R.typed }; }
    if (k === 'go') return R.typed ? answer(R, R.typed, now) : null;
    return null;
  }
  const timeLeft = (R, now) => Math.max(0, R.end - (R.paused || now));
  /* the ghost: her best round's score at a moment (ms into the round) */
  function ghostAt(tl, ms) { let s = 0; for (const [t, v] of tl || []) { if (t > ms) break; s = v; } return s; }
  function squeeze(tl) { let x = tl.map(([t, v]) => [Math.round(t), Math.round(v)]); while (x.length > GHOST.points) x = x.filter((_, i) => i % 2 === 1 || i === x.length - 1); return x; }
  function finish(R, p) {
    R.over = true;
    const g = BY[R.game], m = rec(p, R.game), prev = m.best[R.key] || 0, newBest = R.score > prev && R.score > 0;
    if (newBest) {
      m.best[R.key] = R.score;
      m.ghost[R.key] = { d: S.today(), s: R.score, tl: squeeze(R.tl) };
      const ks = Object.keys(m.ghost); if (ks.length > GHOST.keys) ks.sort((a, b) => (m.ghost[a].d < m.ghost[b].d ? -1 : 1)).slice(0, ks.length - GHOST.keys).forEach(k => { if (k !== R.key) delete m.ghost[k]; });
    }
    const avg = R.times.length ? Math.round(R.times.reduce((a, b) => a + b, 0) / R.times.length) : 0;
    const r = Object.assign({ d: S.today() }, g.rec ? g.rec(R.cfg) : { mode: modeOf(g, R.cfg), k: R.key }, { sc: R.score, ok: R.right, n: R.total, avg, st: R.bestStreak, lv: R.level });
    m.rounds.push(r); if (m.rounds.length > 60) m.rounds.splice(0, m.rounds.length - 60);
    const stars = starsFor(R.score, R.right); p.stars += stars;
    const sticker = newBest ? S.awardSticker(p) : null;
    const tix = LG.tix ? LG.tix.fromArcade(p, R.game, stars, R.total) : null;   // arcade tickets: 1 to 10 stars become 1 to 5 (js/tickets.js), key 'ab:<id>'
    S.save();
    return { rec: r, prev, best: Math.max(prev, R.score), newBest, stars, sticker, avg, tix };
  }

  /* ---------------- sounds ---------------- */
  const SND = ['music', 'go', 'right', 'wrong', 'combo', 'levelup', 'tick', 'coin', 'win', 'highscore'];
  const snd = { bad: {}, music: null, made: 0 };
  A._mk = url => new Audio(url);   // the tests swap this for a stand-in
  const url = n => 'audio/arcade/' + n + '.mp3';
  const sfxOn = () => { const p = S.current(); return !p || !p.settings || p.settings.sfx !== false; };
  function mkAudio(n) {
    if (snd.bad[n]) return null;
    let a; try { a = A._mk(url(n)); snd.made++; } catch (e) { snd.bad[n] = true; return null; }
    if (!a) { snd.bad[n] = true; return null; }
    const bad = () => { snd.bad[n] = true; if (n === 'music' && snd.music === a) snd.music = null; };
    try { if (a.addEventListener) a.addEventListener('error', bad); else a.onerror = bad; } catch (e) {}
    return a;
  }
  function play(n, vol) {
    if (!sfxOn()) return null;
    const a = mkAudio(n); if (!a) return null;
    try { if (vol != null) a.volume = vol; const pr = a.play && a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
    return a;
  }
  const musicOn = () => { const p = S.current(); return !!(p && V.id && rec(p, V.id).music); };
  function startMusic() {
    if (snd.music || !musicOn()) return;
    const a = mkAudio('music'); if (!a) return;
    snd.music = a;
    try { a.loop = true; a.volume = 0.28; const pr = a.play && a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
  }
  function stopMusic() { const a = snd.music; snd.music = null; if (a) { try { a.pause(); a.currentTime = 0; } catch (e) {} } }

  /* ---------------- the screens ---------------- */
  const V = { id: null, view: 'menu', R: null, res: null, loop: null, lastSec: null, timers: [], fx: { inv: '', parts: 0, coins: 0, shake: false, laser: 0 }, wave: 1, shown: 0, rollId: 0, flies: new Set(), cd: 0 };
  const later = (f, ms) => { const id = setTimeout(f, ms); V.timers.push(id); return id; };
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));
  const UIX = () => (LG.kit && LG.kit.api && LG.kit.api.UI) || {};
  const PLAY_SVG = `<svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg>`;
  const NOTE = on => `<svg viewBox="0 0 48 48" class="ui"><path d="M18 34V10l22-5v24" fill="none" stroke-width="4.5"/><ellipse cx="13" cy="35" rx="7" ry="5.5" fill="#fff" stroke-width="0"/><ellipse cx="35" cy="30" rx="7" ry="5.5" fill="#fff" stroke-width="0"/>${on ? '' : '<path d="M6 6l36 36" fill="none" stroke="#ff5a5f" stroke-width="5"/>'}</svg>`;
  const FLAME = `<svg viewBox="0 0 40 52" class="ab-flame-svg" aria-hidden="true"><path d="M20 2c4 10 16 16 16 30a16 16 0 01-32 0c0-8 4-12 7-16 1 5 3 7 5 7C16 16 17 9 20 2z" fill="#ff7a1a"/><path d="M20 22c3 6 9 8 9 15a9 9 0 01-18 0c0-5 3-7 5-9 1 3 2 4 3 4-1-4 0-7 1-10z" fill="#ffd93d"/></svg>`;
  const homeBtn = () => `<button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UIX().home || ''}</button>`;
  const arcBtn = () => `<button class="btn round ab-toarc" data-act="ab-arcade" aria-label="Ollie's Arcade" style="--c:#ff4fa3;--cd:#c42f7c">${art.icon('arcade')}</button>`;
  const musicBtn = () => `<button class="btn round ab-music ${musicOn() ? 'on' : 'off'}" data-act="ab-music" aria-label="Music ${musicOn() ? 'on' : 'off'}" aria-pressed="${musicOn()}" style="--c:#b46cff;--cd:#8a46d6">${NOTE(musicOn())}</button>`;
  const live = R => app() && app().screen === 'ab' && V.R === R;
  const G = () => BY[V.id];
  const cur = () => S.current();

  /* --- Ollie's Arcade: every registered game as a big tile, with its best score and the ticket plays left today --- */
  function openHub() { const p = cur(); if (!p) return; stopRound(); V.id = null; app().nav('arcade'); AU.say(AU.instr({ k: 'new_ab_title', t: NEW.new_ab_title })); }
  function hubHTML(p) {
    return GAMES.map(g => {
      const m = rec(p, g.id), best = Math.max(0, ...Object.values(m.best)), left = LG.tix && LG.tix.playsLeft ? LG.tix.playsLeft(p, 'ab:' + g.id) : null;
      const tix = left == null ? '' : `<span class="ab-left ${left ? '' : 'none'}">${art.icon('ticket')}${left ? `${left} more ticket play${left === 1 ? '' : 's'} today` : 'Ticket plays done today'}</span>`;
      return `<button class="ab-tile" data-act="ab-open" data-id="${g.id}" style="--a:${g.color[0]};--b:${g.color[1]}" aria-label="${esc(g.name)}"><span class="ab-tart">${g.icon}</span><b>${esc(g.name)}</b>
        <span class="ab-tbest">Best <em>${best.toLocaleString()}</em></span>${tix}</button>`;
    }).join('');
  }
  function renderHub() {
    const p = cur(); if (!p) return app().nav('profiles', false);
    const tix = LG.tix && LG.tix.on(p);
    $app.innerHTML = `<section class="ab ab-arc"><header class="ab-top">${homeBtn()}<h1 class="ab-title"><span class="ab-ticon">${art.icon('arcade')}</span>Ollie's Arcade</h1>
      ${tix ? `<button class="count tix-count" data-act="tix-shop" aria-label="Prize Corner: ${LG.tix.of(p).n} tickets">${art.icon('ticket')}<b>${LG.tix.of(p).n}</b></button>` : ''}</header>
      <div class="ab-tiles n${Math.min(GAMES.length, 9)}${GAMES.length > 4 ? ' many' : ''}">${hubHTML(p)}</div></section>`;
  }

  /* --- one game: its selector, a round, the end --- */
  function open(id) { const p = cur(); if (!p || !BY[id]) return; stopRound(); V.id = id; V.view = 'menu'; V.res = null; app().nav('ab'); }
  function render() {
    const p = cur(); if (!p) return app().nav('profiles', false);
    if (!G()) return app().nav('arcade', false);
    if (V.view === 'play' || V.view === 'count') return drawPlay();
    if (V.view === 'end') return drawEnd();
    drawMenu();
  }
  function drawMenu() {
    const g = G(), p = cur(), m = rec(p, g.id), c = m.last, mode = modeOf(g, c);
    $app.innerHTML = `<section class="ab ab-menu g-${g.id} ${g.cls ? g.cls(c) : ''}">
      <header class="ab-top">${homeBtn()}${arcBtn()}<h1 class="ab-title"><span class="ab-ticon">${g.icon}</span>${esc(g.name)}</h1>${g.menuButtons ? g.menuButtons(c) : ''}${musicBtn()}</header>
      <div class="ab-modes ${g.modes.length > 4 ? 'many' : ''}" role="group" aria-label="What to practise">${g.modes.map(x => `<button class="ab-mode m-${x.id} ${mode === x.id ? 'on' : ''}" data-act="ab-mode" data-m="${x.id}" aria-pressed="${mode === x.id}"${x.color ? ` style="--mc:${x.color[0]};--md:${x.color[1]}"` : ''}>${x.sym ? `<b>${esc(x.sym)}</b>` : ''}<span>${esc(x.label)}</span></button>`).join('')}</div>
      <div class="ab-range">${g.rangeHTML ? g.rangeHTML(c) : ''}</div>
      <div class="ab-row">${g.easy ? `<button class="ab-easy ${c.easy ? 'on' : ''}" data-act="ab-easy" aria-pressed="${c.easy}"><i></i>Easy: pick from 4</button>` : ''}
        <div class="ab-bestline">Best <b>${(m.best[bestKey(g, c)] || 0).toLocaleString()}</b></div></div>
      <button class="btn huge ab-start" data-act="ab-start" aria-label="Start" style="--c:#3fc46a;--cd:#25963f">${PLAY_SVG}<span>Go!</span></button>
    </section>`;
  }
  function stopRound() {
    V.timers.forEach(clearTimeout); V.timers = [];
    if (V.loop) { clearInterval(V.loop); V.loop = null; }
    stopMusic(); V.R = null; V.rollId++; V.flies.clear();
  }
  function startRound(id) {
    if (id && BY[id]) V.id = id;
    const p = cur(), g = G(); if (!p || !g) return;
    if (app().limitReached()) return app().wrapUp();
    stopRound();
    const m = rec(p, g.id), now = Date.now(), R = V.R = newRound(g.id, m.last, p, now);
    V.view = 'count'; V.res = null; V.lastSec = null; V.cd = 0;
    if (app().screen !== 'ab') app().nav('ab'); else render();
    AU.say([].concat(g.lines && g.lines.mode ? [g.lines.mode(R.cfg)] : [], [READY]).filter(Boolean), { instr: true });
    const words = ['Ready', 'Set', 'GO!'];
    words.forEach((w, i) => later(() => { if (!live(R)) return; V.cd = i; const e = $('#ab-cd'); if (e) { e.textContent = w; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }, i * 750));
    later(() => begin(R), words.length * 750);
  }
  function begin(R) {
    if (!live(R)) return;
    const g = BY[R.game], now = Date.now(); R.t0 = now; R.end = now + g.T.round; R.tl = []; V.view = 'play';
    nextItem(R, now); if (g.scene.onStart) g.scene.onStart(R.ctx); drawPlay(); play('go'); startMusic();
    V.loop = setInterval(() => tickUI(R), 100);
  }
  /* the default prompt (a game with no scene of its own): the question big, with its answer box */
  const promptHTML = R => (R.f ? `<div class="ab-prompt" id="ab-prompt"><span class="ab-q">${R.f.prompt != null ? R.f.prompt : ''}</span>${inputOf(R) === 'custom' ? '' : ` <span class="ab-ans ${R.typed ? 'typed' : ''}" id="ab-ans">${R.typed ? esc(R.typed) : '?'}</span>`}</div>` : '');
  function padHTML(R) {
    const inp = inputOf(R);
    if (inp === 'custom') return '';
    if (inp === 'choices') return `<div class="ab-pad ab-choices" id="ab-pad">${(R.choices || []).map(n => `<button class="ab-key ab-choice" data-act="ab-choice" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>`;
    const k = (v, lab, cls) => `<button class="ab-key ${cls || ''}" data-act="ab-key" data-k="${v}" aria-label="${lab || v}">${lab && v !== 'del' ? lab : v === 'del' ? '&#9003;' : v}</button>`;
    return `<div class="ab-pad" id="ab-pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => k(n)).join('')}${k('del', 'Delete', 'ab-del')}${k(0)}${k('go', 'GO', 'ab-gokey')}</div>`;
  }
  function meter(R) { const s = R.streak, lo = s >= 15 ? 15 : s >= 10 ? 10 : s >= 5 ? 5 : 0; return s >= 15 ? 1 : (s - lo) / 5; }
  /* the ghost of her best round for this choice: a faint marker racing along a track (or, with reduce motion, "Best by now: N") */
  const ghostOf = R => { const g = R.rec && R.rec.ghost && R.rec.ghost[R.key]; return g && Array.isArray(g.tl) && g.s > 0 ? g : null; };
  const elapsed = (R, now) => Math.max(0, (R.paused || now) - R.t0 - R.pz);
  function ghostHTML(R) {
    const gh = ghostOf(R); if (!gh) return '';
    return `<div class="ab-ghost" id="ab-ghost" aria-label="Your best round">${reduced() ? `<span class="ab-gnum">Best by now: <b id="ab-gnum">0</b></span>`
      : `<span class="ab-gtrack"><i class="ab-gbest" id="ab-gbest" style="--f:0"></i><i class="ab-gme" id="ab-gme" style="--f:0"></i></span>`}<em class="ab-gnote" id="ab-gnote"></em></div>`;
  }
  function ghostUI(R, now) {
    const gh = ghostOf(R); if (!gh || V.view !== 'play') return;
    const at = ghostAt(gh.tl, elapsed(R, now)), top = Math.max(gh.s, R.score, 1);
    const n = $('#ab-gnum'); if (n) n.textContent = at.toLocaleString();
    const b = $('#ab-gbest'), me = $('#ab-gme');
    if (b && b.style && b.style.setProperty) b.style.setProperty('--f', (at / top).toFixed(3));
    if (me && me.style && me.style.setProperty) me.style.setProperty('--f', (R.score / top).toFixed(3));
    const ahead = at > 0 && R.score > at;
    if (ahead && !R.ahead) {
      R.ahead = true; setText('#ab-gnote', AHEAD); bump('#ab-ghost', 'pass');
      if (!R.aheadSaid) { R.aheadSaid = true; play('go', 0.45); }   // a little whoosh (the launch sound), once a round; nothing is said over the drill
    } else if (!ahead && R.ahead) { R.ahead = false; setText('#ab-gnote', ''); }
  }
  function drawPlay() {
    const R = V.R, g = G(); if (!R || !g) { V.view = 'menu'; return drawMenu(); }
    const ctx = R.ctx, left = V.view === 'count' ? g.T.round : timeLeft(R, Date.now()), mult = multFor(R.streak), fin = V.view === 'play' && left <= 10000;
    const cd = V.view === 'count'; V.wave = R.level; V.shown = R.score; V.flies.clear();
    const stage = g.scene.render ? g.scene.render(ctx, { cd }) : (cd ? '' : promptHTML(R));
    $app.innerHTML = `<section class="ab ab-play g-${g.id} ${g.cls ? g.cls(R.cfg) : ''} ${R.cfg.easy ? 'easy' : ''} ${inputOf(R) === 'custom' ? 'nopad' : ''} ${fin ? 'final' : ''}" id="ab-sec">${g.scene.back ? g.scene.back(ctx) : ''}
      <header class="ab-top">${homeBtn()}
        <div class="ab-bar" role="timer" aria-label="Time left"><i id="ab-fill" style="--f:${(left / g.T.round).toFixed(3)}"></i><b id="ab-secs">${Math.ceil(left / 1000)}</b></div>
        <div class="ab-score" aria-live="polite"><small>Score</small><b id="ab-score">${R.score.toLocaleString()}</b></div>${musicBtn()}</header>
      <div class="ab-hud"><div class="ab-lvl">Wave <b id="ab-lvl">${R.level}</b></div>${ghostHTML(R)}
        <div class="ab-streak x${mult}" id="ab-streak"><span class="ab-flame">${FLAME}</span><b id="ab-mult">x${mult}</b><span class="ab-meter"><i id="ab-meter" style="--f:${meter(R)}"></i></span></div></div>
      <div class="ab-stage ${g.scene.render ? g.scene.stageCls || '' : 'plain'}" id="ab-stage">${stage}${g.scene.float ? '' : '<div class="ab-float" id="ab-float"></div>'}<div class="ab-wave" id="ab-wave" aria-hidden="true"></div>
        ${cd ? `<div class="ab-cd pop" id="ab-cd">${['Ready', 'Set', 'GO!'][V.cd || 0]}</div>` : ''}</div>
      ${padHTML(R)}${g.scene.overlay ? g.scene.overlay(ctx) : ''}
    </section>`;
  }
  function setText(sel, t) { const e = $(sel); if (e) e.textContent = t; }
  function bump(sel, cls) { const e = $(sel); if (!e || !e.classList) return; cls = cls || 'bump'; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); }
  function tickUI(R) {
    if (!live(R) || V.view !== 'play') { if (V.loop && !live(R)) { clearInterval(V.loop); V.loop = null; } return; }
    if (R.paused) return;
    const g = BY[R.game], now = Date.now(), left = timeLeft(R, now), sec = Math.ceil(left / 1000);
    const fill = $('#ab-fill'); if (fill && fill.style) fill.style.setProperty('--f', (Math.min(1, left / g.T.round)).toFixed(3));
    if (sec !== V.lastSec) {
      V.lastSec = sec; setText('#ab-secs', sec);
      const bar = $('.ab-bar'); if (bar && bar.classList) bar.classList.toggle('hurry', sec <= 5);
      const sc = $('#ab-sec'); if (sc && sc.classList) sc.classList.toggle('final', sec <= 10);   // the last 10 s: the bar beats
      if (sec <= 5 && sec > 0) play('tick', 0.6);
    }
    if (!R.busy && R.f && g.scene.tick) g.scene.tick(R.ctx, now);
    ghostUI(R, now);
    if (left <= 0 && !R.busy) endRound(R);
  }
  function updateHud(R, hold) {
    const g = BY[R.game];
    if (!hold) { V.rollId++; V.shown = R.score; setText('#ab-score', R.score.toLocaleString()); }
    setText('#ab-lvl', R.level);
    const mult = multFor(R.streak); if (g.scene.onMult) g.scene.onMult(R.ctx, mult);
    setText('#ab-mult', 'x' + mult);
    const st = $('#ab-streak'); if (st) st.className = 'ab-streak x' + mult;
    const mt = $('#ab-meter'); if (mt && mt.style) mt.style.setProperty('--f', meter(R));
  }
  /* the score rolls up to the new total (one requestAnimationFrame loop at a time) */
  function rollScore(R) {
    if (!live(R)) return;
    const e = $('#ab-score'), from = V.shown, to = R.score, id = ++V.rollId; V.shown = to; bump('.ab-score');
    if (!e) return;
    if (reduced() || typeof requestAnimationFrame !== 'function' || to <= from) { e.textContent = to.toLocaleString(); return; }
    const t0 = Date.now();
    const step = () => { if (id !== V.rollId || !live(R)) return; const f = Math.min(1, (Date.now() - t0) / 380); e.textContent = Math.round(from + (to - from) * f).toLocaleString(); if (f < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  /* a typed digit flies from its key up into the answer box (not with reduce motion); removed when it lands */
  function flyDigit(k) {
    if (reduced()) return;
    const sec = $('#ab-sec'), key = $(`.ab-key[data-k="${k}"]`), box = $(G().ansSel || '#ab-ans');
    if (!sec || !key || !box || !sec.appendChild || !sec.getBoundingClientRect || !key.getBoundingClientRect || !box.getBoundingClientRect) return;
    const s = sec.getBoundingClientRect(), a = key.getBoundingClientRect(), b = box.getBoundingClientRect();
    const x = a.left + a.width / 2 - s.left, y = a.top + a.height / 2 - s.top;
    const d = document.createElement('span'); d.className = 'ab-digit'; d.textContent = k;
    d.style.left = Math.round(x) + 'px'; d.style.top = Math.round(y) + 'px';
    if (d.style.setProperty) { d.style.setProperty('--dx', Math.round(b.left + b.width / 2 - s.left - x) + 'px'); d.style.setProperty('--dy', Math.round(b.top + b.height / 2 - s.top - y) + 'px'); }
    sec.appendChild(d); V.flies.add(d);
    later(() => { V.flies.delete(d); if (d.remove) d.remove(); }, 400);
  }
  function floatText(t, cls, y) {
    const e = $('#ab-float'); if (!e) return;
    if (y != null && e.style && isFinite(y)) e.style.top = Math.round(y) + 'px';
    e.innerHTML = `<span class="${cls || ''}">${t}</span>`;
  }
  function wave(n) { const w = $('#ab-wave'); if (!w) return; w.innerHTML = `<span>Wave ${n}!</span><em>+5 s</em>`; bump('#ab-wave', 'go'); }
  function onKey(k) {
    const R = V.R, g = G(); if (V.view !== 'play' || !R || R.busy || R.over || inputOf(R) !== 'keypad') return;
    const dig = /^\d$/.test(String(k)) && R.f && R.typed.length < String(ansOf(R.f)).length;
    if (dig) flyDigit(String(k));
    const res = press(R, k, Date.now()); if (!res) return;
    if (res.ok === undefined) {
      if (g.scene.onTyped) g.scene.onTyped(R.ctx, { digit: dig });
      else { const a = $('#ab-ans'); if (a) { a.textContent = R.typed || '?'; a.classList && a.classList.toggle('typed', !!R.typed); } }
      return;
    }
    result(R, res);
  }
  function onChoice(v) {
    const R = V.R; if (V.view !== 'play' || !R || R.busy || R.over || inputOf(R) !== 'choices') return;
    const a = ansOf(R.f), res = answer(R, typeof a === 'number' ? +v : v, Date.now()); if (res) result(R, res);
  }
  /* custom input (lanes, taps, swipes...): the game sends the answer itself through ctx.answer(value) */
  function submit(R, v) {
    if (!live(R) || V.view !== 'play' || R.busy || R.over) return null;
    const res = answer(R, v, Date.now()); if (res) result(R, res); return res;
  }
  function result(R, res) {
    const g = BY[R.game], sc = g.scene, ctx = R.ctx;
    R.busy = true; S.save();
    V.fx = { inv: '', parts: 0, coins: 0, shake: false, laser: 0 };
    if (res.ok) {
      play('right', 0.8);
      const o = (sc.onRight && sc.onRight(ctx, res)) || {};
      if (!sc.onRight) { const a = $('#ab-ans'); if (a) { a.textContent = ansOf(res.f); a.className = 'ab-ans ok'; } }
      if (!o.noFloat) floatText(`+${res.pts}${res.mult > 1 ? ' <em>x' + res.mult + '</em>' : ''}`, 'up', o.floatY);
      if (o.hold) { updateHud(R, true); later(() => rollScore(R), o.hold); } else { updateHud(R); bump('.ab-score'); }
      if (res.comboUp) { later(() => play('combo'), 120); bump('#ab-streak', 'combo'); if (!reduced()) { bump('#ab-sec', 'shake'); V.fx.shake = true; } }
      if (res.levelUp) { later(() => play('levelup'), res.comboUp ? 500 : 150); wave(R.level); bump('.ab-lvl', 'combo'); if (sc.onWave) sc.onWave(ctx, R.level); }
      later(() => onward(R), g.T.rightPause + (res.levelUp ? 500 : 0));
    } else {
      play('wrong', 0.5); updateHud(R);
      if (sc.onWrong) sc.onWrong(ctx, res); else { const a = $('#ab-ans'); if (a) { a.textContent = ansOf(res.f); a.className = 'ab-ans fix'; } }
      floatText('', '');
      later(() => onward(R), g.T.reveal);
    }
    ghostUI(R, Date.now());
  }
  function onward(R) {
    if (!live(R) || R.over) return;
    const g = BY[R.game];
    R.busy = false;
    if (timeLeft(R, Date.now()) <= 0) return endRound(R);
    nextItem(R, Date.now());
    const was = R.level !== V.wave ? V.wave : 0; V.wave = R.level;
    if (g.scene.onItem) g.scene.onItem(R.ctx, { move: true, wasWave: was });
    else { const pr = $('#ab-prompt'); if (pr) pr.outerHTML = promptHTML(R); floatText('', ''); }
    if (inputOf(R) === 'choices') { const pd = $('#ab-pad'); if (pd) pd.outerHTML = padHTML(R); }
  }
  function endRound(R) {
    if (!live(R) || R.over) return;
    const g = BY[R.game];
    if (V.loop) { clearInterval(V.loop); V.loop = null; }
    stopMusic();
    const p = cur(); V.res = finish(R, p); V.view = 'end';
    const sg = $('#ab-stage');   // the scene leaves, then the end screen
    if (g.scene.away && sg && sg.classList && !reduced()) { sg.classList.add('away'); later(() => { if (live(R) && V.view === 'end') render(); }, g.scene.away); } else render();
    play('win');
    if (V.res.newBest) later(() => play('highscore'), 900);
    const lim = app().limitReached();
    AU.say([{ k: 'cel_great', t: 'Great job!' }].concat(V.res.newBest ? [BEST] : [], V.res.sticker && !V.res.sticker.dup ? [{ k: 'cel_new_sticker', t: 'You got a new sticker!' }] : [], LG.tix ? LG.tix.parts(V.res.tix, lim) : [], lim ? [{ k: 'cel_limit', t: "That's all for today. See you tomorrow!" }] : []));
  }
  const secs = ms => (ms / 1000).toFixed(1) + ' s';
  function drawEnd() {
    const R = V.R, x = V.res, g = G(); if (!R || !x || !g) { V.view = 'menu'; return drawMenu(); }
    const lim = app().limitReached(), fw = x.newBest ? `<div class="ab-fw" aria-hidden="true">${Array.from({ length: 5 }, (_, i) => `<i style="--x:${12 + i * 19}%;--y:${18 + (i % 2) * 22}%;--d:${(i * 0.35).toFixed(2)}s"><u class="ab-rise"></u>${Array.from({ length: 12 }, (_, j) => `<b style="--a:${j * 30}deg;--c:${['#ffd93d', '#ff4fa3', '#4dd4ff', '#9be15d', '#ff9f43', '#b79bff'][(i + j) % 6]}"></b>`).join('')}</i>`).join('')}</div>` : '';
    const icons = R.right && g.scene.endIcons ? g.scene.endIcons(R) : '';
    $app.innerHTML = `<section class="ab ab-end g-${g.id} ${g.cls ? g.cls(R.cfg) : ''}">${fw}
      <header class="ab-top">${homeBtn()}<h1 class="ab-title">${esc(labelOf(g, R.cfg))}</h1>${musicBtn()}</header>
      <div class="ab-result">
        ${x.newBest ? '<div class="ab-new">New high score!</div>' : ''}
        <div class="ab-big"><small>Score</small><b id="ab-count" data-v="${R.score}">${R.score.toLocaleString()}</b></div>
        <div class="ab-stats">
          <div><small>Best</small><b>${x.best.toLocaleString()}</b></div>
          <div><small>${esc(g.rightLabel || 'Right')}</small><b>${icons}<span id="ab-cright">${R.right}</span> / ${R.total}</b></div>
          <div><small>Average time</small><b>${R.total ? secs(x.avg) : '–'}</b></div>
          <div><small>Best streak</small><b>${R.bestStreak}</b></div>
        </div>
        <div class="ab-earn">${x.stars ? `<span class="ab-stars">${Array.from({ length: x.stars }, (_, i) => `<span style="--i:${i}">${art.star('#ffd93d')}</span>`).join('')}</span>` : ''}${x.sticker ? `<span class="ab-sticker">${art.sticker(x.sticker.id)}</span>` : ''}</div>
        ${x.tix && LG.tix ? LG.tix.rowHTML(x.tix, lim) : ''}
        <div class="ab-btns">${lim ? '' : `<button class="btn huge" data-act="ab-start" aria-label="Play again" style="--c:#3fc46a;--cd:#25963f">${UIX().again || PLAY_SVG}</button>`}
          <button class="btn huge ab-tomenu" data-act="ab-menu" aria-label="Choose another" style="--c:#ffb800;--cd:#d98f00">${g.menuIcon || `<span class="ab-micon">${g.icon}</span>`}</button>
          ${homeBtn().replace('btn round', 'btn huge')}</div>
      </div></section>`;
    countUp(R.score);
    if (x.tix && LG.tix) LG.tix.animate(x.tix);
  }
  function countUp(target) {
    const e = $('#ab-count'); if (!e || reduced() || target <= 0) return;
    const R = V.R, t0 = Date.now(), dur = Math.min(1800, 500 + target / 8);
    e.textContent = '0'; let n = 0; const cr = $('#ab-cright'), right = R.right; if (cr) cr.textContent = '0';
    const id = setInterval(() => {
      if (!live(R) || V.view !== 'end') { clearInterval(id); return; }
      const f = Math.min(1, (Date.now() - t0) / dur); e.textContent = Math.round(target * f).toLocaleString(); if (cr) cr.textContent = Math.round(right * f);
      if (n++ % 3 === 0) play('coin', 0.5);
      if (f >= 1) clearInterval(id);
    }, 50);
  }

  /* ---------------- grown-ups and the report ---------------- */
  function genericCard(p, g) {
    const m = rec(p, g.id), rs = m.rounds.slice().reverse();
    const rows = rs.slice(0, 10).map(r => `<tr><td>${esc(r.d)}</td><td>${esc(r.k || r.mode || '')}</td><td>${(r.sc || 0).toLocaleString()}</td><td>${r.ok} of ${r.n}</td><td>${r.n ? secs(r.avg) : '&ndash;'}</td><td>${r.st}</td></tr>`).join('');
    const bests = Object.entries(m.best).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)}: <b>${v.toLocaleString()}</b>`).join(' &middot; ');
    return `<div class="card-a" id="ab-card-${g.id}"><h3>${esc(g.name)} (Ollie's Arcade)</h3><p>${rs.length ? `${rs.length} round${rs.length === 1 ? '' : 's'} kept (the newest 60).` : 'No rounds yet.'}${bests ? ' Best scores: ' + bests + '.' : ''}</p>
      ${rows ? `<div class="table-wrap"><table><thead><tr><th>Day</th><th>Choice</th><th>Score</th><th>Right</th><th>Average time</th><th>Best streak</th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}</div>`;
  }
  const parentCards = p => GAMES.map(g => (g.parent ? g.parent(p, rec(p, g.id)) : genericCard(p, g))).join('');
  function textLines(p) {
    const L = [];
    GAMES.forEach(g => {
      if (g.text) { g.text(p, rec(p, g.id)).forEach(x => L.push(x)); return; }
      const m = rec(p, g.id); if (!m.rounds.length) return;
      L.push(g.name + " (Ollie's Arcade)", `  Rounds kept: ${m.rounds.length}. Best: ${Math.max(0, ...Object.values(m.best))}.`);
      m.rounds.slice(-5).forEach(r => L.push(`  ${r.d}: ${r.k || r.mode || ''}, score ${r.sc}, ${r.ok} of ${r.n} right, ${secs(r.avg)} average, best streak ${r.st}`));
      L.push('');
    });
    return L;
  }

  /* ---------------- events ---------------- */
  function api(p, g) {
    const m = rec(p, g.id);
    return { cfg: m.last, rec: m, p, round: V.R, answer: v => (V.R ? submit(V.R, v) : null), save: () => { m.last = clean(g, m.last); S.save(); }, redraw: () => { m.last = clean(g, m.last); S.save(); if (V.view === 'menu') drawMenu(); }, play, overlay: h => { $ov.innerHTML = h; }, stop: stopRound };
  }
  function onClick(e) {
    const t = e.target && e.target.closest && e.target.closest('[data-act]'); if (!t) return;
    const act = t.dataset.act, p = cur(); if (!p) return;
    if (act === 'ab-open') { const og = BY[t.dataset.id]; if (!og) return; if (og.lines && og.lines.title) AU.say(AU.instr(og.lines.title)); if (app().limitReached()) return app().wrapUp(); return open(og.id); }
    if (act === 'ab-arcade') { stopRound(); app().nav('arcade', false); return; }
    const g = G(); if (!g) return;
    if (!/^ab-/.test(act)) { if (act.startsWith(g.id + '-') && g.onAct && app().screen === 'ab') g.onAct(act, t, api(p, g)); return; }
    const m = rec(p, g.id), c = m.last;
    switch (act) {
      case 'ab-mode': c[g.modeField] = t.dataset.m; m.last = clean(g, c); S.save(); drawMenu(); play('coin', 0.4); break;
      case 'ab-easy': c.easy = !c.easy; m.last = clean(g, c); S.save(); drawMenu(); break;
      case 'ab-music': m.music = !m.music; S.save(); if (!m.music) stopMusic(); else if (V.view === 'play' && V.R && !V.R.over) startMusic(); t.outerHTML = musicBtn(); break;
      case 'ab-start': $ov.innerHTML = ''; startRound(); break;
      case 'ab-menu': stopRound(); V.view = 'menu'; V.res = null; drawMenu(); break;
      case 'ab-key': onKey(t.dataset.k); break;
      case 'ab-choice': onChoice(t.dataset.v); break;
    }
  }
  $app.addEventListener('click', onClick); $ov.addEventListener('click', onClick);
  document.addEventListener('keydown', e => {
    if (!app() || app().screen !== 'ab' || V.view !== 'play' || !V.R || inputOf(V.R) !== 'keypad') return;
    if (/^\d$/.test(e.key)) onKey(e.key); else if (e.key === 'Backspace') onKey('del'); else if (e.key === 'Enter') onKey('go'); else return;
    e.preventDefault && e.preventDefault();
  });
  /* the clock stops while the app is hidden, and so does the music */
  document.addEventListener('visibilitychange', () => {
    const R = V.R; if (!R || V.view !== 'play' || R.over) return;
    if (document.hidden) { if (!R.paused) { R.paused = Date.now(); stopMusic(); } }
    else if (R.paused) {
      const d = Date.now() - R.paused; R.end += d; R.shown += d; R.pz += d; R.paused = 0; startMusic();
      const g = BY[R.game]; if (!R.busy && g.scene.onResume) g.scene.onResume(R.ctx);
    }
  });

  Object.assign(A, { NEW, AHEAD, READY, BEST, T, GHOST, SND, snd, register, game, games: () => GAMES.slice(), rec, clean: (id, c) => clean(BY[id], c), bestKey: (id, c) => bestKey(BY[id], c), labelOf: (id, c) => labelOf(BY[id], c),
    multFor, speedBonus, points, starsFor, weight, pick, nearChoices, keyOf, ansOf, newRound, nextItem, answer, press, timeLeft, finish, ghostAt, squeeze,
    play, startMusic, stopMusic, open, openHub, render, renderHub, startRound, stop: stopRound, onKey, onChoice, submit, tick: () => { if (V.R) tickUI(V.R); }, parentCards, textLines, onClick, hubHTML });
  Object.defineProperties(A, { view: { get: () => V.view }, fx: { get: () => V.fx }, flying: { get: () => V.flies.size }, round: { get: () => V.R }, result: { get: () => V.res }, current: { get: () => V.id } });
  LG.arcade = A;
})(window.LG = window.LG || {});

/* Ollie's Arcade (games/js/arcade.js, D44): the shared engine, a whole example game added in one file (tools/arcade-example.js), the arcade
   screen, per-game ticket counting, the ghost of the best round and its cap, moving Math Blast's old p.mb, reduce motion and the
   "child reads the questions" filter.  Run: node tools/t-arcade.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const plain = x => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
const root = path.join(__dirname, '..', 'games');

(async () => {
  /* 1. moving Math Blast's old saved progress (p.mb) into p.arcade.mb, as it is */
  {
    const h0 = boot(), p0 = h0.S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); h0.S.setCurrent(p0.id);
    const old = JSON.parse(JSON.stringify(h0.S.db)); const op = old.profiles[0]; delete op.arcade;
    op.mb = { last: { op: 'mul', mul: [3, 4], easy: false }, music: false, best: { 'mul:3-4': 4200, 'add:10': 900 }, rounds: [{ d: '2026-11-30', op: 'mul', rk: '3-4', e: 0, sc: 4200, ok: 20, n: 22, avg: 1800, st: 12, lv: 3 }], facts: { 'mul:3:4': { n: 3, ok: 3, x: 0, sl: 0, tt: 3000, m: 0, s: 0, lit: '2026-11-29' } } };
    const h = boot({ store: { 'lg.v1': JSON.stringify(old) } }), p = h.S.profile(op.id);
    ok(!('mb' in p) && p.arcade && p.arcade.mb, 'p.mb is moved to p.arcade.mb');
    assert.deepStrictEqual(plain(p.arcade.mb.best), { 'mul:3-4': 4200, 'add:10': 900 }, 'best scores kept'); ok(p.arcade.mb.rounds.length === 1 && p.arcade.mb.facts['mul:3:4'].lit === '2026-11-29' && p.arcade.mb.music === false, 'rounds, facts and the music switch kept');
    h.S.setCurrent(p.id); const m = h.LG.mb.prog(p); ok(m === p.arcade.mb && m.last.op === 'mul' && plain(m.last.mul).join() === '3,4', 'Math Blast reads it from there, with the last choice');
    ok(h.LG.mb.boardOf(p, 'mul').lit === 1, 'a lit fact is still lit');
    /* also when an old p.mb turns up after load (the engine moves it too), and a broken one is replaced */
    const q = { mb: { best: { 'add:20': 5 } } }; h.LG.arcade.rec(q, 'mb'); ok(!q.mb && q.arcade.mb.best['add:20'] === 5, 'the engine moves an old p.mb too');
    const bad = { arcade: 'x' }; const r = h.LG.arcade.rec(bad, 'mb'); ok(r && typeof bad.arcade === 'object' && Array.isArray(r.rounds), 'a broken record starts fresh');
  }

  const h = boot(), { LG, S } = h, A = LG.arcade;
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  let seed = 11; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const app = () => h.doc.getElementById('app').innerHTML;

  /* 2. the API: a game needs an id, modes and makeItem; Math Blast registers first */
  assert.throws(() => A.register({ id: 'zz', modes: [{ id: 'a' }] }), /makeItem/, 'no makeItem: refused');
  assert.throws(() => A.register({ id: 'Bad id', modes: [{ id: 'a' }], makeItem: () => ({}) }), /id/, 'a bad id: refused');
  assert.deepStrictEqual(plain(A.games().map(g => g.id)), ['mb', 'nr', 'bs', 'cr', 'ck', 'pr', 'ww', 'sp', 'wr'], 'the app registers Math Blast and the eight arcade games, in script order');
  /* the example game is added from its own file alone */
  const exSrc = fs.readFileSync(path.join(__dirname, 'arcade-example.js'), 'utf8');
  ok(!/LG\.(app|tix|store|report|kit|data|mb)\b/.test(exSrc) && /LG\.arcade|LG\.art/.test(exSrc), 'the example touches nothing shared but LG.arcade (and LG.art for its icon)');
  h.load(path.join(__dirname, 'arcade-example.js'));
  assert.deepStrictEqual(plain(A.games().map(g => g.id)), ['mb', 'nr', 'bs', 'cr', 'ck', 'pr', 'ww', 'sp', 'wr', 'ex'], 'registration order is the tile order: Math Blast first');
  const html0 = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  ok(!/arcade-example/.test(html0) && !/arcade-example/.test(sw), 'the example is not part of the app');
  ok(html0.indexOf('js/arcade.js') < html0.indexOf('js/games/mb.js') && html0.indexOf('css/arcade.css') < html0.indexOf('css/mb.css'), 'the engine loads before the games');
  ['js/arcade.js', 'css/arcade.css'].forEach(f => ok(sw.includes(`'${f}'`), 'sw.js caches ' + f));
  ok(/VERSION = 'pip-v54'/.test(sw), 'VERSION unchanged');

  /* 3. a round of the example game with no screen: the engine's timing, scoring, adaptive pick and saving */
  {
    const R = A.newRound('ex', { mode: 'type', upto: 9 }, p, 0, rand); ok(R.list.length === 9 && R.key === 'type:9', 'the game set up its round; its own best key');
    let now = 0; const seen = new Set();
    for (let i = 0; i < 30; i++) { const f = A.nextItem(R, now); seen.add(f.key); ok(f.answer === f.n && /●/.test(f.prompt), 'a dot item'); now += 1000; const r = A.answer(R, i === 3 ? f.n + 1 : f.n, now); ok(r.ok === (i !== 3), 'answered'); now += 200; }
    ok(seen.size >= 6, 'items vary'); ok(R.right === 29 && R.level === 3 && R.end === 60000 + 10000, 'waves add 5 s each');
    ok(R.facts['ex:' + 1] || Object.keys(R.facts).every(k => /^ex:\d$/.test(k)), 'stats kept by item key');
    ok(R.tl.length === 30 && R.tl.every(([t, s], i) => i === 0 || (t >= R.tl[i - 1][0] && s >= R.tl[i - 1][1])), 'the score timeline: one [ms, score] per answer');
    const x = A.finish(R, p); ok(x.newBest && p.arcade.ex.best['type:9'] === R.score && p.arcade.ex.rounds.length === 1, 'saved in p.arcade.ex');
    ok(x.tix && x.tix.key === 'ab:ex' && x.tix.got >= 1, 'tickets for the example game, under its own key ab:ex');
    ok(p.arcade.ex.ghost['type:9'] && p.arcade.ex.ghost['type:9'].s === R.score && plain(p.arcade.ex.ghost['type:9'].tl).length === 30, 'the best round\'s timeline is kept');
    /* a missed item comes back a few items later; keypad typing works for a game's own items */
    const R2 = A.newRound('ex', { mode: 'type', upto: 9 }, p, 0, rand); A.nextItem(R2, 0); const miss = R2.f.key; A.answer(R2, 99, 100);
    const next = []; for (let i = 0; i < 4; i++) { A.nextItem(R2, i + 1); next.push(R2.f.key); A.answer(R2, R2.f.answer, i + 2); }
    ok(next.includes(miss) && next[0] !== miss, 'a missed item comes back');
    A.nextItem(R2, 10); const pr = A.press(R2, String(R2.f.answer), 20); ok(pr && pr.ok, 'one digit goes in at once');
  }

  /* 4. Ollie's Arcade: the hub tile, the arcade screen with every game, its best score and today's ticket plays */
  {
    LG.app.nav('hub'); const hub = app(); ok(/data-id="arcade"/.test(hub) && !/data-id="mb"/.test(hub) && !/data-id="sh"/.test(hub), 'one Ollie\'s Arcade tile on the home screen (the original games are in the Treehouse, t-th.js)');
    ok(LG.art.icon('arcade').includes('<svg'), 'the arcade has its own icon (a cabinet)');
    const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
    LG.app.tileTap('arcade'); ok(LG.app.screen === 'arcade', 'the tile opens the arcade screen');
    const s = app(); ok(s.indexOf('data-id="mb"') > 0 && s.indexOf('data-id="mb"') < s.indexOf('data-id="ex"'), 'every registered game, Math Blast first');
    ok(/Math Blast/.test(s) && /Dot Count/.test(s), 'each tile has its name');
    ok(new RegExp(`data-id="ex"[\\s\\S]*?Best <em>${p.arcade.ex.best['type:9'].toLocaleString()}</em>`).test(s), 'each tile shows its best score');
    ok(/data-id="ex"[\s\S]*?2 more ticket plays today/.test(s) && /data-id="mb"[\s\S]*?3 more ticket plays today/.test(s), 'and today\'s ticket plays left, per game');
    ok(said.some(x => x.parts.some(q => q.k === 'new_ab_title' && q.instr)), 'Ollie names the arcade (an instruction)');
    p.settings.tickets = false; LG.arcade.renderHub(); ok(!/ticket plays/.test(app()), 'tickets off: no plays line'); p.settings.tickets = true;
    p.settings.tixMax = 0; LG.arcade.renderHub(); ok(!/ticket plays/.test(app()), 'no limit: no plays line'); p.settings.tixMax = 3;
    /* tapping a tile opens that game's selector */
    A.onClick({ target: { closest: () => ({ dataset: { act: 'ab-open', id: 'ex' } }) } });
    ok(LG.app.screen === 'ab' && A.view === 'menu' && A.current === 'ex' && /data-act="ab-mode" data-m="tap"/.test(app()) && /data-act="ex-upto"/.test(app()), 'a game\'s selector: its modes and its own range chips');
    A.onClick({ target: { closest: () => ({ dataset: { act: 'ex-upto', n: '5' } }) } }); ok(p.arcade.ex.last.upto === 5, 'the game\'s own taps reach its onAct');
    A.onClick({ target: { closest: () => ({ dataset: { act: 'ab-mode', m: 'tap' } }) } }); ok(p.arcade.ex.last.mode === 'tap', 'the mode chips are the engine\'s');
    A.onClick({ target: { closest: () => ({ dataset: { act: 'ab-arcade' } }) } }); ok(LG.app.screen === 'arcade', 'back to the arcade');
    LG.app.nav('hub');
  }

  /* 5. each arcade game counts as its own game for the daily ticket limit (key ab:<id>); suggestions offer the others */
  {
    const T = LG.tix, d = () => T.of(p).days[S.today()] || {};
    ok(T.hubGames().includes('ab:mb') && T.hubGames().includes('ab:ex') && !T.hubGames().includes('arcade') && !T.hubGames().includes('mb'), 'the ticket games: each arcade game as ab:<id>, not the arcade tile');
    let last; for (let i = 0; i < 3; i++) last = T.fromArcade(p, 'mb', 6, 20);
    ok(d()['ab:mb'] === 3 && last.atLimit && !d().mb, 'Math Blast plays count under ab:mb');
    ok(T.fromArcade(p, 'mb', 6, 20).got === 0, 'a 4th Math Blast play earns nothing');
    const e = T.fromArcade(p, 'ex', 6, 20); ok(e.got > 0 && d()['ab:ex'] === 2, 'the example game still earns: its own count');
    ok(T.playsLeft(p, 'ab:mb') === 0 && T.playsLeft(p, 'ab:ex') === 1, 'plays left per game');
    ok(!last.sugg.includes('ab:mb') && T.suggest(p, 'ab:mb', 30).every(k => k !== 'ab:mb'), 'never the game at its limit');
    const row = T.rowHTML(Object.assign({}, last, { sugg: ['ab:ex', 'map'] }), false); ok(/data-act="tix-go" data-id="ab:ex"[^>]*aria-label="Dot Count"/.test(row), 'a suggested arcade game has its own tile');
    T.go('ab:ex'); ok(LG.app.screen === 'ab' && A.current === 'ex', 'which opens that game');
    ok(/Math Blast 4/.test(T.parentCard(p)) && /Dot Count 2/.test(T.parentCard(p)), 'the grown-up ticket card names each arcade game');
    LG.app.nav('hub');
  }

  /* 6. a whole round of the example on the screen: custom input (Tap it), the HUD, the end screen, the ghost */
  const made = []; A._mk = url => { made.push(url); return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; }; A.snd.bad = {};
  const fake = {}; const fresh = () => { const s = new Set(); return { innerHTML: '', outerHTML: '', textContent: '', className: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }) }; };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  {
    const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
    p.arcade.ex.last = A.clean('ex', { mode: 'tap', upto: 5 }); p.arcade.ex.ghost = {}; p.arcade.ex.best = {};
    h.setNow(Date.parse('2026-12-01T11:00:00')); reset();
    A.open('ex'); A.startRound(); ok(A.view === 'count' && /Ready/.test(app()), 'Ready, set, go');
    const st = said.find(x => x.o && x.o.instr); ok(st && st.parts.some(q => q.k === 'new_ex_tap') && st.parts.some(q => q.k === 'new_mb_ready'), 'Ollie says the mode name and "Ready, set, go!" as an instruction');
    /* the child reads the questions: instructions are dropped, the cheer stays */
    p.settings.readSelf = true; ok(LG.audio.filter(st.parts, st.o).length === 0, 'readSelf: the mode name and "Ready, set, go" are quiet'); p.settings.readSelf = false;
    await h.flush(); ok(A.view === 'play', 'the round is on');
    const html = app(); ok(/class="ab ab-play g-ex[^"]*nopad/.test(html) && !/id="ab-pad"/.test(html) && /data-act="ex-tap"/.test(html), 'custom input: no number pad, the game\'s own buttons');
    ok(/id="ab-fill"/.test(html) && /id="ab-score"/.test(html) && /id="ab-lvl"/.test(html) && /id="ab-mult"/.test(html) && /id="ab-meter"/.test(html), 'the HUD: time bar, score, wave, multiplier and meter');
    ok(/id="ab-prompt"/.test(html) && /●/.test(html), 'the engine draws the prompt for a game without a scene');
    ok(!/id="ab-ghost"/.test(html), 'no best round yet: no ghost');
    const R = A.round; let t = R.t0;
    for (let i = 0; i < 12; i++) { t += 800; h.setNow(t); A.onClick({ target: { closest: () => ({ dataset: { act: 'ex-tap', n: String(i === 2 ? (R.f.answer % 5) + 1 : R.f.answer) } }) } }); await h.flush(); }
    ok(R.total === 12 && R.right === 11 && R.level === 2, 'custom answers go through the engine: 11 right, wave 2');
    ok(made.some(u => /arcade\/go\.mp3$/.test(u)) && made.some(u => /arcade\/right\.mp3$/.test(u)) && made.some(u => /arcade\/levelup\.mp3$/.test(u)), 'the arcade sounds');
    ok(/Wave 2!/.test(fake['#ab-wave'].innerHTML), 'the wave banner');
    h.setNow(R.end + 1); A.tick(); await h.flush();
    ok(A.view === 'end' && /New high score!/.test(app()) && /class="ab-fw"/.test(app()) && /Average time/.test(app()) && /Best streak/.test(app()), 'the end screen: new high score, fireworks, stats');
    ok(/data-act="ab-start"/.test(app()) && /data-act="ab-menu"/.test(app()), 'play again and choose another');
    ok(said.some(x => x.parts.some(q => q.k === 'new_mb_best')) && said.some(x => x.parts.some(q => q.k === 'cel_great') && !(x.o && x.o.instr)), 'a cheer (not an instruction)');
    const gh = p.arcade.ex.ghost[R.key]; ok(gh && gh.s === R.score && gh.tl.length === 12, 'the new best round\'s timeline is kept for the ghost');
  }

  /* 7. the ghost: a faint marker of her best round races along the HUD; passing it shows "Ahead of your best!" with a whoosh */
  {
    const key = 'tap:5'; p.arcade.ex.ghost[key] = { d: '2026-11-30', s: 1000, tl: [[1000, 100], [2000, 200], [3000, 300], [10000, 1000]] };
    ok(A.ghostAt(p.arcade.ex.ghost[key].tl, 500) === 0 && A.ghostAt(p.arcade.ex.ghost[key].tl, 2500) === 200 && A.ghostAt(p.arcade.ex.ghost[key].tl, 99999) === 1000, 'where her best round was at each moment');
    reset(); A.startRound('ex'); await h.flush(); const R = A.round;
    ok(/id="ab-ghost"/.test(app()) && /id="ab-gbest"/.test(app()) && /id="ab-gme"/.test(app()), 'the ghost track: her best and her now');
    h.setNow(R.t0 + 2500); A.tick(); ok(+fake['#ab-gbest'].style['--f'] === 0.2 && +fake['#ab-gme'].style['--f'] === 0, 'the ghost runs ahead at her best round\'s pace');
    const n0 = made.length;
    h.setNow(R.t0 + 2600); A.onClick({ target: { closest: () => ({ dataset: { act: 'ex-tap', n: String(R.f.answer) } }) } });   // 148 points, still behind her best round's 200
    ok(!R.ahead && (!fake['#ab-gnote'] || fake['#ab-gnote'].textContent === ''), 'behind: nothing shown');
    await h.flush(); h.setNow(R.t0 + 2900); A.onClick({ target: { closest: () => ({ dataset: { act: 'ex-tap', n: String(R.f.answer) } }) } });
    ok(R.score > 200 && R.ahead && fake['#ab-gnote'].textContent === 'Ahead of your best!' && fake['#ab-ghost'].classList.contains('pass'), 'passing it: "Ahead of your best!"');
    ok(made.slice(n0).some(u => /arcade\/go\.mp3$/.test(u)), 'with a little whoosh (an arcade sound)');
    const n1 = made.length; await h.flush(); h.setNow(R.t0 + 3200); A.tick(); ok(!made.slice(n1).some(u => /go\.mp3$/.test(u)), 'the whoosh once a round');
    /* reduce motion: no racing marker, a still number "Best by now: N" */
    h.doc.body.classList.add('rm'); A.render(); const html = app();
    ok(/Best by now: <b id="ab-gnum">/.test(html) && !/id="ab-gbest"/.test(html), 'reduce motion: "Best by now" instead of the track');
    h.setNow(R.t0 + 2500); A.tick(); ok(fake['#ab-gnum'].textContent === '200', 'the number follows the best round');
    /* reduce motion elsewhere: no flying digits, the score shows at once, no fireworks in the CSS */
    const css = fs.readFileSync(path.join(root, 'css', 'arcade.css'), 'utf8');
    ok(/body\.rm \.ab-digit[^{]*\{\s*display:\s*none/.test(css) && /body\.rm \.ab-fw[^{]*\{\s*display:\s*none/.test(css), 'reduce motion: nothing flies, no fireworks');
    h.doc.body.classList.remove('rm'); A.stop();
  }

  /* 8. the ghost is capped and small: at most GHOST.points samples a timeline, GHOST.keys timelines a game */
  {
    const tl = Array.from({ length: 1000 }, (_, i) => [i * 60 + 0.4, i * 37]); const sq = A.squeeze(tl);
    ok(sq.length <= A.GHOST.points && sq.length > A.GHOST.points / 2 && sq[sq.length - 1][1] === 999 * 37 && sq.every(([t, s]) => Number.isInteger(t) && Number.isInteger(s)), `a long round is thinned to ${sq.length} whole-number samples, keeping the end`);
    for (let i = 1; i < sq.length; i++) ok(sq[i][0] >= sq[i - 1][0], 'still in time order');
    const m = p.arcade.ex; m.ghost = {}; m.best = {};
    for (let i = 0; i < A.GHOST.keys + 10; i++) { h.day(i); const R = A.newRound('ex', { mode: 'type', upto: i % 2 ? 9 : 5, easy: false }, p, 0, rand); R.key = 'type:k' + i; R.score = 100 + i; R.right = 1; R.total = 1; R.tl = tl; A.finish(R, p); }
    h.day(0);
    ok(Object.keys(m.ghost).length === A.GHOST.keys && m.ghost['type:k' + (A.GHOST.keys + 9)] && !m.ghost['type:k0'], `at most ${A.GHOST.keys} timelines a game, the oldest go`);
    ok(JSON.stringify(m.ghost).length < 40 * 3200, 'small enough for local storage');
  }

  /* 9. grown-ups: the parent card and the report list each arcade game */
  {
    const cards = A.parentCards(p); ok(/id="mb-card"/.test(cards) && /id="ab-card-ex"/.test(cards) && /Dot Count/.test(cards), 'a card for each arcade game');
    LG.app.nav('parent'); ok(/id="ab-card-ex"/.test(app()) && /id="mb-card"/.test(app()), 'in the grown-up area');
    const txt = LG.report.text(p); ok(/Dot Count \(Ollie's Arcade\)/.test(txt), 'and in the printed report');
  }

  /* 10. play time: an arcade game counts as its own game */
  {
    const src = fs.readFileSync(path.join(root, 'js', 'app.js'), 'utf8');
    ok(/screen === 'ab' \? \(LG\.arcade\.current/.test(src), 'play time per arcade game');
    const clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'arcade.json'), 'utf8'));
    Object.keys(A.NEW).forEach(k => assert.strictEqual(clips[k], A.NEW[k], 'new-clips/arcade.json lists ' + k));
    const eng = fs.readFileSync(path.join(root, 'js', 'arcade.js'), 'utf8');
    ok(/HOW TO ADD AN ARCADE GAME/.test(eng) && /LG\.arcade\.register\(game\)/.test(eng), 'the checklist and the API are documented at the top');
    ok(!/teal|alien helper/i.test(eng.replace(/\/\*[\s\S]*?\*\//g, '')), 'QA-2: no other helper than Ollie');
  }
  console.log(`t-arcade: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

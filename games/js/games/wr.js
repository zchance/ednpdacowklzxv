/* Spell Race (game wr): an arcade spelling drill of Ollie's Arcade, built on the shared engine (js/arcade.js, LG.arcade), which owns the
   clock, scoring, waves, the HUD, the end screen, tickets, saving and the ghost of the best round. This file has the words, the letter
   tiles and the race scene.
   - The play: a picture appears and Ollie says its word (the recorded Word Builder word clips: wb_w_*, or the same word under name_, rw_,
     sw_w_ or w_, looked up in that order, as Word Builder does). She taps big letter tiles to spell it into the slots. The tiles are the
     word's letters plus 2 to 4 distractor letters (never a letter of the word, never c for k or k for c), shuffled so the word never
     reads in order. Easy: only the word's letters. Tapping the picture says the word again.
   - Live letter checking (the choice, see the README): each letter is checked as it is tapped. A right letter drops into its slot and
     Ollie's race car moves one notch along the track. A wrong letter shakes, bounces back to its place and counts against the word: the
     word is right only when it was spelled with no wrong letter. After two wrong letters for one slot the right tile glows. When the
     slots are full the game sends everything she tapped (ctx.answer): exactly the word if no letter was wrong, so the engine scores a
     clean word as right and a word with a slip as a miss (streak reset, no points, it comes back three words later). There is no
     backspace tile: a wrong letter never stays in a slot, so there is never anything to take back.
   - Fair speed points: the engine's speed bonus shrinks to 0 over T.bonusMs. Spell Race sets it per word from the word's length
     (2 s plus 1 s a letter: 5 s for cat, 10 s for sailboat), with the engine's "fast" and "slow" marks scaled alike, so a long word is
     not worth less than a short one for the same pace. Each mode (and Easy) keeps its own best score.
   - Right: the car zooms over the finish line, the checkered flag flutters, the slots go green and the word is said again.
     Wrong (a slip on the way): the car sputters; the slots show the right spelling letter by letter, briefly, and the word is said.
     A wave (every 10 right): the car pops a wheelie. The streak powers up the car's exhaust flame; losing it sputters.
   - Reduce motion: no car travel, no flying letters, no shaking, no confetti: the car stays parked, the notches light up, tiles fade.
   - Modes (Word Builder's levels), each limited to the words that have both a picture (LG.art.pic) and a recorded word clip:
     3-letter words (CVC), Blends (fr, st, ck, sh, ch...), Vowel teams (ee, oa, oo, ai, ea, ow, ou), Long words (5 to 8 letters).
   - Item key: the word. Ollie says only the game name and the mode name (instructions) and the word itself (a sound she must hear:
     it is spoken even when the child reads the questions herself; spelling it, not reading it, is the drill).
   Saved on the player: p.arcade.wr = { last: { mode, easy }, music, best, rounds, facts: { word: stats }, ghost }. */
(function (LG) {
  const AB = LG.arcade, art = LG.art;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------------- words ---------------- */
  const WORDS = {
    cvc: 'bag bat bed bug bun bus can cap cat cup dog fan fox hat hen jet log map mop net pan pen pig rug sun ten top tub van wig',
    blend: 'flag frog star snake plate clock truck gift nest tent milk sock duck fish chair',
    team: 'bee tree key boat goat moon spoon nail snail pear bear cow mouse house',
    long: 'apple donut pizza guitar teapot turtle cupcake sailboat',
  };
  const MODES = [
    { id: 'cvc', label: '3-letter words', sym: 'cat', color: ['#2fbf71', '#1d8f50'] },
    { id: 'blend', label: 'Blends', sym: 'frog', color: ['#2f9bff', '#1c6fd0'] },
    { id: 'team', label: 'Vowel teams', sym: 'boat', color: ['#ff7a1a', '#d0560a'] },
    { id: 'long', label: 'Long words', sym: 'apple', color: ['#e0459b', '#b02a74'] },
  ];
  const MODE_IDS = MODES.map(m => m.id);
  const DISTRACT = { cvc: 2, blend: 3, team: 3, long: 4 };   // how many wrong letters join the word's letters (none with Easy)
  /* New spoken lines (tools/new-clips/wr.json): the game's name and one line per mode. */
  const NEW = { new_wr_title: 'Spell Race!', new_wr_cvc: 'Three-letter words!', new_wr_blend: 'Blends!', new_wr_team: "Let's spell words with vowel teams!", new_wr_long: 'Long words!' };
  const line = k => ({ k: 'new_wr_' + k, t: NEW['new_wr_' + k] });

  /* the word's recorded clip: Word Builder's own lookup order */
  const PRE = ['wb_w_', 'name_', 'rw_', 'sw_w_', 'w_'];
  const clipOf = w => { const a = LG.audioPack || {}; for (const p of PRE) if (a[p + w]) return p + w; return null; };
  const picOf = w => { try { return art.pic(w) || ''; } catch (e) { return ''; } };
  const memo = {};
  /* every word of a mode that has a picture and a clip */
  const pool = mode => memo[mode] || (memo[mode] = WORDS[MODE_IDS.includes(mode) ? mode : 'cvc'].split(' ').filter(w => clipOf(w) && picOf(w)));

  /* Distractor letters: first the letters a child is likely to mix up with the word's own (b/d/p, m/n, vowels...), then common
     letters. Never a letter of the word (so a distractor is never right anywhere), no repeats, and never the sound twin c/k of a letter in
     the word (she could not tell "kat" from "cat" by ear). No q or x. */
  const NEAR = { a: 'eou', e: 'aio', i: 'eau', o: 'aue', u: 'oai', y: 'ie', b: 'dp', d: 'bt', p: 'bd', t: 'df', g: 'dp', c: 'os', k: 'ht', s: 'zf',
    f: 'vt', v: 'fw', w: 'vm', m: 'nw', n: 'mh', h: 'nk', j: 'gy', l: 'ti', r: 'wn', z: 'sv', x: 'sz', q: 'gp' };
  const COMMON = 'abdefghilmnoprstuw'.split('');
  const TWIN = { c: 'k', k: 'c' };
  function distractors(word, n, r = Math.random) {
    const have = new Set(word.split('')), ban = new Set(['q', 'x']); word.split('').forEach(c => { if (TWIN[c]) ban.add(TWIN[c]); });
    const near = shuffle(Array.from(new Set(word.split('').map(c => NEAR[c] || '').join('').split('').filter(Boolean))), r);
    const out = [];
    for (const c of near.concat(shuffle(COMMON, r))) { if (out.length >= n) break; if (!have.has(c) && !ban.has(c) && !out.includes(c)) out.push(c); }
    return out;
  }
  /* the tiles: the word's letters (a repeated letter twice) plus the distractors, shuffled so the word never reads in order */
  function tilesFor(word, n, r = Math.random) {
    const base = word.split('').concat(distractors(word, n, r));
    let t = shuffle(base, r);
    for (let k = 0; k < 20 && t.join('').includes(word); k++) t = shuffle(base, r);
    if (t.join('').includes(word)) t = t.slice(1).concat(t[0]);   // a last resort: rotate it apart
    return t;
  }
  const mkItem = (word, mode, easy, r) => ({ key: word, word, answer: word, input: 'custom', prompt: '', mode, clip: clipOf(word), tiles: tilesFor(word, easy ? 0 : DISTRACT[mode] || 2, r) });

  /* fair speed points: the speed-bonus window grows with the word (set on the game's own T for the word on screen) */
  let GT = null;
  const bonusMsFor = word => 2000 + 1000 * word.length;
  function setT(f) {
    if (!GT || !f || !f.word) return;
    GT.bonusMs = bonusMsFor(f.word); GT.fast = Math.round(GT.bonusMs * 0.6); GT.slow = GT.bonusMs;
    GT.reveal = 1000 + 110 * f.word.length;   // a slip: long enough to show the spelling letter by letter and say it
  }

  /* ---------------- one round ---------------- */
  function clean(c) {
    c = Object.assign({ mode: 'cvc', easy: false }, c || {});
    if (!MODE_IDS.includes(c.mode)) c.mode = 'cvc';
    c.easy = !!c.easy; return c;
  }
  function begin(R) { R.list = pool(R.cfg.mode).map(w => ({ key: w, word: w })); }
  function makeItem(ctx) {
    const R = ctx.R, f = ctx.pick(R.list || pool(R.cfg.mode).map(w => ({ key: w, word: w })));
    const it = mkItem(f.word, R.cfg.mode, R.cfg.easy, ctx.r); setT(it); return it;
  }

  /* ---------------- sounds ---------------- */
  const wordPart = f => ({ k: f.clip || clipOf(f.word) || 'wb_w_' + f.word, t: f.word, hear: true });
  const say = f => { try { if (LG.audio && LG.audio.say && f) return LG.audio.say([wordPart(f)]); } catch (e) {} return null; };

  /* ---------------- the scene: the track with Ollie's race car, the picture, the slots, the tiles ---------------- */
  const V = { tag: -1, f: null, pos: 0, used: [], taps: '', miss: 0, slotMiss: 0, power: 1, mood: 'happy', fx: { parts: 0 }, flies: 0, said: [] };
  const MAX_PARTS = 24, SPARK = ['#ffd93d', '#ff4fa3', '#4dd4ff', '#9be15d', '#ff9f43', '#b79bff'];
  function reset(R) { V.tag = R.total; V.f = R.f; V.pos = 0; V.used = R.f ? R.f.tiles.map(() => false) : []; V.taps = ''; V.miss = 0; V.slotMiss = 0; V.mood = 'happy'; V.fx = { parts: 0 }; }
  const sync = R => { if (V.tag !== R.total || V.f !== R.f) reset(R); };
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" fill="#fff"/></svg>';
  /* Ollie's race car, side view: Ollie in the cockpit (art.mascot), a red body with a white stripe, a spoiler, two wheels and an exhaust flame */
  function carSVG(mood) {
    const pilot = art.mascot(mood).replace(/<svg class="art mascot"/, '<svg class="wr-pilot" x="50" y="-2" width="50" height="51"');
    return art.mk(`<g class="wr-flamew"><g class="wr-flame"><path class="ns" d="M14 60q-18 4-16 9q-2 5 16 9z" fill="#ff9f43"/><path class="ns" d="M14 64q-9 2-8 5q-1 3 8 5z" fill="#ffd93d"/></g></g>
      <path d="M14 34h20v8H18z" fill="#ffd93d"/><path d="M24 42v8" fill="none"/>
      ${pilot}
      <path d="M10 72q0-18 18-20l22-2q6-6 14-6h28q8 0 14 6l26 4q18 4 18 18v4q0 6-6 6H16q-6 0-6-6z" fill="#ff5a5f"/>
      <path d="M22 64h118" fill="none" stroke="#fff" stroke-width="5"/><circle cx="80" cy="68" r="9" fill="#fff"/><circle class="ns" cx="80" cy="68" r="4" fill="#ffd93d"/>
      <path d="M104 50l8-14" fill="none" stroke="#c9ecff" stroke-width="5"/>
      <g class="wr-wheel"><circle cx="40" cy="82" r="13" fill="#3b2f63"/><circle class="ns" cx="40" cy="82" r="5.5" fill="#c9c4e0"/><path d="M40 71v5" fill="none" stroke="#c9c4e0"/></g>
      <g class="wr-wheel"><circle cx="126" cy="82" r="13" fill="#3b2f63"/><circle class="ns" cx="126" cy="82" r="5.5" fill="#c9c4e0"/><path d="M126 71v5" fill="none" stroke="#c9c4e0"/></g>`, '-6 -4 170 102', 'art wr-carart');
  }
  /* the checkered flag on its pole, at the finish line */
  const FLAG = art.mk(`<rect x="2" y="4" width="5" height="92" rx="2" fill="#c9c4e0"/><g class="wr-cloth">${[0, 1, 2, 3].map(x => [0, 1, 2].map(y => `<rect class="ns" x="${7 + x * 11}" y="${6 + y * 11}" width="11" height="11" fill="${(x + y) % 2 ? '#3b2f63' : '#fff'}"/>`).join('')).join('')}<rect x="7" y="6" width="44" height="33" fill="none"/></g>`, '0 0 56 100', 'art wr-flagart');
  function carHTML(cls) { return `<div class="wr-car wr-pw${V.power} ${cls || ''}" id="wr-car">${carSVG(V.mood)}<span class="wr-puff"><i></i><i></i><i></i></span></div>`; }
  function trackHTML(R, n, enter) {
    const notches = Array.from({ length: n }, (_, k) => `<i class="wr-notch ${k < V.pos ? 'wr-on' : ''}" id="wr-n${k}" style="--k:${((k + 1) / n).toFixed(3)}"></i>`).join('');
    const b = R.f ? AB.speedBonus(Math.max(0, (R.paused || Date.now()) - R.shown), GT || AB.T) : 0;
    return `<div class="wr-track" id="wr-track" style="--p:${n ? (V.pos / n).toFixed(3) : 0}" aria-hidden="true">
      <div class="wr-road"><i class="wr-dash"></i>${notches}<i class="wr-line"></i></div>
      <div class="wr-flag" id="wr-flag">${FLAG}</div>${carHTML(enter && !reduced() ? 'wr-in' : '')}
      <div class="wr-burst" id="wr-burst"></div>${R.f ? `<span class="wr-bonus ${b ? '' : 'wr-zero'}" id="wr-bonus">+${b}</span>` : ''}</div>`;
  }
  const slotsHTML = f => `<div class="wr-slots" id="wr-slots" style="--n:${f.word.length}">${f.word.split('').map((c, i) => `<span class="wr-slot ${i < V.pos ? 'wr-on' : i === V.pos ? 'wr-cur' : ''}" id="wr-s${i}">${i < V.pos ? esc(c) : ''}</span>`).join('')}</div>`;
  const tilesHTML = f => `<div class="wr-tiles" id="wr-tiles" role="group" aria-label="Letters">${f.tiles.map((c, i) => `<button class="wr-tile ${V.used[i] ? 'wr-used' : ''}" id="wr-t${i}" data-act="wr-tile" data-i="${i}" aria-label="${esc(c)}"${V.used[i] ? ' disabled' : ''}>${esc(c)}</button>`).join('')}</div>`;
  function sceneHTML(R, cd, enter) {
    const f = !cd && R.f;
    if (f) sync(R); else { V.mood = 'happy'; V.power = 1; }   // the countdown: a fresh car at the start
    const n = f ? f.word.length : 0;
    return `${trackHTML(R, n, enter)}
      <div class="wr-main">${f ? `<button class="wr-card" data-act="wr-hear" aria-label="Hear the word again">${picOf(f.word)}<span class="wr-spk">${SPK}</span></button>${slotsHTML(f)}` : '<div class="wr-card wr-wait"></div>'}</div>
      ${f ? tilesHTML(f) : '<div class="wr-tiles"></div>'}<div class="wr-fly" id="wr-fly" aria-hidden="true"></div>`;
  }
  function redraw(R, enter) { const s = $('#wr-scene'); if (s) s.innerHTML = sceneHTML(R, false, enter); }
  const setP = (n) => { const t = $('#wr-track'); if (t && t.style && t.style.setProperty) t.style.setProperty('--p', n); };
  function setMood(m) { if (V.mood === m) return; V.mood = m; const c = $('#wr-car'); if (c) c.innerHTML = carSVG(m) + '<span class="wr-puff"><i></i><i></i><i></i></span>'; }
  function setPower(ctx, m) {
    const c = $('#wr-car');
    if (c && c.classList) { ['wr-pw1', 'wr-pw2', 'wr-pw3', 'wr-pw4'].forEach(x => c.classList.remove(x)); c.classList.add('wr-pw' + m); }
    if (m < V.power && V.power > 1) ctx.bump('#wr-car', 'wr-sput');
    V.power = m;
  }
  /* a right letter flies from its tile into its slot (not with reduce motion); removed when it lands */
  function fly(ctx, i, at, c) {
    if (reduced()) return;
    const host = $('#wr-fly'), sc = $('#wr-scene'), t = $('#wr-t' + i), s = $('#wr-s' + at);
    if (!host || !sc || !t || !s || !host.appendChild || !sc.getBoundingClientRect || !t.getBoundingClientRect || !s.getBoundingClientRect) return;
    const o = sc.getBoundingClientRect(), a = t.getBoundingClientRect(), b = s.getBoundingClientRect();
    const d = document.createElement('span'); d.className = 'wr-flyl'; d.textContent = c;
    d.style.left = Math.round(a.left - o.left) + 'px'; d.style.top = Math.round(a.top - o.top) + 'px'; d.style.width = Math.round(a.width) + 'px'; d.style.height = Math.round(a.height) + 'px';
    if (d.style.setProperty) { d.style.setProperty('--dx', Math.round(b.left + b.width / 2 - a.left - a.width / 2) + 'px'); d.style.setProperty('--dy', Math.round(b.top + b.height / 2 - a.top - a.height / 2) + 'px'); }
    host.appendChild(d); V.flies++;
    ctx.later(() => { V.flies = Math.max(0, V.flies - 1); if (d.remove) d.remove(); }, 320);
  }
  function placed(ctx, i, at, c) {
    const f = ctx.R.f, n = f.word.length;
    const t = $('#wr-t' + i); if (t) { if (t.classList) t.classList.add('wr-used'); t.disabled = true; }
    document.querySelectorAll('.wr-tile.wr-hint').forEach(e => e.classList.remove('wr-hint'));
    fly(ctx, i, at, c);
    const s = $('#wr-s' + at); if (s) { s.textContent = c; if (s.classList) { s.classList.remove('wr-cur'); s.classList.add('wr-on'); } }
    const nx = $('#wr-s' + (at + 1)); if (nx && nx.classList) nx.classList.add('wr-cur');
    const nt = $('#wr-n' + at); if (nt && nt.classList) nt.classList.add('wr-on');
    setP((V.pos / n).toFixed(3)); ctx.bump('#wr-car', 'wr-go');
    ctx.play('coin', 0.35);
  }
  function bounce(ctx, i, want) {
    ctx.bump('#wr-t' + i, 'wr-no'); ctx.bump('#wr-car', 'wr-hic'); ctx.play('wrong', 0.25);
    if (V.slotMiss >= 2) {   // two slips on one slot: the right tile glows
      const f = ctx.R.f, j = f.tiles.findIndex((c, k) => c === want && !V.used[k]);
      const e = $('#wr-t' + j); if (e && e.classList) e.classList.add('wr-hint');
    }
  }
  /* a tap on tile i: checked at once against the next slot. Returns { ok } or, when the word is finished, the engine's answer. */
  function tapTile(i) {
    const R = AB.round; if (!R || R.game !== 'wr' || AB.view !== 'play' || R.busy || R.over || !R.f) return null;
    sync(R);
    const f = R.f, ctx = R.ctx; i = +i;
    if (!(i >= 0 && i < f.tiles.length) || V.used[i] || V.pos >= f.word.length) return null;
    const c = f.tiles[i], want = f.word[V.pos];
    V.taps += c;
    if (c !== want) { V.miss++; V.slotMiss++; bounce(ctx, i, want); return { ok: false, letter: c }; }
    V.used[i] = true; const at = V.pos++; V.slotMiss = 0;
    placed(ctx, i, at, c);
    if (V.pos < f.word.length) return { ok: true, letter: c };
    return { ok: true, letter: c, done: true, res: ctx.answer(V.taps) };   // exactly the word when no letter was wrong
  }
  function burst(ctx) {
    const rm = reduced(), n = rm ? 0 : Math.min(MAX_PARTS, 14 + 2 * AB.multFor(ctx.R.streak));
    V.fx = { parts: n };
    const b = $('#wr-burst'); if (!b) return;
    b.innerHTML = Array.from({ length: n }, (_, k) => `<b style="--a:${Math.round(k * 360 / n + (k % 2) * 11)}deg;--r:${(6 + (k * 7) % 8)}vmin;--c:${SPARK[k % 6]}"></b>`).join('');
  }
  const scene = {
    stageCls: 'wr-stage', away: 600,
    render(ctx, o) { return `<div class="wr-scene" id="wr-scene">${sceneHTML(ctx.R, o.cd, false)}</div>`; },
    onStart(ctx) { reset(ctx.R); setT(ctx.R.f); V.power = 1; V.flies = 0; const R = ctx.R; ctx.later(() => { if (AB.round === R && R.f && !R.over) say(R.f); }, 650); },   // after "Ready, set, go!" has finished
    onItem(ctx) { const R = ctx.R; reset(R); setT(R.f); redraw(R, true); say(R.f); },
    onRight(ctx, res) {
      const sl = $('#wr-slots'); if (sl && sl.classList) sl.classList.add('wr-ok');
      setP(1); ctx.bump('#wr-car', 'wr-zoom'); ctx.bump('#wr-flag', 'wr-wave'); setMood('cheer'); burst(ctx);
      say(res.f);
      return {};
    },
    onWrong(ctx, res) {   // the car sputters; the right spelling shows letter by letter and is said
      const f = res.f, sl = $('#wr-slots');
      if (sl) { sl.innerHTML = f.word.split('').map((c, i) => `<span class="wr-slot wr-fix" style="--i:${i}">${esc(c)}</span>`).join(''); if (sl.classList) sl.classList.add('wr-fix'); }
      ctx.bump('#wr-car', 'wr-sput'); setMood('think'); V.fx = { parts: 0 };
      say(f);
    },
    onWave: ctx => ctx.bump('#wr-car', 'wr-boost'),
    onMult: (ctx, m) => setPower(ctx, m),
    /* the bonus chip: the real speed bonus this word would get now */
    tick(ctx, now) {
      const b = AB.speedBonus(now - ctx.R.shown, GT || AB.T), c = $('#wr-bonus');
      if (c && c.textContent !== '+' + b) { c.textContent = '+' + b; if (c.classList) c.classList.toggle('wr-zero', !b); }
    },
    onResume(ctx) { redraw(ctx.R, false); },
    endIcons: R => `<span class="wr-endflag" aria-hidden="true">${FLAG}</span>`,
  };

  /* ---------------- the selector: sample pictures of the mode, and Easy (only the word's letters) ---------------- */
  function rangeHTML(c) {
    const ws = pool(c.mode).slice(0, 4);
    return `<div class="wr-menu"><div class="wr-ex" aria-hidden="true">${ws.map(w => `<span class="wr-expic">${picOf(w)}</span>`).join('')}</div>
      <button class="ab-easy wr-easy ${c.easy ? 'wr-on' : ''}" data-act="wr-easy" aria-pressed="${c.easy}"><i></i>Easy: only the word's letters</button></div>`;
  }
  function onAct(act, el, api) {
    if (act === 'wr-easy') { api.cfg.easy = !api.cfg.easy; api.redraw(); return; }
    if (act === 'wr-tile') { tapTile(el && el.dataset ? el.dataset.i : -1); return; }
    if (act === 'wr-hear') { const R = AB.round; if (R && R.game === 'wr' && AB.view === 'play' && R.f) say(R.f); }
  }
  /* a keyboard works too: a letter key taps the first unused tile with that letter (other keys are ignored) */
  function onKey(e) {
    const R = AB.round; if (!R || R.game !== 'wr' || AB.view !== 'play' || !LG.app || LG.app.screen !== 'ab' || !R.f || R.busy) return null;
    const k = String(e.key || ''); if (!/^[a-zA-Z]$/.test(k) || e.ctrlKey || e.metaKey || e.altKey) return null;
    sync(R); const i = R.f.tiles.findIndex((c, j) => c === k.toLowerCase() && !V.used[j]); if (i < 0) return null;
    if (e.preventDefault) e.preventDefault();
    return tapTile(i);
  }
  document.addEventListener('keydown', onKey);

  const labelOf = c => (MODES.find(m => m.id === c.mode) || MODES[0]).label + (c.easy ? ' (easy)' : '');
  const ICON = art.mk(`<rect x="10" y="8" width="36" height="36" rx="9" fill="#ffd93d"/><text class="ns" x="28" y="36" font-size="28" font-weight="700" fill="#3b2f63" text-anchor="middle" font-family="Kid Reader,sans-serif">a</text>
    <rect x="54" y="8" width="36" height="36" rx="9" fill="#4dd4ff"/><text class="ns" x="72" y="36" font-size="28" font-weight="700" fill="#3b2f63" text-anchor="middle" font-family="Kid Reader,sans-serif">b</text>
    <path d="M8 78q0-12 12-13l14-2q5-6 12-6h14q7 0 11 6l16 3q10 2 10 12v3q0 4-4 4H12q-4 0-4-4z" fill="#ff5a5f"/>
    <circle cx="28" cy="86" r="8" fill="#3b2f63"/><circle cx="76" cy="86" r="8" fill="#3b2f63"/>`);

  const g = AB.register({
    id: 'wr', name: 'Spell Race', icon: ICON, color: ['#2fbf71', '#1c6fd0'],
    modes: MODES, clean, label: c => labelOf(c), rec: c => ({ mode: c.mode, e: c.easy ? 1 : 0, k: labelOf(c) }), rangeHTML, onAct,
    begin, makeItem, input: 'custom', easy: true,
    rightLabel: 'Words right', menuIcon: '<b class="wr-mi">abc</b>',
    lines: { title: line('title'), mode: c => line(c.mode) },
    T: { rightPause: 800, reveal: 1500 },
    scene,
  });
  GT = g.T;

  LG.wr = { WORDS, MODES, NEW, DISTRACT, NEAR, pool, clipOf, picOf, distractors, tilesFor, mkItem, bonusMsFor, setT, clean, tapTile, onKey, carSVG, wordPart,
    get state() { return V; }, get T() { return GT; } };
})(window.LG = window.LG || {});

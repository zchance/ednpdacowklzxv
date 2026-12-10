/* Spell Race (games/js/games/wr.js, game wr): registration and modes; thousands of words per mode (one right spelling, distractor letters
   wrong and unique, words in range, stable keys); fair speed points; a round on the screen through the engine (live letter checks, a
   clean word, a word with a slip, Easy, the picture's speaker, the keyboard, taps while busy); reduce motion; audio keys; class prefixes.
   Run: node tools/t-wr.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const plain = x => JSON.parse(JSON.stringify(x));
const root = path.join(__dirname, '..', 'games');
const FILE = path.join(root, 'js', 'games', 'wr.js'), CSS = fs.readFileSync(path.join(root, 'css', 'wr.css'), 'utf8'), SRC = fs.readFileSync(FILE, 'utf8');

(async () => {
  const h = boot(), { LG, S } = h, A = LG.arcade;
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  h.load(FILE);
  const W = LG.wr, AP = LG.audioPack;
  let seed = 7; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const app = () => h.doc.getElementById('app').innerHTML;
  const count = (s, re) => (s.match(re) || []).length;

  /* 1. registration and modes */
  const g = A.game('wr');
  ok(g && g.name === 'Spell Race' && A.games().map(x => x.id).includes('wr'), 'Spell Race registers with the arcade');
  assert.deepStrictEqual(plain(g.modes.map(m => m.id)), ['cvc', 'blend', 'team', 'long'], 'four modes, easy to harder');
  ok(g.modes.every(m => m.label && m.sym && m.color), 'each mode has a label, a sample word and colours');
  ok(g.input === 'custom' && g.easy === true, 'custom input (letter tiles); Easy is offered');
  const keys = new Set(['cvc', 'blend', 'team', 'long'].flatMap(mode => [false, true].map(easy => A.bestKey('wr', { mode, easy }))));
  ok(keys.size === 8, 'each mode, and its Easy, has its own best score');
  ok(A.clean('wr', { mode: 'nope', easy: 1 }).mode === 'cvc' && A.clean('wr', { mode: 'nope', easy: 1 }).easy === true, 'a bad saved mode is cleaned; Easy stays a boolean');
  ok(/Blends/.test(A.labelOf('wr', { mode: 'blend', easy: true })) && /easy/.test(A.labelOf('wr', { mode: 'blend', easy: true })), 'a label for the end screen and the grown-up card');

  /* 2. the word lists: only words with a picture and a recorded word clip; each mode's words fit the mode */
  const pools = {};
  for (const m of g.modes.map(x => x.id)) {
    const ws = W.pool(m); pools[m] = ws;
    ok(ws.length >= 8, `${m}: ${ws.length} words`);
    ok(ws.length === W.WORDS[m].split(' ').length, `${m}: every listed word has a picture and a clip`);
    ws.forEach(w => { ok(W.picOf(w).includes('<svg') && AP[W.clipOf(w)] && /^(wb_w_|name_|rw_|sw_w_|w_)/.test(W.clipOf(w)), `${w}: a picture and a recorded clip (${W.clipOf(w)})`); ok(/^[a-z]+$/.test(w), w + ': lower-case letters'); });
    ok(new Set(ws).size === ws.length, m + ': no word twice');
  }
  const CVC = w => w.length === 3 && !/[aeiou]/.test(w[0]) && /[aeiou]/.test(w[1]) && !/[aeiou]/.test(w[2]);
  ok(pools.cvc.every(CVC), '3-letter words: consonant, vowel, consonant');
  ok(pools.blend.every(w => /^(bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|sl|sm|sn|sp|st|sw|tr|tw|sk|ch|sh|th)|(ck|sh|ch|th|st|nt|lk|ft|ng|nd|mp)$/.test(w)), 'Blends: each word starts or ends with a blend or digraph');
  ok(pools.team.every(w => /ee|ea|oa|oo|ai|ay|ey|ow|ou|oy/.test(w)), 'Vowel teams: each word has a vowel team');
  ok(pools.long.every(w => w.length >= 5) && Math.min(...pools.long.map(w => w.length)) >= 5, 'Long words: 5 letters or more');
  ok(pools.long.some(w => /(.)\1/.test(w)), 'long words include doubled letters (apple, pizza): duplicate tiles are handled');

  /* 3. thousands of items per mode: one right spelling, distractors wrong and unique, words in range, keys stable */
  const tally = (s) => { const t = {}; for (const c of s) t[c] = (t[c] || 0) + 1; return t; };
  for (const mode of Object.keys(pools)) for (const easy of [false, true]) {
    const R = A.newRound('wr', { mode, easy }, p, 0, rand); let now = 0, n = 0; const came = new Set();
    ok(R.key === mode + (easy ? ':easy' : ''), 'the round\'s best key');
    for (let i = 0; i < 2500; i++) {
      const f = A.nextItem(R, now); n++; came.add(f.word);
      assert.ok(f.key === f.word && f.answer === f.word && f.input === 'custom', 'key, answer and word are the same');
      assert.ok(pools[mode].includes(f.word), `${f.word} is a ${mode} word`);
      const t = tally(f.tiles), w = tally(f.word), extra = [];
      Object.keys(w).forEach(c => assert.ok(t[c] >= w[c], `${f.word}: every letter of the word is on a tile (${f.tiles.join('')})`));
      Object.keys(t).forEach(c => { const k = t[c] - (w[c] || 0); for (let j = 0; j < k; j++) extra.push(c); });
      assert.strictEqual(extra.length, easy ? 0 : W.DISTRACT[mode], `${f.word}: ${easy ? 'no' : W.DISTRACT[mode]} distractor letters`);
      assert.ok(extra.every(c => !f.word.includes(c)), `${f.word}: a distractor is never a letter of the word (${extra})`);
      assert.ok(new Set(extra).size === extra.length, `${f.word}: distractors are all different`);
      assert.ok(extra.every(c => /^[a-z]$/.test(c) && c !== 'q' && c !== 'x' && !(c === 'k' && f.word.includes('c')) && !(c === 'c' && f.word.includes('k'))), `${f.word}: no q, x, or c/k sound twin (${extra})`);
      assert.ok(!f.tiles.join('').includes(f.word), `${f.word}: the tiles never read the word in order (${f.tiles.join('')})`);
      assert.ok(f.tiles.length >= 3 && f.tiles.length <= 12, 'at most 12 tiles');
      /* exactly one right answer: the word; any spelling with a distractor or a swapped letter is wrong */
      if (i % 50 === 0) {
        const R2 = A.newRound('wr', { mode, easy }, p, 0, rand); R2.f = f; R2.shown = 0;
        ok(A.answer(R2, f.word, 1000).ok, 'the word is right');
        R2.f = f; extra.forEach(c => { R2.f = f; assert.ok(!A.answer(R2, c + f.word.slice(1), 1000).ok, 'a distractor in a slot is wrong'); });
        const sw = f.word.split('').reverse().join(''); if (sw !== f.word) { R2.f = f; assert.ok(!A.answer(R2, sw, 1000).ok, 'the letters in another order are wrong'); }
        R2.f = f; assert.ok(!A.answer(R2, f.word[0] + 'z' + f.word.slice(1), 1000).ok, 'a word with a slip (an extra tap) is wrong');
      }
      now += 1500; A.answer(R, i % 7 === 3 ? f.word + 'x' : f.word, now);
    }
    ok(n === 2500, `${mode}${easy ? ' (easy)' : ''}: 2500 items checked`);
    ok(came.size === pools[mode].length && pools[mode].every(w => R.facts[w] && R.facts[w].n > 0), `${mode}: every word came up; stats kept by word`);
  }
  const a1 = W.mkItem('cat', 'cvc', false, rand), a2 = W.mkItem('cat', 'cvc', false, rand); ok(a1.key === 'cat' && a2.key === 'cat', 'keys are stable: the word');

  /* 4. fair speed points: the bonus window grows with the word; the same pace scores the same bonus for a short and a long word */
  {
    const T = W.T; W.setT({ word: 'cat' }); ok(T.bonusMs === 5000 && T.fast === 3000 && T.slow === 5000, 'cat: 5 s (the engine\'s usual window)');
    W.setT({ word: 'sailboat' }); ok(T.bonusMs === 10000 && T.fast === 6000, 'sailboat: 10 s');
    ok(A.speedBonus(2500, { bonusMs: W.bonusMsFor('cat'), bonus: 100 }) === A.speedBonus(5000, { bonusMs: W.bonusMsFor('sailboat'), bonus: 100 }), 'half the window: the same bonus for a short and a long word');
    const R = A.newRound('wr', { mode: 'long' }, p, 0, rand); const f = A.nextItem(R, 0); W.setT(f);
    const r = A.answer(R, f.word, W.bonusMsFor(f.word) / 2); ok(r.ok && r.pts === 100 + 50, 'the engine scores it with the word\'s window (100 + 50)');
  }

  /* 5. a round on the screen: the scene, live letter checks, a clean word, a word with a slip, the speaker, Easy, the keyboard */
  const made = []; A._mk = url => { made.push(url); return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; }; A.snd.bad = {};
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  const fake = {}, appended = [];
  const fresh = () => { const s = new Set(); return { innerHTML: '', outerHTML: '', textContent: '', className: '', disabled: false, style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0,
    classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) },
    appendChild: e => appended.push(e), getBoundingClientRect: () => ({ left: 10, top: 20, width: 60, height: 60 }) }; };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  const tap = i => A.onClick({ target: { closest: () => ({ dataset: { act: 'wr-tile', i: String(i) } }) } });
  const rightIdx = (f, st) => f.tiles.findIndex((c, j) => c === f.word[st.pos] && !st.used[j]);
  const wrongIdx = (f, st) => f.tiles.findIndex((c, j) => c !== f.word[st.pos] && !st.used[j]);
  const saidWord = w => said.filter(x => x.parts.some(q => q.t === w && q.hear && AP[q.k])).length;
  const start = async cfg => { reset(); p.arcade.wr.last = A.clean('wr', cfg); A.open('wr'); A.startRound(); return A.round; };
  h.doc.body.classList.remove('rm');
  A.rec(p, 'wr');
  {
    h.setNow(Date.parse('2026-12-01T11:00:00'));
    A.open('wr'); const menu = app();
    ok(/data-act="wr-easy"/.test(menu) && /Easy: only the word's letters/.test(menu) && count(menu, /class="wr-expic"/g) === 4, 'the selector: sample pictures of the mode and its own Easy switch');
    A.onClick({ target: { closest: () => ({ dataset: { act: 'wr-easy' } }) } }); ok(p.arcade.wr.last.easy === true, 'the Easy switch works'); A.onClick({ target: { closest: () => ({ dataset: { act: 'wr-easy' } }) } }); ok(p.arcade.wr.last.easy === false, 'and back');
    ok(/\.g-wr \.ab-row \.ab-easy\s*\{\s*display:\s*none/.test(CSS), 'the engine\'s "pick from 4" switch is hidden for this game');
    const R = await start({ mode: 'cvc' });
    ok(A.view === 'count', 'Ready, set, go');
    const st = said.find(x => x.o && x.o.instr); ok(st && st.parts.some(q => q.k === 'new_wr_cvc'), 'Ollie says the mode name (an instruction)');
    tap(0); ok(R.total === 0, 'taps during the countdown do nothing');
    await h.flush(); ok(A.view === 'play' && R.f, 'the round is on');
    const html = app();
    ok(/class="ab ab-play g-wr[^"]*nopad/.test(html) && !/id="ab-pad"/.test(html), 'custom input: no number pad');
    ok(/id="wr-track"/.test(html) && /id="wr-car"/.test(html) && /class="wr-pilot"/.test(html) && /pip-eyes/.test(html) && /id="wr-flag"/.test(html), 'the track, Ollie in his race car, the checkered flag');
    ok(/data-act="wr-hear"/.test(html) && /class="wr-card"[\s\S]*?<svg/.test(html), 'the picture (tap it to hear the word)');
    ok(count(html, /class="wr-slot /g) === R.f.word.length && count(html, /data-act="wr-tile"/g) === R.f.tiles.length && R.f.tiles.length === 5, 'one slot per letter; 3 letters + 2 distractors as tiles');
    ok(count(html, /class="wr-notch /g) === R.f.word.length, 'one notch on the track per letter');
    ok(!html.includes('>' + R.f.word + '<'), 'the word itself is never printed before it is spelled');
    ok(saidWord(R.f.word) === 1, 'Ollie says the word when it appears');
    const n0 = saidWord(R.f.word); A.onClick({ target: { closest: () => ({ dataset: { act: 'wr-hear' } }) } }); ok(saidWord(R.f.word) === n0 + 1 && R.total === 0, 'tapping the picture says it again (not an answer)');

    /* a clean word: every letter right, the car moves a notch per letter, then zooms over the finish line */
    let f = R.f; const s = W.state; const sc0 = R.score;
    for (let k = 0; k < f.word.length; k++) {
      const i = rightIdx(f, s); const before = appended.length; tap(i);
      if (k < f.word.length - 1) {
        ok(s.pos === k + 1 && fake['#wr-t' + i].classList.contains('wr-used') && fake['#wr-s' + k].textContent === f.word[k] && fake['#wr-s' + k].classList.contains('wr-on'), 'a right letter drops into its slot');
        ok(+fake['#wr-track'].style['--p'] === +((k + 1) / f.word.length).toFixed(3) && fake['#wr-car'].classList.contains('wr-go') && fake['#wr-n' + k].classList.contains('wr-on'), 'the car moves one notch');
        ok(appended.length === before + 1 && /wr-flyl/.test(appended[appended.length - 1].className), 'the letter flies from its tile to its slot');
        ok(R.total === 0, 'not an answer yet');
      }
    }
    ok(R.total === 1 && R.right === 1 && R.score > sc0, 'a clean word is right: the score moves');
    ok(fake['#wr-slots'].classList.contains('wr-ok') && fake['#wr-car'].classList.contains('wr-zoom') && fake['#wr-flag'].classList.contains('wr-wave'), 'right: the slots go green, the car zooms over the line, the flag flutters');
    const parts = count(fake['#wr-burst'].innerHTML, /<b /g); ok(parts > 0 && parts <= 24 && parts === s.fx.parts, `a confetti burst of ${parts} (at most 24)`);
    ok(saidWord(f.word) === 3, 'the word is said again');
    ok(made.some(u => /arcade\/right\.mp3$/.test(u)) && made.some(u => /arcade\/coin\.mp3$/.test(u)), 'the arcade sounds');
    ok(W.tapTile(0) === null, 'taps while the word is being cheered do nothing');
    await h.flush(); ok(R.f && R.f !== f && /id="wr-car"[^>]*/.test(fake['#wr-scene'].innerHTML) && /wr-in/.test(fake['#wr-scene'].innerHTML), 'the next word: the car comes in at the start');
    ok(saidWord(R.f.word) >= 1, 'and its word is said');

    /* a word with a slip: the wrong letter shakes and bounces back; the word counts as a miss; the right spelling shows letter by letter */
    reset(); f = R.f; const missKey = f.key, sc1 = R.score, right1 = R.right, x0 = (R.facts[f.key] || {}).x || 0;
    const wi = wrongIdx(f, s); tap(wi);
    ok(fake['#wr-t' + wi].classList.contains('wr-no') && !fake['#wr-t' + wi].classList.contains('wr-used') && s.pos === 0 && s.miss === 1, 'a wrong letter shakes and bounces back out');
    ok(R.total === 0 + 1 && fake['#wr-car'].classList.contains('wr-hic'), 'it is not an answer yet; the car hiccups');
    tap(wi); ok(s.slotMiss === 2 && fake['#wr-t' + rightIdx(f, s)].classList.contains('wr-hint'), 'two slips on one slot: the right tile glows');
    while (s.pos < f.word.length) tap(rightIdx(f, s));
    ok(R.total === 2 && R.right === right1 && R.score === sc1 && R.streak === 0, 'a word with a slip is a miss: no points, the streak resets');
    const fx = fake['#wr-slots'].innerHTML; ok(count(fx, /class="wr-slot wr-fix" style="--i:\d"/g) === f.word.length && fx.replace(/<[^>]+>/g, '') === f.word && fake['#wr-slots'].classList.contains('wr-fix'), 'wrong: the right spelling appears letter by letter');
    ok(fake['#wr-car'].classList.contains('wr-sput') && made.some(u => /arcade\/wrong\.mp3$/.test(u)), 'the car sputters');
    ok(saidWord(f.word) === 2, 'and the word is said');
    ok(R.facts[missKey].x === x0 + 1, 'the engine counts the miss for the word');
    const next = []; for (let k = 0; k < 4; k++) { await h.flush(); next.push(R.f.key); while (s.pos < R.f.word.length) tap(rightIdx(R.f, s)); }
    ok(next.includes(missKey) && next[0] !== missKey, 'the missed word comes back a few words later');

    /* the keyboard: a letter key taps a tile with that letter; others are ignored */
    await h.flush(); LG.app.screen = 'ab';
    reset(); f = R.f; const t0 = R.total; ok(W.onKey({ key: '1' }) === null && W.onKey({ key: 'Enter' }) === null, 'other keys are ignored');
    for (const c of f.word) W.onKey({ key: c.toUpperCase() });
    ok(R.total === t0 + 1 && R.right >= 1 && R.f === f && fake['#wr-slots'].classList.contains('wr-ok'), 'a word typed on a keyboard goes in the same way');
    await h.flush();

    /* a wave: the car pops a wheelie */
    while (R.right % 10 !== 9) { await h.flush(); while (s.pos < R.f.word.length) tap(rightIdx(R.f, s)); }
    await h.flush(); fake['#wr-car'] = fresh(); while (s.pos < R.f.word.length) tap(rightIdx(R.f, s));
    ok(/Wave \d!/.test(fake['#ab-wave'].innerHTML) && fake['#wr-car'].classList.contains('wr-boost'), 'a wave: the banner, and a wheelie');
    await h.flush(); A.stop();
  }
  /* Easy: only the word's letters; a letter in the wrong order still bounces back */
  {
    const R = await start({ mode: 'long', easy: true }); await h.flush();
    const f = R.f, s = W.state; ok(f.tiles.length === f.word.length && f.tiles.slice().sort().join('') === f.word.split('').sort().join(''), 'Easy: the tiles are the word\'s letters only');
    const wi = wrongIdx(f, s); ok(wi >= 0, 'a letter for a later slot is there'); tap(wi); ok(s.miss === 1 && s.pos === 0, 'a letter out of order bounces back');
    while (s.pos < f.word.length) tap(rightIdx(f, s)); ok(R.total === 1 && R.right === 0, 'and the word counts as a miss');
    await h.flush(); A.stop();
  }

  /* 6. reduce motion: no car travel, no flying letters, no confetti; fades in the CSS */
  {
    p.settings.reduceMotion = true; h.doc.body.classList.add('rm');
    const R = await start({ mode: 'blend' }); await h.flush();
    const s = W.state; let f = R.f; const n0 = appended.length;
    ok(!/wr-in/.test(app()), 'reduce motion: the car does not drive in');
    while (s.pos < f.word.length) tap(rightIdx(f, s));
    ok(appended.length === n0 && s.flies === 0, 'reduce motion: no flying letters ' + [appended.length, n0, s.flies]);
    ok(R.right === 1 && s.fx.parts === 0 && !/<b /.test(fake['#wr-burst'].innerHTML), 'reduce motion: no confetti');
    ok(!fake['#ab-sec'] || !fake['#ab-sec'].classList.contains('shake'), 'reduce motion: no shaking');
    await h.flush(); ok(!/wr-in/.test(fake['#wr-scene'].innerHTML), 'reduce motion: the next car does not drive in');
    ok(/body\.rm \.wr-car\s*\{\s*transform:\s*none\s*!important/.test(CSS), 'reduce motion: the car stays parked (CSS)');
    ok(/body\.rm \.wr-burst, body\.rm \.wr-fly, body\.rm \.wr-flyl\s*\{\s*display:\s*none/.test(CSS), 'reduce motion: nothing flies, no confetti (CSS)');
    ok(/body\.rm \.wr-tile\.wr-no\s*\{\s*animation:\s*wrNoFade/.test(CSS) && /@keyframes wrNoFade\s*\{[^}]*background[^}]*\}/.test(CSS) && !/@keyframes wrNoFade[^}]*transform/.test(CSS), 'reduce motion: a wrong tile only flashes (no shaking)');
    ok(/body\.rm \.wr-slots\.wr-fix \.wr-slot\s*\{\s*animation:\s*wrFade/.test(CSS) && !/@keyframes wrFade[^}]*transform/.test(CSS), 'reduce motion: the right spelling fades in');
    p.settings.reduceMotion = false; h.doc.body.classList.remove('rm'); A.stop();
  }

  /* 7. a whole round to the end screen */
  {
    const R = await start({ mode: 'team' }); await h.flush(); const s = W.state;
    for (let k = 0; k < 6; k++) { while (s.pos < R.f.word.length) tap(rightIdx(R.f, s)); await h.flush(); }
    h.setNow(R.end + 1); A.tick(); await h.flush();
    ok(A.view === 'end' && /Words right/.test(app()) && /class="wr-endflag"/.test(app()) && p.arcade.wr.best.team > 0, 'the end screen: words right, the best score saved');
    ok(p.arcade.wr.rounds.length >= 1 && p.arcade.wr.facts && Object.keys(p.arcade.wr.facts).length > 0, 'rounds and word stats saved in p.arcade.wr');
    A.stop();
  }

  /* 8. audio: every clip used exists; the new lines are listed with their exact words */
  {
    const clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'wr.json'), 'utf8'));
    assert.deepStrictEqual(clips, plain(W.NEW), 'tools/new-clips/wr.json lists every new line with its words');
    ok(Object.keys(clips).every(k => /^new_wr_/.test(k)), 'new lines are new_wr_*');
    ok(g.lines.title.k in clips && g.modes.every(m => clips[g.lines.mode({ mode: m.id }).k] === g.lines.mode({ mode: m.id }).t), 'the title and every mode line are in the json');
    Object.values(pools).flat().forEach(w => ok(AP[W.wordPart({ word: w }).k], 'the word clip exists: ' + W.wordPart({ word: w }).k));
    const used = [...SRC.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/play\('([a-z]+)'/g)].map(m => m[1]);
    ok(used.length && used.every(n => A.SND.includes(n)), 'only the engine\'s arcade sounds: ' + used.join(', '));
    ok(said.every(x => x.parts.every(q => !q.k || AP[q.k] || q.k in clips || /^(new_mb_|cel_|new_ab_)/.test(q.k) || (LG.tix && /^t/.test(q.k)))), 'everything said is a recorded clip or a listed new line');
  }

  /* 9. prefixes: every class and data-act of the game is wr-* (the shared ab-* and the art classes aside); QA-2: Ollie only */
  {
    const R0 = A.newRound('wr', { mode: 'long' }, p, 0, rand); A.nextItem(R0, 0);
    const html = g.scene.render(R0.ctx, { cd: false }) + g.rangeHTML(A.clean('wr', { mode: 'cvc', easy: true })) + g.icon + W.carSVG('cheer');
    const noArt = html.replace(/<svg class="art"[\s\S]*?<\/svg>/g, m => (/wr-/.test(m) ? m : ''));
    const cls = new Set([...noArt.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/).filter(Boolean)));
    const bad = [...cls].filter(c => !/^(wr-|ab-|pip-)/.test(c) && !['art', 'ns', 'mascot'].includes(c));
    assert.deepStrictEqual(bad, [], 'every class is wr-* (or shared ab-* / art): ' + bad.join(' '));
    const acts = [...SRC.matchAll(/data-act="([^"$]*)/g)].map(m => m[1]);
    ok(acts.length >= 3 && acts.every(a => /^wr-/.test(a)), 'every data-act is wr-*: ' + acts.join(' '));
    const sels = [...CSS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^}]*\}/g, '{}').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]);
    const badCss = [...new Set(sels)].filter(c => !/^(wr-|ab-)/.test(c) && !['g-wr', 'art', 'many', 'away', 'rm'].includes(c));
    assert.deepStrictEqual(badCss, [], 'every CSS class is wr-* (or the engine\'s): ' + badCss.join(' '));
    ok(!/[^-]\bid="(?!wr-)/.test(SRC.replace(/\/\*[\s\S]*?\*\//g, '')), 'every id is wr-*');
    ok(/art\.mascot\(/.test(SRC) && !/alien|teal/i.test(SRC.replace(/\/\*[\s\S]*?\*\//g, '')), 'QA-2: the driver is Ollie (art.mascot)');
    ok(!/\b(localStorage|LG\.store|LG\.tix|LG\.app\.nav)\b/.test(SRC), 'touches nothing shared but the engine, art and audio');
  }
  console.log(`t-wr: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

/* Word Whack (games/js/games/ww.js, arcade game ww): registration and modes, the word lists (the same as Sight Word Hopscotch, only words
   with a recorded clip), thousands of items per mode (one right card, look-alike distractors from the same list, never a word that sounds
   the same), stable keys, a round through the engine with custom taps (right bonks, wrong shrugs and the right card glows), the replay
   button, readSelf, reduce motion, audio keys and class prefixes.  Run: node tools/t-ww.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const plain = x => JSON.parse(JSON.stringify(x));
const root = path.join(__dirname, '..', 'games');
const FILE = path.join(root, 'js', 'games', 'ww.js'), CSS = path.join(root, 'css', 'ww.css');

(async () => {
  const h = boot(), { LG, S } = h, A = LG.arcade;
  h.load(FILE);
  const W = LG.ww, g = A.game('ww');
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'K', pronouns: 'she' }); S.setCurrent(p.id);
  let seed = 7; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const app = () => h.doc.getElementById('app').innerHTML;

  /* 1. registration and modes */
  ok(g && g.name === 'Word Whack' && A.games().map(x => x.id).includes('ww'), 'Word Whack is registered');
  assert.deepStrictEqual(plain(g.modes.map(m => m.id)), ['l1', 'l2', 'l3', 'l4', 'l5'], 'five modes, Level 1 to Level 5');
  ok(g.modes.every((m, i) => m.label === `Level ${i + 1} words` && m.sym === String(i + 1) && m.color), 'mode labels and colours');
  ok(g.input === 'custom' && g.easy === false, 'custom input (the moles), no Easy switch');
  ok(g.icon.includes('<svg'), 'an icon');
  g.modes.forEach(m => ok(A.bestKey('ww', { mode: m.id }) === m.id, 'its own best key: ' + m.id));
  ok(A.clean('ww', { mode: 'zz' }).mode === 'l1', 'a bad mode falls back to Level 1');
  ok(/Level 3 words \(1st grade\)/.test(A.labelOf('ww', { mode: 'l3' })), 'the end screen label names the grade');

  /* 2. the lists: the same as Sight Word Hopscotch, every word with a recorded clip */
  const SW = h.kit.games.sw.dbg.lists, map = { l1: SW.PP, l2: SW.PR, l3: SW.G1, l4: SW.G2, l5: SW.G3 };
  W.MODES.forEach(m => {
    assert.deepStrictEqual(W.LISTS[m].split(' ').slice().sort(), plain(map[m]).sort(), m + ' is the Hopscotch list');
    const ws = W.words(m); ok(ws.length === map[m].length && ws.length >= 40, `${m}: all ${ws.length} words have a clip`);
    ws.forEach(w => ok(LG.audioPack[W.clipOf(w).k], 'clip for ' + w));
  });
  ok(W.clipOf("don't").k === 'sw_w_dont' && W.clipOf('I').k === 'sw_w_i', 'clip keys like Hopscotch');
  const all = W.MODES.flatMap(m => W.words(m)); ok(new Set(all).size === all.length, 'no word in two levels');

  /* 3. thousands of items per mode: one right card, look-alikes from the same list, no sound-alikes, stable keys */
  const fl = (a, b) => a[0].toLowerCase() === b[0].toLowerCase();
  for (const m of W.MODES) {
    const ws = W.words(m), seen = new Set(); let near = 0, tot = 0, rnd = 0;
    for (const lv of [1, 2, 3]) {
      const R = A.newRound('ww', { mode: m }, p, 0, rand); R.level = lv;
      for (let i = 0; i < 1500; i++) {
        const f = A.nextItem(R, i);
        const n = lv >= 2 ? 4 : 3;
        ok(f.cards.length === n, `${n} moles at wave ${lv}`);
        ok(f.key === f.word && f.answer === f.word && f.input === 'custom', 'key and answer are the word');
        ok(f.cards.filter(c => c === f.word).length === 1, 'exactly one right card');
        ok(new Set(f.cards).size === n, 'cards unique');
        ok(f.cards.every(c => ws.includes(c)), 'every card from the same list');
        f.cards.forEach(c => { if (c !== f.word) { ok(!W.soundsLike(c, f.word), `${c} never beside ${f.word} (sounds the same)`); ok(g.check ? !g.check(f, c) : c !== f.answer, 'a distractor is wrong'); } });
        for (const c of f.cards) for (const d of f.cards) if (c !== d) ok(!W.soundsLike(c, d), 'no two cards sound the same');
        f.cards.forEach(c => { if (c !== f.word) { tot++; if (fl(c, f.word) || Math.abs(c.length - f.word.length) <= 1) near++; } });
        const o = ws[Math.floor(rand() * ws.length)]; if (o !== f.word && (fl(o, f.word) || Math.abs(o.length - f.word.length) <= 1)) rnd++;
        seen.add(f.key);
        A.answer(R, i % 5 ? f.word : f.cards.find(c => c !== f.word), i + 1); R.level = lv;
      }
    }
    ok(seen.size === ws.length, `${m}: every word comes up (${seen.size})`);
    ok(near / tot > 0.85 && near / tot > rnd / 4500 + 0.1, `${m}: distractors look alike (same first letter or length within 1: ${(100 * near / tot).toFixed(0)}% vs ${(100 * rnd / 4500).toFixed(0)}% by chance)`);
  }
  ok(W.soundsLike('to', 'two') && W.soundsLike('right', 'write') && !W.soundsLike('was', 'saw'), 'sound-alikes');
  { let saw = 0; for (let i = 0; i < 200; i++) if (W.distractors('was', W.words('l2'), 3, rand).includes('saw')) saw++; ok(saw > 150, 'was / saw: the mirror word is nearly always a card (' + saw + '/200)'); }
  { const R = A.newRound('ww', { mode: 'l1' }, p, 0, rand); for (let i = 0; i < 300; i++) { const f = A.nextItem(R, i); if (f.word === 'to') ok(!f.cards.includes('two'), 'to / two never together'); A.answer(R, f.word, i + 1); } }
  /* keys stable: the same word, the same key, round after round; missed words come back */
  { const R1 = A.newRound('ww', { mode: 'l2' }, p, 0, rand), R2 = A.newRound('ww', { mode: 'l2' }, p, 0, rand); ok(JSON.stringify(R1.list) === JSON.stringify(R2.list) && R1.list.every(x => x.key === x.word), 'stable keys'); }
  { const R = A.newRound('ww', { mode: 'l2' }, p, 0, rand); A.nextItem(R, 0); const miss = R.f.key, x0 = (R.facts[miss] || { x: 0 }).x; A.answer(R, R.f.cards.find(c => c !== R.f.word), 10);
    ok(R.facts[miss].x === x0 + 1, 'a miss is kept under the word'); const next = []; for (let i = 0; i < 4; i++) { A.nextItem(R, 20 + i); next.push(R.f.key); A.answer(R, R.f.word, 21 + i); } ok(next.includes(miss), 'a missed word comes back'); }

  /* 4. a round on the screen: custom taps, right (bonk) and wrong (shrug, glow), the replay button, readSelf, reduce motion */
  const made = []; A._mk = url => { made.push(url); return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; }; A.snd.bad = {};
  const fake = {}; const fresh = () => { const s = new Set(); return { innerHTML: '', outerHTML: '', textContent: '', className: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, getBoundingClientRect: () => ({ left: 10, top: 20, width: 120, height: 50 }) }; };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  const tap = (act, ds) => A.onClick({ target: { closest: () => ({ dataset: Object.assign({ act }, ds) }) } });
  const wordSaid = (w, from) => said.slice(from).some(x => !(x.o && x.o.instr) && x.parts.some(q => q.k === W.clipOf(w).k && !q.instr));
  {
    h.setNow(Date.parse('2026-12-01T11:00:00')); reset();
    tap('ab-open', { id: 'ww' }); ok(LG.app.screen === 'ab' && A.current === 'ww', 'the tile opens Word Whack');
    ok(said.some(x => x.parts.some(q => q.k === 'new_ww_title' && q.instr)), 'Ollie says the title line (an instruction)');
    const menu = app(); ok(/data-m="l5"/.test(menu) && /pre-primer words, like/.test(menu) && !/data-act="ab-easy"/.test(menu), 'the selector: five levels, a word sample, no Easy switch');
    tap('ab-mode', { m: 'l2' }); ok(p.arcade.ww.last.mode === 'l2', 'choose Level 2');
    A.startRound(); const st = said.find(x => x.o && x.o.instr && x.parts.some(q => q.k === 'new_ww_l2'));
    ok(st && st.parts.some(q => q.k === 'new_mb_ready'), 'the mode line and "Ready, set, go!" as an instruction');
    const s0 = said.length; await h.flush(); ok(A.view === 'play', 'the round is on');
    const R = A.round, html = app();
    ok(/class="ab ab-play g-ww[^"]*nopad/.test(html) && !/id="ab-pad"/.test(html), 'custom input: no pad');
    ok(/id="ww-ollie"/.test(html) && /class="art mascot"/.test(html) && /data-act="ww-say"/.test(html) && /id="ww-jar"/.test(html), 'Ollie (the owl), the replay bubble and the word jar');
    ok((html.match(/data-act="ww-tap"/g) || []).length === 3 && R.f.cards.every(c => html.includes(`data-v="${c.replace(/'/g, '&#39;')}"`)), 'three moles, each with its card');
    ok(wordSaid(R.f.word, s0), 'Ollie says the word (not an instruction)');
    /* replay */
    const s1 = said.length; tap('ww-say', {}); ok(wordSaid(R.f.word, s1), 'the replay bubble says it again'); ok(R.total === 0, 'replay costs nothing');
    /* readSelf: the word is still spoken, the instructions are quiet */
    p.settings.readSelf = true;
    ok(LG.audio.filter(said[said.length - 1].parts, said[said.length - 1].o).length === 1, 'readSelf: the word is still said');
    ok(LG.audio.filter(st.parts, st.o).length === 0, 'readSelf: the mode line and "Ready, set, go!" are quiet');
    p.settings.readSelf = false;
    /* right: a bonk with stars, the others duck, the card flies to the jar */
    let t = R.t0 + 800; h.setNow(t);
    const f1 = R.f, i1 = f1.cards.indexOf(f1.word); tap('ww-tap', { v: f1.word, i: String(i1) });
    ok(R.right === 1 && R.score > 0, 'a right tap scores');
    ok(fake['#ww-h' + i1].classList.contains('ww-bonk') && f1.cards.every((_, j) => j === i1 || fake['#ww-h' + j].classList.contains('ww-down')), 'the mole is bonked, the others duck');
    ok(A.fx.hit === i1 && A.fx.parts >= 1 && A.fx.parts <= 40 && A.fx.fly === 1 && /class="ww-fly"/.test(fake['#ww-fx'].innerHTML) && /<i /.test(fake['#ww-s' + i1].innerHTML), 'stars (at most 40 pieces) and the card flies to the jar');
    ok(made.some(u => /arcade\/right\.mp3$/.test(u)), 'the right sound');
    const s2 = said.length; await h.flush(); ok(R.f !== f1 && wordSaid(R.f.word, s2), 'the next word is said');
    ok(/id="ww-jn">1</.test(fake['#ww-jar'].innerHTML), 'the jar counts the word');
    /* wrong: that mole shrugs, the right card glows, the word is said again */
    t += 900; h.setNow(t); reset();
    const f2 = R.f, wi = f2.cards.findIndex(c => c !== f2.word), ri = f2.cards.indexOf(f2.word), s3 = said.length;
    tap('ww-tap', { v: f2.cards[wi], i: String(wi) });
    ok(R.total === 2 && R.right === 1 && R.streak === 0, 'a wrong tap is a miss');
    ok(fake['#ww-h' + wi].classList.contains('ww-shrug') && fake['#ww-h' + ri].classList.contains('ww-glow') && !fake['#ww-h' + ri].classList.contains('ww-down'), 'that mole shrugs, the right card glows');
    ok(A.fx.glow === ri && A.fx.parts === 0 && wordSaid(f2.word, s3), 'Ollie says the word again');
    tap('ww-tap', { v: f2.word, i: String(ri) }); ok(R.total === 2, 'no second answer while the right card glows');
    await h.flush();
    /* waves: from wave 2 a fourth hole opens */
    while (R.right < 10) { t += 700; h.setNow(t); tap('ww-tap', { v: R.f.word, i: '0' }); await h.flush(); }
    ok(R.level === 2 && /Wave 2!/.test(fake['#ab-wave'].innerHTML), 'wave 2');
    let four = false; for (let i = 0; i < 4; i++) { t += 700; h.setNow(t); if (R.f.cards.length === 4) four = true; tap('ww-tap', { v: R.f.word, i: '0' }); await h.flush(); }
    ok(four && /ww-n4/.test(fake['#ww-field'].className), 'four moles from wave 2');
    /* reduce motion: no stars, no flying card; the moles still bonk and shrug (as fades) */
    h.doc.body.classList.add('rm');
    for (let i = 0; i < 3; i++) { t += 700; h.setNow(t); reset(); const f = R.f, k = f.cards.indexOf(f.word); tap('ww-tap', { v: f.word, i: String(k) });
      ok(A.fx.parts === 0 && A.fx.fly === 0 && !/ww-fly/.test((fake['#ww-fx'] || {}).innerHTML || '') && !/<i /.test((fake['#ww-s' + k] || {}).innerHTML || '') && fake['#ww-h' + k].classList.contains('ww-bonk'), 'reduce motion: no stars, no flying card'); await h.flush(); }
    { t += 700; h.setNow(t); reset(); const f = R.f, w = f.cards.findIndex(c => c !== f.word); tap('ww-tap', { v: f.cards[w], i: String(w) }); ok(fake['#ww-h' + w].classList.contains('ww-shrug') && A.fx.parts === 0, 'reduce motion: a miss still shrugs (a fade)'); await h.flush(); }
    const css = fs.readFileSync(CSS, 'utf8');
    ok(/body\.rm \.ww-mallet, body\.rm \.ww-stars, body\.rm \.ww-fly, body\.rm \.ww-hee \{ display: none; \}/.test(css) && /body\.rm \.ww-pop \{ transform: none; animation: wwFadeIn/.test(css), 'reduce motion CSS: moles fade, nothing flies');
    h.doc.body.classList.remove('rm');
    /* the clock runs out: the end screen */
    h.setNow(R.end + 1); A.tick(); await h.flush();
    ok(A.view === 'end' && /Words right/.test(app()) && /ww-endjar/.test(app()), 'the end screen, with the word jar');
    ok(p.arcade.ww.best.l2 === R.score && p.arcade.ww.rounds.length === 1, 'best score saved under the mode');
    const card = A.parentCards(p); ok(/id="ww-card"/.test(card) && /Words missed most or slow/.test(card), 'the grown-up card');
    ok(LG.report.text(p).includes("Word Whack (Ollie's Arcade)"), 'the report lines');
    LG.app.nav('hub');
  }

  /* 5. audio keys: every key used exists in the audiopack or in tools/new-clips/ww.json; the json matches the game */
  {
    const src = fs.readFileSync(FILE, 'utf8'), json = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'ww.json'), 'utf8'));
    assert.deepStrictEqual(json, plain(W.NEW), 'new-clips/ww.json lists every new line with its words');
    Object.keys(json).forEach(k => ok(/^new_ww_/.test(k), 'new line key ' + k));
    const keys = new Set(said.flatMap(x => x.parts.map(q => q.k)).filter(Boolean));
    const listed = {}; fs.readdirSync(path.join(__dirname, 'new-clips')).filter(f => f.endsWith('.json')).forEach(f => Object.assign(listed, JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', f), 'utf8'))));
    ok(keys.size > 5, 'keys were said');
    keys.forEach(k => ok(LG.audioPack[k] || json[k] || listed[k], 'audio key exists (recorded or listed as a new line): ' + k));
    [...src.matchAll(/'(new_ww_\w+|sw_w_)'/g)].forEach(m => ok(m[1] === 'sw_w_' || json[m[1]], 'listed: ' + m[1]));
    keys.forEach(k => { if (/^sw_w_/.test(k)) ok(LG.audioPack[k], 'recorded: ' + k); });
    /* 6. prefixes: every class, id and data-act of its own starts with ww- (or the shared ab-); QA-2: Ollie only */
    const code = src.replace(/\/\*[\s\S]*?\*\//g, '');
    const classes = [...code.matchAll(/class="([^"$]*)"/g)].flatMap(m => m[1].split(/\s+/)).filter(Boolean);
    const allowed = c => /^(ww-|ab-)/.test(c) || ['art', 'ns', 'mascot', 'card-a', 'table-wrap', 'note'].includes(c);
    classes.forEach(c => ok(allowed(c), 'class prefix: ' + c));
    [...code.matchAll(/id="([^"$]*)/g)].forEach(m => ok(/^ww-/.test(m[1]), 'id prefix: ' + m[1]));
    [...code.matchAll(/data-act="([^"]*)"/g)].forEach(m => ok(/^ww-/.test(m[1]), 'data-act prefix: ' + m[1]));
    [...code.matchAll(/'art ([\w-]+)'/g)].forEach(m => ok(/^ww-/.test(m[1]), 'svg class prefix: ' + m[1]));
    const cssSel = fs.readFileSync(CSS, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^}]*\}/g, '{}');
    [...cssSel.matchAll(/\.([a-zA-Z][\w-]*)/g)].forEach(m => ok(/^(ww-|ab-|g-ww$|rm$)/.test(m[1]) || ['art', 'ns'].includes(m[1]), 'css class prefix: ' + m[1]));
    ok(/art\.mascot/.test(code) && !/alien/i.test(code), 'QA-2: Ollie the owl');
  }
  console.log(`t-ww: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

/* Sound Pop (games/js/games/sp.js), an Ollie's Arcade game: registration and modes, thousands of generated items per mode (exactly one
   right balloon, the others wrong and all different, pictures with a clean first or last sound, stable keys), right and wrong answers
   through the engine on the screen (pop with confetti and a drop into the basket; deflate, the word, the right one glows), the speaker
   button and readSelf, reduce motion, every audio key, and the class / data-act prefix.  Run: node tools/t-sp.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const root = path.join(__dirname, '..', 'games');
const FILE = path.join(root, 'js', 'games', 'sp.js'), CSS = path.join(root, 'css', 'sp.css');

(async () => {
  const h = boot(), { LG, S } = h, A = LG.arcade;
  if (!A.game('sp')) h.load(FILE);
  const SP = LG.sp, PICS = LG.art.PICS, BY = {}; PICS.forEach(x => { BY[x.id] = x; });
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  let seed = 7; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* 1. registration and modes */
  const g = A.game('sp');
  ok(g && g.name === 'Sound Pop' && A.games().some(x => x.id === 'sp'), 'Sound Pop registers with the arcade');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(g.modes.map(m => m.id))), ['first', 'more', 'last'], 'three modes, easy to harder');
  ok(g.input === 'custom' && g.easy === true, 'custom input (balloons), with an Easy switch');
  ok(A.bestKey('sp', { mode: 'more', easy: true }) === 'more:easy' && A.bestKey('sp', { mode: 'last' }) === 'last', 'each mode (and Easy) has its own best');
  ok(A.clean('sp', { mode: 'zzz' }).mode === 'first' && A.clean('sp', { mode: 'last', easy: 1 }).easy === true, 'clean');
  ok(g.lines.title.k === 'new_sp_title' && MODES().every(m => g.lines.mode({ mode: m }).k === 'new_sp_' + m), 'a title line and one line per mode');
  function MODES() { return ['first', 'more', 'last']; }

  /* 2. the pictures used: clean sounds only */
  ok(!SP.FIRST.some(x => x.id === 'frog') && SP.FIRST.every(x => x.init.length === 1), 'frog (fr) never starts a first-sound item');
  ok(SP.LAST.every(x => !x.cl && x.id !== 'milk' && SP.END_SOUNDS.includes(x.fin)), 'last sound: no cluster endings, only t g n k s');
  ok(SP.LAST.length >= 15 && SP.FIRST.length === 33, `${SP.FIRST.length} first-sound pictures, ${SP.LAST.length} last-sound pictures`);
  const ends = {}; SP.LAST.forEach(x => { ends[x.fin] = (ends[x.fin] || 0) + 1; }); ok(SP.END_SOUNDS.every(s => ends[s] >= 3), 'at least 3 pictures for every end sound');

  /* 3. thousands of items per mode: exactly one right balloon, the others plainly wrong and all different, keys stable */
  const SIM = { m: ['n'], n: ['m'], b: ['p', 'd'], p: ['b', 'd'], d: ['b', 't'], t: ['d', 'p'], k: ['g'], g: ['k'] };
  for (const mode of ['first', 'more', 'last']) for (const easy of [false, true]) {
    const R = A.newRound('sp', { mode, easy }, p, 0, rand), n = easy ? 2 : mode === 'more' ? 4 : 3, end = mode === 'last';
    const keys = new Set(R.list.map(x => x.key)); ok(keys.size === R.list.length, mode + ': unique item keys');
    assert.deepStrictEqual(JSON.parse(JSON.stringify(SP.listOf(mode).map(x => x.key))), JSON.parse(JSON.stringify(R.list.map(x => x.key))), mode + ': the same keys every time');
    let now = 0, sims = 0, simItems = 0; const seen = new Set(), sounds = {};
    for (let i = 0; i < 3000; i++) {
      const f = A.nextItem(R, now), b = f.balloons;
      const rightOf = id => (end ? BY[id].fin === f.snd : BY[id].init === f.snd);
      ok(b.length === n && new Set(b).size === n && b.every(id => BY[id]), `${mode}${easy ? ' easy' : ''}: ${n} different pictures`);
      ok(b.filter(rightOf).length === 1 && rightOf(f.answer) && b.includes(f.answer) && f.answer === f.pic, 'exactly one right balloon');
      ok(f.key === `sp:${end ? 'e' : 's'}:${f.snd}:${f.pic}` && keys.has(f.key), 'the key is the sound plus the picture');
      const wrong = b.filter(id => id !== f.answer).map(id => BY[id]);
      if (end) {
        ok(SP.END_SOUNDS.includes(f.snd) && !BY[f.pic].cl && f.pic !== 'milk', 'last sound: in range');
        ok(wrong.every(x => !x.cl && x.id !== 'milk' && x.init !== f.snd && x.fin !== f.snd && !(f.snd === 's' && x.fin === 'sh')), 'last sound: the others end plainly differently and do not start with it');
        ok(new Set(wrong.map(x => x.fin || '-')).size === wrong.length, 'the others all end differently');
      } else {
        ok(f.pic !== 'frog' && BY[f.pic].init === f.snd && f.snd.length === 1, 'first sound: in range');
        ok(wrong.every(x => x.init !== f.snd && x.fin !== f.snd && x.id !== 'frog'), 'first sound: the others neither start nor end with it');
        ok(new Set(wrong.map(x => x.init)).size === wrong.length, 'the others all start differently');
        const s = SIM[f.snd] || [], k = wrong.filter(x => s.includes(x.init)).length;
        if (mode === 'first') ok(k === 0, 'First sound: never a look-alike sound');
        else if (s.length) { simItems++; ok(k >= 1, 'More balloons: a look-alike sound among the others'); sims += k; }
      }
      seen.add(f.key); sounds[f.snd] = (sounds[f.snd] || 0) + 1;
      now += 1500; A.answer(R, i % 9 === 4 ? b.find(id => id !== f.answer) : f.answer, now); now += 100;
    }
    ok(seen.size === R.list.length, `${mode}${easy ? ' easy' : ''}: every item comes up (${seen.size})`);
    const cs = Object.values(sounds); ok(Math.min(...cs) > Math.max(...cs) / 4, 'every sound comes up often enough');
    if (mode === 'more' && !easy) ok(sims / simItems > 1.2, 'More balloons: often two look-alikes (b d p)');
  }
  /* a missed item comes back as the same item (same key, same pictures) */
  {
    const R = A.newRound('sp', { mode: 'first' }, p, 0, rand); A.nextItem(R, 0); const f0 = R.f; A.answer(R, f0.balloons.find(id => id !== f0.answer), 10);
    const back = []; for (let i = 0; i < 4; i++) { A.nextItem(R, 20 + i); back.push(R.f); A.answer(R, R.f.answer, 30 + i); }
    ok(back.includes(f0) && back[0] !== f0, 'a missed sound-and-picture comes back a few items later');
  }

  /* 4. every audio key used exists (recorded clips, or the new lines in tools/new-clips/sp.json) */
  {
    const P = LG.audioPack, clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'sp.json'), 'utf8'));
    ['first', 'more', 'last'].forEach(m => SP.listOf(m).forEach(x => ok(P['ph_' + x.snd], 'clip ph_' + x.snd)));
    PICS.forEach(x => { ok(P['name_' + x.id] && P['stretch_' + x.id], 'word clips for ' + x.id); });
    Object.keys(SP.NEW).forEach(k => assert.strictEqual(clips['new_sp_' + k], SP.NEW[k], 'new-clips/sp.json lists new_sp_' + k));
    ok(Object.keys(clips).every(k => /^new_sp_/.test(k)), 'only new_sp_ keys');
    const src = fs.readFileSync(FILE, 'utf8'); const used = [...src.matchAll(/k: '([a-z_]+)'/g)].map(m => m[1]);
    ok(used.every(k => /^(ph_|name_|stretch_|new_sp_)$/.test(k) || P[k] || clips[k]), 'every literal clip key exists');
  }

  /* 5. on the screen: a round with custom input, right and wrong through the engine */
  const fake = {}; const fresh = () => { const s = new Set(); return { innerHTML: '', outerHTML: '', className: '', textContent: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, getBoundingClientRect: () => ({ left: 0, top: 100, width: 120, height: 160 }) }; };
  const q0 = h.doc.querySelector; h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  A._mk = () => ({ play: () => Promise.resolve(), pause() {}, addEventListener() {} }); A.snd.bad = {};
  const app = () => h.doc.getElementById('app').innerHTML;
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  const tap = (act, id) => A.onClick({ target: { closest: () => ({ dataset: { act, id } }) } });
  const keysSaid = () => said.flatMap(x => x.parts.map(q => q.k));
  {
    p.arcade = p.arcade || {}; A.rec(p, 'sp').last = A.clean('sp', { mode: 'first' });
    h.setNow(Date.parse('2026-12-01T11:00:00')); reset();
    A.open('sp'); ok(/data-act="ab-mode" data-m="last"/.test(app()) && /sp-desc/.test(app()), 'the selector: modes and a line about the mode');
    A.startRound(); const st = said.find(x => x.o && x.o.instr); ok(st && st.parts.some(q => q.k === 'new_sp_first'), 'the mode line is an instruction');
    await h.flush(); await h.flush(); ok(A.view === 'play', 'the round is on');
    const R = A.round, html = app();
    ok(/class="ab ab-play g-sp[^"]*nopad/.test(html) && !/id="ab-pad"/.test(html), 'custom input: no number pad');
    ok(R.f.balloons.every(id => html.includes(`data-act="sp-pop" data-id="${id}"`)), 'a balloon for every picture');
    ok(/data-act="sp-say"/.test(html) && /class="art mascot"/.test(html) && /id="sp-basket"/.test(html), 'the speaker, Ollie (QA-2) and the basket');
    ok(keysSaid().includes('ph_' + R.f.snd), 'the sound is said when the balloons come up');
    /* the sound is the task: it plays when the child reads the questions herself */
    p.settings.readSelf = true; ok(LG.audio.filter([SP.sndPart(R.f.snd)], { instr: true }).length === 1, 'readSelf: the sound still plays'); p.settings.readSelf = false;
    said.length = 0; tap('sp-say'); ok(said.length === 1 && said[0].parts[0].k === 'ph_' + R.f.snd && !(said[0].o && said[0].o.instr), 'the speaker says the sound again');
    /* right */
    let t = R.t0 + 1200; h.setNow(t); said.length = 0; const f1 = R.f, sc0 = R.score;
    tap('sp-pop', f1.answer);
    ok(R.right === 1 && R.score > sc0 && R.streak === 1, 'a right pop scores through the engine');
    ok(fake['#sp-b-' + f1.answer].classList.contains('sp-hit') && A.fx.inv === 'hit' && A.fx.parts > 0 && A.fx.parts <= SP.MAX_PARTS && A.fx.drop, 'it bursts with confetti (at most 40) and the picture drops');
    ok(/class="sp-burst"/.test(fake['#sp-fx'].innerHTML) && /class="sp-drop"/.test(fake['#sp-fx'].innerHTML), 'the burst and the falling picture are drawn');
    ok(said.some(x => x.parts.some(q => q.k === 'stretch_' + f1.answer)), 'Ollie says the word stretched ("mmm... moon!")');
    await h.flush(); ok(SP.caught.includes(f1.answer), 'the picture is in the basket');
    ok(R.f !== f1 && keysSaid().includes('ph_' + R.f.snd), 'the next balloons come up with their sound');
    /* wrong */
    const f2 = R.f, bad = f2.balloons.find(id => id !== f2.answer), sc1 = R.score; said.length = 0; t += 2000; h.setNow(t);
    tap('sp-pop', bad);
    ok(R.score === sc1 && R.streak === 0 && R.total === 2, 'a wrong pop: no points, the streak is lost');
    ok(fake['#sp-b-' + bad].classList.contains('sp-miss') && !fake['#sp-b-' + bad].classList.contains('sp-hit') && A.fx.inv === 'miss', 'that balloon deflates');
    ok(fake['#sp-b-' + f2.answer].classList.contains('sp-glow') && A.fx.glow === f2.answer, 'the right balloon glows');
    ok(said.some(x => x.parts.some(q => q.k === 'name_' + bad)), 'its word is said, so she hears why');
    tap('sp-pop', f2.answer); ok(R.total === 2, 'no second answer while the miss is shown');
    await h.flush();
    /* reduce motion: a pop is a fade, nothing flies */
    h.doc.body.classList.add('rm'); t += 2000; h.setNow(t); const f3 = R.f; tap('sp-pop', f3.answer);
    ok(fake['#sp-b-' + f3.answer].classList.contains('sp-hit') && A.fx.parts === 0 && !A.fx.drop && !/sp-burst|sp-drop/.test(fake['#sp-fx'].innerHTML), 'reduce motion: the balloon still pops (a fade), no confetti, no falling picture');
    await h.flush(); ok(SP.caught.includes(f3.answer), 'reduce motion: the picture is in the basket at once');
    const css = fs.readFileSync(CSS, 'utf8');
    ok(/body\.rm \.sp-burst, body\.rm \.sp-drop[^{]*\{\s*display:\s*none/.test(css), 'reduce motion: the CSS hides anything that flies');
    ok(/body\.rm \.sp-bal\.sp-rise[^{]*\{[^}]*spFadeIn/.test(css) && /body\.rm \.sp-bal\.sp-hit \.sp-bob[^{]*\{[^}]*spFadeOut/.test(css), 'reduce motion: balloons appear in place, a pop fades');
    h.doc.body.classList.remove('rm');
    /* to the end */
    h.setNow(R.end + 1); A.tick(); await h.flush(); await h.flush();
    ok(A.view === 'end' && /Balloons popped/.test(app()) && /sp-endb/.test(app()), 'the end screen');
    ok(p.arcade.sp.rounds.length === 1 && p.arcade.sp.facts['sp:s:' + f1.snd + ':' + f1.answer], 'saved, with stats by sound and picture');
    A.stop();
  }
  /* Easy in "Last sound": two balloons on the screen */
  {
    A.rec(p, 'sp').last = A.clean('sp', { mode: 'last', easy: true }); reset(); A.startRound('sp'); await h.flush(); await h.flush();
    const R = A.round; ok(R.key === 'last:easy' && R.f.balloons.length === 2 && R.f.end, 'Easy: two balloons'); A.stop();
  }
  h.doc.querySelector = q0;

  /* 6. own classes, ids and data-acts all start with sp- (the shared ab-* and the app's art classes aside) */
  {
    const src = fs.readFileSync(FILE, 'utf8'), css = fs.readFileSync(CSS, 'utf8');
    const SHARED = ['art', 'ns', 'mascot'];
    const classes = [...src.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].replace(/\$\{[^}]*\}/g, ' ').split(/\s+/)).filter(Boolean);
    const bad = classes.filter(c => !/^sp-/.test(c) && !/^ab-/.test(c) && !SHARED.includes(c)); ok(!bad.length, 'classes prefixed: ' + bad.join(' '));
    const added = [...src.matchAll(/classList\.(?:add|remove)\(([^)]*)\)/g), ...src.matchAll(/bump\('[^']*', '([^']*)'\)/g)].flatMap(m => (m[1].match(/'([^']+)'/g) || [m[1]]).map(x => x.replace(/'/g, '')));
    ok(added.every(c => /^sp-/.test(c)), 'state classes prefixed: ' + added.filter(c => !/^sp-/.test(c)).join(' '));
    const ids = [...src.matchAll(/id="([^"$]+)/g)].map(m => m[1]); ok(ids.every(i => /^sp-/.test(i)), 'ids prefixed');
    const acts = [...src.matchAll(/data-act="([^"]+)"/g)].map(m => m[1]); ok(acts.length && acts.every(a => /^sp-/.test(a)), 'data-acts prefixed');
    const sels = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]);
    const badCss = sels.filter(c => !/^sp-/.test(c) && !/^ab-/.test(c) && !['g-sp', 'rm', 'pip-body', 'pip-eyes', 'away'].includes(c)); ok(!badCss.length, 'CSS classes prefixed: ' + badCss.join(' '));
    ok(!/alien/i.test(src.replace(/\/\*[\s\S]*?\*\//g, '')), 'QA-2: no other helper than Ollie');
  }
  console.log(`t-sp: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

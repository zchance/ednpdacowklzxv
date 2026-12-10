/* Clock Dash (games/js/games/ck.js): registration and modes, thousands of items per mode (exactly one right answer, wrong choices that are
   the classic mistakes, all different, the time in range, stable keys), the clock drawing (the hour hand between the hours), right and wrong
   answers through the engine with the hit and the wobble, the "Which clock?" taps, reduce motion, audio keys and class prefixes.
   Run: node tools/t-ck.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const plain = x => JSON.parse(JSON.stringify(x));
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const root = path.join(__dirname, '..', 'games');
const FILE = path.join(root, 'js', 'games', 'ck.js'), CSS = path.join(root, 'css', 'ck.css');

(async () => {
  const h = boot(), { LG, S } = h, A = LG.arcade;
  h.load(FILE);
  const CK = LG.ck; ok(CK, 'Clock Dash is loaded');
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  let seed = 5; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* 1. registration and modes */
  const g = A.game('ck');
  ok(g && g.name === 'Clock Dash' && A.games()[0].id === 'mb' && A.games().some(x => x.id === 'ck'), 'registered (Math Blast stays first)');
  assert.deepStrictEqual(plain(g.modes.map(m => m.id)), ['oh', 'qt', 'five', 'any', 'which']);
  assert.deepStrictEqual(plain(g.modes.map(m => m.label)), ["O'clock and half past", 'Quarter past and to', '5 minutes', 'Any minute', 'Which clock?']);
  ok(g.easy === false && g.input === 'choices', 'always four choices (no Easy switch)');
  ['oh', 'qt', 'five', 'any', 'which'].forEach(m => ok(A.bestKey('ck', { mode: m }) === m, 'own best score per mode: ' + m));
  ok(A.clean('ck', { mode: 'zz', easy: true }).mode === 'oh' && A.clean('ck', { easy: true }).easy === false, 'clean: an unknown mode becomes the first; no Easy');
  ok(g.icon.includes('<svg'), 'an icon');

  /* 2. thousands of items per mode */
  const SETS = { oh: m => m === 0 || m === 30, qt: m => m === 15 || m === 45, five: m => m % 5 === 0, any: () => true, which: m => m % 5 === 0 };
  const SIZE = { oh: 24, qt: 24, five: 144, any: 720, which: 144 };
  const why = {};
  for (const mode of Object.keys(SETS)) {
    const R = A.newRound('ck', { mode }, p, 0, rand); ok(R.list.length === SIZE[mode], `${mode}: ${SIZE[mode]} times`);
    ok(new Set(R.list.map(f => f.key)).size === R.list.length, mode + ': every time once');
    const keys = {};
    for (let i = 0; i < 3000; i++) {
      const f = A.nextItem(R, i * 10), lab = CK.lab(f.h, f.m);
      ok(f.h >= 1 && f.h <= 12 && SETS[mode](f.m) && f.m >= 0 && f.m <= 59, `${mode}: ${lab} is in range`);
      ok(f.key === (mode === 'which' ? 'w:' : '') + lab, mode + ': the key is the time');
      if (keys[f.key]) ok(keys[f.key] === lab, 'keys are stable'); keys[f.key] = lab;
      ok(f.answer === lab && !/[ap]\.?m/i.test(f.answer), 'the answer is the digital time (no a.m./p.m.)');
      const opts = mode === 'which' ? f.opts.map(([x, y]) => CK.lab(x, y)) : R.choices;
      ok(opts.length === 4 && new Set(opts).size === 4, mode + ': four different choices');
      ok(opts.filter(v => g.check(f, v)).length === 1 && opts.filter(v => v === f.answer).length === 1, mode + ': exactly one right answer');
      opts.forEach(v => { const t = CK.parse(v); ok(t && CK.valid(t[0], t[1]), 'every choice is a real time: ' + v); });
      opts.filter(v => v !== f.answer).forEach(v => { const w = f.why[v]; ok(w && w !== 'ok', 'each wrong choice is a known mistake'); why[mode + ':' + w] = (why[mode + ':' + w] || 0) + 1; });
      if (mode === 'which') ok(f.input === 'custom' && !f.choices && R.choices === null, 'which: custom input, no pad'); else ok(f.input === 'choices' && Array.isArray(f.choices), 'choices input');
      A.answer(R, i % 7 === 3 ? opts.find(v => v !== f.answer) : f.answer, i * 10 + 5);
    }
    ok(Object.keys(keys).length > Math.min(SIZE[mode], 100) * 0.8, mode + ': times vary');
  }
  /* the wrong choices are the classic mistakes */
  ['oh', 'qt', 'five', 'any', 'which'].forEach(mode => ok((why[mode + ':next'] || 0) + (why[mode + ':prev'] || 0) > 0, mode + ': the next or previous hour'));
  ['five', 'any', 'which'].forEach(mode => ok(why[mode + ':swap'] > 0 && why[mode + ':num'] > 0, mode + ': hands swapped and the number read as minutes'));
  ok(why['qt:quarter'] > 0 && why['oh:half'] > 0, 'quarter past/to and o\'clock/half past mixed up');
  ok(why['five:step'] > 0 || why['which:step'] > 0, '5-minute steps miscounted');
  /* worked examples of the mistakes */
  const mk = (h0, m0) => Object.fromEntries(CK.mistakes(h0, m0).a.concat(CK.mistakes(h0, m0).b).map(([x, y, w]) => [w + (w === 'step' ? y : ''), CK.lab(x, y)]));
  const e1 = mk(3, 30); ok(e1.swap === '6:15' && e1.next === '4:30' && e1.half === '3:00', '3:30: swapped is 6:15, the next hour 4:30');
  const e2 = mk(3, 15); ok(e2.num === '3:03' && e2.quarter === '3:45' && e2.prev === '2:15', '3:15: the 3 read as 3 minutes is 3:03; quarter to 3:45');
  const e3 = mk(3, 45); ok(e3.next === '4:45' && e3.swap === '9:15', '3:45: near the next hour 4:45; swapped 9:15');
  const e4 = mk(3, 25); ok(e4.step20 === '3:20' && e4.step30 === '3:30', '3:25: 5-minute steps miscounted');
  /* every time of every mode, both ways: three different wrong choices, never the answer */
  ['oh', 'qt', 'five', 'any', 'which'].forEach(mode => CK.pool(mode).forEach(f => { for (let s = 0; s < 3; s++) { const d = CK.distractors(f.h, f.m, mode, rand).map(([x, y]) => CK.lab(x, y)); ok(d.length === 3 && new Set(d).size === 3 && !d.includes(CK.lab(f.h, f.m)), `${mode} ${f.key}: three distinct wrong choices`); } }));
  ok(CK.pool('oh').every(f => CK.distractors(f.h, f.m, 'oh', rand).every(([, y]) => y === 0 || y === 30)), "o'clock and half past: the wrong choices keep to :00 and :30 too");

  /* 3. the clock drawing: the app's own face, the hour hand between the hours */
  const D = LG.mq.D, ang = (svg, cls) => { const m = new RegExp(`class="${cls}" d="M50 50L([\\d.-]+) ([\\d.-]+)"`).exec(svg); return (Math.atan2(+m[1] - 50, 50 - +m[2]) * 180 / Math.PI + 360) % 360; };
  for (const [hh, mm] of [[3, 0], [3, 30], [3, 45], [12, 15], [9, 27]]) {
    const s = CK.face(hh, mm, false); ok(s === D.clock(hh, mm) && /data-h="\d+" data-m="\d+"/.test(s), 'the same face as Math Trail');
    assert.ok(Math.abs(ang(s, 'mq-hh') - ((hh % 12) + mm / 60) * 30) < 0.5, `${hh}:${mm}: the hour hand sits between the hours`);
    assert.ok(Math.abs(ang(s, 'mq-mh') - mm * 6) < 0.5 || (mm === 0 && ang(s, 'mq-mh') > 359.5), 'the minute hand');
  }
  ok(/stroke-width="\.7"/.test(CK.face(9, 27, true)) && (CK.face(9, 27, true).match(/stroke-width="\.7"/g) || []).length === 48, 'Any minute: 48 minute marks between the numbers');

  /* 4. through the screen: a right and a wrong answer, the hit and the wobble */
  const fake = {};
  const fresh = () => { const s = new Set(); return { innerHTML: '', outerHTML: '', textContent: '', className: '', style: { setProperty() {} }, dataset: {}, offsetWidth: 0, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 300 }) }; };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  const app = () => h.doc.getElementById('app').innerHTML;
  const made = []; A._mk = u => { made.push(u); return { play: () => Promise.resolve(), addEventListener() {} }; };
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  const start = async mode => { reset(); A.rec(p, 'ck').last = A.clean('ck', { mode }); A.open('ck'); A.startRound(); await h.flush(); assert.strictEqual(A.view, 'play'); return A.round; };
  h.doc.body.classList.remove('rm');
  {
    A.open('ck'); const menu = app(); ok(/g-ck/.test(menu) && (menu.match(/data-act="ab-mode"/g) || []).length === 5 && !/ab-easy/.test(menu), 'the selector: five modes, no Easy switch');
    const R = await start('five'); let html = app();
    ok(said.some(x => x.parts.some(q => q.k === 'new_ck_five')) && said.some(x => x.o && x.o.instr), 'Ollie says the mode (an instruction)');
    ok(/class="ab-stage ck-scene"/.test(html) && /id="ck-house"/.test(html) && /id="ck-face"/.test(html) && /class="mq-clock" data-h="\d+" data-m="\d+"/.test(html), 'the cuckoo clock with the face');
    ok(new RegExp(`data-h="${R.f.h}" data-m="${R.f.m}"`).test(html), 'the face shows the item\'s time');
    ok(/class="art mascot"/.test(html) && /pip-body/.test(html), 'Ollie is the cuckoo (QA-2)');
    ok((html.match(/data-act="ab-choice"/g) || []).length === 4 && R.choices.every(v => html.includes(`data-v="${v}"`)), 'four time buttons');
    ok(html.includes('id="ck-fix" aria-live="polite"></div>'), 'the answer is not shown before she answers');
    /* right */
    const f1 = R.f, sc0 = R.score, n0 = made.length; A.onChoice(f1.answer);
    ok(R.score > sc0 && R.right === 1, 'a right answer scores');
    ok(fake['#ck-face'].classList.contains('ck-yay') && fake['#ck-bird'].classList.contains('pop') && fake[`.ab-choice[data-v="${f1.answer}"]`].classList.contains('ck-ok'), 'right: the hands spin, Ollie pops out, the button turns green');
    ok(A.fx.inv === 'hit' && A.fx.parts > 0 && A.fx.parts <= CK.MAX_PARTS && (fake['#ck-fx'].innerHTML.match(/<b /g) || []).length === A.fx.parts, 'a few sparkles (at most ' + CK.MAX_PARTS + ')');
    await h.flush(); ok(made.slice(n0).some(u => /right\.mp3$/.test(u)) && made.slice(n0).filter(u => /tick\.mp3$/.test(u)).length === 2 && made.slice(n0).some(u => /coin\.mp3$/.test(u)), 'tick, tock, ding');
    ok(R.f !== f1, 'the next clock');
    ok(fake['#ck-face'].innerHTML.includes(`data-h="${R.f.h}" data-m="${R.f.m}"`) && !fake['#ck-face'].classList.contains('ck-yay') && fake['#ck-face'].classList.contains('in'), 'the next face comes in');
    /* wrong */
    const f2 = R.f, bad = R.choices.find(v => v !== f2.answer), st = R.streak; A.onChoice(bad);
    ok(R.streak === 0 && st === 1 && R.total === 2 && R.right === 1, 'a wrong answer breaks the streak');
    ok(fake['#ck-house'].classList.contains('ck-wob') && A.fx.inv === 'fizzle' && A.fx.parts === 0, 'wrong: the clock wobbles, no sparkles');
    ok(fake['#ck-fix'].textContent === f2.answer && /\bon\b/.test(fake['#ck-fix'].className), 'the right time appears under it');
    ok(fake[`.ab-choice[data-v="${bad}"]`].classList.contains('ck-no') && fake[`.ab-choice[data-v="${f2.answer}"]`].classList.contains('ck-ok'), 'the wrong pick fades, the right one lights');
    await h.flush(); ok(fake['#ck-fix'].textContent === '' && !fake['#ck-house'].classList.contains('ck-wob'), 'the next clock: the time under it is gone');
    /* the streak: the pendulum speeds up; a wave: Ollie waves */
    for (let i = 0; i < 10; i++) { A.onChoice(R.f.answer); await h.flush(); }
    ok(fake['#ck-house'].classList.contains('x' + A.multFor(R.streak)) && A.multFor(R.streak) > 1 && R.level === 2 && fake['#ck-bird'].classList.contains('wave'), 'the streak speeds the pendulum; a wave and Ollie waves');
    h.setNow(R.end + 1); A.tick(); await h.flush(); ok(A.view === 'end' && /Clocks right/.test(app()) && p.arcade.ck.rounds.length === 1 && p.arcade.ck.best.five > 0, 'the end screen; saved with its own best');
    h.setNow(Date.parse('2026-12-01T10:00:00'));
  }
  /* 5. Which clock?: custom input from the four clock buttons */
  {
    const R = await start('which'); const html = app();
    ok(/nopad/.test(html) && !/id="ab-pad"/.test(html), 'no pad: the clocks are the buttons');
    ok((html.match(/data-act="ck-pick"/g) || []).length === 4 && /class="mq-digital" data-h="\d+" data-m="\d+"/.test(html) && /id="ck-sign"/.test(html), 'the digital time and four clocks');
    ok(new RegExp(`class="mq-digital" data-h="${R.f.h}" data-m="${R.f.m}"`).test(html), 'the sign shows the time');
    R.f.opts.forEach(([x, y]) => ok(html.includes(`data-act="ck-pick" data-v="${CK.lab(x, y)}"`) && html.includes(`data-h="${x}" data-m="${y}"`), 'each clock button draws its time'));
    const tap = v => A.onClick({ target: { closest: () => ({ dataset: { act: 'ck-pick', v } }) } });
    const f1 = R.f; tap(f1.answer); ok(R.right === 1 && fake[`.ck-opt[data-v="${f1.answer}"]`].classList.contains('ck-yay') && fake['#ck-bird'].classList.contains('pop'), 'the right clock: its hands spin, Ollie pops out');
    await h.flush(); ok(R.f !== f1 && fake['#ck-opts'].innerHTML.includes(`data-v="${R.f.answer}"`) && fake['#ck-sign'].innerHTML.includes(`data-m="${R.f.m}"`), 'the next time and four new clocks');
    const f2 = R.f, bad = f2.opts.map(([x, y]) => CK.lab(x, y)).find(v => v !== f2.answer); tap(bad);
    ok(R.right === 1 && R.total === 2 && fake[`.ck-opt[data-v="${bad}"]`].classList.contains('ck-wob') && fake[`.ck-opt[data-v="${f2.answer}"]`].classList.contains('ck-show'), 'a wrong clock wobbles (and shows what it says); the right one lights up');
    tap(f2.answer); ok(R.total === 2, 'no second answer while the right one shows');
    A.stop();
  }
  /* 6. reduce motion: no sparkles, nothing flying; the CSS has only fades for it */
  {
    p.settings.reduceMotion = true; h.doc.body.classList.add('rm');
    const R = await start('oh'); ok(h.doc.body.classList.contains('rm'), 'the reduce motion setting is on');
    for (let i = 0; i < 6; i++) { A.onChoice(i === 2 ? R.choices.find(v => v !== R.f.answer) : R.f.answer); ok(A.fx.parts === 0 && !/<b /.test(fake['#ck-fx'].innerHTML) && A.flying === 0, 'reduce motion: no sparkles, nothing flies'); await h.flush(); }
    const css = fs.readFileSync(CSS, 'utf8');
    ok(/body\.rm \.ck-pend, body\.rm \.ck-yay \.mq-mh, body\.rm \.ck-yay \.mq-hh, body\.rm \.ck-house\.ck-wob[^{]*\{\s*animation:\s*none/.test(css), 'reduce motion: no hand spin, no wobble, no swing');
    ok(/body\.rm \.ck-burst\s*\{\s*display:\s*none/.test(css) && /body\.rm \.ck-yay \.mq-svg\s*\{\s*animation:\s*ckGlow/.test(css) && /body\.rm \.ck-bird\.pop[^{]*\{\s*animation:\s*ckFadeIO/.test(css), 'a fade instead; Ollie fades in and out');
    p.settings.reduceMotion = false; h.doc.body.classList.remove('rm'); A.stop();
  }
  /* 7. grown-ups */
  {
    const card = CK.parentCard(p); ok(/Clock Dash/.test(card) && /5 minutes/.test(card) && /<td>/.test(card), 'the grown-up card: rounds by mode');
    LG.app.nav('parent'); ok(/id="ck-card"/.test(app()), 'the grown-up area shows the card');
    ok(/Clock Dash/.test(LG.report.text(p)), 'the printed report has Clock Dash');
  }
  /* 8. audio keys, prefixes, files */
  {
    const listed = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'ck.json'), 'utf8'));
    Object.keys(CK.NEW).forEach(k => assert.strictEqual(listed['new_ck_' + k], CK.NEW[k], 'new-clips/ck.json lists new_ck_' + k));
    ok(Object.keys(listed).every(k => /^new_ck_/.test(k)), 'only new_ck_ lines');
    const src = fs.readFileSync(FILE, 'utf8'), code = src.replace(/\/\*[\s\S]*?\*\//g, '');
    const used = [...code.matchAll(/\bk: '([a-z0-9_]+)'/g)].map(m => m[1]).filter(k => !/_$/.test(k)).concat(Object.keys(CK.NEW).map(k => 'new_ck_' + k));
    used.forEach(k => ok(LG.audioPack[k] || listed[k], 'audio key exists: ' + k));
    ok(!/\bname_|\bnum_|cd_h_|cd_half_/.test(code), 'times are never read aloud');
    const played = [...code.matchAll(/play\('([a-z]+)'/g)].map(m => m[1]); ok(played.length && played.every(n => A.SND.includes(n)), 'only the engine\'s arcade sounds');
    const css = fs.readFileSync(CSS, 'utf8');
    const own = new Set([...code.matchAll(/class="([^"$]+)"/g)].flatMap(m => m[1].split(/\s+/)).filter(Boolean));
    const ext = /^(ab-|mq-|art$|mascot$|pip-|in$|on$|pop$|wave$|x\d$|card-a$|table-wrap$|note$)/;   // ab-* (shared), the grown-up card's shared classes, the app's clock and Ollie drawings, and state classes inside ck- elements
    [...own].forEach(c => ok(/^ck-/.test(c) || ext.test(c), 'class prefixed: ' + c));
    [...code.matchAll(/data-act="([^"]+)"/g)].forEach(m => ok(/^ck-/.test(m[1]), 'data-act prefixed: ' + m[1]));
    [...code.matchAll(/id="([^"$]+)"/g)].forEach(m => ok(/^ck-/.test(m[1]), 'id prefixed: ' + m[1]));
    const sel = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^}]*\}/g, ' ').replace(/@keyframes\s+\w+/g, ' ');
    [...sel.matchAll(/\.([a-zA-Z][\w-]*)/g)].forEach(m => ok(/^(ck-|ab-|g-ck$|rm$|mq-|in$|on$|pop$|wave$|x\d$)/.test(m[1]), 'css class prefixed: ' + m[1]));
    ok(![...css.matchAll(/@keyframes\s+(\w+)/g)].some(m => !/^ck[A-Z]/.test(m[1])), 'keyframes are ck...');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
    ok(/VERSION = 'pip-v55'/.test(sw), 'VERSION unchanged');
    if (!html.includes('js/games/ck.js')) console.log('  (note: index.html does not load js/games/ck.js yet: the coordinator adds it)');
  }
  console.log(`ck: ${checks} checks passed`);
})().catch(e => { console.error(e); process.exit(1); });

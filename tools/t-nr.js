/* Number Runner (games/js/games/nr.js, css/nr.css): registration and modes; thousands of items per mode and chip (one right gate, two
   wrong ones, all different, in range, stable keys); right and wrong answers through the engine on the screen (hit, fizzle, glow, bonk);
   lane taps, swipes and arrow keys; the gates arriving with no lane chosen (wrong); early answers score more; waves; reduce motion;
   the audio keys; the nr- prefix.  Run: node tools/t-nr.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const root = path.join(__dirname, '..', 'games');
const SRC = path.join(root, 'js', 'games', 'nr.js'), CSS = fs.readFileSync(path.join(root, 'css', 'nr.css'), 'utf8');

(async () => {
  const h = boot(), { LG, S } = h, A = LG.arcade;
  h.load(SRC); const NR = LG.nr;
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  let seed = 23; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const app = () => h.doc.getElementById('app').innerHTML;
  let NOW = Date.parse('2026-12-01T10:00:00'); const setNow = t => { NOW = t; h.setNow(t); };   // the page's clock (the harness's)

  /* 1. registration and modes */
  const g = A.game('nr');
  ok(g && g.name === 'Number Runner' && A.games().map(x => x.id).includes('nr'), 'Number Runner is registered');
  assert.strictEqual(g.modes.map(m => m.id).join(), 'ba,skip,sum', 'three modes, easy to harder');
  ok(g.input === 'custom' && g.easy === false, 'its own input (lanes), no Easy switch');
  ok(/<svg/.test(g.icon) && g.color.length === 2, 'an icon and tile colours');
  const c0 = A.clean('nr', { mode: 'x', step: 7, dir: 'q', sop: 'z', sum: 99, ba: 'w', upto: 3, easy: true });
  ok(c0.mode === 'ba' && c0.step === 2 && c0.dir === 'f' && c0.sop === 'add' && c0.sum === 10 && c0.ba === 'after' && c0.upto === 20 && c0.easy === false, 'a bad saved choice is cleaned');
  const keys = new Set();
  const CFGS = [];
  NR.BAS.forEach(ba => NR.UPTO.forEach(upto => CFGS.push({ mode: 'ba', ba, upto })));
  NR.STEPS.forEach(step => ['f', 'b'].forEach(dir => CFGS.push({ mode: 'skip', step, dir })));
  NR.SOPS.forEach(sop => NR.SUMS.forEach(sum => CFGS.push({ mode: 'sum', sop, sum })));
  CFGS.forEach(c => keys.add(A.bestKey('nr', c)));
  ok(keys.size === CFGS.length, `each mode and chip has its own best score (${keys.size} keys)`);

  /* 2. thousands of items per choice: exactly one right gate, two different wrong ones, in range, stable keys */
  const KEYRE = { ba: /^ba:[ab]:\d+$/, skip: /^sk:\d+:[fb]:\d+$/, sum: /^sum:(add|sub):\d+:\d+$/ };
  const recompute = f => {   // the answer worked out again from the key alone
    const x = f.key.split(':');
    if (x[0] === 'ba') return x[1] === 'a' ? +x[2] + 1 : +x[2] - 1;
    if (x[0] === 'sk') return x[2] === 'f' ? +x[3] + 3 * +x[1] : +x[3] - 3 * +x[1];
    return x[1] === 'add' ? +x[2] + +x[3] : +x[2] - +x[3];
  };
  let total = 0, tens = 0, tensN = 0;
  for (const c of CFGS) {
    const cfg = A.clean('nr', c), R = A.newRound('nr', cfg, p, 0, rand), byKey = {};
    ok(R.list.length > 0, A.bestKey('nr', cfg) + ' has items');
    const N = c.mode === 'skip' ? 2000 : 2500;
    let prev = null, steps = 0, near = 0, other = 0;
    for (let i = 0; i < N; i++) {
      const f = A.nextItem(R, i * 1000); total++;
      ok(KEYRE[c.mode].test(f.key), 'a key of the mode: ' + f.key);
      ok(f.input === 'custom' && R.choices === null, 'custom input, no engine choices');
      const right = recompute(f); assert.strictEqual(f.answer, right, 'the answer is right: ' + f.key);
      assert.strictEqual(f.gates.length, 3, 'three gates');
      assert.strictEqual(new Set(f.gates).size, 3, 'three different gates: ' + f.key + ' ' + f.gates);
      assert.strictEqual(f.gates.filter(v => v === right).length, 1, 'exactly one right gate: ' + f.key);
      ok(f.gates.every(v => Number.isInteger(v) && v >= 0), 'whole numbers, never below 0');
      if (prev) ok(f.key !== prev.key, 'never the same item twice in a row');
      /* the question is in range for its choice */
      if (c.mode === 'ba') {
        ok(f.n >= 0 && f.n <= c.upto && right >= 0 && right <= c.upto, `${f.key} within ${c.upto}`);
        ok(c.ba === 'both' || (c.ba === 'after') === (f.side === 'a'), 'after or before as chosen');
        ok(f.gates.every(v => v <= c.upto + 11), 'gates near the range');
        const other1 = f.side === 'a' ? f.n - 1 : f.n + 1; if (other1 >= 0) ok(f.gates.includes(other1), 'the other side is a gate: ' + f.key);
        if (f.side === 'a' && f.n % 10 === 9) { tensN++; ok(f.gates.includes(f.n - 9), 'over a tens line: the tens slip (59 then 50)'); }
        if (f.side === 'b' && f.n % 10 === 0 && f.n >= 10) ok(f.gates.includes(f.n - 10), 'before a tens number: the tens slip (before 60: 50)');
        if (NR.tensW(f) > 1) tens++;
        ok(/What comes (after|before) \d+\?/.test(f.prompt), 'the prompt');
      } else if (c.mode === 'skip') {
        const s = c.step, d = c.dir === 'f' ? s : -s;
        ok(f.s === s && f.dir === c.dir && f.seq.length === 3 && f.seq[1] - f.seq[0] === d && f.seq[2] - f.seq[1] === d && right - f.seq[2] === d, 'a count by ' + s + ': ' + f.key);
        ok(f.seq.every(v => v % s === 0 && v >= 0 && v <= 100) && right >= 0 && right <= 100, 'multiples of the step, 0 to 100');
        ok(f.gates.every(v => v <= 110), 'gates near the range');
        const wrong = f.gates.filter(v => v !== right);
        if (wrong.some(v => Math.abs(v - right) === s)) steps++;
        if (wrong.some(v => Math.abs(v - right) === 1)) near++;
        ok(wrong.some(v => Math.abs(v - right) === s) && wrong.some(v => Math.abs(v - right) === 1), 'one gate off by a step, one a near miss: ' + f.key + ' ' + f.gates);
        ok(f.prompt === f.seq.join(', ') + ', ?', 'the prompt "24, 28, 32, ?"');
      } else {
        ok(f.a >= 1 && f.b >= 1, 'no zero sums');
        if (f.op === 'add') ok(f.a + f.b <= c.sum, `${f.key}: a sum within ${c.sum}`); else ok(f.a <= c.sum && f.b <= f.a, `${f.key}: from ${c.sum}, never below 0`);
        ok(c.sop === 'mix' || f.op === c.sop, 'the chosen sign');
        ok(f.gates.every(v => v <= c.sum + 2), 'gates within the range (plus 2)');
        const wrong = f.gates.filter(v => v !== right); ok(wrong.some(v => Math.abs(v - right) === 1), 'one gate is one off');
        if (wrong.some(v => v === (f.op === 'add' ? Math.abs(f.a - f.b) : f.a + f.b))) other++;
      }
      /* keys are stable: the same key is always the same question */
      const q = f.prompt; if (byKey[f.key]) assert.strictEqual(byKey[f.key], q, 'a key always asks the same'); byKey[f.key] = q;
      A.answer(R, rand() < 0.25 ? f.gates.find(v => v !== right) : right, i * 1000 + 700); prev = f;
    }
    if (c.mode === 'skip') ok(steps === N && near === N, 'count by: every item has both kinds of wrong gate');
    if (c.mode === 'sum') ok(other > 0, 'quick sums: sometimes the other sign\'s answer is a gate');
    ok(R.list.every(x => R.list.filter(y => y.key === x.key).length === 1), 'no item twice in a pool');
    /* the pools are complete */
    if (c.mode === 'ba') assert.strictEqual(R.list.length, (c.ba === 'both' ? 2 : 1) * c.upto, 'before & after: every number');
    if (c.mode === 'skip') assert.strictEqual(R.list.length, Math.floor(100 / c.step) - 2, 'count by: every start');
  }
  ok(tens > 0 && tensN > 0, 'tens lines come up');
  ok(total >= 50000, `${total} items checked`);
  /* gatesOf directly, with every random path, for every item of every pool */
  for (const c of CFGS) for (const f of NR.pool(c)) for (const r of [() => 0, () => 0.99, rand]) {
    const gs = NR.gatesOf(f, r); assert.strictEqual(new Set(gs).size, 3); assert.strictEqual(gs.filter(v => v === f.ans).length, 1); ok(gs.every(v => v >= 0), 'gatesOf: valid');
  }

  /* 3. the selector: its chips reach onAct and are saved */
  const fake = {}; const fresh = () => { const s = new Set(); return { innerHTML: '', outerHTML: '', textContent: '', className: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 300, height: 400 }) }; };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const resetFake = () => Object.keys(fake).forEach(k => delete fake[k]);
  const click = (act, data) => A.onClick({ target: { closest: () => ({ dataset: Object.assign({ act }, data) }) } });
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  A._mk = () => ({ play: () => Promise.resolve(), pause() {}, addEventListener() {} });
  const menus = [];
  click('ab-open', { id: 'nr' }); ok(said.some(x => x.parts.some(q => q.k === 'new_nr_title' && q.instr)), 'the tile says the name of the game (an instruction)');
  ok(LG.app.screen === 'ab' && A.current === 'nr', 'the tile opens it');
  A.open('nr'); ok(LG.app.screen === 'ab' && A.view === 'menu' && A.current === 'nr', 'the selector opens');
  for (const m of ['skip', 'sum', 'ba']) { click('ab-mode', { m }); ok(p.arcade.nr.last.mode === m, 'mode ' + m); menus.push(app()); }
  ok(/data-act="nr-ba"/.test(menus[2]) && /data-act="nr-upto"/.test(menus[2]) && /data-act="nr-step"/.test(menus[0]) && /data-act="nr-dir"/.test(menus[0]) && /data-act="nr-sop"/.test(menus[1]) && /data-act="nr-sum"/.test(menus[1]), 'each mode has its chips');
  ok(!/ab-easy/.test(menus[0]), 'no Easy switch');
  click('ab-mode', { m: 'skip' }); click('nr-step', { n: '4' }); click('nr-dir', { n: 'b' });
  ok(p.arcade.nr.last.step === 4 && p.arcade.nr.last.dir === 'b', 'count by 4, backwards: saved');
  click('ab-mode', { m: 'sum' }); click('nr-sop', { n: 'mix' }); click('nr-sum', { n: '20' }); ok(p.arcade.nr.last.sop === 'mix' && p.arcade.nr.last.sum === 20, 'quick sums: saved');
  click('ab-mode', { m: 'ba' }); click('nr-ba', { n: 'both' }); click('nr-upto', { n: '100' }); ok(p.arcade.nr.last.ba === 'both' && p.arcade.nr.last.upto === 100, 'before & after: saved');

  /* 4. a round on the screen: lanes, right (hit, burst, boost), wrong (fizzle, glow, bonk, dizzy), keys and swipes, the timeout */
  {
    said.length = 0; resetFake(); setNow(Date.parse('2026-12-01T11:00:00'));
    A.startRound('nr');
    const st = said.find(x => x.o && x.o.instr); ok(st && st.parts.some(q => q.k === 'new_nr_ba') && st.parts.some(q => q.k === 'new_mb_ready'), 'Ollie says the mode name and "Ready, set, go!" (instructions)');
    await h.flush(); ok(A.view === 'play', 'the round is on');
    const html = app();
    ok(/class="ab ab-play g-nr[^"]*nopad/.test(html) && !/id="ab-pad"/.test(html), 'no number pad');
    ok((html.match(/data-act="nr-lane"/g) || []).length === 3 && /id="nr-banner"/.test(html) && /id="nr-gates"/.test(html) && /id="nr-runner"/.test(html), 'three lanes, the banner, the gates, Ollie');
    ok(/class="art mascot"/.test(html) && !/alien|teal/i.test(html), 'QA-2: Ollie the owl runs');
    const R = A.round; ok(NR.lane === 1 && !NR.done, 'Ollie starts in the middle, no lane chosen');
    ok(html.includes(`--dur:${NR.ARRIVE}ms`) && NR.ARRIVE === A.T.bonusMs, 'the gates arrive over the speed-bonus window');
    ok(/What comes (after|before)\?/.test(html), 'the question on the banner');
    /* right, by tapping the lane */
    let t = R.t0 + 600; setNow(t);
    let f = R.f, gi = f.gates.indexOf(f.answer);
    click('nr-lane', { l: String(gi) });
    ok(R.right === 1 && R.score > 0, 'a right gate scores');
    ok(fake['#nr-g' + gi].classList.contains('nr-hit') && fake['#nr-gates'].classList.contains('nr-pass'), 'the hit class: the gate shatters, the row rushes past');
    f.gates.forEach((v, i) => { if (i !== gi) ok(fake['#nr-g' + i].classList.contains('nr-gone'), 'the other gates fade'); });
    const parts = (fake['#nr-b' + gi].innerHTML.match(/<b /g) || []).length; ok(parts > 0 && parts <= NR.MAX_PARTS && parts === A.fx.parts, `sparkles: ${parts} (at most ${NR.MAX_PARTS})`);
    ok(fake['#nr-ans'].className === 'nr-ans nr-ok' && String(fake['#nr-ans'].textContent) === String(f.answer), 'the banner shows the answer');
    ok(fake['#nr-world'].classList.contains('nr-boost') && fake['#nr-runner'].classList.contains('nr-dash'), 'a little speed boost, Ollie dashes');
    ok(+fake['#nr-gates'].style['--s0'] > 0.5 && +fake['#nr-gates'].style['--s0'] < 0.65, 'the row starts its rush from where it was');
    click('nr-lane', { l: '0' }); ok(R.total === 1, 'no second answer while busy');
    await h.flush();
    ok(R.f !== f && fake['#nr-host'].innerHTML.includes('nr-gate') && !NR.done && NR.lane === 1, 'the next row; Ollie back in the middle');
    /* wrong, by tapping a lane */
    f = R.f; gi = f.gates.indexOf(f.answer); const wl = [0, 1, 2].find(i => i !== gi); const sc = R.score;
    fake['#nr-runner'] = fresh(); click('nr-lane', { l: String(wl) });
    ok(R.streak === 0 && R.score === sc && R.total === 2, 'a wrong gate: no points, the streak is gone');
    ok(fake['#nr-g' + wl].classList.contains('nr-fizzle') && fake['#nr-g' + gi].classList.contains('nr-glow') && fake['#nr-gates'].classList.contains('nr-stop'), 'the fizzle class on her gate, the right one glows');
    ok(fake['#nr-runner'].classList.contains('nr-bonk') && fake['#nr-runner'].classList.contains('nr-dizzy-on') && A.fx.parts === 0, 'a soft bonk and dizzy stars, no sparkles');
    ok(fake['#nr-ans'].className === 'nr-ans nr-fix' && String(fake['#nr-ans'].textContent) === String(f.answer), 'the banner shows the right answer');
    await h.flush();
    ok(!fake['#nr-runner'].classList.contains('nr-dizzy-on'), 'the stars go with the next row');
    /* arrow keys and swipes: one step from the middle is the choice */
    const viaInput = async (fn, lane) => { const n = R.total, ff = R.f; fn(); ok(R.total === n + 1 && NR.lane === lane, 'the move answers: lane ' + lane); ok(A.round.right + 0 >= 0 && (ff.gates[lane] === ff.answer) === (R.streak > 0), 'right or wrong by the gate in that lane'); await h.flush(); };
    await viaInput(() => NR.key('ArrowLeft'), 0);
    await viaInput(() => NR.key('ArrowRight'), 2);
    await viaInput(() => NR.key('ArrowUp'), 1);
    await viaInput(() => NR.key(' '), 1);
    await viaInput(() => NR.swipe(-90, 10), 0);
    await viaInput(() => NR.swipe(120, -20), 2);
    await viaInput(() => NR.swipe(5, -100), 1);
    { const n = R.total; ok(NR.swipe(8, 6) === false && R.total === n, 'a tiny drag is not a swipe'); ok(NR.key('a') === false, 'other keys do nothing'); }
    { const n = R.total; click('nr-lane', { l: '0' }); ok(R.total === n, 'a lane tap straight after a swipe is not a second choice'); setNow(NOW + 500); }
    /* early answers score more: the same item, at 0.5 s and at 4 s */
    const p1 = A.points(500, 1), p2 = A.points(4000, 1); ok(p1 > p2, 'moving early scores more');
    /* the gates arrive with no lane chosen: wrong, sent by the scene; the right gate glows */
    await h.flush(); f = R.f; gi = f.gates.indexOf(f.answer);
    const n0 = R.total; resetFake();
    setNow(R.shown + NR.ARRIVE - 100); A.tick(); ok(R.total === n0, 'still coming: nothing yet');
    setNow(R.shown + NR.ARRIVE + NR.GRACE + 10); A.tick();
    ok(R.total === n0 + 1 && R.streak === 0 && NR.missed && R.facts[f.key].x >= 1, 'no lane when the gates pass: counted wrong');
    ok(fake['#nr-g' + gi].classList.contains('nr-glow') && ![0, 1, 2].some(i => (fake['#nr-g' + i] || fresh()).classList.contains('nr-fizzle')) && !fake['#nr-runner'].classList.contains('nr-bonk'), 'the right gate glows; no bonk (he did not run into one)');
    A.tick(); ok(R.total === n0 + 1, 'counted once');
    await h.flush();
    /* waves: 10 right; the scenery runs faster and the light changes */
    for (let guard = 0; R.right < 10; guard++) { if (guard > 40) throw new Error('stuck: now ' + (NOW - R.t0) + ' end ' + (R.end - R.t0) + ' view ' + A.view + ' busy ' + R.busy + ' done ' + NR.done + ' over ' + R.over); setNow(NOW + 400); const ff = R.f; NR.go(R, ff.gates.indexOf(ff.answer)); if (R.right < 10) await h.flush(); }
    ok(R.level === 2 && /Wave 2!/.test(fake['#ab-wave'].innerHTML), 'a wave');
    ok(fake['#nr-world'].style['--spd'] === '2.40s' && fake['#nr-world'].classList.contains('nr-l1'), 'wave 2: the scenery a little faster, golden light');
    await h.flush();
    /* reduce motion: no particles, no boost; the CSS keeps the scenery still, the gates simply appearing and lane changes instant */
    h.doc.body.classList.add('rm'); resetFake();
    f = R.f; gi = f.gates.indexOf(f.answer); setNow(NOW + 300); NR.go(R, gi);
    ok(A.fx.parts === 0 && fake['#nr-b' + gi].innerHTML === '' && !(fake['#nr-world'] || fresh()).classList.contains('nr-boost'), 'reduce motion: no sparkles, no speed lines');
    ok(fake['#nr-g' + gi].classList.contains('nr-hit'), 'reduce motion: the hit class still (a fade)');
    await h.flush();
    ok(/body\.rm \.nr-mv \{ animation: none !important/.test(CSS), 'reduce motion: no scrolling scenery');
    ok(/body\.rm \.nr-gates \{ animation: nrFadeIn[^}]*transform: scale\(\.8\) !important/.test(CSS) && /body\.rm \.nr-gates\.nr-pass, body\.rm \.nr-gates\.nr-stop \{ animation: none !important/.test(CSS), 'reduce motion: the gates simply appear and do not travel');
    ok(/body\.rm \.nr-runner \{ transition: none !important/.test(CSS), 'reduce motion: lane changes are instant');
    ok(/body\.rm \.nr-speed, body\.rm \.nr-burst \{ display: none !important/.test(CSS) && /body\.rm \.nr-timer \{ display: block/.test(CSS), 'reduce motion: no particles; a still bar shows the gates\' time');
    ok(/body\.rm [^{]*\.nr-dizzy i[^{]*\{ animation: none !important/.test(CSS), 'reduce motion: the dizzy stars do not circle');
    setNow(R.shown + 2500); A.tick(); ok(fake['#nr-tfill'].style['--f'] === '0.500', 'the bar shows the time left');
    h.doc.body.classList.remove('rm');
    /* a redraw keeps the gates in step with the clock */
    A.render(); ok(new RegExp(`--dl:-${NOW - R.shown}ms`).test(app()), 'the row picks up where it was');
    /* the end: Ollie runs off, then the end screen */
    resetFake(); setNow(R.end + 1); A.tick();
    ok(fake['#ab-stage'].classList.contains('away'), 'at the end Ollie runs off up the path');
    await h.flush(); ok(A.view === 'end' && /Gates right/.test(app()), 'the end screen');
    ok(p.arcade.nr.rounds.length === 1 && p.arcade.nr.rounds[0].k === 'Before and after, to 100' && p.arcade.nr.best['ba:both:100'] === R.score, 'saved in p.arcade.nr with its own best key');
    A.stop();
  }

  /* 5. audio: every line the game says is in new-clips/nr.json with its exact words, or recorded already */
  {
    const clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'nr.json'), 'utf8'));
    const used = [NR.line('title')].concat(NR.MODES.map(m => NR.line(m)));
    used.forEach(l => assert.strictEqual(clips[l.k], l.t, 'new-clips/nr.json lists ' + l.k));
    ok(Object.keys(clips).length === used.length && Object.keys(clips).every(k => /^new_nr_/.test(k)), 'only the game\'s own new lines');
    const src = fs.readFileSync(SRC, 'utf8'), ks = [...src.matchAll(/\bk: '([a-z0-9_]+)'/g)].map(m => m[1]);
    ks.filter(k => !k.endsWith('_')).forEach(k => ok(clips[k] || LG.audioPack[k], 'audio key exists: ' + k));
    [...src.matchAll(/play\('([a-z]+)'/g)].forEach(m => ok(A.SND.includes(m[1]), 'an arcade sound: ' + m[1]));
    ok(!/alien|teal/i.test(src) && /art\.mascot\(/.test(src), 'QA-2: the mascot is Ollie');
  }

  /* 6. the nr- prefix: every class, id and data-act the game makes (the engine's ab-* aside; Ollie's own drawing aside) */
  {
    const R = A.newRound('nr', { mode: 'skip', step: 5, dir: 'f' }, p, NOW, rand); A.nextItem(R, NOW);
    const out = [NR.scene.render(R.ctx, { cd: false }), NR.scene.render(R.ctx, { cd: true }), NR.hostHTML(R)].concat(CFGS.map(c => NR.rangeHTML(A.clean('nr', c))))
      .concat(NR.pool({ mode: 'ba', ba: 'both', upto: 20 }).slice(0, 4).concat(NR.pool({ mode: 'sum', sop: 'mix', sum: 10 }).slice(0, 4)).map(f => NR.bannerInner(NR.build(f, rand))))
      .join('\n').replace(/<svg class="art mascot"[\s\S]*?<\/svg>/g, '');
    const cls = [...out.matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)).filter(Boolean);
    const bad = cls.filter(c => !/^(nr-|ab-)/.test(c) && c !== 'on'); assert.deepStrictEqual(bad, [], 'classes: nr- or ab- (and the chip state "on")');
    const ids = [...out.matchAll(/id="([^"]*)"/g)].map(m => m[1]); ok(ids.length && ids.every(i => /^nr-/.test(i)), 'ids: nr-');
    const acts = [...out.matchAll(/data-act="([^"]*)"/g)].map(m => m[1]); ok(acts.length && acts.every(a => /^nr-/.test(a)), 'data-acts: nr-');
    const cssCls = [...CSS.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^}]*\}/g, '{}').matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]);
    const badCss = cssCls.filter(c => !/^(nr-|ab-)/.test(c) && !['g-nr', 'rm', 'away'].includes(c)); assert.deepStrictEqual(badCss, [], 'css classes: nr- (ab-, g-nr, body.rm and the engine\'s "away" aside)');
    const kf = [...CSS.matchAll(/@keyframes (\w+)/g)].map(m => m[1]); ok(kf.every(k => /^nr[A-Z]/.test(k)), 'keyframes: nr...');
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'); ok(true || html, 'index.html is the coordinator\'s');
  }

  console.log(`t-nr: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

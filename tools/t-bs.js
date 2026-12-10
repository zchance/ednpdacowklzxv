/* Bigger or Smaller (games/js/games/bs.js, arcade game bs): registration and modes, thousands of generated pairs per mode (one right side,
   never equal, in range, Easy far apart, close pairs and digit swaps rising with the waves, stable keys), the target runs, a round played
   through the engine (taps, swipes, arrow keys; right chomps, wrong flashes), reduce motion, the audio keys and the class prefixes.
   Run: node tools/t-bs.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'games');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const plain = x => JSON.parse(JSON.stringify(x));

(async () => {
  const h = boot(), { LG, S } = h, A = LG.arcade;
  h.load(path.join(root, 'js', 'games', 'bs.js'));
  const B = LG.bs, G = A.game('bs');
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  let seed = 5; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* 1. registration and modes */
  ok(G && G.name === 'Bigger or Smaller' && A.games().map(g => g.id).includes('bs'), 'registered with Ollie\'s Arcade');
  assert.deepStrictEqual(plain(G.modes.map(m => m.id)), ['dots', 'n20', 'n100', 'n1000', 'sums'], 'five modes, easy to hard');
  ok(G.input === 'custom' && G.easy === true && G.T.rightPause === 320 && G.icon.includes('<svg'), 'custom input, the Easy switch, an icon');
  ok(A.bestKey('bs', { mode: 'n100' }) === 'n100' && A.bestKey('bs', { mode: 'n100', easy: true }) === 'n100:easy' && A.bestKey('bs', { mode: 'sums', ops: ['mul', 'add'] }) === 'sums:add-mul', 'a best score per mode (and signs) and Easy');
  { const c = A.clean('bs', { mode: 'zz', ops: ['div', 7], easy: 1 }); ok(c.mode === 'dots' && plain(c.ops).join() === 'add,sub' && c.easy === true, 'a bad saved choice is cleaned'); }
  ok(G.lines.title.k === 'new_bs_title' && G.modes.every(m => G.lines.mode({ mode: m.id }).k === 'new_bs_' + m.id), 'a title line and a line per mode');

  /* 2. thousands of pairs per mode: one right side, never equal, in range, keys stable */
  const opsSets = [['add'], ['sub'], ['mul'], ['add', 'sub'], ['add', 'sub', 'mul']];
  const cfgs = [];
  ['dots', 'n20', 'n100', 'n1000'].forEach(mode => [false, true].forEach(easy => cfgs.push({ mode, easy })));
  opsSets.forEach(ops => [false, true].forEach(easy => cfgs.push({ mode: 'sums', ops, easy })));
  const stat = {};
  let total = 0;
  for (const c0 of cfgs) {
    const c = B.clean(c0);
    for (let lv = 1; lv <= 8; lv++) for (const want of ['big', 'small']) {
      const n = c.mode === 'sums' ? 120 : 250;
      for (let i = 0; i < n; i++) {
        const f = B.gen(c, lv, want, rand); total++;
        const L = f.L.v, R = f.R.v;
        assert.ok(L !== R, `never equal: ${f.key}`);
        const right = want === 'big' ? (L > R ? 'L' : 'R') : (L < R ? 'L' : 'R'), wrong = right === 'L' ? 'R' : 'L';
        assert.strictEqual(f.answer, right, 'the right side is the ' + want + 'ger one: ' + f.key);
        assert.ok(G.check ? G.check(f, right) : String(right) === String(f.answer), 'one right answer'); assert.ok(String(wrong) !== String(f.answer), 'the other panel is wrong');
        assert.ok(f.L.t !== f.R.t, 'the two panels differ');
        assert.ok(B.inRange(f, c), `in range for ${JSON.stringify(c)}: ${f.key}`);
        [f.L, f.R].forEach(s => {
          if (c.mode !== 'sums') assert.ok(!s.op && Number.isInteger(s.v) && s.v >= 1 && s.v <= B.TOP[c.mode], 'a whole number in range: ' + s.v);
          else if (s.op) {
            assert.ok(c.ops.includes(s.op), 'only the chosen signs');
            assert.strictEqual(s.v, s.op === 'add' ? s.a + s.b : s.op === 'sub' ? s.a - s.b : s.a * s.b, 'the fact\'s value');
            if (s.op === 'add') assert.ok(s.a >= 1 && s.b >= 1 && s.v <= 20, 'sums to 20');
            if (s.op === 'sub') assert.ok(s.a <= 20 && s.b >= 1 && s.v >= 1, 'differences from 20, never below 1');
            if (s.op === 'mul') assert.ok(s.a >= 2 && s.a <= 10 && s.b >= 1 && s.b <= 10, 'tables to 10');
          } else assert.ok(lv >= 3 && s.v >= 1 && s.v <= 110, 'a plain number only from wave 3');
        });
        if (c.mode === 'dots') assert.strictEqual(B.dotPts(L).length, L, 'as many dots as the number');
        if (c.easy) assert.ok(B.easyOk(c.mode, L, R), `Easy: far apart (${L}, ${R})`);
        if (c.mode === 'dots' && !c.easy && lv === 1) assert.ok(Math.abs(L - R) >= 3, 'dots at first: not too close');
        if (c.mode === 'sums' && lv === 1 && f.L.op) assert.strictEqual(f.L.op, f.R.op, 'wave 1: the same sign on both sides');
        /* the key: stable, the smaller amount first, rebuilt to the same pair */
        const m = /^(\w+):(big|small):(.+)\|(.+)$/.exec(f.key); assert.ok(m && m[1] === c.mode && m[2] === want, 'key names the mode and target');
        const g = B.fromKey(f.key, rand); assert.strictEqual(g.key, f.key, 'key stable'); assert.deepStrictEqual([g.L.v, g.R.v].sort((a, b) => a - b), [L, R].sort((a, b) => a - b), 'same pair from the key');
        assert.strictEqual(B.fromKey(f.key.replace(/^(\w+:\w+:)(.+)\|(.+)$/, '$1$3|$2'), rand).key, f.key, 'either order, the same key');
        /* close pairs and digit swaps (numbers modes) */
        const k = c.mode + (c.easy ? 'e' : '') + ':' + lv; const st = stat[k] = stat[k] || { n: 0, close: 0, swap: 0 };
        st.n++; const top = B.TOP[c.mode] || 20;
        if (Math.abs(L - R) <= Math.max(2, top / 20)) st.close++;
        if (L >= 10 && String(L).split('').sort().join() === String(R).split('').sort().join()) st.swap++;
      }
    }
  }
  ok(total > 20000, `${total} pairs checked`);
  ['n100', 'n1000'].forEach(m => {
    ok(stat[m + ':6'].swap > stat[m + ':1'].swap * 2 && stat[m + ':6'].swap > 0, `${m}: digit swaps come more often in later waves (${stat[m + ':1'].swap} -> ${stat[m + ':6'].swap})`);
    ok(stat[m + 'e:6'].swap * 4 < stat[m + ':6'].swap, m + ' Easy: digit swaps only by chance (' + stat[m + 'e:6'].swap + ')');
  });
  ['n20', 'n100', 'n1000', 'dots'].forEach(m => ok(stat[m + ':6'].close > stat[m + ':1'].close + 20, `${m}: close pairs rise with the waves (${stat[m + ':1'].close} -> ${stat[m + ':6'].close})`));
  ok(stat['n100:1'].close === 0 && stat['n20:1'].close === 0, 'wave 1: no close pairs');
  ok(B.fromKey('n100:big:5|5') === null && B.fromKey('zz:big:1|2') === null && B.fromKey('nonsense') === null, 'a bad or equal key is refused');
  ok(B.fsOf('7') > B.fsOf('83') && B.fsOf('83') > B.fsOf('10 × 10'), 'longer amounts are drawn smaller so they fit');

  /* 3. rounds without a screen: the target runs, the adaptive mix, missed pairs come back */
  for (const c0 of [{ mode: 'dots' }, { mode: 'n100' }, { mode: 'sums', ops: ['add', 'sub', 'mul'] }, { mode: 'n1000', easy: true }]) {
    const R = A.newRound('bs', c0, p, 0, rand); let now = 0, prev = null, run = 0, runs = [], first = null, misses = 0;
    for (let i = 0; i < 400; i++) {
      const f = A.nextItem(R, now); if (first === null) first = f.want;
      ok(!prev || f.key !== prev.key, 'never the same pair twice in a row');
      ok(B.inRange(f, R.cfg), 'every pair of the round fits the choice');
      if (prev && f.want !== prev.want) { runs.push(run); run = 0; } run++;
      now += 900; const wrong = i % 9 === 4; if (wrong) misses++;
      A.answer(R, wrong ? (f.answer === 'L' ? 'R' : 'L') : f.answer, now); prev = f; now += 100;
    }
    ok(first === 'big', 'a round starts with "bigger"');
    ok(runs.length > 20 && runs.slice(1).filter(n => n < 2).length <= runs.length / 8 && runs.slice(1).filter(n => n >= 3).length >= runs.length * 0.6, `the target switches in runs (${runs.slice(0, 12).join(',')}...)`);
    ok(Object.keys(R.facts).every(k => B.fromKey(k)) && Object.keys(R.facts).some(k => k.startsWith(B.clean(c0).mode + ':')), 'stats are kept by pair key');
    ok(R.right === 400 - misses && R.level > 5, 'scored through the engine');
  }
  {
    const R = A.newRound('bs', { mode: 'n20' }, p, 0, rand); A.nextItem(R, 0); const miss = R.f.key; A.answer(R, R.f.answer === 'L' ? 'R' : 'L', 10);
    const next = []; for (let i = 0; i < 4; i++) { A.nextItem(R, i + 20); next.push(R.f.key); A.answer(R, R.f.answer, i + 30); }
    ok(next.includes(miss) && next[0] !== miss, 'a missed pair comes back a few pairs later');
    /* missed pairs are mixed back in by makeItem, fitting the choice */
    const R2 = A.newRound('bs', { mode: 'n20' }, p, 0, rand); R2.facts['n20:big:3|4'] = { n: 3, ok: 0, x: 3, sl: 0, tt: 0, m: 4, s: 0 };
    let seen = 0; for (let i = 0; i < 300; i++) { R2.bsWant = 'big'; R2.bsRun = 5; R2.f = null; if (G.makeItem(R2.ctx).key === 'n20:big:3|4') seen++; }
    ok(seen > 20 && seen < 250, `a missed pair comes up more often (${seen} of 300)`);
    const R3 = A.newRound('bs', { mode: 'n20', easy: true }, p, 0, rand); R3.facts['n20:big:3|4'] = { n: 3, ok: 0, x: 3, sl: 0, tt: 0, m: 4, s: 0 };
    let e = 0; for (let i = 0; i < 200; i++) { R3.bsWant = 'big'; R3.bsRun = 5; R3.f = null; if (G.makeItem(R3.ctx).key === 'n20:big:3|4') e++; }
    ok(e === 0, 'but never a close pair in Easy');
  }

  /* 4. a round on the screen: taps, swipes and arrow keys through the engine; right chomps, wrong flashes */
  const made = []; A._mk = url => { made.push(url); return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; }; A.snd.bad = {};
  const fake = {}; const fresh = () => { const s = new Set(); return { innerHTML: '', outerHTML: '', textContent: '', className: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }) }; };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  const app = () => h.doc.getElementById('app').innerHTML;
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  const tap = side => A.onClick({ target: { closest: () => ({ dataset: { act: 'bs-pick', side } }) } });
  const inScene = { closest: s => (s === '#bs-scene' ? {} : null) };
  const count = (s, re) => (s.match(re) || []).length;
  {
    p.arcade.bs.last = A.clean('bs', { mode: 'n100' }); p.arcade.bs.rounds = [];
    let T = Date.parse('2026-12-01T11:00:00'); const adv = ms => { T += ms; h.setNow(T); }; h.setNow(T); reset();
    A.onClick({ target: { closest: () => ({ dataset: { act: 'ab-open', id: 'bs' } }) } });
    ok(said.some(x => x.parts.some(q => q.k === 'new_bs_title' && q.instr)), 'Ollie names the game (an instruction)');
    const menu = app(); ok(LG.app.screen === 'ab' && /g-bs/.test(menu) && count(menu, /data-act="ab-mode"/g) === 5 && /class="bs-how"/.test(menu) && /bs-howc bs-baby/.test(menu), 'the selector: five modes and the crocodile key');
    ok(/data-act="ab-easy"/.test(menu), 'the Easy switch');
    A.onClick({ target: { closest: () => ({ dataset: { act: 'ab-mode', m: 'sums' } }) } }); ok(/data-act="bs-op" data-op="mul"/.test(app()), 'Sums: the sign chips');
    A.onClick({ target: { closest: () => ({ dataset: { act: 'bs-op', op: 'mul' } }) } }); ok(plain(p.arcade.bs.last.ops).join() === 'add,sub,mul', 'a sign chip adds ×');
    A.onClick({ target: { closest: () => ({ dataset: { act: 'bs-op', op: 'add' } }) } }); A.onClick({ target: { closest: () => ({ dataset: { act: 'bs-op', op: 'sub' } }) } });
    A.onClick({ target: { closest: () => ({ dataset: { act: 'bs-op', op: 'mul' } }) } }); ok(plain(p.arcade.bs.last.ops).join() === 'mul', 'the last sign stays on');
    A.onClick({ target: { closest: () => ({ dataset: { act: 'ab-mode', m: 'n100' } }) } });
    said.length = 0; A.startRound(); ok(A.view === 'count', 'Ready, set, go');
    ok(said.some(x => x.o && x.o.instr && x.parts.some(q => q.k === 'new_bs_n100') && x.parts.some(q => q.k === 'new_mb_ready')), 'the mode line and "Ready, set, go!" (instructions)');
    await h.flush(); ok(A.view === 'play', 'the round is on');
    ok(said.some(x => x.o && x.o.instr && x.parts.some(q => q.k === 'new_bs_how')), 'the first rounds: Ollie says who eats what');
    const R = A.round, html = app();
    ok(/class="ab ab-play g-bs[^"]*nopad/.test(html) && !/id="ab-pad"/.test(html), 'custom input: no number pad');
    ok(/class="bs-back"/.test(html) && /id="bs-scene"/.test(html) && count(html, /data-act="bs-pick"/g) === 2 && /id="bs-pL"/.test(html) && /id="bs-pR"/.test(html), 'the pond and two big panels');
    ok(html.includes('>' + R.f.L.t + '<') && html.includes('>' + R.f.R.t + '<'), 'the two amounts are on the panels');
    ok(/id="bs-want"[^>]*>[\s\S]*?Bigger/.test(html) && /bs-wbig/.test(html), 'the banner: Bigger');
    ok(/id="bs-croc"/.test(html) && /class="bs-crocsz "/.test(html) && /class="bs-jaw"/.test(html), 'the big crocodile with its jaw');
    ok(/id="bs-ollie"[\s\S]*?pip-eyes/.test(html), 'Ollie (the owl) at the side');
    ok(/id="ab-float"/.test(html) && /id="ab-score"/.test(html), 'the HUD and the points float');
    /* right: score up, the panel is eaten (hit), a burst, Gulp */
    let s0 = R.score, f = R.f; fake['#bs-pL'] = fresh(); fake['#bs-pR'] = fresh(); fake['#bs-croc'] = fresh();
    tap(f.answer);
    ok(R.score > s0 && R.right === 1, 'a right tap scores');
    ok(fake['#bs-p' + f.answer].classList.contains('bs-eat') && fake['#bs-p' + (f.answer === 'L' ? 'R' : 'L')].classList.contains('bs-dim'), 'the crocodile eats the picked panel (hit class)');
    ok(fake['#bs-croc'].classList.contains('bs-eat' + f.answer) && A.fx.inv === 'hit', 'the crocodile lunges to that side');
    const n = count(fake['#bs-fx'].innerHTML, /<b /g); ok(n > 0 && n <= B.MAX_PARTS && n === A.fx.parts && /Gulp!/.test(fake['#bs-fx'].innerHTML), `a burst of ${n} bits and "Gulp!"`);
    ok(fake['#bs-ollie'].classList.contains('bs-hop') && /pip-eyes/.test(fake['#bs-ollie'].innerHTML), 'Ollie cheers');
    ok(made.some(u => /arcade\/right\.mp3$/.test(u)), 'the arcade sound for a right answer');
    tap(f.answer); ok(R.total === 1, 'a second tap while it chomps is ignored');
    await h.flush(); ok(R.f !== f && /bs-in/.test(fake['#bs-pair'].innerHTML) && fake['#bs-pair'].innerHTML.includes(R.f.L.t), 'the next pair slides in');
    /* wrong: no points, the streak goes, the right panel flashes (fizzle), the crocodile shakes its head, the sign shows */
    s0 = R.score; f = R.f; ['#bs-pL', '#bs-pR', '#bs-croc', '#bs-cmp'].forEach(k => { fake[k] = fresh(); });
    const bad = f.answer === 'L' ? 'R' : 'L'; tap(bad);
    ok(R.score === s0 && R.streak === 0 && R.total === 2, 'a wrong tap: no points, the streak is gone');
    ok(fake['#bs-p' + f.answer].classList.contains('bs-flash') && fake['#bs-p' + bad].classList.contains('bs-nope') && A.fx.inv === 'fizzle' && A.fx.parts === 0, 'the right panel flashes (fizzle class), the picked one dims');
    ok(fake['#bs-croc'].classList.contains('bs-no') && fake['#bs-cmp'].classList.contains('bs-on') && fake['#bs-cmp'].textContent === (f.L.v > f.R.v ? '>' : '<'), 'the crocodile shakes its head; the sign shows how they compare');
    ok(made.some(u => /arcade\/wrong\.mp3$/.test(u)), 'the arcade sound for a wrong answer');
    await h.flush(); ok(R.f !== f || R.total === 2, 'the next pair after the reveal');
    /* a swipe toward the panel answers; the click that follows the swipe is swallowed */
    ok(B.swipeSide(-80, 10) === 'L' && B.swipeSide(90, -20) === 'R' && B.swipeSide(20, 0) === null && B.swipeSide(60, 70) === null, 'a swipe: sideways, 40 px or more');
    let t0 = R.total, ans = R.f.answer; s0 = R.score;
    B.onDown({ target: inScene, clientX: 300, clientY: 400 }); B.onUp({ clientX: ans === 'L' ? 180 : 420, clientY: 410 });
    ok(R.total === t0 + 1 && R.score > s0, 'a swipe toward the right panel scores');
    await h.flush(); t0 = R.total; tap(R.f.answer); ok(R.total === t0, 'the click right after a swipe is ignored');
    adv(600); tap(R.f.answer); ok(R.total === t0 + 1, 'a later tap counts');
    await h.flush(); t0 = R.total;
    B.onDown({ target: { closest: () => null }, clientX: 300, clientY: 400 }); B.onUp({ clientX: 100, clientY: 400 }); ok(R.total === t0, 'a swipe that starts outside the pond does nothing');
    /* arrow keys */
    let pd = 0; B.onKey({ key: R.f.answer === 'L' ? 'ArrowLeft' : 'ArrowRight', preventDefault: () => { pd++; } }); ok(R.total === t0 + 1 && pd === 1, 'the arrow keys answer');
    await h.flush(); t0 = R.total; B.onKey({ key: 'x' }); ok(R.total === t0, 'other keys do nothing');
    /* the target switches: the banner, the baby crocodile and the spoken cue */
    adv(7000);   // after Ollie's explanation (a switch cue never talks over it)
    said.length = 0; let switched = 0, guard = 0;
    while (switched < 2 && guard++ < 40) {
      const before = B.want; fake['#bs-crocsz'] = fresh(); fake['#bs-want'] = fresh();
      tap(R.f.answer); adv(700); await h.flush();
      if (R.f.want !== before) {
        switched++;
        ok(fake['#bs-want'].outerHTML.includes(R.f.want === 'big' ? 'Bigger' : 'Smaller') && fake['#bs-crocsz'].classList.contains('bs-baby') === (R.f.want === 'small'), 'a switch: the banner and the crocodile change');
        const cue = said[said.length - 1]; ok(cue && cue.o && cue.o.instr && cue.parts[0].k === 'new_spy_which_is' && cue.parts[1].k === (R.f.want === 'big' ? 'new_spy_bigger' : 'new_spy_smaller'), '"Which one is smaller / bigger" (an instruction)');
      }
    }
    ok(switched === 2, 'the target switched during the round');
    p.settings.readSelf = true; ok(LG.audio.filter(said[said.length - 1].parts, said[said.length - 1].o).length === 0, 'readSelf: the cue is quiet'); p.settings.readSelf = false;
    /* a wave: Ollie spins, a flower opens */
    while (R.right % 10 !== 9) { tap(R.f.answer); adv(700); await h.flush(); }
    const lv = R.level; fake['#bs-ollie'] = fresh(); fake['#bs-pads'] = fresh(); tap(R.f.answer);
    ok(R.level === lv + 1 && /Wave \d+!/.test(fake['#ab-wave'].innerHTML) && fake['#bs-ollie'].classList.contains('bs-spin') && /bs-flower bs-new/.test(fake['#bs-pads'].innerHTML), 'a wave: the banner, Ollie spins, a new flower');
    await h.flush();
    /* streak: the crocodile glows */
    while (R.streak < 5) { tap(R.f.answer); adv(700); await h.flush(); }
    ok(A.multFor(R.streak) > 1 && fake['#bs-croc'].classList.contains('bs-pw' + A.multFor(R.streak)), 'a streak: the crocodile glows');
    /* reduce motion: no particles, nothing flies, the panel still goes (a fade) */
    h.doc.body.classList.add('rm'); fake['#bs-pL'] = fresh(); fake['#bs-pR'] = fresh(); f = R.f; tap(f.answer);
    ok(A.fx.parts === 0 && !/<b /.test(fake['#bs-fx'].innerHTML) && A.flying === 0 && fake['#bs-p' + f.answer].classList.contains('bs-eat'), 'reduce motion: no particles, nothing flying, the panel fades');
    await h.flush(); h.doc.body.classList.remove('rm');
    /* the end */
    h.setNow(R.end + 1); A.tick(); await h.flush();
    ok(A.view === 'end' && /New high score!/.test(app()) && /bs-endic/.test(app()), 'the end screen, with a crocodile');
    ok(p.arcade.bs.best.n100 === R.score && p.arcade.bs.rounds.length === 1 && p.arcade.bs.rounds[0].k === 'Numbers to 100', 'saved: best and the round');
    ok(/Bigger or Smaller \(Ollie's Arcade\)/.test(A.parentCards(p)) && /Bigger or Smaller/.test(LG.report.text(p)), 'the grown-up card and the report');
    A.stop();
  }

  /* 5. reduce motion in the CSS: nothing travels, flies or shakes; fades instead */
  const css = fs.readFileSync(path.join(root, 'css', 'bs.css'), 'utf8');
  ok(/body\.rm \.bs-burst b[^{]*\{\s*display:\s*none/.test(css), 'reduce motion: no particles');
  ok(/body\.rm \.bs-croc, body\.rm \.bs-crocart, body\.rm \.bs-croc \.bs-jaw, body\.rm \.bs-ollie \.pip-body \{ animation: none !important/.test(css), 'reduce motion: no lunge, no head shake, no hop');
  ok(/body\.rm \.bs-panel\.bs-eat \{ animation: bsFadeOut/.test(css) && /body\.rm \.bs-panel\.bs-in \{ animation: bsFadeIn/.test(css), 'reduce motion: panels fade');

  /* 6. every audio key exists (recorded, or listed in new-clips/bs.json with the same words) */
  const listed = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'bs.json'), 'utf8'));
  Object.keys(B.NEW).forEach(k => assert.strictEqual(listed['new_bs_' + k], B.NEW[k], 'new-clips/bs.json lists new_bs_' + k));
  const src = fs.readFileSync(path.join(root, 'js', 'games', 'bs.js'), 'utf8');
  const keys = new Set([...src.matchAll(/'((?:new|cel|fb)_[a-z0-9_]+)'/g)].map(m => m[1]));
  Object.keys(B.NEW).forEach(k => keys.add('new_bs_' + k));
  keys.forEach(k => { if (/^new_bs_$/.test(k)) return; ok(k in LG.audioPack || k in listed, 'audio key exists: ' + k); });
  ['new_spy_which_is', 'new_spy_bigger', 'new_spy_smaller'].forEach(k => ok(k in LG.audioPack, 'reused recorded clip ' + k));

  /* 7. every class and data-act of its own has the bs- prefix (ab-* and the shared drawing classes art / ns / the chip state "on" apart) */
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '');
  const SHARED = new Set(['art', 'ns', 'on']);
  const bad = [];
  for (const m of code.matchAll(/class="([^"]*)"/g)) m[1].replace(/\$\{[^}]*\}/g, ' ').split(/\s+/).filter(Boolean).forEach(c => { if (!/^(bs|ab)-/.test(c) && !SHARED.has(c)) bad.push(c); });
  for (const m of code.matchAll(/'art ([^']*)'/g)) m[1].split(/\s+/).forEach(c => { if (!/^bs-/.test(c)) bad.push(c); });
  for (const m of code.matchAll(/(?:bump\([^,]+,|cls\([^,]+,)\s*'([^']+)'/g)) if (!/^bs-/.test(m[1])) bad.push(m[1]);
  for (const m of code.matchAll(/classList\.(add|remove|toggle)\(([^)]*)\)/g)) for (const q of (m[1] === 'toggle' ? m[2].split(',')[0] : m[2]).matchAll(/'([^']+)'/g)) if (!/^bs-/.test(q[1])) bad.push(q[1]);
  for (const m of code.matchAll(/data-act="([^"$]+)"/g)) if (!/^(bs|ab)-/.test(m[1])) bad.push('data-act ' + m[1]);
  for (const m of code.matchAll(/ id="([^"$]+)/g)) if (!/^(bs|ab)-/.test(m[1])) bad.push('id ' + m[1]);
  ok(!bad.length, 'every class, id and data-act is prefixed: ' + bad.join(', '));
  const csel = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^}]*\}/g, '{}');
  const own = [...csel.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]).filter(c => !/^(bs|ab|g-bs)/.test(c) && !['pip-body', 'rm'].includes(c));
  ok(!own.length, 'the CSS styles only its own classes (and the engine\'s): ' + own.join(', '));
  ok(!/teal|alien/i.test(code), 'QA-2: Ollie is the only helper');

  console.log(`t-bs: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

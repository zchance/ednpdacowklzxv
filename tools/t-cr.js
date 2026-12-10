/* Coin Rush (games/js/games/cr.js): registration and modes, thousands of coin sets per mode (one right total, near-miss choices, in range,
   stable keys), the waves (bigger sets, larger coins first), a round through the screen (the sweep into the piggy bank, the wobble and
   running count), Easy and Ollie's question button, Big money typed in cents, reduce motion, the audio keys and the class prefixes.
   Run: node tools/t-cr.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', 'games', 'js', 'games', 'cr.js'), CSS = path.join(__dirname, '..', 'games', 'css', 'cr.css');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const plain = x => JSON.parse(JSON.stringify(x));

(async () => {
  const h = boot(), { LG, S } = h, A = LG.arcade;
  h.load(FILE); const C = LG.cr;
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  let seed = 5; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* 1. registration and modes */
  ok(A.games().some(g => g.id === 'cr'), 'Coin Rush is registered');
  const g = A.game('cr');
  assert.deepStrictEqual(plain(g.modes.map(m => m.id)), ['pn', 'dm', 'all', 'big'], 'four modes, easy to hard');
  assert.deepStrictEqual(plain(g.modes.map(m => m.label)), ['Pennies and nickels', 'Add dimes', 'All four coins', 'Big money']);
  ok(g.easy === true && g.input === 'keypad' && g.ansSel === '#cr-ans', 'typed on the pad, Easy offered, digits fly to the answer box');
  ok(A.bestKey('cr', { mode: 'pn' }) === 'pn' && A.bestKey('cr', { mode: 'big', easy: true }) === 'big:easy', 'a best score per mode and Easy');
  ok(A.clean('cr', { mode: 'zz' }).mode === 'pn', 'a bad saved mode is cleaned');
  ok(/<svg/.test(g.icon) && g.lines.title.k === 'new_cr_title' && g.modes.every(m => g.lines.mode({ mode: m.id }).k === 'new_cr_' + m.id), 'icon, title and mode lines');

  /* 2. the coin sets of each mode: exactly one total, in range, only the mode's coins, always its new coin, 2 to 8 coins */
  const RANGE = { pn: [1, 30], dm: [1, 60], all: [1, 99], big: [70, 125] }, KINDS = { pn: ['nickel', 'penny'], dm: ['dime', 'nickel', 'penny'], all: C.KINDS, big: C.KINDS };
  const MUST = { pn: 'nickel', dm: 'dime', all: 'quarter', big: 'quarter' };
  for (const m of C.MODES) {
    const pool = C.pool(m.id), keys = new Set();
    ok(pool.length >= 20, m.id + ': enough coin sets');
    pool.forEach(s => {
      ok(!keys.has(s.key), 'no set twice'); keys.add(s.key);
      ok(C.keyOf(C.fromKey(s.key)) === s.key && C.totalOf(C.fromKey(s.key)) === s.total, 'the key is the coin set and gives its total');
    });
    ok(pool.some(s => s.n === 2 || m.id === 'big') && pool.some(s => s.n === 8), m.id + ': small and big sets');
    if (m.id === 'big') ok(pool.some(s => s.total >= 100) && pool.some(s => s.total < 100) && pool.some(s => s.total > 100), 'Big money: past $1.00');
  }
  /* thousands of items through the engine, per mode and with Easy: one right total, distractors wrong, unique, near misses */
  const tally = {};
  for (const m of C.MODES) for (const easy of [false, true]) {
    const R = A.newRound('cr', { mode: m.id, easy }, p, 0, rand); const byKey = {};
    for (let i = 0; i < 3000; i++) {
      R.level = 1 + Math.floor(i / 600);   // the waves go on
      const f = A.nextItem(R, i * 1000), c = C.fromKey(f.key);
      ok(c && f.answer === C.totalOf(c) && f.total === f.answer, 'the answer is the total of the coin set');
      ok(f.order.reduce((s, k) => s + C.VAL[k], 0) === f.answer, 'the coins shown add up to the answer');
      assert.deepStrictEqual(f.order.slice().sort(), C.listOf(c).sort(), 'the coins shown are the coin set');
      ok(f.answer >= RANGE[m.id][0] && f.answer <= RANGE[m.id][1], `${m.id}: ${f.answer} in range`);
      ok(f.order.length >= 2 && f.order.length <= 8 && f.order.every(k => KINDS[m.id].includes(k)) && f.order.includes(MUST[m.id]), `${m.id}: 2-8 of its own coins, with a ${MUST[m.id]}`);
      if (byKey[f.key] !== undefined) ok(byKey[f.key] === f.answer, 'a key always has the same total'); byKey[f.key] = f.answer;
      const t = tally[m.id + i % 2] = tally[m.id + i % 2] || {}; (t[R.level] = t[R.level] || []).push(f);
      if (easy) {
        const ch = R.choices; ok(ch.length === 4 && new Set(ch).size === 4, 'Easy: four different choices');
        ok(ch.filter(x => x === f.answer).length === 1 && ch.every(x => Number.isInteger(x) && x > 0), 'Easy: the total once, all whole numbers above 0');
        const slips = [f.answer - 4, f.answer + 5, f.answer - 5, f.answer - 9, f.answer - 15, f.answer + 4, f.n].concat(C.KINDS.map(k => f.answer - C.VAL[k]));
        ok(ch.some(x => x !== f.answer && slips.includes(x)), 'Easy: at least one near miss from a counting slip');
      }
      A.answer(R, rand() < 0.25 ? f.answer + 1 : f.answer, i * 1000 + 700);
    }
  }
  /* the waves: bigger sets, and the larger coins land first more often */
  {
    const sorted = o => o.every((k, i) => i === 0 || C.VAL[o[i - 1]] >= C.VAL[k]);
    const R = A.newRound('cr', { mode: 'all' }, p, 0, rand), at = {};
    for (const w of [1, 4]) { R.level = w; at[w] = []; for (let i = 0; i < 1500; i++) { R.level = w; const f = A.nextItem(R, i); at[w].push(f); A.answer(R, f.answer, i + 500); } }
    const avg = l => l.reduce((s, f) => s + f.n, 0) / l.length, frac = l => l.filter(f => sorted(f.order) && new Set(f.order).size > 1).length / l.filter(f => new Set(f.order).size > 1).length;
    ok(avg(at[4]) > avg(at[1]) + 1.5, `bigger sets as the waves go on (${avg(at[1]).toFixed(1)} -> ${avg(at[4]).toFixed(1)} coins)`);
    ok(frac(at[4]) > frac(at[1]) + 0.3, `larger coins first more often (${frac(at[1]).toFixed(2)} -> ${frac(at[4]).toFixed(2)})`);
    ok(C.sortedChance(1) < C.sortedChance(3) && C.sortedChance(9) <= 0.9, 'the chance grows with the wave, never always');
  }
  /* adaptive: a missed coin set comes back a few items later */
  {
    const R = A.newRound('cr', { mode: 'dm' }, p, 0, rand); A.nextItem(R, 0); const miss = R.f.key; A.answer(R, R.f.answer + 1, 100);
    const next = []; for (let i = 0; i < 4; i++) { A.nextItem(R, i + 1); next.push(R.f.key); A.answer(R, R.f.answer, i + 2); }
    ok(next.includes(miss) && next[0] !== miss, 'a missed coin set comes back');
    ok(Object.keys(R.facts).every(k => /^q\d+d\d+n\d+p\d+$/.test(k)), 'stats kept by the coin set');
  }

  /* 3. a round on the screen: right sweeps the coins into the piggy bank, wrong wobbles and counts */
  const made = []; A._mk = url => { made.push(url); return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; };
  const fake = {}; const fresh = (extra) => { const s = new Set(); return Object.assign({ innerHTML: '', outerHTML: '', textContent: '', className: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0,
    classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 300 }) }, extra || {}); };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  /* the tray's coins as the page would have them (one element per coin, read once on a right answer) */
  h.doc.querySelectorAll = sel => (sel === '#cr-tray .cr-coin' && A.round && A.round.f ? A.round.f.order.map((k, i) => fresh({ dataset: { coin: k }, getBoundingClientRect: () => ({ left: 20 + i * 50, top: 200, width: 48, height: 48 }) })) : []);
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  const app = () => h.doc.getElementById('app').innerHTML;
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  const type = v => String(v).split('').forEach(d => A.onKey(d));
  const wrongOf = a => (a % 10 === 9 ? a - 1 : a + 1);   // same number of digits, never right
  const count = (s, re) => (s.match(re) || []).length;
  h.doc.body.classList.remove('rm');
  {
    p.arcade = p.arcade || {}; A.rec(p, 'cr').last = A.clean('cr', { mode: 'all' });
    reset(); A.open('cr');
    ok(/data-act="ab-mode" data-m="big"/.test(app()) && /class="cr-menucoins"/.test(app()) && count(app(), /class="mq-coin"/g) === 4, 'the selector: four modes and the mode\'s coins');
    A.startRound(); ok(said.some(x => x.o && x.o.instr && x.parts.some(q => q.k === 'new_cr_all')), 'Ollie says the mode name (an instruction)');
    await h.flush(); ok(A.view === 'play', 'the round is on');
    const R = A.round; let html = app();
    ok(/class="ab-stage cr-scene"/.test(html) && /id="cr-tray"/.test(html) && /id="cr-pig"/.test(html) && /id="cr-cnt"/.test(html) && /id="cr-ans"/.test(html), 'the scene: tray, piggy bank and its counter, answer box');
    ok(/class="cr-ollie"/.test(html) && /pip-eyes/.test(html) && !/teal/i.test(html), 'QA-2: Ollie the owl');
    ok(count(html, /class="mq-coin"/g) === R.f.n && /class="cr-coins cr-drop"/.test(html), 'Math Trail\'s coins, one per coin in the set, dropping in');
    ok(/id="ab-pad"/.test(html) && count(html, /data-act="ab-key"/g) === 12, 'the number pad');
    /* right: typed, sweep, jingle, counter */
    let t = R.t0; const f1 = R.f; h.setNow(t += 1500); type(f1.answer.toString().slice(0, -1));
    ok(fake['#cr-ans'].textContent === (f1.answer >= 10 ? String(f1.answer).slice(0, -1) : '?'), 'the typed digits show in the answer box');
    const s0 = R.score, m0 = made.length; type(String(f1.answer).slice(-1));
    ok(R.right === 1 && R.score > s0, 'a right answer scores');
    ok(fake['#cr-tray'].classList.contains('cr-hit') && fake['#cr-tray'].classList.contains('cr-swept') && A.fx.inv === 'hit', 'the hit class: the tray is swept');
    ok(count(fake['#cr-fx'].innerHTML, /class="cr-gocoin"/g) === f1.n && A.fx.coins === f1.n && A.fx.parts <= 40, `the ${f1.n} coins fly to the piggy bank (${A.fx.parts} pieces, at most 40)`);
    ok(fake['#cr-ans'].textContent === String(f1.answer) && /cr-ok/.test(fake['#cr-ans'].className), 'the answer box turns green');
    ok(fake['#cr-pig'].classList.contains('cr-yum'), 'the pig gulps');
    await h.flush();
    ok(made.slice(m0).filter(u => /arcade\/coin\.mp3$/.test(u)).length >= 2 && made.slice(m0).some(u => /arcade\/right\.mp3$/.test(u)), 'a jingle of coins');
    ok(fake['#cr-cnt'].textContent === f1.answer + '¢' && C.bank === f1.answer, 'the bank counter shows the cents');
    ok(R.f !== f1 && /cr-drop/.test(fake['#cr-tray'].innerHTML) && fake['#cr-ans'].textContent === '?', 'the next coins drop in');
    /* wrong: wobble, running count, the right total */
    const f2 = R.f; h.setNow(t += 1500); fake['#cr-tray'] = fresh(); const tray = fake['#cr-tray'];
    type(wrongOf(f2.answer));
    ok(R.right === 1 && R.streak === 0 && tray.classList.contains('cr-fizz') && tray.classList.contains('cr-wob') && A.fx.inv === 'fizzle', 'the fizzle class: the tray wobbles');
    const runs = [...tray.innerHTML.matchAll(/class="cr-run" style="--d:(\d+)ms">(\d+)</g)].map(x => [+x[1], +x[2]]);
    let sum = 0; const want = plain(f2.order.map(k => (sum += C.VAL[k])));
    assert.deepStrictEqual(runs.map(x => x[1]), want, 'each coin\'s running count, in order');
    ok(runs.every((x, i) => i === 0 || x[0] > runs[i - 1][0]) && runs[runs.length - 1][0] <= 1000 && runs[0][0] >= 200, 'one after the other, after the wobble, done in about a second');
    ok(C.runEnd(f2) <= 1100 && g.T.reveal >= C.runEnd(f2) && g.T.reveal <= 1300, 'the miss is shown for about 1.2 s');
    ok(fake['#cr-ans'].textContent === String(f2.answer) && /cr-fix/.test(fake['#cr-ans'].className), 'the answer box shows the right total');
    ok(!/cr-gocoin/.test(fake['#cr-fx'].innerHTML), 'nothing flies on a miss');
    await h.flush(); ok(R.f !== f2 || R.queue.length === 0, 'on to the next coins');
    /* Ollie's question button (custom input path of the game: its own data-act reaches onAct) */
    const n0 = said.length; A.onClick({ target: { closest: () => ({ dataset: { act: 'cr-ask' } }) } });
    ok(said.length === n0 + 1 && said[n0].parts[0].k === 'snk_hm_money' && !(said[n0].o && said[n0].o.instr), 'tapping Ollie asks "How much money is this?"');
    /* a wave */
    while (R.right < 10) { h.setNow(t += 900); type(R.f.answer); await h.flush(); }
    ok(R.level === 2 && /Wave 2!/.test(fake['#ab-wave'].innerHTML) && fake['#cr-bank'].classList.contains('cr-party'), 'a wave: the banner and the piggy bank parties');
    /* the end */
    fake['#ab-stage'] = fresh(); h.setNow(R.end + 1); A.tick(); ok(A.view === 'end' && fake['#ab-stage'].classList.contains('away'), 'the coins slide away, then the end screen');
    await h.flush(); ok(/Totals right/.test(app()) && /class="cr-endc"/.test(app()), 'the end screen: totals right, with coins');
    ok(p.arcade.cr.best.all > 0, 'best score saved under its mode');
  }
  /* 4. Easy (the engine's choices) and Big money typed in cents */
  {
    A.rec(p, 'cr').last = A.clean('cr', { mode: 'pn', easy: true }); reset(); A.startRound('cr'); await h.flush(); const R = A.round;
    ok(/ab-choices/.test(app()) && count(app(), /data-act="ab-choice"/g) === 4, 'Easy: four choices');
    const s0 = R.right; A.onChoice(String(R.f.answer)); ok(R.right === s0 + 1 && fake['#cr-tray'].classList.contains('cr-hit'), 'Easy: a right choice sweeps the coins'); await h.flush();
    fake['#cr-tray'] = fresh(); A.onChoice(String(R.choices.find(x => x !== R.f.answer))); ok(fake['#cr-tray'].classList.contains('cr-fizz'), 'Easy: a wrong choice counts it up'); await h.flush();
    A.stop();
    A.rec(p, 'cr').last = A.clean('cr', { mode: 'big' }); reset(); A.startRound('cr'); await h.flush(); const B = A.round;
    const set = C.pool('big').find(s => s.total === 115);
    B.f = Object.assign({}, set, { c: set.c, order: C.listOf(set.c), answer: 115, prompt: '' }); B.typed = '';
    ok(A.press(B, '1', Date.now()).typed === '1' && A.press(B, '1', Date.now()).typed === '11', '$1.15: waits for the third digit');
    const r = A.press(B, '5', Date.now()); ok(r && r.ok && r.val === 115, '$1.15 is typed as 115 cents');
    ok(C.money(115) === '$1.15' && C.money(100) === '$1.00' && C.money(85) === '85¢', 'dollars and cents shown beside a total of 100 or more');
    A.stop();
  }
  /* 5. reduce motion: no falling, no flying coins, no sparkles, no wobble */
  {
    h.doc.body.classList.add('rm');
    A.rec(p, 'cr').last = A.clean('cr', { mode: 'dm' }); reset(); A.startRound('cr'); await h.flush(); const R = A.round;
    ok(!/cr-drop/.test(app()) && /class="cr-coins cr-fadein"/.test(app()), 'reduce motion: the coins appear without falling (a fade)');
    type(R.f.answer); ok(A.fx.inv === 'hit' && A.fx.parts === 0 && A.fx.coins === 0 && !/cr-gocoin|cr-spark/.test(fake['#cr-fx'].innerHTML), 'reduce motion: nothing flies to the bank');
    ok(fake['#cr-cnt'].textContent === R.f.answer + '¢' || C.bank > 0, 'reduce motion: the counter shows the cents at once');
    await h.flush(); fake['#cr-tray'] = fresh(); type(wrongOf(R.f.answer));
    ok(fake['#cr-tray'].classList.contains('cr-fizz') && !fake['#cr-tray'].classList.contains('cr-wob'), 'reduce motion: no wobble');
    ok(/class="cr-run" style="--d:0ms"/.test(fake['#cr-tray'].innerHTML), 'reduce motion: the running count still shows (fading in)');
    ok(A.flying === 0, 'no flying digits');
    const css = fs.readFileSync(CSS, 'utf8');
    ok(/body\.rm \.cr-gocoin, body\.rm \.cr-spark \{ display: none; \}/.test(css) && /body\.rm [^{]*\.cr-coins\.cr-drop \.cr-coin[^{]*\{ animation: none/.test(css), 'reduce motion in the CSS: no flying coins, no drop');
    h.doc.body.classList.remove('rm'); A.stop();
  }
  /* 6. audio keys: every key used is recorded already or listed in tools/new-clips/cr.json; the mode names are instructions */
  {
    const src = fs.readFileSync(FILE, 'utf8'), listed = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'cr.json'), 'utf8'));
    Object.keys(C.NEW).forEach(k => assert.strictEqual(listed['new_cr_' + k], C.NEW[k], 'new-clips/cr.json lists new_cr_' + k));
    ok(Object.keys(listed).length === 5, 'five new lines');
    const keys = [...src.matchAll(/k: '([a-z0-9_]+)'(?!\s*\+)/g)].map(x => x[1]).concat(Object.keys(C.NEW).map(k => 'new_cr_' + k));
    keys.forEach(k => ok(listed[k] !== undefined || (LG.audioPack && LG.audioPack[k]), 'audio key exists: ' + k));
    ok(LG.audioPack.snk_hm_money && LG.audioPack.new_mb_ready && LG.audioPack.cel_great, 'the reused clips are recorded');
    p.settings.readSelf = true; ok(LG.audio.filter([C.ASK]).length === 1, 'readSelf: tapping Ollie still asks (she asked)'); p.settings.readSelf = false;
  }
  /* 7. every class, id and data-act of its own starts with cr- (the shared ab-* are fine; the coin and Ollie drawings are LG.mq.D and LG.art) */
  {
    const src = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const SHARED = /^(ab-|art$|mascot$|ns$|g-cr$)/;
    const cls = [...src.matchAll(/class="([^"$]*)"/g)].flatMap(x => x[1].split(/\s+/)).filter(Boolean);
    ok(cls.length > 10, 'classes found');
    cls.forEach(c => ok(/^cr-/.test(c) || SHARED.test(c), 'prefixed class: ' + c));
    [...src.matchAll(/(?:classList\.(?:add|remove)|bump\([^,]+,)\s*\(?'([^']+)'/g)].forEach(x => ok(/^cr-/.test(x[1]), 'prefixed state class: ' + x[1]));
    [...src.matchAll(/id="([^"]+)"/g)].forEach(x => ok(/^cr-/.test(x[1]), 'prefixed id: ' + x[1]));
    [...src.matchAll(/data-act="([^"]+)"/g)].forEach(x => ok(/^cr-/.test(x[1]), 'prefixed data-act: ' + x[1]));
    const css = fs.readFileSync(CSS, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, '');
    [...css.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(x => x[1]).forEach(c => ok(/^cr-/.test(c) || /^(ab-|g-cr$|rm$|away$|mq-svg$)/.test(c), 'prefixed CSS class: ' + c));
    ok(!/LG\.(app|tix|store|report|kit|data|mb)\b/.test(src), 'touches nothing shared but LG.arcade, LG.art, LG.mq.D and LG.audio');
  }
  console.log(`t-cr: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

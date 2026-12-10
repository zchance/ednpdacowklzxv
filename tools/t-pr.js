/* Pair Pop (games/js/games/pr.js): registration and modes, the pairs of each mode, thousands of boards and pairs per mode (the board always
   balances, Easy has exactly one pair, keys are the unordered pair, a missed pair comes back), a round played through the screen (right,
   wrong, letting go, a pair tapped while the last one finishes), reduce motion, the audio keys and the class prefix.  Run: node tools/t-pr.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
const plain = x => JSON.parse(JSON.stringify(x));
const root = path.join(__dirname, '..', 'games');
const FILE = path.join(root, 'js', 'games', 'pr.js'), CSS = path.join(root, 'css', 'pr.css');

(async () => {
  const h = boot(), { LG, S } = h, A = LG.arcade;
  h.load(FILE);
  const PR = LG.pr;
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B', pronouns: 'she' }); S.setCurrent(p.id);
  let seed = 5; const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const app = () => h.doc.getElementById('app').innerHTML;

  /* 1. registration and modes */
  ok(A.games().map(g => g.id).includes('pr'), 'Pair Pop registers');
  const g = A.game('pr');
  assert.deepStrictEqual(plain(g.modes.map(m => m.id)), ['m10', 'm20', 't100', 'm100'], 'four modes, easy to hard');
  assert.deepStrictEqual(plain(g.modes.map(m => m.label)), ['Make 10', 'Make 20', 'Make 100 (tens)', 'Make 100']);
  ok(g.input === 'custom' && g.easy === true, 'custom input, with an Easy switch');
  ok(A.bestKey('pr', { mode: 'm20' }) === 'm20' && A.bestKey('pr', { mode: 'm20', easy: true }) === 'm20:easy', 'a best score per mode and Easy');
  ok(A.clean('pr', { mode: 'zz', easy: 'x' }).mode === 'm10' && A.clean('pr', { mode: 'zz', easy: 'x' }).easy === true, 'a bad choice is cleaned');
  ok(A.labelOf('pr', { mode: 't100', easy: true }) === 'Make 100 (tens) (easy)', 'label');

  /* 2. the pairs of each mode: a <= b, a + b = target, both numbers of the mode, unique keys */
  const WANT = { m10: 5, m20: 10, t100: 5, m100: 50 };
  PR.MODES.forEach(m => {
    const L = PR.pairs(m.id), keys = new Set();
    ok(L.length === WANT[m.id], `${m.id}: ${L.length} pairs`);
    L.forEach(f => {
      ok(f.a <= f.b && f.a + f.b === m.T && m.vals.includes(f.a) && m.vals.includes(f.b), 'a right pair: ' + f.key);
      ok(f.key === `pr:${m.T}:${f.a}+${f.b}` && !keys.has(f.key), 'a stable, unique key'); keys.add(f.key);
      ok(PR.check(f, `${f.b}+${f.a}`) && PR.check(f, `${f.a}+${f.b}`) && !PR.check(f, `${f.a}+${f.b + 1}`), 'check: either order right, a near miss wrong');
    });
    if (m.id === 't100') ok(L.every(f => f.a % 10 === 0 && f.b % 10 === 0), 'tens only');
    if (m.id === 'm10') ok(m.vals.every(v => v >= 1 && v <= 9), 'never 0 or 10 or more in Make 10');
    assert.deepStrictEqual(plain(PR.pairs(m.id).map(f => f.key)), plain(L.map(f => f.key)), 'keys stable between calls');
  });

  /* 3. thousands of pairs per mode, normal and Easy: the board's rules hold after every pair */
  const KEYRE = /^pr:(10|20|100):(\d+)\+(\d+)$/;
  for (const m of PR.MODES) for (const easy of [false, true]) {
    const R = PR.newRound({ mode: m.id, easy }, p, 0, rand), P = R.pr, keys = new Set(R.list.map(f => f.key));
    let now = 0, rights = 0, wrongs = 0, sawItem = 0;
    for (let i = 0; i < 2000; i++) {
      /* the board */
      const b = P.slots.filter(Boolean);
      ok(b.length === P.n && P.n === (easy ? 9 : 12), 'a full board');
      ok(b.every(x => m.vals.includes(x.v) && m.vals.includes(m.T - x.v)), 'every number and its partner belong to the mode');
      ok(new Set(b.map(x => x.id)).size === b.length, 'bubble ids unique');
      if (easy) {
        ok(PR.validPairs(P) === 1, `Easy: exactly one pair (${b.map(x => x.v)})`);
        ok(b.filter(x => PR.isDecoy(P, x)).length === 7, 'the other seven can never make the target');
      } else {
        ok(PR.balanced(P), `every bubble's partner is on the board (${b.map(x => x.v)})`);
        ok(PR.validPairs(P) >= 6, 'several pairs to find');
      }
      /* the item: a right pair of the mode with its stable key */
      const f = R.f, mk = KEYRE.exec(f.key);
      ok(mk && +mk[1] === m.T && +mk[2] + +mk[3] === m.T && +mk[2] <= +mk[3] && keys.has(f.key), 'an item key: ' + f.key);
      /* tap: mostly a right pair, sometimes a wrong one */
      const good = [], bad = [];
      for (let x = 0; x < b.length; x++) for (let y = x + 1; y < b.length; y++) (b[x].v + b[y].v === m.T ? good : bad).push([b[x], b[y]]);
      const wrong = rand() < 0.25 && bad.length, [u, v] = (wrong ? bad : good)[Math.floor(rand() * (wrong ? bad : good).length)];
      now += 900; const res = PR.playPair(R, u.id, v.id, now);
      ok(res && res.ok === !wrong, 'answered through the engine');
      if (wrong) {
        wrongs++; ok(res.f.key === PR.keyOf(m.T, u.v, m.T - u.v), 'a wrong pair is charged to the pair the first bubble needed');
        ok(P.slots.some(x => x && x.id === u.id) && P.slots.some(x => x && x.id === v.id), 'a wrong pair stays on the board');
      } else {
        rights++; ok(res.f.key === PR.keyOf(m.T, u.v, v.v), 'a right pair is credited to the pair she made');
        ok(!P.slots.some(x => x && (x.id === u.id || x.id === v.id)), 'a right pair leaves');
        const fr = res.refill.fresh.map(i => P.slots[i].v); ok(fr.length === 2 && fr[0] + fr[1] === m.T, 'two new bubbles that make the target float in');
        if (easy) ok(res.refill.swap.every(i => PR.isDecoy(P, P.slots[i])), 'Easy: a changed bubble is safe');
        sawItem++;
      }
      now += 200;
    }
    ok(Object.keys(R.facts).every(k => { const x = KEYRE.exec(k); return x && +x[2] + +x[3] === +x[1] && +x[2] <= +x[3]; }), 'stats only under pair keys');
    ok(R.list.every(f => R.facts[f.key] && R.facts[f.key].n > 0), 'every pair of the mode came up');
    ok(rights > 1000 && wrongs > 200 && R.total === 2000, `${m.id}${easy ? ' easy' : ''}: ${rights} right, ${wrongs} wrong`);
  }

  /* 4. a missed pair comes back: it floats in again within a few pairs */
  {
    const R = PR.newRound({ mode: 'm10' }, p, 0, rand), P = R.pr; let now = 1000;
    const b = P.slots.filter(Boolean), u = b.find(x => x.v === 3) || b[0], need = 10 - u.v, miss = PR.keyOf(10, u.v, need);
    const v = b.find(x => x.id !== u.id && x.v + u.v !== 10);
    const before = (R.facts[miss] || { x: 0 }).x;
    PR.playPair(R, u.id, v.id, now); ok(R.facts[miss].x === before + 1, 'the miss is counted on ' + miss);
    let back = false;
    for (let i = 0; i < 6 && !back; i++) {
      const bb = P.slots.filter(Boolean), pair = (() => { for (const x of bb) { const y = bb.find(z => z.id !== x.id && z.v + x.v === 10 && PR.keyOf(10, x.v, z.v) !== miss); if (y) return [x, y]; } for (const x of bb) { const y = bb.find(z => z.id !== x.id && z.v + x.v === 10); if (y) return [x, y]; } })();
      now += 900; const res = PR.playPair(R, pair[0].id, pair[1].id, now);
      const fr = res.refill.fresh.map(k => P.slots[k].v).sort((a, c) => a - c);
      if (PR.keyOf(10, fr[0], fr[1]) === miss) back = true;
    }
    ok(back, 'the missed pair floats in again');
  }

  /* 5. a round on the screen: tapping, letting go, right, wrong, a pair tapped while the last one finishes */
  const made = []; A._mk = url => { made.push(url); return { play: () => Promise.resolve(), pause() {}, addEventListener() {} }; }; A.snd.bad = {};
  const fake = {}; const fresh = () => { const s = new Set(); return { innerHTML: '', textContent: '', className: '', style: { setProperty(k, v) { this[k] = v; } }, dataset: {}, offsetWidth: 0, classList: { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => ((f === undefined ? !s.has(x) : f) ? s.add(x) : s.delete(x)), contains: x => s.has(x) }, setAttribute() {}, insertAdjacentHTML(w, x) { this.innerHTML += x; }, querySelector: () => null, getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }) }; };
  h.doc.querySelector = sel => (fake[sel] = fake[sel] || fresh());
  const reset = () => Object.keys(fake).forEach(k => delete fake[k]);
  const click = (act, data) => A.onClick({ target: { closest: () => ({ dataset: Object.assign({ act }, data || {}) }) } });
  const said = []; LG.audio.say = (parts, o) => { said.push({ parts: [].concat(parts), o }); return Promise.resolve(true); };
  const pairOn = (P, right, not) => { const b = P.slots.filter(Boolean); for (const x of b) for (const y of b) if (x.id !== y.id && (x.v + y.v === P.T) === right && !(not || []).includes(x.id) && !(not || []).includes(y.id)) return [x, y]; return null; };
  {
    A.open('pr'); const menu = app();
    ok(/data-act="ab-mode" data-m="t100"/.test(menu) && /data-act="pr-easy"/.test(menu) && /Pop two bubbles that make 10/.test(menu), 'the selector: four modes, its own Easy switch and a hint');
    click('pr-easy'); ok(p.arcade.pr.last.easy === true && /pr-eon/.test(app()), 'Easy on'); click('pr-easy'); ok(p.arcade.pr.last.easy === false, 'and off');
    click('ab-mode', { m: 'm20' }); ok(p.arcade.pr.last.mode === 'm20', 'mode chosen');
    reset(); A.startRound(); const st = said.find(x => x.o && x.o.instr); ok(st && st.parts.some(q => q.k === 'new_pr_m20'), 'Ollie says the mode name (an instruction)');
    await h.flush(); ok(A.view === 'play', 'the round is on');
    const R = A.round, P = R.pr, html = app();
    ok(/class="ab ab-play g-pr[^"]*nopad/.test(html) && /id="pr-goal"[^>]*>Make <em>20<\/em>!/.test(html), 'the big sign: Make 20!');
    ok((html.match(/data-act="pr-bub"/g) || []).length === 12 && /class="art mascot"/.test(html), 'twelve bubbles and Ollie');
    let t = R.t0;
    /* letting go: tap the same bubble twice */
    const one = P.slots[0]; click('pr-bub', { id: String(one.id) }); ok(P.sel === one.id && fake['#pr-b' + one.id].classList.contains('pr-on'), 'a tap chooses a bubble');
    click('pr-bub', { id: String(one.id) }); ok(P.sel === null && !fake['#pr-b' + one.id].classList.contains('pr-on') && R.total === 0, 'the same bubble again lets it go, nothing answered');
    /* right */
    let [x, y] = pairOn(P, true); t += 1200; h.setNow(t);
    click('pr-bub', { id: String(x.id) }); click('pr-bub', { id: String(y.id) });
    ok(R.total === 1 && R.right === 1 && R.score > 0, 'a right pair scores');
    ok(fake['#pr-b' + x.id].classList.contains('pr-go') && fake['#pr-b' + y.id].classList.contains('pr-go') && A.fx.pop === 'hit', 'they fly together (the hit)');
    ok(A.fx.parts > 0 && A.fx.parts <= PR.MAX_PARTS && /class="pr-burst"/.test(fake['#pr-fx'].innerHTML) && /class="pr-sum">20</.test(fake['#pr-fx'].innerHTML), 'and burst into 20, at most 40 droplets');
    ok(/13 \+ 7|\d+ \+ \d+ = <em>20<\/em>/.test(fake['#pr-goal'].innerHTML) && fake['#pr-goal'].classList.contains('pr-good'), 'the sign shows the pair made');
    ok(made.some(u => /right\.mp3$/.test(u)), 'the right sound');
    const gone = [x.id, y.id]; await h.flush();
    ok(!P.slots.some(b => b && gone.includes(b.id)) && P.slots.filter(Boolean).length === 12, 'two new bubbles in their place');
    ok(Object.keys(fake).filter(k => /^#pr-s\d+$/.test(k) && /pr-in/.test(fake[k].innerHTML)).length === 2, 'they float in');
    ok(fake['#pr-goal'].innerHTML === 'Make <em>20</em>!', 'the sign is back');
    /* wrong */
    [x, y] = pairOn(P, false); const sc = R.score, mk0 = PR.keyOf(20, x.v, 20 - x.v), x0 = (R.facts[mk0] || { x: 0 }).x; t += 900; h.setNow(t);
    click('pr-bub', { id: String(x.id) }); click('pr-bub', { id: String(y.id) });
    ok(R.total === 2 && R.right === 1 && R.score === sc && R.streak === 0, 'a wrong pair scores nothing');
    ok(fake['#pr-b' + x.id].classList.contains('pr-bonk') && fake['#pr-b' + y.id].classList.contains('pr-bonk') && A.fx.pop === 'bonk', 'they bonk apart (the fizzle)');
    const partner = P.slots.find(b => b && b.id === A.fx.glow); ok(partner && partner.v === 20 - x.v && fake['#pr-b' + partner.id].classList.contains('pr-glow'), 'the partner the first bubble needed glows');
    ok(fake['#pr-goal'].classList.contains('pr-fix') && fake['#pr-goal'].innerHTML === `${x.v} + ${20 - x.v} = <em>20</em>`, 'the sign shows the right fact');
    ok(R.facts[mk0].x === x0 + 1, 'the miss is kept on the needed pair');
    await h.flush(); ok(P.slots.some(b => b && b.id === x.id), 'the wrong pair stays on the board');
    /* a pair tapped while the last one is still finishing goes in right after */
    [x, y] = pairOn(P, true); t += 700; h.setNow(t); click('pr-bub', { id: String(x.id) }); click('pr-bub', { id: String(y.id) });
    const [x2, y2] = pairOn(P, true); ok(R.busy && R.total === 3, 'the pair is in, the engine is busy');
    click('pr-bub', { id: String(x2.id) }); click('pr-bub', { id: String(y2.id) }); ok(P.pend && R.total === 3, 'the next pair waits');
    await h.flush(); ok(R.total === 4 && R.right === 3 && !P.pend, 'and goes in when the last one has finished');
    /* waves: 10 right */
    for (let i = 0; i < 8; i++) { const q = pairOn(P, true); t += 800; h.setNow(t); click('pr-bub', { id: String(q[0].id) }); click('pr-bub', { id: String(q[1].id) }); await h.flush(); }
    ok(R.right === 11 && R.level === 2 && /Wave 2!/.test(fake['#ab-wave'].innerHTML) && fake['#pr-grid'].classList.contains('pr-w1'), 'a wave: the banner, new bubble colours');
    h.setNow(R.end + 1); A.tick(); await h.flush();
    ok(A.view === 'end' && /Pairs made/.test(app()) && /Make 20/.test(app()), 'the end screen');
    ok(p.arcade.pr.rounds.length === 1 && p.arcade.pr.rounds[0].k === 'Make 20' && p.arcade.pr.best.m20 === R.score, 'saved, with its best score');
  }

  /* 6. Easy on the screen: 9 bubbles; a wrong first bubble whose partner is not there shows a ghost of it */
  {
    p.arcade.pr.last = A.clean('pr', { mode: 'm10', easy: true }); reset(); A.startRound(); await h.flush();
    const R = A.round, P = R.pr; ok((app().match(/data-act="pr-bub"/g) || []).length === 9 && PR.validPairs(P) === 1, 'Easy: a 3 x 3 board with one pair');
    ok(/class="pr-pips"/.test(app()), 'Make 10 Easy: dots under the numbers for counting');
    const d = P.slots.filter(b => PR.isDecoy(P, b)), u = d[0], v = d.find(b => b.id !== u.id);
    click('pr-bub', { id: String(u.id) }); click('pr-bub', { id: String(v.id) });
    ok(A.fx.pop === 'bonk' && A.fx.glow === null && A.fx.need === 10 - u.v && /class="pr-ghost"[^>]*>\d+</.test(fake['#pr-b' + u.id].innerHTML), 'no partner on the board: a ghost of it');
    await h.flush(); const q = pairOn(P, true); click('pr-bub', { id: String(q[0].id) }); click('pr-bub', { id: String(q[1].id) }); await h.flush();
    ok(R.right === 1 && PR.validPairs(P) === 1, 'after a pair: still exactly one pair');
    A.stop();
  }

  /* 7. reduce motion: nothing flies, no droplets; a fade out and a fade in */
  {
    h.doc.body.classList.add('rm');
    p.arcade.pr.last = A.clean('pr', { mode: 't100' }); reset(); A.startRound(); await h.flush();
    const R = A.round, P = R.pr, [x, y] = pairOn(P, true);
    click('pr-bub', { id: String(x.id) }); click('pr-bub', { id: String(y.id) });
    ok(R.right === 1 && fake['#pr-b' + x.id].classList.contains('pr-fade') && !fake['#pr-b' + x.id].classList.contains('pr-go'), 'reduce motion: the pair fades');
    ok(A.fx.parts === 0 && A.fx.fly === 0 && fake['#pr-fx'].innerHTML === '' && A.flying === 0 && fake['#pr-b' + x.id].style['--tx'] === undefined, 'nothing flies, no burst');
    await h.flush();
    const [u, v] = pairOn(P, false); click('pr-bub', { id: String(u.id) }); click('pr-bub', { id: String(v.id) });
    ok(fake['#pr-b' + u.id].style['--bx'] === undefined, 'reduce motion: no bonk travel');
    const css = fs.readFileSync(CSS, 'utf8');
    ok(/body\.rm \.pr-slot[^{]*\{\s*animation:\s*none/.test(css), 'no bobbing');
    ok(/body\.rm \.pr-bub\.pr-in[^{]*\{\s*animation:\s*prFadeIn/.test(css) && /@keyframes prFadeIn \{ from \{ opacity: 0; \} \}/.test(css), 'new bubbles only fade in');
    ok(/body\.rm \.pr-burst s, body\.rm \.pr-ring \{ display: none; \}/.test(css) && /body\.rm \.pr-bub\.pr-bonk, body\.rm \.pr-bub\.pr-glow \{ animation: none !important; transform: none; \}/.test(css), 'no droplets, no bonk, no pulsing');
    h.doc.body.classList.remove('rm'); A.stop();
  }

  /* 8. audio: every key used exists (recorded or listed as a new line) */
  {
    const clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'pr.json'), 'utf8'));
    Object.keys(PR.NEW).forEach(k => ok(clips[k] === PR.NEW[k], 'new-clips/pr.json lists ' + k));
    ok(Object.keys(clips).every(k => /^new_pr_/.test(k)), 'new lines are new_pr_*');
    const used = [g.lines.title].concat(PR.MODES.map(m => g.lines.mode({ mode: m.id })));
    used.forEach(l => ok(l && (LG.audioPack[l.k] || clips[l.k]), 'audio key exists: ' + l.k));
    ok(LG.audioPack.mt_make_10, 'Make 10 reuses the recorded "make ten!"');
    const src = fs.readFileSync(FILE, 'utf8');
    (src.match(/AB\.play\('(\w+)'/g) || []).forEach(s => ok(A.SND.includes(s.match(/'(\w+)'/)[1]), 'an engine sound: ' + s));
  }

  /* 9. every class, id and data-act of its own is prefixed pr- (the shared ab-* are fine) */
  {
    const src = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const tokens = [];
    for (const m of src.matchAll(/class="([^"]*)"/g)) {
      const exprs = m[1].match(/\$\{[^}]*\}/g) || [];
      exprs.forEach(e => (e.match(/'([^']*)'/g) || []).forEach(q => q.slice(1, -1).split(/\s+/).forEach(t => t && tokens.push(t))));
      m[1].replace(/\$\{[^}]*\}/g, ' ').split(/\s+/).forEach(t => t && tokens.push(t));
    }
    const bad = tokens.filter(t => !/^(pr-|ab-)/.test(t) && !/^(pr-[\w-]*|\d+)$/.test(t));
    ok(!bad.length, 'class names prefixed: ' + bad.join(' '));
    for (const m of src.matchAll(/classList\.(?:add|remove|toggle)\(([^)]*)\)/g)) (m[1].match(/'([^']+)'/g) || []).forEach(s => ok(/^'pr-/.test(s), 'a class set in code: ' + s));
    for (const m of src.matchAll(/data-act="([^"]*)"/g)) ok(/^pr-/.test(m[1]), 'data-act prefixed: ' + m[1]);
    for (const m of src.matchAll(/ id="([^"]*)"/g)) ok(/^pr-/.test(m[1]), 'id prefixed: ' + m[1]);
    for (const m of src.matchAll(/bump\('([^']+)', '([^']+)'\)/g)) ok(/^#pr-/.test(m[1]) && /^pr-/.test(m[2]), 'bump prefixed: ' + m[0]);
    const css = fs.readFileSync(CSS, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^}]*\}/g, '{}');
    const sels = css.match(/\.[a-zA-Z][\w-]*/g) || [];
    const badc = sels.filter(s => !/^\.(pr-|ab-|g-pr$|away$|art$|rm$)/.test(s));
    ok(!badc.length, 'CSS classes prefixed: ' + badc.join(' '));
    ok(!/\b(alien|teal helper)\b/i.test(src), 'QA-2: only Ollie');
  }

  console.log(`t-pr: all checks passed (${checks})`);
})().catch(e => { console.error(e); process.exit(1); });

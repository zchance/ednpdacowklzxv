/* Number Line Race: Pip hops along a number line to the flag; a friendly duck "races" along too (it just wanders, nobody loses).
   Beginner: 0-10 line, a dot die (1-3, then 1-6), plus only; hop one space at a time and count each hop aloud (NLR-009).
   Kindergarten: plus and minus within 10 (hop one space at a time), then counting on and back across 11 to 20 (NLR-010).
   1st grade: facts within 20 by tapping where Pip lands, bridging through 10, then 0-100 with a tens die and a ones die (NLR-011).
   2nd grade: 0-100 with two-digit moves, skip counting cards, even or odd on landing, then 0-1,000 (NLR-012).
   3rd grade (NLR-013): equal jumps (multiply and divide within 100), rounding, and fractions on a 0-1 or 0-2 line. */
(function (LG) {
  const M = LG.art.more, art = LG.art;
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => ({ k: 'num_' + n, t: String(W[n] || n) });
  const NP = n => LG.kit.numParts(n);
  const PLUS = { k: 'nw_plus', t: 'plus' }, MINUS = { k: 'nw_minus', t: 'minus' };
  const ON = { k: 'nlr_on', t: 'Pip is on' }, WHERE = { k: 'nlr_where', t: 'Where does Pip land?' };
  const flag = `<svg viewBox="0 0 40 60" class="nlr-flag-art"><path d="M8 4v54" stroke-width="5" fill="none"/><path d="M10 6h24l-6 9 6 9H10z" fill="#ff5a5f"/></svg>`;
  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
  const die = (k, sign) => `<span class="nlr-die"><svg viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="16" fill="#fff" stroke="#3a2f5b" stroke-width="5"/>${PIPS[k].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#3a2f5b"/>`).join('')}</svg><b>${sign}${k}</b></span>`;
  const DEN = { 2: ['nw_half', 'nw_halves', 'half'], 3: ['nw_third', 'nw_thirds', 'third'], 4: ['nw_fourth', 'nw_fourths', 'fourth'], 6: ['nw_sixth', 'nw_sixths', 'sixth'], 8: ['nw_eighth', 'nw_eighths', 'eighth'] };
  function fracParts(n, d) { if (n === 0) return [num(0)]; if (n === d) return [num(1)]; if (n % d === 0) return [num(n / d)]; return [num(n)].concat([{ k: DEN[d][n === 1 ? 0 : 1], t: DEN[d][2] + (n === 1 ? '' : 's') }]); }
  const fracHTML = (n, d) => (n === 0 ? '0' : n % d === 0 ? String(n / d) : `<span class="fr"><i>${n}</i><i>${d}</i></span>`);
  const ZIP = () => `<div class="nlr-zip" style="--z:${Math.random().toFixed(2)}">${art.pic('duck')}</div>`;
  const fresh = (c, arr, pre) => { const f = arr.filter(x => !c.recent.includes(pre + x)); return c.pick(f.length ? f : arr); };
  function others(c, ans, cand, lo, hi) {
    let w = c.shuffle([...new Set(cand.filter(x => x >= lo && x <= hi && x !== ans))]).slice(0, 2);
    for (let d = 1; w.length < 2 && d < 500; d++) [ans + d, ans - d].forEach(x => { if (w.length < 2 && x >= lo && x <= hi && x !== ans && !w.includes(x)) w.push(x); });
    return w;
  }
  const seq = (from, to, step) => { const out = []; if (from < to) for (let v = from + step; v <= to; v += step) out.push(v); else for (let v = from - step; v >= to; v -= step) out.push(v); return out; };
  const countParts = (steps) => (steps.length <= 10 ? steps.flatMap(v => NP(v)) : steps.slice(-3).flatMap(v => NP(v)));

  /* ----- hop mode (B and K within 10): tap the stones one hop at a time, each hop counted aloud ----- */
  function hopItem(c, o) {
    const p = o.p, k = o.k, dir = o.dir, x = p + dir * k, n = 11;
    const stones = Array.from({ length: n }, (_, i) => ({ id: 's' + i, label: String(i), hear: [num(i)] }));
    const sentence = [num(p), dir > 0 ? PLUS : MINUS, num(k), { k: 'nw_equals', t: 'equals' }, num(x)];
    const it = {
      key: `${p}${dir > 0 ? '+' : '-'}${k}`, skill: o.skill, mode: 'hop', type: 'hop', get answer() { return 's' + (this.cur + this.dir); }, cards: stones, pos: p, n, cur: p, hops: 0, dir, k, x, cls: 'nlr nlrK n0',
      caption: `Pip is on ${p}. ${dir > 0 ? 'Hop' : 'Hop back'} ${k}!`,
      prompt: [ON, num(p), dir > 0 ? PLUS : MINUS, num(k), { k: 'nlr_where', t: 'Where does Pip land?' }].slice(0, 4).concat([{ k: 'nlr_hop', t: 'Hop' }, num(k), { k: 'nlr_more', t: 'more!' }].slice(0, 0)),
      target: `<span class="nlr-q">${dir > 0 ? die(k, '+') : `<span class="nlr-die minus"><b>←</b><b>−${k}</b></span>`}</span>`,
      hintEl: () => document.querySelector(`[data-id="s${it.cur + dir}"]`),
      hint2Replace: [dir > 0 ? { k: 'nlr_right', t: 'Go right for plus!' } : { k: 'nlr_left', t: 'Go left for minus!' }, { k: 'nlr_count', t: 'Count the hops with me.' }], hint2Caption: dir > 0 ? 'Go right for plus! Count the hops.' : 'Go left for minus! Count the hops.',
      hint3: Array.from({ length: k }, (_, i) => num(i + 1)).concat(sentence), hint3Caption: `${p} ${dir > 0 ? '+' : '−'} ${k} = ${x}. Can you hop it?`,
      extraKeys: ['nlr_win', 'nlr_landed', 'fb_try', 'nlr_count', 'nlr_hop', 'nlr_more', 'nw_equals'],
    };
    it.prompt = [ON, num(p), dir > 0 ? PLUS : MINUS, num(k), { k: 'nlr_where', t: 'Where does Pip land?' }];
    return it;
  }
  function movePip(i) { const b = document.querySelector('.nlr-board'), pip = document.querySelector('.nlr-pip'); if (!b || !pip) return; b.style.setProperty('--pos', i); pip.classList.remove('jump'); void pip.offsetWidth; pip.classList.add('jump'); }
  function replay(it, api) { // NLR-017: hop by hop with counting, on the stones
    const steps = seq(it.p0 == null ? it.pos : it.p0, it.x, 1); steps.forEach((v, i) => setTimeout(() => { const e = api.el('s' + v); if (e) { e.classList.add('glow'); setTimeout(() => e.classList.remove('glow'), 520); } }, 500 * i));
  }
  function hopTap(id, api) {
    const K = api.K, it = K.item; if (it.mode !== 'hop') return; const idx = +id.slice(1);
    if (idx === it.cur + it.dir) {
      it.cur = idx; it.hops++; movePip(idx); api.sfx('pop'); api.setCap(`${it.hops}`);
      if (it.hops === it.k) {
        const x = it.x; api.right(null, { caption: `Yes! Pip landed on ${x}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'nlr_landed', t: 'Pip landed on' }, num(x)].concat(x === 10 ? [{ k: 'nlr_win', t: 'Pip made it to the flag!' }] : []), wait: 8000 }, { a: x });
      } else api.say(num(it.hops)).then(ok => { if (ok) api.armIdle(); });
      return;
    }
    // a wrong hop: counting the start space as hop one, or the wrong direction, or a stone too far
    const startTap = idx === it.cur;
    const count = Array.from({ length: it.k }, (_, i) => num(i + 1));
    it.p0 = it.pos; replay(Object.assign({}, it, { pos: it.pos }), api);
    it.cur = it.pos; it.hops = 0; movePip(it.pos);
    api.wrong(api.el(id), startTap ? { caption: 'Hops start from the next space. Count with me.', parts: [{ k: 'nlr_count', t: 'Count the hops with me.' }].concat(count) } : { caption: "Let's count the hops again.", parts: count.concat([{ k: 'fb_try', t: "Let's try another one." }]) }, { a: idx });
  }

  /* ----- landing mode: a ruler and three numbers to choose from ----- */
  function ruler(o) {
    const { min, max, major, minor, pos, labelOf } = o, pct = v => ((v - min) / (max - min)) * 100;
    let tk = ''; for (let v = min; v <= max + 1e-9; v += minor) { const mj = Math.abs(((v - min) / major) - Math.round((v - min) / major)) < 1e-9; tk += `<i class="tk${mj ? ' mj' : ''}" style="left:${pct(v)}%"></i>`; if (mj) tk += `<b class="tl" style="left:${pct(v)}%">${labelOf ? labelOf(v) : v}</b>`; }
    return `<div class="nlr-board2" style="--pct:${pct(pos)}%"><div class="nlr-sky"><div class="nlr-pip">${art.mascot('happy')}</div>${ZIP()}<div class="nlr-flag2">${flag}</div></div><div class="nlr-ruler">${tk}</div></div>`;
  }
  const numCard = (v, fmtv) => ({ id: 'n' + v, label: String(v), hear: NP(v), html: `<span class="num"><b>${fmtv ? fmtv(v) : v}</b></span>` });
  function landItem(c, o) {
    const ans = o.ans, cards = c.shuffle([ans].concat(o.wrong)).map(v => Object.assign(numCard(v, o.fmt), { ok: v === ans })), steps = o.steps || [];
    const sayAns = NP(ans);
    return {
      key: o.key, skill: o.skill, mode: 'line', type: 'land', answer: 'n' + ans, cards, cls: 'n3 nlr nlr-line', caption: o.caption, prompt: o.prompt, promptShort: o.prompt,
      ruler: ruler(Object.assign({ pos: o.start }, o.line)), target: o.targetHTML || (o.show ? `<span class="nlr-q"><b class="eq">${o.show}</b></span>` : ''),
      right: () => { const pip = document.querySelector('.nlr-board2'); if (pip) { pip.style.setProperty('--pct', ((ans - o.line.min) / (o.line.max - o.line.min)) * 100 + '%'); const pp = document.querySelector('.nlr-board2 .nlr-pip'); if (pp) { pp.classList.remove('jump'); void pp.offsetWidth; pp.classList.add('jump'); } } return { caption: `Yes! ${o.say(ans)}`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(countParts(steps), [{ k: 'nlr_landed', t: 'Pip landed on' }], sayAns), wait: 9000 }; },
      wrong: cd => ({ caption: "Let's count the hops again.", parts: countParts(steps).concat([{ k: 'fb_try', t: "Let's try another one." }]) }),
      hint1: o.prompt, hint2Drop: true, hint2Replace: o.hint2 || undefined, hint3: countParts(steps).concat(o.sentence || sayAns), hint3Caption: `${o.say(ans)}! Can you tap it?`,
      extraKeys: ['nlr_landed', 'fb_try', 'nlr_count', 'nw_equals', 'nlr_bridge'],
    };
  }

  const GEN = {
    die3: c => hopItem(c, (() => { const k = 1 + c.rnd(3), p = c.rnd(11 - k); return { skill: 'die3', p, k, dir: 1 }; })()),
    die6: c => hopItem(c, (() => { const k = 1 + c.rnd(6), p = c.rnd(11 - k); return { skill: 'die6', p, k, dir: 1 }; })()),
    plus: c => hopItem(c, (() => { const k = 1 + c.rnd(5), p = c.rnd(11 - k); return { skill: 'plus', p, k, dir: 1 }; })()),
    minus: c => hopItem(c, (() => { const k = 1 + c.rnd(5), p = k + c.rnd(11 - k); return { skill: 'minus', p, k, dir: -1 }; })()),
    near: c => {
      const plus = c.rnd(2) === 0; let a, b;
      if (plus) { a = 5 + c.rnd(10); b = 2 + c.rnd(4); if (a + b > 20) a = 20 - b - c.rnd(3); } else { a = 12 + c.rnd(9); b = 2 + c.rnd(4); }
      const ans = plus ? a + b : a - b;
      return landItem(c, { key: `near:${a}${plus ? '+' : '-'}${b}`, skill: 'near', ans, wrong: others(c, ans, [ans + 1, ans - 1, plus ? a - b : a + b], 0, 20), start: a, line: { min: 0, max: 20, major: 1, minor: 1 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Pip is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Where does Pip land?`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`, steps: seq(a, ans, 1), sentence: NP(a).concat([plus ? PLUS : MINUS], NP(b), [{ k: 'nw_equals', t: 'equals' }], NP(ans)),
        targetHTML: '' });
    },
    add20: c => {
      const plus = c.rnd(10) < 7; let a, b;
      if (plus) { a = 2 + c.rnd(13); b = 2 + c.rnd(Math.min(8, 20 - a - 1)); } else { a = 8 + c.rnd(13); b = 2 + c.rnd(Math.min(9, a - 1)); }
      const ans = plus ? a + b : a - b;
      return landItem(c, { key: `a20:${a}${plus ? '+' : '-'}${b}`, skill: 'add20', ans, wrong: others(c, ans, [ans + 1, ans - 1, plus ? Math.max(0, a - b) : a + b, ans + 2], 0, 20), start: a, line: { min: 0, max: 20, major: 1, minor: 1 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Pip is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Where does Pip land?`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`, steps: seq(a, ans, 1), sentence: NP(a).concat([plus ? PLUS : MINUS], NP(b), [{ k: 'nw_equals', t: 'equals' }], NP(ans)) });
    },
    bridge: c => {
      const plus = c.rnd(2) === 0; let a, b;
      if (plus) { a = 5 + c.rnd(5); b = 11 - a + c.rnd(Math.max(1, Math.min(9 - 1, 20 - a - (11 - a)))) ; if (a + b > 20) b = 20 - a; } else { a = 12 + c.rnd(8); b = a - 10 + 1 + c.rnd(Math.min(5, 10 - 1)); if (b >= a) b = a - 2; }
      const ans = plus ? a + b : a - b;
      return landItem(c, { key: `br:${a}${plus ? '+' : '-'}${b}`, skill: 'bridge', ans, wrong: others(c, ans, [ans + 1, ans - 1, ans + 10, ans - 10, plus ? a - b : a + b], 0, 20), start: a, line: { min: 0, max: 20, major: 1, minor: 1 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Pip is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Hop to ten first!`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`, steps: seq(a, ans, 1),
        hint2: [{ k: 'nlr_bridge', t: 'Hop to ten first, then the rest!' }], sentence: NP(a).concat([plus ? PLUS : MINUS], NP(b), [{ k: 'nw_equals', t: 'equals' }], NP(ans)) });
    },
    tens: c => {
      let s, t, o, ans; for (let i = 0; i < 40; i++) { s = c.rnd(40); t = 1 + c.rnd(5); o = c.rnd(10); ans = s + 10 * t + o; if (ans <= 100) break; }
      const alt = s + 10 * o + t;
      return landItem(c, { key: `tens:${s}:${t}:${o}`, skill: 'tens', ans, wrong: others(c, ans, [alt, ans + 10, ans - 10, ans + 1, ans - 1], 0, 100), start: s, line: { min: 0, max: 100, major: 10, minor: 1 },
        caption: `Pip is on ${s}. Jump ${t} tens and ${o} ones.`, prompt: [ON].concat(NP(s), [{ k: 'nlr_jump', t: 'Jump' }], NP(t), [{ k: 'nlr_tens', t: 'tens' }], o ? [{ k: 'mt_and', t: 'and' }].concat(NP(o), [{ k: 'nlr_ones', t: 'ones' }]) : [], [WHERE]), say: x => `${s} + ${10 * t} + ${o} = ${x}`,
        steps: seq(s, s + 10 * t, 10).concat(o ? seq(s + 10 * t, ans, 1) : []), targetHTML: `<span class="nlr-dice2"><span class="tens"><b>${t}</b>tens</span><span class="ones"><b>${o}</b>ones</span></span>` });
    },
    jumps100: c => {
      const plus = c.rnd(10) < 7; let a, b, ans;
      for (let i = 0; i < 40; i++) { if (plus) { a = 10 + c.rnd(60); b = 11 + c.rnd(40); ans = a + b; if (ans <= 100) break; } else { a = 30 + c.rnd(70); b = 11 + c.rnd(Math.min(50, a - 5)); ans = a - b; if (ans >= 0) break; } }
      return landItem(c, { key: `j100:${a}${plus ? '+' : '-'}${b}`, skill: 'jumps100', ans, wrong: others(c, ans, [ans + 10, ans - 10, ans + 1, ans - 1, plus ? a - b : a + b], 0, 100), start: a, line: { min: 0, max: 100, major: 10, minor: 1 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Pip is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Where does Pip land?`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`,
        steps: seq(a, plus ? a + Math.floor(b / 10) * 10 : a - Math.floor(b / 10) * 10, 10).concat(seq(plus ? a + Math.floor(b / 10) * 10 : a - Math.floor(b / 10) * 10, ans, 1)).slice(0, 14), sentence: NP(a).concat([plus ? PLUS : MINUS], NP(b), [{ k: 'nw_equals', t: 'equals' }], NP(ans)) });
    },
    skip: c => {
      const step = c.pick([2, 5, 10]), j = 2 + c.rnd(4); let s; do { s = step * c.rnd(Math.floor(60 / step)); } while (s + step * j > 100);
      const ans = s + step * j;
      return landItem(c, { key: `skip:${s}:${step}:${j}`, skill: 'skip', ans, wrong: others(c, ans, [ans + step, ans - step, s + step + j, ans + 1, ans - 1], 0, 100), start: s, line: { min: 0, max: 100, major: 10, minor: step === 10 ? 10 : 1 },
        show: `+${step} · ${j}×`, caption: `Pip is on ${s}. Jump by ${step} for ${j} jumps.`, prompt: [ON].concat(NP(s), [{ k: 'nlr_jump_by', t: 'Jump by' }], NP(step), [{ k: 'nlr_for', t: 'for' }], NP(j), [{ k: 'nlr_jumps', t: 'jumps.' }, WHERE]), say: x => `${s}, ${seq(s, ans, step).join(', ')}`,
        steps: seq(s, ans, step), sentence: NP(ans) });
    },
    evenodd: c => {
      const n = 11 + c.rnd(89), even = n % 2 === 0;
      const cards = [{ id: 'even', label: 'even', ok: even, hear: [{ k: 'nlr_even', t: 'even' }], html: `<span class="num"><b>Even</b></span>` }, { id: 'odd', label: 'odd', ok: !even, hear: [{ k: 'nlr_odd', t: 'odd' }], html: `<span class="num"><b>Odd</b></span>` }];
      const pr = [{ k: 'nlr_landed', t: 'Pip landed on' }].concat(NP(n), [{ k: 'nlr_evenodd', t: 'Is it even or odd?' }]);
      return { key: 'eo:' + n, skill: 'evenodd', mode: 'line', type: 'land', answer: even ? 'even' : 'odd', cards, cls: 'n2 nlr nlr-line', caption: `Pip landed on ${n}. Is it even or odd?`, prompt: pr, promptShort: pr,
        ruler: ruler({ min: 0, max: 100, major: 10, minor: 1, pos: n }), target: `<span class="nlr-q"><b>${n}</b></span>`,
        right: () => ({ caption: `Yes! ${n} is ${even ? 'even' : 'odd'}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(NP(n), [{ k: even ? 'nlr_even' : 'nlr_odd', t: even ? 'even' : 'odd' }]) }),
        wrong: () => ({ caption: "Let's try another one.", parts: [{ k: 'fb_try', t: "Let's try another one." }] }), hint1: pr, hint2Drop: true, hint3: NP(n).concat([{ k: even ? 'nlr_even' : 'nlr_odd', t: even ? 'even' : 'odd' }]), hint3Caption: `${n} is ${even ? 'even' : 'odd'}. Can you tap it?`, extraKeys: ['fb_try'] };
    },
    hundreds: c => {
      const plus = c.rnd(10) < 7; let a, b, ans;
      for (let i = 0; i < 40; i++) { if (plus) { a = 100 * (1 + c.rnd(7)) + (c.rnd(3) === 0 ? 50 : 0); b = 100 * (1 + c.rnd(5)); ans = a + b; if (ans <= 1000) break; } else { a = 300 + 100 * c.rnd(8); b = 100 * (1 + c.rnd(5)); ans = a - b; if (ans >= 0) break; } }
      return landItem(c, { key: `h:${a}${plus ? '+' : '-'}${b}`, skill: 'hundreds', ans, wrong: others(c, ans, [ans + 100, ans - 100, ans + 10, ans - 10, plus ? a - b : a + b], 0, 1000), start: a, line: { min: 0, max: 1000, major: 100, minor: 10 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Pip is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Where does Pip land?`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`, steps: seq(a, ans, 100), sentence: NP(a).concat([plus ? PLUS : MINUS], NP(b), [{ k: 'nw_equals', t: 'equals' }], NP(ans)) });
    },
    mult: c => {
      let g, k; do { g = 2 + c.rnd(8); k = 2 + c.rnd(9); } while (g * k > 100 || c.recent.includes(`mul:${g}x${k}`));
      const ans = g * k, max = ans <= 20 ? 20 : ans <= 50 ? 50 : 100;
      return landItem(c, { key: `mul:${g}x${k}`, skill: 'mult', ans, wrong: others(c, ans, [ans + k, ans - k, g + k, ans + g], 1, 100), start: 0, line: { min: 0, max, major: max <= 20 ? 1 : 10, minor: max <= 20 ? 1 : max === 50 ? 1 : 1 },
        show: `${g} × ${k}`, caption: `${g} jumps of ${k}. Where does Pip land?`, prompt: NP(g).concat([{ k: 'nlr_jumps_of', t: 'jumps of' }], NP(k), [WHERE]), say: x => `${g} × ${k} = ${x}`, steps: seq(0, ans, k), sentence: NP(g).concat([{ k: 'nw_times', t: 'times' }], NP(k), [{ k: 'nw_equals', t: 'equals' }], NP(ans)) });
    },
    divide: c => {
      let j, k; do { j = 2 + c.rnd(9); k = 2 + c.rnd(8); } while (j * k > 100 || c.recent.includes(`div:${j}x${k}`));
      const n = j * k, max = n <= 20 ? 20 : n <= 50 ? 50 : 100;
      return landItem(c, { key: `div:${j}x${k}`, skill: 'divide', ans: j, wrong: others(c, j, [j + 1, j - 1, k, j + 2], 1, 20), start: n, line: { min: 0, max, major: max <= 20 ? 1 : 10, minor: 1 },
        show: `${n} ÷ ${k}`, caption: `Jump back by ${k} from ${n} to zero. How many jumps?`, prompt: [{ k: 'nlr_jump_back', t: 'Jump back by' }].concat(NP(k), [{ k: 'nlr_from', t: 'from' }], NP(n), [{ k: 'nlr_to_zero', t: 'to zero. How many jumps?' }]), say: x => `${n} ÷ ${k} = ${x}`, steps: seq(n, 0, k), sentence: NP(n).concat([{ k: 'nw_divided', t: 'divided by' }], NP(k), [{ k: 'nw_equals', t: 'equals' }], NP(j)) });
    },
    round: c => {
      const hund = c.rnd(2) === 0; let n; do { n = 101 + c.rnd(890); } while (n % 10 === 0 || (hund && (n % 100 === 50)) || (!hund && n % 10 === 5 && c.rnd(2)));
      const ans = hund ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10, lo = hund ? Math.floor(n / 100) * 100 : Math.floor(n / 10) * 10, hi = lo + (hund ? 100 : 10);
      const other = ans === lo ? hi : lo;
      return landItem(c, { key: `rnd:${hund ? 'h' : 't'}${n}`, skill: 'round', ans, wrong: [other, hund ? Math.round(n / 10) * 10 === ans ? ans + 10 : Math.round(n / 10) * 10 : Math.floor(n / 100) * 100].filter((x, i, a) => x !== ans && a.indexOf(x) === i).concat([ans + (hund ? 200 : 20)]).slice(0, 2), start: n, line: { min: lo, max: hi, major: hund ? 10 : 1, minor: hund ? 5 : 1 },
        show: `${n}`, caption: `Round ${n} to the nearest ${hund ? 'hundred' : 'ten'}.`, prompt: [{ k: 'nlr_round', t: 'Round' }].concat(NP(n), [hund ? { k: 'nlr_nearest_hundred', t: 'to the nearest hundred.' } : { k: 'nlr_nearest_ten', t: 'to the nearest ten.' }]), say: x => `${n} rounds to ${x}`, steps: [], sentence: NP(ans),
        hint2: [{ k: 'nlr_count', t: 'Count the hops with me.' }].slice(0, 0) });
    },
    fractions: c => {
      const d = fresh(c, [2, 3, 4, 6, 8], 'frac:'.slice(0, 0)), wide = d <= 4 && c.rnd(3) === 0, maxN = wide ? 2 * d : d, n = 1 + c.rnd(maxN - 1);
      const stones = Array.from({ length: maxN + 1 }, (_, i) => ({ id: 's' + i, label: i % d === 0 ? String(i / d) : `${i}/${d}`, hear: fracParts(i, d), ok: i === n }));
      const prompt = [{ k: 'nlr_hop_to', t: 'Hop to' }].concat(fracParts(n, d));
      return { key: `frac:${n}/${d}:${maxN}`, skill: 'fractions', mode: 'stones', type: 'frac', answer: 's' + n, cards: stones, pos: 0, n: maxN + 1, frac: d, cls: 'nlr nlrK nlr-frac n0', caption: `Hop to ${n % d === 0 ? n / d : n + '/' + d}.`, prompt, promptShort: prompt,
        target: `<span class="nlr-q"><b class="frb">${fracHTML(n, d)}</b></span>`,
        right: () => { movePip(n); return { caption: `Yes! Pip landed on ${n}/${d}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'nlr_landed', t: 'Pip landed on' }].concat(fracParts(n, d)), wait: 8000 }; },
        wrong: cd => ({ caption: "Count the equal parts. Let's try another one.", parts: [{ k: 'nlr_count', t: 'Count the hops with me.' }, { k: 'fb_try', t: "Let's try another one." }] }),
        hint3: Array.from({ length: n }, (_, i) => fracParts(i + 1, d)).flat(), hint3Caption: `${n} of ${d} equal parts. Can you tap it?`, hint2Replace: [{ k: 'nlr_count', t: 'Count the hops with me.' }].concat(fracParts(1, d)), hint2Caption: `Count the equal parts from zero.`, extraKeys: ['nlr_landed', 'fb_try', 'nlr_count'] };
    },
  };
  const DEF = { B: 'die3', K: 'plus', 1: 'add20', 2: 'jumps100', 3: 'mult' };
  LG.kit.register({
    id: 'nlr', total: lv => (lv === 'B' ? 5 : 6),
    skills: {
      B: [{ id: 'die3', label: 'Dot die 1 to 3' }, { id: 'die6', label: 'Dot die 1 to 6' }],
      K: [{ id: 'plus', label: 'Plus within 10' }, { id: 'minus', label: 'Minus within 10' }, { id: 'near', label: 'On and back across 11 to 20' }],
      1: [{ id: 'add20', label: 'Facts within 20' }, { id: 'bridge', label: 'Bridging through 10' }, { id: 'tens', label: 'Tens and ones to 100' }],
      2: [{ id: 'jumps100', label: 'Two-digit jumps to 100' }, { id: 'skip', label: 'Skip counting' }, { id: 'evenodd', label: 'Even or odd' }, { id: 'hundreds', label: 'Hundreds to 1,000' }],
      3: [{ id: 'mult', label: 'Equal jumps (multiply)' }, { id: 'divide', label: 'Equal jumps (divide)' }, { id: 'round', label: 'Rounding' }, { id: 'fractions', label: 'Fractions on the line' }],
    },
    how: lv => (lv === 'B' || lv === 'K' ? [{ k: 'nlr_how', t: 'Pip is racing to the flag! Tap the stone where Pip should hop.' }] : [{ k: 'nlr_how', t: 'Pip is racing to the flag! Tap the stone where Pip should hop.' }]),
    make(level, c) {
      const sk = c.skill || DEF[level]; let it = GEN[sk](c);
      for (let t = 0; t < 8 && c.recent.includes(it.key); t++) it = GEN[sk](c);
      return it;
    },
    board(it) {
      if (it.mode === 'line') return `<div class="nlr-wrap">${it.ruler}<div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div></div>`;
      const nn = it.n;
      return `<div class="nlr-board" style="--pos:${it.pos};--n:${nn}">
        <div class="nlr-sky"><div class="nlr-pip">${art.mascot('happy')}</div>${ZIP()}<div class="nlr-flag">${flag}</div></div>
        <div class="nlr-stones" style="--n:${nn}">${it.cards.map(c => `<div class="card nlr-stone" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}"><span class="pic"><b>${it.frac ? (+c.id.slice(1) % it.frac === 0 ? c.id.slice(1) / it.frac : `<span class="fr"><i>${c.id.slice(1)}</i><i>${it.frac}</i></span>`) : c.label}</b></span></div>`).join('')}</div>
        <div class="nlr-road"></div></div>`;
    },
    tap(id, api) { const it = api.K.item; if (it.mode === 'hop') return hopTap(id, api); return api.defaultTap ? api.defaultTap(id) : undefined; },
    check(it, lv) {
      if (it.mode === 'hop') { if (it.x < 0 || it.x > 10) return 'hop out of line ' + it.x; if (it.k < 1) return 'k'; if (it.skill === 'die3' && it.k > 3) return 'die3 k'; if (it.skill === 'die6' && it.k > 6) return 'die6 k'; }
      if (it.type === 'land' && it.skill !== 'evenodd') { const a = +it.answer.slice(1); if (a < 0 || a > 1000) return 'answer range'; if (it.skill === 'add20' || it.skill === 'bridge' || it.skill === 'near') if (a > 20) return 'over 20'; if (it.skill === 'tens' || it.skill === 'jumps100' || it.skill === 'skip') if (a > 100) return 'over 100'; }
      if (it.type === 'land' || it.type === 'frac') { const ok = it.cards.filter(c => c.ok); if (ok.length !== 1) return 'right answers ' + ok.length; if (new Set(it.cards.map(c => c.id)).size !== it.cards.length) return 'duplicate cards'; }
      if (it.skill === 'bridge') { const m = it.key.match(/br:(\d+)([+-])(\d+)/), a = +m[1], b = +m[3]; const e = m[2] === '+' ? a + b : a - b; if ((m[2] === '+' && !(a < 10 && e > 10)) || (m[2] === '-' && !(a > 10 && e < 10))) return 'bridge does not cross ten: ' + it.key; }
    },
  });
})(window.LG = window.LG || {});

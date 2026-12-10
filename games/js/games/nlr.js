/* Number Line Race: Ollie hops along a number line. The round is the race: the lane at the top shows Ollie one step nearer the flag
   for every finished question, and a friendly duck that wanders along on its own (nobody loses; the round ends with "Good race!").
   Beginner: 0-10 stones, a dot die (1-3, then 1-6), plus only. Ollie hops one stone per tap, every hop is counted aloud and leaves a
     counter, and SHE decides where Ollie stops by tapping the green check (NLR-009). Then before / after / the hidden number to 10.
   Kindergarten: plus and minus within 10 on the stones (the minus die has dots and an arrow), counting on and back across 11 to 20
     (NLR-010), then before / after / between to 20, first-second-third-last, counting by tens to 100, and which number is more.
   1st grade: facts within 20 by tapping where Ollie lands, bridging through 10, then 0-100 with a tens die and a ones die (NLR-011).
   2nd grade: 0-100 with two-digit moves, skip counting cards, even or odd on landing, then 0-1,000 (NLR-012).
   3rd grade (NLR-013): equal jumps (multiply and divide within 100), rounding, and fractions on a 0-1 or 0-2 line. */
(function (LG) {
  const art = LG.art;
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => ({ k: 'num_' + n, t: String(W[n] || n) });
  const NP = n => LG.kit.numParts(n);
  const P = (k, t) => ({ k, t });
  const PLUS = P('nw_plus', 'plus'), MINUS = P('nw_minus', 'minus'), EQ = P('nw_equals', 'equals'), AND = P('mt_and', 'and');
  const ON = P('nlr_on_ollie', 'Ollie is on'), WHERE = P('nlr_where_ollie', 'Where does Ollie land?'), LANDED = P('nlr_landed_ollie', 'Ollie landed on'), COUNT = P('nlr_count', 'Count the hops with me.');
  const YES = P('fb_yes', 'Yes!'), TRY = P('fb_try', "Let's try another one."), WIN = P('nlr_win_ollie', 'Ollie made it to the flag!');
  const RIGHT = P('nlr_right', 'Go right for plus!'), LEFT = P('nlr_left', 'Go left for minus!');
  const HOW = P('nlr_how_ollie', 'Ollie is racing to the flag! Tap the stone where Ollie should hop.'), GOODRACE = P('nlr_goodrace', 'Good race!');
  const IS = P('sw_w_is', 'is'), TAP_THE = P('snk_tapthe', 'Tap the');
  /* lines with no recorded clip yet: listed in tools/new-clips/nlr.json, spoken by the device voice until they are recorded */
  const HERE = P('new_nlr_here_ollie', 'Tap the green check when Ollie gets there.');
  const AFTER = P('new_nlr_after', 'What comes after'), BEFORE = P('new_nlr_before', 'What comes before'), BETWEEN = P('new_nlr_between', 'What comes between'), HIDING = P('new_nlr_hiding', 'Which number is hiding?');
  const BYTENS = P('new_nlr_bytens', 'Count by tens.');
  const WHICH_MORE = P('new_nlr_which_more', 'Which is more?'), FURTHER = P('new_nlr_further', 'The one further along the line is more.'), IS_MORE = P('new_nlr_is_more', 'is more.');
  const WHO_IS = P('new_nlr_who_is', 'Who is'), FRONT = P('new_nlr_front', 'The front of the line is by the flag.');
  const ORD = { 1: P('sw_w_first', 'first'), 2: P('new_nlr_second', 'second'), 3: P('nw_third', 'third'), 4: P('nw_fourth', 'fourth'), 5: P('new_nlr_last', 'last') };
  const ORDW = { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth', 5: 'last' }, ORDS = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: 'last' };

  const flag = `<svg viewBox="0 0 40 60" class="nlr-flag-art"><path d="M8 4v54" stroke-width="5" fill="none"/><path d="M10 6h24l-6 9 6 9H10z" fill="#ff5a5f"/></svg>`;
  const arrow = dir => `<svg viewBox="0 0 60 40" class="nlr-arr" aria-hidden="true"><path d="${dir > 0 ? 'M6 20h40M32 6l16 14-16 14' : 'M54 20H14M28 6L12 20l16 14'}" fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
  /* the dot die for the amount; from Kindergarten an arrow shows the way (left of the die for minus, right of it for plus) */
  const die = (k, dir, way) => `<span class="nlr-die${dir < 0 ? ' minus' : ''}">${way && dir < 0 ? arrow(-1) : ''}<svg class="nlr-die-face" viewBox="0 0 100 100"><rect x="6" y="6" width="88" height="88" rx="16" fill="#fff" stroke="#3a2f5b" stroke-width="5"/>${PIPS[k].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#3a2f5b"/>`).join('')}</svg><b>${dir > 0 ? '+' : '−'}${k}</b>${way && dir > 0 ? arrow(1) : ''}</span>`;
  const DEN = { 2: ['nw_half', 'nw_halves', 'half'], 3: ['nw_third', 'nw_thirds', 'third'], 4: ['nw_fourth', 'nw_fourths', 'fourth'], 6: ['nw_sixth', 'nw_sixths', 'sixth'], 8: ['nw_eighth', 'nw_eighths', 'eighth'] };
  function fracParts(n, d) { if (n === 0) return [num(0)]; if (n === d) return [num(1)]; if (n % d === 0) return [num(n / d)]; return [num(n)].concat([{ k: DEN[d][n === 1 ? 0 : 1], t: DEN[d][2] + (n === 1 ? '' : 's') }]); }
  const fracHTML = (n, d) => (n === 0 ? '0' : n % d === 0 ? String(n / d) : `<span class="fr"><i>${n}</i><i>${d}</i></span>`);
  function others(c, ans, cand, lo, hi) {
    let w = c.shuffle([...new Set(cand.filter(x => x >= lo && x <= hi && x !== ans))]).slice(0, 2);
    for (let d = 1; w.length < 2 && d < 500; d++) [ans + d, ans - d].forEach(x => { if (w.length < 2 && x >= lo && x <= hi && x !== ans && !w.includes(x)) w.push(x); });
    return w;
  }
  const seq = (from, to, step) => { const out = []; if (from < to) for (let v = from + step; v <= to; v += step) out.push(v); else for (let v = from - step; v >= to; v -= step) out.push(v); return out; };
  const range = (a, b, s) => { const out = []; if (s > 0) for (let v = a; v <= b; v += s) out.push(v); else for (let v = a; v >= b; v += s) out.push(v); return out; };
  const countParts = (steps) => (steps.length <= 10 ? steps.flatMap(v => NP(v)) : steps.slice(-3).flatMap(v => NP(v)));
  const q = sel => document.querySelector(sel);
  const alive = (it, api) => !!(api.live() && api.K && api.K.item === it);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function jump(sel) { const pip = q(sel); if (pip) { pip.classList.remove('jump'); void pip.offsetWidth; pip.classList.add('jump'); } }

  /* ----- the race: a lane above every question. Ollie moves one step for each finished question; the duck moves by itself (NLR-001/006) ----- */
  function lane(K) {
    const t = (K && K.total) || 1, me = Math.min(t, (K && K.idx) || 0), dk = Math.min(t, (K && K.nlrDuck) || 0);
    return `<div class="nlr-lane" style="--t:${t};--me:${me};--duck:${dk}" aria-hidden="true"><i class="nlr-lane-road"></i>${Array.from({ length: t + 1 }, (_, i) => `<i class="nlr-lane-tick" style="--i:${i}"></i>`).join('')}<span class="nlr-lane-flag">${flag}</span><span class="nlr-lane-duck">${art.pic('duck')}</span><span class="nlr-lane-pip">${art.mascot('happy')}</span></div>`;
  }
  function advance() {
    const K = LG.kit.state; if (!K || K.nlrStep === K.idx) return; K.nlrStep = K.idx;
    K.nlrDuck = Math.min(K.total, (K.nlrDuck || 0) + [0, 1, 1, 2][Math.floor(Math.random() * 4)]);   // random, not tuned to win or to lose
    const l = q('.nlr-lane'); if (l) { l.style.setProperty('--me', Math.min(K.total, K.idx + 1)); l.style.setProperty('--duck', K.nlrDuck); }
  }

  /* ----- hop mode (B and K within 10): one hop per tap on the next stone, each hop counted aloud and marked with a counter.
     She may hop past and hop back. Nothing is scored until she commits: the green check ("Here!") or a direct tap on a far stone. ----- */
  const stoneEl = i => q(`.nlr-stone[data-id="s${i}"]`);
  function hopItem(c, o) {
    const p = o.p, k = o.k, dir = o.dir, x = p + dir * k, sign = dir > 0 ? PLUS : MINUS;
    const stones = Array.from({ length: 11 }, (_, i) => ({ id: 's' + i, label: String(i), hear: [num(i)], ok: i === x }));
    const it = {
      key: `${p}${dir > 0 ? '+' : '-'}${k}`, skill: o.skill, mode: 'hop', type: 'hop', answer: 's' + x, cards: stones, pos: p, p, n: 11, cur: p, dir, k, x, cls: 'nlr nlrK n0',
      caption: `Ollie is on ${p}. ${dir > 0 ? 'Hop' : 'Hop back'} ${k}, then tap the green check.`,
      prompt: [ON, num(p), sign, num(k), WHERE],
      target: `<span class="nlr-q">${die(k, dir, o.way)}</span>`,
      demoEl: () => stoneEl(p + dir), hintEl: () => stoneEl(x),
      hint2Replace: [dir > 0 ? RIGHT : LEFT, COUNT], hint2Caption: dir > 0 ? 'Go right for plus! Count the hops.' : 'Go left for minus! Count the hops.',
      hint3: Array.from({ length: k }, (_, i) => num(i + 1)).concat([num(p), sign, num(k), EQ, num(x)]), hint3Caption: `${p} ${dir > 0 ? '+' : '−'} ${k} = ${x}. Can you hop it?`,
      onHint(n) {
        if (it.back || n === 3) goHome(it);
        const b = q('.nlr-board'); if (!b) return;
        if (n === 2) b.classList.add(dir > 0 ? 'dir-r' : 'dir-l');                       // the clue: which way, and count
        if (n === 3) { it.shown = true; for (let i = 1; i < k; i++) { const e = stoneEl(p + dir * i); if (e) { e.style.setProperty('--i', i - 1); e.classList.remove('cnt'); void e.offsetWidth; e.classList.add('cnt'); } } }
      },
    };
    return it;
  }
  function movePip(i) { const b = q('.nlr-board'); if (!b) return; b.style.setProperty('--pos', i); jump('.nlr-board .nlr-pip'); }
  /* counters on the stones Ollie has hopped over, and the check button wakes up once Ollie has left the start */
  function paint(it) {
    const b = q('.nlr-board'); if (!b) return;
    b.style.setProperty('--pos', it.cur);
    const far = Math.abs(it.cur - it.p), sg = Math.sign(it.cur - it.p);
    b.querySelectorAll('.nlr-stone').forEach(e => { const d = (+e.dataset.id.slice(1) - it.p) * sg; e.classList.toggle('hopd', d > 0 && d <= far); });
    const h = b.querySelector('.nlr-here'); if (h) { h.classList.toggle('ready', far > 0); h.classList.toggle('glow', !!it.shown && it.cur === it.x); }
  }
  function goHome(it) { it.cur = it.p; it.back = false; paint(it); }
  /* the first few rounds, Ollie says what the green check is for after her first hop */
  function hereTip(api) {
    const K = api.K, p = LG.store.current(); if (!p || K.nlrTip) return false;
    const g = LG.kit.gp(p, 'nlr'); if ((g.hereTip || 0) >= 3) return false;
    K.nlrTip = true; g.hereTip = (g.hereTip || 0) + 1; LG.store.save(); return true;
  }
  function landed(it, api, extra) {
    advance(); const x = it.x;
    api.right(stoneEl(x), { caption: `Yes! Ollie landed on ${x}.`, parts: [YES, LANDED, num(x)].concat(x === 10 ? [WIN] : []), wait: 8000 }, Object.assign({ land: x }, extra));
  }
  /* a wrong landing or a wrong far stone: one wrong answer. Ollie then goes back to the start for the next try (NLR-017). */
  function hopWrong(it, api, e, fb, extra) {
    it.back = true; api.wrong(e, fb, extra);
    setTimeout(() => { if (alive(it, api) && it.back) goHome(it); }, 1600);
  }
  function hopTap(id, api) {
    const K = api.K, it = K.item, i = +String(id).slice(1); if (it.mode !== 'hop' || it.busy || isNaN(i)) return;
    if (it.back) goHome(it);
    if (i === it.cur) return api.armIdle();                         // a second tap on the stone Ollie is standing on does nothing
    if (Math.abs(i - it.cur) === 1) {                                // one hop, forward or back
      it.cur = i; movePip(i); paint(it); api.sfx('pop');
      const n = Math.abs(it.cur - it.p); api.setCap(n ? String(n) : it.caption);
      if (!n) return api.armIdle();
      return api.say([num(n)].concat(hereTip(api) ? [LG.audio.instr(HERE)] : [])).then(ok => { if (ok && alive(it, api)) api.armIdle(); });
    }
    if (i === it.x) {                                                // she knows where Ollie lands: accept it, then hop it out and count
      it.busy = true; K.lock = true; goHome(it); api.setMood('cheer');
      const e = stoneEl(it.x); if (e) e.classList.add('picked');
      let h = 0;
      const step = () => {
        if (!alive(it, api)) return;
        if (h >= it.k) { it.busy = false; return landed(it, api, { direct: 1 }); }
        h++; it.cur = it.p + it.dir * h; movePip(it.cur); paint(it); api.sfx('pop'); api.setCap(String(h));
        Promise.all([api.say([num(h)]), wait(420)]).then(step);
      };
      return step();
    }
    if (i === it.p) { goHome(it); api.sfx('pop'); api.setCap(it.caption); return api.armIdle(); }   // back to the start stone: start over, no penalty
    hopWrong(it, api, stoneEl(i), { caption: `Not ${i}. Ollie is on ${it.p}: count ${it.k} ${it.k === 1 ? 'hop' : 'hops'}.`, parts: [num(i), TRY] }, { pic: 's' + i });
  }
  function hopHere(api) {
    const K = api.K, it = K && K.item; if (!it || it.mode !== 'hop' || K.lock || K.done || it.busy) return;
    api.clearIdle();
    if (it.back) goHome(it);
    if (it.cur === it.p) { api.sfx('pop'); return api.prompt(); }   // Ollie has not hopped yet: ask again, nothing is scored
    if (it.cur === it.x) return landed(it, api);
    const at = it.cur;
    hopWrong(it, api, stoneEl(at), { caption: `Ollie is on ${at}. The die says ${it.dir > 0 ? 'plus' : 'minus'} ${it.k} from ${it.p}.`, parts: [ON, num(at), num(it.p), it.dir > 0 ? PLUS : MINUS, num(it.k)] }, { pic: 's' + at, here: 1 });
  }

  /* ----- landing mode: a ruler and three numbers to choose from ----- */
  function ruler(o) {
    const { min, max, major, minor, pos, labelOf } = o, pct = v => ((v - min) / (max - min)) * 100;
    let tk = ''; for (let v = min; v <= max + 1e-9; v += minor) { const mj = Math.abs(((v - min) / major) - Math.round((v - min) / major)) < 1e-9; tk += `<i class="tk${mj ? ' mj' : ''}" style="left:${pct(v)}%"></i>`; if (mj) tk += `<b class="tl" style="left:${pct(v)}%">${labelOf ? labelOf(v) : v}</b>`; }
    return `<div class="nlr-board2" style="--pct:${pct(pos)}%"><div class="nlr-sky"><div class="nlr-pip">${art.mascot('happy')}</div><div class="nlr-flag2">${flag}</div></div><div class="nlr-ruler">${tk}</div></div>`;
  }
  const numCard = (v, fmtv) => ({ id: 'n' + v, v, label: String(v), hear: NP(v), html: `<span class="num"><b>${fmtv ? fmtv(v) : v}</b></span>` });
  const sayWait = parts => Math.max(9000, 2500 + parts.length * 900);   // long counts are not cut off by the move to the next question
  function landItem(c, o) {
    const ans = o.ans, cards = c.shuffle([ans].concat(o.wrong)).map(v => Object.assign(numCard(v, o.fmt), { ok: v === ans })), steps = o.steps || [];
    const sayAns = NP(ans);
    return {
      key: o.key, skill: o.skill, mode: 'line', type: 'land', answer: 'n' + ans, cards, cls: 'n3 nlr nlr-line', caption: o.caption, prompt: o.prompt, promptShort: o.prompt,
      ruler: ruler(Object.assign({ pos: o.start }, o.line)), target: o.targetHTML || (o.show ? `<span class="nlr-q"><b class="eq">${o.show}</b></span>` : ''),
      right: () => { const pip = q('.nlr-board2'); if (pip) { pip.style.setProperty('--pct', ((ans - o.line.min) / (o.line.max - o.line.min)) * 100 + '%'); jump('.nlr-board2 .nlr-pip'); } const parts = [YES].concat(countParts(steps), [LANDED], sayAns); return { caption: `Yes! ${o.say(ans)}`, parts, wait: sayWait(parts) }; },
      wrong: cd => ({ caption: "Let's count the hops again.", parts: countParts(steps).concat([TRY]) }),
      hint1: o.prompt, hint2Drop: true, hint2Replace: o.hint2 || undefined, hint3: countParts(steps).concat(o.sentence || sayAns), hint3Caption: `${o.say(ans)}! Can you tap it?`,
    };
  }

  /* ----- a row of numbered stones with one number hidden: before / after / between / "which number is hiding?" (B to 10, K to 20, K tens to 100) ----- */
  function strip(o) {
    const n = o.vals.length;
    return `<div class="nlr-strip${o.cls ? ' ' + o.cls : ''}" style="--n:${n};--pos:${o.pip == null ? 0 : o.vals.indexOf(o.pip)}" aria-hidden="true">
      <div class="nlr-sky">${o.pip == null ? '' : `<div class="nlr-pip">${art.mascot('happy')}</div>`}</div>
      <div class="nlr-cells">${o.vals.map(v => `<span class="nlr-cell${v === o.hid ? ' hid' : ''}${(o.refs || []).includes(v) ? ' ref' : ''}${String(v).length > 2 ? ' w3' : ''}" data-v="${v}"><b>${v === o.hid ? '?' : v}</b></span>`).join('')}</div>
      <div class="nlr-road"></div></div>`;
  }
  /* the count-with-me clue: the numbers light up one after another (they stop one short of the answer) */
  function lightCount(vals) { vals.forEach((v, i) => { const e = q(`.nlr-cell[data-v="${v}"]`); if (e) { e.style.setProperty('--i', i); e.classList.remove('cnt'); void e.offsetWidth; e.classList.add('cnt'); } }); }
  function seqWrong(c, ans, lo, hi, step, far) {
    const ok = v => v >= lo && v <= hi && v !== ans;
    const cand = (far ? [3, -3, 4, -4, 5, -5] : [1, -1, 2, -2]).map(d => ans + d * step).filter(ok);
    for (let d = 1; cand.length < 2 && d < 30; d++) [ans + d * step, ans - d * step].forEach(v => { if (ok(v) && !cand.includes(v)) cand.push(v); });
    return c.shuffle(cand).slice(0, 2);
  }
  function seqItem(c, o) {
    const { lo, hi, step, ans, kind, skill } = o, vals = range(lo, hi, step), ref = kind === 'after' ? ans - step : ans + step;
    const up = (ans - lo) / step >= 2, cnt = up ? range(Math.max(lo, ans - 3 * step), ans - step, step) : range(Math.min(hi, ans + 3 * step), ans + step, -step);
    const cards = c.shuffle([ans].concat(seqWrong(c, ans, lo, hi, step, c.easy))).map(v => Object.assign(numCard(v), { ok: v === ans }));
    const pre = o.pre || [], preCap = o.preCap || '';
    const Q = {
      after: { prompt: [AFTER].concat(NP(ref)), cap: `What comes after ${ref}?`, html: `<b>${ref}</b>${arrow(1)}<b class="qm">?</b>`, said: [ref, ans], refs: [ref], pip: ref },
      before: { prompt: [BEFORE].concat(NP(ref)), cap: `What comes before ${ref}?`, html: `<b class="qm">?</b>${arrow(1)}<b>${ref}</b>`, said: [ans, ref], refs: [ref], pip: ref },
      between: { prompt: [BETWEEN].concat(NP(ans - step), [AND], NP(ans + step)), cap: `What comes between ${ans - step} and ${ans + step}?`, html: `<b>${ans - step}</b><b class="qm">?</b><b>${ans + step}</b>`, said: [ans - step, ans, ans + step], refs: [ans - step, ans + step], pip: null },
      hide: { prompt: [HIDING], cap: 'Which number is hiding?', html: `<b class="qm">?</b>`, said: [ans - step, ans, ans + step].filter(v => v >= lo && v <= hi), refs: [], pip: null },
    }[kind];
    const prompt = pre.concat(Q.prompt), last = cnt[cnt.length - 1];
    const reveal = () => { const e = q('.nlr-cell.hid'); if (e) { const b = e.querySelector('b'); if (b) b.textContent = ans; e.classList.add('show'); } };
    return {
      key: `${skill}:${kind}:${ans}`, skill, mode: 'seq', type: 'seq', kind, ans, ref, step, lo, hi, cnt, answer: 'n' + ans, cards, cls: 'n3 nlr nlr-line nlr-seq', caption: preCap + Q.cap, prompt, promptShort: prompt,
      strip: strip({ vals, hid: ans, refs: Q.refs, pip: Q.pip, cls: vals.length > 11 ? 'long' : '' }), target: `<span class="nlr-q nlr-ask">${Q.html}</span>`,
      hint1: prompt,
      hint2Replace: [COUNT].concat(cnt.flatMap(NP)), hint2Caption: `Count along the line: ${cnt.join(', ')} …`,
      hint3: NP(last).concat(NP(ans)), hint3Caption: `${last}, ${ans}. Can you tap it?`,
      onHint(n) { if (n === 2) lightCount(cnt); if (n === 3) reveal(); },
      right: () => { reveal(); const s = q('.nlr-strip'); if (s && Q.pip != null) { s.style.setProperty('--pos', vals.indexOf(ans)); jump('.nlr-strip .nlr-pip'); } const parts = [YES].concat(Q.said.flatMap(NP)); return { caption: `Yes! ${Q.said.join(', ')}.`, parts, wait: sayWait(parts) }; },
      wrong: cd => ({ caption: "Let's try another one.", parts: NP(cd.v).concat([TRY]) }),
    };
  }

  /* ----- which is more? two numerals; the number line only appears as the clue (further along is more) ----- */
  function bigItem(c, a, b) {
    const big = Math.max(a, b), small = Math.min(a, b), vals = range(0, big > 10 ? 20 : 10, 1), cnt = range(Math.max(0, small - 2), small, 1);
    const cards = c.shuffle([a, b]).map(v => Object.assign(numCard(v), { ok: v === big }));
    const show = () => { const s = q('.nlr-strip'); if (s) s.classList.remove('wait'); };
    return {
      key: `big:${small}:${big}`, skill: 'bigger', mode: 'seq', type: 'big', big, small, answer: 'n' + big, cards, cls: 'n2 nlr nlr-line nlr-big', caption: 'Which is more?', prompt: [WHICH_MORE], promptShort: [WHICH_MORE],
      strip: strip({ vals, refs: [a, b], pip: null, cls: 'wait' + (vals.length > 11 ? ' long' : '') }), target: '',
      hint1: [WHICH_MORE],
      hint2Replace: [COUNT].concat(cnt.flatMap(NP), [FURTHER]), hint2Caption: 'Look at the line. Further along is more.',
      hint3: NP(big).concat([IS_MORE]), hint3Caption: `${big} is more than ${small}. Can you tap it?`,
      onHint(n) { if (n >= 2) show(); if (n === 2) lightCount(cnt); },
      right: () => { show(); return { caption: `Yes! ${big} is more than ${small}.`, parts: [YES].concat(NP(big), [IS_MORE]) }; },
      wrong: cd => ({ caption: "Let's try another one.", parts: NP(cd.v).concat([TRY]) }),
    };
  }

  /* ----- first, second, third, last: five animals in a line, all heading for the flag ----- */
  const ANIMALS = ['dog', 'cat', 'pig', 'cow', 'hen', 'goat', 'frog', 'mouse', 'turtle', 'fish', 'bee', 'bear', 'fox', 'snail', 'bug'];
  const nameP = id => P('name_' + id, id);
  function ordItem(c, which, front, form) {
    const ids = c.shuffle(ANIMALS).slice(0, 5), shown = front === 'l' ? ids : ids.slice().reverse();   // ids[0] is first in line; shown is left to right on screen
    const cards = shown.map(id => ({ id, label: id, pos: ids.indexOf(id) + 1, ok: ids.indexOf(id) + 1 === which, html: art.pic(id) }));
    const win = ids[which - 1], prompt = form ? [TAP_THE, ORD[which], num(1)] : [WHO_IS, ORD[which]];
    const before = ids.slice(0, which - 1);
    return {
      key: `ord:${which}:${front}:${win}`, skill: 'ordinal', mode: 'ord', type: 'ord', which, front, order: ids, answer: win, cards, cls: 'nlr nlr-ord n5', caption: form ? `Tap the ${ORDW[which]} one.` : `Who is ${ORDW[which]}?`, prompt, promptShort: prompt,
      target: `<span class="nlr-q nlr-ordq"><b>${ORDS[which]}</b></span>`,
      hint1: prompt,
      hint2Replace: [FRONT].concat(before.map((_, i) => ORD[i + 1])), hint2Caption: 'The front of the line is by the flag.' + (before.length ? ' Count from the front.' : ''),
      hint3: [nameP(win), IS, ORD[which]], hint3Caption: `The ${win} is ${ORDW[which]}. Can you tap it?`,
      onHint(n) {
        if (n !== 2) return; const g = q('.nlr-gate'); if (g) { g.classList.remove('pulse'); void g.offsetWidth; g.classList.add('pulse'); }
        before.forEach((id, i) => { const e = q(`.nlr-queue [data-id="${id}"]`); if (e) { e.style.setProperty('--i', i + 1); e.classList.remove('cnt'); void e.offsetWidth; e.classList.add('cnt'); } });
      },
      right: () => ({ caption: `Yes! The ${win} is ${ORDW[which]}.`, parts: [YES, nameP(win), IS, ORD[which]] }),
      wrong: cd => ({ caption: `The ${cd.id} is ${ORDW[cd.pos]}. Let's try another one.`, parts: [nameP(cd.id), IS, ORD[cd.pos], TRY] }),
    };
  }

  const pm = (a, plus, b, ans) => NP(a).concat([plus ? PLUS : MINUS], NP(b), [EQ], NP(ans));
  const GEN = {
    /* B and K hops. Easier (ctx.easy): smaller hops and a start near the middle of the line. */
    die3: c => hopItem(c, (() => { const k = 1 + c.rnd(c.easy ? 2 : 3), p = c.easy ? 3 + c.rnd(4) : c.rnd(11 - k); return { skill: 'die3', p, k, dir: 1 }; })()),
    die6: c => hopItem(c, (() => { const k = 1 + c.rnd(c.easy ? 3 : 6), p = c.easy ? 3 + c.rnd(4) : c.rnd(11 - k); return { skill: 'die6', p, k, dir: 1 }; })()),
    plus: c => hopItem(c, (() => { const k = 1 + c.rnd(c.easy ? 3 : 5), p = c.easy ? 3 + c.rnd(4) : c.rnd(11 - k); return { skill: 'plus', p, k, dir: 1, way: true }; })()),
    minus: c => hopItem(c, (() => { const k = 1 + c.rnd(c.easy ? 3 : 5), p = c.easy ? 4 + c.rnd(4) : k + c.rnd(11 - k); return { skill: 'minus', p, k, dir: -1, way: true }; })()),
    next: c => {
      const r = c.rnd(10), kind = c.easy ? (r < 6 ? 'after' : 'hide') : r < 4 ? 'after' : r < 7 ? 'before' : 'hide';
      const ans = c.easy ? 2 + c.rnd(4) : kind === 'after' ? 1 + c.rnd(10) : kind === 'before' ? c.rnd(10) : 1 + c.rnd(9);
      return seqItem(c, { skill: 'next', kind, lo: 0, hi: 10, step: 1, ans });
    },
    /* counting on and back across 11 to 20: the start and the landing are both from 10 to 20, so every question is in the teens */
    near: c => {
      const plus = c.rnd(2) === 0, b = c.easy ? 1 + c.rnd(2) : 2 + c.rnd(4), a = plus ? 10 + c.rnd(11 - b) : 10 + b + c.rnd(11 - b);
      const ans = plus ? a + b : a - b;
      return landItem(c, { key: `near:${a}${plus ? '+' : '-'}${b}`, skill: 'near', ans, wrong: others(c, ans, [ans + 1, ans - 1, plus ? a - b : a + b], 0, 20), start: a, line: { min: 0, max: 20, major: 1, minor: 1 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Ollie is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Where does Ollie land?`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`, steps: seq(a, ans, 1), sentence: pm(a, plus, b, ans),
        hint2: [plus ? RIGHT : LEFT, COUNT], targetHTML: '' });
    },
    between: c => {
      const r = c.rnd(10), kind = c.easy ? (r < 5 ? 'after' : 'before') : r < 3 ? 'after' : r < 5 ? 'before' : r < 8 ? 'between' : 'hide';
      let ans = c.easy ? 1 + c.rnd(10) : c.rnd(10) < 7 ? 10 + c.rnd(11) : c.rnd(11);   // mostly the teens
      ans = kind === 'after' ? Math.max(1, ans) : kind === 'before' ? Math.min(19, ans) : Math.min(19, Math.max(1, ans));
      return seqItem(c, { skill: 'between', kind, lo: 0, hi: 20, step: 1, ans });
    },
    ordinal: c => ordItem(c, c.easy ? c.pick([1, 5]) : c.pick([1, 2, 2, 3, 3, 5]), c.easy ? 'l' : c.pick(['l', 'r']), c.rnd(2)),
    bytens: c => {
      const r = c.rnd(20), kind = c.easy ? (r < 12 ? 'after' : 'hide') : r < 10 ? 'after' : r < 17 ? 'hide' : 'before';
      const t = c.easy ? 1 + c.rnd(5) : kind === 'after' ? 1 + c.rnd(10) : kind === 'before' ? c.rnd(10) : 1 + c.rnd(9);
      return seqItem(c, { skill: 'bytens', kind, lo: 0, hi: 100, step: 10, ans: 10 * t, pre: [BYTENS], preCap: 'Count by tens. ' });
    },
    bigger: c => {
      const seen = (c.history || []).filter(i => i.s === 'nlr:bigger' && i.ok).length, to20 = !c.easy && seen >= 12 && c.rnd(10) < 6, top = to20 ? 21 : 11;   // up to 10 first, then up to 20
      let a = 0, b = 1;
      for (let t = 0; t < 60; t++) { a = c.rnd(top); b = c.rnd(top); if (a !== b && (!to20 || Math.max(a, b) > 10) && (!c.easy || Math.abs(a - b) >= 3)) break; }
      if (a === b || (c.easy && Math.abs(a - b) < 3)) { a = 2 + c.rnd(3); b = a + 4; }
      return bigItem(c, a, b);
    },
    add20: c => {
      const plus = c.rnd(10) < 7; let a, b;
      if (plus) { a = 2 + c.rnd(13); b = 2 + c.rnd(Math.min(c.easy ? 2 : 8, 20 - a - 1)); } else { a = 8 + c.rnd(13); b = 2 + c.rnd(Math.min(c.easy ? 2 : 9, a - 1)); }
      const ans = plus ? a + b : a - b;
      return landItem(c, { key: `a20:${a}${plus ? '+' : '-'}${b}`, skill: 'add20', ans, wrong: others(c, ans, [ans + 1, ans - 1, plus ? Math.max(0, a - b) : a + b, ans + 2], 0, 20), start: a, line: { min: 0, max: 20, major: 1, minor: 1 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Ollie is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Where does Ollie land?`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`, steps: seq(a, ans, 1), sentence: pm(a, plus, b, ans),
        hint2: [plus ? RIGHT : LEFT, COUNT] });
    },
    bridge: c => {
      const plus = c.rnd(2) === 0; let a, b;
      if (plus) { a = 5 + c.rnd(5); b = 11 - a + c.rnd(Math.max(1, Math.min(9 - 1, 20 - a - (11 - a)))) ; if (a + b > 20) b = 20 - a; } else { a = 12 + c.rnd(8); b = a - 10 + 1 + c.rnd(Math.min(5, 10 - 1)); if (b >= a) b = a - 2; }
      const ans = plus ? a + b : a - b;
      return landItem(c, { key: `br:${a}${plus ? '+' : '-'}${b}`, skill: 'bridge', ans, wrong: others(c, ans, [ans + 1, ans - 1, ans + 10, ans - 10, plus ? a - b : a + b], 0, 20), start: a, line: { min: 0, max: 20, major: 1, minor: 1 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Ollie is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Hop to ten first!`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`, steps: seq(a, ans, 1),
        hint2: [{ k: 'nlr_bridge', t: 'Hop to ten first, then the rest!' }], sentence: pm(a, plus, b, ans) });
    },
    tens: c => {
      let s, t, o, ans; for (let i = 0; i < 40; i++) { s = c.rnd(40); t = 1 + c.rnd(c.easy ? 2 : 5); o = c.rnd(c.easy ? 4 : 10); ans = s + 10 * t + o; if (ans <= 100) break; }
      const alt = s + 10 * o + t;
      return landItem(c, { key: `tens:${s}:${t}:${o}`, skill: 'tens', ans, wrong: others(c, ans, [alt, ans + 10, ans - 10, ans + 1, ans - 1], 0, 100), start: s, line: { min: 0, max: 100, major: 10, minor: 1 },
        caption: `Ollie is on ${s}. Jump ${t} tens and ${o} ones.`, prompt: [ON].concat(NP(s), [{ k: 'nlr_jump', t: 'Jump' }], NP(t), [{ k: 'nlr_tens', t: 'tens' }], o ? [AND].concat(NP(o), [{ k: 'nlr_ones', t: 'ones' }]) : [], [WHERE]), say: x => `${s} + ${10 * t} + ${o} = ${x}`,
        steps: seq(s, s + 10 * t, 10).concat(o ? seq(s + 10 * t, ans, 1) : []), targetHTML: `<span class="nlr-dice2"><span class="tens"><b>${t}</b>tens</span><span class="ones"><b>${o}</b>ones</span></span>` });
    },
    jumps100: c => {
      const plus = c.rnd(10) < 7; let a, b, ans;
      for (let i = 0; i < 40; i++) { if (plus) { a = 10 + c.rnd(60); b = 11 + c.rnd(c.easy ? 15 : 40); ans = a + b; if (ans <= 100) break; } else { a = 30 + c.rnd(70); b = 11 + c.rnd(Math.min(c.easy ? 15 : 50, a - 5)); ans = a - b; if (ans >= 0) break; } }
      return landItem(c, { key: `j100:${a}${plus ? '+' : '-'}${b}`, skill: 'jumps100', ans, wrong: others(c, ans, [ans + 10, ans - 10, ans + 1, ans - 1, plus ? a - b : a + b], 0, 100), start: a, line: { min: 0, max: 100, major: 10, minor: 1 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Ollie is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Where does Ollie land?`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`,
        steps: seq(a, plus ? a + Math.floor(b / 10) * 10 : a - Math.floor(b / 10) * 10, 10).concat(seq(plus ? a + Math.floor(b / 10) * 10 : a - Math.floor(b / 10) * 10, ans, 1)).slice(0, 14), sentence: pm(a, plus, b, ans) });
    },
    skip: c => {
      const step = c.pick([2, 5, 10]), j = 2 + c.rnd(c.easy ? 2 : 4); let s; do { s = step * c.rnd(Math.floor(60 / step)); } while (s + step * j > 100);
      const ans = s + step * j;
      return landItem(c, { key: `skip:${s}:${step}:${j}`, skill: 'skip', ans, wrong: others(c, ans, [ans + step, ans - step, s + step + j, ans + 1, ans - 1], 0, 100), start: s, line: { min: 0, max: 100, major: 10, minor: step === 10 ? 10 : 1 },
        show: `+${step} · ${j}×`, caption: `Ollie is on ${s}. Jump by ${step} for ${j} jumps.`, prompt: [ON].concat(NP(s), [{ k: 'nlr_jump_by', t: 'Jump by' }], NP(step), [{ k: 'nlr_for', t: 'for' }], NP(j), [{ k: 'nlr_jumps', t: 'jumps.' }, WHERE]), say: x => `${s}, ${seq(s, ans, step).join(', ')}`,
        steps: seq(s, ans, step), sentence: NP(ans) });
    },
    evenodd: c => {
      const n = 11 + c.rnd(89), even = n % 2 === 0;
      const cards = [{ id: 'even', label: 'even', ok: even, hear: [{ k: 'nlr_even', t: 'even' }], html: `<span class="num"><b>Even</b></span>` }, { id: 'odd', label: 'odd', ok: !even, hear: [{ k: 'nlr_odd', t: 'odd' }], html: `<span class="num"><b>Odd</b></span>` }];
      const pr = [LANDED].concat(NP(n), [{ k: 'nlr_evenodd', t: 'Is it even or odd?' }]);
      return { key: 'eo:' + n, skill: 'evenodd', mode: 'line', type: 'land', answer: even ? 'even' : 'odd', cards, cls: 'n2 nlr nlr-line', caption: `Ollie landed on ${n}. Is it even or odd?`, prompt: pr, promptShort: pr,
        ruler: ruler({ min: 0, max: 100, major: 10, minor: 1, pos: n }), target: `<span class="nlr-q"><b>${n}</b></span>`,
        right: () => ({ caption: `Yes! ${n} is ${even ? 'even' : 'odd'}.`, parts: [YES].concat(NP(n), [{ k: even ? 'nlr_even' : 'nlr_odd', t: even ? 'even' : 'odd' }]) }),
        wrong: () => ({ caption: "Let's try another one.", parts: [TRY] }), hint1: pr, hint2Drop: true, hint3: NP(n).concat([{ k: even ? 'nlr_even' : 'nlr_odd', t: even ? 'even' : 'odd' }]), hint3Caption: `${n} is ${even ? 'even' : 'odd'}. Can you tap it?` };
    },
    hundreds: c => {
      const plus = c.rnd(10) < 7; let a, b, ans;
      for (let i = 0; i < 40; i++) { if (plus) { a = 100 * (1 + c.rnd(7)) + (c.rnd(3) === 0 ? 50 : 0); b = 100 * (1 + c.rnd(5)); ans = a + b; if (ans <= 1000) break; } else { a = 300 + 100 * c.rnd(8); b = 100 * (1 + c.rnd(5)); ans = a - b; if (ans >= 0) break; } }
      return landItem(c, { key: `h:${a}${plus ? '+' : '-'}${b}`, skill: 'hundreds', ans, wrong: others(c, ans, [ans + 100, ans - 100, ans + 10, ans - 10, plus ? a - b : a + b], 0, 1000), start: a, line: { min: 0, max: 1000, major: 100, minor: 10 },
        show: `${a} ${plus ? '+' : '−'} ${b}`, caption: `Ollie is on ${a}. ${plus ? 'Plus' : 'Minus'} ${b}. Where does Ollie land?`, prompt: [ON].concat(NP(a), [plus ? PLUS : MINUS], NP(b), [WHERE]), say: x => `${a} ${plus ? '+' : '−'} ${b} = ${x}`, steps: seq(a, ans, 100), sentence: pm(a, plus, b, ans) });
    },
    mult: c => {
      let g, k, t = 0; do { g = 2 + c.rnd(c.easy ? 4 : 8); k = 2 + c.rnd(c.easy ? 4 : 9); } while ((g * k > 100 || c.recent.includes(`mul:${g}x${k}`)) && ++t < 200);
      const ans = g * k, max = ans <= 20 ? 20 : ans <= 50 ? 50 : 100;
      return landItem(c, { key: `mul:${g}x${k}`, skill: 'mult', ans, wrong: others(c, ans, [ans + k, ans - k, g + k, ans + g], 1, 100), start: 0, line: { min: 0, max, major: max <= 20 ? 1 : 10, minor: 1 },
        show: `${g} × ${k}`, caption: `${g} jumps of ${k}. Where does Ollie land?`, prompt: NP(g).concat([{ k: 'nlr_jumps_of', t: 'jumps of' }], NP(k), [WHERE]), say: x => `${g} × ${k} = ${x}`, steps: seq(0, ans, k), sentence: NP(g).concat([{ k: 'nw_times', t: 'times' }], NP(k), [EQ], NP(ans)) });
    },
    divide: c => {
      let j, k, t = 0; do { j = 2 + c.rnd(c.easy ? 4 : 9); k = 2 + c.rnd(c.easy ? 4 : 8); } while ((j * k > 100 || c.recent.includes(`div:${j}x${k}`)) && ++t < 200);
      const n = j * k, max = n <= 20 ? 20 : n <= 50 ? 50 : 100;
      return landItem(c, { key: `div:${j}x${k}`, skill: 'divide', ans: j, wrong: others(c, j, [j + 1, j - 1, k, j + 2], 1, 20), start: n, line: { min: 0, max, major: max <= 20 ? 1 : 10, minor: 1 },
        show: `${n} ÷ ${k}`, caption: `Jump back by ${k} from ${n} to zero. How many jumps?`, prompt: [{ k: 'nlr_jump_back', t: 'Jump back by' }].concat(NP(k), [{ k: 'nlr_from', t: 'from' }], NP(n), [{ k: 'nlr_to_zero', t: 'to zero. How many jumps?' }]), say: x => `${n} ÷ ${k} = ${x}`, steps: seq(n, 0, k), sentence: NP(n).concat([{ k: 'nw_divided', t: 'divided by' }], NP(k), [EQ], NP(j)) });
    },
    round: c => {
      const hund = c.rnd(2) === 0; let n; do { n = 101 + c.rnd(890); } while (n % 10 === 0 || (hund && (n % 100 === 50)) || (!hund && n % 10 === 5 && c.rnd(2)));
      const ans = hund ? Math.round(n / 100) * 100 : Math.round(n / 10) * 10, lo = hund ? Math.floor(n / 100) * 100 : Math.floor(n / 10) * 10, hi = lo + (hund ? 100 : 10);
      const other = ans === lo ? hi : lo;
      return landItem(c, { key: `rnd:${hund ? 'h' : 't'}${n}`, skill: 'round', ans, wrong: [other, hund ? Math.round(n / 10) * 10 === ans ? ans + 10 : Math.round(n / 10) * 10 : Math.floor(n / 100) * 100].filter((x, i, a) => x !== ans && a.indexOf(x) === i).concat([ans + (hund ? 200 : 20)]).slice(0, 2), start: n, line: { min: lo, max: hi, major: hund ? 10 : 1, minor: hund ? 5 : 1 },
        show: `${n}`, caption: `Round ${n} to the nearest ${hund ? 'hundred' : 'ten'}.`, prompt: [{ k: 'nlr_round', t: 'Round' }].concat(NP(n), [hund ? { k: 'nlr_nearest_hundred', t: 'to the nearest hundred.' } : { k: 'nlr_nearest_ten', t: 'to the nearest ten.' }]), say: x => `${n} rounds to ${x}`, steps: [], sentence: NP(ans) });
    },
    fractions: c => {
      /* variety: not the same kind of parts (halves, thirds ...) as the last fraction questions */
      const usedD = c.recent.filter(k => /^frac:/.test(String(k))).map(k => +String(k).split('/')[1].split(':')[0]), all = [2, 3, 4, 6, 8], pool = all.filter(x => !usedD.includes(x));
      const d = c.pick(pool.length ? pool : all.filter(x => x !== usedD[usedD.length - 1])), wide = d <= 4 && c.rnd(3) === 0, maxN = wide ? 2 * d : d, n = 1 + c.rnd(maxN - 1);
      const stones = Array.from({ length: maxN + 1 }, (_, i) => ({ id: 's' + i, label: i % d === 0 ? String(i / d) : `${i}/${d}`, hear: fracParts(i, d), ok: i === n }));
      const prompt = [{ k: 'nlr_hop_to', t: 'Hop to' }].concat(fracParts(n, d));
      return { key: `frac:${n}/${d}:${maxN}`, skill: 'fractions', mode: 'stones', type: 'frac', answer: 's' + n, cards: stones, pos: 0, n: maxN + 1, frac: d, cls: 'nlr nlrK nlr-frac n0', caption: `Hop to ${n % d === 0 ? n / d : n + '/' + d}.`, prompt, promptShort: prompt,
        target: `<span class="nlr-q"><b class="frb">${fracHTML(n, d)}</b></span>`,
        right: () => { movePip(n); return { caption: `Yes! Ollie landed on ${n}/${d}.`, parts: [YES, LANDED].concat(fracParts(n, d)), wait: 8000 }; },
        wrong: cd => ({ caption: "Count the equal parts. Let's try another one.", parts: [COUNT, TRY] }),
        hint3: Array.from({ length: n }, (_, i) => fracParts(i + 1, d)).flat(), hint3Caption: `${n} of ${d} equal parts. Can you tap it?`, hint2Replace: [COUNT].concat(fracParts(1, d)), hint2Caption: `Count the equal parts from zero.` };
    },
  };
  const DEF = { B: 'die3', K: 'plus', 1: 'add20', 2: 'jumps100', 3: 'mult' };
  const cardsHTML = it => `<div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div>`;
  LG.kit.register({
    id: 'nlr', total: lv => (lv === 'B' ? 5 : 6),
    skills: {
      B: [{ id: 'die3', label: 'Dot die 1 to 3' }, { id: 'die6', label: 'Dot die 1 to 6' }, { id: 'next', label: 'Before, after and the hidden number to 10' }],
      K: [{ id: 'plus', label: 'Plus within 10' }, { id: 'minus', label: 'Minus within 10' }, { id: 'near', label: 'On and back across 11 to 20' },
        { id: 'between', label: 'Before, after and between to 20' }, { id: 'ordinal', label: 'First, second, third, last' }, { id: 'bytens', label: 'Counting by tens to 100' }, { id: 'bigger', label: 'Which number is more' }],
      1: [{ id: 'add20', label: 'Facts within 20' }, { id: 'bridge', label: 'Bridging through 10' }, { id: 'tens', label: 'Tens and ones to 100' }],
      2: [{ id: 'jumps100', label: 'Two-digit jumps to 100' }, { id: 'skip', label: 'Skip counting' }, { id: 'evenodd', label: 'Even or odd' }, { id: 'hundreds', label: 'Hundreds to 1,000' }],
      3: [{ id: 'mult', label: 'Equal jumps (multiply)' }, { id: 'divide', label: 'Equal jumps (divide)' }, { id: 'round', label: 'Rounding' }, { id: 'fractions', label: 'Fractions on the line' }],
    },
    /* the "tap the stone" line only fits the hopping questions; the other question types need no extra instruction */
    how() { const K = LG.kit.state, it = K && K.item; return it && it.mode === 'hop' ? [HOW, HERE] : []; },
    round(K) { K.nlrDuck = 0; },
    make(level, c) {
      const sk = c.skill && GEN[c.skill] ? c.skill : DEF[level]; let it = GEN[sk](c);
      for (let t = 0; t < 8 && c.recent.includes(it.key); t++) it = GEN[sk](c);
      if (typeof it.right === 'function') { const r = it.right; it.right = cd => { advance(); return r(cd); }; }   // every finished question moves Ollie along the race lane
      return it;
    },
    board(it, K) {
      const top = lane(K || LG.kit.state);
      if (it.mode === 'line') return `<div class="nlr-all">${top}<div class="nlr-wrap">${it.ruler}${cardsHTML(it)}</div></div>`;
      if (it.mode === 'seq') return `<div class="nlr-all">${top}<div class="nlr-wrap">${it.strip}${cardsHTML(it)}</div></div>`;
      if (it.mode === 'ord') return `<div class="nlr-all">${top}<div class="nlr-queue front-${it.front}"><div class="nlr-gate">${flag}</div>${cardsHTML(it)}<div class="nlr-way">${arrow(it.front === 'l' ? -1 : 1).repeat(3)}</div></div></div>`;
      const nn = it.n, hop = it.mode === 'hop';
      return `<div class="nlr-all">${top}<div class="nlr-board${hop ? ' hop' : ''}" style="--pos:${it.pos};--n:${nn}">
        <div class="nlr-sky"><div class="nlr-pip">${art.mascot('happy')}${hop ? `<span class="nlr-dir">${arrow(it.dir)}</span>` : ''}</div><div class="nlr-flag">${flag}</div></div>
        <div class="nlr-stones" style="--n:${nn}">${it.cards.map(c => `<div class="card nlr-stone${hop && c.id === 's' + it.p ? ' start' : ''}" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}"><span class="pic"><b>${it.frac ? (+c.id.slice(1) % it.frac === 0 ? c.id.slice(1) / it.frac : `<span class="fr"><i>${c.id.slice(1)}</i><i>${it.frac}</i></span>`) : c.label}</b></span></div>`).join('')}</div>
        <div class="nlr-road"></div>
        ${hop ? `<button type="button" class="nlr-here" data-act="nlr-here" aria-label="Here! Ollie stops here">${LG.kit.api.UI.check}<b>Here!</b></button>` : ''}</div></div>`;
    },
    tap(id, api) { const it = api.K.item; if (it.mode === 'hop') return hopTap(id, api); return api.defaultTap(id); },
    act(a, el, api) { if (a === 'nlr-here') hopHere(api); },
    /* the round ends with the race, never with a winner or a loser (NLR-006) */
    outro(api, K) {
      const l = q('.nlr-lane'); if (l) { l.style.setProperty('--me', K.total); l.classList.add('done'); }
      api.setMood('cheer'); api.setCap('Good race!'); api.sfx('win');
      return api.say([GOODRACE]).then(() => wait(500));
    },
    check(it, lv) {
      if (it.mode === 'hop') { if (it.x < 0 || it.x > 10) return 'hop out of line ' + it.x; if (it.k < 1) return 'k'; if (it.skill === 'die3' && it.k > 3) return 'die3 k'; if (it.skill === 'die6' && it.k > 6) return 'die6 k'; }
      if (it.type === 'land' && it.skill !== 'evenodd') { const a = +it.answer.slice(1); if (a < 0 || a > 1000) return 'answer range'; if (it.skill === 'add20' || it.skill === 'bridge' || it.skill === 'near') if (a > 20) return 'over 20'; if (it.skill === 'tens' || it.skill === 'jumps100' || it.skill === 'skip') if (a > 100) return 'over 100'; }
      if (it.type !== 'hop') { const ok = it.cards.filter(c => c.ok); if (ok.length !== 1) return 'right answers ' + ok.length; if (new Set(it.cards.map(c => c.id)).size !== it.cards.length) return 'duplicate cards'; }
      if (it.skill === 'near') { const m = it.key.match(/near:(\d+)([+-])(\d+)/), a = +m[1], b = +m[3], e = m[2] === '+' ? a + b : a - b; if (Math.min(a, e) < 10 || Math.max(a, e) < 11 || Math.max(a, e) > 20) return 'near leaves 10 to 20: ' + it.key; }
      if (it.skill === 'bridge') { const m = it.key.match(/br:(\d+)([+-])(\d+)/), a = +m[1], b = +m[3]; const e = m[2] === '+' ? a + b : a - b; if ((m[2] === '+' && !(a < 10 && e > 10)) || (m[2] === '-' && !(a > 10 && e < 10))) return 'bridge does not cross ten: ' + it.key; }
    },
  });
})(window.LG = window.LG || {});

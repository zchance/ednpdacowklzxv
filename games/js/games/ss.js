/* Silly Sentences: Pip reads a silly sentence ("The pig is on the bed."), tap the picture that matches.
   Beginner: on / in, 3 pictures. Kindergarten: on / in / under / next to, 4 pictures.
   Every picture is built from two of the shared drawings, so the pictures differ only in who or where. */
(function (LG) {
  const ANIMALS = ['cat', 'dog', 'pig', 'hen', 'mouse', 'frog', 'duck', 'bear', 'fox', 'cow', 'goat'];
  const OBJ = { on: ['box', 'bed', 'chair', 'car', 'cup', 'tree'], in: ['cup', 'box'], under: ['chair', 'tree'], next: ['box', 'bed', 'chair', 'car', 'boat', 'cup', 'tree'] };
  const PREP = { on: { k: 'ss_on', t: 'is on the', w: 'on' }, in: { k: 'ss_in', t: 'is in the', w: 'in' }, under: { k: 'ss_under', t: 'is under the', w: 'under' }, next: { k: 'ss_next', t: 'is next to the', w: 'next to' } };
  const name = w => ({ k: 'name_' + w, t: w });
  const parts = (a, p, b) => [{ k: 'ss_the', t: 'The' }, name(a), PREP[p], name(b)];
  const text = (a, p, b) => `The ${a} is ${PREP[p].w} the ${b}.`;
  /* content boxes [x, y, w, h] inside each 100x100 drawing, so pictures can be cropped and placed by their real edges */
  const BB = { cat: [6, 10, 88, 78], dog: [7.4, 18, 85.1, 68], pig: [14, 14, 72, 73], hen: [12, 3, 79.5, 89], mouse: [11, 16, 81, 70], frog: [10, 10, 80, 80], duck: [6, 10, 86, 76.4], bear: [12, 14, 76, 76], fox: [14, 16, 72, 72], cow: [0, 14, 100, 72], goat: [2.9, 3.8, 94.3, 94.2],
    box: [4, 14, 92, 80], bed: [8, 30, 84, 58], chair: [20, 10, 58, 80], car: [8, 30, 84, 48], boat: [10, 14, 80, 68], cup: [18, 28, 66, 58], tree: [14, 12, 72, 78] };
  const GROUND = 91;
  function item(pic, cx, bottom, h, z, maxW) {
    const [x, y, w, hh] = BB[pic], ar = (w + 4) / (hh + 4);
    let H = h, W = H * ar; if (W > maxW) { H = maxW / ar; W = maxW; }
    const svg = LG.art.pic(pic).replace(/<path class="ns"[^>]*\/>/g, '').replace(/<path d="M\d+ \d+q\d+-6 \d+ 0t[^"]*"[^>]*stroke="#4d96ff"[^>]*\/>/g, '').replace('viewBox="0 0 100 100"', `viewBox="${x - 2} ${y - 2} ${w + 4} ${hh + 4}"`);
    const yAt = d => (bottom - H) + (d - (y - 2)) / (hh + 4) * H;
    return { yAt, html: `<span class="sc-i" style="left:${(cx - W / 2).toFixed(1)}%;top:${(bottom - H).toFixed(1)}%;width:${W.toFixed(1)}%;height:${H.toFixed(1)}%;z-index:${z}">${svg}</span>`, top: bottom - H, W, H };
  }
  /* where an animal sits when it is ON each object (y in the 100x100 drawing) */
  const INS = { cup: 28, box: 22, boat: 42 };
  const SURF = { cup: 30, box: 38, bed: 36, chair: 70, car: 34, tree: 14 };
  const SKY = {
    night: `<span class="sc-sky tm-night"><svg viewBox="0 0 100 100" class="ns"><path d="M78 14a14 14 0 1 0 8 24 11 11 0 0 1-8-24z" fill="#ffe27a"/><path d="M20 20l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1zM44 12l1.5 3.5 3.5.5-2.6 2.2.8 3.6-3.2-2-3.2 2 .8-3.6-2.6-2.2 3.5-.5zM60 36l1.2 2.8 2.8.4-2 1.8.6 2.8-2.6-1.6-2.6 1.6.6-2.8-2-1.8 2.8-.4z" fill="#fff6c8"/></svg></span>`,
    morning: `<span class="sc-sky tm-morning"><svg viewBox="0 0 100 100" class="ns"><circle cx="20" cy="86" r="22" fill="#ffd54a"/><g stroke="#ffd54a" stroke-width="3" stroke-linecap="round"><path d="M20 54v-8M0 62l-6-6M40 62l6-6M44 80l8-2M-4 80l-8-2"/></g></svg></span>`,
    rain: `<span class="sc-sky tm-rain"><svg viewBox="0 0 100 100" class="ns"><path d="M20 30c-8 0-12-10-4-14 2-8 14-10 18-2 8-2 14 6 10 12 8 2 6 12-2 12H24c-6 0-8-6-4-8z" fill="#c9d3e6"/><path d="M62 24c-6 0-9-8-3-11 2-6 11-8 14-1 6-1 11 5 8 9 6 1 4 9-2 9H66c-5 0-6-4-4-6z" fill="#dfe6f2"/><g stroke="#4d96ff" stroke-width="2.4" stroke-linecap="round"><path d="M18 44l-3 8M32 48l-3 8M48 42l-3 8M62 46l-3 8M76 40l-3 8M88 48l-3 8M26 62l-3 8M54 60l-3 8M82 62l-3 8"/></g></svg></span>`,
  };
  function scene(a, p, b, flip, o) {
    o = o || {}; const sc = o.adj === 'big' ? 1.3 : o.adj === 'little' ? 0.68 : 1, n = o.n || 1;
    let s;
    if (p === 'on') {   // fully visible, standing on top of the object, with a little shadow on it
      const B = item(b, 50, GROUND, b === 'chair' ? 50 : 40, 1, 78), y = B.yAt(SURF[b]) + 1;
      const xs = n === 1 ? [50] : n === 2 ? [34, 66] : [24, 50, 76], h = n === 1 ? 32 * sc : n === 2 ? 25 : 20, mw = n === 1 ? 40 * sc : n === 2 ? 28 : 22;
      s = B.html + xs.map(x => { const A = item(a, x, y, h, 3, mw); return `<span class="sc-shadow" style="left:${(x - A.W * 0.4).toFixed(1)}%;top:${(y - 2.2).toFixed(1)}%;width:${(A.W * 0.8).toFixed(1)}%;height:4.4%"></span>` + A.html; }).join('');
    } else if (p === 'in') {   // behind the front of the object, only the top half peeks out
      const B = item(b, 50, GROUND, 46, 2, 80), Ah = (b === 'box' ? 36 : 40) * Math.min(sc, 1.15), A = item(a, 50, B.yAt(INS[b]) + 0.4 * Ah, Ah, 1, 40 * Math.min(sc, 1.15)); s = A.html + B.html;
    } else if (p === 'under') { const B = item(b, 50, GROUND, 66, 1, 84), xs = n === 1 ? [50] : n === 2 ? [36, 64] : [28, 50, 72], h = n === 1 ? 22 * sc : n === 2 ? 18 : 15, mw = n === 1 ? 30 * sc : n === 2 ? 24 : 20; s = B.html + xs.map(x => item(a, x, GROUND + 1, h, 3, mw).html).join(''); }
    else { const B = item(b, flip ? 68 : 32, GROUND, 44, 1, 50), A = item(a, flip ? 24 : 76, GROUND, 34 * sc, 2, Math.min(38 * sc, 44)); s = B.html + A.html; }
    return `<span class="scene${o.tm ? ' has-tm' : ''}">${o.tm ? SKY[o.tm] : ''}<span class="sc-ground"></span>${s}</span>`;
  }
  /* ---------- sentences: one spec { a, p, b, n, adj, tm } per picture ---------- */
  const THE = { k: 'ss_the', t: 'The' };
  const TM = { night: { k: 'ss_tm_night', t: 'At night' }, morning: { k: 'ss_tm_morning', t: 'In the morning' }, rain: { k: 'ss_tm_rain', t: 'On a rainy day' } };
  const ADJ = { big: { k: 'sw_w_big', t: 'big' }, little: { k: 'sw_w_little', t: 'little' } };
  const PLT = { cat: 'cats', dog: 'dogs', pig: 'pigs', hen: 'hens', mouse: 'mice', frog: 'frogs', duck: 'ducks', bear: 'bears', fox: 'foxes', cow: 'cows', goat: 'goats' };
  const ARE = { on: { k: 'ss_are_on', t: 'are on the', w: 'on' }, under: { k: 'ss_are_under', t: 'are under the', w: 'under' } };
  const QP = { on: { k: 'ss_qon', t: 'on the', w: 'on' }, in: { k: 'ss_qin', t: 'in the', w: 'in' }, under: { k: 'ss_qunder', t: 'under the', w: 'under' }, next: { k: 'ss_qnext', t: 'next to the', w: 'next to' } };
  const NUM = { 2: { k: 'num_2', t: 'two' }, 3: { k: 'num_3', t: 'three' } };
  const PLURAL_PREPS = ['on', 'under'];
  const mk = (a, p, b, o) => Object.assign({ a, p, b, n: 1, adj: '', tm: '' }, o || {});
  const sid = s => [s.a, s.p, s.b, s.n, s.adj, s.tm].join('|');
  const fromId = id => { const [a, p, b, n, adj, tm] = id.split('|'); return { a, p, b, n: +n, adj, tm }; };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  /* the sentence for a spec, as words and as clips. mode 's' statement (end . or !), 'q' question */
  function say(s, mode, end) {
    mode = mode || 's';
    if (mode === 'q') return { text: `Is the ${s.adj ? s.adj + ' ' : ''}${s.a} ${QP[s.p].w} the ${s.b}?`, parts: [{ k: 'ss_is', t: 'Is the' }].concat(s.adj ? [ADJ[s.adj]] : [], [name(s.a), QP[s.p], name(s.b)]) };
    const e = end || '.', lead = s.tm ? [TM[s.tm]] : [], leadT = s.tm ? TM[s.tm].t + ' ' : '';
    if (s.n > 1) return { text: cap(leadT + `${NUM[s.n].t} ${PLT[s.a]} ${ARE[s.p].t} ${s.b}${e}`), parts: lead.concat([NUM[s.n], { k: 'ss_pl_' + s.a, t: PLT[s.a] }, ARE[s.p], name(s.b)]) };
    return { text: cap(leadT + (s.tm ? 'the' : 'The') + ` ${s.adj ? s.adj + ' ' : ''}${s.a} is ${PREP[s.p].w} the ${s.b}${e}`), parts: lead.concat([THE], s.adj ? [ADJ[s.adj]] : [], [name(s.a), PREP[s.p], name(s.b)]) };
  }
  const OK = (s, preps) => (s.n > 1 ? PLURAL_PREPS.includes(s.p) : preps.includes(s.p)) && OBJ[s.p].includes(s.b);
  /* every wrong picture differs from the right one in exactly one thing */
  function variants(s, preps) {
    const v = [];
    ANIMALS.filter(x => x !== s.a).forEach(x => v.push(['a', Object.assign({}, s, { a: x })]));
    (s.n > 1 ? PLURAL_PREPS : preps).filter(q => q !== s.p && OBJ[q].includes(s.b)).forEach(q => v.push(['p', Object.assign({}, s, { p: q })]));
    OBJ[s.p].filter(x => x !== s.b).forEach(x => v.push(['b', Object.assign({}, s, { b: x })]));
    if (s.adj) v.push(['adj', Object.assign({}, s, { adj: s.adj === 'big' ? 'little' : 'big' })]);
    if (s.n > 1) [1, 3].forEach(n => v.push(['n', Object.assign({}, s, { n })]));
    if (s.tm) ['night', 'morning', 'rain', ''].filter(t => t !== s.tm).forEach(t => v.push(['tm', Object.assign({}, s, { tm: t })]));
    return v;
  }
  function pickWrong(c, s, preps, focus, count) {
    const all = c.shuffle(variants(s, preps)), out = [], used = new Set();
    const f = all.find(x => x[0] === focus); if (f) { out.push(f[1]); used.add(f[0]); }
    for (const x of all) { if (out.length >= count) break; if (!used.has(x[0]) && !out.some(o => sid(o) === sid(x[1]))) { out.push(x[1]); used.add(x[0]); } }
    for (const x of all) { if (out.length >= count) break; if (!out.some(o => sid(o) === sid(x[1]))) out.push(x[1]); }
    return out;
  }
  const sceneOf = (s, c) => scene(s.a, s.p, s.b, c.rnd(2) === 1, s);
  const SILENT = { 1: true, 2: true, 3: true };
  const RIGHT = [['ss_r1', "That's so silly!"], ['ss_r2', 'You got it!'], ['ss_r3', 'Wow, great reading!'], ['ss_r4', "Hooray! That's right!"], ['ss_r5', 'Super silly, super smart!'], ['ss_r6', 'Yes! You read that perfectly!'], ['ss_r7', "Ha ha! That's the one!"], ['ss_r8', 'Amazing!']].map(([k, t]) => ({ k, t }));
  const TRY = [['ss_t1', "Oops! Let's look again."], ['ss_t2', 'Almost! Try another one.'], ['ss_t3', 'Hmm, not quite. Look again.'], ['ss_t4', 'Good try! Read it once more.']].map(([k, t]) => ({ k, t }));
  const last = { r: -1, t: -1 };
  function varied(arr, w) { let i; do { i = Math.floor(Math.random() * arr.length); } while (arr.length > 1 && i === last[w]); last[w] = i; return arr[i]; }
  const silentHow = lv => (SILENT[lv] ? [] : [{ k: 'ss_how', t: 'Listen to the silly sentence. Tap the picture that matches.' }]);
  const READ = { k: 'ss_read', t: 'Read the sentence. Tap the picture that matches.' };
  const dup = (c, a) => c.recent.some(r => r.startsWith(a + '|') || r.startsWith('C|' + a + '|'));

  /* the common picture-choosing item (statements, questions, exclamations) */
  function picItem(level, c, o) {
    const preps = o.preps, silent = !!SILENT[level];
    const fresh = ANIMALS.filter(x => !dup(c, x)), a = c.pick(fresh.length ? fresh : ANIMALS);
    let p = c.pick(o.n > 1 ? PLURAL_PREPS : preps); const b = c.pick(OBJ[p]);
    const s = mk(a, p, b, { n: o.n || 1, adj: o.adj ? c.pick(['big', 'little']) : '', tm: o.tm ? c.pick(['night', 'morning', 'rain']) : '' });
    const mode = o.q ? 'q' : 's', end = o.ex ? '!' : '.', S = say(s, mode, end), cnt = level === 'K' ? 4 : 3;
    const wrongs = pickWrong(c, s, preps, o.focus, cnt - 1);
    const cards = c.shuffle([s].concat(wrongs)).map(x => ({ id: sid(x), label: say(x, 's', '.').text, ok: sid(x) === sid(s), html: sceneOf(x, c) }));
    const prompt = silent ? [mode === 'q' ? { k: 'ss_readq', t: 'Read the question. Tap the picture that says yes.' } : READ] : S.parts;
    return {
      key: sid(s), answer: sid(s), cards, cls: 'ss ' + (cnt === 4 ? 'n4' : 'n3'), skill: o.skill,
      caption: S.text, prompt, promptShort: prompt, hint1: silent ? [{ k: 'ss_letme', t: 'Let me read it with you.' }].concat(S.parts) : undefined,
      target: `<span class="ss-say"><b>${S.text}</b></span>`,
      right: () => ({ caption: `Yes! ${say(s, 's', end).text}`, parts: [varied(RIGHT, 'r')].concat(silent ? say(s, 's', end).parts : []) }),
      wrong: card => { const x = fromId(card.id), T = say(x, 's', '.'); return { caption: `${T.text} Look again.`, parts: T.parts.concat([varied(TRY, 't')]) }; },
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`, hint2Drop: true,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  /* who / where questions about a picture and its sentence (SS-006) */
  function compItem(level, c, preps) {
    const fresh = ANIMALS.filter(x => !dup(c, x)), a = c.pick(fresh.length ? fresh : ANIMALS), p = c.pick(preps), b = c.pick(OBJ[p]);
    const s = mk(a, p, b, { adj: c.rnd(2) ? c.pick(['big', 'little']) : '' }), S = say(s), who = c.rnd(2) === 0;
    const q = who ? [{ k: 'ss_who', t: 'Who' }, PREP[p], name(b)] : [{ k: 'ss_where', t: 'Where is the' }, name(a)];
    const qText = who ? `Who is ${PREP[p].w} the ${b}?` : `Where is the ${a}?`;
    const pool = who ? ANIMALS.filter(x => x !== a) : Object.keys(OBJ).reduce((m, k) => m.concat(OBJ[k]), []).filter((x, i, arr) => arr.indexOf(x) === i && x !== b);
    const ans = who ? a : b, cards = c.shuffle([ans].concat(c.shuffle(pool).slice(0, 2))).map(x => ({ id: x, label: x, ok: x === ans, html: LG.art.pic(x) }));
    return {
      key: 'C|' + sid(s) + (who ? '|who' : '|where'), answer: ans, cards, cls: 'ss ssc n3', skill: 'comp', scene: sceneOf(s, c),
      caption: S.text + ' ' + qText, prompt: [{ k: 'ss_readans', t: 'Read the sentence. Then answer the question.' }].concat(q), promptShort: q,
      hint1: [{ k: 'ss_letme', t: 'Let me read it with you.' }].concat(S.parts, q),
      target: `<span class="ss-say"><b>${S.text}</b><i>${qText}</i></span>`,
      right: () => ({ caption: `Yes! ${S.text}`, parts: [varied(RIGHT, 'r')].concat(S.parts) }),
      wrong: card => ({ caption: `That is not it. ${qText}`, parts: [varied(TRY, 't')].concat(q) }),
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`, hint2Drop: true,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  const duo = (x, y, c, arrow) => `<span class="duo">${sceneOf(x, c)}${arrow ? '<svg viewBox="0 0 40 24" class="duo-arrow ns"><path d="M4 12h26M22 4l10 8-10 8" fill="none" stroke="#3a2f5b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}${sceneOf(y, c)}</span>`;
  const bare = s => say(s).text.replace(/[.!]$/, '');
  /* two clauses joined with and / but; the picture shows both, left to right (SS-013) */
  function joinItem(c, preps) {
    const pool = ANIMALS.filter(x => !dup(c, x));
    const a1 = c.pick(pool.length ? pool : ANIMALS), a2 = c.pick(ANIMALS.filter(x => x !== a1)), p1 = c.pick(preps), p2 = c.pick(preps);
    const s1 = mk(a1, p1, c.pick(OBJ[p1]), { adj: c.rnd(2) ? c.pick(['big', 'little']) : '' }), s2 = mk(a2, p2, c.pick(OBJ[p2]), { adj: c.rnd(2) ? c.pick(['big', 'little']) : '' });
    const conj = c.pick(['and', 'but']), CJ = conj === 'and' ? { k: 'sw_w_and', t: 'and' } : { k: 'ss_but', t: 'but' };
    const lower = s => { const t = say(s).text.replace(/[.!]$/, ''); return t; };
    const text = `${lower(s1)}, ${conj} ${lower(s2).replace(/^The/, 'the')}.`;
    const parts = say(s1).parts.concat([CJ], say(s2).parts);
    const wr = [];
    [[1, 'a'], [1, 'p'], [2, 'a'], [2, 'p'], [2, 'b'], [1, 'b']].forEach(([w, f]) => { const base = w === 1 ? s1 : s2; const v = variants(base, preps).filter(x => x[0] === f); if (v.length) { const r = c.pick(v)[1]; wr.push(w === 1 ? [r, s2] : [s1, r]); } });
    wr.push([s2, s1]);
    const pickd = [], seen = new Set();
    const swapped = [s2, s1];
    pickd.push(swapped); seen.add(sid(s2) + '#' + sid(s1));
    for (const x of c.shuffle(wr.slice(0, -1))) { const k = sid(x[0]) + '#' + sid(x[1]); if (pickd.length >= 2 || seen.has(k)) continue; seen.add(k); pickd.push(x); }
    const cards = c.shuffle([[s1, s2]].concat(pickd)).map(x => ({ id: 'J|' + sid(x[0]) + '#' + sid(x[1]), label: bare(x[0]) + ' ' + bare(x[1]), ok: x[0] === s1 && x[1] === s2, html: duo(x[0], x[1], c) }));
    const ans = 'J|' + sid(s1) + '#' + sid(s2);
    return {
      key: ans, answer: ans, cards, cls: 'ss ss2 n3', skill: 'joined', joined: true,
      caption: text, prompt: [READ], promptShort: [READ], hint1: [{ k: 'ss_letme', t: 'Let me read it with you.' }].concat(parts),
      target: `<span class="ss-say"><b>${text}</b></span>`,
      right: () => ({ caption: `Yes! ${text}`, parts: [varied(RIGHT, 'r')].concat(parts) }),
      wrong: card => ({ caption: `Read it again. Which picture is on the left? Which is on the right?`, parts: [varied(TRY, 't')] }),
      hint3: parts, hint3Caption: `${text} Can you tap it?`, hint2Drop: true,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  /* First ... Then ...: two pictures in order (SS-013 sequencing) */
  function orderItem(c) {
    const pool = ANIMALS.filter(x => !dup(c, x)), a = c.pick(pool.length ? pool : ANIMALS);
    const combos = []; Object.keys(PREP).forEach(p1 => Object.keys(PREP).forEach(p2 => { if (p1 !== p2) OBJ[p1].filter(x => OBJ[p2].includes(x)).forEach(b => combos.push([p1, p2, b])); }));
    const [p1, p2, b] = c.pick(combos), s1 = mk(a, p1, b), s2 = mk(a, p2, b);
    const third = Object.keys(PREP).filter(q => q !== p1 && q !== p2 && OBJ[q].includes(b));
    const opts = [[s1, s2], [s2, s1]];
    opts.push(third.length ? [s1, mk(a, c.pick(third), b)] : [s1, s1]);
    const f = x => say(x).text.replace(/^The/, 'the').replace(/\.$/, '');
    const text = `First ${f(s1)}. Then ${f(s2)}.`;
    const parts = [{ k: 'ss_first', t: 'First' }].concat(say(s1).parts, [{ k: 'ss_then', t: 'Then' }], say(s2).parts);
    const idOf = x => 'O|' + sid(x[0]) + '#' + sid(x[1]);
    const cards = c.shuffle(opts).map(x => ({ id: idOf(x), label: f(x[0]) + ' then ' + f(x[1]), ok: idOf(x) === idOf(opts[0]), html: duo(x[0], x[1], c, true) }));
    return {
      key: idOf(opts[0]), answer: idOf(opts[0]), cards, cls: 'ss ss2 n3', skill: 'order',
      caption: text, prompt: [{ k: 'ss_readstory', t: 'Read the story. Tap the pictures that show it in order.' }], promptShort: [{ k: 'ss_readstory', t: 'Read the story. Tap the pictures that show it in order.' }],
      hint1: [{ k: 'ss_letme', t: 'Let me read it with you.' }].concat(parts),
      target: `<span class="ss-say"><b>${text}</b></span>`,
      right: () => ({ caption: `Yes! ${text}`, parts: [varied(RIGHT, 'r')].concat(parts) }),
      wrong: card => ({ caption: 'Which happened first? Which happened then?', parts: [varied(TRY, 't')] }),
      hint3: parts, hint3Caption: `${text} Can you tap it?`, hint2Drop: true,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  /* choose the word that makes sense for the picture (SS-013) */
  function clozeItem(c, preps) {
    const pool = ANIMALS.filter(x => !dup(c, x)), a = c.pick(pool.length ? pool : ANIMALS), p = c.pick(preps), b = c.pick(OBJ[p]);
    const s = mk(a, p, b, { adj: c.rnd(2) ? c.pick(['big', 'little']) : '' }), S = say(s);
    const others = preps.filter(q => q !== p);
    const words = c.shuffle([p].concat(c.shuffle(others).slice(0, 2))).map(q => ({ id: q, label: PREP[q].w, ok: q === p, html: `<span class="word">${PREP[q].w}</span>` }));
    const blank = S.text.replace(` is ${PREP[p].w} the`, ' is _____ the');
    return {
      key: 'Z|' + sid(s), answer: p, cards: words, cls: 'ss ssz n3', skill: 'cloze', scene: sceneOf(s, c),
      caption: blank, prompt: [{ k: 'ss_which', t: 'Look at the picture. Tap the word that makes sense.' }], promptShort: [{ k: 'ss_which', t: 'Look at the picture. Tap the word that makes sense.' }],
      hint1: [{ k: 'ss_letme', t: 'Let me read it with you.' }].concat(S.parts),
      target: `<span class="ss-say"><b>${blank}</b></span>`,
      right: () => ({ caption: `Yes! ${S.text}`, parts: [varied(RIGHT, 'r')].concat(S.parts) }),
      wrong: card => { const T = say(Object.assign({}, s, { p: card.id })); return { caption: `${T.text} Look at the picture again.`, parts: T.parts.concat([varied(TRY, 't')]) }; },
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`, hint2Drop: true,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  const P4 = ['on', 'in', 'under', 'next'];
  const GEN = {
    base: (lv, c) => { const K = lv === 'K'; return picItem(lv, c, { preps: K ? P4 : ['on', 'in'], focus: 'p', skill: undefined }); },
    size: (lv, c) => picItem(lv, c, { preps: P4, adj: true, focus: 'adj', skill: 'size' }),
    question: (lv, c) => picItem(lv, c, { preps: P4, q: true, adj: c.rnd(2) === 0, skill: 'question' }),
    comp: (lv, c) => compItem(lv, c, P4),
    time: (lv, c) => picItem(lv, c, { preps: P4, tm: true, adj: c.rnd(2) === 0, focus: 'tm', skill: 'time' }),
    plural: (lv, c) => picItem(lv, c, { preps: P4, n: 2, focus: 'n', skill: 'plural' }),
    excl: (lv, c) => { const q = c.rnd(2) === 0; return picItem(lv, c, { preps: P4, q, ex: !q, adj: true, tm: !q && c.rnd(2) === 0, skill: 'excl' }); },
    joined: (lv, c) => joinItem(c, P4),
    order: (lv, c) => orderItem(c),
    cloze: (lv, c) => clozeItem(c, P4),
  };
  const DEF = { B: 'base', K: 'base', 1: 'size', 2: 'time', 3: 'joined' };
  const wrapScene = it => `<div class="ss-wrap"><div class="ss-bigscene">${it.scene}</div><div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div></div>`;
  LG.kit.register({
    id: 'ss', total: lv => (lv === 'B' || lv === 'K' ? 5 : 6), __scene: scene,
    skills: {
      1: [{ id: 'size', label: 'Sentences with big and little' }, { id: 'question', label: 'Question sentences' }, { id: 'comp', label: 'Who and where questions' }],
      2: [{ id: 'time', label: 'Time and weather words' }, { id: 'plural', label: 'Two or three (plurals)' }, { id: 'excl', label: 'Exclamations and questions' }],
      3: [{ id: 'joined', label: 'Two sentences joined (and, but)' }, { id: 'order', label: 'First and then' }, { id: 'cloze', label: 'The word that makes sense' }],
    },
    how: silentHow,
    check(it) {
      const n = it.cards.length; if (new Set(it.cards.map(c => c.id)).size !== n) return 'duplicate card';
      if (it.cards.filter(c => c.ok).length !== 1) return 'right answers';
      if (it.cards.find(c => c.ok).id !== it.answer) return 'answer mismatch';
      if (it.skill === 'joined' || it.skill === 'order' || it.skill === 'comp' || it.skill === 'cloze') return '';
      const s = fromId(it.key), ps = P4;
      if (!OK(s, ps)) return 'bad target ' + it.key;
      for (const c of it.cards) {
        if (c.ok) continue; const x = fromId(c.id);
        const d = (x.a !== s.a) + (x.p !== s.p) + (x.b !== s.b) + (x.n !== s.n) + (x.adj !== s.adj) + (x.tm !== s.tm);
        if (d !== 1) return `${c.id} differs from ${it.key} in ${d} ways`;
        if (!OK(x, ps)) return `bad picture ${c.id}`;
      }
      return '';
    },
    make(level, c) {
      const sk = c.skill || DEF[level], key = level === 'B' || level === 'K' ? 'base' : sk;
      let it = GEN[key](level, c);
      for (let t = 0; t < 8 && c.recent.includes(it.key); t++) it = GEN[key](level, c);
      return it;
    },
    board(it) { return it.scene ? wrapScene(it) : `<div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div>`; },
  });
})(window.LG = window.LG || {});

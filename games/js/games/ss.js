/* Silly Sentences: a silly sentence and some pictures; tap the picture that matches.
   Beginner: Pip reads "The pig is on the bed." aloud (on / in, 3 pictures); the job is listening and matching.
   Kindergarten: she reads a short sentence herself (4 or 5 words, every word a c-v-c word or a first sight word, 4 pictures);
     Pip reads it only as the first hint. 1st to 3rd: longer sentences, questions, who/where, time words, plurals, joined sentences.
   With a grown-up alongside (Kindergarten and up) about one question in three asks her to read the sentence aloud (SS-004).
   Every picture is built from the shared drawings, so the pictures differ only in who, what or where.
   Wrong pictures prefer words with the same first letter as the right one (cat / cow, bed / box), so looking at one letter is not enough. */
(function (LG) {
  const ANIMALS = ['cat', 'dog', 'pig', 'hen', 'mouse', 'frog', 'duck', 'bear', 'fox', 'cow', 'goat'];
  const OBJ = { on: ['box', 'bed', 'chair', 'car', 'cup', 'tree'], in: ['cup', 'box'], under: ['chair', 'tree'], next: ['box', 'bed', 'chair', 'car', 'boat', 'cup', 'tree'] };
  const PREP = { on: { k: 'ss_on', t: 'is on the', w: 'on' }, in: { k: 'ss_in', t: 'is in the', w: 'in' }, under: { k: 'ss_under', t: 'is under the', w: 'under' }, next: { k: 'ss_next', t: 'is next to the', w: 'next to' } };
  const name = w => ({ k: 'name_' + w, t: w });
  /* Kindergarten words (SS-010): c-v-c words that have a drawing and a recorded clip, plus the sight words the, a, is, it, has, on, in, big, little */
  const K_AN = ['cat', 'dog', 'pig', 'hen', 'fox', 'bug', 'bat'];
  const K_HAS = ['cup', 'cap', 'can', 'hat', 'pan', 'pen', 'mop', 'map', 'net', 'wig', 'top', 'fan', 'bun', 'box', 'bus', 'rug', 'log', 'jet', 'van'];
  const K_OBJ = { on: ['box', 'bed', 'cup', 'can', 'bus', 'van', 'log'], in: ['box', 'cup', 'can', 'net'] };
  const K_NOUN = K_AN.concat(K_HAS, ['bed', 'sun']);
  const K_SIGHT = ['the', 'a', 'is', 'it', 'has', 'on', 'in', 'big', 'little'];
  /* pictures only, never a word she has to read at Kindergarten: they share a first letter with a word above */
  const LOOK_AN = ['cow', 'duck', 'frog', 'bear', 'bee'];
  const LOOK_TH = ['house', 'nest', 'tent', 'fish', 'fork', 'pear', 'moon', 'ball', 'cake', 'sock', 'star'];
  const alike = (x, y) => x.charAt(0) === y.charAt(0);
  /* a shuffled list with the same-first-letter words first (or last, when the game is easing off) */
  const byLetter = (c, list, word) => { const s = c.shuffle(list), y = s.filter(x => alike(x, word)), n = s.filter(x => !alike(x, word)); return c.easy ? n.concat(y) : y.concat(n); };
  /* content boxes [x, y, w, h] inside each 100x100 drawing, so pictures can be cropped and placed by their real edges */
  const BB = { cat: [6, 10, 88, 78], dog: [7.4, 18, 85.1, 68], pig: [14, 14, 72, 73], hen: [12, 3, 79.5, 89], mouse: [11, 16, 81, 70], frog: [10, 10, 80, 80], duck: [6, 10, 86, 76.4], bear: [12, 14, 76, 76], fox: [14, 16, 72, 72], cow: [0, 14, 100, 72], goat: [2.9, 3.8, 94.3, 94.2],
    box: [4, 14, 92, 80], bed: [8, 30, 84, 58], chair: [20, 10, 58, 80], car: [8, 30, 84, 48], boat: [10, 14, 80, 68], cup: [18, 28, 66, 58], tree: [14, 12, 72, 78],
    bug: [8, 12, 84, 78], bat: [6, 24, 88, 42], bee: [13, 4, 79, 82],
    hat: [6, 18, 88, 62], cap: [18, 20, 76, 48], can: [24, 14, 52, 76], pan: [6, 28, 94, 52], pen: [18, 13, 65, 73], mop: [19.5, 1.5, 49, 93], map: [10, 14, 80, 72], net: [22, 4, 74, 82], rug: [6, 30, 88, 44], log: [8, 24, 84, 42],
    van: [6, 26, 88, 55], bus: [8, 26, 84, 59], jet: [8, 16, 85, 68], wig: [17, 17, 66, 75], top: [11.5, 6, 77, 84], fan: [16, 8, 68, 86], bun: [10, 26, 80, 54], sun: [1, 1, 98, 98],
    house: [8, 12, 84, 76], nest: [10, 32, 80, 58], tent: [1.5, 4, 97, 86.5], fish: [10, 11, 84, 63], fork: [30, 12, 32, 76], pear: [18, 2, 64, 88], moon: [26, 10, 64, 82], ball: [12, 12, 76, 76], cake: [10, 26, 80, 66], sock: [28.5, 12, 62, 77], star: [8, 8, 84, 80] };
  const GROUND = 91;
  function item(pic, cx, bottom, h, z, maxW) {
    const [x, y, w, hh] = BB[pic], ar = (w + 4) / (hh + 4);
    let H = h, W = H * ar; if (W > maxW) { H = maxW / ar; W = maxW; }
    const svg = LG.art.pic(pic).replace(/<path class="ns"[^>]*\/>/g, '').replace(/<path d="M\d+ \d+q\d+-6 \d+ 0t[^"]*"[^>]*stroke="#4d96ff"[^>]*\/>/g, '').replace('viewBox="0 0 100 100"', `viewBox="${x - 2} ${y - 2} ${w + 4} ${hh + 4}"`);
    const yAt = d => (bottom - H) + (d - (y - 2)) / (hh + 4) * H;
    return { yAt, html: `<span class="sc-i" style="left:${(cx - W / 2).toFixed(1)}%;top:${(bottom - H).toFixed(1)}%;width:${W.toFixed(1)}%;height:${H.toFixed(1)}%;z-index:${z}">${svg}</span>`, top: bottom - H, W, H };
  }
  /* where an animal sits when it is IN or ON each object (y in the 100x100 drawing); INH = how tall the object is drawn when something is in it */
  const INS = { cup: 28, box: 22, boat: 42, can: 16, net: 31 }, INH = { can: 60, net: 62 };
  const SURF = { cup: 30, box: 38, bed: 36, chair: 70, car: 34, tree: 14, can: 20, bus: 27, van: 27, log: 35 };
  const SKY = {
    night: `<span class="sc-sky tm-night"><svg viewBox="0 0 100 100" class="ns"><path d="M78 14a14 14 0 1 0 8 24 11 11 0 0 1-8-24z" fill="#ffe27a"/><path d="M20 20l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1zM44 12l1.5 3.5 3.5.5-2.6 2.2.8 3.6-3.2-2-3.2 2 .8-3.6-2.6-2.2 3.5-.5zM60 36l1.2 2.8 2.8.4-2 1.8.6 2.8-2.6-1.6-2.6 1.6.6-2.8-2-1.8 2.8-.4z" fill="#fff6c8"/></svg></span>`,
    morning: `<span class="sc-sky tm-morning"><svg viewBox="0 0 100 100" class="ns"><circle cx="20" cy="86" r="22" fill="#ffd54a"/><g stroke="#ffd54a" stroke-width="3" stroke-linecap="round"><path d="M20 54v-8M0 62l-6-6M40 62l6-6M44 80l8-2M-4 80l-8-2"/></g></svg></span>`,
    rain: `<span class="sc-sky tm-rain"><svg viewBox="0 0 100 100" class="ns"><path d="M20 30c-8 0-12-10-4-14 2-8 14-10 18-2 8-2 14 6 10 12 8 2 6 12-2 12H24c-6 0-8-6-4-8z" fill="#c9d3e6"/><path d="M62 24c-6 0-9-8-3-11 2-6 11-8 14-1 6-1 11 5 8 9 6 1 4 9-2 9H66c-5 0-6-4-4-6z" fill="#dfe6f2"/><g stroke="#4d96ff" stroke-width="2.4" stroke-linecap="round"><path d="M18 44l-3 8M32 48l-3 8M48 42l-3 8M62 46l-3 8M76 40l-3 8M88 48l-3 8M26 62l-3 8M54 60l-3 8M82 62l-3 8"/></g></svg></span>`,
  };
  function scene(a, p, b, flip, o) {
    o = o || {}; const sc = o.adj === 'big' ? 1.3 : o.adj === 'little' ? 0.68 : 1, n = o.n || 1;
    let s;
    if (p === 'is') {   // one thing by itself, big or little ("The pig is big.")
      const big = o.adj !== 'little'; s = item(a, 50, GROUND, big ? 78 : 25, 1, big ? 88 : 28).html;
    } else if (p === 'has') {   // the animal with a small thing in front of it ("The pig has a wig.")
      const A = item(a, flip ? 63 : 37, GROUND, 50, 1, 56), B = item(b, flip ? 21 : 79, GROUND + 1, 28, 2, 34); s = A.html + B.html;
    } else if (p === 'on') {   // fully visible, standing on top of the object, with a little shadow on it
      const B = item(b, 50, GROUND, b === 'chair' ? 50 : 40, 1, 78), y = B.yAt(SURF[b]) + 1;
      const xs = n === 1 ? [50] : n === 2 ? [34, 66] : [24, 50, 76], h = n === 1 ? 32 * sc : n === 2 ? 25 : 20, mw = n === 1 ? 40 * sc : n === 2 ? 28 : 22;
      s = B.html + xs.map(x => { const A = item(a, x, y, h, 3, mw); return `<span class="sc-shadow" style="left:${(x - A.W * 0.4).toFixed(1)}%;top:${(y - 2.2).toFixed(1)}%;width:${(A.W * 0.8).toFixed(1)}%;height:4.4%"></span>` + A.html; }).join('');
    } else if (p === 'in') {   // behind the front of the object, only the top half peeks out
      const B = item(b, 50, GROUND, INH[b] || 46, 2, 80), Ah = (b === 'box' ? 36 : 40) * Math.min(sc, 1.15), mw = Math.min(40 * Math.min(sc, 1.15), B.W * 0.88);
      const A = item(a, 50, B.yAt(INS[b]) + 0.4 * item(a, 50, 0, Ah, 1, mw).H, Ah, 1, mw); s = A.html + B.html;   // 60% of the animal as drawn (wide animals are drawn shorter) shows above the rim
    } else if (p === 'under') { const B = item(b, 50, GROUND, 66, 1, 84), xs = n === 1 ? [50] : n === 2 ? [36, 64] : [28, 50, 72], h = n === 1 ? 22 * sc : n === 2 ? 18 : 15, mw = n === 1 ? 30 * sc : n === 2 ? 24 : 20; s = B.html + xs.map(x => item(a, x, GROUND + 1, h, 3, mw).html).join(''); }
    else { const B = item(b, flip ? 68 : 32, GROUND, 44, 1, 50), A = item(a, flip ? 24 : 76, GROUND, 34 * sc, 2, Math.min(38 * sc, 44)); s = B.html + A.html; }
    return `<span class="scene${o.tm ? ' has-tm' : ''}">${o.tm ? SKY[o.tm] : ''}<span class="sc-ground"></span>${s}</span>`;
  }
  /* ---------- sentences: one spec { a, p, b, n, adj, tm, f } per picture ----------
     p is on / in / under / next, or 'has' ("The pig has a wig.") or 'is' ("The pig is big."); f 'it' gives "It is on the bed." */
  const THE = { k: 'ss_the', t: 'The' }, IS = { k: 'sw_w_is', t: 'is' }, HAS = { k: 'sw_w_has', t: 'has' }, A = { k: 'sw_w_a', t: 'a' }, IT = { k: 'sw_w_it', t: 'It' };
  const TM = { night: { k: 'ss_tm_night', t: 'At night' }, morning: { k: 'ss_tm_morning', t: 'In the morning' }, rain: { k: 'ss_tm_rain', t: 'On a rainy day' } };
  const ADJ = { big: { k: 'sw_w_big', t: 'big' }, little: { k: 'sw_w_little', t: 'little' } };
  const PLT = { cat: 'cats', dog: 'dogs', pig: 'pigs', hen: 'hens', mouse: 'mice', frog: 'frogs', duck: 'ducks', bear: 'bears', fox: 'foxes', cow: 'cows', goat: 'goats' };
  const ARE = { on: { k: 'ss_are_on', t: 'are on the', w: 'on' }, under: { k: 'ss_are_under', t: 'are under the', w: 'under' } };
  const QP = { on: { k: 'ss_qon', t: 'on the', w: 'on' }, in: { k: 'ss_qin', t: 'in the', w: 'in' }, under: { k: 'ss_qunder', t: 'under the', w: 'under' }, next: { k: 'ss_qnext', t: 'next to the', w: 'next to' } };
  const NUM = { 2: { k: 'num_2', t: 'two' }, 3: { k: 'num_3', t: 'three' } };
  const PLURAL_PREPS = ['on', 'under'];
  const mk = (a, p, b, o) => Object.assign({ a, p, b, n: 1, adj: '', tm: '', f: '' }, o || {});
  const sid = s => [s.a, s.p, s.b, s.n, s.adj, s.tm, s.f || ''].join('|');
  const fromId = id => { const [a, p, b, n, adj, tm, f] = id.split('|'); return { a, p, b, n: +n, adj, tm, f: f || '' }; };
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  /* the sentence for a spec, as words and as clips. mode 's' statement (end . or !), 'q' question */
  function say(s, mode, end) {
    mode = mode || 's';
    if (s.p === 'has') return { text: `The ${s.a} has a ${s.b}.`, parts: [THE, name(s.a), HAS, A, name(s.b)] };
    if (s.p === 'is') return { text: `The ${s.a} is ${s.adj}.`, parts: [THE, name(s.a), IS, ADJ[s.adj]] };
    if (s.f === 'it') return { text: `It is ${PREP[s.p].w} the ${s.b}.`, parts: [IT, PREP[s.p], name(s.b)] };
    if (mode === 'q') return { text: `Is the ${s.adj ? s.adj + ' ' : ''}${s.a} ${QP[s.p].w} the ${s.b}?`, parts: [{ k: 'ss_is', t: 'Is the' }].concat(s.adj ? [ADJ[s.adj]] : [], [name(s.a), QP[s.p], name(s.b)]) };
    const e = end || '.', lead = s.tm ? [TM[s.tm]] : [], leadT = s.tm ? TM[s.tm].t + ' ' : '';
    if (s.n > 1) return { text: cap(leadT + `${NUM[s.n].t} ${PLT[s.a]} ${ARE[s.p].t} ${s.b}${e}`), parts: lead.concat([NUM[s.n], { k: 'ss_pl_' + s.a, t: PLT[s.a] }, ARE[s.p], name(s.b)]) };
    return { text: cap(leadT + (s.tm ? 'the' : 'The') + ` ${s.adj ? s.adj + ' ' : ''}${s.a} is ${PREP[s.p].w} the ${s.b}${e}`), parts: lead.concat([THE], s.adj ? [ADJ[s.adj]] : [], [name(s.a), PREP[s.p], name(s.b)]) };
  }
  /* the first part of a sentence (Pip starts it as a clue, she finishes it) */
  const firstHalf = parts => parts.slice(0, Math.max(2, parts.length - 2));
  /* every wrong picture differs from the right one in exactly one thing */
  function variants(s, preps) {
    const v = [];
    ANIMALS.filter(x => x !== s.a).forEach(x => v.push(['a', Object.assign({}, s, { a: x })]));
    (s.n > 1 ? PLURAL_PREPS : preps).filter(q => q !== s.p && OBJ[q].includes(s.b)).forEach(q => v.push(['p', Object.assign({}, s, { p: q })]));
    OBJ[s.p].filter(x => x !== s.b).forEach(x => v.push(['b', Object.assign({}, s, { b: x })]));
    if (s.adj) v.push(['adj', Object.assign({}, s, { adj: s.adj === 'big' ? 'little' : 'big' })]);
    if (s.n > 1) [1, 2, 3].filter(n => n !== s.n).forEach(n => v.push(['n', Object.assign({}, s, { n })]));
    if (s.tm) ['night', 'morning', 'rain', ''].filter(t => t !== s.tm).forEach(t => v.push(['tm', Object.assign({}, s, { tm: t })]));
    return v;
  }
  /* a shuffled list of variants with the same-first-letter animals and things first (last when easing off) */
  function ordered(c, s, list) {
    const like = x => (x[0] === 'a' && alike(x[1].a, s.a)) || (x[0] === 'b' && alike(x[1].b, s.b));
    const all = c.shuffle(list), y = all.filter(like), n = all.filter(x => !like(x));
    return c.easy ? n.concat(y) : y.concat(n);
  }
  /* count wrong pictures: `must` (already chosen) first, then one of the focus kind, then one of each other kind, then any. kinds limits what may change. */
  function pickWrong(c, s, preps, focus, count, kinds, must) {
    const all = ordered(c, s, variants(s, preps).filter(x => !kinds || kinds.includes(x[0]))), out = (must || []).slice(), used = new Set();
    const has = x => out.some(o => sid(o) === sid(x));
    const f = out.length ? null : all.find(x => x[0] === focus); if (f) out.push(f[1]);
    if (f || out.length) used.add(focus);
    for (const x of all) { if (out.length >= count) break; if (!used.has(x[0]) && !has(x[1])) { out.push(x[1]); used.add(x[0]); } }
    for (const x of all) { if (out.length >= count) break; if (!has(x[1])) out.push(x[1]); }
    return out.slice(0, count);
  }
  const sceneOf = (s, c) => scene(s.a, s.p, s.b, c.rnd(2) === 1, s);
  /* levels where she reads the sentence herself; at Beginner Pip reads it */
  const SILENT = { K: true, 1: true, 2: true, 3: true };
  const RIGHT = [['ss_r1', "That's so silly!"], ['ss_r2', 'You got it!'], ['ss_r3', 'Wow, great reading!'], ['ss_r4', "Hooray! That's right!"], ['ss_r5', 'Super silly, super smart!'], ['ss_r6', 'Yes! You read that perfectly!'], ['ss_r7', "Ha ha! That's the one!"], ['ss_r8', 'Amazing!']].map(([k, t]) => ({ k, t }));
  const TRY = [['ss_t1', "Oops! Let's look again."], ['ss_t2', 'Almost! Try another one.'], ['ss_t3', 'Hmm, not quite. Look again.'], ['ss_t4', 'Good try! Read it once more.']].map(([k, t]) => ({ k, t }));
  /* lines that say she READ it are only true when she did: not at Beginner, and not after Pip has read the sentence to her as a hint */
  const READING = { ss_r3: 1, ss_r6: 1, ss_t4: 1 };
  const RIGHT_ANY = RIGHT.filter(x => !READING[x.k]), RIGHT_READ = RIGHT.filter(x => READING[x.k]), TRY_ANY = TRY.filter(x => !READING[x.k]);
  const last = { r: -1, t: -1 };
  function varied(arr, w) { let i; do { i = Math.floor(Math.random() * arr.length); } while (arr.length > 1 && i === last[w]); last[w] = i; return arr[i]; }
  const hintsUsed = () => { const st = LG.kit && LG.kit.state; return st ? st.maxHint || 0 : 0; };
  const praise = silent => varied(silent && !hintsUsed() ? RIGHT : RIGHT_ANY, 'r');
  const tryLine = silent => varied(silent ? TRY : TRY_ANY, 't');
  const silentHow = lv => (SILENT[lv] ? [] : [{ k: 'ss_how', t: 'Listen to the silly sentence. Tap the picture that matches.' }]);
  const READ = { k: 'ss_read', t: 'Read the sentence. Tap the picture that matches.' };
  const LETME = { k: 'ss_letme', t: 'Let me read it with you.' };
  const ALOUD = { k: 'new_ss_aloud', t: 'Read the sentence out loud.' };
  const bareKey = r => r.replace(/^(R\|)?([CJOZ]\|)?/, '');
  const dup = (c, a) => c.recent.some(r => bareKey(r).startsWith(a + '|'));
  const fresh = (c, list) => { const f = list.filter(x => !dup(c, x)); return c.pick(f.length ? f : list); };
  /* a word to build the sentence on: four times in five one that has a same-first-letter partner among the pictures (not when easing off) */
  const twinned = (c, list, pool) => { const t = list.filter(x => pool.some(y => y !== x && alike(x, y))); return !c.easy && t.length && c.rnd(5) ? t : list; };

  /* Step 2 of the hint ladder is a clue, never the answer: Pip re-reads one small part of the sentence (and the kit takes one wrong
     picture away). The part is one that rules out some of the wrong pictures but, when there is a choice, not all of them. */
  const PW = { on: { k: 'sw_w_on', t: 'on' }, in: { k: 'sw_w_in', t: 'in' }, under: { k: 'sw_w_under', t: 'under' }, next: { k: 'ss_qnext', t: 'next to the' } };
  function clueFor(c, s, wrongs) {
    const dims = ['a', 'p', 'b', 'adj', 'n', 'tm'].map(d => [d, wrongs.filter(x => x[d] !== s[d]).length]).filter(x => x[1] > 0);
    const some = dims.filter(x => x[1] < wrongs.length), d = c.pick(some.length ? some : dims)[0];
    if (d === 'a') return { parts: s.n > 1 ? [{ k: 'ss_pl_' + s.a, t: PLT[s.a] }] : [THE, name(s.a)], caption: 'Listen to the first part.' };
    if (d === 'p') return { parts: [PW[s.p]], caption: 'Listen: where?' };
    if (d === 'b') return { parts: [s.p === 'has' ? A : { k: 'sw_w_the', t: 'the' }, name(s.b)], caption: 'Listen to the last part.' };
    if (d === 'adj') return { parts: [ADJ[s.adj]], caption: 'Listen: big or little?' };
    if (d === 'n') return { parts: [NUM[s.n]], caption: 'Listen: how many?' };
    return { parts: [TM[s.tm]], caption: 'Listen: when is it?' };
  }

  /* the common picture-choosing item: the sentence s, its right picture and the wrong pictures */
  function build(level, c, s, wrongs, o) {
    const silent = !!SILENT[level], mode = o.q ? 'q' : 's', end = o.ex ? '!' : '.', S = say(s, mode, end), T = say(s, 's', end), cnt = wrongs.length + 1;
    const cards = c.shuffle([s].concat(wrongs)).map(x => ({ id: sid(x), label: say(x, 's', '.').text, ok: sid(x) === sid(s), html: sceneOf(x, c) }));
    const prompt = silent ? [mode === 'q' ? { k: 'ss_readq', t: 'Read the question. Tap the picture that says yes.' } : READ] : S.parts;
    const clue = clueFor(c, s, wrongs);
    return {
      key: sid(s), answer: sid(s), cards, cls: 'ss ' + (cnt === 4 ? 'n4' : 'n3'), skill: o.skill, spec: s, silent,
      read: { text: S.text, parts: S.parts, half: firstHalf(S.parts) },
      caption: S.text, prompt, promptShort: prompt, hint1: silent ? [LETME].concat(S.parts) : undefined,
      target: `<span class="ss-say"><b>${S.text}</b></span>`,
      right: () => ({ caption: `Yes! ${T.text}`, parts: [praise(silent)].concat(silent ? T.parts : []) }),
      wrong: card => { const x = fromId(card.id), W = say(x, 's', '.'); return { caption: `${W.text} Look again.`, parts: W.parts.concat([tryLine(silent)]) }; },
      hint2: clue.parts, hint2Caption: clue.caption, hint2Drop: true,
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }
  /* "The pig is on the bed." and its longer forms (Beginner, 1st and 2nd grade) */
  function picItem(level, c, o) {
    const preps = o.preps, a = fresh(c, ANIMALS), n = o.n || 1;
    const p = c.pick(n > 1 ? PLURAL_PREPS : preps), b = c.pick(OBJ[p]);
    const s = mk(a, p, b, { n, adj: o.adj ? c.pick(['big', 'little']) : '', tm: o.tm ? c.pick(['night', 'morning', 'rain']) : '' });
    const must = n > 1 ? [Object.assign({}, s, { n: n === 2 ? 3 : 2 })] : [];   // "two" always sits beside "three"
    return build(level, c, s, pickWrong(c, s, preps, o.focus, 2, o.kinds, must), o);
  }

  /* ---------- Kindergarten: short sentences she reads herself (4 or 5 words) ----------
     Four pictures make a two-by-two set (two animals x two things, two things x big / little, on / in x two things), so each animal, thing
     and size is seen twice and she has to read two words to pick. When easing off there are three pictures. */
  const alt = (s, ch) => Object.assign({}, s, ch);
  const kSet = (c, list) => (c.easy ? list.slice(0, 2) : list);
  /* "The pig is big." Any c-v-c thing, big or little; the other thing shares its first letter (pig / pan) */
  function kBig(level, c) {
    const pool = K_NOUN.concat(LOOK_AN, LOOK_TH), a = fresh(c, twinned(c, K_NOUN, pool)), s = mk(a, 'is', '', { adj: c.pick(['big', 'little']) });
    const x = byLetter(c, pool.filter(y => y !== a), a)[0], adj = s.adj === 'big' ? 'little' : 'big';
    return build(level, c, s, kSet(c, [alt(s, { adj }), alt(s, { a: x }), alt(s, { a: x, adj })]), { skill: 'k_big' });
  }
  /* "The pig has a wig." The wrong pictures change who (cat / cow), what (cup / cap), or both */
  function kHas(level, c) {
    const things = K_HAS.concat(LOOK_TH), a = fresh(c, K_AN), b = c.pick(twinned(c, K_HAS, things)), s = mk(a, 'has', b);
    const a2 = byLetter(c, K_AN.concat(LOOK_AN).filter(x => x !== a), a)[0], b2 = byLetter(c, things.filter(x => x !== b), b)[0];
    return build(level, c, s, kSet(c, [alt(s, { b: b2 }), alt(s, { a: a2 }), alt(s, { a: a2, b: b2 })]), { skill: 'k_has' });
  }
  /* "It is on the bed." The same animal in every picture. A thing it can be on or in (box, cup, can) gives on / in x two things;
     any other thing (and the box half the time, so it meets bed and bus) gives four things (bed / box / bus / van) */
  function kWhere(level, c) {
    const a = fresh(c, K_AN), p = c.pick(['on', 'in']), b = c.pick(twinned(c, K_OBJ[p], K_OBJ[p])), q = p === 'on' ? 'in' : 'on', s = mk(a, p, b, { f: 'it' });
    const both = K_OBJ.on.filter(x => K_OBJ.in.includes(x)), others = byLetter(c, K_OBJ[p].filter(x => x !== b), b);
    if (both.includes(b) && (both.some(x => x !== b && alike(x, b)) || c.rnd(2))) { const b2 = byLetter(c, both.filter(x => x !== b), b)[0]; return build(level, c, s, kSet(c, [alt(s, { p: q }), alt(s, { b: b2 }), alt(s, { p: q, b: b2 })]), { skill: 'k_where' }); }
    return build(level, c, s, kSet(c, others.slice(0, 3).map(x => alt(s, { b: x }))), { skill: 'k_where' });
  }

  /* who / where questions about a sentence (SS-006). There is no picture of the sentence: the sentence is the only place to find the answer.
     One wrong choice is the other thing named in the sentence; the other shares a first letter with the answer. */
  const NOUNS = ANIMALS.concat(Object.keys(OBJ).reduce((m, k) => m.concat(OBJ[k]), []).filter((x, i, arr) => arr.indexOf(x) === i));
  function compItem(level, c, preps) {
    const a = fresh(c, ANIMALS), p = c.pick(preps), b = c.pick(OBJ[p]);
    const s = mk(a, p, b, { adj: c.rnd(2) ? c.pick(['big', 'little']) : '' }), S = say(s), who = c.rnd(2) === 0;
    const q = who ? [{ k: 'ss_who', t: 'Who' }, PREP[p], name(b)] : [{ k: 'ss_where', t: 'Where is the' }, name(a)];
    const qText = who ? `Who is ${PREP[p].w} the ${b}?` : `Where is the ${a}?`;
    const ans = who ? a : b, other = who ? b : a, same = who ? ANIMALS : NOUNS.filter(x => !ANIMALS.includes(x));
    const wrong = c.easy ? byLetter(c, same.filter(x => x !== ans), ans).slice(0, 2) : [other, byLetter(c, NOUNS.filter(x => x !== a && x !== b), ans)[0]];
    const cards = c.shuffle([ans].concat(wrong)).map(x => ({ id: x, label: x, ok: x === ans, html: LG.art.pic(x) }));
    return {
      key: 'C|' + sid(s) + (who ? '|who' : '|where'), answer: ans, cards, cls: 'ss n3', skill: 'comp', spec: s, silent: true,
      read: { text: S.text, parts: S.parts, half: firstHalf(S.parts) },
      caption: S.text + ' ' + qText, prompt: [{ k: 'ss_readans', t: 'Read the sentence. Then answer the question.' }].concat(q), promptShort: q,
      hint1: [LETME].concat(S.parts, q),
      target: `<span class="ss-say"><b>${S.text}</b><i>${qText}</i></span>`,
      right: () => ({ caption: `Yes! ${S.text}`, parts: [praise(true)].concat(S.parts) }),
      wrong: card => ({ caption: `That is not it. ${qText}`, parts: [tryLine(true)].concat(q) }),
      hint2: q, hint2Caption: qText, hint2Drop: true,
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  const duo = (x, y, c, arrow) => `<span class="duo">${sceneOf(x, c)}${arrow ? '<svg viewBox="0 0 40 24" class="duo-arrow ns"><path d="M4 12h26M22 4l10 8-10 8" fill="none" stroke="#3a2f5b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}${sceneOf(y, c)}</span>`;
  const bare = s => say(s).text.replace(/[.!]$/, '');
  const words = t => t.trim().split(/\s+/).length;
  /* two clauses joined with and / but; the picture shows both (SS-013). Exactly one picture is true: each wrong picture changes one thing
     in one half. (The same two halves the other way round would be just as true of "A, and B", so that picture is never offered.) */
  function joinItem(c, preps) {
    const a1 = fresh(c, ANIMALS), a2 = c.pick(ANIMALS.filter(x => x !== a1)), p1 = c.pick(preps), p2 = c.pick(preps);
    const s1 = mk(a1, p1, c.pick(OBJ[p1]), { adj: c.rnd(2) ? c.pick(['big', 'little']) : '' }), s2 = mk(a2, p2, c.pick(OBJ[p2]), { adj: c.rnd(2) ? c.pick(['big', 'little']) : '' });
    const conj = c.pick(['and', 'but']), CJ = conj === 'and' ? { k: 'sw_w_and', t: 'and' } : { k: 'ss_but', t: 'but' };
    const join = () => `${bare(s1)}, ${conj} ${bare(s2).replace(/^The/, 'the')}.`;
    if (words(join()) > 16) s2.adj = '';   // SS-013: at most 16 words
    const text = join(), parts = say(s1).parts.concat([CJ], say(s2).parts);
    /* one wrong picture changes the first half, the other changes the second half */
    const change = (base, keep) => {
      const v = variants(base, preps).filter(x => x[1].a !== keep.a), kind = c.pick(v.map(x => x[0]).filter((k, i, arr) => arr.indexOf(k) === i));
      return ordered(c, base, v.filter(x => x[0] === kind))[0][1];
    };
    const pairs = [[s1, s2], [change(s1, s2), s2], [s1, change(s2, s1)]];
    const idOf = x => 'J|' + sid(x[0]) + '#' + sid(x[1]), ans = idOf(pairs[0]);
    const cards = c.shuffle(pairs).map(x => ({ id: idOf(x), label: bare(x[0]) + ' ' + bare(x[1]), ok: idOf(x) === ans, html: duo(x[0], x[1], c) }));
    return {
      key: ans, answer: ans, cards, cls: 'ss ss2 n3', skill: 'joined', joined: true, pair: [s1, s2], silent: true,
      read: { text, parts, half: say(s1).parts },
      caption: text, prompt: [READ], promptShort: [READ], hint1: [LETME].concat(parts),
      target: `<span class="ss-say"><b>${text}</b></span>`,
      right: () => ({ caption: `Yes! ${text}`, parts: [praise(true)].concat(parts) }),
      wrong: card => ({ caption: 'Not quite. Read both parts again. The picture must show both.', parts: [tryLine(true)] }),
      hint2: say(s1).parts, hint2Caption: 'Listen to the first part.', hint2Drop: true,
      hint3: parts, hint3Caption: `${text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  /* First ... Then ...: two pictures in order (SS-013 sequencing) */
  function orderItem(c) {
    const a = fresh(c, ANIMALS);
    const combos = []; Object.keys(PREP).forEach(p1 => Object.keys(PREP).forEach(p2 => { if (p1 !== p2) OBJ[p1].filter(x => OBJ[p2].includes(x)).forEach(b => combos.push([p1, p2, b])); }));
    const [p1, p2, b] = c.pick(combos), s1 = mk(a, p1, b), s2 = mk(a, p2, b);
    const third = Object.keys(PREP).filter(q => q !== p1 && q !== p2 && OBJ[q].includes(b));
    const opts = [[s1, s2], [s2, s1]];
    opts.push(third.length ? [s1, mk(a, c.pick(third), b)] : [s1, s1]);
    const f = x => say(x).text.replace(/^The/, 'the').replace(/\.$/, '');
    const text = `First ${f(s1)}. Then ${f(s2)}.`;
    const FIRST = { k: 'ss_first', t: 'First' }, parts = [FIRST].concat(say(s1).parts, [{ k: 'ss_then', t: 'Then' }], say(s2).parts);
    const idOf = x => 'O|' + sid(x[0]) + '#' + sid(x[1]);
    const cards = c.shuffle(opts).map(x => ({ id: idOf(x), label: f(x[0]) + ' then ' + f(x[1]), ok: idOf(x) === idOf(opts[0]), html: duo(x[0], x[1], c, true) }));
    const STORY = { k: 'ss_readstory', t: 'Read the story. Tap the pictures that show it in order.' };
    return {
      key: idOf(opts[0]), answer: idOf(opts[0]), cards, cls: 'ss ss2 n3', skill: 'order', pair: [s1, s2], silent: true,
      read: { text, parts, half: [FIRST].concat(say(s1).parts) },
      caption: text, prompt: [STORY], promptShort: [STORY],
      hint1: [LETME].concat(parts),
      target: `<span class="ss-say"><b>${text}</b></span>`,
      right: () => ({ caption: `Yes! ${text}`, parts: [praise(true)].concat(parts) }),
      wrong: card => ({ caption: 'Which happened first? Which happened then?', parts: [tryLine(true)] }),
      hint2: [FIRST].concat(say(s1).parts), hint2Caption: 'What happened first?', hint2Drop: true,
      hint3: parts, hint3Caption: `${text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  /* choose the word that makes sense for the picture (SS-013). The first hints repeat the question and take a word away;
     Pip reads the whole sentence (with the missing word) only as the model. */
  function clozeItem(c, preps) {
    const a = fresh(c, ANIMALS), p = c.pick(preps), b = c.pick(OBJ[p]);
    const s = mk(a, p, b, { adj: c.rnd(2) ? c.pick(['big', 'little']) : '' }), S = say(s);
    const others = preps.filter(q => q !== p);
    const cards = c.shuffle([p].concat(c.shuffle(others).slice(0, 2))).map(q => ({ id: q, label: PREP[q].w, ok: q === p, html: `<span class="word">${PREP[q].w}</span>` }));
    const blank = S.text.replace(` is ${PREP[p].w} the`, ' is _____ the');
    const WHICH = { k: 'ss_which', t: 'Look at the picture. Tap the word that makes sense.' };
    return {
      key: 'Z|' + sid(s), answer: p, cards, cls: 'ss ssz n3', skill: 'cloze', scene: sceneOf(s, c), spec: s, silent: true,
      read: { text: S.text, parts: S.parts, half: firstHalf(S.parts) },
      caption: blank, prompt: [WHICH], promptShort: [WHICH],
      target: `<span class="ss-say"><b>${blank}</b></span>`,
      right: () => ({ caption: `Yes! ${S.text}`, parts: [praise(true)].concat(S.parts) }),
      wrong: card => { const T = say(Object.assign({}, s, { p: card.id })); return { caption: `${T.text} Look at the picture again.`, parts: T.parts.concat([tryLine(true)]) }; },
      hint2Drop: true,
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
    };
  }

  /* SS-004: with a grown-up alongside, she reads the sentence aloud and the grown-up says whether it was right.
     Clue: Pip reads the first part. Model: Pip reads all of it and she says it with him. */
  function readItem(base) {
    const R = base.read;
    const fb = {
      right: { caption: `Yes! ${R.text}`, get parts() { return [hintsUsed() >= 2 ? varied(RIGHT_ANY, 'r') : varied(RIGHT_READ, 'r')]; } },
      again: { caption: "Good try! Let's read it again.", parts: [] },
    };
    const it = LG.kit.sayItem({
      key: 'R|' + base.key, skill: base.skill, target: '', cls: 'ss',
      caption: 'Read the sentence out loud.', prompt: [ALOUD],
      stim: `<div class="say-stim ss-read${R.text.length > 40 ? ' ss-long' : ''}">${R.text}</div>`,
      ask: 'Grown-up: was every word read correctly?',
      clue: { caption: 'Pip starts it. Now read all of it.', parts: [LETME].concat(R.half) },
      model: { caption: R.text, parts: R.parts },
      right: fb.right, again: fb.again,
    });
    it.read = R; it.fb = fb; it.extraKeys = ['ss_r3', 'ss_r6', 'sw_echo'];
    return it;
  }
  /* about one question in three, never two in a row, never the first question of a round, never at Beginner */
  function wantsRead(level, c) {
    if (!c.adult || !SILENT[level] || !c.idx) return false;
    const prev = c.round && c.round.item, lastKey = c.recent.length ? c.recent[c.recent.length - 1] : '';
    if ((prev && prev.say) || /^R\|/.test(lastKey)) return false;
    return c.rnd(2) === 0;
  }

  const P4 = ['on', 'in', 'under', 'next'];
  const GEN = {
    b_who: (lv, c) => picItem(lv, c, { preps: ['on', 'in'], focus: 'a', kinds: ['a'], skill: 'b_who' }),
    b_where: (lv, c) => picItem(lv, c, { preps: ['on', 'in'], focus: 'p', kinds: ['p', 'b'], skill: 'b_where' }),
    k_big: kBig, k_has: kHas, k_where: kWhere,
    size: (lv, c) => picItem(lv, c, { preps: P4, adj: true, focus: 'adj', skill: 'size' }),
    question: (lv, c) => picItem(lv, c, { preps: P4, q: true, adj: c.rnd(2) === 0, skill: 'question' }),
    comp: (lv, c) => compItem(lv, c, P4),
    time: (lv, c) => picItem(lv, c, { preps: P4, tm: true, adj: c.rnd(2) === 0, focus: 'tm', skill: 'time' }),
    plural: (lv, c) => picItem(lv, c, { preps: P4, n: c.pick([2, 3]), focus: 'n', skill: 'plural' }),
    excl: (lv, c) => { const q = c.rnd(2) === 0; return picItem(lv, c, { preps: P4, q, ex: !q, adj: true, tm: !q && c.rnd(2) === 0, skill: 'excl' }); },
    joined: (lv, c) => joinItem(c, P4),
    order: (lv, c) => orderItem(c),
    cloze: (lv, c) => clozeItem(c, P4),
  };
  const SKILLS = {
    B: [{ id: 'b_who', label: 'Listening: who is it?' }, { id: 'b_where', label: 'Listening: where is it? (on, in)' }],
    K: [{ id: 'k_big', label: 'Reading a short sentence: big and little' }, { id: 'k_has', label: 'Reading a short sentence: who has what' }, { id: 'k_where', label: 'Reading a short sentence: on and in' }],
    1: [{ id: 'size', label: 'Sentences with big and little' }, { id: 'question', label: 'Question sentences' }, { id: 'comp', label: 'Who and where questions' }],
    2: [{ id: 'time', label: 'Time and weather words' }, { id: 'plural', label: 'Two or three (plurals)' }, { id: 'excl', label: 'Exclamations and questions' }],
    3: [{ id: 'joined', label: 'Two sentences joined (and, but)' }, { id: 'order', label: 'First and then' }, { id: 'cloze', label: 'The word that makes sense' }],
  };
  const wrapScene = it => `<div class="ss-wrap"><div class="ss-bigscene">${it.scene}</div><div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div></div>`;
  LG.kit.register({
    id: 'ss', total: lv => (lv === 'B' || lv === 'K' ? 5 : 6), __scene: scene,
    __words: { K_AN, K_HAS, K_OBJ, K_NOUN, K_SIGHT, LOOK_AN, LOOK_TH },
    skills: SKILLS,
    how: silentHow,
    check(it) {
      if (it.say) return '';
      const n = it.cards.length; if (new Set(it.cards.map(c => c.id)).size !== n) return 'duplicate card';
      if (it.cards.filter(c => c.ok).length !== 1) return 'right answers';
      if (it.cards.find(c => c.ok).id !== it.answer) return 'answer mismatch';
      if (!it.spec || it.skill === 'comp' || it.skill === 'cloze') return '';
      const s = it.spec, diff = x => (x.a !== s.a) + (x.p !== s.p) + (x.b !== s.b) + (x.n !== s.n) + (x.adj !== s.adj) + (x.tm !== s.tm);
      /* each wrong picture differs in one thing; the fourth picture of a Kindergarten two-by-two set differs in both */
      const ds = it.cards.filter(c => !c.ok).map(c => diff(fromId(c.id))).sort();
      if (ds[0] !== 1 || ds[1] !== 1 || (ds.length > 2 && ds[2] > (s.p === 'is' || s.p === 'has' || s.f === 'it' ? 2 : 1))) return `wrong pictures differ from ${it.key} in ${ds.join(',')} ways`;
      return '';
    },
    make(level, c) {
      const list = SKILLS[level] || SKILLS.B, sk = list.some(s => s.id === c.skill) ? c.skill : list[0].id;
      let it = GEN[sk](level, c);
      for (let t = 0; t < 8 && c.recent.some(r => bareKey(r) === bareKey(it.key)); t++) it = GEN[sk](level, c);
      return wantsRead(level, c) ? readItem(it) : it;
    },
    board(it) { return it.scene ? wrapScene(it) : `<div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div>`; },
  });
})(window.LG = window.LG || {});

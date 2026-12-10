/* Silly Sentences: a silly sentence and some pictures; tap the picture that matches.
   Beginner: Ollie reads "The pig is on the bed." aloud (on / in, 3 pictures); the job is listening and matching.
   Kindergarten: she reads a short sentence herself (4 or 5 words, every word a c-v-c word or a first sight word, 4 pictures);
     Ollie reads it only as the first hint. 1st to 3rd: longer sentences, questions, who/where, time words, plurals, joined sentences.
   With a grown-up alongside (Kindergarten and up) about one question in three asks her to read the sentence aloud (SS-004).
   About once a round she builds her own sentence from card piles (Who, Did What, Where), sees and hears it, and answers one question about it.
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
  /* IN: an open object is drawn as two layers with the animal between them, so the animal sits INSIDE it and not behind it.
     hole = the opening, painted dark on top of the whole object (back layer); front = only what is nearer than the opening (front layer);
     cx / w = the middle and the width of the opening, rim = how high its near edge is (the box edge is a V from 40 down to 54) (all in the 100x100 drawing) */
  const OPEN = {
    box: { cx: 50, w: 72, rim: 47, hole: '<path d="M14 40l36-14 36 14-36 14z" fill="#8a5a30"/>',
      front: '<path d="M14 40l36 14 36-14v40L50 94 14 80z" fill="#d9a066"/><path d="M50 54v40" fill="none"/>',
      shut: '<path d="M14 40l36-14 36 14v40L50 94 14 80z" fill="#d9a066"/><path d="M14 40l36-14 36 14-36 14z" fill="#e8b97f"/><path d="M50 54v40" fill="none"/><path d="M32 33l36 14" fill="none" stroke-width="2"/>' },   // shut = the box with its lid closed, for standing ON it
    cup: { cx: 46, w: 52, rim: 35, hole: '<ellipse cx="46" cy="30" rx="26" ry="5" fill="#a9561a"/>',
      front: `<path d="M70 40c14 0 14 26 0 26" fill="none" stroke-width="7"/><path d="M70 40c14 0 14 26 0 26" fill="none" stroke-width="3" stroke="#ff9f43"/><path d="M20 30a26 5 0 0 0 52 0l-6 54H26z" fill="#ff9f43"/>` },
    can: { cx: 50, w: 52, rim: 30, hole: '<ellipse cx="50" cy="22" rx="26" ry="8" fill="#7d859e"/>',
      front: '<ellipse cx="50" cy="82" rx="26" ry="8" fill="#b8bfd6"/><path d="M24 22a26 8 0 0 0 52 0v60H24z" fill="#d8dcea"/><path d="M24 36h52v32H24z" fill="#ff5a5f"/><circle class="ns" cx="50" cy="52" r="8" fill="#ffd93d"/>' },
    net: { cx: 50, w: 56, rim: 45, hole: '<ellipse cx="50" cy="36" rx="28" ry="9" fill="#a9c4da" stroke-width="5.5"/>',
      front: '<path d="M22 36a28 9 0 0 0 56 0c2 26-10 46-28 50-18-4-30-24-28-50z" fill="#eaf6ff"/><path d="M26 50h48M28 62h44M34 74h32M37.4 45l6.6 39M50 46v40M62.6 45l-6.6 39" stroke-width="2" opacity=".45" fill="none"/><path d="M22 36a28 9 0 0 0 56 0" fill="none" stroke-width="5.5"/>' },
  };
  const shutOf = b => (OPEN[b] && OPEN[b].shut ? 'shut' : undefined);   // what an animal stands ON is closed, so ON never looks like IN
  function item(pic, cx, bottom, h, z, maxW, part) {
    const [x, y, w, hh] = BB[pic], ar = (w + 4) / (hh + 4);
    let H = h, W = H * ar; if (W > maxW) { H = maxW / ar; W = maxW; }
    const whole = LG.art.pic(pic), layer = part === 'front' || part === 'shut' ? whole.slice(0, whole.indexOf('>') + 1) + OPEN[pic][part] + '</svg>' : part === 'back' ? whole.replace('</svg>', OPEN[pic].hole + '</svg>') : whole;
    const svg = layer.replace(/<path class="ns"[^>]*\/>/g, '').replace(/<path d="M\d+ \d+q\d+-6 \d+ 0t[^"]*"[^>]*stroke="#4d96ff"[^>]*\/>/g, '').replace('viewBox="0 0 100 100"', `viewBox="${x - 2} ${y - 2} ${w + 4} ${hh + 4}"`);
    const yAt = d => (bottom - H) + (d - (y - 2)) / (hh + 4) * H;
    const xAt = d => (cx - W / 2) + (d - (x - 2)) / (w + 4) * W, wOf = d => d / (w + 4) * W;
    return { yAt, xAt, wOf, html: `<span class="sc-i${part ? ' sc-' + part : ''}" style="left:${(cx - W / 2).toFixed(1)}%;top:${(bottom - H).toFixed(1)}%;width:${W.toFixed(1)}%;height:${H.toFixed(1)}%;z-index:${z}">${svg}</span>`, top: bottom - H, W, H };
  }
  /* where everything goes when a is IN b: the back layer, the front layer, and the animal's middle, feet, height and widest width.
     The animal is no wider than the opening, and HIDE of it is below the near edge, so most of it shows above the rim. */
  const HIDE = 0.12;
  function inside(a, b, sc) {
    const O = OPEN[b], k = Math.min(sc, 1.15), bh = INH[b] || 54, h = 38 * k;
    if (!O) { const B = item(b, 50, GROUND, bh, 2, 80), mw = Math.min(40 * k, B.W * 0.88); return { back: '', front: B.html, cx: 50, base: B.yAt(INS[b]) + 0.4 * body(a, 50, 0, h, 1, mw).H, h, mw }; }
    const B = item(b, 50, GROUND, bh, 1, 80, 'back'), F = item(b, 50, GROUND, bh, 3, 80, 'front'), mw = Math.min(40 * k, B.wOf(O.w) * 0.94);
    const H = body(a, 50, 0, h, 1, mw).H;
    return { back: B.html, front: F.html, cx: B.xAt(O.cx), base: B.yAt(O.rim) + HIDE * H, h, mw, H, rim: B.yAt(O.rim), x0: B.xAt(O.cx - O.w / 2), x1: B.xAt(O.cx + O.w / 2) };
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
      const B = item(b, 50, GROUND, b === 'chair' ? 50 : 40, 1, 78, shutOf(b)), y = B.yAt(SURF[b]) + 1;
      const xs = n === 1 ? [50] : n === 2 ? [34, 66] : [24, 50, 76], h = n === 1 ? 32 * sc : n === 2 ? 25 : 20, mw = n === 1 ? 40 * sc : n === 2 ? 28 : 22;
      s = B.html + xs.map(x => { const A = item(a, x, y, h, 3, mw); return `<span class="sc-shadow" style="left:${(x - A.W * 0.4).toFixed(1)}%;top:${(y - 2.2).toFixed(1)}%;width:${(A.W * 0.8).toFixed(1)}%;height:4.4%"></span>` + A.html; }).join('');
    } else if (p === 'in') {   // inside the object: in front of its opening, behind its front
      const I = inside(a, b, sc); s = I.back + item(a, I.cx, I.base, I.h, 2, I.mw).html + I.front;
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
  /* the first part of a sentence (Ollie starts it as a clue, she finishes it) */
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
  /* levels where she reads the sentence herself; at Beginner Ollie reads it */
  const SILENT = { K: true, 1: true, 2: true, 3: true };
  const RIGHT = [['ss_r1', "That's so silly!"], ['ss_r2', 'You got it!'], ['ss_r3', 'Wow, great reading!'], ['ss_r4', "Hooray! That's right!"], ['ss_r5', 'Super silly, super smart!'], ['ss_r6', 'Yes! You read that perfectly!'], ['ss_r7', "Ha ha! That's the one!"], ['ss_r8', 'Amazing!']].map(([k, t]) => ({ k, t }));
  const TRY = [['ss_t1', "Oops! Let's look again."], ['ss_t2', 'Almost! Try another one.'], ['ss_t3', 'Hmm, not quite. Look again.'], ['ss_t4', 'Good try! Read it once more.']].map(([k, t]) => ({ k, t }));
  /* lines that say she READ it are only true when she did: not at Beginner, and not after Ollie has read the sentence to her as a hint */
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

  /* Step 2 of the hint ladder is a clue, never the answer: Ollie re-reads one small part of the sentence (and the kit takes one wrong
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
      caption: S.text, readCap: silent ? prompt[0].t : READ.t,   // reading mode (js/kit.js): the sentence is on the card above; the bubble says what to do
      prompt, promptShort: prompt, hint1: silent ? [LETME].concat(S.parts) : undefined,
      target: `<span class="ss-say"><b>${S.text}</b></span>`,
      right: () => ({ caption: `Yes! ${T.text}`, parts: [praise(silent)].concat(silent ? T.parts : []) }),
      wrong: card => { const x = fromId(card.id), W = say(x, 's', '.'); return { caption: `${W.text} Look again.`, parts: W.parts.concat([tryLine(silent)]) }; },
      hint2: clue.parts, hint2Caption: clue.caption, hint2Drop: true,
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
      desc: `${silent ? 'Read' : 'Listen to'} "${S.text}" and pick the picture${mode === 'q' ? ' that says yes' : ''}`,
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
      caption: S.text + ' ' + qText, readCap: 'Read the sentence. Then answer the question.',   // reading mode: sentence and question are on the card above
      prompt: [{ k: 'ss_readans', t: 'Read the sentence. Then answer the question.' }].concat(q), promptShort: q,
      hint1: [LETME].concat(S.parts, q),
      target: `<span class="ss-say"><b>${S.text}</b><i>${qText}</i></span>`,
      right: () => ({ caption: `Yes! ${S.text}`, parts: [praise(true)].concat(S.parts) }),
      wrong: card => ({ caption: `That is not it. ${qText}`, parts: [tryLine(true)].concat(q) }),
      hint2: q, hint2Caption: qText, hint2Drop: true,
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
      desc: `Read "${S.text}" then: ${who ? 'who is it about?' : 'which place?'}`,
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
      caption: text, readCap: READ.t, prompt: [READ], promptShort: [READ], hint1: [LETME].concat(parts),
      target: `<span class="ss-say"><b>${text}</b></span>`,
      right: () => ({ caption: `Yes! ${text}`, parts: [praise(true)].concat(parts) }),
      wrong: card => ({ caption: 'Not quite. Read both parts again. The picture must show both.', parts: [tryLine(true)] }),
      hint2: say(s1).parts, hint2Caption: 'Listen to the first part.', hint2Drop: true,
      hint3: parts, hint3Caption: `${text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
      desc: `Read "${text}" and pick the picture that shows both parts`,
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
      caption: text, readCap: STORY.t, prompt: [STORY], promptShort: [STORY],
      hint1: [LETME].concat(parts),
      target: `<span class="ss-say"><b>${text}</b></span>`,
      right: () => ({ caption: `Yes! ${text}`, parts: [praise(true)].concat(parts) }),
      wrong: card => ({ caption: 'Which happened first? Which happened then?', parts: [tryLine(true)] }),
      hint2: [FIRST].concat(say(s1).parts), hint2Caption: 'What happened first?', hint2Drop: true,
      hint3: parts, hint3Caption: `${text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
      desc: `Read "${text}" and pick the two pictures in the right order`,
    };
  }

  /* choose the word that makes sense for the picture (SS-013). The first hints repeat the question and take a word away;
     Ollie reads the whole sentence (with the missing word) only as the model. */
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
      caption: blank, readCap: WHICH.t, prompt: [WHICH], promptShort: [WHICH],
      target: `<span class="ss-say"><b>${blank}</b></span>`,
      right: () => ({ caption: `Yes! ${S.text}`, parts: [praise(true)].concat(S.parts) }),
      wrong: card => { const T = say(Object.assign({}, s, { p: card.id })); return { caption: `${T.text} Look at the picture again.`, parts: T.parts.concat([tryLine(true)]) }; },
      hint2Drop: true,
      hint3: S.parts, hint3Caption: `${S.text} Can you tap it?`,
      extraKeys: ['ss_r1', 'ss_t1'],
      desc: `Look at the picture and pick the missing word in "${blank}"`,
    };
  }

  /* SS-004: with a grown-up alongside, she reads the sentence aloud and the grown-up says whether it was right.
     Clue: Ollie reads the first part. Model: Ollie reads all of it and she says it with him. */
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
      clue: { caption: 'Ollie starts it. Now read all of it.', parts: [LETME].concat(R.half) },
      model: { caption: R.text, parts: R.parts },
      right: fb.right, again: fb.again,
    });
    it.read = R; it.fb = fb; it.extraKeys = ['ss_r3', 'ss_r6', 'sw_echo'];
    it.desc = `Read "${R.text}" out loud to a grown-up`;
    return it;
  }
  /* about one question in three, never two in a row, never the first question of a round, never at Beginner */
  function wantsRead(level, c) {
    if (!c.adult || !SILENT[level] || !c.idx) return false;
    const prev = c.round && c.round.item, lastKey = c.recent.length ? c.recent[c.recent.length - 1] : '';
    if ((prev && prev.say) || /^[RB]\|/.test(lastKey)) return false;   // not straight after another read-aloud, nor after a sentence she built (that one is read aloud too)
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
  /* ================= Card piles (SS-001..009, SS-018) =================
     About once a round she makes her own silly sentence. One kit item with three phases:
       1 choose: one card from each pile (Who, Did What, Where; from 2nd grade also Describing Word and When), or the spin button
         picks for her. Every card is a picture with a speaker. A free choice: nothing is logged and nothing is ever wrong.
       2 the sentence: shown in full with its picture, which acts the sentence out (the reward), and read aloud word by word.
         With a grown-up alongside (Kindergarten and up) she is asked to read it aloud first; the speaker button always reads it.
         The heart saves it as a favourite.
       3 one question about it, answered by choosing a picture. This is the scored part and goes through api.right / api.wrong.
     Only skills that a who / where / which-picture question can honestly test get a build item (BUILD_Q). */
  const ACTS = {
    jump: { w: 'jumping', k: 'wb_w_jumping' }, sing: { w: 'singing', k: 'wb_w_singing' },
    sleep: { w: 'sleeping', k: 'new_ss_sleeping' }, dance: { w: 'dancing', k: 'new_ss_dancing' }, spin: { w: 'spinning', k: 'new_ss_spinning' },
  };
  const actPart = id => ({ k: ACTS[id].k, t: ACTS[id].w });
  /* SS-008: what cannot be drawn is never offered (no room to jump under a chair; a spin shows nothing when half of it is hidden) */
  const NO_ACT = { in: ['spin'], under: ['jump', 'spin'] };
  const canDo = (act, p) => !(NO_ACT[p] || []).includes(act);
  const PILE = {
    B: { who: ANIMALS, obj: OBJ, preps: ['on', 'in'] }, K: { who: K_AN, obj: K_OBJ, preps: ['on', 'in'] },
    1: { who: ANIMALS, obj: OBJ, preps: P4 }, 2: { who: ANIMALS, obj: OBJ, preps: P4, more: true }, 3: { who: ANIMALS, obj: OBJ, preps: P4, more: true },
  };
  /* the question each skill can be asked about a built sentence. Skills that are not here never get a build item:
     big / little, "has", question marks, plurals, joined sentences, first / then and the missing word are not in a who-did-what-where sentence. */
  const BUILD_Q = { b_who: ['who'], b_where: ['where'], k_where: ['where'], comp: ['who', 'where'], time: ['when'] };
  const HEAD = {
    who: { t: 'Who', hear: [{ k: 'sw_w_who', t: 'who' }] }, act: { t: 'Did what', hear: [{ k: 'sw_w_did', t: 'did' }, { k: 'sw_w_what', t: 'what' }] },
    where: { t: 'Where', hear: [{ k: 'sw_w_where', t: 'where' }] },
    adj: { t: 'Describing word', hear: [ADJ.big, { k: 'sw_w_or', t: 'or' }, ADJ.little] }, when: { t: 'When', hear: [{ k: 'sw_w_when', t: 'when' }] },
  };
  const MAKE = { k: 'new_ss_make', t: "Let's make a silly sentence!" }, PICK = { k: 'new_ss_pick', t: 'Pick one card from each pile.' };
  const THENCHECK = { k: 'spy_thencheck', t: 'Then tap the check.' }, SILLY = { k: 'ss_silly', t: 'Ha ha, how silly!' };
  const WHO = { k: 'ss_who', t: 'Who' }, WHERE = { k: 'ss_where', t: 'Where is the' };
  const bid = s => [s.a, s.act, s.p, s.b, s.adj || '', s.tm || ''].join('|');
  /* the built sentence: its words (one group per recorded clip, so each can light up as it is said), its text and its clips */
  function built(s) {
    const ch = [];
    if (s.tm) ch.push([TM[s.tm].t, TM[s.tm]]);
    ch.push([s.tm ? 'the' : 'The', THE]);
    if (s.adj) ch.push([s.adj, ADJ[s.adj]]);
    ch.push([s.a, name(s.a)], ['is', IS], [ACTS[s.act].w, actPart(s.act)], [QP[s.p].t, QP[s.p]], [s.b, name(s.b)]);
    return { words: ch.map(x => x[0]), parts: ch.map(x => x[1]), text: ch.map(x => x[0]).join(' ') + '.' };
  }
  const drawable = s => !!s && typeof s === 'object' && (ANIMALS.includes(s.a) || K_AN.includes(s.a)) && typeof s.act === 'string' && ACTS.hasOwnProperty(s.act)
    && typeof s.p === 'string' && QP.hasOwnProperty(s.p) && ((OBJ[s.p] || []).includes(s.b) || (K_OBJ[s.p] || []).includes(s.b)) && canDo(s.act, s.p)
    && (!s.adj || s.adj === 'big' || s.adj === 'little') && (!s.tm || (typeof s.tm === 'string' && TM.hasOwnProperty(s.tm)));

  /* ---------- pictures: the same drawings, with the animal posed for what it is doing ----------
     Each action has a still pose and still marks (lifted with lines, notes, lying down with Zzz, tilted with sparkles, upside down in a ring),
     so the picture says what is happening without any movement. The big picture in phase 2 also moves (css/ss.css, .ss-live). */
  const OWL = '@owl';
  const SPOT = '<svg viewBox="0 0 100 100" class="ns"><circle cx="50" cy="50" r="41" fill="#fff6c8" stroke="#ff9f43" stroke-width="7" stroke-dasharray="14 10"/></svg>';
  const FXS = {
    jump: '<g fill="none" stroke="#8b93b5" stroke-width="5" stroke-linecap="round"><path d="M9 52v30M21 62v24M79 62v24M91 52v30"/></g>',
    sing: '<g fill="#3a2f5b"><ellipse cx="26" cy="76" rx="11" ry="8" transform="rotate(-20 26 76)"/><ellipse cx="64" cy="64" rx="11" ry="8" transform="rotate(-20 64 64)"/></g><path d="M36 74V30l38-12v44" fill="none" stroke="#3a2f5b" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>',
    sleep: '<g fill="none" stroke="#4d6fd6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 58h30L8 92h30" stroke-width="7"/><path d="M48 32h22L48 58h22" stroke-width="6"/><path d="M78 8h15L78 26h15" stroke-width="5"/></g>',
    dance: '<g fill="none" stroke="#ff7ab8" stroke-width="5" stroke-linecap="round"><path d="M12 34q-9 9 0 18t0 18"/><path d="M88 34q9 9 0 18t0 18"/></g><g fill="#ffd93d"><path d="M22 6l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M80 4l2.4 5.6 5.6 2.4-5.6 2.4L80 20l-2.4-5.6-5.6-2.4 5.6-2.4z"/></g>',
    spin: '<g fill="none" stroke="#7a5cc4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 38a40 40 0 0 1 66-18"/><path d="M68 16l13 5-3-14"/><path d="M86 62a40 40 0 0 1-66 18"/><path d="M32 84l-13-5 3 14"/></g>',
  };
  const pc = n => n.toFixed(1) + '%';
  function fxBox(kind, cx, cy, size, z) {
    size = Math.min(size, 96);
    const l = Math.max(1, Math.min(99 - size, cx - size / 2)), t = Math.max(1, Math.min(99 - size, cy - size / 2));
    return `<span class="sc-i ss-fx ss-fx-${kind}" style="left:${pc(l)};top:${pc(t)};width:${pc(size)};height:${pc(size)};z-index:${z}"><svg viewBox="0 0 100 100" class="ns">${FXS[kind]}</svg></span>`;
  }
  /* who stands there: an animal, the owl (on the Did What cards) or an empty dotted spot (on the Where cards) */
  function body(a, cx, base, h, z, mw) {
    if (a && a !== OWL) return item(a, cx, base, h, z, mw);
    const H = a === OWL ? h : Math.min(h, mw) * 0.8, W = a === OWL ? h * 0.98 : H;
    return { W, H, top: base - H, html: `<span class="sc-i" style="left:${pc(cx - W / 2)};top:${pc(base - H)};width:${pc(W)};height:${pc(H)};z-index:${z}">${a === OWL ? LG.art.mascot('happy') : SPOT}</span>` };
  }
  function posed(a, act, p, cx, base, h, z, mw) {
    let A = body(a, cx, base, h, z, mw), tf = '', fx = '', more = '';
    const big = Math.max(A.W, A.H), side = cx > 55 ? -1 : 1, note = Math.max(13, Math.min(24, big * 0.55));
    if (act === 'jump') {
      const lift = Math.max(0, Math.min(A.H * (p === 'in' ? 0.22 : 0.42), A.top - 3));
      A = body(a, cx, base - lift, h, z, mw); fx = fxBox('jump', cx, A.top + A.H / 2, big * 1.5, z); more = `--ss-lift:${pc(lift / A.H * 100)};`;   // the moving picture comes down exactly this far
    } else if (act === 'sing') fx = fxBox('sing', cx + side * (A.W / 2 + note * 0.3), A.top + note * 0.1, note, z);
    else if (act === 'sleep') {
      const lying = p !== 'in';   // in a cup or a box only the head shows: it nods to one side
      tf = lying ? `translateY(${pc((A.H - A.W) / 2 / A.H * 100)}) rotate(90deg)` : 'rotate(24deg)';
      fx = fxBox('sleep', cx + side * ((lying ? A.H : A.W) / 2 + note * 0.25), (lying ? base - A.W : A.top) - note * 0.35, note, z);
    } else if (act === 'dance') { tf = 'rotate(-10deg)'; fx = fxBox('dance', cx, A.top + A.H / 2, big * 1.5, z); }
    else if (act === 'spin') { tf = 'rotate(180deg)'; fx = fxBox('spin', cx, A.top + A.H / 2, big * 1.45, z); }
    return { A, html: A.html.replace('class="sc-i" style="', `class="sc-i ss-who${act ? ' ss-a-' + act : ''}" style="${more}${tf ? 'transform:' + tf + ';' : ''}`) + fx };
  }
  /* s = { a, act, p, b, adj, tm }; the places are the ones scene() uses */
  function actScene(s, o) {
    o = o || {}; const sc = s.adj === 'big' ? 1.3 : s.adj === 'little' ? 0.68 : 1, flip = !!o.flip;
    let B, I, cx = 50, base, h, mw, z = 3;
    if (s.p === 'on') { B = item(s.b, 50, GROUND, s.b === 'chair' ? 50 : 40, 1, 78, shutOf(s.b)); base = B.yAt(SURF[s.b]) + 1; h = 32 * sc; mw = 40 * sc; }
    else if (s.p === 'in') { I = inside(s.a, s.b, sc); cx = I.cx; base = I.base + (s.act === 'jump' && I.H ? 0.12 * I.H : 0); h = I.h; mw = I.mw; z = 2; }   // a jumper starts lower, so its feet stay inside at the top of the jump else if (s.p === 'under') { B = item(s.b, 50, GROUND, 66, 1, 84); base = GROUND + 1; h = 22 * sc; mw = 30 * sc; }
    else { B = item(s.b, flip ? 68 : 32, GROUND, 44, 1, 50); cx = flip ? 24 : 76; base = GROUND; h = 34 * sc; mw = Math.min(38 * sc, 44); z = 2; }
    const P = posed(s.a, s.act, s.p, cx, base, h, z, mw);
    const sh = s.p === 'on' ? `<span class="sc-shadow" style="left:${pc(cx - P.A.W * 0.4)};top:${pc(base - 2.2)};width:${pc(P.A.W * 0.8)};height:4.4%"></span>` : '';
    return `<span class="scene ss-act${o.live ? ' ss-live' : ''}${s.tm ? ' has-tm' : ''}">${s.tm ? SKY[s.tm] : ''}<span class="sc-ground"></span>${I ? I.back + P.html + I.front : B.html + sh + P.html}</span>`;
  }
  const actPic = act => `<span class="scene ss-act"><span class="sc-ground"></span>${posed(OWL, act, 'next', 50, GROUND, 52, 2, 60).html}</span>`;
  const sizePic = adj => `<span class="scene"><span class="sc-ground"></span>${body(OWL, 50, GROUND, adj === 'big' ? 80 : 30, 1, 90).html}</span>`;
  const skyPic = tm => `<span class="scene has-tm">${SKY[tm]}<span class="sc-ground"></span></span>`;
  const IC = {
    spin: '<svg viewBox="0 0 48 48" class="ss-ic" aria-hidden="true"><circle cx="24" cy="26" r="17" fill="#fff"/><path d="M24 26V9a17 17 0 0 1 17 17z" fill="#ffd93d"/><path d="M24 26h17a17 17 0 0 1-17 17z" fill="#6fcf5a"/><path d="M24 26v17A17 17 0 0 1 7 26z" fill="#ff8fc7"/><circle cx="24" cy="26" r="17" fill="none" stroke="#fff" stroke-width="3"/><circle cx="24" cy="26" r="4" fill="#3b2f63"/><path d="M19 2h10l-5 9z" fill="#3b2f63"/></svg>',
    heart: '<svg viewBox="0 0 48 48" class="ss-ic" aria-hidden="true"><path d="M24 41C10 31 5 24 5 16.5 5 10.7 9.4 7 14.4 7c3.9 0 7.4 2.2 9.6 5.6C26.2 9.2 29.7 7 33.6 7 38.6 7 43 10.7 43 16.5 43 24 38 31 24 41z" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>',
    next: '<svg viewBox="0 0 48 48" class="ss-ic" aria-hidden="true"><path d="M9 24h28M26 11l13 13-13 13" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    piles: '<svg viewBox="0 0 100 60" class="ss-qpiles" aria-hidden="true"><rect x="4" y="8" width="26" height="44" rx="6" fill="#ffe9a8" stroke="#3b2f63" stroke-width="3"/><rect x="37" y="8" width="26" height="44" rx="6" fill="#ffd0e4" stroke="#3b2f63" stroke-width="3"/><rect x="70" y="8" width="26" height="44" rx="6" fill="#cfe6ff" stroke="#3b2f63" stroke-width="3"/></svg>',
  };

  /* ---------- favourites (SS-007): small plain objects made only of the fixed card words, newest first, at most 12 ---------- */
  const FAV_MAX = 12;
  const favList = p => { const g = p ? LG.kit.gp(p, 'ss') : null; return g && Array.isArray(g.favs) ? g.favs.filter(drawable).slice(0, FAV_MAX) : []; };
  const isFav = (p, s) => favList(p).some(x => bid(x) === bid(s));
  /* saves the sentence, or takes it out again when it was already saved; returns true when it is now saved */
  function toggleFav(p, s) {
    if (!p || !drawable(s)) return false;
    const g = LG.kit.gp(p, 'ss'), f = { a: s.a, act: s.act, p: s.p, b: s.b, adj: s.adj || '', tm: s.tm || '' }, list = favList(p), had = list.some(x => bid(x) === bid(f));
    g.favs = (had ? list.filter(x => bid(x) !== bid(f)) : [f].concat(list)).slice(0, FAV_MAX);
    LG.store.save(); return !had;
  }

  /* three cards for each pile, chosen so that every combination she can pick can be drawn */
  function makePiles(level, c) {
    const L = PILE[level] || PILE.B, open = L.preps.filter(p => !NO_ACT[p]);
    /* one build in three keeps to the places where every action fits, so jumping and spinning get their turn */
    const preps = c.shuffle(c.rnd(3) === 0 ? open : L.preps), bag = {}, where = [];
    preps.forEach(p => { bag[p] = c.shuffle(L.obj[p]); });
    for (let i = 0; where.length < 3 && i < 12; i++) { const p = preps[i % preps.length]; if (bag[p].length) where.push(p + ':' + bag[p].pop()); }
    const act = c.shuffle(Object.keys(ACTS).filter(a => where.every(w => canDo(a, w.split(':')[0])))).slice(0, 3);
    const first = c.pick(L.who), rest = L.who.filter(x => x !== first);
    const who = c.shuffle([first].concat((level === 'B' && !c.easy ? c.shuffle(rest) : byLetter(c, rest, first)).slice(0, 2)));
    return { who, act, where: c.shuffle(where), adj: ['big', 'little'], when: c.shuffle(['night', 'morning', 'rain']) };
  }

  function buildItem(level, c, sk) {
    const L = PILE[level] || PILE.B, UI = LG.kit.api.UI, esc = LG.kit.api.esc, qk = c.pick(BUILD_Q[sk]);
    const piles = makePiles(level, c), shown = ['who', 'act', 'where'].concat(L.more ? ['adj', 'when'] : []);
    const need = ['who', 'act', 'where'].concat(qk === 'when' ? ['when'] : []);   // a question about the time word needs a When card; otherwise the two extra piles are optional
    const flip = c.rnd(2) === 1, askRead = !!c.adult && !!SILENT[level], words = level !== 'B';
    const sel = {}; let phase = 1, spec = null, S = null, Q = null, told = false, laughed = false, tick = 0, run = 0, flag = '';
    const CARD = {
      who: id => ({ label: id, hear: [name(id)], html: LG.art.pic(id) }),
      act: id => ({ label: ACTS[id].w, hear: [actPart(id)], html: actPic(id) }),
      where: id => { const [p, b] = id.split(':'); return { label: `${QP[p].w} the ${b}`, hear: [QP[p], name(b)], html: actScene({ a: '', act: '', p, b, adj: '', tm: '' }) }; },
      adj: id => ({ label: id, hear: [ADJ[id]], html: sizePic(id) }),
      when: id => ({ label: TM[id].t.toLowerCase(), hear: [TM[id]], html: skyPic(id) }),
    };
    const ready = () => need.every(k => sel[k]);
    const specOf = x => { const [p, b] = x.where.split(':'); return { a: x.who, act: x.act, p, b, adj: x.adj || '', tm: x.when || '' }; };
    const mine = api => !!api.live() && api.K.item === it;
    const alt2 = (s, ch) => Object.assign({}, s, ch);
    /* every sentence she can make from these piles */
    function combos() {
      const adjs = L.more ? [''].concat(piles.adj) : [''], whens = L.more ? (need.includes('when') ? [] : ['']).concat(piles.when) : [''], out = [];
      piles.who.forEach(who => piles.act.forEach(act => piles.where.forEach(where => adjs.forEach(adj => whens.forEach(when => out.push(specOf({ who, act, where, adj, when })))))));
      return out;
    }
    /* the question about the sentence s. Every wrong picture differs from hers in one thing: the animal, the place, or the time. */
    function ask(s) {
      const B = built(s); let wrongs, q, qText;
      if (qk === 'who') { wrongs = piles.who.filter(x => x !== s.a).map(x => alt2(s, { a: x })); q = [WHO, PREP[s.p], name(s.b)]; qText = `Who is ${PREP[s.p].w} the ${s.b}?`; }
      else if (qk === 'where') {
        const pv = c.shuffle(L.preps.filter(x => x !== s.p && L.obj[x].includes(s.b) && canDo(s.act, x)).map(x => alt2(s, { p: x })));
        const bv = byLetter(c, L.obj[s.p].filter(x => x !== s.b), s.b).map(x => alt2(s, { b: x }));
        wrongs = (c.easy ? bv.concat(pv) : pv.slice(0, 1).concat(bv, pv.slice(1))).slice(0, 2); q = [WHERE, name(s.a)]; qText = `Where is the ${s.a}?`;
      } else { wrongs = c.shuffle(['night', 'morning', 'rain', ''].filter(x => x !== s.tm)).slice(0, 2).map(x => alt2(s, { tm: x })); q = [READ]; qText = READ.t; }
      const byId = {}; [s].concat(wrongs).forEach(x => { byId[bid(x)] = x; });
      const cards = c.shuffle([s].concat(wrongs)).map(x => ({ id: bid(x), label: built(x).text, ok: bid(x) === bid(s), html: actScene(x, { flip }) }));
      return {
        kind: qk, cards, answer: bid(s), prompt: q, caption: qText, text: B.text, parts: B.parts,
        target: `<span class="ss-say"><b>${B.text}</b>${qk === 'when' ? '' : `<i>${qText}</i>`}</span>`,
        right: () => ({ caption: `Yes! ${B.text}`, parts: [varied(RIGHT_ANY, 'r')] }),
        wrong: card => { const W = built(byId[card.id] || s); return { caption: `${W.text} Look again.`, parts: W.parts.concat([varied(TRY_ANY, 't')]) }; },
        hint2: B.parts, hint2Caption: 'Listen to the sentence again.', hint3: B.parts, hint3Caption: `${B.text} Can you tap it?`,
      };
    }

    /* ----- phase 1: the piles ----- */
    function pilesHTML() {
      const fl = flag; flag = '';
      const favs = favList(c.p);
      return `<div class="ss-build ss-p1${fl}" style="--n:${shown.length}">
        <div class="ss-piles">${shown.map(k => `<div class="ss-pile ss-pile-${k}${sel[k] ? ' has' : ''}${need.includes(k) ? '' : ' opt'}" data-pile="${k}">
          <button type="button" class="ss-ph" data-act="ss-head" data-pile="${k}" aria-label="Hear: ${HEAD[k].t}"><span class="ss-phs">${UI.speaker}</span><b>${HEAD[k].t}</b></button>
          ${piles[k].map(id => { const d = CARD[k](id), on = sel[k] === id; return `<div class="ss-pc${on ? ' on' : ''}" role="button" tabindex="0" data-act="ss-pick" data-pile="${k}" data-id="${id}" aria-pressed="${on}" aria-label="${esc(d.label)}"><span class="pic">${d.html}</span>${words ? `<span class="ss-lab">${esc(d.label)}</span>` : ''}<button type="button" class="hear" data-act="ss-hear" data-pile="${k}" data-id="${id}" aria-label="Hear ${esc(d.label)}">${UI.speaker}</button></div>`; }).join('')}
        </div>`).join('')}</div>
        <div class="ss-bar">
          <button type="button" class="ss-rb ss-spin" data-act="ss-spin" aria-label="Spin: pick the cards for me">${IC.spin}</button>
          <div class="ss-favs" role="group" aria-label="My sentences">${favs.map((f, i) => `<button type="button" class="ss-favb" data-act="ss-favplay" data-i="${i}" aria-label="Hear: ${esc(built(f).text)}">${actScene(f)}</button>`).join('')}</div>
          <button type="button" class="ss-rb ss-go${ready() ? ' ready' : ''}" data-act="ss-go" aria-label="Make the sentence">${UI.check}</button>
        </div></div>`;
    }
    /* ----- phase 2: the sentence, its picture, the read-aloud ----- */
    function sentenceHTML() {
      const n = S.words.length, saved = isFav(c.p, spec);
      return `<div class="ss-build ss-p2">
        <div class="ss-bigscene ss-in">${actScene(spec, { live: true, flip })}</div>
        <div class="ss-sent${S.text.length > 34 ? ' ss-long' : ''}" aria-label="${esc(S.text)}">${S.words.map((w, i) => `<span class="ss-w">${esc(i ? w : cap(w))}${i === n - 1 ? '.' : ''}</span>`).join(' ')}</div>
        <div class="ss-bar">
          <button type="button" class="ss-rb ss-read" data-act="ss-read" aria-label="Hear the sentence">${UI.speaker}</button>
          <button type="button" class="ss-rb ss-heart${saved ? ' on' : ''}" data-act="ss-fav" aria-pressed="${saved}" aria-label="Save this sentence">${IC.heart}</button>
          ${askRead ? `<div class="say-strip" role="group" aria-label="For the grown-up"><span class="say-lab">Grown-up: was every word read correctly?</span>
            <button type="button" class="say-btn yes" data-act="ss-heard" aria-label="Yes, go on">${UI.check}</button>
            <button type="button" class="say-btn no" data-act="ss-again" aria-label="Not yet, read it together">${UI.again}</button></div>`
            : `<button type="button" class="ss-rb ss-next" data-act="ss-next" aria-label="Go on to the question">${IC.next}</button>`}
        </div></div>`;
    }
    const redraw = api => { const b = document.querySelector('.k-ss .ss-build'); if (b) b.outerHTML = it.board(); else api.draw(); api.setCap(it.caption); };
    const talk = (api, parts) => { api.clearIdle(); return api.say(parts).then(ok => { if (ok && mine(api) && phase < 3) api.armIdle(); return ok; }); };
    function choose(api, pile, id) {
      if (!shown.includes(pile) || !piles[pile].includes(id)) return;
      sel[pile] = !need.includes(pile) && sel[pile] === id ? null : id;   // an extra card can be put back
      api.sfx('pop'); redraw(api);
      const first = ready() && !told; if (first) told = true;
      talk(api, CARD[pile](id).hear.concat(first ? [LG.audio.instr(THENCHECK)] : []));   // reading mode: the card is named, "then tap the check" is read
    }
    function spin(api) {
      shown.forEach(k => { sel[k] = c.pick(piles[k]); });
      flag = ' ss-spun'; api.sfx('pop'); redraw(api);
      const first = !told; told = true;
      talk(api, shown.reduce((m, k) => m.concat(CARD[k](sel[k]).hear), []).concat(first ? [LG.audio.instr(THENCHECK)] : []));   // Ollie names the cards the spin landed on
    }
    function go(api) {
      if (!ready()) { flag = ' ss-nudge'; api.sfx('pop'); redraw(api); return talk(api, [LG.audio.instr(PICK)]); }
      spec = specOf(sel); S = built(spec); phase = 2; tick++; api.K.idleN = 0;
      api.clearIdle(); api.draw(); api.setCap(it.caption); api.setMood('cheer'); api.sfx('pop');
      if (askRead) api.prompt(); else if (LG.audio.readSelf()) linger(api, 2); else speak(api, false);   // reading mode: she reads her sentence (the speaker reads it to her)
    }
    /* Ollie reads the sentence, and each word lights up while it is said */
    function speak(api, lead) {
      const my = ++run; tick++; api.clearIdle();
      const mark = i => document.querySelectorAll('.k-ss .ss-sent .ss-w').forEach((w, j) => w.classList.toggle('on', j === i));
      let p = lead ? api.say([LETME]) : Promise.resolve(true);
      S.parts.forEach((part, i) => { p = p.then(ok => { if (!ok || run !== my || phase !== 2 || !mine(api)) return false; mark(i); return api.say([part]); }); });
      return p.then(ok => {
        if (run !== my || phase !== 2 || !mine(api)) return;
        mark(-1);
        if (askRead) { if (ok) api.armIdle(); return; }
        if (ok && !laughed) { laughed = true; return api.say([SILLY]).then(() => { if (run === my && phase === 2 && mine(api)) linger(api, 1); }); }
        linger(api, ok ? 1 : 2);   // cut short (she asked to hear it again): wait longer before the question
      });
    }
    /* she has a moment to enjoy the picture, hear it again or save it; then the question comes by itself */
    function linger(api, times) {
      const tk = ++tick, slow = c.p && c.p.settings && c.p.settings.moreTime ? 2 : 1;
      setTimeout(() => { if (tick === tk && phase === 2 && mine(api)) toQuestion(api); }, 4500 * slow * (times || 1));
    }
    function fav(api) {
      const saved = toggleFav(c.p, spec), b = document.querySelector('.k-ss .ss-heart');
      api.sfx(saved ? 'ok' : 'pop'); if (b) { b.classList.toggle('on', saved); b.setAttribute('aria-pressed', String(saved)); }
      if (!askRead) linger(api, 1);
    }
    function playFav(api, i) {
      const f = favList(c.p)[i]; if (!f) return;
      const B = built(f); api.sfx('pop'); api.setCap(B.text); talk(api, B.parts);
    }
    function toQuestion(api) {
      if (phase !== 2) return;
      phase = 3; tick++; run++; Q = ask(spec);
      api.K.hint = 0; api.K.idleN = 0;   // the ladder for the question starts at its first step; the kit still remembers any help asked for while building
      api.clearIdle(); api.draw(); api.setMood('happy'); api.prompt();
    }

    const P1 = () => (ready() ? [THENCHECK] : [MAKE, PICK]);
    const it = {
      key: 'B|' + sk + '|' + qk + '|' + piles.who.join('.') + '|' + piles.act.join('.') + '|' + piles.where.join('.'),
      skill: sk, build: true, kind: qk, silent: !!SILENT[level],
      extraKeys: ['ss_r1', 'ss_t1', MAKE.k, PICK.k, THENCHECK.k, SILLY.k, LETME.k, ALOUD.k],
      get cls() { return phase === 3 ? 'ss n3' : 'ss ssb'; },
      get cards() { return phase === 3 ? Q.cards : []; },
      get answer() { return phase === 3 ? Q.answer : ''; },
      get target() { return phase === 3 ? Q.target : `<span class="ss-qp">${IC.piles}</span>`; },
      get caption() { return phase === 3 ? Q.caption : phase === 2 ? (askRead ? ALOUD.t : S.text) : ready() ? 'Now tap the check.' : `${PICK.t} Then tap the check.`; },
      get prompt() { return phase === 3 ? Q.prompt : phase === 2 ? (askRead ? [ALOUD] : S.parts) : P1(); },
      get promptShort() { return phase === 3 ? Q.prompt : phase === 2 ? (askRead ? [ALOUD] : S.parts) : ready() ? [THENCHECK] : [PICK]; },
      /* the hint ladder: for the question, step 1 repeats it, step 2 takes a wrong picture away and Ollie reads her sentence again, step 3 shows the picture.
         While she is still building there is nothing to get wrong: the lightbulb says what to do and, at the last step, shows where to tap. */
      get hint2() { return phase === 3 ? Q.hint2 : undefined; },
      get hint2Replace() { return phase === 3 ? undefined : phase === 2 ? (askRead ? [LETME].concat(S.parts) : S.parts) : P1(); },
      get hint2Caption() { return phase === 3 ? Q.hint2Caption : this.caption; },
      get hint2Drop() { return phase === 3; },
      get hint3() { return phase === 3 ? Q.hint3 : undefined; },
      get hint3Replace() { return phase === 3 ? undefined : this.hint2Replace; },
      get hint3Caption() { return phase === 3 ? Q.hint3Caption : this.caption; },
      hintEl() { return phase === 3 ? LG.kit.api.el(Q.answer) : document.querySelector(phase === 2 ? '.k-ss .ss-next, .k-ss .say-btn.yes' : ready() ? '.k-ss .ss-go' : '.k-ss .ss-pile:not(.has):not(.opt)'); },
      get desc() {
        const tail = qk === 'who' ? 'who was in it?' : qk === 'where' ? 'which place?' : 'which picture has the right time or sky?';
        return spec ? `Built "${built(spec).text}" then: ${tail}` : `Built a silly sentence from the card piles, then: ${tail}`;
      },
      board() { return phase === 3 ? `<div class="cards">${Q.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>` : phase === 2 ? sentenceHTML() : pilesHTML(); },
      tap(id, api) {
        if (phase !== 3) return;
        const cd = Q.cards.find(x => String(x.id) === String(id)), e = api.el(id); if (!cd || (e && e.classList.contains('gone'))) return;
        if (cd.ok) api.right(e, Q.right(cd)); else api.wrong(e, Q.wrong(cd), { pic: String(id) });
      },
      act(a, el, api) {
        const K = api.K; if (!K || K.item !== it || K.done || K.lock) return;
        const d = (el && el.dataset) || {};
        if (phase === 1) {
          if (a === 'ss-pick') choose(api, d.pile, d.id);
          else if (a === 'ss-hear') { if (shown.includes(d.pile) && piles[d.pile].includes(d.id)) { api.sfx('pop'); talk(api, CARD[d.pile](d.id).hear); } }
          else if (a === 'ss-head') { if (shown.includes(d.pile)) { api.sfx('pop'); talk(api, HEAD[d.pile].hear); } }
          else if (a === 'ss-spin') spin(api);
          else if (a === 'ss-go') go(api);
          else if (a === 'ss-favplay') playFav(api, +d.i);
        } else if (phase === 2) {
          if (a === 'ss-read') { api.sfx('pop'); speak(api, false); }
          else if (a === 'ss-again') speak(api, true);
          else if (a === 'ss-fav') fav(api);
          else if (a === 'ss-next' || a === 'ss-heard') toQuestion(api);
        }
      },
      /* for the checks in tools/t-ss.js */
      pile: { piles, shown, need, askRead, combos, ask, cardOf: (k, id) => CARD[k](id), state: () => ({ phase, sel: Object.assign({}, sel), spec, sentence: S, question: Q }) },
    };
    return it;
  }
  /* About one question a round, and only one: never the first question of a round, never two in a row, never in a warm-up check.
     Question 2 of a five-question round has one chance in four, the last question takes it if no earlier one did. */
  function wantsBuild(level, c, sk) {
    if (c.check || !BUILD_Q[sk] || !c.idx || (c.recent || []).some(r => /^B\|/.test(r))) return false;
    const total = (c.round && c.round.total) || (level === 'B' || level === 'K' ? 5 : 6), left = total - c.idx;
    return left <= 1 || c.rnd(left) === 0;
  }

  const wrapScene = it => `<div class="ss-wrap"><div class="ss-bigscene">${it.scene}</div><div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div></div>`;
  LG.kit.register({
    id: 'ss', total: lv => (lv === 'B' || lv === 'K' ? 5 : 6), __scene: scene,
    __words: { K_AN, K_HAS, K_OBJ, K_NOUN, K_SIGHT, LOOK_AN, LOOK_TH },
    __build: { make: buildItem, wants: wantsBuild, Q: BUILD_Q, ACTS: Object.keys(ACTS), canDo, built, drawable, scene: actScene, pic: scene, inside, OPEN: Object.keys(OPEN), fav: toggleFav, favs: favList, FAV_MAX },
    skills: SKILLS,
    how: silentHow, readHow: lv => (SILENT[lv] ? '' : 'Read the silly sentence. Tap the picture that matches.'),
    check(it) {
      if (it.say || it.build) return '';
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
      if (wantsBuild(level, c, sk)) return buildItem(level, c, sk);
      let it = GEN[sk](level, c);
      for (let t = 0; t < 8 && c.recent.some(r => bareKey(r) === bareKey(it.key)); t++) it = GEN[sk](level, c);
      /* a warm-up check (c.check) gets plain one-answer picture questions only: nothing to build, nothing to read aloud */
      return !c.check && wantsRead(level, c) ? readItem(it) : it;
    },
    board(it) { return it.scene ? wrapScene(it) : `<div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div>`; },
  });
})(window.LG = window.LG || {});

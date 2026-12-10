/* Sight Word Hopscotch: Ollie says a sight word (or phrase, or sentence); hop on (tap) the square that shows it.
   Every round is one hopscotch board (6 squares at Beginner, 8 after) that never holds a word twice.
   Squares are asked in RANDOM order and carry no numbers. A hopped square keeps its word, shows footprints and stays a (wrong)
   choice. Two questions of a full round go back to a square hopped earlier (first the ones that needed help, SWH-019), so at
   least three squares are still un-hopped on every question, the last one included: "the one without feet" is never the answer
   for free. Ollie tosses the marker on one square; it is left for the way back (second half of the round, SWH-005).
   Words are taught most-frequent-first (Dolch frequency order, SWH-011). A word is KNOWN when it was answered first try on two
   different days (SWH-015/016, light). At most 3 new words go on a board, after the words still in progress, and none while six
   words are still being learned; the rest are known words and look-alikes (me/my/we, was/saw, it/in/is). Matching never counts
   as meeting a word. The very first boards of a new player have nothing known to fill with, so they hold more than 3 new words.
   Beginner: matching (hop to the word that looks the same) and first words, each echoed with "Say it with me!" (SWH-010).
   Kindergarten: Dolch pre-primer and primer. 1st: Dolch 1st grade plus two- to four-word phrases (SWH-012).
   2nd: Dolch 2nd grade plus short sentences on one square (SWH-013). 3rd: Dolch 3rd grade plus expression: the same sentence
   ending in . ? or ! is read one way and she hops on the one that matches (SWH-014).
   Hints (SWH-018): 1 the word again, slowly; 2 one wrong square goes away and a decodable word is sounded out; 3 Ollie says it
   and shows the square. With a grown-up alongside (ctx.adult) about one question in three is read aloud instead (SWH-003):
   the square is shown big, she reads it, the grown-up taps the tick or "try again".
   The squares have no speaker buttons on purpose: reading the word is the skill. */
(function (LG) {
  /* The 220 Dolch words, most frequent first. Every list below is sorted by this rank. */
  const FREQ = "the to and he a I you it of in was said his that she for on they but had at him with up all look is her there some out as be have go we am then little down do can could when did what so see not were get them like one this my would me will yes big went are come if now long no came ask very an over your its ride into just blue red from good any about around want don't how know right put too got take where every pretty jump green four away old by their here saw call after well think ran let help make going sleep brown yellow five six walk two or before eat again play who been may stop off never seven eight cold today fly myself round tell much keep give work first try new must start black white ten does bring goes write always drink once soon made run gave open has find only us three our better hold buy funny warm ate full those done use fast say light pick hurt pull cut kind both sit which fall carry small under read why own found wash show hot because far live draw clean grow best upon these sing together please thank wish many shall laugh".split(' ');
  const RANK = {}; FREQ.forEach((w, i) => { RANK[w] = i; });
  const byFreq = s => s.split(' ').sort((a, b) => (a in RANK ? RANK[a] : 999) - (b in RANK ? RANK[b] : 999));
  const BW = byFreq('I a the see go me my up can we');
  const PP = byFreq('a and away big blue can come down find for funny go help here I in is it jump little look make me my not one play red run said see the three to two up we where yellow you');
  const PR = byFreq('all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes');
  const G1 = byFreq('after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when');
  const G2 = byFreq("always around because been before best both buy call cold does don't fast first five found gave goes green its made many off or pull read right sing sit sleep tell their these those upon us use very wash which why wish work would write your");
  const G3 = byFreq('about better bring carry clean cut done draw drink eight fall far full got grow hold hot hurt if keep kind laugh light long much myself never only own pick seven shall show six small start ten today together try warm');
  const PHR = ['up and down', 'look at me', 'I can see', 'go away', 'come here', 'the big one', 'play with me', 'we like it', 'here it is', 'I can run', 'you and me', 'look at that', 'come and play', 'help me', 'she said yes', 'a little red one'];
  const SEN = ['I can see you.', 'We like to play.', 'Come and help me.', 'She said yes.', 'They went away.', 'Look at the big one.', 'I want to go now.', 'He can jump and run.', 'This is my red one.', 'Please come with me.', 'We ate it all.', 'It is cold today.'];
  const EXS = ['You can sit', 'It is hot', 'We did it', 'She is here', 'They are big', 'It is your turn'];
  /* words that are easy to mix up: a board that holds one gets another when it can (not when the round is an easier one) */
  const NEAR = {};
  ['me my we', 'a and away', 'was saw', 'on no', 'it in is', 'where were there here', 'the then them they', 'of off for from', 'want went', 'could would', 'these those', 'him his has had', 'come came', 'who how now']
    .forEach(g => { const ws = g.split(' '); ws.forEach(w => { NEAR[w] = (NEAR[w] || []).concat(ws.filter(x => x !== w)); }); });
  /* decodable words and their sounds (recorded ph_* clips), for the sounding-out clue */
  const SOUND = {};
  ("up:u-p can:k-a-n go:g-oh me:m-ee my:m-ie we:w-ee see:s-ee and:a-n-d big:b-i-g in:i-n is:i-z it:i-t not:n-o-t red:r-e-d run:r-u-n jump:j-u-m-p help:h-e-l-p for:f-or play:p-l-ay make:m-ay-k three:th-r-ee find:f-ie-n-d blue:b-l-oo funny:f-u-n-ee yellow:y-e-l-oh " +
    "am:a-m at:a-t ate:ay-t be:b-ee but:b-u-t did:d-i-d eat:ee-t get:g-e-t he:h-ee she:sh-ee no:n-oh so:s-oh on:o-n ran:r-a-n ride:r-ie-d say:s-ay that:th-a-t this:th-i-s yes:y-e-s will:w-i-l with:w-i-th well:w-e-l went:w-e-n-t must:m-u-s-t like:l-ie-k came:k-ay-m black:b-l-a-k white:w-ie-t have:h-a-v please:p-l-ee-z soon:s-oo-n they:th-ay too:t-oo under:u-n-d-er four:f-or " +
    "after:a-f-t-er an:a-n as:a-z ask:a-s-k by:b-ie fly:f-l-ie give:g-i-v going:g-oh-ing had:h-a-d has:h-a-z her:h-er him:h-i-m his:h-i-z just:j-u-s-t let:l-e-t live:l-i-v may:m-ay old:oh-l-d over:oh-v-er stop:s-t-o-p take:t-ay-k thank:th-a-n-k them:th-e-m then:th-e-n think:th-i-n-k when:w-e-n know:n-oh " +
    "best:b-e-s-t both:b-oh-th cold:k-oh-l-d fast:f-a-s-t first:f-er-s-t five:f-ie-v green:g-r-ee-n its:i-t-s made:m-ay-d off:o-f read:r-ee-d right:r-ie-t sing:s-ing sit:s-i-t sleep:s-l-ee-p tell:t-e-l these:th-ee-z those:th-oh-z us:u-s use:yoo-z which:w-i-ch why:w-ie wish:w-i-sh write:r-ie-t goes:g-oh-z gave:g-ay-v buy:b-ie don't:d-oh-n-t very:v-e-r-ee work:w-er-k your:y-or " +
    "bring:b-r-ing clean:k-l-ee-n cut:k-u-t drink:d-r-i-n-k far:f-ar got:g-o-t grow:g-r-oh hold:h-oh-l-d hot:h-o-t hurt:h-er-t if:i-f keep:k-ee-p kind:k-ie-n-d light:l-ie-t much:m-u-ch myself:m-ie-s-e-l-f never:n-e-v-er only:oh-n-l-ee own:oh-n pick:p-i-k seven:s-e-v-e-n shall:sh-a-l show:sh-oh six:s-i-x start:s-t-ar-t ten:t-e-n try:t-r-ie better:b-e-t-er eight:ay-t")
    .split(' ').forEach(e => { const i = e.indexOf(':'); SOUND[e.slice(0, i)] = e.slice(i + 1).split('-'); });
  const has = k => !!(LG.audioPack && LG.audioPack[k]);
  const sound = x => { const s = SOUND[x]; return s && s.every(p => has('ph_' + p)) ? s.map(p => ({ k: 'ph_' + p, t: p })) : null; };
  /* the first sound of a word that cannot be sounded out (the, said, was, come...); none when it starts with a vowel letter */
  const FIRST = { one: '', once: '', who: 'h', write: 'r', know: 'n' };
  function firstSound(x) {
    const w = x.toLowerCase(), p = w in FIRST ? FIRST[w] : /^(th|sh|ch)/.test(w) ? w.slice(0, 2) : w[0] === 'c' ? 'k' : 'bdfghjklmnprstvwyz'.includes(w[0]) ? w[0] : '';
    return p && has('ph_' + p) ? { k: 'ph_' + p, t: p } : null;
  }
  const slug = s => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const W = x => ({ k: 'sw_w_' + slug(x), t: x });
  // what a square holds, by skill: a pool in teaching order, the clip for each entry, and the kind (word, phrase, sentence)
  const KIND = {
    match: { pool: BW, pre: 'w', clip: W }, words10: { pool: BW, pre: 'w', clip: W },
    preprimer: { pool: PP, pre: 'w', clip: W }, primer: { pool: PR, pre: 'w', clip: W },
    first: { pool: G1, pre: 'w', clip: W }, phrases: { pool: PHR, pre: 'p', clip: x => ({ k: 'sw_p_' + slug(x), t: x }) },
    second: { pool: G2, pre: 'w', clip: W }, sentences: { pool: SEN, pre: 's', clip: x => ({ k: 'sw_s_' + slug(x), t: x }) },
    third: { pool: G3, pre: 'w', clip: W },
  };
  const REVIEW = { preprimer: BW, primer: PP, first: PR, second: G1, third: G2 };   // the list below, for the first boards of a level
  const HOP = { w: { k: 'sw_hop', t: 'Hop on the word' }, p: { k: 'sw_hop_p', t: 'Hop on the words.' }, s: { k: 'sw_hop_s', t: 'Hop on the sentence.' } };
  const READ = { w: { k: 'new_sw_read_w', t: 'Read this word out loud.' }, p: { k: 'new_sw_read_p', t: 'Read these words out loud.' }, s: { k: 'new_sw_read_s', t: 'Read this sentence out loud.' } };
  const RDX = { k: 'new_sw_read_x', t: 'Read it out loud. Make your voice match the mark at the end.' };
  const SND = { k: 'new_sw_sounds', t: 'Listen to the sounds.' }, STARTS = { k: 'fb_starts', t: 'starts with' };
  const YES = { k: 'fb_yes', t: 'Yes!' }, SAYS = { k: 'sw_says', t: 'That says' }, TRY = { k: 'fb_try', t: "Let's try another one." }, ECHO = { k: 'sw_echo', t: 'Say it with me!' };
  const TOSS = { k: 'sw_toss', t: 'Toss the marker!' }, MARK = { k: 'sw_marker', t: 'Pick up your marker on the way back!' }, MATCH = { k: 'sw_match', t: 'Hop on the word that looks the same.' };
  const COLORS = ['#ff8fc7', '#4d96ff', '#9be15d', '#ffd93d', '#b79bff', '#ff9f43', '#5fd3c6', '#ff6b6b'];
  const DEF = { B: 'words10', K: 'preprimer', 1: 'first', 2: 'second', 3: 'third' };
  const HOLD = 6;   // no new word is added while this many are still being learned
  const ENDS = { d: ['.', 'sw_tell', 'That one tells something.'], q: ['?', 'sw_q', 'That one asks a question.'], e: ['!', 'sw_ex', 'That one is exciting!'] };
  const ear = `<span class="sw-ear"><svg viewBox="0 0 100 100" class="art"><path d="M50 12c-20 0-34 15-34 33 0 12 6 18 11 23 4 4 6 8 6 14 0 7 6 12 13 12s12-5 12-11" fill="#ffd2b0" stroke-width="5"/><path d="M38 46c0-8 6-14 13-14s13 6 13 13c0 6-4 9-8 12" fill="none" stroke-width="5"/></svg></span>`;
  const marker = `<svg viewBox="0 0 40 40" class="sw-mk"><path d="M20 4 36 20 20 36 4 20z" fill="#ff5a5f" stroke="#3a2f5b" stroke-width="3"/></svg>`;
  const esc = s => LG.kit.api.esc(s);
  /* the key an answer is logged under. Matching has its own ("m:"), so a matched word is not a word she has met. */
  const keyOf = b => (b.sk === 'match' ? 'm' : b.pre) + ':' + b.x;

  /* What the answer log says about each word, phrase or sentence (SWH-015/016, light version).
     An entry exists = it has been a hop target (matching does not count, whatever key it was logged under).
     days = the days it was answered first try; two different days = known.
     help = its latest question, within the last 20 answers, needed a hint or a second tap (SWH-019: it comes back). */
  function study(hist) {
    const M = {}, tail = hist.length - 20;
    hist.forEach((i, n) => {
      if (!i.q || i.s === 'sw:match' || !/^[wps]:/.test(i.q)) return;
      const r = M[i.q] || (M[i.q] = { days: new Set(), help: false });
      if (i.ft) r.days.add(i.d || '');
      if (n >= tail) r.help = !i.ft;
    });
    return M;
  }

  /* SWH-007/011/019: the entries of one skill for this board. used = what the board already holds (never the same word twice). */
  function choose(sk, n, st, used, f, newLeft) {
    const K = KIND[sk], info = x => st[K.pre + ':' + x], out = [];
    const near = x => (NEAR[x] || []).some(y => used.has(y) || out.includes(y));
    const alike = list => (f.easy ? list : list.filter(near).concat(list.filter(x => !near(x))));   // look-alikes of what is on the board go first
    const take = (list, max) => { for (const x of list) { if (out.length >= max) break; if (!out.includes(x)) out.push(x); } };
    const pool = K.pool.filter(x => !used.has(x));
    if (sk === 'match') {   // matching: any of the first words, and a look-alike beside it so she has to look closely
      const sh = f.shuffle(pool);
      while (out.length < Math.min(n, sh.length)) take(alike(sh.filter(x => !out.includes(x))), out.length + 1);
      return { picks: out, nNew: 0 };
    }
    const met = pool.filter(x => info(x)), known = met.filter(x => info(x).days.size >= 2), learn = met.filter(x => info(x).days.size < 2), fresh = pool.filter(x => !info(x));
    take(met.filter(x => info(x).help), n);
    if (K.pre !== 'w') { take(fresh, n); take(f.shuffle(learn), n); take(f.shuffle(known), n); }   // phrases and sentences are built from words she has met: no cap
    else {
      const room = n - (n >= 5 ? Math.min(2, known.length) : 0);   // two squares stay for words she knows well
      const cap = f.easy ? 0 : Math.min(newLeft, Math.max(0, HOLD - learn.length));
      take(alike(f.shuffle(learn)), room);   // words in progress come before new ones
      take(fresh.slice(0, cap), room);       // new words in teaching order, while there is room
      take(alike(f.shuffle(known)), n);
      take(alike(f.shuffle(learn)), n);
      /* a new player's first boards: not enough met words yet. Easier words from the list below, then the next new words. */
      const rev = (REVIEW[sk] || []).filter(x => !used.has(x) && !K.pool.includes(x));
      take(alike(f.shuffle(rev.filter(x => info(x)))), n);
      take(rev.filter(x => !info(x)), n);
      take(fresh, n);
    }
    return { picks: out, nNew: out.filter(x => !info(x)).length };
  }

  /* Build the whole board for the round from the skill plan. The board is always full, also when most of the round is
     expression items (3rd grade): those are separate three-card items and take no square. */
  function build(level, plan, hist, f) {
    const n = level === 'B' ? 6 : 8, def = DEF[level], st = study(hist), want = {}, order = [];
    const need = (sk, k) => { if (!want[sk]) { want[sk] = 0; order.push(sk); } want[sk] += k; };
    let m = 0; plan.slice(0, n).forEach(sk => { if (KIND[sk]) { need(sk, 1); m++; } });
    if (m < n) need(def, n - m);
    order.sort((a, b) => want[b] - want[a]);
    const used = new Set(), squares = []; let newLeft = 3;
    const put = (sk, x) => { const i = sk === 'match' ? null : st[KIND[sk].pre + ':' + x]; used.add(x); squares.push({ sk, x, pre: KIND[sk].pre, met: !!i, known: sk === 'match' || !!(i && i.days.size >= 2) }); };
    order.forEach(sk => { const ch = choose(sk, want[sk], st, used, f, newLeft); newLeft = Math.max(0, newLeft - ch.nNew); ch.picks.forEach(x => put(sk, x)); });
    for (const x of KIND[def].pool.concat(REVIEW[def] || [])) { if (squares.length >= n) break; if (!used.has(x)) put(def, x); }   // a pool ran dry (does not happen with today's lists)
    const board = f.shuffle(squares).map((s, i) => Object.assign(s, { i, id: 'q' + i, color: COLORS[i % COLORS.length], n: 0, help: false }));
    const main = board.filter(b => b.sk === order[0]);
    return { board, mk: main[f.rnd(main.length)].i, level, total: n, def, long: board.some(b => b.pre !== 'w'), nNew: board.filter(b => b.sk !== 'match' && !b.met).length, steps: {}, items: {}, last: -1, re: 0, nAsk: 0, said: -9 };
  }

  /* The question before this one is over: its square now counts as hopped, and we note whether it needed help. */
  function settle(R, idx, hist) {
    const prev = R.steps[idx - 1]; if (!prev || prev.fin) return; prev.fin = true;
    if (prev.sq == null) return;
    const b = R.board[prev.sq], key = keyOf(b); b.n++; R.last = b.i; R.nAsk++; if (prev.re) R.re++;
    let help = false; for (let j = hist.length - 1; j >= 0 && hist[j].q === key; j--) if (!hist[j].ft) help = true;
    b.help = help;
  }

  /* Which square is asked now. Random order. A question goes back to a hopped square when only three un-hopped squares are
     left and more questions follow, when a word needed help two or more questions ago, or now and then by chance. */
  function pickStep(R, idx, want, plan, c) {
    let later = 0; for (let j = idx + 1; j < R.total; j++) if ((plan[j] || R.def) !== 'expression') later++;
    const all = R.board, fresh = all.filter(b => !b.n).length;
    let pool = all.filter(b => b.sk === want);
    if (!pool.some(b => !b.n || b.i !== R.last)) pool = all;   // nothing of that skill is left to ask
    const unv = pool.filter(b => !b.n), vis = pool.filter(b => b.n && b.i !== R.last), pend = vis.filter(b => b.help);
    const mk = unv.find(b => b.i === R.mk);
    let re;
    if (!unv.length || !vis.length) re = !unv.length;
    else if (fresh <= 3 && later > 0) re = true;                 // three squares must still be un-hopped for the next question
    else if (later === 0 && mk) re = false;                      // last hop and the marker is still out there
    else if (pend.length && R.re < 3) re = true;                 // SWH-019 / FB-009: a word that needed help comes back in the same round
    else re = R.re < 2 && R.nAsk >= 2 && later > 0 && c.rnd(10) < 3;
    if (re) return { sq: c.pick(pend.length ? pend : vis).i, re: true };
    if (mk && idx * 2 >= R.total && (later === 0 || c.rnd(2) === 0)) return { sq: mk.i };   // the marker is for the way back
    let cand = unv.filter(b => b.i !== R.mk); if (!cand.length) cand = unv;
    const soft = cand.filter(b => b.met || b.known), hot = cand.filter(b => !b.known);
    return { sq: c.pick(c.easy ? (soft.length ? soft : cand) : (hot.length && c.rnd(4) ? hot : cand)).i };   // easier: a word she has met; otherwise mostly words still being learned
  }

  function boardItem(R, b, c, idx) {
    const K = KIND[b.sk], clip = K.clip(b.x), match = b.sk === 'match', isMk = b.i === R.mk && !b.n;
    const heard = Object.assign({}, clip, { hear: true });   // the word to find is heard even in reading mode (js/audio.js): it is the question itself
    const ask = match ? [MATCH] : [HOP[b.pre], heard];
    const snd = !match && b.pre === 'w' ? sound(b.x) : null;
    const drop = [];
    if (c.easy) {   // FB-010 / LVL-009: fewer choices, and the look-alikes of the answer go first
      const wrong = R.board.filter(o => o !== b), nr = wrong.filter(o => (NEAR[b.x] || []).includes(o.x));
      let fresh = R.board.filter(o => !o.n).length;
      for (const o of nr.concat(c.shuffle(wrong.filter(x => !nr.includes(x))))) { if (drop.length >= (R.board.length > 6 ? 3 : 2)) break; if (!o.n) { if (fresh <= 3) continue; fresh--; } drop.push(o.id); }
    }
    const cards = R.board.map(o => ({ id: o.id, label: o.x, ok: o === b, color: o.color, kind: o.pre, hop: o.n > 0, mk: o.i === R.mk && !o.n, gone: drop.includes(o.id) }));
    const cap = match ? 'Hop on the word that looks the same!' : b.pre === 's' ? 'Hop on the sentence you hear!' : b.pre === 'p' ? 'Hop on the words you hear!' : 'Hop on the word you hear!';
    return {
      key: keyOf(b), skill: b.sk, answer: b.id, cards, mode: 'board', marker: isMk, again: b.n > 0, toss: idx === 0, n: R.board.length,
      cls: 'sw swb n' + R.board.length + (R.long ? ' sw-long' : '') + (match ? ' sw-matchq' : ''),
      caption: cap,
      readCap: idx === 0 ? TOSS.t + ' ' + cap : null,   // reading mode (js/kit.js): the first question shows "Toss the marker!", which Ollie no longer says
      prompt: (idx === 0 ? [TOSS] : []).concat(ask), promptShort: match ? ask : [heard], hint1: ask,
      target: match ? `<span class="sw-look">${esc(b.x)}</span>` : ear,
      right: () => ({
        caption: (b.sk === 'words10' ? `Yes! "${b.x}". Say it with me!` : `Yes! That says "${b.x}".`) + (isMk ? ' Pick up your marker on the way back!' : ''),
        parts: [YES].concat(b.sk === 'words10' ? [ECHO, clip] : [SAYS, clip], isMk ? [MARK] : []), wait: isMk ? 12000 : 9000,
      }),
      wrong: card => { const o = R.board.find(x => x.id === card.id); return { caption: `That says "${o.x}". Let's try another one.`, parts: [SAYS, KIND[o.sk].clip(o.x), TRY] }; },
      /* SWH-018: 1 the word again, slowly (hint1). 2 a clue that is not the answer: one wrong square goes away, and a decodable
         word is sounded out. 3 Ollie says it and the square glows. */
      hint2Drop: true, hint2: snd ? [SND].concat(snd) : undefined,
      hint2Caption: snd ? 'One is gone. Listen to the sounds.' : match ? 'One is gone. Look again.' : 'One is gone. Listen again.',
      hint3: [clip], hint3Caption: 'This one! Can you hop on it?',
      extraKeys: ['sw_echo', 'sw_toss', 'sw_marker', 'new_sw_sounds'],
    };
  }

  /* SWH-003 with a grown-up alongside: the square is shown big, she reads it aloud, the grown-up confirms. */
  function readItem(R, b, c) {
    const clip = KIND[b.sk].clip(b.x), word = b.pre === 'w', isMk = b.i === R.mk && !b.n, rd = READ[b.pre];
    const snd = word ? sound(b.x) : null, fs = word && !snd ? firstSound(b.x) : null, fw = word ? null : W(b.x.split(' ')[0].replace(/[^A-Za-z']/g, ''));
    const clue = snd ? { caption: 'Listen to the sounds.', parts: [SND].concat(snd) }
      : fs ? { caption: 'Listen to how it starts.', parts: [STARTS, fs] }
      : fw && has(fw.k) ? { caption: 'Here is the first word.', parts: [fw] } : null;   // no clue: the kit asks again, slowly
    const right = { caption: `Yes! That says "${b.x}".`, parts: [YES, SAYS, clip] }, again = { caption: 'Look again. Try it once more.', parts: [] };
    const it = LG.kit.sayItem({
      key: keyOf(b), skill: b.sk, target: '', cls: 'sw sw-say',
      caption: b.pre === 's' ? 'Read the sentence out loud!' : b.pre === 'p' ? 'Read the words out loud!' : 'Read the word out loud!',
      prompt: (isMk ? [MARK] : []).concat([rd]), promptShort: [rd],
      stim: `<div class="say-stim sw-stim k-${b.pre}"><span class="sw-read" style="--sc:${b.color}">${esc(b.x)}</span></div>`,
      ask: b.pre === 's' ? 'Grown-up: was the sentence read correctly?' : b.pre === 'p' ? 'Grown-up: were the words read correctly?' : 'Grown-up: was the word read correctly?',
      clue, model: { caption: `"${b.x}" Say it with me!`, parts: [clip] }, right, again,
    });
    return Object.assign(it, { mode: 'read', label: b.x, marker: isMk, right: () => right, wrong: () => again });
  }

  function exprItem(c, sayOK) {
    const rec = c.recent || [], unused = n => EXS.filter(x => !rec.slice(-n).some(r => r.startsWith('x:' + x + ':')));
    const stems = unused(6).length ? unused(6) : unused(3);   // six sentences: in a round of eight the oldest come round again, never the last three
    const st = c.pick(stems.length ? stems : EXS), e = c.pick(['d', 'q', 'e']);
    const clip = x => ({ k: `sw_x_${slug(st)}_${x}`, t: st + ENDS[x][0] }), tells = x => ({ k: ENDS[x][1], t: ENDS[x][2] });
    if (sayOK && c.rnd(5) < 3) {   // SWH-014: she reads it with expression and the grown-up confirms
      const right = { caption: `Yes! ${ENDS[e][2]}`, parts: [YES, clip(e)] }, again = { caption: 'Look at the mark at the end. Try it once more.', parts: [] };
      const it = LG.kit.sayItem({
        key: `x:${st}:${e}`, skill: 'expression', target: '', cls: 'sw sw-say', caption: 'Read it out loud. Make your voice match the mark at the end!', prompt: [RDX], promptShort: [RDX],
        stim: `<div class="say-stim sw-stim k-s"><span class="sw-read">${esc(st + ENDS[e][0])}</span></div>`, ask: 'Grown-up: did the voice match the mark at the end?',
        clue: { caption: ENDS[e][2], parts: [tells(e)] }, model: { caption: `"${st}${ENDS[e][0]}" Say it with me!`, parts: [clip(e)] }, right, again,
      });
      return Object.assign(it, { mode: 'readx', label: st + ENDS[e][0], right: () => right, wrong: () => again });
    }
    const cards = c.shuffle(['d', 'q', 'e']).map((x, j) => ({ id: 'x' + x, label: st + ENDS[x][0], ok: x === e, color: COLORS[(j * 3) % COLORS.length], kind: 'x' }));
    return {
      key: `x:${st}:${e}`, skill: 'expression', answer: 'x' + e, cards, mode: 'expr', cls: 'sw swx n3',
      caption: 'Listen to how it is said. Hop on the one that matches!',
      prompt: [{ k: 'sw_expr', t: 'Listen to how I say it. Hop on the one that matches.' }, Object.assign(clip(e), { hear: true })], promptShort: [Object.assign(clip(e), { hear: true })],
      target: ear,
      right: () => ({ caption: `Yes! ${ENDS[e][2]}`, parts: [YES, tells(e), clip(e)] }),
      wrong: card => { const x = card.id.slice(1); return { caption: `${ENDS[x][2]} Listen again.`, parts: [tells(x), TRY, clip(e)] }; },
      hint2Drop: true, hint3: [clip(e)], hint3Caption: 'This one! Can you hop on it?',
    };
  }

  LG.kit.register({
    id: 'sw', total: lv => (lv === 'B' ? 6 : 8),
    skills: {
      B: [{ id: 'match', label: 'Matching words that look the same' }, { id: 'words10', label: 'First words, echoed' }],
      K: [{ id: 'preprimer', label: 'Pre-primer words' }, { id: 'primer', label: 'Primer words' }],
      1: [{ id: 'first', label: '1st grade words' }, { id: 'phrases', label: 'Short phrases' }],
      2: [{ id: 'second', label: '2nd grade words' }, { id: 'sentences', label: 'Short sentences' }],
      3: [{ id: 'third', label: '3rd grade words' }, { id: 'expression', label: 'Reading with expression (. ? !)' }],
    },
    how: [{ k: 'sw_how_ollie', t: 'Ollie says a word. Hop on the square that shows it!' }],
    round(K, p) {
      const hist = LG.store.db.items.filter(i => i.p === p.id && i.g === 'sw');
      K.sw = build(K.level, K.skillPlan.length ? K.skillPlan : Array(K.total).fill(DEF[K.level]), hist, { shuffle: LG.kit.api.shuffle, rnd: LG.kit.api.rnd, easy: K.easy });
    },
    make(level, c) {
      const hist = c.history || [], live = !!(c.round && c.round.sw && c.round.sw.board);
      let R, idx, plan;
      if (live) {
        R = c.round.sw; idx = c.idx; plan = c.round.skillPlan || [];
        if (R.items[idx]) return R.items[idx];   // the kit may ask twice for the same place in the round
        settle(R, idx, hist);
      } else {   // no round board (item checks): a one-off board for the wanted skill, part-way through its round
        const sk = c.skill === 'expression' || KIND[c.skill] ? c.skill : DEF[level];
        if (sk === 'expression') return exprItem(c, !!c.adult && c.idx > 0);
        R = build(level, Array(level === 'B' ? 6 : 8).fill(sk), hist, c); idx = (c.idx || 0) % R.total; plan = Array(R.total).fill(sk);
        c.shuffle(R.board).slice(0, Math.min(idx, R.total - 3)).forEach(b => { b.n = 1; }); R.nAsk = idx;
      }
      let want = c.skill || plan[idx] || R.def; if (want !== 'expression' && !KIND[want]) want = R.def;
      const sayOK = !!c.adult && idx > 0 && R.said !== idx - 1;   // read-aloud: never first, never twice in a row
      let it;
      if (want === 'expression') { R.steps[idx] = { expr: true }; it = exprItem(c, sayOK); }
      else {
        const step = R.steps[idx] = pickStep(R, idx, want, plan, c), b = R.board[step.sq];
        /* about one in three with a grown-up; a single word only once she has met it (before today, or by hopping on it this round) */
        const read = sayOK && b.sk !== 'match' && (b.pre !== 'w' || b.met || b.n > 0) && c.rnd(5) < 3;
        it = read ? readItem(R, b, c) : boardItem(R, b, c, idx);
      }
      if (it.say) R.said = idx;
      R.items[idx] = it;
      return it;
    },
    board(it) {
      const sqr = (c, cl, extra) => `<div class="card sw-sq ${cl}" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${esc(c.label)}" style="--sc:${c.color}"><span class="pic"><span class="word">${esc(c.label)}</span></span>${extra}<span class="fnd"></span></div>`;
      if (it.mode === 'expr') return `<div class="sw-board swx-board"><div class="sw-hop swx-hop">${it.cards.map(c => sqr(c, 'sw-x', '')).join('')}</div></div>`;
      /* no numbers on the squares: the order is not a path. A hopped square keeps its word and stays a choice. */
      const sq = (c, i) => sqr(c, `sq${i + 1} k-${c.kind}${c.hop ? ' hopped' : ''}${c.gone ? ' gone' : ''}`, (c.mk ? `<span class="sw-marker${it.toss ? ' toss' : ''}">${marker}</span>` : '') + (c.hop ? '<span class="sw-feet"></span>' : ''));
      return `<div class="sw-board"><div class="sw-hop sw${it.cards.length}">${it.cards.map(sq).join('')}</div></div>`;
    },
    tap(id, api) {
      const it = api.K.item, c = it.cards.find(x => x.id === id), e = api.el(id);
      if (!c || !e || e.classList.contains('gone')) return;
      if (c.ok) api.right(e, it.right(c));
      else api.wrong(e, it.wrong(c), { pic: c.label });   // the tapped WORD, so was/saw mix-ups can be read from the log
    },
    check(it, lv) {
      if (it.say) return;
      if (it.cards.filter(c => c.ok).length !== 1) return 'right answers';
      if (new Set(it.cards.map(c => c.label)).size !== it.cards.length) return 'the same word twice';
      if (it.cards.filter(c => !c.gone).length < 3) return 'fewer than three choices';
      if (it.mode === 'board' && it.cards.filter(c => !c.gone && (!c.hop || c.ok)).length < 3) return 'fewer than three open squares';
    },
    dbg: { build, study, choose, sound, firstSound, lists: { BW, PP, PR, G1, G2, G3, PHR, SEN, EXS }, RANK, NEAR, SOUND, KIND },
  });
})(window.LG = window.LG || {});

/* Words & Letters: a trail of Ollie's Adventure Map (js/trail.js). Ages 3 to 6. Getting ready to read, in a gentle order:
   hearing the first sound of a word, words that start the same, letters and their sounds, first letters, rhymes, clapping the
   parts of a word, last sounds, putting sounds together, the letters inside a word, reading short words, word families, review.
   Every step is a WEEK of five days (learn it, practise, a new way, mix it up, show what you know); every week has at least
   three ways of asking of its own, and days 4 and 5 bring back earlier weeks. Checked by tools/t-map-words.js.
   Pictures: img/map/w_<word>.webp, one object each, made with tools/map-art/words.json.
   Sounds are the recorded speech sounds (ph_*), never letter names. Words are spoken from the clips the other games already have
   (name_*, wb_w_*, rw_*); only seven words are new. A picture a child could fairly call something else (cap or hat, hen or chicken)
   is never a wrong card when that other name would make it right, and Ollie names the pictures whenever the name matters.
   Saying it aloud: with a grown-up alongside (c.adult, the "with a grown-up" setting) the say_* skills ask her to SAY a sound or a word and the
   grown-up taps the tick or "try again" (LG.kit.sayItem). Without a grown-up the very same skill makes a tap question of the same week instead
   (see sayOr), so a day has the same number of questions either way.
   The stop sounds b, d, g, p, t, k are easy to mix up and hard to say: after day 1 of a week (c.easy) every skill that picks a sound or a letter
   picks them more often (heavy()), and fs_twin and lt_twin ask about the pairs themselves (bear or pear? b or d?). */
(function (LG) {
  const A = LG.aq, PACK = () => LG.audioPack || {};
  const NEW = {
    /* words with no clip yet */
    w_bib: 'bib', w_egg: 'egg', w_igloo: 'igloo', w_lion: 'lion', w_quilt: 'quilt', w_violin: 'violin', w_yarn: 'yarn',
    /* first sounds */
    yn_start: 'Does it start with', not_start: 'Which one does not start with', same_q: 'Which one starts like', pair_q: 'Do they start with the same sound?', odd_start: 'Which one starts with a different sound?',
    /* letters */
    lt_same: 'Find the same letter.', lt_hear: 'Which letter says', lt_says: 'Does this letter say', lt_pic: 'Which one starts with this letter?', lt_first: 'Which letter does it start with?', lt_fit: 'Does it start with this letter?',
    /* clapping the parts of a word */
    syl_more: 'Which word has more claps?', syl_q: 'How many claps?', syl_pick1: 'Which word has one clap?', syl_pick2: 'Which word has two claps?', syl_pick3: 'Which word has three claps?',
    clap1: 'One clap.', clap2: 'Two claps.', clap3: 'Three claps.',
    /* last sounds, putting sounds together */
    yn_end: 'Does it end with', lt_end: 'Which letter does it end with?', bl_q: 'What word is it?', bl_yn: 'Is it this picture?',
    /* the letters in a word, reading */
    miss_q: 'Which letter is missing?', rd_pic: 'Read the word. Which picture is it?', rd_word: 'Which word goes with the picture?', rd_hear: 'Which word says', rd_yn: 'Does the word go with the picture?',
    rd_first: 'Which word starts with', rd_end: 'Which word ends with',
    /* said aloud, with a grown-up alongside */
    say_lt: 'Say the sound of this letter.', say_them: 'Now you say them.',
  };
  const P = (k, t) => ({ k, t }), L = k => P('new_am_words_' + k, NEW[k]);
  const YES = P('fb_yes', 'Yes!'), TRY = P('fb_try', "Let's try another one."), RIGHT = P('rt_right', "That's right!");   // "Yes!" after tapping the No card would muddle: those get "That's right!"
  const STARTS = P('fb_starts', 'starts with'), ENDS = P('fb_ends', 'ends with'), TAP_START = P('tap_start', 'Tap the picture that starts with'), TAP_END = P('tap_end', 'Tap the picture that ends with');
  const L_START = P('new_sh_listen_start', 'Listen to the start.'), L_END = P('rt_listen_end', 'Listen to the end.'), L_SOUNDS = P('new_sw_sounds', 'Listen to the sounds.');
  const SAYS = P('sw_says', 'That says'), THIS = P('hint3', 'This one.');
  const RH_Q = P('rt_prompt', 'Which one rhymes with'), RHYME = P('rt_rhyme', 'They rhyme!'), DIFF = P('rt_diff', 'Those end differently.'), RH_YN = P('rt_yn_q', 'Do they rhyme?');
  const RH_ODD = P('rt_odd_q', 'Which one does not rhyme?'), RH_ODD_YES = P('rt_odd_yes', "doesn't rhyme with the others!"), RH_WITH = P('rt_rhymes_with', 'rhymes with');
  const HOW = P('new_am_feel_how', 'Listen to Ollie, then tap the picture.');
  const SAY_START = P('new_sh_say_start', 'What sound does it start with? Say the sound.'), SAY_END = P('new_sh_say_end', 'What sound does it end with? Say the sound.'), READ_W = P('new_sw_read_w', 'Read this word out loud.');

  /* ---- the words: word, first sound, last sound, ending (rime), then other first sounds, other last sounds and another ending
     the picture could fairly be given by a child who names it differently ("-" = none). c and k are one sound: k. ---- */
  const W = {};
  ('cat k t at|hat h t at|bat b t at s k|dog d g og p ee|log l g og w,t,s d,k|sun s n un|pig p g ig|wig w g ig h r air|bed b d ed|hen h n en ch,b d|' +
   'map m p ap t,p r|cap k p ap h t at|fan f n an|pan p n an f t ot|fox f ks ox d g|mop m p op b m|top t p op s ee|pot p t ot - n an|jam j m am - r,ee ar|bag b g ag - k|' +
   'bib b b ib|pin p n in s,k p|zip z p ip - r|bell b l ell|sock s k ock|lock l k ock p|moon m n oon|spoon s n oon|key k ee ee|cake k k ake b|snake s k ake|' +
   'goat g t oat sh p|boat b t oat sh p|coat k t oat j|mouse m s ouse r t at|house h s ouse - m|ring r ng ing|egg e g eg|nest n t est e,b z,s|vest v t est s,sh r|' +
   'chair ch r air s t|bear b r air|pear p r air|igloo i oo oo h|kite k t ite|lion l n ion|quilt k t ilt b|umbrella u uh ella|violin v n olin g,f r|yarn y n arn b,w,s l,ng|jar j r ar g,b s,m')
    .split('|').forEach(r => { const [w, f, e, rime, af, ae, ar] = r.split(' '), list = s => (s && s !== '-' ? s.split(',') : []); W[w] = { f, e, r: rime, af: list(af), ae: list(ae), ar: ar || '' }; });
  const ALL = Object.keys(W);
  const VOWEL = {}; Object.entries({ a: 'at ap an am ag', o: 'og op ox ot ock', i: 'ig ib in ip ing ilt olin', e: 'ed en ell eg est ella', u: 'un', oo: 'oon oo', ee: 'ee', ay: 'ake', oh: 'oat', ow: 'ouse', air: 'air', ie: 'ite ion', ar: 'ar arn' }).forEach(([v, rs]) => rs.split(' ').forEach(r => { VOWEL[r] = v; }));
  const vow = w => VOWEL[W[w].r];
  /* the short words a child can sound out letter by letter */
  const CVC = 'cat hat bat dog log sun pig wig bed hen map cap fan pan fox mop top pot jam bag bib pin zip'.split(' ');
  const pair = list => (a, b) => list.some(p => p.includes(a) && p.includes(b) && a !== b);
  const closePic = pair([['hat', 'cap'], ['pot', 'pan'], ['jam', 'jar']]);   // pictures that look like each other's word
  const closeRhyme = pair([['hen', 'pin'], ['pin', 'violin'], ['ring', 'pin']]);   // near rhymes: never offered as "does not rhyme"

  /* longer words for clapping: their pictures were painted for the other trails (img/map/m_*, d_*) and their names are already recorded.
     They are only ever used where Ollie says the word. "lion" and "flower" are left out: some people say them in one clap. */
  const LONG2 = 'igloo apple cupcake monkey rainbow feather'.split(' '), LONG3 = 'violin umbrella banana butterfly'.split(' ');
  const BORROWED = { apple: 'm_apple', cupcake: 'm_cupcake', banana: 'm_banana', butterfly: 'm_butterfly', monkey: 'd_monkey', rainbow: 'd_rainbow', feather: 'd_feather' };
  const picId = w => BORROWED[w] || 'w_' + w, syl = w => (LONG2.includes(w) ? 2 : LONG3.includes(w) ? 3 : 1);

  /* ---- speech ---- */
  const word = w => { const a = PACK(); for (const p of ['name_', 'wb_w_', 'rw_']) if (a[p + w]) return P(p + w, w); return L('w_' + w); };
  const slow = w => (PACK()['stretch_' + w] ? P('stretch_' + w, w) : word(w));   // the word with its first sound brought out, where there is such a clip
  const ph = s => P('ph_' + s, s);   // a bare speech sound: only ever a recording (js/audio.js never gives it to the device voice)
  const sndOf = l => (l === 'c' ? 'k' : l), lph = l => ph(sndOf(l));   // the sound a letter makes
  const sounds = w => w.split('').map(lph);
  const PHS = 'm s f b p t h d k g l r n j w v y z ch e i u'.split(' '), ENDPH = 't g n p d k s l m b'.split(' ');
  const startsWith = w => (PHS.includes(W[w].f) ? [word(w), STARTS, ph(W[w].f)] : [word(w)]);
  const endsWith = w => (ENDPH.includes(W[w].e) ? [word(w), ENDS, ph(W[w].e)] : [word(w)]);
  const clap = w => [word(w), L('clap' + syl(w))];
  const num = n => P('num_' + n, String(n));

  /* ---- the cards and the big picture above them ---- */
  const img = (w, style) => `<img class="aq-img" src="img/map/${picId(w)}.webp" alt="" draggable="false"${style ? ` style="${style}"` : ''}>`;
  const big = (t, size) => `<span class="aq-phrase" style="font-size:${size};line-height:1.1;letter-spacing:.05em;padding:0 2vmin;white-space:nowrap">${t}</span>`;
  const sLetter = l => big(l, 'min(26vmin,30vw)'), sWord = w => big(w, 'min(20vmin,17vw)'), sPic = w => img(w), sTwo = (a, b) => img(a, 'max-width:46%') + img(b, 'max-width:46%');
  const sPicAnd = (w, t) => img(w, 'max-width:44%') + t;
  const cPic = (w, ok) => ({ id: w, w, label: w, ok: !!ok, cls: 'aq-card', html: A.img(picId(w), w), hear: [word(w)], say: word(w) });
  const cWord = (w, ok) => ({ id: w, w, label: w, ok: !!ok, cls: 'aq-card aq-say', html: `<span class="aq-phrase" style="font-size:min(30cqw,46cqh);letter-spacing:.05em;padding:0;white-space:nowrap">${w}</span>`, say: word(w) });
  const cLetter = (l, ok, hear) => ({ id: 'l_' + l, l, label: 'the letter ' + l, ok: !!ok, cls: 'aq-card aq-say', html: `<span class="aq-phrase" style="font-size:min(56cqw,64cqh);line-height:1;padding:0">${l}</span>`, hear: hear ? [lph(l)] : null, say: lph(l) });
  const cNum = (n, ok) => ({ id: 'n' + n, n, label: n + (n === 1 ? ' clap' : ' claps'), ok: !!ok, cls: 'aq-card aq-say', html: `<span class="aq-phrase" style="font-size:min(44cqw,50cqh);line-height:1;padding:0">${n}</span><span class="aq-word" aria-hidden="true">${'&#9679; '.repeat(n).trim()}</span>`, hear: [num(n)], say: num(n) });
  const yesNo = yes => [{ id: 'yes', label: 'yes', ok: !!yes, cls: 'aq-card', html: LG.art.pic('thumbup') }, { id: 'no', label: 'no', ok: !yes, cls: 'aq-card', html: LG.art.pic('thumbdown') }];
  const ASK = '<span class="aq-ask">?</span>';

  /* one question. o: key, type, cards, stage (html above the cards), prompt, caption, names (the first hint names the pictures),
     clue + clueCap (second hint, one wrong card goes away), show + showCap (third hint), yes + yesCap, no(card) + noCap */
  function Q(o) {
    const ok = o.cards.find(x => x.ok);
    const it = { key: o.key, type: o.type, answer: ok.id, cards: o.cards, cls: (o.stage ? 'aq aq-scene n' : 'aq n') + o.cards.length, meta: o.meta || {},
      caption: o.caption, prompt: o.prompt, target: ASK,
      hint2: (o.clue || []).concat(o.prompt), hint2Caption: o.clueCap || o.caption, hint2Drop: true,
      hint3: o.show, hint3Caption: (o.showCap || 'This one!') + ' Can you tap it?',
      right: () => ({ caption: o.yesCap || 'Yes!', parts: o.yes }),
      wrong: cd => ({ caption: o.noCap || "Let's try another one.", parts: o.no(o.cards.find(x => x.id === cd.id) || cd) }) };
    if (o.names) { it.hint1 = o.cards.map(x => x.say).concat(o.prompt); it.hint1Caption = o.cards.map(x => x.label).join(', ') + '. ' + o.caption; }
    if (o.stage) it.board = t => `<div class="aq-board"><div class="aq-stage" style="gap:3vmin">${o.stage}</div><div class="cards">${t.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`;
    return it;
  }
  /* n things from a list that pass ok(x); with same(a, b), no two of them are alike */
  const some = (c, list, n, ok, same) => { const out = []; for (const x of c.shuffle(list)) { if (out.length >= n) break; if (ok(x) && !(same && out.some(y => same(x, y)))) out.push(x); } return out; };
  const coin = c => c.rnd(2) === 0;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---- the stop sounds come up more often ----
     heavy(list, of): the list with every item whose sound of(x) is a stop sound repeated (at least twice; a sound with few items gets more, up to
     "top" in all), so a pick from it lands on b, d, g, p, t, k clearly more often. Only ever used to pick ONE thing (A.fresh, c.pick), never for
     the wrong cards. Day 1 of a week (c.easy) picks from the plain list: the stop sounds are pressed once the idea has been met. */
  const STOP = 'b d g p t k'.split(' '), isStop = s => STOP.includes(s);
  const heavy = (list, of, top) => { const n = {}; list.forEach(x => { n[of(x)] = (n[of(x)] || 0) + 1; });
    return list.flatMap(x => Array(isStop(of(x)) ? Math.max(2, Math.ceil((top || 4) / n[of(x)])) : 1).fill(x)); };
  const pool = (c, plain, hv) => (c.easy ? plain : hv);
  const VOICED = [['b', 'p'], ['d', 't'], ['g', 'k']];   // the same sound with and without the voice: the pairs that are mixed up
  const voicePair = (a, b) => VOICED.some(p => p.includes(a) && p.includes(b) && a !== b);

  /* ---- said aloud (LG.kit.sayItem): nothing to tap for the child; the grown-up taps the tick or "try again".
     o: key, type, meta, stim (html), caption, prompt, ask (for the grown-up), clue + clueCap, model + modelCap (Ollie says it, "Say it with me!"),
        yes + yesCap, more(step): html shown as well at hint 2 or 3 (swap: in place of what was there) ---- */
  const TIP = s => (isStop(s) ? ' A short, crisp sound with no "uh" after it.' : '');
  const sayPic = w => img(w, 'flex:none;width:min(34vh,38vw);height:min(34vh,38vw);object-fit:contain;background:#fff;border-radius:3vmin');
  const sayBig = (t, size) => `<span style="font-size:${size};line-height:1.1;letter-spacing:.05em;white-space:nowrap">${t}</span>`;
  function sayQ(o) {
    const right = { caption: o.yesCap || 'Yes!', parts: o.yes }, again = { caption: "Let's listen and try again.", parts: [] }, shown = {};
    const it = LG.kit.sayItem({ key: o.key, target: '', cls: 'aq-sayit', caption: o.caption, prompt: o.prompt, ask: o.ask,
      stim: `<div class="say-stim" style="gap:4vmin">${o.stim}</div>`,
      clue: { caption: o.clueCap, parts: o.clue }, model: { caption: o.modelCap + ' Say it with me!', parts: o.model }, right, again,
      onHint: n => { const e = typeof document !== 'undefined' && document.querySelector ? document.querySelector('.say-stim') : null, h = o.more && !shown[n] && o.more(n);
        if (e && h) { shown[n] = 1; if (o.swap) e.innerHTML = h; else e.insertAdjacentHTML('beforeend', h); } } });
    return Object.assign(it, { type: o.type, meta: o.meta || {}, more: o.more || null, right: () => right, wrong: () => again });
  }
  /* a say_* skill: said aloud with a grown-up alongside; without one, the tap question "tap" of the same week (its key goes under this skill's name,
     and what was asked lately is read the same way, so the tap question still never comes twice in a row) */
  const sayOr = (id, say, tap) => c => { if (c.adult) return say(c);
    const pre = id + ':', it = tap(Object.assign({}, c, { recent: (c.recent || []).map(k => (k.startsWith(pre) ? k.slice(pre.length) : k)) })); it.key = pre + it.key; return it; };

  /* ================= first sounds ================= */
  /* pictures a child names without help, by first sound (the only ones that are ever the answer to find by its sound) */
  const SURE_F = 'moon mouse mop map sun sock fan fox bed bell bear boat bat bag bib pig pear pan pot hat house cat key kite cake dog goat lion ring nest jam zip'.split(' ');
  /* words Ollie names out loud: any word that starts with one plain sound */
  const NAMED_F = ALL.filter(w => !['chair', 'quilt', 'egg', 'igloo', 'umbrella'].includes(w));
  const badF = (w, s) => W[w].f === s || W[w].af.includes(s);   // w starts with s, or might be called something that does
  const twins = s => NAMED_F.filter(w => W[w].f === s);
  const sameRime = (a, b) => W[a].r === W[b].r;
  const fOf = w => W[w].f, SURE_F_H = heavy(SURE_F, fOf), NAMED_F_H = heavy(NAMED_F, fOf);
  const SND = 'm s f b p t h d k g l n r'.split(' '), SND_H = heavy(SND, s => s, 3);   // the sound of a "no" question

  const fsPick = c => { const a = A.fresh(c, pool(c, SURE_F, SURE_F_H), 'fs_pick:'), s = W[a].f, wrong = some(c, ALL, c.easy ? 1 : 2, w => !badF(w, s));
    return Q({ key: 'fs_pick:' + a, type: 'fs_pick', meta: { sound: s }, cards: c.shuffle([cPic(a, 1)].concat(wrong.map(w => cPic(w)))), names: true,
      prompt: [TAP_START, ph(s)], caption: 'Tap the picture that starts with this sound.', clue: [L_START], clueCap: 'Listen to the start.',
      show: [THIS, slow(a), STARTS, ph(s)], showCap: cap(a) + '.', yes: [YES, slow(a), STARTS, ph(s)], yesCap: `Yes! ${cap(a)}.`, no: cd => startsWith(cd.w).concat(TRY) }); };
  const fsYn = c => { const w = A.fresh(c, pool(c, NAMED_F, NAMED_F_H), 'fs_yn:'), yes = coin(c), s = yes ? W[w].f : c.pick(pool(c, SND, SND_H).filter(x => !badF(w, x)));
    return Q({ key: 'fs_yn:' + w, type: 'fs_yn', meta: { word: w, sound: s }, cards: yesNo(yes), stage: sPic(w),
      prompt: [word(w), L('yn_start'), ph(s)], caption: `${cap(w)}. Does it start with this sound?`, clue: [L_START, slow(w)], clueCap: 'Listen to the start.',
      show: startsWith(w), showCap: cap(w) + '.', yes: [yes ? YES : RIGHT].concat(startsWith(w)), yesCap: yes ? 'Yes!' : "That's right!", no: () => [L_START, slow(w), TRY], noCap: 'Listen to the start.' }); };
  const PAIR_S = 'm s f b p h k'.split(' '), PAIR_S_H = heavy(PAIR_S, s => s, 3);   // sounds that two sure pictures start with
  const sureOf = s => SURE_F.filter(w => W[w].f === s);
  const fsNot = c => { const odd = A.fresh(c, pool(c, SURE_F, SURE_F_H), 'fs_not:'), s = c.pick(pool(c, PAIR_S, PAIR_S_H).filter(x => !badF(odd, x))), two = c.shuffle(sureOf(s)).slice(0, 2);
    return Q({ key: 'fs_not:' + odd, type: 'fs_not', meta: { sound: s }, cards: c.shuffle([cPic(odd, 1)].concat(two.map(w => cPic(w)))), names: true,
      prompt: [L('not_start'), ph(s)], caption: 'Which one does not start with this sound?', clue: [L_START], clueCap: 'Listen to the start.',
      show: [THIS].concat(startsWith(odd)), showCap: cap(odd) + '.', yes: [YES].concat(startsWith(odd)), yesCap: `Yes! ${cap(odd)}.`, no: cd => startsWith(cd.w).concat(TRY) }); };
  const SAME_F = SURE_F.filter(w => twins(W[w].f).length > 1), SAME_F_H = heavy(SAME_F, fOf);
  const fsSame = c => { const a = A.fresh(c, pool(c, SAME_F, SAME_F_H), 'fs_same:'), s = W[a].f, m = c.pick(twins(s).filter(w => w !== a)), wrong = some(c, ALL, 2, w => !badF(w, s) && !sameRime(w, m));
    return Q({ key: 'fs_same:' + a, type: 'fs_same', meta: { model: m }, cards: c.shuffle([cPic(a, 1)].concat(wrong.map(w => cPic(w)))), stage: sPic(m), names: true,
      prompt: [L('same_q'), word(m)], caption: `Which one starts like ${m}?`, clue: [L_START, slow(m)], clueCap: 'Listen to the start.',
      show: startsWith(m).concat(startsWith(a)), showCap: `${cap(m)}, ${a}.`, yes: [YES].concat(startsWith(m), startsWith(a)), yesCap: `Yes! ${cap(m)}, ${a}.`, no: cd => startsWith(cd.w).concat(TRY) }); };
  const fsPair = c => { const a = A.fresh(c, pool(c, NAMED_F, NAMED_F_H), 'fs_pair:'), mates = twins(W[a].f).filter(w => w !== a), yes = mates.length > 0 && coin(c);
    const b = yes ? c.pick(mates) : c.pick(NAMED_F.filter(w => !badF(w, W[a].f) && !badF(a, W[w].f) && !sameRime(a, w)));
    return Q({ key: 'fs_pair:' + a, type: 'fs_pair', meta: { a, b }, cards: yesNo(yes), stage: sTwo(a, b),
      prompt: [word(a), word(b), L('pair_q')], caption: `${cap(a)}, ${b}. Do they start with the same sound?`, clue: [L_START, slow(a), slow(b)], clueCap: 'Listen to the start.',
      show: startsWith(a).concat(startsWith(b)), showCap: `${cap(a)}, ${b}.`, yes: [yes ? YES : RIGHT].concat(startsWith(a), startsWith(b)), yesCap: yes ? 'Yes! They start the same.' : "That's right! They start with different sounds.",
      no: () => [L_START, slow(a), slow(b), TRY], noCap: 'Listen to the start.' }); };
  const fsOdd = c => { const odd = A.fresh(c, pool(c, SURE_F, SURE_F_H), 'fs_odd:'), s = c.pick(pool(c, PAIR_S, PAIR_S_H).filter(x => !badF(odd, x) && sureOf(x).filter(w => !badF(w, W[odd].f)).length > 1)), two = c.shuffle(sureOf(s).filter(w => !badF(w, W[odd].f))).slice(0, 2);
    const cards = c.shuffle([cPic(odd, 1)].concat(two.map(w => cPic(w))));
    return Q({ key: 'fs_odd:' + odd, type: 'fs_odd', meta: { sound: s }, cards,
      prompt: cards.map(x => x.say).concat(L('odd_start')), caption: `${cap(cards.map(x => x.w).join(', '))}. Which one starts with a different sound?`, clue: [L_START], clueCap: 'Listen to the start.',
      show: [THIS].concat(startsWith(odd)), showCap: cap(odd) + '.', yes: [YES].concat(startsWith(odd), startsWith(two[0]), startsWith(two[1])), yesCap: `Yes! ${cap(odd)} starts differently.`, no: cd => startsWith(cd.w).concat(TRY) }); };
  /* bear or pear? Two pictures whose first sounds are one of the pairs that get mixed up (b and p, d and t, g and k). Ollie names both, then asks for
     one sound. Never a picture that could fairly be called something starting with the other sound. The pairs that differ in nothing else (bear and
     pear, goat and coat) come most often, and the three pairs of sounds each get a fair share although b and p have by far the most pictures. */
  const TWINS = VOICED.flatMap(([x, y]) => twins(x).flatMap(a => twins(y).filter(b => !badF(a, y) && !badF(b, x) && !closePic(a, b)).flatMap(b =>
    Array(sameRime(a, b) ? 6 : x === 'b' ? 1 : x === 'g' ? 4 : 12).fill([a + '>' + b, b + '>' + a]).flat())));
  const fsTwin = c => { const key = A.fresh(c, TWINS, 'fs_twin:'), [a, b] = key.split('>'), s = W[a].f, cards = c.shuffle([cPic(a, 1), cPic(b)]);
    return Q({ key: 'fs_twin:' + key, type: 'fs_twin', meta: { sound: s, other: W[b].f }, cards,
      prompt: cards.map(x => x.say).concat(TAP_START, ph(s)), caption: `${cap(cards[0].w)}, ${cards[1].w}. Tap the picture that starts with this sound.`, clue: [L_START], clueCap: 'Listen to the start.',
      show: [THIS, slow(a), STARTS, ph(s)], showCap: cap(a) + '.', yes: [YES].concat(startsWith(a), startsWith(b)), yesCap: `Yes! ${cap(a)}.`, no: cd => startsWith(cd.w).concat(TRY) }); };
  /* said aloud: the first sound of a pictured word */
  const sayFirst = sayOr('say_first', c => { const w = A.fresh(c, pool(c, NAMED_F, NAMED_F_H), 'say_first:'), s = W[w].f;
    return sayQ({ key: 'say_first:' + w, type: 'say_first', meta: { word: w, sound: s }, stim: sayPic(w),
      prompt: [word(w), SAY_START], caption: `${cap(w)}. What sound does it start with? Say the sound.`, ask: `Grown-up: did you hear /${s}/, the first sound of "${w}"? The sound, not the letter name.${TIP(s)}`,
      clue: [L_START, slow(w)], clueCap: 'Listen to the start.', model: startsWith(w), modelCap: cap(w) + '.', yes: [YES].concat(startsWith(w)) }); }, fsYn);

  /* ================= letters and their sounds ================= */
  const LET1 = 'm s f t p n b h d l g r'.split(' ');   // the first letters met (week 3)
  const LETC = 'm s f t p n b h d l g r c k j w v y z'.split(' ');   // every letter a picture word starts with
  /* letters too alike in shape or in sound to be offered as right and wrong together */
  const CONF = { b: 'dpqh', d: 'bpqt', p: 'bqdt', m: 'nw', n: 'mhur', h: 'nb', r: 'n', i: 'ljey', l: 'ij', j: 'ig', u: 'nvo', v: 'wyuf', w: 'vm', y: 'v', f: 'tvs', t: 'fdp', a: 'oe', o: 'acu', c: 'oekgsq', e: 'cia', g: 'qkjc', k: 'gcxq', s: 'zfcx', z: 's', x: 'ks' };
  const alike = (a, b) => a === b || sndOf(a) === sndOf(b) || (CONF[a] || '').includes(b) || (CONF[b] || '').includes(a);
  const letters = (c, l, from, n, ok) => some(c, from, n, x => !alike(x, l) && (!ok || ok(x)));
  const LET1_H = heavy(LET1, sndOf, 3);
  const ltSame = c => { const l = A.fresh(c, pool(c, LET1, LET1_H), 'lt_same:'), cards = c.shuffle([cLetter(l, 1, 1)].concat(letters(c, l, LET1, 2).map(x => cLetter(x, 0, 1))));
    return Q({ key: 'lt_same:' + l, type: 'lt_same', meta: { letter: l }, cards, stage: sLetter(l),
      prompt: [L('lt_same')], caption: 'Find the same letter.', show: [THIS, SAYS, lph(l)], yes: [YES, SAYS, lph(l)], yesCap: 'Yes! The same letter.', no: cd => [SAYS, lph(cd.l), TRY] }); };
  const hearLetter = (id, from, wrongOf, hv) => c => { const l = A.fresh(c, pool(c, from, hv || from), id + ':'), wrong = wrongOf ? wrongOf(l) : letters(c, l, from, c.easy ? 1 : 2);
    return Q({ key: id + ':' + l, type: id, meta: { letter: l }, cards: c.shuffle([cLetter(l, 1)].concat(wrong.map(x => cLetter(x)))),
      prompt: [L('lt_hear'), lph(l)], caption: 'Which letter says this sound?', show: [THIS, SAYS, lph(l)], yes: [YES, SAYS, lph(l)], yesCap: 'Yes!', no: cd => [SAYS, lph(cd.l), TRY] }); };
  const ltHear = hearLetter('lt_hear', LET1, null, LET1_H);
  const ltSays = c => { const l = A.fresh(c, pool(c, LET1, LET1_H), 'lt_says:'), yes = coin(c), s = yes ? l : c.pick(pool(c, LET1, LET1_H).filter(x => !alike(x, l)));
    return Q({ key: 'lt_says:' + l, type: 'lt_says', meta: { letter: l, sound: s }, cards: yesNo(yes), stage: sLetter(l),
      prompt: [L('lt_says'), lph(s)], caption: 'Does this letter say this sound?', show: [SAYS, lph(l)], showCap: 'Listen.', yes: [yes ? YES : RIGHT, SAYS, lph(l)], yesCap: yes ? 'Yes!' : "That's right!", no: () => [SAYS, lph(l), TRY] }); };
  const ltPic = c => { const a = A.fresh(c, pool(c, SURE_F, SURE_F_H), 'lt_pic:'), s = W[a].f, wrong = some(c, ALL, 2, w => !badF(w, s));
    return Q({ key: 'lt_pic:' + a, type: 'lt_pic', meta: { letter: a[0] }, cards: c.shuffle([cPic(a, 1)].concat(wrong.map(w => cPic(w)))), stage: sLetter(a[0]), names: true,
      prompt: [L('lt_pic')], caption: 'Which one starts with this letter?', clue: [SAYS, ph(s)], clueCap: 'Listen to the sound of the letter.',
      show: [THIS, slow(a), STARTS, ph(s)], showCap: cap(a) + '.', yes: [YES, slow(a), STARTS, ph(s)], yesCap: `Yes! ${cap(a)}.`, no: cd => startsWith(cd.w).concat(TRY) }); };
  const firstLetters = (c, w, n) => letters(c, w[0], LETC, n, x => !badF(w, sndOf(x)));
  const ltFirst = c => { const w = A.fresh(c, pool(c, NAMED_F, NAMED_F_H), 'lt_first:'), l = w[0];
    return Q({ key: 'lt_first:' + w, type: 'lt_first', meta: { word: w }, cards: c.shuffle([cLetter(l, 1, 1)].concat(firstLetters(c, w, 2).map(x => cLetter(x, 0, 1)))), stage: sPic(w),
      prompt: [word(w), L('lt_first')], caption: `${cap(w)}. Which letter does it start with?`, clue: [L_START, slow(w)], clueCap: 'Listen to the start.',
      show: startsWith(w), showCap: cap(w) + '.', yes: [YES].concat(startsWith(w)), yesCap: `Yes! ${cap(w)} starts with ${l}.`, no: cd => [SAYS, lph(cd.l), TRY] }); };
  const ltFit = c => { const w = A.fresh(c, pool(c, NAMED_F, NAMED_F_H), 'lt_fit:'), yes = coin(c), l = yes ? w[0] : firstLetters(c, w, 1)[0];
    return Q({ key: 'lt_fit:' + w, type: 'lt_fit', meta: { word: w, letter: l }, cards: yesNo(yes), stage: sPicAnd(w, sLetter(l)),
      prompt: [word(w), L('lt_fit')], caption: `${cap(w)}. Does it start with this letter?`, clue: [SAYS, lph(l)], clueCap: 'Listen to the sound of the letter.',
      show: startsWith(w), showCap: cap(w) + '.', yes: [yes ? YES : RIGHT].concat(startsWith(w)), yesCap: yes ? 'Yes!' : `That's right! ${cap(w)} starts with ${w[0]}.`, no: () => [L_START, slow(w), TRY], noCap: 'Listen to the start.' }); };
  /* b or d? Two letters that are mixed up, by their look (b and d, b and p) or by their sound (b and p, d and t, g and k, g and c): Ollie says one sound.
     Everywhere else such letters are never offered against each other; here telling them apart is the whole question. */
  const LT_TWINS = ['bd', 'bp', 'dt', 'gk', 'gc'].flatMap(p => [p[0] + '>' + p[1], p[1] + '>' + p[0]]);
  const ltTwin = c => { const key = A.fresh(c, LT_TWINS, 'lt_twin:'), [l, o] = key.split('>');
    return Q({ key: 'lt_twin:' + key, type: 'lt_twin', meta: { letter: l, other: o }, cards: c.shuffle([cLetter(l, 1), cLetter(o)]),
      prompt: [L('lt_hear'), lph(l)], caption: 'Which letter says this sound?', show: [THIS, SAYS, lph(l)], yes: [YES, SAYS, lph(l)], yesCap: 'Yes!', no: cd => [SAYS, lph(cd.l), TRY] }); };
  /* said aloud: the sound of a letter. The clue brings a picture that starts with it. */
  const sayLetter = sayOr('say_letter', c => { const l = A.fresh(c, pool(c, LET1, LET1_H), 'say_letter:'), s = sndOf(l), w = c.pick(NAMED_F.filter(x => x[0] === l && W[x].f === s));
    return sayQ({ key: 'say_letter:' + l, type: 'say_letter', meta: { letter: l, word: w }, stim: sayBig(l, 'min(30vmin,34vw)'), more: n => (n === 2 ? sayPic(w) : ''),
      prompt: [L('say_lt')], caption: 'Say the sound of this letter.', ask: `Grown-up: did you hear /${s}/? The sound, not the letter name.${TIP(s)}`,
      clue: [word(w), L_START, slow(w)], clueCap: `${cap(w)} starts with this letter. Listen to the start.`, model: [SAYS, lph(l)], modelCap: 'Listen.', yes: [YES, SAYS, lph(l)] }); }, ltSays);

  /* ================= rhymes ================= */
  const FAM = {}; ALL.forEach(w => { (FAM[W[w].r] = FAM[W[w].r] || []).push(w); });
  const famOf = (list) => { const f = {}; list.forEach(w => { (f[W[w].r] = f[W[w].r] || []).push(w); }); return Object.values(f).filter(x => x.length > 1); };
  const pairsOf = fams => fams.flatMap(f => f.flatMap(a => f.filter(b => b !== a).map(b => a + '>' + b)));   // "cat>hat": which one rhymes with cat? hat
  const duosOf = fams => fams.flatMap(f => f.flatMap((a, i) => f.slice(i + 1).map(b => a + '+' + b)));
  const RH_PAIRS = pairsOf(famOf(ALL)), RH_DUOS = duosOf(famOf(ALL)), RH_WORDS = famOf(ALL).flat();
  /* d is clearly not a rhyme of t: another vowel, not a near rhyme, and no other name for either picture that would rhyme */
  const canRhyme = (a, b) => sameRime(a, b) || closeRhyme(a, b) || W[a].ar === W[b].r || W[b].ar === W[a].r;
  const noRhyme = (d, t) => d !== t && vow(d) !== vow(t) && !canRhyme(d, t);
  const rhPick = c => { const [t, a] = A.fresh(c, RH_PAIRS, 'rh_pick:').split('>'), wrong = some(c, ALL, 2, w => noRhyme(w, t), canRhyme);
    return Q({ key: 'rh_pick:' + t + '>' + a, type: 'rh_pick', meta: { word: t }, cards: c.shuffle([cPic(a, 1)].concat(wrong.map(w => cPic(w)))), stage: sPic(t), names: true,
      prompt: [RH_Q, word(t)], caption: `Which one rhymes with ${t}?`, clue: [L_END, word(t)], clueCap: 'Listen to the end.',
      show: [word(t), word(a), RHYME], showCap: `${cap(t)}, ${a}. They rhyme!`, yes: [YES, word(t), word(a), RHYME], yesCap: `Yes! ${cap(t)}, ${a}. They rhyme!`, no: cd => [word(t), word(cd.w), DIFF, TRY], noCap: 'Those end differently.' }); };
  const rhYn = c => { const a = A.fresh(c, RH_WORDS, 'rh_yn:'), yes = coin(c), b = yes ? c.pick(FAM[W[a].r].filter(w => w !== a)) : c.pick(ALL.filter(w => noRhyme(w, a)));
    return Q({ key: 'rh_yn:' + a, type: 'rh_yn', meta: { a, b }, cards: yesNo(yes), stage: sTwo(a, b),
      prompt: [word(a), word(b), RH_YN], caption: `${cap(a)}, ${b}. Do they rhyme?`, clue: [L_END], clueCap: 'Listen to the end.',
      show: [word(a), word(b), yes ? RHYME : DIFF], showCap: `${cap(a)}, ${b}.`, yes: [yes ? YES : RIGHT, word(a), word(b), yes ? RHYME : DIFF], yesCap: yes ? 'Yes! They rhyme!' : "That's right! Those end differently.",
      no: () => [L_END, word(a), word(b), TRY], noCap: 'Listen to the end.' }); };
  const oddOne = (id, duos, pool, card) => c => { const [a, b] = A.fresh(c, duos, id + ':').split('+'), odd = c.pick(pool.filter(w => noRhyme(w, a) && noRhyme(w, b)));
    const cards = c.shuffle([card(odd, 1), card(a), card(b)]);
    return Q({ key: id + ':' + a + '+' + b, type: id, meta: { odd }, cards,
      prompt: cards.map(x => x.say).concat(RH_ODD), caption: `${cap(cards.map(x => x.w).join(', '))}. Which one does not rhyme?`, clue: [L_END], clueCap: 'Listen to the end.',
      show: [word(a), word(b), RHYME], showCap: `${cap(a)}, ${b}. They rhyme!`, yes: [YES, word(odd), RH_ODD_YES, word(a), word(b), RHYME], yesCap: `Yes! ${cap(odd)} does not rhyme.`,
      no: cd => [word(cd.w), RH_WITH, word(cd.w === a ? b : a), TRY], noCap: 'Those two rhyme.' }); };
  const rhOdd = oddOne('rh_odd', RH_DUOS, ALL, cPic);
  /* said aloud: two words that rhyme. Ollie says them, she says them after him. Pairs that start with a stop sound come more often, and most of all
     the ones that differ in nothing but the voice (bear and pear, goat and coat). */
  const SAY_DUOS = RH_DUOS.flatMap(d => { const [a, b] = d.split('+'); return Array(voicePair(W[a].f, W[b].f) ? 4 : isStop(W[a].f) || isStop(W[b].f) ? 2 : 1).fill(d); });
  const sayRhyme = sayOr('say_rhyme', c => { const duo = A.fresh(c, SAY_DUOS, 'say_rhyme:'), [a, b] = c.shuffle(duo.split('+'));
    return sayQ({ key: 'say_rhyme:' + duo, type: 'say_rhyme', meta: { a, b }, stim: sayPic(a) + sayPic(b),
      prompt: [word(a), word(b), RHYME, L('say_them')], caption: `${cap(a)}, ${b}. They rhyme! Now you say them.`, ask: `Grown-up: did you hear both words, "${a}" and "${b}"? Listen for the first sound of each.`,
      clue: [L_END, word(a), word(b)], clueCap: 'Listen to the end.', model: [word(a), word(b)], modelCap: `${cap(a)}, ${b}.`, yes: [YES, word(a), word(b), RHYME], yesCap: 'Yes! They rhyme!' }); }, rhYn);

  /* ================= clapping the parts of a word (Ollie always says the word: the count depends on its name) ================= */
  const SHORT = 'cat dog sun pig bed fox moon cake goat house bear ring egg key kite bell sock hat'.split(' ');
  /* a word from one of the lists, turn and turn about, never one asked a moment ago while another is left */
  const freshOf = (c, lists, pre) => { const r = new Set(c.recent || []); for (const l of c.shuffle(lists)) { const ok = l.filter(x => !r.has(pre + x)); if (ok.length) return c.pick(ok); } return c.pick(c.pick(lists)); };
  const sylLong = c => { const key = A.fresh(c, LONG2.concat(LONG3).flatMap(l => SHORT.map(s => l + '+' + s)), 'syl_long:'), [l, s] = key.split('+'), cards = c.shuffle([cPic(l, 1), cPic(s)]);
    return Q({ key: 'syl_long:' + key, type: 'syl_long', meta: {}, cards,
      prompt: [L('syl_more')].concat(cards.map(x => x.say)), caption: `Which word has more claps? ${cap(cards[0].w)}, ${cards[1].w}.`, show: clap(l), showCap: cap(l) + '.', yes: [YES].concat(clap(l)), yesCap: `Yes! ${cap(l)} has ${syl(l)} claps.`, no: cd => clap(cd.w).concat(TRY), noCap: `${cap(s)} has one clap.` }); };
  const sylCount = c => { const w = freshOf(c, [SHORT, LONG2, LONG3], 'syl_count:'), n = syl(w);
    return Q({ key: 'syl_count:' + w, type: 'syl_count', meta: { word: w }, cards: [1, 2, 3].map(k => cNum(k, k === n)), stage: sPic(w),
      prompt: [word(w), L('syl_q')], caption: `${cap(w)}. How many claps?`, show: clap(w), showCap: cap(w) + '.', yes: [YES].concat(clap(w)), yesCap: `Yes! ${cap(w)} has ${n} ${n === 1 ? 'clap' : 'claps'}.`, no: cd => [num(cd.n), TRY] }); };
  const sylPick = c => { const a = freshOf(c, [SHORT, LONG2, LONG3], 'syl_pick:'), n = syl(a), cards = c.shuffle([SHORT, LONG2, LONG3].map((l, i) => (i + 1 === n ? cPic(a, 1) : cPic(c.pick(l)))));
    return Q({ key: 'syl_pick:' + a, type: 'syl_pick', meta: { n }, cards,
      prompt: [L('syl_pick' + n)].concat(cards.map(x => x.say)), caption: `Which word has ${n === 1 ? 'one clap' : n === 2 ? 'two claps' : 'three claps'}? ${cap(cards.map(x => x.w).join(', '))}.`,
      show: clap(a), showCap: cap(a) + '.', yes: [YES].concat(clap(a)), yesCap: `Yes! ${cap(a)}.`, no: cd => clap(cd.w).concat(TRY) }); };

  /* ================= last sounds ================= */
  const SURE_E = 'cat hat goat kite boat nest dog pig bag egg sun fan moon lion spoon map mop bed sock cake snake mouse house bell'.split(' ');
  const NAMED_E = ALL.filter(w => ENDPH.includes(W[w].e));
  const badE = (w, s) => W[w].e === s || W[w].ae.includes(s) || (W[w].e === 'ks' && 'ks'.includes(s)) || (W[w].e === 'ng' && 'ng'.includes(s));
  const eOf = w => W[w].e, SURE_E_H = heavy(SURE_E, eOf), NAMED_E_H = heavy(NAMED_E, eOf), END_S = 't g n p d k s l m'.split(' '), END_H = heavy(END_S, s => s, 3);
  const CVC_F = heavy(CVC, w => sndOf(w[0])), CVC_E = heavy(CVC, w => sndOf(w[2]));   // the short words, by first and by last letter
  const endPick = c => { const a = A.fresh(c, pool(c, SURE_E, SURE_E_H), 'end_pick:'), s = W[a].e, wrong = some(c, ALL, c.easy ? 1 : 2, w => !badE(w, s));
    return Q({ key: 'end_pick:' + a, type: 'end_pick', meta: { sound: s }, cards: c.shuffle([cPic(a, 1)].concat(wrong.map(w => cPic(w)))), names: true,
      prompt: [TAP_END, ph(s)], caption: 'Tap the picture that ends with this sound.', clue: [L_END], clueCap: 'Listen to the end.',
      show: [THIS].concat(endsWith(a)), showCap: cap(a) + '.', yes: [YES].concat(endsWith(a)), yesCap: `Yes! ${cap(a)}.`, no: cd => endsWith(cd.w).concat(TRY) }); };
  const endYn = c => { const w = A.fresh(c, pool(c, NAMED_E, NAMED_E_H), 'end_yn:'), yes = coin(c), s = yes ? W[w].e : c.pick(pool(c, END_S, END_H).filter(x => !badE(w, x)));
    return Q({ key: 'end_yn:' + w, type: 'end_yn', meta: { word: w, sound: s }, cards: yesNo(yes), stage: sPic(w),
      prompt: [word(w), L('yn_end'), ph(s)], caption: `${cap(w)}. Does it end with this sound?`, clue: [L_END, word(w)], clueCap: 'Listen to the end.',
      show: endsWith(w), showCap: cap(w) + '.', yes: [yes ? YES : RIGHT].concat(endsWith(w)), yesCap: yes ? 'Yes!' : "That's right!", no: () => [L_END, word(w), TRY], noCap: 'Listen to the end.' }); };
  const LETE = 't g n p d m b x s l f'.split(' ');
  const lastLetters = (c, w, n) => letters(c, w[2], LETE, n, x => !badE(w, sndOf(x)));
  const endLetter = c => { const w = A.fresh(c, pool(c, CVC, CVC_E), 'end_letter:'), l = w[2];
    return Q({ key: 'end_letter:' + w, type: 'end_letter', meta: { word: w }, cards: c.shuffle([cLetter(l, 1, 1)].concat(lastLetters(c, w, 2).map(x => cLetter(x, 0, 1)))), stage: sPic(w),
      prompt: [word(w), L('lt_end')], caption: `${cap(w)}. Which letter does it end with?`, clue: [L_END, word(w)], clueCap: 'Listen to the end.',
      show: [word(w), ENDS, lph(l)], showCap: cap(w) + '.', yes: [YES, word(w), ENDS, lph(l)], yesCap: `Yes! ${cap(w)} ends with ${l}.`, no: cd => [SAYS, lph(cd.l), TRY] }); };
  /* said aloud: the last sound of a pictured word */
  const sayLast = sayOr('say_last', c => { const w = A.fresh(c, pool(c, NAMED_E, NAMED_E_H), 'say_last:'), s = W[w].e;
    return sayQ({ key: 'say_last:' + w, type: 'say_last', meta: { word: w, sound: s }, stim: sayPic(w),
      prompt: [word(w), SAY_END], caption: `${cap(w)}. What sound does it end with? Say the sound.`, ask: `Grown-up: did you hear /${s}/, the last sound of "${w}"? The sound, not the letter name.${TIP(s)}`,
      clue: [L_END, word(w)], clueCap: 'Listen to the end.', model: endsWith(w), modelCap: cap(w) + '.', yes: [YES].concat(endsWith(w)) }); }, endYn);

  /* ================= putting sounds together ================= */
  const others = (c, w, n, ok) => some(c, CVC, n, x => x !== w && !closePic(x, w) && (!ok || ok(x)));
  const blend = (id, tiles) => c => { const w = A.fresh(c, CVC, id + ':'), wrong = others(c, w, c.easy ? 1 : 2, tiles ? null : x => x[0] !== w[0]);
    return Q({ key: id + ':' + w, type: id, meta: { word: w }, cards: c.shuffle([cPic(w, 1)].concat(wrong.map(x => cPic(x)))), stage: tiles ? sWord(w.split('').join(' ')) : '', names: true,
      prompt: [L_SOUNDS].concat(sounds(w), L('bl_q')), caption: 'Listen to the sounds. What word is it?',
      show: sounds(w).concat(word(w)), showCap: cap(w) + '.', yes: [YES].concat(sounds(w), word(w)), yesCap: `Yes! ${cap(w)}.`, no: cd => [word(cd.w), TRY] }); };
  const blPick = blend('bl_pick', false), blTiles = blend('bl_tiles', true);
  const blYn = c => { const w = A.fresh(c, CVC, 'bl_yn:'), yes = coin(c), s = yes ? w : others(c, w, 1, x => x[0] !== w[0] && W[x].r !== W[w].r)[0];
    return Q({ key: 'bl_yn:' + w, type: 'bl_yn', meta: { word: w, said: s }, cards: yesNo(yes), stage: sPic(w),
      prompt: [L_SOUNDS].concat(sounds(s), L('bl_yn')), caption: 'Listen to the sounds. Is it this picture?', clue: [word(w)], clueCap: `This is a ${w}.`,
      show: sounds(s).concat(word(s)), showCap: 'Listen.', yes: [yes ? YES : RIGHT].concat(sounds(s), word(s)), yesCap: yes ? `Yes! ${cap(w)}.` : `That's right! The sounds make ${s}.`, no: () => sounds(s).concat(word(s), TRY) }); };
  /* said aloud: Ollie gives the three sounds, she says the word. Nothing to look at but three dots; the clue shows the letters, the model the picture. */
  const sayBlend = sayOr('say_blend', c => { const w = A.fresh(c, CVC, 'say_blend:');
    return sayQ({ key: 'say_blend:' + w, type: 'say_blend', meta: { word: w }, stim: sayBig('&#9679; &#9679; &#9679;', 'min(14vmin,13vw)'), swap: true,
      more: n => (n === 2 ? sayBig(w.split('').join(' '), 'min(22vmin,19vw)') : n === 3 ? sayPic(w) + sayBig(w, 'min(22vmin,19vw)') : ''),
      prompt: [L_SOUNDS].concat(sounds(w), L('bl_q')), caption: 'Listen to the sounds. What word is it? Say the word.', ask: `Grown-up: did you hear the word "${w}"?`,
      clue: [L_SOUNDS].concat(sounds(w)), clueCap: 'Look at the letters. Listen to the sounds.', model: sounds(w).concat(word(w)), modelCap: cap(w) + '.', yes: [YES].concat(sounds(w), word(w)), yesCap: `Yes! ${cap(w)}.` }); }, blYn);

  /* ================= the letters in a word ================= */
  const VOW = { a: 'iu', e: 'ou', i: 'ou', o: 'ie', u: 'ie' };   // the two vowels offered beside each one: never the pair that sounds alike (e and i, o and u)
  const vwHear = hearLetter('vw_hear', Object.keys(VOW), l => VOW[l].split(''));
  const gap = (w, i) => w.split('').map((x, k) => (k === i ? '_' : x)).join(' ');
  const missing = (id, i, wrongOf, clue, hv) => c => { const w = A.fresh(c, pool(c, CVC, hv || CVC), id + ':'), l = w[i];
    return Q({ key: id + ':' + w, type: id, meta: { word: w }, cards: c.shuffle([cLetter(l, 1, 1)].concat(wrongOf(c, w).map(x => cLetter(x, 0, 1)))), stage: sPicAnd(w, sWord(gap(w, i))),
      prompt: [word(w), L('miss_q')], caption: `${cap(w)}. Which letter is missing?`, clue: clue(w), clueCap: 'Listen.',
      show: sounds(w).concat(word(w)), showCap: cap(w) + '.', yes: [YES].concat(sounds(w), word(w)), yesCap: `Yes! ${cap(w)}.`, no: cd => [SAYS, lph(cd.l), TRY] }); };
  const rdMiss = missing('rd_miss', 0, (c, w) => firstLetters(c, w, 2), w => [L_START, slow(w)], CVC_F);
  const rdLast = missing('rd_last', 2, (c, w) => lastLetters(c, w, 2), w => [L_END, word(w)], CVC_E);
  const rdMid = missing('rd_mid', 1, (c, w) => VOW[w[1]].split(''), w => [L_SOUNDS].concat(sounds(w)));

  /* ================= reading short words ================= */
  const rdPic = c => { const w = A.fresh(c, CVC, 'rd_pic:'), wrong = others(c, w, 2, x => x[0] !== w[0]);
    return Q({ key: 'rd_pic:' + w, type: 'rd_pic', meta: { word: w }, cards: c.shuffle([cPic(w, 1)].concat(wrong.map(x => cPic(x)))), stage: sWord(w),
      prompt: [L('rd_pic')], caption: 'Read the word. Which picture is it?', clue: [L_SOUNDS].concat(sounds(w)), clueCap: 'Listen to the sounds.',
      show: sounds(w).concat(word(w)), showCap: cap(w) + '.', yes: [YES, SAYS, word(w)], yesCap: `Yes! That says ${w}.`, no: cd => [word(cd.w), TRY] }); };
  const readWord = (id, stage, prompt, caption, clue) => c => { const w = A.fresh(c, CVC, id + ':'), wrong = others(c, w, 2, x => x[0] !== w[0]);
    return Q({ key: id + ':' + w, type: id, meta: { word: w }, cards: c.shuffle([cWord(w, 1)].concat(wrong.map(x => cWord(x)))), stage: stage(w),
      prompt: prompt(w), caption, clue: clue(w), clueCap: 'Listen.',
      show: sounds(w).concat(word(w)), showCap: cap(w) + '.', yes: [YES].concat(sounds(w), word(w)), yesCap: `Yes! ${cap(w)}.`, no: cd => [SAYS, word(cd.w), TRY] }); };
  const rdWord = readWord('rd_word', sPic, () => [L('rd_word')], 'Which word goes with the picture?', w => [word(w)]);
  const rdHear = readWord('rd_hear', () => '', w => [L('rd_hear'), word(w)], 'Which word is it? Listen.', w => [L_START, slow(w)]);
  const blWord = readWord('bl_word', () => '', w => [L_SOUNDS].concat(sounds(w), L('bl_q')), 'Listen to the sounds. What word is it?', () => []);
  /* said aloud: a short word is read out. The clue is its sounds one by one; the model brings its picture. */
  const sayRead = sayOr('say_read', c => { const w = A.fresh(c, pool(c, CVC, CVC_F), 'say_read:');
    return sayQ({ key: 'say_read:' + w, type: 'say_read', meta: { word: w }, stim: sayBig(w, 'min(26vmin,22vw)'), more: n => (n === 3 ? sayPic(w) : ''),
      prompt: [READ_W], caption: 'Read this word out loud.', ask: `Grown-up: was the word read correctly? It is "${w}".`,
      clue: [L_SOUNDS].concat(sounds(w)), clueCap: 'Listen to the sounds.', model: sounds(w).concat(word(w)), modelCap: cap(w) + '.', yes: [YES, SAYS, word(w)], yesCap: `Yes! That says ${w}.` }); }, rdPic);
  const CVC_FAMS = famOf(CVC), RD_PAIRS = pairsOf(CVC_FAMS);
  const rdFam = c => { const [t, a] = A.fresh(c, RD_PAIRS, 'rd_fam:').split('>'), wrong = some(c, CVC, 2, w => noRhyme(w, t), canRhyme);
    return Q({ key: 'rd_fam:' + t + '>' + a, type: 'rd_fam', meta: { word: t }, cards: c.shuffle([cWord(a, 1)].concat(wrong.map(x => cWord(x)))), stage: sWord(t),
      prompt: [RH_Q, word(t)], caption: `Which word rhymes with ${t}?`, clue: [L_END, word(t)], clueCap: 'Look at the end of the word. Listen to the end.',
      show: [word(t), word(a), RHYME], showCap: `${cap(t)}, ${a}. They rhyme!`, yes: [YES, word(t), word(a), RHYME], yesCap: `Yes! ${cap(t)}, ${a}. They rhyme!`, no: cd => [word(t), word(cd.w), DIFF, TRY], noCap: 'Those end differently.' }); };
  const rdYn = c => { const w = A.fresh(c, CVC, 'rd_yn:'), yes = coin(c), s = yes ? w : others(c, w, 1, x => x[0] !== w[0])[0];
    return Q({ key: 'rd_yn:' + w, type: 'rd_yn', meta: { word: w, shown: s }, cards: yesNo(yes), stage: sPicAnd(w, sWord(s)),
      prompt: [L('rd_yn')], caption: 'Does the word go with the picture?', clue: [L_SOUNDS].concat(sounds(s)), clueCap: 'Listen to the sounds of the word.',
      show: [SAYS, word(s)], showCap: `That says ${s}.`, yes: [yes ? YES : RIGHT, SAYS, word(s)], yesCap: yes ? `Yes! That says ${s}.` : `That's right! That says ${s}.`, no: () => [SAYS, word(s), TRY], noCap: `That says ${s}.` }); };
  const rdOdd = oddOne('rd_odd', duosOf(CVC_FAMS), CVC, cWord);
  const wordBy = (id, line, at, tell) => { const from = CVC.filter(w => w !== 'fox'), hv = heavy(from, x => sndOf(x[at])); return c => { const w = A.fresh(c, pool(c, from, hv), id + ':'), wrong = some(c, from, 2, x => x[at] !== w[at], (x, y) => x[at] === y[at]);
    return Q({ key: id + ':' + w, type: id, meta: { sound: sndOf(w[at]) }, cards: c.shuffle([cWord(w, 1)].concat(wrong.map(x => cWord(x)))),
      prompt: [L(line), lph(w[at])], caption: at ? 'Which word ends with this sound?' : 'Which word starts with this sound?',
      show: [THIS, word(w), tell, lph(w[at])], showCap: cap(w) + '.', yes: [YES, word(w), tell, lph(w[at])], yesCap: `Yes! ${cap(w)}.`, no: cd => [word(cd.w), tell, lph(cd.w[at]), TRY] }); }; };
  const rdFirst = wordBy('rd_first', 'rd_first', 0, STARTS), rdEnd = wordBy('rd_end', 'rd_end', 2, ENDS);

  const SK = [
    { id: 'fs_pick', label: 'Finding a picture by its first sound', make: fsPick },
    { id: 'fs_yn', label: 'Does the word start with this sound?', make: fsYn },
    { id: 'fs_not', label: 'Which word does not start with the sound', make: fsNot },
    { id: 'fs_same', label: 'Words that start like another word', make: fsSame },
    { id: 'fs_pair', label: 'Do two words start the same?', make: fsPair },
    { id: 'fs_odd', label: 'The word that starts differently', make: fsOdd },
    { id: 'lt_same', label: 'Finding the same letter', make: ltSame },
    { id: 'lt_hear', label: 'The letter for a sound', make: ltHear },
    { id: 'lt_says', label: 'Does the letter say this sound?', make: ltSays },
    { id: 'lt_pic', label: 'A picture for a letter', make: ltPic },
    { id: 'lt_first', label: 'The first letter of a word', make: ltFirst },
    { id: 'lt_fit', label: 'Does the word start with this letter?', make: ltFit },
    { id: 'rh_pick', label: 'Finding a rhyme', make: rhPick },
    { id: 'rh_yn', label: 'Do two words rhyme?', make: rhYn },
    { id: 'rh_odd', label: 'The word that does not rhyme', make: rhOdd },
    { id: 'syl_long', label: 'Which word has more claps', make: sylLong },
    { id: 'syl_count', label: 'Counting the claps in a word', make: sylCount },
    { id: 'syl_pick', label: 'Finding a word by its claps', make: sylPick },
    { id: 'end_pick', label: 'Finding a picture by its last sound', make: endPick },
    { id: 'end_yn', label: 'Does the word end with this sound?', make: endYn },
    { id: 'end_letter', label: 'The last letter of a word', make: endLetter },
    { id: 'bl_pick', label: 'Putting three sounds together', make: blPick },
    { id: 'bl_yn', label: 'Do the sounds make this word?', make: blYn },
    { id: 'bl_tiles', label: 'Sounding out with the letters in view', make: blTiles },
    { id: 'vw_hear', label: 'The letters a, e, i, o, u and their sounds', make: vwHear },
    { id: 'rd_miss', label: 'The missing first letter', make: rdMiss },
    { id: 'rd_last', label: 'The missing last letter', make: rdLast },
    { id: 'rd_mid', label: 'The missing middle letter', make: rdMid },
    { id: 'rd_pic', label: 'Reading a word and finding its picture', make: rdPic },
    { id: 'rd_word', label: 'Finding the word for a picture', make: rdWord },
    { id: 'rd_hear', label: 'Finding a word that is said', make: rdHear },
    { id: 'rd_fam', label: 'Words in the same family', make: rdFam },
    { id: 'rd_yn', label: 'Does the word go with the picture?', make: rdYn },
    { id: 'rd_odd', label: 'The written word that does not rhyme', make: rdOdd },
    { id: 'bl_word', label: 'Sounds put together into a written word', make: blWord },
    { id: 'rd_first', label: 'A written word by its first sound', make: rdFirst },
    { id: 'rd_end', label: 'A written word by its last sound', make: rdEnd },
    /* the sounds that get mixed up, side by side */
    { id: 'fs_twin', label: 'Sounds that are mixed up: bear or pear?', make: fsTwin },
    { id: 'lt_twin', label: 'Letters that are mixed up: b or d?', make: ltTwin },
    /* said aloud with a grown-up alongside. Without one each asks a tap question of the week that teaches it instead (sayOr):
       say_first fs_yn, say_letter lt_says, say_rhyme rh_yn, say_last end_yn, say_blend bl_yn, say_read rd_pic */
    { id: 'say_first', label: 'Saying the first sound of a word (with a grown-up)', make: sayFirst },
    { id: 'say_letter', label: 'Saying the sound of a letter (with a grown-up)', make: sayLetter },
    { id: 'say_rhyme', label: 'Saying two words that rhyme (with a grown-up)', make: sayRhyme },
    { id: 'say_last', label: 'Saying the last sound of a word (with a grown-up)', make: sayLast },
    { id: 'say_blend', label: 'Putting sounds together and saying the word (with a grown-up)', make: sayBlend },
    { id: 'say_read', label: 'Reading a word out loud (with a grown-up)', make: sayRead },
  ];
  A.game({ id: 'amw', how: HOW, level: 'K', skills: SK, newLines: NEW });

  /* the weeks: [title, what Ollie says, lesson picture, five days]; a day is 2 or 3 stops; a stop: [game, level, skills, questions, kind].
     A say_* skill is never the first skill of a stop (a round does not open with it), never next to another one, never in a stop with its own
     tap question, and never on day 1. */
  const stop = kind => (skills, n) => ['amw', 'K', skills.split(' '), n, kind];
  const hear = stop('hear'), abc = stop('abc'), read = stop('read');
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.words = { id: 'words', name: 'Words & Letters', sub: 'Ages 3 to 6', icon: 'ic_words', col: '#4d96ff', per: 4,
    lands: [['Sound Meadow', '#3fc46a'], ['Rhyme River', '#2ec4b6'], ['Reading Hill', '#ff9f43']],
    kinds: { hear: ['Listen', '#3fc46a', 'w_bell'], abc: ['Letters', '#4d96ff', 'ic_words'], read: ['Words', '#ff9f43', 'w_map'] },
    steps: [
      ['First sounds', 'Every word starts with a sound. Moon starts with mmm. Sun starts with sss. Listen for the first sound!', 'w_moon', [
        [hear('fs_pick', 5), hear('fs_yn', 5)],
        [hear('fs_pick say_first', 6), hear('fs_yn', 5)],
        [hear('fs_not fs_twin', 5), hear('fs_pick say_first', 6)],
        [hear('fs_pick fs_not', 6), hear('fs_twin say_first', 5)],
        [hear('fs_pick say_first', 4), hear('fs_yn fs_twin', 4), hear('fs_not', 4)]]],
      ['Same start', 'Some words start with the same sound. Moon and mouse both start with mmm. Listen for words that start the same.', 'w_mouse', [
        [hear('fs_same', 5), hear('fs_pair', 5)],
        [hear('fs_same', 6), hear('fs_pair', 5)],
        [hear('fs_odd', 5), hear('fs_same fs_pair', 6)],
        [hear('fs_same fs_odd', 6), hear('fs_twin fs_not say_first', 6)],
        [hear('fs_same fs_pair', 4), hear('fs_odd', 4), hear('fs_pick say_first', 4)]]],
      ['Letters make sounds', "Letters are shapes that stand for sounds. Every letter has a sound of its own. Let's meet some letters!", 'ic_words', [
        [abc('lt_same', 5), abc('lt_hear', 5)],
        [abc('lt_hear', 6), abc('lt_same', 5)],
        [abc('lt_says', 5), abc('lt_hear lt_same say_letter', 6)],
        [abc('lt_hear say_letter', 6), hear('fs_pick fs_odd', 6)],
        [abc('lt_hear say_letter', 4), abc('lt_says lt_same', 4), hear('fs_same fs_twin', 4)]]],
      ['First letters', 'A word starts with a letter. Sock starts with the letter that says sss. Look for the first letter!', 'w_sock', [
        [abc('lt_pic', 5), abc('lt_first', 5)],
        [abc('lt_first lt_twin', 6), abc('lt_pic', 5)],
        [abc('lt_fit', 5), abc('lt_pic lt_first', 6)],
        [abc('lt_first lt_fit', 6), abc('lt_hear say_letter', 3), hear('fs_odd fs_not', 3)],
        [abc('lt_pic lt_first', 4), abc('lt_fit lt_twin', 4), hear('fs_twin say_first', 4)]]],
      ['Rhyming words', 'Rhyming words sound the same at the end. Cat, hat. Dog, log. They rhyme!', 'w_cat', [
        [hear('rh_pick', 5), hear('rh_yn', 5)],
        [hear('rh_pick', 6), hear('rh_yn', 5)],
        [hear('rh_odd', 5), hear('rh_pick say_rhyme', 6)],
        [hear('rh_pick rh_odd say_rhyme', 6), abc('lt_first lt_twin', 6)],
        [hear('rh_pick say_rhyme', 4), hear('rh_odd', 4), abc('lt_fit say_letter', 4)]]],
      ['Clap the word', 'We can clap the parts of a word. Cat has one clap. Monkey has two claps. Umbrella has three claps!', 'w_umbrella', [
        [hear('syl_long', 5), hear('syl_count', 5)],
        [hear('syl_count', 6), hear('syl_long', 5)],
        [hear('syl_pick', 5), hear('syl_count syl_long', 6)],
        [hear('syl_count syl_pick', 6), hear('rh_pick rh_odd say_rhyme', 6)],
        [hear('syl_long syl_count', 4), hear('syl_pick', 4), hear('fs_twin say_rhyme', 4)]]],
      ['Last sounds', 'Words have a last sound too. Sun ends with nnn. Moon ends with nnn too. Listen to the end of the word!', 'w_sun', [
        [hear('end_pick', 5), hear('end_yn', 5)],
        [hear('end_pick say_last', 6), hear('end_yn', 5)],
        [abc('end_letter', 5), hear('end_pick say_last', 6)],
        [hear('end_pick say_last', 3), abc('end_letter', 3), hear('rh_pick syl_count', 6)],
        [hear('end_pick say_last', 4), abc('end_letter', 4), abc('lt_twin rh_odd', 4)]]],
      ['Blend the sounds', 'We can put sounds together to make a word. Fff, aaa, nnn. Fan! Listen to the sounds and put them together.', 'w_fan', [
        [hear('bl_pick', 5), hear('bl_yn', 5)],
        [hear('bl_pick say_blend', 6), hear('bl_yn', 5)],
        [abc('bl_tiles', 5), hear('bl_pick say_blend', 6)],
        [hear('bl_pick say_blend', 3), abc('bl_tiles', 3), hear('end_pick say_last fs_twin', 6)],
        [hear('bl_pick say_blend', 4), abc('bl_tiles', 4), abc('end_letter lt_first', 4)]]],
      ['Build a word', "Words are made of letters, and each letter says its sound. The letters a, e, i, o and u like to sit in the middle. Let's find the missing letter!", 'w_pig', [
        [abc('vw_hear', 5), read('rd_miss', 5)],
        [read('rd_last', 5), read('rd_miss', 3), abc('vw_hear', 3)],
        [read('rd_mid', 6), read('rd_miss rd_last', 5)],
        [read('rd_miss rd_last rd_mid', 6), hear('bl_pick say_blend', 3), abc('end_letter', 3)],
        [read('rd_miss rd_last', 4), read('rd_mid', 4), abc('bl_tiles say_letter', 4)]]],
      ['Read a word', 'Look at the letters. Say each sound, then put the sounds together. That is reading!', 'w_bed', [
        [read('rd_pic', 5), read('rd_hear', 5)],
        [read('rd_pic', 6), read('rd_hear say_read', 5)],
        [read('rd_word', 5), read('rd_hear say_read', 6)],
        [read('rd_word say_read', 6), read('rd_mid rd_miss', 3), abc('bl_tiles', 3)],
        [read('rd_hear say_read', 4), read('rd_word', 4), read('rd_last rd_mid', 4)]]],
      ['Word families', 'Some words have the same ending. Cat, hat and bat all end with at. They are a word family, and they rhyme!', 'w_hat', [
        [read('rd_fam', 5), read('rd_yn', 5)],
        [read('rd_fam', 6), read('rd_yn', 5)],
        [read('rd_odd', 5), read('rd_fam rd_yn', 6)],
        [read('rd_fam rd_odd', 6), read('rd_word say_read', 3), hear('rh_pick say_rhyme', 3)],
        [read('rd_fam rd_yn', 4), read('rd_odd', 4), read('rd_hear say_read', 4)]]],
      ['Big review', "You know sounds, letters, rhymes and words! Let's play a little of everything.", 'w_kite', [
        [read('bl_word', 5), read('rd_first', 5)],
        [read('bl_word', 5), read('rd_first', 6)],
        [read('rd_end', 5), read('bl_word rd_first', 6)],
        [hear('fs_twin say_first rh_pick say_rhyme', 4), hear('syl_count say_last end_pick say_blend', 4), abc('lt_twin say_letter', 4)],
        [read('bl_word rd_first rd_end', 4), read('rd_miss rd_mid rd_word say_read', 4), read('rd_fam rd_yn rd_hear rd_odd', 4)]]],
    ] };
})(window.LG = window.LG || {});

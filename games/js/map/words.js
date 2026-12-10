/* Words & Letters: a trail of Ollie's Adventure Map (js/trail.js). Ages 3 to 6. Getting ready to read, in a gentle order:
   hearing the first sound of a word, words that start the same, letters and their sounds, first letters, rhymes, clapping the
   parts of a word, last sounds, putting sounds together, the letters inside a word, reading short words, word families, review;
   then on toward early reading (weeks 13 to 24): short vowels, more words to read, the sounds in a word, sh ch th, two sounds at the start,
   big and small letters, words we see a lot (two weeks), reading a sentence, making a sentence, who what where, stories in order.
   Hands-on questions (LG.aq.sort and LG.aq.order): sorting pictures, letters and words into two bins, and putting letters, words and story
   pictures in order, from week 1 on (fs_sort, lt_sort, lt_bin, rh_sort, syl_sort, end_sort, rd_build, fam_sort ... st_order).
   Every step is a WEEK of five days (learn it, practise, a new way, mix it up, show what you know); every week has at least
   three ways of asking of its own, and days 4 and 5 bring back earlier weeks. Checked by tools/t-map-words.js.
   Pictures: img/map/w_<word>.webp, one object each, made with tools/map-art/words.json (and some painted for the other trails: BORROWED).
   Sounds are the recorded speech sounds (ph_*), never letter names. Words are spoken from the clips the other games already have
   (name_*, wb_w_*, rw_*, and the sight words sw_w_*); only nine words are new. A picture a child could fairly call something else (cap or hat, hen or chicken)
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
    /* sorting and putting in order (hands-on) */
    all_in: 'Every one is in the right place!', fs_sort: 'Put each picture with the one that starts the same.', lt_sort: 'Put each letter with the same letter.',
    lt_bin: 'Put each picture with its first letter.', rh_sort: 'Sort them. Which ones rhyme with', syl_sort: 'Put each one with its number of claps.',
    end_sort: 'Put each picture with the one that ends the same.', build_q: 'Put the letters in order to make', fam_sort: 'Put each word in its word family.',
    /* the later weeks: more words with no clip yet */
    w_cheese: 'cheese', w_thread: 'thread',
    /* short vowels, sounds in a word */
    vw_mid: 'Which one has this sound in the middle?', vw_sort: 'Put each picture with its middle sound.', l_mid: 'Listen to the middle.', say_mid: 'What sound is in the middle? Say the sound.',
    sg_q: 'How many sounds?', snd2: 'Two sounds.', snd3: 'Three sounds.', snd4: 'Four sounds.', sg_where: 'Where do you hear', say_seg: 'Say each sound in the word.',
    /* sh, ch, th and two sounds at the start */
    two_q: 'Which letters does it start with?', snd_sort: 'Put each picture with the sound it starts with.', say_two: 'What two sounds does it start with? Say them.',
    /* big and small letters */
    cap_q: 'Find the small letter for this big letter.', cap_sort: 'Put each letter, big or small, in its box.',
    /* words we see a lot, phrases and sentences */
    sw_same: 'Find the same word.', sw_build: 'Make this word with the letters.', sw_tap: 'Tap the word', look_l: 'Look at each letter.',
    ph_pic: 'Read it. Which picture goes with it?', ph_yn: 'Does it go with the picture?', ph_gap: 'Which word is missing?', say_rd: 'Read it out loud.',
    sn_hear: 'Listen. Put the words in order.', sn_order: 'Put the words in order.', sn_pick: 'Which one tells about the picture?',
    /* who, what, where; stories */
    say_ans: 'Say the answer.', st_order: 'Put the pictures in order: first, next, last.', st_next: 'What happens next?', st_first: 'What happened first?',
    say_story: 'Tell the story: first, next, last.', st_seed: 'A seed, then a sprout, then a plant.', st_egg: 'An egg, then it cracks, then a chick!',
    st_ice: 'Ice cream, then it melts, then a puddle!', st_banana: 'A banana, then it is peeled, then it is cut up.', st_apple: 'An apple, then a bite, then just the core.',
    st_bug: 'A caterpillar, then a cocoon, then a butterfly!',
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
  const BORROWED = { apple: 'm_apple', cupcake: 'm_cupcake', banana: 'm_banana', butterfly: 'm_butterfly', monkey: 'd_monkey', rainbow: 'd_rainbow', feather: 'd_feather',
    /* met in the sorting questions and the later weeks (the XW table below) */
    duck: 'm_duck', donut: 'h_donut', tomato: 'h_tomato', guitar: 'a_guitar', cup: 'm_cup', box: 'm_box', can: 'm_can', shell: 'm_shell', fish: 'm_fish', chick: 'd_chick', cheese: 'h_cheese',
    star: 'm_star', frog: 'm_frog', tree: 'm_tree', drum: 'a_drum', flower: 'm_flower', bread: 'h_bread', cow: 'd_cow' };
  const picId = w => BORROWED[w] || 'w_' + w, syl = w => (LONG2.includes(w) ? 2 : LONG3.includes(w) ? 3 : 1);

  /* ---- speech ---- */
  /* Words and sounds are heard even when a grown-up has set "Child reads the questions" (hear: true, js/audio.js): in this trail they ARE
     the question (which one starts like it, does it rhyme, which word says it). Only the instruction lines (L) go quiet there. */
  const H = x => Object.assign(x, { hear: true });
  const word = w => { const a = PACK(); for (const p of ['name_', 'wb_w_', 'rw_', 'sw_w_']) if (a[p + w]) return H(P(p + w, w)); return H(L('w_' + w)); };
  const sight = w => H(P('sw_w_' + w.toLowerCase(), w));   // a word we see a lot, from the recorded sight words
  const slow = w => (PACK()['stretch_' + w] ? H(P('stretch_' + w, w)) : word(w));   // the word with its first sound brought out, where there is such a clip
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

  /* ================= hands-on: sorting and putting in order (LG.aq.sort, LG.aq.order) =================
     The tokens are pictures a child names without help, letters, or printed words; where the name of a picture decides the answer and could
     be in doubt, Ollie names them first (syl_sort, sg_sort). A token put in the wrong place bounces back and Ollie says why ("Tent starts with t."). */
  const ALL_IN = L('all_in');
  /* more pictured words, met in the sorting questions and the later weeks: first sound, then the other first sounds a child might give it
     (cup or mug, can or tin, thread or string, bug or ladybug, ship or boat, chick or bird, a duckling or a chick, tree said "chree", drum said "jrum") */
  const XW = {};
  ('duck d ch|donut d|tomato t|tent t|guitar g|cup k m|box b|can k t|bug b l|bus b|pen p|ship sh b|shoe sh|shell sh|fish f|chick ch b|cheese ch|thread th s|star s|frog f|tree t ch|drum d j|flower f|bread b|clock k|flag f|cow k')
    .split('|').forEach(r => { const [w, f, a] = r.split(' '); XW[w] = { f, af: a ? a.split(',') : [] }; });
  const firstOf = w => (W[w] || XW[w]).f, startsAs = (w, s) => firstOf(w) === s || (W[w] || XW[w]).af.includes(s);
  const startsWith2 = w => [word(w), STARTS, ph(firstOf(w))];
  /* a pick that skips what was asked lately, for keys that go on after the thing picked (pre + x + ':' ...) */
  const freshP = (c, list, pre) => { const r = c.recent || [], ok = list.filter(x => !r.some(k => k === pre + x || k.startsWith(pre + x + ':'))); return c.pick(ok.length ? ok : list); };
  const weigh = list => list.flatMap(([p, n]) => Array(n).fill(p)), plainOf = list => list.map(p => p[0]);
  const picTok = (w, says) => ({ id: picId(w), html: A.img(picId(w), w), label: w, says });
  const bigL = t => `<span class="hx-num" style="font-size:min(12vmin,14vh)">${t}</span>`;
  const txtTok = (id, t, says, size) => ({ id, html: `<span class="hx-num" style="font-size:${size || 'min(9vmin,11vh)'};color:var(--ink);white-space:nowrap">${t}</span>`, label: t, says });
  /* an order question with a picture (or a printed word) above the cards: the board gets a third row; it.inner draws it too, so painting keeps it */
  const withStage = (it, html) => { const inner = it.inner; it.inner = () => `<div class="aq-stage" style="min-height:0;gap:2vmin">${html}</div>` + inner();
    it.board = () => `<div class="hx-board hx-order-board n${it.toks.length}" style="grid-template-rows:minmax(0,.9fr) minmax(0,1fr) minmax(0,1.2fr)">${it.inner()}</div>`; return it; };
  /* two bins, one sound (or letter) each: pairs = [['b/p', weight] ...], weighted toward the stop sounds after day 1; bin(s, other) = the group for s */
  const binSort = (id, pairs, ask, clue, bin) => { const plain = plainOf(pairs), hv = weigh(pairs); return c => { const pr = freshP(c, pool(c, plain, hv), id + ':'), [x, y] = pr.split('/'), groups = {};
    [[x, y], [y, x]].forEach(([s, o]) => { const g = bin(s, o); groups[g.key] = g; });
    return A.sort(c, { key: id + ':' + pr, ask, clue: clue[0], clueCap: clue[1], why: [ALL_IN], groups, m: { pair: [x, y] }, desc: `${id}: ${x} or ${y}` }); }; };
  /* four pictures whose names decide the bin: Ollie names them, in the order they lie, before the question */
  const named = it => { const names = it.toks.map(t => word(t.label)); it.prompt = names.concat(it.prompt); it.hint2 = it.prompt.slice(); it.caption = cap(it.toks.map(t => t.label).join(', ')) + '. ' + it.caption; return it; };

  /* first sounds, two bins, each with a picture that starts with its sound (week 1: before the letters) */
  const KEY_F = { b: 'bat', p: 'pig', d: 'dog', t: 'top', g: 'goat', k: 'cat', m: 'moon', s: 'sun', f: 'fan', h: 'house', l: 'lion' };
  const SORT_F = {}; Object.entries({ b: 'bed bag bell boat bear', p: 'pan pot pin pear', d: 'duck donut', t: 'tent tomato', g: 'guitar', k: 'cake kite key coat', m: 'mouse mop map', s: 'sock spoon snake', f: 'fox fish', h: 'hat hen', l: 'lock log' })
    .forEach(([s, ws]) => { SORT_F[s] = ws.split(' '); });
  const fsSort = binSort('fs_sort', [['b/p', 3], ['d/t', 3], ['g/k', 3], ['b/d', 2], ['p/t', 2], ['t/k', 2], ['m/s', 1], ['f/h', 1], ['l/m', 1], ['s/f', 1]], L('fs_sort'), [[L_START], 'Listen to the start.'],
    (s, o) => ({ key: 'starts like ' + KEY_F[s], word: KEY_F[s], pic: picId(KEY_F[s]), name: startsWith2(KEY_F[s]), says: [], items: SORT_F[s].filter(w => !startsAs(w, o)).map(w => picTok(w, startsWith2(w))) }));
  /* letters that look alike: three of each, into the bin of the same letter */
  const ltSort = binSort('lt_sort', [['b/d', 3], ['b/p', 2], ['d/p', 2], ['m/n', 1], ['n/h', 1], ['f/t', 1], ['h/b', 1], ['n/r', 1]], L('lt_sort'), [[], ''],
    s => ({ key: 'the letter ' + s, html: bigL(s), name: [SAYS, lph(s)], says: [], items: [1, 2, 3].map(i => txtTok('l_' + s + i, s, [SAYS, lph(s)], 'min(12vmin,14vh)')) }));
  /* pictures into the bin of their first letter: b or d, b or p ... */
  const BY_L = {}; Object.entries({ b: 'bat bed bag bell boat bear', d: 'dog duck donut', p: 'pig pan pot pin pear', t: 'top tent tomato', g: 'goat guitar', c: 'cat cake coat cup can', m: 'moon mouse mop map', n: 'nest', s: 'sun sock spoon snake', f: 'fan fox', h: 'hat house hen', l: 'lion lock log' })
    .forEach(([l, ws]) => { BY_L[l] = ws.split(' '); });
  const ltBin = binSort('lt_bin', [['b/d', 3], ['b/p', 3], ['d/t', 2], ['g/c', 2], ['p/t', 1], ['m/n', 1], ['s/f', 1], ['h/l', 1]], L('lt_bin'), [[L_START], 'Listen to the start.'],
    (l, o) => ({ key: 'the letter ' + l, html: bigL(l), name: [SAYS, lph(l)], says: [], items: BY_L[l].filter(w => !startsAs(w, sndOf(o))).map(w => picTok(w, startsWith2(w))) }));
  /* last sounds, two bins, each with a picture that ends with its sound */
  const KEY_E = { t: 'hat', g: 'dog', n: 'sun', p: 'map', k: 'sock', s: 'house' };
  const SORT_E = {}; Object.entries({ t: 'cat bat goat boat kite nest', g: 'log pig bag egg', n: 'fan moon spoon lion', p: 'mop top zip', k: 'lock cake snake', s: 'mouse' }).forEach(([s, ws]) => { SORT_E[s] = ws.split(' '); });
  const endSort = binSort('end_sort', [['g/k', 3], ['t/p', 2], ['t/k', 2], ['p/k', 2], ['g/t', 1], ['t/n', 1], ['g/n', 1], ['p/n', 1], ['s/p', 1]], L('end_sort'), [[L_END], 'Listen to the end.'],
    (s, o) => ({ key: 'ends like ' + KEY_E[s], word: KEY_E[s], pic: picId(KEY_E[s]), name: endsWith(KEY_E[s]), says: [], items: SORT_E[s].filter(w => !badE(w, o)).map(w => picTok(w, endsWith(w))) }));
  /* rhymes with the picture, or not: only pictures with one sure name rhyme here (no cap or hat, no mouse or rat) */
  const RH_SURE = 'cat hat bat goat boat chair bear pear cake snake moon spoon nest vest sock lock'.split(' ');
  const rhSort = c => { const t = A.fresh(c, RH_SURE, 'rh_sort:'), no = ALL.filter(w => noRhyme(w, t) && !['quilt', 'umbrella', 'igloo', 'violin', 'chair'].includes(w));
    const tok = (w, yes) => picTok(w, [word(t), word(w), yes ? RHYME : DIFF]);
    const it = A.sort(c, { key: 'rh_sort', ask: [L('rh_sort'), word(t)], cap: `Sort them. Which ones rhyme with ${t}?`, clue: [L_END, word(t)], clueCap: 'Listen to the end.', why: [ALL_IN], m: { word: t },
      groups: { ['rhymes with ' + t]: { html: LG.art.pic('thumbup') + A.img(picId(t), t), name: [word(t)], says: [], items: RH_SURE.filter(w => w !== t && sameRime(w, t)).map(w => tok(w, 1)) },
        'does not rhyme': { html: LG.art.pic('thumbdown'), says: [], items: no.map(w => tok(w, 0)) } } });
    it.key = 'rh_sort:' + t + ':' + it.key.split(':').slice(1).join(':'); return it; };
  /* one clap, two claps or three: four pictures, named first (the number of claps depends on the name) */
  const dotBin = (n, ch) => `<span class="hx-num">${n}</span><span aria-hidden="true" style="font-size:min(4vmin,5vh);color:var(--ink)">${ch.repeat(n)}</span>`;
  const sylSort = c => { const pr = freshP(c, ['1/2', '1/3', '2/3'], 'syl_sort:'), groups = {};
    pr.split('/').map(Number).forEach(n => { groups[['one clap', 'two claps', 'three claps'][n - 1]] = { html: dotBin(n, '&#9679;'), name: [L('clap' + n)], says: [], items: [SHORT, LONG2, LONG3][n - 1].map(w => picTok(w, clap(w))) }; });
    return named(A.sort(c, { key: 'syl_sort:' + pr, ask: L('syl_sort'), why: [ALL_IN], groups, n: 4, m: { claps: pr } })); };
  /* printed words into their word family */
  const famSort = c => { const pr = freshP(c, ['at/an', 'at/ap', 'ap/an', 'og/ig', 'op/og', 'ig/at', 'op/ap', 'an/ig', 'op/ig'], 'fam_sort:'), groups = {};
    pr.split('/').forEach(r => { groups['the ' + r + ' family'] = { html: bigL('-' + r), says: [], items: CVC.filter(w => W[w].r === r).map(w => txtTok('wd_' + w, w, [SAYS, word(w)])) }; });
    return A.sort(c, { key: 'fam_sort:' + pr, ask: L('fam_sort'), clue: [L_END], clueCap: 'Look at the end of each word.', why: [ALL_IN], groups, n: 4, m: { fams: pr } }); };
  /* the letters of a word, put in order: first, next, last. Two of one letter (bib, see, look) may swap. A short word is built from its sounds
     with its picture above; a word we see a lot is copied from the word above. */
  const tilesOf = (w, sw) => { const n = {}; return w.split('').map(l => { n[l] = (n[l] || 0) + 1; return Object.assign(txtTok('l_' + l + (n[l] > 1 ? n[l] : ''), l, sw ? [] : [SAYS, lph(l)], 'min(12vmin,14vh)'), { v: l }); }); };
  const buildWord = (id, list, hv, sw) => c => { const w = A.fresh(c, pool(c, list, hv || list), id + ':');
    const it = A.order(c, { key: id, ask: sw ? [L('sw_build'), sight(w)] : [L('build_q'), word(w)], cap: sw ? 'Make this word with the letters.' : `Put the letters in order to make ${w}.`,
      clue: sw ? [L('look_l')] : [L_SOUNDS].concat(sounds(w)), clueCap: sw ? 'Look at each letter.' : 'Listen to the sounds.', why: sw ? [SAYS, sight(w)] : sounds(w).concat(word(w)), whyCap: sw ? `That says ${w}.` : cap(w) + '.',
      items: tilesOf(w, sw), n: w.length, m: { word: w } });
    it.key = id + ':' + w; return withStage(it, sw ? big(w, 'min(14vmin,16vh)') : A.img(picId(w), w)); };
  const rdBuild = buildWord('rd_build', CVC, CVC_F);

  /* ================= the later weeks: short vowels, more words to read ================= */
  const CVC2 = 'bug bus mop pig pen cup box can sun bed hen'.split(' '), CVC2_H = heavy(CVC2, w => sndOf(w[0]));
  const VW_SURE = 'cat bat map fan bag pig pin zip dog fox mop top box sun bus cup bed pen'.split(' '), VW_SURE_H = heavy(VW_SURE, w => sndOf(w[0]));
  const nearV = (a, b) => ['ei', 'ou'].some(p => p.includes(a) && p.includes(b) && a !== b);   // short vowels that sound alike: never offered against each other
  const vwPick = c => { const a = A.fresh(c, pool(c, VW_SURE, VW_SURE_H), 'vw_pick:'), v = a[1], wrong = some(c, VW_SURE, 2, w => w[1] !== v && !nearV(w[1], v), (x, y) => x[1] === y[1] || nearV(x[1], y[1]));
    return Q({ key: 'vw_pick:' + a, type: 'vw_pick', meta: { sound: v }, cards: c.shuffle([cPic(a, 1)].concat(wrong.map(w => cPic(w)))), names: true,
      prompt: [L('vw_mid'), ph(v)], caption: 'Which one has this sound in the middle?', clue: [L('l_mid')], clueCap: 'Listen to the middle.',
      show: [THIS].concat(sounds(a), word(a)), showCap: cap(a) + '.', yes: [YES].concat(sounds(a), word(a)), yesCap: `Yes! ${cap(a)}.`, no: cd => [word(cd.w)].concat(sounds(cd.w), TRY) }); };
  const vwSort = binSort('vw_sort', [['a/i', 1], ['a/o', 1], ['a/u', 1], ['a/e', 1], ['i/o', 1], ['i/u', 1], ['e/o', 1], ['e/u', 1]], L('vw_sort'), [[L('l_mid')], 'Listen to the middle.'],
    v => ({ key: 'the letter ' + v, html: bigL(v), name: [SAYS, ph(v)], says: [], items: VW_SURE.filter(w => w[1] === v).map(w => picTok(w, [word(w)].concat(sounds(w)))) }));
  /* the word for the picture, among words that differ only in the middle letter (bag, big, bug): every one a real word with its own clip */
  const VW_SETS = { bag: 'big bug', bat: 'bit but', cat: 'cot cut', hat: 'hit hot hut', cap: 'cup', fan: 'fin fun', top: 'tip tap', pot: 'pit pet', dog: 'dig dug', log: 'leg', pin: 'pan pen',
    pan: 'pen pin', bed: 'bad bid bud', pen: 'pin pan', bug: 'bag big', cup: 'cap', map: 'mop', mop: 'map', wig: 'wag', pig: 'peg' };
  const VW_W = Object.keys(VW_SETS), VW_W_H = heavy(VW_W, w => sndOf(w[0]));
  const vwWord = c => { const w = A.fresh(c, pool(c, VW_W, VW_W_H), 'vw_word:'), wrong = c.shuffle(VW_SETS[w].split(' ')).slice(0, c.easy ? 1 : 3);
    return Q({ key: 'vw_word:' + w, type: 'vw_word', meta: { word: w }, cards: c.shuffle([cWord(w, 1)].concat(wrong.map(x => cWord(x)))), stage: sPic(w),
      prompt: [L('rd_word')], caption: 'Which word goes with the picture?', clue: [word(w)], clueCap: `This is a ${w}. Look at the middle letter.`,
      show: sounds(w).concat(word(w)), showCap: cap(w) + '.', yes: [YES].concat(sounds(w), word(w)), yesCap: `Yes! ${cap(w)}.`, no: cd => [SAYS, word(cd.w), TRY] }); };
  const sayVowel = sayOr('say_vowel', c => { const w = A.fresh(c, pool(c, VW_SURE, VW_SURE_H), 'say_vowel:'), v = w[1];
    return sayQ({ key: 'say_vowel:' + w, type: 'say_vowel', meta: { word: w, sound: v }, stim: sayPic(w),
      prompt: [word(w), L('say_mid')], caption: `${cap(w)}. What sound is in the middle? Say the sound.`, ask: `Grown-up: did you hear the short /${v}/ in the middle of "${w}"? The sound, not the letter name.`,
      clue: [L('l_mid'), word(w)], clueCap: 'Listen to the middle.', model: sounds(w).concat(word(w)), modelCap: cap(w) + '.', yes: [YES].concat(sounds(w)) }); }, vwPick);
  /* reading more short words (u and e words with them) */
  const othersIn = (c, list, w, n) => some(c, list, n, x => x !== w && x[0] !== w[0] && !closePic(x, w));
  const rd2Pic = c => { const w = A.fresh(c, pool(c, CVC2, CVC2_H), 'rd2_pic:'), wrong = othersIn(c, CVC2, w, 2);
    return Q({ key: 'rd2_pic:' + w, type: 'rd2_pic', meta: { word: w }, cards: c.shuffle([cPic(w, 1)].concat(wrong.map(x => cPic(x)))), stage: sWord(w),
      prompt: [L('rd_pic')], caption: 'Read the word. Which picture is it?', clue: [L_SOUNDS].concat(sounds(w)), clueCap: 'Listen to the sounds.',
      show: sounds(w).concat(word(w)), showCap: cap(w) + '.', yes: [YES, SAYS, word(w)], yesCap: `Yes! That says ${w}.`, no: cd => [word(cd.w), TRY] }); };
  const rd2Word = c => { const w = A.fresh(c, pool(c, CVC2, CVC2_H), 'rd2_word:'), wrong = othersIn(c, CVC2, w, 2);
    return Q({ key: 'rd2_word:' + w, type: 'rd2_word', meta: { word: w }, cards: c.shuffle([cWord(w, 1)].concat(wrong.map(x => cWord(x)))), stage: sPic(w),
      prompt: [L('rd_word')], caption: 'Which word goes with the picture?', clue: [word(w)], clueCap: 'Listen.',
      show: sounds(w).concat(word(w)), showCap: cap(w) + '.', yes: [YES].concat(sounds(w), word(w)), yesCap: `Yes! ${cap(w)}.`, no: cd => [SAYS, word(cd.w), TRY] }); };
  const rd2Build = buildWord('rd2_build', CVC2, CVC2_H);
  const sayRead2 = sayOr('say_read2', c => { const w = A.fresh(c, pool(c, CVC2, CVC2_H), 'say_read2:');
    return sayQ({ key: 'say_read2:' + w, type: 'say_read2', meta: { word: w }, stim: sayBig(w, 'min(26vmin,22vw)'), more: n => (n === 3 ? sayPic(w) : ''),
      prompt: [READ_W], caption: 'Read this word out loud.', ask: `Grown-up: was the word read correctly? It is "${w}".`,
      clue: [L_SOUNDS].concat(sounds(w)), clueCap: 'Listen to the sounds.', model: sounds(w).concat(word(w)), modelCap: cap(w) + '.', yes: [YES, SAYS, word(w)], yesCap: `Yes! That says ${w}.` }); }, rd2Pic);

  /* ================= the sounds in a word ================= */
  /* the sounds of each word, one by one (a short word's sounds are its letters; fox and box end with two sounds and are left out) */
  const SEG = {}; Object.entries({ key: 'k ee', egg: 'e g', shoe: 'sh oo', moon: 'm oo n', kite: 'k ie t', goat: 'g oh t', boat: 'b oh t', cake: 'k ay k', sock: 's o k', bell: 'b e l',
    nest: 'n e s t', vest: 'v e s t', tent: 't e n t', snake: 's n ay k', spoon: 's p oo n', frog: 'f r o g', drum: 'd r u m', flag: 'f l a g', clock: 'k l o k' }).forEach(([w, s]) => { SEG[w] = s.split(' '); });
  CVC.concat(CVC2).filter(w => w[2] !== 'x').forEach(w => { SEG[w] = SEG[w] || w.split('').map(sndOf); });
  const SG = [2, 3, 4].map(n => Object.keys(SEG).filter(w => SEG[w].length === n));
  const segSay = w => SEG[w].map(ph);
  const cCount = (n, ok) => ({ id: 'n' + n, n, label: n + ' sounds', ok: !!ok, cls: 'aq-card aq-say', html: `<span class="aq-phrase" style="font-size:min(44cqw,50cqh);line-height:1;padding:0">${n}</span><span class="aq-word" aria-hidden="true">${'&#9632; '.repeat(n).trim()}</span>`, hear: [num(n)], say: num(n) });
  const sgCount = c => { const w = freshOf(c, SG, 'sg_count:'), n = SEG[w].length;
    return Q({ key: 'sg_count:' + w, type: 'sg_count', meta: { word: w }, cards: [2, 3, 4].map(k => cCount(k, k === n)), stage: sPic(w),
      prompt: [word(w), L('sg_q')], caption: `${cap(w)}. How many sounds?`, clue: segSay(w), clueCap: 'Listen to each sound.',
      show: segSay(w).concat(L('snd' + n)), showCap: cap(w) + '.', yes: [YES].concat(segSay(w), L('snd' + n)), yesCap: `Yes! ${cap(w)} has ${n} sounds.`, no: cd => [num(cd.n), TRY] }); };
  /* two, three or four sounds: four pictures, named first */
  const sgSort = c => { const pr = freshP(c, ['2/3', '3/4', '2/4'], 'sg_sort:'), groups = {};
    pr.split('/').map(Number).forEach(n => { groups[n + ' sounds'] = { html: dotBin(n, '&#9632;'), name: [L('snd' + n)], says: [], items: SG[n - 2].map(w => picTok(w, [word(w)].concat(segSay(w)))) }; });
    return named(A.sort(c, { key: 'sg_sort:' + pr, ask: L('sg_q'), clue: [L_SOUNDS], clueCap: 'Listen to the sounds.', why: [ALL_IN], groups, n: 4, m: { sounds: pr } })); };
  /* where is the sound: first, in the middle or last? Only sounds that come once in the word; the stop sounds come more often */
  const SG_AT = [...new Set(CVC.concat(CVC2))].filter(w => SEG[w]).flatMap(w => SEG[w].map((s, i) => w + '.' + i).filter(k => { const [x, i] = k.split('.'); return SEG[x].filter(y => y === SEG[x][+i]).length === 1; }));
  const SG_AT_H = heavy(SG_AT, k => { const [w, i] = k.split('.'); return SEG[w][+i]; });
  const POS = ['first', 'in the middle', 'last'];
  const cPos = (i, ok) => ({ id: 'pos' + i, label: POS[i], ok: !!ok, cls: 'aq-card', html: `<span class="aq-phrase" style="font-size:min(30cqw,40cqh);letter-spacing:.1em;padding:0;color:#2f6fd6">${[0, 1, 2].map(k => (k === i ? '&#9632;' : '&#9633;')).join('')}</span>` });
  const sgWhere = c => { const k = A.fresh(c, pool(c, SG_AT, SG_AT_H), 'sg_where:'), [w, at] = k.split('.'), i = +at, s = SEG[w][i];
    return Q({ key: 'sg_where:' + k, type: 'sg_where', meta: { word: w, sound: s, at: i }, cards: [0, 1, 2].map(x => cPos(x, x === i)), stage: sPic(w),
      prompt: [L('sg_where'), ph(s), sight('in'), word(w)], caption: `Where do you hear this sound in ${w}?`, clue: segSay(w), clueCap: 'Listen to each sound.',
      show: segSay(w), showCap: 'Listen.', yes: [YES].concat(segSay(w)), yesCap: 'Yes!', no: () => segSay(w).concat(TRY), noCap: 'Listen to each sound.' }); };
  const SEG_SAY = [...new Set(CVC.concat(CVC2, SG[2]))].filter(w => SEG[w]), SEG_SAY_H = heavy(SEG_SAY, w => SEG[w][0]);
  const saySeg = sayOr('say_seg', c => { const w = A.fresh(c, pool(c, SEG_SAY, SEG_SAY_H), 'say_seg:');
    return sayQ({ key: 'say_seg:' + w, type: 'say_seg', meta: { word: w }, stim: sayPic(w),
      prompt: [word(w), L('say_seg')], caption: `${cap(w)}. Say each sound in the word.`, ask: `Grown-up: did you hear each sound of "${w}" on its own: ${SEG[w].map(s => '/' + s + '/').join(' ')}?`,
      clue: [word(w)], clueCap: 'Listen to the word.', model: segSay(w).concat(word(w)), modelCap: cap(w) + '.', yes: [YES].concat(segSay(w)) }); }, sgCount);

  /* ================= sh, ch, th; two sounds at the start ================= */
  const DG = { sh: 'shell ship shoe', ch: 'chick chair cheese', th: 'thread' }, DGW = Object.values(DG).join(' ').split(' '), dgOf = w => w.slice(0, 2);
  const cTwo = (t, ok, hear) => ({ id: 'l_' + t, l: t, label: 'the letters ' + t, ok: !!ok, cls: 'aq-card aq-say', html: `<span class="aq-phrase" style="font-size:min(40cqw,52cqh);line-height:1;padding:0;white-space:nowrap">${t}</span>`, hear: hear ? [hear] : null, say: hear || null });
  /* wrong pictures for a question about how a word starts: sure pictures, no two starting alike */
  const START_POOL = SURE_F.concat(DGW, 'tent tomato duck donut cup can'.split(' '));
  const dgPick = c => { const a = A.fresh(c, DGW, 'dg_pick:'), d = dgOf(a), wrong = some(c, START_POOL, 2, w => w !== a && !startsAs(w, d), (x, y) => firstOf(x) === firstOf(y));
    return Q({ key: 'dg_pick:' + a, type: 'dg_pick', meta: { sound: d }, cards: c.shuffle([cPic(a, 1)].concat(wrong.map(w => cPic(w)))), names: true,
      prompt: [TAP_START, ph(d)], caption: 'Tap the picture that starts with this sound.', clue: [L_START], clueCap: 'Listen to the start.',
      show: [THIS].concat(startsWith2(a)), showCap: cap(a) + '.', yes: [YES].concat(startsWith2(a)), yesCap: `Yes! ${cap(a)}.`, no: cd => startsWith2(cd.w).concat(TRY) }); };
  const dgLetters = c => { const w = A.fresh(c, DGW, 'dg_letters:'), d = dgOf(w);
    return Q({ key: 'dg_letters:' + w, type: 'dg_letters', meta: { word: w }, cards: c.shuffle(Object.keys(DG).map(t => cTwo(t, t === d, ph(t)))), stage: sPic(w),
      prompt: [word(w), L('two_q')], caption: `${cap(w)}. Which letters does it start with?`, clue: [L_START, word(w)], clueCap: 'Listen to the start.',
      show: startsWith2(w), showCap: cap(w) + '.', yes: [YES].concat(startsWith2(w)), yesCap: `Yes! ${cap(w)} starts with ${d}.`, no: cd => [SAYS, ph(cd.l), TRY] }); };
  const DG_READ = DGW.concat('fish');
  const dgRead = c => { const w = A.fresh(c, DG_READ, 'dg_read:'), wrong = some(c, DG_READ, 2, x => x !== w && dgOf(x) !== dgOf(w) && x[0] !== w[0], (x, y) => dgOf(x) === dgOf(y));
    return Q({ key: 'dg_read:' + w, type: 'dg_read', meta: { word: w }, cards: c.shuffle([cPic(w, 1)].concat(wrong.map(x => cPic(x)))), stage: sWord(w),
      prompt: [L('rd_pic')], caption: 'Read the word. Which picture is it?', clue: [L_START, ph(firstOf(w))], clueCap: 'Listen to the start.',
      show: [THIS, word(w)], showCap: cap(w) + '.', yes: [YES, SAYS, word(w)], yesCap: `Yes! That says ${w}.`, no: cd => [word(cd.w), TRY] }); };
  const BY_S = {}; Object.entries({ s: 'sun sock spoon snake', sh: 'shell ship shoe', c: 'cat cake coat cup can', ch: 'chick chair cheese', t: 'top tent tomato', th: 'thread' }).forEach(([l, ws]) => { BY_S[l] = ws.split(' '); });
  const dgSort = binSort('dg_sort', [['s/sh', 2], ['c/ch', 2], ['t/th', 2], ['sh/ch', 2]], L('snd_sort'), [[L_START], 'Listen to the start.'],
    (l, o) => ({ key: 'starts with ' + l, html: bigL(l), name: [SAYS, ph(sndOf(l))], says: [], items: BY_S[l].filter(w => !startsAs(w, sndOf(o))).map(w => picTok(w, startsWith2(w))) }));
  const sayDig = sayOr('say_dig', c => { const w = A.fresh(c, DGW, 'say_dig:'), d = dgOf(w);
    return sayQ({ key: 'say_dig:' + w, type: 'say_dig', meta: { word: w, sound: d }, stim: sayPic(w),
      prompt: [word(w), SAY_START], caption: `${cap(w)}. What sound does it start with? Say the sound.`, ask: `Grown-up: did you hear /${d}/, the first sound of "${w}"? One sound, not two letter names.`,
      clue: [L_START, word(w)], clueCap: 'Listen to the start.', model: startsWith2(w), modelCap: cap(w) + '.', yes: [YES].concat(startsWith2(w)) }); }, dgPick);
  /* two sounds at the start: star, spoon, snake, frog, tree, drum, flower, flag, bread, clock */
  const BN = { star: 'st', spoon: 'sp', snake: 'sn', frog: 'fr', tree: 'tr', drum: 'dr', flower: 'fl', flag: 'fl', bread: 'br', clock: 'cl' }, BNW = Object.keys(BN), BNW_H = heavy(BNW, w => sndOf(BN[w][0]));
  const bnSay = b => [ph(sndOf(b[0])), ph(b[1])];
  /* the wrong pictures: after day 1 one of them starts with the first sound alone (sun for star: listen for the second sound) */
  const bnPick = c => { const a = A.fresh(c, pool(c, BNW, BNW_H), 'bn_pick:'), b = BN[a], s0 = sndOf(b[0]);
    const near = c.easy ? [] : some(c, START_POOL, 1, w => !BN[w] && !DGW.includes(w) && firstOf(w) === s0);
    const far = some(c, START_POOL.concat(BNW), 2, w => w !== a && BN[w] !== b && !startsAs(w, s0), (x, y) => firstOf(x) === firstOf(y));
    return Q({ key: 'bn_pick:' + a, type: 'bn_pick', meta: { blend: b }, cards: c.shuffle([cPic(a, 1)].concat(near.concat(far).slice(0, 2).map(w => cPic(w)))), names: true,
      prompt: [TAP_START].concat(bnSay(b)), caption: 'Tap the picture that starts with these two sounds.', clue: [L_START], clueCap: 'Listen to the start.',
      show: [THIS, word(a), STARTS].concat(bnSay(b)), showCap: cap(a) + '.', yes: [YES, word(a), STARTS].concat(bnSay(b)), yesCap: `Yes! ${cap(a)}.`, no: cd => startsWith2(cd.w).concat(TRY) }); };
  const BLENDS = [...new Set(Object.values(BN))];
  const bnTwo = c => { const w = A.fresh(c, pool(c, BNW, BNW_H), 'bn_two:'), b = BN[w], wrong = some(c, BLENDS, 2, x => x !== b);
    return Q({ key: 'bn_two:' + w, type: 'bn_two', meta: { word: w }, cards: c.shuffle([cTwo(b, 1)].concat(wrong.map(x => cTwo(x)))), stage: sPic(w),
      prompt: [word(w), L('two_q')], caption: `${cap(w)}. Which letters does it start with?`, clue: [L_START, word(w)], clueCap: 'Listen to the start.',
      show: [word(w), STARTS].concat(bnSay(b)), showCap: cap(w) + '.', yes: [YES, word(w), STARTS].concat(bnSay(b)), yesCap: `Yes! ${cap(w)} starts with ${b}.`, no: cd => [SAYS].concat(bnSay(cd.l), TRY) }); };
  const PLAIN = { s: 'sun sock', t: 'top tent tomato', f: 'fan fox', d: 'dog duck donut', b: 'bat bed bag bell boat bear', c: 'cat cake coat cup can' };
  /* one sound at the start, or two: sun or star, top or tree; the two-sound bin holds every picture of that letter that starts with two sounds */
  const bnSort = binSort('bn_sort', [['s/s+', 2], ['t/t+', 2], ['f/f+', 1], ['d/d+', 2], ['b/b+', 2], ['c/c+', 2]], L('snd_sort'), [[L_START], 'Listen to the start.'],
    l => { const x = l[0], two = l.length > 1, bl = BLENDS.filter(y => y[0] === x);
      return { key: 'starts with ' + x + (two ? ' and one more sound' : ''), html: bigL(two ? bl.join(' ') : x), name: two ? [L('snd2')] : [SAYS, ph(sndOf(x))], says: [],
        items: (two ? BNW.filter(w => w[0] === x) : PLAIN[x].split(' ')).map(w => picTok(w, two ? [word(w), STARTS].concat(bnSay(BN[w])) : startsWith2(w))) }; });
  const sayBn = sayOr('say_bn', c => { const w = A.fresh(c, pool(c, BNW, BNW_H), 'say_bn:'), b = BN[w], s = [sndOf(b[0]), b[1]];
    return sayQ({ key: 'say_bn:' + w, type: 'say_bn', meta: { word: w, blend: b }, stim: sayPic(w),
      prompt: [word(w), L('say_two')], caption: `${cap(w)}. What two sounds does it start with? Say them.`, ask: `Grown-up: did you hear /${s[0]}/ and /${s[1]}/, the first two sounds of "${w}"?${TIP(s[0])}`,
      clue: [L_START, word(w)], clueCap: 'Listen to the start.', model: [word(w), STARTS].concat(bnSay(b)), modelCap: cap(w) + '.', yes: [YES, word(w), STARTS].concat(bnSay(b)) }); }, bnPick);

  /* ================= big and small letters ================= */
  const CAPS = 'a b d e f g h l m n r t'.split(' '), CAPS_H = heavy(CAPS, sndOf, 3);   // letters whose big shape is not just a bigger small one
  /* after day 1, b and d (and n and h) are sometimes offered together: the big letter shows which one is meant */
  const capMatch = c => { const l = A.fresh(c, pool(c, CAPS, CAPS_H), 'cap_match:'), twin = !c.easy && ({ b: 'd', d: 'b', n: 'h', h: 'n' })[l], pair = twin && coin(c) ? [twin] : [];
    const wrong = pair.concat(some(c, CAPS, 2, x => x !== l && x !== twin)).slice(0, 2);
    return Q({ key: 'cap_match:' + l, type: 'cap_match', meta: { letter: l }, cards: c.shuffle([cLetter(l, 1)].concat(wrong.map(x => cLetter(x)))), stage: sLetter(l.toUpperCase()),
      prompt: [L('cap_q')], caption: 'Find the small letter for this big letter.', clue: [SAYS, lph(l)], clueCap: 'They say the same sound.',
      show: [THIS, SAYS, lph(l)], yes: [YES, SAYS, lph(l)], yesCap: `Yes! Big ${l.toUpperCase()}, small ${l}.`, no: cd => [SAYS, lph(cd.l), TRY] }); };
  const CAP_PIC = SURE_F.filter(w => CAPS.includes(w[0])), CAP_PIC_H = heavy(CAP_PIC, fOf);
  const capPic = c => { const a = A.fresh(c, pool(c, CAP_PIC, CAP_PIC_H), 'cap_pic:'), s = W[a].f, wrong = some(c, ALL, 2, w => !badF(w, s));
    return Q({ key: 'cap_pic:' + a, type: 'cap_pic', meta: { letter: a[0] }, cards: c.shuffle([cPic(a, 1)].concat(wrong.map(w => cPic(w)))), stage: sLetter(a[0].toUpperCase()), names: true,
      prompt: [L('lt_pic')], caption: 'Which one starts with this letter?', clue: [SAYS, ph(s)], clueCap: 'Listen to the sound of the letter.',
      show: [THIS, slow(a), STARTS, ph(s)], showCap: cap(a) + '.', yes: [YES, slow(a), STARTS, ph(s)], yesCap: `Yes! ${cap(a)}.`, no: cd => startsWith(cd.w).concat(TRY) }); };
  const capSort = binSort('cap_sort', [['b/d', 3], ['b/p', 2], ['d/p', 2], ['a/e', 1], ['m/n', 1], ['h/n', 1], ['f/t', 1], ['r/n', 1], ['g/b', 1]], L('cap_sort'), [[], ''],
    l => ({ key: 'the letter ' + l, html: bigL(l), name: [SAYS, lph(l)], says: [],
      items: [txtTok('u_' + l, l.toUpperCase(), [SAYS, lph(l)], 'min(12vmin,14vh)'), txtTok('l_' + l, l, [SAYS, lph(l)], 'min(12vmin,14vh)')] }));
  const CAP_SAY = CAPS.filter(l => NAMED_F.some(x => x[0] === l && W[x].f === sndOf(l))), CAP_SAY_H = heavy(CAP_SAY, sndOf, 3);
  const sayCap = sayOr('say_cap', c => { const l = A.fresh(c, pool(c, CAP_SAY, CAP_SAY_H), 'say_cap:'), s = sndOf(l), w = c.pick(NAMED_F.filter(x => x[0] === l && W[x].f === s));
    return sayQ({ key: 'say_cap:' + l, type: 'say_cap', meta: { letter: l, word: w }, stim: sayBig(l.toUpperCase(), 'min(30vmin,34vw)'), more: n => (n === 2 ? sayPic(w) : ''),
      prompt: [L('say_lt')], caption: 'Say the sound of this letter.', ask: `Grown-up: did you hear /${s}/? Big ${l.toUpperCase()} says the same sound as small ${l}.${TIP(s)}`,
      clue: [word(w), L_START, slow(w)], clueCap: `${cap(w)} starts with this letter. Listen to the start.`, model: [SAYS, lph(l)], modelCap: 'Listen.', yes: [YES, SAYS, lph(l)] }); }, capMatch);

  /* ================= words we see a lot ================= */
  const SW1 = 'the a I is it in at and to can see go we up look'.split(' '), SW2 = 'my me you he she no yes like here said come play big'.split(' ');
  const swH = list => heavy(list, w => sndOf(w[0].toLowerCase()));
  const cSight = (w, ok) => ({ id: 'sw_' + w, w, label: w, ok: !!ok, cls: 'aq-card aq-say', html: `<span class="aq-phrase" style="font-size:min(28cqw,44cqh);letter-spacing:.04em;padding:0;white-space:nowrap">${w}</span>` });
  const swHear = (id, list) => { const hv = swH(list); return c => { const w = A.fresh(c, pool(c, list, hv), id + ':'), wrong = some(c, list, 2, x => x !== w && (!c.easy || x[0].toLowerCase() !== w[0].toLowerCase()));
    return Q({ key: id + ':' + w, type: id, meta: { word: w }, cards: c.shuffle([cSight(w, 1)].concat(wrong.map(x => cSight(x)))),
      prompt: [L('rd_hear'), sight(w)], caption: `Which word says ${w}?`, clue: [sight(w)], clueCap: 'Listen. Look at the first letter.',
      show: [THIS, SAYS, sight(w)], showCap: `That says ${w}.`, yes: [YES, SAYS, sight(w)], yesCap: `Yes! That says ${w}.`, no: cd => [SAYS, sight(cd.w), TRY] }); }; };
  /* the same word among words that look like it (they share a letter) */
  const swSame = c => { const w = A.fresh(c, pool(c, SW1, swH(SW1)), 'sw_same:'), lw = w.toLowerCase();
    const wrong = some(c, SW1.concat(SW2), 2, x => x !== w && x.length > 1 && [...x.toLowerCase()].some(ch => lw.includes(ch))).concat(c.shuffle(SW1)).filter((x, i, a) => x !== w && a.indexOf(x) === i).slice(0, 2);
    return Q({ key: 'sw_same:' + w, type: 'sw_same', meta: { word: w }, cards: c.shuffle([cSight(w, 1)].concat(wrong.map(x => cSight(x)))), stage: sWord(w),
      prompt: [L('sw_same')], caption: 'Find the same word.', clue: [L('look_l')], clueCap: 'Look at each letter.',
      show: [THIS, SAYS, sight(w)], showCap: `That says ${w}.`, yes: [YES, SAYS, sight(w)], yesCap: `Yes! That says ${w}.`, no: cd => [SAYS, sight(cd.w), TRY] }); };
  const swBuild = buildWord('sw_build', SW1.filter(w => w.length >= 3), null, 1), sw2Build = buildWord('sw2_build', SW2.filter(w => w.length >= 3), null, 1);
  const sayWord = (id, list, fb) => sayOr(id, c => { const w = A.fresh(c, pool(c, list, swH(list)), id + ':');
    return sayQ({ key: id + ':' + w, type: id, meta: { word: w }, stim: sayBig(w, 'min(26vmin,22vw)'),
      prompt: [READ_W], caption: 'Read this word out loud.', ask: `Grown-up: was the word read correctly? It is "${w}".`,
      clue: [L('look_l')], clueCap: 'Look at each letter.', model: [SAYS, sight(w)], modelCap: `That says ${w}.`, yes: [YES, SAYS, sight(w)], yesCap: `Yes! That says ${w}.` }); }, fb);
  const swHear1 = swHear('sw_hear', SW1), sw2Hear = swHear('sw2_hear', SW2), saySight = sayWord('say_sight', SW1, swHear1), saySight2 = sayWord('say_sight2', SW2, sw2Hear);
  /* find a word in a sentence or a phrase Ollie reads (recorded ones) */
  const SENT = { sw_s_come_and_help_me: 'come and help me', sw_s_i_can_see_you: 'I can see you', sw_s_it_is_cold_today: 'it is cold today', sw_s_please_come_with_me: 'please come with me',
    sw_s_we_ate_it_all: 'we ate it all', sw_s_we_like_to_play: 'we like to play', sw_s_she_said_yes: 'she said yes', sw_s_they_went_away: 'they went away' };
  const PHR = { sw_p_look_at_me: 'look at me', sw_p_play_with_me: 'play with me', sw_p_come_and_play: 'come and play', sw_p_you_and_me: 'you and me', sw_p_come_here: 'come here',
    sw_p_the_big_one: 'the big one', sw_p_here_it_is: 'here it is', sw_p_help_me: 'help me' };
  const SPOT = Object.entries(Object.assign({}, SENT, PHR)).flatMap(([k, s]) => { const ws = s.split(' '); return ws.filter(w => SW2.includes(w) && ws.filter(x => x === w).length === 1).map(w => k + '>' + w); });
  const sw2Spot = c => { const key = A.fresh(c, SPOT, 'sw2_spot:'), [k, w] = key.split('>'), s = SENT[k] || PHR[k], said = P(k, s);
    return Q({ key: 'sw2_spot:' + key, type: 'sw2_spot', meta: { said: s, word: w }, cards: s.split(' ').map(x => cSight(x, x === w)),
      prompt: [said, L('sw_tap'), sight(w)], caption: `${cap(s)}. Tap the word ${w}.`, clue: [L('sw_tap'), sight(w)], clueCap: `Look for ${w}.`,
      show: [THIS, SAYS, sight(w)], showCap: `That says ${w}.`, yes: [YES, SAYS, sight(w)], yesCap: `Yes! That says ${w}.`, no: cd => [SAYS, sight(cd.w), TRY] }); };

  /* ================= reading a phrase; putting a sentence together ================= */
  const NOUNS = 'cat dog pig hat bed fan map sun bus cup box hen pen bug fox mop bag pot'.split(' '), NOUNS_H = heavy(NOUNS, w => sndOf(w[0]));
  /* the sentences: their words, the word that may be left out, and words that clearly cannot stand there */
  const TPL = { see: { ws: 'I see a', gap: 1, not: 'is the and to at in it' }, is: { ws: 'It is a', gap: 1, not: 'see the and to go we' }, at: { ws: 'Look at the', gap: 1, not: 'is see and we go' } };
  const TPLS = Object.keys(TPL);
  const sentWords = (t, w) => TPL[t].ws.split(' ').concat(w), sentText = (t, w) => sentWords(t, w).join(' ') + '.';
  const sentSay = (t, w) => TPL[t].ws.split(' ').map(sight).concat(word(w));
  const cSent = (id, t, ok) => ({ id, label: t, ok: !!ok, cls: 'aq-card aq-say', html: `<span class="aq-phrase" style="font-size:min(11cqw,20cqh);line-height:1.15;padding:0 1cqw;white-space:normal;text-align:center">${t}</span>` });
  const sStage = t => `<span class="aq-phrase" style="font-size:min(12vmin,10vw);line-height:1.1;padding:0 2vmin;white-space:nowrap">${t}</span>`;
  const phPic = c => { const w = A.fresh(c, pool(c, NOUNS, NOUNS_H), 'ph_pic:'), t = c.pick(TPLS), wrong = othersIn(c, NOUNS, w, 2);
    return Q({ key: 'ph_pic:' + w, type: 'ph_pic', meta: { word: w, tpl: t }, cards: c.shuffle([cPic(w, 1)].concat(wrong.map(x => cPic(x)))), stage: sStage(sentText(t, w)),
      prompt: [L('ph_pic')], caption: 'Read it. Which picture goes with it?', clue: [L_SOUNDS].concat(sounds(w)), clueCap: 'Look at the last word. Listen to its sounds.',
      show: sentSay(t, w), showCap: sentText(t, w), yes: [YES].concat(sentSay(t, w)), yesCap: 'Yes! ' + sentText(t, w), no: cd => [word(cd.w), TRY] }); };
  const phYn = c => { const w = A.fresh(c, pool(c, NOUNS, NOUNS_H), 'ph_yn:'), t = c.pick(TPLS), yes = coin(c), s = yes ? w : othersIn(c, NOUNS, w, 1)[0];
    return Q({ key: 'ph_yn:' + w, type: 'ph_yn', meta: { word: w, shown: s, tpl: t }, cards: yesNo(yes), stage: sPicAnd(w, sStage(sentText(t, s))),
      prompt: [L('ph_yn')], caption: 'Does it go with the picture?', clue: [L_SOUNDS].concat(sounds(s)), clueCap: 'Look at the last word. Listen to its sounds.',
      show: [SAYS].concat(sentSay(t, s)), showCap: 'That says: ' + sentText(t, s), yes: [yes ? YES : RIGHT, SAYS].concat(sentSay(t, s)), yesCap: (yes ? 'Yes! ' : "That's right! ") + sentText(t, s),
      no: () => [SAYS].concat(sentSay(t, s), TRY), noCap: 'That says: ' + sentText(t, s) }); };
  const phGap = c => { const w = freshP(c, pool(c, NOUNS, NOUNS_H), 'ph_gap:'), t = c.pick(TPLS), T = TPL[t], ws = sentWords(t, w), gw = ws[T.gap], wrong = c.shuffle(T.not.split(' ')).slice(0, 2);
    const shown = ws.map((x, i) => (i === T.gap ? '___' : x)).join(' ') + '.';
    return Q({ key: 'ph_gap:' + w + ':' + t, type: 'ph_gap', meta: { word: w, tpl: t, gap: gw }, cards: c.shuffle([cSight(gw, 1)].concat(wrong.map(x => cSight(x)))), stage: sPicAnd(w, sStage(shown)),
      prompt: [L('ph_gap')], caption: 'Which word is missing?', clue: ws.map((x, i) => (i === T.gap ? null : i === ws.length - 1 ? word(x) : sight(x))).filter(Boolean), clueCap: 'Listen. Which word fits?',
      show: sentSay(t, w), showCap: sentText(t, w), yes: [YES].concat(sentSay(t, w)), yesCap: 'Yes! ' + sentText(t, w), no: cd => [SAYS, sight(cd.w), TRY] }); };
  const sayPhrase = sayOr('say_phrase', c => { const w = A.fresh(c, pool(c, NOUNS, NOUNS_H), 'say_phrase:'), t = c.pick(TPLS);
    return sayQ({ key: 'say_phrase:' + w, type: 'say_phrase', meta: { word: w, tpl: t }, stim: sayBig(sentText(t, w), 'min(13vmin,11vw)'), more: n => (n === 3 ? sayPic(w) : ''),
      prompt: [L('say_rd')], caption: 'Read it out loud.', ask: `Grown-up: was it read correctly? It says "${sentText(t, w)}"`,
      clue: [L('look_l')], clueCap: 'Look at each word.', model: sentSay(t, w), modelCap: sentText(t, w), yes: [YES].concat(sentSay(t, w)), yesCap: 'Yes! ' + sentText(t, w) }); }, phPic);
  /* a sentence to put together: the first word with its big letter, the last with its dot */
  const sentToks = ws => ws.map((x, i) => txtTok('wd_' + x.toLowerCase(), (i === 0 ? cap(x) : x) + (i === ws.length - 1 ? '.' : ''), [SAYS, NOUNS.includes(x) ? word(x) : sight(x)], 'min(7.5vmin,9vh)'));
  const SN_HEAR = Object.keys(SENT);
  const snHear = c => { const k = A.fresh(c, SN_HEAR, 'sn_hear:'), ws = SENT[k].split(' '), said = H(P(k, SENT[k]));
    const it = A.order(c, { key: 'sn_hear', ask: [L('sn_hear'), said], cap: `Listen. Put the words in order. "${cap(SENT[k])}."`, clue: [said], clueCap: cap(SENT[k]) + '.', why: [said], whyCap: cap(SENT[k]) + '.',
      items: sentToks(ws), n: ws.length, m: { said: SENT[k] } });
    it.key = 'sn_hear:' + k; return it; };
  const snOrder = c => { const w = A.fresh(c, pool(c, NOUNS, NOUNS_H), 'sn_order:'), t = c.pick(TPLS), ws = sentWords(t, w);
    const it = A.order(c, { key: 'sn_order', ask: [L('sn_order')], clue: sentSay(t, w), clueCap: sentText(t, w), why: sentSay(t, w), whyCap: sentText(t, w), items: sentToks(ws), n: ws.length, m: { word: w, tpl: t } });
    it.key = 'sn_order:' + w; return withStage(it, A.img(picId(w), w)); };
  const snPick = c => { const w = A.fresh(c, pool(c, NOUNS, NOUNS_H), 'sn_pick:'), t = c.pick(TPLS), o = othersIn(c, NOUNS, w, 1)[0], ws = sentWords(t, w);
    let mixed = c.shuffle(ws.slice()); if (mixed.join() === ws.join()) mixed = mixed.reverse();
    const mixedT = mixed.map((x, i) => (x === 'I' ? x : i === 0 ? cap(x.toLowerCase()) : x.toLowerCase())).join(' ') + '.';
    const cards = [cSent('right', sentText(t, w), 1), cSent('other', sentText(t, o))].concat(c.easy ? [] : [cSent('mixed', mixedT)]);
    return Q({ key: 'sn_pick:' + w, type: 'sn_pick', meta: { word: w, tpl: t, other: o }, cards: c.shuffle(cards), stage: sPic(w),
      prompt: [L('sn_pick')], caption: 'Which one tells about the picture?', clue: [word(w)], clueCap: `This is a ${w}.`,
      show: sentSay(t, w), showCap: sentText(t, w), yes: [YES].concat(sentSay(t, w)), yesCap: 'Yes! ' + sentText(t, w), no: () => [TRY] }); };
  const saySentence = sayOr('say_sentence', c => { const k = A.fresh(c, SN_HEAR, 'say_sentence:'), s = cap(SENT[k]) + '.';
    return sayQ({ key: 'say_sentence:' + k, type: 'say_sentence', meta: { said: SENT[k] }, stim: sayBig(s, 'min(11vmin,8vw)'),
      prompt: [L('say_rd')], caption: 'Read it out loud.', ask: `Grown-up: was it read correctly? It says "${s}"`,
      clue: [L('look_l')], clueCap: 'Look at each word.', model: [P(k, SENT[k])], modelCap: s, yes: [YES, P(k, SENT[k])], yesCap: 'Yes! ' + s }); }, snPick);

  /* ================= who, what, where: listening for the detail ================= */
  const AN = 'cat dog pig hen fox goat bear mouse cow frog'.split(' '), AN_H = heavy(AN, firstOf);
  const AT_IN = 'box bag boat hat cup bus'.split(' '), AT_ON = 'bed log chair'.split(' '), HAS = 'hat bag cup key bell kite sock egg map drum'.split(' ');
  const THE = sight('the');
  /* "The pig is on the bed." Every word is a recorded clip */
  const tale = (c, kind) => { const a = freshP(c, pool(c, AN, AN_H), kind + ':'), has = kind === 'qw_what', th = c.pick(has ? HAS : AT_IN.concat(AT_ON)), on = AT_ON.includes(th);
    const said = has ? [THE, word(a), sight('has'), sight('a'), word(th)] : [THE, word(a), sight('is'), sight(on ? 'on' : 'in'), THE, word(th)];
    return { a, th, on, said, text: has ? `The ${a} has a ${th}.` : `The ${a} is ${on ? 'on' : 'in'} the ${th}.` }; };
  const qwOf = (id, ask, right, from) => c => { const s = tale(c, id), q = ask(s), ok = right(s), wrong = some(c, from, 2, x => x !== ok && x !== s.a && x !== s.th && !closePic(x, ok));
    return Q({ key: id + ':' + s.a + ':' + s.th, type: id, meta: { animal: s.a, thing: s.th, on: s.on }, cards: c.shuffle([cPic(ok, 1)].concat(wrong.map(x => cPic(x)))), names: true,
      prompt: s.said.concat(q.parts), caption: s.text + ' ' + q.text, clue: s.said, clueCap: s.text,
      show: [THIS, word(ok)], showCap: cap(ok) + '.', yes: [YES].concat(s.said), yesCap: 'Yes! ' + s.text, no: cd => [word(cd.w), TRY], noCap: s.text }); };
  const qwWho = qwOf('qw_who', s => ({ parts: [sight('who'), sight('is'), sight(s.on ? 'on' : 'in'), THE, word(s.th)], text: `Who is ${s.on ? 'on' : 'in'} the ${s.th}?` }), s => s.a, AN);
  const qwWhere = qwOf('qw_where', s => ({ parts: [sight('where'), sight('is'), THE, word(s.a)], text: `Where is the ${s.a}?` }), s => s.th, AT_IN.concat(AT_ON));
  const qwWhat = qwOf('qw_what', s => ({ parts: [sight('what'), sight('does'), THE, word(s.a), sight('have')], text: `What does the ${s.a} have?` }), s => s.th, HAS);
  const sayAnswer = sayOr('say_answer', c => { const s = tale(c, 'say_answer');
    return sayQ({ key: 'say_answer:' + s.a + ':' + s.th, type: 'say_answer', meta: { animal: s.a, thing: s.th }, stim: sayBig('?', 'min(30vmin,34vw)'), swap: true, more: n => (n === 3 ? sayPic(s.a) + sayPic(s.th) : ''),
      prompt: s.said.concat(sight('who'), sight('is'), sight(s.on ? 'on' : 'in'), THE, word(s.th), L('say_ans')), caption: `${s.text} Who is ${s.on ? 'on' : 'in'} the ${s.th}? Say the answer.`,
      ask: `Grown-up: did your child say "the ${s.a}"? Just "${s.a}" is right too.`, clue: s.said, clueCap: s.text, model: [THE, word(s.a)], modelCap: `The ${s.a}.`, yes: [YES].concat(s.said), yesCap: 'Yes! ' + s.text }); }, qwWho);

  /* ================= stories in pictures: first, next, last ================= */
  const STORY = { seed: ['w_seq_seed', 'd_sprout', 'd_plant'], egg: ['w_egg', 'w_seq_hatch', 'd_chick'], ice: ['d_icecream', 'w_seq_melt', 'w_seq_puddle'], banana: ['m_banana', 'w_seq_peeled', 'w_seq_slices'],
    apple: ['m_apple', 'w_seq_bite', 'w_seq_core'], bug: ['m_caterpillar', 'w_seq_cocoon', 'm_butterfly'] };
  const STEP = { w_seq_seed: 'a seed', d_sprout: 'a sprout', d_plant: 'a plant', w_egg: 'an egg', w_seq_hatch: 'the egg cracks', d_chick: 'a chick', d_icecream: 'ice cream', w_seq_melt: 'it melts', w_seq_puddle: 'a puddle',
    m_banana: 'a banana', w_seq_peeled: 'a peeled banana', w_seq_slices: 'banana slices', m_apple: 'an apple', w_seq_bite: 'a bite', w_seq_core: 'the core', m_caterpillar: 'a caterpillar', w_seq_cocoon: 'a cocoon', m_butterfly: 'a butterfly' };
  const ST = Object.keys(STORY), stLine = s => L('st_' + s);
  const cStep = (id, ok) => ({ id, label: STEP[id], ok: !!ok, cls: 'aq-card', html: A.img(id, STEP[id]) });
  const stOrder = c => { const s = A.fresh(c, ST, 'st_order:');
    const it = A.order(c, { key: 'st_order', ask: L('st_order'), clue: [stLine(s)], clueCap: NEW['st_' + s], why: [stLine(s)], whyCap: NEW['st_' + s], n: 3,
      items: STORY[s].map(id => ({ id, pic: id, label: STEP[id] })), m: { story: s } });
    it.key = 'st_order:' + s; return it; };
  /* what comes next: the wrong pictures come from other stories */
  const stNext = c => { const k = A.fresh(c, ST.flatMap(s => [s + '.0', s + '.1']), 'st_next:'), [s, at] = k.split('.'), i = +at, ok = STORY[s][i + 1];
    const wrong = c.shuffle(ST.filter(x => x !== s)).slice(0, 2).map(x => c.pick(STORY[x]));
    return Q({ key: 'st_next:' + k, type: 'st_next', meta: { story: s, at: i }, cards: c.shuffle([cStep(ok, 1)].concat(wrong.map(x => cStep(x)))), stage: A.img(STORY[s][i], STEP[STORY[s][i]]),
      prompt: [L('st_next')], caption: 'What happens next?', clue: [L('st_next')], clueCap: 'What happens to it?', show: [THIS, stLine(s)], showCap: NEW['st_' + s], yes: [YES, stLine(s)], yesCap: 'Yes! ' + NEW['st_' + s], no: () => [TRY] }); };
  const stFirst = c => { const s = A.fresh(c, ST, 'st_first:'), wrong = c.shuffle(ST.filter(x => x !== s)).slice(0, 2).map(x => STORY[x][0]);
    return Q({ key: 'st_first:' + s, type: 'st_first', meta: { story: s }, cards: c.shuffle([cStep(STORY[s][0], 1)].concat(wrong.map(x => cStep(x)))), stage: A.img(STORY[s][2], STEP[STORY[s][2]]),
      prompt: [L('st_first')], caption: 'What happened first?', clue: [L('st_first')], clueCap: 'What was it at the start?', show: [THIS, stLine(s)], showCap: NEW['st_' + s], yes: [YES, stLine(s)], yesCap: 'Yes! ' + NEW['st_' + s], no: () => [TRY] }); };
  const stPic = id => A.img(id, STEP[id]).replace('class="aq-img"', 'class="aq-img" style="flex:none;width:min(26vh,26vw);height:min(26vh,26vw);object-fit:contain;background:#fff;border-radius:3vmin"');
  const sayStory = sayOr('say_story', c => { const s = A.fresh(c, ST, 'say_story:');
    return sayQ({ key: 'say_story:' + s, type: 'say_story', meta: { story: s }, stim: STORY[s].map(stPic).join(''),
      prompt: [L('say_story')], caption: 'Tell the story: first, next, last.', ask: `Grown-up: did your child tell the three pictures in order? Any words are fine, like "${NEW['st_' + s]}"`,
      clue: [L('say_story')], clueCap: 'Look at each picture, one by one.', model: [stLine(s)], modelCap: NEW['st_' + s], yes: [YES, stLine(s)], yesCap: 'Yes! ' + NEW['st_' + s] }); }, stNext);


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
    /* hands-on: sorting into two bins, putting in order (LG.aq.sort, LG.aq.order) */
    { id: 'fs_sort', label: 'Sorting pictures by their first sound', make: fsSort },
    { id: 'lt_sort', label: 'Sorting letters that look alike', make: ltSort },
    { id: 'lt_bin', label: 'Sorting pictures by their first letter', make: ltBin },
    { id: 'rh_sort', label: 'Sorting pictures: rhymes or not', make: rhSort },
    { id: 'syl_sort', label: 'Sorting words by their claps', make: sylSort },
    { id: 'end_sort', label: 'Sorting pictures by their last sound', make: endSort },
    { id: 'rd_build', label: 'Putting the letters of a word in order', make: rdBuild },
    { id: 'fam_sort', label: 'Sorting words into word families', make: famSort },
    /* weeks 13 to 24 */
    { id: 'vw_pick', label: 'Hearing the middle sound of a word', make: vwPick },
    { id: 'vw_sort', label: 'Sorting pictures by their middle sound', make: vwSort },
    { id: 'vw_word', label: 'Reading the middle letter: bag, big or bug?', make: vwWord },
    { id: 'rd2_pic', label: 'Reading more short words', make: rd2Pic },
    { id: 'rd2_word', label: 'Finding the word for a picture (more words)', make: rd2Word },
    { id: 'rd2_build', label: 'Building more short words from their letters', make: rd2Build },
    { id: 'sg_count', label: 'Counting the sounds in a word', make: sgCount },
    { id: 'sg_sort', label: 'Sorting words by how many sounds they have', make: sgSort },
    { id: 'sg_where', label: 'Where is the sound: first, middle or last?', make: sgWhere },
    { id: 'dg_pick', label: 'Words that start with sh, ch or th', make: dgPick },
    { id: 'dg_letters', label: 'The two letters for sh, ch and th', make: dgLetters },
    { id: 'dg_read', label: 'Reading words with sh, ch and th', make: dgRead },
    { id: 'dg_sort', label: 'Sorting pictures: s or sh, c or ch, t or th', make: dgSort },
    { id: 'bn_pick', label: 'Words that start with two sounds', make: bnPick },
    { id: 'bn_two', label: 'The two letters at the start of a word', make: bnTwo },
    { id: 'bn_sort', label: 'Sorting pictures: one sound or two at the start', make: bnSort },
    { id: 'cap_match', label: 'Matching big and small letters', make: capMatch },
    { id: 'cap_pic', label: 'A picture for a big letter', make: capPic },
    { id: 'cap_sort', label: 'Sorting big and small letters', make: capSort },
    { id: 'sw_hear', label: 'Words we see a lot: finding a word that is said', make: swHear1 },
    { id: 'sw_same', label: 'Words we see a lot: finding the same word', make: swSame },
    { id: 'sw_build', label: 'Words we see a lot: making the word', make: swBuild },
    { id: 'sw2_hear', label: 'More words we see a lot: finding a word that is said', make: sw2Hear },
    { id: 'sw2_spot', label: 'Finding a word in a sentence', make: sw2Spot },
    { id: 'sw2_build', label: 'More words we see a lot: making the word', make: sw2Build },
    { id: 'ph_pic', label: 'Reading a short sentence and finding its picture', make: phPic },
    { id: 'ph_yn', label: 'Does the sentence go with the picture?', make: phYn },
    { id: 'ph_gap', label: 'The missing word in a sentence', make: phGap },
    { id: 'sn_hear', label: 'Putting the words of a sentence in order (listening)', make: snHear },
    { id: 'sn_order', label: 'Putting the words of a sentence in order (picture)', make: snOrder },
    { id: 'sn_pick', label: 'The sentence that tells about the picture', make: snPick },
    { id: 'qw_who', label: 'Listening for who', make: qwWho },
    { id: 'qw_where', label: 'Listening for where', make: qwWhere },
    { id: 'qw_what', label: 'Listening for what', make: qwWhat },
    { id: 'st_order', label: 'Putting story pictures in order', make: stOrder },
    { id: 'st_next', label: 'What happens next in a story', make: stNext },
    { id: 'st_first', label: 'What happened first in a story', make: stFirst },
    /* said aloud with a grown-up alongside. Without one each asks a tap question of the week that teaches it instead (sayOr):
       say_first fs_yn, say_letter lt_says, say_rhyme rh_yn, say_last end_yn, say_blend bl_yn, say_read rd_pic; and for weeks 13 to 24: say_vowel vw_pick,
       say_read2 rd2_pic, say_seg sg_count, say_dig dg_pick, say_bn bn_pick, say_cap cap_match, say_sight sw_hear, say_sight2 sw2_hear, say_phrase ph_pic,
       say_sentence sn_pick, say_answer qw_who, say_story st_next */
    { id: 'say_first', label: 'Saying the first sound of a word (with a grown-up)', make: sayFirst },
    { id: 'say_letter', label: 'Saying the sound of a letter (with a grown-up)', make: sayLetter },
    { id: 'say_rhyme', label: 'Saying two words that rhyme (with a grown-up)', make: sayRhyme },
    { id: 'say_last', label: 'Saying the last sound of a word (with a grown-up)', make: sayLast },
    { id: 'say_blend', label: 'Putting sounds together and saying the word (with a grown-up)', make: sayBlend },
    { id: 'say_read', label: 'Reading a word out loud (with a grown-up)', make: sayRead },
    { id: 'say_vowel', label: 'Saying the middle sound of a word (with a grown-up)', make: sayVowel },
    { id: 'say_read2', label: 'Reading more words out loud (with a grown-up)', make: sayRead2 },
    { id: 'say_seg', label: 'Saying each sound in a word (with a grown-up)', make: saySeg },
    { id: 'say_dig', label: 'Saying sh, ch and th (with a grown-up)', make: sayDig },
    { id: 'say_bn', label: 'Saying the two sounds at the start of a word (with a grown-up)', make: sayBn },
    { id: 'say_cap', label: 'Saying the sound of a big letter (with a grown-up)', make: sayCap },
    { id: 'say_sight', label: 'Reading words we see a lot out loud (with a grown-up)', make: saySight },
    { id: 'say_sight2', label: 'Reading more words we see a lot out loud (with a grown-up)', make: saySight2 },
    { id: 'say_phrase', label: 'Reading a short sentence out loud (with a grown-up)', make: sayPhrase },
    { id: 'say_sentence', label: 'Reading a sentence out loud (with a grown-up)', make: saySentence },
    { id: 'say_answer', label: 'Answering a question out loud (with a grown-up)', make: sayAnswer },
    { id: 'say_story', label: 'Telling a story in pictures (with a grown-up)', make: sayStory },
  ];
  A.game({ id: 'amw', how: HOW, level: 'K', skills: SK, newLines: NEW });

  /* the weeks: [title, what Ollie says, lesson picture, five days]; a day is 2 or 3 stops; a stop: [game, level, skills, questions, kind].
     A say_* skill is never the first skill of a stop (a round does not open with it), never next to another one, never in a stop with its own
     tap question, and never on day 1. */
  const stop = kind => (skills, n) => ['amw', 'K', skills.split(' '), n, kind];
  const hear = stop('hear'), abc = stop('abc'), read = stop('read');
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.words = { id: 'words', name: 'Words & Letters', sub: 'Ages 3 to 6', icon: 'ic_words', col: '#4d96ff', per: 4,
    lands: [['Sound Meadow', '#3fc46a'], ['Rhyme River', '#2ec4b6'], ['Reading Hill', '#ff9f43'], ['Vowel Valley', '#8e6cff'], ['Word Woods', '#26a65b'], ['Story Shore', '#ff6b9a']],
    kinds: { hear: ['Listen', '#3fc46a', 'w_bell'], abc: ['Letters', '#4d96ff', 'ic_words'], read: ['Words', '#ff9f43', 'w_map'] },
    steps: [
      ['First sounds', 'Every word starts with a sound. Moon starts with mmm. Sun starts with sss. Listen for the first sound!', 'w_moon', [
        [hear('fs_pick', 5), hear('fs_yn', 5)],
        [hear('fs_pick say_first', 6), hear('fs_yn', 5)],
        [hear('fs_not fs_twin', 4), hear('fs_sort', 3), hear('fs_pick say_first', 5)],
        [hear('fs_pick fs_not', 5), hear('fs_sort', 3), hear('fs_twin say_first', 4)],
        [hear('fs_pick say_first', 4), hear('fs_yn fs_twin', 4), hear('fs_not', 4)]]],
      ['Same start', 'Some words start with the same sound. Moon and mouse both start with mmm. Listen for words that start the same.', 'w_mouse', [
        [hear('fs_same', 5), hear('fs_pair', 5)],
        [hear('fs_same', 6), hear('fs_pair', 5)],
        [hear('fs_odd', 5), hear('fs_same fs_pair', 6)],
        [hear('fs_same fs_odd', 5), hear('fs_sort', 3), hear('fs_twin fs_not say_first', 5)],
        [hear('fs_same fs_pair', 4), hear('fs_odd', 4), hear('fs_pick say_first', 4)]]],
      ['Letters make sounds', "Letters are shapes that stand for sounds. Every letter has a sound of its own. Let's meet some letters!", 'ic_words', [
        [abc('lt_same', 5), abc('lt_hear', 5)],
        [abc('lt_hear', 6), abc('lt_same', 5)],
        [abc('lt_says', 4), abc('lt_sort', 3), abc('lt_hear lt_same say_letter', 6)],
        [abc('lt_hear say_letter', 6), hear('fs_pick fs_odd', 6)],
        [abc('lt_hear say_letter', 4), abc('lt_sort', 3), hear('fs_same fs_twin', 4)]]],
      ['First letters', 'A word starts with a letter. Sock starts with the letter that says sss. Look for the first letter!', 'w_sock', [
        [abc('lt_pic', 5), abc('lt_first', 5)],
        [abc('lt_first lt_twin', 5), abc('lt_bin', 3), abc('lt_pic', 4)],
        [abc('lt_fit', 5), abc('lt_pic lt_first', 6)],
        [abc('lt_first lt_fit', 6), abc('lt_hear say_letter', 3), hear('fs_odd fs_not', 3)],
        [abc('lt_pic lt_first', 4), abc('lt_fit lt_twin', 4), hear('fs_twin say_first', 4)]]],
      ['Rhyming words', 'Rhyming words sound the same at the end. Cat, hat. Dog, log. They rhyme!', 'w_cat', [
        [hear('rh_pick', 5), hear('rh_yn', 5)],
        [hear('rh_pick', 6), hear('rh_yn', 5)],
        [hear('rh_odd', 4), hear('rh_sort', 3), hear('rh_pick say_rhyme', 5)],
        [hear('rh_pick rh_odd say_rhyme', 6), abc('lt_bin', 3), abc('lt_first lt_twin', 4)],
        [hear('rh_pick say_rhyme', 4), hear('rh_odd', 4), abc('lt_fit say_letter', 4)]]],
      ['Clap the word', 'We can clap the parts of a word. Cat has one clap. Monkey has two claps. Umbrella has three claps!', 'w_umbrella', [
        [hear('syl_long', 5), hear('syl_count', 5)],
        [hear('syl_count', 5), hear('syl_sort', 3), hear('syl_long', 4)],
        [hear('syl_pick', 5), hear('syl_count syl_long', 6)],
        [hear('syl_count syl_pick', 5), hear('rh_sort', 3), hear('rh_pick rh_odd say_rhyme', 5)],
        [hear('syl_long syl_count', 4), hear('syl_pick', 4), hear('fs_twin say_rhyme', 4)]]],
      ['Last sounds', 'Words have a last sound too. Sun ends with nnn. Moon ends with nnn too. Listen to the end of the word!', 'w_sun', [
        [hear('end_pick', 5), hear('end_yn', 5)],
        [hear('end_pick say_last', 6), hear('end_yn', 5)],
        [abc('end_letter', 4), hear('end_sort', 3), hear('end_pick say_last', 5)],
        [hear('end_pick say_last', 3), abc('end_letter', 3), hear('rh_pick syl_count', 6)],
        [hear('end_pick say_last', 4), abc('end_letter lt_twin', 4), hear('syl_sort', 3)]]],
      ['Blend the sounds', 'We can put sounds together to make a word. Fff, aaa, nnn. Fan! Listen to the sounds and put them together.', 'w_fan', [
        [hear('bl_pick', 5), hear('bl_yn', 5)],
        [hear('bl_pick say_blend', 6), hear('bl_yn', 5)],
        [abc('bl_tiles', 5), hear('bl_pick say_blend', 6)],
        [hear('bl_pick say_blend', 4), abc('bl_tiles', 3), hear('end_sort fs_twin', 4)],
        [hear('bl_pick say_blend', 4), abc('bl_tiles', 4), abc('end_letter lt_first', 4)]]],
      ['Build a word', "Words are made of letters, and each letter says its sound. The letters a, e, i, o and u like to sit in the middle. Let's find the missing letter!", 'w_pig', [
        [abc('vw_hear', 5), read('rd_miss', 5)],
        [read('rd_last', 4), read('rd_build', 3), abc('vw_hear rd_miss', 4)],
        [read('rd_mid', 6), read('rd_miss rd_last', 5)],
        [read('rd_miss rd_last rd_mid', 6), hear('bl_pick say_blend', 3), abc('end_letter', 3)],
        [read('rd_build', 3), read('rd_mid rd_miss', 4), abc('bl_tiles say_letter', 4)]]],
      ['Read a word', 'Look at the letters. Say each sound, then put the sounds together. That is reading!', 'w_bed', [
        [read('rd_pic', 5), read('rd_hear', 5)],
        [read('rd_pic', 6), read('rd_hear say_read', 5)],
        [read('rd_word', 5), read('rd_hear say_read', 6)],
        [read('rd_word say_read', 6), read('rd_build', 3), abc('bl_tiles', 3)],
        [read('rd_hear say_read', 4), read('rd_word', 4), read('rd_last rd_mid', 4)]]],
      ['Word families', 'Some words have the same ending. Cat, hat and bat all end with at. They are a word family, and they rhyme!', 'w_hat', [
        [read('rd_fam', 5), read('rd_yn', 5)],
        [read('rd_fam', 6), read('rd_yn', 5)],
        [read('rd_odd', 4), read('fam_sort', 3), read('rd_fam rd_yn', 5)],
        [read('rd_fam rd_odd', 6), read('rd_word say_read', 3), hear('rh_pick say_rhyme', 3)],
        [read('rd_fam rd_yn', 4), read('rd_odd', 4), read('rd_hear say_read', 4)]]],
      ['Big review', "You know sounds, letters, rhymes and words! Let's play a little of everything.", 'w_kite', [
        [read('bl_word', 5), read('rd_first', 5)],
        [read('bl_word', 5), read('rd_first', 6)],
        [read('rd_end', 5), read('bl_word rd_first', 6)],
        [hear('fs_twin say_first rh_pick say_rhyme', 4), hear('syl_count say_last end_pick say_blend', 4), abc('lt_twin say_letter', 4)],
        [read('bl_word rd_first rd_end', 4), read('rd_build fam_sort', 4), read('rd_fam rd_yn rd_hear rd_odd say_read', 5)]]],
      ['Short vowels', 'The letters a, e, i, o and u say short sounds in the middle of a word. Cat has a. Pig has i. Listen for the middle sound!', 'w_bag', [
        [hear('vw_pick', 5), read('vw_word', 5)],
        [hear('vw_pick', 4), hear('vw_sort', 3), read('vw_word say_vowel', 5)],
        [hear('vw_sort', 3), hear('vw_pick', 4), read('vw_word say_vowel', 5)],
        [read('vw_word say_vowel', 5), hear('vw_sort', 3), read('rd_mid rd_fam', 4)],
        [hear('vw_pick vw_sort', 4), read('vw_word say_vowel', 4), read('rd_build say_read', 4)]]],
      ['Read more words', 'Say each sound, then put the sounds together. B, u, g. Bug! Now you can read lots of new words.', 'w_jam', [
        [read('rd2_pic', 5), read('rd2_word', 5)],
        [read('rd2_pic', 4), read('rd2_build', 3), read('rd2_word say_read2', 5)],
        [read('rd2_build', 3), read('rd2_pic', 4), read('rd2_word say_read2', 5)],
        [read('rd2_word say_read2', 5), read('rd2_build', 3), hear('vw_pick bl_pick', 4)],
        [read('rd2_pic rd2_word', 4), read('rd2_build say_read2', 4), read('vw_word rd_build', 4)]]],
      ['Sounds in a word', "Every word is made of sounds. Cat has three sounds. Nest has four: n, e, s, t. Let's count the sounds!", 'w_nest', [
        [hear('sg_count', 5), hear('sg_where', 5)],
        [hear('sg_count', 4), hear('sg_sort', 3), hear('sg_where say_seg', 5)],
        [hear('sg_sort', 3), hear('sg_count', 4), hear('sg_where say_seg', 5)],
        [hear('sg_where say_seg', 5), hear('sg_sort', 3), read('rd_build rd2_build', 4)],
        [hear('sg_count sg_where', 4), hear('sg_sort say_seg', 4), hear('syl_sort say_blend', 4)]]],
      ['Sh, ch and th', 'Some letters work as a team. S and h say sh, like in ship. C and h say ch, like in chick. T and h say th, like in thread.', 'm_shell', [
        [hear('dg_pick', 5), abc('dg_letters', 5)],
        [hear('dg_pick', 4), hear('dg_sort', 3), abc('dg_letters say_dig', 5)],
        [read('dg_read', 4), hear('dg_sort', 3), abc('dg_letters say_dig', 5)],
        [read('dg_read say_dig', 5), hear('dg_sort', 3), hear('fs_twin sg_where', 4)],
        [hear('dg_pick dg_read', 4), abc('dg_letters say_dig', 4), hear('fs_sort say_first', 4)]]],
      ['Two sounds at the start', 'Some words start with two sounds side by side. Star starts with s and t. Frog starts with f and r. Listen for both!', 'm_frog', [
        [hear('bn_pick', 5), abc('bn_two', 5)],
        [hear('bn_pick', 4), hear('bn_sort', 3), abc('bn_two say_bn', 5)],
        [hear('bn_sort', 3), hear('bn_pick', 4), abc('bn_two say_bn', 5)],
        [abc('bn_two say_bn', 5), hear('bn_sort', 3), hear('dg_pick dg_sort', 4)],
        [hear('bn_pick bn_two', 4), hear('bn_sort say_bn', 4), hear('sg_where say_seg', 4)]]],
      ['Big and small letters', 'Every letter has a big shape and a small shape. Big B and small b are the same letter. They say the same sound!', 'w_bear', [
        [abc('cap_match', 5), abc('cap_pic', 5)],
        [abc('cap_match', 4), abc('cap_sort', 3), abc('cap_pic say_cap', 5)],
        [abc('cap_sort', 3), abc('cap_match', 4), abc('cap_pic say_cap', 5)],
        [abc('cap_pic say_cap', 5), abc('cap_sort', 3), abc('lt_twin lt_sort', 4)],
        [abc('cap_match cap_pic', 4), abc('cap_sort say_cap', 4), hear('bn_pick say_dig', 4)]]],
      ['Words we see a lot', 'Some words are everywhere: the, and, is, to. We learn to know them at a glance. Look for them in books!', 'w_key', [
        [read('sw_hear', 5), read('sw_same', 5)],
        [read('sw_hear', 4), read('sw_build', 3), read('sw_same say_sight', 5)],
        [read('sw_build', 3), read('sw_hear', 4), read('sw_same say_sight', 5)],
        [read('sw_same say_sight', 5), read('sw_build', 3), read('rd2_pic cap_match', 4)],
        [read('sw_hear sw_same', 4), read('sw_build say_sight', 4), read('rd_fam say_read2', 4)]]],
      ['More words we know', 'Here are more words we see every day: you, me, she, like, play. The more we see them, the faster we read them!', 'w_boat', [
        [read('sw2_hear', 5), read('sw2_spot', 5)],
        [read('sw2_hear', 4), read('sw2_build', 3), read('sw2_spot say_sight2', 5)],
        [read('sw2_build', 3), read('sw2_hear', 4), read('sw2_spot say_sight2', 5)],
        [read('sw2_spot say_sight2', 5), read('sw2_build', 3), read('sw_hear sw_build', 4)],
        [read('sw2_hear sw2_spot', 4), read('sw2_build say_sight2', 4), read('sw_same say_sight', 4)]]],
      ['Read a sentence', 'Words go together to tell us more. I see a cat. It is a dog. Read the words, then find the picture!', 'w_dog', [
        [read('ph_pic', 5), read('ph_yn', 5)],
        [read('ph_pic', 4), read('ph_gap', 4), read('ph_yn say_phrase', 4)],
        [read('ph_gap', 4), read('ph_pic', 4), read('ph_yn say_phrase', 4)],
        [read('ph_gap say_phrase', 5), read('sw2_build', 3), read('sw2_spot sw_hear', 4)],
        [read('ph_pic ph_yn', 4), read('ph_gap say_phrase', 4), read('rd2_build sw_same', 4)]]],
      ['Make a sentence', 'A sentence tells us something. It starts with a big letter and ends with a dot. Put the words in the right order!', 'w_goat', [
        [read('sn_pick', 5), read('sn_hear', 5)],
        [read('sn_pick', 4), read('sn_order', 3), read('sn_hear say_sentence', 5)],
        [read('sn_order', 3), read('sn_pick', 4), read('sn_hear say_sentence', 5)],
        [read('sn_hear say_sentence', 5), read('sn_order', 3), read('ph_gap ph_pic', 4)],
        [read('sn_pick sn_order', 4), read('sn_hear say_sentence', 4), read('sw2_spot say_phrase', 4)]]],
      ['Who, what, where?', 'Listen carefully! The pig is on the bed. Who is on the bed? The pig! Where is the pig? On the bed!', 'w_house', [
        [hear('qw_who', 5), hear('qw_where', 5)],
        [hear('qw_who', 4), hear('qw_what', 4), hear('qw_where say_answer', 4)],
        [hear('qw_what', 4), hear('qw_who', 4), hear('qw_where say_answer', 4)],
        [hear('qw_where say_answer', 5), hear('qw_what', 3), read('sn_hear sn_pick', 4)],
        [hear('qw_who qw_what', 4), hear('qw_where say_answer', 4), read('sn_order say_sentence', 4)]]],
      ['Story time', 'Stories happen in order: first, next, last. First an egg, next it cracks, last a chick! What happens next?', 'd_chick', [
        [read('st_next', 5), read('st_first', 5)],
        [read('st_next', 4), read('st_order', 3), read('st_first say_story', 5)],
        [read('st_order', 3), read('st_next', 4), read('st_first say_story', 5)],
        [read('st_first say_story', 4), read('st_order', 3), hear('qw_who qw_what', 4)],
        [read('st_next st_order', 4), read('st_first say_story', 4), hear('qw_where say_answer', 4)]]],
    ] };
})(window.LG = window.LG || {});

/* Rhyme Time (spec 4.2). One tap chooses; with a grown-up alongside, some questions are spoken answers the grown-up confirms.
   - pick: Ollie says a word; tap the picture that rhymes. Beginner shows 3 pictures (2 when the round is easing off, FB-010 / LVL-009);
     Kindergarten shows 3 from short-vowel CVC families, one of them starting with the same sound (RT-010, RT-AC-003).
   - "Does it rhyme?" (Beginner): two words, thumbs up or thumbs down (RT-005). A coin flip for a guesser, so at most one question in three.
   - odd one out (Kindergarten): three words, tap the one that does not rhyme (RT-006).
   - say a rhyme (every level, only when a grown-up is playing along; RT-002/003/018): "Say a word that rhymes with cat."
     The grown-up taps the tick or "try again". At Beginner and Kindergarten a made-up word counts.
   Hints (RT-017): 1 the question again slowly, 2 the rime ("It ends with -at") and one wrong choice goes away when three or more are showing,
   3 Ollie says the rhyming word and she taps it (say items: "Say it with me!").
   Beginner and Kindergarten never print the words: the bubble says what to do, the pictures and Ollie's voice carry the words. */
(function (LG) {
  /* Beginner: single-syllable words with clear rimes, all pictured. [rime, words...] */
  const FAM_B = [['at', 'cat', 'hat', 'bat'], ['og', 'dog', 'frog', 'log'], ['ouse', 'mouse', 'house'], ['ee', 'bee', 'tree', 'key'], ['oon', 'moon', 'spoon'],
    ['ock', 'sock', 'clock'], ['an', 'fan', 'van', 'pan', 'can'], ['air', 'pear', 'bear', 'chair'], ['ail', 'nail', 'snail'], ['uck', 'duck', 'truck'],
    ['en', 'hen', 'pen', 'ten'], ['oat', 'goat', 'boat'], ['ake', 'cake', 'snake'], ['ox', 'fox', 'box'], ['ar', 'car', 'star'], ['un', 'sun', 'bun']];
  /* Kindergarten: 11 short-vowel CVC families (RT-010 asks for at least 10), IN TEACHING ORDER: endings she can stretch and hear first
     (-an -en -un), then the stop endings. The first K_START families are open from the start; one more opens for every K_STEP questions
     answered right on the first try at this level (kOpen). Wrong choices may come from any family. */
  const FAM_K = [['an', 'fan', 'van', 'pan', 'can'], ['en', 'hen', 'pen', 'ten'], ['un', 'sun', 'bun'],
    ['at', 'cat', 'hat', 'bat'], ['ap', 'map', 'cap'], ['ig', 'pig', 'wig'], ['ug', 'bug', 'rug'], ['og', 'dog', 'log'], ['et', 'net', 'jet'], ['op', 'mop', 'top'], ['ox', 'fox', 'box']];
  const K_START = 3, K_STEP = 3;
  const INIT = { cat: 'k', hat: 'h', bat: 'b', dog: 'd', frog: 'f', log: 'l', mouse: 'm', house: 'h', bee: 'b', tree: 't', key: 'k', moon: 'm', spoon: 's', sock: 's', clock: 'k',
    fan: 'f', van: 'v', pan: 'p', can: 'k', pear: 'p', bear: 'b', chair: 'ch', nail: 'n', snail: 's', duck: 'd', truck: 't', hen: 'h', pen: 'p', ten: 't', goat: 'g', boat: 'b',
    cake: 'k', snake: 's', fox: 'f', box: 'b', car: 'k', star: 's', sun: 's', bun: 'b', pig: 'p', wig: 'w', mop: 'm', top: 't', bug: 'b', rug: 'r', net: 'n', jet: 'j', map: 'm', cap: 'k' };
  /* how each rime sounds: [vowel, ending]. Used to find wrong choices that sound nothing like the target (easier rounds, first Kindergarten families). */
  const SND = { at: ['a', 't'], og: ['o', 'g'], ouse: ['ow', 's'], ee: ['ee', ''], oon: ['oo', 'n'], ock: ['o', 'k'], an: ['a', 'n'], air: ['air', ''], ail: ['ay', 'l'], uck: ['u', 'k'],
    en: ['e', 'n'], oat: ['oh', 't'], ake: ['ay', 'k'], ox: ['o', 'ks'], ar: ['ar', ''], un: ['u', 'n'], ig: ['i', 'g'], op: ['o', 'p'], ug: ['u', 'g'], et: ['e', 't'], ap: ['a', 'p'] };
  const farFrom = (r, q) => SND[r][0] !== SND[q][0] && (SND[r][1] !== SND[q][1] || !SND[r][1]);
  /* a made-up rhyme to show the grown-up what counts ("zat"); the few that would be real words get another first letter */
  const SILLY = { ap: 'vap', en: 'ven', ig: 'vig' };
  const silly = r => SILLY[r] || 'z' + r;
  /* a word to judge by ear: in reading mode (js/audio.js) Ollie still says it inside a question (hear: true); the instruction words are read */
  const N = w => ({ k: 'name_' + w, t: w, hear: true });
  const pic = w => LG.art.pic(w);
  const ends = r => (LG.audioPack['rt_end_' + r] ? [{ k: 'rt_end_' + r, t: `It ends with -${r}.` }] : []);
  const card = (w, ok) => ({ id: w, label: w, html: pic(w), hear: [N(w)], ok });
  const FAM = lv => (lv === 'K' ? FAM_K : FAM_B);
  const famOf = (w, lv) => FAM(lv).find(f => f.slice(1).includes(w));
  const YES = { k: 'fb_yes', t: 'Yes!' }, RHYME = { k: 'rt_rhyme', t: 'They rhyme!' }, DIFF = { k: 'rt_diff', t: 'Those end differently.' }, TRY = { k: 'fb_try', t: "Let's try another one." };
  const LISTEN = { k: 'rt_listen_end', t: 'Listen to the end.' }, HOWP = { k: 'rt_how', t: 'Rhyming words sound the same at the end.' };
  const SAYQ = { k: 'new_rt_say', t: 'Say a word that rhymes with' };
  /* the level's "pick" skill; spoken answers are logged under it */
  const PICK = { B: 'pick', K: 'pick3', 1: 'printed', 2: 'teams', 3: 'multi' };
  const SKILLS = {
    B: [{ id: 'pick', label: 'Pick the picture that rhymes' }, { id: 'yn', label: 'Does it rhyme? (yes or no)' }],
    K: [{ id: 'pick3', label: 'Pick the rhyme from three' }, { id: 'odd', label: 'Odd one out' }],
    1: [{ id: 'printed', label: 'Printed word families' }, { id: 'blends', label: 'Blends and digraphs' }, { id: 'cvce', label: 'Silent e families' }, { id: 'chain', label: 'Rhyme chains' }],
    2: [{ id: 'teams', label: 'Vowel teams and r-controlled' }, { id: 'spellings', label: 'Rhymes spelled differently' }, { id: 'couplet', label: 'Finish the poem' }],
    3: [{ id: 'multi', label: 'Two- and three-syllable rhymes' }, { id: 'spelling', label: 'Tricky spellings' }, { id: 'near', label: 'Does it rhyme? (look-alikes)' }, { id: 'poem', label: 'Poems: rhyme and meaning' }],
  };
  /* how many Kindergarten families are open: the stretchy endings first, one more family for every K_STEP first-try answers at K */
  function kOpen(c) {
    if (c.easy) return K_START;
    const n = (c.history || []).reduce((s, i) => s + (i.l === 'K' && i.ft ? 1 : 0), 0);
    return Math.min(FAM_K.length, K_START + Math.floor(n / K_STEP));
  }
  /* the family for this question: not one of the last few, and never the one just asked */
  function pickFam(lv, c) {
    const all = lv === 'K' ? FAM_K.slice(0, kOpen(c)) : FAM_B, rk = c.recent.map(r => r.split(':')[0]), last = rk[rk.length - 1];
    const fresh = all.filter(f => !rk.includes(f[0])), notLast = all.filter(f => f[0] !== last);
    return c.pick(fresh.length ? fresh : notLast.length ? notLast : all);
  }
  /* n words from other families, each from a different family (so two wrong choices never rhyme with each other).
     o.same: one of them starts like `word`, so she has to listen to the end (Kindergarten). o.far: none sounds close to the target rime. */
  function others(lv, fam, n, c, word, o) {
    o = o || {};
    let pool = c.shuffle(FAM(lv).filter(f => f !== fam)); const out = [];
    if (o.far) { const far = pool.filter(f => farFrom(f[0], fam[0])); if (far.length >= n) pool = far; }
    if (o.same && word) { const same = pool.flatMap(f => f.slice(1)).filter(w => INIT[w] === INIT[word]); if (same.length) out.push(c.pick(same)); }
    for (const f of pool) { if (out.length >= n) break; if (!f.slice(1).some(w => out.includes(w))) out.push(c.pick(f.slice(1))); }
    return out.slice(0, n);
  }
  /* Kindergarten keeps its same-first-sound trap unless the round is easing off; the first families and easy rounds get far-away wrong choices */
  const disOpts = (lv, c) => ({ same: lv === 'K' && !c.easy, far: !!c.easy || (lv === 'K' && kOpen(c) < FAM_K.length) });
  const how = [HOWP];
  function pickItem(lv, c, fam, skill) {
    const [word, answer] = c.shuffle(fam.slice(1)), r = fam[0], dis = others(lv, fam, lv === 'B' && c.easy ? 1 : 2, c, word, disOpts(lv, c));
    const cards = c.shuffle([answer].concat(dis)).map(w => card(w, w === answer));
    return {
      key: r, type: 'pick', skill, answer, cards, cls: 'n' + cards.length + ' rt-pick',
      caption: 'Which picture rhymes?',
      prompt: [{ k: 'rt_prompt', t: 'Which one rhymes with' }, N(word)],
      target: `<span class="qpic">${pic(word)}</span>`,
      right: () => ({ caption: 'Yes! They rhyme!', parts: [YES, N(word), N(answer), RHYME] }),
      wrong: cd => ({ caption: 'Those end differently.', parts: [N(word), N(cd.id), DIFF, TRY] }),
      hint2Replace: [N(word)].concat(ends(r)), hint2Caption: `It ends with -${r}.`, hint2Drop: true,
      hint3: [N(answer)],
    };
  }
  function ynItem(lv, c, fam, skill) {
    const rhyme = c.rnd(2) === 0, [a, b0] = c.shuffle(fam.slice(1)), b = rhyme ? b0 : others(lv, fam, 1, c, a, { far: !!c.easy })[0], rb = rhyme ? fam[0] : famOf(b, lv)[0];
    const yes = { id: 'yes', label: 'yes, they rhyme', html: pic('thumbup'), ok: rhyme }, no = { id: 'no', label: 'no, they do not rhyme', html: pic('thumbdown'), ok: !rhyme };
    return {
      key: fam[0] + ':yn', type: 'yn', skill, answer: rhyme ? 'yes' : 'no', cards: [yes, no], cls: 'n2 rt-yn',
      caption: 'Do they rhyme?',
      prompt: [N(a), N(b), { k: 'rt_yn_q', t: 'Do they rhyme?' }],
      target: `<span class="rt-two"><span class="qpic">${pic(a)}</span><span class="qpic">${pic(b)}</span></span>`,
      right: () => rhyme ? { caption: 'Yes! They rhyme!', parts: [YES, N(a), N(b), RHYME] }
                         : { caption: "That's right! Those end differently.", parts: [{ k: 'rt_right', t: "That's right!" }, N(a), N(b), DIFF] },
      wrong: () => rhyme ? { caption: 'Listen to the end.', parts: [LISTEN, N(a), N(b)] }
                         : { caption: 'Those end differently.', parts: [N(a), N(b), DIFF] },
      /* the clue is the two endings, one after the other; she still has to decide */
      hint2Replace: [N(a)].concat(ends(fam[0]), [N(b)], ends(rb)), hint2Caption: 'Listen to the two ends.',
      hint3Replace: [N(a), N(b), rhyme ? RHYME : DIFF, { k: 'hint3', t: 'This one.' }, { k: 'hint3b', t: 'Can you tap it?' }],
    };
  }
  function oddItem(lv, c, fam, skill) {
    const [a, b] = c.shuffle(fam.slice(1)), r = fam[0], odd = others(lv, fam, 1, c, a, disOpts(lv, c))[0], words = c.shuffle([a, b, odd]);
    const cards = words.map(w => card(w, w === odd)), Q = { k: 'rt_odd_q', t: 'Which one does not rhyme?' };
    return {
      key: r + ':odd', type: 'odd', skill, answer: odd, cards, cls: 'n3 rt-odd',
      caption: 'Which one does not rhyme?',
      prompt: words.map(N).concat([Q]), promptShort: [Q],
      target: `<span class="rt-odd-q">${LG.art.pic('thumbdown')}</span>`,
      right: () => ({ caption: 'Yes! That one does not rhyme with the others.', parts: [YES, N(odd), { k: 'rt_odd_yes', t: "doesn't rhyme with the others!" }, N(a), N(b), RHYME] }),
      wrong: cd => { const mate = cd.id === a ? b : a; return { caption: "Those two rhyme. Let's try another one.", parts: [N(cd.id), { k: 'rt_rhymes_with', t: 'rhymes with' }, N(mate), TRY] }; },
      /* the clue names one of the rhyming pair and its ending; two pictures are still in play, and nothing is marked */
      hint2Replace: [N(a)].concat(ends(r), [Q]), hint2Caption: `It ends with -${r}. Which one does not?`,
      hint3: [N(odd)],
    };
  }
  /* Say a rhyme (RT-002/003/018), only with a grown-up alongside. Nothing for the child to tap: she says a word, the grown-up taps the tick or "try again".
     "Try again" walks the ladder: the question slowly, then the rime, then Ollie says a real rhyme and they say it together. */
  function sayRhyme(lv, c, o) {
    const { word, mate, r, key } = o, small = lv === 'B' || lv === 'K', W = small ? N : WK;
    const one = (w, extra) => (small ? `<span class="rt-saypic ${extra || ''}">${pic(w)}</span>` : `<span class="rt-sayw ${extra || ''}">${w}</span>`);
    return LG.kit.sayItem({
      key, skill: PICK[lv], cls: 'rt-say', target: '',
      caption: small ? 'Say a word that rhymes.' : `Say a word that rhymes with ${word}.`,
      prompt: [SAYQ, W(word)],
      stim: `<div class="say-stim rt-stim">${one(word)}</div>`,
      ask: small ? `Grown-up: was it a word that rhymes with ${word}? A made-up word counts ("${silly(r)}" is fine). A word that only starts the same does not.`
                 : `Grown-up: was it a real word that rhymes with ${word}?`,
      clue: r && ends(r).length ? { caption: `It ends with -${r}.`, parts: [W(word)].concat(ends(r)) }
                                : { caption: small ? 'Listen to the end.' : `Listen to the end: ${word}.`, parts: [LISTEN, W(word)] },
      model: { caption: small ? 'They rhyme! Say it with me!' : `${word}, ${mate}. Say it with me!`, parts: [W(word), W(mate)] },
      right: { caption: 'Yes! They rhyme!', parts: [YES, RHYME] },
      again: { caption: 'Rhyming words sound the same at the end.', parts: [HOWP] },
      onHint: n => {   // the model: the rhyming word joins the target on screen
        if (n !== 3) return; const s = document.querySelector('.say-stim');
        if (s && !s.querySelector('.rt-mate')) s.insertAdjacentHTML('beforeend', one(mate, 'rt-mate'));
      },
    });
  }
  /* Is this question a spoken one? Only with a grown-up, only in place of a "pick" question, never first in a round, never two in a row.
     The round plan (round(), below) names the two places; without a plan it is a coin toss after every tapped question (one in three overall). */
  function sayNow(lv, c, sk) {
    if (!c.adult || sk !== PICK[lv] || c.idx === 0) return false;
    const last = c.recent[c.recent.length - 1]; if (last && last.includes(':say:')) return false;
    const K = c.round; if (K && Array.isArray(K.rtSay)) return K.rtSay.includes(c.idx);
    return c.rnd(2) === 0;
  }
  /* ---------- 1st-3rd grade word families (printed words) ---------- */
  const FP = [['ing', 'king', 'ring', 'sing', 'wing', 'swing'], ['ell', 'bell', 'shell', 'well', 'tell', 'fell'], ['ill', 'hill', 'mill', 'will', 'pill', 'fill'], ['ack', 'back', 'black', 'sack', 'track', 'pack'], ['ent', 'tent', 'went', 'bent', 'dent'], ['ump', 'jump', 'bump', 'pump', 'lump'], ['ick', 'kick', 'stick', 'brick', 'chick', 'pick'], ['est', 'nest', 'best', 'rest', 'vest', 'test']];
  const FB = [['ip', 'ship', 'chip', 'whip', 'lip', 'drip', 'trip'], ['ock', 'clock', 'block', 'rock', 'sock'], ['og', 'frog', 'log', 'dog', 'fog'], ['ain', 'train', 'chain', 'brain', 'rain', 'plain'], ['ap', 'clap', 'snap', 'trap', 'flap', 'map'], ['op', 'stop', 'shop', 'drop', 'hop'], ['ail', 'snail', 'trail', 'nail', 'tail'], ['ash', 'crash', 'flash', 'splash', 'cash']];
  const FC = [['ake', 'cake', 'lake', 'snake', 'bake', 'make'], ['ike', 'bike', 'hike', 'like', 'spike'], ['ine', 'nine', 'line', 'pine', 'mine', 'shine'], ['ose', 'rose', 'nose', 'hose', 'close'], ['ate', 'gate', 'late', 'plate', 'skate'], ['ole', 'hole', 'pole', 'mole', 'whole'], ['ope', 'rope', 'hope', 'slope', 'cope'], ['ave', 'cave', 'wave', 'save', 'gave']];
  const FT = [['ain', 'rain', 'train', 'chain', 'brain'], ['eat', 'seat', 'beat', 'heat', 'meat'], ['oat', 'boat', 'coat', 'goat', 'float'], ['ay', 'day', 'play', 'say', 'tray'], ['ee', 'tree', 'bee', 'see', 'free'], ['ar', 'car', 'star', 'jar', 'far'], ['ark', 'park', 'dark', 'bark', 'shark'], ['orn', 'corn', 'horn', 'born', 'torn'], ['air', 'chair', 'hair', 'stair', 'fair'], ['ore', 'more', 'store', 'shore', 'core']];
  const SP2 = [[['bear', 'chair', 'hair', 'pear'], 'hear'], [['night', 'kite', 'bite', 'white'], 'eight'], [['blue', 'shoe', 'zoo', 'two'], 'toe'], [['boat', 'note', 'goat', 'vote'], 'got'], [['sky', 'fly', 'pie', 'eye'], 'key'], [['tree', 'sea', 'key', 'bee'], 'bed'], [['rain', 'plane', 'train', 'cane'], 'ran'], [['snail', 'whale', 'tale', 'pail'], 'tall'], [['moon', 'spoon', 'tune', 'June'], 'mop'], [['phone', 'cone', 'bone', 'stone'], 'gone'], [['meat', 'feet', 'street', 'sweet'], 'met'], [['snow', 'toe', 'low', 'go'], 'cow']];   // [rhyming words spelled differently, look-alike word that does not rhyme]
  const SP3 = [[['snow', 'toe', 'go', 'though'], 'now'], [['blue', 'shoe', 'new', 'through'], 'toe'], [['eight', 'late', 'wait', 'great'], 'height'], [['would', 'good', 'wood', 'stood'], 'food'], [['bread', 'head', 'said', 'red'], 'bead'], [['done', 'sun', 'one', 'run'], 'gone'], [['weigh', 'day', 'they', 'play'], 'why']];
  const ML = [['kitten', 'mitten', 'bitten'], ['flower', 'tower', 'shower', 'power'], ['butter', 'flutter', 'mutter', 'gutter'], ['dinner', 'winner', 'thinner', 'spinner'], ['pocket', 'rocket', 'locket', 'socket'], ['dragon', 'wagon'], ['spider', 'cider'], ['remember', 'December', 'September'], ['potato', 'tomato']];
  const NEAR = [['cat', 'cut'], ['pen', 'pan'], ['love', 'move'], ['bear', 'hear'], ['phone', 'gone'], ['mop', 'mope'], ['tap', 'tape'], ['bit', 'bite'], ['pin', 'pine'], ['good', 'food'], ['low', 'cow'], ['bread', 'bead'], ['done', 'gone'], ['eight', 'height']];
  /* poems: [id, line one, line two stem, right word, rhymes but makes no sense, does not rhyme]. The last word must never be the more sensible ending. */
  const CP = { 2: [['c1', 'I saw a fox', 'hiding in a', 'box', 'socks', 'bear'], ['c2', 'The cat sat down', 'and wore a', 'crown', 'clown', 'hat'], ['c3', 'The sun is high', 'up in the', 'sky', 'fly', 'tree'], ['c4', 'I like to play', 'on a sunny', 'day', 'hay', 'night'], ['c5', 'The pig is big', 'and wears a', 'wig', 'jig', 'hat'], ['c6', 'We went to the lake', 'and ate some', 'cake', 'bake', 'fish'], ['c7', 'A bird can sing', 'and flap its', 'wing', 'king', 'tail']], 3: [['d1', 'I lost my mitten', 'and found my sleepy', 'kitten', 'bitten', 'puppy'], ['d2', 'The puppy is snappy', 'and his tail is', 'happy', 'sappy', 'green'], ['d3', 'We ate our dinner', 'and the cook was a', 'winner', 'thinner', 'chef'], ['d4', 'The princess in the tower', 'picked a pretty', 'flower', 'shower', 'rose'], ['d5', 'We had such nice weather', 'and we played all day', 'together', 'feather', 'long']] };

  const WK = w => { const P = LG.audioPack; return { k: P['name_' + w] ? 'name_' + w : P['sw_w_' + w] ? 'sw_w_' + w : 'rw_' + w, t: w, hear: true }; };
  const safePic = w => { try { return LG.art.pic(w) || ''; } catch (e) { return ''; } };
  const wordHTML = (w, withPic) => { const p = withPic && safePic(w); return p ? `<span class="rt-pw"><span class="rt-pwp">${p}</span><b>${w}</b></span>` : `<span class="rt-word">${w}</span>`; };
  const wcard = (w, ok, withPic) => ({ id: w, label: w, html: wordHTML(w, withPic), hear: [WK(w)], ok });
  const HOW2 = [{ k: 'rt_how2', t: 'Look at the words. Tap the one that rhymes.' }];
  const tw = (w, withPic) => `<span class="rt-tw">${wordHTML(w, withPic)}</span>`;
  /* one word from each of n different groups: two wrong choices never rhyme with each other */
  const spread = (c, groups, n) => c.shuffle(groups).slice(0, n).map(g => c.pick(g));

  /* a rhyme pick over printed words: the target, three words, one rhymes */
  function printedItem(lv, c, fams, skill, withPic) {
    const rec = fams.filter(f => !c.recent.some(r => r.split(':')[0] === f[0] + skill));
    const fam = c.pick(rec.length ? rec : fams), [word, answer] = c.shuffle(fam.slice(1));
    /* two wrong words from two different families (they must not rhyme with each other); one starts like the target unless the round is easing off */
    const rest = fams.filter(f => f !== fam), same = rest.flatMap(f => f.slice(1)).filter(w => w[0] === word[0]);
    const dis = []; if (same.length && !c.easy) dis.push(c.pick(same));
    for (const f of c.shuffle(rest)) { if (dis.length >= 2) break; if (!f.slice(1).some(w => dis.includes(w))) dis.push(c.pick(f.slice(1))); }
    const cards = c.shuffle([answer].concat(dis)).map(w => wcard(w, w === answer, withPic));
    return {
      key: fam[0] + skill + ':' + word, type: 'pick', skill, answer, cards, cls: 'n3 rt-pick rt-print',
      caption: `Which word rhymes with ${word}?`,
      prompt: [{ k: 'rt_prompt', t: 'Which one rhymes with' }, WK(word)], target: tw(word, withPic),
      right: () => ({ caption: `Yes! ${word}, ${answer}. They rhyme!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, WK(word), WK(answer), { k: 'rt_rhyme', t: 'They rhyme!' }] }),
      wrong: cd => ({ caption: `${word}, ${cd.id}. Those end differently.`, parts: [WK(word), WK(cd.id), { k: 'rt_diff', t: 'Those end differently.' }, { k: 'fb_try', t: "Let's try another one." }] }),
      hint2Replace: ends(fam[0]).length ? [WK(word)].concat(ends(fam[0])) : undefined, hint2Caption: `It ends with -${fam[0]}.`, hint2Drop: true,
      hint3: [WK(answer)], hint3Caption: `${answer}! Can you tap it?`,
    };
  }
  /* rhyme chain (RT-007): tap every word that rhymes; a star for each */
  function chainItem(lv, c) {
    const fams = FP.concat(FB, FC), fam = c.pick(fams), mem = c.shuffle(fam.slice(1)), word = mem[0], ans = mem.slice(1, 4);
    const dis = spread(c, fams.filter(f => f !== fam).map(f => f.slice(1)), 3);
    const cards = c.shuffle(ans.concat(dis)).map(w => wcard(w, ans.includes(w), true));
    const it = {
      key: fam[0] + ':chain:' + word, type: 'chain', skill: 'chain', cards, cls: 'n6 rt-pick rt-chain', found: [],
      get answer() { return ans.find(w => !it.found.includes(w)); },
      caption: `Tap every word that rhymes with ${word}.`,
      prompt: [{ k: 'rt_chain', t: 'Tap every word that rhymes with' }, WK(word)], target: tw(word, true),
      right: () => ({ caption: 'They all rhyme!', parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'rt_all', t: 'They all rhyme!' }] }),
      wrong: cd => ({ caption: `${word}, ${cd.id}. Those end differently.`, parts: [WK(word), WK(cd.id), { k: 'rt_diff', t: 'Those end differently.' }, { k: 'fb_try', t: "Let's try another one." }] }),
      hint2Replace: ends(fam[0]).length ? [WK(word)].concat(ends(fam[0])) : undefined, hint2Caption: `It ends with -${fam[0]}.`, hint2Drop: true,
      get hint3() { return [WK(it.answer)]; }, get hint3Caption() { return `${it.answer}! Can you tap it?`; },
      hintEl: () => LG.kit.api.el(it.answer),
    };
    return it;
  }
  /* rhymes spelled differently; one choice looks like the target but does not rhyme */
  function spellItem(lv, c, groups, skill) {
    const rec = groups.filter(g => !c.recent.some(r => r.startsWith(skill + ':' + g[0][0])));
    const g = c.pick(rec.length ? rec : groups), [word, answer] = c.shuffle(g[0]).slice(0, 2);
    /* the look-alike, plus one word from another group. Not from the look-alike's own group (toe and snow would rhyme with each other). */
    const rest = groups.filter(x => x !== g && !x[0].includes(g[1])).flatMap(x => x[0]);
    const dis = [g[1]]; for (const w of c.shuffle(rest)) { if (dis.length >= 2) break; if (!dis.includes(w) && !g[0].includes(w)) dis.push(w); }
    const cards = c.shuffle([answer].concat(dis)).map(w => wcard(w, w === answer, false));
    return {
      key: skill + ':' + g[0][0] + ':' + word, type: 'pick', skill, answer, cards, cls: 'n3 rt-pick rt-print',
      caption: `Which word rhymes with ${word}?`,
      prompt: [{ k: 'rt_prompt', t: 'Which one rhymes with' }, WK(word)], target: tw(word, false),
      right: () => ({ caption: `Yes! ${word}, ${answer}. They rhyme!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, WK(word), WK(answer), { k: 'rt_rhyme', t: 'They rhyme!' }] }),
      wrong: cd => ({ caption: `${word}, ${cd.id}. Those end differently.`, parts: [WK(word), WK(cd.id), { k: 'rt_diff', t: 'Those end differently.' }, { k: 'fb_try', t: "Let's try another one." }] }),
      hint2Drop: true, hint3: [WK(answer)], hint3Caption: `${answer}! Can you tap it?`,
    };
  }
  function multiItem(lv, c) {
    const rec = ML.filter(g => !c.recent.some(r => r.startsWith('multi:' + g[0]))), g = c.pick(rec.length ? rec : ML), [word, answer] = c.shuffle(g);
    const dis = spread(c, ML.filter(x => x !== g), 2);
    const cards = c.shuffle([answer].concat(dis)).map(w => wcard(w, w === answer, false));
    return {
      key: 'multi:' + g[0] + ':' + word, type: 'pick', skill: 'multi', answer, cards, cls: 'n3 rt-pick rt-print',
      caption: `Which word rhymes with ${word}?`,
      prompt: [{ k: 'rt_prompt', t: 'Which one rhymes with' }, WK(word)], target: tw(word, false),
      right: () => ({ caption: `Yes! ${word}, ${answer}. They rhyme!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, WK(word), WK(answer), { k: 'rt_rhyme', t: 'They rhyme!' }] }),
      wrong: cd => ({ caption: `${word}, ${cd.id}. Those end differently.`, parts: [WK(word), WK(cd.id), { k: 'rt_diff', t: 'Those end differently.' }, { k: 'fb_try', t: "Let's try another one." }] }),
      hint2Drop: true, hint3: [WK(answer)], hint3Caption: `${answer}! Can you tap it?`,
    };
  }
  /* does it rhyme? with printed words, including look-alike pairs that do not (3rd grade) */
  function nearItem(lv, c) {
    const rhyme = c.rnd(2) === 0; let a, b;
    if (rhyme) { const g = c.pick(SP2.concat(SP3).map(x => x[0]).concat(ML, FT.map(f => f.slice(1)))); [a, b] = c.shuffle(g); } else [a, b] = c.shuffle(c.pick(NEAR));
    const yes = { id: 'yes', label: 'yes, they rhyme', html: pic('thumbup'), ok: rhyme }, no = { id: 'no', label: 'no, they do not rhyme', html: pic('thumbdown'), ok: !rhyme };
    return {
      key: 'near:' + a + ':' + b, type: 'yn', skill: 'near', answer: rhyme ? 'yes' : 'no', cards: [yes, no], cls: 'n2 rt-yn',
      caption: `${a}, ${b}. Do they rhyme?`,
      prompt: [WK(a), WK(b), { k: 'rt_yn_q', t: 'Do they rhyme?' }],
      target: `<span class="rt-two"><span class="rt-tw">${wordHTML(a)}</span><span class="rt-tw">${wordHTML(b)}</span></span>`,
      right: () => rhyme ? { caption: `Yes! ${a}, ${b}. They rhyme!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, WK(a), WK(b), { k: 'rt_rhyme', t: 'They rhyme!' }] }
                         : { caption: `That's right! ${a}, ${b}. Those end differently.`, parts: [{ k: 'rt_right', t: "That's right!" }, WK(a), WK(b), { k: 'rt_diff', t: 'Those end differently.' }] },
      wrong: () => rhyme ? { caption: `Listen to the end: ${a}, ${b}.`, parts: [{ k: 'rt_listen_end', t: 'Listen to the end.' }, WK(a), WK(b)] }
                         : { caption: `${a}, ${b}. Those end differently.`, parts: [WK(a), WK(b), { k: 'rt_diff', t: 'Those end differently.' }] },
      hint2Replace: [{ k: 'rt_listen_end', t: 'Listen to the end.' }, WK(a), WK(b)], hint2Caption: `Listen to the end: ${a}, ${b}.`,
      hint3Replace: [WK(a), WK(b), rhyme ? RHYME : DIFF, { k: 'hint3', t: 'This one.' }, { k: 'hint3b', t: 'Can you tap it?' }], hint3Caption: 'This one! Can you tap it?',
    };
  }
  /* finish the poem (RT-008): the word has to rhyme AND make sense */
  function poemItem(lv, c, g) {
    const list = CP[g], rec = list.filter(x => !c.recent.includes('poem:' + x[0])), cp = c.pick(rec.length ? rec : list);
    const [id, l1, l2, ans, nons, non] = cp, line = `${l1}, ${l2} ___`, clip = { k: 'rt_cp_' + id, t: `${l1} ${l2}` };
    const cards = c.shuffle([ans, nons, non]).map(w => wcard(w, w === ans, false));
    return {
      key: 'poem:' + id, type: 'poem', skill: lv === '2' ? 'couplet' : 'poem', answer: ans, cards, cls: 'n3 rt-pick rt-print rt-poem',
      caption: line, readCap: `${line} Tap the word that rhymes and makes sense.`,   // reading mode (js/kit.js): the instruction Ollie no longer says
      prompt: [clip, { k: 'rt_poem', t: 'Finish the poem. Tap the word that rhymes and makes sense.' }], promptShort: [clip],
      target: `<span class="rt-poemq">${l1}<br>${l2} ___</span>`,
      right: () => ({ caption: `Yes! ${l1}, ${l2} ${ans}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, clip, WK(ans)] }),
      wrong: cd => cd.id === nons ? { caption: `${cd.id} rhymes, but that doesn't make sense.`, parts: [WK(cd.id), { k: 'rt_nosense', t: "rhymes, but that doesn't make sense." }, { k: 'fb_try', t: "Let's try another one." }] }
                                 : { caption: `Listen to the end. ${l1}, ${l2} ___`, parts: [{ k: 'rt_listen_end', t: 'Listen to the end.' }, clip] },
      hint2Drop: true, hint3: [WK(ans)], hint3Caption: `${ans}! Can you tap it?`,
    };
  }
  /* "say a rhyme" for the printed levels: 1st and 2nd use a word family (the rime is the clue); 3rd uses the longer words that have several real rhymes */
  const SAY3 = ML.filter(g => g.length >= 3 && g[0] !== 'remember');
  function sayUpper(lv, c) {
    const sk = PICK[lv];
    if (lv === '3') {
      const rec = SAY3.filter(g => !c.recent.some(r => r.startsWith('multi:' + g[0]))), g = c.pick(rec.length ? rec : SAY3), [word, mate] = c.shuffle(g);
      return sayRhyme(lv, c, { word, mate, r: '', key: 'multi:' + g[0] + ':say:' + word });
    }
    const fams = lv === '1' ? FP : FT, rec = fams.filter(f => !c.recent.some(r => r.split(':')[0] === f[0] + sk));
    const fam = c.pick(rec.length ? rec : fams), [word, mate] = c.shuffle(fam.slice(1));
    return sayRhyme(lv, c, { word, mate, r: fam[0], key: fam[0] + sk + ':say:' + word });
  }
  const GEN = {
    pick: pickItem, yn: ynItem, pick3: pickItem, odd: oddItem,
    printed: (lv, c) => printedItem(lv, c, FP, 'printed', true), blends: (lv, c) => printedItem(lv, c, FB, 'blends', true), cvce: (lv, c) => printedItem(lv, c, FC, 'cvce', true), chain: chainItem,
    teams: (lv, c) => printedItem(lv, c, FT, 'teams', false), spellings: (lv, c) => spellItem(lv, c, SP2, 'spellings'), couplet: (lv, c) => poemItem(lv, c, 2),
    multi: multiItem, spelling: (lv, c) => spellItem(lv, c, SP3, 'spelling'), near: nearItem, poem: (lv, c) => poemItem(lv, c, 3),
  };
  const upper = lv => lv === '1' || lv === '2' || lv === '3';
  LG.kit.register({
    id: 'rt', total: 6, how: lv => (upper(lv) ? HOW2 : how),
    skills: SKILLS,
    /* Shapes the round the kit planned (the kit calls this once, before the first question).
       - With a grown-up alongside, two questions that are not next to each other and not the first become "say a rhyme" (about one in three).
       - Beginner: thumbs up / thumbs down is a coin flip for a guesser, so it stays at one question in three; the rest are picks.
       - A player's very first question is a pick, so Ollie's demo shows a tap on a picture. */
    round(K, p) {
      const lv = K.level, plan = K.skillPlan, A = LG.kit.api; if (!plan || !plan.length || !SKILLS[lv]) return;
      const demoDone = !!(p && p.kitDemo && p.kitDemo.rt), n = plan.length;
      K.rtSay = [];
      if (K.adult && n >= 4) {
        const pairs = []; for (let i = 1; i < n; i++) for (let j = i + 2; j < n; j++) pairs.push([i, j]);
        K.rtSay = A.pick(pairs); K.rtSay.forEach(i => { plan[i] = PICK[lv]; });
      }
      if (lv === 'B') {
        const max = Math.floor(n / 3), keep = demoDone && plan[0] === 'yn' ? 1 : 0;   // a thumbs question owed from last round (FB-009) stays first
        for (let i = keep; i < n; i++) plan[i] = 'pick';
        let got = keep;
        for (const i of A.shuffle(plan.map((x, i) => i).filter(i => i > 0 && !K.rtSay.includes(i)))) {
          if (got >= max) break;
          if (plan[i - 1] !== 'yn' && plan[i + 1] !== 'yn') { plan[i] = 'yn'; got++; }
        }
      }
      if (!demoDone && !upper(lv)) plan[0] = PICK[lv];
    },
    make(lv, c) {
      const ss = SKILLS[lv] || SKILLS.B, has = id => ss.some(s => s.id === id);
      if (upper(lv)) {
        const sk = has(c.skill) ? c.skill : PICK[lv];
        if (sayNow(lv, c, sk)) return sayUpper(lv, c);
        let it = GEN[sk](lv, c);
        for (let t = 0; t < 8 && c.recent.includes(it.key); t++) it = GEN[sk](lv, c);
        return it;
      }
      /* No skill asked for (not from a planned round): the first question is a pick; after that Beginner mixes in a thumbs question one time in three. */
      const sk = has(c.skill) ? c.skill : c.idx === 0 ? PICK[lv] : lv === 'K' ? c.pick(['pick3', 'odd']) : c.rnd(3) === 0 ? 'yn' : 'pick';
      const fam = pickFam(lv, c);
      if (sayNow(lv, c, sk)) { const [word, mate] = c.shuffle(fam.slice(1)); return sayRhyme(lv, c, { word, mate, r: fam[0], key: fam[0] + ':say:' + word }); }
      return GEN[sk](lv, c, fam, sk);
    },
    tap(id, api) {
      const it = api.K.item; if (it.type !== 'chain') return api.defaultTap(id);
      const c = it.cards.find(x => x.id === id), e = api.el(id); if (!c || !e || it.found.includes(id) || e.classList.contains('gone')) return;
      if (!c.ok) return api.wrong(e, it.wrong(c), { pic: id });
      it.found.push(id);
      if (!it.answer) return api.right(e, it.right(c), { pic: id });
      /* A word found on the way is not a question of its own: a star for each (RT-007), but only the finished chain is logged and scored. */
      e.classList.add('found'); api.addStar(e); api.say([WK(id)]).then(ok => { if (ok) api.armIdle(); });
    },
    /* self-check used by tools/t-rt.js: returns '' when the item is well formed, or what is wrong with it */
    check(it, lv) {
      if (!it.skill || !(SKILLS[lv] || []).some(s => s.id === it.skill)) return 'skill ' + it.skill;
      if (it.say) return it.skill === PICK[lv] ? '' : 'say skill ' + it.skill;
      if (new Set(it.cards.map(cd => cd.id)).size !== it.cards.length) return 'duplicate cards';
      const ok = it.cards.filter(cd => cd.ok).length;
      if (upper(lv)) {
        for (const cd of it.cards) if (cd.id !== 'yes' && cd.id !== 'no' && !LG.audioPack[WK(cd.id).k]) return 'no clip ' + cd.id;
        if (it.type === 'poem' && !LG.audioPack['rt_cp_' + it.key.slice(5)]) return 'no poem clip';
        if (it.type === 'chain' ? ok !== 3 || it.cards.length !== 6 : ok !== 1) return 'right answers ' + ok;
        return '';
      }
      if (ok !== 1) return 'right answers ' + ok;
      if (it.type === 'pick' && it.cards.length !== 3 && !(lv === 'B' && it.cards.length === 2)) return 'choices ' + it.cards.length;
      if (lv === 'K' && it.type !== 'yn') for (const cd of it.cards) if (!FAM_K.some(f => f.includes(cd.id))) return 'non-CVC ' + cd.id;
      if ((it.type === 'odd' || it.type === 'yn') !== (it.skill === 'odd' || it.skill === 'yn')) return 'type ' + it.type + ' as ' + it.skill;
      for (const cd of it.cards) if (cd.id !== 'yes' && cd.id !== 'no' && !LG.art.pic(cd.id)) return 'no pic ' + cd.id;
      if (it.type === 'pick' || it.type === 'odd') {
        const fam = FAM(lv).find(f => f[0] === it.key.split(':')[0]);
        const inFam = it.cards.filter(cd => fam.includes(cd.id)).length;
        if (it.type === 'pick' && inFam !== 1) return 'pick rhymes ' + inFam;
        if (it.type === 'odd' && inFam !== 2) return 'odd rhymes ' + inFam;
        if (new Set(it.cards.map(cd => famOf(cd.id, lv)[0])).size !== (it.type === 'odd' ? 2 : it.cards.length)) return 'two choices from one family';
      }
      return '';
    },
    /* for the test */
    _t: { FAM_B, FAM_K, FP, FB, FC, FT, SP2, SP3, ML, CP, INIT, PICK, K_START, K_STEP },
  });
})(window.LG = window.LG || {});

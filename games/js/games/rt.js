/* Rhyme Time (spec 4.2). Three item types, all one tap:
   - pick: Pip says a word; tap the picture that rhymes. Beginner 2 choices (RT-009), Kindergarten 3 choices
     with CVC word families only, one choice starting with the same sound (RT-010, RT-AC-003).
   - "Does it rhyme?": two words, thumbs up or thumbs down (RT-005).
   - odd one out (Kindergarten): three words, tap the one that does not rhyme (RT-006).
   Hints (RT-017): 1 replay, 2 "it ends with -at" and one wrong choice goes away, 3 Pip says the rhyme.
   "Say a rhyme" (RT-002/003) is not built: picking is by tap only (Chance's one-tap choice, no microphone). */
(function (LG) {
  /* Beginner: single-syllable words with clear rimes, all pictured. [rime, words...] */
  const FAM_B = [['at', 'cat', 'hat', 'bat'], ['og', 'dog', 'frog', 'log'], ['ouse', 'mouse', 'house'], ['ee', 'bee', 'tree', 'key'], ['oon', 'moon', 'spoon'],
    ['ock', 'sock', 'clock'], ['an', 'fan', 'van', 'pan', 'can'], ['air', 'pear', 'bear', 'chair'], ['ail', 'nail', 'snail'], ['uck', 'duck', 'truck'],
    ['en', 'hen', 'pen', 'ten'], ['oat', 'goat', 'boat'], ['ake', 'cake', 'snake'], ['ox', 'fox', 'box'], ['ar', 'car', 'star'], ['un', 'sun', 'bun']];
  /* Kindergarten: 11 short-vowel CVC families (RT-010 asks for at least 10). */
  const FAM_K = [['at', 'cat', 'hat', 'bat'], ['an', 'fan', 'van', 'pan', 'can'], ['ig', 'pig', 'wig'], ['op', 'mop', 'top'], ['ug', 'bug', 'rug'],
    ['et', 'net', 'jet'], ['en', 'hen', 'pen', 'ten'], ['ox', 'fox', 'box'], ['un', 'sun', 'bun'], ['og', 'dog', 'log'], ['ap', 'map', 'cap']];
  const INIT = { cat: 'k', hat: 'h', bat: 'b', dog: 'd', frog: 'f', log: 'l', mouse: 'm', house: 'h', bee: 'b', tree: 't', key: 'k', moon: 'm', spoon: 's', sock: 's', clock: 'k',
    fan: 'f', van: 'v', pan: 'p', can: 'k', pear: 'p', bear: 'b', chair: 'ch', nail: 'n', snail: 's', duck: 'd', truck: 't', hen: 'h', pen: 'p', ten: 't', goat: 'g', boat: 'b',
    cake: 'k', snake: 's', fox: 'f', box: 'b', car: 'k', star: 's', sun: 's', bun: 'b', pig: 'p', wig: 'w', mop: 'm', top: 't', bug: 'b', rug: 'r', net: 'n', jet: 'j', map: 'm', cap: 'k' };
  const N = w => ({ k: 'name_' + w, t: w });
  const pic = w => LG.art.pic(w);
  const ends = r => ({ k: 'rt_end_' + r, t: `It ends with -${r}.` });
  const card = (w, ok) => ({ id: w, label: w, html: pic(w), hear: [N(w)], ok });
  const FAM = lv => (lv === 'K' ? FAM_K : FAM_B);
  const famOf = (w, lv) => FAM(lv).find(f => f.slice(1).includes(w));
  /* Words from other families; at Kindergarten one starts like `word`, so she has to listen to the end. */
  function others(lv, fam, n, c, word) {
    const pool = c.shuffle(FAM(lv).filter(f => f !== fam)), out = [];
    if (lv === 'K' && word) { const same = pool.flatMap(f => f.slice(1)).filter(w => INIT[w] === INIT[word]); if (same.length) out.push(c.pick(same)); }
    for (const f of pool) { if (out.length >= n) break; if (!f.slice(1).some(w => out.includes(w))) out.push(c.pick(f.slice(1))); }
    return out.slice(0, n);
  }
  const how = [{ k: 'rt_how', t: 'Rhyming words sound the same at the end.' }];
  function pickItem(lv, c, fam) {
    const [word, answer] = c.shuffle(fam.slice(1)), dis = others(lv, fam, lv === 'K' ? 2 : 1, c, word);
    const cards = c.shuffle([answer].concat(dis)).map(w => card(w, w === answer));
    return {
      key: fam[0], type: 'pick', answer, cards, cls: 'n' + cards.length + ' rt-pick',
      caption: `Which one rhymes with ${word}?`,
      prompt: [{ k: 'rt_prompt', t: 'Which one rhymes with' }, N(word)],
      target: `<span class="qpic">${pic(word)}</span>`,
      right: () => ({ caption: `Yes! ${word}, ${answer}. They rhyme!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, N(word), N(answer), { k: 'rt_rhyme', t: 'They rhyme!' }] }),
      wrong: cd => ({ caption: `${word}, ${cd.id}. Those end differently.`, parts: [N(word), N(cd.id), { k: 'rt_diff', t: 'Those end differently.' }, { k: 'fb_try', t: "Let's try another one." }] }),
      hint2Replace: [ends(fam[0])], hint2Caption: `It ends with -${fam[0]}.`, hint2Drop: true,
      hint3: [N(answer)], hint3Caption: `${answer}! Can you tap it?`,
    };
  }
  function ynItem(lv, c, fam) {
    const rhyme = c.rnd(2) === 0, [a, b0] = c.shuffle(fam.slice(1)), b = rhyme ? b0 : others(lv, fam, 1, c, a)[0];
    const yes = { id: 'yes', label: 'yes, they rhyme', html: pic('thumbup'), ok: rhyme }, no = { id: 'no', label: 'no, they do not rhyme', html: pic('thumbdown'), ok: !rhyme };
    return {
      key: fam[0] + ':yn', type: 'yn', answer: rhyme ? 'yes' : 'no', cards: [yes, no], cls: 'n2 rt-yn',
      caption: `${a}, ${b}. Do they rhyme?`,
      prompt: [N(a), N(b), { k: 'rt_yn_q', t: 'Do they rhyme?' }],
      target: `<span class="rt-two"><span class="qpic">${pic(a)}</span><span class="qpic">${pic(b)}</span></span>`,
      right: () => rhyme ? { caption: `Yes! ${a}, ${b}. They rhyme!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, N(a), N(b), { k: 'rt_rhyme', t: 'They rhyme!' }] }
                         : { caption: `That's right! ${a}, ${b}. Those end differently.`, parts: [{ k: 'rt_right', t: "That's right!" }, N(a), N(b), { k: 'rt_diff', t: 'Those end differently.' }] },
      wrong: () => rhyme ? { caption: `Listen to the end: ${a}, ${b}.`, parts: [{ k: 'rt_listen_end', t: 'Listen to the end.' }, N(a), N(b)] }
                         : { caption: `${a}, ${b}. Those end differently.`, parts: [N(a), N(b), { k: 'rt_diff', t: 'Those end differently.' }] },
      hint2Replace: [N(a), N(b)], hint2Caption: `${a}, ${b}`,
      hint3: [], hint3Caption: 'This one! Can you tap it?',
    };
  }
  function oddItem(lv, c, fam) {
    const [a, b] = c.shuffle(fam.slice(1)), odd = others(lv, fam, 1, c, a)[0], words = c.shuffle([a, b, odd]);
    const cards = words.map(w => card(w, w === odd));
    return {
      key: fam[0] + ':odd', type: 'odd', answer: odd, cards, cls: 'n3 rt-odd',
      caption: `${words.join(', ')}. Which one does not rhyme?`,
      prompt: words.map(N).concat([{ k: 'rt_odd_q', t: 'Which one does not rhyme?' }]),
      promptShort: [{ k: 'rt_odd_q', t: 'Which one does not rhyme?' }],
      target: `<span class="rt-odd-q">${LG.art.pic('thumbdown')}</span>`,
      right: () => ({ caption: `Yes! ${odd} doesn't rhyme with the others.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, N(odd), { k: 'rt_odd_yes', t: "doesn't rhyme with the others!" }, N(a), N(b), { k: 'rt_rhyme', t: 'They rhyme!' }] }),
      wrong: cd => { const mate = cd.id === a ? b : a; return { caption: `${cd.id} rhymes with ${mate}. Let's try another one.`, parts: [N(cd.id), { k: 'rt_rhymes_with', t: 'rhymes with' }, N(mate), { k: 'fb_try', t: "Let's try another one." }] }; },
      hint2Replace: [N(a), N(b), { k: 'rt_rhyme', t: 'They rhyme!' }], hint2Caption: `${a}, ${b}. They rhyme!`, hintEl: () => document.querySelector(`[data-act="k-card"][data-id="${odd}"]`),
      hint3: [N(odd)], hint3Caption: `${odd}! Can you tap it?`,
    };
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
  /* poems: [id, line one, line two stem, right word, rhymes but makes no sense, does not rhyme] */
  const CP = { 2: [['c1', 'I saw a fox', 'hiding in a', 'box', 'socks', 'bear'], ['c2', 'The cat sat down', 'and wore a', 'crown', 'clown', 'hat'], ['c3', 'The sun is high', 'up in the', 'sky', 'fly', 'tree'], ['c4', 'I like to play', 'on a sunny', 'day', 'hay', 'night'], ['c5', 'The pig is big', 'and wears a', 'wig', 'jig', 'hat'], ['c6', 'We went to the lake', 'and ate some', 'cake', 'bake', 'fish'], ['c7', 'A bird can sing', 'and flap its', 'wing', 'thing', 'tail']], 3: [['d1', 'I lost my mitten', 'and found my sleepy', 'kitten', 'bitten', 'puppy'], ['d2', 'The puppy is snappy', 'and his tail is', 'happy', 'sappy', 'wagging'], ['d3', 'We ate our dinner', 'and the cook was a', 'winner', 'thinner', 'chef'], ['d4', 'The princess in the tower', 'picked a pretty', 'flower', 'shower', 'rose'], ['d5', 'We had such nice weather', 'and we played all day', 'together', 'feather', 'long']] };

  const WK = w => { const P = LG.audioPack; return { k: P['name_' + w] ? 'name_' + w : P['sw_w_' + w] ? 'sw_w_' + w : 'rw_' + w, t: w }; };
  const safePic = w => { try { return LG.art.pic(w) || ''; } catch (e) { return ''; } };
  const wordHTML = (w, withPic) => { const p = withPic && safePic(w); return p ? `<span class="rt-pw"><span class="rt-pwp">${p}</span><b>${w}</b></span>` : `<span class="rt-word">${w}</span>`; };
  const wcard = (w, ok, withPic) => ({ id: w, label: w, html: wordHTML(w, withPic), hear: [WK(w)], ok });
  const endClip = r => (LG.audioPack['rt_end_' + r] ? [{ k: 'rt_end_' + r, t: `It ends with... ${r}.` }] : []);
  const HOW2 = [{ k: 'rt_how2', t: 'Look at the words. Tap the one that rhymes.' }];
  const tw = (w, withPic) => `<span class="rt-tw">${wordHTML(w, withPic)}</span>`;
  const sample = (c, arr, n, not) => c.shuffle(arr.filter(x => !(not || []).includes(x))).slice(0, n);

  /* a rhyme pick over printed words: the target, three words, one rhymes */
  function printedItem(lv, c, fams, skill, withPic) {
    const rec = fams.filter(f => !c.recent.some(r => r.split(':')[0] === f[0] + skill));
    const fam = c.pick(rec.length ? rec : fams), [word, answer] = c.shuffle(fam.slice(1));
    const pool = fams.filter(f => f !== fam).flatMap(f => f.slice(1)), same = pool.filter(w => w[0] === word[0]);
    const dis = []; if (same.length) dis.push(c.pick(same));
    for (const w of c.shuffle(pool)) { if (dis.length >= 2) break; if (!dis.includes(w)) dis.push(w); }
    const cards = c.shuffle([answer].concat(dis)).map(w => wcard(w, w === answer, withPic));
    return {
      key: fam[0] + skill + ':' + word, type: 'pick', skill, answer, cards, cls: 'n3 rt-pick rt-print',
      caption: `Which word rhymes with ${word}?`,
      prompt: [{ k: 'rt_prompt', t: 'Which one rhymes with' }, WK(word)], target: tw(word, withPic),
      right: () => ({ caption: `Yes! ${word}, ${answer}. They rhyme!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, WK(word), WK(answer), { k: 'rt_rhyme', t: 'They rhyme!' }] }),
      wrong: cd => ({ caption: `${word}, ${cd.id}. Those end differently.`, parts: [WK(word), WK(cd.id), { k: 'rt_diff', t: 'Those end differently.' }, { k: 'fb_try', t: "Let's try another one." }] }),
      hint2Replace: endClip(fam[0]).length ? endClip(fam[0]) : undefined, hint2Caption: `It ends with -${fam[0]}.`, hint2Drop: true,
      hint3: [WK(answer)], hint3Caption: `${answer}! Can you tap it?`,
    };
  }
  /* rhyme chain (RT-007): tap every word that rhymes; a star for each */
  function chainItem(lv, c) {
    const fams = FP.concat(FB, FC), fam = c.pick(fams), mem = c.shuffle(fam.slice(1)), word = mem[0], ans = mem.slice(1, 4);
    const dis = sample(c, fams.filter(f => f !== fam).flatMap(f => f.slice(1)), 3);
    const cards = c.shuffle(ans.concat(dis)).map(w => wcard(w, ans.includes(w), true));
    const it = {
      key: fam[0] + ':chain:' + word, type: 'chain', skill: 'chain', cards, cls: 'n6 rt-pick rt-chain', found: [],
      get answer() { return ans.find(w => !it.found.includes(w)); },
      caption: `Tap every word that rhymes with ${word}.`,
      prompt: [{ k: 'rt_chain', t: 'Tap every word that rhymes with' }, WK(word)], target: tw(word, true),
      right: () => ({ caption: 'They all rhyme!', parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'rt_all', t: 'They all rhyme!' }] }),
      wrong: cd => ({ caption: `${word}, ${cd.id}. Those end differently.`, parts: [WK(word), WK(cd.id), { k: 'rt_diff', t: 'Those end differently.' }, { k: 'fb_try', t: "Let's try another one." }] }),
      hint2Replace: endClip(fam[0]).length ? endClip(fam[0]) : undefined, hint2Caption: `It ends with -${fam[0]}.`,
      get hint3() { return [WK(it.answer)]; }, get hint3Caption() { return `${it.answer}! Can you tap it?`; },
      hintEl: () => document.querySelector(`[data-act="k-card"][data-id="${it.answer}"]`),
    };
    return it;
  }
  /* rhymes spelled differently; one choice looks like the target but does not rhyme */
  function spellItem(lv, c, groups, skill) {
    const rec = groups.filter(g => !c.recent.some(r => r.startsWith(skill + ':' + g[0][0])));
    const g = c.pick(rec.length ? rec : groups), [word, answer] = c.shuffle(g[0]).slice(0, 2);
    const others = groups.filter(x => x !== g).flatMap(x => x[0]);
    const dis = [g[1]]; for (const w of c.shuffle(others)) { if (dis.length >= 2) break; if (!dis.includes(w) && !g[0].includes(w)) dis.push(w); }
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
    const dis = sample(c, ML.filter(x => x !== g).flatMap(x => x), 2);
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
      hint2Replace: [WK(a), WK(b)], hint2Caption: `${a}, ${b}`, hint3: [], hint3Caption: 'This one! Can you tap it?',
    };
  }
  /* finish the poem (RT-008): the word has to rhyme AND make sense */
  function poemItem(lv, c, g) {
    const list = CP[g], rec = list.filter(x => !c.recent.includes('poem:' + x[0])), cp = c.pick(rec.length ? rec : list);
    const [id, l1, l2, ans, nons, non] = cp, line = `${l1}, ${l2} ___`, clip = { k: 'rt_cp_' + id, t: `${l1} ${l2}` };
    const cards = c.shuffle([ans, nons, non]).map(w => wcard(w, w === ans, false));
    return {
      key: 'poem:' + id, type: 'poem', skill: lv === '2' ? 'couplet' : 'poem', answer: ans, cards, cls: 'n3 rt-pick rt-print rt-poem',
      caption: line, prompt: [clip, { k: 'rt_poem', t: 'Finish the poem. Tap the word that rhymes and makes sense.' }], promptShort: [clip],
      target: `<span class="rt-poemq">${l1}<br>${l2} ___</span>`,
      right: () => ({ caption: `Yes! ${l1}, ${l2} ${ans}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, clip, WK(ans)] }),
      wrong: cd => cd.id === nons ? { caption: `${cd.id} rhymes, but that doesn't make sense.`, parts: [WK(cd.id), { k: 'rt_nosense', t: "rhymes, but that doesn't make sense." }, { k: 'fb_try', t: "Let's try another one." }] }
                                 : { caption: `Listen to the end. ${l1}, ${l2} ___`, parts: [{ k: 'rt_listen_end', t: 'Listen to the end.' }, clip] },
      hint2Drop: true, hint3: [WK(ans)], hint3Caption: `${ans}! Can you tap it?`,
    };
  }
  const GEN = {
    printed: (lv, c) => printedItem(lv, c, FP, 'printed', true), blends: (lv, c) => printedItem(lv, c, FB, 'blends', true), cvce: (lv, c) => printedItem(lv, c, FC, 'cvce', true), chain: chainItem,
    teams: (lv, c) => printedItem(lv, c, FT, 'teams', false), spellings: (lv, c) => spellItem(lv, c, SP2, 'spellings'), couplet: (lv, c) => poemItem(lv, c, 2),
    multi: multiItem, spelling: (lv, c) => spellItem(lv, c, SP3, 'spelling'), near: nearItem, poem: (lv, c) => poemItem(lv, c, 3),
  };
  const DEF = { 1: 'printed', 2: 'teams', 3: 'multi' };
  LG.kit.register({
    id: 'rt', total: 6, how: lv => (lv === '1' || lv === '2' || lv === '3' ? HOW2 : how),
    skills: {
      1: [{ id: 'printed', label: 'Printed word families' }, { id: 'blends', label: 'Blends and digraphs' }, { id: 'cvce', label: 'Silent e families' }, { id: 'chain', label: 'Rhyme chains' }],
      2: [{ id: 'teams', label: 'Vowel teams and r-controlled' }, { id: 'spellings', label: 'Rhymes spelled differently' }, { id: 'couplet', label: 'Finish the poem' }],
      3: [{ id: 'multi', label: 'Two- and three-syllable rhymes' }, { id: 'spelling', label: 'Tricky spellings' }, { id: 'near', label: 'Does it rhyme? (look-alikes)' }, { id: 'poem', label: 'Poems: rhyme and meaning' }],
    },
    make(lv, c) {
      if (lv === '1' || lv === '2' || lv === '3') {
        const sk = c.skill || DEF[lv]; let it = GEN[sk](lv, c);
        for (let t = 0; t < 8 && c.recent.includes(it.key); t++) it = GEN[sk](lv, c);
        return it;
      }
      const fams = FAM(lv).filter(f => !c.recent.some(r => r.split(':')[0] === f[0]));
      const fam = c.pick(fams.length ? fams : FAM(lv));
      // Beginner: pick and "does it rhyme?"; Kindergarten adds odd one out. The first item is always a pick (Pip's demo).
      const types = lv === 'K' ? ['pick', 'pick', 'yn', 'odd', 'odd'] : ['pick', 'pick', 'yn', 'yn'];
      const t = c.idx === 0 ? 'pick' : c.pick(types);
      return t === 'yn' ? ynItem(lv, c, fam) : t === 'odd' ? oddItem(lv, c, fam) : pickItem(lv, c, fam);
    },
    tap(id, api) {
      const it = api.K.item; if (it.type !== 'chain') return api.defaultTap(id);
      const c = it.cards.find(x => x.id === id), e = api.el(id); if (!c || !e || it.found.includes(id)) return;
      if (!c.ok) return api.wrong(e, it.wrong(c), { pic: id });
      it.found.push(id);
      if (!it.answer) return api.right(e, it.right(c), { pic: id });
      api.log(true, { pic: id }); e.classList.add('found'); api.addStar(e); api.say([WK(id)]).then(ok => { if (ok) api.armIdle(); });
    },
    check(it, lv) {
      if (lv === '1' || lv === '2' || lv === '3') {
        if (new Set(it.cards.map(cd => cd.id)).size !== it.cards.length) return 'duplicate cards';
        for (const cd of it.cards) if (cd.id !== 'yes' && cd.id !== 'no' && !LG.audioPack[WK(cd.id).k]) return 'no clip ' + cd.id;
        if (it.type === 'poem' && !LG.audioPack['rt_cp_' + it.key.slice(5)]) return 'no poem clip';
        const ok = it.cards.filter(cd => cd.ok).length;
        if (it.type === 'chain' ? ok !== 3 || it.cards.length !== 6 : ok !== 1) return 'right answers ' + ok;
        return '';
      }
      if (it.type === 'pick' && it.cards.length !== (lv === 'K' ? 3 : 2)) return 'choices';
      if (lv === 'K' && it.type !== 'yn') for (const cd of it.cards) if (!FAM_K.some(f => f.includes(cd.id))) return 'non-CVC ' + cd.id;
      if (it.type === 'odd' && lv !== 'K') return 'odd at B';
      for (const cd of it.cards) if (cd.id !== 'yes' && cd.id !== 'no' && !LG.art.pic(cd.id)) return 'no pic ' + cd.id;
      if (it.type === 'pick' || it.type === 'odd') {
        const fam = FAM(lv).find(f => f[0] === it.key.split(':')[0]);
        const inFam = it.cards.filter(cd => fam.includes(cd.id)).length;
        if (it.type === 'pick' && inFam !== 1) return 'pick rhymes ' + inFam;
        if (it.type === 'odd' && inFam !== 2) return 'odd rhymes ' + inFam;
      }
    },
  });
})(window.LG = window.LG || {});

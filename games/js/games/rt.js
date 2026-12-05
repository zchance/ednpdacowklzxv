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
  LG.kit.register({
    id: 'rt', total: 6, how,
    make(lv, c) {
      const fams = FAM(lv).filter(f => !c.recent.some(r => r.split(':')[0] === f[0]));
      const fam = c.pick(fams.length ? fams : FAM(lv));
      // Beginner: pick and "does it rhyme?"; Kindergarten adds odd one out. The first item is always a pick (Pip's demo).
      const types = lv === 'K' ? ['pick', 'pick', 'yn', 'odd', 'odd'] : ['pick', 'pick', 'yn', 'yn'];
      const t = c.idx === 0 ? 'pick' : c.pick(types);
      return t === 'yn' ? ynItem(lv, c, fam) : t === 'odd' ? oddItem(lv, c, fam) : pickItem(lv, c, fam);
    },
    check(it, lv) {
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

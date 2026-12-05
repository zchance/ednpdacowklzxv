/* Rhyme Time: hear a word, tap the picture that rhymes with it.
   Beginner: 3 pictures. Kindergarten: 4 pictures, one starts with the same sound (so she has to listen to the end). */
(function (LG) {
  const FAM = [['cat', 'hat'], ['dog', 'frog'], ['mouse', 'house'], ['bee', 'tree', 'key'], ['moon', 'spoon'], ['sock', 'clock'],
    ['fan', 'van', 'pan'], ['pear', 'bear', 'chair'], ['nail', 'snail'], ['duck', 'truck'], ['hen', 'pen'], ['goat', 'boat'],
    ['cake', 'snake'], ['fox', 'box'], ['car', 'star'], ['sun', 'bun']];
  const INIT = { cat: 'k', hat: 'h', dog: 'd', frog: 'f', mouse: 'm', house: 'h', bee: 'b', tree: 't', key: 'k', moon: 'm', spoon: 's', sock: 's', clock: 'k',
    fan: 'f', van: 'v', pan: 'p', pear: 'p', bear: 'b', chair: 'ch', nail: 'n', snail: 's', duck: 'd', truck: 't', hen: 'h', pen: 'p', goat: 'g', boat: 'b',
    cake: 'k', snake: 's', fox: 'f', box: 'b', car: 'k', star: 's', sun: 's', bun: 'b' };
  const N = w => ({ k: 'name_' + w, t: w });
  const pic = w => LG.art.pic(w);
  LG.kit.register({
    id: 'rt', total: 5,
    how: [{ k: 'rt_how', t: 'Rhyming words sound the same at the end.' }],
    make(level, c) {
      const fams = c.shuffle(FAM.filter(f => !c.recent.includes(f[0])));
      const fam = fams[0], pair = c.shuffle(fam), word = pair[0], answer = pair[1];
      const others = c.shuffle(FAM.filter(f => f !== fam));
      const nd = level === 'K' ? 3 : 2;
      let dis = [];
      if (level === 'K') {   // one distractor that starts like the word, so she listens to the end
        const same = others.flat().filter(w => INIT[w] === INIT[word]);
        if (same.length) dis.push(c.pick(same));
      }
      for (const f of others) { if (dis.length >= nd) break; if (!f.some(w => dis.includes(w))) dis.push(c.pick(f)); }
      const cards = c.shuffle([answer].concat(dis)).map(w => ({ id: w, label: w, html: pic(w), hear: [N(w)], ok: w === answer }));
      return {
        key: fam[0], answer, cards,
        caption: `Which one rhymes with ${word}?`,
        prompt: [{ k: 'rt_prompt', t: 'Which one rhymes with' }, N(word)],
        target: `<span class="qpic">${pic(word)}</span>`,
        right: () => ({ caption: `Yes! ${word}, ${answer}. They rhyme!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, N(word), N(answer), { k: 'rt_rhyme', t: 'They rhyme!' }] }),
        wrong: card => ({ caption: `${card.id} doesn't rhyme with ${word}.`, parts: [N(card.id), { k: 'rt_no', t: "doesn't rhyme with" }, N(word), { k: 'fb_try', t: "Let's try another one." }] }),
        hint3: [N(answer)], hint3Caption: `${answer}! Can you tap it?`,
      };
    },
  });
})(window.LG = window.LG || {});

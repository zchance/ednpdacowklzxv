/* Word Builder: build a picture's word from letter tiles. Each tile says its sound when tapped; a finished word is blended.
   Beginner: the first letter is missing (3 tiles). Kindergarten: all three letters of a CVC word, in order (5 tiles). */
(function (LG) {
  const WORDS = ['cat', 'hat', 'dog', 'pig', 'sun', 'bus', 'fan', 'hen', 'net', 'pan', 'pen', 'bed', 'cup', 'bug', 'map', 'mop'];
  const CONS = ['b', 'd', 'f', 'g', 'h', 'm', 'n', 'p', 's', 't'], VOW = ['a', 'e', 'i', 'o', 'u'];
  const ph = l => ({ k: 'ph_' + (l === 'c' ? 'k' : l), t: l });
  const name = w => ({ k: 'name_' + w, t: w });
  const tileHTML = c => `<div class="card wb-tile" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="letter ${c.id}"><span class="pic"><span class="word">${c.id}</span></span></div>`;
  function slotsHTML(it) {
    return it.word.split('').map((l, i) => `<div class="wb-slot ${i < it.pos ? 'on' : ''}" data-i="${i}"><b>${i < it.pos ? l : ''}</b></div>`).join('');
  }
  function paint(it) { const s = document.querySelector('.wb-slots'); if (s) s.innerHTML = slotsHTML(it); }
  LG.kit.register({
    id: 'wb', total: 5,
    how: [{ k: 'wb_how', t: 'Build the word! Tap the letters, one at a time.' }],
    make(level, c) {
      const K = level === 'K';
      const fresh = WORDS.filter(w => !c.recent.includes(w)), word = c.pick(fresh.length ? fresh : WORDS), L = word.split('');
      let steps, tiles;
      if (K) {
        const dc = c.pick(CONS.filter(x => !L.includes(x))), dv = c.pick(VOW.filter(x => !L.includes(x)));
        steps = L.slice(); tiles = c.shuffle(L.concat([dc, dv]));
      } else {
        const dis = c.shuffle(CONS.filter(x => x !== L[0] && !(L[0] === 'c' && x === 'k'))).slice(0, 2);
        steps = [L[0]]; tiles = c.shuffle([L[0]].concat(dis));
      }
      const it = {
        key: word, word, steps, pos: K ? 0 : 0, cards: tiles.map(l => ({ id: l, label: l })), answer: steps[0], cls: 'wb ' + (K ? 'wb5' : 'wb3'),
        caption: K ? `Build the word ${word}.` : `Which letter starts ${word}?`,
        prompt: [{ k: K ? 'wb_build' : 'wb_first', t: K ? 'Build the word' : 'Which letter starts' }, name(word)], promptShort: [name(word)],
        target: `<span class="qpic">${LG.art.pic(word)}</span>`,
        demoEl: () => document.querySelector(`[data-act="k-card"][data-id="${steps[0]}"]`),
        hintEl: () => document.querySelector(`[data-act="k-card"][data-id="${steps[Math.min(it.pos, steps.length - 1)]}"]`),
        get hint3() { return [ph(steps[Math.min(it.pos, steps.length - 1)])]; },
        get hint3Caption() { return `This one makes the "${steps[Math.min(it.pos, steps.length - 1)]}" sound.`; },
        extraKeys: ['wb_built', 'fb_yes', 'fb_try'].concat(L.map(l => 'ph_' + (l === 'c' ? 'k' : l)), ['ph_a', 'ph_e', 'ph_i', 'ph_o', 'ph_u']),
      };
      return it;
    },
    board(it) {
      const K = it.steps.length > 1;
      it.pos = K ? 0 : 0;
      // Beginner: letters 2 and 3 are already in place, so the blank is only the first letter.
      it.shown = K ? 0 : 1;
      const slots = it.word.split('').map((l, i) => {
        const filled = !K && i > 0;
        return `<div class="wb-slot ${filled ? 'on pre' : ''}" data-i="${i}"><b>${filled ? l : ''}</b></div>`;
      }).join('');
      return `<div class="wb-board"><div class="wb-slots">${slots}</div><div class="cards wb-tiles">${it.cards.map(tileHTML).join('')}</div></div>`;
    },
    tap(id, api) {
      const it = api.K.item, want = it.steps[it.pos], e = api.el(id);
      if (e && e.classList.contains('used')) return;
      if (id !== want) {
        api.wrong(e, { caption: `That's the "${id}" sound. Let's try another one.`, parts: [ph(id), { k: 'fb_try', t: "Let's try another one." }] }, { pic: id });
        return;
      }
      const slot = document.querySelector(`.wb-slot[data-i="${it.pos}"]`);
      if (slot) { slot.classList.add('on'); slot.firstElementChild.textContent = id; slot.classList.remove('pop'); void slot.offsetWidth; slot.classList.add('pop'); }
      if (e) e.classList.add('used');
      it.pos++;
      if (it.pos >= it.steps.length) {
        document.querySelectorAll('.wb-slots .wb-slot').forEach(s => s.classList.add('done'));
        api.right(e, { caption: `Yes! You made the word ${it.word}.`, parts: [ph(id), { k: 'fb_yes', t: 'Yes!' }, { k: 'wb_built', t: 'You made the word' }, name(it.word)] });
      } else {
        api.sfx('pop'); api.say(ph(id)).then(ok => { if (ok) api.armIdle(); });
      }
    },
    check(it, lv) {
      if (it.steps.length !== (lv === 'K' ? 3 : 1)) return 'steps';
      if (lv === 'K' && it.cards.length !== 5) return 'K tiles';
      if (lv === 'B' && it.cards.length !== 3) return 'B tiles';
      if (new Set(it.cards.map(c => c.id)).size !== it.cards.length) return 'dup tiles';
      if (it.steps.some(s => !it.cards.find(c => c.id === s))) return 'missing step tile';
      if (!LG.art.pic(it.word)) return 'no picture';
    },
  });
})(window.LG = window.LG || {});

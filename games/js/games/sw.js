/* Sight Word Hopscotch: Pip says a sight word; hop on (tap) the square that shows it.
   Beginner: I a the see go me my up (3 squares). Kindergarten: and is can we you like it in look play said here (4 squares).
   The squares have no speaker buttons on purpose: reading the word is the skill. */
(function (LG) {
  const B = ['I', 'a', 'the', 'see', 'go', 'me', 'my', 'up'];
  const KW = ['and', 'is', 'can', 'we', 'you', 'like', 'it', 'in', 'look', 'play', 'said', 'here'];
  const w = x => ({ k: 'sw_w_' + x.toLowerCase(), t: x });
  const COLORS = ['#ff8fc7', '#4d96ff', '#9be15d', '#ffd93d', '#b79bff', '#ff9f43'];
  LG.kit.register({
    id: 'sw', total: 5,
    how: [{ k: 'sw_how', t: 'Pip says a word. Hop on the square that shows it!' }],
    make(level, c) {
      const pool = level === 'K' ? KW : B, n = level === 'K' ? 4 : 3;
      const fresh = pool.filter(x => !c.recent.includes(x));
      const ans = c.pick(fresh.length ? fresh : pool);
      const others = c.shuffle(pool.filter(x => x !== ans)).slice(0, n - 1);
      const cols = c.shuffle(COLORS);
      const cards = c.shuffle([ans].concat(others)).map((x, i) => ({ id: x, label: x, ok: x === ans, color: cols[i] }));
      return {
        key: ans, answer: ans, cards, cls: 'sw sw' + n,
        caption: 'Hop on the word you hear!',
        prompt: [{ k: 'sw_hop', t: 'Hop on the word' }, w(ans)], promptShort: [w(ans)],
        target: `<span class="sw-ear"><svg viewBox="0 0 100 100" class="art"><path d="M50 12c-20 0-34 15-34 33 0 12 6 18 11 23 4 4 6 8 6 14 0 7 6 12 13 12s12-5 12-11" fill="#ffd2b0" stroke-width="5"/><path d="M38 46c0-8 6-14 13-14s13 6 13 13c0 6-4 9-8 12" fill="none" stroke-width="5"/></svg></span>`,
        right: () => ({ caption: `Yes! That says "${ans}".`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'sw_says', t: 'That says' }, w(ans)] }),
        wrong: card => ({ caption: `That says "${card.id}". Let's try another one.`, parts: [{ k: 'sw_says', t: 'That says' }, w(card.id), { k: 'fb_try', t: "Let's try another one." }] }),
        hint3: [w(ans)], hint3Caption: `"${ans}"! Can you hop on it?`,
      };
    },
    board(it) {
      const sq = (c, i) => `<div class="card sw-sq sq${i + 1}" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}" style="--sc:${c.color}"><span class="pic"><span class="word">${c.label}</span></span><span class="sw-n">${i + 1}</span><span class="fnd"></span></div>`;
      return `<div class="sw-board"><div class="sw-hop">${it.cards.map(sq).join('')}</div></div>`;
    },
  });
})(window.LG = window.LG || {});

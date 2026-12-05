/* Make Ten: a frame with some counters; tap how many more fill it.
   Beginner: five-frame (make 5), 3 number cards with dots. Kindergarten: ten-frame (make 10), 3 number cards, numerals only. */
(function (LG) {
  const M = LG.art.more;
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => ({ k: 'num_' + n, t: W[n] });
  LG.kit.register({
    id: 'mt', total: 5,
    how: [{ k: 'mt_how', t: 'Look at the boxes. How many more to fill them all up? Tap the number.' }],
    make(level, c) {
      const size = level === 'K' ? 10 : 5;
      const opts = []; for (let f = 1; f < size; f++) if (!c.recent.includes('f' + f)) opts.push(f);
      const f = c.pick(opts.length ? opts : [1, 2, 3, 4].map(x => x * size / 5 | 0).filter(Boolean));
      const a = size - f;
      const near = []; for (let d = 1; d <= 3; d++) { if (a - d >= 1) near.push(a - d); if (a + d <= size) near.push(a + d); }
      const others = c.shuffle(near.slice(0, 4)).slice(0, 2);
      const cards = c.shuffle([a].concat(others)).map(n => ({
        id: 'n' + n, label: String(n), ok: n === a, hear: [num(n)],
        html: `<span class="num"><b>${n}</b>${level === 'K' ? '' : M.dots(n, '#4d96ff')}</span>`,
      }));
      const q = size === 5 ? { k: 'mt_q5', t: 'How many more make five?' } : { k: 'mt_q10', t: 'How many more make ten?' };
      const fill = () => { const e = document.querySelector('.k-q .frame-art'); if (e) e.outerHTML = M.frame(size, f, a); };
      return {
        key: 'f' + f, answer: 'n' + a, cards, cls: 'n3 mt mt' + size,
        caption: `How many more make ${size}?`,
        prompt: [q], promptShort: [q],
        target: `<span class="mtf">${M.frame(size, f)}</span>`,
        right: () => { fill(); return { caption: `Yes! ${f} and ${a} make ${size}!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(f), { k: 'mt_and', t: 'and' }, num(a), { k: 'mt_make_' + size, t: `make ${W[size]}!` }] }; },
        wrong: card => {
          const n = +card.id.slice(1);
          return n < a ? { caption: 'Not full yet. Try another one.', parts: [{ k: 'mt_notfull', t: 'Not full yet. Try another one.' }] }
                       : { caption: 'Too many! Try another one.', parts: [{ k: 'mt_toomany', t: 'Too many! Try another one.' }] };
        },
        hint2Replace: [{ k: 'mt_empty', t: 'Count the empty boxes.' }], hint2Caption: 'Count the empty boxes.',
        hint3: [num(a)], hint3Caption: `${a}! Can you tap it?`,
      };
    },
  });
})(window.LG = window.LG || {});

/* Number Line Race: Pip races along a 0-10 number line to the flag.
   Beginner: "Hop to 6" - tap that stone. Kindergarten: "Pip is on 4. Hop two more!" - tap where Pip lands (1-3 more). */
(function (LG) {
  const M = LG.art.more, art = LG.art;
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => ({ k: 'num_' + n, t: W[n] });
  const flag = `<svg viewBox="0 0 40 60" class="nlr-flag-art"><path d="M8 4v54" stroke-width="5" fill="none"/><path d="M10 6h24l-6 9 6 9H10z" fill="#ff5a5f"/></svg>`;
  LG.kit.register({
    id: 'nlr', total: 5,
    how: [{ k: 'nlr_how', t: 'Pip is racing to the flag! Tap the stone where Pip should hop.' }],
    make(level, c) {
      const stones = Array.from({ length: 11 }, (_, i) => ({ id: 's' + i, label: String(i), ok: false, hear: [num(i)] }));
      let p, x, k = 0;
      if (level === 'K') {
        k = 1 + c.rnd(3);
        const opts = []; for (let i = 0; i <= 10 - k; i++) if (!c.recent.includes(`${i}+${k}`)) opts.push(i);
        p = c.pick(opts.length ? opts : [0, 1, 2, 3, 4, 5, 6, 7].filter(i => i + k <= 10)); x = p + k;
      } else {
        const opts = []; for (let i = 1; i <= 10; i++) if (!c.recent.includes('to' + i)) opts.push(i);
        x = c.pick(opts.length ? opts : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        p = c.pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(i => i !== x && Math.abs(i - x) >= 2));
      }
      stones[x].ok = true;
      const K = level === 'K', more = { k: 'nlr_more_' + k, t: `Hop ${W[k]} more!` };
      const it = {
        key: K ? `${p}+${k}` : 'to' + x, answer: 's' + x, cards: stones, pos: p, cls: 'nlr ' + (K ? 'nlrK' : 'nlrB'),
        caption: K ? `Pip is on ${p}. Hop ${k} more!` : `Hop to ${x}!`,
        prompt: K ? [{ k: 'nlr_on', t: 'Pip is on' }, num(p), more] : [{ k: 'nlr_hop_to', t: 'Hop to' }, num(x)],
        promptShort: K ? [more] : [{ k: 'nlr_hop_to', t: 'Hop to' }, num(x)],
        target: K ? `<span class="nlr-q"><b>+${k}</b>${M.dots(k, '#4d96ff', 60, 30)}</span>` : `<span class="nlr-q"><b>${x}</b></span>`,
        right: () => {
          hop(x);
          const parts = [{ k: 'fb_yes', t: 'Yes!' }, { k: 'nlr_landed', t: 'Pip landed on' }, num(x)];
          if (x === 10) parts.push({ k: 'nlr_win', t: 'Pip made it to the flag!' });
          return { caption: x === 10 ? 'Pip made it to the flag!' : `Yes! Pip landed on ${x}.`, parts, wait: 8000 };
        },
        wrong: card => ({ caption: `That's ${card.label}. Let's try another one.`, parts: [{ k: 'snk_thats', t: "That's" }, num(+card.label), { k: 'fb_try', t: "Let's try another one." }] }),
        hint3: K ? Array.from({ length: k }, (_, i) => num(p + i + 1)) : [num(x)],
        hint3Caption: K ? `${Array.from({ length: k }, (_, i) => p + i + 1).join(', ')}! Can you tap it?` : `${x}! Can you tap it?`,
        extraKeys: ['nlr_win', 'nlr_landed', 'snk_thats', 'fb_try', 'nlr_count'],
      };
      if (K) { it.hint2Replace = [{ k: 'nlr_count', t: 'Count the hops with me.' }].concat(it.hint3); it.hint2Caption = 'Count the hops with me.'; }
      return it;
    },
    board(it) {
      return `<div class="nlr-board" style="--pos:${it.pos}">
        <div class="nlr-sky"><div class="nlr-pip">${art.mascot('happy')}</div><div class="nlr-flag">${flag}</div></div>
        <div class="nlr-stones">${it.cards.map(c => `<div class="card nlr-stone" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}"><span class="pic"><b>${c.label}</b></span></div>`).join('')}</div>
        <div class="nlr-road"></div></div>`;
    },
  });
  function hop(x) {
    const b = document.querySelector('.nlr-board'), pip = document.querySelector('.nlr-pip'); if (!b || !pip) return;
    pip.innerHTML = art.mascot('cheer'); b.style.setProperty('--pos', x);
    pip.classList.remove('jump'); void pip.offsetWidth; pip.classList.add('jump');
  }
})(window.LG = window.LG || {});

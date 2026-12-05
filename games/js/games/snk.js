/* Snack Shop Counting: an animal customer asks for some snacks. Tap snacks into the bag (each one is
   counted out loud), then tap the green check. Tap the bag to take one back out.
   Beginner: 2 to 5 from a tray of 6, with the dots shown. Kindergarten: 3 to 10 from a tray of 12, numeral only. */
(function (LG) {
  const M = LG.art.more, art = LG.art;
  const SNACKS = { cookie: 'cookies', apple: 'apples', cupcake: 'cupcakes', strawberry: 'strawberries' };
  const CUSTOMERS = ['cat', 'dog', 'pig', 'cow', 'mouse', 'bear', 'fox', 'frog', 'duck', 'hen'];
  const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const num = n => ({ k: 'num_' + n, t: WORDS[n] });
  const check = `<svg viewBox="0 0 48 48" class="ui"><path d="M10 25l9 9 19-21" fill="none" stroke-width="8"/></svg>`;
  function bagHTML(it) {
    const shown = it.bag.slice(-10).map(id => `<i>${art.pic(it.snack)}</i>`).join('');
    return `<span class="snk-bagart">${art.pic('bag')}</span><span class="snk-in">${shown}</span><b class="snk-count">${it.bag.length}</b>`;
  }
  function refresh(it, api) {
    const b = document.querySelector('.snk-bag'); if (b) b.innerHTML = bagHTML(it);
    it.tray.forEach(id => { const e = api.el(id); if (e) e.classList.toggle('used', it.bag.includes(id)); });
  }
  LG.kit.register({
    id: 'snk', total: 5,
    how: [{ k: 'snk_how', t: 'Tap the snacks to put them in the bag. Then tap the green check.' }],
    make(level, c) {
      const K = level === 'K';
      let n; do { n = K ? 3 + c.rnd(8) : 2 + c.rnd(4); } while (c.recent.slice(-2).some(k => k.endsWith(':' + n)) && c.rnd(4));
      const snack = c.pick(Object.keys(SNACKS)), who = c.pick(CUSTOMERS);
      const size = K ? 12 : 6, tray = Array.from({ length: size }, (_, i) => 's' + i);
      const it = {
        key: snack + ':' + n, n, snack, who, tray, bag: [], cls: 'snk snk' + size,
        cards: tray.map(id => ({ id, label: snack, html: art.pic(snack) })),
        caption: `Can I have ${WORDS[n]} ${SNACKS[snack]}, please?`,
        prompt: [{ k: 'snk_have_' + n, t: 'Can I have ' + WORDS[n] }, { k: 'snk_' + SNACKS[snack], t: SNACKS[snack] + ', please!' }],
        target: `<span class="qpic snk-who">${art.pic(who)}</span><span class="snk-order"><b class="qbig">${n}</b>${K ? '' : M.dots(n, '#ff5a5f')}</span>`,
        demoEl: () => document.querySelector('[data-act="k-card"]'),
        hintEl: () => it.bag.length >= n ? document.querySelector('[data-act="k-done"]') : document.querySelector('[data-act="k-card"]:not(.used)'),
        hint2Replace: [{ k: 'snk_hint', t: 'Count with me! Tap one snack at a time.' }], hint2Caption: 'Count with me! Tap one snack at a time.',
        hint3Caption: 'This one! Can you tap it?',
        extraKeys: ['snk_thanks', 'snk_thats', 'snk_again', 'num_1'].concat(Array.from({ length: 10 }, (_, i) => 'num_' + (i + 1))),
      };
      return it;
    },
    board(it) {
      return `<div class="snk-board"><div class="cards snk-tray">${it.cards.map(c => `<div class="card snk-snack" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}"><span class="pic">${c.html}</span></div>`).join('')}</div>
        <div class="snk-bar"><button class="snk-bag" data-act="k-bag" aria-label="Bag (tap to take one out)">${bagHTML(it)}</button>
        <button class="btn huge snk-done" data-act="k-done" aria-label="Done" style="--c:#3fc46a;--cd:#25963f">${check}</button></div></div>`;
    },
    tap(id, api) {
      const it = api.K.item; if (it.bag.includes(id)) return;
      it.bag.push(id); api.sfx('pop'); refresh(it, api);
      const bag = document.querySelector('.snk-bag'); if (bag) { bag.classList.remove('bump'); void bag.offsetWidth; bag.classList.add('bump'); }
      api.setCap(String(it.bag.length));
      api.say(num(Math.min(10, it.bag.length))).then(ok => { if (ok) api.armIdle(); });
    },
    act(act, t, api) {
      const K = api.K; if (!api.live() || K.lock || K.done) return;
      const it = K.item; api.clearIdle();
      if (act === 'k-bag') {
        if (!it.bag.length) return;
        it.bag.pop(); api.sfx('soft'); refresh(it, api); api.setCap(String(it.bag.length));
        api.say(it.bag.length ? num(it.bag.length) : []).then(ok => { if (ok) api.armIdle(); });
      } else if (act === 'k-done') {
        const got = it.bag.length, bag = document.querySelector('.snk-bag');
        if (got === it.n) {
          api.right(bag, { caption: `Thank you! That's just right.`, parts: [{ k: 'snk_thanks', t: "Thank you! That's just right." }] }, { a: got });
        } else {
          const parts = (got ? [{ k: 'snk_thats', t: "That's" }, num(Math.min(10, got))] : []).concat([{ k: 'snk_again', t: "Let's count again." }]);
          it.bag = []; refresh(it, api);
          api.wrong(bag, { caption: got ? `That's ${WORDS[Math.min(10, got)]}. Let's count again.` : "Let's count again.", parts }, { a: got });
        }
      }
    },
    check(it, lv) {
      if (lv === 'B' && (it.n < 2 || it.n > 5)) return 'B range';
      if (lv === 'K' && (it.n < 3 || it.n > 10)) return 'K range';
      if (it.tray.length < it.n) return 'tray too small';
    },
  });
})(window.LG = window.LG || {});

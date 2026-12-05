/* Clock Detective: tap the clock that shows the time Pip says (the digital time is shown too).
   Beginner: o'clock, 3 clocks. Kindergarten: adds half past, 4 clocks. */
(function (LG) {
  const M = LG.art.more;
  const W = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const say = (h, m) => m ? { k: 'cd_half_' + h, t: `half past ${W[h]}` } : { k: 'cd_h_' + h, t: `${W[h]} o'clock` };
  const words = (h, m) => m ? `half past ${W[h]}` : `${W[h]} o'clock`;
  const digi = (h, m) => `${h}:${m ? '30' : '00'}`;
  const RIM = ['#4d96ff', '#ff8fc7', '#2ec4b6', '#ff9f43', '#b79bff'];
  LG.kit.register({
    id: 'cd', total: 5,
    how: [{ k: 'cd_how', t: 'Look at the little hand and the long hand. Tap the clock that shows the time.' }],
    make(level, c) {
      const K = level === 'K';
      const all = []; for (let h = 1; h <= 12; h++) { all.push([h, 0]); if (K) all.push([h, 30]); }
      const key = t => t[0] + ':' + t[1];
      const fresh = all.filter(t => !c.recent.includes(key(t)));
      const ans = c.pick(fresh.length ? fresh : all);
      const n = K ? 4 : 3;
      let others = [];
      if (K) {      // always include the same hour with the other kind of time, so the hands must be read
        others.push([ans[0], ans[1] ? 0 : 30]);
      }
      const rest = c.shuffle(all.filter(t => key(t) !== key(ans) && !others.some(o => key(o) === key(t)) && Math.abs(t[0] - ans[0]) > 0));
      others = others.concat(rest).slice(0, n - 1);
      const rims = c.shuffle(RIM);
      const cards = c.shuffle([ans].concat(others)).map((t, i) => ({
        id: key(t), label: words(t[0], t[1]), ok: key(t) === key(ans), hear: [{ k: 'cd_this', t: 'This clock shows' }, say(t[0], t[1])],
        html: `<span style="display:block;width:100%;height:100%">${M.clock(t[0], t[1], '#fff', rims[i % rims.length])}</span>`,
      }));
      const tm = say(ans[0], ans[1]);
      return {
        key: key(ans), answer: key(ans), cards, cls: 'cd ' + (K ? 'n4' : 'n3') + ' cd' + n,
        caption: `Find ${words(ans[0], ans[1])}.`,
        prompt: [{ k: 'cd_find', t: 'Find the clock that shows' }, tm], promptShort: [tm],
        target: `<span class="cd-digi"><b>${digi(ans[0], ans[1])}</b></span>`,
        right: () => ({ caption: `Yes! This clock shows ${words(ans[0], ans[1])}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'cd_this', t: 'This clock shows' }, tm] }),
        wrong: card => { const [h, m] = card.id.split(':').map(Number); return { caption: `That clock shows ${words(h, m)}. Let's try another one.`, parts: [{ k: 'cd_this', t: 'This clock shows' }, say(h, m), { k: 'fb_try', t: "Let's try another one." }] }; },
        hint3: [tm], hint3Caption: `${words(ans[0], ans[1])}! Can you tap it?`,
      };
    },
  });
})(window.LG = window.LG || {});

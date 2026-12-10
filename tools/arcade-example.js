/* A tiny example arcade game for tools/t-arcade.js (it is NOT part of the app: index.html and sw.js never load it).
   It shows that a whole arcade game is one file calling LG.arcade.register: no other file is changed for it. "Dot Count": count the
   dots. Two modes: "Type it" (the engine's number pad; Easy picks from 4) and "Tap it" (custom input: the game draws its own buttons
   and sends the answer itself with api.answer / ctx.answer). Its scene is the engine's plain prompt, plus a little row of tap buttons. */
(function (LG) {
  const A = LG.arcade;
  const dots = n => `<span class="ex-dots" aria-label="${n} dots">${'●'.repeat(n)}</span>`;
  A.register({
    id: 'ex', name: 'Dot Count', icon: LG.art.mk('<circle cx="30" cy="50" r="12" fill="#ff4fa3"/><circle cx="70" cy="50" r="12" fill="#4d96ff"/>'), color: ['#3fc46a', '#25963f'],
    modes: [{ id: 'type', label: 'Type it', sym: '123' }, { id: 'tap', label: 'Tap it', sym: '●' }],
    clean: c => Object.assign(c, { upto: [5, 9].includes(+c.upto) ? +c.upto : 5 }),
    bestKey: c => c.mode + ':' + c.upto + (c.easy ? ':easy' : ''),
    label: c => (c.mode === 'tap' ? 'Tap it' : 'Type it') + ', up to ' + c.upto,
    rangeHTML: c => `<div class="ab-chips">${[5, 9].map(n => `<button class="ab-chip ${c.upto === n ? 'on' : ''}" data-act="ex-upto" data-n="${n}">${n}</button>`).join('')}</div>`,
    onAct(act, el, api) {
      if (act === 'ex-upto') { api.cfg.upto = +el.dataset.n; api.redraw(); }
      if (act === 'ex-tap') api.answer(+el.dataset.n);   // custom input: the game sends the answer
    },
    begin(R) { R.list = []; for (let n = 1; n <= R.cfg.upto; n++) R.list.push({ key: 'ex:' + n, n }); },
    makeItem(ctx) {
      const f = ctx.pick(ctx.R.list);
      return { key: f.key, n: f.n, prompt: dots(f.n), answer: f.n, input: ctx.cfg.mode === 'tap' ? 'custom' : 'keypad' };
    },
    lines: { title: { k: 'new_ex_title', t: 'Dot Count' }, mode: c => ({ k: 'new_ex_' + c.mode, t: c.mode === 'tap' ? 'Tap it!' : 'Type it!' }) },
    scene: {
      /* no scene of its own: the engine draws the prompt; with "Tap it" a row of buttons goes under it */
      overlay: ctx => (ctx.R.cfg.mode === 'tap' ? `<div class="ex-taps">${Array.from({ length: ctx.R.cfg.upto }, (_, i) => `<button class="ex-tap" data-act="ex-tap" data-n="${i + 1}">${i + 1}</button>`).join('')}</div>` : ''),
    },
  });
})(window.LG);

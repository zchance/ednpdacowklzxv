/* Silly Sentences: Pip reads a silly sentence ("The pig is on the bed."), tap the picture that matches.
   Beginner: on / in, 3 pictures. Kindergarten: on / in / under / next to, 4 pictures.
   Every picture is built from two of the shared drawings, so the pictures differ only in who or where. */
(function (LG) {
  const ANIMALS = ['cat', 'dog', 'pig', 'hen', 'mouse', 'frog', 'duck', 'bear', 'fox', 'cow', 'goat'];
  const OBJ = { on: ['box', 'bed', 'chair', 'car', 'boat', 'cup', 'tree'], in: ['cup', 'boat', 'box', 'bed'], under: ['chair', 'bed'], next: ['box', 'bed', 'chair', 'car', 'boat', 'cup', 'tree'] };
  const PREP = { on: { k: 'ss_on', t: 'is on the', w: 'on' }, in: { k: 'ss_in', t: 'is in the', w: 'in' }, under: { k: 'ss_under', t: 'is under the', w: 'under' }, next: { k: 'ss_next', t: 'is next to the', w: 'next to' } };
  const name = w => ({ k: 'name_' + w, t: w });
  const parts = (a, p, b) => [{ k: 'ss_the', t: 'The' }, name(a), PREP[p], name(b)];
  const text = (a, p, b) => `The ${a} is ${PREP[p].w} the ${b}.`;
  /* content boxes [x, y, w, h] inside each 100x100 drawing, so pictures can be cropped and placed by their real edges */
  const BB = { cat: [6, 10, 88, 78], dog: [7.4, 18, 85.1, 68], pig: [14, 14, 72, 73], hen: [12, 3, 79.5, 89], mouse: [11, 16, 81, 70], frog: [10, 10, 80, 80], duck: [6, 10, 86, 81], bear: [12, 14, 76, 76], fox: [14, 16, 72, 72], cow: [0, 14, 100, 72], goat: [2.9, 3.8, 94.3, 94.2],
    box: [4, 14, 92, 80], bed: [8, 30, 84, 58], chair: [20, 10, 58, 80], car: [8, 30, 84, 48], boat: [8, 14, 84, 79], cup: [20, 8, 60.5, 76], tree: [14, 12, 72, 78] };
  const GROUND = 91;
  function item(pic, cx, bottom, h, z, maxW) {
    const [x, y, w, hh] = BB[pic], ar = (w + 4) / (hh + 4);
    let H = h, W = H * ar; if (W > maxW) { H = maxW / ar; W = maxW; }
    const svg = LG.art.pic(pic).replace('viewBox="0 0 100 100"', `viewBox="${x - 2} ${y - 2} ${w + 4} ${hh + 4}"`);
    return { html: `<span class="sc-i" style="left:${(cx - W / 2).toFixed(1)}%;top:${(bottom - H).toFixed(1)}%;width:${W.toFixed(1)}%;height:${H.toFixed(1)}%;z-index:${z}">${svg}</span>`, top: bottom - H, W, H };
  }
  function scene(a, p, b, flip) {
    let s;
    if (p === 'on') { const B = item(b, 50, GROUND, 42, 1, 80); s = B.html + item(a, 50, B.top + 8, 34, 2, 44).html; }
    else if (p === 'in') { const B = item(b, 50, GROUND, 50, 2, 84), Ah = 40, A = item(a, 50, B.top + 0.42 * Ah, Ah, 1, 52); s = A.html + B.html; }
    else if (p === 'under') { const B = item(b, 50, GROUND, 62, 1, 86); s = B.html + item(a, 50, GROUND, 22, 2, 30).html; }
    else { const B = item(b, flip ? 68 : 32, GROUND, 46, 1, 54); s = B.html + item(a, flip ? 24 : 76, GROUND, 34, 2, 40).html; }
    return `<span class="scene"><span class="sc-ground"></span>${s}</span>`;
  }
  LG.kit.register({
    id: 'ss', total: 5,
    how: [{ k: 'ss_how', t: 'Listen to the silly sentence. Tap the picture that matches.' }],
    make(level, c) {
      const K = level === 'K', preps = K ? ['on', 'in', 'under', 'next'] : ['on', 'in'], n = K ? 4 : 3;
      const fresh = ANIMALS.filter(x => !c.recent.includes(x.split('|')[0]) && !c.recent.some(r => r.startsWith(x + '|')));
      const a = c.pick(fresh.length ? fresh : ANIMALS), p = c.pick(preps), b = c.pick(OBJ[p]);
      const cand = [];
      preps.filter(q => q !== p && OBJ[q].includes(b)).forEach(q => cand.push([a, q, b, 1]));
      ANIMALS.filter(x => x !== a).forEach(x => cand.push([x, p, b, 0]));
      OBJ[p].filter(x => x !== b).forEach(x => cand.push([a, p, x, 0]));
      const same = c.shuffle(cand.filter(x => x[3])), diff = c.shuffle(cand.filter(x => !x[3]));
      const picks = [];
      if (same.length) picks.push(same[0]);
      for (const d of diff) { if (picks.length >= n - 1) break; if (!picks.some(q => q[0] === d[0] && q[2] === d[2])) picks.push(d); }
      for (const d of same.slice(1)) { if (picks.length >= n - 1) break; picks.push(d); }
      const idOf = (x, y, z) => `${x}|${y}|${z}`;
      const cards = c.shuffle([[a, p, b]].concat(picks)).map(q => ({
        id: idOf(q[0], q[1], q[2]), label: text(q[0], q[1], q[2]), ok: q[0] === a && q[1] === p && q[2] === b,
        html: scene(q[0], q[1], q[2], c.rnd(2) === 1),
      }));
      const prompt = parts(a, p, b);
      return {
        key: `${a}|${p}|${b}`, answer: idOf(a, p, b), cards, cls: 'ss ' + (K ? 'n4' : 'n3'),
        caption: text(a, p, b), prompt, promptShort: prompt,
        target: `<span class="ss-say"><b>${text(a, p, b)}</b></span>`,
        right: () => ({ caption: `Yes! ${text(a, p, b)}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'ss_silly', t: 'Ha ha, how silly!' }] }),
        wrong: card => { const [x, y, z] = card.id.split('|'); return { caption: `${text(x, y, z)} Let's try another one.`, parts: parts(x, y, z).concat([{ k: 'fb_try', t: "Let's try another one." }]) }; },
        hint3: prompt, hint3Caption: `${text(a, p, b)} Can you tap it?`,
      };
    },
  });
})(window.LG = window.LG || {});

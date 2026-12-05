/* Shape Spy: Pip names a shape, tap it. Beginner: 6 basic shapes, 3 choices.
   Kindergarten: adds oval, diamond and hexagon, 4 choices, turned and resized. */
(function (LG) {
  const M = LG.art.more;
  const B = ['circle', 'square', 'triangle', 'rectangle', 'star', 'heart'], KX = ['oval', 'diamond', 'hexagon'];
  const COLORS = ['#ff5a5f', '#4d96ff', '#9be15d', '#ffd93d', '#b79bff', '#ff9f43', '#2ec4b6', '#ff8fc7'];
  const ROT = { circle: [0], square: [0, 12, -12], triangle: [0, 18, -18, 180], rectangle: [0, 90, 8], star: [0, 15, -15], heart: [0, 10, -10], oval: [0, 90, 20], diamond: [0], hexagon: [0, 30] };
  const FACT = { circle: 'A circle is round. It has no corners.', square: 'A square has four sides, all the same.', triangle: 'A triangle has three sides.',
    rectangle: 'A rectangle has two long sides and two short sides.', star: 'A star has five points.', heart: 'A heart, just like a valentine!',
    oval: 'An oval is like a stretched circle.', diamond: 'A diamond looks like a kite.', hexagon: 'A hexagon has six sides.' };
  const name = s => ({ k: s === 'star' ? 'name_star' : 'spy_' + s, t: s });   // spy_star came out unclear; name_star is the same word
  const glass = `<svg viewBox="0 0 100 100" class="art"><circle cx="42" cy="42" r="28" fill="#d6efff"/><path d="M62 62l26 26" stroke="#a9744f" stroke-width="12" fill="none"/><circle cx="42" cy="42" r="28" fill="none" stroke-width="6"/><text class="ns" x="42" y="54" font-size="34" font-weight="700" text-anchor="middle" fill="#2f6fd6" font-family="Kid Reader,sans-serif">?</text></svg>`;
  LG.kit.register({
    id: 'spy', total: 5,
    how: [{ k: 'spy_how', t: 'Look closely, and tap the shape Pip says.' }],
    make(level, c) {
      const pool = level === 'K' ? B.concat(KX) : B;
      const fresh = pool.filter(s => !c.recent.includes(s));
      const kx = KX.filter(s => !c.recent.includes(s));
      const ans = (level === 'K' && kx.length && c.rnd(2)) ? c.pick(kx) : c.pick(fresh.length ? fresh : pool);
      const n = level === 'K' ? 4 : 3;
      const others = c.shuffle(pool.filter(s => s !== ans)).slice(0, n - 1);
      const cols = c.shuffle(COLORS);
      const cards = c.shuffle([ans].concat(others)).map((s, i) => {
        const rot = level === 'K' ? c.pick(ROT[s]) : 0, sc = level === 'K' ? (0.68 + c.rnd(33) / 100) : 1;
        return { id: s, label: s, ok: s === ans, hear: [name(s)], html: `<span style="display:block;width:100%;height:100%;transform:scale(${sc})">${M.shape(s, cols[i % cols.length], rot)}</span>` };
      });
      return {
        key: ans, answer: ans, cards,
        caption: `Can you spy the ${ans}?`,
        prompt: [{ k: 'spy_find', t: 'Can you spy the' }, name(ans)],
        target: `<span class="qpic">${glass}</span><span class="qsm">${ans}</span>`,
        right: () => ({ caption: `Yes! ${FACT[ans]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'spy_fact_' + ans, t: FACT[ans] }] }),
        wrong: card => ({ caption: `That's ${/^[aeiou]/.test(card.id) ? 'an' : 'a'} ${card.id}. Let's try another one.`, parts: [name(card.id), { k: 'fb_try', t: "Let's try another one." }] }),
        hint3: [name(ans)], hint3Caption: `The ${ans}! Can you tap it?`,
      };
    },
  });
})(window.LG = window.LG || {});

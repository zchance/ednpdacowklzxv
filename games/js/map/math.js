/* Math for Ollie's Adventure Map: everything the math trails share (js/map/ls.js Little Steps, js/map/mt.js Math Trail).
   Loaded after js/aq.js and before the trails. A math trail stands on its own like every other trail: it registers one kit
   game and never plays a round of another game.
     LG.mathArt          - the lesson-card diagrams (counters, frame, line, bond, bar, pattern, shapes, clock, tens, coins...).
     LG.mq.ask(c, o)     - the one question template: a stage (any HTML or SVG) above 2 to 4 answer cards, or the cards alone.
     LG.mq.D             - exact drawings for the stage and the cards (ten frames, number lines, bonds, shapes, the box; and for
                           1st grade: bar models, tens and ones, clocks, coins, rulers, cube trains, graphs, cut and joined shapes).
     LG.mq.game(def)     - registers the trail's game (the same as LG.aq.game).
     LG.mq.say, num, fact, name - recorded lines that already exist, so a trail records as few new ones as it can.
   Things to count are PAINTED single objects (img/map/m_<name>.webp, white background) shown N times in neat rows; the models
   (frames, lines, bonds, numerals, flat shapes) are drawn as SVG so they are exact.
   The API is described above each part below. */
(function (LG) {
  const art = LG.art, M = () => LG.art.more, mk = (s, vb, cl) => LG.art.mk(s, vb, cl), INK = '#3b2f63';

  /* ---------- 1. lesson pictures (the picture on a step's lesson card): LG.mathArt.<name>(...) returns HTML ---------- */
  const COL = ['#ff5a5f', '#4d96ff', '#3fc46a', '#ffb020', '#b79bff', '#ff9f43'];
  const T = (x, y, s, fs = 20, fill = INK, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="${w}" fill="${fill}" font-family="Kid Reader,sans-serif">${s}</text>`;
  const V = {
    counters: n => mk(Array.from({ length: n }, (_, i) => `<circle cx="${22 + i * 40}" cy="30" r="15" fill="${COL[i % 6]}"/>${T(22 + i * 40, 70, i + 1, 16)}`).join(''), `0 0 ${n * 40 + 4} 80`),
    frame: n => M().frame(10, n),
    frames2: n => `<div class="tr-two">${M().frame(10, Math.min(n, 10))}${M().frame(10, Math.max(0, n - 10))}</div>`,
    line: (a, k, max = 10) => { const W = 22, x = i => 12 + i * W; let s = `<path d="M4 50H${x(max) + 8}" stroke-width="3"/>`; for (let i = 0; i <= max; i++) s += `<path d="M${x(i)} 44v12" stroke-width="2.4"/>${T(x(i), 76, i, 12)}`;
      if (k) { for (let j = 0; j < Math.abs(k); j++) { const f = a + Math.sign(k) * j, t = f + Math.sign(k); s += `<path d="M${x(f)} 42Q${(x(f) + x(t)) / 2} 14 ${x(t)} 42" fill="none" stroke="#ff5a5f" stroke-width="3"/>`; } s += `<circle cx="${x(a + k)}" cy="50" r="7" fill="#3fc46a"/>`; }
      return mk(s, `0 0 ${x(max) + 16} 84`); },
    nums: list => mk(list.map((n, i) => `<rect x="${i * 64 + 2}" y="2" width="58" height="62" rx="12" fill="${COL[i % 6]}"/>${T(i * 64 + 31, String(n).length > 2 ? 41 : 46, n, String(n).length > 2 ? 21 : 34, '#fff')}`).join(''), `0 0 ${list.length * 64 + 2} 66`),
    word: (n, w) => mk(`<rect x="2" y="2" width="70" height="70" rx="12" fill="#4d96ff"/>${T(37, 50, n, 38, '#fff')}${T(106, 46, '=', 30)}<rect x="132" y="2" width="130" height="70" rx="12" fill="#fff" stroke-width="3"/>${T(197, 48, w, 30)}`, '0 0 266 76'),
    bond: (w, a, b) => mk(`<path d="M80 44L40 96M80 44L120 96" stroke-width="4"/><circle cx="80" cy="36" r="30" fill="#ffd93d"/>${T(80, 46, w, 28)}<circle cx="40" cy="104" r="26" fill="#9be15d"/>${T(40, 114, a, 26)}<circle cx="120" cy="104" r="26" fill="#9be15d"/>${T(120, 114, b, 26)}`, '0 0 160 134'),
    bar: (a, b, q) => { const U = 22, w = a + b; return mk(`<path d="M2 30q0-10 10-10H${w * U / 2 - 8}q8 0 8-9q0 9 8 9H${w * U - 12}q10 0 10 10" fill="none" stroke-width="2.6"/>${T(w * U / 2, 8 + 0, q ? '?' : w, 16)}
      <rect x="0" y="34" width="${a * U}" height="34" rx="5" fill="#4d96ff"/>${T(a * U / 2, 58, a, 18, '#fff')}<rect x="${a * U}" y="34" width="${b * U}" height="34" rx="5" fill="#ff9f43"/>${T(a * U + b * U / 2, 58, b, 18, '#fff')}`, `-4 -6 ${w * U + 8} 78`); },
    barcmp: (a, b) => { const U = 22; return mk(`<rect x="0" y="4" width="${a * U}" height="30" rx="5" fill="#4d96ff"/>${T(a * U / 2, 26, a, 17, '#fff')}<rect x="0" y="44" width="${b * U}" height="30" rx="5" fill="#ff9f43"/>${T(b * U / 2, 66, b, 17, '#fff')}<path d="M${b * U + 2} 59H${a * U - 2}" stroke-dasharray="5 4" stroke-width="2.6"/>${T((a + b) * U / 2, 94, '?', 18)}`, `-4 0 ${a * U + 8} 100`); },
    compare: (a, b) => mk(`${Array.from({ length: a }, (_, i) => `<circle cx="${20 + i * 34}" cy="22" r="13" fill="#ff5a5f"/>`).join('')}${Array.from({ length: b }, (_, i) => `<circle cx="${20 + i * 34}" cy="62" r="13" fill="#4d96ff"/>`).join('')}`, `0 0 ${Math.max(a, b) * 34 + 8} 82`),
    spread: n => mk(`${Array.from({ length: n }, (_, i) => `<circle cx="${20 + i * 30}" cy="22" r="12" fill="#ff5a5f"/>`).join('')}${Array.from({ length: n }, (_, i) => `<circle cx="${20 + i * 52}" cy="62" r="12" fill="#4d96ff"/>`).join('')}`, `0 0 ${n * 52 + 4} 80`),
    order: () => mk(`<circle cx="30" cy="64" r="16" fill="#ff9f43"/><circle cx="90" cy="54" r="26" fill="#ff9f43"/><circle cx="170" cy="42" r="38" fill="#ff9f43"/>`, '0 0 214 84'),
    pattern: (seq) => mk(seq.map((s, i) => `<g transform="translate(${i * 48} 0) scale(.42)">${s === '?' ? `<rect x="10" y="10" width="80" height="80" rx="12" fill="#fff" stroke-dasharray="8 6" stroke-width="4"/>${T(50, 66, '?', 50)}` : { A: '<circle cx="50" cy="50" r="40" fill="#ff5a5f"/>', B: '<rect x="12" y="12" width="76" height="76" rx="6" fill="#4d96ff"/>', C: '<path d="M50 8L92 88H8z" fill="#3fc46a"/>' }[s]}</g>`).join(''), `0 0 ${seq.length * 48} 44`),
    shapes: () => mk(`<circle cx="30" cy="34" r="26" fill="#ff5a5f"/><rect x="70" y="8" width="52" height="52" rx="4" fill="#4d96ff"/><path d="M160 8L190 60H130z" fill="#3fc46a"/><rect x="204" y="16" width="80" height="40" rx="4" fill="#ffb020"/>`, '0 0 290 68'),
    sides: () => mk(`<path d="M60 10L110 96H10z" fill="#3fc46a"/>${[[60, 10], [110, 96], [10, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ffd93d" stroke-width="2.4"/>`).join('')}${T(160, 46, '3 sides', 18)}${T(160, 74, '3 corners', 18)}`, '0 0 220 106'),
    solid: () => mk(`<circle cx="36" cy="44" r="30" fill="#ff5a5f"/><ellipse cx="26" cy="32" rx="9" ry="6" fill="#fff" opacity=".5"/><path d="M86 30l26-16h34l-26 16z" fill="#ffd27a"/><path d="M146 14v40l-26 16V30z" fill="#e0a800"/><rect x="86" y="30" width="34" height="40" fill="#ffb020"/>`, '0 0 160 80'),
    where: () => mk(`<rect x="30" y="50" width="70" height="44" rx="4" fill="#c58b5a"/><path d="M30 50h70" stroke-width="3"/><circle cx="65" cy="30" r="16" fill="#ff5a5f"/><path d="M65 4v6M60 9l5 5 5-5" stroke-width="2.4"/>`, '0 0 130 100'),
    tens: n => { const t = Math.floor(n / 10), o = n % 10; let s = ''; for (let i = 0; i < t; i++) { s += `<rect x="${i * 22}" y="0" width="18" height="100" rx="3" fill="#4d96ff"/>`; for (let j = 1; j < 10; j++) s += `<path d="M${i * 22} ${j * 10}h18" stroke="#fff" stroke-width="1.2"/>`; }
      for (let j = 0; j < o; j++) s += `<rect x="${t * 22 + 10 + (j % 3) * 20}" y="${100 - 18 - Math.floor(j / 3) * 20}" width="17" height="17" rx="3" fill="#ff9f43"/>`; return mk(s + T(t * 22 + 40, 14, `${t} tens ${o} ones`, 12), `0 0 ${t * 22 + 80} 104`); },
    cubes: n => mk(`<rect x="0" y="6" width="${n * 30}" height="18" fill="#4d96ff"/><path d="M${n * 30} 6l14 9-14 9z" fill="#ffe0b8"/>${Array.from({ length: n }, (_, i) => `<rect x="${i * 30 + 1}" y="32" width="28" height="28" rx="4" fill="#ffd93d" stroke-width="2"/>${T(i * 30 + 15, 52, i + 1, 14)}`).join('')}`, `-2 0 ${n * 30 + 20} 64`),
    clock: (h, m) => M().clock(h, m),
    coins: () => mk([[1, '#d59b6a', 16], [5, '#c9cdd3', 21], [10, '#c9cdd3', 15], [25, '#c9cdd3', 24]].map(([v, c, r], i) => `<circle cx="${30 + i * 62}" cy="34" r="${r + 4}" fill="${c}" stroke-width="2.4"/>${T(30 + i * 62, 40, v + '¢', 15)}`).join(''), '0 0 250 70'),
    ruler: () => mk(`<rect x="0" y="6" width="${6 * 24}" height="16" fill="#ff5a5f"/><rect x="-6" y="30" width="${10 * 24 + 12}" height="34" rx="4" fill="#ffe9a8"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 24} 30v12" stroke-width="2"/>${T(i * 24, 58, i, 11)}`).join('')}<path d="M144 0v64" stroke="#ff5a5f" stroke-dasharray="4 4" stroke-width="2.4"/>`, '-10 -2 264 68'),
    graph: () => { const k = [['apple', 4], ['strawberry', 2], ['cookie', 5]]; return `<div class="tr-graph">${k.map(([p, n]) => `<div>${Array.from({ length: n }, () => mk(M().PIC[p]())).join('')}</div>`).join('')}</div>`; },
    halves: () => mk(`<circle cx="44" cy="44" r="40" fill="#ffd93d"/><path d="M44 4v80" stroke-width="3"/><path d="M44 4A40 40 0 0 1 44 84z" fill="#ff9f43"/><rect x="110" y="8" width="72" height="72" fill="#9be15d"/><path d="M146 8v72M110 44h72" stroke-width="3"/><rect x="110" y="8" width="36" height="36" fill="#3fc46a"/>`, '0 0 190 88'),
    compose: () => mk(`<path d="M10 50L50 10L90 50z" fill="#ff5a5f"/><rect x="18" y="50" width="64" height="44" fill="#4d96ff"/><rect x="40" y="66" width="20" height="28" fill="#ffd93d"/>`, '0 0 100 100'),
    review: () => mk(`${[0, 1, 2, 3].map(i => `<g transform="translate(${i * 56} ${i % 2 ? 6 : 0})">${art.star(['#ffd93d', '#ff8fc7', '#6aa9ff', '#9be15d'][i]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`).join('')}`, '0 0 230 60'),
  };

  /* ---------- 2. recorded lines to reuse (every spoken part is { k: clip key, t: words }) ---------- */
  const R = (k, t) => ({ k, t });
  const num = n => R('num_' + n, String(n));   // 0 to 20; for bigger numbers use LG.kit.api.numParts(n)
  const FACT = { circle: 'A circle is round. It has no corners.', square: 'A square has four sides, all the same.', triangle: 'A triangle has three sides.', rectangle: 'A rectangle has four sides and four square corners.',
    hexagon: 'A hexagon has six sides.', pentagon: 'A pentagon has five sides.', cube: 'A cube is like a box.', cone: 'A cone is like a party hat.', cylinder: 'A cylinder is like a can.', sphere: 'A sphere is like a ball.' };
  const name = s => R('spy_' + s, s);   // circle, square, triangle, rectangle, pentagon, hexagon, sphere, cube, cylinder, cone
  const fact = s => R(s === 'rectangle' ? 'new_spy_fact_rectangle' : 'spy_fact_' + s, FACT[s]);
  const say = {
    YES: R('fb_yes', 'Yes!'), TRY: R('fb_try', "Let's try another one."), HOW: R('new_nn_how', 'Listen to Ollie, then tap the answer.'),
    THAT_IS: R('new_nn_that_is', 'That is'), AND: R('mt_and', 'and'), MAKE: R('mt_makes', 'make'), PLUS: R('nw_plus', 'plus'), MINUS: R('nw_minus', 'minus'), EQ: R('nw_equals', 'equals'), WHAT: R('nw_what', 'what number'),
    ALL: R('snk_hm_all', 'How many in all?'), LEFT: R('snk_hm_left', 'How many are left?'), DOTS: R('mt_glance_q', 'How many dots?'), COUNT_DOTS: R('mt_countdots', "Let's count the dots."),
    COUNT_ON_10: R('mt_counton', "Let's count on from ten."), EMPTY: R('mt_empty', 'Count the empty boxes.'), Q5: R('mt_q5', 'How many more make five?'), Q10: R('mt_q10', 'How many more make ten?'),
    MAKE5: R('mt_make_5', 'make five!'), MAKE10: R('mt_make_10', 'make ten!'), SHOWS: R('spy_which_shows', 'Which one shows'), FIND: R('new_nn_find', 'Find the number'),
    WORD_Q: R('new_nn_word_q', 'Which word says'), WORD_SAYS: R('new_nn_word_says', 'That word says'), SAME_YES: R('new_nn_same_yes', 'They are the same! Moving them does not change how many.'),
    AFTER: R('new_nlr_after', 'What comes after'), BEFORE: R('new_nlr_before', 'What comes before'), BETWEEN: R('new_nlr_between', 'What comes between'),
    WHICH_MORE: R('new_nlr_which_more', 'Which is more?'), IS_MORE: R('new_nlr_is_more', 'is more.'), FURTHER: R('new_nlr_further', 'The one further along the line is more.'),
    NEXT: R('new_spy_pat_q', 'What comes next?'), FITS: R('new_spy_pat_fits', 'That one fits the pattern.'), BELONG: R('new_spy_sort_q', 'Which one does not belong?'),
    WHICH_IS: R('new_spy_which_is', 'Which one is'), THIS_IS: R('new_spy_this_is', 'This one is'), SPY: R('spy_find', 'Can you spy the'), SAME_SHAPE: R('spy_same_q', 'Which one is the same shape as this?'),
    NONDEF: R('spy_nondef', 'Color, size and turning do not change a shape.'), HM_SIDES: R('spy_hm_sides', 'How many sides?'), HM_CORNERS: R('spy_hm_corners', 'How many corners?'),
    SIDES: R('spy_sides', 'sides!'), CORNERS: R('spy_corners', 'corners!'), HAS: R('spy_has', 'Which shape has'), SOLID_Q: R('spy_solid_q', 'Which one is solid, not flat?'),
    SOLID_CLUE: R('new_spy_solid_clue', 'A solid shape is not flat. You can hold it, like a ball or a box.'), FLAT: R('spy_flat', 'That one is flat.'),
    size: w => R('new_spy_' + w, { biggest: 'the biggest', smallest: 'the smallest' }[w] || w),   // bigger, smaller, taller, shorter, longer, biggest, smallest
    where: w => R('new_spy_' + w, { above: 'above the box', below: 'below the box', nextto: 'next to the box', inside: 'inside the box' }[w]),
    whereDef: w => R('new_spy_def_' + w, { above: 'Above means higher up, over the top.', below: 'Below means lower down, underneath.', nextto: 'Next to means right beside it.', inside: 'Inside means in it.' }[w]),
  };

  /* ---------- 3. things to count: painted pictures (one list, so a picture that paints badly is taken out in one edit) ---------- */
  const OBJ = ['m_apple', 'm_banana', 'm_strawberry', 'm_orange', 'm_cookie', 'm_cupcake', 'm_carrot', 'm_duck', 'm_fish', 'm_frog', 'm_butterfly', 'm_bird', 'm_bunny', 'm_cat',
    'm_ball', 'm_balloon', 'm_star', 'm_flower', 'm_leaf', 'm_teddy', 'm_block', 'm_button', 'm_shell', 'm_acorn', 'm_cup'];

  /* ---------- 4. drawings: every one returns an <svg class="mq-svg"> (or a span) that fills the stage or the card.
     What can be counted carries a class the tests count too: mq-ob a painted object (mq-x: crossed out), mq-dot a counter (mq-b: second color),
     mq-hop a hop on the number line, mq-mark a marked point. mq-hid things stay hidden until the clue (hint 2). ---------- */
  const RED = '#ff5a5f', BLUE = '#4d96ff', COLORS = { red: '#ff5a5f', blue: '#4d96ff', green: '#3fc46a', yellow: '#ffc93d', purple: '#b79bff', orange: '#ff9f43' };
  const svg = (s, w, h, o) => `<svg class="mq-svg${o && o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${w} ${h}"${o && o.left ? ' preserveAspectRatio="xMinYMid meet"' : ''} xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${s}</svg>`;
  const txt = (x, y, s, fs, fill = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${fill}" font-family="Kid Reader,Andika,sans-serif">${s}</text>`;
  const ob = (id, x, y, s, cl) => `<image class="mq-ob${cl ? ' ' + cl : ''}" href="img/map/${id}.webp" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
  const cross = (x, y, s) => `<path class="mq-cross" d="M${x + s * 0.12} ${y + s * 0.12}l${s * 0.76} ${s * 0.76}M${x + s * 0.88} ${y + s * 0.12}l${-s * 0.76} ${s * 0.76}" stroke="#e03131" stroke-width="${s * 0.1}" stroke-linecap="round" fill="none"/>`;
  const SH = {
    circle: c => `<circle cx="50" cy="50" r="38" fill="${c}"/>`, square: c => `<rect x="15" y="15" width="70" height="70" fill="${c}"/>`, triangle: c => `<path d="M50 14L90 84H10z" fill="${c}"/>`,
    rectangle: c => `<rect x="8" y="29" width="84" height="42" fill="${c}"/>`, hexagon: c => `<path d="M30 15.4h40L90 50 70 84.6H30L10 50z" fill="${c}"/>`,
    pentagon: c => `<path d="M50 12L88.04 39.64 73.51 84.36H26.49L11.96 39.64z" fill="${c}"/>`,
  };
  /* the corners of each flat shape, in order (a side joins each corner to the next) */
  const CORNERS = { circle: [], triangle: [[50, 14], [90, 84], [10, 84]], square: [[15, 15], [85, 15], [85, 85], [15, 85]], rectangle: [[8, 29], [92, 29], [92, 71], [8, 71]], hexagon: [[30, 15.4], [70, 15.4], [90, 50], [70, 84.6], [30, 84.6], [10, 50]],
    pentagon: [[50, 12], [88.04, 39.64], [73.51, 84.36], [26.49, 84.36], [11.96, 39.64]] };
  const PG = pts => 'M' + pts.map(p => p.join(' ')).join('L') + 'Z', RC = (x0, y0, x1, y1) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`;
  /* other looks of the same shape (o.v, 1 and up): a right, a thin and a wide triangle; a tall and a long rectangle. Every one fits in the card when turned. */
  const VAR = { triangle: [[[16, 16], [16, 84], [84, 84]], [[50, 8], [70, 92], [30, 92]], [[6, 72], [94, 72], [28, 34]]], rectangle: [[[32, 8], [68, 8], [68, 92], [32, 92]], [[4, 38], [96, 38], [96, 62], [4, 62]]] };
  const shapeG = (kind, col, o) => { const k = (o && o.scale) || 1, r = (o && o.rot) || 0, P = o && o.v && VAR[kind] ? VAR[kind][(o.v - 1) % VAR[kind].length] : null, f = COLORS[col] || col;
    return `<g class="mq-shape" data-shape="${kind}" transform="translate(50 50) rotate(${r}) scale(${k}) translate(-50 -50)" stroke="${INK}" stroke-width="${(3 / k).toFixed(1)}" stroke-linejoin="round">${P ? `<path d="${PG(P)}" fill="${f}"/>` : SH[kind](f)}</g>`; };
  const frameG = (n, ox, o) => { const size = (o && o.size) || 10, C = 40; let s = '';
    for (let i = 0; i < size; i++) { const x = ox + 3 + (i % 5) * C, y = 3 + Math.floor(i / 5) * C; s += `<rect x="${x}" y="${y}" width="${C}" height="${C}" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`;
      if (i < n) s += o && o.pic ? ob(o.pic, x + 3, y + 3, C - 6) : `<circle class="mq-dot" cx="${x + C / 2}" cy="${y + C / 2}" r="14" fill="${RED}"/>`;
      else if (o && i < n + (o.b || 0)) s += `<circle class="mq-dot mq-b" cx="${x + C / 2}" cy="${y + C / 2}" r="14" fill="${BLUE}"/>`; }
    return s + `<rect x="${ox + 3}" y="3" width="${5 * C}" height="${size / 5 * C}" rx="3" fill="none" stroke="${INK}" stroke-width="4.5"/>`; };
  const DICE = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[30, 26], [70, 26], [30, 50], [70, 50], [30, 74], [70, 74]] };
  const D = {
    svg, txt, ob, COLORS, CORNERS,
    /* n painted objects in rows. o: cols (5), wide and high (cells the picture is wide and high: the same for groups that are compared, so the
       things are the same size in each), x (the last x are crossed out), left (hug the left edge) */
    group(id, n, o) { o = o || {}; const cols = o.cols || 5, uw = Math.min(Math.max(n, 1), cols), uh = Math.max(1, Math.ceil(n / cols)), w = Math.max(o.wide || 0, uw), h = Math.max(o.high || 0, uh); let s = '';
      const ox = o.left ? 0 : (w - uw) * 50, oy = (h - uh) * 50;
      for (let i = 0; i < n; i++) { const x = ox + (i % cols) * 100 + 5, y = oy + Math.floor(i / cols) * 100 + 5, gone = i >= n - (o.x || 0); s += ob(id, x, y, 90, gone ? 'mq-x' : '') + (gone ? cross(x, y, 90) : ''); }
      return svg(s, w * 100, h * 100, o); },
    /* two groups side by side with a gap, to put together: a on the left, b on the right (rows of up to 5, or of o.cols) */
    two(id, a, b, o) { const cols = (o && o.cols) || 5, wa = Math.min(a, cols) * 80, wb = Math.min(b, cols) * 80, h = Math.ceil(Math.max(a, b) / cols) * 80;
      const g = (n, ox) => `<rect x="${ox}" y="4" width="${Math.min(n, cols) * 80 + 12}" height="${h + 12}" rx="14" fill="#f4f1ff"/>` + Array.from({ length: n }, (_, i) => ob(id, ox + 10 + (i % cols) * 80, 14 + Math.floor(i / cols) * 80, 72)).join('');
      return svg(g(a, 4) + g(b, wa + 56), wa + wb + 72, h + 20); },
    /* a row of n painted objects, one every `step` (56 is touching), hugging the left edge: for "still the same" */
    row(id, n, step, wide) { return svg(Array.from({ length: n }, (_, i) => ob(id, 6 + i * step, 6, 56)).join(''), wide || 780, 68, { left: true }); },
    /* a five or ten frame with n counters. o: size (10), b (more counters in a second color), pic (painted objects instead of counters) */
    frame(n, o) { const size = (o && o.size) || 10; return svg(frameG(n, 0, o), 206, size / 5 * 40 + 6); },
    /* two ten frames for 11 to 20: the first is full */
    frames2(n) { return svg(frameG(Math.min(n, 10), 0) + frameG(Math.max(0, n - 10), 222), 428, 86); },
    /* 1 to 6 dots: 'dice' (the dice pattern) or a list of cell numbers 0 to 5 on a 3 by 2 card */
    dots(n, cells) { const pts = cells ? cells.slice(0, n).map(i => [22 + (i % 3) * 28, 36 + Math.floor(i / 3) * 28]) : DICE[n];
      return svg(`<rect x="3" y="3" width="94" height="94" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>` + pts.map(([x, y]) => `<circle class="mq-dot" cx="${x}" cy="${y}" r="${cells ? 10 : 9.5}" fill="${INK}"/>`).join(''), 100, 100); },
    /* a number line 0 to max. o: from + hops (hops to the right, or to the left when negative, starting at the blue dot), marks ([numbers] ringed), hid (the marks wait for the clue), gap (that number is left out: '?'),
       hidHops (the hops wait for the clue), split (the hops after the first `split` are green: up to ten, then the rest) */
    line(max, o) { o = o || {}; const W = max > 10 ? 46 : 62, x = i => 34 + i * W, fs = max > 10 ? 24 : 30; let s = `<path d="M10 76H${x(max) + 24}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
      (o.marks || []).forEach(m => { s += `<circle class="mq-mark${o.hid ? ' mq-hid' : ''}" data-n="${m}" cx="${x(m)}" cy="112" r="${fs * 0.78}" fill="#ffd93d"/>`; });
      for (let i = 0; i <= max; i++) s += `<path d="M${x(i)} 64v24" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>${o.gap === i ? `<circle class="mq-gap" data-n="${i}" cx="${x(i)}" cy="112" r="${fs * 0.78}" fill="#fff" stroke="#ff6fa8" stroke-width="3" stroke-dasharray="6 5"/>${txt(x(i), 122, '?', fs, '#ff6fa8')}` : txt(x(i), 122, i, fs)}`;
      if (o.hops) { const d = Math.sign(o.hops); for (let j = 0; j < Math.abs(o.hops); j++) { const f = o.from + d * j, t = f + d; s += `<path class="mq-hop${o.hidHops ? ' mq-hid' : ''}" d="M${x(f)} 60Q${(x(f) + x(t)) / 2} 6 ${x(t)} 60" fill="none" stroke="${o.split != null && j >= o.split ? '#2fa856' : RED}" stroke-width="4.5" stroke-linecap="round"/>`; }
        s += `<circle class="mq-start" data-n="${o.from}" cx="${x(o.from)}" cy="76" r="11" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>`; }
      return svg(s, x(max) + 34, 136); },
    /* a number bond: the whole on top, two parts below; any of them may be '?' */
    bond(w, a, b) { const c = (x, y, r, v, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${v === '?' ? '#fff' : f}" stroke="${INK}" stroke-width="3.5"${v === '?' ? ' stroke-dasharray="8 6"' : ''}/>${txt(x, y + r * 0.36, v, r * 1.05, v === '?' ? '#ff6fa8' : INK)}`;
      return svg(`<path d="M100 44L52 112M100 44L148 112" stroke="${INK}" stroke-width="4.5" fill="none"/>${c(100, 40, 34, w, '#ffd93d')}${c(52, 118, 30, a, '#9be15d')}${c(148, 118, 30, b, '#9be15d')}`, 200, 154); },
    /* numbers in a row of tiles; '?' is the one to find */
    tiles(list) { return svg(list.map((v, i) => `<rect x="${i * 96 + 6}" y="6" width="84" height="88" rx="14" fill="${v === '?' ? '#fff' : '#eaf2ff'}" stroke="${INK}" stroke-width="3.5"${v === '?' ? ' stroke-dasharray="9 7"' : ''}/>${txt(i * 96 + 48, String(v).length > 1 ? 66 : 70, v, String(v).length > 2 ? 36 : String(v).length > 1 ? 46 : 56, v === '?' ? '#ff6fa8' : INK)}`).join(''), list.length * 96, 100); },
    /* one flat shape. o: scale (1), rot (degrees), marks ('corners' or 'sides': a dot on each one, hidden until the clue) */
    shape(kind, col, o) { const P = CORNERS[kind], pts = !o || !o.marks ? [] : o.marks === 'corners' ? P : P.map((p, i) => { const q = P[(i + 1) % P.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
      return svg(shapeG(kind, col, o) + pts.map(([x, y]) => `<circle class="mq-mark mq-hid" cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="${INK}" stroke-width="2.4"/>`).join(''), 100, 100); },
    /* a pattern: a row of [shape, color] with '?' for what comes next */
    pattern(seq) { return svg(seq.map((e, i) => `<g transform="translate(${i * 100} 0)">${e === '?' ? `<rect x="12" y="12" width="76" height="76" rx="12" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-dasharray="9 7"/>${txt(50, 70, '?', 56, '#ff6fa8')}` : shapeG(e[0], e[1])}</g>`).join(''), seq.length * 100, 100); },
    /* a painted object at a size: k (0 to 1) of the card; stand: 'b' on the floor (tall things), 'l' against the left (long things), '' in the middle */
    sized(id, k, stand) { const s = +(96 * k).toFixed(1); return svg(ob(id, stand === 'l' ? 2 : +(50 - s / 2).toFixed(1), stand === 'b' ? 98 - s : +(50 - s / 2).toFixed(1), s), 100, 100, { left: stand === 'l' }); },
    /* the ball and the box. rel: above, on, below, nextto, inside. The box is open at the front: its back is drawn first, then the ball when it is
       inside, then the front edge, so the ball is seen IN the box and not behind it (QA-1). side: 0 left, 1 right (for nextto). */
    box(rel, side) { const B = D.BOX, r = D.BALL, at = { above: [100, B.y - r - 24], on: [100, B.y - r], below: [100, B.y + B.s + r + 14], nextto: [side ? B.x + B.s + r + 8 : B.x - r - 8, B.y + B.s - r], inside: [100, B.y + B.s - 10 - r + 3] }[rel];
      const ball = `<circle class="mq-ball" cx="${at[0]}" cy="${at[1]}" r="${r}" fill="${RED}" stroke="${INK}" stroke-width="3"/><circle cx="${at[0] - 6}" cy="${at[1] - 6}" r="4.5" fill="#fff" opacity=".7"/>`;
      const back = `<rect class="mq-boxback" x="${B.x}" y="${B.y}" width="${B.s}" height="${B.s}" rx="5" fill="#8a5a33" stroke="${INK}" stroke-width="3"/>`;
      const front = `<path class="mq-boxfront" fill-rule="evenodd" d="M${B.x} ${B.y}h${B.s}v${B.s}h${-B.s}zM${B.x + 10} ${B.y + 10}v${B.s - 20}h${B.s - 20}v${-(B.s - 20)}z" fill="#e0a35c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
      return svg(back + (rel === 'inside' ? ball : '') + front + (rel === 'inside' ? '' : ball), 200, 220); },
    BOX: { x: 58, y: 78, s: 84 }, BALL: 19,
    num: n => `<span class="mq-num${String(n).length > 2 ? ' mq-n3' : ''}">${n}</span>`, word: w => `<span class="mq-word">${w}</span>`, eq: s => `<span class="mq-eq">${s}</span>`,
    col: (...parts) => `<div class="mq-col">${parts.join('')}</div>`,   // things stacked on the stage (a sum above its number line)
  };

  /* ---------- 4b. drawings for 1st grade (Math Trail). What the tests read is written into the drawing:
     mq-rod / mq-one (tens and ones), mq-clock and mq-digital (data-h, data-m), mq-coin (data-c cents), mq-cube, mq-thing (data-len),
     mq-grow (a graph row: data-pic, data-n, data-hl), mq-cut (data-parts, data-eq, data-sh), mq-pc (a piece to join), mq-bar (data-n). ---------- */
  const hid = s => s.replace('<text', '<text class="mq-hid"');
  const cl10 = v => Math.max(0, Math.min(10, v));
  const at = (deg, r) => { const a = deg * Math.PI / 180; return [+(50 + r * Math.sin(a)).toFixed(2), +(50 - r * Math.cos(a)).toFixed(2)]; };
  /* US coins: value in cents, radius (1.75 x the real width in mm: penny 19.05, nickel 21.21, dime 17.91, quarter 24.26), face, edge */
  const COIN = { penny: [1, 33.3, '#d9905a', '#8f5530'], nickel: [5, 37.1, '#d5dae0', '#7f8894'], dime: [10, 31.3, '#d5dae0', '#7f8894'], quarter: [25, 42.5, '#d5dae0', '#7f8894'] };
  const coinG = (k, cx, cy) => { const [v, r, f, e] = COIN[k]; return `<g class="mq-coin" data-coin="${k}" data-c="${v}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${e}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${r - 5}" fill="none" stroke="${e}" stroke-width="1.2" opacity=".6"/>${txt(cx, +(cy + r * 0.25).toFixed(1), v + '¢', +(r * 0.72).toFixed(1))}</g>`; };
  /* a pencil, a ribbon or a worm lying from x0 to x1 exactly (its ends are flat or touch x0 and x1) */
  const THING = {
    pencil: (x0, x1, y, h) => `<rect x="${x0}" y="${y}" width="16" height="${h}" fill="#ff8fb3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="${x0 + 16}" y="${y}" width="${x1 - x0 - 50}" height="${h}" fill="#ffd23d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M${x1 - 34} ${y}L${x1} ${y + h / 2}L${x1 - 34} ${y + h}Z" fill="#f3d2a2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x1 - 11} ${+(y + h / 2 - h * 11 / 68).toFixed(1)}L${x1} ${y + h / 2}L${x1 - 11} ${+(y + h / 2 + h * 11 / 68).toFixed(1)}Z" fill="${INK}"/>`,
    ribbon: (x0, x1, y, h) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" fill="#ff6fa8" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x0 + 8} ${y + h / 2}H${x1 - 8}" stroke="#fff" stroke-width="5" stroke-dasharray="14 10" fill="none"/>`,
    worm: (x0, x1, y, h) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" rx="${h / 2}" fill="#7ed957" stroke="${INK}" stroke-width="3"/><circle cx="${x1 - h * 0.5}" cy="${y + h * 0.36}" r="4.5" fill="${INK}"/><path d="M${x1 - h * 0.7} ${y + h * 0.66}q${h * 0.2} ${h * 0.14} ${h * 0.4} 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  };
  const strips = (y0, y1, xs) => xs.slice(0, -1).map((x, i) => RC(x, y0, xs[i + 1], y1));
  const sector = (a0, a1) => `M50 50L${at(a0, 38).join(' ')}A38 38 0 0 1 ${at(a1, 38).join(' ')}Z`;
  /* the parts a shape is cut into. mode: h2 two equal parts, u2 two unequal, h4 four equal, u4 four unequal, t3 three equal; v picks another way to cut.
     Returns the outline of each part (the first one is the small one when they are unequal), or null for the one cut that is only drawn as lines. */
  function cutParts(shape, mode, v) {
    v = v || 0;
    if (shape === 'circle') return { h2: v % 2 ? [sector(90, 270), sector(270, 450)] : [sector(180, 360), sector(0, 180)], h4: [0, 1, 2, 3].map(i => sector(i * 90 + (v % 2 ? 45 : 0), i * 90 + 90 + (v % 2 ? 45 : 0))), t3: [0, 1, 2].map(i => sector(i * 120, i * 120 + 120)),
      u2: ['M32 16.53A38 38 0 0 0 32 83.47Z', 'M32 16.53A38 38 0 1 1 32 83.47Z'], u4: null }[mode];
    if (shape === 'square') return { h2: [strips(15, 85, [15, 50, 85]), [RC(15, 15, 85, 50), RC(15, 50, 85, 85)], [PG([[15, 15], [85, 15], [15, 85]]), PG([[85, 15], [85, 85], [15, 85]])]],
      h4: [[RC(15, 15, 50, 50), RC(50, 15, 85, 50), RC(15, 50, 50, 85), RC(50, 50, 85, 85)], strips(15, 85, [15, 32.5, 50, 67.5, 85]), [[[15, 15], [85, 15]], [[85, 15], [85, 85]], [[85, 85], [15, 85]], [[15, 85], [15, 15]]].map(e => PG(e.concat([[50, 50]])))],
      u2: [strips(15, 85, [15, 36, 85]), [RC(15, 15, 85, 36), RC(15, 36, 85, 85)]], u4: [[RC(15, 15, 36, 36), RC(36, 15, 85, 36), RC(15, 36, 36, 85), RC(36, 36, 85, 85)], strips(15, 85, [15, 25, 47, 60, 85])], t3: [strips(15, 85, [15, 38.33, 61.67, 85])] }[mode].filter(Boolean).find((_, i, l) => i === v % l.length);
    return { h2: [strips(29, 71, [8, 50, 92]), [RC(8, 29, 92, 50), RC(8, 50, 92, 71)]], h4: [strips(29, 71, [8, 29, 50, 71, 92]), [RC(8, 29, 50, 50), RC(50, 29, 92, 50), RC(8, 50, 50, 71), RC(50, 50, 92, 71)]],
      u2: [strips(29, 71, [8, 33, 92])], u4: [strips(29, 71, [8, 20, 50, 64, 92])], t3: [strips(29, 71, [8, 36, 64, 92])] }[mode].find((_, i, l) => i === v % l.length);
  }
  const CUTN = { h2: 2, u2: 2, h4: 4, u4: 4, t3: 3 };
  /* pieces that join to make a shape: [what they make, [outline, dx, dy]...]; a piece sits (dx, dy) away from its place until the clue slides it home */
  const half = up => `M8 50A42 42 0 0 ${up ? 1 : 0} 92 50Z`;
  const JOIN = {
    tri2sq: ['square', [PG([[14, 14], [86, 14], [14, 86]]), -6, -6], [PG([[86, 14], [86, 86], [14, 86]]), 6, 6]],
    sq2rect: ['rectangle', [RC(6, 28, 50, 72), -6, 0], [RC(50, 28, 94, 72), 6, 0]],
    half2circle: ['circle', [half(true), 0, -6], [half(false), 0, 6]],
    tri2rect: ['rectangle', [PG([[4, 26], [96, 26], [4, 74]]), -5, -5], [PG([[96, 26], [96, 74], [4, 74]]), 5, 5]],
    trap2hex: ['hexagon', [PG([[8, 50], [29, 13.6], [71, 13.6], [92, 50]]), 0, -6], [PG([[92, 50], [71, 86.4], [29, 86.4], [8, 50]]), 0, 6]],
    sq4sq: ['square', [RC(14, 14, 50, 50), -4, -4], [RC(50, 14, 86, 50), 4, -4], [RC(14, 50, 50, 86), -4, 4], [RC(50, 50, 86, 86), 4, 4]],
    tri2tri: ['triangle', [PG([[50, 14], [50, 84], [10, 84]]), -6, 0], [PG([[50, 14], [90, 84], [50, 84]]), 6, 0]],
    rect2sq: ['square', [RC(15, 15, 85, 50), 0, -6], [RC(15, 50, 85, 85), 0, 6]],
  };
  Object.assign(D, {
    COIN, JOIN, CUTN,
    /* ten frames with a red counters and then b blue ones: one frame up to ten, two above ten (o.two: always two; o.stack: the second under the first, for a card) */
    tens(a, b, o) { o = o || {}; b = b || 0; const f = k => { const r = cl10(a - 10 * k); return frameG(r, 0, { b: cl10(a + b - 10 * k) - r }); };
      if (!o.two && a + b <= 10) return svg(f(0), 206, 86);
      return o.stack ? svg(f(0) + `<g transform="translate(0 92)">${f(1)}</g>`, 206, 178) : svg(f(0) + `<g transform="translate(222 0)">${f(1)}</g>`, 428, 86); },
    /* a bar model drawn to scale: two parts side by side under a bracket for the whole. lab = [whole, part a, part b] as shown: a number or '?' */
    bar(a, b, lab) { const U = 30, W = (a + b) * U, part = (x0, n, f, v) => `<rect class="mq-bar" data-n="${n}" x="${x0}" y="54" width="${n * U}" height="46" fill="${f}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        Array.from({ length: n - 1 }, (_, i) => `<path d="M${x0 + (i + 1) * U} 54v46" stroke="${INK}" stroke-width="1" opacity=".28"/>`).join('') + txt(x0 + n * U / 2, 88, v, 32, v === '?' ? '#e0337c' : INK);
      return svg(`<path d="M4 48V38H${W + 4}V48" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${txt(4 + W / 2, 30, lab[0], 32, lab[0] === '?' ? '#e0337c' : INK)}${part(4, a, '#bcd7ff', lab[1])}${part(4 + a * U, b, '#ffd9b0', lab[2])}`, W + 8, 104); },
    /* two bars to compare, drawn to scale from the same left edge; the part of the longer one that sticks out is marked '?' on the row of the shorter one */
    bars2(a, b) { const U = 30, lo = Math.min(a, b), hi = Math.max(a, b), row = (y, n, f) => `<rect class="mq-bar" data-n="${n}" x="4" y="${y}" width="${n * U}" height="44" fill="${f}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        Array.from({ length: n - 1 }, (_, i) => `<path d="M${4 + (i + 1) * U} ${y}v44" stroke="${INK}" stroke-width="1" opacity=".28"/>`).join('') + txt(4 + n * U / 2, y + 33, n, 32);
      return svg(row(4, a, '#bcd7ff') + row(58, b, '#ffd9b0') + `<rect x="${4 + lo * U}" y="${a > b ? 58 : 4}" width="${(hi - lo) * U}" height="44" fill="#fff" stroke="#e0337c" stroke-width="3" stroke-dasharray="8 6"/>${txt(4 + (lo + hi) * U / 2, (a > b ? 58 : 4) + 33, '?', 32, '#e0337c')}`, hi * U + 8, 106); },
    /* a thing (pencil, ribbon, worm) lying on a train of n cubes that is exactly as long; the dashed lines at both ends wait for the clue.
       wide: room for that many cubes, from the left edge (so trains that are compared have the same scale) */
    cubes(thing, n, wide) { const U = 60, x1 = 4 + n * U;
      return svg(`<g class="mq-thing" data-thing="${thing}" data-len="${n}">${THING[thing](4, x1, 10, 40)}</g>` + Array.from({ length: n }, (_, i) => `<rect class="mq-cube" x="${4 + i * U}" y="64" width="${U}" height="${U}" rx="9" fill="${i % 2 ? '#ffd93d' : '#8ecbff'}" stroke="${INK}" stroke-width="3"/>`).join('') +
        `<path class="mq-hid" d="M4 2V128M${x1} 2V128" stroke="${RED}" stroke-width="3" stroke-dasharray="7 6" fill="none"/>`, Math.max(n, wide || 0) * U + 8, 130, { left: !!wide }); },
    /* a thing lying along a ruler from 0 to n (the ruler goes to max); the dashed lines at both ends wait for the clue */
    ruler(thing, n, max) { const U = 56, x = i => 34 + i * U; let s = `<rect x="6" y="64" width="${max * U + 56}" height="64" rx="8" fill="#ffe9a8" stroke="${INK}" stroke-width="3"/>`;
      for (let i = 0; i <= max; i++) s += `<path class="mq-tick" data-n="${i}" d="M${x(i)} 64v22" stroke="${INK}" stroke-width="3"/>${i < max ? `<path d="M${x(i) + U / 2} 64v11" stroke="${INK}" stroke-width="2"/>` : ''}${txt(x(i), 118, i, 26)}`;
      return svg(s + `<g class="mq-thing" data-thing="${thing}" data-len="${n}" data-x0="${x(0)}" data-x1="${x(n)}">${THING[thing](x(0), x(n), 12, 40)}</g><path class="mq-hid" d="M${x(0)} 2V86M${x(n)} 2V86" stroke="${RED}" stroke-width="3" stroke-dasharray="7 6" fill="none"/>`, x(max) + 34, 134); },
    /* tens and ones: a rod of ten for every ten, a loose cube for every one (in rows of three, so nine ones never look like a rod).
       o: wide (room for that many rods, so cards that are compared have the same scale), label (the numeral above) */
    blocks(n, o) { o = o || {}; const t = Math.floor(n / 10), u = n % 10, top = o.label ? 50 : 0, W = Math.max(4 + Math.max(o.wide || 0, t) * 18 + 10 + 3 * 17, 90); let s = '';
      for (let i = 0; i < t; i++) { const x = 4 + i * 18; s += `<g class="mq-rod"><rect x="${x}" y="${top + 4}" width="12" height="120" rx="2" fill="${BLUE}" stroke="${INK}" stroke-width="1.6"/>${Array.from({ length: 9 }, (_, j) => `<path d="M${x} ${top + 16 + j * 12}h12" stroke="#fff" stroke-width="1.4"/>`).join('')}</g>`; }
      for (let j = 0; j < u; j++) s += `<rect class="mq-one" x="${4 + t * 18 + 8 + (j % 3) * 17}" y="${top + 112 - Math.floor(j / 3) * 17}" width="12" height="12" rx="2" fill="#ff9f43" stroke="${INK}" stroke-width="1.6"/>`;
      return svg((o.label ? txt(W / 2, 40, n, 42) : '') + s, W, top + 128); },
    /* a clock face. The short hand moves on with the minutes: at half past it is halfway between two numbers. */
    clock(h, m) { m = m || 0; let s = `<circle cx="50" cy="50" r="47.5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/><circle cx="50" cy="50" r="41.5" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`;
      for (let i = 1; i <= 12; i++) { const [x, y] = at(i * 30, 33.5); s += txt(x, +(y + 4.1).toFixed(2), i, 11.5) + `<path d="M${at(i * 30, 41.5).join(' ')}L${at(i * 30, 39).join(' ')}" stroke="${INK}" stroke-width="1.3"/>`; }
      const hh = at((h % 12 + m / 60) * 30, 17), mh = at(m * 6, 28);
      return svg(`<g class="mq-clock" data-h="${h}" data-m="${m}">${s}<path class="mq-mh" d="M50 50L${mh.join(' ')}" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><path class="mq-hh" d="M50 50L${hh.join(' ')}" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/><circle cx="50" cy="50" r="3.6" fill="${INK}"/></g>`, 100, 100); },
    /* a digital clock: 3:00, 3:30 */
    digital(h, m) { return svg(`<g class="mq-digital" data-h="${h}" data-m="${m || 0}"><rect x="4" y="6" width="152" height="78" rx="16" fill="${INK}"/><rect x="14" y="16" width="132" height="58" rx="9" fill="#e6fbe8"/>${txt(80, 61, `${h}:${m < 10 ? '0' + (m || 0) : m}`, 43)}</g>`, 160, 90); },
    /* one coin, with its value on it, at its real size next to the others */
    coin(k) { return svg(coinG(k, 50, 50), 100, 100); },
    /* coins in rows. o: cols (5), rows (so cards that are compared have the same scale), totals (the running total under each coin, waiting for the clue) */
    coins(list, o) { o = o || {}; const cols = o.cols || Math.max(1, Math.min(list.length, 5)), rows = Math.max(o.rows || 0, Math.ceil(list.length / cols)), th = o.totals ? 34 : 0; let run = 0;
      return svg(list.map((k, i) => { const cx = 46 + (i % cols) * 92, cy = 46 + Math.floor(i / cols) * (92 + th); run += COIN[k][0]; return coinG(k, cx, cy) + (o.totals ? hid(txt(cx, cy + 74, run, 28, '#e0337c')) : ''); }).join(''), cols * 92, rows * (92 + th)); },
    /* a picture graph: one row for each kind, the pictures in boxes that line up one under the other. hl: the row that is asked about is lit */
    graph(rows, hl) { const C = 64, cols = Math.max(6, ...rows.map(r => r.n));
      return svg(rows.map((r, j) => { const y = 4 + j * (C + 8); return `<g class="mq-grow" data-pic="${r.pic}" data-n="${r.n}" data-hl="${hl === j ? 1 : 0}"><rect x="4" y="${y}" width="${cols * C + 8}" height="${C}" rx="10" fill="${hl === j ? '#ffe89a' : '#f4f1ff'}" stroke="${hl === j ? '#e58a00' : 'none'}" stroke-width="4"/>` +
        Array.from({ length: cols }, (_, i) => `<rect x="${10 + i * C}" y="${y + 3}" width="${C - 4}" height="${C - 6}" rx="6" fill="#fff" opacity=".75"/>`).join('') + Array.from({ length: r.n }, (_, i) => ob(r.pic, 12 + i * C, y + 4, C - 8)).join('') + '</g>'; }).join(''), cols * C + 16, rows.length * (C + 8)); },
    /* a line of things waiting at a flag: the one by the flag is first. The place numbers under them wait for the clue. hl: that one (0 is the first) is lit */
    lineup(pics, hl) { const n = pics.length;
      return svg(`<path d="M22 14v114" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M24 16h46l-13 16 13 16H24z" fill="${RED}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M8 128H${84 + n * 110}" stroke="#c9c2ea" stroke-width="4" stroke-linecap="round"/>` +
        pics.map((p, i) => (hl === i ? `<rect class="mq-pick" data-i="${i}" x="${80 + i * 110}" y="20" width="108" height="110" rx="16" fill="#ffe89a" stroke="#e58a00" stroke-width="4"/>` : '') + ob(p, 84 + i * 110, 26, 100) + hid(txt(134 + i * 110, 158, i + 1, 26, '#e0337c'))).join(''), 90 + n * 110, 164); },
    /* a shape cut into parts (see cutParts). o: v (another way to cut), shade (how many parts are colored: the first ones), col */
    cut(shape, mode, o) { o = o || {}; const P = cutParts(shape, mode, o.v), col = COLORS[o.col] || o.col || '#ffc93d', sh = o.shade || 0, a = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
      const body = P ? P.map((d, i) => `<path class="mq-part" d="${d}" fill="${sh ? (i < sh ? col : '#fff') : col}" ${a}/>`).join('')
        : `<circle cx="50" cy="50" r="38" fill="${col}" ${a}/><path d="M32 16.53V83.47M16.53 32H83.47" ${a} fill="none"/>`;
      return svg(`<g class="mq-cut" data-shape="${shape}" data-parts="${CUTN[mode]}" data-eq="${mode[0] === 'u' ? 0 : 1}" data-sh="${sh}">${body}</g>`, 100, 100); },
    /* the pieces of JOIN[id], a little apart, in two colors */
    pieces(id, cols) { return svg(`<g class="mq-join" data-join="${id}">${JOIN[id].slice(1).map(([d, dx, dy], i) => `<g class="mq-pc" style="transform:translate(${dx}px,${dy}px)"><path d="${d}" fill="${COLORS[cols[i % 2]] || cols[i % 2]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>`).join('')}</g>`, 100, 100); },
  });

  /* ---------- 4c. more drawings for the weeks of the Math Trail. What the tests read: mq-yn (data-yn), mq-slot, mq-cup, mq-gap, mq-pick,
     mq-chart (data-t, data-u), mq-priced (data-c), mq-dot mq-x (a counter that is crossed out). ---------- */
  const FLAG = n => `<path d="M22 14v114" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M24 16h46l-13 16 13 16H24z" fill="${RED}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M8 128H${84 + n * 110}" stroke="#c9c2ea" stroke-width="4" stroke-linecap="round"/>`;
  Object.assign(D, {
    /* the two answer cards of "Is this right?": a green check for yes, a red cross for no */
    yn(yes) { return svg(`<g class="mq-yn" data-yn="${yes ? 'yes' : 'no'}"><circle cx="50" cy="50" r="42" fill="${yes ? '#e3f9e5' : '#ffe3e3'}" stroke="${yes ? '#2fa856' : '#e03131'}" stroke-width="5"/>` +
      (yes ? '<path d="M28 52l15 15 30-34" fill="none" stroke="#2fa856" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="M32 32l36 36M68 32L32 68" fill="none" stroke="#e03131" stroke-width="11" stroke-linecap="round"/>') + '</g>', 100, 100); },
    /* a sum on an answer card: "7 + 5", "7 − 4 = 3" */
    eqc: s => `<span class="mq-eq mq-eqc${String(s).length > 6 ? ' mq-eql' : ''}">${s}</span>`,
    /* drawings side by side in one picture, all the same height */
    side(list, gap) { gap = gap == null ? 24 : gap; let x = 0; const H = 100;
      const inner = list.map(s => { const m = /viewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(s), w = +(m[1] * H / m[2]).toFixed(1), out = s.replace(/^<svg class="[^"]*"/, `<svg x="${x}" y="0" width="${w}" height="${H}"`); x += w + gap; return out; }).join('');
      return svg(inner, x - gap, H); },
    /* ten frames with n counters of which the last x are crossed out (two frames above ten) */
    tensx(n, x) { const C = 40, fr = k => { const keep = cl10(n - x - 10 * k), all = cl10(n - 10 * k); let s = frameG(keep, 0);
        for (let i = keep; i < all; i++) { const cx = 3 + (i % 5) * C + C / 2, cy = 3 + Math.floor(i / 5) * C + C / 2; s += `<circle class="mq-dot mq-x" cx="${cx}" cy="${cy}" r="14" fill="${RED}"/><path class="mq-cross" d="M${cx - 13} ${cy - 13}l26 26M${cx + 13} ${cy - 13}l-26 26" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`; }
        return s; };
      return n <= 10 ? svg(fr(0), 206, 86) : svg(fr(0) + `<g transform="translate(222 0)">${fr(1)}</g>`, 428, 86); },
    /* the dots that can be seen, in rows of five, and a cup that hides the rest; how many can be seen is written underneath for the clue */
    cup(a) { const cols = 5, rows = Math.max(1, Math.ceil(a / cols)), H = Math.max(rows * 44, 104) + 36, cx = cols * 44 + 84, top = H - 36 - 100; let s = '';
      for (let i = 0; i < a; i++) s += `<circle class="mq-dot" cx="${24 + (i % cols) * 44}" cy="${24 + Math.floor(i / cols) * 44}" r="17" fill="${RED}"/>`;
      return svg(s + `<g class="mq-cup"><path d="M${cx - 36} ${top}h72l16 100h-104z" fill="#8ecbff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>${txt(cx, top + 68, '?', 46, '#e0337c')}</g>` + hid(txt(112, H - 6, a, 28, '#e0337c')), cols * 44 + 150, H); },
    /* w places in rows of five, the first a of them filled with a painted thing: "I need w, I have a" */
    slots(id, w, a) { const C = 80, cols = 5; let s = '';
      for (let i = 0; i < w; i++) { const x = 4 + (i % cols) * C, y = 4 + Math.floor(i / cols) * C; s += `<rect class="mq-slot" x="${x}" y="${y}" width="${C - 8}" height="${C - 8}" rx="12" fill="#fff" stroke="${INK}" stroke-width="3" stroke-dasharray="8 6"/>` + (i < a ? ob(id, x + 4, y + 4, C - 16) : ''); }
      return svg(s, Math.min(w, cols) * C, Math.ceil(w / cols) * C); },
    /* two groups of two different things, side by side with a gap: a story to add */
    two2(idA, a, idB, b) { const cols = 5, wa = Math.min(a, cols) * 80, wb = Math.min(b, cols) * 80, h = Math.ceil(Math.max(a, b) / cols) * 80;
      const g = (id, n, ox) => `<rect x="${ox}" y="4" width="${Math.min(n, cols) * 80 + 12}" height="${h + 12}" rx="14" fill="#f4f1ff"/>` + Array.from({ length: n }, (_, i) => ob(id, ox + 10 + (i % cols) * 80, 14 + Math.floor(i / cols) * 80, 72)).join('');
      return svg(g(idA, a, 4) + g(idB, b, wa + 56), wa + wb + 72, h + 20); },
    /* a pattern of painted things with '?' for what comes next */
    picrow(seq) { return svg(seq.map((e, i) => (e === '?' ? `<rect x="${i * 100 + 12}" y="12" width="76" height="76" rx="12" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-dasharray="9 7"/>${txt(i * 100 + 50, 70, '?', 56, '#ff6fa8')}` : ob(e, i * 100 + 6, 6, 88))).join(''), seq.length * 100, 100); },
    /* a line of [shape, color] waiting at the flag, like lineup */
    shapeline(list) { const n = list.length; return svg(FLAG(n) + list.map((e, i) => `<g transform="translate(${84 + i * 110} 26)">${shapeG(e[0], e[1])}</g>` + hid(txt(134 + i * 110, 158, i + 1, 26, '#e0337c'))).join(''), 90 + n * 110, 164); },
    /* a tens and ones chart: the number of tens under the rod, the number of ones under the cube */
    chart(t, u) { const col = (x, f, v, icon) => `<rect x="${x}" y="4" width="92" height="40" fill="${f}" stroke="${INK}" stroke-width="3"/>${icon}<rect x="${x}" y="44" width="92" height="76" fill="#fff" stroke="${INK}" stroke-width="3"/>${txt(x + 46, 102, v, 56)}`;
      return svg(`<g class="mq-chart" data-t="${t}" data-u="${u}">` + col(4, '#bcd7ff', t, `<rect x="20" y="18" width="60" height="12" rx="2" fill="${BLUE}" stroke="${INK}" stroke-width="1.6"/>${Array.from({ length: 9 }, (_, j) => `<path d="M${26 + j * 6} 18v12" stroke="#fff" stroke-width="1.2"/>`).join('')}`) +
        col(96, '#ffd9b0', u, `<rect x="136" y="18" width="12" height="12" rx="2" fill="#ff9f43" stroke="${INK}" stroke-width="1.6"/>`) + '</g>', 192, 124); },
    /* things with a price tag each: [[picture, cents]...] */
    priced(list) { return svg(list.map(([id, v], i) => `<g class="mq-priced" data-c="${v}">${ob(id, i * 190 + 6, 4, 120)}<path d="M${i * 190 + 96} 96h62l16 20-16 20h-62z" fill="#fff3b0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${txt(i * 190 + 131, 126, v + '¢', 26)}</g>`).join(''), list.length * 190 - 10, 142); },
  });

  /* ---------- 4d. more drawings for the weeks of Little Steps. What the tests read: mq-pick (data-i: which drawing has the ring), mq-ob. ---------- */
  Object.assign(D, {
    /* drawings side by side, all the same height, with a ring around number i (0 is the first): "this one" */
    ringed(list, i, gap) { gap = gap == null ? 28 : gap; let x = 12, ring = ''; const H = 100;
      const inner = list.map((s, j) => { const m = /viewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(s), w = +(m[1] * H / m[2]).toFixed(1), out = s.replace(/^<svg class="[^"]*"/, `<svg x="${x}" y="12" width="${w}" height="${H}"`);
        if (j === i) ring = `<rect class="mq-pick" data-i="${j}" x="${x - 9}" y="3" width="${w + 18}" height="${H + 18}" rx="16" fill="#fff6c9" stroke="#ff6fa8" stroke-width="5" stroke-dasharray="12 8"/>`;
        x += w + gap; return out; }).join('');
      return svg(ring + inner, x - gap + 12, H + 24); },
    /* painted things scattered about, not in rows. cells: which of the 15 places of a 5 by 3 grid; jit: [dx, dy] (0 to 24) for each, so they do not line up */
    scatter(id, cells, jit) { return svg(cells.map((k, i) => ob(id, (k % 5) * 100 + 2 + jit[i][0], Math.floor(k / 5) * 100 + 2 + jit[i][1], 72)).join(''), 500, 300); },
    /* a painted thing and the box (the box of D.box). rel: above, below, nextto, inside; side: 0 left, 1 right (for nextto). Inside: the back of the box, the thing, then the front. */
    boxpic(id, rel, side) { const B = D.BOX, s = 64, at = { above: [100 - s / 2, B.y - s - 10], below: [100 - s / 2, B.y + B.s + 10], nextto: [side ? B.x + B.s + 6 : B.x - s - 6, B.y + B.s - s], inside: [100 - s / 2, B.y + B.s - 12 - s] }[rel];
      const pic = ob(id, at[0], at[1], s), back = `<rect class="mq-boxback" x="${B.x}" y="${B.y}" width="${B.s}" height="${B.s}" rx="5" fill="#8a5a33" stroke="${INK}" stroke-width="3"/>`;
      const front = `<path class="mq-boxfront" fill-rule="evenodd" d="M${B.x} ${B.y}h${B.s}v${B.s}h${-B.s}zM${B.x + 10} ${B.y + 10}v${B.s - 20}h${B.s - 20}v${-(B.s - 20)}z" fill="#e0a35c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
      return svg('<g transform="translate(16 0)">' + back + (rel === 'inside' ? pic : '') + front + (rel === 'inside' ? '' : pic) + '</g>', 232, 240); },
  });

  /* ---------- 5. the question template ----------
     ask(c, o) -> an item for the kit, in the shape js/aq.js makes. c is the kit's context (c.easy, c.recent, c.pick, c.shuffle, c.rnd).
       o.key      stable key (skill + what was asked): used for "not asked lately" (see fresh)
       o.ask      the question: a line or a list of lines;   o.cap  the same in words for the caption
       o.stage    HTML above the cards (a group of objects, a ten frame, a number line...); leave out when the cards are the things to choose between
       o.cards    2 to 4 of { id, html, ok, label, says, ... }: exactly one ok, ids unique; says = lines for "you tapped this one" (before "Let's try another one.")
       o.clue     hint 2: a line or lines (one wrong card also goes away, and whatever is drawn with class mq-hid shows);   o.clueCap its caption
       o.why      what Ollie says with the answer (hint 3, and after "Yes!"): a line or lines;   o.whyCap the same in words
       o.wrong    optional cd => { caption, parts } for a wrong tap (default: the card's says, then "Let's try another one.")
       o.rows     true: the cards are rows, one under the other, so rows of things line up one to one
       o.m        plain facts about the question (numbers shown, the right value...) for the tests
     Hints follow the kit: 1 the question again, 2 the clue, 3 Ollie shows and says the answer. */
  const q$ = s => (typeof document !== 'undefined' && document.querySelector ? document.querySelector(s) : null);
  const list = x => (x == null ? [] : [].concat(x)), words = p => p.map(x => x.t).join(' ');
  function ask(c, o) {
    const q = list(o.ask), clue = list(o.clue), why = list(o.why), cap = o.cap || words(q), whyCap = o.whyCap || words(why);
    const cards = o.cards.map(x => Object.assign({}, x, { id: String(x.id), ok: !!x.ok, label: String(x.label != null ? x.label : x.id), cls: 'aq-card mq-card' + (x.cls ? ' ' + x.cls : '') }));
    const ok = cards.find(x => x.ok), cardsHTML = it => `<div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>`;
    return { key: o.key, type: o.type || 'ask', answer: ok && ok.id, cards, m: o.m || {}, cls: `aq aq-scene mq ${o.stage ? 'mq-staged' : 'mq-nostage'}${o.rows ? ' mq-rows' : ''}${o.cls ? ' ' + o.cls : ''} n${cards.length}`,
      board: it => (o.stage ? `<div class="aq-board mq-board"><div class="aq-stage mq-stage">${o.stage}</div>${cardsHTML(it)}</div>` : cardsHTML(it)),
      caption: cap, prompt: q, target: '<span class="aq-ask">?</span>',
      onHint(h) { if (h >= 2) { const s = q$('.mq-stage'), g = q$('.game.mq'); if (s) s.classList.add('aq-look'); if (g) g.classList.add('mq-clue'); } },
      hint2: clue.concat(q), hint2Caption: o.clueCap || (clue.length ? words(clue) : 'One is gone. ' + cap), hint2Drop: true,
      hint3: why, hint3Caption: (whyCap || 'This one!') + ' Can you tap it?',
      right: () => ({ caption: ('Yes! ' + whyCap).trim(), parts: [say.YES].concat(why) }),
      wrong: cd => (o.wrong ? o.wrong(cd) : { caption: cd && cd.says && cd.says.length ? words(cd.says) : 'Look again.', parts: ((cd && cd.says) || []).concat([say.TRY]) }) };
  }

  /* ---------- 6. helpers for the question makers ---------- */
  /* pick from a list, skipping what was asked lately: the item's key must be pre + the value picked */
  const fresh = (c, xs, pre) => { const r = c.recent || []; for (let i = 0; i <= r.length; i++) { const rr = r.slice(i), ok = xs.filter(x => !rr.includes(pre + x)); if (ok.length) return c.pick(ok); } return c.pick(xs); };
  const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  /* k different numbers from lo to hi with n among them: near misses (1 or 2 away) first, further only when there is no room; in counting order */
  function near(c, n, lo, hi, k) { const out = [n]; for (let d = 2; out.length < k && d <= hi - lo + 2; d++) { c.shuffle(range(lo, hi).filter(v => Math.abs(v - n) <= d && !out.includes(v))).forEach(v => { if (out.length < k) out.push(v); }); } return out.sort((a, b) => a - b); }
  /* numeral cards for a number answer */
  const numCards = (c, n, lo, hi, k) => near(c, n, lo, hi, k).map(v => ({ id: 'n' + v, v, label: v, ok: v === n, html: D.num(v), says: [say.THAT_IS, num(v)] }));

  LG.mathArt = V;
  LG.mq = { ask, game: def => LG.aq.game(def), D, OBJ, R, num, name, fact, say, fresh, near, numCards, range };
})(window.LG = window.LG || {});

/* ========== 2nd grade (Math Trail 2, js/map/mt2.js): more drawings for LG.mq.D and lesson pictures for LG.mathArt ==========
   Added as its own part so nothing above changes. Every drawing returns an <svg class="mq-svg">, and what the tests read is written into it:
     mq-flat / mq-rod / mq-one   hundreds, tens and ones (mq-x when crossed out);  mq-chart3 (data-h, data-t, data-u);  mq-vert (data-a, data-b, data-op)
     mq-nl (data-lo, data-step, data-n) with mq-tick (data-v), mq-gap, mq-arrow, mq-hop, mq-start;  mq-grp (data-k) rings of things;  mq-arr (data-r, data-c)
     mq-fstrip (data-parts, data-eq, data-sh, data-w) with mq-part (data-f: its width);  mq-frac (data-n, data-d);  mq-bill (data-d);  mq-dial (data-v, data-max)
     mq-jug (data-v, data-max);  mq-bal (data-down);  mq-tape (data-len, data-max);  mq-solid (data-solid);  mq-key (data-s);  mq-sky (data-ap) */
(function (LG) {
  const D = LG.mq.D, { svg, txt, ob } = D, INK = '#3b2f63', RED = '#ff5a5f', BLUE = '#4d96ff';
  const xmark = (x, y, w, h) => `<path class="mq-cross" d="M${x + 1} ${y + 1}L${x + w - 1} ${y + h - 1}M${x + w - 1} ${y + 1}L${x + 1} ${y + h - 1}" stroke="#e03131" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  const inner = s => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''), vbox = s => /viewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(s).slice(1).map(Number);
  /* a drawing placed inside another one at (x, y), w wide (its height follows) */
  const put = (s, x, y, w) => { const [vw, vh] = vbox(s); return `<svg x="${x}" y="${y}" width="${w}" height="${+(w * vh / vw).toFixed(1)}" viewBox="0 0 ${vw} ${vh}">${inner(s)}</svg>`; };
  Object.assign(D, {
    /* hundreds flats, tens rods and ones cubes: h flats (rows of five), t rods, u cubes (u may be ten or more: a ten that was broken up).
       o: x = { h, t, u } how many of each are crossed out (the last ones), label (the numeral above), wide (room for that many flats, so cards compare) */
    blocks3(h, t, u, o) { o = o || {}; const x = o.x || {}, F = 100, G = 10, fr = Math.min(Math.max(h, 1), 5), top = o.label ? 46 : 0, rowsF = h > 5 ? 2 : 1;
      const fw = Math.max(o.wide || 0, fr) * (F + G), H = rowsF * (F + G);
      let s = '';
      for (let i = 0; i < h; i++) { const X = 4 + (i % 5) * (F + G), Y = top + 4 + Math.floor(i / 5) * (F + G), gone = i >= h - (x.h || 0);
        s += `<g class="mq-flat${gone ? ' mq-x' : ''}"><rect x="${X}" y="${Y}" width="${F}" height="${F}" fill="#7ab8ff" stroke="${INK}" stroke-width="1.8"/>` +
          Array.from({ length: 9 }, (_, j) => `<path d="M${X + (j + 1) * 10} ${Y}v${F}M${X} ${Y + (j + 1) * 10}h${F}" stroke="#fff" stroke-width="1"/>`).join('') + '</g>' + (gone ? xmark(X, Y, F, F) : ''); }
      const rx = 4 + (h ? fw : 0), rh = H - G;
      for (let i = 0; i < t; i++) { const X = rx + i * 16, gone = i >= t - (x.t || 0);
        s += `<g class="mq-rod${gone ? ' mq-x' : ''}"><rect x="${X}" y="${top + 4 + rh - F}" width="10" height="${F}" rx="1.5" fill="${BLUE}" stroke="${INK}" stroke-width="1.6"/>` +
          Array.from({ length: 9 }, (_, j) => `<path d="M${X} ${top + 4 + rh - F + (j + 1) * 10}h10" stroke="#fff" stroke-width="1.2"/>`).join('') + '</g>' + (gone ? xmark(X, top + 4 + rh - F, 10, F) : ''); }
      const ox = rx + t * 16 + (t ? 8 : 0), oc = u > 9 ? 4 : 3;
      for (let j = 0; j < u; j++) { const X = ox + (j % oc) * 15, Y = top + 4 + rh - 11 - Math.floor(j / oc) * 15, gone = j >= u - (x.u || 0);
        s += `<rect class="mq-one${gone ? ' mq-x' : ''}" x="${X}" y="${Y}" width="11" height="11" rx="1.5" fill="#ff9f43" stroke="${INK}" stroke-width="1.5"/>` + (gone ? xmark(X, Y, 11, 11) : ''); }
      const W = Math.max(ox + (u ? Math.min(u, oc) * 15 : 0) + 6, 120);
      return svg((o.label ? txt(W / 2, 38, o.label, 40) : '') + s, W, top + Math.max(H, F + 8) + 4); },
    /* a place-value chart: hundreds, tens, ones */
    chart3(h, t, u) { const col = (x, f, v, icon) => `<rect x="${x}" y="4" width="92" height="40" fill="${f}" stroke="${INK}" stroke-width="3"/>${icon}<rect x="${x}" y="44" width="92" height="76" fill="#fff" stroke="${INK}" stroke-width="3"/>${txt(x + 46, 102, v, 56)}`;
      return svg(`<g class="mq-chart3" data-h="${h}" data-t="${t}" data-u="${u}">` +
        col(4, '#d6e6ff', h, `<rect x="32" y="10" width="28" height="28" fill="#7ab8ff" stroke="${INK}" stroke-width="1.6"/><path d="M39 10v28M46 10v28M53 10v28M32 17h28M32 24h28M32 31h28" stroke="#fff" stroke-width="1"/>`) +
        col(96, '#bcd7ff', t, `<rect x="112" y="18" width="60" height="12" rx="2" fill="${BLUE}" stroke="${INK}" stroke-width="1.6"/>`) +
        col(188, '#ffd9b0', u, `<rect x="228" y="18" width="12" height="12" rx="2" fill="#ff9f43" stroke="${INK}" stroke-width="1.6"/>`) + '</g>', 284, 124); },
    /* a sum written in columns: a over b, the sign, a line and the answer row ('?' boxes, or the digits of o.ans). o.carry: a little 1 over the tens (or the ten crossed out to take one) */
    vert(a, b, op, o) { o = o || {}; const C = 56, cols = Math.max(String(a).length, String(b).length, o.ans != null ? String(o.ans).length : 0), W = (cols + 1) * C + 8;
      const row = (v, y, f) => String(v).padStart(cols, ' ').split('').map((d, i) => (d === ' ' ? '' : txt(C + i * C + C / 2 + 4, y, d, 48, f || INK))).join('');
      const ans = o.ans != null ? row(o.ans, 216) : Array.from({ length: String(op === '+' ? a + b : a - b).length }, (_, i) => `<rect x="${C + (cols - 1 - i) * C + 10}" y="172" width="${C - 12}" height="56" rx="8" fill="#fff" stroke="#ff6fa8" stroke-width="3" stroke-dasharray="7 5"/>`).join('');
      return svg(`<g class="mq-vert" data-a="${a}" data-b="${b}" data-op="${op === '+' ? 'plus' : 'minus'}">${row(a, 64)}${row(b, 134)}${txt(C / 2 + 4, 134, op === '+' ? '+' : '−', 48)}<path d="M8 154H${W - 4}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${ans}</g>`, W, 236); },
    /* a number line from lo, one tick every step, n steps. o: gap (a tick index shown as '?'), arrow (a value: an arrow points at it), from + hops (hops of one step each; negative goes left),
       labels: 'all' (default) or 'ends' (only the first and the last tick are numbered, for "where does the arrow point") */
    nline(lo, step, n, o) { o = o || {}; const W = 76, x = i => 40 + i * W, fs = String(lo + step * n).length > 3 ? 20 : 24; let s = `<path d="M10 80H${x(n) + 30}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
      for (let i = 0; i <= n; i++) { const v = lo + i * step, show = o.labels !== 'ends' || i === 0 || i === n;
        s += `<path class="mq-tick" data-v="${v}" d="M${x(i)} 66v28" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>` + (o.gap === i ? `<circle class="mq-gap" data-n="${v}" cx="${x(i)}" cy="118" r="22" fill="#fff" stroke="#ff6fa8" stroke-width="3" stroke-dasharray="6 5"/>${txt(x(i), 127, '?', 26, '#ff6fa8')}` : show ? txt(x(i), 124, v, fs) : ''); }
      if (o.arrow != null) { const i = (o.arrow - lo) / step; s += `<path class="mq-arrow" data-n="${o.arrow}" d="M${x(i)} 20V58M${x(i) - 11} 44L${x(i)} 60L${x(i) + 11} 44" stroke="${RED}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`; }
      if (o.hops) { const d = Math.sign(o.hops), f0 = (o.from - lo) / step; for (let j = 0; j < Math.abs(o.hops); j++) { const f = f0 + d * j, t = f + d; s += `<path class="mq-hop${o.hidHops ? ' mq-hid' : ''}" d="M${x(f)} 62Q${(x(f) + x(t)) / 2} 14 ${x(t)} 62" fill="none" stroke="${RED}" stroke-width="4.5" stroke-linecap="round"/>`; }
        s += `<circle class="mq-start" data-n="${o.from}" cx="${x(f0)}" cy="80" r="11" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>`; }
      return svg(`<g class="mq-nl" data-lo="${lo}" data-step="${step}" data-n="${n}">${s}</g>`, x(n) + 40, 140); },
    /* g rings (or plates) of painted things: sizes = one number for equal groups or a list (one size each). o: plate (plates to share onto), cols (rings in a row, 5) */
    groups(id, sizes, g, o) { o = o || {}; const L = Array.isArray(sizes) ? sizes : Array(g).fill(sizes), per = Math.max(...L, 1), ic = per <= 4 ? 2 : per <= 9 ? 3 : 4, ir = Math.max(1, Math.ceil(per / ic)), S = 46;
      const RW = ic * S + 22, RH = ir * S + 22, cols = Math.min(o.cols || 5, L.length), rows = Math.ceil(L.length / cols);
      const s = L.map((k, i) => { const X = 4 + (i % cols) * (RW + 14), Y = 4 + Math.floor(i / cols) * (RH + 14);
        return `<g class="${o.plate ? 'mq-plate' : 'mq-grp'}" data-k="${k}">` + (o.plate ? `<ellipse cx="${X + RW / 2}" cy="${Y + RH / 2}" rx="${RW / 2}" ry="${RH / 2}" fill="#fff" stroke="${INK}" stroke-width="3"/><ellipse cx="${X + RW / 2}" cy="${Y + RH / 2}" rx="${RW / 2 - 9}" ry="${RH / 2 - 9}" fill="none" stroke="#c9c2ea" stroke-width="2"/>`
          : `<rect x="${X}" y="${Y}" width="${RW}" height="${RH}" rx="${Math.min(RW, RH) / 2.2}" fill="#f4f1ff" stroke="#8a7fd1" stroke-width="3"/>`) +
          Array.from({ length: k }, (_, j) => ob(id, X + 11 + (j % ic) * S + (Math.min(k, ic) < ic ? (ic - Math.min(k, ic)) * S / 2 : 0), Y + 11 + Math.floor(j / ic) * S + (Math.ceil(k / ic) < ir ? (ir - Math.ceil(k / ic)) * S / 2 : 0), S - 4)).join('') + '</g>'; }).join('');
      return svg(s, cols * (RW + 14) - 6, rows * (RH + 14) - 6); },
    /* r rows of c: painted things (o.pic) or counters */
    arr(r, c, o) { o = o || {}; const S = 50; let s = '';
      for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) s += o.pic ? ob(o.pic, 6 + j * S, 6 + i * S, S - 6) : `<circle class="mq-dot" cx="${6 + j * S + 22}" cy="${6 + i * S + 22}" r="17" fill="${o.col || RED}"/>`;
      return svg(`<g class="mq-arr" data-r="${r}" data-c="${c}">${s}</g>`, c * S + 6, r * S + 6); },
    /* a strip cut into parts: d equal parts, or a list of widths (fractions of the whole that add up to 1); the first sh parts are colored. o: w (the whole is this wide, 400), col */
    fstrip(d, sh, o) { o = o || {}; const W = o.w || 400, parts = Array.isArray(d) ? d : Array(d).fill(1 / d), eq = parts.every(p => Math.abs(p - parts[0]) < 1e-9); let x = 4;
      const s = parts.map((p, i) => { const w = +(p * W).toFixed(2), r = `<rect class="mq-part" data-f="${+p.toFixed(4)}" x="${+x.toFixed(2)}" y="4" width="${w}" height="70" fill="${i < sh ? (o.col || '#ffb020') : '#fff'}" stroke="${INK}" stroke-width="3"/>`; x += w; return r; }).join('');
      return svg(`<g class="mq-fstrip" data-parts="${parts.length}" data-eq="${eq ? 1 : 0}" data-sh="${sh}" data-w="${W}">${s}</g>`, Math.max(W, o.room || 0) + 8, 78, { left: !!o.room }); },
    /* a fraction written with a bar: n over d */
    frac(n, d) { return svg(`<g class="mq-frac" data-n="${n}" data-d="${d}">${txt(50, 50, n, 46)}<path d="M24 62H76" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${txt(50, 112, d, 46)}</g>`, 100, 124); },
    /* bills ($1, $5, $10, $20) in a row, then the coins (D.coins, at their real sizes) */
    money(bills, coins) { const B = { 1: '#d6e4cd', 5: '#dfe4ee', 10: '#efe4cb', 20: '#d9ead3' };
      const b = bills.length ? svg(bills.map((v, i) => `<g class="mq-bill" data-d="${v}"><rect x="${4 + i * 200}" y="4" width="190" height="84" rx="6" fill="${B[v]}" stroke="#4f7a4c" stroke-width="3"/><rect x="${14 + i * 200}" y="14" width="170" height="64" rx="4" fill="none" stroke="#4f7a4c" stroke-width="1.6"/><ellipse cx="${99 + i * 200}" cy="46" rx="24" ry="26" fill="#fff" stroke="#4f7a4c" stroke-width="2"/>${txt(99 + i * 200, 58, v, 32, '#2f6f3a')}${txt(40 + i * 200, 40, '$' + v, 22, '#2f6f3a')}${txt(158 + i * 200, 72, '$' + v, 22, '#2f6f3a')}</g>`).join(''), bills.length * 200, 92) : '';
      const c = coins.length ? D.coins(coins, { cols: coins.length }) : '';
      return b && c ? D.side([b, c], 30) : b || c; },
    /* a kitchen scale: a dial from 0 to max, numbered every `every`, with the needle at v */
    dial(v, max, every, unit) { const at = (val, r) => { const a = (-120 + 240 * val / max) * Math.PI / 180; return [+(100 + r * Math.sin(a)).toFixed(2), +(104 - r * Math.cos(a)).toFixed(2)]; };
      let s = `<rect x="22" y="150" width="156" height="34" rx="8" fill="#ff8fb3" stroke="${INK}" stroke-width="3"/><circle cx="100" cy="104" r="84" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
      const minor = every / (every % 5 === 0 && every >= 5 ? 5 : 2);
      for (let k = 0; k <= max + 1e-9; k += minor) { const big = Math.abs(k / every - Math.round(k / every)) < 1e-9, [x1, y1] = at(k, 80), [x2, y2] = at(k, big ? 66 : 72);
        s += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${INK}" stroke-width="${big ? 3 : 1.6}"/>` + (big ? (() => { const [tx, ty] = at(k, 52); return txt(tx, +(ty + 6).toFixed(2), +k.toFixed(3), max >= 1000 ? 13 : 16); })() : ''); }
      const [nx, ny] = at(v, 70);
      return svg(`<g class="mq-dial" data-v="${v}" data-max="${max}">${s}${txt(100, 140, unit, 16)}<path class="mq-needle" d="M100 104L${nx} ${ny}" stroke="${RED}" stroke-width="4.5" stroke-linecap="round"/><circle cx="100" cy="104" r="7" fill="${INK}"/></g>`, 200, 188); },
    /* a jug marked in liters from 1 to max, with water up to v liters */
    jug(v, max) { const top = 20, bot = 200, U = (bot - top) / max, wy = +(bot - v * U).toFixed(2); let s = '';
      for (let k = 1; k <= max; k++) { const y = +(bot - k * U).toFixed(2); s += `<path class="mq-lmark" data-v="${k}" d="M30 ${y}h22" stroke="${INK}" stroke-width="3"/>${txt(86, y + 7, k + ' L', 20)}`; }
      return svg(`<g class="mq-jug" data-v="${v}" data-max="${max}"><path d="M30 ${top - 8}V${bot}q0 6 6 6H140q6 0 6-6V${top - 8}" fill="#f4fbff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
        (v ? `<rect class="mq-water" x="32" y="${wy}" width="112" height="${+(bot - wy).toFixed(2)}" fill="#8ecbff" opacity=".85"/>` : '') + `${s}<path d="M146 ${top + 20}q30 0 30 40t-30 40" fill="none" stroke="${INK}" stroke-width="4"/></g>`, 184, 212); },
    /* a balance with a painted thing on each pan; the heavier side ('L' or 'R') is down */
    balance(idL, idR, down) { const t = down === 'L' ? -9 : 9, yl = 92 - t, yr = 92 + t;
      return svg(`<g class="mq-bal" data-down="${down}"><path d="M150 92V196M110 196h80" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M30 ${yl}L270 ${yr}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="150" cy="92" r="8" fill="#ffd93d" stroke="${INK}" stroke-width="3"/>` +
        `<path d="M6 ${yl + 2}h48l-8 14h-32z" fill="#c9cdd3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M246 ${yr + 2}h48l-8 14h-32z" fill="#c9cdd3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
        ob(idL, 0, yl - 58, 60, 'mq-left') + ob(idR, 240, yr - 58, 60, 'mq-right') + '</g>', 300, 204); },
    /* a rope lying along a measuring tape from 0 to n meters (the tape goes to max) */
    tape(n, max) { const U = 70, x = i => 30 + i * U; let s = `<rect x="6" y="66" width="${max * U + 48}" height="58" rx="8" fill="#ffe08a" stroke="${INK}" stroke-width="3"/>`;
      for (let i = 0; i <= max; i++) s += `<path class="mq-tick" data-n="${i}" d="M${x(i)} 66v22" stroke="${INK}" stroke-width="3"/>${txt(x(i), 114, i + ' m', 20)}`;
      return svg(s + `<g class="mq-tape" data-len="${n}" data-max="${max}" data-x0="${x(0)}" data-x1="${x(n)}"><rect x="${x(0)}" y="26" width="${n * U}" height="20" rx="10" fill="#c58b5a" stroke="${INK}" stroke-width="3"/><path d="M${x(0) + 8} 36H${x(n) - 8}" stroke="#8a5a33" stroke-width="2.4" stroke-dasharray="10 8"/></g><path class="mq-hid" d="M${x(0)} 4V90M${x(n)} 4V90" stroke="${RED}" stroke-width="3" stroke-dasharray="7 6" fill="none"/>`, x(max) + 30, 130); },
    /* a solid shape: cube, prism (a box longer than it is tall), cylinder, cone, sphere */
    solid(kind, col) { const f = D.COLORS[col] || col || '#4d96ff', a = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`, sh = 'fill="#fff" opacity=".35"';
      const S = { cube: `<path d="M22 34l22-16h40l-22 16z" fill="${f}" ${a}/><path d="M22 34h40v52H22z" fill="${f}" ${a}/><path d="M62 34l22-16v52l-22 16z" fill="${f}" ${a}/><path d="M22 34l22-16h40l-22 16z" ${sh}/>`,
        prism: `<path d="M8 46l18-14h64l-18 14z" fill="${f}" ${a}/><path d="M8 46h64v38H8z" fill="${f}" ${a}/><path d="M72 46l18-14v38l-18 14z" fill="${f}" ${a}/><path d="M8 46l18-14h64l-18 14z" ${sh}/>`,
        cylinder: `<path d="M24 24v54a26 9 0 0 0 52 0V24" fill="${f}" ${a}/><ellipse cx="50" cy="24" rx="26" ry="9" fill="${f}" ${a}/><ellipse cx="50" cy="24" rx="26" ry="9" ${sh}/>`,
        cone: `<path d="M50 10L78 78a28 9 0 0 1-56 0z" fill="${f}" ${a}/><path d="M22 78a28 9 0 0 0 56 0" fill="none" ${a}/>`,
        sphere: `<circle cx="50" cy="52" r="36" fill="${f}" ${a}/><ellipse cx="38" cy="38" rx="10" ry="7" ${sh}/>` };
      return svg(`<g class="mq-solid" data-solid="${kind}">${S[kind]}</g>`, 100, 100); },
    /* a picture graph with a scale: the key says what one picture stands for; rows as for D.graph (n = how many pictures) */
    pgraph(rows, scale, hl) { const k = rows[0].pic, key = svg(`<g class="mq-key" data-s="${scale}"><rect x="4" y="4" width="300" height="64" rx="12" fill="#fff6c9" stroke="#e5b800" stroke-width="3"/>${ob(k, 16, 8, 56)}${txt(190, 50, '= ' + scale, 34)}</g>`, 308, 72);
      const g = D.graph(rows, hl), [gw, gh] = vbox(g), W = Math.max(gw, 308);
      return svg(put(key, 0, 0, 308) + put(g, 0, 80, gw), W, 80 + gh); },
    /* the sky for a.m. or p.m.: the sun up in the morning, the moon at night */
    sky(ap) { return svg(`<g class="mq-sky" data-ap="${ap}">` + (ap === 'am' ? `<rect x="4" y="4" width="152" height="92" rx="14" fill="#bfe6ff"/><circle cx="50" cy="44" r="20" fill="#ffd93d" stroke="#e5a800" stroke-width="3"/>` : `<rect x="4" y="4" width="152" height="92" rx="14" fill="#2c2a5a"/><path d="M58 24a22 22 0 1 0 14 36a18 18 0 1 1-14-36z" fill="#fff3b0"/>`) +
      txt(112, 62, ap === 'am' ? 'a.m.' : 'p.m.', 30, ap === 'am' ? INK : '#fff') + '</g>', 160, 100); },
    /* a bar model for big numbers: two parts drawn in proportion (the whole bar is 480 wide) under a bracket for the whole. lab = [whole, part a, part b]: a number or '?' */
    bar3(a, b, lab) { const W = 480, wa = +(W * a / (a + b)).toFixed(2), q = v => (v === '?' ? '#e0337c' : INK), part = (x0, n, w, f, v) => `<rect class="mq-bar" data-n="${n}" x="${x0}" y="54" width="${w}" height="50" fill="${f}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${txt(+(x0 + w / 2).toFixed(2), 90, v, 30, q(v))}`;
      return svg(`<path d="M4 48V38H${W + 4}V48" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${txt(4 + W / 2, 30, lab[0], 30, q(lab[0]))}${part(4, a, wa, '#bcd7ff', lab[1])}${part(4 + wa, b, +(W - wa).toFixed(2), '#ffd9b0', lab[2])}`, W + 8, 108); },
    /* two bars to compare, in proportion from the same left edge (the longer one is 480 wide); the part of the longer one that sticks out is dashed on the row of the shorter one.
       lab = [top label, bottom label, difference label]: a number or '?' */
    bars3(a, b, lab) { const W = 480, hi = Math.max(a, b), wa = +(W * a / hi).toFixed(2), wb = +(W * b / hi).toFixed(2), q = v => (v === '?' ? '#e0337c' : INK), lo = Math.min(wa, wb);
      const row = (y, n, w, f, v) => `<rect class="mq-bar" data-n="${n}" x="4" y="${y}" width="${w}" height="46" fill="${f}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>${txt(+(4 + w / 2).toFixed(2), y + 33, v, 28, q(v))}`;
      return svg(row(4, a, wa, '#bcd7ff', lab[0]) + row(60, b, wb, '#ffd9b0', lab[1]) + `<rect class="mq-diff" x="${+(4 + lo).toFixed(2)}" y="${a > b ? 60 : 4}" width="${+(Math.abs(wa - wb)).toFixed(2)}" height="46" fill="#fff" stroke="#e0337c" stroke-width="3" stroke-dasharray="8 6"/>${txt(+(4 + (wa + wb) / 2).toFixed(2), (a > b ? 60 : 4) + 33, lab[2], 28, q(lab[2]))}`, W + 8, 110); },
    /* a '?' box the size of a card, for a pattern that goes on */
    qbox() { return svg(`<rect x="12" y="12" width="76" height="76" rx="12" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-dasharray="9 7"/>${txt(50, 70, '?', 56, '#ff6fa8')}`, 100, 100); },
  });
  /* lesson pictures for the weeks of Math Trail 2: drawings of D shown on the lesson card */
  const lesson = s => { const [w, h] = vbox(s); return LG.art.mk(inner(s), `0 0 ${w} ${h}`); };
  Object.assign(LG.mathArt, {
    blocks3: (h, t, u) => lesson(D.blocks3(h, t, u)), chart3: (h, t, u) => lesson(D.chart3(h, t, u)), vert: (a, b, op, ans) => lesson(D.vert(a, b, op, { ans })),
    nline: (lo, step, n, o) => lesson(D.nline(lo, step, n, o)), groups: (g, k) => lesson(D.groups('m_apple', k, g)), arr: (r, c) => lesson(D.arr(r, c)),
    fstrips: list => lesson(D.side(list.map(([d, sh]) => D.fstrip(d, sh, { w: 300 })), 16)), money: (b, c) => lesson(D.money(b, c)), dial: (v, max, every, unit) => lesson(D.dial(v, max, every, unit)),
    jug: (v, max) => lesson(D.jug(v, max)), tape: (n, max) => lesson(D.tape(n, max)), solids: () => lesson(D.side(['cube', 'prism', 'cylinder', 'cone', 'sphere'].map((k, i) => D.solid(k, ['red', 'blue', 'green', 'yellow', 'purple'][i])), 10)),
    bar3: (a, b, lab) => lesson(D.bar3(a, b, lab)), bars3: (a, b, lab) => lesson(D.bars3(a, b, lab)),
  });
})(window.LG = window.LG || {});

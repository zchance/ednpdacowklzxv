/* Math Trail 2 (js/map/mt2.js, game amn): the weeks obey the week rules, and every skill's facts are worked out again HERE from what is drawn and said,
   never taken from the item's own answer: sums, regrouping, products, fractions, money, times. The right card must be right and no wrong card may be right too;
   the hands-on questions (sort, order, build3) are played to the end by their own rules.  Run: node tools/t-map-mt2.js
   Until js/map/mt2.js is listed in games/index.html this test loads it itself, after the app. */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map');
if (!LG.mapTrails || !LG.mapTrails.mt2) vm.runInNewContext(fs.readFileSync(path.join(root, 'games', 'js', 'map', 'mt2.js'), 'utf8'), { window: { LG } }, { filename: 'js/map/mt2.js' });
const t = LG.mapTrails.mt2, G = kit.games.amn, lv = 'K', NEW = G.newLines;
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const same = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const cnt = (html, cls) => (String(html).match(new RegExp('class="' + cls + '"', 'g')) || []).length;
const text = html => String(html).replace(/<[^>]+>/g, '').trim();
const svgTexts = html => [...String(html).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]);
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const numOf = c => { const s = text(c.html); assert.ok(/^\d+$/.test(s), 'a number on the card: ' + s); return +s; };
const keys = it => it.prompt.map(x => x.k), pk = (it, a, b) => keys(it).slice(a, b);
const NPk = v => kit.api.numParts(v).map(x => x.k), MPk = v => kit.api.moneyParts(v).map(x => x.k), eqk = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* the number (or amount) a run of spoken parts says: found by saying every candidate again */
const numSaid = ks => { const v = range(0, 9999).find(x => eqk(NPk(x), ks)); assert.ok(v != null, 'a number is said: ' + ks); return v; };
const centsSaid = ks => { const v = range(1, 9999).find(x => eqk(MPk(x), ks)); assert.ok(v != null, 'an amount is said: ' + ks); return v; };
/* reading the drawings */
const blocksOf = html => cnt(html, 'mq-flat') * 100 + cnt(html, 'mq-rod') * 10 + cnt(html, 'mq-one');
const crossedOf = html => cnt(html, 'mq-flat mq-x') * 100 + cnt(html, 'mq-rod mq-x') * 10 + cnt(html, 'mq-one mq-x');
const chart3Of = html => { const m = /class="mq-chart3" data-h="(\d)" data-t="(\d)" data-u="(\d)"/.exec(html); same(svgTexts(html), [m[1], m[2], m[3]], 'the chart shows its digits'); return +m[1] * 100 + +m[2] * 10 + +m[3]; };
const tilesOf = st => svgTexts(st).map(x => (x === '?' ? '?' : +x));
const eqOf = st => /class="mq-eq">([^<]*)</.exec(st)[1];
const ynOf = c => /class="mq-yn" data-yn="(\w+)"/.exec(c.html)[1];
const isRight = (it, truth, claim) => { assert.strictEqual(it.prompt[it.prompt.length - 1].k, 'new_am_mt_right_q'); assert.strictEqual(it.cards.length, 2); same(it.cards.map(ynOf).sort(), ['no', 'yes']); assert.ok(/right\?$/.test(it.caption));
  assert.strictEqual(String(it.m.truth), String(truth), 'what is true'); assert.strictEqual(String(it.m.claim), String(claim), 'what is claimed'); return [truth === claim ? 'yes' : 'no', ynOf]; };
const thatNum = (it, truth) => { assert.strictEqual(it.prompt[0].k, 'new_nn_that_is'); return isRight(it, truth, numSaid(pk(it, 1, -1))); };
const oneOdd = (it, is) => { const v = it.cards.map(is), n = x => v.filter(y => y === x).length; assert.strictEqual(it.cards.length, 4); same(v.map(n).sort(), [1, 3, 3, 3], 'three alike and one different: ' + v); assert.strictEqual(it.prompt[0].k, 'new_spy_sort_q'); return [1, c => n(is(c))]; };
/* a number line: its ticks by value and x, the gap, the arrow, the start and the hops */
const nlOf = st => { const g = /class="mq-nl" data-lo="(\d+)" data-step="(\d+)" data-n="(\d+)"/.exec(st), ticks = [...st.matchAll(/class="mq-tick" data-v="(\d+)" d="M([0-9.]+) /g)].map(m => [+m[1], +m[2]]), xs = ticks.map(x => x[1]);
  const lo = +g[1], step = +g[2]; ticks.forEach(([v, x], i) => { assert.strictEqual(v, lo + i * step, 'ticks count on by the step'); if (i) assert.ok(Math.abs(x - xs[i - 1] - (xs[1] - xs[0])) < 0.01, 'ticks evenly spaced'); });
  const at = x => { const i = xs.findIndex(v => Math.abs(v - x) < 0.01); assert.ok(i >= 0, 'on a tick'); return ticks[i][0]; };
  const labels = svgTexts(st).filter(x => x !== '?'); labels.forEach(l => assert.ok(ticks.some(([v]) => String(v) === l), 'a label is a tick value'));
  const a = /class="mq-arrow" data-n="\d+" d="M([0-9.]+) /.exec(st), s = /class="mq-start" data-n="(\d+)" cx="([0-9.]+)"/.exec(st), gp = /class="mq-gap" data-n="(\d+)" cx="([0-9.]+)"/.exec(st);
  const hops = [...st.matchAll(/class="mq-hop( mq-hid)?" d="M([0-9.]+) 62Q[0-9.]+ 14 ([0-9.]+) 62"/g)].map(m => [at(+m[2]), at(+m[3])]);
  if (s) hops.forEach(([f, t2], i) => { assert.strictEqual(Math.abs(t2 - f), step, 'a hop is one step'); assert.strictEqual(f, i ? hops[i - 1][1] : +s[1], 'hops follow on from the start'); });
  return { lo, step, ticks, arrow: a ? at(+a[1]) : null, start: s ? at(+s[2]) : null, gap: gp ? at(+gp[2]) : null, hops: hops.length, end: hops.length ? hops[hops.length - 1][1] : null, labels }; };

/* each returns [what the right card must be, card => what a card is]; exactly one card may match. Hands-on items are played in HANDS below. */
const V = {
  c100: (it, st) => { const n = cnt(st, 'mq-ob'); assert.strictEqual(new Set(imgs(st)).size, 1); same(keys(it), ['new_am_ls_hm']); assert.ok(n >= 20 && n <= 99); return [n, numOf]; },
  flats: (it, st) => { assert.strictEqual(cnt(st, 'mq-rod') + cnt(st, 'mq-one'), 0); const n = blocksOf(st); assert.ok(n % 100 === 0 && n >= 100); return [n, numOf]; },
  byhund: (it, st) => { const r = tilesOf(st), at = r.indexOf('?'), k = r.map((v, i) => (v === '?' ? null : v)); assert.strictEqual(r.filter(v => v === '?').length, 1);
    const known = k.map((v, i) => [v, i]).filter(x => x[0] != null); known.forEach(([v, i]) => assert.strictEqual(v, known[0][0] + (i - known[0][1]) * 100, 'counting by hundreds')); return [known[0][0] + (at - known[0][1]) * 100, numOf]; },
  byten3: (it, st) => { const r = tilesOf(st); assert.strictEqual(r[3], '?'); assert.ok(r[1] - r[0] === 10 && r[2] - r[1] === 10); same(keys(it), ['new_spy_pat_q']); return [r[2] + 10, numOf]; },
  flatsright: (it, st) => thatNum(it, blocksOf(st)), pvright: (it, st) => thatNum(it, blocksOf(st)),
  pv3: (it, st) => { const n = blocksOf(st); assert.ok(n >= 100 && n <= 999 && cnt(st, 'mq-one') <= 9 && cnt(st, 'mq-rod') <= 9); return [n, numOf]; },
  pvchart: (it, st) => { const n = chart3Of(st), [h, t, u] = String(n).split('').map(Number); same(keys(it), NPk(h).concat(['new_am_mt2_hundreds'], NPk(t), ['nlr_tens', 'mt_and'], NPk(u), ['nlr_ones', 'mt_makes', 'nw_what'])); return [n, numOf]; },
  pvshow: (it, st) => { const n = +text(st); same(keys(it), ['spy_which_shows'].concat(NPk(n))); return [n, c => blocksOf(c.html)]; },
  find1000: it => { assert.strictEqual(it.prompt[0].k, 'new_nn_find'); return [numSaid(pk(it, 1)), numOf]; },
  expand: (it, st) => { const m = /^([\d + ]+) = \?$/.exec(eqOf(st)), parts = m[1].split(' + ').map(Number); assert.ok(parts.every(p => [1, 2, 3, 4, 5, 6, 7, 8, 9].some(d => [d, d * 10, d * 100].includes(p))), 'each part is a digit in its place');
    assert.strictEqual(new Set(parts.map(p => String(p).length)).size, parts.length, 'one part for each place'); return [parts.reduce((a, b) => a + b, 0), numOf]; },
  digitval: (it, st) => { const ds = [...st.matchAll(/<text[^>]*fill="(#[0-9a-f]+)"[^>]*>(\d)<\/text>/g)], i = ds.findIndex(m => m[1] === '#e03131'); assert.strictEqual(ds.filter(m => m[1] === '#e03131').length, 1, 'one red digit'); assert.strictEqual(ds.length, 3);
    same(keys(it), ['new_am_mt2_worth_q']); return [+ds[i][2] * [100, 10, 1][i], numOf]; },
  expright: (it, st) => { const m = /^(\d+) = ([\d + ]+)$/.exec(eqOf(st)), n = +m[1], parts = m[2].split(' + ').map(Number); assert.strictEqual(blocksOf(st), n, 'the blocks show the number');
    same(pk(it, 0, -1), NPk(n).concat(['nw_equals'], parts.flatMap((p, i) => (i ? ['nw_plus'] : []).concat(NPk(p))))); return isRight(it, n, parts.reduce((a, b) => a + b, 0)); },
  cmp3: it => { const f = it.skill === 'cmpblk3' ? c => { const v = blocksOf(c.html); assert.strictEqual(v, +svgTexts(c.html)[0], 'the blocks show the numeral above them'); return v; } : numOf, v = it.cards.map(f), big = it.prompt[0].k === 'new_nn_cmp_greater';
    assert.ok(big || it.prompt[0].k === 'new_nn_cmp_smaller'); assert.strictEqual(v.length, 2); assert.notStrictEqual(v[0], v[1]); return [big ? Math.max(...v) : Math.min(...v), f]; },
  cmp3right: (it, st) => { const two = svgTexts(st).map(Number), at = it.prompt.findIndex(x => /^new_snk_(more|fewer)than$/.test(x.k)); assert.strictEqual(two.length, 2); same([numSaid(pk(it, 0, at)), numSaid(pk(it, at + 1, -1))], two, 'the two numbers said are the two shown');
    return isRight(it, two[0] > two[1] ? 'more' : 'fewer', it.prompt[at].k === 'new_snk_morethan' ? 'more' : 'fewer'); },
  greatest: it => { const v = it.cards.map(numOf), big = it.prompt[1].k === 'new_am_mt2_greatest'; assert.ok(big || it.prompt[1].k === 'new_spy_smallest'); assert.strictEqual(new Set(v).size, v.length); return [big ? Math.max(...v) : Math.min(...v), numOf]; },
  more10: (it, st) => { const n0 = it.skill === 'more10b' ? blocksOf(st) : +text(st), d = { new_am_mt2_ten_more: 10, new_am_mt2_ten_less: -10, new_am_mt2_hund_more: 100, new_am_mt2_hund_less: -100 }[it.prompt[1].k];
    assert.strictEqual(it.prompt[0].k, 'new_am_mt2_what_is'); assert.strictEqual(numSaid(pk(it, 2)), n0); assert.ok(d); return [n0 + d, numOf]; },
  seq3: (it, st) => { const r = tilesOf(st), at = r.indexOf('?'), kn = r.map((v, i) => [v, i]).filter(x => x[0] !== '?'), s = (kn[1][0] - kn[0][0]) / (kn[1][1] - kn[0][1]); assert.ok([2, 5, 10, 100].includes(s), 'counting on by ' + s);
    kn.forEach(([v, i]) => assert.strictEqual(v, kn[0][0] + (i - kn[0][1]) * s)); same(keys(it), [at === r.length - 1 ? 'new_spy_pat_q' : 'new_nlr_hiding']); return [kn[0][0] + (at - kn[0][1]) * s, numOf]; },
  seqright: (it, st) => { const r = tilesOf(st), s = r[1] - r[0]; assert.ok([2, 5, 10, 100].includes(s) && r[2] - r[1] === s); same(pk(it, 0, -1), r.flatMap(NPk)); return isRight(it, r[2] + s, r[3]); },
  eobj: (it, st) => { const n = cnt(st, 'mq-ob'); same(keys(it), ['nlr_evenodd']); assert.ok(n >= 2 && n <= 20); return [n % 2 ? 'odd' : 'even', c => text(c.html)]; },
  evenpick: it => { const v = it.cards.map(numOf), ev = it.prompt[1].k === 'nlr_even'; assert.ok(ev || it.prompt[1].k === 'nlr_odd'); return [true, c => (numOf(c) % 2 === 0) === ev]; },
  eoright: (it, st) => { const n = cnt(st, 'mq-dot'); same(pk(it, 0, -2), NPk(n)); return isRight(it, n % 2 ? 'odd' : 'even', it.prompt[it.prompt.length - 2].k === 'nlr_even' ? 'even' : 'odd'); },
  nlgap: (it, st) => { const l = nlOf(st); assert.ok(l.gap != null); assert.ok(!l.labels.includes(String(l.gap)), 'the number that hides is not written'); same(keys(it), ['new_nlr_hiding']); return [l.gap, numOf]; },
  nlarrow: (it, st) => { const l = nlOf(st); assert.ok(l.arrow != null); same(keys(it), ['new_am_mt2_arrow_q']); if (!it.m || l.labels.length === 2) assert.ok(!l.labels.includes(String(l.arrow)) || l.arrow === l.lo); return [l.arrow, numOf]; },
  nlhop: (it, st) => { const l = nlOf(st), m = /^(\d+) \+ (\d+) = \?$/.exec(eqOf(st)); assert.strictEqual(+m[1], l.start); assert.strictEqual(+m[2], l.hops * l.step, 'the hops are the number added'); same(keys(it), NPk(+m[1]).concat(['nw_plus'], NPk(+m[2]), ['nw_equals', 'nw_what'])); return [l.end, numOf]; },
  nlright: (it, st) => { const l = nlOf(st); return thatNum(it, l.arrow); },
  modelodd3: it => oneOdd(it, c => (/mq-chart3/.test(c.html) ? chart3Of(c.html) : /mq-flat|mq-rod|mq-one/.test(c.html) ? blocksOf(c.html) : numOf(c))),
  between3: (it, st) => { const r = tilesOf(st), at = r.indexOf('?'), x = r[at === 0 ? 1 : 0]; assert.ok(r.length === 2 || (r.length === 3 && r[2] === r[0] + 2)); return [at === 0 ? x - 1 : x + 1, numOf]; },
};
V.cmpblk3 = V.cmp3; V.more10b = V.more10;
/* the hands-on questions: what each token is, and where it must go, worked out here */
const tokVal = tk => { const s = text(tk.html); if (/^\d+$/.test(s)) return +s; if (/mq-flat|mq-rod|mq-one/.test(tk.html)) return blocksOf(tk.html); assert.fail('a token that can be read: ' + tk.html.slice(0, 80)); };
const HANDS = {
  /* order: the tokens' values, small to big (or big to small) */
  order: (it, up) => { const v = it.toks.map(tokVal), s = v.slice().sort((a, b) => (up ? a - b : b - a)); assert.strictEqual(new Set(v).size, v.length, 'never two the same'); return tk => [it.zones[s.indexOf(tokVal(tk))].id]; },
  order3: it => HANDS.order(it, true), order3d: it => { assert.strictEqual(it.prompt[0].k, 'new_am_mt2_order_down'); return HANDS.order(it, false); }, orderblk: it => HANDS.order(it, true),
  eosort: it => tk => [tokVal(tk) % 2 ? 'odd' : 'even'],
  sort500: it => tk => { const v = tokVal(tk); assert.notStrictEqual(v, 500); return [v < 500 ? 'less' : 'more']; },
};
/* a fake kit for playing a hands-on question to the end */
const fakeApi = () => { const log = []; return { log, sfx() {}, armIdle() {}, right: (e, fb, x) => log.push(['right', fb, x]), wrong: (e, fb, x) => log.push(['wrong', fb, x]) }; };
const playPlacer = (it, where) => { const api = fakeApi(); assert.strictEqual(it.check(), undefined, it.check());
  /* one token in a wrong place first: it bounces and is a wrong tap */
  const t0 = it.toks[0], bad = it.zones.find(z => !where(t0).includes(z.id)); if (bad && it.hx === 'sort') { it.tap(t0.id, api); it.tap(bad.id, api); assert.strictEqual(api.log.length, 1); assert.strictEqual(api.log[0][0], 'wrong'); assert.ok(!it.st.at[t0.id]); }
  if (it.hx === 'order') { const z = it.zones.find(z2 => !where(t0).includes(z2.id)); if (z) { it.drop(t0.id, z.id, api); assert.strictEqual(api.log.filter(x => x[0] === 'wrong').length, 1, 'a card in the wrong place is a wrong tap'); } }
  it.toks.forEach(tk => { const ok = where(tk); same(tk.fits.slice().sort(), ok.slice().sort(), 'the token ' + tk.label + ' fits where it must'); const z = ok.find(id => !it.toks.some(o => it.st.at[o.id] === id) || it.hx === 'sort'); it.tap(tk.id, api); it.tap(z, api); });
  assert.strictEqual(it.left().length, 0); assert.strictEqual(api.log[api.log.length - 1][0], 'right', 'all placed: right'); };
const playBuild3 = it => { const api = fakeApi(), n = numSaid(pk(it, 1)), [hh, tt, uu] = String(n).split('').map(Number); assert.strictEqual(it.prompt[0].k, 'new_am_mt2_build'); assert.strictEqual(it.check(), undefined);
  for (let i = 0; i < hh; i++) it.tap('sup_h', api); for (let i = 0; i < uu; i++) it.tap('sup_o', api); for (let i = 0; i < tt; i++) it.drop('sup_t', 'col_t', api);
  if (tt !== uu) { it.drop('sup_t', 'col_o', api); assert.strictEqual(it.count(), n, 'a rod dropped on the ones goes back'); }
  const d = uu < 9 ? 1 : -1; it.tap(d > 0 ? 'sup_o' : 'pc_o', api); it.tap('check', api); assert.strictEqual(api.log[0][0], 'wrong'); same(api.log[0][1].parts.map(x => x.k), ['new_nn_that_is'].concat(NPk(n + d)), 'Ollie says what was built');
  it.tap(d > 0 ? 'pc_o' : 'sup_o', api); it.tap('check', api); assert.strictEqual(api.log[1][0], 'right'); assert.strictEqual(it.count(), n); assert.ok(n >= 100 && n <= 999); };

/* ----- Regroup Ridge ----- */
const xyTexts = html => [...String(html).matchAll(/<text x="([0-9.]+)" y="([0-9.]+)"[^>]*>([^<]*)<\/text>/g)].map(m => ({ x: +m[1], y: +m[2], s: m[3] }));
/* a sum in columns: the digits in each row are read again from where they stand, and the ? boxes */
const vertOf = st => { const g = /class="mq-vert" data-a="(\d+)" data-b="(\d+)" data-op="(plus|minus)"/.exec(st), T = xyTexts(st), row = y => T.filter(t => t.y === y && t.x > 40).sort((p, q) => p.x - q.x).map(t => t.s).join('');
  const sign = T.find(t => t.x < 40).s, a = +row(64), b = +row(134), ans = row(216); assert.strictEqual(a, +g[1]); assert.strictEqual(b, +g[2]); assert.strictEqual(sign, g[3] === 'plus' ? '+' : '−', 'the sign drawn');
  return { a, b, sub: g[3] === 'minus', ans: ans === '' ? null : +ans, boxes: (st.match(/stroke-dasharray="7 5"/g) || []).length }; };
const opEq = s => { const m = /^(\?|\d+) ([+−]) (\?|\d+) = (\?|\d+)$/.exec(s); assert.ok(m, 'a sum: ' + s); return { a: m[1] === '?' ? null : +m[1], sub: m[2] === '−', b: m[3] === '?' ? null : +m[3], w: m[4] === '?' ? null : +m[4] }; };
const askOp = (it, a, sub, b) => same(keys(it), NPk(a).concat([sub ? 'nw_minus' : 'nw_plus'], NPk(b), ['nw_equals', 'nw_what']), 'the sum is said as it is written');
const money$ = html => [...String(html).matchAll(/class="mq-bill" data-d="(\d+)"/g)].reduce((s, m) => s + 100 * +m[1], 0) + [...String(html).matchAll(/class="mq-coin" data-coin="\w+" data-c="(\d+)"/g)].reduce((s, m) => s + +m[1], 0);
const usdOf = c => { const m = /^\$(\d+)(?:\.(\d\d))?$/.exec(text(c.html)); assert.ok(m, 'an amount: ' + text(c.html)); return +m[1] * 100 + (m[2] ? +m[2] : 0); };
const bar3Of = st => { const r = [...st.matchAll(/class="mq-bar" data-n="(\d+)" x="([0-9.]+)" y="54" width="([0-9.]+)"/g)].map(m => [+m[1], +m[3]]), T = svgTexts(st);
  assert.strictEqual(r.length, 2); assert.ok(Math.abs(r[0][1] / r[1][1] - r[0][0] / r[1][0]) < 0.01, 'the parts are drawn to scale'); return { a: r[0][0], b: r[1][0], lab: T.map(x => (x === '?' ? '?' : +x)) }; };
const bars3Of = st => { const r = [...st.matchAll(/class="mq-bar" data-n="(\d+)" x="4" y="\d+" width="([0-9.]+)"/g)].map(m => [+m[1], +m[2]]), T = svgTexts(st);
  assert.strictEqual(r.length, 2); assert.ok(Math.abs(r[0][1] / r[1][1] - r[0][0] / r[1][0]) < 0.01, 'the bars are drawn to scale'); assert.ok(r[0][0] > r[1][0]); return { a: r[0][0], b: r[1][0], lab: T.map(x => (x === '?' ? '?' : +x)) }; };
const pricedOf = st => [...st.matchAll(/class="mq-priced" data-c="(\d+)"/g)].map(m => +m[1]);
const evalEq = s => { const m = /^(\d+) ([+−]) (\d+)$/.exec(s); return m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3]; };
Object.assign(V, {
  addobj2: (it, st) => { const e = opEq(eqOf(st)); assert.strictEqual(cnt(st, 'mq-ob'), e.a + e.b, 'the things are the two numbers'); same(keys(it), ['snk_hm_all']); return [e.a + e.b, numOf]; },
  addblk: (it, st) => { const e = opEq(eqOf(st)); assert.strictEqual(blocksOf(st), e.a + e.b, 'the blocks are the two numbers'); askOp(it, e.a, false, e.b); return [e.a + e.b, numOf]; },
  addmental: (it, st) => { const e = opEq(eqOf(st)); askOp(it, e.a, e.sub, e.b); return [e.sub ? e.a - e.b : e.a + e.b, numOf]; },
  addvert: (it, st) => { const v = vertOf(st); assert.strictEqual(v.ans, null); askOp(it, v.a, v.sub, v.b); assert.strictEqual(v.boxes, String(v.sub ? v.a - v.b : v.a + v.b).length, 'a box for each digit'); return [v.sub ? v.a - v.b : v.a + v.b, numOf]; },
  addright: (it, st) => { const v = vertOf(st); same(pk(it, 0, -1), NPk(v.a).concat([v.sub ? 'nw_minus' : 'nw_plus'], NPk(v.b), ['nw_equals'], NPk(v.ans))); return isRight(it, v.sub ? v.a - v.b : v.a + v.b, v.ans); },
  trade: (it, st) => { assert.ok(cnt(st, 'mq-one') >= 10, 'ten ones or more'); return [blocksOf(st), numOf]; },
  subobj2: (it, st) => { const e = opEq(eqOf(st)); assert.ok(e.sub); assert.strictEqual(cnt(st, 'mq-ob') + cnt(st, 'mq-ob mq-x'), e.a); assert.strictEqual(cnt(st, 'mq-ob mq-x'), e.b, 'the crossed out ones are taken away'); return [cnt(st, 'mq-ob'), numOf]; },
  subblk: (it, st) => { const e = opEq(eqOf(st)); assert.strictEqual(blocksOf(st) + crossedOf(st), e.a, 'the blocks are the first number'); assert.strictEqual(crossedOf(st), e.b, 'the crossed out blocks are taken away'); askOp(it, e.a, true, e.b); return [blocksOf(st), numOf]; },
  missadd: (it, st) => { const e = opEq(eqOf(st)); assert.ok(!e.sub && (e.a === null) !== (e.b === null)); return [e.w - (e.a === null ? e.b : e.a), numOf]; },
  bar3w: (it, st) => { const b = bar3Of(st); same(b.lab, ['?', b.a, b.b]); return [b.a + b.b, numOf]; },
  bar3p: (it, st) => { const b = bar3Of(st); same(b.lab, [b.a + b.b, b.a, '?']); return [b.b, numOf]; },
  bar3show: (it, st) => { const e = opEq(eqOf(st)), good = e.sub ? [e.a, e.b, '?'] : ['?', e.a, e.b]; return [true, c => eqk(bar3Of(c.html).lab, good)]; },
  bar3right: (it, st) => { const b = bar3Of(st); assert.strictEqual(b.lab[1], b.a); assert.strictEqual(b.lab[2], b.b); same(pk(it, 0, -1), NPk(b.a).concat(['mt_and'], NPk(b.b), ['mt_makes'], NPk(b.lab[0]))); return isRight(it, b.a + b.b, b.lab[0]); },
  bcmore: (it, st) => { const b = bars3Of(st); same(b.lab, [b.a, b.b, '?']); return [b.a - b.b, numOf]; },
  bctop: (it, st) => { const b = bars3Of(st); same(b.lab, ['?', b.b, b.a - b.b]); return [b.a, numOf]; },
  bcright: (it, st) => { const b = bars3Of(st); assert.strictEqual(b.lab[0], b.a); assert.strictEqual(b.lab[1], b.b); return isRight(it, b.a - b.b, b.lab[2]); },
  bills: (it, st) => { assert.strictEqual(cnt(st, 'mq-coin'), 0); return [money$(st) / 100, c => usdOf(c) / 100]; },
  dolcent: (it, st) => [money$(st), usdOf],
  centsdol: (it, st) => { const m = /^(\d+)¢$/.exec(text(st)); return [+m[1], usdOf]; },
  moneyright: (it, st) => { assert.strictEqual(centsSaid(pk(it, 1, -1)), +it.m.claim); return isRight(it, money$(st), +it.m.claim); },
  moneymore: it => { const v = it.cards.map(c => money$(c.html)); assert.notStrictEqual(v[0], v[1]); return [Math.max(...v), c => money$(c.html)]; },
  pricecmp: it => { const v = it.cards.map(usdOf); assert.strictEqual(new Set(v).size, v.length); return [Math.max(...v), usdOf]; },
  buy2d: (it, st) => { const p = pricedOf(st); assert.strictEqual(p.length, 2); same(svgTexts(st), p.map(v => '$' + Math.floor(v / 100) + '.' + String(v % 100).padStart(2, '0')), 'the tags say the prices');
    same(keys(it), ['snk_first'].concat(MPk(p[0]), ['snk_second'], MPk(p[1]), ['snk_hm_total'])); return [p[0] + p[1], usdOf]; },
  change: (it, st) => { const paid = money$(st.replace(/<g class="mq-priced"[\s\S]*$/, '')), cost = pricedOf(st)[0]; same(keys(it), ['snk_ipaid'].concat(MPk(paid), ['snk_costs'], MPk(cost), ['snk_givechange'])); assert.ok(paid > cost); return [paid - cost, usdOf]; },
  addsubodd: it => oneOdd(it, c => evalEq(text(c.html))),
  missnum3: (it, st) => { const e = opEq(eqOf(st)); assert.ok(e.b === null && !e.sub); return [e.w - e.a, numOf]; },
});
V.addrblk = V.addblk; V.addr = V.addvert; V.addrright = V.addright; V.submental = V.addmental; V.subvert = V.addvert; V.subr = V.addvert; V.subrright = V.addright; V.subrblk = V.subblk; V.bcless = (it, st) => { same(keys(it).slice(-1), ['new_am_mt2_hm_fewer']); return V.bcmore(it, st); };
HANDS.ordermoney = it => { const v = it.toks.map(tk => usdOf(tk)), s = v.slice().sort((a, b) => a - b); return tk => [it.zones[s.indexOf(usdOf(tk))].id]; };
/* ----- Times Table Grove ----- */
/* equal groups: each group's own count of things must be the number it is marked with */
const groupsOf = html => String(html).split(/(?=<g class="mq-(?:grp|plate)")/).slice(1).map(seg => { const k = +/data-k="(\d+)"/.exec(seg)[1], body = seg.slice(0, seg.indexOf('</g>')); assert.strictEqual(cnt(body, 'mq-ob'), k, 'a group holds what it says'); return k; });
const arrOf = html => { const m = /class="mq-arr" data-r="(\d+)" data-c="(\d+)"/.exec(html), r = +m[1], c = +m[2]; assert.strictEqual(cnt(html, 'mq-dot') + cnt(html, 'mq-ob'), r * c, 'an array of r rows of c'); return [r, c]; };
const stripOf = html => { const g = /class="mq-fstrip" data-parts="(\d+)" data-eq="(\d)" data-sh="(\d+)"/.exec(html), parts = [...String(html).matchAll(/class="mq-part" data-f="[0-9.]+" x="[0-9.]+" y="4" width="([0-9.]+)" height="70" fill="([^"]+)"/g)].map(m => [+m[1], m[2] !== '#fff']);
  assert.strictEqual(parts.length, +g[1]); const eq = parts.every(p => Math.abs(p[0] - parts[0][0]) < 0.02); assert.strictEqual(eq ? 1 : 0, +g[2], 'equal parts as marked'); const sh = parts.filter(p => p[1]).length; assert.strictEqual(sh, +g[3]);
  const W = parts.reduce((s, p) => s + p[0], 0); return { d: parts.length, n: sh, eq, v: parts.filter(p => p[1]).reduce((s, p) => s + p[0], 0) / W }; };
const fracOf = html => { const m = /class="mq-frac" data-n="(\d+)" data-d="(\d+)"/.exec(html); same(svgTexts(html).slice(0, 2), [m[1], m[2]], 'the fraction written'); return { n: +m[1], d: +m[2], v: +m[1] / +m[2] }; };
const fval = html => (/mq-fstrip/.test(html) ? (() => { const s = stripOf(html); assert.ok(s.eq); return s; })() : fracOf(html));
const nums = (it, a, b) => numSaid(pk(it, a, b));
const opX = s => { const m = /^(\d+|\?) ([×÷]) (\d+|\?) = (\d+|\?)$/.exec(s); assert.ok(m, 'a fact: ' + s); const f = x => (x === '?' ? null : +x); return { a: f(m[1]), div: m[2] === '÷', b: f(m[3]), v: f(m[4]) }; };
const grpAll = (it, st) => { const ks = groupsOf(st), g = ks.length, k = ks[0]; assert.ok(ks.every(x => x === k)); same(keys(it), NPk(g).concat(['new_am_mt2_groups_of'], NPk(k), ['snk_hm_all'])); return [g * k, numOf]; };
const arrAll = (it, st) => { const [r, c] = arrOf(st); same(keys(it), NPk(r).concat(['spy_rowsof'], NPk(c), ['snk_hm_all'])); return [r * c, numOf]; };
const factQ = (it, st) => { const f = opX(eqOf(st)); assert.strictEqual(f.v, null); return [f.div ? f.a / f.b : f.a * f.b, numOf]; };
const factR = (it, st) => { const f = opX(eqOf(st)); return isRight(it, f.div ? f.a / f.b : f.a * f.b, f.v); };
Object.assign(V, {
  grpall: grpAll, grp2510: grpAll, grp34: grpAll,
  grpn: (it, st) => { const ks = groupsOf(st); assert.ok(ks.every(x => x === ks[0])); const w = it.prompt[0].k; assert.ok(['new_am_mt2_hm_groups', 'new_am_mt2_in_each'].includes(w)); return [w === 'new_am_mt2_hm_groups' ? ks.length : ks[0], numOf]; },
  grpshow: (it, st) => { const m = /^(\d+) groups of (\d+)$/.exec(text(st)), g = +m[1], k = +m[2]; return [true, c => { const ks = groupsOf(c.html); return ks.length === g && ks.every(x => x === k); }]; },
  grpright: (it, st) => { const ks = groupsOf(st), at = keys(it).indexOf('new_am_mt2_groups_of'); assert.ok(ks.every(x => x === ks[0])); assert.strictEqual(`${nums(it, 0, at)}x${nums(it, at + 1, -1)}`, it.m.claim); return isRight(it, `${ks.length}x${ks[0]}`, it.m.claim); },
  arrall: arrAll, arr34: arrAll,
  arrmul: (it, st) => { const [r, c] = arrOf(st); same(keys(it), ['new_am_mt2_match_q']); return [`${r} × ${c}`, cd => text(cd.html)]; },
  arrright: (it, st) => { const [r, c] = arrOf(st), at = keys(it).indexOf('spy_rowsof'); assert.strictEqual(`${nums(it, 0, at)}x${nums(it, at + 1, -1)}`, it.m.claim); return isRight(it, `${r}x${c}`, it.m.claim); },
  skipnl: (it, st) => { const f = opX(eqOf(st)), l = nlOf(st); assert.strictEqual(l.start, 0); assert.strictEqual(l.step, f.b); assert.strictEqual(l.hops, f.a, 'a jump for each group'); return [l.end, numOf]; },
  times2510: factQ, times34: factQ, divfact: factQ, mulright: factR, mul34right: factR, divright: factR,
  missfac: (it, st) => { const f = opX(eqOf(st)); assert.ok(f.b === null && !f.div); return [f.v / f.a, numOf]; },
  share: (it, st) => { const ks = groupsOf(st), n = cnt(st, 'mq-ob'); assert.ok(ks.every(x => x === 0)); same(keys(it), ['snk_share'].concat(NPk(n), ['snk_snacks_p'], NPk(ks.length), ['snk_friends_p', 'snk_friends_q'])); assert.strictEqual(n % ks.length, 0); return [n / ks.length, numOf]; },
  shareright: (it, st) => { const f = opX(eqOf(st)), ks = groupsOf(st); assert.strictEqual(ks.length, f.b, 'a plate for each friend'); assert.ok(ks.every(x => x * f.b === f.a), 'the things are shared fairly'); return isRight(it, f.a / f.b, f.v); },
  grpdiv: (it, st) => { const f = opX(eqOf(st)), ks = groupsOf(st); assert.ok(f.div && ks.every(x => x === f.b) && ks.length * f.b === f.a); return [ks.length, numOf]; },
  divline: (it, st) => { const f = opX(eqOf(st)), l = nlOf(st); assert.strictEqual(l.step, f.b); assert.strictEqual(l.end, f.a); same(keys(it), ['nlr_jump_back'].concat(NPk(f.b), ['nlr_from'], NPk(f.a), ['nlr_to_zero'])); return [l.hops, numOf]; },
  famodd: it => oneOdd(it, c => { const f = opX(text(c.html)); return f.div ? f.a / f.b === f.v : f.a * f.b === f.v; }),
  fracname: (it, st) => { const s = stripOf(st); assert.ok(s.eq); return [`${s.n}/${s.d}`, c => { const f = fracOf(c.html); return `${f.n}/${f.d}`; }]; },
  fracshow: (it, st) => { const f = fracOf(st); return [true, c => { const s = stripOf(c.html); return s.eq && s.d === f.d && s.n === f.n; }]; },
  fracwhole: (it, st) => { const f = fracOf(st); assert.strictEqual(f.n, 1); return [f.d, numOf]; },
  fracright: (it, st) => { const s = stripOf(st); assert.ok(s.eq); return isRight(it, `${s.n}_${s.d}`, it.m.claim); },
  fraccmp: it => { const v = it.cards.map(c => stripOf(c.html).v); assert.ok(Math.abs(v[0] - v[1]) > 0.01); return [Math.max(...v), c => stripOf(c.html).v]; },
  fraccmpn: it => { const v = it.cards.map(c => fracOf(c.html).v); return [Math.max(...v), c => fracOf(c.html).v]; },
  fracadd: (it, st) => { const m = /class="mq-fadd" data-a="(\d)" data-b="(\d)" data-d="(\d)"/.exec(st), fs = [...st.matchAll(/class="mq-frac" data-n="(\d)" data-d="(\d)"/g)].map(x => x[1] + '/' + x[2]); same(fs, [`${m[1]}/${m[3]}`, `${m[2]}/${m[3]}`]);
    return [`${+m[1] + +m[2]}/${m[3]}`, c => { const f = fracOf(c.html); return `${f.n}/${f.d}`; }]; },
  mulstory: (it, st) => { const m = /^(\d+) bags, (\d+) in each bag$/.exec(text(st)); same(keys(it), NPk(+m[1]).concat(['snk_bags'], NPk(+m[2]), ['snk_each_all'])); return [m[1] * m[2], numOf]; },
  divstory: (it, st) => { const m = /^(\d+) snacks, (\d+) friends$/.exec(text(st)); same(keys(it), ['snk_share'].concat(NPk(+m[1]), ['snk_snacks_p'], NPk(+m[2]), ['snk_friends_p', 'snk_friends_q'])); return [m[1] / m[2], numOf]; },
  fracodd: it => oneOdd(it, c => fval(c.html).v.toFixed(4)),
});
HANDS.fracorder = it => { const v = it.toks.map(tk => fval(tk.html).v), up = it.prompt[0].k === 'new_am_mt2_order_up', s = v.slice().sort((a, b) => (up ? a - b : b - a)); assert.strictEqual(new Set(v.map(x => x.toFixed(4))).size, v.length); return tk => [it.zones[s.indexOf(fval(tk.html).v)].id]; };
/* ----- Measure Market ----- */
const unitOf = c => { const m = /^(\d+) (m|kg|g|L)$/.exec(text(c.html)); assert.ok(m, 'an amount with a unit: ' + text(c.html)); return m[1] + ' ' + m[2]; };
/* a rope on a tape: how many meters, from the tick marks it starts and ends at */
const tapeOf = html => { const g = /class="mq-tape" data-len="(\d+)" data-max="(\d+)" data-x0="([0-9.]+)" data-x1="([0-9.]+)"/.exec(html), ticks = [...html.matchAll(/class="mq-tick" data-n="(\d+)" d="M([0-9.]+) /g)].map(m => [+m[1], +m[2]]);
  const r = /<rect x="([0-9.]+)" y="26" width="([0-9.]+)"/.exec(html.slice(html.indexOf('mq-tape'))), at = x => { const t = ticks.find(([, tx]) => Math.abs(tx - x) < 0.01); assert.ok(t, 'the rope ends on a mark'); return t[0]; };
  assert.strictEqual(at(+r[1]), 0, 'the rope starts at zero'); const n = at(+r[1] + +r[2]); assert.strictEqual(n, +g[1]); same(svgTexts(html), ticks.map(([i]) => i + ' m')); return n; };
/* a scale: the needle's angle says the weight (-120 degrees is 0, +120 degrees is the most) */
const dialOf = html => { const g = /class="mq-dial" data-v="(\d+)" data-max="(\d+)"/.exec(html), m = /class="mq-needle" d="M100 104L([-0-9.]+) ([-0-9.]+)"/.exec(html), max = +g[2];
  const ang = Math.atan2(+m[1] - 100, 104 - +m[2]) * 180 / Math.PI, v = (ang + 120) / 240 * max; assert.ok(Math.abs(v - +g[1]) < max / 1000, 'the needle points at the weight'); return +g[1]; };
const jugOf = html => { const w = /class="mq-water" x="32" y="([0-9.]+)"/.exec(html), marks = [...html.matchAll(/class="mq-lmark" data-v="(\d+)" d="M30 ([0-9.]+)h22"/g)].map(m => [+m[1], +m[2]]);
  const k = marks.find(([, y]) => Math.abs(y - +w[1]) < 0.01); assert.ok(k, 'the water is level with a mark'); assert.strictEqual(k[0], +/class="mq-jug" data-v="(\d+)"/.exec(html)[1]); return k[0]; };
/* a clock: the hands' angles say the time */
const clockOf = html => { const g = /class="mq-clock" data-h="(\d+)" data-m="(\d+)"/.exec(html), h = +g[1], m = +g[2], A = re => { const p = re.exec(html); return (Math.atan2(+p[1] - 50, 50 - +p[2]) * 180 / Math.PI + 360) % 360; };
  const mh = A(/class="mq-mh" d="M50 50L([-0-9.]+) ([-0-9.]+)"/), hh = A(/class="mq-hh" d="M50 50L([-0-9.]+) ([-0-9.]+)"/); assert.ok(Math.abs(mh - (m * 6) % 360) < 0.5, 'the long hand'); assert.ok(Math.abs(hh - ((h % 12) * 30 + m / 2) % 360) < 0.5, 'the short hand'); return `${h}:${String(m).padStart(2, '0')}`; };
const imgTags = html => [...String(html).matchAll(/<image[^>]*>/g)].map(m => ({ cls: (/class="([^"]+)"/.exec(m[0]) || [])[1] || '', id: (/img\/map\/([a-z0-9_]+)\.webp/.exec(m[0]) || [])[1] }));
const SOLID_OF = { m_ball: 'sphere', m_orange: 'sphere', m_box: 'cube', m_block: 'cube', m_can: 'cylinder', m_cone: 'cone', m_trafficcone: 'cone', m_shoebox: 'prism' };
const solidOf = html => { const s = /class="mq-solid" data-solid="(\w+)"/.exec(html); if (s) return s[1]; const id = imgs(html)[0]; assert.ok(SOLID_OF[id], 'a thing with a solid shape: ' + id); return SOLID_OF[id]; };
/* the things a child measures in centimeters, and in meters */
const LEN_OF = { m_pencil: 'cm', m_leaf: 'cm', m_carrot: 'cm', m_shell: 'cm', m_caterpillar: 'cm', m_button: 'cm', m_acorn: 'cm', m_tree: 'm', m_door: 'm', m_bed: 'm' };
const HEAVY_T = ['m_leaf', 'm_button', 'm_pencil', 'm_strawberry', 'm_apple', 'm_orange', 'm_can'];
const lookOf = seg => { if (!/mq-shape/.test(seg)) { assert.ok(/>\?</.test(seg)); return '?'; }
  const m = /data-shape="(\w+)" transform="translate\(50 50\) rotate\(([-0-9.]+)\) scale\(([0-9.]+)\)/.exec(seg), f = /fill="(#[0-9a-fA-F]+)"/.exec(seg.slice(seg.indexOf('mq-shape'))); return `${m[1]}|${f[1]}|${+m[3]}|${+m[2] % 360}`; };
const looksOf = html => String(html).split(/(?=<svg x=")/).slice(1).map(lookOf);
/* the period of a pattern: the shortest unit that every shown look agrees with; it must say what the ? is */
const patAns = row => { for (let p = 1; p <= 3; p++) { const ok = row.every((x, i) => x === '?' || row.every((y, j) => y === '?' || j % p !== i % p || y === x)); if (!ok) continue;
  const at = row.indexOf('?'), v = row.find((y, j) => y !== '?' && j % p === at % p); if (v) { assert.ok(p >= 2, 'a pattern repeats a unit of 2 or 3'); assert.ok(row.length >= 2 * p, 'the unit is shown twice'); return v; } } assert.fail('no pattern: ' + row); };
const pgOf = html => { const s = +/class="mq-key" data-s="(\d+)"/.exec(html)[1], rows = String(html).split(/(?=<g class="mq-grow")/).slice(1).map(seg => { const m = /data-pic="(\w+)" data-n="(\d+)" data-hl="(\d)"/.exec(seg), body = seg.slice(0, seg.indexOf('</g>'));
  assert.strictEqual(imgTags(body).filter(t => t.id === m[1]).length, +m[2], 'a row shows its pictures'); return { pic: m[1], n: +m[2], hl: m[3] === '1' }; }); assert.ok(imgs(html.slice(0, html.indexOf('mq-grow'))).length === 1); return { s, rows }; };
const AP = { wakeup: 'am', breakfast: 'am', park: 'pm', dinner: 'pm', bath: 'pm', bedtime: 'pm' };
const timeSaid = (ks, from) => { const s = ks.slice(from); let best = null; for (let h = 1; h <= 12; h++) for (let m = 0; m < 60; m += 5) { const want = m === 0 ? ['cd_h_' + h] : NPk(h).concat(m < 10 ? ['cd_oh'] : [], NPk(m)); if (eqk(s.slice(0, want.length), want) && (!best || want.length > best[2])) best = [h, m, want.length]; } assert.ok(best, 'a time is said'); return best; };
const valMoney = html => (/mq-bill|mq-coin/.test(html) ? money$(html) : /¢/.test(text(html)) ? +text(html).replace('¢', '') : usdOf({ html }));
Object.assign(V, {
  ropem: (it, st) => [tapeOf(st) + ' m', unitOf],
  lencmp: it => { const v = it.cards.map(c => tapeOf(c.html)), long = it.prompt[1].k === 'new_spy_longer'; assert.notStrictEqual(v[0], v[1]); return [long ? Math.max(...v) : Math.min(...v), c => tapeOf(c.html)]; },
  ropemright: (it, st) => { assert.strictEqual(numSaid(pk(it, 1, -2)), +it.m.claim); return isRight(it, tapeOf(st), +it.m.claim); },
  kgdial: (it, st) => { assert.ok(/>kg</.test(st)); return [dialOf(st) + ' kg', unitOf]; },
  gdial: (it, st) => { assert.ok(/>g</.test(st)); return [dialOf(st) + ' g', unitOf]; },
  heavier: (it, st) => { const down = /class="mq-bal" data-down="([LR])"/.exec(st)[1], T = imgTags(st), l = T.find(t => /mq-left/.test(t.cls)).id, r = T.find(t => /mq-right/.test(t.cls)).id, heavy = it.prompt[0].k === 'new_am_mt2_heavier';
    const hv = HEAVY_T.indexOf(l) > HEAVY_T.indexOf(r) ? l : r; assert.strictEqual(down === 'L' ? l : r, hv, 'the heavier thing is down'); return [heavy ? hv : (hv === l ? r : l), c => imgs(c.html)[0]]; },
  kgright: (it, st) => { assert.strictEqual(numSaid(pk(it, 1, -2)), +it.m.claim); return isRight(it, dialOf(st), +it.m.claim); },
  jugread: (it, st) => [jugOf(st) + ' L', unitOf],
  jugmore: it => { const v = it.cards.map(c => jugOf(c.html)); return [Math.max(...v), c => jugOf(c.html)]; },
  literright: (it, st) => { assert.strictEqual(numSaid(pk(it, 1, -2)), +it.m.claim); return isRight(it, jugOf(st), +it.m.claim); },
  clock5: (it, st) => [clockOf(st), c => text(c.html)],
  setclock: (it, st) => { const t = text(st), [h, m] = timeSaid(keys(it), 1); assert.strictEqual(it.prompt[0].k, 'spy_which_shows'); assert.strictEqual(`${h}:${String(m).padStart(2, '0')}`, t); return [t, c => clockOf(c.html)]; },
  min5: (it, st) => [+clockOf(st).split(':')[1], numOf],
  clock5right: (it, st) => { const [h, m] = timeSaid(keys(it), 1), u = s => s.split(':').map(Number).join('_'); assert.strictEqual(`${h}_${m}`, it.m.claim); return isRight(it, u(clockOf(st)), `${h}_${m}`); },
  ampm: (it, st) => { const a = it.prompt[0].k.replace('cd_c_', ''), [h] = timeSaid(keys(it), 1); assert.ok(AP[a]); assert.strictEqual(clockOf(st), `${h}:00`); return [AP[a], c => /data-ap="(\w+)"/.exec(c.html)[1]]; },
  hours: (it, st) => { const cl = [...st.matchAll(/class="mq-clock" data-h="(\d+)"/g)].map(m => +m[1]); assert.strictEqual(cl.length, 2); const [s1] = timeSaid(keys(it), 1), [e1] = timeSaid(keys(it), 3); same([s1, e1], cl); return [cl[1] - cl[0], numOf]; },
  hourmin: (it, st) => { const m = /^(\d+) (hours|minutes) = \? (minutes|hours)$/.exec(eqOf(st)); return [m[2] === 'hours' ? m[1] * 60 : m[1] / 60, numOf]; },
  patsize: (it, st) => { const row = looksOf(st); assert.strictEqual(row[row.length - 1], '?'); same(keys(it), ['new_spy_pat_q']); return [patAns(row), c => lookOf(c.html)]; },
  pathide: (it, st) => { const row = looksOf(st); assert.notStrictEqual(row[row.length - 1], '?'); same(keys(it), ['new_nlr_hiding']); return [patAns(row), c => lookOf(c.html)]; },
  solidname: it => { const w = it.prompt[1].k.replace('spy_', ''); assert.strictEqual(it.prompt[0].k, 'spy_find'); return [w, c => solidOf(c.html)]; },
  solidobj: (it, st) => [solidOf(st), c => solidOf(c.html)],
  pgcount: (it, st) => { const g = pgOf(st), r = g.rows.filter(x => x.hl); assert.strictEqual(r.length, 1); same(keys(it), ['new_am_mt2_key_is'].concat(NPk(g.s), ['new_am_ls_hm'])); return [r[0].n * g.s, numOf]; },
  pgmost: (it, st) => { const g = pgOf(st), most = it.prompt[0].k === 'new_nn_g_most', ns = g.rows.map(r => r.n), w = most ? Math.max(...ns) : Math.min(...ns); assert.strictEqual(ns.filter(n => n === w).length, 1); return [g.rows.find(r => r.n === w).pic, c => imgs(c.html)[0]]; },
  pgright: (it, st) => { const g = pgOf(st), r = g.rows.find(x => x.hl); return thatNum(it, r.n * g.s); },
  moneyodd: it => oneOdd(it, c => valMoney(c.html)),
  endtime: (it, st) => { const [h] = timeSaid(keys(it), 1), at = keys(it).indexOf('cd_lasts'), d = numSaid(keys(it).slice(at + 1, -2)); assert.strictEqual(clockOf(st), `${h}:00`); return [`${h + d}:00`, c => text(c.html)]; },
  measright: (it, st) => (assert.strictEqual(numSaid(pk(it, 1, -2)), +it.m.claim), isRight(it, /mq-tape/.test(st) ? tapeOf(st) : /mq-dial/.test(st) ? dialOf(st) : jugOf(st), +it.m.claim)),
});
V.patturn = V.patsize;
HANDS.unitsort = it => tk => [LEN_OF[imgs(tk.html)[0]]];
HANDS.jugorder = it => { const v = it.toks.map(tk => jugOf(tk.html)), s = v.slice().sort((a, b) => a - b); return tk => [it.zones[s.indexOf(jugOf(tk.html))].id]; };
HANDS.timeorder = it => { const mins = tk => { const [h, m] = clockOf(tk.html).split(':').map(Number); return h * 60 + m; }, v = it.toks.map(mins), s = v.slice().sort((a, b) => a - b); return tk => [it.zones[s.indexOf(mins(tk))].id]; };
HANDS.solidsort = it => tk => [{ sphere: 'curved', cylinder: 'curved', cone: 'curved', cube: 'flat', prism: 'flat' }[solidOf(tk.html)]];
/* ----- the hundred chart ----- */
/* every square is read from the drawing: its number is worked out from WHERE it is drawn (row and column, from the piece's first row and column),
   and what is written in it must be that number, '?' or nothing (a blank square) */
const hcOf = html => { const g = /<g class="hc-chart" data-r0="(\d)" data-c0="(\d)"/.exec(html); assert.ok(g, 'a hundred chart is drawn'); const r0 = +g[1], c0 = +g[2];
  const cells = [...String(html).matchAll(/<g class="hc-cell(?: hc-(\w+))?" data-n="(\d+)"([^>]*)><rect x="([0-9.]+)" y="([0-9.]+)" width="92" height="92"[^>]*>(?:<animate[^>]*\/>)?<\/rect>(?:<text[^>]*>([^<]*)<\/text>)?<\/g>/g)].map(m => {
    const x = +m[4] - 4, y = +m[5] - 4, pos = (r0 + y / 100) * 10 + (c0 + x / 100) + 1, txt = m[6] == null ? '' : m[6];
    assert.ok(x % 100 === 0 && y % 100 === 0, 'squares sit on the grid'); assert.strictEqual(+m[2], pos, 'a square is marked with the number of its place');
    assert.ok(txt === String(pos) || txt === '?' || txt === '', `the square of ${pos} says ${txt}`); const tap = /data-id="c(\d+)"/.exec(m[3]); if (tap) assert.strictEqual(+tap[1], pos, 'a square answers with its own number');
    return { n: pos, txt, st: m[1] || '', tap: !!tap, row: Math.floor((pos - 1) / 10), col: (pos - 1) % 10 }; });
  assert.strictEqual(cells.length, (String(html).match(/class="hc-cell/g) || []).length, 'every square can be read'); assert.strictEqual(new Set(cells.map(x => x.n)).size, cells.length); return cells; };
const hcState = (html, st) => hcOf(html).filter(x => x.st === st).map(x => x.n);
V.hcmiss = (it, st) => { const cs = hcOf(st), q = cs.filter(x => x.txt === '?'), at = n => cs.find(x => x.n === n);
  assert.strictEqual(q.length, 1, 'one ? square'); const n = q[0].n; assert.ok(cs.filter(x => x.txt === '').length >= 1, 'some numbers are hidden');
  const nb = [n - 10, n + 10].concat(q[0].col > 0 ? [n - 1] : [], q[0].col < 9 ? [n + 1] : []).map(at).filter(Boolean); assert.ok(nb.length >= 2 && nb.every(x => x.txt === String(x.n)), 'the ? square has its neighbours showing');
  same(keys(it), ['new_nlr_hiding']); assert.ok(it.cards.length >= 3, 'three choices or more: never a coin flip');
  it.cards.map(numOf).filter(v => v !== n).forEach(v => { assert.ok(v >= 1 && v <= 100, 'a near miss from 1 to 100: ' + v); });
  assert.ok(it.cards.map(numOf).filter(v => [1, 10].includes(Math.abs(v - n))).length >= 2, 'wrong cards are one or ten away');
  return [n, numOf]; };
/* a question answered on the whole chart: what must be tapped, worked out from what is drawn and said */
const CHART = {
  hcfind: (it, cs) => { assert.strictEqual(it.prompt[0].k, 'new_nn_find'); assert.strictEqual(it.prompt[it.prompt.length - 1].k, 'new_am_mt2_hc_tap'); return numSaid(pk(it, 1, -1)); },
  hcmore: (it, cs) => { const mk = cs.filter(x => x.st === 'mark').map(x => x.n), d = { new_am_mt2_ten_more: 10, new_am_mt2_ten_less: -10, new_am_mt2_one_more: 1, new_am_mt2_one_less: -1 }[it.prompt[1].k];
    assert.strictEqual(mk.length, 1, 'one ringed square'); assert.strictEqual(it.prompt[0].k, 'new_am_mt2_what_is'); assert.ok(d, 'ten or one, more or less'); assert.strictEqual(numSaid(pk(it, 2, -1)), mk[0], 'the number said is the ringed one'); return mk[0] + d; },
  hcby10: (it, cs) => { const lit = cs.filter(x => x.st === 'lit').map(x => x.n).sort((a, b) => a - b); assert.strictEqual(lit.length, 3); assert.ok(lit[1] - lit[0] === 10 && lit[2] - lit[1] === 10, 'the lit squares count by tens');
    same(keys(it), ['new_nlr_bytens'].concat(...lit.map(NPk), ['new_spy_pat_q', 'new_am_mt2_hc_tap']), 'the lit numbers are said'); return lit[2] + 10; },
};
/* play a chart question: a wrong square first (it is said, and stays pink), the clue (a band of ten squares that holds the answer, and the answer not singled out),
   the model (the answer ringed in gold), then the right square */
const playChart = (it, sk) => { const api = fakeApi(), board = it.board(it); assert.strictEqual(it.check(), undefined, it.check()); assert.ok(!it.cards, 'no answer cards: the chart is the answer');
  const cs = hcOf(board); assert.strictEqual(cs.length, 100, 'the whole chart, 1 to 100'); assert.ok(cs.every(x => x.tap && x.txt === String(x.n)), 'every square shows its number and can be tapped');
  assert.ok(CHART[sk], 'the test can check ' + sk); const want = CHART[sk](it, cs); assert.ok(Number.isInteger(want) && want >= 1 && want <= 100, 'the answer is on the chart: ' + want); assert.strictEqual(it.n, want, 'the item wants what is asked');
  assert.ok(!/hc-(show|found|band|bad)/.test(board), 'nothing gives the answer away before a hint');
  const bad = want < 100 ? want + 1 : want - 1; it.tap('c' + bad, api); assert.strictEqual(api.log.length, 1); assert.strictEqual(api.log[0][0], 'wrong'); same(api.log[0][1].parts.map(x => x.k), ['new_nn_that_is'].concat(NPk(bad)), 'Ollie says what was tapped');
  same(hcState(it.inner(), 'bad'), [bad]);
  it.onHint(2); const b2 = hcOf(it.inner()), inBand = b2.filter(x => (it.st.band.col != null ? x.col === it.st.band.col : x.row === it.st.band.row)); assert.strictEqual(inBand.length, 10, 'the clue is a row or a column of ten'); assert.ok(inBand.some(x => x.n === want), 'the clue holds the answer');
  assert.strictEqual(hcState(it.inner(), 'band').length + inBand.filter(x => ['mark', 'lit'].includes(x.st)).length, 10, 'the band is tinted'); assert.ok(!/hc-(show|found)/.test(it.inner()), 'hint 2 does not show the answer');
  it.onHint(3); same(hcState(it.inner(), 'show'), [want], 'hint 3 rings the answer'); if (it.m.mark || sk === 'hcby10') { const a = /class="hc-arrow" data-from="(\d+)" data-to="(\d+)"/.exec(it.inner()); assert.ok(a && +a[2] === want, 'an arrow to the answer'); }
  it.tap('c' + want, api); assert.strictEqual(api.log[1][0], 'right'); same(hcState(it.inner(), 'found'), [want]); it.tap('c' + bad, api); assert.strictEqual(api.log.length, 2, 'nothing more after the answer'); };
module.exports = { V, HANDS };
if (require.main === module) {
  /* every skill: 300 questions, easy and not */
  const lsJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'ls.json'), 'utf8')), ammJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'amm.json'), 'utf8'));
  const art = Object.assign({}, ...fs.readdirSync(path.join(__dirname, 'map-art')).filter(f => f.endsWith('.json')).map(f => JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', f), 'utf8'))));
  const only = process.argv[2] ? process.argv[2].split(',') : null, said = new Set(), seen = new Set(), POOL = {}, waiting = new Set();
  const lineOk = (x, where) => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); said.add(x.k);
    if (x.k.startsWith('new_am_mt2_')) assert.strictEqual(NEW[x.k.slice(11)], x.t, where + ': ' + x.k + ' is a new line of the trail');
    else if (x.k.startsWith('new_am_ls_')) assert.strictEqual(lsJson[x.k], x.t, where + ': ' + x.k + ' is a line Little Steps lists, with the same words');
    else if (x.k.startsWith('new_am_mt_')) assert.strictEqual(ammJson[x.k], x.t, where + ': ' + x.k + ' is a line Math Trail lists, with the same words');
    else assert.ok(LG.audioPack[x.k], where + ': ' + x.k + ' is a recorded line'); };
  const picOk = (id, where) => { seen.add(id); if (fs.existsSync(path.join(imgDir, id + '.webp'))) return; assert.ok(art[id], where + ': picture ' + id + ' is painted or listed in tools/map-art'); waiting.add(id); };
  for (const sk of G.skills[lv]) { if (only && !only.includes(sk.id)) continue;
    for (const easy of [false, true]) { const ks = new Set(); let recent = [];
      for (let i = 0; i < 300; i++) {
        const it = G.make(lv, ctx(sk.id, { easy, recent })), where = `amn ${sk.id} ${easy ? 'easy' : ''} ${it.key}`;
        assert.strictEqual(it.skill, sk.id); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it)); assert.ok(it.key.startsWith(sk.id + ':'), where + ': a key of its own');
        ks.add(it.key); recent = recent.concat([it.key]).slice(-6);
        const board = it.board(it); imgs(board).forEach(id => picOk(id, where));
        [it.prompt, it.hint2, it.hint3, it.right().parts].forEach(p => { assert.ok(p.length, where + ': something is said'); p.forEach(x => lineOk(x, where)); });
        assert.ok(it.caption && it.hint2Caption && it.hint3Caption, where + ': captions'); same(it.hint2.slice(-it.prompt.length), it.prompt, where + ': the clue ends with the question again');
        if (it.hx) { assert.ok(HANDS[sk.id] || it.hx === 'build3' || it.hx === 'chart', where + ': the test can play ' + sk.id);
          if (it.hx === 'chart') playChart(it, sk.id); else if (it.hx === 'build3') playBuild3(it); else { assert.ok(it.toks.length >= (easy ? 3 : 3) && it.toks.length <= 6); it.toks.forEach(tk => [].concat(tk.says, tk.why).forEach(x => lineOk(x, where))); it.zones.forEach(z => (z.hear || []).forEach(x => lineOk(x, where))); playPlacer(it, HANDS[sk.id](it)); }
          continue; }
        assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 answers'); if (/^hc/.test(sk.id)) assert.ok(it.cards.length >= 3, where + ': a hundred chart question has three answers or more (no two-choice question to guess)'); assert.ok(it.cards.length <= (easy ? 3 : 4) || /odd/.test(sk.id), where + ': three cards when easy');
        it.cards.filter(c => !c.ok).forEach(c => it.wrong(c).parts.forEach(x => lineOk(x, where))); assert.ok(it.cards.every(c => c.ok || it.wrong(c).caption));
        const at = board.indexOf('<div class="cards">'), stage = board.slice(0, at); assert.ok(at >= 0 && it.cards.every(c => board.includes(`data-id="${c.id}"`)), where + ': every card is on the board');
        assert.ok(V[sk.id], 'the test can check skill ' + sk.id);
        const [want, is] = V[sk.id](it, stage), got = it.cards.filter(c => is(c) === want);
        assert.strictEqual(got.length, 1, `${where}: exactly one card is right (${want}): ${it.cards.map(is).join(', ')}`); assert.ok(got[0].ok, `${where}: the card marked right is the right one (${want})`);
        if (!/odd/.test(sk.id)) assert.strictEqual(new Set(it.cards.map(c => c.html)).size, it.cards.length, where + ': no two cards look the same');
        it.cards.forEach(c => { const s = text(c.html); if (/^-?\d+$/.test(s)) assert.ok(+s >= 0, where + ': never a negative number'); });
      }
      POOL[sk.id] = Math.min(POOL[sk.id] || 999, ks.size); assert.ok(ks.size >= 5, `amn ${sk.id}: different questions (${ks.size})`);
    } }
  console.log(`skills checked: ${Object.keys(POOL).length}; pictures waiting for painting: ${waiting.size ? [...waiting].join(', ') : 'none'}`);
  module.exports.POOL = POOL; module.exports.said = said; module.exports.seen = seen;
  if (only) return;
  /* ----- the weeks: the rules tools/t-map.js keeps for every trail with weeks ----- */
  const daysOf = LG.trail.daysOf, guideDir = path.join(__dirname, 'guide-new');
  assert.strictEqual(t.steps.length, 36); assert.strictEqual(t.lands.length * t.per, t.steps.length); assert.strictEqual(t.game, 'amn'); assert.ok(t.math && t.icon === 'ic_mt2');
  const before = new Set(), used = new Set(), lessons = {};
  t.steps.forEach((s, i) => { const where = `mt2 week ${i + 1}`, days = daysOf(s), seenBefore = new Set(before), mine = [];
    assert.ok(s[0] && s[1] && s.length === 4, where + ': title, text, picture, days'); assert.ok(typeof s[2] === 'function' && /<svg|<div/.test(s[2]()), where + ': a lesson picture');
    lessons[`new_tr_mt2_${i + 1}`] = s[0] + (/[?!]$/.test(s[0]) ? ' ' : '! ') + s[1]; assert.ok(lessons[`new_tr_mt2_${i + 1}`].length <= 160, where + ': a short lesson line');
    assert.strictEqual(days.length, 5, where + ': five days');
    days.forEach((day, d) => { const n = day.reduce((x, st) => x + st[3], 0);
      assert.ok(day.length >= 2 && day.length <= 3, `${where} day ${d + 1}: two or three stops`); assert.ok(n >= 10 && n <= 14, `${where} day ${d + 1}: 10 to 14 questions (${n})`);
      day.forEach(([g, l, ss, q, kind], k) => { assert.strictEqual(g, 'amn'); assert.strictEqual(l, 'K'); assert.ok(q >= 2 && ss.length);
        assert.ok('cpa'.includes(kind) && kind.length === 1); if (k) assert.ok('cpa'.indexOf(kind) >= 'cpa'.indexOf(day[k - 1][4]), `${where} day ${d + 1}: things, then pictures, then numbers`);
        ss.forEach((sk, j) => { assert.ok(G.skills[lv].some(x => x.id === sk), where + ': skill ' + sk); used.add(sk); if (!seenBefore.has(sk) && !mine.includes(sk)) mine.push(sk); before.add(sk);
          const share = Math.ceil((q - j) / ss.length); if (POOL[sk] != null) assert.ok(POOL[sk] >= share, `${where} day ${d + 1}: ${sk} is asked ${share} times but has only ${POOL[sk]} different questions`); }); }); });
    assert.ok(mine.length >= 3, `${where}: at least three skills of its own (${mine})`);
    const d123 = new Set(days.slice(0, 3).flat().flatMap(st => st[2])); mine.slice(0, 3).forEach(k => assert.ok(d123.has(k), `${where}: its own skill ${k} is met in the first three days`));
    if (i > 0) [3, 4].forEach(d => assert.ok(days[d].some(st => st[2].some(k => seenBefore.has(k))), `${where} day ${d + 1}: brings back an earlier week`)); });
  G.skills[lv].forEach(s => assert.ok(used.has(s.id), `mt2: skill ${s.id} is used by a week`));
  /* every new line is said somewhere, is short, and is new words (not a line another trail lists) */
  Object.keys(NEW).forEach(k => { assert.ok(said.has('new_am_mt2_' + k), `new line ${k} is used`); assert.ok(NEW[k].length <= 60, `new line ${k} is short`); assert.ok(!Object.values(lsJson).includes(NEW[k]) && !Object.values(ammJson).includes(NEW[k]), `new line ${k} is not already listed`); });
  /* pictures the trail lists */
  Object.values(t.pics).flat().concat([t.icon]).forEach(id => picOk(id, 'mt2 pics'));
  /* recordings: tools/new-clips/mt2.json (made by tools/map-clips.js) and the lesson lines */
  const clipFile = path.join(__dirname, 'new-clips', 'mt2.json');
  if (fs.existsSync(clipFile)) same(JSON.parse(fs.readFileSync(clipFile, 'utf8')), Object.fromEntries(Object.keys(NEW).map(k => [`new_am_mt2_${k}`, NEW[k]])), 'mt2.json lists exactly the new lines');
  const waitLines = Object.keys(NEW).filter(k => !LG.audioPack['new_am_mt2_' + k]).length, waitLessons = Object.keys(lessons).filter(k => !LG.audioPack[k]).length;
  /* the parent guide and the offline tips */
  const guide = JSON.parse(fs.readFileSync(path.join(guideDir, 'mt2.json'), 'utf8')), tips = JSON.parse(fs.readFileSync(path.join(guideDir, 'mt2-tips.json'), 'utf8'));
  same(Object.keys(guide), range(1, 36).map(String), 'a guide for every week');
  Object.entries(guide).forEach(([n, g]) => { const where = 'guide week ' + n; same(Object.keys(g), ['idea', 'do', 'say', 'watch'], where); assert.ok(g.idea.length < 160, where + ': idea'); assert.ok(g.do.length === 3 && g.do.every(x => x.length < 200), where + ': three things to do');
    [g.idea, g.say, g.watch].concat(g.do).forEach(x => { assert.ok(typeof x === 'string' && x.length > 10); assert.ok(!/\b(he|she|him|her|his|hers)\b/i.test(x), where + ': no he or she: ' + x); assert.ok(!/colour|favourite|metre|litre|centre|practise\b|maths\b/i.test(x), where + ': US words: ' + x); }); });
  G.skills[lv].forEach(s => { const tip = tips['amn:' + s.id]; assert.ok(tip && tip.length > 20 && tip.length < 240, 'a tip for ' + s.id); assert.ok(!/colour|favourite|metre|litre|centre/i.test(tip)); });
  same(Object.keys(tips).sort(), G.skills[lv].map(s => 'amn:' + s.id).sort(), 'tips for exactly the skills');
  const kinds = {}; G.skills[lv].forEach(s => { const it = G.make(lv, ctx(s.id, {})); if (it.hx) kinds[it.hx] = (kinds[it.hx] || 0) + 1; });
  console.log(`mt2: 36 weeks, ${G.skills[lv].length} skills (hands-on: ${JSON.stringify(kinds)}), ${Object.keys(NEW).length} new lines (${waitLines} waiting for a recording), ${waitLessons} lesson lines waiting for a recording`);
  console.log('t-map-mt2: ok');
}

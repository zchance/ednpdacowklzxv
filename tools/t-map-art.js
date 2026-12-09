/* Art & Music, a trail of Ollie's Adventure Map (games/js/map/art.js).  Run: node tools/t-map-art.js
   Loads what tools/t-map.js loads (the scripts of index.html, through the harness) plus js/map/art.js when index.html does not list it yet.
   The right card is worked out HERE, from what is drawn or played (fill colors, line shapes, bead rows, the notes of each sound) and from
   the tables below, never from the card's ok flag; a wrong card must never be right as well. */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map');
const src = fs.readFileSync(path.join(root, 'games', 'js', 'map', 'art.js'), 'utf8');
if (!(LG.mapTrails && LG.mapTrails.art)) LG.kit.start.constructor(src)();   // run it inside the game's own page (the harness realm)
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const TID = 'art', GID = 'ama', lv = 'K', t = LG.mapTrails.art, G = kit.games[GID], NEW = G.newLines;
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', 'art.json'), 'utf8'));
const clipsFile = path.join(__dirname, 'new-clips', 'art.json'), clips = fs.existsSync(clipsFile) ? JSON.parse(fs.readFileSync(clipsFile, 'utf8')) : null;   // written by tools/map-clips.js once the trail is wired in
const recorded = fs.readFileSync(path.join(root, 'games', 'js', 'audiopack.js'), 'utf8') + fs.readFileSync(path.join(root, 'games', 'js', 'audiopack-games.js'), 'utf8');
const isRecorded = k => new RegExp('\\bA\\.' + k + ' = ').test(recorded);
assert.ok(t && G, 'the trail and its game are there');
G.how.forEach(x => assert.ok(isRecorded(x.k) && x.t, 'the how-to line is a recorded one'));

/* ---------- the tables this test trusts (written from the brief, not read from art.js) ---------- */
const HEX = { '#e53935': 'red', '#ffd600': 'yellow', '#1e73e8': 'blue', '#2e9e44': 'green', '#ff8a00': 'orange', '#8e24aa': 'purple' }, COLORS = Object.values(HEX);
const MIXT = { orange: ['red', 'yellow'], green: ['blue', 'yellow'], purple: ['blue', 'red'] };
const mixOf = (a, b) => Object.keys(MIXT).find(m => MIXT[m].join() === [a, b].sort().join());
const TOOLS = ['brush', 'crayons', 'scissors', 'palette', 'easel'], INSS = ['drum', 'guitar', 'piano', 'trumpet', 'xylophone', 'tambourine', 'maracas', 'harmonica', 'whistle'];
const SAID = { brush: 'paintbrush', crayons: 'crayons', scissors: 'scissors', palette: 'palette', easel: 'easel', drum: 'drum', guitar: 'guitar', piano: 'piano', trumpet: 'trumpet', xylophone: 'xylophone', tambourine: 'tambourine', maracas: 'maracas', harmonica: 'harmonica', whistle: 'whistle' };
const USE = { use_brush: 'brush', use_crayons: 'crayons', use_scissors: 'scissors', use_palette: 'palette', use_easel: 'easel' };
const USE_FAIR = { brush: ['palette', 'crayons'], crayons: ['brush'], scissors: [], palette: ['brush'], easel: [] };   // could fairly be said to do the same job: never a wrong card
const HOW = { drum: 'hit', xylophone: 'hit', maracas: 'shake', tambourine: 'shake', trumpet: 'blow', harmonica: 'blow', whistle: 'blow', guitar: 'strum', piano: 'keys' };
/* every instrument that could fairly be an answer for an action (so it is never a wrong card for it): a tambourine is shaken and hit, piano keys are struck,
   a trumpet has keys to press, a guitar's strings are pressed, a xylophone's bars are also called keys, a piano has strings inside */
const FAIR = { hit: ['drum', 'xylophone', 'tambourine', 'piano', 'maracas'], shake: ['maracas', 'tambourine'], blow: ['trumpet', 'harmonica', 'whistle'], strum: ['guitar', 'piano'], keys: ['piano', 'xylophone', 'trumpet', 'harmonica', 'guitar'] };
const LOOK = { look_guitar: 'guitar', look_piano: 'piano', look_xylophone: 'xylophone', look_maracas: 'maracas', look_tambourine: 'tambourine', look_trumpet: 'trumpet' };
const LOOK_FAIR = { guitar: ['piano'], piano: ['xylophone', 'harmonica'], xylophone: [], maracas: [], tambourine: ['drum'], trumpet: ['guitar', 'piano', 'maracas', 'harmonica', 'whistle'] };
const IS = { loud: ['drum', 'trumpet', 'whistle', 'thunder'], quiet: ['snowflake', 'feather', 'butterfly', 'snail'], fast: ['rocket', 'car', 'airplane'], slow: ['snail', 'turtle'] };
const OPP = { loud: 'quiet', quiet: 'loud', high: 'low', low: 'high', fast: 'slow', slow: 'fast', up: 'down', down: 'up', same: 'different', different: 'same', art: 'music', music: 'art' };
const LCLOSE = [['straight', 'dotted'], ['wavy', 'curly']], close = (a, b) => LCLOSE.some(p => p.includes(a) && p.includes(b));

/* ---------- reading what is drawn ---------- */
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const picOf = html => { const i = imgs(html); assert.strictEqual(i.length, 1, 'one painted picture'); return i[0].replace(/^a_/, ''); };
const fills = html => [...String(html).matchAll(/style="fill:(#[0-9a-f]{3,6})/gi)].map(m => m[1].toLowerCase());
const colorOf = html => { const c = fills(html).map(f => HEX[f]).filter(Boolean); assert.ok(c.length >= 1, 'a colored thing'); assert.ok(c.every(x => x === c[0]), 'one color only'); return c[0]; };
const blobs = html => fills(html).map(f => (f === '#fff' ? null : HEX[f])).filter(x => x !== undefined);   // the paint blobs in order; null = the blob with the question mark
const beadsOf = html => [...String(html).matchAll(/<circle cx="[\d.]+" cy="24" r="16" style="fill:(#[0-9a-f]+)/gi)].map(m => (m[1] === '#fff' ? null : HEX[m[1].toLowerCase()]));
const lineOf = html => {
  const dots = (String(html).match(/<circle [^>]*r="5"/g) || []).length, d = (String(html).match(/<path d="([^"]+)"/) || [])[1] || '';
  const col = HEX[(String(html).match(/(?:fill|stroke):(#[0-9a-f]{6})/i) || [])[1]];
  const kind = dots >= 5 ? 'dotted' : /^M10 50H90$/.test(d) ? 'straight' : /^M8 50q/.test(d) ? 'wavy' : /^M8 70L22 30 36 70/.test(d) ? 'zigzag' : (d.match(/L/g) || []).length > 100 ? 'curly' : null;
  assert.ok(kind && col, 'a line of a known kind and color'); return { kind, col };
};
const stageOf = it => (it.board(it).match(/<div class="aq-stage">([\s\S]*?)<\/div><div class="cards">/) || [])[1];
/* ---------- measuring what is played ---------- */
const SND = LG.artSounds, toneId = p => p.k.replace('tone_art_', '').replace(/_c[0-9]$/, ''), slotOf = p => (p.k.match(/_c([0-9])$/) || [])[1], isTone = p => /^tone_art_/.test(p.k), tonesIn = parts => parts.filter(isTone);
const measure = id => { const n = SND.SOUNDS[id]; assert.ok(n && n.length, 'sound ' + id); const f = n.map(x => x[2]), gaps = n.slice(1).map((x, i) => x[0] - n[i][0]);
  return { id, n: n.length, kinds: [...new Set(n.map(x => x[4]))].join(), fmin: Math.min(...f), fmax: Math.max(...f), vol: Math.max(...n.map(x => x[3])), gap: gaps.length ? Math.max(...gaps) : 0, rising: f.every((x, i) => !i || x > f[i - 1]), falling: f.every((x, i) => !i || x < f[i - 1]), sig: JSON.stringify(n) }; };
const heard = {   // what a sound IS, from its notes
  loud: m => m.vol >= 0.9, quiet: m => m.vol <= 0.1,
  high: m => m.kinds === 'bell' && m.fmin >= 1500, low: m => m.kinds === 'bell' && m.fmax <= 270,
  fast: m => m.n >= 8 && m.gap <= 0.15, slow: m => m.n <= 4 && m.gap >= 0.8,
  up: m => m.rising && m.fmax / m.fmin >= 4, down: m => m.falling && m.fmax / m.fmin >= 4,
};
const says = (w, m) => heard[w](m) && !heard[OPP[w]](m);

/* ---------- 1. the trail: twelve weeks of five days ---------- */
assert.strictEqual(t.id, TID); assert.strictEqual(t.name, 'Art & Music'); assert.strictEqual(t.sub, 'Ages 3 to 6'); assert.strictEqual(t.col, '#ff9f43', 'the color of the place on the map');
assert.ok(have(t.icon), 'icon ' + t.icon); assert.strictEqual(t.steps.length, 12); assert.strictEqual(t.lands.length * t.per, t.steps.length, 'lands times weeks'); assert.strictEqual(t.lands.length, 3);
assert.ok(/big review/i.test(t.steps[11][0]), 'the last week is the big review');
const skillIds = G.skills[lv].map(s => s.id), first = {}, used = new Set();
assert.strictEqual(new Set(skillIds).size, skillIds.length, 'skill ids are unique');
t.steps.forEach(([title, text, pic, days], w) => {
  const where = `week ${w + 1}`;
  assert.ok(title && text, where + ': title and text'); assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(title + text));
  assert.ok(typeof pic === 'string' ? have(pic) && pic in spec : typeof pic === 'function' && /^<svg[\s\S]*<\/svg>$/.test(pic()), where + ': a painted picture or a drawn one');
  if (clips) assert.strictEqual(clips[`new_tr_${TID}_${w + 1}`], title + (/[?!]$/.test(title) ? " " : "! ") + text, where + ': lesson line listed for recording');
  assert.ok(Array.isArray(days) && days.length === 5, where + ': five days');
  const own = new Set();
  days.forEach((stops, d) => {
    const wd = `${where} day ${d + 1}`;
    assert.ok(stops.length >= 2 && stops.length <= 3, wd + ': 2 or 3 stops');
    const n = stops.reduce((s, x) => s + x[3], 0); assert.ok(n >= 10 && n <= 14, wd + ': 10 to 14 questions (' + n + ')');
    stops.forEach(([g, l, ss, q, kind]) => {
      assert.strictEqual(g, GID, wd + ': only its own game'); assert.strictEqual(l, lv); assert.ok(ss.length && q >= 3, wd + ': a stop asks something');
      assert.ok(t.kinds[kind] && have(t.kinds[kind][2]), wd + ': kind ' + kind);
      ss.forEach(s => { assert.ok(skillIds.includes(s), wd + ': skill ' + s); used.add(s);
        if (!(s in first)) { assert.ok(d < 3, `${wd}: ${s} is new, so it is first met on days 1 to 3 (after the lesson)`); first[s] = w; own.add(s); }
        assert.ok(first[s] <= w, wd + ': nothing is asked before its week'); });
      /* the kit's "not the same question again" rule has enough to choose from: play the stop many times as the kit does (it remembers the last 6 questions) */
      for (let run = 0; run < 60; run++) { const recent = [], seen = new Set();
        for (let i = 0; i < q; i++) { const it = G.make(lv, ctx(ss[i % ss.length], { recent, idx: i })); assert.ok(!seen.has(it.key), `${wd}: ${it.key} is asked twice in one stop of ${q}`); seen.add(it.key); recent.push(it.key); if (recent.length > 6) recent.shift(); } }
    });
    if (w > 0 && d >= 3) assert.ok(stops.some(s => s[2].some(x => first[x] < w)), wd + ': mixes in an earlier week');
    if (d < 3 && w < 11) assert.ok(stops.every(s => s[2].every(x => first[x] === w)), wd + ': days 1 to 3 are about this week');
  });
  assert.ok(own.size >= 3, `${where}: at least three ways of asking of its own (${[...own]})`);
});
skillIds.forEach(s => assert.ok(used.has(s), 'skill ' + s + ' is used by a week'));

/* ---------- 2. the sounds: made in the page, and far apart ---------- */
const M = id => measure(id);
['high', 'low', 'loud', 'quiet', 'fast', 'slow', 'up', 'down'].forEach(w => assert.ok(!heard[w]({ vol: 0.5, kinds: 'bell', fmin: 600, fmax: 700, n: 6, gap: 0.4, rising: false, falling: false }), 'a middling sound counts as neither'));
/* 3. thousands of questions */
const said = new Set(), toneKeys = new Set(), poolSeen = {};
const V = {
  cfind: (it, ok, wr) => { const col = it.prompt[1].t; assert.strictEqual(it.key, 'cfind:' + col); assert.strictEqual(colorOf(ok.html), col); wr.forEach(c => assert.notStrictEqual(colorOf(c.html), col)); assert.strictEqual(new Set(it.cards.map(c => colorOf(c.html))).size, it.cards.length); },
  cmatch: (it, ok, wr) => { const col = colorOf(stageOf(it)); assert.strictEqual(colorOf(ok.html), col); wr.forEach(c => assert.notStrictEqual(colorOf(c.html), col)); },
  codd: (it, ok, wr) => { const base = colorOf(wr[0].html); wr.forEach(c => assert.strictEqual(colorOf(c.html), base)); assert.notStrictEqual(colorOf(ok.html), base); assert.ok(wr.length >= 2, 'two alike, so the odd one can be told'); },
  mix: (it, ok, wr) => { const b = blobs(stageOf(it)); assert.strictEqual(b.length, 3); assert.strictEqual(b[2], null); const m = mixOf(b[0], b[1]); assert.ok(m); assert.strictEqual(colorOf(ok.html), m); wr.forEach(c => assert.notStrictEqual(colorOf(c.html), m)); assert.ok(it.right(ok).parts[1].t.endsWith(`make ${m}.`)); },
  unmix: (it, ok, wr) => { const m = it.prompt[1].t, pair = c => blobs(c.html).slice().sort().join(); assert.ok(MIXT[m]); assert.strictEqual(pair(ok), MIXT[m].join()); wr.forEach(c => { assert.notStrictEqual(pair(c), MIXT[m].join()); assert.ok(mixOf(...blobs(c.html)), 'a real pair'); }); },
  mixmiss: (it, ok, wr) => { const b = blobs(stageOf(it)), hole = b.indexOf(null); assert.ok(hole === 0 || hole === 1); assert.ok(MIXT[b[2]]); const shown = b[1 - hole], gone = MIXT[b[2]].find(x => x !== shown); assert.ok(MIXT[b[2]].includes(shown));
    assert.strictEqual(colorOf(ok.html), gone); wr.forEach(c => { const x = colorOf(c.html); assert.notStrictEqual(x, gone); assert.notStrictEqual(mixOf(x, shown), b[2]); }); },
  pnext: (it, ok, wr) => { const row = beadsOf(stageOf(it)); assert.strictEqual(row.indexOf(null), row.length - 1); const seen = row.slice(0, -1);
    const p = [1, 2, 3].find(q => seen.every((x, i) => i < q || x === seen[i - q])); assert.ok(p > 1 && seen.length >= 2 * p, 'the part that repeats is shown twice in full'); const next = seen[seen.length - p];
    assert.strictEqual(colorOf(ok.html), next); wr.forEach(c => assert.notStrictEqual(colorOf(c.html), next)); },
  pmiss: (it, ok, wr) => { const row = beadsOf(stageOf(it)), hole = row.indexOf(null); assert.ok(hole >= 2 && hole <= row.length - 3, 'the gap is in the middle'); assert.strictEqual(row.filter(x => x === null).length, 1);
    assert.ok(row.every((x, i) => i < 2 || x === null || row[i - 2] === null || x === row[i - 2]), 'two colors in turn'); assert.notStrictEqual(row[0], row[1]); const gone = row[hole - 2];
    assert.strictEqual(colorOf(ok.html), gone); wr.forEach(c => assert.notStrictEqual(colorOf(c.html), gone)); },
  psame: (it, ok, wr) => { const row = beadsOf(stageOf(it)).join(); assert.strictEqual(beadsOf(ok.html).join(), row); wr.forEach(c => assert.notStrictEqual(beadsOf(c.html).join(), row)); },
  lfind: (it, ok, wr) => { const kind = it.prompt[1].t.replace(' line', ''); assert.strictEqual(lineOf(ok.html).kind, kind); wr.forEach(c => { const k = lineOf(c.html).kind; assert.notStrictEqual(k, kind); assert.ok(!close(k, kind), `${k} is too close to ${kind}`); });
    assert.strictEqual(new Set(it.cards.map(c => lineOf(c.html).col)).size, 1, 'one color, so only the kind of line differs'); },
  lmatch: (it, ok, wr) => { const s = lineOf(stageOf(it)); assert.strictEqual(lineOf(ok.html).kind, s.kind); wr.forEach(c => { const k = lineOf(c.html).kind; assert.notStrictEqual(k, s.kind); assert.ok(!close(k, s.kind)); });
    const cols = new Set(it.cards.map(c => lineOf(c.html).col)); assert.strictEqual(cols.size, 1); assert.ok(!cols.has(s.col), 'no card can be picked for its color'); },
  lodd: (it, ok, wr) => { const base = lineOf(wr[0].html).kind, odd = lineOf(ok.html).kind; assert.ok(wr.length >= 2); wr.forEach(c => assert.strictEqual(lineOf(c.html).kind, base)); assert.notStrictEqual(odd, base); assert.ok(!close(odd, base)); assert.strictEqual(new Set(it.cards.map(c => lineOf(c.html).col)).size, 1); },
  tname: (it, ok, wr) => { const p = picOf(ok.html); assert.ok(TOOLS.includes(p)); assert.strictEqual(it.prompt[1].t, SAID[p]); wr.forEach(c => { assert.ok(TOOLS.includes(picOf(c.html))); assert.notStrictEqual(picOf(c.html), p); }); },
  tuse: (it, ok, wr) => { const want = USE[it.prompt[0].k.replace('new_am_art_', '')]; assert.ok(want); assert.strictEqual(picOf(ok.html), want); wr.forEach(c => { const p = picOf(c.html); assert.notStrictEqual(p, want); assert.ok(!USE_FAIR[want].includes(p), `${p} could fairly be an answer for ${want}`); }); },
  tart: (it, ok, wr) => { assert.ok(['brush', 'crayons', 'palette', 'easel'].includes(picOf(ok.html))); wr.forEach(c => assert.ok(INSS.includes(picOf(c.html)))); },
  iname: (it, ok, wr) => { const p = picOf(ok.html); assert.ok(INSS.includes(p)); assert.strictEqual(it.prompt[1].t, SAID[p]); wr.forEach(c => { const x = picOf(c.html); assert.ok(INSS.includes(x) && x !== p); assert.ok(!(['drum', 'tambourine'].includes(x) && ['drum', 'tambourine'].includes(p)), 'a drum and a tambourine look alike'); }); },
  imusic: (it, ok, wr) => { const p = picOf(ok.html); assert.ok(INSS.includes(p) && p !== 'whistle'); wr.forEach(c => assert.ok(TOOLS.includes(picOf(c.html)))); },
  ilook: (it, ok, wr) => { const want = LOOK[it.prompt[0].k.replace('new_am_art_', '')]; assert.ok(want); assert.strictEqual(picOf(ok.html), want); wr.forEach(c => { const p = picOf(c.html); assert.ok(INSS.includes(p) && p !== want && !LOOK_FAIR[want].includes(p), `${p} for ${want}`); }); },
  hplay: (it, ok, wr) => { const a = it.prompt[0].k.replace('new_am_art_play_', ''); assert.ok(FAIR[a]); assert.strictEqual(HOW[picOf(ok.html)], a); wr.forEach(c => { const p = picOf(c.html); assert.ok(INSS.includes(p) && !FAIR[a].includes(p), `${p} could fairly be played by "${a}"`); }); assert.ok(it.right(ok).parts[1].k.endsWith('do_' + a)); },
  haction: (it, ok, wr) => { const p = picOf(stageOf(it)); assert.strictEqual(ok.id, HOW[p]); wr.forEach(c => { assert.ok(FAIR[c.id], 'an action'); assert.ok(!FAIR[c.id].includes(p), `"${c.id}" could fairly be said of the ${p}`); }); it.cards.forEach(c => assert.ok(c.hear && c.hear[0].k.endsWith('do_' + c.id), 'the card says its own action')); },
  hsame: (it, ok, wr) => { const p = picOf(stageOf(it)), a = HOW[p], m = picOf(ok.html); assert.notStrictEqual(m, p); assert.strictEqual(HOW[m], a); assert.ok(['hit', 'shake', 'blow'].includes(a));
    wr.forEach(c => { const x = picOf(c.html); assert.notStrictEqual(HOW[x], a); assert.ok(!FAIR[a].includes(x), `${x} could fairly be played like the ${p}`); Object.keys(FAIR).forEach(k => assert.ok(!(FAIR[k].includes(p) && FAIR[k].includes(x) && k !== 'keys' && k !== 'strum'), `${x} and ${p} are both "${k}"`)); }); },
  lqthing: (it, ok, wr) => thingQ(it, ok, wr), fsthing: (it, ok, wr) => thingQ(it, ok, wr),
  lqhear: (it, ok, wr) => hearQ(it, ok, wr, ['loud', 'quiet']), hlhear: (it, ok, wr) => hearQ(it, ok, wr, ['high', 'low']), fshear: (it, ok, wr) => hearQ(it, ok, wr, ['fast', 'slow']), updown: (it, ok, wr) => hearQ(it, ok, wr, ['up', 'down']),
  lqcmp: (it, ok, wr) => cmpQ(it, ok, wr), hlcmp: (it, ok, wr) => cmpQ(it, ok, wr), fscmp: (it, ok, wr) => cmpQ(it, ok, wr),
  sdhear: (it, ok, wr) => { const s = tonesIn(it.prompt).map(toneId); assert.strictEqual(s.length, 2); const same = M(s[0]).sig === M(s[1]).sig; assert.strictEqual(same, s[0] === s[1]); assert.strictEqual(ok.id, same ? 'same' : 'different'); assert.strictEqual(wr.length, 1); assert.strictEqual(wr[0].id, same ? 'different' : 'same'); },
  sdcopy: (it, ok, wr) => { const s = tonesIn(it.prompt).filter(p => !slotOf(p)).map(toneId); assert.strictEqual(s.length, 1); inTurn(it); assert.strictEqual(M(toneId(ok.hear[0])).sig, M(s[0]).sig); wr.forEach(c => assert.notStrictEqual(M(toneId(c.hear[0])).sig, M(s[0]).sig)); },
  count: (it, ok, wr) => { const s = tonesIn(it.prompt).map(toneId); assert.strictEqual(s.length, 1); const m = M(s[0]), num = c => { const n = +c.id.slice(1); assert.strictEqual((c.html.match(/<circle /g) || []).length, n, 'as many dots as the number'); assert.ok(c.html.includes('>' + n + '</text>')); return n; };
    assert.ok(m.n >= 1 && m.n <= 5 && (m.n === 1 || m.gap >= 0.5), 'slow, countable beats'); assert.strictEqual(num(ok), m.n); wr.forEach(c => assert.notStrictEqual(num(c), m.n)); assert.strictEqual(it.right(ok).parts[1].k, 'num_' + m.n); },
  rsort: (it, ok, wr) => { const p = picOf(stageOf(it)), w = TOOLS.includes(p) ? 'art' : INSS.includes(p) ? 'music' : null; assert.ok(w); assert.strictEqual(ok.id, w); assert.strictEqual(wr.length, 1); assert.strictEqual(wr[0].id, OPP[w]); },
  rtwin: (it, ok, wr) => { const s = lineOf(stageOf(it)), o = lineOf(ok.html); assert.deepStrictEqual(o, s); wr.forEach(c => { const x = lineOf(c.html); assert.ok(x.kind !== s.kind || x.col !== s.col); assert.ok(x.kind === s.kind || !close(x.kind, s.kind)); }); },
  rodd: (it, ok, wr) => { assert.strictEqual(wr.length, 2); inTurn(it); const a = M(toneId(wr[0].hear[0])).sig; assert.strictEqual(M(toneId(wr[1].hear[0])).sig, a); assert.notStrictEqual(M(toneId(ok.hear[0])).sig, a); },
};
V.pnext2 = V.pnext;
/* a question about sounds on cards plays every card's own sound inside the question, in the order the cards are shown, and that card lights up meanwhile (key ..._c<card>) */
function inTurn(it) { const s = tonesIn(it.prompt).filter(slotOf); assert.strictEqual(s.length, it.cards.length, 'every card is played in the question');
  it.cards.forEach((c, i) => { assert.strictEqual(c.id, 's' + i, 'cards are shown in the order they are played'); assert.strictEqual(slotOf(s[i]), String(i)); assert.strictEqual(toneId(s[i]), toneId(c.hear[0]), 'the card lights up for its own sound'); assert.ok(!slotOf(c.hear[0])); assert.strictEqual(LG.audioPack[s[i].k], LG.audioPack[c.hear[0].k]); });
  assert.ok(tonesIn(it.hint2).filter(slotOf).length === it.cards.length, 'and again with the clue'); }
function thingQ(it, ok, wr) { const w = it.prompt[0].k.replace('new_am_art_ask_', ''), name = c => (imgs(c.html).length ? picOf(c.html) : c.id); assert.ok(IS[w]); assert.strictEqual(name(ok), ok.id);
  assert.ok(IS[w].includes(ok.id), `${ok.id} is ${w}`); wr.forEach(c => { assert.strictEqual(name(c), c.id); assert.ok(IS[OPP[w]].includes(c.id) && !IS[w].includes(c.id), `${c.id} is clearly not ${w}`); }); assert.ok(it.cards.every(c => !imgs(c.html).length === !['drum', 'trumpet', 'whistle'].includes(c.id))); }
function hearQ(it, ok, wr, pair) { const s = tonesIn(it.prompt); assert.strictEqual(s.length, 1, 'one sound in the question'); const m = M(toneId(s[0])), w = pair.find(x => says(x, m)); assert.ok(w, 'the sound is clearly one of ' + pair);
  assert.strictEqual(ok.id, w); assert.strictEqual(wr.length, 1); assert.strictEqual(wr[0].id, OPP[w]); assert.ok(isTone(it.hint2[it.hint2.length - 2]), 'the sound is played again with the clue'); }
function cmpQ(it, ok, wr) { const w = it.prompt[it.prompt.length - 1].k.replace('new_am_art_ask_', ''); inTurn(it); assert.ok(heard[w]); assert.strictEqual(wr.length, 1); assert.ok(it.cards.every(c => c.hear && c.hear.length === 1 && isTone(c.hear[0])), 'each card plays its sound');
  assert.ok(says(w, M(toneId(ok.hear[0]))), 'the right card is ' + w); assert.ok(says(OPP[w], M(toneId(wr[0].hear[0]))), 'the other card is ' + OPP[w]); assert.strictEqual(new Set(it.cards.map(c => c.html)).size, 2, 'the two cards look different'); }

for (const sk of G.skills[lv]) { assert.ok(V[sk.id], 'a check for skill ' + sk.id); poolSeen[sk.id] = new Set();
  for (const easy of [false, true]) for (let i = 0; i < 500; i++) {
    const it = G.make(lv, ctx(sk.id, { easy })), where = `${GID} ${sk.id} ${it.key}${easy ? ' (easy)' : ''}`;
    try {
      assert.strictEqual(it.skill, sk.id); assert.strictEqual(G.check(it), undefined, String(G.check(it))); assert.ok(it.key.startsWith(sk.id + ':'), 'the key names the skill'); poolSeen[sk.id].add(it.key);
      assert.ok(it.cards.length >= 2 && it.cards.length <= 4, '2 to 4 answers'); assert.ok(/^aq( aq-scene)? n[234]$/.test(it.cls));
      const oks = it.cards.filter(c => c.ok), ok = oks[0], wr = it.cards.filter(c => !c.ok), board = it.board ? it.board(it) : '';
      assert.strictEqual(oks.length, 1, 'exactly one right card'); assert.strictEqual(it.answer, ok.id); assert.strictEqual(!!it.board, it.cls.includes('aq-scene'));
      if (!['codd', 'lodd'].includes(sk.id)) assert.strictEqual(new Set(it.cards.map(c => c.html + JSON.stringify(c.hear))).size, it.cards.length, 'no two cards alike');
      imgs(board + it.cards.map(c => c.html).join('')).forEach(id => { assert.ok(have(id), 'picture ' + id); assert.ok(id in spec, id + ' is in the picture list'); });
      const all = [it.prompt, it.hint2, it.hint3, it.right(ok).parts].concat(wr.map(c => it.wrong(c).parts), it.cards.map(c => c.hear || []));
      all.forEach(p => p.forEach(x => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, 'every spoken part has a key and words'); said.add(x.k);
        if (x.k.startsWith('new_am_art_')) { assert.strictEqual(NEW[x.k.slice(11)], x.t, x.k + ' is one of the new lines'); if (clips) assert.strictEqual(clips[x.k], x.t, x.k + ' is listed for recording'); }
        else if (isTone(x)) toneKeys.add(x.k);
        else assert.ok(isRecorded(x.k) && LG.audioPack[x.k], x.k + ' is a recorded line'); }));
      assert.strictEqual(it.right(ok).parts[0].k, 'fb_yes'); wr.forEach(c => { const p = it.wrong(c).parts; assert.strictEqual(p[p.length - 1].k, 'fb_try', 'a wrong tap is never scolded'); });
      assert.ok(it.caption && it.hint2Caption && it.hint3Caption, 'captions'); assert.ok(!(new RegExp('♪|undefined|sing' + 'apore', 'i')).test(it.caption + it.hint2Caption + it.hint3Caption + it.right(ok).caption + wr.map(c => it.wrong(c).caption).join('')), 'clean captions');
      assert.ok(it.prompt.some(x => !isTone(x)), 'the question is spoken');
      V[sk.id](it, ok, wr);
    } catch (e) { e.message = where + ': ' + e.message; throw e; }
  }
}
/* every skill has at least five different questions (a five-question stop never repeats), except where the stops ask it less often (checked stop by stop above) */
Object.entries(poolSeen).forEach(([s, set]) => assert.ok(set.size >= (s === 'tart' ? 4 : 5), `${s}: ${set.size} different questions`));

/* the sounds that were played: real audio, and the pairs are far apart */
assert.ok(toneKeys.size >= 40, 'many sounds (' + toneKeys.size + ')');
const pcm = k => { const u = LG.audioPack[k]; assert.ok(/^data:audio\/wav;base64,[A-Za-z0-9+/]+=*$/.test(u), k + ' is a sound made in the page'); const b = Buffer.from(u.slice(22), 'base64');
  assert.strictEqual(b.toString('latin1', 0, 4), 'RIFF'); assert.strictEqual(b.toString('latin1', 8, 16), 'WAVEfmt '); assert.strictEqual(b.readUInt32LE(24), SND.SR); assert.strictEqual(b.readUInt32LE(40), b.length - 44); assert.strictEqual(b.readUInt32LE(4), b.length - 8);
  let peak = 0; for (let i = 44; i < b.length; i += 2) peak = Math.max(peak, Math.abs(b.readInt16LE(i))); return { peak, sec: (b.length - 44) / 2 / SND.SR }; };
toneKeys.forEach(k => { const p = pcm(k); assert.ok(p.peak > 500 && p.peak < 32767, k + ' can be heard and is not clipped (' + p.peak + ')'); assert.ok(p.sec > 0.3 && p.sec < 4.5, k + ' is short'); });
assert.ok(!Object.keys(LG.audioPack).some(k => /^tone_art_/.test(k)), 'made sounds are not listed with the recorded clips (they are not fetched for offline play)');
const ids = Object.keys(SND.SOUNDS), of = w => ids.filter(i => new RegExp('^' + w + '\\d$').test(i)).map(M);
['high', 'low', 'loud', 'quiet', 'fast', 'slow', 'up', 'down'].forEach(w => { assert.ok(of(w).length >= 3, w + ': three sounds or more'); of(w).forEach(m => assert.ok(says(w, m), m.id + ' is ' + w)); });
assert.ok(Math.log2(Math.min(...of('high').map(m => m.fmin)) / Math.max(...of('low').map(m => m.fmax))) >= 1.5, 'high and low are at least an octave and a half apart');
assert.ok(Math.min(...of('loud').map(m => m.vol)) / Math.max(...of('quiet').map(m => m.vol)) >= 10, 'loud is at least ten times as strong as quiet');
of('loud').forEach(m => { const q = M('quiet' + m.id.slice(4)); assert.ok(pcm('tone_art_' + m.id).peak / pcm('tone_art_' + q.id).peak >= 8, 'loud and quiet in the finished sound'); assert.strictEqual(JSON.stringify(SND.SOUNDS[m.id].map(x => [x[0], x[1], x[2], x[4]])), JSON.stringify(SND.SOUNDS[q.id].map(x => [x[0], x[1], x[2], x[4]])), 'loud and quiet differ in loudness only'); });
assert.ok(Math.min(...of('slow').map(m => m.gap)) / Math.max(...of('fast').map(m => m.gap)) >= 4, 'slow beats are at least four times as far apart as fast ones');
const motifs = ids.filter(i => /^m_/.test(i)).map(M); assert.strictEqual(motifs.length, 5);
motifs.forEach((a, i) => motifs.slice(i + 1).forEach(b => { const flat = m => m.fmax === m.fmin;
  assert.ok(a.kinds !== b.kinds || (flat(a) && flat(b) && Math.max(a.fmin, b.fmin) / Math.min(a.fmin, b.fmin) >= 4) || (flat(a) !== flat(b) && Math.max(a.fmax / a.fmin, b.fmax / b.fmin) >= 4), `${a.id} and ${b.id} cannot be mistaken for one another`); }));

/* 4. the lines: every new line is used, nothing is recorded twice, and the list for recording (once tools/map-clips.js has written it) matches */
Object.keys(NEW).forEach(k => { assert.ok(said.has(`new_am_${TID}_${k}`), `line ${k} is used`); assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(NEW[k])); });
const newTexts = Object.values(NEW).map(x => x.toLowerCase()); assert.strictEqual(new Set(newTexts).size, newTexts.length, 'no new line twice');
['red', 'blue', 'green', 'yellow', 'drum', 'guitar', 'paintbrush', 'fast', 'low', 'up', 'down', 'snail', 'turtle', 'rocket', 'car', 'airplane', 'butterfly', 'snowflake', 'feather'].forEach(w => assert.ok(!newTexts.includes(w) && !newTexts.includes(w + '.'), `"${w}" is already recorded, so it is not a new line`));
if (clips) { Object.keys(NEW).forEach(k => assert.strictEqual(clips[`new_am_${TID}_${k}`], NEW[k], `art.json lists new_am_${TID}_${k}`)); assert.strictEqual(Object.keys(clips).length, Object.keys(NEW).length + t.steps.length, 'art.json has nothing extra'); }
Object.keys(spec).filter(k => !k.startsWith('_')).forEach(k => assert.ok(have(k), `${k} was built into games/img/map`));
assert.ok(!/'(snk|mt|nlr|spy|cd|nn|aml|amm|amf)'|kit\.(games|start)|LG\.games/.test(src), 'art.js never calls into another game');
assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(src));
console.log(`t-map-art: ok (${G.skills[lv].length} skills, ${t.steps.length} weeks, ${Object.keys(NEW).length} new question lines, ${toneKeys.size} made sounds)`);

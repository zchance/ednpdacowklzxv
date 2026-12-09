/* Art & Music, a trail of Ollie's Adventure Map (games/js/map/art.js).  Run: node tools/t-map-art.js
   Loads what tools/t-map.js loads (the scripts of index.html, through the harness) plus js/map/art.js when index.html does not list it yet.
   The right card is worked out HERE, from what is drawn or played (fill colors, line shapes, bead rows, the notes of each sound) and from
   the tables below, never from the card's ok flag; a wrong card must never be right as well. */
const same = (a, b, m) => require('assert').strictEqual(JSON.stringify(a), JSON.stringify(b), m);   // lists made inside the page belong to another realm: compare what they hold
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
/* every picture that is listed for painting, in any trail: a listed one that has no file yet is waiting for the painter; one that is not listed is an error */
const listed = {}; fs.readdirSync(path.join(__dirname, 'map-art')).filter(f => f.endsWith('.json')).forEach(f => Object.assign(listed, JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', f), 'utf8'))));
const waiting = new Set(), picSeen = new Set();
const picOk = (id, where) => { assert.ok(id in listed && !id.startsWith('_'), (where || '') + ' picture ' + id + ' is listed in tools/map-art'); if (!have(id)) waiting.add(id); picSeen.add(id); };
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
const SND = LG.artSounds, toneId = p => p.k.replace('tone_art_', '').replace(/_c[0-9]$/, '').replace(/_tp\d+$/, ''), slotOf = p => (p.k.match(/_c([0-9])$/) || [])[1], isTone = p => /^tone_art_/.test(p.k), tonesIn = parts => parts.filter(isTone);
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
assert.ok(have(t.icon), 'icon ' + t.icon); assert.strictEqual(t.steps.length, 24); assert.strictEqual(t.lands.length * t.per, t.steps.length, 'lands times weeks'); assert.strictEqual(t.lands.length, 6); assert.strictEqual(t.per, 4, 'the first twelve weeks stay where they were');
/* the first twelve weeks were recorded: their titles and words do not change */
same(t.steps.slice(0, 12).map(s => s[0]), ['Colors', 'Mixing colors', 'Color patterns', 'Lines', 'Art tools', 'Instruments', 'How we play', 'Loud and quiet', 'High and low', 'Fast and slow', 'Same or different?', 'Big review']);
assert.ok(/big review/i.test(t.steps[11][0]), 'the last week is the big review');
const skillIds = G.skills[lv].map(s => s.id), first = {}, used = new Set();
assert.strictEqual(new Set(skillIds).size, skillIds.length, 'skill ids are unique');
t.steps.forEach(([title, text, pic, days], w) => {
  const where = `week ${w + 1}`;
  assert.ok(title && text, where + ': title and text'); assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(title + text));
  assert.ok(typeof pic === 'string' ? have(pic) && pic in spec : typeof pic === 'function' && /^<svg[\s\S]*<\/svg>$/.test(pic()), where + ': a painted picture or a drawn one');
  assert.ok(!/undefined|NaN/.test(typeof pic === 'function' ? pic() : pic), where + ': the lesson picture is whole');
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
    if (d < 3 && w !== 11) assert.ok(stops.every(s => s[2].every(x => first[x] === w)), wd + ': days 1 to 3 are about this week');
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
  rtwin: (it, ok, wr) => { const s = lineOf(stageOf(it)), o = lineOf(ok.html); same(o, s); wr.forEach(c => { const x = lineOf(c.html); assert.ok(x.kind !== s.kind || x.col !== s.col); assert.ok(x.kind === s.kind || !close(x.kind, s.kind)); }); },
  rodd: (it, ok, wr) => { assert.strictEqual(wr.length, 2); inTurn(it); const a = M(toneId(wr[0].hear[0])).sig; assert.strictEqual(M(toneId(wr[1].hear[0])).sig, a); assert.notStrictEqual(M(toneId(ok.hear[0])).sig, a); },
};
V.pnext2 = V.pnext;

/* ---------- weeks 13 to 24, and the hands-on questions: more tables this test trusts, and more readers ---------- */
const WARMT = ['red', 'orange', 'yellow'], COOLT = ['blue', 'green', 'purple'];
const OBJT = { sun: 'circle', clock: 'circle', ball: 'circle', window: 'square', gift: 'square', tent: 'triangle', pizza: 'triangle', door: 'rectangle', book: 'rectangle' };
const COMPT = { house: 'square+triangle', snowman: 'circle+circle', icecream: 'circle+triangle', pencil: 'rectangle+triangle', lollipop: 'circle+rectangle', tree: 'rectangle+triangle' };
const sqr = (a, b) => [a, b].sort().join() === 'rectangle,square';   // a square is a rectangle too: never told apart
const FEEL = { d_pillow: 'soft', d_feather: 'soft', m_teddy: 'soft', w_yarn: 'soft', d_sheep: 'soft', w_egg: 'smooth', m_ball: 'smooth', m_balloon: 'smooth', m_apple: 'smooth', a_pinecone: 'rough', a_cactus: 'prickly', a_hedgehog: 'prickly' };
const feelClose = (a, b) => [a, b].sort().join() === 'prickly,rough';
const ASKF = { new_am_world_u_soft: 'soft', new_am_art_feel_smooth: 'smooth', new_am_art_feel_rough: 'rough', new_am_art_feel_prickly: 'prickly' };
const WORKT = { a_work_paint: 'painting', a_work_clay: 'clay', a_work_collage: 'collage', a_work_print: 'print' };
const TOOLFOR = { a_brush: 'painting', a_palette: 'painting', a_easel: 'painting', clay: 'clay', a_scissors: 'collage', a_glue: 'collage', a_stamp: 'print' };
const MADEWITH = { painting: ['a_brush'], clay: ['clay'], collage: ['a_scissors', 'a_glue'], print: ['a_stamp'] };   // a palette and an easel only help
/* the modelling clay is DRAWN (no painting could show it: QA-3 item 7): lumps of clay with thumbprint dents, called "clay"; every other tool is a painting */
const toolOf = html => { const i = imgs(html); if (i.length) { assert.strictEqual(i.length, 1, 'one painted tool'); assert.ok(i[0] !== 'a_clay', 'clay is never painted'); return i[0]; }
  assert.ok(/^<svg[\s\S]*<\/svg>$/.test(html) && aria(html) === 'clay', 'a drawn tool is the clay'); assert.ok((html.match(/q\d+-\d+ \d+ 0/g) || []).length >= 6, 'the clay has thumbprint dents'); return 'clay'; };
const VOXT = { drum: 'drum', xylophone: 'bell', maracas: 'shake' };   // the sound each instrument makes in a sequence
const TUNES = ['up', 'down', 'same', 'hill', 'valley'];
Object.assign(OPP, { steady: 'notsteady', notsteady: 'steady', long: 'short', short: 'long', dance: 'sleep', sleep: 'dance' });
const hexRGB = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
const lum = h => { const [r, g, b] = hexRGB(h).map(v => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const hue = h => { const [r, g, b] = hexRGB(h), mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); assert.ok(d > 0.05, h + ' has a color'); const x = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (x * 60 + 360) % 360; };
const sameHue = hs => hs.forEach(a => hs.forEach(b => { const d = Math.abs(hue(a) - hue(b)) % 360; assert.ok(Math.min(d, 360 - d) <= 20, `${a} and ${b} are shades of one color`); }));
const squareFill = html => { const m = String(html).match(/<rect [^>]*style="fill:(#[0-9a-f]{3,6})/i); assert.ok(m, 'a colored square'); return m[1].toLowerCase(); };
const aria = html => (String(html).match(/aria-label="([^"]*)"/) || [])[1];
const shapeEls = (html, main) => [...String(html).matchAll(/<(circle|rect|polygon)( data-main="1")? ([^>]*)>/g)].filter(m => !main || m[2]).map(m => { const a = n => +((m[3].match(new RegExp(' ?' + n + '="([^"]+)"')) || [])[1]);
  if (m[1] === 'circle') return 'circle'; if (m[1] === 'rect') return Math.abs(a('width') - a('height')) < 0.5 ? 'square' : 'rectangle'; const pts = m[3].match(/points="([^"]+)"/)[1].trim().split(/\s+/); return pts.length === 3 ? 'triangle' : 'polygon' + pts.length; });
const towersOf = html => String(html).split(/<g class="tw/).slice(1).map(g => (g.startsWith('-q') ? null : (g.split('</g>')[0].match(/<rect /g) || []).length));
const blocks = html => { const x = towersOf(html); assert.strictEqual(x.length, 1, 'one tower'); return x[0]; };
const wingsOf = html => { const w = {}; [...String(html).matchAll(/<ellipse cx="(\d+)" cy="\d+" rx="\d+" ry="\d+" style="fill:(#[0-9a-f]+)/g)].forEach(m => { w[m[1]] = HEX[m[2]]; }); return w; };   // cx 29 and 33: the left wings; 71 and 67: the ones across
const symm = w => !!(w[29] && w[33] && w[29] === w[71] && w[33] === w[67]);
const nfOf = html => [...String(html).matchAll(/<g class="nf" transform="translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)">([\s\S]*?)<\/g>/g)].map(m => ({ s: +m[3], bottom: +m[2] + 100 * +m[3], roof: HEX[((m[4].match(/<polygon [^>]*style="fill:(#[0-9a-f]+)/) || [])[1] || '').toLowerCase()] }));
const roofOf = html => HEX[(String(html).match(/<polygon [^>]*style="fill:(#[0-9a-f]+)/) || [])[1]];
const sorted = id => SND.SOUNDS[id].slice().sort((a, b) => a[0] - b[0]);
const gapsOf = id => { const s = sorted(id); return s.slice(1).map((x, i) => +(x[0] - s[i][0]).toFixed(3)); };
Object.assign(heard, {
  steady: m => { const g = gapsOf(m.id); return g.length >= 4 && Math.max(...g) - Math.min(...g) < 0.01; },
  notsteady: m => { const g = gapsOf(m.id); return g.length >= 4 && Math.max(...g) / Math.min(...g) >= 3; },
  long: m => m.n === 1 && SND.SOUNDS[m.id][0][1] >= 1, short: m => m.n === 1 && SND.SOUNDS[m.id][0][1] <= 0.2,
  dance: m => { const g = gapsOf(m.id); return m.n >= 6 && m.vol >= 0.8 && Math.max(...g) <= 0.25; },
  sleep: m => { const g = gapsOf(m.id); return m.n >= 3 && m.vol <= 0.35 && Math.min(...g) >= 0.6 && m.fmax <= 400; },
});
const rhythmOfSound = id => { const s = sorted(id); s.forEach((x, i) => assert.ok(!s[i + 1] || x[0] + x[1] < s[i + 1][0], 'each note ends before the next one'));
  return s.map(x => (x[1] >= 0.6 ? 'L' : x[1] <= 0.2 ? 'S' : '?')).join(''); };
const rhythmOfPic = html => [...String(html).matchAll(/<(rect|circle) class="(rl|rs)"/g)].map(m => (m[2] === 'rl' ? 'L' : 'S')).join('');
const contourOf = seq => ({ '1111': 'up', '-1-1-1-1': 'down', '0000': 'same', '11-1-1': 'hill', '-1-111': 'valley' }[seq.slice(1).map((x, i) => Math.sign(x - seq[i])).join('')] || 'other');
const tuneOf = id => { const f = sorted(id).map(x => x[2]); f.forEach((x, i) => assert.ok(!i || x === f[i - 1] || Math.max(x, f[i - 1]) / Math.min(x, f[i - 1]) >= 1.1, 'each step can be heard')); return contourOf(f); };
const picTune = html => contourOf([...String(html).matchAll(/<circle class="cn" cx="([\d.]+)" cy="([\d.]+)"/g)].sort((a, b) => a[1] - b[1]).map(m => -m[2]));
Object.assign(V, {
  ldfind: (it, ok, wr) => { const s = it.prompt[0].k.endsWith('lightest') ? 1 : it.prompt[0].k.endsWith('darkest') ? -1 : 0, L0 = c => lum(squareFill(c.html)); assert.ok(s); sameHue(it.cards.map(c => squareFill(c.html)));
    wr.forEach(c => assert.ok(s * (L0(ok) - L0(c)) > 0.05, 'clearly lighter, or clearly darker')); },
  ldmix: (it, ok, wr) => { const f = fills(stageOf(it)); assert.strictEqual(f.length, 3); assert.strictEqual(f[2], '#fff'); const paint = lum(f[1]) > 0.9 ? 'white' : lum(f[1]) < 0.05 ? 'black' : null; assert.ok(paint, 'white or black paint');
    const s = paint === 'white' ? 1 : -1, L0 = c => lum(squareFill(c.html)); sameHue([f[0]].concat(it.cards.map(c => squareFill(c.html))));
    assert.ok(s * (L0(ok) - lum(f[0])) > 0.05, 'the answer is the color made lighter or darker'); wr.forEach(c => assert.ok(s * (L0(ok) - L0(c)) > 0.05)); assert.ok(it.right(ok).parts[1].k.endsWith('why_' + paint)); },
  wcfind: (it, ok, wr) => { const w = it.prompt[0].k.replace('new_am_art_ask_', ''), fam = w === 'warm' ? WARMT : w === 'cool' ? COOLT : null; assert.ok(fam); assert.ok(fam.includes(colorOf(ok.html))); wr.forEach(c => assert.ok(!fam.includes(colorOf(c.html)))); },
  wcthing: (it, ok, wr) => { const w = it.prompt[0].k.replace('new_am_art_pic_', ''), cols = c => fills(c.html).map(f => HEX[f]).filter(Boolean), fam = c => (cols(c).every(x => WARMT.includes(x)) ? 'warm' : cols(c).every(x => COOLT.includes(x)) ? 'cool' : 'mixed');
    assert.ok(['warm', 'cool'].includes(w)); assert.strictEqual(fam(ok), w); assert.strictEqual(new Set(cols(ok)).size, 3, 'painted in three colors'); wr.forEach(c => assert.notStrictEqual(fam(c), w)); assert.strictEqual(new Set(it.cards.map(aria)).size, 1, 'the same picture'); },
  shpic: (it, ok, wr) => { const st0 = stageOf(it), o = aria(st0), s = OBJT[o]; assert.ok(s, 'a known picture: ' + o); same(shapeEls(st0, true), [s], 'the picture is made of its shape');
    const one = c => { const x = shapeEls(c.html); assert.strictEqual(x.length, 1); return x[0]; }; assert.strictEqual(one(ok), s); wr.forEach(c => { const x = one(c); assert.notStrictEqual(x, s); assert.ok(!sqr(x, s)); }); },
  shmake: (it, ok, wr) => { const st0 = stageOf(it), want = shapeEls(st0).sort().join('+'), got = c => shapeEls(c.html).sort().join('+'), norm = x => x.replace(/square/g, 'rectangle').split('+').sort().join('+');
    assert.strictEqual(shapeEls(st0).length, 2, 'two shapes and nothing else'); assert.strictEqual(COMPT[aria(st0)], want, 'the picture is ' + COMPT[aria(st0)]); assert.strictEqual(got(ok), want);
    wr.forEach(c => { assert.strictEqual(shapeEls(c.html).length, 2); assert.notStrictEqual(norm(got(c)), norm(want), got(c) + ' is not just a square for a rectangle'); }); },
  gnext: (it, ok, wr) => { const tw = towersOf(stageOf(it)); assert.strictEqual(tw[tw.length - 1], null); const s = tw.slice(0, -1), d = s[1] - s[0]; assert.ok(s.length >= 3 && Math.abs(d) === 1 && s.every((x, i) => !i || x - s[i - 1] === d), 'one more, or one less, each time');
    const next = s[s.length - 1] + d; assert.ok(next >= 1); assert.strictEqual(blocks(ok.html), next); wr.forEach(c => { assert.notStrictEqual(blocks(c.html), next); assert.ok(blocks(c.html) >= 1); }); assert.strictEqual(it.right(ok).parts[1].k, 'num_' + next); },
  gmiss: (it, ok, wr) => { const tw = towersOf(stageOf(it)), hole = tw.indexOf(null); assert.ok(hole > 0 && hole < tw.length - 1, 'the gap is inside'); assert.strictEqual(tw.filter(x => x === null).length, 1);
    tw.forEach((x, i) => { if (x !== null) assert.strictEqual(x, tw[0] + i, 'one more each time'); }); const gone = tw[0] + hole; assert.strictEqual(blocks(ok.html), gone); wr.forEach(c => assert.notStrictEqual(blocks(c.html), gone)); },
  symfind: (it, ok, wr) => { assert.ok(symm(wingsOf(ok.html))); wr.forEach(c => { const w = wingsOf(c.html); assert.ok(w[29] && w[71] && w[33] && w[67] && !symm(w)); }); },
  symhalf: (it, ok, wr) => { const L0 = wingsOf(stageOf(it)); assert.ok(L0[29] && L0[33] && !L0[71] && !L0[67], 'the left half');
    const whole = c => { const r = wingsOf(c.html); assert.ok(r[71] && r[67] && !r[29] && !r[33], 'a right half'); return Object.assign({}, L0, r); }; assert.ok(symm(whole(ok))); wr.forEach(c => assert.ok(!symm(whole(c)))); },
  nfpick: (it, ok, wr) => { const w = it.prompt[0].k.replace('new_am_art_nf_', ''), one = c => { const x = nfOf(c.html); assert.strictEqual(x.length, 1); return x[0]; }; assert.ok(['near', 'far'].includes(w)); assert.strictEqual(wr.length, 1);
    const a = one(ok), b = one(wr[0]), near = a.s > b.s ? a : b, far = near === a ? b : a; assert.ok(near.s / far.s >= 1.4, 'clearly bigger'); assert.ok(far.bottom < near.bottom - 8, 'the far one stands higher up'); assert.strictEqual(w === 'near' ? near : far, a);
    assert.strictEqual(new Set(it.cards.map(c => c.html.replace(/<g class="nf"[^>]*>/, ''))).size, 1, 'the same thing in both'); },
  nfwhich: (it, ok, wr) => { const w = it.prompt[0].k.replace('new_am_art_house_', ''), h = nfOf(stageOf(it)); assert.strictEqual(h.length, 2); const [near, far] = h.slice().sort((p, q) => q.s - p.s);
    assert.ok(near.s / far.s >= 1.4 && far.bottom < near.bottom - 8 && near.roof && far.roof && near.roof !== far.roof); assert.strictEqual(roofOf(ok.html), (w === 'near' ? near : far).roof); wr.forEach(c => assert.notStrictEqual(roofOf(c.html), roofOf(ok.html))); },
  txfind: (it, ok, wr) => { const g = ASKF[it.prompt[0].k], f = c => FEEL[imgs(c.html)[0]]; assert.ok(g); assert.strictEqual(f(ok), g); wr.forEach(c => assert.ok(f(c) && f(c) !== g && !feelClose(f(c), g), `${imgs(c.html)} could feel ${g}`)); },
  txodd: (it, ok, wr) => { const f = c => FEEL[imgs(c.html)[0]], b = f(wr[0]); assert.ok(wr.length >= 2 && wr.every(c => f(c) === b)); assert.ok(f(ok) && f(ok) !== b && !feelClose(f(ok), b)); },
  mkhow: (it, ok, wr) => { const w = WORKT[imgs(stageOf(it))[0]], p = c => toolOf(c.html); assert.ok(w); assert.ok(MADEWITH[w].includes(p(ok))); wr.forEach(c => { assert.ok(TOOLFOR[p(c)]); assert.notStrictEqual(TOOLFOR[p(c)], w); }); },
  mkwhat: (it, ok, wr) => { const w = TOOLFOR[toolOf(stageOf(it))], p = c => WORKT[imgs(c.html)[0]]; assert.ok(w); assert.strictEqual(p(ok), w); wr.forEach(c => { assert.ok(p(c)); assert.notStrictEqual(p(c), w); }); },
  sbhear: (it, ok, wr) => hearQ(it, ok, wr, ['steady', 'notsteady']), lshear: (it, ok, wr) => hearQ(it, ok, wr, ['long', 'short']), mdhear: (it, ok, wr) => hearQ(it, ok, wr, ['dance', 'sleep']),
  sbcmp: (it, ok, wr) => cmpQ(it, ok, wr), lscmp: (it, ok, wr) => cmpQ(it, ok, wr), mdcmp: (it, ok, wr) => cmpQ(it, ok, wr),
  rhypic: (it, ok, wr) => { const s = tonesIn(it.prompt); assert.strictEqual(s.length, 1); const r = rhythmOfSound(toneId(s[0])); assert.ok(/^[LS]{3,4}$/.test(r) && /L/.test(r) && /S/.test(r), 'long and short sounds: ' + r);
    assert.strictEqual(rhythmOfPic(ok.html), r); wr.forEach(c => { const x = rhythmOfPic(c.html); assert.strictEqual(x.length, r.length); assert.notStrictEqual(x, r); }); },
  mshape: (it, ok, wr) => { const s = tonesIn(it.prompt); assert.strictEqual(s.length, 1); const want = tuneOf(toneId(s[0])); assert.ok(TUNES.includes(want), want); assert.strictEqual(picTune(ok.html), want); wr.forEach(c => { const x = picTune(c.html); assert.ok(TUNES.includes(x)); assert.notStrictEqual(x, want); }); },
  mfind: (it, ok, wr) => { inTurn(it); const want = picTune(stageOf(it)); assert.ok(TUNES.includes(want)); assert.strictEqual(tuneOf(toneId(ok.hear[0])), want); wr.forEach(c => assert.notStrictEqual(tuneOf(toneId(c.hear[0])), want)); },
});

/* the hands-on questions: where each thing belongs is worked out here from what is drawn or played, then the question is played through */
const orderBy = (it, val, dir) => { const v = Object.fromEntries(it.toks.map(t => [t.id, val(t)])), s = it.toks.map(t => v[t.id]).sort((a, b) => dir * (a - b));
  return t => s.map((x, i) => (x === v[t.id] ? 's' + (i + 1) : null)).filter(Boolean); };
const tokSound = (it, t) => { assert.ok(it.sounds && it.sounds[t.id] && isTone(it.sounds[t.id]), 'the token has its sound'); return M(toneId(it.sounds[t.id])); };
const nameOf = html => (imgs(html).length ? picOf(html) : aria(html));
const askEnds = (it, k) => it.prompt.some(p => p.k === 'new_am_art_' + k);
const HX = {
  csort: () => t => [colorOf(t.html)],
  lsort: () => t => [lineOf(t.html).kind],
  hsort: it => t => { const p = picOf(t.html); return Object.keys(FAIR).filter(a => FAIR[a].includes(p) && it.zones.some(z => z.id === a)); },
  lqsort: () => t => ['loud', 'quiet'].filter(w => IS[w].includes(nameOf(t.html))),
  hlorder: it => { const f = it.toks.map(t => tokSound(it, t)); f.forEach(m => assert.ok(m.kinds === 'bell' && m.fmin === m.fmax, 'one note'));
    const fs = f.map(m => m.fmin).sort((a, b) => a - b); fs.forEach((x, i) => assert.ok(!i || x / fs[i - 1] >= 1.9, 'an octave apart'));
    const up = askEnds(it, 'order_lh'); assert.ok(up || askEnds(it, 'order_hl')); return orderBy(it, t => tokSound(it, t).fmin, up ? 1 : -1); },
  fssort: it => t => ['fast', 'slow'].filter(w => says(w, tokSound(it, t))),
  seqorder: it => { const s = tonesIn(it.prompt); assert.strictEqual(s.length, 1); const kinds = []; sorted(toneId(s[0])).forEach(x => { if (kinds[kinds.length - 1] !== x[4]) kinds.push(x[4]); });
    assert.strictEqual(new Set(kinds).size, kinds.length, 'each instrument plays once'); assert.strictEqual(kinds.length, it.toks.length);
    return t => { const m = tokSound(it, t); assert.strictEqual(m.kinds, VOXT[picOf(t.html)], 'the token sounds like its instrument'); return ['s' + (kinds.indexOf(m.kinds) + 1)]; }; },
  amsort: () => t => { const p = picOf(t.html); return TOOLS.includes(p) ? ['art'] : INSS.includes(p) ? ['music'] : []; },
  pmake: it => { const cols = it.prompt.slice(1).map(x => x.t); assert.strictEqual(cols.length, 4);
    assert.ok(cols.join() === [cols[0], cols[1], cols[0], cols[1]].join() || cols.join() === [cols[0], cols[0], cols[2], cols[2]].join(), 'the pattern repeats: ' + cols); assert.strictEqual(new Set(cols).size, 2);
    return t => cols.map((c, i) => (c === colorOf(t.html) ? 's' + (i + 1) : null)).filter(Boolean); },
  ldorder: it => { sameHue(it.toks.map(t => squareFill(t.html))); const ld = askEnds(it, 'order_ld'); assert.ok(ld || askEnds(it, 'order_dl')); return orderBy(it, t => lum(squareFill(t.html)), ld ? -1 : 1); },
  wcsort: () => t => [WARMT.includes(colorOf(t.html)) ? 'warm' : COOLT.includes(colorOf(t.html)) ? 'cool' : '?'],
  shsort: () => t => { const s = shapeEls(t.html, true); assert.strictEqual(s.length, 1); assert.strictEqual(OBJT[aria(t.html)], s[0], 'the picture is made of its shape'); return s; },
  gorder: it => { assert.ok(askEnds(it, 'order_sb')); return orderBy(it, t => blocks(t.html), 1); },
  symsort: () => t => [symm(wingsOf(t.html)) ? 'same' : 'diff'],
  nforder: it => { const nf = askEnds(it, 'order_nf'); assert.ok(nf || askEnds(it, 'order_fn')); const one = t => { const x = nfOf(t.html); assert.strictEqual(x.length, 1); return x[0]; };
    const v = it.toks.map(one).sort((a, b) => b.s - a.s); v.forEach((x, i) => { if (i) { assert.ok(v[i - 1].s / x.s >= 1.3, 'each one clearly smaller'); assert.ok(x.bottom < v[i - 1].bottom, 'and higher up'); } }); return orderBy(it, t => one(t).s, nf ? -1 : 1); },
  txsort: () => t => [FEEL[imgs(t.html)[0]]].filter(Boolean),
  mksort: () => t => [TOOLFOR[toolOf(t.html)]].filter(Boolean),
  sbsort: it => t => ['steady', 'notsteady'].filter(w => says(w, tokSound(it, t))),
  mdsort: it => t => ['dance', 'sleep'].filter(w => says(w, tokSound(it, t))),
  rhybuild: it => { const r = rhythmOfSound(toneId(tonesIn(it.prompt)[0])); assert.ok(/L/.test(r) && /S/.test(r) && r.length === it.toks.length);
    return t => { const k = rhythmOfPic(t.html), m = tokSound(it, t); assert.strictEqual(m.n, 1); assert.strictEqual(SND.SOUNDS[m.id][0][1] >= 0.6 ? 'L' : 'S', k, 'the card sounds as it looks'); return r.split('').map((x, i) => (x === k ? 's' + (i + 1) : null)).filter(Boolean); }; },
  mbuild: it => { const seq = sorted(toneId(tonesIn(it.prompt)[0])).map(x => x[2]); assert.strictEqual(new Set(seq).size, seq.length); assert.strictEqual(seq.length, it.toks.length);
    const hy = t => +(t.html.match(/<ellipse class="nh" cx="[\d.]+" cy="([\d.]+)"/) || [])[1], by = it.toks.slice().sort((a, b) => tokSound(it, a).fmin - tokSound(it, b).fmin);
    by.forEach((t, i) => assert.ok(!i || hy(t) < hy(by[i - 1]), 'a higher note is drawn higher'));
    return t => ['s' + (seq.indexOf(tokSound(it, t).fmin) + 1)]; },
};
const cleanCap = s => { assert.ok(s && !(new RegExp('♪|undefined|NaN|sing' + 'apore', 'i')).test(s), 'a clean caption: ' + s); };
function hxCheck(id, it, mk) {
  assert.ok(HX[id], 'a check for the hands-on skill ' + id); assert.ok(['sort', 'order'].includes(it.hx));
  const toks = it.toks, zones = it.zones; assert.ok(toks.length >= 3 && toks.length <= 6, 'things to move: ' + toks.length);
  assert.ok(it.hx === 'order' ? zones.length === toks.length : zones.length === 2 || zones.length === 3); if (it.hx === 'sort') assert.ok(toks.length >= 4);
  const want = HX[id](it);
  toks.forEach(t => { const w = want(t).slice().sort(); assert.ok(w.length >= 1, t.id + ' has a place'); same(t.fits.slice().sort(), w, `${t.id} goes to ${w}, not ${t.fits}`); });
  if (it.hx === 'sort') zones.forEach(z => assert.ok(toks.some(t => t.fits.includes(z.id)), 'something goes into every bin'));
  imgs(it.board() + zones.map(z => z.html).join('')).forEach(p => picOk(p));
  const byHtml = {}; toks.forEach(t => { (byHtml[t.html] = byHtml[t.html] || []).push(t); });
  Object.values(byHtml).forEach(g => { assert.ok(it.hx === 'order' || g.length === 1, 'no two things alike'); g.forEach(t => same(t.fits.slice().sort(), g[0].fits.slice().sort(), 'things that look alike go to the same places')); });
  /* every spoken part, and the captions */
  spoken([it.prompt, it.hint2, it.hint3, it.right().parts].concat(toks.map(t => it.wrong(t).parts), zones.map(z => it.hear(z.id) || []), Object.values(it.sounds || {}).map(x => [x])));
  assert.ok(it.prompt.some(x => !isTone(x)), 'the question is spoken');
  [it.caption, it.hint2Caption, it.hint3Caption, it.right().caption].concat(toks.map(t => it.wrong(t).caption)).forEach(cleanCap);
  toks.forEach(t => { const p = it.wrong(t).parts; assert.strictEqual(p[p.length - 1].k, 'fb_try', 'a wrong place is never scolded'); });
  assert.strictEqual(it.right().parts[0].k, 'fb_yes');
  /* sounds on tokens: in the question they are played in the order of the tray, and each token lights up while its sound plays */
  const lit = it.prompt.filter(p => /_tp\d+$/.test(p.k)); if (lit.length) { assert.strictEqual(lit.length, toks.length); lit.forEach((p, i) => { assert.ok(p.k.endsWith('_t' + toks[i].id)); assert.strictEqual(LG.audioPack[p.k], LG.audioPack[it.sounds[toks[i].id].k]); }); }
  /* play it: a wrong place first (it bounces back and is a wrong tap), a sound when a token is picked up, then everything in its place */
  const log = { right: 0, wrong: 0, said: [] }, api = { sfx() {}, armIdle() {}, right: () => { log.right++; }, wrong: () => { log.wrong++; }, say: p => { log.said.push(p); return Promise.resolve(true); } };
  const t0 = toks[0], bad = zones.find(z => !t0.fits.includes(z.id));
  if (bad) { it.tap(t0.id, api); it.tap(bad.id, api); assert.strictEqual(log.wrong, 1, 'a wrong place is a wrong tap'); assert.ok(it.left().includes(t0.id), 'and it comes back'); }
  if (it.sounds) toks.forEach(t => { const n = log.said.length; it.tap(t.id, api); assert.strictEqual(log.said.length, n + 1, 'picking it up plays its sound'); assert.strictEqual(log.said[n][0].k, it.sounds[t.id].k); it.tap(t.id, api); assert.strictEqual(log.said.length, n + 1, 'putting it down is quiet'); });
  const used = {}; toks.forEach(t => { const z = t.fits.find(f => it.hx === 'sort' || !used[f]); used[z] = 1; assert.ok(it.drop(t.id, z, api), t.id + ' stays in ' + z); });
  assert.strictEqual(log.right, 1, 'right once, when everything is in place'); assert.strictEqual(log.wrong, bad ? 1 : 0); assert.strictEqual(it.left().length, 0);
  /* the hints of a fresh copy: a clue, then Ollie puts one in its place and says why */
  const h = mk(); if (h.left().length > 1) { h.onHint(2, api); h.onHint(3, api); spoken([h.hint3Replace || []]); cleanCap(h.hint3Caption); assert.strictEqual(h.left().length, h.toks.length - 1, 'Ollie places one'); }
}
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

/* every spoken part: a new line of this trail (listed for recording), a made sound, or a recorded line */
const spoken = parts => parts.forEach(p => p.forEach(x => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, 'every spoken part has a key and words'); said.add(x.k);
  if (x.k.startsWith('new_am_art_')) { assert.strictEqual(NEW[x.k.slice(11)], x.t, x.k + ' is one of the new lines'); if (clips) assert.strictEqual(clips[x.k], x.t, x.k + ' is listed for recording'); }
  else if (isTone(x)) toneKeys.add(x.k);
  else assert.ok(isRecorded(x.k) && LG.audioPack[x.k], x.k + ' is a recorded line'); }));
for (const sk of G.skills[lv]) { assert.ok(V[sk.id] || HX[sk.id], 'a check for skill ' + sk.id); poolSeen[sk.id] = new Set();
  for (const easy of [false, true]) for (let i = 0; i < 500; i++) {
    const it = G.make(lv, ctx(sk.id, { easy })), where = `${GID} ${sk.id} ${it.key}${easy ? ' (easy)' : ''}`;
    try {
      assert.strictEqual(it.skill, sk.id); assert.strictEqual(G.check(it), undefined, String(G.check(it))); assert.ok(it.key.startsWith(sk.id + ':'), 'the key names the skill'); poolSeen[sk.id].add(it.key);
      if (it.hx) { assert.ok(HX[sk.id] && !V[sk.id]); hxCheck(sk.id, it, () => G.make(lv, ctx(sk.id, { easy }))); continue; }
      assert.ok(it.cards.length >= 2 && it.cards.length <= 4, '2 to 4 answers'); assert.ok(/^aq( aq-scene)? n[234]$/.test(it.cls));
      const oks = it.cards.filter(c => c.ok), ok = oks[0], wr = it.cards.filter(c => !c.ok), board = it.board ? it.board(it) : '';
      assert.strictEqual(oks.length, 1, 'exactly one right card'); assert.strictEqual(it.answer, ok.id); assert.strictEqual(!!it.board, it.cls.includes('aq-scene'));
      if (!['codd', 'lodd'].includes(sk.id)) assert.strictEqual(new Set(it.cards.map(c => c.html + JSON.stringify(c.hear))).size, it.cards.length, 'no two cards alike');
      imgs(board + it.cards.map(c => c.html).join('')).forEach(id => picOk(id));
      spoken([it.prompt, it.hint2, it.hint3, it.right(ok).parts].concat(wr.map(c => it.wrong(c).parts), it.cards.map(c => c.hear || [])));
      assert.ok(!/undefined|NaN/.test(board + it.cards.map(c => c.html).join('')), 'whole drawings');
      assert.strictEqual(it.right(ok).parts[0].k, 'fb_yes'); wr.forEach(c => { const p = it.wrong(c).parts; assert.strictEqual(p[p.length - 1].k, 'fb_try', 'a wrong tap is never scolded'); });
      assert.ok(it.caption && it.hint2Caption && it.hint3Caption, 'captions'); assert.ok(!(new RegExp('♪|undefined|sing' + 'apore', 'i')).test(it.caption + it.hint2Caption + it.hint3Caption + it.right(ok).caption + wr.map(c => it.wrong(c).caption).join('')), 'clean captions');
      assert.ok(it.prompt.some(x => !isTone(x)), 'the question is spoken');
      V[sk.id](it, ok, wr);
    } catch (e) { e.message = where + ': ' + e.message; console.error('t-map-art failed at ' + where); throw e; }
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
Object.keys(spec).filter(k => !k.startsWith('_')).forEach(k => { if (!have(k)) waiting.add(k); assert.ok(picSeen.has(k) || t.steps.some(s => s[2] === k) || Object.values(t.kinds).some(x => x[2] === k), `${k} is used`); });
['high', 'low', 'loud', 'quiet', 'fast', 'slow', 'steady', 'notsteady', 'long', 'short', 'dance', 'sleep'].forEach(w => { const mine = ids.filter(i => heard[w](M(i))); assert.ok(mine.length >= 2, w + ': sounds that are clearly ' + w); mine.forEach(i => assert.ok(!heard[OPP[w]](M(i)), i + ' is not ' + OPP[w] + ' too')); });
assert.ok(!/'(snk|mt|nlr|spy|cd|nn|aml|amm|amf)'|kit\.(games|start)|LG\.games/.test(src), 'art.js never calls into another game');
assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(src));
const hands = G.skills[lv].filter(s => { const it = G.make(lv, ctx(s.id)); return it.hx; }).map(s => s.id);
t.steps.slice(12).forEach(([title, , , days], w) => { const mine = new Set(days.slice(0, 3).flat().flatMap(st => st[2])); assert.ok([...mine].some(k => hands.includes(k)), title + ': a hands-on way of its own'); });
console.log(`t-map-art: ok (${G.skills[lv].length} skills, ${hands.length} hands-on, ${t.steps.length} weeks, ${Object.keys(NEW).length} new question lines, ${toneKeys.size} made sounds; ${waiting.size} pictures waiting for painting: ${[...waiting].join(' ')})`);

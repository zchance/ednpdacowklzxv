/* Words & Letters, a trail of Ollie's Adventure Map (games/js/map/words.js).  Run: node tools/t-map-words.js
   Loads the app as tools/t-map.js does (plus words.js when index.html does not list it yet) and checks, over many random draws
   of every skill: one right card; the right answer agrees with the tables written out below (not taken from the game); no wrong
   card that could also be right (also under another fair name for its picture); every picture exists (or is listed in tools/map-art
   and waits for its painting); every spoken part is a recorded clip or one of the trail's new lines. Then the week rules: 24 weeks of
   5 days, 2 or 3 stops a day, 10 to 14 questions a day, at least 3 skills of its own per week, days 4 and 5 bring back earlier weeks,
   no question twice in one stop.
   Hands-on questions (LG.aq.sort, LG.aq.order): each one is PLAYED here. Where every token belongs is worked out from the tables below
   (a sorted picture really starts with the sound of its bin; the ordered letters spell the pictured word; the words make the sentence
   that was said; the story pictures go first, next, last), each token is put there, and a wrong place is tried first and must bounce.
   Saying it aloud (the say_* skills, js/kit.js sayItem): only with a grown-up alongside (ctx.adult); without one the same skill asks the tap
   question written in SAY below, so every stop has the same number of questions either way. The stop sounds b, d, g, p, t, k come up more
   often than the others after day 1 of a week (measured in section 4), and the "bear or pear?" pairs are checked to be fair. */
const boot = require('./harness'); const assert = require('assert');
/* another trail that is half-way through an edit must not stop this trail being checked: a trail file other than words.js that fails to load is skipped (and named) */
const vm = require('vm'), skipped = []; { const run = vm.runInContext; vm.runInContext = (code, sb, o) => { try { return run(code, sb, o); } catch (e) { if (o && /^js[/]map[/](?!words)/.test(o.filename || '')) { skipped.push(o.filename); return undefined; } throw e; } }; }
/* now that the trail is wired into index.html it runs in the harness's own realm, where an array is not this file's Array: lists are compared as plain copies (as tools/t-map.js does) */
{ const dse = assert.deepStrictEqual, plain = x => JSON.parse(JSON.stringify(x)); assert.deepStrictEqual = (a, b, m) => dse(plain(a), plain(b), m); }
const fs = require('fs'), path = require('path');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map'), file = path.join(root, 'games', 'js', 'map', 'words.js');
const src = fs.readFileSync(file, 'utf8');
if (!h.scripts.includes('js/map/words.js')) new Function('window', src)({ LG });   // not wired into index.html yet: load it the same way a script tag would
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const T = LG.mapTrails.words, G = kit.games.amw, NEW = G.newLines, lv = 'K';
const art = f => JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', f + '.json'), 'utf8'));
const mine = art('words'), spec = Object.assign({}, ...fs.readdirSync(path.join(__dirname, 'map-art')).filter(f => /\.json$/.test(f)).map(f => art(f.replace(/\.json$/, ''))));
assert.ok(T && G, 'the trail and its game are there');
assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(src), 'the word is never written');
/* a picture: painted, or listed in this trail's paintings and waiting for the painter; never anything else */
const waiting = new Set();
const picOk = (id, where) => { assert.ok(id in spec, where + ': ' + id + ' is a listed painting'); if (!have(id)) { assert.ok(id in mine && /^w_/.test(id), where + ': ' + id + ' exists or waits for its painting in tools/map-art/words.json'); waiting.add(id); } };

/* ---------- what is true, written out by hand ---------- */
const group = o => { const m = {}; Object.entries(o).forEach(([k, ws]) => ws.split(' ').forEach(w => { assert.ok(!(w in m), w + ' listed twice'); m[w] = k; })); return m; };
const FIRST = group({ m: 'map mop moon mouse', s: 'sun sock spoon snake', f: 'fan fox', b: 'bat bed bag bib bell boat bear', p: 'pig pan pot pin pear', t: 'top', h: 'hat hen house', d: 'dog',
  k: 'cat cap key cake coat kite quilt', g: 'goat', l: 'log lock lion', r: 'ring', n: 'nest', j: 'jam jar', w: 'wig', v: 'vest violin', y: 'yarn', z: 'zip', ch: 'chair', e: 'egg', i: 'igloo', u: 'umbrella' });
const LAST = group({ t: 'cat hat bat pot goat boat coat nest vest kite quilt', g: 'dog log pig wig bag egg', n: 'sun hen fan pan pin moon spoon lion violin yarn', p: 'map cap mop top zip', d: 'bed', m: 'jam', b: 'bib',
  l: 'bell', k: 'sock lock cake snake', s: 'mouse house', ks: 'fox', ng: 'ring', r: 'chair bear pear jar', ee: 'key', oo: 'igloo', uh: 'umbrella' });
const RIME = group({ at: 'cat hat bat', og: 'dog log', ig: 'pig wig', ap: 'map cap', an: 'fan pan', op: 'mop top', ock: 'sock lock', oon: 'moon spoon', ake: 'cake snake', oat: 'goat boat coat', ouse: 'mouse house', air: 'chair bear pear', est: 'nest vest',
  un: 'sun', ed: 'bed', en: 'hen', ox: 'fox', ot: 'pot', am: 'jam', ag: 'bag', ib: 'bib', in: 'pin', ip: 'zip', ell: 'bell', ee: 'key', ing: 'ring', eg: 'egg', oo: 'igloo', ite: 'kite', ion: 'lion', ilt: 'quilt', ella: 'umbrella', olin: 'violin', arn: 'yarn', ar: 'jar' });
const WORDS = Object.keys(FIRST), CLAPS = w => ({ igloo: 2, apple: 2, cupcake: 2, monkey: 2, rainbow: 2, feather: 2, violin: 3, umbrella: 3, banana: 3, butterfly: 3 }[w] || 1);
/* the words met in the sorting questions and in weeks 13 to 24, with their first sounds; their pictures, where painted for another trail */
const FIRST_X = group({ d: 'duck donut drum', t: 'tomato tent tree', g: 'guitar', k: 'cup can clock cow', b: 'box bug bus bread', p: 'pen', sh: 'ship shoe shell', f: 'fish frog flower flag', ch: 'chick cheese', th: 'thread', s: 'star' });
const FIRST2 = Object.assign({}, FIRST, FIRST_X), ALLW = Object.keys(FIRST2);
const LENT = { apple: 'm_apple', cupcake: 'm_cupcake', banana: 'm_banana', butterfly: 'm_butterfly', monkey: 'd_monkey', rainbow: 'd_rainbow', feather: 'd_feather',
  duck: 'm_duck', donut: 'h_donut', tomato: 'h_tomato', guitar: 'a_guitar', cup: 'm_cup', box: 'm_box', can: 'm_can', shell: 'm_shell', fish: 'm_fish', chick: 'd_chick', cheese: 'h_cheese',
  star: 'm_star', frog: 'm_frog', tree: 'm_tree', drum: 'a_drum', flower: 'm_flower', bread: 'h_bread', cow: 'd_cow' }, picOf = w => LENT[w] || 'w_' + w;
const wordOfPic = id => Object.keys(LENT).find(w => LENT[w] === id) || (/^w_/.test(id) ? id.slice(2) : null);
const CLAP_SK = ['syl_long', 'syl_count', 'syl_pick', 'syl_sort'], CLAP_WORDS = ['apple', 'cupcake', 'banana', 'butterfly', 'monkey', 'rainbow', 'feather'];
const CVC = 'cat hat bat dog log sun pig wig bed hen map cap fan pan fox mop top pot jam bag bib pin zip'.split(' '), CVC2 = 'bug bus mop pig pen cup box can sun bed hen'.split(' ');
assert.strictEqual(WORDS.length, 51); [LAST, RIME].forEach(m => assert.deepStrictEqual(Object.keys(m).sort(), WORDS.slice().sort()));
CVC.concat(CVC2).forEach(w => assert.ok(/^[bcdfghjlmnprstwxz][aeiou][bdgmnpstx]$/.test(w), w + ' is consonant, vowel, consonant'));
/* another name a child might fairly give a picture: its first sound, last sound, and the ending it would rhyme with */
const OTHER = { cap: ['hat', 'h', 't', 'at'], hen: ['chicken', 'ch', 'n', ''], coat: ['jacket', 'j', 't', ''], mouse: ['rat', 'r', 't', 'at'], pot: ['pan', 'p', 'n', 'an'], pan: ['pot', 'p', 't', 'ot'], wig: ['hair', 'h', 'r', 'air'],
  jar: ['glass', 'g', 's', ''], jam: ['jar', 'j', 'r', 'ar'], log: ['wood', 'w', 'd', ''], quilt: ['blanket', 'b', 't', ''], dog: ['puppy', 'p', 'ee', ''], violin: ['guitar', 'g', 'r', ''], lock: ['padlock', 'p', 'k', 'ock'], yarn: ['ball', 'b', 'l', ''], mop: ['broom', 'b', 'm', ''], top: ['toy', 't', 'ee', ''],
  cup: ['mug', 'm'], can: ['tin', 't'], bug: ['ladybug', 'l'], ship: ['boat', 'b'], chick: ['bird', 'b'], duck: ['chick', 'ch'], tree: ['', 'ch'], drum: ['', 'j'], toothbrush: ['brush', 'b'], thread: ['string', 's'] };
const startsF = (w, s) => FIRST2[w] === s || (OTHER[w] || [])[1] === s, endsL = (w, s) => LAST[w] === s || (OTHER[w] || [])[2] === s || (LAST[w] === 'ks' && (s === 's' || s === 'k')) || (LAST[w] === 'ng' && (s === 'n' || s === 'g'));
const rhymes = (a, b) => a !== b && RIME[a] === RIME[b], mayRhyme = (a, b) => rhymes(a, b) || (OTHER[a] || [])[3] === RIME[b] || (OTHER[b] || [])[3] === RIME[a] || [['hen', 'pin'], ['pin', 'violin'], ['pin', 'ring']].some(p => p.includes(a) && p.includes(b));
const lookAlike = (a, b) => [['hat', 'cap'], ['pot', 'pan'], ['jam', 'jar']].some(p => p.includes(a) && p.includes(b));
const snd = l => (l === 'c' ? 'k' : l), spell = w => w.split('').map(l => 'ph_' + snd(l));
const MIX = ['bd', 'bp', 'dp', 'pq', 'mn', 'nh', 'nu', 'il', 'ij', 'vw', 'vy', 'ck', 'ei', 'ou', 'sz', 'fv', 'dt', 'gk', 'mw'];   // letters too alike in shape or sound
const mixed = (a, b) => MIX.some(p => p.includes(a) && p.includes(b) && a !== b);
/* the sounds of the words whose sounds are counted (a short word's sounds are its letters) */
const SOUNDS = { key: 'k ee', egg: 'e g', shoe: 'sh oo', moon: 'm oo n', kite: 'k ie t', goat: 'g oh t', boat: 'b oh t', cake: 'k ay k', sock: 's o k', bell: 'b e l',
  nest: 'n e s t', vest: 'v e s t', tent: 't e n t', snake: 's n ay k', spoon: 's p oo n', frog: 'f r o g', drum: 'd r u m', flag: 'f l a g', clock: 'k l o k' };
const soundsOf = w => (SOUNDS[w] ? SOUNDS[w].split(' ') : (assert.ok(CVC.concat(CVC2).includes(w) && w[2] !== 'x', w + ': a short word without x'), w.split('').map(snd)));
/* two sounds at the start; sh, ch, th */
const BLEND = { star: 'st', spoon: 'sp', snake: 'sn', frog: 'fr', tree: 'tr', drum: 'dr', flower: 'fl', flag: 'fl', bread: 'br', clock: 'cl' };
/* words we see a lot, spelled right; the real words a printed card may show (a short word, a word we see a lot, or one of these) */
const SIGHT = 'the a I is it in at and to can see go we up look my me you he she no yes like here said come play big'.split(' ');
const REAL = new Set(CVC.concat(CVC2, SIGHT, 'big bug bit but cot cut hit hot hut fin fun tip tap pit pet dig dug leg bad bid bud not wag peg'.split(' ')));
/* the recorded sentences and phrases, word by word */
const SAID = { sw_s_come_and_help_me: 'come and help me', sw_s_i_can_see_you: 'I can see you', sw_s_it_is_cold_today: 'it is cold today', sw_s_please_come_with_me: 'please come with me',
  sw_s_we_ate_it_all: 'we ate it all', sw_s_we_like_to_play: 'we like to play', sw_s_she_said_yes: 'she said yes', sw_s_they_went_away: 'they went away',
  sw_p_look_at_me: 'look at me', sw_p_play_with_me: 'play with me', sw_p_come_and_play: 'come and play', sw_p_you_and_me: 'you and me', sw_p_come_here: 'come here', sw_p_the_big_one: 'the big one', sw_p_here_it_is: 'here it is', sw_p_help_me: 'help me' };
/* the sentences about a picture: the only right ones */
const SAYINGS = w => [`I see a ${w}.`, `It is a ${w}.`, `Look at the ${w}.`];
/* who, what, where: the animals, and the things they can be in, on, or have */
const ANIMALS = 'cat dog pig hen fox goat bear mouse cow frog'.split(' '), IN = 'box bag boat hat cup bus'.split(' '), ON = 'bed log chair'.split(' '), HAS = 'hat bag cup key bell kite sock egg map drum'.split(' ');
/* the stories, first to last */
const STORY = { seed: ['w_seq_seed', 'd_sprout', 'd_plant'], egg: ['w_egg', 'w_seq_hatch', 'd_chick'], ice: ['d_icecream', 'w_seq_melt', 'w_seq_puddle'], banana: ['m_banana', 'w_seq_peeled', 'w_seq_slices'],
  apple: ['m_apple', 'w_seq_bite', 'w_seq_core'], bug: ['m_caterpillar', 'w_seq_cocoon', 'm_butterfly'] };
const storyOf = id => Object.keys(STORY).find(s => STORY[s].includes(id)), STORY_PICS = Object.values(STORY).flat();
/* said aloud with a grown-up alongside; the tap skill each one asks without one (a skill of the same week) */
const SAY = { say_first: 'fs_yn', say_letter: 'lt_says', say_rhyme: 'rh_yn', say_last: 'end_yn', say_blend: 'bl_yn', say_read: 'rd_pic',
  say_vowel: 'vw_pick', say_read2: 'rd2_pic', say_seg: 'sg_count', say_dig: 'dg_pick', say_bn: 'bn_pick', say_cap: 'cap_match', say_sight: 'sw_hear', say_sight2: 'sw2_hear',
  say_phrase: 'ph_pic', say_sentence: 'sn_pick', say_answer: 'qw_who', say_story: 'st_next' };
/* the hands-on skills and their form */
const HX = { fs_sort: 'sort', lt_sort: 'sort', lt_bin: 'sort', rh_sort: 'sort', syl_sort: 'sort', end_sort: 'sort', fam_sort: 'sort', vw_sort: 'sort', sg_sort: 'sort', dg_sort: 'sort', bn_sort: 'sort', cap_sort: 'sort',
  rd_build: 'order', rd2_build: 'order', sw_build: 'order', sw2_build: 'order', sn_hear: 'order', sn_order: 'order', st_order: 'order' };
const STOPS = ['b', 'd', 'g', 'p', 't', 'k'], VOICE = ['bp', 'dt', 'gk'];   // the stop sounds; each pair is one sound with and without the voice
const LT_MIX = ['bd', 'bp', 'dt', 'gk', 'cg'];   // letters that are mixed up by look or by sound: the only pairs lt_twin may ask about
const voicePair = (a, b) => a !== b && VOICE.some(p => p.includes(a) && p.includes(b));
/* the lessons of the first twelve weeks are recorded: their words never change */
const LESSONS12 = [['First sounds', 'Every word starts with a sound. Moon starts with mmm. Sun starts with sss. Listen for the first sound!'],
  ['Same start', 'Some words start with the same sound. Moon and mouse both start with mmm. Listen for words that start the same.'],
  ['Letters make sounds', "Letters are shapes that stand for sounds. Every letter has a sound of its own. Let's meet some letters!"],
  ['First letters', 'A word starts with a letter. Sock starts with the letter that says sss. Look for the first letter!'],
  ['Rhyming words', 'Rhyming words sound the same at the end. Cat, hat. Dog, log. They rhyme!'],
  ['Clap the word', 'We can clap the parts of a word. Cat has one clap. Monkey has two claps. Umbrella has three claps!'],
  ['Last sounds', 'Words have a last sound too. Sun ends with nnn. Moon ends with nnn too. Listen to the end of the word!'],
  ['Blend the sounds', 'We can put sounds together to make a word. Fff, aaa, nnn. Fan! Listen to the sounds and put them together.'],
  ['Build a word', "Words are made of letters, and each letter says its sound. The letters a, e, i, o and u like to sit in the middle. Let's find the missing letter!"],
  ['Read a word', 'Look at the letters. Say each sound, then put the sounds together. That is reading!'],
  ['Word families', 'Some words have the same ending. Cat, hat and bat all end with at. They are a word family, and they rhyme!'],
  ['Big review', "You know sounds, letters, rhymes and words! Let's play a little of everything."]];

/* ---------- 1. the trail ---------- */
assert.strictEqual(T.id, 'words'); assert.strictEqual(T.name, 'Words & Letters'); assert.strictEqual(T.sub, 'Ages 3 to 6'); assert.strictEqual(T.col, '#4d96ff'); assert.ok(have(T.icon), 'icon');
assert.strictEqual(T.steps.length, 24); assert.strictEqual(T.lands.length * T.per, T.steps.length, 'every week has its stone in a land'); assert.strictEqual(T.per, 4);
assert.deepStrictEqual(T.lands.slice(0, 3).map(l => l[0]), ['Sound Meadow', 'Rhyme River', 'Reading Hill'], 'the first three lands as before');
assert.deepStrictEqual(T.steps.slice(0, 12).map(s => [s[0], s[1]]), LESSONS12, 'the recorded lessons of weeks 1 to 12 are unchanged');
const skillIds = G.skills[lv].map(s => s.id), seen = new Set(), ownOf = [], stops = [], firstWeek = {}, sayDays = new Set(), hxWeeks = {};
Object.entries(SAY).forEach(([k, t]) => assert.ok(skillIds.includes(k) && skillIds.includes(t) && !SAY[t] && !HX[t], k + ' and its tap skill ' + t));
assert.deepStrictEqual(skillIds.filter(k => /^say_/.test(k)).sort(), Object.keys(SAY).sort(), 'the say skills are the ones listed here');
T.steps.forEach(([title, text, pic, days], i) => {
  const where = 'week ' + (i + 1);
  assert.ok(title && text && typeof pic === 'string' && have(pic), where + ': title, text and a picture that exists');
  assert.ok(text.length < 170 && !(new RegExp('sing' + 'apore', 'i')).test(title + text), where + ': a short lesson');
  assert.ok(Array.isArray(days) && days.length === 5, where + ': five days');
  const before = new Set(seen), own = new Set();
  days.forEach((day, d) => {
    const at = `${where} day ${d + 1}`;
    assert.ok(day.length >= 2 && day.length <= 3, at + ': 2 or 3 stops');
    const n = day.reduce((s, x) => s + x[3], 0); assert.ok(n >= 10 && n <= 14, at + ': 10 to 14 questions (' + n + ')');
    let old = 0;
    day.forEach(([g, l, ss, q, kind]) => {
      assert.strictEqual(g, 'amw', at + ': only its own game'); assert.strictEqual(l, lv); assert.ok(q >= 3 && q <= 6, at + ': 3 to 6 questions a stop');
      assert.ok(T.kinds[kind] && have(T.kinds[kind][2]), at + ': kind ' + kind); assert.ok(ss.length >= 1 && ss.length <= q && new Set(ss).size === ss.length, at + ': every skill of a stop gets a turn');
      ss.forEach(s => { assert.ok(skillIds.includes(s), at + ': skill ' + s); if (before.has(s)) old++; else own.add(s); seen.add(s); if (!(s in firstWeek)) firstWeek[s] = i; if (HX[s]) (hxWeeks[i] = hxWeeks[i] || new Set()).add(s); });
      /* a say skill: not on day 1, never the first skill of a stop (so never the first question), never next to another one, never beside its own tap question */
      ss.forEach((s, k) => { if (!SAY[s]) return; sayDays.add(i * 5 + d);
        assert.ok(d >= 1, at + ': ' + s + ' is not asked on day 1'); assert.ok(k > 0, at + ': ' + s + ' does not open a stop'); assert.ok(!SAY[ss[k - 1]], at + ': two say skills in a row');
        assert.ok(!ss.includes(SAY[s]), at + ': ' + s + ' is not in a stop with ' + SAY[s]); });
      stops.push({ at, ss, q });
    });
    if (d < 3) assert.strictEqual(old, 0, at + ': days 1 to 3 are about this week only');
    else if (i > 0) assert.ok(old > 0, at + ': days 4 and 5 bring back an earlier week');
  });
  /* each of the week's own skills is met on days 1 to 3, before it is mixed with anything else */
  const early = new Set(days.slice(0, 3).flatMap(day => day.flatMap(x => x[2])));
  own.forEach(s => assert.ok(early.has(s), `${where}: ${s} is taught before day 4`));
  assert.ok(own.size >= 3, `${where}: at least three skills of its own (${[...own].join(', ')})`);
  /* weeks 13 to 24: at least three tap or hands-on skills of their own, a say skill on every one of days 2 to 5, a hands-on question somewhere in the week */
  if (i >= 12) { assert.ok([...own].filter(s => !SAY[s]).length >= 3, where + ': three skills of its own besides saying');
    [1, 2, 3, 4].forEach(d => assert.ok(days[d].some(st => st[2].some(s => SAY[s])), `${where} day ${d + 1}: something to say aloud with a grown-up`));
    assert.ok(hxWeeks[i] && hxWeeks[i].size, where + ': a hands-on question'); }
  ownOf.push([...own]);
});
skillIds.forEach(s => assert.ok(seen.has(s), 'skill ' + s + ' is used by a week'));
/* a say skill starts in the week that teaches its idea (the week its tap question starts in), and comes back in later weeks */
Object.entries(SAY).forEach(([k, t]) => assert.strictEqual(firstWeek[k], firstWeek[t], k + ' starts in the week of ' + t));
assert.ok(firstWeek.fs_twin === 0 && firstWeek.lt_twin === 3, 'bear or pear? from week 1; b or d? from week 4, when every letter of the pairs has been met');
/* the hands-on skills of the first twelve weeks go in where their idea is taught */
assert.deepStrictEqual(['fs_sort', 'lt_sort', 'lt_bin', 'rh_sort', 'syl_sort', 'end_sort', 'rd_build', 'fam_sort'].map(s => firstWeek[s]), [0, 2, 3, 4, 5, 6, 8, 10], 'the hands-on skills of weeks 1 to 12');
assert.strictEqual(new Set(T.steps.map(s => s[0])).size, 24, 'twenty-four different titles');

/* ---------- 2. thousands of questions ---------- */
const said = new Set(), pool = {}, newWord = new Set();
const recorded = k => !!LG.audioPack[k];
const part = (x, where) => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); said.add(x.k);
  if (x.k.startsWith('new_am_words_')) { const k = x.k.slice(13); assert.strictEqual(NEW[k], x.t, where + ': ' + x.k + ' is one of the new lines'); if (k.startsWith('w_')) newWord.add(k.slice(2)); }
  else assert.ok(recorded(x.k), where + ': ' + x.k + ' is a recorded line'); };
const phOf = x => { assert.ok(/^ph_/.test(x.k), 'a speech sound: ' + x.k); return x.k.slice(3); };
const letterOf = c => { assert.ok(/^l_[a-z]$/.test(c.id), 'a letter card: ' + c.id); return c.id.slice(2); };
const textOf = html => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const stageText = b => [...String(b).matchAll(/<span class="aq-phrase"[^>]*>([^<]*)<\/span>/g)].map(m => m[1]);
const sightOf = x => { assert.ok(/^sw_w_[a-z]+$/.test(x.k), 'a word we see a lot: ' + x.k); assert.strictEqual(x.t.toLowerCase(), x.k.slice(5)); return x.t; };
/* a picture this trail may show: its own paintings, the ones it borrows, the story pictures */
const trailPic = (id, sk, where) => { picOk(id, where); assert.ok(/^w_/.test(id) || Object.values(LENT).includes(id) || STORY_PICS.includes(id), where + ': ' + id + ' is one of the trail pictures');
  if (CLAP_WORDS.map(w => LENT[w]).includes(id) && !STORY_PICS.includes(id)) assert.ok(CLAP_SK.includes(sk), where + ': ' + id + ' only where claps are counted'); };
const twinSeen = new Set(), ltTwinSeen = new Set(), hxSeen = {};

/* ---- a hands-on question, played: where every token belongs is worked out here, each is put there (after a wrong place, which must bounce) ---- */
const playApi = () => { const a = { rights: 0, wrongs: 0, sfx() {}, armIdle() {}, right() { a.rights++; }, wrong() { a.wrongs++; } }; return a; };
const norm = t => textOf(t.html).toLowerCase().replace(/\.$/, '');
const zoneSound = (z, link) => { assert.strictEqual(z.hear.length, 3, 'the bin says its word and sound'); assert.strictEqual(z.hear[1].k, link); return [z.hear[0].t, phOf(z.hear[2])]; };
function hands(it, sk, where) {
  assert.strictEqual(it.hx, HX[sk], where + ': a ' + HX[sk] + ' question'); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it));
  const toks = it.toks, zones = it.zones, board = it.board(), w0 = toks.map(t => wordOfPic(t.id));
  [it.prompt, it.hint2, it.hint3, it.right().parts].concat(toks.map(t => it.wrong(t).parts), zones.map(z => z.hear || [])).forEach(p => { assert.ok(Array.isArray(p), where + ': parts'); p.forEach(x => part(x, where)); });
  assert.ok(it.prompt.length && it.right().parts.length && it.caption, where + ': something is said and shown');
  toks.forEach(t => { const p = it.wrong(t).parts; assert.strictEqual(p[p.length - 1].k, 'fb_try', where + ': a token in the wrong place: "Let\'s try another one."'); });
  imgs(board).forEach(id => trailPic(id, sk, where));
  toks.forEach(t => { const p = imgs(t.html); if (p.length) { assert.strictEqual(p.length, 1); if (!STORY_PICS.includes(p[0])) assert.strictEqual(t.label, wordOfPic(p[0]), where + ': a picture token is named by its word'); } });
  /* sort: home[token] = the bin it belongs in; order: want[slot] = what goes there */
  const home = {}, other = z => zones.find(x => x !== z);
  const zl = z => z.id.split(' ').pop();   // "the letter b", "starts with sh", "the at family" ... the last word names the bin, or the one before "family"
  let want = null;
  if (it.hx === 'sort') {
    assert.strictEqual(zones.length, 2, where + ': two bins'); assert.ok(toks.length >= 4 && toks.length <= 6, where + ': 4 to 6 to sort');
    toks.forEach((t, i) => { const w = w0[i], txt = textOf(t.html); let z;
      switch (sk) {
        case 'fs_sort': { const s = zones.map(x => { const [k, s] = zoneSound(x, 'fb_starts'); assert.strictEqual(FIRST2[k], s, where + ': the bin picture starts with its sound'); assert.ok(imgs(x.html).includes(picOf(k))); return s; });
          z = zones[s.indexOf(FIRST2[w])]; assert.ok(z, where + ': ' + w + ' starts with ' + s.join(' or ')); assert.ok(!startsF(w, s[1 - s.indexOf(FIRST2[w])]) && !toks.some(u => u !== t && u.id === t.id), where + ': ' + w + ' could not be put in the other bin'); break; }
        case 'end_sort': { const s = zones.map(x => { const [k, s] = zoneSound(x, 'fb_ends'); assert.strictEqual(LAST[k], s, where + ': the bin picture ends with its sound'); return s; });
          z = zones[s.indexOf(LAST[w])]; assert.ok(z, where + ': ' + w + ' ends with ' + s.join(' or ')); assert.ok(!endsL(w, s[1 - s.indexOf(LAST[w])]), where + ': ' + w + ' clearly does not end like the other bin'); break; }
        case 'lt_sort': case 'cap_sort': z = zones.find(x => zl(x) === txt.toLowerCase()); assert.ok(z && txt.length === 1, where + ': the letter ' + txt + ' has its bin');
          if (sk === 'cap_sort') assert.ok(toks.some(u => textOf(u.html) === txt.toUpperCase()) || txt === txt.toUpperCase(), where); break;
        case 'lt_bin': { z = zones.find(x => zl(x) === w[0]); assert.ok(z, where + ': ' + w + ' has the bin of its first letter'); assert.strictEqual(FIRST2[w], snd(w[0]), where + ': the first letter says the first sound'); assert.ok(!startsF(w, snd(zl(other(z)))), where + ': ' + w + ' clearly does not start with ' + zl(other(z))); break; }
        case 'vw_sort': z = zones.find(x => zl(x) === w[1]); assert.ok(z && CVC.concat(CVC2).includes(w), where + ': ' + w + ' has the bin of its middle sound'); break;
        case 'dg_sort': { const s = l => snd(l); z = zones.find(x => FIRST2[w] === s(zl(x)) && w.startsWith(zl(x))); assert.ok(z, where + ': ' + w + ' starts with the sound and the letters of its bin'); assert.ok(!startsF(w, s(zl(other(z)))), where + ': ' + w + ' clearly not ' + zl(other(z))); break; }
        case 'bn_sort': { z = zones.find(x => { const l = x.id.split(' ')[2]; return / more sound$/.test(x.id) ? !!BLEND[w] && BLEND[w][0] === l : !BLEND[w] && w[0] === l && FIRST2[w] === snd(l) && 'aeiou'.includes(w[1]); }); assert.ok(z, where + ': ' + w + ' has its bin, by one sound or two at the start'); break; }
        case 'fam_sort': { z = zones.find(x => x.id === 'the ' + RIME[txt] + ' family'); assert.ok(z && CVC.includes(txt) && txt.endsWith(RIME[txt]), where + ': ' + txt + ' goes in its word family'); break; }
        case 'rh_sort': { const tg = it.m.word, yes = zones.find(x => x.id === 'rhymes with ' + tg); assert.ok(yes && imgs(yes.html).includes(picOf(tg)), where + ': the rhyme bin shows ' + tg);
          if (rhymes(w, tg)) { z = yes; assert.ok(!OTHER[w] || OTHER[w][3] === RIME[tg], where + ': ' + w + ' rhymes by any fair name'); } else { z = other(yes); assert.ok(!mayRhyme(w, tg), where + ': ' + w + ' clearly does not rhyme with ' + tg); } break; }
        case 'syl_sort': { z = zones.find(x => x.id === ['one clap', 'two claps', 'three claps'][CLAPS(w) - 1]); assert.ok(z && w !== 'lion', where + ': ' + w + ' has the bin of its claps'); break; }
        case 'sg_sort': { z = zones.find(x => x.id === soundsOf(w).length + ' sounds'); assert.ok(z, where + ': ' + w + ' has the bin of its sounds'); break; }
        default: assert.fail('no check written for ' + sk);
      }
      home[t.id] = z.id; });
    zones.forEach(z => assert.ok(toks.some(t => home[t.id] === z.id), where + ': something goes in every bin'));
    if (['syl_sort', 'sg_sort'].includes(sk)) assert.deepStrictEqual(it.prompt.slice(0, toks.length).map(x => x.t), toks.map(t => t.label), where + ': the pictures are named first, in the order they lie');
  } else {
    assert.strictEqual(toks.length, zones.length, where + ': a card for every place');
    switch (sk) {
      case 'rd_build': case 'rd2_build': { const w = it.m.word; assert.ok((sk === 'rd_build' ? CVC : CVC2).includes(w)); assert.strictEqual(it.prompt[1].t, w, where + ': the word is said'); assert.ok(imgs(board).includes(picOf(w)), where + ': its picture is shown'); want = w.split(''); break; }
      case 'sw_build': case 'sw2_build': { const w = it.m.word; assert.ok(SIGHT.includes(w) && w.length >= 3, where + ': ' + w + ' is a word we see a lot, spelled right'); assert.strictEqual(sightOf(it.prompt[1]), w); assert.ok(textOf(board).includes(w), where + ': the word to copy is shown'); want = w.split(''); break; }
      case 'sn_hear': { const k = it.prompt[1].k; assert.ok(SAID[k] && /^sw_s_/.test(k), where + ': a recorded sentence'); want = SAID[k].toLowerCase().split(' '); break; }
      case 'sn_order': { const p = imgs(board), w = wordOfPic(p[0]); assert.strictEqual(p.length, 1); const ok = SAYINGS(w).find(s => s.toLowerCase().replace('.', '').split(' ').sort().join() === toks.map(norm).sort().join());
        assert.ok(ok, where + ': the words make a sentence about the ' + w); want = ok.toLowerCase().replace('.', '').split(' '); break; }
      case 'st_order': { const s = storyOf(toks[0].id); assert.ok(s && toks.every(t => storyOf(t.id) === s), where + ': three pictures of one story'); want = STORY[s]; break; }
      default: assert.fail('no check written for ' + sk);
    }
    if (['sn_hear', 'sn_order'].includes(sk)) { const first = toks.find(t => norm(t) === want[0]), last = toks.find(t => norm(t) === want[want.length - 1]);
      assert.ok(/^[A-Z]/.test(textOf(first.html)) && /\.$/.test(textOf(last.html)), where + ': a big letter at the start, a dot at the end'); }
  }
  /* play it */
  const api = playApi(), key = t => (sk === 'st_order' ? t.id : norm(t)), freeZ = () => zones.filter(z => !Object.values(it.st.at).includes(z.id) || it.hx === 'sort');
  toks.forEach(t => {
    const goes = z => (it.hx === 'sort' ? home[t.id] === z.id : want[zones.indexOf(z)] === key(t)), bad = freeZ().find(z => !goes(z)), good = freeZ().find(goes);
    if (bad) { const w = api.wrongs; assert.strictEqual(it.place(t.id, bad.id, api), false, where + ': ' + t.label + ' does not go in ' + bad.label); assert.strictEqual(api.wrongs, w + 1, where + ': a wrong place is a wrong tap'); }
    assert.ok(good, where + ': a place for ' + t.label); assert.strictEqual(it.place(t.id, good.id, api), true, where + ': ' + t.label + ' goes in ' + good.label); });
  assert.strictEqual(api.rights, 1, where + ': right once, when all are placed'); assert.strictEqual(it.left().length, 0);
  (hxSeen[sk] = hxSeen[sk] || new Set()).add(JSON.stringify(it.m));
}

for (const sk of G.skills[lv]) { pool[sk.id] = new Set(); for (const easy of [false, true]) for (let i = 0; i < 700; i++) {
  const it = G.make(lv, ctx(sk.id, { easy })), where = `${sk.id} ${it.key}`;
  assert.strictEqual(it.skill, sk.id); assert.ok(it.key.startsWith(sk.id + ':'), where + ': key');
  pool[sk.id].add(it.key);
  if (HX[sk.id]) { if (i < 250) hands(it, sk.id, where); continue; }
  assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it));
  /* no grown-up alongside: nothing is ever said aloud; a say skill asks its tap question, under its own name */
  const kind = SAY[sk.id] || sk.id; assert.ok(!it.say && Array.isArray(it.cards), where + ': a question to tap'); assert.strictEqual(it.type, kind, where + ': the kind of question');
  if (SAY[sk.id]) assert.ok(it.key.startsWith(sk.id + ':' + kind + ':'), where + ': the key of a tap question asked for a say skill');
  assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 cards');
  const ok = it.cards.filter(c => c.ok), bad = it.cards.filter(c => !c.ok), board = it.board ? it.board(it) : '', R = ok[0];
  assert.strictEqual(ok.length, 1, where + ': one right card'); assert.strictEqual(it.answer, R.id);
  assert.strictEqual(new Set(it.cards.map(c => c.id)).size, it.cards.length, where + ': no card twice');
  const stage = board.split('<div class="cards">')[0];
  const pics = imgs(stage), cardPics = imgs(it.cards.map(c => c.html).join(''));
  pics.concat(cardPics).forEach(id => trailPic(id, kind, where));
  const all = [it.prompt, it.hint1 || [], it.hint2, it.hint3, it.right(R).parts].concat(bad.map(c => it.wrong(c).parts), it.cards.map(c => c.hear || []));
  all.forEach(p => { assert.ok(Array.isArray(p), where + ': parts'); p.forEach(x => part(x, where)); });
  assert.ok(it.prompt.length && it.hint3.length && it.right(R).parts.length, where + ': something is said');
  bad.forEach(c => { const p = it.wrong(c).parts; assert.strictEqual(p[p.length - 1].k, 'fb_try', where + ': a wrong tap ends with "Let\'s try another one."'); });
  assert.ok(it.caption && it.hint2Caption && it.hint3Caption && it.right(R).caption && bad.every(c => it.wrong(c).caption), where + ': captions');
  /* a picture card says its word; a printed word never reads itself out */
  it.cards.forEach(c => { const p = imgs(c.html); if (p.length && !STORY_PICS.includes(c.id)) { assert.deepStrictEqual(p, [picOf(c.id)], where + ': the card shows its word'); assert.ok(ALLW.includes(c.id) || (CLAP_SK.includes(kind) && c.id in LENT)); assert.ok(!CLAP_SK.includes(kind) || c.id !== 'lion', where + ': lion is not clapped'); assert.strictEqual(c.hear[0].t, c.id, where + ': a picture says its word'); }
    else if (!p.length && (/^sw_/.test(c.id) || CVC.concat(CVC2).includes(c.id))) { assert.ok(!c.hear, where + ': a printed word is not read out'); assert.ok(c.html.includes('>' + c.id.replace(/^sw_/, '') + '<'), where + ': the word is printed'); } });
  const P = it.prompt, wd = bad.map(c => c.id), yn = R.id === 'yes' || R.id === 'no', yes = R.id === 'yes', m = it.meta, txt = stageText(stage);
  if (yn) assert.deepStrictEqual(it.cards.map(c => c.id), ['yes', 'no'], where + ': yes then no');
  switch (kind) {
    case 'fs_pick': case 'end_pick': { const s = phOf(P[1]), F = kind === 'fs_pick' ? startsF : endsL, TBL = kind === 'fs_pick' ? FIRST : LAST;
      assert.strictEqual(P[0].k, kind === 'fs_pick' ? 'tap_start' : 'tap_end'); assert.strictEqual(TBL[R.id], s, where + ': the right picture'); assert.ok(!OTHER[R.id] || OTHER[R.id][kind === 'fs_pick' ? 1 : 2] === s || !['cap', 'hen', 'coat', 'wig', 'jar', 'log', 'quilt', 'violin', 'yarn'].includes(R.id), where + ': an answer a child can name');
      wd.forEach(w => assert.ok(!F(w, s), where + ': ' + w + ' is clearly wrong')); break; }
    case 'fs_yn': case 'end_yn': { const s = phOf(P[2]), w = P[0].t, F = kind === 'fs_yn' ? startsF : endsL, TBL = kind === 'fs_yn' ? FIRST : LAST;
      assert.deepStrictEqual(pics, ['w_' + w]); assert.strictEqual(yes, TBL[w] === s, where); if (!yes) assert.ok(!F(w, s), where + ': a clear no'); break; }
    case 'fs_not': { const s = phOf(P[1]); assert.ok(!startsF(R.id, s), where); wd.forEach(w => assert.strictEqual(FIRST[w], s, where + ': ' + w + ' starts with the sound')); assert.strictEqual(wd.length, 2); break; }
    case 'fs_same': { const mo = P[1].t; assert.deepStrictEqual(pics, ['w_' + mo]); assert.notStrictEqual(R.id, mo); assert.strictEqual(FIRST[R.id], FIRST[mo], where); wd.forEach(w => assert.ok(!startsF(w, FIRST[mo]) && w !== mo, where + ': ' + w)); break; }
    case 'fs_pair': { const a = P[0].t, b = P[1].t; assert.deepStrictEqual(pics, ['w_' + a, 'w_' + b]); assert.notStrictEqual(a, b); assert.strictEqual(yes, FIRST[a] === FIRST[b], where); if (!yes) assert.ok(!startsF(a, FIRST[b]) && !startsF(b, FIRST[a]) && !rhymes(a, b), where + ': a clear no'); break; }
    case 'fs_odd': { assert.deepStrictEqual(P.slice(0, 3).map(x => x.t), it.cards.map(c => c.id), where + ': the pictures are named in order'); assert.strictEqual(FIRST[wd[0]], FIRST[wd[1]], where + ': two start the same');
      assert.ok(!startsF(R.id, FIRST[wd[0]]) && wd.every(w => !startsF(w, FIRST[R.id])), where + ': the odd one is clear'); break; }
    case 'lt_same': { const l = letterOf(R); assert.deepStrictEqual(txt, [l], where + ': the letter is shown'); bad.forEach(c => assert.ok(!mixed(letterOf(c), l), where + ': not a look-alike')); break; }
    case 'lt_hear': case 'vw_hear': { const s = phOf(P[1]), l = letterOf(R); assert.strictEqual(snd(l), s, where); assert.ok(!it.cards.some(c => c.hear), where + ': the letters do not say the answer');
      bad.forEach(c => assert.ok(snd(letterOf(c)) !== s && !mixed(letterOf(c), l), where + ': ' + c.id + ' is clearly wrong')); if (kind === 'vw_hear') assert.ok(it.cards.every(c => 'aeiou'.includes(letterOf(c)))); break; }
    case 'lt_says': { const s = phOf(P[1]), l = txt[0]; assert.strictEqual(txt.length, 1); assert.strictEqual(yes, snd(l) === s, where); if (!yes) assert.ok(!mixed(l, s) && !(l === 'g' && s === 'j') && !(l === 'c' && s === 's'), where + ': a clear no'); break; }
    case 'lt_pic': { const l = txt[0], s = snd(l); assert.strictEqual(R.id[0], l, where); assert.strictEqual(FIRST[R.id], s, where); wd.forEach(w => assert.ok(!startsF(w, s), where + ': ' + w)); break; }
    case 'lt_first': case 'rd_miss': { const w = P[0].t, l = letterOf(R); assert.strictEqual(l, w[0], where); assert.strictEqual(snd(l), FIRST[w], where + ': the letter says the first sound'); assert.ok(pics.includes('w_' + w));
      bad.forEach(c => assert.ok(!startsF(w, snd(letterOf(c))) && !mixed(letterOf(c), l), where + ': ' + c.id)); if (kind === 'rd_miss') { assert.ok(CVC.includes(w)); assert.deepStrictEqual(txt, [`_ ${w[1]} ${w[2]}`], where); } break; }
    case 'lt_fit': { const w = P[0].t, l = txt[0]; assert.deepStrictEqual(pics, ['w_' + w]); assert.strictEqual(yes, l === w[0], where); assert.strictEqual(snd(w[0]), FIRST[w]); if (!yes) assert.ok(!startsF(w, snd(l)) && !mixed(l, w[0]), where + ': a clear no'); break; }
    case 'rh_pick': case 'rd_fam': { const t = P[1].t; assert.strictEqual(P[0].k, 'rt_prompt'); assert.ok(rhymes(t, R.id), where + ': they rhyme'); wd.forEach(w => assert.ok(!mayRhyme(w, t) && w !== t, where + ': ' + w + ' does not rhyme'));
      if (kind === 'rh_pick') { assert.deepStrictEqual(pics, ['w_' + t]); assert.ok(!mayRhyme(wd[0], wd[1]), where + ': the wrong two do not rhyme with each other'); } else { assert.deepStrictEqual(txt, [t]); assert.ok(it.cards.every(c => CVC.includes(c.id)) && CVC.includes(t)); wd.forEach(w => assert.notStrictEqual(w.slice(1), t.slice(1))); } break; }
    case 'rh_yn': { const a = P[0].t, b = P[1].t; assert.deepStrictEqual(pics, ['w_' + a, 'w_' + b]); assert.strictEqual(yes, rhymes(a, b), where); if (!yes) assert.ok(!mayRhyme(a, b) && a !== b, where + ': a clear no'); break; }
    case 'rh_odd': case 'rd_odd': { assert.deepStrictEqual(P.slice(0, 3).map(x => x.t), it.cards.map(c => c.id), where + ': named in order'); assert.ok(rhymes(wd[0], wd[1]), where + ': two rhyme'); wd.forEach(w => assert.ok(!mayRhyme(R.id, w), where + ': the odd one is clear'));
      if (kind === 'rd_odd') assert.ok(it.cards.every(c => CVC.includes(c.id) && !imgs(c.html).length)); break; }
    case 'syl_long': { assert.strictEqual(it.cards.length, 2); assert.ok(CLAPS(R.id) > CLAPS(wd[0]), where); assert.deepStrictEqual(P.slice(1).map(x => x.t), it.cards.map(c => c.id), where + ': named in order'); break; }
    case 'syl_count': { const w = P[0].t; assert.notStrictEqual(w, 'lion'); assert.deepStrictEqual(pics, [picOf(w)]); assert.deepStrictEqual(it.cards.map(c => c.id), ['n1', 'n2', 'n3']); assert.strictEqual(R.id, 'n' + CLAPS(w), where); assert.strictEqual(it.right(R).parts[2].k, 'new_am_words_clap' + CLAPS(w), where + ': the count is said'); break; }
    case 'syl_pick': { const n = +P[0].k.slice(-1); assert.ok(/syl_pick[123]$/.test(P[0].k)); assert.strictEqual(CLAPS(R.id), n, where); wd.forEach(w => assert.notStrictEqual(CLAPS(w), n, where)); assert.deepStrictEqual(P.slice(1).map(x => x.t), it.cards.map(c => c.id)); break; }
    case 'end_letter': case 'rd_last': { const w = P[0].t, l = letterOf(R); assert.ok(CVC.includes(w) && pics.includes('w_' + w)); assert.strictEqual(l, w[2], where); bad.forEach(c => assert.ok(!endsL(w, snd(letterOf(c))) && !mixed(letterOf(c), l), where + ': ' + c.id));
      if (kind === 'rd_last') assert.deepStrictEqual(txt, [`${w[0]} ${w[1]} _`], where); break; }
    case 'rd_mid': { const w = P[0].t, l = letterOf(R); assert.ok(CVC.includes(w) && pics.includes('w_' + w)); assert.strictEqual(l, w[1], where); assert.deepStrictEqual(txt, [`${w[0]} _ ${w[2]}`]); bad.forEach(c => assert.ok('aeiou'.includes(letterOf(c)) && !mixed(letterOf(c), l), where + ': ' + c.id)); break; }
    case 'bl_pick': case 'bl_tiles': case 'bl_word': { const w = R.id; assert.ok(it.cards.every(c => CVC.includes(c.id))); assert.strictEqual(P[0].k, 'new_sw_sounds'); assert.deepStrictEqual(P.slice(1, 4).map(x => x.k), spell(w), where + ': the sounds spell the word');
      wd.forEach(x => assert.ok(!lookAlike(x, w), where + ': ' + x)); if (kind !== 'bl_tiles') wd.forEach(x => assert.notStrictEqual(x[0], w[0], where)); if (kind === 'bl_tiles') assert.deepStrictEqual(txt, [w.split('').join(' ')]); break; }
    case 'bl_yn': { const w = m.word, s = CVC.find(x => spell(x).join() === P.slice(1, 4).map(x => x.k).join()); assert.deepStrictEqual(pics, ['w_' + w]); assert.ok(s && CVC.includes(w)); assert.strictEqual(yes, s === w, where); if (!yes) assert.ok(!lookAlike(s, w) && s[0] !== w[0] && !rhymes(s, w), where + ': a clear no'); break; }
    case 'rd_pic': { const w = txt[0]; assert.strictEqual(R.id, w, where); assert.ok(it.cards.every(c => CVC.includes(c.id) && imgs(c.html).length)); wd.forEach(x => assert.ok(!lookAlike(x, w) && x[0] !== w[0], where + ': ' + x)); assert.strictEqual(P.length, 1, where + ': the word is not read out'); break; }
    case 'rd_word': { assert.deepStrictEqual(pics, ['w_' + R.id], where); wd.forEach(x => assert.ok(!lookAlike(x, R.id) && x[0] !== R.id[0], where + ': ' + x)); assert.strictEqual(P.length, 1, where + ': the picture is not named'); break; }
    case 'rd_hear': { assert.strictEqual(P[1].t, R.id, where); assert.ok(!board, where + ': nothing shown but the words'); wd.forEach(x => assert.notStrictEqual(x[0], R.id[0])); break; }
    case 'rd_yn': { const w = pics[0].slice(2), s = txt[0]; assert.ok(CVC.includes(w) && CVC.includes(s)); assert.strictEqual(yes, w === s, where); if (!yes) assert.ok(!lookAlike(w, s) && w[0] !== s[0], where + ': a clear no'); break; }
    case 'rd_first': case 'rd_end': { const s = phOf(P[1]), at = kind === 'rd_first' ? 0 : 2; assert.ok(it.cards.every(c => CVC.includes(c.id) && c.id !== 'fox')); assert.strictEqual(snd(R.id[at]), s, where); assert.strictEqual((at ? LAST : FIRST)[R.id], s, where); wd.forEach(x => assert.notStrictEqual(snd(x[at]), s, where)); break; }
    /* bear or pear? both are named, the sound asked for is the first sound of one of them, and the two first sounds are one sound with and without the voice */
    case 'fs_twin': { const s = phOf(P[3]), o = wd[0]; assert.strictEqual(it.cards.length, 2, where + ': two pictures'); assert.strictEqual(P.length, 4); assert.strictEqual(P[2].k, 'tap_start');
      assert.deepStrictEqual(P.slice(0, 2).map(x => x.t), it.cards.map(c => c.id), where + ': both pictures are named, in order'); assert.ok(!board, where + ': nothing shown but the two pictures');
      assert.strictEqual(FIRST[R.id], s, where + ': the right picture starts with the sound'); assert.notStrictEqual(FIRST[o], s, where + ': the other one starts with another sound');
      assert.ok(voicePair(FIRST[R.id], FIRST[o]), where + ': ' + FIRST[R.id] + ' and ' + FIRST[o] + ' are a pair'); assert.ok(!startsF(o, s) && !startsF(R.id, FIRST[o]), where + ': fair under another name for either picture'); assert.ok(!lookAlike(o, R.id), where);
      assert.deepStrictEqual(it.right(R).parts.filter(x => /^ph_/.test(x.k)).map(x => x.k), ['ph_' + s, 'ph_' + FIRST[o]], where + ': both sounds are said back'); twinSeen.add(R.id + '>' + o); break; }
    case 'lt_twin': { const s = phOf(P[1]), l = letterOf(R), o = letterOf(bad[0]); assert.strictEqual(it.cards.length, 2, where + ': two letters'); assert.strictEqual(P[0].k, 'new_am_words_lt_hear'); assert.ok(!board);
      assert.strictEqual(snd(l), s, where); assert.notStrictEqual(snd(o), s, where + ': the other letter says another sound'); assert.ok(LT_MIX.includes([l, o].sort().join('')), where + ': a pair that is mixed up');
      assert.ok(!it.cards.some(c => c.hear), where + ': the letters do not say the answer'); ltTwinSeen.add(l + '>' + o); break; }
    /* ---- weeks 13 to 24 ---- */
    case 'vw_pick': { const v = phOf(P[1]); assert.strictEqual(P[0].k, 'new_am_words_vw_mid'); assert.ok('aeiou'.includes(v)); assert.strictEqual(R.id[1], v, where + ': the middle sound');
      const near = (a, b) => ['ei', 'ou'].some(p => p.includes(a) && p.includes(b) && a !== b);
      wd.forEach(w => assert.ok(w[1] !== v && !near(w[1], v), where + ': ' + w + ' has a clearly different middle sound')); assert.notStrictEqual(wd[0][1], wd[1][1]); it.cards.forEach(c => assert.ok(CVC.concat(CVC2).includes(c.id), where + ': ' + c.id)); break; }
    case 'vw_word': { const w = R.id; assert.deepStrictEqual(pics, [picOf(w)], where + ': the picture of the word'); it.cards.forEach(c => { assert.ok(REAL.has(c.id), where + ': ' + c.id + ' is a real word');
      assert.ok(c.id.length === 3 && c.id[0] === w[0] && c.id[2] === w[2], where + ': ' + c.id + ' differs from ' + w + ' only in the middle'); }); wd.forEach(x => assert.notStrictEqual(x[1], w[1])); break; }
    case 'rd2_pic': { const w = txt[0]; assert.strictEqual(R.id, w, where); assert.ok(it.cards.every(c => CVC2.includes(c.id) && imgs(c.html).length)); wd.forEach(x => assert.ok(x[0] !== w[0], where + ': ' + x)); assert.strictEqual(P.length, 1); break; }
    case 'rd2_word': { assert.deepStrictEqual(pics, [picOf(R.id)], where); assert.ok(it.cards.every(c => CVC2.includes(c.id))); wd.forEach(x => assert.ok(x[0] !== R.id[0], where + ': ' + x)); break; }
    case 'sg_count': { const w = P[0].t, n = soundsOf(w).length; assert.deepStrictEqual(pics, [picOf(w)]); assert.deepStrictEqual(it.cards.map(c => c.id), ['n2', 'n3', 'n4']); assert.strictEqual(R.id, 'n' + n, where + ': ' + w + ' has ' + n + ' sounds');
      assert.deepStrictEqual(it.hint2.filter(x => /^ph_/.test(x.k)).map(phOf), soundsOf(w), where + ': the clue says each sound'); break; }
    case 'sg_where': { const s = phOf(P[1]), w = P[3].t, ss = soundsOf(w); assert.strictEqual(P[2].k, 'sw_w_in'); assert.deepStrictEqual(pics, [picOf(w)]); assert.strictEqual(ss.filter(x => x === s).length, 1, where + ': the sound comes once in ' + w);
      assert.strictEqual(R.id, 'pos' + ss.indexOf(s), where + ': /' + s + '/ is ' + ['first', 'in the middle', 'last'][ss.indexOf(s)] + ' in ' + w); assert.deepStrictEqual(it.cards.map(c => c.id), ['pos0', 'pos1', 'pos2']); break; }
    case 'dg_pick': { const s = phOf(P[1]); assert.ok(['sh', 'ch', 'th'].includes(s)); assert.strictEqual(FIRST2[R.id], s, where); assert.ok(R.id.startsWith(s)); wd.forEach(w => assert.ok(!startsF(w, s), where + ': ' + w + ' does not start with ' + s)); break; }
    case 'dg_letters': { const w = P[0].t; assert.deepStrictEqual(pics, [picOf(w)]); assert.deepStrictEqual(it.cards.map(c => c.id).sort(), ['l_ch', 'l_sh', 'l_th']); assert.strictEqual(R.id, 'l_' + FIRST2[w], where); assert.ok(w.startsWith(FIRST2[w])); break; }
    case 'dg_read': { const w = txt[0]; assert.strictEqual(R.id, w, where); assert.ok(['sh', 'ch', 'th', 'f'].includes(FIRST2[w])); wd.forEach(x => assert.ok(FIRST2[x] !== FIRST2[w] && x[0] !== w[0], where + ': ' + x)); break; }
    case 'bn_pick': { const b = P.slice(1).map(phOf).join(''); assert.strictEqual(P[0].k, 'tap_start'); assert.strictEqual(snd(BLEND[R.id][0]) + BLEND[R.id][1], b, where + ': ' + R.id + ' starts with ' + b);
      wd.forEach(w => assert.ok(!BLEND[w] || snd(BLEND[w][0]) + BLEND[w][1] !== b, where + ': ' + w + ' does not start with the two sounds')); break; }
    case 'bn_two': { const w = P[0].t; assert.deepStrictEqual(pics, [picOf(w)]); assert.strictEqual(R.id, 'l_' + BLEND[w], where); bad.forEach(c => assert.ok(Object.values(BLEND).includes(c.id.slice(2)) && c.id.slice(2) !== BLEND[w])); break; }
    case 'cap_match': { const l = letterOf(R); assert.deepStrictEqual(txt, [l.toUpperCase()], where + ': the big letter is shown'); assert.notStrictEqual(l, l.toUpperCase()); bad.forEach(c => assert.notStrictEqual(letterOf(c), l)); break; }
    case 'cap_pic': { const L = txt[0], l = L.toLowerCase(); assert.notStrictEqual(L, l, where + ': a big letter'); assert.strictEqual(R.id[0], l, where); assert.strictEqual(FIRST[R.id], snd(l), where); wd.forEach(w => assert.ok(!startsF(w, snd(l)), where + ': ' + w)); break; }
    case 'sw_hear': case 'sw2_hear': { const w = sightOf(P[1]); assert.ok(SIGHT.includes(w)); assert.strictEqual(R.id, 'sw_' + w, where); assert.ok(R.html.includes('>' + w + '<'), where + ': the word is printed'); assert.ok(!board, where + ': only the words'); wd.forEach(x => assert.notStrictEqual(x, R.id)); break; }
    case 'sw_same': { const w = txt[0]; assert.ok(SIGHT.includes(w)); assert.strictEqual(R.id, 'sw_' + w, where); it.cards.forEach(c => assert.ok(SIGHT.includes(c.id.slice(3)), where + ': ' + c.id + ' spelled right')); break; }
    case 'sw2_spot': { const k = P[0].k, ws = SAID[k].split(' '), w = sightOf(P[2]); assert.ok(SAID[k], where + ': a recorded sentence'); assert.deepStrictEqual(it.cards.map(c => textOf(c.html)), ws, where + ': the words of the sentence, in order');
      assert.strictEqual(ws.filter(x => x === w).length, 1); assert.strictEqual(R.id, 'sw_' + w, where); assert.ok(SIGHT.includes(w)); break; }
    case 'ph_pic': { const s = txt[0], w = R.id; assert.ok(SAYINGS(w).includes(s), where + ': "' + s + '" is about the ' + w); wd.forEach(x => assert.ok(!SAYINGS(x).includes(s) && x[0] !== w[0], where + ': ' + x)); break; }
    case 'ph_yn': { const w = wordOfPic(pics[0]), s = txt[0], sh = ['I see a ', 'It is a ', 'Look at the '].reduce((a, p) => (s.startsWith(p) ? s.slice(p.length, -1) : a), null); assert.ok(sh && SAYINGS(sh).includes(s));
      assert.strictEqual(yes, SAYINGS(w).includes(s), where); if (!yes) assert.ok(sh[0] !== w[0], where + ': a clear no'); break; }
    case 'ph_gap': { const w = wordOfPic(pics[0]), s = txt[0], fill = x => s.replace('___', x); assert.ok(SAYINGS(w).includes(fill(R.id.slice(3))), where + ': the word that is missing'); wd.forEach(x => assert.ok(!SAYINGS(w).includes(fill(x.slice(3))), where + ': ' + x + ' does not fit'));
      it.cards.forEach(c => assert.ok(SIGHT.includes(c.id.slice(3)))); break; }
    case 'sn_pick': { const w = wordOfPic(pics[0]); assert.ok(SAYINGS(w).includes(textOf(R.html)), where + ': the right sentence tells about the ' + w); bad.forEach(c => assert.ok(!SAYINGS(w).includes(textOf(c.html)), where + ': ' + textOf(c.html))); break; }
    case 'qw_who': case 'qw_where': case 'qw_what': { const ws = P.map(x => x.t.toLowerCase()), has = ws[2] === 'has', a = ws[1], th = has ? ws[4] : ws[5], q = ws.slice(has ? 5 : 6);
      assert.ok(ANIMALS.includes(a), where + ': an animal'); assert.deepStrictEqual(ws.slice(0, has ? 5 : 6), has ? ['the', a, 'has', 'a', th] : ['the', a, 'is', ON.includes(th) ? 'on' : 'in', 'the', th], where + ': the sentence');
      assert.ok(has ? HAS.includes(th) : IN.concat(ON).includes(th));
      if (kind === 'qw_who') { assert.deepStrictEqual(q, ['who', 'is', ON.includes(th) ? 'on' : 'in', 'the', th]); assert.strictEqual(R.id, a, where); wd.forEach(x => assert.ok(ANIMALS.includes(x) && x !== a)); }
      if (kind === 'qw_where') { assert.deepStrictEqual(q, ['where', 'is', 'the', a]); assert.strictEqual(R.id, th, where); wd.forEach(x => assert.ok(IN.concat(ON).includes(x) && x !== th)); }
      if (kind === 'qw_what') { assert.deepStrictEqual(q, ['what', 'does', 'the', a, 'have']); assert.strictEqual(R.id, th, where); wd.forEach(x => assert.ok(HAS.includes(x) && x !== th)); }
      assert.ok(!board, where + ': only listening'); assert.ok(it.hint1, where + ': the pictures are named'); break; }
    case 'st_next': case 'st_first': { const p = pics[0], s = storyOf(p), i = STORY[s].indexOf(p); assert.strictEqual(pics.length, 1);
      if (kind === 'st_next') { assert.ok(i < 2); assert.strictEqual(R.id, STORY[s][i + 1], where + ': what comes next'); } else { assert.strictEqual(i, 2); assert.strictEqual(R.id, STORY[s][0], where + ': what came first'); }
      wd.forEach(x => assert.ok(storyOf(x) && storyOf(x) !== s, where + ': ' + x + ' is from another story')); it.cards.forEach(c => assert.deepStrictEqual(imgs(c.html), [c.id])); break; }
    default: assert.fail('no check written for ' + kind);
  }
} }

/* every pair of sounds is asked both ways round, and the pairs that differ in nothing else are there */
VOICE.forEach(p => [p, p[1] + p[0]].forEach(q => assert.ok([...twinSeen].some(k => { const [a, b] = k.split('>'); return FIRST[a] === q[0] && FIRST[b] === q[1]; }), 'fs_twin asks for ' + q[0] + ' against ' + q[1])));
['bear>pear', 'pear>bear', 'goat>coat', 'coat>goat', 'dog>top', 'top>dog'].forEach(k => assert.ok(twinSeen.has(k), 'fs_twin: ' + k));
assert.deepStrictEqual([...ltTwinSeen].sort(), LT_MIX.flatMap(p => [p[0] + '>' + p[1], p[1] + '>' + p[0]]).sort(), 'lt_twin asks every pair both ways round');
/* every hands-on skill was played, with more than one set-up */
Object.keys(HX).forEach(k => assert.ok(hxSeen[k] && hxSeen[k].size >= 3, k + ': played, ' + (hxSeen[k] ? hxSeen[k].size : 0) + ' different set-ups'));
/* the sorts by sound or letter put the stop sounds against each other: b or p? d or t? g or k? */
['fs_sort', 'lt_bin', 'end_sort', 'cap_sort'].forEach(k => assert.ok([...hxSeen[k]].some(m => { const [x, y] = JSON.parse(m).pair.map(snd); return voicePair(x, y) || (STOPS.includes(x) && STOPS.includes(y)); }), k + ' sorts two stop sounds'));

/* ---------- 2b. with a grown-up alongside: the say skills are said aloud, every other skill is as before ---------- */
const sayPool = {};
for (const sk of G.skills[lv]) for (const easy of [false, true]) for (let i = 0; i < 400; i++) {
  const it = G.make(lv, ctx(sk.id, { easy, adult: true })), where = `${sk.id} (grown-up) ${it.key}`;
  assert.strictEqual(it.skill, sk.id); assert.ok(it.key.startsWith(sk.id + ':'), where + ': key');
  if (HX[sk.id]) { assert.ok(!it.say && it.hx === HX[sk.id], where + ': the same hands-on question'); continue; }
  if (!SAY[sk.id]) { assert.ok(!it.say && it.type === sk.id && it.cards.filter(c => c.ok).length === 1, where + ': a question to tap'); continue; }
  (sayPool[sk.id] = sayPool[sk.id] || new Set()).add(it.key);
  assert.strictEqual(it.say, true, where + ': said aloud'); assert.strictEqual(it.type, sk.id); assert.ok(!it.cards, where + ': nothing to tap for the child'); assert.strictEqual(it.answer, 'say_yes');
  const board = it.board(it).replace(/&quot;/g, '"'), [stim, strip] = board.split('<div class="say-strip"'), m = it.meta, P = it.prompt, model = it.hint3Replace, clue = it.hint2Replace, yes = it.right().parts;
  assert.ok(/<div class="say-stim"/.test(stim) && strip && /data-id="say_yes"/.test(strip) && /data-id="say_no"/.test(strip) && /Grown-up: /.test(strip), where + ': something to look at, and the tick and "try again" for the grown-up');
  const more = [2, 3].map(n => (it.more ? it.more(n) || '' : '')), pics = imgs(stim), shown = textOf(stim);
  pics.concat(imgs(more.join(''))).forEach(id => trailPic(id, sk.id, where));
  [P, it.hint1, clue, model, yes, it.wrong().parts].forEach(p => { assert.ok(Array.isArray(p), where + ': parts'); p.forEach(x => part(x, where)); });
  assert.ok(P.length && clue.length && model.length > 1 && yes.length, where + ': something is said'); assert.strictEqual(model[model.length - 1].k, 'sw_echo', where + ': the model ends with "Say it with me!"');
  assert.ok(it.caption && it.hint2Caption && it.hint3Caption && it.right().caption && it.wrong().caption, where + ': captions');
  const phs = p => p.filter(x => /^ph_/.test(x.k)).map(x => x.k.slice(3)), last = model[model.length - 2], noGive = () => assert.deepStrictEqual(phs(P).concat(phs(clue)), [], where + ': the sound is not given away');
  switch (sk.id) {
    case 'say_first': case 'say_last': { const w = m.word, s = (sk.id === 'say_first' ? FIRST : LAST)[w]; assert.ok(s && STOPS.concat('m s f h l r n j w v y z'.split(' ')).includes(s), where + ': a plain sound');
      assert.deepStrictEqual(P.map(x => x.k.startsWith('new_sh_') ? x.k : x.t), [w, sk.id === 'say_first' ? 'new_sh_say_start' : 'new_sh_say_end'], where + ': the word, then the question'); assert.deepStrictEqual(pics, ['w_' + w], where + ': its picture');
      assert.deepStrictEqual(phs(P).concat(phs(clue)), [], where + ': the sound is not given away'); assert.deepStrictEqual(phs(model), [s], where + ': the model says the sound'); assert.deepStrictEqual(phs(yes), [s]);
      assert.ok(strip.includes('/' + s + '/') && strip.includes('"' + w + '"'), where + ': the grown-up is told the sound'); break; }
    case 'say_letter': { const l = m.letter, w = m.word; assert.ok('msftpnbhdlgr'.includes(l) && l.length === 1, where + ': one of the first letters'); assert.ok(stim.includes('>' + l + '<') && !pics.length, where + ': the letter, and no picture yet');
      assert.deepStrictEqual(P.map(x => x.k), ['new_am_words_say_lt']); assert.deepStrictEqual(phs(clue), [], where + ': the clue does not say the sound'); assert.deepStrictEqual(phs(model), [snd(l)], where); assert.deepStrictEqual(phs(yes), [snd(l)]);
      assert.ok(w[0] === l && FIRST[w] === snd(l), where + ': the clue word starts with the letter'); assert.deepStrictEqual(imgs(more[0]), ['w_' + w], where + ': the clue brings its picture'); assert.ok(strip.includes('/' + snd(l) + '/')); break; }
    case 'say_rhyme': { const { a, b } = m; assert.ok(rhymes(a, b), where + ': they rhyme'); assert.deepStrictEqual(pics, ['w_' + a, 'w_' + b]); assert.deepStrictEqual(P.map(x => x.k.startsWith('name_') || x.k.startsWith('wb_w_') || x.k.startsWith('rw_') || x.k.startsWith('new_am_words_w_') ? x.t : x.k), [a, b, 'rt_rhyme', 'new_am_words_say_them'], where);
      assert.deepStrictEqual(model.slice(0, 2).map(x => x.t), [a, b]); assert.ok(strip.includes('"' + a + '"') && strip.includes('"' + b + '"')); break; }
    case 'say_blend': { const w = m.word; assert.ok(CVC.includes(w)); assert.deepStrictEqual(P.map(x => x.k), ['new_sw_sounds'].concat(spell(w), 'new_am_words_bl_q'), where + ': the sounds spell the word'); assert.ok(!P.some(x => x.t === w) && !clue.some(x => x.t === w), where + ': the word is not said');
      assert.ok(!pics.length && !stim.replace(/<[^>]*>/g, ' ').includes(w), where + ': the word is not shown'); assert.ok(more[0].includes('>' + w.split('').join(' ') + '<') && !imgs(more[0]).length, where + ': the clue shows the letters'); assert.deepStrictEqual(imgs(more[1]), ['w_' + w], where + ': the model shows the picture');
      assert.deepStrictEqual(model.slice(0, -1).map(x => x.k).slice(0, 3), spell(w)); assert.strictEqual(last.t, w, where + ': the model says the word'); assert.ok(strip.includes('"' + w + '"')); break; }
    case 'say_read': { const w = m.word; assert.ok(CVC.includes(w)); assert.ok(stim.includes('>' + w + '<') && !pics.length, where + ': the word is printed, with no picture'); assert.deepStrictEqual(P.map(x => x.k), ['new_sw_read_w'], where + ': the word is not read out');
      assert.deepStrictEqual(clue.map(x => x.k), ['new_sw_sounds'].concat(spell(w)), where + ': the clue is its sounds'); assert.strictEqual(last.t, w); assert.deepStrictEqual(imgs(more[1]), ['w_' + w]); assert.ok(strip.includes('"' + w + '"')); break; }
    /* ---- weeks 13 to 24 ---- */
    case 'say_vowel': { const w = m.word; assert.ok(CVC.concat(CVC2).includes(w) && m.sound === w[1], where + ': the middle sound of a short word'); assert.deepStrictEqual(pics, [picOf(w)]);
      assert.deepStrictEqual(P.map(x => x.k.startsWith('new_') ? x.k : x.t), [w, 'new_am_words_say_mid']); noGive(); assert.ok(phs(model).includes(w[1]), where + ': the model says the middle sound');
      assert.ok(strip.includes('/' + w[1] + '/') && strip.includes('"' + w + '"')); break; }
    case 'say_read2': { const w = m.word; assert.ok(CVC2.includes(w)); assert.ok(shown === w && !pics.length, where + ': the word is printed, with no picture');
      assert.deepStrictEqual(clue.map(x => x.k), ['new_sw_sounds'].concat(spell(w)), where + ': the clue is its sounds'); assert.strictEqual(last.t, w); assert.deepStrictEqual(imgs(more[1]), [picOf(w)]); assert.ok(strip.includes('"' + w + '"')); break; }
    case 'say_seg': { const w = m.word, ss = soundsOf(w); assert.deepStrictEqual(pics, [picOf(w)]); noGive(); assert.deepStrictEqual(phs(model), ss, where + ': the model says each sound of ' + w);
      assert.deepStrictEqual(phs(yes), ss); ss.forEach(s => assert.ok(strip.includes('/' + s + '/'), where + ': the grown-up is told /' + s + '/')); break; }
    case 'say_dig': { const w = m.word, s = FIRST2[w]; assert.ok(['sh', 'ch', 'th'].includes(s) && m.sound === s && w.startsWith(s), where + ': ' + w + ' starts with ' + s); assert.deepStrictEqual(pics, [picOf(w)]); noGive();
      assert.deepStrictEqual(phs(model), [s]); assert.ok(strip.includes('/' + s + '/')); break; }
    case 'say_bn': { const w = m.word, b = BLEND[w], s = [snd(b[0]), b[1]]; assert.ok(b && m.blend === b); assert.deepStrictEqual(pics, [picOf(w)]); noGive(); assert.deepStrictEqual(phs(model), s, where + ': the model says the two sounds');
      assert.strictEqual(FIRST2[w], s[0]); assert.ok(strip.includes('/' + s[0] + '/') && strip.includes('/' + s[1] + '/')); break; }
    case 'say_cap': { const l = m.letter, w = m.word; assert.ok(shown === l.toUpperCase() && l !== l.toUpperCase() && !pics.length, where + ': a big letter, no picture'); assert.deepStrictEqual(phs(clue), []);
      assert.deepStrictEqual(phs(model), [snd(l)]); assert.ok(w[0] === l && FIRST2[w] === snd(l), where + ': the clue word starts with the letter and its sound'); assert.deepStrictEqual(imgs(more[0]), [picOf(w)]); assert.ok(strip.includes('/' + snd(l) + '/')); break; }
    case 'say_sight': case 'say_sight2': { const w = m.word; assert.ok(SIGHT.includes(w) && shown === w && !pics.length, where + ': a word we see a lot, printed, spelled right'); assert.strictEqual(sightOf(last), w, where + ': the model says it');
      assert.deepStrictEqual(clue.map(x => x.k), ['new_am_words_look_l']); assert.ok(strip.includes('"' + w + '"')); break; }
    case 'say_phrase': { const w = m.word, s = shown; assert.ok(SAYINGS(w).includes(s), where + ': "' + s + '" is a sentence about the ' + w); assert.ok(!pics.length);
      assert.strictEqual(model.slice(0, -1).map(x => x.t).join(' ') + '.', s, where + ': the model reads it word by word'); assert.deepStrictEqual(imgs(more[1]), [picOf(w)]); assert.ok(strip.includes(s)); break; }
    case 'say_sentence': { const k = model[0].k; assert.ok(SAID[k] && /^sw_s_/.test(k), where + ': a recorded sentence'); assert.strictEqual(m.said, SAID[k]);
      assert.strictEqual(shown, SAID[k][0].toUpperCase() + SAID[k].slice(1) + '.', where + ': the sentence is shown, with its big letter and its dot'); assert.ok(!pics.length); break; }
    case 'say_answer': { const a = m.animal, th = m.thing, ws = P.map(x => x.t.toLowerCase()), on = ON.includes(th) ? 'on' : 'in'; assert.ok(ANIMALS.includes(a) && IN.concat(ON).includes(th), where);
      assert.deepStrictEqual(ws.slice(0, 11), ['the', a, 'is', on, 'the', th, 'who', 'is', on, 'the', th], where + ': the sentence, then the question'); assert.ok(!pics.length, where + ': nothing to look at until the last clue');
      assert.deepStrictEqual(imgs(more[1]), [picOf(a), picOf(th)]); assert.deepStrictEqual(model.slice(0, 2).map(x => x.t.toLowerCase()), ['the', a], where + ': the answer is the ' + a); assert.ok(strip.includes('"the ' + a + '"')); break; }
    case 'say_story': { const s = m.story; assert.deepStrictEqual(pics, STORY[s], where + ': the three pictures, first to last'); assert.deepStrictEqual(model.slice(0, -1).map(x => x.k), ['new_am_words_st_' + s]); break; }
    default: assert.fail('no check written for ' + sk.id);
  }
}
/* enough different things to say: the old say skills at least 12; the new ones as many as their lists allow */
Object.keys(SAY).forEach(k => assert.ok(sayPool[k] && sayPool[k].size >= ({ say_story: 6, say_dig: 7, say_sentence: 8, say_cap: 8, say_bn: 10, say_read2: 11 }[k] || 12), k + ': ' + (sayPool[k] || new Set()).size + ' different things to say'));

/* ---------- 3. the new lines, and the pools ---------- */
Object.keys(NEW).forEach(k => assert.ok(said.has('new_am_words_' + k), 'new line ' + k + ' is used'));
const clip = w => ['name_', 'wb_w_', 'rw_', 'sw_w_'].some(p => recorded(p + w));
Object.keys(LENT).forEach(w => assert.ok(have(LENT[w]) && (clip(w) || NEW['w_' + w]), w + ': a painted picture and a recorded name'));
const noClip = [...new Set(ALLW.concat(Object.keys(LENT)))].filter(w => !clip(w));
assert.deepStrictEqual(Object.keys(NEW).filter(k => k.startsWith('w_')).map(k => k.slice(2)).sort(), noClip.slice().sort(), 'the new word clips are exactly the words with no recording');
assert.deepStrictEqual([...newWord].sort(), noClip.slice().sort());
SIGHT.forEach(w => assert.ok(recorded('sw_w_' + w.toLowerCase()), w + ': a recorded word we see a lot'));
Object.values(NEW).forEach(t => assert.ok(t.length <= 60 && !(new RegExp('sing' + 'apore', 'i')).test(t), 'a short line: ' + t));
WORDS.forEach(w => assert.ok(have('w_' + w) && ('w_' + w) in spec, 'picture w_' + w));
ALLW.forEach(w => picOk(picOf(w), w));
/* every painting this trail lists is one picture of one thing, in the style of the others */
assert.ok(/exactly one single object alone/.test(mine._style) && /plain pure white background/.test(mine._style), 'one object alone on white');
Object.entries(mine).filter(([k]) => !k.startsWith('_')).forEach(([k, v]) => assert.ok(/^w_[a-z_]+$/.test(k) && typeof v === 'string' && /^one /.test(v) && v.length < 240, 'painting ' + k));
/* a stop is played the way js/kit.js plays it: its skills in turn, never a question that was asked in the last six. Played without and with a grown-up
   alongside: the same number of questions; something is said aloud only with a grown-up, and then exactly on the turns of the say skills. */
let spoken = 0, asked = 0;
for (const { at, ss, q } of stops) {
  ss.forEach(s => assert.ok(Math.min(pool[s].size, (sayPool[s] || pool[s]).size) >= Math.ceil(q / ss.length), `${at}: ${s} has ${pool[s].size} questions for ${Math.ceil(q / ss.length)}`));
  for (const adult of [false, true]) for (let t = 0; t < 100; t++) { const recent = [], keys = [], what = [];
    for (let i = 0; i < q; i++) { const sk = ss[i % ss.length], it = G.make(lv, ctx(sk, { idx: i, recent, adult })); keys.push(it.key); recent.push(it.key); if (recent.length > 6) recent.shift();
      assert.strictEqual(!!it.say, adult && !!SAY[sk], `${at}: ${sk} ${adult ? 'with' : 'without'} a grown-up`);
      if (HX[sk]) { assert.strictEqual(it.hx, HX[sk], at + ': ' + sk); what.push(it.key); }
      else { assert.strictEqual(it.type, adult ? sk : SAY[sk] || sk, at + ': ' + sk); what.push(it.type + ':' + it.key.split(':').slice(it.say || !SAY[sk] ? 1 : 2).join(':')); }
      if (!t && adult) { asked++; if (it.say) spoken++; } }
    assert.strictEqual(keys.length, q, at + ': the stop has its questions'); assert.strictEqual(new Set(keys).size, q, `${at}: no question twice in a stop (${keys.join(' ')})`);
    assert.strictEqual(new Set(what).size, q, `${at}: no question twice in a stop, counting the tap question a say skill falls back on (${what.join(' ')})`); }
}
/* a day: 10 to 14 questions without and with a grown-up (the stops are the same either way), and with one never more than half of them said aloud */
T.steps.forEach((s, i) => s[3].forEach((day, d) => { const n = day.reduce((a, x) => a + x[3], 0), sayN = day.reduce((a, [, , ss, q]) => a + Array.from({ length: q }, (_, k) => ss[k % ss.length]).filter(k => SAY[k]).length, 0);
  assert.ok(n >= 10 && n <= 14); assert.ok(sayN <= n / 2, `week ${i + 1} day ${d + 1}: ${sayN} of ${n} said aloud`); assert.strictEqual(sayN > 0, sayDays.has(i * 5 + d)); }));
/* a week is not the same handful of questions five times: its own skills have many more questions than a day asks */
ownOf.forEach((own, i) => { const n = own.reduce((s, k) => s + pool[k].size, 0); assert.ok(n >= 30, `week ${i + 1}: ${n} different questions of its own`); });

/* ---------- 4. the stop sounds b, d, g, p, t, k come up more often ----------
   Counted over every skill that asks about ONE sound or letter (the sound asked for; the letter shown; the first or last sound of the word asked about):
   the share of questions about a stop sound, and how often one stop sound is asked compared with one other sound. Day 1 of a week (easy) is left as it was. */
const ASKED = { fs_pick: m => m.sound, fs_yn: m => m.sound, fs_not: m => m.sound, fs_twin: m => m.sound, lt_same: m => snd(m.letter), lt_hear: m => snd(m.letter), lt_says: m => snd(m.letter), lt_pic: m => snd(m.letter), lt_twin: m => snd(m.letter),
  lt_first: m => FIRST[m.word], lt_fit: m => FIRST[m.word], end_pick: m => m.sound, end_yn: m => m.sound, end_letter: m => LAST[m.word], rd_miss: m => FIRST[m.word], rd_last: m => LAST[m.word], rd_first: m => m.sound, rd_end: m => m.sound,
  say_first: m => FIRST[m.word], say_letter: m => snd(m.letter), say_last: m => LAST[m.word] };
const share = (o, only) => { const n = {}; let all = 0; for (const sk of G.skills[lv]) for (let i = 0; i < 1500; i++) { const it = G.make(lv, ctx(sk.id, o)); if (!ASKED[it.type] || (only && !only.includes(it.type))) break; const x = ASKED[it.type](it.meta); assert.ok(x, it.key + ': a sound'); n[x] = (n[x] || 0) + 1; all++; }
  const st = STOPS.reduce((a, k) => a + (n[k] || 0), 0), others = Object.keys(n).filter(k => !STOPS.includes(k)); return { n, all, pct: st / all, per: (st / STOPS.length) / ((all - st) / others.length), least: Math.min(...STOPS.map(k => (n[k] || 0) / all)), mostOther: Math.max(...others.map(k => n[k] / all)) }; };
const pc = x => (100 * x).toFixed(1) + '%', day1 = share({ easy: true }), later = share({ easy: false }), withAdult = share({ easy: false, adult: true });
assert.ok(later.pct >= 0.6 && withAdult.pct >= 0.6, 'after day 1 most questions about a sound are about a stop sound: ' + pc(later.pct));
assert.ok(later.per >= 3 && withAdult.per >= 3, 'one stop sound is asked at least three times as often as one other sound: ' + later.per.toFixed(1));
assert.ok(later.pct > day1.pct + 0.1, 'clearly more than on day 1');
STOPS.forEach(k => assert.ok(later.n[k] / later.all > (later.all - later.pct * later.all) / later.all / (Object.keys(later.n).length - STOPS.length), k + ' is asked more often than the other sounds are on average'));
/* said aloud, the stop sounds lead too: the sounds she is asked to SAY */
const saidStops = share({ easy: false, adult: true }, ['say_first', 'say_letter', 'say_last']);
assert.ok(saidStops.pct >= 0.6 && saidStops.per >= 3, 'the sounds to say: ' + pc(saidStops.pct));

const lessons = T.steps.map((s, i) => [`new_tr_words_${i + 1}`, s[0] + (/[?!]$/.test(s[0]) ? ' ' : '! ') + s[1]]);
const perWeek = T.steps.map(s => s[3].reduce((a, d) => a + d.reduce((b, x) => b + x[3], 0), 0));
console.log(`words: ${skillIds.length} skills, ${T.steps.length} weeks, ${perWeek.reduce((a, b) => a + b, 0)} questions (${Math.min(...perWeek)} to ${Math.max(...perWeek)} a week)`);
console.log(`new lines: ${Object.keys(NEW).length} (${noClip.length} words, ${Object.keys(NEW).length - noClip.length} question lines), ${lessons.length} lesson lines; not recorded yet: ${Object.keys(NEW).filter(k => !recorded('new_am_words_' + k)).length + lessons.filter(l => !recorded(l[0])).length}`);
console.log(`said aloud with a grown-up: ${spoken} of ${asked} questions on ${sayDays.size} of ${T.steps.length * 5} days; without one: 0`);
console.log(`stop sounds (b d g p t k), share of the questions about one sound: day 1 of a week ${pc(day1.pct)}, later days ${pc(later.pct)} (with a grown-up ${pc(withAdult.pct)}); one stop sound is asked ${later.per.toFixed(1)} times as often as one other sound (day 1: ${day1.per.toFixed(1)}); of the sounds to say ${pc(saidStops.pct)}`);
console.log('smallest pools: ' + Object.entries(pool).sort((a, b) => a[1].size - b[1].size).slice(0, 6).map(([k, v]) => `${k} ${v.size}`).join(', '));
/* the sorts by sound or letter: after day 1, more of their bins are stop sounds */
const binShare = (k, easy) => { let n = 0, st = 0; for (let i = 0; i < 1500; i++) { const it = G.make(lv, ctx(k, { easy })); it.m.pair.forEach(x => { n++; if (STOPS.includes(snd(x))) st++; }); } return st / n; };
const sortStops = ['fs_sort', 'lt_bin', 'end_sort', 'cap_sort'].map(k => { const a = binShare(k, true), b = binShare(k, false); assert.ok(b > a + 0.05 && b >= 0.6, k + ': stop sounds after day 1 ' + pc(b) + ' (day 1 ' + pc(a) + ')'); return k + ' ' + pc(a) + ' to ' + pc(b); });
console.log('sorting bins that are stop sounds, day 1 to later days: ' + sortStops.join(', '));
const hxN = Object.keys(HX), hxDays = T.steps.reduce((a, s) => a + s[3].filter(d => d.some(st => st[2].some(k => HX[k]))).length, 0);
console.log(`hands-on: ${hxN.filter(k => HX[k] === 'sort').length} sorting, ${hxN.filter(k => HX[k] === 'order').length} putting in order, on ${hxDays} of ${T.steps.length * 5} days; each played here`);
console.log(`pictures waiting for their painting (listed in tools/map-art/words.json): ${waiting.size}${waiting.size ? ' (' + [...waiting].sort().join(' ') + ')' : ''}`);
if (skipped.length) console.log('other trails skipped (they did not load): ' + skipped.join(', '));
console.log('t-map-words: ok');

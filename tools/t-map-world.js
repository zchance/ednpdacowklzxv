/* Discover the World (js/map/world.js, game amd): the 24 weeks, then thousands of questions of every skill, easy and hard,
   including the hands-on ones (sort into places, put in order), which are also played through here.
   The right answer is worked out HERE from this file's own tables (what each picture is, who is whose baby, who lives where, what is
   fair to wear in which weather...), not taken from the card's ok flag; a wrong card must never be a fair answer too.
   Run: node tools/t-map-world.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path'), vm = require('vm');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map');
const src = fs.readFileSync(path.join(root, 'games', 'js', 'map', 'world.js'), 'utf8');
if (!kit.games.amd) vm.runInNewContext(src, { window: { LG } }, { filename: 'js/map/world.js' });   // until index.html lists the file, load it here after the others
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const ws = s => s.split(' ').filter(Boolean);
const T = LG.mapTrails.world, G = kit.games.amd, lv = 'K', NEW = G.newLines, SKILLS = G.skills[lv].map(s => s.id);
assert.ok(T && G, 'the trail and its game');

/* ---------- 0. the file itself ---------- */
assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(src), 'no place names');
assert.ok(!/kit\.(games|start)|LG\.games/.test(src), 'world.js never calls into another game');
const artFiles = fs.readdirSync(path.join(__dirname, 'map-art')).filter(f => f.endsWith('.json'));
const listed = new Set([].concat(...artFiles.map(f => Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', f), 'utf8'))).filter(k => !k.startsWith('_')))));
/* a picture that is listed for painting but has no file yet is waiting for the painter (counted, not a failure); anything not listed fails */
const waiting = new Set(), painted = (id, where) => { assert.ok(listed.has(id), where + ': ' + id + ' is in a picture list (tools/map-art)'); if (!have(id)) waiting.add(id); return true; };
const LESSONS12 = '9nikey';   // fingerprint of the twelve recorded titles and texts

/* ---------- 1. the weeks ---------- */
assert.strictEqual(T.id, 'world'); assert.strictEqual(T.name, 'Discover the World'); assert.strictEqual(T.col, '#3fc46a'); assert.ok(have(T.icon));
assert.strictEqual(T.steps.length, 24); assert.strictEqual(T.lands.length, 6); assert.strictEqual(T.per, 4); assert.strictEqual(T.lands.length * T.per, T.steps.length, 'lands times weeks');
const REVIEW = [11, 23];   // the two big reviews may bring everything back from day 3
/* the first twelve weeks were recorded: their titles and texts never change */
const fp = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; return h.toString(36); };
T.steps.slice(0, 12).forEach((st, w) => assert.ok(LG.audioPack['new_tr_world_' + (w + 1)], `week ${w + 1}: the lesson line is recorded`));
assert.strictEqual(fp(T.steps.slice(0, 12).map(([title, text]) => title + '|' + text).join('#')), LESSONS12, 'the twelve recorded lesson lines are unchanged');
Object.values(T.kinds).forEach(k => assert.ok(k[0] && k[1] && have(k[2]), 'kind picture ' + k[2]));
/* how many different questions a skill has (its pool), found by asking very often */
const POOL = {};
for (const sk of SKILLS) { const keys = new Set(); for (let i = 0; i < 1500; i++) keys.add(G.make(lv, ctx(sk)).key); POOL[sk] = keys.size; }
const firstWeek = {}, DAYS = ['Learn it', 'Practise', 'A new way', 'Mix it up', 'Show what you know'];
T.steps.forEach(([title, text, pic, days], w) => {
  const where = `week ${w + 1}`;
  assert.ok(title && text && typeof pic === 'string' && painted(pic, where), where + ': title, text and a picture');
  assert.ok((title + '! ' + text).length <= 170, where + ': the lesson line is short enough to say');
  assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(title + text));
  assert.ok(Array.isArray(days) && days.length === 5, where + ': five days');
  days.forEach((stops, d) => stops.forEach(st => st[2].forEach(s => { if (!(s in firstWeek)) firstWeek[s] = w; })));
  const own = Object.keys(firstWeek).filter(s => firstWeek[s] === w);
  assert.ok(own.length >= 3, `${where}: at least three skills of its own (${own.join(', ')})`);
  let weekQ = 0;
  days.forEach((stops, d) => {
    const at = `${where} day ${d + 1} (${DAYS[d]})`;
    assert.ok(Array.isArray(stops) && stops.length >= 2 && stops.length <= 3, at + ': two or three stops');
    const n = stops.reduce((s, x) => s + x[3], 0); weekQ += n; assert.ok(n >= 10 && n <= 14, at + ': 10 to 14 questions (' + n + ')');
    const used = new Set();
    stops.forEach(([g, l, ss, q, kind]) => {
      assert.strictEqual(g, 'amd', at + ': only its own questions'); assert.strictEqual(l, lv); assert.ok(T.kinds[kind], at + ': kind ' + kind); assert.ok(ss.length && q >= 2, at);
      ss.forEach((s, i) => { assert.ok(SKILLS.includes(s), at + ': skill ' + s); used.add(s);
        const mine = Array.from({ length: q }, (_, j) => ss[j % ss.length]).filter(x => x === s).length;   // the kit gives the skills of a stop their turns one after the other
        assert.ok(mine >= 1 && mine <= POOL[s], `${at}: ${s} is asked ${mine} times but has only ${POOL[s]} different questions`); });
      /* played as the kit plays it (the last six questions are remembered): no question twice in a stop */
      for (let r = 0; r < 40; r++) { const recent = [], seen = new Set(); for (let j = 0; j < q; j++) { const it = G.make(lv, ctx(ss[j % ss.length], { recent, idx: j })); assert.ok(!seen.has(it.key), `${at}: ${it.key} comes twice in one stop`); seen.add(it.key); recent.push(it.key); if (recent.length > 6) recent.shift(); } }
    });
    const early = [...used].filter(s => firstWeek[s] < w), mineNow = [...used].filter(s => firstWeek[s] === w);
    assert.ok(mineNow.length >= 1, at + ': this week\'s idea is practised');
    if (d < 3 && !(REVIEW.includes(w) && d === 2)) assert.strictEqual(early.length, 0, at + ': days 1 to 3 are about this week only (' + early.join(', ') + ')');   // a big review may bring everything back from day 3
    if (d >= 3 && w > 0) assert.ok(early.length >= 1, at + ': days 4 and 5 bring back earlier weeks');
  });
  assert.ok(new Set([].concat(...days.slice(0, 3).map(st => [].concat(...st.map(x => x[2]))))).size >= 3, where + ': three ways of asking by day 3');
  assert.ok(weekQ >= 50 && weekQ <= 70, where + ': 50 to 70 questions (' + weekQ + ')');
  assert.ok(new Set(days[2].flatMap(st => st[2])).size && days[2].flatMap(st => st[2]).some(s => !days[0].flatMap(st => st[2]).includes(s)), where + ': day 3 asks in a new way');
});
SKILLS.forEach(s => assert.ok(s in firstWeek, `skill ${s} is used by a week`));
/* every week from 13 on has a hands-on question of its own; the hands-on skills are met in days 1 to 3 of their week or brought in on days 2 to 5 of weeks 1 to 12 */
const HANDS = SKILLS.filter(s => /^(sort_|ord_)/.test(s) || s === 'rv2_sort');
T.steps.forEach((st, w) => { if (w >= 12) assert.ok(HANDS.some(s => firstWeek[s] === w), `week ${w + 1}: a hands-on question of its own`); });
T.steps.slice(0, 12).forEach((st, w) => assert.ok(!st[3][0].some(x => x[2].some(k => HANDS.includes(k))), `week ${w + 1}: day 1 is as it was; the hands-on questions come on days 2 to 5`));

/* ---------- 2. this file's own facts ---------- */
const ATTR = {}; const tag = (ids, a) => ws(ids).forEach(id => { ATTR[id] = (ATTR[id] || []).concat(ws(a)); });
tag('d_cow d_horse d_sheep w_goat', 'living animal farm dry nofly grown'); tag('w_pig', 'living animal farm dry nofly'); tag('w_hen', 'living animal farm grown'); tag('d_chick', 'living animal farm baby');
tag('d_giraffe w_lion', 'living animal wild notfarm dry nofly grown'); tag('d_monkey', 'living animal wild notfarm dry nofly'); tag('w_bear', 'living animal wild notfarm nofly'); tag('w_fox', 'living animal wild'); tag('w_snake', 'living animal wild nofly');
tag('d_whale', 'living animal notfarm water nofly grown'); tag('d_dolphin d_crab', 'living animal notfarm water nofly'); tag('m_fish', 'living animal water');
tag('d_eagle', 'living animal dry fly grown'); tag('m_bird m_butterfly', 'living animal dry fly'); tag('w_dog m_frog', 'living animal nofly'); tag('w_cat', 'living animal dry nofly'); tag('m_duck m_bunny', 'living animal'); tag('d_calf d_lamb d_puppy', 'living animal baby');
tag('m_tree m_flower d_sprout d_plant', 'living plant');
tag('m_ball m_cup m_block m_box m_can w_key w_chair w_spoon w_bell w_bed w_kite w_boat d_radio d_bottle', 'thing'); tag('w_sock w_cap', 'thing wear');
tag('d_sunhat d_boots d_raincoat d_scarf d_sunglasses w_coat', 'wear'); tag('d_eye d_ear d_nose d_mouth d_hand', 'body'); tag('d_kennel w_nest d_barn d_beehive', 'home');
const BORDER = ws('m_apple w_egg m_shell m_leaf d_feather w_log m_acorn m_carrot m_balloon m_teddy');   // never in a living / non-living question
/* weeks 13 to 24, written out by hand */
tag('w_dog w_cat w_bear w_lion d_monkey m_bunny w_fox w_mouse d_puppy', 'fur'); tag('m_bird w_hen d_eagle d_chick m_duck', 'feathers'); tag('m_fish w_snake', 'scales');
tag('d_cow d_horse d_sheep w_goat w_pig w_dog w_cat w_bear w_lion d_monkey m_bunny w_fox w_mouse d_puppy d_calf d_lamb d_giraffe d_whale d_dolphin', 'mammal');
tag('m_apple m_banana m_strawberry m_orange m_carrot h_broccoli h_tomato h_peas w_pear', 'pfood food'); tag('w_egg h_milk h_cheese d_honey', 'afood food');
tag('w_chair w_log w_bat w_boat', 'wood'); tag('w_spoon w_key w_lock w_pan w_bell w_ring', 'metal'); tag('w_jar d_perfume w_jam', 'glass'); tag('w_sock d_scarf w_cap w_quilt h_towel d_mittens', 'cloth');
tag('w_boat w_log d_feather m_leaf d_rubberduck m_apple', 'floats'); tag('w_key w_spoon w_lock w_ring d_rock', 'sinks');
tag('w_sun d_lamp d_flashlight h_candle', 'light'); tag('m_ball w_chair m_block w_key w_spoon m_cup w_sock m_box w_bed', 'nolight');
tag('h_doctor h_firefighter d_farmer h_police', 'helper'); tag('d_car d_bus d_train d_firetruck d_policecar d_tractor', 'land vehicle'); tag('w_boat d_ship', 'onwater vehicle'); tag('d_plane d_helicopter d_hotair', 'sky vehicle');
tag('d_newspaper d_paperbag m_box', 'paper'); tag('d_bottle m_can h_soda', 'bottlecan');
tag('w_sun h_candle h_kettle h_stove', 'hot'); tag('d_icecream w_igloo d_icecube d_snowman', 'cold'); tag('d_icecube d_icecream d_snowman', 'melts'); tag('w_key w_spoon m_block w_chair w_lock m_cup', 'nomelt');
/* the places of the sorts: what belongs in each one */
const SUNWEAR = ws('d_sunhat w_hat d_sandals'), SNOWWEAR = ws('d_scarf w_coat d_mittens'), HEARS = ws('d_radio w_bell a_drum a_trumpet a_whistle'), SMELLS = ws('d_perfume m_flower h_soap');
const DOCTOR = ws('d_stethoscope h_firstaid h_medicine'), FARMER = ws('d_tractor d_cow w_pig d_sheep w_hen w_goat');
const PLACE = { living: id => is(id, 'living'), notliving: id => is(id, 'thing'), farm: id => is(id, 'farm'), wild: id => is(id, 'wild'), fly: id => is(id, 'fly'), nofly: id => is(id, 'nofly'),
  baby: id => is(id, 'baby'), grown: id => is(id, 'grown'), sunwear: id => SUNWEAR.includes(id), snowwear: id => SNOWWEAR.includes(id), hear: id => HEARS.includes(id), smell: id => SMELLS.includes(id),
  plantfood: id => is(id, 'pfood'), animalfood: id => is(id, 'afood'), fur: id => is(id, 'fur'), feathers: id => is(id, 'feathers'), wood: id => is(id, 'wood'), metal: id => is(id, 'metal'), glass: id => is(id, 'glass'), cloth: id => is(id, 'cloth'),
  float: id => is(id, 'floats'), sink: id => is(id, 'sinks'), light: id => is(id, 'light'), nolight: id => is(id, 'nolight'), doctor: id => DOCTOR.includes(id), farmer: id => FARMER.includes(id),
  land: id => is(id, 'land'), water: id => is(id, 'onwater'), sky: id => is(id, 'sky'), paper: id => is(id, 'paper'), bottlecan: id => is(id, 'bottlecan'), hot: id => is(id, 'hot'), cold: id => is(id, 'cold') };
/* the orders: what comes when (a card's rank), and which cards belong to one story */
const RANK = { ord_size: ws('w_mouse w_cat d_sheep d_horse d_giraffe d_whale'), ord_day: ws('ds_morning ds_day ds_night'), ord_sea: ws('ds_spring ds_summer ds_fall ds_winter') };
const STORY = [ws('d_seed d_sprout d_plant'), ws('d_seed d_sprout m_flower'), ws('m_acorn d_sprout m_tree'), ws('w_egg d_chick w_hen'), ws('m_caterpillar d_chrysalis m_butterfly')];
const FROMFACT = { w_egg: ['w_hen', ws('w_hen m_duck m_bird d_eagle m_fish w_snake m_frog')], h_milk: ['d_cow', null], h_cheese: ['d_cow', ws('d_cow w_goat d_sheep')], d_honey: ['d_beehive', ['d_beehive']] };
const NEXT = { w_egg: ['d_chick', ws('d_chick w_hen m_duck m_bird')], d_chick: ['w_hen', ['w_hen']], m_caterpillar: ['m_butterfly', ws('m_butterfly d_chrysalis')], d_chrysalis: ['m_butterfly', ['m_butterfly']] };
const BEFORE = { d_chick: ['w_egg', ['w_egg']], m_butterfly: ['m_caterpillar', ws('m_caterpillar d_chrysalis w_egg')], w_hen: ['d_chick', ws('d_chick w_egg')], d_chrysalis: ['m_caterpillar', ['m_caterpillar']] };
const SEASONS = ['spring', 'summer', 'fall', 'winter'];
const SEAFACT = { 'leaves change color': ['fall', ['fall']], 'flowers bloom': ['spring', ws('spring summer fall')], hottest: ['summer', ['summer']], coldest: ['winter', ['winter']], snowman: ['winter', ws('winter fall spring')] };
const SEAWEARS = { summer: [ws('d_sunhat d_sandals'), ws('d_sunhat d_sandals d_sunglasses w_cap w_hat')], winter: [ws('d_scarf w_coat d_mittens'), ws('d_scarf w_coat d_mittens d_boots w_cap w_sock')] };
const JOBFACT = { 'puts out fires': 'h_firefighter', 'sick people': 'h_doctor', 'grows food': 'd_farmer', 'police car': 'h_police' }, TOOLFACT = { d_stethoscope: 'h_doctor', d_firetruck: 'h_firefighter', d_tractor: 'd_farmer', d_policecar: 'h_police' };
const RECFACT = { 'Can we use an old box again?': true, 'Can we use an empty jar again?': true, 'Can old paper be made into new paper?': true, 'Can old cans be made into new cans?': true, 'Can old bottles be made into new things?': true,
  'Do we turn off the light when we leave the room?': true, 'Is it good to leave the light on all day?': false, 'Is it okay to leave a bottle on the ground?': false, 'Is it okay to throw a can on the grass?': false };
const GOES2 = { m_caterpillar: ['m_butterfly', ws('m_butterfly d_chrysalis')], w_egg: ['d_chick', ws('d_chick w_hen m_bird m_duck')], d_stethoscope: ['h_doctor', ['h_doctor']], d_firetruck: ['h_firefighter', ['h_firefighter']],
  d_tractor: ['d_farmer', ['d_farmer']], h_milk: ['d_cow', ws('d_cow w_goat d_sheep')], d_honey: ['d_beehive', ['d_beehive']], ds_winter: ['d_snowman', ws('d_snowman d_scarf w_coat d_mittens d_boots')], ds_summer: ['d_sunhat', ws('d_sunhat d_sandals d_sunglasses w_hat w_cap')] };
const KIND2 = ['vehicle', 'pfood', 'metal', 'cloth', 'light', 'helper'];
const is = (id, a) => (ATTR[id] || []).includes(a);
const BABYOF = { d_cow: 'd_calf', d_sheep: 'd_lamb', w_dog: 'd_puppy', w_hen: 'd_chick' }, MOMOF = { d_calf: 'd_cow', d_lamb: 'd_sheep', d_puppy: 'w_dog', d_chick: 'w_hen' };
const LIVES = { w_dog: 'd_kennel', m_bird: 'w_nest', d_cow: 'd_barn', d_horse: 'd_barn', m_fish: 'd_pond', m_frog: 'd_pond', m_duck: 'd_pond' };
/* homes an animal could fairly be said to live in (never offered as a wrong card), and animals that could fairly live in a home */
const FAIRHOME = { w_dog: ws('d_kennel d_barn w_house'), m_bird: ws('w_nest d_barn d_pond m_tree'), d_cow: ['d_barn'], d_horse: ['d_barn'], m_fish: ['d_pond'], m_frog: ['d_pond'], m_duck: ws('d_pond w_nest d_barn') };
const FAIRIN = { d_kennel: ws('w_dog d_puppy w_cat w_fox w_mouse'), w_nest: ws('m_bird w_hen d_chick d_eagle m_duck w_mouse w_snake'), d_barn: ws('d_cow d_horse d_sheep w_pig w_goat w_hen d_chick d_calf d_lamb w_dog w_cat w_mouse m_bird m_duck d_puppy'), d_pond: ws('m_fish m_frog m_duck m_bird w_snake d_crab d_whale d_dolphin') };
const WEARS = { sunny: ws('d_sunhat d_sunglasses'), rainy: ws('d_raincoat d_boots w_umbrella'), snowy: ws('d_scarf w_coat') };
const FAIRWEAR = { sunny: ws('d_sunhat d_sunglasses w_umbrella w_cap w_hat'), rainy: ws('d_raincoat d_boots w_umbrella w_coat d_scarf'), snowy: ws('d_scarf w_coat d_boots d_sunglasses d_raincoat') };
const WXFACT = { cold: ['snowy', ws('snowy rainy')], puddles: ['rainy', ['rainy']], snowman: ['snowy', ['snowy']], 'shine bright': ['sunny', ['sunny']], 'dark clouds': ['rainy', ws('rainy snowy')] };
const DNFACT = { dark: 'night', light: 'day', 'go to bed': 'night', 'wake up': 'day', stars: 'night', 'sun shine': 'day' };
const PART = { see: 'd_eye', hear: 'd_ear', smell: 'd_nose', taste: 'd_mouth', touch: 'd_hand' };
const FAIRPART = { see: ['d_eye'], hear: ['d_ear'], smell: ws('d_nose d_mouth'), taste: ws('d_mouth d_nose'), touch: ws('d_hand d_nose d_mouth') };
const NOTICE = { d_rainbow: 'see', d_radio: 'hear', d_perfume: 'smell', m_flower: 'smell', d_lemon: 'taste', d_icecream: 'taste', d_pillow: 'touch', d_feather: 'touch' };
const CAN = { smell: [ws('d_perfume m_flower'), ws('d_perfume m_flower d_lemon d_icecream')], hear: [['d_radio'], ws('d_radio w_bell')], taste: [ws('d_lemon d_icecream'), ws('d_lemon d_icecream')], soft: [ws('d_pillow d_feather'), ws('d_pillow d_feather m_flower d_icecream w_sock d_scarf')] };
const CAREFACT = { 'Is this park clean?': p => p === 'ds_clean', 'Does litter go in the trash can?': () => true, 'Is it okay to drop litter on the ground?': () => false, 'Do we turn off the water when we are done?': () => true,
  'Is it good to leave the water running?': () => false, 'Do we take care of plants?': () => true, 'Are we gentle with animals?': () => true, 'Do we throw litter in the pond?': () => false };
const GOES = { d_calf: ['d_cow', ['d_cow']], d_lamb: ['d_sheep', ws('d_sheep w_goat')], d_puppy: ['w_dog', ws('w_dog d_kennel')], d_chick: ['w_hen', ws('w_hen w_nest m_bird')], w_nest: ['m_bird', ws('m_bird w_hen d_chick d_eagle m_duck')], d_kennel: ['w_dog', ws('w_dog d_puppy')],
  ds_rainy: ['d_raincoat', FAIRWEAR.rainy], ds_snowy: ['d_scarf', FAIRWEAR.snowy], ds_sunny: ['d_sunhat', FAIRWEAR.sunny], ds_night: ['w_moon', ws('w_moon m_star w_bed')], d_ear: ['d_radio', ws('d_radio w_bell')], d_nose: ['d_perfume', ws('d_perfume m_flower d_lemon d_icecream')],
  d_mouth: ['d_icecream', ws('d_icecream d_lemon w_spoon m_cup')], d_sprout: ['d_wateringcan', ws('d_wateringcan w_sun d_plant m_tree m_flower')], d_bottle: ['d_bin', ws('d_bin m_cup m_box')] };
/* the names a parent would use, for the pictures where a wrong word would be easy to write */
const NAMED = { d_kennel: 'doghouse', d_bin: 'trash can', d_tap: 'faucet', m_bunny: 'rabbit', d_sunhat: 'sun hat', d_icecream: 'ice cream', d_wateringcan: 'watering can', w_coat: 'coat', d_calf: 'calf', d_lamb: 'lamb', d_puppy: 'puppy', d_chick: 'chick', ds_rainy: 'rainy', ds_snowy: 'snowy', ds_sunny: 'sunny' };
const SAMENAME = [ws('w_hen d_chick'), ws('d_sheep w_goat d_lamb'), ws('d_cow d_calf'), ws('w_fox w_dog d_puppy'), ws('d_raincoat w_coat'), ws('d_bin m_can'), ws('d_bottle d_perfume'), ws('d_plant d_sprout'), ws('w_cat m_cat')];   // too alike for "Tap the ..."
const wxIn = t => ['sunny', 'rainy', 'snowy'].filter(w => t.includes(w)), sceneW = id => id.replace('ds_', '');

/* each skill: (question) => [card => is this card right?, card => could this card fairly be right?]. it.q = the spoken question, it.st = the pictures above the cards */
const one = (right, fair) => [right, fair || right];
const group = (a, wrongA) => it => { it.cards.filter(c => !c.ok).forEach(c => assert.ok(is(c.id, wrongA), `${it.key}: ${c.id} is clearly not it`)); return one(c => is(c.id, a)); };
const yn = truth => it => { const t = truth(it); assert.ok(t === true || t === false, it.key + ': a clear yes or no'); return one(c => c.id === (t ? 'yes' : 'no')); };
const flag = (yes, no) => it => { const p = it.st[0]; assert.strictEqual(it.st.length, 1); assert.ok(is(p, yes) !== is(p, no), `${it.key}: ${p} is clearly one or the other`); return is(p, yes); };
const senseOf = (it, list) => { const s = list.filter(x => new RegExp('\\b' + x + '\\b').test(it.q)); assert.strictEqual(s.length, 1, it.key + ': one sense in the question'); return s[0]; };
const named = it => { const word = it.prompt[1].t; assert.strictEqual(it.prompt[0].t, 'Tap the'); const ok = it.cards.find(c => c.ok);
  it.cards.forEach(c => { assert.ok(!c.hear, it.key + ': the card does not say its own name'); if (!c.ok) assert.ok(!SAMENAME.some(g => g.includes(c.id) && g.includes(ok.id)), `${it.key}: ${c.id} is too like ${ok.id}`); });
  return one(c => c.label === word); };
const VERIFY = {
  liv_find: group('living', 'thing'), liv_grow: group('living', 'thing'), liv_not: group('thing', 'living'), liv_yn: yn(flag('living', 'thing')),
  nm_animal: named, nm_baby: named, nm_home: named, nm_wear: named, nm_body: named, nm_care: named,
  farm_find: group('farm', 'notfarm'), wild_find: group('wild', 'farm'), farm_yn: yn(flag('farm', 'notfarm')),
  water_find: group('water', 'dry'), fly_find: group('fly', 'nofly'), water_yn: yn(flag('water', 'dry')), fly_yn: yn(flag('fly', 'nofly')), water_odd: group('dry', 'water'),
  baby_of: it => { const b = BABYOF[it.st[0]]; assert.ok(b && it.st.length === 1, it.key); return one(c => c.id === b); },
  mom_of: it => { const m = MOMOF[it.st[0]]; assert.ok(m && it.st.length === 1, it.key); return one(c => c.id === m); },
  baby_find: group('baby', 'grown'),
  pair_yn: yn(it => { assert.ok(BABYOF[it.st[0]] && MOMOF[it.st[1]], it.key + ': a mother and a baby are shown'); return BABYOF[it.st[0]] === it.st[1]; }),
  home_of: it => { const a = it.st[0]; assert.ok(LIVES[a], it.key); return one(c => c.id === LIVES[a], c => FAIRHOME[a].includes(c.id)); },
  who_lives: it => { const hm = it.st[0]; assert.ok(FAIRIN[hm], it.key); return one(c => LIVES[c.id] === hm, c => FAIRIN[hm].includes(c.id)); },
  home_yn: yn(it => { const [a, hm] = it.st; assert.ok(LIVES[a] && it.st.length === 2, it.key); if (LIVES[a] === hm) return true; assert.ok(!(FAIRHOME[a] || []).includes(hm) && !(FAIRIN[hm] || []).includes(a), `${it.key}: clearly not its home`); return false; }),
  plant_find: it => { it.cards.filter(c => !c.ok).forEach(c => assert.ok(is(c.id, 'animal') || is(c.id, 'thing'), it.key + ': ' + c.id)); return one(c => is(c.id, 'plant')); },
  plant_yn: yn(it => { const p = it.st[0]; assert.ok(is(p, 'plant') || is(p, 'animal') || is(p, 'thing'), it.key); return is(p, 'plant'); }),
  plant_need: it => { it.cards.filter(c => !c.ok).forEach(c => assert.ok(is(c.id, 'thing'), it.key + ': ' + c.id)); return one(c => ['d_wateringcan', 'w_sun'].includes(c.id), c => ['d_wateringcan', 'w_sun', 'ds_rainy', 'ds_sunny'].includes(c.id)); },
  need_yn: yn(it => { const p = it.st[0]; if (['d_wateringcan', 'w_sun'].includes(p)) return true; assert.ok(is(p, 'thing'), it.key + ': ' + p); return false; }),
  plant_size: it => { it.cards.forEach(c => assert.ok(is(c.id, 'plant'), it.key)); if (/baby plant/.test(it.q)) { assert.ok(!it.cards.some(c => c.id === 'd_plant'), it.key + ': the small pot plant is too like a sprout'); return one(c => c.id === 'd_sprout'); } assert.ok(/biggest/.test(it.q)); return one(c => c.id === 'm_tree'); },
  grow_into: it => { assert.strictEqual(it.st.join(), 'd_sprout'); return one(c => is(c.id, 'plant') && c.id !== 'd_sprout', c => is(c.id, 'plant')); },
  wx_name: it => { const w = wxIn(it.q); assert.strictEqual(w.length, 1, it.key); assert.ok(!it.cards.some(c => c.id === 'ds_day'), it.key + ': the sunny house is not offered against a sunny day'); return one(c => c.id === 'ds_' + w[0]); },
  wx_yn: yn(it => { const w = wxIn(it.q); assert.strictEqual(w.length, 1, it.key); assert.ok(/^ds_(sunny|rainy|snowy)$/.test(it.st[0])); return it.st[0] === 'ds_' + w[0]; }),
  wx_not: it => { it.cards.filter(c => !c.ok).forEach(c => assert.ok(['ds_sunny', 'ds_day'].includes(c.id), it.key + ': the others are sunny')); assert.ok(/not sunny/.test(it.q)); return one(c => ['ds_rainy', 'ds_snowy'].includes(c.id)); },
  wx_clue: it => { const f = Object.keys(WXFACT).filter(k => it.q.includes(k)); assert.strictEqual(f.length, 1, it.key + ': a known clue'); return one(c => c.id === 'ds_' + WXFACT[f[0]][0], c => WXFACT[f[0]][1].includes(sceneW(c.id))); },
  wear_for: it => { const w = sceneW(it.st[0]); assert.ok(WEARS[w], it.key); return one(c => WEARS[w].includes(c.id), c => FAIRWEAR[w].includes(c.id)); },
  wear_when: it => { const p = it.st[0]; assert.ok(p !== 'w_umbrella', it.key + ': an umbrella is not worn'); return one(c => (WEARS[sceneW(c.id)] || []).includes(p), c => (FAIRWEAR[sceneW(c.id)] || []).includes(p)); },
  wear_yn: yn(it => { const w = sceneW(it.st[0]), p = it.st[1]; assert.ok(WEARS[w] && is(p, 'wear'), it.key); if (WEARS[w].includes(p) || (w === 'snowy' && p === 'd_boots')) return true; assert.ok(!FAIRWEAR[w].includes(p), `${it.key}: clearly wrong for the weather`); return false; }),
  dn_which: it => { const d = /night/.test(it.q) ? 'night' : 'day'; assert.ok(/Which one is (day|night)\?/.test(it.q)); return one(c => c.id === 'ds_' + d); },
  dn_sky: it => { const d = it.st[0]; assert.ok(d === 'ds_day' || d === 'ds_night', it.key); return d === 'ds_day' ? one(c => c.id === 'w_sun') : one(c => ['w_moon', 'm_star'].includes(c.id)); },
  dn_yn: yn(it => { const p = it.st[0]; if (/Is it day\?/.test(it.q)) return p === 'ds_day' ? true : p === 'ds_night' ? false : null; if (/Is it night\?/.test(it.q)) return p === 'ds_night' ? true : p === 'ds_day' ? false : null;
    assert.ok(/night sky/.test(it.q)); return ['w_moon', 'm_star'].includes(p) ? true : p === 'w_sun' ? false : null; }),
  dn_do: it => { const f = Object.keys(DNFACT).filter(k => it.q.includes(k)); assert.strictEqual(f.length, 1, it.key + ': a known fact (' + it.q + ')'); return one(c => c.id === 'ds_' + DNFACT[f[0]]); },
  sense_part: it => { const s = senseOf(it, Object.keys(PART)); return one(c => c.id === PART[s], c => FAIRPART[s].includes(c.id)); },
  sense_thing: it => { const s = senseOf(it, Object.keys(PART)); assert.strictEqual(NOTICE[it.st[0]], s, it.key + ': the question fits the thing'); return one(c => c.id === PART[s], c => FAIRPART[s].includes(c.id)); },
  sense_use: it => { const s = senseOf(it, Object.keys(CAN)); return one(c => CAN[s][0].includes(c.id), c => CAN[s][1].includes(c.id)); },
  sense_yn: yn(it => { const s = senseOf(it, Object.keys(PART)), p = it.st[0]; assert.ok(is(p, 'body'), it.key); if (PART[s] === p) return true; assert.ok(!FAIRPART[s].includes(p), `${it.key}: clearly not`); return false; }),
  care_which: it => one(c => c.id === (/clean/.test(it.q) ? 'ds_clean' : 'ds_litter')),
  care_do: it => { if (/turn off/.test(it.q)) return one(c => c.id === 'd_tap'); assert.ok(/Where does litter go/.test(it.q) && ['d_bottle', 'ds_litter'].includes(it.st[0]), it.key); it.cards.filter(c => !c.ok).forEach(c => assert.ok(ws('d_pond w_nest d_kennel w_bed').includes(c.id), it.key + ': ' + c.id)); return one(c => c.id === 'd_bin'); },
  care_yn: yn(it => { assert.ok(CAREFACT[it.q], it.key + ': a known question (' + it.q + ')'); return CAREFACT[it.q](it.st[0]); }),
  rv_group: it => { const a = /an animal\?/.test(it.q) ? 'animal' : /wear/.test(it.q) ? 'wear' : /body/.test(it.q) ? 'body' : /animal home/.test(it.q) ? 'home' : null; assert.ok(a, it.key);
    const fair = { animal: [], wear: ['w_umbrella'], body: [], home: ws('d_pond w_house m_box w_bed m_tree') }[a]; return one(c => is(c.id, a), c => is(c.id, a) || fair.includes(c.id)); },
  rv_pair: it => { const g = GOES[it.st[0]]; assert.ok(g && it.st.length === 1, it.key); return one(c => c.id === g[0], c => g[1].includes(c.id)); },
  rv_odd: it => { const rest = it.cards.filter(c => !c.ok), ok = it.cards.find(c => c.ok), kinds = ['animal', 'plant', 'wear', 'body', 'home', 'thing'].filter(a => rest.every(c => is(c.id, a)));
    assert.ok(rest.length >= 2 && kinds.length >= 1, it.key + ': the others are one kind of thing'); const k = kinds[0];
    assert.ok(!(is(ok.id, 'living') && rest.every(c => is(c.id, 'living'))), it.key + ': not a plant among animals'); assert.ok(!(k === 'home' && is(ok.id, 'animal')) && !(k === 'animal' && is(ok.id, 'home')), it.key + ': not an animal with homes');
    assert.ok(!(k === 'thing' && is(ok.id, 'wear')) && !(k === 'wear' && is(ok.id, 'thing')), it.key); return one(c => !is(c.id, k)); },
  /* weeks 13 to 24 */
  food_plant: group('pfood', 'afood'), food_animal: group('afood', 'pfood'), food_yn: yn(flag('pfood', 'afood')),
  food_who: it => { const f = FROMFACT[it.st[0]]; assert.ok(f && it.st.length === 1 && /Where does it come from\?/.test(it.q), it.key); return one(c => c.id === f[0], c => (f[1] ? f[1].includes(c.id) : is(c.id, 'mammal'))); },
  nm_cycle: named, nm_job: named, nm_go: named,
  cyc_next: it => { const f = NEXT[it.st[0]]; assert.ok(f && /grow into/.test(it.q), it.key); return one(c => c.id === f[0], c => f[1].includes(c.id)); },
  cyc_from: it => { const f = BEFORE[it.st[0]]; assert.ok(f && /grow from/.test(it.q), it.key); return one(c => c.id === f[0], c => f[1].includes(c.id)); },
  cov_find: it => { const v = ['fur', 'feathers', 'scales'].filter(x => it.q.includes(x)); assert.strictEqual(v.length, 1, it.key); it.cards.forEach(c => assert.strictEqual(['fur', 'feathers', 'scales'].filter(x => is(c.id, x)).length, 1, it.key + ': ' + c.id + ' has one clear covering')); return one(c => is(c.id, v[0])); },
  cov_yn: yn(it => { const v = ['fur', 'feathers'].filter(x => it.q.includes(x)), p = it.st[0]; assert.strictEqual(v.length, 1, it.key); assert.strictEqual(['fur', 'feathers', 'scales'].filter(x => is(p, x)).length, 1, it.key); return is(p, v[0]); }),
  cov_odd: it => { const v = ['fur', 'feathers'].filter(x => it.q.includes('not have ' + x)); assert.strictEqual(v.length, 1, it.key); it.cards.forEach(c => assert.strictEqual(['fur', 'feathers', 'scales'].filter(x => is(c.id, x)).length, 1, it.key)); return one(c => !is(c.id, v[0])); },
  mat_find: it => { const m = ['wood', 'metal', 'glass', 'cloth'].filter(x => it.q.includes('made of ' + x)); assert.strictEqual(m.length, 1, it.key); it.cards.forEach(c => assert.strictEqual(['wood', 'metal', 'glass', 'cloth'].filter(x => is(c.id, x)).length, 1, it.key + ': ' + c.id + ' is made of one clear thing')); return one(c => is(c.id, m[0])); },
  mat_yn: yn(it => { const m = ['wood', 'metal', 'glass', 'cloth'].filter(x => it.q.includes('made of ' + x)), p = it.st[0]; assert.strictEqual(m.length, 1); assert.strictEqual(['wood', 'metal', 'glass', 'cloth'].filter(x => is(p, x)).length, 1, it.key); return is(p, m[0]); }),
  fl_find: group('floats', 'sinks'), sk_find: group('sinks', 'floats'), fl_yn: yn(flag('floats', 'sinks')),
  lt_find: group('light', 'nolight'), lt_yn: yn(flag('light', 'nolight')),
  lt_dark: it => { assert.strictEqual(it.st.join(), 'ds_night'); it.cards.filter(c => !c.ok).forEach(c => assert.ok(is(c.id, 'nolight'), it.key)); return one(c => is(c.id, 'light') && c.id !== 'w_sun'); },
  sea_name: it => { const w = SEASONS.filter(x => it.q.includes('shows ' + x)); assert.strictEqual(w.length, 1, it.key); it.cards.forEach(c => assert.ok(/^ds_(spring|summer|fall|winter)$/.test(c.id), it.key)); return one(c => c.id === 'ds_' + w[0]); },
  sea_clue: it => { const f = Object.keys(SEAFACT).filter(k => it.q.includes(k)); assert.strictEqual(f.length, 1, it.key + ': a known clue (' + it.q + ')'); return one(c => c.id === 'ds_' + SEAFACT[f[0]][0], c => SEAFACT[f[0]][1].includes(sceneW(c.id))); },
  sea_wear: it => { const w = sceneW(it.st[0]); assert.ok(SEAWEARS[w], it.key); return one(c => SEAWEARS[w][0].includes(c.id), c => SEAWEARS[w][1].includes(c.id)); },
  job_who: it => { const f = Object.keys(JOBFACT).filter(k => it.q.includes(k)); assert.strictEqual(f.length, 1, it.key); it.cards.forEach(c => assert.ok(is(c.id, 'helper'), it.key)); return one(c => c.id === JOBFACT[f[0]]); },
  job_tool: it => { const p = it.st[0]; assert.ok(TOOLFACT[p] && /Who uses this\?/.test(it.q), it.key); it.cards.forEach(c => assert.ok(is(c.id, 'helper'), it.key)); return one(c => c.id === TOOLFACT[p]); },
  go_find: it => { const g = /on land/.test(it.q) ? 'land' : /on the water/.test(it.q) ? 'onwater' : /in the sky/.test(it.q) ? 'sky' : null; assert.ok(g, it.key); it.cards.forEach(c => assert.ok(is(c.id, 'vehicle'), it.key)); return one(c => is(c.id, g)); },
  go_yn: yn(it => { const p = it.st[0]; assert.ok(is(p, 'vehicle'), it.key); if (/Can it fly\?/.test(it.q)) return is(p, 'sky'); assert.ok(/go on the water/.test(it.q), it.key); return is(p, 'onwater'); }),
  rec_paper: it => { it.cards.filter(c => !c.ok).forEach(c => assert.ok(is(c.id, 'bottlecan') || is(c.id, 'metal') || is(c.id, 'glass'), it.key + ': ' + c.id)); return one(c => is(c.id, 'paper')); },
  rec_yn: yn(it => { assert.ok(it.q in RECFACT, it.key + ': a known question (' + it.q + ')'); return RECFACT[it.q]; }),
  hot_find: group('hot', 'cold'), cold_find: group('cold', 'hot'), hot_yn: yn(flag('hot', 'cold')),
  melt_find: it => { assert.strictEqual(it.st.join(), 'w_sun'); return group('melts', 'nomelt')(it); },
  rv2_pair: it => { const g = GOES2[it.st[0]]; assert.ok(g && it.st.length === 1, it.key); return one(c => c.id === g[0], c => g[1].includes(c.id)); },
  rv2_odd: it => { const rest = it.cards.filter(c => !c.ok), ok = it.cards.find(c => c.ok), kinds = KIND2.filter(a => rest.every(c => is(c.id, a)));
    assert.ok(rest.length >= 2 && kinds.length === 1, it.key + ': the others are one kind of thing'); const k = kinds[0];
    assert.ok(!(['vehicle', 'light'].includes(k) && is(ok.id, 'metal')) && !(k === 'metal' && (is(ok.id, 'vehicle') || is(ok.id, 'light'))), it.key + ': nothing made of metal against vehicles or lamps');
    return one(c => !is(c.id, k)); },
};
SKILLS.filter(s => !HANDS.includes(s)).forEach(s => assert.ok(VERIFY[s], 'a checker for ' + s));

/* ---------- 3. thousands of questions ---------- */
const said = new Set(), shown = new Set(), keyOk = (x, where) => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); said.add(x.k);
  if (x.k.startsWith('new_am_world_')) assert.strictEqual(NEW[x.k.slice(13)], x.t, where + ': ' + x.k + ' is one of the new lines'); else assert.ok(LG.audioPack[x.k], where + ': ' + x.k + ' is a recorded line'); };
let total = 0, handsPlayed = 0;
const formsUsed = { sort: 0, order: 0, build: 0 };
/* a hands-on question, checked against the tables above and then played: one thing put in a wrong place bounces back, then all go in and it is right once */
function handsCheck(sk, it, where) {
  assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it)); assert.ok(it.hx === 'sort' || it.hx === 'order', where + ': a sort or an order'); formsUsed[it.hx]++;
  assert.ok(it.key.startsWith(sk + ':'), where + ': the key starts with the skill'); assert.ok(it.desc, where + ': a plain description for the report');
  const board = it.board(it); imgs(board).forEach(id => { painted(id, where); shown.add(id); if (/liv/.test(sk) || (it.m.sort || []).includes('living')) assert.ok(!BORDER.includes(id), where + ': nothing borderline in living / non-living'); });
  it.toks.forEach(t => { assert.strictEqual(imgs(t.html).join(), t.id, where + ': a card shows its own picture'); assert.strictEqual(t.fits.length, 1, where + ': one place for each'); });
  let wrongPlace = null;
  if (it.hx === 'sort') {
    assert.ok(it.toks.length >= 4 && it.toks.length <= 6, where + ': 4 to 6 things to sort'); assert.ok(it.zones.length >= 2 && it.zones.length <= 3);
    it.zones.forEach(z => { assert.ok(PLACE[z.id], where + ': a known place ' + z.id); assert.ok(z.hear && z.hear.length, where + ': the place can say its name'); z.hear.forEach(x => keyOk(x, where)); assert.ok(!it.toks.some(t => imgs(z.html).includes(t.id)), where + ': the picture on a place is not also a thing to sort'); });
    it.toks.forEach(t => { const fit = it.zones.filter(z => PLACE[z.id](t.id)).map(z => z.id); assert.deepStrictEqual(fit, [t.fits[0]], `${where}: ${t.id} belongs in ${t.fits[0]} and clearly nowhere else (${fit})`); });
    const t0 = it.toks[0]; wrongPlace = [t0.id, it.zones.find(z => z.id !== t0.fits[0]).id];
  } else {
    const ids = it.zones.map(z => it.toks.find(t => t.fits[0] === z.id).id);
    assert.strictEqual(new Set(ids).size, ids.length, where + ': one card for each place'); assert.ok(it.toks.some((t, j) => t.fits[0] !== it.zones[j].id), where + ': the cards do not start in order');
    if (RANK[sk]) ids.forEach((id, j) => { assert.ok(RANK[sk].includes(id), where + ': ' + id); if (j) assert.ok(RANK[sk].indexOf(ids[j - 1]) < RANK[sk].indexOf(id), `${where}: ${ids[j - 1]} comes before ${id}`); });
    else { const story = STORY.find(st => ids.every(id => st.includes(id))); assert.ok(story, where + ': the cards tell one story: ' + ids); ids.forEach((id, j) => { if (j) assert.ok(story.indexOf(ids[j - 1]) < story.indexOf(id), `${where}: ${ids[j - 1]} comes before ${id}`); }); }
    it.toks.forEach(t => { assert.ok(t.says.length, where + ': a card says its name when it goes in the wrong place'); assert.strictEqual(t.says[0].t, t.label, where + ': the name that is said is the label'); if (NAMED[t.id]) assert.strictEqual(t.label, NAMED[t.id]); });
    const t0 = it.toks[0]; wrongPlace = [t0.id, it.zones.find(z => z.id !== t0.fits[0]).id];
  }
  [it.prompt, it.hint2, it.right().parts].forEach(p => { assert.ok(p.length, where + ': something to say'); p.forEach(x => keyOk(x, where)); }); it.hint3.forEach(x => keyOk(x, where));
  it.toks.forEach(t => { const w = it.wrong(t); assert.strictEqual(w.parts[w.parts.length - 1].k, 'fb_try', where); w.parts.forEach(x => keyOk(x, where)); assert.ok(w.caption, where); });
  assert.ok(it.caption && it.hint2Caption && it.right().caption, where + ': captions'); assert.ok(it.hint2.some(x => x.k === it.prompt[it.prompt.length - 1].k), where + ': the second hint asks again');
  assert.ok(!/undefined|null|\[object/.test([it.caption, it.hint2Caption, it.hint3Caption, it.right().caption, board].join(' ')), where + ': nothing missing in the words');
  /* played: tap to pick, tap to place */
  let rights = 0, wrongs = 0; const api = { sfx() {}, armIdle() {}, right() { rights++; }, wrong() { wrongs++; } };
  it.tap(wrongPlace[0], api); it.tap(wrongPlace[1], api); assert.strictEqual(wrongs, 1, where + ': a wrong place is a wrong tap'); assert.ok(it.left().includes(wrongPlace[0]), where + ': it bounced back');
  it.toks.forEach(t => { it.tap(t.id, api); it.tap(t.fits[0], api); }); assert.strictEqual(it.left().length, 0, where + ': all in place'); assert.strictEqual(rights, 1, where + ': right once, at the end'); assert.strictEqual(wrongs, 1);
  handsPlayed++;
}
for (const sk of SKILLS) for (const easy of [false, true]) for (let i = 0; i < 500; i++) {
  const it = G.make(lv, ctx(sk, { easy })), where = `amd ${it.key}`; total++;
  if (HANDS.includes(sk)) { assert.strictEqual(it.skill, sk); handsCheck(sk, it, where); continue; }
  assert.strictEqual(it.skill, sk); assert.strictEqual(it.key.split(':')[0], sk, where + ': the key starts with the skill'); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it));
  assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 answers');
  const board = it.board ? it.board(it) : '', stage = (/class="aq-stage">(.*?)<\/div>/.exec(board) || [])[1] || '';
  it.st = imgs(stage); it.q = it.prompt.map(x => x.t).join(' ');
  const pics = imgs(board + it.cards.map(c => c.html).join(''));
  pics.forEach(id => { painted(id, where); assert.ok(/^(d|ds|m|w|h|a)_/.test(id), where + ': only single painted objects and scenes'); shown.add(id);
    if (/^liv_/.test(sk)) assert.ok(!BORDER.includes(id), where + ': nothing borderline in living / non-living'); });
  if (it.type === 'find') { it.cards.forEach(c => { assert.strictEqual(imgs(c.html).join(), c.id, where + ': a card shows its own picture'); assert.ok(c.label, where); if (NAMED[c.id]) assert.strictEqual(c.label, NAMED[c.id], where + ': the name of ' + c.id); });
    assert.strictEqual(new Set(it.cards.map(c => c.label)).size, it.cards.length, where + ': no two cards with the same name'); assert.ok(!it.cards.some(c => it.st.includes(c.id)), where + ': the picture above is not also a card'); }
  else { assert.strictEqual(it.type, 'yesno'); assert.strictEqual(it.cards.map(c => c.id).join(), 'yes,no', where); assert.ok(it.st.length >= 1 && it.st.length <= 2, where + ': a picture to look at'); }
  /* the right answer, worked out here */
  const [right, fair] = VERIFY[sk](it), ok = it.cards.find(c => c.ok);
  assert.ok(right(ok), where + ': the card marked right is right (' + ok.id + ')');
  it.cards.filter(c => !c.ok).forEach(c => { assert.ok(!right(c), where + ': ' + c.id + ' would be right too'); assert.ok(!fair(c), where + ': ' + c.id + ' could fairly be right'); });
  /* every line: recorded or new */
  const all = [it.prompt, it.hint2, it.hint3, it.right(ok).parts].concat(it.cards.filter(c => !c.ok).map(c => it.wrong(c).parts), it.cards.filter(c => c.hear).map(c => c.hear));
  all.forEach((p, i) => { assert.ok(Array.isArray(p) && (p.length || i === 2), where + ': something to say'); p.forEach(x => keyOk(x, where)); });   // the third hint may be only the kit's own "This one. Can you tap it?"
  assert.ok(it.caption && it.hint2Caption && it.hint3Caption && it.right(ok).caption, where + ': captions');
  assert.ok(!/undefined|null|\[object/.test([it.caption, it.hint2Caption, it.hint3Caption, it.right(ok).caption, board].concat(it.cards.map(c => c.html + c.label), all.map(p => p.map(x => x.k + x.t).join(' '))).join(' ')), where + ': nothing missing in the words');
  /* hints: the clue or the question again, then the answer is named; a wrong tap is never scolded */
  assert.strictEqual(it.hint2Drop, true); assert.ok(it.hint2.some(x => x.k === it.prompt[it.prompt.length - 1].k), where + ': the second hint asks again');
  if (/^nm_|^rv_/.test(sk)) assert.ok(it.hint3.length, where + ': the third hint names the answer');
  it.cards.filter(c => !c.ok).forEach(c => { const w = it.wrong(c); assert.strictEqual(w.parts[w.parts.length - 1].k, 'fb_try', where + ': a wrong tap ends with "Let\'s try another one."'); if (it.type === 'find' && w.parts.length > 1) assert.strictEqual(w.parts[0].t, c.label, where + ': a wrong tap names what was tapped'); assert.ok(w.caption, where); });
  if (it.type === 'yesno') assert.strictEqual(it.hint3[0].t, ok.id, where + ': the third hint says the answer');
}
/* yes and no both come up in every yes-or-no skill */
for (const sk of SKILLS.filter(s => /_yn$/.test(s))) { const a = new Set(); for (let i = 0; i < 200; i++) a.add(G.make(lv, ctx(sk)).answer); assert.strictEqual(a.size, 2, sk + ': both yes and no'); }
Object.keys(NEW).forEach(k => assert.ok(said.has('new_am_world_' + k), `line ${k} is used`));
Object.keys(NEW).forEach(k => { assert.ok(NEW[k].length <= 90, `line ${k} is short`); assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(NEW[k])); });
assert.ok(kit.games.amd.how[0].k && (LG.audioPack[kit.games.amd.how[0].k] || kit.games.amd.how[0].k.startsWith('new_am_world_')), 'the how-to line is recorded or new');
/* every picture painted for this trail is used */
/* every picture listed for this trail is used (one that is not built yet is waiting for the painter) */
const ownArt = Object.assign({}, ...['world.json', 'world_scenes.json'].map(f => JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', f), 'utf8'))));
Object.keys(ownArt).filter(k => !k.startsWith('_')).forEach(k => { if (!have(k)) waiting.add(k); assert.ok(shown.has(k), k + ' is used by a question'); });
[...waiting].forEach(k => assert.ok(/^ds?_/.test(k) && ownArt[k], k + ': a picture waiting for the painter is one of this trail\'s own new paintings'));
assert.ok(formsUsed.sort > 0 && formsUsed.order > 0, 'sorts and orders are played'); assert.ok(handsPlayed > 1000);

const words = Object.keys(NEW).filter(k => k.startsWith('n_')).length;
assert.ok(Object.keys(NEW).length <= 280, 'at most 280 new lines to record (' + Object.keys(NEW).length + ')');
Object.keys(NEW).forEach(k => assert.ok(NEW[k].length <= 64, `line ${k} stays short: ${NEW[k]}`));
console.log(`t-map-world: ok. ${SKILLS.length} skills, ${total} questions checked, ${Object.values(POOL).reduce((a, b) => a + b, 0)} different questions; new lines: ${Object.keys(NEW).length} (${words} picture names, ${Object.keys(NEW).length - words} question lines) + ${T.steps.length} lesson lines; ${handsPlayed} hands-on questions played (sort ${formsUsed.sort}, order ${formsUsed.order}); ${waiting.size} pictures waiting for painting; weeks: ${T.steps.map(s => s[3].reduce((a, d) => a + d.reduce((b, x) => b + x[3], 0), 0)).join(' ')} questions`);

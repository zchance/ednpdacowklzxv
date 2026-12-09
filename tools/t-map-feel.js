/* Feelings & Friends (js/map/feel.js): 24 weeks of five days.  Run: node tools/t-map-feel.js
   The right answer of every question is worked out HERE, from the pictures on the screen and the lines that are spoken, with this file's own tables
   (which feeling a picture shows, which feelings are too close to tell apart, which pictures are calm, kind, helpers, what the body needs ...): never from the card's ok flag.
   The hands-on questions (sort and order, js/aq.js) are also played to the end here: every token is first put in a wrong place (it must bounce) and then in its own. */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map');
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const G = kit.games.amf, T = LG.mapTrails.feel, lv = 'K', NEW = G.newLines, P = 'new_am_feel_';
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', 'feel.json'), 'utf8'));
/* a picture may come from any trail's list; one that is listed but not painted yet is waiting for the painter (counted, not a failure) */
const listed = {}; fs.readdirSync(path.join(__dirname, 'map-art')).filter(f => f.endsWith('.json')).forEach(f => Object.assign(listed, JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', f), 'utf8'))));
const waiting = new Set(), picOk = (id, where) => { assert.ok(id in listed && !id.startsWith('_'), where + ': ' + id + ' is in a picture list (tools/map-art)'); if (!have(id)) waiting.add(id); };
const clips = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'feel.json'), 'utf8'));
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
assert.ok(G && T, 'the game amf and the trail feel');
const eq = (a, b, m) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), m);   // the game runs in its own realm: compare plain copies


/* ---- this file's own tables ---- */
const FEELS = ['happy', 'sad', 'angry', 'scared', 'surprised', 'tired'];
const SCENE = { s_cake: 'happy', s_icecream: 'happy', s_tower: 'sad', s_balloon: 'sad', s_mud: 'angry', s_broken: 'angry', s_storm: 'scared', s_dog: 'scared', s_present: 'surprised', s_butterfly: 'surprised', s_bed: 'tired', s_bench: 'tired' };
const BODY = { b_tears: 'sad', b_wet: 'sad', b_fists: 'angry', b_stomp: 'angry', b_shake: 'scared', b_hide: 'scared', b_yawn: 'tired', b_heavy: 'tired', b_smile: 'happy', b_laugh: 'happy', b_jump: 'surprised', b_gasp: 'surprised' };
const PAIRS = [['happy', 'surprised'], ['sad', 'angry'], ['sad', 'tired'], ['sad', 'scared'], ['scared', 'surprised']];   // too close to be right and wrong together
const close = (a, b) => PAIRS.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
const feelOf = id => { const m = /^p_([a-z]+)_[1-4]$/.exec(id); return m && FEELS.includes(m[1]) ? m[1] : SCENE[id] || null; };
const CAT = {};   // every action picture belongs to exactly one group
const cat = (name, ids) => ids.split(' ').forEach(id => { assert.ok(!(id in CAT), id + ' is in one group only'); CAT[id] = name; });
cat('calm', 'c_breathe c_teddy c_book c_draw c_hug'); cat('wild', 'n_throw n_shout n_stomp n_kick');
cat('helper', 'h_mom h_teacher h_police h_doctor h_grandpa'); cat('nohelp', 'x_baby x_cat x_teddy x_fish');
cat('kind', 'k_hugfriend k_ask k_give k_tissue k_turns k_crayons k_flower o_sorry o_fixtower'); cat('unkind', 'u_laugh u_walkaway u_whisper u_grab u_push u_knock u_leftout');
const SHARING = ['k_turns', 'k_crayons', 'k_give', 'o_fixtower'], NOTSHARING = ['u_grab', 'u_push', 'u_knock'];
const ALLSMILE = ['k_turns', 'k_crayons', 'k_flower', 'o_fixtower'];   // kind pictures where nobody is crying
const SITUATION = ['o_bump', 'u_knock', 'u_grab', 'u_push'];
const SET = { hs: ['happy', 'sad'], name1: ['happy', 'sad'], same1: ['happy', 'sad'], sort1: ['happy', 'sad'], as: FEELS.slice(0, 4), name2: FEELS.slice(0, 4), odd2: FEELS.slice(0, 4), same2: FEELS.slice(0, 4), sort2: ['angry', 'scared'], sort3: ['surprised', 'tired'] };   // the feelings a skill may show
/* weeks 13 to 24 */
const NEEDT = { m_apple: 'food', m_banana: 'food', h_bread: 'food', h_cheese: 'food', h_water: 'drink', h_milk: 'drink', w_bed: 'sleep', d_pillow: 'sleep', w_coat: 'warm', d_scarf: 'warm', w_vest: 'warm', w_quilt: 'warm',
  d_sunhat: 'cool', d_sunglasses: 'cool', w_fan: 'cool', h_soap: 'wash', h_bathtub: 'wash', h_firstaid: 'hurt' };
const CUE = { nb_hungry: 'food', nb_thirsty: 'drink', nb_sleepy: 'sleep', nb_cold: 'warm', nb_hot: 'cool', nb_dirty: 'wash', nb_hurt: 'hurt' };
const NEEDCLOSE = [['food', 'drink'], ['drink', 'cool'], ['sleep', 'warm'], ['wash', 'hurt']];   // milk fills a tummy, water cools, a quilt is for bed, soap cleans a knee
const nclose = (a, b) => NEEDCLOSE.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
const DAYT = { d_sunhat: 'hot', d_sunglasses: 'hot', w_fan: 'hot', d_icecream: 'hot', w_coat: 'cold', d_scarf: 'cold', w_vest: 'cold', w_quilt: 'cold' };
const NAMED = { m_ball: 'name_ball', w_cat: 'name_cat', w_dog: 'name_dog', m_cup: 'name_cup', w_spoon: 'name_spoon', w_sock: 'name_sock', w_hat: 'name_hat', w_bed: 'name_bed', w_key: 'name_key', m_fish: 'name_fish', m_duck: 'name_duck',
  m_frog: 'name_frog', m_star: 'name_star', w_cake: 'name_cake', w_kite: 'name_kite', w_sun: 'name_sun', w_moon: 'name_moon', w_pig: 'name_pig', w_hen: 'name_hen', m_apple: 'wb_w_apple', m_banana: 'wb_w_banana' };
const PART = { d_ear: 'ear', d_eye: 'eye', d_hand: 'hand', d_nose: 'nose' }, LPQ = { lp_ear: 'ear', lp_eye: 'eye', lp_hand: 'hand' };
const SITP = { pa_cookie: 'm_cookie', pa_ball: 'm_ball', pa_water: 'h_water', pa_crayons: 'a_crayons', pa_kite: 'w_kite', pt_flower: 'k_flower', pt_cake: 'w_cake', pt_icecream: 'd_icecream', pt_crayons: 'k_crayons', pt_teddy: 'k_give',
  ac_spill: 'f_spill', ac_cup: 'f_cup', ac_book: 'f_book', ac_bump: 'o_bump', pr_ball: 'm_ball', pr_crayons: 'a_crayons', pr_blocks: 'm_block', pr_kite: 'w_kite', pr_drum: 'a_drum' };   // what happened, and its picture
const FITS = { pa: 'p_please', pt: 'p_thanks', ac: 'p_ididit', pr: 'p_turns' }, fitOf = sit => FITS[sit.slice(0, 2)];   // the words that fit what happened
const RUDEW = ['p_give', 'p_mine', 'p_away', 'p_haha'], LIEW = ['p_notme', 'p_cat'], FIXW = ['p_turns', 'p_share', 'p_together'];
const SAYGOOD = ['p_tryagain', 'p_practice', 'p_helpme', 'p_breath'], SAYBAD = ['p_giveup', 'p_cant', 'p_never'];
const PHRASEHEAR = { p_please: 'sw_w_please' };   // a phrase card says its own line, or this recorded one
const PT = { k_give: 'thanks', k_flower: 'thanks', k_tissue: 'thanks', k_crayons: 'thanks', k_hugfriend: 'thanks', u_grab: 'sorry', u_push: 'sorry', u_knock: 'sorry', o_bump: 'sorry' };
const WAITGOOD = ['c_breathe', 'c_book', 'c_draw', 'c_teddy'], WAITBAD = ['n_shout', 'n_kick', 'n_stomp', 'u_grab'];
const LINEUP = ['m_duck', 'm_frog', 'w_pig', 'w_hen', 'w_cat', 'w_dog'];
const TRYGOOD = { c_breathe: 'ty_breathe', o_fixtower: 'ty_again', h_teacher: 'ty_help' }, TRYBAD = ['n_throw', 'n_kick', 'n_stomp'];
const PETASK = { pet_hungry: 'f_food', pet_thirsty: 'f_bowl', pet_sleepy: 'f_petbed', pet_walk: 'f_leash' };
const PETOK = ['f_food', 'f_bowl', 'f_petbed', 'f_leash', 'm_ball'], PETNOT = ['h_candy', 'h_chips', 'h_soda', 'h_lollipop', 'h_donut'];
const HOME = { m_teddy: 'toy', m_ball: 'toy', m_block: 'toy', w_top: 'toy', a_drum: 'toy', w_kite: 'toy', w_sock: 'clothes', d_scarf: 'clothes', w_cap: 'clothes', w_vest: 'clothes', m_cup: 'dish', w_spoon: 'dish', w_pan: 'dish', w_pot: 'dish' };
const PLACEPIC = { f_toybox: 'toy', f_basket: 'clothes', f_sink: 'dish' };
const JOBT = { jb_plant: 'd_wateringcan', jb_teeth: 'h_toothbrush', jb_hands: 'h_soap', jb_floor: 'w_mop', jb_trash: 'd_bin', jb_dishes: 'h_towel', jb_table: 'w_spoon' };
const JOBALSO = { jb_hands: ['h_towel'], jb_dishes: ['h_soap'] };   // also useful for that job: never offered as wrong
const TOGETHERT = ['k_turns', 'k_crayons', 'o_fixtower', 'k_flower'], OUTT = ['u_leftout', 'u_whisper', 'u_walkaway'];
const FAIRT = ['k_turns', 'k_crayons', 'o_sorry', 'o_fixtower'], UNFAIRT = ['u_grab', 'u_push', 'n_shout', 'u_knock'];
/* the stories to put in order, first to last: [picture, the line that tells it] */
const STORY = {
  ord11: [[['u_knock', 'u_knock'], ['o_sorry', 'st_sorry'], ['o_fixtower', 'st_rebuild']], [['u_grab', 'u_grab'], ['o_sorry', 'st_sorry'], ['k_turns', 'st_turns']],
    [['o_bump', 'o_bump'], ['o_sorry', 'st_sorry'], ['k_crayons', 'st_play']], [['s_tower', 's_tower'], ['k_hugfriend', 'st_hug'], ['o_fixtower', 'st_rebuild']]],
  truthord: [[['f_spill', 'tr_spill'], ['h_mom', 'tr_mom'], ['f_wiped', 'tr_wipe']], [['f_book', 'tr_book'], ['h_grandpa', 'tr_grandpa'], ['c_book', 'tr_read']]],
  waitord: [[['w_egg', 'gr_egg'], ['d_chick', 'gr_chick'], ['w_hen', 'gr_hen']], [['m_caterpillar', 'gr_cater'], ['f_cocoon', 'gr_cocoon'], ['m_butterfly', 'gr_fly']]],
  tryord: [[['s_tower', 's_tower'], ['c_breathe', 'ty_breathed'], ['o_fixtower', 'ty_tried']], [['f_draw1', 'ty_d1'], ['f_draw2', 'ty_d2'], ['f_draw3', 'ty_d3']]],
  jobord: [[['d_tap', 'jo_tap'], ['h_soap', 'jo_soap'], ['h_towel', 'jo_towel']], [['d_sprout', 'jo_sprout'], ['d_wateringcan', 'jo_water'], ['d_plant', 'jo_grown']], [['h_toothpaste', 'jo_paste'], ['h_toothbrush', 'jo_brush'], ['h_water', 'jo_rinse']]],
};
const ORDASK = { ord11: 'ord_q', truthord: 'ord_q', waitord: 'grow_q', tryord: 'ord_q', jobord: 'job_q2' };
/* the sorts: the ask, and for each token the bin it belongs in (null: it may not be a token of this sort) */
const faceBin = p => (/^p_/.test(p) ? feelOf(p) : null);
const SORT = {
  sort1: ['sortface_q', faceBin], sort2: ['sortface_q', faceBin], sort3: ['sortface_q', faceBin], ssort: ['sortstory_q', p => SCENE[p] || null],
  calmsort: ['sortcalm_q', p => ({ calm: 'yes', wild: 'no' }[CAT[p]] || null)], helpsort: ['sorthelp_q', p => ({ helper: 'yes', nohelp: 'no' }[CAT[p]] || null)],
  sharesort: ['sortshare_q', p => (SHARING.includes(p) ? 'yes' : NOTSHARING.includes(p) ? 'no' : null)], kindsort: ['sortkind_q', p => ({ kind: 'kind', unkind: 'unkind' }[CAT[p]] || null)],
  needsort: ['sorthot_q', p => DAYT[p] || null], ptsort: ['ptsort_q', p => PT[p] || null],
  petsort: ['petsort_q', p => (PETOK.includes(p) ? 'yes' : PETNOT.includes(p) ? 'no' : null)], tidysort: ['tidysort_q', p => ({ toy: 'toy', clothes: 'clothes' }[HOME[p]] || null)],
  inclsort: ['inclsort_q', p => (TOGETHERT.includes(p) ? 'together' : OUTT.includes(p) ? 'out' : null)], solvesort: ['fairsort_q', p => (FAIRT.includes(p) ? 'yes' : UNFAIRT.includes(p) ? 'no' : null)],
  needsort3: ['needsort_q', p => ({ food: 'food', drink: 'drink', sleep: 'sleep' }[NEEDT[p]] || null)],
};
const SORTBINS = { sort1: ['happy', 'sad'], sort2: ['angry', 'scared'], sort3: ['surprised', 'tired'], kindsort: ['kind', 'unkind'], needsort: ['hot', 'cold'], ptsort: ['thanks', 'sorry'], tidysort: ['toy', 'clothes'], inclsort: ['together', 'out'], needsort3: ['food', 'drink', 'sleep'] };
const SORTPOOL = { sort1: 8, sort2: 8, sort3: 8, ssort: 4, calmsort: 9, helpsort: 9, sharesort: 7, kindsort: 16, needsort: 8, ptsort: 9, petsort: 10, tidysort: 10, inclsort: 7, solvesort: 8, needsort3: 8 };   // how many tokens there are to choose from
/* the week a skill belongs to, and its way of asking (a week needs three different ways of its own) */
const WEEK = { hs: [1, 'find'], name1: [1, 'name'], same1: [1, 'same'], sort1: [1, 'sort'], as: [2, 'find'], name2: [2, 'name'], odd2: [2, 'odd'], same2: [2, 'same'], sort2: [2, 'sort'],
  st: [3, 'find'], name3: [3, 'name'], odd3: [3, 'odd'], same3: [3, 'same'], sort3: [3, 'sort'],
  story: [4, 'story to feeling'], sfind: [4, 'feeling to story'], match: [4, 'face to story'], ssort: [4, 'sort'], body: [5, 'clue to feeling'], bodyface: [5, 'clue to face'], bodyscene: [5, 'clue to story'],
  calm: [6, 'which helps'], calmno: [6, 'which does not'], calmyn: [6, 'yes or no'], calmsort: [6, 'sort'], comfort: [7, 'which helps'], notkind: [7, 'which does not'], friend: [7, 'see the friend, choose'],
  help: [8, 'which helps'], helpno: [8, 'which does not'], helpyn: [8, 'yes or no'], helpsort: [8, 'sort'], share: [9, 'which helps'], shareno: [9, 'which does not'], shareyn: [9, 'yes or no'], sharesort: [9, 'sort'],
  kind: [10, 'kind or unkind'], kindfind: [10, 'which is kind'], kindfeel: [10, 'how the friend feels'], kindsort: [10, 'sort'], sorry: [11, 'what to say'], said: [11, 'judge the words'], fix: [11, 'make it better'], ord11: [11, 'order'],
  sceneface: [12, 'story to face'], pairscene: [12, 'same'], belong: [12, 'odd group'],
  need: [13, 'which helps'], needyn: [13, 'yes or no'], needsort: [13, 'sort'], lpart: [14, 'which part'], listen1: [14, 'hear and find'], listenord: [14, 'order'],
  ptq: [15, 'what to say'], politeyn: [15, 'yes or no'], ptsort: [15, 'sort'], truthsay: [16, 'what to say'], truthyn: [16, 'yes or no'], truthord: [16, 'order'],
  waitdo: [17, 'which helps'], turnnext: [17, 'whose turn'], waitord: [17, 'order'], tryq: [18, 'which helps'], trysay: [18, 'what to say'], tryord: [18, 'order'],
  petneed: [19, 'which it needs'], petyn: [19, 'yes or no'], petsort: [19, 'sort'], tidysort: [20, 'sort'], tidywhere: [20, 'where it goes'], tidyodd: [20, 'odd one'],
  jobtool: [21, 'which you need'], jobyn: [21, 'yes or no'], jobord: [21, 'order'], inclq: [22, 'which helps'], inclno: [22, 'which does not'], inclsort: [22, 'sort'],
  solvesay: [23, 'what to say'], solveyn: [23, 'yes or no'], solvesort: [23, 'sort'], belong2: [24, 'odd one'], saymix: [24, 'what to say'], needsort3: [24, 'sort'],
};
const HANDS = Object.keys(SORT).concat(Object.keys(STORY), ['listenord']);
const ids = G.skills[lv].map(s => s.id);
eq(ids.slice().sort(), Object.keys(WEEK).sort(), 'the skills are the ones this test knows');
['hs', 'as', 'st', 'story', 'body', 'calm', 'comfort', 'help', 'share', 'kind', 'sorry'].forEach(s => assert.ok(ids.includes(s), 'the first skill ' + s + ' is kept'));
/* the twelve recorded weeks keep their titles (a copy made when weeks 13 to 24 were added) */
const OLDWEEKS = ['Happy and sad', 'Angry and scared', 'Surprised and tired', 'What happened?', 'Feelings in my body', 'Calming down', 'When a friend is sad', 'Asking for help', 'Sharing and taking turns', 'Kind or unkind?', 'Saying sorry', 'Big review'];

/* ---- 1. the recorded lines have not changed ---- */
let recorded = 0;
Object.keys(LG.audioPack).filter(k => k.startsWith(P)).forEach(k => { recorded++; assert.strictEqual(NEW[k.slice(P.length)], clips[k], k + ': a recorded line keeps its words'); });
assert.ok(recorded >= 71, 'the recorded lines are found (' + recorded + ')');
Object.keys(clips).filter(k => k.startsWith(P)).forEach(k => assert.strictEqual(NEW[k.slice(P.length)], clips[k], k + ': a listed line keeps its words'));
eq(Object.keys(clips).filter(k => k.startsWith(P)).sort(), Object.keys(NEW).map(k => P + k).sort(), 'tools/new-clips/feel.json lists every line of the game (run node tools/map-clips.js)');
Object.values(NEW).forEach(t => assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(t) && t.length <= 90, 'a short line: ' + t));
Object.keys(NEW).filter(k => !LG.audioPack[P + k]).forEach(k => assert.ok(NEW[k].length <= 60, 'a new line stays short: ' + NEW[k]));

/* ---- 2. the weeks ---- */
assert.strictEqual(T.steps.length, 24); assert.strictEqual(T.lands.length * T.per, 24); assert.strictEqual(T.per, 4);
eq(T.steps.slice(0, 12).map(s => s[0]), OLDWEEKS, 'the first twelve weeks keep their titles and order');
eq(T.lands.slice(0, 3).map(l => l[0]), ['Feelings Forest', 'Calm Cove', 'Friendship Village'], 'the first lands are kept');
const firstWeek = {}, usedIn = T.steps.map(() => new Set());
T.steps.forEach(([title, text, pic, days], i) => {
  const w = i + 1, where = `week ${w}`, line = title + (/[?!]$/.test(title) ? ' ' : '! ') + text;
  assert.strictEqual(clips[`new_tr_feel_${w}`], line, where + ': the lesson line is listed (run node tools/map-clips.js)');
  if (w <= 12) assert.ok(LG.audioPack[`new_tr_feel_${w}`], where + ': the recorded lesson line');
  assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(line) && line.length <= 130, where + ': a short lesson');
  assert.strictEqual(pic, 'L' + w); picOk(pic, where + ': lesson picture'); if (w <= 12) assert.ok(have(pic), where + ': lesson picture');
  assert.ok(Array.isArray(days) && days.length === 5, where + ': five days');
  days.forEach((stops, d) => {
    const at = `${where} day ${d + 1}`;
    assert.ok(Array.isArray(stops) && stops.length >= 2 && stops.length <= 3, at + ': 2 or 3 stops');
    const n = stops.reduce((s, x) => s + x[3], 0); assert.ok(n >= 10 && n <= 14, at + ': 10 to 14 questions (' + n + ')');
    stops.forEach(st => { const [g, l, ss, q, kind] = st; assert.strictEqual(st.length, 5); assert.strictEqual(g, 'amf'); assert.strictEqual(l, lv); assert.ok(Number.isInteger(q) && q >= 2 && q <= 6, at + ': 2 to 6 questions in a stop');
      assert.ok(T.kinds[kind] && have(T.kinds[kind][2]), at + ': kind ' + kind); assert.ok(ss.length >= 1 && ss.length <= q && new Set(ss).size === ss.length, at + ': every skill of a stop is asked');
      ss.forEach(s => { assert.ok(WEEK[s], at + ': skill ' + s); assert.ok(WEEK[s][0] <= w, at + ': ' + s + ' is taught in week ' + WEEK[s][0] + ', not yet'); usedIn[i].add(s); if (!(s in firstWeek)) firstWeek[s] = w; });
      ss.forEach((s, j) => { if (STORY[s]) assert.ok(Math.ceil((q - j) / ss.length) <= STORY[s].length, at + ': ' + s + ' has enough different stories for this stop'); }); });
    const sk = new Set(stops.flatMap(x => x[2])), own = [...sk].filter(s => WEEK[s][0] === w), old = [...sk].filter(s => WEEK[s][0] < w);
    assert.ok(own.length >= 1, at + ': the week\'s own idea is asked every day');
    if (d < 3 && w !== 12 && w !== 24) assert.ok(stops.reduce((s, x) => s + (x[2].every(k => WEEK[k][0] === w) ? x[3] : 0), 0) >= n - 4, at + ': days 1 to 3 are about this week');
    if (d >= 3 && w > 1) assert.ok(old.length >= 1, at + ': an earlier week comes back');
    if (d === 4) assert.ok(own.length >= 3, at + ': the last day checks at least three ways of asking');
  });
  const own = ids.filter(s => WEEK[s][0] === w);
  own.forEach(s => assert.ok(usedIn[i].has(s) && firstWeek[s] === w, where + ': its own skill ' + s + ' starts here'));
  assert.ok(own.length >= 3 && new Set(own.map(s => WEEK[s][1])).size >= 3, where + ': three ways of asking of its own');
  assert.ok(new Set(days.slice(0, 3).flatMap(d => d.flatMap(x => x[2])).filter(s => WEEK[s][0] === w).map(s => WEEK[s][1])).size >= 3, where + ': three ways by day 3');
  assert.notStrictEqual(JSON.stringify(days[0]), JSON.stringify(days[1]), where + ': day 2 is not day 1 again');
  if (w > 12) assert.ok(own.some(s => HANDS.includes(s)), where + ': a hands-on way of its own');
  /* a hands-on skill added to weeks 1 to 12 comes in on days 2 to 5: day 1 is as it was */
  if (w <= 12) assert.ok(!days[0].some(x => x[2].some(s => HANDS.includes(s))), where + ': day 1 has no new hands-on question');
});
ids.forEach(s => assert.ok(s in firstWeek, 'skill ' + s + ' is used by a week'));
[1, 2, 3, 4, 6, 8, 9, 10, 11].forEach(w => assert.ok(ids.some(s => WEEK[s][0] === w && HANDS.includes(s)), `week ${w} has a hands-on question`));

/* ---- 3. every question of every skill ---- */
const said = new Set(), seen = {};
const part = (x, where) => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); said.add(x.k);
  if (x.k.startsWith(P)) assert.strictEqual(NEW[x.k.slice(P.length)], x.t, where + ': ' + x.k + ' is a line of this game'); else assert.ok(LG.audioPack[x.k], where + ': ' + x.k + ' is a recorded line'); };
const allOf = (list, names, where) => list.forEach(c => assert.ok(names.includes(CAT[c.id]), `${where}: ${c.id} must be ${names.join(' or ')}`));
const short = k => (k.startsWith(P) ? k.slice(P.length) : k);
const eq2 = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function answer(sk, it, where) {   // the id of the card that is right, worked out from what is shown and said
  const board = it.board ? it.board(it) : '', stage = imgs(board.split('<div class="cards">')[0]), cards = it.cards, asks = it.prompt.map(x => short(x.k));
  const cf = c => feelOf(imgs(c.html)[0]), one = list => { assert.strictEqual(list.length, 1, where + ': exactly one card fits (' + list.map(c => c.id) + ')'); return list[0].id; };
  const fair = f => cards.forEach(c => { const g = /^(yes|no)$/.test(c.id) ? null : cf(c); if (g && g !== f) assert.ok(!close(f, g), `${where}: ${g} is too close to ${f}`); });
  const allow = fs2 => (SET[sk] ? fs2.forEach(f => assert.ok(SET[sk].includes(f), `${where}: ${f} is not taught yet`)) : 0);
  const yn = yes => { eq(cards.map(c => c.id), ['yes', 'no'], where + ': yes then no'); cards.forEach(c => assert.strictEqual(c.hear[0].k, 'sw_w_' + c.id)); return yes ? 'yes' : 'no'; };
  const pics1 = () => cards.forEach(c => { eq(imgs(c.html), [c.id], where + ': one picture on a card'); assert.ok(!c.hear && !/aq-word/.test(c.html), where + ': a picture card does not name itself'); });
  const phrases = allowed => cards.forEach(c => { assert.ok(allowed.includes(c.id), where + ': words ' + c.id); assert.strictEqual(imgs(c.html).length, 0); assert.strictEqual(c.hear.length, 1);
    assert.strictEqual(c.hear[0].k, PHRASEHEAR[c.id] || P + c.id, where + ': the card says its words'); assert.ok(c.html.includes(c.id === 'p_please' ? 'Please.' : NEW[c.id]), where + ': the card shows its words'); });
  const form = WEEK[sk][1];
  if (form === 'find' || sk === 'sfind') { const f = asks[0].replace('who_', ''); assert.ok(FEELS.includes(f), where); assert.strictEqual(stage.length, 0); cards.forEach(c => assert.ok(!c.hear && !/aq-word/.test(c.html), where + ': the pictures do not say their feeling'));
    cards.forEach(c => assert.ok(sk === 'sfind' ? c.id in SCENE : /^p_/.test(c.id), where)); allow(cards.map(cf)); fair(f); return one(cards.filter(c => cf(c) === f)); }
  if (form === 'name' || sk === 'story') { eq(asks, ['how_feel']); assert.strictEqual(stage.length, 1); const f = feelOf(stage[0]); assert.ok(f && (sk === 'story') === (stage[0] in SCENE), where);
    cards.forEach(c => { assert.ok(FEELS.includes(c.id) && cf(c) === c.id && imgs(c.html)[0] !== stage[0], where + ': the card shows its own feeling on another child'); assert.strictEqual(c.hear[0].k, P + 'w_' + c.id); assert.ok(c.html.includes(`>${c.id}<`)); });
    allow(cards.map(c => c.id)); fair(f); return one(cards.filter(c => c.id === f)); }
  if (form === 'same') { eq(asks, ['same_q']); assert.strictEqual(stage.length, 2); assert.notStrictEqual(stage[0], stage[1]); const a = feelOf(stage[0]), b = feelOf(stage[1]); assert.ok(a && b, where);
    assert.strictEqual(sk === 'pairscene', stage.filter(x => x in SCENE).length === 1, where); if (sk !== 'pairscene') assert.ok(stage.every(x => /^p_/.test(x))); allow([a, b]); if (a !== b) assert.ok(!close(a, b), `${where}: ${a} and ${b} are too close to call different`); return yn(a === b); }
  if (form === 'odd') { eq(asks, ['odd_q']); const fsx = cards.map(cf), kinds = [...new Set(fsx)]; assert.strictEqual(kinds.length, 2, where + ': two feelings'); allow(fsx); assert.ok(!close(kinds[0], kinds[1]), where + ': ' + kinds + ' are too close');
    cards.forEach(c => assert.ok(!c.hear && /^p_/.test(c.id))); assert.ok(cards.length >= 3); return one(cards.filter(c => fsx.filter(f => f === cf(c)).length === 1)); }
  if (sk === 'match' || sk === 'sceneface') { eq(asks, ['match_q']); assert.strictEqual(stage.length, 1); const f = feelOf(stage[0]); assert.strictEqual(stage[0] in SCENE, sk === 'sceneface');
    cards.forEach(c => { assert.strictEqual(c.id in SCENE, sk === 'match', where); assert.ok(!c.hear && !/aq-word/.test(c.html)); }); fair(f); return one(cards.filter(c => cf(c) === f)); }
  if (/^body/.test(sk)) { assert.strictEqual(asks.length, 1); const f = BODY[asks[0]]; assert.ok(f, where + ': a body clue'); assert.strictEqual(stage.length, 0); assert.ok(NEW[asks[0]].endsWith('How do you feel?'));
    cards.forEach(c => assert.strictEqual(c.id in SCENE, sk === 'bodyscene', where)); if (sk === 'body') cards.forEach(c => assert.strictEqual(c.hear[0].k, P + 'w_' + cf(c))); else cards.forEach(c => assert.ok(!c.hear)); fair(f); return one(cards.filter(c => cf(c) === f)); }
  const pickOne = (q, yes, no, among) => { eq(asks, [q], where); assert.strictEqual(stage.length, 0); cards.forEach(c => assert.ok(!c.hear && (!among || among.includes(c.id)), where + ': ' + c.id)); allOf(cards, [yes, no], where); return one(cards.filter(c => CAT[c.id] === yes)); };
  const yesNo = (q, yes, no, among) => { eq(asks, [q], where); assert.strictEqual(stage.length, 1); assert.ok([yes, no].includes(CAT[stage[0]]) && (!among || among.includes(stage[0])), where + ': ' + stage[0]); return yn(CAT[stage[0]] === yes); };
  if (sk === 'calm') return pickOne('calm_q', 'calm', 'wild');
  if (sk === 'calmno') return pickOne('calmno_q', 'wild', 'calm');
  if (sk === 'calmyn') return yesNo('calmyn_q', 'calm', 'wild');
  if (sk === 'comfort') return pickOne('comfort_q', 'kind', 'unkind');
  if (sk === 'notkind') return pickOne('notkind_q', 'unkind', 'kind');
  if (sk === 'friend') { eq(asks, ['comfort_q']); assert.strictEqual(stage.length, 1); assert.strictEqual(feelOf(stage[0]), 'sad', where + ': the friend above is sad'); allOf(cards, ['kind', 'unkind'], where); return one(cards.filter(c => CAT[c.id] === 'kind')); }
  if (sk === 'help') return pickOne('help_q', 'helper', 'nohelp');
  if (sk === 'helpno') return pickOne('helpno_q', 'nohelp', 'helper');
  if (sk === 'helpyn') return yesNo('helpyn_q', 'helper', 'nohelp');
  const SH = SHARING.concat(NOTSHARING);
  if (sk === 'share') { pickOne('share_q', 'kind', 'unkind', SH); return one(cards.filter(c => SHARING.includes(c.id))); }
  if (sk === 'shareno') { pickOne('shareno_q', 'unkind', 'kind', SH); return one(cards.filter(c => NOTSHARING.includes(c.id))); }
  if (sk === 'shareyn') return yesNo('shareyn_q', 'kind', 'unkind', SH);
  if (sk === 'kind') { eq(asks, ['kind_q']); assert.strictEqual(stage.length, 1); eq(cards.map(c => c.id).sort(), ['kind', 'unkind']); cards.forEach(c => eq(imgs(c.html), ['i_' + c.id])); assert.ok(['kind', 'unkind'].includes(CAT[stage[0]]), where); return CAT[stage[0]]; }
  if (sk === 'kindfind') return pickOne('kindfind_q', 'kind', 'unkind');
  if (sk === 'kindfeel') { eq(asks, ['kindfeel_q']); assert.strictEqual(stage.length, 1); const k = CAT[stage[0]]; assert.ok(k === 'unkind' || ALLSMILE.includes(stage[0]), where + ': the friend in the picture shows the feeling');
    eq(cards.map(c => c.id).sort(), ['happy', 'sad']); cards.forEach(c => assert.strictEqual(cf(c), c.id)); return k === 'unkind' ? 'sad' : 'happy'; }
  if (sk === 'sorry') { assert.strictEqual(asks.length, 2); assert.ok(SITUATION.includes(asks[0]) && asks[1] === 'sorry_q' && stage[0] === asks[0], where); cards.forEach(c => { assert.ok(/^p_(sorry|haha|away|notme)$/.test(c.id)); assert.strictEqual(c.hear[0].k, P + c.id); }); return one(cards.filter(c => c.id === 'p_sorry')); }
  if (sk === 'said') { assert.strictEqual(asks.length, 4); assert.ok(SITUATION.includes(asks[0]) && stage[0] === asks[0] && asks[1] === 'then_said' && asks[3] === 'kind_q', where); assert.ok(['p_sorry', 'p_haha', 'p_away'].includes(asks[2]), where + ': words that are clearly kind or unkind');
    eq(cards.map(c => c.id).sort(), ['kind', 'unkind']); cards.forEach(c => eq(imgs(c.html), ['i_' + c.id])); return asks[2] === 'p_sorry' ? 'kind' : 'unkind'; }
  if (sk === 'fix') return pickOne('fix_q', 'kind', 'unkind');
  if (sk === 'belong') { eq(asks, ['new_spy_sort_q']); assert.strictEqual(cards.length, 4); const cs = cards.map(c => CAT[c.id]), groups = [...new Set(cs)]; assert.strictEqual(groups.length, 2, where + ': two groups');
    assert.ok(['calm,wild', 'helper,nohelp', 'kind,unkind'].includes(groups.slice().sort().join()), where + ': the two groups are opposites: ' + groups); const odd = one(cards.filter(c => cs.filter(x => x === CAT[c.id]).length === 1));
    assert.notStrictEqual(CAT[odd], 'helper', where + ': a baby among the others would be a second person'); cards.filter(c => CAT[c.id] === 'kind').forEach(c => assert.ok(ALLSMILE.includes(c.id), where + ': a kind picture with a crying child would not stand out')); return odd; }
  /* ---- weeks 13 to 24 ---- */
  if (sk === 'need') { assert.strictEqual(asks.length, 2); const n = CUE[asks[0]]; assert.ok(n && asks[1] === 'need_q', where); assert.strictEqual(stage.length, 0); pics1();
    cards.forEach(c => { assert.ok(NEEDT[c.id], where + ': ' + c.id); if (NEEDT[c.id] !== n) assert.ok(!nclose(n, NEEDT[c.id]), `${where}: ${c.id} could also help`); });
    assert.strictEqual(new Set(cards.map(c => NEEDT[c.id])).size, cards.length, where + ': each card a different need'); return one(cards.filter(c => NEEDT[c.id] === n)); }
  if (sk === 'needyn') { assert.strictEqual(asks.length, 2); const n = CUE[asks[0]]; assert.ok(n && asks[1] === 'needyn_q', where); assert.strictEqual(stage.length, 1); const m = NEEDT[stage[0]]; assert.ok(m, where);
    if (m !== n) assert.ok(!nclose(n, m), `${where}: ${stage[0]} could also help`); return yn(m === n); }
  if (sk === 'lpart') { assert.strictEqual(asks.length, 1); const t = LPQ[asks[0]]; assert.ok(t, where); assert.strictEqual(stage.length, 0); pics1(); cards.forEach(c => assert.ok(PART[c.id], where));
    if (t === 'hand') assert.ok(!cards.some(c => PART[c.id] === 'eye'), where + ': eyes keep still too'); return one(cards.filter(c => PART[c.id] === t)); }
  if (sk === 'listen1') { assert.strictEqual(asks.length, 2); assert.strictEqual(asks[0], 'listen_q'); assert.strictEqual(stage.length, 0); pics1(); cards.forEach(c => assert.ok(NAMED[c.id], where + ': ' + c.id + ' has a recorded name'));
    return one(cards.filter(c => NAMED[c.id] === asks[1])); }
  if (['ptq', 'saymix', 'truthsay', 'solvesay'].includes(sk)) { assert.strictEqual(asks.length, 2); const sit = asks[0], fit = fitOf(sit); assert.ok(SITP[sit] && fit, where + ': what happened'); eq(stage, [SITP[sit]], where + ': its picture');
    assert.strictEqual(asks[1], { ptq: 'say_q', saymix: 'saymix_q', truthsay: 'truth_q', solvesay: 'say_q' }[sk], where);
    if (sk === 'ptq') { assert.ok(/^p[at]_/.test(sit)); phrases(['p_please', 'p_thanks'].concat(RUDEW)); return one(cards.filter(c => c.id === fit)); }
    if (sk === 'truthsay') { assert.ok(/^ac_/.test(sit)); phrases(['p_ididit'].concat(LIEW)); return one(cards.filter(c => c.id === 'p_ididit')); }
    if (sk === 'solvesay') { assert.ok(/^pr_/.test(sit)); phrases(FIXW.concat(RUDEW)); return one(cards.filter(c => FIXW.includes(c.id))); }
    phrases(Object.values(FITS)); assert.notStrictEqual(sit, 'pa_ball', where + ': "take turns" would fit asking for a turn');
    if (['p_please', 'p_turns'].includes(fit)) assert.ok(!(cards.some(c => c.id === 'p_please') && cards.some(c => c.id === 'p_turns')), where + ': please and taking turns both fit a toy two friends want'); return one(cards.filter(c => c.id === fit)); }
  if (sk === 'politeyn' || sk === 'truthyn') { assert.strictEqual(asks.length, 4); const sit = asks[0], fit = fitOf(sit); assert.ok(SITP[sit], where); eq(stage, [SITP[sit]]); assert.strictEqual(asks[1], 'you_say'); assert.strictEqual(asks[3], sk === 'politeyn' ? 'polite_q' : 'truthyn_q');
    assert.ok(sk === 'politeyn' ? /^p[at]_/.test(sit) : /^ac_/.test(sit), where); const w = Object.keys(PHRASEHEAR).find(k => PHRASEHEAR[k] === asks[2]) || asks[2];
    assert.ok(w === fit || (sk === 'politeyn' ? RUDEW : LIEW).includes(w), where + ': the words are clearly right or clearly wrong: ' + w); return yn(w === fit); }
  if (sk === 'waitdo') { eq(asks, ['wait_q']); assert.strictEqual(stage.length, 0); pics1(); cards.forEach(c => assert.ok(WAITGOOD.includes(c.id) || WAITBAD.includes(c.id), where)); return one(cards.filter(c => WAITGOOD.includes(c.id))); }
  if (sk === 'turnnext') { eq(asks, ['turn_q']); assert.strictEqual(stage.length, 0); const done = cards.map(c => { const m = /data-done="([01])"/.exec(c.html); assert.ok(m, where); return m[1] === '1'; });
    cards.forEach(c => { assert.ok(LINEUP.includes(c.id), where); eq(imgs(c.html), [c.id]); assert.ok(!c.hear); }); const k = done.indexOf(false); assert.ok(k >= 1, where + ': someone has had a turn');
    assert.ok(done.every((x, i) => x === i < k), where + ': the ones who had a turn are the front of the line'); return cards[k].id; }
  if (sk === 'tryq') { eq(asks, ['try_q']); assert.strictEqual(stage.length, 0); pics1(); cards.forEach(c => assert.ok(c.id in TRYGOOD || TRYBAD.includes(c.id), where)); const r = one(cards.filter(c => c.id in TRYGOOD));
    assert.strictEqual(short(it.hint3[0].k), TRYGOOD[r], where + ': Ollie says what the picture shows'); return r; }
  if (sk === 'trysay') { eq(asks, ['trysay_q']); assert.strictEqual(stage.length, 0); phrases(SAYGOOD.concat(SAYBAD)); return one(cards.filter(c => SAYGOOD.includes(c.id))); }
  if (sk === 'petneed') { assert.strictEqual(asks.length, 2); assert.strictEqual(asks[1], 'petneed_q'); const want = PETASK[asks[0]]; assert.ok(want, where); assert.strictEqual(stage.length, 1); assert.ok(['d_puppy', 'm_cat'].includes(stage[0]), where);
    if (asks[0] === 'pet_walk') assert.strictEqual(stage[0], 'd_puppy', where + ': a kitten is not walked'); pics1(); cards.forEach(c => assert.ok(Object.values(PETASK).includes(c.id), where)); return one(cards.filter(c => c.id === want)); }
  if (sk === 'petyn') { eq(asks, ['petyn_q']); assert.strictEqual(stage.length, 1); assert.ok(PETOK.includes(stage[0]) || PETNOT.includes(stage[0]), where); return yn(PETOK.includes(stage[0])); }
  if (sk === 'tidywhere') { eq(asks, ['where_q']); assert.strictEqual(stage.length, 1); const h = HOME[stage[0]]; assert.ok(h, where); pics1(); cards.forEach(c => assert.ok(c.id in PLACEPIC, where)); return one(cards.filter(c => PLACEPIC[c.id] === h)); }
  if (sk === 'tidyodd' || sk === 'belong2') { eq(asks, ['new_spy_sort_q']); assert.strictEqual(stage.length, 0); assert.strictEqual(cards.length, 4); pics1();
    const GROUPINGS = sk === 'tidyodd' ? [p => HOME[p]] : [p => DAYT[p], p => (HOME[p] ? (HOME[p] === 'toy' ? 'toy' : 'not a toy') : undefined), p => (PETOK.includes(p) ? 'pet' : PETNOT.includes(p) ? 'junk' : undefined)];
    const odds = GROUPINGS.map(g => { const v = cards.map(c => g(c.id)); if (v.some(x => !x)) return null; const o = cards.filter(c => v.filter(x => x === g(c.id)).length === 1); return new Set(v).size === 2 && o.length === 1 ? o[0].id : null; }).filter(Boolean);
    assert.ok(odds.length >= 1 && new Set(odds).size === 1, where + ': one clear odd one out (' + odds + ')'); return odds[0]; }
  if (sk === 'jobtool') { assert.strictEqual(asks.length, 2); assert.strictEqual(asks[1], 'job_q'); const j = asks[0], want = JOBT[j]; assert.ok(want, where); pics1();
    cards.forEach(c => assert.ok(Object.values(JOBT).includes(c.id) && !(JOBALSO[j] || []).includes(c.id), where + ': ' + c.id)); return one(cards.filter(c => c.id === want)); }
  if (sk === 'jobyn') { assert.strictEqual(asks.length, 2); assert.strictEqual(asks[1], 'jobyn_q'); const j = asks[0]; assert.ok(JOBT[j], where); assert.strictEqual(stage.length, 1); assert.ok(Object.values(JOBT).includes(stage[0]));
    assert.ok(!(JOBALSO[j] || []).includes(stage[0]), where + ': that would help too'); return yn(stage[0] === JOBT[j]); }
  if (sk === 'inclq') { eq(asks, ['incl_q']); eq(stage, ['u_leftout'], where + ': the child left out is shown'); pics1(); cards.forEach(c => assert.ok(TOGETHERT.includes(c.id) || (CAT[c.id] === 'unkind' && c.id !== 'u_leftout'), where)); return one(cards.filter(c => TOGETHERT.includes(c.id))); }
  if (sk === 'inclno') { eq(asks, ['inclno_q']); assert.strictEqual(stage.length, 0); pics1(); cards.forEach(c => assert.ok(TOGETHERT.includes(c.id) || OUTT.includes(c.id), where)); return one(cards.filter(c => OUTT.includes(c.id))); }
  if (sk === 'solveyn') { eq(asks, ['fair_q']); assert.strictEqual(stage.length, 1); assert.ok(FAIRT.includes(stage[0]) || UNFAIRT.includes(stage[0]), where); return yn(FAIRT.includes(stage[0])); }
  assert.fail('no rule for ' + sk);
}
/* a hands-on question: the places and tokens are checked against this file's tables, then it is played: each token is first put in a wrong place (it bounces), then in its own */
const stub = () => { const log = { right: [], wrong: [] }; return { log, api: { sfx() {}, armIdle() {}, right: (_, fb) => log.right.push(fb), wrong: (_, fb) => log.wrong.push(fb) } }; };
function hands(sk, it, where, easy) {
  assert.strictEqual(it.hx, SORT[sk] ? 'sort' : 'order', where); const toks = it.toks, zones = it.zones, asks = it.prompt.map(x => short(x.k));
  toks.forEach(t => { eq(imgs(t.html), [t.id], where + ': a token is one picture'); assert.ok(!/aq-word|hx-word/.test(t.html) && /^a (picture|child|story)$/.test(t.label), where + ': a token does not name its place'); });
  const want = {};   // token id -> the place it belongs in
  if (SORT[sk]) { eq(asks, [SORT[sk][0]], where); const bin = SORT[sk][1]; toks.forEach(t => { want[t.id] = bin(t.id); assert.ok(want[t.id], where + ': ' + t.id + ' belongs to this sort'); });
    const bins = [...new Set(Object.values(want))]; assert.strictEqual(bins.length, zones.length, where + ': something goes in every bin'); assert.ok(zones.every(z => bins.includes(z.id)), where + ': the bins are the groups');
    if (SORTBINS[sk]) eq(zones.map(z => z.id), SORTBINS[sk], where + ': the bins');
    else if (sk === 'ssort') { assert.strictEqual(zones.length, 2); assert.ok(!close(zones[0].id, zones[1].id), where + ': two feelings that are far apart'); zones.forEach(z => eq(z.hear.map(x => x.k), [P + 'w_' + z.id])); }
    else eq(zones.map(z => z.id), ['yes', 'no'], where + ': the yes bin, then the no bin');
    if (SET[sk]) toks.forEach(t => assert.ok(SET[sk].includes(want[t.id]), where + ': not taught yet'));
    assert.strictEqual(toks.length, Math.min(easy ? 4 : 6, SORTPOOL[sk]), where + ': 4 tokens when easy, else 6');
    zones.forEach(z => { assert.strictEqual(z.hear.length, 1, where + ': every bin says its name'); assert.ok(/hx-word/.test(z.html) && (/<svg/.test(z.html) || imgs(z.html).length === 1), where + ': every bin has its word and a picture'); }); }
  else { let order;
    if (sk === 'listenord') { assert.strictEqual(asks[0], 'lo_q', where); assert.strictEqual(asks.length, 4); order = asks.slice(1).map(k => { const p = Object.keys(NAMED).find(x => NAMED[x] === k); assert.ok(p, where + ': a recorded name'); return p; });
      toks.forEach(t => eq(t.says.map(x => x.k), [NAMED[t.id]], where + ': a card in the wrong place says its name')); }
    else { assert.strictEqual(asks[0], ORDASK[sk], where); const s = STORY[sk].find(st => eq2(st.map(x => x[0]).sort(), toks.map(t => t.id).sort())); assert.ok(s, where + ': one of the stories: ' + toks.map(t => t.id));
      eq(asks.slice(1), s.map(x => x[1]), where + ': Ollie tells the story in order'); order = s.map(x => x[0]); toks.forEach(t => eq(t.says.map(x => short(x.k)), [s.find(x => x[0] === t.id)[1]], where + ': a card says its part of the story')); }
    eq(toks.map(t => t.id).sort(), order.slice().sort(), where + ': the cards are the story'); assert.strictEqual(new Set(order).size, 3, where + ': three different pictures');
    eq(zones.map(z => z.html), ['first', 'next', 'last'], where + ': first, next, last'); order.forEach((p, i) => { want[p] = zones[i].id; });
    assert.ok(!toks.every((t, i) => t.id === order[i]), where + ': the cards do not start in order'); }
  toks.forEach(t => eq(t.fits, [want[t.id]], where + ': ' + t.id + ' fits only its own place'));
  /* play it */
  const { log, api } = stub(); let wrongs = 0;
  for (const t of kit.api.shuffle(toks.slice())) {
    const bad = zones.find(z => z.id !== want[t.id] && (z.cap == null || !Object.values(it.st.at).includes(z.id)));
    if (bad) { it.tap(t.id, api); it.tap(bad.id, api); wrongs++; assert.strictEqual(log.wrong.length, wrongs, where + ': a token in the wrong place is a wrong tap'); assert.ok(!it.st.at[t.id], where + ': it bounces back');
      const w = log.wrong[wrongs - 1].parts; assert.strictEqual(w[w.length - 1].k, 'fb_try', where + ': a wrong place ends gently'); assert.ok(w.length >= 2, where + ': Ollie says why'); }
    assert.strictEqual(log.right.length, 0, where + ': not finished yet'); assert.ok(it.drop(t.id, want[t.id], api), where + ': ' + t.id + ' stays in its place');
  }
  assert.strictEqual(log.right.length, 1, where + ': all in place is right'); assert.strictEqual(log.right[0].parts[0].k, 'fb_yes'); eq(it.left(), [], where);
  return [it.prompt, it.hint2, it.hint3, it.right().parts].concat(toks.map(t => it.wrong(t).parts), zones.map(z => z.hear || []));
}
let handsCount = 0;
for (const sk of ids) { seen[sk] = new Set(); for (const easy of [false, true]) for (let i = 0; i < 400; i++) {
  const it = G.make(lv, ctx(sk, { easy })), where = `amf ${sk} ${it.key}`; seen[sk].add(it.key);
  assert.strictEqual(it.skill, sk); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it));
  assert.ok(it.key.startsWith(sk === 'hs' || sk === 'as' || sk === 'st' ? 'fq:' : sk + ':'), where + ': the key names the skill'); assert.ok(it.key.length <= 48, where + ': a short key');
  assert.strictEqual(!!it.hx, HANDS.includes(sk), where + ': hands-on or not');
  const board = it.board ? it.board(it) : '', pics = imgs(board || it.cards.map(c => c.html).join(''));   // a board draws its cards itself
  pics.forEach(id => picOk(id, where)); assert.strictEqual(new Set(pics).size, pics.length, where + ': no picture twice on the screen');
  if (it.hx) { handsCount++; hands(sk, it, where, easy).forEach(p => { assert.ok(Array.isArray(p)); p.forEach(x => part(x, where)); }); assert.ok(it.caption && it.hint2Caption && it.hint3Caption, where + ': words on the screen'); continue; }
  assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 answers'); if (WEEK[sk][0] > 12 && sk !== 'tidyodd' && sk !== 'belong2' && sk !== 'turnnext') assert.ok(it.cards.length <= (easy ? 2 : 3) || sk === 'listen1', where + ': fewer cards when easy');
  const ok = it.cards.filter(c => c.ok); assert.strictEqual(ok.length, 1, where + ': exactly one right card');
  assert.ok(pics.length >= it.cards.length - (it.cards[0].id === 'yes' || /aq-say/.test(it.cards[0].cls) ? it.cards.length : 0), where + ': pictures');
  assert.strictEqual(answer(sk, it, where), ok[0].id, where + ': the right card is the one this test works out'); assert.strictEqual(it.answer, ok[0].id);
  const yes = it.right(ok[0]); [it.prompt, it.hint2, it.hint3, yes.parts].concat(it.cards.filter(c => !c.ok).map(c => it.wrong(c).parts), it.cards.map(c => c.hear || [])).forEach(p => { assert.ok(Array.isArray(p)); p.forEach(x => part(x, where)); });
  assert.ok(it.prompt.length && it.hint3.length && it.caption && it.hint2Caption && it.hint3Caption && yes.caption, where + ': words on the screen and a spoken answer');
  assert.strictEqual(yes.parts[0].k, ok[0].id === 'no' ? 'cel_great' : 'fb_yes', where + ': "Yes!" is never said after the No card');
  it.cards.filter(c => !c.ok).forEach(c => { const w = it.wrong(c).parts; assert.strictEqual(w[w.length - 1].k, 'fb_try', where + ': a wrong tap ends gently'); });
} }
Object.keys(NEW).forEach(k => assert.ok(said.has(P + k) || k === 'how', 'line ' + k + ' is used'));
ids.filter(s => /^(same|pairscene|.*yn$|kind$|kindfeel|said)/.test(s)).forEach(s => { let y = 0; const N = 400; for (let i = 0; i < N; i++) { const it = G.make(lv, ctx(s)); if (['yes', 'kind', 'happy'].includes(it.answer)) y++; } assert.ok(y > N * 0.3 && y < N * 0.7, s + ': about half are yes (' + y + ')'); });
/* a hands-on question asked in the last six is not made again (the forms themselves do not look at what was asked) */
HANDS.forEach(s => { const n = Math.min(6, STORY[s] ? STORY[s].length : 6); for (let run = 0; run < 30; run++) { const keys = []; for (let i = 0; i < n; i++) keys.push(G.make(lv, ctx(s, { recent: keys.slice(-6) })).key);
  assert.strictEqual(new Set(keys).size, n, s + ': not the same again (' + keys + ')'); } });

/* ---- 4. a stop never asks the same question twice (played as the kit plays it: the skills in turn, the last six questions remembered) ---- */
const weekKeys = T.steps.map(() => new Set());
T.steps.forEach(([, , , days], i) => days.forEach((stops, d) => stops.forEach(([, , ss, q]) => { for (let run = 0; run < 150; run++) { const recent = [], keys = [];
  for (let n = 0; n < q; n++) { const it = G.make(lv, ctx(ss[n % ss.length], { idx: n, recent })); keys.push(it.key); recent.push(it.key); if (recent.length > 6) recent.shift(); if (WEEK[ss[n % ss.length]][0] === i + 1) weekKeys[i].add(it.key); }
  assert.strictEqual(new Set(keys).size, keys.length, `week ${i + 1} day ${d + 1} [${ss}] x${q}: no question twice in a stop (${keys})`); } })));
weekKeys.forEach((s, i) => assert.ok(s.size >= 12, `week ${i + 1}: at least 12 different questions of its own (${s.size})`));

/* ---- 5. the new pictures are listed for the painter: one object alone, and no people in the new weeks' lesson pictures ---- */
const newPics = Object.keys(spec).filter(k => /^f_/.test(k) || /^L(1[3-9]|2[0-4])$/.test(k));
assert.strictEqual(newPics.filter(k => /^L/.test(k)).length, 12, 'a lesson picture for each new week');
newPics.forEach(k => { assert.ok(typeof spec[k] === 'string' && spec[k].length > 30, k + ': a precise prompt'); assert.ok(!/\b(boy|girl|child|children(?!'s)|man|woman|people|person|kid|mother|father|grandpa)\b/i.test(spec[k]) && (/^f_/.test(k) || /nobody/.test(spec[k])), k + ': no people (the painter is weak at them)'); });
newPics.filter(k => /^f_/.test(k)).forEach(k => assert.ok(/\bno face\b/.test(spec[k]) && /nothing else/.test(spec[k]), k + ': one thing alone, with no face on it'));

const total = T.steps.map(s => s[3].reduce((a, d) => a + d.reduce((b, x) => b + x[3], 0), 0));
console.log('ok: Feelings & Friends, ' + T.steps.length + ' weeks, ' + ids.length + ' skills (' + ids.filter(s => HANDS.includes(s)).length + ' hands-on: ' + ids.filter(s => SORT[s]).length + ' sort, ' + ids.filter(s => STORY[s] || s === 'listenord').length + ' order, 0 build; ' + handsCount + ' hands-on questions played to the end), questions per week ' + total.join(' ') +
  ', lines ' + Object.keys(NEW).length + ' (' + Object.keys(NEW).filter(k => !LG.audioPack[P + k]).length + ' not recorded), own questions per week ' + weekKeys.map(s => s.size).join(' ') +
  ', pictures waiting for the painter: ' + waiting.size + (waiting.size ? ' (' + [...waiting].sort().join(' ') + ')' : ''));

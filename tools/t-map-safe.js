/* Healthy & Safe, a trail of Ollie's Adventure Map (games/js/map/safe.js).  Run: node tools/t-map-safe.js
   Loads what t-map.js loads (the whole app through the harness) plus safe.js, and checks every skill over many random draws against
   the tables of facts written HERE (not taken from the game): one right card, the right card is right, no other card could be right,
   every picture exists (or is listed in tools/map-art/*.json, waiting for its painting), every spoken part is recorded or one of the trail's
   new lines; the hands-on questions (sort it, put it in order) against their own tables: every thing has its bin, the steps their places;
   then the week rules (24 weeks of 5 days, 2-3 stops, 10-14 questions, 3 skills of its own per week, a hands-on form in every new week,
   pools big enough for every stop); and every skill has at least 6 different questions, in the normal and in the easy form. */
const boot = require('./harness'); const assert = require('assert');
/* now that the trail is wired into index.html it runs in the harness's own realm, where an array is not this file's Array: lists are compared as plain copies (as tools/t-map.js does) */
{ const dse = assert.deepStrictEqual, plain = x => JSON.parse(JSON.stringify(x)); assert.deepStrictEqual = (a, b, m) => dse(plain(a), plain(b), m); }
const fs = require('fs'), path = require('path');
const h = boot(), { LG, kit } = h;
const root = path.join(__dirname, '..'), imgDir = path.join(root, 'games', 'img', 'map'), file = path.join(root, 'games', 'js', 'map', 'safe.js');
const src = fs.readFileSync(file, 'utf8');
if (!(LG.mapTrails && LG.mapTrails.safe)) new Function('window', 'document', src)({ LG }, undefined);   // not in index.html yet: load it here
const have = id => fs.existsSync(path.join(imgDir, id + '.webp'));
/* a picture that is listed in tools/map-art/*.json but not painted yet is "waiting for painting"; anything else must exist */
const LISTED = new Set(fs.readdirSync(path.join(__dirname, 'map-art')).filter(f => f.endsWith('.json')).flatMap(f => Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', f), 'utf8'))).filter(k => k[0] !== '_')));
const OWNART = JSON.parse(fs.readFileSync(path.join(__dirname, 'map-art', 'safe.json'), 'utf8'));
const waiting = new Set();
const pic = (id, where) => { if (have(id)) assert.ok(LG.mapPics.includes(id), where + ': ' + id + ' is saved for offline play'); else { assert.ok(LISTED.has(id), where + ': picture ' + id + ' is neither painted nor listed in tools/map-art'); waiting.add(id); } };
const ctx = (skill, o) => Object.assign({ idx: 0, recent: [], skill, easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);
const imgs = html => [...String(html).matchAll(/img\/map\/([a-z0-9_]+)\.webp/gi)].map(m => m[1]);
const T = LG.mapTrails.safe, G = kit.games.amh, NEW = G.newLines, SKILLS = G.skills.K.map(s => s.id);
const packFiles = ['audiopack.js', 'audiopack-games.js'].map(f => fs.readFileSync(path.join(root, 'games', 'js', f), 'utf8')).join('\n');
const recorded = k => new RegExp(`\\bA\\.${k} = `).test(packFiles);

/* ---------- the facts, written independently of the game ---------- */
const S = s => new Set(s.split(' '));
const FRUITVEG = S('m_apple m_banana m_strawberry m_orange m_carrot h_broccoli h_tomato h_peas w_pear'), EVERY = new Set([...FRUITVEG, 'h_bread', 'h_cheese', 'w_egg', 'h_milk', 'h_water']);
const TREAT = S('h_candy h_lollipop h_chips h_soda h_donut m_cookie m_cupcake d_icecream w_cake'), SUGARY = S('h_candy h_lollipop h_soda h_donut m_cookie m_cupcake d_icecream w_cake h_juice');
const DRINK = S('h_water h_milk h_soda h_juice'), EAT = new Set([...EVERY, ...TREAT].filter(x => !DRINK.has(x)));
const CLEAN = S('h_soap h_bathtub h_toothbrush h_toothpaste h_tissues h_towel d_tap'), TOY = S('m_teddy m_ball m_block x_teddy');
const DANGER = S('h_stove h_kettle h_iron h_candle h_matches h_medicine h_cleaner h_socket h_oven h_toaster h_heater h_knife h_pills'), HOT = S('h_stove h_kettle h_iron h_candle h_matches');
const HOTALL = S('h_stove h_kettle h_iron h_candle h_oven h_toaster h_heater'), HOMEK = S('h_knife h_pills h_socket');
const TOUCH = S('m_teddy m_ball m_block d_pillow h_towel h_shoes m_cup w_sock w_spoon w_hat'), KEEP = S('h_medicine h_cleaner h_socket');
const FAMILY = S('h_mom h_dad h_grandma h_grandpa'), GROWN = S('h_mom h_dad h_grandma h_teacher h_police h_doctor h_grandpa'), NOHELP = S('x_baby x_cat x_teddy x_fish d_puppy m_duck');
const ADULT = new Set([...GROWN, 'h_nurse', 'h_firefighter']), HELPER = S('h_police h_firefighter h_nurse h_doctor h_teacher');
/* everyday things that are plainly not food, not a drink and not for keeping clean */
const THING = S('m_teddy x_teddy m_ball m_block d_pillow h_shoes a_drum w_sock w_hat w_kite m_cup w_spoon a_crayons a_trumpet m_balloon w_key d_sunglasses d_sunhat w_cap');
const BODY = S('d_eye d_ear d_nose d_mouth d_hand h_teeth'), SOUND = S('a_drum w_bell d_radio a_trumpet a_whistle a_maracas a_tambourine'), SILENT = S('d_feather m_flower w_moon m_star d_rainbow m_leaf m_block w_key');
const SMELLY = S('d_perfume m_flower d_lemon'), ODORLESS = S('w_key m_block w_spoon m_cup'), SOFTS = S('d_feather d_pillow m_teddy'), HARDS = S('m_block w_key w_spoon m_cup');
const OWN = S('h_toothbrush m_cup w_spoon h_waterbottle'), SHAREABLE = S('m_ball m_block a_crayons w_kite a_drum m_balloon');
const FRUITS = S('m_apple m_banana m_strawberry m_orange w_pear d_lemon'), VEGS = S('m_carrot h_broccoli h_peas'), NOTFV = S('h_bread h_cheese w_egg');
const SUNWEAR = S('d_sunhat d_sunglasses w_hat w_cap'), RAINWEAR = S('d_raincoat d_boots w_umbrella'), SNOWWEAR = S('w_coat d_scarf');
const PLAYT = S('m_ball w_kite h_shoes m_balloon a_drum'), RESTT = S('w_bed d_pillow w_quilt h_pajamas h_lamp h_storybook'), GEARS = S('h_carseat h_helmet h_lifejacket d_sunhat d_sunglasses');
const DAYT = S('d_sunglasses w_kite m_ball h_shoes d_sunhat'), BEDT = S('w_bed d_pillow w_quilt h_pajamas m_teddy');
const WORD = { m_apple: 'apple', m_banana: 'banana', m_strawberry: 'strawberry', m_orange: 'orange', m_carrot: 'carrot', h_broccoli: 'broccoli', h_tomato: 'tomato', h_peas: 'peas', h_bread: 'bread', h_cheese: 'cheese', h_milk: 'milk', h_water: 'water',
  h_candy: 'candy', h_lollipop: 'lollipop', h_chips: 'chips', h_soda: 'soda', h_donut: 'donut', m_cookie: 'cookie', m_cupcake: 'cupcake', h_soap: 'soap', h_towel: 'towel', h_toothbrush: 'toothbrush', h_toothpaste: 'toothpaste', h_bathtub: 'bath', h_tissues: 'tissues',
  d_tap: 'faucet', d_hand: 'hand', d_bin: 'trash can', h_stove: 'stove', h_kettle: 'kettle', h_iron: 'iron', h_candle: 'candle', h_matches: 'matches', h_medicine: 'medicine', h_cleaner: 'cleaning spray', h_socket: 'outlet',
  m_teddy: 'bear', x_teddy: 'bear', m_ball: 'ball', m_block: 'block', d_pillow: 'pillow', h_shoes: 'shoes', m_cup: 'cup', a_drum: 'drum', w_bed: 'bed', w_moon: 'moon', w_sun: 'sun', ds_day: 'day', ds_night: 'night',
  h_firstaid: 'first-aid kit', h_mom: 'mom', h_teacher: 'teacher', h_doctor: 'doctor', h_grandpa: 'grandpa', h_police: 'police officer', x_baby: 'baby', x_cat: 'cat', x_fish: 'fish', d_eye: 'eye', d_ear: 'ear', d_nose: 'nose', d_mouth: 'mouth',
  w_pear: 'pear', w_egg: 'egg', d_icecream: 'ice cream', w_cake: 'cake', d_bottle: 'bottle', w_sock: 'sock', w_spoon: 'spoon', w_hat: 'hat', w_kite: 'kite', a_crayons: 'crayons', a_trumpet: 'trumpet', d_sunglasses: 'sunglasses',
  m_star: 'star', w_quilt: 'quilt', w_coat: 'coat', d_scarf: 'scarf', d_puppy: 'puppy', m_duck: 'duck',
  h_juice: 'juice', h_waterbottle: 'water bottle', h_teeth: 'teeth', h_sink: 'sink', h_floss: 'floss', h_dad: 'dad', h_grandma: 'grandma', h_nurse: 'nurse', h_firefighter: 'firefighter', h_bandage: 'bandage',
  h_oven: 'oven', h_toaster: 'toaster', h_heater: 'heater', h_knife: 'knife', h_pills: 'pills', h_pajamas: 'pajamas', h_storybook: 'book', h_lamp: 'lamp', h_carseat: 'car seat', h_helmet: 'helmet', h_lifejacket: 'life jacket',
  d_sunhat: 'sun hat', w_cap: 'cap', d_raincoat: 'raincoat', d_boots: 'boots', w_umbrella: 'umbrella', d_lemon: 'lemon', d_feather: 'feather', m_flower: 'flower', d_rainbow: 'rainbow', m_leaf: 'leaf', w_bell: 'bell', d_radio: 'radio',
  a_whistle: 'whistle', a_maracas: 'maracas', a_tambourine: 'tambourine', d_perfume: 'perfume', w_key: 'key', m_balloon: 'balloon', w_house: 'house' };
/* pictures a small child could take for each other, or that share a name: one is never the right card with the other beside it */
const ALIKE = [['h_candy', 'h_lollipop'], ['d_pillow', 'w_bed'], ['m_teddy', 'x_teddy'], ['m_apple', 'h_tomato'], ['m_cup', 'h_water'], ['m_cup', 'h_milk'], ['m_cup', 'h_soda'], ['w_moon', 'ds_night'], ['w_sun', 'ds_day'],
  ['m_cupcake', 'w_cake'], ['m_star', 'w_sun'], ['w_quilt', 'w_bed'], ['h_water', 'd_bottle'], ['h_water', 'd_tap'],
  ['d_mouth', 'h_teeth'], ['h_water', 'h_waterbottle'], ['d_bottle', 'h_waterbottle'], ['h_juice', 'm_orange'], ['h_juice', 'm_cup'], ['h_bandage', 'h_firstaid'], ['h_pills', 'h_medicine'], ['h_sink', 'd_tap'], ['h_sink', 'h_bathtub'],
  ['h_oven', 'h_stove'], ['h_doctor', 'h_nurse'], ['w_hat', 'd_sunhat'], ['w_cap', 'd_sunhat'], ['w_cap', 'w_hat'], ['d_raincoat', 'w_coat']];
/* a little story -> the right picture(s), and everything that would also be a fair answer (so may not be a wrong card) */
const P = (right, also) => ({ right: S(right), fair: S(right + (also ? ' ' + also : '')) });
const BRUSH = P('h_toothbrush h_toothpaste', 'h_water m_cup d_tap'), WASH = P('h_soap d_tap', 'h_towel h_water h_bathtub h_tissues');
const BEST = P('h_water', 'h_milk'), NIGHT = P('ds_night', 'w_moon m_star'), DAY = P('ds_day', 'w_sun'), EYE = P('d_eye'), EAR = P('d_ear');
const SOAPUP = P('h_soap', 'd_tap h_water h_sink h_towel h_bathtub'), REST = P('w_bed', 'd_pillow w_quilt h_pajamas'), WATER = P('h_water h_waterbottle', 'h_milk h_juice d_bottle m_cup d_tap');
const byAdult = (pre, list) => Object.fromEntries(list.map(g => [pre + g, P(g, [...ADULT].join(' '))]));
const STORY = {
  d_best: { thirsty: BEST, hot_play: BEST, walk: BEST, sunny: BEST, treat: P('h_soda'), 'every:h_water': P('h_water h_milk'), 'every:h_milk': P('h_water h_milk') },
  b_tools: Object.assign(Object.fromEntries(['morning', 'bedtime', 'after_treat'].flatMap(o => ['h_toothbrush', 'h_toothpaste'].map(a => [o + ':' + a, BRUSH]))), { squeeze: P('h_toothpaste', 'h_soap h_cleaner h_toothbrush'), where: P('d_mouth') }),
  w_need: Object.fromEntries(['occ_eat', 'occ_potty', 'occ_play', 'occ_sneeze'].flatMap(o => ['h_soap', 'd_tap'].map(a => [o + ':' + a, WASH]))),
  w_seq: { first: P('d_tap'), next: P('h_soap'), last: P('h_towel') },
  w_riddle: { dry: P('h_towel', 'h_tissues'), part: P('d_hand'), bubbles: P('h_soap', 'h_bathtub h_toothpaste h_cleaner'), faucet: P('d_tap', 'h_bathtub h_water h_kettle'),
    off: P('d_tap', 'h_bathtub h_kettle h_stove h_iron h_water'), rub: P('h_soap', 'h_towel h_toothpaste h_cleaner h_water d_tap'), wet: P('h_water', 'd_tap h_bathtub h_soap h_milk h_soda m_cup h_kettle') },
  c_use: { sneeze: P('h_tissues', 'h_towel d_hand'), runny: P('h_tissues', 'h_towel d_hand'), bin: P('d_bin'), bath: P('h_bathtub', 'd_tap'), dry: P('h_towel', 'h_tissues'),
    soap: P('h_soap', 'h_towel d_tap h_water h_bathtub h_toothbrush'), blew: P('d_hand', 'd_nose') },
  s_when: { sleep: NIGHT, bed: NIGHT, dark: NIGHT, night: NIGHT, wake: DAY, day: DAY, breakfast: DAY },
  s_use: { head: P('d_pillow', 'w_bed m_teddy x_teddy w_quilt'), bed: P('w_bed', 'd_pillow w_quilt'), cuddle: P('m_teddy', 'x_teddy d_pillow w_quilt'), moon: P('w_moon', 'ds_night m_star'),
    star: P('m_star', 'w_moon w_sun ds_night'), warm: P('w_quilt', 'w_bed d_pillow m_teddy x_teddy w_coat d_scarf h_towel w_sock w_hat'), teeth: P('h_toothbrush h_toothpaste', 'h_water m_cup d_tap') },
  s_body: { tired: P('w_bed', 'd_pillow w_quilt'), thirsty: P('h_water', 'h_milk h_soda m_cup d_tap d_bottle'), hungry: P('h_bread m_apple m_banana', [...EAT, 'h_milk'].join(' ')), dirty: P('h_soap', 'd_tap h_towel h_water h_bathtub h_tissues'), runny: P('h_tissues', 'h_towel'),
    cold: P('w_coat d_scarf', 'w_quilt w_bed w_hat w_sock h_shoes h_towel d_pillow h_bathtub'), muddy: P('h_bathtub', 'h_soap d_tap h_towel h_water h_tissues') },
  h_job: { doctor: P('h_doctor', 'h_mom'), teacher: P('h_teacher', 'h_mom'), police: P('h_police'), kit: P('h_firstaid', [...GROWN].join(' ')), sick: P('h_doctor', 'h_mom'), class: P('h_teacher', 'h_mom') },
  rd_look: { look: EYE, see: EYE, listen: EAR, hear: EAR, honk: EAR, hold: P('d_hand') },
  /* weeks 13 to 24 */
  bd_do: { see: EYE, hear: EAR, smell: P('d_nose'), taste: P('d_mouth', 'h_teeth'), touch: P('d_hand'), chew: P('h_teeth', 'd_mouth'), clap: P('d_hand') },
  se_safe: { car: EAR, alarm: EAR, red: EYE, wet: EYE, smoke: P('d_nose'), hot: P('d_hand', 'd_mouth'), sour: P('d_mouth', 'h_teeth') },
  g_cough: { cough: P('h_tissues', 'h_towel d_hand'), sneeze: P('h_tissues', 'h_towel d_hand'), bin: P('d_bin'), wash: SOAPUP, germs: SOAPUP, rest: REST },
  pl_color: { 'red:m_apple': P('m_apple', 'm_strawberry h_tomato'), 'red:m_strawberry': P('m_strawberry', 'm_apple h_tomato'), 'green:h_broccoli': P('h_broccoli', 'h_peas w_pear'), 'green:h_peas': P('h_peas', 'h_broccoli w_pear'),
    'yellow:m_banana': P('m_banana', 'd_lemon w_pear'), 'yellow:d_lemon': P('d_lemon', 'm_banana w_pear') },
  wx_sun: { drink: P('h_water', 'h_milk h_waterbottle'), eyes: P('d_sunglasses', 'd_sunhat w_hat w_cap'), head: P('d_sunhat w_hat w_cap'), bring: P('h_waterbottle', 'h_water h_milk d_bottle h_juice h_soda m_cup'),
    rain: P('d_boots', 'd_raincoat w_umbrella'), snow: P('d_scarf', 'w_coat') },
  f_do: Object.assign({ who: P('h_firefighter') }, byAdult('matches:', [...FAMILY, 'h_teacher'])),
  hm_who: Object.assign(byAdult('knife:', [...FAMILY]), byAdult('plug:', [...FAMILY])),
  sg_job: { fire: P('h_firefighter', 'h_police h_mom h_dad h_grandma h_grandpa'), lost: P('h_police', [...ADULT].join(' ')), care: P('h_nurse', 'h_doctor'), school: P('h_teacher', 'h_mom h_dad h_grandma h_grandpa'),
    street: P('h_police', 'h_firefighter'), sick: P('h_doctor', 'h_nurse h_mom h_dad') },
  sg_tell: Object.assign(byAdult('tell:', [...FAMILY, 'h_teacher']), byAdult('friend:', [...FAMILY])),
  dr_use: { heart: P('h_doctor', 'h_nurse'), nurse: P('h_nurse'), cut: P('h_bandage', 'h_firstaid'), floss: P('h_floss', 'h_toothbrush'), check: P('h_teeth', 'd_mouth'), brush: P('h_toothbrush', 'h_toothpaste h_floss') },
  lb_need: { scrape: P('h_bandage', 'h_firstaid'), hot: WATER, late: REST, snack: P('m_apple m_banana m_carrot h_cheese', [...EVERY].join(' ')), loud: P('d_ear', 'd_hand'), sticky: SOAPUP },
  lb_sick: Object.assign(byAdult('tell:', [...FAMILY, 'h_teacher']), { doctor: P('h_doctor', 'h_nurse') }),
  mv_body: { throw: P('d_hand'), run: P('h_shoes', 'd_boots'), drink: WATER, tired: REST, wind: P('w_kite', 'm_balloon'), kick: P('m_ball') },
  go_use: Object.assign({ car: P('h_carseat'), bike: P('h_helmet'), boat: P('h_lifejacket') }, byAdult('swim:', [...FAMILY])),
};
const SAID = { 'd_best:thirsty': 'thirsty', 'd_best:hot_play': 'hot', 'd_best:walk': 'walk', 'd_best:sunny': 'sunny', 'd_best:treat': 'sometimes treat', 'd_best:every:h_water': 'every day', 'd_best:every:h_milk': 'every day',
  's_body:tired': 'tired', 's_body:thirsty': 'thirsty', 's_body:hungry': 'hungry', 's_body:dirty': 'dirty', 's_body:runny': 'runny', 's_body:cold': 'cold', 's_body:muddy': 'muddy', 'w_seq:first': 'first', 'w_seq:next': 'next', 'w_seq:last': 'last',
  'w_riddle:dry': 'dry', 'w_riddle:part': 'part', 'w_riddle:bubbles': 'bubbles', 'w_riddle:faucet': 'water', 'w_riddle:off': 'turn off', 'w_riddle:rub': 'rub', 'w_riddle:wet': 'wet',
  'c_use:sneeze': 'sneeze', 'c_use:runny': 'runny', 'c_use:bin': 'tissue', 'c_use:bath': 'whole body', 'c_use:dry': 'dry', 'c_use:soap': 'wash with', 'c_use:blew': 'blew your nose',
  's_when:sleep': 'sleep', 's_when:wake': 'wake', 's_when:bed': 'go to bed', 's_when:dark': 'dark', 's_when:night': 'night', 's_when:day': 'day', 's_when:breakfast': 'breakfast',
  's_use:head': 'head', 's_use:bed': 'sleep', 's_use:cuddle': 'cuddle', 's_use:moon': 'night', 's_use:star': 'twinkles', 's_use:warm': 'warm', 's_use:teeth': 'brush your teeth',
  'h_job:doctor': 'heart', 'h_job:teacher': 'school', 'h_job:police': 'uniform', 'h_job:kit': 'bandages', 'h_job:sick': 'sick', 'h_job:class': 'class',
  'rd_look:look': 'look', 'rd_look:listen': 'listen', 'rd_look:see': 'see with', 'rd_look:hear': 'hear with', 'rd_look:honk': 'hear', 'rd_look:hold': 'hold', 'b_tools:squeeze': 'squeeze', 'b_tools:where': 'teeth',
  'bd_do:see': 'see', 'bd_do:hear': 'hear', 'bd_do:smell': 'smell', 'bd_do:taste': 'taste', 'bd_do:touch': 'touch', 'bd_do:chew': 'chew', 'bd_do:clap': 'clap',
  'se_safe:car': 'car', 'se_safe:alarm': 'alarm', 'se_safe:red': 'red', 'se_safe:smoke': 'smoke', 'se_safe:hot': 'hot', 'se_safe:sour': 'tastes', 'se_safe:wet': 'wet',
  'g_cough:cough': 'cough', 'g_cough:sneeze': 'sneeze', 'g_cough:bin': 'tissue', 'g_cough:wash': 'wash', 'g_cough:germs': 'germs', 'g_cough:rest': 'rest',
  'wx_sun:drink': 'drink', 'wx_sun:eyes': 'eyes', 'wx_sun:head': 'head', 'wx_sun:bring': 'drink', 'wx_sun:rain': 'feet dry', 'wx_sun:snow': 'neck',
  'f_do:who': 'fires', 'sg_job:fire': 'fire', 'sg_job:lost': 'lost', 'sg_job:care': 'hospital', 'sg_job:school': 'school', 'sg_job:street': 'street', 'sg_job:sick': 'sick',
  'dr_use:heart': 'heart', 'dr_use:nurse': 'doctor', 'dr_use:cut': 'cut', 'dr_use:floss': 'between your teeth', 'dr_use:check': 'dentist', 'dr_use:brush': 'teeth clean',
  'lb_need:scrape': 'scraped', 'lb_need:hot': 'hot', 'lb_need:late': 'sleepy', 'lb_need:snack': 'snack', 'lb_need:loud': 'loud', 'lb_need:sticky': 'sticky', 'lb_sick:doctor': 'sick',
  'mv_body:throw': 'throw', 'mv_body:run': 'run', 'mv_body:drink': 'drink', 'mv_body:tired': 'rest', 'mv_body:wind': 'fly', 'mv_body:kick': 'kick', 'go_use:car': 'car', 'go_use:bike': 'bike', 'go_use:boat': 'boat' };
Object.keys(STORY.f_do).filter(k => k !== 'who').forEach(k => { SAID['f_do:' + k] = 'matches'; });
['knife', 'plug'].forEach(p => FAMILY.forEach(g => { SAID[`hm_who:${p}:${g}`] = p === 'knife' ? 'knife' : 'plug'; }));
[...FAMILY, 'h_teacher'].forEach(g => { SAID['sg_tell:tell:' + g] = 'tell'; SAID['lb_sick:tell:' + g] = 'sick'; }); FAMILY.forEach(g => { SAID['sg_tell:friend:' + g] = 'friend'; SAID['go_use:swim:' + g] = 'swim'; });
/* choose it: the pictures that are right, what a wrong card must be, and words the question must say */
const CHOOSE = { e_eat: [EAT, x => !EAT.has(x) && !DRINK.has(x), 'can you eat'], t_treat: [TREAT, x => EVERY.has(x), 'sometimes treat'], t_every: [EVERY, x => TREAT.has(x), 'every day'], d_drink: [DRINK, x => !DRINK.has(x) && !['m_cup', 'd_bottle', 'd_tap'].includes(x), 'can you drink'],
  b_teeth: [S('h_water h_milk h_cheese m_carrot h_broccoli h_peas h_tomato'), x => SUGARY.has(x), 'kinder to your teeth'], b_sugar: [SUGARY, x => ['h_water', 'h_cheese', 'm_carrot', 'h_broccoli', 'h_peas', 'h_tomato'].includes(x), 'sugary treat'],
  h_who: [GROWN, x => NOHELP.has(x), 'Who can help you'], rd_hand: [GROWN, x => NOHELP.has(x), 'cross the street. Whose hand'], n_who: [S('h_mom h_doctor h_grandpa'), x => NOHELP.has(x), 'Who gives you medicine'],
  x_hot: [HOT, x => TOUCH.has(x), 'not for touching'], n_not: [KEEP, x => TOUCH.has(x), 'not for touching'], x_safe: [TOUCH, x => HOT.has(x), 'safe to touch'],
  n_mouth: [new Set([...EVERY]), x => !EAT.has(x) && !DRINK.has(x) && x !== 'h_medicine' && x !== 'h_toothpaste', 'safe to eat or drink'],
  se_hear: [SOUND, x => SILENT.has(x), 'can you hear'], g_share: [OWN, x => SHAREABLE.has(x), 'just for you'], pl_which: [FRUITS, x => VEGS.has(x) || NOTFV.has(x), 'is a fruit'],
  wx_wear: [SUNWEAR, x => S('d_boots w_sock d_scarf m_ball w_spoon m_block').has(x), 'sun'], f_hot: [HOTALL, x => TOUCH.has(x), 'gets very hot'],
  hm_not: [HOMEK, x => TOUCH.has(x), 'not for touching'], mv_pick: [PLAYT, x => RESTT.has(x), 'play'] };
/* the same idea from the other side, or in another little story: the key starts with the word before the colon */
const OTHER = { d_drink: { not: [x => !DRINK.has(x) && !['m_cup', 'd_bottle', 'd_tap'].includes(x), x => DRINK.has(x), 'not a drink'] }, h_who: { not: [x => NOHELP.has(x), x => GROWN.has(x), 'cannot help'] },
  x_hot: { hot: [x => ['h_stove', 'h_kettle', 'h_iron', 'h_candle'].includes(x), x => TOUCH.has(x), 'gets very hot'] }, n_not: { safe: [x => TOUCH.has(x), x => KEEP.has(x), 'safe to touch'] },
  n_who: { tell: [x => GROWN.has(x), x => NOHELP.has(x), 'found some medicine. Who do you tell'] }, rd_hand: { park: [x => GROWN.has(x), x => NOHELP.has(x), 'parking lot. Whose hand'] },
  se_hear: { smell: [x => SMELLY.has(x), x => ODORLESS.has(x), 'smell'], soft: [x => SOFTS.has(x), x => HARDS.has(x), 'soft'] }, g_share: { share: [x => SHAREABLE.has(x), x => OWN.has(x), 'share'] },
  pl_which: { veg: [x => VEGS.has(x), x => FRUITS.has(x) || NOTFV.has(x), 'vegetable'] }, hm_not: { safe: [x => TOUCH.has(x), x => HOMEK.has(x), 'safe to touch'] }, mv_pick: { rest: [x => RESTT.has(x), x => PLAYT.has(x), 'rest'] },
  wx_wear: { rain: [x => RAINWEAR.has(x), x => S('d_sunglasses w_sock m_ball d_scarf m_block').has(x), 'rain'], snow: [x => SNOWWEAR.has(x), x => S('d_sunglasses d_sunhat w_umbrella m_ball w_spoon').has(x), 'warm'] } };
/* sort it, hands on: the bins in their order, and the bin of each thing ('?' = not a clear case, never asked) */
const SORTH = {
  e_yn: [['yes', 'no'], p => (EAT.has(p) ? 'yes' : THING.has(p) || p === 'h_towel' ? 'no' : '?')], d_yn: [['yes', 'no'], p => (DRINK.has(p) ? 'yes' : EAT.has(p) || THING.has(p) ? 'no' : '?')],
  c_sort: [['yes', 'no'], p => (CLEAN.has(p) ? 'yes' : THING.has(p) || EAT.has(p) ? 'no' : '?')], s_sort: [['day', 'bed'], p => (DAYT.has(p) ? 'day' : BEDT.has(p) ? 'bed' : '?')],
  h_sort: [['yes', 'no'], p => (GROWN.has(p) ? 'yes' : NOHELP.has(p) ? 'no' : '?')], t_sort: [['every', 'some'], p => (EVERY.has(p) ? 'every' : TREAT.has(p) ? 'some' : '?')],
  x_sort: [['safe', 'ask'], p => (HOT.has(p) ? 'ask' : TOUCH.has(p) ? 'safe' : '?')], n_sort: [['safe', 'ask'], p => (KEEP.has(p) ? 'ask' : TOUCH.has(p) ? 'safe' : '?')],
  bd_sort: [['yes', 'no'], p => (BODY.has(p) ? 'yes' : THING.has(p) ? 'no' : '?')], se_sound: [['yes', 'no'], p => (SOUND.has(p) ? 'yes' : SILENT.has(p) ? 'no' : '?')],
  g_sort: [['share', 'mine'], p => (SHAREABLE.has(p) ? 'share' : OWN.has(p) ? 'mine' : '?')], pl_fv: [['fruit', 'veg'], p => (FRUITS.has(p) ? 'fruit' : VEGS.has(p) ? 'veg' : '?')],
  wx_sort: [['sunny', 'rainy', 'snowy'], p => (SUNWEAR.has(p) ? 'sunny' : RAINWEAR.has(p) ? 'rainy' : SNOWWEAR.has(p) ? 'snowy' : '?')],
  f_sort: [['safe', 'ask'], p => (HOTALL.has(p) || HOT.has(p) ? 'ask' : TOUCH.has(p) ? 'safe' : '?')], hm_sort: [['safe', 'ask'], p => (HOMEK.has(p) || KEEP.has(p) ? 'ask' : TOUCH.has(p) ? 'safe' : '?')],
  sg_sort: [['family', 'helper'], p => (FAMILY.has(p) ? 'family' : HELPER.has(p) ? 'helper' : '?')], dr_sort: [['kind', 'sugar'], p => (SUGARY.has(p) ? 'sugar' : S('h_water h_milk h_cheese m_carrot h_broccoli h_peas').has(p) ? 'kind' : '?')],
  lb_sort: [['hungry', 'thirsty', 'tired'], p => (S('h_water h_milk h_waterbottle').has(p) ? 'thirsty' : EAT.has(p) && !TREAT.has(p) ? 'hungry' : S('w_bed d_pillow h_pajamas w_quilt').has(p) ? 'tired' : '?')],
  mv_sort: [['play', 'rest'], p => (PLAYT.has(p) ? 'play' : RESTT.has(p) ? 'rest' : '?')], go_sort: [['safe', 'fun'], p => (GEARS.has(p) ? 'safe' : THING.has(p) ? 'fun' : '?')] };
/* put it in order, hands on: each step's place in its routine (steps with the same place may swap), and which routines a skill asks */
const ROUTINES = { hands: { d_tap: 0, h_soap: 1, h_towel: 2 }, teeth: { h_toothpaste: 0, h_toothbrush: 1, h_sink: 2, h_teeth: 3 }, road: { d_hand: 0, d_eye: 1, d_ear: 1, go_cross: 2 },
  bed: { h_bathtub: 0, h_pajamas: 1, h_toothbrush: 1, h_storybook: 2, w_bed: 3 }, bath: { h_bathtub: 0, h_towel: 1, h_pajamas: 2 }, nose: { h_tissues: 0, d_bin: 1, h_soap: 2 } };
const ORDERH = { w_seq: ['hands'], b_tools: ['teeth'], rd_look: ['road'], s_order: ['bed', 'bath'], r_order: ['hands', 'teeth', 'road', 'bed', 'nose'] };
const kindOf = id => (EAT.has(id) ? 'food' : CLEAN.has(id) ? 'clean' : TOY.has(id) ? 'toy' : DANGER.has(id) ? 'danger' : '?');
const PAIR = { h_toothbrush: 'h_toothpaste', h_toothpaste: 'h_toothbrush', d_pillow: 'w_bed', w_bed: 'd_pillow', h_soap: 'd_tap', d_tap: 'h_soap', h_tissues: 'd_bin', m_cup: 'h_water', h_water: 'm_cup' };
const UNRELATED = S('h_shoes m_ball m_block a_drum h_bread m_carrot');
const LIGHT = { red: '#ff3b30', yellow: '#ffcc00', green: '#34c759' };
/* a traffic light, read from the drawing: red on top, yellow in the middle, green at the bottom, exactly one lamp lit; returns the lit colour */
const readLight = html => { assert.ok(!/<text/.test(html), 'no words on a traffic light');
  const lamps = [...String(html).matchAll(/<circle class="sf-lamp" data-c="([a-z]+)" data-on="([01])" cx="([0-9.]+)" cy="([0-9.]+)" r="([0-9.]+)" fill="(#[0-9a-f]+)"/g)].map(m => ({ c: m[1], on: m[2] === '1', x: +m[3], y: +m[4], fill: m[6] }));
  assert.strictEqual(lamps.length, 3, 'three lamps'); assert.deepStrictEqual(lamps.slice().sort((a, b) => a.y - b.y).map(l => l.c), ['red', 'yellow', 'green'], 'red on top, yellow in the middle, green at the bottom');
  assert.ok(lamps.every(l => l.x === lamps[0].x), 'the lamps are one above the other'); const on = lamps.filter(l => l.on); assert.strictEqual(on.length, 1, 'exactly one lamp is lit');
  lamps.forEach(l => (l.on ? assert.strictEqual(l.fill, LIGHT[l.c], 'the lit lamp has its own colour') : assert.ok(!Object.values(LIGHT).includes(l.fill), 'an unlit lamp is dark')));
  return on[0].c; };
/* the lesson lines of weeks 1 to 12 are recorded: they never change */
const RECORDED = [['Everyday foods', 'Fruits, vegetables, bread, cheese and milk are good for every day. They help you grow big and strong!'],
  ['Sometimes treats', 'Candy, chips, donuts and soda are sometimes treats. A little, once in a while, is fine. Fruits and vegetables are good for every day.'],
  ['Water is the best drink', 'When you are thirsty, water is the best drink. Milk is good for every day too. Soda is a sometimes treat.'],
  ['Brushing teeth', 'We brush our teeth in the morning and before bed, with a toothbrush and toothpaste. Sugary treats are hard on teeth, so we brush them clean!'],
  ['Washing hands', 'We wash our hands before we eat, and after the potty, playing outside or sneezing. First water, then soap, then dry with a towel.'],
  ['Bath time and tissues', 'A bath with soap washes your whole body clean. When you sneeze or your nose is runny, use a tissue. Then put it in the trash can.'],
  ['Time to sleep', 'At night, our bodies need sleep. Sleep helps you grow and feel good. A cozy bed, a soft pillow and a teddy bear help. When you yawn, your body is saying it is time to rest.'],
  ['Who can help?', 'If you are hurt or feel sick, tell a grown-up, like a mom, a grandpa, a teacher, a doctor or a police officer. A first-aid kit has bandages for little scrapes.'],
  ['Hot! Stop and ask', 'Some things get very hot: the stove, the kettle, the iron, candles and matches. They are not for touching. Stop and ask a grown-up.'],
  ['Not for touching', 'Medicine, cleaning spray and outlets are not for touching. Only a grown-up gives you medicine. Only food and drinks go in your mouth. If you are not sure, stop and ask a grown-up.'],
  ['Crossing the street', "A traffic light is red, yellow and green. Red means stop. Green means go. Hold a grown-up's hand. Look both ways and listen for cars before you cross."],
  ['Big review', "You know so much about staying healthy and safe! Let's play a little of everything."]];

/* ---------- 1. the trail: 24 weeks in 6 lands of 4, each week five days ---------- */
assert.strictEqual(T.id, 'safe'); assert.strictEqual(T.name, 'Healthy & Safe'); assert.strictEqual(T.sub, 'Ages 3 to 6'); assert.strictEqual(T.col, '#2ec4b6', 'the colour of the place on the map'); assert.ok(have(T.icon));
assert.strictEqual(T.steps.length, 24); assert.strictEqual(T.lands.length, 6); assert.strictEqual(T.per, 4); assert.strictEqual(T.lands.length * T.per, T.steps.length);
assert.strictEqual(new Set(T.lands.map(l => l[0])).size, 6, 'every land has its own name');
assert.strictEqual(G.how[0].t, 'Listen to Ollie, then tap the picture.'); assert.ok(recorded(G.how[0].k), 'the how-to line is recorded');
RECORDED.forEach(([title, text], w) => { assert.strictEqual(T.steps[w][0], title, `week ${w + 1}: the recorded title`); assert.strictEqual(T.steps[w][1], text, `week ${w + 1}: the recorded lesson`); });
const KIND = Object.fromEntries([...src.matchAll(/{ id: '([a-z_]+)', kind: '([a-z])'/g)].map(m => [m[1], m[2]]));
const first = {}, plan = (ss, n) => { const o = {}; for (let i = 0; i < n; i++) o[ss[i % ss.length]] = (o[ss[i % ss.length]] || 0) + 1; return o; };
const lessons = {}, ownOf = {};
T.steps.forEach(([title, text, pc, days], w) => {
  const where = `week ${w + 1}`;
  assert.ok(title && text && !(new RegExp('sing' + 'apore', 'i')).test(title + text), where + ': title and text');
  if (typeof pc === 'function') { const svg = pc(); assert.ok(/^<svg/.test(svg) && !/<text/.test(svg), where + ': a drawn lesson picture without words'); assert.strictEqual(readLight(svg), 'red'); } else pic(pc, where + ': lesson picture');
  lessons[`new_tr_safe_${w + 1}`] = title + (/[?!]$/.test(title) ? " " : "! ") + text;
  assert.ok(Array.isArray(days) && days.length === 5, where + ': five days');
  days.forEach((day, d) => { const at = `${where} day ${d + 1}`;
    assert.ok(Array.isArray(day) && day.length >= 2 && day.length <= 3, at + ': 2 or 3 stops');
    const n = day.reduce((s, x) => s + x[3], 0); assert.ok(n >= 10 && n <= 14, at + ': 10 to 14 questions (' + n + ')');
    day.forEach(([g, l, ss, q, kind]) => { assert.strictEqual(g, 'amh', at + ': only its own game'); assert.strictEqual(l, 'K'); assert.ok(q >= 2 && q <= 6, at + ': a stop is 2 to 6 questions');
      assert.ok(T.kinds[kind] && have(T.kinds[kind][2]), at + ': kind ' + kind); assert.strictEqual(kind, KIND[ss[0]], at + ': the kind of its first skill'); assert.ok(ss.length && new Set(ss).size === ss.length);
      ss.forEach(s => { assert.ok(SKILLS.includes(s), at + ': skill ' + s); if (!(s in first)) first[s] = w; }); });
    const old = day.flatMap(x => x[2]).filter(s => first[s] < w), own = day.flatMap(x => x[2]).filter(s => first[s] === w);
    assert.ok(own.length, at + ': the week\'s own idea is practised every day');
    if (d === 0) assert.ok(!old.length, at + ': day 1 is only the new idea');
    if (d >= 3 && w > 0) assert.ok(old.length, at + ': days 4 and 5 mix in earlier weeks');
  });
  const own = SKILLS.filter(s => first[s] === w), early = new Set(days.slice(0, 3).flatMap(day => day.flatMap(x => x[2])));
  assert.ok(own.length >= 3, where + ': at least three skills of its own (' + own.join(', ') + ')');
  own.forEach(s => assert.ok(early.has(s), `${where}: its skill ${s} is taught in days 1 to 3`)); ownOf[w] = own;
});
SKILLS.forEach(s => assert.ok(s in first, 'skill ' + s + ' is used by a week'));
assert.strictEqual(new Set(G.skills.K.map(s => s.label)).size, SKILLS.length, 'every skill has its own label');
/* every new week has a hands-on skill of its own (a sort or an order), met in its first three days */
for (let w = 12; w < 24; w++) assert.ok(ownOf[w].some(s => G.make('K', ctx(s)).hx), `week ${w + 1}: a hands-on skill of its own (${ownOf[w].join(', ')})`);
/* and the first twelve weeks have their hands-on questions */
['e_yn', 't_sort', 'd_yn', 'w_seq', 'c_sort', 's_sort', 's_order', 'h_sort', 'x_sort', 'n_sort', 'rd_look', 'r_order'].forEach(s => assert.ok(s in first && first[s] < 12, s + ' is in weeks 1 to 12'));

/* ---------- 2. thousands of questions ---------- */
const said = new Set(), asked = new Set(), pool = {}, forms = {}, seenPics = new Set(), hxCount = { sort: new Set(), order: new Set() };
const part = (x, where) => { assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words'); said.add(x.k);
  if (x.k.startsWith('new_am_safe_')) assert.strictEqual(NEW[x.k.slice(12)], x.t, where + ': ' + x.k + ' is one of the new lines'); else assert.ok(recorded(x.k), where + ': ' + x.k + ' is a recorded line'); };
const stubApi = log => ({ sfx() {}, armIdle() {}, right: () => log.push('right'), wrong: () => log.push('wrong') });
const yKey = id => 'y_' + (id === 'h_pills' ? 'medicine' : id.slice(2));
/* a hands-on question, checked against the tables above and then played to the end */
function handsOn(sk, it, easy, where) {
  hxCount[it.hx].add(sk);
  assert.ok(it.key.startsWith(sk + ':'), where + ': its key'); assert.ok(!it.cards, where + ': no answer cards'); assert.strictEqual(it.caption, it.prompt.map(x => x.t).join(' '), where + ': the caption is what is said');
  const board = it.board(it); assert.ok(!/<text/.test(board), where + ': no words inside a drawing'); imgs(board).forEach(id => { pic(id, where); seenPics.add(id); });
  [it.prompt, it.hint2, it.right().parts].forEach(p => { assert.ok(p.length, where + ': something is said'); p.forEach(x => part(x, where)); }); it.hint3.forEach(x => part(x, where));
  it.toks.forEach(t => { const w = it.wrong(t).parts; w.forEach(x => part(x, where)); assert.strictEqual(w[w.length - 1].k, 'fb_try', where + ': a wrong place ends with "Let\'s try another one."'); });
  it.zones.forEach(z => (z.hear || []).forEach(x => part(x, where)));
  const ids = it.toks.map(t => t.id);
  assert.ok(!(ids.some(p => p === 'h_medicine' || p === 'h_pills') && ids.some(p => TREAT.has(p) || SUGARY.has(p))), where + ': medicine is never shown with a treat');
  if (it.hx === 'sort') {
    const [bins, of] = SORTH[sk] || []; assert.ok(bins, where + ': facts written for the sort ' + sk);
    assert.deepStrictEqual(it.zones.map(z => z.id), bins, where + ': the bins in their places'); assert.ok(it.zones.every(z => z.label && z.hear && z.hear.length), where + ': every bin has a word and can be heard');
    assert.strictEqual(it.toks.length, easy ? 4 : 6, where + ': 6 things to sort, 4 in the easy form');
    it.toks.forEach(t => { assert.notStrictEqual(of(t.id), '?', where + ': ' + t.id + ' is a clear case'); assert.deepStrictEqual(t.fits, [of(t.id)], where + ': ' + t.id + ' goes into ' + of(t.id));
      assert.deepStrictEqual(imgs(t.html), [t.id], where + ': the thing is its picture'); assert.strictEqual(t.label, WORD[t.id], where + ': ' + t.id + ' is called ' + WORD[t.id]); });
    bins.forEach(b => assert.ok(it.toks.some(t => t.fits[0] === b), where + ': something goes into ' + b));
    if (bins.includes('ask')) it.toks.filter(t => t.fits[0] === 'ask').forEach(t => assert.ok(it.wrong(t).parts[0].k.endsWith(yKey(t.id)), where + ': ' + t.id + ' in the wrong bin says why it is not for touching'));
    if (sk === 't_sort' || sk === 'dr_sort') assert.ok(it.zones.every(z => !/bad|junk/i.test(z.label)), 'no food is called bad');
  } else {
    assert.strictEqual(it.hx, 'order'); const rs = (ORDERH[sk] || []).map(r => ROUTINES[r]).filter(r => ids.every(id => id in r)); assert.ok(rs.length, where + ': the steps of one routine of ' + sk + ': ' + ids.join(' '));
    const r = rs[0], all = Object.keys(r).length; assert.strictEqual(ids.length, Math.min(easy ? 3 : 4, all), where + ': 4 steps, 3 in the easy form');
    assert.strictEqual(it.zones.length, ids.length, where + ': one place for every step');
    const sorted = ids.slice().sort((a, b) => r[a] - r[b]);
    it.toks.forEach(t => { const want = it.zones.filter((z, j) => r[sorted[j]] === r[t.id]).map(z => z.id); assert.deepStrictEqual(t.fits.slice().sort(), want.sort(), where + ': where ' + t.id + ' may go'); });
    it.toks.forEach(t => { if (t.id !== 'go_cross') { assert.deepStrictEqual(imgs(t.html), [t.id]); assert.strictEqual(t.label, WORD[t.id]); } else assert.ok(/<svg/.test(t.html), where + ': the crossing is a drawn arrow'); });
    if (['w_seq', 'b_tools', 'rd_look'].includes(sk)) assert.strictEqual(it.key, sk + ':order', where + ': one question among the others');
  }
  /* played: one thing into a wrong place bounces back, then everything into its place, and the question is right */
  const log = [], api = stubApi(log), t0 = it.toks[0], wrongZ = it.zones.find(z => !t0.fits.includes(z.id));
  if (wrongZ) { assert.strictEqual(it.place(t0.id, wrongZ.id, api), false, where + ': a wrong place does not keep it'); assert.deepStrictEqual(log, ['wrong'], where + ': the wrong place is a wrong tap'); assert.ok(it.left().includes(t0.id), where + ': it bounces back'); }
  it.toks.forEach(t => { const z = it.zones.find(x => t.fits.includes(x.id) && !it.toks.some(y => it.st.at[y.id] === x.id && it.hx === 'order')); assert.ok(z && it.place(t.id, z.id, api), where + ': ' + t.id + ' stays in its place'); });
  assert.strictEqual(log[log.length - 1], 'right', where + ': all in place is right'); assert.strictEqual(it.left().length, 0);
}
for (const sk of SKILLS) { pool[sk] = new Set(); forms[sk] = [new Set(), new Set()]; for (const easy of [false, true]) for (let i = 0; i < 500; i++) {
  const it = G.make('K', ctx(sk, { easy })), where = `amh ${it.key}${easy ? ' (easy)' : ''}`, k = it.key.slice(sk.length + 1);
  assert.strictEqual(it.skill, sk); assert.ok(it.key.startsWith(sk + ':')); assert.strictEqual(G.check(it), undefined, where + ': ' + G.check(it)); pool[sk].add(it.key); forms[sk][+easy].add(it.key);
  if (it.hx) { handsOn(sk, it, easy, where); continue; }
  assert.ok(it.cards.length >= 2 && it.cards.length <= 4, where + ': 2 to 4 cards'); assert.strictEqual(new Set(it.cards.map(c => c.id)).size, it.cards.length);
  const oks = it.cards.filter(c => c.ok), ok = oks[0], bad = it.cards.filter(c => !c.ok), board = it.board ? it.board(it) : '', stage = (/<div class="aq-stage">([\s\S]*?)<\/div><div class="cards">/.exec(board) || [])[1] || '';
  assert.strictEqual(oks.length, 1, where + ': exactly one right card'); assert.strictEqual(it.answer, ok.id);
  const all = board + it.cards.map(c => c.html).join(''), pics = imgs(all), stagePic = imgs(stage)[0];
  pics.forEach(id => { pic(id, where); seenPics.add(id); });
  assert.ok(!/<text/.test(all), where + ': no words inside a drawing');
  if (sk !== 'r_pair') ALIKE.forEach(([a, b]) => assert.ok(!(pics.includes(a) && pics.includes(b) && [a, b].includes(ok.id)), `${where}: ${a} and ${b} are too alike for one of them to be the right card beside the other`));
  assert.ok(!(pics.some(p => p === 'h_medicine' || p === 'h_pills') && pics.some(p => TREAT.has(p) || SUGARY.has(p))), where + ': medicine is never shown with a treat');
  [it.prompt, it.hint2, it.right(ok).parts].concat(bad.map(c => it.wrong(c).parts)).forEach(p => { assert.ok(Array.isArray(p) && p.length, where + ': something is said'); p.forEach(x => part(x, where)); });
  it.cards.forEach(c => (c.hear || []).forEach(x => part(x, where))); it.hint3.forEach(x => part(x, where));
  assert.ok(it.caption && it.hint2Caption && it.hint3Caption && it.right(ok).caption, where + ': captions');
  assert.strictEqual(it.right(ok).parts[0].k, ok.id === 'no' ? 'cel_great' : 'fb_yes', where + ': "Great job!" after a right No, "Yes!" otherwise'); bad.forEach(c => { const w = it.wrong(c).parts; assert.strictEqual(w[w.length - 1].k, 'fb_try', where + ': a wrong tap ends with "Let\'s try another one."'); });
  assert.strictEqual(it.caption, it.prompt.map(x => x.t).join(' ') + (it.prompt[0].k === 'snk_tapthe' ? '.' : sk === 'pl_color' ? '?' : ''), where + ': the caption is what is said');
  const picCards = it.cards.every(c => imgs(c.html).length === 1 && imgs(c.html)[0] === c.id);
  if (picCards) it.cards.forEach(c => assert.strictEqual(c.label, WORD[c.id], where + ': ' + c.id + ' is called ' + WORD[c.id]));
  const ask = it.prompt.map(x => x.k.replace('new_am_safe_', '')), q = it.prompt.map(x => x.t).join(' ');
  /* a choice of pictures is four cards, three in the easy form (fewer only where the idea has fewer: day or night, the three washing things, the three drinks) */
  if (picCards && sk !== 's_when') { assert.ok(it.cards.length >= 3, where + ': at least three pictures to choose from'); if (!['w_seq', 'd_best'].includes(sk)) assert.strictEqual(it.cards.length, easy ? 3 : 4, where + ': four cards, three in the easy form'); }

  if (/_name$/.test(sk)) { assert.ok(picCards); asked.add(it.prompt[1].k); assert.strictEqual(ok.id, k); assert.deepStrictEqual(it.prompt.map(x => x.t), ['Tap the', WORD[k]], where + ': asks for the picture by its name'); assert.ok(bad.every(c => WORD[c.id] !== WORD[k])); }
  else if (CHOOSE[sk]) { assert.ok(picCards); const pre = k.includes(':') ? k.split(':')[0] : '', o = pre ? (OTHER[sk] || {})[pre] : null;
    assert.strictEqual(ok.id, pre ? k.slice(pre.length + 1) : k, where + ': the key names the right picture');
    if (pre) { assert.ok(o, where + ': a known form'); assert.ok(o[0](ok.id), where + ': the right card is right'); bad.forEach(c => { assert.ok(!o[0](c.id), where + ': ' + c.id + ' could also be right'); assert.ok(o[1](c.id), where + ': ' + c.id + ' is a fair wrong card'); }); assert.ok(q.includes(o[2]), where + ': the question says "' + o[2] + '"'); }
    else { assert.ok(CHOOSE[sk][0].has(ok.id), where + ': the right card is right'); bad.forEach(c => { assert.ok(!CHOOSE[sk][0].has(c.id), where + ': ' + c.id + ' could also be right'); assert.ok(CHOOSE[sk][1](c.id), where + ': ' + c.id + ' is a fair wrong card'); }); assert.ok(q.includes(CHOOSE[sk][2]), where + ': the question says "' + CHOOSE[sk][2] + '"'); }
    if (sk === 'x_hot' && pre) assert.ok(!pics.includes('h_matches'), where + ': matches are not a card of "gets very hot"');
    if (sk === 'f_hot') assert.ok(!pics.includes('h_matches') && !pics.includes('h_candle'), where + ': only things that heat up');
    if (['x_hot', 'n_not', 'f_hot', 'hm_not'].includes(sk) && DANGER.has(ok.id)) assert.ok(it.right(ok).parts[1].k.endsWith(yKey(ok.id)), where + ': says why this one is not for touching');
    if (['x_safe', 'n_not', 'hm_not'].includes(sk) && TOUCH.has(ok.id)) bad.forEach(c => assert.ok(it.wrong(c).parts[0].k.endsWith(yKey(c.id)), where + ': a wrong tap says why ' + c.id + ' is not for touching')); }
  else if (sk === 'w_seq' && /^when:/.test(k)) { assert.strictEqual(k.slice(5), stagePic, where + ': one big picture'); assert.deepStrictEqual(it.cards.map(c => c.id), ['first', 'second', 'last'], where + ': first, second, last, in that order');
    assert.strictEqual(ok.id, { d_tap: 'first', h_soap: 'second', h_towel: 'last' }[stagePic], where + ': first water, then soap, then a towel'); assert.ok(it.cards.every(c => c.hear && c.hear[0].t === c.id && c.label === c.id), 'the answer cards say their word');
    assert.deepStrictEqual(it.cards.map(c => (c.html.match(/<circle/g) || []).length), [1, 2, 3], where + ': one, two and three dots'); assert.ok(/first, second or last/.test(q)); }
  else if (STORY[sk]) { assert.ok(picCards); const f = STORY[sk][k]; assert.ok(f, where + ': a known story'); assert.ok(f.right.has(ok.id), where + ': the right card is right'); bad.forEach(c => assert.ok(!f.fair.has(c.id), where + ': ' + c.id + ' would be a fair answer too'));
    if (SAID[sk + ':' + k]) assert.ok(q.toLowerCase().includes(SAID[sk + ':' + k]), where + ': the question says "' + SAID[sk + ':' + k] + '"');
    if (sk === 'w_need') { assert.strictEqual(ask[0], k.split(':')[0]); assert.ok(/wash your hands/.test(q) && /What do you need\?$/.test(q)); }
    if (sk === 'b_tools' && k.includes(':')) { assert.strictEqual(ask[0], k.split(':')[0]); assert.ok(/brush your teeth/.test(q)); }
    if (sk === 'pl_color') assert.strictEqual(q, 'Eat a rainbow! Which one is ' + k.split(':')[0]);
    if (sk === 'w_seq') assert.deepStrictEqual(it.cards.map(c => c.id).sort(), ['d_tap', 'h_soap', 'h_towel'], 'water, soap and towel are all there');
    if (sk === 's_when') assert.deepStrictEqual(it.cards.map(c => c.id).sort(), ['ds_day', 'ds_night']);
    if (sk === 'lb_need' && k === 'snack') bad.forEach(c => assert.ok(TREAT.has(c.id) && /sometimes treat/i.test(it.wrong(c).parts[0].t), where + ': a treat is "a sometimes treat", never bad')); }
  else if (sk === 'e_odd') { assert.ok(!EAT.has(ok.id) && !DRINK.has(ok.id)); assert.ok(bad.every(c => EAT.has(c.id))); assert.ok(bad.length >= 2); }
  else if (sk === 'c_odd') { assert.ok(!CLEAN.has(ok.id) && !DRINK.has(ok.id)); assert.ok(bad.every(c => CLEAN.has(c.id))); assert.ok(bad.length >= 2); }
  else if (sk === 'r_odd') { const ks = bad.map(c => kindOf(c.id)); assert.ok(bad.length >= 2 && ks[0] !== '?' && ks.every(x => x === ks[0]), where + ': the others are one kind'); assert.ok(kindOf(ok.id) !== ks[0] && kindOf(ok.id) !== '?', where + ': the odd one is another kind');
    assert.strictEqual(it.right(ok).parts[1].k, 'new_am_safe_' + { food: 'g_food', clean: 'g_clean', toy: 'g_toy', danger: 'g_hot' }[ks[0]]); assert.ok(!pics.includes('h_medicine')); }
  else if (sk === 'r_which') { const want = { eat_q: 'food', clean_q: 'clean', toy_q: 'toy', not_q: 'danger' }[ask[0]]; assert.ok(want, where); assert.strictEqual(kindOf(ok.id), want, where + ': the right kind'); bad.forEach(c => assert.ok(kindOf(c.id) !== want && kindOf(c.id) !== '?', where + ': ' + c.id));
    assert.strictEqual(new Set(it.cards.map(c => kindOf(c.id))).size, it.cards.length, 'one card of each kind'); assert.ok(!pics.includes('h_medicine')); }
  else if (sk === 'r_pair') { assert.strictEqual(k, stagePic); assert.strictEqual(ok.id, PAIR[stagePic], where + ': what goes with ' + stagePic); assert.ok(bad.every(c => UNRELATED.has(c.id)), where + ': the other cards have nothing to do with it'); }
  else if (sk === 'tl_color' && /^is:/.test(k)) { const lit = readLight(stage); assert.strictEqual(lit, k.slice(3)); assert.strictEqual(ok.id, lit, where + ': the colour of the lit lamp'); assert.deepStrictEqual(it.cards.map(c => c.id), ['red', 'yellow', 'green']); assert.strictEqual(q, 'What color is this light?');
    it.cards.forEach(c => { assert.ok(c.html.includes(`fill="${LIGHT[c.id]}"`) && Object.keys(LIGHT).every(x => x === c.id || !c.html.includes(LIGHT[x])), where + ': the card ' + c.id + ' has its colour'); assert.ok(c.hear && c.hear[0].t === c.id && c.label === c.id, 'a colour card says its colour'); }); }
  else if (sk === 'tl_do' && k.includes(':')) { const lit = readLight(stage), w = k.split(':')[0]; assert.ok(['stop', 'go'].includes(w) && ['red', 'green'].includes(lit) && k === w + ':' + lit, where); assert.strictEqual(q, `Does this light mean ${w}?`);
    assert.deepStrictEqual(it.cards.map(c => c.id), ['yes', 'no']); assert.strictEqual(ok.id, (lit === 'red') === (w === 'stop') ? 'yes' : 'no', where); assert.strictEqual(it.right(ok).parts[1].t, lit === 'red' ? 'Red means stop.' : 'Green means go.'); }
  else if (sk === 'tl_color' || sk === 'tl_which') { assert.deepStrictEqual(it.cards.map(c => readLight(c.html)), ['red', 'yellow', 'green'], where + ': one light of each colour, in the order of the lamps'); assert.deepStrictEqual(it.cards.map(c => c.id), ['red', 'yellow', 'green']);
    assert.ok(it.cards.every(c => !c.hear), 'a light does not say its colour');
    if (sk === 'tl_which') assert.ok(['red', 'green', 'cars_stop', 'cars_go', 'wait', 'turn'].includes(k), where + ': a known question');
    if (sk === 'tl_color') { assert.strictEqual(ok.id, k); assert.deepStrictEqual(it.prompt.map(x => x.t), ['Tap the', k, 'light']); }
    else { assert.strictEqual(ok.id, /\b(stop|wait)\b/.test(q) ? 'red' : 'green', where + ': stop and wait are red'); assert.strictEqual(/\bgo\b/.test(q), ok.id === 'green', where + ': go is green'); assert.ok(!/yellow/i.test(q), 'yellow is not asked'); assert.strictEqual(it.right(ok).parts[1].t, ok.id === 'red' ? 'Red means stop.' : 'Green means go.'); } }
  else if (sk === 'tl_do') { const lit = readLight(stage); assert.strictEqual(k, lit); assert.strictEqual(q, 'What does this light tell us?'); assert.ok(lit === 'red' || lit === 'green', 'only red and green are asked'); assert.strictEqual(ok.id, lit === 'red' ? 'stop' : 'go', where); assert.deepStrictEqual(it.cards.map(c => c.id), ['stop', 'go']); assert.strictEqual(it.right(ok).parts[1].t, lit === 'red' ? 'Red means stop.' : 'Green means go.'); }
  else assert.fail('no facts written for skill ' + sk);
} }
/* the hands-on forms are where they should be: the sorts that were "yes or no" under one picture, and the routines in order */
assert.deepStrictEqual([...hxCount.sort].sort(), Object.keys(SORTH).sort(), 'every sort skill is hands on');
assert.deepStrictEqual([...hxCount.order].sort(), Object.keys(ORDERH).sort(), 'the routines are put in order with the hands');

/* ---------- 3. the lines ---------- */
Object.keys(NEW).forEach(k => { assert.ok(said.has('new_am_safe_' + k), 'line ' + k + ' is used'); });
const everything = Object.values(NEW).concat(Object.values(lessons), G.skills.K.map(s => s.label));
everything.forEach(t => { assert.ok(!(new RegExp('sing' + 'apore', 'i')).test(t)); assert.ok(!/\b(bad|junk|unhealthy|naughty|poison|burn|burns|burned|die|dead|blood|kill|danger|dangerous|scary|stranger|strangers)\b/i.test(t), 'calm words only: ' + t); });
const names = Object.keys(NEW).filter(k => /^n_/.test(k));
names.forEach(k => { assert.ok(Object.values(WORD).includes(NEW[k]), 'a name line is the name of a picture: ' + NEW[k]); assert.ok(asked.has('new_am_safe_' + k), 'a new name is recorded only for a picture the child is asked to find: ' + NEW[k]); });
assert.ok(Object.keys(NEW).length <= 300, 'at most 300 new question lines (' + Object.keys(NEW).length + ')');
Object.values(NEW).forEach(t => assert.ok(t.length <= 60, 'a new line stays short: ' + t));
['wb_w_bin', 'rw_tap', 'rw_socket'].forEach(k => assert.ok(!said.has(k), 'bin, tap and socket are not what an American child says'));
[...TREAT, ...EVERY, ...CLEAN, ...DANGER, ...TOUCH, ...GROWN, 'h_firstaid'].forEach(id => assert.ok(seenPics.has(id), id + ' is used by the trail'));
/* every painting listed for this trail is used, by a question or as a lesson picture */
const lessonPics = T.steps.map(s => s[2]).filter(x => typeof x === 'string');
Object.keys(OWNART).filter(k => k[0] !== '_').forEach(id => assert.ok(seenPics.has(id) || lessonPics.includes(id), 'the painting ' + id + ' is used'));
T.steps.forEach(([title, text]) => { assert.ok(text.length <= 190, title + ': a short lesson'); });
assert.ok(!/kit\.(games|start)|LG\.games|'(amf|aml|amm|snk|nlr|spy|cd|nn)'/.test(src), 'safe.js never plays another game');

/* ---------- 4. every stop has enough different questions: nothing repeats inside a stop ---------- */
T.steps.forEach(([title, , , days], w) => days.forEach((day, d) => day.forEach(([, , ss, q]) => { const at = `week ${w + 1} day ${d + 1} [${ss.join(' ')}] x${q}`, need = plan(ss, q);
  Object.keys(need).forEach(s => assert.ok(pool[s].size >= need[s], `${at}: ${s} has ${pool[s].size} questions, ${need[s]} are asked`));
  for (let r = 0; r < 25; r++) { const recent = [], keys = [];
    for (let i = 0; i < q; i++) { const it = G.make('K', ctx(ss[i % ss.length], { idx: i, recent })); keys.push(it.key); recent.push(it.key); if (recent.length > 6) recent.shift(); }
    assert.strictEqual(new Set(keys).size, q, at + ': a question came twice: ' + keys.join(', ')); }
})));
/* ---------- 5. every skill has at least six different questions, in the normal and in the easy form, so that a week of 50 to 70 questions is not the same two or three over and over.
   A different question is another thing asked or another right picture; other wrong cards beside the same question do not count (the key does not name them).
   WAITING: skills that cannot reach six with the pictures that are painted, with the fewest they must still have. It is empty: add a skill here only with a note of the paintings it waits for. ---------- */
const MIN = 6, WAITING = {};
SKILLS.forEach(s => forms[s].forEach((keys, e) => assert.ok(keys.size >= (WAITING[s] || MIN), `${s}${e ? ' (easy)' : ''}: ${keys.size} different questions, at least ${WAITING[s] || MIN} are wanted`)));
Object.keys(WAITING).forEach(s => assert.ok(SKILLS.includes(s) && WAITING[s] < MIN && pool[s].size < MIN, s + ' no longer waits for paintings: take it off the list'));
const weekQ = T.steps.map(s => s[3].reduce((a, day) => a + day.reduce((b, x) => b + x[3], 0), 0));
weekQ.forEach((n, w) => assert.ok(n >= 50 && n <= 70, `week ${w + 1}: 50 to 70 questions (${n})`));

const newQ = Object.keys(NEW).length, notRec = Object.keys(NEW).filter(k => !recorded('new_am_safe_' + k)).length, lessonNot = Object.keys(lessons).filter(k => !recorded(k)).length;
console.log(`t-map-safe: ok. ${SKILLS.length} skills (${hxCount.sort.size} sort by hand, ${hxCount.order.size} put in order), ${T.steps.length} weeks, ${weekQ.reduce((a, b) => a + b, 0)} questions (${weekQ.join(' ')})`);
console.log(`pools ${SKILLS.map(s => s + ' ' + pool[s].size).join(', ')}`);
console.log(`new lines: ${newQ} question lines (${names.length} of them picture names, ${notRec} not recorded yet) + ${Object.keys(lessons).length} lesson lines (${lessonNot} not recorded yet)`);
console.log(`pictures: ${waiting.size} waiting for painting${waiting.size ? ' (' + [...waiting].sort().join(', ') + ')' : ''}`);
if (process.argv.includes('--clips')) console.log(JSON.stringify(Object.assign(Object.fromEntries(Object.keys(NEW).map(k => ['new_am_safe_' + k, NEW[k]])), lessons), null, 2));

/* Discover the World: a trail of Ollie's Adventure Map (js/trail.js). Ages 3 to 6. First science in twelve weeks:
   living and non-living, animals (farm and wild, water and sky, mothers and babies, homes), plants, weather and what to wear,
   day and night, the five senses, caring for our world, then a big review.
   Every week is five days of two or three short rounds. A week has its own question forms (find it, yes or no, what goes together,
   odd one out); days 4 and 5 mix in the weeks before.
   Pictures: img/map/<id>.webp (tools/map-art/world.json, world_scenes.json, and the m_ and w_ pictures of math.json and words.json).
   Every picture has one name. A name that is already recorded (name_, wb_w_, rw_, sw_w_) is reused; the others are new lines n_<word>.
   Rules the questions keep (checked by tools/t-map-world.js against its own tables): one right card; a wrong card is never a fair answer
   (see the lists below: nothing borderline is offered); a question never repeats inside a round. */
(function (LG) {
  const A = LG.aq, YES = { k: 'fb_yes', t: 'Yes!' }, TRY = { k: 'fb_try', t: "Let's try another one." }, HOW = { k: 'new_am_feel_how', t: 'Listen to Ollie, then tap the picture.' };
  const NEW = {
    right: "That's right!", tap_the: 'Tap the',
    /* week 1 */
    liv_q: 'Which one is living?', liv_not_q: 'Which one is not living?', liv_yn_q: 'Is it living?', liv_clue: 'Living things grow, eat or drink, and breathe.',
    /* week 2 */
    farm_q: 'Which animal lives on a farm?', wild_q: 'Which one is a wild animal?', farm_yn_q: 'Does it live on a farm?',
    /* week 3 */
    water_q: 'Which animal lives in the water?', fly_q: 'Which animal can fly?', water_yn_q: 'Does it live in the water?', fly_yn_q: 'Can it fly?', dry_q: 'Which animal does not live in the water?', fly_clue: 'Animals that fly have wings.',
    /* week 4 */
    baby_q: 'Who is her baby?', mom_q: 'Who is the mother?', babyfind_q: 'Which one is a baby animal?', pair_q: 'Is this a mother and her baby?',
    p_cow: "A cow's baby is a calf.", p_sheep: "A sheep's baby is a lamb.", p_dog: "A dog's baby is a puppy.", p_hen: "A hen's baby is a chick.",
    /* week 5 */
    home_q: 'Where does it live?', who_q: 'Who lives here?', home_yn_q: 'Does it live here?',
    h_kennel: 'A dog lives in a doghouse.', h_nest: 'A bird lives in a nest.', h_barn: 'Cows and horses live in a barn.', h_pond: 'Fish, frogs and ducks live in a pond.',
    /* week 6 */
    plant_q: 'Which one is a plant?', plant_yn_q: 'Is it a plant?', need_q: 'What does a plant need to grow?', need_yn_q: 'Does a plant need this to grow?', into_q: 'The sprout is growing. What will it grow into?',
    plant_clue: 'Plants have green leaves and grow in soil.', need_clue: 'Plants need water and sun.',
    /* week 7 */
    wx_sunny_q: 'Which day is sunny?', wx_rainy_q: 'Which day is rainy?', wx_snowy_q: 'Which day is snowy?', is_sunny_q: 'Is it a sunny day?', is_rainy_q: 'Is it a rainy day?', is_snowy_q: 'Is it a snowy day?', wx_not_q: 'Which day is not sunny?',
    wx_cold_q: 'Which day is cold?', wx_puddle_q: 'On which day are there puddles?', wx_snowman_q: 'On which day can you build a snowman?',
    wx_sunny: 'It is a sunny day.', wx_rainy: 'It is a rainy day.', wx_snowy: 'It is a snowy day.',
    /* week 8 */
    wear_q: 'What do you need for this weather?', when_q: 'When do you wear it?', wear_yn_q: 'Is this good to wear today?',
    wear_sunny: 'A sunny day needs a sun hat and sunglasses.', wear_rainy: 'A rainy day needs a raincoat and boots.', wear_snowy: 'A snowy day needs a warm scarf and coat.',
    /* week 9 */
    day_q: 'Which one is day?', night_q: 'Which one is night?', sky_q: 'What do you see in the sky here?', isday_q: 'Is it day?', isnight_q: 'Is it night?',
    dark_q: 'When is it dark?', light_q: 'When is it light?', bed_q: 'When do we go to bed?', wake_q: 'When do we wake up and play?',
    day_why: 'The sun is out in the day.', night_why: 'The moon and stars come out at night.',
    /* week 10 */
    s_see: 'What do you see with?', s_hear: 'What do you hear with?', s_smell: 'What do you smell with?', s_taste: 'What do you taste with?', s_touch: 'What do you touch with?',
    u_smell: 'Which one can you smell?', u_hear: 'Which one can you hear?', u_taste: 'Which one can you taste?', u_soft: 'Which one feels soft?',
    see_why: 'You see with your eyes.', hear_why: 'You hear with your ears.', smell_why: 'You smell with your nose.', taste_why: 'You taste with your mouth.', touch_why: 'You touch with your hands.',
    /* week 11 */
    clean_q: 'Which park is clean?', litter_q: 'Which park has litter on the ground?', where_q: 'Where does litter go?', off_q: 'What do we turn off to save water?',
    c_clean_q: 'Is this park clean?', c_bin_q: 'Does litter go in the trash can?', c_drop_q: 'Is it okay to drop litter on the ground?', c_off_q: 'Do we turn off the water when we are done?', c_run_q: 'Is it good to leave the water running?',
    bin_why: 'Litter goes in the trash can.', tap_why: 'We turn off the water to save it.',
    /* week 12 */
    odd_q: 'Which one does not belong?', pair2_q: 'What goes with this?', g_animal: 'Which one is an animal?', g_wear: 'Which one can you wear?', g_body: 'Which one is a part of your body?', g_home: 'Which one is an animal home?',
  };
  const L = k => ({ k: 'new_am_world_' + k, t: NEW[k] });

  /* ---------- the pictures and their names: id: [word, recorded clip]; 'new' = a new line n_<id without the prefix>, for the words a week teaches by name; no clip = never said on its own ---------- */
  const N = {
    d_cow: ['cow', 'name_cow'], d_horse: ['horse'], d_sheep: ['sheep'], d_chick: ['chick', 'rw_chick'], d_monkey: ['monkey', 'wb_w_monkey'], d_giraffe: ['giraffe'], d_whale: ['whale', 'rw_whale'], d_dolphin: ['dolphin'], d_crab: ['crab'], d_eagle: ['eagle'],
    d_calf: ['calf', 'new'], d_lamb: ['lamb', 'new'], d_puppy: ['puppy', 'rw_puppy'], d_beehive: ['beehive', 'new'], d_pond: ['pond', 'new'], d_kennel: ['doghouse', 'new'], d_barn: ['barn', 'wb_w_barn'], d_sprout: ['sprout', 'wb_w_sprout'], d_plant: ['plant'], d_wateringcan: ['watering can'],
    d_sunhat: ['sun hat', 'new'], d_boots: ['boots', 'new'], d_raincoat: ['raincoat', 'wb_w_raincoat'], d_scarf: ['scarf', 'new'], d_sunglasses: ['sunglasses', 'new'], d_eye: ['eye', 'rw_eye'], d_ear: ['ear'], d_nose: ['nose', 'rw_nose'], d_mouth: ['mouth'], d_hand: ['hand'],
    d_lemon: ['lemon'], d_icecream: ['ice cream'], d_rainbow: ['rainbow', 'wb_w_rainbow'], d_pillow: ['pillow'], d_feather: ['feather', 'rw_feather'], d_bin: ['trash can', 'new'], d_tap: ['faucet', 'new'], d_bottle: ['bottle', 'new'], d_perfume: ['perfume'], d_radio: ['radio'],
    ds_sunny: ['sunny', 'wb_w_sunny'], ds_rainy: ['rainy'], ds_snowy: ['snowy'], ds_day: ['day', 'rw_day'], ds_night: ['night', 'rw_night'], ds_litter: ['litter'], ds_clean: ['clean', 'sw_w_clean'],
    w_dog: ['dog', 'name_dog'], w_cat: ['cat', 'name_cat'], w_pig: ['pig', 'name_pig'], w_hen: ['hen', 'name_hen'], w_fox: ['fox', 'name_fox'], w_bear: ['bear', 'name_bear'], w_lion: ['lion'], w_goat: ['goat', 'name_goat'], w_snake: ['snake', 'name_snake'],
    w_sun: ['sun', 'name_sun'], w_moon: ['moon', 'name_moon'], w_nest: ['nest', 'name_nest'], w_key: ['key', 'name_key'], w_chair: ['chair', 'name_chair'], w_spoon: ['spoon', 'name_spoon'], w_sock: ['sock', 'name_sock'], w_bell: ['bell', 'rw_bell'], w_bed: ['bed', 'name_bed'],
    w_cap: ['cap', 'name_cap'], w_kite: ['kite', 'name_kite'], w_boat: ['boat', 'name_boat'], w_coat: ['coat', 'rw_coat'], w_umbrella: ['umbrella', 'wb_w_umbrella'],
    m_duck: ['duck', 'name_duck'], m_fish: ['fish', 'name_fish'], m_frog: ['frog', 'name_frog'], m_butterfly: ['butterfly', 'wb_w_butterfly'], m_bird: ['bird', 'wb_w_bird'], m_bunny: ['rabbit', 'wb_w_rabbit'], m_tree: ['tree', 'name_tree'], m_flower: ['flower', 'rw_flower'],
    m_ball: ['ball', 'name_ball'], m_cup: ['cup', 'name_cup'], m_block: ['block', 'rw_block'], m_box: ['box', 'name_box'], m_can: ['can', 'name_can'], m_star: ['star', 'name_star'],
  };
  Object.keys(N).forEach(id => { if (N[id][1] === 'new') NEW['n_' + id.replace(/^[a-z]+_/, '')] = N[id][0]; });
  const W = id => N[id][1] === 'new' ? L('n_' + id.replace(/^[a-z]+_/, '')) : N[id][1] ? { k: N[id][1], t: N[id][0] } : null, Wl = id => (W(id) ? [W(id)] : []);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1), ws = s => s.split(' ');

  /* ---------- the facts ---------- */
  const ANIMAL = ws('d_cow d_horse d_sheep d_chick d_monkey d_giraffe d_whale d_dolphin d_crab d_eagle w_dog w_cat w_pig w_hen w_fox w_bear w_lion w_goat w_snake m_duck m_fish m_frog m_butterfly m_bird m_bunny');
  const PLANT = ws('m_tree m_flower d_sprout d_plant'), LIVING = ANIMAL.concat(PLANT);
  const THING = ws('m_ball m_cup m_block m_box m_can w_key w_chair w_spoon w_sock w_bell w_bed w_cap w_kite w_boat d_radio d_bottle');   // never alive: nothing borderline (no apple, egg, shell, leaf, feather, log)
  const FARM = ws('d_cow d_horse d_sheep d_chick w_pig w_hen w_goat'), WILD = ws('d_monkey d_giraffe w_lion w_bear w_fox w_snake');
  const FARAWAY = ws('d_monkey d_giraffe w_lion w_bear d_whale d_dolphin d_crab');   // never on a farm (a fox, a mouse or a bird may visit one)
  const WATER = ws('d_whale d_dolphin d_crab m_fish'), LAND = ws('d_cow d_horse d_sheep w_pig w_goat d_monkey d_giraffe w_lion d_eagle m_bird m_butterfly w_cat');   // no frog, duck, bear, dog or snake: they swim
  const FLY = ws('d_eagle m_bird m_butterfly'), NOFLY = ws('d_cow d_horse d_sheep w_pig w_goat d_whale d_dolphin d_crab d_monkey d_giraffe w_lion w_bear w_snake m_frog w_dog w_cat');   // no hen, chick or duck
  const BABY = { d_cow: 'd_calf', d_sheep: 'd_lamb', w_dog: 'd_puppy', w_hen: 'd_chick' }, MOMS = Object.keys(BABY), BABIES = MOMS.map(m => BABY[m]), MOM = Object.fromEntries(MOMS.map(m => [BABY[m], m]));
  const HWHY = { d_kennel: 'h_kennel', w_nest: 'h_nest', d_barn: 'h_barn', d_pond: 'h_pond' };
  const PWHY = { d_cow: 'p_cow', d_sheep: 'p_sheep', w_dog: 'p_dog', w_hen: 'p_hen' };
  const GROWN = ws('d_cow d_horse d_sheep w_hen w_goat d_giraffe w_lion d_whale d_eagle');
  /* homes: animal: [home, the homes that are clearly not its home] */
  const HOME = { w_dog: ['d_kennel', ws('w_nest d_pond d_beehive')], m_bird: ['w_nest', ws('d_kennel d_beehive')], d_cow: ['d_barn', ws('d_kennel w_nest d_beehive d_pond')], d_horse: ['d_barn', ws('d_kennel w_nest d_beehive d_pond')],
    m_fish: ['d_pond', ws('d_kennel w_nest d_beehive d_barn')], m_frog: ['d_pond', ws('d_kennel w_nest d_beehive d_barn')], m_duck: ['d_pond', ws('d_kennel d_beehive')] };
  const NOTIN = { d_kennel: ws('d_cow d_horse m_fish m_frog m_bird w_pig d_whale d_giraffe'), w_nest: ws('w_dog d_cow d_horse m_fish m_frog w_pig d_giraffe d_whale'), d_barn: ws('m_fish m_frog d_whale d_dolphin d_crab d_monkey d_giraffe w_lion'), d_pond: ws('d_cow d_horse w_dog d_monkey d_giraffe w_lion d_sheep w_pig') };
  const HOMEWRONG = ws('w_dog+d_pond w_dog+w_nest d_cow+w_nest d_cow+d_kennel d_horse+w_nest m_fish+w_nest m_fish+d_kennel m_fish+d_barn m_frog+d_kennel m_bird+d_kennel d_cow+d_beehive w_dog+d_beehive m_fish+d_beehive');
  const NOTPLANT = ws('d_cow d_chick w_dog w_cat m_frog m_fish m_bird m_butterfly m_ball m_cup m_block w_key w_chair w_sock w_bell d_radio');
  const NEED = { d_wateringcan: 1, w_sun: 1 }, NONEED = ws('w_sock m_ball w_key w_spoon m_block d_radio w_cap w_bell w_chair');
  const WX = ['sunny', 'rainy', 'snowy'], SC = w => 'ds_' + w;
  const WXCLUE = { cold: ['snowy', ['sunny']], puddle: ['rainy', ['sunny', 'snowy']], snowman: ['snowy', ['sunny', 'rainy']] };
  /* clothes: weather: [what is right, what is clearly wrong]. Boots are fair in snow, a coat and an umbrella are fair in rain, sunglasses are fair in snow: none of those is ever a wrong card there. */
  const WEAR = { sunny: [ws('d_sunhat d_sunglasses'), ws('d_raincoat d_boots d_scarf w_coat')], rainy: [ws('d_raincoat d_boots w_umbrella'), ws('d_sunhat d_sunglasses')], snowy: [ws('d_scarf w_coat'), ['d_sunhat']] };
  const WHEN = { d_sunhat: ['sunny', ['rainy', 'snowy']], d_sunglasses: ['sunny', ['rainy']], d_raincoat: ['rainy', ['sunny']], d_boots: ['rainy', ['sunny']], d_scarf: ['snowy', ['sunny']], w_coat: ['snowy', ['sunny']] };
  const WEAROK = ws('sunny+d_sunhat sunny+d_sunglasses rainy+d_raincoat rainy+d_boots snowy+d_scarf snowy+w_coat snowy+d_boots'), WEARBAD = ws('sunny+d_raincoat sunny+d_boots sunny+d_scarf sunny+w_coat rainy+d_sunhat rainy+d_sunglasses snowy+d_sunhat');
  const SKY = { 'day+w_sun': ['w_moon', 'm_star'], 'night+w_moon': ['w_sun'], 'night+m_star': ['w_sun'] };
  const DNYES = ws('ds_day+isday ds_night+isnight'), DNNO = ws('ds_day+isnight ds_night+isday');
  const DNDO = { dark: 'night', light: 'day', bed: 'night', wake: 'day' };
  /* senses: sense: [body part, parts that are clearly wrong]. Nose and mouth are never offered against each other for smell and taste; for touch only the eye and the ear are wrong cards. */
  const SENSE = { see: ['d_eye', ws('d_ear d_nose d_mouth d_hand')], hear: ['d_ear', ws('d_eye d_nose d_mouth d_hand')], smell: ['d_nose', ws('d_eye d_ear d_hand')], taste: ['d_mouth', ws('d_eye d_ear d_hand')], touch: ['d_hand', ws('d_eye d_ear')] };
  const THINGSENSE = { d_rainbow: 'see', d_radio: 'hear', d_perfume: 'smell', m_flower: 'smell', d_lemon: 'taste', d_icecream: 'taste', d_pillow: 'touch', d_feather: 'touch' };
  const USE = { d_perfume: ['smell', ws('d_rainbow d_radio d_pillow d_feather')], m_flower: ['smell', ws('d_rainbow d_radio d_pillow d_feather')], d_radio: ['hear', ws('d_rainbow d_lemon d_pillow d_feather m_flower')],
    d_lemon: ['taste', ws('d_rainbow d_radio d_pillow d_feather')], d_icecream: ['taste', ws('d_rainbow d_radio d_pillow d_feather')], d_pillow: ['soft', ws('d_radio w_key w_spoon m_block')], d_feather: ['soft', ws('d_radio w_key w_spoon m_block')] };
  const USEWHY = { smell: 'smell_why', hear: 'hear_why', taste: 'taste_why', soft: 'touch_why' };
  const PARTS = ws('d_eye d_ear d_nose d_mouth d_hand'), PARTWHY = { d_eye: 'see_why', d_ear: 'hear_why', d_nose: 'smell_why', d_mouth: 'taste_why', d_hand: 'touch_why' };
  /* caring: key: [picture, question, yes?, why] */
  const CARE = { clean1: ['ds_clean', 'c_clean_q', true, null], clean0: ['ds_litter', 'c_clean_q', false, 'bin_why'], bin: ['d_bin', 'c_bin_q', true, 'bin_why'], drop: ['ds_litter', 'c_drop_q', false, 'bin_why'], off: ['d_tap', 'c_off_q', true, 'tap_why'], run: ['d_tap', 'c_run_q', false, 'tap_why'] };
  const NOTBIN = ws('d_pond w_nest d_kennel w_bed');
  /* review */
  const CLOTHES = ws('d_sunhat d_boots d_raincoat d_scarf d_sunglasses w_coat w_sock w_cap'), HOMES = ws('d_kennel w_nest d_barn d_beehive'), RVA = ws('d_cow w_dog m_frog d_monkey d_whale w_pig m_bird m_fish d_horse d_sheep d_giraffe w_lion');
  const TOYS = ws('m_ball m_cup m_block w_key w_chair w_spoon w_bell w_kite');
  const GROUP = { animal: [ws('d_cow d_monkey d_whale w_dog m_frog m_bird w_pig m_fish'), PLANT.concat(CLOTHES, PARTS, HOMES, TOYS)], wear: [CLOTHES, RVA.concat(PLANT, HOMES, TOYS, PARTS)], body: [PARTS, RVA.concat(CLOTHES, TOYS, PLANT)], home: [HOMES, RVA.concat(CLOTHES, TOYS, PARTS)] };
  const CAT = { A: RVA, C: ws('d_sunhat d_boots d_raincoat d_scarf d_sunglasses w_coat'), B: PARTS, P: PLANT, H: HOMES, T: TOYS };
  const ODD = ws('A+C A+T C+A C+P B+A B+T P+T P+C H+C H+B');   // three of the first kind and one of the second
  const ODDKEYS = [].concat(...ODD.map(o => CAT[o[2]].slice(0, 3).map(p => o[0] + '+' + p)));
  /* what goes together: picture: [its partner, clearly wrong partners, why] */
  const PAIR = { d_calf: ['d_cow', ws('d_sheep w_hen w_dog'), 'p_cow'], d_lamb: ['d_sheep', ws('d_cow w_hen w_dog'), 'p_sheep'], d_puppy: ['w_dog', ws('d_cow d_sheep w_hen'), 'p_dog'], d_chick: ['w_hen', ws('d_cow d_sheep w_dog'), 'p_hen'],
    w_nest: ['m_bird', ws('w_dog d_cow m_fish'), 'h_nest'], d_kennel: ['w_dog', ws('d_cow m_fish m_bird'), 'h_kennel'], ds_rainy: ['d_raincoat', ws('d_sunhat d_sunglasses'), 'wear_rainy'], ds_snowy: ['d_scarf', ['d_sunhat'], 'wear_snowy'],
    ds_sunny: ['d_sunhat', ws('d_raincoat d_scarf d_boots'), 'wear_sunny'], ds_night: ['w_moon', ws('w_sun d_sunhat d_sunglasses'), 'night_why'], d_ear: ['d_radio', ws('d_rainbow d_lemon d_pillow'), 'hear_why'], d_nose: ['d_perfume', ws('d_rainbow d_radio d_pillow'), 'smell_why'],
    d_mouth: ['d_icecream', ws('d_radio d_rainbow d_pillow'), 'taste_why'], d_sprout: ['d_wateringcan', ws('w_sock m_ball w_key'), 'need_clue'], d_bottle: ['d_bin', ws('d_pond w_nest w_bed'), 'bin_why'] };
  /* names that are too close to ask one against the other in "Tap the ..." */
  const NEAR = { w_hen: ['d_chick'], d_chick: ['w_hen'], d_sheep: ['w_goat', 'd_lamb'], w_goat: ['d_sheep', 'd_lamb'], d_lamb: ['d_sheep', 'w_goat'], d_cow: ['d_calf'], d_calf: ['d_cow'], w_fox: ['w_dog'], d_raincoat: ['w_coat'], w_coat: ['d_raincoat'], d_bin: ['m_can'], d_bottle: ['d_perfume'] };

  /* ---------- the question forms ---------- */
  const stage = pics => `<div class="aq-stage">${pics.map(p => `<img class="aq-img" ${pics.length > 1 ? 'style="max-width:46%;margin:0 1%" ' : ''}src="img/map/${p}.webp" alt="${N[p] ? N[p][0] : ''}" draggable="false">`).join('')}</div>`;
  const boardOf = pics => it => `<div class="aq-board">${stage(pics)}<div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`;
  const txt = parts => parts.map(x => x.t).join(' ');
  /* find it: one right picture and one to three clearly wrong ones; o.stage = pictures shown above the cards */
  function Q(c, o) {
    const ask = [].concat(o.ask), n = o.n || (c.easy ? 2 : 3), wrong = c.shuffle(o.wrong.filter(x => x !== o.right)).slice(0, n - 1);
    const cards = c.shuffle([o.right].concat(wrong)).map(p => ({ id: p, label: N[p][0], ok: p === o.right, cls: 'aq-card', html: A.img(p, N[p][0]), hear: o.name || !W(p) ? null : [W(p)] }));   // in "Tap the cow" a speaker on the card would say the answer
    const named = !o.noName && !!W(o.right), why = (named ? [W(o.right)] : []).concat(o.why ? [].concat(o.why) : []), q = o.name ? `Tap the ${N[o.right][0]}.` : txt(ask);
    const said = why.map((x, i) => named && i === 0 ? cap(x.t) + '.' : x.t).join(' ');
    const it = { type: 'find', answer: o.right, cards, cls: (o.stage ? 'aq aq-scene n' : 'aq n') + cards.length, caption: q, prompt: ask, target: '<span class="aq-ask">?</span>',
      hint2: o.clue ? [o.clue].concat(ask) : ask, hint2Caption: o.clue ? o.clue.t : q, hint2Drop: true, hint3: why, hint3Caption: (said || 'This one!') + ' Can you tap it?',
      right: () => ({ caption: ('Yes! ' + said).trim(), parts: [YES].concat(why) }),
      wrong: cd => ({ caption: cap(N[cd.id][0]) + '.', parts: Wl(cd.id).concat([TRY]) }) };
    if (o.stage) it.board = boardOf(o.stage);
    return it;
  }
  /* yes or no: a picture, a question, two cards (yes is always on the left) */
  const MARK = { yes: '<svg viewBox="0 0 100 100" style="flex:1 1 0;min-height:0;max-width:70%" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#3fc46a"/><path d="M28 52l15 15 30-33" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    no: '<svg viewBox="0 0 100 100" style="flex:1 1 0;min-height:0;max-width:70%" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#ff5a5f"/><path d="M33 33l34 34M67 33l-34 34" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/></svg>' };
  const YN = { yes: { k: 'sw_w_yes', t: 'yes' }, no: { k: 'sw_w_no', t: 'no' } };
  function B(c, o) {
    const ask = [].concat(o.ask), ans = o.yes ? 'yes' : 'no', why = [YN[ans]].concat(o.why ? [].concat(o.why) : []);
    const cards = ['yes', 'no'].map(k => ({ id: k, label: cap(k), ok: k === ans, cls: 'aq-card', html: MARK[k] + `<span class="aq-word">${cap(k)}</span>`, hear: [YN[k]] }));
    return { type: 'yesno', answer: ans, cards, cls: 'aq aq-scene n2', board: boardOf(o.stage), caption: txt(ask), prompt: ask, target: '<span class="aq-ask">?</span>',
      hint2: o.clue ? [o.clue].concat(ask) : ask, hint2Caption: o.clue ? o.clue.t : txt(ask), hint2Drop: true, hint3: why, hint3Caption: cap(ans) + '. ' + (o.why ? txt([].concat(o.why)) + ' ' : '') + 'Can you tap it?',
      right: () => ({ caption: ((o.yes ? 'Yes! ' : "That's right! ") + (o.why ? txt([].concat(o.why)) : '')).trim(), parts: [o.yes ? YES : L('right')].concat(o.why ? [].concat(o.why) : []) }),
      wrong: () => ({ caption: 'Look again.', parts: [TRY] }) };
  }
  /* a question not asked lately; for yes or no, yes and no come about equally often */
  const bal = (yes, no) => (c, pre) => { const r = new Set(c.recent || []), y = yes.filter(x => !r.has(pre + x)), n = no.filter(x => !r.has(pre + x)), first = c.pick([true, false]) ? [y, n] : [n, y];
    return c.pick(first[0].length ? first[0] : first[1].length ? first[1] : yes.concat(no)); };
  const SK = [];
  const skill = (id, label, kind, keys, build) => SK.push({ id, label, kind, make: c => { const k = typeof keys === 'function' ? keys(c, id + ':') : A.fresh(c, keys, id + ':'); const it = build(c, k); it.key = id + ':' + k; return it; } });
  const nameQ = (id, label, list) => skill(id, label, 'look', list, (c, p) => Q(c, { name: true, ask: [L('tap_the'), W(p)], right: p, wrong: list.filter(x => !(NEAR[p] || []).includes(x)), n: c.easy ? 2 : 3 }));
  const two = k => k.split('+');

  /* week 1: living and non-living */
  skill('liv_find', 'Living things', 'look', LIVING, (c, p) => Q(c, { ask: L('liv_q'), right: p, wrong: THING, clue: L('liv_clue') }));
  skill('liv_not', 'Things that are not living', 'match', THING, (c, p) => Q(c, { ask: L('liv_not_q'), right: p, wrong: LIVING, clue: L('liv_clue') }));
  skill('liv_yn', 'Living or not: yes or no', 'yes', bal(LIVING, THING), (c, p) => B(c, { ask: L('liv_yn_q'), stage: [p], yes: LIVING.includes(p), clue: L('liv_clue') }));
  /* week 2: farm animals and wild animals */
  nameQ('nm_animal', 'Animal names', ws('d_cow d_chick w_pig w_hen w_goat d_monkey w_bear w_fox w_snake'));
  skill('farm_find', 'Farm animals', 'look', FARM, (c, p) => Q(c, { ask: L('farm_q'), right: p, wrong: FARAWAY }));
  skill('wild_find', 'Wild animals', 'look', WILD, (c, p) => Q(c, { ask: L('wild_q'), right: p, wrong: FARM }));
  skill('farm_yn', 'On a farm: yes or no', 'yes', bal(FARM, FARAWAY), (c, p) => B(c, { ask: L('farm_yn_q'), stage: [p], yes: FARM.includes(p) }));
  /* week 3: animals in the water and in the sky */
  skill('water_find', 'Animals that live in the water', 'look', WATER, (c, p) => Q(c, { ask: L('water_q'), right: p, wrong: LAND }));
  skill('fly_find', 'Animals that fly', 'look', FLY, (c, p) => Q(c, { ask: L('fly_q'), right: p, wrong: NOFLY, clue: L('fly_clue') }));
  skill('water_yn', 'In the water: yes or no', 'yes', bal(WATER, LAND), (c, p) => B(c, { ask: L('water_yn_q'), stage: [p], yes: WATER.includes(p) }));
  skill('fly_yn', 'Can it fly: yes or no', 'yes', bal(FLY, NOFLY), (c, p) => B(c, { ask: L('fly_yn_q'), stage: [p], yes: FLY.includes(p), clue: L('fly_clue') }));
  skill('water_odd', 'The animal that does not live in the water', 'match', LAND, (c, p) => { const n = c.easy ? 3 : 4, wet = c.shuffle(WATER).slice(0, n - 1); return Q(c, { ask: L('dry_q'), right: p, wrong: wet, n }); });
  /* week 4: mothers and babies */
  nameQ('nm_baby', 'Baby animal names', BABIES);
  skill('baby_of', "A mother's baby", 'match', MOMS, (c, m) => Q(c, { ask: L('baby_q'), stage: [m], right: BABY[m], wrong: BABIES, n: 3, why: L(PWHY[m]), noName: true }));
  skill('mom_of', "A baby's mother", 'match', BABIES, (c, b) => Q(c, { ask: L('mom_q'), stage: [b], right: MOM[b], wrong: MOMS, n: 3, why: L(PWHY[MOM[b]]), noName: true }));
  skill('baby_find', 'Baby animals', 'look', BABIES, (c, b) => Q(c, { ask: L('babyfind_q'), right: b, wrong: GROWN, why: L(PWHY[MOM[b]]), noName: true }));
  skill('pair_yn', 'Mother and baby: yes or no', 'yes', bal(MOMS.map(m => m + '+' + BABY[m]), [].concat(...MOMS.map(m => BABIES.filter(b => b !== BABY[m]).map(b => m + '+' + b)))), (c, k) => { const [m, b] = two(k);
    return B(c, { ask: L('pair_q'), stage: [m, b], yes: BABY[m] === b, why: L(PWHY[m]) }); });
  /* week 5: animal homes */
  nameQ('nm_home', 'Names of animal homes', ws('d_kennel w_nest d_barn d_pond d_beehive'));
  skill('home_of', "An animal's home", 'match', Object.keys(HOME), (c, a) => Q(c, { ask: L('home_q'), stage: [a], right: HOME[a][0], wrong: HOME[a][1], n: 3, why: L(HWHY[HOME[a][0]]), noName: true }));
  skill('who_lives', 'Who lives in this home', 'match', Object.keys(HOME), (c, a) => Q(c, { ask: L('who_q'), stage: [HOME[a][0]], right: a, wrong: NOTIN[HOME[a][0]], n: 3, why: L(HWHY[HOME[a][0]]), noName: true }));
  skill('home_yn', 'Animal and home: yes or no', 'yes', bal(Object.keys(HOME).map(a => a + '+' + HOME[a][0]), HOMEWRONG), (c, k) => { const [a, h] = two(k);
    return B(c, { ask: L('home_yn_q'), stage: [a, h], yes: HOME[a][0] === h, why: L(HWHY[HOME[a][0]]) }); });
  /* week 6: plants grow */
  skill('plant_find', 'Plants', 'look', PLANT, (c, p) => Q(c, { ask: L('plant_q'), right: p, wrong: NOTPLANT, clue: L('plant_clue') }));
  skill('plant_yn', 'Is it a plant: yes or no', 'yes', bal(PLANT, NOTPLANT), (c, p) => B(c, { ask: L('plant_yn_q'), stage: [p], yes: PLANT.includes(p), clue: L('plant_clue') }));
  skill('plant_need', 'What a plant needs', 'match', Object.keys(NEED), (c, p) => Q(c, { ask: L('need_q'), right: p, wrong: NONEED, why: L('need_clue') }));
  skill('need_yn', 'Does a plant need it: yes or no', 'yes', bal(Object.keys(NEED), NONEED), (c, p) => B(c, { ask: L('need_yn_q'), stage: [p], yes: !!NEED[p], why: L('need_clue') }));
  skill('grow_into', 'What a sprout grows into', 'match', ['d_plant', 'm_tree', 'm_flower'], (c, p) => Q(c, { ask: L('into_q'), stage: ['d_sprout'], right: p, wrong: ws('d_chick m_ball w_sock m_frog w_key m_cup'), n: 3, clue: L('plant_clue') }));
  /* week 7: sunny, rainy, snowy */
  skill('wx_name', 'Sunny, rainy or snowy', 'look', WX, (c, w) => Q(c, { ask: L('wx_' + w + '_q'), right: SC(w), wrong: WX.map(SC), n: c.easy ? 2 : 3, why: L('wx_' + w), noName: true }));
  skill('wx_yn', 'The weather: yes or no', 'yes', bal(WX.map(w => w + '+' + w), [].concat(...WX.map(w => WX.filter(x => x !== w).map(x => w + '+' + x)))), (c, k) => { const [w, q] = two(k);
    return B(c, { ask: L('is_' + q + '_q'), stage: [SC(w)], yes: w === q, why: L('wx_' + w) }); });
  skill('wx_not', 'The day that is not sunny', 'match', ['rainy', 'snowy'], (c, w) => Q(c, { ask: L('wx_not_q'), right: SC(w), wrong: ['ds_sunny', 'ds_day'], n: 3, why: L('wx_' + w), noName: true }));
  skill('wx_clue', 'Weather clues', 'match', Object.keys(WXCLUE), (c, k) => Q(c, { ask: L('wx_' + k + '_q'), right: SC(WXCLUE[k][0]), wrong: WXCLUE[k][1].map(SC), n: 3, why: L('wx_' + WXCLUE[k][0]), noName: true }));
  /* week 8: what to wear */
  nameQ('nm_wear', 'Names of clothes', ws('d_sunhat d_sunglasses d_raincoat d_boots d_scarf w_umbrella w_coat'));
  skill('wear_for', 'What to wear for the weather', 'match', [].concat(...WX.map(w => WEAR[w][0].map(p => w + '+' + p))), (c, k) => { const [w, p] = two(k); return Q(c, { ask: L('wear_q'), stage: [SC(w)], right: p, wrong: WEAR[w][1], n: 3, why: L('wear_' + w) }); });
  skill('wear_when', 'When to wear it', 'match', Object.keys(WHEN), (c, p) => Q(c, { ask: L('when_q'), stage: [p], right: SC(WHEN[p][0]), wrong: WHEN[p][1].map(SC), n: 3, why: L('wear_' + WHEN[p][0]), noName: true }));
  skill('wear_yn', 'Good to wear today: yes or no', 'yes', bal(WEAROK, WEARBAD), (c, k) => { const [w, p] = two(k); return B(c, { ask: L('wear_yn_q'), stage: [SC(w), p], yes: WEAROK.includes(k), why: k === 'snowy+d_boots' ? null : L('wear_' + w) }); });
  /* week 9: day and night */
  skill('dn_which', 'Day or night', 'look', ['day', 'night'], (c, d) => Q(c, { ask: L(d + '_q'), right: 'ds_' + d, wrong: ['ds_day', 'ds_night'], n: 2, why: L(d + '_why'), noName: true }));
  skill('dn_sky', 'What is in the sky', 'match', Object.keys(SKY), (c, k) => { const [d, p] = two(k); return Q(c, { ask: L('sky_q'), stage: ['ds_' + d], right: p, wrong: SKY[k], n: 3, why: L(d + '_why') }); });
  skill('dn_yn', 'Day and night: yes or no', 'yes', bal(DNYES, DNNO), (c, k) => { const [p, q] = two(k); return B(c, { ask: L(q + '_q'), stage: [p], yes: DNYES.includes(k), why: L(p === 'ds_day' ? 'day_why' : 'night_why') }); });
  skill('dn_do', 'What happens in the day and at night', 'match', Object.keys(DNDO), (c, k) => Q(c, { ask: L(k + '_q'), right: 'ds_' + DNDO[k], wrong: ['ds_day', 'ds_night'], n: 2, why: L(DNDO[k] + '_why') }));
  /* week 10: my five senses */
  skill('sense_part', 'Which part of the body for each sense', 'look', Object.keys(SENSE), (c, s) => Q(c, { ask: L('s_' + s), right: SENSE[s][0], wrong: SENSE[s][1], n: 3, why: L(s + '_why'), noName: true }));
  skill('sense_thing', 'How we notice a thing', 'match', Object.keys(THINGSENSE), (c, p) => { const s = THINGSENSE[p]; return Q(c, { ask: L('s_' + s), stage: [p], right: SENSE[s][0], wrong: SENSE[s][1], n: 3, why: L(s + '_why'), noName: true }); });
  skill('sense_use', 'What we can smell, hear, taste and feel', 'match', Object.keys(USE), (c, p) => Q(c, { ask: L('u_' + USE[p][0]), right: p, wrong: USE[p][1], n: 3, why: L(USEWHY[USE[p][0]]) }));
  /* week 11: caring for our world */
  nameQ('nm_care', 'Trash can, faucet, bottle', ws('d_bin d_tap d_bottle m_cup m_box'));
  skill('care_which', 'A clean park and a park with litter', 'look', ['clean', 'litter'], (c, k) => Q(c, { ask: L(k + '_q'), right: 'ds_' + k, wrong: ['ds_clean', 'ds_litter'], n: 2, why: k === 'litter' ? L('bin_why') : null }));
  skill('care_do', 'Where litter goes and saving water', 'match', ['d_bottle', 'ds_litter', 'off'], (c, k) => k === 'off' ? Q(c, { ask: L('off_q'), right: 'd_tap', wrong: ws('d_bin d_bottle m_ball m_cup'), n: 3, why: L('tap_why') })
    : Q(c, { ask: L('where_q'), stage: [k], right: 'd_bin', wrong: NOTBIN, n: 3, why: L('bin_why'), noName: true }));
  skill('care_yn', 'Caring for our world: yes or no', 'yes', bal(Object.keys(CARE).filter(k => CARE[k][2]), Object.keys(CARE).filter(k => !CARE[k][2])), (c, k) => B(c, { ask: L(CARE[k][1]), stage: [CARE[k][0]], yes: CARE[k][2], why: CARE[k][3] ? L(CARE[k][3]) : null }));
  /* week 12: big review */
  skill('rv_group', 'Animals, clothes, body parts and homes', 'look', [].concat(...Object.keys(GROUP).map(g => GROUP[g][0].map(p => g + '+' + p))), (c, k) => { const [g, p] = two(k); return Q(c, { ask: L('g_' + g), right: p, wrong: GROUP[g][1], n: c.easy ? 3 : 4, why: PARTWHY[p] ? L(PARTWHY[p]) : null, noName: !!PARTWHY[p] }); });
  skill('rv_pair', 'What goes together', 'match', Object.keys(PAIR), (c, p) => Q(c, { ask: L('pair2_q'), stage: [p], right: PAIR[p][0], wrong: PAIR[p][1], n: 3, why: L(PAIR[p][2]) }));
  skill('rv_odd', 'Odd one out', 'match', ODDKEYS, (c, k) => { const [s, p] = two(k), n = c.easy ? 3 : 4; return Q(c, { ask: L('odd_q'), right: p, wrong: c.shuffle(CAT[s]).slice(0, n - 1), n, why: PARTWHY[p] ? L(PARTWHY[p]) : null, noName: !!PARTWHY[p] }); });

  A.game({ id: 'amd', how: HOW, level: 'K', skills: SK, newLines: NEW });

  /* ---------- the weeks: [title, what Ollie says, lesson picture, five days]; a day: two or three stops [game, level, skills, questions, kind] ---------- */
  const KIND = Object.fromEntries(SK.map(s => [s.id, s.kind]));
  const s = (skills, n, kind) => { const list = ws(skills); return ['amd', 'K', list, n, kind || KIND[list[0]]]; };
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.world = { id: 'world', name: 'Discover the World', sub: 'Ages 3 to 6', icon: 'ic_world', col: '#3fc46a', per: 4,
    lands: [['Animal Meadow', '#3fc46a'], ['Weather Garden', '#4d96ff'], ['Wonder Hill', '#ff9f43']],
    kinds: { look: ['Find it', '#3fc46a', 'd_cow'], yes: ['Yes or no', '#4d96ff', 'd_rainbow'], match: ['What goes together', '#ff9f43', 'w_nest'] },
    steps: [
      ['Living and non-living', 'Living things grow, eat or drink, and breathe. Animals and plants are living. A ball and a cup are not living.', 'm_tree', [
        [s('liv_find', 5), s('liv_yn', 5)],
        [s('liv_find', 5), s('liv_yn', 6)],
        [s('liv_not', 5), s('liv_yn', 5)],
        [s('liv_find liv_not', 6), s('liv_yn', 5)],
        [s('liv_find', 4), s('liv_not', 4), s('liv_yn', 4)]]],
      ['Farm animals and wild animals', 'Cows, sheep, pigs and hens live on a farm. Lions, monkeys, bears and giraffes are wild animals.', 'd_barn', [
        [s('nm_animal', 5), s('farm_find', 5)],
        [s('nm_animal', 3), s('farm_find', 4), s('wild_find', 4)],
        [s('farm_yn', 6), s('wild_find', 4)],
        [s('farm_find wild_find', 6), s('liv_find liv_not', 4)],
        [s('farm_find wild_find', 4), s('farm_yn', 4), s('liv_yn liv_not', 4)]]],
      ['Animals in the water and in the sky', 'Whales, dolphins, crabs and fish live in the water. Birds and butterflies have wings and can fly.', 'd_whale', [
        [s('water_find', 4), s('fly_find', 3), s('water_yn', 4)],
        [s('water_find fly_find', 5), s('water_yn', 3), s('fly_yn', 3)],
        [s('water_odd', 5), s('fly_yn', 5)],
        [s('water_find fly_find', 4), s('water_odd', 3), s('farm_find wild_find', 4)],
        [s('water_yn fly_yn', 4), s('water_odd water_find fly_find', 4), s('farm_yn liv_yn', 4)]]],
      ['Mothers and babies', 'Baby animals grow up to look like their mothers. A cow has a calf, a sheep has a lamb, a dog has a puppy, and a hen has a chick.', 'd_lamb', [
        [s('nm_baby', 3), s('baby_of', 4), s('baby_find', 3)],
        [s('baby_of', 4), s('mom_of', 4), s('baby_find', 3)],
        [s('pair_yn', 6), s('mom_of', 4)],
        [s('baby_of mom_of', 4), s('pair_yn', 3), s('water_find fly_find farm_find', 4)],
        [s('baby_of mom_of baby_find', 6), s('pair_yn', 3), s('wild_find liv_not', 3)]]],
      ['Animal homes', 'Animals have homes too. A bird lives in a nest, a dog in a doghouse, a cow in a barn, and a frog in a pond. Bees live in a beehive.', 'w_nest', [
        [s('nm_home', 4), s('home_of', 6)],
        [s('home_of', 4), s('who_lives', 4), s('nm_home', 3)],
        [s('home_yn', 6), s('who_lives', 5)],
        [s('home_of who_lives', 6), s('baby_of mom_of', 4)],
        [s('home_of who_lives', 4), s('home_yn', 4), s('pair_yn water_yn fly_yn', 4)]]],
      ['Plants grow', 'A seed grows into a little sprout, then into a big plant. Plants need water and sun to grow.', 'd_sprout', [
        [s('plant_find', 4), s('plant_yn', 4), s('plant_need', 2)],
        [s('plant_find', 4), s('plant_need grow_into', 4), s('plant_yn', 3)],
        [s('need_yn', 6), s('grow_into plant_need', 4)],
        [s('plant_find plant_need', 4), s('need_yn', 3), s('liv_find liv_not', 4)],
        [s('plant_yn need_yn', 4), s('grow_into plant_need plant_find', 5), s('home_of who_lives', 3)]]],
      ['Sunny, rainy, snowy', 'Look outside! Is it sunny, rainy or snowy? The weather changes from day to day.', 'ds_rainy', [
        [s('wx_name', 3), s('wx_yn', 5), s('wx_not', 2)],
        [s('wx_name wx_not', 5), s('wx_yn', 5)],
        [s('wx_clue', 3), s('wx_yn', 5), s('wx_not', 2)],
        [s('wx_name wx_clue', 4), s('wx_yn', 3), s('plant_need need_yn', 4)],
        [s('wx_name wx_clue wx_yn', 6), s('wx_not plant_find liv_yn', 3), s('home_of', 3)]]],
      ['What to wear', 'On a sunny day we wear a sun hat and sunglasses. On a rainy day, a raincoat and boots. On a snowy day, a warm scarf and coat.', 'd_raincoat', [
        [s('nm_wear', 5), s('wear_for', 5)],
        [s('nm_wear', 3), s('wear_for', 4), s('wear_when', 4)],
        [s('wear_yn', 6), s('wear_when', 4)],
        [s('wear_for wear_when', 6), s('wx_name wx_clue', 4)],
        [s('wear_for wear_when', 4), s('wear_yn', 4), s('wx_yn need_yn', 4)]]],
      ['Day and night', 'In the day the sun shines and it is light. At night it is dark, and we see the moon and the stars.', 'ds_night', [
        [s('dn_sky dn_which', 5), s('dn_yn', 4), s('dn_which', 2)],
        [s('dn_sky dn_which', 4), s('dn_do', 3), s('dn_yn', 4)],
        [s('dn_do', 4), s('dn_yn', 4), s('dn_sky', 3)],
        [s('dn_do dn_sky', 5), s('dn_which dn_yn', 3), s('wear_for wx_name', 4)],
        [s('dn_do dn_yn', 6), s('dn_sky dn_which', 3), s('wear_when wx_clue', 3)]]],
      ['My five senses', 'We see with our eyes, hear with our ears, smell with our nose, taste with our mouth, and touch with our hands.', 'd_rainbow', [
        [s('sense_part', 5), s('sense_thing', 5)],
        [s('sense_part', 5), s('sense_thing', 6)],
        [s('sense_use', 6), s('sense_thing', 4)],
        [s('sense_part sense_use', 6), s('dn_do dn_sky', 4)],
        [s('sense_thing sense_use', 4), s('sense_part', 4), s('dn_yn wear_for', 4)]]],
      ['Caring for our world', 'We take care of our world. Litter goes in the trash can, and we turn off the water when we are done.', 'ds_clean', [
        [s('nm_care care_which', 5), s('care_do', 3), s('nm_care', 3)],
        [s('care_do', 3), s('care_yn', 5), s('care_which', 2)],
        [s('care_yn', 6), s('care_do care_which', 4)],
        [s('care_do care_which', 4), s('care_yn', 3), s('sense_part sense_use', 4)],
        [s('care_yn', 4), s('care_do nm_care', 4), s('liv_find plant_need dn_do', 4)]]],
      ['Big review', "You know so much about our world! Let's play a little of everything.", 'ic_world', [
        [s('rv_group', 6), s('rv_pair', 5)],
        [s('rv_group', 4), s('rv_pair', 4), s('rv_odd', 4)],
        [s('rv_odd', 6), s('liv_yn farm_yn fly_yn', 3), s('pair_yn home_yn', 3)],
        [s('rv_pair rv_odd', 4), s('wear_for dn_do sense_part', 4), s('plant_need care_do wx_clue', 4)],
        [s('rv_group rv_odd rv_pair', 6), s('baby_of who_lives sense_use', 3), s('care_yn need_yn wear_yn', 3)]]],
    ] };
})(window.LG = window.LG || {});

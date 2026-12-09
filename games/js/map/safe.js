/* Healthy & Safe: a trail of Ollie's Adventure Map (js/trail.js). Ages 3 to 6. Twenty-four weeks of five days in six lands.
   Weeks 1 to 12: everyday foods and sometimes treats (no food is ever called bad), water, brushing teeth, washing hands, bath time and tissues,
   sleep, who can help, things that are not for touching ("stop and ask a grown-up", said calmly), and crossing the street with a traffic light
   drawn here as SVG (red on top, yellow in the middle, green at the bottom, one lamp lit, no words).
   Weeks 13 to 24: my body, the senses that keep us safe, germs and coughs, a healthy plate, sun, rain and snow, fire safety, safe at home,
   grown-ups I trust, the doctor and the dentist, listening to your body, moving and resting, and safe on the go (car seat, helmet, life jacket).
   Only what can be learned on a screen; the moving and the real-world practice are done with the grown-up (the week guides say how).
   Pictures: img/map/<id>.webp (tools/map-art/safe.json, plus single objects of the other trails). Question forms: name it, choose it,
   odd one out, what do you need, what comes first, which light, and the hands-on forms of js/aq.js: sort it (things go into two or three
   labelled bins) and put it in order (the steps of washing hands, brushing teeth, getting ready for bed, crossing the street).
   Every skill has at least six different questions (tools/t-map-safe.js counts them): the same idea is asked with other pictures, in other
   little stories and from the other side ("Which one is not a drink?"). A choice of pictures is four cards, three in the easy form. */
(function (LG) {
  const A = LG.aq, R = (k, t) => ({ k, t }), YES = R('fb_yes', 'Yes!'), GREAT = R('cel_great', 'Great job!'), TRY = R('fb_try', "Let's try another one."), TAP = R('snk_tapthe', 'Tap the');
  const NEW = {
    /* food and drink */
    eat_q: 'Which one can you eat?', eat_yn: 'Is this good to eat?', notfood_q: 'Which one is not food?',
    treat_q: 'Which one is a sometimes treat?', every_q: 'Which one is good for every day?',
    sort_q: 'Is this good for every day, or a sometimes treat?', w_every: 'Good for every day.', w_some: 'A sometimes treat.',
    drink_q: 'Which one can you drink?', drink_yn: 'Is this a drink?',
    thirsty: 'You are thirsty.', hot_play: 'You ran and played, and now you are hot.', best_q: 'Which drink is best?', best_why: 'Water is the best drink.',
    notdrink_q: 'Which one is not a drink?', walk: 'You went for a long walk.',
    /* teeth */
    morning: 'It is morning. Time to brush your teeth.', bedtime: 'It is almost bedtime. Time to brush your teeth.', need_q: 'What do you need?',
    squeeze_q: 'What do you squeeze onto your toothbrush?',
    teeth_q: 'Which one is kinder to your teeth?', sugar_q: 'Which one is a sugary treat?', sugar_why: 'Sugary treats are hard on teeth.',
    after_treat: 'You ate a sweet treat. Time to brush your teeth.', teeth_where: 'Where are your teeth?',
    /* washing hands */
    occ_eat: 'It is time to eat. First, wash your hands.', occ_potty: 'You used the potty. Now wash your hands.', occ_play: 'You played outside. Now wash your hands.', occ_sneeze: 'You sneezed. Now wash your hands.',
    wash_why: 'We wash our hands with soap and water.', seq_wash: 'We wash our hands.', seq_first: 'What do we use first?', seq_next: 'First water. What comes next?', seq_last: 'What do we use last?', seq_why: 'First water, then soap, then a towel.',
    r_dry: 'What do you dry your hands with?', r_part: 'Which part do you wash before you eat?', r_bubbles: 'What makes the bubbles?', r_faucet: 'Where does the water come out?',
    seq_when: 'Do we use this first, second or last?', r_off: 'What do you turn off when you are done?', r_rub: 'What do you rub on your wet hands?', r_wet: 'What makes your hands wet?',
    /* bath time and tissues */
    sneeze: 'Achoo! You need to sneeze.', runny: 'Your nose is runny.', tissue_go: 'Where does a used tissue go?',
    bath_where: 'Where do you wash your whole body?', bath_dry: 'After your bath, what do you dry off with?',
    clean_yn: 'Do we use this to keep clean?', notclean_q: 'Which one is not for keeping clean?',
    bath_soap: 'In the bath, what do you wash with?', blew_q: 'You blew your nose. What do you wash now?',
    /* sleep */
    when_sleep: 'When do we go to sleep?', when_wake: 'When do we wake up and play?',
    u_head: 'What do you rest your head on?', u_bed: 'Where do you sleep at night?', u_cuddle: 'It is bedtime. What can you cuddle?', u_moon: 'What shines in the sky at night?',
    tired: 'You yawn and rub your eyes. You are tired.', hungry: 'Your tummy is rumbling. You are hungry.', dirty: 'Your hands are dirty.',
    breakfast: 'When do we eat breakfast?', u_star: 'What twinkles in the sky at night?', u_warm: 'What keeps you warm in bed?', cold: 'Brr! You are cold.', muddy: 'You are muddy from head to toe.',
    /* who can help */
    help_yn: 'Can they help you when you are hurt?', j_doctor: 'Who listens to your heart and helps you get well?', j_teacher: 'Who teaches you at school?', j_police: 'Who wears a blue uniform and keeps people safe?', j_kit: 'You have a little scrape. What has bandages inside?',
    help_not_q: 'Which one cannot help you?', j_sick: 'Who do you visit when you are sick?', j_class: 'Who reads stories to the class?',
    /* not for touching */
    not_q: 'Which one is not for touching?', ask: 'Stop and ask a grown-up.', safe_q: 'Which one is safe to touch?', safe_sort: 'Is this safe to touch, or do you stop and ask a grown-up?', w_safe: 'Safe to touch.',
    y_stove: 'A stove gets very hot.', y_kettle: 'A kettle gets very hot.', y_iron: 'An iron gets very hot.', y_candle: 'A candle has a flame. It is hot.', y_matches: 'Matches make fire. They are for grown-ups.',
    y_medicine: 'Only a grown-up gives you medicine.', y_cleaner: 'Cleaning spray is for grown-ups.', y_socket: 'An outlet has electricity. It can hurt.',
    hot_q: 'Which one gets very hot?', med_tell: 'You found some medicine. Who do you tell?',
    med_q: 'Who gives you medicine?', mouth_q: 'Which one is safe to eat or drink?', mouth_why: 'Only food and drinks go in your mouth.',
    /* the street */
    stop_q: 'Which light means stop?', go_q: 'Which light means go?', red_why: 'Red means stop.', green_why: 'Green means go.', light_q: 'What does this light tell us?',
    cross_q: 'You want to cross the street. Whose hand do you hold?',
    look_q: 'We look both ways for cars. What do you look with?', listen_q: 'We listen for cars. What do you listen with?',
    color_q: 'What color is this light?', cars_stop: 'The cars stop. Which light is on?', cars_go: 'The cars go. Which light is on?', wait_q: 'Which light tells us to wait?', turn_q: 'It is our turn to go. Which light is on?',
    stop_yn: 'Does this light mean stop?', go_yn: 'Does this light mean go?', park_q: 'You walk in a parking lot. Whose hand do you hold?',
    hold_q: "What do you hold a grown-up's hand with?", honk_q: 'Beep, beep! What do you hear the car with?',
    /* the big review */
    clean_q: 'Which one helps you keep clean?', toy_q: 'Which one is a toy?', odd_q: 'Which one does not belong?',
    g_food: 'Three are food.', g_clean: 'Three help you keep clean.', g_toy: 'Three are toys.', g_hot: 'Three are not for touching.', pair_q: 'Which one goes with this?',
    /* hands-on: sorting into bins and putting steps in order */
    sort_yn: 'Put each one in yes or no.', sort_them: 'Put each one where it belongs.',
    s_food: 'You can eat it.', s_notfood: 'It is not food.', s_drink: 'You can drink it.', s_notdrink: 'It is not a drink.',
    s_clean: 'It helps you keep clean.', s_notclean: 'It is not for keeping clean.', ds_q: 'Is it for the day, or for bedtime?', s_day: 'It is for the day.', s_bed: 'It is for bedtime.',
    o_q: 'Put the steps in order.', o_wet: 'Wet your hands with water.', o_soap: 'Rub your hands with soap.', o_dry: 'Dry your hands with a towel.',
    o_i_teeth: 'We brush our teeth.', o_paste: 'Put toothpaste on your toothbrush.', o_brush: 'Brush all your teeth.', o_spit: 'Spit in the sink.', o_smile: 'Now your teeth are clean!',
    o_i_road: 'We cross the street.', o_stop: 'Stop at the curb.', o_look: 'Look both ways.', o_listen: 'Listen for cars.', o_cross: 'Then cross with a grown-up.', o_road_why: 'Stop, look and listen. Then cross.',
    o_i_bed: 'We get ready for bed.', o_bath: 'Take a bath.', o_pj: 'Put on your pajamas.', o_teeth: 'Brush your teeth.', o_story: 'Read a story.', o_sleep: 'Go to sleep.',
    o_i_bath: 'It is bath time.', o_towel: 'Dry off with a towel.', o_blow: 'Blow your nose.', o_toss: 'Throw the tissue away.', o_wash: 'Wash your hands.',
    /* 13 my body */
    bd_chew: 'What do you chew your food with?', bd_clap: 'What do you clap with?', bd_part_q: 'Is it a part of your body?', bd_yes: 'It is a part of your body.', bd_no: 'It is not a part of your body.',
    /* 14 my senses keep me safe */
    se_part: 'Which part of your body tells you?', se_car: 'Beep, beep! A car is coming.', se_alarm: 'An alarm is ringing: beep, beep, beep!', se_red: 'The light is red, so you stop.',
    se_smoke: 'Something smells like smoke.', se_hot: 'The cup feels very hot.', se_sour: 'This milk tastes funny.', se_wet: 'The floor looks wet and slippery.',
    se_sound_q: 'Does it make a sound?', se_loud: 'It makes a sound.', se_quiet: 'It does not make a sound.',
    /* 15 germs and coughs */
    g_cough: 'You need to cough.', g_used: 'You coughed into a tissue.', g_hands: 'You sneezed into your hands.', g_wash: 'What do you wash them with?', g_rest: 'You feel sick. Where can you rest?',
    g_into: 'What can you sneeze into?', g_germs: 'Germs are on your hands. What gets them off?', g_mine_q: 'Which one is just for you, not for sharing?', g_mine: 'Use your own, so germs do not spread.',
    g_share_q: 'Which one can you share?', g_toys: 'Toys are for sharing.', g_sort_q: 'Share it, or just for you?', w_share: 'We can share it.', w_mine: 'It is just for you.',
    /* 16 a healthy plate */
    pl_fv_q: 'Is it a fruit or a vegetable?', pl_fruit: 'It is a fruit.', pl_veg: 'It is a vegetable.', pl_fruit_q: 'Which one is a fruit?', pl_veg_q: 'Which one is a vegetable?', pl_rainbow: 'Eat a rainbow!',
    /* 17 sun, rain and snow */
    wx_q: 'Sunny, rainy or snowy?', wx_sun_q: 'Which one keeps the sun off?', wx_dry_q: 'Which one keeps you dry in the rain?', wx_warm_q: 'Which one keeps you warm in the snow?',
    wx_hot: 'It is hot and sunny outside.', wx_bright: 'The sun is very bright.', wx_eyes: 'What keeps your eyes safe?', wx_head: 'What keeps the sun off your head?',
    wx_bring: 'What do you bring to drink at the park?', wx_feet: 'What keeps your feet dry?', wx_neck: 'What keeps your neck warm?',
    /* 18 fire safety */
    f_who: 'Who puts out fires?', f_matches: 'You find matches. Who do you give them to?', y_oven: 'An oven gets very hot.', y_toaster: 'A toaster gets very hot.', y_heater: 'A heater gets very hot.',
    /* 19 safe at home */
    y_knife: 'A knife is sharp. It is for grown-ups.', y_cord: 'Cords and plugs are for grown-ups.', hm_cut: 'You want an apple cut up. Who uses the knife?', hm_plug: 'A lamp needs to be plugged in. Who does it?',
    /* 20 grown-ups I trust */
    sg_q: 'Family or helper?', sg_family: 'It is your family.', sg_helper: 'It is a helper.', sg_fire: 'There is a fire. Who comes to help?', sg_lost: 'You are lost at the store. Who can you ask?',
    sg_care: 'Who takes care of you at the hospital?', sg_school: 'Who helps you learn at school?', sg_street: 'Who helps keep the street safe?',
    sg_worry: 'Something feels wrong. Who do you tell?', sg_tell: 'Tell a grown-up you trust.', sg_friend: 'A friend is hurt at the park. Who do you get?',
    /* 21 doctor and dentist */
    dr_cut: 'You have a little cut. What covers it?', dr_floss: 'What cleans between your teeth?', dr_check: 'What does the dentist check?', dr_nurse: 'Who helps the doctor?',
    dr_brush: 'What keeps your teeth clean every day?', dr_sort_q: 'Kind to your teeth, or sugary?', dr_kind: 'It is kind to your teeth.',
    /* 22 listen to your body */
    lb_q: 'What helps when you are hungry, thirsty or tired?', lb_food: 'Food helps when you are hungry.', lb_drink: 'A drink helps when you are thirsty.', lb_rest: 'Rest helps when you are tired.',
    lb_scrape: 'You fell and scraped your knee.', lb_hot: 'You are hot and sweaty from playing.', lb_late: 'It is late and you are sleepy.', lb_snack: 'It is snack time. Which one is a healthy snack?',
    lb_loud: 'It is too loud! What do you cover?', lb_sticky: 'Your hands are sticky from lunch.', g_sick: 'You feel sick. Who do you tell?', lb_doc: 'You are sick for a few days. Who helps you get well?',
    /* 23 move and play */
    mv_q: 'Which one helps you run and play?', mv_rest_q: 'Which one helps you rest?', mv_sort_q: 'For playing, or for resting?', mv_play: 'It is for playing.', mv_resting: 'It is for resting.',
    mv_throw: 'What do you throw a ball with?', mv_run: 'What do you wear to run fast?', mv_drink: 'You played hard. What do you drink?', mv_tired: 'You played all day. Where do you rest?',
    mv_wind: 'The wind is blowing. What can you fly?', mv_kick: 'What can you kick?',
    /* 24 safe on the go */
    go_car: 'You ride in the car. Where do you sit?', go_bike: 'What keeps your head safe on a bike?', go_boat: 'What keeps you safe on a boat?', go_swim: 'You want to swim. Who watches you?',
    go_sort_q: 'Does it keep you safe, or is it for fun?', go_safe: 'It keeps you safe.', go_fun: 'It is for fun.',
  };
  /* what each picture is called. 'key|word': the word is already recorded (some by another trail, with the same word); '+word': a new line n_<word> (only pictures a child is asked to find by name);
     a plain word has no clip: it is only the picture's label, and a wrong tap on it gets just "Let's try another one." */
  const NAMES = {
    m_apple: 'wb_w_apple|apple', m_banana: 'wb_w_banana|banana', m_strawberry: '+strawberry', m_orange: '+orange', m_carrot: '+carrot', h_broccoli: '+broccoli', h_tomato: 'rw_tomato|tomato', h_peas: '+peas', w_pear: 'name_pear|pear', w_egg: 'new_am_words_w_egg|egg',
    h_bread: 'rw_bread|bread', h_cheese: '+cheese', h_milk: 'name_milk|milk', h_water: 'wb_w_water|water',
    h_candy: 'wb_w_candy|candy', h_lollipop: 'lollipop', h_chips: '+chips', h_soda: '+soda', h_donut: 'name_donut|donut', m_cookie: '+cookie', m_cupcake: 'wb_w_cupcake|cupcake', d_icecream: '+ice cream', w_cake: 'name_cake|cake',
    h_soap: 'wb_w_soap|soap', h_towel: 'towel', h_toothbrush: 'wb_w_toothbrush|toothbrush', h_toothpaste: 'wb_w_toothpaste|toothpaste', h_bathtub: 'wb_w_bath|bath', h_tissues: 'tissues', d_tap: 'new_am_world_n_tap|faucet', d_hand: 'hand', d_bin: 'new_am_world_n_bin|trash can', d_bottle: 'new_am_world_n_bottle|bottle',
    h_stove: 'stove', h_kettle: 'kettle', h_iron: 'iron', h_candle: 'candle', h_matches: 'matches', h_medicine: 'medicine', h_cleaner: 'cleaning spray', h_socket: 'outlet',
    m_teddy: 'name_bear|bear', x_teddy: 'name_bear|bear', m_ball: 'name_ball|ball', m_block: 'rw_block|block', d_pillow: '+pillow', h_shoes: 'shoes', m_cup: 'name_cup|cup', a_drum: 'wb_w_drum|drum',
    w_sock: 'name_sock|sock', w_spoon: 'name_spoon|spoon', w_hat: 'name_hat|hat', w_kite: 'name_kite|kite', a_crayons: 'new_am_art_w_crayons|crayons', a_trumpet: 'new_am_art_w_trumpet|trumpet', d_sunglasses: 'new_am_world_n_sunglasses|sunglasses',
    m_star: 'name_star|star', w_quilt: 'new_am_words_w_quilt|quilt', w_coat: 'rw_coat|coat', d_scarf: 'new_am_world_n_scarf|scarf',
    w_bed: 'name_bed|bed', w_moon: 'name_moon|moon', w_sun: 'name_sun|sun', ds_day: 'rw_day|day', ds_night: 'rw_night|night',
    h_firstaid: 'first-aid kit', h_mom: 'mom', h_teacher: 'teacher', h_doctor: '+doctor', h_grandpa: 'grandpa', h_police: 'police officer', x_baby: 'baby', x_cat: 'name_cat|cat', x_fish: 'name_fish|fish', d_puppy: 'rw_puppy|puppy', m_duck: 'name_duck|duck',
    d_eye: 'rw_eye|eye', d_ear: '+ear', d_nose: 'rw_nose|nose', d_mouth: '+mouth', d_hand: '+hand', h_teeth: '+teeth',
    /* pictures of weeks 13 to 24 (and some used in the hands-on questions of weeks 1 to 12) */
    h_juice: 'juice', h_waterbottle: '+water bottle', h_sink: 'sink', h_floss: '+floss', h_bandage: '+bandage', h_dad: 'wb_w_dad|dad', h_grandma: 'grandma', h_nurse: '+nurse', h_firefighter: 'firefighter',
    h_oven: 'oven', h_toaster: 'toaster', h_heater: 'heater', h_knife: 'knife', h_pills: 'pills', h_pajamas: 'pajamas', h_storybook: 'book', h_lamp: 'lamp',
    h_carseat: '+car seat', h_helmet: '+helmet', h_lifejacket: '+life jacket', d_sunhat: 'new_am_world_n_sunhat|sun hat', w_cap: 'name_cap|cap', d_raincoat: 'raincoat', d_boots: 'new_am_world_n_boots|boots', w_umbrella: 'umbrella',
    d_lemon: 'lemon', d_feather: 'feather', m_flower: 'flower', d_rainbow: 'rainbow', m_leaf: 'leaf', w_bell: 'rw_bell|bell', d_radio: 'radio', a_whistle: 'whistle', a_maracas: 'maracas', a_tambourine: 'tambourine',
    d_perfume: 'perfume', w_key: 'name_key|key', m_balloon: 'balloon', w_house: 'house',
  };
  const slug = w => 'n_' + w.replace(/[^a-z]+/g, '_');
  Object.values(NAMES).forEach(v => { if (v[0] === '+') NEW[slug(v.slice(1))] = v.slice(1); });
  const L = k => ({ k: 'new_am_safe_' + k, t: NEW[k] });
  const word = id => NAMES[id].replace(/^\+|^.*\|/, '');
  const name = id => { const v = NAMES[id]; return v.includes('|') ? R(v.split('|')[0], v.split('|')[1]) : v[0] === '+' ? L(slug(v.slice(1))) : null; };
  /* lines of Feelings & Friends that say exactly what is needed here (already recorded) */
  const F = { how: R('new_am_feel_how', 'Listen to Ollie, then tap the picture.'), q: R('new_am_feel_help_q', 'You are lost or hurt. Who can help you?'), clue: R('new_am_feel_help_clue', 'Look for a grown-up.'), why: R('new_am_feel_help_why', 'A grown-up you trust can help you.'), no: R('new_am_feel_help_no', 'They cannot help you.') };
  /* lines of My World that say exactly what is needed here (already recorded) */
  const W = { sunny: R('new_am_world_wx_sunny', 'It is a sunny day.'), bed: R('new_am_world_bed_q', 'When do we go to bed?'), dark: R('new_am_world_dark_q', 'When is it dark?'), day_q: R('new_am_world_day_q', 'Which one is day?'), night_q: R('new_am_world_night_q', 'Which one is night?'),
    day_why: R('new_am_world_day_why', 'The sun is out in the day.'), night_why: R('new_am_world_night_why', 'The moon and stars come out at night.'),
    see: R('new_am_world_s_see', 'What do you see with?'), hear: R('new_am_world_s_hear', 'What do you hear with?'), see_why: R('new_am_world_see_why', 'You see with your eyes.'), hear_why: R('new_am_world_hear_why', 'You hear with your ears.') };

  const WS = { smell: R('new_am_world_s_smell', 'What do you smell with?'), taste: R('new_am_world_s_taste', 'What do you taste with?'), touch: R('new_am_world_s_touch', 'What do you touch with?'),
    smell_why: R('new_am_world_smell_why', 'You smell with your nose.'), taste_why: R('new_am_world_taste_why', 'You taste with your mouth.'), touch_why: R('new_am_world_touch_why', 'You touch with your hands.'),
    u_hear: R('new_am_world_u_hear', 'Which one can you hear?'), u_smell: R('new_am_world_u_smell', 'Which one can you smell?'), u_soft: R('new_am_world_u_soft', 'Which one feels soft?'),
    rainy: R('new_am_world_wx_rainy', 'It is a rainy day.'), snowy: R('new_am_world_wx_snowy', 'It is a snowy day.'),
    wear_sunny: R('new_am_world_wear_sunny', 'A sunny day needs a sun hat and sunglasses.'), wear_rainy: R('new_am_world_wear_rainy', 'A rainy day needs a raincoat and boots.'), wear_snowy: R('new_am_world_wear_snowy', 'A snowy day needs a warm scarf and coat.') };

  /* ---------- the groups (the facts) ---------- */
  const FOODS = ['m_apple', 'm_banana', 'm_strawberry', 'm_orange', 'm_carrot', 'h_broccoli', 'h_tomato', 'h_peas', 'h_bread', 'h_cheese', 'w_pear', 'w_egg'], EVERY = FOODS.concat(['h_milk', 'h_water']);
  const TREAT = ['h_candy', 'h_lollipop', 'h_chips', 'h_soda', 'h_donut', 'm_cookie', 'm_cupcake', 'd_icecream', 'w_cake'], SWEET = TREAT.filter(x => x !== 'h_chips');
  const TOYS = ['m_teddy', 'm_ball', 'm_block'], SAFE = TOYS.concat(['d_pillow', 'h_towel', 'h_shoes', 'm_cup', 'w_sock', 'w_spoon', 'w_hat']), NONFOOD = TOYS.concat(['d_pillow', 'h_towel', 'h_shoes', 'a_drum', 'w_sock', 'w_hat', 'w_kite']);
  const CLEAN = ['h_soap', 'h_bathtub', 'h_toothbrush', 'h_toothpaste', 'h_tissues', 'h_towel', 'd_tap'], NOTCLEAN = ['m_ball', 'm_block', 'h_shoes', 'm_teddy', 'm_cookie', 'a_drum', 'w_kite', 'a_crayons', 'w_hat'];
  const HOT = ['h_stove', 'h_kettle', 'h_iron', 'h_candle', 'h_matches'], KEEP = ['h_medicine', 'h_cleaner', 'h_socket'];
  const GROWN = ['h_mom', 'h_dad', 'h_grandma', 'h_teacher', 'h_police', 'h_doctor', 'h_grandpa'], FAMILY = ['h_mom', 'h_dad', 'h_grandma', 'h_grandpa'], NOHELP = ['x_baby', 'x_cat', 'x_teddy', 'x_fish', 'd_puppy', 'm_duck'];
  const FOODK = ['m_apple', 'm_banana', 'h_bread', 'h_cheese', 'm_carrot', 'h_broccoli'], CLEANK = ['h_soap', 'h_toothbrush', 'h_toothpaste', 'h_tissues', 'h_bathtub'];
  /* weeks 13 to 24 (and the hands-on sorts of weeks 1 to 12) */
  const DAYT = ['d_sunglasses', 'w_kite', 'm_ball', 'h_shoes', 'd_sunhat'], BEDT = ['w_bed', 'd_pillow', 'w_quilt', 'h_pajamas', 'm_teddy'];
  const BODY = ['d_eye', 'd_ear', 'd_nose', 'd_mouth', 'd_hand', 'h_teeth'], NOTBODY = ['m_ball', 'm_cup', 'h_shoes', 'w_hat', 'w_sock', 'w_spoon', 'm_block'];
  const SOUNDS = ['a_drum', 'w_bell', 'd_radio', 'a_trumpet', 'a_whistle', 'a_maracas', 'a_tambourine'], QUIET = ['d_feather', 'm_flower', 'w_moon', 'm_star', 'd_rainbow', 'm_leaf'];
  const SMELLS = ['d_perfume', 'm_flower', 'd_lemon'], NOSMELL = ['w_key', 'm_block', 'w_spoon', 'm_cup'], SOFT = ['d_feather', 'd_pillow', 'm_teddy'], HARD = ['m_block', 'w_key', 'w_spoon', 'm_cup'];
  const MINE = ['h_toothbrush', 'm_cup', 'w_spoon', 'h_waterbottle'], SHARE = ['m_ball', 'm_block', 'a_crayons', 'w_kite', 'a_drum', 'm_balloon'];
  const FRUIT = ['m_apple', 'm_banana', 'm_strawberry', 'm_orange', 'w_pear', 'd_lemon'], VEG = ['m_carrot', 'h_broccoli', 'h_peas'], PROT = ['h_bread', 'h_cheese', 'w_egg'];
  const RAINBOW = { red: ['m_apple', 'm_strawberry'], green: ['h_broccoli', 'h_peas'], yellow: ['m_banana', 'd_lemon'] };
  const SUNNY = ['d_sunhat', 'd_sunglasses', 'w_hat', 'w_cap'], RAINY = ['d_raincoat', 'd_boots', 'w_umbrella'], SNOWY = ['w_coat', 'd_scarf'];
  const HOT2 = ['h_oven', 'h_toaster', 'h_heater', 'h_stove', 'h_kettle', 'h_iron'], HOME = ['h_knife', 'h_pills', 'h_socket'], HELPERS = ['h_police', 'h_firefighter', 'h_nurse', 'h_doctor', 'h_teacher'];
  const KIND2 = ['h_water', 'h_milk', 'h_cheese', 'm_carrot', 'h_broccoli', 'h_peas'], LBFOOD = ['m_apple', 'm_banana', 'h_bread', 'h_cheese', 'w_egg', 'm_carrot'], LBDRINK = ['h_water', 'h_milk', 'h_waterbottle'];
  const LBREST = ['w_bed', 'd_pillow', 'h_pajamas', 'w_quilt'], PLAY = ['m_ball', 'w_kite', 'h_shoes', 'm_balloon'], REST = ['w_bed', 'd_pillow', 'w_quilt', 'h_pajamas', 'h_lamp', 'h_storybook'];
  const GEAR = ['h_carseat', 'h_helmet', 'h_lifejacket', 'd_sunhat', 'd_sunglasses'], FUN = ['m_ball', 'w_kite', 'm_balloon', 'a_drum', 'm_teddy', 'm_block'];
  const Y = id => L(id === 'h_pills' ? 'y_medicine' : 'y_' + id.slice(2));   // why a thing is not for touching (pills are medicine)
  /* pictures that a small child could fairly take for each other are never cards of the same question */
  const CLOSE = { h_candy: ['h_lollipop'], h_lollipop: ['h_candy'], d_pillow: ['w_bed'], w_bed: ['d_pillow', 'w_quilt'], m_teddy: ['x_teddy'], x_teddy: ['m_teddy'], m_apple: ['h_tomato'], h_tomato: ['m_apple'],
    m_cup: ['h_water', 'h_milk', 'h_soda'], h_water: ['m_cup', 'd_bottle', 'd_tap'], h_milk: ['m_cup'], h_soda: ['m_cup'], d_bottle: ['h_water'], d_tap: ['h_water'],
    m_cupcake: ['w_cake'], w_cake: ['m_cupcake'], m_star: ['w_sun'], w_sun: ['m_star'], w_quilt: ['w_bed'] };
  /* and the new pictures: a pair of these is never on the cards of one question */
  [['d_mouth', 'h_teeth'], ['h_water', 'h_waterbottle'], ['d_bottle', 'h_waterbottle'], ['h_juice', 'm_orange'], ['h_juice', 'm_cup'], ['h_bandage', 'h_firstaid'], ['h_pills', 'h_medicine'], ['h_sink', 'd_tap'], ['h_sink', 'h_bathtub'],
    ['h_oven', 'h_stove'], ['h_doctor', 'h_nurse'], ['w_hat', 'd_sunhat'], ['w_cap', 'd_sunhat'], ['w_cap', 'w_hat'], ['d_raincoat', 'w_coat']]
    .forEach(([a, b]) => { (CLOSE[a] = CLOSE[a] || []).push(b); (CLOSE[b] = CLOSE[b] || []).push(a); });

  /* ---------- drawings (no words on them) ---------- */
  const SV = 'style="flex:1 1 0;min-height:0;width:100%;height:100%" aria-hidden="true"';
  const LAMPS = [['red', '#ff3b30', '#4a1c1a'], ['yellow', '#ffcc00', '#4a3d10'], ['green', '#34c759', '#18402a']];
  /* a traffic light: red on top, yellow in the middle, green at the bottom; only the lamp `lit` is on */
  const TL = (lit, st) => `<svg class="sf-tl" data-lit="${lit}" viewBox="0 0 80 190" ${st || SV}><rect x="34" y="160" width="12" height="30" fill="#6b6b76"/><rect x="10" y="4" width="60" height="160" rx="14" fill="#2b2b33" stroke="#17171c" stroke-width="3"/>${
    LAMPS.map(([n, on, off], i) => `<circle class="sf-lamp" data-c="${n}" data-on="${n === lit ? 1 : 0}" cx="40" cy="${32 + i * 52}" r="20" fill="${n === lit ? on : off}" stroke="${n === lit ? '#ffffff' : '#17171c'}" stroke-width="${n === lit ? 4 : 2}"/>`).join('')}</svg>`;
  const CHECK = `<svg viewBox="0 0 100 100" ${SV}><circle cx="50" cy="50" r="42" fill="#3fc46a"/><path d="M29 52l14 14 28-30" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const CROSS = `<svg viewBox="0 0 100 100" ${SV}><circle cx="50" cy="50" r="42" fill="#9aa0b4"/><path d="M34 34l32 32M66 34L34 66" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/></svg>`;
  const SUN = `<svg viewBox="0 0 100 100" ${SV}><g stroke="#ffb020" stroke-width="7" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M50 12v12" transform="rotate(${a} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="22" fill="#ffd93d" stroke="#ffb020" stroke-width="4"/></svg>`;
  const PARTY = `<svg viewBox="0 0 100 100" ${SV}><path d="M50 62q-6 14 2 30" fill="none" stroke="#8a8fa8" stroke-width="3"/><ellipse cx="50" cy="38" rx="24" ry="28" fill="#ff6fa8"/><path d="M45 65h10l-5-7z" fill="#ff6fa8"/><ellipse cx="41" cy="28" rx="6" ry="9" fill="#ffffff" opacity=".5"/></svg>`;
  const ARROW = `<svg viewBox="0 0 100 100" ${SV}><circle cx="50" cy="50" r="42" fill="#34c759"/><path d="M26 50h40M50 30l20 20-20 20" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* labels of the bins of the hands-on sorts */
  const MOON = `<svg viewBox="0 0 100 100" ${SV}><path d="M62 14a38 38 0 1 0 24 62A30 30 0 1 1 62 14z" fill="#ffd93d" stroke="#e0a800" stroke-width="4"/><circle cx="78" cy="22" r="4" fill="#ffd93d"/><circle cx="88" cy="44" r="3" fill="#ffd93d"/></svg>`;
  const FACE = (x, c) => `<circle cx="${x}" cy="50" r="22" fill="${c}"/><circle cx="${x - 8}" cy="45" r="3.5" fill="#2b2b33"/><circle cx="${x + 8}" cy="45" r="3.5" fill="#2b2b33"/><path d="M${x - 9} 57q9 8 18 0" fill="none" stroke="#2b2b33" stroke-width="3" stroke-linecap="round"/>`;
  const TWO = `<svg viewBox="0 0 100 100" ${SV}>${FACE(28, '#ffcf8a')}${FACE(72, '#f5b57a')}</svg>`, ONE = `<svg viewBox="0 0 100 100" ${SV}>${FACE(50, '#ffcf8a')}</svg>`;
  const APPLE = `<svg viewBox="0 0 100 100" ${SV}><path d="M50 30c-14-10-36-4-36 22 0 22 16 38 28 38 4 0 6-2 8-2s4 2 8 2c12 0 28-16 28-38 0-26-22-32-36-22z" fill="#ff5a4e"/><path d="M50 30q2-12 10-18" fill="none" stroke="#7a4a1d" stroke-width="4" stroke-linecap="round"/><path d="M54 22q14-10 22 0q-12 8-22 0z" fill="#3fc46a"/></svg>`;
  const CARROT = `<svg viewBox="0 0 100 100" ${SV}><path d="M34 34l32 4-20 56z" fill="#ff9f43" stroke="#e07b1a" stroke-width="3" stroke-linejoin="round"/><path d="M48 34q-10-18-2-26M52 35q2-20 14-24M56 36q12-12 24-8" fill="none" stroke="#3fc46a" stroke-width="5" stroke-linecap="round"/></svg>`;
  const PLATE = `<svg viewBox="0 0 100 100" ${SV}><circle cx="54" cy="54" r="34" fill="#ffffff" stroke="#9aa0b4" stroke-width="4"/><circle cx="54" cy="54" r="22" fill="none" stroke="#d6d9e4" stroke-width="3"/><path d="M14 22v24M10 22v12q0 6 4 6t4-6V22" fill="none" stroke="#8a8fa8" stroke-width="3" stroke-linecap="round"/></svg>`;
  const GLASS = `<svg viewBox="0 0 100 100" ${SV}><path d="M30 18h40l-6 68H36z" fill="#e8f4ff" stroke="#8a8fa8" stroke-width="4" stroke-linejoin="round"/><path d="M33 42h34l-4 42H37z" fill="#7cc4ff"/></svg>`;
  const BALL = `<svg viewBox="0 0 100 100" ${SV}><circle cx="50" cy="50" r="36" fill="#4d96ff"/><path d="M14 50h72M50 14q-18 36 0 72M50 14q18 36 0 72" fill="none" stroke="#ffffff" stroke-width="4"/></svg>`;
  const BADGE = `<svg viewBox="0 0 100 100" ${SV}><path d="M50 10l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#ffd93d" stroke="#e0a800" stroke-width="4" stroke-linejoin="round"/></svg>`;
  const SMILE = `<svg viewBox="0 0 100 100" ${SV}><circle cx="50" cy="50" r="40" fill="#ffffff" stroke="#9aa0b4" stroke-width="4"/><path d="M28 50q22 26 44 0z" fill="#ffffff" stroke="#2b2b33" stroke-width="4" stroke-linejoin="round"/><path d="M32 54h36" stroke="#d6d9e4" stroke-width="2"/><circle cx="36" cy="38" r="4" fill="#2b2b33"/><circle cx="64" cy="38" r="4" fill="#2b2b33"/></svg>`;
  const DOTS = n => `<svg viewBox="0 0 100 100" ${SV}>${Array.from({ length: n }, (x, i) => `<circle cx="${50 + (i - (n - 1) / 2) * 30}" cy="50" r="12" fill="#4d96ff"/>`).join('')}</svg>`;
  const BLOB = n => `<svg class="sf-blob" data-c="${n}" viewBox="0 0 100 100" ${SV}><circle cx="50" cy="50" r="40" fill="${LAMPS.find(l => l[0] === n)[1]}" stroke="#17171c" stroke-width="3"/></svg>`;

  /* ---------- cards and the question ---------- */
  const up = s => s.charAt(0).toUpperCase() + s.slice(1), dot = s => up(s) + (/[.!?]$/.test(s) ? '' : '.');
  const pc = id => ({ id, label: word(id), cls: 'aq-card', html: A.img(id, word(id)), says: name(id) });
  const wc = (id, word, html, says) => ({ id, label: word, cls: 'aq-card', html: html + `<span class="aq-word">${word}</span>`, says, hear: [says] });
  const lamp = n => ({ id: n, label: n + ' light', cls: 'aq-card', html: TL(n), says: R('new_spy_' + n, n) });
  const YN = () => [wc('yes', 'yes', CHECK, R('sw_w_yes', 'yes')), wc('no', 'no', CROSS, R('sw_w_no', 'no'))];
  const ORDER = () => [wc('first', 'first', DOTS(1), R('sw_w_first', 'first')), wc('second', 'second', DOTS(2), R('new_nlr_second', 'second')), wc('last', 'last', DOTS(3), R('new_nlr_last', 'last'))];
  const swatch = n => wc(n, n, BLOB(n), R('new_spy_' + n, n));
  const STOPGO = () => [wc('stop', 'stop', A.img('d_hand', 'stop'), R('sw_w_stop', 'stop')), wc('go', 'go', ARROW, R('sw_w_go', 'go'))];
  /* o: key, ask [lines], ok (card), bad [cards], why (line; the name of the right card if left out and recorded; false for none), clue (line), stage (html of a big picture),
     no (card => line said after a wrong tap; the name of the card if left out and recorded; null for nothing), keep (the cards stay in this order).
     After the right tap on a "no" card Ollie says "Great job!", not "Yes!". */
  function item(c, o) {
    const all = [Object.assign({}, o.ok, { ok: true })].concat(o.bad.map(x => Object.assign({}, x, { ok: false }))), cards = o.keep ? all.sort((a, b) => o.keep.indexOf(a.id) - o.keep.indexOf(b.id)) : c.shuffle(all);
    const cap = o.cap || o.ask.map(x => x.t).join(' '), why = o.why === false ? null : o.why || o.ok.says || null, praise = o.ok.id === 'no' ? GREAT : YES;
    const it = { key: o.key, type: 'safe', answer: o.ok.id, cards, cls: (o.stage ? 'aq aq-scene n' : 'aq n') + cards.length,
      caption: cap, prompt: o.ask, target: '<span class="aq-ask">?</span>',
      hint2: o.clue ? [o.clue].concat(o.ask) : o.ask, hint2Caption: o.clue ? o.clue.t : 'One is gone. ' + cap, hint2Drop: true,
      hint3: why ? [why] : [], hint3Caption: (why ? dot(why.t) : 'This one!') + ' Can you tap it?',
      right: () => ({ caption: praise.t + (why ? ' ' + dot(why.t) : ''), parts: [praise].concat(why ? [why] : []) }),
      wrong: cd => { const x = cards.find(y => y.id === (cd && cd.id)) || {}, s = o.no ? o.no(x) : x.says;
        return { caption: s ? dot(s.t) + ' ' + TRY.t : o.stage ? 'Look at the picture again.' : TRY.t, parts: (s ? [s] : []).concat([TRY]) }; } };
    if (o.stage) { it.board = x => `<div class="aq-board"><div class="aq-stage">${o.stage}</div><div class="cards">${x.cards.map(y => LG.kit.api.cardHTML(y)).join('')}</div></div>`;
      it.onHint = h => { if (h >= 2 && typeof document !== 'undefined' && document.querySelector) { const e = document.querySelector('.aq-stage'); if (e) e.classList.add('aq-look'); } }; }
    return it;
  }
  const fair = (r, pool) => pool.filter(x => x !== r && !(CLOSE[r] || []).includes(x));
  const bad = (c, r, pool, n) => c.shuffle(fair(r, pool)).slice(0, n).map(pc);
  const fewer = (c, n) => (c.easy && n > 2 ? n - 1 : n) - 1;   // how many wrong cards
  const fn = (x, r) => (typeof x === 'function' ? x(r) : x);

  /* name it: "Tap the broccoli." */
  const nameS = (sk, list, more) => c => { const r = A.fresh(c, list, sk + ':');
    return item(c, { key: sk + ':' + r, ask: [TAP, name(r)], cap: `Tap the ${name(r).t}.`, ok: pc(r), bad: bad(c, r, list.concat(more || []), fewer(c, 4)) }); };
  /* a skill is a list of questions; one that was not asked lately is taken. A question: { id, ask [lines], right [pictures], wrong [pictures], why, clue, no },
     or { id, make: c => what item() takes } for a question with its own cards. The key is skill:id. */
  const askS = (sk, qs) => c => { const id = A.fresh(c, qs.map(x => x.id), sk + ':'), q = qs.find(x => x.id === id), key = sk + ':' + id;
    if (q.hx) return Object.assign(q.hx(c), { key });   // a hands-on question among the others (its key is the question's)
    if (q.make) return item(c, Object.assign({ key }, q.make(c)));
    const r = c.pick(q.right), n = Math.min(4, q.wrong.length + 1);   // four cards, three in the easy form; a question that has only three keeps them all
    return item(c, { key, ask: q.ask, cap: q.cap, ok: pc(r), bad: bad(c, r, q.wrong, (c.easy && n > 3 ? n - 1 : n) - 1), why: fn(q.why, r), clue: q.clue, no: q.no }); };
  /* choose it: one question for each picture of `right`, among pictures of o.wrong */
  const each = (right, o, pre) => right.map(r => Object.assign({}, o, { id: (pre || '') + r, ask: [o.ask], right: [r] }));
  const pickS = (sk, o) => askS(sk, each(o.right, o));
  /* the other side: one picture of `list` among pictures of `three`, which are all of one kind */
  const odds = (pre, list, three, o) => list.map(x => ({ id: pre + x, make: c => Object.assign({ ok: pc(x), bad: bad(c, x, three, c.easy ? 2 : 3) }, o) }));
  /* odd one out: rows = [{ three, odd, why, clue }]; three pictures of one kind and one that is not */
  const oddS = (sk, ask, rows) => c => { const odd = A.fresh(c, Array.from(new Set(rows.flatMap(r => r.odd))), sk + ':'), row = c.pick(rows.filter(r => r.odd.includes(odd)));
    return item(c, { key: sk + ':' + odd, ask: [ask], ok: pc(odd), bad: bad(c, odd, row.three, c.easy ? 2 : 3), why: row.why, clue: row.clue }); };

  /* ---------- hands-on (LG.aq.sort and LG.aq.order) ---------- */
  /* made again (a few times at most) when it is a question that was asked lately */
  const freshHx = (c, f) => { let it = f(); for (let i = 0; i < 15 && (c.recent || []).includes(it.key); i++) it = f(); return it; };
  /* a bin: word on its label, a drawing or a painted picture, the line its speaker says (name), the line said when one of its things goes into another bin (says);
     pics: its things; say(pic): that line for one thing (default says) */
  const bin = (word, look, name, says, pics, say) => ({ word, look, name, says, pics, say });
  const tok = (p, says) => ({ id: p, html: A.img(p, word(p)), label: word(p), says });
  /* sort it, hands on: 6 things (4 in the easy form) go into their bins. o: { ask [lines], bins: { id: bin(...) }, why } */
  const hsort = (sk, o) => c => freshHx(c, () => A.sort(c, { key: sk, ask: o.ask, why: o.why, desc: o.ask.map(x => x.t).join(' '),
    groups: Object.fromEntries(Object.entries(o.bins).map(([g, b]) => [g, { word: b.word, html: b.look, name: b.name, says: b.says, items: b.pics.map(p => tok(p, b.say ? b.say(p) : b.says)) }])) }));
  const YESBIN = (says, pics, say) => bin('yes', CHECK, R('sw_w_yes', 'yes'), says, pics, say), NOBIN = (says, pics, say) => bin('no', CROSS, R('sw_w_no', 'no'), says, pics, say);
  const SAFEBIN = pics => bin('safe', CHECK, L('w_safe'), L('w_safe'), pics), ASKBIN = pics => bin('stop and ask', A.img('d_hand', 'stop'), L('ask'), null, pics, p => Y(p));
  /* put it in order, hands on: a routine is { ask [lines], why, steps: [[picture or drawn card, line, v]] } (steps with the same v may swap places);
     4 steps are shown (3 in the easy form), so a longer routine is asked with some of its steps */
  const step = ([p, k, v]) => Object.assign(typeof p === 'string' ? { id: p, pic: p, label: word(p) } : p, { says: L(k) }, v ? { v } : {});
  const ordQ = (c, sk, r) => A.order(c, { key: sk, ask: r.ask, why: r.why, items: r.steps.map(step), desc: r.ask.map(x => x.t).join(' ') });
  const horder = (sk, routines) => c => freshHx(c, () => ordQ(c, sk, c.pick(routines)));
  const CROSSC = { id: 'go_cross', html: ARROW, label: 'cross' };
  const ROUTE = {
    hands: { ask: [L('seq_wash'), L('o_q')], why: L('seq_why'), steps: [['d_tap', 'o_wet'], ['h_soap', 'o_soap'], ['h_towel', 'o_dry']] },
    teeth: { ask: [L('o_i_teeth'), L('o_q')], steps: [['h_toothpaste', 'o_paste'], ['h_toothbrush', 'o_brush'], ['h_sink', 'o_spit'], ['h_teeth', 'o_smile']] },
    road: { ask: [L('o_i_road'), L('o_q')], why: L('o_road_why'), steps: [['d_hand', 'o_stop'], ['d_eye', 'o_look', 'see'], ['d_ear', 'o_listen', 'see'], [CROSSC, 'o_cross']] },
    bed: { ask: [L('o_i_bed'), L('o_q')], steps: [['h_bathtub', 'o_bath'], ['h_pajamas', 'o_pj', 'pj'], ['h_toothbrush', 'o_teeth', 'pj'], ['h_storybook', 'o_story'], ['w_bed', 'o_sleep']] },
    bath: { ask: [L('o_i_bath'), L('o_q')], steps: [['h_bathtub', 'o_bath'], ['h_towel', 'o_towel'], ['h_pajamas', 'o_pj']] },
    nose: { ask: [L('runny'), L('o_q')], steps: [['h_tissues', 'o_blow'], ['d_bin', 'o_toss'], ['h_soap', 'o_wash']] } };
  const cross = (occ, ans, f) => occ.flatMap(o => ans.map(a => f(o, a)));
  const DRINKS = ['h_water', 'h_milk', 'h_soda'], PARTS = ['d_eye', 'd_ear', 'd_nose', 'd_hand', 'd_mouth'], RYG = ['red', 'yellow', 'green'], TLS = 'style="height:100%;width:auto" aria-hidden="true"';
  const WASHX = ['m_teddy', 'm_ball', 'm_block', 'h_shoes', 'd_pillow', 'h_bread', 'a_drum'], BRUSHX = ['h_towel', 'm_teddy', 'm_ball', 'h_shoes', 'd_pillow', 'h_tissues', 'm_block'];
  const NEEDS = { tired: [['w_bed'], ['h_water', 'h_bread', 'h_soap', 'h_tissues']], thirsty: [['h_water'], ['w_bed', 'h_bread', 'h_soap', 'h_tissues']], hungry: [['h_bread', 'm_apple', 'm_banana'], ['w_bed', 'h_soap', 'h_tissues', 'd_pillow']],
    dirty: [['h_soap'], ['w_bed', 'h_bread', 'm_apple', 'd_pillow']], runny: [['h_tissues'], ['w_bed', 'h_bread', 'h_soap', 'h_water']],
    cold: [['w_coat', 'd_scarf'], ['h_water', 'h_soap', 'h_tissues', 'h_bread']], muddy: [['h_bathtub'], ['w_bed', 'h_bread', 'd_pillow', 'm_apple']] };
  const WHICH = { food: [FOODK, 'eat_q'], clean: [CLEANK, 'clean_q'], toy: [TOYS, 'toy_q'], hot: [HOT, 'not_q'] };
  const PAIRS = [['h_toothbrush', 'h_toothpaste'], ['h_toothpaste', 'h_toothbrush'], ['d_pillow', 'w_bed'], ['w_bed', 'd_pillow'], ['h_soap', 'd_tap'], ['d_tap', 'h_soap'], ['h_tissues', 'd_bin'], ['m_cup', 'h_water'], ['h_water', 'm_cup']];
  const PAIRX = ['h_shoes', 'm_ball', 'm_block', 'a_drum', 'h_bread', 'm_carrot'];
  const NIGHT = { right: ['ds_night'], wrong: ['ds_day'] }, DAY = { right: ['ds_day'], wrong: ['ds_night'] };
  /* the light questions: three lamps to choose from; a big light and three colours; a big light and yes / no */
  const lamps = (id, ask, r, o) => ({ id, make: () => Object.assign({ ask, ok: lamp(r), bad: RYG.filter(x => x !== r).map(lamp), keep: RYG }, o) });
  const means = (id, k, r) => lamps(id, [L(k)], r, { why: L(r + '_why') });

  /* kind: n name it, c choose it, s sort it, d what to do, o put it in order */
  const SK = [
    /* 1 everyday foods */
    { id: 'e_name', kind: 'n', label: 'Naming everyday foods', make: nameS('e_name', EVERY) },
    { id: 'e_eat', kind: 'c', label: 'Finding the food', make: pickS('e_eat', { right: FOODS, wrong: NONFOOD, ask: L('eat_q') }) },
    { id: 'e_yn', kind: 's', label: 'Food or not food', make: hsort('e_yn', { ask: [L('eat_yn'), L('sort_yn')], bins: { yes: YESBIN(L('s_food'), FOODS), no: NOBIN(L('s_notfood'), NONFOOD) } }) },
    { id: 'e_odd', kind: 's', label: 'Which one is not food', make: oddS('e_odd', L('notfood_q'), [{ three: FOODS, odd: NONFOOD }]) },
    /* 2 sometimes treats */
    { id: 't_name', kind: 'n', label: 'Naming sometimes treats', make: nameS('t_name', TREAT.filter(x => x !== 'h_lollipop'), ['h_lollipop']) },
    { id: 't_treat', kind: 'c', label: 'Finding the sometimes treat', make: pickS('t_treat', { right: TREAT, wrong: EVERY, ask: L('treat_q'), why: L('w_some') }) },
    { id: 't_every', kind: 'c', label: 'Finding the everyday food', make: pickS('t_every', { right: EVERY, wrong: TREAT, ask: L('every_q'), why: L('w_every') }) },
    { id: 't_sort', kind: 's', label: 'Every day or sometimes', make: hsort('t_sort', { ask: [L('sort_q'), L('sort_them')], bins: { every: bin('every day', SUN, L('w_every'), L('w_every'), EVERY), some: bin('sometimes', PARTY, L('w_some'), L('w_some'), TREAT) } }) },
    /* 3 water is the best drink */
    { id: 'd_name', kind: 'n', label: 'Naming drinks, the cup, the bottle and the faucet', make: nameS('d_name', DRINKS.concat(['m_cup', 'd_bottle', 'd_tap']), ['h_bread', 'm_banana', 'h_cheese']) },
    { id: 'd_drink', kind: 'c', label: 'Finding the drink', make: askS('d_drink', each(DRINKS, { ask: L('drink_q'), wrong: ['h_bread', 'h_cheese', 'm_apple', 'm_banana', 'm_carrot', 'h_broccoli', 'm_ball', 'm_block', 'h_shoes'] })
      .concat(odds('not:', ['h_bread', 'm_apple', 'h_cheese', 'm_ball', 'h_shoes'], DRINKS, { ask: [L('notdrink_q')] }))) },
    { id: 'd_best', kind: 'd', label: 'Water is the best drink', make: askS('d_best', [['thirsty', L('thirsty')], ['hot_play', L('hot_play')], ['walk', L('walk')], ['sunny', W.sunny]].map(([id, s]) => ({ id, ask: [s, L('best_q')], right: ['h_water'], wrong: ['h_soda', 'm_cookie', 'h_chips', 'h_bread'], why: L('best_why') }))
      .concat([{ id: 'treat', ask: [L('treat_q')], right: ['h_soda'], wrong: ['h_water', 'h_milk'], why: L('w_some') }], each(['h_water', 'h_milk'], { ask: L('every_q'), wrong: ['h_soda', 'm_cookie', 'h_chips'], why: L('w_every') }, 'every:'))) },
    { id: 'd_yn', kind: 's', label: 'A drink or not a drink', make: hsort('d_yn', { ask: [L('drink_yn'), L('sort_yn')], bins: { yes: YESBIN(L('s_drink'), DRINKS.concat(['h_juice'])), no: NOBIN(L('s_notdrink'), ['h_bread', 'h_cheese', 'm_apple', 'm_banana', 'm_carrot', 'm_cookie', 'm_ball', 'm_block']) } }) },
    /* 4 brushing teeth */
    { id: 'b_name', kind: 'n', label: 'Naming the toothbrush, the toothpaste and what goes with them', make: nameS('b_name', ['h_toothbrush', 'h_toothpaste', 'd_mouth', 'm_cup', 'h_water', 'd_tap'], ['h_soap', 'h_towel']) },
    { id: 'b_tools', kind: 'd', label: 'What you need to brush your teeth', make: askS('b_tools', cross(['morning', 'bedtime', 'after_treat'], ['h_toothbrush', 'h_toothpaste'], (o, a) => ({ id: o + ':' + a, ask: [L(o), L('need_q')], right: [a], wrong: BRUSHX }))
      .concat([{ id: 'squeeze', ask: [L('squeeze_q')], right: ['h_toothpaste'], wrong: ['h_cheese', 'm_ball', 'h_shoes', 'd_pillow', 'm_block'] },
        { id: 'where', ask: [L('teeth_where')], right: ['d_mouth'], wrong: PARTS }, { id: 'order', hx: c => ordQ(c, 'b_tools', ROUTE.teeth) }])) },
    { id: 'b_teeth', kind: 'c', label: 'Kinder to your teeth', make: pickS('b_teeth', { right: ['h_water', 'h_milk', 'h_cheese', 'm_carrot', 'h_broccoli', 'h_peas', 'h_tomato'], wrong: SWEET, ask: L('teeth_q'), clue: L('sugar_why'), no: () => L('sugar_why') }) },
    { id: 'b_sugar', kind: 'c', label: 'Sugary treats', make: pickS('b_sugar', { right: SWEET, wrong: ['h_water', 'h_cheese', 'm_carrot', 'h_broccoli', 'h_peas', 'h_tomato'], ask: L('sugar_q'), why: L('sugar_why') }) },
    /* 5 washing hands */
    { id: 'w_need', kind: 'd', label: 'When and with what we wash our hands', make: askS('w_need', cross(['occ_eat', 'occ_potty', 'occ_play', 'occ_sneeze'], ['h_soap', 'd_tap'], (o, a) => ({ id: o + ':' + a, ask: [L(o), L('need_q')], right: [a], wrong: WASHX, why: L('wash_why') }))) },
    { id: 'w_seq', kind: 'd', label: 'Water, soap, towel: the order', make: askS('w_seq', [
      { id: 'first', ask: [L('seq_wash'), L('seq_first')], right: ['d_tap'], wrong: ['h_soap', 'h_towel'], why: L('seq_why') },
      { id: 'next', ask: [L('seq_next')], right: ['h_soap'], wrong: ['d_tap', 'h_towel'], why: L('seq_why') },
      { id: 'last', ask: [L('seq_wash'), L('seq_last')], right: ['h_towel'], wrong: ['d_tap', 'h_soap'], why: L('seq_why') }]
      .concat(['d_tap', 'h_soap', 'h_towel'].map((p, i) => ({ id: 'when:' + p, make: () => { const cs = ORDER();   // one of the three things, big: is it used first, second or last?
        return { ask: [L('seq_when')], ok: cs[i], bad: cs.filter((x, j) => j !== i), keep: cs.map(x => x.id), stage: A.img(p, word(p)), why: L('seq_why'), no: () => null }; } })), [{ id: 'order', hx: c => ordQ(c, 'w_seq', ROUTE.hands) }])) },
    { id: 'w_riddle', kind: 'd', label: 'What each washing thing is for', make: askS('w_riddle', [
      { id: 'dry', ask: [L('r_dry')], right: ['h_towel'], wrong: ['h_soap', 'h_toothbrush', 'm_ball', 'h_shoes'] },
      { id: 'part', ask: [L('r_part')], right: ['d_hand'], wrong: ['d_ear', 'd_nose', 'd_eye'] },
      { id: 'bubbles', ask: [L('r_bubbles')], right: ['h_soap'], wrong: ['h_towel', 'h_tissues', 'h_shoes', 'm_cup'] },
      { id: 'faucet', ask: [L('r_faucet')], right: ['d_tap'], wrong: ['h_towel', 'h_soap', 'h_toothbrush', 'h_shoes'] },
      { id: 'off', ask: [L('r_off')], right: ['d_tap'], wrong: ['h_towel', 'h_soap', 'h_shoes', 'm_ball'] },
      { id: 'rub', ask: [L('r_rub')], right: ['h_soap'], wrong: ['h_shoes', 'm_ball', 'm_block', 'h_bread'] },
      { id: 'wet', ask: [L('r_wet')], right: ['h_water'], wrong: ['h_towel', 'h_shoes', 'm_ball', 'd_pillow'] }]) },
    /* 6 bath time and tissues */
    { id: 'c_use', kind: 'd', label: 'Tissues, the trash can and the bath', make: askS('c_use', [
      { id: 'sneeze', ask: [L('sneeze'), L('need_q')], right: ['h_tissues'], wrong: ['h_shoes', 'm_ball', 'm_block', 'h_toothbrush', 'm_cup'] },
      { id: 'runny', ask: [L('runny'), L('need_q')], right: ['h_tissues'], wrong: ['h_shoes', 'm_ball', 'm_block', 'h_toothbrush', 'm_cup'] },
      { id: 'bin', ask: [L('tissue_go')], right: ['d_bin'], wrong: ['h_bathtub', 'd_pillow', 'm_cup', 'm_teddy'] },
      { id: 'bath', ask: [L('bath_where')], right: ['h_bathtub'], wrong: ['m_cup', 'd_pillow', 'h_shoes', 'd_bin'] },
      { id: 'dry', ask: [L('bath_dry')], right: ['h_towel'], wrong: ['h_soap', 'h_toothbrush', 'h_shoes', 'm_teddy'] },
      { id: 'soap', ask: [L('bath_soap')], right: ['h_soap'], wrong: ['h_shoes', 'm_ball', 'm_block', 'd_pillow'] },
      { id: 'blew', ask: [L('blew_q')], right: ['d_hand'], wrong: ['d_ear', 'd_eye', 'd_mouth'] }]) },
    { id: 'c_sort', kind: 's', label: 'For keeping clean or not', make: hsort('c_sort', { ask: [L('clean_yn'), L('sort_yn')], bins: { yes: YESBIN(L('s_clean'), CLEAN), no: NOBIN(L('s_notclean'), NOTCLEAN) } }) },
    { id: 'c_odd', kind: 's', label: 'Which one is not for keeping clean', make: oddS('c_odd', L('notclean_q'), [{ three: CLEAN, odd: NOTCLEAN }]) },
    /* 7 sleep */
    { id: 's_name', kind: 'n', label: 'Naming bedtime things', make: nameS('s_name', ['w_bed', 'd_pillow', 'm_teddy', 'w_moon', 'w_sun', 'm_star', 'w_quilt'], ['m_ball', 'h_shoes']) },
    { id: 's_when', kind: 'c', label: 'Night is for sleeping', make: askS('s_when', [
      Object.assign({ id: 'sleep', ask: [L('when_sleep')] }, NIGHT), Object.assign({ id: 'wake', ask: [L('when_wake')] }, DAY),
      Object.assign({ id: 'bed', ask: [W.bed] }, NIGHT), Object.assign({ id: 'dark', ask: [W.dark], why: W.night_why }, NIGHT), Object.assign({ id: 'night', ask: [W.night_q], why: W.night_why }, NIGHT),
      Object.assign({ id: 'day', ask: [W.day_q], why: W.day_why }, DAY), Object.assign({ id: 'breakfast', ask: [L('breakfast')] }, DAY)]) },
    { id: 's_use', kind: 'd', label: 'What helps at bedtime', make: askS('s_use', [
      { id: 'head', ask: [L('u_head')], right: ['d_pillow'], wrong: ['h_shoes', 'm_ball', 'm_block', 'a_drum'] },
      { id: 'bed', ask: [L('u_bed')], right: ['w_bed'], wrong: ['h_bathtub', 'm_cup', 'h_shoes', 'd_bin'] },
      { id: 'cuddle', ask: [L('u_cuddle')], right: ['m_teddy'], wrong: ['h_shoes', 'a_drum', 'h_soap', 'm_cup'] },
      { id: 'moon', ask: [L('u_moon')], right: ['w_moon'], wrong: ['w_sun', 'm_ball', 'm_cup'] },
      { id: 'star', ask: [L('u_star')], right: ['m_star'], wrong: ['m_ball', 'm_cup', 'h_shoes', 'm_block'] },
      { id: 'warm', ask: [L('u_warm')], right: ['w_quilt'], wrong: ['h_shoes', 'm_ball', 'm_cup', 'a_drum', 'h_soap'] },
      { id: 'teeth', ask: [L('bedtime'), L('need_q')], right: ['h_toothbrush', 'h_toothpaste'], wrong: ['h_shoes', 'm_ball', 'm_block', 'a_drum'] }]) },
    { id: 's_sort', kind: 's', label: 'Day things and bedtime things', make: hsort('s_sort', { ask: [L('ds_q'), L('sort_them')], bins: { day: bin('day', SUN, R('rw_day', 'day'), L('s_day'), DAYT), bed: bin('bedtime', MOON, R('wb_w_bedtime', 'bedtime'), L('s_bed'), BEDT) } }) },
    { id: 's_body', kind: 'd', label: 'What you need when you are tired, thirsty, hungry', make: askS('s_body', Object.keys(NEEDS).map(k => ({ id: k, ask: [L(k), L('need_q')], right: NEEDS[k][0], wrong: NEEDS[k][1] }))) },
    { id: 's_order', kind: 'o', label: 'Getting ready for bed, step by step', make: horder('s_order', [ROUTE.bed, ROUTE.bath]) },
    /* 8 who can help */
    { id: 'h_who', kind: 'c', label: 'A grown-up can help when you are hurt', make: askS('h_who', each(GROWN, { ask: F.q, wrong: NOHELP, clue: F.clue, why: F.why, no: () => F.no })
      .concat(odds('not:', ['x_baby', 'x_cat', 'x_fish', 'd_puppy'], GROWN, { ask: [L('help_not_q')], why: F.no, no: () => F.why }))) },
    { id: 'h_job', kind: 'd', label: 'Doctor, teacher, police officer, first-aid kit', make: askS('h_job', [
      { id: 'doctor', ask: [L('j_doctor')], right: ['h_doctor'], wrong: ['h_teacher', 'h_police', 'h_grandpa'] },
      { id: 'teacher', ask: [L('j_teacher')], right: ['h_teacher'], wrong: ['h_doctor', 'h_police', 'h_grandpa'] },
      { id: 'police', ask: [L('j_police')], right: ['h_police'], wrong: ['h_doctor', 'h_teacher', 'h_grandpa', 'h_mom'] },
      { id: 'kit', ask: [L('j_kit')], right: ['h_firstaid'], wrong: ['m_ball', 'h_shoes', 'h_bread', 'd_pillow', 'm_block'] },
      { id: 'sick', ask: [L('j_sick')], right: ['h_doctor'], wrong: ['h_teacher', 'h_police', 'h_grandpa'] },
      { id: 'class', ask: [L('j_class')], right: ['h_teacher'], wrong: ['h_doctor', 'h_police', 'h_grandpa'] }]) },
    { id: 'h_sort', kind: 's', label: 'Can they help or not', make: hsort('h_sort', { ask: [L('help_yn'), L('sort_yn')], bins: { yes: YESBIN(F.why, GROWN), no: NOBIN(F.no, NOHELP) } }) },
    /* 9 hot things */
    { id: 'x_hot', kind: 'c', label: 'Hot things are not for touching', make: askS('x_hot', each(HOT, { ask: L('not_q'), wrong: SAFE, clue: L('ask'), why: Y })
      .concat(each(['h_stove', 'h_kettle', 'h_iron', 'h_candle'], { ask: L('hot_q'), wrong: SAFE, why: Y }, 'hot:'))) },
    { id: 'x_safe', kind: 'c', label: 'Finding what is safe to touch', make: pickS('x_safe', { right: SAFE, wrong: HOT, ask: L('safe_q'), why: L('w_safe'), no: x => Y(x.id) }) },
    { id: 'x_sort', kind: 's', label: 'Safe to touch, or stop and ask (hot things)', make: hsort('x_sort', { ask: [L('safe_sort'), L('sort_them')], bins: { safe: SAFEBIN(SAFE), ask: ASKBIN(HOT) } }) },
    /* 10 not for touching */
    { id: 'n_not', kind: 'c', label: 'Medicine, cleaner and outlets are not for touching', make: askS('n_not', each(KEEP, { ask: L('not_q'), wrong: SAFE, clue: L('ask'), why: Y })
      .concat(each(['m_teddy', 'm_ball', 'd_pillow', 'm_cup', 'w_sock'], { ask: L('safe_q'), wrong: KEEP, why: L('w_safe'), no: x => Y(x.id) }, 'safe:'))) },
    { id: 'n_sort', kind: 's', label: 'Safe to touch, or stop and ask (medicine, cleaner, outlet)', make: hsort('n_sort', { ask: [L('safe_sort'), L('sort_them')], bins: { safe: SAFEBIN(SAFE), ask: ASKBIN(KEEP) } }) },
    { id: 'n_who', kind: 'd', label: 'Only a grown-up gives medicine', make: askS('n_who', each(['h_mom', 'h_doctor', 'h_grandpa'], { ask: L('med_q'), wrong: NOHELP, clue: F.clue, why: L('y_medicine') })
      .concat(each(GROWN, { ask: L('med_tell'), wrong: NOHELP, clue: F.clue, why: L('y_medicine') }, 'tell:'))) },
    { id: 'n_mouth', kind: 'c', label: 'Only food and drinks go in your mouth', make: pickS('n_mouth', { right: ['h_water', 'h_milk', 'm_apple', 'm_banana', 'h_bread', 'h_cheese', 'm_carrot', 'm_strawberry', 'm_orange', 'h_broccoli', 'h_peas', 'w_pear'], wrong: ['h_cleaner', 'h_soap', 'h_candle', 'h_matches'], ask: L('mouth_q'), why: L('mouth_why') }) },
    /* 11 crossing the street */
    { id: 'tl_color', kind: 'n', label: 'The red, yellow and green light', make: askS('tl_color', RYG.map(r => lamps(r, [TAP, R('new_spy_' + r, r), R('sw_w_light', 'light')], r, { cap: `Tap the ${r} light.` }))
      .concat(RYG.map(r => ({ id: 'is:' + r, make: () => ({ ask: [L('color_q')], ok: swatch(r), bad: RYG.filter(x => x !== r).map(swatch), keep: RYG, stage: TL(r, TLS), no: () => null }) })))) },
    { id: 'tl_which', kind: 'c', label: 'Red means stop, green means go', make: askS('tl_which', [means('red', 'stop_q', 'red'), means('green', 'go_q', 'green'), means('cars_stop', 'cars_stop', 'red'), means('cars_go', 'cars_go', 'green'), means('wait', 'wait_q', 'red'), means('turn', 'turn_q', 'green')]) },
    { id: 'tl_do', kind: 's', label: 'What the light tells us', make: askS('tl_do', ['red', 'green'].map(r => ({ id: r, make: () => { const cs = STOPGO(), i = r === 'red' ? 0 : 1;
      return { ask: [L('light_q')], ok: cs[i], bad: [cs[1 - i]], keep: ['stop', 'go'], stage: TL(r, TLS), why: L(r + '_why'), no: () => null }; } }))
      .concat(cross(['stop', 'go'], ['red', 'green'], (w, r) => ({ id: w + ':' + r, make: () => { const cs = YN(), i = (w === 'stop') === (r === 'red') ? 0 : 1;   // "Does this light mean stop?"
        return { ask: [L(w + '_yn')], ok: cs[i], bad: [cs[1 - i]], keep: ['yes', 'no'], stage: TL(r, TLS), why: L(r + '_why'), no: () => null }; } })))) },
    { id: 'rd_hand', kind: 'd', label: "Holding a grown-up's hand to cross", make: askS('rd_hand', each(GROWN, { ask: L('cross_q'), wrong: NOHELP, clue: F.clue }).concat(each(GROWN, { ask: L('park_q'), wrong: NOHELP, clue: F.clue }, 'park:'))) },
    { id: 'rd_look', kind: 'd', label: 'Looking and listening for cars', make: askS('rd_look', [
      { id: 'look', ask: [L('look_q')], right: ['d_eye'], wrong: PARTS }, { id: 'listen', ask: [L('listen_q')], right: ['d_ear'], wrong: PARTS },
      { id: 'see', ask: [W.see], right: ['d_eye'], wrong: PARTS, why: W.see_why }, { id: 'hear', ask: [W.hear], right: ['d_ear'], wrong: PARTS, why: W.hear_why },
      { id: 'honk', ask: [L('honk_q')], right: ['d_ear'], wrong: PARTS, why: W.hear_why }, { id: 'hold', ask: [L('hold_q')], right: ['d_hand'], wrong: PARTS },
      { id: 'order', hx: c => ordQ(c, 'rd_look', ROUTE.road) }]) },
    /* 12 the big review */
    { id: 'r_which', kind: 'c', label: 'Food, toy, for keeping clean, or not for touching', make: c => { const all = Object.values(WHICH).flatMap(x => x[0]), r = A.fresh(c, all, 'r_which:'), g = Object.keys(WHICH).find(k => WHICH[k][0].includes(r));
      const others = c.shuffle(Object.keys(WHICH).filter(k => k !== g)).slice(0, c.easy ? 2 : 3).map(k => pc(c.pick(WHICH[k][0])));
      return item(c, { key: 'r_which:' + r, ask: [L(WHICH[g][1])], ok: pc(r), bad: others, why: g === 'hot' ? Y(r) : null, no: x => (HOT.includes(x.id) ? Y(x.id) : x.says) }); } },
    { id: 'r_odd', kind: 's', label: 'Which one does not belong', make: oddS('r_odd', L('odd_q'), [
      { three: FOODK, odd: CLEANK.concat(TOYS, HOT), why: L('g_food'), clue: L('g_food') }, { three: CLEANK, odd: FOODK.concat(TOYS, HOT), why: L('g_clean'), clue: L('g_clean') },
      { three: TOYS, odd: FOODK.concat(CLEANK, HOT), why: L('g_toy'), clue: L('g_toy') }, { three: HOT, odd: FOODK.concat(CLEANK, TOYS), why: L('g_hot'), clue: L('g_hot') }]) },
    { id: 'r_pair', kind: 'd', label: 'What goes together', make: c => { const a = A.fresh(c, PAIRS.map(p => p[0]), 'r_pair:'), b = PAIRS.find(p => p[0] === a)[1];
      return item(c, { key: 'r_pair:' + a, ask: [L('pair_q')], ok: pc(b), bad: bad(c, b, PAIRX, fewer(c, 4)), stage: A.img(a, word(a)) }); } },
    { id: 'r_order', kind: 'o', label: 'Putting the steps of the day in order', make: horder('r_order', [ROUTE.hands, ROUTE.teeth, ROUTE.road, ROUTE.bed, ROUTE.nose]) },
    /* 13 my body */
    { id: 'bd_name', kind: 'n', label: 'Naming the parts of the body', make: nameS('bd_name', BODY) },
    { id: 'bd_do', kind: 'd', label: 'What each part of the body does', make: askS('bd_do', [
      { id: 'see', ask: [W.see], right: ['d_eye'], wrong: BODY, why: W.see_why }, { id: 'hear', ask: [W.hear], right: ['d_ear'], wrong: BODY, why: W.hear_why },
      { id: 'smell', ask: [WS.smell], right: ['d_nose'], wrong: BODY, why: WS.smell_why }, { id: 'taste', ask: [WS.taste], right: ['d_mouth'], wrong: BODY, why: WS.taste_why },
      { id: 'touch', ask: [WS.touch], right: ['d_hand'], wrong: BODY, why: WS.touch_why }, { id: 'chew', ask: [L('bd_chew')], right: ['h_teeth'], wrong: BODY },
      { id: 'clap', ask: [L('bd_clap')], right: ['d_hand'], wrong: BODY }]) },
    { id: 'bd_sort', kind: 's', label: 'A part of the body or not', make: hsort('bd_sort', { ask: [L('bd_part_q'), L('sort_yn')], bins: { yes: YESBIN(L('bd_yes'), BODY), no: NOBIN(L('bd_no'), NOTBODY) } }) },
    /* 14 my senses keep me safe */
    { id: 'se_safe', kind: 'd', label: 'The senses that help keep you safe', make: askS('se_safe', [['car', 'd_ear', W.hear_why], ['alarm', 'd_ear', W.hear_why], ['red', 'd_eye', W.see_why], ['smoke', 'd_nose', WS.smell_why],
      ['hot', 'd_hand', WS.touch_why, ['d_eye', 'd_ear', 'd_nose', 'h_teeth']], ['sour', 'd_mouth', WS.taste_why], ['wet', 'd_eye', W.see_why]].map(([id, r, why, wrong]) => ({ id, ask: [L('se_' + id), L('se_part')], right: [r], wrong: wrong || BODY, why }))) },
    { id: 'se_hear', kind: 'c', label: 'Things you can hear, smell and feel', make: askS('se_hear', each(SOUNDS.slice(0, 5), { ask: WS.u_hear, wrong: QUIET, why: W.hear_why })
      .concat(each(SMELLS, { ask: WS.u_smell, wrong: NOSMELL, why: WS.smell_why }, 'smell:'), each(SOFT, { ask: WS.u_soft, wrong: HARD, why: WS.touch_why }, 'soft:'))) },
    { id: 'se_sound', kind: 's', label: 'Makes a sound or not', make: hsort('se_sound', { ask: [L('se_sound_q'), L('sort_yn')], bins: { yes: YESBIN(L('se_loud'), SOUNDS), no: NOBIN(L('se_quiet'), QUIET) } }) },
    /* 15 germs and coughs */
    { id: 'g_cough', kind: 'd', label: 'Coughs, sneezes and germs', make: askS('g_cough', [
      { id: 'cough', ask: [L('g_cough'), L('need_q')], right: ['h_tissues'], wrong: ['m_cup', 'm_ball', 'w_hat', 'h_shoes', 'w_spoon', 'm_block'] },
      { id: 'sneeze', ask: [L('sneeze'), L('g_into')], right: ['h_tissues'], wrong: ['m_cup', 'm_ball', 'w_hat', 'h_shoes', 'w_spoon', 'm_block'] },
      { id: 'bin', ask: [L('g_used'), L('tissue_go')], right: ['d_bin'], wrong: ['m_cup', 'd_pillow', 'h_bathtub', 'm_teddy', 'w_hat'] },
      { id: 'wash', ask: [L('g_hands'), L('g_wash')], right: ['h_soap'], wrong: ['m_ball', 'h_shoes', 'm_block', 'd_pillow', 'h_bread'], why: L('wash_why') },
      { id: 'germs', ask: [L('g_germs')], right: ['h_soap'], wrong: ['m_ball', 'h_shoes', 'm_block', 'w_hat', 'm_teddy'], why: L('wash_why') },
      { id: 'rest', ask: [L('g_rest')], right: ['w_bed'], wrong: ['h_bathtub', 'm_cup', 'h_shoes', 'd_bin', 'm_ball'] }]) },
    { id: 'g_share', kind: 'c', label: 'Just for you, or for sharing', make: askS('g_share', each(MINE, { ask: L('g_mine_q'), wrong: SHARE, why: L('g_mine') })
      .concat(odds('share:', SHARE.slice(0, 4), MINE, { ask: [L('g_share_q')], why: L('g_toys') }))) },
    { id: 'g_sort', kind: 's', label: 'Sorting: share it, or just for you', make: hsort('g_sort', { ask: [L('g_sort_q'), L('sort_them')], bins: { share: bin('share', TWO, L('w_share'), L('w_share'), SHARE), mine: bin('just for me', ONE, L('w_mine'), L('w_mine'), MINE) } }) },
    /* 16 a healthy plate */
    { id: 'pl_which', kind: 'c', label: 'Finding the fruit and the vegetable', make: askS('pl_which', each(FRUIT, { ask: L('pl_fruit_q'), wrong: VEG.concat(PROT), why: L('pl_fruit') })
      .concat(each(VEG, { ask: L('pl_veg_q'), wrong: FRUIT.concat(PROT), why: L('pl_veg') }, 'veg:'))) },
    { id: 'pl_color', kind: 'd', label: 'Eat a rainbow: fruits and vegetables of many colors', make: askS('pl_color', Object.keys(RAINBOW).flatMap(col => RAINBOW[col].map(r => ({ id: col + ':' + r,
      ask: [L('pl_rainbow'), R('new_spy_which_is', 'Which one is'), R('new_spy_' + col, col)], cap: `Eat a rainbow! Which one is ${col}?`, right: [r], wrong: Object.keys(RAINBOW).filter(x => x !== col).flatMap(x => RAINBOW[x]).concat(['m_carrot', 'm_orange']) })))) },
    { id: 'pl_fv', kind: 's', label: 'Fruit or vegetable', make: hsort('pl_fv', { ask: [L('pl_fv_q'), L('sort_them')], bins: { fruit: bin('fruit', APPLE, L('pl_fruit'), L('pl_fruit'), FRUIT), veg: bin('vegetable', CARROT, L('pl_veg'), L('pl_veg'), VEG) } }) },
    /* 17 sun, rain and snow */
    { id: 'wx_wear', kind: 'c', label: 'What keeps off the sun, the rain and the cold', make: askS('wx_wear', each(['d_sunhat', 'd_sunglasses', 'w_cap'], { ask: L('wx_sun_q'), wrong: ['d_boots', 'w_sock', 'd_scarf', 'm_ball', 'w_spoon', 'm_block'], why: WS.wear_sunny })
      .concat(each(RAINY, { ask: L('wx_dry_q'), wrong: ['d_sunglasses', 'w_sock', 'm_ball', 'd_scarf', 'm_block'], why: WS.wear_rainy }, 'rain:'),
        each(SNOWY, { ask: L('wx_warm_q'), wrong: ['d_sunglasses', 'd_sunhat', 'w_umbrella', 'm_ball', 'w_spoon'], why: WS.wear_snowy }, 'snow:'))) },
    { id: 'wx_sun', kind: 'd', label: 'Staying safe in the sun, the rain and the snow', make: askS('wx_sun', [
      { id: 'drink', ask: [L('wx_hot'), L('best_q')], right: ['h_water'], wrong: ['h_soda', 'h_juice', 'm_cookie', 'h_chips'], why: L('best_why') },
      { id: 'eyes', ask: [L('wx_bright'), L('wx_eyes')], right: ['d_sunglasses'], wrong: ['d_boots', 'd_scarf', 'w_sock', 'm_ball'] },
      { id: 'head', ask: [L('wx_head')], right: ['d_sunhat', 'w_hat', 'w_cap'], wrong: ['d_boots', 'd_scarf', 'w_sock', 'm_ball', 'h_shoes'] },
      { id: 'bring', ask: [L('wx_bring')], right: ['h_waterbottle'], wrong: ['m_ball', 'w_kite', 'd_boots', 'm_block'] },
      { id: 'rain', ask: [WS.rainy, L('wx_feet')], right: ['d_boots'], wrong: ['w_cap', 'd_sunglasses', 'd_sunhat', 'm_ball'] },
      { id: 'snow', ask: [WS.snowy, L('wx_neck')], right: ['d_scarf'], wrong: ['d_sunglasses', 'w_cap', 'd_boots', 'w_umbrella'] }]) },
    { id: 'wx_sort', kind: 's', label: 'Sunny, rainy or snowy: what to wear', make: hsort('wx_sort', { ask: [L('wx_q'), L('sort_them')], bins: { sunny: bin('sunny', A.img('ds_sunny', 'sunny'), W.sunny, WS.wear_sunny, SUNNY),
      rainy: bin('rainy', A.img('ds_rainy', 'rainy'), WS.rainy, WS.wear_rainy, RAINY), snowy: bin('snowy', A.img('ds_snowy', 'snowy'), WS.snowy, WS.wear_snowy, SNOWY) } }) },
    /* 18 fire safety */
    { id: 'f_hot', kind: 'c', label: 'The oven, the toaster and the heater get very hot', make: askS('f_hot', each(HOT2, { ask: L('hot_q'), wrong: SAFE, clue: L('ask'), why: Y })) },
    { id: 'f_do', kind: 'd', label: 'Matches go to a grown-up; firefighters help', make: askS('f_do', [{ id: 'who', ask: [L('f_who')], right: ['h_firefighter'], wrong: ['h_teacher', 'h_doctor', 'h_grandpa', 'h_nurse'] }]
      .concat(each(FAMILY.concat(['h_teacher']), { ask: L('f_matches'), wrong: NOHELP, clue: F.clue, why: L('y_matches') }, 'matches:'))) },
    { id: 'f_sort', kind: 's', label: 'Safe to touch, or stop and ask (hot things and fire)', make: hsort('f_sort', { ask: [L('safe_sort'), L('sort_them')], bins: { safe: SAFEBIN(SAFE), ask: ASKBIN(HOT2.concat(['h_candle', 'h_matches'])) } }) },
    /* 19 safe at home */
    { id: 'hm_not', kind: 'c', label: 'Knives, pills and outlets are not for touching', make: askS('hm_not', each(HOME, { ask: L('not_q'), wrong: SAFE, clue: L('ask'), why: Y })
      .concat(each(['m_teddy', 'm_ball', 'w_spoon', 'm_cup'], { ask: L('safe_q'), wrong: HOME, why: L('w_safe'), no: x => Y(x.id) }, 'safe:'))) },
    { id: 'hm_who', kind: 'd', label: 'A grown-up uses the knife and the plug', make: askS('hm_who', each(FAMILY, { ask: L('hm_cut'), wrong: NOHELP, clue: F.clue, why: L('y_knife') }, 'knife:')
      .concat(each(FAMILY, { ask: L('hm_plug'), wrong: NOHELP, clue: F.clue, why: L('y_cord') }, 'plug:'))) },
    { id: 'hm_sort', kind: 's', label: 'Safe to touch, or stop and ask (at home)', make: hsort('hm_sort', { ask: [L('safe_sort'), L('sort_them')], bins: { safe: SAFEBIN(SAFE), ask: ASKBIN(HOME.concat(KEEP.filter(p => !HOME.includes(p)))) } }) },
    /* 20 grown-ups I trust */
    { id: 'sg_job', kind: 'd', label: 'Which helper helps when', make: askS('sg_job', [
      { id: 'fire', ask: [L('sg_fire')], right: ['h_firefighter'], wrong: ['h_teacher', 'h_doctor', 'h_nurse'] }, { id: 'lost', ask: [L('sg_lost')], right: ['h_police'], wrong: NOHELP, clue: F.clue },
      { id: 'care', ask: [L('sg_care')], right: ['h_nurse'], wrong: ['h_teacher', 'h_police', 'h_firefighter'] }, { id: 'school', ask: [L('sg_school')], right: ['h_teacher'], wrong: ['h_police', 'h_firefighter', 'h_nurse', 'h_doctor'] },
      { id: 'street', ask: [L('sg_street')], right: ['h_police'], wrong: ['h_teacher', 'h_nurse', 'h_doctor'] }, { id: 'sick', ask: [L('j_sick')], right: ['h_doctor'], wrong: ['h_teacher', 'h_police', 'h_firefighter'] }]) },
    { id: 'sg_tell', kind: 'd', label: 'Tell a grown-up you trust', make: askS('sg_tell', each(FAMILY.concat(['h_teacher']), { ask: L('sg_worry'), wrong: NOHELP, clue: F.clue, why: L('sg_tell') }, 'tell:')
      .concat(each(FAMILY, { ask: L('sg_friend'), wrong: NOHELP, clue: F.clue, why: F.why }, 'friend:'))) },
    { id: 'sg_sort', kind: 's', label: 'Family or helper', make: hsort('sg_sort', { ask: [L('sg_q'), L('sort_them')], bins: { family: bin('family', A.img('w_house', 'home'), L('sg_family'), L('sg_family'), FAMILY), helper: bin('helpers', BADGE, L('sg_helper'), L('sg_helper'), HELPERS) } }) },
    /* 21 doctor and dentist */
    { id: 'dr_name', kind: 'n', label: 'Naming the doctor, the nurse and what keeps teeth clean', make: nameS('dr_name', ['h_doctor', 'h_nurse', 'h_teeth', 'h_floss', 'h_bandage', 'h_toothbrush'], ['h_toothpaste', 'h_firstaid']) },
    { id: 'dr_use', kind: 'd', label: 'At the doctor and the dentist', make: askS('dr_use', [
      { id: 'heart', ask: [L('j_doctor')], right: ['h_doctor'], wrong: ['h_teacher', 'h_police', 'h_firefighter', 'h_grandpa'] }, { id: 'nurse', ask: [L('dr_nurse')], right: ['h_nurse'], wrong: ['h_teacher', 'h_police', 'h_firefighter', 'h_grandpa'] },
      { id: 'cut', ask: [L('dr_cut')], right: ['h_bandage'], wrong: ['m_ball', 'h_shoes', 'm_block', 'w_spoon', 'h_soap'] }, { id: 'floss', ask: [L('dr_floss')], right: ['h_floss'], wrong: ['h_soap', 'h_towel', 'h_tissues', 'm_ball'] },
      { id: 'check', ask: [L('dr_check')], right: ['h_teeth'], wrong: ['d_ear', 'd_eye', 'd_hand', 'd_nose'] }, { id: 'brush', ask: [L('dr_brush')], right: ['h_toothbrush'], wrong: ['h_soap', 'h_towel', 'w_spoon', 'm_ball'] }]) },
    { id: 'dr_sort', kind: 's', label: 'Kind to your teeth, or sugary', make: hsort('dr_sort', { ask: [L('dr_sort_q'), L('sort_them')], bins: { kind: bin('kind to teeth', SMILE, L('dr_kind'), L('dr_kind'), KIND2), sugar: bin('sugary', PARTY, L('sugar_why'), L('sugar_why'), SWEET.concat(['h_juice'])) } }) },
    /* 22 listen to your body */
    { id: 'lb_need', kind: 'd', label: 'What your body needs: a bandage, water, rest, a snack', make: askS('lb_need', [
      { id: 'scrape', ask: [L('lb_scrape'), L('need_q')], right: ['h_bandage'], wrong: ['m_ball', 'h_bread', 'w_kite', 'd_pillow'] },
      { id: 'hot', ask: [L('lb_hot'), L('need_q')], right: ['h_water', 'h_waterbottle'], wrong: ['w_coat', 'd_scarf', 'm_cookie', 'w_quilt'] },
      { id: 'late', ask: [L('lb_late'), L('need_q')], right: ['w_bed'], wrong: ['m_ball', 'w_kite', 'h_shoes', 'm_apple'] },
      { id: 'snack', ask: [L('lb_snack')], right: ['m_apple', 'm_banana', 'm_carrot', 'h_cheese'], wrong: ['h_candy', 'h_chips', 'h_donut', 'm_cookie'], no: () => L('w_some') },
      { id: 'loud', ask: [L('lb_loud')], right: ['d_ear'], wrong: ['d_eye', 'd_nose', 'd_mouth', 'h_teeth'] },
      { id: 'sticky', ask: [L('lb_sticky'), L('need_q')], right: ['h_soap'], wrong: ['m_ball', 'w_kite', 'd_pillow', 'h_bread'], why: L('wash_why') }]) },
    { id: 'lb_sick', kind: 'd', label: 'When you feel sick, tell a grown-up', make: askS('lb_sick', each(FAMILY.concat(['h_teacher']), { ask: L('g_sick'), wrong: NOHELP, clue: F.clue, why: F.why }, 'tell:')
      .concat([{ id: 'doctor', ask: [L('lb_doc')], right: ['h_doctor'], wrong: ['h_teacher', 'h_police', 'h_firefighter'] }])) },
    { id: 'lb_sort', kind: 's', label: 'What helps when you are hungry, thirsty or tired', make: hsort('lb_sort', { ask: [L('lb_q'), L('sort_them')], bins: { hungry: bin('hungry', PLATE, L('hungry'), L('lb_food'), LBFOOD),
      thirsty: bin('thirsty', GLASS, L('thirsty'), L('lb_drink'), LBDRINK), tired: bin('tired', MOON, L('tired'), L('lb_rest'), LBREST) } }) },
    /* 23 move and play */
    { id: 'mv_pick', kind: 'c', label: 'Things for running and playing', make: askS('mv_pick', each(PLAY, { ask: L('mv_q'), wrong: REST }).concat(odds('rest:', ['w_bed', 'd_pillow', 'w_quilt', 'h_pajamas'], PLAY, { ask: [L('mv_rest_q')] }))) },
    { id: 'mv_body', kind: 'd', label: 'Moving your body: throw, run, kick, then rest', make: askS('mv_body', [
      { id: 'throw', ask: [L('mv_throw')], right: ['d_hand'], wrong: ['d_eye', 'd_ear', 'd_nose', 'h_teeth'] }, { id: 'run', ask: [L('mv_run')], right: ['h_shoes'], wrong: ['w_hat', 'd_scarf', 'd_sunglasses', 'w_quilt'] },
      { id: 'drink', ask: [L('mv_drink')], right: ['h_water', 'h_waterbottle'], wrong: ['h_soda', 'm_cookie', 'h_chips', 'm_ball'], why: L('best_why') },
      { id: 'tired', ask: [L('mv_tired')], right: ['w_bed'], wrong: ['m_ball', 'w_kite', 'h_shoes', 'h_bathtub'] }, { id: 'wind', ask: [L('mv_wind')], right: ['w_kite'], wrong: ['m_block', 'h_shoes', 'm_cup', 'w_spoon'] },
      { id: 'kick', ask: [L('mv_kick')], right: ['m_ball'], wrong: ['m_cup', 'w_quilt', 'd_pillow', 'h_lamp'] }]) },
    { id: 'mv_sort', kind: 's', label: 'For playing or for resting', make: hsort('mv_sort', { ask: [L('mv_sort_q'), L('sort_them')], bins: { play: bin('play', BALL, L('mv_play'), L('mv_play'), PLAY.concat(['a_drum'])), rest: bin('rest', MOON, L('mv_resting'), L('mv_resting'), REST) } }) },
    /* 24 safe on the go */
    { id: 'go_name', kind: 'n', label: 'Naming the car seat, the helmet and the life jacket', make: nameS('go_name', ['h_carseat', 'h_helmet', 'h_lifejacket', 'd_sunhat', 'd_sunglasses', 'h_waterbottle']) },
    { id: 'go_use', kind: 'd', label: 'Car seat, helmet, life jacket, a grown-up at the pool', make: askS('go_use', [
      { id: 'car', ask: [L('go_car')], right: ['h_carseat'], wrong: ['m_ball', 'w_kite', 'h_bathtub', 'w_bed'] }, { id: 'bike', ask: [L('go_bike')], right: ['h_helmet'], wrong: ['w_sock', 'h_shoes', 'd_scarf', 'm_ball', 'd_sunglasses'] },
      { id: 'boat', ask: [L('go_boat')], right: ['h_lifejacket'], wrong: ['m_ball', 'w_kite', 'a_drum', 'm_teddy', 'w_umbrella'] }].concat(each(FAMILY, { ask: L('go_swim'), wrong: NOHELP, clue: F.clue }, 'swim:'))) },
    { id: 'go_sort', kind: 's', label: 'Keeps you safe, or just for fun', make: hsort('go_sort', { ask: [L('go_sort_q'), L('sort_them')], bins: { safe: bin('safe', CHECK, L('go_safe'), L('go_safe'), GEAR), fun: bin('fun', PARTY, L('go_fun'), L('go_fun'), FUN) } }) },
  ];
  A.game({ id: 'amh', how: F.how, level: 'K', skills: SK, newLines: NEW });

  /* a week: [title, what Ollie says, lesson picture, five days]; a day: 2 or 3 stops; a stop: [game, level, skills (asked in turn), questions, kind].
     Days 1 to 3 are the week's own skills (name it, then choose, then a new way); days 4 and 5 mix in earlier weeks. */
  const KIND = Object.fromEntries(SK.map(s => [s.id, s.kind]));
  const st = (skills, n) => ['amh', 'K', skills.split(' '), n, KIND[skills.split(' ')[0]]];
  const week = days => days.map(d => d.map(s => st(s[0], s[1])));
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.safe = { id: 'safe', name: 'Healthy & Safe', sub: 'Ages 3 to 6', icon: 'ic_safe', col: '#2ec4b6', per: 4,
    lands: [['Yummy Garden', '#3fc46a'], ['Cozy Cottage', '#4d96ff'], ['Safety Street', '#ff9f43'], ['Busy Body Hill', '#ff6fa8'], ['Safe Home Lane', '#e85d4f'], ['Helper Harbor', '#7d6bff']],
    kinds: { n: ['Name it', '#2ec4b6', 'm_apple'], c: ['Choose it', '#4d96ff', 'h_soap'], s: ['Sort it', '#ff9f43', 'm_teddy'], d: ['What to do', '#3fc46a', 'd_hand'], o: ['In order', '#b79bff', 'h_toothbrush'] },
    steps: [
      ['Everyday foods', 'Fruits, vegetables, bread, cheese and milk are good for every day. They help you grow big and strong!', 'm_apple', week([
        [['e_name', 5], ['e_eat', 5]],
        [['e_name', 4], ['e_eat', 3], ['e_yn', 4]],
        [['e_yn', 5], ['e_odd', 5]],
        [['e_name e_eat', 4], ['e_yn', 3], ['e_odd', 3]],
        [['e_name', 4], ['e_eat e_odd', 4], ['e_yn', 4]]])],
      ['Sometimes treats', 'Candy, chips, donuts and soda are sometimes treats. A little, once in a while, is fine. Fruits and vegetables are good for every day.', 'h_donut', week([
        [['t_name', 5], ['t_treat', 5]],
        [['t_name', 3], ['t_treat', 3], ['t_every', 4]],
        [['t_every', 6], ['t_sort', 4]],
        [['t_sort', 4], ['t_treat t_every', 4], ['e_name e_odd', 3]],
        [['t_name t_treat', 4], ['t_sort', 4], ['e_yn t_every', 4]]])],
      ['Water is the best drink', 'When you are thirsty, water is the best drink. Milk is good for every day too. Soda is a sometimes treat.', 'h_water', week([
        [['d_name', 3], ['d_drink d_best', 4], ['d_yn', 3]],
        [['d_name d_drink', 4], ['d_yn', 4], ['d_best t_every', 3]],
        [['d_yn', 5], ['d_best d_drink d_name', 5]],
        [['d_drink d_best', 4], ['t_sort', 4], ['e_eat t_treat', 3]],
        [['d_name d_best', 4], ['d_yn', 4], ['t_sort e_odd', 4]]])],
      ['Brushing teeth', 'We brush our teeth in the morning and before bed, with a toothbrush and toothpaste. Sugary treats are hard on teeth, so we brush them clean!', 'h_toothbrush', week([
        [['b_name b_tools', 4], ['b_tools', 3], ['b_sugar', 3]],
        [['b_tools', 4], ['b_sugar', 4], ['b_teeth', 3]],
        [['b_teeth', 5], ['b_sugar b_tools', 5]],
        [['b_tools b_teeth', 4], ['t_sort', 4], ['d_best d_yn', 3]],
        [['b_name b_tools b_teeth', 4], ['b_sugar', 4], ['t_every e_yn d_drink', 4]]])],
      ['Washing hands', 'We wash our hands before we eat, and after the potty, playing outside or sneezing. First water, then soap, then dry with a towel.', 'h_soap', week([
        [['w_need', 6], ['w_riddle', 4]],
        [['w_need', 4], ['w_riddle', 3], ['w_seq', 3]],
        [['w_seq w_riddle', 6], ['w_need', 5]],
        [['w_need w_seq', 4], ['b_tools b_teeth', 4], ['t_sort', 3]],
        [['w_riddle w_seq', 4], ['w_need', 4], ['b_sugar d_yn e_odd', 4]]])],
      ['Bath time and tissues', 'A bath with soap washes your whole body clean. When you sneeze or your nose is runny, use a tissue. Then put it in the trash can.', 'h_bathtub', week([
        [['c_use', 5], ['c_sort', 5]],
        [['c_use', 6], ['c_sort', 4]],
        [['c_sort', 5], ['c_odd', 5]],
        [['c_use c_odd', 4], ['w_need w_seq', 4], ['b_tools', 3]],
        [['c_use', 4], ['c_sort c_odd', 4], ['w_riddle b_teeth t_sort', 4]]])],
      ['Time to sleep', 'At night, our bodies need sleep. Sleep helps you grow and feel good. A cozy bed, a soft pillow and a teddy bear help. When you yawn, your body is saying it is time to rest.', 'w_bed', week([
        [['s_name', 4], ['s_when s_use', 4], ['s_use', 3]],
        [['s_use', 4], ['s_when s_order', 4], ['s_sort', 3]],
        [['s_sort', 4], ['s_body s_order', 6]],
        [['s_body s_use', 4], ['c_sort', 4], ['w_need c_use', 3]],
        [['s_name s_when', 4], ['s_order s_sort', 4], ['c_odd w_seq b_tools', 4]]])],
      ['Who can help?', 'If you are hurt or feel sick, tell a grown-up, like a mom, a grandpa, a teacher, a doctor or a police officer. A first-aid kit has bandages for little scrapes.', 'h_firstaid', week([
        [['h_who', 4], ['h_job', 3], ['h_sort', 3]],
        [['h_who', 4], ['h_job', 4], ['h_sort', 3]],
        [['h_sort', 4], ['h_job', 6]],
        [['h_who h_job', 4], ['s_body', 4], ['c_use w_riddle', 3]],
        [['h_job h_who', 4], ['h_sort', 4], ['s_sort c_sort s_use', 4]]])],
      ['Hot! Stop and ask', 'Some things get very hot: the stove, the kettle, the iron, candles and matches. They are not for touching. Stop and ask a grown-up.', 'h_kettle', week([
        [['x_hot', 5], ['x_safe', 5]],
        [['x_hot', 4], ['x_safe', 4], ['x_sort', 3]],
        [['x_sort', 4], ['x_safe', 6]],
        [['x_hot x_safe', 4], ['x_sort', 3], ['h_who h_job', 4]],
        [['x_hot x_safe', 4], ['x_sort', 4], ['h_sort s_body w_need', 4]]])],
      ['Not for touching', 'Medicine, cleaning spray and outlets are not for touching. Only a grown-up gives you medicine. Only food and drinks go in your mouth. If you are not sure, stop and ask a grown-up.', 'h_medicine', week([
        [['n_not', 3], ['n_who', 3], ['n_mouth', 4]],
        [['n_not n_who', 4], ['n_mouth', 4], ['n_sort', 3]],
        [['n_sort', 4], ['n_mouth', 6]],
        [['n_not n_who n_mouth', 4], ['x_sort', 4], ['x_hot h_who', 3]],
        [['n_not n_who', 4], ['n_sort n_mouth', 4], ['x_safe x_sort h_job', 4]]])],
      ['Crossing the street', "A traffic light is red, yellow and green. Red means stop. Green means go. Hold a grown-up's hand. Look both ways and listen for cars before you cross.", () => TL('red', 'aria-hidden="true"'), week([
        [['tl_color', 3], ['tl_which tl_do', 4], ['rd_hand', 3]],
        [['tl_color tl_which', 4], ['tl_do rd_look', 4], ['rd_hand', 3]],
        [['tl_which tl_do', 4], ['rd_look rd_hand', 4], ['tl_color', 2]],
        [['tl_which tl_do rd_look', 4], ['n_sort', 4], ['x_hot n_who', 3]],
        [['tl_color tl_do', 4], ['rd_hand rd_look tl_which', 4], ['n_mouth x_sort h_who', 4]]])],
      ['Big review', "You know so much about staying healthy and safe! Let's play a little of everything.", 'ic_safe', week([
        [['r_which', 5], ['r_pair', 5]],
        [['r_which', 4], ['r_order', 3], ['r_odd', 4]],
        [['r_odd r_order', 5], ['r_which r_pair', 5]],
        [['r_order r_pair', 4], ['t_sort d_best b_teeth', 4], ['w_need c_use s_body', 4]],
        [['r_which r_odd', 4], ['h_who x_sort n_who', 4], ['tl_which tl_do rd_hand', 4]]])],
      /* ---------- weeks 13 to 24 ---------- */
      ['My body', 'Your body is amazing! Eyes see and ears hear. Your nose smells and your mouth tastes. Hands hold and clap, and teeth chew your food.', 'd_hand', week([
        [['bd_name', 5], ['bd_do', 5]],
        [['bd_name bd_do', 4], ['bd_sort', 3], ['bd_do', 4]],
        [['bd_sort', 4], ['bd_do bd_name', 6]],
        [['bd_do bd_sort', 4], ['rd_look', 3], ['s_body w_riddle', 4]],
        [['bd_name bd_do', 4], ['bd_sort', 3], ['r_odd c_use', 4]]])],
      ['My senses keep me safe', 'Your senses help keep you safe. Eyes see the red light. Ears hear cars and alarms. Your nose smells smoke. Something hot? Pull back and tell a grown-up.', 'd_ear', week([
        [['se_safe', 5], ['se_hear', 5]],
        [['se_safe', 4], ['se_sound', 3], ['se_hear', 4]],
        [['se_sound', 4], ['se_hear se_safe', 6]],
        [['se_safe se_sound', 4], ['bd_do bd_name', 4], ['tl_which x_hot', 3]],
        [['se_hear se_safe', 4], ['se_sound', 3], ['bd_sort rd_look', 4]]])],
      ['Germs and coughs', 'Germs are too small to see, and they can make us sick. Cough or sneeze into a tissue or your elbow, then wash your hands. Use your own cup and toothbrush.', 'h_tissues', week([
        [['g_cough', 5], ['g_share', 5]],
        [['g_cough', 4], ['g_sort', 3], ['g_share', 4]],
        [['g_sort', 4], ['g_share g_cough', 6]],
        [['g_cough g_sort', 4], ['c_use w_need', 4], ['bd_do', 3]],
        [['g_share g_cough', 4], ['g_sort', 3], ['w_seq se_safe c_sort', 4]]])],
      ['A healthy plate', 'A healthy plate has many colors. Fill half with fruits and vegetables. Add bread or rice, and eggs, fish or cheese. Eat a rainbow!', 'h_broccoli', week([
        [['pl_which', 5], ['pl_color', 5]],
        [['pl_which', 4], ['pl_fv', 3], ['pl_color', 4]],
        [['pl_fv', 4], ['pl_color pl_which', 6]],
        [['pl_which pl_fv', 4], ['t_sort', 3], ['e_eat t_every', 4]],
        [['pl_color pl_which', 4], ['pl_fv', 3], ['b_teeth g_share d_best', 4]]])],
      ['Sun, rain and snow', 'Dress for the weather! Sun: a sun hat, sunglasses, sunscreen and water. Rain: a raincoat and boots. Snow: a warm coat and a scarf.', 'd_sunhat', week([
        [['wx_wear', 5], ['wx_sun', 5]],
        [['wx_wear', 4], ['wx_sort', 3], ['wx_sun', 4]],
        [['wx_sort', 4], ['wx_sun wx_wear', 6]],
        [['wx_sun wx_sort', 4], ['s_body d_best', 4], ['se_safe', 3]],
        [['wx_wear wx_sun', 4], ['wx_sort', 3], ['pl_color g_cough d_drink', 4]]])],
      ['Fire safety', 'Ovens, toasters and heaters get very hot. Matches are for grown-ups. If the smoke alarm beeps, go outside with your grown-up. Firefighters are helpers.', 'h_firefighter', week([
        [['f_hot', 5], ['f_do', 5]],
        [['f_hot', 4], ['f_sort', 3], ['f_do', 4]],
        [['f_sort', 4], ['f_do f_hot', 6]],
        [['f_do f_sort', 4], ['x_hot x_safe', 4], ['se_safe', 3]],
        [['f_hot f_do', 4], ['f_sort', 3], ['h_job wx_sun g_cough', 4]]])],
      ['Safe at home', 'Knives are sharp. Pills are medicine, not candy. Cords and plugs are for grown-ups. Ask a grown-up first, and put your toys away so no one trips.', 'w_house', week([
        [['hm_not', 5], ['hm_who', 5]],
        [['hm_not', 4], ['hm_sort', 3], ['hm_who', 4]],
        [['hm_sort', 4], ['hm_who hm_not', 6]],
        [['hm_not hm_sort', 4], ['n_sort', 3], ['n_who f_do', 4]],
        [['hm_who hm_not', 4], ['hm_sort', 3], ['f_hot n_mouth g_share', 4]]])],
      ['Grown-ups I trust', 'Your family and your teacher are grown-ups you trust. Helpers like police officers, firefighters and nurses help too. If you get lost, stay where you are and ask a helper.', 'h_police', week([
        [['sg_job', 5], ['sg_tell', 5]],
        [['sg_job', 4], ['sg_sort', 3], ['sg_tell', 4]],
        [['sg_sort', 4], ['sg_tell sg_job', 6]],
        [['sg_job sg_sort', 4], ['h_who h_job', 4], ['rd_hand', 3]],
        [['sg_tell sg_job', 4], ['sg_sort', 3], ['h_sort f_do hm_who', 4]]])],
      ['The doctor and the dentist', 'Doctors and nurses help you stay well. The dentist checks your teeth. Brush twice a day, and a grown-up helps you floss. A bandage covers a little cut.', 'h_doctor', week([
        [['dr_name', 5], ['dr_use', 5]],
        [['dr_name', 4], ['dr_sort', 3], ['dr_use', 4]],
        [['dr_sort', 4], ['dr_use dr_name', 6]],
        [['dr_use dr_sort', 4], ['b_teeth b_sugar', 4], ['sg_job', 3]],
        [['dr_name dr_use', 4], ['dr_sort', 3], ['h_job b_tools g_cough', 4]]])],
      ['Listen to your body', 'Your body tells you what it needs. Hungry? Eat a healthy snack. Thirsty? Drink water. Tired? Rest. Feeling sick? Tell a grown-up.', 'p_tired_1', week([
        [['lb_need', 5], ['lb_sick', 5]],
        [['lb_need', 4], ['lb_sort', 3], ['lb_sick', 4]],
        [['lb_sort', 4], ['lb_sick lb_need', 6]],
        [['lb_need lb_sort', 4], ['s_body', 4], ['dr_use g_cough', 3]],
        [['lb_sick lb_need', 4], ['lb_sort', 3], ['pl_which wx_sun sg_tell', 4]]])],
      ['Move and play', 'Moving every day makes your body strong. Run, jump, climb and dance! After you play, drink water and rest. At night, sleep helps you grow.', 'm_ball', week([
        [['mv_pick', 5], ['mv_body', 5]],
        [['mv_pick', 4], ['mv_sort', 3], ['mv_body', 4]],
        [['mv_sort', 4], ['mv_body mv_pick', 6]],
        [['mv_body mv_sort', 4], ['lb_need lb_sort', 4], ['bd_do', 3]],
        [['mv_pick mv_body', 4], ['mv_sort', 3], ['wx_wear s_when pl_fv', 4]]])],
      ['Safe on the go', 'Sit in your car seat and buckle up on every ride. Wear a helmet on your bike. Wear a life jacket on a boat, and swim only with a grown-up watching.', 'h_helmet', week([
        [['go_name', 5], ['go_use', 5]],
        [['go_name', 4], ['go_sort', 3], ['go_use', 4]],
        [['go_sort', 4], ['go_use go_name', 6]],
        [['go_use go_sort', 4], ['rd_hand tl_which', 4], ['wx_sort', 3]],
        [['go_name go_use', 4], ['go_sort', 3], ['mv_body sg_tell f_do', 4]]])],
    ] };
})(window.LG = window.LG || {});

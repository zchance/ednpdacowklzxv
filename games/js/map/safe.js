/* Healthy & Safe: a trail of Ollie's Adventure Map (js/trail.js). Ages 3 to 6. Twelve weeks of five days.
   Everyday foods and sometimes treats (no food is ever called bad), water, brushing teeth, washing hands, bath time and tissues, sleep,
   who can help, things that are not for touching ("stop and ask a grown-up", said calmly), and crossing the street with a traffic light
   drawn here as SVG (red on top, yellow in the middle, green at the bottom, one lamp lit, no words).
   Pictures: img/map/<id>.webp (tools/map-art/safe.json, plus single objects of the other trails). Question forms: name it, choose it,
   sort it (two answer cards under one picture), odd one out, what do you need, what comes first, which light.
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
    bed_yn: 'Is this for bedtime?',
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
    h_firstaid: 'first-aid kit', h_mom: 'mom', h_teacher: 'teacher', h_doctor: 'doctor', h_grandpa: 'grandpa', h_police: 'police officer', x_baby: 'baby', x_cat: 'name_cat|cat', x_fish: 'name_fish|fish', d_puppy: 'rw_puppy|puppy', m_duck: 'name_duck|duck',
    d_eye: 'rw_eye|eye', d_ear: 'ear', d_nose: 'rw_nose|nose', d_mouth: '+mouth',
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

  /* ---------- the groups (the facts) ---------- */
  const FOODS = ['m_apple', 'm_banana', 'm_strawberry', 'm_orange', 'm_carrot', 'h_broccoli', 'h_tomato', 'h_peas', 'h_bread', 'h_cheese', 'w_pear', 'w_egg'], EVERY = FOODS.concat(['h_milk', 'h_water']);
  const TREAT = ['h_candy', 'h_lollipop', 'h_chips', 'h_soda', 'h_donut', 'm_cookie', 'm_cupcake', 'd_icecream', 'w_cake'], SWEET = TREAT.filter(x => x !== 'h_chips');
  const TOYS = ['m_teddy', 'm_ball', 'm_block'], SAFE = TOYS.concat(['d_pillow', 'h_towel', 'h_shoes', 'm_cup', 'w_sock', 'w_spoon', 'w_hat']), NONFOOD = TOYS.concat(['d_pillow', 'h_towel', 'h_shoes', 'a_drum', 'w_sock', 'w_hat', 'w_kite']);
  const CLEAN = ['h_soap', 'h_bathtub', 'h_toothbrush', 'h_toothpaste', 'h_tissues', 'h_towel', 'd_tap'], NOTCLEAN = ['m_ball', 'm_block', 'h_shoes', 'm_teddy', 'm_cookie', 'a_drum', 'w_kite', 'a_crayons', 'w_hat'];
  const HOT = ['h_stove', 'h_kettle', 'h_iron', 'h_candle', 'h_matches'], KEEP = ['h_medicine', 'h_cleaner', 'h_socket'];
  const GROWN = ['h_mom', 'h_teacher', 'h_police', 'h_doctor', 'h_grandpa'], NOHELP = ['x_baby', 'x_cat', 'x_teddy', 'x_fish', 'd_puppy', 'm_duck'];
  const FOODK = ['m_apple', 'm_banana', 'h_bread', 'h_cheese', 'm_carrot', 'h_broccoli'], CLEANK = ['h_soap', 'h_toothbrush', 'h_toothpaste', 'h_tissues', 'h_bathtub'];
  const Y = id => L('y_' + id.slice(2));   // why a thing is not for touching
  /* pictures that a small child could fairly take for each other are never cards of the same question */
  const CLOSE = { h_candy: ['h_lollipop'], h_lollipop: ['h_candy'], d_pillow: ['w_bed'], w_bed: ['d_pillow', 'w_quilt'], m_teddy: ['x_teddy'], x_teddy: ['m_teddy'], m_apple: ['h_tomato'], h_tomato: ['m_apple'],
    m_cup: ['h_water', 'h_milk', 'h_soda'], h_water: ['m_cup', 'd_bottle', 'd_tap'], h_milk: ['m_cup'], h_soda: ['m_cup'], d_bottle: ['h_water'], d_tap: ['h_water'],
    m_cupcake: ['w_cake'], w_cake: ['m_cupcake'], m_star: ['w_sun'], w_sun: ['m_star'], w_quilt: ['w_bed'] };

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

  const DOTS = n => `<svg viewBox="0 0 100 100" ${SV}>${Array.from({ length: n }, (x, i) => `<circle cx="${50 + (i - (n - 1) / 2) * 30}" cy="50" r="12" fill="#4d96ff"/>`).join('')}</svg>`;
  const BLOB = n => `<svg class="sf-blob" data-c="${n}" viewBox="0 0 100 100" ${SV}><circle cx="50" cy="50" r="40" fill="${LAMPS.find(l => l[0] === n)[1]}" stroke="#17171c" stroke-width="3"/></svg>`;

  /* ---------- cards and the question ---------- */
  const up = s => s.charAt(0).toUpperCase() + s.slice(1), dot = s => up(s) + (/[.!?]$/.test(s) ? '' : '.');
  const pc = id => ({ id, label: word(id), cls: 'aq-card', html: A.img(id, word(id)), says: name(id) });
  const wc = (id, word, html, says) => ({ id, label: word, cls: 'aq-card', html: html + `<span class="aq-word">${word}</span>`, says, hear: [says] });
  const lamp = n => ({ id: n, label: n + ' light', cls: 'aq-card', html: TL(n), says: R('new_spy_' + n, n) });
  const YN = () => [wc('yes', 'yes', CHECK, R('sw_w_yes', 'yes')), wc('no', 'no', CROSS, R('sw_w_no', 'no'))];
  const EVSOME = () => [wc('every', 'every day', SUN, L('w_every')), wc('some', 'sometimes', PARTY, L('w_some'))];
  const SAFEASK = () => [wc('safe', 'safe', CHECK, L('w_safe')), wc('ask', 'stop and ask', A.img('d_hand', 'stop'), L('ask'))];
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
    if (q.make) return item(c, Object.assign({ key }, q.make(c)));
    const r = c.pick(q.right), n = Math.min(4, q.wrong.length + 1);   // four cards, three in the easy form; a question that has only three keeps them all
    return item(c, { key, ask: q.ask, ok: pc(r), bad: bad(c, r, q.wrong, (c.easy && n > 3 ? n - 1 : n) - 1), why: fn(q.why, r), clue: q.clue, no: q.no }); };
  /* choose it: one question for each picture of `right`, among pictures of o.wrong */
  const each = (right, o, pre) => right.map(r => Object.assign({}, o, { id: (pre || '') + r, ask: [o.ask], right: [r] }));
  const pickS = (sk, o) => askS(sk, each(o.right, o));
  /* the other side: one picture of `list` among pictures of `three`, which are all of one kind */
  const odds = (pre, list, three, o) => list.map(x => ({ id: pre + x, make: c => Object.assign({ ok: pc(x), bad: bad(c, x, three, c.easy ? 2 : 3) }, o) }));
  /* sort it: one big picture, two answer cards that always sit in the same order. o.a / o.b: the pictures of the first / second card */
  const sortS = (sk, o) => c => { const pic = A.fresh(c, o.a.concat(o.b), sk + ':'), cs = o.cards(), i = o.a.includes(pic) ? 0 : 1;
    return item(c, { key: sk + ':' + pic, ask: [o.ask], ok: cs[i], bad: [cs[1 - i]], keep: cs.map(x => x.id), stage: A.img(pic, word(pic)), why: o.why ? o.why(pic, i) : i ? false : name(pic) || false, clue: o.clue, no: () => null }); };
  /* odd one out: rows = [{ three, odd, why, clue }]; three pictures of one kind and one that is not */
  const oddS = (sk, ask, rows) => c => { const odd = A.fresh(c, Array.from(new Set(rows.flatMap(r => r.odd))), sk + ':'), row = c.pick(rows.filter(r => r.odd.includes(odd)));
    return item(c, { key: sk + ':' + odd, ask: [ask], ok: pc(odd), bad: bad(c, odd, row.three, c.easy ? 2 : 3), why: row.why, clue: row.clue }); };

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

  /* kind: n name it, c choose it, s sort it, d what to do */
  const SK = [
    /* 1 everyday foods */
    { id: 'e_name', kind: 'n', label: 'Naming everyday foods', make: nameS('e_name', EVERY) },
    { id: 'e_eat', kind: 'c', label: 'Finding the food', make: pickS('e_eat', { right: FOODS, wrong: NONFOOD, ask: L('eat_q') }) },
    { id: 'e_yn', kind: 's', label: 'Food or not food', make: sortS('e_yn', { a: FOODS, b: NONFOOD, cards: YN, ask: L('eat_yn') }) },
    { id: 'e_odd', kind: 's', label: 'Which one is not food', make: oddS('e_odd', L('notfood_q'), [{ three: FOODS, odd: NONFOOD }]) },
    /* 2 sometimes treats */
    { id: 't_name', kind: 'n', label: 'Naming sometimes treats', make: nameS('t_name', TREAT.filter(x => x !== 'h_lollipop'), ['h_lollipop']) },
    { id: 't_treat', kind: 'c', label: 'Finding the sometimes treat', make: pickS('t_treat', { right: TREAT, wrong: EVERY, ask: L('treat_q'), why: L('w_some') }) },
    { id: 't_every', kind: 'c', label: 'Finding the everyday food', make: pickS('t_every', { right: EVERY, wrong: TREAT, ask: L('every_q'), why: L('w_every') }) },
    { id: 't_sort', kind: 's', label: 'Every day or sometimes', make: sortS('t_sort', { a: EVERY, b: TREAT, cards: EVSOME, ask: L('sort_q'), why: (p, i) => L(i ? 'w_some' : 'w_every') }) },
    /* 3 water is the best drink */
    { id: 'd_name', kind: 'n', label: 'Naming drinks, the cup, the bottle and the faucet', make: nameS('d_name', DRINKS.concat(['m_cup', 'd_bottle', 'd_tap']), ['h_bread', 'm_banana', 'h_cheese']) },
    { id: 'd_drink', kind: 'c', label: 'Finding the drink', make: askS('d_drink', each(DRINKS, { ask: L('drink_q'), wrong: ['h_bread', 'h_cheese', 'm_apple', 'm_banana', 'm_carrot', 'h_broccoli', 'm_ball', 'm_block', 'h_shoes'] })
      .concat(odds('not:', ['h_bread', 'm_apple', 'h_cheese', 'm_ball', 'h_shoes'], DRINKS, { ask: [L('notdrink_q')] }))) },
    { id: 'd_best', kind: 'd', label: 'Water is the best drink', make: askS('d_best', [['thirsty', L('thirsty')], ['hot_play', L('hot_play')], ['walk', L('walk')], ['sunny', W.sunny]].map(([id, s]) => ({ id, ask: [s, L('best_q')], right: ['h_water'], wrong: ['h_soda', 'm_cookie', 'h_chips', 'h_bread'], why: L('best_why') }))
      .concat([{ id: 'treat', ask: [L('treat_q')], right: ['h_soda'], wrong: ['h_water', 'h_milk'], why: L('w_some') }], each(['h_water', 'h_milk'], { ask: L('every_q'), wrong: ['h_soda', 'm_cookie', 'h_chips'], why: L('w_every') }, 'every:'))) },
    { id: 'd_yn', kind: 's', label: 'A drink or not a drink', make: sortS('d_yn', { a: DRINKS, b: ['h_bread', 'h_cheese', 'm_apple', 'm_banana', 'm_carrot', 'm_cookie', 'm_ball', 'm_block'], cards: YN, ask: L('drink_yn') }) },
    /* 4 brushing teeth */
    { id: 'b_name', kind: 'n', label: 'Naming the toothbrush, the toothpaste and what goes with them', make: nameS('b_name', ['h_toothbrush', 'h_toothpaste', 'd_mouth', 'm_cup', 'h_water', 'd_tap'], ['h_soap', 'h_towel']) },
    { id: 'b_tools', kind: 'd', label: 'What you need to brush your teeth', make: askS('b_tools', cross(['morning', 'bedtime', 'after_treat'], ['h_toothbrush', 'h_toothpaste'], (o, a) => ({ id: o + ':' + a, ask: [L(o), L('need_q')], right: [a], wrong: BRUSHX }))
      .concat([{ id: 'squeeze', ask: [L('squeeze_q')], right: ['h_toothpaste'], wrong: ['h_cheese', 'm_ball', 'h_shoes', 'd_pillow', 'm_block'] },
        { id: 'where', ask: [L('teeth_where')], right: ['d_mouth'], wrong: PARTS }])) },
    { id: 'b_teeth', kind: 'c', label: 'Kinder to your teeth', make: pickS('b_teeth', { right: ['h_water', 'h_milk', 'h_cheese', 'm_carrot', 'h_broccoli', 'h_peas', 'h_tomato'], wrong: SWEET, ask: L('teeth_q'), clue: L('sugar_why'), no: () => L('sugar_why') }) },
    { id: 'b_sugar', kind: 'c', label: 'Sugary treats', make: pickS('b_sugar', { right: SWEET, wrong: ['h_water', 'h_cheese', 'm_carrot', 'h_broccoli', 'h_peas', 'h_tomato'], ask: L('sugar_q'), why: L('sugar_why') }) },
    /* 5 washing hands */
    { id: 'w_need', kind: 'd', label: 'When and with what we wash our hands', make: askS('w_need', cross(['occ_eat', 'occ_potty', 'occ_play', 'occ_sneeze'], ['h_soap', 'd_tap'], (o, a) => ({ id: o + ':' + a, ask: [L(o), L('need_q')], right: [a], wrong: WASHX, why: L('wash_why') }))) },
    { id: 'w_seq', kind: 'd', label: 'Water, soap, towel: the order', make: askS('w_seq', [
      { id: 'first', ask: [L('seq_wash'), L('seq_first')], right: ['d_tap'], wrong: ['h_soap', 'h_towel'], why: L('seq_why') },
      { id: 'next', ask: [L('seq_next')], right: ['h_soap'], wrong: ['d_tap', 'h_towel'], why: L('seq_why') },
      { id: 'last', ask: [L('seq_wash'), L('seq_last')], right: ['h_towel'], wrong: ['d_tap', 'h_soap'], why: L('seq_why') }]
      .concat(['d_tap', 'h_soap', 'h_towel'].map((p, i) => ({ id: 'when:' + p, make: () => { const cs = ORDER();   // one of the three things, big: is it used first, second or last?
        return { ask: [L('seq_when')], ok: cs[i], bad: cs.filter((x, j) => j !== i), keep: cs.map(x => x.id), stage: A.img(p, word(p)), why: L('seq_why'), no: () => null }; } })))) },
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
    { id: 'c_sort', kind: 's', label: 'For keeping clean or not', make: sortS('c_sort', { a: CLEAN, b: NOTCLEAN, cards: YN, ask: L('clean_yn') }) },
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
    { id: 's_sort', kind: 's', label: 'For bedtime or not', make: sortS('s_sort', { a: ['w_bed', 'd_pillow', 'm_teddy', 'w_quilt'], b: ['a_drum', 'm_ball', 'h_shoes', 'a_trumpet', 'w_kite', 'd_sunglasses'], cards: YN, ask: L('bed_yn') }) },
    { id: 's_body', kind: 'd', label: 'What you need when you are tired, thirsty, hungry', make: askS('s_body', Object.keys(NEEDS).map(k => ({ id: k, ask: [L(k), L('need_q')], right: NEEDS[k][0], wrong: NEEDS[k][1] }))) },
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
    { id: 'h_sort', kind: 's', label: 'Can they help or not', make: sortS('h_sort', { a: GROWN, b: NOHELP, cards: YN, ask: L('help_yn'), clue: F.clue, why: (p, i) => (i ? F.no : F.why) }) },
    /* 9 hot things */
    { id: 'x_hot', kind: 'c', label: 'Hot things are not for touching', make: askS('x_hot', each(HOT, { ask: L('not_q'), wrong: SAFE, clue: L('ask'), why: Y })
      .concat(each(['h_stove', 'h_kettle', 'h_iron', 'h_candle'], { ask: L('hot_q'), wrong: SAFE, why: Y }, 'hot:'))) },
    { id: 'x_safe', kind: 'c', label: 'Finding what is safe to touch', make: pickS('x_safe', { right: SAFE, wrong: HOT, ask: L('safe_q'), why: L('w_safe'), no: x => Y(x.id) }) },
    { id: 'x_sort', kind: 's', label: 'Safe to touch, or stop and ask (hot things)', make: sortS('x_sort', { a: SAFE, b: HOT, cards: SAFEASK, ask: L('safe_sort'), why: (p, i) => (i ? Y(p) : L('w_safe')) }) },
    /* 10 not for touching */
    { id: 'n_not', kind: 'c', label: 'Medicine, cleaner and outlets are not for touching', make: askS('n_not', each(KEEP, { ask: L('not_q'), wrong: SAFE, clue: L('ask'), why: Y })
      .concat(each(['m_teddy', 'm_ball', 'd_pillow', 'm_cup', 'w_sock'], { ask: L('safe_q'), wrong: KEEP, why: L('w_safe'), no: x => Y(x.id) }, 'safe:'))) },
    { id: 'n_sort', kind: 's', label: 'Safe to touch, or stop and ask (medicine, cleaner, outlet)', make: sortS('n_sort', { a: SAFE, b: KEEP, cards: SAFEASK, ask: L('safe_sort'), why: (p, i) => (i ? Y(p) : L('w_safe')) }) },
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
      { id: 'honk', ask: [L('honk_q')], right: ['d_ear'], wrong: PARTS, why: W.hear_why }, { id: 'hold', ask: [L('hold_q')], right: ['d_hand'], wrong: PARTS }]) },
    /* 12 the big review */
    { id: 'r_which', kind: 'c', label: 'Food, toy, for keeping clean, or not for touching', make: c => { const all = Object.values(WHICH).flatMap(x => x[0]), r = A.fresh(c, all, 'r_which:'), g = Object.keys(WHICH).find(k => WHICH[k][0].includes(r));
      const others = c.shuffle(Object.keys(WHICH).filter(k => k !== g)).slice(0, c.easy ? 2 : 3).map(k => pc(c.pick(WHICH[k][0])));
      return item(c, { key: 'r_which:' + r, ask: [L(WHICH[g][1])], ok: pc(r), bad: others, why: g === 'hot' ? Y(r) : null, no: x => (HOT.includes(x.id) ? Y(x.id) : x.says) }); } },
    { id: 'r_odd', kind: 's', label: 'Which one does not belong', make: oddS('r_odd', L('odd_q'), [
      { three: FOODK, odd: CLEANK.concat(TOYS, HOT), why: L('g_food'), clue: L('g_food') }, { three: CLEANK, odd: FOODK.concat(TOYS, HOT), why: L('g_clean'), clue: L('g_clean') },
      { three: TOYS, odd: FOODK.concat(CLEANK, HOT), why: L('g_toy'), clue: L('g_toy') }, { three: HOT, odd: FOODK.concat(CLEANK, TOYS), why: L('g_hot'), clue: L('g_hot') }]) },
    { id: 'r_pair', kind: 'd', label: 'What goes together', make: c => { const a = A.fresh(c, PAIRS.map(p => p[0]), 'r_pair:'), b = PAIRS.find(p => p[0] === a)[1];
      return item(c, { key: 'r_pair:' + a, ask: [L('pair_q')], ok: pc(b), bad: bad(c, b, PAIRX, fewer(c, 4)), stage: A.img(a, word(a)) }); } },
  ];
  A.game({ id: 'amh', how: F.how, level: 'K', skills: SK, newLines: NEW });

  /* a week: [title, what Ollie says, lesson picture, five days]; a day: 2 or 3 stops; a stop: [game, level, skills (asked in turn), questions, kind].
     Days 1 to 3 are the week's own skills (name it, then choose, then a new way); days 4 and 5 mix in earlier weeks. */
  const KIND = Object.fromEntries(SK.map(s => [s.id, s.kind]));
  const st = (skills, n) => ['amh', 'K', skills.split(' '), n, KIND[skills.split(' ')[0]]];
  const week = days => days.map(d => d.map(s => st(s[0], s[1])));
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.safe = { id: 'safe', name: 'Healthy & Safe', sub: 'Ages 3 to 6', icon: 'ic_safe', col: '#2ec4b6', per: 4,
    lands: [['Yummy Garden', '#3fc46a'], ['Cozy Cottage', '#4d96ff'], ['Safety Street', '#ff9f43']],
    kinds: { n: ['Name it', '#2ec4b6', 'm_apple'], c: ['Choose it', '#4d96ff', 'h_soap'], s: ['Sort it', '#ff9f43', 'm_teddy'], d: ['What to do', '#3fc46a', 'd_hand'] },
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
        [['t_every', 4], ['t_sort', 6]],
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
        [['c_use', 4], ['c_sort', 6]],
        [['c_sort', 5], ['c_odd', 5]],
        [['c_use c_odd', 4], ['w_need w_seq', 4], ['b_tools', 3]],
        [['c_use', 4], ['c_sort c_odd', 4], ['w_riddle b_teeth t_sort', 4]]])],
      ['Time to sleep', 'At night, our bodies need sleep. Sleep helps you grow and feel good. A cozy bed, a soft pillow and a teddy bear help. When you yawn, your body is saying it is time to rest.', 'w_bed', week([
        [['s_name', 4], ['s_when s_use', 4], ['s_use', 3]],
        [['s_use', 4], ['s_when s_name', 4], ['s_sort', 3]],
        [['s_sort', 5], ['s_body', 5]],
        [['s_body s_use', 4], ['c_sort', 4], ['w_need c_use', 3]],
        [['s_name s_when', 4], ['s_body s_sort', 4], ['c_odd w_seq b_tools', 4]]])],
      ['Who can help?', 'If you are hurt or feel sick, tell a grown-up, like a mom, a grandpa, a teacher, a doctor or a police officer. A first-aid kit has bandages for little scrapes.', 'h_firstaid', week([
        [['h_who', 4], ['h_job', 3], ['h_sort', 3]],
        [['h_who', 4], ['h_job', 4], ['h_sort', 3]],
        [['h_sort', 6], ['h_job', 4]],
        [['h_who h_job', 4], ['s_body', 4], ['c_use w_riddle', 3]],
        [['h_job h_who', 4], ['h_sort', 4], ['s_sort c_sort s_use', 4]]])],
      ['Hot! Stop and ask', 'Some things get very hot: the stove, the kettle, the iron, candles and matches. They are not for touching. Stop and ask a grown-up.', 'h_kettle', week([
        [['x_hot', 5], ['x_safe', 5]],
        [['x_hot', 4], ['x_safe', 4], ['x_sort', 3]],
        [['x_sort', 6], ['x_safe', 4]],
        [['x_hot x_safe', 4], ['x_sort', 3], ['h_who h_job', 4]],
        [['x_hot x_safe', 4], ['x_sort', 4], ['h_sort s_body w_need', 4]]])],
      ['Not for touching', 'Medicine, cleaning spray and outlets are not for touching. Only a grown-up gives you medicine. Only food and drinks go in your mouth. If you are not sure, stop and ask a grown-up.', 'h_medicine', week([
        [['n_not', 3], ['n_who', 3], ['n_mouth', 4]],
        [['n_not n_who', 4], ['n_mouth', 4], ['n_sort', 3]],
        [['n_sort', 6], ['n_mouth', 4]],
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
        [['r_which', 4], ['r_pair', 3], ['r_odd', 4]],
        [['r_odd', 5], ['r_which r_pair', 5]],
        [['r_odd r_pair', 4], ['t_sort d_best b_teeth', 4], ['w_need c_use s_body', 4]],
        [['r_which r_odd', 4], ['h_who x_sort n_who', 4], ['tl_which tl_do rd_hand', 4]]])],
    ] };
})(window.LG = window.LG || {});

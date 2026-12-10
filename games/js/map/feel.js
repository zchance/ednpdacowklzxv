/* Feelings & Friends: a trail of Ollie's Adventure Map (js/map.js). Ages 3 to 6.
   Naming feelings from faces, then from what happened, then what helps (calming down, comforting, asking for help),
   then being a friend (sharing, kind or unkind, saying sorry); weeks 13 to 24: what my body needs, listening, please and thank you,
   telling the truth, waiting, trying again, pets, tidying up, little jobs, including others and working it out.
   Pictures: img/map/<id>.webp, made with tools/map-art/feel.json (the new weeks lean on objects, animals and the pictures of people already painted).
   Every step is a WEEK of five days (learn it, practice, a new way, mix it up, show what you know); every week has at least
   three ways of asking of its own, and days 4 and 5 bring back earlier weeks. Hands-on questions (sort, order: js/aq.js) come in on days 2 to 5
   of the first twelve weeks and in every new week. Checked by tools/t-map-feel.js. */
(function (LG) {
  const A = LG.aq, NEW = {
    how: 'Listen to Ollie, then tap the picture.',
    who_happy: 'Who looks happy?', who_sad: 'Who looks sad?', who_angry: 'Who looks angry?', who_scared: 'Who looks scared?', who_surprised: 'Who looks surprised?', who_tired: 'Who looks tired?',
    w_happy: 'Happy.', w_sad: 'Sad.', w_angry: 'Angry.', w_scared: 'Scared.', w_surprised: 'Surprised.', w_tired: 'Tired.',
    why_happy: 'A big smile shows happy.', why_sad: 'Tears and a turned-down mouth show sad.', why_angry: 'Eyebrows pulled down and a red face show angry.',
    why_scared: 'Big wide eyes and a wobbly mouth show scared.', why_surprised: 'Eyebrows up and a round mouth show surprised.', why_tired: 'A big yawn and sleepy eyes show tired.',
    face_clue: 'Look at the eyes and the mouth.',
    how_feel: 'How does this child feel?', story_clue: 'What happened? How would you feel?',
    s_cake: 'It is her birthday! She feels happy.', s_icecream: 'He has a big ice cream. He feels happy.', s_tower: 'Her tower fell down. She feels sad.', s_balloon: 'His balloon flew away. He feels sad.',
    s_mud: 'Mud splashed on her new dress. She feels angry.', s_broken: 'His picture got ripped. He feels angry.', s_storm: 'There is a loud storm. He feels scared.', s_dog: 'A big dog is barking. She feels scared.',
    s_present: 'A puppy popped out of the box! He feels surprised.', s_butterfly: 'A butterfly landed on her nose! She feels surprised.', s_bed: 'It is late and time for bed. He feels tired.', s_bench: 'She played all day. She feels tired.',
    b_tears: 'Tears are running down your face. How do you feel?', b_fists: 'Your fists are tight and your face is hot. How do you feel?', b_shake: 'Your heart is beating fast and your legs are shaking. How do you feel?',
    b_yawn: 'You keep yawning and your eyes want to close. How do you feel?', b_smile: 'You cannot stop smiling and you want to jump up and down. How do you feel?', b_jump: 'Your mouth pops open and your eyebrows go up! How do you feel?',
    calm_q: 'You feel angry. What can you do to calm down?', calm_clue: 'Calm things are slow and quiet.', calm_why: 'Slow and quiet things help you calm down.',
    calm_no: 'That will not help you calm down.',
    comfort_q: 'Your friend is sad. What is a kind thing to do?', comfort_clue: 'What would help you feel better?', comfort_why: 'Being gentle helps a sad friend feel better.',
    unkind_no: 'That is not kind.',
    help_q: 'You are lost or hurt. Who can help you?', help_clue: 'Look for a grown-up.', help_why: 'A grown-up you trust can help you.', help_no: 'They cannot help you.',
    share_q: 'Who is sharing or taking turns?', share_clue: 'Look for friends who are playing nicely together.', share_why: 'Sharing and taking turns is kind.',
    kind_q: 'Is this kind or unkind?', kind_clue: 'Would this make a friend feel good?', w_kind: 'Kind.', w_unkind: 'Unkind.', is_kind: 'That is kind!', is_unkind: 'That is unkind.',
    sorry_q: 'What is a good thing to say?', sorry_clue: 'What would you like to hear?', sorry_why: 'Saying sorry helps make it better.',
    o_bump: 'He bumped into her by accident.', u_knock: 'He knocked down her tower.', u_grab: 'He grabbed her toy.',
    p_sorry: "I'm sorry! Are you okay?", p_haha: 'Ha ha!', p_away: 'Go away!', p_notme: 'It was not me!',
    /* the lines added for the five-day weeks (every line above is recorded and must not change) */
    same_q: 'Do they feel the same?', same_yes: 'They feel the same.', same_no: 'They feel different.', odd_q: 'Who feels different?', match_q: 'Who feels the same as this child?',
    b_laugh: 'You are laughing and you feel warm inside. How do you feel?', b_wet: 'Your eyes are wet and your mouth turns down. How do you feel?', b_stomp: 'Your eyebrows pull down and you want to stomp your feet. How do you feel?',
    b_hide: 'You want to hide and hold on tight to a grown-up. How do you feel?', b_heavy: 'Your body feels heavy and you want to lie down. How do you feel?', b_gasp: 'You gasp and your eyes pop open wide! How do you feel?',
    calmno_q: 'Which one will not help you calm down?', calmyn_q: 'Will this help you calm down?', notkind_q: 'Which one is not kind?',
    helpno_q: 'Who cannot help you?', helpyn_q: 'You are lost. Can this one help you?', shareno_q: 'Who is not sharing?', shareyn_q: 'Are they sharing or taking turns?',
    kindfind_q: 'Which one is kind?', kindfeel_q: 'How does this make a friend feel?', u_push: 'He pushed her down.', then_said: 'Then he said:', fix_q: 'You made a friend sad. What makes it better?',
    /* hands-on questions in weeks 1 to 12 */
    sortface_q: 'Put each face with its feeling.', sortstory_q: 'Put each story with its feeling.', sort_done: 'All sorted!',
    sortcalm_q: 'Sort them: helps you calm down, or not?', bin_helps: 'This helps.', bin_nothelp: 'This does not help.',
    sorthelp_q: 'Sort them: who can help you?', bin_canhelp: 'Can help.', bin_cannothelp: 'Cannot help.',
    sortshare_q: 'Sort them: sharing or not sharing?', bin_sharing: 'Sharing.', bin_notsharing: 'Not sharing.',
    sortkind_q: 'Sort them: kind or unkind?',
    ord_q: 'What happened first, next and last?', ord_clue: 'Listen to the story again.',
    st_sorry: 'He said sorry.', st_rebuild: 'They built it again together.', st_turns: 'Now they take turns.', st_play: 'Then they played together.', st_hug: 'A friend gave her a hug.',
    /* week 13: what my body needs */
    nb_hungry: 'Your tummy is rumbling.', nb_thirsty: 'Your mouth feels dry.', nb_sleepy: 'You are yawning and your eyes are heavy.', nb_cold: 'You are shivering in the cold.',
    nb_hot: 'It is hot and sunny outside.', nb_dirty: 'Your hands are covered in mud.', nb_hurt: 'You fell and scraped your knee.',
    need_q: 'What does your body need?', needyn_q: 'Will this help?', need_no: 'That will not help this time.',
    nw_food: 'Food helps when you are hungry.', nw_drink: 'A drink helps when you are thirsty.', nw_sleep: 'Rest helps when you are sleepy.', nw_warm: 'Warm things help when you are cold.',
    nw_cool: 'These help you stay cool.', nw_wash: 'Soap and water wash the mud away.', nw_hurt: 'A grown-up can help with a first-aid kit.',
    sorthot_q: 'Sort them: for a hot day or a cold day?', w_hotday: 'Hot day.', w_coldday: 'Cold day.', is_hot: 'That is for a hot day.', is_cold: 'That is for a cold day.',
    /* week 14: being a good listener */
    lp_ear: 'What do you listen with?', lp_eye: 'What looks at the one who is talking?', lp_hand: 'What do you keep still while you listen?',
    lt_ear: 'Good listeners listen with their ears.', lt_eye: 'Good listeners look at the one who is talking.', lt_hand: 'Good listeners keep their hands still.',
    listen_q: 'Listen and tap the one I say.', lo_q: 'Listen, then put them in order.', good_listen: 'Good listening!',
    /* week 15: please and thank you */
    pa_cookie: 'You would like a cookie.', pa_ball: 'You want a turn with the ball.', pa_water: 'You would like some water.', pa_crayons: 'You want to use the crayons.', pa_kite: 'You want to fly the kite.',
    pt_flower: 'A friend gives you a flower.', pt_cake: 'Grandma made you a cake.', pt_icecream: 'Dad buys you an ice cream.', pt_crayons: 'A friend shares crayons with you.', pt_teddy: 'A friend lends you a teddy.',
    say_q: 'What do you say?', p_thanks: 'Thank you!', p_give: 'Give it to me!', p_mine: 'Mine!', you_say: 'You say:', polite_q: 'Is that polite?',
    pt_why: 'We say please when we ask, and thank you when we get.', pt_no: 'That does not fit here.',
    ptsort_q: 'Thank you or sorry? Sort them.', say_thanks: 'Someone was kind. Say thank you.', say_sorry: 'Oops! Say sorry.',
    /* week 16: telling the truth */
    ac_spill: 'You spilled the milk.', ac_cup: 'You broke the cup.', ac_book: 'You ripped a page of the book.', ac_bump: 'You bumped into a friend.',
    truth_q: 'What is the true thing to say?', p_ididit: "I did it. I'm sorry.", p_cat: 'The cat did it!', truthyn_q: 'Is that the truth?', truth_why: 'Telling the truth is brave.', not_true: 'That is not true.',
    tr_spill: 'Oops! The milk spilled.', tr_mom: 'Tell Mom what happened.', tr_wipe: 'Help wipe it up.', tr_book: 'Oops! The page ripped.', tr_grandpa: 'Tell Grandpa what happened.', tr_read: 'Grandpa fixed it. Now she can read it again.',
    /* week 17: waiting for a turn */
    wait_q: 'While you wait for your turn, what can you do?', wait_why: 'Calm things help the time go by.', wait_no: 'That is not a good way to wait.',
    turn_q: 'Who has the next turn?', turn_clue: 'The ones with a tick have had a turn.', turn_why: 'Wait in line, and then it is your turn!',
    grow_q: 'Growing takes time. What comes first, next and last?', wait_good: 'Good things are worth the wait.',
    gr_egg: 'First there is an egg.', gr_chick: 'A little chick hatches out.', gr_hen: 'The chick grows into a hen.',
    gr_cater: 'A caterpillar eats and eats.', gr_cocoon: 'It rests in a cocoon.', gr_fly: 'Out comes a butterfly!',
    /* week 18: trying again */
    try_q: 'It is hard and it does not work. What can you do?', try_no: 'That will not help you do it.',
    ty_breathe: 'Take a slow breath.', ty_again: 'Try again.', ty_help: 'Ask for help.',
    trysay_q: 'What can you say when something is hard?', p_tryagain: 'I will try again.', p_practice: 'I can practice.', p_helpme: 'Can you help me, please?', p_breath: 'I will take a breath and try.',
    p_giveup: 'I give up!', p_cant: "I can't do it!", p_never: 'I will never do it!', try_why: 'Kind words to yourself help you keep trying.',
    ty_breathed: 'She took a slow, deep breath.', ty_tried: 'She tried again with a friend.', ty_d1: 'Your first try was a scribble.', ty_d2: 'You kept practicing.', ty_d3: 'Now you can draw a sun!',
    try_good: 'Practice helps us get better.',
    /* week 19: caring for pets */
    pet_hungry: 'Your pet is hungry.', pet_thirsty: 'Your pet is thirsty.', pet_sleepy: 'Your pet is sleepy.', pet_walk: 'Your puppy wants a walk.', petneed_q: 'What does it need?',
    pw_food: 'Food in the bowl for a hungry pet.', pw_water: 'Fresh water for a thirsty pet.', pw_bed: 'A cozy bed for a sleepy pet.', pw_leash: 'A leash for a walk.',
    petyn_q: 'Is this good for your pet?', pet_ok: 'That is good for a pet.', pet_no: 'That is not good for a pet.', petsort_q: 'Sort them: good for a pet, or not?',
    /* week 20: tidy up time */
    where_q: 'Where does it go?', in_toybox: 'Toys go in the toy box.', in_basket: 'Clothes go in the basket.', in_sink: 'Dishes go in the sink.',
    tidysort_q: 'Tidy up! Put each one where it goes.', w_toybox: 'Toy box.', w_basket: 'Basket.',
    /* week 21: little jobs at home */
    jb_plant: "Let's water the plant.", jb_teeth: 'Time to brush your teeth.', jb_hands: 'Time to wash your hands.', jb_floor: "Let's clean the floor.", jb_trash: "Let's throw the trash away.",
    jb_dishes: "Let's dry the dishes.", jb_table: "Let's set the table.", job_q: 'What do you need?', jobyn_q: 'Is this the right thing for the job?', job_why: 'You are a big helper!', job_no: 'That is for another job.',
    jo_tap: 'Wet your hands with water.', jo_soap: 'Rub them with soap.', jo_towel: 'Dry them with a towel.', jo_sprout: 'Plant a tiny sprout.', jo_water: 'Water it every day.', jo_grown: 'Look, it grew big!',
    jo_paste: 'Put toothpaste on the brush.', jo_brush: 'Brush all your teeth.', jo_rinse: 'Rinse with water.', job_q2: 'What do you do first, next and last?',
    /* week 22: everyone can play */
    incl_q: 'She is all alone. What can they do?', incl_why: 'Ask her to play. Everyone can join in.', inclno_q: 'Who is leaving someone out?', left_no: 'That leaves someone out.',
    inclsort_q: 'Sort them: playing together, or leaving out?', bin_together: 'Playing together.', bin_leftout: 'Leaving someone out.',
    /* week 23: working it out */
    pr_ball: 'You and a friend both want the ball.', pr_crayons: 'You and a friend both want the crayons.', pr_blocks: 'You and a friend both want the blocks.', pr_kite: 'You and a friend both want the kite.', pr_drum: 'You and a friend both want the drum.',
    p_turns: "Let's take turns!", p_share: 'We can share.', p_together: "Let's play together!", solve_why: 'Friends can work it out.',
    fair_q: 'Is this a fair way to fix it?', fair_why: 'That is a fair way.', fair_no: 'That is not a fair way.', fairsort_q: 'Sort them: fair, or not fair?', bin_fair: 'Fair.', bin_notfair: 'Not fair.',
    /* week 24: the second big review */
    w_hungry: 'Hungry.', w_thirsty: 'Thirsty.', w_sleepy: 'Sleepy.', needsort_q: 'Sort them: hungry, thirsty or sleepy?', saymix_q: 'What is the best thing to say?',
  };
  const L = k => ({ k: 'new_am_feel_' + k, t: NEW[k] });
  const YES = { k: 'fb_yes', t: 'Yes!' }, GREAT = { k: 'cel_great', t: 'Great job!' }, TRY = { k: 'fb_try', t: "Let's try another one." };   // "Yes!" after tapping the No card would muddle: those get "Great job!"
  const FEELS = ['happy', 'sad', 'angry', 'scared', 'surprised', 'tired'], F2 = ['happy', 'sad'], F4 = ['happy', 'sad', 'angry', 'scared'];
  /* feelings that are fair answers to the same face or story are never offered together as right and wrong */
  const CLOSE = { happy: ['surprised'], sad: ['angry', 'tired', 'scared'], angry: ['sad'], scared: ['surprised', 'sad'], surprised: ['happy', 'scared'], tired: ['sad'] };
  const faces = f => [1, 2, 3, 4].map(i => `p_${f}_${i}`);
  const feelGroups = list => Object.fromEntries(list.map(f => [f, { pics: faces(f), word: f, says: L('w_' + f) }]));
  const SCENES = { s_cake: 'happy', s_icecream: 'happy', s_tower: 'sad', s_balloon: 'sad', s_mud: 'angry', s_broken: 'angry', s_storm: 'scared', s_dog: 'scared', s_present: 'surprised', s_butterfly: 'surprised', s_bed: 'tired', s_bench: 'tired' };
  const BODY = { b_tears: 'sad', b_fists: 'angry', b_shake: 'scared', b_yawn: 'tired', b_smile: 'happy', b_jump: 'surprised' };
  const BODY2 = Object.assign({ b_laugh: 'happy', b_wet: 'sad', b_stomp: 'angry', b_hide: 'scared', b_heavy: 'tired', b_gasp: 'surprised' }, BODY);
  const KIND = ['k_hugfriend', 'k_ask', 'k_give', 'k_tissue', 'k_turns', 'k_crayons', 'k_flower', 'o_sorry', 'o_fixtower'];
  const UNKIND = ['u_laugh', 'u_walkaway', 'u_whisper', 'u_grab', 'u_push', 'u_knock', 'u_leftout'];
  const CALM = ['c_breathe', 'c_teddy', 'c_book', 'c_draw', 'c_hug'], NOTCALM = ['n_throw', 'n_shout', 'n_stomp', 'n_kick'];
  const HELPER = ['h_mom', 'h_teacher', 'h_police', 'h_doctor', 'h_grandpa'], NOHELP = ['x_baby', 'x_cat', 'x_teddy', 'x_fish'];
  const GENTLE = ['k_hugfriend', 'k_ask', 'k_give', 'k_tissue'], HURT = ['u_laugh', 'u_walkaway', 'u_whisper'];   // what helps a sad friend, and what does not
  const SHARE = ['k_turns', 'k_crayons', 'k_give', 'o_fixtower'], NOSHARE = ['u_grab', 'u_push', 'u_knock'];
  const GLAD = ['k_turns', 'k_crayons', 'k_flower', 'o_fixtower'];   // kind pictures where every child is smiling (the others show a friend who is still crying)
  const OOPS = ['o_bump', 'u_knock', 'u_grab', 'u_push'];   // what happened before "sorry"
  /* ---- weeks 13 to 24: mostly painted objects and animals, and the pictures of people above ---- */
  const R = (k, t) => ({ k, t });   // a line recorded for another game, with the same words
  /* what the body needs (week 13). Needs in NEAR are never right and wrong together (milk fills a tummy, water cools you down, a quilt helps you sleep, soap cleans a knee) */
  const NEED = { food: ['m_apple', 'm_banana', 'h_bread', 'h_cheese'], drink: ['h_water', 'h_milk'], sleep: ['w_bed', 'd_pillow'], warm: ['w_coat', 'd_scarf', 'w_vest', 'w_quilt'],
    cool: ['d_sunhat', 'd_sunglasses', 'w_fan'], wash: ['h_soap', 'h_bathtub'], hurt: ['h_firstaid'] };
  const NEEDCLUE = { food: 'nb_hungry', drink: 'nb_thirsty', sleep: 'nb_sleepy', warm: 'nb_cold', cool: 'nb_hot', wash: 'nb_dirty', hurt: 'nb_hurt' };
  const NEAR = { food: ['drink'], drink: ['food', 'cool'], sleep: ['warm'], warm: ['sleep'], cool: ['drink'], wash: ['hurt'], hurt: ['wash'] };
  const needOf = pic => Object.keys(NEED).find(n => NEED[n].includes(pic));
  const farNeeds = n => Object.keys(NEED).filter(m => m !== n && !NEAR[n].includes(m));
  const HOTDAY = ['d_sunhat', 'd_sunglasses', 'w_fan', 'd_icecream'], COLDDAY = ['w_coat', 'd_scarf', 'w_vest', 'w_quilt'];
  /* things with a recorded name (week 14: listening) */
  const WORD = { m_ball: R('name_ball', 'ball'), w_cat: R('name_cat', 'cat'), w_dog: R('name_dog', 'dog'), m_cup: R('name_cup', 'cup'), w_spoon: R('name_spoon', 'spoon'), w_sock: R('name_sock', 'sock'),
    w_hat: R('name_hat', 'hat'), w_bed: R('name_bed', 'bed'), w_key: R('name_key', 'key'), m_fish: R('name_fish', 'fish'), m_duck: R('name_duck', 'duck'), m_frog: R('name_frog', 'frog'),
    m_star: R('name_star', 'star'), w_cake: R('name_cake', 'cake'), w_kite: R('name_kite', 'kite'), w_sun: R('name_sun', 'sun'), w_moon: R('name_moon', 'moon'), w_pig: R('name_pig', 'pig'),
    w_hen: R('name_hen', 'hen'), m_apple: R('wb_w_apple', 'apple'), m_banana: R('wb_w_banana', 'banana') };
  const LPART = { ear: ['d_ear', ['d_eye', 'd_hand', 'd_nose']], eye: ['d_eye', ['d_ear', 'd_hand', 'd_nose']], hand: ['d_hand', ['d_ear', 'd_nose']] };   // [the answer, the pictures that are clearly not it]
  /* please and thank you (week 15): what happened, its picture, and the words that fit */
  const ASK = { pa_cookie: 'm_cookie', pa_ball: 'm_ball', pa_water: 'h_water', pa_crayons: 'a_crayons', pa_kite: 'w_kite' };
  const THANK = { pt_flower: 'k_flower', pt_cake: 'w_cake', pt_icecream: 'd_icecream', pt_crayons: 'k_crayons', pt_teddy: 'k_give' };
  const PHRASE = { p_please: R('sw_w_please', 'please') };   // a card's words are its own line (p_please shows "Please." and says the recorded "please")
  const SHOWN = { p_please: 'Please.' };
  const THANKS = ['k_give', 'k_flower', 'k_tissue', 'k_crayons', 'k_hugfriend'], SORRYS = ['u_grab', 'u_push', 'u_knock', 'o_bump'];   // kind to you: thank you; oops: sorry
  /* telling the truth (week 16) */
  const ACC = { ac_spill: 'f_spill', ac_cup: 'f_cup', ac_book: 'f_book', ac_bump: 'o_bump' }, LIES = ['p_notme', 'p_cat'];
  /* waiting (week 17) and trying again (week 18) */
  const WAITOK = ['c_breathe', 'c_book', 'c_draw', 'c_teddy'], WAITNO = ['n_shout', 'n_kick', 'n_stomp', 'u_grab'];
  const LINE = ['m_duck', 'm_frog', 'w_pig', 'w_hen', 'w_cat', 'w_dog'];   // animals waiting in line for a turn (each has a recorded name)
  const TRYOK = { c_breathe: 'ty_breathe', o_fixtower: 'ty_again', h_teacher: 'ty_help' }, TRYNO = ['n_throw', 'n_kick', 'n_stomp'];
  const GOODSAY = ['p_tryagain', 'p_practice', 'p_helpme', 'p_breath'], BADSAY = ['p_giveup', 'p_cant', 'p_never'];
  /* pets (week 19) */
  const PETNEED = { hungry: ['f_food', 'pw_food'], thirsty: ['f_bowl', 'pw_water'], sleepy: ['f_petbed', 'pw_bed'], walk: ['f_leash', 'pw_leash'] };
  const PETGOOD = ['f_food', 'f_bowl', 'f_petbed', 'f_leash', 'm_ball'], PETBAD = ['h_candy', 'h_chips', 'h_soda', 'h_lollipop', 'h_donut'];
  /* tidy up (week 20) and little jobs (week 21) */
  const PLACE = { toy: ['f_toybox', 'in_toybox', ['m_teddy', 'm_ball', 'm_block', 'w_top', 'a_drum', 'w_kite']], clothes: ['f_basket', 'in_basket', ['w_sock', 'd_scarf', 'w_cap', 'w_vest']],
    dish: ['f_sink', 'in_sink', ['m_cup', 'w_spoon', 'w_pan', 'w_pot']] };
  const placeOf = pic => Object.keys(PLACE).find(p => PLACE[p][2].includes(pic));
  const JOB = { jb_plant: 'd_wateringcan', jb_teeth: 'h_toothbrush', jb_hands: 'h_soap', jb_floor: 'w_mop', jb_trash: 'd_bin', jb_dishes: 'h_towel', jb_table: 'w_spoon' };
  const JOBNEAR = { jb_hands: ['h_towel'], jb_dishes: ['h_soap'] };   // you dry your hands with a towel; you wash dishes with soap
  /* everyone can play (week 22) and working it out (week 23) */
  const TOGETHER = ['k_turns', 'k_crayons', 'o_fixtower', 'k_flower'], LEAVEOUT = ['u_leftout', 'u_whisper', 'u_walkaway'];
  const FAIR = ['k_turns', 'k_crayons', 'o_sorry', 'o_fixtower'], UNFAIR = ['u_grab', 'u_push', 'n_shout', 'u_knock'];
  const PROB = { pr_ball: 'm_ball', pr_crayons: 'a_crayons', pr_blocks: 'm_block', pr_kite: 'w_kite', pr_drum: 'a_drum' }, FIXSAY = ['p_turns', 'p_share', 'p_together'], RUDE = ['p_mine', 'p_away', 'p_give'];
  /* the stories to put in order: [picture, the line that tells it], first to last */
  const ORD = {
    ord11: { knock: [['u_knock', 'u_knock'], ['o_sorry', 'st_sorry'], ['o_fixtower', 'st_rebuild']], grab: [['u_grab', 'u_grab'], ['o_sorry', 'st_sorry'], ['k_turns', 'st_turns']],
      bump: [['o_bump', 'o_bump'], ['o_sorry', 'st_sorry'], ['k_crayons', 'st_play']], hug: [['s_tower', 's_tower'], ['k_hugfriend', 'st_hug'], ['o_fixtower', 'st_rebuild']] },
    truthord: { spill: [['f_spill', 'tr_spill'], ['h_mom', 'tr_mom'], ['f_wiped', 'tr_wipe']], book: [['f_book', 'tr_book'], ['h_grandpa', 'tr_grandpa'], ['c_book', 'tr_read']] },
    waitord: { egg: [['w_egg', 'gr_egg'], ['d_chick', 'gr_chick'], ['w_hen', 'gr_hen']], fly: [['m_caterpillar', 'gr_cater'], ['f_cocoon', 'gr_cocoon'], ['m_butterfly', 'gr_fly']] },
    tryord: { tower: [['s_tower', 's_tower'], ['c_breathe', 'ty_breathed'], ['o_fixtower', 'ty_tried']], draw: [['f_draw1', 'ty_d1'], ['f_draw2', 'ty_d2'], ['f_draw3', 'ty_d3']] },
    jobord: { hands: [['d_tap', 'jo_tap'], ['h_soap', 'jo_soap'], ['h_towel', 'jo_towel']], plant: [['d_sprout', 'jo_sprout'], ['d_wateringcan', 'jo_water'], ['d_plant', 'jo_grown']],
      teeth: [['h_toothpaste', 'jo_paste'], ['h_toothbrush', 'jo_brush'], ['h_water', 'jo_rinse']] },
  };
  /* drawn labels for the bins (simple marks, never a painting) */
  const ICON = k => '<svg class="mq-svg" viewBox="0 0 48 48" aria-hidden="true">' + ({
    yes: '<circle cx="24" cy="24" r="22" fill="#3fc46a"/><path d="M13 25l8 8 15-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
    no: '<circle cx="24" cy="24" r="22" fill="#ff6b6b"/><path d="M15 15l18 18M33 15L15 33" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
    hot: '<circle cx="24" cy="24" r="10" fill="#ffc93c"/><g stroke="#ffb020" stroke-width="4" stroke-linecap="round"><path d="M24 3v7M24 38v7M3 24h7M38 24h7M9 9l5 5M34 34l5 5M9 39l5-5M34 14l5-5"/></g>',
    cold: '<g stroke="#4d96ff" stroke-width="4" stroke-linecap="round"><path d="M24 4v40M6.7 14l34.6 20M6.7 34l34.6-20"/><path d="M19 8l5 5 5-5M19 40l5-5 5 5"/></g>',
    hungry: '<circle cx="24" cy="26" r="17" fill="#fff" stroke="#bbb" stroke-width="3"/><path d="M8 6v14M4 6v8a4 4 0 0 0 8 0V6M8 20v24M40 6c-4 2-5 8-5 14h5v24" fill="none" stroke="#888" stroke-width="3" stroke-linecap="round"/>',
    thirsty: '<path d="M24 4C24 4 10 22 10 30a14 14 0 0 0 28 0C38 22 24 4 24 4z" fill="#4d96ff"/><path d="M17 31a7 7 0 0 0 6 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
    sleepy: '<path d="M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6z" fill="#ffc93c"/>',
  }[k] || FACE[k]) + '</svg>';
  const FACE = {};   // the six feelings as simple drawn faces
  { const head = c => `<circle cx="24" cy="24" r="22" fill="${c}"/>`, dots = '<circle cx="16.5" cy="19" r="2.6" fill="#333"/><circle cx="31.5" cy="19" r="2.6" fill="#333"/>', line = d => `<path d="${d}" fill="none" stroke="#333" stroke-width="3" stroke-linecap="round"/>`;
    FACE.happy = head('#ffd34d') + dots + line('M13 28q11 11 22 0');
    FACE.sad = head('#ffd34d') + dots + line('M15 36q9-8 18 0') + '<path d="M32 24q-2.5 4 0 6q2.5-2 0-6z" fill="#4d96ff"/>';
    FACE.angry = head('#ff8a65') + dots + line('M10 12l10 5M38 12l-10 5') + line('M16 35q8-6 16 0');
    FACE.scared = head('#ffd34d') + '<circle cx="16.5" cy="20" r="5" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="31.5" cy="20" r="5" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="16.5" cy="20" r="1.8" fill="#333"/><circle cx="31.5" cy="20" r="1.8" fill="#333"/>' + line('M14 35q2.5-3 5 0t5 0t5 0t5 0');
    FACE.surprised = head('#ffd34d') + dots + line('M11 11q5-4 10 0M27 11q5-4 10 0') + '<ellipse cx="24" cy="33" rx="4.5" ry="5.5" fill="#333"/>';
    FACE.tired = head('#ffd34d') + line('M12 20q4.5 3 9 0M27 20q4.5 3 9 0') + '<ellipse cx="24" cy="33" rx="6" ry="4" fill="#333"/>'; }

  /* ---- the parts every new question is made of ---- */
  const txt = parts => parts.map(x => x.t).join(' ');
  const far = (f, list) => list.filter(g => g !== f && !CLOSE[f].includes(g) && !CLOSE[g].includes(f));   // the feelings that are clearly not f
  /* pick from a list, skipping what was asked lately, and not the same feeling or picture as the question just before when there is a choice */
  const nx = (c, pre, list) => { const r = c.recent || [], last = r[r.length - 1] || '', fr = list.filter(x => !r.includes(pre + x)), pool = fr.length ? fr : list;
    const alt = pool.filter(x => !last.startsWith(pre + x.split(':')[0] + ':')); return c.pick(alt.length ? alt : pool); };
  /* a yes or no question: half are yes, unless that half has all been asked lately */
  const side = (c, pre, yesL, noL) => { const r = c.recent || [], fy = yesL.filter(x => !r.includes(pre + x)), fn = noL.filter(x => !r.includes(pre + x));
    let yes = c.pick([true, false]); if (yes && !fy.length && fn.length) yes = false; else if (!yes && !fn.length && fy.length) yes = true;
    return { yes, x: c.pick(yes ? (fy.length ? fy : yesL) : (fn.length ? fn : noL)) }; };
  const faceCard = (pic, f, ok) => ({ id: pic, label: 'a child', ok: !!ok, cls: 'aq-card', html: A.img(pic, 'a child'), no: [L('w_' + f)] });   // a face never says or shows its feeling
  const wordCard = (c, f, ok, not) => ({ id: f, label: f, ok: !!ok, cls: 'aq-card', html: A.img(c.pick(faces(f).filter(p => p !== not)), f) + `<span class="aq-word">${f}</span>`, hear: [L('w_' + f)], no: [L('w_' + f)] });
  const picCard = (pic, ok, no) => ({ id: pic, label: 'a picture', ok: !!ok, cls: 'aq-card', html: A.img(pic), no: no || [] });
  const MARK = { yes: '<svg viewBox="0 0 48 48" style="flex:1 1 0;min-height:0;width:62%" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#3fc46a"/><path d="M13 25l8 8 15-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    no: '<svg viewBox="0 0 48 48" style="flex:1 1 0;min-height:0;width:62%" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#ff6b6b"/><path d="M15 15l18 18M33 15L15 33" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>' };
  const ynCards = yes => ['yes', 'no'].map(k => ({ id: k, label: k === 'yes' ? 'Yes' : 'No', ok: (k === 'yes') === yes, cls: 'aq-card', html: MARK[k] + `<span class="aq-word">${k === 'yes' ? 'Yes' : 'No'}</span>`, hear: [{ k: 'sw_w_' + k, t: k }] }));   // yes is always the first card
  const stageImg = (id, two) => `<img class="aq-img"${two ? ' style="max-width:48%;min-width:0"' : ''} src="img/map/${id}.webp" alt="" draggable="false">`;
  /* one question. o = { key, cards (each may carry no: what Ollie says when it is tapped wrongly), stage: [pictures above the cards], ask: [lines], clue: line, tell: [lines that name the answer], yes: [lines after the right tap], praise } */
  function Q(o) {
    const cards = o.cards, ok = cards.find(x => x.ok), praise = o.praise || YES, yes = o.yes || o.tell;
    const it = { key: o.key, type: o.key.split(':')[0], answer: ok.id, cards, cls: (o.stage || o.stageHTML ? 'aq aq-scene n' : 'aq n') + cards.length,
      caption: txt(o.ask), prompt: o.ask, target: '<span class="aq-ask">?</span>',
      hint2: (o.clue ? [o.clue] : []).concat(o.ask), hint2Caption: o.clue ? o.clue.t : 'One is gone. ' + txt(o.ask), hint2Drop: true,
      hint3: o.tell, hint3Caption: txt(o.tell) + ' Can you tap it?',
      right: () => ({ caption: praise.t + ' ' + txt(yes), parts: [praise].concat(yes) }),
      wrong: cd => { const x = cards.find(y => y.id === (cd && cd.id)), w = (x && x.no) || []; return { caption: w.length ? txt(w) : 'Look again.', parts: w.concat([TRY]) }; } };
    if (o.stage || o.stageHTML) { it.board = me => `<div class="aq-board"><div class="aq-stage"${o.stageHTML || o.stage.length > 1 ? ' style="gap:2vmin"' : ''}>${o.stageHTML || o.stage.map(p => stageImg(p, o.stage.length > 1)).join('')}</div><div class="cards">${me.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`;
      it.onHint = h => { if (h >= 2 && typeof document !== 'undefined' && document.querySelector) { const e = document.querySelector('.aq-stage'); if (e) e.classList.add('aq-look'); } }; }
    return it;
  }
  const yn = (c, o, yes) => Q(Object.assign({ cards: ynCards(yes), praise: yes ? YES : GREAT }, o));
  /* the hands-on forms (js/aq.js) do not look at what was asked lately: a question asked in the last six is made again (up to 20 tries) */
  /* tries until a question not asked lately comes up: a sort with only seven ways needs many tries before five are used (20 sometimes gave up) */
  const fresh = (c, make) => { let it; for (let i = 0; i < 200; i++) { it = make(); if (!(c.recent || []).includes(it.key)) break; } return it; };
  const sortQ = (c, id, o) => fresh(c, () => A.sort(c, Object.assign({ key: id, why: L('sort_done') }, o)));
  const pics = (list, label) => list.map(p => ({ id: p, html: A.img(p, label || 'a picture'), label: label || 'a picture' }));   // tokens that do not name their bin
  const yesNoBins = (yesWord, yesName, yesSays, yesPics, noWord, noName, noSays, noPics) => ({ yes: { word: yesWord, html: ICON('yes'), name: L(yesName), says: L(yesSays), items: pics(yesPics) },
    no: { word: noWord, html: ICON('no'), name: L(noName), says: L(noSays), items: pics(noPics) } });
  /* a story to put in order (first, next, last): Ollie asks, then tells the story; a card put in the wrong place says its own part of the story */
  const ordQ = (c, id, o) => { const S = ORD[id], name = nx(c, id + ':', Object.keys(S)), st = S[name];
    const it = A.order(c, { key: id, n: st.length, slots: ['first', 'next', 'last'], ask: [L(o.q || 'ord_q')].concat(st.map(x => L(x[1]))), clue: [L('ord_clue')], why: o.why(name),
      items: st.map(([pic, line]) => ({ id: pic, pic, label: 'a picture', says: [L(line)] })) });
    it.key = id + ':' + name; return it; };
  /* a card with words on it (it says them when its speaker is tapped) */
  const sayLine = k => PHRASE[k] || L(k), sayText = k => SHOWN[k] || NEW[k];
  const sayCard = (k, ok, no) => ({ id: k, label: sayText(k), ok: !!ok, cls: 'aq-card aq-say', html: `<span class="aq-phrase">${sayText(k)}</span>`, hear: [sayLine(k)], no: no || [] });
  /* one right picture and one or two wrong ones; the key names them all */
  const pickK = (c, id, right, wrongOf, o, no) => fresh(c, () => { const pic = c.pick(right), w = c.shuffle(wrongOf(pic)).slice(0, c.easy ? 1 : 2);
    return Q(Object.assign({ key: `${id}:${pic}:${w.slice().sort().join('+')}`, cards: c.shuffle([picCard(pic, true)].concat(w.map(p => picCard(p, false, no)))) }, typeof o === 'function' ? o(pic) : o)); });
  const faceSort = (id, list) => c => sortQ(c, id, { ask: L('sortface_q'), clue: L('face_clue'),
    groups: Object.fromEntries(list.map(f => [f, { word: f, html: ICON(f), name: L('w_' + f), says: L('why_' + f), items: pics(faces(f), 'a child') }])) });
  const TICK = '<svg viewBox="0 0 48 48" style="height:1.1em;width:auto;vertical-align:middle" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#3fc46a"/><path d="M13 25l8 8 15-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---- faces (weeks 1 to 3: only the feelings met so far) ---- */
  /* find the face: "Who looks happy?" */
  const faceQ = list => c => { const [f, p] = nx(c, 'fq:', list.flatMap(g => faces(g).map(x => g + ':' + x))).split(':'), groups = feelGroups(list); groups[f] = Object.assign({}, groups[f], { pics: [p] });
    const it = A.pick(c, { key: 'face', groups, right: f, not: list.length > 2 ? CLOSE[f] : [], ask: L('who_' + f), clue: L('face_clue'), why: L('why_' + f), n: list.length === 2 ? (c.easy ? 2 : 3) : list.length === 4 ? 3 : (c.easy ? 3 : 4) });
    it.key = 'fq:' + f + ':' + p; return it; };
  /* name the feeling: one face above, the feeling words (each on a face of another child, with a speaker) below */
  const nameQ = (id, list) => c => { const [f, p] = nx(c, id + ':', list.flatMap(g => faces(g).map(x => g + ':' + x))).split(':'), wrong = c.shuffle(far(f, list)).slice(0, list.length === 2 || c.easy ? 1 : 2);
    return Q({ key: `${id}:${f}:${p}`, stage: [p], cards: c.shuffle([wordCard(c, f, true, p)].concat(wrong.map(g => wordCard(c, g)))), ask: [L('how_feel')], clue: L('face_clue'), tell: [L('why_' + f)] }); };
  /* same or different: two faces above, yes and no below */
  const sameQ = (id, list) => { const yesL = [], noL = [];
    list.forEach((f, i) => { const P = faces(f); P.forEach((a, x) => P.slice(x + 1).forEach(b => yesL.push(a + '+' + b))); list.slice(i + 1).filter(g => far(f, list).includes(g)).forEach(g => P.forEach(a => faces(g).forEach(b => noL.push(a + '+' + b)))); });
    return c => { const s = side(c, id + ':', yesL, noL), pair = s.x.split('+'), fa = pair[0].split('_')[1], fb = pair[1].split('_')[1];
      return yn(c, { key: id + ':' + s.x, stage: c.shuffle(pair), ask: [L('same_q')], clue: L('face_clue'), tell: s.yes ? [L('same_yes'), L('w_' + fa)] : [L('same_no'), L('w_' + fa), L('w_' + fb)] }, s.yes); }; };
  /* odd one out: two or three faces with one feeling, one face with a clearly different one */
  const oddQ = (id, list) => c => { const [g, p] = nx(c, id + ':', list.flatMap(x => faces(x).map(y => x + ':' + y))).split(':'), f = c.pick(far(g, list));
    return Q({ key: `${id}:${g}:${p}`, cards: c.shuffle([faceCard(p, g, true)].concat(c.shuffle(faces(f)).slice(0, c.easy ? 2 : 3).map(x => faceCard(x, f)))), ask: [L('odd_q')], clue: L('face_clue'), tell: [L('w_' + g)], yes: [L('why_' + g)] }); };

  /* ---- stories and body clues ---- */
  const scenesOf = f => Object.keys(SCENES).filter(s => SCENES[s] === f);
  const sceneCard = (pic, ok) => picCard(pic, ok, [L(pic)]);
  const farScenes = (c, f, n) => c.shuffle(far(f, FEELS)).slice(0, n).map(g => sceneCard(c.pick(scenesOf(g))));   // one story each from feelings that are clearly not f
  const farFaces = (c, f, n) => c.shuffle(far(f, FEELS)).slice(0, n).map(g => faceCard(c.pick(faces(g)), g));

  const SK = [
    /* week 1: happy and sad */
    { id: 'hs', label: 'Happy and sad faces', make: faceQ(F2) },
    { id: 'name1', label: 'Naming happy and sad', make: nameQ('name1', F2) },
    { id: 'same1', label: 'Same feeling or different: happy and sad', make: sameQ('same1', F2) },
    { id: 'sort1', label: 'Sorting faces: happy and sad', make: faceSort('sort1', F2) },
    /* week 2: angry and scared */
    { id: 'as', label: 'Angry and scared faces', make: faceQ(F4) },
    { id: 'name2', label: 'Naming angry and scared', make: nameQ('name2', F4) },
    { id: 'odd2', label: 'Who feels different: four feelings', make: oddQ('odd2', F4) },
    { id: 'same2', label: 'Same feeling or different: four feelings', make: sameQ('same2', F4) },
    { id: 'sort2', label: 'Sorting faces: angry and scared', make: faceSort('sort2', ['angry', 'scared']) },
    /* week 3: surprised and tired */
    { id: 'st', label: 'Surprised and tired faces', make: faceQ(FEELS) },
    { id: 'name3', label: 'Naming all six feelings', make: nameQ('name3', FEELS) },
    { id: 'odd3', label: 'Who feels different: six feelings', make: oddQ('odd3', FEELS) },
    { id: 'same3', label: 'Same feeling or different: six feelings', make: sameQ('same3', FEELS) },
    { id: 'sort3', label: 'Sorting faces: surprised and tired', make: faceSort('sort3', ['surprised', 'tired']) },
    /* week 4: what happened */
    { id: 'story', label: 'How someone feels from what happened', make: c => { const pic = A.fresh(c, Object.keys(SCENES), 'story:');
      return A.scene(c, { key: 'story', n: 3, groups: feelGroups(FEELS), clue: L('story_clue'), scene: { pic, ask: L('how_feel'), ok: SCENES[pic], not: CLOSE[SCENES[pic]], why: L(pic) } }); } },
    { id: 'sfind', label: 'Finding a feeling in a story picture', make: c => { const [f, pic] = nx(c, 'sfind:', Object.keys(SCENES).map(s => SCENES[s] + ':' + s)).split(':');
      return Q({ key: `sfind:${f}:${pic}`, cards: c.shuffle([sceneCard(pic, true)].concat(farScenes(c, f, 2))), ask: [L('who_' + f)], clue: L('story_clue'), tell: [L(pic)] }); } },
    { id: 'match', label: 'Matching a face to a story', make: c => { const [f, p] = nx(c, 'match:', FEELS.flatMap(g => faces(g).map(x => g + ':' + x))).split(':'), pic = c.pick(scenesOf(f));
      return Q({ key: `match:${f}:${p}`, stage: [p], cards: c.shuffle([sceneCard(pic, true)].concat(farScenes(c, f, 2))), ask: [L('match_q')], clue: L('face_clue'), tell: [L(pic)] }); } },
    { id: 'ssort', label: 'Sorting stories by feeling', make: c => { const pairs = FEELS.flatMap((f, i) => far(f, FEELS).filter(g => FEELS.indexOf(g) > i).map(g => [f, g]));
      return fresh(c, () => A.sort(c, { key: 'ssort', ask: L('sortstory_q'), clue: L('story_clue'), why: L('sort_done'),
        groups: Object.fromEntries(c.pick(pairs).map(f => [f, { word: f, html: ICON(f), name: L('w_' + f), items: scenesOf(f).map(s => ({ id: s, html: A.img(s, 'a story'), label: 'a story', says: L(s) })) }])) })); } },
    /* week 5: feelings in my body */
    { id: 'body', label: 'Feelings from body clues', make: c => { const b = A.fresh(c, Object.keys(BODY), 'body:');
      const it = A.pick(c, { key: 'body', groups: feelGroups(FEELS), right: BODY[b], not: CLOSE[BODY[b]], ask: L(b), why: L('w_' + BODY[b]), words: true, n: 3 }); it.key = 'body:' + b; it.target = '<span class="aq-ask">?</span>'; return it; } },
    { id: 'bodyface', label: 'Body clues: finding the face', make: c => { const b = nx(c, 'bodyface:', Object.keys(BODY2)), f = BODY2[b];
      return Q({ key: 'bodyface:' + b, cards: c.shuffle([faceCard(c.pick(faces(f)), f, true)].concat(farFaces(c, f, 2))), ask: [L(b)], clue: L('face_clue'), tell: [L('w_' + f)], yes: [L('why_' + f)] }); } },
    { id: 'bodyscene', label: 'Body clues: finding the story', make: c => { const b = nx(c, 'bodyscene:', Object.keys(BODY2)), f = BODY2[b], pic = c.pick(scenesOf(f));
      return Q({ key: 'bodyscene:' + b, cards: c.shuffle([sceneCard(pic, true)].concat(farScenes(c, f, 2))), ask: [L(b)], clue: L('story_clue'), tell: [L(pic)] }); } },
    /* week 6: calming down */
    { id: 'calm', label: 'Ways to calm down', make: c => A.pick(c, { key: 'calm', groups: { calm: { pics: CALM, word: 'calm' }, no: { pics: NOTCALM, word: 'not calm', says: L('calm_no') } }, right: 'calm', ask: L('calm_q'), clue: L('calm_clue'), why: L('calm_why'), n: 3 }) },
    { id: 'calmno', label: 'What does not help you calm down', make: c => oneOf(c, 'calmno', NOTCALM, CALM, { ask: [L('calmno_q')], clue: L('calm_clue'), tell: [L('calm_no')] }, [L('calm_why')]) },
    { id: 'calmyn', label: 'Will this help you calm down: yes or no', make: c => stageYN(c, 'calmyn', CALM, NOTCALM, { ask: [L('calmyn_q')], clue: L('calm_clue') }, [L('calm_why')], [L('calm_no')]) },
    { id: 'calmsort', label: 'Sorting: helps you calm down or not', make: c => sortQ(c, 'calmsort', { ask: L('sortcalm_q'), clue: L('calm_clue'), groups: yesNoBins('helps', 'bin_helps', 'calm_why', CALM, 'does not help', 'bin_nothelp', 'calm_no', NOTCALM) }) },
    /* week 7: when a friend is sad */
    { id: 'comfort', label: 'Helping a sad friend', make: c => A.pick(c, { key: 'comfort', groups: { kind: { pics: GENTLE, word: 'kind' }, no: { pics: HURT, word: 'unkind', says: L('unkind_no') } }, right: 'kind', ask: L('comfort_q'), clue: L('comfort_clue'), why: L('comfort_why'), n: 3 }) },
    { id: 'notkind', label: 'What is not kind to a sad friend', make: c => oneOf(c, 'notkind', HURT.concat('u_leftout'), GENTLE, { ask: [L('notkind_q')], clue: L('kind_clue'), tell: [L('unkind_no')] }, [L('is_kind')]) },
    { id: 'friend', label: 'A sad friend: what a kind friend does next', make: c => { const [who, pic] = nx(c, 'friend:', faces('sad').concat(scenesOf('sad')).flatMap(s => GENTLE.map(k => s + ':' + k))).split(':');
      return Q({ key: `friend:${who}:${pic}`, stage: [who], cards: c.shuffle([picCard(pic, true)].concat(c.shuffle(HURT).slice(0, 2).map(u => picCard(u, false, [L('unkind_no')])))), ask: [L('comfort_q')], clue: L('comfort_clue'), tell: [L('comfort_why')] }); } },
    /* week 8: asking for help */
    { id: 'help', label: 'Who can help', make: c => A.pick(c, { key: 'help', groups: { yes: { pics: HELPER, word: 'helper' }, no: { pics: NOHELP, word: 'not a helper', says: L('help_no') } }, right: 'yes', ask: L('help_q'), clue: L('help_clue'), why: L('help_why'), n: 3 }) },
    { id: 'helpno', label: 'Who cannot help', make: c => oneOf(c, 'helpno', NOHELP, HELPER, { ask: [L('helpno_q')], clue: L('help_why'), tell: [L('help_no')] }, [L('help_why')]) },
    { id: 'helpyn', label: 'Can this one help: yes or no', make: c => stageYN(c, 'helpyn', HELPER, NOHELP, { ask: [L('helpyn_q')], clue: L('help_clue') }, [L('help_why')], [L('help_no')]) },
    { id: 'helpsort', label: 'Sorting: who can help and who cannot', make: c => sortQ(c, 'helpsort', { ask: L('sorthelp_q'), clue: L('help_clue'), groups: yesNoBins('can help', 'bin_canhelp', 'help_why', HELPER, 'cannot help', 'bin_cannothelp', 'help_no', NOHELP) }) },
    /* week 9: sharing and taking turns */
    { id: 'share', label: 'Sharing and taking turns', make: c => A.pick(c, { key: 'share', groups: { yes: { pics: SHARE, word: 'sharing' }, no: { pics: NOSHARE, word: 'not sharing', says: L('unkind_no') } }, right: 'yes', ask: L('share_q'), clue: L('share_clue'), why: L('share_why'), n: 3 }) },
    { id: 'shareno', label: 'Who is not sharing', make: c => oneOf(c, 'shareno', NOSHARE, SHARE, { ask: [L('shareno_q')], clue: L('share_clue'), tell: [L('unkind_no')] }, [L('share_why')]) },
    { id: 'shareyn', label: 'Are they sharing: yes or no', make: c => stageYN(c, 'shareyn', SHARE, NOSHARE, { ask: [L('shareyn_q')], clue: L('share_clue') }, [L('share_why')], [L('unkind_no')]) },
    { id: 'sharesort', label: 'Sorting: sharing or not sharing', make: c => sortQ(c, 'sharesort', { ask: L('sortshare_q'), clue: L('share_clue'), groups: yesNoBins('sharing', 'bin_sharing', 'share_why', SHARE, 'not sharing', 'bin_notsharing', 'unkind_no', NOSHARE) }) },
    /* week 10: kind or unkind */
    { id: 'kind', label: 'Kind or unkind', make: c => { const pic = A.fresh(c, KIND.concat(UNKIND), 'kind:'), ok = KIND.includes(pic) ? 'kind' : 'unkind';
      return A.scene(c, { key: 'kind', n: 2, groups: { kind: { pics: ['i_kind'], word: 'kind', says: L('w_kind') }, unkind: { pics: ['i_unkind'], word: 'unkind', says: L('w_unkind') } }, clue: L('kind_clue'), scene: { pic, ask: L('kind_q'), ok, why: L(ok === 'kind' ? 'is_kind' : 'is_unkind') } }); } },
    { id: 'kindfind', label: 'Finding the kind one', make: c => oneOf(c, 'kindfind', KIND, UNKIND, { ask: [L('kindfind_q')], clue: L('kind_clue'), tell: [L('is_kind')] }, [L('unkind_no')]) },
    { id: 'kindfeel', label: 'How kind and unkind things make a friend feel', make: c => { const pic = nx(c, 'kindfeel:', GLAD.concat(UNKIND)), f = GLAD.includes(pic) ? 'happy' : 'sad';
      return Q({ key: 'kindfeel:' + pic, stage: [pic], cards: c.shuffle([wordCard(c, f, true), wordCard(c, f === 'happy' ? 'sad' : 'happy')]), ask: [L('kindfeel_q')], clue: L('kind_clue'), tell: [L(f === 'happy' ? 'is_kind' : 'is_unkind'), L('w_' + f)] }); } },
    { id: 'kindsort', label: 'Sorting: kind or unkind', make: c => sortQ(c, 'kindsort', { ask: L('sortkind_q'), clue: L('kind_clue'),
      groups: { kind: { word: 'kind', pic: 'i_kind', name: L('w_kind'), says: L('is_kind'), items: pics(KIND) }, unkind: { word: 'unkind', pic: 'i_unkind', name: L('w_unkind'), says: L('is_unkind'), items: pics(UNKIND) } } }) },
    /* week 11: saying sorry */
    { id: 'sorry', label: 'Saying sorry', make: c => { const pic = A.fresh(c, OOPS, 'sorry:'), bad = c.shuffle(['p_haha', 'p_away', 'p_notme']).slice(0, c.easy ? 1 : 2);
      const cards = c.shuffle(['p_sorry'].concat(bad)).map(k => ({ id: k, label: NEW[k], ok: k === 'p_sorry', cls: 'aq-card aq-say', html: `<span class="aq-phrase">${NEW[k]}</span>`, hear: [L(k)] }));
      const ask = [L(pic), L('sorry_q')];
      return { key: 'sorry:' + pic, type: 'sorry', answer: 'p_sorry', cards, cls: 'aq aq-scene n' + cards.length,
        board: it => `<div class="aq-board"><div class="aq-stage">${A.img(pic)}</div><div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`,
        caption: NEW[pic] + ' ' + NEW.sorry_q, prompt: ask, target: '<span class="aq-ask">?</span>',
        hint2: [L('sorry_clue')].concat(ask), hint2Caption: NEW.sorry_clue, hint2Drop: true, hint3: [L('p_sorry')], hint3Caption: NEW.p_sorry + ' Can you tap it?',
        right: () => ({ caption: 'Yes! ' + NEW.sorry_why, parts: [{ k: 'fb_yes', t: 'Yes!' }, L('sorry_why')] }), wrong: () => ({ caption: 'Would that help?', parts: [{ k: 'fb_try', t: "Let's try another one." }] }) }; } },
    { id: 'said', label: 'Kind or unkind words after a mistake', make: c => { const s = side(c, 'said:', OOPS.map(p => p + ':p_sorry'), OOPS.flatMap(p => ['p_haha', 'p_away'].map(w => p + ':' + w))), [pic, w] = s.x.split(':'), ok = s.yes ? 'kind' : 'unkind';
      const card = k => ({ id: k, label: k, ok: k === ok, cls: 'aq-card', html: A.img('i_' + k, k) + `<span class="aq-word">${k}</span>`, hear: [L('w_' + k)] });
      return Q({ key: 'said:' + s.x, stage: [pic], cards: c.shuffle([card('kind'), card('unkind')]), ask: [L(pic), L('then_said'), L(w), L('kind_q')], clue: L('sorry_clue'), tell: [L(s.yes ? 'is_kind' : 'is_unkind')] }); } },
    { id: 'fix', label: 'Making it better', make: c => { const pic = nx(c, 'fix:', ['o_sorry', 'o_fixtower'].concat(GENTLE));
      return Q({ key: 'fix:' + pic, cards: c.shuffle([picCard(pic, true)].concat(c.shuffle(UNKIND).slice(0, 2).map(u => picCard(u, false, [L('unkind_no')])))), ask: [L('fix_q')], clue: L('kind_clue'), tell: [L(pic === 'o_sorry' ? 'sorry_why' : 'is_kind')] }); } },
    { id: 'ord11', label: 'A making-up story: first, next, last', make: c => ordQ(c, 'ord11', { why: n => [L(n === 'hug' ? 'comfort_why' : 'sorry_why')] }) },
    /* week 12: the big review has three ways of asking of its own */
    { id: 'sceneface', label: 'Matching a story to a face', make: c => { const [f, pic] = nx(c, 'sceneface:', Object.keys(SCENES).map(s => SCENES[s] + ':' + s)).split(':');
      return Q({ key: `sceneface:${f}:${pic}`, stage: [pic], cards: c.shuffle([faceCard(c.pick(faces(f)), f, true)].concat(farFaces(c, f, 2))), ask: [L('match_q')], clue: L('face_clue'), tell: [L('why_' + f)], yes: [L(pic)] }); } },
    { id: 'pairscene', label: 'A face and a story: same feeling or different', make: (() => { const yesL = [], noL = [];
      FEELS.forEach(f => faces(f).forEach(p => { scenesOf(f).forEach(s => yesL.push(p + '+' + s)); far(f, FEELS).forEach(g => scenesOf(g).forEach(s => noL.push(p + '+' + s))); }));
      return c => { const s = side(c, 'pairscene:', yesL, noL), pair = s.x.split('+'), fa = pair[0].split('_')[1], fb = SCENES[pair[1]];
        return yn(c, { key: 'pairscene:' + s.x, stage: pair, ask: [L('same_q')], clue: L('face_clue'), tell: s.yes ? [L('same_yes'), L('w_' + fa)] : [L('same_no'), L('w_' + fa), L('w_' + fb)] }, s.yes); }; })() },
    { id: 'belong', label: 'Which one does not belong', make: c => { const SETS = { calm: [CALM, NOTCALM, 'calm_no'], wild: [NOTCALM, CALM, 'calm_why'], help: [HELPER, NOHELP, 'help_no'], kind: [GLAD, UNKIND, 'is_unkind'], unkind: [UNKIND, GLAD, 'is_kind'] };   // [three of these, one of those, what Ollie says about the one]
      const [set, pic] = nx(c, 'belong:', Object.keys(SETS).flatMap(k => SETS[k][1].map(p => k + ':' + p))).split(':'), S = SETS[set];
      return Q({ key: `belong:${set}:${pic}`, cards: c.shuffle([picCard(pic, true)].concat(c.shuffle(S[0]).slice(0, 3).map(p => picCard(p)))), ask: [{ k: 'new_spy_sort_q', t: 'Which one does not belong?' }], tell: [L(S[2])] }); } },
    /* week 13: what my body needs */
    { id: 'need', label: 'What my body needs', make: c => { const pic = nx(c, 'need:', Object.values(NEED).flat()), n = needOf(pic), w = c.shuffle(farNeeds(n)).slice(0, c.easy ? 1 : 2).map(m => c.pick(NEED[m]));
      return Q({ key: 'need:' + pic, cards: c.shuffle([picCard(pic, true)].concat(w.map(p => picCard(p, false, [L('need_no')])))), ask: [L(NEEDCLUE[n]), L('need_q')], tell: [L('nw_' + n)] }); } },
    { id: 'needyn', label: 'Will this help my body: yes or no', make: (() => { const yesL = Object.keys(NEED).flatMap(n => NEED[n].map(p => n + ':' + p)), noL = Object.keys(NEED).flatMap(n => farNeeds(n).flatMap(m => NEED[m].map(p => n + ':' + p)));
      return c => { const s = side(c, 'needyn:', yesL, noL), [n, pic] = s.x.split(':'); return yn(c, { key: 'needyn:' + s.x, stage: [pic], ask: [L(NEEDCLUE[n]), L('needyn_q')], tell: s.yes ? [L('nw_' + n)] : [L('need_no'), L('nw_' + n)] }, s.yes); }; })() },
    { id: 'needsort', label: 'Sorting: for a hot day or a cold day', make: c => sortQ(c, 'needsort', { ask: L('sorthot_q'),
      groups: { hot: { word: 'hot day', html: ICON('hot'), name: L('w_hotday'), says: L('is_hot'), items: pics(HOTDAY) }, cold: { word: 'cold day', html: ICON('cold'), name: L('w_coldday'), says: L('is_cold'), items: pics(COLDDAY) } } }) },
    /* week 14: being a good listener */
    /* every pairing of a body part with its wrong pictures is listed, and nx picks one not asked lately: a stop of five never repeats one
       (picking at random and retrying sometimes did) */
    { id: 'lpart', label: 'How a good listener listens', make: c => { const all = Object.keys(LPART).flatMap(t => { const n = LPART[t][1].slice().sort();
        return c.easy ? n.map(x => t + ':' + x) : n.flatMap((x, i) => n.slice(i + 1).map(y => t + ':' + x + '+' + y)); });
      const k = nx(c, 'lpart:', all), [t, ws] = k.split(':'), pic = LPART[t][0], w = ws.split('+');
      return Q({ key: 'lpart:' + k, cards: c.shuffle([picCard(pic, true)].concat(w.map(p => picCard(p)))), ask: [L('lp_' + t)], tell: [L('lt_' + t)] }); } },
    { id: 'listen1', label: 'Listening for a word', make: c => { const pic = nx(c, 'listen1:', Object.keys(WORD)), w = c.shuffle(Object.keys(WORD).filter(p => p !== pic)).slice(0, c.easy ? 2 : 3);
      return Q({ key: 'listen1:' + pic, cards: c.shuffle([picCard(pic, true)].concat(w.map(p => picCard(p, false, [WORD[p]])))), ask: [L('listen_q'), WORD[pic]], tell: [WORD[pic]], yes: [L('good_listen')] }); } },
    { id: 'listenord', label: 'Listening: three things in order', make: c => fresh(c, () => { const ps = c.shuffle(Object.keys(WORD)).slice(0, 3);
      const it = A.order(c, { key: 'listenord', n: 3, slots: ['first', 'next', 'last'], ask: [L('lo_q')].concat(ps.map(p => WORD[p])), why: L('good_listen'), items: ps.map(p => ({ id: p, pic: p, label: 'a picture', says: [WORD[p]] })) });
      it.key = 'listenord:' + ps.map(p => WORD[p].t).join('-'); return it; }) },
    /* week 15: please and thank you */
    { id: 'ptq', label: 'Please or thank you: what to say', make: c => { const sit = nx(c, 'ptq:', Object.keys(ASK).concat(Object.keys(THANK))), asking = sit in ASK, right = asking ? 'p_please' : 'p_thanks', other = asking ? 'p_thanks' : 'p_please';
      const rude = c.pick(asking ? ['p_give', 'p_mine'] : ['p_away', 'p_haha']), list = c.easy ? [right, rude] : [right, other, rude];
      return Q({ key: 'ptq:' + sit, stage: [asking ? ASK[sit] : THANK[sit]], cards: c.shuffle(list.map(k => sayCard(k, k === right, [L(k === other ? 'pt_no' : 'unkind_no')]))), ask: [L(sit), L('say_q')], tell: [sayLine(right)], yes: [L('pt_why')] }); } },
    { id: 'politeyn', label: 'Is that polite: yes or no', make: (() => { const sits = Object.keys(ASK).concat(Object.keys(THANK)), yesL = sits.map(s => s + ':' + (s in ASK ? 'p_please' : 'p_thanks')), noL = sits.flatMap(s => (s in ASK ? ['p_give', 'p_mine'] : ['p_away', 'p_haha']).map(p => s + ':' + p));
      return c => { const s = side(c, 'politeyn:', yesL, noL), [sit, p] = s.x.split(':');
        return yn(c, { key: 'politeyn:' + s.x, stage: [ASK[sit] || THANK[sit]], ask: [L(sit), L('you_say'), sayLine(p), L('polite_q')], clue: L('kind_clue'), tell: s.yes ? [L('pt_why')] : [L('unkind_no')] }, s.yes); }; })() },
    { id: 'ptsort', label: 'Sorting: thank you or sorry', make: c => sortQ(c, 'ptsort', { ask: L('ptsort_q'), clue: L('kind_clue'),
      groups: { thanks: { word: 'thank you', html: ICON('happy'), name: L('p_thanks'), says: L('say_thanks'), items: pics(THANKS) }, sorry: { word: 'sorry', html: ICON('sad'), name: L('p_sorry'), says: L('say_sorry'), items: pics(SORRYS) } } }) },
    /* week 16: telling the truth */
    { id: 'truthsay', label: 'Telling the truth: what to say', make: c => { const a = nx(c, 'truthsay:', Object.keys(ACC)), lies = c.shuffle(LIES).slice(0, c.easy ? 1 : 2);
      return Q({ key: 'truthsay:' + a, stage: [ACC[a]], cards: c.shuffle([sayCard('p_ididit', true)].concat(lies.map(k => sayCard(k, false, [L('not_true')])))), ask: [L(a), L('truth_q')], tell: [L('p_ididit')], yes: [L('truth_why')] }); } },
    { id: 'truthyn', label: 'Is that the truth: yes or no', make: (() => { const yesL = Object.keys(ACC).map(a => a + ':p_ididit'), noL = Object.keys(ACC).flatMap(a => LIES.map(p => a + ':' + p));
      return c => { const s = side(c, 'truthyn:', yesL, noL), [a, p] = s.x.split(':');
        return yn(c, { key: 'truthyn:' + s.x, stage: [ACC[a]], ask: [L(a), L('you_say'), sayLine(p), L('truthyn_q')], tell: s.yes ? [L('truth_why')] : [L('not_true')] }, s.yes); }; })() },
    { id: 'truthord', label: 'An honest story: first, next, last', make: c => ordQ(c, 'truthord', { why: () => [L('truth_why')] }) },
    /* week 17: waiting for a turn */
    { id: 'waitdo', label: 'Good ways to wait', make: c => pickK(c, 'waitdo', WAITOK, () => WAITNO, { ask: [L('wait_q')], clue: L('calm_clue'), tell: [L('wait_why')] }, [L('wait_no')]) },
    { id: 'turnnext', label: 'Waiting in line: whose turn is next', make: c => fresh(c, () => { const row = c.shuffle(LINE).slice(0, c.easy ? 3 : 4), k = c.easy ? 1 : c.pick([1, 2]), next = row[k];
      const cards = row.map((p, i) => ({ id: p, label: 'a picture', ok: p === next, cls: 'aq-card', html: A.img(p) + `<span class="aq-word" data-done="${i < k ? 1 : 0}">${i < k ? TICK : '&nbsp;'}</span>`, no: i < k ? [L('turn_clue')] : [WORD[p]] }));
      return Q({ key: `turnnext:${row.map(p => WORD[p].t).join('-')}:${k}`, cards, ask: [L('turn_q')], clue: L('turn_clue'), tell: [WORD[next]], yes: [L('turn_why')] }); }) },   // the line keeps its order
    { id: 'waitord', label: 'Things that take time: first, next, last', make: c => ordQ(c, 'waitord', { q: 'grow_q', why: () => [L('wait_good')] }) },
    /* week 18: trying again */
    { id: 'tryq', label: 'When it is hard: what to do', make: c => pickK(c, 'tryq', Object.keys(TRYOK), () => TRYNO, pic => ({ ask: [L('try_q')], tell: [L(TRYOK[pic])] }), [L('try_no')]) },
    { id: 'trysay', label: 'When it is hard: what to say', make: c => fresh(c, () => { const g = c.pick(GOODSAY), b = c.shuffle(BADSAY).slice(0, c.easy ? 1 : 2);
      return Q({ key: `trysay:${g}:${b.slice().sort().join('+')}`, cards: c.shuffle([sayCard(g, true)].concat(b.map(k => sayCard(k, false, [L('try_no')])))), ask: [L('trysay_q')], tell: [L(g)], yes: [L('try_why')] }); }) },
    { id: 'tryord', label: 'Trying again: first, next, last', make: c => ordQ(c, 'tryord', { why: () => [L('try_good')] }) },
    /* week 19: caring for pets */
    { id: 'petneed', label: 'What a pet needs', make: c => { const [pet, n] = nx(c, 'petneed:', ['puppy:hungry', 'puppy:thirsty', 'puppy:sleepy', 'puppy:walk', 'kitten:hungry', 'kitten:thirsty', 'kitten:sleepy']).split(':'), [pic, tell] = PETNEED[n];
      const w = c.shuffle(Object.keys(PETNEED).filter(m => m !== n)).slice(0, c.easy ? 1 : 2).map(m => PETNEED[m][0]);
      return Q({ key: `petneed:${pet}:${n}`, stage: [pet === 'puppy' ? 'd_puppy' : 'm_cat'], cards: c.shuffle([picCard(pic, true)].concat(w.map(p => picCard(p)))), ask: [L('pet_' + n), L('petneed_q')], tell: [L(tell)] }); } },
    { id: 'petyn', label: 'Good for a pet: yes or no', make: c => stageYN(c, 'petyn', PETGOOD, PETBAD, { ask: [L('petyn_q')] }, [L('pet_ok')], [L('pet_no')]) },
    { id: 'petsort', label: 'Sorting: good for a pet or not', make: c => sortQ(c, 'petsort', { ask: L('petsort_q'), groups: yesNoBins('good for a pet', 'pet_ok', 'pet_ok', PETGOOD, 'not for a pet', 'pet_no', 'pet_no', PETBAD) }) },
    /* week 20: tidy up time */
    { id: 'tidysort', label: 'Tidying up: toys and clothes', make: c => sortQ(c, 'tidysort', { ask: L('tidysort_q'),
      groups: { toy: { word: 'toy box', pic: 'f_toybox', name: L('w_toybox'), says: L('in_toybox'), items: pics(PLACE.toy[2]) }, clothes: { word: 'basket', pic: 'f_basket', name: L('w_basket'), says: L('in_basket'), items: pics(PLACE.clothes[2]) } } }) },
    { id: 'tidywhere', label: 'Tidying up: where it goes', make: c => { const pic = nx(c, 'tidywhere:', Object.values(PLACE).flatMap(p => p[2])), pl = placeOf(pic), others = c.shuffle(Object.keys(PLACE).filter(p => p !== pl)).slice(0, c.easy ? 1 : 2);
      return Q({ key: 'tidywhere:' + pic, stage: [pic], cards: c.shuffle([pl].concat(others).map(p => picCard(PLACE[p][0], p === pl, [L(PLACE[pl][1])]))), ask: [L('where_q')], tell: [L(PLACE[pl][1])] }); } },
    { id: 'tidyodd', label: 'Tidying up: which does not belong', make: c => fresh(c, () => { const set = c.pick(Object.keys(PLACE)), odd = c.pick(Object.keys(PLACE).filter(p => p !== set)), pic = c.pick(PLACE[odd][2]);
      return Q({ key: `tidyodd:${set}:${pic}`, cards: c.shuffle([picCard(pic, true)].concat(c.shuffle(PLACE[set][2]).slice(0, 3).map(p => picCard(p)))), ask: [R('new_spy_sort_q', 'Which one does not belong?')], tell: [L(PLACE[odd][1])] }); }) },
    /* week 21: little jobs at home */
    { id: 'jobtool', label: 'Little jobs: what you need', make: c => { const j = nx(c, 'jobtool:', Object.keys(JOB)), pic = JOB[j], w = c.shuffle(Object.values(JOB).filter(p => p !== pic && !(JOBNEAR[j] || []).includes(p))).slice(0, c.easy ? 1 : 2);
      return Q({ key: 'jobtool:' + j, cards: c.shuffle([picCard(pic, true)].concat(w.map(p => picCard(p, false, [L('job_no')])))), ask: [L(j), L('job_q')], tell: [L('job_why')] }); } },
    { id: 'jobyn', label: 'The right thing for the job: yes or no', make: (() => { const yesL = Object.keys(JOB).map(j => j + ':' + JOB[j]), noL = Object.keys(JOB).flatMap(j => Object.values(JOB).filter(p => p !== JOB[j] && !(JOBNEAR[j] || []).includes(p)).map(p => j + ':' + p));
      return c => { const s = side(c, 'jobyn:', yesL, noL), [j, pic] = s.x.split(':'); return yn(c, { key: 'jobyn:' + s.x, stage: [pic], ask: [L(j), L('jobyn_q')], tell: s.yes ? [L('job_why')] : [L('job_no')] }, s.yes); }; })() },
    { id: 'jobord', label: 'Little jobs: first, next, last', make: c => ordQ(c, 'jobord', { q: 'job_q2', why: () => [L('job_why')] }) },
    /* week 22: everyone can play */
    { id: 'inclq', label: 'Someone is alone: what to do', make: c => pickK(c, 'inclq', TOGETHER, () => ['u_whisper', 'u_walkaway', 'u_laugh'], { stage: ['u_leftout'], ask: [L('incl_q')], tell: [L('incl_why')] }, [L('unkind_no')]) },
    { id: 'inclno', label: 'Who is leaving someone out', make: c => pickK(c, 'inclno', LEAVEOUT, () => TOGETHER, { ask: [L('inclno_q')], tell: [L('left_no')] }, [L('is_kind')]) },
    { id: 'inclsort', label: 'Sorting: playing together or leaving out', make: c => sortQ(c, 'inclsort', { ask: L('inclsort_q'), clue: L('kind_clue'),
      groups: { together: { word: 'together', html: ICON('happy'), name: L('bin_together'), says: L('is_kind'), items: pics(TOGETHER) }, out: { word: 'left out', html: ICON('sad'), name: L('bin_leftout'), says: L('left_no'), items: pics(LEAVEOUT) } } }) },
    /* week 23: working it out */
    { id: 'solvesay', label: 'Working it out: what to say', make: c => fresh(c, () => { const pr = c.pick(Object.keys(PROB)), g = c.pick(FIXSAY), b = c.shuffle(RUDE).slice(0, c.easy ? 1 : 2);
      return Q({ key: `solvesay:${pr}:${g}`, stage: [PROB[pr]], cards: c.shuffle([sayCard(g, true)].concat(b.map(k => sayCard(k, false, [L('unkind_no')])))), ask: [L(pr), L('say_q')], tell: [L(g)], yes: [L('solve_why')] }); }) },
    { id: 'solveyn', label: 'A fair way to fix it: yes or no', make: c => stageYN(c, 'solveyn', FAIR, UNFAIR, { ask: [L('fair_q')] }, [L('fair_why')], [L('fair_no')]) },
    { id: 'solvesort', label: 'Sorting: fair or not fair', make: c => sortQ(c, 'solvesort', { ask: L('fairsort_q'), groups: yesNoBins('fair', 'bin_fair', 'fair_why', FAIR, 'not fair', 'bin_notfair', 'fair_no', UNFAIR) }) },
    /* week 24: the second big review has three ways of asking of its own */
    { id: 'belong2', label: 'Which one does not belong: caring and helping', make: c => fresh(c, () => { const toys = PLACE.toy[2], other = PLACE.clothes[2].concat(PLACE.dish[2]);
      const SETS = { cold: [COLDDAY, HOTDAY, () => 'is_hot'], hot: [HOTDAY, COLDDAY, () => 'is_cold'], toy: [toys, other, p => PLACE[placeOf(p)][1]], pet: [PETGOOD, PETBAD, () => 'pet_no'], junk: [PETBAD, PETGOOD, () => 'pet_ok'] };   // [three of these, one of those, what Ollie says about the one]
      const set = c.pick(Object.keys(SETS)), S = SETS[set], pic = c.pick(S[1]);
      return Q({ key: `belong2:${set}:${pic}`, cards: c.shuffle([picCard(pic, true)].concat(c.shuffle(S[0]).slice(0, 3).map(p => picCard(p)))), ask: [R('new_spy_sort_q', 'Which one does not belong?')], tell: [L(S[2](pic))] }); }) },
    { id: 'saymix', label: 'The best thing to say', make: c => { const T = { p_please: Object.keys(ASK).filter(s => s !== 'pa_ball'), p_thanks: Object.keys(THANK), p_ididit: Object.keys(ACC), p_turns: Object.keys(PROB) };
      const NOT = { p_please: ['p_turns'], p_turns: ['p_please'] };   // asking for a turn and sharing a toy are close: those words are never offered against each other
      const sit = nx(c, 'saymix:', Object.values(T).flat()), right = Object.keys(T).find(k => T[k].includes(sit)), w = c.shuffle(Object.keys(T).filter(k => k !== right && !(NOT[right] || []).includes(k))).slice(0, c.easy ? 1 : 2);
      return Q({ key: 'saymix:' + sit, stage: [ASK[sit] || THANK[sit] || ACC[sit] || PROB[sit]], cards: c.shuffle([sayCard(right, true)].concat(w.map(k => sayCard(k, false, [L('pt_no')])))), ask: [L(sit), L('saymix_q')], tell: [sayLine(right)] }); } },
    { id: 'needsort3', label: 'Sorting: hungry, thirsty or sleepy', make: c => sortQ(c, 'needsort3', { ask: L('needsort_q'),
      groups: { food: { word: 'hungry', html: ICON('hungry'), name: L('w_hungry'), says: L('nw_food'), items: pics(NEED.food) }, drink: { word: 'thirsty', html: ICON('thirsty'), name: L('w_thirsty'), says: L('nw_drink'), items: pics(NEED.drink) },
        sleep: { word: 'sleepy', html: ICON('sleepy'), name: L('w_sleepy'), says: L('nw_sleep'), items: pics(NEED.sleep) } } }) },
  ];
  /* one picture is the answer, two others are not (no words on the cards) */
  function oneOf(c, id, right, wrong, o, no) { const pic = nx(c, id + ':', right);
    return Q(Object.assign({ key: id + ':' + pic, cards: c.shuffle([picCard(pic, true)].concat(c.shuffle(wrong).slice(0, 2).map(p => picCard(p, false, no)))) }, o)); }
  /* one picture above, yes and no below */
  function stageYN(c, id, yesL, noL, o, tellYes, tellNo) { const s = side(c, id + ':', yesL, noL); return yn(c, Object.assign({ key: id + ':' + s.x, stage: [s.x], tell: s.yes ? tellYes : tellNo }, o), s.yes); }
  A.game({ id: 'amf', how: L('how'), level: 'K', skills: SK, newLines: NEW });

  /* the steps: [title, what Ollie says, lesson picture, days]; a step is a week of five days; a day is two or three stops;
     a stop: [game, level, skills, questions, kind]. Days: 1 learn it, 2 practice, 3 a new way, 4 mix it up (with earlier weeks), 5 show what you know. */
  const st = (skills, n, kind) => ['amf', 'K', skills.split(' '), n, kind], look = (s, n) => st(s, n, 'look'), story = (s, n) => st(s, n, 'story'), choose = (s, n) => st(s, n, 'choose');
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.feel = { id: 'feel', name: 'Feelings & Friends', sub: 'Ages 3 to 6', icon: 'p_happy_1', col: '#ff6fa8', per: 4,
    lands: [['Feelings Forest', '#3fc46a'], ['Calm Cove', '#2ec4b6'], ['Friendship Village', '#ff9f43'], ['Listening Lake', '#4d96ff'], ['Caring Corner', '#b79bff'], ['Together Town', '#ffb020']],
    kinds: { look: ['Faces', '#ff6fa8', 'p_happy_3'], story: ['Stories', '#4d96ff', 's_cake'], choose: ['What to do', '#3fc46a', 'c_breathe'] },
    steps: [
      ['Happy and sad', 'When we feel happy, we smile. When we feel sad, we might cry. Faces show how we feel!', 'L1', [
        [look('hs', 5), look('name1', 5)],
        [look('hs', 4), look('name1', 5), look('sort1', 3)],
        [look('same1', 5), look('sort1', 3), look('hs name1', 4)],
        [look('hs same1', 4), look('sort1', 3), look('name1', 4)],
        [look('hs name1', 5), look('same1', 4), look('sort1', 3)]]],
      ['Angry and scared', 'Angry faces have eyebrows pulled down. Scared faces have big wide eyes.', 'L2', [
        [look('as', 5), look('name2', 5)],
        [look('as', 4), look('name2', 4), look('sort2', 3)],
        [look('odd2', 4), look('sort2', 3), look('as name2', 4)],
        [look('same2 sort2', 4), look('odd2 as', 4), look('hs name1', 4)],
        [look('as name2', 4), look('odd2 same2 sort2', 4), look('hs sort1', 4)]]],
      ['Surprised and tired', 'Surprised faces go "oh!" with a round mouth. Tired faces yawn.', 'L3', [
        [look('st', 5), look('name3', 5)],
        [look('st', 4), look('name3', 4), look('sort3', 3)],
        [look('odd3', 4), look('same3', 4), look('sort3', 3)],
        [look('st odd3', 4), look('sort3 same3', 4), look('as sort2', 4)],
        [look('st name3', 4), look('odd3 sort3', 4), look('as same2', 4)]]],
      ['What happened?', 'What happens to us can change how we feel. Her ice cream fell. How would you feel?', 'L4', [
        [look('st', 4), story('story', 6)],
        [story('story', 5), story('sfind', 4), story('ssort', 3)],
        [story('match', 5), story('ssort', 3), story('sfind story', 4)],
        [story('story match', 4), story('ssort sfind', 4), look('odd3 same3', 4)],
        [story('story sfind match', 5), story('ssort', 3), look('name3 odd3', 4)]]],
      ['Feelings in my body', 'Our bodies tell us how we feel. A fast heart, hot cheeks, tears or yawns are clues.', 'L5', [
        [story('body', 6), look('bodyface', 4)],
        [story('body', 5), look('bodyface', 6)],
        [story('bodyscene', 5), story('body bodyface', 6)],
        [story('body bodyscene', 4), look('bodyface', 4), story('story match', 4)],
        [story('body bodyface bodyscene', 6), look('st odd3', 3), story('story sfind', 3)]]],
      ['Calming down', 'Big feelings are okay. When you feel angry, take a slow, deep breath, hug your teddy, or find a quiet place.', 'L6', [
        [choose('calm', 5), choose('calmyn', 5)],
        [choose('calm', 4), choose('calmyn', 5), choose('calmsort', 3)],
        [choose('calmno', 4), choose('calmsort', 3), choose('calm calmyn', 4)],
        [choose('calm calmno', 4), choose('calmsort calmyn', 4), story('body bodyface', 4)],
        [choose('calm calmno calmyn calmsort', 6), story('story sfind', 3), look('st name3', 3)]]],
      ['When a friend is sad', 'Every feeling is okay. When a friend is sad, we can be gentle, give a hug, or ask what is wrong.', 'L7', [
        [story('story', 3), choose('comfort', 4), choose('friend', 3)],
        [choose('comfort', 4), choose('friend', 6)],
        [choose('notkind', 4), choose('friend comfort', 6)],
        [choose('comfort notkind', 4), choose('friend', 4), choose('calm calmsort', 4)],
        [choose('comfort notkind friend', 6), choose('calmno calm', 3), story('body story', 3)]]],
      ['Asking for help', 'If you are lost, hurt or scared, find a grown-up you trust and ask for help.', 'L8', [
        [choose('help', 5), choose('helpyn', 5)],
        [choose('help', 4), choose('helpyn', 5), choose('helpsort', 3)],
        [choose('helpno', 4), choose('helpsort', 3), choose('help helpyn', 4)],
        [choose('help helpno', 4), choose('helpsort helpyn', 4), choose('comfort calm', 4)],
        [choose('help helpno helpyn helpsort', 6), choose('friend notkind', 3), choose('calmyn calmsort', 3)]]],
      ['Sharing and taking turns', 'Friends share and take turns. You play, then I play!', 'L9', [
        [choose('share', 4), choose('shareyn', 6)],
        [choose('shareyn', 5), choose('share', 4), choose('sharesort', 3)],
        [choose('shareno', 3), choose('sharesort', 3), choose('share shareyn', 5)],
        [choose('share shareno', 4), choose('sharesort shareyn', 4), choose('help helpsort', 4)],
        [choose('share shareno shareyn sharesort', 6), choose('helpyn friend', 3), choose('calm notkind', 3)]]],
      ['Kind or unkind?', 'Kind things make people feel good. Unkind things hurt. We can always choose kind.', 'L10', [
        [story('kind', 6), choose('kindfind', 4)],
        [story('kind', 4), choose('kindfind', 5), choose('kindsort', 3)],
        [story('kindfeel', 5), choose('kindsort', 3), story('kind kindfind', 4)],
        [story('kind kindfeel', 4), choose('kindfind kindsort', 4), choose('share shareno notkind', 4)],
        [story('kind kindfeel', 4), choose('kindfind kindsort', 4), choose('shareyn comfort help sharesort', 4)]]],
      ['Saying sorry', 'Everyone makes mistakes. Saying sorry and helping fix it makes things better.', 'L11', [
        [story('kind', 3), choose('sorry', 4), choose('fix', 3)],
        [choose('sorry', 4), choose('fix', 5), story('ord11', 3)],
        [story('said', 5), story('ord11', 3), choose('sorry fix', 4)],
        [choose('sorry fix', 4), story('said ord11', 4), story('kind kindsort', 4)],
        [choose('sorry said fix ord11', 6), choose('kindfind notkind', 3), choose('share friend', 3)]]],
      ['Big review', 'You know so much about feelings and friends! Let\'s play a little of everything.', 'L12', [
        [look('st', 3), story('sceneface', 4), choose('calm comfort sorry', 3)],
        [story('sceneface', 4), look('pairscene', 4), story('story body', 3)],
        [choose('belong', 5), look('pairscene sceneface', 4), choose('helpsort kindsort', 3)],
        [look('name3 odd3 same3', 4), story('match bodyscene sfind', 4), choose('belong kind fix', 4)],
        [look('st sceneface pairscene', 4), story('story body kindfeel', 4), choose('belong calmyn helpyn said', 4)]]],
      ['What my body needs', 'Our bodies tell us what they need. A rumbly tummy needs food. A big yawn needs rest.', 'L13', [
        [choose('need', 5), choose('needyn', 5)],
        [choose('need', 4), choose('needsort', 3), choose('needyn', 5)],
        [choose('needsort', 3), choose('need needyn', 6), choose('needyn', 3)],
        [choose('need needyn', 4), choose('needsort', 3), story('body bodyface', 4)],
        [choose('need needyn needsort', 6), choose('calm calmsort', 3), story('body', 3)]]],
      ['Being a good listener', 'Good listeners look at the one who is talking, keep their bodies still, and listen with their ears.', 'L14', [
        [story('lpart', 5), story('listen1', 5)],
        [story('lpart', 4), story('listen1', 4), story('listenord', 3)],
        [story('listenord', 3), story('listen1 lpart', 6), story('listen1', 3)],
        [story('lpart listen1', 4), story('listenord', 3), choose('need needsort', 4)],
        [story('lpart listen1 listenord', 6), choose('needyn', 3), look('name3 sort3', 3)]]],
      ['Please and thank you', 'We say please when we ask for something, and thank you when someone is kind to us.', 'L15', [
        [choose('ptq', 5), choose('politeyn', 5)],
        [choose('ptq', 4), choose('ptsort', 3), choose('politeyn', 5)],
        [choose('ptsort', 3), choose('ptq politeyn', 6), choose('ptq', 3)],
        [choose('ptq politeyn', 4), choose('ptsort', 3), choose('sorry said', 4)],
        [choose('ptq politeyn ptsort', 6), choose('kindsort kindfind', 3), story('listen1', 3)]]],
      ['Telling the truth', 'Everyone has accidents. Telling the truth is brave, and then we help fix it.', 'L16', [
        [story('truthsay', 4), story('truthyn', 6)],
        [story('truthsay', 4), story('truthord', 2), story('truthyn', 6)],
        [story('truthord', 2), story('truthsay truthyn', 6), story('truthyn', 4)],
        [story('truthsay truthyn', 4), story('truthord', 2), choose('sorry fix', 4)],
        [story('truthsay truthyn truthord', 6), choose('ptq', 3), story('ord11 said', 3)]]],
      ['Waiting for a turn', 'Waiting can be hard. While we wait, we can breathe slowly, sing a song, or look at a book.', 'L17', [
        [choose('waitdo', 5), choose('turnnext', 5)],
        [choose('waitdo', 4), choose('waitord', 2), choose('turnnext', 6)],
        [choose('waitord', 2), choose('turnnext waitdo', 6), choose('turnnext', 4)],
        [choose('waitdo turnnext', 4), choose('waitord', 2), choose('calm calmno calmsort', 4)],
        [choose('waitdo turnnext waitord', 6), choose('share sharesort', 3), story('lpart listenord', 3)]]],
      ['Trying again', 'Some things are hard at first. Take a breath and try again. Practice helps us get better!', 'L18', [
        [choose('tryq', 5), choose('trysay', 5)],
        [choose('tryq', 4), choose('tryord', 2), choose('trysay', 6)],
        [choose('tryord', 2), choose('trysay tryq', 6), choose('tryq', 4)],
        [choose('tryq trysay', 4), choose('tryord', 2), choose('waitdo waitord', 4)],
        [choose('tryq trysay tryord', 6), choose('calmyn calmsort', 3), story('truthsay', 3)]]],
      ['Caring for pets', 'Pets need us. They need food, fresh water, a cozy bed and gentle hands.', 'L19', [
        [choose('petneed', 5), choose('petyn', 5)],
        [choose('petneed', 4), choose('petsort', 3), choose('petyn', 5)],
        [choose('petsort', 3), choose('petneed petyn', 6), choose('petyn', 3)],
        [choose('petneed petyn', 4), choose('petsort', 3), choose('need needyn', 4)],
        [choose('petneed petyn petsort', 6), choose('help helpsort', 3), choose('turnnext', 3)]]],
      ['Tidy up time', 'We take care of our things. When we finish playing, we put everything back where it goes.', 'L20', [
        [choose('tidywhere', 5), choose('tidyodd', 5)],
        [choose('tidywhere', 4), choose('tidysort', 3), choose('tidyodd', 5)],
        [choose('tidysort', 3), choose('tidywhere tidyodd', 6), choose('tidywhere', 3)],
        [choose('tidywhere tidyodd', 4), choose('tidysort', 3), choose('petyn petsort', 4)],
        [choose('tidywhere tidyodd tidysort', 6), choose('needsort', 3), story('listen1', 3)]]],
      ['Little jobs at home', 'Everyone can help at home. Watering plants and setting the table are jobs we can do.', 'L21', [
        [choose('jobtool', 5), choose('jobyn', 5)],
        [choose('jobtool', 4), choose('jobord', 3), choose('jobyn', 5)],
        [choose('jobord', 3), choose('jobtool jobyn', 6), choose('jobyn', 3)],
        [choose('jobtool jobyn', 4), choose('jobord', 3), choose('tidywhere tidysort', 4)],
        [choose('jobtool jobyn jobord', 6), choose('tryq tryord', 3), choose('petneed', 3)]]],
      ['Everyone can play', 'Nobody likes to be left out. We can ask, "Do you want to play with us?"', 'L22', [
        [choose('inclq', 5), choose('inclno', 5)],
        [choose('inclq', 4), choose('inclsort', 3), choose('inclno', 5)],
        [choose('inclsort', 3), choose('inclq inclno', 6), choose('inclno', 3)],
        [choose('inclq inclno', 4), choose('inclsort', 3), story('kind kindsort', 4)],
        [choose('inclq inclno inclsort', 6), choose('comfort friend', 3), choose('ptsort', 3)]]],
      ['Working it out', 'When friends want the same thing, we can take turns, share, or ask a grown-up for help.', 'L23', [
        [choose('solvesay', 5), choose('solveyn', 5)],
        [choose('solvesay', 4), choose('solvesort', 3), choose('solveyn', 5)],
        [choose('solvesort', 3), choose('solvesay solveyn', 6), choose('solveyn', 3)],
        [choose('solvesay solveyn', 4), choose('solvesort', 3), choose('share shareno sharesort', 4)],
        [choose('solvesay solveyn solvesort', 6), choose('inclno inclsort', 3), story('sorry ord11', 3)]]],
      ['Super review', 'You learned so much about caring and helping! Let\'s play a little of everything.', 'L24', [
        [choose('belong2', 4), choose('saymix', 4), choose('need petneed', 3)],
        [choose('saymix', 4), choose('needsort3', 3), choose('jobtool tidywhere', 4)],
        [choose('needsort3', 3), choose('belong2 saymix', 5), story('listenord truthord', 3)],
        [choose('belong2 saymix', 4), choose('needsort3 petsort', 4), choose('tryq waitdo inclq solveyn', 4)],
        [choose('belong2 saymix needsort3', 6), story('truthyn politeyn', 3), choose('jobord tidyodd turnnext', 3)]]],
    ] };
})(window.LG = window.LG || {});

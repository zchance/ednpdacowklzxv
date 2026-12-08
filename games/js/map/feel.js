/* Feelings & Friends: a trail of Ollie's Adventure Map (js/map.js). Ages 3 to 6.
   Naming feelings from faces, then from what happened, then what helps (calming down, comforting, asking for help),
   then being a friend (sharing, kind or unkind, saying sorry). Pictures: img/map/<id>.webp, made with tools/map-art/feel.json. */
(function (LG) {
  const A = LG.aq, NEW = {
    how: 'Listen to Ollie, then tap the picture.',
    who_happy: 'Who looks happy?', who_sad: 'Who looks sad?', who_angry: 'Who looks angry?', who_scared: 'Who looks scared?', who_surprised: 'Who looks surprised?', who_tired: 'Who looks tired?',
    w_happy: 'Happy.', w_sad: 'Sad.', w_angry: 'Angry.', w_scared: 'Scared.', w_surprised: 'Surprised.', w_tired: 'Tired.',
    why_happy: 'A big smile shows happy.', why_sad: 'Tears and a turned-down mouth show sad.', why_angry: 'Eyebrows pulled down and a red face show angry.',
    why_scared: 'Wide eyes and hands up show scared.', why_surprised: 'Eyebrows up and a round mouth show surprised.', why_tired: 'A big yawn and sleepy eyes show tired.',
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
    kind_q: 'Is this kind or unkind?', kind_clue: 'Is everyone happy in the picture?', w_kind: 'Kind.', w_unkind: 'Unkind.', is_kind: 'That is kind!', is_unkind: 'That is unkind.',
    sorry_q: 'What is a good thing to say?', sorry_clue: 'What would you like to hear?', sorry_why: 'Saying sorry helps make it better.',
    o_bump: 'He bumped into her by accident.', u_knock: 'He knocked down her tower.', u_grab: 'He grabbed her toy.',
    p_sorry: "I'm sorry! Are you okay?", p_haha: 'Ha ha!', p_away: 'Go away!', p_notme: 'It was not me!',
  };
  const L = k => ({ k: 'new_am_feel_' + k, t: NEW[k] });
  const FEELS = ['happy', 'sad', 'angry', 'scared', 'surprised', 'tired'];
  /* feelings that are fair answers to the same face or story are never offered together as right and wrong */
  const CLOSE = { happy: ['surprised'], sad: ['angry', 'tired', 'scared'], angry: ['sad'], scared: ['surprised', 'sad'], surprised: ['happy', 'scared'], tired: ['sad'] };
  const faces = f => [1, 2, 3, 4].map(i => `p_${f}_${i}`);
  const feelGroups = list => Object.fromEntries(list.map(f => [f, { pics: faces(f), word: f, says: L('w_' + f) }]));
  const SCENES = { s_cake: 'happy', s_icecream: 'happy', s_tower: 'sad', s_balloon: 'sad', s_mud: 'angry', s_broken: 'angry', s_storm: 'scared', s_dog: 'scared', s_present: 'surprised', s_butterfly: 'surprised', s_bed: 'tired', s_bench: 'tired' };
  const BODY = { b_tears: 'sad', b_fists: 'angry', b_shake: 'scared', b_yawn: 'tired', b_smile: 'happy', b_jump: 'surprised' };
  const KIND = ['k_hugfriend', 'k_ask', 'k_give', 'k_tissue', 'k_turns', 'k_crayons', 'k_flower', 'o_sorry', 'o_fixtower'];
  const UNKIND = ['u_laugh', 'u_walkaway', 'u_whisper', 'u_grab', 'u_push', 'u_knock', 'u_leftout'];

  /* name the feeling from a face (only the feelings of this step are used) */
  const faceQ = list => c => { const f = A.fresh(c, list, 'fq:'), groups = feelGroups(list);
    const it = A.pick(c, { key: 'face', groups, right: f, not: list.length > 2 ? CLOSE[f] : [], ask: L('who_' + f), clue: L('face_clue'), why: L('why_' + f), n: list.length === 2 ? (c.easy ? 2 : 3) : list.length === 4 ? 3 : (c.easy ? 3 : 4) });
    it.key = 'fq:' + f; return it; };
  const SK = [
    { id: 'hs', label: 'Happy and sad faces', make: faceQ(['happy', 'sad']) },
    { id: 'as', label: 'Angry and scared faces', make: faceQ(['happy', 'sad', 'angry', 'scared']) },
    { id: 'st', label: 'Surprised and tired faces', make: faceQ(FEELS) },
    { id: 'story', label: 'How someone feels from what happened', make: c => { const pic = A.fresh(c, Object.keys(SCENES), 'story:');
      return A.scene(c, { key: 'story', n: 3, groups: feelGroups(FEELS), clue: L('story_clue'), scene: { pic, ask: L('how_feel'), ok: SCENES[pic], not: CLOSE[SCENES[pic]], why: L(pic) } }); } },
    { id: 'body', label: 'Feelings from body clues', make: c => { const b = A.fresh(c, Object.keys(BODY), 'body:');
      const it = A.pick(c, { key: 'body', groups: feelGroups(FEELS), right: BODY[b], not: CLOSE[BODY[b]], ask: L(b), why: L('w_' + BODY[b]), words: true, n: 3 }); it.key = 'body:' + b; it.target = '<span class="aq-ask">?</span>'; return it; } },
    { id: 'calm', label: 'Ways to calm down', make: c => A.pick(c, { key: 'calm', groups: { calm: { pics: ['c_breathe', 'c_teddy', 'c_book', 'c_draw', 'c_hug'], word: 'calm' }, no: { pics: ['n_throw', 'n_shout', 'n_stomp', 'n_kick'], word: 'not calm', says: L('calm_no') } }, right: 'calm', ask: L('calm_q'), clue: L('calm_clue'), why: L('calm_why'), n: 3 }) },
    { id: 'comfort', label: 'Helping a sad friend', make: c => A.pick(c, { key: 'comfort', groups: { kind: { pics: ['k_hugfriend', 'k_ask', 'k_give', 'k_tissue'], word: 'kind' }, no: { pics: ['u_laugh', 'u_walkaway', 'u_whisper'], word: 'unkind', says: L('unkind_no') } }, right: 'kind', ask: L('comfort_q'), clue: L('comfort_clue'), why: L('comfort_why'), n: 3 }) },
    { id: 'help', label: 'Who can help', make: c => A.pick(c, { key: 'help', groups: { yes: { pics: ['h_mom', 'h_teacher', 'h_police', 'h_doctor', 'h_grandpa'], word: 'helper' }, no: { pics: ['x_baby', 'x_cat', 'x_teddy', 'x_fish'], word: 'not a helper', says: L('help_no') } }, right: 'yes', ask: L('help_q'), clue: L('help_clue'), why: L('help_why'), n: 3 }) },
    { id: 'share', label: 'Sharing and taking turns', make: c => A.pick(c, { key: 'share', groups: { yes: { pics: ['k_turns', 'k_crayons', 'k_give', 'o_fixtower'], word: 'sharing' }, no: { pics: ['u_grab', 'u_push', 'u_knock'], word: 'not sharing', says: L('unkind_no') } }, right: 'yes', ask: L('share_q'), clue: L('share_clue'), why: L('share_why'), n: 3 }) },
    { id: 'kind', label: 'Kind or unkind', make: c => { const pic = A.fresh(c, KIND.concat(UNKIND), 'kind:'), ok = KIND.includes(pic) ? 'kind' : 'unkind';
      return A.scene(c, { key: 'kind', n: 2, groups: { kind: { pics: ['i_kind'], word: 'kind', says: L('w_kind') }, unkind: { pics: ['i_unkind'], word: 'unkind', says: L('w_unkind') } }, clue: L('kind_clue'), scene: { pic, ask: L('kind_q'), ok, why: L(ok === 'kind' ? 'is_kind' : 'is_unkind') } }); } },
    { id: 'sorry', label: 'Saying sorry', make: c => { const pic = A.fresh(c, ['o_bump', 'u_knock', 'u_grab'], 'sorry:'), bad = c.shuffle(['p_haha', 'p_away', 'p_notme']).slice(0, c.easy ? 1 : 2);
      const cards = c.shuffle(['p_sorry'].concat(bad)).map(k => ({ id: k, label: NEW[k], ok: k === 'p_sorry', cls: 'aq-card aq-say', html: `<span class="aq-phrase">${NEW[k]}</span>`, hear: [L(k)] }));
      const ask = [L(pic), L('sorry_q')];
      return { key: 'sorry:' + pic, type: 'sorry', answer: 'p_sorry', cards, cls: 'aq aq-scene n' + cards.length,
        board: it => `<div class="aq-board"><div class="aq-stage">${A.img(pic)}</div><div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`,
        caption: NEW[pic] + ' ' + NEW.sorry_q, prompt: ask, target: '<span class="aq-ask">?</span>',
        hint2: [L('sorry_clue')].concat(ask), hint2Caption: NEW.sorry_clue, hint2Drop: true, hint3: [L('p_sorry')], hint3Caption: NEW.p_sorry + ' Can you tap it?',
        right: () => ({ caption: 'Yes! ' + NEW.sorry_why, parts: [{ k: 'fb_yes', t: 'Yes!' }, L('sorry_why')] }), wrong: () => ({ caption: 'Would that help?', parts: [{ k: 'fb_try', t: "Let's try another one." }] }) }; } },
  ];
  A.game({ id: 'amf', how: L('how'), level: 'K', skills: SK, newLines: NEW });

  /* the steps: [title, what Ollie says, lesson picture, stops]; a stop: [game, level, skills, questions, kind] */
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.feel = { id: 'feel', name: 'Feelings & Friends', sub: 'Ages 3 to 6', icon: 'p_happy_1', col: '#ff6fa8', per: 4,
    lands: [['Feelings Forest', '#3fc46a'], ['Calm Cove', '#2ec4b6'], ['Friendship Village', '#ff9f43']],
    kinds: { look: ['Faces', '#ff6fa8', 'p_happy_3'], story: ['Stories', '#4d96ff', 's_cake'], choose: ['What to do', '#3fc46a', 'c_breathe'] },
    steps: [
      ['Happy and sad', 'When we feel happy, we smile. When we feel sad, we might cry. Faces show how we feel!', 'L1', [['amf', 'K', ['hs'], 6, 'look']]],
      ['Angry and scared', 'Angry faces have eyebrows pulled down. Scared faces have big wide eyes.', 'L2', [['amf', 'K', ['as'], 6, 'look']]],
      ['Surprised and tired', 'Surprised faces go "oh!" with a round mouth. Tired faces yawn.', 'L3', [['amf', 'K', ['st'], 6, 'look']]],
      ['What happened?', 'What happens to us can change how we feel. Her ice cream fell. How would you feel?', 'L4', [['amf', 'K', ['st'], 3, 'look'], ['amf', 'K', ['story'], 5, 'story']]],
      ['Feelings in my body', 'Our bodies tell us how we feel. A fast heart, hot cheeks, tears or yawns are clues.', 'L5', [['amf', 'K', ['body'], 6, 'story']]],
      ['Calming down', 'Big feelings are okay. When you feel angry, take a slow, deep breath, hug your teddy, or find a quiet place.', 'L6', [['amf', 'K', ['calm'], 6, 'choose']]],
      ['When a friend is sad', 'Every feeling is okay. When a friend is sad, we can be gentle, give a hug, or ask what is wrong.', 'L7', [['amf', 'K', ['story'], 3, 'story'], ['amf', 'K', ['comfort'], 4, 'choose']]],
      ['Asking for help', 'If you are lost, hurt or scared, find a grown-up you trust and ask for help.', 'L8', [['amf', 'K', ['help'], 6, 'choose']]],
      ['Sharing and taking turns', 'Friends share and take turns. You play, then I play!', 'L9', [['amf', 'K', ['share'], 6, 'choose']]],
      ['Kind or unkind?', 'Kind things make people feel good. Unkind things hurt. We can always choose kind.', 'L10', [['amf', 'K', ['kind'], 6, 'story']]],
      ['Saying sorry', 'Everyone makes mistakes. Saying sorry and helping fix it makes things better.', 'L11', [['amf', 'K', ['kind'], 3, 'story'], ['amf', 'K', ['sorry'], 4, 'choose']]],
      ['Big review', 'You know so much about feelings and friends! Let\'s play a little of everything.', 'L12', [['amf', 'K', ['st'], 3, 'look'], ['amf', 'K', ['story', 'body'], 3, 'story'], ['amf', 'K', ['calm', 'comfort', 'sorry'], 3, 'choose']]],
    ] };
})(window.LG = window.LG || {});

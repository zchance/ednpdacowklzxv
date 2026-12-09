/* Feelings & Friends: a trail of Ollie's Adventure Map (js/map.js). Ages 3 to 6.
   Naming feelings from faces, then from what happened, then what helps (calming down, comforting, asking for help),
   then being a friend (sharing, kind or unkind, saying sorry). Pictures: img/map/<id>.webp, made with tools/map-art/feel.json.
   Every step is a WEEK of five days (learn it, practise, a new way, mix it up, show what you know); every week has at least
   three ways of asking of its own, and days 4 and 5 bring back earlier weeks. Checked by tools/t-map-feel.js. */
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
    const it = { key: o.key, type: o.key.split(':')[0], answer: ok.id, cards, cls: (o.stage ? 'aq aq-scene n' : 'aq n') + cards.length,
      caption: txt(o.ask), prompt: o.ask, target: '<span class="aq-ask">?</span>',
      hint2: (o.clue ? [o.clue] : []).concat(o.ask), hint2Caption: o.clue ? o.clue.t : 'One is gone. ' + txt(o.ask), hint2Drop: true,
      hint3: o.tell, hint3Caption: txt(o.tell) + ' Can you tap it?',
      right: () => ({ caption: praise.t + ' ' + txt(yes), parts: [praise].concat(yes) }),
      wrong: cd => { const x = cards.find(y => y.id === (cd && cd.id)), w = (x && x.no) || []; return { caption: w.length ? txt(w) : 'Look again.', parts: w.concat([TRY]) }; } };
    if (o.stage) { it.board = me => `<div class="aq-board"><div class="aq-stage"${o.stage.length > 1 ? ' style="gap:2vmin"' : ''}>${o.stage.map(p => stageImg(p, o.stage.length > 1)).join('')}</div><div class="cards">${me.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`;
      it.onHint = h => { if (h >= 2 && typeof document !== 'undefined' && document.querySelector) { const e = document.querySelector('.aq-stage'); if (e) e.classList.add('aq-look'); } }; }
    return it;
  }
  const yn = (c, o, yes) => Q(Object.assign({ cards: ynCards(yes), praise: yes ? YES : GREAT }, o));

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
    /* week 2: angry and scared */
    { id: 'as', label: 'Angry and scared faces', make: faceQ(F4) },
    { id: 'name2', label: 'Naming angry and scared', make: nameQ('name2', F4) },
    { id: 'odd2', label: 'Who feels different: four feelings', make: oddQ('odd2', F4) },
    { id: 'same2', label: 'Same feeling or different: four feelings', make: sameQ('same2', F4) },
    /* week 3: surprised and tired */
    { id: 'st', label: 'Surprised and tired faces', make: faceQ(FEELS) },
    { id: 'name3', label: 'Naming all six feelings', make: nameQ('name3', FEELS) },
    { id: 'odd3', label: 'Who feels different: six feelings', make: oddQ('odd3', FEELS) },
    { id: 'same3', label: 'Same feeling or different: six feelings', make: sameQ('same3', FEELS) },
    /* week 4: what happened */
    { id: 'story', label: 'How someone feels from what happened', make: c => { const pic = A.fresh(c, Object.keys(SCENES), 'story:');
      return A.scene(c, { key: 'story', n: 3, groups: feelGroups(FEELS), clue: L('story_clue'), scene: { pic, ask: L('how_feel'), ok: SCENES[pic], not: CLOSE[SCENES[pic]], why: L(pic) } }); } },
    { id: 'sfind', label: 'Finding a feeling in a story picture', make: c => { const [f, pic] = nx(c, 'sfind:', Object.keys(SCENES).map(s => SCENES[s] + ':' + s)).split(':');
      return Q({ key: `sfind:${f}:${pic}`, cards: c.shuffle([sceneCard(pic, true)].concat(farScenes(c, f, 2))), ask: [L('who_' + f)], clue: L('story_clue'), tell: [L(pic)] }); } },
    { id: 'match', label: 'Matching a face to a story', make: c => { const [f, p] = nx(c, 'match:', FEELS.flatMap(g => faces(g).map(x => g + ':' + x))).split(':'), pic = c.pick(scenesOf(f));
      return Q({ key: `match:${f}:${p}`, stage: [p], cards: c.shuffle([sceneCard(pic, true)].concat(farScenes(c, f, 2))), ask: [L('match_q')], clue: L('face_clue'), tell: [L(pic)] }); } },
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
    /* week 7: when a friend is sad */
    { id: 'comfort', label: 'Helping a sad friend', make: c => A.pick(c, { key: 'comfort', groups: { kind: { pics: GENTLE, word: 'kind' }, no: { pics: HURT, word: 'unkind', says: L('unkind_no') } }, right: 'kind', ask: L('comfort_q'), clue: L('comfort_clue'), why: L('comfort_why'), n: 3 }) },
    { id: 'notkind', label: 'What is not kind to a sad friend', make: c => oneOf(c, 'notkind', HURT.concat('u_leftout'), GENTLE, { ask: [L('notkind_q')], clue: L('kind_clue'), tell: [L('unkind_no')] }, [L('is_kind')]) },
    { id: 'friend', label: 'A sad friend: what a kind friend does next', make: c => { const [who, pic] = nx(c, 'friend:', faces('sad').concat(scenesOf('sad')).flatMap(s => GENTLE.map(k => s + ':' + k))).split(':');
      return Q({ key: `friend:${who}:${pic}`, stage: [who], cards: c.shuffle([picCard(pic, true)].concat(c.shuffle(HURT).slice(0, 2).map(u => picCard(u, false, [L('unkind_no')])))), ask: [L('comfort_q')], clue: L('comfort_clue'), tell: [L('comfort_why')] }); } },
    /* week 8: asking for help */
    { id: 'help', label: 'Who can help', make: c => A.pick(c, { key: 'help', groups: { yes: { pics: HELPER, word: 'helper' }, no: { pics: NOHELP, word: 'not a helper', says: L('help_no') } }, right: 'yes', ask: L('help_q'), clue: L('help_clue'), why: L('help_why'), n: 3 }) },
    { id: 'helpno', label: 'Who cannot help', make: c => oneOf(c, 'helpno', NOHELP, HELPER, { ask: [L('helpno_q')], clue: L('help_why'), tell: [L('help_no')] }, [L('help_why')]) },
    { id: 'helpyn', label: 'Can this one help: yes or no', make: c => stageYN(c, 'helpyn', HELPER, NOHELP, { ask: [L('helpyn_q')], clue: L('help_clue') }, [L('help_why')], [L('help_no')]) },
    /* week 9: sharing and taking turns */
    { id: 'share', label: 'Sharing and taking turns', make: c => A.pick(c, { key: 'share', groups: { yes: { pics: SHARE, word: 'sharing' }, no: { pics: NOSHARE, word: 'not sharing', says: L('unkind_no') } }, right: 'yes', ask: L('share_q'), clue: L('share_clue'), why: L('share_why'), n: 3 }) },
    { id: 'shareno', label: 'Who is not sharing', make: c => oneOf(c, 'shareno', NOSHARE, SHARE, { ask: [L('shareno_q')], clue: L('share_clue'), tell: [L('unkind_no')] }, [L('share_why')]) },
    { id: 'shareyn', label: 'Are they sharing: yes or no', make: c => stageYN(c, 'shareyn', SHARE, NOSHARE, { ask: [L('shareyn_q')], clue: L('share_clue') }, [L('share_why')], [L('unkind_no')]) },
    /* week 10: kind or unkind */
    { id: 'kind', label: 'Kind or unkind', make: c => { const pic = A.fresh(c, KIND.concat(UNKIND), 'kind:'), ok = KIND.includes(pic) ? 'kind' : 'unkind';
      return A.scene(c, { key: 'kind', n: 2, groups: { kind: { pics: ['i_kind'], word: 'kind', says: L('w_kind') }, unkind: { pics: ['i_unkind'], word: 'unkind', says: L('w_unkind') } }, clue: L('kind_clue'), scene: { pic, ask: L('kind_q'), ok, why: L(ok === 'kind' ? 'is_kind' : 'is_unkind') } }); } },
    { id: 'kindfind', label: 'Finding the kind one', make: c => oneOf(c, 'kindfind', KIND, UNKIND, { ask: [L('kindfind_q')], clue: L('kind_clue'), tell: [L('is_kind')] }, [L('unkind_no')]) },
    { id: 'kindfeel', label: 'How kind and unkind things make a friend feel', make: c => { const pic = nx(c, 'kindfeel:', GLAD.concat(UNKIND)), f = GLAD.includes(pic) ? 'happy' : 'sad';
      return Q({ key: 'kindfeel:' + pic, stage: [pic], cards: c.shuffle([wordCard(c, f, true), wordCard(c, f === 'happy' ? 'sad' : 'happy')]), ask: [L('kindfeel_q')], clue: L('kind_clue'), tell: [L(f === 'happy' ? 'is_kind' : 'is_unkind'), L('w_' + f)] }); } },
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
  ];
  /* one picture is the answer, two others are not (no words on the cards) */
  function oneOf(c, id, right, wrong, o, no) { const pic = nx(c, id + ':', right);
    return Q(Object.assign({ key: id + ':' + pic, cards: c.shuffle([picCard(pic, true)].concat(c.shuffle(wrong).slice(0, 2).map(p => picCard(p, false, no)))) }, o)); }
  /* one picture above, yes and no below */
  function stageYN(c, id, yesL, noL, o, tellYes, tellNo) { const s = side(c, id + ':', yesL, noL); return yn(c, Object.assign({ key: id + ':' + s.x, stage: [s.x], tell: s.yes ? tellYes : tellNo }, o), s.yes); }
  A.game({ id: 'amf', how: L('how'), level: 'K', skills: SK, newLines: NEW });

  /* the steps: [title, what Ollie says, lesson picture, days]; a step is a week of five days; a day is two or three stops;
     a stop: [game, level, skills, questions, kind]. Days: 1 learn it, 2 practise, 3 a new way, 4 mix it up (with earlier weeks), 5 show what you know. */
  const st = (skills, n, kind) => ['amf', 'K', skills.split(' '), n, kind], look = (s, n) => st(s, n, 'look'), story = (s, n) => st(s, n, 'story'), choose = (s, n) => st(s, n, 'choose');
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.feel = { id: 'feel', name: 'Feelings & Friends', sub: 'Ages 3 to 6', icon: 'p_happy_1', col: '#ff6fa8', per: 4,
    lands: [['Feelings Forest', '#3fc46a'], ['Calm Cove', '#2ec4b6'], ['Friendship Village', '#ff9f43']],
    kinds: { look: ['Faces', '#ff6fa8', 'p_happy_3'], story: ['Stories', '#4d96ff', 's_cake'], choose: ['What to do', '#3fc46a', 'c_breathe'] },
    steps: [
      ['Happy and sad', 'When we feel happy, we smile. When we feel sad, we might cry. Faces show how we feel!', 'L1', [
        [look('hs', 5), look('name1', 5)],
        [look('hs', 5), look('name1', 6)],
        [look('same1', 5), look('hs name1', 6)],
        [look('hs', 4), look('same1', 4), look('name1', 4)],
        [look('hs name1', 6), look('same1', 6)]]],
      ['Angry and scared', 'Angry faces have eyebrows pulled down. Scared faces have big wide eyes.', 'L2', [
        [look('as', 5), look('name2', 5)],
        [look('as', 6), look('name2', 5)],
        [look('odd2', 5), look('as name2', 6)],
        [look('same2', 4), look('odd2 as', 4), look('hs name1', 4)],
        [look('as name2', 4), look('odd2 same2', 4), look('hs same1', 4)]]],
      ['Surprised and tired', 'Surprised faces go "oh!" with a round mouth. Tired faces yawn.', 'L3', [
        [look('st', 5), look('name3', 5)],
        [look('st', 5), look('name3', 6)],
        [look('odd3', 5), look('same3', 6)],
        [look('st odd3', 4), look('name3 same3', 4), look('as odd2', 4)],
        [look('st name3', 4), look('odd3 same3', 4), look('as same2', 4)]]],
      ['What happened?', 'What happens to us can change how we feel. Her ice cream fell. How would you feel?', 'L4', [
        [look('st', 4), story('story', 6)],
        [story('story', 6), story('sfind', 5)],
        [story('match', 5), story('sfind story', 6)],
        [story('story match', 5), story('sfind', 3), look('odd3 same3', 4)],
        [story('story sfind match', 6), look('name3 odd3', 6)]]],
      ['Feelings in my body', 'Our bodies tell us how we feel. A fast heart, hot cheeks, tears or yawns are clues.', 'L5', [
        [story('body', 6), look('bodyface', 4)],
        [story('body', 5), look('bodyface', 6)],
        [story('bodyscene', 5), story('body bodyface', 6)],
        [story('body bodyscene', 4), look('bodyface', 4), story('story match', 4)],
        [story('body bodyface bodyscene', 6), look('st odd3', 3), story('story sfind', 3)]]],
      ['Calming down', 'Big feelings are okay. When you feel angry, take a slow, deep breath, hug your teddy, or find a quiet place.', 'L6', [
        [choose('calm', 5), choose('calmyn', 5)],
        [choose('calm', 5), choose('calmyn', 6)],
        [choose('calmno', 4), choose('calm calmyn', 6)],
        [choose('calm calmno', 4), choose('calmyn', 4), story('body bodyface', 4)],
        [choose('calm calmno calmyn', 6), story('story sfind', 3), look('st name3', 3)]]],
      ['When a friend is sad', 'Every feeling is okay. When a friend is sad, we can be gentle, give a hug, or ask what is wrong.', 'L7', [
        [story('story', 3), choose('comfort', 4), choose('friend', 3)],
        [choose('comfort', 4), choose('friend', 6)],
        [choose('notkind', 4), choose('friend comfort', 6)],
        [choose('comfort notkind', 4), choose('friend', 4), choose('calm calmyn', 4)],
        [choose('comfort notkind friend', 6), choose('calmno calm', 3), story('body story', 3)]]],
      ['Asking for help', 'If you are lost, hurt or scared, find a grown-up you trust and ask for help.', 'L8', [
        [choose('help', 5), choose('helpyn', 5)],
        [choose('help', 5), choose('helpyn', 6)],
        [choose('helpno', 4), choose('help helpyn', 6)],
        [choose('help helpno', 4), choose('helpyn', 4), choose('comfort calm', 4)],
        [choose('help helpno helpyn', 6), choose('friend notkind', 3), choose('calmyn', 3)]]],
      ['Sharing and taking turns', 'Friends share and take turns. You play, then I play!', 'L9', [
        [choose('share', 4), choose('shareyn', 6)],
        [choose('shareyn', 5), choose('share shareyn', 6)],
        [choose('shareno', 3), choose('share', 4), choose('shareyn', 4)],
        [choose('share shareno', 4), choose('shareyn', 4), choose('help comfort', 4)],
        [choose('share shareno shareyn', 6), choose('helpyn friend', 3), choose('calm notkind', 3)]]],
      ['Kind or unkind?', 'Kind things make people feel good. Unkind things hurt. We can always choose kind.', 'L10', [
        [story('kind', 6), choose('kindfind', 4)],
        [story('kind', 5), choose('kindfind', 6)],
        [story('kindfeel', 5), story('kind', 3), choose('kindfind', 3)],
        [story('kind kindfeel', 4), choose('kindfind', 4), choose('share shareno notkind', 4)],
        [story('kind kindfeel', 4), choose('kindfind', 4), choose('shareyn comfort help calm', 4)]]],
      ['Saying sorry', 'Everyone makes mistakes. Saying sorry and helping fix it makes things better.', 'L11', [
        [story('kind', 3), choose('sorry', 4), choose('fix', 3)],
        [choose('sorry', 4), choose('fix', 6)],
        [story('said', 5), choose('sorry fix', 6)],
        [choose('sorry fix', 4), story('said', 4), story('kind kindfeel', 4)],
        [choose('sorry said fix', 6), choose('kindfind notkind', 3), choose('share friend', 3)]]],
      ['Big review', 'You know so much about feelings and friends! Let\'s play a little of everything.', 'L12', [
        [look('st', 3), story('sceneface', 4), choose('calm comfort sorry', 3)],
        [story('sceneface', 4), look('pairscene', 4), story('story body', 3)],
        [choose('belong', 5), look('pairscene sceneface', 4), choose('help share', 3)],
        [look('name3 odd3 same3', 4), story('match bodyscene sfind', 4), choose('belong kind fix', 4)],
        [look('st sceneface pairscene', 4), story('story body kindfeel', 4), choose('belong calmyn helpyn said', 4)]]],
    ] };
})(window.LG = window.LG || {});

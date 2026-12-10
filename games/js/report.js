/* Grown-up reports (PROG-002..010, SKIP-028): one screen across all ten games, a report for each game, and the warm-up check card.
   Everything here only reads what is already stored on the device. It builds HTML for the grown-up area (js/app.js) and a plain-text
   summary for record keeping. No child ever sees these screens: they sit behind the grown-up check. */
(function (LG) {
  const { store: S, data: D } = LG;
  const kit = () => LG.kit;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = x => Math.round(x * 100) + '%';
  const LV = ['B', 'K', '1', '2', '3'];
  const LVN = l => (kit().LVN[l] || l);
  const gname = id => (D.GAMES.find(g => g.id === id) || { name: id }).name;
  const games = () => D.GAMES.filter(g => g.play && (g.id === 'sh' || kit().has(g.id))).map(g => g.id);
  const dayStr = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const recs = (p, id) => S.db.items.filter(i => i.p === p.id && (i.g || 'sh') === id);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  /* ---- one model for every game: levels, skills, where each skill stands ---- */
  function shState(p, s, demo) {
    const ov = p.overrides[s.id], st = S.skillStats(p.id, s.id);
    if (ov) return ov === 'mastered' ? 'mastered' : 'needs review';
    if (S.skillStatus(p, s.id) === 'mastered') return 'mastered';
    if (st.scored >= 10 && st.acc < 0.6) return 'needs review';
    if (demo.includes(s.level)) return 'shown in a check';
    return st.n || st.scored ? 'practicing' : 'not started';
  }
  function model(p, id) {
    const its = recs(p, id), days = Array.from(new Set(its.map(i => i.d))).sort(), out = { id, name: gname(id), days: days.length, last: days[days.length - 1] || '', its };
    if (id === 'sh') {
      const demo = (p.shPlace && p.shPlace.demo) || [], open = LV.filter(l => p.unlocked[l] && D.SKILLS.some(s => s.level === l));
      out.top = open[open.length - 1] || 'B'; out.hold = !!p.shHold; out.demo = demo;
      out.level = open.find(l => !S.levelComplete(p, l) && !demo.includes(l)) || out.top;
      out.skills = D.SKILLS.map(s => { const st = S.skillStats(p.id, s.id); return { level: s.level, id: s.id, key: s.id, label: s.label, state: shState(p, s, demo), n: st.n, scored: st.scored, acc: st.acc, hints: st.hints, days: st.sessions, set: !!p.overrides[s.id] }; });
      out.rounds = null;
    } else {
      const K = kit(), game = K.games[id], g = K.gp(p, id);
      out.top = K.LV[K.topOf(p, id)]; out.hold = !!g.hold; out.demo = g.demo || []; out.level = K.recLevel(p, id); out.rounds = g.rounds || 0; out.allDone = !!g.done;
      out.skills = [];
      LV.forEach(l => (K.skillsOf(game, l) || []).forEach(s => { const st = K.skillStat(p.id, id, s.id), key = id + ':' + s.id; out.skills.push({ level: l, id: s.id, key, label: s.label, state: K.skillState(p, id, l, s.id), n: st.n, scored: st.scored, acc: st.acc, hints: st.hints, days: st.sessions, set: !!(p.overrides || {})[key] }); }));
    }
    const at = out.skills.filter(s => s.level === out.level);
    out.cur = at.find(s => s.state !== 'mastered') || null;
    out.mastered = at.filter(s => s.state === 'mastered').length; out.atLevel = at.length;
    const sc = at.reduce((a, s) => a + s.scored, 0); out.acc = sc ? at.reduce((a, s) => a + s.acc * s.scored, 0) / sc : null; out.scored = sc;
    return out;
  }
  const pill = st => `<span class="pill ${st.replace(/ /g, '-')}">${esc(st)}</span>`;
  const weekSec = (p, id) => [0, 1, 2, 3, 4, 5, 6].reduce((a, n) => a + (((p.gtime || {})[dayStr(n)] || {})[id] || 0), 0);
  const mins = sec => (sec ? Math.max(1, Math.round(sec / 60)) : 0);

  /* ---- things to try away from the screen (PROG-007) ---- */
  const OFF = {
    amf: 'Name feelings together during the day: "You look proud!", "I feel tired." Read a picture book and ask how each person feels and why.',
    'amf:hs': 'Make happy and sad faces in a mirror together and name them. Point out smiles and tears in picture books.',
    'amf:as': 'Make angry and scared faces in the mirror. Talk about what made you feel angry or scared once, and what helped.',
    'amf:st': 'Play "guess my face": make a happy, sad, angry, scared, surprised or tired face and let the child name it, then swap.',
    'amf:story': 'When something happens (a toy breaks, a friend visits) ask "How do you feel?" and "How would you feel if...?"',
    'amf:body': 'Notice body clues together: "Your fists are tight, are you feeling angry?" Put a hand on your heart after running and feel it beat.',
    'amf:calm': 'Practise a calm-down plan when everyone is calm: smell the flower, blow out the candle (slow breaths), hug a teddy, sit in a cosy corner.',
    'amf:comfort': 'When someone is sad, ask together what would help: a hug, a tissue, a kind word, or finding a grown-up.',
    'amf:help': 'Name the grown-ups who can help (family, teacher, police officer, doctor). Practise saying your name and asking "Can you help me?"',
    'amf:share': 'Play a game that needs turns (rolling a ball, building a tower) and say "my turn, your turn". Use a timer for a popular toy.',
    'amf:kind': 'Catch kind acts and name them: "You shared your crayons, that was kind." Talk about how kind and unkind things make people feel.',
    'amf:sorry': 'Model saying sorry yourself, then helping fix it: "I am sorry I bumped you. Are you okay?" Practise with toys.',
amw: 'Play with sounds all day: "I spy something that starts with mmm", silly rhymes, clapping names. Point to letters and say their sounds, not their names.',
    'amw:fs_pick': 'Play "I spy something that starts with sss". Say the sound, not the letter name.',
    'amw:fs_yn': 'Say a word and a sound: "Does sock start with sss?" Let the child say yes or no.',
    'amw:fs_not': 'Say three words, two that start the same (moon, map, sun). Which one does not start with mmm?',
    'amw:fs_same': 'Pick a word (moon) and hunt for other things that start the same way (mouse, milk, mop).',
    'amw:fs_pair': 'Say two words: "ball, bed". Do they start the same? Take turns making pairs.',
    'amw:fs_odd': 'Say three words and let the child find the one that starts differently.',
    'amw:lt_same': 'Match magnetic letters or letters in a book: "Find another one like this."',
    'amw:lt_hear': 'Lay out three letters. Say a sound and let the child touch the letter that says it.',
    'amw:lt_says': 'Point to a letter and say a sound. Is that its sound? Yes or no.',
    'amw:lt_pic': 'Show a letter and hunt the room for something that starts with its sound.',
    'amw:lt_first': 'Name a thing and ask which letter it starts with. Write the letter big together.',
    'amw:lt_fit': 'Hold up a letter and a toy: "Does teddy start with this letter?"',
    'amw:rh_pick': 'Read rhyming books and stop before the rhyming word so the child can say it.',
    'amw:rh_yn': 'Say two words: "cat, hat". Do they rhyme? Thumbs up or thumbs down.',
    'amw:rh_odd': 'Say three words, two that rhyme. Which one does not belong?',
    'amw:syl_long': 'Clap two words (cat, banana) and ask which one had more claps.',
    'amw:syl_count': 'Clap the parts of names and foods: ba-na-na, three claps.',
    'amw:syl_pick': 'Say "I am thinking of a word with two claps" and offer two things to choose from.',
    'amw:end_pick': 'Stretch the end of a word: "bus-sss". What sound is at the end?',
    'amw:end_yn': 'Say a word and a sound: "Does sun end with nnn?"',
    'amw:end_letter': 'Write a short word and point to the last letter. What sound does it make?',
    'amw:bl_pick': 'Talk like a robot, one sound at a time: "c, a, t". Can the child say the word?',
    'amw:bl_yn': 'Say three sounds and point at a thing. Do the sounds make that word?',
    'amw:bl_tiles': 'Touch each letter of a short word as you say its sound, then sweep under the word and say it.',
    'amw:vw_hear': 'Practise the short sounds of a, e, i, o, u: apple, egg, igloo, octopus, umbrella.',
    'amw:rd_miss': 'Write "_at" and try letters in front: cat, hat, bat.',
    'amw:rd_last': 'Write "ca_" and try letters at the end: cat, cap.',
    'amw:rd_mid': 'Change the middle letter of a word and read it: pin, pan.',
    'amw:rd_pic': 'Write a short word (cat, sun, pig) and let the child sound it out and draw it.',
    'amw:rd_word': 'Label things at home with short word cards and match them.',
    'amw:rd_hear': 'Lay out three word cards. Say one word and let the child find it.',
    'amw:rd_fam': 'Make a word family list together: cat, hat, bat.',
    'amw:rd_yn': 'Put a word card on the wrong thing for fun and let the child fix it.',
    'amw:rd_odd': 'Write three words, two from one family. Which one does not belong?',
    'amw:bl_word': 'Say the sounds of a word and let the child find it among three word cards.',
    'amw:rd_first': 'Ask "which word starts with mmm?" while looking at a page together.',
    'amw:rd_end': 'Ask "which word ends with nnn?" while looking at a page together.',
    amd: 'Talk about the world on every walk: what is alive, where animals live, what the weather is, what you can see, hear and smell.',
    'amd:liv_find': 'On a walk, play "alive or not alive": a tree, a dog and a bird are living; a rock, a bench and a ball are not.',
    'amd:liv_not': 'Find three things at home that are not living (a cup, a chair, a ball) and say why: they do not grow, eat or breathe.',
    'amd:liv_yn': 'Ask "Is it living?" about things you see. Living things grow, eat or drink, and breathe.',
    'amd:nm_animal': 'Name animals in picture books and make their sounds together.',
    'amd:farm_find': 'Sing a farm song and name the animals a farmer looks after: cow, horse, sheep, pig, goat, hen.',
    'amd:wild_find': 'Talk about wild animals that live without people: lion, monkey, giraffe, bear, fox, snake.',
    'amd:farm_yn': 'Sort toy animals into two groups: farm animals and wild animals.',
    'amd:water_find': 'Name animals that live in the water: whale, dolphin, crab, fish. Pretend to swim like each one.',
    'amd:fly_find': 'Look for things with wings outside: birds and butterflies. Wings are for flying.',
    'amd:water_yn': 'Ask "Does it live in the water?" about animals in a book.',
    'amd:fly_yn': 'Ask "Can it fly?" and look for wings.',
    'amd:water_odd': 'Line up three sea animals and one land animal and ask which one does not live in the water.',
    'amd:nm_baby': 'Use the baby names: calf, lamb, puppy, chick.',
    'amd:baby_of': 'Match mothers and babies in a book: cow and calf, sheep and lamb, dog and puppy, hen and chick.',
    'amd:mom_of': 'Point to a baby animal and ask "Who is the mother?"',
    'amd:baby_find': 'Babies are smaller than their mothers. Find the baby in each picture.',
    'amd:pair_yn': 'Put two toy animals together and ask "Is this a mother and her baby?"',
    'amd:nm_home': 'Name animal homes: nest, doghouse, barn, pond, beehive.',
    'amd:home_of': 'Ask "Where does it live?": a bird in a nest, a dog in a doghouse, a cow in a barn, a frog in a pond.',
    'amd:who_lives': 'Look for nests, ponds and doghouses outside and ask "Who lives here?"',
    'amd:home_yn': 'Make silly pairs ("Does a cow live in a nest?") and let the child say no and fix it.',
    'amd:plant_find': 'Find plants at home and outside: trees, flowers, grass, a pot plant.',
    'amd:plant_yn': 'Ask "Is it a plant?" Plants have leaves and grow in soil.',
    'amd:plant_need': 'Plant a bean in a cup. Water it and put it in the sun, and watch it sprout.',
    'amd:need_yn': 'Water a plant together and talk about what it needs: water and sun.',
    'amd:grow_into': 'Look at a sprout every few days and talk about how it is changing.',
    'amd:wx_name': 'Look out of the window each morning and name the weather: sunny, rainy or snowy.',
    'amd:wx_yn': 'Ask "Is it a rainy day?" and let the child check outside.',
    'amd:wx_not': 'Look at weather pictures in a book and find the day that is not sunny.',
    'amd:wx_clue': 'Talk about weather clues: puddles for rain, cold and snowmen for snow.',
    'amd:nm_wear': 'Name clothes while dressing: sun hat, sunglasses, raincoat, boots, scarf, coat.',
    'amd:wear_for': 'Let the child choose what to wear for today\'s weather.',
    'amd:wear_when': 'Hold up a scarf or a sun hat and ask "When do we wear it?"',
    'amd:wear_yn': 'Play a silly dressing game: "A scarf on a hot sunny day?" and let the child say no.',
    'amd:dn_which': 'Talk about day and night: it is light in the day and dark at night.',
    'amd:dn_sky': 'Look at the sky together: the sun in the day, the moon and stars at night.',
    'amd:dn_yn': 'At bedtime ask "Is it day or night? How do you know?"',
    'amd:dn_do': 'Talk about what we do in the day (wake up, play) and at night (go to bed).',
    'amd:sense_part': 'Say together: we see with our eyes, hear with our ears, smell with our nose, taste with our mouth, touch with our hands.',
    'amd:sense_thing': 'Pick a thing (a flower, a radio, a lemon) and ask which part of the body notices it.',
    'amd:sense_use': 'Play a senses hunt: find something to smell, something to hear, something to taste and something soft.',
    'amd:nm_care': 'Name the trash can and the faucet at home and say what each is for.',
    'amd:care_which': 'At the park, notice clean places and litter, and talk about which is nicer for everyone.',
    'amd:care_do': 'Let the child put litter in the trash can and turn off the water after washing hands.',
    'amd:care_yn': 'Talk about caring for the world: litter in the trash can, and water off when we are done.',
    'amd:rv_group': 'Sort pictures or toys into groups: animals, clothes, parts of the body, animal homes.',
    'amd:rv_pair': 'Play "what goes together": calf and cow, nest and bird, rain and raincoat, moon and night.',
    'amd:rv_odd': 'Put out three things of one kind and one different thing, and ask which one does not belong.',
    ama: 'Name colors, lines and sounds during the day: "a red wavy line", "that was loud!". Paint, draw, sing and tap along to music together.',
    'ama:cfind': 'Play "I spy a color": name a color and hunt for things of that color around the room.',
    'ama:cmatch': 'Sort toys, socks or blocks into piles of the same color.',
    'ama:codd': 'Line up three things of one color and one of another, and ask which one is different.',
    'ama:mix': 'Mix two paints (or colored water) and watch: red and yellow make orange, yellow and blue make green, red and blue make purple.',
    'ama:unmix': 'Point at something orange, green or purple and ask "Which two colors make this?" Then mix them to check.',
    'ama:mixmiss': 'Start a mix with one color and ask what to add to get orange, green or purple.',
    'ama:pnext': 'Make a pattern with two colors of blocks or beads (red, blue, red, blue) and ask what comes next.',
    'ama:pnext2': 'Try longer patterns: red, red, blue, or red, blue, green, again and again. Say them out loud together.',
    'ama:pmiss': 'Build a two-color pattern, take one piece out, and ask which color is missing.',
    'ama:psame': 'Make a short row of colored blocks and ask the child to build one just the same.',
    'ama:lfind': 'Draw lines together and name them: straight, wavy, zigzag, curly, dotted. Trace them in the air with a finger.',
    'ama:lmatch': 'Draw a wavy line and ask the child to draw the same kind in another color.',
    'ama:lodd': 'Draw three lines of one kind and one of another, and ask which line is different.',
    'ama:tname': 'Name the art tools as you use them: paintbrush, crayons, scissors, palette, easel.',
    'ama:tuse': 'Ask what each tool is for while making a picture: "What do we cut with? What holds the paint?"',
    'ama:tart': 'Before art time, ask the child to fetch the things for drawing or painting.',
    'ama:iname': 'Look at pictures or videos of instruments and name them: drum, guitar, piano, trumpet, xylophone, tambourine, maracas, harmonica, whistle.',
    'ama:imusic': 'Play "does it make music?" with things around the house.',
    'ama:ilook': 'Look closely at an instrument together: strings, keys, bars, jingles. What do you notice?',
    'ama:hplay': 'Act out playing instruments: hit a drum, shake maracas, blow a trumpet, strum a guitar, press piano keys.',
    'ama:haction': 'Name an instrument and ask "How do you play it?" Let the child show you with their hands.',
    'ama:hsame': 'Ask which instruments are played the same way: a trumpet and a whistle are both blown.',
    'ama:lqhear': 'Clap loudly, then very quietly, and ask "Was that loud or quiet?" Take turns.',
    'ama:lqthing': 'Talk about loud things (thunder, a drum) and quiet things (a snowflake, a whisper).',
    'ama:lqcmp': 'Make two sounds, one loud and one quiet, and ask which was which.',
    'ama:hlhear': 'Sing a high squeaky note and a low growly note, and ask "High or low?"',
    'ama:hlcmp': 'Play two notes on any instrument, far apart, and ask which one is high.',
    'ama:updown': 'Slide your voice up like a rocket and down like a slide. Move your hand up and down with the sound.',
    'ama:fshear': 'Tap a fast beat and a slow beat on the table and ask "Fast or slow?" March to each.',
    'ama:fsthing': 'Move fast like a rocket and slow like a snail. Name other fast and slow things.',
    'ama:fscmp': 'Tap two beats, one fast and one slow, and ask which was fast.',
    'ama:sdhear': 'Clap two short patterns and ask "The same or different?"',
    'ama:count': 'Tap slowly on a drum or the table and count the beats together, up to five.',
    'ama:sdcopy': 'Clap a short pattern and ask the child to clap it back.',
    'ama:rsort': 'Mix up art tools and toy instruments and sort them: for art, or for music?',
    'ama:rtwin': 'Draw a red wavy line and ask the child to find or draw one just the same: same color, same kind of line.',
    'ama:rodd': 'Make three sounds, two the same and one different, and ask which one was different.',
    amh: 'Talk about healthy and safe habits as they happen: at meals, at the sink, at bedtime and on a walk.',
    'amh:e_name': 'Name foods at the table and in the store. Play "food or not food?" with things around the house.',
    'amh:e_eat': 'Name foods at the table and in the store. Play "food or not food?" with things around the house.',
    'amh:e_yn': 'Name foods at the table and in the store. Play "food or not food?" with things around the house.',
    'amh:e_odd': 'Name foods at the table and in the store. Play "food or not food?" with things around the house.',
    'amh:t_name': 'Use the words "good for every day" and "a sometimes treat" at snack time. No food is bad; some are just for once in a while.',
    'amh:t_treat': 'Use the words "good for every day" and "a sometimes treat" at snack time. No food is bad; some are just for once in a while.',
    'amh:t_every': 'Use the words "good for every day" and "a sometimes treat" at snack time. No food is bad; some are just for once in a while.',
    'amh:t_sort': 'Use the words "good for every day" and "a sometimes treat" at snack time. No food is bad; some are just for once in a while.',
    'amh:d_name': 'Offer water first when your child is thirsty. Let them pour it and say "water is the best drink".',
    'amh:d_drink': 'Offer water first when your child is thirsty. Let them pour it and say "water is the best drink".',
    'amh:d_best': 'Offer water first when your child is thirsty. Let them pour it and say "water is the best drink".',
    'amh:d_yn': 'Offer water first when your child is thirsty. Let them pour it and say "water is the best drink".',
    'amh:b_name': 'Brush together morning and night. Let your child squeeze a pea of toothpaste and name the toothbrush and toothpaste.',
    'amh:b_tools': 'Brush together morning and night. Let your child squeeze a pea of toothpaste and name the toothbrush and toothpaste.',
    'amh:b_teeth': 'Brush together morning and night. Let your child squeeze a pea of toothpaste and name the toothbrush and toothpaste.',
    'amh:b_sugar': 'Brush together morning and night. Let your child squeeze a pea of toothpaste and name the toothbrush and toothpaste.',
    'amh:w_need': 'Say the steps at the sink: water, soap, rub, rinse, towel. Ask "when do we wash?" before meals and after the potty.',
    'amh:w_seq': 'Say the steps at the sink: water, soap, rub, rinse, towel. Ask "when do we wash?" before meals and after the potty.',
    'amh:w_riddle': 'Say the steps at the sink: water, soap, rub, rinse, towel. Ask "when do we wash?" before meals and after the potty.',
    'amh:c_use': 'Keep tissues in reach. Practise: sneeze into a tissue, put it in the trash can, wash hands.',
    'amh:c_sort': 'Keep tissues in reach. Practise: sneeze into a tissue, put it in the trash can, wash hands.',
    'amh:c_odd': 'Keep tissues in reach. Practise: sneeze into a tissue, put it in the trash can, wash hands.',
    'amh:s_name': 'Keep the same calm bedtime steps each night. Ask "what do you need?" when your child yawns, is thirsty or is hungry.',
    'amh:s_when': 'Keep the same calm bedtime steps each night. Ask "what do you need?" when your child yawns, is thirsty or is hungry.',
    'amh:s_use': 'Keep the same calm bedtime steps each night. Ask "what do you need?" when your child yawns, is thirsty or is hungry.',
    'amh:s_sort': 'Keep the same calm bedtime steps each night. Ask "what do you need?" when your child yawns, is thirsty or is hungry.',
    'amh:s_body': 'Keep the same calm bedtime steps each night. Ask "what do you need?" when your child yawns, is thirsty or is hungry.',
    'amh:h_who': 'Name the grown-ups who can help. Show where the first-aid kit is and practise "I am hurt, please help me."',
    'amh:h_job': 'Name the grown-ups who can help. Show where the first-aid kit is and practise "I am hurt, please help me."',
    'amh:h_sort': 'Name the grown-ups who can help. Show where the first-aid kit is and practise "I am hurt, please help me."',
    'amh:x_hot': 'Walk through the kitchen and name what gets hot. Practise the rule: stop and ask a grown-up.',
    'amh:x_safe': 'Walk through the kitchen and name what gets hot. Practise the rule: stop and ask a grown-up.',
    'amh:x_sort': 'Walk through the kitchen and name what gets hot. Practise the rule: stop and ask a grown-up.',
    'amh:n_not': 'Show that medicine and cleaners are kept up high. Say "only a grown-up gives medicine" and "only food and drinks go in your mouth."',
    'amh:n_sort': 'Show that medicine and cleaners are kept up high. Say "only a grown-up gives medicine" and "only food and drinks go in your mouth."',
    'amh:n_who': 'Show that medicine and cleaners are kept up high. Say "only a grown-up gives medicine" and "only food and drinks go in your mouth."',
    'amh:n_mouth': 'Show that medicine and cleaners are kept up high. Say "only a grown-up gives medicine" and "only food and drinks go in your mouth."',
    'amh:tl_color': 'At a crossing, name the light together: red means stop, green means go.',
    'amh:tl_which': 'At a crossing, name the light together: red means stop, green means go.',
    'amh:tl_do': 'At a crossing, name the light together: red means stop, green means go.',
    'amh:rd_hand': 'Before crossing, hold hands, look both ways and listen for cars. Say the steps out loud each time.',
    'amh:rd_look': 'Before crossing, hold hands, look both ways and listen for cars. Say the steps out loud each time.',
    'amh:r_which': 'Play "which one does not belong?" and "what goes with this?" with things at home (toothbrush and toothpaste, pillow and bed).',
    'amh:r_odd': 'Play "which one does not belong?" and "what goes with this?" with things at home (toothbrush and toothpaste, pillow and bed).',
    'amh:r_pair': 'Play "which one does not belong?" and "what goes with this?" with things at home (toothbrush and toothpaste, pillow and bed).',
    aml: 'Count real things together every day (stairs, grapes, socks), touching each one. Ask "How many?", "Which has more?" and "What comes next?" as you go.',
    'aml:c5': 'Count up to five things together, touching each one and saying one number for each. Ask "How many?" at the end: the last number said is the answer.',
    'aml:glance': 'Roll a die or hold up some fingers for a moment and ask "How many?" without counting one by one.',
    'aml:c20': 'Count out 11 to 20 buttons or beans. Put ten in a row first, then count on: "ten... eleven, twelve".',
    'aml:words': 'Write the number words zero to ten on cards and match each to its numeral and to a pile of that many buttons.',
    'aml:more5': 'Make two rows of snacks, lined up one across from one. Which row has more? Which has fewer? Add one to make them the same.',
    'aml:same': 'Put 5 coins in a row, count them, then spread them out wide. Ask "How many now?" before counting again. Bunch them up and ask again.',
    'aml:pat': 'Make patterns with two kinds of things (spoon, fork, spoon, fork) or sounds (clap, stomp). Ask what comes next, then let the child make one for you.',
    'aml:parts5': 'Hold five small things in two hands. Show one hand: "Three here. How many are hiding in the other hand?"',
    'aml:parts10': 'Use an egg box cut down to ten cups as a ten frame. Put some beans in and ask how many more fill it up.',
    'aml:add': 'Tell little stories with toys: "Three ducks are in the pond. Two more come. How many in all?" Push the two groups together and count.',
    'aml:sub': 'Tell take-away stories with snacks: "You have six grapes. You eat two. How many are left?"',
    'aml:shape4': 'Go on a shape hunt at home: a round plate, a square window, a triangle of toast, a rectangle door. Name each shape you find.',
    'aml:sides': 'Trace around the edge of a book or a block with a finger, counting each side and each corner.',
    'aml:solid': 'Sort things from the kitchen: balls and oranges (spheres), boxes (cubes), cans (cylinders), party hats (cones). Which ones roll?',
    'aml:where': 'Play "put the teddy": on the chair, under the table, next to the door, inside the box. Then let the child tell you where to put it.',
    'aml:build5': 'Draw five boxes in a row and ask your child to show a number by putting that many buttons in the boxes, one in each box.',
    'aml:build10': 'Use an egg carton cut down to ten cups: say a number and let your child put that many beans in, filling the top row first.',
    'aml:build20': 'Put two egg cartons of ten side by side: fill the first one, then keep going in the second to show numbers from eleven to twenty.',
    'aml:buildon': 'Put five spoons on the table and say "I need eight": your child adds spoons while counting on, "six, seven, eight".',
    'aml:buildpart5': 'Put two blocks in a five-cup row and ask how many more fill it up; let your child add them and say "two and three make five".',
    'aml:buildpart10': 'Put some beans in a ten-cup egg carton and let your child fill the empty cups, then say the two parts that make ten.',
    'aml:ordnum5': 'Write 1 to 5 on sticky notes, mix them up and let your child put them in a line from the smallest number to the biggest.',
    'aml:ordnum10': 'Pick three or four number cards from 0 to 10 and lay them out smallest first; then hop along them and say each number.',
    'aml:ordnum20': 'Choose a few page numbers or house numbers up to twenty and ask your child to put them in order, smallest first.',
    'aml:ordsize': 'Line up three or four cups, shoes or spoons of different sizes from the smallest to the biggest, then mix them and try again.',
    'aml:patgrow': 'Build block towers of one, two, three and four blocks, mix them up and let your child stand them in order: one more each time.',
    'aml:sortcolor': 'Sort a handful of toys or socks into two piles by color, then say what is in each pile: "these are all red".',
    'aml:sortshape': 'Sort crackers, coasters or paper shapes into circles and triangles, whatever their color or size.',
    'aml:sortsize': 'Sort spoons, shoes or balls into a big pile and a small pile, and talk about which pile each one goes in.',
    amm: 'Use numbers out loud all day: add and take away snacks, count coins, read the clock at o\'clock and half past, measure toys with blocks. Ask "How do you know?"',
    amn: 'Use bigger numbers in everyday life: count coins and bills, add up prices at the shop, share snacks into equal groups, cut fruit into halves and quarters, and read the clock to five minutes. Ask "How did you work it out?"',
    'amm:tf': 'Use an egg box cut down to ten cups as a ten frame. Put some beans in and ask "How many?" without counting one by one: "five on top and two more".',
    'amm:bondp': 'Hold up to ten small things in two hands. Show one hand: "Ten in all, six here. How many are hiding?"',
    'amm:add10': 'Roll two dice and add the dots. Start at the bigger number and count on with fingers.',
    'amm:sub10': 'Tell take-away stories with snacks: "You have eight grapes. You eat three. How many are left?" Then write it: 8 - 3 = 5.',
    'amm:ord': 'Line up toys for a race and ask who is first, second, third and last. Swap them and ask again.',
    'amm:kinds': 'Draw thin, wide and tipped-over triangles and rectangles. Count the sides and corners of each: it is still a triangle with three.',
    'amm:teen': 'Use ten beans in a cup plus a few loose ones: "ten and three is thirteen". Build each teen number that way.',
    'amm:maketen': 'With two ten frames (egg boxes) and beans, add 9 + 4: move one bean over to fill the ten, then see "ten and three".',
    'amm:bond20': 'Split a pile of 11 to 20 buttons into ten and the rest: "Fifteen is ten and five." Then try other ways to split it.',
    'amm:barw': 'Draw a story as bars: "5 red cars and 3 blue cars" is one long bar cut into a 5 part and a 3 part. Ask how long the whole bar is, or what the missing part is.',
    'amm:cubes': 'Measure a spoon, a book and a shoe with building blocks laid end to end, starting right at the edge. Which is longest? How many blocks?',
    'amm:family': 'Write three numbers that go together (3, 4, 7) on a card. Make all four facts with them: 3 + 4, 4 + 3, 7 - 3, 7 - 4.',
    'amm:missing': 'Hide some of 9 buttons under a cup and show the rest: "Nine in all, four here. How many under the cup?"',
    'amm:blocks': 'Bundle straws or sticks in tens with rubber bands. Make 34 as three bundles and four loose ones, then swap to make 43 and compare.',
    'amm:bytens': 'Count by tens while climbing stairs or bouncing a ball: ten, twenty, thirty... up to one hundred, then back down.',
    'amm:cmp100': 'Write two numbers between 10 and 99 (house numbers, page numbers). Which is greater? Talk about the tens first, then the ones.',
    'amm:graphmost': 'Sort a handful of snacks or toys into rows by kind, one under the other like a graph. Which row has the most? The fewest?',
    'amm:compose': 'Cut paper squares into two triangles and put them back together. What else can two triangles make? Build pictures from cut-out shapes.',
    'amm:halves': 'Cut toast or fold paper into two equal parts (halves) and four equal parts (quarters). Cut one unfairly and ask "Are these halves?"',
    'amm:oclock': 'On a real clock with hands, look only at the short hand at each o\'clock time during a day. A paper-plate clock with one hand works well.',
    'amm:half': 'At half past, show that the long hand points straight down to the 6 and the short hand sits halfway between two numbers.',
    'amm:match': 'Find the same time on a clock with hands and on a digital clock (the oven, a phone) at o\'clock and at half past.',
    'amm:ruler': 'Measure crayons and pencils with a ruler. Line one end up with the 0, then read the number at the other end. Which is the longest?',
    'amm:coinfind': 'Sort a handful of real coins by kind. Name each one and say what it is worth while trading five pennies for a nickel.',
    'amm:coinsum': 'Put a dime, a nickel and two pennies in a row, biggest first, and count on: "ten, fifteen, sixteen, seventeen cents".',
    'amm:barmore': 'Build two towers of blocks side by side, 8 and 5. Which is taller? Count the blocks that stick out: that is how many more.',
    'amm:buildtf': 'Use an egg carton cut down to ten cups: say a number and let your child put that many beans in, five on top first.',
    'amm:buildbond': 'Say "ten in all, six are here", put six beans in a ten-cup carton and let your child add the missing part, then say both parts.',
    'amm:buildadd': 'Put four beans in a ten-cup carton, then ask your child to put in three more and say the whole sum: "four plus three is seven".',
    'amm:buildteen': 'Fill a ten-cup carton, then put a few beans in a second one: "ten and four make fourteen". Try other teen numbers.',
    'amm:ord20': 'Pick four number cards up to twenty and ask your child to put them in order, smallest first, then read them aloud.',
    'amm:buildmaketen': 'For 9 + 4, put nine beans in a ten-cup carton, move one of the four to fill it, then count on: "ten, eleven, twelve, thirteen".',
    'amm:buildbond20': 'Say "fifteen in all, eight are here" with two ten-cup cartons; your child adds the missing part and says the two parts.',
    'amm:ordlen': 'Lay three or four pencils, spoons or ribbons side by side from the same edge and put them in order, shortest first.',
    'amm:sortsides': 'Cut paper shapes and sort them by counting sides: three sides in one pile, four sides in another.',
    'amm:ordnum100': 'Write four two-digit numbers on cards and put them in order, smallest first: look at the tens first, then the ones.',
    'amm:sortcmp': 'Pick a number such as 50 and sort number cards into "more than 50" and "less than 50" piles, saying why for each one.',
    'amm:ordtime': 'Talk through a morning with times: wake up at seven, breakfast at eight, the park at ten. Put the times in order, earliest first.',
    'amm:sortcoin': 'Sort a handful of coins into "ten cents or more" (dimes, quarters) and "less than ten cents" (pennies, nickels).',
    nn: 'Count, measure and compare things around the house: how many spoons, which shoe is longer, how many more forks than knives. Say the numbers and write a few of them down together.',
    'nn:find': 'Hunt for numbers on a walk or in the kitchen (clocks, doors, buttons, packets). Say each number you find and hold up that many fingers.',
    'nn:words': 'Write the number words one to ten on cards and match each to a pile of that many buttons. Read each word together, pointing as you say it.',
    'nn:same': 'Put 5 coins in a row, count them, then spread them out wide. Ask "How many now?" before counting again. Bunch them up and ask again.',
    'nn:length': 'Measure a spoon, a book and a shoe with building blocks laid end to end, starting right at the edge. Which is longest? How many blocks?',
    'nn:ruler': 'Measure crayons and pencils with a ruler. Line one end up with the 0, then read the number at the other end. Which is the longest?',
    'nn:graph': 'Sort a handful of snacks or toys into rows by kind, one under the other like a graph. Which row has the most? How many more than the shortest row?',
    'nn:cmp100': 'Write two numbers between 10 and 99 (house numbers, page numbers). Which is greater? Talk about the tens first, then the ones.',
    'nn:bars': 'Draw a story as bars: "5 red cars and 3 blue cars" is one long bar cut into a 5 part and a 3 part. Ask how long the whole bar is, or what the missing part is.',
    sh: 'Play "I spy something that starts with mmm" around the house. Stretch the first sound of things you name at dinner. For b, p, t, d, k, g say the word twice with a bounce on the first sound ("b-b-ball") instead of saying the sound alone.',
    'sh:K2': 'Say a word slowly and let the last sound hang: "ca-t". Ask "what was the very last sound?" Sort a few toys by their last sound.',
    rt: 'Read a rhyming picture book and stop before the rhyming word so it can be guessed. Play "cat, hat, ... your turn": silly made-up words count.',
    'rt:odd': 'Say three words ("cat, hat, sun") and ask which one does not sound like the others at the end.',
    wb: 'With magnet or paper letters, make "cat" and swap one letter at a time: cat, hat, hot, hop. Say each new word slowly together and point under each letter.',
    'wb:middle': 'Vowels are the hard part. Make "pin, pan, pen" with letters, and have the middle letter pointed at while the word is said slowly.',
    sw: 'Write three of the words on sticky notes and put them on doors; say the word to go through. Hunt for one word on a page of a favourite book.',
    ss: 'Take turns making silly sentences about a toy: who, what is it doing, where. For reading, write a 3-word sentence about a toy and act it out together.',
    'ss:b_where': 'Play "put the bear ON the box, IN the box, UNDER the chair" with a real toy and a box, then swap who gives the orders.',
    snk: 'Count real things one at a time into a bowl, touching each one as it is counted. Ask "how many?" at the end and count again if the answer is a guess.',
    'snk:more': 'Make two small piles of snacks and ask who has more. Line them up side by side to check.',
    'snk:more10': 'Make two small piles of snacks and ask who has more. Line them up side by side to check.',
    'snk:hide': 'Count out five small things, hide some under a cup, and ask how many are hiding. Lift the cup to check.',
    'snk:coins': 'Sort a handful of real coins by kind. Name each one and say what it is worth while trading five pennies for a nickel.',
    nlr: 'Chalk a number line outside or use the stairs. Stand on a number, roll a die and hop that many: say the number landed on, not the starting one.',
    'nlr:minus': 'On a chalk number line or the stairs, hop backwards a few steps and say each number on the way down.',
    'nlr:ordinal': 'Line up toys for a race and ask who is first, second, third and last. Swap them and ask again.',
    mt: 'Hold up some fingers and ask how many more make five (then ten). Use an egg carton cut to ten cups: put in some beans and count the empty cups.',
    'mt:teen': 'Use ten beans in a cup plus a few loose ones: "ten and three is thirteen". Build each teen number that way.',
    cd: 'Talk through the day in order: what comes first, next, last. At a real clock with hands, notice where the short hand points at lunch and at bedtime.',
    'cd:hour': 'On a real clock with hands, look only at the short hand at each o\'clock time during a day. A paper-plate clock with one hand works well.',
    spy: 'Go on a shape hunt around the house: find three circles, three rectangles. Trace around the edges with a finger and count corners together.',
    'spy:pattern': 'Make patterns with two colours of blocks or snacks (red, blue, red, blue) and ask what comes next. Then make one with a mistake to find.',
    'spy:where': 'Hide a toy and give clues with place words: above, below, next to, inside, between. Then swap roles.',
    /* Beginner and Kindergarten skills: one tip each, so the report names the real activity, not the general one for the game. */
    'rt:pick': 'Hold up two toys, say "cat ... hat" and ask if they sound the same at the end. Then hold up a toy and ask which of two other toys rhymes with it.',
    'rt:yn': 'Say two words and give a thumbs up if they rhyme, thumbs down if not (cat, hat: up; cat, cup: down). Take turns being the one who asks.',
    'rt:pick3': 'Say three words, two of which rhyme ("sun, fun, dog"), and ask which two go together. Use real toys or pictures when it is hard.',
    'spy:name4': 'Name the shapes in everyday things: a plate is a circle, a door is a rectangle, a cracker may be a square. Draw one of each in the air with a finger.',
    'spy:same': 'Cut circles, squares, triangles and rectangles from paper in two sizes and colours. Mix them up and match shape to shape, whatever the size or colour.',
    'spy:find': 'Pick one shape for the day and count how many of it are spotted around the house or on a walk.',
    'spy:sort': 'Sort a pile of blocks or paper shapes into "has corners" and "no corners". Run a finger around each edge and feel for the pointy parts.',
    'spy:size': 'Line up three spoons, shoes or stuffed animals and say which is bigger, smaller, longer, shorter or taller. Stand them side by side, starting from the same line.',
    'spy:name2d': 'Turn a paper triangle upside down or on its side and ask what shape it still is. Make "not-quite" shapes with a gap or a curved side and talk about why they are not.',
    'spy:solid': 'Collect a ball, a box, a can and a cone-shaped cup. Feel which ones roll and which stack, and compare each one with a flat paper shape.',
    'spy:sides': 'Count sides and corners of real things (a book, a sandwich cut in half) by touching each one in turn.',
    'spy:orient': 'Hide paper shapes around a room, some turned or tilted, and hunt for all the triangles (or squares) in any position.',
    'spy:pattern2': 'Make longer patterns with three things (spoon, fork, cup, spoon, fork, cup) and ask what comes next. Then swap one piece and find the mistake.',
    'snk:c5': 'Count out up to five real snacks into a bowl, touching each one once. Ask "how many?" when done; the last number said is the answer.',
    'snk:c10': 'Count out six to ten small things one at a time, moving each one across as it is counted so none is counted twice.',
    'snk:c20': 'Count out ten into a cup, then keep counting the loose ones past ten: "ten, eleven, twelve".',
    'snk:cmp': 'Ask for four grapes, then put in three or five. Count together and fix the bowl by adding or taking one out.',
    'snk:match': 'Write the numbers 0 to 5 on cards and put the right number of buttons on each. Talk about the empty card: zero means none.',
    'snk:match10': 'Draw a ten-frame (two rows of five boxes) on paper. Fill it with beans to match a number card, and notice how many empty boxes are left.',
    'snk:add10': 'Put two small piles of snacks together and count them all. Then count on from the bigger pile instead of starting at one.',
    'snk:sub10': 'Start with a few snacks, eat or hide some, and count what is left. Say it as a story: "I had five, I ate two, now I have three".',
    'snk:cmp10': 'Pack a bag with a number of small things up to 20, then check it by counting out loud. Fix it if it is too many or too few.',
    'mt:m5': 'Hold up some fingers on one hand and ask how many more make five. Check by holding up the rest.',
    'mt:glance': 'Roll a die or flash a few dots for a second, then ask how many without counting. Dice and dominoes are good for this.',
    'mt:m10': 'Show some fingers on two hands and ask how many more make ten. Count the folded fingers together.',
    'mt:hide5': 'Put five small things on a plate, hide some under a cup, and ask how many are hiding. Lift the cup and count to check.',
    'mt:hide10': 'Do the cup game with ten things. Count the ones that can be seen, then work out how many more make ten.',
    'mt:pairs10': 'Use an egg carton cut to ten cups. Put beans in some cups and say the pair: "seven and three make ten".',
    'mt:apart': 'Take a small pile, say six, and split it into two groups in different ways: five and one, four and two, three and three.',
    'nlr:die3': 'Play a board game with a die marked 1 to 3 only. Say the number on the die, then hop that many, counting each hop.',
    'nlr:die6': 'Play a simple race game with a normal die. Count the hops on the board, not the square that is being stood on.',
    'nlr:next': 'On the stairs or a chalk line, stand on a number and ask what comes next and what came before. Cover one number and ask which is hiding.',
    'nlr:plus': 'Start on a number on a chalk line or the stairs and hop on two or three. Say the number landed on.',
    'nlr:near': 'On a line from 10 to 20, start at 13 and hop on two, then back two. Say each number on the way.',
    'nlr:between': 'Say two numbers with a gap of one (14 and 16) and ask what goes in between. Check on a number line or the stairs.',
    'nlr:bytens': 'Count dimes, ten-packs of crayons, or bundles of ten sticks: ten, twenty, thirty. Sing the tens while clapping.',
    'nlr:bigger': 'Write two numbers on cards and ask which is more. Find both on a number line: the one further along is more.',
    'sw:match': 'Write the same word twice and two other words on cards. Find the pair that looks exactly the same, letter by letter.',
    'sw:words10': 'Pick three of the first words, write them big, and read them together. Point under each word while saying it.',
    'sw:preprimer': 'Put three words on sticky notes around the house. Each time one is passed, read it together, pointing under it.',
    'sw:primer': 'Find one of these words on a page of a favourite book. Read the word, then the sentence it is in.',
    'cd:tod': 'Talk about the day while it happens: breakfast is in the morning, lunch around noon, dinner in the evening, sleep at night.',
    'cd:order': 'Take three photos or drawings of a routine (shoes, coat, door) and put them in order: first, next, last.',
    'cd:face': 'Look at a real clock with hands and say the numbers around it in order. Make a paper-plate clock and put the numbers on together.',
    'cd:beforeafter': 'On a real clock, find the hour now, then move the short hand to one hour before and one hour after.',
    'cd:setHour': 'On a paper-plate clock, set the time for lunch or bedtime. Long hand up at the top, short hand on the hour.',
    'wb:bfirst': 'Use picture cards or toys: cat, hat, bat. Say each word slowly and notice only the first sound changes.',
    'wb:first': 'With magnet letters, make "cat", then swap the first letter to make "hat", "mat", "bat". Read each new word, pointing under the letters.',
    'wb:last': 'With magnet letters, make "cat", then swap the last letter to make "cap", "can". Say the word slowly to hear the end change.',
    'ss:b_who': 'Say a short sentence about a family member or toy ("The dog is sleeping") and ask who it was about. Take turns.',
    'ss:k_big': 'Write "the big cat" and "the little cat" on cards, read them together, and point to the matching toy.',
    'ss:k_has': 'Write a short sentence like "Mom has a cup", read it together, then act it out with the real thing.',
    'ss:k_where': 'Write "The bear is on the box" and "The bear is in the box". Read one card, and put a toy where it says.',
    'amw:fs_sort': 'Put a few toys in a pile and sort them into two groups by their first sound, like bear and ball against pig and pan.',
    'amw:lt_sort': 'Write b and d three times each on paper squares, mix them up, and sort them into a b pile and a d pile.',
    'amw:lt_bin': 'Write two letters on two bowls and drop in small toys whose names start with each letter.',
    'amw:rh_sort': 'Pick a word like cat, then sort a few toys into two piles: rhymes with cat, or does not.',
    'amw:syl_sort': 'Clap the names of a few toys and sort them into a one-clap pile and a two-clap pile.',
    'amw:end_sort': 'Say the names of a few toys slowly and sort them by their last sound, like dog and bag against cat and hat.',
    'amw:fam_sort': 'Write cat, hat, pan and fan on cards and sort them into the at family and the an family.',
    'amw:rd_build': 'Lay out the letters of a short word like dog with magnets and put them in order to spell it.',
    'amw:vw_pick': 'Say cup, pen and box slowly and ask which one has the u sound in the middle.',
    'amw:vw_sort': 'Sort a few short words by their middle sound: say each one slowly and listen for a or for o.',
    'amw:vw_word': 'Write bag, big and bug on three cards and show a bag: which card says its name?',
    'amw:say_vowel': 'Say a short word like pen slowly and ask for only the middle sound.',
    'amw:rd2_pic': 'Write a short word like cup on a sticky note and stick it on the real thing after reading it.',
    'amw:rd2_word': 'Hold up a toy bus and two word cards, bus and bug, and ask which card names it.',
    'amw:rd2_build': 'Spell bug with letter magnets in the wrong order and fix it together, sound by sound.',
    'amw:say_read2': 'Write one short word on paper and ask for it read aloud, sound by sound, then all together.',
    'amw:sg_count': 'Say a word like sun and tap the table once for each sound: s, u, n.',
    'amw:sg_sort': 'Sort a few words by how many sounds they have, tapping one finger for each sound.',
    'amw:sg_where': 'Say the word cat and ask if the t sound is at the start, in the middle or at the end.',
    'amw:say_seg': 'Say a word like dog and ask for each sound on its own, like a robot: d, o, g.',
    'amw:dg_pick': 'Find a shoe, a chair and a cup and ask which one starts with sh.',
    'amw:dg_letters': 'Write sh, ch and th on cards and point to the one that starts the word shoe.',
    'amw:dg_read': 'Write ship and chip on cards and read them together, saying the first sound as one sound.',
    'amw:dg_sort': 'Sort a sock and a shoe, a cup and a chair, by whether they start with s or sh, c or ch.',
    'amw:say_dig': 'Show a shoe and ask for just its first sound, sh, said as one sound.',
    'amw:bn_pick': 'Say star, sun and sock and ask which one starts with two sounds, s and t.',
    'amw:bn_two': 'Show a picture of a frog and ask which two letters it starts with: f and r.',
    'amw:bn_sort': 'Sort a few toys by whether their names start with one sound, like sun, or two, like star.',
    'amw:say_bn': 'Show a drum and ask for the two sounds at the start, d and r.',
    'amw:cap_match': 'Write a few big letters and the same small letters on paper squares and match them in pairs.',
    'amw:cap_pic': 'Write a big B and ask for a toy whose name starts with that letter.',
    'amw:cap_sort': 'Mix big and small b and d letters on paper squares and sort them into a b pile and a d pile.',
    'amw:say_cap': 'Write a big letter like M and ask what sound it says.',
    'amw:sw_hear': 'Write the, and and is on cards, say one of them, and ask which card it is.',
    'amw:sw_same': 'Write see on a card and hunt for the same word on a page of a picture book.',
    'amw:sw_build': 'Copy the word and with letter magnets, letter by letter, from a written card.',
    'amw:say_sight': 'Hold up a card with a small word like the or go and ask for it read at a glance.',
    'amw:sw2_hear': 'Write yes, no and come on cards, say one of them, and ask which card it is.',
    'amw:sw2_build': 'Copy the word play with letter magnets from a card, then read it together.',
    'amw:sw2_spot': 'Read a short sentence aloud while pointing, then ask for one word in it, like me.',
    'amw:say_sight2': 'Hold up a card with said or like and ask for it read aloud.',
    'amw:ph_pic': 'Write I see a cup and put three things on the table: which one does it tell about?',
    'amw:ph_yn': 'Write It is a dog next to a toy cat and ask if it is true.',
    'amw:ph_gap': 'Write I ___ a cat and ask which word fills the gap: see or the.',
    'amw:say_phrase': 'Write a short sentence like Look at the hat and ask for it read aloud.',
    'amw:sn_hear': 'Say a short sentence, then lay its words out of order on cards and put them back in order.',
    'amw:sn_order': 'Write the words of It is a cup on cards, mix them up, and build the sentence again.',
    'amw:sn_pick': 'Write two short sentences, one true about a toy and one not, and ask which one tells about the toy.',
    'amw:say_sentence': 'Write a short sentence like We like to play and ask for it read aloud.',
    'amw:qw_who': 'Put a toy bear in a box, say The bear is in the box, then ask who is in the box.',
    'amw:qw_where': 'Put a toy on a chair, say where it is, then ask where it is.',
    'amw:qw_what': 'Give a toy a hat, say The dog has a hat, then ask what the dog has.',
    'amw:say_answer': 'Say a short sentence about a toy and ask a who question to answer out loud.',
    'amw:st_order': 'Draw three quick pictures, like a seed, a sprout and a plant, mix them up and put them in order.',
    'amw:st_next': 'Show a whole banana and ask what happens next when it is peeled.',
    'amw:st_first': 'Show an apple core and ask what it was at the start.',
    'amw:say_story': 'Lay three pictures in order and ask for the story told out loud: first, next, last.',
    'amd:sort_liv': 'Make two piles of things from around the home: living (a plant, a pet\'s picture) and not living (a cup, a spoon).',
    'amd:sort_farm': 'Put toy animals into a box "farm" and onto a blanket "wild", and say why each one goes there.',
    'amd:sort_fly': 'Sort animal toys or pictures into "can fly" and "cannot fly", and look for wings on each one.',
    'amd:sort_baby': 'In a picture book, point to each animal and ask "Is it a baby or a grown-up?"',
    'amd:ord_plant': 'Plant a bean on wet cotton and take a photo each day; then put the photos in order together.',
    'amd:sort_wear': 'Lay out summer and winter clothes on the bed and let your child sort them into hot-day and cold-day piles.',
    'amd:ord_day': 'Talk through the day in order: what we do in the morning, in the day, and at night.',
    'amd:sort_sense': 'Close eyes and guess: is it something to hear (a bell, a clap) or something to smell (soap, an orange)?',
    'amd:ord_size': 'Line up toy animals or pictures from the smallest real animal to the biggest one.',
    'amd:food_plant': 'At the store, point to fruits and vegetables and say "This grew on a plant."',
    'amd:food_animal': 'At breakfast, find the food that came from an animal: eggs, milk, cheese, honey.',
    'amd:food_yn': 'Hold up a food and ask "Did it grow on a plant?" Let your child answer yes or no and say why.',
    'amd:food_who': 'Ask "Where did this come from?" about an egg, a glass of milk and a jar of honey.',
    'amd:sort_food': 'Unpack the groceries into two piles: food from plants and food from animals.',
    'amd:nm_cycle': 'Look at pictures of chicks, caterpillars and chrysalises in a book and say their names together.',
    'amd:cyc_next': 'Show a baby animal picture and ask "What will it grow into?"',
    'amd:cyc_from': 'Show a frog or a butterfly and ask "What was it when it was little?"',
    'amd:ord_cycle': 'Draw egg, chick and hen on three cards, mix them up and put them in order together.',
    'amd:cov_find': 'Name an animal and ask "Fur, feathers or scales?" Take turns.',
    'amd:cov_yn': 'Look at a pet or a bird outside and ask "Does it have fur? Does it have feathers?"',
    'amd:cov_odd': 'Show three furry toy animals and one bird, and ask which one does not have fur.',
    'amd:sort_cov': 'Sort animal toys or pictures into two groups: animals with fur and animals with feathers.',
    'amd:mat_find': 'Go on a kitchen hunt for one thing made of wood, one of metal, one of glass and one of cloth.',
    'amd:mat_yn': 'Hold up a thing and ask "Is it made of metal?" Tap it and feel it before answering.',
    'amd:sort_mat': 'Put wooden spoons, metal spoons and socks on the table and sort them by what they are made of.',
    'amd:fl_find': 'At bath time, guess which toy will float, then put it in the water and see.',
    'amd:sk_find': 'Drop a spoon and a key into a bowl of water and watch them sink to the bottom.',
    'amd:fl_yn': 'Before each test in a bowl of water, ask "Will it float?" and check the guess together.',
    'amd:sort_float': 'After testing things in water, make two piles: the ones that floated and the ones that sank.',
    'amd:lt_find': 'Walk through the home and find everything that gives light: lamps, a flashlight, the sun at the window.',
    'amd:lt_yn': 'Point to things in a room and ask "Does it give light?"',
    'amd:lt_dark': 'In a dark room, ask "What can help us see?" and fetch a flashlight together.',
    'amd:sort_light': 'Put a flashlight, a lamp, a ball and a cup on the floor and sort them: gives light or no light.',
    'amd:sea_name': 'Look at photos from different times of year and ask "Which season was it?"',
    'amd:sea_clue': 'Ask season riddles: "When do leaves change color and fall?" "When can we build a snowman?"',
    'amd:sea_wear': 'Name a season and let your child fetch one thing to wear for it.',
    'amd:ord_sea': 'Draw a tree four times, one for each season, and put the drawings in order from spring to winter.',
    'amd:nm_job': 'Spot helpers when you are out and say their job: doctor, firefighter, farmer, police officer.',
    'amd:job_who': 'Ask "Who puts out fires? Who helps sick people get well?" and act out the answer.',
    'amd:job_tool': 'Show a toy stethoscope or a toy fire truck and ask "Who uses this?"',
    'amd:sort_job': 'Play doctor and farmer: sort toys into the doctor\'s bag or the farmer\'s barn.',
    'amd:nm_go': 'Name the vehicles you see on a walk: car, bus, train, airplane.',
    'amd:go_find': 'Ask "Does it go on land, on the water, or in the sky?" about each vehicle you see.',
    'amd:go_yn': 'Play quick yes or no: "Can a bus fly? Does a ship go on the water?"',
    'amd:sort_go': 'Sort toy vehicles onto a road, into the water (a blue towel) or up in the sky (the couch).',
    'amd:rec_paper': 'Sort the recycling and find everything made of paper or cardboard.',
    'amd:rec_yn': 'Before throwing something away, ask together "Can we use it again, or make it into something new?"',
    'amd:sort_rec': 'Put the paper in one bag and the bottles and cans in another at recycling time.',
    'amd:hot_find': 'Name hot things in the kitchen from a safe distance: the stove, the kettle, a warm oven.',
    'amd:cold_find': 'Open the freezer together and name the cold things: ice, frozen peas, ice cream.',
    'amd:hot_yn': 'Point to things and ask "Is it hot?" Remind your child that hot things are for looking, not touching.',
    'amd:melt_find': 'Put an ice cube in the sun and watch it melt into water.',
    'amd:sort_hot': 'Draw a sun and a snowflake on two papers and sort pictures of hot and cold things onto them.',
    'amd:rv2_pair': 'Play "What goes together?": a chick and a hen, a tractor and a farmer, a winter day and a snowman.',
    'amd:rv2_odd': 'Line up three things of a kind and one that does not belong, and ask which one is different and why.',
    'amd:rv2_sort': 'Pick any two groups (float and sink, hot and cold) and sort things from around the home into them.',
    'amf:sort1': 'Cut happy and sad faces from a magazine and sort them into two piles together, naming each one.',
    'amf:sort2': 'Make angry and scared faces in turn and let your child put a toy on the "angry" or the "scared" side of the table.',
    'amf:sort3': 'Sort family photos or book pictures into surprised and tired, looking at the mouth and the eyes.',
    'amf:ssort': 'Tell tiny stories ("the ice cream fell", "a puppy came to visit") and sort them into happy and sad with two cups.',
    'amf:calmsort': 'Make a calm-down box together and sort ideas into "helps" (breathing, teddy, a book) and "does not help" (shouting, kicking).',
    'amf:helpsort': 'Look at people in a picture book and sort them into grown-ups who can help and those who cannot (a baby, a pet).',
    'amf:sharesort': 'Act out sharing and grabbing with toys and sort each little scene into "sharing" or "not sharing".',
    'amf:kindsort': 'At bedtime, sort the day\'s moments into kind and unkind, and talk about how each one felt.',
    'amf:ord11': 'Act out a three-part story with toys (oops, sorry, fixing it) and ask your child to retell it in order.',
    'amf:need': 'Before meals and bedtime, ask "What is your body telling you?" and name hungry, thirsty, sleepy or cold.',
    'amf:needyn': 'Hold up a thing (a coat, a cup, a pillow) and ask "Will this help if you are cold? Hungry? Sleepy?"',
    'amf:needsort': 'Pack a pretend bag for a hot day and one for a cold day, sorting clothes and things into the right bag.',
    'amf:lpart': 'Before a story, check together: eyes looking, ears listening, hands still.',
    'amf:listen1': 'Play "fetch it": say the name of one thing in the room and your child brings it back.',
    'amf:listenord': 'Say three things to bring (a spoon, a sock, a cup) and your child brings them in the same order.',
    'amf:ptq': 'At meals, practice asking with "please" and answering with "thank you", grown-ups too.',
    'amf:politeyn': 'With teddies, say a polite and a rude way to ask, and let your child tell which one is polite.',
    'amf:ptsort': 'When someone is kind to your child, prompt "thank you"; after an oops, prompt "sorry", and talk about which fits when.',
    'amf:truthsay': 'After a small accident, model "I did it, I am sorry" yourself, then fix it together.',
    'amf:truthyn': 'Tell silly stories where a toy blames the cat, and ask your child "Is that true?"',
    'amf:truthord': 'After a spill, go through the steps together: say what happened, tell a grown-up, wipe it up.',
    'amf:waitdo': 'Keep a small "waiting bag" (a book, a crayon) for lines and waiting rooms, and choose from it together.',
    'amf:turnnext': 'Line up toys for a ride and ask "Who had a turn? Who is next?"',
    'amf:waitord': 'Plant a seed or watch eggs and chicks in a book, and talk about how long good things take.',
    'amf:tryq': 'When something is hard, show the three helpers: take a breath, try again, or ask for help.',
    'amf:trysay': 'Swap "I can\'t" for "I can\'t do it yet" and say it out loud together when practicing.',
    'amf:tryord': 'Keep a first try (a drawing, a tower photo) and compare it with a later one to see how practice helps.',
    'amf:petneed': 'Care for a real or toy pet: food in the bowl, fresh water, a bed and a walk.',
    'amf:petyn': 'At the shop, ask which things are good for a pet and which are only for people.',
    'amf:petsort': 'Sort toys and pictures into "good for a pet" and "not for a pet".',
    'amf:tidysort': 'Tidy up together with two homes, a toy box and a laundry basket, and sort a small mixed pile.',
    'amf:tidywhere': 'Hold up one thing at clean-up time and ask "Where does it go?"',
    'amf:tidyodd': 'Hide a sock in a pile of toys and ask which one does not go in the toy box.',
    'amf:jobtool': 'Give your child one small daily job and let your child fetch the thing the job needs.',
    'amf:jobyn': 'Hold up a thing and a job ("a spoon to water the plant?") and let your child say yes or no.',
    'amf:jobord': 'Practice handwashing in order: wet, soap, rub, rinse, dry.',
    'amf:inclq': 'At the playground, practice the words "Do you want to play with us?" together.',
    'amf:inclno': 'Read a picture book and stop when someone is left out: ask how that feels and what would help.',
    'amf:inclsort': 'Act out games with teddies where one is left out or joins in, and sort them into "together" and "left out".',
    'amf:solvesay': 'Give two people one toy and practice "Let\'s take turns", "We can share" and "Let\'s play together".',
    'amf:solveyn': 'When there is a squabble, ask "Is that a fair way?" before anyone grabs.',
    'amf:solvesort': 'Use a timer for a favorite toy and talk about fair and not fair ways to share it.',
    'amf:belong2': 'Put out four things, three that go together and one that does not, and ask which one and why.',
    'amf:saymix': 'Play "What would you say?" for a gift, a spill, a toy two friends want, and asking for a snack.',
    'amf:needsort3': 'Sort snacks, drinks and bedtime things into three piles: for hungry, thirsty and sleepy.',
    'ama:csort': 'Mix red and blue toys in a basket and sort them into a red pile and a blue pile.',
    'ama:pmake': 'Say a color pattern out loud (red, blue, red, blue) and build it with blocks or beads.',
    'ama:lsort': 'Draw wavy and zigzag lines on scraps of paper, mix them up and sort them into two piles.',
    'ama:hsort': 'Gather a pot to hit, a jar of rice to shake and a straw to blow, and sort how each one is played.',
    'ama:lqsort': 'Make sounds around the house (a door, a spoon, a whisper) and sort them into loud and quiet.',
    'ama:hlorder': 'Fill three glasses with different amounts of water, tap them, and line them up from low to high.',
    'ama:fssort': 'Tap a beat on the table fast, then slow, and ask which one was fast.',
    'ama:seqorder': 'Play three sounds one after another (a clap, a tap, a stamp) and ask which came first, next and last.',
    'ama:amsort': 'Sort a crayon, a spoon drum, a brush and a shaker into an art pile and a music pile.',
    'ama:ldfind': 'Lay out paint chips or crayons of one color and ask which is the lightest and which the darkest.',
    'ama:ldmix': 'Add a drop of white to one blob of paint and a drop of black to another, and compare.',
    'ama:ldorder': 'Mix one color with more and more white and line up the blobs from light to dark.',
    'ama:wcfind': 'Point at things in a picture book and ask which ones are warm colors and which are cool.',
    'ama:wcthing': 'Color the same simple drawing twice, once in warm colors and once in cool colors.',
    'ama:wcsort': 'Sort crayons into warm colors and cool colors on two plates.',
    'ama:shpic': 'Go on a shape hunt and name the shape of a plate, a window, a door and a slice of cheese.',
    'ama:shmake': 'Build a house, a snowman or an ice cream from paper circles, squares and triangles.',
    'ama:shsort': 'Sort round things and things with corners from the kitchen into two groups.',
    'ama:gnext': 'Build towers of one, two and three blocks and ask what the next tower looks like.',
    'ama:gmiss': 'Make a staircase of block towers, take one away, and ask which one is missing.',
    'ama:gorder': 'Mix up towers of different heights and put them in order from small to big.',
    'ama:symfind': 'Look in a mirror together and check whether the two sides of a face, a cup or a toy match.',
    'ama:symhalf': 'Fold paper, paint on one half, press it closed and open it to see both halves match.',
    'ama:symsort': 'Fold leaves and paper shapes in half to sort the ones whose halves match from the ones that do not.',
    'ama:nfpick': 'Look out of the window and find something near that looks big and something far that looks small.',
    'ama:nfwhich': 'Stand two toys at different distances and ask which one looks bigger, and which one is near.',
    'ama:nforder': 'Place three toys near, farther and far away, and line up photos or drawings of them from near to far.',
    'ama:txfind': 'Put a pillow, an egg, a rock and a brush on the table and ask which one feels soft, smooth or rough.',
    'ama:txodd': 'Feel three soft things and one rough thing with eyes closed, and find the one that feels different.',
    'ama:txsort': 'Sort things from a feely bag into soft things and smooth things.',
    'ama:mkhow': 'After making art together, ask what it was made with: a brush, clay, glue or a stamp.',
    'ama:mkwhat': 'Hold up a brush, play dough, glue or a potato stamp and ask what you could make with it.',
    'ama:mksort': 'Lay out a brush, glue, scissors and play dough and sort them by the art they make.',
    'ama:sbhear': 'Tap a steady beat, then a bumpy uneven one, and ask which was steady.',
    'ama:sbcmp': 'Take turns tapping two beats on a pot, one steady and one not, and pick the steady one.',
    'ama:sbsort': 'March to a steady beat, then stop and wobble to an uneven one, and name which is which.',
    'ama:lshear': 'Hum a long note and clap a short one, and ask which was long.',
    'ama:lscmp': 'Make two sounds, one long and one short, and ask which one was longer.',
    'ama:rhypic': 'Draw lines and dots for long and short sounds, then clap the rhythm together.',
    'ama:rhybuild': 'Clap a rhythm of long and short sounds and lay out sticks and buttons in the same order.',
    'ama:mshape': 'Sing a few notes and move a hand up, down or flat to show the shape of the tune.',
    'ama:mfind': 'Draw a hill shape and sing a tune that goes up and then comes down to match it.',
    'ama:mbuild': 'Tap three water glasses in an order and ask your child to tap them back in the same order.',
    'ama:mdhear': 'Play a short piece of music and ask whether it is for dancing or for sleeping.',
    'ama:mdcmp': 'Play a fast song and a lullaby and ask which one is for bedtime.',
    'ama:mdsort': 'Make a dancing playlist and a sleeping playlist together from songs you know.',
    'amh:s_order': 'At bedtime, let your child call out each step before you do it: bath, pajamas, teeth, story, bed.',
    'amh:r_order': 'Lay three or four picture cards of a daily routine on the floor out of order and let your child line them up.',
    'amh:bd_name': 'Play "point to your..." with eyes, ears, nose, mouth, hands and teeth, taking turns calling them out.',
    'amh:bd_do': 'Ask "What do you see with? What do you hear with?" and let your child point to the right part.',
    'amh:bd_sort': 'Point to a part of the body, then to a cup or a sock, and let your child say "part of me" or "not part of me".',
    'amh:se_safe': 'On a walk, stop and ask which sense is helping right now: ears for cars, eyes for the light.',
    'amh:se_hear': 'With eyes closed, let your child guess a sound you make, then a smell you hold near, then something soft you place in their hand.',
    'amh:se_sound': 'Gather a few things and let your child sort them into "makes a sound" and "quiet" by trying each one.',
    'amh:g_cough': 'Practice an elbow sneeze and a tissue sneeze together, then wash hands with soap.',
    'amh:g_share': 'Point to things at home and ask "Share it, or just for you?" for a ball, a toothbrush and a cup.',
    'amh:g_sort': 'Make two piles at home: toys to share with friends and things that are just for one person, like a toothbrush.',
    'amh:pl_which': 'At the store or the fridge, hold up a food and ask "Fruit or vegetable?"',
    'amh:pl_color': 'Count the colors on your child\'s plate at dinner and try to add one more color.',
    'amh:pl_fv': 'Put real fruits and vegetables on the table and sort them into two bowls together.',
    'amh:wx_wear': 'Look outside each morning and let your child pick the hat, coat or boots the weather needs.',
    'amh:wx_sun': 'Before going out on a sunny day, let your child check: hat, sunglasses, water bottle.',
    'amh:wx_sort': 'Pull clothes from the closet and sort them into piles for sunny, rainy and snowy days.',
    'amh:f_hot': 'In the kitchen, point to the oven, the toaster and the heater and say together "Hot! Stop and ask."',
    'amh:f_do': 'Practice a calm smoke alarm drill: walk outside together to your family\'s meeting spot.',
    'amh:f_sort': 'Point to things in the kitchen and let your child say "safe to touch" or "stop and ask".',
    'amh:hm_not': 'Walk through your home and name the grown-up things together: knives, pills, cords and plugs.',
    'amh:hm_who': 'When you use a knife or plug something in, say "This is a grown-up job" and let your child watch from a safe spot.',
    'amh:hm_sort': 'Hold up a toy or a spoon, then point to a plug or the medicine shelf, and let your child say "safe" or "ask first".',
    'amh:sg_job': 'When you see a helper out and about, like a police officer, nurse or firefighter, talk about how they help.',
    'amh:sg_tell': 'Ask your child to name three grown-ups they could tell if something is wrong.',
    'amh:sg_sort': 'Look at family photos and pictures of helpers and sort them into "my family" and "helpers".',
    'amh:dr_name': 'Play doctor and dentist with a toy kit, naming the bandage, the toothbrush and the floss as you use them.',
    'amh:dr_use': 'Before a doctor or dentist visit, act out what will happen with a stuffed animal as the patient.',
    'amh:dr_sort': 'Put a few snacks on the table and sort them into "kind to teeth" and "sugary treat" together.',
    'amh:lb_need': 'Through the day, ask "How does your body feel?" and help your child match the feeling to what helps.',
    'amh:lb_sick': 'Practice the words together: "My tummy hurts. I need to tell my grown-up."',
    'amh:lb_sort': 'Lay out an apple, a cup of water and a pillow and let your child match each one to hungry, thirsty or tired.',
    'amh:mv_pick': 'Gather a ball, a kite or shoes and a pillow and ask "Which one is for running and playing?"',
    'amh:mv_body': 'Go outside and take turns throwing, kicking and running, then drink water and rest.',
    'amh:mv_sort': 'Make two piles of toys and things: for playing and for resting.',
    'amh:go_name': 'Before heading out, let your child name the gear: car seat, helmet, sun hat, water bottle.',
    'amh:go_use': 'Let your child say "click" as you buckle the car seat, and "helmet on" before every bike ride.',
    'amh:go_sort': 'Lay out a helmet and a toy and ask "Keeps you safe, or just for fun?"',
    'amn:c100': 'Line up small things in rows of ten and count the full rows by tens before counting the ones left over.',
    'amn:flats': 'Draw a big square for each hundred and count them together: one hundred, two hundred, three hundred.',
    'amn:byhund': 'Count out loud by hundreds from zero to one thousand, taking a step for each hundred.',
    'amn:byten3': 'Count by tens from 260 to 320 together and stop at 300 to notice the new hundred.',
    'amn:flatsright': 'Say a wrong number of hundreds on purpose and let your child catch the mistake.',
    'amn:pv3': 'Draw squares for hundreds, sticks for tens and dots for ones, then read the number together.',
    'amn:pvbuild': 'Build a number with coins: dollar bills for hundreds, dimes for tens and pennies for ones.',
    'amn:pvchart': 'Draw three boxes for hundreds, tens and ones and write a digit in each to make a number.',
    'amn:pvshow': 'Draw a number in squares, sticks and dots and ask your child to say which number it shows.',
    'amn:pvright': 'Show a number in squares, sticks and dots and say it wrong once so your child can fix it.',
    'amn:find1000': 'Say a three-digit number out loud and ask your child to write it, then check each place.',
    'amn:expand': 'Write 300 + 40 + 5 and ask what number it makes, then swap the order of the parts.',
    'amn:digitval': 'Point to one digit in a house number and ask what that digit is worth.',
    'amn:expright': 'Write a number broken into hundreds, tens and ones with one part wrong and let your child fix it.',
    'amn:cmpblk3': 'Draw two numbers in squares and sticks and compare the hundreds first.',
    'amn:cmp3': 'Read two prices or page numbers and ask which is greater, looking at the hundreds first.',
    'amn:cmp3right': 'Say that one number is more than another, sometimes wrongly, and let your child judge.',
    'amn:order3': 'Write three numbers on cards and put them in a line from smallest to greatest.',
    'amn:order3d': 'Write three numbers on cards and line them up from greatest to smallest.',
    'amn:greatest': 'Pick three page numbers in a book and ask which one is the greatest.',
    'amn:orderblk': 'Draw three numbers in blocks and put them in order from smallest to greatest.',
    'amn:more10b': 'Add one stick of ten to a drawing and ask what number it is now.',
    'amn:more10': 'Say a number and ask for ten more, then one hundred more, and notice which digit changes.',
    'amn:seq3': 'Count by fives or tens from a starting number and ask what comes next.',
    'amn:seqright': 'Count on by tens and make one mistake on purpose for your child to spot.',
    'amn:eobj': 'Put socks or spoons in pairs and check whether one is left over.',
    'amn:eosort': 'Read house numbers on a walk and sort them into even and odd.',
    'amn:evenpick': 'Look at the last digit of a number together: 0, 2, 4, 6 and 8 mean even.',
    'amn:eoright': 'Line counters up in pairs and say even or odd, sometimes wrongly, for your child to check.',
    'amn:nlgap': 'Draw a number line counting by tens and leave one number blank to fill in.',
    'amn:nlarrow': 'Draw a number line from 300 to 400 and point to a mark for your child to name.',
    'amn:nlhop': 'Draw jumps of ten on a number line to add tens, saying each number you land on.',
    'amn:nlright': 'Point to a mark on a number line and name it, sometimes wrongly, for your child to check.',
    'amn:modelodd3': 'Show one number three ways, as digits, as blocks and in a chart, and add one that does not match.',
    'amn:sort500': 'Read numbers from a page and sort them into less than 500 and more than 500.',
    'amn:between3': 'Ask what comes after 399 or before 500 and count across the hundred together.',
    'amn:hcfind': 'Draw or print a hundred chart, call out a number like 67 and let your child find it: first the row that starts with 61, then along the row.',
    'amn:hcmore': 'Put a coin on a square of a hundred chart and ask for ten more and ten less: slide it one row down or up to check, and one square along for one more.',
    'amn:hcby10': 'Start on any number of a hundred chart, like 7, and count by tens down the column together: 7, 17, 27, 37. Notice that the ones digit stays the same.',
    'amn:hcmiss': 'Cover a few numbers of a hundred chart with sticky notes and let your child say what is under each one before lifting the note to check.',
    'amn:addobj2': 'Make two groups of small things in rows of ten and add the tens first, then the ones.',
    'amn:addblk': 'Draw two numbers in blocks and put the hundreds, tens and ones together.',
    'amn:addmental': 'Add ten or one hundred to a number in your head and say which digit changes.',
    'amn:addvert': 'Write a sum in columns and add the ones, then the tens, then the hundreds.',
    'amn:addright': 'Write a sum in columns with the answer sometimes wrong and let your child check it.',
    'amn:trade': 'Swap ten pennies for a dime to show that ten ones make one ten.',
    'amn:addrblk': 'Add two numbers with blocks and trade ten small cubes for one stick when there are ten or more.',
    'amn:addr': 'When the ones make ten or more, write the new ten above the tens column.',
    'amn:addrright': 'Show a sum where the new ten was forgotten and ask your child to find the mistake.',
    'amn:subobj2': 'Take some things away from rows of ten and count what is left.',
    'amn:subblk': 'Cross out blocks to take away, ones first, then tens, then hundreds.',
    'amn:submental': 'Take away ten or one hundred in your head and say which digit changes.',
    'amn:subvert': 'Write a take-away in columns and work from the ones place to the hundreds place.',
    'amn:subrblk': 'Break a ten stick into ten ones when there are not enough ones to take away.',
    'amn:subr': 'Check that the top digit is big enough in each column before taking away, and break a ten if it is not.',
    'amn:subrright': 'Show a take-away where the smaller digit was taken from the bigger one and ask what went wrong.',
    'amn:missadd': 'Ask what number goes with 125 to make 300, and check by adding.',
    'amn:bar3w': 'Draw a bar in two parts with numbers on them and add the parts to find the whole.',
    'amn:bar3p': 'Draw a whole bar with one part known and take that part away to find the other.',
    'amn:bar3show': 'Draw two bar models for one sum and ask which one matches.',
    'amn:bar3right': 'Draw a bar model with the whole sometimes wrong and let your child check it.',
    'amn:bcmore': 'Draw two bars, one longer, and find how much longer it is by taking away.',
    'amn:bcless': 'Compare two amounts with bars and ask how many fewer the shorter one has.',
    'amn:bctop': 'Draw a short bar and add the extra part to find the longer bar.',
    'amn:bcright': 'Compare two bars and say how many more, sometimes wrongly, for your child to check.',
    'amn:bills': 'Count play bills with the biggest ones first.',
    'amn:dolcent': 'Count the dollars first, then the coins, and say the total as dollars and cents.',
    'amn:centsdol': 'Write 345 cents as $3.45 and talk about why the dot goes after the dollars.',
    'amn:moneyright': 'Count some money out loud and make one mistake on purpose for your child to catch.',
    'amn:moneymore': 'Put two small piles of money side by side and decide which is worth more.',
    'amn:pricecmp': 'Compare two prices at the store, dollars first, then cents.',
    'amn:ordermoney': 'Line up three price tags from the cheapest to the most expensive.',
    'amn:buy2d': 'Add the prices of two things on a shopping list together.',
    'amn:change': 'Pretend to pay with a ten-dollar bill and count up to find the change.',
    'amn:addsubodd': 'Write three sums that make the same number and one that does not, and find the odd one out.',
    'amn:missnum3': 'Ask how many tens or hundreds must be added to get from one number to another.',
    'amn:grpall': 'Put the same number of snacks on a few plates and count them all.',
    'amn:grpn': 'Look at equal groups and ask how many groups there are and how many are in each.',
    'amn:grpshow': 'Make groups that are equal and groups that are not, and ask which ones are equal.',
    'amn:grpright': 'Describe groups as so many groups of so many, sometimes the wrong way round, for your child to check.',
    'amn:arrall': 'Find arrays at home, like egg cartons or muffin pans, and count the rows.',
    'amn:arrmul': 'Match an array of buttons to a times sentence such as 3 × 4.',
    'amn:arrright': 'Say how many rows and how many in each row, sometimes wrongly, for your child to check.',
    'amn:grp2510': 'Count shoes in twos, fingers in fives and toes in tens.',
    'amn:skipnl': 'Hop along a number line by fives and count the hops.',
    'amn:times2510': 'Practice the 2, 5 and 10 times facts by counting on: 5, 10, 15, 20.',
    'amn:mulright': 'Say a times fact, sometimes wrongly, and let your child check it.',
    'amn:grp34': 'Make groups of three or four with small things and count them all.',
    'amn:arr34': 'Lay out rows of three or four and count the whole array.',
    'amn:times34': 'Practice the 3 and 4 times facts using groups of small things.',
    'amn:missfac': 'Ask how many groups of four make twelve, and check with small things.',
    'amn:mul34right': 'Say a 3 or 4 times fact, sometimes wrongly, and let your child check it.',
    'amn:share': 'Share a snack fairly among a few plates, one at a time, and count each plate.',
    'amn:divfact': 'Turn a sharing story into a fact such as 12 ÷ 3 = 4.',
    'amn:shareright': 'Share things on plates and say the fact, sometimes wrongly, for your child to check.',
    'amn:grpdiv': 'Put things in groups of the same size and count how many groups there are.',
    'amn:divline': 'Jump back along a number line by the same amount to zero and count the jumps.',
    'amn:famodd': 'Write a times fact and its divide facts, add one that is not true, and find it together.',
    'amn:divright': 'Say a divide fact, sometimes wrongly, and let your child check it with small things.',
    'amn:fracname': 'Fold paper into equal parts, color some, and name the colored part.',
    'amn:fracshow': 'Cut a sandwich into parts that are equal and parts that are not, and talk about the difference.',
    'amn:fracwhole': 'Ask how many quarters of an orange make the whole orange.',
    'amn:fracright': 'Name a colored part of a strip, sometimes wrongly, for your child to check.',
    'amn:fraccmp': 'Fold two strips of the same size into halves and quarters and compare the parts.',
    'amn:fraccmpn': 'Talk about why one quarter is smaller than one half even though four is bigger than two.',
    'amn:fracorder': 'Line up one half, one third and one quarter of the same strip from smallest to biggest.',
    'amn:fracadd': 'Add one quarter and two quarters of a pizza and count the quarters.',
    'amn:mulstory': 'Tell a story about bags with the same number of things in each and find the total.',
    'amn:divstory': 'Tell a story about sharing snacks fairly among friends and find each share.',
    'amn:fracodd': 'Show one fraction as a number and as a strip, add one that does not match, and find it.',
    'amn:ropem': 'Measure a long rope or ribbon with a meter stick or tape.',
    'amn:unitsort': 'Decide whether a pencil or a door should be measured in centimeters or meters.',
    'amn:lencmp': 'Lay two ropes side by side and decide which is longer.',
    'amn:ropemright': 'Measure something in meters and say the length, sometimes wrongly, for your child to check.',
    'amn:kgdial': 'Read the kitchen scale together when weighing fruit in kilograms.',
    'amn:gdial': 'Weigh small things on a kitchen scale and read the grams.',
    'amn:heavier': 'Hold two things, one in each hand, and guess which is heavier before checking.',
    'amn:kgright': 'Read a scale out loud, sometimes wrongly, for your child to check.',
    'amn:jugread': 'Pour water into a measuring jug and read how many liters there are.',
    'amn:jugmore': 'Put two cups of water side by side and decide which has more.',
    'amn:jugorder': 'Line up three cups of water from least to most.',
    'amn:literright': 'Read a measuring jug out loud, sometimes wrongly, for your child to check.',
    'amn:clock5': 'Count by fives around a clock face to read the minutes.',
    'amn:setclock': 'Set a toy clock or draw the hands to show a time you say.',
    'amn:min5': 'Point to the long hand and count by fives to find the minutes after the hour.',
    'amn:clock5right': 'Read a clock out loud, sometimes wrongly, for your child to check.',
    'amn:ampm': 'Talk about what your family does in the morning (a.m.) and in the evening (p.m.).',
    'amn:hours': 'Count the hours from the start to the end of a trip or a movie.',
    'amn:hourmin': 'Remember together that one hour is sixty minutes, and count by sixties for two or three hours.',
    'amn:timeorder': 'Put the morning routine times in order from earliest to latest.',
    'amn:patsize': 'Make a pattern of big and small things and ask what comes next.',
    'amn:patturn': 'Make a pattern by turning one shape and ask what comes next.',
    'amn:pathide': 'Hide one piece of a pattern and ask which piece is missing.',
    'amn:solidname': 'Name solid shapes around the house: a ball is a sphere, a can is a cylinder.',
    'amn:solidobj': 'Find things at home that have the same shape as a cube, a cone or a cylinder.',
    'amn:solidsort': 'Roll things on a table: those with a curved face can roll.',
    'amn:pgcount': 'Make a picture graph where each picture stands for two, and count by twos.',
    'amn:pgmost': 'Look at a picture graph and find the row with the most and the fewest.',
    'amn:pgright': 'Read a picture graph out loud, sometimes wrongly, for your child to check.',
    'amn:moneyodd': 'Show the same amount in coins, in dollars and cents, and in cents, and add one that does not match.',
    'amn:endtime': 'Ask when an activity ends if it starts at three o\'clock and lasts two hours.',
    'amn:measright': 'Read a scale, a jug or a tape out loud, sometimes wrongly, for your child to check.',
  };
  const offline = (id, sk) => OFF[id + ':' + sk] || OFF[id] || '';

  /* ---- what is missed most, in plain words (PROG-006) ---- */
  function missed(p, id, its) {
    if (id === 'sh') {
      const miss = {}; its.filter(i => !i.ok && i.pic && !i.say).forEach(i => { const key = `${i.mode}|${i.tgt}|${i.pic}`; miss[key] = (miss[key] || 0) + 1; });
      return Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => {
        const [mode, tgt, pic] = k.split('|'), c = LG.art.PICS.find(x => x.id === pic);
        const what = { init: 'words that start with', fin: 'words that end with', mid: 'the middle sound', has: 'the sound', syl: 'syllables:', soft: 'soft' }[mode] || '';
        return c && (mode === 'init' || mode === 'fin')
          ? `Picked <b>${esc(pic)}</b> (${mode === 'fin' ? 'ends with' : 'starts with'} /${esc(mode === 'fin' ? c.fin : c.init)}/) when hunting /${esc(tgt)}/ &times; ${n}`
          : `Picked the word <b>${esc(pic)}</b> when hunting ${what} ${esc(tgt)} &times; ${n}`;
      });
    }
    const by = {}; its.filter(i => S.isMiss(i) && i.t).forEach(i => { const o = by[i.t] = by[i.t] || { n: 0, pic: {} }; o.n++; const a = i.pic != null ? i.pic : i.a; if (a != null && typeof a !== 'object' && String(a).length < 24 && !(typeof a === 'number' && a === 0 && i.pic == null)) o.pic[a] = (o.pic[a] || 0) + 1; });
    return Object.entries(by).sort((a, b) => b[1].n - a[1].n).slice(0, 5).map(([t, o]) => {
      const top = Object.entries(o.pic).sort((a, b) => b[1] - a[1])[0];
      return `${esc(t)} &mdash; missed ${plural(o.n, 'time')}${top ? ` (answered <b>${esc(top[0])}</b>${top[1] > 1 ? ' &times; ' + top[1] : ''})` : ''}`;
    });
  }
  /* A few facts a game's own answer records can show (the per-game report lines of the spec). Each returns plain sentences. */
  function extras(p, id, its) {
    const out = [], said = its.filter(i => i.say), saidOk = said.filter(i => i.ok).length, saidMiss = said.filter(S.isMiss).length;
    if (said.length) out.push(`Answers said out loud with a grown-up: ${saidOk} heard${saidMiss ? ', ' + plural(saidMiss, 'try-again') : ''}. Tapped answers: ${its.filter(i => !i.say && i.ok).length}.`);
    if (id === 'sw') {
      const pair = {}; its.filter(i => S.isMiss(i) && i.pic && /^w:/.test(i.q || '')).forEach(i => { const k = i.q.slice(2) + '|' + i.pic; pair[k] = (pair[k] || 0) + 1; });
      const top = Object.entries(pair).filter(e => e[1] >= 2).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => { const [w, x] = k.split('|'); return `"${esc(x)}" for "${esc(w)}" &times; ${n}`; });
      if (top.length) out.push('Words mixed up: ' + top.join(', ') + '.');
      const known = new Set(its.filter(i => i.ft && /^w:/.test(i.q || '')).map(i => i.q.slice(2)));
      if (known.size) out.push(`Words found on the first try at least once: ${known.size}.`);
    }
    if (id === 'cd') { const sw = its.filter(i => i.swap).length; if (sw) out.push(`Set the clock with the two hands swapped ${plural(sw, 'time')}.`); }
    if (id === 'rt' && said.length) out.push('Saying a rhyme is the stronger sign: a rhyme that is only picked can be a lucky tap.');
    return out;
  }

  /* ---- level changes (PROG-008) ---- */
  function histLine(h) {
    if (h.note) return `${h.d}: ${esc(h.note)}`;
    const g = h.game ? gname(h.game) : 'Sound Hunt', l = LVN(h.level);
    const what = h.by === 'mastery' ? `${l} opened (mastery)` : h.by === 'placement' ? `placed at ${l} (warm-up check)` : h.by === 'adult reset' ? `reset to ${l} (adult)` : h.level === 'auto' ? 'level back to Automatic (adult)' : `level set to ${l} (adult)`;
    return `${h.d}: ${esc(g)}: ${esc(what)}`;
  }
  const history = (p, id) => S.db.history.filter(h => h.p === p.id && (!id || h.game === id || (!h.game && id === 'sh' && /Sound Hunt/.test(h.note || '')) || (h.note && h.note.indexOf(gname(id) + ':') === 0)));

  /* ---- warm-up check results (SKIP-028) ---- */
  function checkLine(p, c, withGame) {
    const lvls = LV.filter(l => c.lv && c.lv[l]), K = kit(), game = K.gameOf(c.g), top = K.LV[K.topOf(p, c.g)];
    const per = lvls.map(l => `${LVN(l)} ${c.lv[l].ok} of ${c.lv[l].n}`).join(', ');
    const label = (l, sk) => (((K.skillsOf(game, l) || []).find(x => x.id === sk) || {}).label || sk);
    const weak = []; lvls.forEach(l => Object.entries(c.lv[l].sk || {}).forEach(([sk, v]) => { if (v[0] && v[1] / v[0] < 0.8 && (!c.placed || LV.indexOf(l) <= LV.indexOf(c.placed) + 1)) weak.push(`${label(l, sk)} (${v[1]} of ${v[0]})`); }));
    let out;
    if (!c.placed) out = c.n < K.CHK.min ? 'too few questions to tell; the level was not changed' : 'no level reached 80% yet; the level was not changed';
    else if (c.applied) out = `placed at <b>${esc(LVN(c.placed))}</b>${LV.indexOf(c.placed) > 0 ? '; lower levels are marked as shown in a check' : ''}`;
    else out = `showed <b>${esc(LVN(c.placed))}</b>, which is below the level in use; the level was not changed`;
    const canUse = c.placed && !c.applied && c.placed !== top;
    const sk = lvls.map(l => `<div class="note"><b>${esc(LVN(l))}</b>: ${Object.entries(c.lv[l].sk || {}).map(([s, v]) => `${esc(label(l, s))} ${v[1]} of ${v[0]}`).join('; ')}</div>`).join('');
    const missed = (c.miss || []).length ? `<div class="note">Not right in this check: ${c.miss.slice(0, 8).map(m => esc(m.t)).join(' &middot; ')}</div>` : '';
    return `<li>${c.d}${withGame ? ' &middot; <b>' + esc(gname(c.g)) + '</b>' : ''} &middot; started at ${esc(LVN(c.start))} &middot; ${plural(c.n, 'question')} in ${mins(c.sec) || 1} min${c.stopped ? ' (stopped early)' : ''} &middot; ${esc(per)} &rarr; ${out}.
      ${canUse ? `<button class="mini" data-act="chk-apply" data-g="${c.g}" data-l="${c.placed}">Use ${esc(LVN(c.placed))} for ${esc(gname(c.g))}</button>` : ''}
      ${weak.length ? `<div class="note">Worth practicing: ${weak.map(esc).join(', ')}.</div>` : ''}
      <details><summary>each skill</summary>${sk}${missed}</details></li>`;
  }
  function checkCard(p) {
    const K = kit(), ids = games(), mine = S.checksFor(p.id).slice().reverse(), who = S.shortName(p);
    return `<div class="card-a" id="chk-card"><h3>Warm-up check (finds the right level)</h3>
      <p class="note">Press Start and hand the tablet to ${esc(who)}. It looks like an ordinary game with no lightbulb. Every answer gets the same friendly word and a star, right or not, and nothing is ever marked wrong. The questions get harder after 4 right out of 5 and easier after 2 not right out of 3. Each game stops by itself after at most 25 questions or 10 minutes, usually much sooner; the Home button stops it at any time and what was done still counts.</p>
      <p class="note">${esc(who)} is placed at the highest level with at least 5 questions and 80% of them right. Lower levels are marked "shown in a check". A check never moves a level down by itself. Answers given in a check are kept in the result below, not in the answer history, so they do not count for or against mastery.</p>
      <label class="row">Game <select id="chk-game"><option value="all">All ten games, one after another</option>${ids.map(id => `<option value="${id}">${esc(gname(id))}</option>`).join('')}</select></label>
      <label class="row">Start at <select id="chk-level"><option value="">The level ${esc(who)} is on now</option>${LV.map(l => `<option value="${l}">${esc(LVN(l))}</option>`).join('')}</select></label>
      <div class="row"><button class="mini go" data-act="chk-start">Start the warm-up for ${esc(who)}</button></div>
      <h4>Results</h4><ul class="chk-list">${mine.slice(0, 12).map(c => checkLine(p, c, true)).join('') || '<li>No warm-up checks yet.</li>'}</ul></div>`;
  }

  /* ---- all ten games on one screen (PROG-002, PROG-005, PROG-009) ---- */
  function summaryCard(p, openId) {
    const ms = games().map(id => model(p, id));
    const rows = ms.map(m => `<tr class="${m.id === openId ? 'on' : ''}"><td><b>${esc(m.name)}</b></td>
      <td>${esc(LVN(m.level))}${m.hold ? ' <span class="note">(set by adult)</span>' : m.demo.length ? ' <span class="note">(placed by a check)</span>' : ''}</td>
      <td>${m.allDone ? 'Every level mastered' : m.cur ? esc(m.cur.label) : 'Level mastered'}</td>
      <td>${m.mastered} of ${m.atLevel}</td>
      <td>${m.acc == null ? '&ndash;' : pct(m.acc)}</td>
      <td>${m.last || 'not yet'}</td><td>${mins(weekSec(p, m.id)) || '&ndash;'}</td>
      <td><button class="mini" data-act="rep-open" data-g="${m.id}">${m.id === openId ? 'Hide' : 'Report'}</button></td></tr>`).join('');
    const week = [6, 5, 4, 3, 2, 1, 0].map(n => { const d = dayStr(n), sec = p.time[d] || 0, gs = Object.keys((p.gtime || {})[d] || {}).map(gname); const played = gs.length ? gs : Array.from(new Set(S.db.items.filter(i => i.p === p.id && i.d === d).map(i => gname(i.g || 'sh')))); return `<tr><td>${d}</td><td>${mins(sec) ? mins(sec) + ' min' : '&ndash;'}</td><td>${played.map(esc).join(', ') || '&ndash;'}</td></tr>`; }).join('');
    const review = ms.flatMap(m => m.skills.filter(s => s.state === 'needs review').map(s => `${esc(m.name)}: ${esc(s.label)}`));
    return `<div class="card-a" id="rep-summary"><h3>All ten games at a glance: ${esc(S.fullName(p))}</h3>
      <div class="table-wrap"><table class="rep-table"><thead><tr><th>Game</th><th>Level</th><th>Working on</th><th>Skills mastered</th><th>First-try</th><th>Last played</th><th>Min, 7 days</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
      ${review.length ? `<p class="warn-soft"><b>Needs review:</b> ${review.join(' &middot; ')}</p>` : ''}
      <p class="note">First-try is for the level in the row: questions answered with no hint and no wrong tap first. Minutes per game are counted from this version on.</p>
      <details><summary>Play time, last 7 days</summary><div class="table-wrap"><table><thead><tr><th>Day</th><th>Time</th><th>Games played</th></tr></thead><tbody>${week}</tbody></table></div></details>
      <div class="row"><button class="mini" data-act="rep-download">Download this summary (text file)</button></div></div>
      ${openId ? gameCard(p, openId) : ''}`;
  }

  /* ---- one game (PROG-003, 004, 006, 007, 008 and each game's own report line) ---- */
  function gameCard(p, id) {
    const m = model(p, id), K = kit(), top = LV.indexOf(m.top);
    const lvls = LV.filter(l => m.skills.some(s => s.level === l));
    const table = l => `<div class="table-wrap"><table><thead><tr><th>Skill</th><th>Where it stands</th><th>First-try</th><th>Answered</th><th>With a hint</th><th>Days</th></tr></thead><tbody>${m.skills.filter(s => s.level === l).map(s => `<tr><td>${esc(s.label)}</td><td>${pill(s.state)}${s.set ? ' <span class="note">(set by adult)</span>' : ''}</td><td>${s.scored ? pct(s.acc) + ' <span class="note">of ' + s.scored + '</span>' : '&ndash;'}</td><td>${s.n}</td><td>${s.hints}</td><td>${s.days}</td></tr>`).join('')}</tbody></table></div>`;
    const levels = lvls.map(l => { const i = LV.indexOf(l), tag = i > top ? 'not open yet' : m.demo.includes(l) ? 'shown in a check' : l === m.level ? 'the level in play' : ''; const any = m.skills.some(s => s.level === l && (s.n || s.scored)); return `<details ${l === m.level ? 'open' : ''}><summary><b>${esc(LVN(l))}</b>${tag ? ' <span class="note">(' + tag + ')</span>' : ''}${!any && l !== m.level ? ' <span class="note">no answers yet</span>' : ''}</summary>${table(l)}</details>`; }).join('');
    const good = m.skills.filter(s => s.scored >= 10 && s.acc >= 0.85).map(s => esc(s.label));
    const weak = m.skills.filter(s => (s.scored >= 5 && s.acc < 0.6) || s.state === 'needs review');
    const miss = missed(p, id, m.its), ex = extras(p, id, m.its), undesc = id !== 'sh' && !miss.length && m.its.some(i => S.isMiss(i));
    const tips = (weak.length ? weak : m.cur && m.cur.scored >= 5 && m.cur.acc < 0.75 ? [m.cur] : []).map(s => ({ s, t: offline(id, s.id) })).filter(x => x.t);
    const seen = new Set(), tipHtml = tips.filter(x => !seen.has(x.t) && seen.add(x.t)).map(x => `<li><b>${esc(x.s.label)}:</b> ${esc(x.t)}</li>`).join('');
    const checks = S.checksFor(p.id, id).slice().reverse().slice(0, 5).map(c => checkLine(p, c, false)).join('');
    const hist = history(p, id).map(h => `<li>${histLine(h)}</li>`).join('');
    const wk = mins(weekSec(p, id));
    return `<div class="card-a rep-game" id="rep-game"><h3>${esc(m.name)}: report for ${esc(S.fullName(p))} <button class="mini" data-act="rep-open" data-g="${id}">Close</button></h3>
      <p><b>Level:</b> ${esc(LVN(m.level))}${m.hold ? ' (set by adult)' : ''} &middot; <b>Working on:</b> ${m.allDone ? 'every level is mastered' : m.cur ? esc(m.cur.label) : 'this level is mastered'} &middot; <b>Played on</b> ${plural(m.days, 'day')}${m.last ? ', last on ' + m.last : ''}${m.rounds != null ? ' &middot; ' + plural(m.rounds, 'round') + ' finished' : ''}${wk ? ' &middot; ' + wk + ' min in the last 7 days' : ''}</p>
      ${levels}
      <h4>Going well</h4><p>${good.length ? good.join(', ') + '.' : 'Nothing has reached 85% first-try over 10 questions yet.'}</p>
      <h4>Missed most often</h4>${miss.length ? `<ul>${miss.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${undesc ? 'Misses from before this version were stored without the question, so they cannot be listed. New ones will show here.' : 'No misses recorded yet.'}</p>`}
      ${weak.length ? `<p><b>Low first-try so far:</b> ${weak.map(s => `${esc(s.label)}${s.scored ? ' (' + pct(s.acc) + ' of ' + s.scored + ')' : ''}`).join(', ')}.</p>` : ''}
      ${ex.length ? `<h4>Also noticed</h4><ul>${ex.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
      ${tipHtml ? `<h4>To try away from the screen</h4><ul>${tipHtml}</ul>` : ''}
      <h4>Warm-up checks</h4><ul class="chk-list">${checks || '<li>None yet for this game.</li>'}</ul>
      <h4>Level changes</h4><ul>${hist || '<li>No level changes yet.</li>'}</ul>
      <p class="note">Where a skill stands: not started; practicing; mastered (the mastery rule below is met, or an adult marked it); shown in a check (the level was shown in a warm-up check, so it was skipped); needs review (under 60% first-try over 10 or more questions, or an adult marked it as needing practice).</p></div>`;
  }

  /* ---- plain text for record keeping (PROG-010) ---- */
  function text(p) {
    const L = [`Ollie's Playground: progress summary`, `Player: ${S.fullName(p)}`, `Date: ${S.today()}`, ''];
    const wk = [0, 1, 2, 3, 4, 5, 6].reduce((a, n) => a + (p.time[dayStr(n)] || 0), 0);
    L.push(`Play time, last 7 days: ${mins(wk)} min. Stars: ${p.stars}. Stickers: ${p.stickers.length}.`, '');
    games().forEach(id => {
      const m = model(p, id);
      L.push(`${m.name}`, `  Level: ${LVN(m.level)}${m.hold ? ' (set by adult)' : m.demo.length ? ' (placed by a warm-up check)' : ''}. Working on: ${m.allDone ? 'every level mastered' : m.cur ? m.cur.label : 'level mastered'}. Played on ${plural(m.days, 'day')}${m.last ? ', last on ' + m.last : ''}.`);
      m.skills.filter(s => s.level === m.level || s.n || s.scored).forEach(s => L.push(`  - ${LVN(s.level)} / ${s.label}: ${s.state}${s.scored ? ', ' + pct(s.acc) + ' first-try of ' + s.scored : ''}, ${s.n} answered, ${s.hints} with a hint`));
      S.checksFor(p.id, id).slice(-2).forEach(c => L.push(`  Warm-up check ${c.d}: ${plural(c.n, 'question')}, ${c.placed ? (c.applied ? 'placed at ' : 'showed ') + LVN(c.placed) : 'no level change'}`));
      L.push('');
    });
    if (LG.arcade) LG.arcade.textLines(p).forEach(x => L.push(x));   // every Ollie's Arcade game (js/arcade.js)
    if (LG.tix) LG.tix.textLines(p).forEach(x => L.push(x));
    L.push('Level changes'); S.db.history.filter(h => h.p === p.id).forEach(h => L.push('  ' + histLine(h).replace(/&[a-z]+;/g, ' ').replace(/<[^>]+>/g, '')));
    return L.join('\n');
  }

  LG.report = { model, summaryCard, gameCard, checkCard, text, histLine, games, offline };
})(window.LG = window.LG || {});

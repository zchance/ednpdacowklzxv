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
    L.push('Level changes'); S.db.history.filter(h => h.p === p.id).forEach(h => L.push('  ' + histLine(h).replace(/&[a-z]+;/g, ' ').replace(/<[^>]+>/g, '')));
    return L.join('\n');
  }

  LG.report = { model, summaryCard, gameCard, checkCard, text, histLine, games, offline };
})(window.LG = window.LG || {});

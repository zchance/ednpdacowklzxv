/* Ollie's Adventure Map: seven trails, each a path of short lessons. The map opens on a painted picture of all seven places.
   Every trail is defined in js/map/*.js and stands on its own: it has its own game (js/aq.js, and js/map/math.js for math),
   its own questions and painted pictures (img/map/), and never plays a round of another game.
     Little Steps (js/map/ls.js): math for Beginner and Kindergarten, 24 weeks in four lands. Stands on its own (game aml).
     Math Trail (js/map/mt.js): math for 1st grade, 36 weeks in four lands of nine. Stands on its own (game amm).
     Words & Letters (js/map/words.js, game amw), Discover the World (js/map/world.js, game amd), Feelings & Friends (js/map/feel.js, game amf),
     Art & Music (js/map/art.js, game ama) and Healthy & Safe (js/map/safe.js, game amh): 12 weeks each, for ages 3 to 6.
   Every step (a stone on the map) is one WEEK of learning, made of FIVE DAYS. A child does one day per sitting:
     day 1 "Learn it", day 2 "Practise", day 3 "A new way", day 4 "Mix it up" (with earlier weeks), day 5 "Show what you know".
     - Ollie explains the week's idea with a picture (the lesson card, spoken before day 1; the card shows the five days as five stones);
     - a day is two or three short practice rounds (stops), 10 to 14 questions. In the math trails the rounds of a day go
       objects -> pictures -> numbers (things to count, then ten frames, number bonds and bar models, then the plain number or number line);
     - day 1 asks every question in its easiest form;
     - a day gets 1 to 3 stars from the answers found on the first try. A day is done at 2 stars (mastery first); with 1 star Ollie
       asks to practise the day again. After a day: "Next lesson" (the next day, or the next week's lesson card), the whole map, or home.
     - the week is passed when all five days are done, and the next stone opens. THE WEEK'S STARS are the average of the stars of
       its five days, rounded (so 2 or 3). A grown-up can open every stone and every day (grown-up area).
   A step is [title, lesson text, lesson picture, days]: days is a list of five days, each a list of stops.
   (The old format, where the 4th item is the list of stops itself, is played as a week of one day; no finished trail uses it.)
   A stop is [game, level, skills, questions, kind]: a round of the trail's own game with only those skills. The answers are
   logged under that game and show in the reports under the trail's name.
   Progress lives on the player: p.trail = { ls: { weekNo: stars of the week }, mt: {...}, days: { ls: { weekNo: [stars of each day] }, ... }, tab, open }.
   TEST-OUT, the "I know this!" challenge: a child who already knows a week can show it instead of playing its five days.
     - Where: the lesson card of the child's NEXT week (the first week of the trail not passed yet) shows a second button under the day
       stones, "I know this! Take the challenge", but only while none of its days is done, at most once per week per calendar day (the try
       is noted when it starts, so after a failed try the button is gone until tomorrow), and only while the grown-up setting "Allow
       'I know this!' challenges on the map" is on (p.settings.testOut, on unless set to false).
     - The challenge: 12 questions of the week's OWN skills, mixed (the skills of its day 5 "Show what you know" stops that no earlier week
       used; if there are none, the own skills of all its days). It is played by js/kit.js in test-out mode (opts.testout): no lightbulb,
       no hints, the same neutral word after every answer, one try per question, so only first tries count. Hands-on questions stay in:
       a thing put in the wrong place is the one try.
     - Pass at 10 or more right: all five days are done (3 stars each for 12 of 12, otherwise 2) and the week is passed with those stars,
       so the next stone opens. Kept in p.trail.tested[trail][week] = { d, got, of } and in S.db.history as { by: 'testout', ... }; the
       grown-up area lists the weeks tested out. Ollie: "You already know this! Week done!"
     - Fail: "Good try! Let's learn it together." The week stays exactly as it was. Every try (pass or fail) is kept in its own record,
       p.trail.tests (the newest 30), never in the answer history, so challenge answers never count for mastery.
     - After the challenge the buttons are the day's: "Next lesson" (after a pass the next week's lesson card, after a fail day 1 of the
       week), the map, and the app's home button.
   UPGRADE of progress saved before weeks had days (p.trail[trail][n] = stars of the step, 2 or more = passed, and no day record):
   a week with 2 or 3 stars stays passed and all its days count as done at those stars (see dayStars); a step that only had 1 star
   was never passed, so its five days are all still to do. Nothing is rewritten until a day of that week is played again. */
(function (LG) {
  const { art, store: S, audio: AU } = LG;
  const $app = document.getElementById('app'), $ov = document.getElementById('overlay');
  const M = () => LG.art.more, mk = (s, vb, cl) => LG.art.mk(s, vb, cl), INK = '#3b2f63';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const star = c => art.star(c);
  const say = (parts, o) => AU.say(parts, o);
  /* "Child reads the questions" (p.settings.readSelf, js/audio.js): map and trail lines, lesson texts and day intros are instructions.
     In that mode Ollie stays quiet for them and the words are on screen: the map and the trail show them in a bubble (note()),
     the lesson card has its text. The lesson card's speaker still reads it aloud (a card read on request). Cheers still speak. */
  const reading = () => !!(AU.readSelf && AU.readSelf());
  function note(parts) {
    const t = [].concat(parts).map(x => x.t).join(' '), b = document.getElementById('trcap');
    if (b && reading()) { b.textContent = t; b.hidden = false; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); }
  }
  const tell = parts => { note(parts); return say(parts, { instr: true }); };
  const sfx = n => AU.sfx(n, !S.current() || S.current().settings.sfx);
  const UI = () => LG.kit.api.UI;

  /* the lesson-card diagrams live in js/map/math.js (shared by the math trails) */
  const V = LG.mathArt, T = (x, y, s, fs = 20, fill = INK, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="${w}" fill="${fill}" font-family="Kid Reader,sans-serif">${s}</text>`;

  /* ---------- the trails ----------
     a step (a week): [title, what Ollie says on the lesson card, picture, days]; a day: a list of stops; a stop: [game, level, skills, questions, kind]
     kind: c = objects (things to count), p = pictures (frames, bonds, bars, graphs), a = numbers (numerals, number line)
     Every trail comes from LG.mapTrails (js/map/*.js): ls Little Steps, mt Math Trail, words Words & Letters, world Discover the World,
     feel Feelings & Friends, art Art & Music, safe Healthy & Safe. All seven are built; soon() is only what a place falls back to if its file did not load. */
  const MT = LG.mapTrails || {}, soon = (id, name, col) => ({ id, name, sub: 'Coming soon', icon: 'ic_' + id, col, soon: true, lands: [], per: 1, steps: [] });
  /* the order of the places on the map; pos = where the place sits on the map picture (percent across, down) */
  const TRAILS = {
    ls: MT.ls,
    mt: MT.mt,
    mt2: MT.mt2,
    words: Object.assign(soon('words', 'Words & Letters', '#4d96ff'), { pos: [60, 18] }, MT.words),
    world: Object.assign(soon('world', 'Discover the World', '#3fc46a'), { pos: [84, 30] }, MT.world),
    feel: Object.assign(soon('feel', 'Feelings & Friends', '#ff6fa8'), { pos: [22, 70] }, MT.feel),
    art: Object.assign(soon('art', 'Art & Music', '#ff9f43'), { pos: [50, 62] }, MT.art),
    safe: Object.assign(soon('safe', 'Healthy & Safe', '#2ec4b6'), { pos: [78, 72] }, MT.safe),
  };
  Object.values(TRAILS).forEach(t => { if (t.steps.length) t.soon = false; });
  const pic = p => typeof p === 'function' ? p() : `<img class="tr-img" src="img/map/${p}.webp" alt="" draggable="false">`;
  const thumb = id => `<img class="tr-thumb" src="img/map/${id}.webp" alt="" draggable="false">`;
  const unit = () => 'Week';
  /* the days of a step: five lists of stops. The old format (the 4th item is the list of stops itself) is one day. */
  const daysOf = st => (st && st[3].length && Array.isArray(st[3][0][0]) ? st[3] : st ? [st[3]] : []);
  const DAYS = ['Learn it', 'Practise', 'A new way', 'Mix it up', 'Show what you know'];   // captions under the five day stones
  /* a trail stands on its own: every stop plays a game made for the map (data.js, map: true), never a round of another game */
  const alone = t => t.steps.every(st => daysOf(st).every(day => day.every(s => (LG.data.GAMES.find(g => g.id === s[0]) || {}).map)));
  const KIND = { c: ['Objects', '#ff9f43'], p: ['Pictures', '#4d96ff'], a: ['Numbers', '#3fc46a'] };
  const kindOf = (t, k) => (t.kinds && t.kinds[k]) || KIND[k];
  const KIND_ART = {
    c: () => mk('<circle cx="20" cy="30" r="11" fill="#ff5a5f"/><circle cx="46" cy="30" r="11" fill="#ffb020"/><circle cx="33" cy="12" r="11" fill="#3fc46a"/>', '4 0 58 44'),
    p: () => mk('<rect x="4" y="6" width="56" height="30" rx="3" fill="#fff" stroke-width="2.4"/><path d="M15 6v30M26 6v30M37 6v30M48 6v30M4 21h56" stroke-width="1.6"/><circle cx="9.5" cy="13.5" r="4" fill="#ff5a5f"/><circle cx="20.5" cy="13.5" r="4" fill="#ff5a5f"/><circle cx="31.5" cy="13.5" r="4" fill="#ff5a5f"/>', '0 0 64 42'),
    a: () => mk(`${T(32, 30, '3+2', 24)}`, '0 0 64 42'),
  };

  /* ---------- lines (keys new_tr_*, listed in tools/new-clips/trail.json; a line with no clip yet is said by the device voice) ---------- */
  const NEW = {
    maptitle: "Ollie's Adventure Map!", where: 'Where shall we go today? Tap a place on the map.', soon: 'This place is coming soon!',
    alldone2: 'You finished the whole trail! Well done!',
    pick: 'Tap the shining stone to start.', go: "Let's go!", locked: 'Finish the stones before this one first.',
    more: 'Great! Now the next part.', done3: 'Step done! Three stars! The next stone is open.', done2: 'Step done! The next stone is open.',
    again: "Good work! Let's practise this step again to open the next stone.", alldone: 'You finished the whole trail! You are a math star!',
    /* the five days of a week */
    day1: 'Day one.', day2: 'Day two.', day3: 'Day three.', day4: 'Day four.', day5: 'Day five.',
    daydone: 'That is all for today! Come back tomorrow for the next day.', dayagain: "Good work! Let's practise this day again.",
    /* the "I know this!" challenge (test-out) */
    to_intro: 'Challenge time! Show me what you know.', to_pass: 'You already know this! Week done!', to_fail: "Good try! Let's learn it together.",
  };
  const line = k => ({ k: 'new_tr_' + k, t: NEW[k] });
  const intro = (tr, n) => ({ k: `new_tr_${tr}_${n}`, t: TRAILS[tr].steps[n - 1][0] + (/[?!]$/.test(TRAILS[tr].steps[n - 1][0]) ? ' ' : '! ') + TRAILS[tr].steps[n - 1][1] });

  /* ---------- progress ---------- */
  const prog = p => { p.trail = p.trail || {}; p.trail.days = p.trail.days || {}; Object.keys(TRAILS).forEach(k => { p.trail[k] = p.trail[k] || {}; p.trail.days[k] = p.trail.days[k] || {}; }); return p.trail; };
  const starsFor = (got, total) => (total && got / total >= 0.8 ? 3 : total && got / total >= 0.5 ? 2 : 1);
  /* the first step that is not passed (2 stars or more); every step before it is open */
  const nextStep = (p, tr) => { const d = prog(p)[tr], n = TRAILS[tr].steps.length; for (let i = 1; i <= n; i++) if (!(d[i] >= 2)) return i; return n; };
  const isOpen = (p, tr, i) => !!prog(p).open || i <= nextStep(p, tr);
  const trailDone = (p, tr) => TRAILS[tr].steps.length > 0 && TRAILS[tr].steps.every((_, i) => prog(p)[tr][i + 1] >= 2);
  /* the stars of each day of week n (0 = still to do; a day is done at 2 or more). A passed week (2 or 3 stars) has every day done:
     a day with no stars of its own counts at the week's stars. That is also the upgrade of progress from before weeks had days. */
  const dayStars = (p, tr, n) => { const P = prog(p), rec = P.days[tr][n] || [], old = P[tr][n] || 0; return daysOf(TRAILS[tr].steps[n - 1]).map((_, i) => rec[i] || (old >= 2 ? old : 0)); };
  /* the first day of week n that is not done (0 is day 1), or -1 when the week is finished */
  const nextDay = (p, tr, n) => dayStars(p, tr, n).findIndex(s => s < 2);
  const dayOpen = (p, tr, n, i) => { const nd = nextDay(p, tr, n); return !!prog(p).open || nd < 0 || i <= nd; };
  const weekStars = rec => Math.round(rec.reduce((s, x) => s + x, 0) / rec.length);
  /* the trail on screen, or null for the map itself */
  const defTab = p => { const t = prog(p).tab; return t && TRAILS[t] && !TRAILS[t].soon ? t : null; };
  const starsIn = (p, tr) => Object.values(prog(p)[tr]).reduce((s, x) => s + x, 0);

  /* ---------- test-out: the "I know this!" challenge (see the top of this file) ---------- */
  const TEST = { n: 12, pass: 10, keep: 30 };
  /* the week's own skills: those of its day 5 stops that no earlier week of the trail used (else the own skills of all its days),
     with the game and level they are played at. null when the week has none. */
  function testSkills(tr, n) {
    const steps = TRAILS[tr].steps, before = new Set();
    for (let i = 0; i < n - 1; i++) daysOf(steps[i]).forEach(day => day.forEach(st => st[2].forEach(k => before.add(st[0] + '|' + k))));
    const days = daysOf(steps[n - 1]), own = stops => stops.flatMap(st => st[2].filter(k => !before.has(st[0] + '|' + k)).map(k => [st[0], st[1], k]));
    let list = own(days[4] || []); if (!list.length) list = own(days.flat());
    if (!list.length) return null;
    const [g, l] = list[0], skills = Array.from(new Set(list.filter(x => x[0] === g && x[1] === l).map(x => x[2])));
    return { game: g, level: l, skills };
  }
  const testOn = p => !!p && !!p.settings && p.settings.testOut !== false;
  const triedToday = (p, tr, n) => ((prog(p).tried || {})[tr] || {})[n] === S.today();
  /* the button shows on the lesson card of the next week to do, while none of its days is done, once a day, with the setting on */
  function canTestOut(p, tr, n) {
    const T0 = TRAILS[tr]; if (!p || !T0 || T0.soon || !T0.steps[n - 1] || !testOn(p)) return false;
    if (trailDone(p, tr) || n !== nextStep(p, tr) || prog(p)[tr][n] >= 2) return false;
    if (daysOf(T0.steps[n - 1]).length !== 5 || dayStars(p, tr, n).some(s => s >= 2)) return false;
    return !triedToday(p, tr, n) && !!testSkills(tr, n);
  }
  function startTest(tr, n) {
    const p = S.current(); if (!canTestOut(p, tr, n)) { sfx('soft'); return false; }
    if (LG.app.limitReached()) { run = null; LG.app.wrapUp(); return false; }
    const P = prog(p), ts = testSkills(tr, n); P.tried = P.tried || {}; P.tried[tr] = P.tried[tr] || {}; P.tried[tr][n] = S.today(); S.save();   // once a day, even if she leaves partway
    run = { tr, n, d: 0, i: 0, got: 0, total: 0, test: true }; $ov.innerHTML = '';
    LG.kit.start(ts.game, ts.level, { skills: ts.skills, total: TEST.n, trail: { tr, n, d: 0, i: 0, test: true }, testout: { intro: line('to_intro') } });
    return true;
  }
  /* the challenge is over: pass at 10 of 12 (the week done), else nothing changes. Returns what the celebration shows. */
  function testDone(res) {
    const p = S.current(), P = prog(p), tr = run.tr, n = run.n, t = res.testout || { got: 0, n: 0 }, of = t.n || TEST.n, pass = t.got >= TEST.pass, before = nextStep(p, tr);
    P.tests = (P.tests || []).concat([{ tr, n, d: S.today(), got: t.got, of, pass, miss: (t.miss || []).slice(0, 12) }]).slice(-TEST.keep);   // every try, in its own record
    run.finished = true;
    if (!pass) { S.save(); return { more: false, test: true, pass: false, stars: 0, bubble: NEW.to_fail, parts: [line('to_fail')], last: false }; }
    const s = t.got >= of ? 3 : 2, rec = P.days[tr][n] = daysOf(TRAILS[tr].steps[n - 1]).map(() => s);
    P[tr][n] = Math.max(P[tr][n] || 0, weekStars(rec));
    P.tested = P.tested || {}; P.tested[tr] = P.tested[tr] || {}; P.tested[tr][n] = { d: S.today(), got: t.got, of };
    S.db.history.push({ p: p.id, d: S.today(), by: 'testout', trail: tr, week: n, got: t.got, of, note: `${TRAILS[tr].name}: week ${n} tested out ("I know this!" challenge, ${t.got} of ${of} right)` });
    S.save();
    const last = trailDone(p, tr) && n === TRAILS[tr].steps.length;
    return { more: false, test: true, pass: true, stars: P[tr][n], days: rec.slice(), opened: nextStep(p, tr) > before, bubble: NEW.to_pass, parts: [line('to_pass')].concat(last ? [line(TRAILS[tr].math ? 'alldone' : 'alldone2')] : []), last };
  }

  /* ---------- the map ---------- */
  let run = null;   // the day being played: { tr, n (week), d (day, 0 is day 1), i (stop), got, total }
  function renderMap(p) {
    const total = Object.keys(TRAILS).reduce((s, k) => s + starsIn(p, k), 0);
    $app.innerHTML = `<section class="trail tr-home">
      <header class="g-top tr-top">
        <button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI().home}</button>
        <h1 class="tr-h1">Ollie's Adventure Map</h1>
        <div class="count big-count">${star('#ffd93d')}<b>${total}</b></div>
      </header>
      <div class="bubble tr-cap" id="trcap" aria-live="polite" hidden></div>
      <div class="tr-world"><img class="tr-mapimg" src="img/map/map_home.webp" alt="" draggable="false">
        ${Object.values(TRAILS).map(t => { const n = t.steps.length, passed = t.steps.filter((_, i) => prog(p)[t.id][i + 1] >= 2).length;
          return `<button class="tr-place ${t.soon ? 'soon' : ''}" data-act="tr-tab" data-t="${t.id}" style="--x:${t.pos[0]}%;--y:${t.pos[1]}%;--pc:${t.col}" aria-label="${esc(t.name)}${t.soon ? ', coming soon' : `, ${passed} of ${n} weeks`}">
            <span class="tr-pin">${thumb(t.icon)}</span><b>${esc(t.name)}</b>${t.soon ? '<small>Soon</small>' : `<small>${passed} / ${n}</small>`}</button>`; }).join('')}
      </div></section>`;
  }
  function render() {
    const p = S.current(); if (!p) return LG.app.nav('profiles', false);
    const tr = defTab(p); if (!tr) return renderMap(p);
    const T0 = TRAILS[tr], d = prog(p)[tr], nx = nextStep(p, tr), done = trailDone(p, tr);
    const stones = T0.lands.map(([name, col], li) => {
      const ids = Array.from({ length: T0.per }, (_, j) => li * T0.per + j + 1);
      return `<section class="tr-land" style="--lc:${col}"><h2>${esc(name)}</h2><div class="tr-path" style="--per:${T0.per}">${ids.map(i => {
        const st = d[i] || 0, open = isOpen(p, tr, i), now = i === nx && !done, ds = dayStars(p, tr, i), got = ds.filter(s => s >= 2).length, pips = ds.length > 1 && st < 2 && got > 0;   // a week that is under way shows its days
        return `<button class="tr-stone ${st >= 2 ? 'done' : ''} ${open ? 'open' : 'locked'} ${now ? 'now' : ''}" data-act="tr-step" data-n="${i}" aria-label="${unit(T0)} ${i}: ${esc(T0.steps[i - 1][0])}${pips ? `, ${got} of ${ds.length} days done` : st ? ', ' + st + ' stars' : ''}${open ? '' : ', locked'}">
          <b>${i}</b>${pips ? `<span class="tr-pips">${ds.map(s => `<i class="${s >= 2 ? 'on' : ''}"></i>`).join('')}</span>` : `<span class="tr-st">${[1, 2, 3].map(k => `<i class="${k <= st ? 'on' : ''}">${star(k <= st ? '#ffd93d' : '#ffffff')}</i>`).join('')}</span>`}
          ${now ? `<span class="tr-ollie">${art.mascot('happy')}</span>` : ''}</button>`;
      }).join('')}</div></section>`;
    }).join('');
    const total = Object.values(d).reduce((s, x) => s + x, 0);
    $app.innerHTML = `<section class="trail tr-${tr}">
      <header class="g-top tr-top">
        <button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI().home}</button>
        <button class="tr-back" data-act="tr-tab" data-t="" aria-label="Back to the map" style="--pc:${T0.col}"><span class="tr-pin">${thumb(T0.icon)}</span><span><b>${esc(T0.name)}</b><small>${esc(T0.sub)}</small></span></button>
        <div class="count big-count">${star('#ffd93d')}<b>${total}</b></div>
      </header>
      <div class="bubble tr-cap" id="trcap" aria-live="polite" hidden></div>
      <div class="tr-map">${stones}</div>
      <button class="btn huge tr-play" data-act="tr-step" data-n="${nx}" style="--c:#ffb800;--cd:#d98f00" aria-label="Play ${unit(T0).toLowerCase()} ${nx}"><svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg><span><b>${done ? 'Play again' : unit(T0) + ' ' + nx}</b><small>${esc(T0.steps[nx - 1][0])}${!done && daysOf(T0.steps[nx - 1]).length > 1 ? ' &middot; Day ' + (nextDay(p, tr, nx) + 1) : ''}</small></span></button>
    </section>`;
    const cur = document.querySelector('.tr-stone.now'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  }
  function open() { const p = S.current(); if (!p) return; LG.app.nav('trail'); const tr = defTab(p); tell(tr ? [line('maptitle'), line(trailDone(p, tr) ? (TRAILS[tr].math ? 'alldone' : 'alldone2') : 'pick')] : [line('maptitle'), line('where')]); }

  /* ---------- the lesson card ---------- */
  function lesson(tr, n) {
    const p = S.current(), st = TRAILS[tr].steps[n - 1]; if (!st) return;
    if (!isOpen(p, tr, n)) { sfx('soft'); const e = document.querySelector(`.tr-stone[data-n="${n}"]`); if (e) { e.classList.remove('wiggle'); void e.offsetWidth; e.classList.add('wiggle'); } tell(line('locked')); return; }
    $ov.innerHTML = lessonHTML(p, tr, n);
    /* the lesson is spoken by itself before day 1 (and when a finished week is opened again); on days 2 to 5 the card only shows it,
       the speaker button says it, and Ollie asks for the shining stone */
    say(nextDay(p, tr, n) > 0 ? line('pick') : intro(tr, n), { instr: true });   // reading mode: the card shows the lesson; its speaker reads it
  }
  function lessonHTML(p, tr, n) {
    const st = TRAILS[tr].steps[n - 1], [title, text, pc] = st, T0 = TRAILS[tr], days = daysOf(st), ds = dayStars(p, tr, n), nd = nextDay(p, tr, n), stops = days[0];
    /* a week of five days: five stones. The done ones are marked, the next one shines, later ones are locked (unless a grown-up opened every stone).
       A week of one day (old format): the row of its rounds and one start button. */
    const dayRow = `<ol class="tr-days">${days.map((_, i) => { const s = ds[i], open = dayOpen(p, tr, n, i);
      return `<li><button class="tr-day ${s >= 2 ? 'done' : ''} ${i === nd ? 'now' : ''} ${open ? 'open' : 'locked'}" data-act="tr-day" data-t="${tr}" data-n="${n}" data-d="${i}" aria-label="Day ${i + 1}${DAYS[i] && days.length === 5 ? ': ' + DAYS[i] : ''}${s >= 2 ? ', done, ' + s + ' stars' : ''}${open ? '' : ', locked'}"><b>${i + 1}</b>${s >= 2 ? `<span class="tr-st">${[1, 2, 3].map(k => `<i class="${k <= s ? 'on' : ''}">${star(k <= s ? '#ffd93d' : '#ffffff')}</i>`).join('')}</span>` : ''}</button>${days.length === 5 ? `<small>${DAYS[i]}</small>` : ''}</li>`; }).join('')}</ol>`;
    return `<div class="modal"><div class="panel tr-lesson ${days.length > 1 ? 'tr-week' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <h2><small>${unit(T0)} ${n}</small>${esc(title)}</h2>
      <div class="tr-pic ${typeof pc === 'string' ? 'tr-paint' : ''}">${pic(pc)}</div>
      <div class="tr-say"><span class="tr-o">${art.mascot('happy')}</span><div class="bubble">${esc(text)}</div><button class="btn round" data-act="tr-hear" data-t="${tr}" data-n="${n}" aria-label="Hear it again" style="--c:#4d96ff;--cd:#2f6fd6">${UI().speaker}</button></div>
      ${days.length > 1 ? dayRow : `<ol class="tr-stops">${stops.map(s => { const k = kindOf(T0, s[4]); return `<li style="--k:${k[1]}"><span class="tr-k">${k[2] ? thumb(k[2]) : KIND_ART[s[4]]()}</span><b>${k[0]}</b></li>`; }).join('<li class="tr-arr" aria-hidden="true">&#10140;</li>')}</ol>
      <button class="btn huge tr-go" data-act="tr-go" data-t="${tr}" data-n="${n}" style="--c:#3fc46a;--cd:#25963f" aria-label="Start"><svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg></button>`}
      ${canTestOut(p, tr, n) ? `<button class="btn huge tr-test" data-act="tr-test" data-t="${tr}" data-n="${n}" style="--c:#b46cff;--cd:#8a46d6" aria-label="I know this! Take the challenge">${TROPHY}<span><b>I know this!</b><small>Take the challenge</small></span></button>` : ''}
      <button class="btn round close" data-act="close-modal" aria-label="Close">${UI().x}</button></div></div>`;
  }
  /* the trophy on the "I know this!" button */
  const TROPHY = `<svg viewBox="0 0 48 48" class="ui" aria-hidden="true"><path d="M14 6h20v10a10 10 0 01-20 0z" fill="#ffd93d" stroke-width="2.5"/><path d="M14 9H7v3a7 7 0 007 7M34 9h7v3a7 7 0 01-7 7" fill="none" stroke-width="3.5"/><path d="M24 26v8" fill="none" stroke-width="4"/><path d="M15 42h18l-2-8H17z" fill="#ffd93d" stroke-width="2.5"/></svg>`;
  function startDay(tr, n, d) {
    const p = S.current(), days = daysOf(TRAILS[tr].steps[n - 1]); if (!p || !days[d]) return;
    if (!dayOpen(p, tr, n, d)) { sfx('soft'); const e = document.querySelector(`.tr-day[data-d="${d}"]`); if (e) { e.classList.remove('wiggle'); void e.offsetWidth; e.classList.add('wiggle'); } tell(line('locked')); return; }
    /* Ollie says the day first and the first question starts when he has finished: started at once, the question cut "Day one" off. */
    const r = run = { tr, n, d, i: 0, got: 0, total: 0 }, go = () => { if (run !== r || r.on) return; r.on = true; $ov.innerHTML = ''; startStop(); };
    const said = say(days.length === 5 ? [line('day' + (d + 1)), line('go')] : line('go'), { instr: true });   /* reading mode: the day stone shows it */ if (said && said.then) said.then(go, go); else go();
  }
  function startStop() {
    const days = daysOf(TRAILS[run.tr].steps[run.n - 1]), st = days[run.d || 0][run.i];
    if (LG.app.limitReached()) { run = null; return LG.app.wrapUp(); }
    LG.kit.start(st[0], st[1], { skills: st[2], total: st[3], trail: { tr: run.tr, n: run.n, d: run.d || 0, i: run.i }, easy: days.length === 5 && !run.d });   // day 1 "Learn it": the easiest form
  }
  /* a practice round ended (called from the celebration screen). Returns what the celebration should offer next. */
  function roundDone(res) {
    if (run && run.test) return res.trail && res.trail.test && res.trail.tr === run.tr && res.trail.n === run.n && !run.finished ? testDone(res) : null;
    if (!run || !res.trail || res.trail.tr !== run.tr || res.trail.n !== run.n || res.trail.i !== run.i || (res.trail.d || 0) !== (run.d || 0)) return null;
    run.got += res.stars; run.total += res.total || 0;
    const di = run.d || 0, days = daysOf(TRAILS[run.tr].steps[run.n - 1]), stops = days[di];
    if (run.i < stops.length - 1) return { more: true, parts: [line('more')] };
    /* the day is over: its stars, then the week. The day keeps its best stars; the week is passed when every day is done (2 stars or more),
       and its stars are then the rounded average of its days. Until then the week's own number is not touched (a week of one day keeps
       its 1 star, as before). */
    const p = S.current(), P = prog(p), d = P[run.tr], s = starsFor(run.got, run.total), before = nextStep(p, run.tr);
    const rec = P.days[run.tr][run.n] = dayStars(p, run.tr, run.n); rec[di] = Math.max(rec[di] || 0, s);
    const all = rec.every(x => x >= 2), w = all ? weekStars(rec) : 0;
    if (all) d[run.n] = Math.max(d[run.n] || 0, w); else if (days.length === 1) d[run.n] = Math.max(d[run.n] || 0, s);
    S.save();
    const opened = nextStep(p, run.tr) > before || (trailDone(p, run.tr) && all), last = trailDone(p, run.tr) && run.n === TRAILS[run.tr].steps.length && all;
    const out = all ? { more: false, stars: w, opened, bubble: days.length > 1 ? 'Week done!' : 'Step done!', parts: [line(last ? (TRAILS[run.tr].math ? 'alldone' : 'alldone2') : w >= 3 ? 'done3' : 'done2')] }
      : days.length === 1 ? { more: false, stars: s, opened, parts: [line('again')] }
      : { more: false, stars: s, opened, bubble: s >= 2 ? `Day ${di + 1} done!` : 'Good practice!', parts: [line(s >= 2 ? 'daydone' : 'dayagain')] };
    if (days.length > 1) out.days = rec.slice();
    out.last = !!(all && last);
    run.finished = true; return out;
  }
  /* the buttons on the celebration screen after a trail round */
  function celebrateBtns(info) {
    const go = `<svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg>`;
    if (info.more) return `<button class="btn huge play-next" data-act="tr-next" aria-label="Next part" style="--c:#ffb800;--cd:#d98f00">${go}</button>`;
    /* after a day: its stars, the five days of the week (the done ones marked), then the next lesson (the next day to do, or the next
       week's lesson card once the week is done) and the whole map. The app adds the home button after these. */
    const map = `<svg viewBox="0 0 48 48" class="ui"><path d="M5 11l12-5 14 5 12-5v31l-12 5-14-5-12 5z" fill="#fff" stroke-width="0"/><path d="M17 6v31M31 11v31" fill="none" stroke-width="3.5"/></svg>`;
    if (info.test && !info.pass) return `<button class="btn huge play-next" data-act="tr-goon" aria-label="Next lesson" style="--c:#ffb800;--cd:#d98f00">${go}</button>
      <button class="btn huge" data-act="tr-map" aria-label="The map" style="--c:#51cf66;--cd:#2f9e44">${map}</button>`;   // a failed challenge: no stars, nothing marked; "Next lesson" starts day 1
    return `<div class="tr-result">${[1, 2, 3].map(k => `<i class="${k <= info.stars ? 'on' : ''}">${star(k <= info.stars ? '#ffd93d' : '#ffffff')}</i>`).join('')}</div>${info.days ? `<div class="tr-pips big" aria-label="${info.days.filter(x => x >= 2).length} of ${info.days.length} days done">${info.days.map(x => `<i class="${x >= 2 ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      ${info.last ? '' : `<button class="btn huge play-next" data-act="tr-goon" aria-label="Next lesson" style="--c:#ffb800;--cd:#d98f00">${go}</button>`}
      <button class="btn huge" data-act="tr-map" aria-label="The map" style="--c:#51cf66;--cd:#2f9e44">${map}</button>`;
  }

  /* ---------- grown-up area ---------- */
  /* The grown-up's guide (js/map/guide.js, LG.mapGuide[trail][week] = { idea, do, say, watch }): what the week's idea is and what to do
     away from the screen. It is text for the adult: nothing is spoken or recorded and no child's screen shows it. For every trail the card
     shows the guide of the child's current week (the first week not passed yet) and, folded away, the guide of every other week.
     The guide file is optional: it is read when the card is drawn, and with no guide (or none for a week) nothing is drawn. */
  const guideOf = (tr, n) => { const g = ((LG.mapGuide || {})[tr] || {})[n]; return g && g.idea && Array.isArray(g.do) ? g : null; };
  const guideHTML = g => `<p class="tg-idea">${esc(g.idea)}</p><ul class="tg-do">${g.do.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${g.say ? `<p class="tg-say"><b>Words to use:</b> ${esc(g.say)}</p>` : ''}${g.watch ? `<p class="tg-watch"><b>Watch for:</b> ${esc(g.watch)}</p>` : ''}`;
  function guideBlock(p) {
    const one = t => { const nx = nextStep(p, t.id), g = guideOf(t.id, nx), all = t.steps.map((st, i) => [i + 1, st[0], guideOf(t.id, i + 1)]).filter(x => x[2]); if (!g && !all.length) return '';
      return `<section class="tg-trail" style="--pc:${t.col}"><h5>${esc(t.name)} <small>week ${nx}: ${esc(t.steps[nx - 1][0])}${trailDone(p, t.id) ? ' (trail finished)' : ''}</small></h5>${g ? guideHTML(g) : ''}
        ${all.length ? `<details class="tg-all"><summary>Every week of ${esc(t.name)}</summary>${all.map(([n, title, x]) => `<details class="tg-week"><summary>Week ${n}: ${esc(title)}${n === nx ? ' (this week)' : ''}</summary>${guideHTML(x)}</details>`).join('')}</details>` : ''}</section>`; };
    const out = Object.values(TRAILS).filter(t => !t.soon).map(one).join('');
    return out ? `<div class="tr-guide"><h4>This week</h4><p class="note">What each trail is teaching now, and things to do together away from the screen (about 5 minutes each). The app only backs up what you do together.</p>${out}</div>` : '';
  }
  function parentCard(p) {
    const row = t => { const d = prog(p)[t.id], passed = t.steps.filter((_, i) => d[i + 1] >= 2).length, stars = Object.values(d).reduce((s, x) => s + x, 0), nx = nextStep(p, t.id), k = daysOf(t.steps[nx - 1]).length, nd = nextDay(p, t.id, nx);
      return `<tr><td>${esc(t.name)} (${esc(t.sub)})</td><td>${passed} of ${t.steps.length}</td><td>${stars}</td><td>${nx}. ${esc(t.steps[nx - 1][0])}${k > 1 && nd >= 0 ? ` (day ${nd + 1} of ${k})` : ''}</td><td><button class="mini danger" data-act="tr-reset" data-t="${t.id}">Start over</button></td></tr>`; };
    return `<div class="card-a"><h3>Ollie's Adventure Map</h3><div class="table-wrap"><table><thead><tr><th>Trail</th><th>Weeks passed</th><th>Stars</th><th>Next week</th><th></th></tr></thead><tbody>${Object.values(TRAILS).filter(t => !t.soon).map(row).join('')}</tbody></table></div>
      ${guideBlock(p)}
      ${testedBlock(p)}
      <label class="row"><input type="checkbox" data-trail-open ${prog(p).open ? 'checked' : ''}> Open every stone and every day (skip ahead or go back freely)</label>
      <label class="row"><input type="checkbox" data-trail-testout ${testOn(p) ? 'checked' : ''}> Allow 'I know this!' challenges on the map</label>
      <p class="note">On the lesson card of the next week to do (before any of its days is done), "I know this!" offers a 12-question challenge on that week's own skills, with no hints. 10 or more right marks the week done and opens the next stone; otherwise nothing changes and the week is played day by day. It is offered at most once a day per week. Challenge answers do not count toward mastery.</p>
      <p class="note">Each stone is one week of learning, made of five days: Learn it, Practise, A new way, Mix it up (with earlier weeks) and Show what you know. One day is one sitting of 10 to 14 questions in two or three short rounds; Ollie explains the week's idea with a picture before day 1. In the math trails the rounds go from things to count, to pictures (ten frames, number bonds, bar models), to plain numbers. A day is done with 2 or 3 stars (stars come from answers found on the first try); with 1 star Ollie asks to practise the day again. The week is passed when all five days are done, and the next stone opens then; the week's stars are the average of its days. The answers show in the report under the trail's own name (Little Steps, Math Trail, Words &amp; Letters, Discover the World, Feelings &amp; Friends, Art &amp; Music, Healthy &amp; Safe).</p></div>`;
  }
  /* the weeks tested out with the "I know this!" challenge, per trail, with the date and the score */
  function testedBlock(p) {
    const T = prog(p).tested || {}, rows = Object.values(TRAILS).filter(t => !t.soon && T[t.id] && Object.keys(T[t.id]).length).map(t => `<li><b>${esc(t.name)}:</b> ${Object.keys(T[t.id]).map(Number).sort((a, b) => a - b).map(n => { const x = T[t.id][n]; return `week ${n} (${esc(x.d)}, ${x.got} of ${x.of})`; }).join(', ')}</li>`).join('');
    return `<div class="tr-tested"><h4>Weeks tested out</h4>${rows ? `<ul>${rows}</ul>` : '<p class="note">None yet.</p>'}</div>`;
  }
  const parentP = () => { const c = document.querySelector('.chip.on[data-act=ppick]'); return S.profile(c ? c.dataset.id : S.db.current); };

  /* ---------- events ---------- */
  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t || !t.dataset.act.startsWith('tr-')) return;
    const p = S.current();
    switch (t.dataset.act) {
      case 'tr-open': if (p) { prog(p).tab = null; S.save(); } open(); break;   // the hub's map tile always opens the whole map, never the last trail
      case 'tr-tab': if (p) { const id = t.dataset.t; if (id && TRAILS[id].soon) { sfx('soft'); tell(line('soon')); break; }
        prog(p).tab = id || null; S.save(); render(); sfx('pop'); if (!id) tell(line('where')); else tell(line(trailDone(p, id) ? (TRAILS[id].math ? 'alldone' : 'alldone2') : 'pick')); } break;
      case 'tr-step': if (p && defTab(p)) lesson(defTab(p), +t.dataset.n); break;
      case 'tr-hear': say(intro(t.dataset.t, +t.dataset.n)); break;
      case 'tr-test': startTest(t.dataset.t, +t.dataset.n); break;   // the "I know this!" challenge
      case 'tr-go': startDay(t.dataset.t, +t.dataset.n, 0); break;
      case 'tr-day': startDay(t.dataset.t, +t.dataset.n, +t.dataset.d); break;
      case 'tr-next': if (run && !run.finished) { run.i++; startStop(); } else open(); break;
      case 'tr-map': run = null; if (p) { prog(p).tab = null; S.save(); } open(); break;   // the whole map
      /* "Next lesson" after a day: the next day of the week still to do (the same day again if it needs practice), else the next week's
         lesson card, else the trail's path. */
      case 'tr-goon': { const r = run; run = null; if (!r || !p) { open(); break; }
        const nd = nextDay(p, r.tr, r.n), steps = TRAILS[r.tr].steps;
        if (nd >= 0) { startDay(r.tr, r.n, nd); break; }
        prog(p).tab = r.tr; S.save(); LG.app.nav('trail');
        if (r.n < steps.length && isOpen(p, r.tr, r.n + 1)) lesson(r.tr, r.n + 1);
        break; }
      case 'tr-reset': { const pp = parentP(); if (!pp) break; const tid = t.dataset.t;
        LG.app.confirmBox(`Start ${TRAILS[tid].name} over for ${S.shortName(pp)}? Its stars are cleared; the answers already in the report stay.`, () => { prog(pp)[tid] = {}; prog(pp).days[tid] = {}; S.db.history.push({ p: pp.id, d: S.today(), note: `${TRAILS[tid].name}: started over (adult)` }); S.save(); LG.app.nav('parent', false); }, { title: 'Start the trail over?', yes: 'Start over', danger: true }); break; }
    }
  }
  $app.addEventListener('click', onClick); $ov.addEventListener('click', onClick);
  $app.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !('trailTestout' in t.dataset)) return; const pp = parentP(); if (!pp) return; pp.settings.testOut = !!t.checked; S.db.history.push({ p: pp.id, d: S.today(), note: `Ollie's Adventure Map: 'I know this!' challenges ${t.checked ? 'allowed' : 'turned off'} (adult)` }); S.save(); });
  $app.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !('trailOpen' in t.dataset)) return; const pp = parentP(); if (!pp) return; prog(pp).open = !!t.checked; S.db.history.push({ p: pp.id, d: S.today(), note: `Ollie's Adventure Map: every stone ${t.checked ? 'opened' : 'back to week by week'} (adult)` }); S.save(); });

  LG.trail = { TRAILS, V, NEW, DAYS, alone, daysOf, dayStars, nextDay, dayOpen, weekStars, render, open, lesson, lessonHTML, startDay, roundDone, celebrateBtns, parentCard, TEST, testSkills, canTestOut, startTest, testedBlock, guideOf, prog, nextStep, isOpen, starsFor, trailDone, get run() { return run; }, _setRun: r => { run = r; }, _click: onClick };
})(window.LG = window.LG || {});

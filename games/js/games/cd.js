/* Clock Detective (Requirements Spec v1.0, 5.4). The learner is a detective solving clues to find a missing cookie.
   Beginner (CD-008): time-of-day words, ordering daily events (first, next, last), finding numbers 1 to 12 on a clock face. No clock times.
   Kindergarten (CD-009): o'clock only. Pick the clock, set the clock (only the hour hand moves; the minute hand stays on 12; the green check
   commits the answer), read an analog clock as digital, earlier and later, one hour before and after.
   1st to 3rd: half hours ("half past"), five minutes, a.m./p.m., quarter past/to, nearest minute, elapsed time.
   Wrong answers say "Your clock says ..." and repeat the clue (CD-016); swapped hands get their own hint (CD-018); solving the round closes the case (CD-007).
   Hint step 2 is always a clue (which hand to look at, a count-with-me, a question to think about) and never the answer.
   A speaker that reads a clock or a time aloud counts as a hint (hearHint). */
(function (LG) {
  const A = LG.art, M = A.more;
  const W = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const ALL12 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const hr = h => ({ k: 'cd_h_' + h, t: `${W[h]} o'clock` });
  const half = h => ({ k: 'cd_half_' + h, t: `half past ${W[h]}` });
  const num = n => ({ k: 'num_' + n, t: NUMW[n][0].toUpperCase() + NUMW[n].slice(1) + '.' });
  const YES = { k: 'fb_yes', t: 'Yes!' }, TRY = { k: 'fb_try', t: "Let's try another one." };
  const cap1 = s => s[0].toUpperCase() + s.slice(1);
  const nx = h => (h % 12) + 1, pv = h => ((h + 10) % 12) + 1;
  const hAdd = (h, n) => ((h - 1 + n) % 12) + 1;
  const cdist = (x, y) => Math.min(Math.abs(x - y), 12 - Math.abs(x - y));   // steps between two numbers going round the face (12 and 1 are neighbours)
  const RIM = ['#4d96ff', '#ff8fc7', '#2ec4b6', '#ff9f43', '#b79bff'];
  const ACT = {
    wakeup: { pic: 'clock', name: 'wake up', tod: 'morning', fact: 'We wake up in the morning.', clue: 'We wake up at', hours: [6, 7] },
    breakfast: { pic: 'bowl', name: 'breakfast', tod: 'morning', fact: 'We eat breakfast in the morning.', clue: 'Breakfast is at', hours: [7, 8] },
    lunch: { pic: 'sandwich', name: 'lunch', tod: null, clue: 'Lunch is at', hours: [12, 1] },
    park: { pic: 'kite', name: 'play at the park', tod: 'afternoon', fact: 'We play at the park in the afternoon.', clue: 'We play at the park at', hours: [2, 3, 4] },
    snack: { pic: 'apple', name: 'snack time', tod: null, clue: 'Snack time is at', hours: [3, 10] },
    dinner: { pic: 'plate', name: 'dinner', tod: 'evening', fact: 'We eat dinner in the evening.', clue: 'Dinner is at', hours: [5, 6] },
    bath: { pic: 'tub', name: 'bath time', tod: 'evening', fact: 'We take a bath in the evening.', clue: 'Bath time is at', hours: [7] },
    bedtime: { pic: 'bed', name: 'bedtime', tod: 'night', fact: 'We go to bed at night.', clue: 'Bedtime is at', hours: [8, 9] },
    cookies: { pic: 'cookie', name: 'cookies', tod: null, clue: 'The cookies come out of the oven at', hours: [1, 2, 3, 4, 5, 9, 10, 11] },
  };
  const TOD = ['morning', 'afternoon', 'evening', 'night'];
  /* Wrong choices must be clearly different parts of the day, so a fair answer is never marked wrong: bath time or bedtime may be evening or
     night, the park may be morning or afternoon. FAR = the parts of the day offered as wrong choices in "when does this happen?";
     FARW = the parts of the day the wrong picture may come from in "which one happens in the ...?" (breakfast is not an afternoon thing). */
  const FAR = { morning: ['evening', 'night'], afternoon: ['night'], evening: ['morning'], night: ['morning', 'afternoon'] };
  const FARW = { morning: ['evening', 'night'], afternoon: ['night', 'morning'], evening: ['morning'], night: ['morning', 'afternoon'] };
  /* First, next, last: every run of three from the day, in day order. All seven names are recorded. Two pairs are left out because either
     order is a real day in some homes (lunch and the park, dinner and bath time). */
  const DAY = ['wakeup', 'breakfast', 'lunch', 'park', 'dinner', 'bath', 'bedtime'];
  const CLASH = [['lunch', 'park'], ['dinner', 'bath']];
  const ORDERS = [];
  DAY.forEach((x, i) => DAY.forEach((y, j) => DAY.forEach((z, k) => { if (i < j && j < k && !CLASH.some(p => p.every(q => [x, y, z].includes(q)))) ORDERS.push([x, y, z]); })));
  const spread = s => DAY.indexOf(s[1]) - DAY.indexOf(s[0]) > 1 && DAY.indexOf(s[2]) - DAY.indexOf(s[1]) > 1;   // easier: the three are far apart in the day
  const aName = a => ({ k: 'cd_a_' + a, t: ACT[a].name });
  const aFact = a => ({ k: 'cd_f_' + a, t: ACT[a].fact });
  const todW = t => ({ k: 'cd_' + t, t });
  const clue = (a, h) => [{ k: 'cd_c_' + a, t: ACT[a].clue }, hr(h)];
  /* Wake up: the ringing alarm clock with a face instead of hands (the shared alarm-clock picture shows a time, a false clue in a clock game). */
  const wakePic = () => A.mk(`<path d="M24 24l-8-8M76 24l8-8" fill="none" stroke-width="5"/><circle cx="20" cy="20" r="9" fill="#ff5a5f"/><circle cx="80" cy="20" r="9" fill="#ff5a5f"/>
    <path d="M30 84l-6 8M70 84l6 8" fill="none" stroke-width="5"/><circle cx="50" cy="54" r="34" fill="#ff5a5f"/><circle cx="50" cy="54" r="26" fill="#fff"/>
    ${M.eye(40, 50)}${M.eye(60, 50)}${M.smile(50, 60, 9, 7)}${M.cheek(33, 61)}${M.cheek(67, 61)}
    <path d="M7 36q-4 9 0 18M93 36q4 9 0 18" fill="none" stroke-width="3"/>`);
  const actPic = a => (a === 'wakeup' ? wakePic() : A.pic(ACT[a].pic));
  /* not one of the last few questions: keys are "<prefix><thing>" or "<prefix><thing>:<hour>:<minute>" */
  const fresh = (c, arr, pre) => { const f = arr.filter(x => !c.recent.some(k => k === pre + x || k.startsWith(pre + x + ':'))); return c.pick(f.length ? f : arr); };
  const intro = c => (c.idx === 0 ? [{ k: 'cd_case_intro', t: 'Detective, a cookie is missing! Solve the clues to find it.' }] : []);
  const clockCard = (h, rim, extra) => Object.assign({ id: 'c' + h, label: `${W[h]} o'clock`, hear: [{ k: 'cd_this', t: 'This clock shows' }, hr(h)],
    html: `<span style="display:block;width:100%;height:100%">${M.clock(h, 0, '#fff', rim)}</span>` }, extra || {});
  const $q = s => document.querySelector(s);
  const CHECK = () => `<button type="button" class="cd-check" data-act="cd-check" aria-label="Check my clock">${LG.kit.api.UI.check || '✓'}</button>`;
  const THENCHECK = { k: 'spy_thencheck', t: 'Then tap the check.' };
  /* after the model (hint step 3) the next thing to tap is lit, one step at a time */
  const mark = e => { document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow')); if (e) e.classList.add('glow'); };
  /* Step-2 clue on drawn clocks: light up the hand to look at on every clock in view (the art has no classes, so the hands are found by colour). */
  const hl = which => document.querySelectorAll('.k-cd .card .pic svg path, .k-cd .cd-qclock svg path').forEach(p => {
    const col = p.getAttribute('stroke');
    if ((which !== 'min' && col === '#ff5a5f') || (which !== 'hr' && col === '#4d96ff')) p.classList.add('cd-hl');
  });

  /* ---------- Beginner ---------- */
  function when(c) {   // "Which one happens in the morning?" (activity pictures)
    const withTod = Object.keys(ACT).filter(a => ACT[a].tod);
    const a = fresh(c, withTod, 'when:'), t = ACT[a].tod;
    const b = c.pick(withTod.filter(x => FARW[t].includes(ACT[x].tod)));
    const q = { k: 'cd_q_' + t, t: t === 'night' ? 'Which one happens at night?' : `Which one happens in the ${t}?` };
    const cards = c.shuffle([a, b]).map(x => ({ id: x, label: ACT[x].name, ok: x === a, hear: [aName(x)], html: actPic(x) }));
    return { key: 'when:' + a, type: 'when', answer: a, cards, cls: 'cd n2',
      caption: q.t, prompt: intro(c).concat([q]), promptShort: [q],
      target: `<span class="qpic">${A.pic('sky_' + t)}</span><span class="qsm">${t}</span>`,
      right: () => ({ caption: `Yes! ${ACT[a].fact}`, parts: [YES, aFact(a)] }),
      wrong: cd => ({ caption: `${ACT[cd.id].fact} Let's try another one.`, parts: [aFact(cd.id), TRY] }),
      /* the clue names both pictures (a tub and a bowl are not obvious), then asks again */
      hint2: cards.map(x => aName(x.id)).concat([q]), hint2Caption: `${cards.map(x => cap1(x.label)).join('. ')}. ${q.t}`,
      hint3: [aName(a)], hint3Caption: `${cap1(ACT[a].name)}! Can you tap it?`, hint2Drop: false };
  }
  function sky(c) {    // "When does this happen?" (pick the part of the day; the wrong choices are far from the right one)
    const withTod = Object.keys(ACT).filter(a => ACT[a].tod);
    const a = fresh(c, withTod, 'sky:'), t = ACT[a].tod;
    const opts = c.shuffle([t].concat(c.shuffle(FAR[t]).slice(0, c.easy ? 1 : 2)));
    const cards = opts.map(x => ({ id: x, label: x, ok: x === t, hear: [todW(x)], html: `<span class="cd-sky">${A.pic('sky_' + x)}<b>${x}</b></span>` }));
    const q = [{ k: 'cd_whenq', t: 'When does this happen?' }, aName(a)];
    const think = t === 'afternoon' || t === 'night' ? { k: 'new_cd_lightdark', t: 'Is it light outside, or is it dark?' } : { k: 'new_cd_startend', t: 'Is it at the start of the day, or at the end of the day?' };
    return { key: 'sky:' + a, type: 'sky', answer: t, cards, cls: 'cd n' + cards.length,
      caption: `When does this happen? ${cap1(ACT[a].name)}.`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(a)}</span><span class="qsm">${ACT[a].name}</span>`,
      right: () => ({ caption: `Yes! ${ACT[a].fact}`, parts: [YES, aFact(a)] }),
      wrong: cd => ({ caption: `That is ${cd.id}. Let's try another one.`, parts: [todW(cd.id), TRY] }),
      hint2: [aName(a), think], hint2Caption: `${cap1(ACT[a].name)}. ${think.t}`, hint2Drop: true,
      hint3: [todW(t)], hint3Caption: `${cap1(t)}! Can you tap it?` };
  }
  function order(c) {  // tap first, next, last
    const keyOf = s => 'order:' + s.join('-'), pool = c.easy ? ORDERS.filter(spread) : ORDERS;
    /* not one she has just had: nothing from this round, and as far back in her last answers as the pool allows (so never the same one twice running) */
    const hist = (c.history || []).slice(-12).map(i => i.q); let unseen = [];
    for (let n = hist.length; n >= 0 && !unseen.length; n--) { const avoid = c.recent.concat(hist.slice(hist.length - n)); unseen = pool.filter(s => !avoid.includes(keyOf(s))); }
    const seq = c.pick(unseen.length ? unseen : pool), key = keyOf(seq), used = [];
    const STEP = [{ k: 'cd_order_first', t: 'Put these in order. What happens first?' }, { k: 'cd_order_next', t: 'What happens next?' }, { k: 'cd_order_last', t: 'What happens last?' }];
    const CAP = ['What happens first?', 'What happens next?', 'What happens last?'];
    const left = () => it.cards.filter(x => !used.includes(x.id));
    const it = { key, type: 'order', step: 0, seq, extraKeys: ['cd_order_next', 'cd_order_last', 'cd_think', 'cd_case_closed'], answer: seq[0], cls: 'cd n3 cd-order',
      cards: c.shuffle(seq).map(x => ({ id: x, label: ACT[x].name, hear: [aName(x)], html: actPic(x), cls: 'cd-step' })),
      get caption() { return CAP[it.step]; }, get prompt() { return (it.step === 0 ? intro(c) : []).concat([STEP[it.step]]); }, get promptShort() { return [STEP[it.step]]; },
      target: `<span class="qpic">${A.pic('sky_morning')}</span><span class="qsm">1 2 3</span>`,
      /* the clue names the pictures that are left, then asks again; the model (step 3) names the one */
      get hint2() { return left().map(x => aName(x.id)).concat([STEP[it.step]]); },
      get hint2Caption() { return `${left().map(x => cap1(x.label)).join('. ')}. ${CAP[it.step]}`; },
      get hint3() { return [aName(seq[it.step])]; }, get hint3Caption() { return `${cap1(ACT[seq[it.step]].name)}! Can you tap it?`; },
      tap(id, api) {
        const e = api.el(id); if (!e || used.includes(id)) return;
        if (id !== seq[it.step]) { api.wrong(e, { caption: `Hmm. Think about your day. ${CAP[it.step]}`, parts: [{ k: 'cd_think', t: 'Hmm. Think about your day.' }, STEP[it.step]] }, { pic: id }); return; }
        used.push(id); e.classList.add('used'); e.insertAdjacentHTML('beforeend', `<span class="cd-badge">${it.step + 1}</span>`); api.sfx('pop');
        document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
        it.step++;
        if (it.step === 3) { api.right(e, { caption: `Yes! ${seq.map(x => ACT[x].name).join(', then ')}.`, parts: [YES].concat(seq.map(aName)) }); return; }
        it.answer = seq[it.step];   // the hint ladder carries on from where it was: a new step does not hand the hints back
        api.say([aName(id), LG.audio.instr(STEP[it.step])]).then(ok => { api.setCap(CAP[it.step]); if (ok) api.armIdle(); });
      },
    };
    return it;
  }
  function numItem(c) { // find a number on the clock face (no hands)
    const n = fresh(c, ALL12, 'num:'), rim = c.pick(RIM);
    const q = [{ k: 'cd_find_num', t: 'Find the number' }, num(n), { k: 'cd_on_clock', t: 'on the clock.' }];
    const it = { key: 'num:' + n, type: 'num', answer: 'h' + n, cls: 'cd-set-item',
      cards: ALL12.map(i => ({ id: 'h' + i, label: String(i), ok: i === n })),
      caption: `Find the number ${NUMW[n]} on the clock.`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic"><span class="cd-bignum">${n}</span></span>`,
      board: () => `<div class="cd-setb">${A.cd.face({ tap: true, rim })}</div>`,
      /* the clue is a count-with-me round the face from 1; nothing is lit except where to start */
      hint2: [{ k: 'new_cd_countclock', t: 'Count around the clock with me.' }].concat(ALL12.slice(0, n).map(num)), hint2Caption: 'Count around the clock with me.',
      onHint(lv, api) { if (lv === 2 && n > 1) { const e = api.el('h1'); if (e) e.classList.add('cd-start'); } },
      hint3: [num(n)], hint3Caption: `${n}! Can you tap it?`,
      tap(id, api) {
        const e = api.el(id), x = +id.slice(1); if (!e) return;
        if (x === n) api.right(e, { caption: `Yes! That is ${n}.`, parts: [YES, num(n)] }, { pic: x });
        else api.wrong(e, { caption: `That is ${x}. Let's try another one.`, parts: [num(x), TRY] }, { pic: x });
      },
    };
    return it;
  }

  /* ---------- Kindergarten (o'clock only) ---------- */
  const actFor = (c, pre) => fresh(c, Object.keys(ACT), pre);
  const yours = h => [{ k: 'cd_yours', t: 'Your clock says' }, hr(h)];
  const SHORT = { k: 'cd_short', t: 'The short hand points to the hour.' };
  function pickClock(c) {
    const a = actFor(c, 'pick:'), h = c.pick(ACT[a].hours);
    /* once she is reliable on the skill (10 first-try answers) one clock is a near miss: the hour next door */
    const sure = !c.easy && (c.history || []).filter(i => i.s === 'cd:hour' && i.ft).length >= 10;
    const swapped = !c.easy && h !== 12 && h !== 6 && c.rnd(2) === 0;   // CD-018: one clock with the hands swapped
    const far = c.shuffle(ALL12.filter(x => cdist(x, h) > 1));
    const others = (sure ? [c.pick([nx(h), pv(h)])] : []).concat(far).slice(0, c.easy || swapped ? 1 : 2), rims = c.shuffle(RIM);
    const cards = [clockCard(h, rims[0], { ok: true })].concat(others.map((x, i) => clockCard(x, rims[i + 1])));
    if (swapped) cards.push({ id: 'swap', label: 'clock', swap: true, hear: [{ k: 'cd_swapq', t: 'Look at the short hand and the long hand.' }],
      html: `<span style="display:block;width:100%;height:100%">${A.cd.face({ hour: 0, minute: h * 30, rim: rims[3] })}</span>` });
    const said = clue(a, h), q = said.concat([{ k: 'cd_pick_q', t: 'Pick the clock.' }]), saidCap = `${ACT[a].clue} ${W[h]} o'clock.`;
    return { key: 'pick:' + a, type: 'pick', answer: 'c' + h, cards: c.shuffle(cards), cls: 'cd n' + cards.length, hearHint: true, nearMiss: sure,
      caption: `${saidCap} Pick the clock.`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(a)}</span><span class="cd-digi"><b>${h}:00</b></span>`,
      right: () => ({ caption: `Yes! This clock shows ${W[h]} o'clock.`, parts: [YES, { k: 'cd_this', t: 'This clock shows' }, hr(h)] }),
      wrong: cd => cd.swap ? { caption: 'Oops! The hands are swapped. The short hand shows the hour. The long hand points to 12.', parts: [{ k: 'cd_swap', t: 'Oops! The hands are swapped. The short hand shows the hour. The long hand points to twelve.' }] }
        : { caption: `Your clock says ${W[+cd.id.slice(1)]} o'clock. ${saidCap}`, parts: yours(+cd.id.slice(1)).concat(said) },
      hint2: [SHORT], hint2Caption: 'The short hand points to the hour.', hint2Drop: true, onHint(lv) { if (lv >= 2) hl('hr'); },
      hint3: [hr(h)], hint3Caption: `${cap1(W[h])} o'clock! Can you tap it?` };
  }
  function setClock(c) { // CD-AC-001: only the hour hand moves; the minute hand stays on 12. The clue is heard, not shown; the check commits the answer.
    const a = actFor(c, 'set:'), h = c.pick(ACT[a].hours), rim = c.pick(RIM);
    let cur = c.pick(ALL12.filter(x => cdist(x, h) > 2));
    const said = clue(a, h), SETQ = { k: 'cd_set_q', t: 'Set the clock. Tap the number for the short hand.' }, saidCap = `${ACT[a].clue} ${W[h]} o'clock.`;
    const next = api => (cur === h ? $q('.cd-check') : api.el('h' + h));
    const it = { key: 'set:' + a, type: 'set', answer: 'h' + h, cls: 'cd-set-item',
      cards: ALL12.map(i => ({ id: 'h' + i, label: String(i), ok: i === h })),
      caption: `${saidCap} Set the clock.`, readCap: `${saidCap} ${SETQ.t} ${THENCHECK.t}`, prompt: intro(c).concat(said, [SETQ, THENCHECK]), promptShort: said.concat([SETQ]),
      target: `<span class="qpic">${actPic(a)}</span>`,
      board: () => `<div class="cd-setb cd-set2 cd-set1">${A.cd.face({ tap: true, hour: (cur % 12) * 30, minute: 0, rim })}<div class="cd-ctl">${CHECK()}</div></div>`,
      hint2: [SHORT], hint2Caption: 'The short hand points to the hour.', hint3: [hr(h)], get hint3Caption() { return cur === h ? 'Now tap the check.' : `Point the short hand at ${h}. Then tap the check.`; },
      hintEl: () => next(LG.kit.api),
      onHint(lv) { if (lv >= 2) { const e = $q('.cd-hand.hr'); if (e) e.classList.add('cd-glow'); } },
      solve: () => [`[data-act="k-card"][data-id="h${h}"]`, '[data-act="cd-check"]'], solveWrong: () => ['[data-act="cd-check"]'],
      tap(id, api) {   // tapping a number only moves the short hand; nothing is right or wrong until the check
        const e = api.el(id), x = +id.slice(1); if (!e) return;
        cur = x; const hand = $q('.cd-hand.hr'); if (hand) hand.style.transform = `rotate(${(x % 12) * 30}deg)`; api.sfx('pop');
        if (api.K.maxHint >= 3) mark(next(api));
        api.armIdle();
      },
      act(act, t, api) {
        if (act !== 'cd-check' || api.K.lock || api.K.done) return;
        api.clearIdle();
        if (cur === h) return api.right(api.el('h' + h), { caption: `Yes! Your clock says ${W[h]} o'clock.`, parts: [YES].concat(yours(h)) }, { pic: cur });
        api.wrong(t, { caption: `Your clock says ${W[cur]} o'clock. ${saidCap}`, parts: yours(cur).concat(said) }, { pic: cur });
      },
    };
    return it;
  }
  function readClock(c) { // analog clock shown, pick the digital time
    const h = fresh(c, ALL12, 'read:');
    const others = c.shuffle(ALL12.filter(x => cdist(x, h) > 1)).slice(0, c.easy ? 1 : 2);
    const cards = c.shuffle([h].concat(others)).map(x => ({ id: 'd' + x, label: `${x}:00`, ok: x === h, hear: [hr(x)], html: `<span class="cd-digi card-digi"><b>${x}:00</b></span>` }));
    const q = [{ k: 'cd_read_q', t: 'What time does this clock show?' }];
    return { key: 'read:' + h, type: 'read', answer: 'd' + h, cards, cls: 'cd n' + cards.length + ' cd-read', hearHint: true,
      caption: 'What time does this clock show?', prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic cd-qclock">${M.clock(h, 0, '#fff', c.pick(RIM))}</span>`,
      right: () => ({ caption: `Yes! ${cap1(W[h])} o'clock.`, parts: [YES, hr(h)] }),
      wrong: cd => ({ caption: `That one says ${W[+cd.id.slice(1)]} o'clock. Let's try another one.`, parts: [{ k: 'cd_thatsays', t: 'That one says' }, hr(+cd.id.slice(1)), TRY] }),
      hint2: [SHORT], hint2Caption: 'The short hand points to the hour.', hint2Drop: true, onHint(lv) { if (lv >= 2) hl('hr'); },
      hint3: [hr(h)], hint3Caption: `${cap1(W[h])} o'clock! Can you tap it?` };
  }
  function earlier(c) {  // which time is earlier or later (same day, 1 to 11); easier = further apart
    const later = c.rnd(2) === 1, x = 1 + c.rnd(c.easy ? 5 : 8), y = c.easy ? x + 4 + c.rnd(3) : x + 2 + c.rnd(Math.min(3, 11 - x - 1));
    const ans = later ? y : x, other = later ? x : y, rims = c.shuffle(RIM);
    const q = later ? { k: 'cd_later_q', t: 'Which time is later?' } : { k: 'cd_earlier_q', t: 'Which time is earlier?' };
    const is = w => (w === 'e' ? { k: 'cd_is_earlier', t: 'is earlier.' } : { k: 'cd_is_later', t: 'is later.' });
    const mean = later ? { k: 'new_cd_later_c', t: 'Later means it comes after.' } : { k: 'new_cd_earlier_c', t: 'Earlier means it comes first.' };
    return { key: 'el:' + x + '-' + y, type: 'earlier', answer: 'c' + ans, cards: c.shuffle([clockCard(ans, rims[0], { ok: true }), clockCard(other, rims[1])]), cls: 'cd n2', hearHint: true,
      caption: q.t, prompt: intro(c).concat([q]), promptShort: [q],
      target: `<span class="qpic">${A.pic(later ? 'sky_evening' : 'sky_morning')}</span><span class="qsm">${later ? 'later' : 'earlier'}</span>`,
      right: () => ({ caption: `Yes! ${cap1(W[ans])} o'clock ${later ? 'is later' : 'is earlier'}.`, parts: [YES, hr(ans), is(later ? 'l' : 'e')] }),
      wrong: () => ({ caption: `${cap1(W[other])} o'clock ${later ? 'is earlier' : 'is later'}. Let's try another one.`, parts: [hr(other), is(later ? 'e' : 'l'), TRY] }),
      hint2: [mean, SHORT], hint2Caption: `${mean.t} The short hand points to the hour.`, onHint(lv) { if (lv >= 2) hl('hr'); },
      hint3: [hr(ans)], hint3Caption: `${cap1(W[ans])} o'clock! Can you tap it?` };
  }
  function hourAround(c) { // one hour before / after
    const after = c.rnd(2) === 1, h = 1 + c.rnd(12), ans = after ? nx(h) : pv(h), wrongDir = after ? pv(h) : nx(h);
    const far = c.pick(ALL12.filter(x => ![h, ans, wrongDir].includes(x))), rims = c.shuffle(RIM);
    const q = [after ? { k: 'cd_after_q', t: 'What time is one hour after' } : { k: 'cd_before_q', t: 'What time is one hour before' }, hr(h)];
    const qCap = `What time is one hour ${after ? 'after' : 'before'} ${W[h]} o'clock?`;
    const mean = after ? { k: 'new_cd_after_c', t: 'After means the short hand moves on to the next number.' } : { k: 'new_cd_before_c', t: 'Before means the short hand goes back one number.' };
    const cards = [clockCard(ans, rims[0], { ok: true })].concat(c.easy ? [] : [clockCard(wrongDir, rims[1])], [clockCard(far, rims[2])]);   // easier: the one that went the wrong way is left out
    return { key: 'ba:' + h, type: 'around', answer: 'c' + ans, cards: c.shuffle(cards), cls: 'cd n' + cards.length, hearHint: true,
      caption: qCap, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic cd-qclock">${M.clock(h, 0, '#fff', '#b79bff')}</span><span class="qsm">${after ? '+1' : '−1'}</span>`,
      right: () => ({ caption: `Yes! ${cap1(W[ans])} o'clock.`, parts: [YES, hr(ans)] }),
      wrong: cd => ({ caption: `Your clock says ${W[+cd.id.slice(1)]} o'clock. ${qCap}`, parts: yours(+cd.id.slice(1)).concat(q) }),
      hint2: [mean], hint2Caption: mean.t, hint2Drop: true, onHint(lv) { if (lv >= 2) hl('hr'); },
      hint3: [hr(ans)], hint3Caption: `${cap1(W[ans])} o'clock! Can you tap it?` };
  }


  /* ---------- 1st to 3rd grade: half hours, five minutes, a.m./p.m., quarter past/to, nearest minute, elapsed time ---------- */
  const NP = n => LG.kit.api.numParts(n);
  const pad = m => String(m).padStart(2, '0');
  const lab = (h, m) => `${h}:${pad(m)}`;
  const tP = (h, m) => (m === 0 ? [hr(h)] : [num(h)].concat(m < 10 ? [{ k: 'cd_oh', t: 'oh' }].concat(NP(m)) : NP(m)));   // the time as a digital clock is read: "four thirty"
  /* 1st grade is where "half past" is learnt (CD-010): there the half hour is said "half past four"; the answer also gives "four thirty". */
  const isHalf = (lv, m) => lv === '1' && m === 30;
  const sP = (lv, h, m) => (isHalf(lv, m) ? [half(h)] : tP(h, m));
  const sW = (lv, h, m) => (isHalf(lv, m) ? `half past ${h}` : lab(h, m));
  const bothP = (lv, h, m) => (isHalf(lv, m) ? [half(h)].concat(tP(h, m)) : tP(h, m));
  const bothW = (lv, h, m) => (isHalf(lv, m) ? `half past ${h}, ${lab(h, m)}` : lab(h, m));
  const AM = { k: 'cd_am', t: 'a.m.' }, PM = { k: 'cd_pm', t: 'p.m.' };
  const LONG = { k: 'cd_long', t: 'The long hand points to the minutes.' };
  const tId = (h, m) => 't' + h + '_' + m;
  const clueT = (lv, a, h, m) => [{ k: 'cd_c_' + a, t: ACT[a].clue }].concat(sP(lv, h, m));
  const capT = (lv, a, h, m) => `${ACT[a].clue} ${sW(lv, h, m)}.`;
  const MARKS = lv => lv === '3' || lv === '2';
  const mins = (c, g) => (g === 30 ? c.pick([0, 30, 30]) : g === 5 ? 5 * c.rnd(12) : c.rnd(60));
  const timeFor = (c, g, pre) => { const a = actFor(c, pre), h = c.pick(ACT[a].hours); return { a, h, m: mins(c, g) }; };
  const aClock = (h, m, rim, lv) => `<span style="display:block;width:100%;height:100%">${M.clock(h, m, '#fff', rim, MARKS(lv))}</span>`;
  function near(c, h, m, g, easy) { // likely mistakes: next hour, other minutes, hands read the other way round. Easier: clocks that look very different.
    if (easy) return c.shuffle([[hAdd(h, 3), m], [hAdd(h, 6), m], [hAdd(h, 9), m]]).slice(0, 2);
    const o = [[nx(h), m], [pv(h), m], [h, (m + (g === 30 ? 30 : g === 5 ? 15 : 10)) % 60], [h, (m + 60 - (g === 30 ? 30 : 5)) % 60]];
    if (m % 5 === 0 && m) { const s = [m / 5, (h % 12) * 5]; if (g !== 30 || s[1] % 30 === 0) o.push(s); }   // 1st grade keeps every choice at o'clock or half past (CD-AC-003)
    if (g === 1) o.push([h, (m + 1) % 60 === m ? m : (m + 2) % 60]);
    const seen = new Set([tId(h, m)]), out = [];
    c.shuffle(o).forEach(([x, y]) => { if (x >= 1 && x <= 12 && !seen.has(tId(x, y))) { seen.add(tId(x, y)); out.push([x, y]); } });
    return out.slice(0, 2);
  }
  const yoursT = (lv, h, m) => [{ k: 'cd_yours', t: 'Your clock says' }].concat(sP(lv, h, m));
  function pickT(c, g, lv, type) {   // clue with a time; pick the analog clock
    const { a, h, m } = timeFor(c, g, type + ':'), rims = c.shuffle(RIM);
    const opts = [[h, m]].concat(near(c, h, m, g, c.easy));
    const cards = opts.map(([x, y], i) => ({ id: tId(x, y), label: lab(x, y), ok: i === 0, t: [x, y], hear: [{ k: 'cd_this', t: 'This clock shows' }].concat(sP(lv, x, y)), html: aClock(x, y, rims[i], lv) }));
    const q = clueT(lv, a, h, m).concat([{ k: 'cd_pick_q', t: 'Pick the clock.' }]);
    return { key: `${type}:${a}:${h}:${m}`, type, kind: 'pickT', time: [h, m], answer: tId(h, m), cards: c.shuffle(cards), cls: 'cd n3', hearHint: true,
      caption: capT(lv, a, h, m) + ' Pick the clock.', prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(a)}</span><span class="cd-digi"><b>${lab(h, m)}</b></span>`,
      right: () => ({ caption: `Yes! This clock shows ${bothW(lv, h, m)}.`, parts: [YES, { k: 'cd_this', t: 'This clock shows' }].concat(bothP(lv, h, m)) }),
      wrong: cd => ({ caption: `Your clock says ${sW(lv, ...cd.t)}. ${capT(lv, a, h, m)}`, parts: yoursT(lv, ...cd.t).concat(clueT(lv, a, h, m)) }),
      hint2: [SHORT, LONG], hint2Caption: 'The short hand points to the hour. The long hand points to the minutes.', hint2Drop: true, onHint(n) { if (n >= 2) hl('both'); },
      hint3: sP(lv, h, m), hint3Caption: `${cap1(sW(lv, h, m))}! Can you tap it?` };
  }
  function matchT(c, g, lv, type) {  // analog clock shown, pick the digital time (or the reverse)
    const h = 1 + c.rnd(12), m = mins(c, g), rev = c.rnd(2) === 1, rims = c.shuffle(RIM);
    const opts = [[h, m]].concat(near(c, h, m, g, c.easy));
    const said = (x, y) => (rev ? sP(lv, x, y) : tP(x, y));   // a clock is told in words ("half past four"); a digital card is read out ("four thirty")
    const cards = opts.map(([x, y], i) => ({ id: tId(x, y), label: lab(x, y), ok: i === 0, t: [x, y], hear: (rev ? [{ k: 'cd_this', t: 'This clock shows' }] : []).concat(said(x, y)),
      html: rev ? aClock(x, y, rims[i], lv) : `<span class="cd-digi card-digi"><b>${lab(x, y)}</b></span>` }));
    const q = [rev ? { k: 'cd_match_q', t: 'Which clock matches?' } : { k: 'cd_read_q', t: 'What time does this clock show?' }];
    return { key: `${type}:${h}:${m}`, type, kind: 'matchT', time: [h, m], answer: tId(h, m), cards: c.shuffle(cards), cls: 'cd n3' + (rev ? '' : ' cd-read'), hearHint: true,
      caption: q[0].t, prompt: intro(c).concat(rev ? q.concat(sP(lv, h, m)) : q), promptShort: rev ? q.concat(sP(lv, h, m)) : q,
      target: rev ? `<span class="cd-digi"><b>${lab(h, m)}</b></span>` : `<span class="qpic cd-qclock">${M.clock(h, m, '#fff', rims[3], MARKS(lv))}</span>`,
      right: () => ({ caption: `Yes! ${cap1(bothW(lv, h, m))}.`, parts: [YES].concat(bothP(lv, h, m)) }),
      wrong: cd => ({ caption: `That one says ${rev ? sW(lv, ...cd.t) : lab(...cd.t)}. Let's try another one.`, parts: [{ k: 'cd_thatsays', t: 'That one says' }].concat(said(...cd.t), [TRY]) }),
      hint2: [SHORT, LONG], hint2Caption: 'The short hand points to the hour. The long hand points to the minutes.', hint2Drop: true, onHint(n) { if (n >= 2) hl('both'); },
      hint3: said(h, m), hint3Caption: `${cap1(rev ? sW(lv, h, m) : lab(h, m))}! Can you tap it?` };
  }
  function setT(c, g, lv, type) {    // CD-AC-002: pick a hand, tap a number to move it; 3rd grade adds one-minute steps. The check commits the answer.
    const { a, h, m } = timeFor(c, g, type + ':'), rim = c.pick(RIM), tol = g === 1 ? 1 : 0;
    let hh = c.pick(ALL12.filter(x => cdist(x, h) > 2)), mm = 0, selH = 'hr', showNow = false;
    const m5 = Math.floor(m / 5) || 12, base = Math.floor(m / 5) * 5;
    const said = clueT(lv, a, h, m), SET2 = { k: 'cd_set2', t: 'Set the clock. Tap a hand, then tap a number.' };
    const okH = () => hh === h, dM = () => Math.min(Math.abs(mm - m), 60 - Math.abs(mm - m)), okM = () => dM() <= tol;
    /* The short hand moves on with the minutes at every level, so half past four looks the same here as on the pick-the-clock cards
       (short hand halfway between 4 and 5). The hour that counts is the number she tapped for the short hand. */
    const hDeg = () => (hh % 12) * 30 + mm / 2;
    const draw = () => {
      const hd = $q('.cd-hand.hr'), md = $q('.cd-hand.min'), d = $q('.cd-now');
      if (hd) hd.style.transform = `rotate(${hDeg()}deg)`; if (md) md.style.transform = `rotate(${mm * 6}deg)`;
      document.querySelectorAll('.cd-hsel').forEach(b => b.classList.toggle('on', b.dataset.h === selH));
      if (d) { d.textContent = lab(hh, mm); d.hidden = !showNow; }
    };
    const next = () => {   // the next thing to tap on the way to the answer
      if (!okH()) return selH === 'hr' ? LG.kit.api.el('h' + h) : $q('.cd-hsel[data-h="hr"]');
      if (okM()) return $q('.cd-check');
      if (selH !== 'min') return $q('.cd-hsel[data-h="min"]');
      if (g === 1 && mm >= base && mm < m) return $q('.cd-step[data-d="1"]');
      if (g === 1 && mm > m && mm < base + 5) return $q('.cd-step[data-d="-1"]');
      return LG.kit.api.el('h' + m5);
    };
    const moved = api => { api.sfx('pop'); draw(); if (api.K.maxHint >= 3) mark(next()); api.armIdle(); };
    const it = { key: `${type}:${a}:${h}:${m}`, type, kind: 'setT', time: [h, m], cls: 'cd-set-item cd-set2-item',
      get answer() { return 'h' + (okH() ? m5 : h); },
      cards: ALL12.map(i => ({ id: 'h' + i, label: String(i) })),
      caption: capT(lv, a, h, m) + ' Set the clock.', readCap: `${capT(lv, a, h, m)} ${SET2.t} ${THENCHECK.t}`, prompt: intro(c).concat(said, [SET2, THENCHECK]), promptShort: said.concat([SET2]),
      target: `<span class="qpic">${actPic(a)}</span><span class="cd-digi"><b>${lab(h, m)}</b></span>`,
      /* 3rd grade: the read-out of her own clock is hidden until hint step 2, so the time cannot be set by matching two digital times */
      board: () => `<div class="cd-setb cd-set2">${A.cd.face({ tap: true, hour: hDeg(), minute: mm * 6, rim, marks: MARKS(lv) })}
        <div class="cd-ctl">
          <button type="button" class="cd-hsel${selH === 'hr' ? ' on' : ''}" data-act="cd-hsel" data-h="hr" aria-label="Short hand"><svg viewBox="0 0 40 40"><path d="M20 34V14" stroke="#ff5a5f" stroke-width="7" stroke-linecap="round"/></svg><b>short</b></button>
          <button type="button" class="cd-hsel${selH === 'min' ? ' on' : ''}" data-act="cd-hsel" data-h="min" aria-label="Long hand"><svg viewBox="0 0 40 40"><path d="M20 36V4" stroke="#4d96ff" stroke-width="4.5" stroke-linecap="round"/></svg><b>long</b></button>
          ${lv === '3' ? `<button type="button" class="cd-step" data-act="cd-mstep" data-d="-1" aria-label="One minute back">−1</button><button type="button" class="cd-step" data-act="cd-mstep" data-d="1" aria-label="One minute on">+1</button><span class="cd-now"${showNow ? '' : ' hidden'}>${lab(hh, mm)}</span>` : ''}
          ${CHECK()}
        </div></div>`,
      get hint2() { return [okH() ? LONG : SHORT]; }, get hint2Caption() { return okH() ? 'The long hand points to the minutes.' : 'The short hand points to the hour.'; },
      hint3: sP(lv, h, m), get hint3Caption() { return okM() ? 'Now tap the check.' : `Now point the long hand${m % 5 ? ' near' : ' at'} ${m5}.`; },
      /* CD-017: at the model Ollie puts the short hand in place; the child places the long hand. What to tap next is lit (not the hour again). */
      hintEl() { hh = h; if (!okM()) selH = 'min'; draw(); return next(); },
      onHint(n) {
        if (n < 2) return;
        if (lv === '3') { showNow = true; draw(); }
        document.querySelectorAll('.cd-hand.cd-glow').forEach(x => x.classList.remove('cd-glow'));   // only the hand to look at now
        const e = $q(okH() ? '.cd-hand.min' : '.cd-hand.hr'); if (e) e.classList.add('cd-glow');
      },
      solve: () => ['[data-act="cd-hsel"][data-h="hr"]', `[data-act="k-card"][data-id="h${h}"]`, '[data-act="cd-hsel"][data-h="min"]', `[data-act="k-card"][data-id="h${m5}"]`]
        .concat(Array(m % 5).fill('[data-act="cd-mstep"][data-d="1"]'), ['[data-act="cd-check"]']),
      solveWrong: () => ['[data-act="cd-check"]'],
      tap(id, api) {
        const e = api.el(id), x = +id.slice(1); if (!e) return;
        if (selH === 'hr') { hh = x; selH = 'min'; } else mm = (x % 12) * 5;
        moved(api);
      },
      act(act, t, api) {
        if (api.K.lock || api.K.done) return;
        if (act === 'cd-hsel') { selH = t.dataset.h; return moved(api); }
        if (act === 'cd-mstep') { mm = (mm + 60 + +t.dataset.d) % 60; if (+t.dataset.d > 0 && mm === 0) hh = nx(hh); if (+t.dataset.d < 0 && mm === 59) hh = pv(hh); return moved(api); }
        if (act !== 'cd-check') return;
        api.clearIdle();
        if (okH() && okM()) return api.right(t, { caption: `Yes! Your clock says ${bothW(lv, h, m)}.`, parts: [YES].concat([{ k: 'cd_yours', t: 'Your clock says' }], bothP(lv, h, m)) }, { pic: lab(hh, mm) });
        const swapped = m % 5 === 0 && hh === m5 && mm === (h % 12) * 5;
        if (swapped) return api.wrong(t, { caption: 'The hands are swapped. The short hand shows the hour.', parts: [{ k: 'cd_swap2', t: 'The hands are swapped. The short hand shows the hour.' }].concat(said) }, { pic: lab(hh, mm), swap: true });
        api.wrong(t, { caption: `Your clock says ${sW(lv, hh, mm)}. ${capT(lv, a, h, m)}`, parts: yoursT(lv, hh, mm).concat(said) }, { pic: lab(hh, mm) });
      },
    };
    return it;
  }
  const APM = { am: ['wakeup', 'breakfast'], pm: ['park', 'dinner', 'bath', 'bedtime'] };
  function ampm(c) {   // 2nd: a.m. or p.m. from the activity (day and night pictures)
    const use = fresh(c, APM.am.concat(APM.pm), 'ampm:'), h = c.pick(ACT[use].hours), m = 5 * c.rnd(12);
    const isAM = APM.am.includes(use), q = clueT('2', use, h, m).concat([{ k: 'cd_ampm_q', t: 'Is it a.m. or p.m.?' }]);
    const cards = [['am', AM, 'sky_morning', 'a.m.'], ['pm', PM, use === 'park' ? 'sky_afternoon' : 'sky_night', 'p.m.']].map(([id, w, sk, t]) => ({ id, label: `${lab(h, m)} ${t}`, ok: (id === 'am') === isAM,
      hear: tP(h, m).concat([w]), html: `<span class="cd-sky">${A.pic(sk)}<b>${lab(h, m)} ${t}</b></span>` }));
    return { key: 'ampm:' + use, type: 'ampm', answer: isAM ? 'am' : 'pm', cards, cls: 'cd n2',
      caption: capT('2', use, h, m) + ' Is it a.m. or p.m.?', prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(use)}</span><span class="cd-digi"><b>${lab(h, m)}</b></span>`,
      right: () => ({ caption: `Yes! ${ACT[use].fact}`, parts: [YES, aFact(use)] }),
      wrong: () => ({ caption: `${ACT[use].fact} Let's try another one.`, parts: [aFact(use), TRY] }),
      hint2: [aFact(use)], hint2Caption: ACT[use].fact, hint3: [isAM ? AM : PM], hint3Caption: `${isAM ? 'a.m.' : 'p.m.'}! Can you tap it?` };
  }
  function quarter(c, lv) {   // 2nd: quarter past, half past, quarter to
    const h = 1 + c.rnd(12), m = c.pick([15, 30, 45]);
    const W3 = { 15: hh => ({ t: `quarter past ${hh}`, p: [{ k: 'cd_qpast', t: 'quarter past' }, num(hh)] }), 30: hh => ({ t: `half past ${hh}`, p: [{ k: 'cd_halfpast', t: 'half past' }, num(hh)] }), 45: hh => ({ t: `quarter to ${nx(hh)}`, p: [{ k: 'cd_qto', t: 'quarter to' }, num(nx(hh))] }) };
    const pool = (c.easy ? [[15, h], [30, h], [45, h]] : [[15, h], [30, h], [45, h], [45, pv(h)], [15, nx(h)]]).filter(([y, x]) => !(y === m && x === h));   // easier: the same hour on every card
    const opts = [[m, h]].concat(c.shuffle(pool).slice(0, 2));
    const cards = opts.map(([y, x], i) => { const w = W3[y](x); return { id: tId(x, y), label: w.t, ok: i === 0, w, hear: w.p, html: `<span class="cd-words"><b>${w.t}</b></span>` }; });
    const ans = W3[m](h), q = [{ k: 'cd_read_q', t: 'What time does this clock show?' }];
    return { key: `qt:${h}:${m}`, type: 'quarter', answer: tId(h, m), cards: c.shuffle(cards), cls: 'cd n3 cd-read',
      caption: q[0].t, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic cd-qclock">${M.clock(h, m, '#fff', c.pick(RIM), true)}</span>`,
      right: () => ({ caption: `Yes! ${ans.t}. That is ${lab(h, m)}.`, parts: [YES].concat(ans.p, tP(h, m)) }),
      wrong: cd => ({ caption: `That one says ${cd.w.t}. Let's try another one.`, parts: [{ k: 'cd_thatsays', t: 'That one says' }].concat(cd.w.p, [TRY]) }),
      hint2: [LONG], hint2Caption: 'The long hand points to the minutes.', hint2Drop: true, onHint(n) { if (n >= 2) hl('min'); },
      hint3: ans.p, hint3Caption: `${ans.t}! Can you tap it?` };
  }
  function elapsed(c) {   // 3rd: start time + minutes = end time, with a number-line strip. Easier: it ends inside the same hour.
    const h = 1 + c.rnd(11), m = 5 * c.rnd(c.easy ? 9 : 12), cross = !c.easy && c.rnd(2) === 1;
    let d = cross ? 10 + 5 * c.rnd(9) : 10 + 5 * c.rnd(Math.max(1, (50 - m) / 5));
    if (!cross && m + d >= 60) d = 60 - m - 5 >= 10 ? 60 - m - 5 : d;
    const tot = m + d, eh = tot >= 60 ? nx(h) : h, em = tot % 60;
    const cand = [[eh, em], [h, em], [eh, (em + 10) % 60], [eh, (em + 55) % 60], [nx(eh), em]];
    const seen = new Set(), opts = [];
    cand.forEach(([x, y], i) => { const id = tId(x, y); if (!seen.has(id) && (i === 0 || opts.length < 3)) { seen.add(id); opts.push([x, y]); } });
    const sel3 = [opts[0]].concat(c.shuffle(opts.slice(1)).slice(0, 2));
    const cards = sel3.map(([x, y], i) => ({ id: tId(x, y), label: lab(x, y), ok: i === 0, t: [x, y], hear: tP(x, y), html: `<span class="cd-digi card-digi"><b>${lab(x, y)}</b></span>` }));
    const q = [{ k: 'cd_starts', t: 'It starts at' }].concat(tP(h, m), [{ k: 'cd_lasts', t: 'It lasts' }], NP(d), [{ k: 'cd_minutes', t: 'minutes.' }, { k: 'cd_endq', t: 'When does it end?' }]);
    const span = Math.max(60, Math.ceil((d + 10) / 15) * 15), px = v => (8 + (v / span) * 184).toFixed(1);
    let ticks = '';
    for (let v = 0; v <= span; v += 5) { const tm = m + v, x = px(v); ticks += `<path d="M${x} 30V${v % 15 ? 35 : 39}" stroke="#5b5675" stroke-width="${v % 15 ? 1 : 1.6}"/>` + (v % 15 || v === span && v % 15 ? '' : `<text x="${x}" y="50" font-size="9" text-anchor="middle" fill="#3b3557" font-family="Kid Reader,sans-serif">${lab(tm >= 60 ? nx(h) : h, tm % 60)}</text>`); }
    const strip = `<svg class="cd-strip" viewBox="0 0 200 54"><path d="M8 30H192" stroke="#3b3557" stroke-width="2"/>${ticks}<circle cx="${px(0)}" cy="30" r="3.5" fill="#ff5a5f"/>
      <path class="cd-arc" d="M${px(0)} 28Q${((+px(0) + +px(d)) / 2).toFixed(1)} ${Math.max(-2, 26 - d / 1.6).toFixed(1)} ${px(d)} 28" stroke="#ff9f43" stroke-width="2.4" fill="none" stroke-dasharray="4 3"/><text class="cd-arc" x="${((+px(0) + +px(d)) / 2).toFixed(1)}" y="${Math.max(9, 24 - d / 3.2).toFixed(1)}" font-size="9" text-anchor="middle" fill="#d97a1a" font-family="Kid Reader,sans-serif">+${d}</text></svg>`;
    return { key: `el3:${h}:${m}:${d}`, type: 'elapsed', answer: tId(eh, em), cards: c.shuffle(cards), cls: 'cd n3 cd-read cd-el',
      caption: `It starts at ${lab(h, m)}. It lasts ${d} minutes. When does it end?`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic cd-qclock">${M.clock(h, m, '#fff', c.pick(RIM), true)}</span><span class="cd-elq"><b>${lab(h, m)}</b><b>+ ${d} min</b></span>`,
      board: it => `<div class="cd-elb">${strip}<div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`,
      onHint(n) { if (n >= 2) { const s = $q('.cd-strip'); if (s) s.classList.add('show'); } },
      right: () => ({ caption: `Yes! It ends at ${lab(eh, em)}.`, parts: [YES].concat(tP(eh, em)) }),
      wrong: cd => ({ caption: `That one says ${lab(...cd.t)}. Let's try another one.`, parts: [{ k: 'cd_thatsays', t: 'That one says' }].concat(tP(...cd.t), [TRY]) }),
      hint2: q.slice(0, -1), hint2Caption: `Count on ${d} minutes from ${lab(h, m)}. Use the number line.`, hint3: tP(eh, em), hint3Caption: `${lab(eh, em)}! Can you tap it?` };
  }

  LG.kit.register({
    id: 'cd', total: lv => (lv === 'B' ? 6 : 7),
    masteryAcc: 0.9,   // CD-013: 90% first-try (pick-the-clock has few reasonable answers)
    skills: {
      B: [{ id: 'tod', label: 'Morning, afternoon, evening, night' }, { id: 'order', label: 'First, next, last' }, { id: 'face', label: 'Numbers on the clock' }],
      K: [{ id: 'hour', label: "Read o'clock times" }, { id: 'beforeafter', label: 'Earlier, later, one hour before and after' }, { id: 'setHour', label: "Set o'clock times" }],
      1: [{ id: 'half', label: 'Hour and half hour' }, { id: 'matchHalf', label: 'Match analog and digital' }, { id: 'setHalf', label: 'Set the clock to the half hour' }],
      2: [{ id: 'five', label: 'Five-minute times' }, { id: 'ampm', label: 'a.m. and p.m.' }, { id: 'quarter', label: 'Quarter past and quarter to' }, { id: 'set5', label: 'Set five-minute times' }],
      3: [{ id: 'minute', label: 'Time to the minute' }, { id: 'elapsed', label: 'Elapsed time' }, { id: 'setmin', label: 'Set the clock to the minute' }],
    },
    readHow: lv => (lv === 'B' ? 'Read the clue, and tap the answer.' : ''),   // reading mode (js/kit.js); from K the spoken how-to is shown as it is
    how: lv => (lv === 'B' ? [{ k: 'cd_how_b', t: 'Listen to the clue, and tap the answer.' }] : [{ k: 'cd_how', t: 'Look at the little hand and the long hand. Tap the clock that shows the time.' }]),
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    ORDERS, FAR,
    make(lv, c) {
      const sk = c.skill || c.pick(LG.kit.games.cd.skills[lv]).id, r2 = () => c.rnd(2) === 0;
      const F = {
        tod: () => (r2() ? when(c) : sky(c)), order: () => order(c), face: () => numItem(c),
        hour: () => (r2() ? pickClock(c) : readClock(c)), beforeafter: () => (r2() ? earlier(c) : hourAround(c)), setHour: () => setClock(c),
        half: () => pickT(c, 30, lv, 'half'), matchHalf: () => matchT(c, 30, lv, 'matchHalf'), setHalf: () => setT(c, 30, lv, 'setHalf'),
        five: () => (r2() ? pickT(c, 5, lv, 'five') : matchT(c, 5, lv, 'five')), ampm: () => ampm(c), quarter: () => quarter(c, lv), set5: () => setT(c, 5, lv, 'set5'),
        minute: () => (r2() ? pickT(c, 1, lv, 'minute') : matchT(c, 1, lv, 'minute')), elapsed: () => elapsed(c), setmin: () => setT(c, 1, lv, 'setmin'),
      };
      const it = F[sk](); it.skill = sk;
      /* hint step 1 says the question again without the "a cookie is missing" opening */
      if (!('hint1' in it)) Object.defineProperty(it, 'hint1', { get: () => it.promptShort, enumerable: true });
      /* reading mode (js/kit.js readCap): Ollie does not say the "a cookie is missing" opening, so the first question shows it */
      if (c.idx === 0) { const open = intro(c)[0].t, own = it.readCap; Object.defineProperty(it, 'readCap', { get: () => (it.step ? '' : open + ' ') + (own || it.caption), enumerable: false }); }
      return it;
    },
    outro(api) {   // CD-007: close the case
      const s = document.querySelector('section.kit'); if (!s) return;
      s.insertAdjacentHTML('beforeend', `<div class="cd-case" aria-live="polite"><div class="cd-case-in"><span class="cd-cookie">${A.pic('cookie')}</span><b>Case closed!</b></div></div>`);
      api.setCap('Case closed! You found the missing cookie!'); api.sfx('ok');
      return api.say([{ k: 'cd_case_closed', t: 'Case closed! You found the missing cookie!' }]).then(() => new Promise(r => setTimeout(r, 700)));
    },
    check(it, lv) {
      if (lv === 'B' && !['when', 'sky', 'order', 'num'].includes(it.type)) return 'B type ' + it.type;
      if (lv === 'K' && it.cards && it.cards.some(cd => /^c\d/.test(cd.id) && +cd.id.slice(1) > 12)) return 'bad hour';
    },
  });
})(window.LG = window.LG || {});

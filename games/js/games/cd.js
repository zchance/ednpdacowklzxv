/* Clock Detective (Requirements Spec v1.0, 5.4). The learner is a detective solving clues to find a missing cookie.
   Beginner (CD-008): time-of-day words, ordering daily events (first, next, last), finding numbers 1 to 12 on a clock face. No clock times.
   Kindergarten (CD-009): o'clock only. Pick the clock, set the clock (only the hour hand moves; the minute hand stays on 12),
   read an analog clock as digital, earlier and later, one hour before and after. Wrong answers say "Your clock says ..." and repeat the clue (CD-016);
   swapped hands get their own hint (CD-018); solving the round closes the case (CD-007). */
(function (LG) {
  const A = LG.art, M = A.more;
  const W = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const hr = h => ({ k: 'cd_h_' + h, t: `${W[h]} o'clock` });
  const num = n => ({ k: 'num_' + n, t: NUMW[n][0].toUpperCase() + NUMW[n].slice(1) + '.' });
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
  const ORDERS = [['wakeup', 'lunch', 'bedtime'], ['breakfast', 'lunch', 'dinner'], ['wakeup', 'breakfast', 'park'], ['park', 'dinner', 'bedtime'], ['breakfast', 'park', 'bath'], ['dinner', 'bath', 'bedtime'], ['wakeup', 'park', 'bedtime']];
  const aName = a => ({ k: 'cd_a_' + a, t: ACT[a].name });
  const aFact = a => ({ k: 'cd_f_' + a, t: ACT[a].fact });
  const todW = t => ({ k: 'cd_' + t, t });
  const clue = (a, h) => [{ k: 'cd_c_' + a, t: ACT[a].clue }, hr(h)];
  const actPic = a => A.pic(ACT[a].pic);
  const fresh = (c, arr, pre) => { const f = arr.filter(x => !c.recent.includes(pre + x)); return c.pick(f.length ? f : arr); };
  const intro = c => (c.idx === 0 ? [{ k: 'cd_case_intro', t: 'Detective, a cookie is missing! Solve the clues to find it.' }] : []);
  const glass = A.pic('clock');
  const clockCard = (h, rim, extra) => Object.assign({ id: 'c' + h, label: `${W[h]} o'clock`, hear: [{ k: 'cd_this', t: 'This clock shows' }, hr(h)],
    html: `<span style="display:block;width:100%;height:100%">${M.clock(h, 0, '#fff', rim)}</span>` }, extra || {});

  /* ---------- Beginner ---------- */
  function when(c) {   // "Which one happens in the morning?" (activity pictures)
    const withTod = Object.keys(ACT).filter(a => ACT[a].tod);
    const a = fresh(c, withTod, 'when:'), t = ACT[a].tod;
    const far = { morning: ['evening', 'night'], afternoon: ['night', 'morning'], evening: ['morning'], night: ['morning', 'afternoon'] }[t];
    const b = c.pick(withTod.filter(x => far.includes(ACT[x].tod)));
    const q = { k: 'cd_q_' + t, t: t === 'night' ? 'Which one happens at night?' : `Which one happens in the ${t}?` };
    const cards = c.shuffle([a, b]).map(x => ({ id: x, label: ACT[x].name, ok: x === a, hear: [aName(x)], html: actPic(x) }));
    return { key: 'when:' + a, type: 'when', answer: a, cards, cls: 'cd n2',
      caption: q.t, prompt: intro(c).concat([q]), promptShort: [q],
      target: `<span class="qpic">${A.pic('sky_' + t)}</span><span class="qsm">${t}</span>`,
      right: () => ({ caption: `Yes! ${ACT[a].fact}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, aFact(a)] }),
      wrong: cd => ({ caption: `${ACT[cd.id].fact} Let's try another one.`, parts: [aFact(cd.id), { k: 'fb_try', t: "Let's try another one." }] }),
      hint2: [todW(t)], hint3: [aName(a)], hint3Caption: `${ACT[a].name}! Can you tap it?`, hint2Drop: false };
  }
  function sky(c) {    // "When does this happen?" (pick morning, afternoon, evening or night)
    const withTod = Object.keys(ACT).filter(a => ACT[a].tod);
    const a = fresh(c, withTod, 'sky:'), t = ACT[a].tod;
    const opts = c.shuffle([t].concat(c.shuffle(TOD.filter(x => x !== t)).slice(0, 2)));
    const cards = opts.map(x => ({ id: x, label: x, ok: x === t, hear: [todW(x)], html: `<span class="cd-sky">${A.pic('sky_' + x)}<b>${x}</b></span>` }));
    const q = [{ k: 'cd_whenq', t: 'When does this happen?' }, aName(a)];
    return { key: 'sky:' + a, type: 'sky', answer: t, cards, cls: 'cd n3',
      caption: `When does this happen? ${ACT[a].name[0].toUpperCase() + ACT[a].name.slice(1)}.`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(a)}</span><span class="qsm">${ACT[a].name}</span>`,
      right: () => ({ caption: `Yes! ${ACT[a].fact}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, aFact(a)] }),
      wrong: cd => ({ caption: `That is ${cd.id}. Let's try another one.`, parts: [todW(cd.id), { k: 'fb_try', t: "Let's try another one." }] }),
      hint2: [aFact(a)], hint2Caption: ACT[a].fact, hint3: [todW(t)], hint3Caption: `${t}! Can you tap it?` };
  }
  function order(c) {  // tap first, next, last
    const seq = ORDERS[c.rnd(ORDERS.length)], key = 'order:' + seq.join('-');
    const STEP = [{ k: 'cd_order_first', t: 'Put these in order. What happens first?' }, { k: 'cd_order_next', t: 'What happens next?' }, { k: 'cd_order_last', t: 'What happens last?' }];
    const CAP = ['What happens first?', 'What happens next?', 'What happens last?'];
    const it = { key, type: 'order', step: 0, extraKeys: ['cd_order_next', 'cd_order_last', 'cd_think', 'cd_a_lunch', 'cd_case_closed'], answer: seq[0], cls: 'cd n3 cd-order',
      cards: c.shuffle(seq).map(x => ({ id: x, label: ACT[x].name, hear: [aName(x)], html: actPic(x), cls: 'cd-step' })),
      get caption() { return CAP[it.step]; }, get prompt() { return (it.step === 0 ? intro(c) : []).concat([STEP[it.step]]); }, get promptShort() { return [STEP[it.step]]; },
      target: `<span class="qpic">${A.pic('sky_morning')}</span><span class="qsm">1 2 3</span>`,
      get hint2() { return [aName(seq[it.step])]; }, get hint3() { return [aName(seq[it.step])]; }, get hint3Caption() { return `${ACT[seq[it.step]].name}! Can you tap it?`; },
      tap(id, api) {
        const e = api.el(id); if (!e || e.classList.contains('used')) return;
        if (id !== seq[it.step]) { api.wrong(e, { caption: `Hmm. Think about your day. ${CAP[it.step]}`, parts: [{ k: 'cd_think', t: 'Hmm. Think about your day.' }, STEP[it.step === 0 ? 0 : it.step]] }, { a: id }); return; }
        e.classList.add('used'); e.insertAdjacentHTML('beforeend', `<span class="cd-badge">${it.step + 1}</span>`); api.sfx('pop');
        document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
        it.step++;
        if (it.step === 3) { api.right(e, { caption: `Yes! ${seq.map(x => ACT[x].name).join(', then ')}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(seq.map(aName)) }); return; }
        it.answer = seq[it.step]; api.K.hint = 0;
        api.say([aName(id), STEP[it.step]]).then(ok => { api.setCap(CAP[it.step]); if (ok) api.armIdle(); });
      },
    };
    return it;
  }
  function numItem(c) { // find a number on the clock face (no hands)
    const n = fresh(c, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'num:');
    const q = [{ k: 'cd_find_num', t: 'Find the number' }, num(n), { k: 'cd_on_clock', t: 'on the clock.' }];
    const it = { key: 'num:' + n, type: 'num', answer: 'h' + n, cls: 'cd-set-item',
      cards: Array.from({ length: 12 }, (_, i) => ({ id: 'h' + (i + 1), label: String(i + 1), ok: i + 1 === n })),
      caption: `Find the number ${n} on the clock.`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic"><span class="cd-bignum">${n}</span></span>`,
      board: () => `<div class="cd-setb">${A.cd.face({ tap: true, rim: c.pick(RIM) })}</div>`,
      hint3: [num(n)], hint3Caption: `${n}! Can you tap it?`,
      tap(id, api) {
        const e = api.el(id), x = +id.slice(1); if (!e) return;
        if (x === n) api.right(e, { caption: `Yes! That is ${n}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(n)] }, { a: x });
        else api.wrong(e, { caption: `That is ${x}. Let's try another one.`, parts: [num(x), { k: 'fb_try', t: "Let's try another one." }] }, { a: x });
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
    const swapped = h !== 12 && h !== 6 && c.rnd(2) === 0;   // CD-018: one clock with the hands swapped
    const pool = c.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(x => x !== h && Math.abs(x - h) > 1));
    const others = pool.slice(0, swapped ? 1 : 2), rims = c.shuffle(RIM);
    const cards = [clockCard(h, rims[0], { ok: true })].concat(others.map((x, i) => clockCard(x, rims[i + 1])));
    if (swapped) cards.push({ id: 'swap', label: 'clock', swap: true, hear: [{ k: 'cd_swapq', t: 'Look at the short hand and the long hand.' }],
      html: `<span style="display:block;width:100%;height:100%">${A.cd.face({ hour: 0, minute: h * 30, rim: rims[3] })}</span>` });
    const q = clue(a, h).concat([{ k: 'cd_pick_q', t: 'Pick the clock.' }]);
    return { key: 'pick:' + a, type: 'pick', answer: 'c' + h, cards: c.shuffle(cards), cls: 'cd n3',
      caption: `${ACT[a].clue} ${h} o'clock. Pick the clock.`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(a)}</span><span class="cd-digi"><b>${h}:00</b></span>`,
      right: () => ({ caption: `Yes! This clock shows ${W[h]} o'clock.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'cd_this', t: 'This clock shows' }, hr(h)] }),
      wrong: cd => cd.swap ? { caption: 'Oops! The hands are swapped. The short hand shows the hour. The long hand points to 12.', parts: [{ k: 'cd_swap', t: 'Oops! The hands are swapped. The short hand shows the hour. The long hand points to twelve.' }] }
        : { caption: `Your clock says ${W[+cd.id.slice(1)]} o'clock.`, parts: yours(+cd.id.slice(1)) },
      hint2: [SHORT], hint2Caption: 'The short hand points to the hour.', hint2Drop: true, hint3: [hr(h)], hint3Caption: `${W[h]} o'clock! Can you tap it?` };
  }
  function setClock(c) { // CD-AC-001: only the hour hand moves; the minute hand stays on 12
    const a = actFor(c, 'set:'), h = c.pick(ACT[a].hours);
    let start = c.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(x => Math.abs(x - h) > 2)), cur = start;
    const q = clue(a, h).concat([{ k: 'cd_set_q', t: 'Set the clock. Tap the number for the short hand.' }]);
    const it = { key: 'set:' + a, type: 'set', answer: 'h' + h, cls: 'cd-set-item',
      cards: Array.from({ length: 12 }, (_, i) => ({ id: 'h' + (i + 1), label: String(i + 1), ok: i + 1 === h })),
      caption: `${ACT[a].clue} ${h} o'clock. Set the clock.`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(a)}</span><span class="cd-digi"><b>${h}:00</b></span>`,
      board: () => `<div class="cd-setb">${A.cd.face({ tap: true, hour: start * 30, minute: 0, rim: c.pick(RIM) })}</div>`,
      hint2: [SHORT], hint2Caption: 'The short hand points to the hour.', hint3: [hr(h)], hint3Caption: `Point the short hand at ${h}!`,
      onHint(lv) { if (lv >= 2) { const e = document.querySelector('.cd-hand.hr'); if (e) e.classList.add('cd-glow'); } },
      tap(id, api) {
        const e = api.el(id), x = +id.slice(1); if (!e) return;
        cur = x; const hand = document.querySelector('.cd-hand.hr'); if (hand) hand.style.transform = `rotate(${x * 30}deg)`; api.sfx('pop');
        if (x === h) setTimeout(() => api.right(e, { caption: `Yes! Your clock says ${W[h]} o'clock.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(yours(h)) }, { a: x }), 350);
        else setTimeout(() => api.wrong(e, { caption: `Your clock says ${W[x]} o'clock.`, parts: yours(x) }, { a: x }), 350);
      },
    };
    return it;
  }
  function readClock(c) { // analog clock shown, pick the digital time
    const h = fresh(c, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'read:');
    const others = c.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(x => x !== h && Math.abs(x - h) > 1)).slice(0, 2);
    const cards = c.shuffle([h].concat(others)).map(x => ({ id: 'd' + x, label: `${x}:00`, ok: x === h, hear: [hr(x)], html: `<span class="cd-digi card-digi"><b>${x}:00</b></span>` }));
    const q = [{ k: 'cd_read_q', t: 'What time does this clock show?' }];
    return { key: 'read:' + h, type: 'read', answer: 'd' + h, cards, cls: 'cd n3 cd-read',
      caption: 'What time does this clock show?', prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic cd-qclock">${M.clock(h, 0, '#fff', c.pick(RIM))}</span>`,
      right: () => ({ caption: `Yes! ${W[h]} o'clock.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, hr(h)] }),
      wrong: cd => ({ caption: `That one says ${W[+cd.id.slice(1)]} o'clock. Let's try another one.`, parts: [{ k: 'cd_thatsays', t: 'That one says' }, hr(+cd.id.slice(1)), { k: 'fb_try', t: "Let's try another one." }] }),
      hint2: [SHORT], hint2Caption: 'The short hand points to the hour.', hint3: [hr(h)], hint3Caption: `${W[h]} o'clock! Can you tap it?` };
  }
  function earlier(c) {  // which time is earlier or later (same day, 1 to 11)
    const later = c.rnd(2) === 1, x = 1 + c.rnd(8), y = x + 2 + c.rnd(Math.min(3, 11 - x - 1));
    const ans = later ? y : x, other = later ? x : y, rims = c.shuffle(RIM);
    const q = later ? { k: 'cd_later_q', t: 'Which time is later?' } : { k: 'cd_earlier_q', t: 'Which time is earlier?' };
    const is = w => (w === 'e' ? { k: 'cd_is_earlier', t: 'is earlier.' } : { k: 'cd_is_later', t: 'is later.' });
    return { key: 'el:' + x + '-' + y, type: 'earlier', answer: 'c' + ans, cards: c.shuffle([clockCard(ans, rims[0], { ok: true }), clockCard(other, rims[1])]), cls: 'cd n2',
      caption: q.t, prompt: intro(c).concat([q]), promptShort: [q],
      target: `<span class="qpic">${A.pic(later ? 'sky_evening' : 'sky_morning')}</span><span class="qsm">${later ? 'later' : 'earlier'}</span>`,
      right: () => ({ caption: `Yes! ${W[ans]} o'clock ${later ? 'is later' : 'is earlier'}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, hr(ans), is(later ? 'l' : 'e')] }),
      wrong: () => ({ caption: `${W[other]} o'clock ${later ? 'is earlier' : 'is later'}. Let's try another one.`, parts: [hr(other), is(later ? 'e' : 'l'), { k: 'fb_try', t: "Let's try another one." }] }),
      hint2: [SHORT], hint2Caption: 'Look at the short hand.', hint3: [hr(ans)], hint3Caption: `${W[ans]} o'clock! Can you tap it?` };
  }
  function hourAround(c) { // one hour before / after
    const after = c.rnd(2) === 1, h = 1 + c.rnd(12), ans = after ? (h % 12) + 1 : ((h + 10) % 12) + 1, wrongDir = after ? ((h + 10) % 12) + 1 : (h % 12) + 1;
    const far = c.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(x => ![h, ans, wrongDir].includes(x))), rims = c.shuffle(RIM);
    const q = [after ? { k: 'cd_after_q', t: 'What time is one hour after' } : { k: 'cd_before_q', t: 'What time is one hour before' }, hr(h)];
    return { key: 'ba:' + h, type: 'around', answer: 'c' + ans, cards: c.shuffle([clockCard(ans, rims[0], { ok: true }), clockCard(wrongDir, rims[1]), clockCard(far, rims[2])]), cls: 'cd n3',
      caption: `What time is one hour ${after ? 'after' : 'before'} ${h} o'clock?`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic cd-qclock">${M.clock(h, 0, '#fff', '#b79bff')}</span><span class="qsm">${after ? '+1' : '−1'}</span>`,
      right: () => ({ caption: `Yes! ${W[ans]} o'clock.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, hr(ans)] }),
      wrong: cd => ({ caption: `Your clock says ${W[+cd.id.slice(1)]} o'clock.`, parts: yours(+cd.id.slice(1)) }),
      hint2: [SHORT], hint2Caption: 'The short hand points to the hour.', hint3: [hr(ans)], hint3Caption: `${W[ans]} o'clock! Can you tap it?` };
  }


  /* ---------- 1st to 3rd grade: half hours, five minutes, a.m./p.m., quarter past/to, nearest minute, elapsed time ---------- */
  const NP = n => LG.kit.api.numParts(n);
  const pad = m => String(m).padStart(2, '0');
  const lab = (h, m) => `${h}:${pad(m)}`;
  const tP = (h, m) => (m === 0 ? [hr(h)] : [num(h)].concat(m < 10 ? [{ k: 'cd_oh', t: 'oh' }].concat(NP(m)) : NP(m)));
  const AM = { k: 'cd_am', t: 'a.m.' }, PM = { k: 'cd_pm', t: 'p.m.' };
  const LONG = { k: 'cd_long', t: 'The long hand points to the minutes.' };
  const nx = h => (h % 12) + 1, pv = h => ((h + 10) % 12) + 1;
  const tId = (h, m) => 't' + h + '_' + m;
  const clueT = (a, h, m) => [{ k: 'cd_c_' + a, t: ACT[a].clue }].concat(tP(h, m));
  const capT = (a, h, m) => `${ACT[a].clue} ${lab(h, m)}.`;
  const MARKS = lv => lv === '3' || lv === '2';
  const mins = (c, g) => (g === 30 ? c.pick([0, 30, 30]) : g === 5 ? 5 * c.rnd(12) : c.rnd(60));
  const timeFor = (c, g, pre) => { const a = actFor(c, pre), h = c.pick(ACT[a].hours); return { a, h, m: mins(c, g) }; };
  const aClock = (h, m, rim, lv) => `<span style="display:block;width:100%;height:100%">${M.clock(h, m, '#fff', rim, MARKS(lv))}</span>`;
  function near(c, h, m, g) { // likely mistakes: next hour, other minutes, hands read the other way round
    const o = [[nx(h), m], [pv(h), m], [h, (m + (g === 30 ? 30 : g === 5 ? 15 : 10)) % 60], [h, (m + 60 - (g === 30 ? 30 : 5)) % 60]];
    if (m % 5 === 0 && m) o.push([m / 5, (h % 12) * 5]);
    if (g === 1) o.push([h, (m + 1) % 60 === m ? m : (m + 2) % 60]);
    const seen = new Set([tId(h, m)]), out = [];
    c.shuffle(o).forEach(([x, y]) => { if (x >= 1 && x <= 12 && !seen.has(tId(x, y))) { seen.add(tId(x, y)); out.push([x, y]); } });
    return out.slice(0, 2);
  }
  const yoursT = (h, m) => [{ k: 'cd_yours', t: 'Your clock says' }].concat(tP(h, m));
  function pickT(c, g, lv, type) {   // clue with a time; pick the analog clock
    const { a, h, m } = timeFor(c, g, type + ':'), rims = c.shuffle(RIM);
    const opts = [[h, m]].concat(near(c, h, m, g));
    const cards = opts.map(([x, y], i) => ({ id: tId(x, y), label: lab(x, y), ok: i === 0, t: [x, y], hear: [{ k: 'cd_this', t: 'This clock shows' }].concat(tP(x, y)), html: aClock(x, y, rims[i], lv) }));
    const q = clueT(a, h, m).concat([{ k: 'cd_pick_q', t: 'Pick the clock.' }]);
    return { key: type + ':' + a + h + m, type, answer: tId(h, m), cards: c.shuffle(cards), cls: 'cd n3',
      caption: capT(a, h, m) + ' Pick the clock.', prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(a)}</span><span class="cd-digi"><b>${lab(h, m)}</b></span>`,
      right: () => ({ caption: `Yes! This clock shows ${lab(h, m)}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'cd_this', t: 'This clock shows' }].concat(tP(h, m)) }),
      wrong: cd => ({ caption: `Your clock says ${lab(...cd.t)}. ${capT(a, h, m)}`, parts: yoursT(...cd.t).concat(clueT(a, h, m)) }),
      hint2: [SHORT, LONG], hint2Caption: 'The short hand points to the hour. The long hand points to the minutes.', hint2Drop: true,
      hint3: tP(h, m), hint3Caption: `${lab(h, m)}! Can you tap it?` };
  }
  function matchT(c, g, lv, type) {  // analog clock shown, pick the digital time (or the reverse)
    const h = 1 + c.rnd(12), m = mins(c, g), rev = c.rnd(2) === 1, rims = c.shuffle(RIM);
    const opts = [[h, m]].concat(near(c, h, m, g));
    const cards = opts.map(([x, y], i) => ({ id: tId(x, y), label: lab(x, y), ok: i === 0, t: [x, y], hear: (rev ? [{ k: 'cd_this', t: 'This clock shows' }] : []).concat(tP(x, y)),
      html: rev ? aClock(x, y, rims[i], lv) : `<span class="cd-digi card-digi"><b>${lab(x, y)}</b></span>` }));
    const q = [rev ? { k: 'cd_match_q', t: 'Which clock matches?' } : { k: 'cd_read_q', t: 'What time does this clock show?' }];
    return { key: type + ':' + h + m, type, answer: tId(h, m), cards: c.shuffle(cards), cls: 'cd n3' + (rev ? '' : ' cd-read'),
      caption: q[0].t, prompt: intro(c).concat(rev ? q.concat(tP(h, m)) : q), promptShort: rev ? q.concat(tP(h, m)) : q,
      target: rev ? `<span class="cd-digi"><b>${lab(h, m)}</b></span>` : `<span class="qpic cd-qclock">${M.clock(h, m, '#fff', rims[3], MARKS(lv))}</span>`,
      right: () => ({ caption: `Yes! ${lab(h, m)}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(tP(h, m)) }),
      wrong: cd => ({ caption: `That one says ${lab(...cd.t)}. Let's try another one.`, parts: [{ k: 'cd_thatsays', t: 'That one says' }].concat(tP(...cd.t), [{ k: 'fb_try', t: "Let's try another one." }]) }),
      hint2: m ? [SHORT, LONG] : [SHORT], hint2Caption: 'The short hand points to the hour. The long hand points to the minutes.',
      hint3: tP(h, m), hint3Caption: `${lab(h, m)}! Can you tap it?` };
  }
  function setT(c, g, lv, type) {    // CD-AC-002: pick a hand, tap a number to move it; 3rd grade adds one-minute steps
    const { a, h, m } = timeFor(c, g, type + ':'), rim = c.pick(RIM), real = lv !== '1', tol = g === 1 ? 1 : 0;
    let hh = c.pick([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(x => Math.abs(x - h) > 2)), mm = 0, selH = 'hr';
    const m5 = Math.floor(m / 5) || 12;
    const q = clueT(a, h, m).concat([{ k: 'cd_set2', t: 'Set the clock. Tap a hand, then tap a number.' }]);
    const okH = () => hh === h, dM = () => Math.min(Math.abs(mm - m), 60 - Math.abs(mm - m)), okM = () => dM() <= tol;
    const draw = () => {
      const hd = document.querySelector('.cd-hand.hr'), md = document.querySelector('.cd-hand.min');
      if (hd) hd.style.transform = `rotate(${(hh % 12) * 30 + (real ? mm / 2 : 0)}deg)`; if (md) md.style.transform = `rotate(${mm * 6}deg)`;
      document.querySelectorAll('.cd-hsel').forEach(b => b.classList.toggle('on', b.dataset.h === selH));
      const d = document.querySelector('.cd-now'); if (d) d.textContent = lv === '3' ? lab(hh, mm) : '';
    };
    const it = { key: type + ':' + a + h + m, type, cls: 'cd-set-item cd-set2-item',
      get answer() { return 'h' + (okH() ? m5 : h); },
      cards: Array.from({ length: 12 }, (_, i) => ({ id: 'h' + (i + 1), label: String(i + 1) })),
      caption: capT(a, h, m) + ' Set the clock.', prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(a)}</span><span class="cd-digi"><b>${lab(h, m)}</b></span>`,
      board: () => `<div class="cd-setb cd-set2">${A.cd.face({ tap: true, hour: (hh % 12) * 30, minute: 0, rim, marks: MARKS(lv) })}
        <div class="cd-ctl">
          <button type="button" class="cd-hsel on" data-act="k-hsel" data-h="hr" aria-label="Short hand"><svg viewBox="0 0 40 40"><path d="M20 34V14" stroke="#ff5a5f" stroke-width="7" stroke-linecap="round"/></svg><b>short</b></button>
          <button type="button" class="cd-hsel" data-act="k-hsel" data-h="min" aria-label="Long hand"><svg viewBox="0 0 40 40"><path d="M20 36V4" stroke="#4d96ff" stroke-width="4.5" stroke-linecap="round"/></svg><b>long</b></button>
          ${lv === '3' ? '<button type="button" class="cd-step" data-act="k-mstep" data-d="-1" aria-label="One minute back">−1</button><button type="button" class="cd-step" data-act="k-mstep" data-d="1" aria-label="One minute on">+1</button><span class="cd-now">' + lab(hh, 0) + '</span>' : ''}
          <button type="button" class="cd-check" data-act="k-check" aria-label="Check my clock">${LG.kit.api.UI.check || '✓'}</button>
        </div></div>`,
      get hint2() { return [okH() ? LONG : SHORT]; }, get hint2Caption() { return okH() ? 'The long hand points to the minutes.' : 'The short hand points to the hour.'; },
      hint3: tP(h, m), get hint3Caption() { return `Now point the long hand${m % 5 ? ' near' : ' at'} ${m5}.`; },
      onHint(n, api) {
        if (n >= 2) { const e = document.querySelector(okH() ? '.cd-hand.min' : '.cd-hand.hr'); if (e) e.classList.add('cd-glow'); }
        if (n === 3) { hh = h; selH = 'min'; draw(); }   // CD-017: place one hand, the child places the other
      },
      solve: () => ['[data-act="k-hsel"][data-h="hr"]', `[data-act="k-card"][data-id="h${h}"]`, '[data-act="k-hsel"][data-h="min"]', `[data-act="k-card"][data-id="h${m5}"]`]
        .concat(Array(m % 5).fill('[data-act="k-mstep"][data-d="1"]'), ['[data-act="k-check"]']),
      solveWrong: () => ['[data-act="k-check"]'],
      tap(id, api) {
        const e = api.el(id), x = +id.slice(1); if (!e) return;
        if (selH === 'hr') { hh = x; selH = 'min'; } else mm = (x % 12) * 5;
        api.sfx('pop'); draw();
      },
      act(act, t, api) {
        if (act === 'k-hsel') { selH = t.dataset.h; api.sfx('pop'); draw(); return; }
        if (act === 'k-mstep') { mm = (mm + 60 + +t.dataset.d) % 60; if (+t.dataset.d > 0 && mm === 0) hh = nx(hh); if (+t.dataset.d < 0 && mm === 59) hh = pv(hh); api.sfx('pop'); draw(); return; }
        if (act !== 'k-check' || api.K.lock || api.K.done) return;
        if (okH() && okM()) return api.right(t, { caption: `Yes! Your clock says ${lab(h, m)}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(yoursT(h, m)) }, { a: lab(hh, mm) });
        const swapped = m % 5 === 0 && hh === m5 && mm === (h % 12) * 5;
        if (swapped) return api.wrong(t, { caption: 'The hands are swapped. The short hand shows the hour.', parts: [{ k: 'cd_swap2', t: 'The hands are swapped. The short hand shows the hour.' }].concat(clueT(a, h, m)) }, { a: lab(hh, mm), swap: true });
        api.wrong(t, { caption: `Your clock says ${lab(hh, mm)}. ${capT(a, h, m)}`, parts: yoursT(hh, mm).concat(clueT(a, h, m)) }, { a: lab(hh, mm) });
      },
    };
    return it;
  }
  const APM = { am: ['wakeup', 'breakfast'], pm: ['park', 'dinner', 'bath', 'bedtime'] };
  function ampm(c) {   // 2nd: a.m. or p.m. from the activity (day and night pictures)
    const use = fresh(c, APM.am.concat(APM.pm), 'ampm:'), h = c.pick(ACT[use].hours), m = 5 * c.rnd(12);
    const isAM = APM.am.includes(use), q = clueT(use, h, m).concat([{ k: 'cd_ampm_q', t: 'Is it a.m. or p.m.?' }]);
    const cards = [['am', AM, 'sky_morning', 'a.m.'], ['pm', PM, use === 'park' ? 'sky_afternoon' : 'sky_night', 'p.m.']].map(([id, w, sk, t]) => ({ id, label: `${lab(h, m)} ${t}`, ok: (id === 'am') === isAM,
      hear: tP(h, m).concat([w]), html: `<span class="cd-sky">${A.pic(sk)}<b>${lab(h, m)} ${t}</b></span>` }));
    return { key: 'ampm:' + use, type: 'ampm', answer: isAM ? 'am' : 'pm', cards, cls: 'cd n2',
      caption: capT(use, h, m) + ' Is it a.m. or p.m.?', prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic">${actPic(use)}</span><span class="cd-digi"><b>${lab(h, m)}</b></span>`,
      right: () => ({ caption: `Yes! ${ACT[use].fact}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, aFact(use)] }),
      wrong: () => ({ caption: `${ACT[use].fact} Let's try another one.`, parts: [aFact(use), { k: 'fb_try', t: "Let's try another one." }] }),
      hint2: [aFact(use)], hint2Caption: ACT[use].fact, hint3: [isAM ? AM : PM], hint3Caption: `${isAM ? 'a.m.' : 'p.m.'}! Can you tap it?` };
  }
  function quarter(c, lv) {   // 2nd: quarter past, half past, quarter to
    const h = 1 + c.rnd(12), m = c.pick([15, 30, 45]);
    const W3 = { 15: hh => ({ t: `quarter past ${hh}`, p: [{ k: 'cd_qpast', t: 'quarter past' }, num(hh)] }), 30: hh => ({ t: `half past ${hh}`, p: [{ k: 'cd_halfpast', t: 'half past' }, num(hh)] }), 45: hh => ({ t: `quarter to ${nx(hh)}`, p: [{ k: 'cd_qto', t: 'quarter to' }, num(nx(hh))] }) };
    const opts = [[m, h]].concat(c.shuffle([[15, h], [30, h], [45, h], [45, pv(h)], [15, nx(h)]].filter(([y, x]) => !(y === m && x === h))).slice(0, 2));
    const cards = opts.map(([y, x], i) => { const w = W3[y](x); return { id: tId(x, y), label: w.t, ok: i === 0, w, hear: w.p, html: `<span class="cd-words"><b>${w.t}</b></span>` }; });
    const ans = W3[m](h), q = [{ k: 'cd_read_q', t: 'What time does this clock show?' }];
    return { key: 'qt:' + h + m, type: 'quarter', answer: tId(h, m), cards: c.shuffle(cards), cls: 'cd n3 cd-read',
      caption: q[0].t, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic cd-qclock">${M.clock(h, m, '#fff', c.pick(RIM), true)}</span>`,
      right: () => ({ caption: `Yes! ${ans.t}. That is ${lab(h, m)}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(ans.p, tP(h, m)) }),
      wrong: cd => ({ caption: `That one says ${cd.w.t}. Let's try another one.`, parts: [{ k: 'cd_thatsays', t: 'That one says' }].concat(cd.w.p, [{ k: 'fb_try', t: "Let's try another one." }]) }),
      hint2: [LONG], hint2Caption: 'The long hand points to the minutes.', hint3: ans.p, hint3Caption: `${ans.t}! Can you tap it?` };
  }
  function elapsed(c) {   // 3rd: start time + minutes = end time, with a number-line strip
    const h = 1 + c.rnd(11), m = 5 * c.rnd(12), cross = c.rnd(2) === 1;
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
    return { key: 'el3:' + h + m + d, type: 'elapsed', answer: tId(eh, em), cards: c.shuffle(cards), cls: 'cd n3 cd-read cd-el',
      caption: `It starts at ${lab(h, m)}. It lasts ${d} minutes. When does it end?`, prompt: intro(c).concat(q), promptShort: q,
      target: `<span class="qpic cd-qclock">${M.clock(h, m, '#fff', c.pick(RIM), true)}</span><span class="cd-elq"><b>${lab(h, m)}</b><b>+ ${d} min</b></span>`,
      board: it => `<div class="cd-elb">${strip}<div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`,
      onHint(n) { if (n >= 2) { const s = document.querySelector('.cd-strip'); if (s) s.classList.add('show'); } },
      right: () => ({ caption: `Yes! It ends at ${lab(eh, em)}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(tP(eh, em)) }),
      wrong: cd => ({ caption: `That one says ${lab(...cd.t)}. Count on ${d} minutes from ${lab(h, m)}.`, parts: [{ k: 'cd_thatsays', t: 'That one says' }].concat(tP(...cd.t), [{ k: 'fb_try', t: "Let's try another one." }]) }),
      hint2: q.slice(0, -1), hint2Caption: `Count on ${d} minutes from ${lab(h, m)}. Use the number line.`, hint3: tP(eh, em), hint3Caption: `${lab(eh, em)}! Can you tap it?` };
  }

  LG.kit.register({
    id: 'cd', total: lv => (lv === 'B' ? 6 : 7),
    skills: {
      B: [{ id: 'tod', label: 'Morning, afternoon, evening, night' }, { id: 'order', label: 'First, next, last' }, { id: 'face', label: 'Numbers on the clock' }],
      K: [{ id: 'hour', label: "Read o'clock times" }, { id: 'beforeafter', label: 'Earlier, later, one hour before and after' }, { id: 'setHour', label: "Set o'clock times" }],
      1: [{ id: 'half', label: 'Hour and half hour' }, { id: 'matchHalf', label: 'Match analog and digital' }, { id: 'setHalf', label: 'Set the clock to the half hour' }],
      2: [{ id: 'five', label: 'Five-minute times' }, { id: 'ampm', label: 'a.m. and p.m.' }, { id: 'quarter', label: 'Quarter past and quarter to' }, { id: 'set5', label: 'Set five-minute times' }],
      3: [{ id: 'minute', label: 'Time to the minute' }, { id: 'elapsed', label: 'Elapsed time' }, { id: 'setmin', label: 'Set the clock to the minute' }],
    },
    how: lv => (lv === 'B' ? [{ k: 'cd_how_b', t: 'Listen to the clue, and tap the answer.' }] : [{ k: 'cd_how', t: 'Look at the little hand and the long hand. Tap the clock that shows the time.' }]),
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    make(lv, c) {
      const sk = c.skill || c.pick(LG.kit.games.cd.skills[lv]).id, r2 = () => c.rnd(2) === 0;
      const F = {
        tod: () => (r2() ? when(c) : sky(c)), order: () => order(c), face: () => numItem(c),
        hour: () => (r2() ? pickClock(c) : readClock(c)), beforeafter: () => (r2() ? earlier(c) : hourAround(c)), setHour: () => setClock(c),
        half: () => pickT(c, 30, lv, 'half'), matchHalf: () => matchT(c, 30, lv, 'matchHalf'), setHalf: () => setT(c, 30, lv, 'setHalf'),
        five: () => (r2() ? pickT(c, 5, lv, 'five') : matchT(c, 5, lv, 'five')), ampm: () => ampm(c), quarter: () => quarter(c, lv), set5: () => setT(c, 5, lv, 'set5'),
        minute: () => (r2() ? pickT(c, 1, lv, 'minute') : matchT(c, 1, lv, 'minute')), elapsed: () => elapsed(c), setmin: () => setT(c, 1, lv, 'setmin'),
      };
      const it = F[sk](); it.skill = sk; return it;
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

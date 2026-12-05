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

  LG.kit.register({
    id: 'cd', total: lv => (lv === 'K' ? 7 : 6),
    how: lv => (lv === 'K' ? [{ k: 'cd_how', t: 'Look at the little hand and the long hand. Tap the clock that shows the time.' }] : [{ k: 'cd_how_b', t: 'Listen to the clue, and tap the answer.' }]),
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    round(K) { K.plan = K.level === 'K' ? ['pick'].concat(K.game.shuffle(['set', 'set', 'pick', 'read', 'earlier', 'around'])) : ['when'].concat(K.game.shuffle(['sky', 'order', 'num', 'order', 'num'])); },
    make(lv, c) {
      const plan = (c.round && c.round.plan) || [], t = plan[c.idx] || c.pick(lv === 'K' ? ['pick', 'set', 'read', 'earlier', 'around'] : ['when', 'sky', 'order', 'num']);
      const it = ({ when, sky, order, num: numItem, pick: pickClock, set: setClock, read: readClock, earlier, around: hourAround })[t](c);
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

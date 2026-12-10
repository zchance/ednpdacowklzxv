/* Make Ten (Requirements Spec v1.0, 5.3).
   Beginner (MT-008): make 5 on a five-frame or a hand of fingers (0 and 5, 5 and 0 included), groups up to 5 at a glance, a face-up
     pair match for 5, early make 10, and "how many are hiding?" with five dots and a cup.
   Kindergarten (MT-009): every pair that makes 10 (0 and 10 through 10 and 0), breaking a number into two parts in two ways,
     teen numbers as a full ten-frame and some ones, a face-up pair match for 10 (MT-005), and "how many are hiding?" with ten.
   How she answers a frame question (MT-002): she taps the empty boxes to put a blue counter in each and presses the green check;
     Ollie then says the bond and the missing number appears in the number-bond picture beside the frame. Number cards are used
     instead on fingers questions and when the kit asks for an easier question (c.easy).
   The finger tool (MT-003) is the hand on a fingers question (and a small hand under an easier frame question): the question's
     fingers are already up, she taps the others up and Ollie counts them. Finger taps are thinking, not answers: they are never logged.
   The pair match is played face up at both levels: every card can be seen, so a pair that does not make the total is a real miss.
     (The old face-down memory version logged every unlucky flip as a wrong answer.)
   1st grade (MT-010): number bonds within 20, fact families, make-ten strategy, missing numbers in any position.
   2nd grade (MT-011): quick recall within 20, make 100 with tens, make the next ten, bonds to 100 with tens and ones.
   3rd grade (MT-012): multiplication/division fact families within 100, missing factors, division facts, bonds to 1,000.
   Fact-family questions show the number bond (whole on top, two parts below) with the asked-for number left empty.
   The fact-family house (MT-006): about one question in three of "Fact families" (1st), "Quick recall within 20" and "Make 100 with
     tens" (2nd) and "Multiplication and division families" (3rd), never two running and never the first of a round. The three numbers
     sit in the roof; inside are the family's facts (four, or two for a double such as 4, 4, 8), each with one empty box that is not
     always the result. She fills them one at a time from number tiles and each tile is checked as it is placed. The whole house is
     ONE scored question (MT-015): a wrong tile is a miss, and it is first-try only when every fact went in with no wrong tile and no hint.
     Hints work on the fact she is on: 1 the fact again, slowly; 2 a clue (the number bond appears, or the array's rows light up, a
     tile that is not in the roof goes away, "the same three numbers go in every fact"); 3 the model (the number shows faintly in the
     box, Ollie says the fact, the tile glows) and she places it herself. Each new fact starts the ladder again; the house stays hinted.
   Arrays and equal groups (MT-012): arraySVG draws rows of dots with every row on its own band, groupsSVG draws rings of dots; neither
     prints a numeral. The 3rd-grade house has its array inside; "Multiplication and division families" and "Missing factors"
     questions show an array beside the equation, "Division facts" show equal groups. The clue lights the rows (or rings) up.
   The warm-up check (c.check): only one-answer number-card questions, and answering changes nothing on screen; no house, no pair
     match, no frame to fill, and "two parts" becomes "3 and what number make 8?".
   Every question carries desc: a short plain phrase for the grown-up report ("7 and ? make 10", "Fact family 3, 7, 10").
   Not built yet: a hundred chart (MT-011).
   Every level is a short list of skills (LVL-001); the kit asks for the skill she needs next (c.skill) and eases off when c.easy. */
(function (LG) {
  const A = LG.art, M = A.more;
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const num = n => ({ k: 'num_' + n, t: W[n][0].toUpperCase() + W[n].slice(1) + '.' });
  const AND = { k: 'mt_and', t: 'and' }, MAKE = { k: 'mt_makes', t: 'make' }, YES = { k: 'fb_yes', t: 'Yes!' }, TRY = { k: 'fb_try', t: "Let's try another one." };
  const QMORE = { 5: { k: 'mt_q5', t: 'How many more make five?' }, 10: { k: 'mt_q10', t: 'How many more make ten?' } };
  const EMPTY = { k: 'mt_empty', t: 'Count the empty boxes.' }, UNDER = { k: 'mt_under', t: "Look, there are still empty spaces. Let's fix it." }, OVER = { k: 'mt_over', t: "Look, some don't fit. That's more than we need. Let's fix it." };
  const FIXIT = { k: 'mt_fixit', t: "Let's fix it." }, COUNTDOTS = { k: 'mt_countdots', t: "Let's count the dots." };
  /* lines with no recording yet (tools/new-clips/mt.json): the device voice says them */
  const FILL = { k: 'new_mt_fill', t: 'Put one in every empty box. Then tap the green check.' };
  const FDOWN = { k: 'new_mt_fdown', t: 'Count the fingers that are down.' };
  const HLEAD = { k: 'new_mt_hide_lead', t: 'dots. Some are hiding under the cup.' }, HQ = { k: 'new_mt_hide_q', t: 'How many are hiding?' }, HSEE = { k: 'new_mt_hide_see', t: 'That is how many you can see.' };
  const SAME = { k: 'new_mt_same', t: 'The same three numbers go in every fact.' };
  const ROWS = { k: 'new_mt_rows', t: 'Count the rows. Count how many in each row.' }, GROUPS = { k: 'new_mt_groups', t: 'Count the groups. Count how many in each group.' };
  const FAM = { k: 'mt_fam', t: 'Think about the number family.' }, WHAT = { k: 'nw_what', t: 'what number' };
  const nump = n => (n <= 20 ? [num(n)] : LG.kit.numParts(n));
  const count = n => Array.from({ length: n }, (_, i) => num(i + 1));
  const bond = (a, b, t) => (t === 5 || t === 10 ? [num(a), AND, num(b), { k: 'mt_make_' + t, t: `make ${W[t]}!` }] : [num(a), AND, num(b), MAKE, num(t)]);
  const numCard = (n, dots) => ({ id: 'n' + n, label: String(n), hear: nump(n), html: `<span class="num"><b>${n}</b>${dots ? M.dots(n, '#4d96ff') : ''}</span>` });
  const qs = sel => document.querySelector(sel);
  const onScreen = it => { const K = LG.kit.state; return !!(K && K.item === it); };
  const unglow = () => document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
  /* A value whose question was not asked lately. When every one has been (a pool of 5 or 6 in a round of 6), never the last one or two again. */
  const fresh = (c, arr, pre) => {
    const r = c.recent || [], last = r[r.length - 1], prev = r[r.length - 2];
    let f = arr.filter(x => !r.includes(pre + x));
    if (!f.length) f = arr.filter(x => pre + x !== last && pre + x !== prev);
    if (!f.length) f = arr.filter(x => pre + x !== last);
    return c.pick(f.length ? f : arr);
  };

  /* ---------- drawings ---------- */
  /* Number bond: the whole on top, its two parts below. A part passed as null is drawn empty (that is the one being asked for). */
  function bondSVG(w, a, b, o) {
    o = o || {};
    const node = (cx, cy, r, v, cls) => {
      const s = v == null ? '' : String(v), fs = s.length > 2 ? 13 : s.length > 1 ? 18 : 22;
      return `<g class="mt-bn ${cls}${v == null ? ' empty' : ''}${o.pop === cls ? ' new' : ''}"><circle cx="${cx}" cy="${cy}" r="${r}"/>${v == null ? '' : `<text class="ns" x="${cx}" y="${cy + fs * 0.36}" text-anchor="middle" font-size="${fs}" font-weight="700" font-family="Kid Reader,sans-serif">${s}</text>`}</g>`;
    };
    return A.mk(`<path class="mt-bl" d="M50 22L24 64M50 22L76 64" fill="none"/>${node(50, 22, 19, w, 'whole')}${node(24, 64, 17, a, 'pa')}${node(76, 64, 17, b, 'pb')}${o.op ? `<text class="ns mt-bop" x="50" y="70" text-anchor="middle" font-size="15" font-weight="700" font-family="Kid Reader,sans-serif">${o.op}</text>` : ''}`, '0 0 100 84', 'art mt-bond');
  }
  /* A five- or ten-frame she can fill: the first f boxes hold red counters, each other box is a button that takes a blue one. */
  function buildFrame(size, f, put) {
    const cell = 38, gap = size === 10 ? 8 : 0, rows = size / 5; let s = '';
    for (let i = 0; i < size; i++) {
      const x = 4 + (i % 5) * cell, y = 4 + Math.floor(i / 5) * (cell + gap), box = `<rect x="${x}" y="${y}" width="36" height="36" rx="5" fill="#fff"/>`;
      if (i < f) s += box + `<circle cx="${x + 18}" cy="${y + 18}" r="12" fill="#ff5a5f"/>`;
      else s += `<g class="mt-box${put.includes(i) ? ' on' : ''}" role="button" tabindex="0" data-act="k-card" data-id="b${i}" aria-label="box">${box}<circle class="mt-ctr" cx="${x + 18}" cy="${y + 18}" r="12" fill="#4d96ff"/></g>`;
    }
    return A.mk(s, `0 0 ${8 + 5 * cell - 2} ${8 + rows * cell + (rows - 1) * gap - 2}`, 'art frame-art');
  }
  /* "How many are hiding?": the dots she can see sit where they would in a frame (the boxes only show at the clue), the rest are under the cup. */
  function hideSVG(total, v, st) {
    const rows = total / 5, top = total === 5 ? 58 : 32, H = top + rows * 38 + 6, base = H - 4, cx = 250, h = total - v, hr = Math.ceil(h / 5); let s = '';
    for (let i = 0; i < total; i++) {
      const x = 4 + (i % 5) * 38, y = top + Math.floor(i / 5) * 38;
      s += `<rect class="mt-hbox${i >= v ? ' e' : ''}" x="${x}" y="${y}" width="36" height="36" rx="5" fill="#fff"/>`;
      if (i < v) s += `<circle cx="${x + 18}" cy="${y + 18}" r="12" fill="#ff5a5f"/>`;
    }
    if (st.lift) for (let j = 0; j < h; j++) { const r = Math.floor(j / 5), n = Math.min(5, h - r * 5); s += `<circle class="fill-in" style="--i:${j}" cx="${cx + ((j % 5) - (n - 1) / 2) * 17}" cy="${base - 10 - (hr - 1 - r) * 17}" r="7.5" fill="#4d96ff"/>`; }
    s += `<g class="mt-cup${st.lift ? ' up' : ''}"><path d="M${cx - 46} ${base}L${cx - 33} ${base - 62}h66L${cx + 46} ${base}z" fill="#b79bff"/><path class="ns" d="M${cx - 43.5} ${base - 12}h87l2.5 12h-92z" fill="#9a7df0"/><text class="ns" x="${cx}" y="${base - 22}" text-anchor="middle" font-size="30" font-weight="700" fill="#fff" font-family="Kid Reader,sans-serif">?</text></g>`;
    return A.mk(s, `0 0 300 ${H}`, 'art mt-hidesvg' + (st.clue ? ' clue' : ''));
  }
  /* An array (MT-012): r rows of c dots. Every row sits on its own band, so the rows read as groups; the clue lights the bands up
     (o.hi). Small arrays are drawn on a canvas of at least 4 by 5 so their dots are not huge. Nothing here is a numeral. */
  function arraySVG(r, c, o) {
    o = o || {};
    const P = 12, RH = 14, w = c * P + 8, h = r * RH, W = Math.max(c, 5) * P + 8, H = Math.max(r, 4) * RH + 2, x0 = (W - w) / 2, y0 = (H - h) / 2; let s = '';
    for (let i = 0; i < r; i++) {
      const y = y0 + i * RH + 1;
      s += `<g class="mt-arow"><rect class="mt-aband" x="${x0 + 1}" y="${y}" width="${w - 2}" height="12" rx="6"/>`;
      for (let j = 0; j < c; j++) s += `<circle cx="${x0 + 10 + j * P}" cy="${y + 6}" r="4.2"/>`;
      s += '</g>';
    }
    return A.mk(s, `0 0 ${W} ${H}`, 'mt-arr mt-array' + (o.hi ? ' hi' : ''));
  }
  /* Equal groups (MT-012): n rings with m dots in each */
  function groupsSVG(n, m, o) {
    o = o || {};
    const per = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / per), S = 46, k = Math.ceil(Math.sqrt(m)), kr = Math.ceil(m / k), d = k > 2 ? 10 : 11; let s = '';
    for (let g = 0; g < n; g++) {
      const row = Math.floor(g / per), inRow = row === rows - 1 ? n - row * per : per, cx = 2 + (per * S) / 2 + ((g % per) - (inRow - 1) / 2) * S, cy = 2 + row * S + S / 2;
      s += `<g class="mt-arow"><rect class="mt-aband mt-ring" x="${cx - 20}" y="${cy - 20}" width="40" height="40" rx="20"/>`;
      for (let j = 0; j < m; j++) { const rr = Math.floor(j / k), cnt = rr === kr - 1 ? m - rr * k : k; s += `<circle cx="${cx + ((j % k) - (cnt - 1) / 2) * d}" cy="${cy + (rr - (kr - 1) / 2) * d}" r="3.7"/>`; }
      s += '</g>';
    }
    return A.mk(s, `0 0 ${per * S + 4} ${rows * S + 4}`, 'mt-arr mt-groups' + (o.hi ? ' hi' : ''));
  }
  /* Dots for "at a glance": in a row, or the way they sit on a dice */
  const DICE = { 1: [[50, 32]], 2: [[30, 14], [70, 50]], 3: [[26, 12], [50, 32], [74, 52]], 4: [[30, 14], [70, 14], [30, 50], [70, 50]], 5: [[28, 12], [72, 12], [50, 32], [28, 52], [72, 52]] };
  const pips = (n, dice, fill) => (dice ? A.mk(DICE[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${fill}"/>`).join(''), '0 0 100 64', 'art dots-art') : M.dots(n, fill, 100, 44));

  /* ---------- the finger tool (MT-003) ---------- */
  /* it.f fingers are up to start with (the question's part). She taps a finger that is down to put it up (drawn blue) and a blue one to
     put it down again; the number beside the hands is how many SHE put up, and Ollie says it. Nothing here is an answer or is logged. */
  function toolHTML(it) {
    const up = it.f + it.add;
    const hands = A.mt.hand(Math.min(up, 5), { tap: true, base: 0 }) + (it.size === 10 ? A.mt.hand(Math.max(0, up - 5), { tap: true, base: 5, flip: true }) : '');
    return `<div class="mt-hands tool">${hands.replace(/class="mt-finger on"([^>]*data-i="(\d+)")/g, (m, rest, i) => (+i >= it.f ? `class="mt-finger on mt-add"${rest}` : m))}<b class="mt-fcount" aria-label="fingers put up">${it.add}</b>${it.over ? `<span class="mt-extra">+${it.over}</span>` : ''}</div>`;
  }
  function drawTool(it) { const e = qs('.mt-hands.tool'); if (e && onScreen(it)) e.outerHTML = toolHTML(it); }
  function fingerTap(it, el, api) {
    const K = api.K; if (!K || K.lock || K.done) return;
    const on = el.classList.contains('on'), i = +el.getAttribute('data-i');
    if (on && (i < it.f || !it.add)) { api.sfx('soft'); return; }   // the question's own fingers stay up
    if (!on && it.f + it.add >= it.size) return;
    it.add += on ? -1 : 1; it.over = 0;
    drawTool(it); api.sfx('pop'); api.clearIdle();
    api.say([num(it.add)]).then(ok => { if (ok && api.live()) api.armIdle(); });
  }

  /* MT-014: at Kindergarten, prefer the pairs to 10 with the fewest first-try wins so every pair gets practice. */
  function weakPair(c) {
    const ft = {}, all = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; all.forEach(f => { ft[f] = 0; });
    (c.history || []).forEach(i => { const m = /^m10:(\d+)$/.exec(i.q || ''); if (m && i.ft && i.l === 'K') ft[+m[1]]++; });
    const min = Math.min(...Object.values(ft)), pool = all.filter(f => ft[f] <= min + 1 && !(c.recent || []).includes('m10:' + f));
    return pool.length ? c.pick(pool) : fresh(c, all, 'm10:');
  }

  /* ---- how many more (frame or fingers) ---- */
  function more(lv, c, size) {
    const K = lv === 'K', easy = !!c.easy, chk = !!c.check, pre = `m${size}:`;
    let pool = size === 5 ? (easy ? [2, 3, 4] : [0, 1, 2, 3, 4, 5]) : easy ? [6, 7, 8, 9] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
    if (!easy && c.idx === 0) pool = pool.filter(x => x > 0 && x < size);   // a round does not open on a zero question
    const f = K && !easy ? weakPair(c) : fresh(c, pool, pre), a = size - f;
    const fingers = !K && c.rnd(2) === 0, build = !easy && !fingers && !chk;   // Beginner: "3 fingers up, how many more to make 5?"; a warm-up check always uses number cards
    const q = QMORE[size], lead = fingers ? [num(f), f === 1 ? { k: 'mt_finger_up', t: 'finger up.' } : { k: 'mt_fingers_up', t: 'fingers up.' }] : [];
    const yes = () => ({ caption: `Yes! ${f} and ${a} make ${size}!`, parts: [YES].concat(bond(f, a, size)) });
    const it = { key: pre + f, type: 'more', form: build ? 'build' : fingers ? 'fingers' : 'pick', size, f, a, add: 0, over: 0, fill: 0, tok: 0, put: [],
      desc: `${f} and ? make ${size}${fingers ? ' (fingers)' : ''}`,
      caption: `${fingers ? f + (f === 1 ? ' finger' : ' fingers') + ' up. ' : ''}How many more make ${size}?`,
      prompt: lead.concat([q]), promptShort: lead.concat([q]), hint1: lead.concat([q]),
      target: `<span class="mtf mt-bondq">${bondSVG(size, f, null)}</span>` };
    const fillBond = () => { const e = qs('.k-q .mt-bondq'); if (e && onScreen(it)) e.innerHTML = bondSVG(size, f, a, { pop: 'pb' }); };

    if (build) {
      /* She makes the answer: a blue counter in every empty box, then the check. Ollie counts each one as it goes in. */
      const nextEl = () => qs('.mt-build .mt-box:not(.on)') || qs('.mt-check');
      const state = () => { const e = qs('.mt-build'); if (e) { e.classList.toggle('clue', !!it.clue); e.classList.toggle('model', !!it.model); } };
      return Object.assign(it, { answer: 'check', cls: 'mt mt-buildq mt' + size, how: a ? [FILL] : [],
        extraKeys: ['fb_yes', 'mt_under', 'mt_and', 'mt_make_' + size].concat(Array.from({ length: size + 1 }, (_, i) => 'num_' + i)),
        board: () => `<div class="mt-board mt-buildb"><div class="mt-stage mt-build${it.clue ? ' clue' : ''}${it.model ? ' model' : ''}">${buildFrame(size, f, it.put)}</div>
          <button class="btn huge mt-check" data-act="k-card" data-id="check" aria-label="Check" style="--c:#3fc46a;--cd:#25963f">${LG.kit.api.UI.check}</button></div>`,
        demoEl: nextEl, hintEl: nextEl,
        hint2Replace: [EMPTY], hint2Caption: 'Count the empty boxes.',
        onHint(step) { if (step === 2) it.clue = true; if (step === 3) it.model = true; state(); },
        /* the model: faint counters show where they go and Ollie counts them; she then puts them in herself and hears the bond.
           (The bond is not said straight after the count: "one, two, three and two make five" sounds like counting to three.) */
        hint3Replace: a ? count(a).concat([FILL]) : null, hint3: a ? null : bond(f, a, size),
        hint3Caption: a ? `${a} more: ${f} and ${a} make ${size}. Fill the empty boxes, then tap the check.` : `No empty boxes: ${f} and 0 make ${size}. Can you tap the check?`,
        tap(id, api) {
          if (id === 'check') {
            const n = it.put.length, e = api.el('check');
            if (n === a) { it.done = true; fillBond(); return api.right(e, yes()); }
            return api.wrong(e, { caption: "There are still empty boxes. Let's fix it.", parts: [UNDER] }, { pic: 'put' + n });
          }
          const i = +String(id).slice(1), e = api.el(id); if (!e || !(i >= f && i < size)) return;
          const k = it.put.indexOf(i); if (k < 0) it.put.push(i); else it.put.splice(k, 1);
          e.classList.toggle('on', k < 0); api.sfx('pop');
          if (it.model) { unglow(); const t = nextEl(); if (t) t.classList.add('glow', 'arrow'); }
          api.say(it.put.length ? [num(it.put.length)] : []).then(ok => { if (ok && api.live()) api.armIdle(); });
        } });
    }

    /* Number cards (fingers questions, and the easier form): a wrong number is shown on the frame or the hand so she sees over or under (MT-016). */
    const near = []; for (let d = 1; d <= 3; d++) { if (a - d >= 0) near.push(a - d); if (a + d <= size) near.push(a + d); }
    const far = near.filter(x => Math.abs(x - a) >= 2);
    const wr = easy ? [c.pick(far.length ? far : near)] : c.shuffle(near.slice(0, 4)).slice(0, 2);
    const cards = c.shuffle([a].concat(wr)).map(n => Object.assign(numCard(n, !K || easy), { ok: n === a }));
    /* The blue fill is put back after a moment; any later change (a right answer, the model) cancels that, so "Yes!" never empties the frame. */
    const show = add => { it.fill = add; it.tok++; const e = qs('.mt-stage.mt-fr'); if (e && onScreen(it)) e.innerHTML = A.mt.frameOver(size, f, add); };
    const hand = n => { it.add = Math.min(n, a); it.over = Math.max(0, n - a); drawTool(it); };
    return Object.assign(it, { answer: 'n' + a, cards, cls: `n${cards.length} mt mt-pick mt${size}${fingers ? ' mt-fing' : ''}`,
      how: fingers ? [] : [{ k: 'mt_how', t: 'Look at the boxes. How many more to fill them all up? Tap the number.' }],
      board: () => `<div class="mt-board">${fingers ? toolHTML(it) : `<div class="mt-stage mt-fr">${A.mt.frameOver(size, f, it.fill)}</div>`}<div class="cards">${cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>${fingers ? '' : toolHTML(it)}</div>`,
      right: () => { it.done = true; if (!chk) { if (fingers) hand(a); else show(a); fillBond(); } return yes(); },
      wrong: card => {
        const n = +card.id.slice(1);
        if (chk) return { caption: "Let's try another one.", parts: [TRY] };   // a warm-up check shows nothing about right or wrong
        if (fingers) { hand(n); return { caption: `${f} and ${n} make ${f + n}. Let's fix it.`, parts: [num(f), AND, num(n), MAKE, num(f + n), FIXIT] }; }
        show(n); const tok = it.tok; setTimeout(() => { if (it.tok === tok) show(0); }, 2600);
        return n > a ? { caption: `${f} and ${n} is more than ${size}. Let's fix it.`, parts: [OVER] } : { caption: "There are still empty spaces. Let's fix it.", parts: [UNDER] };
      },
      hint2Replace: [fingers ? FDOWN : EMPTY], hint2Caption: fingers ? 'Count the fingers that are down.' : 'Count the empty boxes.',
      onHint(step) {
        if (step === 2 && !fingers) { show(0); document.querySelectorAll('.mt-stage.mt-fr rect').forEach((r, i) => { if (i >= f) r.classList.add('mt-emptyglow'); }); }
        if (step === 3) { if (fingers) hand(a); else show(a); }
      },
      hint3: a ? count(a) : bond(f, a, size), hint3Caption: `${a}! ${f} and ${a} make ${size}. Can you tap it?`,
      act(act, el, api) { if (act === 'mt-finger') fingerTap(it, el, api); } });
  }

  /* ---- at a glance (Beginner): how many dots, up to 5 ---- */
  function glance(lv, c) {
    const easy = !!c.easy, n = fresh(c, easy ? [1, 2, 3] : [1, 2, 3, 4, 5], 'g:');
    const others = [1, 2, 3, 4, 5].filter(x => x !== n), far = others.filter(x => Math.abs(x - n) >= 2);
    const cards = c.shuffle([n].concat(easy ? [c.pick(far)] : c.shuffle(others).slice(0, 2))).map(x => Object.assign(numCard(x, false), { ok: x === n }));
    const q = { k: 'mt_glance_q', t: 'How many dots?' };
    return { key: 'g:' + n, type: 'glance', answer: 'n' + n, cards, cls: `n${cards.length} mt mt-glance`, desc: `How many dots (${n})`,
      caption: 'How many dots?', prompt: [q], promptShort: [q],
      target: `<span class="mtf mt-dice">${pips(n, c.rnd(2), c.pick(['#ff5a5f', '#4d96ff', '#3fc46a', '#ff9f43']))}</span>`,
      right: () => ({ caption: `Yes! ${n}!`, parts: [YES, num(n)] }),
      wrong: cd => ({ caption: `That is ${cd.id.slice(1)}. Let's count the dots.`, parts: [num(+cd.id.slice(1)), COUNTDOTS] }),
      /* the clue: the dots light up one after another so she can count along; the number is only said at the model */
      hint2Replace: [COUNTDOTS], hint2Caption: "Let's count the dots.",
      onHint(step) { if (step >= 2) { const e = qs('.k-q .mt-dice'); if (e) { e.classList.remove('count'); void e.offsetWidth; e.classList.add('count'); } } },
      hint3: count(n), hint3Caption: `${n}! Can you tap it?` };
  }

  /* ---- pair match (MT-005), face up: tap two cards that make the total ---- */
  function pairs(lv, c, t) {
    const easy = !!c.easy;
    const firsts = (t === 5 ? (easy ? [1, 2] : [0, 1, 2]) : c.shuffle(easy ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5]).slice(0, easy ? 2 : 3)).sort((x, y) => x - y);
    const deck = c.shuffle(firsts.flatMap(x => [{ v: x }, { v: t - x }])).map((d, i) => Object.assign(d, { id: 'k' + i }));
    const q = { k: 'mt_pair_q' + t, t: `Find two cards that make ${W[t]}.` };
    const cardEl = d => d && qs(`[data-act="k-card"][data-id="${d.id}"]`);
    const partner = d => deck.find(x => x.id !== d.id && !it.matched.includes(x.id) && x.v + d.v === t);
    const it = { key: `p${t}:` + firsts.join(','), type: 'pairs', t, deck, sel: null, matched: [], answer: null, cls: 'mt mt-pairs', desc: `Find the pairs that make ${t}`,
      cards: deck.map(d => ({ id: d.id, label: String(d.v) })),
      caption: `Find two cards that make ${t}.`, prompt: [q], promptShort: [q],
      target: `<span class="mtf mt-goal"><b>${t}</b></span>`,
      extraKeys: ['mt_makes', 'mt_and', 'mt_flipback', 'mt_allpairs', 'mt_make_' + t].concat(Array.from({ length: 2 * t + 1 }, (_, i) => 'num_' + i)),
      board: () => `<div class="cards mt-deck${deck.length === 4 ? ' mt-deck4' : ''}">${deck.map(d => `<div class="card mt-pc up${it.matched.includes(d.id) ? ' found' : it.sel === d.id ? ' sel' : ''}" role="button" tabindex="0" data-act="k-card" data-id="${d.id}" aria-label="${d.v}">
          <span class="pic"><span class="mt-face"><b>${d.v}</b>${M.dots(d.v, '#4d96ff', 100, 44)}</span></span><span class="fnd">${A.star('#ffd93d')}</span></div>`).join('')}</div>`,
      /* the clue, once a card is chosen: "Three. How many more make ten?" */
      get hint2Replace() { const d = deck.find(x => x.id === it.sel); return d ? [num(d.v), QMORE[t]] : null; },
      get hint2Caption() { const d = deck.find(x => x.id === it.sel); return d ? `${d.v} and how many more make ${t}?` : null; },
      hint3: [],
      hintEl: () => { const s = deck.find(x => x.id === it.sel); return cardEl(s ? partner(s) : deck.find(x => !it.matched.includes(x.id))); },
      onHint(step) { if (step === 3) it.model = true; },
      demoEl: () => cardEl(deck.find(d => d.v > 0) || deck[0]),
      tap(id, api) {
        const d = deck.find(x => x.id === id), e = api.el(id); if (!d || !e || it.matched.includes(id)) return;
        if (it.sel === id) { it.sel = null; e.classList.remove('sel'); api.sfx('soft'); api.armIdle(); return; }   // changed her mind: not an answer
        api.sfx('pop');
        if (it.sel == null) {
          it.sel = id; e.classList.add('sel');
          if (it.model) { unglow(); const pe = cardEl(partner(d)); if (pe) pe.classList.add('glow', 'arrow'); }   // the model shows the whole pair
          api.say([num(d.v)]).then(ok => { if (ok && api.live()) api.armIdle(); }); return;
        }
        const o = deck.find(x => x.id === it.sel), oe = api.el(o.id), sum = o.v + d.v; it.sel = null; unglow();
        if (sum === t) {
          it.matched.push(o.id, d.id); it.model = false;
          [oe, e].forEach(x => { if (x) { x.classList.add('found'); x.classList.remove('sel'); } });
          if (it.matched.length === deck.length) { api.right(e, { caption: `You found all the pairs that make ${t}!`, parts: bond(o.v, d.v, t).concat([{ k: 'mt_allpairs', t: 'You found all the pairs!' }]) }); return; }
          api.sfx('ok'); api.say(bond(o.v, d.v, t)).then(ok => { if (ok && api.live()) api.armIdle(); });
        } else {
          /* Both cards were in plain view, so this is a real miss (scored once per question by the kit). */
          e.classList.add('sel');
          api.wrong(e, { caption: `${o.v} and ${d.v} make ${sum}. Let's look again.`, parts: [num(o.v), AND, num(d.v), MAKE, num(sum), { k: 'mt_flipback', t: "Let's look again." }] }, { pic: o.v + '+' + d.v });
          setTimeout(() => { [oe, e].forEach(x => { if (x) x.classList.remove('sel'); }); }, 1600);
        }
      },
    };
    return it;
  }

  /* ---- break apart (Kindergarten): show n as two parts, find two ways ---- */
  function apart(lv, c) {
    const easy = !!c.easy, n = fresh(c, easy ? [4, 5, 6] : [4, 5, 6, 7, 8, 9, 10], 'ap:');
    const ways = c.shuffle(Array.from({ length: n - 1 }, (_, i) => [i + 1, n - i - 1]).filter(([x, y]) => x >= y)).slice(0, 2);
    const bad = [];   // easier: the wrong cards are off by 2 or 3, not by 1
    for (let g = 0; bad.length < 2 && g < 400; g++) { const x = 1 + c.rnd(n), y = n - x + (easy ? 2 + c.rnd(2) : 1) * (c.rnd(2) ? 1 : -1); if (y >= 1 && y <= 10 && !bad.some(b => b[0] === x && b[1] === y)) bad.push([x, y]); }
    while (bad.length < 2) bad.push([n, bad.length + 1]);
    const opts = c.shuffle(ways.map(w => ({ w, ok: true })).concat(bad.map(w => ({ w, ok: false }))));
    const cards = opts.map((o, i) => ({ id: 'w' + i, label: `${o.w[0]} and ${o.w[1]}`, ok: o.ok, x: o.w[0], y: o.w[1],
      html: `<span class="mt-parts"><span class="mt-two">${M.dots(o.w[0], '#ff5a5f', 100, 44)}${M.dots(o.w[1], '#4d96ff', 100, 44)}</span><b>${o.w[0]} and ${o.w[1]}</b></span>` }));
    const q = [{ k: 'mt_show', t: 'Show' }, num(n), { k: 'mt_twoparts', t: 'as two parts. Find two ways!' }];
    const it = { key: 'ap:' + n, type: 'apart', found: [], answer: cards.find(x => x.ok).id, cards, cls: 'n4 mt mt-apart', desc: `${n} as two parts, two ways`,
      caption: `Show ${n} as two parts. Find two ways!`, prompt: q, promptShort: q,
      target: `<span class="mtf mt-goal"><b>${n}</b>${M.dots(n, '#ff9f43', 100, 44)}</span>`,
      extraKeys: ['fb_yes', 'mt_another', 'mt_makes', 'mt_and', 'mt_fixit'].concat(Array.from({ length: 21 }, (_, i) => 'num_' + i)),
      hintEl: () => { const x = cards.find(cd => cd.ok && !it.found.includes(cd.id)); return x && qs(`[data-act="k-card"][data-id="${x.id}"]`); },
      hint2Replace: [{ k: 'mt_addparts', t: 'Count both colors together.' }], hint2Caption: 'Count both colors together.',
      tap(id, api) {
        const cd = cards.find(x => x.id === id), e = api.el(id); if (!cd || !e || it.found.includes(id)) return;
        if (!cd.ok) { api.wrong(e, { caption: `${cd.x} and ${cd.y} make ${cd.x + cd.y}. Let's fix it.`, parts: [num(cd.x), AND, num(cd.y), MAKE, num(cd.x + cd.y), FIXIT] }, { pic: cd.x + '+' + cd.y }); return; }
        it.found.push(id); e.classList.add('found'); unglow();
        if (it.found.length === 2) { api.right(e, { caption: `Yes! ${cd.x} and ${cd.y} make ${n} too!`, parts: [YES, num(cd.x), AND, num(cd.y), MAKE, num(n)] }); return; }
        /* the second way is the same question: the hint count is NOT started again, so a hinted first way cannot count as first try */
        it.answer = cards.find(x => x.ok && !it.found.includes(x.id)).id; api.sfx('ok');
        api.say([num(cd.x), AND, num(cd.y), MAKE, num(n), LG.audio.instr({ k: 'mt_another', t: 'Find another way!' })]).then(ok => { api.setCap('Find another way!'); if (ok && api.live()) api.armIdle(); });
      },
    };
    return it;
  }

  /* Break apart as ONE answer, for the warm-up check (c.check): the number bond with one part missing and number cards.
     "Three and what number make eight?" is all recorded words. */
  function apartCard(lv, c) {
    const easy = !!c.easy, n = fresh(c, easy ? [4, 5, 6] : [4, 5, 6, 7, 8, 9, 10], 'ap1:'), a = 1 + c.rnd(n - 1), b = n - a;
    const nr = []; for (let d = 1; d <= 3; d++) { if (b - d >= 0) nr.push(b - d); if (b + d <= 10) nr.push(b + d); }
    const far = nr.filter(x => Math.abs(x - b) >= 2), wr = easy ? [c.pick(far.length ? far : nr)] : c.shuffle(nr.slice(0, 4)).slice(0, 2);
    const cards = c.shuffle([b].concat(wr)).map(x => Object.assign(numCard(x, true), { ok: x === b }));
    const q = [num(a), AND, WHAT, MAKE, num(n)], all = [num(a), AND, num(b), MAKE, num(n)];
    return { key: 'ap1:' + n, type: 'apart1', answer: 'n' + b, cards, cls: `n${cards.length} mt mt-apart1`, desc: `${a} and ? make ${n}`,
      caption: `${a} and how many more make ${n}?`, prompt: q, promptShort: q,
      target: `<span class="mtf mt-bondq">${bondSVG(n, a, null)}</span>`,
      right: () => ({ caption: `Yes! ${a} and ${b} make ${n}!`, parts: [YES].concat(all) }),
      wrong: () => ({ caption: "Let's try another one.", parts: [TRY] }),
      hint2Drop: true, hint3: all, hint3Caption: `${b}! ${a} and ${b} make ${n}. Can you tap it?` };
  }

  /* ---- teen numbers (Kindergarten): a full ten-frame and some ones ---- */
  function teen(lv, c) {
    const easy = !!c.easy, n = fresh(c, easy ? [11, 12, 13, 14, 15] : [11, 12, 13, 14, 15, 16, 17, 18, 19], 'tn:'), ones = n - 10;
    const cand = (easy ? [n + 3, n + 4, n - 3, n - 4] : [n - 1, n + 1, 10 + ((ones + 3) % 10 || 3)]).filter(x => x !== n && x >= 11 && x <= 20);
    const cards = c.shuffle([n].concat(c.shuffle(cand).slice(0, easy ? 1 : 2))).map(x => Object.assign(numCard(x, false), { ok: x === n }));
    const q = { k: 'mt_teen_q', t: 'Ten and some more. What number is it?' };
    return { key: 'tn:' + n, type: 'teen', answer: 'n' + n, cards, cls: `n${cards.length} mt mt-teen`, desc: `Ten and ${ones} more: which number`,
      caption: 'Ten and some more. What number is it?', prompt: [q], promptShort: [q],
      target: `<span class="mtf mt-teenf">${M.frame(10, 10)}<span class="mt-ones">${M.dots(ones, '#4d96ff', 100, 44)}</span></span>`,
      right: () => ({ caption: `Yes! 10 and ${ones} make ${n}!`, parts: [YES, { k: 'mt_tenand', t: 'Ten and' }, num(ones), MAKE, num(n)] }),
      wrong: cd => ({ caption: `That is ${cd.id.slice(1)}. Let's count on from ten.`, parts: [num(+cd.id.slice(1)), { k: 'mt_counton', t: "Let's count on from ten." }] }),
      hint2Replace: [{ k: 'mt_counton', t: "Let's count on from ten." }], hint2Caption: "Let's count on from ten.",
      hint3: [num(10)].concat(Array.from({ length: ones }, (_, i) => num(11 + i))), hint3Caption: `${n}! Can you tap it?` };
  }

  /* ---- how many are hiding? (hide5 at Beginner, hide10 at Kindergarten) ----
     Five (or ten) dots; a cup covers some and the rest stay in view. Clue: the frame is drawn round the dots she can see, so the
     empty boxes are the hidden ones. Model: the cup lifts and Ollie counts what was under it. */
  function hide(lv, c, total) {
    const easy = !!c.easy, pre = `h${total}:`;
    const h = fresh(c, easy ? (total === 5 ? [1, 2] : [1, 2, 3]) : Array.from({ length: total }, (_, i) => i + 1), pre), v = total - h;
    const near = []; for (let d = 1; d <= 3; d++) { if (h - d >= 0) near.push(h - d); if (h + d <= total) near.push(h + d); }
    let wr;
    if (easy) { const far = near.filter(x => Math.abs(x - h) >= 2 && x !== v); wr = [c.pick(far.length ? far : near.filter(x => x !== v))]; }
    else { wr = c.shuffle(near.slice(0, 4).filter(x => x !== v)).slice(0, v === h ? 2 : 1); if (v !== h) wr.push(v); }   // the number she can SEE is always one of the choices
    const cards = c.shuffle([h].concat(wr)).map(n => Object.assign(numCard(n, true), { ok: n === h }));
    const st = { clue: false, lift: false };
    const scene = () => { const e = qs('.mt-stage.mt-hidest'); if (e && onScreen(it)) e.innerHTML = hideSVG(total, v, st); };
    const it = { key: pre + h, type: 'hide', total, v, h, st, answer: 'n' + h, cards, cls: `n${cards.length} mt mt-hide mt${total}`, desc: `${total} dots, ${v} in view: how many are hiding`,
      caption: `${total} dots. Some are hiding under the cup. How many are hiding?`,
      prompt: [num(total), HLEAD, HQ], promptShort: [HQ], hint1: [num(total), HLEAD, HQ],
      target: `<span class="mtf mt-bondq">${bondSVG(total, v, null)}</span>`,
      board: () => `<div class="mt-board"><div class="mt-stage mt-hidest">${hideSVG(total, v, st)}</div><div class="cards">${cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`,
      right: () => { if (!c.check) { st.lift = true; scene(); const e = qs('.k-q .mt-bondq'); if (e && onScreen(it)) e.innerHTML = bondSVG(total, v, h, { pop: 'pb' }); } return { caption: `Yes! ${v} and ${h} make ${total}!`, parts: [YES].concat(bond(v, h, total)) }; },
      wrong: cd => (+cd.id.slice(1) === v && !c.check ? { caption: 'That is how many you can see. How many are hiding?', parts: [HSEE] } : { caption: "Let's try another one.", parts: [TRY] }),
      hint2Replace: [EMPTY], hint2Caption: 'Count the empty boxes.',
      onHint(step) { if (step === 2) st.clue = true; if (step === 3) { st.clue = true; st.lift = true; } if (step >= 2) scene(); },
      hint3: count(h), hint3Caption: `${h} were hiding! ${v} and ${h} make ${total}. Can you tap it?` };
    return it;
  }


  /* ---- equation items for 1st-3rd grade: one blank, pick the number that completes it ---- */
  const OPS = { '+': { k: 'nw_plus', t: 'plus' }, '−': { k: 'nw_minus', t: 'minus' }, '×': { k: 'nw_times', t: 'times' }, '÷': { k: 'nw_divided', t: 'divided by' }, '=': { k: 'nw_equals', t: 'equals' } };
  const NP = n => LG.kit.numParts(n);
  function eqSpeech(tk, fill) { return tk.flatMap(x => x === 'Q' ? (fill == null ? [{ k: 'nw_what', t: 'what number' }] : NP(fill)) : OPS[x] ? [OPS[x]] : NP(x)); }
  function eqHTML(tk, fill) { return tk.map(x => x === 'Q' ? `<i class="mt-blank">${fill == null ? '?' : fill}</i>` : `<span class="${OPS[x] ? 'op' : 'nm'}">${x}</span>`).join(''); }
  const near = (a, lim, c, step = 1) => { const o = new Set(); for (const d of c.shuffle([1, 2, 3, 4, -1, -2, -3, -4])) { const v = a + d * step; if (v >= 0 && v <= lim && v !== a && o.size < 2) o.add(v); } let g = 0; while (o.size < 2 && g++ < 20) { const v = c.rnd(lim + 1); if (v !== a) o.add(v); } return [...o]; };
  /* each generator returns { tk, ans, fam, miss } : tk are the equation tokens (numbers, operators, 'Q'); fam is an optional [part, part, whole]
     family shown as a number bond, and miss says which of its three numbers is the one asked for ('pa', 'pb' or 'whole'): that one is drawn empty.
     arr: [rows, columns] asks for an array beside the equation, grp: [groups, in each] for equal groups (MT-012). */
  const R = (c, lo, hi) => lo + c.rnd(hi - lo + 1);
  const GEN = {
    /* 1st grade */
    bonds20(c) { const T = R(c, 11, c.easy ? 14 : 20), a = R(c, T - 10 < 1 ? 1 : T - 10, 9), b = T - a, flip = c.rnd(2); return flip ? { tk: [a, '+', 'Q', '=', T], ans: b } : { tk: ['Q', '+', b, '=', T], ans: a }; },
    family(c) { const a = R(c, 3, 9), b = R(c, 4, 9), T = a + b, v = c.rnd(4); return { fam: [a, b, T], op: '+', ...[{ tk: [a, '+', b, '=', 'Q'], ans: T, miss: 'whole' }, { tk: [T, '−', a, '=', 'Q'], ans: b, miss: 'pb' }, { tk: [T, '−', b, '=', 'Q'], ans: a, miss: 'pa' }, { tk: [b, '+', a, '=', 'Q'], ans: T, miss: 'whole' }][v] }; },
    strategy(c) { const a = R(c, 6, 9), b = R(c, 11 - a + 1, 9), k = 10 - a, v = c.rnd(2); return v ? { tk: [a, '+', b, '=', a, '+', k, '+', 'Q'], ans: b - k, strat: 1 } : { tk: [a, '+', b, '=', 10, '+', 'Q'], ans: a + b - 10, strat: 1 }; },
    missing(c) { const T = R(c, 8, c.easy ? 12 : 20), a = R(c, 2, T - 2), b = T - a, v = c.rnd(5); return [{ tk: ['Q', '+', b, '=', T], ans: a }, { tk: [a, '+', 'Q', '=', T], ans: b }, { tk: [T, '−', 'Q', '=', a], ans: b }, { tk: ['Q', '−', a, '=', b], ans: T }, { tk: [T, '=', 'Q', '+', b], ans: a }][v]; },
    /* 2nd grade */
    fluency20(c) { const a = R(c, 3, 9), b = R(c, 4, 9), sub = c.rnd(3) === 0; return sub ? { tk: [a + b, '−', a, '=', 'Q'], ans: b } : { tk: [a, '+', b, '=', 'Q'], ans: a + b }; },
    hundred(c) { const a = R(c, 1, 9) * 10; return { tk: [a, '+', 'Q', '=', 100], ans: 100 - a, step: 10 }; },
    nextten(c) { const t = R(c, 2, 9) * 10, o = R(c, 1, 9), a = t - 10 + o; return { tk: [a, '+', 'Q', '=', t], ans: 10 - o }; },
    bonds100(c) { const a = R(c, 11, 89); const ten = a % 10 === 0; return { tk: [a, '+', 'Q', '=', 100], ans: 100 - a, step: ten ? 10 : 1 }; },
    /* 3rd grade */
    factfam(c) { const a = R(c, 2, 9), b = R(c, 2, 9), T = a * b, v = c.rnd(4); return { fam: [a, b, T], op: '×', arr: [a, b], ...[{ tk: [a, '×', b, '=', 'Q'], ans: T, miss: 'whole' }, { tk: [T, '÷', a, '=', 'Q'], ans: b, miss: 'pb' }, { tk: [T, '÷', b, '=', 'Q'], ans: a, miss: 'pa' }, { tk: [b, '×', a, '=', 'Q'], ans: T, miss: 'whole' }][v] }; },
    missingfactor(c) { const a = R(c, 2, 9), b = R(c, 2, 9); return c.rnd(2) ? { tk: [a, '×', 'Q', '=', a * b], ans: b, arr: [a, b] } : { tk: ['Q', '×', b, '=', a * b], ans: a, arr: [a, b] }; },
    divfact(c) { const a = R(c, 2, 9), b = R(c, 2, 9), v = c.rnd(2); return v ? { tk: [a * b, '÷', a, '=', 'Q'], ans: b, grp: [a, b] } : { tk: [a * b, '÷', 'Q', '=', a], ans: b, grp: [b, a] }; },   // 12 ÷ 3: three groups; 12 ÷ ? = 3: groups of three
    bonds1000(c) { const h = c.rnd(3) ? R(c, 1, 9) * 100 : R(c, 11, 99) * 10; return { tk: [h, '+', 'Q', '=', 1000], ans: 1000 - h, step: h % 100 ? 10 : 100 }; },
  };
  const LIM = { bonds20: 20, family: 20, strategy: 10, missing: 20, fluency20: 20, hundred: 100, nextten: 10, bonds100: 100, factfam: 81, missingfactor: 9, divfact: 9, bonds1000: 1000 };
  function eq(lv, c) {
    const sk = GEN[c.skill] ? c.skill : ({ 1: 'bonds20', 2: 'fluency20', 3: 'factfam' })[lv]; let g = GEN[sk](c); for (let t = 0; t < 12 && (c.recent || []).includes(`${sk}:${g.tk.join('')}`); t++) g = GEN[sk](c);
    const lim = LIM[sk], step = g.step || 1, key = `${sk}:${g.tk.join('')}`;
    let ans = g.ans, w = near(ans, lim, c, step); if (sk === 'factfam' && g.tk[1] === '×') w = [ans + g.fam[0], ans - g.fam[1]].filter(x => x > 0 && x !== ans).concat(near(ans, lim, c)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
    const cards = c.shuffle([ans].concat(w)).map(n => Object.assign(numCard(n, false), { ok: n === ans }));
    const q = sk === 'strategy' ? { k: 'mt_strat', t: 'Make a ten first, then add the rest!' } : g.fam ? FAM : { k: 'mt_eq_q', t: 'Which number completes it?' };
    const stem = eqSpeech(g.tk), full = eqSpeech(g.tk, ans);
    /* the family as a number bond; the number being asked for is left empty until she finds it */
    const famHTML = done => (g.fam ? bondSVG(!done && g.miss === 'whole' ? null : g.fam[2], !done && g.miss === 'pa' ? null : g.fam[0], !done && g.miss === 'pb' ? null : g.fam[1], { op: g.op, pop: done ? g.miss : null }) : '');
    /* MT-012: the array (rows of dots) or the equal groups (rings of dots) that go with a multiplication or division fact */
    const arr = g.arr ? { kind: 'array', r: g.arr[0], c: g.arr[1] } : g.grp ? { kind: 'groups', r: g.grp[0], c: g.grp[1] } : null;
    const vis = arr ? (g.arr ? arraySVG(arr.r, arr.c) : groupsSVG(arr.r, arr.c)) : '';
    const pics = g.fam || vis ? `<span class="mt-famrow${g.fam && vis ? ' two' : ''}">${g.fam ? `<span class="mt-famb">${famHTML(false)}</span>` : ''}${vis ? `<span class="mt-arrb">${vis}</span>` : ''}</span>` : '';
    const text = g.tk.map(x => x === 'Q' ? '?' : x).join(' ');
    const it = { key, skill: sk, type: 'eq', fam: g.fam || null, miss: g.miss || null, array: arr, answer: 'n' + ans, cards, cls: 'n3 mt mt-eq' + (g.fam ? ' mt-famq' : '') + (arr ? ' mt-arrq' : ''),
      desc: text + (g.arr ? ' with an array' : g.grp ? ' with equal groups' : g.fam ? ' (fact family)' : ''),
      caption: text, readCap: `${q.t} ${text}`,   // reading mode (js/kit.js): what to do, then the number sentence
      prompt: [q].concat(stem), promptShort: stem,
      target: `<span class="mtf mt-equation">${pics}<span class="mt-eqt">${eqHTML(g.tk)}</span></span>`,
      right: () => {
        const e = qs('.k-q .mt-eqt'), b = qs('.k-q .mt-famb');
        if (onScreen(it) && !c.check) { if (e) e.innerHTML = eqHTML(g.tk, ans); if (b) b.innerHTML = famHTML(true); }
        return { caption: `Yes! ${g.tk.map(x => x === 'Q' ? ans : x).join(' ')}`, parts: [YES].concat(full) };
      },
      wrong: () => ({ caption: "Let's try another one.", parts: [TRY] }),
      hint1: [q].concat(stem), hint2Drop: true, hint3: full, hint3Caption: `${ans}! Can you tap it?` };
    /* the clue on a picture question: the rows (or the rings) light up one after another and Ollie says what to count. No number is said or shown. */
    if (arr) Object.assign(it, { hint2Replace: [g.grp ? GROUPS : ROWS], hint2Caption: g.grp ? 'Count the groups. Count how many in each group.' : 'Count the rows. Count how many in each row.',
      onHint(step) { if (step >= 2) { const e = qs('.k-q .mt-arr'); if (e && onScreen(it)) e.classList.add('hi'); } } });
    return it;
  }

  /* ---- the fact-family house (MT-006, MT-015; with its array at 3rd grade, MT-012) ----
     One kit question: the roof holds the three numbers, the rows are the family's facts with one empty box each, and she fills them one
     at a time from the number tiles. A wrong tile goes through api.wrong (the kit scores the first one), and api.right is called once,
     when the last fact is in. The kit keeps K.wrongs and K.hinted for the whole house, so it is first-try only when every fact was. */
  const HOUSE = { family: 20, fluency20: 20, hundred: 100, factfam: 100 };   // the skills that have houses, and the largest number such a house may use
  const ROOF = '<svg class="mt-roofbg" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M27 2H73L99 38H1z"/></svg>';
  function house(lv, c, sk) {
    const easy = !!c.easy, mul = sk === 'factfam', tens = sk === 'hundred', op = mul ? '×' : '+', inv = mul ? '÷' : '−', lim = HOUSE[sk];
    let a, b, key;
    for (let t = 0; t < 12; t++) {
      if (mul) { a = R(c, 2, easy ? 5 : 9); b = R(c, 2, easy ? 5 : 9); }
      else if (tens) { a = R(c, 1, 9) * 10; b = 100 - a; }
      else { a = R(c, easy ? 2 : 3, easy ? 6 : 9); b = R(c, easy ? 2 : 4, easy ? 6 : 9); }
      if (a > b) { const x = a; a = b; b = x; }
      key = `hs:${a}${op}${b}`; if (!(c.recent || []).includes(key)) break;
    }
    const T = mul ? a * b : a + b, dbl = a === b, roof = [a, b, T];
    /* a double (4, 4, 8) has only two different facts */
    const rows = dbl ? [[a, op, a, T], [T, inv, a, a]] : [[a, op, b, T], [b, op, a, T], [T, inv, a, b], [T, inv, b, a]];
    /* which number of each fact is the empty box: 2 is the result. Never the result in every row. */
    const pos = c.shuffle(dbl ? [2, c.rnd(2)] : easy ? [2, 2, 2, c.rnd(2)] : [2, 2, c.rnd(2), c.rnd(2)]);
    const facts = rows.map(([x, o, y, z], i) => { const p = pos[i]; return { x, o, y, z, pos: p, ans: [x, y, z][p], tk: [p === 0 ? 'Q' : x, o, p === 1 ? 'Q' : y, '=', p === 2 ? 'Q' : z], text: `${x} ${o} ${y} = ${z}` }; });
    /* the tiles: the roof's numbers and one or two near misses (easier: three tiles) */
    const own = roof.filter((x, i) => roof.indexOf(x) === i), lo = tens ? 10 : 1;
    const cand = (mul ? [T + a, T - a, T + b, T - b, a + b, T + 1] : tens ? [a + 10, a - 10, b + 10, b - 10, 50, 20, 80] : [T + 1, T - 1, b - a, a + 1, b + 1, T + 2, a - 1])
      .filter((x, i, all) => x >= lo && x <= lim && !own.includes(x) && all.indexOf(x) === i);
    const tiles = own.concat(c.shuffle(cand).slice(0, Math.max(0, (easy ? 3 : 4) - own.length))).sort((x, y) => x - y).map(n => ({ id: 'n' + n, n, own: own.includes(n), gone: false }));
    const stem = f => eqSpeech(f.tk), full = f => eqSpeech(f.tk, f.ans), now = () => facts[Math.min(it.cur, facts.length - 1)];
    const tileEl = n => qs(`[data-act="k-card"][data-id="n${n}"]`);
    const box = (f, i) => (i < it.cur ? `<i class="mt-blank in">${f.ans}</i>` : i > it.cur ? '<i class="mt-blank"></i>'
      : it.tryN != null ? `<i class="mt-blank bad">${it.tryN}</i>` : it.model ? `<i class="mt-blank ghost">${f.ans}</i>` : '<i class="mt-blank">?</i>');
    const rowHTML = (f, i) => `<div class="mt-hrow ${i < it.cur ? 'done' : i === it.cur ? 'cur' : 'todo'}">${f.tk.map(x => (x === 'Q' ? box(f, i) : `<span class="${OPS[x] ? 'op' : 'nm'}">${x}</span>`)).join('')}</div>`;
    const houseHTML = () => `<div class="mt-house${mul ? ' mt-hmul' : ''}${it.clue ? ' clue' : ''}" role="group" aria-label="Fact family house: ${roof.join(', ')}">
        <div class="mt-roof">${ROOF}${roof.map(n => `<b class="mt-rn">${n}</b>`).join('')}</div>
        <div class="mt-hbody"><div class="mt-hrows">${facts.map(rowHTML).join('')}</div>${mul ? `<div class="mt-hside">${arraySVG(a, b, { hi: it.clue })}</div>` : ''}</div></div>`;
    /* beside Ollie: the fact she is on; at the clue the number bond (whole on top, the two parts below) appears above it */
    const targetHTML = () => { const f = now(); return `<span class="mtf mt-equation mt-hq"><span class="mt-famrow"><span class="mt-famb">${!mul && it.clue ? bondSVG(T, a, b, { op }) : ''}</span></span><span class="mt-eqt">${eqHTML(f.tk, it.cur >= facts.length ? f.ans : null)}</span></span>`; };
    const redraw = () => { if (!onScreen(it)) return; const h = qs('.mt-houseb .mt-house'), q = qs('.k-q .mt-hq'); if (h) h.outerHTML = houseHTML(); if (q) q.outerHTML = targetHTML(); };
    const it = { key, skill: sk, type: 'house', roof, op, facts, tiles, cur: 0, clue: false, model: false, tryN: null, tok: 0, busy: false, array: mul ? { kind: 'array', r: a, c: b } : null,
      cls: 'mt mt-houseq', desc: `Fact family ${roof.join(', ')}${mul ? ' with an array' : ''}`,
      /* everything Ollie says or shows follows the fact she is on */
      get answer() { return 'n' + now().ans; },
      get caption() { return now().tk.map(x => (x === 'Q' ? '?' : x)).join(' '); },
      get prompt() { return [FAM].concat(stem(now())); }, get promptShort() { return stem(now()); }, get hint1() { return [FAM].concat(stem(now())); },
      get target() { return targetHTML(); },
      board: () => `<div class="mt-board mt-houseb">${houseHTML()}<div class="cards mt-tiles mt-t${tiles.length}">${tiles.map(t => LG.kit.api.cardHTML({ id: t.id, label: String(t.n), cls: t.gone ? 'gone' : '', hear: !t.gone, html: `<span class="num"><b>${t.n}</b></span>` })).join('')}</div></div>`,
      hintEl: () => tileEl(now().ans), demoEl: () => tileEl(now().ans),
      /* the clue: the family as a number bond (or the array's rows lit up), one tile that is not in the roof goes away while more than three are left */
      hint2Replace: [SAME], hint2Caption: 'The same three numbers go in every fact.',
      /* the model: the number shows faintly in the box, Ollie says the whole fact, the tile glows; she places it herself */
      get hint3() { return full(now()); }, get hint3Caption() { const f = now(); return `${f.text}. Can you tap the ${f.ans}?`; },
      onHint(step) {
        if (step === 2 && !it.clue) {
          it.clue = true; const x = tiles.find(t => !t.own && !t.gone);
          if (x && tiles.filter(t => !t.gone).length > 3) { x.gone = true; const e = tileEl(x.n); if (e) e.classList.add('gone'); }
        }
        if (step === 3) it.model = true;
        if (step >= 2) redraw();
      },
      tap(id, api) {
        const f = facts[it.cur], t = tiles.find(x => x.id === id), e = api.el(id);
        if (!f || !t || t.gone || it.busy) { if (f) api.armIdle(); return; }   // not an answer: a tile that went away, or the second half of a double tap
        if (t.n !== f.ans) {
          /* the wrong number sits in the box for a moment, so she sees what she chose; then the box is empty again */
          it.tryN = t.n; const tok = ++it.tok; redraw(); setTimeout(() => { if (it.tok === tok) { it.tryN = null; redraw(); } }, 1500);
          return api.wrong(e, { caption: `${t.n} does not go there. Let's try another one.`, parts: [TRY] }, { pic: `${f.tk.join('')}:${t.n}` });
        }
        it.tryN = null; it.tok++; it.model = false; it.cur++; unglow();
        if (it.cur === facts.length) { redraw(); return api.right(e, { caption: `Yes! ${f.text}. The whole family is home!`, parts: [YES].concat(full(f)) }); }
        /* the next fact starts the hint ladder again; the kit still knows the house was hinted (K.hinted, K.maxHint are left alone) */
        const K = api.K; if (K) K.hint = 0;
        it.busy = true; setTimeout(() => { it.busy = false; }, 700);   // a double tap is not an answer to the next fact
        redraw(); api.sfx('ok'); api.setCap(it.caption);
        api.say(full(f).concat(LG.audio.instr(stem(now())))).then(   // reading mode: the next question is read from the house, not said
          ok => { if (ok && api.live()) api.armIdle(); });
      } };
    return it;
  }

  LG.kit.register({
    id: 'mt', total: lv => (lv === 'K' ? 7 : 6),
    /* The fact-family house's number tiles have speakers too: hearing a tile's number is free, as on the other number cards (it does not say which tile fits). */
    hear: (id, item) => (item && item.type === 'house' && /^n\d+$/.test(id) ? nump(+id.slice(1)) : null),
    skills: {
      B: [{ id: 'm5', label: 'Make 5' }, { id: 'glance', label: 'Dots at a glance' }, { id: 'm10', label: 'Early make 10' }, { id: 'hide5', label: 'How many are hiding (5)' }],
      K: [{ id: 'pairs10', label: 'Pairs that make 10' }, { id: 'apart', label: 'Breaking numbers apart' }, { id: 'teen', label: 'Teen numbers' }, { id: 'hide10', label: 'How many are hiding (10)' }],
      1: [{ id: 'bonds20', label: 'Number bonds within 20' }, { id: 'family', label: 'Fact families' }, { id: 'strategy', label: 'Make-ten strategy' }, { id: 'missing', label: 'Missing numbers' }],
      2: [{ id: 'fluency20', label: 'Quick recall within 20' }, { id: 'hundred', label: 'Make 100 with tens' }, { id: 'nextten', label: 'Make the next ten' }, { id: 'bonds100', label: 'Bonds to 100' }],
      3: [{ id: 'factfam', label: 'Multiplication and division families' }, { id: 'missingfactor', label: 'Missing factors' }, { id: 'divfact', label: 'Division facts' }, { id: 'bonds1000', label: 'Bonds to 1,000' }],
    },
    /* Said once, before a player's very first question: only what the question on screen needs (most questions explain themselves). */
    how: () => { const K = LG.kit.state; return (K && K.item && K.item.how) || []; },
    make(lv, c) {
      const r = c.recent || [], last = r[r.length - 1] || '', afterPairs = /^p\d+:/.test(last), pairOK = !c.check && c.rnd(4) === 0 && c.idx > 0 && !afterPairs;   // a warm-up check asks one-answer questions only
      let it, sk = c.skill;
      if (lv === 'B') {
        if (!['m5', 'glance', 'm10', 'hide5'].includes(sk)) sk = 'm5';
        it = sk === 'glance' ? glance(lv, c) : sk === 'hide5' ? hide(lv, c, 5) : pairOK ? pairs(lv, c, sk === 'm10' ? 10 : 5) : more(lv, c, sk === 'm10' ? 10 : 5);
      } else if (lv === 'K') {
        if (!['pairs10', 'apart', 'teen', 'hide10'].includes(sk)) sk = 'pairs10';
        it = sk === 'apart' ? (c.check ? apartCard(lv, c) : apart(lv, c)) : sk === 'teen' ? teen(lv, c) : sk === 'hide10' ? hide(lv, c, 10) : pairOK ? pairs(lv, c, 10) : more(lv, c, 10);
      } else {
        /* MT-006: about one question in three of a family skill is a house; never two running, never to open a round, never in a warm-up check */
        if (GEN[sk] && HOUSE[sk] && !c.check && c.idx > 0 && !/^hs:/.test(last) && c.rnd(2) === 0) return house(lv, c, sk);
        return eq(lv, c);
      }
      it.skill = sk;
      return it;
    },
    check(it, lv) {
      if (lv === 'B' && !['more', 'glance', 'pairs', 'hide'].includes(it.type)) return 'B type ' + it.type;
      if (it.type === 'more' && lv === 'B' && it.skill === 'm5' && !/^m5:/.test(it.key)) return 'B skill m5 not a make-5 item';
      if (it.type === 'apart' && it.cards.filter(x => x.ok).length !== 2) return 'apart ways';
      if (it.type === 'pairs' && it.deck.length !== 6 && it.deck.length !== 4) return 'pairs deck';
      if (it.type === 'house' && (lv === 'B' || lv === 'K' || !HOUSE[it.skill] || it.facts.length !== (it.roof[0] === it.roof[1] ? 2 : 4))) return 'house';
      if (it.type === 'house' && it.array && it.array.r * it.array.c !== it.roof[2]) return 'house array';
      if (it.cards && ['eq', 'glance', 'teen', 'hide', 'apart1'].includes(it.type)) {
        const ok = it.cards.filter(x => x.ok); if (ok.length !== 1) return it.type + ' answers ' + ok.length;
        if (new Set(it.cards.map(x => x.id)).size !== it.cards.length) return it.type + ' duplicate cards';
      }
    },
  });
})(window.LG = window.LG || {});

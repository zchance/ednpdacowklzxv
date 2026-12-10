/* Word Whack (arcade game ww): Ollie says a sight word and friendly moles pop up from their holes, each holding a word card; she taps
   the mole whose card says Ollie's word. Built on the shared arcade engine (js/arcade.js, LG.arcade), which owns the clock, scoring,
   streaks, waves, the HUD, the end screen, tickets, saving and the ghost; this file has the word lists, the look-alike distractors and
   the meadow scene.
   - Modes: Level 1 to Level 5 words, the Dolch lists of Sight Word Hopscotch (js/games/sw.js): pre-primer, primer, 1st, 2nd and 3rd
     grade. Each mode uses only words that have a recorded clip (sw_w_<word>), so every word is said in the recorded voice.
   - An item: the word (its key is the word itself), said by Ollie (sw_w_<word>; never an instruction, because hearing it is the task,
     so it is spoken even when the child reads the questions herself). 3 moles in wave 1, 4 from wave 2 (a new hole opens). The other
     cards are look-alikes from the same list: the same first letter, a similar length, shared letters, mirror words (was / saw, on / no)
     and Hopscotch's own mix-up groups (me / my / we ...). A word that sounds the same (to / too / two, right / write) is never a card
     beside it, so exactly one card can be right.
   - The big speech bubble beside Ollie (a speaker) says the word again; tapping it never costs anything.
   - Right: a soft toy mallet gives the mole a gentle bonk, a little star burst, it giggles ("hee!") and ducks; its card flies into the
     word jar, which counts the words caught. Wrong: that mole shrugs and ducks, the right mole's card glows and Ollie says the word again.
   - Speed: the moles stay right up for the speed-bonus window (T.bonusMs), then bob lower; the card stays up and answerable until she taps.
   - Reduce motion: the moles fade in and out; no popping, bonking, mallet, stars or flying card (the jar count simply goes up).
   Saved by the engine in p.arcade.ww (best per mode, rounds, facts by word). */
(function (LG) {
  const { art } = LG, AB = LG.arcade, AU = LG.audio;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const $ = s => document.querySelector(s);
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));

  /* ---------------- the words (the Dolch lists of Sight Word Hopscotch, js/games/sw.js; tools/t-ww.js checks they match) ---------------- */
  const LISTS = {
    l1: 'a and away big blue can come down find for funny go help here I in is it jump little look make me my not one play red run said see the three to two up we where yellow you',
    l2: 'all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes',
    l3: 'after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when',
    l4: "always around because been before best both buy call cold does don't fast first five found gave goes green its made many off or pull read right sing sit sleep tell their these those upon us use very wash which why wish work would write your",
    l5: 'about better bring carry clean cut done draw drink eight fall far full got grow hold hot hurt if keep kind laugh light long much myself never only own pick seven shall show six small start ten today together try warm',
  };
  const MODES = ['l1', 'l2', 'l3', 'l4', 'l5'];
  const GRADE = { l1: 'pre-primer', l2: 'primer', l3: '1st grade', l4: '2nd grade', l5: '3rd grade' };
  const MODE_COL = { l1: ['#2fbf71', '#1d8f50'], l2: ['#2f9bff', '#1c6fd0'], l3: ['#ff7a1a', '#d0560a'], l4: ['#e0459b', '#b02a74'], l5: ['#8a5cf6', '#6339d0'] };
  /* Hopscotch's look-alike groups */
  const NEAR = {};
  ['me my we', 'a and away', 'was saw', 'on no', 'it in is', 'where were there here', 'the then them they', 'of off for from', 'want went', 'could would', 'these those', 'him his has had', 'come came', 'who how now']
    .forEach(g => { const ws = g.split(' '); ws.forEach(w => { NEAR[w] = (NEAR[w] || []).concat(ws.filter(x => x !== w)); }); });
  /* words that sound the same: never on two cards of one question (heard, both would be right) */
  const HOMO = [['to', 'too', 'two'], ['for', 'four'], ['there', 'their', "they're"], ['right', 'write'], ['by', 'buy', 'bye'], ['know', 'no'], ['eight', 'ate'], ['read', 'red'],
    ['one', 'won'], ['see', 'sea'], ['be', 'bee'], ['i', 'eye'], ['its', "it's"], ['new', 'knew'], ['here', 'hear'], ['would', 'wood'], ['our', 'hour'], ['some', 'sum'], ['blue', 'blew'],
    ['made', 'maid'], ['so', 'sew'], ['which', 'witch'], ['week', 'weak'], ['not', 'knot'], ['hole', 'whole'], ['flower', 'flour'], ['ate', 'eight']];
  const SOUNDS = {}; HOMO.forEach(g => g.forEach(w => { SOUNDS[w] = (SOUNDS[w] || []).concat(g.filter(x => x !== w)); }));
  const soundsLike = (a, b) => { a = a.toLowerCase(); b = b.toLowerCase(); return a === b || (SOUNDS[a] || []).includes(b); };
  const slug = s => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  const clipOf = w => ({ k: 'sw_w_' + slug(w), t: w });
  const hasClip = w => !!(LG.audioPack && LG.audioPack[clipOf(w).k]);
  const memo = {};
  /* the words of a mode: its list, only words with a recorded clip */
  function words(mode) {
    if (memo[mode]) return memo[mode];
    const all = (LISTS[mode] || LISTS.l1).split(' '), ok = all.filter(hasClip);
    return ok.length >= 8 ? (memo[mode] = ok) : all;   // (no audio pack loaded: the list as it is; never cached)
  }

  /* ---------------- look-alike distractors ---------------- */
  const sorted = w => w.toLowerCase().split('').sort().join('');
  function common(a, b) { const c = {}; let n = 0; for (const x of a) c[x] = (c[x] || 0) + 1; for (const x of b) if (c[x]) { c[x]--; n++; } return n; }
  /* how alike two words look (higher: more alike) */
  function sim(a, b) {
    const x = a.toLowerCase(), y = b.toLowerCase(), d = Math.abs(x.length - y.length);
    let s = 0;
    if (x[0] === y[0]) s += 3;
    if (x.slice(0, 2) === y.slice(0, 2) && x.length > 1) s += 1;
    if (x[x.length - 1] === y[y.length - 1]) s += 1;
    if (sorted(x) === sorted(y)) s += 5;                     // was / saw, on / no
    if ((NEAR[x] || []).includes(y)) s += 4;
    s += d === 0 ? 2 : d === 1 ? 1 : d === 2 ? 0 : -2;
    s += 3 * common(x, y) / Math.max(x.length, y.length);
    return s;
  }
  /* n look-alikes of w from list: the most alike, a little shuffled among the closest, never w and never a word that sounds like w */
  function distractors(w, list, n, r = Math.random) {
    const cand = list.filter(x => !soundsLike(x, w)).map(x => ({ x, s: sim(w, x) + r() * 1.2 })).sort((a, b) => b.s - a.s);
    const top = cand.slice(0, Math.max(n + 2, Math.min(cand.length, n * 2))), out = [];
    /* a weighted draw from the closest: the more alike, the likelier (was nearly always gets saw) */
    while (out.length < n && top.length) {
      let tot = 0; const ws = top.map(c => { const x = Math.pow(2, c.s - top[0].s); tot += x; return x; });
      let x = r() * tot, k = top.length - 1; for (let i = 0; i < top.length; i++) { x -= ws[i]; if (x < 0) { k = i; break; } }
      const c = top.splice(k, 1)[0]; if (!out.some(o => soundsLike(o, c.x))) out.push(c.x);
    }
    for (const c of cand) { if (out.length >= n) break; if (!out.includes(c.x) && !out.some(o => soundsLike(o, c.x))) out.push(c.x); }
    return out;
  }
  const holesFor = R => (R && R.level >= 2 ? 4 : 3);   // wave 1: three holes; from wave 2 a fourth opens

  /* ---------------- items ---------------- */
  function begin(R) { R.words = words(R.cfg.mode); R.list = R.words.map(w => ({ key: w, word: w })); }
  function makeItem(ctx) {
    const R = ctx.R, f = ctx.pick(R.list), n = holesFor(R);
    const cards = shuffle([f.word].concat(distractors(f.word, R.words, n - 1, R.r)), R.r);
    return { key: f.word, word: f.word, answer: f.word, cards, input: 'custom', prompt: '' };
  }
  const say = f => { if (f && f.word) AU.say([clipOf(f.word)]); };   // the word itself: not an instruction (hearing it is the task)

  /* ---------------- art: the mole, its hole, the mallet, the word jar, Ollie's speech bubble ---------------- */
  const MOLE = art.mk(`<path class="ww-arm" d="M22 70Q14 44 22 24M98 70Q106 44 98 24" fill="none" stroke-width="13" stroke="#3b2f63"/><path d="M22 70Q14 44 22 24M98 70Q106 44 98 24" fill="none" stroke-width="8" stroke="#9b6b4a"/>
    <ellipse cx="22" cy="21" rx="10" ry="8" fill="#ffb3a7"/><ellipse cx="98" cy="21" rx="10" ry="8" fill="#ffb3a7"/>
    <path d="M14 124C14 70 32 44 60 44s46 26 46 80z" fill="#9b6b4a"/><path d="M54 46q4-9 9-3q3-7 7 1" fill="none"/>
    <ellipse class="ns" cx="60" cy="94" rx="31" ry="26" fill="#ecd2b0"/><ellipse class="ns" cx="36" cy="88" rx="6" ry="4" fill="#ff8fab" opacity=".7"/><ellipse class="ns" cx="84" cy="88" rx="6" ry="4" fill="#ff8fab" opacity=".7"/>
    <g class="ww-eo"><circle class="ns" cx="47" cy="72" r="5.5" fill="#3b2f63"/><circle class="ns" cx="73" cy="72" r="5.5" fill="#3b2f63"/><circle class="ns" cx="49" cy="70" r="1.8" fill="#fff"/><circle class="ns" cx="75" cy="70" r="1.8" fill="#fff"/></g>
    <g class="ww-eh"><path d="M41 73q6-8 12 0M67 73q6-8 12 0" fill="none"/></g>
    <rect x="56" y="88" width="8" height="7" rx="1.5" fill="#fff" stroke-width="2"/><ellipse cx="60" cy="84" rx="8.5" ry="6" fill="#ff7fa0"/>
    <path d="M51 95q9 8 18 0" fill="none" stroke-width="2.6"/><path class="ww-band" d="M20 112q40 14 80 0l2 12H18z" stroke-width="2.6"/>`, '0 0 120 124', 'art ww-moleart');
  const RIM = art.mk(`<path class="ns" d="M0 60V26Q4 4 100 4T200 26v34z" fill="#8a5a3c"/><path class="ns" d="M0 60V30Q6 14 100 14T200 30v30z" fill="#a8734e"/>
    <path d="M16 20Q100 0 184 20" fill="none" stroke="#6e452c" stroke-width="3"/><g class="ns" fill="#5fbf4a"><path d="M2 60V40q8-6 14 0v20z"/><path d="M184 60V40q8-6 14 0v20z"/></g>
    <g class="ns" fill="#7a4d31" opacity=".55"><circle cx="46" cy="38" r="3"/><circle cx="120" cy="44" r="2.5"/><circle cx="156" cy="34" r="3"/><circle cx="80" cy="48" r="2"/></g>`, '0 0 200 60', 'art ww-rimart');
  const MALLET = art.mk(`<path d="M48 52L88 92" stroke="#ffd93d" stroke-width="10" fill="none"/><path d="M48 52L88 92" stroke="#ffb800" stroke-width="4" fill="none" opacity=".5"/>
    <rect x="14" y="20" width="50" height="34" rx="14" fill="#ff8fc7" transform="rotate(45 39 37)"/><rect x="10" y="30" width="12" height="20" rx="5" fill="#fff" transform="rotate(45 16 40)"/>
    <rect x="52" y="22" width="12" height="20" rx="5" fill="#fff" transform="rotate(45 58 32)"/>`, '0 0 100 100', 'art ww-malletart');
  const SPEAKER = `<svg viewBox="0 0 64 64" class="ww-spk" aria-hidden="true"><path d="M8 24h11l15-12v40L19 40H8z" fill="#4d96ff" stroke="#2f6fd6" stroke-width="3" stroke-linejoin="round"/>
    <path d="M42 24q6 8 0 16M48 17q12 15 0 30" fill="none" stroke="#2f6fd6" stroke-width="5" stroke-linecap="round"/></svg>`;
  const CARD_COL = ['#ff8fc7', '#4d96ff', '#ffb800', '#2fbf71'];
  function jarSVG(n) {
    const k = Math.min(n, 12), bits = Array.from({ length: k }, (_, i) => { const row = Math.floor(i / 3), col = i % 3; return `<rect x="${30 + col * 15 + (row % 2) * 5}" y="${104 - row * 10}" width="13" height="8" rx="2" fill="${CARD_COL[i % 4]}" stroke-width="1.6" transform="rotate(${(i * 37) % 30 - 15} ${36 + col * 15} ${108 - row * 10})"/>`; }).join('');
    return art.mk(`<rect x="24" y="6" width="52" height="14" rx="5" fill="#ff9f43"/><path d="M28 20h44v6q14 8 14 26v54q0 12-12 12H26q-12 0-12-12V52q0-18 14-26z" fill="#dff4ff"/>
      ${bits}<path d="M28 20h44v6q14 8 14 26v54q0 12-12 12H26q-12 0-12-12V52q0-18 14-26z" fill="#bfe8ff" fill-opacity=".35"/><path class="ns" d="M24 48q0-10 8-14" fill="none" stroke="#fff" stroke-width="5" opacity=".8"/>`, '0 0 100 124', 'art ww-jarart');
  }
  const jarHTML = n => `${jarSVG(n)}<b class="ww-jn" id="ww-jn">${n}</b>`;
  const ICON = art.mk(`<rect x="22" y="10" width="56" height="24" rx="6" fill="#fff"/><path d="M33 22h34" stroke="#2f6fd6" stroke-width="5"/>
    <path d="M26 92C26 58 40 40 50 40s24 18 24 52z" fill="#9b6b4a"/><ellipse class="ns" cx="50" cy="72" rx="16" ry="13" fill="#ecd2b0"/>
    <circle class="ns" cx="44" cy="60" r="3" fill="#3b2f63"/><circle class="ns" cx="56" cy="60" r="3" fill="#3b2f63"/><ellipse cx="50" cy="68" rx="5" ry="3.6" fill="#ff7fa0"/>
    <ellipse cx="27" cy="34" rx="6" ry="5" fill="#ffb3a7"/><ellipse cx="73" cy="34" rx="6" ry="5" fill="#ffb3a7"/>
    <path d="M6 96V84Q8 72 50 72T94 84v12z" fill="#a8734e" class="ns"/><path d="M14 80Q50 68 86 80" fill="none" stroke="#6e452c"/>`);

  /* ---------------- the scene ---------------- */
  const V = { mood: 'happy', fly: 0 };
  const STARS = 10;
  const setOllie = m => { V.mood = m; const o = $('#ww-ollie'); if (o) o.innerHTML = art.mascot(m); };
  function emptyHoles(n) { return Array.from({ length: n }, (_, i) => `<span class="ww-hole ww-k${i} ww-empty" aria-hidden="true"><span class="ww-back"></span><span class="ww-rim">${RIM}</span></span>`).join(''); }
  /* the holes of the current word: one mole and card each. The pop-up and the later bob are CSS animations started (negative delay) at the
     time the word has already been showing, so a redraw or coming back to the app keeps them in step with the clock. fresh: holes from
     this index on are new (a wave opened them). */
  function holesHTML(R, fresh) {
    const f = R.f; if (!f) return emptyHoles(holesFor(R));
    const el = Math.max(0, (R.paused || Date.now()) - R.shown);
    return f.cards.map((w, i) => `<button class="ww-hole ww-k${i}${fresh != null && i >= fresh ? ' ww-new' : ''}" id="ww-h${i}" data-act="ww-tap" data-i="${i}" data-v="${esc(w)}" aria-label="${esc(w)}">
      <span class="ww-back"></span><span class="ww-win"><span class="ww-pop" style="--dl:-${el}ms;--i:${i}"><span class="ww-low" style="--dl:-${el}ms">
      <span class="ww-card" id="ww-c${i}" style="--n:${w.length}">${esc(w)}</span><span class="ww-mole">${MOLE}</span><em class="ww-hee">hee!</em></span></span></span>
      <span class="ww-rim">${RIM}</span><span class="ww-mallet">${MALLET}</span><span class="ww-stars" id="ww-s${i}"></span></button>`).join('');
  }
  const fieldCls = n => `ww-field ww-n${n}`;
  const idxOf = (f, v) => (f && f.cards ? f.cards.indexOf(String(v)) : -1);
  const cls = (sel, c, on = true) => { const e = $(sel); if (e && e.classList) { if (on) e.classList.add(c); else e.classList.remove(c); } return e; };
  function starsHTML() { return Array.from({ length: STARS }, (_, k) => `<i style="--a:${Math.round(k * 36 + (k % 2) * 14)}deg;--r:${(k % 2 ? 26 : 38)}cqw;--c:${['#ffd93d', '#ff8fc7', '#4dd4ff', '#9be15d', '#ff9f43'][k % 5]}"></i>`).join(''); }
  /* the right card flies into the word jar (stage coordinates; one read of positions per answer) */
  function flyCard(ctx, i, w) {
    const sg = $('#ab-stage'), c = $('#ww-c' + i), j = $('#ww-jar'), fx = $('#ww-fx');
    if (!sg || !c || !j || !fx || !sg.getBoundingClientRect || !c.getBoundingClientRect || !j.getBoundingClientRect) return false;
    const s = sg.getBoundingClientRect(), a = c.getBoundingClientRect(), b = j.getBoundingClientRect();
    const x = a.left - s.left, y = a.top - s.top, dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * 0.6 - (a.top + a.height / 2);
    const id = ++V.fly;
    fx.innerHTML = `<span class="ww-fly" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(a.width)}px;height:${Math.round(a.height)}px;font-size:${Math.max(12, Math.round(a.height * 0.72))}px;--dx:${Math.round(dx)}px;--dy:${Math.round(dy)}px">${esc(w)}</span>`;
    ctx.later(() => { if (V.fly === id) fx.innerHTML = ''; }, 650);
    return true;
  }
  function jarTo(n, bump) { const j = $('#ww-jar'); if (j) { j.innerHTML = jarHTML(n); if (bump && j.classList) { j.classList.remove('ww-gulp'); void j.offsetWidth; j.classList.add('ww-gulp'); } } }

  const scene = {
    stageCls: 'ww-scene',
    render(ctx, o) {
      const R = ctx.R, n = R.f && !o.cd ? R.f.cards.length : holesFor(R);
      V.mood = 'happy';
      return `<div class="ww-top"><div class="ww-ollie" id="ww-ollie" aria-hidden="true">${art.mascot('happy')}</div>
        <button class="ww-say" id="ww-say" data-act="ww-say" aria-label="Hear the word again">${SPEAKER}</button>
        <div class="ww-jar" id="ww-jar" aria-label="Words caught">${jarHTML(R.right)}</div></div>
        <div class="${fieldCls(n)}" id="ww-field" style="--bw:${ctx.T.bonusMs}ms">${o.cd ? emptyHoles(n) : holesHTML(R)}</div>
        <div class="ww-fx" id="ww-fx" aria-hidden="true"></div>`;
    },
    onStart(ctx) { const f = ctx.R.f; ctx.later(() => { if (ctx.R.f === f && !ctx.R.over) say(f); }, 350); },   // after "Ready, set, go!" has finished
    onItem(ctx, o) {
      const R = ctx.R, fd = $('#ww-field'), prev = fd && fd.className && /ww-n(\d)/.test(fd.className) ? +fd.className.match(/ww-n(\d)/)[1] : R.f.cards.length;
      if (fd) { fd.className = fieldCls(R.f.cards.length); fd.innerHTML = holesHTML(R, R.f.cards.length > prev ? prev : null); }
      setOllie('happy'); say(R.f);
    },
    onRight(ctx, res) {
      const R = ctx.R, f = res.f, i = idxOf(f, res.val), rm = reduced();
      f.cards.forEach((_, j) => { if (j !== i) cls('#ww-h' + j, 'ww-down'); });
      cls('#ww-h' + i, 'ww-bonk'); if (res.t >= ctx.T.bonusMs) cls('#ww-h' + i, 'ww-lo');   // the mole had bobbed lower: the mallet and stars aim lower
      let parts = 0, fly = false;
      if (!rm) {
        const st = $('#ww-s' + i); if (st) { st.innerHTML = starsHTML(); parts = STARS; }
        fly = flyCard(ctx, i, f.word);
      } else { const fx = $('#ww-fx'); if (fx) fx.innerHTML = ''; }
      ctx.fx = { hit: i, glow: -1, parts: parts + (fly ? 1 : 0), fly: fly ? 1 : 0 };
      setOllie('cheer'); ctx.bump('#ww-ollie', 'ww-hop');
      if (fly) ctx.later(() => jarTo(R.right, true), 430); else jarTo(R.right, !rm);
      return { hold: fly ? 430 : 0 };
    },
    onWrong(ctx, res) {
      const f = res.f, i = idxOf(f, res.val), k = f.cards.indexOf(f.word);
      f.cards.forEach((_, j) => { if (j !== i && j !== k) cls('#ww-h' + j, 'ww-down'); });
      if (i >= 0) cls('#ww-h' + i, 'ww-shrug');
      cls('#ww-h' + k, 'ww-glow');
      const fx = $('#ww-fx'); if (fx) fx.innerHTML = '';
      ctx.fx = { hit: -1, miss: i, glow: k, parts: 0, fly: 0 };
      setOllie('think'); say(f);   // Ollie says the word again while its card glows
    },
    onWave(ctx) { ctx.bump('#ww-ollie', 'ww-spin'); ctx.bump('#ww-jar', 'ww-gulp'); },
    onResume(ctx) { const fd = $('#ww-field'); if (fd) fd.innerHTML = holesHTML(ctx.R); },
    endIcons: R => `<span class="ww-endjar" aria-hidden="true">${jarSVG(R.right)}</span>`,
  };

  /* ---------------- the selector, the taps ---------------- */
  function rangeHTML(c) {
    const ws = words(c.mode);
    return `<div class="ab-rlab">${ws.length} ${esc(GRADE[c.mode])} words, like <span class="ww-eg">${ws.slice(0, 5).map(esc).join(', ')}</span></div>`;
  }
  function onAct(act, el, api) {
    const R = api.round;
    if (act === 'ww-say') { if (R && R.f && !R.over) { say(R.f); const b = $('#ww-say'); if (b && b.classList) { b.classList.remove('ww-ping'); void b.offsetWidth; b.classList.add('ww-ping'); } } return; }
    if (act === 'ww-tap') { if (!R || !R.f || R.over || R.busy) return; api.answer(el.dataset.v); }
  }

  /* ---------------- grown-ups ---------------- */
  const secs = ms => (ms / 1000).toFixed(1) + ' s';
  const label = c => `Level ${MODES.indexOf(c.mode) + 1} words (${GRADE[c.mode] || ''})`;
  const trouble = (m, n) => Object.entries(m.facts).map(([k, s]) => ({ k, s, v: 2 * (s.x || 0) + (s.sl || 0) })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n || 10);
  function parent(p, m) {
    const rs = m.rounds.slice().reverse();
    const rows = rs.slice(0, 10).map(r => `<tr><td>${esc(r.d)}</td><td>${esc(label({ mode: r.mode }))}</td><td>${(r.sc || 0).toLocaleString()}</td><td>${r.ok} of ${r.n}</td><td>${r.n ? secs(r.avg) : '&ndash;'}</td><td>${r.st}</td></tr>`).join('');
    const bests = Object.entries(m.best).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(label({ mode: k.split(':')[0] }))}: <b>${v.toLocaleString()}</b>`).join(' &middot; ');
    const tr = trouble(m).map(({ k, s }) => `<li><b>${esc(k)}</b>: ${s.x ? `missed ${s.x} time${s.x === 1 ? '' : 's'}` : ''}${s.x && s.sl ? ', ' : ''}${s.sl ? `slow (5 s or more) ${s.sl} time${s.sl === 1 ? '' : 's'}` : ''}${s.ok ? ` &middot; right ${s.ok} of ${s.n}` : ''}</li>`).join('');
    return `<div class="card-a" id="ww-card"><h3>Word Whack (Ollie's Arcade)</h3><p>${rs.length ? `${rs.length} round${rs.length === 1 ? '' : 's'} kept (the newest 60).` : 'No rounds yet.'}${bests ? ' Best scores: ' + bests + '.' : ''}</p>
      ${rows ? `<div class="table-wrap"><table><thead><tr><th>Day</th><th>Words</th><th>Score</th><th>Right</th><th>Average time</th><th>Best streak</th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}
      <h4>Words missed most or slow</h4>${tr ? `<ul>${tr}</ul>` : '<p class="note">None yet.</p>'}
      <p class="note">Ollie says a sight word (the Sight Word Hopscotch lists) and she taps the mole holding it, among look-alike words. Missed and slow words come up more often.</p></div>`;
  }
  function text(p, m) {
    if (!m.rounds.length) return [];
    const L = ["Word Whack (Ollie's Arcade)", `  Rounds kept: ${m.rounds.length}. Best: ${Math.max(0, ...Object.values(m.best))}.`];
    m.rounds.slice(-5).forEach(r => L.push(`  ${r.d}: ${label({ mode: r.mode })}, score ${r.sc}, ${r.ok} of ${r.n} right, ${secs(r.avg)} average, best streak ${r.st}`));
    const t = trouble(m, 8); if (t.length) L.push('  To practise: ' + t.map(x => x.k).join(', '));
    L.push(''); return L;
  }

  /* ---------------- registering with Ollie's Arcade ---------------- */
  const NUM = ['one', 'two', 'three', 'four', 'five'];
  const NEW = { new_ww_title: 'Word Whack! Tap the word I say.' }; MODES.forEach((m, i) => { NEW['new_ww_' + m] = `Level ${NUM[i]} words!`; });
  const line = k => ({ k, t: NEW[k] });
  AB.register({
    id: 'ww', name: 'Word Whack', icon: ICON, color: ['#5fbf4a', '#8a5a3c'],
    modes: MODES.map((m, i) => ({ id: m, label: `Level ${i + 1} words`, sym: String(i + 1), color: MODE_COL[m] })),
    easy: false, input: 'custom', label, rangeHTML, onAct,
    begin, makeItem,
    rightLabel: 'Words right',
    T: { rightPause: 450 },
    lines: { title: line('new_ww_title'), mode: c => line('new_ww_' + c.mode) },
    parent, text,
    scene,
  });
  LG.ww = { LISTS, MODES, NEAR, HOMO, NEW, words, sim, distractors, soundsLike, clipOf, holesFor, makeItem, STARS, get mood() { return V.mood; } };
})(window.LG = window.LG || {});

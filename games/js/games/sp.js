/* Sound Pop (arcade game sp): a listening drill on Ollie's Arcade engine (js/arcade.js, LG.arcade). Ollie says a speech sound (the recorded
   ph_* clips, the same ones Sound Hunt uses); balloons carrying pictures float up; she pops the balloon whose picture starts (or ends) with
   that sound. The engine owns the clock, scoring (speed and streaks), waves, the HUD, the end screen, tickets, saving and the ghost.
   - Pictures: the app's own picture set (LG.art.PICS), each with its word clip (name_<id>, stretch_<id>) and its first and last sound.
     Only pictures with an unambiguous sound are used, the way Sound Hunt does it: "frog" (starts with the blend fr) never starts a
     first-sound item; pictures that end in a consonant cluster (nest, tent, gift, and milk) are left out of the last-sound mode.
   - Modes: "First sound" (3 balloons), "More balloons" (4 balloons, first sound, with look-alike sounds among the others: m/n, b/d/p,
     d/t, k/g), "Last sound" (3 balloons, end sounds t g n k s, as Sound Hunt's ending hunts). Easy: 2 balloons in any mode.
     First sound (and Easy) never offers a look-alike sound, nor a picture that ENDS with the sound (as Sound Hunt's Beginner level).
   - Item key: the sound plus the right picture ('sp:s:m:moon' first sound, 'sp:e:t:cat' last sound), so a missed or slow pair comes back.
   - Hearing: the sound is said when the balloons come up, and again from the big speaker button (it is the task, so it plays even when
     the child reads the questions herself: ph_* clips are never filtered). Right: the balloon pops with confetti, the picture drops into
     the basket and Ollie says the word stretched ("mmm... moon!"). Wrong: the balloon deflates and drifts down with a "pfft" (the engine's
     wrong sound), the tapped picture's word is said so she hears why, and the right balloon glows. A wave: Ollie spins, new colours.
   - Reduce motion: balloons appear in place (a fade), no bobbing, no confetti, no falling picture; a pop is a fade, a miss dims.
   Saved: p.arcade.sp (the engine's record). */
(function (LG) {
  const { art, audio: AU } = LG, AB = LG.arcade, D = LG.data;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));

  /* ---------------- pictures and sounds ---------------- */
  const PICS = art.PICS, BY = {}; PICS.forEach(x => { BY[x.id] = x; });
  const FIRST = PICS.filter(x => x.init.length === 1);                  // 'fr' (frog) never starts a first-sound item (as Sound Hunt)
  const NO_END = ['milk'];                                               // ends in the cluster -lk: not a clean last sound
  const cleanEnd = x => !x.cl && !NO_END.includes(x.id);
  const END_SOUNDS = ['t', 'g', 'n', 'k', 's'];
  const LAST = PICS.filter(x => END_SOUNDS.includes(x.fin) && cleanEnd(x));
  /* look-alike sounds: offered on purpose in "More balloons", never in "First sound" */
  const SIMILAR = { m: ['n'], n: ['m'], b: ['p', 'd'], p: ['b', 'd'], d: ['b', 't'], t: ['d', 'p'], k: ['g'], g: ['k'] };
  const NEAR_END = { s: ['sh'] };                                       // "fish" is never the wrong choice for an ending /s/
  const MODES = ['first', 'more', 'last'];
  const NAME = { first: 'First sound', more: 'More balloons', last: 'Last sound' };
  const NEW = { title: 'Sound Pop!', first: 'Pop the picture that starts with the sound!', more: 'More balloons! Pop the one that starts with the sound!', last: 'Pop the picture that ends with the sound!' };
  const line = k => ({ k: 'new_sp_' + k, t: NEW[k] });
  const sndPart = s => ({ k: 'ph_' + s, t: (D.SOUNDS[s] || { tts: s }).tts });
  const wordPart = id => ({ k: 'name_' + id, t: BY[id] ? BY[id].name : id });
  const stretchPart = id => ({ k: 'stretch_' + id, t: BY[id] ? BY[id].name : id });
  const letters = s => (D.SOUNDS[s] && D.SOUNDS[s].letters ? D.SOUNDS[s].letters : s);
  const count = c => (c.easy ? 2 : c.mode === 'more' ? 4 : 3);
  const keyOf = (end, s, id) => `sp:${end ? 'e' : 's'}:${s}:${id}`;

  /* every item of a mode: a sound and a picture with it */
  function listOf(mode) {
    const end = mode === 'last';
    return (end ? LAST : FIRST).map(x => { const s = end ? x.fin : x.init; return { key: keyOf(end, s, x.id), snd: s, pic: x.id, end }; });
  }
  /* the wrong balloons of an item: never a picture with the sound (where it is asked for), all different sounds */
  function others(mode, s, n, r) {
    const end = mode === 'last', sim = SIMILAR[s] || [];
    let cand = end ? PICS.filter(x => cleanEnd(x) && x.fin !== s && x.init !== s && !(NEAR_END[s] || []).includes(x.fin))
      : FIRST.filter(x => x.init !== s && x.fin !== s && (mode === 'more' || !sim.includes(x.init)));
    cand = shuffle(cand, r);
    const grp = x => (end ? x.fin || '-' : x.init), out = [], seen = new Set();
    if (mode === 'more') for (const t of shuffle(sim, r)) { if (out.length >= n) break; const x = cand.find(y => y.init === t); if (x) { out.push(x); seen.add(t); } }
    for (const x of cand) { if (out.length >= n) break; if (!seen.has(grp(x))) { seen.add(grp(x)); out.push(x); } }
    return out;
  }
  function build(mode, base, n, r = Math.random) {
    const f = others(mode, base.snd, n - 1, r);
    return { key: base.key, snd: base.snd, pic: base.pic, end: base.end, mode, answer: base.pic, input: 'custom',
      balloons: shuffle([base.pic].concat(f.map(x => x.id)), r), prompt: `<span class="sp-plain">${esc(letters(base.snd))}</span>` };
  }
  /* is a picture right for an item (the tests use it to check every balloon) */
  const fits = (f, id) => !!BY[id] && (f.end ? BY[id].fin === f.snd && cleanEnd(BY[id]) : BY[id].init === f.snd);

  function begin(R) {
    R.list = listOf(R.cfg.mode);
    R.wt = {}; R.list.forEach(x => { R.wt[x.snd] = (R.wt[x.snd] || 0) + 1; });
    Object.keys(R.wt).forEach(s => { R.wt[s] = 1 / R.wt[s]; });          // every sound equally often, whatever its number of pictures
  }
  function makeItem(ctx) {
    const R = ctx.R, last = R.f;
    const base = ctx.pick(R.list, x => R.wt[x.snd] * (last && last.snd === x.snd ? 0.2 : 1));   // seldom the same sound twice in a row
    return build(R.cfg.mode, base, count(R.cfg), ctx.r);
  }
  function clean(c) {
    c = Object.assign({ mode: 'first', easy: false }, c || {});
    if (!MODES.includes(c.mode)) c.mode = 'first';
    c.easy = !!c.easy; return c;
  }

  /* ---------------- the scene: a sky, the balloons, the speaker, Ollie and the basket ---------------- */
  const MAX_PARTS = 40, CONF = ['#ffd93d', '#ff4fa3', '#4dd4ff', '#9be15d', '#ff9f43', '#b79bff'];
  const V = { mood: 'happy', seq: 0, talk: null, caught: [], R: null };
  const SPK = `<svg viewBox="0 0 48 48" class="sp-spk" aria-hidden="true"><path d="M8 18h8l11-9v30l-11-9H8z" fill="#ff4fa3" stroke="#3b2f63" stroke-width="3" stroke-linejoin="round"/><path d="M32 17q5 7 0 14M37 12q9 12 0 24" fill="none" stroke="#3b2f63" stroke-width="3.4" stroke-linecap="round"/></svg>`;
  /* the balloon: its skin (body, knot, shine, the window) and the picture inside the window; the string hangs below */
  function balloonSVG(id) {
    const pic = art.pic(id).replace('<svg class="art"', '<svg class="sp-picart" x="16" y="13" width="68" height="68"');
    return art.mk(`<path class="sp-string" d="M50 104q-7 8 0 15t0 15" fill="none" stroke-width="2.4"/>
      <g class="sp-skin"><path class="sp-bk" d="M43 106h14l-7-9z"/><ellipse class="sp-bb" cx="50" cy="50" rx="46" ry="50"/>
      <ellipse class="ns" cx="22" cy="30" rx="6" ry="12" fill="#fff" opacity=".55" transform="rotate(25 22 30)"/>
      <circle class="sp-win" cx="50" cy="47" r="36" fill="#fff"/></g>${pic}`, '0 0 100 135', 'art sp-balart');
  }
  const colorOf = (R, i) => (i + ((R && R.level) || 1) * 2) % 6;
  function balloonsHTML(R, rise) {
    const f = R && R.f; if (!f) return '';
    return f.balloons.map((id, i) => `<button class="sp-bal sp-c${colorOf(R, i)} ${rise ? 'sp-rise' : ''}" id="sp-b-${id}" data-act="sp-pop" data-id="${id}" aria-label="${esc(BY[id].name)}" style="--i:${i}">
      <span class="sp-bob">${balloonSVG(id)}<em class="sp-pfft" aria-hidden="true">pfft</em></span></button>`).join('');
  }
  const fieldCls = R => `sp-field sp-n${R && R.f ? R.f.balloons.length : count(R ? R.cfg : {})}`;
  const letHTML = f => (f ? (f.end ? `<i>…</i>${esc(letters(f.snd))}` : `${esc(letters(f.snd))}<i>…</i>`) : '');
  const BASKET_BACK = art.mk('<ellipse cx="60" cy="22" rx="54" ry="14" fill="#8a5a3c"/><ellipse class="ns" cx="60" cy="24" rx="46" ry="9" fill="#5e3b25"/>', '0 0 120 80', 'art sp-bback');
  const BASKET_FRONT = art.mk(`<path d="M6 22q2 50 22 54h64q20-4 22-54q-54 16-108 0z" fill="#d99a5b"/>
    <path class="ns" d="M12 38q48 12 96 0M16 54q44 10 88 0" fill="none" stroke="#b8763d" stroke-width="5"/>
    <path class="ns" d="M32 30v44M52 32v44M72 32v44M90 30v42" fill="none" stroke="#b8763d" stroke-width="4" opacity=".7"/>
    <path d="M6 22q54 16 108 0" fill="none" stroke-width="3"/>`, '0 0 120 80', 'art sp-bfront');
  const caughtHTML = () => V.caught.map((id, i) => `<span class="sp-gotpic" style="--i:${i}">${art.pic(id)}</span>`).join('');
  function sayTarget(ctx, maxWait) {
    const R = ctx.R, f = R.f, my = ++V.seq; if (!f) return;
    let done = false;
    const go = () => { if (done) return; done = true; if (V.seq !== my || AB.round !== R || R.over || R.f !== f) return; V.talk = null; AU.say([sndPart(f.snd)]); };
    if (!maxWait || !V.talk || !V.talk.then) return go();
    V.talk.then(go, go); ctx.later(go, maxWait);                         // after the word that is still being said, never cutting it off
  }
  function setMood(m) { if (V.mood === m) return; V.mood = m; const o = $('#sp-ollie'); if (o) o.innerHTML = art.mascot(m); }
  function burstHTML(x, y, n) {
    let h = `<div class="sp-burst" style="left:${Math.round(x)}px;top:${Math.round(y)}px"><i class="sp-ring"></i>`;
    for (let k = 0; k < n; k++) h += `<b class="${k % 3 === 2 ? 'sp-sq' : ''}" style="--a:${Math.round(k * 360 / n + (k % 2) * 11)}deg;--r:${10 + (k * 7) % 11}cqh;--c:${CONF[k % 6]};--t:${(k % 4) * 40}deg"></b>`;
    return h + '</div>';
  }
  function addCatch(R, id) {
    if (V.R !== R) return;
    V.caught.push(id); if (V.caught.length > 3) V.caught.shift();
    const e = $('#sp-in'); if (e) e.innerHTML = caughtHTML();
    const b = $('#sp-basket'); if (b && b.classList) { b.classList.remove('sp-got'); void b.offsetWidth; b.classList.add('sp-got'); }
  }
  /* a right pop: the balloon bursts with confetti, the picture falls into the basket, Ollie says the word stretched */
  function pop(ctx, res) {
    const R = ctx.R, f = res.f, rm = reduced(), n = rm ? 0 : Math.min(MAX_PARTS, 20 + 6 * (res.mult - 1));
    ctx.fx = { inv: 'hit', parts: 0, drop: false, glow: '' };
    const bal = $('#sp-b-' + f.pic); if (bal && bal.classList) bal.classList.add('sp-hit');
    V.talk = AU.say([stretchPart(f.pic)]);
    setMood('cheer'); ctx.bump('#sp-ollie', 'sp-yay');
    const sg = $('#ab-stage'), fx = $('#sp-fx'), bk = $('#sp-basket');
    if (!sg || !bal || !fx || !sg.getBoundingClientRect || !bal.getBoundingClientRect) { ctx.later(() => addCatch(R, f.pic), 0); return null; }
    const s = sg.getBoundingClientRect(), b = bal.getBoundingClientRect(), cx = b.left + b.width / 2 - s.left, cy = b.top + b.height * 0.35 - s.top, w = b.width * 0.68;
    let h = n ? burstHTML(cx, cy, n) : '';
    if (!rm && bk && bk.getBoundingClientRect) {
      const k = bk.getBoundingClientRect(), tx = k.left + k.width / 2 - s.left, ty = k.top + k.height * 0.3 - s.top;
      h += `<span class="sp-drop" style="left:${Math.round(cx)}px;top:${Math.round(cy)}px;--w:${Math.round(w)}px;--dx:${Math.round(tx - cx)}px;--dy:${Math.round(ty - cy)}px">${art.pic(f.pic)}</span>`;
      ctx.fx.drop = true;
    }
    fx.innerHTML = h; ctx.fx.parts = n;
    ctx.later(() => addCatch(R, f.pic), ctx.fx.drop ? 560 : 0);
    return Math.max(0, b.top - s.top);
  }
  /* a wrong pop: that balloon deflates and drifts down ("pfft"), its word is said, the right one glows */
  function miss(ctx, res) {
    const f = res.f, id = String(res.val);
    ctx.fx = { inv: 'miss', parts: 0, drop: false, glow: f.pic };
    const bad = BY[id] ? $('#sp-b-' + id) : null; if (bad && bad.classList) bad.classList.add('sp-miss');
    const good = $('#sp-b-' + f.pic); if (good && good.classList) good.classList.add('sp-glow');
    const fx = $('#sp-fx'); if (fx) fx.innerHTML = '';
    if (BY[id]) V.talk = AU.say([wordPart(id)]);
    setMood('think'); ctx.bump('#sp-ollie', 'sp-nope');
  }
  const scene = {
    stageCls: 'sp-scene', away: 600,
    render(ctx, o) {
      const R = ctx.R, cd = o.cd;
      if (V.R !== R) { V.R = R; V.caught = []; }
      V.mood = 'happy';
      return `<div class="sp-sky" aria-hidden="true"><i class="sp-cloud sp-cl1"></i><i class="sp-cloud sp-cl2"></i><i class="sp-cloud sp-cl3"></i><i class="sp-sunny"></i><i class="sp-hill"></i></div>
        <button class="sp-say" id="sp-say" data-act="sp-say" aria-label="Hear the sound again">${SPK}<b class="sp-let" id="sp-let">${cd ? '' : letHTML(R.f)}</b></button>
        <div class="${fieldCls(R)}" id="sp-field">${cd ? '' : balloonsHTML(R, true)}</div>
        <div class="sp-ollie" id="sp-ollie" aria-hidden="true">${art.mascot('happy')}</div>
        <div class="sp-basket" id="sp-basket" aria-hidden="true">${BASKET_BACK}<span class="sp-in" id="sp-in">${caughtHTML()}</span>${BASKET_FRONT}</div>
        <div class="sp-fx" id="sp-fx" aria-hidden="true"></div>`;
    },
    /* the first sound waits for "Ready, set, go!" to finish (QA-5: a recorded line is never cut off) */
    onStart(ctx) {
      const R = ctx.R, t0 = Date.now(), my = ++V.seq;
      if (V.R !== R) { V.R = R; V.caught = []; }
      if (AU.readSelf && AU.readSelf()) { ctx.later(() => { if (V.seq === my) sayTarget(ctx, 0); }, 250); return; }
      let n = 0; const poll = () => { if (V.seq !== my) return; if ((AU.lastEnd || 0) >= t0 || ++n >= 16) sayTarget(ctx, 0); else ctx.later(poll, 150); };
      ctx.later(poll, 150);
    },
    onRight(ctx, res) { const y = pop(ctx, res); return y == null ? {} : { floatY: y }; },
    onWrong: (ctx, res) => miss(ctx, res),
    onWave: ctx => ctx.bump('#sp-ollie', 'sp-spin'),
    onItem(ctx) {
      const R = ctx.R, host = $('#sp-field');
      if (host) { host.className = fieldCls(R); host.innerHTML = balloonsHTML(R, true); }
      const l = $('#sp-let'); if (l) l.innerHTML = letHTML(R.f);
      const fx = $('#sp-fx'); if (fx) fx.innerHTML = '';
      const o = $('#sp-ollie'); if (o && o.classList) o.classList.remove('sp-yay', 'sp-nope', 'sp-spin');
      setMood('happy');
      sayTarget(ctx, 1500);
    },
    endIcons: R => `<span class="sp-endb" aria-hidden="true">${Array.from({ length: Math.min(3, R.right) }, (_, i) => `<i class="sp-c${(i * 2 + 1) % 6}" style="--i:${i}">${art.mk('<ellipse class="sp-bb" cx="50" cy="48" rx="40" ry="44"/><path class="sp-bk" d="M43 98h14l-7-8z"/>', '0 0 100 104', 'art')}</i>`).join('')}</span>`,
  };

  /* ---------------- the selector and taps ---------------- */
  const DESC = { first: 'Hear a sound. Pop the picture that starts with it.', more: 'Four balloons, with sounds that are alike (m and n, b d p).', last: 'Hear a sound. Pop the picture that ends with it.' };
  const rangeHTML = c => `<div class="ab-rlab sp-desc">${esc(DESC[c.mode])}${c.easy ? ' Two balloons.' : ''}</div>`;
  function onAct(act, el, api) {
    const R = api.round;
    if (act === 'sp-pop') { if (R && R.f && !R.over && !R.busy) api.answer(el.dataset.id); return; }
    if (act === 'sp-say') { if (!R || !R.f || R.over) return; V.seq++; V.talk = null; AU.say([sndPart(R.f.snd)]); const e = $('#sp-say'); if (e && e.classList) { e.classList.remove('sp-ping'); void e.offsetWidth; e.classList.add('sp-ping'); } }
  }

  const MODE_COL = { first: ['#ff5a5f', '#c9383d'], more: ['#4d96ff', '#2f6fd6'], last: ['#3fc46a', '#25963f'] };
  const ICON = art.mk(`<path d="M30 70q-4 10 2 18M68 64q6 10-2 22" fill="none" stroke-width="2.6"/>
    <ellipse cx="30" cy="40" rx="22" ry="26" fill="#ff5a5f"/><path d="M25 70h10l-5-6z" fill="#ff5a5f"/><circle class="ns" cx="30" cy="38" r="12" fill="#fff"/>
    <ellipse cx="68" cy="36" rx="22" ry="26" fill="#4d96ff"/><path d="M63 66h10l-5-6z" fill="#4d96ff"/><circle class="ns" cx="68" cy="34" r="12" fill="#fff"/>
    <path class="ns" d="M24 34q6-6 12 0M24 42q6 6 12 0" fill="none" stroke="#3b2f63" stroke-width="3"/><circle class="ns" cx="68" cy="34" r="6" fill="#ffd93d"/>
    <g class="ns" fill="#ffd93d"><path d="M86 8l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/></g>`);
  AB.register({
    id: 'sp', name: 'Sound Pop', icon: ICON, color: ['#4dd4ff', '#2f6fd6'],
    modes: MODES.map(m => ({ id: m, label: NAME[m], sym: m === 'first' ? 'm…' : m === 'more' ? 'm n' : '…t', color: MODE_COL[m] })),
    clean, label: c => NAME[c.mode] + (c.easy ? ' (easy)' : ''), rangeHTML, onAct,
    begin, makeItem, input: 'custom', easy: true, rightLabel: 'Balloons popped',
    T: { rightPause: 900, reveal: 1700, bonusMs: 6000, fast: 3500, slow: 6500 },   // time to hear the word; the speed bonus allows for the sound
    lines: { title: line('title'), mode: c => line(c.mode) },
    scene,
  });

  LG.sp = { NEW, line, MODES, NAME, FIRST, LAST, SIMILAR, NO_END, END_SOUNDS, MAX_PARTS, listOf, others, build, fits, count, clean, keyOf, sndPart, wordPart, stretchPart, letters };
  Object.defineProperties(LG.sp, { caught: { get: () => V.caught.slice() }, seq: { get: () => V.seq } });
})(window.LG = window.LG || {});

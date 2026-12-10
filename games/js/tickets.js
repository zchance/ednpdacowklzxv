/* Arcade tickets and the Prize Corner (D43).
   Earning: every finished round earns tickets from its stars. A kit game or Sound Hunt round gives 1 to 3 (the share of stars it got:
   80% or more 3, half or more 2, else 1); a trail day gives its day stars (1 to 3; a failed "I know this!" challenge 1); Math Blast's
   1 to 10 stars become 1 to 5 (half, rounded up; a round with answers but none right 1). The first play of a game each day adds 1
   ("New game today!"). Only the first X plays of each game a day earn (X is the grown-up setting p.settings.tixMax: 1 to 10, 0 = no
   limit, 3 by default); she can always play on. A trail day counts as a play of that trail ('tr:<trail>'), so the trail's own rounds do
   not count as plays of the games they use. A round left part way, a warm-up check and a Math Blast round with no answer earn nothing.
   Days are the local days of S.today(), so they turn over at local midnight.
   Prizes (the Prize Corner, screen 'prize'): things Ollie wears (drawn by art.mascot through LG.art.HATS / LG.art.hat), rocket paint and
   decorations for Math Blast (LG.tix.look), hub backgrounds (LG.tix.hubClass) and gold stickers (a book of their own in My Stickers; the
   earned books are not touched). A prize bought is kept. With tickets turned off (p.settings.tickets false) nothing of this is shown or
   worn and nothing is earned; what was earned and bought is kept for when it is turned on again.
   Saved on the profile as p.tix (js/store.js normTix), so it goes into backups and comes back with them. */
(function (LG) {
  const S = LG.store, AU = LG.audio, art = LG.art, D = LG.data;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const INK = '#3b2f63';
  const T = {};

  /* ---------------- voice lines (tools/new-clips/tix.json); instructions go through AU.instr so reading mode keeps them quiet ---------------- */
  const NEW = {
    new_tix_earned: 'You earned tickets!',
    new_tix_bonus: 'New game today! Bonus ticket!',
    new_tix_try: 'Try a different game for more tickets!',
    new_tix_welcome: 'Welcome to the Prize Corner!',
    new_tix_buy: 'Do you want to buy it?',
    new_tix_yours: "It's yours!",
    new_tix_gold: 'Gold stickers!',
  };
  const line = k => ({ k, t: NEW[k] });
  const INSTR = { new_tix_try: 1, new_tix_welcome: 1, new_tix_buy: 1 };
  const part = k => (INSTR[k] ? AU.instr(line(k)) : line(k));

  /* ---------------- the prizes ----------------
     Prices: starters 5 to 10 (a day or two), middle 20 to 40 (a few days), big goals 60 to 100 (one to two weeks of varied play).
     A day of varied play with the limit of 3 is about 12 to 18 tickets (see README "Arcade tickets and the Prize Corner"). */
  const CAT = [
    { id: 'bow', kind: 'hat', name: 'Bow', price: 5 },
    { id: 'flower', kind: 'hat', name: 'Flower', price: 8 },
    { id: 'cap', kind: 'hat', name: 'Cap', price: 10 },
    { id: 'party', kind: 'hat', name: 'Party hat', price: 20 },
    { id: 'shades', kind: 'hat', name: 'Sunglasses', price: 30 },
    { id: 'crown', kind: 'hat', name: 'Crown', price: 60 },
    { id: 'wizard', kind: 'hat', name: 'Wizard hat', price: 80 },
    { id: 'helmet', kind: 'hat', name: 'Space helmet', price: 100 },
    { id: 'p_red', kind: 'paint', name: 'Red rocket', price: 6 },
    { id: 'p_green', kind: 'paint', name: 'Green rocket', price: 10 },
    { id: 'p_purple', kind: 'paint', name: 'Purple rocket', price: 20 },
    { id: 'p_pink', kind: 'paint', name: 'Pink rocket', price: 25 },
    { id: 'p_gold', kind: 'paint', name: 'Gold rocket', price: 90 },
    { id: 'd_stripes', kind: 'deco', name: 'Rocket stripes', price: 20 },
    { id: 'd_stars', kind: 'deco', name: 'Rocket stars', price: 30 },
    { id: 'd_flag', kind: 'deco', name: 'Rocket flag', price: 40 },
    { id: 'bg_candy', kind: 'bg', name: 'Candy stripes', price: 40 },
    { id: 'bg_sea', kind: 'bg', name: 'Under the sea', price: 60 },
    { id: 'bg_jungle', kind: 'bg', name: 'Jungle', price: 70 },
    { id: 'bg_space', kind: 'bg', name: 'Starry night', price: 100 },
    { id: 'g_star', kind: 'gold', name: 'Gold star', price: 25 },
    { id: 'g_heart', kind: 'gold', name: 'Gold heart', price: 30 },
    { id: 'g_rocket', kind: 'gold', name: 'Gold rocket sticker', price: 40 },
    { id: 'g_trophy', kind: 'gold', name: 'Gold trophy', price: 60 },
    { id: 'g_crown', kind: 'gold', name: 'Gold crown', price: 80 },
    { id: 'g_ollie', kind: 'gold', name: 'Gold Ollie', price: 100 },
  ];
  const BY = Object.fromEntries(CAT.map(x => [x.id, x]));
  const SLOT = { hat: 'hat', paint: 'paint', deco: 'deco', bg: 'bg' };   // gold stickers are kept, not worn
  const TABS = [
    { id: 'hat', kinds: ['hat'], name: 'For Ollie' },
    { id: 'rocket', kinds: ['paint', 'deco'], name: 'Rocket' },
    { id: 'bg', kinds: ['bg'], name: 'Backgrounds' },
    { id: 'gold', kinds: ['gold'], name: 'Gold stickers' },
  ];

  /* ---------------- drawing ---------------- */
  const star = (cx, cy, R, r, fill, cls = '') => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return `<path${cls ? ` class="${cls}"` : ''} d="${d}z" fill="${fill}"/>`; };
  const spark = (x, y, s) => `<path class="ns" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}z" fill="#fff"/>`;
  /* Things Ollie wears, in the mascot's own coordinates (viewBox -14 -6 148 150: the top of his head is at y 31, his ear tufts at
     (35.6, 15) and (84.4, 15), his eyes at (43, 58) and (77, 58) r 17). Nothing covers his beak; the sunglasses are see-through. */
  const HATS = {
    bow: () => `<path d="M60 29L45 19Q40 29 45 39z" fill="#ff5fa8"/><path d="M60 29L75 19Q80 29 75 39z" fill="#ff5fa8"/><circle cx="60" cy="29" r="5.5" fill="#ff8fc7"/>`,
    flower: () => [0, 72, 144, 216, 288].map(a => `<ellipse cx="38" cy="21" rx="5" ry="8" fill="#fff" transform="rotate(${a} 38 29)"/>`).join('') + `<circle cx="38" cy="29" r="5.5" fill="#ffd93d"/>`,
    cap: () => `<path d="M33 36Q33 9 60 9T87 36z" fill="#ff5a5f"/><path d="M80 33Q94 30 103 36Q101 41 80 39z" fill="#e0434a"/><circle cx="60" cy="9" r="3.5" fill="#ffd93d"/><path d="M44 24Q48 16 56 14" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".7"/>`,
    party: () => `<g transform="rotate(10 60 32)"><path d="M60 0L46 32h28z" fill="#9b6bff"/><path d="M53 16h14M49.5 24h21" fill="none" stroke="#ffd93d" stroke-width="4"/><circle cx="60" cy="0" r="5" fill="#ff5fa8"/></g>`,
    shades: () => `<path d="M26 51Q26 45 33 45H52Q59 45 59 51V59Q59 70 43 70Q26 70 26 59z" fill="#2a2550" fill-opacity=".42"/><path d="M61 51Q61 45 68 45H87Q94 45 94 51V59Q94 70 77 70Q61 70 61 59z" fill="#2a2550" fill-opacity=".42"/>
      <path d="M59 52Q60 48 61 52M26 50L17 46M94 50L103 46" fill="none"/><path d="M31 53L37 48M66 53L72 48" fill="none" stroke="#fff" stroke-width="2.5"/>`,
    crown: () => `<path d="M42 35L39 15L50 24L60 8L70 24L81 15L78 35z" fill="#ffd93d"/><circle cx="50" cy="30" r="3" fill="#ff5a5f"/><circle cx="60" cy="28" r="3.5" fill="#4d96ff"/><circle cx="70" cy="30" r="3" fill="#3fc46a"/>`,
    wizard: () => `<ellipse cx="60" cy="33" rx="31" ry="6" fill="#6a3fc4"/><path d="M42 33Q52 18 58 4Q62 -3 72 -2Q66 3 66 10Q68 22 78 33z" fill="#8a5cf0"/>${star(55, 23, 5, 2.2, '#ffd93d')}${star(66, 14, 3.6, 1.6, '#ffd93d')}`,
    helmet: () => `<circle cx="60" cy="58" r="49" fill="#bfe8ff" fill-opacity=".25"/><path d="M17.6 82.5A49 49 0 0 0 102.4 82.5" fill="none" stroke="#9aa7c7" stroke-width="6"/>
      <path d="M28 34Q40 16 58 13" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".85"/><path d="M60 9V0" fill="none"/><circle cx="60" cy="-2" r="3.5" fill="#ff5a5f"/>`,
  };
  const G1 = '#ffc61a', G2 = '#fff1a8', G3 = '#e09a00';
  const GOLD = {
    g_star: () => star(50, 54, 44, 20, G1) + star(50, 54, 26, 12, G2, 'ns') + `<circle class="ns" cx="43" cy="53" r="3.2" fill="${INK}"/><circle class="ns" cx="57" cy="53" r="3.2" fill="${INK}"/><path d="M44 61Q50 66 56 61" fill="none"/>` + spark(84, 16, 8) + spark(16, 84, 6),
    g_heart: () => `<path d="M50 88C20 66 8 50 8 34C8 20 19 10 31 10C40 10 46 15 50 22C54 15 60 10 69 10C81 10 92 20 92 34C92 50 80 66 50 88z" fill="${G1}"/><path d="M20 32Q22 20 34 18" fill="none" stroke="${G2}" stroke-width="6"/>` + spark(82, 14, 8),
    g_trophy: () => `<path d="M28 18H14V24A14 14 0 0 0 28 38M72 18H86V24A14 14 0 0 1 72 38" fill="none" stroke-width="5"/><path d="M28 10H72V34A22 22 0 0 1 28 34z" fill="${G1}"/><path d="M44 55H56V70H44z" fill="${G3}"/><rect x="30" y="70" width="40" height="16" rx="4" fill="${G1}"/>` + star(50, 30, 11, 5, G2) + spark(84, 76, 7),
    g_rocket: () => `<path d="M40 62Q50 96 60 62z" fill="#ff9f43"/><path d="M32 50L16 74L34 68zM68 50L84 74L66 68z" fill="${G3}"/><path d="M50 6C66 18 72 38 68 64H32C28 38 34 18 50 6z" fill="${G1}"/><circle cx="50" cy="34" r="9" fill="#bfe8ff"/>` + spark(84, 18, 8),
    g_crown: () => `<path d="M14 76L8 28L30 46L50 16L70 46L92 28L86 76z" fill="${G1}"/><rect x="14" y="70" width="72" height="14" rx="4" fill="${G3}"/><circle cx="50" cy="56" r="6" fill="#ff5a5f"/><circle cx="30" cy="62" r="4" fill="#4d96ff"/><circle cx="70" cy="62" r="4" fill="#3fc46a"/>` + spark(88, 12, 8),
    g_ollie: () => `<circle cx="50" cy="50" r="44" fill="${G1}"/><circle class="ns" cx="50" cy="50" r="36" fill="${G2}"/><path d="M30 36L34 18L44 30zM70 36L66 18L56 30z" fill="${G3}"/><ellipse cx="50" cy="58" rx="24" ry="27" fill="${G3}"/>
      <circle cx="41" cy="50" r="8.5" fill="#fff"/><circle cx="59" cy="50" r="8.5" fill="#fff"/><circle class="ns" cx="42" cy="51" r="4" fill="${INK}"/><circle class="ns" cx="58" cy="51" r="4" fill="${INK}"/><path d="M46 60H54L50 66z" fill="#ff9f2e"/>` + spark(86, 14, 7),
  };
  const ticket = () => art.icon('ticket');
  const look0 = { hull: '#4d96ff', fin: '#ff7a1a', nose: '#ffd93d', deco: null };
  const PAINT = { p_red: { hull: '#ff5a5f', fin: '#ffd93d', nose: '#ff9f43' }, p_green: { hull: '#3fc46a', fin: '#ffb800', nose: '#ffd93d' }, p_purple: { hull: '#9b6bff', fin: '#ff8fc7', nose: '#ffd93d' }, p_pink: { hull: '#ff8fc7', fin: '#9b6bff', nose: '#7df9ff' }, p_gold: { hull: '#ffc61a', fin: '#ff7a1a', nose: '#fff1a8' } };
  /* the rocket's paint and decoration for Math Blast (js/games/mb.js shipSVG), in the ship's coordinates (viewBox 0 0 160 130) */
  const DECO = {
    d_stripes: () => `<path d="M28 86Q80 72 132 86M24 100Q80 112 136 100" fill="none" stroke="#fff" stroke-width="5"/>`,
    d_stars: () => star(48, 93, 8.5, 3.6, '#fff') + star(80, 97, 8.5, 3.6, '#fff') + star(112, 93, 8.5, 3.6, '#fff'),
    d_flag: () => `<path d="M80 22V0" fill="none" stroke-width="3"/><path d="M80 1Q90 -1 101 5Q90 9 80 11z" fill="#ff5a5f"/><path class="ns" d="M84 3.5L90 3.5M84 8L93 7" fill="none" stroke="#fff" stroke-width="2"/>`,
  };

  /* ---------------- the profile's tickets ---------------- */
  const on = p => !!(p && (!p.settings || p.settings.tickets !== false));
  const of = p => { if (!p.tix || !p.tix.days) p.tix = S.normTix(p.tix); return p.tix; };
  const limit = p => { const v = p && p.settings ? p.settings.tixMax : 3; return v === 0 ? 0 : Number.isFinite(+v) && +v >= 1 ? Math.min(10, Math.floor(+v)) : 3; };
  const todayOf = p => { const t = of(p), d = S.today(); return t.days[d] || {}; };
  const wearing = (p, slot) => { if (!on(p)) return null; const w = of(p).wear[slot]; return w && of(p).own.includes(w) ? w : null; };
  const cur = () => (S.current ? S.current() : null);

  /* tickets for a round's stars: 1 to 3 from the share of stars it got */
  const share = (got, n) => (!(n > 0) ? 1 : got / n >= 0.8 ? 3 : got / n >= 0.5 ? 2 : 1);
  /* Math Blast: 1 to 10 stars become 1 to 5; answers with none right 1; no answer at all 0 */
  const mbAmount = (stars, total) => (stars > 0 ? Math.min(5, Math.ceil(stars / 2)) : total > 0 ? 1 : 0);
  /* the games a kind word at the limit can suggest: the hub games that can be played, and the Adventure Map ('map') */
  /* Ollie's Arcade (js/arcade.js): each arcade game counts as its own game, key 'ab:<id>'; the Arcade tile itself is not one */
  const arcadeGames = () => (LG.arcade ? LG.arcade.games().map(g => 'ab:' + g.id) : []);
  const hubGames = () => D.GAMES.filter(g => g.hub !== false && g.play && g.id !== 'arcade').map(g => g.id).concat(arcadeGames());
  /* a ticket key's name, colours and icon (kit games and Sound Hunt, arcade games 'ab:<id>', trails 'tr:<id>') */
  function keyInfo(k) {
    if (k === 'map') return { name: "Ollie's Adventure Map", a: '#ffb800', b: '#e07a00', icon: art.icon('trail') };
    if (String(k).startsWith('ab:')) { const g = LG.arcade && LG.arcade.game(k.slice(3)); return g ? { name: g.name, a: g.color[0], b: g.color[1], icon: g.icon } : { name: k, a: '#ff4fa3', b: '#7b3fe4', icon: art.icon('arcade') }; }
    if (String(k).startsWith('tr:')) return { name: ((LG.trail && LG.trail.TRAILS[k.slice(3)]) || { name: k }).name, a: '#ffb800', b: '#e07a00', icon: art.icon('trail') };
    const g = D.GAMES.find(x => x.id === k); return g ? { name: g.name, a: g.a, b: g.b, icon: art.icon(k) } : { name: k, a: '#888', b: '#555', icon: '' };
  }
  /* how many more plays of a game earn tickets today (null: no limit or tickets off) */
  const playsLeft = (p, key) => { const max = limit(p); if (!on(p) || !max) return null; return Math.max(0, max - (todayOf(p)[key] || 0)); };
  function suggest(p, key, n = 3) {
    const d = todayOf(p), trailed = Object.keys(d).some(k => k.startsWith('tr:'));
    const c = hubGames().filter(id => id !== key && !d[id]).concat(trailed || String(key).startsWith('tr:') ? [] : ['map']);
    for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; }
    return c.slice(0, n);
  }
  /* A finished round of game `key` that earned `base` tickets from its stars. Counts the play and gives what it earns.
     Returns null when tickets are off or the round earns nothing, else { key, base, bonus, got, was, n, play, max, atLimit, sugg }. */
  function earn(p, key, base) {
    if (!p || !on(p) || !(base > 0)) return null;
    const t = of(p), day = S.today(), d = t.days[day] = t.days[day] || {}, before = d[key] || 0, max = limit(p);
    d[key] = before + 1;
    const ds = Object.keys(t.days).sort(); ds.slice(0, -14).forEach(x => delete t.days[x]);
    const counts = !max || before < max, bonus = counts && before === 0 ? 1 : 0, got = counts ? Math.round(base) + bonus : 0;
    const was = t.n; t.n += got; t.got += got;
    const atLimit = !!max && d[key] >= max;
    S.save();
    return { key, base: counts ? Math.round(base) : 0, bonus, got, was, n: t.n, play: d[key], max, atLimit, sugg: atLimit ? suggest(p, key) : [] };
  }
  /* the end of a kit round (js/app.js finishMini): a trail day once it is over, otherwise the game itself */
  function fromKit(p, res, info) {
    if (!res) return null;
    if (res.trail) {
      if (!info || info.more) return null;   // a trail counts by the day, not by its parts
      return earn(p, 'tr:' + res.trail.tr, Math.max(1, Math.min(3, info.stars || 0)));
    }
    return earn(p, res.game, share(res.stars, res.total));
  }
  const fromSH = (p, stars) => earn(p, 'sh', share(stars, 6));   // Sound Hunt: three hunts, two stars each
  /* an arcade round (js/arcade.js): 1 to 10 stars become 1 to 5 tickets, counted for that arcade game ('ab:<id>') */
  const fromArcade = (p, id, stars, total) => earn(p, 'ab:' + id, mbAmount(stars, total));
  const fromMB = (p, stars, total) => fromArcade(p, 'mb', stars, total);

  /* ---------------- buying and wearing ---------------- */
  function buy(p, id) {
    const x = BY[id]; if (!p || !on(p) || !x) return { ok: false, why: 'none' };
    const t = of(p);
    if (t.own.includes(id)) return { ok: false, why: 'owned' };
    if (t.n < x.price) return { ok: false, why: 'short', need: x.price - t.n };
    t.n -= x.price; t.spent += x.price; t.own.push(id);
    if (SLOT[x.kind]) t.wear[SLOT[x.kind]] = id;   // a new thing is put on at once
    t.log.push({ d: S.today(), buy: id, price: x.price }); t.log = t.log.slice(-30);
    S.save(); return { ok: true, n: t.n };
  }
  /* put on an owned prize, or take it off if it is on */
  function wear(p, id) {
    const x = BY[id], slot = x && SLOT[x.kind]; if (!p || !slot || !of(p).own.includes(id)) return false;
    const t = of(p); t.wear[slot] = t.wear[slot] === id ? null : id; S.save(); return true;
  }
  /* a grown-up adds or takes away tickets (never below 0) */
  function adjust(p, delta) {
    const t = of(p), was = t.n; t.n = Math.max(0, t.n + Math.round(delta)); const ch = t.n - was;
    if (ch) { if (ch > 0) t.got += ch; t.log.push({ d: S.today(), adj: ch }); t.log = t.log.slice(-30); S.save(); }
    return ch;
  }

  /* ---------------- what the rest of the app draws ---------------- */
  art.HATS = HATS;
  art.hat = () => { const p = cur(); return p ? wearing(p, 'hat') : null; };
  art.goldSticker = id => (GOLD[id] ? art.mk(GOLD[id]()) : '');
  function look(p, over) {
    p = p === undefined ? cur() : p;
    const o = Object.assign({ paint: p ? wearing(p, 'paint') : null, deco: p ? wearing(p, 'deco') : null }, over || {});
    return Object.assign({}, look0, PAINT[o.paint] || {}, { deco: o.deco && DECO[o.deco] ? o.deco : null });
  }
  const decoSVG = id => (DECO[id] ? DECO[id]() : '');
  const hubClass = p => { const b = p && wearing(p, 'bg'); return b ? 'tixbg-' + b.slice(3) : ''; };

  /* ---------------- sounds and the flying tickets ---------------- */
  T._mk = u => new Audio(u);   // the tests swap this
  function coin() {
    const p = cur(); if (p && p.settings && p.settings.sfx === false) return;
    try { const a = T._mk('audio/arcade/coin.mp3'); if (!a) return; a.volume = 0.55; const pr = a.play && a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
  }
  const MAX_FLY = 40, flying = new Set();
  const reduced = () => !!(document.body && document.body.classList && document.body.classList.contains('rm'));
  const $id = id => document.getElementById(id);
  /* the ticket row for an end screen: "+3" tickets, the bonus, the counter; then the kind word at the limit with games to try */
  function rowHTML(r, lim) {
    if (!r) return '';
    const start = reduced() || !r.got ? r.n : r.was;
    const tiles = !lim && r.atLimit && r.sugg.length ? `<div class="tix-sugg">${r.sugg.map(id => { const g = keyInfo(id);
      return `<button class="tix-tile" data-act="tix-go" data-id="${esc(id)}" style="--a:${g.a};--b:${g.b}" aria-label="${esc(g.name)}">${g.icon}</button>`; }).join('')}</div>` : '';
    return `<div class="tix-row">${r.got ? `<span class="tix-plus" id="tix-from"><b>+${r.got}</b>${ticket()}</span>` : ''}${r.bonus ? '<span class="tix-new">New game today! +1</span>' : ''}
      <span class="count tix-count" aria-label="${r.n} tickets">${ticket()}<b id="tix-n">${start}</b></span></div>
      ${r.atLimit && !lim ? `<div class="tix-lim"><p>Ticket limit for this game today. Try a different game for more tickets!</p>${tiles}</div>` : ''}`;
  }
  /* what Ollie says about the tickets at the end of a round */
  const parts = (r, lim) => (!r ? [] : [].concat(r.got ? [part('new_tix_earned')] : [], r.bonus ? [part('new_tix_bonus')] : [], r.atLimit && !lim && r.sugg.length ? [part('new_tix_try')] : []));
  /* the tickets fly from "+3" into the counter, which counts up with the coin sound; with reduced motion the counter just shows the total */
  function animate(r) {
    if (!r || r.shown) return; r.shown = true;
    const to = $id('tix-n'); if (!r.got) return;
    if (reduced()) { if (to) to.textContent = r.n; coin(); return; }
    setTimeout(() => {
      const from = $id('tix-from'), box = to; if (!from || !box || !from.getBoundingClientRect) { if (box) box.textContent = r.n; return; }
      const a = from.getBoundingClientRect(), b = box.getBoundingClientRect(), k = Math.min(r.got, 12, MAX_FLY - flying.size);
      if (k <= 0) { box.textContent = r.n; coin(); return; }
      for (let i = 0; i < k; i++) {
        const el = document.createElement('i'); el.className = 'tix-fly'; el.innerHTML = ticket();
        el.style.left = (a.left + a.width / 2) + 'px'; el.style.top = (a.top + a.height / 2) + 'px';
        if (el.style.setProperty) { el.style.setProperty('--dx', Math.round(b.left + b.width / 2 - a.left - a.width / 2) + 'px'); el.style.setProperty('--dy', Math.round(b.top + b.height / 2 - a.top - a.height / 2) + 'px'); el.style.setProperty('--d', (i * 0.14).toFixed(2) + 's'); }
        document.body.appendChild(el); flying.add(el);
        setTimeout(() => {
          if (el.remove) el.remove(); flying.delete(el);
          box.textContent = r.was + Math.round(r.got * (i + 1) / k); coin();
          if (box.parentNode && box.parentNode.classList) { box.parentNode.classList.remove('bump'); void box.parentNode.offsetWidth; box.parentNode.classList.add('bump'); }
        }, 620 + i * 140);
      }
    }, 1100);
  }

  /* ---------------- the Prize Corner ---------------- */
  let tab = 'hat';
  const picOf = (x, p) => x.kind === 'hat' ? art.mascot('happy', x.id)
    : x.kind === 'paint' ? (LG.mb && LG.mb.shipArt ? LG.mb.shipArt('happy', look(p, { paint: x.id })) : '')
    : x.kind === 'deco' ? (LG.mb && LG.mb.shipArt ? LG.mb.shipArt('happy', look(p, { deco: x.id })) : '')
    : x.kind === 'bg' ? `<span class="tix-bgprev tixbg-${x.id.slice(3)}"><i></i><i></i><i></i><i></i></span>`
    : art.goldSticker(x.id);
  const UI = () => (LG.kit && LG.kit.api && LG.kit.api.UI) || {};
  function card(p, x) {
    const t = of(p), own = t.own.includes(x.id), slot = SLOT[x.kind], isOn = own && slot && t.wear[slot] === x.id, need = x.price - t.n;
    const state = own ? (isOn ? 'own on' : 'own') : need > 0 ? 'poor' : 'can';
    const label = own ? (slot ? (isOn ? `${x.name}: wearing it. Tap to take it off` : `${x.name}: yours. Tap to use it`) : `${x.name}: yours`) : need > 0 ? `${x.name}: ${x.price} tickets, ${need} more needed` : `${x.name}: ${x.price} tickets`;
    const foot = own ? `<span class="tix-mine">${UI().check || ''}${isOn ? '<b>On</b>' : ''}</span>`
      : need > 0 ? `<span class="tix-price need">${ticket()}<b>${need}</b><small>more</small><i class="tix-bar" style="--f:${(t.n / x.price).toFixed(2)}"></i></span>`
      : `<span class="tix-price">${ticket()}<b>${x.price}</b></span>`;
    return `<button class="tix-card ${state} k-${x.kind}" data-act="tix-item" data-id="${x.id}" aria-label="${esc(label)}"${need > 0 && !own ? ' aria-disabled="true"' : ''}><span class="tix-pic">${picOf(x, p)}</span>${foot}</button>`;
  }
  function render() {
    const p = cur(); if (!p || !on(p)) { if (LG.app) LG.app.nav('hub', false); return; }
    const t = of(p), $app = $id('app'), tb = TABS.find(x => x.id === tab) || TABS[0];
    const icons = { hat: art.mascot('happy'), rocket: LG.mb && LG.mb.shipArt ? LG.mb.shipArt('happy', look(p)) : '', bg: `<span class="tix-bgprev ${hubClass(p) || 'tixbg-plain'}"><i></i><i></i><i></i><i></i></span>`, gold: GOLD.g_star ? art.goldSticker('g_star') : '' };
    $app.innerHTML = `<section class="tix-shop">
      <header class="tix-top"><button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI().home || ''}</button>
        <h1>Prize Corner</h1><span class="count tix-count big" aria-label="${t.n} tickets">${ticket()}<b>${t.n}</b></span></header>
      <nav class="tix-tabs">${TABS.map(x => `<button class="tix-tab ${x.id === tb.id ? 'on' : ''}" data-act="tix-tab" data-tab="${x.id}" aria-label="${esc(x.name)}" aria-pressed="${x.id === tb.id}"><span>${icons[x.id]}</span><small>${esc(x.name)}</small></button>`).join('')}</nav>
      <div class="tix-grid">${CAT.filter(x => tb.kinds.includes(x.kind)).map(x => card(p, x)).join('')}</div></section>`;
  }
  function open(which) {
    const p = cur(); if (!p || !on(p)) return;
    if (which && TABS.some(x => x.id === which)) tab = which;
    LG.app.nav('prize'); AU.say(part('new_tix_welcome'));
  }
  function ask(id) {
    const p = cur(), x = BY[id]; if (!p || !x) return;
    const $ov = $id('overlay');
    $ov.innerHTML = `<div class="modal"><div class="panel tix-ask" role="alertdialog" aria-label="${esc(`Buy the ${x.name.toLowerCase()} for ${x.price} tickets?`)}">
      <div class="tix-ask-pic k-${x.kind}">${picOf(x, p)}</div>
      <p>Buy the <b>${esc(x.name.toLowerCase())}</b> for <span class="tix-inl">${ticket()}<b>${x.price}</b></span> tickets?</p>
      <div class="cel-btns"><button class="btn huge" data-act="tix-yes" data-id="${x.id}" aria-label="Yes" style="--c:#3fc46a;--cd:#25963f">${UI().check || 'Yes'}</button>
        <button class="btn huge" data-act="tix-no" aria-label="No" style="--c:#e0525a;--cd:#b0343c">${UI().x || 'No'}</button></div></div></div>`;
    AU.say(part('new_tix_buy'));
  }
  function yay(id) {
    const p = cur(), x = BY[id], $ov = $id('overlay');
    const bits = reduced() ? '' : `<div class="confetti" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${((i * 7) % 10 / 10).toFixed(1)}s;--t:${(2.2 + (i % 5) * 0.4).toFixed(1)}s;background:${['#ffd93d', '#ff8fc7', '#6aa9ff', '#9be15d', '#ff9f43', '#b79bff'][i % 6]}"></i>`).join('')}</div>`;
    $ov.innerHTML = `<div class="modal tix-yay" data-act="tix-close">${bits}<div class="tix-yay-in"><div class="tix-yay-pic k-${x.kind}">${picOf(x, p)}</div>
      <div class="tix-yay-o"><div class="cel-pip small">${art.mascot('cheer')}</div><div class="bubble">It's yours!</div></div></div></div>`;
    if (LG.audio && LG.audio.sfx) LG.audio.sfx('win', !p || p.settings.sfx);
    AU.say(part('new_tix_yours'));
    setTimeout(() => { if ($ov.querySelector && $ov.querySelector('.tix-yay')) close(); }, 2600);
  }
  function close() { const $ov = $id('overlay'); $ov.innerHTML = ''; if (LG.app && LG.app.screen === 'prize') render(); }
  function tapItem(id, el) {
    const p = cur(), x = BY[id]; if (!p || !x) return;
    const t = of(p);
    if (t.own.includes(id)) { if (SLOT[x.kind]) { wear(p, id); if (LG.audio.sfx) LG.audio.sfx('ok', p.settings.sfx); render(); } else AU.say({ k: 'ok', t: 'Nice sticker!' }); return; }
    if (t.n < x.price) { if (LG.audio.sfx) LG.audio.sfx('soft', p.settings.sfx); if (el && el.classList) { el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); } return; }
    ask(id);
  }
  /* from a suggested game at the limit: start that game as its hub tile would */
  function go(id) {
    $id('overlay').innerHTML = '';
    if (id === 'map') { if (LG.trail) LG.trail.open(); return; }
    if (String(id).startsWith('ab:') && LG.arcade) { LG.app.nav('hub', false); return LG.arcade.open(id.slice(3)); }
    if (LG.app && LG.app.tileTap) { LG.app.nav('hub', false); LG.app.tileTap(id); }
  }

  /* ---------------- sticker book: the gold book ---------------- */
  const GOLD_IDS = CAT.filter(x => x.kind === 'gold').map(x => x.id);
  function goldTab(p, sel) {
    if (!on(p)) return '';
    const n = GOLD_IDS.filter(id => of(p).own.includes(id)).length;
    return `<button class="book-tab gold ${sel ? 'on' : ''} ${n === GOLD_IDS.length ? 'full' : ''}" data-act="book" data-i="gold" style="--a:#e09a00" aria-label="Gold stickers"><i>${n === GOLD_IDS.length ? '★' : n}</i><span>Gold stickers</span></button>`;
  }
  function goldAlbum(p) {
    const own = new Set(of(p).own), n = GOLD_IDS.filter(id => own.has(id)).length;
    return `<div class="book-title gold" style="--a:#e09a00">Gold stickers <small>${n}/${GOLD_IDS.length}</small></div>
      <div class="album gold">${GOLD_IDS.map(id => own.has(id) ? `<button class="slot got gold" data-act="sticker-tap" data-id="${id}" aria-label="Sticker: ${esc(BY[id].name)}">${art.goldSticker(id)}</button>` : `<button class="slot tix-slot" data-act="tix-shop" data-tab="gold" aria-label="Get it in the Prize Corner">${ticket()}</button>`).join('')}</div>`;
  }

  /* ---------------- grown-ups ---------------- */
  function parentCard(p) {
    const t = of(p), lim = limit(p), d = todayOf(p), played = Object.keys(d).map(k => `${keyInfo(k).name} ${d[k]}`).join(', ');
    const owned = t.own.map(id => BY[id] ? BY[id].name : id).join(', ');
    const worn = ['hat', 'paint', 'deco', 'bg'].map(s => t.wear[s] && BY[t.wear[s]] ? BY[t.wear[s]].name : '').filter(Boolean).join(', ');
    const log = t.log.slice(-5).reverse().map(x => `<li>${esc(x.d)}: ${x.buy ? `bought ${esc((BY[x.buy] || { name: x.buy }).name)} (${x.price})` : `${x.adj > 0 ? '+' : ''}${x.adj} by a grown-up`}</li>`).join('');
    return `<div class="card-a tix-card-a"><h3>Arcade tickets and the Prize Corner</h3>
      <p>Tickets now <b>${t.n}</b> · earned in all ${t.got} · spent ${t.spent}${played ? ` · today: ${esc(played)}` : ''}</p>
      <p class="note">Owned: ${esc(owned || 'nothing yet')}${worn ? `. In use: ${esc(worn)}` : ''}.</p>
      <label class="row"><input type="checkbox" data-set="tickets" ${on(p) ? 'checked' : ''}> Arcade tickets and the Prize Corner</label>
      <label class="row">Plays of each game that earn tickets each day <select data-set="tixMax">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 0].map(v => `<option value="${v}" ${lim === v ? 'selected' : ''}>${v ? v : 'No limit'}</option>`).join('')}</select></label>
      <div class="row">Add or take away tickets: ${[-10, -1, 1, 10].map(v => `<button class="mini" data-act="tix-adj" data-v="${v}" data-pid="${esc(p.id)}">${v > 0 ? '+' : '−'}${Math.abs(v)}</button>`).join(' ')}</div>
      ${log ? `<ul class="tix-log">${log}</ul>` : ''}
      <p class="note">A finished round earns 1 to 3 tickets from its stars (Ollie's Arcade games 1 to 5, each arcade game counted on its own), plus 1 for the first play of a game each day. Only the first plays of each game each day earn (the number above), so trying different games earns more; she can always play on. A trail day counts as one play of its trail. Turned off, tickets and prizes are hidden and nothing is earned; what she has is kept.</p></div>`;
  }
  const textLines = p => { const t = of(p); return [`Arcade tickets: ${t.n} now, ${t.got} earned, ${t.spent} spent${on(p) ? '' : ' (turned off)'}. Prizes: ${t.own.length ? t.own.map(id => (BY[id] || { name: id }).name).join(', ') : 'none'}.`, '']; };

  /* ---------------- taps ---------------- */
  function onClick(e) {
    const el = e.target && e.target.closest && e.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act; if (!/^tix-/.test(a)) return;
    switch (a) {
      case 'tix-shop': open(el.dataset.tab); break;
      case 'tix-tab': tab = el.dataset.tab; render(); break;
      case 'tix-item': tapItem(el.dataset.id, el); break;
      case 'tix-yes': { const p = cur(), r = buy(p, el.dataset.id); if (r.ok) yay(el.dataset.id); else close(); break; }
      case 'tix-no': close(); break;
      case 'tix-close': close(); break;
      case 'tix-go': go(el.dataset.id); break;
      case 'tix-adj': { const p = S.profile(el.dataset.pid); if (!p) break; const ch = adjust(p, Number(el.dataset.v)); if (LG.app && LG.app.nav) LG.app.nav('parent', false); if (LG.app && LG.app.toast) LG.app.toast(ch ? `Tickets ${ch > 0 ? '+' : ''}${ch}: now ${of(p).n}` : 'No change'); break; }
    }
  }
  const $a = $id('app'), $o = $id('overlay');
  if ($a && $a.addEventListener) $a.addEventListener('click', onClick);
  if ($o && $o.addEventListener) $o.addEventListener('click', onClick);

  Object.assign(T, { NEW, line, CAT, BY, TABS, HATS, GOLD, DECO, PAINT, GOLD_IDS, MAX_FLY, on, of, limit, share, mbAmount, hubGames, arcadeGames, keyInfo, playsLeft, suggest, earn, fromKit, fromSH, fromMB, fromArcade, buy, wear, adjust, look, decoSVG, hubClass, rowHTML, parts, animate, render, open, ask, tapItem, go, goldTab, goldAlbum, parentCard, textLines, onClick });
  Object.defineProperties(T, { tab: { get: () => tab, set: v => { tab = v; } }, flying: { get: () => flying.size } });
  LG.tix = T;
})(window.LG = window.LG || {});

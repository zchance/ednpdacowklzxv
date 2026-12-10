/* Ollie's Playground: hub + Sound Hunt prototype. Plain JS, no build step. */
(function (LG) {
  const { art, store: S, audio: AU, data: D } = LG;
  const $app = document.getElementById('app'), $ov = document.getElementById('overlay');
  const STORIES_URL = 'https://zchance.github.io/ednpdacowklzxv/s/A3BAM2Ki5G3gwtSLgdv4FzKtEKiQoc4X/';   // the bookshelf; opens in the same tab so it works in the installed app
  const AV = ['cat', 'dog', 'frog', 'pig', 'cow', 'mouse', 'bee', 'turtle'];
  const AV_BG = ['#ffe08a', '#ffc9a8', '#bff0b0', '#ffc2dd', '#cfe3ff', '#e0d2ff', '#ffe08a', '#b8f0e8'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const UI = {
    home: `<svg viewBox="0 0 48 48" class="ui"><path d="M6 24L24 8l18 16" fill="none" stroke-width="5"/><path d="M12 22v18h24V22" fill="#fff" stroke-width="0"/><path d="M12 22v18h24V22" fill="none" stroke-width="5"/><rect x="20" y="28" width="8" height="12" fill="#fff" stroke-width="0"/></svg>`,
    speaker: `<svg viewBox="0 0 48 48" class="ui" aria-hidden="true"><path d="M6 18h8l10-8v28l-10-8H6z" fill="#fff" stroke="none"/><path d="M30 17q6 7 0 14M35 12q11 12 0 24" fill="none" stroke="#fff" stroke-width="4.5"/></svg>`,
    bulb: `<svg viewBox="0 0 48 48" class="ui"><path d="M24 5a13 13 0 00-7 24c2 2 2 4 2 6h10c0-2 0-4 2-6A13 13 0 0024 5z" fill="#fff" stroke-width="0"/><path d="M19 40h10M20 44h8" fill="none" stroke-width="4.5"/></svg>`,
    lock: `<svg viewBox="0 0 48 48" class="ui"><rect x="10" y="21" width="28" height="22" rx="5" fill="#fff" stroke-width="0"/><path d="M16 21v-6a8 8 0 0116 0v6" fill="none" stroke-width="5"/></svg>`,
    grown: `<svg viewBox="0 0 48 48" class="ui"><circle cx="24" cy="15" r="8" fill="#fff" stroke-width="0"/><path d="M8 42c0-12 8-16 16-16s16 4 16 16z" fill="#fff" stroke-width="0"/></svg>`,
    check: `<svg viewBox="0 0 48 48" class="ui"><path d="M10 25l9 9 19-21" fill="none" stroke-width="8"/></svg>`,
    again: `<svg viewBox="0 0 48 48" class="ui"><path d="M38 24a14 14 0 11-5-11" fill="none" stroke-width="6"/><path d="M36 4v12H24z" fill="#fff" stroke-width="0"/></svg>`,
    plus: `<svg viewBox="0 0 48 48" class="ui"><path d="M24 8v32M8 24h32" fill="none" stroke-width="8"/></svg>`,
    x: `<svg viewBox="0 0 48 48" class="ui"><path d="M10 10l28 28M38 10L10 38" fill="none" stroke-width="7"/></svg>`,
    back: `<svg viewBox="0 0 48 48" class="ui"><path d="M30 8L14 24l16 16" fill="none" stroke-width="8"/></svg>`,
    /* Original pointing hand for the first-round demo. */
    hand: `<svg viewBox="0 0 80 80" class="ui hand-svg" aria-hidden="true">
      <path d="M32 74c-8 0-14-5-14-14V38c0-3.2 2.4-5.6 5.4-5.6s5.4 2.4 5.4 5.6v4" fill="#ffd0a8"/>
      <path d="M29 42V22.5c0-3.4 2.4-6 5.6-6s5.6 2.6 5.6 6V38" fill="#ffd0a8"/>
      <path d="M40 40V16.5c0-3.6 2.6-6.4 6-6.4s6 2.8 6 6.4V38" fill="#ffd0a8"/>
      <path d="M52 40V20.5c0-3.2 2.4-5.8 5.6-5.8s5.6 2.6 5.6 5.8V42" fill="#ffd0a8"/>
      <path d="M63 43v-8.4c0-3 2.4-5.4 5.4-5.4 2.8 0 5 2.2 5 5.2V50c0 14-9 24-22 24H32" fill="#ffd0a8"/>
      <path d="M18 38c0-3.2 2.4-5.6 5.4-5.6s5.4 2.4 5.4 5.6v16c0 9 6 14 14 14h9c13 0 22-10 22-24V35.8c0-3-2.2-5.2-5-5.2-3.2 0-5.6 2.6-5.6 5.8M29 22.5c0-3.4 2.4-6 5.6-6s5.6 2.6 5.6 6V38M40 16.5c0-3.6 2.6-6.4 6-6.4s6 2.8 6 6.4V38M52 20.5c0-3.2 2.4-5.8 5.6-5.8s5.6 2.6 5.6 5.8V42" fill="none" stroke-width="3.4"/>
    </svg>`,
  };
  const star = (c) => art.star(c);
  const avatarSvg = id => art.pic(id);
  /* A player's picture: the uploaded photo if there is one, else the drawn animal. */
  const faceOf = p => (p && p.photo ? `<img class="face-photo" src="${p.photo}" alt="">` : avatarSvg(p ? p.avatar : 'cat'));
  /* Shrink an uploaded picture to a 256 px square (centre crop) so it fits in the browser's storage. */
  function shrinkPhoto(file, cb) {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const n = 256, c = document.createElement('canvas'), m = Math.min(im.naturalWidth, im.naturalHeight); c.width = c.height = n;
      c.getContext('2d').drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, 0, 0, n, n);
      URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', 0.82));
    };
    im.onerror = () => { URL.revokeObjectURL(url); cb(null); };
    im.src = url;
  }
  const photoBtn = (src, act) => `<button class="av av-photo ${src ? 'on' : ''}" data-act="${act}" aria-label="Use a photo" style="--bg:#eef3ff">${src ? `<img class="face-photo" src="${src}" alt="">` : '<span class="av-up">Photo</span>'}</button>`;

  /* ------------------------------ app state ------------------------------ */
  let screen = 'profiles', room = 'hub', G = null, tickBuf = 0, warned = '', lastInput = Date.now();
  const PARENT = { profiles: null, hub: 'profiles', game: 'hub', mini: 'hub', celebrate: 'hub', levelup: 'hub', stickers: 'hub', parent: 'hub', newplayer: 'profiles', trail: 'hub', arcade: 'hub', ab: 'arcade', prize: 'hub', th: 'hub' };
  /* Ollie's Treehouse ('th'): the original games and Stories. A game started from it returns to it: home button, end screen and back gesture. */
  const IN_GAME = ['game', 'mini', 'celebrate', 'levelup'];
  const backOf = s => (IN_GAME.includes(s) && room === 'th') ? 'th' : PARENT[s];
  const thGames = () => D.GAMES.filter(g => g.hub !== false && !g.top);

  function applySettings() {
    const p = S.current(), st = p ? p.settings : {};
    document.body.classList.toggle('rm', !!st.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.body.classList.toggle('big', !!st.bigText);
    LG.rateOverride = st.slow ? 0.65 : 0.85;
  }
  function nav(s, push = true) {
    if (screen === 'game' && s !== 'game' && s !== 'celebrate' && s !== 'levelup') AU.stop();
    if (screen === 'mini' && s !== 'mini' && LG.kit) LG.kit.stop();
    if (screen === 'ab' && s !== 'ab' && LG.arcade) LG.arcade.stop();   // an Ollie's Arcade game (js/arcade.js): its clock and music stop when it is left
    if (s === 'th') room = 'th'; else if (s === 'hub' || s === 'trail' || s === 'arcade') room = 'hub';
    screen = s; if (push) history.pushState({ s }, ''); render();
  }
  function goBack() { const t = backOf(screen); if (t) { if (screen === 'ab' && LG.arcade) LG.arcade.stop(); screen = t; if (t === 'profiles') S.setCurrent(null); AU.stop(); render(); } else history.pushState({ s: screen }, ''); }
  window.addEventListener('popstate', goBack);
  function render() {
    applySettings(); $ov.innerHTML = '';
    ({ profiles: rProfiles, hub: rHub, th: rTh, game: rGame, mini: () => LG.kit && LG.kit.render(), celebrate: rCelebrate, levelup: rLevelUp, stickers: rStickers, parent: rParent, newplayer: rNewPlayer, trail: () => LG.trail.render(), arcade: () => LG.arcade && LG.arcade.renderHub(), ab: () => LG.arcade && LG.arcade.render(), prize: () => LG.tix && LG.tix.render() })[screen]();
  }
  const sfx = n => AU.sfx(n, !S.current() || S.current().settings.sfx);
  const say = (parts, o) => AU.say(parts, o);
  /* "Child reads the questions" (p.settings.readSelf, js/audio.js): instructions are marked { instr: true } and keep only their content
     sounds (the speech sound hunted for, a word to judge by ear); the words are on screen. */
  const ask = (parts, o) => AU.say(parts, Object.assign({}, o, { instr: true }));
  const reading = () => !!AU.readSelf();
  function toast(text, ms = 1800) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = text; $ov.appendChild(t); setTimeout(() => t.remove(), ms);
  }

  /* ------------------------------ profile picker ------------------------------ */
  function rProfiles() {
    const ps = S.profiles();
    $app.innerHTML = `<section class="profiles">
      <button class="btn round parent-btn" data-act="gate-parent" aria-label="Grown-ups">${UI.grown}</button>
      <div class="pf-hero"><div class="pf-pip">${art.mascot('happy')}</div><div class="bubble">Who is playing?</div></div>
      <div class="pf-grid">${ps.map((p, i) => `<button class="avatar-btn" data-act="pick" data-id="${p.id}" style="--bg:${AV_BG[AV.indexOf(p.avatar) % 8]}">
          <span class="avatar-face">${faceOf(p)}</span><span class="avatar-name">${esc(S.shortName(p))}</span></button>`).join('')}
        <button class="avatar-btn add" data-act="gate-new" aria-label="New player (grown-ups)"><span class="avatar-face plus">${UI.plus}</span><span class="avatar-name">New player</span><span class="mini-lock">${UI.lock}</span></button>
      </div></section>`;
  }

  /* ------------------------------ hub ------------------------------ */
  const TH_NAME = "Ollie's Treehouse";
  const gameTile = g => `<button class="tile ${g.play ? 'play' : 'locked'}" data-act="tile" data-id="${g.id}" style="--a:${g.a};--b:${g.b}" aria-label="${esc(g.name)}">
        <span class="t-art">${art.icon(g.id)}</span><span class="t-label">${esc(g.name)}</span>
        ${g.play ? '' : `<span class="t-lock">${UI.lock}</span><span class="t-soon">Soon</span>`}</button>`;
  function rHub() {
    const p = S.current(); if (!p) return nav('profiles', false);
    const tiles = `<button class="tile trail-tile" data-act="tr-open" style="--a:#ffb800;--b:#e07a00" aria-label="Ollie's Adventure Map"><span class="t-art">${art.icon('trail')}</span><span class="t-label">Ollie's Adventure Map</span></button>` + D.GAMES.filter(g => g.hub !== false && g.top).map(gameTile).join('')
      + `<button class="tile th-tile" data-act="th-open" style="--a:#6fcf4a;--b:#2f8f3a" aria-label="${TH_NAME}"><span class="t-art">${art.icon('th')}</span><span class="t-label">${TH_NAME}</span></button>`;
    const tix = LG.tix && LG.tix.on(p);   // arcade tickets (js/tickets.js): the counter opens the Prize Corner; a background bought there
    $app.innerHTML = `<section class="hub ${tix ? LG.tix.hubClass(p) : ''}">
      <header class="hub-top">
        <button class="who" data-act="switch" aria-label="Change player"><span class="who-face" style="--bg:${AV_BG[AV.indexOf(p.avatar) % 8]}">${faceOf(p)}</span><span class="who-name">${esc(S.shortName(p))}</span></button>
        <div class="hub-pip"><div class="pip-small">${art.mascot('happy')}</div><div class="bubble sm" id="cap">Hi ${esc(S.shortName(p))}! Pick a game!</div></div>
        <div class="counters"><span class="count">${star('#ffd93d')}<b>${p.stars}</b></span><span class="count">${art.icon('sticker')}<b>${p.stickers.length}</b></span>${tix ? `<button class="count tix-count" data-act="tix-shop" aria-label="Prize Corner: ${LG.tix.of(p).n} tickets">${art.icon('ticket')}<b>${LG.tix.of(p).n}</b></button>` : ''}</div>
        <button class="btn round parent-btn" data-act="gate-parent" aria-label="Grown-ups">${UI.grown}</button>
      </header>
      <div class="tiles home4">${tiles}
        <button class="tile sticker-tile" data-act="stickers" style="--a:#ff9bd0;--b:#d9569c" aria-label="My stickers"><span class="t-art">${art.icon('sticker')}</span><span class="t-label">My Stickers</span></button>
      </div></section>`;
  }
  /* Ollie's Treehouse: the original games and Stories, laid out like the home screen */
  function rTh() {
    const p = S.current(); if (!p) return nav('profiles', false);
    $app.innerHTML = `<section class="hub th">
      <header class="hub-top th-top">
        <button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI.home}</button>
        <h1 class="th-title"><span class="th-ticon">${art.icon('th')}</span>${TH_NAME}</h1>
        <div class="hub-pip"><div class="pip-small">${art.mascot('happy')}</div><div class="bubble sm" id="cap">Pick a game!</div></div>
      </header>
      <div class="tiles">${thGames().map(gameTile).join('')}
        <a class="tile story" data-act="stories" href="${STORIES_URL}" style="--a:#ffb36b;--b:#e0782a" aria-label="Stories"><span class="t-art">${art.icon('st')}</span><span class="t-label">Stories</span></a>
      </div></section>`;
  }
  function tileTap(id) {
    if (thGames().some(g => g.id === id)) room = 'th';   // a treehouse game, even one started from a suggestion elsewhere, returns to the treehouse
    const g = D.GAMES.find(x => x.id === id);
    if (!g.play) {
      const el = document.querySelector(`.tile[data-id="${id}"]`); el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
      sfx('soft'); setCap('Coming soon!'); say([AU.instr({ k: 'game_' + id, t: g.name }), { k: 'coming_soon', t: 'Coming soon!' }]); return;
    }
    if (id === 'arcade' && LG.arcade) return LG.arcade.openHub();   // Ollie's Arcade (js/arcade.js): the screen listing every arcade game
    if (LG.arcade && LG.arcade.game(id)) {               // an arcade game by its own id (Math Blast 'mb'): its own screen, not a kit game
      ask(LG.arcade.game(id).lines.title);
      if (limitReached()) return wrapUp();
      return LG.arcade.open(id);
    }
    if (id !== 'sh' && LG.kit && LG.kit.has(id)) {          // games built on js/kit.js
      ask({ k: 'game_' + id, t: g.name });   // the tile's name: navigation, read on the tile in reading mode
      if (limitReached()) return wrapUp();
      return LG.kit.open(id);
    }
    ask({ k: 'game_sh', t: 'Sound Hunt' });
    if (limitReached()) return wrapUp();
    const p = S.current();
    const up = S.checkUnlock(p);   // progress from earlier play can open a level the first time she comes back
    if (up) return levelUpScreen({ game: 'sh', level: up, from: S.LEVELS[S.LEVELS.indexOf(up) - 1] });
    if (p.unlocked.K) levelChooser(); else startRound('B');
  }
  function setCap(t) { const c = document.getElementById('cap'); if (c) c.textContent = t; }
  function levelChooser() {
    const p = S.current(), lv = S.LEVELS.filter(l => p.unlocked[l] && D.SKILLS.some(x => x.level === l));
    const demo = (p.shPlace && p.shPlace.demo) || [], done = l => S.levelComplete(p, l) || demo.includes(l);   // a level shown in a warm-up check is not suggested again
    const rec = lv.slice().reverse().find((l, i, arr) => !done(l) && (i === arr.length - 1 || done(arr[i + 1]))) || lv.find(l => !done(l)) || lv[lv.length - 1];
    $ov.innerHTML = `<div class="modal"><div class="panel choose" role="dialog" aria-modal="true" aria-label="Which level?"><h2>Which adventure?</h2>${LG.kit.levelChoices(lv, rec, 'data-act="level"')}
      <button class="btn round close" data-act="close-modal" aria-label="Close">${UI.x}</button></div></div>`;
  }

  /* ------------------------------ Sound Hunt ------------------------------ */
  const CONFUSE = { b: 'p', p: 'b', d: 't', t: 'd', m: 'n', n: 'm', k: 'g', g: 'k', f: 'v', s: 'z' };
  /* How a word is shown with its first sound brought out. A sound that can be held is stretched ("mmm-oon"). A stop sound (b p t d k g) cannot be
     held without adding "uh", so it is bounced instead ("b-b-ball"). For an ending-sound hunt the last sound is set apart ("ca-t"). */
  const STOPS = { b: 1, p: 1, t: 1, d: 1, k: 1, g: 1 };
  function stretch(name, sound, mode) {
    if (mode === 'fin') { const m = /^(.*?)([^aeiou]+e?)$/i.exec(name); return m && m[1] ? `${m[1]}-${m[2]}, ${name}` : name; }
    const first = name[0];
    if (STOPS[sound]) return `${first}-${first}-${name}, ${name}`;
    const two = sound && sound.length > 1 && name.toLowerCase().startsWith(sound);   // "shhh-ip", not "sss-hip"
    return two ? `${name.slice(0, sound.length)}${sound.slice(-1).repeat(2)}-${name.slice(sound.length)}, ${name}` : `${first.repeat(3)}-${name.slice(1)}, ${name}`;
  }
  function makeScene(p, level) {
    const skill = S.currentSkill(p, level) || D.SKILLS.filter(s => s.level === level).slice(-1)[0];
    let pickFrom = skill;
    const earlier = D.SKILLS.slice(0, D.SKILLS.indexOf(skill)).filter(s => S.itemsFor(p.id, s.id).length || S.skillStatus(p, s.id) === 'mastered');
    if (earlier.length && Math.random() < 0.3) pickFrom = earlier[rnd(earlier.length)];       // GEN-009: about 70/30 current vs review
    if (pickFrom.word) return makeWordScene(pickFrom, pickFrom);   // a review hunt is credited to the skill it reviews, not to the one being learned
    let target;
    const pool = pickFrom.sounds.filter(s => s !== (G && G.lastTarget));
    target = pool[rnd(pool.length)];
    const mode = pickFrom.mode, B = level === 'B';
    const P = art.PICS.filter(x => x.init.length === 1);                 // 'fr' pictures only appear in ending-sound hunts
    const all = mode === 'init' ? P : art.PICS;
    let matchPool = all.filter(x => (mode === 'init' ? x.init === target : (x.fin === target && !x.cl)));
    matchPool = shuffle(matchPool);
    const nm = (!B && matchPool.length >= 4 && Math.random() < .5) ? 3 : 2;
    const matches = matchPool.slice(0, nm), model = matchPool[nm] || matchPool[0];
    let cards = B ? D.LEVELS.B.cards : D.LEVELS.K.cards;
    // LVL-009: if recent first-try accuracy is low, shift to easier (fewer cards), quietly.
    const recent = S.itemsFor(p.id, skill.id).slice(-10);
    if (recent.length >= 10 && recent.filter(i => i.ft).length / recent.length < 0.6) cards = Math.max(4, cards - 2);
    let dis = all.filter(x => !matches.includes(x) && x !== model &&
      !(mode === 'init' ? x.init === target : (x.fin === target)) && !x.cl_ &&
      (mode === 'fin' ? x.init !== target : true) && (mode === 'fin' ? !x.cl : true) &&
      (!B || (x.init !== CONFUSE[target] && x.fin !== target)));
    dis = shuffle(dis);
    /* From Kindergarten on, one choice is the look-alike sound (b/p, d/t, k/g, m/n) when a picture for it exists, so the pair is told apart on purpose
       and shows up in "Mix-ups to watch". Beginner still leaves the look-alike out. Not when the round is being eased. */
    const twin = CONFUSE[target], eased = cards < (B ? D.LEVELS.B.cards : D.LEVELS.K.cards);
    const near = !B && !eased && twin ? dis.find(x => (mode === 'init' ? x.init : x.fin) === twin) : null;
    const chosen = near ? [near] : [], seen = new Set(near ? [near.init] : []);
    for (const d of dis) { if (chosen.length >= cards - nm) break; const key = d.init; if (!seen.has(key)) { seen.add(key); chosen.push(d); } }
    const set = shuffle(matches.concat(chosen));
    return { skill: pickFrom, target, mode, matches: matches.map(m => m.id), model, cards: set, found: new Set(), };
  }

  /* ---- word hunts (1st-3rd grade): printed words instead of pictures ---- */
  const wclip = w => { const P = LG.audioPack; for (const p of ['wb_w_', 'name_', 'rw_', 'sw_w_', 'w_']) if (P[p + w]) return { k: p + w, t: w }; return { k: 'wb_w_' + w, t: w }; };
  const sndParts = sc => (sc.sk.say[sc.target] || []).map(k => ({ k, t: sc.target, hear: true }));   // the sound hunted for: heard in reading mode too
  const wCard = id => ({ id, name: id });
  const getCard = id => (G && G.scene && G.scene.word ? wCard(id) : art.PICS.find(x => x.id === id));
  function makeWordScene(sk, logSkill) {
    const targets = Object.keys(sk.pools).filter(t => t !== (G && G.lastTarget)), target = targets[rnd(targets.length)] || Object.keys(sk.pools)[0];
    const pool = sk.pools[target], nm = pool.length >= 6 && Math.random() < .4 ? 3 : 2;
    const matches = shuffle(pool.slice()).slice(0, nm), model = shuffle(pool.filter(x => !matches.includes(x)))[0] || matches[0];
    let others = [];
    Object.keys(sk.pools).forEach(t => { if (t !== target) others = others.concat(sk.pools[t]); });
    others = others.concat(sk.hard || []).filter(w => !pool.includes(w));
    const chosen = shuffle(Array.from(new Set(others))).slice(0, 6 - nm);
    return { skill: logSkill, target, mode: sk.kind, word: true, sk, matches, model: wCard(model), cards: shuffle(matches.concat(chosen)).map(wCard), found: new Set() };
  }
  function wordPrompt(sc, withModel) {
    const sk = sc.sk, K = sc.mode, snd = sndParts(sc); let head;
    if (K === 'init') head = [{ k: 'prompt_start', t: 'Find things that start with' }].concat(snd);
    else if (K === 'fin') head = [{ k: 'prompt_end', t: 'Find things that end with' }].concat(snd);
    else if (K === 'mid') head = [{ k: 'sh_midw', t: 'Find words with the middle sound' }].concat(snd);
    else if (K === 'syl') head = [{ k: 'sh_syl' + sc.target, t: `Find words with ${sc.target} syllables` }];
    else if (K === 'soft') head = [{ k: sc.target === 'c' ? 'sh_softc' : 'sh_softg', t: 'Find words where the letter says' }].concat(snd);
    else head = [{ k: 'sh_findw', t: 'Find words with the sound' }].concat(snd);
    head[0] = AU.instr(head[0]);   // "Find words with": an instruction (js/audio.js), so the clue at hint 2 says only the sound and the model
    return withModel ? head.concat([{ k: 'like', t: 'like' }, wclip(sc.model.id)]) : head;
  }
  function wordCaption(sc, withModel) {
    const lab = sc.sk.tl[sc.target], what = { init: `start with ${lab}`, fin: `end with ${lab}`, mid: `have the middle sound ${lab}`, syl: `have ${lab} syllable${lab === '1' ? '' : 's'}`, soft: `say ${lab.replace(' = ', ' like ')}`, has: `have the sound ${lab}` }[sc.mode];
    return `Find words that ${what}${withModel ? ' like ' + sc.model.id : ''}`;
  }
  function wordYes(sc, id) {
    const K = sc.mode;
    let tail;
    if (K === 'init') tail = [{ k: 'fb_starts', t: 'starts with' }].concat(sndParts(sc));
    else if (K === 'fin') tail = [{ k: 'fb_ends', t: 'ends with' }].concat(sndParts(sc));
    else if (K === 'syl') tail = [{ k: 'sh_n' + sc.target, t: 'has syllables' }];
    else tail = [{ k: 'sh_has', t: 'has the sound' }].concat(sndParts(sc));
    return [{ k: 'fb_yes', t: 'Yes!' }, wclip(id)].concat(tail);
  }
  /* A one-answer Sound Hunt question for the warm-up check (js/kit.js): one picture or word matches, the others do not. */
  function shCheckItem(level, c) {
    const sk = D.SKILLS.find(x => x.id === c.skill) || D.SKILLS.find(x => x.level === level), none = () => ({ caption: '', parts: [] });
    let sc, cards, m, target, caption, desc;
    if (sk.word) {
      sc = makeWordScene(sk, sk); m = sc.matches[0];
      const others = shuffle(sc.cards.filter(x => !sc.matches.includes(x.id))).slice(0, 3);
      cards = shuffle([wCard(m)].concat(others)).map(x => ({ id: x.id, label: x.id, ok: x.id === m, html: `<span class="wh-word ${x.id.length > 6 ? 'wh-long' : ''}">${x.id}</span>`, hear: [wclip(x.id)] }));
      target = `<span class="tl tlw">${esc(sk.tl[sc.target])}</span>`; caption = wordCaption(sc, true); desc = `${caption.replace(/^Find words that/, 'Which word should')} (answer: ${m})`.replace('should start', 'starts').replace('should end', 'ends').replace('should have', 'has').replace('should say', 'says');
    } else {
      const mode = sk.mode, B = level === 'B', tg = sk.sounds[rnd(sk.sounds.length)], end = mode === 'fin';
      const all = end ? art.PICS : art.PICS.filter(x => x.init.length === 1), hit = x => (end ? x.fin === tg && !x.cl : x.init === tg);
      const ms = shuffle(all.filter(hit)), model = ms[1] || ms[0];
      const dis = shuffle(all.filter(x => !(end ? x.fin === tg : x.init === tg) && (!end || (x.init !== tg && !x.cl)) && (!B || (x.init !== CONFUSE[tg] && x.fin !== tg))));
      const seen = new Set(), pk = []; for (const d of dis) { if (pk.length >= (B ? 2 : 3)) break; if (!seen.has(d.init)) { seen.add(d.init); pk.push(d); } }
      m = ms[0].id; sc = { skill: sk, target: tg, mode, model, matches: [m] };
      cards = shuffle([ms[0]].concat(pk)).map(x => ({ id: x.id, label: x.name, ok: x.id === m, html: art.pic(x.id), hear: [{ k: 'name_' + x.id, t: x.name }] }));
      target = `<span class="tl">${esc(D.SOUNDS[tg].letters ? 'c k' : tg)}</span><span class="mdl" aria-hidden="true">${art.pic(model.id)}</span>`;
      caption = `Find the one that ${end ? 'ends' : 'starts'} with /${tg}/ like ${model.name}`; desc = `Which picture ${end ? 'ends' : 'starts'} with /${tg}/ (answer: ${ms[0].name})`;
    }
    return { key: sk.id + ':' + sc.target + ':' + m, skill: sk.id, target, caption, prompt: promptParts(sc, true), cards, answer: m, right: none, wrong: none, desc };
  }
  function startRound(level) {
    const p = S.current();
    G = { level, scene: null, idx: 0, stars: 0, items: 0, sel: null, hint: 0, hintReq: false, wrong: 0, lock: false, lastTarget: null, startedUnlockK: p.unlocked.K };
    nav('game'); newScene();
  }
  function newScene() {
    const p = S.current(); G.scene = makeScene(p, G.level); G.lastTarget = G.scene.target;
    G.sel = null; G.hint = 0; G.hintReq = false; G.wrong = 0; G.lock = false; G.idleN = 0; G.maxHint = 0;
    clearIdle();
    drawGame(); setTimeout(() => { if (G && screen === 'game') { if (needsDemo()) runDemo(); else promptScene(true); } }, 350);
  }
  function promptParts(sc, withModel = true) {
    if (sc.word) return wordPrompt(sc, withModel);
    const end = sc.mode === 'fin';
    const parts = [AU.instr({ k: end ? 'prompt_end' : 'prompt_start', t: end ? 'Find things that end with' : 'Find things that start with' }), { k: 'ph_' + sc.target, t: D.SOUNDS[sc.target].tts }];
    if (withModel) parts.push({ k: 'like', t: 'like' }, { k: 'name_' + sc.model.id, t: sc.model.name });
    return parts;
  }
  function promptScene(withModel) {
    const sc = G.scene; if (!sc || screen !== 'game') return;
    setGCap(sc.word ? wordCaption(sc, withModel) : `Find things that ${sc.mode === 'fin' ? 'end' : 'start'} with /${sc.target}/ ${withModel ? ' like ' + sc.model.name : ''}`);
    pulse('.target'); if (reading()) pulse('#gcap'); ask(promptParts(sc, withModel)).then(() => armIdle());
  }
  function setGCap(t) { const c = document.getElementById('gcap'); if (c) { c.textContent = t; } }
  function setMood(m) { const el = document.querySelector('.g-target .pip'); if (el) { el.innerHTML = art.mascot(m); el.classList.remove('hop'); void el.offsetWidth; if (m === 'cheer') el.classList.add('hop'); } }
  function pulse(sel) { const e = document.querySelector(sel); if (!e) return; e.classList.remove('pulse'); void e.offsetWidth; e.classList.add('pulse'); }
  function frame(sc) {
    if (sc.word) return '';
    const L = (D.SOUNDS[sc.target].letters || sc.target).split(' ')[0];
    const boxes = sc.mode === 'fin' ? ['', '', L] : [L, '', ''];
    return `<span class="wframe" aria-hidden="true">${boxes.map((b, i) => `<i class="${b ? 'on' : ''}">${b}</i>`).join('')}</span>`;
  }
  function rGame() { if (G && G.say) drawSay(); else if (G && G.scene) drawGame(); }
  function drawGame() {
    const sc = G.scene, p = S.current();
    const SN = D.SOUNDS[sc.target] || {};
    const L = SN.letters ? SN.letters.split(' ').map(x => x).join(' ') : sc.target;
    const letters = SN.letters ? 'c k' : sc.target + ' ';
    $app.innerHTML = `<section class="game lvl-${G.level} n${sc.cards.length}">
      <header class="g-top">
        <button class="btn round" data-act="home" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI.home}</button>
        <div class="dots" aria-label="Progress">${[0, 1, 2].map(i => `<span class="dot ${i < G.idx ? 'done' : i === G.idx ? 'now' : ''}">${star(i < G.idx ? '#ffd93d' : '#ffffff')}</span>`).join('')}</div>
        <div class="count big-count">${star('#ffd93d')}<b id="sc">${G.stars}</b></div>
        <button class="btn round" data-act="help" aria-label="Help" style="--c:#ff9f43;--cd:#d97a1a">${UI.bulb}</button>
      </header>
      <aside class="g-target">
        <div class="pip">${art.mascot('happy')}</div>
        <div class="bubble" id="gcap" aria-live="polite"></div>
        <button class="target" data-act="replay" aria-label="Hear the sound again">
          <span class="spk">${UI.speaker}</span>
          <span class="tl ${sc.word ? 'tlw' : ''}">${esc(sc.word ? sc.sk.tl[sc.target] : SN.letters ? 'c k' : sc.target)}</span>
          ${frame(sc)}
          <span class="mdl" aria-hidden="true">${sc.word ? `<span class="wh-word">${sc.model.id}</span>` : art.pic(sc.model.id)}</span>
        </button>
      </aside>
      <div class="cards">${sc.cards.map(c => `<div class="card ${sc.word ? 'wcard' : ''}" role="button" tabindex="0" data-act="card" data-pic="${c.id}" data-match="${sc.matches.includes(c.id) ? 1 : 0}" aria-label="${c.name}">
          <span class="pic">${sc.word ? `<span class="wh-word ${c.id.length > 6 ? 'wh-long' : ''}">${c.id}</span>` : art.pic(c.id)}</span>
          <button type="button" class="hear" data-act="hear" data-pic="${c.id}" aria-label="Hear ${c.name}">${UI.speaker}</button>
          <span class="fnd">${star('#ffd93d')}</span></div>`).join('')}</div>
      <div class="tap-hand" id="tap-hand" hidden aria-hidden="true">${UI.hand}</div>
    </section>`;
  }
  function cardEl(id) { return document.querySelector(`.card[data-pic="${id}"]`); }
  function clearIdle() { if (G && G.idleT) { clearTimeout(G.idleT); G.idleT = null; } }
  function armIdle() {
    clearIdle(); if (!G || screen !== 'game') return;
    if ((G.idleN || 0) >= 4) return;   // after four reminders Ollie waits quietly instead of talking to an empty room
    const slow = S.current() && S.current().settings.moreTime ? 2 : 1;
    G.idleT = setTimeout(() => {
      if (!G || screen !== 'game' || G.lock) return;
      G.idleN = (G.idleN || 0) + 1;
      document.querySelectorAll('.card:not(.found)').forEach(el => { el.classList.remove('idle-pulse'); void el.offsetWidth; el.classList.add('idle-pulse'); });
      promptScene(true);
    }, [8000, 14000, 22000, 30000][G.idleN || 0] * slow);
  }
  function needsDemo() {
    const p = S.current();
    return !!(p && !p.shDemo && G && G.idx === 0 && G.items === 0);
  }
  function runDemo() {
    const p = S.current(), sc = G.scene; if (!p || !sc) return;
    p.shDemo = true; S.save();
    const mid = sc.matches[0], el = cardEl(mid), hand = document.getElementById('tap-hand');
    if (el && hand) {
      const r = el.getBoundingClientRect();
      hand.hidden = false;
      hand.style.left = (r.left + r.width * 0.58) + 'px';
      hand.style.top = (r.top + r.height * 0.52) + 'px';
      hand.classList.remove('go'); void hand.offsetWidth; hand.classList.add('go');
      const pressOn = setTimeout(() => { if (el) el.classList.add('demo-press'); }, 900);
      const pressOff = setTimeout(() => { if (el) el.classList.remove('demo-press'); }, 1400);
      setTimeout(() => { hand.classList.remove('go'); hand.hidden = true; }, 2300);
    }
    setMood('cheer');
    if (sc.word) { setGCap(wordCaption(sc, true)); pulse('.target'); ask(promptParts(sc, true)).then(() => { if (G && screen === 'game') { setMood('happy'); armIdle(); } }); return; }
    const end = sc.mode === 'fin';
    setGCap(`Tap the picture that ${end ? 'ends' : 'starts'} with /${sc.target}/ like ${sc.model.name}`);
    pulse('.target');
    ask([
      { k: end ? 'tap_end' : 'tap_start', t: end ? 'Tap the picture that ends with' : 'Tap the picture that starts with' },
      { k: 'ph_' + sc.target, t: D.SOUNDS[sc.target].tts },
      { k: 'like', t: 'like' },
      { k: 'name_' + sc.model.id, t: sc.model.name }
    ]).then(() => { if (G && screen === 'game') { setMood('happy'); armIdle(); } });
  }
  function hearCard(id) {
    if (!G || G.lock) return;
    const c = getCard(id); if (!c) return;
    clearIdle(); sfx('pop'); say(G.scene.word ? wclip(id) : { k: 'name_' + id, t: c.name }).then(() => armIdle());
  }
  function cardTap(id) {
    if (!G || G.lock) return; const sc = G.scene, c = getCard(id), el = cardEl(id);
    clearIdle(); G.idleN = 0;
    if (el.classList.contains('gone')) return;
    if (sc.found.has(id)) { say(sc.word ? wclip(id) : { k: 'name_' + id, t: c.name }); return; }
    confirmPick(id, c, el);
  }
  function confirmPick(id, c, el) {
    const sc = G.scene, p = S.current(), match = sc.matches.includes(id);
    G.lock = true; G.sel = null; el.classList.remove('sel');
    /* First try = found with no hint and no wrong tap since the last find. A wrong tap carries a = how many wrong taps came before it (only the first is scored). */
    const item = { l: G.level, s: sc.skill.id, tgt: sc.target, mode: sc.mode, pic: id, ok: match, ft: match && G.hint === 0 && G.wrong === 0, h: G.hint, hr: G.hintReq };
    if (match) { if (G.wrong) item.w = G.wrong; } else item.a = G.wrong;
    S.logItem(p, item); G.items++;
    document.querySelectorAll('.card.glow,.card.arrow').forEach(e => e.classList.remove('glow', 'arrow'));
    if (match) {
      sc.found.add(id); el.classList.add('found'); sfx('ok'); setMood('cheer');
      if (G.wrong === 0 && G.maxHint <= 1) {   // a star is for a find she made herself: no wrong tap and no clue
        G.stars++; p.stars++; S.save(); document.getElementById('sc').textContent = G.stars; bump('.big-count'); burst(el);
      }
      const txt = sc.word ? `Yes! ${id}!` : `Yes! ${stretch(c.name, sc.target, sc.mode)} ${sc.mode === 'fin' ? 'ends' : 'starts'} with ${sc.target}!`;
      setGCap(txt);
      G.hint = 0; G.hintReq = false; G.wrong = 0; G.maxHint = 0;
      const done = sc.found.size === sc.matches.length;
      if (!done) { setTimeout(() => { if (G && G.scene === sc) G.lock = false; }, 450); setTimeout(() => { if (G && screen === 'game') setMood('happy'); }, 1700); }
      say(sc.word ? wordYes(sc, id) : [{ k: 'fb_yes', t: 'Yes!' }, { k: 'stretch_' + id, t: c.name }, { k: sc.mode === 'fin' ? 'fb_ends' : 'fb_starts', t: sc.mode === 'fin' ? 'ends with' : 'starts with' }, { k: 'ph_' + sc.target, t: D.SOUNDS[sc.target].tts }]).then(ok => {
        if (!ok || screen !== 'game') return;
        if (done) sceneDone();
      });
      if (done) setTimeout(() => { if (G && G.lock && G.scene === sc) sceneDone(); }, 5200);
    } else {
      /* The cards stay locked until Ollie has said what was picked, and the next hint step always follows: a fast second tap cannot skip it or pass as a first try. */
      G.wrong++; sfx('soft'); el.classList.add('oops');
      const other = sc.word ? null : sc.mode === 'fin' ? c.fin : c.init;
      const hasPh = !!(other && LG.audioPack['ph_' + other]);
      setGCap(sc.word ? `${id}. Let's try another one.` : hasPh
        ? `${stretch(c.name, other, sc.mode)} ${sc.mode === 'fin' ? 'ends' : 'starts'} with ${other}. Let's find ${sc.target}.`
        : `${c.name}. Let's try another one.`);
      const wrongParts = [sc.word ? wclip(id) : { k: 'name_' + id, t: c.name }];
      if (hasPh) wrongParts.push({ k: sc.mode === 'fin' ? 'fb_ends' : 'fb_starts', t: sc.mode === 'fin' ? 'ends with' : 'starts with' }, { k: 'ph_' + other, t: (D.SOUNDS[other] || { tts: other }).tts });
      wrongParts.push({ k: 'fb_try', t: "Let's try another one." });
      let over = false;
      const after = ok => {
        if (over) return; over = true; clearTimeout(G && G.lockT);
        el.classList.remove('oops'); if (!G || G.scene !== sc) return;
        G.lock = false;
        if (ok && screen === 'game') nextHint(false); else { G.hint = Math.min(3, G.hint + 1); G.maxHint = Math.max(G.maxHint, G.hint); }
      };
      G.lockT = setTimeout(() => after(false), 9000);
      say(wrongParts).then(after);
    }
  }
  let sceneTimer = null;
  function sceneDone() {
    if (!G || G.sceneClosed === G.scene) return; G.sceneClosed = G.scene;
    G.idx++; clearTimeout(sceneTimer);
    sceneTimer = setTimeout(() => { if (screen !== 'game') return; if (G.idx >= 3) endRound(); else if (G.idx === 2 && !G.sayDone && S.current().settings.withAdult) sayStep(); else newScene(); }, 700);
  }
  /* ---- Sound Hunt with a grown-up playing along (AUD-007, ROLE-006, SH-008) ----
     Once a round, after the second hunt, there is one thing to SAY instead of tap, and the grown-up answers with the tick or the round arrow.
     Two kinds take turns:
       sound: Ollie shows a picture and asks for its first (or last) sound; from 1st grade on she reads a word aloud instead. It is scored like any
              other answer: the arrow is a miss and walks the hint ladder (the question again, then the word stretched, then Ollie says it and she echoes).
       real:  a real-world hunt: find something nearby that starts with the sound. A bonus: a star for the tick, the arrow skips it, nothing is scored. */
  const SAYQ = { init: { k: 'new_sh_say_start', t: 'What sound does it start with? Say the sound.' }, fin: { k: 'new_sh_say_end', t: 'What sound does it end with? Say the sound.' } };
  const SAYCLUE = { init: { k: 'new_sh_listen_start', t: 'Listen to the start.' }, fin: { k: 'new_sh_listen_end', t: 'Listen to the end.' } };
  const REAL = { k: 'new_sh_real', t: 'Real-world hunt! Find something near you that starts with' }, READW = { k: 'new_sw_read_w', t: 'Read this word out loud.' };
  function sayStep() {
    const p = S.current(), sc = G.scene; G.sayDone = true; clearIdle();
    const real = !sc.word && sc.mode === 'init' && (p.shSayN || 0) % 2 === 1; p.shSayN = (p.shSayN || 0) + 1; S.save();
    let pic = sc.model;   // a picture (or word) with the sound that was not one of the answers just found
    if (!sc.word) { const pool = shuffle(art.PICS.filter(x => (sc.mode === 'fin' ? x.fin === sc.target && !x.cl : x.init === sc.target) && !sc.matches.includes(x.id) && x.id !== sc.model.id)); pic = pool[0] || sc.model; }
    G.say = { kind: real ? 'real' : sc.word ? 'read' : 'sound', sc, pic, hint: 0, wrong: 0, hintReq: false, lock: false, done: false };
    drawSay(); setTimeout(() => { if (G && G.say && screen === 'game') promptSay(false); }, 350);
  }
  function sayParts(st) {
    const sc = st.sc, snd = { k: 'ph_' + sc.target, t: (D.SOUNDS[sc.target] || {}).tts || sc.target };
    if (st.kind === 'real') return [REAL, snd, { k: 'like', t: 'like' }, { k: 'name_' + sc.model.id, t: sc.model.name }];
    if (st.kind === 'read') return [READW];
    return [{ k: 'name_' + st.pic.id, t: st.pic.name, hear: true }, SAYQ[sc.mode]];   // the picture's word is the thing to listen to
  }
  function sayCaption(st) {
    const sc = st.sc;
    if (st.kind === 'real') return `Real-world hunt! Find something near you that starts with /${sc.target}/ like ${sc.model.name}.`;
    if (st.kind === 'read') return 'Read this word out loud.';
    return `${st.pic.name}. What sound does it ${sc.mode === 'fin' ? 'end' : 'start'} with? Say the sound.`;
  }
  function promptSay(slow) { const st = G && G.say; if (!st || screen !== 'game') return; setGCap(sayCaption(st)); pulse('.target'); if (reading()) pulse('#gcap'); return ask(sayParts(st), slow ? { slow: true } : undefined); }
  function drawSay() {
    const st = G.say, sc = st.sc, end = sc.mode === 'fin', L = sc.word ? '' : (D.SOUNDS[sc.target].letters ? 'c or k' : sc.target);
    const ask = st.kind === 'real' ? `Grown-up: tick when something that starts with /${sc.target}/ is found. The round arrow skips it.`
      : st.kind === 'read' ? `Grown-up: was the word read correctly? It is "${st.pic.id}".`
      : `Grown-up: was it the sound /${sc.target}/ (the letter ${L})? ${end ? 'The last' : 'The first'} sound of "${st.pic.name}".`;
    const stim = st.kind === 'read' ? `<div class="say-stim">${esc(st.pic.id)}</div>` : st.kind === 'real' ? `<div class="say-stim sh-real"><b>${esc(L)}</b>${art.pic(sc.model.id)}</div>` : `<div class="say-stim">${art.pic(st.pic.id)}</div>`;
    $app.innerHTML = `<section class="game kit say k-sh lvl-${G.level}">
      <header class="g-top">
        <button class="btn round" data-act="home" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI.home}</button>
        <div class="dots" aria-label="Progress">${[0, 1, 2].map(i => `<span class="dot ${i < G.idx ? 'done' : i === G.idx ? 'now' : ''}">${star(i < G.idx ? '#ffd93d' : '#ffffff')}</span>`).join('')}</div>
        <div class="count big-count">${star('#ffd93d')}<b id="sc">${G.stars}</b></div>
        ${st.kind === 'real' ? '<span class="btn round chk-nohelp" aria-hidden="true"></span>' : `<button class="btn round" data-act="sh-say-help" aria-label="Help" style="--c:#ff9f43;--cd:#d97a1a">${UI.bulb}</button>`}
      </header>
      <aside class="g-target">
        <div class="pip">${art.mascot('happy')}</div>
        <div class="bubble" id="gcap" aria-live="polite"></div>
        <button class="target k-target" data-act="sh-say-replay" aria-label="Hear it again"><span class="spk">${UI.speaker}</span></button>
      </aside>
      <div class="say-board">${stim}
        <div class="say-strip" role="group" aria-label="For the grown-up"><span class="say-lab">${esc(ask)}</span>
          <button class="say-btn yes" data-act="sh-say-yes" aria-label="${st.kind === 'real' ? 'Found one' : 'Yes, I heard it'}">${UI.check}</button>
          <button class="say-btn no" data-act="sh-say-no" aria-label="${st.kind === 'real' ? 'Skip' : 'Not yet, try again'}">${UI.again}</button></div></div>
    </section>`;
  }
  function sayHint(requested) {
    const st = G && G.say; if (!st || st.lock || st.done || st.kind === 'real') return; const sc = st.sc;
    st.hint = Math.min(3, st.hint + 1); if (requested) st.hintReq = true; setMood('think'); sfx('hint');
    if (st.hint === 1) return promptSay(true);
    if (st.kind === 'read') {   // a word to read: the sound it is about first, then Ollie reads it and she echoes
      if (st.hint === 2) { setGCap('Look at each letter. Say the sounds, then the word.'); return say(sndParts(sc).length ? sndParts(sc) : [AU.instr(READW)], { slow: true }); }
      setGCap(`${st.pic.id}. Say it with me!`); return say([wclip(st.pic.id), { k: 'sw_echo', t: 'Say it with me!' }]);
    }
    if (st.hint === 2) { setGCap(`${stretch(st.pic.name, sc.target, sc.mode)}. Listen to the ${sc.mode === 'fin' ? 'end' : 'start'}.`); return say([{ k: 'stretch_' + st.pic.id, t: st.pic.name }, SAYCLUE[sc.mode]], { slow: true }); }
    setGCap(`/${sc.target}/. Say it with me!`); const el = document.querySelector('.say-stim'); if (el) el.classList.add('glow');
    return say([{ k: 'ph_' + sc.target, t: (D.SOUNDS[sc.target] || {}).tts || sc.target }, { k: 'sw_echo', t: 'Say it with me!' }]);
  }
  function sayAnswer(yes) {
    const st = G && G.say; if (!st || st.lock || st.done || screen !== 'game') return; const p = S.current(), sc = st.sc;
    const onward = () => { if (G && G.say === st) { G.say = null; newScene(); } };
    if (st.kind === 'real') {   // the bonus hunt: a star for a find, never a miss
      st.done = true;
      if (!yes) return onward();
      sfx('ok'); setMood('cheer'); G.stars++; p.stars++; S.save(); const c = document.getElementById('sc'); if (c) c.textContent = G.stars; bump('.big-count');
      setGCap('You found one!'); let moved = false; const go = () => { if (!moved) { moved = true; onward(); } };
      say([{ k: 'fb_yes', t: 'Yes!' }, { k: 'cel_great', t: 'Great job!' }]).then(go); setTimeout(go, 4000); return;
    }
    const item = { l: G.level, s: sc.skill.id, tgt: sc.target, mode: sc.mode, pic: st.pic.id, say: 1, ok: yes, ft: yes && st.hint === 0 && st.wrong === 0, h: st.hint, hr: st.hintReq };
    if (yes) { if (st.wrong) item.w = st.wrong; } else item.a = st.wrong;
    S.logItem(p, item); G.items++;
    if (yes) {
      st.done = true; sfx('ok'); setMood('cheer');
      if (st.wrong === 0 && st.hint <= 1) { G.stars++; p.stars++; S.save(); const c = document.getElementById('sc'); if (c) c.textContent = G.stars; bump('.big-count'); }
      setGCap(st.kind === 'read' ? `Yes! ${st.pic.id}!` : `Yes! ${stretch(st.pic.name, sc.target, sc.mode)} ${sc.mode === 'fin' ? 'ends' : 'starts'} with ${sc.target}!`);
      let moved = false; const go = () => { if (!moved) { moved = true; onward(); } };
      say(st.kind === 'read' ? [{ k: 'fb_yes', t: 'Yes!' }, wclip(st.pic.id)] : [{ k: 'fb_yes', t: 'Yes!' }, { k: 'stretch_' + st.pic.id, t: st.pic.name }, { k: sc.mode === 'fin' ? 'fb_ends' : 'fb_starts', t: sc.mode === 'fin' ? 'ends with' : 'starts with' }, { k: 'ph_' + sc.target, t: (D.SOUNDS[sc.target] || {}).tts || sc.target }]).then(go);
      setTimeout(go, 6000); return;
    }
    st.wrong++; sfx('soft');   // "try again": the next hint step follows, exactly as after a wrong tap, and the buttons wait until Ollie has said it
    const p2 = sayHint(false) || Promise.resolve(); let over = false; const un = () => { if (!over) { over = true; st.lock = false; if (G && G.say === st) setMood('happy'); } };
    st.lock = true; p2.then(un); setTimeout(un, 9000);
  }
  /* SH-017 hint ladder. Wrong tap or the lightbulb moves up one rung (FB-005, FB-008). */
  function nextHint(requested) {
    if (!G || screen !== 'game') return; const sc = G.scene;
    clearIdle();
    G.hint = Math.min(3, G.hint + 1); if (requested) G.hintReq = true; G.maxHint = Math.max(G.maxHint || 0, G.hint);
    document.querySelectorAll('.card.sel').forEach(e => e.classList.remove('sel')); G.sel = null;
    const left = sc.matches.filter(m => !sc.found.has(m));
    setMood('think'); sfx('hint');
    let p;
    if (G.hint === 1) {            // (1) replay the target sound and model word
      setGCap(`Listen again: /${sc.target}/ like ${sc.model.name}`); pulse('.target'); p = ask(promptParts(sc, true), { slow: true });
    } else if (G.hint === 2) {     // (2) the clue: one card that does NOT match goes away and the sound is said again. No matching card is lit: at Beginner that was the whole answer.
      const wrongs = shuffle(sc.cards.filter(c => !sc.matches.includes(c.id)).map(c => cardEl(c.id)).filter(e => e && !e.classList.contains('gone')));
      if (wrongs.length > 1) wrongs[0].classList.add('gone');
      setGCap(`One is gone. Listen: /${sc.target}/ like ${sc.model.name}`); pulse('.target'); p = say(promptParts(sc, true), { slow: true });
    } else {                       // (3) name one match, stretch its sound, ask the learner to tap it
      const m = getCard(left[0]); cardEl(m.id).classList.add('glow', 'arrow');
      setGCap(sc.word ? `${m.name}. Can you tap it?` : `${stretch(m.name, sc.target, sc.mode)}. Can you tap it?`);
      p = say([{ k: 'hint3', t: 'This one.' }, sc.word ? wclip(m.id) : { k: 'stretch_' + m.id, t: m.name }, { k: 'hint3b', t: 'Can you tap it?' }]);
    }
    p.then(() => { if (G && screen === 'game') { setMood('happy'); armIdle(); } });
  }
  function bump(sel) { const e = document.querySelector(sel); if (!e) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
  function burst(el) {
    if (document.body.classList.contains('rm')) return;
    const r = el.getBoundingClientRect(), b = document.createElement('div'); b.className = 'burst';
    b.style.left = (r.left + r.width / 2) + 'px'; b.style.top = (r.top + r.height / 2) + 'px';
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2, d = 70 + rnd(60), s = document.createElement('span');
      s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px'); s.style.setProperty('--r', rnd(360) + 'deg');
      s.innerHTML = star(['#ffd93d', '#ff8fc7', '#6aa9ff', '#9be15d'][i % 4]); b.appendChild(s);
    }
    $ov.appendChild(b); setTimeout(() => b.remove(), 1000);
  }
  function endRound() {
    const p = S.current();
    const before = S.itemsFor(p.id).length;
    const sticker = S.awardSticker(p), unlocked = S.checkUnlock(p);
    G.sticker = sticker; G.unlocked = unlocked; G.levelDone = S.levelComplete(p, G.level);
    G.tix = LG.tix ? LG.tix.fromSH(p, G.stars) : null;   // arcade tickets for the round (js/tickets.js)
    nav('celebrate', false);
  }

  /* ------------------------------ celebration ------------------------------ */
  const medal = l => `<svg class="ui medal" viewBox="0 0 100 100"><path d="M28 4l-8 40 22 6zM72 4l8 40-22 6z" fill="#ff5a5f"/><circle cx="50" cy="62" r="32" fill="#ffd93d"/><circle cx="50" cy="62" r="25" fill="#ffb800" opacity=".35"/><text x="50" y="74" text-anchor="middle" font-size="${l === 'done' ? 30 : 36}" font-weight="900" fill="#fff" stroke="#3b2f63" stroke-width="3" paint-order="stroke" font-family="Fredoka, Nunito, sans-serif">${l === 'done' ? '★' : l === 'K' ? 'K' : /^[123]$/.test(l) ? l : '★'}</text></svg>`;
  const lvlLine = (game, l) => [{ k: 'game_' + game, t: (D.GAMES.find(g => g.id === game) || {}).name }, { k: l === 'done' ? 'lvlup_done' : 'lvlup_' + l, t: l === 'done' ? 'You mastered every level of this game! You are a superstar!' : 'You did it! A new level is open!' }];
  const confetti = () => Array.from({ length: 36 }, (_, i) => `<i style="left:${rnd(100)}%;--d:${(Math.random() * 2).toFixed(2)}s;--t:${(2.4 + Math.random() * 2).toFixed(2)}s;background:${['#ffd93d', '#ff8fc7', '#6aa9ff', '#9be15d', '#ff9f43', '#b79bff'][i % 6]}"></i>`).join('');
  const playNext = (g, l) => { const gid = g.mini || g.game || 'sh'; return `<button class="btn huge play-next" data-act="${gid === 'sh' ? 'level' : 'k-level'}" data-g="${gid}" data-l="${l}" aria-label="Play ${l}" style="--c:#ffb800;--cd:#d98f00"><svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg></button>`; };
  /* Level-up screen: Samara cheers, a medal with the new level; shown when a level was mastered earlier but not celebrated yet. */
  function levelUpScreen(o) { G = { levelOnly: true, game: o.game, mini: o.game === 'sh' ? null : o.game, level: o.level, unlocked: o.level, stars: 0, sticker: null }; nav('levelup', false); }
  function rLevelUp() {
    const l = G.unlocked, lim = limitReached(), name = LG.kit.LVN[l] || '', dn = (D.GAMES.find(g => g.id === G.game) || {}).name || '';
    $app.innerHTML = `<section class="celebrate levelup-screen"><div class="confetti" aria-hidden="true">${confetti()}</div>
      <div class="cel-pip">${art.mascot('cheer')}</div>
      <div class="cel-main"><div class="bubble">${l === 'done' ? 'You mastered every level!' : 'Level up!'}</div>
        <div class="medal-pop"><span class="rays"></span>${medal(l)}</div>
        <div class="levelup-big"><b>${esc(dn)}</b><span>${l === 'done' ? 'Every level mastered!' : esc(name) + ' is open'}</span></div>
        <div class="cel-btns">${lim || l === 'done' ? '' : playNext({ game: G.game }, l)}<button class="btn huge" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI.home}</button></div></div></section>`;
    sfx('win'); setTimeout(() => sfx('sticker'), 600);
    say(lvlLine(G.game, l).concat(lim ? [{ k: 'cel_limit', t: "That's all for today. See you tomorrow!" }] : []));
  }
  function rCelebrate() {
    const p = S.current(), lim = limitReached(), st = G.sticker, bk = LG.art.STICKER_BOOKS, trl = G.trailInfo;
    const bookBanner = st && st.bookDone ? `<div class="bookdone">${st.allDone ? 'Every sticker book is full!' : `Sticker book full! Next: <b>${esc(bk[st.nextBook].name)}</b>`}</div>` : '';
    $app.innerHTML = `<section class="celebrate${G.tix ? ' has-tix' : ''}${G.tix && G.tix.atLimit && !lim ? ' tix-at-lim' : ''}"><div class="confetti" aria-hidden="true">${confetti()}</div>
      <div class="cel-pip">${art.mascot('cheer')}</div>
      <div class="cel-main">
        <div class="bubble">${trl && !trl.more ? (trl.bubble || (trl.stars >= 2 ? 'Step done!' : 'Good practice!')) : G.check ? 'Great adventure!' : G.unlocked ? 'Level up!' : st.dup ? 'Great job!' : 'You got a sticker!'}</div>
        <div class="sticker-pop"><span class="rays"></span>${art.sticker(st.id)}</div>
        ${bookBanner}
        <div class="cel-stars">${Array.from({ length: Math.min(G.stars, 10) }, (_, i) => `<span style="--i:${i}">${star('#ffd93d')}</span>`).join('')}</div>
        ${G.tix ? LG.tix.rowHTML(G.tix, lim) : ''}
        ${G.unlocked ? `<div class="levelup-big">${medal(G.unlocked)}<span>${G.unlocked === 'done' ? 'Every level mastered!' : esc(LG.kit.LVN[G.unlocked]) + ' is open'}</span></div>` : ''}
        <div class="cel-btns">${trl && !lim ? LG.trail.celebrateBtns(trl) : G.check ? (G.more ? `<button class="btn huge play-next" data-act="k-chk-next" aria-label="Next adventure" style="--c:#ffb800;--cd:#d98f00"><svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg></button>` : '') : lim ? '' : G.unlocked && G.unlocked !== 'done' ? playNext(G, G.unlocked) : `<button class="btn huge" data-act="again" aria-label="Play again" style="--c:#3fc46a;--cd:#25963f">${UI.again}</button>`}
          <button class="btn huge" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI.home}</button></div>
      </div></section>`;
    sfx('win'); setTimeout(() => sfx('sticker'), 600);
    const six = G.stars === 6;
    let cel = G.check ? [{ k: 'new_kit_chk_done', t: 'Great adventure! You did it!' }].concat(st.dup ? [] : [{ k: 'cel_new_sticker', t: 'You got a new sticker!' }]) : G.mini ? [{ k: 'cel_great', t: 'Great job!' }].concat(st.dup ? [] : [{ k: 'cel_new_sticker', t: 'You got a new sticker!' }]) : [{ k: 'cel_great', t: 'Great job!' }, st.dup
      ? { k: six ? 'cel_dup' : 'cel_sounds', t: six ? 'You found six sounds!' : 'You found the sounds!' }
      : { k: six ? 'cel_sticker' : 'cel_sounds_sticker', t: six ? 'You found six sounds and got a new sticker!' : 'You found the sounds and got a new sticker!' }];
    if (st.bookDone) cel.push(st.allDone ? { k: 'book_all', t: 'You have every sticker in every book! You are amazing!' } : { k: 'cel_bookdone', t: 'You filled a whole sticker book!' }, ...(st.allDone ? [] : [{ k: 'cel_booknext', t: 'A brand new sticker book is ready!' }, { k: bk[st.nextBook].say, t: bk[st.nextBook].name }]));
    if (G.unlocked) cel = cel.concat(lvlLine(G.mini || 'sh', G.unlocked));
    if (trl) cel = cel.concat(trl.parts);
    if (G.tix) cel = cel.concat(LG.tix.parts(G.tix, lim));
    if (lim && !G.check) cel.push({ k: 'cel_limit', t: "That's all for today. See you tomorrow!" });
    say(cel);
    if (G.tix) LG.tix.animate(G.tix);
  }

  /* ------------------------------ stickers ------------------------------ */
  let bookView = null;
  function rStickers() {
    const p = S.current(), bk = LG.art.STICKER_BOOKS, have = new Set(p.stickers), cur = S.currentBook(p), vi = bookView != null && (bookView !== 'gold' || (LG.tix && LG.tix.on(p))) ? bookView : cur;
    const full = b => b.ids.every(id => have.has(id)), gold = vi === 'gold', b = bk[gold ? cur : vi];   // 'gold': the gold stickers bought with tickets (js/tickets.js)
    const tabs = bk.map((x, i) => { const open = i <= cur, n = x.ids.filter(id => have.has(id)).length; return `<button class="book-tab ${i === vi && !gold ? 'on' : ''} ${full(x) ? 'full' : ''} ${open ? '' : 'locked'}" data-act="book" data-i="${i}" style="--a:${x.color}" aria-label="${esc(x.name)}"><i>${full(x) ? '★' : open ? n : '?'}</i><span>${open ? esc(x.name) : 'Next book'}</span></button>`; }).join('') + (LG.tix ? LG.tix.goldTab(p, gold) : '');
    const open = vi <= cur;
    $app.innerHTML = `<section class="stickers"><header class="g-top"><button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI.home}</button><div class="book-tabs">${tabs}</div><div class="count big-count">${art.sticker('star')}<b>${p.stickers.length}</b></div></header>
      ${gold ? LG.tix.goldAlbum(p) : `<div class="book-title" style="--a:${b.color}">${open ? esc(b.name) : 'A new sticker book is waiting!'} <small>${b.ids.filter(id => have.has(id)).length}/${b.ids.length}</small>${full(b) && vi === cur && vi < bk.length - 1 ? '<em>Full! Next book is open</em>' : ''}</div>
      <div class="album">${b.ids.map(id => have.has(id) ? `<button class="slot got" data-act="sticker-tap" data-id="${id}" aria-label="Sticker: ${esc(String(id).replace(/[_-]/g, ' '))}">${art.sticker(id)}</button>` : `<div class="slot"><span>?</span></div>`).join('')}</div>`}</section>`;
    say(gold ? LG.tix.line('new_tix_gold') : { k: b.say, t: b.name });
  }

  function limitReached() { const p = S.current(); return !!p && S.usedToday(p) >= S.limitSec(p); }
  function wrapUp() {
    const p = S.current();
    $ov.innerHTML = `<div class="modal"><div class="panel wrap" role="dialog" aria-modal="true" aria-label="All done for today"><div class="cel-pip small">${art.mascot('cheer')}</div><h2>All done for today!</h2><p>See you tomorrow!</p>
      <div class="cel-stars">${Array.from({ length: Math.min(p.stars, 10) }, (_, i) => `<span style="--i:${i}">${star('#ffd93d')}</span>`).join('')}</div>
      <div class="cel-btns"><button class="btn huge" data-act="close-modal" aria-label="OK" style="--c:#4d96ff;--cd:#2f6fd6">${UI.check}</button><button class="btn round small-grown" data-act="gate-extend" aria-label="Grown-ups">${UI.grown}</button></div></div></div>`;
    say({ k: 'cel_limit', t: "That's all for today. See you tomorrow!" });
  }
  /* Play time. Only time with a game on screen counts, and only while someone is there: after 90 seconds without a touch the clock pauses,
     so a tablet left on the table does not use up the day (the idle reminders stop by then too). */
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { lastInput = Date.now(); }, true));
  setInterval(() => {
    if ((screen !== 'game' && screen !== 'mini' && screen !== 'ab') || document.hidden || Date.now() - lastInput > 90000) return; const p = S.current(); if (!p) return;
    tickBuf++; p.time[S.today()] = (p.time[S.today()] || 0) + 1;
    /* PROG-005: seconds per game per day (the last 60 days are kept) */
    const gid = screen === 'game' ? 'sh' : screen === 'ab' ? (LG.arcade.current || 'ab') : (LG.kit.state && LG.kit.state.id) || 'sh', gt = p.gtime = p.gtime || {};
    if (!gt[S.today()]) { gt[S.today()] = {}; Object.keys(gt).sort().slice(0, -60).forEach(d => delete gt[d]); }
    gt[S.today()][gid] = (gt[S.today()][gid] || 0) + 1;
    if (tickBuf % 5 === 0) S.save();
    const left = S.limitSec(p) - S.usedToday(p), key = p.id + '|' + S.today() + '|' + (p.extra[S.today()] || 0);   // one heads-up per player, per day, per extension
    if (left <= 120 && left > 0 && warned !== key) { warned = key; toast('Almost time to finish!', 3000); say({ k: 'limit_soon', t: 'Almost time to finish. Let us finish this round.' }); }
  }, 1000);

  /* ------------------------------ adult gate (PRIV-006) ------------------------------ */
  function openGate(onPass) {
    let pass = S.db.passcode, a, b, typed = '', forgot = 0, ans;
    const newQ = () => { do { a = 14 + rnd(6); b = 6 + rnd(4); } while (a * b <= 100); ans = String(a * b); };
    newQ();
    const draw = (shake) => {
      const math = !pass || forgot;
      $ov.innerHTML = `<div class="modal"><div class="panel gate ${shake ? 'shake' : ''}" role="dialog" aria-modal="true" aria-label="Grown-ups only"><button class="btn round close" data-act="close-modal" aria-label="Close">${UI.x}</button>
        <div class="gate-icon">${UI.lock}</div><h2>Grown-ups only</h2>
        <p class="q">${math ? `${forgot ? `Question ${forgot} of 3: what` : 'What'} is <b>${a} × ${b}</b> ?` : 'Enter your passcode'}</p>
        <div class="entry" aria-live="polite">${typed ? (math ? typed : '•'.repeat(typed.length)) : '&nbsp;'}</div>
        <div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="del" class="alt" aria-label="Delete">⌫</button><button data-k="0">0</button><button data-k="ok" class="ok">OK</button></div>
        ${pass && !forgot ? '<button class="linkish" data-k="forgot">Forgot the passcode?</button>' : ''}</div></div>`;
    };
    draw();
    $ov.onclick = e => {
      const k = e.target.closest('[data-k]'); if (!k) return; const v = k.dataset.k;
      if (v === 'forgot') { forgot = 1; typed = ''; newQ(); draw(); return; }   // three sums in a row clear the passcode; the grown-up area then says so in Level history
      if (v === 'del') typed = typed.slice(0, -1); else if (v === 'ok') {
        if (forgot) {
          if (typed !== ans) { forgot = 1; typed = ''; newQ(); draw(true); return; }
          if (forgot < 3) { forgot++; typed = ''; newQ(); draw(); return; }
          S.db.passcode = null; S.db.history.push({ p: S.db.current || (S.profiles()[0] || {}).id, d: S.today(), note: 'Passcode cleared with the three-sums check' }); S.save();
          $ov.onclick = null; $ov.innerHTML = ''; onPass(); toast('Passcode cleared. Set a new one under Whole app.', 4000); return;
        }
        if (typed === (pass || ans)) { $ov.onclick = null; $ov.innerHTML = ''; onPass(); return; }
        typed = ''; if (!pass) newQ(); draw(true); return;
      } else if (typed.length < 6) typed += v;
      draw();
    };
  }
  function closeModal() { $ov.onclick = null; $ov.innerHTML = ''; }

  /* ------------------------------ grown-up area ------------------------------ */
  let parentPid = null, reportGame = null;
  function pct(x) { return Math.round(x * 100) + '%'; }
  function rParent() {
    const ps = S.profiles(); if (!parentPid || !S.profile(parentPid)) parentPid = S.db.current || (ps[0] && ps[0].id);
    const p = S.profile(parentPid);
    let body = '';
    if (!p) body = `<div class="card-a"><p>No players yet. Add one to get started, or bring one back from a backup file.</p><button class="mini" data-act="import">Restore from a backup file</button> <input type="file" id="bkfile" accept=".json,application/json" hidden></div>`;
    else {
      const rows = D.SKILLS.map(s => {
        const st = S.skillStats(p.id, s.id), status = S.skillStatus(p, s.id), ov = p.overrides[s.id];
        return `<tr><td>${esc(LG.kit.LVN[s.level] || s.level)}</td><td>${esc(s.label)}</td><td><span class="pill ${status.replace(' ', '-')}">${status}${ov ? ' (set by adult)' : ''}</span></td>
          <td>${st.n}</td><td>${st.scored ? pct(st.acc) : '–'}</td><td>${st.hints}</td><td>${st.sessions}</td>
          <td><button class="mini" data-act="ov" data-s="${s.id}" data-v="mastered">Mark mastered</button> <button class="mini" data-act="ov" data-s="${s.id}" data-v="practicing">Needs practice</button>${ov ? ` <button class="mini" data-act="ov" data-s="${s.id}" data-v="">Clear</button>` : ''}</td></tr>`;
      }).join('');
      const miss = {}; S.itemsFor(p.id).filter(i => !i.ok && (i.g || 'sh') === 'sh' && i.pic && !i.say).forEach(i => { const key = `${i.mode}|${i.tgt}|${i.pic}`; miss[key] = (miss[key] || 0) + 1; });
      const conf = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => { const [mode, tgt, pic] = k.split('|'); const c = art.PICS.find(x => x.id === pic);   // c is a picture; the word hunts of 1st to 3rd grade have no picture, only the word
        const what = { init: 'words that start with', fin: 'words that end with', mid: 'the middle sound', has: 'the sound', syl: 'syllables:', soft: 'soft' }[mode] || '';
        return c && (mode === 'init' || mode === 'fin')
          ? `<li>Picked <b>${esc(pic)}</b> (${mode === 'fin' ? 'ends with' : 'starts with'} /${esc(mode === 'fin' ? c.fin : c.init)}/) when hunting /${esc(tgt)}/ × ${n}</li>`
          : `<li>Picked the word <b>${esc(pic)}</b> when hunting ${what} ${esc(tgt)} × ${n}</li>`; }).join('') || '<li>No mix-ups yet.</li>';
      const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
      const week = Math.round(days.reduce((s, d) => s + (p.time[d] || 0), 0) / 60), todayM = Math.round(S.usedToday(p) / 60);
      const hist = S.db.history.filter(h => h.p === p.id).map(h => `<li>${LG.report.histLine(h)}</li>`).join('') || '<li>No level changes yet.</li>';
      body = `${LG.report.summaryCard(p, reportGame)}${LG.report.checkCard(p)}<div class="card-a"><h3>Sound Hunt progress for ${esc(S.fullName(p))}</h3>
          <div class="table-wrap"><table><thead><tr><th>Level</th><th>Skill</th><th>Status</th><th>Found</th><th>First-try</th><th>With a hint</th><th>Days played</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
          <p class="note">First-try means found with no hint and no wrong tap first. Finds made after a hint are practice: they count neither for nor against. The mastery numbers are under "Mastery rule" below.</p>
          <label class="row">Sound Hunt level <select data-act="setlevel"><option value="auto" ${p.shHold ? '' : 'selected'}>Automatic (by mastery)</option>${S.LEVELS.filter(l => D.SKILLS.some(x => x.level === l) || l === 'B').map((l, i) => `<option value="${l}" ${p.shHold && S.LEVELS.filter(x => p.unlocked[x]).pop() === l ? 'selected' : ''}>${i === 0 ? 'Beginner only' : 'Up to ' + LG.kit.LVN[l]}</option>`).join('')}</select></label>
          <p class="note">On Automatic the next level opens when a level is mastered. Pick a level here to hold Sound Hunt there, up or down, until you choose Automatic again.</p>
          <div class="row">Start Sound Hunt over at <select data-kreset-lv="sh" aria-label="Start Sound Hunt again at">${S.LEVELS.filter(l => D.SKILLS.some(x => x.level === l) || l === 'B').map(l => `<option value="${l}" ${l === 'B' ? 'selected' : ''}>${esc(LG.kit.LVN[l] || l)}</option>`).join('')}</select> <button class="mini danger" data-act="kreset" data-g="sh">Reset level</button></div></div>
        ${LG.trail ? LG.trail.parentCard(p) : ''}${LG.arcade ? LG.arcade.parentCards(p) : ''}${LG.tix ? LG.tix.parentCard(p) : ''}${LG.kit ? LG.kit.parentCard(p) : ''}
        <div class="card-a"><h3>Mix-ups to watch</h3><ul>${conf}</ul></div>
        <div class="card-a"><h3>Play time</h3><p>Today <b>${todayM} min</b> of ${p.settings.dailyMin ? p.settings.dailyMin + (p.extra[S.today()] || 0) : 'no limit'} · last 7 days <b>${week} min</b> · stickers ${p.stickers.length}/${art.STICKER_IDS.length} · stars ${p.stars}</p>
          <button class="mini" data-act="extend">+10 minutes today</button></div>
        <div class="card-a"><h3>Settings for ${esc(S.fullName(p))}</h3>
          <label class="row"><input type="checkbox" data-set="sfx" ${p.settings.sfx ? 'checked' : ''}> Sound effects</label>
          <label class="row"><input type="checkbox" data-set="slow" ${p.settings.slow ? 'checked' : ''}> Slower speech</label>
          <label class="row"><input type="checkbox" data-set="reduceMotion" ${p.settings.reduceMotion ? 'checked' : ''}> Reduce motion and animation</label>
          <label class="row"><input type="checkbox" data-set="bigText" ${p.settings.bigText ? 'checked' : ''}> Bigger text</label>
          <label class="row"><input type="checkbox" data-set="moreTime" ${p.settings.moreTime ? 'checked' : ''}> More time: wait twice as long before a question is repeated</label>
          <label class="row"><input type="checkbox" data-set="readSelf" ${p.settings.readSelf ? 'checked' : ''}> Child reads the questions (Ollie stays quiet)</label>
          <p class="note">${esc(S.shortName(p))} reads every question and instruction from the screen. Ollie still cheers, still says what was picked, still plays the sounds a question is about (a speech sound, a word to listen to), and still reads a card aloud when its speaker is tapped.</p>
          <label class="row"><input type="checkbox" data-set="withAdult" ${p.settings.withAdult ? 'checked' : ''}> A grown-up is playing along</label>
          <p class="note">With a grown-up playing along, some questions ask ${esc(S.shortName(p))} to say or read the answer out loud, and you tap the tick (you heard it) or the round arrow (try again). These are the questions that cannot be guessed. Turn it off when ${esc(S.shortName(p))} plays alone and every question goes back to tapping.</p>
          <label class="row">Daily play limit <select data-set="dailyMin">${[0, 10, 15, 20, 30, 45, 60].map(m => `<option value="${m}" ${p.settings.dailyMin === m ? 'selected' : ''}>${m ? m + ' minutes' : 'No limit'}</option>`).join('')}</select></label></div>
        <div class="card-a"><h3>Whole app</h3>
          <label class="row"><input type="checkbox" data-gset="storiesGate" ${S.db.storiesGate ? 'checked' : ''}> Ask a grown-up check before opening Stories (leaves the games)</label>
          <div class="row"><button class="mini" data-act="passcode">${S.db.passcode ? 'Change or clear passcode' : 'Set a passcode (instead of the math question)'}</button></div></div>
        <div class="card-a"><h3>Mastery rule (all players)</h3>
          <label class="row">First-try accuracy <select data-mset="acc">${[0, 70, 75, 80, 85, 90, 95].map(v => `<option value="${v}" ${S.db.mastery.acc === v ? 'selected' : ''}>${v ? v + '%' : 'Standard (85%, Clock Detective 90%)'}</option>`).join('')}</select></label>
          <label class="row">Over at least <select data-mset="items">${[10, 15, 20, 25, 30].map(v => `<option value="${v}" ${S.db.mastery.items === v ? 'selected' : ''}>${v} scored questions</option>`).join('')}</select></label>
          <label class="row">On at least <select data-mset="days">${[1, 2, 3].map(v => `<option value="${v}" ${S.db.mastery.days === v ? 'selected' : ''}>${v} different day${v > 1 ? 's' : ''}</option>`).join('')}</select></label>
          <p class="note">A skill is mastered when it meets all three. Only the last 30 questions of a skill are looked at in the other games; Sound Hunt looks at all of them.</p></div>
        <div class="card-a"><h3>This device</h3>
          <p id="offline-line">${offlineLine()}</p>
          <div class="row"><button class="mini" data-act="offline-now">Save all sounds for offline play now</button></div>
          <p class="${S.saveError ? 'warn' : 'note'}">${S.saveError ? 'Saving failed: the storage for this site is full. Download a backup below, then reset a game or delete a player to make room. Until then new progress is not kept.' : `Progress uses about ${Math.max(1, Math.round(S.bytes() / 1024))} KB of this site's storage (browsers allow about 5,000 KB).`}${S.trimmed ? ` ${S.trimmed} of the oldest answer records were dropped to make room; mastery is not affected.` : ''}</p></div>
        <div class="card-a"><h3>Level history</h3><ul>${hist}</ul></div>
        <div class="card-a"><h3>Picture</h3>
          <div class="av-pick">${AV.map((a, i) => `<button class="av ${!p.photo && p.avatar === a ? 'on' : ''}" data-act="pav" data-av="${a}" aria-label="${a}" style="--bg:${AV_BG[i]}">${avatarSvg(a)}</button>`).join('')}${photoBtn(p.photo, 'pphoto')}</div>
          <input type="file" id="photofile" data-ctx="edit" accept="image/*" hidden>
          ${p.photo ? '<button class="mini danger" data-act="pphoto-del">Remove the photo</button>' : ''}
          <p class="note">A photo is shrunk to a small square and kept on this device and in backups only, never on the website.</p></div>
        <div class="card-a"><h3>Player names</h3>
          <label class="row col">Full name (kept only on this device)<input id="pname" maxlength="40" autocomplete="off" value="${esc(p.name || '')}" placeholder="Optional"></label>
          <label class="row col">Short name (on the profile card and in greetings)<input id="pnick" maxlength="12" autocomplete="off" value="${esc(p.nick || '')}" placeholder="A nickname"></label>
          <label class="row col">Say the short name as (optional)<input id="psayas" maxlength="40" autocomplete="off" value="${esc(p.sayAs || '')}" placeholder="How the voice should say it, e.g. Kay-tee for KT"></label>
          <div class="row col">Ollie says<div class="call-pick" role="group" aria-label="Name Ollie says"><button class="chip ${p.callBy !== 'name' ? 'on' : ''}" data-act="callby" data-c="nick">the short name</button><button class="chip ${p.callBy === 'name' ? 'on' : ''}" data-act="callby" data-c="name" ${p.name ? '' : 'disabled'}>the full name</button></div></div>
          ${prPick(p.pronouns, 'ppr')}
          <p class="note">The short name is what the child sees. Ollie says a name between the recorded “Hi” and “Pick a game!”: a recording of the name if one is added below, otherwise the device voice (using “Say it as” if filled in). The full name stays on this device and is only shown in the grown-up area.</p>
          <button class="mini" data-act="save-names">Save names</button>
          <h4>Name recordings (optional)</h4>
          ${['nick', 'name'].map(w => `<div class="row">${w === 'nick' ? 'Short name' : 'Full name'}: ${p.clips && p.clips[w] ? `<button class="mini" data-act="clip-play" data-w="${w}">Play</button> <button class="mini danger" data-act="clip-del" data-w="${w}">Remove</button>` : `<button class="mini" data-act="clip-add" data-w="${w}">Add a recording</button>`}</div>`).join('')}
          <input type="file" id="clipfile" accept="audio/*" hidden>
          <p class="note">A short sound file (mp3, under 300 KB) of the name being said. It is kept on this device and in backups only, never on the website.</p></div>
        <div class="card-a"><h3>What is stored (PRIV-008)</h3><p class="note">Only on this device: short name, optional full name, how to say the name, pronouns, any name recordings added above, the picture (a drawn animal or a photo added above), levels, stars, stickers, and one record per answer (which sound, which picture, right or not, hint used, date). No location, and no recordings of the child's voice. Nothing is sent anywhere.</p>
          <button class="mini" data-act="export">Download backup (JSON)</button> <button class="mini" data-act="import">Restore from a backup file</button> <input type="file" id="bkfile" accept=".json,application/json" hidden> <button class="mini danger" data-act="delete">Delete ${esc(S.fullName(p))} and all their data</button>
          <p class="note">A backup holds one player. Keep a copy somewhere off this device: clearing the browser's data, or losing the tablet, loses the progress.</p></div>`;
    }
    $app.innerHTML = `<section class="parent"><header class="p-top"><button class="btn round" data-act="home-final" aria-label="Back" style="--c:#4d96ff;--cd:#2f6fd6">${UI.back}</button><h1>Grown-up area</h1></header>
      <div class="p-body"><div class="chips">${ps.map(x => `<button class="chip ${x.id === parentPid ? 'on' : ''}" data-act="ppick" data-id="${x.id}"><span>${faceOf(x)}</span>${esc(S.shortName(x))}</button>`).join('')}<button class="chip add" data-act="newplayer">+ Add player</button></div>${body}</div></section>`;
  }
  /* Pronoun chips: she / her or he / him. They / them is kept for groups, so it is not a choice for one player. */
  const prPick = (cur, act) => `<div class="row col">Pronouns<div class="pr-pick" role="group" aria-label="Pronouns">${['she', 'he'].map(k => `<button class="chip ${cur === k ? 'on' : ''}" data-act="${act}" data-pr="${k}" aria-pressed="${cur === k}">${k === 'she' ? 'she / her' : 'he / him'}</button>`).join('')}</div></div>`;
  function rNewPlayer() {
    const st = { av: 'cat', lv: 'B', pr: null, photo: '' };
    $app.innerHTML = `<section class="parent"><header class="p-top"><button class="btn round" data-act="back-profiles" aria-label="Back" style="--c:#4d96ff;--cd:#2f6fd6">${UI.back}</button><h1>New player</h1></header>
      <div class="p-body"><div class="card-a"><label class="row col">Name <input id="nick" maxlength="12" autocomplete="off" placeholder="A first name or nickname"></label>
      <label class="row col">Say it as (optional) <input id="sayas" maxlength="40" autocomplete="off" placeholder="How the voice should say it, e.g. Kay-tee for KT"></label>
      ${prPick(null, 'prpick')}
      <p class="note">A name, a picture, pronouns and a starting level are all that is needed (PROF-002). A nickname instead of a full real name is recommended (PROF-003). Everything stays on this device.</p>
      <p class="note">Not sure of the level? Create the player, then open the grown-up area and start a warm-up check: it finds the level for each game.</p>
      <div class="row col">Picture<div class="av-pick">${AV.map((a, i) => `<button class="av ${a === 'cat' ? 'on' : ''}" data-act="avpick" data-av="${a}" aria-label="${a}" style="--bg:${AV_BG[i]}">${avatarSvg(a)}</button>`).join('')}${photoBtn('', 'photopick')}</div>
        <input type="file" id="photofile" data-ctx="new" accept="image/*" hidden></div>
      <div class="row col">Start Sound Hunt at<div class="lv-pick"><button class="chip on" data-act="lvpick" data-lv="B">Beginner</button><button class="chip" data-act="lvpick" data-lv="K">Kindergarten</button></div></div>
      <button class="btn wide" data-act="create" style="--c:#3fc46a;--cd:#25963f">Create player</button></div></div></section>`;
    rNewPlayer.st = st;
  }

  /* ------------------------------ events ------------------------------ */
  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t) return; const act = t.dataset.act;
    const p = S.current();
    switch (act) {
      case 'pick': S.setCurrent(t.dataset.id); nav('hub'); say([{ k: 'hi', t: 'Hi' }, S.namePart(S.current()), AU.instr({ k: 'pick_a_game', t: 'Pick a game!' })]); break;   // reading mode: the greeting stays, "Pick a game!" is read
      case 'gate-new': openGate(() => nav('newplayer')); break;
      case 'gate-parent': openGate(() => { parentPid = S.db.current; nav('parent'); }); break;
      case 'switch': S.setCurrent(null); nav('profiles'); break;
      case 'tile': tileTap(t.dataset.id); break;
      case 'stories': {
        if (S.db.storiesGate) { e.preventDefault(); openGate(() => { location.href = STORIES_URL; }); } else { ask({ k: 'stories', t: 'Stories' }); }
        break;
      }
      case 'stickers': bookView = null; nav('stickers'); break;
      case 'book': { const p = S.current(); if (t.dataset.i === 'gold') { bookView = 'gold'; render(); break; } const i = Number(t.dataset.i); if (i <= S.currentBook(p)) { bookView = i; render(); } else { sfx('soft'); } break; }
      case 'sticker-tap': say({ k: 'ok', t: 'Nice sticker!' }); sfx('ok'); break;
      case 'level': closeModal(); startRound(t.dataset.l); break;
      case 'close-modal': closeModal(); break;
      case 'home': case 'home-final': G = null; nav(screen !== 'th' && backOf(screen) === 'th' ? 'th' : 'hub', true); break;
      case 'th-open': nav('th'); ask(AU.instr({ k: 'new_th_title', t: TH_NAME + '!' })); break;
      case 'again': if (G && G.mini) LG.kit.start(G.mini, G.level); else startRound(G.level); break;
      case 'replay': clearIdle(); promptScene(false); break;
      case 'help': if (G && !G.lock) nextHint(true); break;
      case 'hear': e.stopPropagation(); hearCard(t.dataset.pic); break;
      case 'card': e.stopPropagation(); cardTap(t.dataset.pic); break;
      case 'ppick': parentPid = t.dataset.id; render(); break;
      case 'sh-say-yes': sayAnswer(true); break;
      case 'sh-say-no': sayAnswer(false); break;
      case 'sh-say-help': sayHint(true); break;
      case 'sh-say-replay': promptSay(false); break;
      case 'rep-open': { reportGame = reportGame === t.dataset.g ? null : t.dataset.g; render(); const c = document.getElementById(reportGame ? 'rep-game' : 'rep-summary'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'start' }); break; }
      case 'rep-download': { const pp = S.profile(parentPid); if (!pp) break; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([LG.report.text(pp)], { type: 'text/plain' })); a.download = `progress-${S.shortName(pp)}-${S.today()}.txt`; document.body.appendChild(a); a.click(); a.remove(); break; }
      case 'chk-start': {   // SKIP-001: a grown-up starts the warm-up check for one game or all of them
        const pp = S.profile(parentPid); if (!pp) break;
        const gsel = document.getElementById('chk-game'), lsel = document.getElementById('chk-level'), gid = (gsel && gsel.value) || 'all';
        S.setCurrent(pp.id); G = null;
        if (!LG.kit.startCheck(gid === 'all' ? LG.kit.checkGames() : [gid], (lsel && lsel.value) || null)) toast('That game cannot be checked yet');
        break;
      }
      case 'chk-apply': {   // the grown-up accepts a level a check showed that is below the level in use
        const pp = S.profile(parentPid); if (!pp) break; const gid = t.dataset.g, lv = t.dataset.l, nm = (D.GAMES.find(g => g.id === gid) || { name: gid }).name;
        confirmBox(`Set ${nm} to ${LG.kit.LVN[lv]} for ${S.shortName(pp)}? Answer history, stars and stickers stay.`, () => { LG.kit.applyPlacement(pp, gid, lv, true); S.db.checks.filter(c => c.p === pp.id && c.g === gid && c.placed === lv).forEach(c => { c.applied = true; }); S.save(); render(); toast(nm + ' set to ' + LG.kit.LVN[lv]); }, { title: 'Use this level?', yes: 'Set level' });
        break;
      }
      case 'newplayer': nav('newplayer'); break;
      case 'back-profiles': nav('profiles'); break;
      case 'avpick': document.querySelectorAll('.av').forEach(x => x.classList.toggle('on', x === t)); rNewPlayer.st.av = t.dataset.av; rNewPlayer.st.photo = ''; break;
      case 'photopick': case 'pphoto': { const f = document.getElementById('photofile'); if (f) { f.value = ''; f.click(); } break; }
      case 'pav': { const pp = S.profile(parentPid); if (!pp) break; S.setPicture(pp, { avatar: t.dataset.av, photo: '' }); render(); break; }
      case 'pphoto-del': { const pp = S.profile(parentPid); if (!pp) break; S.setPicture(pp, { photo: '' }); render(); toast('Photo removed'); break; }
      case 'lvpick': document.querySelectorAll('[data-act=lvpick]').forEach(x => x.classList.toggle('on', x === t)); rNewPlayer.st.lv = t.dataset.lv; break;
      case 'prpick': document.querySelectorAll('[data-act=prpick]').forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-pressed', x === t); }); rNewPlayer.st.pr = t.dataset.pr; break;
      case 'create': {
        const nick = document.getElementById('nick').value.trim(); if (!nick) { toast('Please type a name'); break; }
        if (!rNewPlayer.st.pr) { toast('Please pick pronouns'); break; }
        const np = S.addProfile({ nick, avatar: rNewPlayer.st.av, photo: rNewPlayer.st.photo, level: rNewPlayer.st.lv, pronouns: rNewPlayer.st.pr, sayAs: (document.getElementById('sayas') || {}).value }); S.setCurrent(null); parentPid = np.id; nav('profiles', false); history.replaceState({ s: 'profiles' }, ''); break;
      }
      case 'ov': {   // ADM-006: mark a skill mastered or needing practice. Sound Hunt skills are "B1"; the other games' are "<game>:<skill>".
        const pp = S.profile(parentPid), key = t.dataset.s, kit = key.includes(':'), gid = kit ? key.split(':')[0] : 'sh';
        if (t.dataset.v) pp.overrides[key] = t.dataset.v; else delete pp.overrides[key];
        const kitSkill = kit ? Object.values((LG.kit.games[gid] || {}).skills || {}).flat().find(x => x.id === key.split(':')[1]) : null;
        const label = ((kit ? kitSkill : D.SKILLS.find(x => x.id === key)) || {}).label || key;
        S.db.history.push({ p: pp.id, d: S.today(), note: `${(D.GAMES.find(g => g.id === gid) || {}).name}: "${label}" ${t.dataset.v === 'mastered' ? 'marked mastered' : t.dataset.v ? 'marked as needing practice' : 'back to automatic'} (adult)` });
        if (kit) LG.kit.checkUnlock(pp, gid); else S.checkUnlock(pp); S.save(); render(); break;
      }
      case 'extend': { const pp = S.profile(parentPid); pp.extra[S.today()] = (pp.extra[S.today()] || 0) + 10; S.db.history.push({ p: pp.id, d: S.today(), note: '10 minutes added for today (adult)' }); S.save(); render(); toast('Added 10 minutes'); break; }
      case 'gate-extend': openGate(() => { p.extra[S.today()] = (p.extra[S.today()] || 0) + 10; S.save(); toast('Added 10 minutes'); }); break;
      case 'ppr': { const pp = S.profile(parentPid); if (!pp) break; S.setWho(pp, { pronouns: t.dataset.pr }); render(); toast('Pronouns saved'); break; }
      case 'callby': { const pp = S.profile(parentPid); if (!pp) break; S.setWho(pp, { callBy: t.dataset.c }); render(); break; }
      case 'clip-add': { const f = document.getElementById('clipfile'); if (f) { f.dataset.w = t.dataset.w; f.value = ''; f.click(); } break; }
      case 'clip-play': { const pp = S.profile(parentPid); if (pp && pp.clips[t.dataset.w]) say([{ name: true, t: '', clip: pp.clips[t.dataset.w] }]); break; }
      case 'clip-del': { const pp = S.profile(parentPid); if (!pp) break; S.setClip(pp, t.dataset.w, null); render(); toast('Recording removed'); break; }
      case 'save-names': {
        const pp = S.profile(parentPid); if (!pp) break;
        S.saveNames(pp, { nick: (document.getElementById('pnick') || {}).value, name: (document.getElementById('pname') || {}).value });
        S.setWho(pp, { sayAs: (document.getElementById('psayas') || {}).value });
        render(); toast('Names saved'); break;
      }
      case 'export': { const pp = S.profile(parentPid), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([S.exportJSON(pp)], { type: 'application/json' })); a.download = `learning-games-${S.shortName(pp)}-${S.today()}.json`; document.body.appendChild(a); a.click(); a.remove(); break; }
      case 'import': { const f = document.getElementById('bkfile'); if (f) { f.value = ''; f.click(); } break; }
      case 'offline-now': fillAudio(true); toast('Saving sounds. You can keep using the app.', 2500); break;
      case 'delete': confirmBox('Delete this player and all their progress? This cannot be undone.', () => { S.removeProfile(parentPid); parentPid = null; render(); }); break;
      case 'passcode': setPasscode(); break;
      case 'kreset': case 'kreset-all': {
        const pp = S.profile(parentPid); if (!pp) break;
        const all = t.dataset.act === 'kreset-all', gid = t.dataset.g, lsel = document.querySelector(`[data-kreset-lv="${all ? 'all' : gid}"]`), lv = (lsel && lsel.value) || 'B';
        const gname = id => (D.GAMES.find(g => g.id === id) || { name: id }).name, who = S.shortName(pp) + "'s";
        const text = all ? `Reset all of ${who} games to ${LG.kit.LVN[lv]}? Stickers and stars stay.` : `Reset ${who} ${gname(gid)} to ${LG.kit.LVN[lv]}? Stickers and stars stay.`;
        confirmBox(text, () => { (all ? ['sh'].concat(Object.keys(LG.kit.games).filter(id => (D.GAMES.find(g => g.id === id) || {}).play)) : [gid]).forEach(id => resetLevel(pp, id, lv)); render(); toast(all ? 'All games reset' : gname(gid) + ' reset'); }, { title: all ? 'Reset all games?' : 'Reset this game?', yes: 'Reset', danger: true });
        break;
      }
    }
  }
  /* Sound Hunt keeps its own levels (p.unlocked); every other game resets through the kit. */
  function resetLevel(p, id, lv) {
    if (id !== 'sh') return LG.kit.resetGame(p, id, lv);
    const ix = Math.max(0, S.LEVELS.indexOf(lv));
    S.db.items = S.db.items.filter(i => !(i.p === p.id && (i.g || 'sh') === 'sh'));
    D.SKILLS.forEach(sk => { delete p.overrides[sk.id]; });
    S.LEVELS.forEach((l, i) => { p.unlocked[l] = i <= ix; }); p.shHold = false;
    S.db.history.push({ p: p.id, d: S.today(), game: 'sh', level: S.LEVELS[ix], by: 'adult reset' }); S.save();
  }
  function confirmBox(text, yes, o = {}) {
    $ov.innerHTML = `<div class="modal"><div class="panel ${o.danger ? 'danger-panel' : ''}" role="alertdialog" aria-label="${esc(o.title || 'Are you sure?')}"><h2>${esc(o.title || 'Are you sure?')}</h2><p>${esc(text)}</p><div class="cel-btns"><button class="btn wide" data-c="no" style="--c:#4d96ff;--cd:#2f6fd6">Cancel</button><button class="btn wide" data-c="yes" style="--c:#e0525a;--cd:#b0343c">${esc(o.yes || 'Delete')}</button></div></div></div>`;
    $ov.onclick = e => { const c = e.target.closest('[data-c]'); if (!c) return; closeModal(); if (c.dataset.c === 'yes') yes(); };
  }
  function setPasscode() {
    $ov.innerHTML = `<div class="modal"><div class="panel"><h2>Passcode</h2><p>Type 4 to 6 digits. Leave empty and press Save to go back to the math question.</p><input id="pc" inputmode="numeric" maxlength="6" class="pcin"><div class="cel-btns"><button class="btn wide" data-c="save" style="--c:#3fc46a;--cd:#25963f">Save</button><button class="btn wide" data-c="no" style="--c:#4d96ff;--cd:#2f6fd6">Cancel</button></div></div></div>`;
    $ov.onclick = e => { const c = e.target.closest('[data-c]'); if (!c) return; if (c.dataset.c === 'save') { const v = document.getElementById('pc').value.replace(/\D/g, ''); if (v && v.length < 4) { toast('Use at least 4 digits'); return; } S.db.passcode = v || null; S.save(); toast(v ? 'Passcode saved' : 'Passcode cleared'); } closeModal(); render(); };
  }
  function onChange(e) {
    const t = e.target, p = S.profile(parentPid);
    if (t.dataset.set && p) { p.settings[t.dataset.set] = t.type === 'checkbox' ? t.checked : Number(t.value); S.save(); applySettings(); }
    else if (t.dataset.gset) { S.db[t.dataset.gset] = t.checked; S.save(); }
    else if (t.dataset.mset) { S.db.mastery[t.dataset.mset] = Number(t.value); S.save(); render(); }
    else if (t.id === 'photofile' && t.files && t.files[0]) {
      const f = t.files[0], ctx = t.dataset.ctx;
      if (!/^image\//.test(f.type)) { toast('That is not a picture'); return; }
      shrinkPhoto(f, data => {
        if (!data) { toast('That picture could not be opened', 3500); return; }
        if (ctx === 'new' && rNewPlayer.st) {
          rNewPlayer.st.photo = data; document.querySelectorAll('.av').forEach(x => x.classList.remove('on'));
          const b = document.querySelector('[data-act=photopick]'); if (b) { b.outerHTML = photoBtn(data, 'photopick'); }
        } else if (p) { if (S.setPicture(p, { photo: data })) { render(); toast('Photo saved'); } else toast('Could not save: storage is full', 3500); }
      });
    }
    else if (t.id === 'clipfile' && t.files && t.files[0] && p) {
      const f = t.files[0], w = t.dataset.w;
      if (!/^audio\//.test(f.type)) { toast('That is not a sound file'); return; }
      if (f.size > 300 * 1024) { toast('That recording is too big (keep it under 300 KB)', 3500); return; }
      const fr = new FileReader();
      fr.onload = () => { if (S.setClip(p, w, String(fr.result))) { render(); toast('Recording added'); say([{ name: true, t: '', clip: String(fr.result) }]); } else toast('Could not save: storage is full', 3500); };
      fr.readAsDataURL(f);
    }
    else if (t.id === 'bkfile' && t.files && t.files[0]) {
      const fr = new FileReader();
      fr.onload = () => {
        let b; try { b = S.readBackup(String(fr.result)); } catch (err) { toast(err.message, 3500); return; }
        const there = S.profile(b.profile.id), who = b.profile.nick || b.profile.name || 'this player';
        const go = () => { const r = S.restoreBackup(b); parentPid = r.profile.id; S.db.history.push({ p: r.profile.id, d: S.today(), note: 'Restored from a backup' + (b.saved ? ' made on ' + b.saved : '') }); S.save(); render(); toast('Backup restored'); };
        if (there) confirmBox(`${who} is already on this device. Replace the progress here with the backup${b.saved ? ' from ' + b.saved : ''} (${b.items.length} answers)? What is here now will be lost.`, go, { title: 'Replace this player?', yes: 'Replace', danger: true }); else go();
      };
      fr.readAsText(t.files[0]);
    }
    else if (t.dataset.act === 'setlevel' && p) {
      if (t.value === 'auto') { p.shHold = false; S.db.history.push({ p: p.id, d: S.today(), note: 'Sound Hunt level back to automatic (adult)' }); S.checkUnlock(p); }
      else { const ix = S.LEVELS.indexOf(t.value); S.LEVELS.forEach((l, i) => { p.unlocked[l] = i <= ix; }); p.shHold = true; S.db.history.push({ p: p.id, d: S.today(), game: 'sh', level: t.value, by: 'adult override' }); }
      S.save(); render();
    }
  }
  $app.addEventListener('click', onClick); $ov.addEventListener('click', onClick); $app.addEventListener('change', onChange);
  $app.addEventListener('keydown', e => {
    const t = e.target.closest('.card[data-act=card]');
    if (!t || e.target.closest('.hear')) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cardTap(t.dataset.pic); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { AU.stop(); S.save(); } });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  history.replaceState({ s: 'profiles' }, '');
  render();
  /* Add ?nosw to the address while changing files locally, so the offline cache does not serve an older copy. */
  const canSW = 'serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname)) && !/[?&]nosw/.test(location.search);
  if (canSW) navigator.serviceWorker.register('sw.js').catch(() => {});
  else if ('serviceWorker' in navigator && /[?&]nosw/.test(location.search)) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
  /* Offline sounds. The clips are saved into their own cache a few at a time while the app is open, and the work picks up where it left off on the
     next visit. A clip that fails is simply tried again next time; nothing else depends on it. The grown-up area shows how far it has got. */
  const OFF = { have: 0, total: 0, running: false, done: false, failed: 0, ok: canSW && 'caches' in window };
  function offlineLine() {
    if (!OFF.ok) return 'Offline play is not available in this browser window (it needs the installed app or an https page).';
    if (!OFF.total) return 'Checking which sounds are saved for offline play…';
    if (OFF.have >= OFF.total) return `Ready to play offline: all ${OFF.total.toLocaleString()} sounds are saved on this device.`;
    return `Saving sounds for offline play: ${OFF.have.toLocaleString()} of ${OFF.total.toLocaleString()}${OFF.running ? '…' : OFF.failed ? ' (some did not download; it will try again while the app is open and online)' : ''}`;
  }
  function showOffline() { const e = document.getElementById('offline-line'); if (e) e.textContent = offlineLine(); }
  async function fillAudio(now) {
    if (!OFF.ok || OFF.running) return; OFF.running = true; OFF.failed = 0;
    try {
      const cache = await caches.open('pip-audio-v1'), urls = Array.from(new Set(Object.values(LG.audioPack)));
      const have = new Set((await cache.keys()).map(r => new URL(r.url).pathname)), need = urls.filter(u => !have.has(new URL(u, location.href).pathname));
      OFF.total = urls.length; OFF.have = urls.length - need.length; showOffline();
      let i = 0;
      const worker = async () => {
        while (i < need.length) {
          const u = need[i++];
          if (!now && (screen === 'game' || screen === 'mini' || screen === 'ab')) { await new Promise(r => setTimeout(r, 1500)); i--; continue; }   // stay out of the way of a game in play
          try { const r = await fetch(u, { cache: 'no-cache' }); if (r.status === 200) { await cache.put(new URL(u, location.href).pathname, r); OFF.have++; } else OFF.failed++; } catch (e) { OFF.failed++; if (!navigator.onLine) { i = need.length; } }
          if (OFF.have % 20 === 0) showOffline();
        }
      };
      await Promise.all([worker(), worker(), worker()]);
    } catch (e) { console.warn('[offline sounds]', e); }
    OFF.running = false; OFF.done = true; showOffline(); fillPics();
  }
  /* The Adventure Map's painted pictures (listed in js/map/pics.js) are saved the same way, after the sounds, so the map works offline too. */
  async function fillPics() {
    if (!OFF.ok || !LG.mapPics || !navigator.onLine) return;
    try { const cache = await caches.open('pip-img-v1'), have = new Set((await cache.keys()).map(r => new URL(r.url).pathname));
      for (const id of LG.mapPics) { const u = new URL(`img/map/${id}.webp`, location.href).pathname; if (have.has(u)) continue;
        try { const r = await fetch(u, { cache: 'no-cache' }); if (r.status === 200) await cache.put(u, r); } catch (e) { return; } }
    } catch (e) { console.warn('[offline pictures]', e); }
  }
  if (OFF.ok) { setTimeout(() => fillAudio(false), 4000); window.addEventListener('online', () => fillAudio(false)); }
  /* Another tab or the installed app saved (js/store.js): redraw the calm screens so they show the same progress. A game in play is left alone. */
  LG.onStoreSync = () => { if (screen === 'profiles' || screen === 'hub' || screen === 'th' || screen === 'stickers') render(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $ov.querySelector('.modal')) closeModal(); });
  /* finishMini: end of a round in a kit game (js/kit.js): sticker, then the shared celebration screen. */
  function finishMini(res) {
    const p = S.current(); const sticker = S.awardSticker(p);
    G = { mini: res.game, level: res.level, stars: res.stars, sticker, unlocked: res.unlocked, levelDone: false, trailInfo: res.trail && LG.trail ? LG.trail.roundDone(res) : null };
    G.tix = LG.tix ? LG.tix.fromKit(p, res, G.trailInfo) : null;   // arcade tickets: the game's round, or a trail day once it is over
    nav('celebrate', false);
  }
  /* finishCheck: the end of one game's warm-up check (js/kit.js). Always a happy ending and a sticker; "more" = another game is waiting. */
  function finishCheck(res) {
    const p = S.current(), sticker = S.awardSticker(p);
    G = { check: true, mini: res.game, level: null, stars: res.stars, sticker, unlocked: null, more: !!res.more };
    nav('celebrate', false);
  }
  LG.app = { levelUpScreen, shCheckItem, finishCheck, makeScene: (lvl) => makeScene(S.current(), lvl), nav, get G() { return G; }, get screen() { return screen; }, limitReached, wrapUp, burst, toast, finishMini, confirmBox, tileTap,
    _sh: { startRound, sceneDone, sayAnswer, sayHint }, _click: onClick, _back: goBack };   // handy for tests
})(window.LG = window.LG || {});

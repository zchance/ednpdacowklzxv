/* Local-first storage. Prototype uses localStorage (one JSON blob); the real build should use IndexedDB. Nothing leaves the device. */
(function (LG) {
  const KEY = 'lg.v1';
  const D = () => LG.data;
  let db;
  function fresh() { return { v: 1, profiles: [], items: [], current: null, passcode: null, storiesGate: false, history: [], checks: [], seeded: false }; }
  function load() { try { const r = localStorage.getItem(KEY); if (r) return Object.assign(fresh(), JSON.parse(r)); } catch (e) {} return fresh(); }
  /* Saving can fail when the browser's storage is full. Then the oldest answer records are trimmed (the newest 200 per skill are kept,
     which is far more than mastery looks at) and the save is tried again. If it still fails, saveError is set and the grown-up area says so. */
  let saveError = false, trimmed = 0;
  function write() { localStorage.setItem(KEY, JSON.stringify(db)); }
  function trim(keep) {
    const seen = {}, out = [];
    for (let i = db.items.length - 1; i >= 0; i--) { const it = db.items[i], k = it.p + '|' + (it.g || 'sh') + '|' + it.s; seen[k] = (seen[k] || 0) + 1; if (seen[k] <= keep) out.push(it); }
    const cut = db.items.length - out.length; if (cut) { db.items = out.reverse(); trimmed += cut; }
    return cut;
  }
  function save() {
    try { write(); saveError = false; return true; } catch (e) {
      console.warn('save failed', e);
      for (const keep of [200, 80]) { if (trim(keep)) { try { write(); saveError = false; return true; } catch (e2) {} } }
      saveError = true; return false;
    }
  }
  function tidy(d) {
    d.profiles.forEach(p => {
      p.unlocked = Object.assign({ B: true, K: false, '1': false, '2': false, '3': false }, p.unlocked || {});
      p.settings = Object.assign({ slow: false, sfx: true, reduceMotion: false, dailyMin: 20, bigText: false, withAdult: false, moreTime: false, readSelf: false, tickets: true, tixMax: 3 }, p.settings || {});
      /* Ollie's Arcade (js/arcade.js, D44): each arcade game is saved in p.arcade[id]; Math Blast's older p.mb is moved there as it is */
      p.arcade = p.arcade && typeof p.arcade === 'object' && !Array.isArray(p.arcade) ? p.arcade : {};
      if (p.mb && typeof p.mb === 'object') { if (!p.arcade.mb) p.arcade.mb = p.mb; delete p.mb; }
      p.tix = normTix(p.tix);   // arcade tickets and the Prize Corner (js/tickets.js); a profile from before tickets starts at 0 with nothing bought
      p.overrides = p.overrides || {}; p.time = p.time || {}; p.extra = p.extra || {}; p.stickers = p.stickers || [];
      p.pronouns = PRON[p.pronouns] ? p.pronouns : null;   // 'she' or 'he'; null until a grown-up picks (then the name is used instead)
      p.sayAs = typeof p.sayAs === 'string' ? p.sayAs : '';   // how the device voice should say the name, e.g. a nickname said as a word
      p.callBy = p.callBy === 'name' ? 'name' : 'nick';       // which name Ollie says aloud
      p.clips = p.clips && typeof p.clips === 'object' ? p.clips : {};
      p.photo = typeof p.photo === 'string' && /^data:image\//.test(p.photo) ? p.photo : '';   // an uploaded picture used instead of the drawn animal   // { nick, name }: recordings of the names, kept on this device only
    });
    d.checks = Array.isArray(d.checks) ? d.checks : [];   // results of warm-up (placement) checks, newest last
    d.mastery = Object.assign({ acc: 0, items: 20, days: 2 }, d.mastery || {});   // acc 0 = each game's own default (85%, Clock Detective 90%)
    return d;
  }
  /* Arcade tickets (js/tickets.js): n = tickets to spend, got = all ever earned, spent = all ever spent, days = { 'YYYY-MM-DD': { game: plays } }
     (the last 14 days), own = prize ids bought, wear = the prize chosen for each slot (hat, paint, deco, bg), log = the last 30 grown-up changes and buys. */
  function normTix(t) {
    t = t && typeof t === 'object' ? t : {};
    const num = v => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0), days = {}, wear = {};
    if (t.days && typeof t.days === 'object') Object.keys(t.days).filter(d => /^\d{4}-\d\d-\d\d$/.test(d)).sort().slice(-14).forEach(d => { const o = t.days[d], c = {}; if (o && typeof o === 'object') Object.keys(o).forEach(k => { const v = num(o[k]); if (v) c[k] = v; }); days[d] = c; });
    const own = Array.isArray(t.own) ? [...new Set(t.own.filter(x => typeof x === 'string'))] : [];
    ['hat', 'paint', 'deco', 'bg'].forEach(k => { const w = t.wear && t.wear[k]; wear[k] = typeof w === 'string' && own.includes(w) ? w : null; });
    return { n: num(t.n), got: num(t.got), spent: num(t.spent), days, own, wear, log: Array.isArray(t.log) ? t.log.filter(x => x && typeof x === 'object').slice(-30) : [] };
  }
  /* Pronouns for the player, chosen in setup. They / them is never used for one player: when no pronoun is set, the name is said instead. */
  const PRON = {
    she: { sub: 'she', obj: 'her', pos: 'her', abs: 'hers', refl: 'herself' },
    he: { sub: 'he', obj: 'him', pos: 'his', abs: 'his', refl: 'himself' },
  };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const uid = () => Math.random().toString(36).slice(2, 9);
  const SESSION = Date.now().toString(36);

  db = tidy(load());
  /* Another tab or the installed app saved: take its copy, so two open copies never overwrite each other's progress. */
  window.addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return;
    try { db = tidy(Object.assign(fresh(), JSON.parse(e.newValue))); } catch (x) { return; }
    if (LG.onStoreSync) LG.onStoreSync();
  });
  /* One answer record per tap is kept, but mastery counts questions, not taps: a question is first-try (ft), missed (its first wrong tap, a = 0),
     or practice (right after a hint). Later wrong taps on the same question (a > 0) are ignored. Records from before `a` existed count every wrong tap. */
  const isMiss = i => !i.ok && !i.a;
  const scored = its => its.filter(i => i.ft || isMiss(i));
  const days = its => new Set(its.map(i => i.d)).size;
  const S = {
    normTix,
    get db() { return db; },
    save, today, SESSION,
    reset() { db = tidy(fresh()); save(); },
    profiles: () => db.profiles,
    profile: id => db.profiles.find(p => p.id === id),
    current: () => S.profile(db.current),
    setCurrent(id) { db.current = id; save(); },
    addProfile({ nick, name, avatar, level, pronouns, sayAs, photo }) {
      const p = {
        id: uid(), nick: (nick || 'Player').slice(0, 12), name: (name || '').slice(0, 40),
        avatar: avatar || 'cat', created: today(), pronouns: PRON[pronouns] ? pronouns : null, sayAs: (sayAs || '').trim().slice(0, 40), callBy: 'nick', clips: {}, photo: photo || '',
        unlocked: { B: true, K: level === 'K', '1': false, '2': false, '3': false }, startLevel: level || 'B',
        stickers: [], stars: 0, time: {}, extra: {}, overrides: {},
        settings: { slow: false, sfx: true, reduceMotion: false, dailyMin: 20, bigText: false, withAdult: false, moreTime: false, readSelf: false, tickets: true, tixMax: 3 },
        tix: normTix(null),
      };
      db.profiles.push(p); db.current = p.id; save(); return p;
    },
    /* Short name on the profile card and in child-facing greetings; full name is local-only and optional. */
    shortName: p => ((p && (p.nick || p.name)) || 'Player').trim(),
    fullName: p => ((p && (p.name || p.nick)) || 'Player').trim(),
    PRON,
    /* A pronoun for the player in a given form (sub, obj, pos, abs, refl); with no pronoun set, the name (or "Name's") stands in. cap = capitalise. */
    pro(p, form, cap) {
      const w = p && PRON[p.pronouns] ? PRON[p.pronouns][form || 'sub'] : (form === 'pos' || form === 'abs' ? S.shortName(p) + "'s" : S.shortName(p));
      return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    },
    /* The spoken name: a recording made for this player if there is one, else the device voice saying sayAs (or the name). */
    nameName: p => (p && p.callBy === 'name' && p.name ? p.name : S.shortName(p)),
    namePart(p) {
      const which = p && p.callBy === 'name' && p.name ? 'name' : 'nick';
      return { name: true, t: S.nameName(p), say: (which === 'nick' && p && p.sayAs) || '', clip: (p && p.clips && p.clips[which]) || '' };
    },
    /* A spoken pronoun (recorded clip pr_she, pr_him ...) or, with no pronoun set, the spoken name. */
    proPart(p, form) {
      if (p && PRON[p.pronouns]) { const w = PRON[p.pronouns][form || 'sub']; return { k: 'pr_' + w, t: w }; }
      return S.namePart(p);
    },
    setWho(p, { pronouns, sayAs, callBy }) {
      if (!p) return;
      if (pronouns !== undefined) p.pronouns = PRON[pronouns] ? pronouns : null;
      if (sayAs !== undefined) p.sayAs = String(sayAs || '').trim().slice(0, 40);
      if (callBy !== undefined) p.callBy = callBy === 'name' ? 'name' : 'nick';
      save();
    },
    setPicture(p, { avatar, photo }) { if (!p) return false; if (avatar) p.avatar = avatar; if (photo !== undefined) p.photo = photo || ''; return save(); },
    setClip(p, which, dataUrl) { if (!p || (which !== 'nick' && which !== 'name')) return false; if (dataUrl) p.clips[which] = dataUrl; else delete p.clips[which]; return save(); },
    saveNames(p, { nick, name }) {
      if (!p) return;
      const n = (nick == null ? p.nick : String(nick)).trim().slice(0, 12);
      const f = (name == null ? p.name : String(name)).trim().slice(0, 40);
      p.nick = n || f || 'Player';
      p.name = f;
      save();
    },
    removeProfile(id) {
      db.profiles = db.profiles.filter(p => p.id !== id);
      db.items = db.items.filter(i => i.p !== id);
      db.history = db.history.filter(h => h.p !== id); db.checks = db.checks.filter(c => c.p !== id);
      if (db.current === id) db.current = null;
      save();
    },
    /* PROG-001: one record per item. Minimal fields only; no names, no times beyond the date. */
    logItem(p, it) { db.items.push(Object.assign({ p: p.id, d: today(), sess: SESSION, g: 'sh' }, it)); save(); },
    itemsFor(pid, skill) { return db.items.filter(i => i.p === pid && (!skill || i.s === skill)); },
    skillStats(pid, skillId) {
      const its = S.itemsFor(pid, skillId);
      const ftOk = its.filter(i => i.ft).length, bad = its.filter(isMiss).length;
      const denom = ftOk + bad; // LVL-004: correct-after-hint is practice, not counted against the learner
      return {
        n: its.filter(i => i.ok).length, scored: denom, ftOk, bad, practice: its.filter(i => i.ok && !i.ft && !i.w).length, hints: its.filter(i => i.h > 0 || i.hr).length,
        acc: denom ? ftOk / denom : 0, sessions: days(its),
      };
    },
    /* LVL-003: first-try accuracy over at least N scored questions on at least D different days (defaults 85%, 20, 2; adult-adjustable, ADM-004). */
    masteryCfg(gameAcc) { const m = db.mastery; return { acc: (m.acc || Math.round((gameAcc || 0.85) * 100)) / 100, items: m.items, days: m.days }; },
    isMiss, scored, days,
    skillStatus(p, skillId) {
      const ov = p.overrides[skillId]; if (ov) return ov === 'mastered' ? 'mastered' : 'practicing';
      const st = S.skillStats(p.id, skillId);
      if (!st.n) return 'not started';
      const m = S.masteryCfg();
      return st.scored >= m.items && st.acc >= m.acc && st.sessions >= m.days ? 'mastered' : 'practicing';
    },
    currentSkill(p, level) { return D().SKILLS.filter(s => s.level === level).find(s => S.skillStatus(p, s.id) !== 'mastered') || null; },
    levelComplete: (p, level) => !S.currentSkill(p, level),
    /* Mastering every skill of a level unlocks the next one (LVL-006). Returns the level unlocked, if any (several in a row are possible for carried-over progress). */
    LEVELS: ['B', 'K', '1', '2', '3'],
    checkUnlock(p) {
      if (p.shHold) return null;   // a grown-up set the level by hand: it stays there until they choose Automatic again
      const L = S.LEVELS; let up = null;
      for (let i = 0; i < L.length - 1; i++) {
        const cur = L[i], nx = L[i + 1];
        if (!p.unlocked[cur]) break;
        if (p.unlocked[nx]) continue;
        if (!D().SKILLS.some(s => s.level === nx)) break;
        if (S.levelComplete(p, cur)) { p.unlocked[nx] = true; up = nx; db.history.push({ p: p.id, d: today(), game: 'sh', level: nx, by: 'mastery' }); } else break;
      }
      if (up) save();
      return up;
    },
    /* SKIP-028: one record per warm-up check and game. The newest 30 per player are kept. */
    addCheck(rec) {
      db.checks.push(rec);
      const mine = db.checks.filter(c => c.p === rec.p); if (mine.length > 30) { const drop = new Set(mine.slice(0, mine.length - 30)); db.checks = db.checks.filter(c => !drop.has(c)); }
      save(); return rec;
    },
    checksFor: (pid, g) => db.checks.filter(c => c.p === pid && (!g || c.g === g)),
    addTime(p, sec) { p.time[today()] = (p.time[today()] || 0) + sec; save(); },
    usedToday: p => p.time[today()] || 0,
    limitSec: p => (p.settings.dailyMin ? (p.settings.dailyMin + (p.extra[today()] || 0)) * 60 : Infinity),
    /* Sticker books (js/stickers.js): stickers come from the first book that is not full yet; finishing a book opens the next. */
    awardSticker(p) {
      const books = LG.art.STICKER_BOOKS, have = new Set(p.stickers);
      const bi = books.findIndex(b => b.ids.some(id => !have.has(id)));
      if (bi < 0) { const all = LG.art.STICKER_IDS; return { id: all[Math.floor(Math.random() * all.length)], dup: true, allDone: true, book: books.length - 1 }; }
      const left = books[bi].ids.filter(id => !have.has(id)), id = left[Math.floor(Math.random() * left.length)];
      p.stickers.push(id); save();
      const bookDone = left.length === 1, next = bookDone ? books[bi + 1] : null;
      return { id, dup: false, book: bi, bookDone, nextBook: next ? bi + 1 : null, allDone: bookDone && !next, got: books[bi].ids.length - left.length + 1 };
    },
    currentBook(p) { const books = LG.art.STICKER_BOOKS, have = new Set(p.stickers), bi = books.findIndex(b => b.ids.some(id => !have.has(id))); return bi < 0 ? books.length - 1 : bi; },
    exportJSON(p) {
      return JSON.stringify({ app: 'pips-playground', v: 1, saved: today(), profile: p, items: S.itemsFor(p.id), history: db.history.filter(h => h.p === p.id), checks: db.checks.filter(c => c.p === p.id) }, null, 2);
    },
    /* Restore a player from a backup file made by exportJSON. Returns { profile, replaced } or throws an Error with a plain message. */
    readBackup(text) {
      let b; try { b = JSON.parse(text); } catch (e) { throw new Error('That file is not a backup from this app.'); }
      const p = b && b.profile;
      if (!p || typeof p !== 'object' || !p.id || !Array.isArray(b.items)) throw new Error('That file is not a backup from this app.');
      return { profile: p, items: b.items.filter(i => i && i.p === p.id), history: (Array.isArray(b.history) ? b.history : []).filter(h => h && h.p === p.id), checks: (Array.isArray(b.checks) ? b.checks : []).filter(c => c && c.p === p.id), saved: b.saved || '' };
    },
    restoreBackup(b) {
      const replaced = db.profiles.some(x => x.id === b.profile.id);
      db.profiles = db.profiles.filter(x => x.id !== b.profile.id); db.items = db.items.filter(i => i.p !== b.profile.id); db.history = db.history.filter(h => h.p !== b.profile.id); db.checks = db.checks.filter(c => c.p !== b.profile.id);
      db.profiles.push(b.profile); db.items = db.items.concat(b.items); db.history = db.history.concat(b.history); db.checks = db.checks.concat(b.checks || []);
      tidy(db); save(); return { profile: S.profile(b.profile.id), replaced };
    },
    get saveError() { return saveError; }, get trimmed() { return trimmed; },
    bytes() { try { return (localStorage.getItem(KEY) || '').length; } catch (e) { return 0; } },
  };
  LG.store = S;
})(window.LG = window.LG || {});

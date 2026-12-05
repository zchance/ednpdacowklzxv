/* Local-first storage. Prototype uses localStorage (one JSON blob); the real build should use IndexedDB. Nothing leaves the device. */
(function (LG) {
  const KEY = 'lg.v1';
  const D = () => LG.data;
  let db;
  function fresh() { return { v: 1, profiles: [], items: [], current: null, passcode: null, storiesGate: false, history: [], seeded: false }; }
  function load() { try { const r = localStorage.getItem(KEY); if (r) return Object.assign(fresh(), JSON.parse(r)); } catch (e) {} return fresh(); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('save failed', e); } }
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const uid = () => Math.random().toString(36).slice(2, 9);
  const SESSION = Date.now().toString(36);

  db = load();
  /* Seed the Evelyn / EV profile once on a fresh device. Deleting her does not bring her back. */
  if (!db.seeded) {
    if (!db.profiles.some(p => p.id === 'evelyn' || (p.name === 'Evelyn' && p.nick === 'EV'))) {
      db.profiles.unshift({
        id: 'evelyn', nick: 'EV', name: 'Evelyn', avatar: 'bee', created: today(),
        unlocked: { B: true, K: false }, startLevel: 'B',
        stickers: [], stars: 0, time: {}, extra: {}, overrides: {},
        settings: { slow: false, sfx: true, reduceMotion: false, dailyMin: 20, bigText: false },
      });
    }
    db.seeded = true; save();
  }
  const S = {
    get db() { return db; },
    save, today, SESSION,
    reset() { db = fresh(); save(); },
    profiles: () => db.profiles,
    profile: id => db.profiles.find(p => p.id === id),
    current: () => S.profile(db.current),
    setCurrent(id) { db.current = id; save(); },
    addProfile({ nick, name, avatar, level }) {
      const p = {
        id: uid(), nick: (nick || 'Player').slice(0, 12), name: (name || '').slice(0, 40),
        avatar: avatar || 'cat', created: today(),
        unlocked: { B: true, K: level === 'K' }, startLevel: level || 'B',
        stickers: [], stars: 0, time: {}, extra: {}, overrides: {},
        settings: { slow: false, sfx: true, reduceMotion: false, dailyMin: 20, bigText: false },
      };
      db.profiles.push(p); db.current = p.id; save(); return p;
    },
    /* Short name on the profile card and in child-facing greetings; full name is local-only and optional. */
    shortName: p => ((p && (p.nick || p.name)) || 'Player').trim(),
    fullName: p => ((p && (p.name || p.nick)) || 'Player').trim(),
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
      db.history = db.history.filter(h => h.p !== id);
      if (db.current === id) db.current = null;
      save();
    },
    /* PROG-001: one record per item. Minimal fields only; no names, no times beyond the date. */
    logItem(p, it) { db.items.push(Object.assign({ p: p.id, d: today(), sess: SESSION, g: 'sh' }, it)); save(); },
    itemsFor(pid, skill) { return db.items.filter(i => i.p === pid && (!skill || i.s === skill)); },
    skillStats(pid, skillId) {
      const its = S.itemsFor(pid, skillId);
      const ftOk = its.filter(i => i.ft).length, bad = its.filter(i => !i.ok).length;
      const denom = ftOk + bad; // LVL-004: correct-after-hint is practice, not counted against the learner
      return {
        n: its.length, ftOk, bad, practice: its.length - denom, hints: its.filter(i => i.h > 0 || i.hr).length,
        acc: denom ? ftOk / denom : 0, sessions: new Set(its.map(i => i.sess)).size,
      };
    },
    /* LVL-003 defaults: 85% first-try over >=20 items across >=2 sessions. */
    skillStatus(p, skillId) {
      const ov = p.overrides[skillId]; if (ov) return ov === 'mastered' ? 'mastered' : 'practicing';
      const st = S.skillStats(p.id, skillId);
      if (!st.n) return 'not started';
      return st.n >= 20 && st.acc >= 0.85 && st.sessions >= 2 ? 'mastered' : 'practicing';
    },
    currentSkill(p, level) { return D().SKILLS.filter(s => s.level === level).find(s => S.skillStatus(p, s.id) !== 'mastered') || null; },
    levelComplete: (p, level) => !S.currentSkill(p, level),
    /* Mastering every skill of a level unlocks the next one (LVL-006). Returns the level unlocked, if any. */
    checkUnlock(p) {
      if (S.levelComplete(p, 'B') && !p.unlocked.K) {
        p.unlocked.K = true; db.history.push({ p: p.id, d: today(), game: 'sh', level: 'K', by: 'mastery' }); save(); return 'K';
      }
      return null;
    },
    addTime(p, sec) { p.time[today()] = (p.time[today()] || 0) + sec; save(); },
    usedToday: p => p.time[today()] || 0,
    limitSec: p => (p.settings.dailyMin ? (p.settings.dailyMin + (p.extra[today()] || 0)) * 60 : Infinity),
    awardSticker(p) {
      const all = LG.art.STICKER_IDS, left = all.filter(s => !p.stickers.includes(s));
      if (!left.length) return { id: all[Math.floor(Math.random() * all.length)], dup: true };
      const id = left[Math.floor(Math.random() * left.length)]; p.stickers.push(id); save(); return { id, dup: false };
    },
    exportJSON(p) {
      return JSON.stringify({ profile: p, items: S.itemsFor(p.id), history: db.history.filter(h => h.p === p.id) }, null, 2);
    },
  };
  LG.store = S;
})(window.LG = window.LG || {});

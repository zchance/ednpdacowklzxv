/* Test harness: loads the real game scripts into Node with a small fake page, so the item generators and the
   scoring rules can be checked without a browser.  Usage: const { LG, S, kit, play } = require('./harness')();  */
const fs = require('fs'), vm = require('vm'), path = require('path');
module.exports = function boot(opts = {}) {
  const ROOT = path.join(__dirname, '..', 'games');
  const store = Object.assign({}, opts.store);   // opts.store: what is already saved on the device, for upgrade checks
  const cls = () => { const s = new Set(); return { add: (...a) => a.forEach(x => s.add(x)), remove: (...a) => a.forEach(x => s.delete(x)), toggle: (x, f) => (f === undefined ? (s.has(x) ? s.delete(x) : s.add(x)) : f ? s.add(x) : s.delete(x)), contains: x => s.has(x) }; };
  const el = () => ({ addEventListener() {}, innerHTML: '', textContent: '', classList: cls(), style: { setProperty() {} }, dataset: {}, querySelector: () => null, querySelectorAll: () => [], appendChild() {}, remove() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 10, height: 10 }), setAttribute() {}, closest: () => null, offsetWidth: 0 });
  const els = {};
  const doc = { getElementById: id => (els[id] = els[id] || el()), querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: el, body: el(), hidden: false };
  let now = opts.now || Date.parse('2026-12-01T10:00:00');
  class FakeDate extends Date { constructor(...a) { if (a.length) super(...a); else super(now); } static now() { return now; } }
  const timers = [];
  const sb = {
    window: { addEventListener() {}, speechSynthesis: null }, document: doc, navigator: {}, location: { protocol: 'file:', hostname: '', href: 'file:///x/' }, history: { pushState() {}, replaceState() {} },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { if (opts.quota && v.length > opts.quota) throw new Error('quota'); store[k] = v; } },
    console: { warn() {}, log() {}, error: console.error }, Math, Date: FakeDate, JSON, Set, Map, Object, Array, String, Number, Promise, RegExp, Error, parseInt, parseFloat, isNaN,
    setTimeout: (f, ms) => { timers.push(f); return timers.length; }, clearTimeout() {}, setInterval() {}, matchMedia: () => ({ matches: false }), CSS: { escape: s => s }, URL, Blob: function () {}, Audio: function () { return { play: () => Promise.resolve() }; },
  };
  sb.window.LG = {}; sb.window.matchMedia = sb.matchMedia; vm.createContext(sb);
  const run = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), sb, { filename: f });
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  for (const f of scripts) { if (f === 'js/audio.js') { run(f); const LG = sb.window.LG; LG.audio.say = () => Promise.resolve(true); LG.audio.sfx = () => {}; LG.audio.stop = () => {}; } else run(f); }
  const LG = sb.window.LG;
  /* load(file): run one more script (an absolute path, e.g. a test's own example game) in the same page */
  return { LG, S: LG.store, kit: LG.kit, store, scripts, doc, load: file => vm.runInContext(fs.readFileSync(file, 'utf8'), sb, { filename: file }), setNow: t => { now = t; }, day: n => { now = Date.parse('2026-12-01T10:00:00') + n * 864e5; }, flush: async () => { for (let i = 0; i < 50 && timers.length; i++) { const f = timers.shift(); try { f(); } catch (e) {} await Promise.resolve(); } } };
};

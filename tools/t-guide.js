/* The grown-up's guide of Ollie's Adventure Map (games/js/map/guide.js) and how the grown-up area shows it (LG.trail.parentCard).
   Run: node tools/t-guide.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const h = boot(), { LG, S } = h, T = LG.trail, TR = T.TRAILS;
const FILE = path.join(__dirname, '..', 'games', 'js', 'map', 'guide.js'), src = fs.readFileSync(FILE, 'utf8');
/* the harness loads the scripts index.html lists. Until guide.js is listed there, it is loaded here, the same way a page would. */
const listed = h.scripts.includes('js/map/guide.js');
if (!LG.mapGuide) new Function('window', src)({ LG });
const G = LG.mapGuide; assert.ok(G, 'guide.js sets LG.mapGuide');
if (listed) assert.ok(h.scripts.indexOf('js/map/guide.js') > h.scripts.indexOf('js/map/pics.js'), 'guide.js is listed with the other map files');
const same = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);   // the game runs in its own realm: compare plain copies
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* 1. every week of every trail has a guide with all four fields, of a sensible length */
const ids = Object.keys(TR).filter(k => !TR[k].soon);
assert.deepStrictEqual(ids, ['ls', 'mt', 'mt2', 'words', 'world', 'feel', 'art', 'safe'], 'the eight trails');
same(Object.keys(G).sort(), ids.slice().sort(), 'a guide for the eight trails and nothing else');
const COUNTRY = new RegExp(['sing', 'apore'].join(''), 'i');   // never named (see tools/t-nn.js)
assert.ok(!COUNTRY.test(src), 'no country named in guide.js');
const UK = /\b(colou?r(?=u)|colour\w*|practis\w*|favourite\w*|cosy|centimetre\w*|metres?|pyjamas|grey|mum|mummy|nappy|rubbish|biscuits?|jumper|trousers|maths)\b/i;   // US spelling and words, like the recorded lines
const PRONOUN = /\b(she|her|hers|he|him|his|herself|himself)\b/i;   // the guide fits every player: "your child", never a pronoun
const JARGON = /\b(subitiz\w*|cardinality|conservation|phonem\w*|graphem\w*|decod\w*|segment\w*|CVC|digraph\w*|numeral\w*|manipulative\w*|commutativ\w*|minuend|subtrahend|addend\w*|one-to-one correspondence|concrete|pictorial|abstract|CPA)\b/i;
let weeks = 0;
for (const id of ids) {
  const t = TR[id], g = G[id], seenDo = new Map(), seenIdea = new Set();
  same(Object.keys(g).map(Number), t.steps.map((_, i) => i + 1), `${id}: one guide for each of its ${t.steps.length} weeks`);
  t.steps.forEach((st, i) => {
    const n = i + 1, w = g[n], where = `${id} week ${n} (${st[0]})`; weeks++;
    same(Object.keys(w).sort(), ['do', 'idea', 'say', 'watch'], where + ': the four fields');
    assert.ok(typeof w.idea === 'string' && w.idea.length >= 30 && w.idea.length < 160, `${where}: idea length (${w.idea.length})`);
    assert.ok(/[.!?]$/.test(w.idea), where + ': the idea is a sentence');
    assert.ok(Array.isArray(w.do) && w.do.length >= 2 && w.do.length <= 3, where + ': two or three things to do');
    w.do.forEach(d => { assert.ok(typeof d === 'string' && d.length >= 30 && d.length < 200, `${where}: a thing to do, length ${d.length}: ${d}`);
      assert.ok(!seenDo.has(d), `${where}: the same thing to do as week ${seenDo.get(d)}`); seenDo.set(d, n); });
    assert.ok(typeof w.say === 'string' && w.say.length >= 8 && w.say.length < 110, `${where}: words to use, length ${w.say.length}`);
    assert.ok(typeof w.watch === 'string' && w.watch.length >= 30 && w.watch.length < 200, `${where}: what to watch for, length ${w.watch.length}`);
    assert.ok(!seenIdea.has(w.idea), where + ': the same idea as another week'); seenIdea.add(w.idea);
    const all = [w.idea, w.say, w.watch].concat(w.do).join(' \n ');
    assert.ok(!COUNTRY.test(all), where + ': no country named');
    assert.ok(!UK.test(all), `${where}: US spelling (${(all.match(UK) || [])[0]})`);
    assert.ok(!PRONOUN.test(all), `${where}: no pronoun for the child (${(all.match(PRONOUN) || [])[0]})`);
    assert.ok(!JARGON.test(all), `${where}: plain words (${(all.match(JARGON) || [])[0]})`);
    assert.ok(!/[–—<>]/.test(all), where + ': plain punctuation, no markup');
    assert.strictEqual(T.guideOf(id, n), w, where + ': the trail finds the guide');
  });
}
assert.strictEqual(weeks, 24 + 36 + 36 + 5 * 24, '216 weeks in all: 24, 36, 36 and five trails of 24');
/* the math trails go from things, to pictures (ten frames, number bonds, bar models, number lines, drawings), to numbers:
   the first thing to do is always with real things, never a picture or a written sum */
const PICTURE = /^(Draw|Write|On a (paper )?number line|Say )/;
for (const id of ['ls', 'mt']) Object.keys(G[id]).forEach(n => assert.ok(!PICTURE.test(G[id][n].do[0]), `${id} week ${n}: starts with things to hold, not with a picture or numbers`));
['ten frame', 'number bond', 'bar', 'number line'].forEach(k => assert.ok(['ls', 'mt'].some(id => Object.values(G[id]).some(w => w.do.some(d => d.includes(k)))), 'the math guides use a ' + k));
/* the guide is written from the week's own content: a few fixed points */
assert.ok(/ten frame/.test(G.ls[2].idea) && /egg carton/.test(G.ls[2].do[0]));
assert.ok(/make a ten/i.test(G.mt[13].idea)); assert.ok(/half past/.test(G.mt[29].idea)); assert.ok(/dime/.test(G.mt[33].idea));
assert.ok(/rhym/i.test(G.words[5].idea)); assert.ok(/sorry/i.test(G.feel[11].idea)); assert.ok(/Red means stop/.test(G.safe[11].idea));

/* 2. the grown-up area card: the guide of the current week of every trail, and every other week folded away */
const has = (html, w, where) => { [w.idea, w.say, w.watch].concat(w.do).forEach(x => assert.ok(html.includes(esc(x)), `${where}: the card shows "${x.slice(0, 40)}..."`)); };
const thisWeek = (html, id) => { const m = html.split('<section class="tg-trail"').slice(1).find(s => s.includes(`<h5>${esc(TR[id].name)} `)); assert.ok(m, id + ': has a block'); return m.split('<details class="tg-all">')[0]; };
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' }); S.setCurrent(p.id);
/* a fresh player: week 1 of every trail */
let html = T.parentCard(p);
assert.ok(/<h4>This week<\/h4>/.test(html), 'the card has a "This week" block');
assert.ok(/Weeks passed/.test(html) && /data-trail-open/.test(html) && /tr-reset/.test(html), 'the rest of the card is still there');
for (const id of ids) { const now = thisWeek(html, id);
  assert.ok(now.includes(`<small>week 1: ${esc(TR[id].steps[0][0])}</small>`), `${id}: fresh player, "week 1: title" with the trail name`);
  has(now, G[id][1], id + ' week 1'); assert.ok(!now.includes(esc(G[id][2].idea)), id + ': week 2 is not shown as this week');
  assert.ok(html.includes(`<summary>Every week of ${esc(TR[id].name)}</summary>`), id + ': a way to open the other weeks');
  TR[id].steps.forEach((st, i) => { assert.ok(html.includes(`<summary>Week ${i + 1}: ${esc(st[0])}${i === 0 ? ' (this week)' : ''}</summary>`), `${id}: week ${i + 1} can be opened`); has(html, G[id][i + 1], `${id} week ${i + 1}`); });
}
assert.strictEqual(html.split('<details class="tg-week">').length - 1, weeks, 'every week of every trail is listed once');
assert.strictEqual(html.split('<details').length, html.split('</details>').length, 'details are closed');
assert.strictEqual(html.split('<section').length, html.split('</section>').length, 'sections are closed');
assert.ok(!/data-act="(?!tr-reset)/.test(html.split('<div class="tr-guide">')[1].split('<label class="row">')[0]), 'the guide has no buttons: it is only read');
/* a player who has passed some weeks: the guide moves on with the first week not passed yet (a week under way is still the current one) */
const P = T.prog(p); P.ls[1] = 3; P.ls[2] = 2; P.mt[1] = 2; for (let i = 1; i <= 6; i++) P.feel[i] = 3; P.days.words[1] = [3, 2, 0, 0, 0]; P.safe[1] = 1;
html = T.parentCard(p);
const want = { ls: 3, mt: 2, mt2: 1, words: 1, world: 1, feel: 7, art: 1, safe: 1 };
for (const id of ids) { const n = want[id], now = thisWeek(html, id); assert.strictEqual(T.nextStep(p, id), n);
  assert.ok(now.includes(`<small>week ${n}: ${esc(TR[id].steps[n - 1][0])}</small>`), `${id}: now at week ${n}`); has(now, G[id][n], `${id} week ${n}`);
  if (n > 1) assert.ok(!now.includes(esc(G[id][1].idea)), id + ': week 1 is no longer this week');
  assert.ok(html.includes(`<summary>Week ${n}: ${esc(TR[id].steps[n - 1][0])} (this week)</summary>`), id + ': the list marks this week'); }
/* a finished trail: the last week stays in view and is marked */
for (let i = 1; i <= TR.art.steps.length; i++) P.art[i] = 3;
assert.ok(thisWeek(T.parentCard(p), 'art').includes(`week ${TR.art.steps.length}: ${esc(TR.art.steps[TR.art.steps.length - 1][0])} (trail finished)`), 'a finished trail says so');
/* a player saved before the map existed (no p.trail at all) */
const old = S.addProfile({ nick: 'U', avatar: 'dog', level: 'K' }); delete old.trail; has(thisWeek(T.parentCard(old), 'mt'), G.mt[1], 'old player, mt week 1');

/* 3. the child's screens do not change: the lesson card and the lines Ollie says know nothing of the guide */
S.setCurrent(p.id);
const lessonWith = T.lessonHTML(p, 'ls', 3);
assert.ok(!/tg-|tr-guide/.test(lessonWith) && !lessonWith.includes(esc(G.ls[3].idea)), 'the lesson card does not show the guide');
assert.ok(!/mapGuide|guideOf|guideBlock/.test(fs.readFileSync(path.join(__dirname, '..', 'games', 'js', 'trail.js'), 'utf8').split('/* ---------- grown-up area ---------- */')[0]), 'only the grown-up area reads the guide');
assert.ok(!/\b(say|audio|speak|clip)\w*\s*\(/i.test(src.replace(/`[^`]*`/g, '``')), 'guide.js speaks nothing');
const clips = fs.readdirSync(path.join(__dirname, 'new-clips')).filter(f => /\.json$/.test(f)).map(f => fs.readFileSync(path.join(__dirname, 'new-clips', f), 'utf8')).join('\n');
assert.ok(!clips.includes(G.ls[1].do[0]) && !clips.includes(G.feel[6].watch), 'no guide text is listed for recording');

/* 4. with guide.js absent: no block and no error, and the card is as it was */
const keep = LG.mapGuide; delete LG.mapGuide;
let bare = T.parentCard(p);
assert.ok(!/tr-guide|tg-|This week/.test(bare) && /Weeks passed/.test(bare) && /data-trail-open/.test(bare), 'no guide file: no block, the card still draws');
assert.strictEqual(T.guideOf('ls', 1), null);
/* a guide file that is only partly there (a trail missing, a week missing, a broken entry) draws what it has */
LG.mapGuide = { ls: { 3: keep.ls[3], 5: { idea: 'x' } }, nope: {} }; bare = T.parentCard(p);
assert.ok(bare.includes(esc(keep.ls[3].idea)) && !bare.includes(esc(TR.mt.name) + ' <small>'), 'a partial guide shows only what it has');
assert.strictEqual(bare.split('<details class="tg-week">').length - 1, 1);
LG.mapGuide = { ls: { 1: keep.ls[1] } }; bare = T.parentCard(p);   // the current week (3) has no guide, another week has
assert.ok(bare.includes('<small>week 3: ') && bare.includes('<summary>Week 1: ') && !bare.includes('(this week)'), 'a current week with no guide still lists the others');
LG.mapGuide = keep;
/* and a page that never loads guide.js at all */
if (!listed) { const h2 = boot(), p2 = h2.S.addProfile({ nick: 'V', avatar: 'cat', level: 'B' }); assert.strictEqual(h2.LG.mapGuide, undefined); assert.ok(!/tr-guide/.test(h2.LG.trail.parentCard(p2)) && /Weeks passed/.test(h2.LG.trail.parentCard(p2)), 'a page without guide.js draws the card as before'); }

console.log(`t-guide: ok (${weeks} weeks, ${Object.values(G).reduce((s, g) => s + Object.values(g).reduce((a, w) => a + w.do.length, 0), 0)} things to do${listed ? '' : '; guide.js is not listed in index.html yet'})`);

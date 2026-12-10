/* Rewrites the recording lists for the Adventure Map from the code: tools/new-clips/trail.json (map and math trail lines)
   and tools/new-clips/<trail>.json (each trail of its own: its game's new lines, and for the painted trails the lesson lines). Prints which lines have no recording yet.  Run: node tools/map-clips.js
   Sounds that are made in the page (Art & Music: tone_art_*, built in js/map/art.js) are not lines: they are never listed and never recorded.
   Math Trail's list is tools/new-clips/amm.json (named after its game): mt.json is the list of the game Make Ten.
   Math Blast's lines (an arcade game on the hub, not a trail) are written to tools/new-clips/mb.json too. */
const h = require('./harness')(), { LG, kit } = h, fs = require('fs'), path = require('path');
const T = LG.trail.TRAILS, OWN = { feel: 'amf', words: 'amw', world: 'amd', art: 'ama', safe: 'amh', ls: 'aml', mt: 'amm', mt2: 'amn' }, FILE = { mt: 'amm' }, out = {}, tr = {};
Object.keys(LG.trail.NEW).forEach(k => { tr['new_tr_' + k] = LG.trail.NEW[k]; });
Object.values(T).filter(t => t.math).forEach(t => t.steps.forEach((s, i) => { tr[`new_tr_${t.id}_${i + 1}`] = s[0] + (/[?!]$/.test(s[0]) ? ' ' : '! ') + s[1]; }));
out.trail = tr;
for (const [tid, gid] of Object.entries(OWN)) { const o = {}, N = kit.games[gid].newLines; Object.keys(N).filter(k => !/^tone_/.test(k)).forEach(k => { o[`new_am_${tid}_${k}`] = N[k]; }); if (!T[tid].math) T[tid].steps.forEach((s, i) => { o[`new_tr_${tid}_${i + 1}`] = s[0] + (/[?!]$/.test(s[0]) ? ' ' : '! ') + s[1]; }); out[FILE[tid] || tid] = o; }   // a math trail's lesson lines are in trail.json
/* Math Blast (js/games/mb.js, game mb): its own short lines, tools/new-clips/mb.json */
if (LG.mb) { const o = {}; Object.keys(LG.mb.NEW).forEach(k => { o['new_mb_' + k] = LG.mb.NEW[k]; }); out.mb = o; }
/* Ollie's Arcade (js/arcade.js): the engine's own lines, tools/new-clips/arcade.json (each arcade game keeps its own json, written by hand or here) */
if (LG.arcade) out.arcade = Object.assign({}, LG.arcade.NEW);
let n = 0, credits = 0;
for (const [name, o] of Object.entries(out)) { fs.writeFileSync(path.join(__dirname, 'new-clips', name + '.json'), JSON.stringify(o, null, 2) + '\n');
  const miss = Object.keys(o).filter(k => !LG.audioPack[k]); const c = miss.reduce((s, k) => s + Math.max(3, o[k].length * 0.2), 0); n += miss.length; credits += c; console.log(`${name}.json: ${Object.keys(o).length} lines, ${miss.length} not recorded${miss.length ? `, about ${Math.round(c)} credits` : ''}`); }
/* the other arcade games keep their own hand-written lists (tools/new-clips/<id>.json): checked here, never rewritten */
if (LG.arcade) LG.arcade.games().map(g => g.id).filter(id => id !== 'mb').forEach(id => { const f = path.join(__dirname, 'new-clips', id + '.json'); if (!fs.existsSync(f)) return;
  const o = JSON.parse(fs.readFileSync(f, 'utf8')), miss = Object.keys(o).filter(k => !LG.audioPack[k]); const c = miss.reduce((s, k) => s + Math.max(3, o[k].length * 0.2), 0); n += miss.length; credits += c;
  console.log(`${id}.json: ${Object.keys(o).length} lines, ${miss.length} not recorded${miss.length ? `, about ${Math.round(c)} credits` : ''}`); });
console.log(`not recorded: ${n} lines, about ${Math.round(credits)} credits`);

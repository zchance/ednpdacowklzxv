/* Rewrites the recording lists for the Adventure Map from the code: tools/new-clips/trail.json (map and math trail lines)
   and tools/new-clips/<trail>.json (each trail of its own). Prints which lines have no recording yet.  Run: node tools/map-clips.js */
const h = require('./harness')(), { LG, kit } = h, fs = require('fs'), path = require('path');
const T = LG.trail.TRAILS, OWN = { feel: 'amf' }, out = {}, tr = {};
Object.keys(LG.trail.NEW).forEach(k => { tr['new_tr_' + k] = LG.trail.NEW[k]; });
Object.values(T).filter(t => t.math).forEach(t => t.steps.forEach((s, i) => { tr[`new_tr_${t.id}_${i + 1}`] = s[0] + '! ' + s[1]; }));
out.trail = tr;
for (const [tid, gid] of Object.entries(OWN)) { const o = {}, N = kit.games[gid].newLines; Object.keys(N).forEach(k => { o[`new_am_${tid}_${k}`] = N[k]; }); T[tid].steps.forEach((s, i) => { o[`new_tr_${tid}_${i + 1}`] = s[0] + '! ' + s[1]; }); out[tid] = o; }
let n = 0, credits = 0;
for (const [name, o] of Object.entries(out)) { fs.writeFileSync(path.join(__dirname, 'new-clips', name + '.json'), JSON.stringify(o, null, 2) + '\n');
  const miss = Object.keys(o).filter(k => !LG.audioPack[k]); n += miss.length; miss.forEach(k => { credits += Math.max(3, o[k].length * 0.2); }); console.log(`${name}.json: ${Object.keys(o).length} lines, ${miss.length} not recorded`); }
console.log(`not recorded: ${n} lines, about ${Math.round(credits)} credits`);

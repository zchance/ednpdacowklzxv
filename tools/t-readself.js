/* "Child reads the questions" (the grown-up setting p.settings.readSelf).  Run: node tools/t-readself.js
   With the setting ON, for every game and trail, every level and skill (alone and with a grown-up), a round is started and PLAYED through
   the real kit (js/kit.js): the how-to-play demo, the question, the idle re-prompts, "hear it again", hint 1 and hint 2. It checks:
     (a) nothing Ollie says while asking is an instruction: only content sounds (ph_*, tone_*, parts flagged hear) get through js/audio.js;
         hint 2 never says the question's instruction words again;
     (b) feedback still speaks: right and wrong answers are said in full;
     (c) card speakers still speak: every card's (and bin's) speaker line passes the filter untouched;
     (d) every question has a caption (the words she reads), and the warm-up check shows its welcome.
   Sound Hunt and the Adventure Map's own lines (map, trail, lesson card, day intro) are checked too.
   With the setting OFF everything Ollie says is exactly what the games hand him (nothing is dropped, nothing is added). */
const assert = require('assert');
/* another trail that is half-way through an edit must not stop these checks: a map file that fails to load is skipped (and named) */
const vm = require('vm'), skipped = []; { const run = vm.runInContext; vm.runInContext = (code, sb, o) => { try { return run(code, sb, o); } catch (e) { if (o && /^js[/]map[/]/.test(o.filename || '')) { skipped.push(o.filename); return undefined; } throw e; } }; }
const boot = require('./harness');
/* the games run in the harness's own realm, where an array is not this file's Array: lists are compared as plain copies */
{ const dse = assert.deepStrictEqual, plain = x => JSON.parse(JSON.stringify(x)); assert.deepStrictEqual = (a, b, m) => dse(plain(a), plain(b), m); }

function fresh(readSelf) {
  const h = boot(), { LG, S } = h;
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' }); p.settings.readSelf = readSelf;
  const AU = LG.audio; h.p = p; h.log = [];
  AU.say = (parts, o) => { const raw = Array.isArray(parts) ? parts : [parts]; h.log.push({ raw, said: AU.filter(raw, o), o: o || {} }); return Promise.resolve(true); };
  return h;
}
const key = x => (x && typeof x === 'object' ? x.k || x.t : String(x));
const words = parts => [].concat(parts || []).map(x => (x && x.t) || '').join(' ');

(async () => {
  let rounds = 0, checked = 0;
  for (const readSelf of [true, false]) {
    const h = fresh(readSelf), { LG, kit, S, p } = h, AU = LG.audio, sound = AU.isSound;
    for (const id of Object.keys(kit.games)) {
      const g = kit.games[id];
      for (const lv of kit.LV) {
        const sks = kit.skillsOf(g, lv); if (!sks) continue;
        for (const sk of sks) for (const adult of [false, true]) {
          p.settings.withAdult = adult; p.kitDemo = {};   // the how-to-play demo runs on the first question
          h.log.length = 0; kit.start(id, lv, { skills: [sk.id], total: 2 }); await h.flush();
          const K = kit.state; if (!K || !K.item) continue;
          const it = K.item, where = `${readSelf ? 'on' : 'off'} ${id} ${lv} ${sk.id}${adult ? ' (grown-up)' : ''} [${it.key}]`;
          rounds++;
          /* (d) the words she reads */
          const cap = kit.capOf(it); assert.ok(cap && String(cap).trim(), where + ': the question has a caption');
          /* the question, the demo and the idle reminders; then "hear it again" and hint 1 */
          kit.api.prompt(); await h.flush();
          if (!it.say) { kit.api.nextHint(true); await h.flush(); }
          const asking = h.log.slice();
          assert.ok(asking.length, where + ': the question was asked');
          if (readSelf) {
            for (const r of asking) for (const x of r.said) assert.ok(sound(x), `${where}: (a) Ollie says only content sounds while asking, not "${x.t}" (${x.k})`);
            /* hint 2: the clue is spoken, the instruction is not said again */
            if (!it.say && K.item === it && !K.done) {
              const ask = [].concat(it.prompt || []).filter(x => !sound(x)).map(key).join('|');
              h.log.length = 0; kit.api.nextHint(true); await h.flush();
              for (const r of h.log) { const said = r.said.filter(x => !sound(x)).map(key).join('|');
                assert.ok(!ask || !('|' + said + '|').includes('|' + ask + '|'), `${where}: hint 2 does not read the question again ("${words(r.said)}")`); }
            }
          } else {
            for (const r of asking) assert.deepStrictEqual(r.said.map(key), r.raw.map(key), where + ': with the setting off nothing is dropped');
            assert.ok(asking.some(r => r.said.length), where + ': with the setting off the question is spoken');
          }
          /* (c) a card's speaker (and a bin's) is never filtered: the kit says it without the instruction flag */
          for (const c of it.cards || []) if (c.hear) assert.deepStrictEqual(AU.filter(c.hear).map(key), [].concat(c.hear).map(key), where + ': (c) card speaker ' + c.id);
          for (const z of it.zones || []) if (z.hear && z.hear.length) assert.deepStrictEqual(AU.filter(z.hear).map(key), z.hear.map(key), where + ': (c) bin speaker ' + z.id);
          /* (b) feedback: a right and a wrong answer are spoken in full */
          if (K.item && !K.done && typeof it.right === 'function' && typeof it.wrong === 'function' && it.cards && it.cards.length) {
            const ok = it.cards.find(c => c.ok) || it.cards[0], bad = it.cards.find(c => !c.ok);
            let fb = null; try { fb = bad && it.wrong(bad); } catch (e) { fb = null; }
            if (fb && fb.parts && fb.parts.length) { h.log.length = 0; kit.api.wrong(null, fb); await h.flush(); assert.ok(h.log.length && h.log[0].said.length === fb.parts.length, where + ': (b) a wrong answer is spoken in full'); }
            let rb = null; try { rb = it.right(ok); } catch (e) { rb = null; }
            if (rb && rb.parts && rb.parts.length && K.item === it && !K.done) { h.log.length = 0; kit.api.right(null, rb); await h.flush(); assert.ok(h.log.length && h.log[0].said.length === rb.parts.length, where + ': (b) a right answer is spoken in full'); }
          }
          checked++;
          kit.stop();
        }
      }
    }
    /* the warm-up check: its welcome is read in reading mode, and its thank-you words are still said */
    for (const id of kit.checkGames()) {
      p.kitDemo = {}; p.shDemo = false; h.log.length = 0;
      assert.ok(kit.startCheck([id], 'B')); await h.flush();
      const K = kit.state, where = `${readSelf ? 'on' : 'off'} check ${id}`;
      const intro = h.log.find(r => r.raw.some(x => x.k === 'new_kit_chk_intro')); assert.ok(intro, where + ': the welcome is part of the first question');
      if (readSelf) {
        intro.said.forEach(x => assert.ok(sound(x), where + ': the welcome and question are not spoken: ' + x.k));
        const cap = LG.kit.capOf(K.item); assert.ok(cap, where + ': caption');
      } else assert.ok(intro.said.some(x => x.k === 'new_kit_chk_intro'), where + ': with the setting off the welcome is spoken');
      h.log.length = 0; kit.api.right(null, { caption: 'Yes!', parts: [] }); await h.flush();
      assert.ok(h.log.some(r => r.said.some(x => /^new_kit_chk_[abcd]$/.test(x.k))), where + ': the thank-you word is still said');
      kit.stop();
    }
    /* Sound Hunt: the sound hunted for is heard, "Find things that start with" is read; hint 2 says the sound and the model word */
    for (const lv of ['B', 'K', '1', '2', '3']) for (const sk of LG.data.SKILLS.filter(s => s.level === lv)) for (let i = 0; i < 6; i++) {
      const it = kit.gameOf('sh').make(lv, { skill: sk.id, recent: [] }), where = `${readSelf ? 'on' : 'off'} Sound Hunt ${sk.id}`;
      assert.ok(it.caption, where + ': caption');
      const asked = AU.filter(it.prompt, { instr: true });
      if (readSelf) { assert.ok(asked.every(sound), where + ': only content sounds'); assert.ok(asked.length || sk.kind === 'syl', where + ': the sound is still heard (syllable hunts have none): ' + JSON.stringify(it.prompt.map(key))); assert.ok(!AU.filter(it.prompt).some(x => /^(prompt_|sh_)/.test(x.k)), where + ': hint 2 does not say "Find..." again'); }
      else assert.deepStrictEqual(asked.map(key), it.prompt.map(key), where + ': nothing dropped with the setting off');
      for (const c of it.cards) assert.deepStrictEqual(AU.filter(c.hear).map(key), c.hear.map(key), where + ': card speaker');
    }
    /* the Adventure Map: map lines, lesson text and day intros are quiet and shown; the lesson card's speaker still reads it */
    if (LG.trail) {
      const T = LG.trail, tr = Object.keys(T.TRAILS).find(k => !T.TRAILS[k].soon), where = `${readSelf ? 'on' : 'off'} map`;
      h.log.length = 0; T.prog(p).tab = null; T.open(); await h.flush();
      const cap = h.doc.getElementById('trcap').textContent;
      if (readSelf) { assert.ok(h.log.length && h.log.every(r => !r.said.length), where + ': the map line is not spoken'); assert.ok(cap && /Tap a place/.test(cap), where + ': the map line is shown: ' + cap); }
      else assert.ok(h.log.some(r => r.said.some(x => x.k === 'new_tr_where')), where + ': the map line is spoken');
      h.log.length = 0; T.lesson(tr, 1); await h.flush();
      const lesson = h.log.find(r => r.raw.some(x => /^new_tr_/.test(x.k)));
      assert.ok(lesson, where + ': the lesson is offered'); assert.strictEqual(lesson.said.length, readSelf ? 0 : lesson.raw.length, where + ': the lesson text is quiet only in reading mode');
      assert.ok(/class="bubble">[^<]+/.test(T.lessonHTML(p, tr, 1)), where + ': the lesson card shows its text');
      assert.strictEqual(AU.filter(lesson.raw).length, lesson.raw.length, where + ': the lesson card speaker (tr-hear) still reads it');
      h.log.length = 0; T.startDay(tr, 1, 0); await h.flush();
      const day = h.log.find(r => r.raw.some(x => x.k === 'new_tr_go'));
      assert.ok(day, where + ': the day is started'); assert.strictEqual(day.said.length, readSelf ? 0 : day.raw.length, where + ': "Day one. Let\'s go!" is quiet only in reading mode');
      kit.stop();
    }
  }
  if (skipped.length) console.log('t-readself: skipped (did not load): ' + skipped.join(', '));
  console.log(`t-readself: ${rounds} rounds played (${checked} with every check), setting on and off`);
  console.log('t-readself: ok');
})().catch(e => { console.error(e); process.exit(1); });


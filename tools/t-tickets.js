/* Arcade tickets and the Prize Corner (games/js/tickets.js, D43).  Run: node tools/t-tickets.js */
const assert = require('assert'), fs = require('fs'), path = require('path');
const boot = require('./harness');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; }, eq = (a, b, m) => { assert.deepStrictEqual(plain(a), plain(b), m); n++; };
const plain = x => (x === undefined ? x : JSON.parse(JSON.stringify(x)));

(async () => {
  /* ---------- 1. the words: tickets.js NEW and tools/new-clips/tix.json say the same; which lines are instructions ---------- */
  {
    const h = boot(), T = h.LG.tix, json = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'tix.json'), 'utf8'));
    eq(plain(T.NEW), json, 'every ticket line is listed in tools/new-clips/tix.json with the same words');
    const md = fs.readFileSync(path.join(__dirname, 'NEW-CLIPS.md'), 'utf8');
    Object.entries(json).forEach(([k, t]) => ok(md.includes('`' + k + '` | ' + t), `${k} is in NEW-CLIPS.md`));
    const p = h.S.addProfile({ nick: 'A', pronouns: 'she' }); h.S.setCurrent(p.id);
    const r = { got: 3, bonus: 1, atLimit: true, sugg: ['rt'] }, parts = T.parts(r, false);
    eq(parts.map(x => x.k), ['new_tix_earned', 'new_tix_bonus', 'new_tix_try'], 'end-screen lines: earned, bonus, try another game');
    eq(parts.map(x => !!x.instr), [false, false, true], 'the cheers are not instructions; "Try a different game" is');
    p.settings.readSelf = true; ok(h.LG.audio.readSelf(), 'reading mode on');
    eq(h.LG.audio.filter(parts).map(x => x.k), ['new_tix_earned', 'new_tix_bonus'], 'reading mode: the cheers are still said, the instruction is read from the screen');
    p.settings.readSelf = false;
    eq(T.parts(r, true).map(x => x.k), ['new_tix_earned', 'new_tix_bonus'], 'no "try another game" once the day is over');
    ok(h.LG.art.ICONS.ticket && /<svg/.test(h.LG.art.icon('ticket')) && /#ff6fb5/.test(h.LG.art.icon('ticket')) && /#ffd93d/.test(h.LG.art.icon('ticket')), 'the ticket icon is drawn in art.js, pink and yellow');
    const html = fs.readFileSync(path.join(__dirname, '..', 'games', 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(__dirname, '..', 'games', 'sw.js'), 'utf8');
    ok(html.includes('js/tickets.js') && html.includes('css/tix.css') && sw.includes("'js/tickets.js'") && sw.includes("'css/tix.css'"), 'the new files are in index.html and the offline shell');
  }

  /* ---------- 2. how many tickets a round earns ---------- */
  {
    const h = boot(), { LG, S } = h, T = LG.tix;
    eq([T.share(6, 6), T.share(5, 6), T.share(4, 6), T.share(3, 6), T.share(2, 6), T.share(0, 6), T.share(0, 0)], [3, 3, 2, 2, 1, 1, 1], 'kit and Sound Hunt rounds: 80% of the stars 3, half 2, else 1');
    eq([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(s => T.mbAmount(s, 5)), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], 'Math Blast: 1 to 10 stars become 1 to 5 tickets');
    eq([T.mbAmount(0, 4), T.mbAmount(0, 0)], [1, 0], 'Math Blast: answers with none right 1; no answer at all 0');
    const p = S.addProfile({ nick: 'A', pronouns: 'she' }); S.setCurrent(p.id); p.settings.tixMax = 0;   // no limit, to see the amounts alone
    let r = T.fromKit(p, { game: 'rt', stars: 9, total: 10 }); eq([r.base, r.bonus, r.got], [3, 1, 4], 'first round of a game today: 3 + 1 new-game bonus');
    r = T.fromKit(p, { game: 'rt', stars: 5, total: 10 }); eq([r.base, r.bonus, r.got], [2, 0, 2], 'second round: 2, no bonus');
    r = T.fromKit(p, { game: 'rt', stars: 1, total: 10 }); eq(r.got, 1, 'a hard round still earns 1');
    r = T.fromSH(p, 6); eq([r.key, r.got], ['sh', 4], 'Sound Hunt six stars: 3 + bonus');
    /* trail days */
    eq(T.fromKit(p, { game: 'rt', stars: 4, total: 4, trail: { tr: 'math', n: 1, d: 0, i: 0 } }, { more: true }), null, 'the first part of a trail day earns nothing yet');
    eq(T.fromKit(p, { game: 'rt', stars: 4, total: 4, trail: { tr: 'math', n: 1, d: 0, i: 0 } }, null), null, 'a trail round that does not match the day earns nothing');
    r = T.fromKit(p, { game: 'rt', stars: 4, total: 4, trail: { tr: 'math', n: 1, d: 0, i: 1 } }, { more: false, stars: 2 }); eq([r.key, r.base, r.bonus], ['tr:math', 2, 1], 'a finished trail day earns its day stars, counted as a play of the trail');
    r = T.fromKit(p, { game: 'rt', trail: { tr: 'math', n: 2, test: true } }, { more: false, test: true, pass: false, stars: 0 }); eq(r.base, 1, 'a failed "I know this!" challenge still earns 1');
    ok(!S.today() || !(T.of(p).days[S.today()].rt > 3), 'trail rounds are not plays of the games they use');
    eq(T.of(p).days[S.today()].rt, 3, 'only the 3 rounds of the game itself counted for rt');
    /* Math Blast through its own end of round */
    const MB = LG.mb, before = T.of(p).n, R = MB.newRound(MB.clean({ op: 'add', add: 10 }), p, 0, Math.random);
    R.score = 7600; R.right = 9; R.total = 10; R.times = [900, 1100];   // 7600 points: 6 stars
    const res = MB.finish(R, p); eq([res.stars, res.tix.base, res.tix.bonus], [6, 3, 1], 'Math Blast 6 stars: 3 tickets + new-game bonus');
    eq(T.of(p).n, before + 4, 'the tickets are added to the total');
    const R0 = MB.newRound(MB.clean({ op: 'add', add: 10 }), p, 0, Math.random); R0.times = [];
    eq(MB.finish(R0, p).tix, null, 'a Math Blast round with no answer earns nothing');
  }

  /* ---------- 3. the variety rule: the first X plays of each game a day, the day turning over, the bonus ---------- */
  {
    const h = boot(), { LG, S } = h, T = LG.tix, p = S.addProfile({ nick: 'A', pronouns: 'she' }); S.setCurrent(p.id);
    eq([p.settings.tickets, p.settings.tixMax], [true, 3], 'a new player: tickets on, 3 plays a game a day');
    const got = [1, 2, 3, 4, 5].map(() => T.earn(p, 'wb', 2));
    eq(got.map(x => x.got), [3, 2, 2, 0, 0], 'only the first 3 plays earn; the 1st has the bonus');
    eq(got.map(x => x.atLimit), [false, false, true, true, true], 'the limit is reached on the 3rd play');
    eq(got.map(x => x.play), [1, 2, 3, 4, 5], 'every finished play is counted');
    eq(T.of(p).n, 7, '7 tickets in all');
    const o = T.earn(p, 'snk', 1); eq([o.got, o.bonus], [2, 1], 'another game still earns, with its own bonus');
    /* the limit message and games to try */
    const last = got[4]; ok(last.sugg.length > 0 && last.sugg.length <= 3, 'two or three games are suggested');
    for (let i = 0; i < 40; i++) { const s = T.suggest(p, 'wb'); ok(s.every(id => id !== 'wb' && id !== 'snk' && (id === 'map' || T.hubGames().includes(id))), 'suggestions are only games not played today'); }
    const row = T.rowHTML(last, false);
    ok(row.includes('Ticket limit for this game today. Try a different game for more tickets!'), 'the end screen says so kindly');
    eq([...row.matchAll(/data-act="tix-go" data-id="([^"]+)"/g)].map(m => m[1]), last.sugg, 'one tappable tile per suggested game');
    ok(!T.rowHTML(last, true).includes('tix-lim'), 'no suggestions when the day\'s play time is used up');
    ok(!T.rowHTML(got[0], false).includes('tix-lim'), 'no limit message before the limit');
    /* every hub game played: the map is suggested; then nothing */
    T.hubGames().forEach(id => { T.of(p).days[S.today()][id] = 1; });
    eq(T.suggest(p, 'wb'), ['map'], 'with every game played, the Adventure Map is suggested');
    T.of(p).days[S.today()]['tr:math'] = 1; eq(T.suggest(p, 'wb'), [], 'nothing left: no tiles');
    ok(!T.rowHTML(T.earn(p, 'wb', 2), false).includes('tix-sugg'), 'the kind word shows without tiles when there is nothing to suggest');
    /* the next day (local midnight): everything earns again, with the bonus */
    h.day(1); const d2 = T.earn(p, 'wb', 2); eq([d2.got, d2.bonus, d2.play], [3, 1, 1], 'a new day: the count starts again');
    h.day(30); T.earn(p, 'rt', 1); ok(Object.keys(T.of(p).days).length <= 14, 'only the last 14 days are kept');
    /* the grown-up's limit */
    p.settings.tixMax = 1; h.day(31); eq([T.earn(p, 'ss', 2).got, T.earn(p, 'ss', 2).got], [3, 0], 'limit 1: only the first play earns');
    p.settings.tixMax = 0; eq([1, 2, 3, 4, 5, 6].map(() => T.earn(p, 'cd', 1).got), [2, 1, 1, 1, 1, 1], 'no limit: every play earns');
    ok([1, 2, 3, 4, 5, 6].every(() => !T.earn(p, 'cd', 1).atLimit), 'no limit: never at the limit');
    p.settings.tixMax = 10; ok(T.limit(p) === 10 && T.limit({ settings: { tixMax: 99 } }) === 10 && T.limit({ settings: {} }) === 3, 'the limit is 1 to 10, 3 by default');
  }

  /* ---------- 4. the shared celebration, Sound Hunt and unfinished rounds ---------- */
  {
    const h = boot(), { LG, S, kit } = h, T = LG.tix, $app = h.doc.getElementById('app'), p = S.addProfile({ nick: 'A', pronouns: 'she' }); S.setCurrent(p.id);
    const said = []; LG.audio.say = (x) => { said.push(...[].concat(x)); return Promise.resolve(true); };
    LG.app.finishMini({ game: 'rt', level: 'B', stars: 5, total: 6, unlocked: null });
    eq(LG.app.screen, 'celebrate'); ok(/tix-row/.test($app.innerHTML) && /\+4/.test($app.innerHTML), 'the celebration shows +4 tickets');
    ok(/New game today! \+1/.test($app.innerHTML), 'and the new-game bonus');
    ok(said.some(x => x && x.k === 'new_tix_earned') && said.some(x => x && x.k === 'new_tix_bonus'), 'Ollie says "You earned tickets!" and the bonus line');
    LG.app._sh.startRound('B'); const G = LG.app.G; G.stars = 6; G.idx = 3; LG.app.nav('hub', false);
    eq(T.of(p).days[S.today()].sh, undefined, 'a Sound Hunt round left part way earns nothing and is not a play');
    const n0 = T.of(p).n; kit.start('wb', 'B'); await h.flush(); LG.app.nav('hub'); await h.flush();
    eq(T.of(p).n, n0, 'a kit round left part way earns nothing'); eq(T.of(p).days[S.today()].wb, undefined, 'and is not counted as a play');
    LG.app.finishCheck({ game: 'rt', stars: 7, more: false }); eq(T.of(p).n, n0, 'a warm-up check earns nothing');
    /* the hub counter opens the Prize Corner */
    LG.app.nav('hub'); ok(/data-act="tix-shop"/.test($app.innerHTML) && new RegExp(`<b>${T.of(p).n}</b></button>`).test($app.innerHTML), 'the hub shows the ticket counter as a button');
    T.open(); eq(LG.app.screen, 'prize', 'the counter opens the Prize Corner'); ok(/Prize Corner/.test($app.innerHTML) && /tix-grid/.test($app.innerHTML), 'the Prize Corner is drawn');
    ok(said.some(x => x && x.k === 'new_tix_welcome' && x.instr), '"Welcome to the Prize Corner!" (an instruction line)');
    /* at the limit the tiles start that game */
    T.earn(p, 'rt', 1); T.earn(p, 'rt', 1); LG.app.finishMini({ game: 'rt', level: 'B', stars: 5, total: 6, unlocked: null });
    ok(/tix-at-lim/.test($app.innerHTML) && /Ticket limit for this game today/.test($app.innerHTML), 'the celebration at the limit');
    const sg = LG.app.G.tix.sugg.find(id => id !== 'map' && id !== 'sh'); if (sg) { T.go(sg); await h.flush(); ok(String(sg).startsWith('ab:') ? LG.app.screen === 'ab' : (LG.app.screen === 'mini' || LG.app.screen === 'hub'), 'a suggested tile starts that game (an arcade game opens its own screen)'); }
  }

  /* ---------- 5. buying, wearing, and the prizes being drawn ---------- */
  {
    const h = boot(), { LG, S } = h, T = LG.tix, p = S.addProfile({ nick: 'A', pronouns: 'she' }); S.setCurrent(p.id);
    ok(T.CAT.length >= 20, 'the shop has its prizes');
    eq(T.CAT.filter(x => x.kind === 'hat').length, 8, '8 things for Ollie'); ok(T.CAT.filter(x => x.kind === 'paint').length >= 4 && T.CAT.filter(x => x.kind === 'deco').length === 3, 'rocket paints, stripes, stars and a flag');
    ok(T.CAT.filter(x => x.kind === 'bg').length >= 3 && T.CAT.filter(x => x.kind === 'gold').length >= 4, 'backgrounds and gold stickers');
    ok(T.CAT.every(x => x.price >= 5 && x.price <= 100), 'every price is 5 to 100');
    ok(T.CAT.filter(x => x.price <= 10).length >= 3 && T.CAT.filter(x => x.price >= 60).length >= 5, 'starters and big goals');
    ok(T.CAT.every(x => (x.kind === 'hat' ? T.HATS[x.id] : x.kind === 'gold' ? T.GOLD[x.id] : x.kind === 'paint' ? T.PAINT[x.id] : x.kind === 'deco' ? T.DECO[x.id] : true)), 'every prize is drawn');
    eq(T.buy(p, 'crown'), { ok: false, why: 'short', need: 60 }, 'cannot buy with too few tickets');
    eq(T.of(p).n, 0); eq(T.of(p).own, []);
    T.adjust(p, 75); const b = T.buy(p, 'crown'); eq(b, { ok: true, n: 15 }, 'the price is taken away'); eq(T.of(p).own, ['crown'], 'the crown is owned'); eq(T.of(p).wear.hat, 'crown', 'and put on');
    eq(T.buy(p, 'crown'), { ok: false, why: 'owned' }, 'no buying the same thing twice'); eq(T.of(p).n, 15);
    eq(T.buy(p, 'helmet').ok, false, 'cannot overspend'); eq(T.of(p).n, 15, 'the total never goes below what is left'); eq(T.buy(p, 'nope').ok, false, 'no such prize');
    eq(T.of(p).spent, 60);
    /* Ollie wears it, on every screen that draws him */
    const m = LG.art.mascot('happy'); ok(m.includes('pip-hat') && m.includes(T.HATS.crown().slice(0, 40)), 'Ollie wears the crown (art.mascot)');
    ok(LG.art.mascot('cheer').includes('pip-hat'), 'in every mood');
    ok(!LG.art.mascot('happy', null).includes('pip-hat'), 'mascot(mood, null) draws him with nothing on');
    ok(/<g class="pip-hat">/.test(LG.art.mascot('happy', 'bow')) && LG.art.mascot('happy', 'bow').includes('#ff5fa8'), 'the shop draws each thing on him');
    ok(Object.keys(T.HATS).every(id => { const s = LG.art.mascot('happy', id); return s.includes('pip-eyes') && s.indexOf('pip-hat') > s.indexOf('pip-eyes'); }), 'his eyes are still drawn under every hat');
    ok(!/teal|#2ec4b6|#3dd6c6/i.test(Object.values(T.HATS).map(f => f()).join('') + Object.values(T.GOLD).map(f => f()).join('')), 'no old alien colours in the prize art (QA-2)');
    LG.app.nav('hub'); ok(h.doc.getElementById('app').innerHTML.includes('pip-hat'), 'on the hub');
    eq(T.wear(p, 'crown'), true); eq(T.of(p).wear.hat, null, 'tapping it again takes it off'); ok(!LG.art.mascot('happy').includes('pip-hat'));
    T.wear(p, 'crown'); eq(T.wear(p, 'bow'), false, 'only an owned thing can be worn');
    /* the rocket in Math Blast */
    T.adjust(p, 100); T.buy(p, 'p_red'); T.buy(p, 'd_flag');
    const ship = LG.mb.shipArt('happy'); ok(ship.includes('class="mb-hull" d="M16 92q0-19 64-20q64 1 64 20q0 18-64 18q-64 0-64-18z" fill="#ff5a5f"'), 'the rocket is painted red');
    ok(ship.includes('M80 1Q90 -1 101 5'), 'with its flag'); ok(ship.includes('pip-hat'), 'Ollie keeps his crown in the rocket');
    const MB = LG.mb; MB.open(); MB.startRound(); await h.flush();
    eq(MB.view, 'play'); ok(h.doc.getElementById('app').innerHTML.includes('fill="#ff5a5f"') && h.doc.getElementById('app').innerHTML.includes('M80 1Q90 -1 101 5'), 'the red rocket and flag are in the Math Blast scene');
    MB.stop(); LG.app.nav('hub');
    /* the hub background and the gold stickers */
    T.adjust(p, 200); T.buy(p, 'bg_sea'); LG.app.nav('hub'); ok(/<section class="hub tixbg-sea">/.test(h.doc.getElementById('app').innerHTML), 'the hub wears the background');
    T.buy(p, 'g_star'); const stick = p.stickers.slice(); eq(stick, [], 'a gold sticker is not one of the earned stickers');
    LG.app.nav('stickers'); let st = h.doc.getElementById('app').innerHTML; ok(/data-i="gold"/.test(st), 'My Stickers has a gold book tab');
    ok(/data-i="0"/.test(st) && !/Gold stickers <small>/.test(st), 'the earned book still opens first');
    const onClick = h.LG.trail && null; void onClick;
    const award = S.awardSticker(p); ok(!award.id.startsWith('g_'), 'earned stickers never come from the gold book');
    /* persists: a new session reads the same */
    const h2 = boot({ store: h.store }), p2 = h2.S.current(); eq(plain(h2.S.normTix(p2.tix)), plain(p2.tix));
    eq([p2.tix.own.includes('crown'), p2.tix.wear.hat, p2.tix.wear.paint, p2.tix.wear.bg], [true, 'crown', 'p_red', 'bg_sea'], 'what she owns and wears is kept');
    ok(h2.LG.art.mascot('happy').includes('pip-hat') && h2.LG.mb.shipArt('happy').includes('#ff5a5f'), 'and drawn after a reload');
  }

  /* ---------- 6. the Prize Corner: cards, the question, "It's yours!" ---------- */
  {
    const h = boot(), { LG, S } = h, T = LG.tix, $app = h.doc.getElementById('app'), $ov = h.doc.getElementById('overlay'), p = S.addProfile({ nick: 'A', pronouns: 'she' }); S.setCurrent(p.id);
    const said = []; LG.audio.say = (x) => { said.push(...[].concat(x)); return Promise.resolve(true); };
    T.adjust(p, 22); T.tab = 'hat'; T.open(); let html = $app.innerHTML;
    const cards = [...html.matchAll(/<button class="tix-card ([^"]+)" data-act="tix-item" data-id="([^"]+)"/g)].map(m => [m[2], m[1].split(' ')[0]]);
    eq(cards.map(c => c[0]), ['bow', 'flower', 'cap', 'party', 'shades', 'crown', 'wizard', 'helmet']);
    eq(cards.map(c => c[1]), ['can', 'can', 'can', 'can', 'poor', 'poor', 'poor', 'poor'], 'what she can buy and what she cannot');
    ok(/data-id="shades" aria-label="Sunglasses: 30 tickets, 8 more needed" aria-disabled="true"/.test(html), 'too dear: the number still needed, not a purchase');
    ok(/<b>8<\/b><small>more<\/small>/.test(html), 'shows "8 more" with a ticket');
    T.tapItem('shades'); eq($ov.innerHTML, '', 'tapping it does not ask to buy');
    T.tapItem('party'); ok(/Buy the <b>party hat<\/b> for/.test($ov.innerHTML) && /data-act="tix-yes"/.test($ov.innerHTML) && /data-act="tix-no"/.test($ov.innerHTML), 'the question with a big yes and no');
    ok(said.some(x => x && x.k === 'new_tix_buy' && x.instr), '"Do you want to buy it?"');
    const click = (act, id) => T.onClick({ target: { closest: () => ({ dataset: Object.assign({ act }, id ? { id } : {}) }) } });
    click('tix-no'); eq($ov.innerHTML, '', 'no: nothing bought'); eq(T.of(p).n, 22);
    T.tapItem('party'); click('tix-yes', 'party'); eq(T.of(p).n, 2, 'yes: bought'); ok(/It's yours!/.test($ov.innerHTML) && /tix-yay/.test($ov.innerHTML), 'then the celebration');
    ok(said.some(x => x && x.k === 'new_tix_yours' && !x.instr), '"It\'s yours!" (a cheer)');
    click('tix-close'); html = $app.innerHTML; ok(/class="tix-card own on k-hat" data-act="tix-item" data-id="party"/.test(html), 'the party hat shows as worn');
    ok(/<b>On<\/b>/.test(html), 'with "On"');
    T.tapItem('party'); ok(/class="tix-card own k-hat" data-act="tix-item" data-id="party"/.test($app.innerHTML), 'tapping it takes it off: owned, not on');
    click('tix-tab'); T.tab = 'rocket'; T.render(); ok(/data-id="p_red"/.test($app.innerHTML) && /data-id="d_stars"/.test($app.innerHTML), 'the rocket tab');
    T.tab = 'gold'; T.render(); ok(/data-id="g_ollie"/.test($app.innerHTML), 'the gold sticker tab');
  }

  /* ---------- 7. tickets turned off: everything hides, nothing breaks ---------- */
  {
    const h = boot(), { LG, S } = h, T = LG.tix, $app = h.doc.getElementById('app'), p = S.addProfile({ nick: 'A', pronouns: 'she' }); S.setCurrent(p.id);
    T.adjust(p, 300); T.buy(p, 'crown'); T.buy(p, 'p_gold'); T.buy(p, 'bg_space'); T.buy(p, 'g_heart');
    p.settings.tickets = false;
    eq(T.earn(p, 'rt', 3), null, 'nothing is earned');
    LG.app.nav('hub'); ok(!/tix-count|tixbg-/.test($app.innerHTML), 'no counter, no background on the hub');
    ok(!$app.innerHTML.includes('pip-hat') && !LG.art.mascot('happy').includes('pip-hat'), 'Ollie wears nothing');
    ok(LG.mb.shipArt('happy').includes('fill="#4d96ff"') && !LG.mb.shipArt('happy').includes('#ffc61a'), 'the rocket is its own blue');
    LG.app.finishMini({ game: 'rt', level: 'B', stars: 5, total: 6, unlocked: null }); ok(!/tix-/.test($app.innerHTML), 'no tickets on the celebration');
    LG.app.nav('stickers'); ok(!/data-i="gold"/.test($app.innerHTML), 'no gold book');
    T.open(); ok(LG.app.screen !== 'prize', 'the Prize Corner does not open'); LG.app.nav('prize'); eq(LG.app.screen, 'hub', 'and sends her home if reached');
    eq(T.of(p).n, 300 - 60 - 90 - 100 - 30, 'what she has is kept');
    const MB = LG.mb, R = MB.newRound(MB.clean({ op: 'add', add: 10 }), p, 0, Math.random); R.score = 3000; R.right = 5; R.total = 5; R.times = [1000];
    eq(MB.finish(R, p).tix, null, 'Math Blast earns nothing');
    ok(/Arcade tickets and the Prize Corner<\/label>/.test(T.parentCard(p)) && !/data-set="tickets" checked/.test(T.parentCard(p)), 'the grown-up card shows it off');
    p.settings.tickets = true; ok(LG.art.mascot('happy').includes('pip-hat'), 'turned on again: all comes back');
  }

  /* ---------- 8. an old profile, backups, the grown-up area ---------- */
  {
    const old = { profiles: [{ id: 'p1', nick: 'Old', avatar: 'cat', stars: 40, stickers: ['star'], settings: { sfx: true, dailyMin: 30 }, unlocked: { B: true } }], current: 'p1', items: [], history: [] };
    const h = boot({ store: { 'lg.v1': JSON.stringify(old) } }), { LG, S } = h, T = LG.tix, p = S.current();
    eq([p.settings.tickets, p.settings.tixMax, p.settings.dailyMin], [true, 3, 30], 'an old profile gets the ticket settings and keeps its own');
    eq(plain(p.tix), { n: 0, got: 0, spent: 0, days: {}, own: [], wear: { hat: null, paint: null, deco: null, bg: null }, log: [] }, 'and starts with no tickets');
    eq([p.stars, p.stickers], [40, ['star']], 'stars and stickers untouched');
    const messy = S.normTix({ n: -5, got: 'x', days: { 'bad': { a: 1 }, '2026-12-01': { rt: 2, x: -1 } }, own: ['crown', 'crown', 3], wear: { hat: 'crown', bg: 'bg_sea' }, log: 'no' });
    eq(plain(messy), { n: 0, got: 0, spent: 0, days: { '2026-12-01': { rt: 2 } }, own: ['crown'], wear: { hat: 'crown', paint: null, deco: null, bg: null }, log: [] }, 'a damaged record is cleaned up (nothing worn that is not owned)');
    T.adjust(p, 50); T.buy(p, 'cap'); T.buy(p, 'd_stars'); T.earn(p, 'rt', 2); p.settings.tixMax = 5;
    const file = S.exportJSON(p), back = JSON.parse(file).profile.tix; eq(back.own, ['cap', 'd_stars'], 'the backup holds the prizes');
    const want = plain(p.tix);
    p.tix = S.normTix(null); p.settings.tixMax = 3; S.save();
    const r = S.restoreBackup(S.readBackup(file)); eq(plain(r.profile.tix), want, 'restoring gives back tickets, prizes and what is worn'); eq(r.profile.settings.tixMax, 5, 'and the limit');
    ok(/Arcade tickets: \d+ now/.test(LG.report.text(r.profile)), 'the printed report has the ticket total');
    const card = T.parentCard(r.profile); ok(/Tickets now <b>\d+<\/b>/.test(card) && /data-set="tixMax"/.test(card) && /data-set="tickets"/.test(card), 'the grown-up card: total and settings');
    ok(/<option value="0" >No limit<\/option>/.test(card) && /<option value="5" selected>5<\/option>/.test(card), 'limit 1 to 10 or no limit');
    ok((card.match(/data-act="tix-adj"/g) || []).length === 4, 'add or take away tickets');
    const n1 = r.profile.tix.n; eq(T.adjust(r.profile, -1000), -n1, 'taking away never goes below 0'); eq(r.profile.tix.n, 0);
    ok(r.profile.tix.log.some(x => x.adj === -n1), 'the change is logged');
    /* the grown-up area itself is behind the gate: the card is only drawn there */
    LG.app.nav('parent'); ok(/Arcade tickets and the Prize Corner/.test(h.doc.getElementById('app').innerHTML), 'the card is in the grown-up area');
  }

  /* ---------- 9. flying tickets, reduced motion and the 40 cap ---------- */
  {
    const h = boot(), { LG, S } = h, T = LG.tix, p = S.addProfile({ nick: 'A', pronouns: 'she' }); S.setCurrent(p.id);
    const made = [], coins = []; const ce = h.doc.createElement; h.doc.createElement = t => { const e = ce(t); made.push(e); return e; };
    T._mk = u => { coins.push(u); return { play: () => Promise.resolve() }; };
    const box = h.doc.getElementById('tix-n'), from = h.doc.getElementById('tix-from');
    let r = T.earn(p, 'rt', 3); ok(T.rowHTML(r, false).includes(`<b id="tix-n">${r.was}</b>`), 'with motion, the counter starts from the old total');
    T.animate(r); await h.flush(); const fl = made.filter(e => e.className === 'tix-fly');
    eq(fl.length, 4, 'one ticket flies for each ticket earned'); eq(box.textContent, r.n, 'the counter ends at the new total'); ok(coins.length === 4 && coins.every(u => u === 'audio/arcade/coin.mp3'), 'the arcade coin sound for each');
    eq(T.flying, 0, 'every flying ticket is gone afterwards');
    T.animate(r); await h.flush(); eq(made.filter(e => e.className === 'tix-fly').length, 4, 'a result is shown once');
    made.length = 0; coins.length = 0; h.doc.body.classList.add('rm');
    r = T.earn(p, 'rt', 2); ok(T.rowHTML(r, false).includes(`<b id="tix-n">${r.n}</b>`), 'reduced motion: the counter shows the total at once');
    T.animate(r); await h.flush(); eq(made.filter(e => e.className === 'tix-fly').length, 0, 'reduced motion: no flying tickets'); eq(box.textContent, r.n); eq(coins.length, 1, 'one coin sound');
    h.doc.body.classList.remove('rm'); made.length = 0;
    p.settings.tixMax = 0; r = T.earn(p, 'ss', 3); r.got = 60; r.was = r.n - 60; T.animate(r); await h.flush();
    ok(made.filter(e => e.className === 'tix-fly').length <= 12 && T.MAX_FLY === 40, 'a big win sends at most 12 (and never past 40 at once)');
    p.settings.sfx = false; coins.length = 0; r = T.earn(p, 'ss', 3); T.animate(r); await h.flush(); eq(coins.length, 0, 'no coin sound with sound effects off');
    void from;
  }

  console.log(`t-tickets: all checks passed (${n})`);
})().catch(e => { console.error(e); process.exit(1); });

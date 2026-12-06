/* Word Builder: word chains. Each item is one step of a chain: "Change cat to hat." The learner taps the tile that changes
   (Beginner has it ready), then picks the new tile from a small letter bank. Spec 4.3 (WB-001..020). */
(function (LG) {
  const D = {"B":["b-a-t","c-a-t","h-a-t","c-a-n","f-a-n","p-a-n","v-a-n","b-u-g","r-u-g","h-e-n","p-e-n","t-e-n","p-i-g","w-i-g","m-o-p","t-o-p","b-u-n","s-u-n","j-e-t","n-e-t","c-a-p","m-a-p","d-o-g","l-o-g","b-o-x","f-o-x","b-ea-r","p-ea-r","m-ou-se","h-ou-se"],"K":["b-a-t","c-a-t","h-a-t","m-a-t","s-a-t","r-a-t","p-a-t","f-a-t","c-a-n","f-a-n","p-a-n","m-a-n","r-a-n","v-a-n","t-a-n","c-a-p","m-a-p","t-a-p","n-a-p","l-a-p","b-a-g","r-a-g","t-a-g","w-a-g","b-a-d","d-a-d","s-a-d","h-a-d","j-a-m","h-a-m","p-i-g","w-i-g","b-i-g","d-i-g","f-i-g","p-i-n","b-i-n","f-i-n","w-i-n","t-i-n","s-i-t","b-i-t","h-i-t","f-i-t","p-i-t","l-i-p","h-i-p","s-i-p","t-i-p","d-i-p","b-i-d","k-i-d","l-i-d","d-i-d","h-i-d","m-o-p","t-o-p","h-o-p","p-o-p","d-o-g","l-o-g","f-o-g","h-o-g","h-o-t","p-o-t","d-o-t","g-o-t","l-o-t","n-o-t","c-o-t","r-o-d","n-o-d","b-o-x","f-o-x","b-u-g","r-u-g","m-u-g","h-u-g","j-u-g","d-u-g","b-u-n","s-u-n","f-u-n","r-u-n","c-u-p","p-u-p","b-u-s","b-u-t","c-u-t","h-u-t","n-u-t","m-u-d","b-u-d","t-u-b","r-u-b","h-u-m","s-u-m","g-u-m","h-e-n","p-e-n","t-e-n","m-e-n","d-e-n","b-e-d","r-e-d","n-e-t","p-e-t","w-e-t","g-e-t","l-e-t","s-e-t","b-e-t","m-e-t","j-e-t","l-e-g","b-e-g","p-e-g"],"DIG":["ch-a-t","ch-i-p","ch-o-p","ch-i-n","sh-i-p","sh-o-p","sh-i-n","th-i-n","th-e-n","b-a-t","c-a-t","h-a-t","m-a-t","s-a-t","r-a-t","p-a-t","f-a-t","c-a-n","p-a-n","t-a-n","m-a-n","f-a-n","s-i-p","h-i-p","t-i-p","l-i-p","d-i-p","r-i-p","t-o-p","h-o-p","p-o-p","m-o-p","d-i-d","d-i-sh","f-i-t","f-i-sh","w-i-g","w-i-sh","b-a-th","p-a-th","m-a-th","c-a-sh","d-a-sh","br-a-t","cl-a-p","cl-i-p","fl-i-p","sl-i-p","dr-i-p","tr-i-p","st-o-p","dr-o-p","gr-a-b","fl-a-g","br-a-g","dr-a-g","gr-i-n","sp-i-n","sn-a-p","sn-i-p","sl-a-p","sl-a-m","cl-a-m","pl-a-n","pl-u-g","pl-u-m","tr-a-p","tw-i-n","sw-i-m","sp-o-t","pl-o-t","fl-o-p","st-e-p","gl-a-d","gl-u-m","fr-o-g","sk-i-p","sk-i-n","sw-a-m","sl-e-d","fl-a-t","r-a-g","t-a-p","n-a-p","l-a-p","s-a-d","p-i-n","t-i-n","w-i-n","s-i-t","f-o-g","l-o-g","p-o-t","d-o-t","s-e-t","g-u-m","p-u-g","b-e-d","c-a-b"],"FREE":["c-a-t","h-a-t","b-a-t","p-a-n","c-a-n","b-e-d","p-e-n","h-e-n","p-i-g","d-i-g","t-o-p","h-o-p","b-u-g","r-u-n","s-u-n","c-u-p","h-o-t","p-o-t"],"TEAMS":["s-e-t","s-ea-t","m-e-t","m-ee-t","m-ea-t","b-e-t","b-ea-t","b-ee-t","b-oa-t","b-oo-t","b-ai-t","f-ee-t","f-ea-t","f-oo-t","r-oa-d","r-ea-d","l-oa-d","l-ea-d","p-a-n","p-ai-n","m-a-n","m-ai-n","r-a-n","r-ai-n","b-a-d","b-ea-d","c-o-t","c-oa-t","g-o-t","g-oa-t","p-ai-l","p-oo-l","p-ee-l","t-ai-l","t-oo-l","s-ai-l","m-oo-n","s-oo-n","m-ai-d","p-ai-d","d-ay","h-ay","p-ay","s-ay","w-ay","m-ay","r-ay","b-ay","l-ay","j-ay","b-oy","t-oy","j-oy","s-ee","t-ee","b-ee"],"RCON":["c-a-t","c-ar-t","c-o-d","c-or-d","c-ar-d","p-o-t","p-or-t","p-ar-t","f-ar","f-ur","f-or","b-u-n","b-ur-n","b-ar-n","b-or-n","t-ur-n","t-or-n","d-ar-t","d-ir-t","p-ar-k","p-or-k","f-ar-m","f-or-m","f-ir-m","st-ar","st-ir","h-ar-d","h-er-d","c-or-n","h-or-n","b-ar-k","d-ar-k","sh-ar-k","sh-ir-t","sh-or-t","h-ur-t","c-ur-l","g-ir-l","b-ir-d","c-ar","j-ar"],"COMP":["rain-bow","rain-coat","rain-drop","snow-man","snow-ball","snow-flake","sun-set","sun-rise","sun-shine","sun-light","moon-light","day-light","bed-time","play-time","lunch-time","day-time","bed-room","play-room","class-room","back-pack","back-yard","foot-ball","base-ball","basket-ball","volley-ball","pan-cake","cup-cake","cup-board","air-plane","air-port","pop-corn","sea-shell","sea-side","in-side","out-side","tooth-brush","tooth-paste","hair-brush","paint-brush","butter-fly","butter-cup","butter-milk","dragon-fly","sun-flower","wild-flower","water-melon","water-fall"],"SILENTE":[["m-a-d","e"],["c-a-p","e"],["t-a-p","e"],["h-a-t","e"],["c-a-n","e"],["m-a-t","e"],["k-i-t","e"],["b-i-t","e"],["p-i-n","e"],["f-i-n","e"],["w-i-n","e"],["d-i-m","e"],["r-i-d","e"],["h-i-d","e"],["sl-i-d","e"],["h-o-p","e"],["m-o-p","e"],["n-o-t","e"],["r-o-b","e"],["r-o-d","e"],["c-u-b","e"],["t-u-b","e"],["c-u-t","e"],["pl-a-n","e"],["f-a-d","e"]],"ENDINGS":[["dog","s"],["cat","s"],["hat","s"],["cup","s"],["pig","s"],["bed","s"],["jump","ed"],["jump","ing"],["walk","ed"],["walk","ing"],["play","ed"],["play","ing"],["help","ed"],["help","ing"],["look","ed"],["look","ing"],["paint","ed"],["paint","ing"],["kick","ed"],["kick","ing"],["push","ed"],["push","ing"],["fill","ed"],["fill","ing"],["call","ed"],["call","ing"],["want","ed"],["want","ing"]],"PREFIX":[["do","un"],["lock","un"],["fold","un"],["tie","un"],["happy","un"],["kind","un"],["lucky","un"],["fair","un"],["safe","un"],["clear","un"],["zip","un"],["pack","un"],["wrap","un"],["load","un"],["plug","un"],["cover","un"],["dress","un"],["play","re"],["read","re"],["do","re"],["make","re"],["fill","re"],["write","re"],["paint","re"],["build","re"],["heat","re"],["use","re"],["fold","re"],["tell","re"],["pack","re"],["wind","re"],["turn","re"],["start","re"],["open","re"]],"SUFFIX":[["help","ful"],["care","ful"],["play","ful"],["cheer","ful"],["hope","ful"],["thank","ful"],["joy","ful"],["color","ful"],["wonder","ful"],["harm","ful"],["pain","ful"],["power","ful"],["help","less"],["care","less"],["hope","less"],["home","less"],["fear","less"],["end","less"],["harm","less"],["pain","less"],["cloud","less"],["use","less"],["sleep","less"]],"AFFIX":[["do","un",0],["lock","un",0],["fold","un",0],["tie","un",0],["happy","un",0],["kind","un",0],["lucky","un",0],["fair","un",0],["safe","un",0],["clear","un",0],["zip","un",0],["pack","un",0],["wrap","un",0],["load","un",0],["plug","un",0],["cover","un",0],["dress","un",0],["play","re",0],["read","re",0],["do","re",0],["make","re",0],["fill","re",0],["write","re",0],["paint","re",0],["build","re",0],["heat","re",0],["tell","re",0],["wind","re",0],["turn","re",0],["start","re",0],["open","re",0],["help","ful",1],["care","ful",1],["joy","ful",1],["thank","ful",1],["color","ful",1],["hope","ful",1],["pain","ful",1],["help","less",1],["care","less",1],["hope","less",1],["home","less",1],["fear","less",1],["end","less",1],["harm","less",1],["pain","less",1],["cloud","less",1],["use","less",1]],"HOMO":[["see","sea","I can see a bird.","We swim in the sea."],["two","too","I have two dogs.","I like cake too."],["red","read","The apple is red.","I read a book."],["blue","blew","The sky is blue.","The wind blew hard."],["no","know","I said no thank you.","I know the answer."],["one","won","I have one hat.","We won the game."],["tail","tale","The dog wags its tail.","I read a fun tale."],["pair","pear","I got a new pair of socks.","I ate a juicy pear."],["here","hear","Come over here.","I can hear a bell."],["right","write","Turn right at the tree.","I will write my name."],["flower","flour","The flower is pretty.","Mix the flour with milk."],["meet","meat","Let us meet at the park.","We had meat for dinner."],["sun","son","The sun is hot.","Her son is five."],["bear","bare","A bear lives in the woods.","My feet are bare."],["hair","hare","She brushed her hair.","The hare can run fast."],["ate","eight","I ate a snack.","I am eight years old."],["new","knew","I got a new hat.","I knew the answer."],["for","four","This gift is for you.","I have four cats."],["by","buy","We sit by the lake.","I will buy a toy."],["there","their","Put it over there.","They put on their coats."],["would","wood","I would like a snack.","The table is made of wood."]]};
  const U = s => s.split('-'), J = u => u.join(''), same = (a, b) => a.join('-') === b.join('-');
  const A = () => LG.audioPack || {};
  const CONS = 'b c d f g h j l m n p r s t w'.split(' '), VOW = 'a e i o u'.split(' ');
  const DIGS = ['ch', 'sh', 'th'], BLENDS = 'bl br cl cr dr fl fr gl gr pl sl sn sp st sw tr tw sk'.split(' ');
  const TEAMT = ['ai', 'ay', 'ee', 'ea', 'oa', 'oo', 'oy'], RCT = ['ar', 'or', 'er', 'ir', 'ur'];
  const TILESND = { ch: 'ph_ch', th: 'ph_th', sh: 'ph_sh', ck: 'ph_k', ai: 'ph_ay', ay: 'ph_ay', ee: 'ph_ee', ea: 'ph_ee', oa: 'ph_oh', oo: 'ph_oo', oy: 'ph_oy', oi: 'ph_oy', ar: 'ph_ar', or: 'ph_or', er: 'ph_er', ir: 'ph_er', ur: 'ph_er', ing: 'ph_ing', ed: 'ph_ed', un: 'ph_un', re: 'ph_re', ful: 'ph_ful', less: 'ph_less' };
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" fill="#fff"/></svg>';
  const P = (k, t) => ({ k, t });
  const wp = w => { const a = A(); for (const p of ['wb_w_', 'name_', 'rw_', 'sw_w_', 'w_']) if (a[p + w]) return P(p + w, w); return P('wb_w_' + w, w); };
  const letterClip = l => P('ph_' + (l === 'c' ? 'k' : l), l);
  const tileParts = u => TILESND[u] ? [P(TILESND[u], u)] : u.length === 1 ? [letterClip(u)] : BLENDS.includes(u) ? u.split('').map(letterClip) : [wp(u)];
  const safePic = w => { try { return LG.art.pic(w); } catch (e) { return ''; } };
  const hasPic = w => !!safePic(w);
  const parse = a => a.map(U);
  const WORDS = {}, REAL = new Set();
  ['B', 'K', 'DIG', 'FREE', 'TEAMS', 'RCON', 'COMP'].forEach(k => { WORDS[k] = parse(D[k]); WORDS[k].forEach(u => REAL.add(J(u))); });
  D.SILENTE.forEach(([a, e]) => { REAL.add(a.replace(/-/g, '')); REAL.add(a.replace(/-/g, '') + e); });
  D.ENDINGS.forEach(([b, s]) => { REAL.add(b); REAL.add(b + s); });
  D.PREFIX.forEach(([b, a]) => { REAL.add(b); REAL.add(a + b); }); D.SUFFIX.forEach(([b, a]) => { REAL.add(b); REAL.add(b + a); });
  const cache = {};
  function repEdges(name, words, ok) {
    if (cache[name]) return cache[name];
    const out = [];
    for (const a of words) for (const b of words) {
      if (a === b || a.length !== b.length) continue;
      let d = -1, n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { n++; d = i; }
      if (n === 1 && J(a) !== J(b) && ok(a[d], b[d], d, a)) out.push({ type: 'replace', from: a, to: b, i: d, unit: b[d] });
    }
    return (cache[name] = out);
  }
  const inSet = (s, a, b) => s.includes(a) || s.includes(b);
  const multi = u => u.length > 1 && (DIGS.includes(u) || BLENDS.includes(u));
  const EDGES = {
    first: () => repEdges('B', WORDS.B, (a, b, i) => i === 0).filter(e => hasPic(J(e.from)) && hasPic(J(e.to))),
    kfirst: () => repEdges('Kf', WORDS.K, (a, b, i, w) => i === 0), klast: () => repEdges('Kl', WORDS.K, (a, b, i, w) => i === w.length - 1 && i > 0), kmid: () => repEdges('Km', WORDS.K, (a, b, i, w) => i === 1),
    digraph: () => repEdges('dg', WORDS.DIG, (a, b) => multi(a) || multi(b)),
    teams: () => repEdges('tm', WORDS.TEAMS, (a, b) => inSet(TEAMT, a, b)),
    rcon: () => repEdges('rc', WORDS.RCON, (a, b) => inSet(RCT, a, b)),
    multisyl: () => repEdges('ms', WORDS.COMP, () => true),
  };
  const insEdges = (name, list, at) => cache[name] || (cache[name] = list);
  const INS = {
    silente: () => insEdges('se', D.SILENTE.map(([a, e]) => ({ type: 'insert', from: U(a), to: U(a).concat([e]), at: 1, unit: e })), 1),
    endings: () => insEdges('en', D.ENDINGS.map(([b, s]) => ({ type: 'insert', from: [b], to: [b, s], at: 1, unit: s })), 1),
    prefix: () => insEdges('pf', D.PREFIX.map(([b, a]) => ({ type: 'insert', from: [b], to: [a, b], at: 0, unit: a })), 0),
    suffix: () => insEdges('sf', D.SUFFIX.map(([b, a]) => ({ type: 'insert', from: [b], to: [b, a], at: 1, unit: a })), 1),
    affix: () => insEdges('ax', D.AFFIX.map(([b, a, p]) => ({ type: 'insert', from: [b], to: p ? [b, a] : [a, b], at: p, unit: a, aff: a, base: b })), 0),
  };
  let chain = null;
  function pickEdge(sk, edges, c) {
    const last = chain && chain.sk === sk ? chain : null;
    let pool = last ? edges.filter(e => J(e.from) === last.to && J(e.to) !== last.from) : [];
    if (!pool.length || c.rnd(10) > 7) {
      const fresh = edges.filter(e => !c.recent.includes(J(e.from) + '>' + J(e.to)));
      pool = fresh.length ? fresh : edges;
    }
    const e = c.pick(pool); chain = { sk, from: J(e.from), to: J(e.to) }; return e;
  }
  const shuf = (c, a) => c.shuffle(a.slice());
  function bank(c, sk, e, n) {
    const u = e.unit, out = [u], add = (pool, k) => { for (const x of shuf(c, pool)) { if (out.length >= n || k <= 0) break; if (!out.includes(x) && x !== (e.from[e.i])) { out.push(x); k--; } } };
    switch (sk) {
      case 'first': case 'kfirst': case 'klast': add(CONS, n); break;
      case 'kmid': add(VOW, n); break;
      case 'digraph': add(DIGS.includes(u) ? DIGS : BLENDS.includes(u) ? BLENDS : CONS, 2); add(CONS.concat(DIGS), n); break;
      case 'silente': add(['s', 'd', 'y', 'r', 't', 'l', 'n'], n); break;
      case 'endings': add(['s', 'ed', 'ing', 'er', 'ful'], n); break;
      case 'teams': add(TEAMT, 3); add(VOW, 2); add(TEAMT, n); break;
      case 'rcon': add(RCT, 3); add(['a', 'o', 'u'], 2); add(RCT, n); break;
      case 'prefix': case 'suffix': add(['un', 're', 'ful', 'less', 'ing', 'ed'], n); break;
      case 'affix': add(['un', 're', 'ful', 'less', 'ing', 'ed', 'er'], n); break;
      case 'multisyl': { const col = WORDS.COMP.map(w => w[e.i]).filter(x => x !== u && !e.from.includes(x)); add(Array.from(new Set(col)), n); break; }
    }
    return shuf(c, out);
  }
  const SIZE = { B: 3, K: 5, 1: 6, 2: 7, 3: 8 };
  const clue = e => [P('wb_change', 'Change'), wp(J(e.from)), P('wb_to', 'to'), wp(J(e.to))];
  const MEAN = { un: b => [[P('wb_not', 'not'), wp(b)], [wp(b)], 'not ' + b, b], re: b => [[wp(b), wp('again')], [P('wb_not', 'not'), wp(b)], b + ' again', 'not ' + b], less: b => [[P('wb_without', 'without'), wp(b)], [P('wb_fullof', 'full of'), wp(b)], 'without ' + b, 'full of ' + b], ful: b => [[P('wb_fullof', 'full of'), wp(b)], [P('wb_without', 'without'), wp(b)], 'full of ' + b, 'without ' + b] };
  const apply = (units, e, u) => e.type === 'insert' ? (e.at === 0 ? [u].concat(units) : units.concat([u])) : units.map((x, i) => (i === e.i ? u : x));
  const selId = e => e.type === 'insert' ? 'g' + e.at : 's' + e.i;
  const tid = u => 't:' + u;

  function slotsHTML(it, units, bad) {
    const parts = [];
    const slot = (u, id, cls) => `<div class="wb-slot ${cls || ''} ${it.sel === id ? 'sel' : ''}" data-act="k-card" data-id="${id}" role="button" tabindex="0" aria-label="tile ${u}"><span class="word">${u}</span></div>`;
    const gaps = it.e.type === 'insert' && !bad && !it.fin;
    if (gaps) parts.push(slot('+', 'g0', 'gap'));
    units.forEach((u, i) => parts.push(slot(u, 's' + i, bad && bad.includes(i) ? 'bad' : it.fin ? 'done' : '')));
    if (gaps) parts.push(slot('+', 'g1', 'gap'));
    const long = units.join('').length > 6 || units.length > 4;
    return `<div class="wb-slots ${long ? 'wb-longw' : ''} ${units.length >= 4 ? 'wb-many' : ''}">${parts.join('')}</div>`;
  }
  const tileHTML = c => `<div class="card wb-tile ${c.id === 'm_ok' || c.id === 'm_no' ? 'wb-mean' : ''}" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}"><span class="pic"><span class="word ${c.label.length > 5 ? 'wb-w5' : c.label.length > 3 ? 'wb-w4' : ''}">${c.label}</span></span>${c.hear ? `<button type="button" class="hear" data-act="k-hear" data-id="${c.id}" aria-label="Hear ${c.label}">${SPK}</button>` : ''}</div>`;
  function repaint(it, units, bad) {
    const s = document.querySelector('.wb-slotwrap'); if (!s) return;
    s.innerHTML = slotsHTML(it, units || it.cur, bad) + `<button type="button" class="wb-hear" data-act="wb-hear" aria-label="Hear the word">${SPK}</button>`;
  }
  function boardHTML(it) {
    if (it.homo) return `<div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div>`;
    const pic = it.fromPic ? `<div class="wb-fpic" aria-hidden="true">${it.fromPic}</div>` : '';
    if (it.free) return `<div class="wb-board">${pic}<div class="wb-slotwrap">${slotsHTML(it, it.cur)}<button type="button" class="wb-hear" data-act="wb-hear" aria-label="Hear the word">${SPK}</button></div><div class="wb-found" id="wb-found"></div><div class="cards wb-tiles">${it.cards.map(tileHTML).join('')}</div></div>`;
    return `<div class="wb-board">${pic}<div class="wb-slotwrap">${slotsHTML(it, it.cur)}<button type="button" class="wb-hear" data-act="wb-hear" aria-label="Hear the word">${SPK}</button></div><div class="cards wb-tiles">${it.cards.map(tileHTML).join('')}</div></div>`;
  }
  function mk(base, e, sk, c, n, lv) {
    const to = J(e.to), from = J(e.from);
    const cards = bank(c, sk, e, n).map(u => ({ id: tid(u), label: u, hear: tileParts(u) }));
    const pre = lv === 'B';
    const it = Object.assign(base, {
      key: from + '>' + to, e, skill: sk === 'kfirst' ? 'first' : sk === 'klast' ? 'last' : sk === 'kmid' ? 'middle' : sk, cur: e.from.slice(), cards, sel: pre ? selId(e) : null, stage: 'slot', fin: false,
      cls: 'wb wb-r' + (e.type === 'insert' ? ' wb-ins' : ''),
      caption: `Change ${from} to ${to}.`, prompt: clue(e), promptShort: clue(e),
      target: hasPic(to) ? `<span class="qpic">${safePic(to)}</span>` : `<span class="wb-clue"><b>${from}</b><i>&rarr;</i><b>${to}</b></span>`,
      fromPic: hasPic(from) ? `<span class="wb-fp">${safePic(from)}</span>` : '',
      get answer() { return tid(e.unit); },
    });
    it.demoEl = () => document.querySelector(`[data-act="k-card"][data-id="${it.sel || selId(e)}"]`);
    it.hintEl = () => it.stage === 'mean' ? document.querySelector('[data-id="m_ok"]') : document.querySelector(`[data-act="k-card"][data-id="${it.sel ? tid(e.unit) : selId(e)}"]`);
    Object.defineProperty(it, 'hint3', { get() { return it.stage === 'mean' ? [] : tileParts(e.unit); } });
    Object.defineProperty(it, 'hint3Caption', { get() { return it.stage === 'mean' ? 'This one!' : it.sel ? `This one makes the sound "${e.unit}".` : 'This is the tile that changes.'; } });
    it.hint2Caption = 'Look at the tile that wiggles!';
    it.extraKeys = ['wb_made', 'wb_real', 'wb_notit', 'wb_stays', 'wb_where', 'wb_nowtap', 'wb_pick', 'fb_yes', 'wb_does', 'wb_mean', 'wb_or', 'wb_not', 'wb_without', 'wb_fullof', 'wb_more', 'wb_found'].concat(cards.flatMap(c => c.hear.map(h => h.k)), clue(e).map(h => h.k));
    it.solve = () => { const s = []; if (!it.sel) s.push(`[data-act="k-card"][data-id="${selId(e)}"]`); s.push(`[data-act="k-card"][data-id="${tid(e.unit)}"]`); if (e.aff && lv === '3') s.push('[data-act="k-card"][data-id="m_ok"]'); return s; };
    it.solveWrong = () => { const bad = e.type === 'insert' ? ['s0', 'g' + (1 - e.at)] : it.cur.map((_, i) => 's' + i).filter(x => x !== selId(e)); return bad.length ? [`[data-act="k-card"][data-id="${bad[0]}"]`] : null; };
    it.tap = (id, api) => stepTap(it, id, api, lv);
    return it;
  }
  function stepTap(it, id, api, lv) {
    const e = it.e, el = api.el(id);
    if (it.stage === 'mean') {
      const ok = id === 'm_ok';
      if (ok) { it.fin = true; return api.right(el, { caption: `Yes! ${J(e.to)} means ${it.mean[2]}.`, parts: [P('fb_yes', 'Yes!')].concat(it.mean[0]) }); }
      return api.wrong(el, { caption: 'Think about what the new word means.', parts: [P('wb_notit', "Not quite. Let's try again.")] });
    }
    if (id[0] === 's' || id[0] === 'g') {
      if (id === selId(e)) {
        it.sel = id; it.stage = 'tile'; api.sfx('pop');
        document.querySelectorAll('.wb-slot').forEach(x => x.classList.toggle('sel', x.dataset.id === id));
        api.setCap('Now pick the new tile.'); api.say([P('wb_nowtap', 'Now pick the new tile.')]).then(ok => { if (ok) api.armIdle(); });
        return;
      }
      if (it.free) { it.sel = id; it.stage = 'tile'; api.sfx('pop'); document.querySelectorAll('.wb-slot').forEach(x => x.classList.toggle('sel', x.dataset.id === id)); api.armIdle(); return; }
      const ins = e.type === 'insert';
      return api.wrong(el, ins ? { caption: 'Where does the new tile go?', parts: [P('wb_where', 'Think about where it goes.')].concat(clue(e)) } : { caption: 'That one stays the same.', parts: [P('wb_stays', 'That one stays the same.')].concat(clue(e)) });
    }
    if (id.slice(0, 2) !== 't:') return;
    const u = id.slice(2);
    if (!it.sel) { api.setCap('Tap the tile you want to change.'); api.say([P('wb_pick', 'Tap the tile you want to change.')]).then(ok => { if (ok) api.armIdle(); }); document.querySelectorAll('.wb-slot').forEach(x => { x.classList.remove('idle-pulse'); void x.offsetWidth; x.classList.add('idle-pulse'); }); return; }
    if (u === e.unit) {
      const res = apply(it.cur, e, u); it.cur = res; it.sel = null;
      it.fin = !(e.aff && lv === '3'); repaint(it, res);
      const sl = document.querySelector('.wb-slots'); if (sl) { sl.classList.remove('pop'); void sl.offsetWidth; sl.classList.add('pop'); }
      if (el) el.classList.add('used');
      if (e.aff && lv === '3') {
        it.stage = 'mean'; const m = MEAN[e.aff](e.base); const first = api.K.idx % 2 === 0;
        const okc = { id: 'm_ok', label: m[2], hear: m[0] }, noc = { id: 'm_no', label: m[3], hear: m[1] };
        it.mean = m; it.cards = first ? [okc, noc] : [noc, okc];
        const t = document.querySelector('.wb-tiles'); if (t) t.innerHTML = it.cards.map(tileHTML).join('');
        const parts = [P('wb_does', 'Does'), wp(J(e.to)), P('wb_mean', 'mean')].concat(it.cards[0].hear, [P('wb_or', 'or')], it.cards[1].hear);
        it.prompt = parts; it.promptShort = parts; it.caption = `Does ${J(e.to)} mean "${it.cards[0].label}" or "${it.cards[1].label}"?`;
        api.setCap(it.caption); api.sfx('pop'); api.say(parts).then(ok => { if (ok) api.armIdle(); });
        return;
      }
      return api.right(el, { caption: `Yes! You made ${J(e.to)}.`, parts: [P('fb_yes', 'Yes!'), P('wb_made', 'You made'), wp(J(e.to))] });
    }
    const res = apply(it.cur, e, u), word = J(res), real = REAL.has(word) && word !== J(e.to);
    const bad = e.type === 'insert' ? (e.at === 0 ? [0] : [res.length - 1]) : [e.i];
    repaint(it, res, bad); setTimeout(() => { if (api.K && api.K.item === it && !it.fin) repaint(it); }, 1600);
    api.wrong(el, real ? { caption: `You made ${word}. That's a real word! ${it.caption}`, parts: [P('wb_made', 'You made'), wp(word), P('wb_real', "That's a real word!")].concat(clue(e)) } : { caption: `Not quite. ${it.caption}`, parts: [P('wb_notit', "Not quite. Let's try again.")].concat(clue(e)) }, { pic: u });
  }

  /* free build (WB-009): change one letter to make new words; three new words finish the item */
  function freeItem(c) {
    const pool = WORDS.FREE, all = WORDS.K.concat(WORDS.DIG);
    const nb = w => { const out = []; for (let i = 0; i < w.length; i++) for (const b of all) if (b.length === w.length && b.every((x, k) => k === i || x === w[k]) && b[i] !== w[i]) out.push({ i, unit: b[i], word: J(b) }); return out; };
    let w, n; for (let t = 0; t < 20; t++) { w = c.pick(pool); n = nb(w); if (n.length >= 4 && !c.recent.includes(J(w))) break; }
    const uniq = []; n.forEach(x => { if (!uniq.find(y => y.word === x.word)) uniq.push(x); });
    const units = Array.from(new Set(uniq.map(x => x.unit))), banks = shuf(c, units).slice(0, 4);
    for (const l of shuf(c, CONS)) if (banks.length < 6 && !banks.includes(l) && !w.includes(l)) banks.push(l);
    const cards = shuf(c, banks).map(u => ({ id: tid(u), label: u, hear: tileParts(u) }));
    const e = { type: 'replace', from: w, to: w, i: 0, unit: uniq[0].unit };
    const it = { key: J(w), e, skill: 'free', cur: w.slice(), cards, sel: null, stage: 'slot', fin: false, free: true, found: [], nb: uniq, cls: 'wb wb-r wb-free',
      caption: `Make new words from ${J(w)}. Change one tile.`, prompt: [P('wb_free', 'Make new words! Change one letter.'), wp(J(w))], promptShort: [P('wb_free', 'Make new words! Change one letter.')],
      target: `<span class="wb-clue"><b>${J(w)}</b><i>+</i><b>?</b></span>`, fromPic: hasPic(J(w)) ? `<span class="wb-fp">${safePic(J(w))}</span>` : '',
      get answer() { return tid(uniq[0].unit); } };
    const cur = () => uniq.find(x => !it.found.includes(x.word));
    it.demoEl = () => document.querySelector(`[data-act="k-card"][data-id="s${uniq[0].i}"]`);
    it.hintEl = () => { const x = cur(); return document.querySelector(`[data-act="k-card"][data-id="${it.sel ? tid(x.unit) : 's' + x.i}"]`); };
    Object.defineProperty(it, 'hint3', { get() { return tileParts(cur().unit); } });
    it.extraKeys = ['wb_found', 'wb_more', 'wb_notit', 'fb_yes', 'wb_made'].concat(cards.flatMap(x => x.hear.map(h => h.k)), uniq.map(x => wp(x.word).k));
    it.solve = () => { const s = []; uniq.slice(0, 3).forEach(x => { s.push(`[data-act="k-card"][data-id="s${x.i}"]`, `[data-act="k-card"][data-id="${tid(x.unit)}"]`); }); return s; };
    it.solveWrong = () => null;
    it.tap = (id, api) => {
      if (id[0] === 's') { it.sel = id; it.stage = 'tile'; api.sfx('pop'); document.querySelectorAll('.wb-slot').forEach(x => x.classList.toggle('sel', x.dataset.id === id)); api.armIdle(); return; }
      if (id.slice(0, 2) !== 't:') return; const u = id.slice(2);
      if (!it.sel) { api.setCap('Tap the tile you want to change.'); api.say([P('wb_pick', 'Tap the tile you want to change.')]).then(ok => { if (ok) api.armIdle(); }); return; }
      const i = +it.sel.slice(1), res = apply(w, { type: 'replace', i }, u), word = J(res), hit = uniq.find(x => x.word === word);
      repaint(it, res, [i]);
      const back = () => { if (api.K && api.K.item === it && !it.fin) { it.sel = null; repaint(it); } };
      if (hit && !it.found.includes(word)) {
        it.found.push(word); const f = document.getElementById('wb-found'); if (f) f.innerHTML = it.found.map(x => `<b>${x}</b>`).join('');
        if (it.found.length >= 3) { it.fin = true; return api.right(api.el(id), { caption: `Yes! You made ${it.found.join(', ')}.`, parts: [P('fb_yes', 'Yes!'), P('wb_made', 'You made')].concat(it.found.map(x => wp(x))) }); }
        api.sfx('pop'); api.setCap(`${word}! A new word! Can you find another one?`); api.say([P('wb_found', 'A new word!'), wp(word), P('wb_more', 'Can you find another one?')]).then(ok => { back(); if (ok) api.armIdle(); }); setTimeout(back, 1800); return;
      }
      if (hit) { api.setCap('You made that one already. Find another one.'); api.say([P('wb_more', 'Can you find another one?')]).then(ok => { back(); if (ok) api.armIdle(); }); setTimeout(back, 1800); return; }
      api.setCap('Not a word we know. Try another tile.'); api.say([P('wb_notit', "Not quite. Let's try again.")]).then(ok => { back(); if (ok) api.armIdle(); }); setTimeout(back, 1800);
    };
    return it;
  }

  function homoItem(c) {
    const fresh = D.HOMO.filter(h => !c.recent.includes('h:' + h[0] + h[1]));
    const h = c.pick(fresh.length ? fresh : D.HOMO), side = c.rnd(2), a = h[side], b = h[1 - side], sent = h[2 + side];
    const blank = sent.replace(new RegExp('\\b' + a + '\\b', 'i'), '____');
    const order = shuf(c, [a, b]);
    const cards = order.map(w => ({ id: w, label: w, ok: w === a, html: `<span class="word wb-hw">${w}</span>`, hear: [wp(w)] }));
    const say = [P('wb_hp_' + a, sent)];
    return { key: 'h:' + h[0] + h[1], skill: 'homophone', homo: true, cards, answer: a, cls: 'wb wb-homo',
      caption: `Which word fits? ${blank}`, prompt: say.concat([P('wb_which', 'Which word fits?')]), promptShort: say,
      target: `<span class="wb-sent">${blank}</span>`,
      extraKeys: ['fb_yes', 'wb_notit', 'wb_which'].concat(cards.map(x => x.hear[0].k), ['wb_hp_' + a, 'wb_hp_' + b]),
      right: () => ({ caption: `Yes! ${sent}`, parts: [P('fb_yes', 'Yes!')].concat(say) }),
      wrong: cd => ({ caption: `Read it again: ${blank}`, parts: [P('wb_notit', "Not quite. Let's try again.")].concat(say) }) };
  }

  const LEVEL_SKILLS = {
    K: [{ id: 'first', label: 'Change the first letter' }, { id: 'last', label: 'Change the last letter' }, { id: 'middle', label: 'Change the middle vowel' }],
    1: [{ id: 'digraph', label: 'Digraphs and blends (ch, sh, th, bl, st...)' }, { id: 'silente', label: 'Silent e (kit to kite)' }, { id: 'endings', label: 'Endings (-s, -ed, -ing)' }, { id: 'free', label: 'Free build: make new words' }],
    2: [{ id: 'teams', label: 'Vowel teams (ai, ee, oa...)' }, { id: 'rcon', label: 'R-controlled vowels (ar, or, er...)' }, { id: 'prefix', label: 'Prefixes un- and re-' }, { id: 'suffix', label: 'Suffixes -ful and -less' }],
    3: [{ id: 'multisyl', label: 'Two- and three-syllable words' }, { id: 'affix', label: 'Prefix and suffix meanings' }, { id: 'homophone', label: 'Homophones with sentence clues' }],
  };
  LG.kit.register({
    id: 'wb', total: lv => (lv === 'B' || lv === 'K' ? 5 : 6), skills: { K: LEVEL_SKILLS.K, 1: LEVEL_SKILLS[1], 2: LEVEL_SKILLS[2], 3: LEVEL_SKILLS[3] },
    how: lv => (lv === 'B' || lv === 'K' ? [P('wb_how_a', 'Change one letter to make a new word. Tap the tile, then pick the new letter.')] : lv === '3' ? [P('wb_how_b', 'Change the word. Tap the tile that changes, then pick its new tile.')] : [P('wb_how_b', 'Change the word. Tap the tile that changes, then pick its new tile.')]),
    make(lv, c) {
      const sk = c.skill || { B: 'first', K: 'first', 1: 'digraph', 2: 'teams', 3: 'multisyl' }[lv];
      const base = {};
      if (sk === 'free') return freeItem(c);
      if (sk === 'homophone') return homoItem(c);
      let e, key = sk;
      if (lv === 'B') key = 'first'; else if (lv === 'K') key = { first: 'kfirst', last: 'klast', middle: 'kmid' }[sk] || 'kfirst';
      const edges = INS[key] ? INS[key]() : EDGES[key]();
      e = pickEdge(key, edges, c);
      return mk(base, e, key, c, SIZE[lv], lv);
    },
    board(it) { return boardHTML(it); },
    act(act, t, api) {
      if (act !== 'wb-hear') return; const it = api.K.item; if (!it || it.homo || api.K.lock) return;
      api.clearIdle(); api.sfx('pop'); api.say([wp(J(it.cur))]).then(ok => { if (ok) api.armIdle(); });
    },
    check(it, lv) {
      if (it.homo) { if (it.cards.length !== 2 || it.cards.filter(c => c.ok).length !== 1) return 'homo cards'; return ''; }
      if (it.free) { if (it.nb.length < 4) return 'free needs 4 neighbours'; if (it.cards.length !== 6) return 'free bank'; return ''; }
      const e = it.e; if (!same(apply(e.from, e, e.unit), e.to)) return 'step does not produce target';
      const n = it.cards.length, lo = { B: 3, K: 4, 1: 5, 2: 6, 3: 6 }[lv], hi = { B: 3, K: 6, 1: 7, 2: 8, 3: 10 }[lv];
      if (n < lo || n > hi) return `bank size ${n}`;
      if (new Set(it.cards.map(c => c.id)).size !== n) return 'dup tiles';
      if (!it.cards.find(c => c.id === tid(e.unit))) return 'missing tile';
      if (lv === 'B' && !(hasPic(J(e.from)) && hasPic(J(e.to)))) return 'B needs pictures';
      if (e.type === 'replace' && e.from.length !== e.to.length) return 'length';
      if (e.type === 'replace' && e.from.filter((x, i) => x !== e.to[i]).length !== 1) return 'more than one tile changes';
      return '';
    },
  });
})(window.LG = window.LG || {});

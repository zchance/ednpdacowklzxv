/* Word Builder: word chains. Each item is one step of a chain: Ollie says "Change cat to hat." The learner taps the tile that changes
   (Beginner has it ready), then picks the new tile from a small letter bank. The word to make is spoken and, where there is one, pictured:
   it is never printed before she has built it. Spec 4.3 (WB-001..020).
   Word lists: "hate" and "wine" were taken out of the silent-e list in December 2026 (WB-010). */
(function (LG) {
  const D = {"B":["b-a-t","c-a-t","h-a-t","c-a-n","f-a-n","p-a-n","v-a-n","b-u-g","r-u-g","h-e-n","p-e-n","t-e-n","p-i-g","w-i-g","m-o-p","t-o-p","b-u-n","s-u-n","j-e-t","n-e-t","c-a-p","m-a-p","d-o-g","l-o-g","b-o-x","f-o-x","b-ea-r","p-ea-r","m-ou-se","h-ou-se"],"K":["b-a-t","c-a-t","h-a-t","m-a-t","s-a-t","r-a-t","p-a-t","f-a-t","c-a-n","f-a-n","p-a-n","m-a-n","r-a-n","v-a-n","t-a-n","c-a-p","m-a-p","t-a-p","n-a-p","l-a-p","b-a-g","r-a-g","t-a-g","w-a-g","b-a-d","d-a-d","s-a-d","h-a-d","j-a-m","h-a-m","p-i-g","w-i-g","b-i-g","d-i-g","f-i-g","p-i-n","b-i-n","f-i-n","w-i-n","t-i-n","s-i-t","b-i-t","h-i-t","f-i-t","p-i-t","l-i-p","h-i-p","s-i-p","t-i-p","d-i-p","b-i-d","k-i-d","l-i-d","d-i-d","h-i-d","m-o-p","t-o-p","h-o-p","p-o-p","d-o-g","l-o-g","f-o-g","h-o-g","h-o-t","p-o-t","d-o-t","g-o-t","l-o-t","n-o-t","c-o-t","r-o-d","n-o-d","b-o-x","f-o-x","b-u-g","r-u-g","m-u-g","h-u-g","j-u-g","d-u-g","b-u-n","s-u-n","f-u-n","r-u-n","c-u-p","p-u-p","b-u-s","b-u-t","c-u-t","h-u-t","n-u-t","m-u-d","b-u-d","t-u-b","r-u-b","h-u-m","s-u-m","g-u-m","h-e-n","p-e-n","t-e-n","m-e-n","d-e-n","b-e-d","r-e-d","n-e-t","p-e-t","w-e-t","g-e-t","l-e-t","s-e-t","b-e-t","m-e-t","j-e-t","l-e-g","b-e-g","p-e-g"],"DIG":["ch-a-t","ch-i-p","ch-o-p","ch-i-n","sh-i-p","sh-o-p","sh-i-n","th-i-n","th-e-n","b-a-t","c-a-t","h-a-t","m-a-t","s-a-t","r-a-t","p-a-t","f-a-t","c-a-n","p-a-n","t-a-n","m-a-n","f-a-n","s-i-p","h-i-p","t-i-p","l-i-p","d-i-p","r-i-p","t-o-p","h-o-p","p-o-p","m-o-p","d-i-d","d-i-sh","f-i-t","f-i-sh","w-i-g","w-i-sh","b-a-th","p-a-th","m-a-th","c-a-sh","d-a-sh","br-a-t","cl-a-p","cl-i-p","fl-i-p","sl-i-p","dr-i-p","tr-i-p","st-o-p","dr-o-p","gr-a-b","fl-a-g","br-a-g","dr-a-g","gr-i-n","sp-i-n","sn-a-p","sn-i-p","sl-a-p","sl-a-m","cl-a-m","pl-a-n","pl-u-g","pl-u-m","tr-a-p","tw-i-n","sw-i-m","sp-o-t","pl-o-t","fl-o-p","st-e-p","gl-a-d","gl-u-m","fr-o-g","sk-i-p","sk-i-n","sw-a-m","sl-e-d","fl-a-t","r-a-g","t-a-p","n-a-p","l-a-p","s-a-d","p-i-n","t-i-n","w-i-n","s-i-t","f-o-g","l-o-g","p-o-t","d-o-t","s-e-t","g-u-m","p-u-g","b-e-d","c-a-b"],"FREE":["c-a-t","h-a-t","b-a-t","p-a-n","c-a-n","b-e-d","p-e-n","h-e-n","p-i-g","d-i-g","t-o-p","h-o-p","b-u-g","r-u-n","s-u-n","c-u-p","h-o-t","p-o-t"],"TEAMS":["s-e-t","s-ea-t","m-e-t","m-ee-t","m-ea-t","b-e-t","b-ea-t","b-ee-t","b-oa-t","b-oo-t","b-ai-t","f-ee-t","f-ea-t","f-oo-t","r-oa-d","r-ea-d","l-oa-d","l-ea-d","p-a-n","p-ai-n","m-a-n","m-ai-n","r-a-n","r-ai-n","b-a-d","b-ea-d","c-o-t","c-oa-t","g-o-t","g-oa-t","p-ai-l","p-oo-l","p-ee-l","t-ai-l","t-oo-l","s-ai-l","m-oo-n","s-oo-n","m-ai-d","p-ai-d","d-ay","h-ay","p-ay","s-ay","w-ay","m-ay","r-ay","b-ay","l-ay","j-ay","b-oy","t-oy","j-oy","s-ee","t-ee","b-ee"],"RCON":["c-a-t","c-ar-t","c-o-d","c-or-d","c-ar-d","p-o-t","p-or-t","p-ar-t","f-ar","f-ur","f-or","b-u-n","b-ur-n","b-ar-n","b-or-n","t-ur-n","t-or-n","d-ar-t","d-ir-t","p-ar-k","p-or-k","f-ar-m","f-or-m","f-ir-m","st-ar","st-ir","h-ar-d","h-er-d","c-or-n","h-or-n","b-ar-k","d-ar-k","sh-ar-k","sh-ir-t","sh-or-t","h-ur-t","c-ur-l","g-ir-l","b-ir-d","c-ar","j-ar"],"COMP":["rain-bow","rain-coat","rain-drop","snow-man","snow-ball","snow-flake","sun-set","sun-rise","sun-shine","sun-light","moon-light","day-light","bed-time","play-time","lunch-time","day-time","bed-room","play-room","class-room","back-pack","back-yard","foot-ball","base-ball","basket-ball","volley-ball","pan-cake","cup-cake","cup-board","air-plane","air-port","pop-corn","sea-shell","sea-side","in-side","out-side","tooth-brush","tooth-paste","hair-brush","paint-brush","butter-fly","butter-cup","butter-milk","dragon-fly","sun-flower","wild-flower","water-melon","water-fall"],"SILENTE":[["m-a-d","e"],["c-a-p","e"],["t-a-p","e"],["c-a-n","e"],["m-a-t","e"],["k-i-t","e"],["b-i-t","e"],["p-i-n","e"],["f-i-n","e"],["d-i-m","e"],["r-i-d","e"],["h-i-d","e"],["sl-i-d","e"],["h-o-p","e"],["m-o-p","e"],["n-o-t","e"],["r-o-b","e"],["r-o-d","e"],["c-u-b","e"],["t-u-b","e"],["c-u-t","e"],["pl-a-n","e"],["f-a-d","e"]],"ENDINGS":[["dog","s"],["cat","s"],["hat","s"],["cup","s"],["pig","s"],["bed","s"],["jump","ed"],["jump","ing"],["walk","ed"],["walk","ing"],["play","ed"],["play","ing"],["help","ed"],["help","ing"],["look","ed"],["look","ing"],["paint","ed"],["paint","ing"],["kick","ed"],["kick","ing"],["push","ed"],["push","ing"],["fill","ed"],["fill","ing"],["call","ed"],["call","ing"],["want","ed"],["want","ing"]],"PREFIX":[["do","un"],["lock","un"],["fold","un"],["tie","un"],["happy","un"],["kind","un"],["lucky","un"],["fair","un"],["safe","un"],["clear","un"],["zip","un"],["pack","un"],["wrap","un"],["load","un"],["plug","un"],["cover","un"],["dress","un"],["play","re"],["read","re"],["do","re"],["make","re"],["fill","re"],["write","re"],["paint","re"],["build","re"],["heat","re"],["use","re"],["fold","re"],["tell","re"],["pack","re"],["wind","re"],["turn","re"],["start","re"],["open","re"]],"SUFFIX":[["help","ful"],["care","ful"],["play","ful"],["cheer","ful"],["hope","ful"],["thank","ful"],["joy","ful"],["color","ful"],["wonder","ful"],["harm","ful"],["pain","ful"],["power","ful"],["help","less"],["care","less"],["hope","less"],["home","less"],["fear","less"],["end","less"],["harm","less"],["pain","less"],["cloud","less"],["use","less"],["sleep","less"]],"AFFIX":[["do","un",0],["lock","un",0],["fold","un",0],["tie","un",0],["happy","un",0],["kind","un",0],["lucky","un",0],["fair","un",0],["safe","un",0],["clear","un",0],["zip","un",0],["pack","un",0],["wrap","un",0],["load","un",0],["plug","un",0],["cover","un",0],["dress","un",0],["play","re",0],["read","re",0],["do","re",0],["make","re",0],["fill","re",0],["write","re",0],["paint","re",0],["build","re",0],["heat","re",0],["tell","re",0],["wind","re",0],["turn","re",0],["start","re",0],["open","re",0],["help","ful",1],["care","ful",1],["joy","ful",1],["thank","ful",1],["color","ful",1],["hope","ful",1],["pain","ful",1],["help","less",1],["care","less",1],["hope","less",1],["home","less",1],["fear","less",1],["end","less",1],["harm","less",1],["pain","less",1],["cloud","less",1],["use","less",1]],"HOMO":[["see","sea","I can see a bird.","We swim in the sea."],["two","too","I have two dogs.","I like cake too."],["red","read","The apple is red.","I read a book."],["blue","blew","The sky is blue.","The wind blew hard."],["no","know","I said no thank you.","I know the answer."],["one","won","I have one hat.","We won the game."],["tail","tale","The dog wags its tail.","I read a fun tale."],["pair","pear","I got a new pair of socks.","I ate a juicy pear."],["here","hear","Come over here.","I can hear a bell."],["right","write","Turn right at the tree.","I will write my name."],["flower","flour","The flower is pretty.","Mix the flour with milk."],["meet","meat","Let us meet at the park.","We had meat for dinner."],["sun","son","The sun is hot.","Her son is five."],["bear","bare","A bear lives in the woods.","My feet are bare."],["hair","hare","She brushed her hair.","The hare can run fast."],["ate","eight","I ate a snack.","I am eight years old."],["new","knew","I got a new hat.","I knew the answer."],["for","four","This gift is for you.","I have four cats."],["by","buy","We sit by the lake.","I will buy a toy."],["there","their","Put it over there.","They put on their coats."],["would","wood","I would like a snack.","The table is made of wood."]]};
  const U = s => s.split('-'), J = u => u.join(''), same = (a, b) => a.join('-') === b.join('-');
  const A = () => LG.audioPack || {};
  const VOW = 'a e i o u'.split(' ');
  const CONS = 'b c d f g h j l m n p r s t w'.split(' ');
  /* Letters offered as wrong tiles. No lone "k" (it only comes in as the look-alike of "g"), and nothing at the end of a word that changes the vowel (r, w, h, y). */
  const ONSETS = 'b c d f g h j l m n p r s t v w z'.split(' '), FINALS = 'b d f g l m n p s t'.split(' ');
  const CONT = 'f h l m n r s v w z'.split(' '), STOPS = 'b p d t g c k'.split(' ');
  const LOOK = { b: ['p'], p: ['b'], d: ['t'], t: ['d'], g: ['c', 'k'], c: ['g'], k: ['g'] };   // the stop she is most likely to confuse it with
  const DIGS = ['ch', 'sh', 'th'], BLENDS = 'bl br cl cr dr fl fr gl gr pl sl sn sp st sw tr tw sk'.split(' ');
  const TEAMT = ['ai', 'ay', 'ee', 'ea', 'oa', 'oo', 'oy'], RCT = ['ar', 'or', 'er', 'ir', 'ur'];
  const TILESND = { ch: 'ph_ch', th: 'ph_th', sh: 'ph_sh', ck: 'ph_k', ai: 'ph_ay', ay: 'ph_ay', ee: 'ph_ee', ea: 'ph_ee', oa: 'ph_oh', oo: 'ph_oo', oy: 'ph_oy', oi: 'ph_oy', ar: 'ph_ar', or: 'ph_or', er: 'ph_er', ir: 'ph_er', ur: 'ph_er', ing: 'ph_ing', ed: 'ph_ed', un: 'ph_un', re: 'ph_re', ful: 'ph_ful', less: 'ph_less' };
  const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" fill="#fff"/></svg>';
  const P = (k, t) => ({ k, t });
  const wp = w => { const a = A(); for (const p of ['wb_w_', 'name_', 'rw_', 'sw_w_', 'w_']) if (a[p + w]) return P(p + w, w); return P('wb_w_' + w, w); };
  const letterClip = l => P('ph_' + (l === 'c' ? 'k' : l), l);
  const tileParts = u => TILESND[u] ? [P(TILESND[u], u)] : u.length === 1 ? [letterClip(u)] : BLENDS.includes(u) ? u.split('').map(letterClip) : [wp(u)];
  /* Two tiles that make the same sound (c/k, ee/ea, ai/ay, er/ir/ur) cannot be told apart from a spoken clue, so they never share a bank. */
  const snd = u => (u === 'c' || u === 'k' || u === 'ck' ? 'ph_k' : TILESND[u] || u);
  const twin = (a, b) => a !== b && snd(a) === snd(b);
  const safePic = w => { try { return LG.art.pic(w); } catch (e) { return ''; } };
  const hasPic = w => !!safePic(w);
  const parse = a => a.map(U);
  const WORDS = {}, REAL = new Set();
  ['B', 'K', 'DIG', 'FREE', 'TEAMS', 'RCON', 'COMP'].forEach(k => { WORDS[k] = parse(D[k]); WORDS[k].forEach(u => REAL.add(J(u))); });
  WORDS.COMP.forEach(u => u.forEach(x => REAL.add(x)));
  D.SILENTE.forEach(([a, e]) => { REAL.add(a.replace(/-/g, '')); REAL.add(a.replace(/-/g, '') + e); });
  D.ENDINGS.forEach(([b, s]) => { REAL.add(b); REAL.add(b + s); });
  D.PREFIX.forEach(([b, a]) => { REAL.add(b); REAL.add(a + b); }); D.SUFFIX.forEach(([b, a]) => { REAL.add(b); REAL.add(b + a); });
  /* What a wrong tile made (WB-007, WB-018). REAL = our own lists: every one has a recorded clip, so Ollie can say "You made hot. That's a real word!".
     MAYBE = other real words and names: Ollie has no clip for them and must not call them "not a word", so they get a plain "Not quite" and are only
     used as wrong tiles when nothing better is left. BAD = never put on screen. Anything else that a B/K tile can make is a made-up word. */
  const MAYBE = new Set(('cab dab fab gab jab lab nab tab bad dad fad gad had lad mad pad rad sad tad wad cad bag gag jag lag mag nag rag sag tag wag zag bam cam dam gam ham jam lam mam pam ram sam tam yam ban can dan fan man nan pan ran tan van jan san wan ' +
    'cap gap lap map nap pap rap sap tap yap zap bat cat fat hat mat pat rat sat tat vat gat nat lat fax lax max pax sax tax wax gas has was gal pal sal cal hal val bed fed led red wed zed ned ted beg leg peg keg meg reg gem hem ben den hen ken men pen ten yen zen fen wen len jen ' +
    'pep rep hep yep bet get jet let met net pet set vet wet yet yes les gel bel del mel hex rex vex lex tex web deb reb ref def bib fib jib nib rib lib sib bid did hid kid lid rid mid sid big dig fig gig jig pig rig wig zig dim him rim jim kim tim vim bin din fin kin pin tin win yin ' +
    'dip hip lip nip pip rip sip tip zip kip yip bit fit hit kit lit nit pit sit wit zit git fix mix six nix pix his sis nil mil bob cob fob gob job lob mob rob sob hob nob cod mod nod pod rod hod tod bog cog dog fog hog jog log tog nog mom tom dom pom rom con don son ton won non yon ron jon ' +
    'bop cop hop mop pop top lop sop fop bot cot dot got hot jot lot not pot rot tot sot box fox pox lox cox cos sol col pol vol cub dub hub nub rub sub tub bub bud cud dud mud pud hud bug dug hug jug lug mug pug rug tug gum hum mum sum tum yum bun fun nun pun run sun hun dun tun ' +
    'cup pup sup yup but cut gut hut jut nut put rut tut mut bus pus gus sus lux tux bar car far jar mar par tar war her per fir sir for nor fur cur bur bow cow how low mow now row sow tow vow wow pow bay day hay jay lay may pay ray say way nay boy coy joy soy toy paw jaw law raw saw caw haw maw yaw ' +
    'few new dew hew mew pew sew yew key hey bah nah rah hah yah pah meh heh duh huh mac sac doc pic tic rec vic zac lac liz biz fez viz ' +
    'fear dear hear near tear wear gear rear sear year louse douse rouse souse ' +
    'that this them than thus thud thug thin then chap chat chin chip chop chum chug chit char shin ship shop shot shut shed shod sham shun shim shag such much rich each lash rash gash sash mash bash hash dash cash wish fish dish gosh josh posh tosh mush hush lush gush rush bush push bath math path hath with moth both beth ruth pith ' +
    'blab blip blot blob bled bran brag brat brim brig clad clam clan clap clip clod clog clop clot club crab cram crib crop drab drag dram drip drop drug drum flab flag flan flap flat flax fled flip flit flog flop flub frog from fret glad glen glib glob glum glut grab gram gran grid grim grin grip grit grub plan plod plop plot plug plum plus pled sled slab slag slam slap slat slid slim slip slit slob slop slot slug slum slur snag snap snip snob snub snug span spat sped spin spit spot spud spun spur stab stag star stem step stir stop stub stud stun swam swan swap swat swig swim swum trap tram trek trim trio trip trod trot twig twin twit skid skim skin skip skit ' +
    'cast best past host bust disk rust cask cusp pest fast last mast vast nest rest test vest west zest fist list mist dust gust just must cost lost most post desk dusk husk mask risk task tusk gasp lisp wasp wisp rasp ' +
    'find wind kind mind bind hind pint mint hint lint tint cant pant rant plant slant pink wink fink mink link sink rink kink dino dina tuba cuba tapa capo robo nota mesa pita hopi mini maxi taxi cubs tubs caps taps hats cans mats kits bits pins fins wins hops mops nots robs rods cuts plans fads hides rides ' +
    'jumps walks plays helps looks paints kicks pushes fills calls wants jumper walker player helper looker painter kicker pusher filler caller dogs cats hats cups pigs beds hated hater cupful bedless catless playful helpful ' +
    'relock retie rezip rewrap reload replug recover redress unread unmake unwind unopen unseal recall refold unfold undo redo unhelpful careless useful hopeful harmful painful ' +
    'man men bad got cot cod bun set met bet pan ran lead read bead boot beat beet bait boat feat feet foot seat meat meet mean main pain rain road load coat goat pail pool peel tail tool sail moon soon maid paid mood food feed seed seen sean bean been bone born barn burn turn torn tern tarn cart card cord port part pert park pork perk firm form farm fern fir fur far for herd hard hurt hart heart corn horn bark dark dirk dork shark shirt short curl girl bird bard board car jar star stir ' +
    'to go so no be me he we do ha hi ho pa ma fem mog mot com jem bap dap gen han hap pog sen sox tig vox dox lear bod dag fam gip jin jed lin med min mit nam neg num ped veg vid vin vip wot bal ren rit rox nox nol det ded hed sed gud wud dum lim nom sim wim wam jip wip wat wut dat wun mox jox tox sab dib bon mon hon lon lem fon dit eat oat pea pie poi toe tea sea bee see ' +
    'sunbow moonrise sunroom daybed snowdrop sundrop airbrush hairball airtime seaport seabed sunbed raintime playball inroad outback bedside seaflower sunflower snowfall rainfall moonbow backside backroom ballroom daydream').split(' '));
  const BAD = new Set(('fag tit tits sex cum ass arse nig jap jew fuk fuc fuq dik dic cok coc pis piss poo poop pee wee bum butt god sod gay gun gin rum pub sin wino beer hag hell damn dick cock crap slut shat shit turd fart boob porn pimp twat cunt clit slit thug drug shag stab snot twit homo rape die dead kill hate pus pox sot dud hun wad fap wap wog wop nad vag hoe').split(' '));
  /* Some made-up spellings sound just like a real word (wat, kat, cet, bil, mis, rox, pak), so a three-letter word is never called made-up when it starts
     with w, with soft c, or with k before a/o/u, or when it ends in anything but b, d, g, m, n, p or t. */
  const kind = w => (REAL.has(w) ? 'real' : BAD.has(w) ? 'bad' : MAYBE.has(w) || /^(w..|c[eiy].|k[aou].|..[^bdgmnpt])$/.test(w) ? 'maybe' : 'non');
  /* Ollie only says "that is not a real word" when it is certain: a plain consonant-vowel-consonant word that is on none of the lists above (the list of
     real ones is complete for that shape), or three tiles with no vowel at all. */
  const isV = x => VOW.includes(x);
  const cvc = res => res.length === 3 && res.every(x => x.length === 1) && !isV(res[0]) && isV(res[1]) && !isV(res[2]);
  const madeUp = res => kind(J(res)) === 'non' && (cvc(res) || (res.length === 3 && !/[aeiouy]/.test(J(res))));

  const cache = {};
  function repEdges(name, words, ok) {
    if (cache[name]) return cache[name];
    const out = [];
    for (const a of words) for (const b of words) {
      if (a === b || a.length !== b.length) continue;
      let d = -1, n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { n++; d = i; }
      if (n === 1 && J(a) !== J(b) && !twin(a[d], b[d]) && ok(a[d], b[d], d, a)) out.push({ type: 'replace', from: a, to: b, i: d, unit: b[d] });   // meet -> meat sounds the same: not a step
    }
    return (cache[name] = out);
  }
  const inSet = (s, a, b) => s.includes(a) || s.includes(b);
  const multi = u => u.length > 1 && (DIGS.includes(u) || BLENDS.includes(u));
  const EDGES = {
    bfirst: () => cache.Bp || (cache.Bp = repEdges('B', WORDS.B, (a, b, i) => i === 0).filter(e => hasPic(J(e.from)) && hasPic(J(e.to)))),
    kfirst: () => repEdges('Kf', WORDS.K, (a, b, i, w) => i === 0), klast: () => repEdges('Kl', WORDS.K, (a, b, i, w) => i === w.length - 1 && i > 0), kmid: () => repEdges('Km', WORDS.K, (a, b, i, w) => i === 1),
    digraph: () => repEdges('dg', WORDS.DIG, (a, b) => multi(a) || multi(b)),
    teams: () => repEdges('tm', WORDS.TEAMS, (a, b) => inSet(TEAMT, a, b)),
    rcon: () => repEdges('rc', WORDS.RCON, (a, b) => inSet(RCT, a, b)),
    multisyl: () => repEdges('ms', WORDS.COMP, () => true),
  };
  const once = (name, f) => () => cache[name] || (cache[name] = f());
  const INS = {
    silente: once('se', () => D.SILENTE.map(([a, e]) => ({ type: 'insert', from: U(a), to: U(a).concat([e]), at: 1, unit: e }))),
    endings: once('en', () => D.ENDINGS.map(([b, s]) => ({ type: 'insert', from: [b], to: [b, s], at: 1, unit: s }))),
    prefix: once('pf', () => D.PREFIX.map(([b, a]) => ({ type: 'insert', from: [b], to: [a, b], at: 0, unit: a }))),
    suffix: once('sf', () => D.SUFFIX.map(([b, a]) => ({ type: 'insert', from: [b], to: [b, a], at: 1, unit: a }))),
    affix: once('ax', () => D.AFFIX.map(([b, a, p]) => ({ type: 'insert', from: [b], to: p ? [b, a] : [a, b], at: p, unit: a, aff: a, base: b }))),
  };
  /* A letter added at the FRONT (lip -> slip, top -> stop). Mixed into the silent-e and endings steps so "the end" is not always the place. */
  const frontC = once('fc', () => WORDS.DIG.filter(w => BLENDS.includes(w[0]) && REAL.has(w[0][1] + J(w.slice(1)))).map(w => { const from = [w[0][1]].concat(w.slice(1)); return { type: 'insert', from, to: [w[0][0]].concat(from), at: 0, unit: w[0][0] }; }));
  /* About one step in four puts the tile at the other end, so the gap has to be chosen by listening (prefix <-> suffix, ending <-> front letter). */
  const CONTRAST = { silente: frontC, endings: frontC, prefix: () => INS.suffix(), suffix: () => INS.prefix() };

  /* One round's memory, kept on the kit's round object: the chain so far, the words she has built, and when she last read aloud. */
  const state = c => { const r = (c && c.round) || {}; return (r.wb = r.wb || { built: [], sayAt: -9, read: 0, edge: null }); };
  const ekey = e => J(e.from) + '>' + J(e.to);
  function pickEdge(sk, edges, c, s) {
    const last = s.edge && s.edge.sk === sk ? s.edge : null, made = s.built.map(b => b.w);
    const fresh = e => !c.recent.includes(ekey(e)) && !made.includes(J(e.to));
    let pool = last ? edges.filter(e => J(e.from) === last.to && J(e.to) !== last.from && fresh(e)) : [];   // WB-006: carry on from the word just made
    if (!pool.length || c.rnd(10) > 7) { pool = edges.filter(fresh); if (!pool.length) pool = edges; }
    const e = c.pick(pool); s.edge = { sk, from: J(e.from), to: J(e.to) }; return e;
  }
  const shuf = (c, a) => c.shuffle(a.slice());
  const apply = (units, e, u) => e.type === 'insert' ? (e.at === 0 ? [u].concat(units) : units.concat([u])) : units.map((x, i) => (i === e.i ? u : x));
  /* The letter bank (WB-004): the right tile plus wrong ones. A wrong tile never repeats the start word, never sounds like another tile in the bank,
     never makes a rude word, and makes either one of our own words or a plainly made-up one when it can.
     Beginner and Kindergarten consonants: while a skill is new (fewer than 20 answers) or the round has been eased, the wrong tiles are continuants
     (f, l, m, n, r, s...), which are easiest to hear apart. After that one wrong tile is the look-alike stop on purpose (b/p, d/t, g/c). */
  function bank(c, sk, e, n, early) {
    const u = e.unit, rep = e.type === 'replace', fromU = rep ? e.from[e.i] : null, out = [u];
    const first = rep ? e.i === 0 : e.at === 0, last = rep ? e.i === e.from.length - 1 && e.i > 0 : e.at !== 0;
    const nxt = first ? (rep ? e.from[1] || '' : e.from[0]) : '';
    const ok = (x, loose) => {
      if (x === fromU || out.some(y => y === x || twin(x, y))) return false;
      if (x === 'c' && (!first || /^[eiy]/.test(nxt))) return false;   // "c" before e or i is soft, and a lone c does not end a word
      if (x === 'k' && (!first || !/^[ei]/.test(nxt))) return false;   // "kat" would sound like a real word
      const k = kind(J(apply(e.from, e, x))); return k !== 'bad' && (loose || k !== 'maybe');
    };
    const add = (pool, k) => { for (const loose of [false, true]) for (const x of shuf(c, pool)) { if (out.length >= n || k <= 0) return; if (ok(x, loose)) { out.push(x); k--; } } };
    const letters = last ? FINALS : ONSETS;
    switch (sk) {
      case 'bfirst': case 'kfirst': case 'klast':
        if (early) add(letters.filter(x => CONT.includes(x)), n);
        else { add(LOOK[u] || [], 1); if (out.length === 1) add(STOPS, 1); }
        add(letters, n); break;
      case 'kmid': add(VOW, n); break;
      case 'digraph': add(DIGS.includes(u) || DIGS.includes(fromU) || last ? DIGS : BLENDS, 2); add(letters.concat(DIGS), n); break;
      case 'silente': if (u === 'e') { add(['a', 'i', 'o', 'u'], 3); add(['d', 't', 'n', 'l', 'r', 'm', 'p'], n); } else { add(['e'], 1); add(VOW, 2); add(ONSETS, n); } break;
      case 'endings': if (first) { add(['s', 'ed', 'ing'], 2); add(ONSETS, n); } else add(['s', 'ed', 'ing', 'er', 'ful', 'less', 'un', 're'], n); break;
      case 'teams': add(TEAMT, 3); add(VOW, 2); add(TEAMT.concat(VOW), n); break;
      case 'rcon': add(RCT, 3); add(VOW, 2); add(RCT.concat(VOW), n); break;
      case 'prefix': case 'suffix': case 'affix': add(['un', 're', 'ful', 'less', 'ing', 'ed', 'er'], n); break;
      case 'multisyl': { const col = WORDS.COMP.map(w => w[e.i]).filter(x => x !== u && !e.from.includes(x)); add(Array.from(new Set(col)), n); break; }
    }
    return shuf(c, out);
  }
  const SIZE = { B: 3, K: 5, 1: 6, 2: 7, 3: 8 };
  /* the new word is never printed, so it is heard even in reading mode (hear: true, js/audio.js); "Change cat to" is read on screen */
  const toW = e => Object.assign(wp(J(e.to)), { hear: true });
  const clue = e => [P('wb_change', 'Change'), wp(J(e.from)), P('wb_to', 'to'), toW(e)];
  const MEAN = { un: b => [[P('wb_not', 'not'), wp(b)], [wp(b)], 'not ' + b, b], re: b => [[wp(b), wp('again')], [P('wb_not', 'not'), wp(b)], b + ' again', 'not ' + b], less: b => [[P('wb_without', 'without'), wp(b)], [P('wb_fullof', 'full of'), wp(b)], 'without ' + b, 'full of ' + b], ful: b => [[P('wb_fullof', 'full of'), wp(b)], [P('wb_without', 'without'), wp(b)], 'full of ' + b, 'without ' + b] };
  const selId = e => e.type === 'insert' ? 'g' + e.at : 's' + e.i;
  const tid = u => 't:' + u;

  /* ---------- sounds: only recorded phoneme clips, never a made-up sound line ---------- */
  const NOSEG = new Set(['bear', 'pear', 'foot']);   // the vowel team does not make its usual sound in these
  const LONGV = { a: 'ph_ay', i: 'ph_ie', o: 'ph_oh', u: 'ph_yoo' };
  const usnd = u => TILESND[u] ? [P(TILESND[u], u)] : u.length === 1 ? (A()[letterClip(u).k] ? [letterClip(u)] : null) : BLENDS.includes(u) ? u.split('').map(letterClip) : null;
  /* a word sound by sound (h, a, t); null when one of its tiles has no true clip */
  function segs(units) {
    const n = units.length; if (n < 2 || NOSEG.has(J(units))) return null;
    const magic = n >= 4 && units[n - 1] === 'e' && LONGV[units[n - 3]] && units[n - 2].length === 1 && !VOW.includes(units[n - 2]);   // m-a-d-e: long a, silent e
    const out = [];
    for (let i = 0; i < n; i++) {
      if (magic && i === n - 1) break;
      if (magic && i === n - 3) { out.push(P(LONGV[units[i]], units[i])); continue; }
      const p = usnd(units[i]); if (!p) return null; out.push(...p);
    }
    return out;
  }
  /* a longer word part by part (jump, ed / rain, coat) */
  const chunks = units => (units.length > 1 && units.every(u => TILESND[u] || (u.length === 1 && usnd(u)) || REAL.has(u)) ? units.map(u => (TILESND[u] ? P(TILESND[u], u) : u.length === 1 ? letterClip(u) : wp(u))) : null);
  /* WB-019 step 1: the target slowly, sound by sound when the clips exist, then whole */
  const slow = e => (segs(e.to) || chunks(e.to) || []).concat([toW(e)]);
  /* step 2 once the place is known: "hat starts with h" / "dogs ends with s". The sound, not the tile. */
  function soundClue(e, sk) {
    if (sk === 'kmid' || (sk === 'silente' && e.unit === 'e')) return null;
    const first = e.type === 'insert' ? e.at === 0 : e.i === 0, last = e.type === 'insert' ? e.at !== 0 : e.i === e.to.length - 1;
    if (!first && !last) return null;
    const s = usnd(e.unit) || (REAL.has(e.unit) ? [wp(e.unit)] : null); if (!s) return null;
    return [wp(J(e.to)), first ? P('fb_starts', 'starts with') : P('fb_ends', 'ends with')].concat(s);
  }
  const RIME = { bear: 'air', pear: 'air' };
  /* reading clue (WB-017): first sound + rime ("h ... it ends with at") when both clips exist, else sound by sound */
  function readClue(b) {
    const on = usnd(b.u[0]), rime = RIME[b.w] || b.u.slice(1).join('');
    if (on && b.u.length > 1 && A()['rt_end_' + rime]) return on.concat([P('rt_end_' + rime, `It ends with... ${rime}.`)]);
    return segs(b.u) || chunks(b.u);
  }

  /* ---------- drawing ---------- */
  const q = id => document.querySelector(`[data-act="k-card"][data-id="${id}"]`);
  const HEAR = `<button type="button" class="wb-hear" data-act="wb-hear" aria-label="Hear the word">${SPK}</button>`;
  function slotsHTML(it, units, mark) {
    const parts = [];
    const slot = (u, id, cls) => `<div class="wb-slot ${cls || ''} ${!mark && it.sel === id ? 'sel' : ''} ${!mark && it.here === id ? 'wb-here' : ''}" data-act="k-card" data-id="${id}" role="button" tabindex="0" aria-label="${id[0] === 'g' ? 'empty place' : 'tile ' + u}"><span class="word">${u}</span></div>`;
    const gaps = it.e.type === 'insert' && !mark && !it.built;   // the two "+" places go away once the word is built
    if (gaps) parts.push(slot('+', 'g0', 'gap'));
    units.forEach((u, i) => parts.push(slot(u, 's' + i, mark && mark.at.includes(i) ? mark.cls : it.built ? 'done' : '')));
    if (gaps) parts.push(slot('+', 'g1', 'gap'));
    const long = units.join('').length > 6 || units.length > 4;
    return `<div class="wb-slots ${long ? 'wb-longw' : ''} ${units.length >= 4 ? 'wb-many' : ''}">${parts.join('')}</div>`;
  }
  /* The word row. While her wrong word is on show it sits next to the picture of the word she was asked for (never that word in print). */
  const rowHTML = (it, units, mark) => slotsHTML(it, units, mark) + (mark && mark.cls === 'bad' && it.toPic ? `<span class="wb-ne" aria-hidden="true">&ne;</span><span class="wb-tp" aria-hidden="true">${it.toPic}</span>` : HEAR);
  const tileHTML = c => `<div class="card wb-tile ${c.id === 'm_ok' || c.id === 'm_no' ? 'wb-mean' : ''}" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${c.label}"><span class="pic"><span class="word ${c.label.length > 5 ? 'wb-w5' : c.label.length > 3 ? 'wb-w4' : ''}">${c.label}</span></span>${c.hear ? `<button type="button" class="hear" data-act="k-hear" data-id="${c.id}" aria-label="Hear ${c.label}">${SPK}</button>` : ''}</div>`;
  function repaint(it, units, mark) { const s = document.querySelector('.wb-slotwrap'); if (s) s.innerHTML = rowHTML(it, units || it.cur, mark); }
  const paintSel = it => document.querySelectorAll('.wb-slot').forEach(x => { x.classList.toggle('sel', x.dataset.id === it.sel); x.classList.toggle('wb-here', x.dataset.id === it.here); });
  /* what she just made stays on screen while Ollie talks about it, then the row goes back to the word she is working on */
  function show(it, res, at, cls, api) {
    it.shown = true; repaint(it, res, { at, cls });
    clearTimeout(it.shownT); it.shownT = setTimeout(() => { if (it.shown && api.K && api.K.item === it && !api.K.lock) revert(it); }, 6000);
  }
  function revert(it) { if (!it.shown) return false; it.shown = false; clearTimeout(it.shownT); repaint(it); return true; }
  function boardHTML(it) {
    if (it.homo) return `<div class="cards">${it.cards.map(c => LG.kit.api.cardHTML(c)).join('')}</div>`;
    const pic = it.fromPic ? `<div class="wb-fpic" aria-hidden="true">${it.fromPic}</div>` : '';
    return `<div class="wb-board">${pic}<div class="wb-slotwrap">${rowHTML(it, it.cur)}</div>${it.free ? '<div class="wb-found" id="wb-found"></div>' : ''}<div class="cards wb-tiles">${it.cards.map(tileHTML).join('')}</div></div>`;
  }
  const remember = (api, w, u) => { const r = api.K; if (r) (r.wb = r.wb || { built: [], sayAt: -9, read: 0, edge: null }).built.push({ w, u: u.slice() }); };
  const NOTWORD = P('new_wb_notword', 'Hmm, that is not a real word.'), SPOT = P('new_wb_spot', 'Look! The change is right here.');
  /* her made-up word, said back sound by sound from the phoneme clips (three single letters only), then "that is not a real word" */
  const nonParts = res => { const sg = cvc(res) ? segs(res) : null; return (sg ? [P('wb_made', 'You made')].concat(sg) : []).concat([NOTWORD]); };

  /* ---------- one step of a chain ---------- */
  function mk(e, sk, skill, c, lv) {
    const to = J(e.to), from = J(e.from), pre = lv === 'B', ins = e.type === 'insert';
    const answered = (c.history || []).filter(i => i.s === 'wb:' + skill && i.ok).length;
    const n = Math.max(3, SIZE[lv] - (c.easy && !pre ? 1 : 0));
    const cards = bank(c, sk, e, n, !!c.easy || answered < 20).map(u => ({ id: tid(u), label: u, hear: tileParts(u), ok: u === e.unit }));
    const toPic = hasPic(to) ? safePic(to) : '';
    const it = {
      key: from + '>' + to, e, sk, skill, lv, cur: e.from.slice(), cards, sel: pre ? selId(e) : null, stage: pre ? 'tile' : 'slot', fin: false, built: false, shown: false, here: null, flip: c.rnd(2) === 1,
      cls: 'wb wb-r' + (ins ? ' wb-ins' : ''),
      /* The word to make is spoken, never printed, until she has built it: the bubble says what to do and the chip shows the start word and, when there is one, the picture. */
      caption: ins ? 'Add a tile to make the new word. Listen!' : 'Change the word. Listen!', prompt: clue(e), promptShort: clue(e),
      target: `<span class="wb-clue"><b>${from}</b><i>&rarr;</i>${toPic ? `<span class="wb-tp">${toPic}</span>` : '<b class="wb-q">?</b>'}</span>`,
      fromPic: hasPic(from) ? `<span class="wb-fp">${safePic(from)}</span>` : '', toPic,
      get answer() { return it.stage === 'mean' ? 'm_ok' : tid(e.unit); },
      /* WB-019. 1: the new word slowly, sound by sound. 2: the place that changes lights up; when the place is already chosen, a clue about the sound
         and one wrong tile goes away. 3: the right tile, with its sound. */
      get hint1() { return it.stage === 'mean' ? it.prompt : slow(e); },
      get hint1Caption() { return it.stage === 'mean' ? it.caption : 'Listen to the new word, slowly.'; },
      get hint2() { return it.stage === 'mean' ? null : it.stage === 'slot' ? [SPOT].concat(clue(e)) : soundClue(e, sk); },
      get hint2Drop() { return it.stage === 'tile'; },
      get hint2Caption() {
        if (it.stage === 'mean') return it.caption;
        if (it.stage === 'slot') return ins ? 'Look where the new tile goes.' : 'Look at the tile that changes.';
        return !soundClue(e, sk) ? 'Listen to the new word again.' : (ins ? e.at === 0 : e.i === 0) ? 'Listen to how the new word starts.' : 'Listen to how the new word ends.';
      },
      get hint3() { return it.stage === 'mean' ? it.mean[0] : sk === 'silente' && e.unit === 'e' ? [] : tileParts(e.unit); },
      hint3Caption: 'This is the one!',
    };
    it.demoEl = () => q(it.sel || selId(e));
    it.hintEl = () => {   // only used for step 3: the place is chosen for her, and the right tile glows
      if (it.stage === 'mean') return q('m_ok');
      if (!it.sel) { it.sel = selId(e); it.stage = 'tile'; paintSel(it); }
      return q(tid(e.unit));
    };
    it.onHint = n => { revert(it); if (it.stage !== 'mean' && n === 2) { it.here = selId(e); paintSel(it); } };
    it.extraKeys = ['wb_made', 'wb_real', 'wb_notit', 'wb_stays', 'wb_where', 'wb_nowtap', 'wb_pick', 'fb_yes', 'fb_starts', 'fb_ends', 'wb_does', 'wb_mean', 'wb_or', 'wb_not', 'wb_without', 'wb_fullof', NOTWORD.k, SPOT.k]
      .concat(cards.flatMap(x => x.hear.map(h => h.k)), clue(e).map(h => h.k), slow(e).map(h => h.k));
    it.solve = () => { const s = []; if (!it.sel) s.push(`[data-act="k-card"][data-id="${selId(e)}"]`); s.push(`[data-act="k-card"][data-id="${tid(e.unit)}"]`); if (e.aff && lv === '3') s.push('[data-act="k-card"][data-id="m_ok"]'); return s; };
    it.solveWrong = () => { const bad = ins ? ['g' + (1 - e.at)] : pre ? [] : it.cur.map((_, i) => 's' + i).filter(x => x !== selId(e)); return bad.length ? [`[data-act="k-card"][data-id="${bad[0]}"]`] : null; };
    it.tap = (id, api) => stepTap(it, id, api);
    return it;
  }
  function stepTap(it, id, api) {
    const e = it.e, el = api.el(id), ins = e.type === 'insert', isSlot = id[0] === 's' || id[0] === 'g';
    const arm = ok => { if (ok) api.armIdle(); };
    const was = revert(it);   // her last wrong word was still on show: the row is back to normal now
    if (it.stage === 'mean') {
      if (id === 'm_ok') { it.fin = true; return api.right(el, { caption: `Yes! ${J(e.to)} means ${it.mean[2]}.`, parts: [P('fb_yes', 'Yes!')].concat(it.mean[0]) }); }
      if (id === 'm_no') return api.wrong(el, { caption: 'Think about what the new word means.', parts: [P('wb_notit', "Not quite. Let's try again.")] });
      if (isSlot) { api.sfx('pop'); return api.say([wp(J(e.to))]).then(arm); }   // a tap on the finished word reads it; it is not an answer
      return api.armIdle();
    }
    if (isSlot) {
      if (was || it.built) return api.armIdle();
      if (id === selId(e)) {
        it.sel = id; it.stage = 'tile'; api.sfx('pop'); paintSel(it);
        api.setCap('Now pick the new tile.'); return api.say([P('wb_nowtap', 'Now pick the new tile.')], { instr: true }).then(arm);
      }
      /* Beginner never has to choose the place, so a tap on another tile there is only told "that one stays", not scored. */
      if (it.lv === 'B') { api.sfx('pop'); api.setCap('That one stays the same.'); return api.say([P('wb_stays', 'That one stays the same.')]).then(arm); }
      return api.wrong(el, ins ? { caption: 'Where does the new tile go? Listen again.', parts: [P('wb_where', 'Think about where it goes.')].concat(clue(e)) } : { caption: 'That one stays the same. Listen again.', parts: [P('wb_stays', 'That one stays the same.')].concat(clue(e)) });
    }
    if (id.slice(0, 2) !== 't:' || (el && el.classList.contains('gone'))) return api.armIdle();
    const u = id.slice(2);
    if (!it.sel) { api.setCap('First choose the tile to change.'); api.say([P('wb_pick', 'Tap the tile you want to change.')], { instr: true }).then(arm); document.querySelectorAll('.wb-slot').forEach(x => { x.classList.remove('idle-pulse'); void x.offsetWidth; x.classList.add('idle-pulse'); }); return; }
    const res = apply(it.cur, e, u), word = J(res);
    if (u === e.unit) {
      const mean = !!(e.aff && it.lv === '3');
      it.cur = res; it.sel = null; it.here = null; it.built = true; it.fin = !mean; repaint(it);
      const sl = document.querySelector('.wb-slots'); if (sl) { sl.classList.remove('pop'); void sl.offsetWidth; sl.classList.add('pop'); }
      if (el) el.classList.add('used');
      remember(api, word, res);
      if (mean) {   // WB-015: a short meaning check on the word she has just built; the right option's side is random
        it.stage = 'mean'; const m = MEAN[e.aff](e.base);
        const okc = { id: 'm_ok', label: m[2], hear: m[0], ok: true }, noc = { id: 'm_no', label: m[3], hear: m[1] };
        it.mean = m; it.cards = it.flip ? [noc, okc] : [okc, noc];
        const t = document.querySelector('.wb-tiles'); if (t) t.innerHTML = it.cards.map(tileHTML).join('');
        const parts = [P('wb_does', 'Does'), wp(word), P('wb_mean', 'mean')].concat(it.cards[0].hear, [P('wb_or', 'or')], it.cards[1].hear);
        it.prompt = parts; it.promptShort = parts; it.caption = `Does ${word} mean "${it.cards[0].label}" or "${it.cards[1].label}"?`;
        api.setCap(it.caption); api.sfx('pop'); return api.say(parts, { instr: true }).then(arm);
      }
      return api.right(el, { caption: `Yes! You made ${word}.`, parts: [P('fb_yes', 'Yes!'), P('wb_made', 'You made'), wp(word)] });
    }
    /* A wrong tile (WB-007, WB-018): her word stays on show beside the target picture. One of our words is named and praised as a word; a made-up word is
       said back in sounds and called "not a real word" (never handed to the device voice); anything we cannot judge gets a plain "not quite". Then the clue again. */
    const k = kind(word);
    show(it, res, [ins ? (e.at === 0 ? 0 : res.length - 1) : e.i], 'bad', api);
    const fb = k === 'real' ? { caption: `Your word is ${word}. That is a real word! Listen again.`, parts: [P('wb_made', 'You made'), wp(word), P('wb_real', "That's a real word!")] }
      : madeUp(res) ? { caption: `Your word is "${word}". That is a nonsense word. Listen again.`, parts: nonParts(res) }
        : { caption: 'Have another go. Listen again.', parts: [P('wb_notit', "Not quite. Let's try again.")] };
    fb.parts = fb.parts.concat(clue(e));
    api.wrong(el, fb, { pic: u });
  }

  /* ---------- free build (WB-009): change one tile to make new words; three new words finish the item ----------
     Every tile that helps is in the bank, a plainly made-up word is a miss (so trying every tile is no longer "first try"), and the two spare tiles
     only ever make made-up words. A word Ollie cannot judge (a real word that is not on the lists, or an odd shape) is passed over without a mark. */
  const FREEX = 'b d g m n p t'.split(' ');
  function freeItem(c) {
    const all = WORDS.K.concat(WORDS.DIG).filter(b => b.length === 3);
    const put = (w, i, x) => w.map((y, k) => (k === i ? x : y));
    const nbs = w => { const out = []; for (const b of all) { let d = -1, n = 0; for (let i = 0; i < 3; i++) if (b[i] !== w[i]) { n++; d = i; } if (n === 1 && !twin(b[d], w[d]) && !out.find(y => y.word === J(b))) out.push({ i: d, unit: b[d], word: J(b) }); } return out; };
    const fits = (w, tiles, x) => !tiles.includes(x) && !w.includes(x) && !tiles.concat(w).some(y => twin(x, y));
    const clean = (w, x) => [0, 1, 2].every(i => kind(J(put(w, i, x))) !== 'bad');
    let w, tiles, nb;
    const starts = shuf(c, WORDS.FREE), order = starts.filter(x => !c.recent.includes(J(x))).concat(starts);
    for (w of order) {
      tiles = [];
      for (const x of shuf(c, nbs(w))) { if (tiles.length >= 4) break; if (fits(w, tiles, x.unit) && clean(w, x.unit)) tiles.push(x.unit); }
      for (const quiet of [true, false]) for (const x of shuf(c, FREEX)) { if (tiles.length >= 6) break; if (fits(w, tiles, x) && clean(w, x) && (!quiet || [0, 1, 2].every(i => kind(J(put(w, i, x))) !== 'real'))) tiles.push(x); }
      nb = nbs(w).filter(x => tiles.includes(x.unit));
      if (nb.length >= 4 && tiles.length === 6) break;
    }
    const cards = shuf(c, tiles).map(u => ({ id: tid(u), label: u, hear: tileParts(u) }));
    nb = shuf(c, nb);
    const say = [P('wb_free', 'Make new words! Change one letter.')];
    const it = { key: J(w), e: { type: 'replace', from: w, to: w, i: nb[0].i, unit: nb[0].unit }, sk: 'free', skill: 'free', lv: '1', cur: w.slice(), cards, sel: null, stage: 'slot', fin: false, built: false, shown: false, here: null, free: true, found: [], nb, cls: 'wb wb-r wb-free',
      caption: `Make new words from ${J(w)}. Change one tile.`, prompt: say.concat([wp(J(w))]), promptShort: say,
      target: `<span class="wb-clue"><b>${J(w)}</b><i>+</i><b>?</b></span>`, fromPic: hasPic(J(w)) ? `<span class="wb-fp">${safePic(J(w))}</span>` : '', toPic: '',
      get answer() { return tid(next().unit); },
      get hint2() { return [SPOT].concat(say); }, hint2Caption: 'Try changing this tile.',
      get hint3() { return tileParts(next().unit); }, hint3Caption: 'This one makes a new word!' };
    const next = () => nb.find(x => !it.found.includes(x.word)) || nb[0];   // a word she has not found yet; its tile is always in the bank
    it.demoEl = () => q('s' + nb[0].i);
    it.hintEl = () => { const x = next(); it.sel = 's' + x.i; it.stage = 'tile'; paintSel(it); return q(tid(x.unit)); };
    it.onHint = n => { revert(it); if (n === 2) { it.here = 's' + next().i; paintSel(it); } };
    it.extraKeys = ['wb_found', 'wb_more', 'wb_real', 'wb_pick', 'fb_yes', 'wb_made', NOTWORD.k, SPOT.k].concat(cards.flatMap(x => x.hear.map(h => h.k)), nb.map(x => wp(x.word).k));
    it.solve = () => { const s = []; nb.slice(0, 3).forEach(x => { s.push(`[data-act="k-card"][data-id="s${x.i}"]`, `[data-act="k-card"][data-id="${tid(x.unit)}"]`); }); return s; };
    it.solveWrong = () => null;
    it.tap = (id, api) => {
      const was = revert(it);
      if (id[0] === 's') { if (was) return api.armIdle(); it.sel = id; it.here = null; it.stage = 'tile'; api.sfx('pop'); paintSel(it); return api.armIdle(); }
      if (id.slice(0, 2) !== 't:') return api.armIdle();
      const u = id.slice(2), el = api.el(id);
      if (!it.sel) { api.setCap('First choose the tile to change.'); return api.say([P('wb_pick', 'Tap the tile you want to change.')], { instr: true }).then(ok => { if (ok) api.armIdle(); }); }
      const i = +it.sel.slice(1), res = put(w, i, u), word = J(res), k = word === J(w) ? 'same' : madeUp(res) ? 'non' : kind(word) === 'real' ? 'real' : kind(word) === 'maybe' ? 'maybe' : 'odd';
      const back = ok => { if (api.K && api.K.item === it && !it.fin) { it.sel = null; it.here = null; if (!revert(it)) repaint(it); if (ok) api.armIdle(); } };
      const soft = (cap, parts) => { api.sfx('pop'); api.setCap(cap); api.say(parts).then(back); };   // not an answer: nothing is scored
      if (k === 'non') {
        show(it, res, [i], 'bad', api);
        return api.wrong(el, { caption: `Your word is "${word}". That is a nonsense word. Try another tile.`, parts: nonParts(res).concat([P('wb_more', 'Can you find another one?')]) }, { pic: u });
      }
      show(it, res, [i], k === 'real' ? 'done' : '', api);
      if (k !== 'real') return soft(k === 'maybe' ? 'That is a word too. Can you find another one?' : 'Try another tile.', (k === 'maybe' ? [P('wb_real', "That's a real word!")] : []).concat([P('wb_more', 'Can you find another one?')]));
      if (it.found.includes(word)) return soft('You made that one already. Find another one.', [P('wb_more', 'Can you find another one?')]);
      it.found.push(word); remember(api, word, res);
      const f = document.getElementById('wb-found'); if (f) f.innerHTML = it.found.map(x => `<b>${x}</b>`).join('');
      if (it.found.length >= 3) { it.fin = true; it.shown = false; return api.right(el, { caption: `Yes! You made ${it.found.join(', ')}.`, parts: [P('fb_yes', 'Yes!'), P('wb_made', 'You made')].concat(it.found.map(x => wp(x))) }); }
      soft(`${word}! A new word! Can you find another one?`, [P('wb_found', 'A new word!'), wp(word), P('wb_more', 'Can you find another one?')]);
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

  /* ---------- read it aloud (WB-017), only with a grown-up alongside ----------
     After a build she reads the word she made (from 1st grade the last two or three words of the chain); the grown-up taps the tick or "try again".
     "Try again" walks the ladder: the question slowly, then the first sound and the ending, then Ollie reads it and they say it together. */
  function readItem(lv, skill, s) {
    const many = lv !== 'B' && lv !== 'K' && s.built.length > 1, ws = s.built.slice(many ? -3 : -1), words = ws.map(b => b.w);
    const cl = ws.map(readClue), parts = cl.every(Boolean) ? cl.reduce((a, b) => a.concat(b), []) : null;
    return LG.kit.sayItem({
      key: 'read:' + words.join('+'), skill, cls: 'wb-say', target: '',
      caption: many ? 'Read the words you made.' : 'Read the word you made.',
      prompt: [many ? P('new_wb_readall', 'Read the words you made.') : P('new_wb_read', 'Read the word you made.')],
      stim: `<div class="say-stim wb-read ${many ? 'wb-readn' : ''}">${words.map(w => `<span class="wb-rw">${w}</span>`).join('')}</div>`,
      ask: many ? 'Grown-up: was every word read aloud correctly?' : 'Grown-up: was the word read aloud correctly?',
      clue: parts ? { caption: 'Listen to the sounds. Now read it.', parts } : undefined,
      model: { caption: words.join(', ') + '. Say it with me!', parts: words.map(w => wp(w)) },
      right: { caption: 'Yes! ' + words.join(', ') + '.', parts: [P('fb_yes', 'Yes!')].concat(words.map(w => wp(w))) },
      again: { caption: "Let's listen and try again.", parts: [P('wb_notit', "Not quite. Let's try again.")] },
      extra: { read: words.join('+') },
    });
  }

  /* Skills. Beginner has its own skill ("bfirst"); Kindergarten keeps "first", "last", "middle".
     Before December 2026 Beginner steps were logged as wb:first, the Kindergarten skill, and Beginner had no skill list, so Beginner could never be
     mastered while its answers quietly mastered Kindergarten's first-letter skill. relabel() moves those old Beginner records (level B, wb:first) to
     wb:bfirst once: they now count for Beginner and no longer for Kindergarten. Kindergarten records and parent overrides are not touched. */
  const LEVEL_SKILLS = {
    B: [{ id: 'bfirst', label: 'Change the first letter (picture words)' }],
    K: [{ id: 'first', label: 'Change the first letter' }, { id: 'last', label: 'Change the last letter' }, { id: 'middle', label: 'Change the middle vowel' }],
    1: [{ id: 'digraph', label: 'Digraphs and blends (ch, sh, th, bl, st...)' }, { id: 'silente', label: 'Silent e (kit to kite)' }, { id: 'endings', label: 'Endings (-s, -ed, -ing)' }, { id: 'free', label: 'Free build: make new words' }],
    2: [{ id: 'teams', label: 'Vowel teams (ai, ee, oa...)' }, { id: 'rcon', label: 'R-controlled vowels (ar, or, er...)' }, { id: 'prefix', label: 'Prefixes un- and re-' }, { id: 'suffix', label: 'Suffixes -ful and -less' }],
    3: [{ id: 'multisyl', label: 'Two- and three-syllable words' }, { id: 'affix', label: 'Prefix and suffix meanings' }, { id: 'homophone', label: 'Homophones with sentence clues' }],
  };
  function relabel() {
    const S = LG.store; if (!S || !S.db || !S.db.items) return 0;
    let n = 0; S.db.items.forEach(i => { if (i.g === 'wb' && i.l === 'B' && i.s === 'wb:first') { i.s = 'wb:bfirst'; n++; } });
    if (n) S.save(); return n;
  }
  try { relabel(); } catch (e) {}
  LG.kit.register({
    id: 'wb', total: lv => (lv === 'B' || lv === 'K' ? 5 : 6), skills: LEVEL_SKILLS, relabel,
    how: lv => (lv === 'B' || lv === 'K' ? [P('wb_how_a', 'Change one letter to make a new word. Tap the tile, then pick the new letter.')] : [P('wb_how_b', 'Change the word. Tap the tile that changes, then pick its new tile.')]),
    round() { relabel(); },   // also catches records that arrived later (a restored backup, another tab)
    make(lv, c) {
      const s = state(c), list = LEVEL_SKILLS[lv] || LEVEL_SKILLS.K;
      const skill = list.find(x => x.id === c.skill) ? c.skill : list[0].id;
      /* About one question in three with a grown-up alongside, never two in a row, never the first question, and only for a word she has just built. */
      if (c.adult && c.idx > 0 && s.built.length > s.read && s.sayAt < c.idx - 1 && c.rnd(2) === 0) { s.sayAt = c.idx; s.read = s.built.length; return readItem(lv, skill, s); }
      if (skill === 'free') return freeItem(c);
      if (skill === 'homophone') return homoItem(c);
      const sk = lv === 'B' ? 'bfirst' : lv === 'K' ? { first: 'kfirst', last: 'klast', middle: 'kmid' }[skill] : skill;
      const other = CONTRAST[sk] && c.rnd(4) === 0;
      const e = pickEdge(other ? sk + '~' : sk, other ? CONTRAST[sk]() : (INS[sk] || EDGES[sk])(), c, s);
      return mk(e, sk, skill, c, lv);
    },
    board(it) { return boardHTML(it); },
    /* The speaker beside the word row (wb-hear): says the word that is on the tiles now, sound by sound first at Beginner and Kindergarten (WB-005).
       It is free: it is the start word, not the answer, and it does not touch the hint ladder. */
    hearParts(it) { const w = J(it.cur), sg = it.lv === 'B' || it.lv === 'K' ? segs(it.cur) : null; return (sg || []).concat([wp(w)]); },
    act(act, t, api) {
      if (act !== 'wb-hear') return; const K = api.K, it = K && K.item; if (!it || !it.cur || it.shown || K.lock || K.done) return;
      api.clearIdle(); api.sfx('pop'); api.say(this.hearParts(it)).then(ok => { if (ok) api.armIdle(); });
    },
    check(it, lv) {
      if (it.say) return '';
      if (it.homo) { if (it.cards.length !== 2 || it.cards.filter(c => c.ok).length !== 1) return 'homo cards'; return ''; }
      if (it.free) { if (it.nb.length < 4) return 'free needs 4 words she can reach'; if (it.cards.length !== 6) return 'free bank'; if (it.nb.some(x => !it.cards.find(c => c.id === tid(x.unit)))) return 'free: hinted tile not in bank'; return ''; }
      const e = it.e; if (!same(apply(e.from, e, e.unit), e.to)) return 'step does not produce target';
      const n = it.cards.length, lo = { B: 3, K: 3, 1: 4, 2: 5, 3: 5 }[lv], hi = { B: 3, K: 6, 1: 7, 2: 8, 3: 10 }[lv];
      if (n < lo || n > hi) return `bank size ${n}`;
      if (new Set(it.cards.map(c => c.id)).size !== n) return 'dup tiles';
      if (it.cards.filter(c => c.ok).length !== 1 || !it.cards.find(c => c.ok && c.id === tid(e.unit))) return 'missing tile';
      if (it.cards.some(a => it.cards.some(b => twin(a.label, b.label)))) return 'two tiles with the same sound';
      if (lv === 'B' && !(hasPic(J(e.from)) && hasPic(J(e.to)))) return 'B needs pictures';
      if (!/^[a-z]+(\?)?$/.test(it.target.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>|&rarr;/g, '')) || it.target.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>|&rarr;|\?/g, '') !== J(e.from) || !/^(Change the word|Add a tile to make the new word)\. Listen!$/.test(it.caption)) return 'target word is printed';
      if (e.type === 'replace' && e.from.length !== e.to.length) return 'length';
      if (e.type === 'replace' && e.from.filter((x, i) => x !== e.to[i]).length !== 1) return 'more than one tile changes';
      return '';
    },
    t: { kind, madeUp, segs, twin, REAL, MAYBE, BAD, EDGES, INS, CONTRAST, apply, readClue },   // for tools/t-wb.js
  });
})(window.LG = window.LG || {});

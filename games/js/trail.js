/* Ollie's Adventure Map: seven trails, each a path of short lessons. The map opens on a painted picture of all seven places.
   Math: Little Steps (24 steps, Beginner and Kindergarten) and Math Trail (36 weeks, 1st grade), each in four lands.
   The other trails (Feelings & Friends so far; Words & Letters, Discover the World, Art & Music and Healthy & Safe to come) are
   defined in js/map/*.js with their own questions (js/aq.js) and painted pictures (img/map/), never another game's rounds.
   Every step is a short lesson built the same way:
     - Ollie explains one idea with a picture (the lesson card);
     - then two to four short practice rounds, in the order objects -> pictures -> numbers (things to count, then ten frames,
       number bonds and bar models, then the plain number or number line), each one a round of an existing game at a set skill;
     - the step gets 1 to 3 stars from the answers found on the first try. The next stone opens at 2 stars (mastery first);
       with 1 star Ollie asks to practise the step again. A grown-up can open every stone (grown-up area).
   Practice rounds are ordinary game rounds: they count toward each game's mastery and show in the reports.
   Progress lives on the player: p.trail = { ls: { stepNo: stars }, mt: {...}, tab, open }. */
(function (LG) {
  const { art, store: S, audio: AU } = LG;
  const $app = document.getElementById('app'), $ov = document.getElementById('overlay');
  const M = () => LG.art.more, mk = (s, vb, cl) => LG.art.mk(s, vb, cl), INK = '#3b2f63';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const star = c => art.star(c);
  const say = (parts, o) => AU.say(parts, o);
  const sfx = n => AU.sfx(n, !S.current() || S.current().settings.sfx);
  const UI = () => LG.kit.api.UI;

  /* ---------- lesson pictures ---------- */
  const COL = ['#ff5a5f', '#4d96ff', '#3fc46a', '#ffb020', '#b79bff', '#ff9f43'];
  const T = (x, y, s, fs = 20, fill = INK, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs}" font-weight="${w}" fill="${fill}" font-family="Kid Reader,sans-serif">${s}</text>`;
  const V = {
    counters: n => mk(Array.from({ length: n }, (_, i) => `<circle cx="${22 + i * 40}" cy="30" r="15" fill="${COL[i % 6]}"/>${T(22 + i * 40, 70, i + 1, 16)}`).join(''), `0 0 ${n * 40 + 4} 80`),
    frame: n => M().frame(10, n),
    frames2: n => `<div class="tr-two">${M().frame(10, Math.min(n, 10))}${M().frame(10, Math.max(0, n - 10))}</div>`,
    line: (a, k, max = 10) => { const W = 22, x = i => 12 + i * W; let s = `<path d="M4 50H${x(max) + 8}" stroke-width="3"/>`; for (let i = 0; i <= max; i++) s += `<path d="M${x(i)} 44v12" stroke-width="2.4"/>${T(x(i), 76, i, 12)}`;
      if (k) { for (let j = 0; j < Math.abs(k); j++) { const f = a + Math.sign(k) * j, t = f + Math.sign(k); s += `<path d="M${x(f)} 42Q${(x(f) + x(t)) / 2} 14 ${x(t)} 42" fill="none" stroke="#ff5a5f" stroke-width="3"/>`; } s += `<circle cx="${x(a + k)}" cy="50" r="7" fill="#3fc46a"/>`; }
      return mk(s, `0 0 ${x(max) + 16} 84`); },
    nums: list => mk(list.map((n, i) => `<rect x="${i * 64 + 2}" y="2" width="58" height="62" rx="12" fill="${COL[i % 6]}"/>${T(i * 64 + 31, String(n).length > 2 ? 41 : 46, n, String(n).length > 2 ? 21 : 34, '#fff')}`).join(''), `0 0 ${list.length * 64 + 2} 66`),
    word: (n, w) => mk(`<rect x="2" y="2" width="70" height="70" rx="12" fill="#4d96ff"/>${T(37, 50, n, 38, '#fff')}${T(106, 46, '=', 30)}<rect x="132" y="2" width="130" height="70" rx="12" fill="#fff" stroke-width="3"/>${T(197, 48, w, 30)}`, '0 0 266 76'),
    bond: (w, a, b) => mk(`<path d="M80 44L40 96M80 44L120 96" stroke-width="4"/><circle cx="80" cy="36" r="30" fill="#ffd93d"/>${T(80, 46, w, 28)}<circle cx="40" cy="104" r="26" fill="#9be15d"/>${T(40, 114, a, 26)}<circle cx="120" cy="104" r="26" fill="#9be15d"/>${T(120, 114, b, 26)}`, '0 0 160 134'),
    bar: (a, b, q) => { const U = 22, w = a + b; return mk(`<path d="M2 30q0-10 10-10H${w * U / 2 - 8}q8 0 8-9q0 9 8 9H${w * U - 12}q10 0 10 10" fill="none" stroke-width="2.6"/>${T(w * U / 2, 8 + 0, q ? '?' : w, 16)}
      <rect x="0" y="34" width="${a * U}" height="34" rx="5" fill="#4d96ff"/>${T(a * U / 2, 58, a, 18, '#fff')}<rect x="${a * U}" y="34" width="${b * U}" height="34" rx="5" fill="#ff9f43"/>${T(a * U + b * U / 2, 58, b, 18, '#fff')}`, `-4 -6 ${w * U + 8} 78`); },
    barcmp: (a, b) => { const U = 22; return mk(`<rect x="0" y="4" width="${a * U}" height="30" rx="5" fill="#4d96ff"/>${T(a * U / 2, 26, a, 17, '#fff')}<rect x="0" y="44" width="${b * U}" height="30" rx="5" fill="#ff9f43"/>${T(b * U / 2, 66, b, 17, '#fff')}<path d="M${b * U + 2} 59H${a * U - 2}" stroke-dasharray="5 4" stroke-width="2.6"/>${T((a + b) * U / 2, 94, '?', 18)}`, `-4 0 ${a * U + 8} 100`); },
    compare: (a, b) => mk(`${Array.from({ length: a }, (_, i) => `<circle cx="${20 + i * 34}" cy="22" r="13" fill="#ff5a5f"/>`).join('')}${Array.from({ length: b }, (_, i) => `<circle cx="${20 + i * 34}" cy="62" r="13" fill="#4d96ff"/>`).join('')}`, `0 0 ${Math.max(a, b) * 34 + 8} 82`),
    spread: n => mk(`${Array.from({ length: n }, (_, i) => `<circle cx="${20 + i * 30}" cy="22" r="12" fill="#ff5a5f"/>`).join('')}${Array.from({ length: n }, (_, i) => `<circle cx="${20 + i * 52}" cy="62" r="12" fill="#4d96ff"/>`).join('')}`, `0 0 ${n * 52 + 4} 80`),
    order: () => mk(`<circle cx="30" cy="64" r="16" fill="#ff9f43"/><circle cx="90" cy="54" r="26" fill="#ff9f43"/><circle cx="170" cy="42" r="38" fill="#ff9f43"/>`, '0 0 214 84'),
    pattern: (seq) => mk(seq.map((s, i) => `<g transform="translate(${i * 48} 0) scale(.42)">${s === '?' ? `<rect x="10" y="10" width="80" height="80" rx="12" fill="#fff" stroke-dasharray="8 6" stroke-width="4"/>${T(50, 66, '?', 50)}` : { A: '<circle cx="50" cy="50" r="40" fill="#ff5a5f"/>', B: '<rect x="12" y="12" width="76" height="76" rx="6" fill="#4d96ff"/>', C: '<path d="M50 8L92 88H8z" fill="#3fc46a"/>' }[s]}</g>`).join(''), `0 0 ${seq.length * 48} 44`),
    shapes: () => mk(`<circle cx="30" cy="34" r="26" fill="#ff5a5f"/><rect x="70" y="8" width="52" height="52" rx="4" fill="#4d96ff"/><path d="M160 8L190 60H130z" fill="#3fc46a"/><rect x="204" y="16" width="80" height="40" rx="4" fill="#ffb020"/>`, '0 0 290 68'),
    sides: () => mk(`<path d="M60 10L110 96H10z" fill="#3fc46a"/>${[[60, 10], [110, 96], [10, 96]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#ffd93d" stroke-width="2.4"/>`).join('')}${T(160, 46, '3 sides', 18)}${T(160, 74, '3 corners', 18)}`, '0 0 220 106'),
    solid: () => mk(`<circle cx="36" cy="44" r="30" fill="#ff5a5f"/><ellipse cx="26" cy="32" rx="9" ry="6" fill="#fff" opacity=".5"/><path d="M86 30l26-16h34l-26 16z" fill="#ffd27a"/><path d="M146 14v40l-26 16V30z" fill="#e0a800"/><rect x="86" y="30" width="34" height="40" fill="#ffb020"/>`, '0 0 160 80'),
    where: () => mk(`<rect x="30" y="50" width="70" height="44" rx="4" fill="#c58b5a"/><path d="M30 50h70" stroke-width="3"/><circle cx="65" cy="30" r="16" fill="#ff5a5f"/><path d="M65 4v6M60 9l5 5 5-5" stroke-width="2.4"/>`, '0 0 130 100'),
    tens: n => { const t = Math.floor(n / 10), o = n % 10; let s = ''; for (let i = 0; i < t; i++) { s += `<rect x="${i * 22}" y="0" width="18" height="100" rx="3" fill="#4d96ff"/>`; for (let j = 1; j < 10; j++) s += `<path d="M${i * 22} ${j * 10}h18" stroke="#fff" stroke-width="1.2"/>`; }
      for (let j = 0; j < o; j++) s += `<rect x="${t * 22 + 10 + (j % 3) * 20}" y="${100 - 18 - Math.floor(j / 3) * 20}" width="17" height="17" rx="3" fill="#ff9f43"/>`; return mk(s + T(t * 22 + 40, 14, `${t} tens ${o} ones`, 12), `0 0 ${t * 22 + 80} 104`); },
    cubes: n => mk(`<rect x="0" y="6" width="${n * 30}" height="18" fill="#4d96ff"/><path d="M${n * 30} 6l14 9-14 9z" fill="#ffe0b8"/>${Array.from({ length: n }, (_, i) => `<rect x="${i * 30 + 1}" y="32" width="28" height="28" rx="4" fill="#ffd93d" stroke-width="2"/>${T(i * 30 + 15, 52, i + 1, 14)}`).join('')}`, `-2 0 ${n * 30 + 20} 64`),
    clock: (h, m) => M().clock(h, m),
    coins: () => mk([[1, '#d59b6a', 16], [5, '#c9cdd3', 21], [10, '#c9cdd3', 15], [25, '#c9cdd3', 24]].map(([v, c, r], i) => `<circle cx="${30 + i * 62}" cy="34" r="${r + 4}" fill="${c}" stroke-width="2.4"/>${T(30 + i * 62, 40, v + '¢', 15)}`).join(''), '0 0 250 70'),
    ruler: () => mk(`<rect x="0" y="6" width="${6 * 24}" height="16" fill="#ff5a5f"/><rect x="-6" y="30" width="${10 * 24 + 12}" height="34" rx="4" fill="#ffe9a8"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 24} 30v12" stroke-width="2"/>${T(i * 24, 58, i, 11)}`).join('')}<path d="M144 0v64" stroke="#ff5a5f" stroke-dasharray="4 4" stroke-width="2.4"/>`, '-10 -2 264 68'),
    graph: () => { const k = [['apple', 4], ['strawberry', 2], ['cookie', 5]]; return `<div class="tr-graph">${k.map(([p, n]) => `<div>${Array.from({ length: n }, () => mk(M().PIC[p]())).join('')}</div>`).join('')}</div>`; },
    halves: () => mk(`<circle cx="44" cy="44" r="40" fill="#ffd93d"/><path d="M44 4v80" stroke-width="3"/><path d="M44 4A40 40 0 0 1 44 84z" fill="#ff9f43"/><rect x="110" y="8" width="72" height="72" fill="#9be15d"/><path d="M146 8v72M110 44h72" stroke-width="3"/><rect x="110" y="8" width="36" height="36" fill="#3fc46a"/>`, '0 0 190 88'),
    compose: () => mk(`<path d="M10 50L50 10L90 50z" fill="#ff5a5f"/><rect x="18" y="50" width="64" height="44" fill="#4d96ff"/><rect x="40" y="66" width="20" height="28" fill="#ffd93d"/>`, '0 0 100 100'),
    review: () => mk(`${[0, 1, 2, 3].map(i => `<g transform="translate(${i * 56} ${i % 2 ? 6 : 0})">${art.star(['#ffd93d', '#ff8fc7', '#6aa9ff', '#9be15d'][i]).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`).join('')}`, '0 0 230 60'),
  };

  /* ---------- the trails ----------
     a step: [title, what Ollie says on the lesson card, picture, stops]; a stop: [game, level, skills, questions, kind]
     kind: c = objects (things to count and move), p = pictures (frames, bonds, bars, graphs), a = numbers (numerals, number line) */
  const LS_LANDS = [['Counting Corner', '#ffb020'], ['Compare Cove', '#2ec4b6'], ['Pattern Pond', '#4d96ff'], ['Shape Garden', '#3fc46a']];
  const LS = [
    ['Counting to 5', 'Touch each one and say one number for each. The last number you say tells how many!', () => V.counters(5), [['snk', 'B', ['c5'], 4, 'c'], ['mt', 'B', ['glance'], 3, 'p']]],
    ['Counting to 10', 'Ten fits in a ten frame. Five on the top, five on the bottom.', () => V.frame(7), [['snk', 'B', ['c10'], 4, 'c'], ['snk', 'K', ['match10'], 3, 'p']]],
    ['Counting to 20', 'After ten comes eleven, twelve, thirteen... all the way to twenty!', () => V.frames2(14), [['snk', 'K', ['c20'], 4, 'c'], ['nlr', 'K', ['between'], 3, 'a']]],
    ['Finding numbers', 'Every number has its own shape. Let\'s find them!', () => V.nums([3, 7, 5]), [['snk', 'B', ['match'], 3, 'c'], ['nn', 'B', ['find'], 4, 'a']]],
    ['Number and how many', 'The number tells how many. Five means five things.', () => V.frame(5), [['snk', 'B', ['match'], 4, 'c'], ['snk', 'K', ['match10'], 4, 'p']]],
    ['Number words', 'Numbers can be written as words too. 5 and five say the same thing.', () => V.word(5, 'five'), [['nn', 'K', ['words'], 6, 'a']]],
    ['More, fewer, same', 'Line them up, one across from one. Then you can see which group has more.', () => V.compare(5, 3), [['snk', 'B', ['more'], 4, 'c'], ['snk', 'K', ['more10'], 3, 'p']]],
    ['Still the same', 'Spread them out or push them close. Count them: the number stays the same!', () => V.spread(4), [['nn', 'K', ['same'], 6, 'p']]],
    ['Big, small, tall, short', 'Look closely. Which one is bigger? Which one is taller? Which one is longer?', () => V.order(), [['spy', 'B', ['size'], 6, 'c']]],
    ['Which number is more?', 'On the number line, numbers get bigger as you go along.', () => V.line(2, 5), [['nlr', 'K', ['bigger'], 6, 'a']]],
    ['Odd one out', 'Look at what is the same and what is different. Which one does not belong?', () => V.pattern(['A', 'A', 'B', 'A']), [['spy', 'B', ['sort'], 6, 'p']]],
    ['Before and after', 'Which number comes just before? Which number comes just after?', () => V.nums([6, '?', 8]), [['nlr', 'B', ['next'], 3, 'a'], ['nlr', 'K', ['between'], 4, 'a']]],
    ['Patterns: AB', 'A pattern repeats. Red, blue, red, blue. What comes next?', () => V.pattern(['A', 'B', 'A', 'B', '?']), [['spy', 'B', ['pattern'], 6, 'p']]],
    ['Patterns: ABC', 'Some patterns have three parts that repeat. Say it with me!', () => V.pattern(['A', 'B', 'C', 'A', 'B', '?']), [['spy', 'K', ['pattern2'], 6, 'p']]],
    ['Parts of 5', 'Two parts make a whole. Three and two make five.', () => V.bond(5, 3, 2), [['mt', 'B', ['m5'], 4, 'c'], ['mt', 'B', ['hide5'], 3, 'p']]],
    ['Parts of 10', 'Ten can be made in lots of ways. Six and four make ten.', () => V.bond(10, 6, 4), [['mt', 'B', ['m10'], 3, 'c'], ['mt', 'K', ['pairs10'], 4, 'p']]],
    ['Putting together', 'Put two groups together and count them all. That is adding!', () => V.bar(4, 3, true), [['snk', 'K', ['add10'], 4, 'c'], ['nlr', 'K', ['plus'], 3, 'a']]],
    ['Taking away', 'Take some away. How many are left? That is subtracting!', () => V.line(7, -3), [['snk', 'K', ['sub10'], 4, 'c'], ['nlr', 'K', ['minus'], 3, 'a']]],
    ['Four shapes', 'Circle, square, triangle, rectangle! Each shape has its own name.', () => V.shapes(), [['spy', 'B', ['name4'], 6, 'c']]],
    ['Same shape', 'A shape keeps its name when it is big or small, red or blue.', () => V.shapes(), [['spy', 'B', ['same'], 3, 'p'], ['spy', 'B', ['find'], 3, 'p']]],
    ['Sides and corners', 'Count the sides. Count the corners. A triangle has three of each.', () => V.sides(), [['spy', 'K', ['sides'], 6, 'p']]],
    ['Flat and solid', 'A ball is a sphere. A box is a cube. You can hold a solid shape in your hands.', () => V.solid(), [['spy', 'K', ['solid'], 6, 'c']]],
    ['Where is it?', 'Above, below, next to, inside. Where is the ball?', () => V.where(), [['spy', 'K', ['where'], 6, 'c']]],
    ['Big review', 'You know so much now! Let\'s play a little bit of everything.', () => V.review(), [['snk', 'K', ['c20'], 3, 'c'], ['mt', 'K', ['pairs10'], 3, 'p'], ['spy', 'K', ['sides'], 3, 'p'], ['nlr', 'K', ['plus'], 3, 'a']]],
  ];
  const MT_LANDS = [['Number Meadow', '#3fc46a'], ['Twenty Woods', '#2ec4b6'], ['Hundred Hills', '#b79bff'], ['Clock Tower Town', '#ff9f43']];
  const MTR = [
    ['Numbers to 10', 'A ten frame shows a number at a glance. Seven is five and two more.', () => V.frame(7), [['snk', 'K', ['match10'], 4, 'c'], ['nlr', 'K', ['bigger'], 4, 'a']]],
    ['Number bonds to 10', 'A number bond shows a whole and its two parts. Ten is seven and three.', () => V.bond(10, 7, 3), [['mt', 'K', ['apart'], 4, 'p'], ['mt', 'K', ['pairs10'], 4, 'p']]],
    ['Adding within 10', 'Adding puts the parts together to make the whole. Four and three make seven.', () => V.bar(4, 3, true), [['snk', 'K', ['add10'], 3, 'c'], ['nlr', 'K', ['plus'], 5, 'a']]],
    ['Subtracting within 10', 'Subtracting takes a part away from the whole. Seven take away three leaves four.', () => V.line(7, -3), [['snk', 'K', ['sub10'], 3, 'c'], ['nlr', 'K', ['minus'], 5, 'a']]],
    ['First, second, third', 'Order words tell the place: first, second, third... and last!', () => V.nums(['1st', '2nd', '3rd']), [['nlr', 'K', ['ordinal'], 6, 'a']]],
    ['What makes a shape', 'Sides and corners give a shape its name. Color and size do not.', () => V.sides(), [['spy', '1', ['attrs'], 6, 'p']]],
    ['Patterns', 'Find the part that repeats. Then you can tell what comes next.', () => V.pattern(['A', 'B', 'C', 'A', 'B', '?']), [['spy', 'K', ['pattern2'], 6, 'p']]],
    ['More and fewer', 'Match them one to one. The group with some left over has more.', () => V.compare(6, 4), [['snk', 'K', ['more10'], 3, 'c'], ['nlr', 'K', ['bigger'], 4, 'a']]],
    ['Review: Number Meadow', 'Let\'s practise bonds, adding and subtracting together.', () => V.review(), [['mt', 'K', ['pairs10'], 3, 'p'], ['nlr', 'K', ['plus'], 3, 'a'], ['nlr', 'K', ['minus'], 3, 'a']]],
    ['Teen numbers', 'Thirteen is ten and three more: a full ten frame and three.', () => V.tens(13), [['mt', 'K', ['teen'], 6, 'p']]],
    ['Numbers to 20', 'Count on past ten: eleven, twelve, thirteen... twenty!', () => V.line(10, 4, 20), [['snk', 'K', ['c20'], 3, 'c'], ['nlr', 'K', ['near'], 4, 'a']]],
    ['Adding within 20', 'Start at the bigger number and count on.', () => V.line(9, 4, 20), [['nlr', '1', ['add20'], 6, 'a']]],
    ['Make a ten', 'Make a ten first! Nine and four: move one to make ten, then three more is thirteen.', () => V.bond(4, 1, 3), [['mt', '1', ['strategy'], 4, 'p'], ['nlr', '1', ['bridge'], 3, 'a']]],
    ['Subtracting within 20', 'Take away from the ten, or count back. Both get the same answer.', () => V.frame(10), [['snk', '1', ['addsub20'], 6, 'c']]],
    ['Bonds to 20', 'A number bond can be big too. Fifteen is ten and five.', () => V.bond(15, 10, 5), [['snk', '1', ['missing20'], 3, 'c'], ['mt', '1', ['bonds20'], 4, 'p']]],
    ['Bar models', 'A bar model is a picture of a story. Two parts make the whole bar.', () => V.bar(5, 3), [['nn', '1', ['bars'], 6, 'p']]],
    ['Measuring with cubes', 'Line the cubes up end to end. Count them to find how long it is.', () => V.cubes(4), [['nn', '1', ['length'], 6, 'c']]],
    ['Review: Twenty Woods', 'Let\'s practise adding, bar models and measuring.', () => V.review(), [['nn', '1', ['length'], 3, 'c'], ['nn', '1', ['bars'], 3, 'p'], ['nlr', '1', ['add20'], 3, 'a']]],
    ['Fact families', 'Three numbers make a family: three and four make seven, so seven take away four is three.', () => V.bond(7, 3, 4), [['mt', '1', ['family'], 6, 'p']]],
    ['Missing numbers', 'Use the number bond to find the number that is hiding.', () => V.bond(9, '?', 4), [['mt', '1', ['missing'], 6, 'a']]],
    ['Tens and ones', 'Thirty-four is three tens and four ones.', () => V.tens(34), [['nlr', '1', ['tens'], 6, 'a']]],
    ['Counting by tens', 'Ten, twenty, thirty, forty... count by tens all the way to one hundred!', () => V.tens(40), [['nlr', 'K', ['bytens'], 6, 'a']]],
    ['Comparing to 100', 'Look at the tens first. The number with more tens is greater.', () => V.nums([47, '>', 39]), [['nn', '1', ['cmp100'], 6, 'a']]],
    ['Picture graphs', 'A picture graph shows how many. Count each row, then compare.', () => V.graph(), [['nn', '1', ['graph'], 6, 'p']]],
    ['Putting shapes together', 'Shapes join to make new shapes. A triangle on a square makes a house!', () => V.compose(), [['spy', '1', ['compose'], 6, 'p']]],
    ['Halves and quarters', 'Two equal parts are halves. Four equal parts are quarters.', () => V.halves(), [['spy', '1', ['halves'], 6, 'p']]],
    ['Review: Hundred Hills', 'Let\'s practise fact families, big numbers and graphs.', () => V.review(), [['mt', '1', ['family'], 3, 'p'], ['nn', '1', ['graph'], 3, 'p'], ['nn', '1', ['cmp100'], 3, 'a']]],
    ['O\'clock', 'When the long hand points to twelve, it is o\'clock. The short hand tells the hour.', () => V.clock(3, 0), [['cd', 'K', ['setHour'], 3, 'c'], ['cd', 'K', ['hour'], 4, 'p']]],
    ['Half past', 'When the long hand points to six, it is half past.', () => V.clock(3, 30), [['cd', '1', ['half'], 6, 'p']]],
    ['Matching clocks', 'Three thirty on a clock face is 3:30 on a digital clock.', () => V.clock(3, 30), [['cd', '1', ['matchHalf'], 6, 'a']]],
    ['Setting the clock', 'Move the hands to show the time. Long hand first, then the short hand.', () => V.clock(6, 30), [['cd', '1', ['setHalf'], 6, 'c']]],
    ['Measuring with a ruler', 'Start at zero. Read the number where it ends.', () => V.ruler(), [['nn', '1', ['ruler'], 6, 'p']]],
    ['Coins', 'Each coin has its own value. A dime is ten cents, even though it is small.', () => V.coins(), [['snk', '1', ['coins'], 6, 'c']]],
    ['Paying with coins', 'Count the coins, the biggest value first.', () => V.coins(), [['snk', '1', ['pay'], 6, 'c']]],
    ['Bar models: how many more', 'Put two bars side by side. The part that sticks out tells how many more.', () => V.barcmp(8, 5), [['nn', '1', ['bars'], 6, 'p']]],
    ['Big review', 'You finished the whole trail! Let\'s play a little bit of everything.', () => V.review(), [['snk', '1', ['pay'], 3, 'c'], ['cd', '1', ['half'], 3, 'p'], ['nn', '1', ['bars'], 3, 'p'], ['nlr', '1', ['add20'], 3, 'a']]],
  ];
  const MT = LG.mapTrails || {}, soon = (id, name, col) => ({ id, name, sub: 'Coming soon', icon: 'ic_' + id, col, soon: true, lands: [], per: 1, steps: [] });
  /* the order of the places on the map; pos = where the place sits on the map picture (percent across, down) */
  const TRAILS = {
    ls: { id: 'ls', name: 'Little Steps', sub: 'Math: Beginner and Kindergarten', icon: 'ic_ls', col: '#ffb020', pos: [14, 30], lands: LS_LANDS, per: 6, steps: LS, math: true },
    mt: { id: 'mt', name: 'Math Trail', sub: 'Math: 1st grade', icon: 'ic_mt', col: '#b79bff', pos: [36, 20], lands: MT_LANDS, per: 9, steps: MTR, math: true },
    words: Object.assign(soon('words', 'Words & Letters', '#4d96ff'), { pos: [60, 18] }, MT.words),
    world: Object.assign(soon('world', 'Discover the World', '#3fc46a'), { pos: [84, 30] }, MT.world),
    feel: Object.assign(soon('feel', 'Feelings & Friends', '#ff6fa8'), { pos: [22, 70] }, MT.feel),
    art: Object.assign(soon('art', 'Art & Music', '#ff9f43'), { pos: [50, 62] }, MT.art),
    safe: Object.assign(soon('safe', 'Healthy & Safe', '#2ec4b6'), { pos: [78, 72] }, MT.safe),
  };
  Object.values(TRAILS).forEach(t => { if (t.steps.length) t.soon = false; });
  const pic = p => typeof p === 'function' ? p() : `<img class="tr-img" src="img/map/${p}.webp" alt="" draggable="false">`;
  const thumb = id => `<img class="tr-thumb" src="img/map/${id}.webp" alt="" draggable="false">`;
  const unit = t => t.per === 9 ? 'Week' : 'Step';
  const KIND = { c: ['Objects', '#ff9f43'], p: ['Pictures', '#4d96ff'], a: ['Numbers', '#3fc46a'] };
  const kindOf = (t, k) => (t.kinds && t.kinds[k]) || KIND[k];
  const KIND_ART = {
    c: () => mk('<circle cx="20" cy="30" r="11" fill="#ff5a5f"/><circle cx="46" cy="30" r="11" fill="#ffb020"/><circle cx="33" cy="12" r="11" fill="#3fc46a"/>', '4 0 58 44'),
    p: () => mk('<rect x="4" y="6" width="56" height="30" rx="3" fill="#fff" stroke-width="2.4"/><path d="M15 6v30M26 6v30M37 6v30M48 6v30M4 21h56" stroke-width="1.6"/><circle cx="9.5" cy="13.5" r="4" fill="#ff5a5f"/><circle cx="20.5" cy="13.5" r="4" fill="#ff5a5f"/><circle cx="31.5" cy="13.5" r="4" fill="#ff5a5f"/>', '0 0 64 42'),
    a: () => mk(`${T(32, 30, '3+2', 24)}`, '0 0 64 42'),
  };

  /* ---------- lines (keys new_tr_*, listed in tools/new-clips/trail.json; a line with no clip yet is said by the device voice) ---------- */
  const NEW = {
    maptitle: "Ollie's Adventure Map!", where: 'Where shall we go today? Tap a place on the map.', soon: 'This place is coming soon!',
    alldone2: 'You finished the whole trail! Well done!',
    pick: 'Tap the shining stone to start.', go: "Let's go!", locked: 'Finish the stones before this one first.',
    more: 'Great! Now the next part.', done3: 'Step done! Three stars! The next stone is open.', done2: 'Step done! The next stone is open.',
    again: "Good work! Let's practise this step again to open the next stone.", alldone: 'You finished the whole trail! You are a math star!',
  };
  const line = k => ({ k: 'new_tr_' + k, t: NEW[k] });
  const intro = (tr, n) => ({ k: `new_tr_${tr}_${n}`, t: TRAILS[tr].steps[n - 1][0] + '! ' + TRAILS[tr].steps[n - 1][1] });

  /* ---------- progress ---------- */
  const prog = p => { p.trail = p.trail || {}; Object.keys(TRAILS).forEach(k => { p.trail[k] = p.trail[k] || {}; }); return p.trail; };
  const starsFor = (got, total) => (total && got / total >= 0.8 ? 3 : total && got / total >= 0.5 ? 2 : 1);
  /* the first step that is not passed (2 stars or more); every step before it is open */
  const nextStep = (p, tr) => { const d = prog(p)[tr], n = TRAILS[tr].steps.length; for (let i = 1; i <= n; i++) if (!(d[i] >= 2)) return i; return n; };
  const isOpen = (p, tr, i) => !!prog(p).open || i <= nextStep(p, tr);
  const trailDone = (p, tr) => TRAILS[tr].steps.length > 0 && TRAILS[tr].steps.every((_, i) => prog(p)[tr][i + 1] >= 2);
  /* the trail on screen, or null for the map itself */
  const defTab = p => { const t = prog(p).tab; return t && TRAILS[t] && !TRAILS[t].soon ? t : null; };
  const starsIn = (p, tr) => Object.values(prog(p)[tr]).reduce((s, x) => s + x, 0);

  /* ---------- the map ---------- */
  let run = null;   // the step being played: { tr, n, i (stop), got, total }
  function renderMap(p) {
    const total = Object.keys(TRAILS).reduce((s, k) => s + starsIn(p, k), 0);
    $app.innerHTML = `<section class="trail tr-home">
      <header class="g-top tr-top">
        <button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI().home}</button>
        <h1 class="tr-h1">Ollie's Adventure Map</h1>
        <div class="count big-count">${star('#ffd93d')}<b>${total}</b></div>
      </header>
      <div class="tr-world"><img class="tr-mapimg" src="img/map/map_home.webp" alt="" draggable="false">
        ${Object.values(TRAILS).map(t => { const n = t.steps.length, passed = t.steps.filter((_, i) => prog(p)[t.id][i + 1] >= 2).length;
          return `<button class="tr-place ${t.soon ? 'soon' : ''}" data-act="tr-tab" data-t="${t.id}" style="--x:${t.pos[0]}%;--y:${t.pos[1]}%;--pc:${t.col}" aria-label="${esc(t.name)}${t.soon ? ', coming soon' : `, ${passed} of ${n} steps`}">
            <span class="tr-pin">${thumb(t.icon)}</span><b>${esc(t.name)}</b>${t.soon ? '<small>Soon</small>' : `<small>${passed} / ${n}</small>`}</button>`; }).join('')}
      </div></section>`;
  }
  function render() {
    const p = S.current(); if (!p) return LG.app.nav('profiles', false);
    const tr = defTab(p); if (!tr) return renderMap(p);
    const T0 = TRAILS[tr], d = prog(p)[tr], nx = nextStep(p, tr), done = trailDone(p, tr);
    const stones = T0.lands.map(([name, col], li) => {
      const ids = Array.from({ length: T0.per }, (_, j) => li * T0.per + j + 1);
      return `<section class="tr-land" style="--lc:${col}"><h2>${esc(name)}</h2><div class="tr-path" style="--per:${T0.per}">${ids.map(i => {
        const st = d[i] || 0, open = isOpen(p, tr, i), now = i === nx && !done;
        return `<button class="tr-stone ${st >= 2 ? 'done' : ''} ${open ? 'open' : 'locked'} ${now ? 'now' : ''}" data-act="tr-step" data-n="${i}" aria-label="${unit(T0)} ${i}: ${esc(T0.steps[i - 1][0])}${st ? ', ' + st + ' stars' : ''}${open ? '' : ', locked'}">
          <b>${i}</b><span class="tr-st">${[1, 2, 3].map(k => `<i class="${k <= st ? 'on' : ''}">${star(k <= st ? '#ffd93d' : '#ffffff')}</i>`).join('')}</span>
          ${now ? `<span class="tr-ollie">${art.mascot('happy')}</span>` : ''}</button>`;
      }).join('')}</div></section>`;
    }).join('');
    const total = Object.values(d).reduce((s, x) => s + x, 0);
    $app.innerHTML = `<section class="trail tr-${tr}">
      <header class="g-top tr-top">
        <button class="btn round" data-act="home-final" aria-label="Home" style="--c:#4d96ff;--cd:#2f6fd6">${UI().home}</button>
        <button class="tr-back" data-act="tr-tab" data-t="" aria-label="Back to the map" style="--pc:${T0.col}"><span class="tr-pin">${thumb(T0.icon)}</span><span><b>${esc(T0.name)}</b><small>${esc(T0.sub)}</small></span></button>
        <div class="count big-count">${star('#ffd93d')}<b>${total}</b></div>
      </header>
      <div class="tr-map">${stones}</div>
      <button class="btn huge tr-play" data-act="tr-step" data-n="${nx}" style="--c:#ffb800;--cd:#d98f00" aria-label="Play ${unit(T0).toLowerCase()} ${nx}"><svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg><span><b>${done ? 'Play again' : unit(T0) + ' ' + nx}</b><small>${esc(T0.steps[nx - 1][0])}</small></span></button>
    </section>`;
    const cur = document.querySelector('.tr-stone.now'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  }
  function open() { const p = S.current(); if (!p) return; LG.app.nav('trail'); const tr = defTab(p); say(tr ? [line('maptitle'), line(trailDone(p, tr) ? (TRAILS[tr].math ? 'alldone' : 'alldone2') : 'pick')] : [line('maptitle'), line('where')]); }

  /* ---------- the lesson card ---------- */
  function lesson(tr, n) {
    const p = S.current(), st = TRAILS[tr].steps[n - 1]; if (!st) return;
    if (!isOpen(p, tr, n)) { sfx('soft'); const e = document.querySelector(`.tr-stone[data-n="${n}"]`); if (e) { e.classList.remove('wiggle'); void e.offsetWidth; e.classList.add('wiggle'); } say(line('locked')); return; }
    const [title, text, pc, stops] = st, T0 = TRAILS[tr];
    $ov.innerHTML = `<div class="modal"><div class="panel tr-lesson" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <h2><small>${unit(T0)} ${n}</small>${esc(title)}</h2>
      <div class="tr-pic ${typeof pc === 'string' ? 'tr-paint' : ''}">${pic(pc)}</div>
      <div class="tr-say"><span class="tr-o">${art.mascot('happy')}</span><div class="bubble">${esc(text)}</div><button class="btn round" data-act="tr-hear" data-t="${tr}" data-n="${n}" aria-label="Hear it again" style="--c:#4d96ff;--cd:#2f6fd6">${UI().speaker}</button></div>
      <ol class="tr-stops">${stops.map(s => { const k = kindOf(T0, s[4]); return `<li style="--k:${k[1]}"><span class="tr-k">${k[2] ? thumb(k[2]) : KIND_ART[s[4]]()}</span><b>${k[0]}</b>${T0.math ? `<small>${esc((LG.data.GAMES.find(g => g.id === s[0]) || {}).name || '')}</small>` : ''}</li>`; }).join('<li class="tr-arr" aria-hidden="true">&#10140;</li>')}</ol>
      <button class="btn huge tr-go" data-act="tr-go" data-t="${tr}" data-n="${n}" style="--c:#3fc46a;--cd:#25963f" aria-label="Start"><svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg></button>
      <button class="btn round close" data-act="close-modal" aria-label="Close">${UI().x}</button></div></div>`;
    say(intro(tr, n));
  }
  function startStop() {
    const p = S.current(), st = TRAILS[run.tr].steps[run.n - 1][3][run.i];
    if (LG.app.limitReached()) { run = null; return LG.app.wrapUp(); }
    LG.kit.start(st[0], st[1], { skills: st[2], total: st[3], trail: { tr: run.tr, n: run.n, i: run.i } });
  }
  /* a practice round ended (called from the celebration screen). Returns what the celebration should offer next. */
  function roundDone(res) {
    if (!run || !res.trail || res.trail.tr !== run.tr || res.trail.n !== run.n || res.trail.i !== run.i) return null;
    run.got += res.stars; run.total += res.total || 0;
    const stops = TRAILS[run.tr].steps[run.n - 1][3];
    if (run.i < stops.length - 1) return { more: true, parts: [line('more')] };
    const p = S.current(), d = prog(p)[run.tr], s = starsFor(run.got, run.total), before = nextStep(p, run.tr);
    d[run.n] = Math.max(d[run.n] || 0, s); S.save();
    const opened = nextStep(p, run.tr) > before || (trailDone(p, run.tr) && s >= 2);
    const out = { more: false, stars: s, parts: [line(trailDone(p, run.tr) && run.n === TRAILS[run.tr].steps.length && s >= 2 ? (TRAILS[run.tr].math ? 'alldone' : 'alldone2') : s >= 3 ? 'done3' : s >= 2 ? 'done2' : 'again')], opened };
    run.finished = true; return out;
  }
  /* the buttons on the celebration screen after a trail round */
  function celebrateBtns(info) {
    const go = `<svg viewBox="0 0 48 48" class="ui"><path d="M14 8l26 16-26 16z" fill="#fff" stroke-width="0"/></svg>`;
    if (info.more) return `<button class="btn huge play-next" data-act="tr-next" aria-label="Next part" style="--c:#ffb800;--cd:#d98f00">${go}</button>`;
    return `<div class="tr-result">${[1, 2, 3].map(k => `<i class="${k <= info.stars ? 'on' : ''}">${star(k <= info.stars ? '#ffd93d' : '#ffffff')}</i>`).join('')}</div>
      <button class="btn huge play-next" data-act="tr-map" aria-label="Back to the trail" style="--c:#ffb800;--cd:#d98f00"><svg viewBox="0 0 48 48" class="ui"><path d="M13 5v39" fill="none" stroke-width="5"/><path d="M15 7h24l-6 8.5 6 8.5H15z" fill="#fff" stroke-width="0"/></svg></button>`;
  }

  /* ---------- grown-up area ---------- */
  function parentCard(p) {
    const row = t => { const d = prog(p)[t.id], passed = t.steps.filter((_, i) => d[i + 1] >= 2).length, stars = Object.values(d).reduce((s, x) => s + x, 0);
      return `<tr><td>${esc(t.name)} (${esc(t.sub)})</td><td>${passed} of ${t.steps.length}</td><td>${stars}</td><td>${esc(t.steps[nextStep(p, t.id) - 1][0])}</td><td><button class="mini danger" data-act="tr-reset" data-t="${t.id}">Start over</button></td></tr>`; };
    return `<div class="card-a"><h3>Ollie's Adventure Map</h3><div class="table-wrap"><table><thead><tr><th>Trail</th><th>Steps passed</th><th>Stars</th><th>Next step</th><th></th></tr></thead><tbody>${Object.values(TRAILS).filter(t => !t.soon).map(row).join('')}</tbody></table></div>
      <label class="row"><input type="checkbox" data-trail-open ${prog(p).open ? 'checked' : ''}> Open every stone (skip ahead or go back freely)</label>
      <p class="note">Each step is a short lesson: Ollie explains one idea with a picture, then one to four short rounds. In the math trails the rounds go from things to count, to pictures (ten frames, number bonds, bar models), to plain numbers. A step is passed with 2 or 3 stars (stars come from answers found on the first try); the next stone opens then. With 1 star Ollie asks to practise the step again. The rounds show in the report.</p></div>`;
  }
  const parentP = () => { const c = document.querySelector('.chip.on[data-act=ppick]'); return S.profile(c ? c.dataset.id : S.db.current); };

  /* ---------- events ---------- */
  function onClick(e) {
    const t = e.target.closest('[data-act]'); if (!t || !t.dataset.act.startsWith('tr-')) return;
    const p = S.current();
    switch (t.dataset.act) {
      case 'tr-open': open(); break;
      case 'tr-tab': if (p) { const id = t.dataset.t; if (id && TRAILS[id].soon) { sfx('soft'); say(line('soon')); break; }
        prog(p).tab = id || null; S.save(); render(); sfx('pop'); if (!id) say(line('where')); else say(line(trailDone(p, id) ? (TRAILS[id].math ? 'alldone' : 'alldone2') : 'pick')); } break;
      case 'tr-step': if (p && defTab(p)) lesson(defTab(p), +t.dataset.n); break;
      case 'tr-hear': say(intro(t.dataset.t, +t.dataset.n)); break;
      case 'tr-go': $ov.innerHTML = ''; run = { tr: t.dataset.t, n: +t.dataset.n, i: 0, got: 0, total: 0 }; say(line('go')); startStop(); break;
      case 'tr-next': if (run && !run.finished) { run.i++; startStop(); } else open(); break;
      case 'tr-map': run = null; LG.app.nav('trail'); break;
      case 'tr-reset': { const pp = parentP(); if (!pp) break; const tid = t.dataset.t;
        LG.app.confirmBox(`Start ${TRAILS[tid].name} over for ${S.shortName(pp)}? Its stars are cleared; progress in the games stays.`, () => { prog(pp)[tid] = {}; S.db.history.push({ p: pp.id, d: S.today(), note: `${TRAILS[tid].name}: started over (adult)` }); S.save(); LG.app.nav('parent', false); }, { title: 'Start the trail over?', yes: 'Start over', danger: true }); break; }
    }
  }
  $app.addEventListener('click', onClick); $ov.addEventListener('click', onClick);
  $app.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !('trailOpen' in t.dataset)) return; const pp = parentP(); if (!pp) return; prog(pp).open = !!t.checked; S.db.history.push({ p: pp.id, d: S.today(), note: `Ollie's Adventure Map: every stone ${t.checked ? 'opened' : 'back to step by step'} (adult)` }); S.save(); });

  LG.trail = { TRAILS, V, NEW, render, open, lesson, roundDone, celebrateBtns, parentCard, prog, nextStep, isOpen, starsFor, trailDone, get run() { return run; }, _setRun: r => { run = r; } };
})(window.LG = window.LG || {});

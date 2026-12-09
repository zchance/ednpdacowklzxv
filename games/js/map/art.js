/* Art & Music: a trail of Ollie's Adventure Map (js/trail.js). Ages 3 to 6. Twenty-four weeks of five days.
   Art: colors, mixing two colors, color patterns, kinds of lines, art tools. Music: instruments and how they are played,
   loud and quiet, high and low, fast and slow, same or different, counting beats.
   Weeks 13 to 24: light and dark, warm and cool colors, shapes in pictures, patterns that grow, the same on both sides, near and far,
   how things feel, ways of making art; a steady beat, long and short sounds, tunes that go up and down, music for dancing or sleeping.
   Hands-on questions (LG.aq.sort and LG.aq.order in js/aq.js): things are moved into bins or put in order; a sound on a token plays
   when the token is picked up.
   Colors, mixes, patterns, lines and the little symbols are DRAWN here as inline SVG (exact colors, never a near pair).
   Painted pictures (img/map/a_*.webp, made with tools/map-art/art.json) are the five art tools and nine instruments.
   Sounds are MADE here, not recorded: wav() builds a short tone clip and tone() puts it in LG.audioPack under a key
   tone_art_*, so a sound is an ordinary spoken part: it plays in order inside a question, is replayed by "hear it again",
   is cut off like any other line, and can sit on a card's little speaker. Nothing in js/audio.js is changed. */
(function (LG) {
  const A = LG.aq, NEW = {
    /* colors */
    find_color: 'Find the color', w_orange: 'orange', w_purple: 'purple',
    same_color: 'Which one is the same color?', odd_color: 'Which one is a different color?',
    mix_q: 'What color do these two make?', mix_orange: 'Red and yellow make orange.', mix_green: 'Yellow and blue make green.', mix_purple: 'Red and blue make purple.',
    unmix_q: 'Which two colors make', miss_q: 'Which color is missing?',
    pat_next: 'What comes next?', just_same: 'Which one is just the same?',
    /* lines */
    find_the: 'Find the', w_straight: 'straight line', w_wavy: 'wavy line', w_zigzag: 'zigzag line', w_curly: 'curly line', w_dotted: 'dotted line',
    line_same: 'Which line is the same kind?', line_odd: 'Which line is different?',
    /* art tools */
    w_crayons: 'crayons', w_scissors: 'scissors', w_palette: 'palette', w_easel: 'easel',
    use_brush: 'Which one do we paint with?', use_crayons: 'Which one do we color with?', use_scissors: 'Which one do we cut with?', use_palette: 'Which one holds the paint?', use_easel: 'Which one holds up the picture?',
    draw_q: 'Which one is for drawing or painting?',
    /* instruments */
    w_piano: 'piano', w_trumpet: 'trumpet', w_xylophone: 'xylophone', w_tambourine: 'tambourine', w_maracas: 'maracas', w_harmonica: 'harmonica', w_whistle: 'whistle',
    music_q: 'Which one makes music?',
    look_guitar: 'Which one has strings?', look_piano: 'Which one has black and white keys?', look_xylophone: 'Which one has rainbow bars?', look_maracas: 'Which one comes in a pair?', look_tambourine: 'Which one has little jingles around the edge?', look_trumpet: 'Which one is long and golden?',
    play_hit: 'Which one do you hit to play?', play_shake: 'Which one do you shake to play?', play_blow: 'Which one do you blow into?', play_strum: 'Which one has strings you strum?', play_keys: 'Which one has keys you press?',
    do_hit: 'You hit it.', do_shake: 'You shake it.', do_blow: 'You blow into it.', do_strum: 'You strum the strings.', do_keys: 'You press the keys.',
    how_play: 'How do you play this one?', same_way: 'Which one do you play the same way?',
    /* sounds */
    listen: 'Listen.', speakers: 'Tap a little speaker to hear it again.',
    lq_q: 'Was that loud or quiet?', hl_q: 'Was that high or low?', fs_q: 'Was that fast or slow?', ud_q: 'Did the sound go up or down?', sd_q: 'Were they the same or different?',
    w_loud: 'Loud.', w_quiet: 'Quiet.', w_high: 'High.', w_slow: 'Slow.', w_same: 'The same.', w_different: 'Different.', w_thunder: 'thunder',
    ask_loud: 'Which one is loud?', ask_quiet: 'Which one is quiet?', ask_high: 'Which one is high?', ask_low: 'Which one is low?', ask_fast: 'Which one is fast?', ask_slow: 'Which one is slow?',
    copy_q: 'Which one sounds the same?', count_q: 'How many beats did you hear?', odd_sound: 'Which one sounds different?',
    sort_q: 'Is this for art, or for music?', w_art: 'Art.', w_music: 'Music.',
    /* hands-on, weeks 1 to 12 */
    put_q: 'Put each one where it belongs.', tap_hear: 'Tap each one to hear it.', csort_q: 'Put each one with its color.', pmake_q: 'Make this pattern:',
    lsort_q: 'Put each line with its kind.', hsort_q: 'Put each one with how you play it.', order_lh: 'Put them in order, from low to high.', order_hl: 'Put them in order, from high to low.',
    seq_q: 'Put them in the order you heard.',
    /* week 13: light and dark */
    ask_lightest: 'Which one is the lightest?', ask_darkest: 'Which one is the darkest?', why_white: 'White makes a color lighter.', why_black: 'Black makes a color darker.',
    order_ld: 'Put them in order, from light to dark.', order_dl: 'Put them in order, from dark to light.',
    /* week 14: warm and cool */
    w_cool: 'cool', ask_warm: 'Which one is a warm color?', ask_cool: 'Which one is a cool color?', pic_warm: 'Which picture has warm colors?', pic_cool: 'Which picture has cool colors?',
    is_warm: 'Red, orange and yellow are warm.', is_cool: 'Blue, green and purple are cool.', wcsort_q: 'Put each color with warm or cool.',
    /* week 15: shapes in pictures */
    what_shape: 'What shape is it?', shsort_q: 'Put each picture with its shape.', shmake_q: 'Which shapes make this picture?',
    /* week 16: patterns that grow */
    gmiss_q: 'Which tower is missing?', order_sb: 'Put them in order, from small to big.', grow_why: 'One more each time.', shrink_why: 'One less each time.',
    /* week 17: the same on both sides */
    sym_q: 'Which one is the same on both sides?', half_q: 'Which half makes it the same on both sides?', symsort_q: 'Is it the same on both sides?',
    /* week 18: near and far */
    nf_near: 'In which picture is it near?', nf_far: 'In which picture is it far away?', house_near: 'Which house is near?', house_far: 'Which house is far away?',
    why_near: 'Near things look big.', why_far: 'Far things look small.', order_nf: 'Put them in order, from near to far.', order_fn: 'Put them in order, from far to near.',
    /* week 19: how things feel */
    w_soft: 'soft', w_smooth: 'smooth', w_rough: 'rough', w_prickly: 'prickly', feel_smooth: 'Which one feels smooth?', feel_rough: 'Which one feels rough?', feel_prickly: 'Which one feels prickly?',
    feel_odd: 'Which one feels different?', txsort_q: 'Put each one with how it feels.',
    /* week 20: ways of making art */
    w_clay: 'clay', w_collage: 'collage', w_print: 'print', w_stamp: 'stamp', made_with: 'What was this made with?', make_what: 'What can you make with this?', mksort_q: 'Put each tool with the art it makes.',
    /* week 21: a steady beat */
    w_steady: 'Steady.', w_notsteady: 'Not steady.', sb_q: 'Was the beat steady?', ask_steady: 'Which one has a steady beat?', ask_notsteady: 'Which one is not steady?',
    /* week 22: long and short sounds */
    ls_q: 'Was that a long sound or a short sound?', ask_long: 'Which one is long?', ask_short: 'Which one is short?', rhy_q: 'Which picture shows what you heard?',
    /* week 23: tunes */
    tune_q: 'Which picture shows the tune?', tune_pic_q: 'Which tune matches the picture?',
    t_up: 'It goes up.', t_down: 'It goes down.', t_same: 'It stays on one note.', t_hill: 'Up, then down.', t_valley: 'Down, then up.',
    /* week 24: music for dancing or sleeping */
    w_dancing: 'Dancing.', w_sleeping: 'Sleeping.', md_q: 'Is this music for dancing, or for sleeping?', ask_dance: 'Which music is for dancing?', ask_sleep: 'Which music is for sleeping?',
  };
  /* "Listen to Ollie, then tap the picture." is already recorded for Feelings & Friends, so it is used as it is */
  const L = k => ({ k: 'new_am_art_' + k, t: NEW[k] }), R = (k, t) => ({ k, t });   // L: a new line of this trail; R: a line that is already recorded
  const YES = R('fb_yes', 'Yes!'), TRY = R('fb_try', "Let's try another one.");
  const Cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- sounds: made, not recorded ---------- */
  const SR = 16000, NOTE = '♪';
  /* notes: [start s, length s, pitch Hz, loudness 0..1, kind]. kind: bell (a ringing tone), block (a short click), drum (a thump). */
  function wav(notes, tail) {
    let T = 0; notes.forEach(n => { T = Math.max(T, n[0] + n[1]); });
    const N = Math.ceil((T + (tail === undefined ? 0.3 : tail)) * SR), buf = new Float32Array(N);
    notes.forEach(([t0, d, f, v, kind]) => {
      const i0 = Math.round(t0 * SR), n = Math.round(d * SR); let seed = 7, ph = 0;
      for (let i = 0; i < n && i0 + i < N; i++) {
        const t = i / SR, fade = Math.max(0, Math.min(1, t / 0.006, (d - t) / 0.02)); let s;
        if (kind === 'drum') { ph += 2 * Math.PI * (140 + 200 * Math.exp(-t * 20)) / SR; seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; s = (Math.sin(ph) + 0.6 * (seed / 0x3fffffff - 1) * Math.exp(-t * 45)) * Math.exp(-t * 9) / 1.3; }
        else if (kind === 'block') s = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 45);
        else if (kind === 'shake') { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; s = (seed / 0x3fffffff - 1) * 0.9 * Math.exp(-t * 28); }   // a shaker: a short rattle
        else if (kind === 'hum') { const w = 2 * Math.PI * f * t; s = (Math.sin(w) + 0.3 * Math.sin(2 * w) + 0.1 * Math.sin(3 * w)) / 1.4 * Math.exp(-t * 0.4); }   // a held note: it lasts as long as it is
        else { const w = 2 * Math.PI * f * t; s = (Math.sin(w) + 0.45 * Math.sin(2 * w) + 0.2 * Math.sin(3 * w)) / 1.5 * Math.exp(-t * 3 / d); }
        buf[i0 + i] += s * v * fade;
      }
    });
    const by = new Uint8Array(44 + N * 2), dv = new DataView(by.buffer), str = (o, s) => { for (let i = 0; i < s.length; i++) by[o + i] = s.charCodeAt(i); };
    str(0, 'RIFF'); dv.setUint32(4, 36 + N * 2, true); str(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, SR, true); dv.setUint32(28, SR * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); str(36, 'data'); dv.setUint32(40, N * 2, true);
    for (let i = 0; i < N; i++) dv.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, buf[i])) * 32767), true);
    const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; let out = '';
    for (let i = 0; i < by.length; i += 3) { const a = by[i], b = by[i + 1], c = by[i + 2], n = (a << 16) | ((b || 0) << 8) | (c || 0);
      out += B[n >> 18] + B[(n >> 12) & 63] + (i + 1 < by.length ? B[(n >> 6) & 63] : '=') + (i + 2 < by.length ? B[n & 63] : '='); }
    return 'data:audio/wav;base64,' + out;
  }
  /* the clip is built the first time it is played, and is not listed with the recorded clips (so it is not fetched for offline play) */
  const SOUNDS = {}, LEN = {};
  function tone(id, notes, tail) {
    const k = 'tone_art_' + id, P = LG.audioPack = LG.audioPack || {}; SOUNDS[id] = notes; LEN[id] = Math.max(...notes.map(n => n[0] + n[1])) + (tail === undefined ? 0.3 : tail);
    if (!(k in P)) Object.defineProperty(P, k, { configurable: true, enumerable: false, get() { const u = wav(notes, tail); Object.defineProperty(P, k, { value: u, enumerable: false, configurable: true }); return u; } });
    return { k, t: NOTE };
  }
  /* a sound that belongs to a card: while it plays inside the question, that card lights up, so the child only has to listen and tap.
     The audio layer looks a clip up in LG.audioPack at the moment it starts to play it; the key tone_art_<sound>_c<card> answers with the
     sound and lights card s<card> for as long as the sound lasts. (The little speaker on the card plays the plain sound.) */
  let litT = 0;
  function light(i, sec) {
    if (typeof document === 'undefined' || !document.querySelector) return;
    const e = document.querySelector('[data-act="k-card"][data-id="' + (typeof i === 'number' ? 's' + i : i) + '"]'); if (!e || !e.style) return;   // a card s<i>, or a hands-on token by its id
    const off = () => document.querySelectorAll('[data-act="k-card"]').forEach(x => { if (x.style) { x.style.transform = ''; x.style.boxShadow = ''; } });
    off(); clearTimeout(litT); e.style.transition = 'transform .15s, box-shadow .15s'; e.style.transform = 'scale(1.07)'; e.style.boxShadow = '0 0 0 1.4vmin #ffd600';
    litT = setTimeout(off, sec * 1250 + 150);   // a little longer than the sound (the first hint plays it more slowly)
  }
  function slot(part, i) {
    const k = part.k + '_c' + i, P = LG.audioPack, id = part.k.slice(9);
    if (!(k in P)) Object.defineProperty(P, k, { configurable: true, enumerable: false, get() { light(i, LEN[id]); return P[part.k]; } });
    return { k, t: NOTE };
  }
  /* the same for a hands-on token: tone_art_<sound>_t<token id> lights the token while it plays */
  function tslot(part, tok) {
    const k = part.k + '_t' + tok, P = LG.audioPack, id = part.k.slice(9);
    if (!(k in P)) Object.defineProperty(P, k, { configurable: true, enumerable: false, get() { light(tok, LEN[id]); return P[part.k]; } });
    return { k, t: NOTE };
  }
  const rep =(n, gap, d, f, v, kind) => Array.from({ length: n }, (_, i) => [i * gap, d, f, v, kind]);
  const HI = [1568, 1760, 2093], LO = [196, 220, 262];   // the lowest high note is more than two and a half octaves above the highest low note
  const VOICES = [[660, 'bell'], [0, 'drum'], [900, 'block'], [440, 'bell']];
  const snd = {
    high: i => tone('high' + i, rep(2, 0.5, 0.45, HI[i], 0.7, 'bell')), low: i => tone('low' + i, rep(2, 0.5, 0.45, LO[i], 0.7, 'bell')),
    loud: i => tone('loud' + i, rep(2, 0.5, 0.42, VOICES[i][0], 0.95, VOICES[i][1])), quiet: i => tone('quiet' + i, rep(2, 0.5, 0.42, VOICES[i][0], 0.07, VOICES[i][1])),   // about 23 dB apart
    fast: i => tone('fast' + i, rep(10, 0.13, 0.1, [900, 600, 0][i], 0.8, i === 2 ? 'drum' : 'block')), slow: i => tone('slow' + i, rep(3, 0.85, i === 2 ? 0.3 : 0.1, [900, 600, 0][i], 0.8, i === 2 ? 'drum' : 'block')),   // 7.7 taps a second against 1.2
    up: i => tone('up' + i, RUNS[i].map((f, j) => [j * RUNT[i], RUNT[i] * 1.6, f, 0.7, 'bell'])), down: i => tone('down' + i, RUNS[i].slice().reverse().map((f, j) => [j * RUNT[i], RUNT[i] * 1.6, f, 0.7, 'bell'])),
    motif: m => tone('m_' + m, MOTIFS[m], 0.55), beats: (v, n) => tone('beats_' + v + n, rep(n, 0.62, v === 'bell' ? 0.4 : 0.18, v === 'bell' ? 523 : 700, 0.85, v), 0.4),
  };
  const RUNS = [[262, 330, 392, 523, 659, 784, 1047, 1319], [196, 392, 784, 1568], [220, 277, 330, 440, 554, 659, 880, 1109, 1319, 1760]], RUNT = [0.17, 0.3, 0.13];
  /* five short patterns that cannot be mistaken for one another: three low notes, three high notes, six quick taps, two slow thumps, a run up */
  const MOTIFS = { low3: rep(3, 0.36, 0.33, 220, 0.75, 'bell'), high3: rep(3, 0.36, 0.33, 1760, 0.75, 'bell'), taps: rep(6, 0.12, 0.09, 900, 0.8, 'block'), thumps: rep(2, 0.6, 0.3, 0, 0.85, 'drum'), run: RUNS[0].map((f, j) => [j * 0.15, 0.24, f, 0.7, 'bell']) };
  const MKEYS = Object.keys(MOTIFS);

  /* ---------- drawings ---------- */
  const INK = '#3b2f63';
  const COL = { red: '#e53935', yellow: '#ffd600', blue: '#1e73e8', green: '#2e9e44', orange: '#ff8a00', purple: '#8e24aa' }, COLS = Object.keys(COL);
  const st = (fill, stroke, w, more) => `style="fill:${fill || 'none'};stroke:${stroke || 'none'};stroke-width:${w || 0};stroke-linecap:round;stroke-linejoin:round${more ? ';' + more : ''}"`;
  const svg = (inner, vb, alt) => `<svg class="aq-img aq-svg" viewBox="${vb || '0 0 100 100'}" role="img" aria-label="${alt || ''}" style="display:block;width:100%;height:100%;min-height:0;flex:1 1 0">${inner}</svg>`;
  const txt = (x, y, s, fs, fill) => `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${fs}px;font-weight:700;fill:${fill || INK};stroke:none;font-family:'Kid Reader','Andika',sans-serif">${s}</text>`;
  const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
  const starPts = (cx, cy, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return (cx + q * Math.cos(a)).toFixed(1) + ',' + (cy + q * Math.sin(a)).toFixed(1); }).join(' ');
  /* things that are drawn in any color (each fits a 100 by 100 box) */
  const SHAPE = {
    blob: f => `<path d="M48 8c12-5 20 6 30 10s18 12 14 24 4 18-2 28-18 8-26 16-22 8-32 2-10-18-18-26-8-22 0-32 10-8 18-14 8-5 16-8z" ${st(f, INK, 3)}/>`,
    star: f => `<polygon points="${starPts(50, 53, 45)}" ${st(f, INK, 3)}/>`,
    heart: f => `<path d="M50 88C20 64 8 48 8 32a21 21 0 0 1 42-6 21 21 0 0 1 42 6c0 16-12 32-42 56z" ${st(f, INK, 3)}/>`,
    balloon: f => `<path d="M50 74q-8 10 2 22" ${st('', INK, 2.5)}/><ellipse cx="50" cy="40" rx="30" ry="35" ${st(f, INK, 3)}/><path d="M45 74l5-6 5 6z" ${st(f, INK, 3)}/>`,
    circle: f => `<circle cx="50" cy="50" r="41" ${st(f, INK, 3)}/>`,
    square: f => `<rect x="11" y="11" width="78" height="78" rx="9" ${st(f, INK, 3)}/>`,
  }, SHAPES = Object.keys(SHAPE);
  const thing = (shape, col) => svg(SHAPE[shape](COL[col]), '0 0 100 100', col);
  const ask = (x, y, s) => at(x, y, s, SHAPE.blob('#fff') + txt(50, 70, '?', 56));
  /* two colors and what they make; a part that is null is the one to find */
  const mixPic = (a, b, r) => svg((a ? at(4, 4, 0.92, SHAPE.blob(COL[a])) : ask(4, 4, 0.92)) + txt(118, 72, '+', 56) + (b ? at(138, 4, 0.92, SHAPE.blob(COL[b])) : ask(138, 4, 0.92)) + txt(252, 70, '=', 56) + (r ? at(272, 4, 0.92, SHAPE.blob(COL[r])) : ask(272, 4, 0.92)), '0 0 368 100', [a, b, r].map(x => x || 'what').join(' '));
  const pairPic = (a, b) => svg(at(2, 4, 0.92, SHAPE.blob(COL[a])) + txt(110, 72, '+', 50) + at(126, 4, 0.92, SHAPE.blob(COL[b])), '0 0 220 100', a + ' and ' + b);
  /* a row of beads on a string; null is the bead to find */
  const beads = cols => svg(`<path d="M4 24H${cols.length * 40 + 4}" ${st('', INK, 3)}/>` + cols.map((c, i) => c ? `<circle cx="${24 + i * 40}" cy="24" r="16" ${st(COL[c], INK, 3)}/>` : `<circle cx="${24 + i * 40}" cy="24" r="16" ${st('#fff', INK, 3, 'stroke-dasharray:5 5')}/>` + txt(24 + i * 40, 34, '?', 26)).join(''), `0 0 ${cols.length * 40 + 8} 48`, cols.map(c => c || 'what').join(' '));
  /* the five kinds of line */
  const LINES = ['straight', 'wavy', 'zigzag', 'curly', 'dotted'], LCLOSE = { straight: ['dotted'], dotted: ['straight'], wavy: ['curly'], curly: ['wavy'] };   // a dotted line is also straight; loops and waves are both round
  const curl = (() => { const p = []; for (let i = 0; i <= 140; i++) { const th = Math.PI + i / 140 * 6 * Math.PI; p.push((-2 + 4.3 * th - 15 * Math.sin(th)).toFixed(1) + ' ' + (50 + 20 * Math.cos(th)).toFixed(1)); } return 'M' + p.join('L'); })();
  const LPATH = { straight: 'M10 50H90', wavy: 'M8 50q10.5-34 21 0t21 0 21 0 21 0', zigzag: 'M8 70L22 30 36 70 50 30 64 70 78 30 92 70', curly: curl, dotted: 'M12 50H88' };
  const linePicH = (kind, hex, rot) => svg(`<g transform="rotate(${rot || 0} 50 50)">` + (kind === 'dotted' ? [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${12 + i * 15.2}" cy="50" r="5" ${st(hex)}/>`).join('') : `<path d="${LPATH[kind]}" ${st('', hex, 7)}/>`) + '</g>', '0 0 100 100', kind + ' line');
  const linePic = (kind, col, rot) => linePicH(kind, COL[col], rot);
  /* little symbols for the answers */
  const speaker = (s, waves, c) => svg(`<g transform="translate(${50 - 50 * s} ${50 - 50 * s}) scale(${s})"><path d="M12 40h14l20-17v54l-20-17H12z" ${st(INK, INK, 3)}/>` + ['M56 39q8 11 0 22', 'M65 30q15 20 0 40', 'M74 21q22 29 0 58'].slice(0, waves).map(d => `<path d="${d}" ${st('', c, 6)}/>`).join('') + '</g>', '0 0 100 100');
  const note = (x, y, c, s) => at(x, y, s || 1, `<path d="M9 -2V-34l16 5v10l-12-4" ${st(c, INK, 3)}/><ellipse cx="0" cy="0" rx="10" ry="7.5" transform="rotate(-20)" ${st(c, INK, 3)}/>`);
  const pole = top => svg(`<path d="M10 92H90" ${st('', INK, 4)}/><rect x="42" y="8" width="16" height="84" rx="8" ${st('#e4def7', INK, 3)}/>` + (top ? `<circle cx="50" cy="22" r="17" ${st('#ffd600', INK, 3)}/>` + note(46, 28, INK, 0.6) : `<circle cx="50" cy="75" r="17" ${st('#1e73e8', INK, 3)}/>` + note(46, 81, '#fff', 0.6)), '0 0 100 100');
  const stairs = up => svg(`<g transform="${up ? '' : 'translate(100 0) scale(-1 1)'}"><path d="M8 90V72H30V54H52V36H74V18H92V90z" ${st(up ? '#ffd600' : '#9ec5ff', INK, 3)}/></g>` + (up ? `<path d="M14 52L50 16M50 16H32M50 16V34" ${st('', '#e53935', 6)}/>` : `<path d="M50 16L86 52M86 52H68M86 52V34" ${st('', '#e53935', 6)}/>`), '0 0 100 100');
  const twin = same => svg(`<polygon points="${starPts(27, 52, 23)}" ${st(COL.red, INK, 3)}/>` + (same ? `<polygon points="${starPts(73, 52, 23)}" ${st(COL.red, INK, 3)}/>` : `<rect x="54" y="32" width="38" height="38" rx="5" ${st(COL.blue, INK, 3)}/>`), '0 0 100 100');
  const button = c => svg(`<circle cx="50" cy="50" r="42" ${st(c, INK, 3)}/>` + note(42, 66, '#fff', 1.25), '0 0 100 100');
  const artSign = () => svg(at(4, 2, 0.5, SHAPE.blob(COL.red)) + at(46, 6, 0.5, SHAPE.blob(COL.yellow)) + at(24, 46, 0.5, SHAPE.blob(COL.blue)), '0 0 100 100');
  const musicSign = () => svg(`<path d="M34 72V22l40-8v50" ${st('', INK, 6)}/><path d="M34 34l40-8" ${st('', INK, 8)}/><ellipse cx="24" cy="74" rx="12" ry="9" transform="rotate(-20 24 74)" ${st(INK, INK, 2)}/><ellipse cx="64" cy="66" rx="12" ry="9" transform="rotate(-20 64 66)" ${st(INK, INK, 2)}/>`, '0 0 100 100');
  const drumDots = n => svg(Array.from({ length: n }, (_, i) => `<circle cx="${50 - (n - 1) * 9.5 + i * 19}" cy="34" r="8" ${st(COL.red, INK, 2.5)}/>`).join('') + txt(50, 90, String(n), 40), '0 0 100 100', String(n));
  /* things drawn for loud and quiet, fast and slow */
  const spiral = (() => { const p = []; for (let i = 0; i <= 60; i++) { const th = i / 60 * 4.5 * Math.PI, r = 2 + 1.6 * th; p.push((40 + r * Math.cos(th)).toFixed(1) + ' ' + (50 - r * Math.sin(th)).toFixed(1)); } return 'M' + p.join('L'); })();
  const DRAW = {
    snowflake: () => [0, 60, 120].map(a => `<g transform="rotate(${a} 50 50)"><path d="M50 8V92M50 22l-10-9M50 22l10-9M50 78l-10 9M50 78l10 9" ${st('', '#29a3e8', 5)}/></g>`).join(''),
    feather: () => `<path d="M22 84C18 50 40 16 80 12 84 44 62 78 22 84z" ${st('#9ec5ff', INK, 3)}/><path d="M12 94L70 24M34 70l-9-12M45 57l-10-13M56 44l-9-12M34 70l16 2M45 57l17 2M56 44l15 1" ${st('', INK, 2.5)}/>`,
    butterfly: () => `<ellipse cx="29" cy="36" rx="23" ry="21" ${st('#ff8a00', INK, 3)}/><ellipse cx="71" cy="36" rx="23" ry="21" ${st('#ff8a00', INK, 3)}/><ellipse cx="33" cy="68" rx="17" ry="15" ${st('#ffd600', INK, 3)}/><ellipse cx="67" cy="68" rx="17" ry="15" ${st('#ffd600', INK, 3)}/><ellipse cx="50" cy="52" rx="6" ry="27" ${st(INK, INK, 2)}/><path d="M48 26q-6-14-14-14M52 26q6-14 14-14" ${st('', INK, 2.5)}/>`,
    snail: () => `<path d="M6 84h66c12 0 18-8 18-18V44" ${st('', '#c98a3c', 15)}/><path d="M86 42l-5-16M92 42l5-16" ${st('', INK, 3)}/><circle cx="81" cy="25" r="3" ${st(INK)}/><circle cx="97" cy="25" r="3" ${st(INK)}/><circle cx="40" cy="50" r="30" ${st('#ff8a00', INK, 3)}/><path d="${spiral}" ${st('', INK, 3)}/>`,
    thunder: () => `<path d="M24 56a17 17 0 0 1 2-34 23 23 0 0 1 44-4 19 19 0 0 1 6 38z" ${st('#6b6f86', INK, 3)}/><path d="M52 46L34 74h13l-6 22 24-32H51l9-18z" ${st('#ffd600', INK, 3)}/>`,
    rocket: () => `<g transform="rotate(40 50 50)"><path d="M40 78q10 22 20 0z" ${st('#ff8a00', INK, 3)}/><path d="M34 60l-14 18h16zM66 60l14 18H64z" ${st(COL.red, INK, 3)}/><path d="M50 4C30 26 32 56 36 78h28c4-22 6-52-14-74z" ${st('#eef1f8', INK, 3)}/><circle cx="50" cy="38" r="9" ${st('#29a3e8', INK, 3)}/></g>`,
    car: () => `<path d="M6 70V54l14-4 12-20h34l14 20 14 4v16z" ${st(COL.red, INK, 3)}/><path d="M37 37h13v13H29zM56 37h8l9 13H56z" ${st('#cfe8ff', INK, 2.5)}/><circle cx="28" cy="72" r="11" ${st(INK, INK, 2)}/><circle cx="74" cy="72" r="11" ${st(INK, INK, 2)}/><circle cx="28" cy="72" r="4" ${st('#fff')}/><circle cx="74" cy="72" r="4" ${st('#fff')}/>`,
    airplane: () => `<g transform="rotate(-18 50 50)"><path d="M46 46L30 14h12l26 32zM46 56L30 88h12l26-32z" ${st('#29a3e8', INK, 3)}/><path d="M10 40l-6-16h10l10 16z" ${st('#29a3e8', INK, 3)}/><path d="M6 51c0-7 6-11 14-11h52c14 0 24 6 24 11s-10 11-24 11H20c-8 0-14-4-14-11z" ${st('#eef1f8', INK, 3)}/><path d="M78 46h9" ${st('', INK, 4)}/></g>`,
    turtle: () => `<path d="M22 70v16M36 72v16M62 72v16M76 70v16" ${st('', '#7cc56a', 11)}/><path d="M12 66l-8 4" ${st('', '#7cc56a', 6)}/><ellipse cx="88" cy="52" rx="10" ry="9" ${st('#7cc56a', INK, 3)}/><circle cx="91" cy="50" r="2" ${st(INK)}/><path d="M10 70a40 36 0 0 1 80 0z" ${st('#2e9e44', INK, 3)}/><path d="M34 70l8-30M66 70l-8-30M42 40h16M24 56h52" ${st('', INK, 2.5)}/>`,
    /* how an instrument is played */
    hit: () => `<ellipse cx="50" cy="80" rx="38" ry="10" ${st('#ffe9a8', INK, 3)}/><path d="M86 14L54 66" ${st('', '#c98a3c', 8)}/><circle cx="52" cy="69" r="7" ${st('#c98a3c', INK, 2.5)}/><path d="M28 62l-10-8M32 50l-6-12M22 74H8" ${st('', COL.red, 5)}/>`,
    shake: () => `<path d="M58 60L78 90" ${st('', '#c98a3c', 9)}/><ellipse cx="46" cy="40" rx="20" ry="24" transform="rotate(-32 46 40)" ${st('#ff8a00', INK, 3)}/><path d="M16 22q-9 14 0 30M8 14q-12 22 0 46M76 20q9 14 0 30M86 12q12 22 0 46" ${st('', COL.blue, 5)}/>`,
    blow: () => `<circle cx="32" cy="50" r="27" ${st('#ffd9b0', INK, 3)}/><circle cx="24" cy="42" r="3.5" ${st(INK)}/><circle cx="40" cy="42" r="3.5" ${st(INK)}/><ellipse cx="52" cy="60" rx="6" ry="7" ${st('#c2473d', INK, 2.5)}/><path d="M64 60h30M66 46q14-8 26-2M66 74q14 8 26 2" ${st('', COL.blue, 5)}/>`,
    strum: () => `<path d="M6 26H94M6 44H94M6 62H94M6 80H94" ${st('', INK, 3)}/><path d="M56 8l20 0-10 28z" ${st(COL.red, INK, 3)}/><path d="M34 12v62M34 74l-9-11M34 74l9-11" ${st('', COL.blue, 5)}/>`,
    keys: () => `<rect x="8" y="46" width="84" height="46" rx="4" ${st('#fff', INK, 3)}/><path d="M29 46v46M50 46v46M71 46v46" ${st('', INK, 3)}/><rect x="22" y="46" width="14" height="26" ${st(INK, INK, 1)}/><rect x="64" y="46" width="14" height="26" ${st(INK, INK, 1)}/><path d="M50 6v30M50 36l-10-11M50 36l10-11" ${st('', COL.red, 6)}/>`,
  };
  const draw = (id, alt) => svg(DRAW[id](), '0 0 100 100', alt || id);

  /* ---------- one question: cards (and a big picture on top when o.stage is given) ----------
     o = { key, ask: [lines], cards: [{ id, html, ok, word, hear, says: [lines said when it is tapped by mistake] }], stage, clue, why: [lines] } */
  function Q(c, o) {
    const cards = (o.keep ? o.cards : c.shuffle(o.cards)).map(x => ({ id: x.id, label: x.label || x.word || x.id, ok: !!x.ok, cls: 'aq-card', html: x.html + (x.word ? `<span class="aq-word">${x.word}</span>` : ''), hear: x.hear || null, says: x.says || [] }));
    const ok = cards.find(x => x.ok), words = p => p.map(x => x.t).filter(t => t !== NOTE).join(' '), cap = o.caption || words(o.ask);
    const why = o.why || ok.says, whyT = Cap(words(why));
    const it = { key: o.key, type: o.key.split(':')[0], answer: ok.id, cards, cls: 'aq' + (o.stage ? ' aq-scene' : '') + ' n' + cards.length,
      caption: cap, prompt: o.ask, target: '<span class="aq-ask">?</span>',
      hint2: (o.clue ? [o.clue] : []).concat(o.ask), hint2Caption: o.clue ? o.clue.t : cap, hint2Drop: true,
      hint3: why, hint3Caption: (whyT ? whyT + ' ' : 'This one! ') + 'Can you tap it?',
      right: () => ({ caption: ('Yes! ' + whyT).trim(), parts: [YES].concat(why) }),
      wrong: cd => { const s = (cards.find(x => x.id === (cd && cd.id)) || {}).says || []; return { caption: s.length ? Cap(words(s)) : "Let's try another one.", parts: s.concat([TRY]) }; } };
    if (o.stage) it.board = t => `<div class="aq-board"><div class="aq-stage">${o.stage}</div><div class="cards">${t.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`;
    return it;
  }
  const others = (c, list, not, n) => c.shuffle(list.filter(x => !not.includes(x))).slice(0, n);
  const N = (c, big) => c.easy ? big - 1 : big;

  /* ---------- the words ---------- */
  const CW = { red: R('new_spy_red', 'red'), blue: R('new_spy_blue', 'blue'), green: R('new_spy_green', 'green'), yellow: R('new_spy_yellow', 'yellow'), orange: L('w_orange'), purple: L('w_purple') };
  const MIX = { orange: ['red', 'yellow'], green: ['yellow', 'blue'], purple: ['red', 'blue'] }, MIXES = Object.keys(MIX);
  const TOOL = { brush: R('wb_w_paintbrush', 'paintbrush'), crayons: L('w_crayons'), scissors: L('w_scissors'), palette: L('w_palette'), easel: L('w_easel') }, TOOLS = Object.keys(TOOL);
  const INS = { drum: R('wb_w_drum', 'drum'), guitar: R('name_guitar', 'guitar'), piano: L('w_piano'), trumpet: L('w_trumpet'), xylophone: L('w_xylophone'), tambourine: L('w_tambourine'), maracas: L('w_maracas'), harmonica: L('w_harmonica'), whistle: L('w_whistle') }, INSS = Object.keys(INS);
  const NAME = Object.assign({}, TOOL, INS), pic = x => A.img('a_' + x, NAME[x].t), pcard = (x, ok) => ({ id: x, html: pic(x), ok, label: NAME[x].t, says: [NAME[x]] });
  const ICLOSE = { drum: ['tambourine'], tambourine: ['drum'] };   // both are round with a skin on top
  /* which tool does what; a wrong card is never one that could fairly do the same job */
  const USE = { brush: ['palette', 'crayons'], crayons: ['brush'], scissors: [], palette: ['brush'], easel: [] };
  /* what you can see on an instrument; not: the ones that could fairly be an answer too */
  const LOOK = { guitar: ['piano'], piano: ['xylophone', 'harmonica'], xylophone: [], maracas: [], tambourine: ['drum'], trumpet: ['guitar', 'piano', 'maracas', 'harmonica', 'whistle'] };
  /* how each one is played. PLAY: the right ones for an action, and the ones never offered as a wrong card for it. */
  const HOW = { drum: 'hit', xylophone: 'hit', maracas: 'shake', tambourine: 'shake', trumpet: 'blow', harmonica: 'blow', whistle: 'blow', guitar: 'strum', piano: 'keys' }, ACTS = ['hit', 'shake', 'blow', 'strum', 'keys'];
  const PLAY_NOT = { hit: ['tambourine', 'piano', 'maracas'], shake: [], blow: [], strum: ['piano'], keys: ['xylophone', 'trumpet', 'harmonica', 'guitar'] };
  /* an action that is never offered as a wrong answer for this instrument (a tambourine is also hit, a trumpet has keys to press ...) */
  const ACT_NOT = Object.fromEntries(Object.keys(HOW).map(x => [x, ACTS.filter(a => PLAY_NOT[a].includes(x))]));
  const SAME_NOT = { drum: ['tambourine', 'piano', 'maracas'], xylophone: ['tambourine', 'piano', 'maracas'], tambourine: ['drum', 'xylophone', 'piano'], maracas: ['drum', 'xylophone', 'piano'], trumpet: [], harmonica: [], whistle: [] };
  /* loud and quiet things, fast and slow things: p = a painted picture, else drawn */
  const THING = { drum: { p: 1, says: INS.drum }, trumpet: { p: 1, says: INS.trumpet }, whistle: { p: 1, says: INS.whistle }, thunder: { says: L('w_thunder') },
    snowflake: { says: R('wb_w_snowflake', 'snowflake') }, feather: { says: R('rw_feather', 'feather') }, butterfly: { says: R('wb_w_butterfly', 'butterfly') }, snail: { says: R('name_snail', 'snail') },
    rocket: { says: R('rw_rocket', 'rocket') }, car: { says: R('name_car', 'car') }, airplane: { says: R('wb_w_airplane', 'airplane') }, turtle: { says: R('name_turtle', 'turtle') } };
  const tcard = (x, ok) => ({ id: x, html: THING[x].p ? pic(x) : draw(x, THING[x].says.t), ok, label: THING[x].says.t, says: [THING[x].says] });
  const SETS = { loud: ['drum', 'trumpet', 'whistle', 'thunder'], quiet: ['snowflake', 'feather', 'butterfly', 'snail'], fast: ['rocket', 'car', 'airplane'], slow: ['snail', 'turtle'] };
  const WORD = { loud: L('w_loud'), quiet: L('w_quiet'), high: L('w_high'), low: R('rw_low', 'low'), fast: R('sw_w_fast', 'fast'), slow: L('w_slow'), up: R('sw_w_up', 'up'), down: R('sw_w_down', 'down'), same: L('w_same'), different: L('w_different'), art: L('w_art'), music: L('w_music') };
  const SIGN = { loud: () => speaker(1, 3, COL.red), quiet: () => speaker(0.5, 1, COL.blue), high: () => pole(true), low: () => pole(false), fast: () => draw('rocket', 'fast'), slow: () => draw('snail', 'slow'), up: () => stairs(true), down: () => stairs(false), same: () => twin(true), different: () => twin(false), art: artSign, music: musicSign };
  const wcard = (w, ok) => ({ id: w, html: SIGN[w](), ok, word: Cap(WORD[w].t.replace('.', '')), hear: [WORD[w]], says: [WORD[w]] });
  const BTN = ['#1e73e8', '#2e9e44', '#8e24aa'];
  const scard = (i, sound, ok, says) => ({ id: 's' + i, html: button(BTN[i]), ok, label: 'sound ' + (i + 1), hear: [sound], says: says || [] });
  /* one sound, then two word cards: a = [word, sound], b = the other word */
  const hearQ = (c, key, q, a, b) => Q(c, { key, ask: [L('listen'), a[1], L(q)], cards: [wcard(a[0], true), wcard(b, false)], why: [WORD[a[0]]] });
  /* two sound cards: which one is ...? */
  const cmpQ = (c, key, w, right, wrong, other) => { const two = c.shuffle([[right, true], [wrong, false]]);   // the question plays the first card's sound, then the second's, and each card lights up in turn
    return Q(c, { key, keep: true, ask: [L('listen'), slot(two[0][0], 0), slot(two[1][0], 1), L('ask_' + w)], cards: two.map((x, i) => scard(i, x[0], x[1], x[1] ? [] : [WORD[other]])), clue: L('speakers'), why: [WORD[w]] }); };
  const colorCard = (shape, col, ok, id) => ({ id: id || col, html: thing(shape, col), ok, label: col, says: [CW[col]] });
  const UNITS = { AAB: [0, 0, 1], ABB: [0, 1, 1], ABC: [0, 1, 2] };

  const SK = [
    /* week 1: colors */
    { id: 'cfind', label: 'Finding a color by its name', kind: 'look', pool: 6, make: c => { const col = A.fresh(c, COLS, 'cfind:'), sh = c.pick(SHAPES);
      return Q(c, { key: 'cfind:' + col, ask: [L('find_color'), CW[col]], caption: NEW.find_color + ' ' + col + '.', cards: [colorCard(sh, col, true)].concat(others(c, COLS, [col], N(c, 4) - 1).map(x => colorCard(sh, x))), why: [CW[col]] }); } },
    { id: 'cmatch', label: 'Matching the same color', kind: 'look', pool: 6, make: c => { const col = A.fresh(c, COLS, 'cmatch:'), s = c.shuffle(SHAPES);
      return Q(c, { key: 'cmatch:' + col, ask: [L('same_color')], stage: thing(s[0], col), cards: [colorCard(s[1], col, true)].concat(others(c, COLS, [col], N(c, 4) - 1).map(x => colorCard(s[1], x))), why: [CW[col]] }); } },
    { id: 'codd', label: 'The one that is a different color', kind: 'look', pool: 30, make: c => { const k = A.fresh(c, COLS.flatMap(a => COLS.filter(b => b !== a).map(b => a + ':' + b)), 'codd:'), [odd, base] = k.split(':'), sh = c.pick(SHAPES);
      return Q(c, { key: 'codd:' + k, ask: [L('odd_color')], cards: [colorCard(sh, odd, true, 'odd')].concat(Array.from({ length: N(c, 4) - 1 }, (_, i) => colorCard(sh, base, false, 'same' + i))), why: [CW[odd]] }); } },
    /* week 2: mixing */
    { id: 'mix', label: 'What two colors make', kind: 'look', pool: 6, make: c => { const k = A.fresh(c, MIXES.flatMap(m => [m + ':0', m + ':1']), 'mix:'), m = k.split(':')[0], p = k.endsWith('1') ? MIX[m].slice().reverse() : MIX[m];
      return Q(c, { key: 'mix:' + k, ask: [L('mix_q')], stage: mixPic(p[0], p[1], null), cards: [colorCard('blob', m, true)].concat(others(c, MIXES, [m], N(c, 3) - 1).map(x => colorCard('blob', x))), why: [L('mix_' + m)] }); } },
    { id: 'unmix', label: 'Which two colors make a color', kind: 'look', pool: 6, make: c => { const k = A.fresh(c, MIXES.flatMap(m => [m + ':0', m + ':1']), 'unmix:'), m = k.split(':')[0], flip = k.endsWith('1');
      return Q(c, { key: 'unmix:' + k, ask: [L('unmix_q'), CW[m]], caption: NEW.unmix_q + ' ' + m + '?', cards: MIXES.map(x => { const p = flip ? MIX[x].slice().reverse() : MIX[x]; return { id: x, html: pairPic(p[0], p[1]), ok: x === m, label: MIX[x].join(' and '), says: [L('mix_' + x)] }; }), why: [L('mix_' + m)] }); } },
    { id: 'mixmiss', label: 'The missing color in a mix', kind: 'look', pool: 6, make: c => { const k = A.fresh(c, MIXES.flatMap(m => [m + ':0', m + ':1']), 'mixmiss:'), m = k.split(':')[0], i = +k.split(':')[1], shown = MIX[m][i], gone = MIX[m][1 - i];
      const third = ['red', 'yellow', 'blue'].find(x => !MIX[m].includes(x)), wrong = [third].concat(c.easy ? [] : [c.pick(MIXES.filter(x => x !== m))]);   // the other first color, and a mixed color that is not this one
      return Q(c, { key: 'mixmiss:' + k, ask: [L('miss_q')], stage: i ? mixPic(null, shown, m) : mixPic(shown, null, m), cards: [colorCard('blob', gone, true)].concat(wrong.map(x => colorCard('blob', x))), why: [L('mix_' + m)] }); } },
    /* week 3: color patterns */
    { id: 'pnext', label: 'What comes next: two colors in turn', kind: 'look', pool: 30, make: c => { const k = A.fresh(c, COLS.flatMap(a => COLS.filter(b => b !== a).map(b => a + ':' + b)), 'pnext:'), [a, b] = k.split(':'), len = c.pick([4, 5, 6]), row = Array.from({ length: len }, (_, i) => (i % 2 ? b : a)), ans = len % 2 ? b : a;
      return Q(c, { key: 'pnext:' + k, ask: [L('pat_next')], stage: beads(row.concat([null])), cards: [colorCard('circle', ans, true)].concat([colorCard('circle', ans === a ? b : a)], c.easy ? [] : others(c, COLS, [a, b], 1).map(x => colorCard('circle', x))), why: [CW[ans]] }); } },
    { id: 'pnext2', label: 'What comes next: longer patterns', kind: 'look', pool: 18, make: c => { const k = A.fresh(c, Object.keys(UNITS).flatMap(u => [0, 1, 2, 3, 4, 5].map(i => u + ':' + i)), 'pnext2:'), [u, i] = k.split(':'), cs = c.shuffle(COLS).slice(0, 3), unit = UNITS[u].map(x => cs[x]), len = 6 + (+i % 3);
      const row = Array.from({ length: len }, (_, j) => unit[j % 3]), ans = unit[len % 3], used = [...new Set(unit)];
      return Q(c, { key: 'pnext2:' + k, ask: [L('pat_next')], stage: beads(row.concat([null])), cards: [colorCard('circle', ans, true)].concat(used.filter(x => x !== ans).map(x => colorCard('circle', x)), used.length < 3 && !c.easy ? others(c, COLS, used, 1).map(x => colorCard('circle', x)) : []), why: [CW[ans]] }); } },
    { id: 'pmiss', label: 'The missing color in a pattern', kind: 'look', pool: 30, make: c => { const k = A.fresh(c, COLS.flatMap(a => COLS.filter(b => b !== a).map(b => a + ':' + b)), 'pmiss:'), [a, b] = k.split(':'), hole = c.pick([2, 3, 4]), row = Array.from({ length: 7 }, (_, i) => (i % 2 ? b : a)), ans = row[hole];
      return Q(c, { key: 'pmiss:' + k, ask: [L('miss_q')], stage: beads(row.map((x, i) => (i === hole ? null : x))), cards: [colorCard('circle', ans, true)].concat([colorCard('circle', ans === a ? b : a)], c.easy ? [] : others(c, COLS, [a, b], 1).map(x => colorCard('circle', x))), why: [CW[ans]] }); } },
    { id: 'psame', label: 'Finding the same pattern', kind: 'look', pool: 30, make: c => { const k = A.fresh(c, COLS.flatMap(a => COLS.filter(b => b !== a).map(b => a + ':' + b)), 'psame:'), [a, b] = k.split(':'), x = others(c, COLS, [a, b], 1)[0], row = [a, b, a, b, a];
      const rc = (id, r, ok) => ({ id, html: beads(r), ok, label: r.join(' ') });   // the wrong rows: the two colors the other way round, and another color in place of the first
      return Q(c, { key: 'psame:' + k, ask: [L('just_same')], stage: beads(row), cards: [rc('same', row, true), rc('swap', [b, a, b, a, b])].concat(c.easy ? [] : [rc('other', [x, b, x, b, x])]), why: [] }); } },
    /* week 4: lines */
    { id: 'lfind', label: 'Finding a kind of line by its name', kind: 'look', pool: 5, make: c => { const k = A.fresh(c, LINES, 'lfind:'), col = c.pick(COLS), lc = (x, ok) => ({ id: x, html: linePic(x, col), ok, label: x + ' line', says: [L('w_' + x)] });
      return Q(c, { key: 'lfind:' + k, ask: [L('find_the'), L('w_' + k)], caption: NEW.find_the + ' ' + NEW['w_' + k] + '.', cards: [lc(k, true)].concat(others(c, LINES, [k].concat(LCLOSE[k] || []), N(c, 4) - 1).map(x => lc(x))), why: [L('w_' + k)] }); } },
    { id: 'lmatch', label: 'Matching the same kind of line', kind: 'look', pool: 5, make: c => { const k = A.fresh(c, LINES, 'lmatch:'), cs = c.shuffle(COLS), rot = c.pick([0, 90]), lc = (x, ok) => ({ id: x, html: linePic(x, cs[1], rot), ok, label: x + ' line', says: [L('w_' + x)] });
      return Q(c, { key: 'lmatch:' + k, ask: [L('line_same')], stage: linePic(k, cs[0]), cards: [lc(k, true)].concat(others(c, LINES, [k].concat(LCLOSE[k] || []), 2).map(x => lc(x))), why: [L('w_' + k)] }); } },
    { id: 'lodd', label: 'The line that is different', kind: 'look', pool: 16, make: c => { const k = A.fresh(c, LINES.flatMap(a => LINES.filter(b => b !== a && !(LCLOSE[a] || []).includes(b)).map(b => a + ':' + b)), 'lodd:'), [odd, base] = k.split(':'), col = c.pick(COLS);
      const lc = (x, ok, id) => ({ id, html: linePic(x, col), ok, label: x + ' line', says: [L('w_' + x)] });
      return Q(c, { key: 'lodd:' + k, ask: [L('line_odd')], cards: [lc(odd, true, 'odd')].concat(Array.from({ length: N(c, 4) - 1 }, (_, i) => lc(base, false, 'same' + i))), why: [L('w_' + odd)] }); } },
    /* week 5: art tools */
    { id: 'tname', label: 'Naming art tools', kind: 'know', pool: 5, make: c => { const t = A.fresh(c, TOOLS, 'tname:');
      return Q(c, { key: 'tname:' + t, ask: [L('find_the'), TOOL[t]], caption: NEW.find_the + ' ' + TOOL[t].t + '.', cards: [pcard(t, true)].concat(others(c, TOOLS, [t], N(c, 4) - 1).map(x => pcard(x))), why: [TOOL[t]] }); } },
    { id: 'tuse', label: 'What each art tool is for', kind: 'know', pool: 5, make: c => { const t = A.fresh(c, TOOLS, 'tuse:');
      return Q(c, { key: 'tuse:' + t, ask: [L('use_' + t)], cards: [pcard(t, true)].concat(others(c, TOOLS, [t].concat(USE[t]), 2).map(x => pcard(x))), why: [TOOL[t]] }); } },
    { id: 'tart', label: 'Telling art tools from other things', kind: 'know', pool: 4, make: c => { const t = A.fresh(c, ['brush', 'crayons', 'palette', 'easel'], 'tart:');
      return Q(c, { key: 'tart:' + t, ask: [L('draw_q')], cards: [pcard(t, true)].concat(others(c, INSS, [], N(c, 4) - 1).map(x => pcard(x))), why: [TOOL[t]] }); } },
    /* week 6: instruments */
    { id: 'iname', label: 'Naming instruments', kind: 'know', pool: 9, make: c => { const t = A.fresh(c, INSS, 'iname:');
      return Q(c, { key: 'iname:' + t, ask: [L('find_the'), INS[t]], caption: NEW.find_the + ' ' + INS[t].t + '.', cards: [pcard(t, true)].concat(others(c, INSS, [t].concat(ICLOSE[t] || []), N(c, 4) - 1).map(x => pcard(x))), why: [INS[t]] }); } },
    { id: 'imusic', label: 'Telling instruments from other things', kind: 'know', pool: 8, make: c => { const t = A.fresh(c, INSS.filter(x => x !== 'whistle'), 'imusic:');   // a whistle makes a sound more than music, so it is not asked here
      return Q(c, { key: 'imusic:' + t, ask: [L('music_q')], cards: [pcard(t, true)].concat(others(c, TOOLS, [], N(c, 4) - 1).map(x => pcard(x))), why: [INS[t]] }); } },
    { id: 'ilook', label: 'Looking closely at instruments', kind: 'know', pool: 6, make: c => { const t = A.fresh(c, Object.keys(LOOK), 'ilook:');
      return Q(c, { key: 'ilook:' + t, ask: [L('look_' + t)], cards: [pcard(t, true)].concat(others(c, INSS, [t].concat(LOOK[t]), 2).map(x => pcard(x))), why: [INS[t]] }); } },
    /* week 7: how instruments are played */
    { id: 'hplay', label: 'Which instrument you hit, shake, blow, strum or press', kind: 'know', pool: 9, make: c => { const t = A.fresh(c, INSS, 'hplay:'), a = HOW[t];
      return Q(c, { key: 'hplay:' + t, ask: [L('play_' + a)], cards: [pcard(t, true)].concat(others(c, INSS.filter(x => HOW[x] !== a), PLAY_NOT[a], 2).map(x => pcard(x))), why: [L('do_' + a)] }); } },
    { id: 'haction', label: 'How an instrument is played', kind: 'know', pool: 9, make: c => { const t = A.fresh(c, INSS, 'haction:'), a = HOW[t], ac = (x, ok) => ({ id: x, html: draw(x), ok, word: { hit: 'Hit', shake: 'Shake', blow: 'Blow', strum: 'Strum', keys: 'Press' }[x], hear: [L('do_' + x)], says: [L('do_' + x)] });
      return Q(c, { key: 'haction:' + t, ask: [L('how_play')], stage: pic(t), cards: [ac(a, true)].concat(others(c, ACTS, [a].concat(ACT_NOT[t]), N(c, 3) - 1).map(x => ac(x))), why: [L('do_' + a)] }); } },
    { id: 'hsame', label: 'Instruments that are played the same way', kind: 'know', pool: 7, make: c => { const t = A.fresh(c, Object.keys(SAME_NOT), 'hsame:'), a = HOW[t], mate = c.pick(INSS.filter(x => x !== t && HOW[x] === a));
      return Q(c, { key: 'hsame:' + t, ask: [L('same_way')], stage: pic(t), cards: [pcard(mate, true)].concat(others(c, INSS.filter(x => HOW[x] !== a), SAME_NOT[t], 2).map(x => pcard(x))), why: [L('do_' + a)] }); } },
    /* week 8: loud and quiet */
    { id: 'lqhear', label: 'Hearing loud and quiet', kind: 'listen', pool: 8, make: c => { const k = A.fresh(c, [0, 1, 2, 3].flatMap(i => ['loud:' + i, 'quiet:' + i]), 'lqhear:'), [w, i] = k.split(':');
      return hearQ(c, 'lqhear:' + k, 'lq_q', [w, snd[w](+i)], w === 'loud' ? 'quiet' : 'loud'); } },
    { id: 'lqcmp', label: 'Comparing two sounds: loud or quiet', kind: 'listen', pool: 8, make: c => { const k = A.fresh(c, [0, 1, 2, 3].flatMap(i => ['loud:' + i, 'quiet:' + i]), 'lqcmp:'), [w, i] = k.split(':'), o = w === 'loud' ? 'quiet' : 'loud';
      return cmpQ(c, 'lqcmp:' + k, w, snd[w](+i), snd[o](+i), o); } },
    { id: 'lqthing', label: 'Loud things and quiet things', kind: 'know', pool: 8, make: c => { const k = A.fresh(c, SETS.loud.map(x => 'loud:' + x).concat(SETS.quiet.map(x => 'quiet:' + x)), 'lqthing:'), [w, t] = k.split(':');
      return Q(c, { key: 'lqthing:' + k, ask: [L('ask_' + w)], cards: [tcard(t, true)].concat(others(c, SETS[w === 'loud' ? 'quiet' : 'loud'], [], N(c, 3) - 1).map(x => tcard(x))), why: [THING[t].says] }); } },
    /* week 9: high and low */
    { id: 'hlhear', label: 'Hearing high and low', kind: 'listen', pool: 6, make: c => { const k = A.fresh(c, [0, 1, 2].flatMap(i => ['high:' + i, 'low:' + i]), 'hlhear:'), [w, i] = k.split(':');
      return hearQ(c, 'hlhear:' + k, 'hl_q', [w, snd[w](+i)], w === 'high' ? 'low' : 'high'); } },
    { id: 'hlcmp', label: 'Comparing two sounds: high or low', kind: 'listen', pool: 6, make: c => { const k = A.fresh(c, [0, 1, 2].flatMap(i => ['high:' + i, 'low:' + i]), 'hlcmp:'), [w, i] = k.split(':'), o = w === 'high' ? 'low' : 'high';
      return cmpQ(c, 'hlcmp:' + k, w, snd[w](+i), snd[o](c.pick([0, 1, 2])), o); } },
    { id: 'updown', label: 'Sounds that go up or down', kind: 'listen', pool: 6, make: c => { const k = A.fresh(c, [0, 1, 2].flatMap(i => ['up:' + i, 'down:' + i]), 'updown:'), [w, i] = k.split(':');
      return hearQ(c, 'updown:' + k, 'ud_q', [w, snd[w](+i)], w === 'up' ? 'down' : 'up'); } },
    /* week 10: fast and slow */
    { id: 'fshear', label: 'Hearing fast and slow', kind: 'listen', pool: 6, make: c => { const k = A.fresh(c, [0, 1, 2].flatMap(i => ['fast:' + i, 'slow:' + i]), 'fshear:'), [w, i] = k.split(':');
      return hearQ(c, 'fshear:' + k, 'fs_q', [w, snd[w](+i)], w === 'fast' ? 'slow' : 'fast'); } },
    { id: 'fscmp', label: 'Comparing two sounds: fast or slow', kind: 'listen', pool: 6, make: c => { const k = A.fresh(c, [0, 1, 2].flatMap(i => ['fast:' + i, 'slow:' + i]), 'fscmp:'), [w, i] = k.split(':'), o = w === 'fast' ? 'slow' : 'fast';
      return cmpQ(c, 'fscmp:' + k, w, snd[w](+i), snd[o](+i), o); } },
    { id: 'fsthing', label: 'Fast things and slow things', kind: 'know', pool: 5, make: c => { const k = A.fresh(c, SETS.fast.map(x => 'fast:' + x).concat(SETS.slow.map(x => 'slow:' + x)), 'fsthing:'), [w, t] = k.split(':'), opp = SETS[w === 'fast' ? 'slow' : 'fast'];
      return Q(c, { key: 'fsthing:' + k, ask: [L('ask_' + w)], cards: [tcard(t, true)].concat(others(c, opp, [], Math.min(opp.length, N(c, 3) - 1)).map(x => tcard(x))), why: [THING[t].says] }); } },
    /* week 11: same or different, and counting beats */
    { id: 'sdhear', label: 'Two sounds: the same or different', kind: 'listen', pool: 25, make: c => { const w = c.pick(['same', 'different']);   // as many "the same" as "different"
      const k = A.fresh(c, w === 'same' ? MKEYS.map(m => 'same:' + m + ':' + m) : MKEYS.flatMap(x => MKEYS.filter(y => y !== x).map(y => 'different:' + x + ':' + y)), 'sdhear:'), [, a, b] = k.split(':');
      return Q(c, { key: 'sdhear:' + k, ask: [L('listen'), snd.motif(a), snd.motif(b), L('sd_q')], cards: [wcard(w, true), wcard(w === 'same' ? 'different' : 'same', false)], why: [WORD[w]] }); } },
    { id: 'sdcopy', label: 'Finding the sound that matches', kind: 'listen', pool: 20, make: c => { const k = A.fresh(c, MKEYS.flatMap(a => MKEYS.filter(b => b !== a).map(b => a + ':' + b)), 'sdcopy:'), [a, b] = k.split(':'), third = c.easy ? [] : others(c, MKEYS, [a, b], 1);
      const cards = c.shuffle([a, b].concat(third)).map((m, i) => scard(i, snd.motif(m), m === a));
      return Q(c, { key: 'sdcopy:' + k, keep: true, ask: [L('listen'), snd.motif(a), L('copy_q')].concat(cards.map((x, i) => slot(x.hear[0], i))), cards, clue: L('speakers'), why: [] }); } },
    { id: 'count', label: 'Counting beats', kind: 'listen', pool: 15, make: c => { const k = A.fresh(c, ['drum', 'block', 'bell'].flatMap(v => [1, 2, 3, 4, 5].map(n => v + ':' + n)), 'count:'), [v, n0] = k.split(':'), n = +n0;
      const nc = (x, ok) => ({ id: 'n' + x, html: drumDots(x), ok, label: String(x), says: [R('num_' + x, String(x))] }), near = c.shuffle([1, 2, 3, 4, 5].filter(x => x !== n)).slice(0, N(c, 3) - 1);
      return Q(c, { key: 'count:' + k, ask: [L('listen'), snd.beats(v, n), L('count_q')], cards: [nc(n, true)].concat(near.map(x => nc(x))), why: [R('num_' + n, String(n))] }); } },
    /* week 12: the big review has three ways of its own */
    { id: 'rsort', label: 'For art or for music', kind: 'know', pool: 14, make: c => { const t = A.fresh(c, TOOLS.concat(INSS), 'rsort:'), w = TOOL[t] ? 'art' : 'music';
      return Q(c, { key: 'rsort:' + t, ask: [L('sort_q')], stage: pic(t), cards: [wcard(w, true), wcard(w === 'art' ? 'music' : 'art', false)], why: [WORD[w]] }); } },
    { id: 'rtwin', label: 'Matching the color and the kind of line together', kind: 'look', pool: 30, make: c => { const k = A.fresh(c, COLS.flatMap(a => LINES.map(l => a + ':' + l)), 'rtwin:'), [col, kind] = k.split(':'), col2 = others(c, COLS, [col], 1)[0], kind2 = others(c, LINES, [kind].concat(LCLOSE[kind] || []), 1)[0];
      const lc = (id, kd, cl, ok) => ({ id, html: linePic(kd, cl), ok, label: cl + ' ' + kd + ' line', says: [CW[cl], L('w_' + kd)] });
      return Q(c, { key: 'rtwin:' + k, ask: [L('just_same')], stage: linePic(kind, col), cards: [lc('same', kind, col, true), lc('color', kind, col2), lc('line', kind2, col)].concat(c.easy ? [] : [lc('both', kind2, col2)]), why: [CW[col], L('w_' + kind)] }); } },
    { id: 'rodd', label: 'The sound that is different', kind: 'listen', pool: 20, make: c => { const k = A.fresh(c, MKEYS.flatMap(a => MKEYS.filter(b => b !== a).map(b => a + ':' + b)), 'rodd:'), [odd, base] = k.split(':');
      const cards = c.shuffle([odd, base, base]).map((m, i) => scard(i, snd.motif(m), m === odd));
      return Q(c, { key: 'rodd:' + k, keep: true, ask: [L('listen')].concat(cards.map((x, i) => slot(x.hear[0], i)), [L('odd_sound')]), cards, clue: L('speakers'), why: [] }); } },
  ];

  /* ================= hands-on questions, and weeks 13 to 24 ================= */
  const fmt = v => +(+v).toFixed(1);
  const pairs = xs => xs.flatMap(a => xs.filter(b => b !== a).map(b => a + ':' + b));
  const combos = (xs, k) => (k === 0 ? [[]] : xs.flatMap((x, i) => combos(xs.slice(i + 1), k - 1).map(r => [x].concat(r))));
  const perms = xs => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms(xs.filter((_, j) => j !== i)).map(r => [x].concat(r))));
  /* every way to leave one thing out (each group keeps one at least, and at least min things stay), and leaving none out: [what is left out, [[group, thing]...]] */
  const drops = (groups, min) => { const all = Object.entries(groups).flatMap(([g, xs]) => xs.map(x => [g, x])), out = [['all', all]];
    all.forEach(([g, x]) => { if (groups[g].length > 1 && all.length - 1 >= min) out.push([x, all.filter(y => y[1] !== x)]); }); return out; };
  /* a drawing as the label of a bin: a fixed small size, so the word fits beside it */
  const lab = s => s.replace('style="display:block;width:100%;height:100%;min-height:0;flex:1 1 0"', 'style="display:block;width:min(11vmin,12vh);height:min(11vmin,12vh);flex:none"');
  const NOTEX = s => String(s || '').replace(/♪/g, '').replace(/\s+/g, ' ').trim();
  /* a hands-on item of this trail: its own key (so "not the same question again" works with A.fresh), captions without the note sign,
     and with sounds (token id -> sound): the token's sound plays when it is picked up */
  function hx(it, key, sounds) {
    it.key = key; it.hint3Caption = NOTEX(it.hint3Caption) || 'This one goes here.';
    const r0 = it.right; it.right = () => { const r = r0(); r.caption = NOTEX(r.caption) || 'Yes!'; return r; };
    const w0 = it.wrong; it.wrong = t => { const r = w0(t); r.caption = NOTEX(r.caption) || "Let's try another one."; return r; };
    const h0 = it.onHint; it.onHint = (h, api) => { h0(h, api); it.hint3Caption = NOTEX(it.hint3Caption) || 'This one goes here.'; };
    if (sounds) { it.sounds = sounds; const tap0 = it.tap;
      it.tap = (id, api) => { const r = tap0(id, api); if (sounds[id] && it.st.sel === String(id) && api && api.say) api.say([sounds[id]]); return r; }; }
    return it;
  }
  const TOKC = ['#1e73e8', '#2e9e44', '#8e24aa', '#ff8a00', '#e53935', '#00a5a8'];
  const stok = (id, j, sound, word) => ({ id, html: button(TOKC[j % TOKC.length]), label: 'sound ' + (j + 1), says: [sound].concat(word ? [word] : []) });

  /* ----- more sounds ----- */
  const LADDERS = [[196, 392, 784, 1568], [220, 440, 880, 1760], [262, 523, 1047, 2093], [247, 494, 988, 1976], [175, 349, 698, 1397]];   // each an octave above the one before
  const VOX = { drum: t => [[t, 0.25, 0, 0.85, 'drum'], [t + 0.32, 0.25, 0, 0.85, 'drum']], xylophone: t => [[t, 0.28, 1047, 0.7, 'bell'], [t + 0.32, 0.28, 1047, 0.7, 'bell']], maracas: t => [[t, 0.16, 0, 0.7, 'shake'], [t + 0.32, 0.16, 0, 0.7, 'shake']] }, VOXS = Object.keys(VOX);
  const BEATV = [[900, 'block', 0.1], [0, 'drum', 0.25], [660, 'bell', 0.35]], UNEVEN = [[0.2, 0.8, 0.25, 0.75, 0.3], [0.75, 0.2, 0.2, 0.8, 0.3], [0.3, 0.3, 0.9, 0.2, 0.7]];
  const LSP = [330, 440, 523, 392];
  const SCALE = [262, 294, 330, 349, 392, 440, 494, 523, 587, 659, 698, 784, 880], CONT = { up: [0, 2, 4, 6, 8], down: [8, 6, 4, 2, 0], same: [4, 4, 4, 4, 4], hill: [0, 3, 6, 3, 0], valley: [6, 3, 0, 3, 6] }, CONTS = Object.keys(CONT);
  const MB = [262, 392, 587, 880];   // the notes of a tune to build, low to high (drawn at four heights)
  const DANCE = i => { const b = [523, 587, 659, 698][i];
    return [1, 1.26, 1.5, 2, 1.5, 1.26, 1, 1.5].map((m, j) => [j * 0.2, 0.16, Math.round(b * m), 0.85, 'bell']).concat([0.1, 0.5, 0.9, 1.3].map(t => [t, 0.18, 0, 0.7, 'drum'])).sort((p, q) => p[0] - q[0]); };
  const SLEEP = i => { const b = [196, 220, 247, 262][i]; return [1.5, 1.26, 1, 1.26, 1].map((m, j) => [j * 0.75, 0.9, Math.round(b * m), 0.3, 'bell']); };
  Object.assign(snd, {
    pitch: f => tone('p' + f, rep(2, 0.5, 0.45, f, 0.7, 'bell')), note1: f => tone('n' + f, [[0, 0.6, f, 0.7, 'bell']]),
    voice: v => tone('v_' + v, VOX[v](0)), seq: order => tone('seq_' + order.join('_'), order.flatMap((v, j) => VOX[v](j * 1.1))),
    steady: i => { const [f, k, d] = BEATV[i % 3]; return tone('steady' + i, rep(6, i < 3 ? 0.45 : 0.6, d, f, 0.8, k)); },
    notsteady: i => { const [f, k, d] = BEATV[i % 3], g = UNEVEN[(i + Math.floor(i / 3)) % 3], ts = [0]; g.forEach(x => ts.push(ts[ts.length - 1] + x)); return tone('uneven' + i, ts.map(t => [fmt(t * 100) / 100, Math.min(d, 0.18), f, 0.8, k])); },
    long: i => tone('long' + i, [[0, 1.4, LSP[i], 0.7, 'hum']]), short: i => tone('short' + i, [[0, 0.15, LSP[i], 0.7, 'hum']]),
    lone: () => tone('lone', [[0, 0.85, 523, 0.7, 'hum']]), sone: () => tone('sone', [[0, 0.14, 523, 0.7, 'hum']]),
    rhythm: pat => { let t = 0; const n = []; for (const x of pat) { n.push([fmt(t * 100) / 100, x === 'L' ? 0.85 : 0.14, 523, 0.7, 'hum']); t += x === 'L' ? 1.05 : 0.42; } return tone('r_' + pat, n); },
    tune: (sh, o) => tone('t_' + sh + o, CONT[sh].map((x, j) => [fmt(j * 42) / 100, 0.5, SCALE[x + o], 0.7, 'bell'])),
    mtune: fs => tone('mt_' + fs.join('_'), fs.map((f, j) => [fmt(j * 65) / 100, 0.6, f, 0.7, 'bell'])),
    dance: i => tone('dance' + i, DANCE(i)), sleep: i => tone('sleep' + i, SLEEP(i)),
  });

  /* ----- more drawings ----- */
  const beadPic = col => svg(`<circle cx="50" cy="50" r="34" ${st(COL[col], INK, 4)}/>`, '0 0 100 100', col);
  /* light and dark: four shades of a color, light to dark (the third is the color itself) */
  const SHADE = { red: ['#ffcdd2', '#f28b87', '#e53935', '#8b1a17'], blue: ['#cfe2ff', '#7fb0f2', '#1e73e8', '#0d3a7a'], green: ['#c8ecd0', '#7ccb8d', '#2e9e44', '#14551f'], purple: ['#ecd0f3', '#c27fd6', '#8e24aa', '#4a1159'] }, HUES = Object.keys(SHADE);
  const PAINT = { white: '#fdfdfd', black: '#262626' };
  const swatch = hex => svg(SHAPE.square(hex), '0 0 100 100', 'a shade');
  const mixHex = (a, b) => svg(at(4, 4, 0.92, SHAPE.blob(a)) + txt(118, 72, '+', 56) + at(138, 4, 0.92, SHAPE.blob(b)) + txt(252, 70, '=', 56) + ask(272, 4, 0.92), '0 0 368 100', 'what do they make');
  /* warm and cool */
  const WARM = ['red', 'orange', 'yellow'], COOL = ['blue', 'green', 'purple'];
  const sunIcon = () => svg([0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M50 4V18" transform="rotate(${a} 50 50)" ${st('', '#ff8a00', 6)}/>`).join('') + `<circle cx="50" cy="50" r="24" ${st('#ffd600', INK, 3)}/>`, '0 0 100 100', 'warm');
  const dropIcon = () => svg(`<path d="M50 8C38 30 24 44 24 62a26 26 0 0 0 52 0C76 44 62 30 50 8z" ${st('#29a3e8', INK, 3)}/><path d="M38 64q2 12 12 14" ${st('', '#fff', 4)}/>`, '0 0 100 100', 'cool');
  /* one drawing painted with three colors */
  const TPL = {
    fish: p => `<path d="M70 50L94 30V70z" ${st(p[1], INK, 3)}/><ellipse cx="44" cy="50" rx="36" ry="24" ${st(p[0], INK, 3)}/><path d="M34 30q12-18 26-4z" ${st(p[2], INK, 3)}/><circle cx="24" cy="44" r="5" ${st('#fff', INK, 2)}/>`,
    flower: p => `<path d="M50 50V96M50 82q-18-12-24 0 8 8 24 0z" ${st(p[2], INK, 3)}/>` + [0, 72, 144, 216, 288].map(a => `<circle cx="50" cy="18" r="13" transform="rotate(${a} 50 36)" ${st(p[0], INK, 3)}/>`).join('') + `<circle cx="50" cy="36" r="11" ${st(p[1], INK, 3)}/>`,
    house: p => `<rect x="18" y="44" width="64" height="48" ${st(p[0], INK, 3)}/><polygon points="10,46 50,10 90,46" ${st(p[1], INK, 3)}/><rect x="42" y="62" width="16" height="30" ${st(p[2], INK, 3)}/><rect x="24" y="54" width="12" height="12" ${st('#fff', INK, 2)}/>`,
    balloons: p => [[28, 36, 0], [50, 26, 1], [72, 36, 2]].map(([x, y, i]) => `<path d="M${x} ${y + 20}Q${x + 4} ${y + 44} 50 96" ${st('', INK, 2)}/><ellipse cx="${x}" cy="${y}" rx="15" ry="19" ${st(p[i], INK, 3)}/>`).join(''),
  }, TPLS = Object.keys(TPL);
  const tplPic = (t, cols) => svg(TPL[t](cols.map(x => COL[x])), '0 0 100 100', t);
  /* shapes: data-main marks the shape a picture is made of */
  const tri = (x, y, s, down) => (down ? [[x, y + s], [x + 1.1 * s, y - 0.8 * s], [x - 1.1 * s, y - 0.8 * s]] : [[x, y - s], [x + 1.1 * s, y + 0.8 * s], [x - 1.1 * s, y + 0.8 * s]]).map(p => fmt(p[0]) + ',' + fmt(p[1])).join(' ');
  const SHP = {
    circle: (x, y, s, f, m) => `<circle${m ? ' data-main="1"' : ''} cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(s)}" ${st(f, INK, 3)}/>`,
    square: (x, y, s, f, m) => `<rect${m ? ' data-main="1"' : ''} x="${fmt(x - s)}" y="${fmt(y - s)}" width="${fmt(2 * s)}" height="${fmt(2 * s)}" ${st(f, INK, 3)}/>`,
    rectangle: (x, y, s, f, m, tall) => `<rect${m ? ' data-main="1"' : ''} x="${fmt(x - (tall ? 0.55 : 1) * s)}" y="${fmt(y - (tall ? 1 : 0.55) * s)}" width="${fmt((tall ? 1.1 : 2) * s)}" height="${fmt((tall ? 2 : 1.1) * s)}" ${st(f, INK, 3)}/>`,
    triangle: (x, y, s, f, m, down) => `<polygon${m ? ' data-main="1"' : ''} points="${tri(x, y, s, down)}" ${st(f, INK, 3)}/>`,
  }, SHAPES4 = Object.keys(SHP), SHCLOSE = { square: ['rectangle'], rectangle: ['square'] };   // a square is a rectangle too: never told apart here
  const SPK = { circle: R('spy_circle', 'circle'), square: R('spy_square', 'square'), triangle: R('spy_triangle', 'triangle'), rectangle: R('spy_rectangle', 'rectangle') };
  const CARD_S = { circle: [50, 50, 38], square: [50, 50, 34], triangle: [50, 54, 38], rectangle: [50, 50, 42] };
  const shapeCard = s => svg(SHP[s](...CARD_S[s], '#fff3c4'), '0 0 100 100', s);
  /* pictures made of one shape */
  const OBJ = {
    sun: ['circle', () => [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M50 4V16" transform="rotate(${a} 50 50)" ${st('', '#ff8a00', 6)}/>`).join('') + SHP.circle(50, 50, 26, '#ffd600', 1)],
    clock: ['circle', () => SHP.circle(50, 50, 40, '#fff', 1) + `<path d="M50 50V24M50 50H68" ${st('', INK, 5)}/><path d="M50 14v6M86 50h-6M50 86v-6M14 50h6" ${st('', INK, 4)}/>`],
    ball: ['circle', () => SHP.circle(50, 50, 40, '#e53935', 1) + `<path d="M12 46q38 20 76 0" ${st('', '#fff', 5)}/>`],
    window: ['square', () => SHP.square(50, 50, 38, '#cfe8ff', 1) + `<path d="M50 12V88M12 50H88" ${st('', INK, 5)}/>`],
    gift: ['square', () => SHP.square(50, 58, 34, '#e53935', 1) + `<path d="M50 24V92M16 58H84" ${st('', '#ffd600', 7)}/><path d="M50 24q-18-20-22-4 4 8 22 4zM50 24q18-20 22-4-4 8-22 4z" ${st('', '#ffd600', 4)}/>`],
    tent: ['triangle', () => SHP.triangle(50, 56, 38, '#ff8a00', 1) + `<path d="M50 18V86M50 86l-12-26" ${st('', INK, 3)}/>`],
    pizza: ['triangle', () => SHP.triangle(50, 56, 38, '#ffcf6e', 1) + `<path d="M40 60a5 5 0 1 0 0.1 0zM60 66a5 5 0 1 0 0.1 0zM50 44a5 5 0 1 0 0.1 0z" ${st('#e53935', INK, 2)}/>`],
    door: ['rectangle', () => SHP.rectangle(50, 50, 42, '#b5743f', 1, true) + `<path d="M60 52h0.1" ${st('', '#ffd600', 7)}/>`],
    book: ['rectangle', () => SHP.rectangle(50, 50, 42, '#1e73e8', 1) + `<path d="M50 28V72M16 34h28M16 44h28M56 34h28M56 44h28" ${st('', '#fff', 3)}/>`],
  }, OBJS = Object.keys(OBJ);
  const objPic = o => svg(OBJ[o][1](), '0 0 100 100', o);
  /* pictures made of two shapes (and nothing else) */
  const COMPO = {
    house: ['square+triangle', () => SHP.square(50, 68, 26, '#fff1d0') + SHP.triangle(50, 28, 24, '#e53935')],
    snowman: ['circle+circle', () => SHP.circle(50, 70, 24, '#fff') + SHP.circle(50, 31, 16, '#fff')],
    icecream: ['circle+triangle', () => SHP.triangle(50, 66, 30, '#e8b06a', 0, 1) + SHP.circle(50, 32, 22, '#ff9ccf')],
    pencil: ['rectangle+triangle', () => SHP.rectangle(42, 50, 30, '#ffd600') + `<g transform="rotate(90 80 50)">${SHP.triangle(80, 50, 12, '#ffd9a8')}</g>`],
    lollipop: ['circle+rectangle', () => SHP.rectangle(50, 74, 20, '#fff', 0, 1) + SHP.circle(50, 32, 26, '#e53935')],
    tree: ['rectangle+triangle', () => SHP.rectangle(50, 82, 12, '#a8683c', 0, 1) + SHP.triangle(50, 40, 34, '#2e9e44')],
  }, COMPOS = Object.keys(COMPO);
  const twoShapes = ab => { const [a, b] = ab.split('+'); return svg(at(0, 0, 1, SHP[a](...CARD_S[a], '#fff3c4')) + at(100, 0, 1, SHP[b](...CARD_S[b], '#fff3c4')), '0 0 200 100', a + ' and ' + b); };
  /* towers of blocks: patterns that grow */
  const TW = 13;
  const towerG = (n, col, x, base) => '<g class="tw">' + Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${base - (i + 1) * TW}" width="${TW}" height="${TW}" rx="2" ${st(COL[col], INK, 2)}/>`).join('') + '</g>';
  const towerPic = (n, col) => svg(towerG(n, col, 43.5, 96), '0 0 100 100', n + ' blocks');
  const towers = (ns, col) => svg(ns.map((n, i) => (n == null ? `<g class="tw-q"><rect x="${4 + i * 30}" y="${96 - 3 * TW}" width="${TW + 8}" height="${3 * TW}" rx="3" ${st('#fff', INK, 2, 'stroke-dasharray:4 4')}/>${txt(14 + i * 30, 86, '?', 20)}</g>` : towerG(n, col, 8 + i * 30, 96))).join(''), `0 0 ${ns.length * 30 + 6} 100`, ns.map(n => (n == null ? 'what' : n)).join(' '));
  /* butterflies: the same on both sides when each wing matches the one across */
  const WING = { l1: 'cx="29" cy="36" rx="23" ry="21"', r1: 'cx="71" cy="36" rx="23" ry="21"', l2: 'cx="33" cy="68" rx="17" ry="15"', r2: 'cx="67" cy="68" rx="17" ry="15"' };
  const wing = (w, col) => `<ellipse ${WING[w]} ${st(COL[col], INK, 3)}/>`;
  const bfly = (l1, r1, l2, r2) => svg(wing('l1', l1) + wing('r1', r1) + wing('l2', l2) + wing('r2', r2) + `<ellipse cx="50" cy="52" rx="6" ry="27" ${st(INK, INK, 2)}/><path d="M48 26q-6-14-14-14M52 26q6-14 14-14" ${st('', INK, 2.5)}/>`, '0 0 100 100', 'butterfly');
  const halfB = (side, top, bot) => svg(wing(side + '1', top) + wing(side + '2', bot) + `<path d="M50 4V96" ${st('', '#9a8fc0', 3, 'stroke-dasharray:6 6')}/>`, '0 0 100 100', 'half a butterfly');
  /* near and far: near things are big and low in the picture, far things small and higher up */
  const NFS = [[0.9, 98], [0.62, 86], [0.42, 75], [0.26, 64]];
  const NFT = {
    tree: () => `<rect x="42" y="60" width="16" height="40" ${st('#a8683c', INK, 3)}/><circle cx="50" cy="38" r="32" ${st('#2e9e44', INK, 3)}/>`,
    house: roof => `<rect x="16" y="46" width="68" height="52" ${st('#fff1d0', INK, 3)}/><polygon points="8,48 50,10 92,48" ${st(roof, INK, 3)}/><rect x="42" y="66" width="16" height="32" ${st('#a8683c', INK, 3)}/>`,
    car: () => DRAW.car(),
  }, NFTS = Object.keys(NFT);
  const nfG = (inner, k, x) => { const [s, b] = NFS[k]; return `<g class="nf" transform="translate(${fmt(x == null ? 50 - 50 * s : x)} ${fmt(b - 100 * s)}) scale(${s})">${inner}</g>`; };
  const land = inner => svg(`<rect x="0" y="0" width="100" height="56" ${st('#dff1ff')}/><rect x="0" y="56" width="100" height="44" ${st('#c5e8a6')}/>` + inner, '0 0 100 100', 'a picture');
  const nfThing = th => (th === 'house' ? NFT.house(COL.red) : NFT[th]());
  /* how things feel: painted pictures (some from other trails), and a little sign for each.
     Rough has one picture only: the painter cannot make a rock, a log or bark look rough (QA-3 item 7), so the pine cone is rough on its own.
     A group needs 3 pictures to be the "alike" ones in txodd and 2 to be a bin in txsort (TBIG, TBIN); rough is only ever the one to find or the odd one out. */
  const TEX = { soft: ['d_pillow', 'd_feather', 'm_teddy', 'w_yarn', 'd_sheep'], smooth: ['w_egg', 'm_ball', 'm_balloon', 'm_apple'], rough: ['a_pinecone'], prickly: ['a_cactus', 'a_hedgehog'] }, TEXS = Object.keys(TEX);
  const TBIG = TEXS.filter(g => TEX[g].length >= 3), TBIN = TEXS.filter(g => TEX[g].length >= 2);
  const TCLOSE = { rough: ['prickly'], prickly: ['rough'] };   // a rough thing can be a little prickly: never told apart
  const TWORD = { soft: L('w_soft'), smooth: L('w_smooth'), rough: L('w_rough'), prickly: L('w_prickly') };
  const TASK = { soft: R('new_am_world_u_soft', 'Which one feels soft?'), smooth: L('feel_smooth'), rough: L('feel_rough'), prickly: L('feel_prickly') };
  const TICON = {
    soft: () => `<path d="M22 72a16 16 0 0 1 2-30 20 20 0 0 1 36-12 18 18 0 0 1 24 14 14 14 0 0 1-4 28z" ${st('#f3ecff', INK, 3)}/>`,
    smooth: () => `<ellipse cx="50" cy="54" rx="38" ry="28" ${st('#bfe3ff', INK, 3)}/><path d="M28 44q10-12 26-12" ${st('', '#fff', 6)}/>`,
    rough: () => `<polygon points="10,70 18,40 30,46 38,22 52,34 62,18 74,36 88,30 90,72 76,80 60,74 44,82 26,76" ${st('#b9a58e', INK, 3)}/><path d="M30 60h0.1M48 52h0.1M64 60h0.1M40 68h0.1M72 50h0.1" ${st('', INK, 5)}/>`,
    prickly: () => `<path d="M50 12L58 34 80 22 70 44 92 52 70 60 80 82 58 70 50 92 42 70 20 82 30 60 8 52 30 44 20 22 42 34z" ${st('#7cc56a', INK, 3)}/>`,
  };
  const texPic = g => svg(TICON[g](), '0 0 100 100', g);
  /* ways of making art: finished art and the tools that make it */
  const WORKS = { painting: 'a_work_paint', clay: 'a_work_clay', collage: 'a_work_collage', print: 'a_work_print' }, WORKN = Object.keys(WORKS);
  const WWORD = { painting: R('wb_w_painting', 'painting'), clay: L('w_clay'), collage: L('w_collage'), print: L('w_print') };
  const MAKE = { painting: ['brush', 'palette', 'easel'], clay: ['clay'], collage: ['scissors', 'glue'], print: ['stamp'] };
  const MADE = { painting: ['brush'], clay: ['clay'], collage: ['scissors', 'glue'], print: ['stamp'] };   // what the art was made with (a palette and an easel only help)
  const MTOOL = { brush: ['a_brush', TOOL.brush], palette: ['a_palette', TOOL.palette], easel: ['a_easel', TOOL.easel], scissors: ['a_scissors', TOOL.scissors], clay: [null, L('w_clay')], glue: ['a_glue', R('wb_w_glue', 'glue')], stamp: ['a_stamp', L('w_stamp')] };
  const workOf = t => WORKN.find(w => MAKE[w].includes(t));
  /* modelling clay is drawn, not painted: every painted try read as balls, sweets, buns or worms (QA-3 item 7). A blue block and an orange lump
     with thumbprint dents, a green rolled snake in front, all sitting flat on the table */
  const clayPic = () => svg(`<ellipse cx="50" cy="86" rx="40" ry="5" ${st('#ece6f6')}/>`
    + `<path d="M14 70L17 44Q18 37 25 37L51 35Q58 35 58 42L60 67Q60 73 53 73L20 75Q14 75 14 70z" ${st('#6fa8ff', INK, 3)}/><path d="M20 43L52 41" ${st('', '#a9cdff', 3)}/>`
    + `<path d="M27 58q9-12 18 0M30 60q6-8 12 0M33 62q3-4 6 0" ${st('', '#3f6fc4', 2)}/>`
    + `<path d="M43 86Q37 85 39 75Q40 61 53 57Q60 49 70 53Q84 53 86 68Q89 82 80 86z" ${st('#ff9b4a', INK, 3)}/>`
    + `<ellipse cx="66" cy="69" rx="10" ry="6.5" ${st('#f08436')}/><path d="M58 70q8-9 16 0M61 71q5-6 10 0M64 72q2-3 4 0" ${st('', '#c95a14', 2)}/>`
    + `<rect x="10" y="78" width="32" height="10" rx="5" ${st('#7cc56a', INK, 3)}/><path d="M20 79.5v7M30 79.5v7" ${st('', '#4f9a3f', 2)}/>`, '0 0 100 100', 'clay');
  const toolPic = t => (MTOOL[t][0] ? A.img(MTOOL[t][0], MTOOL[t][1].t) : clayPic());
  const toolCard = (t, ok) => ({ id: t, html: toolPic(t), ok, label: MTOOL[t][1].t, says: [MTOOL[t][1]] });
  const workCard = (w, ok) => ({ id: w, html: A.img(WORKS[w], WWORD[w].t), ok, label: WWORD[w].t, says: [WWORD[w]] });
  /* beats, long and short, tunes, dancing and sleeping */
  const dotsRow = even => svg((even ? [10, 26, 42, 58, 74, 90] : [8, 16, 44, 52, 82, 90]).map(x => `<circle cx="${x}" cy="50" r="7" ${st(even ? '#2e9e44' : '#ff8a00', INK, 2.5)}/>`).join(''), '0 0 100 100', even ? 'steady' : 'not steady');
  const barPic = () => svg(`<rect class="rl" x="8" y="40" width="84" height="20" rx="10" ${st('#4d96ff', INK, 3)}/>`, '0 0 100 100', 'long');
  const dotPic = () => svg(`<circle class="rs" cx="50" cy="50" r="12" ${st('#ff8a00', INK, 3)}/>`, '0 0 100 100', 'short');
  const rhythmPic = pat => { let x = 6, s = '';
    for (const k of pat) { if (k === 'L') { s += `<rect class="rl" x="${x}" y="40" width="36" height="20" rx="10" ${st('#4d96ff', INK, 3)}/>`; x += 44; } else { s += `<circle class="rs" cx="${x + 9}" cy="50" r="9" ${st('#ff8a00', INK, 3)}/>`; x += 26; } }
    return svg(s, `0 0 ${x + 2} 100`, pat.split('').map(k => (k === 'L' ? 'long' : 'short')).join(' ')); };
  const contourPic = sh => { const ys = CONT[sh].map(x => 84 - x * 8.5);
    return svg(`<polyline points="${ys.map((y, j) => (12 + j * 19) + ',' + y).join(' ')}" ${st('', '#9ec5ff', 5)}/>` + ys.map((y, j) => `<circle class="cn" cx="${12 + j * 19}" cy="${y}" r="7" ${st('#4d96ff', INK, 2.5)}/>`).join(''), '0 0 100 100', sh); };
  const notePic = (h, col) => svg(`<path d="M8 20H92M8 40H92M8 60H92M8 80H92" ${st('', '#c9c2e6', 2)}/><ellipse class="nh" cx="50" cy="${80 - h * 20}" rx="15" ry="10" ${st(col, INK, 3)}/>`, '0 0 100 100', 'a note');
  const danceIcon = () => svg(at(0, 14, 0.5, SHAPE.balloon(COL.red)) + at(26, 2, 0.5, SHAPE.balloon(COL.yellow)) + at(52, 14, 0.5, SHAPE.balloon(COL.blue)) + note(30, 90, COL.purple, 0.7) + note(72, 92, COL.green, 0.7), '0 0 100 100', 'dancing');
  const sleepIcon = () => svg(`<path d="M60 14a36 36 0 1 0 26 56 30 30 0 0 1-26-56z" ${st('#ffd600', INK, 3)}/>` + txt(28, 38, 'z', 24) + txt(42, 22, 'z', 16), '0 0 100 100', 'sleeping');
  Object.assign(WORD, { steady: L('w_steady'), notsteady: L('w_notsteady'), long: R('sw_w_long', 'long'), short: R('wb_w_short', 'short'), dance: L('w_dancing'), sleep: L('w_sleeping') });
  Object.assign(SIGN, { steady: () => dotsRow(true), notsteady: () => dotsRow(false), long: barPic, short: dotPic, dance: danceIcon, sleep: sleepIcon });
  const TWHY = { up: L('t_up'), down: L('t_down'), same: L('t_same'), hill: L('t_hill'), valley: L('t_valley') };
  const NUM = n => R('num_' + n, String(n));
  const SOPP = { steady: 'notsteady', notsteady: 'steady', long: 'short', short: 'long', dance: 'sleep', sleep: 'dance' };
  /* sounds of two kinds to sort into two bins: choose 2 or 3 of each kind */
  const soundSets = (n, easy) => { const ks = easy ? [2] : [2, 3], cs = ks.flatMap(k => combos(Array.from({ length: n }, (_, i) => i), k)); return cs.flatMap(a => cs.filter(b => !easy || a.length + b.length === 4).map(b => a.join('') + '-' + b.join(''))); };
  function soundSort(c, key, kinds, n) {
    const k = A.fresh(c, soundSets(n, c.easy), key + ':'), parts = k.split('-').map(x => x.split('').map(Number)), sounds = {}, groups = {}; let j = 0;
    const order = c.shuffle(TOKC.map((_, i) => i));
    kinds.forEach((w, g) => { groups[w] = { word: Cap(WORD[w].t.replace('.', '')), html: lab(SIGN[w]()), name: WORD[w], says: WORD[w],
      items: parts[g].map(i => { const id = 't' + order[j], s = snd[w](i); sounds[id] = s; return stok(id, order[j++], s, WORD[w]); }) }; });
    const all = parts[0].length + parts[1].length;
    return hx(A.sort(c, { key, ask: [L('tap_hear'), L('put_q')], groups, n: all }), key + ':' + k, sounds);
  }
  /* put sounds in order: each token plays its sound when picked up, and the question plays them all in the order of the tray (each token lights up) */
  function soundOrder(it, sounds, askLine) { it.prompt = [L('listen')].concat(it.toks.map(t => tslot(sounds[t.id], t.id)), [askLine]); it.hint2 = [L('tap_hear'), askLine]; return it; }

  const HMEM = { hit: ['drum', 'xylophone'], shake: ['maracas', 'tambourine'], blow: ['trumpet', 'harmonica', 'whistle'], strum: ['guitar'] }, HWORD = { hit: 'Hit', shake: 'Shake', blow: 'Blow', strum: 'Strum' };
  const HSETS = [['hit', 'blow'], ['shake', 'blow'], ['strum', 'blow']];   // never hit with shake: a tambourine is shaken and hit, and maracas can be tapped
  const HVARS = HSETS.flatMap(set => drops(Object.fromEntries(set.map(a => [a, HMEM[a]])), 4).map(([out, list]) => [set.join('.') + '-' + out, set, list]));
  const MKSETS = [['painting', 'collage'], ['painting', 'clay'], ['painting', 'print'], ['collage', 'clay', 'print'], ['painting', 'collage', 'clay'], ['painting', 'collage', 'print']];
  const MKVARS = MKSETS.flatMap(set => drops(Object.fromEntries(set.map(w => [w, MAKE[w]])), 4).map(([out, list]) => [set.join('.') + '-' + out, set, list]));
  const PATS = n => Array.from({ length: 1 << n }, (_, m) => Array.from({ length: n }, (_, i) => ((m >> i) & 1 ? 'L' : 'S')).join('')).filter(p => /L/.test(p) && /S/.test(p));

  SK.push(
    /* ----- hands-on in weeks 1 to 12 ----- */
    { id: 'csort', label: 'Sorting things by color', kind: 'look', pool: 15, make: c => { const k = A.fresh(c, COLS.flatMap((a, i) => COLS.slice(i + 1).map(b => a + ':' + b)), 'csort:'), per = c.easy ? 2 : 3, groups = {};
      c.shuffle(k.split(':')).forEach(col => { groups[col] = { word: Cap(col), html: lab(thing('blob', col)), name: CW[col], says: CW[col], items: c.shuffle(SHAPES.filter(s => s !== 'blob')).slice(0, per).map(sh => ({ id: col + '_' + sh, html: thing(sh, col), label: col + ' ' + sh })) }; });
      return hx(A.sort(c, { key: 'csort', ask: L('csort_q'), groups, n: per * 2 }), 'csort:' + k); } },
    { id: 'pmake', label: 'Making the color pattern Ollie says', kind: 'look', pool: 60, make: c => { const k = A.fresh(c, pairs(COLS).flatMap(p => [p + ':ab', p + ':aabb']), 'pmake:'), [a, b, u] = k.split(':'), row = u === 'ab' ? [a, b, a, b] : [a, a, b, b];
      const said = row.map(x => CW[x]), items = row.map((col, i) => ({ id: 'b' + i, v: col, html: beadPic(col), label: col, says: [CW[col]] }));
      return hx(A.order(c, { key: 'pmake', ask: [L('pmake_q')].concat(said), cap: NEW.pmake_q + ' ' + row.join(', ') + '.', items, n: 4, clue: said, clueCap: row.map(Cap).join(', ') + '.', why: said, whyCap: row.map(Cap).join(', ') + '!' }), 'pmake:' + k); } },
    { id: 'lsort', label: 'Sorting lines by their kind', kind: 'look', pool: 16, make: c => { const k = A.fresh(c, LINES.flatMap(a => LINES.filter(b => b !== a && !(LCLOSE[a] || []).includes(b)).map(b => a + ':' + b)), 'lsort:'), per = c.easy ? 2 : 3, groups = {};
      k.split(':').forEach(kd => { groups[kd] = { word: Cap(kd), html: lab(linePicH(kd, INK)), name: L('w_' + kd), says: L('w_' + kd), items: c.shuffle(COLS).slice(0, per).map(col => ({ id: kd + '_' + col, html: linePic(kd, col), label: col + ' ' + kd + ' line' })) }; });
      return hx(A.sort(c, { key: 'lsort', ask: L('lsort_q'), groups, n: per * 2 }), 'lsort:' + k); } },
    { id: 'hsort', label: 'Sorting instruments by how they are played', kind: 'know', pool: HVARS.length, make: c => { const k = A.fresh(c, HVARS.map(v => v[0]), 'hsort:'), [, set, list] = HVARS.find(v => v[0] === k), groups = {};
      set.forEach(a => { groups[a] = { word: HWORD[a], html: lab(draw(a)), name: L('do_' + a), says: L('do_' + a), items: list.filter(x => x[0] === a).map(([, x]) => ({ id: x, html: pic(x), label: NAME[x].t, says: [NAME[x], L('do_' + a)] })) }; });
      return hx(A.sort(c, { key: 'hsort', ask: L('hsort_q'), groups, n: list.length }), 'hsort:' + k); } },
    { id: 'lqsort', label: 'Sorting loud things and quiet things', kind: 'know', pool: 16, make: c => { const per = c.easy ? 2 : 3, opts = combos(SETS.loud, per).flatMap(a => combos(SETS.quiet, per).map(b => a.join('.') + '-' + b.join('.')));
      const k = A.fresh(c, opts, 'lqsort:'), parts = k.split('-').map(x => x.split('.')), groups = {};
      ['loud', 'quiet'].forEach((w, g) => { groups[w] = { word: Cap(w), html: lab(SIGN[w]()), name: WORD[w], says: WORD[w], items: parts[g].map(x => ({ id: x, html: tcard(x).html, label: THING[x].says.t, says: [THING[x].says, WORD[w]] })) }; });
      return hx(A.sort(c, { key: 'lqsort', ask: L('put_q'), groups, n: per * 2 }), 'lqsort:' + k); } },
    { id: 'hlorder', label: 'Putting sounds in order, low to high', kind: 'listen', pool: 10, make: c => { const k = A.fresh(c, LADDERS.flatMap((_, i) => [i + ':lh', i + ':hl']), 'hlorder:'), [li, dir] = k.split(':');
      const fs = dir === 'lh' ? LADDERS[+li] : LADDERS[+li].slice().reverse(), cols = c.shuffle(TOKC.slice(0, 4)), sounds = {}, askL = L(dir === 'lh' ? 'order_lh' : 'order_hl');
      const items = fs.map((f, j) => { const id = 'p' + f; sounds[id] = snd.pitch(f); return { id, html: button(cols[j]), label: 'sound ' + (j + 1), says: [sounds[id]] }; });
      return soundOrder(hx(A.order(c, { key: 'hlorder', ask: askL, items, clue: L('tap_hear'), whyCap: '' }), 'hlorder:' + k, sounds), sounds, askL); } },
    { id: 'fssort', label: 'Sorting sounds: fast or slow', kind: 'listen', pool: 9, make: c => soundSort(c, 'fssort', ['fast', 'slow'], 3) },
    { id: 'seqorder', label: 'Putting sounds in the order they were heard', kind: 'listen', pool: 6, make: c => { const k = A.fresh(c, perms(VOXS).map(p => p.join('.')), 'seqorder:'), order = k.split('.'), sounds = {}, seq = snd.seq(order);
      const items = order.map(v => { sounds[v] = snd.voice(v); return { id: v, html: pic(v), label: NAME[v].t, says: [sounds[v], NAME[v]] }; });
      return hx(A.order(c, { key: 'seqorder', ask: [L('listen'), seq, L('seq_q')], cap: NEW.seq_q, items, n: 3, clue: [seq], clueCap: 'Listen again.', why: [seq], whyCap: '' }), 'seqorder:' + k, sounds); } },
    { id: 'amsort', label: 'Sorting things for art and for music', kind: 'know', pool: 100, make: c => { const per = c.easy ? 2 : 3, opts = combos(TOOLS, per).flatMap(a => combos(INSS, per).map(b => a.join('.') + '-' + b.join('.')));
      const k = A.fresh(c, opts, 'amsort:'), parts = k.split('-').map(x => x.split('.')), groups = {};
      ['art', 'music'].forEach((w, g) => { groups[w] = { word: Cap(w), html: lab(SIGN[w]()), name: WORD[w], says: WORD[w], items: parts[g].map(x => ({ id: x, html: pic(x), label: NAME[x].t, says: [NAME[x], WORD[w]] })) }; });
      return hx(A.sort(c, { key: 'amsort', ask: L('put_q'), groups, n: per * 2 }), 'amsort:' + k); } },

    /* ----- week 13: light and dark ----- */
    { id: 'ldfind', label: 'The lightest and the darkest shade', kind: 'look', pool: 8, make: c => { const k = A.fresh(c, HUES.flatMap(h => [h + ':light', h + ':dark']), 'ldfind:'), [h, w] = k.split(':'), pk = c.shuffle([0, 1, 2, 3]).slice(0, N(c, 3)), ans = w === 'light' ? Math.min(...pk) : Math.max(...pk);
      return Q(c, { key: 'ldfind:' + k, ask: [L(w === 'light' ? 'ask_lightest' : 'ask_darkest')], cards: pk.map(i => ({ id: 'd' + i, html: swatch(SHADE[h][i]), ok: i === ans, label: 'shade' })), why: [w === 'light' ? R('sw_w_light', 'light') : R('rw_dark', 'dark')] }); } },
    { id: 'ldmix', label: 'Adding white or black to a color', kind: 'look', pool: 8, make: c => { const k = A.fresh(c, HUES.flatMap(h => [h + ':white', h + ':black']), 'ldmix:'), [h, p] = k.split(':'), ans = p === 'white' ? 0 : 3;
      const pk = c.easy ? [ans, 3 - ans] : [0, 2, 3], wy = L(p === 'white' ? 'why_white' : 'why_black');
      return Q(c, { key: 'ldmix:' + k, ask: [L('mix_q')], stage: mixHex(SHADE[h][2], PAINT[p]), cards: pk.map(i => ({ id: 'd' + i, html: swatch(SHADE[h][i]), ok: i === ans, label: 'shade', says: i === 3 - ans ? [L(p === 'white' ? 'why_black' : 'why_white')] : [] })), why: [wy] }); } },
    { id: 'ldorder', label: 'Putting shades in order, light to dark', kind: 'look', pool: 8, make: c => { const k = A.fresh(c, HUES.flatMap(h => [h + ':ld', h + ':dl']), 'ldorder:'), [h, d] = k.split(':'), idx = d === 'ld' ? [0, 1, 2, 3] : [3, 2, 1, 0];
      return hx(A.order(c, { key: 'ldorder', ask: L(d === 'ld' ? 'order_ld' : 'order_dl'), items: idx.map(i => ({ id: 'd' + i, html: swatch(SHADE[h][i]), label: 'shade ' + (i + 1) })) }), 'ldorder:' + k); } },
    /* ----- week 14: warm and cool colors ----- */
    { id: 'wcfind', label: 'Finding a warm or a cool color', kind: 'look', pool: 6, make: c => { const col = A.fresh(c, COLS, 'wcfind:'), w = WARM.includes(col) ? 'warm' : 'cool', sh = c.pick(SHAPES);
      return Q(c, { key: 'wcfind:' + col, ask: [L('ask_' + w)], cards: [colorCard(sh, col, true)].concat(others(c, w === 'warm' ? COOL : WARM, [], N(c, 4) - 1).map(x => colorCard(sh, x))), why: [L('is_' + w)] }); } },
    { id: 'wcthing', label: 'A picture in warm colors or in cool colors', kind: 'look', pool: 8, make: c => { const k = A.fresh(c, TPLS.flatMap(t => [t + ':warm', t + ':cool']), 'wcthing:'), [t, w] = k.split(':');
      return Q(c, { key: 'wcthing:' + k, ask: [L('pic_' + w)], cards: [['warm', WARM], ['cool', COOL]].map(([id, cs]) => ({ id, html: tplPic(t, c.shuffle(cs)), ok: id === w, label: t, says: [L('is_' + id)] })), why: [L('is_' + w)] }); } },
    { id: 'wcsort', label: 'Sorting colors: warm or cool', kind: 'look', pool: 9, make: c => { const opts = c.easy ? WARM.flatMap(a => COOL.map(b => 'x' + a + '-' + b)) : [0, 1, 2, 3, 4, 5].map(r => 'r' + r), k = A.fresh(c, opts, 'wcsort:');
      const r = k[0] === 'r' ? +k.slice(1) : 0, out = k[0] === 'x' ? k.slice(1).split('-') : [], groups = {};
      [['warm', WARM, sunIcon, R('sw_w_warm', 'warm')], ['cool', COOL, dropIcon, L('w_cool')]].forEach(([w, cs, ic, nm]) => { groups[w] = { word: Cap(w), html: lab(ic()), name: nm, says: L('is_' + w),
        items: cs.filter(x => !out.includes(x)).map(col => ({ id: col, html: thing(SHAPES[(COLS.indexOf(col) + r) % SHAPES.length], col), label: col })) }; });
      return hx(A.sort(c, { key: 'wcsort', ask: L('wcsort_q'), groups, n: 6 - out.length }), 'wcsort:' + k); } },
    /* ----- week 15: shapes in pictures ----- */
    { id: 'shpic', label: 'The shape a picture is made of', kind: 'look', pool: OBJS.length, make: c => { const o = A.fresh(c, OBJS, 'shpic:'), s = OBJ[o][0];
      const sc = (x, ok) => ({ id: x, html: shapeCard(x), ok, label: x, says: [SPK[x]] });
      return Q(c, { key: 'shpic:' + o, ask: [L('what_shape')], stage: objPic(o), cards: [sc(s, true)].concat(others(c, SHAPES4, [s].concat(SHCLOSE[s] || []), N(c, 3) - 1).map(x => sc(x))), why: [SPK[s]] }); } },
    { id: 'shmake', label: 'The shapes that make a picture', kind: 'look', pool: COMPOS.length, make: c => { const o = A.fresh(c, COMPOS, 'shmake:'), ans = COMPO[o][0], [a, b] = ans.split('+');
      const all = combos(SHAPES4, 2).map(p => p.sort().join('+')).concat(SHAPES4.map(s => s + '+' + s)), swap = x => x.split('+').map(s => (SHCLOSE[s] || [s])[0]).sort().join('+');
      const wrong = others(c, all, [ans, swap(ans)].concat(all.filter(x => swap(x) === ans)), N(c, 3) - 1);
      return Q(c, { key: 'shmake:' + o, ask: [L('shmake_q')], stage: svg(COMPO[o][1](), '0 0 100 100', o), cards: [ans].concat(wrong).map(x => ({ id: x, html: twoShapes(x), ok: x === ans, label: x.replace('+', ' and ') })), why: [SPK[a], R('mt_and', 'and'), SPK[b]] }); } },
    { id: 'shsort', label: 'Sorting pictures by their shape', kind: 'look', pool: 10, make: c => { const k = A.fresh(c, pairs(SHAPES4).filter(p => !(SHCLOSE[p.split(':')[0]] || []).includes(p.split(':')[1])), 'shsort:'), per = c.easy ? 2 : 3, groups = {}; let n = 0;
      k.split(':').forEach(s => { const objs = c.shuffle(OBJS.filter(o => OBJ[o][0] === s)).slice(0, per); n += objs.length;
        groups[s] = { word: Cap(s), html: lab(shapeCard(s)), name: SPK[s], says: SPK[s], items: objs.map(o => ({ id: o, html: objPic(o), label: o })) }; });
      return hx(A.sort(c, { key: 'shsort', ask: L('shsort_q'), groups, n }), 'shsort:' + k); } },
    /* ----- week 16: patterns that grow ----- */
    { id: 'gnext', label: 'What comes next in a growing pattern', kind: 'look', pool: 7, make: c => { const k = A.fresh(c, ['g1', 'g2', 'g3', 's7', 's6', 's5', 's4'], 'gnext:'), up = k[0] === 'g', s = +k.slice(1), d = up ? 1 : -1;
      const ns = [0, 1, 2].map(i => s + d * i), ans = s + 3 * d, col = c.pick(COLS), cand = [ans - d, ans + d, ans + 2 * d, ans - 2 * d].filter(x => x >= 1 && x <= 7 && x !== ans).slice(0, N(c, 3) - 1);
      const tc = (x, ok) => ({ id: 'n' + x, html: towerPic(x, col), ok, label: x + ' blocks', says: [NUM(x)] });
      return Q(c, { key: 'gnext:' + k, ask: [L('pat_next')], stage: towers(ns.concat([null]), col), cards: [tc(ans, true)].concat(cand.map(x => tc(x))), why: [NUM(ans), L(up ? 'grow_why' : 'shrink_why')] }); } },
    { id: 'gmiss', label: 'The missing tower in a growing pattern', kind: 'look', pool: 12, make: c => { const k = A.fresh(c, ['1:4:1', '1:4:2', '2:4:1', '2:4:2', '3:4:1', '3:4:2', '1:5:1', '1:5:2', '1:5:3', '2:5:1', '2:5:2', '2:5:3'], 'gmiss:'), [s, len, hole] = k.split(':').map(Number);
      const ns = Array.from({ length: len }, (_, i) => s + i), ans = ns[hole], col = c.pick(COLS), cand = [ans - 1, ans + 1, ans + 2].filter(x => x >= 1).slice(0, N(c, 3) - 1);
      const tc = (x, ok) => ({ id: 'n' + x, html: towerPic(x, col), ok, label: x + ' blocks', says: [NUM(x)] });
      return Q(c, { key: 'gmiss:' + k, ask: [L('gmiss_q')], stage: towers(ns.map((x, i) => (i === hole ? null : x)), col), cards: [tc(ans, true)].concat(cand.map(x => tc(x))), why: [NUM(ans), L('grow_why')] }); } },
    { id: 'gorder', label: 'Putting towers in order, small to big', kind: 'look', pool: 18, make: c => { const k = A.fresh(c, [1, 2, 3].flatMap(s => COLS.map(col => s + ':' + col)), 'gorder:'), [s, col] = k.split(':');
      return hx(A.order(c, { key: 'gorder', ask: L('order_sb'), items: [0, 1, 2, 3].map(i => +s + i).map(n => ({ id: 'n' + n, html: towerPic(n, col), label: n + ' blocks', says: [NUM(n)] })), why: L('grow_why') }), 'gorder:' + k); } },
    /* ----- week 17: the same on both sides ----- */
    { id: 'symfind', label: 'Finding what is the same on both sides', kind: 'look', pool: 30, make: c => { const k = A.fresh(c, pairs(COLS), 'symfind:'), [a, b] = k.split(':'), x = others(c, COLS, [a, b], 1)[0];
      const wrong = c.shuffle([['swap', b, a], ['top', x, b], ['bot', a, x]]).slice(0, N(c, 3) - 1), bc = (id, r1, r2, ok) => ({ id, html: bfly(a, r1, b, r2), ok, label: 'butterfly' });
      return Q(c, { key: 'symfind:' + k, ask: [L('sym_q')], cards: [bc('same', a, b, true)].concat(wrong.map(w => bc(w[0], w[1], w[2]))), why: [L('w_same')] }); } },
    { id: 'symhalf', label: 'The half that makes it the same on both sides', kind: 'look', pool: 30, make: c => { const k = A.fresh(c, pairs(COLS), 'symhalf:'), [a, b] = k.split(':'), x = others(c, COLS, [a, b], 1)[0];
      const hc = (id, t, u, ok) => ({ id, html: halfB('r', t, u), ok, label: 'half a butterfly' });
      return Q(c, { key: 'symhalf:' + k, ask: [L('half_q')], stage: halfB('l', a, b), cards: [hc('same', a, b, true), hc('swap', b, a)].concat(c.easy ? [] : [hc('other', x, b)]), why: [L('w_same')] }); } },
    { id: 'symsort', label: 'Sorting: the same on both sides or not', kind: 'look', pool: 30, make: c => { const k = A.fresh(c, pairs(COLS), 'symsort:'), [a, b] = k.split(':'), per = c.easy ? 2 : 3;
      const seen = new Set([a + b]), sym = [[a, b]], asym = [];   // no two butterflies alike
      while (sym.length < per) { const [p, q] = c.shuffle(COLS); if (!seen.has(p + q)) { seen.add(p + q); sym.push([p, q]); } }
      while (asym.length < per) { const [p, q, r] = c.shuffle(COLS), w = c.pick([[p, r, q, q], [p, p, q, r], [p, q, q, p]]); if (!seen.has(w.join())) { seen.add(w.join()); asym.push(w); } }
      const groups = { same: { word: 'Same', html: lab(twin(true)), name: L('w_same'), says: L('w_same'), items: sym.map(([p, q], i) => ({ id: 'y' + i, html: bfly(p, p, q, q), label: 'butterfly' })) },
        diff: { word: 'Different', html: lab(twin(false)), name: L('w_different'), says: L('w_different'), items: asym.map((w, i) => ({ id: 'n' + i, html: bfly(...w), label: 'butterfly' })) } };
      return hx(A.sort(c, { key: 'symsort', ask: L('symsort_q'), groups, n: per * 2 }), 'symsort:' + k); } },
    /* ----- week 18: near and far ----- */
    { id: 'nfpick', label: 'Near looks big, far looks small', kind: 'look', pool: 18, make: c => { const k = A.fresh(c, NFTS.flatMap(t => ['0-2', '0-3', '1-3'].flatMap(p => [t + ':' + p + ':near', t + ':' + p + ':far'])), 'nfpick:'), [th, p, w] = k.split(':'), [ni, fi] = p.split('-').map(Number), inner0 = nfThing(th);
      const sc = (id, i) => ({ id, html: land(nfG(inner0, i)), ok: id === w, label: 'a picture', says: [L('why_' + id)] });
      return Q(c, { key: 'nfpick:' + k, ask: [L('nf_' + w)], cards: [sc('near', ni), sc('far', fi)], why: [L('why_' + w)] }); } },
    { id: 'nfwhich', label: 'Which one is near in a picture', kind: 'look', pool: 60, make: c => { const k = A.fresh(c, pairs(COLS).flatMap(p => [p + ':near', p + ':far']), 'nfwhich:'), [a, b, w] = k.split(':'), left = c.pick([0, 1]), ans = w === 'near' ? a : b;   // a is near, b is far
      const stage = land(nfG(NFT.house(COL[b]), 3, left ? 70 : 8) + nfG(NFT.house(COL[a]), 1, left ? 2 : 36));
      return Q(c, { key: 'nfwhich:' + k, ask: [L('house_' + w)], stage, cards: [a, b].map(col => ({ id: col, html: svg(NFT.house(COL[col]), '0 0 100 100', col + ' house'), ok: col === ans, label: col + ' house', says: [CW[col]] })), why: [L('why_' + w)] }); } },
    { id: 'nforder', label: 'Putting pictures in order, near to far', kind: 'look', pool: 6, make: c => { const k = A.fresh(c, NFTS.flatMap(t => [t + ':nf', t + ':fn']), 'nforder:'), [th, d] = k.split(':'), inner0 = nfThing(th);
      return hx(A.order(c, { key: 'nforder', ask: L(d === 'nf' ? 'order_nf' : 'order_fn'), items: (d === 'nf' ? [0, 1, 2, 3] : [3, 2, 1, 0]).map(i => ({ id: 'z' + i, html: land(nfG(inner0, i)), label: 'a picture' })), why: [L('why_near'), L('why_far')] }), 'nforder:' + k); } },
    /* ----- week 19: how things feel ----- */
    { id: 'txfind', label: 'Soft, smooth, rough or prickly', kind: 'know', pool: 12, make: c => { const k = A.fresh(c, TEXS.flatMap(g => TEX[g].map(p => g + ':' + p)), 'txfind:'), [g, p] = k.split(':');
      const pool = TEXS.filter(x => x !== g && !(TCLOSE[g] || []).includes(x)).flatMap(x => TEX[x].map(q => [x, q])), tc = (x, q, ok) => ({ id: q, html: A.img(q, ''), ok, label: 'picture', says: [TWORD[x]] });
      return Q(c, { key: 'txfind:' + k, ask: [TASK[g]], cards: [tc(g, p, true)].concat(c.shuffle(pool).slice(0, N(c, 4) - 1).map(([x, q]) => tc(x, q))), why: [TWORD[g]] }); } },
    { id: 'txodd', label: 'The one that feels different', kind: 'know', pool: 6, make: c => { const k = A.fresh(c, TBIG.flatMap(b => TEXS.filter(o => o !== b && !(TCLOSE[b] || []).includes(o)).map(o => b + ':' + o)), 'txodd:'), [b, o] = k.split(':');
      const tc = (x, q, ok) => ({ id: q, html: A.img(q, ''), ok, label: 'picture', says: [TWORD[x]] });
      return Q(c, { key: 'txodd:' + k, ask: [L('feel_odd')], cards: [tc(o, c.pick(TEX[o]), true)].concat(c.shuffle(TEX[b]).slice(0, N(c, 4) - 1).map(q => tc(b, q))), why: [TWORD[o]] }); } },
    { id: 'txsort', label: 'Sorting things by how they feel', kind: 'know', pool: 6, make: c => { const k = A.fresh(c, pairs(TBIN).filter(p => !(TCLOSE[p.split(':')[0]] || []).includes(p.split(':')[1])), 'txsort:'), per = c.easy ? 2 : 3, groups = {}; let n = 0;
      k.split(':').forEach(g => { const ps = c.shuffle(TEX[g]).slice(0, per); n += ps.length; groups[g] = { word: Cap(g), html: lab(texPic(g)), name: TWORD[g], says: TWORD[g], items: ps.map(p => ({ id: p, html: A.img(p, ''), label: 'picture' })) }; });
      return hx(A.sort(c, { key: 'txsort', ask: L('txsort_q'), groups, n }), 'txsort:' + k); } },
    /* ----- week 20: ways of making art ----- */
    { id: 'mkhow', label: 'What a piece of art was made with', kind: 'know', pool: 5, make: c => { const k = A.fresh(c, WORKN.flatMap(w => MADE[w].map(t => w + ':' + t)), 'mkhow:'), [w, t] = k.split(':');
      const wrong = c.shuffle(WORKN.filter(x => x !== w)).slice(0, N(c, 3) - 1).map(x => c.pick(MADE[x]));
      return Q(c, { key: 'mkhow:' + k, ask: [L('made_with')], stage: A.img(WORKS[w], WWORD[w].t), cards: [toolCard(t, true)].concat(wrong.map(x => toolCard(x))), why: [MTOOL[t][1]] }); } },
    { id: 'mkwhat', label: 'What a tool can make', kind: 'know', pool: 7, make: c => { const t = A.fresh(c, Object.keys(MTOOL), 'mkwhat:'), w = workOf(t);
      return Q(c, { key: 'mkwhat:' + t, ask: [L('make_what')], stage: toolPic(t), cards: [workCard(w, true)].concat(others(c, WORKN, [w], N(c, 3) - 1).map(x => workCard(x))), why: [WWORD[w]] }); } },
    { id: 'mksort', label: 'Sorting tools by the art they make', kind: 'know', pool: MKVARS.length, make: c => { const k = A.fresh(c, MKVARS.map(v => v[0]), 'mksort:'), [, set, list] = MKVARS.find(v => v[0] === k), groups = {};
      set.forEach(w => { groups[w] = { word: Cap(w), pic: WORKS[w], name: WWORD[w], says: WWORD[w], items: list.filter(x => x[0] === w).map(([, t]) => ({ id: 't_' + t, html: toolPic(t), label: MTOOL[t][1].t, says: [MTOOL[t][1], WWORD[w]] })) }; });
      return hx(A.sort(c, { key: 'mksort', ask: L('mksort_q'), groups, n: list.length }), 'mksort:' + k); } },
    /* ----- week 21: a steady beat ----- */
    { id: 'sbhear', label: 'Hearing a steady beat', kind: 'listen', pool: 12, make: c => { const k = A.fresh(c, [0, 1, 2, 3, 4, 5].flatMap(i => ['steady:' + i, 'notsteady:' + i]), 'sbhear:'), [w, i] = k.split(':');
      return hearQ(c, 'sbhear:' + k, 'sb_q', [w, snd[w](+i)], SOPP[w]); } },
    { id: 'sbcmp', label: 'Comparing two beats: steady or not', kind: 'listen', pool: 12, make: c => { const k = A.fresh(c, [0, 1, 2, 3, 4, 5].flatMap(i => ['steady:' + i, 'notsteady:' + i]), 'sbcmp:'), [w, i] = k.split(':'), o = SOPP[w];
      return cmpQ(c, 'sbcmp:' + k, w, snd[w](+i), snd[o](+i), o); } },
    { id: 'sbsort', label: 'Sorting beats: steady or not', kind: 'listen', pool: 100, make: c => soundSort(c, 'sbsort', ['steady', 'notsteady'], 6) },
    /* ----- week 22: long and short sounds ----- */
    { id: 'lshear', label: 'Hearing long and short sounds', kind: 'listen', pool: 8, make: c => { const k = A.fresh(c, [0, 1, 2, 3].flatMap(i => ['long:' + i, 'short:' + i]), 'lshear:'), [w, i] = k.split(':');
      return hearQ(c, 'lshear:' + k, 'ls_q', [w, snd[w](+i)], SOPP[w]); } },
    { id: 'lscmp', label: 'Comparing two sounds: long or short', kind: 'listen', pool: 8, make: c => { const k = A.fresh(c, [0, 1, 2, 3].flatMap(i => ['long:' + i, 'short:' + i]), 'lscmp:'), [w, i] = k.split(':'), o = SOPP[w];
      return cmpQ(c, 'lscmp:' + k, w, snd[w](+i), snd[o](+i), o); } },
    { id: 'rhypic', label: 'The picture of a rhythm', kind: 'listen', pool: 6, make: c => { const all = PATS(c.easy ? 3 : 4), p = A.fresh(c, all, 'rhypic:');
      const rc = (x, ok) => ({ id: x, html: rhythmPic(x), ok, label: x.split('').map(q => (q === 'L' ? 'long' : 'short')).join(' ') });
      return Q(c, { key: 'rhypic:' + p, ask: [L('listen'), snd.rhythm(p), L('rhy_q')], cards: [rc(p, true)].concat(others(c, all, [p], N(c, 3) - 1).map(x => rc(x))), why: [snd.rhythm(p)] }); } },
    { id: 'rhybuild', label: 'Building a rhythm in the order it was heard', kind: 'listen', pool: 6, make: c => { const n = c.easy ? 3 : 4, p = A.fresh(c, PATS(n), 'rhybuild:'), r = snd.rhythm(p), sounds = {};
      const items = p.split('').map((q, i) => { const id = 'r' + i; sounds[id] = q === 'L' ? snd.lone() : snd.sone(); return { id, v: q, html: q === 'L' ? barPic() : dotPic(), label: q === 'L' ? 'long' : 'short', says: [sounds[id], WORD[q === 'L' ? 'long' : 'short']] }; });
      return hx(A.order(c, { key: 'rhybuild', ask: [L('listen'), r, L('seq_q')], cap: NEW.seq_q, items, n, clue: [r], clueCap: 'Listen again.', why: [r], whyCap: '' }), 'rhybuild:' + p, sounds); } },
    /* ----- week 23: tunes go up and down ----- */
    { id: 'mshape', label: 'The shape of a tune', kind: 'listen', pool: 20, make: c => { const k = A.fresh(c, CONTS.flatMap(s => [0, 1, 2, 3].map(o => s + ':' + o)), 'mshape:'), [sh, o] = k.split(':');
      const cc = (x, ok) => ({ id: x, html: contourPic(x), ok, label: 'a tune', says: [TWHY[x]] });
      return Q(c, { key: 'mshape:' + k, ask: [L('listen'), snd.tune(sh, +o), L('tune_q')], cards: [cc(sh, true)].concat(others(c, CONTS, [sh], N(c, 3) - 1).map(x => cc(x))), why: [TWHY[sh]] }); } },
    { id: 'mfind', label: 'The tune that matches a picture', kind: 'listen', pool: 20, make: c => { const k = A.fresh(c, CONTS.flatMap(s => [0, 1, 2, 3].map(o => s + ':' + o)), 'mfind:'), [sh, o] = k.split(':');
      const cards = c.shuffle([sh].concat(others(c, CONTS, [sh], N(c, 3) - 1))).map((x, i) => scard(i, snd.tune(x, +o), x === sh, [TWHY[x]]));
      return Q(c, { key: 'mfind:' + k, keep: true, ask: [L('tune_pic_q')].concat(cards.map((x, i) => slot(x.hear[0], i))), stage: contourPic(sh), cards, clue: L('speakers'), why: [TWHY[sh]] }); } },
    { id: 'mbuild', label: 'Building a tune in the order it was heard', kind: 'listen', pool: 24, make: c => { const n = c.easy ? 3 : 4, opts = combos(MB, n).flatMap(perms).map(x => x.join('.')), k = A.fresh(c, opts, 'mbuild:'), fs = k.split('.').map(Number), tune = snd.mtune(fs), sounds = {};
      const items = fs.map((f, i) => { const id = 'p' + f; sounds[id] = snd.note1(f); return { id, html: notePic(MB.indexOf(f), TOKC[MB.indexOf(f)]), label: 'a note', says: [sounds[id]] }; });
      return hx(A.order(c, { key: 'mbuild', ask: [L('listen'), tune, L('seq_q')], cap: NEW.seq_q, items, n, clue: [tune], clueCap: 'Listen again.', why: [tune], whyCap: '' }), 'mbuild:' + k, sounds); } },
    /* ----- week 24: music for dancing, music for sleeping ----- */
    { id: 'mdhear', label: 'Music for dancing or for sleeping', kind: 'listen', pool: 8, make: c => { const k = A.fresh(c, [0, 1, 2, 3].flatMap(i => ['dance:' + i, 'sleep:' + i]), 'mdhear:'), [w, i] = k.split(':');
      return hearQ(c, 'mdhear:' + k, 'md_q', [w, snd[w](+i)], SOPP[w]); } },
    { id: 'mdcmp', label: 'Comparing two pieces of music: dancing or sleeping', kind: 'listen', pool: 8, make: c => { const k = A.fresh(c, [0, 1, 2, 3].flatMap(i => ['dance:' + i, 'sleep:' + i]), 'mdcmp:'), [w, i] = k.split(':'), o = SOPP[w];
      return cmpQ(c, 'mdcmp:' + k, w, snd[w](+i), snd[o](c.pick([0, 1, 2, 3])), o); } },
    { id: 'mdsort', label: 'Sorting music: dancing or sleeping', kind: 'listen', pool: 100, make: c => soundSort(c, 'mdsort', ['dance', 'sleep'], 4) },
  );
  A.game({ id: 'ama', how: R('new_am_feel_how', 'Listen to Ollie, then tap the picture.'), level: 'K', skills: SK, newLines: NEW });
  const KIND = Object.fromEntries(SK.map(s => [s.id, s.kind]));

  /* ---------- the twenty-four weeks ----------
     a step: [title, what Ollie says, lesson picture, days]; days: five days of two or three stops; a stop: [game, level, skills, questions, kind].
     week(a, b, c, r4, r5, cn, h): a, b, c are the week's own ways of asking (each a list of skills), r4 and r5 are skills of earlier weeks,
     h (optional) a hands-on way of the week that is met from day 2 on.
       day 1 learn it: a, then b            day 2 practise: b, (h,) then a and b in turn
       day 3 a new way: c, then c and a     day 4 mix it up: the whole week, (h,) then earlier weeks
       day 5 show what you know: a and b, c (and h), then earlier weeks */
  const stop = (skills, n) => ['ama', 'K', skills, n, KIND[skills[0]]];
  const week = (a, b, c, r4, r5, cn, h) => [
    [stop(a, 5), stop(b, 5)],
    h ? [stop(b, 4), stop(h, 4), stop(a.concat(b), 4)] : [stop(b, 5), stop(a.concat(b), 6)],
    [stop(c, cn || 5), stop(c.concat(a), 6)],
    h ? [stop(a.concat(b, c), 5), stop(h, 3), stop(r4 || c.concat(a), 5)] : [stop(a.concat(b, c), 6), stop(r4 || c.concat(a), 6)],
    [stop(a.concat(b), 4), stop(h ? c.concat(h) : c, 4), stop(r5 || a.concat(b, c), 4)],
  ];
  /* lesson pictures that are drawn (the others are painted pictures) */
  const wide = (inner, vb) => `<svg viewBox="${vb}" role="img" aria-hidden="true">${inner}</svg>`, inner = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, '');
  const LP = {
    mix: () => wide(inner(mixPic('red', 'yellow', 'orange')), '0 0 368 100'),
    pattern: () => wide(inner(beads(['red', 'blue', 'red', 'blue', 'red', 'blue', null])), '0 0 288 48'),
    lines: () => wide(LINES.map((k, i) => at(i * 104, 0, 1, inner(linePic(k, COLS[[0, 2, 3, 5, 4][i]])))).join(''), '0 0 516 100'),
    loud: () => wide(at(0, 0, 1, inner(speaker(1, 3, COL.red))) + at(120, 0, 1, inner(speaker(0.5, 1, COL.blue))), '0 0 220 100'),
    high: () => wide(at(0, 0, 1, inner(pole(true))) + at(120, 0, 1, inner(pole(false))), '0 0 220 100'),
    fast: () => wide(at(0, 0, 1, DRAW.rocket()) + at(120, 0, 1, DRAW.snail()), '0 0 220 100'),
    same: () => wide(at(0, 0, 1, inner(twin(true))) + at(120, 0, 1, inner(twin(false))), '0 0 220 100'),
    shades: () => wide(SHADE.blue.map((x, i) => at(i * 104, 0, 1, SHAPE.blob(x))).join(''), '0 0 412 100'),
    warm: () => wide(at(0, 0, 1, inner(sunIcon())) + at(120, 0, 1, inner(dropIcon())), '0 0 220 100'),
    shapes: () => wide(COMPO.house[1]() + at(110, 0, 1, OBJ.sun[1]()) + at(220, 0, 1, OBJ.tent[1]()), '0 0 320 100'),
    grow: () => wide(inner(towers([1, 2, 3, 4], 'green')), '0 0 126 100'),
    sym: () => wide(inner(bfly('orange', 'orange', 'yellow', 'yellow')), '0 0 100 100'),
    near: () => wide(inner(land(nfG(NFT.tree(), 3, 66) + nfG(NFT.tree(), 0, 0))), '0 0 100 100'),
    feel: () => wide(TEXS.map((g, i) => at(i * 104, 0, 1, TICON[g]())).join(''), '0 0 412 100'),
    beat: () => wide(inner(dotsRow(true)), '0 0 100 100'),
    rhythm: () => wide(inner(rhythmPic('LSSL')), '0 0 148 100'),
    tune: () => wide(inner(contourPic('hill')), '0 0 100 100'),
    mood: () => wide(at(0, 0, 1, inner(danceIcon())) + at(120, 0, 1, inner(sleepIcon())), '0 0 220 100'),
  };
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.art = { id: 'art', name: 'Art & Music', sub: 'Ages 3 to 6', icon: 'ic_art', col: '#ff9f43', per: 4,
    lands: [['Color Garden', '#ff6fa8'], ['Studio Street', '#3fc46a'], ['Music Hill', '#4d96ff'], ['Shade Studio', '#b07cf0'], ['Maker Meadow', '#2ec4b6'], ['Rhythm River', '#ffb020']],
    kinds: { look: ['Look', '#ff9f43', 'a_palette'], know: ['Think', '#3fc46a', 'a_easel'], listen: ['Listen', '#4d96ff', 'a_xylophone'] },
    steps: [
      ['Colors', 'Red, yellow, blue. Green, orange, purple. Colors are everywhere! Let\'s find them all.', 'a_crayons', week(['cfind'], ['cmatch'], ['codd'], null, null, null, ['csort'])],
      ['Mixing colors', 'Two colors can mix to make a new color! Red and yellow make orange. Yellow and blue make green. Red and blue make purple.', LP.mix, week(['mix'], ['unmix'], ['mixmiss'], ['cfind', 'codd'], ['cmatch', 'cfind'])],
      ['Color patterns', 'Red, blue, red, blue. That is a pattern! A pattern goes again and again. What comes next?', LP.pattern, week(['pnext'], ['pnext2'], ['pmiss', 'psame'], ['mix', 'cfind'], ['unmix', 'codd', 'csort'], null, ['pmake'])],
      ['Lines', 'Lines can be straight, wavy, or zigzag. Some lines are curly, and some are made of dots.', LP.lines, week(['lfind'], ['lmatch'], ['lodd'], ['pnext', 'mix'], ['pmiss', 'cmatch', 'pmake'], null, ['lsort'])],
      ['Art tools', 'Artists use tools. A paintbrush paints. Crayons color. Scissors cut. A palette holds the paint, and an easel holds up the picture.', 'a_easel', week(['tname'], ['tuse'], ['tart'], ['lfind', 'pnext2'], ['mixmiss', 'lodd', 'lsort'], 4)],
      ['Instruments', 'Instruments make music! A drum, a guitar, a piano, a trumpet, and many more. Let\'s learn their names.', 'a_guitar', week(['iname'], ['imusic'], ['ilook'], ['tname', 'lfind'], ['tuse', 'mix'])],
      ['How we play', 'We hit a drum. We shake maracas. We blow into a trumpet. We strum a guitar, and we press the keys of a piano.', 'a_maracas', week(['hplay'], ['haction'], ['hsame'], ['iname', 'tuse'], ['ilook', 'pnext'], null, ['hsort'])],
      ['Loud and quiet', 'Some sounds are loud, like thunder. Some sounds are quiet, like a whisper. Listen!', LP.loud, week(['lqhear'], ['lqthing'], ['lqcmp'], ['hplay', 'iname'], ['haction', 'lmatch', 'hsort'], null, ['lqsort'])],
      ['High and low', 'Some sounds are high, like a little bird singing. Some sounds are low, like a big bear growling. Listen!', LP.high, week(['hlhear'], ['hlcmp'], ['updown'], ['lqhear', 'hplay'], ['lqthing', 'imusic', 'lqsort'], null, ['hlorder'])],
      ['Fast and slow', 'Music can go fast, like a rocket. Music can go slow, like a snail. Listen to the beat!', LP.fast, week(['fshear'], ['fsthing'], ['fscmp'], ['hlhear', 'lqhear'], ['updown', 'hsame', 'hlorder'], null, ['fssort'])],
      ['Same or different?', 'Music has patterns too. Listen carefully. Are two sounds the same, or different? And how many beats can you count?', LP.same, week(['sdhear'], ['count'], ['sdcopy'], ['fshear', 'hlhear'], ['fsthing', 'lqcmp', 'fssort'], null, ['seqorder'])],
      ['Big review', 'You know so much about art and music! Let\'s play a little of everything.', 'a_palette', [
        [stop(['rsort'], 5), stop(['cfind', 'mix', 'pnext'], 6)],
        [stop(['rtwin'], 4), stop(['amsort'], 4), stop(['lfind', 'tuse', 'iname'], 4)],
        [stop(['rodd'], 5), stop(['hplay', 'lqhear', 'hlhear'], 6)],
        [stop(['rsort', 'rtwin', 'rodd'], 5), stop(['amsort', 'seqorder'], 3), stop(['fshear', 'sdhear', 'count'], 5)],
        [stop(['unmix', 'lodd', 'pmiss', 'tname'], 4), stop(['haction', 'ilook', 'imusic', 'hsame'], 4), stop(['updown', 'sdcopy', 'lqthing', 'fsthing'], 4)],
      ]],
      ['Light and dark', 'Colors can be light or dark. Add white to make a color lighter. Add black to make it darker.', LP.shades, week(['ldfind'], ['ldmix'], ['ldorder'], ['cfind', 'mix'], ['csort', 'unmix'], 4)],
      ['Warm and cool', 'Red, orange and yellow are warm colors, like the sun. Blue, green and purple are cool colors, like water.', LP.warm, week(['wcfind'], ['wcthing'], ['wcsort'], ['ldfind', 'codd'], ['ldorder', 'mixmiss'], 4)],
      ['Shapes in pictures', 'Look closely! Pictures are made of shapes. A sun is a circle. A window is a square. A tent is a triangle.', LP.shapes, week(['shpic'], ['shmake'], ['shsort'], ['wcfind', 'lfind'], ['wcsort', 'ldmix'], 4)],
      ['Patterns that grow', 'Some patterns grow! One block, two blocks, three blocks. There is one more each time. What comes next?', LP.grow, week(['gnext'], ['gmiss'], ['gorder'], ['pnext', 'shpic'], ['pmake', 'shmake'], 4)],
      ['Same on both sides', 'Look at a butterfly. Its two sides match! Fold it in the middle, and both halves are the same.', LP.sym, week(['symfind'], ['symhalf'], ['symsort'], ['gnext', 'wcthing'], ['gorder', 'lodd'], 4)],
      ['Near and far', 'In a picture, things that are near look big. Things that are far away look small, and sit higher up.', LP.near, week(['nfpick'], ['nfwhich'], ['nforder'], ['symfind', 'tuse'], ['symhalf', 'gmiss'], 4)],
      ['How does it feel?', 'Touch and feel! A pillow is soft. An egg is smooth. A pine cone is rough. A cactus is prickly. Ouch!', LP.feel, week(['txfind'], ['txodd'], ['txsort'], ['nfpick', 'lqthing'], ['nforder', 'ilook'], 4)],
      ['Ways to make art', 'We can make art in many ways. Paint a picture. Shape clay with your hands. Cut and glue a collage. Press a stamp to make a print.', 'a_brush', week(['mkhow'], ['mkwhat'], ['mksort'], ['txfind', 'tname'], ['tuse', 'txodd'], 4)],
      ['A steady beat', 'Music has a beat, like a ticking clock or your heartbeat. A steady beat goes on and on, the same every time. Clap along!', LP.beat, week(['sbhear'], ['sbcmp'], ['sbsort'], ['count', 'fshear'], ['fssort', 'lqcmp'], 4)],
      ['Long and short', 'Some sounds are long, like a slow hum. Some sounds are short, like a quick tap. Long and short sounds together make a rhythm.', LP.rhythm, week(['lshear'], ['lscmp'], ['rhypic'], ['sbhear', 'sdhear'], ['sbcmp', 'seqorder'], null, ['rhybuild'])],
      ['Tunes go up and down', 'A tune is made of notes. Notes can go up, go down, or stay the same. Some tunes go up a hill, then come back down!', LP.tune, week(['mshape'], ['mfind'], ['mbuild'], ['updown', 'hlcmp'], ['hlorder', 'lshear'], 4)],
      ['Music for moods', 'Music can make us feel different ways. Fast, bouncy music makes us want to dance. Slow, quiet music helps us rest and sleep.', LP.mood, week(['mdhear'], ['mdcmp'], ['mdsort'], ['fscmp', 'lqhear', 'mshape'], ['rhypic', 'sbsort'], 4)],
    ] };
  LG.artSounds = { wav, SOUNDS, SR };   // for tools/t-map-art.js: the notes of every sound, so the test can measure them
})(window.LG = window.LG || {});

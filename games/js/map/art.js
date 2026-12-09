/* Art & Music: a trail of Ollie's Adventure Map (js/trail.js). Ages 3 to 6. Twelve weeks of five days.
   Art: colors, mixing two colors, color patterns, kinds of lines, art tools. Music: instruments and how they are played,
   loud and quiet, high and low, fast and slow, same or different, counting beats.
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
    const e = document.querySelector('[data-act="k-card"][data-id="s' + i + '"]'); if (!e || !e.style) return;
    const off = () => document.querySelectorAll('[data-act="k-card"]').forEach(x => { if (x.style) { x.style.transform = ''; x.style.boxShadow = ''; } });
    off(); clearTimeout(litT); e.style.transition = 'transform .15s, box-shadow .15s'; e.style.transform = 'scale(1.07)'; e.style.boxShadow = '0 0 0 1.4vmin #ffd600';
    litT = setTimeout(off, sec * 1250 + 150);   // a little longer than the sound (the first hint plays it more slowly)
  }
  function slot(part, i) {
    const k = part.k + '_c' + i, P = LG.audioPack, id = part.k.slice(9);
    if (!(k in P)) Object.defineProperty(P, k, { configurable: true, enumerable: false, get() { light(i, LEN[id]); return P[part.k]; } });
    return { k, t: NOTE };
  }
  const rep = (n, gap, d, f, v, kind) => Array.from({ length: n }, (_, i) => [i * gap, d, f, v, kind]);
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
  const linePic = (kind, col, rot) => svg(`<g transform="rotate(${rot || 0} 50 50)">` + (kind === 'dotted' ? [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${12 + i * 15.2}" cy="50" r="5" ${st(COL[col])}/>`).join('') : `<path d="${LPATH[kind]}" ${st('', COL[col], 7)}/>`) + '</g>', '0 0 100 100', kind + ' line');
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
  A.game({ id: 'ama', how: R('new_am_feel_how', 'Listen to Ollie, then tap the picture.'), level: 'K', skills: SK, newLines: NEW });
  const KIND = Object.fromEntries(SK.map(s => [s.id, s.kind]));

  /* ---------- the twelve weeks ----------
     a step: [title, what Ollie says, lesson picture, days]; days: five days of two or three stops; a stop: [game, level, skills, questions, kind].
     week(a, b, c, r4, r5): a, b, c are the week's own ways of asking (each a list of skills), r4 and r5 are skills of earlier weeks.
       day 1 learn it: a, then b            day 2 practise: b, then a and b in turn
       day 3 a new way: c, then c and a     day 4 mix it up: the whole week, then earlier weeks
       day 5 show what you know: a and b, c, then earlier weeks */
  const stop = (skills, n) => ['ama', 'K', skills, n, KIND[skills[0]]];
  const week = (a, b, c, r4, r5, cn) => [
    [stop(a, 5), stop(b, 5)],
    [stop(b, 5), stop(a.concat(b), 6)],
    [stop(c, cn || 5), stop(c.concat(a), 6)],
    [stop(a.concat(b, c), 6), stop(r4 || c.concat(a), 6)],
    [stop(a.concat(b), 4), stop(c, 4), stop(r5 || a.concat(b, c), 4)],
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
  };
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.art = { id: 'art', name: 'Art & Music', sub: 'Ages 3 to 6', icon: 'ic_art', col: '#ff9f43', per: 4,
    lands: [['Color Garden', '#ff6fa8'], ['Studio Street', '#3fc46a'], ['Music Hill', '#4d96ff']],
    kinds: { look: ['Look', '#ff9f43', 'a_palette'], know: ['Think', '#3fc46a', 'a_easel'], listen: ['Listen', '#4d96ff', 'a_xylophone'] },
    steps: [
      ['Colors', 'Red, yellow, blue. Green, orange, purple. Colors are everywhere! Let\'s find them all.', 'a_crayons', week(['cfind'], ['cmatch'], ['codd'])],
      ['Mixing colors', 'Two colors can mix to make a new color! Red and yellow make orange. Yellow and blue make green. Red and blue make purple.', LP.mix, week(['mix'], ['unmix'], ['mixmiss'], ['cfind', 'codd'], ['cmatch', 'cfind'])],
      ['Color patterns', 'Red, blue, red, blue. That is a pattern! A pattern goes again and again. What comes next?', LP.pattern, week(['pnext'], ['pnext2'], ['pmiss', 'psame'], ['mix', 'cfind'], ['unmix', 'codd'])],
      ['Lines', 'Lines can be straight, wavy, or zigzag. Some lines are curly, and some are made of dots.', LP.lines, week(['lfind'], ['lmatch'], ['lodd'], ['pnext', 'mix'], ['pmiss', 'cmatch'])],
      ['Art tools', 'Artists use tools. A paintbrush paints. Crayons color. Scissors cut. A palette holds the paint, and an easel holds up the picture.', 'a_easel', week(['tname'], ['tuse'], ['tart'], ['lfind', 'pnext2'], ['mixmiss', 'lodd'], 4)],
      ['Instruments', 'Instruments make music! A drum, a guitar, a piano, a trumpet, and many more. Let\'s learn their names.', 'a_guitar', week(['iname'], ['imusic'], ['ilook'], ['tname', 'lfind'], ['tuse', 'mix'])],
      ['How we play', 'We hit a drum. We shake maracas. We blow into a trumpet. We strum a guitar, and we press the keys of a piano.', 'a_maracas', week(['hplay'], ['haction'], ['hsame'], ['iname', 'tuse'], ['ilook', 'pnext'])],
      ['Loud and quiet', 'Some sounds are loud, like thunder. Some sounds are quiet, like a whisper. Listen!', LP.loud, week(['lqhear'], ['lqthing'], ['lqcmp'], ['hplay', 'iname'], ['haction', 'lmatch'])],
      ['High and low', 'Some sounds are high, like a little bird singing. Some sounds are low, like a big bear growling. Listen!', LP.high, week(['hlhear'], ['hlcmp'], ['updown'], ['lqhear', 'hplay'], ['lqthing', 'imusic'])],
      ['Fast and slow', 'Music can go fast, like a rocket. Music can go slow, like a snail. Listen to the beat!', LP.fast, week(['fshear'], ['fsthing'], ['fscmp'], ['hlhear', 'lqhear'], ['updown', 'hsame'])],
      ['Same or different?', 'Music has patterns too. Listen carefully. Are two sounds the same, or different? And how many beats can you count?', LP.same, week(['sdhear'], ['count'], ['sdcopy'], ['fshear', 'hlhear'], ['fsthing', 'lqcmp'])],
      ['Big review', 'You know so much about art and music! Let\'s play a little of everything.', 'a_palette', [
        [stop(['rsort'], 5), stop(['cfind', 'mix', 'pnext'], 6)],
        [stop(['rtwin'], 5), stop(['lfind', 'tuse', 'iname'], 6)],
        [stop(['rodd'], 5), stop(['hplay', 'lqhear', 'hlhear'], 6)],
        [stop(['rsort', 'rtwin', 'rodd'], 6), stop(['fshear', 'sdhear', 'count'], 6)],
        [stop(['unmix', 'lodd', 'pmiss', 'tname'], 4), stop(['haction', 'ilook', 'imusic', 'hsame'], 4), stop(['updown', 'sdcopy', 'lqthing', 'fsthing'], 4)],
      ]],
    ] };
  LG.artSounds = { wav, SOUNDS, SR };   // for tools/t-map-art.js: the notes of every sound, so the test can measure them
})(window.LG = window.LG || {});

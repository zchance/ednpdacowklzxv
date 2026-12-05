/* More original inline-SVG art for the games after Sound Hunt (rhyme pictures, snacks, shapes,
   clocks, scenes). Same 100x100 "toon" style as art.js; drawn by hand for this project. */
(function (LG) {
  const A = LG.art, INK = '#3b2f63';
  const eye = (x, y, r = 3.4) =>
    `<circle class="ns" cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle class="ns" cx="${x + r * .35}" cy="${y - r * .38}" r="${r * .38}" fill="#fff"/>`;
  const smile = (x, y, w = 7, h = 6) => `<path d="M${x - w} ${y}Q${x} ${y + h} ${x + w} ${y}" fill="none"/>`;
  const cheek = (x, y) => `<ellipse class="ns" cx="${x}" cy="${y}" rx="4.5" ry="3" fill="#ff8fa3" opacity=".7"/>`;
  const star5 = (cx, cy, R, r, fill) => {
    let d = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(1) + ' ' + (cy + rad * Math.sin(a)).toFixed(1); }
    return `<path d="${d}Z" fill="${fill}"/>`;
  };
  const wheel = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4a4a6a"/><circle class="ns" cx="${x}" cy="${y}" r="${r * .42}" fill="#d8dcea"/>`;

  const PIC = {
    tree: () => `<rect x="42" y="58" width="16" height="32" rx="3" fill="#a9744f"/>
      <circle cx="50" cy="38" r="26" fill="#5fc85f"/><circle cx="30" cy="50" r="16" fill="#5fc85f"/><circle cx="70" cy="50" r="16" fill="#5fc85f"/>
      <circle class="ns" cx="40" cy="34" r="4.5" fill="#ff5a5f"/><circle class="ns" cx="62" cy="40" r="4.5" fill="#ff5a5f"/><circle class="ns" cx="32" cy="52" r="4.5" fill="#ff5a5f"/><circle class="ns" cx="68" cy="56" r="4.5" fill="#ff5a5f"/>
      <path d="M18 90h64" fill="none" stroke="#5fb82b" stroke-width="5"/>`,
    key: () => `<circle cx="30" cy="50" r="20" fill="#ffd93d"/><circle cx="30" cy="50" r="8" fill="#fff4cc"/>
      <path d="M48 44h40v12H80v12H70V56h-6v8H54V56h-6z" fill="#ffd93d"/>`,
    spoon: () => `<g transform="rotate(-35 50 50)"><ellipse cx="50" cy="28" rx="16" ry="22" fill="#d8dcea"/><ellipse class="ns" cx="45" cy="22" rx="5" ry="9" fill="#fff"/>
      <path d="M45 48h10l2 44h-14z" fill="#b8bfd6"/></g>`,
    clock: () => `<path d="M24 24l-8-8M76 24l8-8" fill="none" stroke-width="5"/><circle cx="20" cy="20" r="9" fill="#ff5a5f"/><circle cx="80" cy="20" r="9" fill="#ff5a5f"/>
      <path d="M30 84l-6 8M70 84l6 8" fill="none" stroke-width="5"/>
      <circle cx="50" cy="54" r="34" fill="#ff5a5f"/><circle cx="50" cy="54" r="26" fill="#fff"/>
      <path d="M50 54V36M50 54l12 6" fill="none" stroke-width="4.5"/><circle class="ns" cx="50" cy="54" r="3" fill="${INK}"/>`,
    van: () => `<path d="M8 70V36c0-6 4-10 10-10h44c6 0 10 2 14 8l14 16c2 3 2 6 2 10v10z" fill="#4d96ff"/>
      <path d="M58 32h6c3 0 5 1 7 4l10 12H58z" fill="#d6efff"/><rect x="18" y="34" width="30" height="16" rx="3" fill="#d6efff"/>
      <path d="M8 60h84" fill="none" stroke="#2f6fd6" stroke-width="4"/>${wheel(28, 72)}${wheel(72, 72)}`,
    pan: () => `<path d="M64 50l30-6" fill="none" stroke="${INK}" stroke-width="11"/><path d="M64 50l30-6" fill="none" stroke="#6b5b8f" stroke-width="5"/>
      <ellipse cx="38" cy="54" rx="32" ry="26" fill="#6b5b8f"/><ellipse cx="38" cy="52" rx="25" ry="19" fill="#4a3d6b"/>
      <path class="ns" d="M22 52c0-10 10-14 18-12s14 4 14 12-8 12-16 12-16-4-16-12z" fill="#fff"/><circle class="ns" cx="38" cy="52" r="7" fill="#ffc23d"/>`,
    bear: () => `<circle cx="24" cy="26" r="12" fill="#a9744f"/><circle cx="76" cy="26" r="12" fill="#a9744f"/><circle class="ns" cx="24" cy="26" r="6" fill="#e0b48c"/><circle class="ns" cx="76" cy="26" r="6" fill="#e0b48c"/>
      <circle cx="50" cy="54" r="36" fill="#a9744f"/><ellipse cx="50" cy="66" rx="16" ry="12" fill="#e0b48c"/>
      ${eye(38, 48)}${eye(62, 48)}<ellipse class="ns" cx="50" cy="60" rx="5" ry="3.6" fill="${INK}"/>${smile(50, 68, 6, 5)}${cheek(28, 62)}${cheek(72, 62)}`,
    chair: () => `<rect x="26" y="10" width="44" height="40" rx="6" fill="#ff9f43"/><rect x="32" y="16" width="32" height="28" rx="4" fill="#ffc685"/>
      <rect x="20" y="50" width="58" height="12" rx="4" fill="#e0761f"/><path d="M26 62v28M72 62v28" fill="none" stroke-width="7" stroke="${INK}"/><path d="M26 62v28M72 62v28" fill="none" stroke-width="3" stroke="#e0761f"/>`,
    snail: () => `<path d="M10 80c0-8 6-12 14-12h44c10 0 22 4 24 12z" fill="#9be15d"/>
      <path d="M18 68V48M26 68V48" fill="none" stroke-width="3"/>${eye(18, 46, 4)}${eye(26, 44, 4)}${smile(22, 74, 4, 3)}
      <circle cx="58" cy="50" r="26" fill="#ff9bd0"/><path d="M58 50m-4 0a4 4 0 1 1 8 0a9 9 0 1 1-18 0a14 14 0 1 1 28 0a19 19 0 1 1-37-4" fill="none" stroke="#d9569c" stroke-width="4"/>`,
    truck: () => `<rect x="6" y="30" width="54" height="38" rx="4" fill="#ff5a5f"/><path d="M60 40h18l14 16v12H60z" fill="#ffd93d"/><path d="M66 44h10l9 11H66z" fill="#d6efff"/>
      <path d="M6 60h86" fill="none" stroke-width="3"/>${wheel(24, 72)}${wheel(76, 72)}`,
    pen: () => `<g transform="rotate(40 50 50)"><rect x="42" y="8" width="16" height="64" rx="4" fill="#4d96ff"/><rect x="42" y="8" width="16" height="12" rx="4" fill="#2f6fd6"/>
      <path d="M58 14h4v24" fill="none" stroke-width="3"/><path d="M42 72h16l-8 18z" fill="#ffe0b8"/><path class="ns" d="M47 84h6l-3 6z" fill="${INK}"/></g>`,
    boat: () => `<path d="M48 14v46" fill="none" stroke-width="4"/><path d="M50 16l24 18-24 10z" fill="#ffd93d"/>
      <path d="M10 60h80l-12 22H22z" fill="#ff5a5f"/><circle class="ns" cx="34" cy="70" r="4" fill="#fff"/><circle class="ns" cx="50" cy="70" r="4" fill="#fff"/><circle class="ns" cx="66" cy="70" r="4" fill="#fff"/>
      <path d="M8 90q7-6 14 0t14 0 14 0 14 0 14 0 14 0" fill="none" stroke="#4d96ff" stroke-width="4"/>`,
    cake: () => `<rect x="18" y="50" width="64" height="38" rx="6" fill="#ff8fc7"/><path d="M18 60q8 8 16 0t16 0 16 0 16 0" fill="#fff" stroke-width="3"/>
      <rect x="18" y="50" width="64" height="10" rx="5" fill="#fff"/>
      <rect x="30" y="30" width="6" height="20" fill="#4d96ff"/><rect x="47" y="26" width="6" height="24" fill="#9be15d"/><rect x="64" y="30" width="6" height="20" fill="#ffd93d"/>
      <path class="ns" d="M33 18q-4 6 0 10 4-4 0-10zM50 14q-4 6 0 10 4-4 0-10zM67 18q-4 6 0 10 4-4 0-10z" fill="#ff9f43"/>
      <rect x="10" y="86" width="80" height="6" rx="3" fill="#d8dcea"/>`,
    snake: () => `<path d="M14 78c10-12 22-12 30 0s20 12 28 0 6-26-8-26H50" fill="none" stroke="${INK}" stroke-width="17"/>
      <path d="M14 78c10-12 22-12 30 0s20 12 28 0 6-26-8-26H50" fill="none" stroke="#7ad35a" stroke-width="11"/>
      <ellipse cx="44" cy="42" rx="18" ry="14" fill="#7ad35a"/>${eye(40, 38, 3.4)}${eye(52, 38, 3.4)}
      <path d="M28 44h-8l-4-3M20 44l-4 3" fill="none" stroke="#ff5a5f" stroke-width="2.6"/>${cheek(48, 47)}`,
    fox: () => `<path d="M16 16l24 20-22 14zM84 16L60 36l22 14z" fill="#ff8a3d"/><path class="ns" d="M22 24l12 12-10 6zM78 24L66 36l10 6z" fill="#fff4e8"/>
      <path d="M50 88L14 50c0-14 16-24 36-24s36 10 36 24z" fill="#ff8a3d"/><path d="M50 88L26 58c8 2 16 6 24 6s16-4 24-6z" fill="#fff4e8"/>
      ${eye(38, 50)}${eye(62, 50)}<ellipse class="ns" cx="50" cy="82" rx="5" ry="4" fill="${INK}"/>`,
    box: () => `<path d="M14 40l36-14 36 14v40L50 94 14 80z" fill="#d9a066"/><path d="M14 40l36 14 36-14M50 54v40" fill="none"/>
      <path d="M14 40L4 28l36-14 10 12zM86 40l10-12-36-14-10 12z" fill="#e8b97f"/>`,
    car: () => `<path d="M8 66v-12c0-6 4-10 10-10h8l10-14h28l12 14h8c6 0 8 4 8 10v12z" fill="#ff5a5f"/>
      <path d="M38 34h12v12H30zM56 34h8l9 12H56z" fill="#d6efff"/>${wheel(28, 68, 10)}${wheel(72, 68, 10)}`,
    star: () => `${star5(50, 52, 44, 20, '#ffd93d')}${eye(42, 50, 3.4)}${eye(58, 50, 3.4)}${smile(50, 60, 6, 5)}${cheek(36, 58)}${cheek(64, 58)}`,
    bun: () => `<path d="M10 64c0-24 18-38 40-38s40 14 40 38z" fill="#e0a35c"/><rect x="10" y="62" width="80" height="18" rx="9" fill="#f2c88a"/>
      <path class="ns" d="M34 40l4 2M50 34l4 1M64 42l4 2M42 50l4 1M58 52l4 1" stroke="#fff" stroke-width="3"/>`,
    bed: () => `<rect x="8" y="30" width="10" height="58" rx="3" fill="#a9744f"/><rect x="82" y="46" width="10" height="42" rx="3" fill="#a9744f"/>
      <rect x="12" y="56" width="76" height="20" rx="4" fill="#4d96ff"/><rect x="20" y="44" width="22" height="14" rx="6" fill="#fff"/>
      <path d="M40 56c10-6 30-6 48 0v20H40z" fill="#ff8fc7"/>`,
    cup: () => `<path d="M70 40c14 0 14 26 0 26" fill="none" stroke-width="7" stroke="${INK}"/><path d="M70 40c14 0 14 26 0 26" fill="none" stroke-width="3" stroke="#ff9f43"/>
      <path d="M20 30h52l-6 54H26z" fill="#ff9f43"/><path d="M20 30h52" fill="none"/>
      <path class="ns" d="M36 20q-4-6 0-12M50 20q-4-6 0-12M64 20q-4-6 0-12" stroke="#b8c6e6" stroke-width="3" fill="none"/>`,
    bug: () => `<path d="M38 24l-8-12M62 24l8-12" fill="none" stroke-width="3"/><circle cx="50" cy="30" r="12" fill="${INK}"/>
      <path d="M22 54l-12-6M22 64H8M24 74l-12 6M78 54l12-6M78 64h14M76 74l12 6" fill="none" stroke-width="3"/>
      <ellipse cx="50" cy="62" rx="30" ry="28" fill="#ff5a5f"/><path d="M50 34v56" fill="none"/>
      <circle class="ns" cx="38" cy="56" r="5" fill="${INK}"/><circle class="ns" cx="62" cy="56" r="5" fill="${INK}"/><circle class="ns" cx="36" cy="74" r="4" fill="${INK}"/><circle class="ns" cx="64" cy="74" r="4" fill="${INK}"/>
      ${eye(45, 28, 2.6)}${eye(55, 28, 2.6)}`,
    map: () => `<path d="M10 22l26-8 28 8 26-8v64l-26 8-28-8-26 8z" fill="#fff4cc"/><path d="M36 14v64M64 22v64" fill="none"/>
      <path class="ns" d="M18 60c6-12 14-6 20-16s16-4 22 4 14 0 20-10" fill="none" stroke="#ff5a5f" stroke-width="3" stroke-dasharray="5 4"/>
      <path d="M74 32l8 8M82 32l-8 8" fill="none" stroke="#ff5a5f" stroke-width="4"/><circle cx="22" cy="64" r="4" fill="#4d96ff"/>`,
    mop: () => `<path d="M60 6L44 62" fill="none" stroke="${INK}" stroke-width="9"/><path d="M60 6L44 62" fill="none" stroke="#a9744f" stroke-width="4"/>
      <path d="M30 60h28l6 10H26z" fill="#4d96ff"/>
      <path d="M28 70l-6 22M34 70l-2 22M40 70v22M46 70l2 22M52 70l4 22M58 70l8 20" fill="none" stroke="#d8dcea" stroke-width="5"/>`,
    /* Snacks for Snack Shop */
    cookie: () => `<circle cx="50" cy="50" r="38" fill="#e0a35c"/><circle class="ns" cx="36" cy="38" r="5" fill="#6b3f1f"/><circle class="ns" cx="60" cy="34" r="4.5" fill="#6b3f1f"/>
      <circle class="ns" cx="64" cy="58" r="5" fill="#6b3f1f"/><circle class="ns" cx="40" cy="62" r="4.5" fill="#6b3f1f"/><circle class="ns" cx="50" cy="48" r="3.5" fill="#6b3f1f"/>`,
    apple: () => `<path d="M50 26c-4-10-2-16 4-20" fill="none" stroke-width="4"/><path d="M54 18c8-8 18-6 22-2-6 6-14 8-22 2z" fill="#5fc85f"/>
      <path d="M50 30c-10-8-34-6-36 20 0 22 16 40 28 40 4 0 6-2 8-2s4 2 8 2c12 0 28-18 28-40-2-26-26-28-36-20z" fill="#ff5a5f"/>
      <ellipse class="ns" cx="32" cy="46" rx="5" ry="9" fill="#ff9a9d"/>`,
    cupcake: () => `<path d="M24 56h52l-8 34H32z" fill="#4d96ff"/><path d="M34 56l2 34M46 56v34M58 56l-2 34" fill="none" stroke="#2f6fd6" stroke-width="3"/>
      <path d="M20 58c-6-14 8-22 14-20 0-14 32-14 32 0 6-2 20 6 14 20z" fill="#ff8fc7"/><circle cx="50" cy="20" r="7" fill="#ff5a5f"/>
      <path class="ns" d="M34 46l4-2M48 40l4 1M60 48l4-2" stroke="#fff" stroke-width="3"/>`,
    strawberry: () => `<path d="M50 30c-20-2-36 10-30 30 4 14 18 30 30 32 12-2 26-18 30-32 6-20-10-32-30-30z" fill="#ff5a5f"/>
      <path d="M50 32L36 18l10 4 4-10 4 10 10-4z" fill="#5fc85f"/>
      <g class="ns" fill="#ffe98a"><ellipse cx="38" cy="48" rx="2" ry="3"/><ellipse cx="54" cy="46" rx="2" ry="3"/><ellipse cx="66" cy="54" rx="2" ry="3"/><ellipse cx="44" cy="62" rx="2" ry="3"/><ellipse cx="58" cy="68" rx="2" ry="3"/><ellipse cx="50" cy="80" rx="2" ry="3"/><ellipse cx="32" cy="60" rx="2" ry="3"/></g>`,
    bag: () => `<path d="M36 34c0-14 28-14 28 0" fill="none" stroke-width="5"/><path d="M18 32h64l-6 58H24z" fill="#f2c88a"/><path d="M18 32h64" fill="none"/>
      <circle class="ns" cx="50" cy="60" r="10" fill="#ff8fc7"/><path class="ns" d="M44 60l4 4 8-8" stroke="#fff" stroke-width="3" fill="none"/>`,
    flag: () => `<path d="M30 92V10" fill="none" stroke-width="5"/><path d="M32 12h50l-10 16 10 16H32z" fill="#ff5a5f"/><path class="ns" d="M44 18h8v8h-8zM60 18h8v8h-8zM52 26h8v8h-8zM44 34h8v8h-8zM60 34h8v8h-8z" fill="#fff"/>`,
  };
  /* Rhyme families and Word Builder words use these names. */
  const NAMES = Object.keys(PIC);

  /* ---------- Shapes (Shape Spy) ---------- */
  const SHAPE = {
    circle: c => `<circle cx="50" cy="50" r="36" fill="${c}"/>`,
    square: c => `<rect x="16" y="16" width="68" height="68" rx="3" fill="${c}"/>`,
    triangle: c => `<path d="M50 12L88 84H12z" fill="${c}"/>`,
    rectangle: c => `<rect x="6" y="28" width="88" height="44" rx="3" fill="${c}"/>`,
    star: c => star5(50, 54, 44, 19, c),
    heart: c => `<path d="M50 86C20 64 8 48 12 32c4-16 26-20 38-4 12-16 34-12 38 4 4 16-8 32-38 54z" fill="${c}"/>`,
    oval: c => `<ellipse cx="50" cy="50" rx="44" ry="28" fill="${c}"/>`,
    diamond: c => `<path d="M50 6l32 44-32 44-32-44z" fill="${c}"/>`,
    hexagon: c => { let d = ''; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; d += (i ? 'L' : 'M') + (50 + 42 * Math.cos(a)).toFixed(1) + ' ' + (50 + 42 * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${c}"/>`; },
  };
  const shape = (name, color, rot = 0) => A.mk(`<g transform="rotate(${rot} 50 50)">${SHAPE[name](color)}</g>`);

  /* ---------- Analog clock (Clock Detective) ---------- */
  function clock(h, m = 0, face = '#fff', rim = '#4d96ff', marks = false) {
    let ticks = '';
    if (marks) for (let i = 0; i < 60; i++) { if (i % 5 === 0) continue; const a = (i / 60) * Math.PI * 2; ticks += `<path d="M${(50 + 39 * Math.sin(a)).toFixed(1)} ${(50 - 39 * Math.cos(a)).toFixed(1)}L${(50 + 36.5 * Math.sin(a)).toFixed(1)} ${(50 - 36.5 * Math.cos(a)).toFixed(1)}" stroke="#8a84a8" stroke-width=".9"/>`; }
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ticks += `<text class="ns" x="${(50 + 33 * Math.cos(a)).toFixed(1)}" y="${(50 + 33 * Math.sin(a) + 4.6).toFixed(1)}" font-size="13" font-weight="700" text-anchor="middle" fill="${INK}" font-family="Kid Reader,sans-serif">${i}</text>`;
    }
    const ha = ((h % 12) + m / 60) / 12 * 360, ma = m / 60 * 360;
    return A.mk(`<circle cx="50" cy="50" r="46" fill="${rim}"/><circle cx="50" cy="50" r="40" fill="${face}"/>${ticks}
      <g transform="rotate(${ma} 50 50)"><path d="M50 50V16" stroke="#4d96ff" stroke-width="4.5" fill="none"/></g>
      <g transform="rotate(${ha} 50 50)"><path d="M50 50V28" stroke="#ff5a5f" stroke-width="7" fill="none"/></g>
      <circle class="ns" cx="50" cy="50" r="4.5" fill="${INK}"/>`);
  }

  /* ---------- Dot pattern for small numbers (number cards, orders) ---------- */
  function dots(n, fill = '#ff5a5f', vbW = 100, vbH = 44) {
    const per = n > 5 ? 5 : n, rows = Math.ceil(n / 5); let s = '';
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / 5), c = i % 5, cnt = r === rows - 1 ? n - r * 5 : 5;
      const x = vbW / 2 + (c - (cnt - 1) / 2) * 18, y = vbH / 2 + (r - (rows - 1) / 2) * 18;
      s += `<circle cx="${x}" cy="${y}" r="7" fill="${fill}"/>`;
    }
    return A.mk(s, `0 0 ${vbW} ${vbH}`, 'art dots-art');
  }

  /* ---------- Frames for Make Ten (5 or 10 boxes) ---------- */
  function frame(size, filled, extra = 0, extraColor = '#4d96ff') {
    const cols = 5, rows = size / 5; let s = '';
    for (let i = 0; i < size; i++) {
      const r = Math.floor(i / cols), c = i % cols, x = 4 + c * 38, y = 4 + r * 38;
      s += `<rect x="${x}" y="${y}" width="36" height="36" rx="5" fill="#fff"/>`;
      if (i < filled) s += `<circle cx="${x + 18}" cy="${y + 18}" r="12" fill="#ff5a5f"/>`;
      else if (i < filled + extra) s += `<circle class="fill-in" style="--i:${i - filled}" cx="${x + 18}" cy="${y + 18}" r="12" fill="${extraColor}"/>`;
    }
    return A.mk(s, `0 0 ${8 + cols * 38 - 2} ${8 + rows * 38 - 2}`, 'art frame-art');
  }

  const basePic = A.pic;
  A.pic = id => (PIC[id] ? A.mk(PIC[id]()) : basePic(id));
  A.more = { PIC, NAMES, SHAPES: Object.keys(SHAPE), shape, clock, dots, frame, star5, eye, smile, cheek, INK };
})(window.LG = window.LG || {});

/* Original inline-SVG art added when the games were aligned with Requirements Spec v1.0
   (rhyme family pictures, thumbs, activity pictures, 3D shapes). Same 100x100 "toon" style as art.js / art-more.js. */
(function (LG) {
  const A = LG.art, M = A.more, INK = M.INK, eye = M.eye, smile = M.smile, cheek = M.cheek;
  const P = {
    bat: () => `<path d="M50 44C40 30 22 26 6 34c8 2 10 8 8 14 6-4 12-2 14 4 4-6 10-6 14-2z" fill="#7a5cc4"/><path d="M50 44c10-14 28-18 44-10-8 2-10 8-8 14-6-4-12-2-14 4-4-6-10-6-14-2z" fill="#7a5cc4"/>
      <path d="M40 36l2-12 6 8zM60 36l-2-12-6 8z" fill="#6a4cb4"/><ellipse cx="50" cy="50" rx="13" ry="16" fill="#6a4cb4"/>${eye(45, 46, 3)}${eye(55, 46, 3)}
      <path class="ns" d="M46 56l2 4 2-4 2 4 2-4" fill="#fff" stroke="none"/>`,
    can: () => `<ellipse cx="50" cy="82" rx="26" ry="8" fill="#b8bfd6"/><rect x="24" y="22" width="52" height="60" fill="#d8dcea"/>
      <rect x="24" y="36" width="52" height="32" fill="#ff5a5f"/><ellipse cx="50" cy="22" rx="26" ry="8" fill="#eef0f7"/><ellipse class="ns" cx="50" cy="22" rx="18" ry="4.5" fill="#d8dcea"/>
      <circle class="ns" cx="50" cy="52" r="8" fill="#ffd93d"/>`,
    wig: () => `<path d="M38 92V80h24v12" fill="#d8dcea"/><ellipse cx="50" cy="56" rx="20" ry="25" fill="#f3e3d3"/>
      <path d="M26 64c-8-4-10-14-4-20-4-10 4-20 14-18 4-10 20-12 26-2 10-2 18 8 14 18 8 6 6 18-4 22l-4-16c-6 4-24 4-36-2l-2 18z" fill="#ffd93d"/>
      <circle cx="24" cy="70" r="7" fill="#ffd93d"/><circle cx="76" cy="70" r="7" fill="#ffd93d"/><circle cx="26" cy="80" r="6" fill="#ffd93d"/><circle cx="74" cy="80" r="6" fill="#ffd93d"/>
      <path class="ns" d="M34 30q4-4 8 0M48 24q4-4 8 0M60 30q4-4 8 0M30 46q4-4 8 0M64 44q4-4 8 0" fill="none" stroke="#e0a800" stroke-width="2.5"/>`,
    top: () => `<path d="M50 6v14" fill="none" stroke-width="6"/><path d="M50 6v14" fill="none" stroke="#a9744f" stroke-width="3" class="ns"/>
      <path d="M14 46c0-14 16-26 36-26s36 12 36 26c0 10-14 24-36 44C28 70 14 56 14 46z" fill="#ff5a5f"/>
      <path d="M15 44q35 16 70 0" fill="none" stroke="#ffd93d" stroke-width="7"/><path d="M15 44q35 16 70 0" fill="none"/>`,
    rug: () => `<path d="M12 30h76v44H12z" fill="#ff8a3d"/><path d="M20 38h60v28H20z" fill="#ffd93d"/><path d="M30 46h40v12H30z" fill="#4d96ff"/>
      <path d="M12 34H6M12 42H6M12 50H6M12 58H6M12 66H6M88 34h6M88 42h6M88 50h6M88 58h6M88 66h6" fill="none" stroke-width="3"/>`,
    jet: () => `<path d="M8 52c0-6 6-10 14-10h50l18 8c4 2 4 6 0 8l-18 6H22C14 64 8 58 8 52z" fill="#d8dcea"/>
      <path d="M40 46L54 16h10L56 46zM40 60l14 24h10L56 60z" fill="#4d96ff"/><path d="M14 46l-6-16h8l10 14z" fill="#4d96ff"/>
      <circle class="ns" cx="70" cy="50" r="3" fill="#4d96ff"/><circle class="ns" cx="60" cy="50" r="3" fill="#4d96ff"/><circle class="ns" cx="50" cy="50" r="3" fill="#4d96ff"/>`,
    ten: () => `<rect x="8" y="14" width="84" height="72" rx="14" fill="#ffd93d"/><text class="ns" x="50" y="70" font-size="50" font-weight="700" text-anchor="middle" fill="${INK}" font-family="Kid Reader,sans-serif">10</text>`,
    log: () => `<path d="M20 34h60c8 0 12 8 12 16s-4 16-12 16H20z" fill="#a9744f"/><ellipse cx="20" cy="50" rx="12" ry="16" fill="#e0b07c"/>
      <ellipse class="ns" cx="20" cy="50" rx="7" ry="10" fill="none" stroke="#a9744f" stroke-width="2.5"/><ellipse class="ns" cx="20" cy="50" rx="2.5" ry="4" fill="#a9744f"/>
      <path d="M40 42h20M50 58h24" fill="none" stroke-width="3"/><path d="M66 34l6-10 4 2-4 8" fill="#5fc85f"/>`,
    cap: () => `<path d="M18 62c0-24 14-38 32-38s32 14 32 38z" fill="#4d96ff"/><path d="M50 24v38M34 28q-6 14-4 34M66 28q6 14 4 34" fill="none" stroke-width="2.5"/>
      <path d="M60 60h30c4 0 6 6 0 8H58z" fill="#2f6fd6"/><circle cx="50" cy="24" r="4" fill="#ffd93d"/>`,
    thumbup: () => `<path d="M30 44h-14v40h14z" fill="#3fc46a"/><path d="M30 46l14-22c2-8 14-8 14 2l-2 14h20c6 0 10 6 8 12l-6 24c-2 6-6 8-12 8H30z" fill="#9be15d"/>`,
    thumbdown: () => `<g transform="rotate(180 50 54)"><path d="M30 44h-14v40h14z" fill="#ff9f43"/><path d="M30 46l14-22c2-8 14-8 14 2l-2 14h20c6 0 10 6 8 12l-6 24c-2 6-6 8-12 8H30z" fill="#ffd2a1"/></g>`,
    bowl: () => `<path d="M10 46h80c0 22-18 38-40 38S10 68 10 46z" fill="#4d96ff"/><path d="M10 46h80" fill="none"/>
      <circle class="ns" cx="30" cy="42" r="6" fill="#f2b45c"/><circle class="ns" cx="44" cy="40" r="6" fill="#e09a3a"/><circle class="ns" cx="58" cy="42" r="6" fill="#f2b45c"/><circle class="ns" cx="70" cy="40" r="5" fill="#e09a3a"/>
      <path d="M62 40L84 10" fill="none" stroke-width="7"/><path d="M62 40L84 10" fill="none" stroke="#d8dcea" stroke-width="3.5" class="ns"/><ellipse cx="85" cy="9" rx="5" ry="7" fill="#d8dcea" transform="rotate(36 85 9)"/>`,
    sandwich: () => `<path d="M10 60l40-30 40 30z" fill="#f7d79c"/><path d="M12 62q38-8 76 0" fill="none" stroke="#5fc85f" stroke-width="7"/><path d="M14 66q36 6 72 0" fill="none" stroke="#ff5a5f" stroke-width="6"/>
      <path d="M10 70l40-6 40 6v8H10z" fill="#f7d79c"/><path d="M10 60l40-30 40 30" fill="none"/>`,
    plate: () => `<ellipse cx="50" cy="62" rx="42" ry="22" fill="#fff"/><ellipse cx="50" cy="60" rx="28" ry="13" fill="#eef0f7"/>
      <path class="ns" d="M30 58q6-8 12 0t12 0t12 0M32 64q6-6 12 0t12 0t10 0M36 54q6-6 12 0t12 0" fill="none" stroke="#f2c14e" stroke-width="3.5"/>
      <circle cx="44" cy="56" r="4.5" fill="#c0392b"/><circle cx="58" cy="60" r="4.5" fill="#c0392b"/>
      <path d="M88 20v22M84 20v10q4 4 8 0V20" fill="none" stroke-width="3"/>`,
    tub: () => `<path d="M8 46h84v8c0 18-12 28-28 28H36C20 82 8 72 8 54z" fill="#fff"/><path d="M22 82l-4 10M78 82l4 10" fill="none" stroke-width="5"/>
      <path d="M14 46V22c0-8 12-8 12 0" fill="none" stroke-width="4"/><circle cx="34" cy="40" r="10" fill="#d6efff"/><circle cx="50" cy="34" r="12" fill="#d6efff"/><circle cx="66" cy="40" r="10" fill="#d6efff"/>
      <circle cx="62" cy="20" r="5" fill="#d6efff"/><circle cx="76" cy="28" r="4" fill="#d6efff"/><path class="ns" d="M44 30q4-4 8 0" fill="none" stroke="#fff" stroke-width="2.5"/>`,
    sky_morning: () => `<rect x="4" y="8" width="92" height="84" rx="12" fill="#ffd9e8"/><path class="ns" d="M4 56h92" stroke="none"/><circle cx="50" cy="70" r="20" fill="#ffd93d"/>
      <path d="M4 66q24-10 46-2t46-2v18c0 7-5 12-12 12H16C9 92 4 87 4 80z" fill="#9be15d"/><path d="M50 40v-10M30 50l-7-7M70 50l7-7" fill="none" stroke="#ffb800" stroke-width="4"/>`,
    sky_afternoon: () => `<rect x="4" y="8" width="92" height="84" rx="12" fill="#bfe6ff"/><circle cx="50" cy="34" r="16" fill="#ffd93d"/>
      <path d="M50 10v-0M50 12v-4M30 34h-6M76 34h-6M34 18l-4-4M66 18l4-4M34 50l-4 4M66 50l4 4" fill="none" stroke="#ffb800" stroke-width="4"/>
      <path d="M4 70q24-8 46-2t46-2v14c0 7-5 12-12 12H16C9 92 4 87 4 80z" fill="#5fc85f"/>`,
    sky_evening: () => `<rect x="4" y="8" width="92" height="84" rx="12" fill="#ffb37a"/><rect class="ns" x="4" y="8" width="92" height="30" rx="12" fill="#c78bd9" stroke="none"/>
      <path d="M28 72a22 22 0 0 1 44 0z" fill="#ff7b3a"/><path d="M4 70q24-6 46 0t46 0v10c0 7-5 12-12 12H16C9 92 4 87 4 80z" fill="#3f8f5a"/>`,
    sky_night: () => `<rect x="4" y="8" width="92" height="84" rx="12" fill="#2b2a5c"/><path d="M66 20a16 16 0 1 0 12 26a13 13 0 1 1-12-26z" fill="#ffe680"/>
      <path class="ns" d="M22 26l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM40 50l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5zM80 64l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#fff" stroke="none"/>
      <path d="M4 76q24-6 46 0t46 0v4c0 7-5 12-12 12H16C9 92 4 87 4 80z" fill="#1d4d3a"/>`,
  };

  /* ---------- Shape Spy: solids, real objects, not-quite shapes, count shapes ---------- */
  const shade = (c, k) => { const n = parseInt(c.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = x => Math.max(0, Math.min(255, Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k)))); return '#' + [f(r), f(g), f(b)].map(x => x.toString(16).padStart(2, '0')).join(''); };
  const SOLID = {
    cube: c => `<path d="M18 40h46v46H18z" fill="${c}"/><path d="M18 40l18-18h46L64 40z" fill="${shade(c, .35)}"/><path d="M64 40l18-18v46L64 86z" fill="${shade(c, -.25)}"/>`,
    cone: c => `<path d="M50 10L22 78a28 9 0 0 0 56 0z" fill="${c}"/><path class="ns" d="M50 10L60 82a28 9 0 0 0 18-4z" fill="#000" opacity=".14"/>`,
    cylinder: c => `<path d="M24 24v54a26 9 0 0 0 52 0V24z" fill="${c}"/><path class="ns" d="M62 31v54a26 9 0 0 0 14-7V24z" fill="#000" opacity=".14"/><ellipse cx="50" cy="24" rx="26" ry="9" fill="${shade(c, .35)}"/>`,
    sphere: c => `<circle cx="50" cy="52" r="36" fill="${c}"/><path class="ns" d="M50 16a36 36 0 0 1 0 72a24 36 0 0 0 0-72z" fill="#000" opacity=".15"/><ellipse class="ns" cx="38" cy="38" rx="9" ry="6" fill="#fff" opacity=".7" transform="rotate(-30 38 38)"/>`,
  };
  const OBJ = { cube: 'box', cylinder: 'can', sphere: 'ball', cone: 'partyhat' };
  P.partyhat = () => `<path d="M50 8L20 84h60z" fill="#ff8fc7"/><path class="ns" d="M42 28l20 0M36 44h30M30 60h42M25 74h52" stroke="#ffd93d" stroke-width="5" fill="none"/><path d="M50 8L20 84h60z" fill="none"/><circle cx="50" cy="8" r="6" fill="#ffd93d"/><path d="M14 86h72" stroke-width="5" fill="none"/>`;
  const solid = (name, color) => A.mk(SOLID[name](color));
  /* Not-quite shapes (SPY-005): drawn as thick outlines so a gap shows; the real one is drawn the same way. */
  const OUT = {
    triangle: { real: 'M50 14L86 82H14Z', gap: 'M42 22L14 82H86L58 22', curvy: 'M50 14Q92 46 86 82H14Z' },
    square: { real: 'M18 18H82V82H18Z', gap: 'M18 30V82H82V18H34', curvy: 'M18 18Q50 2 82 18V82H18Z' },
  };
  const outline = (name, kind, color, rot = 0) => A.mk(`<g transform="rotate(${rot} 50 50)"><path d="${OUT[name][kind]}" style="fill:${kind === 'gap' ? 'none' : shade(color, .55)};stroke:${color};stroke-width:9;stroke-linejoin:round;stroke-linecap:round"/></g>`);
  /* Polygons for side/corner counting */
  const POLY = {
    triangle: [[50, 12], [88, 82], [12, 82]], square: [[18, 18], [82, 18], [82, 82], [18, 82]],
    rectangle: [[6, 28], [94, 28], [94, 72], [6, 72]], hexagon: Array.from({ length: 6 }, (_, i) => [50 + 42 * Math.cos(Math.PI / 3 * i), 50 + 42 * Math.sin(Math.PI / 3 * i)]),
  };
  A.spy = { SOLID, OBJ, solid, outline, POLY, shade };
  /* ---------- Clock Detective: big clock with tappable numbers and free hand angles (degrees) ---------- */
  function face(o) {
    o = Object.assign({ hour: null, minute: null, tap: false, rim: '#4d96ff' }, o);
    let nums = '';
    if (o.marks) for (let i = 0; i < 60; i++) { if (i % 5 === 0) continue; const a = (i / 60) * Math.PI * 2; nums += `<path d="M${(50 + 36.5 * Math.sin(a)).toFixed(1)} ${(50 - 36.5 * Math.cos(a)).toFixed(1)}L${(50 + 34 * Math.sin(a)).toFixed(1)} ${(50 - 34 * Math.cos(a)).toFixed(1)}" stroke="#8a84a8" stroke-width=".9"/>`; }
    for (let i = 1; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2, R = o.marks ? 27.5 : 33, x = (50 + R * Math.cos(a)).toFixed(1), y = (50 + R * Math.sin(a)).toFixed(1);
      nums += o.tap ? `<g class="cd-num" role="button" tabindex="0" data-act="k-card" data-id="h${i}" aria-label="${i}"><circle class="hit ns" cx="${x}" cy="${y}" r="${o.marks ? 7 : 8.5}"/><text class="ns" x="${x}" y="${(+y + (o.marks ? 3.9 : 4.6)).toFixed(1)}" font-size="${o.marks ? 11 : 13}" font-weight="700" text-anchor="middle" fill="${INK}" font-family="Kid Reader,sans-serif">${i}</text></g>`
        : `<text class="ns" x="${x}" y="${(+y + (o.marks ? 3.9 : 4.6)).toFixed(1)}" font-size="${o.marks ? 11 : 13}" font-weight="700" text-anchor="middle" fill="${INK}" font-family="Kid Reader,sans-serif">${i}</text>`;
    }
    const hand = (deg, cls, d, col, w) => `<g class="cd-hand ${cls}" style="transform:rotate(${deg}deg)"><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/></g>`;
    return A.mk(`<circle cx="50" cy="50" r="46" fill="${o.rim}"/><circle cx="50" cy="50" r="40" fill="#fff"/>
      ${o.minute == null ? '' : hand(o.minute, 'min', 'M50 50V19', '#4d96ff', 4.5)}${o.hour == null ? '' : hand(o.hour, 'hr', 'M50 50V30', '#ff5a5f', 7)}${nums}
      <circle class="ns" cx="50" cy="50" r="4.5" fill="${INK}"/>`, '0 0 100 100', 'art cd-face');
  }
  A.cd = { face };

  /* ---------- Make Ten: tappable hands (finger tool, MT-003) and a frame that shows over or under (MT-016) ---------- */
  // fingers in counting order: index, middle, ring, pinky, thumb
  const FING = [[30, 14, 12], [44, 8, 12], [58, 12, 12], [71, 22, 11], [10, 44, 12]];
  function hand(up, o) {
    o = Object.assign({ tap: false, base: 0, flip: false, skin: '#ffd2a1' }, o);
    let f = '';
    FING.forEach(([x, top, w], i) => {
      const on = up > i, y = on ? top : 50, h = 66 - y, id = o.base + i;
      const shape = i === 4 ? `<g transform="rotate(${on ? -38 : -10} ${x + w / 2} 70)"><rect x="${x}" y="${on ? 38 : 56}" width="${w}" height="${on ? 34 : 18}" rx="${w / 2}" fill="${o.skin}"/></g>`
        : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${o.skin}"/>`;
      f += o.tap ? `<g class="mt-finger${on ? ' on' : ''}" role="button" tabindex="0" data-act="mt-finger" data-i="${id}" aria-label="finger">${shape}<rect class="hit ns" x="${x - 3}" y="4" width="${w + 6}" height="64" fill="transparent"/></g>` : shape;
    });
    const palm = `<path d="M26 56h56c2 0 4 2 4 4v20c0 14-10 24-24 24H44c-12 0-20-8-20-20V60c0-2 0-4 2-4z" fill="${o.skin}"/>`;
    return A.mk(`<g ${o.flip ? 'transform="translate(100 0) scale(-1 1)"' : ''}>${f}${palm}</g>`, '0 0 100 110', 'art mt-hand');
  }
  function frameOver(size, have, add, cols = 5) {
    const rows = size / 5, cell = 38, gapRow = size === 10 ? 8 : 0; let s = '';
    const over = Math.max(0, have + add - size);
    for (let i = 0; i < size; i++) {
      const r = Math.floor(i / cols), c = i % cols, x = 4 + c * cell, y = 4 + r * (cell + gapRow);
      s += `<rect x="${x}" y="${y}" width="36" height="36" rx="5" fill="#fff"/>`;
      if (i < have) s += `<circle cx="${x + 18}" cy="${y + 18}" r="12" fill="#ff5a5f"/>`;
      else if (i < have + add) s += `<circle class="fill-in" style="--i:${i - have}" cx="${x + 18}" cy="${y + 18}" r="12" fill="#4d96ff"/>`;
    }
    const h = 8 + rows * cell + (rows - 1) * gapRow - 2;
    for (let j = 0; j < over; j++) { const x = 4 + (j % cols) * cell, y = h + 6 + Math.floor(j / cols) * cell; s += `<circle class="fill-in mt-over" style="--i:${add - over + j}" cx="${x + 18}" cy="${y + 18}" r="12" fill="#4d96ff" stroke-dasharray="4 3"/>`; }
    const H = h + (over ? 6 + Math.ceil(over / cols) * cell : 0);
    return A.mk(s, `0 0 ${8 + cols * cell - 2} ${H}`, 'art frame-art');
  }
  A.mt = { hand, frameOver };

  const base = A.pic;
  A.pic = id => (P[id] ? A.mk(P[id]()) : base(id));
  A.spec = { P };
})(window.LG = window.LG || {});

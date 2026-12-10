/* Original inline-SVG art for the prototype. All drawn by hand for this project: no external images,
   no third-party characters. Every picture uses a 100x100 viewBox and the shared "toon" outline style. */
(function (LG) {
  const INK = '#3b2f63';
  const eye = (x, y, r = 3.4) =>
    `<circle class="ns" cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle class="ns" cx="${x + r * .35}" cy="${y - r * .38}" r="${r * .38}" fill="#fff"/>`;
  const smile = (x, y, w = 7, h = 6) => `<path d="M${x - w} ${y}Q${x} ${y + h} ${x + w} ${y}" fill="none"/>`;
  const cheek = (x, y) => `<ellipse class="ns" cx="${x}" cy="${y}" rx="4.5" ry="3" fill="#ff8fa3" opacity=".7"/>`;
  const star5 = (cx, cy, R, r, fill) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + rad * Math.cos(a)).toFixed(1) + ' ' + (cy + rad * Math.sin(a)).toFixed(1);
    }
    return `<path d="${d}Z" fill="${fill}"/>`;
  };
  const wedge = (cx, cy, r, a0, a1, fill) => {
    const p = a => [(cx + r * Math.cos(a)).toFixed(1), (cy + r * Math.sin(a)).toFixed(1)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `<path d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z" fill="${fill}"/>`;
  };

  const PIC = {
    moon: () => `<path d="M70 10C44 12 26 32 26 56c0 25 20 38 42 36-18-8-28-22-28-40 0-18 10-32 30-42z" fill="#ffd93d"/>
      ${eye(36, 56, 2.8)}<path d="M33 66Q39 70 44 66" fill="none"/>
      ${star5(78, 28, 8, 3.5, '#ffd93d')}${star5(84, 64, 6, 2.6, '#ffe98a')}`,
    mouse: () => `<path d="M82 74C96 74 94 54 84 56" fill="none" stroke-width="3.5"/>
      <circle cx="30" cy="30" r="14" fill="#c7d2e0"/><circle class="ns" cx="30" cy="30" r="8" fill="#ffb3c7"/>
      <circle cx="70" cy="30" r="14" fill="#c7d2e0"/><circle class="ns" cx="70" cy="30" r="8" fill="#ffb3c7"/>
      <ellipse cx="50" cy="56" rx="32" ry="30" fill="#dbe4ef"/>
      <ellipse cx="50" cy="68" rx="11" ry="8" fill="#fff"/>${eye(38, 50)}${eye(62, 50)}
      <circle cx="50" cy="62" r="4.2" fill="#ff7aa0"/><path d="M50 66v4M44 72Q50 76 56 72" fill="none"/>
      ${cheek(30, 62)}${cheek(70, 62)}<path d="M20 58h-9M20 64l-9 4M80 58h9M80 64l9 4" fill="none" stroke-width="2.4"/>`,
    milk: () => `<polygon points="28,40 38,18 62,18 72,40" fill="#4d96ff"/>
      <rect x="28" y="40" width="44" height="50" rx="4" fill="#fff"/>
      <path d="M38 52c6-4 12-2 14 4s-2 12-10 10-9-9-4-14zM56 70c5-3 10 0 9 6s-8 6-11 2 0-6 2-8z" class="ns" fill="#3b2f63"/>
      <path d="M36 18l-4-6h36l-4 6" fill="#6aa9ff"/>`,
    sun: () => {
      let rays = '';
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        rays += `<path d="M${(50 + 32 * Math.cos(a)).toFixed(1)} ${(50 + 32 * Math.sin(a)).toFixed(1)}L${(50 + 46 * Math.cos(a)).toFixed(1)} ${(50 + 46 * Math.sin(a)).toFixed(1)}" stroke="#ff9f43" stroke-width="6" fill="none"/>`;
      }
      return `${rays}<circle cx="50" cy="50" r="28" fill="#ffd93d"/>${eye(40, 46)}${eye(60, 46)}${smile(50, 56, 9, 8)}${cheek(32, 56)}${cheek(68, 56)}`;
    },
    sock: () => `<path d="M36 12h28v40l22 14c8 6 6 18-4 22-8 3-14 0-20-4L38 66c-6-4-8-8-8-14z" fill="#ff5a5f"/>
      <rect x="34" y="12" width="32" height="14" rx="3" fill="#fff"/>
      <path d="M31 38h32M33 46h31" stroke="#fff" stroke-width="5" fill="none"/>
      <path d="M62 84c8 4 14 0 18-6" fill="#ffd93d" class="ns" opacity="0"/><circle class="ns" cx="74" cy="82" r="5" fill="#ffd2d4" opacity=".0"/>`,
    sailboat: () => `<path d="M50 14v56" fill="none" stroke-width="4"/>
      <path d="M52 16l28 46H52z" fill="#ff5a5f"/><path d="M48 24L24 62h24z" fill="#fff"/>
      <path d="M14 68h72l-10 18H24z" fill="#a9744f"/><path d="M20 90q6-6 12 0t12 0 12 0 12 0 12 0" fill="none" stroke="#4d96ff" stroke-width="4"/>
      ${star5(50, 12, 6, 2.6, '#ffd93d')}`,
    fish: () => `<path d="M72 50l22-18v36z" fill="#ffb066"/>
      <ellipse cx="46" cy="50" rx="34" ry="24" fill="#ff9f43"/>
      <path d="M40 28q8-12 20-4l-4 8z" fill="#ffb066"/>
      <path d="M58 32q8 18 0 36" fill="none" stroke="#ffd29c" stroke-width="5"/>
      ${eye(28, 44, 4)}${smile(24, 58, 6, 4)}${cheek(36, 56)}
      <circle cx="14" cy="26" r="4" fill="#d6efff"/><circle cx="22" cy="14" r="2.6" fill="#d6efff"/>`,
    fan: () => `<rect x="44" y="64" width="12" height="22" rx="3" fill="#8f7bd8"/><ellipse cx="50" cy="88" rx="22" ry="6" fill="#8f7bd8"/>
      <circle cx="50" cy="42" r="34" fill="#eaf6ff"/>
      <g fill="#4d96ff"><path d="M50 42C40 22 52 12 60 18c6 8-2 18-10 24z"/><path d="M50 42C70 40 78 52 72 60c-8 6-18 0-22-18z"/><path d="M50 42C34 54 22 46 26 36c6-8 16-6 24 6z"/></g>
      <circle cx="50" cy="42" r="6" fill="#ffd93d"/>`,
    fork: () => `<path d="M30 12v22c0 8 6 12 12 12v42h8V46c6 0 12-4 12-12V12h-6v20h-4V12h-6v20h-4V12h-6v20h-4V12z" fill="#cfd8e3"/>
      <path d="M44 48v38" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>`,
    ball: () => `<circle cx="50" cy="50" r="38" fill="#fff"/>
      ${wedge(50, 50, 38, -Math.PI / 2, -Math.PI / 6, '#ff5a5f')}${wedge(50, 50, 38, Math.PI / 6, Math.PI / 2, '#4d96ff')}${wedge(50, 50, 38, 5 * Math.PI / 6, 7 * Math.PI / 6, '#ffd93d')}
      <circle cx="50" cy="50" r="38" fill="none"/><circle cx="50" cy="50" r="7" fill="#fff"/>
      <path d="M30 28q4-6 10-8" stroke="#fff" stroke-width="4" fill="none" class="ns" opacity=".8"/>`,
    bus: () => `<rect x="8" y="26" width="84" height="48" rx="12" fill="#ffd93d"/>
      <rect x="14" y="34" width="16" height="16" rx="4" fill="#d6efff"/><rect x="34" y="34" width="16" height="16" rx="4" fill="#d6efff"/>
      <rect x="54" y="34" width="16" height="16" rx="4" fill="#d6efff"/><rect x="74" y="34" width="12" height="22" rx="4" fill="#d6efff"/>
      <path d="M8 58h84" fill="none"/><rect x="10" y="62" width="10" height="6" rx="2" fill="#ff9f43"/>
      <circle cx="28" cy="76" r="9" fill="#4a4a6a"/><circle cx="72" cy="76" r="9" fill="#4a4a6a"/><circle class="ns" cx="28" cy="76" r="3.5" fill="#cfd8e3"/><circle class="ns" cx="72" cy="76" r="3.5" fill="#cfd8e3"/>`,
    bee: () => `<ellipse cx="34" cy="30" rx="14" ry="20" fill="#d6efff" transform="rotate(-25 34 30)"/><ellipse cx="62" cy="28" rx="14" ry="20" fill="#d6efff" transform="rotate(25 62 28)"/>
      <path d="M30 14l-6-8M66 14l6-8" fill="none"/><circle class="ns" cx="24" cy="6" r="3" fill="${INK}"/><circle class="ns" cx="72" cy="6" r="3" fill="${INK}"/>
      <ellipse cx="50" cy="58" rx="32" ry="26" fill="#ffd93d"/>
      <path d="M42 34q-6 24 0 48M60 34q6 24 0 48" fill="none" stroke="${INK}" stroke-width="7"/>
      <path d="M80 62l12 4-12 4" fill="${INK}"/>${eye(34, 52, 3.8)}${eye(50, 52, 3.8)}${smile(42, 62, 6, 5)}${cheek(26, 62)}`,
    pig: () => `<path d="M24 28l-8-14 18 6z" fill="#ff8fc7"/><path d="M76 28l8-14-18 6z" fill="#ff8fc7"/>
      <ellipse cx="50" cy="54" rx="36" ry="33" fill="#ffa6d2"/>
      <ellipse cx="50" cy="64" rx="17" ry="12" fill="#ff8fc7"/>
      <ellipse class="ns" cx="44" cy="64" rx="2.8" ry="4" fill="${INK}"/><ellipse class="ns" cx="56" cy="64" rx="2.8" ry="4" fill="${INK}"/>
      ${eye(34, 46, 4)}${eye(66, 46, 4)}${cheek(26, 58)}${cheek(74, 58)}`,
    pizza: () => `<path d="M50 90L10 24Q50 4 90 24z" fill="#ffd93d"/><path d="M10 24Q50 4 90 24" fill="none" stroke="#e08a3a" stroke-width="9"/>
      <circle cx="40" cy="38" r="7" fill="#ff5a5f"/><circle cx="62" cy="42" r="7" fill="#ff5a5f"/><circle cx="50" cy="62" r="6" fill="#ff5a5f"/>
      <path d="M10 24Q50 4 90 24" fill="none" stroke="#e08a3a" stroke-width="0"/>`,
    pear: () => `<path d="M50 12c-10 0-12 14-14 22-2 8-18 14-18 36 0 14 14 20 32 20s32-6 32-20c0-22-16-28-18-36-2-8-4-22-14-22z" fill="#9be15d"/>
      <path d="M50 12c0-6 2-8 6-10" fill="none" stroke-width="4"/><path d="M52 14c8-8 18-4 18-4s-2 10-14 10z" fill="#4cc364"/>
      ${eye(40, 62, 3.4)}${eye(60, 62, 3.4)}${smile(50, 70, 6, 5)}<path d="M30 52q4-8 8-10" stroke="#d5f5a8" stroke-width="4" fill="none" class="ns"/>`,
    tent: () => `<path d="M8 86L50 14l42 72z" fill="#ff9f43"/><path d="M50 14l16 72H34z" fill="#ffcf8a"/>
      <path d="M50 14l-4 72M50 14l4 72" fill="none" stroke-width="0"/><path d="M50 40L36 86h28z" fill="#6b4f8a"/>
      <path d="M50 14V4" fill="none"/><path d="M50 4l14 4-14 4z" fill="#ff5a5f"/><path d="M4 88h92" fill="none" stroke="#4cc364" stroke-width="5"/>`,
    teapot: () => `<path d="M24 52c-12-2-16 10-8 18" fill="none" stroke-width="5"/><path d="M76 52l16-14" fill="none" stroke-width="6"/>
      <ellipse cx="50" cy="60" rx="30" ry="26" fill="#4dd0c8"/><path d="M26 44h48" fill="none" stroke-width="0"/>
      <path d="M32 36q18-20 36 0z" fill="#2ec4b6"/><circle cx="50" cy="26" r="5" fill="#ffd93d"/>
      ${eye(40, 58, 3.6)}${eye(60, 58, 3.6)}${smile(50, 66, 6, 5)}${cheek(32, 66)}${cheek(68, 66)}
      <path d="M26 84h48" stroke="#2ec4b6" stroke-width="5" fill="none"/>`,
    turtle: () => `<ellipse cx="50" cy="52" rx="38" ry="30" fill="#4cc364" stroke-width="0" opacity="0"/>
      <circle cx="84" cy="50" r="12" fill="#9be15d"/>${eye(87, 47, 2.6)}<path d="M82 56q4 3 8 0" fill="none" stroke-width="2.4"/>
      <ellipse cx="26" cy="78" rx="9" ry="8" fill="#9be15d"/><ellipse cx="64" cy="80" rx="9" ry="8" fill="#9be15d"/><path d="M6 62l10 6-10 4z" fill="#9be15d"/>
      <path d="M12 72C12 38 30 22 48 22s34 16 34 50z" fill="#3fae5a"/>
      <path d="M30 42h36M24 56h50M48 24v48" fill="none" stroke="#9be15d" stroke-width="4"/>`,
    net: () => `<path d="M74 34L92 8" stroke="#a9744f" stroke-width="8" fill="none"/>
      <path d="M22 36c-2 26 10 46 28 50 18-4 30-24 28-50z" fill="#eaf6ff"/>
      <path d="M26 50h48M28 62h44M34 74h32M36 36l8 48M50 36v50M64 36l-8 48" stroke-width="2" opacity=".45" fill="none"/>
      <ellipse cx="50" cy="36" rx="28" ry="9" fill="none" stroke-width="5.5"/>`,
    nest: () => `<path d="M10 56c0 24 18 34 40 34s40-10 40-34z" fill="#c68a53"/>
      <path d="M14 62q36 12 72 0M18 72q32 10 64 0M26 82q24 6 48 0" fill="none" stroke="#8a5a33" stroke-width="3"/>
      <ellipse cx="32" cy="50" rx="11" ry="14" fill="#9fd8ff"/><ellipse cx="52" cy="46" rx="11" ry="14" fill="#c9b6ff"/><ellipse cx="71" cy="51" rx="11" ry="14" fill="#9fd8ff"/>
      <path d="M26 44q2-4 5-4M47 40q2-4 5-4" stroke="#fff" stroke-width="3" fill="none" class="ns"/>`,
    nail: () => `<ellipse cx="50" cy="16" rx="22" ry="8" fill="#9aa8bb"/><path d="M44 16h12v62l-6 14-6-14z" fill="#cfd8e3"/>
      <path d="M48 20v56" stroke="#fff" stroke-width="3" class="ns" fill="none"/>`,
    dog: () => `<path d="M16 34c-10 6-12 30-2 40 8 4 14-8 14-24z" fill="#a9744f"/><path d="M84 34c10 6 12 30 2 40-8 4-14-8-14-24z" fill="#a9744f"/>
      <ellipse cx="50" cy="52" rx="32" ry="34" fill="#e9b97c"/><ellipse cx="50" cy="64" rx="17" ry="14" fill="#fff0d9"/>
      <ellipse cx="50" cy="56" rx="8" ry="6" fill="${INK}"/><path d="M50 62v6" fill="none"/><path d="M42 68q8 8 16 0" fill="none"/>
      <path d="M46 71q4 10 8 0z" fill="#ff7aa0"/>${eye(36, 44, 4)}${eye(64, 44, 4)}
      <path d="M30 34q6-6 12-2M70 34q-6-6-12-2" fill="none" stroke-width="2.6"/>`,
    duck: () => `<path d="M6 76q30 12 62 0l14-14c8-8 10-20 0-24" fill="none" stroke-width="0"/>
      <path d="M14 56c0-14 14-20 32-20s36 8 40 28c-6 18-30 24-48 22S14 72 14 56z" fill="#ffd93d"/>
      <path d="M30 56c10-6 24-2 26 6-8 8-24 6-26-6z" fill="#ffc400"/>
      <circle cx="66" cy="28" r="18" fill="#ffd93d"/><path d="M78 28h14l-4 8H80z" fill="#ff9f43"/>${eye(68, 24, 3.6)}${cheek(64, 34)}
      <path d="M6 88q8-6 16 0t16 0 16 0 16 0 16 0" fill="none" stroke="#4d96ff" stroke-width="4"/>`,
    donut: () => `<circle cx="50" cy="50" r="38" fill="#f1b36b"/><circle cx="50" cy="50" r="34" fill="#ff8fc7" class="ns"/>
      <path d="M50 18c-18 0-32 14-32 32s14 32 32 32 32-14 32-32-14-32-32-32zm0 22a10 10 0 110 20 10 10 0 010-20z" fill="#ff8fc7" fill-rule="evenodd"/>
      <circle cx="50" cy="50" r="38" fill="none"/><circle cx="50" cy="50" r="10" fill="#e8f7ff"/>
      <g stroke-width="3.4" fill="none"><path d="M30 34l5 3" stroke="#ffd93d"/><path d="M66 30l-4 5" stroke="#4d96ff"/><path d="M76 52l-6 2" stroke="#9be15d"/><path d="M62 74l-3-6" stroke="#ffd93d"/><path d="M36 70l5-4" stroke="#fff"/><path d="M24 54l6 1" stroke="#4d96ff"/></g>`,
    cat: () => `<path d="M16 44L18 10l24 14z" fill="#ff9f43"/><path d="M84 44L82 10 58 24z" fill="#ff9f43"/>
      <path d="M22 36l1-14 10 6zM78 36l-1-14-10 6z" fill="#ffb3c7" class="ns"/>
      <ellipse cx="50" cy="56" rx="36" ry="32" fill="#ffb066"/><path d="M42 26l2 8M50 24v9M58 26l-2 8" stroke="#e57a1f" stroke-width="3" fill="none"/>
      <ellipse cx="50" cy="66" rx="14" ry="10" fill="#fff0d9" class="ns"/>
      ${eye(34, 52, 4.2)}${eye(66, 52, 4.2)}<path d="M46 62l4 4 4-4z" fill="#ff6f91"/><path d="M50 66v3M44 71q6 4 6-2 0 6 6 2" fill="none" stroke-width="2.4"/>
      <path d="M20 62H6M20 68l-12 5M80 62h14M80 68l12 5" stroke-width="2.4" fill="none"/>`,
    kite: () => `<path d="M50 6L82 38 50 74 18 38z" fill="#ff5a5f"/><path d="M50 6L82 38 50 38z" fill="#4d96ff"/><path d="M50 74L18 38h32z" fill="#4d96ff"/>
      <path d="M50 6v68M18 38h64" fill="none" stroke-width="2.6"/>
      <path d="M50 74c-6 8 8 10 0 18" fill="none" stroke-width="3"/><path d="M44 80l6 2-6 3zM56 88l-6 2 6 3z" fill="#ffd93d"/>`,
    cow: () => `<path d="M20 28L8 14l18 2z" fill="#fff"/><path d="M80 28L92 14 74 16z" fill="#fff"/>
      <ellipse cx="14" cy="42" rx="12" ry="8" fill="#fff" transform="rotate(20 14 42)"/><ellipse cx="86" cy="42" rx="12" ry="8" fill="#fff" transform="rotate(-20 86 42)"/>
      <ellipse cx="50" cy="50" rx="30" ry="34" fill="#fff"/><path d="M28 30c6-8 14-8 16 0-2 8-12 12-16 0z" fill="${INK}"/>
      <ellipse cx="50" cy="70" rx="22" ry="16" fill="#ffb3c7"/><ellipse class="ns" cx="42" cy="70" rx="3" ry="4.5" fill="${INK}"/><ellipse class="ns" cx="58" cy="70" rx="3" ry="4.5" fill="${INK}"/>
      ${eye(38, 46, 4)}${eye(62, 46, 4)}<path d="M62 22c8-2 12 6 8 10-4 4-12 0-8-10z" fill="${INK}"/>`,
    hat: () => `<ellipse cx="50" cy="66" rx="44" ry="14" fill="#f7c873"/><path d="M24 64c-2-30 10-46 26-46s28 16 26 46z" fill="#f7c873"/>
      <path d="M25 56q25 10 50 0v-9q-25 10-50 0z" fill="#ff5a5f"/><path d="M14 66q36 14 72 0" fill="none" stroke="#e0a64a" stroke-width="3"/>`,
    house: () => `<rect x="62" y="12" width="12" height="26" fill="#c26b4a"/><rect x="18" y="44" width="64" height="44" fill="#ffe3a8"/>
      <path d="M8 48L50 12l42 36z" fill="#ff5a5f"/><rect x="42" y="60" width="16" height="28" rx="3" fill="#4d96ff"/><circle class="ns" cx="54" cy="76" r="1.8" fill="#ffd93d"/>
      <rect x="22" y="56" width="14" height="14" rx="2" fill="#d6efff"/><rect x="64" y="56" width="14" height="14" rx="2" fill="#d6efff"/>`,
    hen: () => `<path d="M80 52c10-12 14-4 10 4s-8 12-14 14z" fill="#ffb066"/>
      <ellipse cx="46" cy="58" rx="32" ry="26" fill="#fff"/><path d="M34 60c8-8 24-6 26 6-8 10-24 8-26-6z" fill="#ffe3b3"/>
      <circle cx="40" cy="30" r="18" fill="#fff"/><path d="M34 14q-2-10 6-8 2-6 8 0 6-2 4 8z" fill="#ff5a5f"/>
      <path d="M24 30l-12 4 12 6z" fill="#ff9f43"/><path d="M36 42q-2 8 2 10" fill="#ff5a5f" stroke="#ff5a5f"/>${eye(38, 28, 3.4)}
      <path d="M40 84v8M52 84v8M36 92h8M48 92h8" stroke="#ff9f43" stroke-width="3.4" fill="none"/>`,
    goat: () => `<path d="M34 28C20 18 24 2 40 4" fill="none" stroke="#c99a5b" stroke-width="7"/><path d="M66 28C80 18 76 2 60 4" fill="none" stroke="#c99a5b" stroke-width="7"/>
      <ellipse cx="19" cy="46" rx="15" ry="6" fill="#e8d9c4" transform="rotate(25 19 46)"/><ellipse cx="81" cy="46" rx="15" ry="6" fill="#e8d9c4" transform="rotate(-25 81 46)"/>
      <path d="M28 36c0-14 10-20 22-20s22 6 22 20c0 14-6 28-12 38H40C34 64 28 50 28 36z" fill="#f4ead9"/>
      <ellipse cx="50" cy="66" rx="12" ry="9" fill="#ffd9dd"/><ellipse class="ns" cx="45" cy="66" rx="2" ry="2.8" fill="${INK}"/><ellipse class="ns" cx="55" cy="66" rx="2" ry="2.8" fill="${INK}"/>
      <ellipse class="ns" cx="39" cy="43" rx="4.6" ry="2.8" fill="${INK}"/><ellipse class="ns" cx="61" cy="43" rx="4.6" ry="2.8" fill="${INK}"/>
      <path d="M41 76L50 98 59 76z" fill="#e8d9c4"/><path d="M50 80v12" fill="none" stroke-width="2"/>`,
    gift: () => `<rect x="12" y="40" width="76" height="48" rx="5" fill="#4d96ff"/><rect x="8" y="30" width="84" height="16" rx="5" fill="#6aa9ff"/>
      <rect x="44" y="30" width="12" height="58" fill="#ffd93d"/><path d="M50 30C34 10 16 22 28 30z" fill="#ff8fc7"/><path d="M50 30C66 10 84 22 72 30z" fill="#ff8fc7"/><circle cx="50" cy="30" r="5" fill="#ff5a5f"/>`,
    guitar: () => `<path d="M62 44L88 12" stroke="#a9744f" stroke-width="8" fill="none"/><rect x="82" y="2" width="14" height="12" rx="3" fill="#6b4f8a" transform="rotate(40 88 8)"/>
      <path d="M26 46c-10 10-14 26-4 36 10 12 28 8 40-4 10-10 8-22-2-26-6-2-6-8-6-8-6-8-20-8-28 2z" fill="#ff9f43"/>
      <circle cx="44" cy="64" r="8" fill="${INK}"/><path d="M36 74l22-22" stroke="#e0a64a" stroke-width="3" fill="none" class="ns"/>
      <path d="M58 46l-16 16" fill="none" stroke-width="0"/>`,
    frog: () => `<circle cx="28" cy="26" r="16" fill="#6fd66f"/><circle cx="72" cy="26" r="16" fill="#6fd66f"/>
      <ellipse cx="50" cy="58" rx="40" ry="32" fill="#6fd66f"/>
      <circle cx="28" cy="26" r="10" fill="#fff"/><circle cx="72" cy="26" r="10" fill="#fff"/>${eye(29, 27, 5)}${eye(71, 27, 5)}
      <path d="M22 60Q50 88 78 60" fill="none" stroke-width="4"/>${cheek(22, 62)}${cheek(78, 62)}
      <circle class="ns" cx="44" cy="46" r="1.8" fill="${INK}"/><circle class="ns" cx="56" cy="46" r="1.8" fill="${INK}"/>`,
  };

  /* Display data: word, first sound, last sound, cl = ends in a consonant cluster (kept out of ending-sound hunts). */
  const PICS = [
    ['moon', 'm', 'n'], ['mouse', 'm', 's'], ['milk', 'm', 'k'],
    ['sun', 's', 'n'], ['sock', 's', 'k'], ['sailboat', 's', 't'],
    ['fish', 'f', 'sh'], ['fan', 'f', 'n'], ['fork', 'f', 'k'],
    ['net', 'n', 't'], ['nest', 'n', 't', 1], ['nail', 'n', 'l'],
    ['ball', 'b', 'l'], ['bus', 'b', 's'], ['bee', 'b', ''],
    ['pig', 'p', 'g'], ['pizza', 'p', ''], ['pear', 'p', 'r'],
    ['tent', 't', 't', 1], ['teapot', 't', 't'], ['turtle', 't', 'l'],
    ['dog', 'd', 'g'], ['duck', 'd', 'k'], ['donut', 'd', 't'],
    ['cat', 'k', 't'], ['kite', 'k', 't'], ['cow', 'k', ''],
    ['hat', 'h', 't'], ['house', 'h', 's'], ['hen', 'h', 'n'],
    ['goat', 'g', 't'], ['gift', 'g', 't', 1], ['guitar', 'g', 'r'],
    ['frog', 'f', 'g', 0, 1],
  ].map(([id, init, fin, cl, noInit]) => ({ id, name: id, init: noInit ? 'fr' : init, fin, cl: !!cl }));

  const mk = (inner, vb = '0 0 100 100', cls = 'art') =>
    `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;
  const pic = id => mk(PIC[id]());

  /* ---------- Mascot: Ollie the owl (the same owl as in "Little Steps with Ollie"), drawn in this app's outlined style ---------- */
  /* hat: something Ollie wears from the Prize Corner (js/tickets.js draws them in LG.art.HATS). Left out, he wears what the current player
     chose (LG.art.hat()); null = nothing. It is drawn last, inside the body group, so it moves with him and never covers his eyes or beak. */
  function mascot(mood = 'happy', hat) {
    const BROWN = '#8a5a3c', DARK = '#7a4d31', WING = '#6e452c', CREAM = '#f3d9b1', BEAK = '#ff9f2e';
    const wings = mood === 'cheer'
      ? `<ellipse cx="9" cy="58" rx="9.5" ry="23" fill="${WING}" transform="rotate(-30 9 58)"/><ellipse cx="111" cy="58" rx="9.5" ry="23" fill="${WING}" transform="rotate(30 111 58)"/>`
      : `<ellipse cx="18" cy="98" rx="9.5" ry="22" fill="${WING}" transform="rotate(14 18 98)"/><ellipse cx="102" cy="98" rx="9.5" ry="22" fill="${WING}" transform="rotate(-14 102 98)"/>`;
    const beak = mood === 'cheer'
      ? `<path d="M54.5 82q5.5 11 11 0z" fill="#b8472a"/><path d="M53 72h14l-7 9z" fill="${BEAK}"/>`
      : `<path d="M53.9 72.4h12.2L60 83.4z" fill="${BEAK}"/>`;
    const brow = mood === 'think' ? `<path d="M66 37q10-7 20-1" fill="none"/>` : '';
    const gaze = mood === 'think' ? [-3.5, -3.5] : [0, 0];
    return mk(`
      <g class="pip-body">
      <ellipse cx="45" cy="135" rx="12" ry="7" fill="${BEAK}"/><ellipse cx="75" cy="135" rx="12" ry="7" fill="${BEAK}"/>
      ${wings}
      <path d="M25.8 37.5L35.6 15 46.5 33.4z" fill="${DARK}"/><path d="M94.2 37.5L84.4 15 73.5 33.4z" fill="${DARK}"/>
      <ellipse cx="60" cy="82" rx="41.5" ry="51" fill="${BROWN}"/>
      <ellipse cx="60" cy="98" rx="26.5" ry="32" fill="${CREAM}" class="ns"/>
      <path d="M43 90q5 5 10 0M58 99q5 5 10 0M47 111q5 5 10 0M65 113q5 5 10 0" fill="none" stroke="#d9b98a" stroke-width="2.4"/>
      <g class="pip-eyes"><circle cx="43" cy="58" r="17" fill="#fff"/><circle cx="77" cy="58" r="17" fill="#fff"/>
      ${eye(45.5 + gaze[0], 60 + gaze[1], 8.5)}${eye(74.5 + gaze[0], 60 + gaze[1], 8.5)}</g>
      ${brow}${beak}${wearing(hat)}
      </g>`, '-14 -6 148 150', 'art mascot');
  }

  function wearing(hat) {
    const A = LG.art || {}, id = hat !== undefined ? hat : (typeof A.hat === 'function' ? A.hat() : null), f = id && A.HATS && A.HATS[id];
    return f ? `<g class="pip-hat">${f()}</g>` : '';
  }

  /* ---------- Hub tile icons ---------- */
  const ICON = {
    /* an arcade ticket (js/tickets.js): flat, rounded, pink with a yellow middle, notched sides and a star */
    ticket: () => `<g transform="rotate(-10 50 50)"><path d="M10 26h80v15a9 9 0 000 18v15H10V59a9 9 0 000-18z" fill="#ff6fb5"/>
      <rect class="ns" x="25" y="33" width="50" height="34" rx="6" fill="#ffd93d"/>
      <path class="ns" d="M20 31v38M80 31v38" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 5"/>
      ${star5(50, 51, 14, 6, '#ff6fb5')}</g>`,
    sh: () => `<circle cx="42" cy="42" r="28" fill="#d6efff"/><path d="M66 66l24 24" stroke="#a9744f" stroke-width="11" fill="none"/>
      <circle cx="42" cy="42" r="28" fill="none" stroke-width="6" stroke="${INK}"/>
      <path d="M30 34q-6 8 0 16M38 28q-12 14 0 28M46 24q-18 18 0 36" fill="none" stroke="#ff5a5f" stroke-width="4.5"/><circle class="ns" cx="55" cy="42" r="5" fill="#ff5a5f"/>`,
    rt: () => `<path d="M34 76V28l44-10v48" fill="none" stroke-width="5"/><path d="M34 40l44-10" fill="none" stroke-width="8"/>
      <ellipse cx="26" cy="76" rx="14" ry="10" fill="#ff8fc7"/><ellipse cx="70" cy="66" rx="14" ry="10" fill="#9b6bff"/>`,
    wb: () => `<rect x="8" y="52" width="40" height="40" rx="8" fill="#ff5a5f"/><rect x="52" y="52" width="40" height="40" rx="8" fill="#4d96ff"/><rect x="30" y="10" width="40" height="40" rx="8" fill="#ffd93d"/>
      <text class="ns" x="28" y="82" font-size="30" font-weight="700" fill="#fff" text-anchor="middle" font-family="Kid Reader,sans-serif">c</text>
      <text class="ns" x="72" y="82" font-size="30" font-weight="700" fill="#fff" text-anchor="middle" font-family="Kid Reader,sans-serif">a</text>
      <text class="ns" x="50" y="40" font-size="30" font-weight="700" fill="${INK}" text-anchor="middle" font-family="Kid Reader,sans-serif">t</text>`,
    sw: () => `<rect x="34" y="68" width="32" height="26" rx="5" fill="#ffd93d"/><rect x="34" y="40" width="32" height="26" rx="5" fill="#ff8fc7"/>
      <rect x="10" y="12" width="32" height="26" rx="5" fill="#4d96ff"/><rect x="58" y="12" width="32" height="26" rx="5" fill="#9be15d"/>
      <path d="M26 20v10M22 25h8" stroke="#fff" stroke-width="3" fill="none" class="ns"/><circle class="ns" cx="74" cy="25" r="5" fill="#fff"/>`,
    ss: () => `<path d="M12 18h76a6 6 0 016 6v40a6 6 0 01-6 6H52l-18 18V70H12a6 6 0 01-6-6V24a6 6 0 016-6z" fill="#fff"/>
      <circle cx="50" cy="44" r="22" fill="#ffd93d"/>${eye(42, 38, 3.4)}${eye(58, 38, 3.4)}<path d="M38 50Q50 64 62 50z" fill="#7a2e4d"/><path d="M46 56q4 4 8 0" fill="#ff8fa3" class="ns"/>`,
    snk: () => `<rect x="14" y="44" width="72" height="46" fill="#ffe3a8"/><path d="M8 20h84l6 26H2z" fill="#fff"/>
      <path d="M8 20h14l-4 26H2zM36 20h14l-2 26H32zM64 20h14l4 26H66z" fill="#ff5a5f"/>
      <path d="M2 46q8 10 16 0t16 0 16 0 16 0 16 0 16 0" fill="#fff"/><rect x="26" y="58" width="48" height="10" rx="3" fill="#a9744f"/>
      <circle cx="40" cy="54" r="6" fill="#ff5a5f"/><path d="M40 48q0-6 5-6" fill="none" stroke-width="2.4"/><circle cx="58" cy="54" r="6" fill="#ffd93d"/>`,
    nlr: () => `<path d="M8 74h84" stroke-width="6" fill="none"/><path d="M16 66v16M38 66v16M60 66v16M82 66v16" stroke-width="4" fill="none"/>
      <path d="M16 54Q27 20 38 54M38 54Q49 20 60 54" fill="none" stroke="#ff5a5f" stroke-width="4.5" stroke-dasharray="1 8"/>
      <circle cx="60" cy="44" r="14" fill="#9be15d"/>${eye(56, 42, 2.8)}${eye(66, 42, 2.8)}<path d="M55 50Q60 55 65 50" fill="none" stroke-width="2.4"/>
      <path d="M84 66V26" stroke-width="3.6" fill="none"/><path d="M84 26l12 5-12 6z" fill="#ffd93d"/>`,
    mt: () => `<rect x="6" y="26" width="88" height="48" rx="8" fill="#fff"/><path d="M28 26v48M50 26v48M72 26v48M6 50h88" fill="none" stroke-width="3"/>
      <g fill="#ff5a5f"><circle cx="17" cy="38" r="7"/><circle cx="39" cy="38" r="7"/><circle cx="61" cy="38" r="7"/><circle cx="83" cy="38" r="7"/><circle cx="17" cy="62" r="7"/><circle cx="39" cy="62" r="7"/><circle cx="61" cy="62" r="7"/></g>`,
    cd: () => `<circle cx="42" cy="46" r="34" fill="#fff"/><circle cx="42" cy="46" r="34" fill="none" stroke-width="6"/>
      <g fill="none" stroke-width="3.4"><path d="M42 16v6M42 70v6M12 46h6M66 46h6"/></g><path d="M42 46V28M42 46l14 8" stroke="#ff5a5f" stroke-width="5" fill="none"/><circle class="ns" cx="42" cy="46" r="4" fill="${INK}"/>
      <path d="M26 20c4-14 36-14 40 0z" fill="#a9744f"/><path d="M22 20h48" stroke-width="5" fill="none"/>
      <circle cx="68" cy="68" r="14" fill="#d6efff" opacity=".9"/><circle cx="68" cy="68" r="14" fill="none" stroke-width="5"/><path d="M78 78l14 14" stroke="#a9744f" stroke-width="9" fill="none"/>`,
    spy: () => `<path d="M10 80L34 34l24 46z" fill="#ff5a5f"/><rect x="50" y="24" width="38" height="38" rx="4" fill="#4d96ff"/>
      <circle cx="50" cy="66" r="22" fill="#ffd93d"/>${eye(42, 62, 3.4)}${eye(58, 62, 3.4)}<path d="M42 74Q50 80 58 74" fill="none"/>
      <path d="M28 54h44" stroke-width="0"/><path d="M32 56h36v8H32z" fill="${INK}" opacity="0"/>`,
    trail: () => `<path d="M14 88Q8 66 30 62T60 44 82 18" fill="none" stroke="#c58b5a" stroke-width="9" stroke-linecap="round" stroke-dasharray="2 13"/>
      <ellipse cx="16" cy="86" rx="11" ry="7" fill="#9be15d"/><ellipse cx="44" cy="58" rx="11" ry="7" fill="#9be15d"/><ellipse cx="68" cy="36" rx="11" ry="7" fill="#9be15d"/>
      <path d="M82 30V6" stroke-width="3.6" fill="none"/><path d="M82 6l14 6-14 7z" fill="#ff5a5f"/>${star5(44, 56, 8, 3.4, '#ffd93d')}`,
    nn: () => `<rect x="6" y="58" width="88" height="28" rx="4" fill="#ffe9a8"/><path d="M14 58v10M26 58v6M38 58v10M50 58v6M62 58v10M74 58v6M86 58v10" fill="none" stroke-width="2.6"/>
      <rect x="10" y="14" width="46" height="26" rx="5" fill="#4d96ff"/><rect x="56" y="14" width="30" height="26" rx="5" fill="#ff9f43"/>`,
    /* Math Blast: a rocket taking off through + − × */
    mb: () => `<g transform="rotate(38 50 54)"><path d="M41 74h18l-9 24z" fill="#ffb800"/><path d="M45 74h10l-5 13z" fill="#ff5a5f" class="ns"/>
      <path d="M36 52L22 72l15-2zM64 52l14 20-15-2z" fill="#7b3fe4"/><path d="M50 6c15 12 19 36 13 68H37C31 42 35 18 50 6z" fill="#fff"/>
      <path d="M50 6c8 6 13 15 15 25H35c2-10 7-19 15-25z" fill="#ff4fa3"/><circle cx="50" cy="45" r="8" fill="#4dd4ff"/></g>
      <path d="M14 16v16M6 24h16" stroke="#3fc46a" stroke-width="6" fill="none"/><path d="M70 86h18" stroke="#4d96ff" stroke-width="6" fill="none"/>
      <path d="M8 66l12 12M20 66L8 78" stroke="#ff5a5f" stroke-width="5.5" fill="none"/>${star5(84, 16, 9, 4, '#ffd93d')}`,
    /* Ollie's Arcade (js/arcade.js): an arcade cabinet with a screen, a joystick and two buttons */
    arcade: () => `<path d="M24 8h52l-4 14H28z" fill="#ff4fa3"/><path d="M20 22h60v70H20z" fill="#7b3fe4"/><rect x="28" y="28" width="44" height="30" rx="4" fill="#1f1640"/>
      <path class="ns" d="M36 50l6-8 6 5 7-10 8 13" fill="none" stroke="#4dd4ff" stroke-width="3"/>${star5(62, 35, 4.5, 2, '#ffd93d')}
      <path d="M16 62h68v10H16z" fill="#b79bff"/><path d="M38 62V52" fill="none" stroke-width="3.4"/><circle cx="38" cy="50" r="5.5" fill="#ff5a5f"/>
      <circle cx="56" cy="67" r="3.6" fill="#ffd93d"/><circle cx="67" cy="67" r="3.6" fill="#3fc46a"/><path d="M30 80h40" fill="none" stroke="#b79bff" stroke-width="4"/>`,
    /* Ollie's Treehouse: a little house with a round window in a leafy tree, and a rope ladder */
    th: () => `<path d="M44 96V60h12v36z" fill="#a9744f"/><path d="M44 70L30 58M56 72l12-10" fill="none" stroke="#a9744f" stroke-width="5"/>
      <circle cx="28" cy="30" r="20" fill="#3fc46a"/><circle cx="72" cy="30" r="20" fill="#3fc46a"/><circle cx="50" cy="20" r="18" fill="#5fd67f"/>
      <path d="M26 48h48v16H26z" fill="#ff9f43"/><path d="M20 50l30-22 30 22z" fill="#ff5a5f"/><circle cx="50" cy="55" r="5" fill="#fff3c4"/>
      <path d="M22 66h56" fill="none" stroke="#c58b5a" stroke-width="5"/><g fill="none" stroke="#c58b5a" stroke-width="2.6"><path d="M66 66v28M76 66v28M66 74h10M66 82h10M66 90h10"/></g>`,
    st: () => `<path d="M8 22Q30 12 50 24V86Q30 74 8 84z" fill="#fff"/><path d="M92 22Q70 12 50 24V86Q70 74 92 84z" fill="#fff"/>
      <path d="M50 24V86" fill="none"/><path d="M16 36q16-4 28 4M16 50q16-4 28 4" fill="none" stroke="#c9b6ff" stroke-width="3.4"/>
      ${star5(70, 48, 14, 6, '#ffd93d')}`,
    sticker: () => `<rect x="10" y="10" width="80" height="80" rx="16" fill="#ff8fc7"/><path d="M62 90L90 62v14a14 14 0 01-14 14z" fill="#ffe3ef"/>
      ${star5(46, 48, 28, 12, '#ffd93d')}`,
  };

  /* ---------- Stickers earned for finishing a round ---------- */
  const STICKERS = {
    star: () => star5(50, 52, 42, 18, '#ffd93d') + eye(42, 52, 3.2) + eye(58, 52, 3.2) + smile(50, 60, 6, 5),
    rocket: () => `<path d="M50 6c18 14 22 40 16 60H34C28 46 32 20 50 6z" fill="#fff"/><circle cx="50" cy="38" r="9" fill="#4d96ff"/>
      <path d="M34 54L18 74l18-4zM66 54l16 20-18-4z" fill="#ff5a5f"/><path d="M40 66h20l-10 26z" fill="#ff9f43"/><path d="M50 6c10 8 16 18 18 30H32c2-12 8-22 18-30z" fill="#ff5a5f"/>`,
    rainbow: () => `<path d="M8 78a42 42 0 0184 0h-14a28 28 0 00-56 0z" fill="#ff5a5f"/><path d="M22 78a28 28 0 0156 0h-14a14 14 0 00-28 0z" fill="#ffd93d"/><path d="M36 78a14 14 0 0128 0z" fill="#4d96ff"/>
      <circle cx="14" cy="82" r="10" fill="#fff"/><circle cx="26" cy="86" r="9" fill="#fff"/><circle cx="86" cy="82" r="10" fill="#fff"/><circle cx="74" cy="86" r="9" fill="#fff"/>`,
    icecream: () => `<path d="M30 52h40L50 94z" fill="#f1b36b"/><path d="M38 60l8 22M52 60l-6 24M62 60l-12 28" stroke="#c98a45" stroke-width="2.4" fill="none"/>
      <circle cx="50" cy="40" r="22" fill="#ff8fc7"/><circle cx="36" cy="46" r="14" fill="#ffd93d"/><circle cx="64" cy="46" r="14" fill="#9fd8ff"/><circle cx="50" cy="16" r="6" fill="#ff5a5f"/>`,
    balloon: () => `<ellipse cx="50" cy="40" rx="28" ry="34" fill="#ff5a5f"/><path d="M44 74h12l-6 8z" fill="#ff5a5f"/><path d="M50 82q-8 6 0 12t0 8" fill="none" stroke-width="3"/>
      <path d="M34 28q4-10 12-12" stroke="#fff" stroke-width="5" fill="none" class="ns" opacity=".7"/>`,
    flower: () => `<path d="M50 56v38" stroke="#4cc364" stroke-width="6" fill="none"/><path d="M50 80c-16-2-20-12-20-12s14-2 20 12z" fill="#4cc364"/>
      <g fill="#ff8fc7"><circle cx="50" cy="18" r="14"/><circle cx="76" cy="36" r="14"/><circle cx="66" cy="64" r="14"/><circle cx="34" cy="64" r="14"/><circle cx="24" cy="36" r="14"/></g><circle cx="50" cy="44" r="14" fill="#ffd93d"/>${eye(45, 42, 2.4)}${eye(55, 42, 2.4)}`,
    heart: () => `<path d="M50 88C16 62 6 40 18 24c10-12 26-8 32 4 6-12 22-16 32-4 12 16 2 38-32 64z" fill="#ff5a7f"/><path d="M26 32q4-8 12-6" stroke="#fff" stroke-width="5" fill="none" class="ns" opacity=".7"/>`,
    crown: () => `<path d="M12 78L8 28l28 22 14-30 14 30 28-22-4 50z" fill="#ffd93d"/><rect x="12" y="76" width="76" height="12" rx="4" fill="#ffb800"/>
      <circle cx="30" cy="66" r="5" fill="#ff5a5f"/><circle cx="50" cy="66" r="5" fill="#4d96ff"/><circle cx="70" cy="66" r="5" fill="#9be15d"/>`,
    cupcake: () => `<path d="M22 54h56l-8 38H30z" fill="#4d96ff"/><path d="M36 56l4 34M50 56v34M64 56l-4 34" stroke="#9fd0ff" stroke-width="3" fill="none"/>
      <path d="M16 54c-4-16 12-22 18-18 2-14 30-14 32 0 8-4 20 2 18 18z" fill="#ff8fc7"/><circle cx="50" cy="20" r="8" fill="#ff5a5f"/><circle cx="36" cy="44" r="2.6" fill="#ffd93d" class="ns"/><circle cx="62" cy="40" r="2.6" fill="#fff" class="ns"/>`,
    butterfly: () => `<path d="M50 50C30 10 6 24 14 48c4 10 20 10 36 2z" fill="#9b6bff"/><path d="M50 50C70 10 94 24 86 48c-4 10-20 10-36 2z" fill="#9b6bff"/>
      <path d="M50 54C28 56 20 78 36 86c10 4 14-18 14-32z" fill="#ff8fc7"/><path d="M50 54c22 2 30 24 14 32-10 4-14-18-14-32z" fill="#ff8fc7"/>
      <rect x="45" y="30" width="10" height="50" rx="5" fill="${INK}"/><path d="M47 30q-6-14-12-14M53 30q6-14 12-14" fill="none"/>`,
    planet: () => `<circle cx="50" cy="50" r="26" fill="#ff9f43"/><path d="M34 40q16 8 32 0M30 54q20 10 40 0" stroke="#ffcf8a" stroke-width="5" fill="none" class="ns"/>
      <ellipse cx="50" cy="52" rx="46" ry="12" fill="none" stroke="#9b6bff" stroke-width="7" transform="rotate(-20 50 52)"/>
      <path d="M12 62a46 12 0 0 0 28 8" fill="none" stroke="${INK}" stroke-width="0"/>`,
    trophy: () => `<path d="M28 12h44v22c0 16-10 26-22 26S28 50 28 34z" fill="#ffd93d"/><path d="M28 18H12c0 18 8 26 18 26M72 18h16c0 18-8 26-18 26" fill="none" stroke-width="5"/>
      <rect x="44" y="58" width="12" height="16" fill="#ffb800"/><rect x="30" y="74" width="40" height="14" rx="4" fill="#4d96ff"/>${star5(50, 34, 10, 4.4, '#fff')}`,
  };
  const STICKER_IDS = Object.keys(STICKERS);

  LG.art = { PICS, pic, mascot, mk, icon: id => mk(ICON[id]()), sticker: id => mk(STICKERS[id]()), STICKER_IDS, star: (fill = '#ffd93d') => mk(star5(50, 52, 46, 20, fill)), ICONS: ICON, picIds: Object.keys(PIC) };
})(window.LG = window.LG || {});

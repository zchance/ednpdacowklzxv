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
  };
  const base = A.pic;
  A.pic = id => (P[id] ? A.mk(P[id]()) : base(id));
  A.spec = { P };
})(window.LG = window.LG || {});

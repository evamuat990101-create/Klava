// Клава в SVG по слоям — стиль пака (плоский вектор, толстый тёмный контур, пастель).
// Координаты как в kod/build/draw.py: локальная рамка 800x1320, центр лица (392, 455).
(function () {
  const OL = "#3A2730", SW = 9;
  const SKIN = "#FFD9C2", SKIN_D = "#F5BFA2", CHEEK = "#FFBCB5", FRECK = "#C98670";
  const IRIS = "#8F664F", RING = "#594950", NOSE = "#F6A99B";
  const MOUTH = "#7A2236", TONGUE = "#F27E93";
  const TEETH_Y = "#F1CF62", TEETH_W = "#FFFFFF";
  let uid = 0;

  const P = (d, fill = "none", stroke = OL, sw = SW, extra = "") =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const E = (cx, cy, rx, ry, fill, stroke = OL, sw = SW, extra = "") =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
  const C = (cx, cy, r, fill, stroke = OL, sw = SW, extra = "") =>
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // ---------------- глаза (без век) ----------------
  function eye(cx, cy, kind) {
    if (kind === "happy") return P(`M ${cx - 46},${cy + 14} Q ${cx},${cy - 42} ${cx + 46},${cy + 14}`, "none", OL, 13);
    let r = 66, ir = 47, pr = 21, hl = 13;
    if (kind === "wide") { r = 74; ir = 27; pr = 12; hl = 7; }
    if (kind === "sparkle") { r = 70; ir = 52; pr = 22; hl = 17; }
    let g = C(cx, cy, r, "#FFFFFF", RING, 11);
    g += C(cx, cy, ir, IRIS, OL, 3) + C(cx, cy, pr, OL, OL, 1);
    g += C(cx + ir * 0.33, cy - ir * 0.36, hl, "#FFFFFF", "none", 0);
    g += C(cx - ir * 0.32, cy + ir * 0.33, hl * 0.45, "#FFFFFF", "none", 0);
    if (kind === "sparkle") {
      for (const [dx, dy, s] of [[-ir * 0.1, -ir * 0.05, 15], [ir * 0.42, ir * 0.3, 8]]) {
        const x = cx + dx, y = cy + dy;
        g += `<path d="M ${x},${y - s} Q ${x + s * .18},${y - s * .18} ${x + s},${y} Q ${x + s * .18},${y + s * .18} ${x},${y + s} Q ${x - s * .18},${y + s * .18} ${x - s},${y} Q ${x - s * .18},${y - s * .18} ${x},${y - s} Z" fill="#FFFFFF"/>`;
      }
    }
    return g;
  }

  // ресницы: natural — 3 штуки (как в сериале), long — 6 подлиннее, doll — 7 длинных + нижние
  const LASH = { natural: [[128, 150, 170], 32, 9], long: [[112, 126, 140, 154, 168, 181], 44, 8], doll: [[100, 114, 128, 142, 156, 170, 184], 52, 8] };
  function lashes(cx, cy, side, style, col, r) {
    const [angs, L, w] = LASH[style] || LASH.natural;
    const r0 = (r || 66) + 4;
    let g = "";
    const one = (a0, len, sw, down) => {
      const a = (side > 0 ? a0 : 180 - a0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      const x1 = cx + r0 * ca, y1 = cy - r0 * sa, x2 = cx + (r0 + len) * ca, y2 = cy - (r0 + len) * sa + (down ? 4 : -6);
      return P(`M ${x1.toFixed(1)},${y1.toFixed(1)} Q ${((x1 + x2) / 2 + (side > 0 ? -6 : 6)).toFixed(1)},${((y1 + y2) / 2).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, "none", col || "#1E1418", sw);
    };
    for (const a of angs) g += one(a, L, w);
    if (style === "doll") for (const a of [208, 224, 240]) g += one(a, 20, 6, true);
    return g;
  }

  // ---------------- брови ----------------
  function brows(neat, col) {
    if (!neat) {   // густые неровные, с торчащими волосками (этап 0)
      const c = col || "#4A2E22";
      return P("M 222,352 Q 285,312 352,342", "none", c, 30) + P("M 432,342 Q 499,312 562,352", "none", c, 25)
        + P("M 236,338 L 228,322", "none", c, 7) + P("M 548,334 L 560,318", "none", c, 7)
        + P("M 300,322 L 296,306", "none", c, 6);
    }
    const c = col || "#5C3B2A";
    return P("M 226,350 Q 285,318 350,338", "none", c, 17) + P("M 434,338 Q 499,318 558,350", "none", c, 17);
  }

  // ---------------- макияж (Салон Клавы) ----------------
  // m: {lips, gloss, shadow, liner:{s,c}, lashes:{s,c}, blush, brows, paint:[{c,w,d}], stickers:[{k,x,y,s,r}]}
  let gid = 0;   // сквозной счётчик: на странице сразу несколько SVG Клавы, id градиентов не должны совпадать
  const eyeR = (mood) => mood === "wide" ? 74 : mood === "sparkle" ? 70 : 66;

  // тени: купол над глазом с чётким верхом (как в плоском стиле сериала) и растушёванным низом
  function eyeShadow(cx, cy, col) {
    const id = "es" + (++gid);
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${cy - 110}" x2="0" y2="${cy + 16}">`
      + `<stop offset="0" stop-color="${col}" stop-opacity="0.92"/><stop offset="0.6" stop-color="${col}" stop-opacity="0.8"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`
      + `<path d="M ${cx - 106},${cy + 16} C ${cx - 108},${cy - 84} ${cx - 50},${cy - 110} ${cx},${cy - 110} C ${cx + 50},${cy - 110} ${cx + 108},${cy - 84} ${cx + 106},${cy + 16} Z" fill="url(#${id})"/>`;
  }
  // подводка: тонкая / стрелка / жирная, по верхнему краю глаза
  function liner(cx, cy, side, r, mood, st, col) {
    const w = st === "bold" ? 16 : 8, ox = side > 0 ? -1 : 1;   // наружу: у левого глаза — влево
    let g, x0, y0;
    if (mood === "happy") {
      g = P(`M ${cx - 46},${cy + 14} Q ${cx},${cy - 42} ${cx + 46},${cy + 14}`, "none", col, 13 + (st === "bold" ? 8 : 3));
      x0 = cx + ox * 44; y0 = cy + 10;
    } else {
      g = `<path d="M ${cx - r - 3},${cy} A ${r + 3} ${r + 3} 0 0 1 ${cx + r + 3},${cy}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
      x0 = cx + ox * (r + 2); y0 = cy - 6;
    }
    if (st === "cat") g += `<path d="M ${x0},${y0 - 12} L ${x0 + ox * 50},${y0 - 38} L ${x0 + ox * 2},${y0 + 10} Z" fill="${col}" stroke="${col}" stroke-width="5" stroke-linejoin="round"/>`;
    return g;
  }
  // губы поверх рта — под каждую из трёх улыбок; gloss — блики (без цвета — прозрачный блеск)
  function lips(lv, col, gloss) {
    const fill = col || "#FF9EBB", op = col ? 1 : 0.4, st = col ? `stroke="${OL}" stroke-width="6" stroke-linejoin="round"` : "";
    let sh, hl;
    if (lv <= 5) {
      sh = ["M 312,613 C 345,608 372,621 384,628 Q 392,622 400,628 C 412,621 439,608 472,613 Q 392,668 312,613 Z"];
      hl = [[424, 627, 12, 3.5], [362, 627, 7, 2.5]];
    } else if (lv <= 9) {
      sh = ["M 296,606 C 326,590 362,588 382,598 Q 392,604 402,598 C 422,588 458,590 488,606 Q 392,632 296,606 Z",
        "M 300,608 Q 392,714 484,608 Q 392,750 300,608 Z"];
      hl = [[414, 672, 17, 4.5], [356, 603, 9, 3]];
    } else {
      sh = ["M 300,613 C 330,598 364,596 384,604 Q 392,608 400,604 C 420,596 456,598 488,613 Q 392,628 300,613 Z",
        "M 302,614 Q 394,714 486,614 Q 394,688 302,614 Z"];
      hl = [[418, 657, 15, 3.5], [356, 607, 9, 2.5]];
    }
    let g = sh.map((d) => `<path d="${d}" fill="${fill}" fill-opacity="${op}" ${st}/>`).join("");
    if (lv <= 5 && col) g += P("M 314,614 Q 392,668 470,614", "none", OL, 6);
    if (gloss) for (const [x, y, rx, ry] of hl) g += E(x, y, rx, ry, "#FFFFFF", "none", 0, `opacity="0.85" transform="rotate(-8 ${x} ${y})"`);
    return g;
  }
  // наклейки: сердце, звезда, страз, бабочка, цветок, блёстка. Рисуются в своей рамке −20..20.
  function sticker(k, x, y, s, rot) {
    let d = "";
    if (k === "heart") d = P("M 0,16 C -26,-2 -20,-20 -8,-18 Q -2,-17 0,-9 Q 2,-17 8,-18 C 20,-20 26,-2 0,16 Z", "#FF4F8B", OL, 3.5) + E(-9, -9, 4, 2.6, "#FFFFFF", "none", 0, 'opacity="0.85" transform="rotate(-30 -9 -9)"');
    else if (k === "star") { let p = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 19; p += (i ? " L " : "M ") + (r * Math.cos(a)).toFixed(1) + "," + (r * Math.sin(a)).toFixed(1); } d = P(p + " Z", "#FFD84D", OL, 3.5) + C(-4, -5, 2.5, "#FFFFFF", "none", 0); }
    else if (k === "gem") d = P("M 0,-16 L 14,-4 L 0,16 L -14,-4 Z", "#BFEFFF", OL, 3) + P("M -14,-4 L 14,-4 M -6,-4 L 0,16 L 6,-4 M -6,-4 L 0,-16 L 6,-4", "none", "#7FC8E8", 2) + sparkle(9, -12, 6);
    else if (k === "butterfly") d = P("M 0,0 C -10,-22 -26,-16 -20,-2 C -26,10 -10,18 0,4 C 10,18 26,10 20,-2 C 26,-16 10,-22 0,0 Z", "#B79CF0", OL, 3) + P("M 0,-8 L 0,10", "none", OL, 4) + C(-12, -6, 3, "#FFFFFF", "none", 0) + C(12, -6, 3, "#FFFFFF", "none", 0);
    else if (k === "flower") { for (let i = 0; i < 5; i++) { const a = i * 1.2566 - Math.PI / 2; d += C((11 * Math.cos(a)).toFixed(1), (11 * Math.sin(a)).toFixed(1), 8, "#FF9FC4", OL, 2.5); } d += C(0, 0, 6.5, "#FFD166", OL, 2.5); }
    else d = sparkle(0, 0, 16);
    return `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${(s || 40) / 40})">${d}</g>`;
  }
  // кисть: свободные мазки, обрезанные по овалу лица
  function paint(list) {
    if (!list || !list.length) return "";
    const id = "pc" + (++gid);
    return `<clipPath id="${id}"><ellipse cx="392" cy="455" rx="262" ry="270"/></clipPath><g clip-path="url(#${id})" opacity="0.88">`
      + list.map((p) => `<path d="${p.d}" fill="none" stroke="${p.c}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"/>`).join("") + "</g>";
  }

  // ---------------- кожа ----------------
  const PIMPLES = [[330, 262], [468, 246], [206, 520], [588, 506], [350, 700], [446, 706], [560, 642]];
  function skinLayer(lv) {
    let g = "";
    const n = [7, 6, 4, 3, 1][lv] ?? 0;
    for (let i = 0; i < n; i++) {
      const [x, y] = PIMPLES[i];
      g += C(x, y, 11, "#F07A86", "#C9505E", 3) + C(x - 3, y - 3, 3.5, "#FFD0D5", "none", 0);
    }
    if (lv <= 2) {   // тёмные круги под глазами
      const op = [0.75, 0.5, 0.3][lv];
      g += P("M 232,540 Q 285,566 338,540", "none", "#B79AA8", 10, `opacity="${op}"`);
      g += P("M 446,540 Q 499,566 552,540", "none", "#B79AA8", 10, `opacity="${op}"`);
    }
    if (lv <= 1) {   // жирный блеск
      g += E(392, 262, 34, 11, "#FFFFFF", "none", 0, 'opacity="0.65"') + E(560, 560, 16, 7, "#FFFFFF", "none", 0, 'opacity="0.55"');
    }
    return g;
  }
  function glow(lv) {
    if (lv < 8) return "";
    const star = (x, y, s) => `<path d="M ${x},${y - s} Q ${x + s * .2},${y - s * .2} ${x + s},${y} Q ${x + s * .2},${y + s * .2} ${x},${y + s} Q ${x - s * .2},${y + s * .2} ${x - s},${y} Q ${x - s * .2},${y - s * .2} ${x},${y - s} Z" fill="#FFFFFF" stroke="${OL}" stroke-width="4"/>`;
    let g = star(170, 610, 22) + star(616, 600, 18);
    if (lv >= 10) g += star(640, 300, 26) + star(140, 360, 16);
    return g;
  }

  // ---------------- нос ----------------
  function nose(kind) {
    if (kind === "pig") {
      return E(392, 560, 64, 44, NOSE, OL, 8) + E(368, 562, 10, 15, OL, "none", 0) + E(416, 562, 10, 15, OL, "none", 0)
        + P("M 352,536 Q 362,528 376,528", "none", "#FFFFFF", 5);
    }
    if (kind === "drop") {
      return P("M 392,516 C 412,548 428,572 412,586 Q 392,598 372,586 C 356,572 372,548 392,516 Z", "#F4B39A", SKIN_D, 5)
        + P("M 370,582 Q 392,600 414,582", "none", OL, 7) + E(382, 584, 5, 4, OL, "none", 0) + E(402, 584, 5, 4, OL, "none", 0)
        + E(398, 548, 6, 12, "#FFFFFF", "none", 0, 'opacity="0.85"');
    }
    if (kind === "button") {
      return C(392, 566, 27, "#F7C0A6", OL, 7) + E(380, 580, 5.5, 4, OL, "none", 0) + E(404, 580, 5.5, 4, OL, "none", 0)
        + C(382, 556, 6, "#FFFFFF", "none", 0, 'opacity="0.9"');
    }
    // upturned — нос из сериала (серия 12, «вариант 2»)
    return E(398, 572, 20, 12, "#FF9FB0", "none", 0, 'opacity="0.55"')
      + P("M 384,508 Q 392,552 374,570 Q 380,588 400,586 Q 418,584 416,570", "none", OL, 7)
      + C(402, 562, 5, "#FFFFFF", "none", 0, 'opacity="0.9"');
  }

  // ---------------- рот и зубы ----------------
  function mouth(lv, gap, lips) {
    const lipCol = lips || null;
    if (lv <= 5) {   // два передних зуба «лопатками», между ними щербинка
      const col = lv <= 2 ? TEETH_Y : TEETH_W;
      const w = gap ? 39 : 43;
      const x2 = gap ? 396 : 392;
      return `<rect x="${gap ? 349 : 349}" y="630" width="${w}" height="${lv <= 2 ? 56 : 46}" rx="10" fill="${col}" stroke="${OL}" stroke-width="6"/>`
        + `<rect x="${x2}" y="630" width="${w}" height="${lv <= 2 ? 56 : 46}" rx="10" fill="${col}" stroke="${OL}" stroke-width="6"/>`
        + P("M 314,614 Q 392,668 470,614", "none", lipCol || OL, lipCol ? 14 : 10);
    }
    const id = "m" + (++uid);
    if (lv <= 9) {   // открытая улыбка, ровный ряд белых зубов
      const sh = "M 300,606 Q 392,712 484,606 Q 392,630 300,606 Z";
      let g = P(sh, MOUTH, OL, 9) + `<clipPath id="${id}"><path d="${sh}"/></clipPath><g clip-path="url(#${id})">`;
      g += `<ellipse cx="392" cy="690" rx="56" ry="26" fill="${TONGUE}"/>`;
      g += `<rect x="300" y="600" width="184" height="44" fill="#FFFFFF" stroke="${OL}" stroke-width="5"/>`;
      for (let x = 326; x < 470; x += 26) g += P(`M ${x},612 L ${x},644`, "none", OL, 4);
      if (gap) g += `<rect x="388" y="604" width="9" height="40" fill="${MOUTH}"/>`;
      g += "</g>" + P(sh, "none", lipCol || OL, lipCol ? 13 : 9);
      return g;
    }
    // голливуд — та же улыбка, что у Клавы в сериале с 10 серии (картинка из kod/ep10/teeth/mouth_ref.png,
    // то же место и размер, что в draw9.mouth9("hwr"))
    let g = '<ellipse cx="394" cy="676" rx="24" ry="6" fill="#E9B497" opacity="0.45"/>'
      + '<path d="M 350,650 Q 394,690 438,650 Z" fill="#F3A3AC" opacity="0.9"/>'
      + '<image href="assets/mouth_hollywood.png" x="300" y="609" width="188" height="54"/>';
    if (gap) g += '<rect x="392" y="620" width="4" height="15" rx="2" fill="#6B2A3A" opacity="0.75"/>';
    g += sparkle(506, 606, 20);
    return g;
  }
  function sparkle(x, y, s) {
    return `<path d="M ${x},${y - s} Q ${x + s * .2},${y - s * .2} ${x + s},${y} Q ${x + s * .2},${y + s * .2} ${x},${y + s} Q ${x - s * .2},${y + s * .2} ${x - s},${y} Q ${x - s * .2},${y - s * .2} ${x},${y - s} Z" fill="#FFFFFF" stroke="${OL}" stroke-width="4"/>`;
  }

  // ---------------- очки ----------------
  function glasses(kind, color) {
    if (kind === "lenses") return "";
    if (kind === "tape" || kind === "square") {
      let g = "";
      for (const cx of [285, 499]) g += `<rect x="${cx - 92}" y="382" width="184" height="152" rx="22" fill="#FFFFFF" fill-opacity="0.12" stroke="#211A26" stroke-width="20"/>`;
      g += P("M 193,450 L 140,446", "none", "#211A26", 16) + P("M 591,450 L 644,446", "none", "#211A26", 16);
      if (kind === "tape") {
        g += `<rect x="366" y="430" width="52" height="56" rx="6" fill="#3E7BE6" stroke="${OL}" stroke-width="5"/>`;
        for (const y of [444, 458, 472]) g += P(`M 372,${y} L 412,${y - 6}`, "none", "#BFD5FF", 4);
        g += E(250, 420, 20, 9, "#FFFFFF", "none", 0, 'opacity="0.55"') + E(530, 500, 14, 7, "#C9B9A8", "none", 0, 'opacity="0.5"');
      } else {
        g += P("M 377,446 Q 392,436 407,446", "none", "#211A26", 14);
      }
      return g;
    }
    // тонкая круглая оправа
    const col = color || "#D9A08B";
    let g = "";
    for (const cx of [285, 499]) {
      g += C(cx, 458, 90, "#FFFFFF", OL, 15, 'fill-opacity="0.1"') + C(cx, 458, 90, "none", col, 8);
      g += P(`M ${cx - 40},${410} Q ${cx - 20},${396} ${cx},${398}`, "none", "#FFFFFF", 6, 'opacity="0.8"');
    }
    g += P("M 375,446 Q 392,430 409,446", "none", OL, 13) + P("M 375,446 Q 392,430 409,446", "none", col, 7);
    g += P("M 195,452 L 138,444", "none", OL, 13) + P("M 195,452 L 138,444", "none", col, 7);
    g += P("M 589,452 L 646,444", "none", OL, 13) + P("M 589,452 L 646,444", "none", col, 7);
    return g;
  }

  // ---------------- волосы ----------------
  // короткие (каре / гнездо) — из draw.py
  function hairShortBack(c, d) {
    let g = P("M 205,772 Q 160,792 110,782 Q 50,770 46,700 L 54,430 C 62,198 214,38 392,38 C 570,38 722,198 730,430 L 738,700 Q 734,770 674,782 Q 624,792 579,772 Q 560,700 590,600 L 194,600 Q 224,700 205,772 Z", c);
    for (const s of ["M 84,520 Q 76,640 96,742", "M 124,580 Q 118,670 134,752", "M 700,520 Q 708,640 688,742", "M 660,580 Q 666,670 650,752"])
      g += P(s, "none", d, 6);
    return g;
  }
  function hairShortFront(c, d, l, roots) {
    const band = "M 112,522 C 112,290 240,108 392,104 C 544,108 672,290 672,522 L 650,522 C 632,352 522,206 392,190 C 262,206 152,352 134,522 Z";
    let g = `<path d="${band}" fill="${c}"/>`;
    if (roots) {
      const id = "r" + (++uid);
      g += `<clipPath id="${id}"><path d="${band}"/></clipPath><g clip-path="url(#${id})">`
        + `<path d="M 60,250 C 200,120 300,150 392,150 C 484,150 584,120 724,250 L 724,0 L 60,0 Z" fill="#5A3A2E"/></g>`;
    }
    g += P("M 134,522 C 152,352 262,206 392,190 C 522,206 632,352 650,522");
    g += P("M 112,522 C 112,290 240,108 392,104 C 544,108 672,290 672,522", "none", OL, 7);
    g += P("M 392,104 Q 386,150 392,190");
    if (!roots) {
      g += P("M 252,168 Q 304,130 362,124", "none", l, 15) + P("M 430,128 Q 492,136 536,172", "none", l, 11);
    }
    g += P("M 198,296 Q 168,384 160,470", "none", d, 6) + P("M 588,296 Q 618,384 626,470", "none", d, 6);
    return g;
  }
  // гнездо с палочкой для суши (этап 0)
  function nest(c, d) {
    let g = "";
    for (const s of ["M 300,40 Q 270,-10 290,-50", "M 480,30 Q 520,-20 500,-60", "M 340,-60 Q 330,-110 360,-120", "M 450,-70 Q 470,-110 440,-128"])
      g += P(s, "none", OL, 14) + P(s, "none", c, 7);
    g += P("M 392,-110 C 500,-110 530,-40 510,10 C 540,60 470,90 392,80 C 314,90 244,60 274,10 C 254,-40 284,-110 392,-110 Z", c);
    g += P("M 330,-50 Q 392,-80 450,-40 Q 400,-10 350,10", "none", d, 7) + P("M 300,30 Q 392,0 480,40", "none", d, 6);
    g += P("M 210,40 L 590,-110", "none", OL, 20) + P("M 210,40 L 590,-110", "none", "#E2B36A", 10);
    for (const s of ["M 150,330 Q 110,300 100,250", "M 640,300 Q 690,280 700,230", "M 230,160 Q 200,110 214,70"])
      g += P(s, "none", OL, 12) + P(s, "none", c, 6);
    return g;
  }
  // длинные — из draw9.py
  function hairLongBack(c, d, l, wavy) {
    const dd = "M 392,-14 C 610,-14 770,150 784,420 C 792,600 806,780 812,960 C 816,1040 826,1090 842,1140 L 806,1118 L 790,1150 L 760,1120 L 730,1152 L 700,1118 L 664,1140 L 640,1110 C 622,1000 618,900 616,800 C 600,880 470,910 392,910 C 314,910 184,880 168,800 C 166,900 162,1000 144,1110 L 120,1140 L 84,1118 L 54,1152 L 24,1120 L -6,1150 L -22,1118 L -58,1140 C -42,1090 -32,1040 -28,960 C -22,780 -8,600 0,420 C 14,150 174,-14 392,-14 Z";
    let g = P(dd, c, OL, 9);
    const strands = wavy
      ? ["M 40,560 q 40,70 0,140 t 0,140 t 0,140 t -10,120", "M 110,640 q 36,60 0,120 t 0,120 t 0,120 t -6,90",
        "M 744,560 q -40,70 0,140 t 0,140 t 0,140 t 10,120", "M 674,640 q -36,60 0,120 t 0,120 t 0,120 t 6,90"]
      : ["M 40,560 Q 30,800 10,1080", "M 96,640 Q 92,860 80,1100", "M 744,560 Q 754,800 774,1080",
        "M 688,640 Q 692,860 704,1100", "M 136,760 Q 130,930 118,1090", "M 648,760 Q 654,930 666,1090"];
    for (const s of strands) g += P(s, "none", d, 6);
    for (const [x, y, w, h] of [[40, 300, 34, 58], [722, 300, 34, 58], [6, 980, 30, 60], [770, 990, 30, 60]])
      g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${l}" transform="rotate(-14 ${x} ${y})"/>`;
    return g;
  }
  function hairLongFront(c, d, l, holly) {
    const dd = "M 392,-14 C 610,-14 770,150 784,420 L 700,402 L 652,404 C 644,300 566,214 400,206 L 392,214 L 384,206 C 218,214 140,300 132,404 L 84,402 L 0,420 C 14,150 174,-14 392,-14 Z";
    let g = P(dd, c, OL, 9);
    if (holly) {   // боковой пробор + волна, жемчужная заколка
      g += P("M 300,-6 Q 330,120 470,210", "none", d, 8);
      g += P("M 132,404 C 160,250 260,190 420,206 C 560,214 640,280 652,404", "none", d, 6);
      g += P("M 470,40 Q 560,70 620,150", "none", l, 16);
      for (const [x, y] of [[210, 250], [236, 226], [264, 206]]) g += C(x, y, 15, "#FFFDF7", OL, 5) + C(x - 4, y - 5, 4, "#FFFFFF", "none", 0);
    } else {
      g += P("M 392,-6 L 392,212", "none", d, 8);
      g += P("M 300,40 Q 250,70 210,120", "none", l, 16) + P("M 486,40 Q 536,70 576,120", "none", l, 16);
    }
    g += P("M 186,280 Q 160,330 150,390", "none", d, 6) + P("M 598,280 Q 624,330 634,390", "none", d, 6);
    return g;
  }

  // ---------------- одежда (торс) ----------------
  const BODY = "M 108,1320 L 142,975 Q 156,884 252,862 L 330,836 L 454,836 L 532,862 Q 628,884 642,975 L 676,1320 Z";
  function torso(kind, color) {
    let g = "";
    if (kind === "hoodie_dirty" || kind === "hoodie") {
      const h = color || "#B9A3E6", hd = shade(h, -0.12);
      g += P(BODY, h);
      g += P("M 292,842 Q 392,930 492,842 Q 470,880 392,890 Q 314,880 292,842 Z", hd);
      g += P("M 255,1180 L 529,1180 L 560,1320 L 224,1320 Z", hd, OL, 7);
      for (const [x0, x1] of [[362, 352], [422, 432]]) g += P(`M ${x0},900 L ${x1},1010`, "none", OL, 12) + P(`M ${x0},900 L ${x1},1010`, "none", "#FFFFFF", 6);
      const DINO = "#79C77A";
      g += P("M 330,1110 Q 330,1060 380,1058 L 420,1058 Q 440,1030 468,1030 Q 500,1032 500,1062 Q 498,1086 470,1088 L 462,1112 Q 460,1132 440,1132 L 350,1132 Q 330,1132 330,1110 Z", DINO, OL, 6);
      g += C(478, 1056, 5, OL, OL, 1);
      for (const x of [360, 385, 410]) g += P(`M ${x},1060 L ${x + 10},1044 L ${x + 20},1060`, DINO, OL, 5);
      g += P("M 330,1100 Q 300,1100 296,1080", "none", OL, 6);
      if (kind === "hoodie_dirty") {
        g += P("M 520,980 q 20,-18 38,0 q 16,14 -2,30 q -14,16 -34,4 q -16,-14 -2,-34 Z", "#E0473C", "none", 0);
        g += C(566, 1020, 7, "#E0473C", "none", 0);
        for (const [x, y] of [[300, 1000], [318, 1030], [470, 1160], [250, 1080], [520, 1120]]) g += C(x, y, 5, "#E2B35A", "none", 0);
        for (const [x, y] of [[220, 880], [250, 870], [560, 878], [590, 890], [280, 900], [530, 870]]) g += C(x, y, 4, "#FFFFFF", "none", 0);
      }
      return g;
    }
    if (kind === "sweater") {
      const s = color || "#F1E4C8", sd = shade(s, -0.14);
      g += P(BODY, s);
      g += P("M 300,842 Q 392,906 484,842", "none", sd, 14) + P("M 300,842 Q 392,906 484,842", "none", OL, 6);
      for (const x of [250, 330, 454, 534])
        g += P(`M ${x},960 q 16,28 0,56 t 0,56 t 0,56 t 0,56 t 0,56`, "none", sd, 6);
      g += P("M 128,1280 L 656,1280", "none", sd, 10);
      return g;
    }
    if (kind === "blazer" || kind === "leather") {
      const j = kind === "leather" ? "#2C2933" : (color || "#E9B9AE");
      const jl = kind === "leather" ? "#47414F" : shade(j, 0.18);
      g += P(BODY, j);
      g += P("M 330,836 L 454,836 L 454,1320 L 330,1320 Z", "#FFFFFF", OL, 7);
      g += P("M 330,836 L 262,900 L 318,960 L 300,1000 L 342,1150 L 330,1320 L 300,1320 L 290,900 Z", jl, OL, 7);
      g += P("M 454,836 L 522,900 L 466,960 L 484,1000 L 442,1150 L 454,1320 L 484,1320 L 494,900 Z", jl, OL, 7);
      if (kind === "leather") {
        g += P("M 346,846 Q 392,930 438,846", "none", "#E8B931", 4);
        g += P("M 392,920 C 378,904 362,916 392,946 C 422,916 406,904 392,920 Z", "#E8556F", OL, 4);
        g += P("M 180,1200 L 262,1192", "none", "#C9C3D3", 6) + P("M 522,1192 L 604,1200", "none", "#C9C3D3", 6);
      } else {
        g += C(470, 1180, 9, shade(j, -0.25), OL, 4);
      }
      return g;
    }
    if (kind === "dress") {   // изумрудное платье с тонкими бретелями (этап 3 «Вау» из пака)
      const dcol = color || "#1FA67A", dl = shade(dcol, 0.3);
      g += P(BODY, SKIN);
      g += P("M 250,870 L 262,1010", "none", OL, 12) + P("M 534,870 L 522,1010", "none", OL, 12);
      g += P("M 140,1320 L 168,1030 Q 250,970 330,1000 Q 392,1030 454,1000 Q 534,970 616,1030 L 644,1320 Z", dcol);
      g += P("M 230,1060 L 220,1300", "none", dl, 8) + P("M 560,1060 L 572,1300", "none", dl, 8);
      return g;
    }
    if (kind === "sundress") {   // сарафан в цветочек
      const c = color || "#A8D8F0", cd = shade(c, -0.15);
      g += P(BODY, SKIN);
      g += P("M 282,872 L 290,1010", "none", OL, 13) + P("M 282,872 L 290,1010", "none", c, 6);
      g += P("M 502,872 L 494,1010", "none", OL, 13) + P("M 502,872 L 494,1010", "none", c, 6);
      g += P("M 136,1320 L 172,1010 Q 392,1036 612,1010 L 648,1320 Z", c);
      g += P("M 176,1050 Q 392,1078 608,1050", "none", cd, 6);
      const fl = (x, y, col) => { let f = ""; for (let k = 0; k < 5; k++) { const a = k * 1.2566; f += C(x + 13 * Math.cos(a), y + 13 * Math.sin(a), 9, col, "none", 0); } return f + C(x, y, 7, "#FFD166", "none", 0); };
      [[230, 1120], [330, 1210], [450, 1110], [550, 1200], [260, 1290], [400, 1300], [540, 1300], [390, 1160]]
        .forEach(([x, y], i) => { g += fl(x, y, i % 2 ? "#FFFFFF" : "#FF9FC4"); });
      return g;
    }
    if (kind === "polka") {   // ретро-платье в горошек с белым воротничком
      const c = color || "#E84F5E";
      g += P(BODY, c);
      for (let y = 940, r = 0; y < 1320; y += 62, r++)
        for (let x = 170 + (r % 2) * 40; x < 640; x += 80) g += C(x, y, 13, "#FFFFFF", "none", 0);
      g += P("M 330,840 Q 268,880 300,930 Q 352,944 392,880 Z", "#FFFFFF", OL, 7);
      g += P("M 454,840 Q 516,880 484,930 Q 432,944 392,880 Z", "#FFFFFF", OL, 7);
      g += P("M 372,900 L 352,884 L 352,920 Z M 412,900 L 432,884 L 432,920 Z", c, OL, 5) + C(392, 902, 9, c, OL, 5);
      return g;
    }
    if (kind === "offshoulder") {   // платье с открытыми плечами и воланом
      const c = color || "#B79CF0", cl = shade(c, 0.35);
      g += P(BODY, SKIN);
      g += P("M 124,1320 L 150,980 Q 392,1030 634,980 L 660,1320 Z", c);
      g += P("M 142,960 q 30,40 62,8 q 30,40 62,8 q 30,40 62,8 q 30,40 63,8 q 30,40 63,8 q 30,40 62,8 q 30,40 62,8 q 30,40 62,8 L 650,1030 Q 392,1080 136,1030 Z", cl, OL, 7);
      g += P("M 250,1120 L 240,1310", "none", shade(c, -0.15), 7) + P("M 534,1120 L 544,1310", "none", shade(c, -0.15), 7);
      return g;
    }
    if (kind === "sequin") {   // вечернее платье с пайетками
      const c = color || "#E8C15A", cl = shade(c, 0.45), cd = shade(c, -0.15);
      g += P(BODY, SKIN);
      g += P("M 262,880 L 300,1000", "none", OL, 11) + P("M 522,880 L 484,1000", "none", OL, 11);
      g += P("M 146,1320 L 176,1010 Q 392,960 608,1010 L 638,1320 Z", c);
      for (let y = 1030, r = 0; y < 1320; y += 34, r++)
        for (let x = 190 + (r % 2) * 22; x < 600; x += 44) g += C(x, y, 8, (x + y) % 3 ? cl : cd, "none", 0);
      g += sparkle(232, 1080, 18) + sparkle(540, 1170, 22) + sparkle(380, 1270, 14);
      return g;
    }
    return P(BODY, "#CCCCCC");
  }
  const SKIN_OUTFITS = ["dress", "sundress", "offshoulder", "sequin"];

  // ---------------- аксессуары ----------------
  function earrings(kind) {
    let g = "";
    for (const x of [122, 662]) {
      if (kind === "hoops") g += C(x, 556, 26, "none", OL, 12) + C(x, 556, 26, "none", "#E8B931", 6);
      if (kind === "pearls") g += P(`M ${x},526 L ${x},538`, "none", OL, 5) + C(x, 552, 15, "#FFFDF7", OL, 5) + C(x - 5, 546, 4, "#FFFFFF", "none", 0);
    }
    return g;
  }
  function necklace(kind) {
    if (kind === "heart") return P("M 334,840 Q 392,964 450,840", "none", OL, 9) + P("M 334,840 Q 392,964 450,840", "none", "#E8B931", 5)
      + P("M 392,920 C 370,894 340,914 392,968 C 444,914 414,894 392,920 Z", "#E8556F", OL, 6)
      + C(380, 918, 5, "#FFFFFF", "none", 0);
    if (kind === "pearls") { let g = ""; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.12 + 0.76 * i / 8); g += C(392 - 96 * Math.cos(a), 806 + 64 * Math.sin(a), 11, "#FFFDF7", OL, 4); } return g; }
    return "";
  }
  function headwear(kind, nestUp) {
    const dy = nestUp ? -120 : 0;
    if (kind === "bow") return `<g transform="translate(0 ${dy}) translate(563 170) scale(2) translate(-563 -170)">`
      + P("M 560,150 C 520,90 500,190 560,170 Z", "#FF5FA2", OL, 7) + P("M 560,150 C 600,90 640,190 572,172 Z", "#FF5FA2", OL, 7)
      + P("M 548,176 L 530,228 M 574,176 L 596,226", "none", OL, 12) + P("M 548,176 L 530,228 M 574,176 L 596,226", "none", "#FF5FA2", 6)
      + C(563, 162, 14, "#FF8CC4", OL, 6) + `</g>`;
    if (kind === "crown") return `<g transform="translate(0 ${dy}) translate(392 70) scale(1.35) translate(-392 -70)">`
      + P("M 300,80 L 310,-10 L 350,40 L 392,-30 L 434,40 L 474,-10 L 484,80 Z", "#F6C443", OL, 8)
      + C(392, 50, 12, "#FF5FA2", OL, 4) + C(330, 62, 8, "#7CC6F2", OL, 4) + C(454, 62, 8, "#7CC6F2", OL, 4) + `</g>`;
    if (kind === "hat") {   // широкополая соломенная шляпа: поля шире волос, тулья над макушкой
      const st = "#FBE7B5", wv = "#D7B26A";
      return P("M -80,176 Q 392,64 864,176 Q 872,252 392,246 Q -88,252 -80,176 Z", st, OL, 9)
        + P("M -20,196 Q 392,120 804,196", "none", wv, 6) + P("M 60,222 Q 392,170 724,222", "none", wv, 5)
        + P("M 176,156 C 160,-120 624,-120 608,156 Q 392,128 176,156 Z", st, OL, 9)
        + P("M 250,30 Q 392,0 534,30 M 220,90 Q 392,60 564,90", "none", wv, 6)
        + P("M 178,116 Q 392,88 606,116 L 609,154 Q 392,126 175,154 Z", "#FF8CC4", OL, 6)
        + P("M 560,124 C 620,90 660,150 600,160 C 650,190 600,230 566,150 Z", "#FF8CC4", OL, 6);
    }
    return "";
  }

  // кепка режиссёра (бонус за курс)
  function directorCap() {
    return P("M 130,330 C 120,60 664,60 654,330 Q 392,270 130,330 Z", "#2B2230", OL, 9)
      + P("M 130,330 Q 392,270 654,330 Q 700,350 660,372 Q 392,312 124,372 Q 84,350 130,330 Z", "#3B3242", OL, 8)
      + `<rect x="352" y="150" width="80" height="54" rx="8" fill="#FFFFFF" stroke="${OL}" stroke-width="5"/>`
      + P("M 360,164 L 424,164 M 360,178 L 424,178", "none", "#2B2230", 6);
  }

  // ---------------- сборка ----------------
  // o: {hairStyle, hairColor, skinLv, teethLv, gap, nose, glasses, glassesColor, outfit, outfitColor, mood, aura, head, ears, neck}
  function klavaSVG(o) {
    uid = 0;
    const hc = o.hairStyle === "nest" ? "#F5A3C8" : o.hairColor;
    const hd = shade(hc, -0.2), hl = shade(hc, 0.4);
    const long = ["long", "waves", "hollywood"].includes(o.hairStyle);
    const g = [];
    if (o.aura > 0) {
      g.push(`<circle cx="392" cy="600" r="${520 + Math.min(o.aura, 30) * 6}" fill="url(#aura)"/>`);
    }
    if (!long) g.push(hairShortBack(hc, hd));
    g.push(torso(o.outfit, o.outfitColor));
    if (long) g.push(hairLongBack(hc, hd, hl, o.hairStyle !== "long"));
    if (SKIN_OUTFITS.includes(o.outfit)) {   // открытые плечи: шея без нижнего края
      // с длинными волосами шея доходит до нижнего края волос (y≈905), иначе под ней видна полоска волос
      const ny = long ? 902 : 838;
      g.push(`<rect x="322" y="660" width="140" height="${long ? 262 : 210}" fill="${SKIN}"/>`);
      g.push(P(`M 322,660 L 322,${ny}`) + P(`M 462,660 L 462,${ny}`));
    } else {
      g.push(`<rect x="322" y="660" width="140" height="196" rx="10" fill="${SKIN}" stroke="${OL}" stroke-width="${SW}"/>`);
    }
    if (o.neck) g.push(necklace(o.neck));
    for (const x of [122, 662]) {
      g.push(E(x, 470, 40, 58, SKIN));
      g.push(P(`M ${x + (x < 400 ? 12 : -12)},445 Q ${x},470 ${x + (x < 400 ? 12 : -12)},498`, "none", SKIN_D, 7));
    }
    g.push(E(392, 455, 262, 270, SKIN));
    const m = o.makeup || {};
    for (const cx of [232, 552]) {
      // румяна меняют цвет щёк, веснушки всегда остаются сверху
      g.push(m.blush ? E(cx, 588, 66, 36, m.blush, "none", 0, 'opacity="0.78"') : E(cx, 590, 58, 30, CHEEK, "none", 0, 'opacity="0.9"'));
      for (const [dx, dy] of [[-24, -6], [-6, 8], [12, -8], [26, 6]]) g.push(C(cx + dx, 590 + dy, 4.5, FRECK, "none", 0));
    }
    for (const [dx, dy] of [[-30, -48], [-14, -58], [16, -56], [32, -46]]) g.push(C(392 + dx, 560 + dy, 3.5, FRECK, "none", 0));
    g.push(skinLayer(o.skinLv));
    g.push(paint(m.paint));
    const mood = o.mood || "normal", er = eyeR(mood);
    if (m.shadow) g.push(eyeShadow(285, 458, m.shadow) + eyeShadow(499, 458, m.shadow));
    g.push(eye(285, 458, mood) + eye(499, 458, mood));
    if (m.liner) g.push(liner(285, 458, 1, er, mood, m.liner.s, m.liner.c) + liner(499, 458, -1, er, mood, m.liner.s, m.liner.c));
    if (mood !== "happy") {
      if (m.lashes) g.push(lashes(285, 458, 1, m.lashes.s, m.lashes.c, er) + lashes(499, 458, -1, m.lashes.s, m.lashes.c, er));
      else if (o.skinLv >= 6) g.push(lashes(285, 458, 1) + lashes(499, 458, -1));
    }
    g.push(brows(o.skinLv >= 2, m.brows));
    g.push(nose(o.nose));
    g.push(mouth(o.teethLv, o.gap, null));
    if (m.lips || m.gloss) g.push(lips(o.teethLv, m.lips, m.gloss));
    const hides = o.head === "cap" || o.head === "hat";   // кепка и шляпа закрывают гнездо
    if (o.hairStyle === "nest") { g.push(hairShortFront(hc, hd, hl, true)); if (!hides) g.push(nest(hc, hd)); }
    else if (long) g.push(hairLongFront(hc, hd, hl, o.hairStyle === "hollywood"));
    else g.push(hairShortFront(hc, hd, hl, false));
    if (o.ears) g.push(earrings(o.ears));
    g.push(glasses(o.glasses, o.glassesColor));
    g.push(glow(o.skinLv));
    if (m.stickers) for (const s of m.stickers) g.push(sticker(s.k, s.x, s.y, s.s, s.r));
    if (o.head === "cap") g.push(directorCap());
    else if (o.head) g.push(headwear(o.head, o.hairStyle === "nest"));
    return `<svg viewBox="${o.view || VIEW}" xmlns="http://www.w3.org/2000/svg">${AURA_DEFS}${g.join("")}</svg>`;
  }
  const VIEW = "-110 -170 1004 1490";
  const AURA_DEFS = `<defs><radialGradient id="aura"><stop offset="0" stop-color="#FFE9A8" stop-opacity="0.95"/><stop offset="0.6" stop-color="#FFD1EA" stop-opacity="0.5"/><stop offset="1" stop-color="#FFD1EA" stop-opacity="0"/></radialGradient></defs>`;

  // ---------------- Клава со спины (для поворота на 360°) ----------------
  // Рисуем как видит зритель за её спиной: всё несимметричное (бантик, гнездо с палочкой) отражено.
  const MIRROR = (s) => `<g transform="translate(784 0) scale(-1 1)">${s}</g>`;
  function torsoBack(kind, color) {
    if (kind === "hoodie_dirty" || kind === "hoodie") {
      const h = color || "#B9A3E6", hd = shade(h, -0.12);
      let g = P(BODY, h) + P("M 262,846 Q 248,992 392,1016 Q 536,992 522,846 Q 392,884 262,846 Z", hd)
        + P("M 300,880 Q 392,990 484,880", "none", shade(h, -0.22), 6) + P("M 132,1280 L 652,1280", "none", hd, 12);
      if (kind === "hoodie_dirty") for (const [x, y, r] of [[240, 1100, 14], [520, 1180, 10], [300, 1230, 7]]) g += C(x, y, r, "#C9A27A", "none", 0, 'opacity="0.7"');
      return g;
    }
    if (kind === "sweater") {
      const s = color || "#F1E4C8", sd = shade(s, -0.14);
      let g = P(BODY, s) + P("M 316,842 Q 392,872 468,842", "none", sd, 14) + P("M 128,1280 L 656,1280", "none", sd, 10);
      for (const x of [250, 330, 454, 534]) g += P(`M ${x},940 q 16,28 0,56 t 0,56 t 0,56 t 0,56 t 0,56 t 0,56`, "none", sd, 6);
      return g;
    }
    if (kind === "blazer" || kind === "leather") {
      const j = kind === "leather" ? "#2C2933" : (color || "#E9B9AE"), jl = kind === "leather" ? "#47414F" : shade(j, 0.18);
      return P(BODY, j) + P("M 296,842 Q 392,890 488,842 L 476,826 Q 392,866 308,826 Z", jl, OL, 7)
        + P("M 392,960 L 392,1320", "none", shade(j, -0.18), 6) + P("M 392,1220 L 392,1320", "none", OL, 6);
    }
    if (kind === "polka") {
      const c = color || "#E84F5E";
      let g = P(BODY, c);
      for (let y = 940, r = 0; y < 1320; y += 62, r++)
        for (let x = 170 + (r % 2) * 40; x < 640; x += 80) g += C(x, y, 13, "#FFFFFF", "none", 0);
      return g + P("M 330,846 Q 392,872 454,846", "none", "#FFFFFF", 14) + P("M 330,846 Q 392,872 454,846", "none", OL, 5);
    }
    return torso(kind, color);   // платья и сарафан симметричные — спина как перед
  }
  function klavaBackSVG(o) {
    const hc = o.hairStyle === "nest" ? "#F5A3C8" : o.hairColor;
    const hd = shade(hc, -0.2), hl = shade(hc, 0.4);
    const long = ["long", "waves", "hollywood"].includes(o.hairStyle);
    const g = [];
    if (o.aura > 0) g.push(`<circle cx="392" cy="600" r="${520 + Math.min(o.aura, 30) * 6}" fill="url(#aura)"/>`);
    g.push(torsoBack(o.outfit, o.outfitColor));
    g.push(`<rect x="322" y="660" width="140" height="196" rx="10" fill="${SKIN}" stroke="${OL}" stroke-width="${SW}"/>`);
    for (const x of [122, 662]) g.push(E(x, 470, 40, 58, SKIN) + P(`M ${x + (x < 400 ? -12 : 12)},445 Q ${x},470 ${x + (x < 400 ? -12 : 12)},498`, "none", SKIN_D, 7));
    // затылок: волосы закрывают всю голову; пряди расходятся от макушки
    const crownStrands = (y) => [[300, 262, 0], [484, 522, 0], [210, 150, 60], [574, 634, 60], [392, 392, 30]]
      .map(([qx, ex, dy]) => P(`M 392,96 Q ${qx},290 ${ex},${y - dy}`, "none", hd, 6)).join("");
    if (long) {
      g.push(hairLongBack(hc, hd, hl, o.hairStyle !== "long"));
      // со спины волосы — сплошной занавес: закрываем вырез между прядями, низ — зубчиками как у боковых
      const zz = "L 640,1110 L 604,1132 L 568,1106 L 532,1136 L 496,1106 L 460,1136 L 424,1106 L 392,1136 L 360,1106 L 324,1136 L 288,1106 L 252,1136 L 216,1106 L 180,1132 L 144,1110";
      g.push(`<path d="M 166,760 L 618,760 ${zz} Z" fill="${hc}"/>` + P(`M 640,1110 ${zz.slice(11)}`));
      g.push(crownStrands(1080));
      g.push(P("M 250,150 Q 392,96 534,150", "none", hl, 16) + P("M 300,210 Q 392,180 484,210", "none", hl, 10));
      if (o.hairStyle === "hollywood") for (const [x, y] of [[574, 250], [548, 226], [520, 206]]) g.push(C(x, y, 15, "#FFFDF7", OL, 5));
    } else {
      g.push(P("M 205,772 Q 160,792 110,782 Q 50,770 46,700 L 54,430 C 62,198 214,38 392,38 C 570,38 722,198 730,430 L 738,700 Q 734,770 674,782 Q 624,792 579,772 Q 392,804 205,772 Z", hc));
      g.push(crownStrands(740));
      for (const s of ["M 84,520 Q 76,640 96,742", "M 700,520 Q 708,640 688,742"]) g.push(P(s, "none", hd, 6));
      if (o.hairStyle !== "nest") g.push(P("M 250,130 Q 392,80 534,130", "none", hl, 16) + P("M 290,190 Q 392,160 494,190", "none", hl, 10));
      else {
        const id = "rb" + (++gid);   // отросшие тёмные корни у «чучела»
        g.push(`<clipPath id="${id}"><path d="M 54,430 C 62,198 214,38 392,38 C 570,38 722,198 730,430 Z"/></clipPath><g clip-path="url(#${id})"><path d="M 40,250 C 200,150 300,190 392,190 C 484,190 584,150 744,250 L 744,0 L 40,0 Z" fill="#5A3A2E"/></g>`);
        g.push(P("M 54,430 C 62,198 214,38 392,38 C 570,38 722,198 730,430", "none", OL, 9));
      }
      g.push(C(392, 112, 14, "none", hd, 5));   // макушка-завиток
    }
    const hides = o.head === "cap" || o.head === "hat";
    if (o.hairStyle === "nest" && !hides) g.push(MIRROR(nest(hc, hd)));
    if (o.head === "cap") g.push(P("M 130,330 C 120,60 664,60 654,330 Q 392,300 130,330 Z", "#2B2230", OL, 9)
      + P("M 392,112 L 392,300 M 260,140 Q 300,220 296,316 M 524,140 Q 484,220 488,316", "none", "#3B3242", 6)
      + P("M 336,322 Q 392,252 448,322 Q 392,310 336,322 Z", hc, OL, 6) + P("M 340,316 L 444,316", "none", "#E8B931", 7)
      + C(392, 108, 10, "#3B3242", OL, 5));
    else if (o.head) g.push(MIRROR(headwear(o.head, o.hairStyle === "nest")));
    return `<svg viewBox="${o.view || VIEW}" xmlns="http://www.w3.org/2000/svg">${AURA_DEFS}${g.join("")}</svg>`;
  }

  // ---------------- Жора ----------------
  // Жора; wear — наряд за лайки: bow (бабочка), glasses (тёмные очки), party (колпак), crown (корона)
  function zhoraSVG(wear) {
    const hat = wear === "party" || wear === "crown";   // под шапкой хохолок не торчит
    const crest = hat ? "" : `${P("M 100,40 Q 80,0 96,-6", "none", OL, 12)}${P("M 100,40 Q 80,0 96,-6", "none", "#F6D55C", 6)}
      ${P("M 112,40 Q 112,4 130,0", "none", OL, 12)}${P("M 112,40 Q 112,4 130,0", "none", "#F6D55C", 6)}`;
    let top = "";
    if (wear === "bow") {
      top = P("M 100,142 L 66,122 L 68,164 Z", "#E84F5E", OL, 5) + P("M 100,142 L 134,122 L 132,164 Z", "#E84F5E", OL, 5)
        + C(80, 136, 3.5, "#FFFFFF", "none", 0) + C(120, 136, 3.5, "#FFFFFF", "none", 0) + C(78, 150, 3, "#FFFFFF", "none", 0) + C(122, 150, 3, "#FFFFFF", "none", 0)
        + C(100, 142, 9, "#C23A4B", OL, 4);
    } else if (wear === "glasses") {
      top = P("M 104,72 L 62,70", "none", OL, 5)
        + `<rect x="98" y="62" width="46" height="30" rx="11" fill="#2B2230" stroke="${OL}" stroke-width="5"/>`
        + P("M 108,70 L 118,66", "none", "#FFFFFF", 4) + P("M 108,78 L 112,76", "none", "#FFFFFF", 3);
    } else if (wear === "party") {
      top = P("M 76,46 L 108,-10 L 132,38 Q 104,30 76,46 Z", "#7CC6F2", OL, 5)
        + C(98, 24, 4.5, "#FFD84D", "none", 0) + C(114, 12, 4, "#FF5FA2", "none", 0) + C(116, 32, 4.5, "#FF5FA2", "none", 0) + C(92, 40, 4, "#FFD84D", "none", 0)
        + C(108, -11, 8, "#FFD84D", OL, 4);
    } else if (wear === "crown") {
      top = P("M 72,48 L 68,12 L 88,28 L 104,2 L 120,26 L 140,10 L 138,42 Q 106,34 72,48 Z", "#FFD84D", OL, 5)
        + C(68, 12, 5, "#E84F5E", OL, 3) + C(104, 2, 5.5, "#4F8BE8", OL, 3) + C(140, 10, 5, "#E84F5E", OL, 3)
        + C(104, 34, 5, "#3CC69B", OL, 3);
    }
    return `<svg viewBox="0 -20 200 270" xmlns="http://www.w3.org/2000/svg">
      ${crest}
      ${P("M 60,120 Q 40,200 70,214 L 150,214 Q 170,190 150,120 Z", "#A7A9B4", OL, 7)}
      ${P("M 70,214 L 56,236 M 150,214 L 160,236", "none", OL, 7)}
      ${P("M 80,150 Q 104,190 138,160", "none", "#8E909C", 6)}
      ${C(105, 85, 52, "#F6D55C", OL, 7)}
      ${C(128, 104, 15, "#F59B42", "none", 0)}
      ${C(118, 76, 11, OL, OL, 1)}${C(121, 72, 4, "#FFFFFF", "none", 0)}
      ${P("M 150,82 Q 176,92 154,112 Q 146,100 150,82 Z", "#B8A9A2", OL, 6)}
      ${top}
    </svg>`;
  }

  window.KlavaArt = { klavaSVG, klavaBackSVG, zhoraSVG, shade, sticker };
})();

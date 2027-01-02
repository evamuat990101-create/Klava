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
  // iris — цвет глаз (цветные линзы из «Бьюти-процедур»), по умолчанию свои карие
  // gz — куда смотрит (мимика): радужка сдвигается и краем прячется под обводку глаза
  // L — новая линза с переливом (face-looks.js); без неё всё как раньше
  function eye(cx, cy, kind, iris, style, gz, L) {
    if (kind === "happy") return P(`M ${cx - 46},${cy + 14} Q ${cx},${cy - 42} ${cx + 46},${cy + 14}`, "none", OL, 13);
    let r = 66, ir = 47, pr = 21, hl = 13;
    if (kind === "wide") { r = 74; ir = 27; pr = 12; hl = 7; }
    if (kind === "sparkle") { r = 70; ir = 52; pr = 22; hl = 17; }
    let g = "";
    const ist = style && IRIS_ST[style];   // радужка «вау» из бьюти-процедур
    const bs = L && window.KlavaFace && KlavaFace.lensDisc ? (rx, ry, y, deep) => KlavaFace.lensDisc(L, cx, y == null ? cy : y, rx, ry, OL, 3, deep) : null;
    if (ist) g += ist(cx, cy, r, ir, pr, hl, iris || IRIS, bs);
    else {
      g += bs ? bs(ir, ir) : C(cx, cy, ir, iris || IRIS, OL, 3);
      if (iris && iris !== IRIS && !bs) g += C(cx, cy, ir * 0.72, shade(iris, 0.28), "none", 0, 'opacity="0.55"');   // у линз светлее к зрачку
      g += C(cx, cy, pr, OL, OL, 1);
      g += C(cx + ir * 0.33, cy - ir * 0.36, hl, "#FFFFFF", "none", 0);
      g += C(cx - ir * 0.32, cy + ir * 0.33, hl * 0.45, "#FFFFFF", "none", 0);
    }
    if (kind === "sparkle") {
      for (const [dx, dy, s] of [[-ir * 0.1, -ir * 0.05, 15], [ir * 0.42, ir * 0.3, 8]]) {
        const x = cx + dx, y = cy + dy;
        g += `<path d="M ${x},${y - s} Q ${x + s * .18},${y - s * .18} ${x + s},${y} Q ${x + s * .18},${y + s * .18} ${x},${y + s} Q ${x - s * .18},${y + s * .18} ${x - s},${y} Q ${x - s * .18},${y - s * .18} ${x},${y - s} Z" fill="#FFFFFF"/>`;
      }
    }
    const white = C(cx, cy, r, "#FFFFFF", "none", 0), ring = C(cx, cy, r, "none", RING, 11);
    if (gz && (gz[0] || gz[1])) {
      const id = "ey" + (++gid);
      return white + `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r - 1}"/></clipPath><g clip-path="url(#${id})"><g transform="translate(${gz[0]} ${gz[1]})">${g}</g></g>` + ring;
    }
    return white + g + ring;
  }

  // ресницы: natural — 3 штуки (как в сериале), long — 5 подлиннее, doll — 7 длинных + нижние.
  // Каждая ресничка сужается к кончику — так тушь выглядит аккуратно, а не «палками»
  const LASH = { natural: [[128, 150, 170], 32, 10], long: [[114, 130, 146, 162, 178], 46, 9], doll: [[102, 116, 130, 144, 158, 172, 186], 54, 8.5] };
  // part: "top" — только верхние (едут вместе с веком, когда Клава щурится), "low" — только нижние
  function lashes(cx, cy, side, style, col, r, part) {
    const [angs, L, w] = LASH[style] || LASH.natural;
    const r0 = (r || 66) + 3, c = col || "#1E1418";
    let g = "";
    const one = (a0, len, sw, down) => {
      const a = (side > 0 ? a0 : 180 - a0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      const x1 = cx + r0 * ca, y1 = cy - r0 * sa, x2 = cx + (r0 + len) * ca, y2 = cy - (r0 + len) * sa + (down ? 4 : -7);
      const mx = (x1 + x2) / 2 + (side > 0 ? -7 : 7), my = (y1 + y2) / 2;
      const px = sa * sw / 2, py = ca * sw / 2;   // поперёк реснички
      const f = (n) => n.toFixed(1);
      return `<path d="M ${f(x1 + px)},${f(y1 + py)} Q ${f(mx)},${f(my)} ${f(x2)},${f(y2)} Q ${f(mx)},${f(my)} ${f(x1 - px)},${f(y1 - py)} Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`;
    };
    if (part !== "low") for (const a of angs) g += one(a, L, w);
    if (style === "doll" && part !== "top") for (const a of [210, 226, 242]) g += one(a, 20, 6, true);
    return g;
  }

  // тонкая сужающаяся линия по точкам (ресничка, волосок брови): ширина от w0 к w1
  function taper(pts, w0, w1, col) {
    const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const [x, y] = pts[i], [xa, ya] = pts[Math.max(i - 1, 0)], [xb, yb] = pts[Math.min(i + 1, n - 1)];
      const tx = xb - xa, ty = yb - ya, l = Math.hypot(tx, ty) || 1, w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
      L.push([x - ty / l * w, y + tx / l * w]); R.push([x + ty / l * w, y - tx / l * w]);
    }
    const f = (p) => p[0].toFixed(1) + "," + p[1].toFixed(1);
    return `<path d="M ${L.map(f).join(" L ")} L ${R.reverse().map(f).join(" L ")} Z" fill="${col}"/>` + C(pts[0][0], pts[0][1], w0 / 2, col, "none", 0);
  }
  const bez = (p0, p1, p2, n) => Array.from({ length: n + 1 }, (_, k) => { const u = k / n, v = 1 - u;
    return [v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1]]; });

  // ресницы «лиса-лучики», как у Клавы с 20 серии (kod/build/lashes20.py, стиль 3): к внешнему уголку длиннее,
  // каждая четвёртая — длинный «лучик». side: −1 — левый на картинке глаз (наружный уголок слева), 1 — правый.
  // r — внешний край кольца глаза. Мерки из сериала (глаз r=106) уменьшены под глаз игры.
  function foxLashes(cx, cy, side, col, r) {
    const c = col || "#1E1418", f = r / 106;
    const aIn = (side < 0 ? 322 : 218) * Math.PI / 180, aOut = (side < 0 ? 186 : 354) * Math.PI / 180;
    let g = "";
    const inner = [], outer = [];   // линия ресниц: тёмная полоска по кольцу, к наружному уголку толще
    for (let k = 0; k <= 30; k++) {
      const u = k / 30, a = aIn + (aOut - aIn) * u, th = 4 + 5 * Math.pow(u, 1.3);
      inner.push([cx + (r - 9) * Math.cos(a), cy + (r - 9) * Math.sin(a)]);
      outer.push([cx + (r + th) * Math.cos(a), cy + (r + th) * Math.sin(a)]);
    }
    g += `<path d="M ${inner.concat(outer.reverse()).map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L ")} Z" fill="${c}"/>`;
    const n = 17, ox = side * 0.93, oy = -0.36;
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1), a = aIn + (aOut - aIn) * u, rx = Math.cos(a), ry = Math.sin(a);
      const root = [cx + (r - 2) * rx, cy + (r - 2) * ry];
      let L = (16 + (52 - 16) * Math.pow(u, 1.6)) * f * 1.25, w = 6;
      if (k % 4 === 3) { L *= 1.5; w = 8.5; }   // лучик
      const b = 0.12 + 0.43 * u;
      let dx = rx * (1 - b) + ox * b, dy = ry * (1 - b) + oy * b; const l = Math.hypot(dx, dy); dx /= l; dy /= l;
      const mid = [root[0] + rx * L * 0.5, root[1] + ry * L * 0.5], end = [root[0] + dx * L, root[1] + dy * L - L * 0.1];
      g += taper(bez(root, mid, end, 10), w, 0.8, c);
    }
    return g;
  }

  // ---------------- брови ----------------
  // shape — форма из «Бьюти-процедур» (как в голосовании 20 серии): fluffy — пушистые, ламинирование;
  // fox — тонкие с лисьим изломом. Рисуем левую (на картинке) бровь, правую — зеркально.
  function browsShaped(shape, col, mir) {
    const c = col || "#5C3B2A";
    const one = (mir) => {
      const X = (x) => mir ? 784 - x : x;
      let g = "";
      if (shape === "fox") {   // от головки у переносицы круто вверх к излому, короткий хвостик к виску
        const pts = bez([352, 344], [306, 330], [262, 300], 12).concat(bez([262, 300], [244, 302], [226, 318], 6).slice(1));
        return taper(pts.map(([x, y]) => [X(x), y]), 15, 3.5, c);
      }
      // пушистые: мягкая подложка по форме брови и волоски, зачёсанные вверх и к виску
      const top = bez([356, 326], [290, 290], [220, 330], 24), bot = bez([356, 356], [290, 334], [222, 350], 24);
      g += `<path d="M ${top.concat(bot.slice().reverse()).map(([x, y]) => X(x).toFixed(1) + "," + y.toFixed(1)).join(" L ")} Z" fill="${c}" opacity="0.38"/>`;
      let s = 7;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let k = 0; k < 34; k++) {
        const u = k / 33, j = Math.round(u * 24), [xt, yt] = top[j], [xb, yb] = bot[j];
        const v = 0.15 + rnd() * 0.45, x0 = xb + (xt - xb) * v * 0.3, y0 = yb + (yt - yb) * v * 0.3;
        const len = (yb - yt) * (0.75 + rnd() * 0.25), ang = (-95 + 50 * u + (rnd() - 0.5) * 14) * Math.PI / 180;
        const x1 = x0 + len * Math.cos(ang), y1 = y0 + len * Math.sin(ang);
        g += taper([[X(x0), y0], [X((x0 + x1) / 2 + 1.5), (y0 + y1) / 2], [X(x1), y1]], 5, 1.6, c);
      }
      return g;
    };
    return mir === undefined ? one(false) + one(true) : one(mir);   // mir: false — левая на картинке, true — правая
  }
  function brows(neat, col, shape) {
    if (shape === "fluffy" || shape === "fox") return browsShaped(shape, col);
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

  // Макияж рисуем мягко, как настоящий: цвет у ресниц ярче и тает к брови, румяна растушёваны,
  // у губ контур в тон помады, а не чёрный. Так макияж не спорит с плоским стилем, а «ложится» на лицо.
  // тени: ореол над глазом, у линии ресниц плотнее, к брови сходит на нет; наружный уголок чуть вытянут
  function eyeShadow(cx, cy, col, side, r) {
    const id = "es" + (++gid), fm = "ef" + gid, mk = "em" + gid;
    const R = (r || 66) + 46, ox = side > 0 ? -12 : 12, gx = cx + ox, gy = cy + 4;
    const inner = Math.max(0.05, ((r || 66) - 6) / R);
    return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${gx}" cy="${gy}" r="${R}">`
      + `<stop offset="${inner.toFixed(3)}" stop-color="${col}" stop-opacity="0.9"/>`
      + `<stop offset="${(inner + (1 - inner) * 0.38).toFixed(3)}" stop-color="${col}" stop-opacity="0.72"/>`
      + `<stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`
      + `<linearGradient id="${fm}" gradientUnits="userSpaceOnUse" x1="0" y1="${gy - R}" x2="0" y2="${cy + 26}">`
      + `<stop offset="0" stop-color="#fff"/><stop offset="0.7" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>`
      + `<mask id="${mk}"><rect x="${gx - R}" y="${gy - R}" width="${2 * R}" height="${R + 40}" fill="url(#${fm})"/></mask>`
      + `<ellipse cx="${gx}" cy="${gy}" rx="${R}" ry="${(R * 0.86).toFixed(1)}" fill="url(#${id})" mask="url(#${mk})"/>`
      // блик-перламутр в центре века
      + `<ellipse cx="${cx - ox * 0.6}" cy="${cy - (r || 66) - 14}" rx="22" ry="8" fill="#FFFFFF" opacity="0.35"/>`;
  }
  // подводка: тонкая линия по верхним ресницам, к внутреннему уголку тоньше; стрелка — изящный хвостик наружу;
  // «дымчатая» — растушёванная полоса пошире
  function liner(cx, cy, side, r, mood, st, col) {
    const ox = side > 0 ? -1 : 1;   // наружу: у левого глаза — влево
    if (mood === "happy") {
      let g = P(`M ${cx - 46},${cy + 14} Q ${cx},${cy - 42} ${cx + 46},${cy + 14}`, "none", col, st === "bold" ? 19 : 15);
      if (st === "cat") { const x0 = cx + ox * 44, y0 = cy + 10; g += `<path d="M ${x0},${y0 - 8} Q ${x0 + ox * 26},${y0 - 18} ${x0 + ox * 44},${y0 - 34} Q ${x0 + ox * 20},${y0 - 4} ${x0},${y0 + 6} Z" fill="${col}"/>`; }
      return g;
    }
    const R = r + 4, a0 = Math.PI * 1.02, a1 = -Math.PI * 0.02;
    // полоса-полумесяц: у наружного уголка толще, у внутреннего — сходит в ниточку
    const wOut = st === "bold" ? 16 : 9, wIn = st === "bold" ? 7 : 3;
    const pts = [], N = 18;
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = a0 + (a1 - a0) * t;
      const x = cx + R * Math.cos(a), y = cy - R * Math.sin(a);
      const outer = side > 0 ? 1 - t : t;   // доля «наружности» (у левого глаза наружу — начало дуги)
      const w = wIn + (wOut - wIn) * Math.pow(outer, 1.4);
      pts.push([x, y, w, a]);
    }
    const up = pts.map(([x, y, w, a]) => `${(x + w * Math.cos(a)).toFixed(1)},${(y - w * Math.sin(a)).toFixed(1)}`);
    const dn = pts.slice().reverse().map(([x, y, w, a]) => `${(x - 1.5 * Math.cos(a)).toFixed(1)},${(y + 1.5 * Math.sin(a)).toFixed(1)}`);
    let g = `<path d="M ${up.join(" L ")} L ${dn.join(" L ")} Z" fill="${col}"/>`;
    if (st === "cat") {   // стрелка: из наружного уголка вверх-наружу, тонкий хвостик
      const x0 = cx + ox * (R - 2), y0 = cy - 4;
      g += `<path d="M ${x0},${y0 - 10} Q ${x0 + ox * 30},${y0 - 22} ${x0 + ox * 54},${y0 - 44} Q ${x0 + ox * 28},${y0 - 6} ${x0 + ox * 2},${y0 + 8} Z" fill="${col}"/>`;
    }
    return g;
  }
  // «дымчатая» подводка: растушёвка вокруг глаза (рисуется под глазом, поэтому не темнит сам глаз)
  function linerSmoke(cx, cy, side, r, col) {
    const id = "sm" + (++gid), R = r + 34, ox = side > 0 ? -8 : 8;
    return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx + ox}" cy="${cy}" r="${R}"><stop offset="${((r - 2) / R).toFixed(3)}" stop-color="${col}" stop-opacity="0.6"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`
      + `<ellipse cx="${cx + ox}" cy="${cy - 10}" rx="${R}" ry="${R * 0.8}" fill="url(#${id})"/>`;
  }
  // губы: форма под каждую из трёх улыбок; контур — тёмный тон самой помады, внутри лёгкий объём.
  // gloss — мягкий блик (без цвета — прозрачный блеск)
  function lips(lv, col, gloss) {
    const base = col || "#FF9EBB", line = col ? shade(base, -0.38) : "none";
    const id = "lg" + (++gid);
    const fill = col ? `url(#${id})` : base, op = col ? 0.94 : 0.35;
    let sh, hl, top;
    if (lv <= 5) {
      sh = ["M 312,613 C 345,608 372,621 384,628 Q 392,622 400,628 C 412,621 439,608 472,613 Q 392,668 312,613 Z"];
      hl = [[424, 627, 11, 3], [362, 627, 6, 2.2]]; top = 606;
    } else if (lv <= 9) {
      sh = ["M 296,606 C 326,590 362,588 382,598 Q 392,604 402,598 C 422,588 458,590 488,606 Q 392,632 296,606 Z",
        "M 300,608 Q 392,714 484,608 Q 392,750 300,608 Z"];
      hl = [[414, 672, 15, 4], [356, 603, 8, 2.6]]; top = 588;
    } else {
      sh = ["M 300,613 C 330,598 364,596 384,604 Q 392,608 400,604 C 420,596 456,598 488,613 Q 392,628 300,613 Z",
        "M 302,614 Q 394,714 486,614 Q 394,688 302,614 Z"];
      hl = [[418, 657, 14, 3.2], [356, 607, 8, 2.2]]; top = 596;
    }
    let g = col ? `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${top + 120}">`
      + `<stop offset="0" stop-color="${shade(base, -0.12)}"/><stop offset="0.55" stop-color="${base}"/><stop offset="1" stop-color="${shade(base, -0.18)}"/></linearGradient>` : "";
    g += sh.map((d) => `<path d="${d}" fill="${fill}" fill-opacity="${op}" ${col ? `stroke="${line}" stroke-width="4.5" stroke-linejoin="round"` : ""}/>`).join("");
    if (lv <= 5 && col) g += P("M 314,614 Q 392,668 470,614", "none", line, 5);
    if (gloss) for (const [x, y, rx, ry] of hl) g += E(x, y, rx, ry, "#FFFFFF", "none", 0, `opacity="${col ? 0.7 : 0.85}" transform="rotate(-8 ${x} ${y})"`);
    if (gloss) g += sparkle(hl[0][0] + hl[0][2] + 8, hl[0][1] - 8, 7);
    return g;
  }
  // румяна: мягкое растушёванное пятно на «яблочках» щёк, чуть вверх к вискам
  function blushSpot(cx, col) {
    const id = "bl" + (++gid), side = cx < 392 ? -1 : 1;
    return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="0.62"/><stop offset="0.55" stop-color="${col}" stop-opacity="0.38"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`
      + `<ellipse cx="${cx + side * 6}" cy="582" rx="84" ry="54" fill="url(#${id})" transform="rotate(${side * -12} ${cx} 582)"/>`;
  }
  // хайлайтер: сияние на скулах, спинке носа и над губой
  function highlight(col) {
    const id = "hl" + (++gid), c = col || "#FFFFFF";
    return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="0.75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
      + E(196, 520, 46, 20, `url(#${id})`, "none", 0, 'transform="rotate(-24 196 520)"') + E(588, 520, 46, 20, `url(#${id})`, "none", 0, 'transform="rotate(24 588 520)"')
      + E(392, 520, 12, 36, `url(#${id})`, "none", 0) + E(392, 598, 16, 7, `url(#${id})`, "none", 0);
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
  // кисть: свободные мазки, обрезанные по овалу лица. Мазок — { c: цвет, w: толщина, d: линия «M x,y L x,y …», b: вид кисти }.
  // Без b — обычная кисть: так нарисованы все старые мазки, и выглядят они как раньше. Остальные виды (salon.js):
  // soft — мягкая, как аэрограф; neon — неон со свечением; glit — блёстки; dots — точки; line — маркер с обводкой;
  // heart, star — штамп сердечками и звёздочками. Блёстки и штампы не хранятся: рисунок каждый раз сам раскладывает их
  // вдоль линии мазка, без случайности (у всех одинаково), поэтому сохранение не растёт. Мазок чужой Клавы из топа
  // приходит после проверки строк, но толщину и число штампов тут всё равно ограничиваем — чтобы чужой рисунок не тормозил телефон.
  function paint(list, inner) {
    if (!list || !list.length) return "";
    const cx = { n: 0, pat: {} };   // штампов на весь рисунок не больше 600; одинаковые узоры блёсток — один раз
    const body = list.map((p) => paintOne(p, cx)).join("");
    if (inner) return `<g opacity="0.88">` + body + "</g>";
    const id = "pc" + (++gid);
    return `<clipPath id="${id}"><ellipse cx="392" cy="455" rx="262" ry="270"/></clipPath><g clip-path="url(#${id})" opacity="0.88">` + body + "</g>";
  }
  const PAINT_HEX = /^#[0-9A-Fa-f]{6}$/;
  function paintOne(p, cx) {
    if (!p) return "";
    const plain = `<path d="${p.d}" fill="none" stroke="${p.c}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const fx = typeof p.b === "string" && Object.prototype.hasOwnProperty.call(PAINT_FX, p.b) ? PAINT_FX[p.b] : null;
    if (!fx || typeof p.d !== "string" || !PAINT_HEX.test(p.c)) return plain;
    try {
      const pts = paintPts(p.d);
      return pts.length ? fx(p.d, p.c, Math.max(1, Math.min(64, Number(p.w) || 10)), pts, cx) : plain;
    } catch (e) { return plain; }
  }
  const paintLine = (d, c, w, extra) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${extra ? " " + extra : ""}/>`;
  function paintPts(d) {   // точки линии мазка (не больше 600)
    const n = d.match(/-?\d+(?:\.\d+)?/g) || [], pts = [];
    for (let i = 0; i + 1 < n.length && pts.length < 600; i += 2) pts.push([+n[i], +n[i + 1]]);
    return pts;
  }
  // размытие для мягкой кисти и свечения неона: рамка фильтра — по самому мазку (у прямой линии нет высоты, «в процентах» её бы не было видно)
  function paintBlur(pts, pad, sd) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const id = "pf" + (++gid), q = pad + sd * 3 + 2;
    return [`<filter id="${id}" filterUnits="userSpaceOnUse" x="${Math.floor(x0 - q)}" y="${Math.floor(y0 - q)}" width="${Math.ceil(x1 - x0 + 2 * q)}" height="${Math.ceil(y1 - y0 + 2 * q)}">`
      + `<feGaussianBlur stdDeviation="${f1(sd)}"/></filter>`, `filter="url(#${id})"`];
  }
  // блёстки: узор из крапинок цвета мазка (светлых, тёмных и белых), им «закрашена» линия; [x, y, r, оттенок] в долях клетки
  const PAINT_GLIT = [[0.18, 0.22, 0.11, 0], [0.62, 0.14, 0.08, 1], [0.86, 0.46, 0.12, 2], [0.4, 0.5, 0.09, 3], [0.14, 0.74, 0.09, 1],
    [0.7, 0.78, 0.11, 0], [0.47, 0.88, 0.06, 3], [0.9, 0.9, 0.06, 1], [0.3, 0.32, 0.05, 3], [0.62, 0.38, 0.05, 0]];
  // штампы: сердечки или звёздочки на равном шаге вдоль линии; наклон у каждого свой, но всегда одинаковый для той же точки
  function paintStamps(pts, c, w, cx, heart) {
    const s = Math.max(4, w * 0.8), sw = f1(Math.max(1, s * 0.16));
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const max = Math.min(60, 600 - cx.n);
    if (max < 1) return "";
    const step = Math.max(s * 2.6, len / Math.max(1, max - 1)), at = [pts[0]];
    let need = step;
    for (let i = 1; i < pts.length && at.length < max; i++) {
      let [x0, y0] = pts[i - 1], seg = Math.hypot(pts[i][0] - x0, pts[i][1] - y0);
      const [x1, y1] = pts[i];
      while (seg >= need && at.length < max) {
        const t = need / seg; x0 += (x1 - x0) * t; y0 += (y1 - y0) * t; seg -= need; need = step;
        at.push([x0, y0]);
      }
      need -= seg;
    }
    cx.n += at.length;
    return at.map(([x, y]) => {
      const k = Math.abs(Math.round(x * 7.3 + y * 3.1)), r = heart ? (k % 31) - 15 : k % 72;
      const tr = `transform="rotate(${r} ${f1(x)} ${f1(y)})"`;
      if (heart) return `<g ${tr}><path d="${heartD(x, y, s)}" fill="${c}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>`
        + (s >= 7 ? E(f1(x - s * 0.48), f1(y - s * 0.42), f1(s * 0.24), f1(s * 0.15), "#FFFFFF", "none", 0, `opacity="0.75" transform="rotate(-35 ${f1(x - s * 0.48)} ${f1(y - s * 0.42)})"`) : "") + "</g>";
      return `<path d="${star5D(x, y, s * 1.2, s * 0.55)}" fill="${c}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" ${tr}/>`;
    }).join("");
  }
  const PAINT_FX = {
    soft: (d, c, w, pts) => { const [f, a] = paintBlur(pts, w * 0.6, w * 0.38 + 0.6); return f + paintLine(d, c, w * 1.2, a + ' stroke-opacity="0.85"'); },
    neon: (d, c, w, pts) => {
      const [f, a] = paintBlur(pts, w * 1.2, w * 0.7 + 1.5);
      return f + paintLine(d, c, w * 2.2, a) + paintLine(d, c, w) + paintLine(d, mix(c, "#FFFFFF", 0.65), Math.max(1, w * 0.42));
    },
    glit: (d, c, w, pts, cx) => {
      const T = Math.max(7, Math.round(w * 0.9)), key = c + T;
      let id = cx.pat[key], defs = "";
      if (!id) {
        id = cx.pat[key] = "pg" + (++gid);
        const tone = [c, mix(c, "#FFFFFF", 0.55), shade(c, -0.3), "#FFFFFF"];
        defs = `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${T}" height="${T}">`
          + PAINT_GLIT.map(([x, y, r, t]) => `<circle cx="${f1(x * T)}" cy="${f1(y * T)}" r="${f1(r * T)}" fill="${tone[t]}"/>`).join("") + "</pattern>";
      }
      return defs + paintLine(d, c, w, 'stroke-opacity="0.38"') + paintLine(d, `url(#${id})`, w);
    },
    dots: (d, c, w) => paintLine(d, c, w, `stroke-dasharray="0.1 ${f1(w * 1.7 + 5)}"`),
    line: (d, c, w) => {   // маркер с обводкой, как контуры у самой Клавы; у тёмного цвета обводка белая
      const n = parseInt(c.slice(1), 16), dark = ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) < 70;
      return paintLine(d, dark ? "#FFFFFF" : OL, w + Math.max(4, w * 0.4)) + paintLine(d, c, w);
    },
    heart: (d, c, w, pts, cx) => paintStamps(pts, c, w, cx, true),
    star: (d, c, w, pts, cx) => paintStamps(pts, c, w, cx, false),
  };
  window.KlavaPaint = paint;   // для окна макияжа (salon.js): мазок, пока его рисуют пальцем, — тем же рисунком, что и сохранённый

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
  // ---------- уход (обновление 16.12, «Дом») ----------
  // care — самочувствие главной Клавы: { tired, dirty } — 1 (шкала ниже 30%) или 2 (ниже 15%, видно сильнее).
  // Только на главном экране и в «Доме»; в топе, /look, на фото и в примерках его нет — там рисунок прежний.
  const CARE_DIRT = "#8A6A52";
  // внутри овала лица: тёмные круги под глазами (устала) и пятнышки грязи на щеках (давно не мылась)
  function careSkin(X, care) {
    let g = "";
    const tired = Math.max(X.fx === "tired" ? 1 : 0, care.tired || 0), dirty = Math.max(X.fx === "dirty" ? 1 : 0, care.dirty || 0);
    if (tired) for (const cx of [285, 499]) g += P(`M ${cx - 52},542 Q ${cx},570 ${cx + 52},542`, "none", "#B79AA8", 10, `opacity="${tired > 1 ? 0.62 : 0.45}"`);
    if (dirty) {
      const sp = (x, y, rx, ry, a, op) => E(x, y, rx, ry, CARE_DIRT, "none", 0, `opacity="${op}" transform="rotate(${a} ${x} ${y})"`);
      g += sp(204, 612, 28, 17, -18, 0.5) + sp(228, 596, 12, 8, 0, 0.42) + sp(588, 628, 16, 10, 14, 0.46);
      if (dirty > 1) g += sp(568, 604, 24, 14, 20, 0.4) + sp(548, 290, 24, 13, 12, 0.42) + sp(336, 692, 14, 8, 0, 0.4);
    }
    return g;
  }
  // капля: слеза (плачет) или слюнка (голодная)
  const careDrop = (x, y, s) => `<path d="M ${x},${y - s * 1.6} C ${x + s * 0.2},${y - s} ${x + s},${y - s * 0.2} ${x + s},${y + s * 0.3} A ${s} ${s} 0 0 1 ${x - s},${y + s * 0.3} C ${x - s},${y - s * 0.2} ${x - s * 0.2},${y - s} ${x},${y - s * 1.6} Z" fill="#BFE6FF" stroke="${OL}" stroke-width="4"/>${C(f1(x - s * 0.35), f1(y + s * 0.1), f1(s * 0.22), "#FFFFFF", "none", 0)}`;
  // поверх всего: «Zz» над головой спящей (плывут — style.css, .kl-zz)
  const careZzz = () => `<g class="kl-zz" fill="#A9C8FF" stroke="${OL}" stroke-width="8" stroke-linejoin="round" paint-order="stroke" font-family="Mont, Arial Black, Arial, sans-serif" font-weight="900">`
    + `<text x="632" y="200" font-size="86">Z</text><text x="704" y="122" font-size="64">z</text><text x="752" y="62" font-size="46">z</text></g>`;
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
    const id = "m" + (++gid);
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
      const id = "r" + (++gid);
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
    const dd = "M 392,-14 C 610,-14 770,150 784,420 C 792,600 806,780 812,960 C 816,1040 826,1090 842,1140 L 806,1118 L 790,1150 L 760,1120 L 730,1152 L 700,1118 L 664,1140 L 640,1110 C 622,1000 618,900 616,800 C 610,960 480,1010 392,1010 C 304,1010 174,960 168,800 C 166,900 162,1000 144,1110 L 120,1140 L 84,1118 L 54,1152 L 24,1120 L -6,1150 L -22,1118 L -58,1140 C -42,1090 -32,1040 -28,960 C -22,780 -8,600 0,420 C 14,150 174,-14 392,-14 Z";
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

  // «Как в сериале» — ягодные волосы до пояса, как у Клавы с 14 серии. Это настоящие волосы с картинки
  // сериала (вырезаны и почищены: kod/build/game_hair_serial.py). box — где они на той картинке, face — центр её лица;
  // k — во сколько раз увеличить, чтобы лицо картинки легло на лицо Клавы в игре (392, 455).
  // Волосы лежат поверх лица, как в сериале (пряди обрамляют лицо); за головой и плечами — тёмный силуэт тех же
  // волос (back), чтобы между прядями не было просветов (так же сделано в сериале).
  const SERIAL = { href: "assets/hair_serial.webp", back: "assets/hair_serial_back.webp", box: [205, 156.5, 960.5, 1280],
    face: [587, 537], k: 1.31, col: "#975460", dark: "#703744", lum: 0.3888 };
  const isSerialCol = (hc) => !hc || hc.toLowerCase() === SERIAL.col.toLowerCase();
  function serialRect() {
    const [x0, y0, x1, y1] = SERIAL.box, [fx, fy] = SERIAL.face, k = SERIAL.k;
    return `x="${(392 + (x0 - fx) * k).toFixed(1)}" y="${(455 + (y0 - fy) * k).toFixed(1)}" width="${((x1 - x0) * k).toFixed(1)}" height="${((y1 - y0) * k).toFixed(1)}" preserveAspectRatio="none"`;
  }
  // тёмный силуэт за головой: при своём цвете волос — тот цвет, только темнее
  function serialBack(hc) {
    let def = "", f = "";
    if (!isSerialCol(hc)) {
      const n = parseInt(shade(hc, -0.42).slice(1), 16), id = "hb" + (++gid), v = (x) => (x / 255).toFixed(4);
      def = `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values="0 0 0 0 ${v(n >> 16)} 0 0 0 0 ${v((n >> 8) & 255)} 0 0 0 0 ${v(n & 255)} 0 0 0 1 0"/></filter>`;
      f = ` filter="url(#${id})"`;
    }
    // за плечами поверх силуэта — те же пряди, отражённые и чуть темнее: у узкой фигуры между рукой и прядью
    // виден силуэт, и без прядей он читался тёмным пятном
    const t = hairTint(hc), dk = "hd" + (++gid);
    def += `<filter id="${dk}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1">${t ? t.fx : ""}<feComponentTransfer><feFuncR type="linear" slope="0.8"/><feFuncG type="linear" slope="0.8"/><feFuncB type="linear" slope="0.8"/></feComponentTransfer></filter>`;
    return `<g data-hair="1">${def}<image href="${SERIAL.back}" ${serialRect()}${f}/><g transform="translate(784 0) scale(-1 1)"><image href="${SERIAL.href}" ${serialRect()} filter="url(#${dk})"/></g></g>`;
  }
  // свой цвет волос: картинка перекрашивается по яркости (тени и блики остаются), свой ягодный — без фильтра
  function hairTint(hc) {
    if (isSerialCol(hc)) return null;
    const n = parseInt(hc.slice(1), 16), T = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255], c = 1.25, L = SERIAL.lum;
    const row = (t) => `${(0.2126 * t * c / L).toFixed(4)} ${(0.7152 * t * c / L).toFixed(4)} ${(0.0722 * t * c / L).toFixed(4)} 0 ${(t * (1 - c)).toFixed(4)}`;
    const id = "ht" + (++gid);
    const fx = `<feColorMatrix type="matrix" values="${T.map(row).join(" ")} 0 0 0 1 0"/>`;
    return { id, fx, def: `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1">${fx}</filter>` };
  }
  // На картинке волос из сериала нарисован контур щёк и подбородка лица из сериала (как у своего овала).
  // При другой форме лица этот контур стираем, а щёки и подбородок нового лица показываем поверх прядей —
  // иначе вокруг нового лица оставалась обводка старого. Выше скул формы лица совпадают со своим овалом.
  let curFace = null;
  function hairSerial(hc) {
    const t = hairTint(hc), fd = faceD(curFace);
    let def = "", m = "";
    if (fd) {
      // контур на картинке идёт от y≈500 (выше щёку закрывает прядь и завиток — их не трогаем), ниже 540 прядей на лице нет
      const id = "hm" + (++gid), c1 = "hk" + gid, c2 = "hj" + gid;
      def = `<clipPath id="${c1}"><rect x="-600" y="498" width="2000" height="1600"/></clipPath><clipPath id="${c2}"><rect x="-600" y="540" width="2000" height="1600"/></clipPath>`
        + `<mask id="${id}" maskUnits="userSpaceOnUse" x="-600" y="-600" width="2000" height="2800"><rect x="-600" y="-600" width="2000" height="2800" fill="#FFFFFF"/>`
        + `<ellipse cx="392" cy="455" rx="262" ry="270" fill="none" stroke="#000000" stroke-width="32" clip-path="url(#${c1})"/><path d="${fd}" fill="#000000" clip-path="url(#${c2})"/></mask>`;
      m = ` mask="url(#${id})"`;
    }
    return `${def}<g data-hair="1"${m}>${t ? t.def : ""}<image href="${SERIAL.href}" ${serialRect()}${t ? ` filter="url(#${t.id})"` : ""}/></g>`;
  }

  // ---------------- тело и одежда ----------------
  // Фигура в полный рост, руки с кистями, ноги, обувь и наряды этапов рисует body.js (window.KlavaBody) —
  // по одной выкройке на всё, поэтому любая вещь садится по фигуре. body.js подключается раньше klava.js.
  const KB = window.KlavaBody;
  const VIEW_FULL = KB.VIEW_FULL;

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

  // ================= бьюти-формы из салона (обновление 10.12) =================
  // Нос, глаза, кожа, уши, контур лица и причёски — по 10 штук: 5 за ❤️ и 5 «вау» за 💎.
  // Опорные точки те же, что у обычной Клавы: глаза (285/499, 458), уши (122/662, 470), рот ~630, центр лица (392, 455).
  // Поэтому очки, серьги, шапки, макияж и вещи из сундуков ложатся как раньше.
  const f1 = (n) => (+n).toFixed(1);
  function mix(a, b, t) {   // смешать два цвета #RRGGBB
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), m = (p, q) => Math.round(p + (q - p) * t);
    return "#" + ((1 << 24) + (m(x >> 16, y >> 16) << 16) + (m((x >> 8) & 255, (y >> 8) & 255) << 8) + m(x & 255, y & 255)).toString(16).slice(1);
  }
  const star4 = (x, y, s, fill, extra) => `<path d="M ${f1(x)},${f1(y - s)} Q ${f1(x + s * .2)},${f1(y - s * .2)} ${f1(x + s)},${f1(y)} Q ${f1(x + s * .2)},${f1(y + s * .2)} ${f1(x)},${f1(y + s)} Q ${f1(x - s * .2)},${f1(y + s * .2)} ${f1(x - s)},${f1(y)} Q ${f1(x - s * .2)},${f1(y - s * .2)} ${f1(x)},${f1(y - s)} Z" fill="${fill || "#FFFFFF"}" ${extra || ""}/>`;
  function heartD(x, y, s) {   // сердечко: центр (x, y), «радиус» s
    return `M ${f1(x)},${f1(y + s)} C ${f1(x - s * 1.5)},${f1(y)} ${f1(x - s * 1.05)},${f1(y - s * 1.15)} ${f1(x - s * 0.5)},${f1(y - s)} Q ${f1(x - s * 0.12)},${f1(y - s * 0.92)} ${f1(x)},${f1(y - s * 0.5)} Q ${f1(x + s * 0.12)},${f1(y - s * 0.92)} ${f1(x + s * 0.5)},${f1(y - s)} C ${f1(x + s * 1.05)},${f1(y - s * 1.15)} ${f1(x + s * 1.5)},${f1(y)} ${f1(x)},${f1(y + s)} Z`;
  }
  function star5D(x, y, R, r) {
    let p = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; p += (i ? " L " : "M ") + f1(x + q * Math.cos(a)) + "," + f1(y + q * Math.sin(a)); }
    return p + " Z";
  }
  const diamond = (x, y, s, fill) => `<path d="M ${f1(x)},${f1(y - s)} L ${f1(x + s * 0.7)},${f1(y)} L ${f1(x)},${f1(y + s)} L ${f1(x - s * 0.7)},${f1(y)} Z" fill="${fill || "#FFFFFF"}"/>`;
  // гладкий замкнутый контур через точки (Catmull-Rom → кривые Безье)
  function smoothClosed(pts) {
    const n = pts.length; let d = `M ${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += ` C ${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
    }
    return d + " Z";
  }
  function smoothOpen(pts) {   // открытая линия через точки
    const n = pts.length; let d = `M ${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n - 1)];
      d += ` C ${f1(p1[0] + (p2[0] - p0[0]) / 6)},${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)},${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])},${f1(p2[1])}`;
    }
    return d;
  }

  // ---------- нос ----------
  function noseShaped(kind) {
    if (window.KlavaFace && KlavaFace.noseOf(kind)) return KlavaFace.nose(kind);
    const tip = (x, y, rx, ry, op) => E(x, y, rx, ry, "#FF9FB0", "none", 0, `opacity="${op || 0.5}"`);
    const hl = (x, y, r, op) => C(x, y, r, "#FFFFFF", "none", 0, `opacity="${op || 0.9}"`);
    switch (kind) {
      case "neat":   // аккуратный: короткая «галочка», как в аниме
        return tip(396, 572, 18, 10) + P("M 400,526 Q 406,554 386,570 Q 394,580 410,573", "none", OL, 7) + hl(405, 556, 4.5);
      case "snub":   // курносик: круглый кончик и две ноздри
        return tip(392, 572, 26, 14, 0.55) + P("M 366,568 Q 368,546 392,544 Q 416,546 418,568", "none", OL, 6)
          + E(380, 575, 5.5, 3.8, OL, "none", 0) + E(404, 575, 5.5, 3.8, OL, "none", 0) + hl(398, 556, 5.5);
      case "straight":   // прямой: спинка от переносицы и мягкие крылья
        return tip(392, 578, 22, 10, 0.4) + P("M 382,474 Q 386,528 388,556", "none", SKIN_D, 6)
          + P("M 368,570 Q 376,586 392,582 Q 408,586 416,570", "none", OL, 7) + hl(396, 546, 4.5);
      case "roman":   // римский, с лёгкой горбинкой
        return tip(392, 578, 22, 10, 0.4) + P("M 378,474 Q 396,508 388,538 Q 382,556 390,564", "none", SKIN_D, 6)
          + P("M 366,570 Q 378,588 394,582 Q 410,588 418,570", "none", OL, 7) + hl(394, 518, 4);
      case "soft":   // мягкий: широкая «улыбка» снизу
        return tip(392, 570, 32, 15, 0.45) + P("M 362,558 Q 370,586 392,583 Q 414,586 422,558", "none", OL, 7) + hl(402, 552, 6);
      // за 💎 — с бликами и сиянием
      case "doll":   // кукольный: крошечный кончик, розовый румянец и сверкающий блик
        return tip(392, 568, 30, 17, 0.7) + P("M 378,568 Q 392,580 406,568", "none", OL, 6)
          + E(398, 552, 5.5, 9.5, "#FFFFFF", "none", 0, 'opacity="0.95"') + star4(428, 538, 11, "#FFFFFF", `stroke="${OL}" stroke-width="3"`);
      case "heart":   // носик-сердечко
        return P("M 382,516 Q 390,538 388,552", "none", SKIN_D, 5)
          + `<path d="${heartD(392, 568, 17)}" fill="#FF8FB0" opacity="0.85"/>` + P("M 376,578 Q 392,590 408,578", "none", OL, 6)
          + E(385, 560, 4.5, 3, "#FFFFFF", "none", 0, 'opacity="0.95" transform="rotate(-30 385 560)"');
      case "fox":   // лисий: тонкая спинка с глянцевой полоской
        return tip(394, 574, 22, 12, 0.55) + P("M 396,478 Q 404,540 384,566 Q 392,582 412,573", "none", OL, 6)
          + P("M 406,494 Q 411,522 407,544", "none", "#FFFFFF", 6, 'opacity="0.85"') + star4(430, 530, 9, "#FFFFFF", `stroke="${OL}" stroke-width="3"`);
      case "star":   // звёздный: крошечный носик и звёздочка-блик
        return tip(392, 572, 26, 14, 0.55) + P("M 374,570 Q 392,584 410,570", "none", OL, 6)
          + `<path d="${star5D(396, 553, 10, 4.5)}" fill="#FFFFFF" stroke="#FFD86B" stroke-width="2" stroke-linejoin="round"/>`
          + star4(432, 546, 7, "#FFFFFF", `stroke="${OL}" stroke-width="2.5"`) + star4(354, 546, 5, "#FFFFFF", `stroke="${OL}" stroke-width="2.5"`);
      case "gem":   // со стразом-пирсингом на крыле носа
        return tip(392, 574, 22, 12, 0.5) + P("M 396,522 Q 404,552 386,568 Q 392,582 412,574", "none", OL, 6) + hl(404, 554, 4.5)
          + `<g transform="translate(418 566) scale(0.5)">${P("M 0,-16 L 14,-4 L 0,16 L -14,-4 Z", "#CFF3FF", OL, 4)}${P("M -14,-4 L 14,-4 M -6,-4 L 0,16 L 6,-4", "none", "#7FC8E8", 2.5)}</g>`
          + star4(432, 552, 7, "#FFFFFF", `stroke="${OL}" stroke-width="2.5"`);
    }
    return null;
  }

  // ---------- глаза ----------
  // форма: [поворот (наружный уголок вверх — «кошачьи», вниз — «щенячьи»), растяжение по ширине, по высоте]
  const EYE_SHAPE = {
    almond: [5, 1.12, 0.84], cat: [11, 1.06, 0.8], doe: [0, 1.13, 1.13], puppy: [-8, 1.05, 0.95], foxy: [14, 1.2, 0.72],
    anime: [0, 1.08, 1.2], stars: [0, 1.08, 1.08], hearts: [0, 1.08, 1.08], crystal: [6, 1.14, 0.9], galaxy: [0, 1.1, 1.1],
  };
  // side = 1 — левый на картинке глаз (наружный уголок слева), −1 — правый
  const eyeT = (shape, cx, side) => { const t = EYE_SHAPE[shape]; return t ? `translate(${cx} 458) rotate(${t[0] * side}) scale(${t[1]} ${t[2]}) translate(${-cx} -458)` : ""; };
  // радужки «вау» за 💎; c — цвет глаз (линзы), по умолчанию свои карие
  const IRIS_ST = {
    anime(cx, cy, r, ir, pr, hl, c, bs) {   // перелив сверху вниз, тень от века, три блика и отсвет снизу
      const id = "ia" + (++gid);
      return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, -0.6)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.36)}"/></linearGradient>`
        + (bs ? bs(ir * 0.94, ir * 1.1, cy + 2) : E(cx, cy + 2, f1(ir * 0.94), f1(ir * 1.1), `url(#${id})`, OL, 3))
        + E(cx, cy + 4, f1(pr * 0.8), f1(pr * 1.2), shade(c, -0.75), "none", 0)
        + E(cx, f1(cy + ir * 0.68), f1(ir * 0.5), f1(ir * 0.2), shade(c, 0.6), "none", 0, 'opacity="0.6"')
        + `<path d="M ${f1(cx - r * 0.93)},${f1(cy - r * 0.36)} A ${r} ${r} 0 0 1 ${f1(cx + r * 0.93)},${f1(cy - r * 0.36)} Q ${cx},${f1(cy - r * 0.6)} ${f1(cx - r * 0.93)},${f1(cy - r * 0.36)} Z" fill="#6E5A78" opacity="0.2"/>`
        + E(f1(cx + ir * 0.3), f1(cy - ir * 0.44), f1(hl * 1.3), f1(hl * 0.9), "#FFFFFF", "none", 0, `transform="rotate(-35 ${f1(cx + ir * 0.3)} ${f1(cy - ir * 0.44)})"`)
        + C(f1(cx - ir * 0.42), f1(cy + ir * 0.3), f1(hl * 0.55), "#FFFFFF", "none", 0) + C(f1(cx + ir * 0.5), f1(cy + ir * 0.26), f1(hl * 0.3), "#FFFFFF", "none", 0);
    },
    stars(cx, cy, r, ir, pr, hl, c, bs) {   // зрачок-звезда и звёздные блики
      const id = "is" + (++gid), pc = shade(c, -0.75);
      return `<radialGradient id="${id}"><stop offset="0.15" stop-color="${shade(c, 0.45)}"/><stop offset="1" stop-color="${shade(c, -0.3)}"/></radialGradient>`
        + (bs ? bs(ir, ir) : C(cx, cy, ir, `url(#${id})`, OL, 3))
        + `<path d="${star5D(cx, cy + 1, pr * 1.3, pr * 0.58)}" fill="${pc}" stroke="${pc}" stroke-width="3" stroke-linejoin="round"/>`
        + star4(cx + ir * 0.34, cy - ir * 0.36, hl * 1.55) + star4(cx - ir * 0.4, cy + ir * 0.36, hl * 0.8)
        + C(f1(cx + ir * 0.58), f1(cy + ir * 0.18), 2.6, "#FFFFFF", "none", 0) + C(f1(cx - ir * 0.12), f1(cy - ir * 0.66), 2.2, "#FFFFFF", "none", 0);
    },
    hearts(cx, cy, r, ir, pr, hl, c, bs) {   // зрачок и блики — сердечки, радужка с розовым переливом
      const id = "ih" + (++gid), pk = mix(c, "#FF5C93", 0.35);
      return `<radialGradient id="${id}"><stop offset="0.1" stop-color="${shade(pk, 0.5)}"/><stop offset="1" stop-color="${shade(pk, -0.3)}"/></radialGradient>`
        + (bs ? bs(ir, ir) : C(cx, cy, ir, `url(#${id})`, OL, 3))
        + `<path d="${heartD(cx, cy + 2, pr * 1.0)}" fill="${shade(pk, -0.72)}"/>`
        + `<path d="${heartD(cx + ir * 0.34, cy - ir * 0.36, hl * 0.95)}" fill="#FFFFFF"/>` + `<path d="${heartD(cx - ir * 0.4, cy + ir * 0.36, hl * 0.5)}" fill="#FFFFFF"/>`;
    },
    crystal(cx, cy, r, ir, pr, hl, c, bs) {   // грани, как у драгоценного камня, и ромбики-блики
      const id = "ic" + (++gid);
      let g = `<radialGradient id="${id}"><stop offset="0.2" stop-color="${shade(c, 0.55)}"/><stop offset="0.75" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.45)}"/></radialGradient>` + (bs ? bs(ir, ir) : C(cx, cy, ir, `url(#${id})`, OL, 3));
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6 + 0.26;
        g += P(`M ${f1(cx + Math.cos(a) * pr * 1.1)},${f1(cy + Math.sin(a) * pr * 1.1)} L ${f1(cx + Math.cos(a) * ir * 0.9)},${f1(cy + Math.sin(a) * ir * 0.9)}`, "none", shade(c, k % 2 ? 0.45 : -0.3), 2.4, 'opacity="0.75"');
      }
      g += C(cx, cy, pr, shade(c, -0.72), "none", 0);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.5; g += C(f1(cx + Math.cos(a) * ir * 0.7), f1(cy + Math.sin(a) * ir * 0.7), 2.3, "#FFFFFF", "none", 0, 'opacity="0.9"'); }
      return g + diamond(cx + ir * 0.32, cy - ir * 0.38, hl * 1.35) + diamond(cx - ir * 0.38, cy + ir * 0.36, hl * 0.7);
    },
    galaxy(cx, cy, r, ir, pr, hl, c, bs) {   // космос: фиолетовый туман, розовое сияние и звёзды
      const id = "ig" + (++gid);
      let g = `<radialGradient id="${id}" cx="0.42" cy="0.38"><stop offset="0" stop-color="#FFA3DA"/><stop offset="0.38" stop-color="${mix(c, "#7B4FD6", 0.65)}"/><stop offset="0.82" stop-color="#2E1E5C"/><stop offset="1" stop-color="#1A1238"/></radialGradient>`
        + (bs ? bs(ir, ir, null, 1) : C(cx, cy, ir, `url(#${id})`, OL, 3)) + C(cx, cy, f1(pr * 0.8), "#120B26", "none", 0);
      for (const [dx, dy, s] of [[-0.55, -0.1, 2.6], [0.12, 0.62, 2.2], [0.62, 0.36, 2], [-0.3, 0.58, 1.8], [0.45, -0.62, 2.2], [-0.64, 0.36, 1.6], [0.05, -0.5, 1.5]])
        g += C(f1(cx + dx * ir), f1(cy + dy * ir), s, "#FFFFFF", "none", 0);
      return g + star4(cx + ir * 0.3, cy - ir * 0.34, hl * 1.35) + star4(cx - ir * 0.44, cy + ir * 0.1, hl * 0.65, "#FFE9A8");
    },
  };

  // ---------- кожа ----------
  // тон (за ❤️): перекрашиваем готовый рисунок — кожа одного цвета везде: лицо, шея, руки, ноги, вещи из сундуков.
  // [кожа, тень, нос «капелька», нос «пуговка»] — на месте SKIN, SKIN_D, #F4B39A, #F7C0A6
  const SKIN_TONES = {   // + румянец щёк (на месте CHEEK)
    porcelain: ["#FFE7DA", "#F4CDBA", "#F7C6B1", "#FAD2BF", "#FFC4C4"],
    peach: ["#FFCDB5", "#F0AE90", "#F2A68C", "#F5B59B", "#FFAEA3"],
    honey: ["#F4C597", "#E0A677", "#E6A27A", "#EBB088", "#F4A48E"],
    tan: ["#DFA275", "#C4865A", "#CB8A61", "#D3966D", "#E28B78"],
    bronze: ["#B67752", "#9A6040", "#A46845", "#AC704F", "#C8705F"],
  };
  function retone(svg, tone) {
    const t = SKIN_TONES[tone];
    return t ? svg.replace(/#FFD9C2/gi, t[0]).replace(/#F5BFA2/gi, t[1]).replace(/#F4B39A/gi, t[2]).replace(/#F7C0A6/gi, t[3]).replace(/#FFBCB5/gi, t[4]) : svg;
  }
  // сияние кожи (за 💎): рисуется поверх лица, внутри его контура
  function skinFx(kind) {
    const k = ++gid, U = (n) => `url(#sf${k}${n})`;
    const G = (n, c, o0) => `<radialGradient id="sf${k}${n}"><stop offset="0" stop-color="${c}" stop-opacity="${o0}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
    const cheeks = (fill, op) => `<g${op ? ` opacity="${op}"` : ""}>` + E(204, 508, 60, 24, fill, "none", 0, 'transform="rotate(-22 204 508)"') + E(580, 508, 60, 24, fill, "none", 0, 'transform="rotate(22 580 508)"') + "</g>";
    const spk = (x, y, s, c) => star4(x, y, s, c || "#FFFFFF", `stroke="${OL}" stroke-width="${s > 8 ? 3 : 2.4}"`);
    switch (kind) {
      case "glow":   // «стеклянная кожа»: влажный блеск на скулах, кончике носа и подбородке
        return G("w", "#FFFFFF", 0.95) + cheeks(U("w")) + E(392, 524, 10, 34, U("w"), "none", 0) + E(392, 702, 30, 10, U("w"), "none", 0)
          + E(214, 500, 22, 7, "#FFFFFF", "none", 0, 'opacity="0.9" transform="rotate(-24 214 500)"') + E(570, 500, 22, 7, "#FFFFFF", "none", 0, 'opacity="0.9" transform="rotate(24 570 500)"')
          + spk(612, 464, 13) + spk(172, 474, 9) + spk(254, 520, 6);
      case "pearl": {   // жемчужинки у внешних уголков глаз и перламутровый перелив на скулах
        let g = `<linearGradient id="sf${k}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC6E4"/><stop offset="0.5" stop-color="#D9C8FF"/><stop offset="1" stop-color="#C4F2E4"/></linearGradient>`
          + cheeks(U("p"), 0.55) + G("w", "#FFFFFF", 0.8) + cheeks(U("w"));
        for (const [x, y, r] of [[196, 534, 8], [178, 512, 6.5], [168, 488, 5], [588, 534, 8], [606, 512, 6.5], [616, 488, 5]])
          g += C(x, y, r, "#FFFDF7", OL, 2.6) + C(x - r * 0.3, y - r * 0.3, r * 0.32, "#FFFFFF", "none", 0) + E(x + r * 0.2, y + r * 0.25, r * 0.5, r * 0.3, "#E9D8FF", "none", 0, 'opacity="0.8"');
        return g + spk(626, 446, 8);
      }
      case "gold": {   // золотая пыльца: блёстки на скулах и спинке носа
        let g = G("w", "#FFE08A", 0.8) + cheeks(U("w"));
        let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        for (const [cx0, cy0] of [[204, 504], [580, 504]])
          for (let i = 0; i < 18; i++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()); g += C(f1(cx0 + Math.cos(a) * rr * 60), f1(cy0 + Math.sin(a) * rr * 26), f1(2.4 + rnd() * 2.8), rnd() < 0.55 ? "#E9B22E" : "#FFE07A", "none", 0); }
        for (let i = 0; i < 7; i++) g += C(f1(378 + rnd() * 28), f1(480 + i * 9), f1(1.8 + rnd() * 1.8), "#E9B22E", "none", 0);
        return g + spk(226, 470, 11, "#FFE9A8") + spk(560, 468, 13, "#FFE9A8") + spk(610, 530, 6, "#FFE9A8");
      }
      case "hearts": {   // веснушки-сердечки (вместо точек) и румянец ярче
        let g = G("b", "#FF8FB3", 0.5) + E(232, 590, 70, 38, U("b"), "none", 0) + E(552, 590, 70, 38, U("b"), "none", 0);
        for (const cx of [232, 552]) for (const [dx, dy, r] of [[-26, -8, 6.5], [-6, 8, 7.5], [14, -9, 6], [28, 7, 6.5]]) g += `<path d="${heartD(cx + dx, 590 + dy, r)}" fill="#F0679A"/>`;
        for (const [dx, dy, r] of [[-30, -48, 5], [-13, -58, 5.5], [16, -57, 5.5], [32, -46, 5]]) g += `<path d="${heartD(392 + dx, 560 + dy, r)}" fill="#F0679A"/>`;
        return g;
      }
      case "stars": {   // звёздная пыль: искорки по скулам и вискам
        let g = G("w", "#FFFFFF", 0.7) + cheeks(U("w"));
        for (const [x, y, r, c] of [[176, 490, 11], [214, 466, 7, "#FFE9A8"], [240, 526, 6], [608, 490, 11], [570, 466, 7, "#FFE9A8"], [544, 526, 6], [606, 410, 8, "#FFE9A8"], [178, 410, 6]])
          g += spk(x, y, r, c);
        for (const [x, y] of [[196, 520], [588, 520], [226, 494], [558, 494]]) g += C(x, y, 2.6, "#FFFFFF", "none", 0);
        return g;
      }
    }
    return "";
  }

  // ---------- уши ----------
  // рисуем левое (на картинке) ухо, правое — зеркально; внутренняя половина уха прячется за лицом
  function earShaped(kind) {
    const inner = (d, w) => P(d, "none", SKIN_D, w || 7);
    const tip = (x, y, rx, ry) => E(x, y, rx, ry, "#FFA9BE", "none", 0, 'opacity="0.55"');
    switch (kind) {
      case "small": return E(130, 478, 32, 44, SKIN) + inner("M 142,454 Q 126,478 142,502");
      case "round": return C(118, 478, 46, SKIN) + inner("M 134,446 Q 104,478 134,510");
      case "drop": return P("M 154,424 C 100,404 70,446 80,482 C 88,512 90,548 120,548 C 150,548 154,520 154,500 Z", SKIN) + inner("M 134,446 Q 100,462 112,500");
      case "elfie": return P("M 156,426 C 120,416 86,398 66,372 C 66,420 74,470 90,506 Q 110,546 150,528 Z", SKIN) + inner("M 136,446 Q 100,436 86,408");
      case "elf": return P("M 158,432 C 118,420 70,384 32,326 C 42,404 60,474 90,512 Q 116,544 152,526 Z", SKIN) + inner("M 136,452 Q 92,424 62,376");
      // за 💎
      case "elfCuff": return P("M 158,432 C 118,420 70,384 32,326 C 42,404 60,474 90,512 Q 116,544 152,526 Z", SKIN) + inner("M 136,452 Q 92,424 62,376")
        + P("M 58,376 Q 84,372 92,392", "none", OL, 12) + P("M 58,376 Q 84,372 92,392", "none", "#E8B931", 7)
        + P("M 74,420 Q 100,416 106,436", "none", OL, 12) + P("M 74,420 Q 100,416 106,436", "none", "#E8B931", 7)
        + P("M 98,434 Q 92,470 104,500", "none", "#E8B931", 3) + star4(104, 512, 10, "#FFE9A8", `stroke="${OL}" stroke-width="3"`);
      case "fairy": {
        const id = "ef" + (++gid);
        return `<linearGradient id="${id}" x1="1" y1="1" x2="0" y2="0"><stop offset="0.45" stop-color="${SKIN}"/><stop offset="1" stop-color="#FFB3CF"/></linearGradient>`
          + P("M 160,434 C 116,420 58,380 12,300 C 28,398 54,476 90,514 Q 118,546 154,528 Z", `url(#${id})`) + inner("M 138,454 Q 86,420 46,350")
          + star4(26, 280, 16, "#FFFFFF", `stroke="${OL}" stroke-width="3"`) + star4(58, 340, 8, "#FFE9A8", `stroke="${OL}" stroke-width="2.4"`) + C(84, 446, 4.5, "#FFFFFF", "none", 0) + C(60, 400, 3.5, "#FFFFFF", "none", 0);
      }
      case "pearl": {
        let g = P("M 154,424 C 100,404 70,446 80,482 C 88,512 90,548 120,548 C 150,548 154,520 154,500 Z", SKIN) + inner("M 134,446 Q 100,462 112,500");
        for (const [x, y, r] of [[96, 424, 9], [82, 452, 9.5], [80, 484, 9.5], [88, 514, 9]]) g += C(x, y, r, "#FFFDF7", OL, 3.5) + C(x - 3, y - 3, 2.6, "#FFFFFF", "none", 0);
        return g;
      }
      case "crystal": {
        let g = E(130, 478, 32, 44, SKIN) + inner("M 142,454 Q 126,478 142,502");
        const gm = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${P("M 0,-16 L 14,-4 L 0,16 L -14,-4 Z", c, OL, 4)}${P("M -14,-4 L 14,-4 M -6,-4 L 0,16 L 6,-4", "none", "#FFFFFF", 2.5, 'opacity="0.7"')}</g>`;
        g += P("M 104,440 Q 88,476 106,516", "none", "#C9CED8", 5) + gm(106, 436, 0.85, "#BFEFFF") + gm(92, 466, 0.95, "#E8C6FF") + gm(96, 500, 0.95, "#BFEFFF") + gm(116, 534, 1.1, "#FFC6E0");
        return g + star4(74, 424, 11, "#FFFFFF", `stroke="${OL}" stroke-width="2.6"`);
      }
      case "fins": {   // русалочьи плавники: веер с прожилками, перламутр мята → сирень → розовый
        const id = "fn" + (++gid);
        let g = `<linearGradient id="${id}" x1="1" y1="0.5" x2="0" y2="0.5"><stop offset="0" stop-color="#BFF2E4"/><stop offset="0.55" stop-color="#C9B8FF"/><stop offset="1" stop-color="#FFB3D9"/></linearGradient>`;
        g += P("M 158,428 C 118,402 70,366 20,350 Q 40,372 26,392 Q 50,404 30,428 Q 56,438 34,462 Q 62,468 46,494 Q 76,496 70,522 Q 104,520 112,544 Q 136,532 156,524 Z", `url(#${id})`);
        for (const [x, y] of [[36, 368], [40, 412], [44, 452], [58, 488], [86, 520]]) g += P(`M 148,476 Q ${(148 + x) / 2},${(476 + y) / 2 - 6} ${x},${y}`, "none", "#8E7FD6", 4, 'opacity="0.7"');
        return g + C(70, 400, 4, "#FFFFFF", "none", 0) + C(96, 470, 3, "#FFFFFF", "none", 0) + star4(30, 344, 9, "#FFFFFF", `stroke="${OL}" stroke-width="2.5"`);
      }
    }
    return "";
  }

  // ---------- контур лица ----------
  // правая половина: точки [отступ от середины, y] сверху вниз; верх и низ лица — на середине (x = 392)
  // формы лица из бьюти-процедур: правая половина — точки [dx, y] от скул вниз, последняя цифра — низ подбородка.
  // Лоб и виски у всех форм — свой овал: причёски нарисованы под него, и если лицо там шире, у висков
  // оставалась старая обводка волос. Меняются щёки, скулы и подбородок.
  const FACES = {
    oval: [[[240, 550], [200, 640], [128, 710]], 744],
    round: [[[266, 520], [260, 580], [224, 648], [146, 708]], 730],
    heart: [[[232, 556], [166, 644], [84, 714]], 744],
    square: [[[264, 520], [262, 590], [244, 660], [160, 712]], 724],
    diamond: [[[272, 500], [244, 578], [180, 660], [100, 718]], 740],
    doll: [[[242, 548], [206, 612], [150, 672], [80, 712]], 732],
    vline: [[[244, 548], [188, 632], [100, 702]], 748],
    dimples: [[[240, 556], [178, 646], [96, 712]], 742],
    fox: [[[238, 552], [180, 638], [98, 708]], 746],
    porcelain: [[[240, 552], [206, 620], [150, 684], [76, 730]], 750],
  };
  function faceD(kind) {
    const F = FACES[kind]; if (!F) return null;
    const [R, bot] = F, side = [];
    for (const a of [72, 54, 36, 18, 0]) side.push([262 * Math.cos(a * Math.PI / 180), 455 - 270 * Math.sin(a * Math.PI / 180)]);   // свой овал до скул
    side.push(...R);
    const pts = [[392, 185]];
    for (const [dx, y] of side) pts.push([392 + dx, y]);
    pts.push([392, bot]);
    for (let i = side.length - 1; i >= 0; i--) pts.push([392 - side[i][0], side[i][1]]);
    return smoothClosed(pts);
  }
  // «вау»-лица за 💎: мягкий контуринг, хайлайтер и ямочки — внутри контура лица
  function faceFx(kind) {
    const k = ++gid, U = (n) => `url(#ff${k}${n})`;
    const G = (n, c, o0) => `<radialGradient id="ff${k}${n}"><stop offset="0" stop-color="${c}" stop-opacity="${o0}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
    const sculpt = (op) => G("s", "#C98E80", op) + E(140, 600, 70, 120, U("s"), "none", 0, 'transform="rotate(18 140 600)"') + E(644, 600, 70, 120, U("s"), "none", 0, 'transform="rotate(-18 644 600)"');
    const H = G("h", "#FFFFFF", 0.8);
    switch (kind) {
      case "doll": return G("b", "#FF8FB3", 0.5) + E(228, 590, 60, 32, U("b"), "none", 0) + E(556, 590, 60, 32, U("b"), "none", 0)
        + H + E(216, 552, 22, 10, U("h"), "none", 0) + E(568, 552, 22, 10, U("h"), "none", 0) + E(392, 690, 20, 8, U("h"), "none", 0);
      case "vline": return sculpt(0.2) + H + E(196, 512, 50, 18, U("h"), "none", 0, 'transform="rotate(-24 196 512)"') + E(588, 512, 50, 18, U("h"), "none", 0, 'transform="rotate(24 588 512)"')
        + E(392, 718, 22, 9, U("h"), "none", 0) + E(392, 516, 10, 34, U("h"), "none", 0);
      case "dimples": return P("M 286,628 Q 292,646 304,650", "none", "#E79A8E", 6) + P("M 498,628 Q 492,646 480,650", "none", "#E79A8E", 6)
        + G("b", "#FF8FB3", 0.4) + E(232, 590, 70, 40, U("b"), "none", 0) + E(552, 590, 70, 40, U("b"), "none", 0);
      case "fox": return sculpt(0.16) + H + E(214, 494, 62, 16, U("h"), "none", 0, 'transform="rotate(-30 214 494)"') + E(570, 494, 62, 16, U("h"), "none", 0, 'transform="rotate(30 570 494)"')
        + E(392, 520, 9, 34, U("h"), "none", 0);
      case "porcelain": return G("w", "#FFFFFF", 0.32) + E(392, 470, 200, 190, U("w"), "none", 0) + sculpt(0.12) + G("b", "#FF9FB8", 0.45) + E(226, 590, 66, 36, U("b"), "none", 0) + E(558, 590, 66, 36, U("b"), "none", 0)
        + H + E(200, 515, 46, 18, U("h"), "none", 0, 'transform="rotate(-22 200 515)"') + E(584, 515, 46, 18, U("h"), "none", 0, 'transform="rotate(22 584 515)"');
    }
    return "";
  }

  // ======================= мимика, губы, брови и ресницы (обновление 10.12, губы и мимика) =======================
  // ---------- мимика ----------
  // Выражение лица. e — глаза [левый, правый на картинке]: open | wide | sparkle | happy (смеётся, «^») | shut (закрыты, «‿»);
  // lid — верхнее веко опущено (доля глаза), low — щёчки приподняли нижнее веко (улыбка глазами), gaze — куда смотрит (px);
  // br — брови [сдвиг по высоте, наклон: + «домиком»]; m — рот (POSE ниже, rest — как на уровне зубов); blush — румянец; fx — сердечко, искорка
  const EXPR = {
    smile: { low: [0.22, 0.22], br: [[-5, 2], [-5, 2]], blush: 0.25 },
    laugh: { e: ["happy", "happy"], br: [[-12, 3], [-12, 3]], m: "laugh", blush: 0.45 },
    wink: { e: ["open", "happy"], low: [0.16, 0], br: [[-10, 0], [2, -3]], m: "smirk", fx: "wink", blush: 0.2 },
    wow: { e: ["wide", "wide"], br: [[-20, 2], [-20, 2]], m: "o" },
    kiss: { e: ["shut", "shut"], br: [[-6, 4], [-6, 4]], m: "kiss", fx: "kiss", blush: 0.5 },
    think: { gaze: [11, -12], lid: [0.1, 0.1], br: [[2, -3], [-13, 0]], m: "hmm" },
    shy: { gaze: [-7, 10], lid: [0.2, 0.2], low: [0.12, 0.12], br: [[-3, 7], [-3, 7]], m: "shy", blush: 0.7, fx: "shy" },
    sly: { gaze: [12, 2], lid: [0.36, 0.36], br: [[3, -4], [-9, 0]], m: "smirk" },
    sad: { gaze: [0, 9], lid: [0.16, 0.16], br: [[0, 10], [0, 10]], m: "sad" },
    dreamy: { e: ["sparkle", "sparkle"], low: [0.18, 0.18], gaze: [0, -6], br: [[-8, 3], [-8, 3]], blush: 0.4 },
    // уход в «Доме» (обновление 16.12): голодная, уставшая, зевает, спит, плачет, чумазая (стесняется), сияет от счастья
    hungry: { gaze: [-5, -11], lid: [0.08, 0.08], br: [[-6, 9], [-6, 9]], m: "want", fx: "drool" },
    tired: { gaze: [0, 7], lid: [0.48, 0.48], br: [[7, -2], [7, -2]], m: "flat", fx: "tired" },
    yawn: { e: ["shut", "shut"], br: [[6, -2], [6, -2]], m: "yawn", fx: "tired" },
    sleep: { e: ["shut", "shut"], br: [[6, -2], [6, -2]], m: "doze", fx: "zzz" },
    cry: { gaze: [0, 9], lid: [0.2, 0.2], br: [[2, 12], [2, 12]], m: "sad", fx: "tear" },
    dirty: { gaze: [-9, 8], lid: [0.16, 0.16], br: [[-2, 8], [-2, 8]], m: "shy", blush: 0.2, fx: "dirty" },
    shine: { e: ["sparkle", "sparkle"], low: [0.12, 0.12], br: [[-6, 2], [-6, 2]], blush: 0.2 },
    lookL: { gaze: [-12, 1] }, lookR: { gaze: [12, 1] }, lookUp: { gaze: [3, -12], br: [[-5, 0], [-5, 0]] },
  };
  // старые «настроения» из игры: happy — глаза-дуги, wide — испуг и удивление, sparkle — сияющие глаза
  const MOOD_X = {
    happy: { e: ["happy", "happy"], br: [[-9, 3], [-9, 3]], blush: 0.3 },
    wide: { e: ["wide", "wide"], br: [[-16, 2], [-16, 2]], m: "o" },
    sparkle: { e: ["sparkle", "sparkle"], low: [0.12, 0.12], br: [[-6, 2], [-6, 2]], blush: 0.2 },
  };
  function exprOf(o) {
    let x = (o.mood && o.mood !== "normal" && (MOOD_X[o.mood] || EXPR[o.mood])) || EXPR[o.expr];
    // уход (16.12): «sad+lookL» — лицо ухода (брови, веки, рот) со взглядом из обычной мимики: грустная косится грустно, а не улыбается
    if (!x && typeof o.expr === "string" && o.expr.indexOf("+") > 0) {
      const [a, b] = o.expr.split("+");
      if (EXPR[a]) x = Object.assign({}, EXPR[a], EXPR[b] && EXPR[b].gaze ? { gaze: EXPR[b].gaze } : {});
    }
    x = x || {};
    return { e: x.e || ["open", "open"], lid: x.lid || [0, 0], low: x.low || [0, 0], gaze: x.gaze || [0, 0],
      br: x.br || [[0, 0], [0, 0]], m: x.m || "rest", blush: x.blush || 0, fx: x.fx || "" };
  }
  // Веки обрезают глаз (а не закрашивают кожей): под веком видна кожа и тени, хвостиков обводки не остаётся.
  // Возвращают [clipPath, его id, линия века]. Верхнее веко опущено на d: глаз виден под дугой того же радиуса, сдвинутой вниз
  // (ресницы и подводка едут вместе с краем века)
  function lidTop(cx, cy, r, d) {
    const id = "lt" + (++gid), R = r + 7, yi = cy + d / 2, xi = Math.sqrt(Math.max(0, r * r - d * d / 4));
    return [`<clipPath id="${id}"><circle cx="${cx}" cy="${f1(cy + d)}" r="${r}"/><rect x="${cx - R - 4}" y="${f1(yi)}" width="${2 * R + 8}" height="${R + 20}"/></clipPath>`, id,
      P(`M ${f1(cx - xi)},${f1(yi)} A ${r} ${r} 0 0 1 ${f1(cx + xi)},${f1(yi)}`, "none", RING, 11)];
  }
  // улыбка глазами: щёчки приподнимают нижнее веко — глаз виден над пологой дугой (h — доля глаза)
  function lidLow(cx, cy, r, h) {
    const id = "lw" + (++gid), R = r + 7, rho = r * 1.75, cc = cy + r - h * 2 * r + rho;
    const y = (cy + cc) / 2 + (r * r - rho * rho) / (2 * (cc - cy)), x = Math.sqrt(Math.max(0, r * r - (y - cy) * (y - cy)));
    return [`<clipPath id="${id}"><path clip-rule="evenodd" d="M ${cx - R - 4},${cy - R - 40} H ${cx + R + 4} V ${cy + R + 4} H ${cx - R - 4} Z M ${f1(cx - rho)},${f1(cc)} A ${f1(rho)} ${f1(rho)} 0 1 0 ${f1(cx + rho)},${f1(cc)} A ${f1(rho)} ${f1(rho)} 0 1 0 ${f1(cx - rho)},${f1(cc)} Z"/></clipPath>`, id,
      x > 4 ? P(`M ${f1(cx - x)},${f1(y)} A ${f1(rho)} ${f1(rho)} 0 0 1 ${f1(cx + x)},${f1(y)}`, "none", RING, 8) : ""];
  }
  // закрытый глаз: «^» — смеётся, «‿» — спокойно закрыт (моргает, целует); sp — реснички у наружного уголка [сколько, длина, толщина]
  const SHUT_M = { natural: [3, 16, 4.6], long: [4, 22, 5], doll: [5, 26, 5.2] };   // тушь из «Макияжа»
  function arcEye(cx, cy, side, kind, sp, col, ln) {
    const hp = kind === "happy";
    const p0 = hp ? [cx - 46, cy + 14] : [cx - 50, cy + 2], p1 = hp ? [cx, cy - 42] : [cx, cy + 40], p2 = hp ? [cx + 46, cy + 14] : [cx + 50, cy + 2];
    const lc = ln ? ln.c : OL, lw = ln ? (ln.s === "bold" ? 17 : 14) : hp ? 13 : 11, ox = side > 0 ? -1 : 1;
    let g = P(`M ${p0[0]},${p0[1]} Q ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`, "none", lc, lw);
    if (ln && ln.s === "cat") {   // стрелка у наружного уголка
      const [x0, y0] = side > 0 ? p0 : p2;
      g += `<path d="M ${x0},${y0 - 7} Q ${x0 + ox * 24},${y0 - 14} ${x0 + ox * 42},${y0 - 30} Q ${x0 + ox * 20},${y0 - 2} ${x0},${y0 + 6} Z" fill="${lc}"/>`;
    }
    if (sp && sp[0]) {
      const c = col || "#1E1418", [n, L, w] = sp;
      for (let k = 0; k < Math.min(n, hp ? 3 : n); k++) {
        const s0 = 0.03 + k * (hp ? 0.1 : 0.12), s = side > 0 ? s0 : 1 - s0, v = 1 - s;
        const pt = [v * v * p0[0] + 2 * v * s * p1[0] + s * s * p2[0], v * v * p0[1] + 2 * v * s * p1[1] + s * s * p2[1]];
        const tx = 2 * v * (p1[0] - p0[0]) + 2 * s * (p2[0] - p1[0]), ty = 2 * v * (p1[1] - p0[1]) + 2 * s * (p2[1] - p1[1]), tl = Math.hypot(tx, ty) || 1;
        let nx = -ty / tl, ny = tx / tl;
        if ((hp && ny > 0) || (!hp && ny < 0)) { nx = -nx; ny = -ny; }   // у «^» реснички вверх, у «‿» — вниз
        const len = L * (hp ? 0.7 : 1) * (1 - 0.1 * k), b = 0.45;
        let dx = nx * (1 - b) + ox * b, dy = ny * (1 - b) + (hp ? -0.2 : 0.25) * b; const l = Math.hypot(dx, dy); dx /= l; dy /= l;
        g += taper(bez(pt, [pt[0] + nx * len * 0.55, pt[1] + ny * len * 0.55], [pt[0] + dx * len, pt[1] + dy * len], 8), w, 0.8, sp[3] ? sp[3][k % sp[3].length] : c);
      }
    }
    return g;
  }

  // ---------- ресницы из бьюти-процедур (наращивание) ----------
  // Каждый вид узнаётся даже на маленькой плитке: у него своя форма «бахромы», а не только длина ресничек.
  // top — верхние [u, длина, толщина у корня]: u — место на веке (0 — у переносицы, 1 — наружный уголок, больше 1 — на «хвостике»);
  // sw — увод к виску [у переносицы, у уголка] (0 — лучами от глаза, 1 — к виску); cu — подъём кончика (доля длины);
  // tw — толщина кончика; ray — каждая ray-я ресничка — длинный «лучик»; line — линия ресниц [у переносицы, у уголка];
  // wing — «хвостик» линии за наружный уголок; low — нижние [u, длина, толщина] (u: 0 — середина низа, 1 — уголок);
  // cols — цвета ресничек переливом; gloss — блик на «мокрых» пучках; gems, stars — украшения;
  // shut — реснички закрытого глаза [сколько, длина, толщина, цвета]
  const lrow = (n, u0, u1, len, w) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? u0 + (u1 - u0) * i / (n - 1) : u1; return [u, len(u), w]; });
  const RAINBOW = ["#FF4FA3", "#C45BFF", "#4FA3FF"];
  const LASH_X = {
    // короткие, частые и ровные — «как свои, только гуще»
    natural: { top: lrow(12, 0.03, 1, (u) => 12 + 9 * u, 3.8), sw: [0.08, 0.35], cu: 0.05, line: [1.5, 3.5], shut: [4, 13, 3.8] },
    // длинные, все почти одной длины, веером вокруг глаза + три нарисованные нижние, как у куклы
    doll: { top: lrow(13, -0.02, 1.02, (u) => 42 + 6 * Math.sin(Math.PI * u), 5.4), sw: [0.04, 0.3], cu: 0.3, line: [3, 6],
      low: [[0.3, 20, 5.2], [0.6, 23, 5.4], [0.9, 21, 5.2]], shut: [6, 25, 5] },
    // у переносицы почти нет, к наружному уголку — длинная «кисточка», как ушко у белки
    squirrel: { top: lrow(5, 0.02, 0.4, () => 9, 3.4).concat(lrow(9, 0.5, 1, (u) => 18 + 46 * Math.sin(Math.PI * (u - 0.5) / 0.56) ** 2, 6.2)),
      sw: [0.05, 0.4], cu: 0.32, line: [2.5, 7], shut: [4, 30, 6.5] },
    // реснички склеены в острые блестящие пучки
    wet: { top: [[0.05, 24, 13], [0.24, 38, 14], [0.43, 28, 13.5], [0.62, 46, 15], [0.81, 34, 14], [1, 56, 15.5]], sw: [0.08, 0.5], cu: 0.03, tw: 0.3, gloss: 1, line: [4, 8], shut: [4, 25, 9] },
    // сверху скромные, снизу — густой ряд
    lower: { top: lrow(9, 0.04, 1, (u) => 16 + 12 * u, 4.4), sw: [0.1, 0.45], cu: 0.08, line: [2.5, 5], low: lrow(9, 0.02, 1, (u) => 13 + 16 * u, 4.4), shut: [3, 17, 5] },
    // лиса (как в 20 серии): уголок вытянут «хвостиком» к виску, реснички к нему всё длиннее и ложатся вбок, каждая четвёртая — лучик
    fox: { top: lrow(16, 0.02, 1.14, (u) => 12 + 34 * Math.pow(Math.min(u, 1), 1.5), 5), ray: 4, sw: [0.15, 1], cu: -0.02, line: [3, 9], wing: 34, shut: [5, 30, 6.5] },
    // аниме: толстая чёрная линия-«веко» и три больших пёрышка в уголке, внизу — ещё два
    anime: { top: [[0.3, 18, 6], [0.5, 20, 6.5], [0.68, 24, 7], [0.84, 40, 14], [0.98, 54, 15.5], [1.12, 44, 13]], sw: [0.3, 0.75], cu: 0.12, line: [8, 17], wing: 26,
      low: [[0.8, 22, 9], [0.96, 27, 10]], shut: [3, 34, 10] },
    // цветные: переливаются от розового к сиреневому и голубому
    color: { top: lrow(11, 0.03, 1, (u) => 22 + 22 * u, 6.2), sw: [0.1, 0.5], cu: 0.12, line: [3, 6], cols: RAINBOW, shut: [5, 24, 6, RAINBOW] },
    // крупные стразы в ряд по линии ресниц
    gems: { top: lrow(10, 0.04, 1, (u) => 20 + 16 * u, 5), sw: [0.1, 0.5], cu: 0.1, line: [3, 6.5], gems: [0.1, 0.28, 0.46, 0.64, 0.82, 1], shut: [4, 22, 5.5] },
    // золотые звёздочки на кончиках
    stars: { top: lrow(9, 0.04, 1, (u) => 24 + 22 * u, 5.2), sw: [0.1, 0.5], cu: 0.12, line: [3, 6.5], stars: [1, 3, 5, 7, 8], shut: [4, 24, 5.5] },
  };
  const colAt = (cols, u) => { const p = Math.min(Math.max(u, 0), 1) * (cols.length - 1), i = Math.min(cols.length - 2, Math.floor(p)); return mix(cols[i], cols[i + 1], p - i); };
  const GEMS = [["#FFD6EC", "#FF6FB5"], ["#DDF6FF", "#3FB8EA"], ["#FFFFFF", "#9AA9FF"]];
  // side 1 — левый на картинке глаз (наружный уголок слева); lowH — насколько поднято нижнее веко (улыбка глазами):
  // нижние реснички садятся на его край. Возвращает [верхние, нижние]
  function lashSet(cx, cy, side, r, X, col, lowH) {
    const c = col || "#1E1418", sd = side > 0 ? 1 : -1, cl = (u) => Math.min(Math.max(u, 0), 1);
    const aIn = (sd > 0 ? 322 : 218) * Math.PI / 180, aOut = (sd > 0 ? 186 : 354) * Math.PI / 180, at = (u) => aIn + (aOut - aIn) * Math.min(u, 1);
    const ox = -sd * 0.93, oy = -0.36, th = (u) => X.line ? X.line[0] + (X.line[1] - X.line[0]) * Math.pow(cl(u), 1.3) : 0;
    const corner = [cx + (r - 2) * Math.cos(aOut), cy + (r - 2) * Math.sin(aOut)], wl = Math.hypot(1, 0.42), wx = -sd / wl, wy = -0.42 / wl;
    const unit = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
    const rootAt = (u) => {   // корень реснички и куда она растёт без увода; за уголком — по «хвостику»
      if (u <= 1 || !X.wing) { const t = at(u); return [[cx + (r - 2) * Math.cos(t), cy + (r - 2) * Math.sin(t)], [Math.cos(t), Math.sin(t)]]; }
      const k = Math.min(1, (u - 1) / 0.14);
      return [[corner[0] + wx * X.wing * k, corner[1] + wy * X.wing * k + 2], unit(Math.cos(aOut) + wx, Math.sin(aOut) + wy - 1)];
    };
    let top = "", low = "";
    if (X.line) {   // линия ресниц: к наружному уголку толще
      const a = [], b = [];
      for (let k = 0; k <= 30; k++) {
        const u = k / 30, t = at(u), w = th(u);
        a.push([cx + (r - 7) * Math.cos(t), cy + (r - 7) * Math.sin(t)]); b.push([cx + (r + w) * Math.cos(t), cy + (r + w) * Math.sin(t)]);
      }
      top += `<path d="M ${a.concat(b.reverse()).map((p) => f1(p[0]) + "," + f1(p[1])).join(" L ")} Z" fill="${c}"/>`;
      if (X.wing) {   // «хвостик» кисточкой: от линии через уголок к виску
        const t0 = at(0.78), r0 = r + th(0.78) / 2 - 3, rc = r + th(1) / 2 - 3;
        const s0 = [cx + r0 * Math.cos(t0), cy + r0 * Math.sin(t0)], cc = [cx + rc * Math.cos(aOut), cy + rc * Math.sin(aOut)];
        top += taper(bez(s0, cc, [corner[0] + wx * X.wing * 1.2, corner[1] + wy * X.wing * 1.2], 14), th(0.78) + 7, 1.2, c);
      }
    }
    X.top.forEach(([u, L0, w0], i) => {
      const ray = X.ray && i % X.ray === X.ray - 1, L = ray ? L0 * 1.5 : L0, w = ray ? w0 * 1.45 : w0;
      const [root, [nx, ny]] = rootAt(u), b = X.sw[0] + (X.sw[1] - X.sw[0]) * cl(u);
      const [dx, dy] = unit(nx * (1 - b) + ox * b, ny * (1 - b) + oy * b);
      const pts = bez(root, [root[0] + nx * L * 0.5, root[1] + ny * L * 0.5], [root[0] + dx * L, root[1] + dy * L - L * (X.cu == null ? 0.1 : X.cu)], 10);
      top += taper(pts, w, X.tw == null ? 0.8 : X.tw, X.cols ? colAt(X.cols, u) : c);
      if (X.gloss) top += `<g opacity="0.6">${taper(pts.slice(2, 8), w * 0.22, 0.5, "#FFFFFF")}</g>`;   // блик на мокром пучке
      if (X.stars && X.stars.includes(i)) {   // золотая звёздочка на кончике
        const e = pts[pts.length - 1], R = 9 + 5 * cl(u);
        top += `<path d="${star5D(e[0], e[1] - 2, R, R * 0.46)}" fill="#FFD34D" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
      }
    });
    if (X.gems) {   // стразы по линии ресниц: розовый, голубой, белый
      X.gems.forEach((u, k) => {
        const t = at(u), x = cx + (r + 2) * Math.cos(t), y = cy + (r + 2) * Math.sin(t), [f, e] = GEMS[k % 3], sc = 0.6 + 0.16 * u;
        top += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${sc.toFixed(2)})">${P("M 0,-16 L 14,-4 L 0,16 L -14,-4 Z", f, OL, 4)}${P("M -14,-4 L 14,-4 M -6,-4 L 0,16 L 6,-4", "none", e, 3)}</g>`;
      });
      const t = at(1);
      top += star4(cx + (r + 30) * Math.cos(t), cy + (r + 30) * Math.sin(t) - 18, 10, "#FFFFFF", `stroke="${OL}" stroke-width="2.2"`);
    }
    if (X.low) {   // нижние: вниз и чуть наружу; если Клава улыбается глазами — от края поднятого нижнего века
      const rho = r * 1.75, cc = cy + r - 2 * (lowH || 0) * r + rho;
      for (const [u, L, w] of X.low) {
        const t = (sd > 0 ? 90 + 85 * u : 90 - 85 * u) * Math.PI / 180, rx = Math.cos(t), ry = Math.sin(t);
        let root = [cx + (r + 1) * rx, cy + (r + 1) * ry];
        if (lowH) { const yl = cc - Math.sqrt(Math.max(0, rho * rho - (root[0] - cx) ** 2)) + 3; if (yl < root[1]) root = [root[0], yl]; }
        low += taper(bez(root, [root[0] + rx * L * 0.5, root[1] + ry * L * 0.5], [root[0] + (rx * 0.8 - sd * 0.25) * L, root[1] + ry * 0.85 * L], 8), w, 0.7, X.cols ? colAt(X.cols, 1) : c);
      }
    }
    return [top, low];
  }

  // ---------- брови из бьюти-процедур ----------
  // c — ось от головки (у переносицы) через изгиб к хвостику, w — толщина [у головки, в середине, у хвостика];
  // head — головка прозрачнее (мягкий переход), kink — излом вместо дуги. Рисуем левую на картинке, правую — зеркально
  const BROW_X = {
    soft: { c: [[350, 347], [292, 303], [226, 338]], w: [15, 14, 4.5] },
    straight: { c: [[352, 345], [290, 325], [228, 337]], w: [17, 16, 8] },
    thin: { c: [[350, 341], [294, 293], [232, 331]], w: [7.5, 6.5, 2.6] },
    arch: { c: [[352, 349], [270, 300], [228, 326]], w: [16, 12.5, 4], kink: 1 },
    bold: { c: [[353, 351], [290, 306], [222, 341]], w: [25, 21, 8], head: 0.75 },
    ombre: { c: [[352, 348], [290, 305], [224, 339]], w: [20, 18, 6], ombre: 1, shine: 1 },
    gems: { c: [[350, 347], [292, 303], [226, 338]], w: [15, 14, 4.5], gems: 1 },
    stars: { c: [[350, 347], [292, 303], [226, 338]], w: [16, 15, 5], stars: 1 },
  };
  function browX(B, c, mir) {
    const X = (x) => mir ? 784 - x : x, [h, m, t] = B.c;
    const pts = B.kink ? bez(h, [(h[0] + m[0]) / 2 + 6, (h[1] + m[1]) / 2 + 4], m, 12).concat(bez(m, [m[0] - 22, m[1] + 4], t, 7).slice(1)) : bez(h, m, t, 22);
    const n = pts.length, [w0, w1, w2] = B.w;
    const hw = (i) => { const u = i / (n - 1); return (u < 0.5 ? w0 + (w1 - w0) * u * 2 : w1 + (w2 - w1) * (u - 0.5) * 2) / 2; };
    const A = [], Bq = [], N = [];
    for (let i = 0; i < n; i++) {
      const [xa, ya] = pts[Math.max(i - 1, 0)], [xb, yb] = pts[Math.min(i + 1, n - 1)], l = Math.hypot(xb - xa, yb - ya) || 1;
      const nx = -(yb - ya) / l, ny = (xb - xa) / l, r = hw(i);
      N.push([nx, ny, (xb - xa) / l, (yb - ya) / l]);
      A.push([pts[i][0] + nx * r, pts[i][1] + ny * r]); Bq.push([pts[i][0] - nx * r, pts[i][1] - ny * r]);   // A — верхний край
    }
    const [nx, ny, tx, ty] = N[0], cap = [];   // круглая головка
    for (let k = 1; k < 8; k++) { const a = Math.PI * k / 8; cap.push([pts[0][0] - nx * Math.cos(a) * w0 / 2 - tx * Math.sin(a) * w0 / 2, pts[0][1] - ny * Math.cos(a) * w0 / 2 - ty * Math.sin(a) * w0 / 2]); }
    const d = "M " + A.concat(Bq.slice().reverse(), cap).map(([x, y]) => f1(X(x)) + "," + f1(y)).join(" L ") + " Z";
    let fill = c, g = "";
    if (B.head || B.ombre) {   // головка светлее, к хвостику — насыщенный цвет; омбре — от светлой головки к тёмному хвостику
      const id = "bw" + (++gid), lt = (k) => mix(c, "#EBC3A8", k);
      g += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${X(h[0])}" y1="0" x2="${X(t[0])}" y2="0">`
        + (B.ombre ? `<stop offset="0" stop-color="${lt(0.68)}"/><stop offset="0.45" stop-color="${lt(0.3)}"/><stop offset="1" stop-color="${shade(c, -0.15)}"/>`
          : `<stop offset="0" stop-color="${c}" stop-opacity="${B.head}"/><stop offset="0.6" stop-color="${c}"/><stop offset="1" stop-color="${c}"/>`) + `</linearGradient>`;
      fill = `url(#${id})`;
    }
    g += `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="1.2" stroke-linejoin="round"/>`;
    const on = (i, off) => [X(A[i][0] + N[i][0] * off), A[i][1] + N[i][1] * off];   // точка над верхним краем
    if (B.shine) g += `<path d="M ${A.slice(5, 17).map(([x, y]) => f1(X(x)) + "," + f1(y + 2.5)).join(" L ")}" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity="0.45"/>`;
    if (B.gems) {   // стразы над хвостиком
      for (const [i, s] of [[Math.round(n * 0.58), 0.36], [Math.round(n * 0.74), 0.42], [Math.round(n * 0.88), 0.34]]) {
        const [x, y] = on(i, 11);
        g += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${P("M 0,-16 L 14,-4 L 0,16 L -14,-4 Z", "#E6F8FF", OL, 5)}${P("M -14,-4 L 14,-4 M -6,-4 L 0,16 L 6,-4", "none", "#8FD3F0", 3.5)}</g>`;
      }
      const [x, y] = on(n - 1, 18); g += star4(x, y, 8, "#FFFFFF", `stroke="${OL}" stroke-width="2.2"`);
    }
    if (B.stars) {   // золотая пыльца по брови и звёздочка на хвостике
      let s = 5;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let k = 0; k < 16; k++) {
        const i = Math.floor(rnd() * (n - 2)) + 1, v = (rnd() - 0.5) * hw(i) * 1.3;
        g += C(f1(X(pts[i][0] + N[i][0] * v)), f1(pts[i][1] + N[i][1] * v), f1(1.3 + rnd() * 1.6), rnd() < 0.5 ? "#FFD56B" : "#FFFFFF", "none", 0);
      }
      const [x, y] = on(n - 1, 6); g += star4(x + (mir ? 8 : -8), y, 10, "#FFE9A8", `stroke="${OL}" stroke-width="2.6"`);
    }
    return g;
  }
  // одна бровь: из бьюти-процедур, «пушистые» и «лисьи» из голосования 20 серии или своя (у «чучела» — густая, неровная)
  function browOne(shape, col, neat, mir) {
    if (window.KlavaFace && KlavaFace.browOf(shape)) return KlavaFace.brow(shape, col, mir);
    if (shape === "fluffy" || shape === "fox") return browsShaped(shape, col, mir);
    if (BROW_X[shape]) return browX(BROW_X[shape], col || "#5C3B2A", mir);
    if (!neat) {
      const c = col || "#4A2E22";
      return mir ? P("M 432,342 Q 499,312 562,352", "none", c, 25) + P("M 548,334 L 560,318", "none", c, 7)
        : P("M 222,352 Q 285,312 352,342", "none", c, 30) + P("M 236,338 L 228,322", "none", c, 7) + P("M 300,322 L 296,306", "none", c, 6);
    }
    return P(mir ? "M 434,338 Q 499,318 558,350" : "M 226,350 Q 285,318 350,338", "none", col || "#5C3B2A", 17);
  }

  // ---------- рот и губы ----------
  // Позы рта для мимики: середина y, уголки ±w, lift — насколько уголки выше середины (улыбка; минус — грусть),
  // skew — перекос (ухмылка), oU и oD — раскрытие вверх и вниз, p — форма (0.5 — круглое «о»), k — губы толще или тоньше
  const POSE = {
    smile: { w: 92, y: 628, lift: 18, oU: 3, oD: 21, p: 0.9 },
    laugh: { w: 98, y: 630, lift: 24, oU: 4, oD: 58, p: 0.72 },
    o: { w: 32, y: 646, oU: 24, oD: 22, p: 0.5, k: 0.75, ring: 1 },
    kiss: { w: 22, y: 642, oU: 4, oD: 3, p: 0.5, k: 1.3, ring: 1 },
    smirk: { w: 80, y: 630, lift: 8, skew: 12 },
    hmm: { w: 42, y: 640, lift: -1, skew: 4, dx: 18, k: 0.8 },
    sad: { w: 60, y: 648, lift: -15, k: 0.9 },
    shy: { w: 50, y: 636, lift: 9, k: 0.85 },
    // уход (16.12): приоткрыт от голода, ровная линия (устала), зевок, сонный приоткрытый рот
    want: { w: 30, y: 646, oU: 9, oD: 12, p: 0.5, k: 0.75, ring: 1 },
    flat: { w: 46, y: 642, lift: -4, k: 0.8 },
    yawn: { w: 38, y: 652, oU: 30, oD: 44, p: 0.55, k: 0.8, ring: 1 },
    doze: { w: 20, y: 650, oU: 6, oD: 9, p: 0.5, k: 0.7, ring: 1 },
  };
  // формы губ: up — верхняя губа у «лука Купидона», pk — высота его пиков, tp — где пики, low — нижняя губа (lowP — круглее),
  // wk — шире или уже, col — свой цвет (помада из «Макияжа» перекрашивает любую форму), fx — «вау»-эффект
  const LIP_X = {
    paint: { up: 11, pk: 6, low: 17, col: "#FF9EBB" },   // помада без формы губ
    natural: { up: 10, pk: 6, low: 15, col: "#EE95A6" },
    full: { up: 15, pk: 7, low: 23, col: "#EA8299" },
    bow: { wk: 0.8, up: 13, pk: 10, tp: 0.26, low: 18, col: "#F2879F" },
    slim: { wk: 1.06, up: 7, pk: 4, low: 11, col: "#E48C99" },
    pout: { up: 10, pk: 6, low: 25, lowP: 0.5, col: "#EC889B" },
    glossy: { up: 14, pk: 7, low: 21, col: "#FF7FA8", fx: "glossy" },
    heart: { wk: 0.9, up: 15, pk: 12, tp: 0.3, low: 20, lowP: 0.42, col: "#FF5C8D", fx: "heart" },
    ombre: { up: 13, pk: 6, low: 20, col: "#FF4F7E", fx: "ombre" },
    glitter: { up: 13, pk: 7, low: 20, col: "#E5507B", fx: "glitter" },
    pearl: { up: 13, pk: 7, low: 20, col: "#F7A8C8", fx: "pearl" },
  };
  // ---------- зубы из бьюти-процедур (обновление 12.12) ----------
  // Вариант заменяет свои зубы во всех позах рта, где их видно; уровень зубов и щербинка тогда не рисуются — зубы новые и ровные.
  // Зубы стоят в пикселях от середины рта, а не в долях его ширины: в узком рту («о», поцелуй) они чуть уже и видно только передние.
  // up — ширина верхних зубов от середины к уголку, len — их длина (доля обычной; у вампира третий — клык), tint — перелив
  // у края зуба, ln — тонкая линия между зубами, lo — нижний ряд виден и в улыбке, grin — улыбка раскрыта чуть шире (на сколько px),
  // spark — искорки у уголка рта, shine — перламутровые блики на передних зубах, braces — брекеты, fang — клыки
  const TEETH_X = {
    pearl: { up: [20, 17, 16, 14, 13, 13, 13], len: [1.15, 1.05, 1.1, 0.95, 0.88, 0.82, 0.78], tint: "#F5D3EA", ln: "#E3C3D9", canine: 1, spark: 1, grin: 6, shine: 1 },
    veneers: { up: [21, 18, 16, 15, 14, 13, 13], len: [1, 0.97, 0.95, 0.92, 0.88, 0.85, 0.82], tint: "#D6E8FC", ln: "#C2D5EA", lo: 1, grin: 6, spark: 2 },
    braces: { up: [19, 16, 15, 14, 13, 13, 13], len: [1, 0.93, 0.95, 0.88, 0.82, 0.78, 0.74], tint: "#F0E3EA", ln: "#D7C5CF", braces: 1, grin: 3 },
    vamp: { up: [18, 15, 16, 14, 13, 13, 13], len: [0.68, 0.64, 1, 0.62, 0.6, 0.58, 0.56], tint: "#EBDDE7", ln: "#D2BFCA", fang: 1, grin: 6 },
  };
  const BRACE_C = ["#FF6FAE", "#3FCBA4", "#A07CFF", "#FFBE2E", "#52AEFF"];   // цветные резиночки на брекетах
  const teethOf = (tk) => (tk && Object.prototype.hasOwnProperty.call(TEETH_X, tk) ? TEETH_X[tk] : null);
  // зубы-вариант в раскрытом рту (рисуются внутри обрезки по рту, поэтому за губы не вылезают).
  // c — мерки позы: X0 — середина, w — полширины рта, uY(x) и dY(x) — верхний и нижний край рта, h — обычная длина верхних зубов,
  // low — длина нижних (0 — нижнего ряда не видно), sc — зубы уже в узком рту
  function teethIn(X, c) {
    const { X0, w, uY, dY, h, low, sc } = c, k = ++gid, gU = "tu" + k, gD = "td" + k, f = (n) => f1(n);
    const Hl = (x) => dY(x) - uY(x);   // насколько раскрыт рот в этом месте
    const st = `stroke="${X.ln}" stroke-width="2" stroke-linejoin="round"`;
    // перелив: верх зуба белый, к краю — лёгкий оттенок (у нижних зубов — наоборот)
    let s = `<linearGradient id="${gU}" x1="0" y1="0" x2="0" y2="1"><stop offset="0.5" stop-color="#FFFFFF"/><stop offset="1" stop-color="${X.tint}"/></linearGradient>`
      + `<linearGradient id="${gD}" x1="0" y1="1" x2="0" y2="0"><stop offset="0.45" stop-color="#FFFFFF"/><stop offset="1" stop-color="${X.tint}"/></linearGradient>`;
    // края зубов от середины к уголку: [от, до, номер]; зубы за уголком рта не нужны
    const row = (ws) => { const r = []; let e = 0; for (let i = 0; i < ws.length && e < w + 2; i++) { r.push([e, e + ws[i] * sc, i]); e += ws[i] * sc; } return r; };
    // нижний ряд — только передние зубы: по крутым бокам открытого рта (когда смеётся) зубы торчали бы «пилой»;
    // в круглом рту («о», поцелуй) так же и верхний (upW), клыки вампира — всегда
    const UP = row(X.up).filter(([a, b, i]) => (X.fang && i === 2) || (a + b) / 2 < w * (c.upW || 2)), DN = row([13, 12, 12, 12, 11, 11, 11, 11]).filter(([a, b]) => (a + b) / 2 < w * (c.loW || 0.85));
    const both = (r) => { const o = []; for (const [a, b, i] of r.slice().reverse()) { o.push([X0 - b, X0 - a, i]); o.push([X0 + a, X0 + b, i]); } return o; };   // от уголков к середине: передние зубы поверх
    // верхний зуб от xa до xb: свисает от края рта на la (слева) и lb (справа), углы скруглены; tip — кончик клыка острее
    const upD = (xa, xb, la, lb, tip) => {
      const ya = uY(xa) + la, yb = uY(xb) + lb, top = Math.min(uY(xa), uY(xb)) - 14, xm = (xa + xb) / 2, ym = uY(xm) + (la + lb) / 2;
      const r = Math.min(4.5, (xb - xa) * 0.3, Math.min(la, lb) * 0.45);
      return tip
        ? `M ${f(xa)},${f(top)} L ${f(xa)},${f(ya - r)} Q ${f(xa)},${f(ya)} ${f(xa + r)},${f(ya + 0.5)} L ${f(xm)},${f(ym + tip)} L ${f(xb - r)},${f(yb + 0.5)} Q ${f(xb)},${f(yb)} ${f(xb)},${f(yb - r)} L ${f(xb)},${f(top)} Z`
        : `M ${f(xa)},${f(top)} L ${f(xa)},${f(ya - r)} Q ${f(xa)},${f(ya)} ${f(xa + r)},${f(ya)} Q ${f(xm)},${f(ym + 1.4)} ${f(xb - r)},${f(yb)} Q ${f(xb)},${f(yb)} ${f(xb)},${f(yb - r)} L ${f(xb)},${f(top)} Z`;
    };
    // длина нижних и верхних зубов в этом месте: оба ряда помещаются в рот, между ними тонкая тёмная щёлочка
    const loL = (x) => (low ? Math.min(low, Hl(x) * 0.36) : 0);
    const upL = (x, i) => { const L0 = h * (X.len[i] || 0.7); return low ? Math.min(L0, Hl(x) * 0.58) : L0; };
    // нижний зуб стоит поперёк нижнего края рта (на крутом краю, когда смеётся, — с наклоном), верх скруглён
    const dnAt = (xa, xb) => { const xm = (xa + xb) / 2; return [xm, dY(xm), Math.atan2(dY(xb) - dY(xa), xb - xa) * 180 / Math.PI]; };
    const dnD = (xa, xb) => {
      const [xm, y, ang] = dnAt(xa, xb), L = loL(xm), hw = (xb - xa) / 2, r = Math.min(4, hw * 0.6, L * 0.45);
      return `<path d="M ${f(-hw)},14 L ${f(-hw)},${f(r - L)} Q ${f(-hw)},${f(-L)} ${f(r - hw)},${f(-L)} Q 0,${f(-L - 1.2)} ${f(hw - r)},${f(-L)} Q ${f(hw)},${f(-L)} ${f(hw)},${f(r - L)} L ${f(hw)},14 Z" `
        + `transform="translate(${f(xm)} ${f(y)}) rotate(${ang.toFixed(1)})" fill="url(#${gD})" ${st}/>`;
    };
    if (low) for (const [xa, xb] of both(DN)) s += dnD(xa, xb);
    const fangs = [];
    for (const [xa, xb, i] of both(UP)) {
      if (X.fang && i === 2) { fangs.push([xa, xb]); continue; }
      s += `<path d="${upD(xa, xb, upL(xa, i), upL(xb, i), X.canine && i === 2 ? 3.2 : 0)}" fill="url(#${gU})" ${st}/>`;
      if (X.shine && i <= 1) {   // блик-перламутр на четырёх передних зубах (на коротких — не помещается)
        const L = Math.min(upL(xa, i), upL(xb, i)), x = xa + (xb - xa) * 0.3, y = uY(x) + L * 0.6;
        if (L > 7) s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(1.7 * sc)}" ry="${f(Math.min(3.4 * sc, L * 0.2))}" fill="#FFFFFF" opacity="0.95"/>`;
      }
    }
    // клыки вампира: шире у десны, длинные и острые; в узком рту — ближе к середине, чтобы их было видно
    for (const [xa0, xb0] of fangs) {
      const side = xa0 < X0 ? -1 : 1, d = Math.min(Math.abs((xa0 + xb0) / 2 - X0), w * 0.55), hw = (xb0 - xa0) / 2 + 1.5 * sc;
      const xm = X0 + side * d, xa = xm - hw, xb = xm + hw, len = Math.max(4, Math.min(h * 1.75, Hl(xm) - 2.5));
      const yt = uY(xm) + len, top = Math.min(uY(xa), uY(xb)) - 14, ya = uY(xa) + len * 0.3, yb = uY(xb) + len * 0.3;
      s += `<path d="M ${f(xa)},${f(top)} L ${f(xa)},${f(ya)} Q ${f(xa + hw * 0.15)},${f(yt - len * 0.22)} ${f(xm)},${f(yt)} Q ${f(xb - hw * 0.15)},${f(yt - len * 0.22)} ${f(xb)},${f(yb)} L ${f(xb)},${f(top)} Z" fill="url(#${gU})" ${st}/>`;
      if (len > 12) c.tip = [xm, yt];   // кончик клыка (последний — правый): на нём искорка
    }
    // брекеты: на каждом зубе замочек с цветной резиночкой, через все — дуга; в нижнем ряду (когда смеётся) — тоже
    if (X.braces) {
      // at(xa, xb, i) → [x, y, наклон] середины зуба: там замочек
      const brace = (list, at, bw, sh) => {
        let locks = "", wire = [];
        list.filter(([xa, xb]) => Math.abs((xa + xb) / 2 - X0) < w * 0.8).sort((p, q) => p[0] - q[0]).forEach(([xa, xb, i]) => {
          const [x, y, ang] = at(xa, xb, i), b = Math.min(bw, (xb - xa) * 0.5), cc = BRACE_C[(i + (x < X0 ? 0 : 2)) % BRACE_C.length];
          if (Hl(x) < b * 1.6) return;
          wire.push([x, y]);
          const lock = `<rect x="${f(-b / 2 - 2)}" y="${f(-b / 2 - 2)}" width="${f(b + 4)}" height="${f(b + 4)}" rx="${f(b * 0.45)}" fill="${cc}" stroke="${shade(cc, -0.35)}" stroke-width="1.4"/>`
            + `<rect x="${f(-b / 2)}" y="${f(-b / 2)}" width="${f(b)}" height="${f(b)}" rx="1.6" fill="#EEF2F6" stroke="#8E99A6" stroke-width="1.2"/>`;
          locks += `<g transform="translate(${f(x)} ${f(y)})${Math.abs(ang) > 2 ? ` rotate(${ang.toFixed(1)})` : ""}">${lock}</g>`;
        });
        if (wire.length < 2) return locks;
        const wd = smoothOpen([[wire[0][0] - 8, wire[0][1] + sh], ...wire, [wire[wire.length - 1][0] + 8, wire[wire.length - 1][1] + sh]]);
        return locks + P(wd, "none", "#7F8B98", 3.2) + P(wd, "none", "#E4E9EE", 1.3, 'transform="translate(0 -0.6)"');
      };
      s += brace(both(UP), (xa, xb, i) => { const x = (xa + xb) / 2; return [x, uY(x) + upL(x, i) * 0.5, 0]; }, 7.5, -1.5);
      if (low >= 8) s += brace(both(DN), (xa, xb) => { const [x, y, ang] = dnAt(xa, xb), r = ang * Math.PI / 180, L = loL(x) / 2; return [x + L * Math.sin(r), y - L * Math.cos(r), ang]; }, 5.5, 1.5);
    }
    return s;
  }
  // клыки вампира в закрытом рту: кончики чуть выглядывают из-под верхней губы (рисуются до верхней губы и линии рта)
  function fangTips(xs, yOf, sc, line) {
    let s = "";
    for (const x of xs) {   // контур только по бокам: верх клыка прячется под линией рта, без «ступенек» над ней
      const y = yOf(x), hw = 6 * sc, len = 15 * sc;
      const d = `M ${f1(x - hw)},${f1(y)} Q ${f1(x - hw * 0.75)},${f1(y + len * 0.5)} ${f1(x)},${f1(y + len)} Q ${f1(x + hw * 0.75)},${f1(y + len * 0.5)} ${f1(x + hw)},${f1(y)}`;
      s += `<path d="${d} L ${f1(x + hw)},${f1(y - 3)} L ${f1(x - hw)},${f1(y - 3)} Z" fill="#FFFFFF"/>` + P(d, "none", line, 3);
    }
    return s;
  }
  // L — форма губ (null — рот линией, как раньше), col — помада, ink — контур тёмный, как у всего лица; tk — зубы из бьюти-процедур
  function mouthPose(pose, lv, gap, L, col, gloss, ink, tk) {
    const Q = POSE[pose] || POSE.smile, N = 24, k = Q.k || 1, TX = teethOf(tk);
    const w = Q.w * (L && L.wk ? 1 + (L.wk - 1) * (Q.ring ? 0.3 : 1) : 1), X0 = 392 + (Q.dx || 0);
    const lift = Q.lift || 0, skew = Q.skew || 0, oU = Q.oU || 0, oD = (Q.oD || 0) + (TX && TX.grin && pose === "smile" ? TX.grin : 0), pp = Q.p || 0.9, open = oU + oD > 2;
    const T = Array.from({ length: N + 1 }, (_, i) => -1 + 2 * i / N);
    const S = (t) => Q.y - lift * t * t - skew * t, bl = (t) => Math.pow(Math.max(0, 1 - t * t), pp);
    const U = T.map((t) => [X0 + w * t, S(t) - oU * bl(t)]), D = T.map((t) => [X0 + w * t, S(t) + oD * bl(t)]);
    const rev = (a) => a.slice().reverse(), join = (a, b) => smoothOpen(a) + " " + smoothOpen(b).replace(/^M/, "L") + " Z";
    const mouthD = open ? join(U, rev(D)) : "", lineD = smoothOpen(T.map((t) => [X0 + w * t, S(t)]));
    let g = "", upLip = "", fill = "", line = "", lw = 0, base = "", thU = () => 0, thD = () => 0, UO = U, DO = D;
    if (L) {
      const up = L.up * k, pk = (L.pk || 0) * k, tp = L.tp || 0.3, low = L.low * k, lowP = L.lowP || 0.6;
      const e = Q.ring ? Math.min(up, low) * 0.75 : 0;   // круглый рот губы обнимают и по бокам
      thU = (t) => (up + pk * Math.exp(-Math.pow((Math.abs(t) - tp) / 0.2, 2)) * (Q.ring ? 0.5 : 1))
        * (Q.ring ? Math.pow(Math.max(0, 1 - t * t), 0.35) : Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.2)), 0.75));
      thD = (t) => low * Math.pow(Math.max(0, 1 - t * t), Q.ring ? 0.35 : lowP);
      UO = T.map((t, i) => [X0 + (w + e) * t, U[i][1] - thU(t)]); DO = T.map((t, i) => [X0 + (w + e) * t, D[i][1] + thD(t)]);
      base = col || L.col; line = ink ? OL : shade(base, -0.38); lw = ink ? 6 : 4.5;
      const id = "lp" + (++gid), y0 = Math.min(...UO.map((p) => p[1])), y1 = Math.max(...DO.map((p) => p[1])), cy0 = S(0);
      if (L.fx === "ombre") g += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${X0}" cy="${f1(cy0)}" r="${f1(w + 10)}" gradientTransform="translate(0 ${f1(cy0 * 0.58)}) scale(1 0.42)"><stop offset="0" stop-color="${shade(base, -0.12)}"/><stop offset="0.42" stop-color="${base}"/><stop offset="1" stop-color="${mix(base, "#FFE3EA", 0.72)}"/></radialGradient>`;
      else if (L.fx === "pearl" && !col) g += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(X0 - w)}" y1="${f1(y0)}" x2="${f1(X0 + w)}" y2="${f1(y1)}"><stop offset="0" stop-color="#FFB0CF"/><stop offset="0.36" stop-color="#E4C6FF"/><stop offset="0.66" stop-color="#C6EFE4"/><stop offset="1" stop-color="#FFB6D5"/></linearGradient>`;
      else g += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(y0)}" x2="0" y2="${f1(y1)}"><stop offset="0" stop-color="${shade(base, -0.12)}"/><stop offset="0.5" stop-color="${base}"/><stop offset="1" stop-color="${shade(base, -0.16)}"/></linearGradient>`;
      fill = `url(#${id})`;
      upLip = join(UO, rev(U));
      g += `<path d="${join(D, rev(DO))}" fill="${fill}" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round"/>`;   // нижняя губа
    }
    // зубы: до 5 уровня — два передних «лопатками», дальше — ровный ряд (на 10 уровне — белоснежный); зубы из бьюти-процедур — вместо них
    const bucks = lv <= 5 && !TX, tw = gap ? 39 : 43, th0 = lv <= 2 ? 56 : 46, tc = lv <= 2 ? TEETH_Y : TEETH_W;
    const bucksAt = (y, h, sc) => {   // в маленьком рту зубы меньше
      const r = `<rect x="${f1(X0 - 43)}" y="${f1(y)}" width="${tw}" height="${f1(h)}" rx="10" fill="${tc}" stroke="${OL}" stroke-width="6"/>`
        + `<rect x="${f1(X0 + (gap ? 4 : 0))}" y="${f1(y)}" width="${tw}" height="${f1(h)}" rx="10" fill="${tc}" stroke="${OL}" stroke-width="6"/>`;
      return sc < 0.99 ? `<g transform="translate(${f1(X0)} ${f1(y)}) scale(${sc.toFixed(2)}) translate(${f1(-X0)} ${f1(-y)})">${r}</g>` : r;
    }, bsc = Math.min(1, (w + 14) / 86);
    if (TX && !L && pose === "smile") {   // спокойная улыбка без формы губ: розовая нижняя губа и тень, как у своей голливудской улыбки
      const yb = S(0) + oD;
      g += E(X0 + 2, f1(yb + 23), 24, 6, "#E9B497", "none", 0, 'opacity="0.45"') + `<path d="M ${X0 - 44},${f1(yb - 3)} Q ${X0 + 2},${f1(yb + 37)} ${X0 + 46},${f1(yb - 3)} Z" fill="#F3A3AC" opacity="0.9"/>`;
    }
    let tipAt = null;   // кончик клыка вампира (для искорки)
    if (open) {
      const id = "mo" + (++gid), H = oU + oD, yT = Math.min(...U.map((p) => p[1]));
      let s = `<rect x="${f1(X0 - w - 8)}" y="${f1(yT - 8)}" width="${f1(2 * w + 16)}" height="${f1(H + 70)}" fill="${MOUTH}"/>`
        + E(X0, f1(S(0) + oD * 0.86), f1(w * 0.52), f1(H * 0.34), TONGUE, "none", 0);
      if (TX) {   // зубы из бьюти-процедур: нижний ряд виден, когда смеётся (у виниров — и в улыбке)
        const tOf = (x) => Math.max(-1, Math.min(1, (x - X0) / w));
        const tm = { X0, w, uY: (x) => S(tOf(x)) - oU * bl(tOf(x)), dY: (x) => S(tOf(x)) + oD * bl(tOf(x)),
          h: Math.min(16, H * (pose === "laugh" ? 0.3 : pose === "o" ? 0.2 : 0.62)), low: pose === "laugh" ? 10 : TX.lo && pose === "smile" ? 9 : 0,
          loW: pose === "laugh" ? 0.6 : 0.85, upW: Q.ring ? 0.72 : 0, sc: Math.min(1, (w + 24) / 100) };
        s += teethIn(TX, tm); tipAt = tm.tip || null;
      } else if (!bucks) {
        const h = Math.min(16, H * (pose === "laugh" ? 0.3 : pose === "o" ? 0.2 : 0.62)), TB = U.map(([x, y]) => [x, y + h]);
        s += `<path d="${join(U, rev(TB))}" fill="#FFFFFF"/>`;
        for (const t of [-0.62, -0.4, -0.18, 0.18, 0.4, 0.62]) { const x = X0 + w * t, y = S(t) - oU * bl(t); s += P(`M ${f1(x)},${f1(y - 2)} L ${f1(x)},${f1(y + h)}`, "none", lv >= 10 ? "#E5DAE2" : OL, lv >= 10 ? 2.2 : 3.5); }
        if (pose === "laugh") s += `<path d="${join(D.map(([x, y]) => [x, y - 9]), rev(D))}" fill="#FFFFFF"/>`;   // нижние зубы
        if (gap) s += `<rect x="${X0 - 4}" y="${f1(S(0) - oU - 4)}" width="8" height="${f1(h + 4)}" fill="${MOUTH}"/>`;
      } else s += bucksAt(S(0) - oU * bl(0) - 8, th0 * Math.min(1, 0.4 + H / 80), pose === "o" ? 0.6 : bsc);
      g += `<clipPath id="${id}"><path d="${mouthD}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
    } else if (TX && TX.fang) {   // рот закрыт — клыки вампира чуть выглядывают у уголков
      const d = Math.min(40, w * 0.48);
      g += fangTips([X0 - d, X0 + d], (x) => S((x - X0) / w), Math.min(1, (w + 40) / 110), L && !ink ? shade(base, -0.5) : OL);
    } else if (bucks) g += bucksAt(S(0) - 8, th0, bsc);
    if (L) g += `<path d="${upLip}" fill="${fill}" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round"/>`;   // верхняя губа
    if (open) g += `<path d="${mouthD}" fill="none" stroke="${L && !ink ? shade(base, -0.55) : OL}" stroke-width="${L ? (ink ? 6 : 4) : 9}" stroke-linejoin="round"/>`;
    else g += P(lineD, "none", L && !ink ? shade(base, -0.5) : OL, L ? (ink ? 6 : 4.5) : 10);
    if (L) {   // блеск и «вау»-эффекты
      const tL = 0.22, xL = X0 + w * tL, yL = S(tL) + oD * bl(tL) + thD(tL) * 0.42, tU = -0.3, xU = X0 + w * tU, yU = S(tU) - oU * bl(tU) - thU(tU) * 0.5;
      const big = L.fx === "glossy" || L.fx === "pearl";
      if (gloss || big || L.fx === "heart") {
        g += E(f1(xL), f1(yL), f1(Math.max(5, w * (big ? 0.2 : 0.15))), f1(Math.max(2.4, thD(tL) * (big ? 0.24 : 0.17))), "#FFFFFF", "none", 0, `opacity="0.8" transform="rotate(-6 ${f1(xL)} ${f1(yL)})"`)
          + E(f1(xU), f1(yU), f1(Math.max(3, w * 0.07)), 2.2, "#FFFFFF", "none", 0, 'opacity="0.75"');
        if (big) g += E(f1(X0 - w * 0.36), f1(S(-0.36) + oD * bl(-0.36) + thD(-0.36) * 0.5), f1(Math.max(3, w * 0.06)), 2, "#FFFFFF", "none", 0, 'opacity="0.7"');
      }
      if (gloss || L.fx === "glossy") g += sparkle(+f1(xL + w * 0.2 + 10), +f1(yL - 10), 8);
      if (L.fx === "glitter") {   // блёстки на губах
        const id = "lg" + (++gid);
        let s = 9, dots = "";
        const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
        for (let i = 0; i < 46; i++) dots += C(f1(X0 - w + rnd() * 2 * w), f1(Math.min(...UO.map((p) => p[1])) + rnd() * (Math.max(...DO.map((p) => p[1])) - Math.min(...UO.map((p) => p[1])))), f1(1.3 + rnd() * 1.9), rnd() < 0.55 ? "#FFD56B" : "#FFFFFF", "none", 0);
        g += `<clipPath id="${id}"><path d="${upLip}"/><path d="${join(D, rev(DO))}"/></clipPath><g clip-path="url(#${id})">${dots}</g>`;
      }
      if (L.fx === "pearl") g += C(f1(xL - 6), f1(yL - 1), 3, "#FFFFFF", "none", 0) + star4(X0 + w + 14, S(1) - 12, 8, "#FFFFFF", `stroke="${OL}" stroke-width="2.2"`);
      if (L.fx === "heart") g += `<path d="${heartD(X0 + w + 16, S(1) - 10, 8)}" fill="#FF5C93" stroke="${OL}" stroke-width="2.6"/>`;
    }
    if (pose === "smile" && (TX ? TX.spark : lv >= 10)) {   // фирменная искорка голливудской улыбки; у виниров — ещё одна
      g += sparkle(+f1(X0 + w + 20), +f1(S(1) - 6), 18);
      if (TX && TX.spark > 1) g += star4(X0 - w - 16, S(-1) - 16, 10, "#FFFFFF", `stroke="${OL}" stroke-width="3.5"`);
    }
    // клык блеснул (искорка рядом с кончиком); у блеска для губ своя искорка на том же месте — тогда без неё
    if (tipAt && (pose === "smile" || pose === "laugh") && !(L && (gloss || L.fx === "glossy"))) g += star4(tipAt[0] + 10, tipAt[1] - 5, 6, "#FFFFFF", `stroke="${OL}" stroke-width="2"`);
    return g;
  }
  // рот по выражению лица: спокойный — как раньше (по уровню зубов, помада поверх), остальные — позы с губами
  function mouthArt(o, m, pose) {
    const KF = window.KlavaFace;
    if (KF && KF.lipOf(o.lipShape)) {   // губы с картинок автора: картинка во всех спокойных позах, а смех, «о» и зевок — рисунком той же толщины и цвета
      const P = KF.lipOf(o.lipShape), t = teethOf(o.teethShape) ? o.teethShape : "";
      if (!KF.lipSoft(pose)) return mouthPose(pose, o.teethLv || 0, o.gap, KF.lipPose(o.lipShape), m.lips || null, m.gloss, false, t);
      return KF.lips(o.lipShape, m.lips, m.gloss, pose) + (pose === "rest" && t && TEETH_X[t].fang && !P.t ? fangTips([392 - P.w * 0.2, 392 + P.w * 0.2], () => 636, 0.9, "#4A1B24") : "");
    }
    const L = LIP_X[o.lipShape] && o.lipShape !== "paint" ? LIP_X[o.lipShape] : null, lv = o.teethLv || 0;
    const tk = teethOf(o.teethShape) ? o.teethShape : "";   // зубы из бьюти-процедур рисуются только в позах (и в спокойной улыбке)
    if (pose === "rest" && !L && !tk) return mouth(lv, o.gap, null) + (m.lips || m.gloss ? lips(lv, m.lips, m.gloss) : "");
    const Lp = L || (m.lips ? LIP_X.paint : m.gloss || pose === "kiss" ? LIP_X.natural : null);
    const ink = !L && !m.lips && !m.gloss;   // без формы губ и помады — контур тёмный, как у всего лица
    return mouthPose(pose === "rest" ? "smile" : pose, lv, o.gap, Lp, m.lips || (ink && pose === "kiss" ? "#F49AAE" : null), m.gloss, ink, tk);
  }

  // ---------- причёски из бьюти-процедур ----------
  // back — за головой и телом; over — поверх плеч (после одежды, до шеи, как длинные волосы); front — поверх лица;
  // long — волосы ниже плеч (шея с открытыми плечами тянется до них); view — со спины (поворот на 360° и 3D-игра)
  // прядь с контуром: сужается от w0 к w1
  const lockS = (pts, w0, w1, c) => taper(pts, w0 + 10, w1 + 5, OL) + taper(pts, w0, w1, c);
  // ось по точкам → точка и направление на доле пути t
  function along(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1];
    return { tot, at(t) {
      const want = t * tot; let i = 1; while (i < L.length - 1 && L[i] < want) i++;
      const u = (want - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = pts[i - 1], b = pts[i];
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
    } };
  }
  // цветочки для причёсок: ромашка, розочка, незабудка, листик
  const daisy = (x, y, s) => { let g = ""; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g += E(f1(x + Math.cos(a) * s * 0.62), f1(y + Math.sin(a) * s * 0.62), f1(s * 0.42), f1(s * 0.24), "#FFFFFF", OL, 3, `transform="rotate(${f1(a * 180 / Math.PI)} ${f1(x + Math.cos(a) * s * 0.62)} ${f1(y + Math.sin(a) * s * 0.62)})"`); } return g + C(x, y, f1(s * 0.34), "#FFD166", OL, 3); };
  const rosette = (x, y, s, c) => C(x, y, s, c, OL, 3.5) + P(`M ${f1(x - s * 0.5)},${f1(y)} A ${f1(s * 0.5)} ${f1(s * 0.5)} 0 1 1 ${f1(x + s * 0.2)},${f1(y + s * 0.45)} M ${f1(x - s * 0.15)},${f1(y - s * 0.05)} A ${f1(s * 0.22)} ${f1(s * 0.22)} 0 1 1 ${f1(x + s * 0.12)},${f1(y + s * 0.18)}`, "none", shade(c, -0.3), 3);
  const forget = (x, y, s) => { let g = ""; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g += C(f1(x + Math.cos(a) * s * 0.55), f1(y + Math.sin(a) * s * 0.55), f1(s * 0.45), "#8EC5FF", OL, 2.5); } return g + C(x, y, f1(s * 0.3), "#FFE27A", "none", 0); };
  const leafA = (x, y, s, ang) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})">${P(`M 0,0 Q ${f1(s * 0.5)},${f1(-s * 0.42)} ${f1(s)},0 Q ${f1(s * 0.5)},${f1(s * 0.42)} 0,0 Z`, "#7CC67A", OL, 3)}${P(`M ${f1(s * 0.12)},0 L ${f1(s * 0.8)},0`, "none", "#4E9A55", 2.5)}</g>`;
  // бант из атласной ленты
  function bowR(x, y, s, c) {
    const cd = shade(c, -0.2);
    return `<g transform="translate(${x} ${y}) scale(${s})">`
      + P("M -6,6 L -26,52 L -14,50 L -8,62 Z", cd, OL, 4) + P("M 6,6 L 24,52 L 12,50 L 8,62 Z", cd, OL, 4)
      + P("M 0,0 C -30,-34 -58,-10 -50,10 C -44,26 -20,18 0,0 Z", c, OL, 4) + P("M 0,0 C 30,-34 58,-10 50,10 C 44,26 20,18 0,0 Z", c, OL, 4)
      + P("M -40,0 Q -28,-10 -16,-4 M 40,0 Q 28,-10 16,-4", "none", "#FFFFFF", 4, 'opacity="0.7"') + E(0, 2, 10, 9, cd, OL, 4) + `</g>`;
  }
  // гладкая «шапочка» убранных назад волос (хвост, пучок, хвостики, корона)
  const CAP = "M 110,452 C 98,212 238,64 392,60 C 546,64 686,212 674,452 L 646,452 C 638,318 548,222 392,214 C 236,222 146,318 138,452 Z";
  function capFront(c, d, l, part) {
    let g = P(CAP, c);
    for (const s of ["M 214,282 Q 262,166 380,98", "M 570,282 Q 522,166 404,98", "M 158,392 Q 166,240 290,126", "M 626,392 Q 618,240 494,126"]) g += P(s, "none", d, 6);
    if (part) g += P("M 392,64 L 392,212", "none", d, 7);
    return g + P("M 250,128 Q 318,94 392,90", "none", l, 14) + P("M 450,96 Q 510,108 548,140", "none", l, 10);
  }
  // затылок убранных волос (вид со спины): макушка, пряди к хвосту/пучку
  function capBack(c, d, l, toY) {
    let g = P("M 64,470 C 60,196 216,40 392,40 C 568,40 724,196 720,470 Q 700,600 600,650 Q 392,700 184,650 Q 84,600 64,470 Z", c);
    for (const [qx, ex] of [[250, 300], [534, 484], [150, 220], [634, 564]]) g += P(`M ${ex},640 Q ${qx},420 392,${toY}`, "none", d, 6);
    return g + P("M 240,170 Q 392,100 544,170", "none", l, 14);
  }
  // кудряшки: пухлый контур по точкам (по часовой стрелке), каждая сторона — выпуклая «волна»
  function bumpy(pts, k) {
    let d = `M ${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
      d += ` Q ${f1((p[0] + q[0]) / 2 + dy / len * len * k)},${f1((p[1] + q[1]) / 2 - dx / len * len * k)} ${f1(q[0])},${f1(q[1])}`;
    }
    return d + " Z";
  }
  // длинные прямые волосы за плечами со спины — как у «Длинных»: сплошной занавес
  function longBackView(c, d, l, wavy) {
    let hb = hairLongBack(c, d, l, wavy);
    const zz = "L 640,1110 L 604,1132 L 568,1106 L 532,1136 L 496,1106 L 460,1136 L 424,1106 L 392,1136 L 360,1106 L 324,1136 L 288,1106 L 252,1136 L 216,1106 L 180,1132 L 144,1110";
    hb += `<path d="M 166,760 L 618,760 ${zz} Z" fill="${c}"/>` + P(`M 640,1110 ${zz.slice(11)}`);
    for (const [qx, ex, dy] of [[300, 262, 0], [484, 522, 0], [210, 150, 60], [574, 634, 60], [392, 392, 30]]) hb += P(`M 392,96 Q ${qx},290 ${ex},${1080 - dy}`, "none", d, 6);
    return hb + P("M 250,150 Q 392,96 534,150", "none", l, 16) + P("M 300,210 Q 392,180 484,210", "none", l, 10);
  }

  // два пучка на макушке: закрученные пряди и блик
  const odangoBuns = (c, d, l) => [[196, 40], [588, 40]].map(([x, y]) => C(x, y, 92, c, OL, 9)
    + P(`M ${x - 62},${y - 18} Q ${x - 20},${y - 86} ${x + 46},${y - 50} Q ${x + 84},${y - 10} ${x + 50},${y + 40}`, "none", d, 7)
    + P(`M ${x - 40},${y + 30} Q ${x + 10},${y + 60} ${x + 60},${y + 20}`, "none", d, 6)
    + P(`M ${x - 46},${y - 50} Q ${x - 6},${y - 80} ${x + 30},${y - 70}`, "none", l, 13, 'opacity="0.8"')).join("");
  // венок по дуге над лбом: листья, розочки, ромашки и незабудки; back — со спины (поменьше)
  function flowerWreath(cx, cy, rx, ry, back) {
    const arc = [], n = back ? 8 : 10;
    for (let i = 0; i <= n; i++) { const a = Math.PI * (1.1 + 0.8 * i / n); arc.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    let g = "";
    arc.forEach(([x, y], i) => { g += leafA(x, y, back ? 40 : 46, i * 28 - 160) + leafA(x, y, back ? 34 : 40, i * 28 + 20); });
    arc.forEach(([x, y], i) => { const k = i % 3; g += k === 0 ? rosette(x, y, back ? 26 : 30, i % 2 ? "#FF8FB8" : "#FFB3CF") : k === 1 ? daisy(x, y, back ? 28 : 33) : forget(x, y, back ? 24 : 27); });
    return g;
  }
  // волосы из сериала со спины — как в klavaBackSVG (там нет спины Клавы из сериала: прямые длинные того же цвета)
  const serialBackView = (c, d, l) => `<g transform="translate(392 -14) scale(1.05 1.215) translate(-392 14)">${longBackView(c, d, l, false)}</g>`;

  // >>> причёски с фото: помощники
  // Причёски с фото (12.12) собраны из прядей: прядь — замкнутый контур вдоль плавной оси, к кончику сужается в остриё
  // и может виться волной. Пряди за спиной (back) темнее и дают объём, передние лежат на плечах, «шапочка» сверху прячет их корни.
  // Почти всё рисуется для левой половины и отражается вокруг x = 392.
  const mirP = (pts) => pts.map(([x, y]) => [784 - x, y]);
  const both = (s) => s + MIRROR(s);
  const poly = (pts) => "M " + pts.map((p) => f1(p[0]) + "," + f1(p[1])).join(" L ");
  // плавная линия через точки (Catmull-Rom) → частые точки
  function crPts(pts, k) {
    const out = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, n - 1)];
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t3)));
      }
    }
    out.push(pts[n - 1].slice());
    return out;
  }
  // края пряди: ширина w0 → w1, волна amp × waves (у корня прямо, книзу вьётся), ph — сдвиг волны, tip — доля длины на остриё
  function strandEdges(axis, w0, w1, amp, waves, ph, tip) {
    const ax = along(crPts(axis, 8)), n = 26, A = [], B = [], tk = tip == null ? 0.2 : tip;
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y, a] = ax.at(t), nx = -Math.sin(a), ny = Math.cos(a);
      let w = (w0 + (w1 - w0) * t) / 2;
      if (tk > 0 && t > 1 - tk) w *= Math.sin((1 - t) / tk * Math.PI / 2);
      const s = amp ? amp * Math.sin(2 * Math.PI * waves * t + ph) * Math.min(1, t * 2.2) : 0;
      A.push([x + nx * (s + w), y + ny * (s + w)]); B.push([x + nx * (s - w), y + ny * (s - w)]);
    }
    return [A, B];
  }
  // прядь. o: {w0, w1, amp, waves, ph, tip, fill, sw, line — где прядка внутри (0…1, false — без неё), hi: [от, до] — блик}
  function strand(axis, o, c, d, l) {
    const [A, B] = strandEdges(axis, o.w0, o.w1 == null ? o.w0 * 0.6 : o.w1, o.amp || 0, o.waves || 0, o.ph || 0, o.tip);
    const n = A.length - 1, mix = (k, i) => [A[i][0] * (1 - k) + B[i][0] * k, A[i][1] * (1 - k) + B[i][1] * k];
    const tipOn = o.tip !== 0;
    let g = P(smoothClosed(tipOn ? A.concat(B.slice(0, -1).reverse()) : A.concat(B.slice().reverse())), o.fill || c, OL, o.sw || 7);
    if (o.line !== false) {
      const k = o.line || 0.4, pts = [];
      for (let i = Math.round(n * 0.14); i <= Math.round(n * 0.84); i++) pts.push(mix(k, i));
      g += P(smoothOpen(pts), "none", o.dl || d, 5);
    }
    if (o.hi) {
      const pts = [];
      for (let i = Math.round(n * o.hi[0]); i <= Math.round(n * o.hi[1]); i++) pts.push(mix(o.hk || 0.7, i));
      g += `<g opacity="${o.ho || 0.7}">${taper(pts, o.hw || 13, 3, o.hc || l)}</g>`;
    }
    return g;
  }
  // нижний край чёлки (кончики справа налево): острые прядки, между ними дуги вверх на dip
  function bangPts(tips, dip) {
    const out = [tips[0]];
    for (let i = 1; i < tips.length; i++) {
      const [x0, y0] = tips[i - 1], [x1, y1] = tips[i], cx = (x0 + x1) / 2, cy = Math.min(y0, y1) - dip;
      for (let k = 1; k <= 6; k++) { const u = k / 6, v = 1 - u; out.push([v * v * x0 + 2 * v * u * cx + u * u * x1, v * v * y0 + 2 * v * u * cy + u * u * y1]); }
    }
    return out;
  }
  // линия роста волос (левая половина, снизу к пробору) и кончики чёлок (слева направо)
  const HL_MID = [[150, 500], [146, 430], [156, 366], [182, 304], [222, 254], [276, 219], [336, 201], [392, 196]];
  const HL_SIDE = [[634, 500], [638, 430], [630, 370], [610, 318], [572, 278], [516, 248], [448, 226], [378, 210], [312, 200], [262, 214], [214, 250], [180, 304], [158, 370], [146, 430], [150, 500]];
  const BANG_FULL = [[160, 404], [194, 346], [236, 354], [280, 346], [324, 356], [368, 348], [416, 356], [460, 348], [504, 356], [548, 346], [590, 354], [624, 404]];
  const BANG_WISPY = [[162, 408], [200, 340], [258, 332], [316, 346], [370, 328], [426, 344], [484, 330], [540, 344], [584, 338], [622, 408]];
  // шапочка распущенных волос: макушка, виски, линия роста или чёлка. o: {top, w — край у ушей, yb — низ по бокам (ниже — пряди),
  // vol — пышность, side — боковой пробор, bang — кончики чёлки, dip — просветы в чёлке, part — линия пробора}
  function capHair(c, d, l, o) {
    o = o || {};
    const t = o.top == null ? 6 : o.top, w = o.w == null ? 58 : o.w, yb = o.yb || 500, v = o.vol || 0;
    const outL = [[w, yb], [w - 2 - v * 0.5, 410], [w + 6 - v, 304], [90 - v, t + 190], [134 - v * 0.6, t + 98], [202 - v * 0.3, t + 34], [294, t + 6], [392, t]];
    const out = crPts(outL.concat(mirP(outL.slice(0, -1).reverse())), 6);
    let inner;
    if (o.bang) {
      const tips = o.bang.slice().reverse();
      inner = crPts([[634, yb], [638, 440], tips[0]], 6).slice(0, -1).concat(bangPts(tips, o.dip || 34), crPts([tips[tips.length - 1], [146, 440], [150, yb]], 6).slice(1));
    } else inner = crPts(o.side ? HL_SIDE : mirP(HL_MID).concat(HL_MID.slice(0, -1).reverse()), 6);
    let g = P(poly(out) + " " + poly(inner).replace("M", "L") + " Z", c, "none", 0);
    // прядки от макушки к линии роста
    const px = o.side ? 312 : 392;
    const fan = o.bang ? [[150, 380], [210, 330], [290, 330], [494, 330], [574, 330], [634, 380]] : o.side ? [[160, 420], [216, 300], [470, 240], [560, 280], [626, 400]] : [[156, 420], [196, 300], [262, 236], [522, 236], [588, 300], [628, 420]];
    for (const [x, y] of fan) g += P(`M ${px},${t + 40} Q ${f1(px + (x - px) * 0.75)},${f1(t + 60 + (y - t) * 0.25)} ${x},${y}`, "none", d, 6);
    if (o.bang) {   // прядки чёлки: от просветов вверх
      const tips = o.bang;
      for (let i = 1; i < tips.length - 2; i++) {
        const xv = (tips[i][0] + tips[i + 1][0]) / 2, yv = Math.min(tips[i][1], tips[i + 1][1]) - (o.dip || 34) * 0.5;
        g += P(smoothOpen([[xv, yv - 6], [xv + (392 - xv) * 0.12, yv - 64], [392 + (xv - 392) * 0.55, 186]]), "none", d, 5);
      }
    } else g += P(`M ${px},${t + 30} Q ${px - 4},${f1(t + 110)} ${px},${o.side ? 200 : 196}`, "none", d, 7);   // пробор
    const cut = (pts, y) => { const a = pts.findIndex((p) => p[1] <= y), b = pts.length - 1 - pts.slice().reverse().findIndex((p) => p[1] <= y); return pts.slice(a, b + 1); };
    g += P(poly(cut(out, 440)), "none", OL, SW) + P(poly(cut(inner, 446)), "none", OL, 7);
    return g;
  }
  // блестящее «колечко» на макушке; k — яркость, sx — сдвиг (боковой пробор)
  const shineRing = (l, k, sx) => { const s = sx || 0;
    return P(smoothOpen([[176 + s, 176], [226 + s, 116], [306 + s, 82]]), "none", l, 18, `opacity="${k || 0.8}"`) + P(smoothOpen([[478 + s, 82], [558 + s, 116], [608 + s, 176]]), "none", l, 18, `opacity="${k || 0.8}"`); };
  // «вау»: глянцевые блики и искорки (для причёсок за 💎)
  const wowGloss = (pts) => pts.map(([x, y, s]) => sparkle(x, y, s)).join("");
  // волосы за спиной: широкие пряди от затылка до len, темнее передних
  function backLocks(c, d, l, o) {
    const L = o.len, a = o.amp || 0, wv = o.waves || 0, f = shade(c, -0.1), m = (L + 600) / 2, sp = o.spread || 0;
    const s = strand([[150, 380], [112 - sp, 600], [100 - sp, m], [112 - sp, L]], { w0: 150, w1: 100, amp: a, waves: wv, ph: 0.7, fill: f, line: 0.55 }, c, d, l)
      + strand([[226, 430], [180 - sp * 0.6, 650], [168 - sp * 0.6, m + 20], [182 - sp * 0.6, L + 16]], { w0: 160, w1: 108, amp: a, waves: wv, ph: 2.3, fill: f, line: 0.5 }, c, d, l)
      + strand([[304, 480], [270, 700], [258, m + 30], [268, L - 14]], { w0: 172, w1: 118, amp: a * 0.8, waves: wv, ph: 3.7, fill: f, line: 0.5 }, c, d, l);
    return both(s);
  }
  // резинка на конце косы и кисточка
  function braidEnd(x, y, a, c, d, l, tie) {
    const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), q = (k, s) => [x + dx * k - dy * s, y + dy * k + dx * s];
    let g = "";
    for (const s of [-16, 0, 16]) g += strand([q(0, s * 0.6), q(40, s), q(80, s * 1.6)], { w0: 30, w1: 14, tip: 0.45, line: false }, c, d, l);
    return g + `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a - 90)})">${E(0, 0, 30, 13, tie, OL, 5)}${P("M -18,-4 Q 0,-10 18,-4", "none", "#FFFFFF", 4, 'opacity="0.7"')}</g>`;
  }
  // заколка-«краб» / прямоугольная заколка
  const clip = (x, y, ang, col) => `<g transform="translate(${x} ${y}) rotate(${ang})">${P("M -44,-12 Q -46,0 -44,12 L 44,12 Q 47,0 44,-12 Z", col, OL, 5)}${P("M -34,-2 L 34,-2", "none", shade(col, -0.2), 4)}${P("M -30,-7 L 10,-7", "none", "#FFFFFF", 4, 'opacity="0.8"')}${C(32, -5, 3.5, "#FFFFFF", "none", 0)}</g>`;
  // <<< причёски с фото: помощники

  // ---------------- причёски с фото (12.12, вечер) ----------------
  // Настоящие волосы с картинки, которую прислал автор: вырезаны из неё, почищены и подогнаны под голову Клавы
  // (лицо у Клавы круглее и лоб короче — волосы разведены по ширине её лица, чёлка кончается над бровями,
  // а макушка — в тех же пропорциях, что на картинке: объём сверху, как у волос из сериала; 12.12f).
  // 18.12 — сборка hp5 (рабочие_файлы/glow/refit/hair: cut → build → install): все 12 нарисованы заново на манекене Клавы, спереди и сзади.
  // Слои: "" — волосы спереди, _b — волосы за головой и спиной, _v — вид со спины, _a и _w — резинки и заколки спереди и сзади (их краска не трогает).
  // Картинки серые: светлота — контур, тени и блики, цвет даёт фильтр-градиент (photoDye). Уши Клавы рисуются под волосами: для них в картинке есть окно.
  // box — где картинка лежит в единицах рисунка Клавы (у всех слоёв одинаково); dome — купол головы [верх над лбом, полуширина на y=250]
  // (по нему садятся вещи на голову, headFit)

  const PHOTO = {
    silk: { box: [44.83, 115.41, 675.0, 1312.5], dome: [14, 313] },
    mermaid: { box: [-36.91, 89.92, 847.5, 1355.62], dome: [0, 322] },
    lob: { box: [12.31, 84.65, 759.38, 975.0], dome: [6, 310] },
    softwave: { box: [-14.05, 72.34, 810.94, 1031.25], dome: [12, 315] },
    wavebang: { box: [27.25, 109.26, 729.38, 819.38], dome: [1, 306] },
    volume: { box: [-87.88, 33.67, 941.25, 1096.88], dome: [-3, 319] },
    dollbob: { box: [33.41, 111.02, 717.19, 719.06], dome: [8, 292] },
    twobraids: { box: [54.5, 103.98, 660.94, 1101.56], accb: 1, dome: [4, 310] },
    clipbraids: { box: [26.38, 116.29, 730.31, 998.44], dome: [4, 306] },
    pigties: { box: [51.86, 95.2, 679.69, 762.19], accb: 1, dome: [0, 320] },
    messybun: { box: [66.8, -159.69, 634.69, 997.5], dome: [38, 305] },
    hipony: { box: [105.48, -26.09, 735.0, 1100.62], dome: [22, 303] },
  };
  // Картинки каждой сборки лежат в своей папке (assets/hp3/, assets/hp4/…). Если у игрока ещё открыт старый klava.js, он возьмёт свои
  // старые картинки, а новый — новые, и рамки box с картинками не перепутаются (12.12g — макушка выше у 7 причёсок без чёлки).
  const PHOTO_DIR = "assets/hp5/";
  const newPhoto = (n,s) => !s || s === "_b" || (s === "_v" && n === "softwave");
  function fitPhoto(n,s) {
    if (newPhoto(n,s)) return [-232,-170,1248,n==="softwave"?1329.5:["silk","mermaid"].includes(n)?1571.4:n==="lob"?1432.8:1332];
    const [x,y,w,h]=PHOTO[n].box, k = {silk:1.17,mermaid:1.10,volume:1.04,hipony:1.10,twobraids:1.18,clipbraids:1.16}[n] || 1.14;
    const lift = n==="messybun"?0:Math.min(95,y+145);
    return [392+(x-392)*k,y-lift,w*k,h+lift];
  }
  const photoSrc = (n, s) => `${(newPhoto(n,s) || s === "_v") ? "assets/volume19/" : PHOTO_DIR}hp_${n}${s || ""}.webp`;
  // картинки причёски — в память при первом показе: при перерисовке Клава не мигает без волос
  const photoPre = {}, PHOTO_SUF = ["", "_b", "_a", "_v", "_w"];
  function photoLoad(n) {
    if (photoPre[n] || typeof Image === "undefined") return;
    photoPre[n] = PHOTO_SUF.map((s) => {
      if ((s === "_a" && !PHOTO[n].acc) || (s === "_w" && !PHOTO[n].accb)) return null;
      const im = new Image(); im.src = photoSrc(n, s);
      if (im.decode) im.decode().catch(() => {});
      return im;
    });
  }
  const photoRect = (n,s) => { const [x, y, w, h] = fitPhoto(n,s); return `x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"`; };
  function mixHex(a, b, t) {
    const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16), c = (k) => Math.round(((p >> k) & 255) * (1 - t) + ((q >> k) & 255) * t);
    return "#" + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1).toUpperCase();
  }
  const okHex = (hc) => /^#[0-9A-Fa-f]{6}$/.test(hc || "") ? hc : "#5A3A2E";
  // широкие поля шляпы закрывают волосы сверху: у причёски с фото всё, что выше полей, прячем (иначе волосы торчат над полями
  // по бокам от тульи; пучок и хвост уходят под шляпу). Край маски — чуть ниже верхнего края полей, под их контуром
  const HAT_CUT = "M -700,-900 L 1500,-900 L 1500,182 L 864,182 Q 392,70 -80,182 L -700,182 Z";
  let curCut = "";   // <path> для масок волос: klavaSVG задаёт перед тем, как рисовать волосы
  const cutMask = (id) => `<mask id="${id}" maskUnits="userSpaceOnUse" x="-700" y="-900" width="2200" height="4400"><rect x="-700" y="-900" width="2200" height="4400" fill="#fff"/>${curCut}</mask>`;
  // причёска-картинка «Сияния» (glow.js) маску сама не накладывает: волосы под кепкой, беретом и шляпой прячем здесь — как у причёсок с фото
  const glowCut = (H, s) => (H && H.glow && curCut && s ? ((id) => cutMask(id) + `<g mask="url(#${id})">${s}</g>`)("gx" + (++gid)) : s);
  // тон как на фото №10 (сборка hp4): серый 0 — чёрный контур, .25 — тени, .5 — цвет волос, .75 и 1 — светлые пряди и блики.
  // Тени глубже у тёмных цветов и мягче у светлых, блики лишь чуть светлее цвета — без светлой каймы
  const HAIR_DEEP = "#140B0D";
  function hairLight(c,v) {
    c=c.slice(0,7); // omit the opaque salon marker for RGB calculations
    if(v===50)return c;
    return mixHex(c,v<50?"#10071a":"#fff4fb",Math.abs(v-50)*(v<50?.016:.011));
  }
  function shine(o){
    if(o.noHair||o.hairStyle==="nest"||!window.KlavaGlow?.isDye(o.hairColor))return "";
    const power=(o.hairTune?.[1]||0)/100;
    const top=Math.max(-70,headDome(o).top+28);
    let g="";
    for(let i=0;i<Math.ceil(24*power);i++){
      const x=164+(i*179+34)%455, y=top+22+((i*47)%96)+Math.abs(x-392)*.36;
      const z=(i%3===0?25:i%3===1?16:10)*(.74+power*.45);
      g+='<g>'+star4(x,y,z*1.42,"#ffedbe",'opacity=".39"')+star4(x,y,z,"#fffefa",'stroke="#ae6597" stroke-width="2"')
        +'<circle cx="'+(x+z*.72)+'" cy="'+(y-z*.7)+'" r="'+z*.16+'" fill="#fff7ac"/><animate attributeName="opacity" values=".52;1;.7;.52" dur="'+(1.6+i%4*.45)+'s" begin="-'+i*.43+'s" repeatCount="indefinite"/></g>';
    }
    return g;
  }
  function photoStops(hc) {
    const c = parseInt(hc.slice(1), 16), L = (0.2126 * (c >> 16) + 0.7152 * ((c >> 8) & 255) + 0.0722 * (c & 255)) / 255;

    const shadow = mixHex(hc,"#241332",0.88);
    return [mixHex(hc,"#160E20",0.94), shadow, mixHex(hc,"#231232",0.5+0.12*(1-L)),
      mixHex(hc,"#321348",0.24),hc,mixHex(hc,"#FFF3FE",0.10),mixHex(hc,"#FFF5FE",0.20),
      mixHex(hc,"#FFF8FE",0.32+0.15*L),mixHex(hc,"#FFFFFF",0.50+0.43*L)];
  }
  // слой причёски (suf) цвета hc и поверх — её резинки или заколки (acc); под шляпой, кепкой и беретом — с маской
  function photoLayer(n, hc, suf, acc) {
    photoLoad(n);
    const st = photoStops(okHex(hc)), id = "hp" + (++gid), img = (x, f) => `<image href="${photoSrc(n, x)}" ${photoRect(n,x)}${f}/>`;
    const ch = (k) => st.map((c) => (((parseInt(c.slice(1), 16) >> k) & 255) / 255).toFixed(3)).join(" ");
    const f = `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feComponentTransfer><feFuncR type="table" tableValues="${ch(16)}"/><feFuncG type="table" tableValues="${ch(8)}"/><feFuncB type="table" tableValues="${ch(0)}"/></feComponentTransfer></filter>`;
    const g = img(suf, ` filter="url(#${id})"`) + (acc ? img(acc, ' pointer-events="none"') : "");
    return `<g data-hair="1">${f}${curCut ? cutMask(id + "c") + `<g mask="url(#${id}c)">${g}</g>` : g}</g>`;
  }
  const photoBack = (n, hc) => photoLayer(n, hc, "_b");
  const photoFront = (n, hc) => photoLayer(n, hc, "", PHOTO[n].acc ? "_a" : "");
  const photoView = (n, hc) => photoLayer(n, hc, "_v", PHOTO[n].accb ? "_w" : "");   // вид со спины
  // попала ли точка (в единицах рисунка) в причёску с фото: смотрим прозрачность картинки (уменьшенной вчетверо)
  const photoMaps = {};
  function photoHit(x, y, href) {
    const m = /hp_([a-z]+?)(_[abvw])?\.webp/.exec(href || "");
    if (!m || !PHOTO[m[1]]) return false;
    const n = m[1], i = PHOTO_SUF.indexOf(m[2] || "");
    photoLoad(n);
    const im = photoPre[n] && photoPre[n][i];
    if (!im || !im.complete || !im.naturalWidth) return false;
    const key = n + i;
    if (!photoMaps[key]) {
      const w = Math.ceil(im.naturalWidth / 4), h = Math.ceil(im.naturalHeight / 4), c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d"); g.drawImage(im, 0, 0, w, h);
      photoMaps[key] = { w, h, a: g.getImageData(0, 0, w, h).data };
    }
    const mp = photoMaps[key], [bx, by, bw, bh] = fitPhoto(n,m[2]);
    const u = Math.floor((x - bx) / bw * mp.w), v = Math.floor((y - by) / bh * mp.h);
    return u >= 0 && v >= 0 && u < mp.w && v < mp.h && mp.a[(v * mp.w + u) * 4 + 3] > 100;
  }

  // ---------- купол головы: по нему садятся шапки, ободки и короны ----------
  // top — верх волос над лбом (x 392±60), halfW — полуширина волос на высоте y=250. У причёсок с фото — PHOTO[…].dome
  // (у пучка и высокого хвоста — купол головы без пучка и хвоста), у нарисованных — замерено по рисунку
  const DOME_VEC = { nest: [33, 304], kare: [42, 294], long: [-10, 355], waves: [-10, 355], serial: [-36, 348], odango: [-36, 348], wreath: [-36, 348], bun: [-92, 246] };
  const DOME0 = DOME_VEC.long;   // под такой купол нарисованы вещи на голову (сдвиг для причёсок с фото считаем от него)
  function headDome(o) {
    const n = styleOf((o && o.hairStyle) || ""), G = window.KlavaGlow;
    const gr = !PHOTO[n] && !DOME_VEC[n] && G && G.byId ? G.byId(n) : null;   // причёска «Сияния» — свой купол из её записи
    if (gr && gr.dome && isFinite(gr.dome.top) && gr.dome.halfW > 0) return { top: gr.dome.top, halfW: gr.dome.halfW };
    const d = (PHOTO[n] && PHOTO[n].dome) || DOME_VEC[n] || DOME0;
    return { top: d[0], halfW: d[1] };
  }
  // как посадить вещь на голову по причёске с фото: [верх купола, полуширина, верх самой вещи], под которые вещь нарисована.
  // Кепки, берет и шляпа закрывают макушку целиком (волосы не торчат над ними), ободки, диадема, короны и шляпка с вуалью
  // лежат на волосах так же, как на длинных нарисованных. Нарисованные причёски, «Пучки с лентами» и венок — без изменений
  const FIT_REF = { cap: [137, 290, 96], dcap: [137, 290, 127], beret: [54, 300, 14], hat: [-41, 1e4, -51],
    headband: [-10, 355, 60], pearl_band: [-10, 355, 53], tiara: [-10, 355, -14], crown2: [-10, 355, -107], crown: [-10, 355, -65], veil_hat: [-10, 355, 75] };
  // выше этой строки вещь не поднимаем: там кончается сцена (VIEW от −170). Корона тогда сидит глубже в волосах,
  // а у кепки и берета волосы над ними прячет маска по куполу вещи (COVER_CUT)
  const FIT_TOP = -165;
  const COVER_CUT = {
    cap: "M -700,-900 L 1500,-900 L 1500,330 L 664,330 C 674,64 110,64 120,330 L -700,330 Z",
    beret: "M -700,-900 L 1500,-900 L 1500,244 L 702,244 C 732,140 622,50 440,48 C 282,46 82,122 100,258 L -700,258 Z",
  };
  const fitG = (s, t) => (t && s ? `<g ${t}>${s}</g>` : s);
  // купол для посадки: у причёски с фото — PHOTO[…].dome, у причёски-картинки «Сияния» — купол из её записи (headDome)
  function fitDome(o) {
    const n = styleOf((o && o.hairStyle) || ""), p = PHOTO[n];
    if (p) return p.dome || null;
    const H = !DOME_VEC[n] && hx(n);
    if (!H || !H.glow) return null;
    const d = headDome(o);
    return [d.top, d.halfW];
  }
  function fitOf(o, kind) {
    const dm = fitDome(o), R = FIT_REF[kind];
    if (!dm || !R) return null;
    // ободки, диадема, короны и шляпка с вуалью нарисованы под пышные длинные волосы (купол −10 / 355). На причёске ниже и уже
    // (волосы с картинок автора, 18.12) они опускаются на её макушку и становятся чуть меньше — иначе висят над головой
    const open = R[0] === DOME0[0] && R[1] === DOME0[1];
    const [top, hw] = dm, s = Math.min(1.4, Math.max(open ? 0.82 : 1, hw / R[1]));
    // x' = 392 + s·(x − 392), y' = top + s·(y − R.top): купол, под который вещь нарисована, ложится на купол причёски
    let ty = top - s * R[0];
    const lift = FIT_TOP - (ty + s * R[2]);
    if (lift > 0) ty += lift;
    if (!open && ty >= 0 && s === 1) return null;   // кепка, берет, шляпа: купол ниже и уже — вещь на своём месте
    return { s, ty, lift: Math.max(0, lift) };
  }
  function headFit(o, kind) {
    const f = fitOf(o, kind);
    return f ? `transform="matrix(${+f.s.toFixed(3)} 0 0 ${+f.s.toFixed(3)} ${+(392 * (1 - f.s)).toFixed(1)} ${+f.ty.toFixed(1)})"` : "";
  }
  // маска волос под вещью на голове: поля шляпы — всегда, купол кепки и берета — когда вещь не поднялась до верха волос
  function headCut(o, kind, back) {
    const d = kind === "hat" ? HAT_CUT : COVER_CUT[kind] && fitOf(o, kind) && fitOf(o, kind).lift > 0 ? COVER_CUT[kind] : "";
    if (!d) return "";
    const path = `<path d="${d}" ${headFit(o, kind)} fill="#000"/>`;
    return back ? `<g transform="matrix(-1 0 0 1 784 0)">${path}</g>` : path;
  }

  const HAIRX = {
    // >>> причёски с фото
    // ❤️ Небрежный пучок: высокий пучок, у лица и ушей — тонкие вьющиеся прядки
    messybun: {
      img: true,
      back: (c) => photoBack("messybun", c),
      front: (c) => photoFront("messybun", c),
      view: (c) => photoView("messybun", c),
    },
    // ❤️ Высокий хвост: хвост на макушке спадает на плечо, косая чёлка, у лица прядка
    hipony: {
      img: true,
      back: (c) => photoBack("hipony", c),
      front: (c) => photoFront("hipony", c),
      view: (c) => photoView("hipony", c),
    },
    // 💎 Прямые с чёлкой: ниже плеч, густая ровная чёлка до бровей
    lob: {
      img: true, long: true,
      back: (c) => photoBack("lob", c),
      front: (c) => photoFront("lob", c),
      view: (c) => photoView("lob", c) + sparkle(250, 300, 16),
    },
    // ❤️ Мягкие волны: прямой пробор, волны от скул ниже плеч
    softwave: {
      img: true, long: true,
      back: (c) => photoBack("softwave", c),
      front: (c) => photoFront("softwave", c),
      view: (c) => photoView("softwave", c),
    },
    // ❤️ Две косы: прямой пробор, косы лежат на плечах, у лица прядки
    twobraids: {
      img: true,
      back: (c) => photoBack("twobraids", c),
      front: (c) => photoFront("twobraids", c),
      view: (c) => photoView("twobraids", c),
    },
    // ❤️ Косички и заколки: две пышные косы, лёгкая чёлка, розовые заколки
    clipbraids: {
      img: true, long: true,
      back: (c) => photoBack("clipbraids", c),
      front: (c) => photoFront("clipbraids", c),
      view: (c) => photoView("clipbraids", c),
    },
    // 💎 Волны с чёлкой: прозрачная чёлка, волосы ниже плеч
    wavebang: {
      img: true, long: true,
      back: (c) => photoBack("wavebang", c),
      front: (c) => photoFront("wavebang", c),
      view: (c) => photoView("wavebang", c) + sparkle(260, 300, 16),
    },
    // ❤️ Пышные локоны: прямой пробор, много объёма и волны
    volume: {
      img: true, long: true,
      back: (c) => photoBack("volume", c),
      front: (c) => photoFront("volume", c),
      view: (c) => photoView("volume", c),
    },
    // ❤️ Хвостики с резинками: короткие хвостики под ушами, бордовые резинки
    pigties: {
      img: true,
      back: (c) => photoBack("pigties", c),
      front: (c) => photoFront("pigties", c),
      view: (c) => photoView("pigties", c),
    },
    // 💎 Шёлковые до пояса: прямой пробор, гладкие прямые волосы
    silk: {
      img: true, long: true,
      back: (c) => photoBack("silk", c),
      front: (c) => photoFront("silk", c),
      view: (c) => photoView("silk", c) + sparkle(250, 300, 16),
    },
    // 💎 Русалочьи волны: длинные крупные волны
    mermaid: {
      img: true, long: true,
      back: (c) => photoBack("mermaid", c),
      front: (c) => photoFront("mermaid", c),
      view: (c) => photoView("mermaid", c) + sparkle(260, 320, 16),
    },
    // 💎 Кукольное каре: каре до плеч, чёлка-шторка
    dollbob: {
      img: true, long: true,
      back: (c) => photoBack("dollbob", c),
      front: (c) => photoFront("dollbob", c),
      view: (c) => photoView("dollbob", c) + sparkle(250, 300, 16),
    },
    // <<< причёски с фото
    // служебный пучок: волосы убраны на примерках лица и ушей (в магазине его нет)
    bun: {
      back: (c, d, l) => P("M 392,-96 C 494,-96 526,-24 506,28 C 526,72 462,104 392,100 C 322,104 258,72 278,28 C 258,-24 290,-96 392,-96 Z", c)
        + P("M 320,-36 Q 392,-78 456,-34 Q 476,6 424,36", "none", d, 7) + P("M 314,30 Q 360,62 430,58", "none", d, 6) + P("M 340,-70 Q 392,-90 440,-72", "none", l, 12),
      front: (c, d, l) => capFront(c, d, l, false) + P(bumpy([[300, 70], [340, 52], [392, 46], [444, 52], [484, 70], [444, 82], [392, 86], [340, 82]], 0.3), "#FFB3D1", OL, 5)
        + lockS(bez([156, 306], [124, 430], [146, 540], 8), 12, 3, c) + lockS(bez([630, 330], [662, 420], [640, 500], 6), 11, 3, c),
      view: (c, d, l) => HAIRX.bun.back(c, d, l) + capBack(c, d, l, 80) + P(bumpy([[300, 70], [340, 56], [392, 50], [444, 56], [484, 70], [444, 84], [392, 90], [340, 84]], 0.3), "#FFB3D1", OL, 5),
    },
    // 💎 Волосы из сериала и два пучка-«оданго» с атласными бантами
    odango: {
      long: true, img: true,
      back: (c, d, l) => serialBack(c) + odangoBuns(c, d, l),
      front: (c, d, l) => hairSerial(c) + bowR(196, 118, 1.3, "#FF8CC4") + bowR(588, 118, 1.3, "#FF8CC4") + sparkle(392, -36, 18) + sparkle(84, 40, 12) + sparkle(712, 30, 10),
      view: (c, d, l) => odangoBuns(c, d, l) + serialBackView(c, d, l) + bowR(196, 118, 1.3, "#FF8CC4") + bowR(588, 118, 1.3, "#FF8CC4"),
    },
    // 💎 Волосы из сериала и цветочный венок — как из Клавиного цветочного
    wreath: {
      long: true, img: true,
      back: (c) => serialBack(c),
      front: (c, d, l) => hairSerial(c) + flowerWreath(392, 372, 318, 270) + sparkle(700, 120, 18) + sparkle(90, 180, 12),
      view: (c, d, l) => serialBackView(c, d, l) + flowerWreath(392, 330, 300, 210, true),
    },
  };

  // кепка режиссёра (бонус за курс)
  function directorCap() {
    return P("M 130,330 C 120,60 664,60 654,330 Q 392,270 130,330 Z", "#2B2230", OL, 9)
      + P("M 130,330 Q 392,270 654,330 Q 700,350 660,372 Q 392,312 124,372 Q 84,350 130,330 Z", "#3B3242", OL, 8)
      + `<rect x="352" y="150" width="80" height="54" rx="8" fill="#FFFFFF" stroke="${OL}" stroke-width="5"/>`
      + P("M 360,164 L 424,164 M 360,178 L 424,178", "none", "#2B2230", 6);
  }

  // ---------------- сборка ----------------
  // o: {hairStyle, hairColor, skinLv, teethLv, gap, nose, glasses, glassesColor, outfit, outfitColor, mood, aura, head, ears, neck,
  //     eyeColor, browShape, lashExt, lipShape, teethShape — зубы из бьюти-процедур, expr — выражение лица (мимика), live — главная Клава: моргает}
  // «Голливуд» на 10 уровне волос заменён волосами из сериала: старые снимки в альбоме тоже рисуем по-новому
  // причёски, которые убрали 12.12, на старых снимках и в чужих образах рисуем новыми — теми, что выдали взамен
  const OLD_HAIR = { glam: "mermaid", crown: "silk", curls: "dollbob", bobfringe: "lob", ponytail: "hipony", pigtails: "pigties", braid: "twobraids" };
  const styleOf = (s) => s === "hollywood" ? "serial" : OLD_HAIR[s] || s;
  const NO_HAIR = { front: () => "" };
  // причёска по имени: своя (HAIRX) или картинка из «✨ Сияния» (glow.js: тот же вид — back, front, view)
  const hx = (s) => HAIRX[s] || (window.KlavaGlow ? window.KlavaGlow.hairX(s) : null);
  // кисть свободной руки поверх вещи «в руках» (Сияние): вещь будто держат пальцами
  // под курткой «Сияния» рукава верха не торчат: рукава верха (и лиф с рукавами у платья — часть up) обрезаем по внутреннему краю рук (body.js ARM_I).
  // Руки закрывает куртка своими рукавами, а корпус верха и его низ из-под короткой куртки остаются. Точки — левая половина, правая — зеркально.
  // UP — для рукавов: у бёдер граница чуть шире бедра (рукава-колокола расходятся в щель между рукой и бедром), ниже кисти — шире;
  // LOW — для корпуса со спины (bk рисуется с рукавами): только по рукам, чтобы бока кофты и шорт y019 у бёдер остались целы
  const coatCut = (L) => "M " + L.concat(L.slice().reverse().map(([x, y]) => [784 - x, y])).map((p) => p.join(",")).join(" L ") + " Z";
  const COAT_CUT_UP = coatCut([[200, 400], [200, 930], [247, 966], [239, 1004], [225, 1074], [209, 1160], [195, 1250], [198, 1330], [212, 1420], [214, 1560], [176, 1600], [176, 3000]]);
  const COAT_CUT_LOW = coatCut([[200, 400], [200, 930], [247, 966], [239, 1004], [225, 1074], [209, 1160], [195, 1250], [184, 1330], [176, 1400], [176, 3000]]);
  // платье «Сияния» с рукавами на той же картинке: под курткой прячем только рукава, юбка остаётся целой.
  // WIDE — край пышной юбки на уровне кисти (x на y 1592): рез идёт вдоль неё; у остальных — под самой кистью
  const WIDE = { y151: 85, y153: 91, y154: 102, y155: 107 };
  const wholeLook = (it) => (it && it.t === "y" && it.sec === "dress" && !it.custom && !it.drop && !it.maison && it.img && it.img.parts && it.img.parts.low ? it.source || it.id : "");
  const wholeCut = (k) => { const w = WIDE[k]; return coatCut([[126, 400], [126, 806], [192, 884], [200, 930], [247, 966], [239, 1004], [225, 1074], [209, 1160], ...(w == null ? [[195, 1250], [198, 1330], [212, 1420], [214, 1500], [168, 1585], [60, 1600], [-500, 1600]] : [[202, 1250], [202, 1300], [w - 8, 1590], [-500, 1596]]), [-500, 3200]]); };
  function underCoat(s, low, whole) { if (!s) return s; const id = "uc" + (++gid); return `<clipPath id="${id}"><path d="${whole ? wholeCut(whole) : low ? COAT_CUT_LOW : COAT_CUT_UP}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
  function handOver(W) { const id = "ho" + (++gid); return `<clipPath id="${id}"><rect x="84" y="1546" width="100" height="164"/></clipPath><g clip-path="url(#${id})">${window.Maison && W && Maison.glove(W.dress) || KB.armsSkin()}</g>`; }
  // ---------- образы, нарисованные вместе с руками (31.12.2026) ----------
  // fist у вещи — сдвиг [x, y] от родной кисти до нарисованной. Обычная сумка висит в другой руке, поэтому её отражаем; сумку через плечо не трогаем
  const SLING = /^(g06[6-9]|yk24p12_[37])$/;
  function bagInFist(W, draw, m) {   // m — вид со спины: всё отражено
    const u = Maison.unbag(W.dress), under = m ? MIRROR(u) : u;
    if (SLING.test(W.bag.id)) return under + draw();
    const f = W.dress.fist; Maison.hold(1); const s = draw(); Maison.hold(0); if (!s) return "";
    const p = Maison.fingers(W.dress); return `${under}<g transform="${W.bag.e30 && !m ? `translate(${Maison.swap30(W.bag.e30) + f[0]} ${f[1] + 45})` : `translate(${784 + (m ? -f[0] : f[0])} ${f[1] + 45}) scale(-1 1)`}">${s}</g>${m ? MIRROR(p) : p}`;
  }
  const bagAside = (W, draw, m, ctx) => {
    const own = KlavaGlow.extra(Object.assign({}, W, { bag: null }), "bag", Object.assign({}, ctx, { own: 1 }));
    if (SLING.test(W.bag.id)) return own + draw();
    Maison.hold(1); const s = draw(); Maison.hold(0); if (!s) return own;
    const [x, y] = W.dress.br, p = Maison.over(W.dress); return `${own}<g transform="translate(${m ? -x : x} ${y})">${s}</g>${m ? MIRROR(p) : p}`;
  };
  // чьи руки видны: образа или платья, верхней одежды, верха (у вещей 30+ руки нарисованы вместе с рукавами). Под курткой без своих рук — родные
  const armsOf = (W) => { const H = window.KlavaGlow && KlavaGlow.halfOf ? KlavaGlow.halfOf(W) : ""; return !W ? null : W.dress && W.dress.fist && !H ? W.dress : W.coat ? (W.coat.fist ? W.coat : null) : W.top && W.top.fist && (!W.dress || H === "bottom") ? W.top : null; };
  const wide30 = (W) => !!(W.wings || W.pet || W.dress && W.dress.key24 && (W.dress.royal || W.dress.broad) || [W.top, W.bottom, W.coat].some((r) => r && r.t30 && r.broad));
  const itemInFist = (W, s) => { const f = W.dress.fist2 || W.dress.fist; return `${Maison.unbag(W.dress)}<g transform="translate(${f[0]} ${f[1]})">${s}</g>${Maison.fingers(W.dress)}`; };
  // no — чего не рисовать (для плиток «Сияния»)
  function faceArt(o, m, X, no = {}) {
    const g = [];
    // глаза: мимика (взгляд, прищур, улыбка глазами, закрытые), тени, подводка и ресницы; форма глаз поворачивает и тянет всё вместе
    const smoke = m.liner && m.liner.s === "bold";
    // наращивание из бьюти-процедур рисуется всегда, а тушь из «Макияжа» его только красит (цвет).
    // Без наращивания — тушь как раньше: «Свои», «Длинные», «Кукольные». Раньше «Длинные» и «Кукольные» рисовались
    // вместо купленных ресниц — у таких игроков все 11 плиток «Ресниц» выглядели одинаково, а покупка ничего не меняла
    const KF = window.KlavaFace, NE = KF && KF.eyeOf(o.eyeShape) ? o.eyeShape : null, NL = KF && KF.lashOf(o.lashExt) ? o.lashExt : null;   // формы из «Сияния» (face-looks.js)
    const ext = o.lashExt && LASH_X[o.lashExt] ? o.lashExt : null, lc = m.lashes && m.lashes.c;
    const shutSp = NL ? KF.lashShut(NL) : ext ? (LASH_X[ext] || {}).shut : m.lashes ? SHUT_M[m.lashes.s] : o.skinLv >= 6 ? [3, 14, 4.4] : null;
    if (!no.eyes) for (const [cx, side, i] of [[285, 1, 0], [499, -1, 1]]) {
      const kind = X.e[i], er = eyeR(kind);
      let s = m.shadow ? eyeShadow(cx, 458, m.shadow, side, er) : "", fitT = NE ? KF.fit(NE, cx, side) : "";
      if (kind === "happy" || kind === "shut") { s += arcEye(cx, 458, side, kind, shutSp, lc, m.liner); if (fitT) s = `<g transform="${fitT}">${s}</g>`; }
      else {
        // дымчатая подводка: у живой Клавы — своя у открытого и у закрытого глаза (иначе на миг моргания
        // вокруг закрытого глаза висит тёмное кольцо с «дыркой» от кружка кожи)
        const sm = smoke ? linerSmoke(cx, 458, side, er, m.liner.c) : "";
        if (!o.live) s += fitT ? `<g transform="${fitT}">${sm}</g>` : sm;
        const d = X.lid[i] * er;
        const Lz = o.lens ? (i && o.lens.x) || o.lens : undefined, ec = Lz ? Lz.c : o.eyeColor;   // линза; у «разноцветных» второй глаз другой
        let open = NE ? KF.eye(NE, cx, side, kind, ec, X.gaze, d, X.low[i] * er, NL && KF.lashOf(NL).w, Lz) : eye(cx, 458, kind, ec, o.eyeShape, X.gaze, Lz), top = "", low = "", lid = "";
        let nt = "", nl = "";   // новые ресницы сидят на форме глаза сами, без общего поворота
        let nb = '';   // подводка на формах из «Сияния» — по краю их века (раньше у внутреннего уголка торчал серп)
        if (m.liner) { if (NE && KF.line) nb = KF.line(NE, cx, side, er, m.liner.s, m.liner.c); else top += liner(cx, 458, side, er, kind, m.liner.s, m.liner.c); }
        if (NL) { const [a, b] = KF.lash(NL, cx, side, er, NE, lc, X.low[i] * er * 1.6); nt = a; nl = b; }
        else if (ext && LASH_X[ext]) { const [a, b] = lashSet(cx, 458, side, er, LASH_X[ext], lc, X.low[i]); top += a; low += b; }
        else if (m.lashes) { top += lashes(cx, 458, side, m.lashes.s, m.lashes.c, er, "top"); low += lashes(cx, 458, side, m.lashes.s, m.lashes.c, er, "low"); }
        else if (o.skinLv >= 6) top += lashes(cx, 458, side);
        if (X.low[i] && !NE) { const [cp, id, ln] = lidLow(cx, 458, er, X.low[i]); open = `${cp}<g clip-path="url(#${id})">${open}</g>`; lid += ln; }
        if (d > 0.5 && NE) top = `<g transform="translate(0 ${f1(d)})">${top}</g>`;
        else if (d > 0.5) { const [cp, id, ln] = lidTop(cx, 458, er, d); open = `${cp}<g clip-path="url(#${id})">${open}</g>`; lid += ln; top = `<g transform="translate(0 ${f1(d)})">${top}</g>`; }
        if (nt && d > 0.5) nt = `<g transform="translate(0 ${f1(d)})">${nt}</g>`;
        if (nb && d > 0.5) nb = `<g transform="translate(0 ${f1(d)})">${nb}</g>`;
        if (NE) { const t = KF.fit(NE, cx, side), w = (q) => (q && t ? `<g transform="${t}">${q}</g>` : q); open += nb + nl + w(low + top) + nt; s = w(s); fitT = t; }
        else open += lid + low + nl + top + nt;
        // живая Клава моргает: открытый глаз на миг сменяется закрытым (анимация в style.css)
        const ft = fitT ? ` transform="${fitT}"` : "";
        s += o.live ? `<g class="kl-o">${ft ? `<g${ft}>${sm}</g>` : sm}${open}</g><g class="kl-c" opacity="0">${ft ? `<g${ft}>` : ""}${C(cx, 458, er + 7, SKIN, "none", 0)}${m.shadow ? eyeShadow(cx, 458, m.shadow, side, er) : ""}${smoke ? linerSmoke(cx, 458, side, er, m.liner.c) : ""}${arcEye(cx, 458, side, "shut", shutSp, lc, m.liner)}${ft ? "</g>" : ""}</g>` : open;
      }
      const t = eyeT(o.eyeShape, cx, side);
      g.push(t ? `<g transform="${t}">${s}</g>` : s);
    }
    if (!no.brow) for (let i = 0; i < 2; i++) {   // брови: у каждой свой сдвиг и наклон — так и получается мимика
      const art = browOne(o.browShape, m.brows, o.skinLv >= 2, i === 1), [dy, tl] = X.br[i], [px, py] = i ? [496, 334] : [288, 334];
      g.push(dy || tl ? `<g transform="translate(0 ${dy}) rotate(${i ? tl : -tl} ${px} ${py})">${art}</g>` : art);
    }
    if (!no.nose) g.push(noseShaped(o.noseShape) || nose(o.nose));
    if (!no.mouth) g.push(mouthArt(o, m, X.m));
    return g.join("");
  }
  // плитка «Сияния» (глаза, ресницы, брови, губы, носы): только лицо, без волос, тела и одежды — таких на экране десятки
  function faceTile(o, view, no) {
    const m = o.makeup || {};
    let s = `<rect x="0" y="100" width="784" height="760" fill="${SKIN}"/>`;
    for (const cx of [232, 552]) { s += E(cx, 590, 58, 30, CHEEK, "none", 0, 'opacity="0.9"'); if (m.blush) s += blushSpot(cx, m.blush); }
    for (const [dx, dy] of [[-30, -48], [-14, -58], [16, -56], [32, -46]]) s += C(392 + dx, 560 + dy, 3.5, FRECK, "none", 0);
    s += faceArt(Object.assign({}, o, { live: false, expr: undefined, mood: "normal" }), m, exprOf({}), no);
    return retone(`<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block">${s}</svg>`, o.skinTone);
  }
  function klavaSVG(o) {
    uid = 0;
    o = Object.assign({}, o, { hairStyle: styleOf(o.hairStyle) });
    curFace = o.faceShape || null;
    const baseHair = o.hairStyle === "nest" ? "#F5A3C8" : o.hairColor || (o.hairStyle === "serial" ? SERIAL.col : "#FF8CC4");
    const hc = window.KlavaGlow?.isDye(baseHair) ? hairLight(baseHair,o.hairTune?.[0]??50) : baseHair;
    const hd = shade(hc, -0.2), hl = shade(hc, 0.4);
    const HX = o.noHair ? NO_HAIR : hx(o.hairStyle);   // причёска из бьюти-процедур (noHair — подложка вида со спины, без волос)
    const long = HX ? !!HX.long : ["long", "waves", "serial"].includes(o.hairStyle), serial = o.hairStyle === "serial", imgHair = serial || !!(HX && HX.img);
    const g = [];
    if (o.aura >= 50 && window.Empire && Empire.E) g.push(Empire.E.halo(o.live, o.full)); else if (o.aura >= 40 && window.Empire && Empire.D) g.push(Empire.D.halo(o.live, o.full)); else if (o.aura >= 30 && window.Empire) g.push(Empire.halo(o.live));   // ★40 — бриллиантовое солнце, ★30 — нимб Императрицы
    else if (o.aura > 0) {
      g.push(`<circle cx="392" cy="600" r="${520 + Math.min(o.aura, 30) * 6}" fill="url(#aura)"/>`);
    }
    // кепка, берет и шляпка закрывают макушку: пучок под ними не рисуем
    const topHid = o.wear && o.wear.head && window.KlavaItems ? window.KlavaItems.hidesNest(o.wear.head) : o.head === "cap" || o.head === "hat";
    curCut = (PHOTO[o.hairStyle] || (HX && HX.glow)) && !o.noHair ? headCut(o, o.wear && o.wear.head && window.KlavaItems ? o.wear.head.kind : o.head === "hat" ? "hat" : "") : "";
    // вещи-картинки «✨ Сияния» (glow.js) — каждая часть на своём слое; gc.dome — макушка причёски (для шапок и бантов)
    const GL = o.wear && window.KlavaItems && window.KlavaGlow, gc = GL ? { dome: GL.dome(o), under: !!o.backBody } : null;
    if (GL) g.push(GL.backs(o.wear, gc));   // крылья — за волосами
    const hatD = GL && o.wear && o.wear.head && window.Maison && Maison.brim ? Maison.brim(o.wear.head, gc.dome) : "", underHat = (s) => { if (!hatD || !s) return s; const id = "uh" + (++gid); return `<clipPath id="${id}"><path d="${hatD}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };   // шляпы 30+: волосы над полями не видны
    if (HX) { if (HX.back) g.push(underHat(glowCut(HX, HX.back(HX.glow ? [baseHair,hc] : hc, hd, hl, topHid)))); }
    else if (!long) g.push(underHat(hairShortBack(hc, hd)));
    else if (serial) g.push(underHat(serialBack(hc)));
    else g.push(underHat(hairLongBack(hc, hd, hl, o.hairStyle !== "long")));   // длинные волосы — за спиной: плечи и руки впереди
    // образы «30+ · IMPERIAL» (hb): пряди целиком за плечами и мехом — рисуем их ещё раз до тела, а поверх него оставляем только то, что выше плеч
    const AO = armsOf(o.wear || {}), hb = o.wear && (AO && AO !== o.wear.dress ? AO.hb : o.wear.dress && o.wear.dress.hb), upHair = (s) => { if (!hb || !s) return s; const id = "hb" + (++gid); return `<clipPath id="${id}"><path d="M-900 -900H1700V${hb === 1 ? 868 : hb}H-900Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
    if (hb && HX) g.push(underHat(glowCut(HX, HX.front(HX.glow ? [baseHair,hc] : hc, hd, hl, true)))); else if (hb && serial) g.push(underHat(hairSerial(hc)));
    // тело и одежда (body.js). Вещи из сундуков (o.wear) — поверх нарядов; ниже пояса видно только в полный рост (o.full)
    const W = o.wear || {}, IT = window.KlavaItems, full = !!o.full;
    // раздельный образ, у которого сменили одну половину: H — какая от него осталась, "top" или "bottom" (вторая — своя вещь)
    // жакет «Сияния 20»: тело и одежда под ним — только в вороте, по его силуэту и ниже края
    const jk = GL && W.coat && window.Maison && Maison.jacket ? Maison.jacket(W.coat) : null, inJ = (s) => { if (!jk || !s) return s; const id = "jk" + (++gid); return `<clipPath id="${id}"><path d="${jk.c}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
    const H = GL && GL.halfOf ? GL.halfOf(W) : "", lookBot = H === "bottom", whole = H ? "" : wholeLook(W.dress);
    const cloth = IT && (lookBot ? W.top : W.dress || W.top);
    const isDress = cloth ? !!W.dress && !H : KB.DRESS_OUTFITS.includes(o.outfit);
    const bot = !isDress && !lookBot && IT && W.bottom;
    const clothArt = (c) => H === "top" ? GL.half(W.dress, "top", c) : IT.art(cloth, c);
    // верх со своим низом на картинке (y019 «Топ и шортики»): без надетого низа его шорты вместо джинсов, с надетым низом — срезаны (glow.js OWN)
    const own = !!(!isDress && !bot && !lookBot && cloth && GL && GL.ownBottom && GL.ownBottom(cloth)), noPants = isDress || own || lookBot;
    if (full) g.push(E(392, KB.FLOOR + 4, 300, 26, OL, "none", 0, 'opacity="0.12"'));
    // образ «Тайного Санты» нарисован вместе с колготками и рукавами: кожу показываем только там, где она открыта (шея, руки) — clip из santa-looks.js
    const WA = AO && AO !== W.dress ? Object.assign({}, W, { dress: AO }) : W, inHp = (s) => { const c = bot && bot.hp; if (!c || !s) return s; const id = "hp" + (++gid); return `<clipPath id="${id}"><path d="${c}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };   // hp: родные ноги, чулки и голенища не видны в просвете штанин
    const bare = (s) => { const c = WA.dress && WA.dress.clip; if (!c || !s) return s; const id = "bc" + (++gid); return `<clipPath id="${id}"><path d="${c}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
    g.push(inJ(inHp(bare(KB.skin(!!o.backBody, full)))) + (jk && jk.n ? P(jk.n, "none", OL, 9) : ""));   // в полный рост низ ног продолжает ступня из обуви; backBody — подложка вида со спины
    if (GL && full) g.push(inHp(W.legs ? GL.art(W.legs, gc) : GL.extra(W, "legs", gc)));   // чулки и носки — по коже, под обувью и низом (по пояс их не видно — и картинку не грузим)
    // обувь поверх клёша: ступня с верхней линией (иначе кожа сливается с тканью)
    const cover = !!(bot && IT.ankle && IT.ankle(bot) && !IT.under(bot));
    if (KB.setAnkleCover) KB.setAnkleCover(cover);
    if (gc) { gc.foot = full && GL.footOf ? GL.footOf(W) : ""; gc.pants = !noPants && !(bot && IT.bare(bot)); }   // в чулках кожа в вырезе туфель — цвета чулка; с брюками — только ниже штанины
    if (KB.setFoot) KB.setFoot(gc ? gc.foot : "");
    // образ из Сияния с обувью на картинке — своей обуви по умолчанию под ним не рисуем; если туфли нарисованы заодно с его низом, с ним и уходят
    const noShod = H === "top" && !!GL.shodOf(W.dress);
    const spread = (s) => { const f = s && W.dress && W.dress.ft; if (!f) return s; const id = "sf" + (++gid); return `<clipPath id="${id}l"><rect x="-300" y="2100" width="692" height="1000"/></clipPath><clipPath id="${id}r"><rect x="392" y="2100" width="692" height="1000"/></clipPath><g transform="translate(${f[0]} 0)"><g clip-path="url(#${id}l)">${s}</g></g><g transform="translate(${f[1]} 0)"><g clip-path="url(#${id}r)">${s}</g></g>`; };
    const shoes = !full ? "" : W.shoes && IT ? spread(IT.art(W.shoes, { full, under: !!o.backBody, foot: gc && gc.foot, pants: gc && gc.pants })) : GL && GL.covers(W, "shoes") && !noShod ? GL.extra(W, "shoes", gc)
      : KB.defaultShoes(o.stage || 0, noPants || (bot && IT.bare(bot)));
    const shoeArt = W.shoes || (noShod ? null : W.dress);
    if (full && shoeArt && shoeArt.img && shoeArt.img.openFoot) g.push(KB.twin(KB.footL("flat")));
    if (KB.setAnkleCover) KB.setAnkleCover(false);
    if (KB.setFoot) KB.setFoot("");
    if (bot && IT.under(bot)) g.push(inHp(shoes));   // широкие брюки в пол закрывают обувь
    g.push(bot ? IT.art(bot, { full, under:!!o.backBody }) : noPants ? "" : KB.defaultPants(o.stage || 0));
    const shoesUp = !!(full && W.shoes && W.dress && GL && GL.shoesOver && GL.shoesOver(W.dress));   // у образа с нарисованным шлейфом своя обувь — поверх него
    if (!(bot && IT.under(bot)) && !shoesUp) g.push(shoes);
    // юбка платья — до рук (руки висят поверх юбки), верх и рукава — после
    // верхняя одежда «Сияния» — поверх верха. У вещи «Сияния» верх разрезан (low — до рук, up — рукава), куртка между ними;
    // свой наряд и вещь из сундука рисуют весь верх (с лифом) после рук — тогда куртку кладём после него, иначе верх закрывает её
    const coatLate = !!(GL && W.coat && !(cloth && cloth.t === "y" && !cloth.maison));   // у «Сияния 20» бретели (и образ целиком) — тоже после рук
    const uc = GL && W.coat ? (s, low) => underCoat(s, low, whole) : (s) => s;   // под курткой — без торчащих рукавов (часть up: рукава; корпус и юбка платья — до рук, их не трогаем)
    // Do not let straps, collars or sleeves protrude through the shoulders of fitted outerwear.
    const outer = W.coat && W.coat.nova;
    const fitBelow = s => {
      if (!s || outer == null) return s;
      const id = "shoulder" + (++gid);
      const boundary = coatCut([[314,868],[249,922],[219,972],[203,1130],[180,1240],[147,1310],[-500,1330],[-500,3200]]);
      return '<clipPath id="'+id+'"><path d="'+boundary+'"/></clipPath><g clip-path="url(#'+id+')">'+s+'</g>';
    };
    const shod = full && !!W.shoes, noSet = !!bot || lookBot;
    if (lookBot) g.push(GL.half(W.dress, "bottom", { full, under: !!o.backBody, shod }));
    const lowF = cloth ? clothArt({ full, part: "low", noSet, under: !!o.backBody, shod }) : KB.outfit(o.outfit, o.outfitColor, "low");
    g.push(inJ(fitBelow(whole ? uc(lowF) : lowF)));
    if (shoesUp) g.push(shoes);
    const ct = (p) => jk && jk.f ? Maison.neckCut(jk, GL.art(W.coat, { part: p }), p) : GL.art(W.coat, { part: p });
    if (GL && W.coat && !coatLate) g.push(ct("low"));
    g.push(inJ(bare(KB.armsSkin())));
    g.push(inJ(fitBelow(uc(cloth ? clothArt({ full, part: "up", under: !!o.backBody, noSet, nk: !!W.neck, coat: !!W.coat }) : KB.outfit(o.outfit, o.outfitColor, "up")))));
    const neckIn = !!(GL && W.coat && !W.neck && !o.neck && W.dress && W.dress.key24);   // украшение образа — под курткой, вместе с его воротником
    if (neckIn) g.push(GL.extra(W, "neck", gc));
    if (coatLate) g.push(ct("low"));
    if (GL && W.coat) g.push(ct("up"));
    const fist = GL && AO && AO.fist;   // образ со своими руками (с 31.12): своя сумка и вещь в руке ложатся в нарисованные пальцы
    if (W.bag && IT) g.push(fist ? AO.br ? bagAside(WA, () => IT.art(W.bag, { full }), false, gc) : W.hand ? "" : bagInFist(WA, () => IT.art(W.bag, { full })) : IT.art(W.bag, { full })); else if (GL && !W.hideLookBag) g.push(GL.extra(W, "bag", gc));
    const held = GL && full ? (W.hand ? GL.art(W.hand, gc) : GL.extra(W, "hand", gc)) : "";   // кисть ниже пояса: по пояс не видно
    const wand24=full&&!o.backBody&&(W.hand?.key24?held:!W.hand&&W.dress?.key24?.startsWith("d16_")?GL.art(Maison.all["yk24p16_"+W.dress.i],gc):"");
    if (held&&!wand24) g.push(fist ? itemInFist(WA, held) : held + handOver(W));   // в руках (Сияние): игрушка, телефон…
    if (o.overBody) g.push(o.overBody);   // поверх одежды, под волосами (фартук цветочницы)
    if (HX && HX.over) g.push(underHat(HX.over(hc, hd, hl)));
    if (W.neck && IT) g.push(IT.art(W.neck, { full })); else if (o.neck) g.push(necklace(o.neck)); else if (GL && !neckIn) g.push(GL.extra(W, "neck", gc));   // своё украшение — вместо нарисованного на образе
    // уши: свои или форма из бьюти-процедур (с волосами из сериала уши поверх прядей — рисуются после волос)
    const earArt = o.earShape ? earShaped(o.earShape) : "";
    const defEars = () => [122, 662].map((x) => E(x, 470, 40, 58, SKIN) + P(`M ${x + (x < 400 ? 12 : -12)},445 Q ${x},470 ${x + (x < 400 ? 12 : -12)},498`, "none", SKIN_D, 7)).join("");
    if (!earArt) g.push(defEars());
    else if (earArt && !imgHair) g.push(earArt + MIRROR(earArt));
    // лицо: овал или контур из бьюти-процедур; румянец, веснушки, кожа, кисть и сияние — внутри контура
    const fd = faceD(o.faceShape), fcid = "fc" + (++gid);
    g.push(fd ? P(fd, SKIN) : E(392, 455, 262, 270, SKIN));
    g.push(`<clipPath id="${fcid}">${fd ? `<path d="${fd}"/>` : `<ellipse cx="392" cy="455" rx="262" ry="270"/>`}</clipPath><g clip-path="url(#${fcid})">`);
    const m = o.makeup || {}, heartFreckles = o.skinFx === "hearts", X = exprOf(o);
    const CR = o.care || null;   // уход (16.12): уставшая — веки чуть опущены при любом выражении
    if (CR && CR.tired) X.lid = X.lid.map((v) => Math.max(v, CR.tired > 1 ? 0.34 : 0.22));
    for (const cx of [232, 552]) {
      // румяна ложатся поверх своего румянца, веснушки всегда остаются сверху — это фирменное
      g.push(E(cx, 590, 58, 30, CHEEK, "none", 0, `opacity="${m.blush ? 0.45 : 0.9}"`));
      if (m.blush) g.push(blushSpot(cx, m.blush));
      if (X.blush) g.push(E(cx, 588, 66, 36, "#FF8FA8", "none", 0, `opacity="${(X.blush * 0.5).toFixed(2)}"`));   // смеётся или смущается — щёчки розовее
      if (!heartFreckles && !o.noFreckles) for (const [dx, dy] of [[-24, -6], [-6, 8], [12, -8], [26, 6]]) g.push(C(cx + dx, 590 + dy, 4.5, FRECK, "none", 0));
    }
    if (m.glow) g.push(highlight(m.glow));
    if (!heartFreckles && !o.noFreckles) for (const [dx, dy] of [[-30, -48], [-14, -58], [16, -56], [32, -46]]) g.push(C(392 + dx, 560 + dy, 3.5, FRECK, "none", 0));
    if (o.faceShape) g.push(faceFx(o.faceShape));
    if (o.skinFx) g.push(skinFx(o.skinFx));
    g.push(skinLayer(o.skinLv));
    if (CR || X.fx === "tired" || X.fx === "dirty") g.push(careSkin(X, CR || {}));
    if (X.fx === "shy") for (const cx of [232, 552]) for (const dx of [-24, -2, 20]) g.push(P(`M ${cx + dx - 7},601 L ${cx + dx + 7},579`, "none", "#EC6A8E", 4.5, 'opacity="0.75"'));
    g.push(paint(m.paint, true));
    g.push("</g>");
    if (fd) g.push(P(fd, "none"));   // контур поверх румянца — ровной толщины
    g.push(faceArt(o, m, X));   // глаза, брови, нос и рот
    if (X.fx === "kiss") g.push(`<path d="${heartD(452, 614, 13)}" fill="#FF5C93" stroke="${OL}" stroke-width="3.5"/><path d="${heartD(480, 584, 8)}" fill="#FF8FB3" stroke="${OL}" stroke-width="3"/>`);
    if (X.fx === "tear") g.push(careDrop(236, 560, 16) + careDrop(538, 548, 12));   // плачет
    if (X.fx === "drool") g.push(careDrop(426, 676, 10));   // голодная — слюнки
    const hides = W.head && IT ? IT.hidesNest(W.head) : o.head === "cap" || o.head === "hat";   // кепка и шляпа закрывают гнездо
    if (HX) { g.push(underHat(upHair(glowCut(HX, HX.front(HX.glow ? [baseHair,hc] : hc, hd, hl, hides))))); curCut = ""; }   // маска полей шляпы — только для волос этой Клавы
    else if (o.hairStyle === "nest") { g.push(underHat(hairShortFront(hc, hd, hl, true))); if (!hides) g.push(nest(hc, hd)); }
    else if (serial) g.push(underHat(upHair(hairSerial(hc))));
    else if (long) g.push(underHat(hairLongFront(hc, hd, hl, false)));
    else g.push(underHat(hairShortFront(hc, hd, hl, false)));
    g.push(underHat(`<g data-glitter="${o.hairStyle}">${shine(o)}</g>`));
    if (earArt && imgHair) {
      const oc = "oc" + (++gid);
      g.push(`<clipPath id="${oc}"><path clip-rule="evenodd" d="M -400,-400 L 1200,-400 L 1200,1500 L -400,1500 Z ${fd || "M 130,455 A 262 270 0 1 0 654,455 A 262 270 0 1 0 130,455 Z"}"/></clipPath><g clip-path="url(#${oc})">${earArt + MIRROR(earArt)}</g>`);
    }
    if (X.fx === "wink") g.push(star4(606, 402, 19, "#FFFFFF", `stroke="${OL}" stroke-width="3.5"`) + star4(636, 446, 8, "#FFE9A8", `stroke="${OL}" stroke-width="2.6"`));   // подмигнула — искорка
    if (W.ears && IT) g.push(IT.art(W.ears, { full })); else if (o.ears) g.push(earrings(o.ears)); else if (GL) g.push(GL.extra(W, "ears", gc));
    g.push(W.eyes && IT ? IT.art(W.eyes, { full }) : glasses(o.glasses, o.glassesColor) + (GL ? GL.extra(W, "eyes", gc) : ""));
    if (GL) g.push(W.hacc ? GL.art(W.hacc, gc) : GL.extra(W, "hacc", gc));   // украшения для волос — поверх чёлки, серёг и очков (под головным убором)
    if (GL && W.dress && W.dress.tp) g.push(W.dress.tp === "g" ? GL.extra(Object.assign({}, W, { bag: null }), "bag", Object.assign({}, gc, { own: 1 })) : Maison.ahead(W.dress));
    g.push(glow(o.skinLv));
    if (m.stickers) for (const s of m.stickers) g.push(sticker(s.k, s.x, s.y, s.s, s.r));
    // на пышных причёсках с фото вещь на голове садится по куполу волос (headFit): поднята и чуть крупнее; у вещей «Сияния» — свой купол (gc.dome)
    const lookHead = !W.head && !o.head && GL ? GL.extra(W, "head", gc) : "";   // своя шапка — вместо нарисованной на образе
    if (W.head && IT) g.push(IT.art(W.head, { full, nest: o.hairStyle === "nest", long, fit: headFit(o, W.head.kind), dome: gc && gc.dome }));
    else if (lookHead) g.push(lookHead);
    else if (o.head === "cap") g.push(fitG(directorCap(), headFit(o, "dcap")));
    else if (o.head) g.push(fitG(headwear(o.head, o.hairStyle === "nest"), headFit(o, o.head)));
    if (X.fx === "zzz") g.push(careZzz());   // спит: «Zz» поверх волос и шляпок
    // live — главная Клава на экране: моргает сама, каждый раз в своём ритме (иногда дважды подряд); уставшая моргает медленно (и не дважды)
    const slow = !!(CR && CR.tired);
    if(wand24)g.push(fist?itemInFist(WA,wand24):wand24+handOver(W));
    if (GL && full && !o.backBody && W.pet) g.push(GL.art(W.pet, gc));   // питомец сидит рядом, перед подолом
    const live = o.live ? ` class="kl-live${!slow && Math.random() < 0.3 ? " kl-2" : ""}${slow ? " kl-slow" : ""}" style="${wide30(W)?"overflow:visible;":""}--bl:${(3.6 + Math.random() * 2.4).toFixed(2)}s;--bd:-${(Math.random() * 3).toFixed(2)}s"` : "";
    return picMark(fxTrim(retone(`<svg viewBox="${o.view || (full ? VIEW_FULL : VIEW)}" xmlns="http://www.w3.org/2000/svg"${live}${!live&&wide30(W)?' style="overflow:visible"':""}>${AURA_DEFS}${g.join("")}</svg>`, o.skinTone), o), o.view || (full ? VIEW_FULL : VIEW));
  }
  const VIEW = "-110 -170 1004 1490";
  // ---------- картинки нарядов, причёсок и корон ----------
  // Картинка идёт до телефона от долей секунды до многих секунд, а тело Клавы рисуется сразу: без картинки она стояла бы раздетой.
  // Поэтому рисунок, у которого пришли не все картинки, получает класс kl-wait: style.css прячет фигуру и пишет «Наряжаюсь…».
  // Класс снимается сам, как только картинки на месте, не позже чем через 20 секунд (с 30.12.2026)
  const PIC = { ok: new Set(), go: new Map(), bad: new Map(), re: new Set(), max: 20000 };
  const picUrls = (s) => [...new Set([...s.matchAll(/<image\b[^>]*?\shref="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith("data:")))];
  const picMiss = (u) => !PIC.ok.has(u) && !(PIC.bad.get(u) > Date.now() - 60000);   // не пришла после четырёх попыток — минуту её не ждём
  function picLoad(u) {
    let p = PIC.go.get(u);
    if (!p) PIC.go.set(u, p = new Promise((ok) => {
      const end = (good) => { PIC.go.delete(u); if (good) { PIC.ok.add(u); PIC.bad.delete(u); } else PIC.bad.set(u, Date.now()); ok(); picSweep(); };
      const go = (k) => {
        const m = new Image(); m.fetchPriority = "high";   // наряд на Клаве важнее плиток гардероба: на сайте 1,5 с вместо 3–4 (1.01.2027)
        m.onload = () => { const f = () => end(true); if (m.decode) Promise.race([m.decode(), new Promise((r) => setTimeout(r, 1500))]).then(f, f); else f(); };
        m.onerror = () => { PIC.re.add(u); if (k < 3) setTimeout(go, [700, 1800, 4000][k], k + 1); else end(false); };
        m.src = u;
      };
      go(0);
    }));
    return p;
  }
  // промис, пока картинки этого рисунка в пути; всё на месте — null
  function picsWait(html) { const l = picUrls(html).filter(picMiss); return l.length ? Promise.all(l.map(picLoad)) : null; }
  // картинка пришла не с первой попытки — рисунок, который её не дождался, берёт её заново
  function picsFix(svg) {
    if (PIC.re.size) for (const im of svg.querySelectorAll("image")) { const u = im.getAttribute("href"); if (PIC.re.has(u) && PIC.ok.has(u)) { im.removeAttribute("href"); im.setAttribute("href", u); } }
  }
  // Окраска волос и маски — только там, где их видно. Телефон держит каждую окрашенную картинку в памяти целиком и в нескольких копиях:
  // в «Лице» это 11 карточек с глазами по 200 МБ на причёску, и айфон закрывал раздел (исправлено 2.01.2027).
  // Рамка = кусок листа, который вырезает clip-path, а на крупном плане ещё и вид карточки с запасом: o.tile — плитка ровно по виду,
  // в окнах примерки рисунок бывает шире вида. Живую Клаву и рост по виду не режем: её волосы видны и за краем рисунка
  const fxNum = (t, k) => { const m = new RegExp(`\\s${k}="(-?[\\d.]+)"`).exec(t); return m ? +m[1] : NaN; };
  const fxBox = (t) => { const x = fxNum(t, "x"), y = fxNum(t, "y"); return [x, y, x + fxNum(t, "width"), y + fxNum(t, "height")]; };
  const fxCut = (a, b) => (b ? [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])] : a);
  const fxFrame = (b) => { const x = Math.floor(b[0]), y = Math.floor(b[1]); return { x, y, width: Math.max(1, Math.ceil(b[2]) - x), height: Math.max(1, Math.ceil(b[3]) - y) }; };
  // вид с запасом kx, ky (доли ширины и высоты) — симметрично оси лица: часть волос нарисована отражением
  const fxSee = (x, y, w, h, kx, ky) => { const x0 = x - w * kx, x1 = x + w * (1 + kx); return [Math.min(x0, 784 - x1), y - h * ky, Math.max(x1, 784 - x0), y + h * (1 + ky)]; };
  function fxTrim(s, o) {
    if (!s.includes("<filter") && !s.includes("<mask")) return s;
    const box = fxBox, cut = fxCut, attr = (b) => Object.entries(fxFrame(b)).map(([k, v]) => `${k}="${v}"`).join(" ");
    let V = null;
    if (o.view && !o.live) {
      const [x, y, w, h] = o.view.split(/[\s,]+/).map(Number);
      if (w <= 870) V = fxSee(x, y, w, h, o.tile ? 0.04 : 0.6, o.tile ? 0.04 : 0.25);
    }
    const all = (b) => (V ? ` data-b="${b.map((v) => Math.round(v)).join(" ")}"` : "");   // рамка до обрезки по виду — для fxFit
    const clip = {}, use = {};
    for (const m of s.matchAll(/<clipPath id="([^"]+)">(<rect [^>]*\/>)<\/clipPath>/g)) clip[m[1]] = box(m[2]);
    for (const [t] of s.matchAll(/<image\b[^>]*>/g)) {
      const f = /\sfilter="url\(#([^)]+)\)"/.exec(t); if (!f) continue;
      const c = /\sclip-path="url\(#([^)]+)\)"/.exec(t), b = cut(box(t), c && clip[c[1]]), p = use[f[1]];
      use[f[1]] = p ? [Math.min(p[0], b[0]), Math.min(p[1], b[1]), Math.max(p[2], b[2]), Math.max(p[3], b[3])] : b;
    }
    s = s.replace(/(<filter id="([^"]+)"[^>]*?) x="0" y="0" width="1" height="1">/g, (was, head, id) => (use[id] && use[id].every(Number.isFinite) ? `${head} filterUnits="userSpaceOnUse"${all(use[id])} ${attr(cut(use[id], V))}>` : was));
    return V ? s.replace(/(<mask id="[^"]+" maskUnits="userSpaceOnUse") (x="[^"]+" y="[^"]+" width="[^"]+" height="[^"]+")>/g, (was, head, q) => `${head}${all(box(" " + q))} ${attr(cut(box(" " + q), V))}>`) : s;
  }
  // готовый рисунок приблизили или подвинули («Макияж» в салоне): рамки — под то, что видно теперь
  function fxFit(svg) {
    const L = svg ? svg.querySelectorAll("[data-b]") : [], m = L.length && svg.getScreenCTM(), r = m && svg.getBoundingClientRect(); if (!r || !r.width || !m.a) return;
    const at = [(r.left - m.e) / m.a, (r.top - m.f) / m.d, r.width / m.a, r.height / m.d], need = fxSee(...at, 0, 0), want = fxSee(...at, 0.3, 0.3);
    const S = (b) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
    for (const e of L) {
      const b = e.dataset.b.split(" ").map(Number), g = (k) => +e.getAttribute(k), now = [g("x"), g("y"), g("x") + g("width"), g("y") + g("height")], n = fxCut(b, need), w = fxCut(b, want);
      if (now[0] <= n[0] && now[1] <= n[1] && now[2] >= n[2] && now[3] >= n[3] && S(now) < 4 * Math.max(1, S(w))) continue;
      const f = fxFrame(w); for (const k in f) e.setAttribute(k, f[k]);
    }
  }
  function picMark(s, view) {
    if (typeof Image === "undefined" || typeof document === "undefined") return s;
    const miss = picUrls(s).filter(picMiss); if (!miss.length) return s;
    miss.forEach(picLoad);
    const [x, y, w, h] = view.split(/[\s,]+/).map(Number), f = Math.round(Math.min(w * 0.125, h * 0.06));
    s = s.replace(/<\/svg>$/, `<g class="kl-w" display="none"><text x="${x + w / 2}" y="${Math.round(y + h * 0.55)}" text-anchor="middle" font-family="Mont, sans-serif" font-weight="900" font-size="${f}" fill="#E0245E" stroke="#FFFFFF" stroke-width="${Math.round(f * 0.22)}" stroke-linejoin="round" paint-order="stroke">Наряжаюсь…</text></g></svg>`);
    return /^<svg [^>]*class="/.test(s) ? s.replace('class="', 'class="kl-wait ') : s.replace("<svg ", '<svg class="kl-wait" ');
  }
  const picW8 = typeof document === "undefined" ? [] : document.getElementsByClassName("kl-wait"), picSeen = new WeakMap();
  function picSweep() {
    for (const el of [...picW8]) {
      let r = picSeen.get(el);
      if (!r) picSeen.set(el, r = { t: Date.now(), u: [...el.querySelectorAll("image")].map((im) => im.getAttribute("href")) });
      if (Date.now() - r.t > PIC.max || !r.u.some((u) => PIC.go.has(u))) { picsFix(el); el.classList.remove("kl-wait"); }
    }
  }
  if (typeof document !== "undefined") {
    if (window.MutationObserver) new MutationObserver(() => { if (picW8.length) picSweep(); }).observe(document.documentElement, { childList: true, subtree: true });
    setInterval(() => { if (picW8.length) picSweep(); }, 500);
  }
  const AURA_DEFS = `<defs><radialGradient id="aura"><stop offset="0" stop-color="#FFE9A8" stop-opacity="0.95"/><stop offset="0.6" stop-color="#FFD1EA" stop-opacity="0.5"/><stop offset="1" stop-color="#FFD1EA" stop-opacity="0"/></radialGradient></defs>`;

  // ---------------- Клава со спины (для поворота на 360°) ----------------
  // Рисуем как видит зритель за её спиной: всё несимметричное (бантик, гнездо с палочкой) отражено.
  const MIRROR = (s) => `<g transform="translate(784 0) scale(-1 1)">${s}</g>`;
  // со спины: тот же наряд без деталей спереди (карманы, принты, лацканы); руки симметричные
  function torsoBack(kind, color) {
    return KB.outfit(kind, color, "low", true) + KB.armsSkin() + KB.outfit(kind, color, "up", true);
  }
  // сумка со спины: ремень через спину, под волосами. В настоящем виде со спины (салон 360°) она в другой руке
  // и на другом плече, то есть зеркально; текстуру со спины 3D-«Цветочный» сам показывает зеркально (фигурка
  // поворачивается, как бумажная карточка), поэтому там сумка нарисована как спереди (paper) — на экране она тоже в другой руке
  const bagBack = (W0, IT, paper) => { const AO = armsOf(W0), W = AO && AO !== W0.dress ? Object.assign({}, W0, { dress: AO }) : W0; return !W.bag || !IT ? "" : AO && window.Maison ? W.dress.br ? bagAside(W, () => bagSide(W, IT, paper), !paper, { back: true, paper }) : bagInFist(W, () => bagSide(W, IT, paper), !paper) : bagSide(W, IT, paper); };
  const bagSide = (W, IT, paper) => {
    const a = IT.art(W.bag, { back: true, paper });
    if (W.bag.maison || W.bag.custom) return a;   // «Сияние 20» и ателье: glow.js сам отражает перед, когда надо
    if (W.bag.t === "y") return paper ? MIRROR(a) : a;   // вещь «Сияния»: её вид со спины уже отражён (bk) — для 3D-карточки возвращаем как спереди
    return paper ? a : MIRROR(a);
  };
  function klavaBackSVG(o) {
    if (o.full) {   // в полный рост (3D-«Цветочный»): ноги, низ одежды и обувь — как спереди (они почти симметричны), голова и плечи — со спины
      const strip = (x) => x.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
      // спереди берём только низ: без ключиц и коленок (backBody) и без сумки — её рисует вид со спины (под волосами)
      const W = o.wear || {}, IT = window.KlavaItems, wf = Object.assign({}, W);
      delete wf.bag; delete wf.hand; if (W.bag && W.dress) wf.hideLookBag = true; if (W.hand) wf.hadHand = true;   // вещь в руке («Сияние») со спины не видна
      // причёски из бьюти-процедур со спины рисуются целиком сами — спереди их не подкладываем (иначе хвост и макушка видны дважды)
      const front = klavaSVG(Object.assign({}, o, { full: true, view: VIEW_FULL, aura: 0, overBody: null, noHair: !!hx(styleOf(o.hairStyle)), backBody: true, wear: wf }));
      const back = klavaBackSVG(Object.assign({}, o, { full: false, view: VIEW_FULL, aura: 0, overBody: o.overBack, paper: true })), id = "bf" + (++gid);
      // вид со спины обрезан на y 1540 (ниже — ноги спереди): низ сумки в руке дорисовываем поверх ног, чтобы её не срезало
      // (с 1536 — та же сумка поверх той же, чтобы на 1540 не было светлой полоски)
      const bag = bagBack(W, IT, true), id2 = "bh" + (++gid);
      const low = bag ? `<mask id="${id2}" maskUnits="userSpaceOnUse" x="-300" y="1536" width="1400" height="1704"><rect x="-300" y="1536" width="1400" height="1704" fill="#fff"/></mask><g mask="url(#${id2})">${bag}</g>` : "";
      // длинная причёска-картинка «Сияния» бывает ниже пояса: её низ (под обрезкой спины) — поверх ног, иначе обрезана по прямой.
      // Низ начинается на 4 единицы выше обрезки спины (те же волосы поверх тех же), чтобы на 1540 не было щели
      const GH = hx(styleOf(o.hairStyle)), tail = GH && GH.glow ? `<clipPath id="${id}t"><rect x="-300" y="1536" width="1400" height="1604"/></clipPath><g clip-path="url(#${id}t)">${GH.view()}</g>` : "";
      // спину обрезаем маской, а не clip-path: обрезка clip-path сглаживает край у каждой фигуры по отдельности, и на y 1540
      // сквозь спину проступала светлая полоска (кожа под одеждой, фон). Маска обрезает спину целиком — шва нет
      return `<svg viewBox="${o.view || VIEW_FULL}" xmlns="http://www.w3.org/2000/svg">${strip(front)}<mask id="${id}" maskUnits="userSpaceOnUse" x="-300" y="-400" width="1400" height="1940"><rect x="-300" y="-400" width="1400" height="1940" fill="#fff"/></mask><g mask="url(#${id})">${strip(back)}</g>${tail}${low}</svg>`;
    }
    o = Object.assign({}, o, { hairStyle: styleOf(o.hairStyle) });
    const baseHair = o.hairStyle === "nest" ? "#F5A3C8" : o.hairColor || (o.hairStyle === "serial" ? SERIAL.col : "#FF8CC4");
    const hc = window.KlavaGlow?.isDye(baseHair) ? hairLight(baseHair,o.hairTune?.[0]??50) : baseHair;
    const hd = shade(hc, -0.2), hl = shade(hc, 0.4);
    // волосы из сериала со спины — прямые длинные того же цвета (спины Клавы в сериале нет)
    const HX = hx(o.hairStyle);
    const long = HX ? !!HX.long : ["long", "waves", "serial"].includes(o.hairStyle);
    const g = [];
    if (o.aura >= 50 && window.Empire && Empire.E) g.push(Empire.E.halo(o.live)); else if (o.aura >= 40 && window.Empire && Empire.D) g.push(Empire.D.halo(o.live)); else if (o.aura >= 30 && window.Empire) g.push(Empire.halo(o.live));
    else if (o.aura > 0) g.push(`<circle cx="392" cy="600" r="${520 + Math.min(o.aura, 30) * 6}" fill="url(#aura)"/>`);
    const W = o.wear || {}, IT = window.KlavaItems;
    // вещи-картинки «Сияния» со спины — своя картинка bk (glow.js); она уже нарисована «как видно сзади» — не отражаем
    const GL = IT && window.KlavaGlow, gc = GL ? { dome: GL.dome(o) } : null;
    const AO = GL && armsOf(W), fist = AO && AO.fist, fid = "bk" + (++gid);
    const jk = GL && W.coat && window.Maison && Maison.jacket ? Maison.jacket(W.coat) : null, inJ = (s) => { if (!jk || !s) return s; const id = "jk" + (++gid); return `<clipPath id="${id}"><path d="${jk.c}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
    g.push(fist ? `<clipPath id="${fid}"><path d="${AO.clip}"/></clipPath><g clip-path="url(#${fid})">${KB.skin(true)}</g>` : inJ(KB.skin(true)) + (jk && jk.n ? P(jk.n, "none", OL, 9) : ""));   // со спины: без ключиц, пупка и коленок; у образа со своими руками — только шея и ноги
    const H = GL && GL.halfOf ? GL.halfOf(W) : "", lookBot = H === "bottom", whole = H ? "" : wholeLook(W.dress);   // как спереди: от раздельного образа осталась половина
    const cloth = IT && (lookBot ? W.top : W.dress || W.top);
    const isDress = cloth ? !!W.dress && !H : KB.DRESS_OUTFITS.includes(o.outfit), bot = !isDress && !lookBot && IT && W.bottom;
    const own = !!(!isDress && !bot && !lookBot && cloth && GL && GL.ownBottom && GL.ownBottom(cloth));   // как спереди: шорты y019 вместо джинсов
    const bkc = { back: true, paper: !!o.paper };
    g.push(bot ? IT.art(bot, { ...bkc }) : lookBot ? GL.half(W.dress, "bottom", bkc) : isDress || own ? "" : KB.defaultPants(o.stage || 0));
    const coat = GL && W.coat ? [GL.art(W.coat, { part: "low", ...bkc }), GL.art(W.coat, { part: "up", ...bkc })] : ["", ""];
    // как спереди: под курткой «Сияния» верх из сундука рисуется целиком до неё (у вещи «Сияния» — куртка между спиной и рукавами)
    const uc = GL && W.coat ? (s, low) => underCoat(s, low, whole) : (s) => s, bk = (part) => H === "top" ? GL.half(W.dress, "top", { part, ...bkc }) : IT.art(cloth, { part, ...bkc, noSet: !!bot || lookBot, coat: !!W.coat });   // под курткой — без торчащих рукавов
    const lowB = cloth ? (isDress && !whole ? bk("low") : uc(bk("low"), true)) : "";   // спина верха «Сияния» нарисована вместе с рукавами
    g.push(cloth && cloth.t === "y" && !cloth.maison ? inJ(lowB) + coat[0] + inJ(KB.armsSkin() + uc(bk("up"))) + coat[1]
      : cloth ? inJ(lowB + (fist ? "" : KB.armsSkin()) + uc(bk("up"))) + coat[0] + coat[1]
      : inJ(torsoBack(o.outfit, o.outfitColor)) + coat[0] + coat[1]);
    g.push(bagBack(W, IT, o.paper));   // сумка: ремень через спину, под волосами
    if (GL && !W.bag && W.dress && W.dress.key24) g.push(GL.extra(W, "bag", { ...gc, back: true, paper: !!o.paper }));   // сумка образа ★20 — отдельный слой
    if (o.overBody) g.push(o.overBody);   // со спины: пояс и бант фартука (под волосами)
    const earB = o.earShape ? earShaped(o.earShape) : "";
    if (earB) g.push(earB + MIRROR(earB));
    else for (const x of [122, 662]) g.push(E(x, 470, 40, 58, SKIN) + P(`M ${x + (x < 400 ? -12 : 12)},445 Q ${x},470 ${x + (x < 400 ? -12 : 12)},498`, "none", SKIN_D, 7));
    // затылок: волосы закрывают всю голову; пряди расходятся от макушки
    const crownStrands = (y) => [[300, 262, 0], [484, 522, 0], [210, 150, 60], [574, 634, 60], [392, 392, 30]]
      .map(([qx, ex, dy]) => P(`M 392,96 Q ${qx},290 ${ex},${y - dy}`, "none", hd, 6)).join("");
    if (HX && HX.view) {
      const hv = HX.view(HX.glow ? [baseHair,hc] : hc, hd, hl, W.head && IT ? IT.hidesNest(W.head) : o.head === "cap" || o.head === "hat");
      // шляпа с полями (и высокая кепка или берет) и со спины прячет волосы над собой, как спереди
      curCut = PHOTO[o.hairStyle] || HX.glow ? headCut(o, W.head && IT ? W.head.kind : o.head === "hat" ? "hat" : "", true) : "";
      const mid = "hv" + (++gid);
      g.push(curCut ? cutMask(mid) + `<g mask="url(#${mid})">${hv}</g>` : hv);
      curCut = "";
    }
    else if (long) {
      let hb = hairLongBack(hc, hd, hl, o.hairStyle === "waves");
      // со спины волосы — сплошной занавес: закрываем вырез между прядями, низ — зубчиками как у боковых
      const zz = "L 640,1110 L 604,1132 L 568,1106 L 532,1136 L 496,1106 L 460,1136 L 424,1106 L 392,1136 L 360,1106 L 324,1136 L 288,1106 L 252,1136 L 216,1106 L 180,1132 L 144,1110";
      hb += `<path d="M 166,760 L 618,760 ${zz} Z" fill="${hc}"/>` + P(`M 640,1110 ${zz.slice(11)}`);
      hb += crownStrands(1080);
      hb += P("M 250,150 Q 392,96 534,150", "none", hl, 16) + P("M 300,210 Q 392,180 484,210", "none", hl, 10);
      // волосы из сериала спереди до пояса и шире — сзади такие же: тот же занавес, только длиннее и чуть шире
      g.push(o.hairStyle === "serial" ? `<g transform="translate(392 -14) scale(1.05 1.215) translate(-392 14)">${hb}</g>` : hb);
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
    const hides = W.head && IT ? IT.hidesNest(W.head) : o.head === "cap" || o.head === "hat";
    g.push(`<g data-glitter="${o.hairStyle}">${shine(o)}</g>`);
    if (o.hairStyle === "nest" && !hides) g.push(MIRROR(nest(hc, hd)));
    if (GL) g.push((GL.backsBk ? GL.backsBk(W, gc) : MIRROR(GL.backs(W, gc))) + (W.hacc ? GL.art(W.hacc, Object.assign({ back: true, paper: !!o.paper }, gc)) : ""));   // крылья и банты — сзади видно поверх волос
    if (GL && W.dress && W.dress.img && W.dress.img.parts && W.dress.img.parts.headbk && !W.head) g.push(GL.extra(W, "head", {under:true,dome:gc.dome}));
    if (W.head && IT) { g.push(GL && W.head.t === "y" ? GL.art(W.head, Object.assign({ back: true, paper: !!o.paper }, gc)) : MIRROR(IT.art(W.head, { nest: o.hairStyle === "nest", back: true, fit: headFit(o, W.head.kind) }))); return fxTrim(retone(`<svg viewBox="${o.view || VIEW}" xmlns="http://www.w3.org/2000/svg">${AURA_DEFS}${g.join("")}</svg>`, o.skinTone), o); }
    if (o.head === "cap") g.push(fitG(P("M 130,330 C 120,60 664,60 654,330 Q 392,300 130,330 Z", "#2B2230", OL, 9)
      + P("M 392,112 L 392,300 M 260,140 Q 300,220 296,316 M 524,140 Q 484,220 488,316", "none", "#3B3242", 6)
      + P("M 336,322 Q 392,252 448,322 Q 392,310 336,322 Z", hc, OL, 6) + P("M 340,316 L 444,316", "none", "#E8B931", 7)
      + C(392, 108, 10, "#3B3242", OL, 5), headFit(o, "dcap")));
    else if (o.head) g.push(fitG(MIRROR(headwear(o.head, o.hairStyle === "nest")), headFit(o, o.head)));
    return fxTrim(retone(`<svg viewBox="${o.view || VIEW}" xmlns="http://www.w3.org/2000/svg">${AURA_DEFS}${g.join("")}</svg>`, o.skinTone), o);
  }

  // ---------------- Жора ----------------
  // Жора; wear — наряд за лайки: bow (бабочка), glasses (тёмные очки), party (колпак), crown (корона).
  // st — самочувствие из «Дома» (обновление 16.12): { sleep, tired, sad, hungry, dirty }. Без st Жора такой же, как всегда
  function zhoraSVG(wear, st) {
    const z = st || {}, droop = !z.sleep && !!(z.sad || z.hungry || z.tired);   // поник: хохолок опущен
    const hat = wear === "party" || wear === "crown";   // под шапкой хохолок не торчит
    const fea = (d) => `${P(d, "none", OL, 12)}${P(d, "none", "#F6D55C", 6)}`;
    const crest = hat ? "" : droop ? `${fea("M 100,40 Q 80,16 62,20")}${fea("M 112,40 Q 104,12 84,6")}` : `${P("M 100,40 Q 80,0 96,-6", "none", OL, 12)}${P("M 100,40 Q 80,0 96,-6", "none", "#F6D55C", 6)}
      ${P("M 112,40 Q 112,4 130,0", "none", OL, 12)}${P("M 112,40 Q 112,4 130,0", "none", "#F6D55C", 6)}`;
    // глаз: спит — закрыт дугой, устал или грустит — веко наполовину опущено; бровка домиком — грустит или голодный
    let eye = `${C(118, 76, 11, OL, OL, 1)}${C(121, 72, 4, "#FFFFFF", "none", 0)}`;
    if (z.sleep) eye = P("M 106,74 Q 118,86 130,74", "none", OL, 6);
    else if (z.tired || z.sad) eye += `<path d="M 104,77 A 14 14 0 0 1 132,77 Z" fill="#F6D55C"/>` + P("M 105,77 L 131,77", "none", OL, 5);
    let care = "";
    if (!z.sleep && (z.sad || z.hungry)) care += P("M 104,58 L 128,50", "none", OL, 5);
    if (z.dirty) {   // чумазый и взъерошенный: пятна на пёрышках и торчащие перья
      const sp = (x, y, rx, ry, op) => E(x, y, rx, ry, CARE_DIRT, "none", 0, `opacity="${op}"`);
      care += sp(90, 178, 13, 8, 0.5) + sp(128, 196, 9, 6, 0.45) + sp(76, 100, 9, 6, 0.45) + sp(134, 150, 7, 5, 0.4)
        + P("M 58,146 L 44,140 M 56,166 L 42,168 M 60,186 L 48,194 M 152,140 L 166,132 M 156,166 L 170,168", "none", OL, 5);
    }
    if (z.sleep) care += `<g class="kl-zz" fill="#A9C8FF" stroke="${OL}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="Mont, Arial Black, Arial, sans-serif" font-weight="900">`
      + `<text x="150" y="34" font-size="38">Z</text><text x="176" y="8" font-size="27">z</text></g>`;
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
      ${eye}
      ${P("M 150,82 Q 176,92 154,112 Q 146,100 150,82 Z", "#B8A9A2", OL, 6)}
      ${top}${care}
    </svg>`;
  }

  // картинки волос из сериала — сразу в память: при перерисовке Клава берёт их оттуда и не мигает без волос
  SERIAL.pre = [SERIAL.href, SERIAL.back].map((src) => {
    const im = new Image(); im.src = src;
    if (im.decode) im.decode().catch(() => {});
    return im;
  });
  // попала ли точка (в единицах рисунка) в волосы из сериала. Картинка ловит нажатия всем прямоугольником,
  // даже на лице, поэтому смотрим её прозрачность в этой точке (по уменьшенной вчетверо копии). back — тёмный силуэт
  const hitMaps = [];
  function serialHit(x, y, back, href) {
    if (href && href.indexOf("hp_") >= 0) return photoHit(x, y, href);
    const i = back ? 1 : 0, im = SERIAL.pre[i];
    if (!im.complete || !im.naturalWidth) return false;
    if (!hitMaps[i]) {
      const w = Math.ceil(im.naturalWidth / 4), h = Math.ceil(im.naturalHeight / 4), c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d"); g.drawImage(im, 0, 0, w, h);
      hitMaps[i] = { w, h, a: g.getImageData(0, 0, w, h).data };
    }
    const m = hitMaps[i], [x0, y0, x1, y1] = SERIAL.box, [fx, fy] = SERIAL.face, k = SERIAL.k;
    const u = Math.floor((x - 392 - (x0 - fx) * k) / ((x1 - x0) * k) * m.w), v = Math.floor((y - 455 - (y0 - fy) * k) / ((y1 - y0) * k) * m.h);
    return u >= 0 && v >= 0 && u < m.w && v < m.h && m.a[(v * m.w + u) * 4 + 3] > 100;
  }

  // Краска на причёсках «Сияния»: серая заготовка с тонами как у причёсок салона красится целиком,
  // а банты, цветы и заколки лежат поверх отдельным слоем и остаются своего цвета
  const DYE_ART = { "k24-p15.webp": ["s20/h15t.webp", "s20/h15a.webp"], "line12.webp": ["s20/h12t.webp", "s20/h12a.webp"] };
  const DYE_ACC = ["8_136", "8_172", "8_174", "8_176", "9_78", "9_80", "9_82", "9_134", "9_136"];
  function dyeArt(href) {
    const m = /^assets\/hairfix7\/s([\d_]+)\.webp$/.exec(href);
    return DYE_ART[href] || (m ? [`assets/hairfix7/t${m[1]}.webp`, DYE_ACC.includes(m[1]) ? `s20/ha${m[1]}.webp` : ""] : [href, ""]);
  }
  // каким станет ровный серый тон v (0…255) под этой краской — то же, что посчитала бы окраска
  const dyeTone = (st, v) => { const t = v / 255 * (st.length - 1), i = Math.min(st.length - 2, Math.floor(t)); return mixHex(st[i], st[i + 1], t - i); };
  function dyeGlow(svg, hc) {
    if (!svg) return svg;
    const id = "dye" + (++gid), stops = photoStops(okHex(hc));
    const table = k => stops.map(c => ((parseInt(c.slice(1),16) >> k & 255)/255).toFixed(4)).join(" ");
    const f = `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feComponentTransfer><feFuncR type="table" tableValues="${table(16)}"/><feFuncG type="table" tableValues="${table(8)}"/><feFuncB type="table" tableValues="${table(0)}"/></feComponentTransfer></filter>`;
    return f + svg.replace(/<image\b[^>]*>/, (im) => {
      const href = (/href="([^"]+)"/.exec(im) || [])[1] || "", [base, acc] = dyeArt(href);
      return im.replace(href, base).replace("<image", `<image filter="url(#${id})"`) + (acc ? im.replace(href, acc) : "");
    }).replace(/<ellipse\b[^>]*>/g, (el) => el.includes(' fill="#4d4d4d"') ? el.replace(' fill="#4d4d4d"', ` data-dye="77" fill="${dyeTone(stops, 77)}"`) : el.replace("<ellipse", `<ellipse filter="url(#${id})"`));
  }
  // Затылок для причёсок-картинок без своего вида со спины: гладкие пряди салона в цвет волос с мягким краем
  function backCap(hc, cy, rx, ry) {
    const id = "bcap" + (++gid);
    return `<radialGradient id="${id}g"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="-100" width="784" height="1200"><ellipse cx="392" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id}g)"/></mask>`
      + `<g mask="url(#${id})">${dyeGlow(`<image href="${photoSrc("silk", "_v")}" ${photoRect("silk", "_v")}/>`, hc)}</g>`;
  }
  // Длинные волосы со спины: пряди под вырезом на картинке (x0..x1, y0..y1), чтобы сквозь волосы не было видно шею и спину
  function backFill(hc, x0, x1, y0, y1) {
    return `<svg x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" viewBox="130 520 460 850" preserveAspectRatio="none" overflow="hidden">${dyeGlow(`<image href="${photoSrc("silk", "_v")}" width="720" height="1400"/>`, hc)}</svg>`;
  }
  function liveDye(el,color,tuning){
    const group=el.querySelector("[data-glitter]");
    const filters=el.querySelectorAll('filter[id^="dye"]');
    if(!group||!filters.length)return false;
    const stops=photoStops(hairLight(color,tuning[0]));
    for(const filter of filters)for(const [i,ch] of ["R","G","B"].entries()){
      const table=stops.map(c=>((parseInt(c.slice(1),16)>>(16-8*i)&255)/255).toFixed(4)).join(" ");
      filter.querySelector("feFunc"+ch).setAttribute("tableValues",table);
    }
    for(const e of el.querySelectorAll("[data-dye]"))e.setAttribute("fill",dyeTone(stops,+e.dataset.dye));
    group.innerHTML=shine({hairColor:color,hairStyle:group.dataset.glitter,hairTune:tuning});
    return true;
  }
  window.KlavaArt = { faceTile, fxFit, pics: PIC, picsWait, picsFix, liveDye, dyeGlow, backCap, backFill, klavaSVG, klavaBackSVG, zhoraSVG, shade, sticker, serialHit, headDome, headFit,
    // для вещей из сундуков (items.js): те же кисти и мерки тела
    h: { P, E, C, shade, sparkle, MIRROR: (x) => MIRROR(x), OL, SW, SKIN, SKIN_D, VIEW_FULL, gid: () => ++gid },
    SERIAL };
})();

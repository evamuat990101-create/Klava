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
  function eye(cx, cy, kind, iris, style, gz) {
    if (kind === "happy") return P(`M ${cx - 46},${cy + 14} Q ${cx},${cy - 42} ${cx + 46},${cy + 14}`, "none", OL, 13);
    let r = 66, ir = 47, pr = 21, hl = 13;
    if (kind === "wide") { r = 74; ir = 27; pr = 12; hl = 7; }
    if (kind === "sparkle") { r = 70; ir = 52; pr = 22; hl = 17; }
    let g = "";
    const ist = style && IRIS_ST[style];   // радужка «вау» из бьюти-процедур
    if (ist) g += ist(cx, cy, r, ir, pr, hl, iris || IRIS);
    else {
      g += C(cx, cy, ir, iris || IRIS, OL, 3);
      if (iris && iris !== IRIS) g += C(cx, cy, ir * 0.72, shade(iris, 0.28), "none", 0, 'opacity="0.55"');   // у линз светлее к зрачку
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
  // кисть: свободные мазки, обрезанные по овалу лица
  function paint(list, inner) {
    if (!list || !list.length) return "";
    if (inner) return `<g opacity="0.88">` + list.map((p) => `<path d="${p.d}" fill="none" stroke="${p.c}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"/>`).join("") + "</g>";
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
    return `<g data-hair="1">${def}<image href="${SERIAL.back}" ${serialRect()}${f}/></g>`;
  }
  // свой цвет волос: картинка перекрашивается по яркости (тени и блики остаются), свой ягодный — без фильтра
  function hairTint(hc) {
    if (isSerialCol(hc)) return null;
    const n = parseInt(hc.slice(1), 16), T = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255], c = 1.25, L = SERIAL.lum;
    const row = (t) => `${(0.2126 * t * c / L).toFixed(4)} ${(0.7152 * t * c / L).toFixed(4)} ${(0.0722 * t * c / L).toFixed(4)} 0 ${(t * (1 - c)).toFixed(4)}`;
    const id = "ht" + (++gid);
    return { id, def: `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix type="matrix" values="${T.map(row).join(" ")} 0 0 0 1 0"/></filter>` };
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

  // ---------------- одежда (торс) ----------------
  const BODY = "M 108,1320 L 142,975 Q 156,884 252,862 L 330,836 L 454,836 L 532,862 Q 628,884 642,975 L 676,1320 Z";
  // полный рост (гардероб): кофта до подола HEM, руки с варежками, ноги, обувь — как на модели персонажа
  const HEM = 1470, VIEW_FULL = "-110 -190 1004 2520";
  const BODY_FULL = "M 94,1470 L 142,975 Q 156,884 252,862 L 330,836 L 454,836 L 532,862 Q 628,884 642,975 L 690,1470 Z";
  // торс без рук: под платья и майки (руки тогда рисуются отдельно, тонкие)
  const TORSO_FULL = "M 150,990 Q 156,884 252,862 L 330,836 L 454,836 L 532,862 Q 628,884 634,990 L 572,1080 L 580,1480 L 204,1480 L 212,1080 Z";
  const LX = 292;   // центр левой ноги (правая — зеркально, 492)
  function torso(kind, color, full) {
    let g = "";
    const B = full ? BODY_FULL : BODY, H = full ? HEM : 1320;
    if (kind === "hoodie_dirty" || kind === "hoodie") {
      const h = color || "#B9A3E6", hd = shade(h, -0.12);
      g += P(B, h);
      if (full) g += P("M 99,1418 L 685,1418 L 690,1470 L 94,1470 Z", hd, OL, 7);
      g += P("M 292,842 Q 392,930 492,842 Q 470,880 392,890 Q 314,880 292,842 Z", hd);
      g += P(full ? "M 255,1180 L 529,1180 L 552,1380 L 232,1380 Z" : "M 255,1180 L 529,1180 L 560,1320 L 224,1320 Z", hd, OL, 7);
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
      g += P(B, s);
      g += P("M 300,842 Q 392,906 484,842", "none", sd, 14) + P("M 300,842 Q 392,906 484,842", "none", OL, 6);
      for (const x of [250, 330, 454, 534])
        g += P(`M ${x},960 q 16,28 0,56 t 0,56 t 0,56 t 0,56 t 0,56${full ? " t 0,56 t 0,56 t 0,56" : ""}`, "none", sd, 6);
      g += full ? P("M 99,1418 L 685,1418 L 690,1470 L 94,1470 Z", sd, OL, 7) : P("M 128,1280 L 656,1280", "none", sd, 10);
      return g;
    }
    if (kind === "blazer" || kind === "leather") {
      const j = kind === "leather" ? "#2C2933" : (color || "#E9B9AE");
      const jl = kind === "leather" ? "#47414F" : shade(j, 0.18);
      g += P(B, j);
      g += P(`M 330,836 L 454,836 L 454,${H} L 330,${H} Z`, "#FFFFFF", OL, 7);
      g += P(`M 330,836 L 262,900 L 318,960 L 300,1000 L 342,1150 L 330,${H} L 300,${H} L 290,900 Z`, jl, OL, 7);
      g += P(`M 454,836 L 522,900 L 466,960 L 484,1000 L 442,1150 L 454,${H} L 484,${H} L 494,900 Z`, jl, OL, 7);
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
      g += P(full ? TORSO_FULL : BODY, SKIN);
      g += P("M 250,870 L 262,1010", "none", OL, 12) + P("M 534,870 L 522,1010", "none", OL, 12);
      if (full) {   // корсаж и пышная юбка до середины икры, как на модели «Вау»
        g += P("M 58,1960 L 148,1296 L 168,1030 Q 250,970 330,1000 Q 392,1030 454,1000 Q 534,970 616,1030 L 636,1296 L 726,1960 Q 392,2004 58,1960 Z", dcol);
        g += P("M 148,1296 Q 392,1318 636,1296", "none", OL, 7);
        for (const [a, b] of [[[260, 1330], [196, 1950]], [[392, 1330], [392, 1984]], [[524, 1330], [588, 1950]]]) g += P(`M ${a} L ${b}`, "none", shade(dcol, -0.18), 6);
        g += P("M 560,1360 Q 620,1640 654,1900", "none", dl, 10, 'opacity="0.7"');
      } else g += P("M 140,1320 L 168,1030 Q 250,970 330,1000 Q 392,1030 454,1000 Q 534,970 616,1030 L 644,1320 Z", dcol);
      g += P("M 230,1060 L 220,1300", "none", dl, 8) + P("M 560,1060 L 572,1300", "none", dl, 8);
      return g;
    }
    if (kind === "sundress") {   // сарафан в цветочек
      const c = color || "#A8D8F0", cd = shade(c, -0.15);
      g += P(full ? TORSO_FULL : BODY, SKIN);
      g += P("M 282,872 L 290,1010", "none", OL, 13) + P("M 282,872 L 290,1010", "none", c, 6);
      g += P("M 502,872 L 494,1010", "none", OL, 13) + P("M 502,872 L 494,1010", "none", c, 6);
      g += P(full ? "M 86,1880 L 136,1320 L 172,1010 Q 392,1036 612,1010 L 648,1320 L 698,1880 Q 392,1912 86,1880 Z" : "M 136,1320 L 172,1010 Q 392,1036 612,1010 L 648,1320 Z", c);
      g += P("M 176,1050 Q 392,1078 608,1050", "none", cd, 6);
      if (full) g += P("M 98,1820 Q 392,1856 686,1820", "none", cd, 6);
      const fl = (x, y, col) => { let f = ""; for (let k = 0; k < 5; k++) { const a = k * 1.2566; f += C(x + 13 * Math.cos(a), y + 13 * Math.sin(a), 9, col, "none", 0); } return f + C(x, y, 7, "#FFD166", "none", 0); };
      [[230, 1120], [330, 1210], [450, 1110], [550, 1200], [260, 1290], [400, 1300], [540, 1300], [390, 1160]]
        .concat(full ? [[200, 1420], [320, 1480], [470, 1440], [600, 1500], [250, 1620], [400, 1640], [560, 1660], [170, 1760], [330, 1780], [480, 1790], [630, 1760]] : [])
        .forEach(([x, y], i) => { g += fl(x, y, i % 2 ? "#FFFFFF" : "#FF9FC4"); });
      return g;
    }
    if (kind === "polka") {   // ретро-платье в горошек с белым воротничком
      const c = color || "#E84F5E";
      // в полный рост: рукава до запястья, между ними юбка до колена
      g += P(full ? "M 94,1470 L 142,975 Q 156,884 252,862 L 330,836 L 454,836 L 532,862 Q 628,884 642,975 L 690,1470 L 606,1470 L 676,1860 Q 392,1890 108,1860 L 178,1470 Z" : BODY, c);
      if (full) g += P("M 196,1300 Q 392,1320 588,1300", "none", shade(c, -0.2), 7);
      for (let y = 940, r = 0; y < (full ? 1860 : 1320); y += 62, r++)
        for (let x = 170 + (r % 2) * 40; x < 640; x += 80) if (!full || y < 1450 || (x > 150 + (y - 1470) * 0.18 && x < 634 - (y - 1470) * 0.18)) g += C(x, y, 13, "#FFFFFF", "none", 0);
      g += P("M 330,840 Q 268,880 300,930 Q 352,944 392,880 Z", "#FFFFFF", OL, 7);
      g += P("M 454,840 Q 516,880 484,930 Q 432,944 392,880 Z", "#FFFFFF", OL, 7);
      g += P("M 372,900 L 352,884 L 352,920 Z M 412,900 L 432,884 L 432,920 Z", c, OL, 5) + C(392, 902, 9, c, OL, 5);
      return g;
    }
    if (kind === "offshoulder") {   // платье с открытыми плечами и воланом
      const c = color || "#B79CF0", cl = shade(c, 0.35);
      g += P(full ? TORSO_FULL : BODY, SKIN);
      g += P(full ? "M 80,1880 L 124,1320 L 150,980 Q 392,1030 634,980 L 660,1320 L 704,1880 Q 392,1914 80,1880 Z" : "M 124,1320 L 150,980 Q 392,1030 634,980 L 660,1320 Z", c);
      if (full) g += P("M 300,1340 L 270,1880 M 484,1340 L 514,1880", "none", shade(c, -0.15), 6);
      g += P("M 142,960 q 30,40 62,8 q 30,40 62,8 q 30,40 62,8 q 30,40 63,8 q 30,40 63,8 q 30,40 62,8 q 30,40 62,8 q 30,40 62,8 L 650,1030 Q 392,1080 136,1030 Z", cl, OL, 7);
      g += P("M 250,1120 L 240,1310", "none", shade(c, -0.15), 7) + P("M 534,1120 L 544,1310", "none", shade(c, -0.15), 7);
      return g;
    }
    if (kind === "sequin") {   // вечернее платье с пайетками
      const c = color || "#E8C15A", cl = shade(c, 0.45), cd = shade(c, -0.15);
      g += P(full ? TORSO_FULL : BODY, SKIN);
      g += P("M 262,880 L 300,1000", "none", OL, 11) + P("M 522,880 L 484,1000", "none", OL, 11);
      // в полный рост — вечернее платье в пол, «русалка»
      const D = full ? "M 96,2262 Q 196,2040 186,1700 L 146,1320 L 176,1010 Q 392,960 608,1010 L 638,1320 L 598,1700 Q 588,2040 688,2262 Q 392,2300 96,2262 Z" : "M 146,1320 L 176,1010 Q 392,960 608,1010 L 638,1320 Z";
      g += P(D, c);
      const id = "sq" + (++gid);
      g += `<clipPath id="${id}"><path d="${D}"/></clipPath><g clip-path="url(#${id})">`;
      for (let y = 1030, r = 0; y < (full ? 2290 : 1320); y += 34, r++)
        for (let x = (full ? 90 : 190) + (r % 2) * 22; x < (full ? 700 : 600); x += 44) g += C(x, y, 8, (x + y) % 3 ? cl : cd, "none", 0);
      g += `</g>` + P(D, "none");
      g += sparkle(232, 1080, 18) + sparkle(540, 1170, 22) + sparkle(380, 1270, 14);
      if (full) g += sparkle(250, 1700, 20) + sparkle(520, 1560, 16) + sparkle(420, 2050, 22) + sparkle(220, 2150, 14);
      return g;
    }
    return P(BODY, "#CCCCCC");
  }
  const SKIN_OUTFITS = ["dress", "sundress", "offshoulder", "sequin"];


  // ---------------- полный рост: руки, ноги, обувь ----------------
  // Левая сторона рисуется как есть, правая — зеркально (MIRROR). Ноги стоят на «полу» y≈2292.
  const DRESS_OUTFITS = ["dress", "sundress", "offshoulder", "sequin", "polka"];
  const OUT_SLEEVE = { hoodie_dirty: ["#B9A3E6", -0.12], hoodie: ["#B9A3E6", -0.12], sweater: ["#F1E4C8", -0.14], blazer: ["#E9B9AE", 0], leather: ["#2C2933", 0], polka: ["#E84F5E", 0] };
  // рука: "long" — рукав цвета c до запястья (cuff — манжета), "short" — короткий рукав, "none" — голая тонкая рука
  function armL(sleeve, c, cuff) {
    if (sleeve === "long") {
      let g = P("M 142,975 L 98,1446 L 186,1446 L 224,1062", c);
      if (cuff) g += P("M 101,1412 L 183,1412 L 186,1446 L 98,1446 Z", cuff, OL, 7);
      return g;
    }
    let g = P("M 152,992 L 122,1446 L 176,1446 L 210,1082", SKIN);
    if (sleeve === "short") g += P("M 150,980 L 132,1160 Q 172,1176 214,1168 L 222,1064", c);
    return g;
  }
  // варежка: большой палец смотрит к телу
  const HAND_L = () => E(184, 1482, 17, 24, SKIN) + P("M 104,1434 L 102,1500 Q 104,1556 144,1558 Q 184,1556 186,1500 L 184,1434 Z", SKIN)
    + P("M 128,1534 Q 144,1542 160,1534", "none", SKIN_D, 5);
  function arms(sleeve, c, cuff, full) {
    const one = (full ? HAND_L() : "") + armL(sleeve, c, cuff);
    return one + MIRROR(one);
  }
  // голые ноги от y до щиколотки
  const LEGS = (y) => { const l = P(`M ${LX - 25},${y} L ${LX - 23},2236 L ${LX + 23},2236 L ${LX + 25},${y}`, SKIN); return l + MIRROR(l); };
  // штаны по умолчанию: серые треники у «чучела», дальше голубые джинсы (как на модели персонажа)
  function defaultPants(stage) {
    const c = stage === 0 ? "#A8A4B4" : "#7FA6DA", d = shade(c, -0.14), l = shade(c, 0.28);
    let g = P("M 196,1420 L 588,1420 L 594,2240 L 400,2240 L 392,1668 L 384,2240 L 190,2240 Z", c);
    if (stage === 0) {
      g += P("M 192,2196 L 384,2196 M 400,2196 L 592,2196", "none", d, 7) + P("M 392,1440 L 392,1560", "none", d, 6)
        + P("M 360,1452 Q 352,1520 340,1540 M 424,1452 Q 432,1520 444,1540", "none", "#FFFFFF", 5) + E(300, 1820, 30, 16, d, "none", 0, 'opacity="0.5"');
    } else {
      g += P("M 236,1480 L 232,2228 M 548,1480 L 552,2228", "none", l, 6) + P("M 300,1700 L 298,2228 M 484,1700 L 486,2228", "none", d, 5);
      g += P("M 214,1470 Q 258,1500 300,1470 M 484,1470 Q 526,1500 570,1470", "none", d, 5);
    }
    return g;
  }
  // обувь по умолчанию: тапки-зайцы → белые кеды → телесные туфли к платью
  function sneakerL(c, sole, lace) {
    return P("M 386,2292 L 384,2220 L 262,2214 Q 232,2216 226,2240 Q 190,2248 188,2272 L 190,2292 Z", c)
      + P("M 190,2272 L 386,2272", "none", sole || "#D9D1DD", 9) + P("M 386,2292 L 190,2292", "none", OL, 9)
      + P("M 246,2236 L 274,2232 M 252,2252 L 280,2248", "none", lace || OL, 5);
  }
  function bunnyL() {
    return E(262, 2208, 15, 44, "#FFFFFF", OL, 7, 'transform="rotate(-12 262 2208)"') + E(262, 2210, 6, 28, "#FFB3C7", "none", 0, 'transform="rotate(-12 262 2208)"')
      + E(318, 2206, 15, 44, "#FFFFFF", OL, 7, 'transform="rotate(10 318 2206)"') + E(318, 2208, 6, 28, "#FFB3C7", "none", 0, 'transform="rotate(10 318 2206)"')
      + E(288, 2262, 104, 38, "#FFFFFF", OL, 8) + C(254, 2256, 6, OL, "none", 0) + C(318, 2256, 6, OL, "none", 0) + E(286, 2270, 9, 7, "#FF8FB3", "none", 0);
  }
  function heelL(c, deco) {   // лодочка на шпильке: носок наружу, каблук внутри (как на модели «Вау»), видна стопа
    return P("M 316,2262 L 328,2304", "none", OL, 14) + P("M 316,2262 L 328,2304", "none", shade(c, -0.25), 6)
      + P("M 269,2226 L 315,2226 L 324,2244 Q 296,2262 252,2258 Q 236,2252 252,2240 Z", SKIN)
      + P("M 198,2292 Q 190,2266 222,2256 L 256,2248 Q 292,2266 320,2238 L 330,2240 L 330,2266 Q 300,2284 262,2292 Z", c) + (deco || "");
  }
  function defaultShoes(stage, dress) {
    const one = stage === 0 ? bunnyL() : dress && stage >= 3 ? heelL("#E8B49A") : sneakerL("#FFFFFF");
    return one + MIRROR(one);
  }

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
    anime(cx, cy, r, ir, pr, hl, c) {   // перелив сверху вниз, тень от века, три блика и отсвет снизу
      const id = "ia" + (++gid);
      return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, -0.6)}"/><stop offset="0.5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.36)}"/></linearGradient>`
        + E(cx, cy + 2, f1(ir * 0.94), f1(ir * 1.1), `url(#${id})`, OL, 3)
        + E(cx, cy + 4, f1(pr * 0.8), f1(pr * 1.2), shade(c, -0.75), "none", 0)
        + E(cx, f1(cy + ir * 0.68), f1(ir * 0.5), f1(ir * 0.2), shade(c, 0.6), "none", 0, 'opacity="0.6"')
        + `<path d="M ${f1(cx - r * 0.93)},${f1(cy - r * 0.36)} A ${r} ${r} 0 0 1 ${f1(cx + r * 0.93)},${f1(cy - r * 0.36)} Q ${cx},${f1(cy - r * 0.6)} ${f1(cx - r * 0.93)},${f1(cy - r * 0.36)} Z" fill="#6E5A78" opacity="0.2"/>`
        + E(f1(cx + ir * 0.3), f1(cy - ir * 0.44), f1(hl * 1.3), f1(hl * 0.9), "#FFFFFF", "none", 0, `transform="rotate(-35 ${f1(cx + ir * 0.3)} ${f1(cy - ir * 0.44)})"`)
        + C(f1(cx - ir * 0.42), f1(cy + ir * 0.3), f1(hl * 0.55), "#FFFFFF", "none", 0) + C(f1(cx + ir * 0.5), f1(cy + ir * 0.26), f1(hl * 0.3), "#FFFFFF", "none", 0);
    },
    stars(cx, cy, r, ir, pr, hl, c) {   // зрачок-звезда и звёздные блики
      const id = "is" + (++gid), pc = shade(c, -0.75);
      return `<radialGradient id="${id}"><stop offset="0.15" stop-color="${shade(c, 0.45)}"/><stop offset="1" stop-color="${shade(c, -0.3)}"/></radialGradient>`
        + C(cx, cy, ir, `url(#${id})`, OL, 3)
        + `<path d="${star5D(cx, cy + 1, pr * 1.3, pr * 0.58)}" fill="${pc}" stroke="${pc}" stroke-width="3" stroke-linejoin="round"/>`
        + star4(cx + ir * 0.34, cy - ir * 0.36, hl * 1.55) + star4(cx - ir * 0.4, cy + ir * 0.36, hl * 0.8)
        + C(f1(cx + ir * 0.58), f1(cy + ir * 0.18), 2.6, "#FFFFFF", "none", 0) + C(f1(cx - ir * 0.12), f1(cy - ir * 0.66), 2.2, "#FFFFFF", "none", 0);
    },
    hearts(cx, cy, r, ir, pr, hl, c) {   // зрачок и блики — сердечки, радужка с розовым переливом
      const id = "ih" + (++gid), pk = mix(c, "#FF5C93", 0.35);
      return `<radialGradient id="${id}"><stop offset="0.1" stop-color="${shade(pk, 0.5)}"/><stop offset="1" stop-color="${shade(pk, -0.3)}"/></radialGradient>`
        + C(cx, cy, ir, `url(#${id})`, OL, 3)
        + `<path d="${heartD(cx, cy + 2, pr * 1.0)}" fill="${shade(pk, -0.72)}"/>`
        + `<path d="${heartD(cx + ir * 0.34, cy - ir * 0.36, hl * 0.95)}" fill="#FFFFFF"/>` + `<path d="${heartD(cx - ir * 0.4, cy + ir * 0.36, hl * 0.5)}" fill="#FFFFFF"/>`;
    },
    crystal(cx, cy, r, ir, pr, hl, c) {   // грани, как у драгоценного камня, и ромбики-блики
      const id = "ic" + (++gid);
      let g = `<radialGradient id="${id}"><stop offset="0.2" stop-color="${shade(c, 0.55)}"/><stop offset="0.75" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.45)}"/></radialGradient>` + C(cx, cy, ir, `url(#${id})`, OL, 3);
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6 + 0.26;
        g += P(`M ${f1(cx + Math.cos(a) * pr * 1.1)},${f1(cy + Math.sin(a) * pr * 1.1)} L ${f1(cx + Math.cos(a) * ir * 0.9)},${f1(cy + Math.sin(a) * ir * 0.9)}`, "none", shade(c, k % 2 ? 0.45 : -0.3), 2.4, 'opacity="0.75"');
      }
      g += C(cx, cy, pr, shade(c, -0.72), "none", 0);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.5; g += C(f1(cx + Math.cos(a) * ir * 0.7), f1(cy + Math.sin(a) * ir * 0.7), 2.3, "#FFFFFF", "none", 0, 'opacity="0.9"'); }
      return g + diamond(cx + ir * 0.32, cy - ir * 0.38, hl * 1.35) + diamond(cx - ir * 0.38, cy + ir * 0.36, hl * 0.7);
    },
    galaxy(cx, cy, r, ir, pr, hl, c) {   // космос: фиолетовый туман, розовое сияние и звёзды
      const id = "ig" + (++gid);
      let g = `<radialGradient id="${id}" cx="0.42" cy="0.38"><stop offset="0" stop-color="#FFA3DA"/><stop offset="0.38" stop-color="${mix(c, "#7B4FD6", 0.65)}"/><stop offset="0.82" stop-color="#2E1E5C"/><stop offset="1" stop-color="#1A1238"/></radialGradient>`
        + C(cx, cy, ir, `url(#${id})`, OL, 3) + C(cx, cy, f1(pr * 0.8), "#120B26", "none", 0);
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
    lookL: { gaze: [-12, 1] }, lookR: { gaze: [12, 1] }, lookUp: { gaze: [3, -12], br: [[-5, 0], [-5, 0]] },
  };
  // старые «настроения» из игры: happy — глаза-дуги, wide — испуг и удивление, sparkle — сияющие глаза
  const MOOD_X = {
    happy: { e: ["happy", "happy"], br: [[-9, 3], [-9, 3]], blush: 0.3 },
    wide: { e: ["wide", "wide"], br: [[-16, 2], [-16, 2]], m: "o" },
    sparkle: { e: ["sparkle", "sparkle"], low: [0.12, 0.12], br: [[-6, 2], [-6, 2]], blush: 0.2 },
  };
  function exprOf(o) {
    const x = (o.mood && o.mood !== "normal" && (MOOD_X[o.mood] || EXPR[o.mood])) || EXPR[o.expr] || {};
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
  // L — форма губ (null — рот линией, как раньше), col — помада, ink — контур тёмный, как у всего лица
  function mouthPose(pose, lv, gap, L, col, gloss, ink) {
    const Q = POSE[pose] || POSE.smile, N = 24, k = Q.k || 1;
    const w = Q.w * (L && L.wk ? 1 + (L.wk - 1) * (Q.ring ? 0.3 : 1) : 1), X0 = 392 + (Q.dx || 0);
    const lift = Q.lift || 0, skew = Q.skew || 0, oU = Q.oU || 0, oD = Q.oD || 0, pp = Q.p || 0.9, open = oU + oD > 2;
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
    // зубы: до 5 уровня — два передних «лопатками», дальше — ровный ряд (на 10 уровне — белоснежный)
    const bucks = lv <= 5, tw = gap ? 39 : 43, th0 = lv <= 2 ? 56 : 46, tc = lv <= 2 ? TEETH_Y : TEETH_W;
    const bucksAt = (y, h, sc) => {   // в маленьком рту зубы меньше
      const r = `<rect x="${f1(X0 - 43)}" y="${f1(y)}" width="${tw}" height="${f1(h)}" rx="10" fill="${tc}" stroke="${OL}" stroke-width="6"/>`
        + `<rect x="${f1(X0 + (gap ? 4 : 0))}" y="${f1(y)}" width="${tw}" height="${f1(h)}" rx="10" fill="${tc}" stroke="${OL}" stroke-width="6"/>`;
      return sc < 0.99 ? `<g transform="translate(${f1(X0)} ${f1(y)}) scale(${sc.toFixed(2)}) translate(${f1(-X0)} ${f1(-y)})">${r}</g>` : r;
    }, bsc = Math.min(1, (w + 14) / 86);
    if (open) {
      const id = "mo" + (++gid), H = oU + oD, yT = Math.min(...U.map((p) => p[1]));
      let s = `<rect x="${f1(X0 - w - 8)}" y="${f1(yT - 8)}" width="${f1(2 * w + 16)}" height="${f1(H + 70)}" fill="${MOUTH}"/>`
        + E(X0, f1(S(0) + oD * 0.86), f1(w * 0.52), f1(H * 0.34), TONGUE, "none", 0);
      if (!bucks) {
        const h = Math.min(16, H * (pose === "laugh" ? 0.3 : pose === "o" ? 0.2 : 0.62)), TB = U.map(([x, y]) => [x, y + h]);
        s += `<path d="${join(U, rev(TB))}" fill="#FFFFFF"/>`;
        for (const t of [-0.62, -0.4, -0.18, 0.18, 0.4, 0.62]) { const x = X0 + w * t, y = S(t) - oU * bl(t); s += P(`M ${f1(x)},${f1(y - 2)} L ${f1(x)},${f1(y + h)}`, "none", lv >= 10 ? "#E5DAE2" : OL, lv >= 10 ? 2.2 : 3.5); }
        if (pose === "laugh") s += `<path d="${join(D.map(([x, y]) => [x, y - 9]), rev(D))}" fill="#FFFFFF"/>`;   // нижние зубы
        if (gap) s += `<rect x="${X0 - 4}" y="${f1(S(0) - oU - 4)}" width="8" height="${f1(h + 4)}" fill="${MOUTH}"/>`;
      } else s += bucksAt(S(0) - oU * bl(0) - 8, th0 * Math.min(1, 0.4 + H / 80), pose === "o" ? 0.6 : bsc);
      g += `<clipPath id="${id}"><path d="${mouthD}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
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
    if (lv >= 10 && pose === "smile") g += sparkle(+f1(X0 + w + 20), +f1(S(1) - 6), 18);   // фирменная искорка голливудской улыбки
    return g;
  }
  // рот по выражению лица: спокойный — как раньше (по уровню зубов, помада поверх), остальные — позы с губами
  function mouthArt(o, m, pose) {
    const L = LIP_X[o.lipShape] && o.lipShape !== "paint" ? LIP_X[o.lipShape] : null, lv = o.teethLv || 0;
    if (pose === "rest" && !L) return mouth(lv, o.gap, null) + (m.lips || m.gloss ? lips(lv, m.lips, m.gloss) : "");
    const Lp = L || (m.lips ? LIP_X.paint : m.gloss || pose === "kiss" ? LIP_X.natural : null);
    const ink = !L && !m.lips && !m.gloss;   // без формы губ и помады — контур тёмный, как у всего лица
    return mouthPose(pose === "rest" ? "smile" : pose, lv, o.gap, Lp, m.lips || (ink && pose === "kiss" ? "#F49AAE" : null), m.gloss, ink);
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
  // коса: звенья-«колоски» вдоль оси, по очереди влево и вправо
  function braid(pts, w0, w1, c, d, l, n) {
    const ax = along(pts), seg = ax.tot / n;
    let g = "";
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, [x, y, a] = ax.at(t), w = w0 + (w1 - w0) * t, side = k % 2 ? 1 : -1;
      const cx = x - Math.sin(a) * side * w * 0.17, cy = y + Math.cos(a) * side * w * 0.17;
      const rot = a * 180 / Math.PI - 90 + side * 40, rx = w * 0.36, ry = Math.min(seg * 1.2, w * 0.78);
      g += `<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f1(rot)})">` + E(0, 0, f1(rx), f1(ry), c, OL, 5)
        + P(`M ${f1(-rx * 0.35)},${f1(-ry * 0.6)} Q ${f1(rx * 0.25)},0 ${f1(-rx * 0.1)},${f1(ry * 0.6)}`, "none", d, 4)
        + P(`M ${f1(rx * 0.1)},${f1(-ry * 0.55)} Q ${f1(rx * 0.45)},${f1(-ry * 0.2)} ${f1(rx * 0.35)},${f1(ry * 0.1)}`, "none", l, 5, 'opacity="0.8"') + `</g>`;
    }
    return g;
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
  const ring = (x, y, r, n) => Array.from({ length: n }, (_, i) => [x + Math.cos(i * 2 * Math.PI / n) * r, y + Math.sin(i * 2 * Math.PI / n) * r]);
  const scrunchie = (x, y, r, c) => P(bumpy(ring(x, y, r, 9), 0.32), c, OL, 5) + C(x, y, r * 0.42, shade(c, -0.18), "none", 0) + P(`M ${f1(x - r * 0.6)},${f1(y - r * 0.55)} Q ${x},${f1(y - r * 0.95)} ${f1(x + r * 0.6)},${f1(y - r * 0.55)}`, "none", "#FFFFFF", 4, 'opacity="0.7"');
  const curl = (x, y, r, col, w) => P(`M ${f1(x - r)},${f1(y)} A ${f1(r)} ${f1(r)} 0 1 1 ${f1(x)},${f1(y + r)} A ${f1(r * 0.55)} ${f1(r * 0.55)} 0 1 1 ${f1(x + r * 0.2)},${f1(y)}`, "none", col, w || 5);
  // длинные прямые волосы за плечами со спины — как у «Длинных»: сплошной занавес
  function longBackView(c, d, l, wavy) {
    let hb = hairLongBack(c, d, l, wavy);
    const zz = "L 640,1110 L 604,1132 L 568,1106 L 532,1136 L 496,1106 L 460,1136 L 424,1106 L 392,1136 L 360,1106 L 324,1136 L 288,1106 L 252,1136 L 216,1106 L 180,1132 L 144,1110";
    hb += `<path d="M 166,760 L 618,760 ${zz} Z" fill="${c}"/>` + P(`M 640,1110 ${zz.slice(11)}`);
    for (const [qx, ex, dy] of [[300, 262, 0], [484, 522, 0], [210, 150, 60], [574, 634, 60], [392, 392, 30]]) hb += P(`M 392,96 Q ${qx},290 ${ex},${1080 - dy}`, "none", d, 6);
    return hb + P("M 250,150 Q 392,96 534,150", "none", l, 16) + P("M 300,210 Q 392,180 484,210", "none", l, 10);
  }

  // локон-спиралька (пружинка): лента витками — светлые полосы спереди, тёмные сзади, книзу уже.
  // x, y — верх локона, len — длина, w0/w1 — ширина вверху и внизу, n — витков, sway — куда отклоняется низ
  function ringlet(x, y, len, w0, w1, n, c, d, l, sway) {
    const h = len / n, sw = sway || 0;
    let back = "", front = "";
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, w = w0 + (w1 - w0) * t, cx = x + sw * t * t, xl = cx - w / 2, xr = cx + w / 2;
      const y0 = y + k * h, ym = y0 + h / 2, y1 = y0 + h, q = h * 0.3, b = w * 0.1;
      // спереди: от левого края (y0…ym) к правому (ym…y1)
      front += P(`M ${f1(xl)},${f1(y0)} C ${f1(xl)},${f1(y0 + q)} ${f1(xr)},${f1(ym - q)} ${f1(xr)},${f1(ym)} C ${f1(xr + b)},${f1(ym + h * 0.12)} ${f1(xr + b)},${f1(y1 - h * 0.12)} ${f1(xr)},${f1(y1)}`
        + ` C ${f1(xr)},${f1(y1 - q)} ${f1(xl)},${f1(ym + q)} ${f1(xl)},${f1(ym)} C ${f1(xl - b)},${f1(ym - h * 0.12)} ${f1(xl - b)},${f1(y0 + h * 0.12)} ${f1(xl)},${f1(y0)} Z`, c, OL, 6);
      front += P(`M ${f1(xl + w * 0.2)},${f1(y0 + h * 0.2)} C ${f1(xl + w * 0.36)},${f1(y0 + h * 0.3)} ${f1(cx + w * 0.06)},${f1(ym - h * 0.12)} ${f1(cx + w * 0.22)},${f1(ym - h * 0.02)}`, "none", "#FFFFFF", 7, 'opacity="0.45"');
      if (k < n - 1) {   // сзади: от правого края (ym…y1) к левому (y1…y1+h/2)
        const w2 = w0 + (w1 - w0) * (k + 1.5) / n, cx2 = x + sw * ((k + 1.5) / n) ** 2, xl2 = cx2 - w2 / 2;
        back += P(`M ${f1(xr)},${f1(ym)} C ${f1(xr)},${f1(ym + q)} ${f1(xl2)},${f1(y1 - q)} ${f1(xl2)},${f1(y1)} L ${f1(xl2)},${f1(y1 + h / 2)}`
          + ` C ${f1(xl2)},${f1(y1 + h / 2 - q)} ${f1(xr)},${f1(y1 + q)} ${f1(xr)},${f1(y1)} Z`, d, OL, 6);
      }
    }
    // кончик: маленький завиток
    const xe = x + sw, ye = y + len, we = w1;
    return back + front + P(`M ${f1(xe + we * 0.45)},${f1(ye - h * 0.1)} Q ${f1(xe + we * 0.3)},${f1(ye + h * 0.45)} ${f1(xe - we * 0.15)},${f1(ye + h * 0.38)} Q ${f1(xe + we * 0.12)},${f1(ye + h * 0.28)} ${f1(xe + we * 0.05)},${f1(ye + h * 0.05)} Z`, c, OL, 5);
  }
  // кудри сзади: объём за головой и плечами
  const CURLS_BACK = [[392, -10], [530, 0], [640, 50], [716, 150], [752, 290], [776, 400], [830, 560], [830, 760], [770, 880], [640, 900], [392, 880],
    [144, 900], [14, 880], [-46, 760], [-46, 560], [8, 400], [32, 290], [68, 150], [144, 50], [254, 0]];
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

  const HAIRX = {
    // ❤️ Каре с чёлкой: до подбородка, ровная чёлка до бровей
    bobfringe: {
      back: (c, d) => P("M 196,722 Q 150,744 104,730 Q 48,712 46,640 L 52,430 C 60,196 212,36 392,36 C 572,36 724,196 732,430 L 738,640 Q 736,712 680,730 Q 634,744 588,722 Q 566,670 586,600 L 198,600 Q 218,670 196,722 Z", c)
        + P("M 84,520 Q 78,620 96,700", "none", d, 6) + P("M 700,520 Q 706,620 688,700", "none", d, 6),
      front: (c, d, l) => P("M 104,612 C 96,300 236,94 392,90 C 548,94 688,300 680,612 L 640,612 C 636,470 620,382 600,318 L 576,302 Q 548,326 518,302 Q 488,326 456,302 Q 424,326 392,304 Q 360,326 328,302 Q 296,326 266,302 Q 236,326 208,302 L 184,318 C 164,382 148,470 144,612 Z", c)
        + ["M 286,128 Q 268,220 276,304", "M 392,100 Q 384,210 390,304", "M 498,128 Q 516,220 508,304", "M 168,360 Q 152,480 156,600", "M 616,360 Q 632,480 628,600"].map((s) => P(s, "none", d, 6)).join("")
        + P("M 236,168 Q 318,120 410,116", "none", l, 15) + P("M 476,122 Q 528,134 566,164", "none", l, 10),
    },
    // ❤️ Высокий хвост: волосы гладко назад, хвост с макушки на бок; резинка-скранчи
    ponytail: {
      back: (c, d, l) => P("M 468,84 C 600,-14 800,52 796,252 C 792,440 720,610 772,846 Q 726,892 680,846 C 650,700 702,470 652,300 C 620,200 560,152 478,146 Z", c)
        + [[[560, 70], [700, 110], [760, 250], [740, 430], [712, 600]], [[600, 160], [680, 250], [700, 420], [686, 640]], [[740, 520], [722, 690], [744, 826]]].map((p) => P(smoothOpen(p), "none", d, 6)).join("")
        + P(smoothOpen([[610, 40], [720, 90], [766, 200]]), "none", l, 12),
      front: (c, d, l) => capFront(c, d, l, false)
        + lockS(bez([150, 336], [118, 460], [140, 566], 8), 13, 3, c) + lockS(bez([634, 336], [666, 460], [644, 566], 8), 13, 3, c)
        + scrunchie(506, 70, 36, "#C9B8FF"),
      view: (c, d, l) => capBack(c, d, l, 140) + P("M 352,150 C 300,300 330,520 360,700 C 380,820 420,900 440,940 Q 470,900 452,820 C 440,700 470,480 440,300 C 432,220 420,170 432,150 Z", c)
        + P(smoothOpen([[392, 170], [372, 360], [392, 600], [430, 880]]), "none", d, 6) + scrunchie(392, 146, 38, "#C9B8FF"),
    },
    // ❤️ Пучок: гладко назад, аккуратный пучок на макушке, пара выпущенных прядок
    bun: {
      back: (c, d, l) => P("M 392,-96 C 494,-96 526,-24 506,28 C 526,72 462,104 392,100 C 322,104 258,72 278,28 C 258,-24 290,-96 392,-96 Z", c)
        + P("M 320,-36 Q 392,-78 456,-34 Q 476,6 424,36", "none", d, 7) + P("M 314,30 Q 360,62 430,58", "none", d, 6) + P("M 340,-70 Q 392,-90 440,-72", "none", l, 12),
      front: (c, d, l) => capFront(c, d, l, false) + P(bumpy([[300, 70], [340, 52], [392, 46], [444, 52], [484, 70], [444, 82], [392, 86], [340, 82]], 0.3), "#FFB3D1", OL, 5)
        + lockS(bez([156, 306], [124, 430], [146, 540], 8), 12, 3, c) + lockS(bez([630, 330], [662, 420], [640, 500], 6), 11, 3, c),
      view: (c, d, l) => HAIRX.bun.back(c, d, l) + capBack(c, d, l, 80) + P(bumpy([[300, 70], [340, 56], [392, 50], [444, 56], [484, 70], [444, 84], [392, 90], [340, 84]], 0.3), "#FFB3D1", OL, 5),
    },
    // ❤️ Два хвостика по бокам, резинки-бусины
    pigtails: {
      back: (c, d, l) => {
        const one = P(smoothClosed([[126, 420], [60, 440], [10, 540], [4, 660], [30, 780], [52, 880], [96, 832], [126, 720], [150, 600], [156, 500]]), c)
          + P(smoothOpen([[80, 470], [40, 580], [44, 720], [70, 840]]), "none", d, 6) + P(smoothOpen([[128, 500], [110, 620], [104, 740]]), "none", d, 5)
          + P(smoothOpen([[60, 490], [36, 560]]), "none", l, 10);
        return one + MIRROR(one);
      },
      front: (c, d, l) => capFront(c, d, l, true) + [[110, 436], [674, 436]].map(([x, y]) => C(x, y, 22, "#FF8CC4", OL, 6) + C(x - 7, y - 7, 6, "#FFFFFF", "none", 0, 'opacity="0.85"')).join(""),
      view: (c, d, l) => HAIRX.pigtails.back(c, d, l) + capBack(c, d, l, 60) + P("M 392,48 L 392,660", "none", d, 7)
        + [[110, 436], [674, 436]].map(([x, y]) => C(x, y, 22, "#FF8CC4", OL, 6)).join(""),
    },
    // ❤️ Коса через плечо, на конце бантик
    braid: {
      front: (c, d, l) => {
        let g = P(CAP, c) + P("M 318,66 Q 300,140 304,214", "none", d, 7);
        for (const s of ["M 214,282 Q 240,170 300,104", "M 570,282 Q 522,166 404,98", "M 626,392 Q 618,240 494,126"]) g += P(s, "none", d, 6);
        g += P("M 250,128 Q 300,100 330,92", "none", l, 12) + P("M 450,96 Q 510,108 548,140", "none", l, 10);
        // волосы собраны к левому плечу и заплетены
        g += P(smoothClosed([[112, 430], [138, 452], [168, 560], [196, 650], [150, 676], [108, 640], [92, 540]]), c);
        g += braid([[150, 640], [166, 760], [190, 880], [210, 1000], [222, 1100]], 104, 64, c, d, l, 9);
        g += lockS([[222, 1110], [214, 1160], [228, 1210]], 36, 8, c) + bowR(222, 1104, 0.85, "#FF8CC4");
        return g;
      },
      view: (c, d, l) => capBack(c, d, l, 120) + P(smoothClosed([[430, 600], [560, 560], [660, 600], [716, 690], [700, 760], [640, 740], [560, 680], [460, 660]]), c)
        + P(smoothOpen([[470, 630], [580, 620], [680, 700]]), "none", d, 6),
    },
    // 💎 Голливудская волна: глубокий боковой пробор, волна на лоб, блеск
    glam: {
      long: true,
      over: (c, d, l) => {
        const sil = smoothClosed([[392, -20], [610, 0], [760, 140], [800, 340], [770, 520], [812, 700], [780, 880], [820, 1040], [770, 1120], [700, 1070], [650, 980], [646, 860], [616, 800],
          [560, 880], [392, 912], [224, 880], [168, 800], [138, 860], [134, 980], [84, 1070], [14, 1120], [-36, 1040], [4, 880], [-28, 700], [14, 520], [-16, 340], [24, 140], [174, 0]]);
        let g = P(sil, c);
        for (const p of [[[740, 300], [700, 460], [748, 640], [714, 820], [760, 1000]], [[44, 300], [84, 460], [36, 640], [70, 820], [24, 1000]], [[680, 560], [650, 720], [690, 900]], [[104, 560], [134, 720], [94, 900]]])
          g += P(smoothOpen(p), "none", d, 6);
        return g + P(smoothOpen([[762, 380], [730, 500], [772, 640]]), "none", l, 14, 'opacity="0.8"') + P(smoothOpen([[22, 380], [54, 500], [12, 640]]), "none", l, 14, 'opacity="0.8"');
      },
      front: (c, d, l) => {
        let g = P(smoothClosed([[286, 36], [380, -14], [530, -14], [660, 50], [756, 170], [798, 330], [792, 480], [810, 620], [760, 690], [700, 640], [676, 540], [664, 440],
          [628, 350], [574, 318], [520, 296], [472, 304], [420, 280], [372, 250], [330, 218], [298, 182], [250, 230], [188, 300], [152, 380], [142, 452], [102, 456], [80, 330], [116, 166], [192, 70]]), c);
        for (const p of [[[300, 50], [420, 46], [540, 92], [632, 180], [700, 300], [726, 430], [744, 560]], [[318, 120], [420, 150], [512, 210], [584, 280]], [[600, 230], [680, 330], [700, 450], [720, 600]], [[282, 70], [212, 130], [164, 240], [138, 380]]])
          g += P(smoothOpen(p), "none", d, 6);
        g += P(smoothOpen([[348, 30], [460, 34], [560, 82]]), "none", "#FFFFFF", 15, 'opacity="0.5"') + P(smoothOpen([[640, 160], [700, 250], [736, 360]]), "none", "#FFFFFF", 12, 'opacity="0.45"')
          + P(smoothOpen([[150, 160], [124, 250]]), "none", "#FFFFFF", 10, 'opacity="0.4"');
        return g + sparkle(600, 92, 22) + sparkle(752, 300, 14) + sparkle(178, 128, 11);
      },
      view: (c, d, l) => longBackView(c, d, l, true) + sparkle(250, 300, 16),
    },
    // 💎 Коса-корона с цветами
    crown: {
      front: (c, d, l) => {
        let g = capFront(c, d, l, false);
        const arc = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.1 + 0.8 * i / 12); arc.push([392 + Math.cos(a) * 258, 470 + Math.sin(a) * 372]); }
        g += braid(arc, 60, 60, c, d, l, 14);
        g += leafA(236, 150, 40, -150) + leafA(548, 150, 40, -30) + leafA(160, 262, 34, -120) + leafA(624, 262, 34, -60) + leafA(392, 108, 36, -96);
        for (const [x, y, k] of [[150, 312, 0], [206, 196, 1], [296, 126, 2], [392, 98, 0], [488, 126, 1], [578, 196, 2], [634, 312, 0]])
          g += k === 0 ? daisy(x, y, 30) : k === 1 ? rosette(x, y, 25, "#FF9FC4") : forget(x, y, 25);
        return g + curl(150, 470, 16, d, 6) + curl(634, 470, 16, d, 6);
      },
      view: (c, d, l) => {
        let g = capBack(c, d, l, 60);
        const arc = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.1 + 0.8 * i / 12); arc.push([392 + Math.cos(a) * 258, 470 + Math.sin(a) * 372]); }
        g += braid(arc, 60, 60, c, d, l, 14);
        for (const [x, y, k] of [[206, 196, 0], [392, 98, 1], [578, 196, 0]]) g += k ? rosette(x, y, 25, "#FF9FC4") : daisy(x, y, 30);
        return g;
      },
    },
    // 💎 Пышные кудри: прямой пробор, мягкая волна у лица и кукольные локоны-спиральки до груди
    curls: {
      long: true,
      back: (c, d, l) => {
        let g = P(smoothClosed(CURLS_BACK), d);
        for (const [x, y, ln, sw] of [[-10, 330, 640, -20], [794, 330, 640, 20], [64, 420, 600, -10], [720, 420, 600, 10]]) g += ringlet(x, y, ln, 92, 58, 8, c, d, l, sw);
        return g;
      },
      over: (c, d, l) => {
        let g = "";
        for (const [x, y, ln, sw] of [[40, 380, 560, -16], [744, 380, 560, 16], [124, 470, 520, -6], [660, 470, 520, 6], [214, 560, 420, 4], [570, 560, 420, -4]])
          g += ringlet(x, y, ln, 84, 54, 7, c, d, l, sw);
        return g;
      },
      front: (c, d, l) => {
        const half = (k) => {   // k = 1 — правая половина, −1 — левая (зеркально)
          const X = (x) => 392 + k * (x - 392);
          const pts = [[400, -32], [530, -22], [648, 30], [732, 140], [772, 290], [780, 420], [744, 456], [694, 444], [668, 420], [652, 360], [630, 300], [588, 252], [520, 222], [452, 206], [404, 210]];
          let g = P(smoothClosed(pts.map(([x, y]) => [X(x), y])), c);
          for (const p of [[[420, 14], [532, 44], [636, 120], [712, 250], [744, 390]], [[414, 120], [500, 146], [572, 196], [620, 262]], [[470, -16], [590, 16], [680, 90]]])
            g += P(smoothOpen(p.map(([x, y]) => [X(x), y])), "none", d, 6);
          return g + P(smoothOpen([[440, 20], [540, 40], [630, 100]].map(([x, y]) => [X(x), y])), "none", "#FFFFFF", 14, 'opacity="0.45"');
        };
        let g = half(-1) + half(1) + P("M 392,-28 L 392,210", "none", d, 6);
        g += ringlet(90, 404, 340, 72, 46, 5, c, d, l, -8) + ringlet(694, 404, 340, 72, 46, 5, c, d, l, 8);
        return g + sparkle(560, 60, 20) + sparkle(160, 130, 12) + sparkle(740, 640, 12);
      },
      view: (c, d, l) => {
        // со спины: гладко от макушки, ниже затылка волосы распадаются на локоны; край «шапочки» — волнами над каждым локоном
        const yb = (x) => 470 + 90 * (1 - ((x - 392) / 430) ** 2), X = [-22, 806, 74, 710, 170, 614, 266, 518, 392];
        let g = P(smoothClosed(CURLS_BACK), d);
        for (const x of X) g += ringlet(x, yb(x) - 60, 520, 104, 62, 7, c, d, l, x < 392 ? -12 : x > 392 ? 12 : 0);
        const xs = [806, 710, 614, 518, 422, 362, 266, 170, 74, -22], edge = [];
        xs.forEach((x, i) => { if (i !== 5) edge.push([x + 28, yb(x) + 10]); edge.push([x, yb(x) + 22]); if (i !== 4) edge.push([x - 28, yb(x) + 10]); if (i < xs.length - 1 && i !== 4) edge.push([(x + xs[i + 1]) / 2, yb((x + xs[i + 1]) / 2) - 8]); });
        g += P(smoothClosed([[392, -32], [560, -20], [700, 50], [790, 200], [830, 360], [842, 470], ...edge, [-58, 470], [-46, 360], [-6, 200], [84, 50], [224, -20]]), c);
        g += xs.filter((x, i) => i !== 4).map((x) => P(`M 392,96 Q ${f1(392 + (x - 392) * 0.55)},${f1(yb(x) * 0.6)} ${f1(x)},${f1(yb(x) - 10)}`, "none", d, 6)).join("");
        return g + P("M 250,150 Q 392,96 534,150", "none", l, 16) + P("M 300,210 Q 392,180 484,210", "none", l, 10) + sparkle(560, 120, 16);
      },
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
  //     eyeColor, browShape, lashExt, lipShape, expr — выражение лица (мимика), live — главная Клава: моргает}
  // «Голливуд» на 10 уровне волос заменён волосами из сериала: старые снимки в альбоме тоже рисуем по-новому
  const styleOf = (s) => s === "hollywood" ? "serial" : s;
  function klavaSVG(o) {
    uid = 0;
    o = Object.assign({}, o, { hairStyle: styleOf(o.hairStyle) });
    curFace = o.faceShape || null;
    const hc = o.hairStyle === "nest" ? "#F5A3C8" : o.hairColor || (o.hairStyle === "serial" ? SERIAL.col : "#FF8CC4");
    const hd = shade(hc, -0.2), hl = shade(hc, 0.4);
    const HX = HAIRX[o.hairStyle];   // причёска из бьюти-процедур
    const long = HX ? !!HX.long : ["long", "waves", "serial"].includes(o.hairStyle), serial = o.hairStyle === "serial", imgHair = serial || !!(HX && HX.img);
    const g = [];
    if (o.aura > 0) {
      g.push(`<circle cx="392" cy="600" r="${520 + Math.min(o.aura, 30) * 6}" fill="url(#aura)"/>`);
    }
    if (HX) { if (HX.back) g.push(HX.back(hc, hd, hl)); }
    else if (!long) g.push(hairShortBack(hc, hd));
    else if (serial) g.push(serialBack(hc));
    // вещи из сундуков (o.wear) — поверх нарядов; ниже груди видно только в полный рост (o.full)
    const W = o.wear || {}, IT = window.KlavaItems, full = !!o.full;
    const cloth = IT && (W.dress || W.top);
    const isDress = cloth ? !!W.dress : DRESS_OUTFITS.includes(o.outfit);
    if (full) {
      g.push(E(392, 2292, 290, 24, OL, "none", 0, 'opacity="0.12"'));
      const bot = !isDress && IT && W.bottom;
      if (isDress || (bot && IT.bare(bot))) g.push(LEGS(1300));
      const shoes = W.shoes && IT ? IT.art(W.shoes, { full }) : defaultShoes(o.stage || 0, isDress || (bot && IT.bare(bot)));
      if (bot && IT.under(bot)) g.push(shoes);   // широкие брюки в пол закрывают обувь
      g.push(bot ? IT.art(bot, { full }) : isDress ? "" : defaultPants(o.stage || 0));
      if (!(bot && IT.under(bot))) g.push(shoes);
    }
    let open = SKIN_OUTFITS.includes(o.outfit);
    if (cloth) {   // вещь сама рисует рукава и руки; под ней — тело
      g.push(P(TORSO_FULL, SKIN));
      g.push(IT.art(cloth, { full }));
      open = IT.info(cloth).open;
    } else {
      g.push(torso(o.outfit, o.outfitColor, full));
      if (full) {
        const sv = OUT_SLEEVE[o.outfit];
        if (sv) { const c = o.outfit === "leather" ? sv[0] : (o.outfitColor || sv[0]); g.push(arms("long", c, sv[1] ? shade(c, sv[1]) : null, true)); }
        else g.push(arms("none", null, null, true));
      }
    }
    if (full && W.bag && IT) g.push(IT.art(W.bag, { full }));
    if (o.overBody) g.push(o.overBody);   // поверх одежды, под волосами (фартук цветочницы)
    if (HX) { if (HX.over) g.push(HX.over(hc, hd, hl)); }
    else if (long && !serial) g.push(hairLongBack(hc, hd, hl, o.hairStyle !== "long"));
    if (open) {   // открытые плечи: шея без нижнего края
      // с длинными волосами шея доходит до нижнего края волос (y≈905), иначе под ней видна полоска волос
      const ny = long ? 902 : 838;
      g.push(`<rect x="322" y="660" width="140" height="${long ? 262 : 210}" fill="${SKIN}"/>`);
      g.push(P(`M 322,660 L 322,${ny}`) + P(`M 462,660 L 462,${ny}`));
    } else {
      g.push(`<rect x="322" y="660" width="140" height="196" rx="10" fill="${SKIN}" stroke="${OL}" stroke-width="${SW}"/>`);
    }
    if (W.neck && IT) g.push(IT.art(W.neck, { full })); else if (o.neck) g.push(necklace(o.neck));
    // уши: свои или форма из бьюти-процедур (с волосами из сериала уши поверх прядей — рисуются после волос)
    const earArt = o.earShape ? earShaped(o.earShape) : "";
    if (!earArt) for (const x of [122, 662]) {
      g.push(E(x, 470, 40, 58, SKIN));
      g.push(P(`M ${x + (x < 400 ? 12 : -12)},445 Q ${x},470 ${x + (x < 400 ? 12 : -12)},498`, "none", SKIN_D, 7));
    }
    else if (!imgHair) g.push(earArt + MIRROR(earArt));
    // лицо: овал или контур из бьюти-процедур; румянец, веснушки, кожа, кисть и сияние — внутри контура
    const fd = faceD(o.faceShape), fcid = "fc" + (++gid);
    g.push(fd ? P(fd, SKIN) : E(392, 455, 262, 270, SKIN));
    g.push(`<clipPath id="${fcid}">${fd ? `<path d="${fd}"/>` : `<ellipse cx="392" cy="455" rx="262" ry="270"/>`}</clipPath><g clip-path="url(#${fcid})">`);
    const m = o.makeup || {}, heartFreckles = o.skinFx === "hearts", X = exprOf(o);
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
    if (X.fx === "shy") for (const cx of [232, 552]) for (const dx of [-24, -2, 20]) g.push(P(`M ${cx + dx - 7},601 L ${cx + dx + 7},579`, "none", "#EC6A8E", 4.5, 'opacity="0.75"'));
    g.push(paint(m.paint, true));
    g.push("</g>");
    if (fd) g.push(P(fd, "none"));   // контур поверх румянца — ровной толщины
    // глаза: мимика (взгляд, прищур, улыбка глазами, закрытые), тени, подводка и ресницы; форма глаз поворачивает и тянет всё вместе
    const smoke = m.liner && m.liner.s === "bold";
    // наращивание из бьюти-процедур рисуется всегда, а тушь из «Макияжа» его только красит (цвет).
    // Без наращивания — тушь как раньше: «Свои», «Длинные», «Кукольные». Раньше «Длинные» и «Кукольные» рисовались
    // вместо купленных ресниц — у таких игроков все 11 плиток «Ресниц» выглядели одинаково, а покупка ничего не меняла
    const ext = o.lashExt && LASH_X[o.lashExt] ? o.lashExt : null, lc = m.lashes && m.lashes.c;
    const shutSp = ext ? (LASH_X[ext] || {}).shut : m.lashes ? SHUT_M[m.lashes.s] : o.skinLv >= 6 ? [3, 14, 4.4] : null;
    for (const [cx, side, i] of [[285, 1, 0], [499, -1, 1]]) {
      const kind = X.e[i], er = eyeR(kind);
      let s = m.shadow ? eyeShadow(cx, 458, m.shadow, side, er) : "";
      if (kind === "happy" || kind === "shut") s += arcEye(cx, 458, side, kind, shutSp, lc, m.liner);
      else {
        if (smoke) s += linerSmoke(cx, 458, side, er, m.liner.c);
        let open = eye(cx, 458, kind, o.eyeColor, o.eyeShape, X.gaze), top = "", low = "", lid = "";
        if (m.liner) top += liner(cx, 458, side, er, kind, m.liner.s, m.liner.c);
        if (ext && LASH_X[ext]) { const [a, b] = lashSet(cx, 458, side, er, LASH_X[ext], lc, X.low[i]); top += a; low += b; }
        else if (m.lashes) { top += lashes(cx, 458, side, m.lashes.s, m.lashes.c, er, "top"); low += lashes(cx, 458, side, m.lashes.s, m.lashes.c, er, "low"); }
        else if (o.skinLv >= 6) top += lashes(cx, 458, side);
        const d = X.lid[i] * er;
        if (X.low[i]) { const [cp, id, ln] = lidLow(cx, 458, er, X.low[i]); open = `${cp}<g clip-path="url(#${id})">${open}</g>`; lid += ln; }
        if (d > 0.5) { const [cp, id, ln] = lidTop(cx, 458, er, d); open = `${cp}<g clip-path="url(#${id})">${open}</g>`; lid += ln; top = `<g transform="translate(0 ${f1(d)})">${top}</g>`; }
        open += lid + low + top;
        // живая Клава моргает: открытый глаз на миг сменяется закрытым (анимация в style.css)
        s += o.live ? `<g class="kl-o">${open}</g><g class="kl-c" opacity="0">${C(cx, 458, er + 7, SKIN, "none", 0)}${m.shadow ? eyeShadow(cx, 458, m.shadow, side, er) : ""}${arcEye(cx, 458, side, "shut", shutSp, lc, m.liner)}</g>` : open;
      }
      const t = eyeT(o.eyeShape, cx, side);
      g.push(t ? `<g transform="${t}">${s}</g>` : s);
    }
    for (let i = 0; i < 2; i++) {   // брови: у каждой свой сдвиг и наклон — так и получается мимика
      const art = browOne(o.browShape, m.brows, o.skinLv >= 2, i === 1), [dy, tl] = X.br[i], [px, py] = i ? [496, 334] : [288, 334];
      g.push(dy || tl ? `<g transform="translate(0 ${dy}) rotate(${i ? tl : -tl} ${px} ${py})">${art}</g>` : art);
    }
    g.push(noseShaped(o.noseShape) || nose(o.nose));
    g.push(mouthArt(o, m, X.m));
    if (X.fx === "kiss") g.push(`<path d="${heartD(452, 614, 13)}" fill="#FF5C93" stroke="${OL}" stroke-width="3.5"/><path d="${heartD(480, 584, 8)}" fill="#FF8FB3" stroke="${OL}" stroke-width="3"/>`);
    const hides = W.head && IT ? IT.hidesNest(W.head) : o.head === "cap" || o.head === "hat";   // кепка и шляпа закрывают гнездо
    if (HX) g.push(HX.front(hc, hd, hl));
    else if (o.hairStyle === "nest") { g.push(hairShortFront(hc, hd, hl, true)); if (!hides) g.push(nest(hc, hd)); }
    else if (serial) g.push(hairSerial(hc));
    else if (long) g.push(hairLongFront(hc, hd, hl, false));
    else g.push(hairShortFront(hc, hd, hl, false));
    if (earArt && imgHair) {
      const oc = "oc" + (++gid);
      g.push(`<clipPath id="${oc}"><path clip-rule="evenodd" d="M -400,-400 L 1200,-400 L 1200,1500 L -400,1500 Z ${fd || "M 130,455 A 262 270 0 1 0 654,455 A 262 270 0 1 0 130,455 Z"}"/></clipPath><g clip-path="url(#${oc})">${earArt}${MIRROR(earArt)}</g>`);
    }
    if (X.fx === "wink") g.push(star4(606, 402, 19, "#FFFFFF", `stroke="${OL}" stroke-width="3.5"`) + star4(636, 446, 8, "#FFE9A8", `stroke="${OL}" stroke-width="2.6"`));   // подмигнула — искорка
    if (W.ears && IT) g.push(IT.art(W.ears, { full })); else if (o.ears) g.push(earrings(o.ears));
    g.push(W.eyes && IT ? IT.art(W.eyes, { full }) : glasses(o.glasses, o.glassesColor));
    g.push(glow(o.skinLv));
    if (m.stickers) for (const s of m.stickers) g.push(sticker(s.k, s.x, s.y, s.s, s.r));
    if (W.head && IT) g.push(IT.art(W.head, { full, nest: o.hairStyle === "nest", long }));
    else if (o.head === "cap") g.push(directorCap());
    else if (o.head) g.push(headwear(o.head, o.hairStyle === "nest"));
    // live — главная Клава на экране: моргает сама, каждый раз в своём ритме (иногда дважды подряд)
    const live = o.live ? ` class="kl-live${Math.random() < 0.3 ? " kl-2" : ""}" style="--bl:${(3.6 + Math.random() * 2.4).toFixed(2)}s;--bd:-${(Math.random() * 3).toFixed(2)}s"` : "";
    return retone(`<svg viewBox="${o.view || (full ? VIEW_FULL : VIEW)}" xmlns="http://www.w3.org/2000/svg"${live}>${AURA_DEFS}${g.join("")}</svg>`, o.skinTone);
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
    if (o.full) {   // в полный рост (3D-«Цветочный»): ноги, низ одежды и обувь — как спереди (они почти симметричны), голова и плечи — со спины
      const strip = (x) => x.replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
      const front = klavaSVG(Object.assign({}, o, { full: true, view: VIEW_FULL, aura: 0, overBody: null }));
      const back = klavaBackSVG(Object.assign({}, o, { full: false, view: VIEW_FULL, aura: 0, overBody: o.overBack })), id = "bf" + (++gid);
      return `<svg viewBox="${o.view || VIEW_FULL}" xmlns="http://www.w3.org/2000/svg">${strip(front)}<clipPath id="${id}"><rect x="-300" y="-400" width="1400" height="1690"/></clipPath><g clip-path="url(#${id})">${strip(back)}</g></svg>`;
    }
    o = Object.assign({}, o, { hairStyle: styleOf(o.hairStyle) });
    const hc = o.hairStyle === "nest" ? "#F5A3C8" : o.hairColor || (o.hairStyle === "serial" ? SERIAL.col : "#FF8CC4");
    const hd = shade(hc, -0.2), hl = shade(hc, 0.4);
    // волосы из сериала со спины — прямые длинные того же цвета (спины Клавы в сериале нет)
    const HX = HAIRX[o.hairStyle];
    const long = HX ? !!HX.long : ["long", "waves", "serial"].includes(o.hairStyle);
    const g = [];
    if (o.aura > 0) g.push(`<circle cx="392" cy="600" r="${520 + Math.min(o.aura, 30) * 6}" fill="url(#aura)"/>`);
    const W = o.wear || {}, IT = window.KlavaItems, cloth = IT && (W.dress || W.top);
    g.push(cloth ? P(TORSO_FULL, SKIN) + IT.art(cloth, {}) : torsoBack(o.outfit, o.outfitColor));
    g.push(`<rect x="322" y="660" width="140" height="196" rx="10" fill="${SKIN}" stroke="${OL}" stroke-width="${SW}"/>`);
    if (o.overBody) g.push(o.overBody);   // со спины: пояс и бант фартука (под волосами)
    const earB = o.earShape ? earShaped(o.earShape) : "";
    if (earB) g.push(earB + MIRROR(earB));
    else for (const x of [122, 662]) g.push(E(x, 470, 40, 58, SKIN) + P(`M ${x + (x < 400 ? -12 : 12)},445 Q ${x},470 ${x + (x < 400 ? -12 : 12)},498`, "none", SKIN_D, 7));
    // затылок: волосы закрывают всю голову; пряди расходятся от макушки
    const crownStrands = (y) => [[300, 262, 0], [484, 522, 0], [210, 150, 60], [574, 634, 60], [392, 392, 30]]
      .map(([qx, ex, dy]) => P(`M 392,96 Q ${qx},290 ${ex},${y - dy}`, "none", hd, 6)).join("");
    if (HX && HX.view) g.push(HX.view(hc, hd, hl));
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
    if (o.hairStyle === "nest" && !hides) g.push(MIRROR(nest(hc, hd)));
    if (W.head && IT) { g.push(MIRROR(IT.art(W.head, { nest: o.hairStyle === "nest", back: true }))); return retone(`<svg viewBox="${o.view || VIEW}" xmlns="http://www.w3.org/2000/svg">${AURA_DEFS}${g.join("")}</svg>`, o.skinTone); }
    if (o.head === "cap") g.push(P("M 130,330 C 120,60 664,60 654,330 Q 392,300 130,330 Z", "#2B2230", OL, 9)
      + P("M 392,112 L 392,300 M 260,140 Q 300,220 296,316 M 524,140 Q 484,220 488,316", "none", "#3B3242", 6)
      + P("M 336,322 Q 392,252 448,322 Q 392,310 336,322 Z", hc, OL, 6) + P("M 340,316 L 444,316", "none", "#E8B931", 7)
      + C(392, 108, 10, "#3B3242", OL, 5));
    else if (o.head) g.push(MIRROR(headwear(o.head, o.hairStyle === "nest")));
    return retone(`<svg viewBox="${o.view || VIEW}" xmlns="http://www.w3.org/2000/svg">${AURA_DEFS}${g.join("")}</svg>`, o.skinTone);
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

  // картинки волос из сериала — сразу в память: при перерисовке Клава берёт их оттуда и не мигает без волос
  SERIAL.pre = [SERIAL.href, SERIAL.back].map((src) => {
    const im = new Image(); im.src = src;
    if (im.decode) im.decode().catch(() => {});
    return im;
  });
  // попала ли точка (в единицах рисунка) в волосы из сериала. Картинка ловит нажатия всем прямоугольником,
  // даже на лице, поэтому смотрим её прозрачность в этой точке (по уменьшенной вчетверо копии). back — тёмный силуэт
  const hitMaps = [];
  function serialHit(x, y, back) {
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

  window.KlavaArt = { klavaSVG, klavaBackSVG, zhoraSVG, shade, sticker, serialHit,
    // для вещей из сундуков (items.js): те же кисти и мерки тела
    h: { P, E, C, shade, sparkle, MIRROR: (x) => MIRROR(x), OL, SW, SKIN, SKIN_D, BODY, BODY_FULL, TORSO_FULL, HEM, LX, VIEW_FULL, gid: () => ++gid, armL, arms, sneakerL, heelL, LEGS },
    SERIAL };
})();

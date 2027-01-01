// Вещи из сундуков и готовые образы: каталог, названия и рисунки.
// Рисуются по фигуре из body.js (KlavaBody: выкройки верха, рукавов, штанов, юбок, обуви) в тех же координатах,
// что и Клава в полный рост: лицо в (392, 455), талия y≈1252, колени y≈2100, пол y≈2864. Ниже пояса видно только в полный рост.
//
// ВАЖНО: порядок в списках LISTS менять нельзя — по нему выдаются номера вещей (s001…, g001…, d001…, p001…),
// а номера лежат в сохранениях игроков. Новые вещи — только в конец списка.
(function () {
  const h = () => window.KlavaArt.h;

  // ---------------- цвета и названия ----------------
  // [цвет, прилагательное в мужском роде]
  const COL = {
    white: ["#FFFFFF", "белый"], black: ["#2E2733", "чёрный"], grey: ["#A8A4B4", "серый"],
    pink: ["#FF8CC4", "розовый"], rose: ["#F7B6CB", "нежно-розовый"], hot: ["#FF4F8B", "ярко-розовый"],
    red: ["#E84F5E", "красный"], ruby: ["#C8243C", "рубиновый"], coral: ["#FF7F6E", "коралловый"], peach: ["#FFB38A", "персиковый"],
    yellow: ["#FFD84D", "жёлтый"], lemon: ["#FFF08A", "лимонный"], mint: ["#7FDDB9", "мятный"], emerald: ["#1FA67A", "изумрудный"],
    turquoise: ["#2EC4C4", "бирюзовый"], sky: ["#8FD0F5", "голубой"], blue: ["#4F8BE8", "синий"], sapphire: ["#2B4BA8", "сапфировый"],
    navy: ["#2E3A6B", "тёмно-синий"], lilac: ["#B79CF0", "сиреневый"], lavender: ["#D9CCF7", "лавандовый"],
    beige: ["#E9D2B4", "бежевый"], nude: ["#E8B49A", "телесный"], cream: ["#FFF1D6", "кремовый"], brown: ["#8A5A44", "коричневый"],
    burgundy: ["#8E1F35", "бордовый"], gold: ["#E8B931", "золотой"], silver: ["#C9CED8", "серебряный"], rosegold: ["#E8A28E", "розово-золотой"],
    champagne: ["#F0D9A8", "золотистый"], pearl: ["#FFF8F0", "жемчужный"], crystal: ["#E3F4FF", "хрустальный"],
    graphite: ["#5E5866", "графитовый"],
    denim_l: ["#A9C8EE", "светлый"], denim: ["#6F97D0", "голубой"], denim_d: ["#3D5A8C", "тёмный"], tortoise: ["#9A6A4E", "черепаховый"],
  };
  // прилагательное по роду: m, f, n, p (мн. ч.)
  function adj(m, g) {
    if (g === "m") return m;
    const stem = m.slice(0, -2), end = m.slice(-2), hard = /[гкхжшчщ]$/.test(stem);
    if (end === "ий" && !hard) return stem + { f: "яя", n: "ее", p: "ие" }[g];
    return stem + { f: "ая", n: "ое", p: hard ? "ие" : "ые" }[g];
  }
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const PAT_NAME = { stripes: "в полоску", dots: "в горошек", check: "в клетку", hearts: "с сердечками", stars: "со звёздами", ditsy: "в цветочек" };
  const PRINT_NAME = { heart: "с сердечком", star: "со звездой", smile: "со смайликом", cherry: "с вишенками", cat: "с котиком" };

  // ---------------- узоры ----------------
  function pattern(pat, c, c2) {
    const H = h(), id = "ip" + H.gid();
    let w = 64, hh = 64, inner = `<rect width="200" height="200" fill="${c}"/>`;
    if (pat === "stripes") { hh = 64; inner += `<rect y="32" width="64" height="32" fill="${c2}"/>`; }
    else if (pat === "dots") { w = hh = 72; inner += `<circle cx="18" cy="18" r="10" fill="${c2}"/><circle cx="54" cy="54" r="10" fill="${c2}"/>`; }
    else if (pat === "check") { w = hh = 84; inner += `<rect width="42" height="84" fill="${c2}" opacity=".42"/><rect width="84" height="42" fill="${c2}" opacity=".42"/>`; }
    else if (pat === "hearts") { w = hh = 90; inner += `<path d="M 22,34 C 8,24 12,10 22,16 C 32,10 36,24 22,34 Z M 67,79 C 53,69 57,55 67,61 C 77,55 81,69 67,79 Z" fill="${c2}"/>`; }
    else if (pat === "stars") { w = hh = 96; const st = (x, y) => `<path d="M ${x},${y - 12} L ${x + 4},${y - 4} L ${x + 12},${y - 3} L ${x + 6},${y + 3} L ${x + 8},${y + 12} L ${x},${y + 7} L ${x - 8},${y + 12} L ${x - 6},${y + 3} L ${x - 12},${y - 3} L ${x - 4},${y - 4} Z" fill="${c2}"/>`; inner += st(24, 24) + st(72, 72); }
    else if (pat === "flowers") {
      w = hh = 170;
      const fl = (x, y) => { let f = ""; for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; f += `<circle cx="${(x + 19 * Math.cos(a)).toFixed(1)}" cy="${(y + 19 * Math.sin(a)).toFixed(1)}" r="14" fill="${c2}" stroke="#3A2730" stroke-width="3"/>`; } return f + `<circle cx="${x}" cy="${y}" r="10" fill="#FFD166" stroke="#3A2730" stroke-width="3"/>`; };
      inner += fl(42, 42) + fl(127, 127) + `<path d="M 120,40 q 14,-14 28,0 q -14,14 -28,0 Z M 36,124 q 14,-14 28,0 q -14,14 -28,0 Z" fill="#5FBF7F" stroke="#3A2730" stroke-width="3"/>`;
    } else if (pat === "ditsy") {   // мелкий цветочек
      w = hh = 64;
      const fl = (x, y) => { let f = ""; for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; f += `<circle cx="${(x + 6 * Math.cos(a)).toFixed(1)}" cy="${(y + 6 * Math.sin(a)).toFixed(1)}" r="4.6" fill="${c2}"/>`; } return f + `<circle cx="${x}" cy="${y}" r="3" fill="#FFD166"/>`; };
      inner += fl(16, 16) + fl(48, 48) + `<path d="M 42,14 q 5,-5 10,0 q -5,5 -10,0 Z M 10,46 q 5,-5 10,0 q -5,5 -10,0 Z" fill="#8FCB9B"/>`;
    } else if (pat === "sequins") {
      w = 44; hh = 36; const l = H.shade(c, 0.45), d = H.shade(c, -0.18);
      inner += `<circle cx="11" cy="9" r="8" fill="${l}"/><circle cx="33" cy="9" r="8" fill="${d}"/><circle cx="0" cy="27" r="8" fill="${d}"/><circle cx="22" cy="27" r="8" fill="${l}"/><circle cx="44" cy="27" r="8" fill="${d}"/>`;
    }
    return { defs: `<defs><pattern id="${id}" width="${w}" height="${hh}" patternUnits="userSpaceOnUse">${inner}</pattern></defs>`, fill: `url(#${id})` };
  }

  // ---------------- общие куски ----------------
  const B = () => window.KlavaBody;
  const M = (x) => h().MIRROR(x);
  // блеск ткани (атлас, кожа, шёлк)
  const sheen = (d, w) => h().P(d, "none", "#FFFFFF", w || 12, 'opacity="0.45"');
  const twin = (one) => one + M(one);
  // рисунок на груди свитшота
  function print(kind, x, y) {
    const { P, C } = h();
    if (kind === "heart") return P(`M ${x},${y + 40} C ${x - 70},${y - 6} ${x - 44},${y - 52} ${x},${y - 22} C ${x + 44},${y - 52} ${x + 70},${y - 6} ${x},${y + 40} Z`, "#FF5F8F", h().OL, 6);
    if (kind === "star") { let p = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 24 : 54; p += (i ? " L " : "M ") + (x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1); } return P(p + " Z", "#FFD84D", h().OL, 6); }
    if (kind === "smile") return C(x, y, 50, "#FFD84D", h().OL, 6) + C(x - 18, y - 12, 7, h().OL, "none", 0) + C(x + 18, y - 12, 7, h().OL, "none", 0) + P(`M ${x - 26},${y + 12} Q ${x},${y + 36} ${x + 26},${y + 12}`, "none", h().OL, 6);
    if (kind === "cherry") return P(`M ${x - 24},${y + 10} Q ${x - 10},${y - 40} ${x + 14},${y - 52} Q ${x + 16},${y - 20} ${x + 26},${y + 8}`, "none", "#3C8A4A", 6)
      + C(x - 26, y + 22, 22, "#E8304A", h().OL, 5) + C(x + 26, y + 20, 22, "#E8304A", h().OL, 5) + C(x - 33, y + 14, 5, "#FFFFFF", "none", 0) + C(x + 19, y + 12, 5, "#FFFFFF", "none", 0);
    if (kind === "cat") {   // котик-мордочка
      const o = h().OL;
      return P(`M ${x - 40},${y - 8} L ${x - 36},${y - 46} L ${x - 14},${y - 26} Q ${x},${y - 30} ${x + 14},${y - 26} L ${x + 36},${y - 46} L ${x + 40},${y - 8} Q ${x + 42},${y + 32} ${x},${y + 34} Q ${x - 42},${y + 32} ${x - 40},${y - 8} Z`, "#FFFFFF", o, 5)
        + C(x - 15, y, 4.5, o, "none", 0) + C(x + 15, y, 4.5, o, "none", 0) + P(`M ${x - 6},${y + 10} Q ${x},${y + 16} ${x + 6},${y + 10}`, "none", o, 4) + C(x, y + 8, 3.5, "#FF8FB3", "none", 0)
        + P(`M ${x - 22},${y + 8} L ${x - 48},${y + 4} M ${x + 22},${y + 8} L ${x + 48},${y + 4}`, "none", o, 3);
    }
    if (kind === "logo") return P(`M ${x - 16},${y + 8} L ${x},${y - 14} L ${x + 16},${y + 8} Z`, "none", "#FFFFFF", 5) + P(`M ${x - 26},${y + 22} L ${x + 26},${y + 22}`, "none", "#FFFFFF", 4);
    return "";
  }
  // пятиконечная звезда (принт)
  function star(x, y, r, c) {
    let p = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p += (i ? " L " : "M ") + (x + rr * Math.cos(a)).toFixed(1) + "," + (y + rr * Math.sin(a)).toFixed(1); }
    return h().P(p + " Z", c, h().OL, 5);
  }
  const sparkles = (pts) => pts.map(([x, y, s]) => h().sparkle(x, y, s)).join("");
  const rhinestones = (pts, c) => pts.map(([x, y]) => h().C(x, y, 7, c || "#FFFFFF", h().OL, 3) + h().C(x - 2, y - 2, 2.5, "#FFFFFF", "none", 0)).join("");
  // резинка воротника: тёмная полоска чуть ниже выреза
  const rib = (k, c, w) => `<g transform="translate(0 10)">${h().P(B().neckLine(k), "none", c, w || 9)}</g>`;
  // вырез: спереди свой, со спины — высокий
  const nk = (x, k) => x.back ? "back" : k;
  // пуговицы столбиком
  const buttons = (x0, ys, c) => ys.map((y) => h().C(x0, y, 8, c || "#FFFFFF", h().OL, 4)).join("");
  // правая рука (в ней сумки): ладонь
  const HANDR = [658, 1624];

  // ---------------- рисунки вещей ----------------
  // x: { f — заливка (цвет или узор), c — цвет, c2 — второй цвет, d/l — темнее/светлее, full, nest, long, back, v — сам вариант }
  // Верх и сумки — строка. Платья — { low: юбка (под руками), up: лиф и рукава (поверх рук) }.
  const ART = {
    // ===== верх =====
    tee(x) {
      const K = B(), o = { neck: nk(x, "crew"), e: 9, fit: 0.35, len: 1410, hem: 6 };
      return K.P(K.topD(o), x.f) + (x.back ? "" : rib("crew", x.d) + print(x.v.print, 392, 1086)) + K.sleeves(x.f, K.sl("short"));
    },
    tank(x) {
      const K = B(), o = { neck: nk(x, "scoop"), bare: 1, strap: 34, e: 6, fit: 0.25, len: 1400, hem: 6 };
      return K.P(K.topD(o), x.f) + (x.back ? "" : `<g transform="translate(0 9)">${K.P(K.neckLine("scoop"), "none", x.d, 7)}</g>`);
    },
    sweatshirt(x) {
      const K = B(), o = { neck: nk(x, "crew"), e: 16, fit: 0.8, len: 1470, hem: 6 };
      return K.P(K.topD(o), x.f) + K.hemBand(o, 46, x.d) + (x.back ? "" : rib("crew", x.d, 14) + print(x.v.print, 392, 1100))
        + K.sleeves(x.f, { end: 1520, e0: 14, e1: 18, cuff: x.d, cuffH: 46 });
    },
    blouse_bow(x) {
      const K = B(), { P, C, OL } = h(), b = x.c2 || x.d, o = { neck: nk(x, "high"), e: 10, fit: 0.45, len: 1400, hem: 6 };
      let g = P(K.topD(o), x.f);
      if (!x.back) g += P("M 330,980 Q 336,1160 324,1380 M 454,980 Q 448,1160 460,1380", "none", x.d, 5)
        + P("M 392,876 L 312,836 Q 292,880 316,922 Z", b, OL, 6) + P("M 392,876 L 472,836 Q 492,880 468,922 Z", b, OL, 6)
        + P("M 382,884 L 348,1030 L 372,1022 L 388,1042 Z", b, OL, 6) + P("M 402,884 L 436,1030 L 412,1022 L 396,1042 Z", b, OL, 6) + C(392, 878, 17, b, OL, 6);
      return g + K.sleeves(x.f, { end: 1516, e0: 12, e1: 20, cuff: x.f, cuffH: 40, gather: x.d });
    },
    shirt(x) {
      const K = B(), { P, OL } = h(), o = { neck: nk(x, "crew"), e: 10, fit: 0.45, len: 1440, hem: 10 };
      let g = P(K.topD(o), x.f);
      if (!x.back) {
        g += P("M 392,884 L 392,1448", "none", OL, 6) + buttons(408, [950, 1060, 1170, 1280, 1390]);
        g += P("M 262,1010 L 330,1010 L 330,1076 Q 296,1090 262,1076 Z", x.f, OL, 6);
        g += P("M 323,836 L 290,902 L 386,890 Z", x.f, OL, 7) + P("M 461,836 L 494,902 L 398,890 Z", x.f, OL, 7);
      } else g += P("M 300,850 Q 392,880 484,850 L 480,872 Q 392,904 304,872 Z", x.f, OL, 6);
      return g + K.sleeves(x.f, K.sl("long", { e0: 9, e1: 12, cuff: x.f, cuffH: 42 }));
    },
    cardigan(x) {
      const K = B(), { P, C, OL } = h(), o = { neck: nk(x, "crew"), e: 14, fit: 0.7, len: 1460, hem: 4 };
      let g = P(K.topD(o), x.f);
      if (!x.back) {
        g += P("M 323,840 Q 392,900 461,840 L 452,1462 L 332,1462 Z", "#FFFFFF", OL, 7) + P("M 330,846 Q 392,904 454,846", "none", "#F3E9EE", 10);
        g += P("M 323,840 L 334,1462 M 461,840 L 450,1462", "none", x.d, 16) + P("M 323,840 L 334,1462 M 461,840 L 450,1462", "none", OL, 5);
        for (const y of [1060, 1180, 1300]) g += C(314 + (y - 1060) * 0.02, y, 10, x.d, OL, 4);
      }
      return g + K.hemBand(o, 44, x.d) + K.sleeves(x.f, { end: 1520, e0: 12, e1: 16, cuff: x.d, cuffH: 44 });
    },
    denim_jacket(x) {
      const K = B(), { P, C, OL } = h(), st = "#F3C46B", o = { neck: nk(x, "crew"), e: 14, fit: 0.6, len: 1410, hem: 4 };
      let g = P(K.topD(o), x.f);
      if (!x.back) {
        g += P("M 392,884 L 392,1412", "none", OL, 6);
        g += P("M 262,1000 L 340,1000 L 340,1060 L 262,1060 Z M 444,1000 L 522,1000 L 522,1060 L 444,1060 Z", x.d, OL, 6);
        g += P("M 270,1074 L 332,1074 M 452,1074 L 514,1074", "none", st, 4) + buttons(410, [940, 1120, 1260], "#D8D8E0");
        g += P("M 323,836 L 284,930 L 376,900 Z", x.f, OL, 7) + P("M 461,836 L 500,930 L 408,900 Z", x.f, OL, 7);
      }
      return g + K.hemBand(o, 50, x.d) + K.sleeves(x.f, { end: 1520, e0: 12, e1: 14, cuff: x.d, cuffH: 40 });
    },
    puff_top(x) {
      const K = B(), o = { neck: nk(x, "square"), e: 6, fit: 0.2, len: 1360, hem: 6 };
      return K.P(K.topD(o), x.f) + (x.back ? "" : `<g transform="translate(0 8)">${K.P(K.neckLine("square"), "none", x.d, 6)}</g>`) + K.sleeves(x.f, K.sl("puff", { gather: x.d }));
    },
    corset(x) {
      const K = B(), { P, OL } = h(), lc = x.c2 || "#FFFFFF", o = { neck: "sweet", e: 2, fit: 0, len: 1340, hem: 30 };
      let g = P(K.topD(o), x.f);
      for (const xx of [282, 330, 454, 502]) g += P(`M ${xx},${xx < 300 || xx > 480 ? 1000 : 990} L ${xx + (xx < 392 ? 6 : -6)},1330`, "none", x.d, 5);
      if (!x.back) {
        for (let y = 1040; y < 1320; y += 50) g += P(`M 374,${y} L 410,${y + 26} M 410,${y} L 374,${y + 26}`, "none", lc, 5);
        g += P("M 374,1030 L 374,1350 M 410,1030 L 410,1350", "none", OL, 4);
      }
      return g + sheen("M 262,1050 Q 256,1180 266,1300", 10);
    },
    sequin_top(x) {
      const K = B(), o = { neck: "straight", e: 4, fit: 0.15, len: 1390, hem: 6 };
      return K.straps(x.c, 290, 992, 298, 862, 6) + K.P(K.topD(o), x.f) + sparkles([[290, 1080, 18], [500, 1190, 22], [360, 1320, 16]]);
    },
    fur_coat(x) {
      const K = B(), { P, E, OL } = h(), inner = x.c2 || "#2E2733", o = { neck: "crew", e: 24, fit: 0.9, len: 1660, hem: 8 };
      let g = P(K.topD(o), x.f);
      if (!x.back) g += P("M 334,860 L 450,860 L 464,1664 L 320,1664 Z", inner, OL, 7);
      for (let i = 0; i < 22; i++) { const xx = 210 + (i * 97) % 380, yy = 980 + (i * 173) % 640; if (!x.back && xx > 310 && xx < 474) continue; g += P(`M ${xx},${yy} q 10,-12 20,0`, "none", x.d, 5); }
      g += P("M 262,858 Q 236,950 300,996 Q 392,1030 484,996 Q 548,950 522,858 Q 392,800 262,858 Z", x.l, OL, 7) + P("M 300,996 Q 392,1030 484,996", "none", x.d, 5);
      g += K.sleeves(x.f, { end: 1490, e0: 20, e1: 26 });
      return g + twin(E(136, 1494, 50, 30, x.l, OL, 7));
    },
    satin_blouse(x) {
      const K = B(), { P } = h(), o = { neck: nk(x, "deepv"), e: 10, fit: 0.4, len: 1420, hem: 8 };
      let g = P(K.topD(o), x.f);
      if (!x.back) g += P("M 392,1080 Q 450,1170 520,1260", "none", x.d, 6);
      return g + sheen("M 270,1000 Q 258,1150 274,1340", 14) + sheen("M 512,1010 Q 526,1150 514,1300", 10) + K.sleeves(x.f, { end: 1512, e0: 10, e1: 16 });
    },

    // ===== низ =====
    jeans(x) { return B().jeansArt(x.c); },
    joggers(x) {
      const K = B(), { P, OL } = h(), o = { rise: 1290, len: 2690, ob: [10, 14, 18, 8], ib: [8, 12, 16, 6] };
      let g = P(K.pantsD(o), x.f) + K.waistband(1290, 40, x.d, 5) + P("M 362,1330 Q 354,1400 342,1424 M 422,1330 Q 430,1400 442,1424", "none", "#FFFFFF", 5);
      const [a, b] = K.pantX(o, 2636);
      return g + twin(P(`M ${(a + 2).toFixed(1)},2636 L ${(b - 2).toFixed(1)},2636 L ${(b - 2).toFixed(1)},2694 L ${(a + 2).toFixed(1)},2694 Z`, x.d, OL, 6)
        + P(`M ${(K.bodyX(1360) - 2).toFixed(1)},1360 L ${(a + 6).toFixed(1)},2630`, "none", "#FFFFFF", 8));
    },
    shorts(x) {
      const K = B(), { P, OL } = h(), o = { rise: 1290, len: 1720, ob: [10, 14, 14, 14], ib: [8, 12, 12, 12] };
      const [a, b] = K.pantX(o, 1690);
      return P(K.pantsD(o), x.f) + twin(P(`M ${(a - 1).toFixed(1)},1690 L ${(b + 1).toFixed(1)},1690`, "none", x.d, 6)
        + P(`M ${(K.bodyX(1290) + 16).toFixed(1)},1330 Q ${(K.bodyX(1290) + 50).toFixed(1)},1370 ${(K.bodyX(1290) + 86).toFixed(1)},1336`, "none", x.d, 5))
        + P("M 392,1320 L 392,1560", "none", x.d, 5);
    },
    mini_skirt(x) {
      const K = B(), { P, C, OL } = h(), sk = { rise: 1290, len: 1770, hip: 14, hem: 198, curve: 14 };
      return P(K.skirtD(sk), x.f) + P(`M ${(K.bodyX(1326) - 4).toFixed(1)},1326 Q 392,1336 ${(784 - K.bodyX(1326) + 4).toFixed(1)},1326`, "none", x.d, 7) + C(330, 1308, 8, x.d, OL, 3)
        + P("M 300,1340 L 276,1772 M 484,1340 L 508,1772", "none", x.d, 5);
    },
    leggings(x) {
      const K = B(), o = { rise: 1280, len: 2700, ob: [2, 2, 2, 2], ib: [2, 2, 2, 2], cr: 8 };
      return K.P(K.pantsD(o), x.f) + twin(h().P("M 246,1560 Q 258,1900 266,2300", "none", x.l, 5, 'opacity="0.6"'));
    },
    pleated(x) {
      const K = B(), { P } = h(), sk = { rise: 1272, len: 1920, hip: 24, hem: 252, curve: 20 };
      let g = P(K.skirtD(sk), x.f) + K.waistband(1272, 34, x.d);
      const w0 = 392 - K.bodyX(1306) + 3;
      for (let i = 1; i < 10; i++) { const t = i / 10; g += P(`M ${(392 - w0 + 2 * w0 * t).toFixed(1)},1312 L ${(140 + 504 * t).toFixed(1)},${(1920 + Math.sin(t * Math.PI) * 18).toFixed(1)}`, "none", x.d, 5); }
      return g;
    },
    flares(x) {
      const K = B(), { P } = h(), o = { rise: 1280, len: 2790, ob: [4, 4, 6, 44], ib: [3, 3, 5, 30], cr: 10 };
      return P(K.pantsD(o), x.f) + P(`M ${(K.bodyX(1320) - 2).toFixed(1)},1320 L ${(784 - K.bodyX(1320) + 2).toFixed(1)},1320`, "none", x.d, 6)
        + twin(P("M 296,1700 Q 300,2300 270,2780", "none", x.d, 5));
    },
    pencil(x) {
      const K = B(), { P, OL } = h(), sk = { rise: 1262, len: 2160, hip: 10, shape: "pencil", curve: 8 };
      return P(K.skirtD(sk), x.f) + K.waistband(1262, 36, x.d) + P("M 430,2168 L 430,2060", "none", OL, 6) + P("M 300,1310 L 306,1420 M 484,1310 L 478,1420", "none", x.d, 5);
    },
    leather_skirt(x) {
      const K = B(), { P } = h(), sk = { rise: 1282, len: 1740, hip: 10, hem: 190, curve: 12 };
      return P(K.skirtD(sk), x.f) + K.waistband(1282, 32, x.d) + P("M 470,1320 L 476,1720", "none", "#D8D8E0", 6)
        + sheen("M 266,1380 L 248,1700", 12) + sheen("M 530,1400 L 546,1660", 8);
    },
    mom_jeans(x) {
      const K = B(), { P, OL } = h(), o = { rise: 1262, len: 2600, ob: [12, 16, 18, 20], ib: [8, 12, 16, 18], cr: 18 }, l = h().shade(x.c, 0.3);
      const [a, b] = K.pantX(o, 2556);
      return P(K.pantsD(o), x.f) + twin(P(`M ${(a - 1).toFixed(1)},2556 L ${(b + 1).toFixed(1)},2556 L ${(b + 1).toFixed(1)},2604 L ${(a - 1).toFixed(1)},2604 Z`, l, OL, 6))
        + K.waistband(1262, 40, x.d) + P(`M ${(K.bodyX(1262) + 22).toFixed(1)},1262 L ${(K.bodyX(1262) + 22).toFixed(1)},1302 M 392,1262 L 392,1302 M ${(784 - K.bodyX(1262) - 22).toFixed(1)},1262 L ${(784 - K.bodyX(1262) - 22).toFixed(1)},1302`, "none", OL, 5)
        + P("M 392,1302 L 392,1560", "none", x.d, 5);
    },
    tulle(x) {
      const K = B(), { P } = h(), sk = { rise: 1272, len: 1830, hip: 44, hem: 300, curve: 26 };
      let g = P(K.skirtD(sk), x.f, h().OL, 9, 'fill-opacity="0.75"');
      g += P(K.skirtD({ rise: 1290, len: 1760, hip: 30, hem: 250, curve: 20 }), x.l, "none", 0, 'opacity="0.7"');
      const [hx, hy, hm] = K.hemOf(sk);
      let sc = `M ${hx},${hy}`; for (let i = 1; i <= 12; i++) { const xx = hx + (784 - 2 * hx) * i / 12, xm = hx + (784 - 2 * hx) * (i - 0.5) / 12; sc += ` Q ${xm.toFixed(1)},${hy + 40 + (hm - hy) * Math.sin(Math.PI * (i - 0.5) / 12)} ${xx.toFixed(1)},${(hy + (hm - hy) * Math.sin(Math.PI * i / 12)).toFixed(1)}`; }
      return g + P(sc, "none", x.d, 6) + K.waistband(1272, 30, x.d) + sparkles([[200, 1640, 14], [580, 1600, 16], [400, 1740, 12]]);
    },
    satin_midi(x) {
      const K = B(), { P } = h(), sk = { rise: 1262, len: 2290, hip: 16, hem: 232, curve: 20 };
      return P(K.skirtD(sk), x.f) + K.waistband(1262, 36, x.d) + P("M 300,1320 Q 280,1800 240,2290 M 480,1320 Q 500,1800 530,2290", "none", x.d, 5) + sheen("M 380,1330 Q 372,1800 360,2280", 14);
    },
    palazzo(x) {
      const K = B(), { P } = h(), o = { rise: 1262, len: 2880, ob: [16, 44, 76, 116], ib: [10, 20, 28, 34], cr: 24 };
      return P(K.pantsD(o), x.f) + K.waistband(1262, 38, x.d) + twin(P("M 290,1420 L 220,2870", "none", x.d, 5));
    },

    // ===== платья =====
    tee_dress(x) {
      const K = B(), { P } = h(), o = { neck: nk(x, "crew"), e: 12, fit: 0.65, len: 1960, flare: 40, hem: 14 };
      return P(K.topD(o), x.f) + (x.back ? "" : rib("crew", x.d)) + P(`M ${(K.sideX(1910, o) + 4).toFixed(1)},1910 Q 392,1936 ${(784 - K.sideX(1910, o) - 4).toFixed(1)},1910`, "none", x.d, 6) + K.sleeves(x.f, K.sl("short"));
    },
    floral(x) {
      const K = B(), { P } = h(), sk = { rise: 1262, len: 2000, hip: 22, hem: 250, curve: 20 };
      return {
        low: P(K.skirtD(sk), x.f),
        up: K.straps(x.c, 290, 996, 298, 862, 7) + P(K.topD({ neck: "straight", e: 6, fit: 0.2, len: 1292, hem: 8 }), x.f),
      };
    },
    shirt_dress(x) {
      const K = B(), { P, OL } = h(), b = x.c2 || h().shade(x.c, -0.35), o = { neck: nk(x, "crew"), e: 10, fit: 0.4, len: 2010, flare: 50, hem: 12 };
      let g = P(K.topD(o), x.f);
      if (!x.back) {
        g += P("M 392,884 L 392,2018", "none", OL, 6) + buttons(408, [950, 1060, 1170, 1420, 1560, 1700, 1840]);
        g += P("M 323,836 L 290,902 L 386,890 Z", x.f, OL, 7) + P("M 461,836 L 494,902 L 398,890 Z", x.f, OL, 7);
      }
      g += K.waistband(1240, 40, b, 8);
      if (!x.back) g += P("M 392,1260 L 360,1360 M 392,1260 L 422,1366", "none", b, 10);
      return g + K.sleeves(x.f, K.sl("long", { e0: 9, e1: 12, cuff: x.f, cuffH: 42 }));
    },
    ruffle(x) {
      const K = B(), { P, OL } = h(), sk = { rise: 1262, len: 2060, hip: 26, hem: 256, curve: 20 };
      let low = P(K.skirtD(sk), x.f);
      for (const [y, w] of [[1520, 200], [1760, 236], [2000, 262]]) low += P(`M ${392 - w},${y} ${K.ruffle(392 - w, y, 392 + w, y, 34, 10, 14).replace(/^M \S+ /, "")}`, x.l, OL, 7);
      const up = P(K.topD({ neck: nk(x, "square"), e: 6, fit: 0.1, len: 1292, hem: 8 }), x.f) + (x.back ? "" : `<g transform="translate(0 8)">${P(K.neckLine("square"), "none", x.d, 6)}</g>`) + K.sleeves(x.f, K.sl("puff", { gather: x.d }));
      return { low, up };
    },
    ballgown(x) {
      const K = B(), { P, OL } = h(), tr = x.c2 || "#FFFFFF", sk = { rise: 1262, len: 2880, hip: 70, hem: 440, curve: 30 };
      let low = P(K.skirtD(sk), x.f);
      for (const [a, b] of [[[300, 1320], [140, 2880]], [[392, 1330], [392, 2908]], [[484, 1320], [644, 2880]], [[240, 1330], [10, 2870]], [[544, 1330], [774, 2870]]])
        low += P(`M ${a} Q ${(a[0] + b[0]) / 2 + (a[0] < 392 ? -30 : a[0] > 392 ? 30 : 0)},${(a[1] + b[1]) / 2} ${b}`, "none", x.d, 6);
      low += sparkles([[120, 2500, 22], [640, 2300, 20], [400, 2650, 16], [260, 1900, 14], [560, 1700, 14]]);
      let up = P(K.topD({ neck: "sweet", e: 4, fit: 0, len: 1292, hem: 10 }), x.f) + P(`M ${(K.bodyX(1290) - 4).toFixed(1)},1290 Q 392,1310 ${(784 - K.bodyX(1290) + 4).toFixed(1)},1290`, "none", tr, 10);
      up += P(`M 166,968 Q 392,1004 618,968 L 624,1030 ${K.ruffle(624, 1030, 160, 1030, 30, 10, 24).replace(/^M \S+ /, "")} Z`, x.l, OL, 7);
      return { low, up };
    },
    mermaid(x) {
      const K = B(), { P } = h(), F = K.FLOOR;
      const D = K.sym([[392, 1262], [K.bodyX(1262) - 3, 1262, 1], [K.bodyX(1452) - 10, 1452], [K.bodyX(1700) - 8, 1700], [K.bodyX(1950) - 4, 1950], [250, 2140], [214, 2420], [140, 2740], [96, F + 6, 1], [392, F + 26]]);
      return {
        low: P(D, x.f) + P("M 250,2140 Q 392,2170 534,2140", "none", x.d, 6) + P("M 300,2170 Q 250,2500 190,2860 M 484,2170 Q 534,2500 594,2860 M 392,2180 L 392,2890", "none", x.d, 5) + sheen("M 270,1400 Q 262,1700 274,1950", 14),
        up: K.straps(x.c, 290, 996, 298, 862, 6) + P(K.topD({ neck: "straight", e: 4, fit: 0, len: 1292, hem: 8 }), x.f),
      };
    },
    princess(x) {
      const K = B(), { P, OL, C } = h(), tr = x.c2 || "#E8B931", sk = { rise: 1262, len: 2880, hip: 66, hem: 420, curve: 30 };
      let low = P(K.skirtD(sk), x.f);
      for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5; low += P(`M ${(K.bodyX(1300) + (784 - 2 * K.bodyX(1300)) * t).toFixed(1)},1300 L ${(-28 + 840 * t).toFixed(1)},2890`, "none", x.l, 22, 'opacity="0.55"'); }
      let gar = "M 40,2420"; for (let i = 1; i <= 6; i++) gar += ` Q ${(40 + 704 * (i - 0.5) / 6).toFixed(1)},2520 ${(40 + 704 * i / 6).toFixed(1)},2420`;
      low += P(gar, "none", tr, 9);
      for (let i = 0; i <= 6; i++) low += C(40 + 704 * i / 6, 2420, 12, tr, OL, 4);
      const up = P(K.topD({ neck: "sweet", e: 4, fit: 0, len: 1292, hem: 10 }), x.f) + P(`M ${(K.bodyX(1290) - 4).toFixed(1)},1290 Q 392,1310 ${(784 - K.bodyX(1290) + 4).toFixed(1)},1290`, "none", tr, 10)
        + K.sleeves(x.l, K.sl("puff", { gather: h().shade(x.l, -0.15) }));
      return { low, up };
    },
    cocktail(x) {
      const K = B(), { P, OL } = h(), sk = { rise: 1262, len: 1990, hip: 24, hem: 244, curve: 18 };
      return {
        low: P(K.skirtD(sk), x.f) + sparkles([[300, 1500, 20], [480, 1700, 16], [340, 1880, 14]]),
        up: P("M 323,842 L 270,1000 M 461,842 L 514,1000", "none", OL, 15) + P("M 323,842 L 270,1000 M 461,842 L 514,1000", "none", x.c, 8)
          + P(K.topD({ neck: "sweet", e: 4, fit: 0, len: 1292, hem: 8 }), x.f) + h().sparkle(290, 1120, 16),
      };
    },

    // ===== обувь (левая, правая — зеркально) =====
    kedy(x) { const { P, OL } = h(); return twin(B().sneakerL(x.c, "#FFFFFF", "#FFFFFF") + P("M 262,2820 Q 264,2784 316,2780 Q 368,2784 370,2820 Z", "#FFFFFF", OL, 6)); },
    flipflops(x) {
      const K = B(), { P, OL } = h();
      return twin(K.soleL(x.c, 2846, K.FLOOR) + K.footL("flat") + P("M 318,2846 L 312,2808 M 312,2808 L 276,2780 M 312,2808 L 350,2780", "none", OL, 13) + P("M 318,2846 L 312,2808 M 312,2808 L 276,2780 M 312,2808 L 350,2780", "none", x.d, 7));
    },
    sneakers(x) { const acc = x.c === "#FFFFFF" ? "#FF8CC4" : "#FFFFFF"; return twin(B().sneakerL(x.c, "#FFFFFF", h().OL, { chunky: 1, stripe: acc })); },
    rainboots(x) { return twin(B().bootL(x.c, 2300, { e: 16, sole: x.d }) + sheen("M 268,2360 L 270,2640", 10)); },
    pumps(x) { return twin(B().heelL(x.c)); },
    ankle_boots(x) { const { P } = h(); return twin(B().bootL(x.c, 2560, { e: 10 }) + P("M 274,2590 L 370,2590", "none", x.d, 6)); },
    flats(x) { return twin(B().flatL(x.c, { bow: x.d })); },
    sandals(x) {   // босоножки на каблуке: ремешки по пальцам и на щиколотке, тонкая подошва
      const K = B(), { P, OL } = h(), st = "M 270,2806 Q 312,2828 352,2804 M 284,2724 Q 320,2742 354,2724 M 318,2742 L 314,2810";
      return twin(P("M 348,2806 L 358,2886", "none", OL, 17) + P("M 348,2806 L 358,2886", "none", x.c, 8) + K.footL("heel")
        + P("M 268,2842 Q 300,2866 344,2838", "none", OL, 17) + P("M 268,2842 Q 300,2866 344,2838", "none", x.c, 8)
        + P(st, "none", OL, 15) + P(st, "none", x.c, 8));
    },
    glass(x) { return twin(B().heelL(x.c, h().P("M 278,2832 Q 306,2812 336,2800", "none", "#FFFFFF", 7, 'opacity="0.9"') + h().sparkle(286, 2806, 12))); },
    stilettos(x) { return twin(B().heelL(x.c, rhinestones([[278, 2836], [300, 2846], [324, 2842], [342, 2822]]))); },
    otk(x) { return twin(B().bootL(x.c, 1990, { e: 10 }) + sheen("M 266,2050 L 268,2560", 10)); },

    // ===== сумки (в правой руке или на плече) =====
    backpack(x) {
      const { P, OL, C } = h(), [hx, hy] = HANDR;
      return P(`M ${hx - 24},${hy + 6} Q ${hx},${hy - 40} ${hx + 24},${hy + 6}`, "none", OL, 10)
        + P(`M ${hx - 68},${hy + 30} Q ${hx - 68},${hy} ${hx - 36},${hy} L ${hx + 36},${hy} Q ${hx + 68},${hy} ${hx + 68},${hy + 30} L ${hx + 72},${hy + 220} Q ${hx + 72},${hy + 244} ${hx + 48},${hy + 244} L ${hx - 48},${hy + 244} Q ${hx - 72},${hy + 244} ${hx - 72},${hy + 220} Z`, x.c)
        + P(`M ${hx - 52},${hy + 110} L ${hx + 52},${hy + 110} L ${hx + 52},${hy + 214} L ${hx - 52},${hy + 214} Z`, x.d, OL, 6) + P(`M ${hx - 40},${hy + 56} L ${hx + 40},${hy + 56}`, "none", OL, 5) + C(hx, hy + 160, 7, "#FFFFFF", OL, 3);
    },
    tote(x) {
      const { P, OL } = h();
      return P("M 540,886 L 590,1330 M 578,900 L 724,1330", "none", OL, 12) + P("M 540,886 L 590,1330 M 578,900 L 724,1330", "none", x.c, 6)
        + P("M 568,1320 L 746,1320 L 762,1560 L 552,1560 Z", x.c) + P("M 604,1390 Q 656,1440 708,1390", "none", x.d, 6);
    },
    crossbody(x) {
      const { P, OL, C } = h();
      return P("M 300,866 L 600,1400", "none", OL, 13) + P("M 300,866 L 600,1400", "none", x.c, 7)
        + P("M 560,1390 L 692,1390 L 696,1506 Q 626,1520 556,1506 Z", x.c) + P("M 560,1390 L 692,1390 L 688,1446 Q 626,1460 564,1446 Z", x.d, OL, 6) + C(626, 1452, 8, "#E8B931", OL, 3);
    },
    baguette(x) {
      const { P, OL, C } = h(), [hx, hy] = HANDR;
      return P(`M ${hx - 30},${hy + 40} Q ${hx},${hy - 30} ${hx + 30},${hy + 40}`, "none", OL, 9) + P(`M ${hx - 78},${hy + 46} Q ${hx},${hy + 28} ${hx + 78},${hy + 46} L ${hx + 70},${hy + 124} Q ${hx},${hy + 138} ${hx - 70},${hy + 124} Z`, x.c)
        + P(`M ${hx - 78},${hy + 46} Q ${hx},${hy + 28} ${hx + 78},${hy + 46} L ${hx + 58},${hy + 88} Q ${hx},${hy + 98} ${hx - 58},${hy + 88} Z`, x.d, OL, 6) + C(hx, hy + 92, 9, "#E8B931", OL, 3);
    },
    clutch(x) {
      const { P, OL } = h(), [hx, hy] = HANDR;
      return P(`M ${hx - 80},${hy - 20} L ${hx + 76},${hy - 20} L ${hx + 70},${hy + 68} Q ${hx},${hy + 80} ${hx - 74},${hy + 68} Z`, x.c) + P(`M ${hx - 80},${hy - 20} L ${hx + 76},${hy - 20} L ${hx - 2},${hy + 32} Z`, x.d, OL, 6)
        + rhinestones([[hx - 58, hy + 52], [hx - 30, hy + 58], [hx - 2, hy + 60], [hx + 26, hy + 58], [hx + 54, hy + 52]]) + h().sparkle(hx + 60, hy - 8, 12);
    },
    heart_bag(x) {
      const { P } = h(), [hx, hy] = HANDR, y0 = hy + 70;
      return P(`M ${hx - 30},${y0 + 10} Q ${hx},${hy} ${hx + 30},${y0 + 10}`, "none", "#E8B931", 7)
        + P(`M ${hx},${y0 + 190} C ${hx - 120},${y0 + 110} ${hx - 90},${y0 - 10} ${hx - 20},${y0 + 18} Q ${hx},${y0 + 26} ${hx},${y0 + 50} Q ${hx},${y0 + 26} ${hx + 20},${y0 + 18} C ${hx + 90},${y0 - 10} ${hx + 120},${y0 + 110} ${hx},${y0 + 190} Z`, x.c)
        + sheen(`M ${hx - 50},${y0 + 60} Q ${hx - 44},${y0 + 40} ${hx - 28},${y0 + 36}`, 8) + h().sparkle(hx + 40, y0 + 70, 12);
    },

    // ===== наряды с картинки (образы p034+) =====
    puff_blouse(x) {   // блузка: рукава-фонарики, круглый воротничок и бант-лента; заправлена — кончается у пояса
      const K = B(), { P, OL } = h(), b = x.c2 || "#2E2733", o = { neck: nk(x, "crew"), e: 10, fit: 0.3, len: 1280, hem: 2 };
      let g = P(K.topD(o), x.f);
      if (!x.back) {
        g += P("M 392,900 L 392,1282", "none", x.d, 5) + buttons(392, [1010, 1110, 1210], x.f);
        g += twin(P("M 392,880 C 384,914 338,924 312,902 C 298,890 302,862 320,842 Q 350,868 392,880 Z", x.f, OL, 6));
        g += K.bowAt(392, 890, 0.85, b);
      }
      return g + K.sleeves(x.f, K.sl("puff", { gather: x.d, cuff: x.f, cuffH: 28 }));
    },
    sun_mini(x) {   // сарафан-мини: лиф-сердечко на тонких бретелях с бантиком, юбка-трапеция с оборкой
      const K = B(), { P } = h(), sk = { rise: 1262, len: 1880, hip: 26, hem: 266, curve: 22 };
      const [hx, hy, hm] = K.hemOf(sk);
      const low = P(K.skirtD(sk), x.f) + P(K.hemArc(sk, -78, 10), "none", x.d, 6) + P(K.ruffle(hx + 6, hy - 4, 784 - hx - 6, hy - 4, 14, 18, hm - hy), "none", x.d, 5);
      const up = K.straps(x.c, 300, 992, 306, 858, 5) + P(K.topD({ neck: "sweet", e: 4, fit: 0, len: 1292, hem: 8 }), x.f) + (x.back ? "" : K.bowAt(392, 1006, 0.42, "#FFFFFF"));
      return { low, up };
    },
    cami_crop(x) {   // кроп-топ на тонких бретелях: открывает живот
      const K = B(), { P } = h(), o = { neck: "cami", e: 3, fit: 0, len: 1178, hem: 4 };
      return K.straps(x.c, 300, 970, 306, 858, 5) + P(K.topD(o), x.f)
        + (x.back ? "" : K.bowAt(392, 1006, 0.38, x.c2 || x.d)) + P("M 300,1150 Q 392,1162 484,1150", "none", x.d, 5);
    },
    baggy_jeans(x) {   // широкие джинсы на низкой посадке: штанины до пола прикрывают обувь
      const K = B(), { P } = h(), r = 1300, o = { rise: r, len: 2806, ob: [12, 42, 68, 88], ib: [8, 24, 36, 46], cr: 22, hemDip: 6 }, wx = K.bodyX(r);
      let g = P(K.pantsD(o), x.f) + K.waistband(r, 36, x.d, 5) + P("M 392,1336 L 392,1560", "none", x.d, 5);
      const [a, b] = K.pantX(o, 2774);
      g += twin(P(`M ${(wx + 34).toFixed(1)},1340 Q ${(wx + 58).toFixed(1)},1408 ${(wx + 104).toFixed(1)},1410`, "none", x.d, 5)
        + P(`M ${(wx + 20).toFixed(1)},${r - 4} L ${(wx + 20).toFixed(1)},${r + 40}`, "none", x.d, 9)
        + P("M 300,1640 Q 288,2200 266,2780", "none", x.l, 6, 'opacity="0.6"')
        + P(`M ${(a + 2).toFixed(1)},2774 L ${(b - 2).toFixed(1)},2774`, "none", x.d, 5));
      return g;
    },
    offsh_crop(x) {   // топ с открытыми плечами: резинка по рукам, длинные рукава-клёш, открытый живот
      const K = B(), { P, OL } = h();
      let g = P(K.topD({ neck: "offsh", e: 4, fit: 0.15, len: 1196, hem: 4 }), x.f);
      g += K.clipTo("M -200,950 L 1000,950 L 1000,1800 L -200,1800 Z", K.sleeves(x.f, { end: 1486, e0: 10, e1: 64 }));
      g += P("M 182,934 Q 392,954 602,934 L 604,974 Q 392,994 180,974 Z", x.f, OL, 7);
      for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, xx = 186 + 412 * t, yy = 934 + 40 * t * (1 - t); g += P(`M ${xx.toFixed(1)},${(yy + 10).toFixed(1)} l 0,18`, "none", x.d, 4); }
      return g;
    },
    belt_skirt(x) {   // мини-юбка с ремнём в заклёпках и цепочкой
      const K = B(), { P, C, E, OL } = h(), sk = { rise: 1282, len: 1792, hip: 14, hem: 206, curve: 14 };
      let g = P(K.skirtD(sk), x.f) + P("M 300,1340 L 272,1792 M 484,1340 L 512,1792 M 392,1352 L 392,1804", "none", x.d, 5);
      const by = 1290, a = K.bodyX(by) - 8, a2 = K.bodyX(by + 38) - 8, mt = "#D8D8E0";
      g += P(K.sym([[392, by], [a, by, 1], [a2, by + 38, 1], [392, by + 38]]), "#1E1A22", OL, 7);
      for (let xx = a + 30; xx < 784 - a - 24; xx += 34) if (Math.abs(xx - 329) > 34) g += C(xx, by + 19, 6, mt, OL, 3);
      const bk = `M 306,${by - 8} L 352,${by - 8} L 352,${by + 46} L 306,${by + 46} Z`;
      g += P(bk, "none", OL, 13) + P(bk, "none", mt, 6);
      for (let i = 0; i <= 16; i++) {   // цепочка провисает от левого бедра к правому
        const t = i / 16, xx = (1 - t) * (1 - t) * 276 + 2 * (1 - t) * t * 392 + t * t * 508, yy = (1 - t) * (1 - t) * 1338 + 2 * (1 - t) * t * 1520 + t * t * 1338;
        g += i % 2 ? E(xx, yy, 9, 5.5, "none", "#C9CED8", 4) : E(xx, yy, 5, 8, "none", "#C9CED8", 4);
      }
      return g;
    },
    combat(x) {   // грубые ботинки на шнуровке и толстой подошве
      const K = B(), { P } = h(), top = 2440;
      let one = K.bootL(x.c, top, { e: 14, chunky: 1, sole: "#1E1A22" });
      one += P(`M ${(K.bodyX(top) - 14).toFixed(1)},${top + 34} L ${Math.min(389, K.innerX(top) + 14).toFixed(1)},${top + 34}`, "none", x.d, 7);
      for (let y = top + 70; y < 2760; y += 46) one += P(`M 300,${y} L 340,${y + 22} M 340,${y} L 300,${y + 22}`, "none", x.l, 5);
      return twin(one + P("M 244,2846 L 386,2846", "none", "#55505A", 5));
    },
    lounge_pants(x) {   // широкие домашние брюки на резинке с завязками
      const K = B(), { P, C, OL } = h(), r = 1278, o = { rise: r, len: 2774, ob: [14, 30, 42, 52], ib: [10, 18, 22, 24], cr: 20, hemDip: 4 }, wx = K.bodyX(r);
      let g = P(K.pantsD(o), x.f) + K.waistband(r, 46, x.c, 5);
      for (let xx = wx + 18; xx < 784 - wx - 12; xx += 24) g += P(`M ${xx.toFixed(1)},${r + 10} L ${xx.toFixed(1)},${r + 36}`, "none", x.d, 4);
      const cord = "M 384,1300 Q 370,1370 380,1440 M 400,1300 Q 414,1370 404,1440";
      g += P(cord, "none", OL, 12) + P(cord, "none", "#FFFFFF", 6) + C(392, 1300, 8, "#FFFFFF", OL, 4);
      const [a, b] = K.pantX(o, 2752);
      return g + twin(P(`M ${(a + 4).toFixed(1)},2752 L ${(b - 4).toFixed(1)},2752`, "none", x.d, 5));
    },
    bear_slippers(x) { return twin(B().bearL(x.c)); },
    slip_maxi(x) {   // атласное платье-комбинация на бретелях, длинное, с высоким разрезом на одной ноге
      const K = B(), { P } = h(), bx = K.bodyX, hy = 2750, R = (p) => [784 - p[0], p[1]].concat(p.slice(2));
      const side = [[bx(1262) - 3, 1262, 1], [bx(1452) - 10, 1452], [bx(1700) - 12, 1700], [bx(2000) - 18, 2000], [bx(2300) - 24, 2300], [216, 2560], [208, hy - 10], [214, hy, 1]];
      const pts = [[392, 1262]].concat(side, [[262, hy + 4, 1], [304, 1900, 1], [336, hy + 8, 1], [392, hy + 12]], side.slice().reverse().map(R));
      const low = P(K.pth(pts, true), x.f) + P("M 330,1300 Q 340,1700 330,1880 M 470,1300 Q 480,1900 500,2740", "none", x.d, 5)
        + sheen("M 262,1400 Q 252,1700 262,1900", 14) + sheen("M 530,1500 Q 548,2100 540,2600", 10);
      const up = K.straps(x.c, 300, 994, 306, 858, 5) + P(K.topD({ neck: "sweet", e: 3, fit: 0, len: 1292, hem: 8 }), x.f) + sheen("M 270,1060 Q 262,1160 272,1260", 10);
      return { low, up };
    },
    hoodie_big(x) {   // худи оверсайз: капюшон, шнурки, карман-кенгуру и маленький логотип
      const K = B(), { P, OL } = h(), hd = x.d, o = { neck: nk(x, "crew"), e: 24, fit: 1, len: 1572, hem: 8, sh: 12 };
      let g = P(K.topD(o), x.f) + K.hemBand(o, 58, hd);
      if (x.back) g += P("M 300,846 Q 290,1040 392,1080 Q 494,1040 484,846 Q 392,880 300,846 Z", hd) + P("M 328,884 Q 392,1020 456,884", "none", h().shade(x.c, -0.3), 6);
      else {
        g += P("M 296,842 Q 392,944 488,842 L 461,840 Q 392,898 323,840 Z", hd);
        for (const [x0, x1] of [[364, 356], [420, 428]]) g += P(`M ${x0},900 L ${x1},1030`, "none", OL, 12) + P(`M ${x0},900 L ${x1},1030`, "none", "#FFFFFF", 6);
        g += P("M 280,1330 L 504,1330 L 540,1476 L 244,1476 Z", hd, OL, 7) + print("logo", 446, 1004);
      }
      return g + K.sleeves(x.f, { end: 1532, e0: 20, e1: 26, cuff: hd, cuffH: 54 });
    },
    crop_cardigan(x) {   // укороченный кардиган с бантиком поверх белого топа
      const K = B(), { P, OL } = h(), inner = x.c2 || "#FFFFFF", o = { neck: nk(x, "v"), e: 12, fit: 0.55, len: 1226, hem: 4 };
      let g = "";
      if (!x.back) g += P(K.topD({ neck: "scoop", e: 6, fit: 0.2, len: 1280, hem: 4 }), inner);   // белый топ под кардиганом: виден в вырезе и ниже края
      g += P(K.topD(o), x.f);
      if (!x.back) g += P(K.neckLine("v"), "none", x.d, 14) + P(K.neckLine("v"), "none", OL, 5) + buttons(392, [1080, 1150], "#FFFFFF") + K.bowAt(392, 1010, 0.62, x.d);
      return g + K.hemBand(o, 34, x.d) + K.sleeves(x.f, { end: 1520, e0: 14, e1: 14, cuff: x.d, cuffH: 42 });
    },
    tube_top(x) {   // топ-бандо без бретелей: открывает плечи и живот
      const K = B(), { P } = h(), o = { neck: "straight", e: 2, fit: 0, len: 1164, hem: 2 };
      let g = P(K.topD(o), x.f);
      for (const y of [1030, 1070, 1110]) g += P(`M ${(K.bodyX(y) + 4).toFixed(1)},${y} Q 392,${y + 8} ${(784 - K.bodyX(y) - 4).toFixed(1)},${y}`, "none", x.d, 4);
      return g;
    },
    cargo(x) {   // широкие брюки-карго: накладные карманы, цепочка и звёзды
      const K = B(), { P, E, OL } = h(), r = 1296, o = { rise: r, len: 2806, ob: [14, 38, 58, 72], ib: [10, 22, 30, 36], cr: 22, hemDip: 6 };
      let g = P(K.pantsD(o), x.f) + K.waistband(r, 38, x.d, 5) + P("M 392,1334 L 392,1560", "none", x.d, 5);
      const [a, b] = K.pantX(o, 2774);
      g += twin(P("M 204,1820 L 290,1820 L 294,2010 Q 250,2026 202,2010 Z", x.f, OL, 6) + P("M 202,1820 L 292,1820 L 292,1862 L 202,1862 Z", x.d, OL, 6)
        + P(`M ${(a + 2).toFixed(1)},2774 L ${(b - 2).toFixed(1)},2774`, "none", x.d, 5));
      g += star(522, 2330, 34, "#E8E4EE") + star(552, 2446, 20, "#E8E4EE");
      for (let i = 0; i <= 12; i++) {   // цепочка на левом бедре
        const t = i / 12, xx = (1 - t) * (1 - t) * 248 + 2 * (1 - t) * t * 296 + t * t * 362, yy = (1 - t) * (1 - t) * 1350 + 2 * (1 - t) * t * 1780 + t * t * 1356;
        g += i % 2 ? E(xx, yy, 9, 5.5, "none", "#C9CED8", 4) : E(xx, yy, 5, 8, "none", "#C9CED8", 4);
      }
      return g;
    },
    turtleneck(x) {   // объёмный свитер с высоким горлом и косами
      const K = B(), { P, OL } = h(), o = { neck: nk(x, "crew"), e: 20, fit: 0.9, len: 1400, hem: 8, sh: 8 };
      let g = P(K.topD(o), x.f);
      for (const xx of [282, 338, 446, 502]) g += P(`M ${xx},960 q 14,26 0,52 t 0,52 t 0,52 t 0,52 t 0,52 t 0,52 t 0,52`, "none", x.d, 6);
      g += K.hemBand(o, 54, x.d);
      g += P(x.back ? "M 318,752 Q 392,740 466,752 L 474,880 Q 392,890 310,880 Z" : "M 318,752 Q 392,770 466,752 L 474,880 Q 392,902 310,880 Z", x.f, OL, 7);
      for (const xx of [336, 360, 384, 408, 432, 456]) g += P(`M ${xx},770 L ${(xx + (xx - 392) * 0.06).toFixed(1)},880`, "none", x.d, 4);
      return g + K.sleeves(x.f, { end: 1524, e0: 18, e1: 24, cuff: x.d, cuffH: 56 });
    },
    mini_tights(x) {   // юбка-мини и тёмные колготки
      const K = B(), { P } = h(), sk = { rise: 1268, len: 1770, hip: 14, hem: 200, curve: 14 };
      return K.tights(x.c2 || "#2E2733", 0.88) + P(K.skirtD(sk), x.f) + K.waistband(1268, 32, x.d) + P("M 300,1330 L 278,1770 M 484,1330 L 506,1770", "none", x.d, 5);
    },
    bear_boots(x) {   // пушистые угги с мордочкой мишки
      const K = B(), { P, C, E, OL } = h(), top = 2420, d = x.d;
      let one = C(258, 2756, 17, x.c, OL, 6) + C(380, 2756, 17, x.c, OL, 6) + C(258, 2756, 8, "#F7C9C2", "none", 0) + C(380, 2756, 8, "#F7C9C2", "none", 0);
      one += K.bootL(x.c, top, { e: 24, sole: d });
      const a = K.bodyX(top) - 32, b = Math.min(394, K.innerX(top) + 32);
      one += P(`M ${a.toFixed(1)},${top + 80} L ${a.toFixed(1)},${top + 10} ${K.ruffle(a, top + 10, b, top + 10, -20, 5, 0).replace(/^M \S+ /, "")} L ${b.toFixed(1)},${top + 80} Q ${((a + b) / 2).toFixed(1)},${top + 96} ${a.toFixed(1)},${top + 80} Z`, x.c, OL, 7);
      for (const [xx, yy] of [[280, 2560], [340, 2600], [300, 2660], [356, 2700]]) one += P(`M ${xx},${yy} q 8,-10 16,0`, "none", d, 4);
      one += C(298, 2792, 6.5, OL, "none", 0) + C(338, 2792, 6.5, OL, "none", 0) + E(318, 2816, 17, 12, "#FFF6EE", d, 4) + E(318, 2810, 6, 4.5, OL, "none", 0)
        + E(276, 2820, 9, 5, "#FFB3C7", "none", 0, 'opacity="0.8"') + E(360, 2820, 9, 5, "#FFB3C7", "none", 0, 'opacity="0.8"');
      return twin(one);
    },
    sneakers_socks(x) {   // массивные кроссовки и гольфы до колена
      const K = B();
      return twin(K.sockL(x.c2 || "#FFFFFF", 2236, { e: 6 }) + K.sneakerL(x.c, "#FFFFFF", h().OL, { chunky: 1 }));
    },
    maryjane_socks(x) {   // туфли «мэри джейн» с бантиком и гольфы с бантиками
      const K = B(), sc = x.c2 || "#FFFFFF";
      return twin(K.footL("flat", sc) + K.sockL(sc, 2240, { e: 6, bow: sc, foot: 1 }) + K.flatL(x.c, { strap: 1, bow: x.c, foot: false }));
    },
    warmers_sneakers(x) {   // кроссовки и пушистые гетры гармошкой
      const K = B();
      return twin(K.sneakerL(x.c, "#FFFFFF", h().OL, { chunky: 1 }) + K.warmerL(x.c2 || "#FFF1D6", 2300));
    },

    // ===== голова =====
    clip(x) {
      const { P, OL } = h(), y = x.nest ? 210 : 190;
      return `<g transform="rotate(28 590 ${y}) translate(590 ${y}) scale(1.6) translate(-590 -${y})">` + P(`M 540,${y - 26} L 640,${y - 26} Q 652,${y} 640,${y + 26} L 540,${y + 26} Q 528,${y} 540,${y - 26} Z`, x.c)
        + P(`M 556,${y - 26} L 556,${y + 26} M 576,${y - 26} L 576,${y + 26} M 596,${y - 26} L 596,${y + 26} M 616,${y - 26} L 616,${y + 26}`, "none", x.d, 5) + `</g>`;
    },
    headband(x) {
      const { P, OL } = h(), d = "M 140,330 C 150,96 290,60 392,60 C 494,60 634,96 644,330";
      return P(d, "none", OL, 46) + P(d, "none", x.c, 32) + P("M 230,140 C 280,90 340,80 392,80", "none", "#FFFFFF", 7, 'opacity="0.55"');
    },
    cap(x) {
      const { P, OL, C } = h();
      return P("M 130,330 C 120,60 664,60 654,330 Q 392,270 130,330 Z", x.c) + P("M 130,330 Q 392,270 654,330 Q 700,350 660,372 Q 392,312 124,372 Q 84,350 130,330 Z", x.d, OL, 8)
        + P("M 392,112 L 392,290 M 260,140 Q 300,220 296,300 M 524,140 Q 484,220 488,300", "none", x.d, 5) + C(392, 108, 12, x.d, OL, 5)
        + P("M 392,226 C 370,200 336,222 392,260 C 448,222 414,200 392,226 Z", x.c === "#FFFFFF" ? "#FF8CC4" : "#FFFFFF", OL, 4);
    },
    beret(x) {
      const { P, OL } = h();
      return P("M 112,250 C 90,120 280,40 440,44 C 620,48 720,140 690,230 Q 600,250 400,232 Q 220,240 112,250 Z", x.c) + P("M 120,246 Q 400,214 688,228", "none", x.d, 10)
        + P("M 450,44 L 458,14", "none", OL, 12) + P("M 450,44 L 458,14", "none", x.d, 6) + sheen("M 230,110 Q 300,80 380,72", 10);
    },
    big_bow(x) {
      const { P, OL, C } = h(), dy = x.nest ? -130 : -10;
      return `<g transform="translate(0 ${dy})">` + P("M 392,120 C 300,20 230,110 260,170 C 290,220 360,170 392,140 Z", x.c) + P("M 392,120 C 484,20 554,110 524,170 C 494,220 424,170 392,140 Z", x.c)
        + P("M 380,140 L 330,250 L 360,242 L 372,266 Z M 404,140 L 454,250 L 424,242 L 412,266 Z", x.d, OL, 6) + C(392, 132, 22, x.d, OL, 6)
        + P("M 300,90 Q 280,120 290,150 M 484,90 Q 504,120 494,150", "none", "#FFFFFF", 6, 'opacity="0.5"') + `</g>`;
    },
    pearl_band(x) {
      const { P, OL, C } = h(), d = "M 140,330 C 150,96 290,60 392,60 C 494,60 634,96 644,330";
      let g = P(d, "none", OL, 30) + P(d, "none", x.c, 18);
      for (let i = 0; i <= 12; i++) { const t = i / 12, a = Math.PI * (1 - t); g += C((392 - 246 * Math.cos(a)).toFixed(0), (330 - 262 * Math.sin(a) + 10 * Math.sin(a * 2) * 0).toFixed(0), 15, "#FFF8F0", OL, 4); }
      return g;
    },
    tiara(x) {
      const { P, OL, C } = h(), dy = x.nest ? -40 : 0;
      let g = `<g transform="translate(0 ${dy}) translate(392 140) scale(1.35) translate(-392 -140)">` + P("M 236,150 Q 392,90 548,150 L 548,164 Q 392,104 236,164 Z", x.c, OL, 6);
      g += P("M 260,140 L 290,80 L 318,124 L 354,46 L 392,104 L 430,46 L 466,124 L 494,80 L 524,140 Q 392,96 260,140 Z", x.c, OL, 6);
      g += C(392, 66, 13, x.c2 || "#7CC6F2", OL, 4) + C(354, 70, 8, "#FFFFFF", OL, 3) + C(430, 70, 8, "#FFFFFF", OL, 3) + C(290, 100, 7, x.c2 || "#7CC6F2", OL, 3) + C(494, 100, 7, x.c2 || "#7CC6F2", OL, 3);
      return g + h().sparkle(470, 40, 14) + `</g>`;
    },
    crown2(x) {
      const { P, OL, C } = h(), dy = x.nest ? -120 : 0;
      return `<g transform="translate(0 ${dy}) translate(392 70) scale(1.45) translate(-392 -70)">` + P("M 296,82 L 300,-20 L 344,30 L 392,-44 L 440,30 L 484,-20 L 488,82 Q 392,66 296,82 Z", x.c)
        + P("M 296,82 Q 392,66 488,82 L 488,96 Q 392,80 296,96 Z", h().shade(x.c, -0.15), OL, 5)
        + C(392, 36, 13, "#FF4F8B", OL, 4) + C(338, 52, 9, "#7CC6F2", OL, 4) + C(446, 52, 9, "#7CC6F2", OL, 4) + C(300, -20, 7, "#FFFFFF", OL, 3) + C(392, -44, 8, "#FFFFFF", OL, 3) + C(484, -20, 7, "#FFFFFF", OL, 3)
        + h().sparkle(460, -10, 12) + `</g>`;
    },
    veil_hat(x) {
      const { P, OL, E } = h(), id = "vl" + h().gid();
      const veil = x.back ? "" : `<defs><pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M 0,0 L 0,22 M 0,0 L 22,0" stroke="${x.c === "#FFFFFF" ? "#C9C3D3" : x.c}" stroke-width="2.5"/></pattern></defs>`
        + P("M 150,300 Q 392,250 640,300 L 620,560 Q 392,520 170,560 Z", `url(#${id})`, "none", 0, 'opacity="0.8"') + P("M 170,560 Q 392,520 620,560", "none", x.c === "#FFFFFF" ? "#C9C3D3" : x.c, 4);   // вуаль только на лице, со спины её нет
      const hat = E(470, 170, 120, 40, x.d, OL, 7) + P("M 350,170 L 350,110 Q 470,80 590,110 L 590,170", x.c, OL, 7) + E(470, 110, 120, 30, x.c, OL, 7)
        + P("M 580,120 C 660,40 700,80 680,140 C 650,110 620,110 580,120 Z", x.c2 || "#FF8CC4", OL, 5);
      return veil + (x.fit ? `<g ${x.fit}>${hat}</g>` : hat);
    },
    star_clips(x) {
      const { P, OL } = h(), st = (cx, cy, r) => { let p = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p += (i ? " L " : "M ") + (cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1); } return P(p + " Z", x.c, OL, 4); };
      return st(552, 160, 44) + st(616, 246, 36) + st(642, 334, 30) + h().sparkle(610, 140, 14);
    },

    // ===== серьги (обе) =====
    studs(x) { const { C, OL } = h(); return [122, 662].map((xx) => C(xx, 530, 11, x.c, OL, 4) + C(xx - 3, 527, 3, "#FFFFFF", "none", 0)).join(""); },
    hoops(x) { const { C, OL } = h(); return [122, 662].map((xx) => C(xx, 560, 28, "none", OL, 12) + C(xx, 560, 28, "none", x.c, 6)).join(""); },
    drops(x) {
      const { P, C, OL } = h();
      return [122, 662].map((xx) => C(xx, 530, 8, "#E8B931", OL, 3) + P(`M ${xx},540 L ${xx},556`, "none", OL, 4) + P(`M ${xx},556 Q ${xx + 20},582 ${xx},600 Q ${xx - 20},582 ${xx},556 Z`, x.c, OL, 4) + C(xx - 5, 578, 3.5, "#FFFFFF", "none", 0)).join("");
    },
    diamonds(x) {
      const { P, OL } = h();
      return [122, 662].map((xx) => P(`M ${xx},516 L ${xx + 16},532 L ${xx},552 L ${xx - 16},532 Z`, x.c, OL, 4) + P(`M ${xx - 16},532 L ${xx + 16},532 M ${xx},516 L ${xx},552`, "none", "#FFFFFF", 2.5) + h().sparkle(xx + 16, 512, 9)).join("");
    },
    chandelier(x) {
      const { P, C, OL } = h();
      return [122, 662].map((xx) => C(xx, 530, 8, x.c, OL, 3) + P(`M ${xx - 30},556 Q ${xx},542 ${xx + 30},556 L ${xx},616 Z`, x.c, OL, 4)
        + [[-24, 576], [0, 590], [24, 576]].map(([dx, y]) => P(`M ${xx + dx},${y} L ${xx + dx},${y + 18}`, "none", OL, 3) + C(xx + dx, y + 26, 7, x.c2 || "#FFFFFF", OL, 3)).join("")).join("");
    },

    // ===== шея =====
    scarf(x) {
      const { P, OL } = h();
      let g = P("M 300,800 Q 392,850 484,800 L 500,860 Q 392,920 284,860 Z", x.c) + P("M 430,880 L 470,1220 L 540,1206 L 486,870 Z", x.c);
      for (const y of [1080, 1130, 1180]) g += P(`M ${446 + (y - 880) * 0.1},${y} L ${520 + (y - 880) * 0.05},${y - 8}`, "none", x.d, 6);
      for (const xx of [478, 496, 514, 532]) g += P(`M ${xx},${1216 - (xx - 470) * 0.2} L ${xx + 2},${1250 - (xx - 470) * 0.2}`, "none", x.c, 6);
      return g + P("M 320,826 Q 392,866 464,826", "none", x.d, 6);
    },
    cord(x) {
      const { P, C, OL } = h();
      return P("M 330,846 L 392,960 L 454,846", "none", x.c, 5) + P("M 392,962 C 372,944 352,964 392,996 C 432,964 412,944 392,962 Z", x.c2 || "#FF8CC4", OL, 4);
    },
    chain(x) {
      const { P, C, OL } = h();
      return P("M 334,840 Q 392,964 450,840", "none", OL, 8) + P("M 334,840 Q 392,964 450,840", "none", x.c, 4.5) + C(392, 930, 18, x.c, OL, 5) + P("M 392,916 L 396,928 L 406,930 L 398,936 L 400,946 L 392,940 L 384,946 L 386,936 L 378,930 L 388,928 Z", "#FFFFFF", "none", 0);
    },
    silk_scarf(x) {
      const { P, OL, C } = h();
      return P("M 318,820 Q 392,872 466,820 L 470,856 Q 392,906 314,856 Z", x.c) + P("M 448,860 L 520,930 L 470,950 Z M 448,860 L 500,960 L 452,968 Z", x.c, OL, 6) + C(448, 860, 14, x.d, OL, 5)
        + C(350, 852, 5, "#FFFFFF", "none", 0) + C(392, 870, 5, "#FFFFFF", "none", 0);
    },
    necklace(x) {
      const { C, P, OL } = h();
      let g = "";
      for (let i = 0; i < 11; i++) { const a = Math.PI * (0.1 + 0.8 * i / 10); g += C((392 - 104 * Math.cos(a)).toFixed(1), (814 + 70 * Math.sin(a)).toFixed(1), 10, x.c, OL, 3.5); }
      g += P("M 392,884 L 414,912 L 392,950 L 370,912 Z", x.c2 || x.c, OL, 4) + h().sparkle(420, 880, 12) + h().sparkle(330, 870, 8);
      return g;
    },
    pearls3(x) {
      const { C, OL } = h();
      let g = "";
      for (const [r, ry, n] of [[96, 64, 9], [112, 96, 11], [128, 128, 13]]) for (let i = 0; i < n; i++) { const a = Math.PI * (0.12 + 0.76 * i / (n - 1)); g += C((392 - r * Math.cos(a)).toFixed(1), (806 + ry * Math.sin(a)).toFixed(1), 10, x.c, OL, 3.5); }
      return g;
    },

    // ===== очки =====
    plain(x) {
      const { P, OL } = h();
      let g = "";
      for (const cx of [285, 499]) g += `<rect x="${cx - 86}" y="394" width="172" height="128" rx="34" fill="#FFFFFF" fill-opacity="0.1" stroke="${OL}" stroke-width="15"/><rect x="${cx - 86}" y="394" width="172" height="128" rx="34" fill="none" stroke="${x.c}" stroke-width="8"/>`;
      return g + P("M 371,446 Q 392,432 413,446", "none", OL, 13) + P("M 371,446 Q 392,432 413,446", "none", x.c, 7) + P("M 199,450 L 140,444 M 585,450 L 644,444", "none", OL, 13) + P("M 199,450 L 140,444 M 585,450 L 644,444", "none", x.c, 7);
    },
    sunglasses(x) {
      const { P, OL } = h();
      let g = "";
      for (const cx of [285, 499]) g += `<rect x="${cx - 90}" y="392" width="180" height="134" rx="44" fill="#2E2733" fill-opacity="0.85" stroke="${OL}" stroke-width="15"/><rect x="${cx - 90}" y="392" width="180" height="134" rx="44" fill="none" stroke="${x.c}" stroke-width="8"/>`
        + P(`M ${cx - 50},420 L ${cx - 20},410`, "none", "#FFFFFF", 7, 'opacity="0.7"');
      return g + P("M 371,446 Q 392,432 413,446 M 195,450 L 140,444 M 589,450 L 644,444", "none", OL, 13) + P("M 371,446 Q 392,432 413,446 M 195,450 L 140,444 M 589,450 L 644,444", "none", x.c, 7);
    },
    cateye(x) {
      const { P, OL } = h(), lens = (cx, s) => `M ${cx - 86 * s},430 Q ${cx - 70 * s},520 ${cx},526 Q ${cx + 76 * s},520 ${cx + 92 * s},440 L ${cx + 110 * s},376 Q ${cx + 20 * s},388 ${cx - 70 * s},396 Q ${cx - 92 * s},404 ${cx - 86 * s},430 Z`;
      let g = "";
      for (const [cx, s] of [[285, -1], [499, 1]]) g += P(lens(cx, s), "#FFFFFF", OL, 15, 'fill-opacity="0.1"') + P(lens(cx, s), "none", x.c, 8);
      return g + P("M 371,446 Q 392,432 413,446", "none", OL, 13) + P("M 371,446 Q 392,432 413,446", "none", x.c, 7);
    },
    heart_glasses(x) {
      const { P, OL } = h(), heart = (cx) => `M ${cx},540 C ${cx - 120},470 ${cx - 96},360 ${cx},410 C ${cx + 96},360 ${cx + 120},470 ${cx},540 Z`;
      let g = "";
      for (const cx of [285, 499]) g += P(heart(cx), x.c, OL, 14, 'fill-opacity="0.6"') + P(`M ${cx - 50},430 Q ${cx - 40},410 ${cx - 20},408`, "none", "#FFFFFF", 7, 'opacity="0.8"');
      return g + P("M 371,446 Q 392,432 413,446 M 190,450 L 140,444 M 594,450 L 644,444", "none", OL, 13) + P("M 371,446 Q 392,432 413,446", "none", x.c, 7)
        + rhinestones([[200, 420], [584, 420]]) + h().sparkle(600, 380, 12);
    },
  };

  // ---------------- виды вещей ----------------
  // slot: top | bottom | dress | shoes | bag | head | ears | neck | eyes
  // open — вырез: шея без нижней линии; bare — голые ноги под ней; under — закрывает обувь; hides — прячет «гнездо»
  const KIND = {
    tee: { slot: "top", n: "футболка", g: "f" }, tank: { slot: "top", n: "майка", g: "f", open: 1 },
    sweatshirt: { slot: "top", n: "свитшот", g: "m" }, blouse_bow: { slot: "top", n: "блузка с бантом", g: "f" },
    shirt: { slot: "top", n: "рубашка", g: "f" }, cardigan: { slot: "top", n: "кардиган", g: "m", open: 1 },
    denim_jacket: { slot: "top", n: "джинсовая куртка", g: "f" }, puff_top: { slot: "top", n: "топ с рукавами-фонариками", g: "m", open: 1 },
    corset: { slot: "top", n: "корсет", g: "m", open: 1 }, sequin_top: { slot: "top", n: "топ с пайетками", g: "m", open: 1 },
    fur_coat: { slot: "top", n: "шубка", g: "f" }, satin_blouse: { slot: "top", n: "атласная блузка", g: "f", open: 1 },
    jeans: { slot: "bottom", n: "джинсы", g: "p" }, joggers: { slot: "bottom", n: "спортивные штаны", g: "p" },
    shorts: { slot: "bottom", n: "шорты", g: "p", bare: 1 }, mini_skirt: { slot: "bottom", n: "юбка-мини", g: "f", bare: 1 },
    leggings: { slot: "bottom", n: "леггинсы", g: "p" }, pleated: { slot: "bottom", n: "юбка-плиссе", g: "f", bare: 1 },
    flares: { slot: "bottom", n: "брюки клёш", g: "p", ankle: 1 }, pencil: { slot: "bottom", n: "юбка-карандаш", g: "f", bare: 1 },
    leather_skirt: { slot: "bottom", n: "кожаная юбка", g: "f", bare: 1 }, mom_jeans: { slot: "bottom", n: "джинсы-мом", g: "p" },
    tulle: { slot: "bottom", n: "юбка-пачка", g: "f", bare: 1 }, satin_midi: { slot: "bottom", n: "атласная юбка миди", g: "f", bare: 1 },
    palazzo: { slot: "bottom", n: "брюки-палаццо", g: "p", under: 1 },
    tee_dress: { slot: "dress", n: "платье-футболка", g: "n" }, floral: { slot: "dress", n: "платье в цветочек", g: "n", open: 1 },
    shirt_dress: { slot: "dress", n: "платье-рубашка", g: "n" }, ruffle: { slot: "dress", n: "платье с рюшами", g: "n", open: 1 },
    ballgown: { slot: "dress", n: "бальное платье", g: "n", open: 1 }, mermaid: { slot: "dress", n: "платье-русалка", g: "n", open: 1 },
    princess: { slot: "dress", n: "платье принцессы", g: "n", open: 1 }, cocktail: { slot: "dress", n: "коктейльное платье", g: "n", open: 1 },
    kedy: { slot: "shoes", n: "кеды", g: "p" }, flipflops: { slot: "shoes", n: "шлёпанцы", g: "p" }, sneakers: { slot: "shoes", n: "кроссовки", g: "p" },
    rainboots: { slot: "shoes", n: "резиновые сапожки", g: "p" }, pumps: { slot: "shoes", n: "туфли-лодочки", g: "p" },
    ankle_boots: { slot: "shoes", n: "ботильоны", g: "p" }, flats: { slot: "shoes", n: "балетки", g: "p" }, sandals: { slot: "shoes", n: "босоножки на каблуке", g: "p" },
    glass: { slot: "shoes", n: "хрустальные туфельки", g: "p" }, stilettos: { slot: "shoes", n: "туфли со стразами", g: "p" }, otk: { slot: "shoes", n: "ботфорты", g: "p" },
    backpack: { slot: "bag", n: "рюкзак", g: "m" }, tote: { slot: "bag", n: "шоппер", g: "m" }, crossbody: { slot: "bag", n: "сумка через плечо", g: "f" },
    baguette: { slot: "bag", n: "сумочка-багет", g: "f" }, clutch: { slot: "bag", n: "клатч со стразами", g: "m" }, heart_bag: { slot: "bag", n: "сумочка-сердце", g: "f" },
    clip: { slot: "head", n: "заколка-краб", g: "f" }, headband: { slot: "head", n: "ободок", g: "m" }, cap: { slot: "head", n: "кепка", g: "f", hides: 1 },
    beret: { slot: "head", n: "берет", g: "m", hides: 1 }, big_bow: { slot: "head", n: "бант", g: "m" }, pearl_band: { slot: "head", n: "ободок с жемчугом", g: "m" },
    tiara: { slot: "head", n: "диадема", g: "f" }, crown2: { slot: "head", n: "корона", g: "f" }, veil_hat: { slot: "head", n: "шляпка с вуалью", g: "f", hides: 1 },
    star_clips: { slot: "head", n: "заколки-звёзды", g: "p" },
    studs: { slot: "ears", n: "серьги-гвоздики", g: "p" }, hoops: { slot: "ears", n: "серьги-кольца", g: "p" }, drops: { slot: "ears", n: "серьги-капли", g: "p" },
    diamonds: { slot: "ears", n: "бриллиантовые серьги", g: "p" }, chandelier: { slot: "ears", n: "серьги-люстры", g: "p" },
    scarf: { slot: "neck", n: "шарф", g: "m" }, cord: { slot: "neck", n: "шнурок с кулоном", g: "m" }, chain: { slot: "neck", n: "цепочка с подвеской", g: "f" },
    silk_scarf: { slot: "neck", n: "шёлковый платок", g: "m" }, necklace: { slot: "neck", n: "колье", g: "n" }, pearls3: { slot: "neck", n: "жемчужное ожерелье в три нити", g: "n" },
    plain: { slot: "eyes", n: "очки", g: "p" }, sunglasses: { slot: "eyes", n: "солнечные очки", g: "p" }, cateye: { slot: "eyes", n: "очки «кошачий глаз»", g: "p" },
    heart_glasses: { slot: "eyes", n: "очки-сердечки", g: "p" },
    // наряды с картинки (образы)
    puff_blouse: { slot: "top", n: "блузка с воротничком", g: "f" }, cami_crop: { slot: "top", n: "кроп-топ на бретелях", g: "m", open: 1 },
    offsh_crop: { slot: "top", n: "топ с открытыми плечами", g: "m", open: 1 }, hoodie_big: { slot: "top", n: "худи оверсайз", g: "n" },
    crop_cardigan: { slot: "top", n: "укороченный кардиган с бантиком", g: "m" }, tube_top: { slot: "top", n: "топ-бандо", g: "m", open: 1 },
    turtleneck: { slot: "top", n: "свитер с высоким горлом", g: "m" },
    baggy_jeans: { slot: "bottom", n: "широкие джинсы", g: "p", under: 1 }, belt_skirt: { slot: "bottom", n: "мини-юбка с ремнём", g: "f", bare: 1 },
    lounge_pants: { slot: "bottom", n: "брюки на завязках", g: "p", under: 1 }, cargo: { slot: "bottom", n: "брюки-карго со звёздами", g: "p", under: 1 },
    mini_tights: { slot: "bottom", n: "юбка-мини с колготками", g: "f", bare: 1 },
    sun_mini: { slot: "dress", n: "сарафан-мини", g: "m", open: 1 }, slip_maxi: { slot: "dress", n: "атласное платье с разрезом", g: "n", open: 1 },
    combat: { slot: "shoes", n: "ботинки на шнуровке", g: "p" }, bear_slippers: { slot: "shoes", n: "тапочки-мишки", g: "p" }, bear_boots: { slot: "shoes", n: "угги-мишки", g: "p" },
    sneakers_socks: { slot: "shoes", n: "кроссовки с гольфами", g: "p" }, maryjane_socks: { slot: "shoes", n: "туфли с бантиками и гольфы", g: "p" },
    warmers_sneakers: { slot: "shoes", n: "кроссовки с гетрами", g: "p" },
  };

  // ---------------- что лежит в сундуках ----------------
  // [вид, [варианты]]; вариант — цвет или "цвет/второй цвет/узор" или объект { c, c2, pat, print, name }
  const v = (s) => typeof s === "object" ? s : (([c, c2, pat]) => ({ c, c2, pat }))(s.split("/"));
  const LISTS = {
    s: [   // серебряный: обычные вещи
      ["tee", ["white", "pink", "mint", "sky", "yellow", "lilac", "black", "red"]],
      ["tank", ["white", "black", "rose", "mint", "lemon", "sky"]],
      ["tee", ["navy/white/stripes", "red/white/stripes", "pink/white/stripes", "black/white/stripes"]],
      ["sweatshirt", [{ c: "grey", print: "heart" }, { c: "pink", print: "star" }, { c: "lilac", print: "smile" }, { c: "mint", print: "cherry" }, { c: "cream", print: "heart" }, { c: "navy", print: "star" }]],
      ["jeans", ["denim_l", "denim", "denim_d", "black"]],
      ["joggers", ["grey", "pink", "black", "lilac"]],
      ["shorts", ["denim", "beige", "pink", "black"]],
      ["mini_skirt", ["denim", "black", "pink", "beige"]],
      ["leggings", ["black", "grey", "pink", "navy"]],
      ["tee_dress", ["white", "pink", "mint", "sky", "lilac", "grey"]],
      ["kedy", ["white", "red", "black", "pink", "sky", "yellow"]],
      ["flipflops", ["pink", "sky", "yellow", "mint"]],
      ["sneakers", ["white", "pink", "grey", "black"]],
      ["rainboots", ["yellow", "pink"]],
      ["backpack", ["pink", "black", "sky", "yellow"]],
      ["tote", ["beige", "white", "black", "pink"]],
      ["clip", ["pink", "black", "yellow", "mint"]],
      ["headband", ["black", "pink", "red", "sky"]],
      ["cap", ["white", "pink", "black", "red"]],
      ["studs", ["silver", "gold", "pink", "sky"]],
      ["scarf", ["red", "grey"]],
      ["cord", ["black/pink", "brown/sky"]],
      ["plain", ["black", "brown", "pink", "sky"]],
      ["sunglasses", ["black", "pink"]],
    ],
    g: [   // золотой: вещи получше
      ["blouse_bow", ["white", "cream", "rose", "sky", "black/red"]],
      ["shirt", ["white", "sky", "red/white/check", "navy/white/check"]],
      ["cardigan", ["pink", "cream", "mint", "lilac"]],
      ["denim_jacket", ["denim_l", "denim", "black"]],
      ["puff_top", ["white", "pink", "yellow", "lavender"]],
      ["pleated", ["pink", "beige", "black", "lilac", "mint"]],
      ["flares", ["black", "cream", "pink", "denim"]],
      ["pencil", ["black", "burgundy", "beige"]],
      ["leather_skirt", ["black", "burgundy"]],
      ["mom_jeans", ["denim_l", "denim", "white"]],
      ["floral", ["sky/white/flowers", "pink/white/flowers", "yellow/white/flowers", "mint/pink/flowers", "lilac/white/flowers"]],
      ["shirt_dress", ["white", "sky", "beige", "mint"]],
      ["ruffle", ["pink", "white", "red", "lavender"]],
      ["pumps", ["black", "red", "nude", "pink", "white"]],
      ["ankle_boots", ["black", "brown", "beige", "burgundy"]],
      ["flats", ["pink", "black", "red", "cream"]],
      ["sandals", ["gold", "white"]],
      ["crossbody", ["black", "brown", "pink", "red"]],
      ["baguette", ["pink", "lilac", "white", "black"]],
      ["beret", ["red", "black", "pink", "beige", "navy"]],
      ["big_bow", ["pink", "black", "red", "white"]],
      ["pearl_band", ["cream", "pink"]],
      ["hoops", ["gold", "silver", "rosegold"]],
      ["drops", ["sky", "pink", "emerald"]],
      ["chain", ["gold", "silver", "rosegold"]],
      ["silk_scarf", ["red", "sky", "pink"]],
      ["cateye", ["black", "red", "pink", "tortoise"]],
    ],
    d: [   // бриллиантовый: самые красивые
      ["corset", ["pink", "black/pink", "white/sky", "red/black", "lilac"]],
      ["sequin_top", [{ c: "gold", pat: "sequins" }, { c: "silver", pat: "sequins" }, { c: "pink", pat: "sequins" }, { c: "black", pat: "sequins" }, { c: "sky", pat: "sequins" }]],
      ["fur_coat", ["white", "pink", "cream", "black/burgundy", "lavender"]],
      ["satin_blouse", ["champagne", "rose", "emerald", "sapphire"]],
      ["tulle", ["pink", "white", "black", "lilac", "sky"]],
      ["satin_midi", ["champagne", "rose", "emerald", "burgundy"]],
      ["palazzo", ["white", "black", "pink"]],
      ["ballgown", ["pink", "sky", "lilac", "white/gold", "red", "gold"]],
      ["mermaid", ["red", "black", "emerald", "sapphire", "silver"]],
      ["princess", ["pink", "sky", "lavender", "yellow", "white"]],
      ["cocktail", ["black", "red", "pink", "gold", "emerald"]],
      ["glass", [{ c: "crystal", name: "Хрустальные туфельки" }, "pink", "sky"]],
      ["stilettos", ["silver", "gold", "pink", "red", "black"]],
      ["otk", ["black", "white", "pink", "burgundy"]],
      ["clutch", ["silver", "gold", "pink", "black", "sky"]],
      ["heart_bag", ["red", "pink", "silver", "gold"]],
      ["tiara", ["silver/sky", "gold/pink", "rosegold/pink", "sapphire/sky"]],
      ["crown2", ["gold", "silver", "pink"]],
      ["veil_hat", ["black", "white", "pink"]],
      ["star_clips", ["gold", "silver", "pink"]],
      ["diamonds", [{ c: "crystal", name: "Бриллиантовые серьги" }, "pink", "sky"]],
      ["chandelier", ["gold", "silver", "emerald/white"]],
      ["necklace", [{ c: "silver", c2: "crystal", name: "Бриллиантовое колье" }, "gold/ruby", "ruby", "sapphire"]],
      ["pearls3", [{ c: "pearl", name: "Жемчужное ожерелье в три нити" }, "rose"]],
      ["heart_glasses", ["pink", "red"]],
    ],
    p: [   // готовые образы (продаются целиком за 💎, в сундуках их нет)
      ["cocktail", ["champagne"]], ["clutch", ["gold"]], ["pumps", ["nude"]], ["drops", ["pearl"]],                     // p001–p004 гостья на свадьбе
      ["sequin_top", [{ c: "silver", pat: "sequins" }]], ["leather_skirt", ["black"]], ["otk", ["black"]], ["hoops", ["silver"]],   // p005–p008 звезда вечеринки
      ["tee", ["navy/white/stripes"]], ["flares", ["black"]], ["beret", ["red"]], ["flats", ["red"]],                    // p009–p012 парижанка
      ["fur_coat", ["white/sky"]], ["palazzo", ["white"]], ["pearl_band", ["pearl"]], ["chain", ["silver"]],              // p013–p016 зимняя сказка
      ["blouse_bow", ["white/pink"]], ["pencil", ["pink"]], ["pumps", ["pink"]], ["crossbody", ["pink"]],                 // p017–p020 деловая леди
      ["floral", ["turquoise/white/flowers"]], ["sandals", ["white"]], ["sunglasses", ["white"]], ["tote", ["cream"]],      // p021–p024 Мальдивы
      ["princess", ["rose/gold"]], ["tiara", ["gold/pink"]], ["glass", [{ c: "crystal", name: "Хрустальные туфельки принцессы" }]], ["heart_bag", ["pink"]],              // p025–p028 принцесса
      ["ballgown", ["sapphire/silver"]], ["crown2", ["silver"]], ["necklace", ["silver/crystal"]], ["stilettos", ["silver"]], ["diamonds", ["crystal"]],   // p029–p033 королева бала
      // 12.12: образы с картинки — по 50 💎
      ["puff_blouse", ["white/black"]], ["pleated", ["black"]], ["sneakers_socks", ["white/white"]],                       // p034–p036 школьная звезда
      ["sun_mini", ["cream/pink/ditsy"]], ["maryjane_socks", ["white/white"]],                                             // p037–p038 цветочный сарафан
      ["cami_crop", ["white"]], ["baggy_jeans", ["denim_l"]], ["sneakers", ["white"]],                                      // p039–p041 летний вайб
      ["offsh_crop", ["black"]], ["belt_skirt", ["black"]], ["combat", ["black"]],                                          // p042–p044 рок-принцесса
      ["sweatshirt", [{ c: "cream", print: "cat" }]], ["lounge_pants", ["grey/black/check"]], ["bear_slippers", ["cream"]],  // p045–p047 уютный котик
      ["slip_maxi", ["pearl"]], ["sandals", ["white"]],                                                                    // p048–p049 шёлковый вечер
      ["hoodie_big", ["navy"]], ["shorts", ["denim_d"]], ["sneakers_socks", ["cream/white"]],                               // p050–p052 оверсайз
      ["crop_cardigan", ["rose/white"]], ["pleated", ["white"]], ["warmers_sneakers", ["white/cream"]],                     // p053–p055 зефирка
      ["tube_top", ["black"]], ["cargo", ["black"]], ["sneakers", ["black"]],                                               // p056–p058 стрит-стайл
      ["turtleneck", ["cream"]], ["mini_tights", ["graphite/black"]], ["bear_boots", ["cream"]],                            // p059–p061 плюшевая зима
      // образы за ❤️ (по 5000)
      ["crop_cardigan", ["mint/white"]], ["baggy_jeans", ["denim"]], ["warmers_sneakers", [{ c: "white", c2: "mint", name: "Кроссовки с мятными гетрами" }]],   // p062–p064 мятная прогулка
      ["sweatshirt", [{ c: "lilac", print: "cat" }]], ["lounge_pants", ["pink/white/check"]], ["bear_slippers", ["rose"]],                                   // p065–p067 пижамная вечеринка
      ["sun_mini", ["sky/white/ditsy"]], ["maryjane_socks", ["pink/white"]], ["big_bow", ["pink"]],                                                         // p068–p070 весенний пикник
    ],
  };
  const TIER = {
    s: { name: "Серебряный сундук", short: "Серебряный", price: 500, cur: "likes", desc: "Обычные вещи на каждый день: футболки, джинсы, кеды, очки", color: "#C9CED8" },
    g: { name: "Золотой сундук", short: "Золотой", price: 2000, cur: "likes", desc: "Вещи получше: блузки, юбки-плиссе, туфли, береты, серьги", color: "#E8B931" },
    d: { name: "Бриллиантовый сундук", short: "Бриллиантовый", price: 25, cur: "glitter", desc: "Самое красивое: бальные платья, корсеты, шубки, диадемы, колье", color: "#7CC6F2" },
  };

  const ALL = [], BY = {}, CHESTS = { s: [], g: [], d: [] }, NAMES = new Set();
  for (const t of ["s", "g", "d", "p"]) {
    let i = 0;
    for (const [kind, vars] of LISTS[t]) for (const raw of vars) {
      const vv = v(raw), K = KIND[kind], col = COL[vv.c] || COL.white;
      const id = t + String(++i).padStart(3, "0");
      let name = vv.name;
      if (!name) {
        name = cap(adj(col[1], K.g)) + " " + K.n;
        if (vv.pat && PAT_NAME[vv.pat]) name += " " + PAT_NAME[vv.pat];
        if (vv.print) name += " " + PRINT_NAME[vv.print];
      }
      if (NAMES.has(name)) name += " ✦";
      NAMES.add(name);
      const it = { id, t, kind, slot: K.slot, name, c: col[0], c2: vv.c2 ? (COL[vv.c2] || COL.white)[0] : null, pat: vv.pat || null, print: vv.print || null };
      ALL.push(it); BY[id] = it;
      if (CHESTS[t]) CHESTS[t].push(id);
    }
  }
  // готовые образы: покупаются целиком, сразу надеваются
  const LOOKS = [
    { id: "school", name: "Школьная звезда", note: "блузка с бантом, плиссе и гольфы", price: 50, items: ["p034", "p035", "p036"], fresh: 1 },
    { id: "sundress", name: "Цветочный сарафан", note: "сарафан в цветочек и туфельки с бантиками", price: 50, items: ["p037", "p038"], fresh: 1 },
    { id: "casual", name: "Летний вайб", note: "кроп-топ и широкие джинсы", price: 50, items: ["p039", "p040", "p041"], fresh: 1 },
    { id: "rock", name: "Рок-принцесса", note: "открытые плечи, ремень с цепью и грубые ботинки", price: 50, items: ["p042", "p043", "p044"], fresh: 1 },
    { id: "cozy", name: "Уютный котик", note: "свитшот с котиком и тапочки-мишки", price: 50, items: ["p045", "p046", "p047"], fresh: 1 },
    { id: "satin", name: "Шёлковый вечер", note: "атласное платье с разрезом и босоножки", price: 50, items: ["p048", "p049"], fresh: 1 },
    { id: "oversize", name: "Оверсайз", note: "худи, шорты и гольфы", price: 50, items: ["p050", "p051", "p052"], fresh: 1 },
    { id: "zefir", name: "Зефирка", note: "кардиган с бантиком, плиссе и гетры", price: 50, items: ["p053", "p054", "p055"], fresh: 1 },
    { id: "street", name: "Стрит-стайл", note: "бандо и карго со звёздами", price: 50, items: ["p056", "p057", "p058"], fresh: 1 },
    { id: "plush", name: "Плюшевая зима", note: "свитер с горлом и угги-мишки", price: 50, items: ["p059", "p060", "p061"], fresh: 1 },
    { id: "mintwalk", name: "Мятная прогулка", note: "кардиган, широкие джинсы и гетры", price: 5000, cur: "likes", items: ["p062", "p063", "p064"], fresh: 1 },
    { id: "pajama", name: "Пижамная вечеринка", note: "клетчатые брюки и тапочки-мишки", price: 5000, cur: "likes", items: ["p065", "p066", "p067"], fresh: 1 },
    { id: "picnic", name: "Весенний пикник", note: "голубой сарафан, гольфы и бант", price: 5000, cur: "likes", items: ["p068", "p069", "p070"], fresh: 1 },
    { id: "wedding", name: "Гостья на свадьбе", note: "к свадьбе бывшего — во всеоружии", price: 90, items: ["p001", "p002", "p003", "p004"] },
    { id: "party", name: "Звезда вечеринки", note: "пайетки, кожа и ботфорты", price: 90, items: ["p005", "p006", "p007", "p008"] },
    { id: "paris", name: "Парижанка", note: "тельняшка, берет и балетки", price: 70, items: ["p009", "p010", "p011", "p012"] },
    { id: "winter", name: "Зимняя сказка", note: "белая шубка и жемчуг", price: 120, items: ["p013", "p014", "p015", "p016"] },
    { id: "boss", name: "Деловая леди", note: "вся в розовом, как начальница", price: 80, items: ["p017", "p018", "p019", "p020"] },
    { id: "maldives", name: "Мальдивы", note: "сарафан, очки и шоппер", price: 70, items: ["p021", "p022", "p023", "p024"] },
    { id: "princess", name: "Принцесса", note: "платье, диадема и хрустальные туфельки", price: 160, items: ["p025", "p026", "p027", "p028"] },
    { id: "queen", name: "Королева бала", note: "сапфировое платье, корона и бриллианты", price: 220, items: ["p029", "p030", "p031", "p032", "p033"] },
  ];

  // ---------------- рисование ----------------
  function prep(it, ctx) {
    const H = h();
    const x = { v: it, c: it.c, c2: it.c2, d: H.shade(it.c, it.c === "#2E2733" ? 0.22 : -0.16), l: H.shade(it.c, 0.4), full: !!(ctx && ctx.full), nest: ctx && ctx.nest, long: ctx && ctx.long, back: !!(ctx && ctx.back), fit: (ctx && ctx.fit) || "", f: it.c, defs: "" };
    if (it.pat) { const p = pattern(it.pat, it.c, it.c2 || "#FFFFFF"); x.f = p.fill; x.defs = p.defs; }
    return x;
  }
  // «✨ Сияние» (glow.js): вещи-картинки с номерами y001…; рисует и описывает их KlavaGlow
  const GL = () => window.KlavaGlow;
  const isG = (it) => !!it && it.t === "y";
  // part: "low" — юбка платья (рисуется до рук), "up" — лиф и рукава; без part — целиком
  function art(it, ctx) {
    if (isG(it)) return GL() ? GL().art(it, ctx) : "";
    const f = ART[it.kind]; if (!f) return "";
    const x = prep(it, ctx), part = ctx && ctx.part;
    try {
      if (B().topReset) B().topReset();   // рукава берут плечо только своего верха
      if(it.fabric!=null){
        const id="wf"+h().gid(),j=it.fabric;
        const motifs=['M40 8L45 33L67 40L45 45L40 71L35 45L11 40L35 33Z','M40 62C-12 24 29 8 40 29C52 8 91 24 40 62Z','M50 9A30 30 0 1 0 70 52A27 27 0 0 1 50 9Z','M40 41Q-1 4 13 55L40 44Q81 4 67 55ZM36 44L24 70L42 48L55 71L45 44Z','M40 6L66 40L40 74L14 40ZM40 24L29 40L40 56L51 40Z'];
        x.f=`url(#${id})`;
        x.defs=`<defs><linearGradient id="${id}g" x2="1" y2="0"><stop stop-color="${it.c}"/><stop offset=".55" stop-color="${h().shade(it.c,.14)}"/><stop offset="1" stop-color="${it.c}"/></linearGradient><pattern id="${id}" width="143" height="143" patternUnits="userSpaceOnUse"><rect width="143" height="143" fill="url(#${id}g)"/><path fill-rule="evenodd" transform="translate(6 6) scale(1.05)" d="${motifs[j%5]}" fill="${it.c2}" opacity="${j<5?.87:.5}"/><circle cx="110" cy="110" r="5" fill="${it.c2}"/></pattern></defs>`;
      }
      const r = f(x);
      if(it.fabric<5&&it.slot==="dress"){
        const z=it.fabric,a=it.c2,b=x.d;
        const jewel=`<g transform="translate(392 1270)"><path d="M-155 -22Q0 12 155 -22V19Q0 58 -155 19Z" fill="${b}" stroke="${a}" stroke-width="7"/><path d="M0 -57L51 0L0 70L-51 0Z" fill="${a}" stroke="${b}" stroke-width="7"/><path d="M0 -40L0 44L-30 0Z" fill="white"/></g>`;
        if(z===0||z===4){
          r.low+=`<g stroke="${a}" stroke-width="9" fill="${b}" fill-opacity=".72"><path d="M236 1280Q220 2040 -2 2810Q359 2600 392 1290Z"/><path d="M548 1280Q564 2040 786 2810Q425 2600 392 1290Z"/></g><path d="M170 1690Q392 2000 614 1690M153 1790Q392 2140 631 1790" stroke="${a}" stroke-width="10" fill="none"/><path d="M392 1840L413 1930L478 1960L413 1980L392 2090L371 1980L306 1960L371 1930Z" fill="${a}" stroke="${b}" stroke-width="5"/>`;
        }
        if(z===1)r.low+=`<path fill="${b}" stroke="${a}" stroke-width="9" d="M250 2120Q392 2330 534 2120L627 2700Q392 2520 157 2700Z"/><path fill="${a}" d="M392 2400C180 2220 340 2170 392 2240C444 2170 604 2220 392 2400"/>`;
        if(z===3)r.up+=`<path fill="${a}" stroke="${b}" stroke-width="8" d="M392 1250Q90 1080 190 1350L349 1290L265 1530L367 1480L392 1300L445 1490L520 1530L435 1290L594 1350Q694 1080 392 1250Z"/>`;
        r.up+=jewel;
      }

      // fit — вещь на голове садится по куполу причёски с фото (klava.js headFit); шляпка с вуалью двигает только шляпку
      if (typeof r === "string") return part === "low" ? "" : x.defs + (x.fit && it.kind !== "veil_hat" ? `<g ${x.fit}>${r}</g>` : r);   // верх, низ, обувь, сумки — целиком
      return x.defs + (part === "low" ? r.low || "" : part === "up" ? r.up || "" : (r.low || "") + (r.up || ""));
    } catch (e) { console.error("item art", it.id, e); return ""; }
  }
  const info = (it) => { if (isG(it)) return { open: false, slot: it.slot }; const K = KIND[it.kind] || {}; return { open: !!K.open, slot: K.slot }; };
  const bare = (it) => (isG(it) ? !!it.bare : !!(KIND[it.kind] || {}).bare);
  const under = (it) => (isG(it) ? !!it.under : !!(KIND[it.kind] || {}).under);
  const ankle = (it) => !isG(it) && !!(KIND[it.kind] || {}).ankle;   // штанины ниже щиколотки, обувь рисуется поверх (клёш)
  const hidesNest = (it) => (isG(it) ? !!it.hides : !!(KIND[it.kind] || {}).hides);

  // картинка вещи для карточки: вещь на фигуре Клавы (без головы), рамка по месту на теле
  const BOX = { top: "40 790 704 790", bottom: "40 1220 704 1700", dress: "-60 800 904 2120", shoes: "196 2520 392 384", bag: "480 1230 380 760",
    head: "60 -150 664 560", ears: "64 400 120 230", neck: "250 760 284 240", eyes: "120 360 544 200" };
  const KIND_BOX = {
    shorts: "120 1230 544 560", mini_skirt: "120 1230 544 600", leather_skirt: "120 1230 544 580", tulle: "60 1230 664 680", pleated: "100 1230 584 760",
    tee_dress: "40 800 704 1260", floral: "60 800 664 1290", shirt_dress: "40 800 704 1300", ruffle: "60 800 664 1340", cocktail: "60 800 664 1270",
    rainboots: "180 2260 424 650", otk: "176 1950 432 960", ankle_boots: "190 2500 404 410",
    tote: "500 860 300 720", crossbody: "280 840 460 700", backpack: "550 1560 220 330", baguette: "556 1560 204 220", clutch: "556 1540 204 200", heart_bag: "520 1560 276 340",
    scarf: "220 760 344 520",
    cami_crop: "90 790 604 560", offsh_crop: "60 790 664 760", tube_top: "110 860 564 420", puff_blouse: "60 790 664 560",
    belt_skirt: "120 1230 544 620", mini_tights: "40 1220 704 1700", sun_mini: "40 800 704 1210", slip_maxi: "-20 800 824 2040",
    combat: "176 2400 432 500", bear_boots: "170 2380 444 530", bear_slippers: "200 2640 384 260",
    sneakers_socks: "150 2190 484 710", maryjane_socks: "150 2190 484 710", warmers_sneakers: "160 2270 464 630",
  };
  function ghost(slot) {
    const K = B(), { P, E } = h(), sk = "#FBE8EE", ln = "#EAC9D7";
    if (slot === "head" || slot === "eyes") return P("M 54,430 C 62,198 214,38 392,38 C 570,38 722,198 730,430 L 700,520 L 84,520 Z", "#F7D3E4", ln, 6) + E(392, 455, 262, 270, sk, ln, 6) + E(122, 470, 40, 58, sk, ln, 6) + E(662, 470, 40, 58, sk, ln, 6);
    if (slot === "ears") return E(122, 470, 40, 58, sk, ln, 6) + E(392, 455, 262, 270, sk, ln, 6);
    if (slot === "neck") return P(K.TORSO_D, sk, ln, 6);
    if (slot === "top") return K.P(K.TORSO_D, h().SKIN) + K.armsSkin();
    if (slot === "dress" || slot === "bottom") return K.skin();
    if (slot === "shoes") return K.skin(false, true);
    if (slot === "bag") return K.armsSkin();
    return "";
  }
  function thumb(id) {
    if (!BY[id] && GL() && GL().has(id)) return GL().thumbHTML(id);   // вещь из Сияния — клетка атласа превью
    const it = BY[id]; if (!it) return "";
    const box = KIND_BOX[it.kind] || BOX[it.slot];
    let g = ghost(it.slot);
    g += it.slot === "dress" ? art(it, { part: "low" }) + B().armsSkin() + art(it, { part: "up" }) : art(it, {});
    return `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  }
  // картинка вещи для любого места в игре — только через этот помощник: вещи «Сияния» (glow.js) берут свою картинку
  // из атласа, остальные рисуются на фигуре Клавы (thumb)
  function thumbHTML(id) { return window.KlavaGlow && window.KlavaGlow.has(id) ? window.KlavaGlow.thumbHTML(id) : thumb(id); }

  window.KlavaItems = { winter: it=>{BY[it.id]={...it,t:"p",slot:KIND[it.kind].slot}}, ALL, byId: (id) => BY[id] || (GL() ? GL().byId(id) : undefined), CHESTS, TIER, LOOKS, KIND, art, info, bare, under, ankle, hidesNest, thumb, thumbHTML,
    slots: ["top", "bottom", "dress", "shoes", "bag", "head", "ears", "neck", "eyes", "legs", "coat", "hand", "hacc", "wings", "pet"] };
})();

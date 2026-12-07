// Вещи из сундуков и готовые образы: каталог, названия и рисунки.
// Рисуются кистями klava.js (KlavaArt.h) в тех же координатах, что и Клава в полный рост:
// лицо в (392, 455), подол кофты y=1470, пол y≈2292. Ниже груди видно только в гардеробе (полный рост).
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
  const PAT_NAME = { stripes: "в полоску", dots: "в горошек", check: "в клетку", hearts: "с сердечками", stars: "со звёздами" };
  const PRINT_NAME = { heart: "с сердечком", star: "со звездой", smile: "со смайликом", cherry: "с вишенками" };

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
    } else if (pat === "sequins") {
      w = 44; hh = 36; const l = H.shade(c, 0.45), d = H.shade(c, -0.18);
      inner += `<circle cx="11" cy="9" r="8" fill="${l}"/><circle cx="33" cy="9" r="8" fill="${d}"/><circle cx="0" cy="27" r="8" fill="${d}"/><circle cx="22" cy="27" r="8" fill="${l}"/><circle cx="44" cy="27" r="8" fill="${d}"/>`;
    }
    return { defs: `<defs><pattern id="${id}" width="${w}" height="${hh}" patternUnits="userSpaceOnUse">${inner}</pattern></defs>`, fill: `url(#${id})` };
  }

  // ---------------- общие куски ----------------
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
    return "";
  }
  // вырез-резинка у горла
  const NECK_RIB = "M 326,838 Q 392,890 458,838";
  // футболка: торс с короткими рукавами (рукава — в arms)
  const TEE = "M 212,1080 L 150,990 Q 156,884 252,862 L 326,838 Q 392,890 458,838 L 532,862 Q 628,884 634,990 L 572,1080 L 588,1470 L 196,1470 Z";
  const HEMBAND = "M 99,1418 L 685,1418 L 690,1470 L 94,1470 Z";
  // пышный короткий рукав-фонарик (левый)
  const PUFF_L = (c) => h().P("M 156,962 Q 92,1010 104,1100 Q 118,1160 190,1150 Q 230,1140 224,1066 Q 214,980 190,950 Z", c) + h().P("M 116,1120 Q 160,1146 214,1124", "none", h().shade(c.startsWith("#") ? c : "#FFFFFF", -0.15), 5);
  // бретели (левая) — снаружи шеи, чтобы шея их не закрывала
  const STRAP_L = (c, x0, y0, x1, y1) => h().P(`M ${x0},${y0} L ${x1},${y1}`, "none", h().OL, 13) + h().P(`M ${x0},${y0} L ${x1},${y1}`, "none", c, 6);
  const sparkles = (pts) => pts.map(([x, y, s]) => h().sparkle(x, y, s)).join("");
  const rhinestones = (pts, c) => pts.map(([x, y]) => h().C(x, y, 7, c || "#FFFFFF", h().OL, 3) + h().C(x - 2, y - 2, 2.5, "#FFFFFF", "none", 0)).join("");

  // ---------------- рисунки вещей ----------------
  // x: { f — заливка (цвет или узор), c — цвет, c2 — второй цвет, d/l — темнее/светлее, full, nest, long, v — сам вариант }
  const ART = {
    // ===== верх =====
    tee(x) { const { P } = h(); return P(TEE, x.f) + P(NECK_RIB, "none", x.d, 12) + print(x.v.print, 392, 1100) + h().arms("short", x.f, null, x.full); },
    tank(x) { const { P } = h(); return P("M 266,858 L 306,850 Q 392,980 478,850 L 518,858 Q 520,1000 566,1070 L 586,1470 L 198,1470 L 218,1070 Q 264,1000 266,858 Z", x.f) + P("M 306,850 Q 392,980 478,850", "none", x.d, 8) + h().arms("none", null, null, x.full); },
    sweatshirt(x) {
      const { P, BODY_FULL, OL } = h();
      return P(BODY_FULL, x.f) + P(HEMBAND, x.d, OL, 7) + P(NECK_RIB, "none", x.d, 16) + P(NECK_RIB, "none", OL, 5) + print(x.v.print, 392, 1110) + h().arms("long", x.f, x.d, x.full);
    },
    blouse_bow(x) {
      const { P, BODY_FULL, OL } = h(), b = x.c2 || x.d;
      return P(BODY_FULL, x.f) + P("M 330,1000 Q 336,1200 320,1440 M 454,1000 Q 448,1200 464,1440", "none", x.d, 5)
        + P("M 392,900 L 300,850 Q 280,900 304,946 Z", b, OL, 6) + P("M 392,900 L 484,850 Q 504,900 480,946 Z", b, OL, 6)
        + P("M 380,906 L 340,1060 L 368,1052 L 386,1072 Z", b, OL, 6) + P("M 404,906 L 444,1060 L 416,1052 L 398,1072 Z", b, OL, 6) + h().C(392, 900, 18, b, OL, 6)
        + h().arms("long", x.f, x.d, x.full);
    },
    shirt(x) {
      const { P, BODY_FULL, OL, C } = h();
      let g = P(BODY_FULL, x.f) + P("M 392,884 L 392,1470", "none", OL, 6);
      for (const y of [960, 1080, 1200, 1320, 1430]) g += C(408, y, 8, "#FFFFFF", OL, 4);
      g += P("M 232,1010 L 312,1010 L 312,1090 Q 272,1104 232,1090 Z", x.f, OL, 6);
      g += P("M 330,836 L 290,906 L 384,892 Z", x.f, OL, 7) + P("M 454,836 L 494,906 L 400,892 Z", x.f, OL, 7);
      return g + h().arms("long", x.f, x.d, x.full);
    },
    cardigan(x) {
      const { P, BODY_FULL, OL, C } = h();
      let g = P(BODY_FULL, x.f) + P("M 326,838 L 458,838 L 478,1470 L 306,1470 Z", "#FFFFFF", OL, 7) + P("M 326,838 Q 392,960 458,838 Z", h().SKIN, "none", 0);
      g += P("M 330,846 Q 392,960 454,846", "none", "#F3E9EE", 10) + P("M 330,846 Q 392,960 454,846", "none", OL, 4);
      g += P("M 326,838 L 306,1470 M 458,838 L 478,1470", "none", x.d, 14) + P("M 326,838 L 306,1470 M 458,838 L 478,1470", "none", OL, 5);
      for (const y of [1080, 1200, 1320]) g += C(292, y, 10, x.d, OL, 4);
      for (const xx of [160, 220]) g += P(`M ${xx},1300 L ${xx - 6},1400`, "none", x.d, 5);
      return g + P(HEMBAND, x.d, OL, 7) + h().arms("long", x.f, x.d, x.full);
    },
    denim_jacket(x) {
      const { P, BODY_FULL, OL, C } = h(), st = "#F3C46B";
      let g = P(BODY_FULL, x.f) + P("M 392,880 L 392,1470", "none", OL, 6);
      g += P("M 230,1000 L 330,1000 L 330,1060 L 230,1060 Z M 454,1000 L 554,1000 L 554,1060 L 454,1060 Z", x.d, OL, 6);
      g += P("M 240,1072 L 320,1072 M 464,1072 L 544,1072", "none", st, 4) + P("M 150,1250 L 634,1250", "none", x.d, 6);
      for (const y of [940, 1120, 1300, 1420]) g += C(412, y, 9, "#D8D8E0", OL, 4);
      g += P("M 330,836 L 280,930 L 372,900 Z", x.f, OL, 7) + P("M 454,836 L 504,930 L 412,900 Z", x.f, OL, 7);
      return g + P(HEMBAND, x.d, OL, 7) + h().arms("long", x.f, x.d, x.full);
    },
    puff_top(x) {
      const { P } = h();
      let g = P("M 212,1080 L 168,976 Q 196,934 300,934 L 484,934 Q 588,934 616,976 L 572,1080 L 588,1470 L 196,1470 Z", x.f);
      g += P("M 300,938 Q 392,976 484,938", "none", x.d, 6);
      return g + h().arms("none", null, null, x.full) + twin(PUFF_L(x.f));
    },
    corset(x) {
      const { P, OL } = h(), lc = x.c2 || "#FFFFFF";
      let g = P("M 212,1004 Q 252,962 304,984 Q 352,1004 392,1036 Q 432,1004 480,984 Q 532,962 572,1004 L 586,1440 L 392,1500 L 198,1440 Z", x.f);
      for (const xx of [262, 322, 462, 522]) g += P(`M ${xx},${xx < 392 ? 1000 : 1000} L ${xx},1460`, "none", x.d, 5);
      for (let y = 1060; y < 1440; y += 56) g += P(`M 372,${y} L 412,${y + 28} M 412,${y} L 372,${y + 28}`, "none", lc, 5);
      g += P("M 372,1040 L 372,1480 M 412,1040 L 412,1480", "none", OL, 4);
      g += sheen("M 236,1040 Q 226,1200 236,1380", 10);
      return g + h().arms("none", null, null, x.full);
    },
    sequin_top(x) {
      const { P } = h();
      let g = STRAP_L(x.c, 268, 860, 266, 1010) + M(STRAP_L(x.c, 268, 860, 266, 1010));
      g += P("M 218,1010 Q 392,1040 566,1010 L 586,1470 L 198,1470 Z", x.f) + sparkles([[260, 1100, 18], [520, 1220, 22], [360, 1380, 16]]);
      return g + h().arms("none", null, null, x.full);
    },
    fur_coat(x) {
      const { P, OL, BODY_FULL } = h(), inner = x.c2 || "#2E2733";
      // шубка ниже бёдер, спереди открыта — под ней тёмный топ
      let g = P("M 80,1620 L 142,975 Q 156,884 252,862 L 330,836 L 454,836 L 532,862 Q 628,884 642,975 L 704,1620 Q 392,1650 80,1620 Z", x.f);
      g += P("M 330,860 L 454,860 L 470,1610 L 314,1610 Z", inner, OL, 7);
      for (let i = 0; i < 26; i++) { const xx = 120 + (i * 97) % 540, yy = 1000 + (i * 173) % 600; if (xx > 300 && xx < 484) continue; g += P(`M ${xx},${yy} q 10,-12 20,0`, "none", x.d, 5); }
      // пушистый воротник и манжеты
      g += P("M 240,860 Q 220,960 300,1000 Q 392,1040 484,1000 Q 564,960 544,860 Q 392,780 240,860 Z", x.l, OL, 7);
      g += P("M 300,1000 Q 392,1040 484,1000", "none", x.d, 5);
      return g + h().arms("long", x.f, null, x.full) + twin(P("M 90,1400 Q 140,1372 194,1400 Q 204,1446 188,1468 Q 140,1484 96,1468 Q 80,1440 90,1400 Z", x.l, OL, 7));
    },
    satin_blouse(x) {
      const { P, BODY_FULL, OL } = h();
      let g = P(BODY_FULL, x.f) + P("M 326,838 L 392,1060 L 458,838", "none", OL, 7);
      g += P("M 326,838 L 392,1060 L 458,838 Z", h().SKIN, "none", 0) + P("M 326,838 L 392,1060 L 458,838", "none", OL, 7);
      g += P("M 392,1060 Q 470,1150 560,1250", "none", x.d, 6) + sheen("M 240,980 Q 220,1150 250,1350", 14) + sheen("M 520,1000 Q 548,1150 530,1300", 10);
      return g + h().arms("long", x.f, x.d, x.full);
    },

    // ===== низ =====
    jeans(x) {
      const { P } = h(), l = h().shade(x.c, 0.3);
      return P("M 196,1420 L 588,1420 L 594,2240 L 400,2240 L 392,1668 L 384,2240 L 190,2240 Z", x.f)
        + P("M 236,1480 L 232,2228 M 548,1480 L 552,2228", "none", l, 6) + P("M 214,1470 Q 258,1500 300,1470 M 484,1470 Q 526,1500 570,1470", "none", x.d, 5);
    },
    joggers(x) {
      const { P, OL } = h();
      return P("M 196,1420 L 588,1420 L 572,2200 L 410,2200 L 392,1668 L 374,2200 L 212,2200 Z", x.f)
        + P("M 214,2160 L 372,2160 L 372,2236 L 216,2236 Z M 412,2160 L 570,2160 L 568,2236 L 412,2236 Z", x.d, OL, 6)
        + P("M 200,1480 L 214,2150 M 584,1480 L 570,2150", "none", "#FFFFFF", 8) + P("M 360,1440 Q 352,1500 342,1530 M 424,1440 Q 432,1500 442,1530", "none", "#FFFFFF", 5);
    },
    shorts(x) {
      const { P, OL } = h();
      return P("M 196,1420 L 588,1420 L 604,1700 L 406,1700 L 392,1610 L 378,1700 L 180,1700 Z", x.f)
        + P("M 182,1666 L 378,1666 M 406,1666 L 602,1666", "none", x.d, 6) + P("M 214,1470 Q 258,1500 300,1470 M 484,1470 Q 526,1500 570,1470", "none", x.d, 5);
    },
    mini_skirt(x) {
      const { P, OL, C } = h();
      return P("M 202,1420 L 582,1420 L 634,1730 Q 392,1760 150,1730 Z", x.f) + P("M 200,1460 L 584,1460", "none", x.d, 7) + C(330, 1440, 8, x.d, OL, 3)
        + P("M 300,1470 L 270,1740 M 484,1470 L 514,1740", "none", x.d, 5);
    },
    leggings(x) {
      const { P } = h();
      return P("M 204,1420 L 580,1420 L 548,2236 L 438,2236 L 392,1660 L 346,2236 L 236,2236 Z", x.f) + P("M 240,1600 L 266,2200 M 544,1600 L 518,2200", "none", x.l, 5, 'opacity="0.6"');
    },
    pleated(x) {
      const { P } = h();
      let g = P("M 204,1420 L 580,1420 L 664,1900 Q 392,1930 120,1900 Z", x.f) + P("M 202,1452 L 582,1452", "none", x.d, 8);
      for (let i = 1; i < 10; i++) { const t = i / 10; g += P(`M ${204 + 376 * t},1460 L ${120 + 544 * t},${1900 + Math.sin(t * Math.PI) * 26}`, "none", x.d, 5); }
      return g;
    },
    flares(x) {
      const { P } = h();
      return P("M 206,1420 L 578,1420 L 560,1900 L 612,2256 L 404,2256 L 392,1690 L 380,2256 L 172,2256 L 224,1900 Z", x.f)
        + P("M 260,1700 L 240,2240 M 524,1700 L 544,2240", "none", x.d, 5) + P("M 206,1460 L 578,1460", "none", x.d, 6);
    },
    pencil(x) {
      const { P } = h();
      return P("M 206,1420 L 578,1420 L 592,1600 L 562,1860 L 222,1860 L 192,1600 Z", x.f) + P("M 206,1460 L 578,1460", "none", x.d, 7) + P("M 430,1860 L 430,1760", "none", h().OL, 6);
    },
    leather_skirt(x) {
      const { P } = h();
      return P("M 204,1420 L 580,1420 L 604,1710 L 180,1710 Z", x.f) + P("M 204,1460 L 580,1460", "none", x.d, 7) + P("M 470,1470 L 476,1690", "none", "#D8D8E0", 6)
        + sheen("M 250,1500 L 236,1680", 12) + sheen("M 540,1520 L 552,1660", 8);
    },
    mom_jeans(x) {
      const { P, OL } = h(), l = h().shade(x.c, 0.3);
      return P("M 198,1400 L 586,1400 L 566,2150 L 410,2150 L 392,1660 L 374,2150 L 218,2150 Z", x.f)
        + P("M 214,2120 L 374,2120 L 376,2200 L 212,2200 Z M 410,2120 L 570,2120 L 572,2200 L 408,2200 Z", l, OL, 6)
        + P("M 200,1450 L 584,1450", "none", x.d, 7) + P("M 250,1404 L 250,1452 M 534,1404 L 534,1452 M 392,1404 L 392,1452", "none", x.d, 6);
    },
    tulle(x) {
      const { P } = h();
      let g = P("M 204,1420 L 580,1420 Q 720,1560 700,1800 Q 392,1840 84,1800 Q 64,1560 204,1420 Z", x.f, h().OL, 9, 'fill-opacity="0.75"');
      g += P("M 204,1440 L 580,1440 Q 670,1560 650,1730 Q 392,1770 134,1730 Q 114,1560 204,1440 Z", x.l, "none", 0, 'opacity="0.7"');
      let sc = "M 84,1800"; for (let i = 1; i <= 12; i++) sc += ` Q ${84 + 616 * (i - 0.5) / 12},${1840 + 6} ${84 + 616 * i / 12},1800`;
      g += P(sc, "none", x.d, 6) + P("M 202,1452 L 582,1452", "none", x.d, 9);
      return g + sparkles([[200, 1640, 14], [560, 1600, 16], [400, 1730, 12]]);
    },
    satin_midi(x) {
      const { P } = h();
      return P("M 204,1420 L 580,1420 L 644,1990 Q 392,2020 140,1990 Z", x.f) + P("M 204,1458 L 580,1458", "none", x.d, 8)
        + P("M 300,1480 Q 280,1700 250,1990 M 470,1480 Q 500,1700 520,1990", "none", x.d, 5) + sheen("M 380,1500 Q 370,1750 360,1980", 14);
    },
    palazzo(x) {
      const { P } = h();
      return P("M 196,1410 L 588,1410 L 706,2290 L 404,2290 L 392,1700 L 380,2290 L 78,2290 Z", x.f) + P("M 196,1450 L 588,1450", "none", x.d, 8)
        + P("M 260,1500 L 200,2280 M 520,1500 L 590,2280", "none", x.d, 5);
    },

    // ===== платья =====
    tee_dress(x) {
      const { P } = h();
      return P("M 212,1080 L 150,990 Q 156,884 252,862 L 326,838 Q 392,890 458,838 L 532,862 Q 628,884 634,990 L 572,1080 L 612,1780 Q 392,1800 172,1780 Z", x.f)
        + P(NECK_RIB, "none", x.d, 12) + P("M 178,1720 Q 392,1742 606,1720", "none", x.d, 6) + h().arms("short", x.f, null, x.full);
    },
    floral(x) {
      const { P } = h();
      let g = STRAP_L(x.c, 266, 870, 280, 1010) + M(STRAP_L(x.c, 266, 870, 280, 1010));
      g += P("M 212,1010 Q 392,1050 572,1010 L 586,1300 L 700,1860 Q 392,1900 84,1860 L 198,1300 Z", x.f) + P("M 198,1300 Q 392,1322 586,1300", "none", x.d, 7);
      return g + h().arms("none", null, null, x.full);
    },
    shirt_dress(x) {
      const { P, OL, C } = h(), b = x.c2 || h().shade(x.c, -0.35);
      let g = P("M 94,1470 L 142,975 Q 156,884 252,862 L 330,836 L 454,836 L 532,862 Q 628,884 642,975 L 690,1470 L 606,1470 L 664,1870 Q 392,1900 120,1870 L 178,1470 Z", x.f);
      g += P("M 392,884 L 392,1870", "none", OL, 6);
      for (const y of [960, 1080, 1200, 1420, 1560, 1700]) g += C(408, y, 8, "#FFFFFF", OL, 4);
      g += P("M 196,1276 L 588,1276 L 590,1320 L 194,1320 Z", b, OL, 6) + P("M 392,1298 L 360,1380 M 392,1298 L 420,1384", "none", b, 10);
      g += P("M 330,836 L 290,906 L 384,892 Z", x.f, OL, 7) + P("M 454,836 L 494,906 L 400,892 Z", x.f, OL, 7);
      return g + h().arms("long", x.f, x.d, x.full);
    },
    ruffle(x) {
      const { P } = h();
      let g = P("M 212,1080 L 168,976 Q 196,934 300,934 Q 392,994 484,934 Q 588,934 616,976 L 572,1080 L 590,1300 L 680,1800 Q 392,1840 104,1800 L 194,1300 Z", x.f);
      for (const [y, w] of [[1440, 250], [1620, 290], [1800, 300]]) {
        let r = `M ${392 - w},${y}`; for (let i = 1; i <= 10; i++) r += ` Q ${392 - w + 2 * w * (i - 0.5) / 10},${y + 34} ${392 - w + 2 * w * i / 10},${y}`;
        g += P(r, x.l, h().OL, 7);
      }
      g += P("M 300,938 Q 392,998 484,938", "none", x.d, 6);
      return g + h().arms("none", null, null, x.full) + twin(PUFF_L(x.f));
    },
    ballgown(x) {
      const { P, OL } = h(), tr = x.c2 || "#FFFFFF";
      let g = P("M 196,1296 Q 30,1700 -30,2282 Q 392,2330 814,2282 Q 754,1700 588,1296 Z", x.f);
      for (const [a, b] of [[[300, 1320], [150, 2280]], [[392, 1320], [392, 2310]], [[484, 1320], [634, 2280]], [[240, 1330], [20, 2270]], [[544, 1330], [764, 2270]]]) g += P(`M ${a} Q ${(a[0] + b[0]) / 2 + (a[0] < 392 ? -30 : 30)},${(a[1] + b[1]) / 2} ${b}`, "none", x.d, 6);
      g += P("M 196,1010 Q 392,1060 588,1010 L 592,1296 Q 392,1330 192,1296 Z", x.f) + P("M 192,1296 Q 392,1330 592,1296", "none", tr, 10);
      let ru = "M 160,990"; for (let i = 1; i <= 10; i++) ru += ` q ${46.4 * 0.5},40 46.4,6`;
      g += P(ru + " L 624,1036 Q 392,1080 160,1036 Z", x.l, OL, 7);
      return g + sparkles([[120, 2000, 22], [640, 1900, 20], [400, 2150, 16], [260, 1700, 14], [560, 1560, 14]]) + h().arms("none", null, null, x.full);
    },
    mermaid(x) {
      const { P } = h();
      let g = STRAP_L(x.c, 266, 870, 284, 1010) + M(STRAP_L(x.c, 266, 870, 284, 1010));
      g += P("M 214,1010 Q 392,1046 570,1010 L 594,1300 L 562,1800 Q 640,2080 716,2286 Q 392,2320 68,2286 Q 144,2080 222,1800 L 190,1300 Z", x.f);
      g += P("M 222,1800 Q 392,1830 562,1800", "none", x.d, 6) + P("M 300,1830 Q 250,2050 200,2280 M 484,1830 Q 534,2050 584,2280 M 392,1840 L 392,2300", "none", x.d, 5);
      return g + sheen("M 250,1100 Q 240,1400 262,1700", 14) + h().arms("none", null, null, x.full);
    },
    princess(x) {
      const { P, OL } = h(), tr = x.c2 || "#E8B931";
      let g = P("M 200,1300 Q 40,1720 0,2282 Q 392,2326 784,2282 Q 744,1720 584,1300 Z", x.f);
      for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, x0 = 200 + 384 * t, x1 = 0 + 784 * t; g += P(`M ${x0},1310 L ${x1},2290`, "none", x.l, 22, 'opacity="0.55"'); }
      let gar = "M 60,1900"; for (let i = 1; i <= 6; i++) gar += ` Q ${60 + 664 * (i - 0.5) / 6},1990 ${60 + 664 * i / 6},1900`;
      g += P(gar, "none", tr, 9);
      for (let i = 0; i <= 6; i++) g += h().C(60 + 664 * i / 6, 1900, 12, tr, OL, 4);
      g += P("M 212,1004 Q 252,962 304,984 Q 352,1004 392,1036 Q 432,1004 480,984 Q 532,962 572,1004 L 584,1300 Q 392,1330 200,1300 Z", x.f) + P("M 200,1300 Q 392,1330 584,1300", "none", tr, 10);
      return g + h().arms("none", null, null, x.full) + twin(PUFF_L(x.l));
    },
    cocktail(x) {
      const { P, OL } = h();
      let g = P("M 330,850 L 262,1010 M 454,850 L 522,1010", "none", OL, 14) + P("M 330,850 L 262,1010 M 454,850 L 522,1010", "none", x.c, 7);
      g += P("M 230,1010 Q 392,1060 554,1010 L 582,1300 L 650,1730 Q 392,1770 134,1730 L 202,1300 Z", x.f) + P("M 202,1300 Q 392,1322 582,1300", "none", x.d, 7);
      return g + sparkles([[280, 1150, 16], [500, 1450, 20], [330, 1620, 14]]) + h().arms("none", null, null, x.full);
    },

    // ===== обувь (левая, правая — зеркально) =====
    kedy(x) { const { P, OL } = h(); return twin(h().sneakerL(x.c, "#FFFFFF", "#FFFFFF") + P("M 226,2240 Q 190,2248 188,2272 L 252,2272 Q 252,2240 226,2240 Z", "#FFFFFF", OL, 6)); },
    flipflops(x) {
      const { P, OL, SKIN } = h();
      return twin(P("M 196,2292 L 330,2292 L 328,2270 L 200,2270 Z", x.c, OL, 7) + P("M 316,2236 L 318,2270 L 222,2270 Q 206,2266 214,2252 Q 232,2240 270,2234 Z", SKIN, OL, 7)
        + P("M 236,2262 L 262,2240 M 236,2262 L 300,2246", "none", x.d, 8));
    },
    sneakers(x) {
      const { P, OL } = h(), acc = x.c === "#FFFFFF" ? "#FF8CC4" : "#FFFFFF";
      return twin(P("M 386,2292 L 384,2210 L 262,2204 Q 228,2206 222,2236 Q 186,2244 184,2272 L 186,2292 Z", x.c) + P("M 186,2264 L 386,2264 L 386,2292 L 186,2292 Z", "#FFFFFF", OL, 7)
        + P("M 240,2250 Q 290,2240 340,2222", "none", acc, 9) + P("M 252,2226 L 282,2220", "none", OL, 5));
    },
    rainboots(x) {
      const { P, OL } = h();
      return twin(P("M 222,1960 L 362,1960 L 368,2250 L 390,2262 L 392,2292 L 192,2292 Q 186,2260 220,2248 Z", x.c) + P("M 216,1960 L 368,1960 L 366,2000 L 218,2000 Z", x.d, OL, 7)
        + P("M 192,2272 L 392,2272", "none", x.d, 10) + sheen("M 250,2030 L 250,2200", 10));
    },
    pumps(x) { return twin(h().heelL(x.c)); },
    ankle_boots(x) {
      const { P, OL } = h();
      return twin(P("M 320,2256 L 338,2256 L 340,2300 L 318,2300 Z", x.d, OL, 6) + P("M 254,2140 L 334,2140 L 336,2262 L 196,2292 Q 186,2272 210,2256 Q 240,2246 254,2226 Z", x.c) + P("M 256,2160 L 332,2160", "none", x.d, 6));
    },
    flats(x) {
      const { P, OL, C, SKIN } = h();
      return twin(P("M 269,2226 L 315,2226 L 322,2252 Q 290,2262 250,2258 Q 236,2252 250,2240 Z", SKIN)
        + P("M 196,2290 Q 188,2264 222,2256 L 252,2250 Q 290,2266 322,2250 L 326,2290 Z", x.c) + P("M 198,2280 L 326,2280", "none", x.d, 6)
        + P("M 238,2252 L 222,2238 L 222,2266 Z M 238,2252 L 254,2238 L 254,2266 Z", x.d, OL, 4) + C(238, 2252, 6, x.d, OL, 3));
    },
    sandals(x) {
      const { P, OL, SKIN } = h();
      return twin(P("M 318,2258 L 330,2302", "none", OL, 14) + P("M 318,2258 L 330,2302", "none", x.c, 6) + P("M 270,2224 Q 252,2250 220,2262 Q 196,2270 200,2288 L 264,2290 Q 300,2280 324,2254 L 322,2224 Z", SKIN)
        + P("M 200,2290 L 264,2292 Q 300,2282 326,2256", "none", x.c, 9) + P("M 228,2262 L 270,2246 M 272,2228 L 318,2232", "none", x.c, 9));
    },
    glass(x) {
      const { C } = h();
      return twin(h().heelL(x.c, h().P("M 230,2262 Q 262,2244 296,2230", "none", "#FFFFFF", 7, 'opacity="0.9"') + h().sparkle(248, 2236, 11)));
    },
    stilettos(x) { return twin(h().heelL(x.c, rhinestones([[236, 2266], [262, 2262], [288, 2252], [308, 2238]]))); },
    otk(x) {
      const { P, OL } = h();
      return twin(P("M 320,2256 L 330,2300", "none", OL, 14) + P("M 236,1780 L 350,1780 L 334,2250 Q 300,2282 264,2292 L 198,2290 Q 194,2266 220,2258 Q 250,2246 246,2200 Z", x.c) + sheen("M 270,1820 L 268,2160", 10));
    },

    // ===== сумки (в правой руке или на плече) =====
    backpack(x) {
      const { P, OL, C } = h();
      return P("M 620,1520 Q 640,1480 660,1520", "none", OL, 9) + P("M 572,1540 Q 572,1508 604,1508 L 676,1508 Q 708,1508 708,1540 L 712,1720 Q 712,1744 688,1744 L 592,1744 Q 568,1744 568,1720 Z", x.c)
        + P("M 588,1610 L 692,1610 L 692,1716 L 588,1716 Z", x.d, OL, 6) + P("M 600,1560 L 680,1560", "none", OL, 5) + C(640, 1660, 7, "#FFFFFF", OL, 3);
    },
    tote(x) {
      const { P, OL } = h();
      return P("M 600,880 L 652,1280 M 650,900 L 762,1280", "none", OL, 12) + P("M 600,880 L 652,1280 M 650,900 L 762,1280", "none", x.c, 6)
        + P("M 630,1270 L 784,1270 L 800,1500 L 614,1500 Z", x.c) + P("M 660,1340 Q 706,1390 754,1340", "none", x.d, 6);
    },
    crossbody(x) {
      const { P, OL, C } = h();
      return P("M 262,872 L 640,1340", "none", OL, 13) + P("M 262,872 L 640,1340", "none", x.c, 7)
        + P("M 586,1330 L 718,1330 L 722,1446 Q 652,1460 582,1446 Z", x.c) + P("M 586,1330 L 718,1330 L 714,1386 Q 652,1400 590,1386 Z", x.d, OL, 6) + C(652, 1392, 8, "#E8B931", OL, 3);
    },
    baguette(x) {
      const { P, OL, C } = h();
      return P("M 600,1540 Q 640,1460 690,1540", "none", OL, 9) + P("M 560,1548 Q 640,1530 724,1548 L 716,1626 Q 640,1640 568,1626 Z", x.c)
        + P("M 560,1548 Q 640,1530 724,1548 L 704,1590 Q 640,1600 580,1590 Z", x.d, OL, 6) + C(642, 1594, 9, "#E8B931", OL, 3);
    },
    clutch(x) {
      const { P, OL } = h();
      return P("M 578,1478 L 734,1478 L 728,1566 Q 656,1578 584,1566 Z", x.c) + P("M 578,1478 L 734,1478 L 656,1530 Z", x.d, OL, 6)
        + rhinestones([[600, 1550], [628, 1556], [656, 1558], [684, 1556], [712, 1550]]) + h().sparkle(718, 1490, 12);
    },
    heart_bag(x) {
      const { P, OL } = h();
      return P("M 626,1520 Q 660,1480 694,1520", "none", "#E8B931", 7) + P("M 660,1720 C 540,1640 570,1520 640,1548 Q 660,1556 660,1580 Q 660,1556 680,1548 C 750,1520 780,1640 660,1720 Z", x.c)
        + sheen("M 610,1590 Q 616,1570 632,1566", 8) + h().sparkle(700, 1600, 12);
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
      return veil
        + E(470, 170, 120, 40, x.d, OL, 7) + P("M 350,170 L 350,110 Q 470,80 590,110 L 590,170", x.c, OL, 7) + E(470, 110, 120, 30, x.c, OL, 7)
        + P("M 580,120 C 660,40 700,80 680,140 C 650,110 620,110 580,120 Z", x.c2 || "#FF8CC4", OL, 5);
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
    flares: { slot: "bottom", n: "брюки клёш", g: "p" }, pencil: { slot: "bottom", n: "юбка-карандаш", g: "f", bare: 1 },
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
    const x = { v: it, c: it.c, c2: it.c2, d: H.shade(it.c, it.c === "#2E2733" ? 0.22 : -0.16), l: H.shade(it.c, 0.4), full: !!(ctx && ctx.full), nest: ctx && ctx.nest, long: ctx && ctx.long, back: !!(ctx && ctx.back), f: it.c, defs: "" };
    if (it.pat) { const p = pattern(it.pat, it.c, it.c2 || "#FFFFFF"); x.f = p.fill; x.defs = p.defs; }
    return x;
  }
  function art(it, ctx) {
    const f = ART[it.kind]; if (!f) return "";
    const x = prep(it, ctx);
    try { return x.defs + f(x); } catch (e) { console.error("item art", it.id, e); return ""; }
  }
  const info = (it) => { const K = KIND[it.kind] || {}; return { open: !!K.open, slot: K.slot }; };
  const bare = (it) => !!(KIND[it.kind] || {}).bare;
  const under = (it) => !!(KIND[it.kind] || {}).under;
  const hidesNest = (it) => !!(KIND[it.kind] || {}).hides;

  // картинка вещи для карточки: вещь на светлом манекене, рамка по месту на теле
  const BOX = { top: "20 760 744 780", bottom: "70 1370 644 940", dress: "-60 770 904 1560", shoes: "180 2130 212 186", bag: "540 1440 300 340",
    head: "60 -150 664 560", ears: "64 400 120 230", neck: "250 760 284 240", eyes: "120 360 544 200" };
  const KIND_BOX = { tote: "560 840 280 700", crossbody: "220 840 540 640", rainboots: "150 1930 290 380", otk: "150 1750 290 560", scarf: "220 760 344 520" };
  function ghost(slot) {
    const { P, E, C } = h(), sk = "#FBE8EE", ln = "#EAC9D7";
    if (slot === "head" || slot === "eyes") return P("M 54,430 C 62,198 214,38 392,38 C 570,38 722,198 730,430 L 700,520 L 84,520 Z", "#F7D3E4", ln, 6) + E(392, 455, 262, 270, sk, ln, 6) + E(122, 470, 40, 58, sk, ln, 6) + E(662, 470, 40, 58, sk, ln, 6);
    if (slot === "ears") return E(122, 470, 40, 58, sk, ln, 6) + E(392, 455, 262, 270, sk, ln, 6);
    if (slot === "neck") return P("M 108,1320 L 142,975 Q 156,884 252,862 L 330,836 L 454,836 L 532,862 Q 628,884 642,975 L 676,1320 Z", sk, ln, 6) + `<rect x="322" y="660" width="140" height="210" fill="${sk}" stroke="${ln}" stroke-width="6"/>`;
    if (slot === "bag") return C(640, 1496, 40, sk, ln, 6);
    return "";
  }
  function thumb(id) {
    const it = BY[id]; if (!it) return "";
    const box = KIND_BOX[it.kind] || BOX[it.slot], H = h();
    let base = ghost(it.slot);
    if (it.slot === "top" || it.slot === "dress") base += H.P(H.TORSO_FULL, H.SKIN);
    if (it.slot === "dress" || (it.slot === "bottom" && bare(it))) base += H.LEGS(1300);
    return `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${base}${art(it, { full: false })}</svg>`;
  }

  window.KlavaItems = { ALL, byId: (id) => BY[id], CHESTS, TIER, LOOKS, KIND, art, info, bare, under, hidesNest, thumb, slots: ["top", "bottom", "dress", "shoes", "bag", "head", "ears", "neck", "eyes"] };
})();

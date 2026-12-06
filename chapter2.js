// Глава 2 · «Салон Клавы». Баба Зоя уходит на пенсию и отдаёт Клаве свой старый салон «Локон» —
// он такой же «чучело», какой была Клава. Игрок ремонтирует 6 зон (по 5 уровней) за ❤️, салон приносит ❤️ от клиенток.
// Здесь: рисунок салона (каждая зона на каждом уровне выглядит по-своему) и экран главы на весь экран.
// Деньги, время и сохранение — в game.js (api.info / upgrade / rush / collect).
(function () {
  "use strict";
  const OL = "#3A2730";
  const P = (d, f, s, w, x) => `<path d="${d}" fill="${f || "none"}" stroke="${s === undefined ? OL : s}" stroke-width="${w === undefined ? 6 : w}" stroke-linecap="round" stroke-linejoin="round"${x ? " " + x : ""}/>`;
  const R = (x, y, w, h, f, rx, s, sw, ex) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx || 0}" fill="${f}" stroke="${s === undefined ? OL : s}" stroke-width="${sw === undefined ? 6 : sw}"${ex ? " " + ex : ""}/>`;
  const E = (cx, cy, rx, ry, f, s, sw, ex) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s === undefined ? OL : s}" stroke-width="${sw === undefined ? 6 : sw}"${ex ? " " + ex : ""}/>`;
  const C = (cx, cy, r, f, s, sw, ex) => E(cx, cy, r, r, f, s, sw, ex);
  const T = (x, y, txt, size, fill, ex) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" font-family="Mont, Fira, sans-serif" font-weight="900"${ex ? " " + ex : ""}>${txt}</text>`;
  let uid = 0;
  const id = (p) => p + "c2_" + (++uid);
  const spark = (x, y, r, c) => P(`M ${x},${y - r} Q ${x + r * 0.18},${y - r * 0.18} ${x + r},${y} Q ${x + r * 0.18},${y + r * 0.18} ${x},${y + r} Q ${x - r * 0.18},${y + r * 0.18} ${x - r},${y} Q ${x - r * 0.18},${y - r * 0.18} ${x},${y - r} Z`, c || "#FFFFFF", OL, 3);

  const ZONES = [
    { id: "walls", icon: "🧱", name: "Стены и пол", st: ["Облезлые обои, дырявый линолеум", "Свежая краска, чистый пол", "Обои в полоску, паркет", "Панели и цветочные обои, плитка", "Розовые стены с золотой лепниной, мрамор", "Дворец: арки, золото, розовый мрамор"] },
    { id: "mirror", icon: "🪞", name: "Зеркало", st: ["Треснутое, на изоленте", "Простое зеркало", "Овальное в белой раме", "Зеркало с лампочками, как в гримёрке", "Арочное в золотой раме", "Королевское: золото, кристаллы, сияние"] },
    { id: "chair", icon: "💈", name: "Кресло мастера", st: ["Шаткий стул с заплаткой", "Офисное кресло", "Розовое кресло салона", "Кресло-барбер с подножкой", "Бархатное кресло с золотом", "Трон для королевы красоты"] },
    { id: "light", icon: "💡", name: "Свет", st: ["Голая лампочка мигает", "Абажур", "Две розовые лампы", "Люстра со свечками", "Хрустальная люстра", "Огромная люстра и неоновая подсветка"] },
    { id: "sofa", icon: "🛋️", name: "Диван для клиенток", st: ["Табуретка и ведро", "Деревянная скамейка", "Маленький диванчик", "Диван и столик с журналами", "Бархатный диван с подушками", "Диван-облако, шампанское, ковёр"] },
    { id: "decor", icon: "🪴", name: "Декор", st: ["Засохший цветок и паутина", "Живой цветок", "Полка с косметикой", "Неоновая вывеска «Клава»", "Фото в рамках и букет", "Розы, золотой логотип, диско-шар"] },
  ];

  // ---------- стены и пол ----------
  function walls(l) {
    let g = "";
    const wallC = ["#B9B49A", "#FBE3EA", "#FFF3F7", "#FFE6F0", "#FFC9DD", "#FFD6E6"][l];
    g += R(0, 0, 1000, 505, wallC, 0, "none");
    if (l === 0) {   // пятна, отклеенные куски, трещины
      g += P("M 610,60 C 650,50 700,70 690,110 C 720,140 660,170 630,150 C 590,170 570,120 610,60 Z", "#A39E83", "none", 0);
      g += P("M 120,380 L 190,372 L 182,440 L 140,452 Z", "#D9D4BD", OL, 4) + P("M 182,440 Q 200,470 170,488", "none", OL, 4);
      g += P("M 860,40 L 930,46 L 922,110 Q 900,96 880,120 Z", "#D9D4BD", OL, 4);
      g += P("M 760,300 L 780,330 L 768,352 L 792,390", "none", "#6F6A55", 4) + P("M 240,40 L 256,70 L 246,92", "none", "#6F6A55", 4);
      g += P("M 0,0 L 70,0 M 0,0 L 0,60 M 0,0 L 60,50 M 20,0 Q 30,30 0,40 M 45,0 Q 50,40 0,55", "none", "#E9E6DC", 2.5);   // паутина
    } else if (l === 2) {
      for (let x = 0; x < 1000; x += 56) g += `<rect x="${x}" y="0" width="28" height="505" fill="#FFD1E3"/>`;
    } else if (l === 3) {
      g += `<defs><pattern id="${(uid++, "fl" + uid)}" width="80" height="80" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="7" fill="#FF9EC4"/><circle cx="20" cy="20" r="3" fill="#FFE07A"/><circle cx="60" cy="60" r="6" fill="#B79CF0"/><circle cx="60" cy="60" r="2.5" fill="#fff"/><path d="M 58,22 q 6,-8 12,0" fill="none" stroke="#7FD3A6" stroke-width="3"/></pattern></defs>`;
      g += `<rect x="0" y="0" width="1000" height="290" fill="url(#fl${uid})"/>`;
      g += R(-10, 290, 1020, 215, "#FFFFFF", 0, OL, 5);
      for (let x = 20; x < 1000; x += 160) g += R(x, 318, 130, 160, "none", 8, "#E9C9D8", 5);
      g += R(-10, 282, 1020, 16, "#F7DCE7", 4, OL, 5);
    } else if (l === 4) {
      for (let x = 40; x < 1000; x += 240) g += R(x, 60, 180, 380, "none", 14, "#E8B931", 6);
      g += R(-10, 0, 1020, 30, "#FFE7A8", 0, OL, 5) + P("M 0,30 Q 25,48 50,30 T 100,30 T 150,30 T 200,30 T 250,30 T 300,30 T 350,30 T 400,30 T 450,30 T 500,30 T 550,30 T 600,30 T 650,30 T 700,30 T 750,30 T 800,30 T 850,30 T 900,30 T 950,30 T 1000,30", "none", "#E8B931", 5);
    } else if (l === 5) {
      const gr = id("wg");
      g += `<defs><linearGradient id="${gr}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3F0"/><stop offset="1" stop-color="#FFC2DA"/></linearGradient></defs>` + R(0, 0, 1000, 505, `url(#${gr})`, 0, "none");
      for (const x of [20, 500, 980]) g += R(x - 22, 20, 44, 485, "#FFE7A8", 4, OL, 5) + R(x - 30, 20, 60, 22, "#F2C94C", 4, OL, 5) + R(x - 30, 470, 60, 30, "#F2C94C", 4, OL, 5);
      for (const x of [260, 740]) g += P(`M ${x - 200},505 L ${x - 200},170 A 200,170 0 0 1 ${x + 200},170 L ${x + 200},505`, "none", "#E8B931", 8);
      g += R(-10, 0, 1020, 22, "#F2C94C", 0, OL, 5);
      for (const [x, y] of [[120, 120], [880, 90], [640, 60], [350, 50]]) g += spark(x, y, 12, "#FFF6C9");
    }
    // пол
    const floorC = ["#8D6E5A", "#E9D3B5", "#D9A877", "#FFFFFF", "#F4F1F5", "#FFD3E2"][l];
    g += R(-10, 500, 1020, 190, floorC, 0, OL, 6);
    if (l === 0) {
      g += P("M 610,560 L 700,548 L 720,600 L 640,618 Z", "#6B5446", OL, 4) + P("M 180,620 Q 230,600 270,630", "none", "#5B4639", 5);
      g += P("M 0,560 L 1000,560 M 0,620 L 1000,620", "none", "#7A5D4B", 3);
    } else if (l === 1) {
      for (let x = 0; x < 1000; x += 100) g += P(`M ${x},500 L ${x},690`, "none", "#D7BF9E", 3);
      g += P("M 0,590 L 1000,590", "none", "#D7BF9E", 3);
    } else if (l === 2) {
      for (let y = 500; y < 690; y += 34) for (let x = (y / 34) % 2 ? 0 : 60; x < 1000; x += 120) g += R(x, y, 120, 34, "none", 0, "#B98656", 3);
    } else if (l === 3) {
      for (let y = 500, r = 0; y < 690; y += 60, r++) for (let x = r % 2 ? 0 : 60, k = 0; x < 1000; x += 120, k++) g += `<rect x="${x}" y="${y}" width="60" height="60" fill="#F4B6CE"/>`;
    } else if (l === 4) {
      g += P("M 40,540 C 160,520 200,600 330,580 S 520,540 600,600 M 640,530 C 720,560 800,520 980,560 M 120,650 C 260,630 380,680 560,640", "none", "#CFC7D6", 4);
    } else if (l === 5) {
      g += R(30, 520, 940, 150, "none", 20, "#E8B931", 7) + P("M 500,520 L 500,670 M 30,595 L 970,595", "none", "#F2C94C", 4, 'opacity="0.7"');
      g += P("M 80,545 C 200,535 260,580 380,565 M 620,640 C 720,630 800,655 930,640", "none", "#F5A8C4", 4);
      g += `<rect x="0" y="500" width="1000" height="60" fill="#FFFFFF" opacity="0.25"/>`;
    }
    g += R(-10, 488, 1020, 18, ["#7A7560", "#FFFFFF", "#FFFFFF", "#F7DCE7", "#FFE7A8", "#F2C94C"][l], 0, OL, 5);   // плинтус
    return g;
  }
  // окно слева — всегда, у декора от 2 уровня шторы
  function windowEl(l, deco) {
    let g = R(40, 90, 190, 230, l === 0 ? "#9FB3BF" : "#BFE6FF", 8, OL, 7);
    g += P("M 40,250 Q 90,200 135,250 T 230,240 L 230,320 L 40,320 Z", l === 0 ? "#8FA39A" : "#A6DB9E", "none", 0);
    g += C(190, 140, 20, "#FFF1B0", "none", 0) + P("M 135,90 L 135,320 M 40,205 L 230,205", "none", OL, 7);
    if (l === 0) g += P("M 60,110 L 110,170 L 90,200", "none", "#FFFFFF", 4) + P("M 160,240 L 200,300", "none", "#FFFFFF", 3);
    if (deco >= 2) {
      const cc = deco >= 4 ? "#FF8CC4" : "#FFC2DC";
      g += P("M 22,70 Q 60,200 30,340 L 70,340 Q 92,200 70,70 Z", cc) + P("M 248,70 Q 210,200 240,340 L 200,340 Q 178,200 200,70 Z", cc);
      g += R(14, 60, 242, 16, deco >= 4 ? "#F2C94C" : "#FFFFFF", 8, OL, 5);
    }
    return g;
  }

  // ---------- зеркало (над креслом, x≈390) ----------
  function mirror(l) {
    const glass = (d) => `<path d="${d}" fill="#CFEFFF" stroke="${OL}" stroke-width="6"/><path d="${d}" fill="#FFFFFF" opacity="0.18"/>`;
    if (l === 0) return `<g transform="rotate(-6 390 210)">` + R(335, 150, 110, 120, "#8FA0A8", 4) + P("M 360,160 L 400,215 L 380,262 M 400,215 L 438,200", "none", "#FFFFFF", 3)
      + R(326, 142, 46, 16, "#9AA0A6", 3, OL, 3, 'transform="rotate(-25 349 150)"') + R(410, 255, 46, 16, "#9AA0A6", 3, OL, 3, 'transform="rotate(-25 433 263)"') + `</g>`;
    if (l === 1) return R(318, 105, 144, 200, "#2E2530", 6) + glass("M 330,117 L 450,117 L 450,293 L 330,293 Z") + P("M 350,140 L 380,120 M 350,175 L 420,125", "none", "#FFFFFF", 6);
    if (l === 2) return E(390, 205, 92, 118, "#FFFFFF", OL, 7) + `<ellipse cx="390" cy="205" rx="72" ry="98" fill="#CFEFFF" stroke="${OL}" stroke-width="5"/>` + P("M 352,160 Q 360,130 390,120", "none", "#FFFFFF", 8);
    if (l === 3) {
      let g = R(296, 88, 188, 230, "#FFFFFF", 14, OL, 7) + glass("M 318,110 L 462,110 L 462,296 L 318,296 Z") + P("M 340,140 L 380,114 M 340,180 L 430,116", "none", "#FFFFFF", 7);
      for (let i = 0; i < 4; i++) g += C(306, 112 + i * 60, 11, "#FFF1A6", OL, 4) + C(474, 112 + i * 60, 11, "#FFF1A6", OL, 4);
      for (let i = 0; i < 3; i++) g += C(346 + i * 44, 98, 10, "#FFF1A6", OL, 4);
      return g;
    }
    const arch = (x1, x2, top, bot) => `M ${x1},${bot} L ${x1},${top + (x2 - x1) / 2} A ${(x2 - x1) / 2},${(x2 - x1) / 2} 0 0 1 ${x2},${top + (x2 - x1) / 2} L ${x2},${bot} Z`;
    if (l === 4) {
      let g = P(arch(292, 488, 60, 330), "#F2C94C", OL, 7) + glass(arch(314, 466, 82, 308)) + P("M 340,170 L 400,110 M 340,220 L 440,120", "none", "#FFFFFF", 7);
      for (let i = 0; i < 5; i++) { const a = Math.PI * (1 - i / 4); g += C(390 + Math.cos(a) * 112, 158 - Math.sin(a) * 112, 10, "#FFF1A6", OL, 4); }
      return g;
    }
    const gl = id("mg");
    let g = `<defs><radialGradient id="${gl}"><stop offset="0" stop-color="#FFF6C9" stop-opacity="0.9"/><stop offset="1" stop-color="#FFF6C9" stop-opacity="0"/></radialGradient></defs>`
      + E(390, 200, 190, 190, `url(#${gl})`, "none", 0)
      + P(arch(276, 504, 40, 340), "#F2C94C", OL, 8) + P(arch(290, 490, 54, 326), "none", "#FFE7A8", 5) + glass(arch(306, 474, 70, 312))
      + P("M 336,170 L 410,96 M 336,230 L 450,116", "none", "#FFFFFF", 8);
    g += P("M 360,40 L 375,10 L 390,32 L 405,10 L 420,40 Z", "#F2C94C", OL, 5) + C(390, 26, 6, "#FF5FA2", OL, 3);
    for (const [x, y] of [[286, 120], [494, 150], [300, 300], [480, 290]]) g += spark(x, y, 10, "#E6F7FF");
    return g;
  }

  // ---------- кресло (перед зеркалом) ----------
  function chair(l) {
    if (l === 0) return P("M 330,560 L 342,440 M 450,560 L 438,440 M 345,520 L 435,520", "none", "#7A5235", 10)
      + R(322, 420, 136, 30, "#9C6B43", 6) + P("M 338,420 L 344,330 L 380,326 L 384,420 M 440,420 L 432,350", "none", "#7A5235", 10)
      + P("M 350,428 L 400,446 M 400,428 L 350,446", "none", "#9AA0A6", 7) + P("M 420,422 q 10,-14 20,-4 q 8,-12 16,2", "#FFF8E6", OL, 3);
    if (l === 1) return P("M 390,470 L 390,535", "none", "#9AA0A6", 12) + P("M 320,560 L 460,560 M 390,535 L 340,560 M 390,535 L 440,560", "none", OL, 8)
      + C(320, 562, 9, "#2E2530", OL, 3) + C(460, 562, 9, "#2E2530", OL, 3) + R(318, 432, 144, 40, "#2E2530", 14) + R(334, 330, 112, 108, "#3E3540", 18);
    const base = P("M 390,478 L 390,540", "none", "#C9CED8", 16) + E(390, 552, 74, 16, "#C9CED8", OL, 6);
    if (l === 2) return base + R(320, 430, 140, 52, "#FF8CC4", 18) + R(330, 316, 120, 124, "#FF8CC4", 26) + R(304, 410, 30, 56, "#FF6FAE", 10) + R(446, 410, 30, 56, "#FF6FAE", 10)
      + P("M 350,340 Q 390,330 430,340", "none", "#FFFFFF", 6, 'opacity="0.6"');
    if (l === 3) {
      let g = base + R(338, 500, 104, 14, "#C9CED8", 7, OL, 5) + R(316, 428, 148, 54, "#E84F8C", 18) + R(328, 300, 124, 136, "#E84F8C", 26)
        + R(298, 404, 34, 60, "#C9CED8", 12) + R(448, 404, 34, 60, "#C9CED8", 12) + R(360, 282, 60, 26, "#E84F8C", 12);
      for (const [x, y] of [[360, 340], [420, 340], [390, 380], [360, 410], [420, 410]]) g += C(x, y, 5, "#B83A6E", "none", 0);
      return g;
    }
    if (l === 4) {
      let g = base.replace(/#C9CED8/g, "#F2C94C") + R(310, 426, 160, 58, "#C2185B", 22) + P("M 320,440 C 300,330 330,286 390,286 C 450,286 480,330 460,440 Z", "#C2185B")
        + P("M 300,420 Q 290,470 316,480 M 480,420 Q 490,470 464,480", "none", "#F2C94C", 12);
      for (const [x, y] of [[360, 330], [420, 330], [390, 365], [350, 395], [430, 395]]) g += C(x, y, 5, "#8E0F44", "none", 0);
      return g + P("M 340,300 Q 390,280 440,300", "none", "#FF8CC4", 5, 'opacity="0.7"');
    }
    let g = E(390, 556, 96, 18, "#F2C94C", OL, 6) + R(342, 486, 96, 62, "#F2C94C", 10)
      + P("M 312,446 C 284,300 300,210 390,200 C 480,210 496,300 468,446 Z", "#F2C94C") + P("M 330,440 C 312,310 330,236 390,230 C 450,236 468,310 450,440 Z", "#B5179E")
      + R(304, 424, 172, 62, "#B5179E", 22) + P("M 352,206 L 362,170 L 378,194 L 390,160 L 402,194 L 418,170 L 428,206 Z", "#F2C94C", OL, 5) + C(390, 182, 6, "#FF5FA2", OL, 3);
    for (const [x, y] of [[360, 300], [420, 300], [390, 345], [355, 385], [425, 385]]) g += C(x, y, 6, "#7A0F6B", "none", 0);
    return g + spark(470, 230, 12, "#FFF6C9");
  }

  // ---------- свет (под потолком) ----------
  function light(l) {
    if (l === 0) return P("M 620,0 L 620,120", "none", OL, 4) + R(610, 112, 20, 20, "#5A5A5A", 3, OL, 3) + E(620, 148, 18, 22, "#FFF6B0", OL, 4, 'class="c2-flick"');
    if (l === 1) return P("M 620,0 L 620,90", "none", OL, 5) + P("M 570,150 L 590,90 L 650,90 L 670,150 Z", "#FFFFFF") + E(620, 156, 14, 10, "#FFF1A6", OL, 4)
      + P("M 586,158 L 654,158 L 760,500 L 480,500 Z", "#FFF6C9", "none", 0, 'opacity="0.35"');
    if (l === 2) { let g = ""; for (const x of [500, 760]) g += P(`M ${x},0 L ${x},90`, "none", OL, 5) + P(`M ${x - 50},140 Q ${x - 50},88 ${x},88 Q ${x + 50},88 ${x + 50},140 Z`, "#FF8CC4") + E(x, 142, 14, 8, "#FFF1A6", OL, 4); return g; }
    if (l === 3) {
      let g = P("M 620,0 L 620,80", "none", OL, 5) + P("M 520,130 Q 620,190 720,130", "none", "#C9A44C", 9) + E(620, 140, 26, 16, "#C9A44C");
      for (const x of [520, 570, 620, 670, 720]) { const y = x === 620 ? 120 : x === 570 || x === 670 ? 150 : 130; g += R(x - 9, y - 34, 18, 34, "#FFFFFF", 4, OL, 4) + E(x, y - 44, 7, 11, "#FFD34D", OL, 3); }
      return g;
    }
    const crystal = (x, y, s) => P(`M ${x},${y} L ${x + 7 * s},${y + 14 * s} L ${x},${y + 30 * s} L ${x - 7 * s},${y + 14 * s} Z`, "#E6F7FF", OL, 3);
    if (l === 4) {
      let g = P("M 620,0 L 620,70", "none", OL, 5) + P("M 540,100 Q 620,150 700,100 M 510,130 Q 620,200 730,130", "none", "#F2C94C", 8) + E(620, 96, 30, 18, "#F2C94C");
      for (let i = 0; i < 9; i++) g += crystal(510 + i * 27.5, 136 + Math.sin(i / 8 * Math.PI) * 50, 1);
      return g;
    }
    const gl = id("lg");
    let g = `<defs><radialGradient id="${gl}"><stop offset="0" stop-color="#FFF6C9" stop-opacity="0.8"/><stop offset="1" stop-color="#FFF6C9" stop-opacity="0"/></radialGradient></defs>`
      + E(620, 150, 260, 190, `url(#${gl})`, "none", 0)
      + R(0, 22, 1000, 10, "#FF5FA2", 4, "none", 0, 'opacity="0.85" class="c2-neon"')
      + P("M 620,0 L 620,60", "none", OL, 5) + E(620, 80, 46, 22, "#F2C94C") + P("M 500,110 Q 620,170 740,110 M 470,150 Q 620,240 770,150 M 530,200 Q 620,260 710,200", "none", "#F2C94C", 8);
    for (let i = 0; i < 11; i++) g += crystal(470 + i * 30, 152 + Math.sin(i / 10 * Math.PI) * 62, 1.1);
    for (let i = 0; i < 7; i++) g += crystal(530 + i * 30, 204 + Math.sin(i / 6 * Math.PI) * 40, 0.9);
    return g + spark(500, 90, 12, "#FFF6C9") + spark(745, 96, 10, "#FFF6C9");
  }

  // ---------- место для клиенток (справа) ----------
  function sofa(l) {
    if (l === 0) return P("M 760,560 L 772,470 M 840,560 L 828,470", "none", "#7A5235", 10) + R(748, 452, 104, 24, "#9C6B43", 6)
      + P("M 880,560 L 888,488 L 952,488 L 960,560 Z", "#9AA0A6") + E(920, 488, 36, 9, "#7E858C") + P("M 892,500 Q 920,470 948,500", "none", OL, 4);
    if (l === 1) return R(700, 440, 260, 28, "#C08A55", 6) + P("M 720,468 L 720,560 M 940,468 L 940,560 M 720,520 L 940,520", "none", "#9C6B43", 10) + R(700, 380, 260, 26, "#C08A55", 6) + P("M 730,406 L 730,440 M 930,406 L 930,440", "none", "#9C6B43", 8);
    const legs = (c) => P("M 720,540 L 716,566 M 940,540 L 944,566", "none", c, 10);
    if (l === 2) return legs(OL) + R(700, 380, 260, 100, "#B79CF0", 24) + R(690, 450, 280, 90, "#B79CF0", 22) + R(676, 420, 44, 110, "#A389E0", 18) + R(940, 420, 44, 110, "#A389E0", 18)
      + P("M 830,460 L 830,530", "none", "#9A80D8", 5);
    const table = (legs, top) => P("M 712,560 L 712,622 M 778,560 L 778,622", "none", legs, 8) + R(689, 546, 112, 20, top, 8);   // столик перед диваном
    if (l === 3) return legs(OL) + R(700, 376, 260, 104, "#7FB8E8", 24) + R(690, 450, 280, 90, "#7FB8E8", 22) + R(676, 418, 44, 112, "#68A3D8", 18) + R(940, 418, 44, 112, "#68A3D8", 18)
      + P("M 830,460 L 830,530", "none", "#5D93C7", 5)
      + table(OL, "#FFFFFF") + R(707, 530, 54, 18, "#FF8CC4", 3, OL, 4) + R(715, 514, 50, 18, "#FFD34D", 3, OL, 4);
    if (l === 4) {
      let g = legs("#F2C94C") + P("M 690,470 C 680,370 700,350 830,350 C 960,350 980,370 970,470 Z", "#E84F8C") + R(684, 450, 292, 92, "#E84F8C", 22)
        + R(666, 416, 46, 122, "#C2185B", 20) + R(948, 416, 46, 122, "#C2185B", 20);
      for (const [x, y] of [[760, 400], [830, 390], [900, 400], [795, 430], [865, 430]]) g += C(x, y, 5, "#9C1450", "none", 0);
      g += P("M 716,440 Q 740,408 776,430 Q 760,460 716,440 Z", "#FFFFFF") + P("M 900,440 Q 924,402 956,428 Q 944,462 900,440 Z", "#FFD34D");
      g += table("#F2C94C", "#FFFFFF") + R(727, 486, 36, 62, "#CFEFFF", 10, OL, 4);
      return g + C(733, 472, 14, "#FF5FA2", OL, 4) + C(757, 468, 13, "#FF8CC4", OL, 4) + C(745, 454, 12, "#FFC2DC", OL, 4);
    }
    let g = E(820, 600, 220, 34, "#FFFFFF", OL, 5) + P("M 610,600 q 10,-10 20,0 q 10,-10 20,0", "none", "#F5D3E3", 4);
    g += P("M 680,480 C 650,400 690,340 760,350 C 790,320 870,320 900,350 C 970,340 1000,400 980,480 Z", "#FFC2DC") + R(670, 450, 320, 96, "#FFC2DC", 40);
    g += P("M 700,420 C 730,380 780,390 790,420 M 870,420 C 880,390 930,380 960,420", "none", "#FF9EC4", 6);
    g += table("#F2C94C", "#F2C94C");
    g += P("M 712,546 L 718,496 L 730,496 L 736,546 Z", "#CFEFFF", OL, 4) + P("M 754,546 L 758,486 L 770,486 L 774,546 Z", "#CFEFFF", OL, 4) + P("M 716,508 L 732,508 M 756,498 L 772,498", "none", "#FFD34D", 6);
    return g + spark(970, 330, 12, "#FFF6C9");
  }

  // ---------- декор: цветок слева, полка/вывеска/фото на стене ----------
  function decor(l) {
    let g = "";
    // цветок в горшке у окна
    g += P("M 80,560 L 92,620 L 168,620 L 180,560 Z", l === 0 ? "#B0703C" : l >= 4 ? "#FFFFFF" : "#E8743B") + R(72, 548, 116, 18, l >= 4 ? "#F2C94C" : l === 0 ? "#9A5F31" : "#D9622B", 6);
    if (l === 0) g += P("M 130,548 L 120,470 L 96,440 M 120,470 L 150,430 M 130,520 L 160,500", "none", "#7A5A3C", 6) + P("M 84,566 L 100,600", "none", OL, 4);
    else if (l <= 2) {
      for (const [x, y, r] of [[96, 470, -30], [160, 460, 30], [128, 430, 0], [110, 506, -55], [150, 500, 55]]) g += E(x, y, 22, 40, "#3CC69B", OL, 5, `transform="rotate(${r} ${x} ${y})"`);
      g += P("M 130,548 L 128,440", "none", "#2F9A78", 5);
    } else {
      for (const [x, y, r] of [[96, 470, -30], [160, 460, 30], [128, 430, 0], [110, 506, -55], [150, 500, 55]]) g += E(x, y, 22, 40, "#3CC69B", OL, 5, `transform="rotate(${r} ${x} ${y})"`);
      const rc = l >= 5 ? "#E8364F" : "#FF8CC4";
      for (const [x, y] of [[104, 446], [150, 440], [128, 412], [120, 480], [160, 480]]) g += C(x, y, 14, rc, OL, 4) + P(`M ${x - 6},${y} q 6,-8 12,0`, "none", "#FFFFFF", 3);
    }
    // стена справа: календарь → полка → вывеска → фото
    if (l === 0) {
      g += R(840, 150, 110, 120, "#FFFFFF", 4, OL, 5) + R(840, 150, 110, 30, "#E84F5E", 4, OL, 5) + T(895, 245, "1998", 34, "#2E2530");
      g += P("M 1000,0 L 930,0 M 1000,0 L 1000,70 M 1000,0 L 940,60 M 980,0 Q 970,30 1000,40", "none", "#E9E6DC", 2.5);
    }
    if (l >= 2) {
      g += R(700, 222, 250, 16, l >= 4 ? "#F2C94C" : "#C08A55", 4, OL, 5) + P("M 720,238 L 735,258 M 930,238 L 915,258", "none", OL, 5);
      const B = [["#FF8CC4", 30, 56], ["#B79CF0", 26, 70], ["#7FDDB9", 34, 46], ["#FFD34D", 24, 64], ["#7CC6F2", 30, 52], ["#FF6F91", 26, 60]];
      let x = 712;
      for (const [c, w, h] of B) { g += R(x, 222 - h, w, h, c, 6, OL, 4) + R(x + w * 0.25, 214 - h, w * 0.5, 10, "#FFFFFF", 3, OL, 3); x += w + 10; }
    }
    if (l >= 3) {   // неоновая вывеска «Клава» на правой стене, над полкой
      const ng = id("ng");
      g += `<defs><filter id="${ng}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
      g += T(845, 120, "Клава", 54, "#FF5FA2", `filter="url(#${ng})" opacity="0.9" class="c2-neon"`) + T(845, 120, "Клава", 54, "#FFE3F0", `stroke="#FF5FA2" stroke-width="3" class="c2-neon"`);
    }
    if (l >= 4) {   // фото в рамках над диваном
      for (const [x, y, c] of [[716, 268, "#FFC2DC"], [808, 264, "#CFEFFF"]]) g += R(x, y, 76, 92, "#F2C94C", 6, OL, 5) + R(x + 9, y + 9, 58, 74, c, 3, OL, 3) + C(x + 38, y + 38, 15, "#FFD9C2", OL, 3) + P(`M ${x + 19},${y + 82} Q ${x + 38},${y + 54} ${x + 57},${y + 82}`, "#FF8CC4", OL, 3) + P(`M ${x + 21},${y + 34} Q ${x + 38},${y + 8} ${x + 55},${y + 34}`, "#FF8CC4", OL, 3);
    }
    if (l >= 5) {   // диско-шар в углу
      g += P("M 962,0 L 962,40", "none", OL, 4) + C(962, 68, 28, "#C9CED8", OL, 5);
      for (let i = -1; i <= 1; i++) g += P(`M 936,${68 + i * 13} L 988,${68 + i * 13}`, "none", "#FFFFFF", 2) + P(`M ${962 + i * 12},42 Q ${962 + i * 18},68 ${962 + i * 12},94`, "none", "#FFFFFF", 2);
      g += spark(928, 40, 9, "#FFFFFF") + spark(990, 108, 7, "#FFFFFF");
    }
    return g;
  }

  // весь салон: lv — уровни зон, kl — SVG Клавы (во весь рост), zh — SVG Жоры, vb — кусок картинки (для «было → стало»)
  function sceneSVG(lv, kl, zh, vb) {
    const L = (z) => Math.max(0, Math.min(5, (lv && lv[z]) | 0));
    let g = walls(L("walls")) + windowEl(L("walls"), L("decor")) + decor(L("decor")) + mirror(L("mirror")) + light(L("light")) + sofa(L("sofa")) + chair(L("chair"));
    if (kl) g += kl.replace("<svg ", '<svg x="482" y="150" width="168" height="422" ');
    if (zh) g += zh.replace("<svg ", `<svg x="${L("sofa") >= 2 ? 896 : 752}" y="${L("sofa") >= 2 ? 318 : 346}" width="84" height="113" `);
    if (L("light") === 0) g += `<rect x="0" y="0" width="1000" height="690" fill="#2E2530" opacity="0.18" class="c2-dim"/>`;   // тусклая лампочка — в салоне сумрачно
    return `<svg viewBox="${vb || "0 0 1000 690"}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  }
  // какой кусок салона показать в «было → стало» (4:3)
  const CROP = { walls: "0 0 1000 690", mirror: "170 0 440 330", chair: "150 150 480 360", light: "420 0 400 300", sofa: "560 300 440 330", decor: "0 0 1000 690" };

  // ---------- экран главы ----------
  let api = null, scr = null, full = false, timer = 0, lastSig = "";
  const $ = (i) => document.getElementById(i);
  const fmt = (n) => Math.round(n).toLocaleString("ru-RU");
  const clock = (ms) => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return h ? `${h} ч ${m} мин` : m ? `${m} мин ${ss} с` : `${ss} с`; };
  const minText = (m) => (m < 60 ? m + " мин" : Math.floor(m / 60) + " ч" + (m % 60 ? " " + (m % 60) + " мин" : ""));
  const starsTxt = (n) => "★".repeat(n) + "☆".repeat(5 - n);
  const zone = (z) => ZONES.find((x) => x.id === z);
  function screen() {
    if (scr) return scr;
    scr = document.createElement("div"); scr.className = "gs c2"; scr.hidden = true;
    document.body.appendChild(scr);
    scr.addEventListener("click", onClick);
    return scr;
  }
  function tgEnter() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (tg.isVersionAtLeast("7.7")) tg.disableVerticalSwipes(); } catch (e) { }
    try { if (tg.isVersionAtLeast("8.0") && /^(ios|android)$/.test(tg.platform) && !tg.isFullscreen) { tg.requestFullscreen(); full = true; } } catch (e) { }
    try { tg.BackButton.onClick(close); tg.BackButton.show(); } catch (e) { }
  }
  function tgLeave() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (tg.isVersionAtLeast("7.7")) tg.enableVerticalSwipes(); } catch (e) { }
    try { if (full && tg.isFullscreen) tg.exitFullscreen(); } catch (e) { }
    full = false;
    try { tg.BackButton.offClick(close); tg.BackButton.hide(); } catch (e) { }
  }
  function open() {
    const s = screen();
    if (s.hidden) {
      s.hidden = false; document.body.classList.add("gs-on"); tgEnter();
      s.classList.add("in"); setTimeout(() => s.classList.remove("in"), 400);
    }
    lastSig = ""; draw();
    clearInterval(timer); timer = setInterval(tick, 1000);
    if (!api.S().ch2.seen && !scr.querySelector(".c2-ov")) intro();
  }
  function close() {
    if (!scr || scr.hidden) return;
    clearInterval(timer);
    scr.hidden = true; scr.innerHTML = ""; document.body.classList.remove("gs-on");
    tgLeave();
    api.onClose();
  }
  const isOpen = () => !!scr && !scr.hidden;
  // окно поверх салона (знакомство, «точно?», «ремонт готов»); ask — вопрос, его убираем, если пришло событие
  function overlay(html, kind) {
    scr.querySelectorAll(".c2-ov.ask").forEach((x) => x.remove());   // старый вопрос больше не к месту
    const ov = document.createElement("div"); ov.className = "c2-ov " + (kind || "");
    ov.innerHTML = `<div class="c2-card">${html}</div>`;
    scr.appendChild(ov);
    return ov;
  }
  function intro() {
    overlay(`<div class="big-t">ГЛАВА 2</div><b class="c2-ttl">Салон Клавы</b>
      <div class="c2-pic">${sceneSVG({}, null, null)}</div>
      <p>Баба Зоя уходит на пенсию и отдаёт Клаве свой старый салон «Локон».</p>
      <p class="c2-say"><b>ЗОЯ:</b> Клавдия, он сейчас такой же, какой была ты: облезлый и унылый. Но ты-то знаешь, что с этим делать!</p>
      <p>Ремонтируй стены, зеркало, кресло, свет, диван и декор. Чем красивее салон, тем больше клиенток и ❤️ в час. За каждую звезду салона — 💎.</p>
      <button class="btn big" data-c2="introOk">За дело!</button>`, "intro");
  }
  // «было → стало» для зоны
  const pv = (lv, z, l) => `<div class="c2-pv-c">${sceneSVG(Object.assign({}, lv, { [z]: l }), null, null, CROP[z])}</div>`;
  function askUp(z) {
    const I = api.info(), S = api.S(), Z = zone(z), l = I.lv[z];
    if (!Z || l >= 5) return;
    if (I.job) { api.toast("Бригада одна — сначала закончим текущий ремонт"); return; }
    const cost = I.costs[l], poor = S.likes < cost;
    overlay(`<div class="big-t">РЕМОНТ</div><b class="c2-ttl">${Z.icon} ${Z.name} · ур.&nbsp;${l} → ${l + 1}</b>
      <div class="c2-pv">${pv(I.lv, z, l)}<div class="c2-pv-a">→</div>${pv(I.lv, z, l + 1)}</div>
      <p>${Z.st[l + 1]}</p>
      <div class="c2-price">Цена: <b>${fmt(cost)} ❤️</b> · ⏱ ${minText(I.mins[l])}<br>
        ${poor ? `У тебя ${fmt(S.likes)} ❤️ — не хватает <b>${fmt(cost - S.likes)} ❤️</b>` : `У тебя ${fmt(S.likes)} ❤️ → останется <b>${fmt(S.likes - cost)} ❤️</b>`}</div>
      ${poor ? `<div class="sub">❤️ — в мини-играх (вкладка «Игры») и от клиенток салона.</div><button class="btn big" data-c2="ovClose">Понятно</button>`
        : `<button class="btn big" data-c2="upGo" data-v="${z}">Начать ремонт</button><button class="btn link" data-c2="ovClose">Не сейчас</button>`}`, "ask");
  }
  function askRush() {
    const I = api.info(), S = api.S();
    if (!I.job) return;
    const Z = zone(I.job.z), cost = I.job.rush, poor = S.glitter < cost;
    overlay(`<div class="big-t">⚡ СЕЙЧАС</div><b class="c2-ttl">${Z.icon} ${Z.name} → ур.&nbsp;${I.job.to}</b>
      <p>Бригада закончит ремонт сразу, без ожидания. Осталось ждать: ${clock(I.job.left)}.</p>
      <div class="c2-price">Цена: <b>${cost} 💎</b><br>${poor ? `У тебя ${fmt(S.glitter)} 💎 — не хватает <b>${fmt(cost - S.glitter)} 💎</b>` : `У тебя ${fmt(S.glitter)} 💎 → останется <b>${fmt(S.glitter - cost)} 💎</b>`}</div>
      <button class="btn big gl" data-c2="rushGo">${poor ? "Пополнить блёстки" : `Закончить за ${cost} 💎`}</button>
      <button class="btn link" data-c2="ovClose">Не сейчас</button>`, "ask");
  }
  // карточки перерисовываем, только когда что-то поменялось; таймеры — каждую секунду
  function tick() {
    if (!isOpen()) return;
    api.tick();
    if (!isOpen()) return;
    const I = api.info();
    if (I.sig !== lastSig) { draw(); return; }
    const jt = $("c2JobT"); if (jt && I.job) jt.textContent = clock(I.job.left);
    const jr = $("c2Rush"); if (jr && I.job) jr.textContent = `⚡ Сейчас · ${I.job.rush} 💎`;
    const jp = $("c2JobP"); if (jp && I.job) jp.style.width = I.job.pct + "%";
    const b = $("c2Bank"); if (b) b.textContent = fmt(I.bank);
    const cb = $("c2Collect"); if (cb) cb.disabled = I.bank < 1;
    const bp = $("c2BankP"); if (bp) bp.style.width = Math.min(100, I.bank / I.cap * 100) + "%";
  }
  function draw() {
    const I = api.info(), S = api.S();
    lastSig = I.sig;
    const kl = window.KlavaArt ? window.KlavaArt.klavaSVG(api.opts({ full: true, mood: I.pct >= 100 ? "happy" : "normal" })) : "";
    const zh = api.zhora ? api.zhora() : "";
    let h = `<div class="gs-in c2-in">
      <div class="gs-top"><button class="gs-x" data-c2="close">✕ Закрыть</button><div class="c2-h">САЛОН КЛАВЫ</div>
        <div class="c2-pills"><span class="pill">❤️ ${fmt(S.likes)}</span><span class="pill">💎 ${fmt(S.glitter)}</span></div></div>
      <div class="c2-scroll">
      <div class="c2-stage">${sceneSVG(I.lv, kl, zh)}</div>
      <div class="c2-rate"><b>${starsTxt(I.stars)}</b><div class="c2-bar"><i style="width:${I.pct}%"></i></div><span>${I.pct}%</span></div>
      <div class="c2-inc">
        <div class="c2-inc-t"><b>👩‍🦰 Клиентки: +${fmt(I.rate)} ❤️ в час</b><div class="sub">Копится до ${I.capH} ч, потом ждёт тебя. Сейчас: <b id="c2Bank">${fmt(I.bank)}</b> ❤️</div>
          <div class="c2-bp"><i id="c2BankP" style="width:${Math.min(100, I.bank / I.cap * 100)}%"></i></div></div>
        <button class="btn ready" id="c2Collect" data-c2="collect"${I.bank < 1 ? " disabled" : ""}>Собрать</button></div>`;
    if (I.job) {
      const z = zone(I.job.z);
      h += `<div class="c2-job"><div class="c2-job-t">🛠 Ремонт: <b>${z.icon} ${z.name} → ур.&nbsp;${I.job.to}</b><div class="sub">${z.st[I.job.to]}</div>
          <div class="c2-jp"><i id="c2JobP" style="width:${I.job.pct}%"></i></div><div class="sub">Осталось <b id="c2JobT">${clock(I.job.left)}</b></div></div>
        <button class="btn gl" id="c2Rush" data-c2="rush">⚡ Сейчас · ${I.job.rush} 💎</button></div>`;
    }
    h += `<div class="c2-zones">`;
    for (const z of ZONES) {
      const l = I.lv[z.id], max = l >= 5, busy = I.job && I.job.z === z.id;
      const cost = I.costs[l], mins = I.mins[l];
      h += `<div class="c2-z${max ? " max" : ""}${busy ? " busy" : ""}"><div class="c2-zi">${z.icon}</div><b>${z.name}</b>
        <div class="c2-dots">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= l ? "on" : ""}"></i>`).join("")}</div>
        <div class="sub">${max ? z.st[5] : "Дальше: " + z.st[l + 1]}</div>
        ${max ? `<div class="c2-done">✨ Лучше не бывает</div>` : busy ? `<div class="c2-done">🛠 Идёт ремонт</div>`
          : `<button class="btn ready" data-c2="up" data-v="${z.id}"${I.job ? " disabled" : ""}>${fmt(cost)} ❤️ · ${minText(mins)}</button>`}</div>`;
    }
    h += `</div>`;
    h += `<div class="c2-note">${I.job ? "Бригада одна: пока идёт ремонт, другие зоны ждут. " : ""}${I.pct >= 100 ? "Салон мечты готов — клиентки идут толпой!" : `Каждые 6 уровней ремонта — звезда салона и подарок: следующий <b>${I.nextReward} 💎</b>.`}</div>`;
    h += `</div></div>`;
    const keep = scr.querySelector(".c2-scroll"), top = keep ? keep.scrollTop : 0, ovs = [...scr.querySelectorAll(".c2-ov")];
    scr.innerHTML = h;
    ovs.forEach((x) => scr.appendChild(x));
    const sc = scr.querySelector(".c2-scroll"); if (sc) sc.scrollTop = top;
  }
  function onClick(e) {
    const b = e.target.closest("[data-c2]"); if (!b || b.disabled) return;
    const a = b.dataset.c2, v = b.dataset.v, ov = b.closest(".c2-ov");
    if (a === "close") return close();
    if (a === "ovClose") { if (ov) ov.remove(); return; }
    if (a === "introOk") { if (ov) ov.remove(); api.seen(); return; }
    if (a === "collect") { const got = api.collect(); if (got > 0) { api.toast(`+${fmt(got)} ❤️ от клиенток`); api.haptic("success"); } draw(); return; }
    if (a === "up") return askUp(v);
    if (a === "upGo") { if (ov) ov.remove(); if (api.upgrade(v)) draw(); return; }
    if (a === "rush") return askRush();
    if (a === "rushGo") { if (ov) ov.remove(); if (api.rush() && isOpen()) draw(); return; }
  }
  // ремонт закончен — показать, что стало (вызывает game.js)
  function celebrate(ev) {
    if (!isOpen()) return;
    const z = zone(ev.z);
    draw();
    overlay(`<div class="big-t">${ev.star ? "САЛОН ПОЛУЧИЛ ★" + ev.star + "!" : "РЕМОНТ ГОТОВ!"}</div>
      <b class="c2-ttl">${z.icon} ${z.name} · ур.&nbsp;${ev.lv}</b>
      <div class="c2-pic">${sceneSVG(api.info().lv, null, null, CROP[ev.z])}</div><p>${z.st[ev.lv]}</p>
      ${ev.gift ? `<p class="c2-gift">Подарок за звезду: <b>+${ev.gift} 💎</b></p>` : ""}
      ${ev.final ? `<p><b>Салон мечты готов!</b> Стас пришёл на открытие и потерял дар речи. А клиентки записываются на месяц вперёд.</p>` : ""}
      <button class="btn big" data-c2="ovClose">Красота!</button>`, "done");
  }

  window.KlavaCh2 = { ZONES, sceneSVG, open, close, isOpen, celebrate, refresh: () => { if (isOpen()) draw(); }, init: (a) => { api = a; } };
})();

// Тело Клавы ниже шеи и одежда по фигуре (обновление 13.12).
// Пропорции — как у куклы с картинки автора: длинные ноги с бёдрами, коленями и икрами, талия, руки с кистями.
// Голова прежняя (лицо в 392, 455; подбородок y≈725; шея x 322…462). Всё, что ниже шеи, рисуется здесь.
// Левая половина задаётся точками (как видит зритель), правая — зеркально относительно x = 392.
// Одежда строится «выкройками» по тем же точкам (верх, рукава, штаны, юбки, обувь) — поэтому любая вещь садится по фигуре.
// Слои: тело и ноги → обувь и низ → юбка платья (part "low") → руки → верх платья/кофты и рукава (part "up").
(function () {
  const K = () => window.KlavaArt.h;
  const OL = "#3A2730", SKIN = "#FFD9C2", SKIN_D = "#F5BFA2";
  const f1 = (n) => (+n).toFixed(1);
  const FLOOR = 2864;                              // пол (низ подошвы обычной обуви)
  const VIEW_H = 3110, VIEW_FULL = "-110 -190 1004 " + VIEW_H;   // полный рост: от пучков на макушке до пола
  const MX = (x) => 784 - x;
  const shade = (c, a) => K().shade(c, a);

  const P = (d, fill, stroke, sw, extra) =>
    `<path d="${d}" fill="${fill || "none"}" stroke="${stroke === undefined ? OL : stroke}" stroke-width="${sw === undefined ? 9 : sw}" stroke-linecap="round" stroke-linejoin="round" ${extra || ""}/>`;
  const C = (x, y, r, fill, stroke, sw, extra) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${fill}" stroke="${stroke === undefined ? OL : stroke}" stroke-width="${sw === undefined ? 9 : sw}" ${extra || ""}/>`;
  const E = (x, y, rx, ry, fill, stroke, sw, extra) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke === undefined ? OL : stroke}" stroke-width="${sw === undefined ? 9 : sw}" ${extra || ""}/>`;
  const MIR = (s) => `<g transform="translate(784 0) scale(-1 1)">${s}</g>`;
  const twin = (s) => s + MIR(s);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp01 = (t) => Math.max(0, Math.min(1, t));

  // ---------------- контуры ----------------
  // гладкая линия по точкам (Catmull-Rom); точка с третьим элементом 1 — угол;
  // четвёртый элемент [tx, ty] — заданная касательная (ручка) в этой точке вместо вычисленной по соседям
  function pth(pts, closed) {
    const n = pts.length; if (n < 2) return "";
    const at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M ${f1(pts[0][0])},${f1(pts[0][1])}`;
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const p1 = at(i), p2 = at(i + 1), p0 = at(i - 1), p3 = at(i + 2);
      const a = p1[3] ? [p1[0] + p1[3][0], p1[1] + p1[3][1]] : p1[2] || (!closed && i === 0) ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const b = p2[3] ? [p2[0] - p2[3][0], p2[1] - p2[3][1]] : p2[2] || (!closed && i === segs - 1) ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${f1(a[0])},${f1(a[1])} ${f1(b[0])},${f1(b[1])} ${f1(p2[0])},${f1(p2[1])}`;
    }
    return closed ? d + " Z" : d;
  }
  // открытая линия по точкам (как pth), но с заданными ручками концов: h0 — ручка первой точки, h1 — последней
  // (векторы по ходу линии). Так линия продолжает соседний контур без излома — касательные совпадают.
  function pthH(pts, h0, h1) {
    const n = pts.length; if (n < 2) return "";
    const at = (i) => pts[Math.max(0, Math.min(n - 1, i))];
    let d = `M ${f1(pts[0][0])},${f1(pts[0][1])}`;
    for (let i = 0; i < n - 1; i++) {
      const p1 = at(i), p2 = at(i + 1), p0 = at(i - 1), p3 = at(i + 2);
      const a = i === 0 ? (h0 ? [p1[0] + h0[0], p1[1] + h0[1]] : p1) : p1[3] ? [p1[0] + p1[3][0], p1[1] + p1[3][1]] : p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const b = i === n - 2 ? (h1 ? [p2[0] - h1[0], p2[1] - h1[1]] : p2) : p2[3] ? [p2[0] - p2[3][0], p2[1] - p2[3][1]] : p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${f1(a[0])},${f1(a[1])} ${f1(b[0])},${f1(b[1])} ${f1(p2[0])},${f1(p2[1])}`;
    }
    return d;
  }
  // вектор направления v длиной len
  const vlen = (v, len) => { const m = Math.hypot(v[0], v[1]) || 1; return [v[0] / m * len, v[1] / m * len]; };
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  // левая половина от верха посередине до низа посередине → замкнутая симметричная фигура
  function sym(left) {
    const right = left.slice(1, -1).reverse().map(([x, y, c, t]) => (t ? [MX(x), y, c, [t[0], -t[1]]] : [MX(x), y, c]));
    return pth(left.concat(right), true);
  }
  // открытая линия слева направо по левой половине (от края к середине) — для вырезов, подолов, швов
  function symLine(left) {
    const pts = left.map(([x, y]) => [x, y]);
    return pth(pts.concat(pts.slice(0, -1).reverse().map(([x, y]) => [MX(x), y])), false);
  }
  // x на высоте y по списку точек (y по возрастанию)
  function lerpX(list, y) {
    if (y <= list[0][1]) return list[0][0];
    for (let i = 1; i < list.length; i++) if (y <= list[i][1]) { const a = list[i - 1], b = list[i], t = (y - a[1]) / ((b[1] - a[1]) || 1); return a[0] + (b[0] - a[0]) * t; }
    return list[list.length - 1][0];
  }

  // ---------------- фигура ----------------
  // торс (левый край): шея → плечо → подмышка → грудь → талия → бёдра
  const T_L = [[322, 828], [308, 852], [280, 868], [250, 879], [229, 893], [219, 920], [224, 956], [236, 992], [237, 1050], [243, 1122],
    [256, 1192], [265, 1252], [261, 1314], [246, 1382], [229, 1452], [222, 1532]];
  // нога: наружный край (бедро → колено → икра → щиколотка) и внутренний (от щиколотки вверх к паху)
  const LEG_O = [[223, 1642], [230, 1782], [240, 1932], [249, 2062], [251, 2140], [244, 2236], [242, 2320], [250, 2430], [266, 2550], [280, 2640], [285, 2700]];
  const LEG_I = [[352, 2700], [354, 2600], [359, 2470], [364, 2350], [362, 2260], [353, 2170], [350, 2084], [355, 1982], [364, 1852], [374, 1732], [383, 1652], [392, 1616]];
  const SIDE = T_L.filter((p) => p[1] >= 992).concat(LEG_O);
  const INNER = LEG_I.slice().reverse();
  const bodyX = (y) => lerpX(SIDE, y), innerX = (y) => lerpX(INNER, y);
  const CROTCH = 1616, WAIST = 1252, HIP = 1452, KNEE = 2100, ANKLE = 2660;
  // рука (левая): от плеча вниз к запястью — наружный край; от запястья к подмышке — внутренний
  const ARM_O = [[250, 879], [229, 893], [211, 906], [198, 926], [190, 956], [184, 1000], [174, 1100], [164, 1200], [156, 1250], [145, 1320], [130, 1430], [116, 1528]];
  const ARM_I = [[247, 964], [239, 1004], [225, 1074], [209, 1160], [195, 1250], [184, 1330], [169, 1430], [154, 1528]];
  // плечо: рука отходит от тела в (229, 893). Касательная тела там — как у руки (по ARM_O), а контур руки повторяет
  // отрезок тела (250, 879)–(229, 893) точно — на плече одна линия без ступенек и двойного контура
  const SH_T = [(ARM_O[2][0] - ARM_O[0][0]) / 6, (ARM_O[2][1] - ARM_O[0][1]) / 6];
  const T_SH = T_L.map((p) => (p[0] === ARM_O[1][0] && p[1] === ARM_O[1][1] ? [p[0], p[1], 0, SH_T] : p));
  // фигура целиком (без рук и ступней): шея прячется под лицом. Низ шеи (322, 828) — угол: прямая шея переходит в линию плеча
  // без «крючка» (гладкая кривая через эту точку загибалась вниз под шеей)
  const NECK = [[392, 600, 1], [322, 600, 1], [322, 828, 1]];
  const BODY_D = sym(NECK.concat(T_SH.slice(1), LEG_O.slice(0, -1), [[285, 2700, 1], [352, 2700, 1]], LEG_I.slice(1, -1), [[392, CROTCH, 1]]));
  // касательные ноги у щиколотки — как у BODY_D: наружный край вниз к (285, 2700), внутренний вверх от (352, 2700)
  const ANK_O = [285 - (LEG_O[9][0] + (285 - LEG_O[8][0]) / 6), 2700 - (LEG_O[9][1] + (2700 - LEG_O[8][1]) / 6)];
  const ANK_I = [LEG_I[1][0] - (LEG_I[2][0] - 352) / 6 - 352, LEG_I[1][1] - (LEG_I[2][1] - 2700) / 6 - 2700];
  // заплатка кожей на нижний край ноги (между внутренними краями боковых линий): дальше ногу продолжает ступня footL
  const ANKLE_PATCH = "M 289.3,2695 L 347.5,2695 L 347.5,2700 L 347.5,2712 L 289.5,2712 L 289.5,2700 Z";
  // торс без ног (миниатюры, Клава по пояс)
  const TORSO_D = sym(NECK.concat(T_SH.slice(1), [[226, 1600, 1], [392, 1600, 1]]));

  const armO = (y) => lerpX(ARM_O, y), armI = (y) => lerpX(ARM_I, y);
  const WRIST = 1528, ELBOW = 1250;
  // кисть: пальцы вниз, большой палец к телу
  const HAND = [[108, 1560], [102, 1600], [104, 1640], [112, 1672], [126, 1689], [141, 1685], [149, 1665], [151, 1642], [159, 1634], [166, 1613], [167, 1587], [162, 1560]];
  const HAND_TIP = [126, 1689];
  // ручка тела в (250, 879) — для точной копии отрезка плеча
  const SH_H0 = [(ARM_O[1][0] - T_L[2][0]) / 6, (ARM_O[1][1] - T_L[2][1]) / 6];
  function armSkinL() {
    const line = pthH(ARM_O.concat(HAND, ARM_I.slice().reverse()), SH_H0);
    // заливка — тот же контур, замкнутый внутри плеча (под кожей тела не видно), чтобы край заливки совпадал с линией
    return P(line + " L 262,930 L 256,890 Z", SKIN, "none", 0) + P(line, "none") + P("M 151,1642 Q 147,1622 153,1606", "none", SKIN_D, 4.5) + P("M 121,1652 L 124,1682 M 135,1655 L 137,1684", "none", SKIN_D, 4);
  }
  const armsSkin = () => twin(armSkinL());

  // ---------------- рукава ----------------
  // рукав левой руки до высоты end. e0 — свобода у плеча, e1 — у края; puff — пышность фонарика;
  // cuff — манжета (цвет), cuffH — её высота, gather — резинка (цвет линии), seam — шов у плеча (цвет)
  // Рукав пришит к верху: контур начинается на линии плеча верха (topD запоминает её в topSh), повторяет её до точки J
  // и уходит вниз с той же касательной — на плече нет «шишек» и второй линии. J — угол плеча верха SP, а у спущенного
  // плеча (худи оверсайз, свитер с горлом) — низ проймы P1.
  // Без плеча у верха (корсаж, открытые плечи) рукав лежит на голом плече и обведён целиком.
  function sleeveL(c, s) {
    const end = s.end, e0 = s.e0 == null ? 8 : s.e0, e1 = s.e1 == null ? e0 : s.e1, puff = s.puff || 0;
    const e = (y) => { const t = clamp01((y - 900) / (end - 900)); return lerp(e0, e1, t) + puff * Math.sin(Math.PI * Math.min(1, t * 1.04)); };
    const yo = ARM_O.slice(3).map((p) => p[1]).filter((y) => y < end - 24), yi = ARM_I.map((p) => p[1]).filter((y) => y < end - 24);
    const o = [[armO(906) - e(906) * 0.7, 906]].concat(yo.map((y) => [armO(y) - e(y), y]), [[armO(end) - e(end), end, 1]]);
    const i = [[armI(end) + e(end), end, 1]].concat(yi.slice().reverse().map((y) => [armI(y) + e(y) * 0.8, y]));
    let fill, line;
    if (topSh) {
      // контур начинается на плече верха (A → угол SP, точно как у верха) и уходит вниз с касательной верха в точке ухода J
      const [p0, A, SP, P1] = topSh, ah = armhole(topSh);
      let d = pthH([A, SP], [(SP[0] - p0[0]) / 6, (SP[1] - p0[1]) / 6], [ah[1][0] - SP[0], ah[1][1] - SP[1]]), J, tJ, rest, k = 1;
      if (o[1][0] < P1[0] - 4) {   // рукав шире верха: уходит вниз прямо от угла плеча SP одной дугой
        const X = bzToY(ah, o[0][1])[2];   // пройма на высоте верхней точки рукава
        J = SP; tJ = [ah[1][0] - SP[0], ah[1][1] - SP[1]];
        // верхняя точка рукава заметно снаружи проймы (пышный рукав) — дуга идёт через неё; почти на пройме — без неё (иначе волна);
        // внутри проймы (шуба шире рукава у плеча) — ручка длиннее, чтобы дуга не заходила внутрь линии верха
        rest = o.slice(o[0][0] < X[0] - 3 ? 0 : 1);
        if (o[0][0] > X[0]) k = 1.5;
      } else {   // спущенное плечо, широкое как рукав: вся пройма до P1, дальше рукав
        d += ` C ${ah.slice(1).map((p) => `${f1(p[0])},${f1(p[1])}`).join(" ")}`;
        J = P1; tJ = [P1[0] - ah[2][0], P1[1] - ah[2][1]]; rest = o.filter((p) => p[1] > P1[1] + 40);
      }
      rest = rest.concat(i);
      line = d + pthH([J].concat(rest), vlen(tJ, dist(J, rest[0]) / 3 * k)).replace(/^M [^C]+/, " ");
      // заливка замыкается у подмышки, левее x ≈ 250: воротники и узоры верха у плеча не перекрываются
      fill = line + ` L 248,940 L 247,900 L ${f1(A[0])},${f1(A[1])} Z`;
    } else {
      // верх без плеч (корсаж, открытые плечи): рукав-фонарик лежит на голом плече — его верх идёт по линии плеча тела
      // от (250, 879), внутренний край приходит туда же углом; рукав обведён целиком
      const S = ARM_O[0], Q = ARM_O[1];
      fill = line = pthH([S, Q], SH_H0, SH_T) + pthH([Q].concat(o, i, [[266, 934], S]), vlen(SH_T, dist(Q, o[0]) / 3)).replace(/^M [^C]+/, " ") + " Z";
    }
    let g = P(fill, c, "none", 0) + P(line, "none");
    if (s.cuff) {   // манжета: полоска у края рукава
      const h = s.cuffH || 44, y0 = end - h;
      g += P(pth([[armO(y0) - e(y0) + 1, y0, 1], [armO(end) - e(end) + 1, end, 1], [armI(end) + e(end) - 1, end, 1], [armI(y0) + e(y0) - 1, y0, 1]], true), s.cuff, OL, 7);
    }
    if (s.gather) g += P(`M ${f1(armO(end - 20) - e(end - 20) + 6)},${end - 20} Q ${f1((armO(end - 20) + armI(end - 20)) / 2)},${end - 10} ${f1(armI(end - 20) + e(end - 20) - 6)},${end - 20}`, "none", s.gather, 6);
    if (s.seam) g += P(`M 236,886 Q ${f1(armO(930) - e0 + 14)},930 ${f1(armI(968) + 4)},968`, "none", s.seam, 6);
    return g;
  }
  const sleeves = (c, s) => twin(sleeveL(c, s));
  // готовые рукава
  const SL = {
    cap: { end: 1000, e0: 8, e1: 12 },
    short: { end: 1100, e0: 9, e1: 14 },
    puff: { end: 1080, e0: 10, e1: 12, puff: 28 },
    elbow: { end: 1290, e0: 8, e1: 12 },
    long: { end: 1522, e0: 7, e1: 9 },
    loose: { end: 1524, e0: 14, e1: 24 },          // оверсайз: свободный, книзу шире
    bell: { end: 1470, e0: 8, e1: 56 },
  };
  const sl = (k, extra) => Object.assign({}, SL[k], extra || {});

  // ---------------- верх (торс) ----------------
  // вырез: точки от середины к углу у шеи (левая половина)
  const NECKS = {
    crew: [[392, 882], [356, 873], [333, 857], [323, 840, 1]],
    high: [[392, 866], [354, 860], [332, 846], [323, 832, 1]],
    turtle: [[392, 744], [323, 744, 1]],
    v: [[392, 1004, 1], [364, 940], [336, 872], [323, 840, 1]],
    deepv: [[392, 1080, 1], [360, 980], [334, 880], [323, 840, 1]],
    scoop: [[392, 958], [350, 946], [319, 912], [306, 862, 1]],
    square: [[392, 962, 1], [306, 962, 1], [298, 866, 1]],
    boat: [[392, 892], [330, 886], [280, 868, 1]],
    back: [[392, 850], [346, 846], [323, 836, 1]],
  };
  // без плеч (корсет, бандо, бретели): край по груди, от середины к боку
  const BUSTS = {
    straight: [[392, 990], [330, 986], [266, 988], [238, 1000, 1]],
    sweet: [[392, 1004, 1], [372, 984], [334, 970], [284, 976], [240, 998, 1]],
    cami: [[392, 1000], [352, 980], [304, 962], [276, 962], [242, 994, 1]],
    offsh: [[392, 966], [320, 962], [262, 958], [222, 962, 1]],   // открытые плечи: край прячется под резинкой
  };
  // боковой шов: e — свобода, fit — 0 по фигуре (с талией) … 1 прямо от подмышки; flare — расклёшенность к низу
  function sideX(y, o) {
    const e = o.e == null ? 10 : o.e, fit = o.fit == null ? 0.5 : o.fit, len = o.len;
    const tight = bodyX(y) - e;
    const loose = Math.min(bodyX(996) - e - (y - 996) * 0.03, tight);
    const t = Math.max(0, (y - 996) / Math.max(1, len - 996));
    return lerp(tight, loose, fit) - (o.flare || 0) * t * t;
  }
  // линия плеча последнего верха с плечами (для рукавов): [до плеча, (252, 874), угол плеча, низ проймы, ниже]; null — без плеч
  let topSh = null;
  const topReset = () => { topSh = null; };   // перед каждой вещью — чтобы рукав не взял плечо чужого верха
  // пройма верха — кривая SP → P1 (как её строит pth): [SP, c1, c2, P1]
  const armhole = ([, A, SP, P1, P2]) => [SP, [SP[0] + (P1[0] - A[0]) / 6, SP[1] + (P1[1] - A[1]) / 6], [P1[0] - (P2[0] - SP[0]) / 6, P1[1] - (P2[1] - SP[1]) / 6], P1];
  // кривая [p0, p1, p2, p3] до высоты y (p0 выше): ручки и конец её левой части [q1, q2, X] (де Кастельжо); X — точка на высоте y
  function bzToY([p0, p1, p2, p3], y) {
    const at = (t) => {
      const L = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], a = L(p0, p1), b = L(p1, p2), c = L(p2, p3), ab = L(a, b);
      return [a, ab, L(ab, L(b, c))];
    };
    let lo = 0, hi = 1;
    for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (at(m)[2][1] < y) lo = m; else hi = m; }
    return at(lo);
  }
  // верх целиком (замкнутая фигура). o: { neck, e, fit, flare, len, hem — выгиб низа, bare — майка, strap — ширина лямки, sh — шире в плечах }
  function topD(o) {
    let L;
    const e = o.e == null ? 10 : o.e;
    topSh = null;
    if (BUSTS[o.neck]) L = BUSTS[o.neck].map((p) => p.slice());
    else {
      L = (NECKS[o.back ? "back" : o.neck] || NECKS.crew).map((p) => p.slice());
      const c = L[L.length - 1];
      if (o.bare) {   // майка: лямка и пройма
        const w = o.strap || 38;
        L.push([c[0] - w, c[1] + 10, 1], [c[0] - w - 6, c[1] + 58], [250 - e * 0.4, 958], [238 - e, 1000, 1]);
      } else {
        const sh = o.sh || 0;
        if (c[0] > 300) L.push([306, 849], [282, 863]);
        L.push([252, 874], [228 - e * 0.5 - sh, 888], [210 - e - sh, 924], [224 - e - sh * 0.5, 986]);
        topSh = L.slice(-5).map((p) => [p[0], p[1]]);
      }
    }
    const ys = [1052, 1122, 1192, 1252, 1314, 1382, 1452, 1532, 1642, 1782, 1932, 2062].filter((y) => y < o.len - 30);
    for (const y of ys) L.push([sideX(y, o), y]);
    const hx = sideX(o.len, o);
    L.push([hx, o.len, 1], [392, o.len + (o.hem == null ? 8 : o.hem)]);
    return sym(L);
  }
  // линия выреза слева направо (обводка воротника)
  function neckLine(k) {
    const L = NECKS[k] || NECKS.crew;
    return symLine(L.slice().reverse());
  }
  // подол-резинка (свитшот, худи): полоса у низа
  function hemBand(o, h, c) {
    const y0 = o.len - h, a = sideX(y0, o), b = sideX(o.len, o), hm = o.hem == null ? 8 : o.hem;
    return P(sym([[392, y0 + hm * 0.7], [a + 1, y0, 1], [b + 1, o.len, 1], [392, o.len + hm]]), c, OL, 7);
  }
  // бретель (левая) от груди к плечу
  const strapL = (c, x0, y0, x1, y1, w) => P(`M ${x0},${y0} L ${x1},${y1}`, "none", OL, (w || 7) + 8) + P(`M ${x0},${y0} L ${x1},${y1}`, "none", c, w || 7);
  const straps = (c, x0, y0, x1, y1, w) => twin(strapL(c, x0, y0, x1, y1, w));
  // волан: фестоны по прямой от (x0, y0) до (x1, y1); a — глубина, n — число, curve — прогиб всей линии
  function ruffle(x0, y0, x1, y1, a, n, curve) {
    let d = `M ${f1(x0)},${f1(y0)}`;
    const cy = (t) => (curve || 0) * Math.sin(Math.PI * t);
    for (let i = 1; i <= n; i++) {
      const t0 = (i - 0.5) / n, t1 = i / n;
      d += ` Q ${f1(lerp(x0, x1, t0))},${f1(lerp(y0, y1, t0) + cy(t0) + a)} ${f1(lerp(x0, x1, t1))},${f1(lerp(y0, y1, t1) + cy(t1))}`;
    }
    return d;
  }

  // ---------------- низ: штаны и юбки ----------------
  // штаны: rise — пояс, len — низ штанин. ob/ib — запас снаружи/внутри на высотах [бедро, середина бедра, колено, низ]
  const offAt = (arr, y, len) => {
    const KY = [HIP, 1782, KNEE, Math.max(len, KNEE + 10)];
    if (y <= KY[0]) return arr[0];
    for (let i = 1; i < 4; i++) if (y <= KY[i]) return lerp(arr[i - 1], arr[i], (y - KY[i - 1]) / ((KY[i] - KY[i - 1]) || 1));
    return arr[3];
  };
  function pantsD(o) {
    const rise = o.rise || 1290, len = o.len, ob = o.ob || [8, 10, 12, 14], ib = o.ib || [6, 8, 10, 12];
    const oy = [rise + 60, HIP, 1560, 1700, 1850, 2000, KNEE, 2250, 2450, 2600, 2760].filter((y) => y > rise + 30 && y < len - 30);
    const iy = [2760, 2600, 2450, 2250, KNEE, 1900, 1760, 1690].filter((y) => y < len - 30 && y > CROTCH + 50);
    const out = (y) => bodyX(Math.min(y, 2690)) - offAt(ob, y, len), inn = (y) => Math.min(388, innerX(Math.min(y, 2690)) + offAt(ib, y, len));
    const L = [[392, rise + (o.dip || 0)], [bodyX(rise) - (o.we == null ? 3 : o.we), rise, 1]];
    for (const y of oy) L.push([out(y), y]);
    L.push([out(len) - (o.hemOut || 0), len, 1], [inn(len) + (o.hemIn || 0), len + (o.hemDip || 0), 1]);
    for (const y of iy) L.push([inn(y), y]);
    L.push([392, CROTCH + (o.cr == null ? 16 : o.cr), 1]);
    return sym(L);
  }
  // штанина (левая): [наружный x, внутренний x] на высоте y — для отворотов, манжет, швов
  const pantX = (o, y) => {
    const ob = o.ob || [8, 10, 12, 14], ib = o.ib || [6, 8, 10, 12];
    return [bodyX(Math.min(y, 2690)) - offAt(ob, y, o.len), Math.min(388, innerX(Math.min(y, 2690)) + offAt(ib, y, o.len))];
  };
  // юбка: rise — пояс, len — подол, hip — свобода на бёдрах, hem — полуширина подола (от середины), shape: "a" | "pencil" | "flare"
  function skirtD(o) {
    const rise = o.rise || 1272, len = o.len, hip = o.hip == null ? 10 : o.hip;
    const L = [[392, rise + (o.dip || 0)], [bodyX(rise) - 3, rise, 1]];
    const hx = 392 - (o.hem || 200), hy = Math.max(HIP, rise + 110);
    if (o.shape === "pencil") {   // по фигуре: идёт вдоль ног, подол чуть шире колен
      L.push([bodyX(hy) - hip, hy]);
      for (const y of [1600, 1800, 2000, 2200, 2400].filter((y) => y < len - 40)) L.push([bodyX(y) - hip, y]);
      L.push([bodyX(len) - hip, len, 1], [392, len + (o.curve == null ? 10 : o.curve)]);
      return sym(L);
    } else if (o.shape === "flare") {   // солнце-клёш: сразу от пояса широко
      L.push([lerp(bodyX(rise) - 3, hx, 0.42), rise + (len - rise) * 0.3]);
    } else if (hy < len - 60) {
      L.push([bodyX(hy) - hip, hy]);
    }
    L.push([hx, len, 1], [392, len + (o.curve == null ? 16 : o.curve)]);
    return sym(L);
  }
  // точки подола юбки: x края слева, y края, y середины
  const hemOf = (o) => [392 - (o.hem || 200), o.len, o.len + (o.curve == null ? 16 : o.curve)];
  // линия подола (для оборок): дуга от левого края к правому, dy — выше/ниже
  const hemArc = (o, dy, inset) => { const [x, y, ym] = hemOf(o), xi = x + (inset || 0); return `M ${f1(xi)},${f1(y + (dy || 0))} Q 392,${f1(2 * ym - y + (dy || 0))} ${f1(MX(xi))},${f1(y + (dy || 0))}`; };
  // пояс по талии (полоса), y — верх, h — высота
  function waistband(y, h, c, e) {
    const a = bodyX(y) - (e || 3), b = bodyX(y + h) - (e || 3);
    return P(sym([[392, y], [a, y, 1], [b, y + h, 1], [392, y + h]]), c, OL, 7);
  }

  // ---------------- обувь (левая; правая — зеркально) ----------------
  // ступня под обувью: "flat" (кеды, балетки) или "heel" (на каблуке: подъём выше, носок вниз).
  // Ступня продолжает ногу: контур открыт сверху и выходит из боковых линий ноги (285 и 352 на y 2700) с теми же касательными,
  // поэтому поперёк щиколотки линии нет. Нижний край ноги прячет skin(…, true), заливка ступни начинается с y 2705 —
  // подол леггинсов и колготок (y 2700) остаётся целым. Над клёшем (ступня поверх штанины) контур замкнут: линия отделяет кожу от ткани.
  const FOOT = {
    heel: [[285, 2700], [282, 2780], [274, 2826], [290, 2846], [324, 2846], [342, 2822], [350, 2760], [352, 2700]],
    flat: [[285, 2700], [272, 2786], [262, 2828], [276, 2852], [316, 2858], [354, 2852], [366, 2830], [362, 2770], [352, 2700]],
  };
  let ankleCover = false;
  const setAnkleCover = (v) => { ankleCover = !!v; };   // klavaSVG включает на время рисования обуви поверх клёша
  let footCol = "";
  const setFoot = (c) => { footCol = c || ""; };   // чулки «Сияния»: ступня в подъёме туфли — цвета чулка, а не голая (klavaSVG включает на время обуви)
  function footL(kind, col) {
    const c = col || footCol || SKIN, pts = FOOT[kind === "heel" ? "heel" : "flat"], n = pts.length;
    const d = pthH(pts, vlen(ANK_O, dist(pts[0], pts[1]) / 3), vlen(ANK_I, dist(pts[n - 2], pts[n - 1]) / 3));
    if (ankleCover) return P(d + " Z", c);
    return P(d + " L 351.9,2705 L 285.3,2705 Z", c, "none", 0) + P(d, "none");
  }
  // кеды/кроссовки: верх c, подошва sole, шнурки lace; o.hi — высокие, o.chunky — толстая подошва, o.stripe — полоска
  function sneakerL(c, sole, lace, o) {
    o = o || {};
    const top = o.hi ? 2590 : 2690, sb = o.chunky ? 2800 : 2822, bot = o.chunky ? FLOOR + 10 : FLOOR;
    const sh = (a) => K().shade(c, a);
    let g = P(pth([[276, top, 1], [274, top + 50], [262, 2758], [242, sb], [388, sb, 1], [378, 2758], [366, top + 50], [362, top, 1]], true), c);
    g += P(pth([[236, sb - 4, 1], [234, bot - 12], [250, bot, 1], [376, bot, 1], [390, bot - 12], [389, sb - 4, 1]], true), sole || "#FFFFFF");
    if (o.chunky) g += P(`M 240,${sb + 26} L 386,${sb + 26}`, "none", K().shade(sole || "#FFFFFF", -0.16), 5);
    g += P(`M 288,${top + 12} Q 319,${top + 30} 350,${top + 12}`, "none", sh(-0.22), 6);
    const ls = o.hi ? [2640, 2680, 2720, 2760] : [2726, 2758];
    for (const y of ls) g += P(`M 298,${y} L 340,${y - 5}`, "none", lace || OL, 5);
    g += P(`M 256,${sb - 26} Q 316,${sb - 8} 376,${sb - 26}`, "none", sh(-0.12), 5);
    if (o.stripe) g += P("M 266,2784 Q 296,2764 328,2736", "none", o.stripe, 7);
    return g;
  }
  // туфля на каблуке: c — цвет, deco — украшение поверх; видна стопа в подъёме; o.strap — ремешок на щиколотке
  function heelL(c, deco, o) {
    o = o || {};
    let g = P("M 348,2806 L 358,2886", "none", OL, 17) + P("M 348,2806 L 358,2886", "none", K().shade(c, -0.25), 8);   // каблук
    g += footL("heel", o.foot);
    g += P(pth([[262, 2774, 1], [290, 2792], [324, 2788], [354, 2772, 1], [358, 2814], [346, 2856], [314, 2874], [284, 2872], [262, 2852], [255, 2812]], true), c);
    if (o.strap) g += P("M 286,2700 Q 320,2716 352,2700", "none", OL, 15) + P("M 286,2700 Q 320,2716 352,2700", "none", c, 8);
    return g + (deco || "");
  }
  // тапки-зайцы («чучело»): между ушками видна кожа щиколотки (края — под ушками и мордочкой, без контура)
  function bunnyL() {
    const W = "#FFFFFF";
    return P("M 289.7,2698 L 299,2745 L 339.5,2745 L 346.2,2698 Z", SKIN, "none", 0) + E(288, 2690, 15, 46, W, OL, 7, 'transform="rotate(-12 288 2690)"') + E(288, 2692, 6, 30, "#FFB3C7", "none", 0, 'transform="rotate(-12 288 2690)"')
      + E(348, 2688, 15, 46, W, OL, 7, 'transform="rotate(10 348 2688)"') + E(348, 2690, 6, 30, "#FFB3C7", "none", 0, 'transform="rotate(10 348 2688)"')
      + P(pth([[250, 2836], [262, 2758], [318, 2732], [376, 2758], [388, 2836], [318, 2870]], true), W, OL, 8)
      + C(292, 2792, 6.5, OL, "none", 0) + C(346, 2792, 6.5, OL, "none", 0) + E(319, 2808, 9, 7, "#FF8FB3", "none", 0);
  }
  // носок/гольф до высоты top (левый): c — цвет; o.rib — резинка сверху, o.bow — бантик (цвет);
  // o.foot — носок переходит в ступню (туфли с открытым подъёмом): без поперечной линии на подъёме
  function sockL(c, top, o) {
    o = o || {};
    const a = bodyX(top) - (o.e || 3), b = Math.min(388, innerX(top) + (o.e || 3));
    const low = o.foot ? [[355, 2700], [365, 2770], [369, 2830], [357, 2855], [316, 2861], [273, 2855], [259, 2828], [269, 2786], [282, 2700]] : [[356, 2770, 1], [282, 2770, 1]];
    const pIn = [innerX(2600) + 3, 2600], pOut = [bodyX(2600) - 3, 2600];
    // гольф до ступни: голень та же, что у гольфа до щиколотки (касательные на 2600 — как при низе (356|282, 2770))
    if (o.foot) { pIn.push(0, [(356 - b) / 6, (2770 - top) / 6]); pOut.push(0, [(a - 282) / 6, (top - 2770) / 6]); }
    let g = P(pth([[a, top, 1], [b, top, 1], pIn].concat(low, [pOut]), true), c);
    if (o.rib !== false) g += P(`M ${f1(a + 2)},${top + 22} L ${f1(b - 2)},${top + 22}`, "none", K().shade(c, -0.12), 6);
    if (o.bow) g += bowAt((a + b) / 2 - 18, top + 8, 0.6, o.bow);
    return g;
  }
  // гетры гармошкой от top до низа голени (левая)
  function warmerL(c, top) {
    const ys = [top, top + 60, top + 120, top + 180, top + 240, 2770];
    const pts = ys.map((y, i) => [bodyX(Math.min(y, 2690)) - 16 - (i % 2) * 8, y]);
    const ins = ys.slice().reverse().map((y, i) => [Math.min(390, innerX(Math.min(y, 2690)) + 14 + ((ys.length - 1 - i) % 2) * 8), y]);
    let g = P(pth(pts.concat(ins), true), c);
    for (let i = 1; i < ys.length - 1; i++) g += P(`M ${f1(bodyX(ys[i]) - 10)},${ys[i] + 4} Q 320,${ys[i] + 22} ${f1(Math.min(388, innerX(ys[i]) + 8))},${ys[i] + 4}`, "none", K().shade(c, -0.14), 5);
    return g;
  }
  // бантик: x, y — центр, s — масштаб
  function bowAt(x, y, s, c) {
    const t = `translate(${f1(x)} ${f1(y)}) scale(${s})`;
    return `<g transform="${t}">` + P("M 0,0 C -26,-26 -46,-4 -40,10 C -34,24 -12,14 0,4 Z", c, OL, 6) + P("M 0,0 C 26,-26 46,-4 40,10 C 34,24 12,14 0,4 Z", c, OL, 6)
      + P("M -4,6 L -16,34 M 4,6 L 16,34", "none", OL, 10) + P("M -4,6 L -16,34 M 4,6 L 16,34", "none", c, 5) + C(0, 2, 8, c, OL, 5) + `</g>`;
  }

  // подошва (левая) от sb до низа bot
  const soleL = (c, sb, bot) => P(pth([[236, sb - 4, 1], [234, bot - 12], [250, bot, 1], [376, bot, 1], [390, bot - 12], [389, sb - 4, 1]], true), c);
  // сапог/ботинок (левый) от высоты top: o.e — свобода голенища, o.chunky — толстая подошва, o.sole — цвет подошвы, o.heel — каблучок сзади
  function bootL(c, top, o) {
    o = o || {};
    const e = o.e == null ? 8 : o.e, sb = o.chunky ? 2800 : 2824, bot = o.chunky ? FLOOR + 10 : FLOOR;
    const ys = [1800, 1950, 2100, 2250, 2400, 2530].filter((y) => y > top + 50);
    const L = [[bodyX(top) - e, top, 1]].concat(ys.map((y) => [bodyX(y) - e, y]), [[bodyX(2620) - e + 4, 2620], [262, 2746], [244, sb]]);
    const R = [[388, sb, 1], [376, 2746], [Math.min(389, innerX(2620) + e - 2), 2620]].concat(ys.slice().reverse().map((y) => [Math.min(389, innerX(y) + e), y]), [[Math.min(389, innerX(top) + e), top, 1]]);
    let g = "";
    if (o.heel) g += P("M 352,2800 L 360,2884", "none", OL, 24) + P("M 352,2800 L 360,2884", "none", K().shade(c, -0.3), 14);
    g += P(pth(L.concat(R), true), c);
    g += soleL(o.sole || K().shade(c, -0.28), sb, o.heel ? FLOOR - 16 : bot);
    if (o.chunky) g += P(`M 240,${sb + 26} L 386,${sb + 26}`, "none", K().shade(o.sole || K().shade(c, -0.28), 0.25), 5);
    return g;
  }
  // балетка / туфля «мэри джейн» (левая): c — цвет, o.strap — ремешок, o.bow — бантик (цвет), o.foot — цвет стопы (носки)
  function flatL(c, o) {
    o = o || {};
    let g = o.foot === false ? "" : footL("flat", o.foot);
    g += P(pth([[258, 2772, 1], [290, 2790], [334, 2792], [366, 2774, 1], [374, 2814], [368, 2850], [318, 2866], [264, 2856], [250, 2816]], true), c);
    g += P("M 258,2852 Q 316,2870 372,2850", "none", K().shade(c, -0.2), 6);
    if (o.strap) g += P("M 284,2742 Q 322,2756 360,2742", "none", OL, 15) + P("M 284,2742 Q 322,2756 360,2742", "none", c, 8) + C(352, 2746, 6, "#FFFFFF", OL, 3);
    if (o.bow) g += bowAt(312, 2800, 0.55, o.bow);
    return g;
  }
  // тапочки-мишки (левая): мех c, мордочка; над тапочкой видна ступня — нога не обрывается
  function bearL(c) {
    const d = K().shade(c, -0.18);
    return footL("flat") + C(272, 2742, 20, c, OL, 7) + C(272, 2742, 9, "#F7C9C2", "none", 0) + C(366, 2742, 20, c, OL, 7) + C(366, 2742, 9, "#F7C9C2", "none", 0)
      + P(pth([[244, 2850], [252, 2766], [319, 2736], [386, 2766], [394, 2850], [319, 2876]], true), c, OL, 8)
      + C(296, 2796, 6.5, OL, "none", 0) + C(342, 2796, 6.5, OL, "none", 0) + E(319, 2818, 16, 11, "#FFF6EE", d, 4) + E(319, 2814, 6, 4.5, OL, "none", 0)
      + E(282, 2826, 10, 6, "#FFB3C7", "none", 0, 'opacity="0.8"') + E(356, 2826, 10, 6, "#FFB3C7", "none", 0, 'opacity="0.8"');
  }
  // колготки (обе ноги) от верха бедра до щиколотки
  const tights = (c, op) => P(pantsD({ rise: 1500, len: 2700, ob: [1, 1, 1, 1], ib: [1, 1, 1, 1], cr: 2, we: 1 }), c, OL, 9, `fill-opacity="${op || 0.9}"`);

  // ---------------- вспомогательное ----------------
  const sheen = (d, w) => P(d, "none", "#FFFFFF", w || 12, 'opacity="0.45"');
  const clipTo = (d, inner) => { const id = "bc" + K().gid(); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
  // горошек внутри фигуры d
  function dotsIn(d, c, r, step, x0, x1, y0, y1) {
    let g = "";
    for (let y = y0, row = 0; y < y1; y += step, row++) for (let x = x0 + (row % 2) * step / 2; x < x1; x += step) g += C(x, y, r, c, "none", 0);
    return clipTo(d, g);
  }
  function flowerAt(x, y, r, col, mid) {
    let f = "";
    for (let k = 0; k < 5; k++) { const a = k * 1.2566 - 1.57; f += C(x + r * Math.cos(a), y + r * Math.sin(a), r * 0.72, col, "none", 0); }
    return f + C(x, y, r * 0.55, mid || "#FFD166", "none", 0);
  }

  // ---------------- кожа ----------------
  // back — со спины: ключицы, пупок и коленки видны только спереди, сзади их нет;
  // feet — дальше будет обувь со ступнёй (полный рост): низ ног без поперечной линии
  function skin(back, feet) {
    let g = P(BODY_D, SKIN);
    if (feet) g += twin(P(ANKLE_PATCH, SKIN, "none", 0));
    if (back) return g;
    g += P("M 300,872 Q 330,884 356,878 M 484,872 Q 454,884 428,878", "none", SKIN_D, 5);   // ключицы
    g += P("M 386,1264 Q 392,1274 398,1264", "none", SKIN_D, 5);   // пупок
    g += P("M 268,2094 Q 300,2110 334,2094 M 516,2094 Q 484,2110 450,2094", "none", SKIN_D, 5, 'opacity="0.8"');   // коленки
    return g;
  }

  // ================= наряды Клавы по этапам (кофты, пиджаки, платья) =================
  // part: "low" — юбка (рисуется до рук), "up" — верх и рукава; back — со спины (без деталей спереди)
  const DINO = "#79C77A";
  function dino() {
    let g = P("M 330,1110 Q 330,1060 380,1058 L 420,1058 Q 440,1030 468,1030 Q 500,1032 500,1062 Q 498,1086 470,1088 L 462,1112 Q 460,1132 440,1132 L 350,1132 Q 330,1132 330,1110 Z", DINO, OL, 6);
    g += C(478, 1056, 5, OL, OL, 1);
    for (const x of [360, 385, 410]) g += P(`M ${x},1060 L ${x + 10},1044 L ${x + 20},1060`, DINO, OL, 5);
    return g + P("M 330,1100 Q 300,1100 296,1080", "none", OL, 6);
  }
  const LAPEL = "M 323,838 L 268,892 L 312,946 L 296,990 L 338,1150 L 332,1500 L 300,1502 L 292,1010 L 280,904 Z";
  const OUT = {
    hoodie(c, part, back, dirty) {
      if (part === "low") return "";
      const h = c || "#B9A3E6", hd = shade(h, -0.12);
      const o = { neck: back ? "back" : "crew", e: 18, fit: 0.85, len: 1500, hem: 6 };
      let g = P(topD(o), h) + hemBand(o, 48, hd);
      if (back) g += P("M 300,846 Q 296,1000 392,1030 Q 488,1000 484,846 Q 392,880 300,846 Z", hd) + P("M 330,880 Q 392,990 454,880", "none", shade(h, -0.22), 6);
      else {
        g += P("M 296,842 Q 392,944 488,842 L 461,840 Q 392,898 323,840 Z", hd);
        for (const [x0, x1] of [[364, 354], [420, 430]]) g += P(`M ${x0},900 L ${x1},1010`, "none", OL, 12) + P(`M ${x0},900 L ${x1},1010`, "none", "#FFFFFF", 6);
        g += dino();
        g += P("M 286,1270 L 498,1270 L 530,1430 L 254,1430 Z", hd, OL, 7);
        if (dirty) {
          g += P("M 500,980 q 20,-18 38,0 q 16,14 -2,30 q -14,16 -34,4 q -16,-14 -2,-34 Z", "#E0473C", "none", 0) + C(546, 1020, 7, "#E0473C", "none", 0);
          for (const [x, y] of [[300, 1000], [318, 1030], [470, 1170], [262, 1090], [520, 1130], [300, 1340]]) g += C(x, y, 5, "#E2B35A", "none", 0);
        }
      }
      g += sleeves(h, { end: 1520, e0: 16, e1: 20, cuff: hd, cuffH: 54 });
      if (dirty) for (const [x, y] of [[230, 880], [250, 872], [552, 878], [536, 870], [196, 1200]]) g += C(x, y, 4, "#FFFFFF", "none", 0);
      return g;
    },
    sweater(c, part, back) {
      if (part === "low") return "";
      const s = c || "#F1E4C8", sd = shade(s, -0.14);
      const o = { neck: back ? "back" : "crew", e: 14, fit: 0.75, len: 1478 };
      let g = P(topD(o), s);
      for (const x of [290, 344, 440, 494]) g += P(`M ${x},944 q 14,26 0,52 t 0,52 t 0,52 t 0,52 t 0,52 t 0,52 t 0,52 t 0,52`, "none", sd, 6);
      g += hemBand(o, 46, sd);
      g += P(neckLine(back ? "back" : "crew"), "none", sd, 14) + P(neckLine(back ? "back" : "crew"), "none", OL, 6);
      return g + sleeves(s, { end: 1520, e0: 12, e1: 16, cuff: sd, cuffH: 48 });
    },
    blazer(c, part, back, leather) {
      if (part === "low") return "";
      const j = leather ? "#2C2933" : (c || "#E9B9AE"), jl = leather ? "#47414F" : shade(j, 0.18);
      const o = { neck: back ? "back" : "crew", e: 12, fit: 0.55, len: 1500, hem: 4 };
      let g = P(topD(o), j);
      if (back) return g + P("M 392,960 L 392,1500", "none", shade(j, -0.18), 6) + sleeves(j, sl("long", { e0: 10, e1: 12 }));
      g += P("M 323,840 Q 392,890 461,840 L 452,1500 L 332,1500 Z", "#FFFFFF", OL, 7);   // белая футболка в распахе
      if (leather) g += P("M 340,852 Q 392,940 444,852", "none", "#E8B931", 4) + P("M 392,912 C 378,896 362,908 392,938 C 422,908 406,896 392,912 Z", "#E8556F", OL, 4);
      g += P(LAPEL, jl, OL, 7) + MIR(P(LAPEL, jl, OL, 7));
      if (leather) g += P("M 300,1230 L 248,1236 M 484,1230 L 536,1236", "none", "#C9C3D3", 6);
      else g += C(470, 1220, 9, shade(j, -0.25), OL, 4);
      return g + sleeves(j, sl("long", { e0: 10, e1: 12 }));
    },
    dress(c, part, back) {   // изумрудное платье на бретелях: корсаж и пышная юбка до середины икры
      const d = c || "#1FA67A", dl = shade(d, 0.3), dd = shade(d, -0.18);
      if (part === "low") {
        const sk = { rise: 1262, len: 2380, hip: 36, hem: 330, curve: 28 };
        let g = P(skirtD(sk), d);
        for (const [a, b] of [[[290, 1320], [214, 2380]], [[392, 1330], [392, 2404]], [[494, 1320], [570, 2380]]]) g += P(`M ${a} L ${b}`, "none", dd, 6);
        return g + P("M 548,1400 Q 610,1800 650,2300", "none", dl, 10, 'opacity="0.7"');
      }
      let g = straps(OL, 290, 990, 298, 862, 3);
      g += P(topD({ neck: back ? "straight" : "sweet", e: 4, fit: 0, len: 1292, hem: 10 }), d);
      return g + P("M 262,1050 L 268,1270 M 522,1050 L 516,1270", "none", dl, 8);
    },
    sundress(c, part) {   // сарафан в цветочек ниже колена
      const s = c || "#A8D8F0", sd = shade(s, -0.15);
      const fls = (pts) => pts.map(([x, y], i) => flowerAt(x, y, 13, i % 2 ? "#FFFFFF" : "#FF9FC4")).join("");
      if (part === "low") {
        const sk = { rise: 1262, len: 2200, hip: 24, hem: 270, curve: 22 }, D = skirtD(sk);
        let g = P(D, s);
        g += clipTo(D, fls([[260, 1420], [390, 1380], [520, 1430], [220, 1600], [340, 1560], [460, 1620], [580, 1580], [180, 1800], [300, 1760], [420, 1800], [540, 1760], [640, 1820], [150, 2000], [260, 1960], [380, 2010], [500, 1970], [620, 2020], [200, 2150], [450, 2160]]));
        return g + P(hemArc(sk, -44, 6), "none", sd, 6);
      }
      let g = straps(s, 288, 998, 296, 862, 7);
      const D = topD({ neck: "straight", e: 6, fit: 0.2, len: 1292, hem: 8 });
      return g + P(D, s) + P("M 244,1040 Q 392,1060 540,1040", "none", sd, 6) + clipTo(D, fls([[290, 1110], [420, 1160], [520, 1100], [340, 1240], [470, 1260]]));
    },
    polka(c, part, back) {   // ретро-платье в горошек: белый воротничок, рукава, юбка до колена
      const r = c || "#E84F5E";
      if (part === "low") {
        const sk = { rise: 1262, len: 2140, hip: 22, hem: 236, curve: 20 }, D = skirtD(sk);
        return P(D, r) + dotsIn(D, "#FFFFFF", 13, 76, 120, 680, 1300, 2170) + P(D, "none");
      }
      const D = topD({ neck: back ? "back" : "crew", e: 8, fit: 0.1, len: 1292, hem: 8 });
      let g = P(D, r) + dotsIn(D, "#FFFFFF", 13, 76, 200, 600, 930, 1300) + P(D, "none") + waistband(1262, 34, shade(r, -0.2));
      if (!back) {
        g += P("M 323,840 Q 262,880 296,932 Q 350,946 392,882 Z", "#FFFFFF", OL, 7) + MIR(P("M 323,840 Q 262,880 296,932 Q 350,946 392,882 Z", "#FFFFFF", OL, 7));
        g += P("M 372,900 L 352,884 L 352,920 Z M 412,900 L 432,884 L 432,920 Z", r, OL, 5) + C(392, 902, 9, r, OL, 5);
      }
      return g + sleeves(r, sl("long", { e0: 9, e1: 12, cuff: "#FFFFFF", cuffH: 40 }));
    },
    offshoulder(c, part) {   // платье с открытыми плечами и воланом
      const s = c || "#B79CF0", s2 = shade(s, 0.35), sd = shade(s, -0.15);
      if (part === "low") {
        const sk = { rise: 1262, len: 2250, hip: 26, hem: 262, curve: 22 };
        return P(skirtD(sk), s) + P("M 300,1340 L 262,2240 M 484,1340 L 522,2240", "none", sd, 6);
      }
      let g = P(topD({ neck: "straight", e: 6, fit: 0.1, len: 1292, hem: 8 }), s);
      g += P("M 252,1110 L 262,1280 M 532,1110 L 522,1280", "none", sd, 7);
      g += P(`M 166,968 Q 392,1004 618,968 L 624,1030 ${ruffle(624, 1030, 160, 1030, 34, 9, 26).replace(/^M \S+ /, "")} Z`, s2, OL, 7);   // волан поперёк плеч и рук
      return g;
    },
    sequin(c, part) {   // вечернее платье с пайетками в пол, «русалка»
      const s = c || "#E8C15A", s2 = shade(s, 0.45), sd = shade(s, -0.15);
      const paillettes = (D, y0, y1) => {
        let g = "";
        for (let y = y0, r = 0; y < y1; y += 34, r++) for (let x = 60 + (r % 2) * 22; x < 730; x += 44) g += C(x, y, 8, (x + y) % 3 ? s2 : sd, "none", 0);
        return clipTo(D, g);
      };
      if (part === "low") {
        const D = sym([[392, 1262], [bodyX(1262) - 3, 1262, 1], [bodyX(1452) - 10, 1452], [bodyX(1700) - 8, 1700], [bodyX(1950) - 4, 1950], [252, 2140], [214, 2420], [150, 2740], [120, FLOOR + 6, 1], [392, FLOOR + 24]]);
        return P(D, s) + paillettes(D, 1280, FLOOR + 30) + P(D, "none") + K().sparkle(250, 1700, 20) + K().sparkle(520, 1560, 16) + K().sparkle(420, 2300, 22) + K().sparkle(230, 2560, 14);
      }
      const D = topD({ neck: "straight", e: 4, fit: 0, len: 1292, hem: 8 });
      return straps(OL, 300, 990, 306, 864, 3) + P(D, s) + paillettes(D, 990, 1310) + P(D, "none") + K().sparkle(268, 1080, 18) + K().sparkle(500, 1170, 20);
    },
  };
  // наряд Клавы по этапу: part "low"/"up"
  function outfit(kind, color, part, back) {
    topReset();
    switch (kind) {
      case "hoodie_dirty": return OUT.hoodie(color, part, back, !back);
      case "hoodie": return OUT.hoodie(color, part, back, false);
      case "leather": return OUT.blazer(color, part, back, true);
      default: return OUT[kind] ? OUT[kind](color, part, back) : (part === "low" ? "" : P(topD({ neck: "crew", len: 1480 }), "#CCCCCC"));
    }
  }
  const DRESS_OUTFITS = ["dress", "sundress", "offshoulder", "sequin", "polka"];

  // ---------------- что надето по умолчанию ----------------
  // джинсы (прямые)
  function jeansArt(c, o2) {
    const d = shade(c, -0.14), l = shade(c, 0.28), o = Object.assign({ rise: 1296, len: 2700, ob: [7, 9, 12, 16], ib: [5, 7, 10, 12] }, o2 || {});
    let g = P(pantsD(o), c);
    g += twin(P(`M ${f1(bodyX(1500) + 12)},1500 L ${f1(pantX(o, 2600)[0] + 14)},2600`, "none", l, 6) + P(`M ${f1(bodyX(o.rise) + 18)},${o.rise + 40} Q ${f1(bodyX(o.rise) + 50)},${o.rise + 80} ${f1(bodyX(o.rise) + 86)},${o.rise + 46}`, "none", d, 5));
    return g + P(`M ${f1(bodyX(o.rise) + 4)},${o.rise + 26} L ${f1(MX(bodyX(o.rise) + 4))},${o.rise + 26}`, "none", d, 5) + P(`M 392,${o.rise + 30} L 392,${CROTCH - 30}`, "none", d, 5);
  }
  // штаны: серые треники у «чучела», дальше голубые джинсы
  function defaultPants(stage) {
    if (stage !== 0) return jeansArt("#7FA6DA");
    const c = "#A8A4B4", d = shade(c, -0.14), o = { rise: 1290, len: 2690, ob: [10, 14, 18, 8], ib: [8, 12, 16, 6] };
    let g = P(pantsD(o), c);
    g += waistband(1290, 40, d, 5) + P("M 360,1330 Q 352,1400 340,1420 M 424,1330 Q 432,1400 444,1420", "none", "#FFFFFF", 5);
    const [a, b] = pantX(o, 2640);
    g += twin(P(`M ${f1(a + 2)},2640 L ${f1(b - 2)},2640 L ${f1(b - 2)},2694 L ${f1(a + 2)},2694 Z`, d, OL, 6));
    return g + E(300, 1840, 30, 16, d, "none", 0, 'opacity="0.5"');
  }
  // обувь: тапки-зайцы → белые кеды → телесные туфли к платью
  function defaultShoes(stage, dress) {
    const one = stage === 0 ? bunnyL() : dress && stage >= 3 ? heelL("#E8B49A") : sneakerL("#FFFFFF", "#E9E3EC");
    return one + MIR(one);
  }

  window.KlavaBody = {
    FLOOR, VIEW_FULL, VIEW_H, WAIST, HIP, CROTCH, KNEE, ANKLE, WRIST, ELBOW, HAND_TIP, T_L, LEG_O, LEG_I,
    P, C, E, MIR, twin, pth, pthH, sym, symLine, lerpX, bodyX, innerX, armO, armI,
    BODY_D, TORSO_D, skin, armsSkin, armSkinL, sleeveL, sleeves, SL, sl, NECKS, BUSTS, topD, topReset, sideX, neckLine, hemBand, strapL, straps, ruffle,
    pantsD, pantX, skirtD, hemOf, hemArc, waistband, footL, setAnkleCover, setFoot, sneakerL, heelL, bunnyL, sockL, warmerL, bowAt, soleL, bootL, flatL, bearL, tights, sheen, clipTo, dotsIn, flowerAt,
    outfit, DRESS_OUTFITS, defaultPants, defaultShoes, jeansArt,
  };
})();

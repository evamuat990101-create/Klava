// «Персонажи» — герои сериала: Стас, баба Зоя, Жора, Снежана и Миша.
// Игрок сам решает, улучшать героя или ухудшать: по 5 ступеней в каждую сторону, каждый шаг — за ❤️.
// У каждого героя свой сундук: пока герой «лучше» — выпадают хорошие вещи (корона, букет роз…),
// пока «хуже» — плохие (кастрюля, вонючий носок…). Вещи надеваются и снимаются бесплатно.
// Основа — картинки героев из сериала (ch_*.webp, увеличены нейросетью ×2); ступени и вещи — слои SVG поверх.
// Все координаты — в пикселях исходной картинки (w×h). Деньги и сохранение — в game.js (api).
(function () {
  const SND = window.KlavaSound || { sfx() { } };
  const OL = "#2E2433";   // цвет контура, как у картинок сериала
  const f = (n) => Math.round(n * 10) / 10;
  const P = 52, PT = 118, PB = 14;   // поля вокруг героя: для тучки, короны, лучей и мух

  // head — голова с волосами [x0, y0, x1, y1]; face — лицо; top — самая верхняя точка, если она выше головы (хохолок Жоры);
  // hat — куда садится корона или кастрюля: [середина, макушка, ширина]; eyes, er — глаза и их радиус; cheeks — щёки;
  // neck — под подбородком; body — туловище; hold — рука, в которой герой держит вещь (у Жоры — клюв: holdRot, holdK);
  // spikes — откуда торчат растрёпанные пряди [x, y, угол, цвет]; spots — пятно, дырка, две заплатки, пластырь [x, y, наклон];
  // pimples — прыщи; f — женский род (для названий ступеней); acc / gen — «кого?» и «чей?»
  const C = {
    stas: {
      name: "Стас", short: "Стас", acc: "Стаса", gen: "Стаса", who: "Бывший Клавы, жених Снежаны", img: "ch_stas.webp", w: 191, h: 650, hair: "#B6894C",
      head: [16, 2, 178, 213], face: [30, 66, 165, 213], hat: [97, 2, 162], eyes: [[64, 138], [126, 138]], er: 15, cheeks: [[46, 168], [146, 168]],
      neck: [96, 240], body: [22, 252, 172, 420], hold: [33, 452], legs: [50, 425, 145, 625],
      spikes: [[30, 52, -150], [46, 24, -125], [74, 8, -100], [104, 4, -80], [134, 12, -62], [160, 32, -42], [176, 62, -22]],
      spots: { stain: [124, 304], hole: [66, 322], p1: [56, 388], p2: [121, 520], aid: [148, 178, -24] },
      pimples: [[78, 80], [132, 76], [44, 176], [112, 200]],
    },
    zoya: {
      name: "Баба Зоя", short: "Зоя", acc: "бабу Зою", gen: "бабы Зои", f: 1, who: "Соседка-парикмахер, 40 лет стажа", img: "ch_zoya.webp", w: 224, h: 644,
      hair: "#B69BDF", stain: "#C0392B",
      head: [9, 6, 215, 222], face: [40, 92, 188, 222], hat: [112, 8, 182], eyes: [[80, 145], [142, 145]], er: 15, cheeks: [[62, 182], [160, 182]],
      neck: [111, 248], body: [40, 262, 184, 485], hold: [32, 458], legs: [70, 485, 155, 640],
      spikes: [[14, 120, -175], [20, 62, -145], [56, 18, -118], [112, 4, -90], [168, 18, -62], [204, 62, -35], [210, 120, -5]],
      spots: { stain: [82, 312], hole: [150, 408], p1: [80, 440], p2: [152, 300], aid: [166, 194, -24] },
      pimples: [[50, 198], [170, 202], [125, 216], [78, 214]],
    },
    zhora: {
      name: "Жора", short: "Жора", acc: "Жору", gen: "Жоры", who: "Попугай Клавы", img: "ch_zhora.webp", w: 230, h: 484, hair: "#FCE078", top: 5,
      head: [75, 95, 195, 228], face: [80, 100, 190, 226], hat: [128, 98, 104], eyes: [[170, 146]], er: 10, cheeks: [[166, 190]],
      neck: [142, 232], body: [50, 235, 195, 378], hold: [206, 212], holdRot: 55, holdK: 0.75, legs: [85, 375, 140, 402],
      spikes: [[80, 140, -170], [92, 110, -140], [192, 124, -25], [42, 265, -160, "#B7B6C2"], [38, 315, 175, "#B7B6C2"], [198, 268, -15, "#B7B6C2"], [192, 330, 15, "#B7B6C2"]],
      spots: { stain: [165, 290], hole: [140, 355], p1: [88, 318], p2: [176, 336], aid: [104, 128, -20] },
      pimples: [[98, 142], [122, 112], [108, 192], [140, 206]],
    },
    snezhana: {
      name: "Снежана", short: "Снежана", acc: "Снежану", gen: "Снежаны", f: 1, who: "Фитнес-блогерша, невеста Стаса", img: "ch_snezhana.webp", w: 202, h: 655,
      hair: "#F2E6C3",
      head: [6, 5, 186, 215], face: [18, 62, 168, 215], hat: [92, 24, 158], eyes: [[66, 140], [128, 140]], er: 15, cheeks: [[45, 170], [143, 170]],
      neck: [99, 244], body: [36, 255, 158, 430], hold: [28, 442], legs: [48, 430, 143, 650],
      spikes: [[12, 110, -172], [16, 70, -150], [40, 36, -125], [76, 20, -100], [112, 20, -80], [148, 34, -58]],
      spots: { stain: [122, 312], hole: [62, 330], p1: [66, 402], p2: [118, 545], aid: [148, 190, -24] },
      pimples: [[70, 80], [120, 84], [40, 192], [112, 205]],
    },
    misha: {
      name: "Миша", short: "Миша", acc: "Мишу", gen: "Миши", who: "Курьер и диджей", img: "ch_misha.webp", w: 213, h: 656, hair: "#3A2925",
      head: [21, 5, 201, 215], face: [28, 95, 188, 215], hat: [105, 8, 158], eyes: [[74, 134], [136, 134]], er: 17, cheeks: [[59, 167], [156, 167]],
      neck: [105, 242], body: [39, 255, 176, 450], hold: [32, 462], legs: [49, 450, 164, 650],
      spikes: [[26, 100, -165], [26, 124, -178], [30, 146, 168], [184, 100, -15], [188, 124, -2], [184, 146, 12]],
      spots: { stain: [78, 318], hole: [150, 395], p1: [70, 425], p2: [132, 560], aid: [160, 188, -24] },
      pimples: [[45, 182], [166, 182], [120, 207], [82, 198]],
    },
  };
  const ORDER = ["stas", "zoya", "zhora", "snezhana", "misha"];
  const kOf = (c) => (c.face[2] - c.face[0]) / 140;   // масштаб мелочей — по ширине лица
  const hc = (c) => [(c.head[0] + c.head[2]) / 2, (c.head[1] + c.head[3]) / 2];
  const topOf = (c) => (c.top != null ? c.top : c.head[1]);

  // ---------------- мелкие рисунки ----------------
  function star4(x, y, r, col, ol) {
    const k = r * 0.28;
    const d = `M${f(x)} ${f(y - r)} Q${f(x + k)} ${f(y - k)} ${f(x + r)} ${f(y)} Q${f(x + k)} ${f(y + k)} ${f(x)} ${f(y + r)} Q${f(x - k)} ${f(y + k)} ${f(x - r)} ${f(y)} Q${f(x - k)} ${f(y - k)} ${f(x)} ${f(y - r)}Z`;
    return `<path d="${d}" fill="${col}"${ol ? ` stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"` : ""}/>`;
  }
  function star5(x, y, r, col, w) {
    let d = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; d += (i ? "L" : "M") + f(x + Math.cos(a) * q) + " " + f(y + Math.sin(a) * q); }
    return `<path d="${d}Z" fill="${col}" stroke="${OL}" stroke-width="${w || 2.4}" stroke-linejoin="round"/>`;
  }
  function heartD(x, y, s) {
    return `M${f(x)} ${f(y + s * 0.9)} C${f(x - s * 1.6)} ${f(y - s * 0.1)} ${f(x - s * 0.7)} ${f(y - s * 1.2)} ${f(x)} ${f(y - s * 0.35)} C${f(x + s * 0.7)} ${f(y - s * 1.2)} ${f(x + s * 1.6)} ${f(y - s * 0.1)} ${f(x)} ${f(y + s * 0.9)}Z`;
  }
  const heart = (x, y, s, col) => `<path d="${heartD(x, y, s)}" fill="${col}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
  // неровное пятно: n точек по кругу с разным радиусом (одно и то же при каждом рисовании — «случайность» от seed)
  function blob(x, y, r, seed, n) {
    n = n || 9; const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, k = 0.72 + 0.5 * Math.abs(Math.sin(seed * 12.9898 + i * 78.233) % 1);
      pts.push([x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]);
    }
    let d = "";
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      d += (i ? " Q" : `M${f((pts[n - 1][0] + p[0]) / 2)} ${f((pts[n - 1][1] + p[1]) / 2)} Q`) + `${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`;
    }
    return d + "Z";
  }
  // «листик» от точки до точки шириной w (лепестки, листья, шкурка банана)
  function leaf(x1, y1, x2, y2, w) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    return `M${f(x1)} ${f(y1)} Q${f(mx + nx)} ${f(my + ny)} ${f(x2)} ${f(y2)} Q${f(mx - nx)} ${f(my - ny)} ${f(x1)} ${f(y1)}Z`;
  }
  function fly(x, y, k) {
    return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><ellipse cx="-4" cy="-5" rx="5" ry="3.2" fill="#E8F4FF" stroke="${OL}" stroke-width="1.2" transform="rotate(-25 -4 -5)"/>`
      + `<ellipse cx="4" cy="-5" rx="5" ry="3.2" fill="#E8F4FF" stroke="${OL}" stroke-width="1.2" transform="rotate(25 4 -5)"/>`
      + `<ellipse cx="0" cy="0" rx="4.2" ry="5.5" fill="#26212B"/><circle cx="-1.6" cy="-3.6" r="1" fill="#C0392B"/><circle cx="1.6" cy="-3.6" r="1" fill="#C0392B"/></g>`;
  }
  const wave = (x, y, h) => `M${f(x)} ${f(y)} q-${f(h * 0.4)} -${f(h * 0.5)} 0 -${f(h)} q${f(h * 0.4)} -${f(h * 0.5)} 0 -${f(h)} q-${f(h * 0.4)} -${f(h * 0.5)} 0 -${f(h)}`;
  const stinkAt = (x, y, h, op) => `<path d="${wave(x, y, h)}" fill="none" stroke="#7DB33A" stroke-width="3.4" stroke-linecap="round" opacity="${op || 0.85}"/>`;

  // ---------------- ступени «хуже» ----------------
  // растрёпанная прядь: от корня наружу, контур только по бокам (основание прячется в волосах)
  function tuft(x, y, a, L, bw, col, bend) {
    const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx;
    const b1 = [x + nx * bw / 2 - dx * 5, y + ny * bw / 2 - dy * 5], b2 = [x - nx * bw / 2 - dx * 5, y - ny * bw / 2 - dy * 5];
    const t = [x + dx * L + nx * bend, y + dy * L + ny * bend];
    const c1 = [x + dx * L * 0.5 + nx * (bw * 0.45 + bend * 0.6), y + dy * L * 0.5 + ny * (bw * 0.45 + bend * 0.6)];
    const c2 = [x + dx * L * 0.5 - nx * (bw * 0.25 - bend * 0.6), y + dy * L * 0.5 - ny * (bw * 0.25 - bend * 0.6)];
    return `<path d="M${f(b1[0])} ${f(b1[1])} Q${f(c1[0])} ${f(c1[1])} ${f(t[0])} ${f(t[1])} Q${f(c2[0])} ${f(c2[1])} ${f(b2[0])} ${f(b2[1])}" fill="${col}" stroke="${OL}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  function messyHair(c) {
    let s = "";
    c.spikes.forEach(([x, y, a, col], i) => {
      const L = 17 + (i % 3) * 6, bend = (i % 2 ? 1 : -1) * 5;
      s += tuft(x, y, a, L, 12, col || c.hair, bend);
      if (i % 3 === 1) {   // торчащий волосок
        const r = (a + (i % 2 ? 18 : -18)) * Math.PI / 180, ex = x + Math.cos(r) * (L + 10), ey = y + Math.sin(r) * (L + 10);
        s += `<path d="M${f(x)} ${f(y)} Q${f((x + ex) / 2 + 6)} ${f((y + ey) / 2 - 6)} ${f(ex)} ${f(ey)}" fill="none" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>`;
      }
    });
    return s;
  }
  function stain(c) {
    const [x, y] = c.spots.stain, col = c.stain || "#6B4226", k = kOf(c);
    return `<g opacity=".9"><path d="${blob(x, y, 16 * k, 3)}" fill="${col}"/><path d="${blob(x - 15 * k, y + 22 * k, 5 * k, 7, 7)}" fill="${col}"/>`
      + `<path d="M${f(x + 5 * k)} ${f(y + 11 * k)} q2 ${f(14 * k)} -1 ${f(22 * k)}" stroke="${col}" stroke-width="${f(5 * k)}" stroke-linecap="round" fill="none"/></g>`;
  }
  function eyeBags(c) {
    return c.eyes.map(([x, y]) => {
      const r = c.er;
      return `<path d="M${f(x - r * 1.05)} ${f(y + r * 0.75)} Q${f(x)} ${f(y + r * 1.75)} ${f(x + r * 1.05)} ${f(y + r * 0.75)}" fill="none" stroke="#7E5A8E" stroke-width="3" stroke-linecap="round" opacity=".8"/>`
        + `<path d="M${f(x - r * 0.7)} ${f(y + r * 1.25)} Q${f(x)} ${f(y + r * 1.95)} ${f(x + r * 0.7)} ${f(y + r * 1.25)}" fill="none" stroke="#7E5A8E" stroke-width="2.2" stroke-linecap="round" opacity=".6"/>`;
    }).join("");
  }
  const pimples = (c) => c.pimples.map(([x, y]) =>
    `<circle cx="${x}" cy="${y}" r="4.2" fill="#E0505A" stroke="#A8323E" stroke-width="1.2"/><circle cx="${f(x - 1.3)}" cy="${f(y - 1.4)}" r="1.3" fill="#FFD0D0"/>`).join("");
  function patch(x, y, w, h, rot, col) {
    return `<g transform="rotate(${rot} ${f(x)} ${f(y)})"><rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="3" fill="${col}" stroke="${OL}" stroke-width="2.6"/>`
      + `<rect x="${f(x - w / 2 + 4)}" y="${f(y - h / 2 + 4)}" width="${f(w - 8)}" height="${f(h - 8)}" rx="2" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3.5 3"/></g>`;
  }
  function patches(c) {
    const { hole, p1, p2 } = c.spots, k = kOf(c);
    return `<path d="${blob(hole[0], hole[1], 9 * k, 5, 8)}" fill="#2A2030" stroke="${OL}" stroke-width="1.5"/>`
      + `<path d="M${f(hole[0] - 12 * k)} ${f(hole[1] - 6 * k)} l-5 -3 M${f(hole[0] + 11 * k)} ${f(hole[1] + 7 * k)} l5 4" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/>`
      + patch(p1[0], p1[1], 30 * k, 26 * k, -12, "#D9B36C") + patch(p2[0], p2[1], 26 * k, 30 * k, 9, "#8FBF6A");
  }
  function bandAid(c) {
    const [X, Y, rot] = c.spots.aid, k = kOf(c);
    return `<g transform="rotate(${rot} ${X} ${Y})"><rect x="${f(X - 19 * k)}" y="${f(Y - 7 * k)}" width="${f(38 * k)}" height="${f(14 * k)}" rx="${f(7 * k)}" fill="#F2C894" stroke="${OL}" stroke-width="2.4"/>`
      + `<rect x="${f(X - 7 * k)}" y="${f(Y - 5 * k)}" width="${f(14 * k)}" height="${f(10 * k)}" rx="2" fill="#E3A96E"/>`
      + [-13, -9, 9, 13].map((d) => `<circle cx="${f(X + d * k)}" cy="${Y}" r="1.1" fill="#C98A55"/>`).join("") + `</g>`;
  }
  function blackEye(c) {
    const [x, y] = c.eyes[0], r = c.er;
    return `<ellipse cx="${x}" cy="${y + 2}" rx="${f(r * 1.45)}" ry="${f(r * 1.2)}" fill="none" stroke="#5E3470" stroke-width="7" opacity=".55"/>`
      + `<ellipse cx="${x}" cy="${y + 2}" rx="${f(r * 1.75)}" ry="${f(r * 1.45)}" fill="none" stroke="#9C6BB0" stroke-width="4" opacity=".35"/>`;
  }
  function flies(c) {
    const [x0, y0, x1] = c.head, [cx] = hc(c), t = topOf(c);
    return [[x1 + 14, y0 + 46, 1.25], [x0 - 14, y0 + 92, 1.1], [cx + 34, t - 22, 1.15]].map(([x, y, k]) =>
      `<path d="M${f(x - 18)} ${f(y + 6)} q9 -16 18 -6" fill="none" stroke="${OL}" stroke-width="1.3" stroke-dasharray="2 3" opacity=".6"/>` + fly(x, y, k)).join("");
  }
  function stink(c) {
    const y0 = c.body[1];
    return stinkAt(-14, y0 + 70, 18) + stinkAt(-24, y0 + 126, 18) + stinkAt(c.w + 14, y0 + 60, 18) + stinkAt(c.w + 24, y0 + 118, 18);
  }
  function rainCloud(c) {
    const [cx] = hc(c), y = topOf(c) - 62, w = Math.max(60, (c.head[2] - c.head[0]) * 0.42);
    const cloud = `M${f(cx - w)} ${f(y + 14)} a14 14 0 0 1 8 -26 a20 20 0 0 1 36 -10 a18 18 0 0 1 32 6 a14 14 0 0 1 ${f(w * 2 - 76)} 30 z`;
    let drops = "";
    for (let i = 0; i < 6; i++) { const x = cx - w + 10 + i * (w * 2 - 20) / 5, yy = y + 26 + (i % 2) * 12; drops += `<path d="M${f(x)} ${f(yy)} l-3 10" stroke="#4FA3E0" stroke-width="3.2" stroke-linecap="round"/>`; }
    return drops + `<path d="${cloud}" fill="#8E97A3" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>`
      + `<path d="M${f(cx - w + 16)} ${f(y + 4)} q10 -8 22 -4" fill="none" stroke="#B9C0C9" stroke-width="3" stroke-linecap="round"/>`;
  }

  // ---------------- ступени «лучше» ----------------
  const blush = (c) => c.cheeks.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="${f(14 * kOf(c))}" ry="${f(7.5 * kOf(c))}" fill="#FF7FA0" opacity=".42"/>`).join("");
  const eyeSparkle = (c) => c.eyes.map(([x, y]) => star4(x + c.er * 0.5, y - c.er * 0.55, c.er * 0.45, "#fff")).join("");
  function hairShine(c) {
    const [cx] = hc(c), rx = (c.head[2] - c.head[0]) / 2, top = c.head[1], ry = (c.head[3] - top) / 2, cy = top + ry;
    const arc = (a0, a1, k) => {
      const p = (a) => [cx + Math.cos(a * Math.PI / 180) * rx * k, cy + Math.sin(a * Math.PI / 180) * ry * k];
      const [x0, y0] = p(a0), [x1, y1] = p(a1), [mx, my] = p((a0 + a1) / 2);
      return `M${f(x0)} ${f(y0)} Q${f(2 * mx - (x0 + x1) / 2)} ${f(2 * my - (y0 + y1) / 2)} ${f(x1)} ${f(y1)}`;
    };
    return `<path d="${arc(-150, -112, 0.84)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>`
      + `<path d="${arc(-100, -80, 0.9)}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>`
      + star4(cx + rx * 0.45, top + ry * 0.35, 7, "#fff");
  }
  function clothesShine(c) {
    const [x0, y0] = c.body;
    return [0, 9].map((d) => `<path d="M${f(x0 + 18 + d)} ${f(y0 + 48 + d)} l14 -16" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>`).join("")
      + star4(x0 + 46, y0 + 26, 5.5, "#fff");
  }
  function sparkles(c) {
    const y0 = c.head[1], by = c.body[1], ly = c.legs[1];
    return [[-20, y0 + 58, 9], [c.w + 18, y0 + 128, 7], [-14, by + 86, 8], [c.w + 16, by + 30, 10], [-8, ly + 70, 6], [c.w + 8, ly + 120, 7]]
      .map(([x, y, r]) => star4(x, y, r, "#FFD54A", true)).join("");
  }
  const glow = (c, k) => `<radialGradient id="${k}g"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".6" stop-color="#FFE9A8" stop-opacity=".45"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>`
    + `<ellipse cx="${f(c.w / 2)}" cy="${f(c.h * 0.42)}" rx="${f(c.w * 0.85)}" ry="${f(c.h * 0.5)}" fill="url(#${k}g)"/>`;
  function rays(c) {
    const [cx, cy] = hc(c), R = Math.max(c.w, c.h) * 0.9; let d = "";
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, b = a + Math.PI / 22; d += `M${f(cx)} ${f(cy)} L${f(cx + Math.cos(a) * R)} ${f(cy + Math.sin(a) * R)} L${f(cx + Math.cos(b) * R)} ${f(cy + Math.sin(b) * R)}Z`; }
    return `<path d="${d}" fill="#FFD54A" opacity=".3"/>`;
  }
  function hearts(c) {
    const [x0, y0, x1] = c.head, [cx] = hc(c), t = topOf(c);
    return heart(x0 - 20, y0 + 24, 8, "#FF5C8A") + heart(x1 + 16, y0 + 76, 6.5, "#FF8FB0") + heart(cx + 46, t - 26, 7.5, "#FF5C8A");
  }

  // ступени: 5 в каждую сторону, слои копятся (на «−3» видно всё от −1 до −3); name — [он, она]
  const WORSE = [
    { name: ["Растрёпа", "Растрёпа"], front: (c) => messyHair(c) + stain(c) },
    { name: ["Недосып", "Недосып"], front: (c) => eyeBags(c) + pimples(c) },
    { name: ["Потрёпанный", "Потрёпанная"], front: (c) => patches(c) + bandAid(c) },
    { name: ["Неудачник", "Неудачница"], front: (c) => blackEye(c), top: (c) => flies(c) },
    { name: ["Полный провал", "Полный провал"], front: (c) => stink(c), top: (c) => rainCloud(c) },
  ];
  const BETTER = [
    { name: ["Свежий", "Свежая"], front: (c) => blush(c) + eyeSparkle(c) },
    { name: ["Ухоженный", "Ухоженная"], front: (c) => hairShine(c) },
    { name: ["Сияющий", "Сияющая"], front: (c) => clothesShine(c), top: (c) => sparkles(c) },
    { name: ["Звезда", "Звезда"], back: (c, k) => glow(c, k) },
    { name: ["Мечта", "Мечта"], back: (c) => rays(c), top: (c) => hearts(c) },
  ];
  // фильтр картинки: «−5» — зеленоватый «больной» вид; с «+2» — сияние по контуру (с «+4» — золотое, на «+5» ещё и ярче)
  function imgFilter(k, lv) {
    if (lv <= -5) return `<filter id="${k}f" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.74 0.16 0.04 0 0  0.08 0.9 0.06 0 0.02  0.05 0.16 0.6 0 0  0 0 0 1 0"/></filter>`;
    if (lv < 2) return "";
    const gold = lv >= 4, br = lv >= 5 ? 1.07 : 1;
    return `<filter id="${k}f" x="-25%" y="-12%" width="150%" height="124%" color-interpolation-filters="sRGB">`
      + `<feMorphology in="SourceAlpha" operator="dilate" radius="${gold ? 4 : 3}" result="d"/><feGaussianBlur in="d" stdDeviation="${gold ? 7 : 5}" result="b"/>`
      + `<feFlood flood-color="${gold ? "#FFD54A" : "#FF8CC4"}" flood-opacity="${gold ? 1 : 0.85}"/><feComposite in2="b" operator="in" result="g"/>`
      + (br > 1 ? `<feComponentTransfer in="SourceGraphic" result="s"><feFuncR type="linear" slope="${br}"/><feFuncG type="linear" slope="${br}"/><feFuncB type="linear" slope="${br}"/></feComponentTransfer>` : "")
      + `<feMerge><feMergeNode in="g"/><feMergeNode in="${br > 1 ? "s" : "SourceGraphic"}"/></feMerge></filter>`;
  }

  // ---------------- вещи из сундуков ----------------
  // good — выпадает, пока герой «лучше»; без good — пока «хуже». hang — висит в руке (носок), а не стоит в ней (букет)
  const ITEMS = {
    crown: { slot: "head", good: 1, icon: "👑", name: "Корона" },
    wreath: { slot: "head", good: 1, icon: "🌸", name: "Венок из цветов" },
    shades: { slot: "eyes", good: 1, icon: "😎", name: "Очки звезды" },
    hearts: { slot: "eyes", good: 1, icon: "😍", name: "Очки-сердечки" },
    bowtie: { slot: "neck", good: 1, icon: "🎀", name: "Бабочка" },
    chain: { slot: "neck", good: 1, icon: "⭐", name: "Золотая цепь" },
    roses: { slot: "hand", good: 1, icon: "🌹", name: "Букет роз" },
    cup: { slot: "hand", good: 1, icon: "🏆", name: "Кубок звезды" },
    pot: { slot: "head", icon: "🍲", name: "Кастрюля" },
    banana: { slot: "head", icon: "🍌", name: "Банановая кожура" },
    cracked: { slot: "eyes", icon: "👓", name: "Треснутые очки" },
    disguise: { slot: "eyes", icon: "🥸", name: "Нос с усами" },
    bib: { slot: "neck", icon: "👶", name: "Слюнявчик" },
    garlic: { slot: "neck", icon: "🧄", name: "Бусы из чеснока" },
    sock: { slot: "hand", hang: 1, icon: "🧦", name: "Вонючий носок" },
    fish: { slot: "hand", hang: 1, icon: "🐟", name: "Тухлая рыба" },
  };
  const SLOTS = ["neck", "hand", "eyes", "head"];   // порядок рисования (шляпа — поверх всего)
  const GOOD = Object.keys(ITEMS).filter((id) => ITEMS[id].good), BAD = Object.keys(ITEMS).filter((id) => !ITEMS[id].good);

  ITEMS.crown.draw = (c) => {
    const [cx, y0, hw] = c.hat, w = hw * 0.6, h = w * 0.42, y = y0 + 12, x0 = cx - w / 2;
    const d = `M${f(x0)} ${f(y)} L${f(x0)} ${f(y - h)} L${f(x0 + w * 0.25)} ${f(y - h * 0.45)} L${f(cx)} ${f(y - h * 1.15)} L${f(x0 + w * 0.75)} ${f(y - h * 0.45)} L${f(x0 + w)} ${f(y - h)} L${f(x0 + w)} ${f(y)}Z`;
    return `<path d="${d}" fill="#FFC93C" stroke="${OL}" stroke-width="3.4" stroke-linejoin="round"/><rect x="${f(x0)}" y="${f(y - h * 0.3)}" width="${f(w)}" height="${f(h * 0.3)}" fill="#E8A600" stroke="${OL}" stroke-width="3"/>`
      + [[x0, y - h], [cx, y - h * 1.15], [x0 + w, y - h]].map(([x, yy]) => `<circle cx="${f(x)}" cy="${f(yy)}" r="5" fill="#FFE27A" stroke="${OL}" stroke-width="2.4"/>`).join("")
      + `<circle cx="${f(cx)}" cy="${f(y - h * 0.15)}" r="5" fill="#E53950" stroke="${OL}" stroke-width="2"/>`
      + `<circle cx="${f(cx - w * 0.3)}" cy="${f(y - h * 0.15)}" r="3.8" fill="#4FA3E0" stroke="${OL}" stroke-width="1.8"/><circle cx="${f(cx + w * 0.3)}" cy="${f(y - h * 0.15)}" r="3.8" fill="#4FA3E0" stroke="${OL}" stroke-width="1.8"/>`
      + `<path d="M${f(x0 + 7)} ${f(y - h * 0.42)} l${f(w * 0.1)} ${f(-h * 0.3)}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  };
  ITEMS.wreath.draw = (c) => {
    const [cx, y0, hw] = c.hat, w = hw * 0.84, s = hw / 160, n = 7, cols = ["#FF8CC4", "#FFFFFF", "#B79CF0", "#FFD54A", "#FF6B8B", "#FFFFFF", "#FF8CC4"];
    const pt = (t) => [cx - w / 2 + w * t, y0 + hw * 0.2 - Math.sin(t * Math.PI) * hw * 0.17];
    let lv = "", fl = "";
    for (let i = 0; i < n; i++) {
      const [x, y] = pt(i / (n - 1));
      if (i < n - 1) { const [x2, y2] = pt((i + 0.5) / (n - 1)); lv += `<path d="${leaf(x2 - 10 * s, y2 + 4 * s, x2 + 10 * s, y2 - 4 * s, 10 * s)}" fill="#5DAA4A" stroke="${OL}" stroke-width="${f(2 * s)}"/>`; }
      for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2 - Math.PI / 2; fl += `<circle cx="${f(x + Math.cos(a) * 6.2 * s)}" cy="${f(y + Math.sin(a) * 6.2 * s)}" r="${f(5.4 * s)}" fill="${cols[i]}" stroke="${OL}" stroke-width="${f(1.8 * s)}"/>`; }
      fl += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3.8 * s)}" fill="#FFC93C" stroke="${OL}" stroke-width="${f(1.6 * s)}"/>`;
    }
    return lv + fl;
  };
  ITEMS.pot.draw = (c) => {
    const [cx, y0, hw] = c.hat, w = hw * 0.86, h = w * 0.5, y = y0 + h * 0.55, x0 = cx - w / 2;
    return `<path d="M${f(x0 + w - 4)} ${f(y - h * 0.62)} l${f(w * 0.3)} -10" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><path d="M${f(x0 + w - 4)} ${f(y - h * 0.62)} l${f(w * 0.3)} -10" stroke="#5A5F66" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M${f(x0 + 6)} ${f(y)} L${f(x0 + 12)} ${f(y - h)} L${f(x0 + w - 12)} ${f(y - h)} L${f(x0 + w - 6)} ${f(y)}Z" fill="#AEB5BE" stroke="${OL}" stroke-width="3.4" stroke-linejoin="round"/>`
      + `<rect x="${f(x0)}" y="${f(y - 8)}" width="${f(w)}" height="12" rx="6" fill="#C9CFD6" stroke="${OL}" stroke-width="3"/>`
      + `<path d="M${f(x0 + 22)} ${f(y - h + 12)} l0 ${f(h - 30)}" stroke="#E4E8EC" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M${f(cx + 6)} ${f(y - h * 0.6)} l7 9 l-9 4" fill="none" stroke="#6E747C" stroke-width="2.2"/>`;
  };
  // изогнутая полоска от p0 через q к p2, ширина от w0 до w1, кончик скруглён (шкурка банана)
  function band(p0, q, p2, w0, w1) {
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L, dx / L, dy / L]; };
    const [ax, ay] = nrm(p0, q), [bx, by, tx, ty] = nrm(q, p2), [mx, my] = nrm(p0, p2), wm = (w0 + w1) / 4;
    const pt = (o, nx, ny, w) => `${f(o[0] + nx * w)} ${f(o[1] + ny * w)}`;
    return `M${pt(p0, ax, ay, w0 / 2)} Q${pt(q, mx, my, wm)} ${pt(p2, bx, by, w1 / 2)} Q${f(p2[0] + tx * w1 * 0.8)} ${f(p2[1] + ty * w1 * 0.8)} ${pt(p2, bx, by, -w1 / 2)} Q${pt(q, mx, my, -wm)} ${pt(p0, ax, ay, -w0 / 2)}Z`;
  }
  ITEMS.banana.draw = (c) => {
    const [cx, y0, hw] = c.hat, s = hw / 160, T = y0 + 6 * s, sw = f(2.8 * s);
    const strips = [   // [начало, изгиб, кончик]: сначала боковые (сзади), потом передние
      [[cx - 8 * s, T], [cx - 64 * s, T - 8 * s], [cx - 80 * s, T + 58 * s]],
      [[cx + 8 * s, T], [cx + 66 * s, T - 10 * s], [cx + 82 * s, T + 54 * s]],
      [[cx - 4 * s, T + 2 * s], [cx - 32 * s, T + 6 * s], [cx - 36 * s, T + 50 * s]],
      [[cx + 4 * s, T + 2 * s], [cx + 30 * s, T + 4 * s], [cx + 32 * s, T + 52 * s]],
    ];
    let p = "";
    for (const [a, q, b] of strips) {
      const inner = [a[0] + (b[0] - a[0]) * 0.08, a[1] + (b[1] - a[1]) * 0.08], tip = [b[0] - (b[0] - q[0]) * 0.16, b[1] - (b[1] - q[1]) * 0.16];
      p += `<path d="${band(a, q, b, 24 * s, 14 * s)}" fill="#FFE14D" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>`
        + `<path d="${band(inner, q, tip, 9 * s, 5 * s)}" fill="#FFF6CC"/>`
        + `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(5 * s)}" fill="#6B4A1E"/>`
        + `<circle cx="${f((q[0] + b[0]) / 2 + 3 * s)}" cy="${f((q[1] + b[1]) / 2)}" r="${f(2.3 * s)}" fill="#8B5A2B"/>`;
    }
    const stem = `M${f(cx)} ${f(T + 4 * s)} Q${f(cx - 2 * s)} ${f(T - 12 * s)} ${f(cx + 6 * s)} ${f(T - 24 * s)}`;
    return p + `<path d="${stem}" fill="none" stroke="${OL}" stroke-width="${f(11 * s)}" stroke-linecap="round"/><path d="${stem}" fill="none" stroke="#D8B13C" stroke-width="${f(6 * s)}" stroke-linecap="round"/>`
      + `<circle cx="${f(cx + 6 * s)}" cy="${f(T - 24 * s)}" r="${f(4 * s)}" fill="#4A3214" stroke="${OL}" stroke-width="${f(1.6 * s)}"/>`;
  };
  // очки: у людей два глаза, у Жоры (профиль) — один
  function glasses(c, lens, bridgeCol) {
    const E = c.eyes, r = c.er;
    if (E.length === 1) { const [x, y] = E[0]; return `<path d="M${f(x - r * 1.3)} ${f(y - 3)} L${f(x - r * 1.3 - 24)} ${f(y - 10)}" stroke="${bridgeCol}" stroke-width="4"/>` + lens(x, y); }
    const [[ax, ay], [bx, by]] = E, w = r * 1.3;
    return `<path d="M${f(ax + w)} ${f(ay - 2)} Q${f((ax + bx) / 2)} ${f(ay - 8)} ${f(bx - w)} ${f(by - 2)}" fill="none" stroke="${bridgeCol}" stroke-width="4"/>`
      + `<path d="M${f(ax - w)} ${f(ay - 3)} L${f(c.face[0] + 2)} ${f(ay - 8)}M${f(bx + w)} ${f(by - 3)} L${f(c.face[2] - 2)} ${f(by - 8)}" stroke="${bridgeCol}" stroke-width="4"/>` + lens(ax, ay) + lens(bx, by);
  }
  ITEMS.shades.draw = (c) => {
    const w = c.er * 2.6, h = c.er * 1.8;
    return glasses(c, (x, y) => `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(h * 0.42)}" fill="#1F1A24" stroke="${OL}" stroke-width="3"/>`
      + `<path d="M${f(x - w * 0.28)} ${f(y - h * 0.16)} l${f(w * 0.22)} ${f(-h * 0.16)}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`
      + star4(x + w * 0.3, y + h * 0.12, c.er * 0.3, "#FFD54A"), OL);
  };
  ITEMS.hearts.draw = (c) => {
    const s = c.er * 1.15;
    return glasses(c, (x, y) => `<path d="${heartD(x, y + s * 0.15, s)}" fill="#FF5C8A" fill-opacity=".88" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M${f(x - s * 0.75)} ${f(y - s * 0.3)} q${f(s * 0.2)} ${f(-s * 0.35)} ${f(s * 0.5)} ${f(-s * 0.3)}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>`, "#D63A6E");
  };
  ITEMS.cracked.draw = (c) => {
    const r = c.er * 1.25, E = c.eyes;
    const ring = (x, y) => `<circle cx="${x}" cy="${y}" r="${f(r)}" fill="#fff" fill-opacity=".22" stroke="#4A3B2E" stroke-width="4"/>`;
    const crack = (x, y) => `<path d="M${f(x - r * 0.7)} ${f(y - r * 0.6)} l${f(r * 0.5)} ${f(r * 0.45)} l${f(-r * 0.15)} ${f(r * 0.35)} l${f(r * 0.6)} ${f(r * 0.5)}" fill="none" stroke="#4A3B2E" stroke-width="1.8"/>`;
    if (E.length === 1) { const [x, y] = E[0]; return `<path d="M${f(x - r)} ${f(y - 3)} L${f(x - r - 24)} ${f(y - 10)}" stroke="#4A3B2E" stroke-width="4"/>` + ring(x, y) + crack(x, y); }
    const [[ax, ay], [bx, by]] = E, mx = (ax + bx) / 2;
    return `<path d="M${f(ax + r)} ${f(ay - 2)} L${f(bx - r)} ${f(by - 2)}" stroke="#4A3B2E" stroke-width="4"/>` + ring(ax, ay) + ring(bx, by) + crack(bx, by)
      + `<rect x="${f(mx - 7)}" y="${f(ay - 8)}" width="14" height="11" rx="2" fill="#F4F1EA" stroke="${OL}" stroke-width="1.6" transform="rotate(-12 ${f(mx)} ${f(ay - 3)})"/>`;
  };
  ITEMS.disguise.draw = (c) => {
    const r = c.er, E = c.eyes, w = r * 2.4, h = r * 2;
    const fr = (x, y) => `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(h * 0.45)}" fill="#fff" fill-opacity=".15" stroke="#1F1A24" stroke-width="5"/>`;
    const brow = (x, y) => `<path d="M${f(x - w * 0.55)} ${f(y - h * 0.62)} Q${f(x)} ${f(y - h * 1.05)} ${f(x + w * 0.55)} ${f(y - h * 0.62)}" fill="none" stroke="#1F1A24" stroke-width="${f(r * 0.55)}" stroke-linecap="round"/>`;
    const mx = E.length > 1 ? (E[0][0] + E[1][0]) / 2 : E[0][0] + r * 1.4, my = E[0][1], ny = my + r * 2.55, mw = r * 2.1;
    const must = `<path d="M${f(mx)} ${f(ny - r * 0.2)} C${f(mx - mw * 0.3)} ${f(ny - r * 0.7)} ${f(mx - mw * 0.9)} ${f(ny - r * 0.5)} ${f(mx - mw)} ${f(ny + r * 0.1)} C${f(mx - mw * 0.75)} ${f(ny + r * 0.3)} ${f(mx - mw * 0.35)} ${f(ny + r * 0.45)} ${f(mx)} ${f(ny + r * 0.2)} C${f(mx + mw * 0.35)} ${f(ny + r * 0.45)} ${f(mx + mw * 0.75)} ${f(ny + r * 0.3)} ${f(mx + mw)} ${f(ny + r * 0.1)} C${f(mx + mw * 0.9)} ${f(ny - r * 0.5)} ${f(mx + mw * 0.3)} ${f(ny - r * 0.7)} ${f(mx)} ${f(ny - r * 0.2)}Z" fill="#2B1D1A" stroke="${OL}" stroke-width="2"/>`;
    const nose = `<ellipse cx="${f(mx)}" cy="${f(my + r * 1.5)}" rx="${f(r * 0.95)}" ry="${f(r * 1.15)}" fill="#F4A3A8" stroke="${OL}" stroke-width="3"/><ellipse cx="${f(mx - r * 0.3)}" cy="${f(my + r * 1.15)}" rx="${f(r * 0.25)}" ry="${f(r * 0.35)}" fill="#fff" opacity=".7"/>`;
    if (E.length === 1) { const [x, y] = E[0]; return brow(x, y) + fr(x, y) + must + nose; }
    const [[ax, ay], [bx, by]] = E;
    return brow(ax, ay) + brow(bx, by) + `<path d="M${f(ax + w / 2)} ${f(ay - 2)} L${f(bx - w / 2)} ${f(by - 2)}" stroke="#1F1A24" stroke-width="5"/>` + fr(ax, ay) + fr(bx, by) + must + nose;
  };
  ITEMS.bowtie.draw = (c) => {
    const [x, y] = c.neck, s = 16 * kOf(c);
    return `<path d="M${f(x)} ${f(y)} L${f(x - s * 1.6)} ${f(y - s * 0.8)} L${f(x - s * 1.6)} ${f(y + s * 0.8)}Z M${f(x)} ${f(y)} L${f(x + s * 1.6)} ${f(y - s * 0.8)} L${f(x + s * 1.6)} ${f(y + s * 0.8)}Z" fill="#E53950" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<rect x="${f(x - s * 0.4)}" y="${f(y - s * 0.45)}" width="${f(s * 0.8)}" height="${f(s * 0.9)}" rx="2.5" fill="#B8243A" stroke="${OL}" stroke-width="2.6"/>`
      + `<circle cx="${f(x - s * 1.05)}" cy="${f(y - s * 0.15)}" r="${f(s * 0.14)}" fill="#fff" opacity=".8"/><circle cx="${f(x + s * 1.05)}" cy="${f(y + s * 0.2)}" r="${f(s * 0.14)}" fill="#fff" opacity=".8"/>`;
  };
  ITEMS.chain.draw = (c) => {
    const [x, y] = c.neck, k = kOf(c), w = 34 * k, d = `M${f(x - w)} ${f(y - 4)} Q${f(x)} ${f(y + 44 * k)} ${f(x + w)} ${f(y - 4)}`;
    return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="${f(7 * k)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#F5C542" stroke-width="${f(4 * k)}" stroke-dasharray="${f(5 * k)} ${f(2.5 * k)}" stroke-linecap="round"/>`
      + star5(x, y + 30 * k, 12 * k, "#FFC93C") + `<circle cx="${f(x - 3 * k)}" cy="${f(y + 26 * k)}" r="${f(2 * k)}" fill="#fff"/>`;
  };
  ITEMS.bib.draw = (c) => {
    const [x, y] = c.neck, w = (c.body[2] - c.body[0]) * 0.5, h = w * 0.78, t = y + 6;
    return `<path d="M${f(x - w / 2)} ${f(t)} Q${f(x)} ${f(t + 14)} ${f(x + w / 2)} ${f(t)} L${f(x + w / 2)} ${f(t + h * 0.55)} Q${f(x + w / 2)} ${f(t + h)} ${f(x)} ${f(t + h)} Q${f(x - w / 2)} ${f(t + h)} ${f(x - w / 2)} ${f(t + h * 0.55)}Z" fill="#FDFBF5" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M${f(x - w / 2 + 4)} ${f(t + h * 0.38)} q${f(w / 4)} 8 ${f(w / 2 - 4)} 0 q${f(w / 4)} -8 ${f(w / 2 - 4)} 0" fill="none" stroke="#FF8FB0" stroke-width="2.4"/>`
      + `<path d="${blob(x - w * 0.18, t + h * 0.62, 6, 2, 7)}" fill="#E8913A" opacity=".85"/><path d="${blob(x + w * 0.2, t + h * 0.74, 4.5, 9, 7)}" fill="#8B5A2B" opacity=".8"/>`;
  };
  ITEMS.garlic.draw = (c) => {
    const [x, y] = c.neck, k = kOf(c), w = 38 * k, cy = y + 50 * k;
    const at = (t) => [(1 - t) * (1 - t) * (x - w) + 2 * (1 - t) * t * x + t * t * (x + w), (1 - t) * (1 - t) * (y - 2) + 2 * (1 - t) * t * cy + t * t * (y - 2)];
    let s = `<path d="M${f(x - w)} ${f(y - 2)} Q${f(x)} ${f(cy)} ${f(x + w)} ${f(y - 2)}" fill="none" stroke="#8C7B5A" stroke-width="${f(2.4 * k)}"/>`;
    for (const t of [0.14, 0.32, 0.5, 0.68, 0.86]) {
      const [bx, b0] = at(t), by = b0 + 8 * k, r = 9 * k;
      s += `<path d="M${f(bx)} ${f(by - r)} C${f(bx + r)} ${f(by - r * 0.6)} ${f(bx + r * 1.1)} ${f(by + r * 0.7)} ${f(bx)} ${f(by + r)} C${f(bx - r * 1.1)} ${f(by + r * 0.7)} ${f(bx - r)} ${f(by - r * 0.6)} ${f(bx)} ${f(by - r)}Z" fill="#F7F1E3" stroke="${OL}" stroke-width="${f(2.2 * k)}"/>`
        + `<path d="M${f(bx)} ${f(by - r * 0.7)} Q${f(bx - r * 0.3)} ${f(by + r * 0.2)} ${f(bx)} ${f(by + r * 0.85)}" fill="none" stroke="#C9A7D8" stroke-width="${f(1.6 * k)}"/>`
        + `<path d="M${f(bx)} ${f(by - r)} l${f(1.5 * k)} ${f(-5 * k)}" stroke="#8DB255" stroke-width="${f(2.2 * k)}" stroke-linecap="round"/>`;
    }
    return s;
  };
  // вещи в руке рисуются от точки хвата (0, 0): «стоячие» — вверх, «висячие» — вниз
  ITEMS.roses.draw = () => {
    const rose = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#E53950" stroke="${OL}" stroke-width="2.6"/><path d="M${x - 5} ${y + 1} q5 -8 10 0 q-4 5 -7 1" fill="none" stroke="#9E1B32" stroke-width="2"/>`;
    return `<path d="${leaf(-30, -48, -10, -60, 12)}" fill="#5DAA4A" stroke="${OL}" stroke-width="2.2"/><path d="${leaf(30, -48, 10, -60, 12)}" fill="#5DAA4A" stroke="${OL}" stroke-width="2.2"/>`
      + [[-24, -74], [24, -72], [2, -86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="${OL}" stroke-width="1.4"/>`).join("")
      + rose(-15, -64) + rose(15, -64) + rose(0, -72) + rose(-8, -52) + rose(9, -52)
      + `<path d="M-24 -46 L24 -46 L5 -6 L-5 -6Z" fill="#FFB3CF" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M-12 -40 L-3 -10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`
      + `<path d="M0 -20 q-12 -9 -13 1 q2 6 13 -1 q12 -9 13 1 q-2 6 -13 -1" fill="#FF5FA2" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
  };
  ITEMS.cup.draw = () => {
    const h = (s) => `<path d="M${s * 21} -58 q${s * 17} -1 ${s * 15} 13 q-2 12 ${s * -17} 13" fill="none" stroke="${OL}" stroke-width="8"/><path d="M${s * 21} -58 q${s * 17} -1 ${s * 15} 13 q-2 12 ${s * -17} 13" fill="none" stroke="#FFC93C" stroke-width="3.6"/>`;
    return h(-1) + h(1) + `<path d="M-23 -64 L23 -64 Q23 -31 0 -28 Q-23 -31 -23 -64Z" fill="#FFC93C" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<rect x="-5" y="-29" width="10" height="12" fill="#E8A600" stroke="${OL}" stroke-width="2.6"/><rect x="-17" y="-18" width="34" height="11" rx="3" fill="#8B5A2B" stroke="${OL}" stroke-width="2.6"/>`
      + star5(0, -48, 9, "#FFF6CC", 2) + `<path d="M-16 -58 q0 14 6 21" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
  };
  ITEMS.sock.draw = () => {
    const d = "M-8 3 L8 3 L9 41 Q10 55 -4 55 L-21 54 Q-30 49 -20 41 L-8 37Z";
    return `<path d="${d}" fill="#B9AE95" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M-8 10 L8 10 M-8 16 L8 16" stroke="#8C6E4A" stroke-width="3"/>`
      + `<path d="${blob(2, 30, 4, 4, 7)}" fill="#8C7A5E" opacity=".6"/><circle cx="-13" cy="48" r="3.8" fill="#E7A776" stroke="${OL}" stroke-width="1.6"/>`
      + stinkAt(-24, 30, 9) + stinkAt(20, 26, 9) + stinkAt(-2, -4, 7, 0.7);
  };
  ITEMS.fish.draw = () =>
    `<path d="M0 12 L-12 -2 Q0 5 12 -2 Z" fill="#7F9C8B" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>`
    + `<path d="M-12 40 L-21 30 L-13 52Z M12 40 L21 30 L13 52Z" fill="#7F9C8B" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`
    + `<ellipse cx="0" cy="44" rx="14" ry="32" fill="#9DB8A6" stroke="${OL}" stroke-width="3"/><ellipse cx="3" cy="48" rx="7" ry="22" fill="#C9DCCF"/>`
    + `<path d="M-7 28 l14 0 M-8 36 l16 0 M-8 44 l16 0" stroke="#7F9C8B" stroke-width="1.8" stroke-linecap="round"/>`
    + `<path d="M-7 58 l6 6 m0 -6 l-6 6" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="2" cy="73" rx="4" ry="2.6" fill="#5A3040"/>`
    + stinkAt(-22, 46, 9) + stinkAt(22, 40, 9) + fly(24, 66, 0.8);
  const HAND = 1.3;   // вещи в руке чуть крупнее, чтобы их было видно
  function drawItem(c, it) {
    if (it.slot !== "hand") return it.draw(c);
    const k = kOf(c) * (c.holdK || 1) * HAND, rot = it.hang ? 0 : c.holdRot || 0;
    return `<g transform="translate(${c.hold[0]} ${c.hold[1]}) rotate(${rot}) scale(${f(k * 100) / 100})">${it.draw(c)}</g>`;
  }

  // ---------------- герой целиком ----------------
  let uid = 0;
  // слои героя: ступень (lv от −5 до +5) и надетые вещи (wear — { слот: вещь })
  function parts(id, lv, wear) {
    const c = C[id], k = "ch" + (++uid);
    let back = "", front = "", top = "";
    for (const s of lv < 0 ? WORSE.slice(0, -lv) : BETTER.slice(0, lv)) { if (s.back) back += s.back(c, k); if (s.front) front += s.front(c); if (s.top) top += s.top(c); }
    let items = "";
    for (const sl of SLOTS) { const it = wear && ITEMS[wear[sl]]; if (it && it.slot === sl) items += drawItem(c, it); }
    const defs = imgFilter(k, lv);
    return { defs, back, front: front + items + top, filter: defs ? `url(#${k}f)` : "" };
  }
  // рамка: весь герой с полями, голова (кружки-аватарки) или место вещи (значок вещи)
  function viewBox(c, crop) {
    if (!crop) return `${-P} ${-PT} ${c.w + 2 * P} ${c.h + PT + PB}`;
    let cx, cy, s;
    if (crop === "head") { const t = topOf(c); s = Math.max(c.head[2] - c.head[0], c.head[3] - t) + 26; cx = (c.head[0] + c.head[2]) / 2; cy = (t + c.head[3]) / 2; }
    else {
      const it = ITEMS[crop], k = kOf(c);
      if (it.slot === "head") { s = c.hat[2] * 1.3; cx = c.hat[0]; cy = c.hat[1] + c.hat[2] * 0.12; }
      else if (it.slot === "eyes") { s = (c.face[2] - c.face[0]) * 1.05; cx = c.eyes.length > 1 ? (c.eyes[0][0] + c.eyes[1][0]) / 2 : c.eyes[0][0] + 4; cy = c.eyes[0][1] + c.er * 0.9; }
      else if (it.slot === "neck") { s = (c.body[2] - c.body[0]) * 0.85; cx = c.neck[0]; cy = c.neck[1] + s * 0.22; }
      else { const hk = k * (c.holdK || 1) * HAND, r = it.hang ? 0 : (c.holdRot || 0) * Math.PI / 180, d = it.hang ? -34 : 46; s = 112 * hk; cx = c.hold[0] + d * hk * Math.sin(r); cy = c.hold[1] - d * hk * Math.cos(r); }
    }
    return `${f(cx - s / 2)} ${f(cy - s / 2)} ${f(s)} ${f(s)}`;
  }
  function charSVG(id, lv, wear, crop) {
    const c = C[id]; if (!c) return "";
    const p = parts(id, lv || 0, wear || {});
    return `<svg class="chsvg" viewBox="${viewBox(c, crop)}" xmlns="http://www.w3.org/2000/svg"><defs>${p.defs}</defs>${p.back}`
      + `<image href="${c.img}" x="0" y="0" width="${c.w}" height="${c.h}"${p.filter ? ` filter="${p.filter}"` : ""}/>${p.front}</svg>`;
  }
  const itemThumb = (id, item) => charSVG(id, 0, { [ITEMS[item].slot]: item }, item);

  // ---------------- сундук ----------------
  const CHP = {
    good: { body: "#FF9EC4", lid: "#FFC2DA", band: "#E8B931", trim: "#FFF0B0", lock: "#FFE38A", in: "#FFF7C8" },
    bad: { body: "#8E9C62", lid: "#A9B678", band: "#5F5B3C", trim: "#CFCB9E", lock: "#A0946A", in: "#D7E59A" },
    lock: { body: "#C9CED8", lid: "#DDE2EA", band: "#9AA3B5", trim: "#F2F6FC", lock: "#E9EEF6", in: "#FFFFFF" },
  };
  function chestSVG(kind, open) {
    const c = CHP[kind];
    const lock = `<path d="M 100,112 C 84,100 84,86 94,86 Q 100,86 100,93 Q 100,86 106,86 C 116,86 116,100 100,112 Z" fill="${c.lock}" stroke="${OL}" stroke-width="4"/><circle cx="100" cy="96" r="3.5" fill="${OL}"/>`;
    const body = `<rect x="18" y="80" width="164" height="78" rx="10" fill="${c.body}" stroke="${OL}" stroke-width="5"/>`
      + `<rect x="42" y="80" width="16" height="78" fill="${c.band}" stroke="${OL}" stroke-width="4"/><rect x="142" y="80" width="16" height="78" fill="${c.band}" stroke="${OL}" stroke-width="4"/>`
      + (kind === "bad" ? `<path d="${blob(80, 132, 10, 2)}" fill="#C4D38A" opacity=".8"/><path d="${blob(120, 118, 7, 6)}" fill="#C4D38A" opacity=".8"/><path d="M 164,96 l -8,10 l 6,6 l -8,12" fill="none" stroke="${OL}" stroke-width="3"/>` : "");
    const deco = kind === "bad" ? stinkAt(30, 14, 10) + stinkAt(170, 10, 10) + fly(150, -2, 1.2) + `<path d="${blob(70, 50, 9, 3)}" fill="#C4D38A" opacity=".85"/>`
      : kind === "good" ? star4(28, 10, 9, "#FFD54A", true) + star4(176, 18, 7, "#FFD54A", true) + `<path d="${heartD(130, 46, 8)}" fill="#FF5C8A" stroke="${OL}" stroke-width="2.4"/>`
      : `<text x="100" y="62" text-anchor="middle" font-family="Mont, Arial, sans-serif" font-weight="900" font-size="40" fill="#fff" stroke="${OL}" stroke-width="4" paint-order="stroke">?</text>`;
    if (!open) return `<svg viewBox="0 -18 200 188" xmlns="http://www.w3.org/2000/svg">${body}`
      + `<path d="M 18,84 L 18,58 Q 18,16 100,16 Q 182,16 182,58 L 182,84 Z" fill="${c.lid}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`
      + `<path d="M 42,84 L 42,22 L 58,19 L 58,84 Z M 142,84 L 142,19 L 158,22 L 158,84 Z" fill="${c.band}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>`
      + `<path d="M 30,40 Q 60,24 90,22" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7"/>`
      + `<rect x="14" y="76" width="172" height="12" rx="5" fill="${c.trim}" stroke="${OL}" stroke-width="4"/>${deco}${lock}</svg>`;
    return `<svg viewBox="0 -18 200 188" xmlns="http://www.w3.org/2000/svg">`
      + `<path d="M 22,82 L 30,14 Q 100,0 170,14 L 178,82 Z" fill="${c.band}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>`
      + `<path d="M 34,76 L 40,24 Q 100,12 160,24 L 166,76 Z" fill="${c.lid}" stroke="${OL}" stroke-width="4"/>`
      + `<ellipse cx="100" cy="82" rx="78" ry="16" fill="${c.in}" stroke="${OL}" stroke-width="4"/><ellipse cx="100" cy="80" rx="60" ry="9" fill="#FFFFFF" opacity=".8"/>${body}`
      + `<rect x="14" y="76" width="172" height="12" rx="5" fill="${c.trim}" stroke="${OL}" stroke-width="4"/>${lock}</svg>`;
  }

  // ---------------- что говорят герои ----------------
  const SAY = {
    stas: {
      hi: ["Ну что, Клава, решай…", "Только без фокусов!"],
      up: ["Клава, ты это видишь?", "Я снова в форме!", "Снежана, смотри, какой я!"],
      down: ["За что?!", "Это всё Клава подстроила…", "До свадьбы заживёт… наверное"],
      top: "Я — мечта! Клава, ты многое потеряла", bottom: "Кажется, свадьбу отменят…",
      good: ["Мне идёт!", "Снежана, смотри!"], bad: ["Это мне?! Серьёзно?!", "Снимите это с меня!"],
    },
    zoya: {
      hi: ["Деточка, только аккуратно!", "Сорок лет стригу — всякое видала"],
      up: ["Сорок лет так не сияла!", "Клавдия, учись!", "Вот это укладочка!"],
      down: ["Деточка, это что за безобразие?!", "В моё время так не ходили!", "Где моя швабра?.."],
      top: "Королева салона «Локон»!", bottom: "Всё, ухожу на пенсию… второй раз",
      good: ["Ну наконец-то вещь со вкусом!", "Ой, я как в молодости!"], bad: ["Деточка, я это носить не буду!", "Это что, из 1978 года?"],
    },
    zhora: {
      hi: ["Пр-р-ривет!", "Жор-р-ра тут!"],
      up: ["Жор-р-ра кр-р-расавчик!", "Кр-р-расота!", "Жор-р-ра — звезда!"],
      down: ["Пр-р-ровал! Пр-р-ровал!", "Кар-р-раул!", "Жор-р-ра обиделся!"],
      top: "Жор-р-ра — король!", bottom: "Жор-р-ра — чучело! Чучело!",
      good: ["Жор-р-ра доволен!", "Кр-р-расота!"], bad: ["Фу-у-у! Фу-у-у!", "Убер-р-рите это!"],
    },
    snezhana: {
      hi: ["Только не испорти мне сторис!", "Привет, подписчики!"],
      up: ["Срочно в сторис!", "Подписчики будут в восторге!", "Минус пять кило — плюс сто лайков!"],
      down: ["Только не в сторис!", "Мои подписчики не должны это видеть!", "Где мой фитнес-браслет?.."],
      top: "Я — фитнес-богиня!", bottom: "Отписываются… все отписываются!",
      good: ["В сторис! Срочно!", "Это же тренд!"], bad: ["Только не на камеру!", "Это что, рекламная интеграция?!"],
    },
    misha: {
      hi: ["Привет! Я с посылкой", "Включаю музыку!"],
      up: ["Сет будет огонь!", "Посылка доставлена — красота тоже!", "Клава, это для тебя!"],
      down: ["Посылка… потерялась…", "Пульт сломался, кеды промокли…", "Сегодня без музыки…"],
      top: "Диджей-звезда на всю свадьбу!", bottom: "Меня уволили из диджеев и курьеров…",
      good: ["Огонь! Беру на сет!", "Вот это доставка!"], bad: ["Это точно не моя посылка…", "Верните отправителю!"],
    },
  };

  // ---------------- состояние и цены ----------------
  const STEP = [200, 400, 700, 1100, 1600];   // шаг между ступенями 0↔1, 1↔2 … 4↔5 — в любую сторону
  const CHEST = 400;                          // сундук героя: одна новая вещь
  let api = null, scr = null, cur = "stas", busy = false, timers = [], full = false, sayT = null;
  const $ = (id) => document.getElementById(id);
  const S = () => api.S();
  const fmt = (n) => n.toLocaleString("ru-RU");
  const later = (ms, fn) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const stepCost = (lv, d) => STEP[Math.max(Math.abs(lv), Math.abs(lv + d)) - 1];
  // герой в сохранении: lv — ступень, n — сколько шагов и сундуков куплено (только растёт), own — вещи, wear — что надето
  function st(id) {
    const s = S(); if (!s.chars || typeof s.chars !== "object") s.chars = {};
    let o = s.chars[id];
    if (!o || typeof o !== "object") o = s.chars[id] = { lv: 0, n: 0, own: [], wear: {} };
    if (!Array.isArray(o.own)) o.own = [];
    if (!o.wear || typeof o.wear !== "object") o.wear = {};
    o.lv = Math.max(-5, Math.min(5, Math.round(Number(o.lv) || 0)));
    return o;
  }
  const left = (id, good) => (good ? GOOD : BAD).filter((x) => !st(id).own.includes(x));
  const lvName = (id, lv) => (lv === 0 ? "Как в сериале" : (lv < 0 ? WORSE[-lv - 1] : BETTER[lv - 1]).name[C[id].f ? 1 : 0]);
  function lvTag(id) { const lv = st(id).lv; return `${lv < 0 ? "😈 " : lv > 0 ? "✨ " : ""}${lvName(id, lv)}${lv ? ` ${lv > 0 ? "+" : "−"}${Math.abs(lv)}` : ""}`; }
  const avatar = (id) => { const o = st(id); return charSVG(id, o.lv, o.wear, "head"); };

  // ---------------- вкладка «Герои» (список) ----------------
  function panel() {
    let h = `<div class="card hr-intro"><b>🎭 Герои сериала</b><div class="sub">Сделай героя лучше или хуже — решать тебе! А в его сундуке вещи: пока герой лучше, выпадают хорошие ✨, пока хуже — плохие 😈</div></div>`;
    for (const id of ORDER) {
      const c = C[id], o = st(id);
      h += `<button class="hr-row" data-act="hero" data-v="${id}"><div class="hr-ava">${avatar(id)}</div>
        <div class="pn"><b>${c.name}</b><div class="sub">${c.who}</div>
          <div class="hr-tags"><span class="hr-tag${o.lv < 0 ? " bad" : o.lv > 0 ? " good" : ""}">${lvTag(id)}</span><span class="hr-tag">🎁 ${o.own.length} / ${GOOD.length + BAD.length}</span></div></div><i>›</i></button>`;
    }
    return h;
  }

  // ---------------- окно героя ----------------
  function open(id) {
    if (id && C[id]) cur = id;
    if (!scr) {
      scr = document.createElement("div"); scr.id = "heroScreen"; scr.className = "gs hr"; scr.hidden = true;
      document.body.appendChild(scr);
      scr.addEventListener("click", onClick);
    }
    if (scr.hidden) {
      scr.hidden = false; document.body.classList.add("gs-on"); tgEnter();
      scr.innerHTML = `<div class="gs-in sl-in">
        <div class="gs-top"><button class="gs-x" data-h="close">✕ Закрыть</button><div class="sl-title">ПЕРСОНАЖИ</div>
          <div class="wr-pills"><div class="pill"><span>❤️</span><b id="hrLikes"></b></div></div></div>
        <div class="hr-pick" id="hrPick"></div>
        <div class="sl-body" id="hrBody"></div><div id="hrOv"></div></div>`;
      scr.classList.remove("in"); void scr.offsetWidth; scr.classList.add("in");
      SND.sfx("whoosh");
    }
    draw();
    later(350, () => say(pick(SAY[cur].hi)));
  }
  function draw() {
    const c = C[cur];
    $("hrPick").innerHTML = ORDER.map((id) => `<button class="${id === cur ? "on" : ""}" data-h="pick" data-v="${id}">${avatar(id)}<span>${C[id].short}</span></button>`).join("");
    $("hrBody").innerHTML = `<div class="wr-scroll hr-scroll" id="hrScroll">
      <div class="hr-stage" id="hrStage"><div class="hr-art" id="hrArt"><svg class="chsvg" viewBox="${viewBox(c)}" xmlns="http://www.w3.org/2000/svg">`
      + `<defs id="hrDefs"></defs><g id="hrBack"></g><image id="hrImg" href="${c.img}" x="0" y="0" width="${c.w}" height="${c.h}"/><g id="hrFront"></g></svg></div>
        <div class="hr-say" id="hrSay" hidden></div></div>
      <div class="hr-who"><b>${c.name}</b><span>${c.who}</span></div>
      <div class="hr-ctl" id="hrCtl"></div>
      <div class="hr-items"><div class="hr-sec">Вещи ${c.gen} — нажми, чтобы надеть или снять</div><div class="hr-grid" id="hrGrid"></div></div>
      <button class="hr-greet" data-h="greet"><i>🎅</i><span><b>Видео-поздравление от Клавы</b>Мультик с именем и фото ребёнка</span></button>
    </div>`;
    paint(); drawCtl(); drawGrid(); updatePills();
  }
  // герой на сцене: меняются только слои поверх картинки, сама картинка не перезагружается
  function paint() {
    const o = st(cur), p = parts(cur, o.lv, o.wear);
    $("hrDefs").innerHTML = p.defs; $("hrBack").innerHTML = p.back; $("hrFront").innerHTML = p.front;
    const img = $("hrImg"); if (p.filter) img.setAttribute("filter", p.filter); else img.removeAttribute("filter");
    $("hrStage").className = "hr-stage" + (o.lv < 0 ? " bad" : o.lv > 0 ? " good" : "");
    const b = scr.querySelector(`.hr-pick [data-v="${cur}"]`); if (b) b.innerHTML = `${avatar(cur)}<span>${C[cur].short}</span>`;
  }
  function drawCtl() {
    const c = C[cur], lv = st(cur).lv, dn = lv > -5, up = lv < 5;
    let m = "";
    for (let i = -5; i <= 5; i++) m += i === 0 ? `<i class="z${lv === 0 ? " cur" : ""}"></i>` : `<i class="${i < 0 ? "neg" : "pos"}${(i < 0 && i >= lv) || (i > 0 && i <= lv) ? " on" : ""}${i === lv ? " cur" : ""}"></i>`;
    const kind = lv > 0 ? "good" : lv < 0 ? "bad" : "lock", good = lv > 0, l = lv ? left(cur, good).length : 0, tot = good ? GOOD.length : BAD.length;
    const sub = !lv ? `Сначала улучши или ухудши ${c.acc} — от этого зависит, какие вещи выпадут`
      : good ? `${c.name} сейчас лучше — выпадают хорошие вещи ✨` : `${c.name} сейчас хуже — выпадают плохие вещи 😈`;
    $("hrCtl").innerHTML = `<div class="hr-meter"><span>😈</span>${m}<span>✨</span></div>
      <div class="hr-lv">${lvTag(cur)}</div>
      <div class="hr-btns"><button class="btn hr-b down" data-h="step" data-v="-1" ${dn ? "" : "disabled"}>😈 Ухудшить<small>${dn ? fmt(stepCost(lv, -1)) + " ❤️" : "хуже некуда"}</small></button>
        <button class="btn hr-b up" data-h="step" data-v="1" ${up ? "" : "disabled"}>✨ Улучшить<small>${up ? fmt(stepCost(lv, 1)) + " ❤️" : "лучше некуда"}</small></button></div>
      <div class="hr-ch ${kind}"><div class="wr-ch-art">${chestSVG(kind, false)}</div>
        <div class="wr-ch-txt"><b>Сундук ${c.gen}</b><div class="sub">${sub}</div>
          ${lv ? `<div class="wr-prog"><i style="width:${Math.round((tot - l) / tot * 100)}%"></i><span>${good ? "Хорошие" : "Плохие"}: ${tot - l} из ${tot}</span></div>`
            + (l ? `<button class="btn ${good ? "ready" : "hr-bad"} wr-open" data-h="chest">Открыть · ${fmt(CHEST)} ❤️</button>` : `<div class="wr-done">✓ ${good ? "Все хорошие" : "Все плохие"} вещи собраны!</div>`) : ""}</div></div>`;
  }
  function drawGrid() {
    const o = st(cur), mine = o.own.filter((id) => ITEMS[id]);
    $("hrGrid").innerHTML = mine.length ? mine.slice().reverse().map((id) => {
      const it = ITEMS[id];
      return `<button class="hr-it ${it.good ? "good" : "bad"}${o.wear[it.slot] === id ? " on" : ""}" data-h="item" data-v="${id}">${itemThumb(cur, id)}<span>${it.name}</span></button>`;
    }).join("") : `<div class="hr-empty">Пока пусто — открой сундук ${C[cur].gen} 🎁</div>`;
  }
  function markWorn() { const o = st(cur); scr.querySelectorAll(".hr-it[data-v]").forEach((b) => b.classList.toggle("on", o.wear[ITEMS[b.dataset.v].slot] === b.dataset.v)); }
  function updatePills() { if ($("hrLikes")) $("hrLikes").textContent = fmt(S().likes); }
  function say(t) {
    const el = $("hrSay"); if (!el || !t) return;
    el.innerHTML = `<b>${C[cur].short}:</b> ${t}`; el.hidden = false;
    el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop");
    clearTimeout(sayT); sayT = setTimeout(() => { const e = $("hrSay"); if (e) e.hidden = true; }, 3400);
  }
  function jolt(up) { const a = $("hrArt"); if (!a) return; a.classList.remove("shine", "poof"); void a.offsetWidth; a.classList.add(up ? "shine" : "poof"); }

  function step(d) {
    if (busy) return;
    const o = st(cur), lv = o.lv, to = lv + d;
    if (to < -5 || to > 5) return;
    if (!api.spendLikes(stepCost(lv, d))) { updatePills(); return; }
    o.lv = to; o.n = (Number(o.n) || 0) + 1; api.save();
    updatePills(); paint(); drawCtl(); jolt(d > 0);
    const L = SAY[cur];
    if (to === 5) { say(L.top); SND.sfx("fanfare"); api.confetti(40); api.haptic("success"); }
    else if (to === -5) { say(L.bottom); SND.sfx("sad_trombone"); api.haptic("error"); }
    else if (d > 0) { say(pick(L.up)); SND.sfx("magic", { vol: 0.6 }); SND.sfx("sparkle", { vol: 0.5 }); if (to > 0) api.confetti(12); api.haptic("light"); }
    else { say(pick(L.down)); SND.sfx("boing", { vol: 0.7 }); api.haptic("light"); }
    if (cur === "zhora") SND.sfx("squawk", { vol: 0.5 });
  }
  function toggle(id) {
    const o = st(cur), it = ITEMS[id]; if (!it || !o.own.includes(id)) return;
    const on = o.wear[it.slot] !== id;
    if (on) o.wear[it.slot] = id; else delete o.wear[it.slot];
    api.save(); paint(); markWorn();
    SND.sfx(on ? "pop" : "flip", { vol: 0.6, rate: 0.95 + Math.random() * 0.2 }); api.haptic("light");
    if (on) { jolt(it.good); say(pick(it.good ? SAY[cur].good : SAY[cur].bad)); }
  }
  function openChest() {
    if (busy) return;
    const o = st(cur), lv = o.lv;
    if (!lv) { api.toast(`Сначала улучши или ухудши ${C[cur].acc}`); return; }
    const good = lv > 0, pool = left(cur, good);
    if (!pool.length) { api.toast(good ? "Все хорошие вещи уже собраны ✨" : "Все плохие вещи уже собраны 😈"); return; }
    if (!api.spendLikes(CHEST)) { updatePills(); return; }
    const id = pool[Math.floor(Math.random() * pool.length)], kind = good ? "good" : "bad";
    o.own.push(id); o.n = (Number(o.n) || 0) + 1; api.saveNow();
    busy = true; updatePills();
    $("hrOv").innerHTML = `<div class="wr-ov"><div class="wr-rev"><div class="wr-chest shake">${chestSVG(kind, false)}</div><div class="wr-tap">Открываем…</div></div></div>`;
    SND.sfx("crinkle", { vol: 0.7 }); SND.sfx("boing", { vol: 0.4 }); api.haptic("light");
    later(900, () => {
      const it = ITEMS[id], more = left(cur, good).length;
      $("hrOv").innerHTML = `<div class="wr-ov"><div class="wr-rev">
        <div class="wr-rays ${good ? "wr-g" : "hr-bad"}"></div><div class="wr-chest opened">${chestSVG(kind, true)}</div>
        <div class="wr-got ${good ? "wr-g" : "hr-bad"}"><div class="wr-got-th">${itemThumb(cur, id)}</div><div class="wr-tier">${good ? "хорошая вещь ✨" : "плохая вещь 😈"}</div><b>${it.icon} ${it.name}</b></div>
        <div class="wr-acts"><button class="btn big go" data-h="wearGot" data-v="${id}">Надеть на ${C[cur].acc}</button>
          ${more ? `<button class="btn" data-h="again">Ещё раз · ${fmt(CHEST)} ❤️</button>` : `<div class="wr-done">${good ? "Все хорошие" : "Все плохие"} вещи собраны! 🎉</div>`}
          <button class="btn link" data-h="ovClose">Потом</button></div></div></div>`;
      if (good) { SND.sfx("sparkle"); SND.sfx("pop", { rate: 1.1 }); api.confetti(24); } else { SND.sfx("flip"); SND.sfx("boing", { vol: 0.6, rate: 0.8 }); }
      if (cur === "zhora") SND.sfx("squawk", { vol: 0.5 });
      api.haptic("success");
      busy = false;
      drawCtl(); drawGrid();
    });
  }
  function wearGot(id) {
    const o = st(cur), it = ITEMS[id]; if (!it || !o.own.includes(id)) return;
    o.wear[it.slot] = id; api.save(); paint(); markWorn();
    const sc = $("hrScroll"); if (sc) sc.scrollTo({ top: 0, behavior: "smooth" });
    SND.sfx("magic"); api.haptic("success"); jolt(it.good);
    later(250, () => say(pick(it.good ? SAY[cur].good : SAY[cur].bad)));
  }
  function onClick(e) {
    const b = e.target.closest("[data-h]"); if (!b || b.disabled) return;
    const v = b.dataset.v;
    switch (b.dataset.h) {
      case "close": back(); break;
      case "pick":
        if (busy || v === cur || !C[v]) return;
        cur = v; SND.sfx("click", { vol: 0.35 }); clearTimeout(sayT); draw(); say(pick(SAY[cur].hi));
        if (cur === "zhora") SND.sfx("squawk", { vol: 0.5 });
        break;
      case "step": step(+v); break;
      case "chest": openChest(); break;
      case "again": closeOv(); openChest(); break;
      case "item": toggle(v); break;
      case "wearGot": closeOv(); wearGot(v); break;
      case "ovClose": closeOv(); break;
      case "greet": api.greet(); break;
    }
  }
  function closeOv() { if ($("hrOv")) $("hrOv").innerHTML = ""; }
  function stopAll() { timers.forEach(clearTimeout); timers = []; clearTimeout(sayT); busy = false; }
  function back() { if ($("hrOv") && $("hrOv").innerHTML) { if (!busy) closeOv(); return; } close(); }
  function close() {
    if (!scr || scr.hidden) return;
    stopAll();
    scr.hidden = true; scr.innerHTML = "";
    document.body.classList.remove("gs-on");
    tgLeave();
    api.onClose();
  }
  function refresh() { if (scr && !scr.hidden) { updatePills(); drawCtl(); } }
  function tgEnter() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (tg.isVersionAtLeast("8.0") && /^(ios|android)$/.test(tg.platform) && !tg.isFullscreen) { tg.requestFullscreen(); full = true; } } catch (e) { }
    try { tg.BackButton.onClick(back); tg.BackButton.show(); } catch (e) { }
  }
  function tgLeave() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (full && tg.isFullscreen) tg.exitFullscreen(); } catch (e) { }
    full = false;
    try { tg.BackButton.offClick(back); tg.BackButton.hide(); } catch (e) { }
  }

  window.KlavaChars = {
    C, ITEMS, WORSE, BETTER, ORDER, charSVG, itemThumb, chestSVG, panel, open, close, refresh,
    init: (a) => { api = a; }, isOpen: () => !!scr && !scr.hidden,
    // прогресс для сравнения сохранений: только то, что растёт (купленные шаги и вещи)
    prog: (chars) => (chars && typeof chars === "object" ? Object.values(chars).reduce((a, o) => a + (o && typeof o === "object" ? (Number(o.n) || 0) + (Array.isArray(o.own) ? o.own.length : 0) : 0), 0) : 0),
  };
})();

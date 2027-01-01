// «Цветочный» — 3D-игра про Клавин цветочный магазин на острове (обновление 10.12).
// Клава — бумажная фигурка с тем же образом, что в салоне и гардеробе (сначала в форме цветочницы).
// Цикл: семена у тележки → грядки на полянках и в теплицах → цветы растут по времени → собрать →
// оформить букет за столом флориста → отдать клиенту (герои сериала) → монетки → новые сорта, грядки, теплицы.
// Экономика посчитана симуляцией: активная игрок (5 заходов по 15 мин в день) покупает всё примерно за 30 дней.
// Всё за 💎 — 8 000: i-е улучшение (по возрастанию цены) стоит 5·(2i−1) 💎. Бусты — по уровню цветов.
// three.js (three.module.min.js, r170) грузится только при первом открытии.
(function () {
  "use strict";
  const VER = "20261210";
  let api = null, T = null;

  // ---------------- цветы ----------------
  // grow — секунды; seed — монет за пакет семян на одну грядку; val — монет за цветок в букете
  const FL = [
    { id: "daisy", name: "Ромашки", gen: "ромашек", grow: 60, seed: 1, val: 1, c: "#FFFFFF", m: "#FFC93C" },
    { id: "tulip", name: "Тюльпаны", gen: "тюльпанов", grow: 180, seed: 3, val: 2, c: "#FF6F9F", m: "#FFB3CB" },
    { id: "sunflower", name: "Подсолнухи", gen: "подсолнухов", grow: 420, seed: 6, val: 4, c: "#FFC83A", m: "#7A4A26" },
    { id: "lavender", name: "Лаванда", gen: "лаванды", grow: 900, seed: 10, val: 7, c: "#A98CEB", m: "#CDB9F6" },
    { id: "peony", name: "Пионы", gen: "пионов", grow: 1800, seed: 18, val: 12, c: "#FF9CC2", m: "#FFD3E4" },
    { id: "hydrangea", name: "Гортензии", gen: "гортензий", grow: 3600, seed: 30, val: 20, c: "#8DB6FF", m: "#C6B2FF" },
    { id: "rose", name: "Розы", gen: "роз", grow: 7200, seed: 50, val: 34, c: "#FF4D6D", m: "#C9184A" },
    { id: "lily", name: "Лилии", gen: "лилий", grow: 10800, seed: 80, val: 55, c: "#FFF4F8", m: "#FF8FB1" },
    { id: "orchid", name: "Орхидеи", gen: "орхидей", grow: 18000, seed: 135, val: 90, c: "#E4A4FF", m: "#B5179E" },
    { id: "star", name: "Звёздные розы", gen: "звёздных роз", grow: 28800, seed: 225, val: 150, c: "#A9E4FF", m: "#FFFFFF" },
  ];
  const YIELD = 5;

  // ---------------- улучшения ----------------
  // [id, раздел, название, описание, цена в монетках, нужно сначала, эффект]; в списке — по возрастанию цены
  const g6 = (p) => [0, 1, 2, 3, 4, 5].map((i) => p + "_" + i);
  const UPL = [
    ["p4", "plot", "Четвёртая грядка", "Полянка у лавки", 15, [], { plots: ["m1_3"] }],
    ["v2", "var", "Тюльпаны", "Новый сорт: растут 3 минуты, вдвое дороже ромашек", 40, [], { tier: 2 }],
    ["p5", "plot", "Пятая грядка", "Полянка у лавки", 70, ["p4"], { plots: ["m1_4"] }],
    ["v3", "var", "Подсолнухи", "Растут 7 минут, цветок — 4 монетки", 100, ["v2"], { tier: 3 }],
    ["p6", "plot", "Шестая грядка", "Полянка у лавки", 190, ["p5"], { plots: ["m1_5"] }],
    ["shop2", "shop", "Витрина с горшками", "Лавка ур. 2: ещё один клиент в очереди, букеты пышнее и на 10% дороже", 275, [], { shop: 2 }],
    ["well1", "speed", "Колодец", "Все цветы растут на 10% быстрее", 350, [], { speed: 0.1 }],
    ["v4", "var", "Лаванда", "Растёт 15 минут, цветок — 7 монеток", 400, ["v3"], { tier: 4 }],
    ["m2", "plot", "Солнечная поляна", "Новая поляна за лавкой: сразу 2 грядки", 500, ["p6"], { plots: ["m2_0", "m2_1"] }],
    ["p8", "plot", "Ещё 2 грядки", "Солнечная поляна", 750, ["m2"], { plots: ["m2_2", "m2_3"] }],
    ["bee1", "yield", "Пасека", "Пчёлы опыляют: +1 цветок с каждой грядки", 950, [], { yld: 1 }],
    ["v5", "var", "Пионы", "Растут 30 минут, цветок — 12 монеток", 1000, ["v4"], { tier: 5 }],
    ["p10", "plot", "Ещё 2 грядки", "Солнечная поляна", 1500, ["p8"], { plots: ["m2_4", "m2_5"] }],
    ["shop3", "shop", "Вывеска с фонариками", "Лавка ур. 3: ещё клиент, букеты пышнее и на 10% дороже", 2000, ["shop2"], { shop: 3 }],
    ["gh1", "gh", "Теплица", "4 грядки под стеклом: всё растёт вдвое быстрее", 2750, [], { plots: g6("g1").slice(0, 4) }],
    ["wrap1", "wrap", "Крафт-бумага и ленты", "Букеты дороже на 15%", 3000, [], { price: 0.15 }],
    ["v6", "var", "Гортензии", "Растут час, цветок — 20 монеток", 3750, ["v5"], { tier: 6 }],
    ["well2", "speed", "Поливалки", "Цветы растут ещё на 10% быстрее", 7000, ["well1"], { speed: 0.1 }],
    ["m3", "plot", "Озёрная поляна", "Поляна у пруда: сразу 2 грядки", 8750, ["p10"], { plots: ["m3_0", "m3_1"] }],
    ["shop4", "shop", "Цветочная арка", "Лавка ур. 4: ещё клиент, букеты пышнее и на 10% дороже", 9500, ["shop3"], { shop: 4 }],
    ["v7", "var", "Розы", "Растут 2 часа, цветок — 34 монетки", 12500, ["v6"], { tier: 7 }],
    ["p14", "plot", "Ещё 2 грядки", "Озёрная поляна", 17500, ["m3"], { plots: ["m3_2", "m3_3"] }],
    ["gh1b", "gh", "Пристройка к теплице", "+2 грядки в теплице", 22500, ["gh1"], { plots: ["g1_4", "g1_5"] }],
    ["bee2", "yield", "Новые ульи", "Ещё +1 цветок с каждой грядки", 25000, ["bee1"], { yld: 1 }],
    ["wrap2", "wrap", "Шёлковые ленты", "Букеты дороже ещё на 15%", 30000, ["wrap1"], { price: 0.15 }],
    ["p16", "plot", "Ещё 2 грядки", "Озёрная поляна", 32500, ["p14"], { plots: ["m3_4", "m3_5"] }],
    ["v8", "var", "Лилии", "Растут 3 часа, цветок — 55 монеток", 40000, ["v7"], { tier: 8 }],
    ["gh2", "gh", "Вторая теплица", "4 грядки под стеклом: всё растёт вдвое быстрее", 47500, ["gh1"], { plots: g6("g2").slice(0, 4) }],
    ["shop5", "shop", "Кофейный столик", "Лавка ур. 5: ещё клиент, букеты пышнее и на 10% дороже", 60000, ["shop4"], { shop: 5 }],
    ["well3", "speed", "Фонтан", "Цветы растут ещё на 10% быстрее", 65000, ["well2"], { speed: 0.1 }],
    ["gh2b", "gh", "Пристройка ко второй теплице", "+2 грядки", 72500, ["gh2"], { plots: ["g2_4", "g2_5"] }],
    ["v9", "var", "Орхидеи", "Растут 5 часов, цветок — 90 монеток", 80000, ["v8"], { tier: 9 }],
    ["bee3", "yield", "Королевская пасека", "Ещё +1 цветок с каждой грядки", 120000, ["bee2"], { yld: 1 }],
    ["wrap3", "wrap", "Подарочные коробки", "Букеты дороже ещё на 15%", 150000, ["wrap2"], { price: 0.15 }],
    ["gh3", "gh", "Хрустальная оранжерея", "4 грядки под стеклом: всё растёт вдвое быстрее", 190000, ["gh2"], { plots: g6("g3").slice(0, 4) }],
    ["shop6", "shop", "Балкон с цветами", "Лавка ур. 6: ещё клиент, букеты пышнее и на 10% дороже", 220000, ["shop5"], { shop: 6 }],
    ["gh3b", "gh", "Пристройка к оранжерее", "+2 грядки", 240000, ["gh3"], { plots: ["g3_4", "g3_5"] }],
    ["v10", "var", "Звёздные розы", "Волшебный сорт: светятся! Растут 8 часов, цветок — 150 монеток", 280000, ["v9"], { tier: 10 }],
    ["lamp", "speed", "Солнечные лампы", "В теплицах всё растёт ещё на 25% быстрее", 380000, ["gh1"], { ghspeed: 0.25 }],
    ["shop7", "shop", "Цветочный дом мечты", "Лавка ур. 7 — самая красивая на острове: ещё клиент, букеты дороже на 10%", 550000, ["shop6"], { shop: 7 }],
  ];
  const UP = UPL.map((u, i) => ({ id: u[0], cat: u[1], name: u[2], desc: u[3], coins: u[4], req: u[5], eff: u[6], gems: 5 * (2 * i + 1), n: i + 1 }));
  const UPBY = Object.fromEntries(UP.map((u) => [u.id, u]));
  const CAT_ICON = { plot: "🌱", var: "🌷", shop: "🏪", speed: "💧", yield: "🐝", wrap: "🎀", gh: "🏡", cup: "☕", can: "🚿", boat: "⛵", deco: "✨" };

  // ---------------- набережная: второй остров за мостом (обновление 25.12) ----------------
  // [id, раздел, название, описание, монетки, 💎, нужно сначала, что даёт]. Старый список не трогаем: от места в нём зависят цены в 💎.
  // Цена в 💎 — как у улучшений лавки за столько же монеток.
  const TOWNL = [
    ["cafe", "cup", "Кофейня", "Два столика у воды: гости пьют кофе, а в вазочку просят твои цветы", 150, 45, [], { seats: 2 }],
    ["can", "can", "Большая лейка", "Поливает сразу все грядки рядом с Клавой", 350, 70, [], { can: 1 }],
    ["tray2", "cup", "Поднос на 2 чашки", "Клава носит сразу два заказа", 500, 80, ["cafe"], { tray: 2 }],
    ["tab3", "cup", "Третий столик", "Ещё один гость на веранде", 900, 100, ["cafe"], { seats: 3 }],
    ["boat1", "boat", "Корзины для кораблика", "Кораблик платит на 25% больше", 1600, 125, [], { boat: 0.25 }],
    ["mach", "cup", "Новая кофемашина", "Кофе готовится почти вдвое быстрее и стоит на 15% дороже", 2600, 140, ["cafe"], { brew: 1500, cup: 0.15 }],
    ["tab4", "cup", "Четвёртый столик", "Ещё один гость на веранде", 5500, 170, ["tab3"], { seats: 4 }],
    ["cake", "cup", "Витрина с пирожными", "К кофе берут десерт: чек больше на 25%", 9000, 190, ["mach"], { cup: 0.25 }],
    ["lights", "deco", "Гирлянды над верандой", "Огоньки над столиками: гости приходят в полтора раза чаще", 14000, 205, ["cafe"], { guest: 0.65 }],
    ["tray3", "cup", "Поднос на 3 чашки", "Клава носит сразу три заказа", 20000, 220, ["tray2"], { tray: 3 }],
    ["boat2", "boat", "Парус с сердечком", "Кораблик возвращается вдвое быстрее", 28000, 240, ["boat1"], { boatMin: 20 }],
    ["tab5", "cup", "Пятый столик", "Ещё один гость на веранде", 40000, 265, ["tab4"], { seats: 5 }],
    ["syrup", "cup", "Фирменные сиропы", "Напитки дороже ещё на 25%", 60000, 290, ["cake"], { cup: 0.25 }],
    ["heart", "deco", "Сердце из цветов", "Фотозона на площади: за идеальное сердечко на пенке платят вдвое", 90000, 310, ["lights"], { tip: 2 }],
    ["tray4", "cup", "Поднос на 4 чашки", "Клава носит сразу четыре заказа", 130000, 330, ["tray3"], { tray: 4 }],
    ["tab6", "cup", "Столик у самой воды", "Шестой гость и лучший вид на море", 180000, 345, ["tab5"], { seats: 6 }],
    ["boat3", "boat", "Праздничный кораблик", "Кораблик платит ещё на 50% больше", 260000, 360, ["boat2"], { boat: 0.5 }],
    ["light", "deco", "Маяк", "Виден всему морю: в лавке и в кофейне всё дороже на 10%", 450000, 385, ["heart"], { all: 1.1 }],
  ];
  const TU = TOWNL.map((u) => ({ id: u[0], cat: u[1], name: u[2], desc: u[3], coins: u[4], gems: u[5], req: u[6], eff: u[7], town: 1 }));
  const TUBY = Object.fromEntries(TU.map((u) => [u.id, u]));
  // напитки: к чашке — два цветка этого сорта в вазочку. [название, что принести, цвет напитка, цвет пенки]
  const CUPS = [
    ["Капучино", "капучино", "#B98A5E", "#FFF3E2"], ["Ромашковый чай", "ромашковый чай", "#F6D36B", "#FFF3BF"], ["Какао с зефиром", "какао с зефиром", "#9A6A4A", "#FFE3EE"],
    ["Латте с халвой", "латте с халвой", "#D9A766", "#FFF0D2"], ["Лавандовый раф", "лавандовый раф", "#C9B3F2", "#F1E9FF"], ["Малиновый чай", "малиновый чай", "#F0709B", "#FFD6E5"],
    ["Голубая матча", "голубую матчу", "#8DC6F2", "#E3F4FF"], ["Розовый латте", "розовый латте", "#FF9CB8", "#FFE9F0"], ["Ванильный раф", "ванильный раф", "#F3DDB0", "#FFFBEF"],
    ["Ягодный лимонад", "ягодный лимонад", "#C77DDB", "#F6DFFF"], ["Звёздное какао", "звёздное какао", "#8FD8F2", "#FFFFFF"],
  ];
  const CUP_FL = 2;   // цветов в вазочку к одной чашке
  // бабочки для альбома: [id, имя, крылья, узор, редкость 0–3]
  const BF = [
    ["lemon", "Лимонница", "#FFE45E", "#FFC21F", 0], ["cabbage", "Капустница", "#FFFFFF", "#B9C3D3", 0], ["blue", "Голубянка", "#8FC4FF", "#4F86E0", 0], ["fox", "Крапивница", "#FF9A4A", "#5A3B2E", 0],
    ["peacock", "Павлиний глаз", "#E5525E", "#5C6BD6", 1], ["admiral", "Адмирал", "#4B3F5C", "#FF6B4A", 1], ["swallow", "Махаон", "#FFD94A", "#3B3240", 1], ["pearl", "Перламутровка", "#FFB98A", "#FFFFFF", 1],
    ["morpho", "Морфо", "#3FA9FF", "#1C4FB8", 2], ["fairy", "Розовая фея", "#FF8CC4", "#FFE3F1", 2], ["moon", "Лунная", "#C8F2D8", "#A98CEB", 2],
    ["gold", "Золотая бабочка", "#FFD34D", "#FFFFFF", 3],
  ].map((b) => ({ id: b[0], name: b[1], a: b[2], b: b[3], r: b[4] }));
  const BFBY = Object.fromEntries(BF.map((b) => [b.id, b]));
  const BF_LK = [25, 40, 60, 100], BF_W = [16, 6.5, 3, 1.2], BF_ALL = 500;   // ❤️ за новую бабочку по редкости, как часто встречается, ❤️ за весь альбом
  const RARE = ["обычная", "нечастая", "редкая", "самая редкая"];

  // ---------------- горожане-покупатели ----------------
  // Нарисованы кодом в стиле героев сериала: круглая голова, глаза-миндалины, простая одежда, тонкий контур.
  // p: kid — ребёнок (ниже ростом), old — в возрасте, fem — женские черты (реснички, губы), skin, eye, hair: [стиль, цвет],
  // top/bottom/shoes — одежда, hat, glasses, mus (усы), extra — что ещё нарисовать (рюкзак, стетоскоп, трость…)
  function shadeHex(hex, k) {
    const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
    const ch = (v) => Math.round(v + (t - v) * a).toString(16).padStart(2, "0");
    return "#" + ch(n >> 16) + ch((n >> 8) & 255) + ch(n & 255);
  }
  function folkSVG(p) {
    const OL = "#2E2530", SK = p.skin || "#FFDCC4", kid = !!p.kid, Ht = kid ? 780 : 1000;
    const f = (n) => (+n).toFixed(1);
    const P = (d, fill, sw, ex) => `<path d="${d}" fill="${fill || "none"}" stroke="${sw === 0 ? "none" : OL}" stroke-width="${sw == null ? 5 : sw}" stroke-linejoin="round" stroke-linecap="round"${ex ? " " + ex : ""}/>`;
    const L = (d, col, w, ex) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex ? " " + ex : ""}/>`;
    const E = (cx, cy, rx, ry, fill, sw, ex) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${sw === 0 ? "none" : OL}" stroke-width="${sw == null ? 5 : sw}"${ex ? " " + ex : ""}/>`;
    const C = (cx, cy, r, fill, sw, ex) => E(cx, cy, r, r, fill, sw, ex);
    let uid = 0; const id = () => "fk" + p.id + (++uid);
    const hx = 200, hy = kid ? 178 : 188, R = 104, RY = 112, X = (d) => f(hx + d), Y = (d) => f(hy + d);
    const sh = hy + RY + 26, S = kid ? 74 : 92, tb = kid ? 500 : 610, ly = Ht - 50, sole = Ht - 16;
    const [hs, hc] = p.hair || ["crop", "#5A3B2E"], hd = shadeHex(hc, -0.28), hl = shadeHex(hc, 0.45);
    const top = p.top || {}, bot = p.bottom || {}, tc = top.c || "#9FD3F5", td = shadeHex(tc, -0.18);
    const g = [];
    const defs = [];
    // узор для ткани: клетка или цветочки
    function fill(t) {
      if (t.pat === "check") {
        const i = id(), d1 = shadeHex(t.c, -0.22);
        defs.push(`<pattern id="${i}" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="${t.c}"/><path d="M0 8H34M0 25H34M8 0V34M25 0V34" stroke="${d1}" stroke-width="5" opacity="0.55"/><path d="M0 17H34M17 0V34" stroke="#FFFFFF" stroke-width="3" opacity="0.5"/></pattern>`);
        return `url(#${i})`;
      }
      if (t.pat === "flowers") {
        const i = id();
        defs.push(`<pattern id="${i}" width="46" height="46" patternUnits="userSpaceOnUse"><rect width="46" height="46" fill="${t.c}"/>` +
          [[12, 12], [35, 34]].map(([x, y]) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${f(x + 5 * Math.cos(a * Math.PI / 180))}" cy="${f(y + 5 * Math.sin(a * Math.PI / 180))}" r="3.6" fill="#FFFFFF"/>`).join("") + `<circle cx="${x}" cy="${y}" r="2.6" fill="#FFD34D"/>`).join("") + `</pattern>`);
        return `url(#${i})`;
      }
      return t.c;
    }
    const tf = fill(top);

    // ---- волосы сзади (за головой и телом) ----
    const back = {
      long: () => P(`M ${X(-112)},${Y(-30)} C ${X(-124)},${Y(-120)} ${X(-64)},${Y(-142)} ${X(0)},${Y(-142)} C ${X(64)},${Y(-142)} ${X(124)},${Y(-120)} ${X(112)},${Y(-30)} C ${X(120)},${Y(90)} ${X(136)},${Y(200)} ${X(124)},${Y(300)} Q ${X(0)},${Y(336)} ${X(-124)},${Y(300)} C ${X(-136)},${Y(200)} ${X(-120)},${Y(90)} ${X(-112)},${Y(-30)} Z`, hc)
        + L(`M ${X(-96)},${Y(120)} Q ${X(-108)},${Y(220)} ${X(-100)},${Y(296)} M ${X(96)},${Y(120)} Q ${X(108)},${Y(220)} ${X(100)},${Y(296)}`, hd, 5),
      bob: () => P(`M ${X(-120)},${Y(84)} C ${X(-132)},${Y(-60)} ${X(-82)},${Y(-138)} ${X(0)},${Y(-138)} C ${X(82)},${Y(-138)} ${X(132)},${Y(-60)} ${X(120)},${Y(84)} Q ${X(118)},${Y(104)} ${X(96)},${Y(102)} L ${X(-96)},${Y(102)} Q ${X(-118)},${Y(104)} ${X(-120)},${Y(84)} Z`, hc),
      bun: () => C(hx, hy - 126, 46, hc) + L(`M ${X(-30)},${Y(-140)} Q ${X(0)},${Y(-170)} ${X(30)},${Y(-142)} M ${X(-24)},${Y(-118)} Q ${X(4)},${Y(-104)} ${X(30)},${Y(-120)}`, hd, 4.5),
      ponytail: () => P(`M ${X(44)},${Y(-122)} C ${X(132)},${Y(-158)} ${X(178)},${Y(-60)} ${X(160)},${Y(60)} C ${X(150)},${Y(150)} ${X(132)},${Y(210)} ${X(110)},${Y(250)} C ${X(118)},${Y(170)} ${X(124)},${Y(80)} ${X(110)},${Y(0)} C ${X(100)},${Y(-60)} ${X(80)},${Y(-96)} ${X(44)},${Y(-102)} Z`, hc)
        + L(`M ${X(140)},${Y(-40)} Q ${X(150)},${Y(60)} ${X(124)},${Y(180)}`, hd, 4.5),
      pigtails: () => [-1, 1].map((k) => P(`M ${X(k * 92)},${Y(-34)} C ${X(k * 150)},${Y(-36)} ${X(k * 172)},${Y(50)} ${X(k * 154)},${Y(140)} C ${X(k * 146)},${Y(184)} ${X(k * 126)},${Y(196)} ${X(k * 112)},${Y(176)} C ${X(k * 124)},${Y(110)} ${X(k * 114)},${Y(40)} ${X(k * 92)},${Y(6)} Z`, hc)
        + L(`M ${X(k * 130)},${Y(10)} Q ${X(k * 146)},${Y(80)} ${X(k * 134)},${Y(150)}`, hd, 4.5)).join(""),
      perm: () => {
        let s = P(`M ${X(-118)},${Y(40)} C ${X(-150)},${Y(-120)} ${X(-60)},${Y(-176)} ${X(0)},${Y(-172)} C ${X(60)},${Y(-176)} ${X(150)},${Y(-120)} ${X(118)},${Y(40)} Z`, hc);
        for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.94 + 1.12 * i / 10), x = hx + Math.cos(a) * 128, y = hy - 50 + Math.sin(a) * 124; s += C(x, y, 30, hc) + L(`M ${f(x - 12)},${f(y + 4)} q 12,-14 22,2`, hd, 4); }
        return s;
      },
    };
    // ---- волосы спереди (поверх головы) ----
    const front = {
      crop: () => P(`M ${X(-104)},${Y(8)} C ${X(-112)},${Y(-92)} ${X(-62)},${Y(-134)} ${X(0)},${Y(-134)} C ${X(66)},${Y(-134)} ${X(114)},${Y(-94)} ${X(104)},${Y(8)} L ${X(94)},${Y(-14)} C ${X(88)},${Y(-54)} ${X(62)},${Y(-74)} ${X(26)},${Y(-74)} L ${X(-30)},${Y(-70)} C ${X(-60)},${Y(-70)} ${X(-86)},${Y(-50)} ${X(-94)},${Y(-14)} Z`, hc)
        + L(`M ${X(-30)},${Y(-70)} Q ${X(-38)},${Y(-104)} ${X(-24)},${Y(-128)}`, hd, 4.5) + L(`M ${X(14)},${Y(-120)} Q ${X(52)},${Y(-118)} ${X(78)},${Y(-96)}`, "#FFFFFF", 8, 'opacity="0.35"'),
      quiff: () => P(`M ${X(-104)},${Y(8)} C ${X(-114)},${Y(-80)} ${X(-82)},${Y(-124)} ${X(-34)},${Y(-136)} C ${X(-24)},${Y(-176)} ${X(56)},${Y(-184)} ${X(82)},${Y(-142)} C ${X(106)},${Y(-120)} ${X(114)},${Y(-70)} ${X(104)},${Y(8)} L ${X(94)},${Y(-14)} C ${X(90)},${Y(-50)} ${X(70)},${Y(-72)} ${X(40)},${Y(-78)} C ${X(10)},${Y(-84)} ${X(-30)},${Y(-66)} ${X(-60)},${Y(-66)} C ${X(-84)},${Y(-60)} ${X(-92)},${Y(-40)} ${X(-94)},${Y(-14)} Z`, hc)
        + L(`M ${X(-20)},${Y(-132)} Q ${X(20)},${Y(-168)} ${X(70)},${Y(-140)} M ${X(-8)},${Y(-104)} Q ${X(30)},${Y(-136)} ${X(84)},${Y(-110)}`, hd, 4.5) + L(`M ${X(0)},${Y(-158)} Q ${X(30)},${Y(-170)} ${X(56)},${Y(-158)}`, "#FFFFFF", 7, 'opacity="0.35"'),
      curly: () => {
        let s = P(`M ${X(-106)},${Y(0)} C ${X(-112)},${Y(-96)} ${X(-60)},${Y(-136)} ${X(0)},${Y(-136)} C ${X(60)},${Y(-136)} ${X(112)},${Y(-96)} ${X(106)},${Y(0)} C ${X(90)},${Y(-50)} ${X(60)},${Y(-70)} ${X(0)},${Y(-70)} C ${X(-60)},${Y(-70)} ${X(-90)},${Y(-50)} ${X(-106)},${Y(0)} Z`, hc);
        for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.05 + 0.9 * i / 8), x = hx + Math.cos(a) * 100, y = hy - 30 + Math.sin(a) * 104; s += C(x, y, 26, hc) + L(`M ${f(x - 10)},${f(y + 2)} q 10,-12 18,2`, hd, 4); }
        for (const x of [-50, -8, 34]) s += C(hx + x + 8, hy - 70, 20, hc) + L(`M ${f(hx + x)},${f(hy - 68)} q 8,-10 16,2`, hd, 4);
        return s;
      },
      bald: () => [-1, 1].map((k) => P(`M ${X(k * 100)},${Y(-38)} C ${X(k * 120)},${Y(-14)} ${X(k * 118)},${Y(30)} ${X(k * 100)},${Y(52)} C ${X(k * 94)},${Y(28)} ${X(k * 92)},${Y(-2)} ${X(k * 86)},${Y(-30)} Z`, hc, 4.5)).join("")
        + L(`M ${X(-34)},${Y(-96)} Q ${X(0)},${Y(-110)} ${X(34)},${Y(-100)}`, "#FFFFFF", 9, 'opacity="0.55"'),
      cap: () => P(`M ${X(-104)},${Y(8)} C ${X(-110)},${Y(-96)} ${X(-58)},${Y(-128)} ${X(0)},${Y(-128)} C ${X(58)},${Y(-128)} ${X(110)},${Y(-96)} ${X(104)},${Y(8)} C ${X(96)},${Y(-30)} ${X(70)},${Y(-68)} ${X(0)},${Y(-74)} C ${X(-70)},${Y(-68)} ${X(-96)},${Y(-30)} ${X(-104)},${Y(8)} Z`, hc)
        + L(`M ${X(0)},${Y(-74)} L ${X(0)},${Y(-124)} M ${X(-16)},${Y(-110)} Q ${X(-66)},${Y(-92)} ${X(-92)},${Y(-30)} M ${X(16)},${Y(-110)} Q ${X(66)},${Y(-92)} ${X(92)},${Y(-30)}`, hd, 4.5)
        + L(`M ${X(-70)},${Y(-104)} Q ${X(-40)},${Y(-122)} ${X(-12)},${Y(-124)}`, "#FFFFFF", 7, 'opacity="0.35"'),
      bob: () => P(`M ${X(-118)},${Y(92)} C ${X(-126)},${Y(-40)} ${X(-92)},${Y(-132)} ${X(0)},${Y(-134)} C ${X(92)},${Y(-132)} ${X(126)},${Y(-40)} ${X(118)},${Y(92)} L ${X(86)},${Y(94)} C ${X(92)},${Y(30)} ${X(92)},${Y(-20)} ${X(80)},${Y(-44)} Q ${X(40)},${Y(-36)} ${X(20)},${Y(-52)} Q ${X(-10)},${Y(-34)} ${X(-40)},${Y(-50)} Q ${X(-64)},${Y(-36)} ${X(-80)},${Y(-44)} C ${X(-92)},${Y(-20)} ${X(-92)},${Y(30)} ${X(-86)},${Y(94)} Z`, hc)
        + L(`M ${X(-30)},${Y(-120)} Q ${X(-60)},${Y(-90)} ${X(-60)},${Y(-44)} M ${X(30)},${Y(-120)} Q ${X(50)},${Y(-90)} ${X(48)},${Y(-46)}`, hd, 4.5) + L(`M ${X(30)},${Y(-118)} Q ${X(70)},${Y(-110)} ${X(94)},${Y(-70)}`, "#FFFFFF", 8, 'opacity="0.35"'),
      long: () => P(`M ${X(0)},${Y(-142)} C ${X(70)},${Y(-142)} ${X(118)},${Y(-102)} ${X(116)},${Y(-20)} L ${X(122)},${Y(150)} Q ${X(106)},${Y(164)} ${X(92)},${Y(140)} C ${X(98)},${Y(50)} ${X(92)},${Y(-30)} ${X(62)},${Y(-62)} C ${X(42)},${Y(-80)} ${X(16)},${Y(-86)} ${X(0)},${Y(-88)} C ${X(-16)},${Y(-86)} ${X(-42)},${Y(-80)} ${X(-62)},${Y(-62)} C ${X(-92)},${Y(-30)} ${X(-98)},${Y(50)} ${X(-92)},${Y(140)} Q ${X(-106)},${Y(164)} ${X(-122)},${Y(150)} L ${X(-116)},${Y(-20)} C ${X(-118)},${Y(-102)} ${X(-70)},${Y(-142)} ${X(0)},${Y(-142)} Z`, hc)
        + L(`M ${X(0)},${Y(-88)} L ${X(0)},${Y(-138)} M ${X(-30)},${Y(-110)} Q ${X(-90)},${Y(-70)} ${X(-104)},${Y(60)} M ${X(30)},${Y(-110)} Q ${X(90)},${Y(-70)} ${X(104)},${Y(60)}`, hd, 4.5)
        + L(`M ${X(-80)},${Y(-104)} Q ${X(-50)},${Y(-128)} ${X(-16)},${Y(-132)}`, "#FFFFFF", 8, 'opacity="0.35"'),
    };
    front.ponytail = front.cap; front.bun = front.cap; front.pigtails = front.cap;
    front.perm = () => { let s = ""; for (let i = 0; i <= 4; i++) { const x = hx - 64 + i * 32, y = hy - 96 + Math.abs(i - 2) * 9; s += C(x, y, 22, hc) + L(`M ${f(x - 9)},${f(y + 3)} q 9,-11 17,2`, hd, 4); } return s; };

    // ---- сзади: длинные волосы, хвосты ----
    if (back[hs]) g.push(back[hs]());
    if (top.kind === "hoodie") g.push(P(`M ${hx - 64},${sh + 8} C ${hx - 66},${sh - 46} ${hx + 66},${sh - 46} ${hx + 64},${sh + 8} Z`, td));
    // ---- ноги и обувь ----
    const legW = kid ? 30 : 34;
    const legs = (y0, col) => [-1, 1].map((k) => P(`M ${f(hx + k * 14)},${y0} L ${f(hx + k * (14 + legW))},${y0} L ${f(hx + k * (14 + legW))},${ly} L ${f(hx + k * 14)},${ly} Z`, col)).join("");
    const shoes = () => [-1, 1].map((k) => {
      const x = hx + k * (14 + legW / 2), c = p.shoes || "#FFFFFF";
      return P(`M ${f(x - 26)},${ly - 8} L ${f(x + 26)},${ly - 8} Q ${f(x + k * 10 + 34)},${ly + 2} ${f(x + k * 12 + 36)},${sole - 4} Q ${f(x + k * 12 + 36)},${sole} ${f(x + k * 12 + 30)},${sole} L ${f(x - 30 + k * 4)},${sole} Q ${f(x - 34 + k * 4)},${sole} ${f(x - 34 + k * 4)},${sole - 6} Z`, c)
        + (p.sneakers ? L(`M ${f(x - 30 + k * 4)},${sole - 12} L ${f(x + k * 12 + 34)},${sole - 12}`, p.sneakers, 6) : "");
    }).join("");
    const pantsTop = tb - 22;
    if (bot.kind === "pants") {
      g.push(P(`M ${hx - S + 18},${pantsTop} L ${hx + S - 18},${pantsTop} L ${hx + 14 + legW + 6},${ly} L ${hx + 6},${ly} L ${hx},${tb + 66} L ${hx - 6},${ly} L ${hx - 14 - legW - 6},${ly} Z`, bot.c));
      g.push(L(`M ${hx},${tb + 4} L ${hx},${tb + 60}`, shadeHex(bot.c, -0.25), 4));
      if (bot.stripe) g.push(L(`M ${hx - 14 - legW - 2},${tb + 10} L ${hx - 14 - legW - 2},${ly - 4} M ${hx + 14 + legW + 2},${tb + 10} L ${hx + 14 + legW + 2},${ly - 4}`, bot.stripe, 6));
    } else if (bot.kind === "shorts") {
      g.push(legs(tb + 40, SK));
      g.push(P(`M ${hx - S + 16},${pantsTop} L ${hx + S - 16},${pantsTop} L ${hx + S - 4},${tb + 96} L ${hx + 6},${tb + 96} L ${hx},${tb + 54} L ${hx - 6},${tb + 96} L ${hx - S + 4},${tb + 96} Z`, bot.c));
      if (p.socks) g.push([-1, 1].map((k) => P(`M ${f(hx + k * 14)},${ly - 34} L ${f(hx + k * (14 + legW))},${ly - 34} L ${f(hx + k * (14 + legW))},${ly} L ${f(hx + k * 14)},${ly} Z`, p.socks, 4)).join(""));
    } else {   // юбка или платье: ноги видны ниже подола
      g.push(legs(tb, bot.legs || SK));
      if (p.socks) g.push([-1, 1].map((k) => P(`M ${f(hx + k * 14)},${ly - 34} L ${f(hx + k * (14 + legW))},${ly - 34} L ${f(hx + k * (14 + legW))},${ly} L ${f(hx + k * 14)},${ly} Z`, p.socks, 4)).join(""));
    }
    g.push(shoes());
    if (bot.kind === "skirt") {
      const sb = bot.len || tb + 200, bc = fill(bot);
      g.push(P(`M ${hx - S + 14},${pantsTop} L ${hx + S - 14},${pantsTop} L ${hx + S + 22},${sb} Q ${hx},${sb + 16} ${hx - S - 22},${sb} Z`, bc));
      g.push(L(`M ${hx - 30},${tb + 30} L ${hx - 40},${sb - 6} M ${hx + 30},${tb + 30} L ${hx + 40},${sb - 6}`, shadeHex(bot.c, -0.2), 4, 'opacity="0.6"'));
    }
    // ---- руки ----
    const short = top.kind === "tshirt", cuff = tb - 26;
    for (const k of [-1, 1]) {
      const ax = hx + k * (S + 12);
      g.push(C(ax, tb - 8, kid ? 16 : 18, SK));
      if (short) g.push(P(`M ${f(ax - 16)},${sh + 80} L ${f(ax + 16)},${sh + 80} L ${f(ax + 14)},${cuff + 4} L ${f(ax - 14)},${cuff + 4} Z`, SK));
      const yb = short ? sh + 104 : cuff;
      g.push(P(`M ${f(hx + k * (S - 12))},${sh + 4} C ${f(hx + k * (S + 14))},${sh + 4} ${f(hx + k * (S + 28))},${sh + 40} ${f(hx + k * (S + 30))},${sh + 80} L ${f(hx + k * (S + 32))},${yb} L ${f(hx + k * (S - 6))},${yb} L ${f(hx + k * (S - 8))},${sh + 70} Z`, tf));
      if (top.stripe) g.push(L(`M ${f(hx + k * (S + 26))},${sh + 60} L ${f(hx + k * (S + 28))},${yb - 6}`, top.stripe, 7));
      if (!short) g.push(L(`M ${f(hx + k * (S - 4))},${cuff - 14} L ${f(hx + k * (S + 30))},${cuff - 14}`, td, 4));
    }
    if (p.extra && p.extra.includes("cane")) g.push(P(`M ${hx + S + 12},${tb - 14} L ${hx + S + 30},${sole - 4}`, "none", 7) + L(`M ${hx + S + 12},${tb - 14} L ${hx + S + 30},${sole - 4}`, "#9A6B45", 4) + P(`M ${hx + S - 4},${tb - 22} Q ${hx + S + 8},${tb - 46} ${hx + S + 22},${tb - 20}`, "none", 7) + L(`M ${hx + S - 4},${tb - 22} Q ${hx + S + 8},${tb - 46} ${hx + S + 22},${tb - 20}`, "#9A6B45", 4));
    // ---- шея и кофта ----
    g.push(`<rect x="${hx - 18}" y="${hy + RY - 30}" width="36" height="${sh - hy - RY + 44}" fill="${SK}" stroke="${OL}" stroke-width="5"/>`);
    const coat = top.kind === "coat", dress = top.kind === "dress", hem = coat ? tb + 190 : dress ? tb + 120 : tb;
    if (dress) g.push(P(`M ${hx - S + 4},${tb - 70} L ${hx + S - 4},${tb - 70} L ${hx + S + 34},${hem} Q ${hx},${hem + 18} ${hx - S - 34},${hem} Z`, tf));
    g.push(P(`M ${hx - S + 12},${sh} C ${hx - S - 6},${sh + 2} ${hx - S - 12},${sh + 26} ${hx - S - 12},${sh + 54} L ${hx - S + (coat ? -6 : 2)},${dress ? tb - 60 : hem} L ${hx + S - (coat ? -6 : 2)},${dress ? tb - 60 : hem} L ${hx + S + 12},${sh + 54} C ${hx + S + 12},${sh + 26} ${hx + S + 6},${sh + 2} ${hx + S - 12},${sh} Z`, tf));
    // вырез, воротник и детали кофты
    const K = top.kind;
    if (K === "shirt" || K === "vest" || K === "suit" || K === "coat" || K === "cardigan") {
      if (K === "suit" || K === "coat") g.push(P(`M ${hx - 34},${sh} L ${hx},${sh + 96} L ${hx + 34},${sh} Z`, top.inner || "#FFFFFF", 4));
      if (K === "cardigan") g.push(P(`M ${hx - 30},${sh} L ${hx + 30},${sh} L ${hx + 22},${tb - 2} L ${hx - 22},${tb - 2} Z`, top.inner || "#FFFFFF", 4));
      if (K === "vest") for (const k of [-1, 1]) g.push(P(`M ${hx + k * (S - 8)},${sh + 4} L ${hx + k * 8},${sh + 110} L ${hx + k * 6},${tb - 4} L ${hx + k * (S - 2)},${tb - 4} L ${hx + k * (S + 10)},${sh + 56} Z`, top.vest, 4.5));
      // воротник
      if (K !== "coat") g.push(P(`M ${hx},${sh + 6} L ${hx - 30},${sh - 8} L ${hx - 22},${sh + 26} Z`, K === "suit" || K === "cardigan" ? top.inner || "#FFFFFF" : tf, 4) + P(`M ${hx},${sh + 6} L ${hx + 30},${sh - 8} L ${hx + 22},${sh + 26} Z`, K === "suit" || K === "cardigan" ? top.inner || "#FFFFFF" : tf, 4));
      if (K === "suit" || K === "coat") for (const k of [-1, 1]) g.push(P(`M ${hx + k * 34},${sh} L ${hx + k * 46},${sh + 4} L ${hx + k * 24},${sh + 70} L ${hx + k * 6},${sh + 120} L ${hx + k * 2},${sh + 104} Z`, coat ? "#F1F4F8" : td, 4));
      if (K === "coat") {
        g.push(L(`M ${hx},${sh + 118} L ${hx},${hem - 4}`, "#C9D2DE", 4));
        for (const k of [-1, 1]) g.push(P(`M ${hx + k * 30},${tb + 40} L ${hx + k * 74},${tb + 40} L ${hx + k * 72},${tb + 96} L ${hx + k * 32},${tb + 96} Z`, "#FFFFFF", 4));
      }
      if (K === "shirt" || K === "vest") for (let i = 0; i < 4; i++) g.push(C(hx, sh + 40 + i * 58, 4.5, "#FFFFFF", 2.5));
      if (K === "cardigan") for (let i = 0; i < 4; i++) g.push(C(hx + 34, sh + 50 + i * 54, 6, top.btn || "#FFFFFF", 3));
    } else if (K === "hoodie") {
      g.push(L(`M ${hx - 34},${sh - 2} Q ${hx},${sh + 26} ${hx + 34},${sh - 2}`, OL, 4.5));
      g.push(L(`M ${hx - 18},${sh + 16} L ${hx - 20},${sh + 80} M ${hx + 18},${sh + 16} L ${hx + 20},${sh + 80}`, "#FFFFFF", 5) + C(hx - 20, sh + 84, 5, "#FFFFFF", 2.5) + C(hx + 20, sh + 84, 5, "#FFFFFF", 2.5));
      g.push(P(`M ${hx - 56},${tb - 90} L ${hx + 56},${tb - 90} L ${hx + 66},${tb - 20} L ${hx - 66},${tb - 20} Z`, td, 4));
    } else if (K === "track") {
      g.push(L(`M ${hx - 30},${sh - 2} Q ${hx},${sh + 22} ${hx + 30},${sh - 2}`, OL, 4.5));
      g.push(L(`M ${hx},${sh + 12} L ${hx},${tb - 4}`, OL, 4) + `<rect x="${hx - 6}" y="${sh + 16}" width="12" height="20" rx="3" fill="#E9EDF2" stroke="${OL}" stroke-width="3"/>`);
    } else {   // свитер, футболка, платье, блуза
      g.push(P(`M ${hx - 32},${sh - 2} Q ${hx},${sh + 30} ${hx + 32},${sh - 2}`, top.collar || "none", 4.5));
    }
    if (dress) g.push(P(`M ${hx - S + 2},${tb - 64} L ${hx + S - 2},${tb - 64} L ${hx + S - 2},${tb - 44} L ${hx - S + 2},${tb - 44} Z`, top.belt || td, 4));
    if (K === "tshirt" && top.print) g.push(P(`M ${hx},${sh + 70} l 12,26 28,2 -22,18 8,28 -26,-16 -26,16 8,-28 -22,-18 28,-2 Z`, top.print, 4));
    if (K === "smock") for (const [dx, dy, c] of [[-50, 90, "#FF8FB8"], [40, 140, "#8EC5FF"], [-20, 200, "#FFD166"], [56, 240, "#9BE3A8"], [-56, 250, "#B79CF0"]]) g.push(C(hx + dx, sh + dy, 9, c, 0));
    if (top.belt && !dress) g.push(P(`M ${hx - S + 2},${tb - 30} L ${hx + S - 2},${tb - 30} L ${hx + S - 2},${tb - 12} L ${hx - S + 2},${tb - 12} Z`, top.belt, 4));
    // аксессуары на груди
    const ex = p.extra || [];
    if (ex.includes("tie")) g.push(P(`M ${hx - 9},${sh + 8} L ${hx + 9},${sh + 8} L ${hx + 6},${sh + 22} L ${hx + 13},${sh + 92} L ${hx},${sh + 108} L ${hx - 13},${sh + 92} L ${hx - 6},${sh + 22} Z`, p.tie || "#E5484D", 4));
    if (ex.includes("bowtie")) g.push(P(`M ${hx},${sh + 12} L ${hx - 30},${sh - 2} L ${hx - 30},${sh + 28} Z M ${hx},${sh + 12} L ${hx + 30},${sh - 2} L ${hx + 30},${sh + 28} Z`, p.tie || "#FF7FAE", 4) + C(hx, sh + 12, 8, p.tie || "#FF7FAE", 4));
    if (ex.includes("brooch")) g.push([0, 72, 144, 216, 288].map((a) => C(hx - 52 + 9 * Math.cos(a * Math.PI / 180), sh + 50 + 9 * Math.sin(a * Math.PI / 180), 7, "#FF9FC4", 2.5)).join("") + C(hx - 52, sh + 50, 5, "#FFD34D", 2.5));
    if (ex.includes("steth")) g.push(L(`M ${hx - 38},${sh - 4} C ${hx - 44},${sh + 60} ${hx - 30},${sh + 116} ${hx - 4},${sh + 130} M ${hx + 38},${sh - 4} C ${hx + 44},${sh + 60} ${hx + 30},${sh + 116} ${hx + 4},${sh + 130}`, "#5B6577", 7) + C(hx, sh + 138, 13, "#D8DEE8", 4));
    if (ex.includes("backpack")) for (const k of [-1, 1]) g.push(P(`M ${hx + k * 44},${sh} L ${hx + k * 64},${sh} L ${hx + k * 70},${sh + 170} L ${hx + k * 50},${sh + 170} Z`, p.pack || "#FF8FB8", 4));
    if (ex.includes("scarf")) g.push(P(`M ${hx - 44},${sh - 10} Q ${hx},${sh + 22} ${hx + 44},${sh - 10} L ${hx + 46},${sh + 12} Q ${hx},${sh + 44} ${hx - 46},${sh + 12} Z`, p.scarf, 4) + P(`M ${hx + 16},${sh + 24} L ${hx + 40},${sh + 120} L ${hx + 14},${sh + 124} L ${hx + 2},${sh + 30} Z`, p.scarf, 4));

    // ---- голова ----
    for (const k of [-1, 1]) g.push(E(hx + k * 100, hy + 12, 17, 25, SK, 5));
    if (p.earrings) for (const k of [-1, 1]) g.push(p.earrings === "hoops" ? C(hx + k * 102, hy + 52, 13, "none", 8) + `<circle cx="${hx + k * 102}" cy="${hy + 52}" r="13" fill="none" stroke="#F2C14E" stroke-width="3.5"/>` : C(hx + k * 102, hy + 36, 6, "#9FE3F5", 3));
    g.push(E(hx, hy, R, RY, SK));
    // лицо
    const ey = hy + 6, eyes = [];
    for (const k of [-1, 1]) {
      const x = hx + k * 40, w = kid ? 21 : p.old ? 17 : 19, h = kid ? 16 : p.old ? 11 : 14, i = id();
      const almond = `M ${f(x - w)},${ey} Q ${f(x)},${f(ey - h * 1.75)} ${f(x + w)},${ey} Q ${f(x)},${f(ey + h * 1.45)} ${f(x - w)},${ey} Z`;
      eyes.push(`<clipPath id="${i}"><path d="${almond}"/></clipPath>` + P(almond, "#FFFFFF", 3)
        + `<g clip-path="url(#${i})">${C(x, ey - 1, kid ? 12 : 10.5, p.eye || "#6A4A3A", 0)}${C(x, ey - 1, kid ? 6.5 : 5.5, "#2E2530", 0)}${C(x + 3.5, ey - 5, 3.2, "#FFFFFF", 0)}</g>`
        + L(`M ${f(x - w - 3)},${f(ey + 1)} Q ${f(x)},${f(ey - h * 1.85)} ${f(x + w + 3)},${f(ey + 1)}`, OL, p.fem ? 5.5 : 5));
      if (p.fem) eyes.push(L(`M ${f(x + k * (w + 1))},${f(ey - 2)} l ${k * 10},-8 M ${f(x + k * (w - 6))},${f(ey - h * 0.95)} l ${k * 7},-9`, OL, 3.5));
      if (p.old) eyes.push(L(`M ${f(x + k * (w + 8))},${f(ey + 4)} l ${k * 9},4 M ${f(x + k * (w + 8))},${f(ey + 12)} l ${k * 8},8`, shadeHex(SK, -0.3), 3));
      const bc = p.brow || hd;
      eyes.push(L(`M ${f(x - k * 18)},${f(ey - 34 + (k < 0 ? 2 : 0))} Q ${f(x)},${f(ey - 44)} ${f(x + k * 22)},${f(ey - 34)}`, bc, p.fem || kid ? 5 : 7));
    }
    g.push(eyes.join(""));
    g.push(L(`M ${hx - 3},${hy + 28} Q ${hx + 10},${hy + 42} ${hx - 4},${hy + 48}`, shadeHex(SK, -0.35), 4));
    for (const k of [-1, 1]) g.push(E(hx + k * 62, hy + 50, 18, 10, "#FF9EB0", 0, 'opacity="0.5"'));
    if (p.freckles) for (const k of [-1, 1]) for (const [dx, dy] of [[-8, -4], [4, 2], [12, -6]]) g.push(C(hx + k * 62 + dx, hy + 44 + dy, 2.6, "#D08A6A", 0));
    const my = hy + (p.mus ? 70 : 64);
    if (p.mouth === "grin") g.push(P(`M ${hx - 26},${my - 2} Q ${hx},${my + 32} ${hx + 26},${my - 2} Q ${hx},${my + 6} ${hx - 26},${my - 2} Z`, "#8C3B4A", 4) + P(`M ${hx - 20},${my + 2} Q ${hx},${my + 8} ${hx + 20},${my + 2} L ${hx + 16},${my + 9} Q ${hx},${my + 14} ${hx - 16},${my + 9} Z`, "#FFFFFF", 0));
    else if (p.fem) g.push(P(`M ${hx - 22},${my} Q ${hx},${my + 22} ${hx + 22},${my} Q ${hx},${my + 6} ${hx - 22},${my} Z`, p.lips || "#F07C9A", 3.5));
    else g.push(L(`M ${hx - 24},${my} Q ${hx},${my + 20} ${hx + 24},${my}`, OL, 5));
    if (p.mus) g.push(P(`M ${hx},${hy + 54} C ${hx - 14},${hy + 44} ${hx - 40},${hy + 48} ${hx - 50},${hy + 66} C ${hx - 34},${hy + 60} ${hx - 18},${hy + 64} ${hx},${hy + 60} C ${hx + 18},${hy + 64} ${hx + 34},${hy + 60} ${hx + 50},${hy + 66} C ${hx + 40},${hy + 48} ${hx + 14},${hy + 44} ${hx},${hy + 54} Z`, p.mus, 4));
    // волосы спереди, очки, шапка
    if (front[hs]) g.push(front[hs]());
    if (hs === "ponytail") g.push(E(hx + 50, hy - 116, 15, 19, p.tie || "#FF8FB8", 4, `transform="rotate(30 ${hx + 50} ${hy - 116})"`));
    if (hs === "pigtails") for (const k of [-1, 1]) g.push(P(`M ${X(k * 104)},${Y(-30)} l ${k * -26},-24 0,44 Z M ${X(k * 104)},${Y(-30)} l ${k * 26},-24 0,44 Z`, p.tie || "#FF8FB8", 4) + C(hx + k * 104, hy - 30, 9, p.tie || "#FF8FB8", 4));
    if (p.glasses) for (const k of [-1, 1]) g.push(p.glasses === "round" ? C(hx + k * 40, ey - 2, 27, "#FFFFFF", 4.5, 'fill-opacity="0.15"') : `<rect x="${hx + k * 40 - 30}" y="${ey - 24}" width="60" height="44" rx="12" fill="#FFFFFF" fill-opacity="0.15" stroke="${OL}" stroke-width="4.5"/>`);
    if (p.glasses) g.push(L(`M ${hx - 12},${ey - 6} Q ${hx},${ey - 14} ${hx + 12},${ey - 6} M ${hx - 68},${ey - 8} L ${hx - 98},${ey - 14} M ${hx + 68},${ey - 8} L ${hx + 98},${ey - 14}`, OL, 4.5));
    const hat = p.hat, hcol = p.hatC || "#8C7B6B";
    if (hat === "flatcap") g.push(P(`M ${X(-112)},${Y(-36)} C ${X(-118)},${Y(-118)} ${X(-60)},${Y(-150)} ${X(4)},${Y(-150)} C ${X(74)},${Y(-150)} ${X(122)},${Y(-118)} ${X(112)},${Y(-36)} Q ${X(0)},${Y(-58)} ${X(-112)},${Y(-36)} Z`, hcol)
      + P(`M ${X(-100)},${Y(-40)} Q ${X(0)},${Y(-66)} ${X(104)},${Y(-40)} Q ${X(118)},${Y(-14)} ${X(84)},${Y(-18)} Q ${X(0)},${Y(-36)} ${X(-84)},${Y(-18)} Q ${X(-114)},${Y(-14)} ${X(-100)},${Y(-40)} Z`, shadeHex(hcol, -0.2))
      + L(`M ${X(0)},${Y(-148)} L ${X(-10)},${Y(-60)} M ${X(-60)},${Y(-136)} Q ${X(-70)},${Y(-90)} ${X(-64)},${Y(-52)} M ${X(64)},${Y(-136)} Q ${X(74)},${Y(-90)} ${X(66)},${Y(-52)}`, shadeHex(hcol, -0.25), 4) + C(hx + 2, hy - 148, 8, shadeHex(hcol, -0.2), 4));
    if (hat === "beret") g.push(E(hx + 18, hy - 116, 104, 36, hcol, 5, `transform="rotate(-10 ${hx + 18} ${hy - 116})"`) + P(`M ${X(16)},${Y(-150)} l 4,-18`, "none", 6) + L(`M ${X(-50)},${Y(-120)} Q ${X(10)},${Y(-140)} ${X(70)},${Y(-132)}`, "#FFFFFF", 7, 'opacity="0.3"'));
    if (hat === "band") g.push(P(`M ${X(-104)},${Y(-52)} Q ${X(0)},${Y(-80)} ${X(104)},${Y(-52)} L ${X(106)},${Y(-28)} Q ${X(0)},${Y(-56)} ${X(-106)},${Y(-28)} Z`, hcol) + L(`M ${X(-104)},${Y(-40)} Q ${X(0)},${Y(-68)} ${X(104)},${Y(-40)}`, p.hatS || "#E85D6A", 5));
    return `<svg viewBox="0 0 400 ${Ht}" xmlns="http://www.w3.org/2000/svg"><defs>${defs.join("")}</defs>${g.join("")}</svg>`;
  }

  const FOLK_LOOK = {
    vera: { fem: true, old: true, skin: "#FFE0CC", eye: "#5B7A9A", hair: ["bun", "#9A8778"], glasses: "round", brow: "#7A6A5E",
      top: { kind: "cardigan", c: "#C9B3F2", inner: "#FFFFFF", btn: "#FFFFFF" }, bottom: { kind: "skirt", c: "#6B7A99", len: 870 }, shoes: "#8E3B5A", extra: ["brooch"], lips: "#E47C93" },
    liza: { fem: true, skin: "#FFDCC4", eye: "#5A8F5A", hair: ["ponytail", "#5A3B2E"], tie: "#FF8FB8", earrings: "studs",
      top: { kind: "hoodie", c: "#9FE3C5" }, bottom: { kind: "pants", c: "#86A8DE" }, shoes: "#FFFFFF", sneakers: "#FF8FB8", extra: ["backpack"], pack: "#FF8FB8" },
    semen: { old: true, skin: "#F7D2B8", eye: "#6A7F95", hair: ["bald", "#E9E6E2"], brow: "#D9D4CE", mus: "#F2EFEA", hat: "flatcap", hatC: "#9C8B7A",
      top: { kind: "vest", c: "#CFE3F7", vest: "#8A6A4F" }, bottom: { kind: "pants", c: "#7C7F8C" }, shoes: "#5A4032", extra: ["cane"] },
    artur: { skin: "#FFDCC4", eye: "#5A4636", hair: ["quiff", "#4A3328"],
      top: { kind: "suit", c: "#B9C3D3", inner: "#FFFFFF" }, bottom: { kind: "pants", c: "#B9C3D3" }, shoes: "#3B3240", extra: ["bowtie"], tie: "#FF7FAE" },
    sonya: { kid: true, fem: true, skin: "#FFE2CF", eye: "#4F86C6", hair: ["pigtails", "#B5784A"], tie: "#FF8FB8", freckles: true, mouth: "grin",
      top: { kind: "dress", c: "#FFD36E", collar: "#FFFFFF", belt: "#FF8FB8" }, bottom: { kind: "dress" }, socks: "#FFFFFF", shoes: "#E5484D" },
    tamara: { fem: true, skin: "#F9D3BC", eye: "#6A4A3A", hair: ["perm", "#C0533A"], earrings: "hoops", lips: "#E0506E",
      top: { kind: "blouse", c: "#FF9DB8", pat: "flowers" }, bottom: { kind: "skirt", c: "#3E7A63", len: 820 }, shoes: "#3E3440" },
    rustam: { skin: "#E8B98F", eye: "#4A3326", hair: ["crop", "#2B2427"], mus: "#2B2427", brow: "#2B2427",
      top: { kind: "shirt", c: "#7FB3E6", pat: "check" }, bottom: { kind: "pants", c: "#4F6A9A" }, shoes: "#3B3240" },
    irina: { fem: true, skin: "#FFDCC4", eye: "#4B6E8C", hair: ["bob", "#3A2A2E"], earrings: "studs",
      top: { kind: "coat", c: "#FFFFFF", inner: "#6CCFC0" }, bottom: { kind: "pants", c: "#6CCFC0" }, shoes: "#FFFFFF", extra: ["steth"] },
    max: { skin: "#F2C6A4", eye: "#4F6E4A", hair: ["crop", "#A0724A"], hat: "band", hatC: "#FFFFFF", hatS: "#E85D6A", mouth: "grin",
      top: { kind: "track", c: "#E85D6A", stripe: "#FFFFFF" }, bottom: { kind: "pants", c: "#E85D6A", stripe: "#FFFFFF" }, shoes: "#FFFFFF", sneakers: "#E85D6A" },
    alisa: { fem: true, skin: "#FFE0CC", eye: "#6A4A8A", hair: ["long", "#6B3E2E"], hat: "beret", hatC: "#E0485E", lips: "#E86A8A",
      top: { kind: "smock", c: "#F7E9D7" }, bottom: { kind: "pants", c: "#4B3F5C" }, shoes: "#3E3440", extra: ["scarf"], scarf: "#F7C948" },
    tima: { kid: true, skin: "#FFDCC4", eye: "#4F86C6", hair: ["curly", "#D9773A"], freckles: true, mouth: "grin",
      top: { kind: "tshirt", c: "#8FD0FF", print: "#FFD34D" }, bottom: { kind: "shorts", c: "#C9A86A" }, socks: "#FFFFFF", shoes: "#4F86C6", sneakers: "#FFFFFF" },
  };

  // герои-клиенты (картинки из сериала, как во вкладке «Герои»). hi — когда пришли и ждут букет, bye — когда забрали,
  // wait — если ждут долго. {f} — сорт в родительном падеже («букет из ромашек»). Реплики не повторяются подряд.
  const HEROES = [
    { id: "zoya", name: "Баба Зоя", dat: "бабе Зое", img: "ch_zoya.webp", w: 224, h: 644, H: 1.95,
      hi: ["Клавдия, мне к юбилею салона. Чтоб красиво, как ты!", "Внучке на выпускной, только посвежее!", "Клавдия, деточка, собери-ка мне букет из {f}",
        "Поставлю у зеркала в салоне. Клиентки любят, когда цветы", "У подруги именины, а я с пустыми руками. Выручай!",
        "В мои годы цветы себе сама дарю. Букет из {f}, пожалуйста", "Клиентка в салоне расплакалась. Надо порадовать",
        "На рынке такого не найдёшь. Только у тебя беру!", "Помню тебя совсем другой… А теперь — гляди, своя лавка!"],
      bye: ["Ох, красота! Сорок лет такой не видела", "Ну, Клавдия, руки у тебя золотые!", "Поставлю в салоне — все клиентки ахнут",
        "Вот это букет, а не веник!", "Спасибо, деточка. Заходи на чай с вареньем", "Пойду соседкам хвастаться!"],
      wait: ["Посижу, ноги отдохнут", "В очереди постою, мне не впервой", "Клавдия, я тут, не забудь бабушку!"] },
    { id: "stas", name: "Стас", dat: "Стасу", img: "ch_stas.webp", w: 191, h: 650, H: 2.18,
      hi: ["Букет для Снежаны! Только быстро, она уже снимает сторис", "Мне извиниться… Нужен очень красивый букет", "Букет из {f}. Самый дорогой. Нет, самый-самый",
        "Деловая встреча. Нужен букет, чтобы все поняли, кто тут главный", "Снежана сказала «удиви меня». Что удивляет девушек?",
        "Клава, только Снежане не говори, что я у тебя брал. Скажу — сам вырастил", "Забыл годовщину. Опять. Спасай!",
        "Мама просила заехать с цветами. Мама — это святое", "Мне букет из {f}. И побольше, я сегодня щедрый"],
      bye: ["Спасибо! Снежана будет в восторге… надеюсь", "Если не простит — приду за вторым", "Неплохо, Клава. Даже очень неплохо",
        "Всё, бегу, пока Снежана не обиделась", "Скажу, что выбирал три часа", "Вот это уровень. Беру!"],
      wait: ["Клава, время — деньги! Мои деньги!", "Я подожду… Но недолго", "Снежана пишет «ну где ты». Ускорься, а?"] },
    { id: "snezhana", name: "Снежана", dat: "Снежане", img: "ch_snezhana.webp", w: 202, h: 655, H: 2.08,
      hi: ["Мне что-нибудь эстетичное, для фона в сторис!", "Нужен букет под цвет маникюра", "Букет из {f} — это сейчас тренд, ты в курсе?",
        "Подписчики просят цветочный контент. Выручай!", "Стас опять провинился. Пусть сам платит… ладно, беру я",
        "Сниму распаковку букета. Сделай красиво с первого дубля", "Мне для фотосессии. Чтобы свет ловил лепестки",
        "Клав, а можно букет, который сам по себе как фильтр?"],
      bye: ["Идеально! Отмечу тебя в сторис 💅", "Миллион лайков, я чувствую", "Ой, это прямо обложка для поста!",
        "Беру! И селфи с тобой, давай", "Спросят, где купила, — скажу, что у тебя", "Красота. Даже фильтр не нужен"],
      wait: ["Пока жду — сниму сторис", "Какой тут свет! Можно я тут постою?", "Девочки, я в цветочном 🌸 (это я подписчикам)"] },
    { id: "misha", name: "Миша", dat: "Мише", img: "ch_misha.webp", w: 213, h: 656, H: 2.12,
      hi: ["Срочная доставка на свидание! Кто-то влюбился…", "Заказ из кафе: на каждый столик по букету", "Заказ: букет из {f}, адрес на другом конце острова!",
        "Клиент просил «самый весёлый букет». Есть такой?", "Курьерская доставка! Пока собираешь — я отдышусь",
        "Мне бы для мамы. Не по работе, просто так", "Сегодня двенадцатый заказ… Хорошо, что у тебя быстро"],
      bye: ["Успею! Спасибо, Клава!", "Лечу! Пять звёзд тебе в отзыве", "Довезу, как хрустальную вазу",
        "Это будет лучшая доставка за смену", "Если клиентка заплачет от счастья — это ты виновата", "Погнал! Цветочки, держитесь"],
      wait: ["Клиент ждёт, но я подожду", "Пока жду, рюкзак проверю", "Клава, у меня ещё три адреса!"] },
    { id: "zhora", name: "Жора", dat: "Жоре", img: "ch_zhora.webp", w: 230, h: 484, H: 1.0,
      hi: ["Цветочки! Цветочки для Клавы!", "Жора хочет букет! Жора заплатит!", "Букет! Букет! Из {f}!", "Жора хор-р-роший! Жоре цветочки!",
        "Кр-р-расота! Где кр-р-расота?", "Жора видел: Стас купил цветы! Жора тоже хочет!", "Чир-р-рик! Клава, давай букет!"],
      bye: ["Красота! Красота!", "Жора доволен! Жора счастлив!", "Спасибо! Спасибо! Спасибо!", "Кр-р-расота неописуемая!", "Жора унесёт в гнездо!"],
      wait: ["Жора ждёт! Жора скучает!", "Клава! Клава! Клава!", "Жора хор-р-роший, Жора терпит"] },
  ];
  // горожане: нарисованы кодом (folkSVG), чтобы в лавку ходили не только герои сериала
  const FOLK = [
    { id: "vera", name: "Вера Павловна", dat: "Вере Павловне", H: 1.98,
      hi: ["Здравствуй! Мне букет из {f}, у коллеги юбилей", "Класс подарил мне цветы, а я — завучу. Круговорот букетов!",
        "Тетради проверены, можно и для души букетик", "Я в школе тридцать лет. Цветы — лучшая оценка",
        "Мой выпускник сегодня женится! Нужен самый торжественный букет", "Только, пожалуйста, без ошибок — я же учительница",
        "Поставлю в кабинете, пусть дети видят красоту"],
      bye: ["Пять с плюсом! Молодец", "Отличная работа, ставлю пятёрку", "Чудесно. Дети будут в восторге",
        "Спасибо! Приходи на открытый урок", "Вот это аккуратность — хоть на выставку"],
      wait: ["Подожду. Я привыкла ждать, пока все сдадут тетради", "Какие у тебя ровные грядки, как по линейке"] },
    { id: "liza", name: "Лиза", dat: "Лизе", H: 2.06,
      hi: ["Привет! Сессию закрыла — хочу себе букет из {f}!", "У соседки по общаге день рождения. Нужен букет!",
        "Мне… для одного человека. Нет, не скажу для какого 🙈", "Сдала экзамен на пять! Отмечаю цветами",
        "Стипендию дали! Часть — на цветы, это инвестиция в настроение", "Мама приезжает в гости. Хочу, чтобы в комнате было красиво",
        "А букет поместится в рюкзак? Шучу"],
      bye: ["Ааа, красота! Спасибо!", "Всё, иду фоткать на подоконнике", "Соседка обалдеет!", "Лучшая трата стипендии", "Буду приходить после каждого экзамена!"],
      wait: ["Пока жду, повторю билеты", "Можно я пока полюбуюсь теплицей?"] },
    { id: "semen", name: "Семёныч", dat: "Семёнычу", H: 1.95,
      hi: ["Здравствуй, дочка. Моей Гале — букет из {f}", "Пятьдесят лет вместе. Каждый год — цветы, традиция",
        "Галя опять ворчит. Проверенное средство — букет", "В молодости я ей ромашки с поля носил. Теперь вот к тебе хожу",
        "Внучка в гости едет. Хочу встретить красиво, по-нашему", "Мне без лишнего — чтоб скромно, но со вкусом"],
      bye: ["Ай, спасибо! Галя расцветёт", "Вот это я понимаю — работа!", "Здоровья тебе, дочка", "Пойду, пока Галя сериал не досмотрела", "Эх, молодость вспомнил!"],
      wait: ["Не торопись, дочка. Я на лавочке посижу", "В наше время очередь за цветами была до угла"] },
    { id: "artur", name: "Артур", dat: "Артуру", H: 2.16,
      hi: ["Сегодня делаю предложение! Нужен букет из {f}. Руки трясутся…", "Первое свидание! Какие цветы говорят «я не странный»?",
        "Она сказала «да»! Теперь букет для её мамы", "Отрепетировал речь сто раз. Осталось — цветы",
        "Мне букет, после которого точно не откажут", "Мы поссорились из-за ерунды. Хочу помириться красиво", "Месяц вместе! Это же считается годовщиной?"],
      bye: ["Ты спасла мою личную жизнь!", "Если всё получится — позову на свадьбу", "Идеально. Теперь главное — не уронить", "Сердце колотится… Спасибо!", "Она будет счастлива. И я тоже"],
      wait: ["Повторяю речь… «Ты — моё всё»… Нет, не так", "Главное — не волноваться. Я не волнуюсь. Совсем"] },
    { id: "sonya", name: "Соня", dat: "Соне", H: 1.45,
      hi: ["Здравствуйте! Я копила монетки в копилке. Хочу букет маме!", "Только тссс! Это сюрприз для бабушки", "А можно букет из {f}? Самый-самый красивый!",
        "Мне сегодня семь лет! Хочу цветочек", "А цветочки умеют разговаривать? Мама говорит, им надо петь",
        "Я нарисовала открытку. Теперь нужен букет к ней", "Можно я посмотрю, как ты собираешь букет?"],
      bye: ["Ура-а-а! Спасибо!", "Мама точно заплачет от радости!", "Я буду поливать его каждый день!", "Ты самая лучшая цветочница!", "Побегу домой! Пока-пока!"],
      wait: ["А пчёлки не кусаются?", "Я тоже буду цветочницей, когда вырасту!"] },
    { id: "tamara", name: "Тамара", dat: "Тамаре", H: 2.0,
      hi: ["Клавочка, привет! Букет из {f}, и рассказывай, что новенького", "Ты слышала? Стас опять с цветами бегал. Интересно, к кому…",
        "Мне на дачу, к самовару. Чтоб соседи завидовали", "Иду знакомиться к новой соседке. С пустыми руками неприлично",
        "Говорят, у тебя сам Миша цветы забирает. Правда?", "Мне что-нибудь яркое! Я сегодня в настроении",
        "Подруге сорок лет. Вернее, она говорит, что тридцать"],
      bye: ["Ой, прелесть! Всем расскажу, где брала", "Вот это вкус! Не то что в городе", "Спасибо, Клавочка! Заходи, посплетничаем",
        "Соседки от зависти позеленеют", "Ну всё, побежала! Новости не ждут"],
      wait: ["А кто это у тебя в теплице? Новенький сорт?", "Пока жду, расскажу: Жора вчера опять…"] },
    { id: "rustam", name: "Рустам", dat: "Рустаму", H: 2.12,
      hi: ["Салам! Машина под окном, жена дома ждёт. Букет из {f}!", "Счётчик тикает, но для жены ничего не жалко", "У дочки выпускной. Папа должен быть с цветами",
        "Пассажир попросил заехать за цветами. Говорит, решается его судьба", "Двадцать лет за рулём, двадцать лет жене цветы вожу",
        "Сегодня без повода. Просто люблю!"],
      bye: ["Вах, красота! Спасибо, сестра", "Жена улыбнётся — день удался", "Если надо куда отвезти — звони", "Пять звёзд, как лучшему пассажиру!", "Всё, полетел! Пробки не ждут"],
      wait: ["Я на аварийке, но для цветов можно", "Не спеши, красиво сделай"] },
    { id: "irina", name: "Ирина", dat: "Ирине", H: 2.06,
      hi: ["Добрый день! Букет из {f} в ординаторскую", "Прописываю пациентам цветы: любоваться три раза в день",
        "Сегодня выписываю бабушку, ей девяносто! Нужен праздничный букет", "Ночная смена позади. Хочу себе что-то красивое",
        "У нашей медсестры юбилей. Она всех нас спасает", "Цветы — лучшее лекарство от хандры. Проверено"],
      bye: ["Диагноз: восторг. Лечить не будем", "Спасибо! Пациенты будут рады", "Чудесно. Лучше любого витамина", "Беру! Отделение засияет", "Будь здорова — и цветы тоже"],
      wait: ["Подожду. После смены торопиться некуда", "Как тут спокойно… Лучше любого отпуска"] },
    { id: "max", name: "Макс", dat: "Максу", H: 2.18,
      hi: ["Йо! После пробежки за цветами — лучшая заминка", "Выиграл забег! Медаль есть, теперь букет для мамы",
        "Тренер дал выходной. Беру букет из {f}", "Девушка из соседнего зала… Короче, мне нужен букет",
        "У сестры соревнования. Встречу её с цветами на финише", "Проверим: донесу букет бегом и не помну?"],
      bye: ["Мощно! Спасибо!", "Это мой лучший результат за неделю", "Побежал! Буквально", "Финиш! Букет в руках", "Респект флористу!"],
      wait: ["Пока жду — сорок приседаний. Раз… два…", "Не спеши, у меня как раз пульс восстанавливается"] },
    { id: "alisa", name: "Алиса", dat: "Алисе", H: 2.08,
      hi: ["Привет! Хочу нарисовать натюрморт с букетом из {f}", "Какой оттенок у лепестков! Чистый пастельный розовый",
        "Мне для вдохновения. Муза капризная, любит цветы", "Выставка завтра, а главной картины нет. Спасай!",
        "Можно букет с настроением «утро на даче»?", "Пишу портрет. Модель без цветов — просто человек"],
      bye: ["Это же готовая картина!", "Спасибо! Напишу его маслом", "Цвета идеальные, даже смешивать не надо", "Подарю тебе набросок — обещаю", "Вдохновение вернулось!"],
      wait: ["У тебя тут всё такое живописное, хоть мольберт ставь", "Подожду и сделаю пару набросков"] },
    { id: "tima", name: "Тимофей", dat: "Тимофею", H: 1.5,
      hi: ["Здрасьте! Мне букет учительнице. Чтобы двойку не поставила… шучу!", "Мама сказала купить цветы, а сдачу — мне на мороженое",
        "Мне букет из {f}. Девочке из класса. Только никому!", "Я сам заработал — мыл машину соседу!",
        "Бабушка любит цветы. А я люблю бабушку", "У нас в классе конкурс: кто принесёт самый красивый букет"],
      bye: ["Спасибо! Я самый крутой в классе!", "Ого! Это лучше, чем мороженое", "Бегу! Только бы не уронить", "Мама обрадуется! И сдача осталась!", "Можно я приду ещё завтра?"],
      wait: ["А подсолнух колючий?", "Можно я пока на грядки посмотрю?"] },
  ];
  for (const p of FOLK) { const k = FOLK_LOOK[p.id].kid; p.w = 400; p.h = k ? 780 : 1000; p.look = FOLK_LOOK[p.id]; }
  const CAST = HEROES.concat(FOLK);
  // реплики идут вперемешку и не повторяются, пока не прозвучат все
  const WAIT = ["Я подожду, не торопись 🌸", "Как у тебя тут пахнет!", "Клава, я тут! 🙋", "Какие грядки красивые…", "Вот бы и мне такой садик"];
  const DECK = {};
  function line(key, arr, c) {
    let d = DECK[key];
    if (!d || !d.list.length) {
      const list = arr.map((_, i) => i);
      for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
      if (d && list.length > 1 && list[list.length - 1] === d.last) list.unshift(list.pop());
      d = DECK[key] = { list, last: d ? d.last : -1 };
    }
    const i = d.list.pop(); d.last = i;
    return arr[i].replace("{f}", c ? FL[c.t - 1].gen : "цветов");
  }
  const talkMs = (s) => Math.min(4600, 1900 + s.length * 45);

  // ---------------- состояние (S.fl) ----------------
  function fresh() {
    return { v: 1, coins: 30, seeds: {}, inv: {}, plots: {}, up: {}, cl: [], cid: 0, carry: null, sel: 1, look: "uniform",
      tut: 0, rainTo: 0, fairTo: 0, sold: 0, earned: 0, at: 0, zoom: 0 };
  }
  const num = (x, d) => (Number.isFinite(+x) ? +x : d);
  function fix(f) {   // проверка сохранения: всё, что могло испортиться, — к нормальному виду
    const n = fresh();
    if (!f || typeof f !== "object") return n;
    n.coins = Math.max(0, Math.floor(num(f.coins, 30)));
    for (const k of ["seeds", "inv"]) if (f[k] && typeof f[k] === "object") for (const t in f[k]) { const v = Math.floor(num(f[k][t], 0)); if (FL[t - 1] && v > 0) n[k][t] = v; }
    if (f.up && typeof f.up === "object") for (const id in f.up) if (UPBY[id] && f.up[id]) n.up[id] = 1;
    const D = derive(n);
    if (f.plots && typeof f.plots === "object") for (const id in f.plots) {
      const p = f.plots[id];
      if (D.plots.includes(id) && p && FL[p.t - 1] && p.t <= D.tier) { n.plots[id] = { t: p.t, s: num(p.s, 0), d: Math.max(1000, num(p.d, 60000)) }; if (p.w & 3) n.plots[id].w = p.w & 3; }
    }
    // добавки сборного букета: [[сорт, сколько]…], не больше двух
    const mix = (m) => (Array.isArray(m) ? m.filter((x) => Array.isArray(x) && FL[x[0] - 1] && x[1] > 0).slice(0, 2).map((x) => [x[0], Math.min(12, Math.floor(x[1]))]) : []);
    if (Array.isArray(f.cl)) n.cl = f.cl.filter((c) => c && FL[c.t - 1] && c.n > 0 && CAST[c.h]).slice(0, 9).map((c) => { const o = { id: num(c.id, 0), h: c.h, t: c.t, n: Math.min(12, c.n) }, m = mix(c.m); if (m.length) o.m = m; return o; });
    n.cid = Math.max(num(f.cid, 0), ...n.cl.map((c) => c.id), 0);
    if (f.carry && FL[f.carry.t - 1]) { n.carry = { cid: num(f.carry.cid, 0), t: f.carry.t, n: Math.min(12, num(f.carry.n, 3)) }; const m = mix(f.carry.m); if (m.length) n.carry.m = m; }
    if (n.carry && !n.cl.some((c) => c.id === n.carry.cid)) { for (const [t, k] of parts(n.carry)) n.inv[t] = (n.inv[t] || 0) + k; n.carry = null; }
    n.sel = FL[f.sel - 1] ? f.sel : 1;
    n.look = f.look === "own" ? "own" : "uniform";
    n.tut = Math.max(0, Math.min(9, Math.floor(num(f.tut, 0))));
    for (const k of ["rainTo", "fairTo", "sold", "earned", "at", "zoom"]) n[k] = Math.max(0, num(f[k], 0));
    return n;
  }
  function derive(f) {
    const d = { tier: 1, plots: ["m1_0", "m1_1", "m1_2"], speed: 0, ghspeed: 0, yld: 0, wrap: 0, shop: 1, has: {}, n: 0 };
    for (const u of UP) if (f.up[u.id]) {
      d.has[u.id] = 1; d.n++;
      const e = u.eff;
      if (e.tier) d.tier = Math.max(d.tier, e.tier);
      if (e.plots) d.plots.push(...e.plots);
      if (e.speed) d.speed += e.speed;
      if (e.ghspeed) d.ghspeed += e.ghspeed;
      if (e.yld) d.yld += e.yld;
      if (e.price) d.wrap += e.price;
      if (e.shop) d.shop = Math.max(d.shop, e.shop);
    }
    d.q = d.shop + 2; d.priceMul = 1 + d.wrap + 0.1 * (d.shop - 1); d.sizeMax = 3 + d.shop;
    return d;
  }
  const parts = (c) => [[c.t, c.n]].concat(c.m || []);   // из чего букет: главный сорт и добавки

  // ---------------- состояние набережной (S.quay) ----------------
  // Отдельно от S.fl: прежняя версия игры собирает S.fl заново и потеряла бы незнакомые поля, а S.quay она не трогает.
  // g — гости кофейни { id, h — кто, s — столик, r — напиток, st: 0 ждёт, 1 чашка на подносе, q — сердечко удалось }
  function freshQ() {
    return { v: 1, up: {}, seen: 0, tips: {}, g: [], gid: 0, cups: 0, boat: null, trips: 0, ex: { d: 0, n: 0, all: 0 }, day: null, bf: {}, bfAll: 0, catAt: 0, wat: 0, at: 0 };
  }
  function fixQ(q) {
    const n = freshQ();
    if (!q || typeof q !== "object") return n;
    const ob = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {}), int = (x) => Math.max(0, Math.floor(num(x, 0)));
    for (const id in ob(q.up)) if (TUBY[id] && q.up[id]) n.up[id] = 1;
    n.seen = q.seen ? 1 : 0; n.bfAll = q.bfAll ? 1 : 0;
    for (const k in ob(q.tips)) if (/^[a-z]{2,8}$/.test(k) && q.tips[k]) n.tips[k] = 1;
    for (const k in ob(q.bf)) if (BFBY[k] && int(q.bf[k])) n.bf[k] = int(q.bf[k]);
    for (const k of ["cups", "trips", "catAt", "wat", "at"]) n[k] = int(q[k]);
    const e = ob(q.ex); n.ex = { d: Math.floor(num(e.d, 0)), n: Math.min(60, int(e.n)), all: int(e.all) };
    const seats = deriveQ(n).seats, busy = new Set();
    if (Array.isArray(q.g)) for (const g of q.g) {
      if (!g || !CAST[g.h] || !(g.s >= 0 && g.s < seats) || busy.has(g.s) || !CUPS[g.r]) continue;
      busy.add(g.s); n.g.push({ id: int(g.id), h: g.h, s: g.s, r: g.r, st: g.st === 1 ? 1 : 0, q: g.q ? 1 : 0 });
    }
    n.gid = Math.max(int(q.gid), ...n.g.map((g) => g.id), 0);
    const b = q.boat;
    if (b && typeof b === "object" && Array.isArray(b.need)) {
      const need = b.need.filter((x) => Array.isArray(x) && FL[x[0] - 1] && x[1] > 0).slice(0, 3).map((x) => [x[0], Math.min(200, Math.floor(x[1]))]);
      if (need.length) { n.boat = { k: int(b.k) % BOATS.length, need, got: {}, back: int(b.back), lk: Math.min(200, int(b.lk)) }; for (const [t, k] of need) { const v = Math.min(k, int(ob(b.got)[t])); if (v) n.boat.got[t] = v; } }
    }
    const d = q.day;
    if (d && typeof d === "object" && Array.isArray(d.k)) {
      const k = d.k.filter((x) => TASKS[x]).slice(0, 3);
      if (k.length) { n.day = { d: Math.floor(num(d.d, 0)), k, n: {}, got: {}, all: d.all ? 1 : 0 }; for (const x of k) { n.day.n[x] = int(ob(d.n)[x]); if (ob(d.got)[x]) n.day.got[x] = 1; } }
    }
    return n;
  }
  function deriveQ(q) {
    const d = { has: {}, n: 0, seats: 0, tray: 1, cup: 1, brew: 2400, guest: 14, boat: 1, boatMin: 40, can: 0, tip: 1.5, all: 1 };
    for (const u of TU) if (q.up[u.id]) {
      const e = u.eff; d.has[u.id] = 1; d.n++;
      for (const k of ["seats", "tray"]) if (e[k]) d[k] = Math.max(d[k], e[k]);
      for (const k of ["cup", "boat"]) if (e[k]) d[k] += e[k];
      for (const k of ["brew", "boatMin", "can", "tip", "all"]) if (e[k]) d[k] = e[k];
      if (e.guest) d.guest *= e.guest;
    }
    return d;
  }

  let F = null, D = null;   // F — S.fl, D — что дают купленные улучшения
  let Q = null, QD = null;  // Q — S.quay (набережная), QD — что дают её улучшения
  function st() {
    const S = api.S();
    if (!S.fl || S.fl.v !== 1) S.fl = fix(S.fl);
    if (!S.quay || S.quay.v !== 1) S.quay = fixQ(S.quay);
    F = S.fl; D = derive(F); Q = S.quay; QD = deriveQ(Q); return F;
  }
  const now = () => (api.now ? api.now() : Date.now());
  const today = () => (api.dayKey ? api.dayKey() : Math.floor(now() / 86400000));
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  function dur(sec) {
    sec = Math.max(0, Math.ceil(sec));
    if (sec < 60) return sec + " с";
    if (sec < 3600) { const m = Math.floor(sec / 60), s = sec % 60; return m + ":" + String(s).padStart(2, "0"); }
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h + " ч" + (m ? " " + m + " мин" : "");
  }
  const growText = (t) => { const s = FL[t - 1].grow; return s < 3600 ? Math.round(s / 60) + " мин" : Math.round(s / 3600) + " ч"; };

  // ---------------- правила ----------------
  function growMs(t, gh) {
    let ms = FL[t - 1].grow * 1000 * (1 - D.speed);
    if (gh) ms *= 0.5 * (1 - D.ghspeed);
    if (F.rainTo > now()) ms *= 0.5;
    return Math.max(1000, Math.round(ms));
  }
  function plotState(id) {
    const p = F.plots[id]; if (!p) return { k: "empty" };
    const el = now() - p.s;
    return el >= p.d ? { k: "ready", t: p.t } : { k: "grow", t: p.t, p: Math.max(0, el / p.d), left: (p.d - el) / 1000 };
  }
  // ---------------- чего просят покупатели ----------------
  // Раньше просили только три самых дорогих сорта из посаженных, и очередь вставала: новые цветы ещё растут, а старые,
  // которых полная сумка, никому не нужны — и на семена нет монеток. Теперь просят то, что уже есть или вот-вот вырастет,
  // простые цветы берут добавкой в сборный букет, а долгий сорт в очереди может ждать только один клиент.
  const SOON = 120000, MIX = 1.15, TOPW = [50, 28, 14, 6, 4, 3, 3, 2, 2, 2];
  const flSum = (list) => list.reduce((a, [t, n]) => a + n * FL[t - 1].val, 0);
  const hasAll = (c) => parts(c).every(([t, n]) => (F.inv[t] || 0) >= n);
  const fair = () => (F.fairTo > now() ? 1.5 : 1);
  function pay(c) { return Math.round(flSum(parts(c)) * D.priceMul * (c.m && c.m.length ? MIX : 1) * QD.all * fair()) + 1; }
  function roll(list, w) {
    const W = list.map((x, i) => Math.max(0, w(x, i))); let r = Math.random() * W.reduce((a, b) => a + b, 0);
    for (let i = 0; i < list.length; i++) if ((r -= W[i]) < 0) return list[i];
    return list[list.length - 1];
  }
  // сколько цветов свободно: в сумке минус обещанное тем, кто уже ждёт (skip — этого клиента не считать)
  function freeInv(skip) {
    const m = {}; for (const t in F.inv) m[t] = F.inv[t];
    for (const c of F.cl) if (c !== skip && !(F.carry && F.carry.cid === c.id)) for (const [t, n] of parts(c)) m[t] = (m[t] || 0) - n;
    return m;
  }
  function soonInv() {   // сколько соберётся с грядок за две минуты
    const m = {}, t = now();
    for (const id in F.plots) { const p = F.plots[id]; if (p.s + p.d - t <= SOON) m[p.t] = (m[p.t] || 0) + YIELD + D.yld; }
    return m;
  }
  const waits = (c, soon) => parts(c).some(([t, n]) => (F.inv[t] || 0) + (soon[t] || 0) < n);   // заказ нельзя собрать ни сейчас, ни скоро
  const planted = (t) => Object.values(F.plots).some((p) => p.t === t);
  function newOrder(skip) {
    const inv = freeInv(skip), soon = soonInv(), kinds = Array.from({ length: D.tier }, (_, i) => D.tier - i);   // от дорогих к простым
    const have = kinds.filter((t) => (inv[t] || 0) >= 3), next = kinds.filter((t) => !have.includes(t) && (inv[t] || 0) + (soon[t] || 0) >= 3);
    const later = kinds.filter((t) => !have.includes(t) && !next.includes(t) && planted(t));
    let t = 1, n = 3 + Math.floor(Math.random() * (D.sizeMax - 2));
    const alone = !skip && F.cl.length > 0 && !F.cl.some((c) => waits(c, soon));   // никто ещё не ждёт долгого сорта
    if (later.length && (have.length || next.length) && alone && Math.random() < 0.25) t = later[0];
    else if (have.length) { t = roll(have, (x, i) => TOPW[i]); n = Math.min(n, inv[t]); }
    else if (next.length) { t = roll(next, (x, i) => TOPW[i]); n = Math.min(n, (inv[t] || 0) + soon[t]); }
    else if (later.length) { const left = (x) => Math.min(...Object.values(F.plots).filter((p) => p.t === x).map((p) => p.s + p.d)); t = later.reduce((a, b) => (left(b) < left(a) ? b : a)); }
    else t = selSeed() || kinds.find((x) => F.coins >= FL[x - 1].seed) || 1;
    const o = { t, n }, add = have.filter((x) => x !== t && inv[x] >= 2);
    if (have.includes(t) && add.length && F.sold >= 3 && Math.random() < 0.45) {   // сборный букет: добавка из того, чего в сумке много
      const more = () => { const a = roll(add, (x) => Math.sqrt(inv[x])), k = Math.min(inv[a], 2 + Math.floor(Math.random() * Math.min(4, D.sizeMax - 2))); add.splice(add.indexOf(a), 1); return [a, k]; };
      o.m = [more()];
      if (D.shop >= 4 && add.length && Math.random() < 0.4) o.m.push(more());
    }
    return o;
  }
  function setOrder(c, o) { c.t = o.t; c.n = o.n; if (o.m) c.m = o.m; else delete c.m; }
  // пришла в лавку, а вся очередь ждёт невыросшего, хотя в сумке есть другое: клиенты сразу просят то, что есть (один может подождать)
  function healQueue() {
    const soon = soonInv(); let keep = 1, k = 0;
    for (const c of F.cl) {
      if ((F.carry && F.carry.cid === c.id) || !waits(c, soon)) continue;
      if (F.cl.length > 1 && parts(c).every(([t, n]) => (F.inv[t] || 0) >= n || planted(t)) && keep-- > 0) continue;
      const o = newOrder(c); if (!waits(o, soon)) { setOrder(c, o); k++; }
    }
    return k;
  }
  let lastCame = -1;
  function addClient(force) {
    if (F.cl.length >= D.q) return null;
    const busy = new Set(F.cl.map((c) => c.h).concat(Q.g.map((g) => g.h)));   // кто пьёт кофе на набережной, в очереди не стоит
    let free = CAST.map((h, i) => i).filter((i) => !busy.has(i) && i !== lastCame);
    if (!free.length) free = CAST.map((h, i) => i);
    const fh = free.filter((i) => i < HEROES.length), ff = free.filter((i) => i >= HEROES.length);
    const pool = fh.length && ff.length ? (Math.random() < 0.4 ? fh : ff) : free;   // герои — примерно 2 из 5 клиентов
    const o = force || newOrder();
    const h = force && force.h != null ? force.h : pool[Math.floor(Math.random() * pool.length)];
    lastCame = h;
    const c = { id: ++F.cid, h, t: o.t, n: o.n }; if (o.m) c.m = o.m;
    F.cl.push(c);
    return c;
  }
  // нет ни цветов, ни семян, ни монеток на семена — Зоя подарит пакет ромашек (чтобы не застрять)
  function rescue() {
    const any = Object.values(F.seeds).some((x) => x > 0) || Object.values(F.inv).some((x) => x > 0) || Object.keys(F.plots).length || F.carry;
    if (!any && F.coins < FL[0].seed * 3) { F.seeds[1] = (F.seeds[1] || 0) + 6; F.sel = 1; say("Баба Зоя подарила пакет семян ромашек 🌼", 4000); hud(); save(); }
  }

  // ---------------- иконки ----------------
  const OL = "#2E2530";
  function icon(t, s) {
    const f = FL[t - 1], S = s || 22;
    const pet = (n, r, rx, ry, col, extra) => Array.from({ length: n }, (_, i) => { const a = (i * 360) / n; return `<ellipse cx="20" cy="${20 - r}" rx="${rx}" ry="${ry}" fill="${col}" stroke="${OL}" stroke-width="1.6" transform="rotate(${a} 20 20)" ${extra || ""}/>`; }).join("");
    let g = "";
    switch (f.id) {
      case "daisy": g = pet(8, 8, 3.6, 7, "#FFFFFF") + `<circle cx="20" cy="20" r="5" fill="#FFC93C" stroke="${OL}" stroke-width="1.6"/>`; break;
      case "tulip": g = `<path d="M20 36 L20 24" stroke="#4FA85A" stroke-width="3"/><path d="M10 10 Q11 26 20 27 Q29 26 30 10 L25 15 L20 8 L15 15 Z" fill="${f.c}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`; break;
      case "sunflower": g = pet(12, 9, 3.2, 7, "#FFC83A") + `<circle cx="20" cy="20" r="7" fill="#7A4A26" stroke="${OL}" stroke-width="1.6"/>`; break;
      case "lavender": g = `<path d="M20 37 L20 12" stroke="#4FA85A" stroke-width="2.6"/>` + [6, 10, 14, 18, 22, 26].map((y, i) => `<ellipse cx="${i % 2 ? 23 : 17}" cy="${y}" rx="3.6" ry="3" fill="${f.c}" stroke="${OL}" stroke-width="1.3"/>`).join(""); break;
      case "peony": g = `<circle cx="20" cy="20" r="14" fill="${f.c}" stroke="${OL}" stroke-width="1.8"/><circle cx="20" cy="19" r="9" fill="#FFB8D3" stroke="${OL}" stroke-width="1.4"/><circle cx="20" cy="18" r="4.5" fill="#FFD3E4" stroke="${OL}" stroke-width="1.2"/>`; break;
      case "hydrangea": g = [[20, 12], [12, 17], [28, 17], [20, 21], [14, 26], [26, 26], [20, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${i % 2 ? "#C6B2FF" : f.c}" stroke="${OL}" stroke-width="1.4"/>`).join(""); break;
      case "rose": g = `<circle cx="20" cy="20" r="13" fill="${f.c}" stroke="${OL}" stroke-width="1.8"/><path d="M20 20 m-2 0 a3 3 0 1 1 4 2 a6 6 0 1 1 -9 -5 a9 9 0 1 1 14 9" fill="none" stroke="#B3123A" stroke-width="1.8"/>`; break;
      case "lily": g = pet(6, 9, 4, 9, "#FFF4F8") + `<circle cx="20" cy="20" r="4" fill="#FF8FB1" stroke="${OL}" stroke-width="1.4"/>`; break;
      case "orchid": g = pet(5, 8, 5, 7.5, f.c) + `<ellipse cx="20" cy="24" rx="5" ry="4" fill="#FFFFFF" stroke="${OL}" stroke-width="1.4"/><circle cx="20" cy="19" r="2.4" fill="#B5179E"/>`; break;
      default: g = `<path d="M20 4 L24.5 15 L36 15.5 L27 23 L30 35 L20 28.5 L10 35 L13 23 L4 15.5 L15.5 15 Z" fill="${f.c}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="20" r="4" fill="#FFFFFF"/><path d="M32 4 l1.5 4 l4 1.5 l-4 1.5 l-1.5 4 l-1.5 -4 l-4 -1.5 l4 -1.5 Z" fill="#FFFFFF" stroke="${OL}" stroke-width="1"/>`;
    }
    return `<svg class="fl-ic" viewBox="0 0 40 40" width="${S}" height="${S}">${g}</svg>`;
  }
  const COIN = `<i class="fl-coin"></i>`;

  // ---------------- окно ----------------
  let scr = null, built = false, loading = null, isOpen = false, full = false;
  const $ = (id) => document.getElementById(id);
  function tg() { return api.tg && api.tg(); }
  function back() { if ($("flOv") && !$("flOv").hidden) { closeOv(); return; } close(); }
  function tgEnter() {
    const t = tg(); if (!t) return;
    try { if (t.isVersionAtLeast("8.0") && /^(ios|android)$/.test(t.platform) && !t.isFullscreen) { t.requestFullscreen(); full = true; } } catch (e) { }
    try { if (t.isVersionAtLeast("7.7")) t.disableVerticalSwipes(); } catch (e) { }
    try { t.BackButton.offClick(back); t.BackButton.onClick(back); t.BackButton.show(); } catch (e) { }
  }
  function tgLeave() {
    const t = tg(); if (!t) return;
    try { if (full && t.isFullscreen) t.exitFullscreen(); } catch (e) { }
    full = false;
    try { if (t.isVersionAtLeast("7.7")) t.enableVerticalSwipes(); } catch (e) { }
    try { t.BackButton.offClick(back); t.BackButton.hide(); } catch (e) { }
  }
  function makeScreen() {
    scr = document.createElement("div"); scr.id = "flScreen"; scr.className = "fl"; scr.hidden = true;
    scr.innerHTML = `<canvas id="flCv"></canvas>
      <div class="fl-hud">
        <div id="flLabels"></div>
        <div class="fl-top">
          <button class="fl-x" data-f="close">✕</button>
          <div class="fl-title"><b>Цветочный</b><span id="flLv"></span></div>
          <div class="fl-pill"><i class="fl-coin"></i><b id="flCoins">0</b></div>
          <button class="fl-pill gl" data-f="gl"><span>💎</span><b id="flGl">0</b><i>+</i></button>
        </div>
        <div class="fl-bag" id="flBag"></div>
        <div class="fl-side">
          <button data-f="build"><i>🛠</i>Стройка</button>
          <button data-f="boost"><i>⚡</i>Бусты</button>
          <button data-f="day" id="flDay"><i>📋</i>Дела</button>
          <button data-f="look"><i>👗</i>Наряд</button>
          <button data-f="zoom"><i>🔍</i>Вид</button>
          ${api.test ? `<button data-f="tskip"><i>⏩</i>+10 мин</button>` : ""}
        </div>
        <div class="fl-boosts" id="flBoosts"></div>
        <button class="fl-seed" data-f="seedpick" id="flSeed"></button>
        <button class="fl-act" id="flAct" data-f="act" hidden></button>
        <div class="fl-say" id="flSay" hidden></div>
        <button class="fl-brew" id="flBrew" data-f="brew" hidden></button>
        <div class="fl-joy" id="flJoy" hidden><i></i></div>
        <div class="fl-toast" id="flToast" hidden></div>
      </div>
      <div class="fl-ov" id="flOv" hidden></div>
      <div class="fl-load" id="flLoad"><div class="fl-load-in"><div class="fl-load-ic">🌷</div><b>Клава едет в цветочный…</b><div class="fl-load-bar"><i id="flLoadBar"></i></div><div class="fl-load-t" id="flLoadT"></div></div></div>`;
    document.body.appendChild(scr);
    scr.addEventListener("click", onClick);
  }
  function open() {
    if (!api) return;
    if (!scr) makeScreen();
    st();
    if (isOpen) return;
    isOpen = true; scr.hidden = false; document.body.classList.add("gs-on", "fl-on"); tgEnter();
    api.sfx && api.sfx("whoosh");
    if (!built) {
      $("flLoad").hidden = false;
      // закрыли во время загрузки и открыли снова — ждём ту же загрузку (второй 3D не создаём, вход — один раз)
      if (!loading) loading = boot().then(() => { if (isOpen) { $("flLoad").hidden = true; enter(); } }).catch((e) => {
        loading = null;
        console.error("flowers", e);
        $("flLoadT").innerHTML = `Не получилось включить 3D на этом телефоне 😔<br><small>${String(e && e.message || e).slice(0, 120)}</small><br><button class="btn mini" data-f="close">Закрыть</button>`;
      });
    } else { $("flLoad").hidden = true; enter(); }
  }
  function close() {
    if (!scr || !isOpen) return;
    isOpen = false; paused = false;
    stopLoop(); brewStop(); tour = null; if (scr) scr.classList.remove("tour");
    closeOv();
    if (F) { F.at = now(); Q.at = F.at; api.save(); }
    scr.hidden = true; document.body.classList.remove("gs-on", "fl-on");
    tgLeave();
    api.onClose && api.onClose();
  }
  // после гардероба (он открывается поверх и при закрытии снимает полноэкранный режим) — вернуть всё как было
  let paused = false;
  function pause() {
    paused = true; stopLoop();
    const t = tg(); try { if (t) t.BackButton.offClick(back); } catch (e) { }
  }
  function resume() {
    if (!isOpen) return;
    paused = false;
    document.body.classList.add("gs-on", "fl-on"); tgEnter();
    lookChanged(); hud(); startLoop();
  }

  // ---------------- загрузка 3D ----------------
  let R = null, scene = null, cam = null, cv = null, world = null, dyn = null, last = 0, raf = 0;
  function progress(p, t) { if ($("flLoadBar")) $("flLoadBar").style.width = Math.round(p * 100) + "%"; if (t != null && $("flLoadT")) $("flLoadT").textContent = t; }
  async function boot() {
    const c = document.createElement("canvas");
    if (!(c.getContext("webgl2"))) throw new Error("Нет WebGL2");
    progress(0.1, "Загружаю 3D…");
    T = await import("./three.module.min.js?v=" + VER);
    progress(0.5, "Строю остров…");
    cv = $("flCv");
    R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    R.setClearColor(0x000000, 0);
    scene = new T.Scene();
    scene.fog = new T.Fog(0xD9F1FF, 34, 70);
    cam = new T.PerspectiveCamera(50, 1, 0.5, 160);
    TW.hemi = new T.HemisphereLight(0xFFFFFF, 0xBFE3C4, 1.7); scene.add(TW.hemi);
    const sun = TW.sun = new T.DirectionalLight(0xFFF2E2, 1.6); sun.position.set(-6, 14, 9); scene.add(sun);
    initMats();
    await loadHeroes();
    progress(0.7, "Наряжаю Клаву…");
    buildWorld();
    await makeKlava();
    makeCat().catch(() => { }); makeHands().catch(() => { });   // кот, лейка и поднос догружаются уже после открытия
    progress(1, "");
    built = true;
    bindInput();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { stopLoop(); if (isOpen && F) { F.at = now(); save(); } }
      else if (isOpen && !paused) { if (catchUp()) syncClients(); startLoop(); }
    });
  }
  // пока игрока не было, клиенты собирались: по одному за 5 минут, не больше очереди
  function catchUp() {
    let k = 0;
    if (F.tut >= 9 && F.at) { k = Math.max(0, Math.min(Math.floor((now() - F.at) / 300000), D.q - F.cl.length)); for (let i = 0; i < k; i++) addClient(); }
    F.at = now();
    return k;
  }
  function enter() {
    st();
    const ready = F.tut >= 9 ? D.plots.filter((id) => plotState(id).k === "ready").length : 0, k = catchUp();
    if (k > 0 || ready > 0) say([ready ? `Выросли цветы на ${ready} ${plural(ready, "грядке", "грядках", "грядках")}` : "", k ? `${ready ? "в" : "В"} очереди ${k} ${plural(k, "новый клиент", "новых клиента", "новых клиентов")}` : ""].filter(Boolean).join(", ") + " 🌸", 4500);
    rescue(); healQueue(); if (F.tut >= 9) day();
    rebuildDyn(); setMood();
    syncClients(true); fillCafe(); syncGuests(true);
    lookChanged();
    resize();
    hud();
    startLoop();
    if (F.tut === 0) intro();
    else { tutStep(); if (F.tut >= 9 && !Q.seen && (F.sold >= 5 || D.n > 0)) setTimeout(() => { if (isOpen && $("flOv").hidden) news(); }, 700); }
  }
  // камера: на узком экране телефона — дальше, чтобы по ширине было видно ~8 метров острова
  let camD = 15, VW = 1, VH = 1;
  function resize() {
    if (!R) return;
    VW = scr.clientWidth || window.innerWidth; VH = scr.clientHeight || window.innerHeight;
    R.setSize(VW, VH, false); cam.aspect = VW / VH; cam.updateProjectionMatrix();
    { const b = $("flBag"), s = scr.querySelector(".fl-side"); if (b) TOPY = b.offsetTop + 44; if (s) SIDE = { x: s.offsetLeft, y1: s.offsetTop, y2: s.offsetTop + s.offsetHeight }; }
    camD = Math.max(11, Math.min(19, 7.0 / (2 * Math.tan((25 * Math.PI) / 180) * cam.aspect)));
  }
  function startLoop() { if (!raf && built && isOpen && !paused) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  // ---------------- материалы и детали ----------------
  const M = {};
  function initMats() {
    M.v = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    M.fl = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });   // цветы: чашечки видны и изнутри
    M.glass = new T.MeshLambertMaterial({ color: 0xE4F7FF, transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide });
    M.water = new T.MeshLambertMaterial({ color: 0x9FDCF5, transparent: true, opacity: 0.92 });
    M.glow = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    M.shadow = new T.MeshBasicMaterial({ map: radialTex("rgba(46,37,48,0.32)", "rgba(46,37,48,0)"), transparent: true, depthWrite: false, side: T.DoubleSide });
    M.ring = new T.MeshBasicMaterial({ map: ringTex(), transparent: true, depthWrite: false });
    M.heart = new T.SpriteMaterial({ map: iconTex("heart"), transparent: true, depthWrite: false });
    M.coin = new T.SpriteMaterial({ map: iconTex("coin"), transparent: true, depthWrite: false });
    M.drop = new T.SpriteMaterial({ map: iconTex("drop"), transparent: true, depthWrite: false });
    M.steam = new T.SpriteMaterial({ map: radialTex("rgba(255,255,255,0.75)", "rgba(255,255,255,0)"), transparent: true, depthWrite: false });
    M.lamp = new T.SpriteMaterial({ map: radialTex("rgba(255,228,170,0.5)", "rgba(255,206,140,0)"), transparent: true, depthWrite: false, blending: T.AdditiveBlending });
    M.beam = new T.MeshBasicMaterial({ color: 0xFFE9A8, transparent: true, opacity: 0.13, depthWrite: false });
    M.spark = new T.SpriteMaterial({ map: sparkTex(), transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  }
  function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function tex(c) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  function radialTex(a, b) {
    const c = canvas(64, 64), x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return tex(c);
  }
  function ringTex() {
    const c = canvas(128, 128), x = c.getContext("2d");
    x.strokeStyle = "rgba(255,255,255,0.95)"; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 52, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = "rgba(255,95,162,0.9)"; x.lineWidth = 5; x.setLineDash([14, 10]); x.beginPath(); x.arc(64, 64, 52, 0, Math.PI * 2); x.stroke();
    return tex(c);
  }
  function sparkTex() {
    const c = canvas(64, 64), x = c.getContext("2d");
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,240,170,0.8)"); g.addColorStop(1, "rgba(255,240,170,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    x.fillStyle = "#fff"; x.beginPath(); x.moveTo(32, 2); x.lineTo(36, 28); x.lineTo(62, 32); x.lineTo(36, 36); x.lineTo(32, 62); x.lineTo(28, 36); x.lineTo(2, 32); x.lineTo(28, 28); x.fill();
    return tex(c);
  }
  function iconTex(k) {   // сердечко, монетка, капелька — для спрайтов
    const c = canvas(96, 96), x = c.getContext("2d"); x.lineJoin = "round"; x.lineWidth = 7; x.strokeStyle = OL;
    x.beginPath();
    if (k === "heart") { x.moveTo(48, 84); x.bezierCurveTo(30, 68, 9, 54, 9, 33); x.bezierCurveTo(9, 12, 36, 6, 48, 26); x.bezierCurveTo(60, 6, 87, 12, 87, 33); x.bezierCurveTo(87, 54, 66, 68, 48, 84); x.fillStyle = "#FF5FA2"; }
    else if (k === "coin") { x.arc(48, 48, 38, 0, Math.PI * 2); x.fillStyle = "#FFD34D"; }
    else { x.moveTo(48, 8); x.bezierCurveTo(62, 32, 80, 46, 80, 62); x.arc(48, 60, 32, 0.05, Math.PI - 0.05); x.bezierCurveTo(16, 46, 34, 32, 48, 8); x.fillStyle = "#6CC3F2"; }
    x.fill(); x.stroke();
    if (k === "coin") { x.lineWidth = 4; x.strokeStyle = "#B9800A"; x.beginPath(); x.arc(48, 48, 25, 0, Math.PI * 2); x.stroke(); }
    x.fillStyle = "rgba(255,255,255,0.85)"; x.beginPath(); x.ellipse(k === "drop" ? 36 : 31, k === "drop" ? 60 : 32, 6, k === "drop" ? 12 : 9, 0.5, 0, Math.PI * 2); x.fill();
    return tex(c);
  }
  // геометрия с цветом в вершинах: part(геометрия, цвет, [x,y,z], [поворот], [масштаб]); merge — склеить в одну
  function part(geo, hex, p, r, s) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute("color", new T.BufferAttribute(a, 3));
    if (g.attributes.uv) g.deleteAttribute("uv");
    const m = new T.Matrix4().compose(new T.Vector3(...(p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(...(s || [1, 1, 1])));
    g.applyMatrix4(m);
    return g;
  }
  function merge(list) {
    let n = 0; for (const g of list) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let o = 0;
    for (const g of list) {
      pos.set(g.attributes.position.array, o * 3); col.set(g.attributes.color.array, o * 3);
      if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3);
      o += g.attributes.position.count;
    }
    const m = new T.BufferGeometry();
    m.setAttribute("position", new T.BufferAttribute(pos, 3)); m.setAttribute("normal", new T.BufferAttribute(nor, 3)); m.setAttribute("color", new T.BufferAttribute(col, 3));
    m.computeBoundingSphere();
    return m;
  }
  const mesh = (geo, mat) => new T.Mesh(geo, mat || M.v);
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, n) => new T.CylinderGeometry(rt, rb, h, n || 8);
  const sph = (r, a, b) => new T.SphereGeometry(r, a || 7, b || 5);
  const ico = (r, d) => new T.IcosahedronGeometry(r, d || 0);
  const cone = (r, h, n) => new T.ConeGeometry(r, h, n || 6);
  function prism(w, h, d) {   // двускатная крыша: треугольная призма вдоль x
    const s = new T.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.lineTo(-d / 2, 0);
    const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); return g;
  }

  function heartGeo(r, depth) {   // объёмное сердце остриём вниз, стоит лицом к камере
    const s = new T.Shape(); s.moveTo(0, -r);
    s.bezierCurveTo(-r * 0.35, -r * 0.55, -r * 1.12, -r * 0.15, -r * 1.05, r * 0.4); s.bezierCurveTo(-r * 0.98, r * 0.95, -r * 0.25, r * 1.02, 0, r * 0.5);
    s.bezierCurveTo(r * 0.25, r * 1.02, r * 0.98, r * 0.95, r * 1.05, r * 0.4); s.bezierCurveTo(r * 1.12, -r * 0.15, r * 0.35, -r * 0.55, 0, -r);
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: r * 0.14, bevelSize: r * 0.1, bevelSegments: 2, curveSegments: 7 }); g.translate(0, 0, -depth / 2); return g;
  }
  function rod(a, b, r, hex) {   // тонкий провод между двумя точками
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), g = part(cyl(r, r, d.length(), 4), hex);
    g.applyMatrix4(new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); return g;
  }
  function starGeo(r, depth) {   // пятиконечная звезда лицом к камере
    const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: r * 0.16, bevelSize: r * 0.1, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g;
  }
  function hullGeo(l, w, h, k) {   // корпус лодки: нос по x, книзу уже
    const s = new T.Shape(); s.moveTo(-l / 2, -w * 0.4); s.lineTo(l * 0.16, -w / 2); s.quadraticCurveTo(l * 0.4, -w * 0.44, l / 2, 0); s.quadraticCurveTo(l * 0.4, w * 0.44, l * 0.16, w / 2); s.lineTo(-l / 2, w * 0.4); s.closePath();
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 5 }); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < h * 0.1) { p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    g.computeVertexNormals(); return g;
  }

  // ---------------- цветы в 3D ----------------
  const GREEN = "#5DBB63", GREEN_D = "#3F9A4B";
  const FG = {};   // геометрии: FG[t] — цветок, FG.sprout, FG.bud[t]
  function stem(h, list, lean) {
    list.push(part(cyl(0.022, 0.03, h, 5), GREEN, [0, h / 2, 0], [lean || 0, 0, 0]));
    list.push(part(sph(0.08, 5, 3), GREEN_D, [0.07, h * 0.3, 0], [0, 0, -0.6], [1, 0.25, 2.1]));
    list.push(part(sph(0.07, 5, 3), GREEN, [-0.06, h * 0.45, 0.02], [0, 0.4, 0.6], [1, 0.25, 2]));
  }
  function ring(list, n, r, y, geo, col, tilt, scale) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      list.push(part(geo, col, [Math.cos(a) * r, y, Math.sin(a) * r], [0, -a, tilt || 0], scale));
    }
  }
  function flowerGeo(t) {
    const L = [], f = FL[t - 1];
    switch (f.id) {
      case "daisy":
        stem(0.5, L); ring(L, 10, 0.1, 0.52, sph(0.05, 5, 3), "#FFFFFF", 0.15, [2.3, 0.35, 0.9]);
        L.push(part(sph(0.055, 6, 4), "#FFC93C", [0, 0.54, 0], 0, [1, 0.6, 1])); break;
      case "tulip": {
        stem(0.55, L);
        const pts = [[0, 0], [0.07, 0.01], [0.115, 0.08], [0.12, 0.17], [0.1, 0.25], [0.115, 0.28]].map(([x, y]) => new T.Vector2(x, y));
        L.push(part(new T.LatheGeometry(pts, 6), f.c, [0, 0.52, 0]));
        L.push(part(sph(0.07, 6, 4), "#FFB3CB", [0, 0.72, 0], 0, [1, 0.4, 1])); break;
      }
      case "sunflower":
        L.push(part(cyl(0.03, 0.04, 0.95, 5), GREEN, [0, 0.47, 0]));
        L.push(part(sph(0.12, 5, 3), GREEN_D, [0.12, 0.4, 0], [0, 0, -0.5], [1, 0.22, 1.6]));
        ring(L, 14, 0.2, 0.0, sph(0.06, 5, 3), "#FFC83A", 0, [2.2, 0.35, 1]);
        L.push(part(cyl(0.13, 0.13, 0.06, 10), "#7A4A26", [0, 0.03, 0]));
        // голова подсолнуха смотрит на зрителя
        { const head = merge(L.splice(2)); head.rotateX(1.05); head.translate(0, 0.95, 0.05); L.push(head); }
        break;
      case "lavender":
        for (const [x, z, h] of [[0, 0, 0.62], [0.08, 0.05, 0.55], [-0.07, 0.04, 0.58], [0.03, -0.07, 0.5]]) {
          L.push(part(cyl(0.012, 0.016, h, 4), GREEN, [x, h / 2, z]));
          for (let i = 0; i < 6; i++) L.push(part(sph(0.032, 5, 3), i % 2 ? f.c : f.m, [x + (i % 2 ? 0.012 : -0.012), h - 0.03 - i * 0.04, z]));
        }
        L.push(part(sph(0.09, 5, 3), GREEN_D, [0, 0.12, 0], [0, 0, 0.3], [1.6, 0.25, 0.6])); break;
      case "peony":
        stem(0.55, L); L.push(part(ico(0.17, 1), f.c, [0, 0.62, 0], 0, [1, 0.8, 1]));
        L.push(part(ico(0.11, 1), "#FFC2DA", [0, 0.7, 0])); ring(L, 7, 0.16, 0.6, sph(0.07, 5, 3), "#FF8BB8", 0.3, [1.3, 0.5, 1.1]); break;
      case "hydrangea":
        stem(0.5, L);
        for (let i = 0; i < 16; i++) {
          const a = i * 2.39996, y = 1 - (i / 15) * 1.2, r = Math.sqrt(Math.max(0, 1 - y * y));
          L.push(part(ico(0.055, 0), i % 3 ? f.c : f.m, [Math.cos(a) * r * 0.15, 0.62 + y * 0.13, Math.sin(a) * r * 0.15]));
        }
        break;
      case "rose":
        stem(0.55, L); L.push(part(cone(0.07, 0.14, 6), "#C9184A", [0, 0.66, 0]));
        ring(L, 5, 0.075, 0.6, sph(0.07, 5, 3), f.c, -0.35, [1, 0.55, 0.8]);
        ring(L, 6, 0.12, 0.57, sph(0.07, 5, 3), "#FF6B86", -0.6, [1.2, 0.45, 0.9]); break;
      case "lily":
        stem(0.6, L);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; L.push(part(cone(0.05, 0.26, 4), i % 2 ? "#FFE3EC" : f.c, [Math.cos(a) * 0.1, 0.66, Math.sin(a) * 0.1], [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1])); }
        for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; L.push(part(cyl(0.006, 0.006, 0.12, 3), "#7FBF5A", [Math.cos(a) * 0.02, 0.7, Math.sin(a) * 0.02])); L.push(part(sph(0.018, 4, 3), "#FF8A3D", [Math.cos(a) * 0.03, 0.77, Math.sin(a) * 0.03])); }
        L.push(part(sph(0.04, 5, 3), f.m, [0, 0.64, 0])); break;
      case "orchid":
        L.push(part(cyl(0.015, 0.02, 0.55, 4), GREEN, [0, 0.27, 0]));
        L.push(part(sph(0.12, 5, 3), GREEN_D, [0, 0.05, 0], 0, [1.6, 0.3, 0.7]));
        for (const [x, y, z] of [[0.05, 0.6, 0.02], [0.14, 0.52, 0.04], [-0.06, 0.47, 0.06]]) {
          for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; L.push(part(sph(0.045, 5, 3), f.c, [x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, z], [0, 0, a], [1.3, 0.9, 0.35])); }
          L.push(part(sph(0.03, 5, 3), "#FFFFFF", [x, y - 0.02, z + 0.03]));
          L.push(part(sph(0.015, 4, 3), f.m, [x, y + 0.01, z + 0.04]));
        }
        break;
      default:   // звёздная роза: бледно-голубая, со звёздочкой
        stem(0.58, L); L.push(part(cone(0.07, 0.14, 5), "#DFF6FF", [0, 0.69, 0]));
        ring(L, 5, 0.08, 0.62, sph(0.075, 5, 3), f.c, -0.35, [1, 0.55, 0.8]);
        ring(L, 5, 0.13, 0.59, sph(0.075, 5, 3), "#C8EEFF", -0.6, [1.2, 0.45, 0.9]);
        L.push(part(new T.OctahedronGeometry(0.06, 0), "#FFF6B0", [0, 0.86, 0], [0, 0.6, 0], [1, 1.3, 0.4]));
    }
    return merge(L);
  }
  function makeFlowerGeos() {
    for (let t = 1; t <= FL.length; t++) {
      FG[t] = flowerGeo(t);
      const L = []; stem(0.38, L); L.push(part(sph(0.06, 6, 4), FL[t - 1].c === "#FFFFFF" ? "#E9F7D9" : FL[t - 1].c, [0, 0.42, 0], 0, [0.8, 1.4, 0.8]));
      L.push(part(sph(0.05, 5, 3), GREEN, [0, 0.36, 0], 0, [1.1, 0.8, 1.1]));
      FG["b" + t] = merge(L);
    }
    const S = []; S.push(part(cyl(0.012, 0.016, 0.16, 4), GREEN, [0, 0.08, 0]));
    S.push(part(sph(0.05, 5, 3), GREEN, [0.05, 0.16, 0], [0, 0, -0.5], [1, 0.25, 1.8])); S.push(part(sph(0.05, 5, 3), GREEN, [-0.05, 0.17, 0], [0, 0, 0.5], [1, 0.25, 1.8]));
    FG.sprout = merge(S);
  }

  // ---------------- карта острова ----------------
  // x — вправо, z — к камере. Лавка у южного берега, полянки по бокам, теплицы и оранжерея — на севере.
  const ISLE = { cx: 0, cz: -10, rx: 13, rz: 16.5 };
  const SHOP = { x: 0, z: -6.4, w: 5.6, d: 3.6 };
  const TABLE = { x: -2.3, z: -3.5 }, CART = { x: -4.6, z: -1.6 }, SPAWN = { x: 0, z: -0.6 };
  const ENTRY = { x: 11.4, z: -1.2 };
  const QUEUE = Array.from({ length: 9 }, (_, k) => ({ x: 1.5 + 1.08 * k, z: -2.7 + 0.36 * k }));
  const ZONES = {
    m1: { x: 7.2, z: -8.4, name: "Полянка у лавки", up: null },
    m2: { x: 0, z: -14.4, name: "Солнечная поляна", up: "m2" },
    m3: { x: -7.2, z: -8.4, name: "Озёрная поляна", up: "m3" },
    g1: { x: 6.6, z: -15.2, name: "Теплица", up: "gh1", gh: 1 },
    g2: { x: -6.6, z: -15.2, name: "Вторая теплица", up: "gh2", gh: 1 },
    g3: { x: 0, z: -21.4, name: "Хрустальная оранжерея", up: "gh3", gh: 1 },
  };
  const PLOTS = {};
  for (const k in ZONES) {
    const Z = ZONES[k]; let i = 0;
    for (const dz of [0.8, -0.8]) for (const dx of [-1.6, 0, 1.6]) PLOTS[k + "_" + i++] = { x: Z.x + dx, z: Z.z + dz, gh: !!Z.gh, zone: k };
  }
  const WELL = { x: 10.2, z: -11.6 }, HIVES = { x: -10.4, z: -11.8 }, FOUNT = { x: 0, z: -10.2 }, POND = { x: -7.6, z: 0.6 };
  // набережная: остров за мостом. Кофейня на севере, веранда перед ней, фонтан посередине, причал на юге
  const TOWN = { cx: 29.5, cz: -6.5, rx: 12.5, rz: 11.5 }, BRIDGE = { x1: 10.4, x2: 19.4 };
  const CAFE = { x: 29.5, z: -13.3, w: 6.4, d: 3.4 }, BAR = { x: 29.5, z: -10.6 }, FNT = { x: 27.2, z: -3.3 }, PIER = { x: 35, z1: 2, z2: 6.2 }, SHIP = { x: 37.75, z: 4.6 };
  const SEATS = [{ x: 26.5, z: -8.7 }, { x: 32.5, z: -8.7 }, { x: 24.7, z: -6.6 }, { x: 34.3, z: -6.6 }, { x: 36.4, z: -8.9 }, { x: 38, z: -6.1 }];   // столики в порядке открытия, гость — за столиком
  const DOORS = [{ x: 22.2, z: -9.6 }, { x: 37.3, z: -11.6 }], CATBED = { x: 23.5, z: -3.4 }, TREE = { x: 31.8, z: -2.2 };
  const DECKS = [[BRIDGE.x1, ENTRY.z - 0.62, BRIDGE.x2, ENTRY.z + 0.62], [PIER.x - 0.65, PIER.z1, PIER.x + 0.65, PIER.z2]];   // мост и причал
  const inIsle = (I, x, z) => ((x - I.cx) / (I.rx - 0.9)) ** 2 + ((z - I.cz) / (I.rz - 0.9)) ** 2 <= 1;
  const inDeck = (d, x, z) => x >= d[0] && x <= d[2] && z >= d[1] && z <= d[3];
  // препятствия: круги [x, z, r] и прямоугольники [x1, z1, x2, z2]
  let COLL = [];

  function groundTex() {
    const W = 1024, H = 1300, c = canvas(W, H), x = c.getContext("2d");
    const wx = (X) => ((X + ISLE.rx) / (2 * ISLE.rx)) * W, wz = (Z) => ((Z - (ISLE.cz - ISLE.rz)) / (2 * ISLE.rz)) * H;
    const sx = W / (2 * ISLE.rx);
    x.fillStyle = "#F3DDB0"; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); x.ellipse(W / 2, H / 2, W / 2 - 22, H / 2 - 22, 0, 0, Math.PI * 2); x.clip();
    x.fillStyle = "#9BDB86"; x.fillRect(0, 0, W, H);
    // пятна травы и цветочки
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 260; i++) { x.fillStyle = rnd() < 0.5 ? "rgba(120,200,110,0.35)" : "rgba(180,235,150,0.35)"; x.beginPath(); x.ellipse(rnd() * W, rnd() * H, 20 + rnd() * 50, 12 + rnd() * 30, rnd() * 3, 0, Math.PI * 2); x.fill(); }
    // дорожки
    const path = (pts, w) => { x.strokeStyle = "#EED8A8"; x.lineWidth = w * sx; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); pts.forEach(([X, Z], i) => (i ? x.lineTo(wx(X), wz(Z)) : x.moveTo(wx(X), wz(Z)))); x.stroke(); };
    x.fillStyle = "#EED8A8"; x.beginPath(); x.ellipse(wx(0.4), wz(-2), 5.4 * sx, 3.1 * sx * (H / (2 * ISLE.rz)) / (W / (2 * ISLE.rx)), 0, 0, Math.PI * 2); x.fill();
    path([[0, 1], [0, -2]], 2.2);
    const m1 = ZONES.m1, m3 = ZONES.m3;
    path([[3, -3.4], [5.6, -5.4], [m1.x, m1.z + 1.9]], 1.4); path([[-3, -3.4], [-5.6, -5.4], [m3.x, m3.z + 1.9]], 1.4);
    path([[3.6, -4], [3.6, -10.4], [0, -10.4], [-3.6, -10.4], [-3.6, -4]], 1.3); path([[0, -10.4], [0, -12.6]], 1.3);
    path([[3.6, -10.4], [6.6, -12.6]], 1.2); path([[-3.6, -10.4], [-6.6, -12.6]], 1.2); path([[0, -16], [0, -19.2]], 1.2);
    path([[ENTRY.x, ENTRY.z], [8, -0.9], [4.4, -1.6], [1.5, -2.7]], 1.7); path([[m3.x, m3.z + 1.9], [-7.6, -1.6]], 1.1);
    path([[3.6, -11.2], [8.6, -11.4], [WELL.x, WELL.z]], 1.0); path([[-3.6, -11.2], [-8.6, -11.4], [HIVES.x, HIVES.z]], 1.0);
    // тёмная трава под полянками
    for (const k of ["m1", "m2", "m3"]) { const Z = ZONES[k]; x.fillStyle = "rgba(90,170,90,0.45)"; x.beginPath(); x.ellipse(wx(Z.x), wz(Z.z), 3.4 * sx, 2.6 * sx, 0, 0, Math.PI * 2); x.fill(); }
    for (let i = 0; i < 420; i++) { const px = rnd() * W, pz = rnd() * H; x.fillStyle = ["#FFFFFF", "#FFE066", "#FFB3D1", "#C6B2FF"][i % 4]; x.beginPath(); x.arc(px, pz, 2.2 + rnd() * 1.6, 0, Math.PI * 2); x.fill(); }
    x.restore();
    // песчаная кромка
    x.strokeStyle = "rgba(255,255,255,0.55)"; x.lineWidth = 6; x.beginPath(); x.ellipse(W / 2, H / 2, W / 2 - 8, H / 2 - 8, 0, 0, Math.PI * 2); x.stroke();
    return tex(c);
  }

  // ---------------- постройки ----------------
  let WL = [], SH = [];   // пока строится остров: детали деревьев и кустов (потом — одна сетка) и тени (тоже одна)
  const place = (g, x, z, s, ry) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, 0, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry || 0, 0)), new T.Vector3(s, s, s)));
  function tree(x, z, s, pink) {
    s = s || 1;
    const c1 = pink ? "#FFC4DD" : "#6CC66B", c2 = pink ? "#FFADCF" : "#57B65F", c3 = pink ? "#FFE0EE" : "#86D57E";
    WL.push(place(merge([part(cyl(0.14, 0.2, 1.2, 6), "#9B6B4A", [0, 0.6, 0]), part(ico(0.85, 0), c1, [0, 1.65, 0]),
      part(ico(0.62, 0), c2, [0.45, 1.4, 0.2]), part(ico(0.6, 0), c3, [-0.4, 1.95, -0.1])]), x, z, s, x * 1.7 + z));
    COLL.push([x, z, 0.55 * s]);
    SH.push([x, z, 1.1 * s]);
  }
  function bush(x, z, s, col) {
    WL.push(place(merge([part(ico(0.5, 0), col || "#62BF66", [0, 0.32, 0], 0, [1, 0.7, 1]), part(ico(0.35, 0), "#7ED47B", [0.35, 0.25, 0.1], 0, [1, 0.7, 1])]), x, z, s || 1, x));
  }
  function addShadow(par, x, z, r) {
    const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), M.shadow); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.02, z); par.add(m); return m;
  }
  function shadowMesh(list) {   // много круглых теней одной сеткой
    const pos = [], uv = [], idx = [];
    list.forEach(([x, z, r], i) => {
      pos.push(x - r, 0.02, z - r, x + r, 0.02, z - r, x + r, 0.02, z + r, x - r, 0.02, z + r); uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      const o = i * 4; idx.push(o, o + 2, o + 1, o, o + 3, o + 2);
    });
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    return new T.Mesh(g, M.shadow);
  }
  function fence(L, x1, z1, x2, z2, gapAt) {   // заборы — в общую сетку построек
    const len = Math.hypot(x2 - x1, z2 - z1), n = Math.max(2, Math.round(len / 0.7)), a = Math.atan2(z2 - z1, x2 - x1);
    for (let i = 0; i <= n; i++) {
      const f = i / n; if (gapAt != null && Math.abs(f - gapAt) < 0.12) continue;
      L.push(part(box(0.09, 0.5, 0.09), "#FFFFFF", [x1 + (x2 - x1) * f, 0.25, z1 + (z2 - z1) * f]));
    }
    const segs = gapAt != null ? [[0, gapAt - 0.1], [gapAt + 0.1, 1]] : [[0, 1]];
    for (const [f1, f2] of segs) {
      const cx = x1 + (x2 - x1) * (f1 + f2) / 2, cz = z1 + (z2 - z1) * (f1 + f2) / 2, l = len * (f2 - f1);
      for (const y of [0.2, 0.38]) L.push(part(box(l, 0.06, 0.05), "#FFF6FA", [cx, y, cz], [0, -a, 0]));
    }
  }
  function signTex(lines, w, h, bg, fg) {
    const c = canvas(w, h), x = c.getContext("2d");
    x.fillStyle = bg || "#FFFFFF"; x.strokeStyle = OL; x.lineWidth = 10;
    const r = 26; x.beginPath(); x.roundRect ? x.roundRect(6, 6, w - 12, h - 12, r) : x.rect(6, 6, w - 12, h - 12); x.fill(); x.stroke();
    x.fillStyle = fg || "#FF5FA2"; x.textAlign = "center"; x.textBaseline = "middle";
    const H = lines.reduce((a, l) => a + l[1] * 1.1, 0);
    let y = h / 2 - H / 2;
    for (const [t, size] of lines) {
      let sz = size; x.font = `900 ${sz}px Mont, "Arial Black", sans-serif`;
      while (x.measureText(t).width > w - 56 && sz > 18) { sz -= 2; x.font = `900 ${sz}px Mont, "Arial Black", sans-serif`; }
      x.fillText(t, w / 2, y + size * 0.55); y += size * 1.1;
    }
    return tex(c);
  }
  function signPost(x, z, lines, w) {
    const g = new T.Group(), sw = w || 1.6, sh = sw * (lines.length > 1 ? 0.46 : 0.36), top = 1.0 + sh;
    g.add(mesh(merge([part(box(0.1, top, 0.1), "#B07B52", [-sw * 0.3, top / 2, 0]), part(box(0.1, top, 0.1), "#B07B52", [sw * 0.3, top / 2, 0])])));
    const pl = new T.Mesh(new T.PlaneGeometry(sw, sh), new T.MeshBasicMaterial({ map: signTex(lines, 640, Math.round(640 * sh / sw), "#FFF8EC", "#7A4A26"), transparent: true }));
    pl.position.set(0, 0.95 + sh / 2, 0.07); pl.rotation.x = -0.3; g.add(pl);
    g.position.set(x, 0, z); return g;
  }
  function buildShop(L, lvl) {
    const { x, z, w, d } = SHOP, front = z + d / 2;
    L.push(part(box(w, 2.5, d), "#FFE0EC", [x, 1.25, z]));
    L.push(part(box(w + 0.2, 0.16, d + 0.2), "#F7B9D0", [x, 0.08, z]));
    const roof = prism(w + 0.6, 1.3, d + 0.7); L.push(part(roof, "#FF8DB7", [x, 2.5, z]));
    { const half = (d + 0.7) / 2, ang = Math.atan2(1.3, half);   // черепица рядами и белый конёк
      for (let i = 1; i <= 4; i++) { const f = i / 5; L.push(part(box(w + 0.64, 0.05, 0.08), "#F06C9E", [x, 2.5 + f * 1.3 + 0.02, z + half - f * half], [-ang, 0, 0])); }
      L.push(part(cyl(0.11, 0.11, w + 0.7, 8), "#FFFFFF", [x, 3.8, z], [0, 0, Math.PI / 2])); }
    L.push(part(box(1.0, 1.6, 0.08), "#9FE0C4", [x, 0.8, front + 0.03])); L.push(part(box(0.62, 0.55, 0.05), "#E7FBFF", [x, 1.15, front + 0.08]));
    L.push(part(sph(0.05, 5, 3), "#FFD34D", [x + 0.34, 0.8, front + 0.1]));
    for (const sx of [-1.75, 1.75]) {
      L.push(part(box(1.3, 0.95, 0.06), "#FFFFFF", [x + sx, 1.3, front + 0.03])); L.push(part(box(1.12, 0.78, 0.05), "#D6F2FF", [x + sx, 1.3, front + 0.06]));
      L.push(part(box(1.36, 0.2, 0.32), "#B07B52", [x + sx, 0.72, front + 0.18]));
      for (let i = 0; i < 4; i++) L.push(part(ico(0.13, 0), ["#FF6F9F", "#FFC93C", "#FFFFFF", "#A98CEB"][(i + (sx > 0 ? 1 : 0)) % 4], [x + sx - 0.45 + i * 0.3, 0.9, front + 0.18]));
    }
    // полосатый навес
    for (let i = 0; i < 11; i++) L.push(part(box(w / 11 + 0.01, 0.06, 1.0), i % 2 ? "#FFFFFF" : "#FF7FAE", [x - w / 2 + (i + 0.5) * (w / 11), 2.25, front + 0.42], [0.42, 0, 0]));
    for (let i = 0; i < 11; i++) L.push(part(cone(0.13, 0.16, 3), i % 2 ? "#FFFFFF" : "#FF7FAE", [x - w / 2 + (i + 0.5) * (w / 11), 1.98, front + 0.88], [Math.PI, 0, 0]));
    // ведёрки с цветами у двери
    for (const [bx, cols] of [[-0.85, ["#FF4D6D", "#FFFFFF", "#FF9CC2"]], [0.85, ["#FFC83A", "#A98CEB", "#FFFFFF"]]]) {
      L.push(part(cyl(0.2, 0.16, 0.36, 8), "#8FD3C0", [x + bx, 0.18, front + 0.4]));
      cols.forEach((c, i) => L.push(part(ico(0.12, 0), c, [x + bx + (i - 1) * 0.11, 0.48 + (i % 2) * 0.06, front + 0.4])));
    }
    if (lvl >= 2) for (const sx of [-1, 1]) {   // витрина: полки с горшками
      L.push(part(box(0.5, 1.2, 1.6), "#C99A6E", [x + sx * (w / 2 + 0.3), 0.6, z + 0.6]));
      for (let i = 0; i < 3; i++) { L.push(part(cyl(0.13, 0.1, 0.2, 7), "#E58F65", [x + sx * (w / 2 + 0.32), 1.3, z + 0.1 + i * 0.5])); L.push(part(ico(0.16, 0), ["#FF6F9F", "#FFC93C", "#8DB6FF"][i], [x + sx * (w / 2 + 0.32), 1.5, z + 0.1 + i * 0.5])); }
    }
    if (lvl >= 3) for (let i = 0; i <= 12; i++) {   // гирлянда-фонарики
      const f = i / 12, gx = x - w / 2 - 0.2 + f * (w + 0.4), gy = 2.95 - Math.sin(f * Math.PI) * 0.25;
      L.push(part(sph(0.07, 5, 3), ["#FFE066", "#FF9CC2", "#9FE0C4", "#C6B2FF"][i % 4], [gx, gy, front + 0.4]));
    }
    if (lvl >= 4) {   // арка из цветов над дорожкой
      const ax = x, az = front + 2.6;
      for (let i = 0; i <= 14; i++) { const a = Math.PI * (i / 14); L.push(part(ico(0.2, 0), i % 2 ? "#6CC66B" : ["#FF6F9F", "#FFFFFF", "#FFC93C"][i % 3], [ax + Math.cos(a) * 1.3, Math.sin(a) * 2.2, az])); }
    }
    if (lvl >= 5) {   // кофейный столик с зонтиком
      const cx = x - 4.4, cz = z + 0.2;
      L.push(part(cyl(0.45, 0.45, 0.06, 10), "#FFFFFF", [cx, 0.75, cz])); L.push(part(cyl(0.05, 0.05, 0.75, 6), "#C9B3A4", [cx, 0.38, cz]));
      L.push(part(cyl(0.04, 0.04, 2.1, 5), "#FFFFFF", [cx, 1.05, cz])); L.push(part(cone(1.1, 0.5, 8), "#FFB3D1", [cx, 2.2, cz]));
      for (const s of [-1, 1]) L.push(part(box(0.4, 0.45, 0.4), "#9FE0C4", [cx + s * 0.75, 0.22, cz]));
    }
    if (lvl >= 6) {   // балкон с цветочными ящиками
      L.push(part(box(w * 0.7, 0.12, 0.7), "#FFFFFF", [x, 2.55, front + 0.2]));
      for (let i = 0; i < 9; i++) L.push(part(box(0.06, 0.4, 0.06), "#FFFFFF", [x - w * 0.33 + i * (w * 0.66 / 8), 2.8, front + 0.52]));
      for (let i = 0; i < 7; i++) L.push(part(ico(0.15, 0), ["#FF4D6D", "#FFFFFF", "#FF9CC2", "#FFC83A"][i % 4], [x - w * 0.28 + i * (w * 0.56 / 6), 2.75, front + 0.35]));
    }
    if (lvl >= 7) {   // дом мечты: сердце на крыше и золотые звёзды
      L.push(part(sph(0.32, 8, 6), "#FF5FA2", [x - 0.2, 4.05, z + 0.3], 0, [1, 1, 0.5])); L.push(part(sph(0.32, 8, 6), "#FF5FA2", [x + 0.2, 4.05, z + 0.3], 0, [1, 1, 0.5]));
      L.push(part(cone(0.42, 0.5, 4), "#FF5FA2", [x, 3.72, z + 0.3], [Math.PI, Math.PI / 4, 0], [1, 1, 0.5]));
      for (const s of [-1, 1]) L.push(part(new T.OctahedronGeometry(0.22, 0), "#FFD34D", [x + s * 2.6, 3.4, z + 0.5]));
    }
    COLL.push([x - w / 2 - (lvl >= 2 ? 0.6 : 0.05), z - d / 2 - 0.1, x + w / 2 + (lvl >= 2 ? 0.6 : 0.05), front + 0.2]);
    // вывеска над навесом
    const sg = new T.Mesh(new T.PlaneGeometry(3.5, 0.83), new T.MeshBasicMaterial({ map: shopSignTex(), transparent: true }));
    sg.position.set(x, 3.05, front + 0.42); sg.rotation.x = -0.5; dyn.add(sg);
  }
  function shopSignTex() {   // каждый раз новая: при перестройке старая освобождается вместе с материалом
    const c = canvas(1024, 242), x = c.getContext("2d");
    x.fillStyle = "#FFFFFF"; x.strokeStyle = OL; x.lineWidth = 12;
    x.beginPath(); x.roundRect ? x.roundRect(8, 8, 1008, 226, 60) : x.rect(8, 8, 1008, 226); x.fill(); x.stroke();
    x.strokeStyle = "#FFC9E2"; x.lineWidth = 6; x.setLineDash([18, 14]); x.beginPath(); x.roundRect ? x.roundRect(30, 30, 964, 182, 44) : x.rect(30, 30, 964, 182); x.stroke(); x.setLineDash([]);
    x.textAlign = "center"; x.textBaseline = "middle";
    let sz = 104; x.font = `900 ${sz}px Mont, "Arial Black", sans-serif`;
    while (x.measureText("КЛАВИН ЦВЕТОЧНЫЙ").width > 760 && sz > 40) { sz -= 4; x.font = `900 ${sz}px Mont, "Arial Black", sans-serif`; }
    x.lineWidth = 14; x.strokeStyle = OL; x.strokeText("КЛАВИН ЦВЕТОЧНЫЙ", 512, 128); x.fillStyle = "#FF5FA2"; x.fillText("КЛАВИН ЦВЕТОЧНЫЙ", 512, 128);
    x.font = "64px sans-serif"; x.fillText("🌷", 70, 124); x.fillText("🌼", 954, 124);
    return tex(c);
  }
  function buildTable(L, wrap) {
    const { x, z } = TABLE;
    L.push(part(box(1.5, 0.1, 0.8), "#D9A877", [x, 0.82, z]));
    for (const [dx, dz] of [[-0.65, -0.3], [0.65, -0.3], [-0.65, 0.3], [0.65, 0.3]]) L.push(part(box(0.08, 0.8, 0.08), "#B07B52", [x + dx, 0.4, z + dz]));
    L.push(part(cyl(0.07, 0.07, 0.9, 8), "#FFFFFF", [x - 0.35, 0.95, z - 0.15], [0, 0, Math.PI / 2]));
    L.push(part(cyl(0.12, 0.09, 0.3, 8), "#BDE6FF", [x + 0.45, 1.02, z - 0.1])); L.push(part(ico(0.13, 0), "#FF9CC2", [x + 0.45, 1.25, z - 0.1]));
    if (wrap >= 1) { L.push(part(cyl(0.08, 0.08, 0.9, 8), "#C9A27A", [x - 0.3, 0.95, z + 0.15], [0, 0, Math.PI / 2])); L.push(part(new T.TorusGeometry(0.08, 0.03, 5, 10), "#FF5FA2", [x + 0.1, 0.9, z + 0.25], [Math.PI / 2, 0, 0])); }
    if (wrap >= 2) for (let i = 0; i < 3; i++) L.push(part(cyl(0.07, 0.07, 0.08, 10), ["#B9A3E6", "#9FE0C4", "#FFD34D"][i], [x - 0.6 + i * 0.18, 0.92, z + 0.3]));
    if (wrap >= 3) for (let i = 0; i < 3; i++) { L.push(part(box(0.3, 0.22, 0.3), ["#FF8DB7", "#FFFFFF", "#9FE0C4"][i], [x + 1.05, 0.11 + i * 0.22, z + 0.1], [0, i * 0.3, 0])); }
    COLL.push([x - 0.8, z - 0.45, x + 0.8, z + 0.45]);
  }
  function buildCart(L) {
    const { x, z } = CART;
    L.push(part(box(1.4, 0.5, 0.8), "#E8B98B", [x, 0.7, z]));
    for (const dx of [-0.45, 0.45]) L.push(part(cyl(0.28, 0.28, 0.08, 10), "#9B6B4A", [x + dx, 0.3, z + 0.42], [Math.PI / 2, 0, 0]));
    for (const dx of [-0.65, 0.65]) L.push(part(box(0.06, 1.2, 0.06), "#FFFFFF", [x + dx, 1.4, z - 0.3]));
    for (let i = 0; i < 6; i++) L.push(part(box(1.5 / 6 + 0.01, 0.06, 0.95), i % 2 ? "#FFFFFF" : "#7FD3B4", [x - 0.75 + (i + 0.5) * 0.25, 2.0, z], [0.18, 0, 0]));
    for (let i = 0; i < 6; i++) L.push(part(box(0.16, 0.22, 0.04), ["#FF6F9F", "#FFC83A", "#A98CEB", "#8DB6FF", "#FFFFFF", "#FF4D6D"][i], [x - 0.5 + i * 0.2, 1.05, z + 0.12], [-0.3, 0, 0]));
    COLL.push([x - 0.75, z - 0.45, x + 0.75, z + 0.45]);
  }
  function plotBase(L, p, locked) {
    L.push(part(box(1.32, 0.12, 1.32), locked ? "#BFD9A8" : "#C9A27A", [p.x, 0.06, p.z]));
    if (!locked) {
      L.push(part(box(1.16, 0.14, 1.16), "#7A5038", [p.x, 0.08, p.z]));
      for (const dz of [-0.3, 0, 0.3]) L.push(part(box(1.0, 0.04, 0.1), "#5E3B28", [p.x, 0.16, p.z + dz]));
    } else for (const [dx, dz] of [[-0.3, 0.2], [0.25, -0.2], [0.1, 0.3]]) L.push(part(ico(0.1, 0), "#B8B2A6", [p.x + dx, 0.14, p.z + dz]));
  }
  function buildGreenhouse(k, L, have, lamp) {
    const Z = ZONES[k], w = 5.6, d = 3.8, h = 2.1, x = Z.x, z = Z.z;
    if (!have) {   // стройплощадка
      for (const [dx, dz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]]) L.push(part(box(0.12, 0.5, 0.12), "#E9A13B", [x + dx, 0.25, z + dz]));
      for (const s of [-1, 1]) L.push(part(box(w, 0.05, 0.05), "#FFFFFF", [x, 0.42, z + s * d / 2])), L.push(part(box(0.05, 0.05, d), "#FFFFFF", [x + s * w / 2, 0.42, z]));
      return;
    }
    const frame = k === "g3" ? "#CFE8FF" : "#FFFFFF";
    L.push(part(box(w + 0.2, 0.12, d + 0.2), "#E9E4DA", [x, 0.06, z]));
    for (const [dx, dz] of [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2], [-0.7, d / 2], [0.7, d / 2], [0, -d / 2]]) L.push(part(box(0.1, h, 0.1), frame, [x + dx, h / 2, z + dz]));
    for (const s of [-1, 1]) { L.push(part(box(w, 0.1, 0.1), frame, [x, h, z + s * d / 2])); L.push(part(box(0.1, 0.1, d), frame, [x + s * w / 2, h, z])); }
    L.push(part(box(w + 0.2, 0.1, 0.12), frame, [x, h + 1.05, z]));
    for (const s of [-1, 1]) L.push(part(box(w + 0.2, 0.08, 0.08), frame, [x, h + 0.52, z + s * d / 4]));
    // стекло
    const glass = new T.Group();
    const pane = (pw, ph, px, py, pz, ry) => { const m = new T.Mesh(new T.PlaneGeometry(pw, ph), M.glass); m.position.set(px, py, pz); m.rotation.y = ry || 0; glass.add(m); };
    pane(w, h, x, h / 2, z - d / 2); pane(d, h, x - w / 2, h / 2, z, Math.PI / 2); pane(d, h, x + w / 2, h / 2, z, Math.PI / 2);
    pane((w - 1.4) / 2, h, x - w / 2 + (w - 1.4) / 4, h / 2, z + d / 2); pane((w - 1.4) / 2, h, x + w / 2 - (w - 1.4) / 4, h / 2, z + d / 2);
    const slope = Math.hypot(d / 2, 1.05), ang = Math.atan2(1.05, d / 2);
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.PlaneGeometry(w, slope), M.glass); m.position.set(x, h + 0.525, z + s * d / 4); m.rotation.x = -s * (Math.PI / 2 - ang); glass.add(m); }
    const gab = new T.Shape(); gab.moveTo(-d / 2, 0); gab.lineTo(d / 2, 0); gab.lineTo(0, 1.05); gab.lineTo(-d / 2, 0);
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.ShapeGeometry(gab), M.glass); m.position.set(x + s * w / 2, h, z); m.rotation.y = Math.PI / 2; glass.add(m); }
    glass.renderOrder = 2; dyn.add(glass);
    if (lamp) for (const dx of [-1.6, 0, 1.6]) { L.push(part(cyl(0.01, 0.01, 0.5, 3), "#888888", [x + dx, h + 0.3, z])); dynGlow.push(part(sph(0.12, 6, 4), "#FFF3A6", [x + dx, h + 0.0, z])); }
    // стены — препятствия (вход спереди посередине)
    COLL.push([x - w / 2 - 0.1, z - d / 2 - 0.1, x + w / 2 + 0.1, z - d / 2 + 0.1]);
    COLL.push([x - w / 2 - 0.1, z - d / 2, x - w / 2 + 0.1, z + d / 2]); COLL.push([x + w / 2 - 0.1, z - d / 2, x + w / 2 + 0.1, z + d / 2]);
    COLL.push([x - w / 2, z + d / 2 - 0.1, x - 0.75, z + d / 2 + 0.1]); COLL.push([x + 0.75, z + d / 2 - 0.1, x + w / 2, z + d / 2 + 0.1]);
  }
  let dynGlow = [];
  function buildWell(L, lvl) {
    const { x, z } = WELL;
    if (!lvl) { L.push(part(box(0.9, 0.06, 0.9), "#D8CFC0", [x, 0.03, z])); return; }
    L.push(part(cyl(0.62, 0.68, 0.7, 10), "#C9C3B8", [x, 0.35, z])); L.push(part(cyl(0.5, 0.5, 0.05, 10), "#7CCBEA", [x, 0.6, z]));
    for (const s of [-1, 1]) L.push(part(box(0.1, 1.4, 0.1), "#9B6B4A", [x + s * 0.55, 1.0, z]));
    L.push(part(prism(1.5, 0.5, 1.2), "#FF8DB7", [x, 1.62, z])); L.push(part(cyl(0.05, 0.05, 1.1, 5), "#9B6B4A", [x, 1.3, z], [0, 0, Math.PI / 2]));
    L.push(part(cyl(0.14, 0.11, 0.2, 7), "#8FB3C9", [x + 0.2, 0.95, z]));
    COLL.push([x, z, 0.75]);
    if (lvl >= 2) for (const k of ["m1", "m2", "m3"]) {   // поливалки на полянках
      const Z = ZONES[k]; L.push(part(cyl(0.04, 0.05, 0.6, 5), "#9AA3AD", [Z.x + 2.8, 0.3, Z.z])); L.push(part(sph(0.09, 6, 4), "#4FA9D6", [Z.x + 2.8, 0.62, Z.z]));
    }
    if (lvl >= 3) {   // фонтан
      const { x: fx, z: fz } = FOUNT;
      L.push(part(cyl(1.0, 1.1, 0.4, 14), "#F1E9F5", [fx, 0.2, fz])); L.push(part(cyl(0.85, 0.85, 0.05, 14), "#8FD8F2", [fx, 0.38, fz]));
      L.push(part(cyl(0.15, 0.2, 0.9, 8), "#F1E9F5", [fx, 0.6, fz])); L.push(part(cyl(0.45, 0.25, 0.15, 10), "#F1E9F5", [fx, 1.05, fz]));
      COLL.push([fx, fz, 1.15]);
    }
  }
  function buildHives(L, lvl) {
    const { x, z } = HIVES;
    if (!lvl) { L.push(part(box(0.9, 0.06, 0.9), "#D8CFC0", [x, 0.03, z])); return; }
    const spots = [[0, 0], [1.0, 0.4], [-1.0, 0.4], [0.5, -0.9], [-0.5, -0.9]].slice(0, lvl === 1 ? 1 : lvl === 2 ? 3 : 5);
    for (const [dx, dz] of spots) {
      for (let i = 0; i < 3; i++) L.push(part(box(0.62, 0.24, 0.5), i % 2 ? "#FFE58A" : "#FFD34D", [x + dx, 0.14 + i * 0.25, z + dz]));
      L.push(part(prism(0.74, 0.22, 0.62), "#FFFFFF", [x + dx, 0.76, z + dz])); L.push(part(box(0.16, 0.06, 0.02), "#4A3A2C", [x + dx, 0.18, z + dz + 0.26]));
      COLL.push([x + dx, z + dz, 0.45]);
    }
    if (lvl >= 3) { L.push(part(box(1.0, 0.7, 0.5), "#E8B98B", [x + 1.6, 0.35, z - 0.6])); for (let i = 0; i < 4; i++) L.push(part(cyl(0.1, 0.1, 0.18, 7), "#FFB300", [x + 1.25 + i * 0.23, 0.8, z - 0.6])); }
  }
  // декор: деревья, кусты, пруд, мостик, облака, бабочки
  const BUTTERFLIES = [], BEES = [], CLOUDS = [];
  function buildWorld() {
    world = new T.Group(); scene.add(world);
    makeFlowerGeos();
    // вода и остров
    const water = new T.Mesh(new T.CircleGeometry(80, 48), M.water); water.rotation.x = -Math.PI / 2; water.position.set(0, -0.35, -10); world.add(water);
    const rim = new T.Mesh(new T.CylinderGeometry(1, 1.06, 0.6, 64), new T.MeshLambertMaterial({ color: 0xE9CF9C })); rim.scale.set(ISLE.rx + 0.15, 1, ISLE.rz + 0.15); rim.position.set(ISLE.cx, -0.31, ISLE.cz); world.add(rim);
    const ground = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshLambertMaterial({ map: groundTex() }));
    ground.rotation.x = -Math.PI / 2; ground.scale.set(ISLE.rx, ISLE.rz, 1); ground.position.set(ISLE.cx, 0, ISLE.cz); world.add(ground);
    // деревья по краю
    let s = 3; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + rnd() * 0.1, k = 0.86 + rnd() * 0.06;
      const x = ISLE.cx + Math.cos(a) * ISLE.rx * k, z = ISLE.cz + Math.sin(a) * ISLE.rz * k;
      if (Math.hypot(x - ENTRY.x, z - ENTRY.z) < 3 || (z > -2 && Math.abs(x) < 4)) continue;
      tree(x, z, 0.85 + rnd() * 0.5, rnd() < 0.3);
    }
    for (const [x, z, pink] of [[3.6, 1.6, 1], [-2.8, 2.2, 0], [10.4, -5.3, 0], [-10.4, -5.1, 1], [3.2, -17.8, 1], [-3.4, -17.6, 0], [10.6, -18.4, 0], [-10.6, -18.6, 1], [5.4, 3.2, 0]]) tree(x, z, 1, !!pink);
    for (const [x, z] of [[-1.2, 1.8], [1.4, 2.6], [9.6, -3.2], [-9.8, -2.6], [4.2, -11.8], [-4.2, -11.8], [8.6, -21], [-8.8, -21.2], [2.6, -24], [-2.6, -24.2]]) bush(x, z, 0.9 + (x % 1) * 0.1);
    // пруд с кувшинками и мостик для клиентов
    const pond = new T.Mesh(new T.CircleGeometry(1, 28), M.water); pond.rotation.x = -Math.PI / 2; pond.scale.set(2.3, 1.5, 1); pond.position.set(POND.x, 0.03, POND.z); world.add(pond);
    const lp = []; for (const [dx, dz] of [[-0.8, 0.2], [0.6, -0.4], [0.9, 0.5]]) { lp.push(part(cyl(0.28, 0.28, 0.03, 9), "#62BF66", [POND.x + dx, 0.06, POND.z + dz])); lp.push(part(ico(0.09, 0), "#FFB3D1", [POND.x + dx + 0.05, 0.14, POND.z + dz])); }
    world.add(mesh(merge(lp))); COLL.push([POND.x, POND.z, 1.7]);
    const br = [], bx1 = 10.9, bx2 = 19.2, bn = Math.round((bx2 - bx1) / 0.45);
    for (let i = 0; i <= bn; i++) br.push(part(box(0.42, 0.08, 1.56), i % 2 ? "#D9A877" : "#C99A6E", [bx1 + i * (bx2 - bx1) / bn, 0.02, ENTRY.z]));
    for (const dz of [-0.82, 0.82]) {
      br.push(part(box(bx2 - bx1 + 0.3, 0.09, 0.09), "#FFFFFF", [(bx1 + bx2) / 2, 0.62, ENTRY.z + dz])); br.push(part(box(bx2 - bx1 + 0.3, 0.05, 0.05), "#FFE3EE", [(bx1 + bx2) / 2, 0.34, ENTRY.z + dz]));
      for (let i = 0; i <= 8; i++) {
        const x = bx1 + i * (bx2 - bx1) / 8; br.push(part(box(0.1, 0.78, 0.1), "#FFFFFF", [x, 0.3, ENTRY.z + dz])); br.push(part(cyl(0.09, 0.11, 1.0, 6), "#B07B52", [x, -0.45, ENTRY.z + dz]));
        br.push(part(ico(0.13, 0), ["#FF8DB7", "#FFFFFF", "#FFD34D", "#C6B2FF"][(i + (dz > 0 ? 1 : 0)) % 4], [x, 0.74, ENTRY.z + dz]));
      }
    }
    world.add(mesh(merge(br)));
    buildTown();
    // пена у берегов: два кольца по очереди расходятся от песка
    for (const I of [ISLE, TOWN]) for (let i = 0; i < 2; i++) {
      const m = new T.Mesh(new T.RingGeometry(0.985, 1.012, 72), new T.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.5, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(I.cx, -0.3, I.cz); world.add(m); FOAM.push({ m, I, k: i / 2 });
    }
    // облака
    for (let i = 0; i < 6; i++) {
      const c = mesh(merge([part(ico(1, 1), "#FFFFFF", [0, 0, 0], 0, [1.4, 0.7, 1]), part(ico(0.8, 1), "#FFFFFF", [1.1, -0.1, 0.2], 0, [1.2, 0.6, 1]), part(ico(0.7, 1), "#F4FAFF", [-1.0, -0.15, 0.1], 0, [1.2, 0.6, 1])]));
      c.position.set(-24 + i * 9, 9 + (i % 3) * 1.6, -38 + (i % 2) * 6); c.scale.setScalar(1.4 + (i % 3) * 0.4); world.add(c); CLOUDS.push(c);
    }
    // бабочки
    for (let i = 0; i < 5; i++) {
      const g = new T.Group(), col = ["#FFB3D1", "#C6B2FF", "#FFE066", "#9FE0C4", "#8DB6FF"][i];
      for (const s of [-1, 1]) { const w = mesh(merge([part(sph(0.1, 5, 3), col, [s * 0.09, 0, 0], 0, [1, 0.15, 1.2])])); w.userData.s = s; g.add(w); }
      g.userData = { a: i * 1.3, r: 2 + i * 0.7, cx: [6.6, 0, -6.6, 6.6, -6.6][i], cz: [-8.4, -14.4, -8.4, -15, -15][i], sp: 0.4 + i * 0.07 };
      world.add(g); BUTTERFLIES.push(g);
    }
    world.add(mesh(merge(WL))); world.add(shadowMesh(SH)); WL = []; SH = [];
    for (const c of COLL) c.static = true;   // деревья и пруд остаются, остальное перестраивается после покупок
    // постоянные таблички
    world.add(signPost(CART.x + 1.05, CART.z + 0.6, [["🌱 СЕМЕНА", 110]], 1.5));
    dyn = new T.Group(); scene.add(dyn);
    // стрелка-подсказка и кольцо цели
    arrow = mesh(merge([part(cone(0.22, 0.5, 3), "#FF5FA2", [0, 0, -0.55], [-Math.PI / 2, 0, 0], [1, 1, 0.45]), part(box(0.16, 0.05, 0.5), "#FF5FA2", [0, 0, -0.15])]), M.glow);
    arrow.visible = false; scene.add(arrow);
    goalRing = new T.Mesh(new T.PlaneGeometry(1.8, 1.8), M.ring); goalRing.rotation.x = -Math.PI / 2; goalRing.visible = false; scene.add(goalRing);
  }
  let arrow = null, goalRing = null;

  // ================= набережная =================
  const FOAM = [], TW = {};   // TW — подвижное на набережной: кораблик, чашки на столиках, капли фонтана, луч маяка
  let guide = null, tour = null, cat = null, fly = null, flyWait = 14, lamps = [];
  const newYear = () => { const d = new Date(now()), m = d.getMonth(), k = d.getDate(); return (m === 11 && k >= 20) || (m === 0 && k <= 14); };   // ёлка на площади с 20 декабря по 14 января
  const hourNow = () => new Date(now()).getHours();

  function townTex() {
    const W = 1024, H = Math.round(1024 * TOWN.rz / TOWN.rx), c = canvas(W, H), x = c.getContext("2d");
    const wx = (X) => ((X - (TOWN.cx - TOWN.rx)) / (2 * TOWN.rx)) * W, wz = (Z) => ((Z - (TOWN.cz - TOWN.rz)) / (2 * TOWN.rz)) * H, sx = W / (2 * TOWN.rx);
    x.fillStyle = "#F3DDB0"; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); x.ellipse(W / 2, H / 2, W / 2 - 30, H / 2 - 30, 0, 0, Math.PI * 2); x.clip();
    x.fillStyle = "#A4E08E"; x.fillRect(0, 0, W, H);
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 200; i++) { x.fillStyle = rnd() < 0.5 ? "rgba(120,200,110,0.32)" : "rgba(190,240,160,0.4)"; x.beginPath(); x.ellipse(rnd() * W, rnd() * H, 20 + rnd() * 46, 12 + rnd() * 26, rnd() * 3, 0, Math.PI * 2); x.fill(); }
    // дорожки из светлой плитки
    const path = (pts, w, col) => { x.strokeStyle = col; x.lineWidth = w * sx; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); pts.forEach(([X, Z], i) => (i ? x.lineTo(wx(X), wz(Z)) : x.moveTo(wx(X), wz(Z)))); x.stroke(); };
    const ways = [[[17, ENTRY.z], [21, ENTRY.z - 0.3], [FNT.x - 3, FNT.z]], [[21.4, -2], [21.6, -5], [22.2, -8.8]], [[FNT.x + 3, FNT.z + 0.4], [33, -0.6], [PIER.x, 1.6], [PIER.x, 3.4]], [[36, -5.6], [37.3, -8.6], [37.3, -11]]];
    for (const p of ways) path(p, 1.9, "#E9C3CF"); for (const p of ways) path(p, 1.6, "#FBE4EA");
    // площадь вокруг фонтана: плитка кольцами
    const ring = (r, col) => { x.fillStyle = col; x.beginPath(); x.arc(wx(FNT.x), wz(FNT.z), r * sx, 0, Math.PI * 2); x.fill(); };
    ring(3.75, "#E9C3CF"); ring(3.6, "#FFF0F4"); ring(2.95, "#FAD3DF"); ring(2.8, "#FFF7F0"); ring(2.1, "#FAD3DF"); ring(1.98, "#FFF0F4");
    x.strokeStyle = "rgba(226,170,188,0.55)"; x.lineWidth = 2.5;
    for (let r = 0; r < 3; r++) { const a = [2.95, 2.1, 1.5][r], b = [3.6, 2.8, 1.98][r], n = [26, 20, 14][r]; for (let i = 0; i < n; i++) { const q = (i / n) * Math.PI * 2 + r * 0.1; x.beginPath(); x.moveTo(wx(FNT.x) + Math.cos(q) * a * sx, wz(FNT.z) + Math.sin(q) * a * sx); x.lineTo(wx(FNT.x) + Math.cos(q) * b * sx, wz(FNT.z) + Math.sin(q) * b * sx); x.stroke(); } }
    // деревянная веранда кофейни
    const X1 = wx(23.1), X2 = wx(39.3), Z1 = wz(-11.6), Z2 = wz(-5.35), rr = (a, b, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); };
    x.fillStyle = "#C99A6E"; rr(X1 - 7, Z1 - 7, X2 - X1 + 14, Z2 - Z1 + 14, 40); x.fill(); x.save(); rr(X1, Z1, X2 - X1, Z2 - Z1, 34); x.clip();
    for (let i = 0, z = Z1; z < Z2; i++, z += 19) { x.fillStyle = ["#EBCB9F", "#E6C294", "#EFD2AA"][i % 3]; x.fillRect(X1, z, X2 - X1, 19); x.fillStyle = "rgba(150,100,60,0.28)"; x.fillRect(X1, z, X2 - X1, 2.5); for (let q = 0; q < 4; q++) x.fillRect(X1 + ((i * 137 + q * 171) % (X2 - X1)), z, 2.5, 19); }
    x.restore();
    for (let i = 0; i < 260; i++) { const px = rnd() * W, pz = rnd() * H, X = px / sx + TOWN.cx - TOWN.rx, Z = pz / H * 2 * TOWN.rz + TOWN.cz - TOWN.rz; if ((X > 22.7 && Z > -12 && Z < -5) || Math.hypot(X - FNT.x, Z - FNT.z) < 4.2) continue; x.fillStyle = ["#FFFFFF", "#FFE066", "#FFB3D1", "#C6B2FF"][i % 4]; x.beginPath(); x.arc(px, pz, 2.4 + rnd() * 1.6, 0, Math.PI * 2); x.fill(); }
    x.restore();
    x.strokeStyle = "rgba(255,255,255,0.55)"; x.lineWidth = 6; x.beginPath(); x.ellipse(W / 2, H / 2, W / 2 - 9, H / 2 - 9, 0, 0, Math.PI * 2); x.stroke();
    return tex(c);
  }
  function lampPost(L, x, z, h) {
    h = h || 2.35;
    L.push(part(cyl(0.13, 0.18, 0.18, 8), "#FFB3CF", [x, 0.09, z])); L.push(part(cyl(0.045, 0.06, h, 6), "#FFFFFF", [x, h / 2, z])); L.push(part(sph(0.08, 6, 4), "#FFB3CF", [x, h * 0.55, z]));
    L.push(part(cyl(0.17, 0.08, 0.1, 8), "#FFFFFF", [x, h, z])); L.push(part(cone(0.15, 0.13, 8), "#FF8DB7", [x, h + 0.49, z]));
    lamps.push([x, h + 0.24, z]); SH.push([x, z, 0.3]); COLL.push([x, z, 0.16]);
  }
  function cottage(L, x, z, s, wall, roof, door) {
    const w = 3 * s, d = 2.3 * s, h = 1.95 * s, f = z + d / 2;
    L.push(part(box(w, h, d), wall, [x, h / 2, z])); L.push(part(box(w + 0.12, 0.3, d + 0.12), "#FFFFFF", [x, 0.15, z]));
    L.push(part(prism(w + 0.5, 1.25 * s, d + 0.6), roof, [x, h, z])); L.push(part(cyl(0.08, 0.08, w + 0.56, 6), "#FFFFFF", [x, h + 1.25 * s, z], [0, 0, Math.PI / 2]));
    { const half = (d + 0.6) / 2, ang = Math.atan2(1.25 * s, half); for (let i = 1; i <= 3; i++) { const q = i / 4; L.push(part(box(w + 0.53, 0.04, 0.07), shadeHex(roof, -0.12), [x, h + q * 1.25 * s + 0.02, z + half - q * half], [-ang, 0, 0])); } }
    L.push(part(box(0.66 * s, 1.2 * s, 0.07), door, [x - 0.65 * s, 0.6 * s, f + 0.02])); L.push(part(sph(0.04, 5, 3), "#FFD34D", [x - 0.45 * s, 0.6 * s, f + 0.08]));
    L.push(part(box(0.95 * s, 0.8 * s, 0.06), "#FFFFFF", [x + 0.62 * s, 1.1 * s, f + 0.02])); L.push(part(box(0.8 * s, 0.65 * s, 0.05), "#FFF0BE", [x + 0.62 * s, 1.1 * s, f + 0.05]));
    L.push(part(box(0.05, 0.65 * s, 0.05), "#FFFFFF", [x + 0.62 * s, 1.1 * s, f + 0.08])); L.push(part(box(1.0 * s, 0.17, 0.24), "#B07B52", [x + 0.62 * s, 0.62 * s, f + 0.13]));
    for (let i = 0; i < 4; i++) L.push(part(ico(0.11, 0), ["#FF6F9F", "#FFFFFF", "#FFC93C", "#FF6F9F"][i], [x + 0.62 * s - 0.33 * s + i * 0.22 * s, 0.76 * s, f + 0.13]));
    L.push(part(box(0.3 * s, 0.8 * s, 0.3 * s), "#F1D9C6", [x + 0.85 * s, h + 0.9 * s, z - 0.35 * s])); L.push(part(box(0.38 * s, 0.1, 0.38 * s), "#FFFFFF", [x + 0.85 * s, h + 1.32 * s, z - 0.35 * s]));
    COLL.push([x - w / 2, z - d / 2, x + w / 2, f + 0.08]); SH.push([x, f + 0.15, 1.5 * s]);
  }
  function flowerBed(L, x, z, w, d, cols, k) {
    L.push(part(box(w, 0.22, d), "#FFFFFF", [x, 0.11, z])); L.push(part(box(w - 0.14, 0.08, d - 0.14), "#8A5C40", [x, 0.22, z]));
    const nx = Math.max(2, Math.round(w / 0.3)), nz = Math.max(1, Math.round(d / 0.34));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const px = x - w / 2 + (i + 0.5) * w / nx + ((i * 7 + j * 3 + (k || 0)) % 5 - 2) * 0.012, pz = z - d / 2 + (j + 0.5) * d / nz;
      L.push(part(ico(0.13, 0), "#6CC66B", [px, 0.3, pz], 0, [1, 0.7, 1])); L.push(part(ico(0.085, 0), cols[(i + j * 2) % cols.length], [px, 0.44 + ((i + j) % 2) * 0.05, pz]));
    }
    COLL.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  }
  function bench(L, x, z) {
    for (const dz of [-0.13, 0.02, 0.17]) L.push(part(box(1.3, 0.06, 0.12), "#E0B07E", [x, 0.42, z + dz]));
    for (const y of [0.66, 0.82]) L.push(part(box(1.3, 0.11, 0.05), "#E0B07E", [x, y, z - 0.24], [-0.15, 0, 0]));
    for (const dx of [-0.52, 0.52]) { L.push(part(box(0.07, 0.42, 0.42), "#FFFFFF", [x + dx, 0.21, z])); L.push(part(box(0.06, 0.55, 0.05), "#FFFFFF", [x + dx, 0.66, z - 0.26], [-0.15, 0, 0])); }
    COLL.push([x - 0.7, z - 0.3, x + 0.7, z + 0.3]); SH.push([x, z + 0.05, 0.75]);
  }
  // неподвижное: земля, деревья, домики, фонтан, причал, лавочки, ёлка
  function buildTown() {
    const rim = new T.Mesh(new T.CylinderGeometry(1, 1.06, 0.6, 64), new T.MeshLambertMaterial({ color: 0xE9CF9C })); rim.scale.set(TOWN.rx + 0.15, 1, TOWN.rz + 0.15); rim.position.set(TOWN.cx, -0.31, TOWN.cz); world.add(rim);
    const ground = new T.Mesh(new T.CircleGeometry(1, 72), new T.MeshLambertMaterial({ map: townTex() }));
    ground.rotation.x = -Math.PI / 2; ground.scale.set(TOWN.rx, TOWN.rz, 1); ground.position.set(TOWN.cx, 0, TOWN.cz); world.add(ground);
    const L = [], WL0 = WL; WL = [];
    // деревья — по северному краю, южный берег открыт: море и причал видно
    let s = 9; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (1.02 + 0.96 * i / 25), k = 0.87 + rnd() * 0.05, x = TOWN.cx + Math.cos(a) * TOWN.rx * k, z = TOWN.cz + Math.sin(a) * TOWN.rz * k;
      tree(x, z, 0.85 + rnd() * 0.45, i % 3 !== 1);
    }
    for (const [x, z, k] of [[19.6, -4.6, 1], [20.2, 0.9, 0.9], [22.4, 2.0, 0.8], [40.2, -1.9, 0.9], [39.4, 0.2, 0.8], [33.4, 2.2, 0.7], [38.9, -3.2, 0.7]]) bush(x, z, k, x > 30 ? "#FFADCF" : null);
    cottage(L, 22.2, -11.2, 1, "#FFF1DD", "#8FD3C0", "#FF9CC2"); cottage(L, 37.3, -13.2, 1, "#E9E0FF", "#FFB26B", "#8FD3C0"); cottage(L, 24.6, -14.6, 0.9, "#FFE3EE", "#B9A3E6", "#FFD36E"); cottage(L, 34.6, -16, 0.85, "#DDF5E4", "#FF8DB7", "#9FD3F5");
    // фонтан сердечек
    const { x: fx, z: fz } = FNT;
    L.push(part(cyl(1.5, 1.62, 0.44, 22), "#FFD6E4", [fx, 0.22, fz])); L.push(part(new T.TorusGeometry(1.44, 0.1, 6, 28), "#FFFFFF", [fx, 0.45, fz], [Math.PI / 2, 0, 0])); L.push(part(cyl(1.38, 1.38, 0.04, 22), "#8FD8F2", [fx, 0.47, fz]));
    L.push(part(cyl(0.16, 0.26, 1.0, 10), "#FFF6FA", [fx, 0.85, fz])); L.push(part(cyl(0.66, 0.24, 0.24, 16), "#FFD6E4", [fx, 1.32, fz])); L.push(part(cyl(0.58, 0.58, 0.04, 16), "#A9E4FF", [fx, 1.43, fz])); L.push(part(cyl(0.07, 0.1, 0.3, 8), "#FFFFFF", [fx, 1.56, fz]));
    L.push(part(heartGeo(0.5, 0.24), "#FF5FA2", [fx, 2.16, fz])); L.push(part(heartGeo(0.2, 0.05), "#FF9CC2", [fx - 0.17, 2.32, fz + 0.2]));
    COLL.push([fx, fz, 1.6]); SH.push([fx, fz + 0.1, 2.1]);
    const wg = sph(0.055, 5, 4), wm = new T.MeshLambertMaterial({ color: 0xBDEBFF }); TW.jets = [];
    for (let i = 0; i < 22; i++) { const m = new T.Mesh(wg, wm); m.position.set(FNT.x, -9, FNT.z); world.add(m); TW.jets.push({ m, a: (i % 11) / 11 * Math.PI * 2, k: (i * 0.37) % 1 }); }
    // причал
    for (let i = 0; i < 11; i++) L.push(part(box(1.5, 0.09, 0.4), i % 2 ? "#D9A877" : "#C99A6E", [PIER.x, 0.03, PIER.z1 + 0.1 + i * 0.42]));
    for (let i = 0; i < 4; i++) for (const k of [-0.78, 0.78]) { L.push(part(cyl(0.08, 0.09, 1.4, 6), "#B07B52", [PIER.x + k, -0.2, 2.6 + i * 1.2])); L.push(part(sph(0.1, 6, 4), "#FFFFFF", [PIER.x + k, 0.52, 2.6 + i * 1.2])); }
    for (const z of [3.2, 4.4, 5.6]) L.push(part(new T.TorusGeometry(0.6, 0.025, 4, 10, Math.PI), "#F3E3CF", [PIER.x - 0.78, 0.5, z], [Math.PI, Math.PI / 2, 0], [1, 0.35, 1]));
    // лавочки, клумбы, фонари
    bench(L, 24.9, 0.6); bench(L, 29.6, 0.6); bench(L, 21.2, -6.9);
    flowerBed(L, 24.2, -0.75, 1.5, 0.6, ["#FF6F9F", "#FFFFFF", "#FFC93C"], 1); flowerBed(L, 30.6, -0.75, 1.5, 0.6, ["#A98CEB", "#FFFFFF", "#FF9CC2"], 2); flowerBed(L, 27.2, 1.1, 2.2, 0.6, ["#FF4D6D", "#FFB3CB", "#FFFFFF"], 3);
    for (const x of [24.6, 27.4, 31.6, 34.4]) flowerBed(L, x, -11.35, 1.1, 0.42, ["#FF9CC2", "#FFFFFF", "#C6B2FF"], x);
    for (const [x, z] of [[23.2, -11.2], [23.2, -5.4], [39, -6.6], [31.4, -5.2], [20.4, -2.9], [PIER.x + 1.3, 1.3]]) lampPost(L, x, z);
    // лежанка кота
    L.push(part(cyl(0.44, 0.48, 0.16, 14), "#FF8DB7", [CATBED.x, 0.08, CATBED.z])); L.push(part(cyl(0.34, 0.34, 0.05, 14), "#FFE3EE", [CATBED.x, 0.165, CATBED.z])); SH.push([CATBED.x, CATBED.z, 0.7]);
    // пикник на траве: клетчатый плед, корзинка, арбуз
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) L.push(part(box(0.34, 0.03, 0.34), (i + j) % 2 ? "#FFFFFF" : "#FF9CC2", [36.6 + i * 0.34, 0.02, -2.6 + j * 0.34]));
    L.push(part(cyl(0.3, 0.24, 0.26, 10), "#D9A877", [36.95, 0.16, -2.35])); L.push(part(new T.TorusGeometry(0.25, 0.03, 4, 12, Math.PI), "#B07B52", [36.95, 0.28, -2.35])); L.push(part(ico(0.1, 0), "#FF4D6D", [36.86, 0.32, -2.3])); L.push(part(ico(0.1, 0), "#FFC83A", [37.05, 0.32, -2.38]));
    L.push(part(cyl(0.26, 0.26, 0.09, 14, 1), "#5DBB63", [37.75, 0.14, -2.1], [Math.PI / 2 - 0.5, 0, 0])); L.push(part(cyl(0.22, 0.22, 0.1, 14), "#FF6F7F", [37.75, 0.145, -2.09], [Math.PI / 2 - 0.5, 0, 0])); L.push(part(cyl(0.07, 0.05, 0.13, 7), "#FFFFFF", [38.2, 0.1, -1.75])); L.push(part(cyl(0.07, 0.05, 0.13, 7), "#8FD8F2", [37.35, 0.1, -1.7]));
    // спасательный круг у причала
    L.push(part(new T.TorusGeometry(0.3, 0.09, 6, 16), "#FF6F6F", [PIER.x - 1.35, 0.75, 1.75], [-0.3, 0, 0])); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.78; L.push(part(box(0.12, 0.2, 0.2), "#FFFFFF", [PIER.x - 1.35 + Math.cos(a) * 0.3, 0.75 + Math.sin(a) * 0.29, 1.76 - Math.sin(a) * 0.09], [-0.3, 0, a])); }
    L.push(part(box(0.08, 0.75, 0.08), "#B07B52", [PIER.x - 1.35, 0.3, 1.66]));
    if (newYear()) {   // ёлка
      const { x, z } = TREE; L.push(part(cyl(0.16, 0.2, 0.5, 7), "#9B6B4A", [x, 0.25, z])); L.push(part(box(0.95, 0.34, 0.95), "#FF8DB7", [x, 0.17, z]));
      [[1.25, 1.35, 1.0], [1.0, 1.2, 1.75], [0.74, 1.05, 2.45], [0.46, 0.85, 3.05]].forEach(([r, h, y], i) => { L.push(part(cone(r, h, 9), i % 2 ? "#57B65F" : "#4CA85A", [x, y, z], [0, i * 0.4, 0])); L.push(part(new T.TorusGeometry(r * 0.88, 0.035, 4, 20), "#FFFFFF", [x, y - h * 0.4, z], [Math.PI / 2, 0, 0])); });
      TW.balls = []; const cols = ["#FF5FA2", "#FFD34D", "#8FD8F2", "#C6B2FF", "#FFFFFF"];
      for (let i = 0; i < 26; i++) { const k = i / 26, a = i * 2.4, y = 0.72 + k * 2.5, r = 1.16 * (1 - k * 0.78); TW.balls.push(part(sph(0.075, 6, 5), cols[i % 5], [x + Math.cos(a) * r, y, z + Math.sin(a) * r])); }
      TW.balls.push(part(starGeo(0.34, 0.1), "#FFD84D", [x, 3.74, z], [-0.35, 0, 0]));
      for (const [dx, dz, c, r] of [[-0.85, 0.7, "#9FE0C4", "#FF5FA2"], [0.8, 0.8, "#FFD36E", "#FFFFFF"], [0.1, 1.05, "#C6B2FF", "#FFD34D"]]) { L.push(part(box(0.42, 0.34, 0.42), c, [x + dx, 0.17, z + dz])); L.push(part(box(0.44, 0.35, 0.09), r, [x + dx, 0.175, z + dz])); L.push(part(box(0.09, 0.35, 0.44), r, [x + dx, 0.175, z + dz])); L.push(part(new T.TorusGeometry(0.08, 0.03, 4, 8), r, [x + dx, 0.39, z + dz])); }
      world.add(mesh(merge(TW.balls), M.glow)); COLL.push([x, z, 1.2]); SH.push([x, z + 0.1, 1.9]);
    }
    world.add(mesh(merge(L))); world.add(mesh(merge(WL))); WL = WL0;
    const gl = lamps.map(([x, y, z]) => part(sph(0.2, 9, 7), "#FFF3C4", [x, y, z])); world.add(mesh(merge(gl), M.glow));
    TW.lampS = lamps.map(([x, y, z]) => { const q = new T.Sprite(M.lamp); q.scale.setScalar(1.7); q.position.set(x, y, z + 0.1); world.add(q); return q; });
    // таблички
    world.add(signPost(9.6, -3.35, [["НАБЕРЕЖНАЯ  ➜", 100]], 2.1)); world.add(signPost(21.6, 0.5, [["⬅  ЦВЕТОЧНЫЙ", 100]], 1.9));
    world.add(signPost(PIER.x - 2.6, 2.1, [["⛵ БОЛЬШИЕ ЗАКАЗЫ", 90]], 1.9)); { const s = niceSign("МОНЕТКИ → ЛАЙКИ", "✨", "💖", "#FF5FA2", 2.05); s.position.set(FNT.x, 0.36, FNT.z + 1.74); s.rotation.x = -0.62; world.add(s); }
    // пузырьки-сердечки над фонтаном
    TW.hearts = []; for (let i = 0; i < 5; i++) { const q = new T.Sprite(M.heart); q.position.set(FNT.x, -9, FNT.z); world.add(q); TW.hearts.push({ q, k: i / 5, a: i * 1.9 }); }
    // пар над кофейней
    TW.steam = []; for (let i = 0; i < 4; i++) { const q = new T.Sprite(M.steam); q.position.set(CAFE.x, -9, CAFE.z); world.add(q); TW.steam.push({ q, k: i / 4 }); }
  }
  function niceSign(text, e1, e2, col, w) {
    const c = canvas(1024, 242), x = c.getContext("2d");
    x.fillStyle = "#FFFFFF"; x.strokeStyle = OL; x.lineWidth = 12; x.beginPath(); x.roundRect ? x.roundRect(8, 8, 1008, 226, 60) : x.rect(8, 8, 1008, 226); x.fill(); x.stroke();
    x.strokeStyle = shadeHex(col, 0.6); x.lineWidth = 6; x.setLineDash([18, 14]); x.beginPath(); x.roundRect ? x.roundRect(30, 30, 964, 182, 44) : x.rect(30, 30, 964, 182); x.stroke(); x.setLineDash([]);
    x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round";
    let sz = 104; x.font = `900 ${sz}px Mont, "Arial Black", sans-serif`; while (x.measureText(text).width > 740 && sz > 40) { sz -= 4; x.font = `900 ${sz}px Mont, "Arial Black", sans-serif`; }
    x.lineWidth = 14; x.strokeStyle = OL; x.strokeText(text, 512, 128); x.fillStyle = col; x.fillText(text, 512, 128);
    x.font = "64px sans-serif"; x.fillText(e1, 76, 124); x.fillText(e2, 948, 124);
    const m = new T.Mesh(new T.PlaneGeometry(w, w * 242 / 1024), new T.MeshBasicMaterial({ map: tex(c), transparent: true })); return m;
  }
  function bigCup(L, x, y, z, s) {   // чашка на крыше
    L.push(part(cyl(0.95, 0.8, 0.12, 18), "#FFFFFF", [x, y, z], 0, [s, s, s])); L.push(part(cyl(0.68, 0.42, 0.85, 18), "#FFFFFF", [x, y + 0.48 * s, z], 0, [s, s, s]));
    L.push(part(cyl(0.6, 0.6, 0.04, 18), "#A9714A", [x, y + 0.9 * s, z], 0, [s, s, s])); L.push(part(new T.TorusGeometry(0.27, 0.075, 6, 14), "#FFFFFF", [x + 0.74 * s, y + 0.52 * s, z], 0, [s, s, s]));
    L.push(part(heartGeo(0.3, 0.05), "#FFF3E2", [x, y + 0.94 * s, z], [-Math.PI / 2, 0, 0], [s, s, s])); L.push(part(heartGeo(0.2, 0.06), "#FF5FA2", [x - 0.02, y + 0.46 * s, z + 0.56 * s], [0.28, 0, 0], [s, s, s]));
  }
  // то, что появляется с покупками: кофейня, столики, гирлянды, сердце, маяк, кораблик
  function buildTownDyn() {
    const L = [], G = [], { x, z, w, d } = CAFE, f = z + d / 2, has = QD.has;
    L.push(part(box(w, 2.6, d), "#FFF4E3", [x, 1.3, z])); L.push(part(box(w + 0.16, 0.55, d + 0.16), "#A9E3CF", [x, 0.27, z]));
    L.push(part(prism(w + 0.6, 1.2, d + 0.7), "#B9A3E6", [x, 2.6, z])); { const half = (d + 0.7) / 2, ang = Math.atan2(1.2, half); for (let i = 1; i <= 4; i++) { const q = i / 5; L.push(part(box(w + 0.64, 0.05, 0.08), "#A48BDB", [x, 2.6 + q * 1.2 + 0.02, z + half - q * half], [-ang, 0, 0])); } }
    L.push(part(cyl(0.1, 0.1, w + 0.7, 8), "#FFFFFF", [x, 3.8, z], [0, 0, Math.PI / 2]));
    L.push(part(box(0.95, 1.65, 0.08), has.cafe ? "#FF9CC2" : "#D8CFC0", [x - 2.35, 0.83, f + 0.03])); L.push(part(box(0.6, 0.6, 0.05), "#E7FBFF", [x - 2.35, 1.2, f + 0.08])); L.push(part(sph(0.05, 5, 3), "#FFD34D", [x - 2.02, 0.8, f + 0.1]));
    L.push(part(box(4.1, 1.25, 0.06), "#FFFFFF", [x + 0.75, 1.35, f + 0.03])); L.push(part(box(3.9, 1.08, 0.05), has.cafe ? "#FFE9B8" : "#CFC6CF", [x + 0.75, 1.35, f + 0.06])); for (const k of [-0.65, 0.65]) L.push(part(box(0.06, 1.08, 0.05), "#FFFFFF", [x + 0.75 + k, 1.35, f + 0.09]));
    for (let i = 0; i < 13; i++) { const px = x - w / 2 + (i + 0.5) * (w / 13), c = i % 2 ? "#FFFFFF" : "#8FD8C0"; L.push(part(box(w / 13 + 0.01, 0.06, 1.05), c, [px, 2.32, f + 0.44], [0.42, 0, 0])); L.push(part(cone(0.13, 0.16, 3), c, [px, 2.03, f + 0.92], [Math.PI, 0, 0])); }
    bigCup(L, x + 1.9, 3.35, z + 0.95, 0.95);
    COLL.push([x - w / 2 - 0.05, z - d / 2 - 0.1, x + w / 2 + 0.05, f + 1.02]);   // до края навеса: под ним Клавы не видно, и к стойке — без щели
    const sg = niceSign(has.cafe ? "КОФЕЙНЯ У КЛАВЫ" : "СКОРО ОТКРЫТИЕ", has.cafe ? "☕" : "🔨", has.cafe ? "🌸" : "☕", has.cafe ? "#5CCBA8" : "#B9A3E6", 3.6); sg.position.set(x - 0.9, 3.12, f + 0.46); sg.rotation.x = -0.5; dyn.add(sg);
    // стойка
    const { x: bx, z: bz } = BAR; TW.tables = [];
    if (has.cafe) {
      L.push(part(box(3.3, 0.86, 0.62), "#9FE0C4", [bx, 0.43, bz])); for (let i = 0; i < 7; i++) L.push(part(box(0.05, 0.7, 0.03), "#86CDB0", [bx - 1.35 + i * 0.45, 0.42, bz + 0.32])); L.push(part(box(3.46, 0.09, 0.78), "#FFFFFF", [bx, 0.9, bz]));
      L.push(part(box(0.74, 0.62, 0.5), has.mach ? "#FF8DB7" : "#C9D2DE", [bx - 0.95, 1.26, bz - 0.02])); L.push(part(box(0.8, 0.1, 0.56), "#FFFFFF", [bx - 0.95, 1.6, bz - 0.02])); L.push(part(box(0.5, 0.22, 0.05), "#4B3F5C", [bx - 0.95, 1.36, bz + 0.25])); L.push(part(cyl(0.05, 0.05, 0.14, 6), "#6E5A78", [bx - 1.08, 1.17, bz + 0.27])); L.push(part(cyl(0.05, 0.05, 0.14, 6), "#6E5A78", [bx - 0.82, 1.17, bz + 0.27]));
      for (let i = 0; i < 3; i++) L.push(part(cyl(0.09, 0.07, 0.11, 8), "#FFFFFF", [bx - 1.1 + i * 0.16, 1.71, bz - 0.02])); if (has.mach) L.push(part(heartGeo(0.12, 0.04), "#FFFFFF", [bx - 0.95, 1.62, bz + 0.3]));
      L.push(part(cyl(0.15, 0.12, 0.3, 8), "#BDE6FF", [bx + 1.35, 1.09, bz])); for (let i = 0; i < 4; i++) L.push(part(ico(0.1, 0), ["#FF6F9F", "#FFFFFF", "#FFC93C", "#C6B2FF"][i], [bx + 1.35 + (i % 2 ? 0.09 : -0.09), 1.32 + (i > 1 ? 0.1 : 0), bz + (i > 1 ? -0.05 : 0.06)]));
      if (has.cake) { L.push(part(cyl(0.34, 0.34, 0.05, 14), "#FFFFFF", [bx + 0.15, 0.98, bz])); L.push(part(cyl(0.24, 0.26, 0.2, 12), "#FFC2DA", [bx + 0.15, 1.1, bz])); L.push(part(cyl(0.25, 0.25, 0.05, 12), "#FFFFFF", [bx + 0.15, 1.22, bz])); for (let i = 0; i < 5; i++) L.push(part(sph(0.05, 5, 4), "#FF4D6D", [bx + 0.15 + Math.cos(i * 1.257) * 0.16, 1.28, bz + Math.sin(i * 1.257) * 0.16])); for (const k of [0.62, 0.9]) { L.push(part(cyl(0.12, 0.09, 0.1, 9), "#E5A56B", [bx + k, 0.99, bz + 0.08])); L.push(part(ico(0.12, 0), k > 0.7 ? "#C6B2FF" : "#FFE3EE", [bx + k, 1.1, bz + 0.08])); } }
      if (has.syrup) for (let i = 0; i < 4; i++) { const px = bx - 0.4 + i * 0.14; L.push(part(cyl(0.05, 0.05, 0.26, 7), ["#FF8DB7", "#C6B2FF", "#FFD36E", "#8FD8F2"][i], [px, 1.08, bz - 0.16])); L.push(part(cyl(0.02, 0.03, 0.09, 6), "#FFFFFF", [px, 1.25, bz - 0.16])); }
      COLL.push([bx - 1.75, bz - 0.4, bx + 1.75, bz + 0.4]);
      for (let i = 0; i < QD.seats; i++) {
        const { x: tx, z: tz } = SEATS[i], c = ["#FF9CC2", "#8FD8C0", "#C6B2FF", "#FFD36E", "#9FD3F5", "#FFB98A"][i];
        L.push(part(cyl(0.56, 0.56, 0.06, 16), "#FFFFFF", [tx, 0.78, tz])); L.push(part(cyl(0.6, 0.66, 0.16, 16), c, [tx, 0.69, tz])); L.push(part(cyl(0.06, 0.06, 0.7, 6), "#C9B3A4", [tx, 0.35, tz])); L.push(part(cyl(0.3, 0.34, 0.06, 12), "#C9B3A4", [tx, 0.03, tz]));
        L.push(part(cyl(0.07, 0.1, 0.2, 8), "#E7FBFF", [tx + 0.24, 0.9, tz - 0.06]));
        COLL.push([tx, tz, 0.62]);
        const g = new T.Group(); g.position.set(tx, 0.8, tz); dyn.add(g);
        const cup = mesh(merge([part(cyl(0.17, 0.17, 0.02, 12), "#FFFFFF", [-0.12, 0.015, 0.14]), part(cyl(0.11, 0.07, 0.13, 10), "#FFFFFF", [-0.12, 0.09, 0.14]), part(cyl(0.095, 0.095, 0.01, 10), "#B98A5E", [-0.12, 0.152, 0.14]), part(new T.TorusGeometry(0.045, 0.014, 4, 8), "#FFFFFF", [0.01, 0.09, 0.14])])); cup.visible = false; g.add(cup);
        TW.tables.push({ g, cup, fl: null });
      }
    }
    if (has.lights) {   // гирлянды между фонарями
      const P = [[23.2, -11.2], [31.4, -5.2], [39, -6.6], [36, -11.4], [23.2, -5.4]], y0 = 2.55, cols = ["#FFE066", "#FF9CC2", "#9FE0C4", "#C6B2FF"];
      L.push(part(cyl(0.045, 0.06, 2.6, 6), "#FFFFFF", [36, 1.3, -11.4])); L.push(part(sph(0.1, 6, 4), "#FF8DB7", [36, 2.65, -11.4]));
      for (const [a, b] of [[4, 1], [0, 1], [1, 2], [3, 1], [3, 2]]) { const [ax, az] = P[a], [bx2, bz2] = P[b], n = Math.round(Math.hypot(bx2 - ax, bz2 - az) / 0.6), at = (q) => [ax + (bx2 - ax) * q, y0 - Math.sin(q * Math.PI) * 0.45, az + (bz2 - az) * q];
        for (let i = 0; i < n; i++) { const c = at(i / n); L.push(rod(c, at((i + 1) / n), 0.014, "#8A7391")); if (i) G.push(part(sph(0.085, 6, 5), cols[i % 4], [c[0], c[1] - 0.08, c[2]])); } }
    }
    if (has.heart) {   // сердце из цветов — фотозона
      const hx = 21.3, hz = -4.6, cols = ["#FF4D6D", "#FF9CC2", "#FFFFFF", "#FFB3CB"];
      for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, X = 16 * Math.sin(a) ** 3, Y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); L.push(part(ico(0.17, 0), i % 5 === 4 ? "#6CC66B" : cols[i % 4], [hx + X * 0.085, 1.72 + Y * 0.085, hz + (i % 2) * 0.05])); }
      L.push(part(box(1.5, 0.2, 0.5), "#FFFFFF", [hx, 0.1, hz])); COLL.push([hx - 0.75, hz - 0.25, hx + 0.75, hz + 0.25]);
    }
    TW.beam = null;
    if (has.light) {   // маяк
      const lx = 40.1, lz = -4.1; for (let i = 0; i < 5; i++) L.push(part(cyl(0.72 - i * 0.075, 0.795 - i * 0.075, 0.9, 14), i % 2 ? "#FFFFFF" : "#FF8DB7", [lx, 0.45 + i * 0.9, lz]));
      L.push(part(cyl(0.66, 0.6, 0.12, 14), "#FFFFFF", [lx, 4.56, lz])); for (let i = 0; i < 8; i++) L.push(part(cyl(0.02, 0.02, 0.3, 4), "#FFFFFF", [lx + Math.cos(i * 0.785) * 0.6, 4.76, lz + Math.sin(i * 0.785) * 0.6])); G.push(part(cyl(0.3, 0.3, 0.55, 10), "#FFF3A6", [lx, 4.9, lz])); L.push(part(cone(0.5, 0.5, 12), "#B9A3E6", [lx, 5.42, lz])); L.push(part(sph(0.09, 6, 4), "#FFD34D", [lx, 5.72, lz]));
      L.push(part(box(0.5, 0.95, 0.1), "#8FD3C0", [lx, 0.48, lz + 0.76])); COLL.push([lx, lz, 0.95]);
      const b = new T.Group(); for (const k of [0, Math.PI]) { const m = new T.Mesh(new T.ConeGeometry(0.9, 7, 12, 1, true), M.beam); m.rotation.z = Math.PI / 2; m.position.x = 3.6; m.renderOrder = 5; const q = new T.Group(); q.rotation.y = k; q.add(m); b.add(q); } b.position.set(lx, 4.9, lz); dyn.add(b); TW.beam = b;
    }
    dyn.add(mesh(merge(L))); if (G.length) dyn.add(mesh(merge(G), M.glow));
    buildShip(); tablesShow();
  }
  function buildShip() {
    const lv = (QD.has.boat1 ? 1 : 0) + (QD.has.boat2 ? 1 : 0) + (QD.has.boat3 ? 1 : 0), g = new T.Group(), L = [], G = [];
    L.push(part(hullGeo(3.7, 1.5, 0.62, 0.74), lv >= 3 ? "#FFD36E" : "#FF8DB7", [0, -0.3, 0])); L.push(part(hullGeo(3.86, 1.62, 0.12, 1), "#FFFFFF", [0, 0.3, 0])); L.push(part(hullGeo(3.5, 1.3, 0.05, 1), "#E0B07E", [0, 0.39, 0]));
    L.push(part(box(0.85, 0.72, 0.86), "#FFFFFF", [-1.05, 0.78, 0])); L.push(part(box(1.05, 0.1, 1.04), "#8FD3C0", [-1.05, 1.18, 0])); for (const k of [-0.2, 0.2]) L.push(part(cyl(0.12, 0.12, 0.04, 10), "#8FD8F2", [-1.05 + k, 0.84, 0.44], [Math.PI / 2, 0, 0]));
    L.push(part(cyl(0.045, 0.055, 2.5, 6), "#B07B52", [0.1, 1.6, 0])); L.push(part(cyl(0.03, 0.03, 1.5, 5), "#B07B52", [0.1, 1.0, 0], [0, 0, Math.PI / 2], [1, 1, 1]));
    L.push(part(prism(0.5, 0.24, 0.02), "#FF5FA2", [0.38, 2.72, 0], [0, 0, 0]));
    for (const [cx, cz] of [[0.62, -0.32], [0.62, 0.32], [1.2, 0]]) L.push(part(box(0.5, 0.26, 0.5), "#D9A877", [cx, 0.55, cz]));
    if (lv >= 1) for (const [cx, cz] of [[0.1, 0.42], [0.1, -0.42]]) L.push(part(cyl(0.24, 0.18, 0.26, 9), "#C99A6E", [cx, 0.55, cz]));
    if (lv >= 3) for (let i = 0; i <= 10; i++) { const q = i / 10; G.push(part(sph(0.06, 5, 4), ["#FFE066", "#FF9CC2", "#9FE0C4", "#C6B2FF"][i % 4], [-1.6 + q * 3.2, 2.6 - Math.abs(q - 0.52) * 3.2, 0.1])); }
    g.add(mesh(merge(L))); if (G.length) g.add(mesh(merge(G), M.glow));
    // парус
    const c = canvas(300, 300), x = c.getContext("2d"); x.fillStyle = lv >= 2 ? "#FFE3EE" : "#FFFFFF"; x.strokeStyle = OL; x.lineWidth = 9; x.lineJoin = "round"; x.beginPath(); x.moveTo(20, 12); x.quadraticCurveTo(250, 120, 284, 284); x.lineTo(20, 284); x.closePath(); x.fill(); x.stroke();
    if (lv >= 2) { x.save(); x.translate(108, 196); x.scale(1.05, 1.05); x.beginPath(); x.moveTo(0, 42); x.bezierCurveTo(-18, 26, -40, 12, -40, -9); x.bezierCurveTo(-40, -30, -12, -36, 0, -16); x.bezierCurveTo(12, -36, 40, -30, 40, -9); x.bezierCurveTo(40, 12, 18, 26, 0, 42); x.fillStyle = "#FF5FA2"; x.fill(); x.lineWidth = 7; x.stroke(); x.restore(); }
    else { x.strokeStyle = "#9FE0C4"; x.lineWidth = 16; x.beginPath(); x.moveTo(27, 170); x.lineTo(214, 170); x.moveTo(27, 224); x.lineTo(246, 224); x.stroke(); }
    const sail = new T.Mesh(new T.PlaneGeometry(1.55, 1.65), new T.MeshBasicMaterial({ map: tex(c), alphaTest: 0.5, side: T.DoubleSide })); sail.position.set(0.92, 1.86, 0.03); g.add(sail);
    const cargo = new T.Group(); g.add(cargo);
    g.position.set(SHIP.x, -0.12, SHIP.z); dyn.add(g); const old = TW.ship; TW.ship = { g, cargo, go: old ? old.go : null }; boatFill();
  }
  function boatFill() {   // цветы на палубе — по мере погрузки
    if (!TW.ship) return; const c = TW.ship.cargo; for (const m of [...c.children]) { c.remove(m); m.geometry.dispose(); }
    const b = Q.boat; if (!b) return;
    const all = [], L = []; for (const [t, n] of b.need) { const k = Math.ceil(((b.got[t] || 0) / n) * 7); for (let i = 0; i < k; i++) all.push(t); }
    all.forEach((t, i) => { const [cx, cz] = [[0.62, -0.32], [0.62, 0.32], [1.2, 0]][i % 3], j = Math.floor(i / 3), a = j * 2.4; L.push(part(ico(0.13, 0), FL[t - 1].c, [cx + Math.cos(a) * 0.13 * (j > 0 ? 1 : 0), 0.76 + (j % 3) * 0.07, cz + Math.sin(a) * 0.13 * (j > 0 ? 1 : 0)])); L.push(part(ico(0.07, 0), "#6CC66B", [cx + Math.cos(a + 1) * 0.18, 0.7, cz + Math.sin(a + 1) * 0.18])); });
    if (L.length) c.add(mesh(merge(L)));
  }
  function boatGo(dir) { if (TW.ship) TW.ship.go = { dir, t: 0 }; }   // 1 — уплывает, −1 — возвращается

  // ---------------- кофейня: гости, варка, поднос ----------------
  // {d} — что принести. Реплики героев — свои, у остальных общие
  const CUP_HI = ["Мне {d} и цветочек в вазочку", "Какой вид на море! К нему бы {d}…", "Клава, а можно {d}? И поболтать", "Всю неделю мечтаю про {d}", "Посижу до заката. Мне {d}", "Несите {d}, я никуда не тороплюсь", "Говорят, у тебя лучший кофе на острове. Мне {d}!"];
  const CUP_BYE = ["Вкуснотища! Завтра приду опять", "Лучшая кофейня на острове!", "Как дома, честное слово", "Цветочек в вазочке — это любовь", "Держи чаевые, заслужила!", "Всем расскажу про твою веранду", "Настроение — сто из ста!"];
  const CUP_SAY = {
    zoya: [["Клавдия, мне {d}. Без сахара — я сама сахар!", "Ноги гудят после смены. Неси {d}, деточка"], ["Вот это сервис! Как у меня в салоне", "Душевно посидели, Клавдия"]],
    stas: [["Мне {d}. Снежана опаздывает уже час…", "{D}. И счёт сразу, я человек занятой"], ["Кофе лучше, чем у меня в офисе. Неприятно, но факт", "Оставлю чаевые. Пусть все видят"]],
    snezhana: [["{D} — и чтобы пенка сердечком, для сторис!", "Мне {d}. Сначала фото, потом пить"], ["Сердечко на пенке! Это в закреп", "Девочки, адрес кофейни — в сторис"]],
    misha: [["У меня перерыв семь минут. {D} успеем?", "Мне {d}, и полетел дальше"], ["Заряжен на сорок доставок!", "Пять звёзд, Клава!"]],
    zhora: [["Жор-р-ре {d}! И печеньку!", "Жора — гость! Гостю {d}!"], ["Жора взбодрился! Жора полетел!", "Вкуснятина! Вкуснятина!"]],
    vera: [["Проверю тетради под {d}", "Мне {d}. И тишины на пять минут"], ["Ставлю пять. С плюсом!", "Все тетради проверены. Чудо, а не кофе"]],
    semen: [["Дочка, мне {d}. Галя велела гулять два часа", "Мне {d}. Врач разрешил. Почти"], ["Эх, хорошо сидим!", "Приведу к тебе Галю"]],
    sonya: [["А можно мне какао? Ну или {d}!", "Мама разрешила! Мне {d}!"], ["У меня усы из пенки!", "Самая вкусная вкуснота!"]],
    tima: [["Мне {d}. Я сам накопил!", "А пенка будет? Мне {d}!"], ["Ого, даже лучше мороженого!", "Приведу весь класс!"]],
    max: [["{D} — и на вторую тренировку", "После кросса — только {d}"], ["Плюс десять к скорости!", "Мощный кофе, респект!"]],
  };
  const GU = new Map();   // гости: id → { o, pos, way, tgt, st: walk|wait|drink|leave, … }
  let gstT = 0, brew = null, brewEnd = 0, handTray = null, handCan = null, trayTex = {};
  const cupSay = (g, k) => { const H = CAST[g.h], own = CUP_SAY[H.id], d = CUPS[g.r][1], s = own && Math.random() < 0.7 ? own[k][Math.floor(Math.random() * own[k].length)] : line("cup" + k, k ? CUP_BYE : CUP_HI); return s.replace("{d}", d).replace("{D}", d[0].toUpperCase() + d.slice(1)); };
  function cupIcon(r, s, face) {
    const [, , c, f] = CUPS[r];
    return `<svg class="fl-ic" viewBox="0 0 40 40" width="${s}" height="${s}"><path d="M29 15 Q38 14 37 21 Q36 28 27 27" fill="none" stroke="${OL}" stroke-width="5.4"/><path d="M29 15 Q38 14 37 21 Q36 28 27 27" fill="none" stroke="#FFFFFF" stroke-width="2.2"/><path d="M6 13 L30 13 Q31 32 23 34 L13 34 Q5 32 6 13 Z" fill="#FFFFFF" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M7.6 22 Q18 26 28.6 22 Q28 31 22.4 32.4 L13.6 32.4 Q8 31 7.6 22 Z" fill="${c}" opacity="0.55"/><ellipse cx="18" cy="13" rx="12" ry="4.4" fill="${c}" stroke="${OL}" stroke-width="2"/><ellipse cx="18" cy="13" rx="7.6" ry="2.5" fill="${f}"/>${face ? `<path d="M18 30 C14 27 12 25.4 12 23.2 C12 21 15.4 20.4 18 23 C20.6 20.4 24 21 24 23.2 C24 25.4 22 27 18 30 Z" fill="#FF5FA2"/>` : ""}</svg>`;
  }
  const cupPay = (g, tip) => Math.round((g.r ? FL[g.r - 1].val * CUP_FL * 2 + 3 : 3 + FL[D.tier - 1].val) * QD.cup * QD.all * (tip ? QD.tip : 1) * fair());
  // гость просит цветок, который есть в сумке (чем больше запас, тем чаще); нет цветов — просто капучино
  function pickCup() {
    const inv = freeInv(); for (const g of Q.g) if (g.st === 0 && g.r) inv[g.r] = (inv[g.r] || 0) - CUP_FL;
    const L = Object.keys(inv).map(Number).filter((t) => t <= D.tier && inv[t] >= CUP_FL);
    return !L.length || Math.random() < 0.12 ? 0 : roll(L, (t) => Math.sqrt(inv[t]) * Math.pow(FL[t - 1].val, 0.35));
  }
  function addGuest() {
    if (!QD.seats) return null;
    const used = new Set(Q.g.map((g) => g.s)); for (const o of GU.values()) used.add(o.s);
    let s = 0; while (s < QD.seats && used.has(s)) s++; if (s >= QD.seats) return null;
    const busy = new Set(F.cl.map((c) => c.h).concat(Q.g.map((g) => g.h))); for (const o of GU.values()) busy.add(o.h);
    const free = CAST.map((h, i) => i).filter((i) => !busy.has(i)); if (!free.length) return null;
    const g = { id: ++Q.gid, h: free[Math.floor(Math.random() * free.length)], s, r: pickCup(), st: 0, q: 0 };
    Q.g.push(g); return g;
  }
  function fillCafe() {   // пока игрока не было, за столики сели гости
    if (!QD.seats) return; const k = Q.at ? Math.floor((now() - Q.at) / 60000) : 0;
    for (let i = 0; i < k && i < QD.seats; i++) if (!addGuest()) break;
    for (const g of Q.g) if (g.st === 0 && g.r && (F.inv[g.r] || 0) < CUP_FL) g.r = pickCup();
  }
  function cafeTime(dt) {
    if (F.tut < 9 || !QD.seats) return;
    gstT += dt * (F.fairTo > now() ? 2 : 1); if (gstT >= QD.guest) { gstT = 0; if (addGuest()) { syncGuests(); save(); } }
  }
  const seatPt = (s) => ({ x: SEATS[s].x, z: SEATS[s].z - 0.86 });
  function syncGuests(snap) {
    if (!built) return;
    const ids = new Set(Q.g.map((g) => g.id));
    for (const [id, o] of [...GU]) if (!ids.has(id) && (snap || (o.st !== "leave" && o.st !== "drink"))) dropGuest(id, o);
    for (const g of Q.g) {
      if (GU.has(g.id)) { GU.get(g.id).g = g; continue; }
      const p = seatPt(g.s), d = DOORS[g.s % 2 ? 1 : 0], here = snap || K.x < 13;   // Клавы на набережной нет — гость сразу за столиком
      const o = { o: clientMesh(g.h), g, h: g.h, s: g.s, pos: here ? { x: p.x, z: p.z } : { x: d.x, z: d.z }, way: here ? [] : g.s % 2 ? [{ x: p.x + 0.9, z: -10.6 }, { x: p.x + 0.9, z: p.z - 0.2 }] : [{ x: 23.2 + (g.s ? 0 : 1.2), z: -8.6 }], tgt: p, st: "walk", flip: 1, said: !!snap };
      if (g.s >= 4) o.way = here ? [] : [{ x: p.x - 0.8, z: -10 }];
      o.o.position.set(o.pos.x, 0, o.pos.z); GU.set(g.id, o);
    }
    tablesShow();
  }
  function dropGuest(id, o) {
    scene.remove(o.o); GU.delete(id); if (o.bub) { o.bub.remove(); o.bub = null; }
    o.o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material !== M.shadow) m.material.dispose(); });
  }
  function tablesShow() {   // чашка и цветы в вазочке — пока гость пьёт
    if (!TW.tables) return; const by = {}; for (const o of GU.values()) if (o.st === "drink") by[o.s] = o;
    TW.tables.forEach((q, i) => {
      const o = by[i], r = o ? o.r : 0; q.cup.visible = !!o;
      if ((q.r || 0) !== r) { q.r = r; if (q.fl) { q.g.remove(q.fl); q.fl = null; } if (r) { q.fl = new T.Group(); for (const [dx, a] of [[-0.04, 0.4], [0.05, 2.2]]) { const m = new T.Mesh(FG[r], r === 10 ? M.glow : M.fl); m.scale.setScalar(0.62); m.position.set(0.24 + dx, 0.05, -0.06); m.rotation.set(0, a, dx * 3); q.fl.add(m); } q.g.add(q.fl); } }
    });
  }
  const trayN = () => Q.g.filter((g) => g.st === 1).length;
  function nextCup() { if (trayN() >= QD.tray) return null; return Q.g.find((g) => g.st === 0 && GU.has(g.id) && GU.get(g.id).st === "wait") || null; }
  function atBar(tapped) {
    if (brew || !QD.seats) return;
    const g = nextCup();
    if (!g) { if (tapped) say(trayN() ? "Поднос полный — отнеси кофе гостям ☕" : "Гости скоро подойдут — столики у воды быстро занимают ☕", 2600); return; }
    if (g.r && (F.inv[g.r] || 0) < CUP_FL) { g.r = pickCup(); const o = GU.get(g.id); bubble(o, g.r ? `Тогда мне ${CUPS[g.r][1]}!` : "Тогда просто капучино!", 2400); }
    brew = { id: g.id, r: g.r, t0: performance.now(), ms: QD.brew, end: 0, q: 0 };
    busyUntil = now() + QD.brew + 900; facing.back = true;
    $("flSay").hidden = true; $("flAct").hidden = true; actNow = "";
    const b = $("flBrew"); b.hidden = false; b.className = "fl-brew";
    b.innerHTML = `<b>${CUPS[g.r][0]}</b><span class="fl-cup" style="--c:${CUPS[g.r][2]};--f:${CUPS[g.r][3]}"><svg viewBox="0 0 200 200"><path class="z" d="M100 158 C70 132 46 114 46 86 C46 56 84 46 100 78 C116 46 154 56 154 86 C154 114 130 132 100 158 Z"/><g id="flBrewH"><path class="h" d="M100 158 C70 132 46 114 46 86 C46 56 84 46 100 78 C116 46 154 56 154 86 C154 114 130 132 100 158 Z"/></g></svg></span><small id="flBrewT">Нажми, когда сердечко заполнит контур</small>`;
    api.sfx && api.sfx("whoosh", { vol: 0.22, rate: 0.7 });
  }
  const brewK = () => 0.12 + 1.24 * Math.min(1, (performance.now() - brew.t0) / brew.ms);   // размер сердечка: 1 — ровно по контуру
  function brewTap() {
    if (!brew || brew.end) return;
    const k = brewK(), good = Math.abs(k - 1) <= (QD.has.mach ? 0.17 : 0.13);   // быстрая машина — чуть больше запаса
    brew.q = good ? 1 : 0; brew.k = good ? 1 : k; brew.end = performance.now() + (good ? 620 : 420);
    $("flBrew").classList.add(good ? "good" : "ok"); $("flBrewT").textContent = good ? "Идеально! Чаевые твои 💖" : k < 1 ? "Рановато, но всё равно вкусно" : "Чуть позже, но всё равно вкусно";
    api.sfx && api.sfx(good ? "magic" : "pop", { vol: 0.5 }); api.haptic && api.haptic(good ? "success" : "light");
    if (good) did("heart");
  }
  function brewTick() {
    if (!brew) return; const t = performance.now(), k = brew.end ? brew.k : brewK(), h = $("flBrewH");
    if (h) h.setAttribute("transform", `translate(100 104) scale(${k.toFixed(3)}) translate(-100 -104)`);
    if (!brew.end && t - brew.t0 >= brew.ms) { brew.k = k; brew.end = t + 260; }
    if (brew.end && t >= brew.end) {
      const b = brew, g = Q.g.find((x) => x.id === b.id); brewStop();
      if (g && g.st === 0 && (!g.r || (F.inv[g.r] || 0) >= CUP_FL)) {
        if (g.r) { F.inv[g.r] -= CUP_FL; if (!(F.inv[g.r] > 0)) delete F.inv[g.r]; }
        g.st = 1; g.q = b.q; hud(); save();
        if (!nextCup() && !Q.tips.cup) { Q.tips.cup = 1; say("Готово! Отнеси чашку гостю — подойди к его столику", 3400); }
      }
    }
  }
  function brewStop() { brew = null; brewEnd = performance.now(); busyUntil = Math.min(busyUntil, now() + 60); facing.back = false; const b = $("flBrew"); if (b) b.hidden = true; }
  function serve(g) {
    const o = GU.get(g.id); if (!o) return;
    const c = cupPay(g, g.q); F.coins += c; F.earned += c; Q.cups++; did("cup");
    Q.g.splice(Q.g.indexOf(g), 1); o.st = "drink"; o.r = g.r; o.till = now() + 7000 + Math.random() * 4000;
    floaty3(o.pos.x, 2.5, o.pos.z, `+${fmt(c)} ${COIN}`, "coin"); if (g.q) hearts(o.pos.x, 2.1, o.pos.z, 4);
    const s = cupSay(g, 1); bubble(o, s, talkMs(s));
    api.sfx && api.sfx("kaching", { vol: 0.5 }); api.haptic && api.haptic("success");
    tablesShow(); hud(); save();
  }
  function tapGuest(id) {
    const g = Q.g.find((x) => x.id === id); if (!g) return;
    if (g.st === 1) return;
    say(`${CAST[g.h].name}: ${CUPS[g.r][1]}${g.r ? ` и ${CUP_FL} ${icon(g.r, 18)} в вазочку` : ""}. Свари кофе за стойкой ☕`, 3200);
  }
  function animGuests(dt, t) {
    for (const [id, o] of [...GU]) {
      const pl = o.o.getObjectByName("paper");
      if (stepTo(o, dt, t, id, 2.7)) {
        if (o.st === "walk") { o.st = "wait"; o.flip = SEATS[o.s].x < BAR.x ? 1 : -1; if (!o.said) { o.said = true; const s = cupSay(o.g, 0); bubble(o, s, talkMs(s)); } }
        else if (o.st === "drink" && now() > o.till) { o.st = "leave"; o.way = [{ x: o.pos.x + (o.s % 2 ? 1 : -1), z: o.pos.z - 0.3 }]; o.tgt = DOORS[o.s % 2 ? 1 : 0]; tablesShow(); }
        else if (o.st === "leave") { dropGuest(id, o); continue; }
      }
      pl.scale.x += (o.flip - pl.scale.x) * Math.min(1, dt * 10);
      o.o.position.set(o.pos.x, 0, o.pos.z);
    }
  }

  // ---------------- кот Бутон ----------------
  function catSVG(walk) {
    const P = (d, f, w, x) => `<path d="${d}" fill="${f}" stroke="${w === 0 ? "none" : OL}" stroke-width="${w == null ? 6 : w}" stroke-linejoin="round" stroke-linecap="round" ${x || ""}/>`, A = "#FFF1E0", B = "#F6B26B", K1 = "#FFB3C7";
    const head = (cx, cy) => `<g transform="translate(${cx} ${cy})">` + P("M-52 -34 L-60 -84 L-24 -62 Z", A) + P("M52 -34 L60 -84 L24 -62 Z", B) + P("M-49 -46 L-53 -70 L-35 -58 Z", K1, 0) + P("M49 -46 L53 -70 L35 -58 Z", K1, 0)
      + P("M-66 -4 C-68 -46 -36 -64 0 -64 C36 -64 68 -46 66 -4 C64 34 34 46 0 46 C-34 46 -64 34 -66 -4 Z", A) + P("M2 -62 C36 -63 64 -45 64 -8 C46 -4 20 -16 2 -62 Z", B, 0) + P("M-66 -4 C-68 -46 -36 -64 0 -64 C36 -64 68 -46 66 -4 C64 34 34 46 0 46 C-34 46 -64 34 -66 -4 Z", "none")
      + [-27, 27].map((x) => `<ellipse cx="${x}" cy="0" rx="13" ry="16" fill="#5FBF9A" stroke="${OL}" stroke-width="5"/><ellipse cx="${x}" cy="2" rx="6.5" ry="11" fill="${OL}"/><circle cx="${x - 4}" cy="-6" r="4.6" fill="#fff"/>`).join("")
      + P("M-6 17 L6 17 L0 24 Z", "#FF7FA6", 4) + P("M0 24 Q-2 33 -12 31 M0 24 Q2 33 12 31", "none", 4) + P("M-40 20 L-72 14 M-40 27 L-70 32 M40 20 L72 14 M40 27 L70 32", "none", 3) + `<ellipse cx="-44" cy="20" rx="9" ry="5" fill="#FFB3C7" opacity="0.8"/><ellipse cx="44" cy="20" rx="9" ry="5" fill="#FFB3C7" opacity="0.8"/>`
      + [0, 72, 144, 216, 288].map((a) => `<circle cx="${(-42 + 9 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(-50 + 9 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="7.5" fill="#FF8CC4" stroke="${OL}" stroke-width="3"/>`).join("") + `<circle cx="-42" cy="-50" r="6" fill="#FFD34D" stroke="${OL}" stroke-width="3"/></g>`;
    const bow = (x, y) => P(`M${x} ${y} C${x - 34} ${y - 22} ${x - 36} ${y + 20} ${x} ${y} C${x + 34} ${y - 22} ${x + 36} ${y + 20} ${x} ${y} Z`, "#FF5FA2", 5) + `<circle cx="${x}" cy="${y}" r="7" fill="#FF8CC4" stroke="${OL}" stroke-width="4"/>`;
    if (!walk) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 270">` + P("M172 236 C232 232 232 168 204 150 C190 142 182 158 194 166 C206 180 196 206 164 208 Z", B) + P("M58 244 C44 190 66 142 120 142 C174 142 196 190 182 244 Q120 262 58 244 Z", A) + P("M150 150 C178 164 190 202 182 243 C166 246 156 240 154 222 C152 196 146 176 150 150 Z", B, 0) + P("M58 244 C44 190 66 142 120 142 C174 142 196 190 182 244 Q120 262 58 244 Z", "none")
      + P("M84 200 L84 246 Q98 258 112 246 L112 206 M128 206 L128 246 Q142 258 156 246 L156 200", "#FFFFFF", 5) + head(120, 92) + bow(120, 150) + `</svg>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 250">` + P("M60 150 C20 140 10 90 34 62 C46 50 60 62 50 74 C38 92 44 116 78 126 Z", B) + [[76, 1], [112, 0], [160, 1], [196, 0]].map(([x, k]) => P(`M${x} 168 L${x} ${k ? 226 : 220} Q${x + 13} 236 ${x + 26} ${k ? 226 : 220} L${x + 26} 168 Z`, k ? "#FFFFFF" : A, 5)).join("")
      + P("M56 158 C52 118 90 112 140 114 C196 112 232 126 230 162 C228 194 190 196 142 196 C92 196 58 194 56 158 Z", A) + P("M96 114 C120 112 150 113 160 116 C156 144 104 144 96 114 Z", B, 0) + P("M56 158 C52 118 90 112 140 114 C196 112 232 126 230 162 C228 194 190 196 142 196 C92 196 58 194 56 158 Z", "none") + head(216, 96) + bow(208, 154) + `</svg>`;
  }
  let catTex = null;
  async function makeCat() {
    const [a, b] = await Promise.all([svgCanvas(catSVG(false), 240, 270), svgCanvas(catSVG(true), 300, 250)]); catTex = [tex(a), tex(b)];
    const g = new T.Group(), m1 = new T.Mesh(new T.PlaneGeometry(0.8, 0.9), paperMat(catTex[0])), m2 = new T.Mesh(new T.PlaneGeometry(1.0, 0.833), paperMat(catTex[1]));
    m1.geometry.translate(0, 0.44, 0); m2.geometry.translate(0, 0.4, 0); for (const m of [m1, m2]) { m.rotation.x = -0.32; g.add(m); } m2.visible = false;
    const sh = addShadow(g, 0, 0, 0.42); sh.scale.set(1, 0.6, 1); scene.add(g);
    cat = { o: g, sit: m1, go: m2, pos: { x: CATBED.x, z: CATBED.z }, follow: false, flip: 1, joy: 0 }; g.position.set(CATBED.x, 0.16, CATBED.z);
  }
  function petCat() {
    if (!cat) return; const t = now();
    cat.joy = performance.now() + 1600; busyUntil = t + 650; hearts(cat.pos.x, 1.1, cat.pos.z, 6); did("cat");
    api.sfx && api.sfx("smooch", { vol: 0.4 }); api.haptic && api.haptic("success");
    if (t - Q.catAt > 4 * 3600000 || t < Q.catAt) {   // раз в четыре часа приносит подарок
      Q.catAt = t; const ks = Array.from({ length: D.tier }, (_, i) => D.tier - i).slice(0, 3), k = ks[Math.floor(Math.random() * ks.length)], n = 2 + Math.floor(Math.random() * 2);
      F.seeds[k] = (F.seeds[k] || 0) + n; api.addLikes(10); hud(); save();
      floaty3(cat.pos.x, 1.6, cat.pos.z, `+${n} ${icon(k, 18)} +10 ❤️`, "love"); say(`Бутон принёс подарок: ${n} ${plural(n, "пакет", "пакета", "пакетов")} семян и 10 ❤️. Мур-р-р!`, 3800);
    } else say(["Мур-р-р… 🐾", "Бутон трётся о ноги и мурчит", "Бутон прикрыл глаза от счастья", "Мяу! Это значит «ещё»"][Math.floor(Math.random() * 4)] + (cat.follow ? "" : ". Теперь он ходит за тобой!"), 2600);
    cat.follow = true;
  }
  function animCat(dt, t) {
    if (!cat) return; const p = cat.pos; let go = false;
    if (cat.follow) {
      const side = facing.flip > 0 ? -1 : 1, gx = K.x + side * 0.95, gz = K.z + 0.35, dx = gx - p.x, dz = gz - p.z, d = Math.hypot(dx, dz);
      if (d > 14) { p.x = gx; p.z = gz; } else if (d > (cat.run ? 0.25 : 1.1)) { const s = Math.min(d, dt * Math.min(5.4, 1.6 + d * 1.5)); p.x += dx / d * s; p.z += dz / d * s; collide(p); go = true; if (Math.abs(dx) > 0.06) cat.flip = dx > 0 ? 1 : -1; }
      cat.run = go;
    }
    cat.sit.visible = !go; cat.go.visible = go; const m = go ? cat.go : cat.sit, j = performance.now() < cat.joy;
    m.position.y = go ? Math.abs(Math.sin(t * 13)) * 0.07 : 0; m.rotation.z = go ? Math.sin(t * 13) * 0.05 : j ? Math.sin(t * 9) * 0.08 : Math.sin(t * 1.6) * 0.015; m.scale.y = 1 + (go ? 0 : Math.sin(t * (j ? 12 : 2.2)) * (j ? 0.03 : 0.012)); m.scale.x = cat.flip;
    const home = !cat.follow; cat.o.position.set(p.x, home ? 0.16 : 0, p.z);
  }

  // ---------------- бабочки для альбома ----------------
  const flyTex = {};
  async function spawnFly(id) {
    const b = (id && BFBY[id]) || roll(BF, (x) => BF_W[x.r]);
    if (!flyTex[b.id]) flyTex[b.id] = tex(await svgCanvas(bfIcon(b, 240).replace(/ width="\d+" height="\d+"/, "").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '), 240, 200));
    if (fly || !isOpen) return;
    const free = (x, z) => !hits(x, z, 0.45) && [[1.5, 0], [-1.5, 0], [0, 0.9], [0, -0.9]].every(([a, b]) => !blocked(x + a, z + b));
    let x = 0, z = 0, ok = false; for (let i = 0; i < 40 && !ok; i++) { const a = Math.random() * Math.PI * 2, r = 3.5 + Math.random() * 3.5; x = K.x + Math.cos(a) * r; z = K.z + Math.sin(a) * r * 0.8; ok = free(x, z); }
    if (!ok) return;
    const g = new T.Group(), mat = new T.MeshBasicMaterial({ map: flyTex[b.id], transparent: true, alphaTest: 0.35, side: T.DoubleSide }), wings = [];
    for (const k of [0, 1]) { const w = new T.PlaneGeometry(0.36, 0.6), uv = w.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + k * 0.5); w.translate(k ? 0.18 : -0.18, 0, 0); const m = new T.Mesh(w, mat); m.userData.s = k ? 1 : -1; g.add(m); wings.push(m); }
    const tilt = new T.Group(); tilt.add(g); g.rotation.x = -0.75; const sp = new T.Sprite(M.spark); sp.scale.setScalar(1.1); sp.position.z = -0.12; tilt.add(sp); scene.add(tilt); const sh = addShadow(scene, x, z, 0.22);
    fly = { o: tilt, g, wings, sp, sh, b, x, z, cx: x, cz: z, a: Math.random() * 6, t: 0, y: 1.05, mat };
    if (!Q.tips.fly) { Q.tips.fly = 1; say("Смотри, бабочка с огоньком! Подойди и поймай её для альбома 🦋", 3600); }
  }
  function dropFly() { if (!fly) return; scene.remove(fly.o); scene.remove(fly.sh); fly.sh.geometry.dispose(); fly.mat.dispose(); for (const w of fly.wings) w.geometry.dispose(); fly = null; flyWait = 38 + Math.random() * 30; }
  function flyTime(dt) {
    if (F.tut < 9 || tour) return;
    if (!fly) { flyWait -= dt; if (flyWait <= 0) { flyWait = 20; spawnFly().catch(() => { }); } return; }
    const f = fly; f.t += dt; f.a += dt * 0.9;
    f.x = f.cx + Math.cos(f.a) * 1.3 + Math.cos(f.a * 2.3) * 0.4; f.z = f.cz + Math.sin(f.a * 1.4) * 0.9; if (f.t > 42) f.y += dt * 2.2;
    f.o.position.set(f.x, f.y + Math.sin(f.a * 4) * 0.14, f.z); f.sh.position.set(f.x, 0.022, f.z); for (const w of f.wings) w.rotation.y = w.userData.s * (0.25 + Math.abs(Math.sin(f.t * 9)) * 0.95); f.g.rotation.z = Math.sin(f.a * 1.7) * 0.3; f.sp.material.rotation = f.t;
    if (f.t > 46) return dropFly();
    if (Math.hypot(K.x - f.x, K.z - f.z) < 0.95 && f.t < 42 && !brew) catchFly();
  }
  function catchFly() {
    const b = fly.b, first = !Q.bf[b.id], c = Math.max(3, FL[D.tier - 1].val * 3 * (b.r + 1)), { x, z } = fly;
    Q.bf[b.id] = (Q.bf[b.id] || 0) + 1; F.coins += c; F.earned += c; did("fly"); dropFly();
    for (let i = 0; i < 7; i++) fx(M.spark, x, 1.1, z, (Math.random() - 0.5) * 2.2, 1 + Math.random() * 1.6, (Math.random() - 0.5) * 2.2, 0.8, 0.5, 2.5);
    api.sfx && api.sfx("glint", { vol: 0.6 }); api.haptic && api.haptic("success"); floaty3(x, 1.7, z, `+${fmt(c)} ${COIN}`, "coin");
    if (first) { api.addLikes(BF_LK[b.r]); toast(`🦋 Новая бабочка: ${b.name}! +${BF_LK[b.r]} ❤️`); setTimeout(() => { if (isOpen) floaty3(x, 1.4, z, `+${BF_LK[b.r]} ❤️`, "love"); }, 350); }
    else toast(`🦋 ${b.name} — уже ${Q.bf[b.id]}-я`);
    if (!Q.bfAll && BF.every((q) => Q.bf[q.id])) { Q.bfAll = 1; api.addLikes(BF_ALL); api.confetti && api.confetti(70); api.sfx && api.sfx("fanfare", { vol: 0.6 }); setTimeout(() => { if (isOpen) say(`Весь альбом собран! +${BF_ALL} ❤️, и теперь бабочки летают вокруг тебя 🦋`, 5000); }, 900); }
    hud(); save();
  }

  // ---------------- частицы, руки, фонтан ----------------
  function fx(mat, x, y, z, vx, vy, vz, life, size, g) { const s = new T.Sprite(mat); s.scale.setScalar(size); s.position.set(x, y, z); scene.add(s); FX.push({ s, vx, vy, vz, life, max: life, size, g }); }
  function hearts(x, y, z, n) { for (let i = 0; i < n; i++) fx(M.heart, x + (Math.random() - 0.5) * 0.6, y, z + 0.1, (Math.random() - 0.5) * 0.8, 0.9 + Math.random() * 0.7, 0, 1.1 + Math.random() * 0.4, 0.26 + Math.random() * 0.14, 0); }
  function drops(x, z) { for (let i = 0; i < 8; i++) fx(M.drop, x + (Math.random() - 0.5) * 0.9, 1.15 + Math.random() * 0.4, z + (Math.random() - 0.5) * 0.7, 0, -0.6, 0, 0.42 + Math.random() * 0.15, 0.15 + Math.random() * 0.07, 7); }
  function toss() {   // монетки летят в фонтан, оттуда поднимаются сердечки
    const dx = FNT.x - K.x, dz = FNT.z - K.z; facing.back = dz < 0; busyUntil = now() + 900;
    for (let i = 0; i < 9; i++) setTimeout(() => { if (!isOpen) return; const T0 = 0.62, g = 9; fx(M.coin, K.x, 1.2, K.z, (dx + (Math.random() - 0.5) * 0.9) / T0, (0.5 - 1.2 + g * T0 * T0 / 2) / T0, (dz + (Math.random() - 0.5) * 0.7) / T0, T0, 0.24, g); }, i * 55);
    for (let i = 0; i < 16; i++) setTimeout(() => { if (isOpen) fx(M.heart, FNT.x + (Math.random() - 0.5) * 1.6, 0.8 + Math.random() * 1.2, FNT.z + 0.5, (Math.random() - 0.5) * 0.9, 1.3 + Math.random() * 1.1, 0, 1.5, 0.3 + Math.random() * 0.22, 0); }, 640 + i * 70);
  }
  const canSVG = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 170"><g stroke="${OL}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M70 60 C40 20 10 60 34 104" fill="none" stroke="${OL}" stroke-width="17"/><path d="M70 60 C40 20 10 60 34 104" fill="none" stroke="#86CDB0" stroke-width="7"/><path d="M136 104 L190 58 L200 70 L146 134 Z" fill="#9FE0C4"/><path d="M178 48 L212 74 L200 88 L170 60 Z" fill="#FF8DB7"/><path d="M50 62 L146 62 L152 150 Q98 164 42 150 Z" fill="#9FE0C4"/><ellipse cx="98" cy="62" rx="48" ry="12" fill="#6CC3F2"/></g>${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(97 + 13 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(114 + 13 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="9" fill="#FFFFFF" stroke="${OL}" stroke-width="3"/>`).join("")}<circle cx="97" cy="114" r="7" fill="#FFD34D" stroke="${OL}" stroke-width="3"/></svg>`;
  const traySVG = (n) => {   // до четырёх чашек: задние повыше, передние поверх
    const at = [[[130, 84]], [[88, 84], [172, 84]], [[72, 78], [188, 78], [130, 98]], [[84, 66], [176, 66], [60, 98], [152, 98]]][n - 1], k = [2.9, 2.6, 2.3, 2.05][n - 1];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 200"><ellipse cx="130" cy="146" rx="122" ry="42" fill="#FF8DB7" stroke="${OL}" stroke-width="8"/><ellipse cx="130" cy="139" rx="104" ry="31" fill="#FFC2DA"/>${at.map(([x, y]) => `<g transform="translate(${x - 19 * k} ${y - 14 * k}) scale(${k})"><path d="M29 15 Q38 14 37 21 Q36 28 27 27" fill="none" stroke="${OL}" stroke-width="6"/><path d="M29 15 Q38 14 37 21 Q36 28 27 27" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M6 13 L30 13 Q31 32 23 34 L13 34 Q5 32 6 13 Z" fill="#fff" stroke="${OL}" stroke-width="3.4"/><ellipse cx="18" cy="13" rx="12" ry="4.8" fill="#E8C39E" stroke="${OL}" stroke-width="3"/><path d="M18 31 C13 27.4 11 25.6 11 23 C11 20.4 15.2 19.8 18 22.8 C20.8 19.8 25 20.4 25 23 C25 25.6 23 27.4 18 31 Z" fill="#FF5FA2"/></g>`).join("")}</svg>`;
  };
  async function makeHands() {
    const c = await svgCanvas(canSVG(), 220, 170); handCan = new T.Mesh(new T.PlaneGeometry(0.66, 0.51), paperMat(tex(c))); handTray = new T.Mesh(new T.PlaneGeometry(0.78, 0.6), paperMat(null));
    for (const m of [handCan, handTray]) { m.rotation.x = -0.32; m.visible = false; klava ? klava.add(m) : 0; }
    await Promise.all([1, 2, 3, 4].map(async (n) => { trayTex[n] = tex(await svgCanvas(traySVG(n), 260, 200)); }));
  }
  function handThings(bob) {
    if (!handCan) return; if (!handCan.parent && klava) { klava.add(handCan); klava.add(handTray); }
    const s = Math.sign(facing.sx || 1), n = trayN(), z = facing.back ? -0.12 : 0.16, w = performance.now() < canT;
    handCan.visible = w; if (w) { handCan.position.set(0.52 * s, 0.86 + bob, z); handCan.scale.x = s; handCan.rotation.z = -0.35 * s; }
    { const m = trayTex[Math.min(4, n)]; handTray.visible = !!m && !w; if (m && n) { if (handTray.material.map !== m) { handTray.material.map = m; handTray.material.needsUpdate = true; } handTray.position.set(-0.36 * s, 0.98 + bob, z + 0.02); } }
  }

  // ---------------- набережная живёт ----------------
  const BUZZ = [];
  function animTown(dt, t) {
    brewTick(); animGuests(dt, t); animCat(dt, t);
    if (K.x > 12 || tour) {
      for (const j of TW.jets) { const k = (t * 0.75 + j.k) % 1, r = 0.5 + k * 0.72; j.m.position.set(FNT.x + Math.cos(j.a) * r, 1.48 + k * 0.62 - k * k * 1.72, FNT.z + Math.sin(j.a) * r); }
      for (const h of TW.hearts) { const k = (t * 0.22 + h.k) % 1; h.q.position.set(FNT.x + Math.sin(t * 1.3 + h.a) * 0.45, 2.7 + k * 1.7, FNT.z + 0.2); h.q.scale.setScalar(0.34 * Math.sin(k * Math.PI) + 0.001); }
      for (const h of TW.steam) { const k = (t * 0.3 + h.k) % 1; h.q.visible = !!QD.has.cafe; h.q.position.set(CAFE.x + 1.9 + Math.sin(t + h.k * 9) * 0.12, 4.45 + k * 1.3, CAFE.z + 1); h.q.scale.setScalar(0.35 + k * 0.5); }
      if (TW.beam) { TW.beam.rotation.y = t * 0.5; TW.beam.visible = hourNow() >= 18 || hourNow() < 6; }   // луч маяка — вечером и ночью
      const S = TW.ship; if (S) {
        let ox = 0; if (S.go) { S.go.t += dt / 6; const k = Math.min(1, S.go.t), q = S.go.dir > 0 ? k * k : (1 - k) * (1 - k); ox = q * 26; if (k >= 1) S.go = null; }
        S.g.visible = boatHere() || !Q.boat || !!S.go; S.g.position.set(SHIP.x + ox, -0.12 + Math.sin(t * 1.4) * 0.05, SHIP.z + ox * 0.12); S.g.rotation.z = Math.sin(t * 1.1) * 0.03; S.g.rotation.x = Math.sin(t * 0.9) * 0.03;
      }
    }
    if (Q.bfAll) { if (!BUZZ.length && flyTex.gold !== 0) { flyTex.gold = flyTex.gold || 0; for (let i = 0; i < 3; i++) { const g = new T.Group(), c = ["#FFD34D", "#FF8CC4", "#8FC4FF"][i]; for (const s of [-1, 1]) { const w = mesh(merge([part(sph(0.09, 5, 3), c, [s * 0.08, 0, 0], 0, [1, 0.15, 1.2])])); w.userData.s = s; g.add(w); } scene.add(g); BUZZ.push(g); } }
      BUZZ.forEach((g, i) => { const a = t * 1.3 + i * 2.1; g.position.set(K.x + Math.cos(a) * 0.75, 1.5 + Math.sin(t * 2 + i) * 0.35, K.z + Math.sin(a) * 0.5); g.rotation.y = -a; for (const w of g.children) w.rotation.z = w.userData.s * Math.sin(t * 18 + i) * 0.7; }); }
  }
  function townTick() {   // раз в полсекунды
    if (!Q.boat && K.x > 13) { newBoat(); boatFill(); save(); }
    if (Q.boat && Q.boat.back && Q.boat.back <= now()) { newBoat(); boatFill(); boatGo(-1); save(); if (K.x > 15) say("Кораблик вернулся с новым заказом ⛵", 3000); }
    if (F.tut >= 9 && !Q.tips.dry && !sayT) for (const id in PM) if (thirsty(id) && Math.hypot(PLOTS[id].x - K.x, PLOTS[id].z - K.z) < 5) { Q.tips.dry = 1; say("Капелька над грядкой: цветы хотят пить. Пройди по ним — вырастут быстрее 💧", 4600); save(); break; }
    if (hourNow() !== TW.hour) setMood();
  }
  // день, вечер (с 18), ночь (с 22 до 6): небо, свет и фонари
  function setMood() {
    const h = hourNow(), m = h >= 22 || h < 6 ? "night" : h >= 18 ? "eve" : ""; TW.hour = h; if (!scr || !TW.sun) return;
    scr.classList.toggle("eve", m === "eve"); scr.classList.toggle("night", m === "night");
    const v = m === "night" ? [0xE9E2FF, 0xB3A9E6, 1.6, 0xD2CCFF, 1.0, 0xA5A6DE] : m === "eve" ? [0xFFE9EC, 0xD3C6E6, 1.62, 0xFFD3B4, 1.4, 0xFAD3D6] : [0xFFFFFF, 0xBFE3C4, 1.7, 0xFFF2E2, 1.6, 0xD9F1FF];
    TW.hemi.color.set(v[0]); TW.hemi.groundColor.set(v[1]); TW.hemi.intensity = v[2]; TW.sun.color.set(v[3]); TW.sun.intensity = v[4]; scene.fog.color.set(v[5]); M.water.color.set(m === "night" ? 0x8FB2FF : m === "eve" ? 0xAFC6FF : 0x9FDCF5);
    for (const q of TW.lampS || []) q.visible = !!m;
  }
  function nearTown(act) {
    const d = (x, z) => Math.hypot(K.x - x, K.z - z);
    for (const g of Q.g) if (g.st === 1) { const o = GU.get(g.id); if (o && o.st === "wait" && d(SEATS[g.s].x, SEATS[g.s].z) < 1.45) { serve(g); break; } }
    const b = d(BAR.x, BAR.z + 1.05);
    if (QD.seats) {
      if (b < 1.3) { if (!brew && !target && !(joy && joy.moved) && performance.now() - brewEnd > 420 && $("flOv").hidden && nextCup()) atBar(false); if (!brew) act = { k: "bar" }; }
    } else if (b < 2.6) act = { k: "cafe" };
    if (d(FNT.x, FNT.z) < 2.7) act = act || { k: "fount" };
    if (d(PIER.x, PIER.z2 - 1.4) < 2.1) act = { k: "boat" };
    return act;
  }
  function tapTown(X, Z, at) {
    const to = (x, z, f) => { goTo(x, z, f); return true; }, on = (h, q, r) => { const p = at(h); return Math.hypot(p.x - q.x, p.z - q.z) < r; };
    if (fly && on(fly.y, fly, 0.95)) { target = fly; route = []; onArrive = null; return true; }   // бежит за бабочкой
    if (cat && on(0.45, cat.pos, 0.62)) {
      const near = () => Math.hypot(K.x - cat.pos.x, K.z - cat.pos.z) < 1.7;
      if (near()) { petCat(); return true; }
      return to(cat.pos.x + 0.7, cat.pos.z + 0.4, () => { if (near()) petCat(); });
    }
    if (F.tut >= 9 && on(1.35, { x: 9.6, z: -3.35 }, 1.1)) return to(23.9, -1.9, null);   // табличка «Набережная»
    if (X < 13) return false;
    if (on(1.2, { x: 21.6, z: 0.5 }, 1.0)) return to(4.6, -1.7, null);   // табличка «Цветочный»
    if ([0.3, 1.2, 2.2].some((h) => on(h, FNT, 1.5))) return to(FNT.x, FNT.z + 2.1, openFount);
    const bar = () => (QD.seats ? atBar(true) : openBuild("town")), q = at(0.6), w = at(2.2);
    if ((Math.abs(q.x - BAR.x) < 1.9 && Math.abs(q.z - BAR.z) < 0.8) || (Math.abs(w.x - CAFE.x) < 3.3 && w.z < CAFE.z + 2.6 && w.z > CAFE.z - 2)) return to(BAR.x, BAR.z + 1.05, bar);
    if ([0.4, 1.6].some((h) => on(h, SHIP, 2.1))) return to(PIER.x, PIER.z2 - 1.3, openBoat);
    return false;
  }
  const TG = new Map();   // подписи у мест: фонтан, кораблик, кофейня
  function townLabels(box) {
    const on = new Set(), put = (k, html, x, y, z, cls) => {
      on.add(k); let el = TG.get(k); if (!el) { el = document.createElement("div"); box.appendChild(el); TG.set(k, el); }
      const c = "fl-tag " + (cls || ""); if (el._h !== html || el.className !== c) { el.innerHTML = html; el._h = html; el.className = c; el._w = el.offsetWidth; }
      const p = toScreen(x, y, z); el.style.transform = `translate(${inX(p.x, p.y, el._w, 100)}px, ${p.y}px) translate(-50%, -100%)`; el.style.opacity = p.y < TOPY ? "0" : "1";
    };
    for (const [id, o] of GU) {
      const g = o.g;
      if (o.st === "wait" || o.st === "walk") put("g" + id, `${cupIcon(g.r, 24, g.q)}${g.r ? `<b>${icon(g.r, 18)}×${CUP_FL}</b>` : ""}${g.st === 1 ? "<em>✓</em>" : ""}`, o.pos.x, CAST[o.h].H + 0.42, o.pos.z, "cup" + (g.st === 1 ? " ok" : ""));
      if (o.bub) { if (now() > o.bubTo) { o.bub.remove(); o.bub = null; } else { const q = toScreen(o.pos.x, CAST[o.h].H + 1.05, o.pos.z); o.bub.style.transform = `translate(${inX(q.x, q.y, o.bubW, 130)}px, ${q.y}px) translate(-50%, -100%)`; } }
    }
    if (K.x > 15 && !tour) {
      const n = (x, z, r) => Math.hypot(K.x - x, K.z - z) < r;
      if (n(FNT.x, FNT.z, 5.2)) put("f", `<b>${fmt(exPrice(exDay().n))}</b> ${COIN} ➜ <b>${EX_LK}</b> ❤️`, FNT.x, 3.1, FNT.z);
      if (Q.boat && n(PIER.x, PIER.z2, 9)) { const b = Q.boat; if (boatHere()) put("s", b.need.map(([t, k]) => `${icon(t, 18)}<b>${b.got[t] || 0}/${k}</b>`).join(" "), SHIP.x - 0.3, 3.1, SHIP.z); else if (!TW.ship || !TW.ship.go) put("s", `⛵ вернётся через <b>${dur((b.back - now()) / 1000)}</b>`, SHIP.x - 0.6, 0.9, SHIP.z); }
      if (!QD.seats && n(BAR.x, BAR.z, 7)) put("c", `☕ Открыть: <b>${TU[0].coins}</b> ${COIN}`, BAR.x, 1.0, BAR.z + 0.4, "go");
    }
    for (const [k, el] of TG) if (!on.has(k)) { el.remove(); TG.delete(k); }
  }
  // облёт набережной: камера проплывает мимо моста, фонтана, кофейни и кораблика; касание — закончить
  const TOUR = [[8, -1.6, ""], [16, -1.6, "Новый мост ведёт на набережную 🌊"], [27, -3.8, "Фонтан: брось монетки — получишь лайки 💖"], [29.6, -8.4, "Кофейня: вари кофе гостям ☕"], [36, 2.2, "Кораблик увозит большие заказы ⛵"], [25, -3.6, "А это кот Бутон. Погладь его! 🐾"]];
  function startTour() { tour = { t: 0, i: -1 }; joy = null; target = null; route = []; $("flAct").hidden = true; actNow = ""; for (const id of ["flSay"]) $(id).hidden = true; scr.classList.add("tour"); }
  function tourAt(dt) {
    tour.t += dt; let i = 0, s = 0.8; while (tour.t >= s && ++i < TOUR.length) s += 2.4;
    if (i >= TOUR.length) { endTour(); return null; }
    if (i !== tour.i) { tour.i = i; if (TOUR[i][2]) say(TOUR[i][2], 2350); }
    return { x: TOUR[i][0], z: TOUR[i][1] };
  }
  function endTour() { tour = null; scr.classList.remove("tour"); if (K.x < 15) { guide = { x: BRIDGE.x2 + 1, z: ENTRY.z, cb: () => say("Добро пожаловать на набережную! Начни с кофейни или загляни к фонтану ✨", 4200) }; setTimeout(() => { if (isOpen && guide) say("Иди по стрелке: мост справа от лавки 🌊", 3600); }, 500); } }

  // ---------------- то, что меняется с покупками ----------------
  const PM = {};   // грядки: группа с цветами и блёсткой
  function rebuildDyn() {
    if (!dyn) return;
    const keepG = new Set(Object.values(FG)), keepM = new Set(Object.values(M));
    for (const o of [...dyn.children]) {
      dyn.remove(o);
      o.traverse((m) => {
        if (m.geometry && !keepG.has(m.geometry)) m.geometry.dispose();
        if (m.material && !keepM.has(m.material)) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); }
      });
    }
    COLL = COLL.filter((c) => c.static); NAV.dirty = true;
    for (const k in PM) delete PM[k];
    dynGlow = [];
    const L = [];
    buildShop(L, D.shop);
    buildTable(L, (D.has.wrap1 ? 1 : 0) + (D.has.wrap2 ? 1 : 0) + (D.has.wrap3 ? 1 : 0));
    buildCart(L);
    buildWell(L, (D.has.well1 ? 1 : 0) + (D.has.well2 ? 1 : 0) + (D.has.well3 ? 1 : 0));
    buildHives(L, (D.has.bee1 ? 1 : 0) + (D.has.bee2 ? 1 : 0) + (D.has.bee3 ? 1 : 0));
    for (const k of ["g1", "g2", "g3"]) buildGreenhouse(k, L, !!D.has[ZONES[k].up], !!D.has.lamp);
    buildTownDyn();
    // заборчики у полянок (вход со стороны лавки)
    for (const k of ["m1", "m2", "m3"]) {
      const Z = ZONES[k], open = k === "m1" || D.has[ZONES[k].up];
      if (!open) continue;
      const x1 = Z.x - 2.5, x2 = Z.x + 2.5, z1 = Z.z - 1.75, z2 = Z.z + 1.75;
      fence(L, x1, z1, x2, z1); fence(L, x1, z1, x1, z2); fence(L, x2, z1, x2, z2);
      fence(L, x1, z2, x2, z2, 0.5);
      COLL.push([x1 - 0.05, z1 - 0.1, x2 + 0.05, z1 + 0.1]); COLL.push([x1 - 0.1, z1, x1 + 0.1, z2]); COLL.push([x2 - 0.1, z1, x2 + 0.1, z2]);
      COLL.push([x1, z2 - 0.1, Z.x - 0.75, z2 + 0.1]); COLL.push([Z.x + 0.75, z2 - 0.1, x2, z2 + 0.1]);
    }
    for (const id in PLOTS) {
      const p = PLOTS[id], Z = ZONES[p.zone], zoneOpen = !Z.up || D.has[Z.up];
      if (!zoneOpen) continue;
      const own = D.plots.includes(id);
      plotBase(L, p, !own);
      if (!own) continue;
      const g = new T.Group(); g.position.set(p.x, 0.14, p.z); dyn.add(g);
      const sp = new T.Sprite(M.spark); sp.scale.setScalar(0.7); sp.position.set(0, 1.3, 0); sp.visible = false; g.add(sp);
      const dr = new T.Sprite(M.drop); dr.scale.setScalar(0.42); dr.position.set(0, 1.0, 0); dr.visible = false; g.add(dr);
      PM[id] = { g, k: "", t: 0, f: [], sp, dr, bob: Math.random() * 6 };
    }
    // таблички «купи в Стройке» на закрытых местах
    for (const k in ZONES) {
      const Z = ZONES[k]; if (!Z.up || D.has[Z.up]) continue;
      dyn.add(signPost(Z.x, Z.z + (Z.gh ? 2.3 : 0.4), [[Z.name, 74], ["🔒 откроется в «Стройке»", 50]], 2.7));
    }
    const m = mesh(merge(L)); dyn.add(m);
    if (dynGlow.length) dyn.add(mesh(merge(dynGlow), M.glow));
    // пчёлы
    BEES.length = 0;
    const bees = (D.has.bee1 ? 2 : 0) + (D.has.bee2 ? 2 : 0) + (D.has.bee3 ? 2 : 0);
    for (let i = 0; i < bees; i++) {
      const b = mesh(merge([part(sph(0.07, 5, 3), "#FFD34D", [0, 0, 0], 0, [1.3, 1, 1]), part(sph(0.05, 4, 3), "#FFFFFF", [0, 0.06, 0], 0, [0.6, 0.3, 1.2])]));
      b.userData = { a: i * 2.1, cx: i % 2 ? ZONES.m2.x : HIVES.x, cz: i % 2 ? ZONES.m2.z : HIVES.z, r: 1.2 + (i % 3) * 0.5 };
      dyn.add(b); BEES.push(b);
    }
    for (const id in PM) updatePlot(id, true);
    freeK();
  }
  function updatePlot(id, force) {
    const P = PM[id]; if (!P) return;
    const s = plotState(id);
    const stage = s.k === "empty" ? "e" : s.k === "ready" ? "r" + s.t : s.p < 0.34 ? "s" : "b" + s.t;
    P.sp.visible = s.k === "ready"; P.dr.visible = thirsty(id);
    if (!force && stage === P.k) {   // растёт: чуть подрастить
      if (s.k === "grow") { const sc = stage === "s" ? 1.0 + (s.p / 0.34) * 0.8 : 1.0 + (s.p - 0.34) * 0.5; for (const m of P.f) m.scale.setScalar(sc); }
      return;
    }
    P.k = stage;
    for (const m of P.f) P.g.remove(m);
    P.f = [];
    if (s.k === "empty") return;
    const base = stage === "s" ? FG.sprout : stage[0] === "b" ? FG["b" + s.t] : FG[s.t];
    const m = new T.Mesh(clusterGeo(stage, base), s.k === "ready" && s.t === 10 ? M.glow : M.fl);
    m.scale.setScalar(s.k === "ready" ? 1.35 : 1); P.g.add(m); P.f.push(m);
    if (s.k === "grow") updatePlot(id);
  }
  // пять цветов на грядке — одной сеткой (по сетке на сорт и стадию)
  const CLUSTER = [[-0.3, 0.25, 1.0, 0.3], [0.31, 0.23, 0.92, 1.9], [-0.29, -0.26, 0.95, 4.1], [0.3, -0.24, 1.05, 2.7], [0, 0, 1.12, 5.3]];
  function clusterGeo(key, base) {
    if (!FG["c" + key]) FG["c" + key] = merge(CLUSTER.map(([x, z, sc, r]) => place(base.clone(), x, z, sc, r)));
    return FG["c" + key];
  }

  // ---------------- бумажные фигурки ----------------
  let klava = null, kFront = null, kBack = null, kKey = "", kShadow = null, bouquet = null;
  const KH = 2.15, KW = KH * 1004 / 3110;   // картинка Клавы в полный рост: 1004 × 3110 (body.js)
  const BROAD = 2600 / 1004;   // образ со шлейфом или накидкой шире кадра: картинка во столько раз шире, середина та же (с 30.12)
  const imgCache = {};
  async function dataUrl(src) {
    if (imgCache[src]) return imgCache[src];
    const r = await fetch(src); const b = await r.blob();
    imgCache[src] = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); });
    return imgCache[src];
  }
  async function inlineImages(svg) {
    const srcs = [...new Set([...svg.matchAll(/href="((?!data:|blob:|https?:|#)[^"]+\.(?:webp|png|jpe?g))"/g)].map((m) => m[1]))];   // все картинки: и assets/, и листы «Сияния» рядом с index.html
    for (const s of srcs) { try { const d = await dataUrl(s + "?v=" + VER); svg = svg.split(`href="${s}"`).join(`href="${d}"`); } catch (e) { } }
    return svg;
  }
  // бумажная фигурка: непрозрачная, с мягким краем (alpha to coverage) — не путается с прозрачным стеклом теплиц
  const paperMat = (map) => new T.MeshBasicMaterial({ map, alphaTest: 0.5, alphaToCoverage: true, side: T.DoubleSide });
  async function svgCanvas(svg, w, h) {
    svg = (await inlineImages(svg)).replace(/^<svg /, `<svg width="${w}" height="${h}" `);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      await new Promise((ok, bad) => { img.onload = ok; img.onerror = () => bad(new Error("svg")); img.src = url; });
      // Safari рисует картинки внутри SVG не сразу после onload — даём ему расшифровать и чуть подождать
      try { if (img.decode) await img.decode(); } catch (e) { }
      await new Promise((ok) => setTimeout(ok, 60));
      const c = canvas(w, h); c.getContext("2d").drawImage(img, 0, 0, w, h); return c;
    } finally { URL.revokeObjectURL(url); }
  }
  // форма цветочницы: белая рубашка, голубые джинсы-мом, белые кеды, мятный ободок и фартук
  const UNIFORM = { top: { kind: "shirt", slot: "top", c: "#FFFFFF" }, bottom: { kind: "mom_jeans", slot: "bottom", c: "#9DBBE6" }, shoes: { kind: "kedy", slot: "shoes", c: "#FFFFFF" }, head: { kind: "headband", slot: "head", c: "#86C79B" } };
  function apron(back) {
    const P = (d, f, s, w, x) => `<path d="${d}" fill="${f}" stroke="${s || OL}" stroke-width="${w == null ? 9 : w}" stroke-linejoin="round" stroke-linecap="round" ${x || ""}/>`;
    const C = (x, y, r, f, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${OL}" stroke-width="${w || 7}"/>`;
    const A = "#A9DDB9", AD = "#86C79B", AL = "#DDF5E4";
    const daisy = (x, y, r) => { let g = ""; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, px = (x + Math.cos(a) * r * 0.62).toFixed(1), py = (y + Math.sin(a) * r * 0.62).toFixed(1); g += `<ellipse cx="${px}" cy="${py}" rx="${(r * 0.42).toFixed(1)}" ry="${(r * 0.2).toFixed(1)}" transform="rotate(${(a * 180 / Math.PI).toFixed(1)} ${px} ${py})" fill="#FFFFFF" stroke="${OL}" stroke-width="4"/>`; } return g + C(x, y, r * 0.3, "#FFD34D", 4); };
    // по фигуре body.js: шея ≈850, талия 1252, бёдра 1452, подол фартука — середина бедра
    if (back) {
      let g = P("M 256,1232 L 528,1232 L 528,1278 L 256,1278 Z", AD, OL, 8);
      g += P("M 392,1255 C 330,1191 290,1211 300,1257 C 306,1295 350,1293 392,1255 Z", A) + P("M 392,1255 C 454,1191 494,1211 484,1257 C 478,1295 434,1293 392,1255 Z", A);
      g += P("M 384,1263 L 354,1349 L 374,1343 L 386,1363 Z", A) + P("M 400,1263 L 430,1349 L 410,1343 L 398,1363 Z", A) + C(392, 1255, 16, AD);
      return g;
    }
    let g = "";
    for (const [a, b] of [[[326, 1004], [338, 856]], [[458, 1004], [446, 856]]]) g += P(`M ${a[0]},${a[1]} L ${b[0]},${b[1]}`, "none", OL, 24) + P(`M ${a[0]},${a[1]} L ${b[0]},${b[1]}`, "none", A, 12);
    g += P("M 312,1000 Q 392,986 472,1000 L 480,1236 L 304,1236 Z", A);
    g += P("M 258,1278 L 526,1278 Q 556,1330 566,1452 L 584,1860 Q 586,1904 540,1906 L 244,1906 Q 198,1904 200,1860 L 218,1452 Q 228,1330 258,1278 Z", A);
    g += P("M 256,1232 L 528,1232 L 530,1280 L 254,1280 Z", AD, OL, 8);
    g += P("M 256,1256 L 222,1270 M 528,1256 L 562,1270", "none", OL, 20) + P("M 256,1256 L 222,1270 M 528,1256 L 562,1270", "none", AD, 10);
    for (const x of [278, 506]) g += P(`M ${x},1310 Q ${x + (x < 392 ? -12 : 12)},1600 ${x + (x < 392 ? -20 : 20)},1880`, "none", AD, 7);
    g += P("M 300,1460 L 484,1460 L 480,1610 Q 478,1638 450,1640 L 334,1640 Q 306,1638 304,1610 Z", AL, OL, 8);
    g += P("M 318,1480 L 466,1480", "none", AD, 5, 'stroke-dasharray="12 12"');
    g += daisy(392, 1560, 44) + daisy(350, 1090, 26) + P("M 380,1084 q 30,-26 60,0", "none", AD, 6);
    g += P("M 330,1022 Q 392,1012 454,1022", "none", "#FFFFFF", 8, 'opacity="0.55"');
    return g;
  }
  function klavaOpts() {
    const o = { full: true, view: "-110 -190 1004 3110", mood: "normal", aura: 0 };
    if (F.look !== "own") Object.assign(o, { wear: UNIFORM, head: null, overBody: apron(false), overBack: apron(true) });
    return api.opts(o);
  }
  async function makeKlava() {
    if (!klava) {
      klava = new T.Group(); scene.add(klava);
      const geo = new T.PlaneGeometry(KW, KH); geo.translate(0, KH / 2, 0);
      const mat = paperMat(null);
      const pl = new T.Mesh(geo, mat); pl.rotation.x = -0.32; pl.name = "paper"; klava.add(pl);
      const gw = new T.PlaneGeometry(KW * BROAD, KH); gw.translate(0, KH / 2, 0); pl.userData.geo = [geo, gw];
      kShadow = addShadow(scene, 0, 0, 0.55); kShadow.scale.set(1, 0.6, 1);
      bouquet = new T.Mesh(new T.PlaneGeometry(0.62, 0.78), paperMat(null));
      bouquet.geometry.translate(0, 0.39, 0); bouquet.position.set(0.32, 0.8, 0.12); bouquet.rotation.x = -0.32; bouquet.visible = false; klava.add(bouquet);
      klava.position.set(SPAWN.x, 0, SPAWN.z);
    }
    const o = klavaOpts(); if (o.wear) { o.wear = Object.assign({}, o.wear); delete o.wear.wings; delete o.wear.pet; }
    const dr = (o.wear || {}).dress, wide = !!(dr && dr.key24 && (dr.royal || dr.broad)), tw = wide ? 1326 : 512;
    if (wide) o.view = "-908 -190 2600 3110";
    const key = JSON.stringify(o);
    if (key === kKey) return;
    kKey = key;
    const A = window.KlavaArt;
    const [cf, cb] = await Promise.all([svgCanvas(A.klavaSVG(o), tw, 1586), svgCanvas(A.klavaBackSVG(o), tw, 1586)]);
    if (kFront) kFront.dispose(); if (kBack) kBack.dispose();
    kFront = tex(cf); kBack = tex(cb);
    const pl = klava.getObjectByName("paper"); pl.geometry = pl.userData.geo[wide ? 1 : 0]; pl.material.map = facing.back ? kBack : kFront; pl.material.needsUpdate = true;
  }
  function lookChanged() { if (built) makeKlava().catch((e) => console.warn("klava tex", e)); }
  // букет в руках: бумажный кулёк с цветами нужного сорта
  const bqCache = {};
  function bouquetTex(t, m) {
    const key = [t].concat((m || []).map((y) => y[0])).join("+");
    if (bqCache[key]) return bqCache[key];
    const c = canvas(256, 320), x = c.getContext("2d"), mix = key.split("+").map((y) => FL[y - 1]);
    x.lineJoin = "round"; x.lineWidth = 6; x.strokeStyle = OL;
    const heads = [[128, 92], [84, 108], [172, 108], [106, 66], [152, 66], [128, 130]];
    for (const [hx, hy] of heads) {
      x.fillStyle = "#5DBB63"; x.beginPath(); x.ellipse(hx - 14, hy + 26, 10, 22, -0.6, 0, Math.PI * 2); x.fill(); x.stroke();
    }
    heads.forEach(([hx, hy], i) => { const f = mix[i % 2 ? 1 + ((i >> 1) % Math.max(1, mix.length - 1)) : 0] || mix[0]; x.fillStyle = f.c; x.beginPath(); x.arc(hx, hy, 30, 0, Math.PI * 2); x.fill(); x.stroke(); x.fillStyle = f.m; x.beginPath(); x.arc(hx, hy, 11, 0, Math.PI * 2); x.fill(); });
    x.fillStyle = D && D.has.wrap1 ? "#E8C9A0" : "#FFE3EE"; x.beginPath(); x.moveTo(40, 130); x.lineTo(216, 130); x.lineTo(140, 308); x.lineTo(116, 308); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = "rgba(46,37,48,0.25)"; x.lineWidth = 4; x.beginPath(); x.moveTo(90, 140); x.lineTo(124, 290); x.moveTo(166, 140); x.lineTo(132, 290); x.stroke();
    x.fillStyle = "#FF5FA2"; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.ellipse(108, 214, 22, 13, -0.4, 0, Math.PI * 2); x.fill(); x.stroke(); x.beginPath(); x.ellipse(148, 214, 22, 13, 0.4, 0, Math.PI * 2); x.fill(); x.stroke();
    x.beginPath(); x.arc(128, 216, 9, 0, Math.PI * 2); x.fill(); x.stroke();
    return (bqCache[key] = tex(c));
  }
  // клиенты
  const heroTex = {};
  async function loadHeroes() {
    const ld = new T.TextureLoader();
    await Promise.all(HEROES.map((h) => new Promise((ok) => {
      ld.load(h.img + "?v=" + VER, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; heroTex[h.id] = t; ok(); }, undefined, () => ok());
    })).concat(FOLK.map(async (h) => {
      try { heroTex[h.id] = tex(await svgCanvas(folkSVG(Object.assign({ id: h.id }, h.look)), 288, Math.round(288 * h.h / h.w))); } catch (e) { console.warn("folk", h.id, e); }
    })));
  }
  const CL = new Map();
  let lastTalk = 0;   // id → { o (Group), data, pos, tgt, st, flip, t0 }
  function clientMesh(h) {
    const H = CAST[h], g = new T.Group(), w = H.H * H.w / H.h;
    const geo = new T.PlaneGeometry(w, H.H); geo.translate(0, H.H / 2, 0);
    const pl = new T.Mesh(geo, paperMat(heroTex[H.id] || null)); if (!heroTex[H.id]) pl.material.color.set(0xFFC4DD);
    pl.rotation.x = -0.32; pl.name = "paper"; g.add(pl);
    const sh = addShadow(g, 0, 0, 0.5); sh.scale.set(1, 0.6, 1);
    if (H.id === "zhora") pl.position.y = 0.05;
    scene.add(g); return g;
  }
  // разложить клиентов по местам в очереди: видны до 5 (каждый герой — один раз), остальные ждут «за углом»
  function syncClients(snap) {
    const vis = new Set(), slot = {};
    let k = 0;
    for (const c of F.cl) { if (vis.has(c.h) || k >= 5) continue; vis.add(c.h); slot[c.id] = k++; }
    for (const [id, o] of CL) if (!(id in slot) && o.st !== "leave") dropClient(id, o);
    for (const c of F.cl) {
      if (!(c.id in slot)) continue;
      const q = QUEUE[slot[c.id]];
      let o = CL.get(c.id);
      if (!o) {
        const from = comeFrom();
        o = { o: clientMesh(c.h), c, pos: snap ? { x: q.x, z: q.z } : from.pos, way: snap ? [] : from.way, st: "walk", flip: -1, said: !!snap };
        o.o.position.set(o.pos.x, 0, o.pos.z); CL.set(c.id, o);
      }
      o.c = c; o.tgt = q; o.slot = slot[c.id]; if (o.st !== "leave") o.st = "walk";
    }
  }
  function dropClient(id, o) {
    scene.remove(o.o); CL.delete(id);
    if (o.bub) { o.bub.remove(); o.bub = null; }
    o.o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material !== M.shadow) m.material.dispose(); });
  }
  function clientLeave(id) {
    const o = CL.get(id); if (!o) return;
    // Клава на своём острове — уходят по мосту и пропадают из виду; Клава на набережной — идут домой
    const far = K.x < 11; o.st = "leave"; o.way = [{ x: ENTRY.x, z: ENTRY.z }]; o.tgt = { x: BRIDGE.x2, z: ENTRY.z };
    if (!far) { const d = DOORS[id % DOORS.length]; o.way.push({ x: BRIDGE.x2 + 0.6, z: ENTRY.z }, { x: 21.6, z: -4.6 }); o.tgt = d; }
  }
  function comeFrom() {
    if (K.x < 11) return { pos: { x: BRIDGE.x2, z: ENTRY.z }, way: [{ x: ENTRY.x, z: ENTRY.z }] };
    const d = DOORS[0]; return { pos: { x: d.x, z: d.z }, way: [{ x: 21.6, z: -4.6 }, { x: BRIDGE.x2 + 0.6, z: ENTRY.z }, { x: ENTRY.x, z: ENTRY.z }] };
  }
  // шаг бумажной фигурки к цели через промежуточные точки; true — пришла
  function stepTo(o, dt, t, id, sp) {
    const g = o.way && o.way.length ? o.way[0] : o.tgt, dx = g.x - o.pos.x, dz = g.z - o.pos.z, d = Math.hypot(dx, dz), pl = o.o.getObjectByName("paper");
    if (d > 0.05) {
      const s = Math.min(d, dt * sp); o.pos.x += (dx / d) * s; o.pos.z += (dz / d) * s;
      if (Math.abs(dx) > 0.1) o.flip = dx > 0 ? 1 : -1;
      pl.position.y = Math.abs(Math.sin(t * 10 + id)) * 0.09; return false;
    }
    if (o.way && o.way.length) { o.way.shift(); return false; }
    pl.position.y = 0; return true;
  }

  // ---------------- управление ----------------
  const K = { x: SPAWN.x, z: SPAWN.z, vx: 0, vz: 0 };
  const facing = { back: false, flip: 1, sx: 1 };
  let joy = null, target = null, onArrive = null, busyUntil = 0, zoom = 0, camPos = null;
  function bindInput() {
    cv.addEventListener("pointerdown", (e) => {
      if (tour) { endTour(); return; }
      if (joy) return;
      try { cv.setPointerCapture(e.pointerId); } catch (er) { }
      joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), moved: false };
    });
    cv.addEventListener("pointermove", (e) => {
      if (!joy || e.pointerId !== joy.id) return;
      joy.x = e.clientX; joy.y = e.clientY;
      if (!joy.moved && Math.hypot(joy.x - joy.x0, joy.y - joy.y0) > 12) {
        joy.moved = true; target = null; route = []; onArrive = null;
        const j = $("flJoy"); j.hidden = false; j.style.left = joy.x0 + "px"; j.style.top = joy.y0 + "px";
      }
      if (joy.moved) {
        const dx = joy.x - joy.x0, dy = joy.y - joy.y0, d = Math.hypot(dx, dy), m = Math.min(d, 46);
        $("flJoy").firstChild.style.transform = `translate(${(dx / (d || 1)) * m}px, ${(dy / (d || 1)) * m}px)`;
      }
    });
    const up = (e) => {
      if (!joy || e.pointerId !== joy.id) return;
      const tap = !joy.moved && performance.now() - joy.t0 < 450;
      const x = joy.x, y = joy.y;
      joy = null; $("flJoy").hidden = true;
      if (tap) tapAt(x, y);
    };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  }
  const rc = { r: null, v: null, plane: null, hit: null };
  function tapAt(px, py) {
    if (brew) return brewTap();
    if (!rc.r) { rc.r = new T.Raycaster(); rc.v = new T.Vector2(); rc.plane = new T.Plane(new T.Vector3(0, 1, 0), 0); rc.hit = new T.Vector3(); }
    rc.v.set((px / VW) * 2 - 1, -(py / VH) * 2 + 1);
    rc.r.setFromCamera(rc.v, cam);
    // сначала — клиенты (по бумажной фигурке)
    const pls = []; for (const [map, guest] of [[CL, 0], [GU, 1]]) for (const [id, o] of map) if (o.st !== "leave") { const p = o.o.getObjectByName("paper"); p.userData.cid = id; p.userData.guest = guest; pls.push(p); }
    const hit = rc.r.intersectObjects(pls, false)[0];
    if (hit) {
      const id = hit.object.userData.cid;
      if (hit.object.userData.guest) { const o = GU.get(id); goTo(o.pos.x, o.pos.z + 1.6, () => tapGuest(id)); return; }
      const o = CL.get(id); goTo(o.pos.x - 0.9, o.pos.z + 0.5, () => tapClient(id)); return;
    }
    if (!rc.r.ray.intersectPlane(rc.plane, rc.hit)) return;
    const X = rc.hit.x, Z = rc.hit.z;
    if (Math.hypot(X - CART.x, Z - CART.z) < 1.2) { goTo(CART.x + 0.4, CART.z + 1.1, () => openSeeds()); return; }
    if (Math.hypot(X - TABLE.x, Z - TABLE.z) < 1.2) { goTo(TABLE.x + 0.2, TABLE.z + 0.95, () => atTable(true)); return; }
    const at = (h) => { rc.plane.constant = -h; const ok = rc.r.ray.intersectPlane(rc.plane, rc.hit); rc.plane.constant = 0; return ok ? { x: rc.hit.x, z: rc.hit.z } : { x: 999, z: 999 }; };   // куда попал палец на высоте h
    if (tapTown(X, Z, at)) return;
    goTo(X, Z, null);
  }
  // путь по острову: A* по сетке 0,4 м в обход заборов, домов и деревьев, потом выпрямляем, где видно насквозь
  const NAV = { s: 0.4, x0: -13.2, z0: -26.8, w: 138, h: 84, g: null, dirty: true };
  let route = [];
  function hits(x, z, r) {
    if (blocked(x, z)) return true;
    for (const c of COLL) {
      if (c.length === 3) { if (Math.hypot(x - c[0], z - c[1]) < c[2] + r) return true; }
      else if (x > c[0] - r && x < c[2] + r && z > c[1] - r && z < c[3] + r) return true;
    }
    return false;
  }
  function navBuild() {
    NAV.g = new Uint8Array(NAV.w * NAV.h);
    for (let j = 0; j < NAV.h; j++) for (let i = 0; i < NAV.w; i++) NAV.g[j * NAV.w + i] = hits(NAV.x0 + (i + 0.5) * NAV.s, NAV.z0 + (j + 0.5) * NAV.s, 0.34) ? 1 : 0;
    NAV.dirty = false;
    // закуток, куда от лавки не дойти (щель между домом и забором), — тоже стена: туда не водим, а оттуда выводим (freeK)
    const W = NAV.w, seen = new Uint8Array(W * NAV.h), [si, sj] = cellOf(SPAWN.x, SPAWN.z), q = [sj * W + si];
    if (!free(si, sj)) return;
    seen[q[0]] = 1;
    while (q.length) {
      const c = q.pop(), i = c % W, j = (c / W) | 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (j + dj) * W + i + di; if (free(i + di, j + dj) && !seen[n]) { seen[n] = 1; q.push(n); } }
    }
    for (let k = 0; k < NAV.g.length; k++) if (!seen[k]) NAV.g[k] = 1;
  }
  // дойдёт ли сама: пробуем пройти от точки к точке так же, как ходит Клава
  function walks(x0, z0, p) {
    const q = { x: x0, z: z0 };
    for (let k = Math.hypot(p.x - x0, p.z - z0) / 0.12 + 7; k > 0; k--) {   // протискиваться дольше — всё равно что застрять
      const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz), s = Math.min(0.12, d);
      if (d < 0.2) return true;
      q.x += (dx / d) * s; q.z += (dz / d) * s; collide(q);
    }
    return false;
  }
  // Клава в стене: на её месте выросла постройка — открыла кофейню, стоя у двери, и между домом и стойкой не выйти.
  // Стоит не в самой стене и может дойти до свободного места рядом — выйдет сама; иначе ставим на ближайшее свободное
  function freeK() {
    if (NAV.dirty || !NAV.g) navBuild();
    for (let k = 0; k < 12; k++) collide(K);   // куда её вытолкнут стены
    const [i, j] = cellOf(K.x, K.z);
    if (!hits(K.x, K.z, 0.12) && nearestFree(i, j, (a, b) => walks(K.x, K.z, cellPt(b * NAV.w + a)), 0, 4)) return false;
    const n = nearestFree(i, j), p = n ? cellPt(n[1] * NAV.w + n[0]) : SPAWN;
    K.x = p.x; K.z = p.z; target = null; route = []; onArrive = null;
    return true;
  }
  function unstick() {   // вывести из ловушки; если куда-то шла — идёт дальше
    const g = route.length ? route[route.length - 1] : target, cb = onArrive;
    if (!freeK()) return false;
    if (g) goTo(g.x, g.z, cb);
    return true;
  }
  const cellOf = (x, z) => [Math.floor((x - NAV.x0) / NAV.s), Math.floor((z - NAV.z0) / NAV.s)];
  const free = (i, j) => i >= 0 && j >= 0 && i < NAV.w && j < NAV.h && !NAV.g[j * NAV.w + i];
  const cellPt = (c) => ({ x: NAV.x0 + ((c % NAV.w) + 0.5) * NAV.s, z: NAV.z0 + (((c / NAV.w) | 0) + 0.5) * NAV.s });
  function nearestFree(i, j, ok, from = 1, to = 14) {   // ok — своё условие для клетки
    for (let r = from; r <= to; r++) {
      let best = null, bd = 1e9;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !free(i + di, j + dj) || (ok && !ok(i + di, j + dj))) continue;
        const d = di * di + dj * dj; if (d < bd) { bd = d; best = [i + di, j + dj]; }
      }
      if (best) return best;
    }
    return null;
  }
  // прямая видимость — по настоящим препятствиям рядом с отрезком, а не по клеткам (иначе путь срезает углы)
  function sight(a, b) {
    const R = 0.33, x1 = Math.min(a.x, b.x) - 0.5, x2 = Math.max(a.x, b.x) + 0.5, z1 = Math.min(a.z, b.z) - 0.5, z2 = Math.max(a.z, b.z) + 0.5;
    const near = COLL.filter((c) => (c.length === 3 ? c[0] + c[2] > x1 && c[0] - c[2] < x2 && c[1] + c[2] > z1 && c[1] - c[2] < z2 : c[2] > x1 && c[0] < x2 && c[3] > z1 && c[1] < z2));
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1);
    for (let k = 1; k < n; k++) {
      const t = k / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t;
      if (blocked(x, z)) return false;
      for (const c of near) if (c.length === 3 ? Math.hypot(x - c[0], z - c[1]) < c[2] + R : x > c[0] - R && x < c[2] + R && z > c[1] - R && z < c[3] + R) return false;
    }
    return true;
  }
  function findPath(x0, z0, x1, z1) {
    if (NAV.dirty || !NAV.g) navBuild();
    const W = NAV.w, N = W * NAV.h;
    let [si, sj] = cellOf(x0, z0), [ti, tj] = cellOf(x1, z1), exact = true;
    if (!free(si, sj)) { const n = nearestFree(si, sj, (a, b) => walks(x0, z0, cellPt(b * W + a)), 1, 4) || nearestFree(si, sj); if (n) [si, sj] = n; }   // сначала — на своей стороне стены
    if (!free(ti, tj)) { const n = nearestFree(ti, tj); if (!n) return null; [ti, tj] = n; exact = false; }
    const start = sj * W + si, goal = tj * W + ti;
    const gS = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N), heap = [];
    const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top[1]; };
    const h = (c) => { const dx = Math.abs((c % W) - ti), dz = Math.abs(((c / W) | 0) - tj); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    gS[start] = 0; push(h(start), start);
    while (heap.length) {
      const cur = pop();
      if (cur === goal) break;
      if (closed[cur]) continue; closed[cur] = 1;
      const ci = cur % W, cj = (cur / W) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if ((!di && !dj) || !free(ci + di, cj + dj)) continue;
        if (di && dj && (!free(ci + di, cj) || !free(ci, cj + dj))) continue;   // углы не срезаем
        const n = (cj + dj) * W + ci + di, g = gS[cur] + (di && dj ? 1.414 : 1);
        if (g < gS[n]) { gS[n] = g; from[n] = cur; push(g + h(n), n); }
      }
    }
    if (goal !== start && from[goal] < 0) return null;
    const pts = [], own = cellOf(x0, z0);
    for (let c = goal; c !== start && c !== -1; c = from[c]) pts.push(cellPt(c));
    pts.reverse();
    if (own[0] !== si || own[1] !== sj) pts.unshift(cellPt(start));   // стоит вплотную к стене — сначала на свободную клетку рядом
    if (exact) { if (pts.length) pts[pts.length - 1] = { x: x1, z: z1 }; else pts.push({ x: x1, z: z1 }); }
    // выпрямить: от каждой точки — к самой дальней, до которой видно
    const out = []; let a = { x: x0, z: z0 }, k = 0;
    while (k < pts.length) {
      let far = k;
      for (let m = pts.length - 1; m > k; m--) if (sight(a, pts[m])) { far = m; break; }
      out.push(pts[far]); a = pts[far]; k = far + 1;
    }
    return out;
  }
  function goTo(x, z, cb) {
    const p = findPath(K.x, K.z, x, z);
    route = p && p.length ? p : [{ x, z }];
    target = route.shift(); onArrive = cb;
  }
  function tapClient(id) {
    const c = F.cl.find((x) => x.id === id); if (!c) return;
    if (F.carry && F.carry.cid === id) return deliver(id);
    openClient(id);
  }
  // что клиент хочет, чего не хватает и что с этим сделать: собрать, предложить другие цветы или проводить
  function openClient(id) {
    const c = F.cl.find((x) => x.id === id); if (!c) return;
    const H = CAST[c.h], ok = hasAll(c), inv = freeInv(c), other = Object.keys(inv).some((t) => +t !== c.t && inv[t] >= 3);
    let h = `<div class="fl-h">${H.name}: «Мне букет!»</div><div class="fl-list">`;
    for (const [t, n] of parts(c)) {
      const have = F.inv[t] || 0, g = Object.values(F.plots).filter((p) => p.t === t).map((p) => p.s + p.d - now()), left = g.length ? Math.max(0, Math.min(...g)) / 1000 : -1;
      h += `<div class="fl-row">${icon(t, 40)}<div class="fl-rt"><b>${FL[t - 1].name} × ${n}</b><small>в сумке ${have}${have >= n ? " — хватает ✓" : left > 0 ? ` · на грядке через ${dur(left)}` : left === 0 ? " · уже выросли, собери!" : " · не посажены"}</small></div></div>`;
    }
    h += `</div><div class="fl-coins">Заплатит ${fmt(pay(c))} ${COIN}${c.m ? "<small>&nbsp;сборный букет: +15%</small>" : ""}</div><div class="fl-btns">`;
    if (ok) h += F.carry ? `<div class="fl-sub">Цветов хватает. Сначала отдай букет, который в руках</div>` : `<button class="btn big" data-f="cmake" data-id="${id}">💐 Собрать букет</button>`;
    if (!ok && other) h += `<button class="btn big" data-f="coffer" data-id="${id}">🔄 Предложить то, что есть</button>`;
    h += `<button class="btn mini" data-f="cbye" data-id="${id}">👋 Извиниться и проводить</button></div><button class="btn link" data-f="ovclose">Закрыть</button>`;
    ov(h);
  }
  function offerClient(id) {
    const c = F.cl.find((x) => x.id === id), o = CL.get(id); closeOv(); if (!c) return;
    const soon = soonInv(); let n = null;
    for (let i = 0; i < 8 && !n; i++) { const x = newOrder(c); if (!waits(x, soon) && parts(x).every(([t, k]) => (F.inv[t] || 0) >= k)) n = x; }
    if (!n) return say("Сейчас предложить нечего — собери цветы на грядках 🌼", 2600);
    setOrder(c, n); if (o) { o.since = 0; bubble(o, `А давай! Беру ${wish(c)}`, 3000); }
    api.sfx && api.sfx("pop", { vol: 0.4 }); hud(); save();
  }
  function byeClient(id) {
    const i = F.cl.findIndex((c) => c.id === id); closeOv(); if (i < 0) return;
    if (F.carry && F.carry.cid === id) { for (const [t, k] of parts(F.carry)) F.inv[t] = (F.inv[t] || 0) + k; F.carry = null; }
    F.cl.splice(i, 1);
    const o = CL.get(id); if (o) { bubble(o, "Ничего, загляну в другой раз!", 2400); clientLeave(id); }
    cliT = Math.max(cliT, 12); syncClients(); hud(); save();
  }

  // ---------------- игровой цикл ----------------
  let tick = 0, cliT = 0, saveT = 0, labelsT = 0;
  const v3 = () => new T.Vector3();
  let tmp = null;
  function loop(t) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - last) / 1000); last = t; tick += dt;
    if (!tmp) tmp = v3();
    move(dt);
    animate(dt, t / 1000);
    // клиенты приходят, пока игра открыта
    if (F.tut >= 3) {
      cliT += dt;
      const every = F.fairTo > now() ? 10 : 20;
      if (cliT >= every) { cliT = 0; if (F.tut >= 9 && addClient()) { syncClients(); save(); } }
    }
    cafeTime(dt); flyTime(dt);
    saveT += dt; if (saveT > 20) { saveT = 0; F.at = now(); Q.at = F.at; save(); }
    labelsT += dt; if (labelsT > 0.5) { labelsT = 0; slowTick(); }
    camera(dt);
    labels();
    R.render(scene, cam);
  }
  // заказ не собрать: цветов нет и не посажены — через 20 секунд клиент просит другое, что есть; растут, но ещё долго — через 45,
  // и один такой может спокойно ждать, пока в очереди есть место
  function swapStale() {
    const t = now(), soon = soonInv(); let keep = 1;
    for (const c of F.cl) {
      const o = CL.get(c.id); if (!o) continue;
      if (o.st !== "wait" || (F.carry && F.carry.cid === c.id) || !waits(c, soon)) { o.since = 0; continue; }
      if (!o.since) o.since = t;
      const grows = parts(c).every(([k, n]) => (F.inv[k] || 0) >= n || planted(k));
      if (grows && keep-- > 0 && F.cl.length < D.q) continue;
      if (t - o.since < (grows ? 45000 : 20000)) continue;
      const n = newOrder(c);
      if (waits(n, soon) && (grows || !planted(n.t))) continue;
      setOrder(c, n); o.since = 0;
      bubble(o, `А давай лучше ${wish(c)}?`, 3200); save();
    }
  }
  const wish = (c) => parts(c).map(([t, n]) => `${FL[t - 1].name.toLowerCase()} × ${n}`).join(" и ");
  function slowTick() {
    if (api.S().fl !== F || api.S().quay !== Q) { st(); brewStop(); rebuildDyn(); syncClients(true); syncGuests(true); hud(); }   // игра загрузила другую копию сохранения (облако, бот)
    for (const id in PM) updatePlot(id);
    if (F.tut === 3 && D.plots.some((id) => plotState(id).k === "ready")) { F.tut = 4; tutStep(); }
    if (F.tut >= 2) rescue();
    if (F.tut >= 9) swapStale();
    townTick();
    hudTimers();
  }
  const blocked = (x, z) => !(inIsle(ISLE, x, z) || inIsle(TOWN, x, z) || inDeck(DECKS[0], x, z) || inDeck(DECKS[1], x, z));
  function collide(p) {
    const r = 0.32;
    for (const c of COLL) {
      if (c.length === 3) {
        const dx = p.x - c[0], dz = p.z - c[1], d = Math.hypot(dx, dz), m = c[2] + r;
        if (d < m && d > 1e-4) { p.x = c[0] + (dx / d) * m; p.z = c[1] + (dz / d) * m; }
      } else {
        const [x1, z1, x2, z2] = c;
        if (p.x > x1 - r && p.x < x2 + r && p.z > z1 - r && p.z < z2 + r) {
          const l = p.x - (x1 - r), rr = x2 + r - p.x, t = p.z - (z1 - r), b = z2 + r - p.z, m = Math.min(l, rr, t, b);
          if (m === l) p.x = x1 - r; else if (m === rr) p.x = x2 + r; else if (m === t) p.z = z1 - r; else p.z = z2 + r;
        }
      }
    }
    if (blocked(p.x, p.z)) {   // вышла за берег — к ближайшему краю острова, моста или причала
      let best = null, bd = 1e9; const near = (x, z) => { const d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; best = [x, z]; } };
      for (const I of [ISLE, TOWN]) { const ax = p.x - I.cx, az = p.z - I.cz, k = 0.9999 / Math.sqrt((ax / (I.rx - 0.9)) ** 2 + (az / (I.rz - 0.9)) ** 2); near(I.cx + ax * k, I.cz + az * k); }
      for (const d of DECKS) near(Math.max(d[0], Math.min(d[2], p.x)), Math.max(d[1], Math.min(d[3], p.z)));
      p.x = best[0]; p.z = best[1];
    }
  }
  let walkPhase = 0, wasNear = {}, inWall = 0;   // inWall — сколько секунд Клава стоит в стене
  function move(dt) {
    const SPEED = 4.3;
    let dx = 0, dz = 0;
    if (now() < busyUntil || tour) { target = null; route = []; }
    else if (joy && joy.moved) {
      const jx = joy.x - joy.x0, jy = joy.y - joy.y0, d = Math.hypot(jx, jy);
      if (d > 8) { const m = Math.min(1, d / 46); dx = (jx / d) * m; dz = (jy / d) * m; }
    } else if (target) {
      const tx = target.x - K.x, tz = target.z - K.z, d = Math.hypot(tx, tz);
      if (route.length && d < 0.3) { target = route.shift(); }
      else if (!route.length && d < 0.15) { target = null; const cb = onArrive; onArrive = null; if (cb) cb(); }
      else { dx = tx / d; dz = tz / d; if (!route.length && d < 0.6) { dx *= d / 0.6 + 0.3; dz *= d / 0.6 + 0.3; } }
    }
    const moving = Math.hypot(dx, dz) > 0.05;
    const prev = { x: K.x, z: K.z };
    K.x += dx * SPEED * dt; K.z += dz * SPEED * dt;
    collide(K);
    if (hits(K.x, K.z, 0.29)) { inWall += dt; if (inWall > 0.25) { inWall = 0; unstick(); } } else inWall = 0;
    if (target && moving && Math.hypot(K.x - prev.x, K.z - prev.z) < SPEED * dt * 0.15) {   // упёрлась в забор или дом
      target.stuck = (target.stuck || 0) + dt;
      if (target.stuck > 0.6 && !unstick()) { const cb = onArrive, g = route.length ? route[route.length - 1] : target; target = null; route = []; onArrive = null; if (cb && Math.hypot(K.x - g.x, K.z - g.z) < 1.8) cb(); }
    }
    // поворот бумажной фигурки: спиной — когда уходит от камеры, вправо-влево — зеркально
    if (moving) {
      if (dz < -0.35) facing.back = true; else if (dz > 0.2) facing.back = false;
      if (Math.abs(dx) > 0.2) facing.flip = dx > 0 ? 1 : -1;
      walkPhase += dt * 11;
    } else walkPhase = 0;
    const pl = klava.getObjectByName("paper");
    const want = facing.back ? kBack : kFront;
    if (want && pl.material.map !== want) { pl.material.map = want; pl.material.needsUpdate = true; }
    const flipTo = facing.back ? -facing.flip : facing.flip;
    facing.sx += (flipTo - facing.sx) * Math.min(1, dt * 14);
    pl.scale.x = Math.abs(facing.sx) < 0.08 ? 0.08 * Math.sign(facing.sx || 1) : facing.sx;
    const bob = moving ? Math.abs(Math.sin(walkPhase)) * 0.11 : 0;
    pl.position.y = bob; pl.rotation.z = moving ? Math.sin(walkPhase) * 0.05 : 0;
    pl.scale.y = moving ? 1 : 1 + Math.sin(tick * 2.2) * 0.008;
    klava.position.set(K.x, 0, K.z);
    kShadow.position.set(K.x, 0.025, K.z);
    bouquet.visible = !!F.carry;
    if (F.carry) { bouquet.material.map = bouquetTex(F.carry.t, F.carry.m); bouquet.position.x = 0.36 * Math.sign(facing.sx || 1); bouquet.position.z = facing.back ? -0.12 : 0.14; bouquet.position.y = 0.78 + bob; }
    handThings(bob);
    near(dt, moving);
  }
  // что рядом: грядки (сажает и собирает на ходу), стол, тележка, клиенты
  function near(dt, moving) {
    const t = now();
    if (t < busyUntil) return;
    let act = null;
    for (const id in PM) {
      const p = PLOTS[id], d = Math.hypot(K.x - p.x, K.z - p.z);
      if (d > 0.72) { wasNear[id] = false; continue; }
      const s = plotState(id);
      if (s.k === "ready") harvest(id);
      else if (s.k === "empty" && !wasNear[id]) plant(id);
      else if (s.k === "grow") { if (thirsty(id)) water(id); else act = act || { k: "info", text: `${icon(s.t, 18)} ${FL[s.t - 1].name}: ещё ${dur(s.left)}` }; }
      wasNear[id] = true;
    }
    const dT = Math.hypot(K.x - TABLE.x, K.z - (TABLE.z + 0.5)), dC = Math.hypot(K.x - CART.x, K.z - (CART.z + 0.5));
    if (dT < 1.25) {
      // идёт мимо стола по пути в другое место — букет не собираем и не останавливаем её
      const dest = target ? (route.length ? route[route.length - 1] : target) : null;
      const passing = dest && Math.hypot(dest.x - TABLE.x, dest.z - (TABLE.z + 0.5)) > 1.25;
      if (!wasNear.table && !passing) { atTable(false); wasNear.table = true; }
      act = act || { k: "table" };
    } else wasNear.table = false;
    if (dC < 1.3) { if (!wasNear.cart && F.tut === 1) openSeeds(); wasNear.cart = true; act = { k: "cart" }; } else wasNear.cart = false;
    if (F.carry) {
      const o = CL.get(F.carry.cid);
      if (o && o.st === "wait" && Math.hypot(K.x - o.pos.x, K.z - o.pos.z) < 1.35) deliver(F.carry.cid);
    }
    for (const [id, o] of CL) if (o.st === "wait" && Math.hypot(K.x - o.pos.x, K.z - o.pos.z) < 1.3 && !F.carry) { act = act || { k: "client", id }; break; }
    if (K.x > 15) act = nearTown(act);
    if (cat && !brew && Math.hypot(K.x - cat.pos.x, K.z - cat.pos.z) < 1.25 && (cat.follow ? !act && now() - Q.catAt > 4 * 3600000 : !act || act.k === "fount")) act = { k: "cat" };
    if (!act && F.tut >= 9 && Math.abs(K.z - ENTRY.z) < 2.4) { if (K.x > 6.6 && K.x < 12) act = { k: "go1" }; else if (K.x > 17.6 && K.x < 22.6) act = { k: "go2" }; }
    showAct(act);
  }
  let actNow = "";
  function showAct(a) {
    const b = $("flAct"), key = a ? a.k + (a.text || "") + (a.id || "") : "";
    if (key === actNow) return; actNow = key;
    if (!a) { b.hidden = true; return; }
    b.hidden = false; b.dataset.k = a.k; b.dataset.id = a.id || "";
    b.className = "fl-act" + (a.k === "info" ? " info" : "");
    b.innerHTML = ACTS[a.k] || a.text;
  }
  const ACTS = { cart: "🌱 Семена", table: "💐 Букет", client: "💬 Заказ", bar: "☕ Сварить", cafe: "☕ Открыть кофейню", fount: "💖 Фонтан", boat: "⛵ Кораблик", cat: "🐾 Погладить", go1: "🌊 На набережную", go2: "🌷 К лавке" };
  function doAct() {
    const b = $("flAct");
    if (b.dataset.k === "cart") openSeeds();
    else if (b.dataset.k === "table") atTable(true);
    else if (b.dataset.k === "client") tapClient(+b.dataset.id);
    else if (b.dataset.k === "bar") atBar(true);
    else if (b.dataset.k === "cafe") openBuild("town");
    else if (b.dataset.k === "fount") openFount();
    else if (b.dataset.k === "boat") openBoat();
    else if (b.dataset.k === "cat") petCat();
    else if (b.dataset.k === "go1") goTo(23.9, -1.9, null);
    else if (b.dataset.k === "go2") goTo(4.6, -1.7, null);
  }

  // ---------------- действия ----------------
  // что посадится: выбранные семена, а если их нет — самые дорогие из тех, что есть
  function selSeed() {
    if (F.seeds[F.sel] > 0 && F.sel <= D.tier) return F.sel;
    return Object.keys(F.seeds).map(Number).filter((k) => F.seeds[k] > 0 && k <= D.tier).sort((a, b) => b - a)[0] || 0;
  }
  function plant(id) {
    const tt = selSeed();
    if (!tt) { if (F.tut >= 2) say(Object.keys(freeInv()).some((t) => freeInv()[t] > 0) && F.coins < FL[D.tier - 1].seed ? "Нет семян. У тележки можно сдать лишние цветы и купить новые 🌱" : "Нет семян — купи у тележки 🌱", 2400); return; }
    F.sel = tt;
    F.seeds[tt]--; if (!F.seeds[tt]) delete F.seeds[tt];
    F.plots[id] = { t: tt, s: now(), d: growMs(tt, PLOTS[id].gh) };
    updatePlot(id, true);
    puff(PLOTS[id].x, PLOTS[id].z, "#8B5E3C");
    api.sfx && api.sfx("pop", { vol: 0.35 }); api.haptic && api.haptic("light");
    if (F.tut === 2) { F.tut = 3; if (!F.cl.length) addClient({ t: 1, n: 3, h: 0 }); syncClients(); tutStep(); }
    hud(); save();
  }
  function harvest(id) {
    const p = F.plots[id]; if (!p) return;
    const n = YIELD + D.yld;
    F.inv[p.t] = (F.inv[p.t] || 0) + n;
    delete F.plots[id];
    updatePlot(id, true);
    floaty3(PLOTS[id].x, 1.2, PLOTS[id].z, `+${n} ${icon(p.t, 18)}`); did("pick");
    api.sfx && api.sfx("sparkle", { vol: 0.35 }); api.haptic && api.haptic("light");
    wasNear[id] = true;   // не сажать тут же на этой грядке, пока Клава стоит на ней
    if (F.tut === 3 || F.tut === 4) { F.tut = 4; const c = F.cl[0]; if (c && (F.inv[c.t] || 0) >= c.n) { F.tut = 5; } tutStep(); }
    hud(); save();
  }
  // полив: росток и бутон один раз хотят пить (капелька над грядкой); полила — цветам остаётся расти на 12% меньше
  const WATER = 0.12, stageBit = (s) => (s.p < 0.34 ? 1 : 2);
  function thirsty(id) {
    const p = F.plots[id]; if (!p || p.d < 100000 || F.tut < 9) return false;
    const s = plotState(id); return s.k === "grow" && s.left > 15 && !((p.w || 0) & stageBit(s));
  }
  let canT = 0;   // до какого момента в руках лейка
  function water(id) {
    const ids = [id];
    if (QD.can) for (const k in PM) if (k !== id && Math.hypot(PLOTS[k].x - PLOTS[id].x, PLOTS[k].z - PLOTS[id].z) < 2.4 && thirsty(k)) ids.push(k);
    for (const k of ids) {
      const q = F.plots[k], s = plotState(k), left = q.d - (now() - q.s), c = Math.max(0, Math.min(q.d * WATER, left - 1000));
      q.w = (q.w || 0) | stageBit(s); q.d = Math.round(q.d - c);
      updatePlot(k); drops(PLOTS[k].x, PLOTS[k].z);
      floaty3(PLOTS[k].x, 1.25, PLOTS[k].z, `💧 −${dur(c / 1000)}`, "wat"); did("water"); Q.wat++;
    }
    canT = performance.now() + 800;
    api.sfx && api.sfx("gulp", { vol: 0.3, rate: 1.35 }); api.haptic && api.haptic("light");
    save();
  }
  let arranging = false, want = 0;   // want — чей букет попросили собрать в окошке клиента
  function atTable(tapped) {
    if (arranging) return;
    if (F.carry) { if (tapped) { const c = F.cl.find((x) => x.id === F.carry.cid); say(c ? `Букет готов — отнеси ${CAST[c.h].dat}` : "Букет готов!", 2200); } return; }
    // первый заказ, который можно собрать (сначала — кто уже стоит в очереди)
    const vis = F.cl.filter((c) => CL.has(c.id) && CL.get(c.id).st !== "leave");
    const c = vis.find((x) => x.id === want && hasAll(x)) || vis.find(hasAll); want = 0;
    if (!c) {
      if (tapped || F.tut >= 5) {
        const w = vis[0];
        say(!F.cl.length ? "Пока нет заказов — клиенты скоро придут 🌸" : w ? `${CAST[w.h].name} просит: ${wish(w)}. ${Object.values(freeInv()).some((x) => x >= 3) ? "Нажми на клиента и предложи другие цветы" : "Собери цветы на грядках"}` : "Клиенты уже идут 🌸", 3400);
      }
      return;
    }
    busyUntil = now() + 1600; arranging = true;
    facing.back = true;
    api.sfx && api.sfx("crinkle", { vol: 0.5 });
    bar(TABLE.x, 1.6, TABLE.z, 1600);
    setTimeout(() => {
      arranging = false; facing.back = false;
      if (!isOpen) return;
      if (!hasAll(c) || !F.cl.includes(c)) return;
      for (const [t, k] of parts(c)) { F.inv[t] -= k; if (!(F.inv[t] > 0)) delete F.inv[t]; }
      F.carry = { cid: c.id, t: c.t, n: c.n }; if (c.m) F.carry.m = c.m;
      facing.back = false;
      api.sfx && api.sfx("magic", { vol: 0.4 });
      if (F.tut <= 5) F.tut = 6;
      say(`Букет готов! Отнеси ${CAST[c.h].dat} 💐`, 2600);
      tutStep(); hud(); save();
    }, 1600);
  }
  function deliver(cid) {
    const i = F.cl.findIndex((c) => c.id === cid); if (i < 0 || !F.carry) return;
    const c = F.cl[i], H = CAST[c.h], coins = pay(c);
    F.cl.splice(i, 1); F.carry = null;
    if (/^Букет готов/.test($("flSay").textContent)) $("flSay").hidden = true;   // «отнеси букет» уже не нужно
    F.coins += coins; F.sold++; F.earned += coins; did("sell"); if (c.m) did("mix");
    const o = CL.get(cid);
    if (o) { floaty3(o.pos.x, 2.5, o.pos.z, `+${fmt(coins)} ${COIN}`, "coin"); { const s = line(H.id + ":bye", H.bye, c); bubble(o, s, talkMs(s)); } clientLeave(cid); }
    api.sfx && api.sfx("kaching", { vol: 0.6 }); api.haptic && api.haptic("success");
    if (F.tut < 9) { F.tut = 9; setTimeout(() => { if (isOpen) tutDone(); }, 1400); }
    else if (!Q.seen && F.sold >= 5) setTimeout(() => { if (isOpen && $("flOv").hidden && !F.carry) news(); }, 2600);
    syncClients(); hud(); save();
  }
  // лишние цветы — оптом тут же у тележки: полцены, зато сразу есть на семена
  const bulk = (t, n) => Math.max(1, Math.floor(FL[t - 1].val * n / 2));
  function sellBulk(t, n) {
    n = Math.min(n, F.inv[t] || 0); if (!(n > 0)) return;
    const c = bulk(t, n);
    F.inv[t] -= n; if (!(F.inv[t] > 0)) delete F.inv[t];
    F.coins += c; F.earned += c;
    api.sfx && api.sfx("coins", { vol: 0.5 }); api.haptic && api.haptic("light");
    toast(`+${fmt(c)} ${COIN} за ${n} ${plural(n, "цветок", "цветка", "цветов")}`);
    hud(); save(); openSeeds("sell");
  }
  function buySeeds(t, n) {
    const cost = FL[t - 1].seed * n;
    if (F.coins < cost) { const inv = freeInv(), any = Object.keys(inv).some((k) => inv[k] >= 2); toast(any ? "Не хватает монеток — сдай лишние цветы, вкладка рядом" : `Не хватает ${fmt(cost - F.coins)} монеток`); return; }
    F.coins -= cost; F.seeds[t] = (F.seeds[t] || 0) + n; F.sel = t;
    api.sfx && api.sfx("coins", { vol: 0.45 });
    if (F.tut === 1) { F.tut = 2; closeOv(); tutStep(); }
    hud(); save(); if (!$("flOv").hidden) openSeeds();
  }
  const owned = (u) => !!(u.town ? Q.up : F.up)[u.id];
  function canBuy(u) { const up = u.town ? Q.up : F.up; return !up[u.id] && u.req.every((r) => up[r]); }
  function buyUp(id, withGems, town) {
    const u = (town ? TUBY : UPBY)[id]; if (!u || !canBuy(u)) return;
    if (withGems) { if (!api.spend(u.gems)) return; }
    else { if (F.coins < u.coins) { toast(`Не хватает ${fmt(u.coins - F.coins)} монеток`); return; } F.coins -= u.coins; }
    if (town) { Q.up[id] = 1; QD = deriveQ(Q); } else { F.up[id] = 1; D = derive(F); }
    // новый сорт — сразу с семенами: раньше после покупки на них не оставалось монеток
    const gift = u.eff.tier ? u.eff.tier : 0; if (gift) { F.seeds[gift] = (F.seeds[gift] || 0) + 3; F.sel = gift; }
    if (u.cat === "wrap") for (const k in bqCache) { bqCache[k].dispose(); delete bqCache[k]; }
    rebuildDyn(); syncClients(true); syncGuests();
    api.sfx && api.sfx("tada", { vol: 0.55 }); api.confetti && api.confetti(36); api.haptic && api.haptic("success");
    toast(gift ? `🌷 ${u.name} — и 3 пакета семян в подарок!` : `${CAT_ICON[u.cat]} ${u.name} — готово!`);
    save(); hud(); openBuild(u.town ? "town" : "shop");
    if (id === "cafe") { closeOv(); gstT = 99; guide = { x: BAR.x, z: BAR.z + 1.3 }; say("Кофейня открыта! Гости сядут за столики — подойди к стойке и свари кофе ☕", 5200); }
  }
  function boostPrice(k) {
    if (k === "grow") {
      let m = 0; for (const id in F.plots) { const s = plotState(id); if (s.k === "grow") m = Math.max(m, s.left); }
      return m ? Math.min(60, Math.max(1, Math.ceil(m / 600))) : 0;
    }
    return k === "rain" ? 4 * D.tier + 2 : 3 * D.tier + 2;
  }
  function buyBoost(k) {
    const p = boostPrice(k); if (!p) return toast("Сейчас ничего не растёт");
    if (!api.spend(p)) return;
    const t = now();
    if (k === "grow") for (const id in F.plots) { const q = F.plots[id]; q.d = Math.min(q.d, t - q.s); }
    if (k === "rain") { for (const id in F.plots) { const q = F.plots[id], left = q.s + q.d - t; if (left > 0) q.d -= left / 2; } F.rainTo = Math.max(F.rainTo, t) + 3600000; }
    if (k === "fair") F.fairTo = Math.max(F.fairTo, t) + 1800000;
    for (const id in PM) updatePlot(id, true);
    api.sfx && api.sfx("magic", { vol: 0.6 }); api.haptic && api.haptic("success");
    toast(k === "grow" ? "⚡ Всё выросло!" : k === "rain" ? "🌧 Волшебный дождь: час всё растёт вдвое быстрее" : "🎀 Ярмарка: полчаса клиенты чаще и платят в 1,5 раза больше");
    closeOv(); hud(); save();
  }
  function save() { api.save(); }

  // ---------------- анимации мира ----------------
  const FX = [];
  function puff(x, z, col) {
    for (let i = 0; i < 6; i++) {
      const m = new T.Mesh(ico(0.07, 0), new T.MeshLambertMaterial({ color: col, flatShading: true }));
      m.position.set(x + (Math.random() - 0.5) * 0.4, 0.2, z + (Math.random() - 0.5) * 0.4);
      scene.add(m); FX.push({ m, vy: 1.5 + Math.random(), vx: (Math.random() - 0.5) * 1.2, vz: (Math.random() - 0.5) * 1.2, life: 0.6 });
    }
  }
  function animate(dt, t) {
    for (let i = FX.length - 1; i >= 0; i--) {
      const f = FX[i]; f.life -= dt;
      if (f.s) {   // спрайт: сердечко, монетка, капля
        f.vy -= f.g * dt; f.s.position.x += f.vx * dt; f.s.position.y += f.vy * dt; f.s.position.z += f.vz * dt; f.s.scale.setScalar(Math.max(0.001, f.size * Math.min(1, f.life / f.max * 3)));
        if (f.life <= 0) { scene.remove(f.s); FX.splice(i, 1); } continue;
      }
      f.vy -= 6 * dt;
      f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt;
      if (f.life <= 0) { scene.remove(f.m); f.m.material.dispose(); f.m.geometry.dispose(); FX.splice(i, 1); }
    }
    for (const c of CLOUDS) { c.position.x += dt * 0.4; if (c.position.x > 52) c.position.x = -32; }
    for (const f of FOAM) { const k = (t * 0.16 + f.k) % 1, s = 1.012 + k * 0.05; f.m.scale.set((f.I.rx + 0.2) * s, (f.I.rz + 0.2) * s, 1); f.m.material.opacity = 0.55 * Math.sin(k * Math.PI); }
    for (const b of BUTTERFLIES) {
      const u = b.userData; u.a += dt * u.sp;
      b.position.set(u.cx + Math.cos(u.a) * u.r, 0.9 + Math.sin(u.a * 3) * 0.25, u.cz + Math.sin(u.a * 1.3) * u.r * 0.6);
      b.rotation.y = -u.a;
      for (const w of b.children) w.rotation.z = w.userData.s * Math.sin(t * 18) * 0.7;
    }
    for (const b of BEES) { const u = b.userData; u.a += dt * 2.2; b.position.set(u.cx + Math.cos(u.a) * u.r, 0.9 + Math.sin(u.a * 4) * 0.15, u.cz + Math.sin(u.a) * u.r * 0.7); }
    for (const id in PM) { const P = PM[id]; if (P.dr.visible) { P.bob += dt * 2.4; P.dr.position.y = 1.0 + Math.sin(P.bob) * 0.08; } if (P.k[0] === "r") { P.bob += dt * 3; for (const m of P.f) m.rotation.z = Math.sin(P.bob) * 0.035; P.sp.material.rotation = t; P.sp.scale.setScalar(0.55 + Math.sin(P.bob * 1.5) * 0.12); } }
    // клиенты идут к своему месту, ждут, уходят
    for (const [id, o] of CL) {
      const pl = o.o.getObjectByName("paper");
      if (stepTo(o, dt, t, id, 2.9)) {
        if (o.st === "walk") { o.st = "wait"; o.flip = -1; if (!o.said) { o.said = true; const H = CAST[o.c.h], s = line(H.id + ":hi", H.hi, o.c); bubble(o, s, talkMs(s)); lastTalk = now(); } o.talkAt = now() + 20000 + Math.random() * 20000; }
        else if (o.st === "wait" && !o.bub && now() > o.talkAt && now() - lastTalk > 9000) {   // ждёт долго — иногда что-нибудь скажет
          const H = CAST[o.c.h], s = line(H.id + ":w", (H.wait || []).concat(WAIT), o.c); bubble(o, s, talkMs(s)); lastTalk = now(); o.talkAt = now() + 30000 + Math.random() * 25000;
        }
        else if (o.st === "leave") { dropClient(id, o); syncClients(); continue; }
      }
      pl.scale.x += (o.flip - pl.scale.x) * Math.min(1, dt * 10);
      o.o.position.set(o.pos.x, 0, o.pos.z);
    }
    animTown(dt, t);
    // стрелка к цели обучения
    const g = goal();
    if (g) {
      const dx = g.x - K.x, dz = g.z - K.z, d = Math.hypot(dx, dz);
      arrow.visible = d > 2.2; goalRing.visible = true;
      arrow.position.set(K.x + (dx / d) * 1.1, 0.12 + Math.sin(t * 5) * 0.05, K.z + (dz / d) * 1.1); arrow.rotation.y = Math.atan2(-dx, -dz);
      goalRing.position.set(g.x, 0.04, g.z); goalRing.rotation.z = t * 0.8; goalRing.scale.setScalar(1 + Math.sin(t * 4) * 0.06);
    } else { arrow.visible = false; goalRing.visible = false; }
  }
  // по x камера чуть отстаёт от Клавы — на каждом острове от его середины, на мосту плавно переходит
  function camX(x) { const a = 10 * 0.85, b = TOWN.cx + (20 - TOWN.cx) * 0.85; return x <= 10 ? x * 0.85 : x >= 20 ? TOWN.cx + (x - TOWN.cx) * 0.85 : a + (b - a) * (x - 10) / 10; }
  const PITCH = (48 * Math.PI) / 180;
  function camera(dt) {
    const d = camD * (F.zoom ? 1.6 : 1); let tx = camX(K.x), tz = K.z - 0.6;
    if (K.z > 1.6 && Math.abs(K.x - PIER.x) < 2.2) { const k = Math.min(1, (K.z - 1.6) / 1.4); tx += (PIER.x + 1.75 - tx) * k; tz += 0.5 * k; }
    if (tour) { const p = tourAt(dt); if (p) { tx = p.x; tz = p.z; } }
    const want = { x: tx, y: 0.6 + d * Math.sin(PITCH), z: tz + d * Math.cos(PITCH) };
    if (!camPos) camPos = Object.assign({}, want);
    const k = 1 - Math.exp(-dt * (tour ? 2.6 : 5));
    camPos.x += (want.x - camPos.x) * k; camPos.y += (want.y - camPos.y) * k; camPos.z += (want.z - camPos.z) * k;
    cam.position.set(camPos.x, camPos.y, camPos.z);
    cam.lookAt(camPos.x, 0.6, camPos.z - d * Math.cos(PITCH));
  }

  // ---------------- подписи над героями (DOM) ----------------
  const LB = new Map();
  function toScreen(x, y, z) {
    if (!tmp) tmp = v3();
    tmp.set(x, y, z).project(cam);
    return { x: (tmp.x * 0.5 + 0.5) * VW, y: (-tmp.y * 0.5 + 0.5) * VH, ok: tmp.z < 1 };
  }
  // реплика или заказ у края экрана сдвигается внутрь, чтобы её можно было прочитать (но не дальше max от хозяина)
  let SIDE = { x: 9999, y1: 0, y2: 0 };   // столбик кнопок справа
  function inX(x, y, w, max) {
    if (!w || x < -30 || x > VW + 30) return x;
    const r = (y > SIDE.y1 && y - 30 < SIDE.y2 ? SIDE.x : VW) - 6 - w / 2, q = Math.max(w / 2 + 6, Math.min(r, x));
    return Math.abs(q - x) > max ? x + Math.sign(q - x) * max : q;
  }
  let TOPY = 92;   // ниже верхней панели (с учётом «чёлки» телефона) — считается в resize
  function labels() {
    const box = $("flLabels"), seen = new Set();
    for (const [id, o] of CL) {
      if (o.st === "leave") continue;
      seen.add(id);
      let el = LB.get(id);
      const H = CAST[o.c.h], ok = hasAll(o.c), mine = F.carry && F.carry.cid === id;
      const html = `<span>${parts(o.c).map(([t, n]) => `<u>${icon(t, 20)}<b>×${n}</b></u>`).join("")}</span>${mine ? "<em>💐</em>" : ok ? "<em>✓</em>" : ""}`;
      if (!el) { el = document.createElement("div"); el.className = "fl-ord"; box.appendChild(el); LB.set(id, el); }
      if (el._h !== html) { el.innerHTML = html; el._h = html; el.classList.toggle("ok", ok || !!mine); el.classList.toggle("mix", !!o.c.m); }
      const p = toScreen(o.pos.x, H.H + 0.45 + (o.slot % 2 ? 0.75 : 0), o.pos.z);
      el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`; el.style.opacity = p.y < TOPY ? "0" : "1";
      if (o.bub) {
        if (now() > o.bubTo) { o.bub.remove(); o.bub = null; }
        else { const q = toScreen(o.pos.x, H.H + 1.05, o.pos.z); o.bub.style.transform = `translate(${inX(q.x, q.y, o.bubW, 130)}px, ${q.y}px) translate(-50%, -100%)`; }
      }
    }
    for (const [id, el] of LB) if (!seen.has(id)) { el.remove(); LB.delete(id); }
    for (const [id, o] of CL) if (o.st === "leave" && o.bub) { if (now() > o.bubTo) { o.bub.remove(); o.bub = null; } else { const H = CAST[o.c.h], q = toScreen(o.pos.x, H.H + 0.6, o.pos.z); o.bub.style.transform = `translate(${inX(q.x, q.y, o.bubW, 130)}px, ${q.y}px) translate(-50%, -100%)`; } }
    townLabels(box);
    // всплывашки «+5 🌼», «+24 монетки»
    for (let i = FLO.length - 1; i >= 0; i--) {
      const f = FLO[i], age = (performance.now() - f.t0) / 1000;
      if (age > 1.3) { f.el.remove(); FLO.splice(i, 1); continue; }
      const p = toScreen(f.x, f.y + age * 0.9, f.z);
      f.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; f.el.style.opacity = String(Math.min(1, 2.2 - age * 1.7));
    }
    if (PB) {
      const k = (performance.now() - PB.t0) / PB.ms;
      if (k >= 1) { PB.el.remove(); PB = null; }
      else { const p = toScreen(PB.x, PB.y, PB.z); PB.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; PB.el.firstChild.style.width = Math.round(k * 100) + "%"; }
    }
  }
  function bubble(o, text, ms) {
    if (o.bub) o.bub.remove();
    const el = document.createElement("div"); el.className = "fl-bub"; el.textContent = text;
    $("flLabels").appendChild(el); o.bub = el; o.bubTo = now() + ms; o.bubW = el.offsetWidth;
  }
  const FLO = [];
  function floaty3(x, y, z, html, cls) {
    const el = document.createElement("div"); el.className = "fl-flo " + (cls || ""); el.innerHTML = html;
    $("flLabels").appendChild(el); FLO.push({ el, x, y, z, t0: performance.now() });
  }
  let PB = null;   // полоска «оформляем букет»
  function bar(x, y, z, ms) {
    if (PB) PB.el.remove();
    const el = document.createElement("div"); el.className = "fl-bar"; el.innerHTML = "<i></i>";
    $("flLabels").appendChild(el); PB = { el, x, y, z, ms, t0: performance.now() };
  }

  // ---------------- интерфейс ----------------
  function hud() {
    if (!scr) return;
    $("flCoins").textContent = fmt(F.coins);
    $("flGl").textContent = fmt(api.gl());
    $("flLv").textContent = `🌷 ${D.tier}/${FL.length} · 🛠 ${D.n + QD.n}/${UP.length + TU.length}`;
    const bag = Object.keys(F.inv).map(Number).filter((t) => F.inv[t] > 0).sort((a, b) => b - a);
    const cupsN = Q.g.filter((g) => g.st === 1).length;
    $("flBag").innerHTML = (F.carry ? `<span class="carry">💐 ${parts(F.carry).map(([t, n]) => `${icon(t, 16)}×${n}`).join(" ")}</span>` : "") + (cupsN ? `<span class="carry">☕<b>${cupsN}</b></span>` : "") + bag.map((t) => `<span>${icon(t, 18)}<b>${F.inv[t]}</b></span>`).join("");
    const t = selSeed() || F.sel, n = F.seeds[t] || 0;
    $("flSeed").innerHTML = `<span class="fl-seed-ic">${icon(t, 30)}</span><span class="fl-seed-t"><b>${n}</b><small>семян</small></span>`;
    $("flSeed").classList.toggle("empty", !n);
    $("flDay").hidden = F.tut < 9; $("flDay").classList.toggle("dot", F.tut >= 9 && dayReady());
    hudTimers();
  }
  function hudTimers() {
    const gl = fmt(api.gl()); if ($("flGl").textContent !== gl) $("flGl").textContent = gl;
    const t = now(), b = [];
    if (F.rainTo > t) b.push(`🌧 ${dur((F.rainTo - t) / 1000)}`);
    if (F.fairTo > t) b.push(`🎀 ${dur((F.fairTo - t) / 1000)}`);
    const h = b.map((x) => `<span>${x}</span>`).join("");
    if ($("flBoosts")._h !== h) { $("flBoosts").innerHTML = h; $("flBoosts")._h = h; }
    if (actNow.startsWith("info")) { actNow = ""; }
  }
  // облачко Клавы: короткое сообщение (ms) или подсказка обучения (без ms — висит, пока шаг не пройден)
  let sayT = 0;
  function say(text, ms) {
    const el = $("flSay"); if (!el) return;
    el.innerHTML = text; el.hidden = false; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
    clearTimeout(sayT); sayT = 0;
    if (ms) sayT = setTimeout(() => { sayT = 0; el.hidden = true; tutStep(); }, ms);
  }
  let toastT = 0;
  function toast(t) { const el = $("flToast"); el.innerHTML = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (el.hidden = true), 2400); }
  function ov(html, cls) { const o = $("flOv"); o.className = "fl-ov " + (cls || ""); o.innerHTML = `<div class="fl-sheet">${html}</div>`; o.hidden = false; }
  function closeOv() { const o = $("flOv"); if (o) { o.hidden = true; o.innerHTML = ""; } }

  const tabsRow = (list, on) => `<div class="fl-tabs">${list.map(([v, f, t, dot]) => `<button class="${v === on ? "on" : ""}${dot ? " dot" : ""}" data-f="${f}" data-v="${v}">${t}</button>`).join("")}</div>`;
  function openSeeds(tab) {
    const sell = tab === "sell", inv = freeInv();
    let h = `<div class="fl-h">🌱 Тележка с семенами</div>` + (F.tut >= 9 ? tabsRow([["buy", "seeds", "Купить семена"], ["sell", "seeds", "Сдать цветы"]], sell ? "sell" : "buy") : "");
    if (sell) {
      const own = Object.keys(F.inv).map(Number).filter((t) => F.inv[t] > 0).sort((a, b) => b - a);
      h += `<div class="fl-sub">Лишние цветы берут оптом за полцены, зато сразу — как раз на семена. Клиенты в лавке платят больше.</div><div class="fl-list">`;
      for (const t of own) {
        const f = FL[t - 1], n = Math.max(0, inv[t] || 0), busy = F.inv[t] - n;
        h += `<div class="fl-row">${icon(t, 40)}<div class="fl-rt"><b>${f.name}</b><small>в сумке ${F.inv[t]}${busy > 0 ? `, из них ${Math.min(busy, F.inv[t])} ждут клиенты` : ""}</small></div><div class="fl-bb">`
          + (n > 10 ? `<button data-f="bulk" data-t="${t}" data-n="10">×10<small>${fmt(bulk(t, 10))}</small></button>` : "")
          + (n > 0 ? `<button data-f="bulk" data-t="${t}" data-n="${n}">${busy > 0 ? "лишние" : "все"} ×${n}<small>${fmt(bulk(t, n))}</small></button>` : `<span class="fl-no">для клиентов</span>`) + `</div></div>`;
      }
      if (!own.length) h += `<div class="fl-done">Сумка пустая — собери цветы на грядках 🌼</div>`;
    } else {
      h += `<div class="fl-sub">Один пакет — одна грядка. С грядки — ${YIELD + D.yld} цветов. Выбранные семена Клава сажает, когда идёт по пустой грядке.</div><div class="fl-list">`;
      for (let t = 1; t <= FL.length; t++) {
        const f = FL[t - 1], open = t <= D.tier;
        if (!open && t > D.tier + 1) break;
        h += `<div class="fl-row ${open ? "" : "lock"} ${F.sel === t ? "on" : ""}">${icon(t, 40)}<div class="fl-rt"><b>${f.name}</b><small>растут ${growText(t)} · цветок ${f.val} ${COIN}</small><small>${open ? `у тебя: ${F.seeds[t] || 0}` : "🔒 новый сорт — в «Стройке»"}</small></div>`;
        if (open) h += `<div class="fl-bb">${[1, 5, 10].map((n) => `<button class="${F.coins >= f.seed * n ? "" : "no"}" data-f="seed" data-t="${t}" data-n="${n}">×${n}<small>${fmt(f.seed * n)}</small></button>`).join("")}</div>`;
        h += `</div>`;
      }
    }
    h += `</div><div class="fl-coins">У тебя ${fmt(F.coins)} ${COIN}</div><button class="btn link" data-f="ovclose">Закрыть</button>`;
    ov(h);
  }
  function openSeedPick() {
    const own = Object.keys(F.seeds).map(Number).filter((t) => F.seeds[t] > 0 && t <= D.tier).sort((a, b) => b - a);
    if (!own.length) { say("Семян нет — купи у тележки 🌱", 2400); return; }
    ov(`<div class="fl-h">Что сажать?</div><div class="fl-pick">${own.map((t) => `<button class="${F.sel === t ? "on" : ""}" data-f="sel" data-t="${t}">${icon(t, 44)}<b>${FL[t - 1].name}</b><small>${F.seeds[t]} шт · ${growText(t)}</small></button>`).join("")}</div><button class="btn link" data-f="ovclose">Закрыть</button>`);
  }
  function openBuild(tab) {
    if (tab !== "town" && tab !== "shop") tab = K.x > 15 ? "town" : "shop";
    const town = tab === "town", list = town ? TU : UP, can = list.filter(canBuy), next = list.filter((u) => !owned(u) && !canBuy(u)).slice(0, 4);
    let h = `<div class="fl-h">🛠 Стройка</div>` + (F.tut >= 9 ? tabsRow([["shop", "build", "🌷 Лавка"], ["town", "build", "☕ Набережная", TU.some((u) => canBuy(u) && F.coins >= u.coins)]], tab) : "")
      + `<div class="fl-sub">Готово ${town ? QD.n : D.n} из ${list.length}. Покупай за монетки или сразу за 💎.</div><div class="fl-list">`;
    for (const u of can) {
      const ok = F.coins >= u.coins;
      h += `<div class="fl-row up"><div class="fl-ui">${u.eff.tier ? icon(u.eff.tier, 38) : CAT_ICON[u.cat]}</div><div class="fl-rt"><b>${u.name}</b><small>${u.desc}${u.eff.tier ? ". В подарок 3 пакета семян" : ""}</small></div>
        <div class="fl-bb v"><button class="${ok ? "" : "no"}" data-f="up" data-id="${u.id}" data-w="${tab}">${fmt(u.coins)} ${COIN}</button><button class="gl" data-f="upgl" data-id="${u.id}" data-w="${tab}">${u.gems} 💎</button></div></div>`;
    }
    for (const u of next) h += `<div class="fl-row lock"><div class="fl-ui">🔒</div><div class="fl-rt"><b>${u.name}</b><small>Сначала: ${u.req.filter((r) => !(town ? Q.up : F.up)[r]).map((r) => (town ? TUBY : UPBY)[r].name).join(", ")}</small></div></div>`;
    if (!can.length && !next.length) h += `<div class="fl-done">🌟 Всё построено! ${town ? "На набережной теперь самые красивые вечера." : "Клавин цветочный — самый красивый на острове."}</div>`;
    h += `</div><div class="fl-coins">У тебя ${fmt(F.coins)} ${COIN} · ${fmt(api.gl())} 💎</div><button class="btn link" data-f="ovclose">Закрыть</button>`;
    ov(h);
  }
  function openBoosts() {
    const t = now(), g = boostPrice("grow");
    const row = (k, ic, name, desc, p, extra) => `<div class="fl-row up"><div class="fl-ui">${ic}</div><div class="fl-rt"><b>${name}</b><small>${desc}</small>${extra ? `<small>${extra}</small>` : ""}</div><div class="fl-bb v"><button class="gl ${p ? "" : "no"}" data-f="boost" data-k="${k}">${p ? p + " 💎" : "—"}</button></div></div>`;
    ov(`<div class="fl-h">⚡ Бусты</div><div class="fl-sub">Цена зависит от того, какие цветы ты уже растишь.</div><div class="fl-list">
      ${row("grow", "⚡", "Вырастить всё сейчас", "Все цветы на грядках распустятся сразу", g, g ? "" : "Сейчас ничего не растёт")}
      ${row("rain", "🌧", "Волшебный дождь", "Час всё растёт вдвое быстрее", boostPrice("rain"), F.rainTo > t ? "Идёт ещё " + dur((F.rainTo - t) / 1000) : "")}
      ${row("fair", "🎀", "Ярмарка", "Полчаса клиенты приходят вдвое чаще и платят в 1,5 раза больше", boostPrice("fair"), F.fairTo > t ? "Идёт ещё " + dur((F.fairTo - t) / 1000) : "")}
      </div><div class="fl-coins">У тебя ${fmt(api.gl())} 💎</div><button class="btn link" data-f="ovclose">Закрыть</button>`);
  }
  // ---------------- дела на день и бабочки ----------------
  const TASKS = {
    water: { n: 8, ic: "💧", t: "Полей 8 грядок", h: "Капелька над грядкой — пора полить", on: () => D.tier >= 2 },
    sell: { n: 8, ic: "💐", t: "Продай 8 букетов", h: "Клиенты ждут у лавки", on: () => true },
    mix: { n: 3, ic: "🌸", t: "Продай 3 сборных букета", h: "В них цветы двух сортов", on: () => D.tier >= 2 },
    pick: { n: 10, ic: "🧺", t: "Собери урожай с 10 грядок", h: "Просто пройди по выросшим цветам", on: () => true },
    cup: { n: 5, ic: "☕", t: "Подай 5 чашек кофе", h: "Гости сидят в кофейне на набережной", on: () => !!QD.has.cafe },
    heart: { n: 3, ic: "💗", t: "Нарисуй 3 идеальных сердечка", h: "Нажми, когда сердечко на пенке заполнит контур", on: () => !!QD.has.cafe },
    fly: { n: 2, ic: "🦋", t: "Поймай 2 бабочек", h: "Подойди к той, что с огоньком", on: () => true },
    boat: { n: 1, ic: "⛵", t: "Отправь кораблик с цветами", h: "Он ждёт у причала на набережной", on: () => true },
    cat: { n: 1, ic: "🐾", t: "Погладь кота Бутона", h: "Он живёт у фонтана на набережной", on: () => true },
  };
  const DAY_LK = 30, DAY_ALL = 70, dayCoins = () => Math.max(10, FL[D.tier - 1].val * 6);
  function day() {   // три дела на сегодня; завтра — новые
    const d = today();
    if (!Q.day || Q.day.d !== d) {
      const o = Q.day; let lk = 0, c = 0;   // вчера сделала, но не забрала — награда приходит сама
      if (o) { for (const k of o.k) if (dayDone(o, k) && !o.got[k]) { o.got[k] = 1; lk += DAY_LK; c += dayCoins(); } if (!o.all && o.k.length === 3 && o.k.every((k) => o.got[k])) { lk += DAY_ALL; F.seeds[D.tier] = (F.seeds[D.tier] || 0) + 3; } }
      let s = (d * 7919 + 13) % 2147483647; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); rnd();
      const pool = Object.keys(TASKS).filter((k) => TASKS[k].on()), k = [];
      while (k.length < 3 && pool.length) k.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
      Q.day = { d, k, n: {}, got: {}, all: 0 };
      if (lk) { F.coins += c; F.earned += c; api.addLikes(lk); setTimeout(() => { if (isOpen) { toast(`📋 За прошлые дела: +${lk} ❤️${c ? ` и +${fmt(c)} ${COIN}` : ""}`); hud(); } }, 1200); }
    }
    return Q.day;
  }
  const dayDone = (d, k) => (d.n[k] || 0) >= TASKS[k].n;
  function dayReady() { const d = day(); return d.k.some((k) => dayDone(d, k) && !d.got[k]) || (!d.all && d.k.every((k) => d.got[k])); }
  function did(k) {   // засчитать дело
    if (F.tut < 9) return; const d = day(); if (!d.k.includes(k) || dayDone(d, k)) return;
    d.n[k] = (d.n[k] || 0) + 1;
    if (dayDone(d, k)) { toast(`${TASKS[k].ic} Дело сделано! Награда — в «Делах»`); api.sfx && api.sfx("ding", { vol: 0.5 }); hud(); }
  }
  function takeDay(k) {
    const d = day();
    if (k === "all") {
      if (d.all || !d.k.every((x) => d.got[x])) return;
      d.all = 1; F.seeds[D.tier] = (F.seeds[D.tier] || 0) + 3; api.addLikes(DAY_ALL);
      api.sfx && api.sfx("fanfare", { vol: 0.5 }); api.confetti && api.confetti(50); toast(`🎁 +${DAY_ALL} ❤️ и 3 пакета семян: ${FL[D.tier - 1].name.toLowerCase()}`);
    } else {
      if (!d.k.includes(k) || !dayDone(d, k) || d.got[k]) return;
      const c = dayCoins(); d.got[k] = 1; F.coins += c; F.earned += c; api.addLikes(DAY_LK);
      api.sfx && api.sfx("coins", { vol: 0.5 }); toast(`+${DAY_LK} ❤️ и +${fmt(c)} ${COIN}`);
    }
    api.haptic && api.haptic("success"); hud(); save(); openDay("day");
  }
  function bfIcon(b, s, dark) {
    const A = dark ? "#E3DBE5" : b.a, B = dark ? "#D3C9D6" : b.b, O = dark ? "#B9AEBD" : OL;
    const W = (k) => `<g transform="translate(30 0) scale(${k} 1)" stroke-linejoin="round"><path d="M1 22 C4 8 16 2 24 5 C30 8 28 20 20 24 C13 27 5 26 1 24 Z" fill="${A}" stroke="${O}" stroke-width="2.2"/><path d="M1 25 C8 25 18 27 19 34 C20 42 11 46 6 41 C2 37 1 30 1 26 Z" fill="${A}" stroke="${O}" stroke-width="2.2"/><path d="M8 18 C10 10 18 7 22 10 C24 14 19 19 13 21 Z" fill="${B}"/><circle cx="11" cy="34" r="3.8" fill="${B}"/></g>`;
    return `<svg viewBox="0 0 60 50" width="${s}" height="${Math.round(s * 5 / 6)}">${W(-1)}${W(1)}<ellipse cx="30" cy="25" rx="2.8" ry="11" fill="${dark ? O : "#4B3F5C"}"/><path d="M29 15 Q26 7 21 6 M31 15 Q34 7 39 6" stroke="${O}" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
  }
  function openDay(tab) {
    const fly = tab === "fly", d = day(), got = BF.filter((b) => Q.bf[b.id]).length;
    let h = `<div class="fl-h">${fly ? "🦋 Альбом бабочек" : "📋 Дела на сегодня"}</div>` + tabsRow([["day", "day", "Дела", dayReady()], ["fly", "day", `Бабочки ${got}/${BF.length}`]], fly ? "fly" : "day");
    if (fly) {
      h += `<div class="fl-sub">Бабочка с огоньком прилетает, пока Клава гуляет. Подойди к ней или нажми на неё. За новую — лайки, за весь альбом — ещё ${BF_ALL} ❤️ и бабочки вокруг Клавы.</div><div class="fl-fly">`
        + BF.map((b) => { const n = Q.bf[b.id] || 0; return `<div class="${n ? "on" : ""}">${bfIcon(b, 54, !n)}<b>${n ? b.name : "???"}</b><small>${n ? `поймана ×${n}` : RARE[b.r] + ` · +${BF_LK[b.r]} ❤️`}</small></div>`; }).join("") + `</div>`;
    } else {
      h += `<div class="fl-sub">За каждое дело +${DAY_LK} ❤️ и монетки, за все три — ещё +${DAY_ALL} ❤️ и семена. Завтра будут новые.</div><div class="fl-list">`;
      for (const k of d.k) {
        const x = TASKS[k], n = Math.min(x.n, d.n[k] || 0), ok = dayDone(d, k);
        h += `<div class="fl-row ${ok && !d.got[k] ? "on" : ""}"><div class="fl-ui">${x.ic}</div><div class="fl-rt"><b>${x.t}</b><small>${x.h}</small><span class="fl-pr"><i style="width:${Math.round(n / x.n * 100)}%"></i><em>${n}/${x.n}</em></span></div>
          <div class="fl-bb v">${d.got[k] ? `<span class="fl-yes">✓</span>` : `<button class="${ok ? "go" : "no"}" data-f="${ok ? "dayget" : ""}" data-v="${k}"><span>+${DAY_LK} ❤️</span><span>+${fmt(dayCoins())} ${COIN}</span></button>`}</div></div>`;
      }
      const all = d.k.every((k) => d.got[k]);
      h += `<div class="fl-row ${all && !d.all ? "on" : ""}"><div class="fl-ui">🎁</div><div class="fl-rt"><b>Все три дела</b><small>${icon(D.tier, 16)} 3 пакета семян и лайки</small></div><div class="fl-bb v">${d.all ? `<span class="fl-yes">✓</span>` : `<button class="${all ? "go" : "no"}" data-f="${all ? "dayget" : ""}" data-v="all">+${DAY_ALL} ❤️</button>`}</div></div></div>`;
    }
    ov(h + `<button class="btn link" data-f="ovclose">Закрыть</button>`);
  }

  // ---------------- фонтан: монетки → лайки ----------------
  // 100 ❤️ за раз; первый обмен за день — 100 монеток, каждый следующий в полтора раза дороже, назавтра снова 100
  const EX_LK = 100;
  const FNT_SVG = `<svg viewBox="0 0 160 120" width="112" height="84"><g stroke="${OL}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M80 62 C62 40 38 52 32 84 M80 62 C98 40 122 52 128 84 M80 62 C70 50 56 58 54 84 M80 62 C90 50 104 58 106 84" fill="none" stroke="#6CC3F2" stroke-width="5"/><path d="M74 60 L86 60 L90 88 L70 88 Z" fill="#FFF6FA"/><path d="M80 58 C64 46 50 36 50 22 C50 6 72 2 80 17 C88 2 110 6 110 22 C110 36 96 46 80 58 Z" fill="#FF5FA2"/><path d="M12 84 Q80 98 148 84 L138 108 Q80 122 22 108 Z" fill="#FFD6E4"/><ellipse cx="80" cy="85" rx="68" ry="10" fill="#8FD8F2"/></g><path d="M59 22 Q59 13 68 13" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="24" cy="40" r="9" fill="#FFD34D" stroke="${OL}" stroke-width="3.4"/><circle cx="138" cy="30" r="9" fill="#FFD34D" stroke="${OL}" stroke-width="3.4"/></svg>`;
  function exPrice(n) { const x = 100 * Math.pow(1.5, n), p = Math.pow(10, Math.max(0, Math.floor(Math.log10(x)) - 1)); return Math.round(x / p) * p; }
  function exDay() { const d = today(); if (Q.ex.d !== d) Q.ex = { d, n: 0, all: Q.ex.all || 0 }; return Q.ex; }
  function openFount() {
    const e = exDay(), p = exPrice(e.n), ok = F.coins >= p;
    ov(`<div class="fl-fnt"><div class="fl-fnt-ic">${FNT_SVG}</div><div class="fl-h">Фонтан сердечек</div><div class="fl-sub">Брось монетки — и они вернутся лайками. Лайки сразу попадают в игру: на салон, фоны и причёски.</div>
      <div class="fl-ex"><span>${fmt(p)} ${COIN}</span><em>➜</em><span class="h">${EX_LK} ❤️</span></div>
      <button class="btn big ${ok ? "" : "off"}" data-f="${ok ? "ex" : "exno"}">${ok ? "Бросить монетки" : `Не хватает ${fmt(p - F.coins)} монеток`}</button>
      <div class="fl-sub">${e.n ? `Сегодня уже +${fmt(e.n * EX_LK)} ❤️. ` : ""}Дальше сегодня: ${[1, 2, 3].map((i) => fmt(exPrice(e.n + i))).join(" → ")} монеток. Завтра цена снова ${exPrice(0)}.</div>
      <div class="fl-coins">У тебя ${fmt(F.coins)} ${COIN} · ${fmt(api.likes())} ❤️</div></div><button class="btn link" data-f="ovclose">Закрыть</button>`);
  }
  function exchange() {
    const e = exDay(), p = exPrice(e.n); if (F.coins < p) return;
    F.coins -= p; e.n++; e.all += EX_LK; api.addLikes(EX_LK);
    closeOv(); hud(); save();
    toss();
    api.sfx && api.sfx("coins", { vol: 0.6 }); setTimeout(() => api.sfx && api.sfx("magic", { vol: 0.5 }), 650); api.haptic && api.haptic("success");
    setTimeout(() => { if (!isOpen) return; floaty3(FNT.x, 3.4, FNT.z, `+${EX_LK} ❤️`, "love"); }, 700);
    setTimeout(() => { if (isOpen && $("flOv").hidden && Math.hypot(K.x - FNT.x, K.z - FNT.z) < 4) openFount(); }, 2300);
  }

  // ---------------- кораблик с большими заказами ----------------
  const BOATS = [["💒", "Свадьба в городе", "Гости уже едут, а столы без цветов!"], ["🎂", "Именины подруги бабы Зои", "Весь салон скинулся ей на цветы"], ["🎓", "Праздник в школе", "Вера Павловна просит украсить сцену"],
    ["🎤", "Концерт на площади", "Певице нужны букеты, и побольше"], ["🏥", "Цветы для медсестёр", "Ирина хочет поздравить всё отделение"], ["📸", "Съёмка у Снежаны", "Нужен цветочный фон от пола до потолка"],
    ["🚕", "Юбилей таксопарка", "Рустам везёт цветы всем жёнам водителей"], ["🏠", "Новоселье", "У новой соседки Тамары пока пусто на подоконниках"], ["🎨", "Выставка Алисы", "Художнице нужны цветы у каждой картины"]];
  const boatHere = () => !!Q.boat && !(Q.boat.back > now());
  function newBoat() {
    const total = Math.max(8, Math.min(90, Math.round(D.plots.length * (YIELD + D.yld) * 0.6))), kinds = D.tier === 1 ? 1 : D.tier < 5 ? 2 : 3;
    const pool = Array.from({ length: D.tier }, (_, i) => D.tier - i), ts = [pool.splice(D.tier > 2 && Math.random() < 0.4 ? 1 : 0, 1)[0]];
    while (ts.length < kinds) ts.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    const w = kinds === 1 ? [1] : kinds === 2 ? [0.45, 0.55] : [0.35, 0.35, 0.3];
    let k = Math.floor(Math.random() * BOATS.length); if (Q.boat && k === Q.boat.k) k = (k + 1) % BOATS.length;
    Q.boat = { k, need: ts.sort((a, b) => b - a).map((t, i) => [t, Math.max(3, Math.round(total * w[i]))]), got: {}, back: 0, lk: 20 + Math.min(40, D.tier * 4) };
    return Q.boat;
  }
  const boatPay = (b) => Math.round(flSum(b.need) * D.priceMul * 1.5 * QD.boat * QD.all);
  const boatLeft = (b) => b.need.reduce((a, [t, n]) => a + n - (b.got[t] || 0), 0);
  function openBoat() {
    if (!Q.boat) newBoat();
    const b = Q.boat;
    if (!boatHere()) return ov(`<div class="fl-h">⛵ Кораблик в пути</div><div class="fl-sub">Вернётся с новым заказом через ${dur((b.back - now()) / 1000)}. А пока можно вырастить цветы про запас.</div><button class="btn link" data-f="ovclose">Закрыть</button>`);
    const B = BOATS[b.k], can = b.need.some(([t, n]) => (b.got[t] || 0) < n && F.inv[t] > 0);
    let h = `<div class="fl-h">${B[0]} ${B[1]}</div><div class="fl-sub">${B[2]}${/[.!?]$/.test(B[2]) ? "" : "."} Грузить можно по частям — кораблик подождёт.</div><div class="fl-list">`;
    for (const [t, n] of b.need) { const g = b.got[t] || 0; h += `<div class="fl-row ${g >= n ? "on" : ""}">${icon(t, 40)}<div class="fl-rt"><b>${FL[t - 1].name}</b><small>в сумке ${F.inv[t] || 0}</small><span class="fl-pr"><i style="width:${Math.round(g / n * 100)}%"></i><em>${g}/${n}</em></span></div></div>`; }
    h += `</div><div class="fl-coins">Заплатят ${fmt(boatPay(b))} ${COIN} и +${b.lk} ❤️</div><div class="fl-btns"><button class="btn big ${can ? "" : "off"}" data-f="${can ? "load" : ""}">${can ? "🧺 Погрузить цветы" : "Нужных цветов пока нет"}</button>
      <button class="btn mini" data-f="boatno">Другой заказ (через 10 минут)</button></div><button class="btn link" data-f="ovclose">Закрыть</button>`;
    ov(h);
  }
  function loadBoat() {
    const b = Q.boat; if (!b || !boatHere()) return;
    let k = 0;
    for (const [t, n] of b.need) { const c = Math.min(n - (b.got[t] || 0), F.inv[t] || 0); if (c > 0) { k += c; b.got[t] = (b.got[t] || 0) + c; F.inv[t] -= c; if (!(F.inv[t] > 0)) delete F.inv[t]; } }
    if (!k) return;
    boatFill(); api.sfx && api.sfx("pop", { vol: 0.5 }); api.haptic && api.haptic("light");
    if (boatLeft(b) > 0) { toast(`Погрузили ${k} ${plural(k, "цветок", "цветка", "цветов")}. Осталось ${boatLeft(b)}`); hud(); save(); return openBoat(); }
    const c = boatPay(b); F.coins += c; F.earned += c; Q.trips++; api.addLikes(b.lk); b.back = now() + QD.boatMin * 60000; did("boat");
    closeOv(); hud(); save(); boatGo(1);
    api.sfx && api.sfx("fanfare", { vol: 0.55 }); api.confetti && api.confetti(60); api.haptic && api.haptic("success");
    floaty3(PIER.x + 1.6, 2.6, PIER.z2 - 1, `+${fmt(c)} ${COIN}`, "coin"); setTimeout(() => { if (isOpen) floaty3(PIER.x + 1.6, 2.2, PIER.z2 - 1, `+${b.lk} ❤️`, "love"); }, 500);
    say("Кораблик поплыл! Спасибо скажет весь город ⛵", 3800);
  }
  function skipBoat() {
    const b = Q.boat; if (!b || !boatHere()) return;
    for (const [t] of b.need) if (b.got[t]) F.inv[t] = (F.inv[t] || 0) + b.got[t];   // что уже погрузили — обратно в сумку
    newBoat(); Q.boat.back = now() + 600000; closeOv(); hud(); save(); boatGo(1); say("Кораблик поплыл за другим заказом — вернётся через 10 минут", 3400);
  }

  // ---------------- новость об обновлении: показать новое место ----------------
  function news() {
    if (!Q.seen) {
      Q.seen = 1; F.seeds[D.tier] = (F.seeds[D.tier] || 0) + 3; hud(); save();   // подарок за тупик с очередью
    }
    ov(`<div class="fl-intro"><div class="fl-shot"><img src="assets/quay.webp?v=20261225" alt="" onerror="this.parentNode.hidden=true"></div><div class="fl-h">За мостом — Набережная!</div>
      <div class="fl-new">${[["☕", "Кофейня", "сердечки на пенке"], ["💖", "Фонтан", "монетки → лайки"], ["⛵", "Кораблик", "большие заказы"], ["💧", "Полив", "цветы растут быстрее"], ["🦋", "Бабочки", "альбом и лайки"], ["🐾", "Кот Бутон", "приносит семена"]].map(([a, b, c]) => `<span><i>${a}</i><b>${b}</b><small>${c}</small></span>`).join("")}</div>
      <div class="fl-sub">А в лавке клиенты теперь просят те цветы, что у тебя уже есть. Лишние можно сдать у тележки.</div>
      <div class="fl-gift">${icon(D.tier, 30)} В подарок 3 пакета семян</div><button class="btn big" data-f="tour">Показать набережную</button><button class="btn link" data-f="ovclose">Потом</button></div>`, "intro");
  }
  function openLook() {
    ov(`<div class="fl-h">👗 Наряд Клавы</div><div class="fl-sub">В цветочном Клава может работать в форме или в своей одежде из гардероба.</div>
      <div class="fl-pick two"><button class="${F.look !== "own" ? "on" : ""}" data-f="look" data-v="uniform"><span class="fl-big">🌿</span><b>Форма цветочницы</b><small>фартук, рубашка, ободок</small></button>
      <button class="${F.look === "own" ? "on" : ""}" data-f="look" data-v="own"><span class="fl-big">👚</span><b>Моя одежда</b><small>как в гардеробе</small></button></div>
      <button class="btn big" data-f="wardrobe">👗 Открыть гардероб</button><button class="btn link" data-f="ovclose">Закрыть</button>`);
  }
  function intro() {
    ov(`<div class="fl-intro"><div class="fl-intro-ic">🌷</div><div class="fl-h">Клавин цветочный</div>
      <div class="fl-sub">Клава открывает цветочную лавку на острове! Сажай цветы, собирай букеты и продавай их героям сериала. Чем больше монеток — тем красивее цветы, теплицы и сама лавка.</div>
      <div class="fl-how"><span>👆 Веди пальцем по экрану — Клава пойдёт туда</span><span>🌱 Иди по грядкам — Клава сажает и собирает цветы</span><span>💐 Стол флориста — оформить букет</span></div>
      <button class="btn big" data-f="start">Начать!</button></div>`, "intro");
  }
  // обучение: куда идти дальше
  function goal() {
    if (F.tut === 1) return { x: CART.x, z: CART.z + 0.9 };
    if (F.tut === 2 || F.tut === 4) { const id = D.plots.find((p) => (F.tut === 2 ? plotState(p).k === "empty" : plotState(p).k === "ready")) || "m1_1"; return PLOTS[id]; }
    if (F.tut === 3) { const o = [...CL.values()][0]; return o ? { x: o.pos.x, z: o.pos.z } : null; }
    if (F.tut === 5) return { x: TABLE.x, z: TABLE.z + 0.9 };
    if (F.tut === 6 && F.carry) { const o = CL.get(F.carry.cid); return o ? { x: o.pos.x, z: o.pos.z } : null; }
    if (guide && F.tut >= 9) { if (Math.hypot(guide.x - K.x, guide.z - K.z) < 1.5) { const f = guide.cb; guide = null; if (f) f(); return null; } return guide; }
    return null;
  }
  function tutStep() {
    const T_ = {
      1: "Сначала семена! Подойди к тележке с семенами 🌱",
      2: "Теперь иди на полянку справа и пройди по грядкам — Клава посадит ромашки",
      3: "Ромашки растут минуту. Смотри — к лавке пришла первая клиентка!",
      4: "Ромашки выросли! Пройди по грядкам и собери их",
      5: "Цветов хватает! Подойди к столу флориста — оформим букет 💐",
      6: "Отнеси букет клиентке — она ждёт у лавки",
    };
    const el = $("flSay");
    if (!el || sayT) return;   // сейчас короткое сообщение — подсказка вернётся после него
    if (T_[F.tut]) { if (el.hidden || el.dataset.t !== String(F.tut)) { say(T_[F.tut]); el.dataset.t = String(F.tut); } }
    else el.hidden = true;
  }
  function tutDone() {
    ov(`<div class="fl-intro"><div class="fl-intro-ic">🎉</div><div class="fl-h">Первые монетки!</div>
      <div class="fl-sub">Теперь клиенты будут приходить сами — даже когда тебя нет (до ${D.q} в очереди). Покупай семена, а в «Стройке» — новые грядки, сорта, теплицы и украшения для лавки.</div>
      <button class="btn big" data-f="build">🛠 В «Стройку»</button><button class="btn link" data-f="ovclose">Дальше играть</button></div>`, "intro");
    if (!sayT) $("flSay").hidden = true;
  }

  function onClick(e) {
    const b = e.target.closest("[data-f]"); if (!b) return;
    const f = b.dataset.f;
    api.sfx && f !== "act" && api.sfx("click", { vol: 0.3 });
    switch (f) {
      case "close": close(); break;
      case "gl": api.shop(); break;
      case "build": openBuild(b.dataset.v); break;
      case "seeds": openSeeds(b.dataset.v); break;
      case "bulk": sellBulk(+b.dataset.t, +b.dataset.n); break;
      case "cmake": closeOv(); want = +b.dataset.id; goTo(TABLE.x + 0.2, TABLE.z + 0.95, () => atTable(true)); break;
      case "coffer": offerClient(+b.dataset.id); break;
      case "cbye": byeClient(+b.dataset.id); break;
      case "day": openDay(b.dataset.v); break;
      case "dayget": takeDay(b.dataset.v); break;
      case "ex": exchange(); break;
      case "exno": closeOv(); say("Монетки можно заработать в лавке, в кофейне и на кораблике 🌷", 3000); break;
      case "load": loadBoat(); break;
      case "boatno": skipBoat(); break;
      case "brew": brewTap(); break;
      case "tour": closeOv(); startTour(); break;
      case "boost": if (b.dataset.k) buyBoost(b.dataset.k); else openBoosts(); break;   // кнопка сбоку — окно, в окне — покупка
      case "look": if (b.dataset.v) { F.look = b.dataset.v; save(); lookChanged(); openLook(); } else openLook(); break;
      case "wardrobe": closeOv(); if (F.look !== "own") { F.look = "own"; save(); } pause(); api.wardrobe(); break;
      case "zoom": F.zoom = F.zoom ? 0 : 1; save(); break;
      case "tskip": if (api.skip) { api.skip(600000); for (const id in PM) updatePlot(id, true); if (catchUp()) syncClients(); hud(); toast("⏩ +10 минут"); } break;
      case "seedpick": openSeedPick(); break;
      case "sel": F.sel = +b.dataset.t; closeOv(); hud(); save(); break;
      case "seed": buySeeds(+b.dataset.t, +b.dataset.n); break;
      case "up": buyUp(b.dataset.id, false, b.dataset.w === "town"); break;
      case "upgl": {   // за 💎 — второе нажатие подтверждает (дорогие улучшения не купить случайно)
        const town = b.dataset.w === "town", u = (town ? TUBY : UPBY)[b.dataset.id]; if (!u) break;
        if (b.dataset.sure !== "1") {
          b.dataset.sure = "1"; b.classList.add("sure"); b.innerHTML = `Точно? ${u.gems} 💎`;
          setTimeout(() => { if (b.isConnected) { b.dataset.sure = ""; b.classList.remove("sure"); b.innerHTML = `${u.gems} 💎`; } }, 2600);
          break;
        }
        buyUp(u.id, true, town); break;
      }
      case "act": doAct(); break;
      case "ovclose": closeOv(); break;
      case "start": closeOv(); F.tut = 1; save(); tutStep(); break;
    }
  }

  // прогресс для сохранений: только растёт
  function prog(f, q) {
    const n = f && f.up ? Object.keys(f.up).filter((k) => UPBY[k]).length : 0, m = q && q.up ? Object.keys(q.up).filter((k) => TUBY[k]).length : 0;
    return (n + m) * 100000 + (f && f.up ? Math.min(99999, Math.floor(Number(f.sold) || 0)) : 0);
  }

  window.KlavaFlowers = {
    init: (a) => { api = a; }, open, close, resume, isOpen: () => isOpen, fix, fixQ, prog, refresh: () => { if (isOpen && F) { hud(); } },
    UP, FL, TU, BF,
    dbg: () => (api && api.test ? { K, F, D, CL, Q, QD, GU, cam, R, scene, PM, api, load: (f, q) => { api.S().fl = fix(f); api.S().quay = fixQ(q); st(); }, swapStale, newOrder, healQueue, freeInv, soonInv, waits, pay, cupPay, boatPay, newBoat, exPrice, day, did, addClient, addGuest, syncClients, syncGuests, atBar, brewTap, near: () => near(0.1, false), put: (x, z) => { K.x = x; K.z = z; target = null; route = []; camPos = null; }, open: { openBuild, openSeeds, openDay, openFount, openBoat, openClient, news }, startTour, spawnFly, get fly() { return fly; }, get cat() { return cat; }, get brew() { return brew; }, findPath, blocked, hits, go: (x, z) => goTo(x, z, null), table: () => goTo(TABLE.x + 0.2, TABLE.z + 0.95, () => atTable(true)) } : null),   // только для ?test
  };
})();

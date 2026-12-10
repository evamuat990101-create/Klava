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
  const CAT_ICON = { plot: "🌱", var: "🌷", shop: "🏪", speed: "💧", yield: "🐝", wrap: "🎀", gh: "🏡" };

  // герои-клиенты (картинки из сериала, как во вкладке «Герои»)
  const HEROES = [
    { id: "zoya", name: "Баба Зоя", dat: "бабе Зое", img: "ch_zoya.webp", w: 224, h: 644, H: 1.95,
      hi: ["Клавдия, мне к юбилею салона. Чтоб красиво, как ты!", "Внучке на выпускной, только посвежее!"], bye: "Ох, красота! Сорок лет такой не видела" },
    { id: "stas", name: "Стас", dat: "Стасу", img: "ch_stas.webp", w: 191, h: 650, H: 2.18,
      hi: ["Букет для Снежаны! Только быстро, она уже снимает сторис", "Мне извиниться… Нужен очень красивый букет"], bye: "Спасибо! Снежана будет в восторге… надеюсь" },
    { id: "snezhana", name: "Снежана", dat: "Снежане", img: "ch_snezhana.webp", w: 202, h: 655, H: 2.08,
      hi: ["Мне что-нибудь эстетичное, для фона в сторис!", "Нужен букет под цвет маникюра"], bye: "Идеально! Отмечу тебя в сторис 💅" },
    { id: "misha", name: "Миша", dat: "Мише", img: "ch_misha.webp", w: 213, h: 656, H: 2.12,
      hi: ["Срочная доставка на свидание! Кто-то влюбился…", "Заказ из кафе: на каждый столик по букету"], bye: "Успею! Спасибо, Клава!" },
    { id: "zhora", name: "Жора", dat: "Жоре", img: "ch_zhora.webp", w: 230, h: 484, H: 1.0,
      hi: ["Цветочки! Цветочки для Клавы!", "Жора хочет букет! Жора заплатит!"], bye: "Красота! Красота!" },
  ];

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
      if (D.plots.includes(id) && p && FL[p.t - 1] && p.t <= D.tier) n.plots[id] = { t: p.t, s: num(p.s, 0), d: Math.max(1000, num(p.d, 60000)) };
    }
    if (Array.isArray(f.cl)) n.cl = f.cl.filter((c) => c && FL[c.t - 1] && c.n > 0 && HEROES[c.h]).slice(0, 9).map((c) => ({ id: num(c.id, 0), h: c.h, t: c.t, n: Math.min(12, c.n) }));
    n.cid = Math.max(num(f.cid, 0), ...n.cl.map((c) => c.id), 0);
    if (f.carry && FL[f.carry.t - 1]) n.carry = { cid: num(f.carry.cid, 0), t: f.carry.t, n: Math.min(12, num(f.carry.n, 3)) };
    if (n.carry && !n.cl.some((c) => c.id === n.carry.cid)) { n.inv[n.carry.t] = (n.inv[n.carry.t] || 0) + n.carry.n; n.carry = null; }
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
  let F = null, D = null;   // F — S.fl, D — что дают купленные улучшения
  function st() { const S = api.S(); if (!S.fl || S.fl.v !== 1) S.fl = fix(S.fl); F = S.fl; D = derive(F); return F; }
  const now = () => (api.now ? api.now() : Date.now());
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
  function pay(c) { return Math.round(c.n * FL[c.t - 1].val * D.priceMul * (F.fairTo > now() ? 1.5 : 1)) + 1; }
  function newOrder() {
    const have = new Set();
    for (const id in F.plots) have.add(F.plots[id].t);
    for (const t in F.inv) if (F.inv[t] >= 3) have.add(+t);   // остатки по 1–2 цветка не в счёт
    let ts = [...have].filter((t) => t <= D.tier).sort((a, b) => b - a).slice(0, 3);
    if (!ts.length) ts = [1];
    const r = Math.random(), t = ts[ts.length === 1 || r < 0.5 ? 0 : ts.length === 2 || r < 0.8 ? 1 : 2];
    return { t, n: 3 + Math.floor(Math.random() * (D.sizeMax - 2)) };
  }
  function addClient(force) {
    if (F.cl.length >= D.q) return null;
    const busy = new Set(F.cl.map((c) => c.h));
    const free = HEROES.map((h, i) => i).filter((i) => !busy.has(i));
    const o = force || newOrder();
    const h = force && force.h != null ? force.h : free.length ? free[Math.floor(Math.random() * free.length)] : Math.floor(Math.random() * HEROES.length);
    const c = { id: ++F.cid, h, t: o.t, n: o.n };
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
          <button data-f="look"><i>👗</i>Наряд</button>
          <button data-f="zoom"><i>🔍</i>Вид</button>
          ${api.test ? `<button data-f="tskip"><i>⏩</i>+10 мин</button>` : ""}
        </div>
        <div class="fl-boosts" id="flBoosts"></div>
        <button class="fl-seed" data-f="seedpick" id="flSeed"></button>
        <button class="fl-act" id="flAct" data-f="act" hidden></button>
        <div class="fl-say" id="flSay" hidden></div>
        <div class="fl-joy" id="flJoy" hidden><i></i></div>
        <div id="flLabels"></div>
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
    stopLoop();
    closeOv();
    if (F) { F.at = now(); api.save(); }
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
    scene.add(new T.HemisphereLight(0xFFFFFF, 0xBFE3C4, 1.7));
    const sun = new T.DirectionalLight(0xFFF2E2, 1.6); sun.position.set(-6, 14, 9); scene.add(sun);
    initMats();
    await loadHeroes();
    progress(0.7, "Наряжаю Клаву…");
    buildWorld();
    await makeKlava();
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
    rescue();
    rebuildDyn();
    syncClients(true);
    lookChanged();
    resize();
    hud();
    startLoop();
    if (F.tut === 0) intro();
    else tutStep();
  }
  // камера: на узком экране телефона — дальше, чтобы по ширине было видно ~8 метров острова
  let camD = 15, VW = 1, VH = 1;
  function resize() {
    if (!R) return;
    VW = scr.clientWidth || window.innerWidth; VH = scr.clientHeight || window.innerHeight;
    R.setSize(VW, VH, false); cam.aspect = VW / VH; cam.updateProjectionMatrix();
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
  const QUEUE = Array.from({ length: 9 }, (_, k) => ({ x: 1.5 + 0.92 * k, z: -2.7 + 0.36 * k }));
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
    path([[ENTRY.x, ENTRY.z], [8, -0.6], [4.4, -1.6], [1.5, -2.7]], 1.4); path([[m3.x, m3.z + 1.9], [-7.6, -1.6]], 1.1);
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
    const br = []; for (let i = 0; i < 7; i++) br.push(part(box(0.42, 0.08, 1.5), i % 2 ? "#D9A877" : "#C99A6E", [ENTRY.x + 0.1 + i * 0.45, 0.02, ENTRY.z]));
    for (const dz of [-0.75, 0.75]) br.push(part(box(3.2, 0.1, 0.08), "#B07B52", [ENTRY.x + 1.45, 0.5, ENTRY.z + dz]));
    world.add(mesh(merge(br)));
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
      PM[id] = { g, k: "", t: 0, f: [], sp, bob: Math.random() * 6 };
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
  }
  function updatePlot(id, force) {
    const P = PM[id]; if (!P) return;
    const s = plotState(id);
    const stage = s.k === "empty" ? "e" : s.k === "ready" ? "r" + s.t : s.p < 0.34 ? "s" : "b" + s.t;
    P.sp.visible = s.k === "ready";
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
  const KH = 2.15, KW = KH * 1004 / 2520;
  const imgCache = {};
  async function dataUrl(src) {
    if (imgCache[src]) return imgCache[src];
    const r = await fetch(src); const b = await r.blob();
    imgCache[src] = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); });
    return imgCache[src];
  }
  async function inlineImages(svg) {
    const srcs = [...new Set([...svg.matchAll(/href="(assets\/[^"]+)"/g)].map((m) => m[1]))];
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
    if (back) {
      let g = P("M 222,1150 L 562,1150 L 562,1198 L 222,1198 Z", AD, OL, 8);
      g += P("M 392,1174 C 330,1110 290,1130 300,1176 C 306,1214 350,1212 392,1174 Z", A) + P("M 392,1174 C 454,1110 494,1130 484,1176 C 478,1214 434,1212 392,1174 Z", A);
      g += P("M 384,1182 L 354,1268 L 374,1262 L 386,1282 Z", A) + P("M 400,1182 L 430,1268 L 410,1262 L 398,1282 Z", A) + C(392, 1174, 16, AD);
      return g;
    }
    let g = "";
    for (const [a, b] of [[[328, 972], [340, 860]], [[456, 972], [444, 860]]]) g += P(`M ${a[0]},${a[1]} L ${b[0]},${b[1]}`, "none", OL, 24) + P(`M ${a[0]},${a[1]} L ${b[0]},${b[1]}`, "none", A, 12);
    g += P("M 310,966 Q 392,952 474,966 L 482,1146 L 548,1160 Q 560,1172 560,1196 L 572,1690 Q 574,1768 500,1772 L 284,1772 Q 210,1768 212,1690 L 224,1196 Q 224,1172 236,1160 L 302,1146 Z", A);
    g += P("M 226,1150 L 558,1150 L 560,1200 L 224,1200 Z", AD, OL, 8);
    g += P("M 226,1172 L 190,1186 M 558,1172 L 594,1186", "none", OL, 20) + P("M 226,1172 L 190,1186 M 558,1172 L 594,1186", "none", AD, 10);
    for (const x of [290, 494]) g += P(`M ${x},1226 Q ${x + (x < 392 ? -10 : 10)},1480 ${x + (x < 392 ? -16 : 16)},1740`, "none", AD, 7);
    g += P("M 300,1320 L 484,1320 L 480,1470 Q 478,1498 450,1500 L 334,1500 Q 306,1498 304,1470 Z", AL, OL, 8);
    g += P("M 318,1340 L 466,1340", "none", AD, 5, 'stroke-dasharray="12 12"');
    g += daisy(392, 1420, 44) + daisy(350, 1046, 26) + P("M 380,1040 q 30,-26 60,0", "none", AD, 6);
    g += P("M 330,990 Q 392,980 454,990", "none", "#FFFFFF", 8, 'opacity="0.55"');
    return g;
  }
  function klavaOpts() {
    const o = { full: true, view: "-110 -190 1004 2520", mood: "normal", aura: 0 };
    if (F.look !== "own") Object.assign(o, { wear: UNIFORM, head: null, overBody: apron(false), overBack: apron(true) });
    return api.opts(o);
  }
  async function makeKlava() {
    if (!klava) {
      klava = new T.Group(); scene.add(klava);
      const geo = new T.PlaneGeometry(KW, KH); geo.translate(0, KH / 2, 0);
      const mat = paperMat(null);
      const pl = new T.Mesh(geo, mat); pl.rotation.x = -0.32; pl.name = "paper"; klava.add(pl);
      kShadow = addShadow(scene, 0, 0, 0.55); kShadow.scale.set(1, 0.6, 1);
      bouquet = new T.Mesh(new T.PlaneGeometry(0.62, 0.78), paperMat(null));
      bouquet.geometry.translate(0, 0.39, 0); bouquet.position.set(0.32, 0.72, 0.12); bouquet.rotation.x = -0.32; bouquet.visible = false; klava.add(bouquet);
      klava.position.set(SPAWN.x, 0, SPAWN.z);
    }
    const o = klavaOpts(), key = JSON.stringify(o);
    if (key === kKey) return;
    kKey = key;
    const A = window.KlavaArt;
    const [cf, cb] = await Promise.all([svgCanvas(A.klavaSVG(o), 512, 1285), svgCanvas(A.klavaBackSVG(o), 512, 1285)]);
    if (kFront) kFront.dispose(); if (kBack) kBack.dispose();
    kFront = tex(cf); kBack = tex(cb);
    const pl = klava.getObjectByName("paper"); pl.material.map = facing.back ? kBack : kFront; pl.material.needsUpdate = true;
  }
  function lookChanged() { if (built) makeKlava().catch((e) => console.warn("klava tex", e)); }
  // букет в руках: бумажный кулёк с цветами нужного сорта
  const bqCache = {};
  function bouquetTex(t) {
    if (bqCache[t]) return bqCache[t];
    const c = canvas(256, 320), x = c.getContext("2d"), f = FL[t - 1];
    x.lineJoin = "round"; x.lineWidth = 6; x.strokeStyle = OL;
    const heads = [[128, 92], [84, 108], [172, 108], [106, 66], [152, 66], [128, 130]];
    for (const [hx, hy] of heads) {
      x.fillStyle = "#5DBB63"; x.beginPath(); x.ellipse(hx - 14, hy + 26, 10, 22, -0.6, 0, Math.PI * 2); x.fill(); x.stroke();
    }
    for (const [hx, hy] of heads) { x.fillStyle = f.c; x.beginPath(); x.arc(hx, hy, 30, 0, Math.PI * 2); x.fill(); x.stroke(); x.fillStyle = f.m; x.beginPath(); x.arc(hx, hy, 11, 0, Math.PI * 2); x.fill(); }
    x.fillStyle = D && D.has.wrap1 ? "#E8C9A0" : "#FFE3EE"; x.beginPath(); x.moveTo(40, 130); x.lineTo(216, 130); x.lineTo(140, 308); x.lineTo(116, 308); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = "rgba(46,37,48,0.25)"; x.lineWidth = 4; x.beginPath(); x.moveTo(90, 140); x.lineTo(124, 290); x.moveTo(166, 140); x.lineTo(132, 290); x.stroke();
    x.fillStyle = "#FF5FA2"; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.ellipse(108, 214, 22, 13, -0.4, 0, Math.PI * 2); x.fill(); x.stroke(); x.beginPath(); x.ellipse(148, 214, 22, 13, 0.4, 0, Math.PI * 2); x.fill(); x.stroke();
    x.beginPath(); x.arc(128, 216, 9, 0, Math.PI * 2); x.fill(); x.stroke();
    return (bqCache[t] = tex(c));
  }
  // клиенты
  const heroTex = {};
  async function loadHeroes() {
    const ld = new T.TextureLoader();
    await Promise.all(HEROES.map((h) => new Promise((ok) => {
      ld.load(h.img + "?v=" + VER, (t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; heroTex[h.id] = t; ok(); }, undefined, () => ok());
    })));
  }
  const CL = new Map();   // id → { o (Group), data, pos, tgt, st, flip, t0 }
  function clientMesh(h) {
    const H = HEROES[h], g = new T.Group(), w = H.H * H.w / H.h;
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
        o = { o: clientMesh(c.h), c, pos: snap ? { x: q.x, z: q.z } : { x: ENTRY.x + 2.6, z: ENTRY.z }, st: "walk", flip: 1, said: !!snap };
        o.o.position.set(o.pos.x, 0, o.pos.z); CL.set(c.id, o);
      }
      o.c = c; o.tgt = q; if (o.st !== "leave") o.st = "walk";
    }
  }
  function dropClient(id, o) {
    scene.remove(o.o); CL.delete(id);
    if (o.bub) { o.bub.remove(); o.bub = null; }
    o.o.traverse((m) => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material !== M.shadow) m.material.dispose(); });
  }
  function clientLeave(id) {
    const o = CL.get(id); if (!o) return;
    o.st = "leave"; o.tgt = { x: ENTRY.x + 3, z: ENTRY.z };
  }

  // ---------------- управление ----------------
  const K = { x: SPAWN.x, z: SPAWN.z, vx: 0, vz: 0 };
  const facing = { back: false, flip: 1, sx: 1 };
  let joy = null, target = null, onArrive = null, busyUntil = 0, zoom = 0, camPos = null;
  function bindInput() {
    cv.addEventListener("pointerdown", (e) => {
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
    if (!rc.r) { rc.r = new T.Raycaster(); rc.v = new T.Vector2(); rc.plane = new T.Plane(new T.Vector3(0, 1, 0), 0); rc.hit = new T.Vector3(); }
    rc.v.set((px / VW) * 2 - 1, -(py / VH) * 2 + 1);
    rc.r.setFromCamera(rc.v, cam);
    // сначала — клиенты (по бумажной фигурке)
    const pls = []; for (const [id, o] of CL) if (o.st !== "leave") { const p = o.o.getObjectByName("paper"); p.userData.cid = id; pls.push(p); }
    const hit = rc.r.intersectObjects(pls, false)[0];
    if (hit) { const id = hit.object.userData.cid, o = CL.get(id); goTo(o.pos.x - 0.9, o.pos.z + 0.5, () => tapClient(id)); return; }
    if (!rc.r.ray.intersectPlane(rc.plane, rc.hit)) return;
    const X = rc.hit.x, Z = rc.hit.z;
    if (Math.hypot(X - CART.x, Z - CART.z) < 1.2) { goTo(CART.x + 0.4, CART.z + 1.1, () => openSeeds()); return; }
    if (Math.hypot(X - TABLE.x, Z - TABLE.z) < 1.2) { goTo(TABLE.x + 0.2, TABLE.z + 0.95, () => atTable(true)); return; }
    goTo(X, Z, null);
  }
  // путь по острову: A* по сетке 0,4 м в обход заборов, домов и деревьев, потом выпрямляем, где видно насквозь
  const NAV = { s: 0.4, x0: -13.2, z0: -26.8, w: 66, h: 84, g: null, dirty: true };
  let route = [];
  function hits(x, z, r) {
    if (((x - ISLE.cx) / (ISLE.rx - 0.9)) ** 2 + ((z - ISLE.cz) / (ISLE.rz - 0.9)) ** 2 > 1) return true;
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
  }
  const cellOf = (x, z) => [Math.floor((x - NAV.x0) / NAV.s), Math.floor((z - NAV.z0) / NAV.s)];
  const free = (i, j) => i >= 0 && j >= 0 && i < NAV.w && j < NAV.h && !NAV.g[j * NAV.w + i];
  const cellPt = (c) => ({ x: NAV.x0 + ((c % NAV.w) + 0.5) * NAV.s, z: NAV.z0 + (((c / NAV.w) | 0) + 0.5) * NAV.s });
  function nearestFree(i, j) {
    for (let r = 1; r <= 14; r++) {
      let best = null, bd = 1e9;
      for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== r || !free(i + di, j + dj)) continue;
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
    if (!free(si, sj)) { const n = nearestFree(si, sj); if (n) [si, sj] = n; }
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
    const pts = [];
    for (let c = goal; c !== start && c !== -1; c = from[c]) pts.push(cellPt(c));
    pts.reverse();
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
    const H = HEROES[c.h];
    if (F.carry && F.carry.cid === id) return deliver(id);
    const have = F.inv[c.t] || 0;
    say(`${H.name}: ${FL[c.t - 1].name.toLowerCase()} × ${c.n}. ${have >= c.n ? "Цветы есть — оформи букет за столом флориста" : `У тебя ${have} — нужно ещё ${c.n - have}`}`, 3500);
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
    saveT += dt; if (saveT > 20) { saveT = 0; F.at = now(); save(); }
    labelsT += dt; if (labelsT > 0.5) { labelsT = 0; slowTick(); }
    camera(dt);
    labels();
    R.render(scene, cam);
  }
  // заказ не собрать (таких цветов не хватает и они не растут) — через 2 минуты клиент просит другое
  function swapStale() {
    const t = now();
    for (const [id, o] of CL) {
      if (o.st !== "wait" || (F.carry && F.carry.cid === id)) { o.since = 0; continue; }
      const c = o.c;
      if ((F.inv[c.t] || 0) >= c.n || Object.values(F.plots).some((p) => p.t === c.t)) { o.since = 0; continue; }
      if (!o.since) { o.since = t; continue; }
      if (t - o.since < 120000) continue;
      const n = newOrder(); o.since = 0;
      if (n.t === c.t) continue;
      c.t = n.t; c.n = n.n;
      bubble(o, `А давай лучше ${FL[c.t - 1].name.toLowerCase()}, ${c.n} шт.?`, 3200);
      save();
    }
  }
  function slowTick() {
    if (api.S().fl !== F) { st(); rebuildDyn(); syncClients(true); hud(); }   // игра загрузила другую копию сохранения (облако, бот)
    for (const id in PM) updatePlot(id);
    if (F.tut === 3 && D.plots.some((id) => plotState(id).k === "ready")) { F.tut = 4; tutStep(); }
    if (F.tut >= 2) rescue();
    if (F.tut >= 9) swapStale();
    hudTimers();
  }
  function blocked(x, z) {
    const e = ((x - ISLE.cx) / (ISLE.rx - 0.9)) ** 2 + ((z - ISLE.cz) / (ISLE.rz - 0.9)) ** 2;
    return e > 1;
  }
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
    if (blocked(p.x, p.z)) {
      const ax = p.x - ISLE.cx, az = p.z - ISLE.cz, k = 1 / Math.sqrt((ax / (ISLE.rx - 0.9)) ** 2 + (az / (ISLE.rz - 0.9)) ** 2);
      p.x = ISLE.cx + ax * k; p.z = ISLE.cz + az * k;
    }
  }
  let walkPhase = 0, wasNear = {};
  function move(dt) {
    const SPEED = 4.3;
    let dx = 0, dz = 0;
    if (now() < busyUntil) { target = null; route = []; }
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
    if (target && moving && Math.hypot(K.x - prev.x, K.z - prev.z) < SPEED * dt * 0.15) {   // упёрлась в забор или дом
      target.stuck = (target.stuck || 0) + dt;
      if (target.stuck > 0.6) { const cb = onArrive, g = route.length ? route[route.length - 1] : target; target = null; route = []; onArrive = null; if (cb && Math.hypot(K.x - g.x, K.z - g.z) < 1.8) cb(); }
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
    if (F.carry) { bouquet.material.map = bouquetTex(F.carry.t); bouquet.position.x = 0.36 * Math.sign(facing.sx || 1); bouquet.position.z = facing.back ? -0.12 : 0.14; bouquet.position.y = 0.7 + bob; }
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
      else if (s.k === "grow") act = act || { k: "info", text: `${icon(s.t, 18)} ${FL[s.t - 1].name}: ещё ${dur(s.left)}` };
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
    showAct(act);
  }
  let actNow = "";
  function showAct(a) {
    const b = $("flAct"), key = a ? a.k + (a.text || "") + (a.id || "") : "";
    if (key === actNow) return; actNow = key;
    if (!a) { b.hidden = true; return; }
    b.hidden = false; b.dataset.k = a.k; b.dataset.id = a.id || "";
    b.className = "fl-act" + (a.k === "info" ? " info" : "");
    b.innerHTML = a.k === "cart" ? "🌱 Семена" : a.k === "table" ? "💐 Букет" : a.k === "client" ? "💬 Заказ" : a.text;
  }
  function doAct() {
    const b = $("flAct");
    if (b.dataset.k === "cart") openSeeds();
    else if (b.dataset.k === "table") atTable(true);
    else if (b.dataset.k === "client") tapClient(+b.dataset.id);
  }

  // ---------------- действия ----------------
  // что посадится: выбранные семена, а если их нет — самые дорогие из тех, что есть
  function selSeed() {
    if (F.seeds[F.sel] > 0 && F.sel <= D.tier) return F.sel;
    return Object.keys(F.seeds).map(Number).filter((k) => F.seeds[k] > 0 && k <= D.tier).sort((a, b) => b - a)[0] || 0;
  }
  function plant(id) {
    const tt = selSeed();
    if (!tt) { if (F.tut >= 2) say("Нет семян — купи у тележки 🌱", 2200); return; }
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
    floaty3(PLOTS[id].x, 1.2, PLOTS[id].z, `+${n} ${icon(p.t, 18)}`);
    api.sfx && api.sfx("sparkle", { vol: 0.35 }); api.haptic && api.haptic("light");
    wasNear[id] = true;   // не сажать тут же на этой грядке, пока Клава стоит на ней
    if (F.tut === 3 || F.tut === 4) { F.tut = 4; const c = F.cl[0]; if (c && (F.inv[c.t] || 0) >= c.n) { F.tut = 5; } tutStep(); }
    hud(); save();
  }
  let arranging = false;
  function atTable(tapped) {
    if (arranging) return;
    if (F.carry) { if (tapped) { const c = F.cl.find((x) => x.id === F.carry.cid); say(c ? `Букет готов — отнеси ${HEROES[c.h].dat}` : "Букет готов!", 2200); } return; }
    // первый заказ, который можно собрать (сначала — кто уже стоит в очереди)
    const vis = F.cl.filter((c) => CL.has(c.id) && CL.get(c.id).st !== "leave");
    const c = vis.find((x) => (F.inv[x.t] || 0) >= x.n);
    if (!c) {
      if (tapped || F.tut >= 5) {
        const w = vis[0];
        say(!F.cl.length ? "Пока нет заказов — клиенты скоро придут 🌸" : w ? `${HEROES[w.h].name} ждёт ${FL[w.t - 1].gen} × ${w.n}, у тебя ${F.inv[w.t] || 0}. Собери цветы на грядках` : "Клиенты уже идут 🌸", 3000);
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
      if ((F.inv[c.t] || 0) < c.n || !F.cl.includes(c)) return;
      F.inv[c.t] -= c.n; if (!F.inv[c.t]) delete F.inv[c.t];
      F.carry = { cid: c.id, t: c.t, n: c.n };
      facing.back = false;
      api.sfx && api.sfx("magic", { vol: 0.4 });
      if (F.tut <= 5) F.tut = 6;
      say(`Букет готов! Отнеси ${HEROES[c.h].dat} 💐`, 2600);
      tutStep(); hud(); save();
    }, 1600);
  }
  function deliver(cid) {
    const i = F.cl.findIndex((c) => c.id === cid); if (i < 0 || !F.carry) return;
    const c = F.cl[i], H = HEROES[c.h], coins = pay(c);
    F.cl.splice(i, 1); F.carry = null;
    F.coins += coins; F.sold++; F.earned += coins;
    const o = CL.get(cid);
    if (o) { floaty3(o.pos.x, 2.5, o.pos.z, `+${fmt(coins)} ${COIN}`, "coin"); bubble(o, H.bye, 2200); clientLeave(cid); }
    api.sfx && api.sfx("kaching", { vol: 0.6 }); api.haptic && api.haptic("success");
    if (F.tut < 9) { F.tut = 9; setTimeout(() => { if (isOpen) tutDone(); }, 1400); }
    syncClients(); hud(); save();
  }
  function buySeeds(t, n) {
    const cost = FL[t - 1].seed * n;
    if (F.coins < cost) { toast(`Не хватает ${fmt(cost - F.coins)} монеток`); return; }
    F.coins -= cost; F.seeds[t] = (F.seeds[t] || 0) + n; F.sel = t;
    api.sfx && api.sfx("coins", { vol: 0.45 });
    if (F.tut === 1) { F.tut = 2; closeOv(); tutStep(); }
    hud(); save(); if (!$("flOv").hidden) openSeeds();
  }
  function canBuy(u) { return !F.up[u.id] && u.req.every((r) => F.up[r]); }
  function buyUp(id, withGems) {
    const u = UPBY[id]; if (!u || !canBuy(u)) return;
    if (withGems) { if (!api.spend(u.gems)) return; }
    else { if (F.coins < u.coins) { toast(`Не хватает ${fmt(u.coins - F.coins)} монеток`); return; } F.coins -= u.coins; }
    F.up[id] = 1; D = derive(F);
    if (u.cat === "wrap") for (const k in bqCache) { bqCache[k].dispose(); delete bqCache[k]; }
    rebuildDyn(); syncClients(true);
    api.sfx && api.sfx("tada", { vol: 0.55 }); api.confetti && api.confetti(36); api.haptic && api.haptic("success");
    toast(`${CAT_ICON[u.cat]} ${u.name} — готово!`);
    save(); hud(); openBuild();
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
      const f = FX[i]; f.life -= dt; f.vy -= 6 * dt;
      f.m.position.x += f.vx * dt; f.m.position.y += f.vy * dt; f.m.position.z += f.vz * dt;
      if (f.life <= 0) { scene.remove(f.m); f.m.material.dispose(); f.m.geometry.dispose(); FX.splice(i, 1); }
    }
    for (const c of CLOUDS) { c.position.x += dt * 0.4; if (c.position.x > 32) c.position.x = -32; }
    for (const b of BUTTERFLIES) {
      const u = b.userData; u.a += dt * u.sp;
      b.position.set(u.cx + Math.cos(u.a) * u.r, 0.9 + Math.sin(u.a * 3) * 0.25, u.cz + Math.sin(u.a * 1.3) * u.r * 0.6);
      b.rotation.y = -u.a;
      for (const w of b.children) w.rotation.z = w.userData.s * Math.sin(t * 18) * 0.7;
    }
    for (const b of BEES) { const u = b.userData; u.a += dt * 2.2; b.position.set(u.cx + Math.cos(u.a) * u.r, 0.9 + Math.sin(u.a * 4) * 0.15, u.cz + Math.sin(u.a) * u.r * 0.7); }
    for (const id in PM) { const P = PM[id]; if (P.k[0] === "r") { P.bob += dt * 3; for (const m of P.f) m.rotation.z = Math.sin(P.bob) * 0.035; P.sp.material.rotation = t; P.sp.scale.setScalar(0.55 + Math.sin(P.bob * 1.5) * 0.12); } }
    // клиенты идут к своему месту, ждут, уходят
    for (const [id, o] of CL) {
      const dx = o.tgt.x - o.pos.x, dz = o.tgt.z - o.pos.z, d = Math.hypot(dx, dz);
      const pl = o.o.getObjectByName("paper");
      if (d > 0.05) {
        const s = Math.min(d, dt * 2.6); o.pos.x += (dx / d) * s; o.pos.z += (dz / d) * s;
        if (Math.abs(dx) > 0.1) o.flip = dx > 0 ? 1 : -1;
        pl.position.y = Math.abs(Math.sin(t * 10 + id)) * 0.09;
      } else {
        pl.position.y = 0;
        if (o.st === "walk") { o.st = "wait"; o.flip = -1; if (!o.said) { o.said = true; const H = HEROES[o.c.h]; bubble(o, H.hi[o.c.id % H.hi.length], 3200); } }
        else if (o.st === "leave") { dropClient(id, o); syncClients(); continue; }
      }
      pl.scale.x += (o.flip - pl.scale.x) * Math.min(1, dt * 10);
      o.o.position.set(o.pos.x, 0, o.pos.z);
    }
    // стрелка к цели обучения
    const g = goal();
    if (g) {
      const dx = g.x - K.x, dz = g.z - K.z, d = Math.hypot(dx, dz);
      arrow.visible = d > 2.2; goalRing.visible = true;
      arrow.position.set(K.x + (dx / d) * 1.1, 0.12 + Math.sin(t * 5) * 0.05, K.z + (dz / d) * 1.1); arrow.rotation.y = Math.atan2(-dx, -dz);
      goalRing.position.set(g.x, 0.04, g.z); goalRing.rotation.z = t * 0.8; goalRing.scale.setScalar(1 + Math.sin(t * 4) * 0.06);
    } else { arrow.visible = false; goalRing.visible = false; }
  }
  const PITCH = (48 * Math.PI) / 180;
  function camera(dt) {
    const d = camD * (F.zoom ? 1.6 : 1), tx = K.x * 0.85, tz = K.z - 0.6;
    const want = { x: tx, y: 0.6 + d * Math.sin(PITCH), z: tz + d * Math.cos(PITCH) };
    if (!camPos) camPos = Object.assign({}, want);
    const k = 1 - Math.exp(-dt * 5);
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
  function labels() {
    const box = $("flLabels"), seen = new Set();
    for (const [id, o] of CL) {
      if (o.st === "leave") continue;
      seen.add(id);
      let el = LB.get(id);
      const H = HEROES[o.c.h], ok = (F.inv[o.c.t] || 0) >= o.c.n, mine = F.carry && F.carry.cid === id;
      const html = `${icon(o.c.t, 20)}<b>×${o.c.n}</b>${mine ? "<em>💐</em>" : ok ? "<em>✓</em>" : ""}`;
      if (!el) { el = document.createElement("div"); el.className = "fl-ord"; box.appendChild(el); LB.set(id, el); }
      if (el._h !== html) { el.innerHTML = html; el._h = html; el.classList.toggle("ok", ok || !!mine); }
      const p = toScreen(o.pos.x, H.H + 0.45, o.pos.z);
      el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%)`;
      if (o.bub) {
        if (now() > o.bubTo) { o.bub.remove(); o.bub = null; }
        else { const q = toScreen(o.pos.x, H.H + 1.05, o.pos.z); o.bub.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -100%)`; }
      }
    }
    for (const [id, el] of LB) if (!seen.has(id)) { el.remove(); LB.delete(id); }
    for (const [id, o] of CL) if (o.st === "leave" && o.bub) { if (now() > o.bubTo) { o.bub.remove(); o.bub = null; } else { const H = HEROES[o.c.h], q = toScreen(o.pos.x, H.H + 0.6, o.pos.z); o.bub.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -100%)`; } }
    // всплывашки «+5 🌼», «+24 монетки»
    for (let i = FLO.length - 1; i >= 0; i--) {
      const f = FLO[i], age = (performance.now() - f.t0) / 1000;
      if (age > 1.3) { f.el.remove(); FLO.splice(i, 1); continue; }
      const p = toScreen(f.x, f.y + age * 0.9, f.z);
      f.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; f.el.style.opacity = String(Math.min(1, 2.2 - age * 1.7));
    }
    if (BAR) {
      const k = (performance.now() - BAR.t0) / BAR.ms;
      if (k >= 1) { BAR.el.remove(); BAR = null; }
      else { const p = toScreen(BAR.x, BAR.y, BAR.z); BAR.el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`; BAR.el.firstChild.style.width = Math.round(k * 100) + "%"; }
    }
  }
  function bubble(o, text, ms) {
    if (o.bub) o.bub.remove();
    const el = document.createElement("div"); el.className = "fl-bub"; el.textContent = text;
    $("flLabels").appendChild(el); o.bub = el; o.bubTo = now() + ms;
  }
  const FLO = [];
  function floaty3(x, y, z, html, cls) {
    const el = document.createElement("div"); el.className = "fl-flo " + (cls || ""); el.innerHTML = html;
    $("flLabels").appendChild(el); FLO.push({ el, x, y, z, t0: performance.now() });
  }
  let BAR = null;
  function bar(x, y, z, ms) {
    if (BAR) BAR.el.remove();
    const el = document.createElement("div"); el.className = "fl-bar"; el.innerHTML = "<i></i>";
    $("flLabels").appendChild(el); BAR = { el, x, y, z, ms, t0: performance.now() };
  }

  // ---------------- интерфейс ----------------
  function hud() {
    if (!scr) return;
    $("flCoins").textContent = fmt(F.coins);
    $("flGl").textContent = fmt(api.gl());
    $("flLv").textContent = `сорта ${D.tier}/${FL.length} · стройка ${D.n}/${UP.length}`;
    const bag = Object.keys(F.inv).map(Number).filter((t) => F.inv[t] > 0).sort((a, b) => b - a);
    $("flBag").innerHTML = (F.carry ? `<span class="carry">💐 ${icon(F.carry.t, 16)}×${F.carry.n}</span>` : "") + bag.map((t) => `<span>${icon(t, 18)}<b>${F.inv[t]}</b></span>`).join("");
    const t = selSeed() || F.sel, n = F.seeds[t] || 0;
    $("flSeed").innerHTML = `<span class="fl-seed-ic">${icon(t, 30)}</span><span class="fl-seed-t"><b>${n}</b><small>семян</small></span>`;
    $("flSeed").classList.toggle("empty", !n);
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

  function openSeeds() {
    let h = `<div class="fl-h">🌱 Семена</div><div class="fl-sub">Один пакет — одна грядка. С грядки — ${YIELD + D.yld} цветов. Выбранные семена Клава сажает, когда идёт по пустой грядке.</div><div class="fl-list">`;
    for (let t = 1; t <= FL.length; t++) {
      const f = FL[t - 1], open = t <= D.tier;
      if (!open && t > D.tier + 1) break;
      h += `<div class="fl-row ${open ? "" : "lock"} ${F.sel === t ? "on" : ""}">${icon(t, 40)}<div class="fl-rt"><b>${f.name}</b><small>растут ${growText(t)} · цветок ${f.val} ${COIN} · пакет ${f.seed} ${COIN}</small><small>${open ? `у тебя: ${F.seeds[t] || 0}` : "🔒 новый сорт — в «Стройке»"}</small></div>`;
      if (open) h += `<div class="fl-bb">${[1, 5, 10].map((n) => `<button class="${F.coins >= f.seed * n ? "" : "no"}" data-f="seed" data-t="${t}" data-n="${n}">×${n}<small>${fmt(f.seed * n)}</small></button>`).join("")}</div>`;
      h += `</div>`;
    }
    h += `</div><div class="fl-coins">У тебя ${fmt(F.coins)} ${COIN}</div><button class="btn link" data-f="ovclose">Закрыть</button>`;
    ov(h);
  }
  function openSeedPick() {
    const own = Object.keys(F.seeds).map(Number).filter((t) => F.seeds[t] > 0 && t <= D.tier).sort((a, b) => b - a);
    if (!own.length) { say("Семян нет — купи у тележки 🌱", 2400); return; }
    ov(`<div class="fl-h">Что сажать?</div><div class="fl-pick">${own.map((t) => `<button class="${F.sel === t ? "on" : ""}" data-f="sel" data-t="${t}">${icon(t, 44)}<b>${FL[t - 1].name}</b><small>${F.seeds[t]} шт · ${growText(t)}</small></button>`).join("")}</div><button class="btn link" data-f="ovclose">Закрыть</button>`);
  }
  function openBuild() {
    const can = UP.filter(canBuy), next = UP.filter((u) => !F.up[u.id] && !canBuy(u)).slice(0, 4);
    let h = `<div class="fl-h">🛠 Стройка</div><div class="fl-sub">Готово ${D.n} из ${UP.length}. Покупай за монетки или сразу за 💎.</div><div class="fl-list">`;
    for (const u of can) {
      const ok = F.coins >= u.coins;
      h += `<div class="fl-row up"><div class="fl-ui">${u.eff.tier ? icon(u.eff.tier, 38) : CAT_ICON[u.cat]}</div><div class="fl-rt"><b>${u.name}</b><small>${u.desc}</small></div>
        <div class="fl-bb v"><button class="${ok ? "" : "no"}" data-f="up" data-id="${u.id}">${fmt(u.coins)} ${COIN}</button><button class="gl" data-f="upgl" data-id="${u.id}">${u.gems} 💎</button></div></div>`;
    }
    for (const u of next) h += `<div class="fl-row lock"><div class="fl-ui">🔒</div><div class="fl-rt"><b>${u.name}</b><small>Сначала: ${u.req.filter((r) => !F.up[r]).map((r) => UPBY[r].name).join(", ")}</small></div></div>`;
    if (!can.length && !next.length) h += `<div class="fl-done">🌟 Всё построено! Клавин цветочный — самый красивый на острове.</div>`;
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
      case "build": openBuild(); break;
      case "boost": if (b.dataset.k) buyBoost(b.dataset.k); else openBoosts(); break;   // кнопка сбоку — окно, в окне — покупка
      case "look": if (b.dataset.v) { F.look = b.dataset.v; save(); lookChanged(); openLook(); } else openLook(); break;
      case "wardrobe": closeOv(); if (F.look !== "own") { F.look = "own"; save(); } pause(); api.wardrobe(); break;
      case "zoom": F.zoom = F.zoom ? 0 : 1; save(); break;
      case "tskip": if (api.skip) { api.skip(600000); for (const id in PM) updatePlot(id, true); if (catchUp()) syncClients(); hud(); toast("⏩ +10 минут"); } break;
      case "seedpick": openSeedPick(); break;
      case "sel": F.sel = +b.dataset.t; closeOv(); hud(); save(); break;
      case "seed": buySeeds(+b.dataset.t, +b.dataset.n); break;
      case "up": buyUp(b.dataset.id, false); break;
      case "upgl": {   // за 💎 — второе нажатие подтверждает (дорогие улучшения не купить случайно)
        const u = UPBY[b.dataset.id]; if (!u) break;
        if (b.dataset.sure !== "1") {
          b.dataset.sure = "1"; b.classList.add("sure"); b.innerHTML = `Точно? ${u.gems} 💎`;
          setTimeout(() => { if (b.isConnected) { b.dataset.sure = ""; b.classList.remove("sure"); b.innerHTML = `${u.gems} 💎`; } }, 2600);
          break;
        }
        buyUp(u.id, true); break;
      }
      case "act": doAct(); break;
      case "ovclose": closeOv(); break;
      case "start": closeOv(); F.tut = 1; save(); tutStep(); break;
    }
  }

  // прогресс для сохранений: только растёт
  function prog(f) { if (!f || !f.up) return 0; return Object.keys(f.up).filter((k) => UPBY[k]).length * 100000 + Math.min(99999, Math.floor(Number(f.sold) || 0)); }

  window.KlavaFlowers = {
    init: (a) => { api = a; }, open, close, resume, isOpen: () => isOpen, fix, prog, refresh: () => { if (isOpen && F) { hud(); } },
    UP, FL,
    dbg: () => (api && api.test ? { K, F, D, CL, cam, R, go: (x, z) => goTo(x, z, null), table: () => goTo(TABLE.x + 0.2, TABLE.z + 0.95, () => atTable(true)) } : null),   // только для ?test
  };
})();

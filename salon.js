// «Салон Клавы» — отдельное окно на весь экран (как игры). Три режима:
//  💄 Макияж — косметичка: помада, блеск, тени, подводка, тушь, румяна, брови, кисть, наклейки, смыть;
//  🔄 360°   — покрутить Клаву пальцем: перед и спина нарисованы, поворот как у бумажной куклы;
//  🏠 Дом    — как в «Симс»: Жора хочет есть, у Клавы настроение. Покормить, селфи, танцы, зеркало.
// Макияж сохраняется в S.makeup и виден на главном экране; дом — в S.home.
// С 16.12 «Дом» — своё окно (home.js, вкладка «🏠 Дом»): кнопки «Дом» в салоне больше нет. Режим home остался здесь
// запасным — если home.js не загрузился; need() читает S.home, туда же home.js копирует сытость Жоры и настроение Клавы.
(function () {
  const A = window.KlavaArt, KS = window.KlavaScenes;
  const SND = window.KlavaSound || { sfx() { }, voice() { return 0; }, pick() { }, seq() { }, loop() { } };
  const HOUR = 3600000;
  const FOOD_H = 12, MOOD_H = 24;          // за сколько часов сытость Жоры / настроение Клавы падают со 100 до 0
  const FEED_COST = 10, HAPPY_BONUS = 30, MAX_PHOTOS = 12;
  const FACE_VIEW = "40 110 704 704";       // крупный план лица в косметичке
  const FV = { x: 40, y: 110, s: 704 };      // он же числами: приближённая кисть не уводит дальше этой рамки
  const ZMAX = 4;                            // кисть: лицо можно приблизить до 4 раз

  // Палитры: в каждой 27 цветов — три ряда по 9, оттенки стоят по порядку, искать глазами легко. Цвета подобраны так,
  // чтобы соседние заметно отличались. Цветов кожи Клавы (#FFD9C2 и её тени) нет нигде: смуглая кожа их перекрашивает.
  const PAL = {
    // помада (обновление 12.12, вечер): 4 ряда по 9. Столбцы 1–6 — пастель: нюд, персик, коралл, арбуз, розовый, конфетный
    // (сверху вниз — от самого светлого); столбцы 7–9 — прежние цвета помады (персик, коралл, красная; розовая, роза, вишня;
    // нюд, ягода, слива); нижний ряд — тёмные: чёрная, шоколад, кофе, чёрная вишня, тёмная вишня, бордо, малина, вино, кирпич
    lips: ["#EFC3BC", "#FFC697", "#FFB5AA", "#FEBBC2", "#FED1DD", "#FEB6DD", "#F2A07B", "#F48FB1", "#C98A86",
      "#DCA79A", "#FCB798", "#FF9C86", "#FF9BA2", "#FFA5BD", "#FC93C9", "#F07264", "#D9667A", "#A8325A",
      "#D49E80", "#FF9D6D", "#FD7968", "#FB778A", "#F57BA7", "#F870C0", "#C8243C", "#8E1F35", "#7D3C6B",
      "#151012", "#2E1A1E", "#3B2A28", "#3D1A2B", "#4A1A1F", "#5A0F22", "#651C32", "#6E1A2E", "#7A2E2A"],
    // тени: шампань, персик, розовое золото, золото, медь, бронза, тауп, какао, эспрессо;
    // розовые, фуксия, мальва, ягода, слива, сирень, фиалка, фиолет; голубые, кобальт, синий, бирюза, мята, изумруд, серебро, графит
    shadow: ["#E9C79E", "#F3A97F", "#E3A291", "#E0B84F", "#D07A45", "#A8753F", "#9B8577", "#7A5040", "#4E3229",
      "#F8B7CE", "#F27DAA", "#D9468F", "#B98AA6", "#9C3F73", "#632A57", "#CDB0F2", "#9C72E0", "#5E3FA6",
      "#A9DBF7", "#5FA9EA", "#2F5FC4", "#253A78", "#3CC3C0", "#9BE3C4", "#2FA572", "#C5CAD6", "#33303A"],
    // подводка: тёмные и натуральные; синие, зелёные, золото и медь; яркие, серебро и белая
    liner: ["#1E1418", "#3B2620", "#6B4430", "#4A4652", "#1F2D6B", "#5A2448", "#7E1F3A", "#1E5A3C", "#9A6A3A",
      "#2B4BA8", "#3FA0E8", "#19B3B0", "#0F7C78", "#1FA67A", "#8CCB3A", "#6E7A2E", "#E8B931", "#C96A2E",
      "#FF8A3D", "#FF6F61", "#D62839", "#FF5FA2", "#D61F8A", "#7A3BB0", "#A57BFF", "#C2C7D0", "#FFFFFF"],
    // тушь: чёрная, коричневые, графит, синяя, слива, бордо; цветные; весёлые — розовые, сиреневые, серебро, белая
    lashes: ["#1E1418", "#3B2620", "#5C3B2A", "#7E4E30", "#8E3B26", "#4A4652", "#1F2D6B", "#5A2448", "#7E1F3A",
      "#2B4BA8", "#3FA0E8", "#19B3B0", "#0F7C78", "#1FA67A", "#8CCB3A", "#E8B931", "#C96A2E", "#FF6F61",
      "#C8243C", "#FF5FA2", "#FF9CC8", "#D61F8A", "#7A3BB0", "#A57BFF", "#C9B0FF", "#C2C7D0", "#FFFFFF"],
    // румяна. Столбцы: персик, абрикос, коралл, бронза, нюд-роза, розовый, арбуз, ягода, сирень; сверху вниз — ярче
    blush: ["#FFC1AF", "#FFB576", "#FF9887", "#E3B799", "#F1B9BC", "#FFCDE3", "#FF97AE", "#E1A7C4", "#E6B7EE",
      "#F9A882", "#FE8653", "#FF7473", "#D1935F", "#DF8A8E", "#FF87C0", "#F86E8E", "#D27A9C", "#D296EE",
      "#E27A62", "#E9612B", "#F14747", "#BC7A58", "#CA696D", "#F457A6", "#EE4669", "#AD5075", "#BF73DB"],
    // хайлайтер. Столбцы: жемчуг, шампань, золото, персик, розовое золото, розовый, сирень, голубой, мятный
    glow: ["#FFFFFF", "#FFF9E2", "#FFF3BB", "#FFEEDE", "#FFE5E1", "#FFDBEF", "#F0E6FE", "#DFF2FF", "#E7FEF3",
      "#E6E9F3", "#FFEAC6", "#FFE68B", "#FECF9D", "#F8C5BB", "#FFC4DB", "#E1D3FF", "#C9E0FF", "#C9F7E5",
      "#C9CFE0", "#F1D69D", "#F8BF5A", "#FEB78E", "#EEABA4", "#FEA6D7", "#C8B4FE", "#A1C5FF", "#9CECDC"],
    // брови: тёмные натуральные; светлые натуральные (рыжие, блонд, седые); яркие
    brows: ["#1E1418", "#322720", "#4A2E22", "#5C3B2A", "#79584A", "#8A4B2E", "#50444D", "#665C57", "#803225",
      "#887668", "#926849", "#B07740", "#CA5E2C", "#C9A26B", "#DDC07B", "#EADCC4", "#9A8A94", "#CAC2CF",
      "#FF5FA2", "#E78CAB", "#CA2D40", "#7E41A8", "#C1A9F2", "#304FA4", "#1EA4A2", "#359F44", "#FFFFFF"],
    // кисть: тёплые и коричневые; зелёные и синие; сиреневые, розовые, белая, серая, чёрная
    paint: ["#8E1F45", "#E8384F", "#FF7F6E", "#FF9F43", "#FFC2A0", "#FFD84D", "#E0B84F", "#A0663F", "#5C3B2A",
      "#FFF07A", "#B8E04A", "#7FDDB9", "#3CC69B", "#1E8F5E", "#34D0E0", "#7CC6F2", "#3A7BEA", "#2B3F8F",
      "#B79CF0", "#8E5BD6", "#D63AC9", "#FF2E88", "#FF5FA2", "#FFB3CC", "#FFFFFF", "#A79FA8", "#3A2730"],
  };
  const TOOLS = [
    { id: "lips", i: "💄", n: "Помада", tip: "Выбери цвет — или коснись лица" },
    { id: "gloss", i: "✨", n: "Блеск", tip: "Коснись лица — губы заблестят" },
    { id: "shadow", i: "🎨", n: "Тени", tip: "Тени на веки — выбери цвет" },
    { id: "liner", i: "✒️", n: "Подводка", st: [["thin", "Тонкая"], ["cat", "Стрелки"], ["bold", "Дымчатая"]], tip: "Форма и цвет подводки" },
    { id: "lashes", i: "👁️", n: "Тушь", st: [["natural", "Свои"], ["long", "Длинные"], ["doll", "Кукольные"]], tip: "Ресницы и цвет туши" },
    { id: "blush", i: "🌸", n: "Румяна", tip: "Веснушки остаются — это фирменное" },
    { id: "glow", i: "🌟", n: "Хайлайтер", tip: "Сияние на скулах и носике" },
    { id: "brows", i: "〰️", n: "Брови", tip: "Цвет бровей" },
    { id: "paint", i: "🖌️", n: "Кисть", tip: "Рисуй пальцем · приблизить — ＋ или двумя пальцами" },
    { id: "stickers", i: "⭐", n: "Наклейки", tip: "Коснись — наклейка встанет туда" },
    { id: "wipe", i: "🧽", n: "Смыть", tip: "Что смыть?" },
  ];
  const STICKERS = ["heart", "star", "gem", "butterfly", "flower", "sparkle"];
  const SIZES = [3, 6, 10, 20, 32, 46];   // толщина кисти в единицах рисунка (лицо шириной около 520)
  // виды кисти: [b, название, подсказка]. У обычной b нет — как у всех старых мазков (klava.js → paint)
  const BRUSHES = [
    ["", "Кисть", "🖌️ Обычная кисть"], ["soft", "Мягкая", "☁️ Мягкая — как аэрограф"], ["neon", "Неон", "💡 Неон — светится"],
    ["glit", "Блёстки", "✨ Блёстки"], ["dots", "Точки", "⚪ Точки"], ["line", "Контур", "🖍️ Маркер с обводкой"],
    ["heart", "Сердечки", "💗 Штамп: сердечки"], ["star", "Звёздочки", "⭐ Штамп: звёздочки"],
  ];
  const BRUSH_D = "M 7,25 L 12,19 L 18,14 L 25,12 L 31,15 L 36,21 L 42,25 L 49,24 L 54,19 L 59,12";   // пробный мазок на кнопке
  const FIT_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ZOOM_BTNS = [["in", "+", "Приблизить"], ["out", "−", "Отдалить"], ["move", "✋", "Двигать лицо"], ["fit", FIT_ICON, "Всё лицо"]]
    .map(([v, i, n]) => `<button data-sl="zoom" data-v="${v}" aria-label="${n}" title="${n}">${i}</button>`).join("");
  // по каким точкам лица «проходит кисточка» (координаты рисунка Клавы)
  const ZONE = {
    lips: [[318, 618], [392, 640], [466, 618]],
    gloss: [[350, 640], [392, 650], [440, 640]],
    shadow: [[196, 420], [285, 362], [372, 420], [412, 420], [499, 362], [588, 420]],
    liner: [[214, 452], [285, 386], [356, 452], [428, 452], [499, 386], [570, 452]],
    lashes: [[204, 414], [262, 372], [320, 374], [464, 374], [522, 372], [580, 414]],
    blush: [[186, 600], [276, 580], [508, 580], [598, 600]],
    glow: [[170, 530], [222, 510], [392, 500], [392, 560], [562, 510], [614, 530]],
    brows: [[226, 350], [290, 322], [350, 338], [434, 338], [499, 322], [558, 350]],
  };
  const WIPE = [
    ["lips", "💄 Губы", (m) => m.lips || m.gloss, (m) => { delete m.lips; delete m.gloss; }],
    ["eyes", "👁️ Глаза", (m) => m.shadow || m.liner || m.lashes, (m) => { delete m.shadow; delete m.liner; delete m.lashes; }],
    ["blush", "🌸 Румяна", (m) => m.blush, (m) => { delete m.blush; }],
    ["glow", "🌟 Хайлайтер", (m) => m.glow, (m) => { delete m.glow; }],
    ["brows", "〰️ Брови", (m) => m.brows, (m) => { delete m.brows; }],
    ["paint", "🖌️ Рисунки", (m) => m.paint && m.paint.length, (m) => { delete m.paint; }],
    ["stickers", "⭐ Наклейки", (m) => m.stickers && m.stickers.length, (m) => { delete m.stickers; }],
    ["all", "🧽 Всё", (m) => Object.keys(m).length, (m) => { for (const k in m) delete m[k]; }],
  ];

  // зеркало и жёрдочка Жоры с миской
  const OL = "#3A2730";
  const MIRROR_SVG = `<svg viewBox="0 0 120 230" xmlns="http://www.w3.org/2000/svg">
    <path d="M 60,150 L 60,212" stroke="${OL}" stroke-width="9" stroke-linecap="round"/>
    <path d="M 26,222 Q 60,198 94,222 Z" fill="#E9B9AE" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="60" cy="86" rx="50" ry="72" fill="#FF8CC4" stroke="${OL}" stroke-width="6"/>
    <ellipse cx="60" cy="86" rx="38" ry="59" fill="#DFF3FF" stroke="${OL}" stroke-width="4"/>
    <path d="M 38,52 Q 48,38 62,35" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/>
    <path d="M 34,78 L 50,60" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <path d="M 60,22 C 52,10 40,18 60,32 C 80,18 68,10 60,22 Z" fill="#FF5FA2" stroke="${OL}" stroke-width="3"/></svg>`;
  const PERCH_SVG = `<svg viewBox="0 0 140 240" xmlns="http://www.w3.org/2000/svg">
    <path d="M 70,92 L 70,214" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M 70,92 L 70,214" stroke="#C98B5A" stroke-width="5" stroke-linecap="round"/>
    <path d="M 14,92 L 126,92" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M 14,92 L 126,92" stroke="#E2B36A" stroke-width="6" stroke-linecap="round"/>
    <path d="M 30,226 Q 70,206 110,226 Z" fill="#C98B5A" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 84,196 Q 108,226 132,196 Z" fill="#7CC6F2" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="100" cy="198" r="3" fill="#E2B35A"/><circle cx="110" cy="196" r="3" fill="#C98670"/><circle cx="118" cy="199" r="3" fill="#E2B35A"/></svg>`;

  // подиум-витрина: Клава нарисована по пояс, поэтому стоит на подставке, как манекен
  const PODIUM_SVG = `<svg viewBox="0 0 300 74" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="150" cy="70" rx="128" ry="4" fill="#3A2730" opacity=".18"/>
    <path d="M 8,24 L 8,48 A 142,20 0 0 0 292,48 L 292,24 Z" fill="#F29BC4" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M 30,52 A 130,15 0 0 0 270,52" fill="none" stroke="#FFD3E8" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="150" cy="24" rx="142" ry="20" fill="#FFE3F0" stroke="${OL}" stroke-width="4"/>
    <ellipse cx="150" cy="24" rx="112" ry="13" fill="none" stroke="#F7B5D3" stroke-width="3"/></svg>`;
  let api = null, scr = null, full = false, mode = "makeup", opened = 0;
  let tool = "lips", busy = false, ang = 0, raf = 0, undo = [], ov = null, timers = [], stroke = null, drag = null, vel = 0;
  const sel = { liner: "cat", lashes: "long", paintW: 20, paintC: "#FF5FA2", paintB: "", sticker: "heart" };
  // кисть: приближение (во сколько раз и какая точка рисунка в середине окна), пальцы на лице, щипок, перетаскивание
  const zm = { z: 1, x: 392, y: 462 };
  const ptrs = new Map();   // pointerId → [x, y] на экране
  let pinch = null, pan = null, moveMode = false, lockPtr = false, zAnim = 0, viewRaf = 0, strokeRaf = 0, hintT = 0;
  const $ = (id) => document.getElementById(id);
  const f1 = (n) => n.toFixed(1);
  const S = () => api.S();
  const mk = () => { const s = S(); return s.makeup || (s.makeup = {}); };
  const later = (ms, f) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const fmt = (n) => n.toLocaleString("ru-RU");

  // ---------------- потребности (дом) ----------------
  function home() {
    const s = S();
    if (!s.home) { const t = Date.now(); s.home = { food: 70, foodAt: t, mood: 70, moodAt: t, photos: [], happyDay: null }; }
    return s.home;
  }
  function need(k) {
    if (!api) return 100;
    const H = home(), hrs = k === "food" ? FOOD_H : MOOD_H;
    return Math.max(0, Math.min(100, H[k] - (Date.now() - H[k + "At"]) / (hrs * HOUR) * 100));
  }
  function addNeed(k, dv) { const H = home(); H[k] = Math.min(100, need(k) + dv); H[k + "At"] = Date.now(); api.save(); }

  // ---------------- окно ----------------
  function tgEnter() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (tg.isVersionAtLeast("7.7")) tg.disableVerticalSwipes(); } catch (e) { }   // рисуем пальцем — Телеграм не должен сворачиваться
    try { if (tg.isVersionAtLeast("8.0") && /^(ios|android)$/.test(tg.platform) && !tg.isFullscreen) { tg.requestFullscreen(); full = true; } } catch (e) { }
    try { tg.BackButton.onClick(back); tg.BackButton.show(); } catch (e) { }
  }
  function tgLeave() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (tg.isVersionAtLeast("7.7")) tg.enableVerticalSwipes(); } catch (e) { }
    try { if (full && tg.isFullscreen) tg.exitFullscreen(); } catch (e) { }
    full = false;
    try { tg.BackButton.offClick(back); tg.BackButton.hide(); } catch (e) { }
  }
  function open(m) {
    if (!scr) {
      scr = document.createElement("div"); scr.id = "salonScreen"; scr.className = "gs sl"; scr.hidden = true;
      document.body.appendChild(scr);
      scr.addEventListener("click", onClick);
    }
    if (scr.hidden) {
      scr.hidden = false; document.body.classList.add("gs-on"); tgEnter();
      scr.innerHTML = `<div class="gs-in sl-in">
        <div class="gs-top"><button class="gs-x" data-sl="close">✕ Закрыть</button>
          <div class="sl-title">МАКИЯЖ</div><div class="pill"><span>❤️</span><b id="slLikes"></b></div></div>
        <div class="sl-modes">${[["makeup", "💄", "Макияж"], ["turn", "🔄", "360°"]]
          .map(([k, i, n]) => `<button data-m="${k}"><i>${i}</i>${n}</button>`).join("")}${[["proc", "💇‍♀️", "Процедуры"], ["face", "👁️", "Лицо"], ["hair", "👱‍♀️", "Причёски"]]
          .map(([k, i, n]) => `<button class="go" data-act="pseg" data-v="${k}"><i>${i}</i>${n}</button>`).join("")}</div>
        <div class="sl-body" id="slBody"></div></div>`;
      scr.classList.remove("in"); void scr.offsetWidth; scr.classList.add("in");
      SND.sfx("whoosh"); undo = [];
      opened++;
    }
    setMode(m || "makeup", { opening: true });
  }
  function stopAll() {
    timers.forEach(clearTimeout); timers = [];
    SND.loop(null); cancelAnimationFrame(raf); busy = false; stroke = null; drag = null; closeOv();
    // приближение кисти — только пока рисуешь: вернулась в макияж — лицо снова целиком
    ptrs.clear(); pinch = null; pan = null; moveMode = false; lockPtr = false; zm.z = 1;
    [zAnim, viewRaf, strokeRaf].forEach(cancelAnimationFrame); zAnim = viewRaf = strokeRaf = 0; clearTimeout(hintT);
  }
  function back() { if (ov) { closeOv(); return; } close(); }
  function close() {
    if (!scr || scr.hidden) return;
    stopAll();
    scr.hidden = true; scr.innerHTML = "";
    document.body.classList.remove("gs-on");
    tgLeave();
    api.onClose();
  }
  function setMode(m, o) {
    o = o || {};
    stopAll(); mode = m;
    scr.querySelectorAll("[data-m]").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
    scr.dataset.mode = m;
    updateLikes();
    if (m === "makeup") {
      drawMakeup();
      if (o.opening && (opened === 1 || Math.random() < 0.35)) { SND.voice("k_makeup", 0.25); }
    } else if (m === "turn") draw360(o.spin);
    else drawHome();
    if (!o.opening) SND.sfx("click", { vol: 0.35 });
  }
  const updateLikes = () => { const e = $("slLikes"); if (e) e.textContent = fmt(S().likes); };

  function onClick(e) {
    const mb = e.target.closest("[data-m]"); if (mb) { if (mb.dataset.m !== mode) setMode(mb.dataset.m); return; }
    const b = e.target.closest("[data-sl]"); if (!b) return;
    const v = b.dataset.v;
    switch (b.dataset.sl) {
      case "close": back(); break;
      case "tool": setTool(v); break;
      case "color": if (tool === "paint") { sel.paintC = v; drawOpts(); drawPaintCtl(); SND.sfx("click", { vol: 0.35 }); } else apply(tool, v); break;
      case "style": sel[tool] = v; apply(tool, null); break;
      case "size": sel.paintW = +v; drawPaintCtl(); SND.sfx("click", { vol: 0.35 }); break;
      case "brush": sel.paintB = v; drawOpts(); SND.sfx("click", { vol: 0.35 }); hint((BRUSHES.find((x) => x[0] === v) || BRUSHES[0])[2]); break;
      case "zoom": zoomBtn(v); break;
      case "gloss": apply("gloss", v === "1"); break;
      case "stk": sel.sticker = v; drawOpts(); SND.sfx("click", { vol: 0.35 }); break;
      case "wipe": wipe(v); break;
      case "undo": doUndo(); break;
      case "random": randomLook(); break;
      case "done": done(); break;
      case "spin": spin(); break;
      case "h": homeAct(v); break;
      case "ov": closeOv(); SND.sfx("flip", { vol: 0.4 }); break;
    }
  }

  // ---------------- 💄 макияж ----------------
  // лицо: сама Клава (slCv) и поверх неё, только у кисти, — толщина слева, приближение справа, подсказка сверху
  function drawMakeup() {
    $("slBody").innerHTML = `<div class="sl-face" id="slFace"><div class="sl-cv" id="slCv"></div>
        <div class="sl-ctl sl-szs" id="slSzs" hidden></div><div class="sl-ctl sl-zm" id="slZm" hidden>${ZOOM_BTNS}</div>
        <div class="sl-hint" id="slHint"></div></div>
      <div class="sl-bag" id="slBag">${TOOLS.map((t) => `<button data-sl="tool" data-v="${t.id}"><i>${t.i}</i>${t.n}</button>`).join("")}</div>
      <div class="sl-opts" id="slOpts"></div>
      <div class="sl-acts"><button class="btn sl-b" data-sl="undo">↶ Назад</button><button class="btn sl-b" data-sl="random">🎲 Случайно</button>
        <button class="btn sl-b go" data-sl="done">✓ Готово</button></div>`;
    drawFace(); drawBag(); drawOpts(); drawPaintCtl();
    if (tool === "lips") hint(TOOLS.find((x) => x.id === "lips").tip, 2600);   // помада выбрана сразу: подсказка над лицом
    const f = $("slFace");
    f.addEventListener("pointerdown", faceDown);
    f.addEventListener("pointermove", faceMove);
    f.addEventListener("pointerup", faceUp);
    f.addEventListener("pointercancel", faceUp);
    f.addEventListener("wheel", faceWheel, { passive: false });
    f.addEventListener("contextmenu", (e) => { if (tool === "paint") e.preventDefault(); });
    f.addEventListener("gesturestart", (e) => e.preventDefault());   // iPhone: щипок двумя пальцами — наше приближение, а не всей страницы
  }
  // очки снимаем, пока красимся (иначе толстая оправа закрывает глаза) — и свои, и очки из сундука
  function drawFace(m) {
    const f = $("slCv"); if (!f) return;
    const o = api.opts({ mood: m || "normal", view: faceView(), glasses: "lenses" });
    if (o.wear) delete o.wear.eyes;
    f.innerHTML = A.klavaSVG(o); if (A.fxFit) A.fxFit(svgEl());
  }
  const svgEl = () => { const c = $("slCv"); return c && c.querySelector("svg"); };
  function setTool(v) {
    const was = tool;
    tool = v; SND.sfx("click", { vol: 0.35 });
    if (was !== v && (was === "paint" || v === "paint")) { zm.z = 1; moveMode = false; applyView(); hint(v === "paint" ? TOOLS.find((x) => x.id === "paint").tip : "", 3400); }
    else if (was !== v && v === "lips") hint(TOOLS.find((x) => x.id === "lips").tip, 2600);   // под 36 цветами помады подсказке места нет — она над лицом
    drawBag(); drawOpts(); drawPaintCtl();
  }
  // подсказка поверх лица; ms = 0 — висит, пока не сменится
  function hint(text, ms) {
    const h = $("slHint"); if (!h) return;
    clearTimeout(hintT);
    if (!text) { h.classList.remove("on"); return; }
    h.textContent = text; h.classList.add("on");
    if (ms !== 0) hintT = setTimeout(() => { const x = $("slHint"); if (x) x.classList.remove("on"); }, ms || 2000);
  }
  function drawBag() {
    scr.querySelectorAll('[data-sl="tool"]').forEach((b) => {
      b.classList.toggle("on", b.dataset.v === tool);
      if (b.dataset.v === tool && b.scrollIntoView) b.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
    });
  }
  function cur(t) {
    const m = mk();
    if (t === "paint") return sel.paintC;
    if (t === "liner" || t === "lashes") return m[t] && m[t].c;
    return m[t];
  }
  function drawOpts() {
    const t = TOOLS.find((x) => x.id === tool), m = mk(), c = cur(tool);
    const ext = tool === "lashes" && S().pick.lash;   // наращённые ресницы из бьюти-процедур: тушь их только красит, форму не меняет
    let h = "";
    const st = t.st && !ext;
    if (st) h += `<div class="sl-st">${t.st.map(([k, n]) => `<button data-sl="style" data-v="${k}" class="${(m[tool] ? m[tool].s : sel[tool]) === k ? "on" : ""}">${n}</button>`).join("")}</div>`;
    if (tool === "paint") h += `<div class="sl-br">${BRUSHES.map(([b, n]) => `<button data-sl="brush" data-v="${b}" class="${sel.paintB === b ? "on" : ""}" aria-label="${n}" title="${n}">${brushPic(b)}</button>`).join("")}</div>`;
    if (PAL[tool]) h += `<div class="sl-pal">${PAL[tool].map((x) => `<button data-sl="color" data-v="${x}" class="${c === x ? "on" : ""}" style="background:${x}"></button>`).join("")}</div>`;
    if (tool === "gloss") h += `<div class="sl-st"><button data-sl="gloss" data-v="1" class="${m.gloss ? "on" : ""}">✨ С блеском</button><button data-sl="gloss" data-v="0" class="${!m.gloss ? "on" : ""}">Без блеска</button></div>`;
    if (tool === "stickers") h += `<div class="sl-stk">${STICKERS.map((k) => `<button data-sl="stk" data-v="${k}" class="${sel.sticker === k ? "on" : ""}"><svg viewBox="-24 -24 48 48">${A.sticker(k, 0, 0, 40, 0)}</svg></button>`).join("")}</div>`;
    if (tool === "wipe") {
      const list = WIPE.filter((w) => w[2](m));
      h += list.length ? `<div class="sl-st wrap">${list.map((w) => `<button data-sl="wipe" data-v="${w[0]}">${w[1]}</button>`).join("")}</div>` : "";
    }
    const tip = tool === "wipe" && !Object.keys(m).length ? "Лицо и так чистое ✨"
      : ext ? "💫 Ресницы наращены — тушь их только красит. Сменить вид — в «Бьюти-процедурах»" : t.tip;
    // у подводки, туши и кисти под 27 цветами места на подсказку нет: формы и кисти видны и так, а подсказка кисти — над лицом;
    // у помады 4 ряда цветов — её подсказка тоже над лицом
    if (!st && tool !== "paint" && tool !== "lips") h += `<div class="sl-tip">${tip}</div>`;
    $("slOpts").innerHTML = h;
  }
  // кнопка вида кисти — пробный мазок этой кистью текущим цветом (рисует klava.js, как и сам мазок)
  function brushPic(b) {
    const o = { c: sel.paintC, w: b === "glit" ? 8 : b === "heart" || b === "star" ? 8 : b === "neon" ? 4 : 5.5, d: BRUSH_D };
    if (b) o.b = b;
    const P = window.KlavaPaint;
    return `<svg viewBox="0 0 66 36" aria-hidden="true">${P ? P([o], true) : `<path d="${o.d}" fill="none" stroke="${o.c}" stroke-width="${o.w}" stroke-linecap="round"/>`}</svg>`;
  }
  // кисть: слева толщина, справа приближение — поверх лица по краям (там волосы, на них кисть всё равно не рисует)
  function drawPaintCtl() {
    const on = tool === "paint", sz = $("slSzs"), zb = $("slZm");
    if (!sz || !zb) return;
    sz.hidden = zb.hidden = !on;
    if (on) sz.innerHTML = SIZES.map((w) => {
      const d = Math.round(3 + w * 0.42);
      return `<button data-sl="size" data-v="${w}" class="${sel.paintW === w ? "on" : ""}" aria-label="Толщина ${w}"><i style="width:${d}px;height:${d}px;background:${sel.paintC}"></i></button>`;
    }).join("");
    drawZoomCtl();
  }
  function drawZoomCtl() {
    const zb = $("slZm"), f = $("slFace"); if (!zb) return;
    zb.querySelectorAll("button").forEach((b) => {
      const v = b.dataset.v;
      b.classList.toggle("off", v === "in" ? zm.z >= ZMAX - 0.01 : zm.z <= 1.01);
      b.classList.toggle("on", v === "move" && moveMode);
    });
    if (f) f.classList.toggle("mv", moveMode);
  }
  function snap() { undo.push(JSON.stringify(mk())); if (undo.length > 40) undo.shift(); }
  function apply(t, c) {
    const m = mk();
    snap();
    // с наращиванием вид туши скрыт: только красим, а вид не трогаем (если туши не было — «Свои»), чтобы без наращивания всё было как было
    const ext = t === "lashes" && S().pick.lash;
    if (t === "liner" || t === "lashes") m[t] = { s: ext ? (m[t] && m[t].s) || "natural" : sel[t], c: c || (m[t] && m[t].c) || PAL[t][0] };
    else if (t === "gloss") m.gloss = !!c;
    else m[t] = c;
    if (t === "gloss" && !c) delete m.gloss;
    api.save(); drawFace(); drawOpts(); brush(t);
  }
  function wipe(v) {
    const w = WIPE.find((x) => x[0] === v); if (!w) return;
    snap(); w[3](mk()); api.save(); drawFace(); drawOpts();
    SND.sfx("brush", { rate: 0.7 }); bubbles(); api.haptic("light");
  }
  function doUndo() {
    if (!undo.length) { api.toast("Отменять нечего"); return; }
    S().makeup = JSON.parse(undo.pop()); api.save(); drawFace(); drawOpts(); SND.sfx("flip", { vol: 0.5 });
  }
  // случайный образ — в одной гамме: тёплой (нюд, персик, коралл) или холодной (розовые, ягодные).
  // Тени — любые, подводка и тушь чаще тёмные натуральные (первые в палитре), иногда цветные
  const cols = (pal, list) => pal.filter((x, i) => list.includes(i % 9));
  function randomLook() {
    snap();
    const m = mk(), warm = Math.random() < 0.5;
    m.lips = rnd(cols(PAL.lips.slice(0, 27), warm ? [0, 1, 2, 3, 6] : [4, 5, 7, 8]));   // тёмный нижний ряд «Случайно» не берёт
    m.blush = rnd(cols(PAL.blush, warm ? [0, 1, 2, 3, 4] : [4, 5, 6, 7, 8]));
    m.shadow = rnd(PAL.shadow);
    if (Math.random() < 0.6) m.glow = rnd(cols(PAL.glow, warm ? [0, 1, 2, 3, 4] : [0, 5, 6, 7, 8])); else delete m.glow;
    if (Math.random() < 0.5) m.gloss = true; else delete m.gloss;
    m.liner = { s: rnd(["thin", "cat", "cat", "bold"]), c: Math.random() < 0.8 ? rnd(PAL.liner.slice(0, 5)) : rnd(PAL.liner) };
    m.lashes = { s: S().pick.lash ? (m.lashes && m.lashes.s) || "natural" : rnd(["natural", "long", "doll"]),   // с наращиванием — только цвет
      c: Math.random() < 0.8 ? rnd(PAL.lashes.slice(0, 4)) : rnd(PAL.lashes) };
    api.save(); drawFace("sparkle"); drawOpts(); later(700, () => drawFace());
    SND.sfx("magic"); sparkles($("slFace"), 8); api.haptic("light");
  }
  function done() {
    drawFace("sparkle");
    SND.voice("k_look"); api.confetti(30); api.haptic("success");
    later(1300, () => setMode("turn", { spin: true }));
  }

  // экранные ↔ рисуночные координаты (getScreenCTM учитывает и приближение: мазок ложится точно под палец)
  function toSvgXY(svg, x, y) {
    const p = svg.createSVGPoint(); p.x = x; p.y = y;
    const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y];
  }
  const toSvg = (svg, e) => toSvgXY(svg, e.clientX, e.clientY).map(Math.round);
  function toScreen(svg, x, y) {
    const p = svg.createSVGPoint(); p.x = x; p.y = y;
    const q = p.matrixTransform(svg.getScreenCTM()); return [q.x, q.y];
  }
  const dOf = (pts) => "M " + pts.map((p) => p.join(",")).join(" L ") + (pts.length === 1 ? ` L ${pts[0][0]},${pts[0][1] + 0.5}` : "");

  // ---------------- 🔍 приближение (кисть) ----------------
  // Без приближения видно всё лицо (как раньше). С приближением рамка рисунка — по размеру окна, и дальше рамки
  // FACE_VIEW её не увести. Приблизить: ＋/− (к середине окна), щипок двумя пальцами (двигать — тоже двумя),
  // колёсико мыши; двигать одним пальцем — после ✋ (один раз), мышью — правой кнопкой
  function faceView() {
    const cv = $("slCv"), r = cv && cv.getBoundingClientRect();
    if (tool !== "paint" || !r || !r.width || !r.height) return FACE_VIEW;
    const k = Math.min(r.width, r.height) / FV.s * zm.z, vw = r.width / k, vh = r.height / k;   // k — точек экрана на единицу рисунка
    const fit = (c, v, a) => v >= FV.s ? a + FV.s / 2 : Math.max(a + v / 2, Math.min(a + FV.s - v / 2, c));
    zm.x = fit(zm.x, vw, FV.x); zm.y = fit(zm.y, vh, FV.y);
    return `${f1(zm.x - vw / 2)} ${f1(zm.y - vh / 2)} ${f1(vw)} ${f1(vh)}`;
  }
  function applyView() { const svg = svgEl(); if (svg) { svg.setAttribute("viewBox", faceView()); if (A.fxFit) A.fxFit(svg); } drawZoomCtl(); }
  // приблизить в z раз так, чтобы точка рисунка u осталась под точкой экрана s
  function zoomAt(z, u, s) {
    const cv = $("slCv"); if (!cv) return;
    const r = cv.getBoundingClientRect();
    zm.z = Math.max(1, Math.min(ZMAX, z));
    const k = Math.min(r.width, r.height) / FV.s * zm.z;
    zm.x = u[0] - (s[0] - r.left - r.width / 2) / k;
    zm.y = u[1] - (s[1] - r.top - r.height / 2) / k;
    if (zm.z <= 1.01) moveMode = false;
    applyView();
  }
  function zoomBy(f) {   // плавно, к середине окна; f = 0 — всё лицо
    const cv = $("slCv"); if (!cv) return;
    const r = cv.getBoundingClientRect(), c = [r.left + r.width / 2, r.top + r.height / 2];
    const z0 = zm.z, z1 = f ? Math.max(1, Math.min(ZMAX, z0 * f)) : 1, u = [zm.x, zm.y], t0 = performance.now();
    cancelAnimationFrame(zAnim);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 200), e = 1 - Math.pow(1 - k, 3);
      zoomAt(z0 + (z1 - z0) * e, u, c);
      zAnim = k < 1 ? requestAnimationFrame(step) : 0;
    };
    zAnim = requestAnimationFrame(step);
  }
  function zoomBtn(v) {
    SND.sfx("click", { vol: 0.3 });
    if (v === "in") { if (zm.z >= ZMAX - 0.01) return hint("Ближе некуда 🔍"); zoomBy(1.6); }
    else if (v === "out") zoomBy(1 / 1.6);
    else if (v === "fit") zoomBy(0);
    else if (v === "move") {
      if (zm.z <= 1.01) return hint("Сначала приблизь лицо: ＋");
      moveMode = !moveMode; drawZoomCtl();
      hint(moveMode ? "✋ Двигай лицо пальцем" : "🖌️ Можно рисовать", moveMode ? 0 : 1400);
    }
  }
  function faceWheel(e) {   // мышь и тачпад: колёсико / щипок — приблизить к курсору
    if (tool !== "paint") return;
    e.preventDefault();
    const svg = svgEl(); if (!svg) return;
    cancelAnimationFrame(zAnim);
    zoomAt(zm.z * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? 0.012 : 0.004)), toSvgXY(svg, e.clientX, e.clientY), [e.clientX, e.clientY]);
  }
  function pinchStart() {
    const [a, b] = [...ptrs.values()], svg = svgEl(); if (!svg) return;
    cancelAnimationFrame(zAnim); moveMode = false;
    pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: zm.z, u: toSvgXY(svg, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) };
    hint("");
  }
  function panStart(e) {
    const r = $("slCv").getBoundingClientRect();
    cancelAnimationFrame(zAnim);
    pan = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: zm.x, cy: zm.y, k: Math.min(r.width, r.height) / FV.s * zm.z };
  }
  // щипок и перетаскивание перерисовывают рамку раз в кадр
  const gestureSoon = () => { if (!viewRaf) viewRaf = requestAnimationFrame(gestureFrame); };
  function gestureFrame() {
    viewRaf = 0;
    if (pinch && ptrs.size >= 2) {
      const [a, b] = [...ptrs.values()];
      zoomAt(pinch.z * (Math.hypot(a[0] - b[0], a[1] - b[1]) || 1) / pinch.d, pinch.u, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    } else if (pan && ptrs.has(pan.id)) {
      const [x, y] = ptrs.get(pan.id);
      zm.x = pan.cx - (x - pan.x) / pan.k; zm.y = pan.cy - (y - pan.y) / pan.k;
      applyView();
    }
  }

  // мазок: пока ведёшь пальцем, он рисуется внутри овала лица тем же рисунком, что и после сохранения (klava.js → paint)
  function strokeStart(e, svg) {
    snap();
    const host = svg.querySelector('g[clip-path^="url(#fc"]') || svg;
    const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    host.appendChild(el);
    stroke = { id: e.pointerId, pts: [toSvg(svg, e)], el, c: sel.paintC, w: sel.paintW, b: sel.paintB };
    strokeDraw();
    SND.sfx("brush", { vol: 0.3, rate: 1.1 });
  }
  const strokeObj = (s) => { const o = { c: s.c, w: s.w, d: dOf(s.pts) }; if (s.b) o.b = s.b; return o; };
  function strokeDraw() {
    const o = strokeObj(stroke), P = window.KlavaPaint;
    stroke.el.innerHTML = P ? P([o], true) : `<path d="${o.d}" fill="none" stroke="${o.c}" stroke-width="${o.w}" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>`;
  }
  function strokeMove(e) {
    const svg = svgEl(); if (!svg) return;
    const [x, y] = toSvg(svg, e), [lx, ly] = stroke.pts[stroke.pts.length - 1];
    // приблизила — точки чаще, мелкие детали получаются плавными
    if (Math.hypot(x - lx, y - ly) < Math.max(2, 6 / zm.z) || stroke.pts.length >= 160) return;
    stroke.pts.push([x, y]);
    if (!strokeRaf) strokeRaf = requestAnimationFrame(() => { strokeRaf = 0; if (stroke) strokeDraw(); });
  }
  function strokeEnd() {
    const s = stroke; stroke = null;
    cancelAnimationFrame(strokeRaf); strokeRaf = 0;
    const m = mk(); m.paint = m.paint || [];
    m.paint.push(strokeObj(s));
    if (m.paint.length > 60) m.paint.shift();
    api.save(); drawFace();
  }
  function strokeCancel() {   // второй палец — это щипок, а не мазок: убрать начатое, и в «Назад» его тоже нет
    if (!stroke) return;
    stroke.el.remove(); stroke = null; undo.pop();
    cancelAnimationFrame(strokeRaf); strokeRaf = 0;
  }

  function faceDown(e) {
    if (e.target.closest(".sl-ctl")) return;   // кнопки поверх лица
    const svg = svgEl(); if (!svg) return;
    if (tool === "paint") {
      try { $("slFace").setPointerCapture(e.pointerId); } catch (er) { }
      if (e.isPrimary && ptrs.size) {   // новое касание, а прошлое так и «не отпустилось» (потерялся pointerup) — начать с чистого листа
        if (stroke) strokeEnd();
        ptrs.clear(); pinch = null; pan = null; lockPtr = false;
      }
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size >= 2) { strokeCancel(); pan = null; if (!pinch) pinchStart(); return; }
      if (lockPtr) return;
      if (moveMode || e.button === 1 || e.button === 2) { if (zm.z > 1.01) panStart(e); return; }
      if (e.button) return;
      strokeStart(e, svg);
      return;
    }
    const [x, y] = toSvg(svg, e);
    if (tool === "stickers") {
      const m = mk(); snap(); m.stickers = m.stickers || [];
      m.stickers.push({ k: sel.sticker, x, y, s: 62, r: Math.round(Math.random() * 36 - 18) });
      if (m.stickers.length > 30) m.stickers.shift();
      api.save(); drawFace();
      SND.sfx(sel.sticker === "gem" || sel.sticker === "sparkle" ? "glint" : "pop", { rate: 0.9 + Math.random() * 0.3 }); api.haptic("light");
      return;
    }
    if (tool === "gloss") { apply("gloss", !mk().gloss); return; }
    if (tool === "wipe") { api.toast("Выбери снизу, что смыть"); return; }
    if (PAL[tool]) apply(tool, cur(tool) || PAL[tool][0]);
  }
  function faceMove(e) {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch || pan) { gestureSoon(); return; }
    if (stroke && stroke.id === e.pointerId) strokeMove(e);
  }
  function faceUp(e) {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (pinch) { if (ptrs.size < 2) { pinch = null; lockPtr = ptrs.size > 0; } return; }   // оставшийся палец не рисует, пока не отпустишь
    if (lockPtr) { lockPtr = ptrs.size > 0; return; }
    if (pan) {
      pan = null;
      if (moveMode) { moveMode = false; drawZoomCtl(); hint("🖌️ Можно рисовать", 1200); }   // ✋ — на одно перетаскивание
      return;
    }
    if (stroke && stroke.id === e.pointerId) strokeEnd();
  }

  // кисточка пробегает по зоне + звук
  function brush(t) {
    const svg = svgEl();
    if (svg && ZONE[t]) {
      const icon = (TOOLS.find((x) => x.id === t) || {}).i || "🖌️";
      const pts = ZONE[t].map(([x, y]) => toScreen(svg, x, y));
      const b = document.createElement("div"); b.className = "sl-brush"; b.textContent = icon;
      document.body.appendChild(b);
      if (b.animate) b.animate(pts.map(([x, y]) => ({ transform: `translate(${x}px, ${y}px) translate(-25%, -85%) rotate(-18deg)` })), { duration: 620, easing: "ease-in-out", fill: "forwards" });
      setTimeout(() => b.remove(), 650);
    }
    SND.sfx(t === "gloss" ? "sparkle" : "brush", { rate: 0.9 + Math.random() * 0.25 });
    api.haptic("light");
  }
  function fxAt(host, list, n, cls) {
    if (!host) return;
    const r = host.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span"); s.className = "fx " + (cls || ""); s.textContent = rnd(list);
      s.style.left = r.left + r.width * (0.2 + Math.random() * 0.6) + "px"; s.style.top = r.top + r.height * (0.25 + Math.random() * 0.5) + "px";
      document.body.appendChild(s);
      if (s.animate) s.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(-50%, calc(-50% - ${40 + Math.random() * 60}px)) scale(1.1)`, opacity: 0 }],
        { duration: 900 + Math.random() * 400, delay: Math.random() * 200, easing: "ease-out", fill: "forwards" });
      setTimeout(() => s.remove(), 1500);
    }
  }
  const sparkles = (host, n) => fxAt(host, ["✨", "💖", "⭐"], n || 6);
  const bubbles = () => fxAt($("slFace"), ["🫧", "💧", "✨"], 7);

  // ---------------- 🔄 360° ----------------
  function draw360(autoSpin) {
    const o = api.opts({ mood: "normal" });
    $("slBody").innerHTML = `<div class="sl-360" id="sl360"><div class="sl-pod">${PODIUM_SVG}</div>
        <div class="sl-turn" id="slTurn"><div class="sl-side front">${A.klavaSVG(o)}</div><div class="sl-side back">${A.klavaBackSVG(o)}</div></div></div>
      <div class="sl-tip">👆 Крути Клаву пальцем влево-вправо</div>
      <div class="sl-acts"><button class="btn sl-b go" data-sl="spin">🔄 Покружиться</button></div>`;
    setAng(ang % 360);
    const st = $("sl360");
    st.addEventListener("pointerdown", (e) => {
      if (busy) return;
      try { st.setPointerCapture(e.pointerId); } catch (er) { }
      cancelAnimationFrame(raf); vel = 0;
      drag = { x: e.clientX, a: ang, t: performance.now() };
    });
    st.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const now = performance.now(), na = drag.a + (e.clientX - drag.x) * 0.8;
      vel = (na - ang) / Math.max(8, now - drag.t) * 16; drag.t = now;
      setAng(na);
    });
    const up = () => {
      if (!drag) return; drag = null;
      if (Math.abs(vel) > 9) SND.sfx("whoosh", { vol: 0.4 });
      const step = () => { if (Math.abs(vel) < 0.15) return; setAng(ang + vel); vel *= 0.94; raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    st.addEventListener("pointerup", up); st.addEventListener("pointercancel", up);
    if (autoSpin) later(250, spin);
  }
  // поворот «как в мультике»: настоящий 3D у плоской картинки на 90° превращается в ниточку,
  // поэтому угол сжат (до 72°), а на ребре перед сменяется спиной — Клава не бывает тоньше трети
  function setAng(a) {
    ang = a;
    const t = $("slTurn"); if (!t) return;
    let f = ((a % 360) + 540) % 360 - 180;   // −180…180, 0 — лицом к нам
    const bk = Math.abs(f) > 90;
    if (bk) f = f > 0 ? f - 180 : f + 180;
    const v = f * 0.8;
    t.classList.toggle("bk", bk);
    t.style.transform = `perspective(1200px) rotateY(${v.toFixed(1)}deg)`;
    t.style.filter = Math.abs(v) > 1 ? `brightness(${(1 - Math.abs(v) / 72 * 0.16).toFixed(3)})` : "";
  }
  function spin() {
    if (busy) return; busy = true; cancelAnimationFrame(raf); vel = 0;
    const a0 = ang, a1 = Math.ceil(a0 / 360) * 360 + 360, t0 = performance.now(), D = 1800;
    SND.sfx("whoosh");
    const step = (t) => {
      const k = Math.min(1, (t - t0) / D), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      setAng(a0 + (a1 - a0) * e);
      if (k < 1) { raf = requestAnimationFrame(step); return; }
      busy = false; ang = 0; setAng(0);
      SND.voice("z_beauty"); api.haptic("success"); sparkles($("slTurn"), 8);
    };
    raf = requestAnimationFrame(step);
  }

  // ---------------- 🏠 дом ----------------
  function drawHome() {
    const s = S();
    $("slBody").innerHTML = `<div class="sl-needs">
        <div class="need"><span>🐦 Жора сыт</span><div class="nbar"><i id="nFood"></i></div></div>
        <div class="need"><span>😊 Настроение</span><div class="nbar"><i id="nMood"></i></div></div></div>
      <div class="sl-home" id="slHome">
        <div class="sl-bg">${KS.svg(s.scene || "room")}</div>
        <div class="sl-mirror" data-sl="h" data-v="mirror">${MIRROR_SVG}</div>
        <div class="sl-perch">${PERCH_SVG}<div class="sl-zh" id="slZh" data-sl="h" data-v="zhora">${A.zhoraSVG(s.zhoraWear)}</div><div class="sl-seeds" id="slSeeds"></div></div>
        <div class="sl-kl" id="slKl" data-sl="h" data-v="klava"></div>
        <div class="sl-say" id="slSay" hidden></div>
        <div class="sl-flash" id="slFlash"></div>
      </div>
      <div class="sl-hacts">
        <button data-sl="h" data-v="feed"><i>🍽</i><b>Покормить</b><small>${FEED_COST} ❤️</small></button>
        <button data-sl="h" data-v="selfie"><i>📸</i><b>Селфи</b><small>в альбом</small></button>
        <button data-sl="h" data-v="dance"><i>💃</i><b>Танцы</b><small>веселье</small></button>
        <button data-sl="h" data-v="mirror"><i>🪞</i><b>Зеркало</b><small>макияж</small></button>
        <button data-sl="h" data-v="album"><i>📒</i><b>Альбом</b><small id="slPhN"></small></button></div>
      <div class="sl-tip" id="slHappy"></div>`;
    drawKl(); updateNeeds();
    if (need("food") < 30) later(500, () => { say("ЖОРА", "Есть хочу! Есть хочу!"); SND.sfx("squawk"); hop(); });
  }
  function drawKl(m) {
    const k = $("slKl"); if (!k) return;
    k.innerHTML = A.klavaSVG(api.opts({ mood: m || (need("mood") >= 80 ? "sparkle" : "normal") }));
  }
  function updateNeeds() {
    for (const [id, k] of [["nFood", "food"], ["nMood", "mood"]]) {
      const e = $(id); if (!e) continue;
      const v = need(k);
      e.style.width = Math.max(4, v) + "%";
      e.className = v >= 60 ? "ok" : v >= 30 ? "mid" : "low";
    }
    const n = $("slPhN"); if (n) n.textContent = home().photos.length + " фото";
    updateHappy();
  }
  function updateHappy() {
    const e = $("slHappy"); if (!e) return;
    e.textContent = home().happyDay === api.dayKey()
      ? "🌞 Счастливый день сегодня уже был — новый завтра"
      : `🌞 Жора сыт и Клава весела (оба от 80%) → «Счастливый день» +${HAPPY_BONUS} ❤️ раз в сутки`;
  }
  function say(who, text) {
    const e = $("slSay"); if (!e) return;
    e.innerHTML = `<b>${who}:</b> ${text}`; e.hidden = false;
    e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop");
    clearTimeout(say.t); say.t = setTimeout(() => { const x = $("slSay"); if (x) x.hidden = true; }, 2400);
  }
  function hop() { const z = $("slZh"); if (!z) return; z.classList.remove("hop"); void z.offsetWidth; z.classList.add("hop"); }
  function walk(pct) {
    const k = $("slKl"); if (!k) return;
    const now = parseFloat(k.style.left) || 50;
    if (Math.abs(now - pct) < 1) return;
    k.style.left = pct + "%"; k.classList.add("walk");
    clearTimeout(walk.t); walk.t = setTimeout(() => { const x = $("slKl"); if (x) x.classList.remove("walk"); }, 950);
  }

  function homeAct(v) {
    if (v === "album") return album();
    if (v === "zhora") {
      SND.sfx("squawk", { vol: 0.5 }); hop();
      const line = need("food") < 30 ? ["Есть хочу! Есть хочу!", null] : api.wow() >= 50 ? ["Клава — красавица!", "z_krasavica"] : ["Клава — чучело!", "z_chuchelo"];
      say("ЖОРА", line[0]); if (line[1]) SND.voice(line[1], 0.3);
      return;
    }
    if (v === "klava") { if (busy) return; SND.sfx("smooch", { vol: 0.5 }); drawKl("happy"); sparkles($("slKl"), 5); later(900, () => drawKl()); return; }
    if (busy) return;
    if (v === "feed") feed(); else if (v === "selfie") selfie(); else if (v === "dance") dance(); else if (v === "mirror") mirror();
  }
  function feed() {
    if (need("food") >= 95) { say("ЖОРА", "Сыт! Сыт!"); SND.sfx("squawk"); hop(); return; }
    if (!api.spendLikes(FEED_COST)) return;
    addNeed("food", 100); addNeed("mood", 10);   // сразу: ❤️ списаны — Жора сыт, даже если окно закроют до конца сценки
    busy = true; updateLikes(); walk(60);
    later(150, () => { SND.voice("k_feed"); say("КЛАВА", "Жора, кушать!"); });
    later(1000, () => { seeds(); SND.sfx("crinkle"); });
    later(1700, () => { const z = $("slZh"); if (z) z.classList.add("peck"); SND.sfx("gulp"); later(450, () => SND.sfx("gulp", { rate: 1.15 })); });
    later(2400, () => {
      const z = $("slZh"); if (z) z.classList.remove("peck");
      SND.voice("z_yummy"); say("ЖОРА", "Вкусно! Вкусно!"); hop();
      updateNeeds(); api.haptic("success");
    });
    later(4000, () => { walk(50); busy = false; checkHappy(); });
  }
  function seeds() {
    const box = $("slSeeds"); if (!box) return;
    for (let i = 0; i < 9; i++) {
      const s = document.createElement("i"); s.style.left = 20 + Math.random() * 60 + "%"; s.style.animationDelay = Math.random() * 0.35 + "s";
      box.appendChild(s); setTimeout(() => s.remove(), 1500);
    }
  }
  function selfie() {
    busy = true; walk(50);
    SND.voice("k_selfie"); say("КЛАВА", "Улыбочку!");
    later(1100, () => {
      SND.sfx("shutter"); api.haptic("light");
      const f = $("slFlash"); if (f) { f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); }
      drawKl("sparkle");
      const s = S(), H = home();
      const p = { o: api.opts({ mood: "sparkle" }), sc: s.scene || "room", zw: s.zhoraWear || "", t: Date.now() };
      H.photos.unshift(p); if (H.photos.length > MAX_PHOTOS) H.photos.length = MAX_PHOTOS;
      addNeed("mood", 8); updateNeeds();
      later(600, () => { busy = false; showPhoto(p); checkHappy(); });
    });
  }
  function dance() {
    busy = true; walk(50);
    SND.voice("k_dance"); say("КЛАВА", "Танцуем!");
    later(800, () => {
      SND.loop("disco");
      const kl = $("slKl"), zh = $("slZh");
      if (kl) kl.classList.add("dance"); if (zh) zh.classList.add("dance");
      drawKl("happy");
      let n = 0;
      const iv = setInterval(() => { fxAt($("slKl"), ["🎵", "🎶", "✨", "💖"], 2); if (++n % 2) api.haptic("light"); }, 450);
      timers.push(iv);
      later(4400, () => {
        clearInterval(iv); SND.loop(null);
        const k2 = $("slKl"), z2 = $("slZh");
        if (k2) k2.classList.remove("dance"); if (z2) z2.classList.remove("dance");
        drawKl(); addNeed("mood", 20); updateNeeds();
        const wed = S().scene === "wedding";
        SND.voice(wed ? "z_gorko" : "z_beauty"); say("ЖОРА", wed ? "Горько! Горько!" : "Красота! Красота!"); hop();
        busy = false; checkHappy();
      });
    });
  }
  function mirror() {
    busy = true; walk(40);
    later(900, () => { SND.sfx("glint"); SND.voice("k_mirror"); say("КЛАВА", "Ну красотка же!"); drawKl("sparkle"); addNeed("mood", 5); updateNeeds(); });
    later(2600, () => { busy = false; setMode("makeup"); });
  }
  function checkHappy() {
    const H = home(), d = api.dayKey();
    if (H.happyDay === d || need("food") < 80 || need("mood") < 80) { updateHappy(); return; }
    H.happyDay = d; api.addLikes(HAPPY_BONUS); api.save();
    later(1700, () => {
      updateLikes(); updateHappy();
      SND.voice("k_goodday"); SND.sfx("fanfare", { vol: 0.45 }); say("КЛАВА", "Какой хороший день!");
      api.confetti(40); api.haptic("success"); api.toast(`🌞 Счастливый день! +${HAPPY_BONUS} ❤️`);
    });
  }

  // ---------------- альбом ----------------
  const dateText = (t) => new Date(t).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  const photo = (p) => `<div class="sl-ph"><div class="ph-bg">${KS.svg(p.sc, { still: true })}</div>
    <div class="ph-k">${A.klavaSVG(p.o)}</div><div class="ph-z">${A.zhoraSVG(p.zw)}</div></div>`;
  function showPhoto(p) {
    overlay(`<div class="sl-pol big">${photo(p)}<div class="sl-cap">Клава и Жора · ${dateText(p.t)}</div></div>
      <button class="btn big" data-sl="ov">В альбом ✓</button>`);
  }
  function album() {
    const ph = home().photos;
    overlay(`<div class="sl-card"><div class="big-t">📒 АЛЬБОМ</div>
      ${ph.length ? `<div class="sl-alb">${ph.map((p) => `<div class="sl-pol">${photo(p)}<div class="sl-cap">${dateText(p.t)}</div></div>`).join("")}</div>`
        : `<div class="sub">Пока пусто — сделай селфи 📸</div>`}
      <div class="fine">Хранятся последние ${MAX_PHOTOS} фото</div>
      <button class="btn big" data-sl="ov">Закрыть</button></div>`);
    SND.sfx("flip", { vol: 0.5 });
  }
  function overlay(html) {
    closeOv();
    ov = document.createElement("div"); ov.className = "sl-ov"; ov.innerHTML = html;
    scr.querySelector(".sl-in").appendChild(ov);
  }
  function closeOv() { if (ov) { ov.remove(); ov = null; } }

  // окно поменяло размер (повернули телефон, Телеграм развернулся на весь экран) — рамка приближённой кисти подстраивается
  window.addEventListener("resize", () => { if (scr && !scr.hidden && mode === "makeup" && tool === "paint") applyView(); });

  window.KlavaSalon = { open, close, need, init: (a) => { api = a; }, isOpen: () => !!scr && !scr.hidden };
})();

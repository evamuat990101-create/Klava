// «Салон Клавы» — отдельное окно на весь экран (как игры). Три режима:
//  💄 Макияж — косметичка: помада, блеск, тени, подводка, тушь, румяна, брови, кисть, наклейки, смыть;
//  🔄 360°   — покрутить Клаву пальцем: перед и спина нарисованы, поворот как у бумажной куклы;
//  🏠 Дом    — как в «Симс»: Жора хочет есть, у Клавы настроение. Покормить, селфи, танцы, зеркало.
// Макияж сохраняется в S.makeup и виден на главном экране; дом — в S.home.
(function () {
  const A = window.KlavaArt, KS = window.KlavaScenes;
  const SND = window.KlavaSound || { sfx() { }, voice() { return 0; }, pick() { }, seq() { }, loop() { } };
  const HOUR = 3600000;
  const FOOD_H = 12, MOOD_H = 24;          // за сколько часов сытость Жоры / настроение Клавы падают со 100 до 0
  const FEED_COST = 10, HAPPY_BONUS = 30, MAX_PHOTOS = 12;
  const FACE_VIEW = "40 110 704 704";       // крупный план лица в косметичке

  const PAL = {
    // помада: нюд, роза, ягода, красная, коралл, розовая, слива, персик, вишня
    lips: ["#C98A86", "#D9667A", "#A8325A", "#C8243C", "#F07264", "#F48FB1", "#7D3C6B", "#F2A07B", "#8E1F35"],
    // тени: шампань, розовое золото, мальва, шоколад, сирень, персик, дымчатые, изумруд, небо, золото
    shadow: ["#E8C9A0", "#E3A291", "#B98AA6", "#9C6B52", "#B79CF0", "#F5B38A", "#6E6478", "#3FAE8C", "#7CB8E8", "#E0B84F"],
    liner: ["#1E1418", "#5C3B2A", "#2B4BA8", "#7A3BB0", "#1FA67A", "#E8B931", "#FF5FA2", "#FFFFFF"],
    lashes: ["#1E1418", "#5C3B2A", "#2B4BA8", "#7A3BB0", "#FF5FA2", "#1FA67A"],
    blush: ["#FF9E80", "#F47C94", "#FF8FB3", "#D9577A", "#FF7F6E", "#D7A0E8"],
    glow: ["#FFFFFF", "#FFF1D6", "#FFE0A8", "#FFD6E6", "#E6DCFF"],   // хайлайтер: жемчуг, шампань, золото, розовый, лунный
    brows: ["#4A2E22", "#5C3B2A", "#8A4B2E", "#C9A26B", "#1E1418", "#FF5FA2", "#9A8A94"],
    paint: ["#FF5FA2", "#E84F5E", "#FFD84D", "#7FDDB9", "#3CC69B", "#7CC6F2", "#B79CF0", "#FFFFFF", "#3A2730"],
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
    { id: "paint", i: "🖌️", n: "Кисть", tip: "Рисуй пальцем прямо на лице" },
    { id: "stickers", i: "⭐", n: "Наклейки", tip: "Коснись — наклейка встанет туда" },
    { id: "wipe", i: "🧽", n: "Смыть", tip: "Что смыть?" },
  ];
  const STICKERS = ["heart", "star", "gem", "butterfly", "flower", "sparkle"];
  const SIZES = [[10, "Тонкая"], [20, "Средняя"], [34, "Толстая"]];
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
  const sel = { liner: "cat", lashes: "long", paintW: 20, paintC: "#FF5FA2", sticker: "heart" };
  const $ = (id) => document.getElementById(id);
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
          <div class="sl-title">САЛОН КЛАВЫ</div><div class="pill"><span>❤️</span><b id="slLikes"></b></div></div>
        <div class="sl-modes">${[["makeup", "💄", "Макияж"], ["turn", "🔄", "360°"], ["home", "🏠", "Дом"]]
          .map(([k, i, n]) => `<button data-m="${k}"><i>${i}</i>${n}</button>`).join("")}</div>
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
      case "tool": tool = v; SND.sfx("click", { vol: 0.35 }); drawBag(); drawOpts(); break;
      case "color": if (tool === "paint") { sel.paintC = v; drawOpts(); SND.sfx("click", { vol: 0.35 }); } else apply(tool, v); break;
      case "style": sel[tool] = v; apply(tool, null); break;
      case "size": sel.paintW = +v; drawOpts(); SND.sfx("click", { vol: 0.35 }); break;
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
  function drawMakeup() {
    $("slBody").innerHTML = `<div class="sl-face" id="slFace"></div>
      <div class="sl-bag" id="slBag">${TOOLS.map((t) => `<button data-sl="tool" data-v="${t.id}"><i>${t.i}</i>${t.n}</button>`).join("")}</div>
      <div class="sl-opts" id="slOpts"></div>
      <div class="sl-acts"><button class="btn sl-b" data-sl="undo">↶ Назад</button><button class="btn sl-b" data-sl="random">🎲 Случайно</button>
        <button class="btn sl-b go" data-sl="done">✓ Готово</button></div>`;
    drawFace(); drawBag(); drawOpts();
    const f = $("slFace");
    f.addEventListener("pointerdown", faceDown);
    f.addEventListener("pointermove", faceMove);
    f.addEventListener("pointerup", faceUp);
    f.addEventListener("pointercancel", faceUp);
  }
  // очки снимаем, пока красимся (иначе толстая оправа закрывает глаза) — и свои, и очки из сундука
  function drawFace(m) {
    const f = $("slFace"); if (!f) return;
    const o = api.opts({ mood: m || "normal", view: FACE_VIEW, glasses: "lenses" });
    if (o.wear) delete o.wear.eyes;
    f.innerHTML = A.klavaSVG(o);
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
    if (t.st && !ext) h += `<div class="sl-st">${t.st.map(([k, n]) => `<button data-sl="style" data-v="${k}" class="${(m[tool] ? m[tool].s : sel[tool]) === k ? "on" : ""}">${n}</button>`).join("")}</div>`;
    if (tool === "paint") h += `<div class="sl-st">${SIZES.map(([w, n]) => `<button data-sl="size" data-v="${w}" class="${sel.paintW === w ? "on" : ""}"><span class="sz" style="width:${w / 2 + 4}px;height:${w / 2 + 4}px;background:${sel.paintC}"></span>${n}</button>`).join("")}</div>`;
    if (PAL[tool]) h += `<div class="sl-pal">${PAL[tool].map((x) => `<button data-sl="color" data-v="${x}" class="${c === x ? "on" : ""}" style="background:${x}"></button>`).join("")}</div>`;
    if (tool === "gloss") h += `<div class="sl-st"><button data-sl="gloss" data-v="1" class="${m.gloss ? "on" : ""}">✨ С блеском</button><button data-sl="gloss" data-v="0" class="${!m.gloss ? "on" : ""}">Без блеска</button></div>`;
    if (tool === "stickers") h += `<div class="sl-stk">${STICKERS.map((k) => `<button data-sl="stk" data-v="${k}" class="${sel.sticker === k ? "on" : ""}"><svg viewBox="-24 -24 48 48">${A.sticker(k, 0, 0, 40, 0)}</svg></button>`).join("")}</div>`;
    if (tool === "wipe") {
      const list = WIPE.filter((w) => w[2](m));
      h += list.length ? `<div class="sl-st wrap">${list.map((w) => `<button data-sl="wipe" data-v="${w[0]}">${w[1]}</button>`).join("")}</div>` : "";
    }
    const tip = tool === "wipe" && !Object.keys(m).length ? "Лицо и так чистое ✨"
      : ext ? "💫 Ресницы наращены — тушь их только красит. Другой вид — в «Бьюти-процедурах» → «Ресницы»" : t.tip;
    h += `<div class="sl-tip">${tip}</div>`;
    $("slOpts").innerHTML = h;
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
  function randomLook() {
    snap();
    const m = mk();
    m.lips = rnd(PAL.lips); m.shadow = rnd(PAL.shadow); m.blush = rnd(PAL.blush);
    if (Math.random() < 0.6) m.glow = rnd(PAL.glow); else delete m.glow;
    if (Math.random() < 0.5) m.gloss = true; else delete m.gloss;
    m.liner = { s: rnd(["thin", "cat", "cat", "bold"]), c: rnd(PAL.liner.slice(0, 4)) };
    m.lashes = { s: S().pick.lash ? (m.lashes && m.lashes.s) || "natural" : rnd(["natural", "long", "doll"]), c: rnd(PAL.lashes) };   // с наращиванием — только цвет
    api.save(); drawFace("sparkle"); drawOpts(); later(700, () => drawFace());
    SND.sfx("magic"); sparkles($("slFace"), 8); api.haptic("light");
  }
  function done() {
    drawFace("sparkle");
    SND.voice("k_look"); api.confetti(30); api.haptic("success");
    later(1300, () => setMode("turn", { spin: true }));
  }

  // экранные ↔ рисуночные координаты
  function toSvg(svg, e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [Math.round(q.x), Math.round(q.y)];
  }
  function toScreen(svg, x, y) {
    const p = svg.createSVGPoint(); p.x = x; p.y = y;
    const q = p.matrixTransform(svg.getScreenCTM()); return [q.x, q.y];
  }
  const dOf = (pts) => "M " + pts.map((p) => p.join(",")).join(" L ") + (pts.length === 1 ? ` L ${pts[0][0]},${pts[0][1] + 0.5}` : "");

  function faceDown(e) {
    const svg = e.currentTarget.querySelector("svg"); if (!svg) return;
    const [x, y] = toSvg(svg, e);
    if (tool === "paint") {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) { }
      snap();
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      for (const [k, val] of [["fill", "none"], ["stroke", sel.paintC], ["stroke-width", sel.paintW], ["stroke-linecap", "round"], ["stroke-linejoin", "round"], ["opacity", "0.88"]]) p.setAttribute(k, val);
      stroke = { pts: [[x, y]], el: p };
      p.setAttribute("d", dOf(stroke.pts)); svg.appendChild(p);
      SND.sfx("brush", { vol: 0.3, rate: 1.1 });
      return;
    }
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
    if (!stroke) return;
    const svg = $("slFace").querySelector("svg"); if (!svg) return;
    const [x, y] = toSvg(svg, e), [lx, ly] = stroke.pts[stroke.pts.length - 1];
    if (Math.hypot(x - lx, y - ly) < 6 || stroke.pts.length > 160) return;
    stroke.pts.push([x, y]); stroke.el.setAttribute("d", dOf(stroke.pts));
  }
  function faceUp() {
    if (!stroke) return;
    const m = mk(); m.paint = m.paint || [];
    m.paint.push({ c: sel.paintC, w: sel.paintW, d: dOf(stroke.pts) });
    if (m.paint.length > 60) m.paint.shift();
    stroke = null; api.save(); drawFace();
  }

  // кисточка пробегает по зоне + звук
  function brush(t) {
    const f = $("slFace"), svg = f && f.querySelector("svg");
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
    busy = true; updateLikes(); walk(60);
    later(150, () => { SND.voice("k_feed"); say("КЛАВА", "Жора, кушать!"); });
    later(1000, () => { seeds(); SND.sfx("crinkle"); });
    later(1700, () => { const z = $("slZh"); if (z) z.classList.add("peck"); SND.sfx("gulp"); later(450, () => SND.sfx("gulp", { rate: 1.15 })); });
    later(2400, () => {
      const z = $("slZh"); if (z) z.classList.remove("peck");
      SND.voice("z_yummy"); say("ЖОРА", "Вкусно! Вкусно!"); hop();
      addNeed("food", 100); addNeed("mood", 10); updateNeeds(); api.haptic("success");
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

  window.KlavaSalon = { open, close, need, init: (a) => { api = a; }, isOpen: () => !!scr && !scr.hidden };
})();

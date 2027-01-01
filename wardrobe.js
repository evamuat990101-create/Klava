// «Гардероб Клавы» — окно на весь экран (как салон). Три режима:
//  🎁 Сундуки — серебряный (500 ❤️), золотой (2000 ❤️), бриллиантовый (25 💎): одно открытие — одна новая вещь;
//  👚 Мои вещи — Клава в полный рост, вещи по разделам, нажал — надела, ещё раз — сняла; «💾 Сохранить образ» — в «Мои образы»;
//  👑 Образы — готовые наборы за 💎: покупаются целиком и сразу надеваются.
// С 16.12 «Мои вещи» и «Образы» живут прямо во вкладке «Гардероб» (game.js), а кнопка «🎁 Сундуки» открывает это окно
// только с сундуками (open("chests", { solo: true })). Все три режима остаются для «Цветочного» → «👗 Открыть гардероб».
// Плитки вещей, разделы и карточки образов — общие для окна и вкладки (KlavaWardrobe.ui).
// Вещи и рисунки — items.js; деньги, сохранение и что с чем не надевается вместе — game.js (api).
(function () {
  const A = window.KlavaArt, KI = window.KlavaItems;
  const SND = window.KlavaSound || { sfx() { }, voice() { return 0; } };
  let api = null, scr = null, mode = "chests", cat = "all", busy = false, full = false, timers = [], lastGot = null, solo = false;
  const $ = (id) => document.getElementById(id);
  const S = () => api.S();
  const fmt = (n) => n.toLocaleString("ru-RU");
  const later = (ms, f) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const TIER_LABEL = { s: "обычная", g: "редкая", d: "роскошная", p: "из образа" };
  const owned = () => S().items || [];
  const has = (id) => owned().includes(id);
  const worn = (id) => { const it = KI.byId(id); return !!it && (S().wear || {})[it.slot] === id; };
  const left = (t) => KI.CHESTS[t].filter((id) => !has(id)).length;
  const price = (t) => `${fmt(KI.TIER[t].price)} ${KI.TIER[t].cur === "likes" ? "❤️" : "💎"}`;

  // ---------------- общие куски: «Мои вещи» и «Образы» (это окно и вкладка «Гардероб» в game.js) ----------------
  // Разделы вещей: [ключ, значок, название]. Ключ — место на теле (slot), кроме «Всё», «Наряды» (старые наряды Клавы —
  // только во вкладке) и «Сияние» (вещи из магазина «✨ Сияние», номера на «y»: они есть и в своих разделах, со значком ✨)
  // «Аукцион» — образы в одном экземпляре (xa001…, auction.js), раздел есть только у хозяек.
  // «Санта» — образы «Тайного Санты» (xs001…): отдельный раздел, чтобы не искать их среди платьев; есть он только у тех, кому они достались
  const CATS = [["all", "✨", "Всё"], ["kg", "👑", "От Клавы"], ["auc", "🔨", "Аукцион"], ["trip", "✈️", "Отпуск"], ["santa", "🎅", "Санта"], ["outfits", "🧥", "Наряды"], ["glow", "✨", "Сияние"], ["top", "👚", "Верх"], ["bottom", "👖", "Низ"],
    ["dress", "👗", "Платья"], ["coat", "🧥", "Верхняя одежда"], ["legs", "🧦", "Чулки и носки"], ["shoes", "👠", "Обувь"], ["bag", "👜", "Сумки"],
    ["head", "🎩", "Голова"], ["hacc", "🎀", "Для волос"], ["ears", "💎", "Серьги"], ["neck", "📿", "Шея"], ["eyes", "🕶️", "Очки"], ["hand", "🧸", "В руках"], ["wings", "🦋", "Крылья"], ["pet", "🐾", "Питомцы"]];
  const isGlow = (id) => typeof id === "string" && id[0] === "y";
  const isAuc = (id) => /^xa\d{3}$/.test(String(id));
  const isKg = (id) => /^xg\d{3}$/.test(String(id));   // подарки от Клавы (31.12): раздел есть только у тех, кому они достались
  const isTrip = (id) => /^xt\d{3}$/.test(String(id));   // из поездок Клавы (trip.js): раздел есть у тех, кто ездил
  const isSanta = (id) => /^xs\d{3}$/.test(String(id));
  const santaQ = (id) => (((window.SANTA_LOOKS || {}).list || [])[+String(id).slice(2) - 1] || {}).q || 0;   // уровень образа и его короны: 2 — максимальный
  // «Собрано N из 300» — только вещи из сундуков: без вещей из готовых образов (p…) и из «Сияния» (y…)
  const chestGot = (ids) => (ids || []).filter((id) => /^[sgd]\d/.test(id)).length;
  // свои вещи, которые знает каталог (незнакомые номера не показываем, но и не выбрасываем); новые — первыми.
  // Подарки Санты приходят все разом, поэтому между собой они стоят по уровню: сначала максимальные. Места остальных вещей не меняются
  function mineOf(ids) {
    const l = (ids || []).map((id) => KI.byId(id)).filter(Boolean).reverse(), sn = l.filter((it) => /^x[sc]\d{3}$/.test(it.id));
    if (sn.length < 2) return l;
    const by = sn.map((it, i) => [it, santaQ(it.id), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]); let k = 0;
    return l.map((it) => (/^x[sc]\d{3}$/.test(it.id) ? by[k++][0] : it));
  }
  function countOf(list) {   // сколько вещей в каждом разделе
    const n = { all: list.length, glow: 0, santa: 0, auc: 0, kg: 0, trip: 0 };
    for (const it of list) { n[it.slot] = (n[it.slot] || 0) + 1; if (isGlow(it.id)) n.glow++; if (isSanta(it.id)) n.santa++; if (isAuc(it.id)) n.auc++; if (isKg(it.id)) n.kg++; if (isTrip(it.id)) n.trip++; }
    return n;
  }
  const inCat = (it, c) => c === "all" || (c === "glow" ? isGlow(it.id) : c === "santa" ? isSanta(it.id) : c === "auc" ? isAuc(it.id) : c === "kg" ? isKg(it.id) : c === "trip" ? isTrip(it.id) : it.slot === c);
  // «Ещё 1 вещь ждёт / 3 вещи ждут / 260 вещей ждут в сундуках»
  const moreText = (n) => `Ещё ${n} ${n % 10 === 1 && n % 100 !== 11 ? "вещь ждёт" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "вещи ждут" : "вещей ждут"} в сундуках`;
  // рамка плитки: серебро, золото, бриллиант, вещь из образа; у «Сияния» — по уровню (1 розовый, 2 золотой, 3 сиреневый)
  const tierCls = (it) => (it.t ? "wr-" + it.t : isGlow(it.id) ? "wr-y" + (it.tier || 1) : "");
  // плитка вещи: attr — что делает нажатие (data-w здесь, data-act во вкладке); pic — картинка сразу,
  // без неё — пустое место, картинку вставят, когда плитку станет видно (вещей бывают сотни)
  function tileHTML(it, on, attr, pic, hide) {
    const y = isGlow(it.id);
    return `<button class="wr-it ${tierCls(it)}${on ? " on" : ""}" data-c="${it.slot}"${y ? " data-y=\"1\"" : ""}${isSanta(it.id) ? " data-sn=\"1\"" : ""}${isAuc(it.id) ? " data-au=\"1\"" : ""}${isKg(it.id) ? " data-kg=\"1\"" : ""} ${attr} data-v="${it.id}"${hide ? " hidden" : ""}>`
      + `<i class="wr-th${pic ? " ok" : ""}" data-th="i:${it.id}">${pic || ""}</i>${y ? `<em class="wr-yb">✨</em>` : isAuc(it.id) ? `<em class="wr-yb">🔨</em>` : isKg(it.id) ? `<em class="wr-yb">👑</em>` : isTrip(it.id) ? `<em class="wr-yb">✈️</em>` : ""}<span>${it.name}</span></button>`;
  }
  // «🎲 Случайный»: платье или верх с низом, остальное — как повезёт. Готовый образ из «Сияния» (covers) сам закрывает
  // верх, низ и ещё что-то — на эти места ничего не добавляем
  function randomPick(ids) {
    const by = {}; for (const it of mineOf(ids)) (by[it.slot] = by[it.slot] || []).push(it);
    const rnd = (a) => a[Math.floor(Math.random() * a.length)], pick = [];
    if (by.dress && (!by.top || Math.random() < 0.5)) pick.push(rnd(by.dress)); else { if (by.top) pick.push(rnd(by.top)); if (by.bottom) pick.push(rnd(by.bottom)); }
    const cov = new Set(pick.flatMap((it) => it.covers || []));
    for (const s of ["coat", "legs", "shoes", "bag", "head", "hacc", "ears", "neck", "eyes", "hand", "wings", "pet"]) {
      if (by[s] && !cov.has(s) && Math.random() < (s === "coat" || s === "hand" || s === "wings" || s === "pet" ? 0.35 : s === "legs" || s === "hacc" ? 0.5 : 0.7)) pick.push(rnd(by[s]));
    }
    return pick.map((it) => it.id);
  }
  // карточка готового образа; act(что, id) → атрибуты кнопки ("wear" — надеть свой, "buy" — примерить и купить);
  // attr — ещё атрибуты карточки
  function lookCard(L, mine, on, act, pic, attr) {
    const lk = L.cur === "likes";
    return `<div class="wr-look${mine ? " mine" : ""}${on ? " on" : ""}"${attr ? " " + attr : ""}>${L.fresh && !mine ? `<span class="wr-new">новинка</span>` : ""}
      <div class="wr-look-k" ${act(mine ? "wear" : "buy", L.id)}>${pic}${mine ? "" : `<span class="wr-try">👀 примерить</span>`}</div>
      <b>${L.name}</b><div class="sub">${L.note}</div>
      ${on ? `<span class="tag wr-on">✓ надето</span>` : mine ? `<button class="btn mini" ${act("wear", L.id)}>Надеть</button>`
        : `<button class="btn mini${lk ? " lk" : " gl"}" ${act("buy", L.id)}>${fmt(L.price)} ${lk ? "❤️" : "💎"}</button>`}</div>`;
  }
  // образ сейчас на Клаве: все его вещи надеты
  const lookOn = (L, wear) => L.items.every((id) => { const it = KI.byId(id); return !!it && (wear || {})[it.slot] === id; });

  // ---------------- сундук (SVG) ----------------
  const CH = {
    s: { body: "#BAC4D6", lid: "#D3DBE8", band: "#8C98AE", trim: "#F2F6FC", lock: "#E9EEF6" },
    g: { body: "#F2B93B", lid: "#FFD064", band: "#C98B1E", trim: "#FFF0B0", lock: "#FFE38A" },
    d: { body: "#7FD0FF", lid: "#A8E2FF", band: "#4F9FE0", trim: "#EFFBFF", lock: "#FFFFFF" },
  };
  function chestSVG(t, open) {
    const c = CH[t], OL = "#2E2530";
    const gems = t === "d" ? `<path d="M 100,40 L 110,50 L 100,62 L 90,50 Z" fill="#FF8CC4" stroke="${OL}" stroke-width="3"/><path d="M 62,46 L 70,54 L 62,63 L 54,54 Z" fill="#B79CF0" stroke="${OL}" stroke-width="3"/><path d="M 138,46 L 146,54 L 138,63 L 130,54 Z" fill="#7FDDB9" stroke="${OL}" stroke-width="3"/>` : "";
    const lock = `<path d="M 100,112 C 84,100 84,86 94,86 Q 100,86 100,93 Q 100,86 106,86 C 116,86 116,100 100,112 Z" fill="${c.lock}" stroke="${OL}" stroke-width="4"/><circle cx="100" cy="96" r="3.5" fill="${OL}"/>`;
    const body = `<rect x="18" y="80" width="164" height="78" rx="10" fill="${c.body}" stroke="${OL}" stroke-width="5"/>
      <rect x="42" y="80" width="16" height="78" fill="${c.band}" stroke="${OL}" stroke-width="4"/><rect x="142" y="80" width="16" height="78" fill="${c.band}" stroke="${OL}" stroke-width="4"/>
      <path d="M 26,148 L 174,148" stroke="${c.band}" stroke-width="6" opacity=".6"/>`;
    if (!open) return `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg">${body}
      <path d="M 18,84 L 18,58 Q 18,16 100,16 Q 182,16 182,58 L 182,84 Z" fill="${c.lid}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 42,84 L 42,22 L 58,19 L 58,84 Z M 142,84 L 142,19 L 158,22 L 158,84 Z" fill="${c.band}" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M 30,40 Q 60,24 90,22" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <rect x="14" y="76" width="172" height="12" rx="5" fill="${c.trim}" stroke="${OL}" stroke-width="4"/>${gems}${lock}</svg>`;
    return `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg">
      <path d="M 22,82 L 30,14 Q 100,0 170,14 L 178,82 Z" fill="${c.band}" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 34,76 L 40,24 Q 100,12 160,24 L 166,76 Z" fill="${A.shade(c.body, -0.3)}" stroke="${OL}" stroke-width="4"/>
      <ellipse cx="100" cy="82" rx="78" ry="16" fill="#FFF7C8" stroke="${OL}" stroke-width="4"/>
      <ellipse cx="100" cy="80" rx="60" ry="9" fill="#FFFFFF"/>${body}
      <rect x="14" y="76" width="172" height="12" rx="5" fill="${c.trim}" stroke="${OL}" stroke-width="4"/>${lock}</svg>`;
  }

  // ---------------- окно ----------------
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
  // o.solo — только сундуки (кнопка «🎁 Сундуки» во вкладке «Гардероб»): без режимов, а «👗 Надеть» после сундука
  // закрывает окно и показывает вещь во вкладке (api.wearGot)
  function open(m, o) {
    if (!scr) {
      scr = document.createElement("div"); scr.id = "wardrobeScreen"; scr.className = "gs wr"; scr.hidden = true;
      document.body.appendChild(scr);
      scr.addEventListener("click", onClick);
    }
    if (scr.hidden) {
      solo = !!(o && o.solo) && !!api.wearGot;
      scr.hidden = false; document.body.classList.add("gs-on"); tgEnter();
      scr.innerHTML = `<div class="gs-in sl-in">
        <div class="gs-top"><button class="gs-x" data-w="close">✕ Закрыть</button>
          <div class="sl-title">${solo ? "СУНДУКИ" : "ГАРДЕРОБ"}</div><div class="wr-pills"><div class="pill"><span>❤️</span><b id="wrLikes"></b></div><div class="pill"><span>💎</span><b id="wrGl"></b></div></div></div>
        ${solo ? "" : `<div class="sl-modes">${[["chests", "🎁", "Сундуки"], ["closet", "👚", "Мои вещи"], ["looks", "👑", "Образы"]]
          .map(([k, i, n]) => `<button data-wm="${k}"><i>${i}</i>${n}</button>`).join("")}</div>`}
        <div class="sl-body" id="wrBody"></div><div id="wrOv"></div></div>`;
      scr.classList.remove("in"); void scr.offsetWidth; scr.classList.add("in");
      SND.sfx("whoosh");
    }
    if (solo) m = "chests";
    setMode(m || (owned().length ? mode : "chests"));
  }
  function stopAll() { timers.forEach(clearTimeout); timers = []; busy = false; }
  function back() { if ($("wrOv") && $("wrOv").innerHTML) { closeOv(); return; } close(); }
  function close() {
    if (!scr || scr.hidden) return;
    stopAll();
    scr.hidden = true; scr.innerHTML = "";
    document.body.classList.remove("gs-on");
    tgLeave();
    api.onClose();
  }
  function setMode(m) {
    stopAll(); mode = m;
    scr.querySelectorAll("[data-wm]").forEach((b) => b.classList.toggle("on", b.dataset.wm === m));
    scr.dataset.mode = m;
    updatePills();
    if (m === "chests") drawChests(); else if (m === "closet") drawCloset(); else drawLooks();
  }
  function updatePills() { const s = S(); if ($("wrLikes")) $("wrLikes").textContent = fmt(s.likes); if ($("wrGl")) $("wrGl").textContent = fmt(s.glitter); }
  // перерисовать, если окно открыто (например, после покупки блёсток)
  function refresh() { if (scr && !scr.hidden) { updatePills(); if (mode === "closet") drawKlava(); if (mode === "looks") drawLooks(); if (mode === "chests") drawChests(); } }

  function onClick(e) {
    const mb = e.target.closest("[data-wm]"); if (mb) { if (busy) return; if (mb.dataset.wm !== mode) { SND.sfx("click", { vol: 0.35 }); setMode(mb.dataset.wm); } return; }
    const b = e.target.closest("[data-w]"); if (!b) return;
    const v = b.dataset.v;
    switch (b.dataset.w) {
      case "close": back(); break;
      case "chest": openChest(v); break;
      case "cat": cat = v; SND.sfx("click", { vol: 0.35 }); drawCloset(); break;
      case "item": toggle(v); break;
      case "undress": api.undress(); SND.sfx("whoosh", { vol: 0.5 }); drawKlava(); markWorn(); break;
      case "random": randomLook(); break;
      case "saveLook": if (api.saveLook && api.saveLook()) { drawKlava("sparkle"); later(1200, () => drawKlava()); } break;
      case "toChests": setMode("chests"); break;
      case "wearGot":
        closeOv(); SND.sfx("magic"); api.haptic("success");
        if (solo) { api.wearGot(v); close(); break; }   // из вкладки «Гардероб»: надеть и показать вещь там
        api.wear(v, true); cat = KI.byId(v).slot; setMode("closet"); break;
      case "again": closeOv(); openChest(v); break;
      case "chestTk": closeOv(); if (tks()) openChest("g", "t"); break;
      case "ovClose": closeOv(); break;
      case "look": api.buyLook(v); break;
      case "wearLook": api.wearLook(v); SND.sfx("magic"); api.haptic("success"); drawLooks(); break;
    }
  }

  // ---------------- 🎁 сундуки ----------------
  function drawChests() {
    const n = chestGot(owned());
    let h = `<div class="wr-scroll"><div class="wr-hint">Одно открытие — одна случайная новая вещь из этого сундука: повторов нет, у всех оставшихся вещей шанс одинаковый. Чем дороже сундук, тем красивее вещи. Собрано <b>${n} из 300</b>.</div>`;
    for (const t of ["s", "g", "d"]) {
      const T = KI.TIER[t], l = left(t), got = 100 - l;
      h += `<div class="wr-ch wr-${t}"><div class="wr-ch-art">${chestSVG(t, false)}</div>
        <div class="wr-ch-txt"><b>${T.name}</b><div class="sub">${T.desc}</div>
          <div class="wr-prog"><i style="width:${got}%"></i><span>${got} / 100</span></div>
          ${l ? `<button class="btn ${T.cur === "glitter" ? "gl" : "ready"} wr-open" data-w="chest" data-v="${t}">Открыть · ${price(t)}</button>${t === "g" && tks() ? `<button class="btn mini wr-tk" data-w="chestTk" data-v="g">или за 1 🎫 (есть: ${tks()})</button>` : ""}`
            : `<div class="wr-done">✓ Собрано всё!</div>`}</div></div>`;
    }
    $("wrBody").innerHTML = h + `</div>`;
  }
  const tks = () => (api.tickets ? Math.max(0, Math.floor(Number(api.tickets()) || 0)) : 0);
  function openChest(t, by) {   // by "t" — за билет
    if (busy) return;
    if (!left(t)) { api.toast("Этот сундук уже собран целиком ✨"); return; }
    const id = api.openChest(t, by);   // спишет ❤️/💎 и выдаст вещь; не хватило — сам покажет, где взять
    updatePills();
    if (!id) return;
    busy = true; lastGot = id;
    const it = KI.byId(id);
    $("wrOv").innerHTML = `<div class="wr-ov"><div class="wr-rev"><div class="wr-chest shake">${chestSVG(t, false)}</div><div class="wr-tap">Открываем…</div></div></div>`;
    SND.sfx("crinkle", { vol: 0.7 }); SND.sfx("boing", { vol: 0.4 }); api.haptic("light");
    later(900, () => {
      const more = left(t);
      $("wrOv").innerHTML = `<div class="wr-ov"><div class="wr-rev">
        <div class="wr-rays wr-${t}"></div><div class="wr-chest opened">${chestSVG(t, true)}</div>
        <div class="wr-got wr-${t}"><div class="wr-got-th">${KI.thumbHTML(id)}</div><div class="wr-tier">${KI.TIER[t].short} · ${TIER_LABEL[t]}</div><b>${it.name}</b></div>
        <div class="wr-acts"><button class="btn big go" data-w="wearGot" data-v="${id}">👗 Надеть</button>
          ${more ? `<button class="btn ${KI.TIER[t].cur === "glitter" ? "gl" : ""}" data-w="again" data-v="${t}">Ещё раз · ${price(t)}</button>` : `<div class="wr-done">Сундук собран целиком! 🎉</div>`}
          <button class="btn link" data-w="ovClose">Потом</button></div></div></div>`;
      SND.sfx(t === "d" ? "magic" : "sparkle"); SND.sfx("pop", { rate: 1.1 }); api.confetti(t === "d" ? 40 : t === "g" ? 26 : 14); api.haptic("success");
      busy = false;
      drawChests();
    });
  }
  function closeOv() { if ($("wrOv")) $("wrOv").innerHTML = ""; }

  // ---------------- 👚 мои вещи ----------------
  function drawCloset() {
    const mine = mineOf(owned()), cnt = countOf(mine);
    if (cat !== "all" && !cnt[cat]) cat = "all";
    // «💾 Сохранить образ» — в «Мои образы» (вкладка «Гардероб» на главном экране); тогда счётчик вещей — на кнопке «Всё»
    const got = chestGot(owned()), sv = !!api.saveLook;
    $("wrBody").innerHTML = `<div class="wr-stage" id="wrStage"></div>
      <div class="wr-tools"><button class="btn mini" data-w="undress">🧺 Снять всё</button>${sv ? `<button class="btn mini wr-save" data-w="saveLook">💾 Сохранить образ</button>` : `<span>${got} / 300</span>`}
        <button class="btn mini" data-w="random">🎲 Случайно</button></div>
      <div class="wr-cats">${CATS.filter(([k]) => k === "all" || (k !== "outfits" && cnt[k])).map(([k, i, n]) => `<button class="${cat === k ? "on" : ""}" data-w="cat" data-v="${k}"><i>${i}</i>${n}${k === "all" ? (sv ? `<small>${got}/300</small>` : "") : `<small>${cnt[k]}</small>`}</button>`).join("")}</div>
      <div class="wr-grid" id="wrGrid"></div>`;
    drawKlava();
    const list = mine.filter((it) => inCat(it, cat));   // новые — первыми
    let h = list.map((it) => tileHTML(it, worn(it.id), 'data-w="item"', KI.thumbHTML(it.id))).join("");
    const more = 300 - got;
    if (more) h += `<button class="wr-it wr-more" data-w="toChests"><i>🎁</i><span>${moreText(more)}</span></button>`;
    $("wrGrid").innerHTML = h;
  }
  function drawKlava(m) { const st = $("wrStage"); if (st) st.innerHTML = A.klavaSVG(api.opts({ full: true, mood: m || "normal" })); }
  function markWorn() { scr.querySelectorAll(".wr-it[data-v]").forEach((b) => b.classList.toggle("on", worn(b.dataset.v))); }
  function toggle(id) {
    const on = api.wear(id);
    SND.sfx(on ? "pop" : "flip", { vol: 0.6, rate: 0.95 + Math.random() * 0.2 }); api.haptic("light");
    drawKlava(on ? "happy" : "normal"); markWorn();
    later(900, () => drawKlava());
  }
  function randomLook() {
    const pick = randomPick(owned());
    if (!pick.length) { api.toast("Сначала открой сундук 🎁"); return; }
    api.undress(); for (const id of pick) api.wear(id, true);
    SND.sfx("magic"); api.haptic("light");
    drawKlava("sparkle"); markWorn(); later(900, () => drawKlava());
  }

  // ---------------- 👑 образы ----------------
  function drawLooks() {
    let h = `<div class="wr-scroll"><div class="wr-hint">Готовый образ целиком — без сундуков и случайностей. Нажми на образ — примерь на Клаву, понравится — купи. Покупается навсегда, вещи остаются в гардеробе.</div><div class="wr-looks">`;
    const act = (w, id) => `data-w="${w === "wear" ? "wearLook" : "look"}" data-v="${id}"`;
    for (const L of KI.LOOKS) {
      const mine = (S().looks || []).includes(L.id);
      h += lookCard(L, mine, mine && lookOn(L, S().wear), act, A.klavaSVG(api.opts({ full: true, wear: api.lookWear(L.id), mood: "happy" })));
    }
    $("wrBody").innerHTML = h + `</div></div>`;
  }

  window.KlavaWardrobe = { open, close, refresh, ticket: () => { if (scr && !scr.hidden && tks()) openChest("g", "t"); }, chestSVG, init: (a) => { api = a; }, isOpen: () => !!scr && !scr.hidden,
    ui: { CATS, isGlow, chestGot, mineOf, countOf, inCat, moreText, tileHTML, randomPick, lookCard, lookOn } };
})();

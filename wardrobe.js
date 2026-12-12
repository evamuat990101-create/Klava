// «Гардероб Клавы» — окно на весь экран (как салон). Три режима:
//  🎁 Сундуки — серебряный (500 ❤️), золотой (2000 ❤️), бриллиантовый (25 💎): одно открытие — одна новая вещь;
//  👚 Мои вещи — Клава в полный рост, вещи по разделам, нажал — надела, ещё раз — сняла; «💾 Сохранить образ» — в «Мои образы»;
//  👑 Образы — готовые наборы за 💎: покупаются целиком и сразу надеваются.
// Вещи и рисунки — items.js; деньги, сохранение и что с чем не надевается вместе — game.js (api).
(function () {
  const A = window.KlavaArt, KI = window.KlavaItems;
  const SND = window.KlavaSound || { sfx() { }, voice() { return 0; } };
  let api = null, scr = null, mode = "chests", cat = "all", busy = false, full = false, timers = [], lastGot = null;
  const $ = (id) => document.getElementById(id);
  const S = () => api.S();
  const fmt = (n) => n.toLocaleString("ru-RU");
  const later = (ms, f) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const CATS = [["all", "✨", "Всё"], ["top", "👚", "Верх"], ["bottom", "👖", "Низ"], ["dress", "👗", "Платья"], ["shoes", "👠", "Обувь"],
    ["bag", "👜", "Сумки"], ["head", "🎀", "Голова"], ["ears", "💎", "Серьги"], ["neck", "📿", "Шея"], ["eyes", "🕶️", "Очки"]];
  const TIER_LABEL = { s: "обычная", g: "редкая", d: "роскошная", p: "из образа" };
  const owned = () => S().items || [];
  const has = (id) => owned().includes(id);
  const worn = (id) => { const it = KI.byId(id); return !!it && (S().wear || {})[it.slot] === id; };
  const left = (t) => KI.CHESTS[t].filter((id) => !has(id)).length;
  const price = (t) => `${fmt(KI.TIER[t].price)} ${KI.TIER[t].cur === "likes" ? "❤️" : "💎"}`;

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
  function open(m) {
    if (!scr) {
      scr = document.createElement("div"); scr.id = "wardrobeScreen"; scr.className = "gs wr"; scr.hidden = true;
      document.body.appendChild(scr);
      scr.addEventListener("click", onClick);
    }
    if (scr.hidden) {
      scr.hidden = false; document.body.classList.add("gs-on"); tgEnter();
      scr.innerHTML = `<div class="gs-in sl-in">
        <div class="gs-top"><button class="gs-x" data-w="close">✕ Закрыть</button>
          <div class="sl-title">ГАРДЕРОБ</div><div class="wr-pills"><div class="pill"><span>❤️</span><b id="wrLikes"></b></div><div class="pill"><span>💎</span><b id="wrGl"></b></div></div></div>
        <div class="sl-modes">${[["chests", "🎁", "Сундуки"], ["closet", "👚", "Мои вещи"], ["looks", "👑", "Образы"]]
          .map(([k, i, n]) => `<button data-wm="${k}"><i>${i}</i>${n}</button>`).join("")}</div>
        <div class="sl-body" id="wrBody"></div><div id="wrOv"></div></div>`;
      scr.classList.remove("in"); void scr.offsetWidth; scr.classList.add("in");
      SND.sfx("whoosh");
    }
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
      case "wearGot": closeOv(); api.wear(v, true); cat = KI.byId(v).slot; setMode("closet"); SND.sfx("magic"); api.haptic("success"); break;
      case "again": closeOv(); openChest(v); break;
      case "ovClose": closeOv(); break;
      case "look": api.buyLook(v); break;
      case "wearLook": api.wearLook(v); SND.sfx("magic"); api.haptic("success"); drawLooks(); break;
    }
  }

  // ---------------- 🎁 сундуки ----------------
  function drawChests() {
    const n = owned().filter((id) => id[0] !== "p").length;
    let h = `<div class="wr-scroll"><div class="wr-hint">Одно открытие — одна случайная новая вещь из этого сундука: повторов нет, у всех оставшихся вещей шанс одинаковый. Чем дороже сундук, тем красивее вещи. Собрано <b>${n} из 300</b>.</div>`;
    for (const t of ["s", "g", "d"]) {
      const T = KI.TIER[t], l = left(t), got = 100 - l;
      h += `<div class="wr-ch wr-${t}"><div class="wr-ch-art">${chestSVG(t, false)}</div>
        <div class="wr-ch-txt"><b>${T.name}</b><div class="sub">${T.desc}</div>
          <div class="wr-prog"><i style="width:${got}%"></i><span>${got} / 100</span></div>
          ${l ? `<button class="btn ${T.cur === "glitter" ? "gl" : "ready"} wr-open" data-w="chest" data-v="${t}">Открыть · ${price(t)}</button>`
            : `<div class="wr-done">✓ Собрано всё!</div>`}</div></div>`;
    }
    $("wrBody").innerHTML = h + `</div>`;
  }
  function openChest(t) {
    if (busy) return;
    if (!left(t)) { api.toast("Этот сундук уже собран целиком ✨"); return; }
    const id = api.openChest(t);   // спишет ❤️/💎 и выдаст вещь; не хватило — сам покажет, где взять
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
        <div class="wr-got wr-${t}"><div class="wr-got-th">${KI.thumb(id)}</div><div class="wr-tier">${KI.TIER[t].short} · ${TIER_LABEL[t]}</div><b>${it.name}</b></div>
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
    const mine = owned().map((id) => KI.byId(id)).filter(Boolean);
    const cnt = {}; for (const it of mine) cnt[it.slot] = (cnt[it.slot] || 0) + 1;
    if (cat !== "all" && !cnt[cat]) cat = "all";
    // «💾 Сохранить образ» — в «Мои образы» (вкладка «Гардероб» на главном экране); тогда счётчик вещей — на кнопке «Всё»
    const got = mine.filter((x) => x.t !== "p").length, sv = !!api.saveLook;
    $("wrBody").innerHTML = `<div class="wr-stage" id="wrStage"></div>
      <div class="wr-tools"><button class="btn mini" data-w="undress">🧺 Снять всё</button>${sv ? `<button class="btn mini wr-save" data-w="saveLook">💾 Сохранить образ</button>` : `<span>${got} / 300</span>`}
        <button class="btn mini" data-w="random">🎲 Случайно</button></div>
      <div class="wr-cats">${CATS.filter(([k]) => k === "all" || cnt[k]).map(([k, i, n]) => `<button class="${cat === k ? "on" : ""}" data-w="cat" data-v="${k}"><i>${i}</i>${n}${k === "all" ? (sv ? `<small>${got}/300</small>` : "") : `<small>${cnt[k]}</small>`}</button>`).join("")}</div>
      <div class="wr-grid" id="wrGrid"></div>`;
    drawKlava();
    const list = mine.filter((it) => cat === "all" || it.slot === cat).reverse();   // новые — первыми
    let h = list.map((it) => `<button class="wr-it wr-${it.t}${worn(it.id) ? " on" : ""}" data-w="item" data-v="${it.id}">${KI.thumb(it.id)}<span>${it.name}</span></button>`).join("");
    const more = 300 - mine.filter((x) => x.t !== "p").length;
    if (more) h += `<button class="wr-it wr-more" data-w="toChests"><i>🎁</i><span>Ещё ${more} ${more % 10 === 1 && more % 100 !== 11 ? "вещь ждёт" : "вещей ждут"} в сундуках</span></button>`;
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
    const mine = owned().map((id) => KI.byId(id)).filter(Boolean);
    if (!mine.length) { api.toast("Сначала открой сундук 🎁"); return; }
    const by = {}; for (const it of mine) (by[it.slot] = by[it.slot] || []).push(it.id);
    const rnd = (a) => a[Math.floor(Math.random() * a.length)];
    const pick = [];
    if (by.dress && (!by.top || Math.random() < 0.5)) pick.push(rnd(by.dress)); else { if (by.top) pick.push(rnd(by.top)); if (by.bottom) pick.push(rnd(by.bottom)); }
    for (const s of ["shoes", "bag", "head", "ears", "neck", "eyes"]) if (by[s] && Math.random() < 0.7) pick.push(rnd(by[s]));
    api.undress(); for (const id of pick) api.wear(id, true);
    SND.sfx("magic"); api.haptic("light");
    drawKlava("sparkle"); markWorn(); later(900, () => drawKlava());
  }

  // ---------------- 👑 образы ----------------
  function drawLooks() {
    let h = `<div class="wr-scroll"><div class="wr-hint">Готовый образ целиком — без сундуков и случайностей. Нажми на образ — примерь на Клаву, понравится — купи. Покупается навсегда, вещи остаются в гардеробе.</div><div class="wr-looks">`;
    for (const L of KI.LOOKS) {
      const mine = (S().looks || []).includes(L.id), lk = L.cur === "likes";
      h += `<div class="wr-look${mine ? " mine" : ""}">${L.fresh && !mine ? `<span class="wr-new">новинка</span>` : ""}
        <div class="wr-look-k" data-w="${mine ? "wearLook" : "look"}" data-v="${L.id}">${A.klavaSVG(api.opts({ full: true, wear: api.lookWear(L.id), mood: "happy" }))}${mine ? "" : `<span class="wr-try">👀 примерить</span>`}</div>
        <b>${L.name}</b><div class="sub">${L.note}</div>
        ${mine ? `<button class="btn mini" data-w="wearLook" data-v="${L.id}">Надеть</button>` : `<button class="btn mini${lk ? " lk" : " gl"}" data-w="look" data-v="${L.id}">${fmt(L.price)} ${lk ? "❤️" : "💎"}</button>`}</div>`;
    }
    $("wrBody").innerHTML = h + `</div></div>`;
  }

  window.KlavaWardrobe = { open, close, refresh, chestSVG, init: (a) => { api = a; }, isOpen: () => !!scr && !scr.hidden };
})();

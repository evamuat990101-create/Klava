/* Новый вид игры (1.01.2027), вариант А. Разметка экранов: что где стоит. Правила, деньги и сохранение — в game.js.
   Экраны: main — Клава во весь экран; beauty — «Красота» (процедуры, лицо, причёски); wear — «Гардероб» и «Сияние»;
   sheet — «Игры», «Бонусы», «Топ». Ни один старый раздел не убран: у каждого есть место на экране и строка в меню «Ещё». */
(() => {
  "use strict";
  let api = null;
  const $ = (id) => document.getElementById(id);
  const MODE = { main: "main", proc: "beauty", wardrobe: "wear", glow: "wear", games: "sheet", heroes: "sheet", earn: "sheet", top: "sheet" };
  const NAME = { proc: "Красота", wardrobe: "Гардероб", glow: "Сияние", games: "Игры", heroes: "Герои", earn: "Бонусы", top: "Топ" };
  const NAV = { glow: "wardrobe", heroes: "games", beauty: "proc" };   // какая из пяти кнопок горит
  const nav = (t) => NAV[t] || t;
  let cur = "";

  // ---------- переключение экранов ----------
  const SEG = {
    beauty: [["proc", "💇‍♀️", "Процедуры", "pseg"], ["makeup", "💄", "Макияж", "beauty"], ["face", "👁️", "Лицо", "pseg"], ["hair", "👱‍♀️", "Причёски", "pseg"]],
    wear: [["things", "👗", "Моё", "uiW"], ["glow", "✨", "Сияние", "goTab"], ["chests", "🎁", "Сундуки", "wardrobe"], ["auc", "🔨", "Аукцион", "auc"], ["winter", "🛍️", "Бутик", "uiW"]],
  };
  function seg(tab) {
    const el = $("uiSeg"), m = MODE[tab], L = SEG[m]; if (!el) return;
    if (!L) { el.innerHTML = ""; el.dataset.h = ""; return; }
    const on = tab === "glow" ? "glow" : tab === "proc" ? api.ptab() : api.wtab() === "winter" ? "winter" : "things", D = api.dots();
    const h = L.map(([k, i, n, a]) => `<button class="${k === on ? "on" : ""}${k === "glow" ? " glow" : ""}${D[k] && k !== on ? " dot" : ""}" data-act="${a}" data-v="${k}"><i>${i}</i>${n}</button>`).join("")
      + (m === "beauty" ? `<button class="ui-up" data-act="uiUp" aria-label="Развернуть список">⌃</button>` : "");
    if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
  }
  function mode(tab) {
    const A = $("app"), m = MODE[tab] || "main";
    if (A.dataset.v !== m) { A.dataset.v = m; A.classList.remove("up", "solo"); if (m === "wear") undoReset(); }
    $("uiTitle").textContent = NAME[tab] || "";
    if (m !== "wear") { $("uiTop").textContent = ""; $("uiStrip").textContent = ""; A.classList.remove("has-top"); }
    cur = tab;
  }
  // после отрисовки панели: лента разделов — вниз, уровни «Сияния» — наверх; колонка с вещами листается отдельно
  function after(tab) {
    if (MODE[tab] === "wear") {
      const p = $("panel"), T = $("uiTop"), B = $("uiStrip"), x = (e) => (e.firstElementChild ? e.firstElementChild.scrollLeft : 0), tx = x(T), bx = x(B);
      T.replaceChildren(...p.querySelectorAll('[data-dock="top"]')); B.replaceChildren(...p.querySelectorAll('[data-dock="bottom"]'));
      $("app").classList.toggle("has-top", !!T.firstElementChild);
      see(T.firstElementChild, tx); see(B.firstElementChild, bx);
      tools();
    }
    seg(tab); dots();
  }
  function see(row, sx) {   // выбранное видно, а лента стоит там же, где её оставили
    if (!row) return; row.scrollLeft = sx; const on = row.querySelector(".on"); if (!on) return;
    const a = row.getBoundingClientRect(), b = on.getBoundingClientRect();
    if (b.left < a.left + 8) row.scrollLeft += b.left - a.left - 40; else if (b.right > a.right - 8) row.scrollLeft += b.right - a.right + 40;
  }
  // точки «новое» спрятанных вкладок — на видимых кнопках
  function dots() {
    const b = (t) => document.querySelector(`.tabs button[data-tab="${t}"]`), w = b("wardrobe"), g = b("glow"); if (!w || !g) return;
    const on = g.classList.contains("dot"); if (w.classList.contains("dot2") !== on) w.classList.toggle("dot2", on);
    const k = $("uiBack"), c = $("chatBtn"), f = $("frBtn"); if (k) k.classList.toggle("dot", !!(c && !c.hidden && c.classList.contains("new")) || !!(f && !f.hidden && f.classList.contains("hot")));   // написали или зовут дружить — точка на стрелке «назад»
    const s = document.querySelector('#uiSeg button[data-v="glow"]'); if (s) s.classList.toggle("dot", on && !s.classList.contains("on"));
  }

  // ---------- значки слева: события ----------
  const LABEL = { holCard: "Каникулы", startGo: "3 шага", duelMine: "Дуэль", duelAsk: "Вызов", gfBox: "Подарок!" }, ICON = { gfBox: "💝" };   // коротко, в одну строку
  function chip(html) {   // старый значок «🧳 Чемодан!» → круглый
    const t = document.createElement("template"); t.innerHTML = String(html || "").trim(); const b = t.content.firstElementChild; if (!b) return null;
    const s = b.textContent.trim(), i = s.indexOf(" "), a = b.dataset.act, text = i < 0 ? "" : s.slice(i + 1), kit = a === "kit" ? text.replace(/^.*· /, "").split(/\s/).slice(0, 2).join(" ") : "", num = kit || (/^\d+\/\d+$/.test(text) ? text : "");
    return { i: ICON[a] || (i < 0 ? s : s.slice(0, i)), t: kit ? "Набор" : LABEL[a] || text, a, v: b.dataset.v || "", n: num, c: b.classList.contains("hot") || b.classList.contains("duel") ? "hot" : "" };
  }
  const ic = (x) => `<button class="ui-ic ${x.c || ""}" data-act="${x.a}" data-v="${x.v || ""}"><i>${x.i}</i><span>${x.t}</span>${x.n ? `<em>${x.n}</em>` : ""}</button>`;
  let hidden = [];
  function left(list) {
    const el = $("stageChips"); if (!el) return;
    const C = list.map(chip).filter(Boolean), hot = C.filter((x) => x.c === "hot"), rest = C.filter((x) => x.c !== "hot"), F = api.fixed();
    const all = hot.concat(F.slice(0, 2), rest, F.slice(2)), h = all.map(ic).join("");
    if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; fit(all); }
  }
  // не влезло по высоте (маленький телефон) — в меню «Ещё»
  function fit(all) {
    const el = $("stageChips"), z = document.querySelector(".zhora-wrap"); if (!el || !z || !$("app").clientHeight) return;
    const end = $("app").getBoundingClientRect().bottom - (parseFloat(getComputedStyle(z).bottom) || 150) - 92; hidden = [];
    [...el.children].forEach((b, k) => { b.hidden = false; const off = b.getBoundingClientRect().bottom > end && k > 1; b.hidden = off; if (off) hidden.push((all && all[k]) || { a: b.dataset.act }); });
    const m = $("moreBtn"); if (m) m.classList.toggle("has", hidden.some((x) => x.c === "hot" || x.n));
  }

  // ---------- забота справа ----------
  const CARE = { food: ["🍔", "Сытость", "#FF9A3D"], mood: ["😊", "Радость", "#FF5FA2"], energy: ["💤", "Сон", "#7A8CFF"], clean: ["🛁", "Чистота", "#39BDE8"] };
  function care(need) {
    const el = $("uiCare"); if (!el) return;
    const v = {}; for (const k in CARE) v[k] = Math.max(0, Math.min(100, Math.round(need(k))));
    const L = ["food", "mood", "energy"]; if (v.clean < 60) { const top = L.slice().sort((a, b) => v[b] - v[a])[0]; if (v.clean < v[top]) L[L.indexOf(top)] = "clean"; }   // пора мыться — вместо самой полной шкалы
    const h = L.map((k) => `<button class="ui-ic ring${v[k] < 30 ? " low" : ""}" data-act="home" style="--v:${v[k]};--c:${CARE[k][2]}" aria-label="${CARE[k][1]} ${v[k]}%"><i><s>${k === "mood" && v[k] < 50 ? "😢" : CARE[k][0]}</s></i><span>${CARE[k][1]}</span></button>`).join("");
    if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
  }

  // ---------- отменить, случайный, раздеть, сохранить, рассмотреть ----------
  let past = [], last = "", busy = false;
  const snap = () => { const S = api.S(); return JSON.stringify({ wear: S.wear, pick: S.pick, scene: S.scene }); };
  function undoReset() { past = []; last = api ? snap() : ""; }
  function track() {   // наряд поменялся — прежний запомнили
    if (!api || MODE[cur] !== "wear") return; const n = snap(); if (n === last) return;
    if (!busy && last) { past.push(last); if (past.length > 25) past.shift(); } last = n; const b = $("uiUndo"); if (b) b.disabled = !past.length;
  }
  function undo() { const p = past.pop(); if (!p) return false; busy = true; last = p; try { api.restore(JSON.parse(p)); } finally { busy = false; last = snap(); } tools(); return true; }
  function tools() {
    const el = $("uiTools"); if (!el) return;
    if (!el.firstChild) el.innerHTML = `<button id="uiUndo" data-act="uiUndo" aria-label="Отменить">↩️</button><button data-act="wrRandom" aria-label="Случайный образ">🎲</button><button data-act="wrUndress" aria-label="Раздеть">🧺</button><button class="pk" data-act="wrSave" aria-label="Сохранить образ">💾</button><button class="ui-zm" data-act="uiSolo" aria-label="Клава во весь экран">🔍</button>`;
    const b = $("uiUndo"); if (b) b.disabled = !past.length;
  }
  const solo = () => { const on = $("app").classList.toggle("solo"), b = document.querySelector("#uiTools .ui-zm"); if (b) b.textContent = on ? "✕" : "🔍"; return on; };
  const up = () => { const on = $("app").classList.toggle("up"), b = document.querySelector(".ui-up"); if (b) b.textContent = on ? "⌄" : "⌃"; };

  // ---------- все разделы игры одним списком ----------
  function menu() {
    const G = api.sections();
    api.modal(`<div class="ui-all"><div class="big-t">ВСЕ РАЗДЕЛЫ</div>${G.map(([t, L]) => `<h4>${t}</h4><div class="ui-g">${L.filter(Boolean).map((x) => `<button class="${x.c || ""}" data-act="uiGo" data-v="${x.a}|${x.v || ""}"><i>${x.i}</i>${x.t}${x.n ? `<em>${x.n}</em>` : ""}</button>`).join("")}</div>`).join("")}
      <button class="btn big" data-act="close">Закрыть</button></div>`, "tall");
  }

  // слабый телефон: два раза подряд меньше 38 кадров в секунду на главном экране — фон и Клава перестают покачиваться, остальное как было
  function probe(bad) {
    if (document.hidden || cur !== "main" || document.body.classList.contains("gs-on") || ($("modal") && !$("modal").hidden)) return setTimeout(() => probe(bad), 3000);
    const t0 = performance.now(); let n = 0;
    const f = () => { if (++n < 80) return requestAnimationFrame(f); const ms = (performance.now() - t0) / n; if (document.hidden) return setTimeout(() => probe(bad), 3000); if (ms < 26) return; if (bad) document.body.classList.add("lite"); else setTimeout(() => probe(1), 4000); };
    requestAnimationFrame(f);
  }
  setTimeout(() => probe(0), 7000);
  window.addEventListener("resize", () => { clearTimeout(fit.t); fit.t = setTimeout(() => fit(), 120); });
  // всплывающая надпись в «Гардеробе» встаёт под вкладками, чтобы их не закрывать; на других экранах — на своём месте
  function toastTop() {
    const A = $("app"), M = $("modal"); if (!A || A.dataset.v !== "wear" || (M && !M.hidden)) return "";
    const y = Math.max(0, ...[$("uiSeg"), $("uiTop")].map((e) => (e ? e.getBoundingClientRect() : { height: 0 })).filter((r) => r.height > 4).map((r) => r.bottom));
    return y > 40 && y < innerHeight * .4 ? `${Math.round(y + 8)}px` : "";
  }

  window.KlavaUI = { toastTop, init: (x) => { api = x; }, mode, after, seg, dots, left, fit: () => fit(), care, track, undo, undoReset, solo, up, menu, nav, isMain: () => cur === "main", MODE };
})();

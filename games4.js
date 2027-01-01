// games4.js — восемь новых мини-игр (январь 2027): карточки, общие инструменты и загрузка по требованию.
// Сама игра лежит в своём файле mg_<номер>.js и скачивается, только когда её открыли: запуск Клавы от этого не тяжелее, а сбой одной игры не мешает другим.
//   rogat «Жора, лети!»      — Клава запускает Жору из рогатки в картонных Стасов
//   beg   «Клава, беги!»     — три дорожки, сзади Стас с букетом
//   dorog «Перейди улицу»    — машины, пруд с фламинго, трамвай
//   puzyr «Пузырьковый салон» — три одинаковых пузыря лопаются
//   polki «Полочки»          — расставить коробки по полкам
//   shkat «Шкатулка Клавы»   — сдвигать и складывать украшения
//   skidki «Ночь скидок»     — собрать все ценники в торговом центре
//   kabrio «Розовый кабриолет» — по горкам за море кофе
// Сюжеты, рисунки, уровни и правила свои. Номера игр лежат в сохранении (S.games, S.gp) — не менять.
(function () {
  "use strict";
  const KG = window.KlavaGames, K = KG && KG.kit; if (!K) return;
  const V = ((document.currentScript && document.currentScript.src) || "").split("?")[1] || "", X = KG.X = {}, wait = {}, { OL, TAU } = K;
  // ---------- общее для новых игр ----------
  const css = (id, t) => { if (document.getElementById("g4" + id)) return; const s = document.createElement("style"); s.id = "g4" + id; s.textContent = t; document.head.append(s); };
  css("", `.g4-k{position:absolute;left:0;top:0;z-index:2;pointer-events:none;will-change:transform;transform-origin:50% 96%}.g4-k>svg,.g4-k>div>svg{width:100%;height:100%;display:block;overflow:visible}.g4-k.hit{animation:g2Hit .18s steps(2) infinite}
    .g4-wait{display:grid;place-items:center;height:100%;text-align:center;font-weight:700;font-size:16px}.g4-wait i{display:block;font-style:normal;font-size:46px;animation:g2Pulse .7s ease-in-out infinite alternate}
    .g4-btn{position:absolute;z-index:4;padding:7px 13px;border:2.5px solid var(--dark);border-radius:999px;background:#fff;color:var(--ink);font:800 13px/1.15 "Fira",sans-serif;box-shadow:0 3px 0 var(--dark);cursor:pointer}.g4-btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--dark)}.g4-btn[hidden]{display:none}`);
  const pics = {}, pic = (src) => { if (!pics[src]) { const i = new Image(); i.src = src; pics[src] = i; } return pics[src]; };
  const HERO = { stas: ["ch_stas.webp", 191, 650, 97, 108, 92], snezhana: ["ch_snezhana.webp", 202, 655, 95, 116, 96], zoya: ["ch_zoya.webp", 224, 644, 112, 116, 108], misha: ["ch_misha.webp", 213, 656, 105, 110, 98], zhora: ["ch_zhora.webp", 230, 484, 150, 130, 106] };
  const P = {
    css, pic, HERO,
    sfx: (api, n, vol, rate) => { if (api.sfx) api.sfx(n, { vol: vol == null ? 0.4 : vol, rate: rate || 1 }); },
    // герой целиком: подошвы в точке (x, y), рост h
    who: (c, id, x, y, h, flip) => { const H = HERO[id], im = pic(H[0]); if (!im.complete || !im.naturalWidth) return; const w = h * H[1] / H[2]; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore(); },
    // голова героя в кружке радиуса r
    face: (c, id, x, y, r, bg, ring) => { const H = HERO[id], im = pic(H[0]); K.disk(c, x, y, r, bg || "#fff", 0); if (im.complete && im.naturalWidth) { const k = im.naturalWidth / H[1], q = H[5] * 1.12; c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const sx = (H[3] - q) * k, sy = (H[4] - q) * k; c.drawImage(im, sx, sy, q * 2 * k, q * 2 * k, x - r, y - r, r * 2, r * 2); c.restore(); } K.disk(c, x, y, r, 0, 2.4, ring || OL); },
    // Клава в полный рост (в своём наряде): точка отсчёта — подошвы. back — со спины
    hero: (B, api, h, o) => {
      o = o || {}; const e = document.createElement("div"), w = h * 1004 / 3110, A = window.KlavaArt; e.className = "g4-k"; e.style.width = w.toFixed(1) + "px"; e.style.height = h.toFixed(1) + "px";
      const mk = (back) => (A && api.opts ? (back ? A.klavaBackSVG : A.klavaSVG)(api.opts({ full: true, mood: "normal", expr: "smile", aura: 0 })) : "👩"); e.innerHTML = o.two ? `<div class="f">${mk(0)}</div><div class="b">${mk(1)}</div>` : mk(o.back); B.box.appendChild(e);
      const f = e.querySelector(".f"), b = e.querySelector(".b"); if (f) { f.style.cssText = b.style.cssText = "position:absolute;inset:0"; b.style.visibility = "hidden"; }
      return { e, w, h, side: (back) => { if (f) { f.style.visibility = back ? "hidden" : ""; b.style.visibility = back ? "" : "hidden"; } }, at: (x, y, a, sx, sy) => { e.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h * 0.965).toFixed(1)}px) rotate(${(a || 0).toFixed(3)}rad) scale(${(sx == null ? 1 : sx).toFixed(3)},${(sy == null ? 1 : sy).toFixed(3)})`; } };
    },
    // движение пальцем в сторону (сразу, не дожидаясь отпускания) и стрелки: cb("l"|"r"|"u"|"d"), касание без движения — tap(x, y)
    swipe: (B, cb, tap) => {
      let p = null; const at = (e) => { const r = B.box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const dn = (e) => { e.preventDefault(); const q = at(e); p = { x: q[0], y: q[1], t: performance.now(), m: 0 }; }, mv = (e) => { if (!p) return; const q = at(e), dx = q[0] - p.x, dy = q[1] - p.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; p.m = 1; cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : dy > 0 ? "d" : "u"); if (B.chain) { p.x = q[0]; p.y = q[1]; } else p = null; }, up = () => { if (p && !p.m && tap && performance.now() - p.t < 400) tap(p.x, p.y); p = null; };
      const KEY = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", KeyA: "l", KeyD: "r", KeyW: "u", KeyS: "d" }, kd = (e) => { const k = KEY[e.code]; if (k) { e.preventDefault(); if (!e.repeat) cb(k); } else if (e.code === "Space" && tap) { e.preventDefault(); if (!e.repeat) tap(-1, -1); } };
      B.box.addEventListener("pointerdown", dn); window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); window.addEventListener("keydown", kd);
      return () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); window.removeEventListener("keydown", kd); };
    },
    // уровень, на котором остановилась (S.gp)
    level: (api, id, v) => { if (v != null) { if (api.gp) api.gp.put(id, { lv: v }); return v; } const g = api.gp && api.gp.get(id); return Math.max(0, Math.floor(Number(g && g.lv) || 0)); },
    hearts: (p) => Math.round(p / 3),
  };
  K.pro = P;

  // ---------- карточки ----------
  const L = [
    { id: "rogat", icon: "🎯", ic: "", name: "Жора, лети!", desc: "Клава запускает Жору из рогатки. Сбей с полок всех картонных Стасов!", maxP: 240, isNew: 1 },
    { id: "beg", icon: "👠", ic: "", name: "Клава, беги!", desc: "Сзади Стас с букетом. Меняй дорожки, прыгай, пригибайся и собирай сердечки.", maxP: 240, isNew: 1 },
    { id: "dorog", icon: "🚦", ic: "", name: "Перейди улицу", desc: "Машины, трамвай и пруд с фламинго. Сколько улиц пройдёт Клава?", maxP: 200, isNew: 1 },
    { id: "puzyr", icon: "🛁", ic: "", name: "Пузырьковый салон", desc: "Собери три одинаковых пузыря — и они лопнут. Не дай пене спуститься!", maxP: 260, isNew: 1 },
    { id: "polki", icon: "🗄", ic: "", name: "Полочки", desc: "Расставь коробки по полкам. Полный ряд отправляется в гардероб.", maxP: 300, isNew: 1 },
    { id: "shkat", icon: "💍", ic: "", name: "Шкатулка Клавы", desc: "Сдвигай украшения: два одинаковых складываются в новое. Собери корону!", maxP: 300, isNew: 1 },
    { id: "skidki", icon: "🛍", ic: "", name: "Ночь скидок", desc: "Собери все ценники в торговом центре, пока тебя ищут Стас и Снежана.", maxP: 260, isNew: 1 },
    { id: "kabrio", icon: "🚗", ic: "", name: "Розовый кабриолет", desc: "Газ, тормоз и горки! Собирай сердечки и не пролей кофе.", maxP: 240, isNew: 1 },
  ];
  const load = (id) => (X[id] ? Promise.resolve() : (wait[id] = wait[id] || new Promise((ok, no) => { const s = document.createElement("script"); s.src = "mg_" + id + ".js" + (V ? "?" + V : ""); s.onload = () => (X[id] ? ok() : no(new Error("пусто"))); s.onerror = () => no(new Error("сеть")); document.head.append(s); }).catch((e) => { delete wait[id]; throw e; })));
  const F = {};
  for (const g of L) F[g.id] = (area, hud, end, api, again) => {
    let stop = null, off = false; hud.time("…");
    const go = () => {
      area.innerHTML = `<div class="g4-wait"><div><i>${g.icon}</i>Открываю игру…</div></div>`;
      load(g.id).then(() => { if (!off) { area.innerHTML = ""; stop = X[g.id](area, hud, end, api, again); } }, () => { if (off) return; area.innerHTML = `<div class="g4-wait"><div><i>📡</i>Игра не загрузилась.<br>Проверь интернет<br><br><button class="btn" type="button">Попробовать ещё раз</button></div></div>`; area.querySelector("button").addEventListener("click", go); });
    };
    go(); return () => { off = true; if (stop) stop(); };
  };
  KG.add(L, F);
})();

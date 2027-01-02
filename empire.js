// ★30 «Императрица Вселенной» (31.12.2026): корона, титул, нимб за Клавой, подарок за ★30 и раздел «30+ · IMPERIAL» в «Сиянии».
// Образы — в empire-looks.js (тот же вид, что auction-looks.js); стили — empire.css. Номера ye… и yec… лежат в сохранениях: не менять, новые — в конец.
window.Empire = (() => {
  "use strict";
  const FROM = 30, TITLE = "Императрица Вселенной", NAME = "Императорская роскошь", CROWN = "k24-emp.webp", WINGS = "k24-empw.webp", CROWN_ID = "yec001";
  const on = (s) => Math.floor(Number(s) || 0) >= FROM;
  const f1 = (v) => +v.toFixed(1);
  // нимб: лучи, золотое кольцо, звёзды и камни — за волосами Клавы; крутятся только на живых рисунках (o.live)
  const cx = 392, cy = 350, at = (a, r) => [f1(cx + r * Math.cos(a)), f1(cy + r * Math.sin(a))];
  const star4 = (x, y, r, c) => `<path class="emp-tw" style="animation-delay:-${f1((x * 7 + y * 3) % 26 / 10)}s" d="M${x} ${f1(y - r)}Q${f1(x + r * .12)} ${f1(y - r * .12)} ${f1(x + r)} ${y}Q${f1(x + r * .12)} ${f1(y + r * .12)} ${x} ${f1(y + r)}Q${f1(x - r * .12)} ${f1(y + r * .12)} ${f1(x - r)} ${y}Q${f1(x - r * .12)} ${f1(y - r * .12)} ${x} ${f1(y - r)}Z" fill="${c || "#FFFBE6"}"/>`;
  const RR = 446, HALO = (() => {
    let rays = "", ring = "";
    for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20, R = i % 2 ? 560 : 690, w = i % 2 ? .03 : .05, p = at(a - w, 300), q = at(a + w, 300), t = at(a, R); rays += `M${p}L${t}L${q}Z`; }
    for (let i = 0; i < 24; i++) { const [x, y] = at(i * Math.PI / 12 + .13, RR); if (i % 3) ring += `<circle cx="${x}" cy="${y}" r="${i % 3 === 1 ? 10 : 8}" fill="#FFF6D2" stroke="#8A4A12" stroke-width="2.4"/>`; }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .13, [x, y] = at(a, RR); ring += i % 2 ? star4(x, y, 56) : `<path d="M${x} ${f1(y - 33)}L${f1(x + 25)} ${y}L${x} ${f1(y + 33)}L${f1(x - 25)} ${y}Z" fill="${["#FF5CB8", "", "#8FD9FF", "", "#C77BFF", "", "#FF7A9C"][i]}" stroke="#6B3D12" stroke-width="5"/><path d="M${x} ${f1(y - 27)}L${f1(x - 19)} ${y}L${x} ${y}Z" fill="#fff" opacity=".7"/>`; }
    return `<defs><radialGradient id="empG" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="690"><stop offset=".45" stop-color="#FFE9A0" stop-opacity=".95"/><stop offset=".72" stop-color="#FFC95A" stop-opacity=".62"/><stop offset="1" stop-color="#FFB53A" stop-opacity="0"/></radialGradient>`
      + `<radialGradient id="empH" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="560"><stop offset="0" stop-color="#FFF3C8" stop-opacity=".95"/><stop offset=".6" stop-color="#FFD98A" stop-opacity=".6"/><stop offset="1" stop-color="#FFC65C" stop-opacity="0"/></radialGradient>`
      + `<linearGradient id="empR" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFFBE0"/><stop offset=".3" stop-color="#F6BC45"/><stop offset=".55" stop-color="#FFF1B4"/><stop offset=".8" stop-color="#D98A22"/><stop offset="1" stop-color="#FFE79A"/></linearGradient></defs>`
      + `<circle cx="${cx}" cy="${cy}" r="560" fill="url(#empH)"/><path class="emp-rays" d="${rays}" fill="url(#empG)"/>`
      + `<g class="emp-ring"><circle cx="${cx}" cy="${cy}" r="${RR}" fill="none" stroke="#6B3D12" stroke-width="25"/><circle cx="${cx}" cy="${cy}" r="${RR}" fill="none" stroke="url(#empR)" stroke-width="17"/><circle cx="${cx}" cy="${cy}" r="${RR - 26}" fill="none" stroke="#FFF3C0" stroke-width="4" stroke-dasharray="1 17" stroke-linecap="round"/>${ring}</g>`;
  })();
  const halo = (live) => `<g class="${live ? "live-halo" : ""}">${HALO}</g>`;
  const img = (cls) => `<img class="${cls || ""}" src="${CROWN}" alt="" draggable="false">`;
  const badge = () => `${img()}<b class="emp-gold">${TITLE}</b>`;
  // коронация: корона падает на Клаву. svg — Клава уже в короне, её рисует game.js
  const crowning = (svg) => `<div class="cr-m"><div class="big-t emp-gold">КОРОНАЦИЯ</div><div class="cr-st">${svg}</div><div class="cr-you"><small>Теперь твоя Клава</small><span class="emp-gold">${TITLE}</span></div>
    <div class="sub">Титул видят все, кто смотрит топ. Выше только «${D.TITLE}» на ★40.</div>
    <div class="cr-g"><div><i>${img()}</i>Корона Императрицы</div><div><i>🌟</i>Золотой нимб</div><div><i>👗</i>Коллекция IMPERIAL${window.Maison && Maison.empire().length ? "" : " скоро"}</div></div>
    <button class="btn big" data-act="crownOn">Надеть корону</button><button class="btn link" data-act="close" style="color:#f3d9ff">Потом</button></div>`;
  // подарок за ★30: корона, которую можно носить (как подарок за ★20 — Maison.gift)
  function gift(s) { if (!on(s.stars) || !Array.isArray(s.items) || !window.KlavaItems || !KlavaItems.byId(CROWN_ID)) return; if (!s.items.includes(CROWN_ID)) s.items.push(CROWN_ID); if (D.on(s.stars) && KlavaItems.byId(D.CROWN_ID) && !s.items.includes(D.CROWN_ID)) s.items.push(D.CROWN_ID); }
  // ★40 «Бриллиантовая Богиня» (с 01.2027): бриллиантовая корона с солнечным ореолом, своё сияние за Клавой и под ногами, раздел «40+ · DIAMOND»
  const D = (() => {
    const FROM = 40, TITLE = "Бриллиантовая Богиня", NAME = "Бриллиантовая вечность", CROWN = "k24-dia.webp", CROWN_ID = "yec002", on = (s) => Math.floor(Number(s) || 0) >= FROM;
    const P = (pts) => "M" + pts.map((p) => p.map(f1).join(" ")).join("L") + "Z";
    // бриллиант сверху: площадка и грани разных оттенков
    const GEM = (() => {
      const O = [...Array(16)].map((_, i) => [100 * Math.cos(i * Math.PI / 8), 100 * Math.sin(i * Math.PI / 8)]), T = [...Array(8)].map((_, i) => [56 * Math.cos((i + .5) * Math.PI / 4), 56 * Math.sin((i + .5) * Math.PI / 4)]), c = ["#FFFFFF", "#BFE9FF", "#FFD3EE", "#FFFFFF", "#DCD0FF", "#FFF0BE", "#FFFFFF", "#A8DCFA"], e = ["#8FCBF2", "#F7FCFF", "#E9DCFF", "#FFFFFF", "#FFC9E8", "#FFFFFF", "#9FD3F5", "#FFF6D8"];
      let g = `<path d="${P(O)}" fill="#DDF3FF" stroke="#6B4A12" stroke-width="13"/><path d="${P(O)}" fill="#DDF3FF" stroke="#FFE08A" stroke-width="6"/>`;
      for (let i = 0; i < 8; i++) {
        const t = T[i], u = T[(i + 7) % 8], a = O[2 * i], b = O[2 * i + 1], d = O[(2 * i + 2) % 16];
        g += `<path d="${P([u, a, t])}" fill="${c[i]}"/><path d="${P([t, a, b])}" fill="${e[i]}"/><path d="${P([t, b, d])}" fill="${e[(i + 3) % 8]}"/><path d="${P([[0, 0], u, t])}" fill="${["#FFFFFF", "#CDEFFF", "#FFFFFF", "#FFE0F3", "#FFFFFF", "#D9E9FF", "#FFFFFF", "#FFF4CC"][i]}"/>`;
      }
      return `<g id="bdG">${g}</g>`;
    })();
    const gem = (x, y, s, a, cls) => `<use href="#bdG" ${cls ? `class="${cls}" style="animation-delay:-${f1((x * 3 + y * 7) % 31 / 10)}s" ` : ""}transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a || 0)}) scale(${s})"/>`;
    const HALO2 = (() => {
      const C5 = ["#FFD873", "#FFFFFF", "#AEE6FF", "#FFBFE8", "#D3C0FF"], R5 = ["", "", "", "", ""];
      for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, L = [960, 640, 780, 640, 860, 620][i % 6], w = [.036, .018, .027, .018, .031, .018][i % 6]; R5[i % 5] += `M${at(a - w, 320)}L${at(a, L)}L${at(a + w, 320)}Z`; }
      let sp = "", gm = "", orb = "";
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 - Math.PI / 2, b = a + Math.PI / 12, [x, y] = at(a, 478), [u, v] = at(b, 604);
        sp += P([at(b - .062, 486), at(b, 586), at(b + .062, 486)]); gm += gem(x, y, .40, i * 30) + gem(u, v, .15, i * 30);
        sp += P([at(a - .05, 512), at(a, 560), at(a + .05, 512)]);
      }
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + .2, [x, y] = at(a, i % 2 ? 690 : 770); orb += i % 2 ? gem(x, y, .17, i * 20) : star4(f1(x), f1(y), 46, "#FFFFFF"); }
      return `<defs>${GEM}${C5.map((c, i) => `<radialGradient id="bdR${i}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="960"><stop offset=".33" stop-color="${c}" stop-opacity=".95"/><stop offset=".62" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("")}`
        + `<radialGradient id="bdH" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="640"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#FFF1C2" stop-opacity=".85"/><stop offset=".78" stop-color="#FFD9F2" stop-opacity=".42"/><stop offset="1" stop-color="#CDEBFF" stop-opacity="0"/></radialGradient>`
        + `<linearGradient id="bdA" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFFFFF"/><stop offset=".2" stop-color="#FFD36A"/><stop offset=".42" stop-color="#FFFBE6"/><stop offset=".6" stop-color="#E9A735"/><stop offset=".8" stop-color="#FFF3C4"/><stop offset="1" stop-color="#F4B94A"/></linearGradient>`
        + `<linearGradient id="bdB" x1="1" y1="0" x2="0" y2="1"><stop stop-color="#FFFFFF"/><stop offset=".3" stop-color="#BFE6FF"/><stop offset=".55" stop-color="#FFFFFF"/><stop offset=".75" stop-color="#FFD3EF"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient></defs>`
        + `<circle cx="${cx}" cy="${cy}" r="640" fill="url(#bdH)"/><g class="emp-rays">${R5.map((d, i) => `<path d="${d}" fill="url(#bdR${i})"/>`).join("")}</g>`
        + `<g class="emp-ring"><path d="${sp}" fill="url(#bdA)" stroke="#6B3D12" stroke-width="5" stroke-linejoin="round"/><circle cx="${cx}" cy="${cy}" r="478" fill="none" stroke="#5A3410" stroke-width="46"/><circle cx="${cx}" cy="${cy}" r="478" fill="none" stroke="url(#bdA)" stroke-width="37"/><circle cx="${cx}" cy="${cy}" r="478" fill="none" stroke="url(#bdB)" stroke-width="11"/><circle cx="${cx}" cy="${cy}" r="442" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-dasharray=".1 23.1" stroke-linecap="round"/>${gm}</g><g class="bd-orb">${orb}</g>`;
    })();
    // подиум под ногами — только в полный рост: белый верх, золотой борт с бриллиантами и свет вокруг
    const FLOOR = (() => {
      const X = 392, Y = 2884, A = 540, B = 80, H = 62; let g = "";
      for (let i = 0; i < 15; i++) { const a = Math.PI * (i + .5) / 15, x = X + A * Math.cos(a), y = Y + B * Math.sin(a) + H * .52; g += gem(x, y, .135 + .065 * Math.sin(a), 0); }
      let top = ""; for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 + .13; top += `<circle cx="${f1(X + (A - 40) * Math.cos(a))}" cy="${f1(Y + (B - 12) * Math.sin(a))}" r="${f1(6 + 2 * Math.sin(a))}" fill="#FFFFFF" stroke="#C98A26" stroke-width="2.5"/>`; }
      return `<defs><radialGradient id="bdF" cx=".5" cy=".5" r=".5"><stop offset=".3" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".62" stop-color="#FFE9A6" stop-opacity=".7"/><stop offset="1" stop-color="#BFE6FF" stop-opacity="0"/></radialGradient><radialGradient id="bdT" cx=".5" cy=".4" r=".6"><stop stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFF6DC"/><stop offset="1" stop-color="#FFE3F4"/></radialGradient>`
        + `<linearGradient id="bdW" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#A86A18"/><stop offset=".16" stop-color="#FFD873"/><stop offset=".34" stop-color="#FFFBE6"/><stop offset=".5" stop-color="#F0B23E"/><stop offset=".68" stop-color="#FFF6CF"/><stop offset=".85" stop-color="#FFCF62"/><stop offset="1" stop-color="#A86A18"/></linearGradient></defs>`
        + `<ellipse cx="${X}" cy="${Y + 40}" rx="800" ry="170" fill="url(#bdF)"/><path d="M${X - A} ${Y}V${Y + H}A${A} ${B} 0 0 0 ${X + A} ${Y + H}V${Y}Z" fill="url(#bdW)" stroke="#5A3410" stroke-width="9"/><ellipse cx="${X}" cy="${Y}" rx="${A}" ry="${B}" fill="url(#bdT)" stroke="#5A3410" stroke-width="17"/><ellipse cx="${X}" cy="${Y}" rx="${A}" ry="${B}" fill="none" stroke="url(#bdA)" stroke-width="10"/>${top}${g}`;
    })();
    const halo = (live, full) => `<g class="${live ? "live-halo" : ""}">${HALO2}${full ? FLOOR : ""}</g>`;
    const img = (cls) => `<img class="${cls || ""}" src="${CROWN}" alt="" draggable="false">`;
    const badge = () => `${img()}<b class="bril-txt">${TITLE}</b>`;
    const crowning = (svg) => `<div class="cr-m bril"><div class="big-t bril-txt">ВОСХОЖДЕНИЕ</div><div class="cr-st">${svg}</div><div class="cr-you"><small>Теперь твоя Клава</small><span class="bril-txt">${TITLE}</span></div>
    <div class="sub">Титул видят все, кто смотрит топ. Дальше только «Владычица Вечности» на ★50.</div>
    <div class="cr-g"><div><i>${img()}</i>Бриллиантовая корона</div><div><i>💎</i>Сияние и подиум из бриллиантов</div><div><i>👗</i>Коллекция DIAMOND${window.Maison && Maison.diamond && Maison.diamond().length ? "" : " скоро"}</div></div>
    <button class="btn big" data-act="crownOn" data-v="40">Надеть корону</button><button class="btn link" data-act="close" style="color:#dff3ff">Потом</button></div>`;
    return { FROM, TITLE, NAME, CROWN, CROWN_ID, on, halo, img, badge, crowning };
  })();
  const titleOf = (s) => D.on(s) ? D.TITLE : TITLE;
  return { D, titleOf, crowning, FROM, TITLE, NAME, CROWN, WINGS, CROWN_ID, on, halo, img, badge, gift };
})();

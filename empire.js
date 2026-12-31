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
    <div class="sub">Выше титула в игре нет. Его видят все, кто смотрит топ.</div>
    <div class="cr-g"><div><i>${img()}</i>Корона Императрицы</div><div><i>🌟</i>Золотой нимб</div><div><i>👗</i>Коллекция IMPERIAL${window.Maison && Maison.empire().length ? "" : " скоро"}</div></div>
    <button class="btn big" data-act="crownOn">Надеть корону</button><button class="btn link" data-act="close" style="color:#f3d9ff">Потом</button></div>`;
  // подарок за ★30: корона, которую можно носить (как подарок за ★20 — Maison.gift)
  function gift(s) { if (!on(s.stars) || !Array.isArray(s.items) || !window.KlavaItems || !KlavaItems.byId(CROWN_ID)) return; if (!s.items.includes(CROWN_ID)) s.items.push(CROWN_ID); }
  return { crowning, FROM, TITLE, NAME, CROWN, WINGS, CROWN_ID, on, halo, img, badge, gift };
})();

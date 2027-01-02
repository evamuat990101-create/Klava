// ★50 «Владычица Вечности» (2.01.2027): титул, «Корона Вечности», звёздные врата за Клавой, подиум из чёрного опала, раздел «50+ · ETERNITY»
// и «Перевоплощение» — Клава сама меняет любимые образы в столбе света (KlavaShow ниже). Подключается сразу после empire.js, стили — в empire.css.
// Номера в сохранениях постоянные: корона yec003, образы yt001… (eternity-looks.js, когда автор нарисует), их фоны et001….
(() => {
  "use strict";
  const B = window.Empire; if (!B) return;
  const f1 = (v) => +v.toFixed(1), cx = 392, cy = 350, at = (a, r) => [f1(cx + r * Math.cos(a)), f1(cy + r * Math.sin(a))], TAU = Math.PI * 2;
  const star4 = (x, y, r, c, cls) => `<path ${cls ? `class="${cls}" style="animation-delay:-${f1(Math.abs(x * 7 + y * 3) % 26 / 10)}s" ` : ""}d="M${f1(x)} ${f1(y - r)}Q${f1(x + r * .12)} ${f1(y - r * .12)} ${f1(x + r)} ${f1(y)}Q${f1(x + r * .12)} ${f1(y + r * .12)} ${f1(x)} ${f1(y + r)}Q${f1(x - r * .12)} ${f1(y + r * .12)} ${f1(x - r)} ${f1(y)}Q${f1(x - r * .12)} ${f1(y - r * .12)} ${f1(x)} ${f1(y - r)}Z" fill="${c}"/>`;
  const P = (pts) => "M" + pts.map((p) => p.map(f1).join(" ")).join("L") + "Z";
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;   // свои «случайные» числа: рисунок всегда одинаковый

  const E = (() => {
    const FROM = 50, TITLE = "Владычица Вечности", NAME = "Вечное сияние", CROWN = "k24-ete.webp", CROWN_ID = "yec003", on = (s) => Math.floor(Number(s) || 0) >= FROM;
    const AUR = ["#18E6C2", "#3BB4FF", "#8B5BFF", "#F24BD2", "#FF9C5E"];
    const stops = (L) => L.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`).join("");
    const rad = (id, x, y, r, L) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${stops(L)}</radialGradient>`;
    const DEFS = `<defs>${AUR.map((c, i) => rad("etR" + i, cx, cy, 980, [[.42, c, .95], [.66, c, .6], [1, c, 0]])).join("")}`
      + rad("etD", cx, cy, 480, [[0, "#5B33D6"], [.38, "#2B1690"], [.75, "#120A48"], [1, "#060416"]]) + rad("etN1", 250, 220, 260, [[0, "#1DF0CB", .62], [1, "#1DF0CB", 0]]) + rad("etN2", 560, 300, 280, [[0, "#FF4FD8", .58], [1, "#FF4FD8", 0]]) + rad("etN3", 360, 620, 260, [[0, "#3EA6FF", .5], [1, "#3EA6FF", 0]])
      + `<linearGradient id="etA" x1="0" y1="0" x2="1" y2="1">${stops([[0, "#FFF1E8"], [.2, "#F3A07E"], [.42, "#FFF6F0"], [.6, "#C9694B"], [.8, "#FFD9C6"], [1, "#E98F6D"]])}</linearGradient>`
      + `<linearGradient id="etO" x1="0" y1="0" x2="1" y2="1">${stops([[0, "#9BFFE6"], [.2, "#13C7B0"], [.4, "#3F6BFF"], [.58, "#B43BFF"], [.76, "#FF4FB8"], [1, "#FFC27A"]])}</linearGradient>`
      + rad("etC", cx, cy, 660, [[.72, "#5A22C9"], [.84, "#D23BE0"], [.93, "#39C9FF"], [1, "#F4FFFC"]]) + `</defs>`;
    // опал: круг с радужной игрой и бликом
    const opal = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="url(#etO)" stroke="#4A1C34" stroke-width="${f1(r * .3)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="none" stroke="#FFC9B0" stroke-width="${f1(r * .13)}"/><path d="M${f1(x - r * .55)} ${f1(y - r * .2)}A${f1(r * .62)} ${f1(r * .62)} 0 0 1 ${f1(x + r * .1)} ${f1(y - r * .62)}" fill="none" stroke="#fff" stroke-width="${f1(r * .2)}" stroke-linecap="round" opacity=".85"/>`;
    const GATE = (() => {
      const R5 = ["", "", "", "", ""]; let cr = "", st = "", gm = "", tw = "";
      for (let i = 0; i < 45; i++) {   // северное сияние: языки света закручены
        const a = i * TAU / 45, k = i % 5, L = [980, 700, 870, 660, 930][k], w = [.052, .032, .042, .03, .046][k], q = .34;
        R5[k] += `M${at(a - w, 430)}Q${at(a - w + q * .4, 430 + (L - 430) * .5)} ${at(a + q, L)}Q${at(a + w + q * .4, 430 + (L - 430) * .5)} ${at(a + w, 430)}Z`;
      }
      for (let i = 0; i < 24; i++) {   // кристаллы по ободу
        const a = i * TAU / 24 - Math.PI / 2, big = i % 2 === 0, r = big ? 652 : 588, w = big ? .050 : .036;
        cr += `<path d="${P([at(a - w * .7, 486), at(a - w, 486 + (r - 486) * .5), at(a, r), at(a + w, 486 + (r - 486) * .5), at(a + w * .7, 486)])}" fill="url(#etC)" stroke="#2A0F52" stroke-width="5" stroke-linejoin="round"/><path d="${P([at(a - w * .1, 490), at(a - w * .95, 486 + (r - 486) * .5), at(a, r)])}" fill="#fff" opacity=".34"/>`;
        const [x, y] = at(a, 468); gm += big ? opal(x, y, i % 4 ? 19 : 25) : `<circle cx="${x}" cy="${y}" r="10.5" fill="#FFFFFF" stroke="#8A3A4A" stroke-width="3.4"/>`;
      }
      for (let i = 0; i < 64; i++) { const a = rnd() * TAU, r = 425 * Math.sqrt(rnd()), [x, y] = at(a, r); st += `<circle cx="${x}" cy="${y}" r="${f1(1.6 + rnd() * 3.6)}" fill="${["#fff", "#CFFFF3", "#FFD7F5", "#D9D2FF"][i % 4]}"${i % 3 ? "" : ` class="emp-tw" style="animation-delay:-${f1(rnd() * 2.6)}s"`}/>`; }
      for (const L of [[[95, 130], [170, 60], [262, 92], [300, 20], [392, -18]], [[690, 120], [640, 210], [712, 300], [660, 392]], [[60, 420], [132, 498], [120, 590], [214, 650]]]) st += `<path d="M${L.map((p) => p.join(" ")).join("L")}" fill="none" stroke="#BFF8EC" stroke-width="2.6" opacity=".55"/>` + L.map((p, i) => star4(p[0], p[1], i % 2 ? 15 : 22, "#FFFFFF", "emp-tw")).join("");
      for (let i = 0; i < 12; i++) { const [x, y] = at(i * TAU / 12 + .16, i % 2 ? 742 : 838); tw += star4(x, y, i % 2 ? 30 : 44, i % 3 ? "#FFFFFF" : "#A8FFEC", "emp-tw"); }
      return `<g class="emp-rays et-aur">${R5.map((d, i) => `<path d="${d}" fill="url(#etR${i})"/>`).join("")}</g><circle cx="${cx}" cy="${cy}" r="478" fill="url(#etD)"/><circle cx="${cx}" cy="${cy}" r="470" fill="url(#etN1)"/><circle cx="${cx}" cy="${cy}" r="470" fill="url(#etN2)"/><circle cx="${cx}" cy="${cy}" r="470" fill="url(#etN3)"/><g class="bd-orb">${st}</g>`
        + `<g class="emp-ring">${cr}<circle cx="${cx}" cy="${cy}" r="468" fill="none" stroke="#4A1C34" stroke-width="50"/><circle cx="${cx}" cy="${cy}" r="468" fill="none" stroke="url(#etA)" stroke-width="39"/><circle cx="${cx}" cy="${cy}" r="449" fill="none" stroke="#FFF4EE" stroke-width="3.4"/><circle cx="${cx}" cy="${cy}" r="487" fill="none" stroke="#FFF4EE" stroke-width="3.4"/>${gm}</g>${tw}`;
    })();
    // две орбиты: звезда и опалы плывут по наклонённым кольцам; на неподвижных картинках стоят на месте
    const orbits = (live) => [[-24, 17, 0], [24, 23, 1]].map(([rot, dur, k]) => {
      const RX = 720, RY = 236, t = rot * Math.PI / 180, pt = (a) => [cx + RX * Math.cos(a) * Math.cos(t) - RY * Math.sin(a) * Math.sin(t), cy + 30 + RX * Math.cos(a) * Math.sin(t) + RY * Math.sin(a) * Math.cos(t)];
      const p0 = pt(0), p1 = pt(Math.PI), d = `M${p0.map(f1).join(" ")}A${RX} ${RY} ${rot} 1 1 ${p1.map(f1).join(" ")}A${RX} ${RY} ${rot} 1 1 ${p0.map(f1).join(" ")}`;
      const go = (body, sh) => { const q = pt(sh * TAU); return live ? `<g>${body}<animateMotion dur="${dur}s" begin="-${f1(dur * sh)}s" repeatCount="indefinite" path="${d}"/></g>` : `<g transform="translate(${f1(q[0])} ${f1(q[1])})">${body}</g>`; };
      return `<path d="${d}" fill="none" stroke="#4A1C34" stroke-width="13"/><path d="${d}" fill="none" stroke="url(#etA)" stroke-width="7.5"/>` + go(star4(0, 0, 62, "#FFFFFF") + star4(0, 0, 34, "#B9FFF0"), k ? .58 : .06) + go(opal(0, 0, 27), k ? .1 : .56) + go(opal(0, 0, 17), k ? .34 : .8);
    }).join("");
    // подиум из чёрного опала — только в полный рост
    const FLOOR = (() => {
      const X = 392, Y = 2884, A = 560, H = 66, V = 84; let g = "", top = "";
      for (let i = 0; i < 15; i++) { const a = Math.PI * (i + .5) / 15, x = X + A * Math.cos(a), y = Y + V * Math.sin(a) + H * .52; g += i % 2 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(8 + 4 * Math.sin(a))}" fill="#fff" stroke="#8A3A4A" stroke-width="3"/>` : opal(x, y, f1(13 + 7 * Math.sin(a))); }
      for (let i = 0; i < 5; i++) top += `<path d="M${X - 430 + i * 60} ${Y - 18 + i * 9}C${X - 200} ${Y - 62 + i * 22} ${X + 130} ${Y + 34 - i * 12} ${X + 440 - i * 48} ${Y - 26 + i * 15}" fill="none" stroke="${AUR[i]}" stroke-width="${16 - i * 2}" stroke-linecap="round" opacity=".62"/>`;
      for (let i = 0; i < 22; i++) { const a = rnd() * TAU, r = Math.sqrt(rnd()); top += `<circle cx="${f1(X + (A - 60) * r * Math.cos(a))}" cy="${f1(Y + (V - 16) * r * Math.sin(a))}" r="${f1(2 + rnd() * 3.4)}" fill="#fff" opacity=".85"/>`; }
      return `<defs><radialGradient id="etF" cx=".5" cy=".5" r=".5">${stops([[.2, "#B9FFF0", .95], [.5, "#8B5BFF", .72], [.76, "#F24BD2", .36], [1, "#18E6C2", 0]])}</radialGradient><radialGradient id="etT" cx=".5" cy=".4" r=".62">${stops([[0, "#4A2BC4"], [.5, "#1C0F5E"], [1, "#07051C"]])}</radialGradient><linearGradient id="etW" x1="0" y1="0" x2="1" y2="0">${stops([[0, "#7A3526"], [.16, "#F3A07E"], [.34, "#FFF3EC"], [.5, "#D2745A"], [.68, "#FFE2D4"], [.85, "#EE9A79"], [1, "#7A3526"]])}</linearGradient></defs>`
        + `<ellipse cx="${X}" cy="${Y + 44}" rx="860" ry="190" fill="url(#etF)"/><path d="M${X - A} ${Y}V${Y + H}A${A} ${V} 0 0 0 ${X + A} ${Y + H}V${Y}Z" fill="url(#etW)" stroke="#4A1C34" stroke-width="9"/><ellipse cx="${X}" cy="${Y}" rx="${A}" ry="${V}" fill="url(#etT)" stroke="#4A1C34" stroke-width="18"/>${top}<ellipse cx="${X}" cy="${Y}" rx="${A}" ry="${V}" fill="none" stroke="url(#etA)" stroke-width="11"/>${g}`;
    })();
    const halo = (live, full) => `<g class="${live ? "live-halo" : ""}">${DEFS}${GATE}${orbits(live)}${full ? FLOOR : ""}</g>`;
    const img = (cls) => `<img class="${cls || ""}" src="${CROWN}" alt="" draggable="false">`;
    const badge = () => `${img()}<b class="ete-txt">${TITLE}</b>`;
    const crowning = (svg) => `<div class="cr-m bril ete"><div class="big-t ete-txt">ВЕЧНОСТЬ</div><div class="cr-st">${svg}</div><div class="cr-you"><small>Теперь твоя Клава</small><span class="ete-txt">${TITLE}</span></div>
    <div class="sub">Это самый высокий титул в игре. Его видят все, кто смотрит топ.</div>
    <div class="cr-g"><div><i>${img()}</i>Корона Вечности</div><div><i>✨</i>Перевоплощение: Клава сама меняет любимые образы</div><div><i>🌌</i>Звёздные врата и подиум из опала</div><div><i>👗</i>Коллекция ETERNITY${window.Maison && Maison.eternity && Maison.eternity().length ? "" : " скоро"}</div></div>
    <button class="btn big" data-act="crownOn" data-v="50">Надеть корону</button><button class="btn link" data-act="shDemo" style="color:#c9fff2">✨ Посмотреть перевоплощение</button><button class="btn link" data-act="close" style="color:#dcd3ff">Потом</button></div>`;
    return { FROM, TITLE, NAME, CROWN, CROWN_ID, on, halo, img, badge, crowning };
  })();

  B.E = E;
  const t0 = B.titleOf, g0 = B.gift;
  B.titleOf = (s) => E.on(s) ? E.TITLE : t0 ? t0(s) : B.TITLE;
  B.gift = (s) => { g0(s); if (E.on(s.stars) && Array.isArray(s.items) && window.KlavaItems && KlavaItems.byId(E.CROWN_ID) && !s.items.includes(E.CROWN_ID)) s.items.push(E.CROWN_ID); };
})();

// ---------------- «Перевоплощение» (★50): кольцо света проходит по Клаве, и за ним она уже в другом образе и в другом месте ----------------
// KlavaShow.play(куда, кадры, настройки): куда — сцена (position: relative), кадр — функция, которая отдаёт разметку «фон + Клава».
// Сначала картинки кадра загружаются, потом играет переход; старый кадр сразу убирается, в памяти не больше двух. Остановить — stop() или убрать сцену с экрана.
window.KlavaShow = (() => {
  "use strict";
  const FROM = 50, CAP = 15, TAU = Math.PI * 2;
  // сколько образов в показе: на ★50 — пять, каждая новая ★ добавляет ещё один, на ★60 — пятнадцать
  const can = (s) => Math.floor(Number(s) || 0) >= FROM, max = (s) => can(s) ? Math.min(CAP, Math.floor(s) - FROM + 5) : 0;
  const FX = [
    { n: "Звёздный вихрь", i: "💫", from: 50, c: ["#19F0CC", "#FFFFFF", "#9B6BFF"], k: "star" },
    { n: "Лепестки роз", i: "🌹", from: 53, c: ["#FF3D77", "#FFE3EC", "#FF8FC0"], k: "petal" },
    { n: "Золотой дождь", i: "🌟", from: 56, c: ["#FFB52E", "#FFFBE2", "#FF8A3C"], k: "gold", down: 1 },
    { n: "Северное сияние", i: "🌌", from: 60, c: ["#24F5B5", "#E9FFF9", "#C65BFF"], k: "aurora" }];
  const fxOk = (i, s) => !!FX[i] && Math.floor(Number(s) || 0) >= FX[i].from, fxOf = (i, s) => fxOk(i, s) ? i : 0;
  const DUR = 1500, ease = (t) => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) * (2 - 2 * t) / 2, clamp = (v) => v < 0 ? 0 : v > 1 ? 1 : v;
  const calm = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const hex = (c, a) => `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5, 7), 16)},${a})`;
  const load = (html) => {   // все картинки кадра: фон, платье, причёска
    const L = [...new Set([...html.matchAll(/(?:href|src)="([^"#]+?\.(?:webp|png|jpe?g)[^"]*)"/g)].map((m) => m[1]))], A = window.KlavaArt && KlavaArt.picsWait && KlavaArt.picsWait(html);
    return Promise.race([Promise.all([A, ...L.map((u) => new Promise((r) => { const m = new Image(); m.onload = m.onerror = r; m.src = u; }))]), new Promise((r) => setTimeout(r, 9000))]);
  };
  function dust(k) {   // частицы перехода
    const L = [], n = k === "aurora" ? 54 : 96;
    for (let i = 0; i < n; i++) L.push({ a: Math.random() * TAU, r: .16 + Math.random() * .34, v: (.5 + Math.random() * .9) * (i % 5 ? 1 : -1), y: Math.random(), s: .5 + Math.random(), c: i % 3, d: Math.random() * .3, x: Math.random(), q: Math.random() * TAU });
    return L;
  }
  function star(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + r * .12, y - r * .12, x + r, y); g.quadraticCurveTo(x + r * .12, y + r * .12, x, y + r); g.quadraticCurveTo(x - r * .12, y + r * .12, x - r, y); g.quadraticCurveTo(x - r * .12, y - r * .12, x, y - r); g.fill(); }
  // один миг перехода: t 0…1 — путь кольца, дальше до 1.3 догорают искры. y — где сейчас кольцо
  function paint(g, W, H, t, y, fx, L) {
    const [c1, c2, c3] = fx.c, u = Math.min(W, H), X = W / 2, live = t < 1 ? 1 : clamp(1 - (t - 1) / .3), up = fx.down ? -1 : 1; g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter";
    const bh = H * .11, b = g.createLinearGradient(0, y - bh, 0, y + bh), ba = t < 1 ? clamp(t / .08) * clamp((1.02 - t) / .1) : 0;   // занавес света прячет границу кадров
    if (ba > 0) {
      b.addColorStop(0, hex(c1, 0)); b.addColorStop(.3, hex(c1, .34 * ba)); b.addColorStop(.47, hex(c2, .9 * ba)); b.addColorStop(.53, hex(c2, .9 * ba)); b.addColorStop(.7, hex(c3, .36 * ba)); b.addColorStop(1, hex(c3, 0)); g.fillStyle = b; g.fillRect(0, y - bh, W, bh * 2);
      for (const [k, w, a, c] of [[1, u * .050, .20, c1], [1, u * .022, .5, c3], [1, u * .008, 1, c2], [.82, u * .005, .7, c1], [1.16, u * .004, .55, c3]]) { g.strokeStyle = hex(c, a * ba); g.lineWidth = w; g.beginPath(); g.ellipse(X, y, W * .40 * k, W * .088 * k, 0, 0, TAU); g.stroke(); }
    }
    if (fx.k === "aurora") for (let i = 0; i < 16; i++) {   // ленты сияния над кольцом
      const x = (i + .5) / 16 * W + Math.sin(t * 7 + i * 1.7) * W * .05, h = H * (.18 + .16 * Math.sin(i * 2.1 + t * 5)), q = g.createLinearGradient(0, y + h * .3, 0, y - h); q.addColorStop(0, hex(fx.c[i % 3], 0)); q.addColorStop(.35, hex(fx.c[i % 3], .42 * live)); q.addColorStop(1, hex(fx.c[i % 3], 0)); g.fillStyle = q; g.beginPath(); g.moveTo(x - W * .05, y + h * .3); g.quadraticCurveTo(x - W * .08, y - h * .4, x - W * .02, y - h); g.lineTo(x + W * .05, y - h); g.quadraticCurveTo(x + W * .01, y - h * .4, x + W * .06, y + h * .3); g.fill();
    }
    for (const p of L) {
      const k = clamp((t - p.d) / .18) * clamp((1.28 - t) / .34); if (k <= 0) continue;
      const a = p.a + p.v * t * TAU * .9, z = Math.sin(a); let x = X + Math.cos(a) * p.r * W * (.75 + .5 * t), yy = y + up * (p.y * H * .30 - H * .05) + z * p.r * W * .2, r = u * (.006 + .013 * p.s) * (1 + .35 * z), al = k * (.55 + .45 * z);
      if (fx.k === "gold") { x = (p.x + .04 * Math.sin(t * 6 + p.q)) * W; yy = y - p.y * H * .42 + H * .03; al = k * (.5 + .5 * p.s); }
      g.fillStyle = hex(fx.c[p.c], clamp(al));
      if (fx.k === "petal") { g.save(); g.globalCompositeOperation = "source-over"; g.fillStyle = hex(["#E5134F", "#FF6D97", "#FFC2D6"][p.c], clamp(al + .25)); g.translate(x, yy); g.rotate(a + p.q); g.scale(1, .45 + .55 * Math.abs(Math.sin(a * 1.4 + p.q))); r *= 1.7; g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 1.1, -r * .9, r, r * .6, 0, r); g.bezierCurveTo(-r, r * .6, -r * 1.1, -r * .9, 0, -r); g.fill(); g.restore(); }
      else if (fx.k === "gold") { const q = g.createLinearGradient(0, yy - r * 9, 0, yy); q.addColorStop(0, hex(c1, 0)); q.addColorStop(1, hex(p.c === 1 ? c2 : c1, clamp(al))); g.fillStyle = q; g.fillRect(x - r * .28, yy - r * 9, r * .56, r * 9); g.fillStyle = hex(c2, clamp(al)); star(g, x, yy, r * 1.15); }
      else { star(g, x, yy, r * 1.5); if (p.s > 1.1) { g.fillStyle = hex(c2, clamp(al * .8)); g.beginPath(); g.arc(x, yy, r * .32, 0, TAU); g.fill(); } }
    }
    if (t > .8) { const a = .34 * clamp((t - .8) / .12) * clamp((1.3 - t) / .4), q = g.createRadialGradient(X, H * .5, 0, X, H * .5, u * .75); q.addColorStop(0, hex(c2, a)); q.addColorStop(.5, hex(c1, a * .4)); q.addColorStop(1, hex(c1, 0)); g.fillStyle = q; g.fillRect(0, 0, W, H); }   // мягкая вспышка в конце
    g.globalCompositeOperation = "source-over";
  }
  function play(host, frames, opt) {
    opt = opt || {}; const box = document.createElement("div"), cv = document.createElement("canvas"), cap = document.createElement("div"); box.className = "sh-box"; cv.className = "sh-fx"; cap.className = "sh-cap"; cap.hidden = true; box.append(cv, cap); host.insertBefore(box, opt.before || null);
    let i = 0, cur = null, dead = false, raf = 0, tm = 0, seen = 0; const g = cv.getContext("2d"), fxN = typeof opt.fx === "function" ? opt.fx : () => opt.fx || 0;
    const here = () => box.isConnected && box.getClientRects().length > 0;
    function stop() { if (dead) return; dead = true; cancelAnimationFrame(raf); clearTimeout(tm); box.remove(); opt.onEnd && opt.onEnd(); }
    // переход: next — новый слой (его открывает кольцо) или null — слой cur уходит и открывает то, что под ним
    function sweep(next, done) {
      if (dead) return; const fx = FX[fxN(i)] || FX[0], W = box.clientWidth, H = box.clientHeight, D = Math.min(2, window.devicePixelRatio || 1); if (!W || !H) return stop();
      if (cv.width !== Math.round(W * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); } g.setTransform(D, 0, 0, D, 0, 0);
      if (calm()) { if (next) next.style.clipPath = ""; done(); return; }
      const L = dust(fx.k), t0 = performance.now(), R = W * .09; opt.onSweep && opt.onSweep(i);
      const tick = (now) => {
        if (dead) return; const t = (now - t0) / DUR, q = ease(clamp(t)), y = fx.down ? -R + (H + R * 2) * q : H + R - (H + R * 2) * q, e = Math.max(0, Math.min(H, y));
        if (next) next.style.clipPath = t >= 1 ? "none" : fx.down ? `inset(0 0 ${H - e}px 0)` : `inset(${e}px 0 0 0)`; else if (cur) cur.style.clipPath = t >= 1 ? "inset(100% 0 0 0)" : fx.down ? `inset(${e}px 0 0 0)` : `inset(0 0 ${H - e}px 0)`;
        paint(g, W, H, t, y, fx, L);
        if (t < 1.3) raf = requestAnimationFrame(tick); else { g.clearRect(0, 0, W, H); done(); }
      };
      raf = requestAnimationFrame(tick);
    }
    async function step() {
      if (dead) return; if (!here()) return stop();
      let html = ""; try { html = frames[i](); } catch (e) { console.warn("show", e); } if (!html) { if (++seen > frames.length) return stop(); return next(0); }
      await load(html); if (dead) return; if (!here()) return stop(); seen = 0;
      const d = document.createElement("div"); d.className = "sh-l"; d.style.clipPath = "inset(100% 0 0 0)"; d.innerHTML = html; box.insertBefore(d, cv);
      await Promise.all([...d.querySelectorAll("image")].slice(0, 12).map((m) => { const k = new Image(); k.src = m.getAttribute("href"); return k.decode ? k.decode().catch(() => 0) : 0; }));   // раскодировать до начала, чтобы кольцо не дёргалось
      if (dead) return; sweep(d, () => { if (dead) return; if (cur) cur.remove(); cur = d; if (opt.name) { cap.textContent = opt.name(i); cap.hidden = false; } next(opt.hold || 2600); });
      cap.hidden = true; opt.onStep && opt.onStep(i);
    }
    function next(ms) {
      i++; if (i < frames.length || opt.loop) { if (i >= frames.length) i = 0; tm = setTimeout(step, ms); return; }
      tm = setTimeout(() => { i = frames.length - 1; cap.hidden = true; if (!here() || !cur) return stop(); sweep(null, stop); }, ms);   // последний образ уходит, под ним — то, что было на Клаве
    }
    if (opt.tap) box.addEventListener("click", stop); tm = setTimeout(step, opt.delay || 30);
    return { stop, box };
  }
  return { FROM, FX, can, max, fxOk, fxOf, play, paint, dust };
})();

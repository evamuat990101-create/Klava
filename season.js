// «Каникулы Клавы» — сезон с 31 декабря по 13 января (от Нового года до Старого). Каждый игровой день — три маленьких дела,
// за них ❄️ снежинки: 10 за дело и ещё 10 за все три. 20 ❄️ = ступень, ступеней 20: хватит десяти полных дней из четырнадцати.
// Два ряда наград: бесплатный у всех и золотой за 💎. Всё хранится в S.hol, считается здесь; деньги и окна — в game.js (api).
//   S.hol = { id, days: { игровые сутки: какие из трёх дел сделаны (биты) }, buy: докуплено ступеней, gold: 1, got: ["f3", "g1"…],
//             d: { k: сутки, q: [{ id, n, b }] } — сегодняшние дела и с какого числа считаем, c: { счётчики }, seen }
(function () {
  "use strict";
  const DAYMS = 864e5, DAY0 = Date.UTC(2026, 11, 31) / DAYMS, DAYS = 14, KEEP = 7;   // KEEP — сколько дней после конца ещё забрать награды
  const ID = "ny27", PER = 10, ALL = 10, STEP = 20, TOP = 20, GOLD = 300, BUY = 25;
  const LOOK = "yny1", LOOK2 = "yny2", SCENE = "nyrink";
  // h — ❤️, g — 💎, t — билеты 🎫, i — вещь в гардероб, s — фон
  const F = [{ h: 150 }, { g: 3 }, { h: 200 }, { h: 200 }, { t: 1 }, { h: 250 }, { g: 5 }, { i: "yny5" }, { h: 300 }, { t: 1 },
    { h: 300 }, { g: 5 }, { h: 350 }, { h: 350 }, { t: 1 }, { h: 400 }, { g: 7 }, { h: 450 }, { h: 500 }, { s: SCENE }];
  const G = [{ i: "yny4" }, { g: 15 }, { h: 500 }, { g: 15 }, { h: 600 }, { t: 1 }, { g: 20 }, { h: 700 }, { g: 20 }, { i: LOOK2 },
    { h: 800 }, { g: 20 }, { t: 1 }, { h: 900 }, { g: 25 }, { h: 1000 }, { g: 25 }, { t: 1 }, { h: 1500 }, { i: LOOK }];
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const int = (x, max) => Math.max(0, Math.min(max == null ? 1e9 : max, Math.floor(Number(x) || 0)));
  const fmt = (n) => Number(n || 0).toLocaleString("ru-RU");
  const hash = (t) => { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const bits = (m) => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
  let api = null;

  // ---------------- сохранение: чистые функции, game.js зовёт их и до запуска ----------------
  const fresh = () => ({ id: ID, days: {}, buy: 0, gold: 0, got: [], d: null, c: {}, seen: 0 });
  function fix(h) {   // привести в порядок; незнакомый сезон (из будущей версии) не трогаем
    if (!isObj(h)) return undefined;
    if (h.id !== ID) return h;
    const n = Object.assign({}, h, { days: {}, c: {}, buy: int(h.buy, TOP), gold: h.gold ? 1 : 0, seen: int(h.seen) });
    if (isObj(h.days)) for (const k in h.days) if (+k >= DAY0 && +k < DAY0 + DAYS && int(h.days[k], 7)) n.days[k] = int(h.days[k], 7);
    if (isObj(h.c)) for (const k in h.c) n.c[k] = int(h.c[k]);
    n.got = Array.isArray(h.got) ? [...new Set(h.got.filter((x) => /^[fg]([1-9]|1\d|20)$/.test(x)))] : [];
    n.d = isObj(h.d) && Array.isArray(h.d.q) && h.d.q.length === 3 && h.d.q.every((q) => isObj(q) && Q[q.id]) ? h.d : null;
    return n;
  }
  const mine = (st) => (isObj(st.hol) && st.hol.id === ID ? st.hol : null);
  const points = (h) => (h ? Object.values(h.days).reduce((a, m) => a + bits(m) * PER + (m === 7 ? ALL : 0), 0) + h.buy * STEP : 0);
  const stepOf = (h) => Math.min(TOP, Math.floor(points(h) / STEP));
  const prog = (h) => (isObj(h) && h.id === ID ? (Array.isArray(h.got) ? h.got.length : 0) + int(h.buy, TOP) + (h.gold ? 1 : 0) + (isObj(h.days) ? Object.values(h.days).reduce((a, m) => a + bits(int(m, 7)), 0) : 0) : 0);
  const prize = (k) => (k[0] === "g" ? G : F)[+k.slice(1) - 1];
  // Две копии игры: дни и полученные награды — вместе. За награду, которой в этой копии не было, даём и её ❤️, 💎, 🎫 (вещи переносит сама игра)
  function merge(dst, src, give) {
    if (!mine(src)) return 0;
    const a = fix(src.hol), b = mine(dst) ? (dst.hol = fix(dst.hol)) : null;
    if (!b) { dst.hol = JSON.parse(JSON.stringify(a)); for (const k of a.got) pay(k); return prog(a); }
    let n = 0;
    for (const k in a.days) { const m = (b.days[k] || 0) | a.days[k]; if (m !== b.days[k]) { b.days[k] = m; n++; } }
    if (a.buy > b.buy) { b.buy = a.buy; n++; }
    if (a.gold && !b.gold) { b.gold = 1; n++; }
    for (const k of a.got) if (!b.got.includes(k)) { b.got.push(k); pay(k); n++; }
    for (const k in a.c) if (a.c[k] > (b.c[k] || 0)) b.c[k] = a.c[k];
    if (a.d && (!b.d || a.d.k > b.d.k)) b.d = JSON.parse(JSON.stringify(a.d));
    b.seen = Math.max(b.seen, a.seen);
    return n;
    function pay(k) { const r = prize(k); if (r.t) dst.tickets = (Number(dst.tickets) || 0) + r.t; if (r.g || r.h) give(r.g || 0, r.h || 0); }
  }

  // ---------------- дела ----------------
  // v — сколько сделано всего (число) или sig — «как сейчас» (дело сделано, когда стало по-другому); fit — выполнимо ли сегодня; go — куда ведёт кнопка
  const sum = (o) => (isObj(o) ? Object.values(o).reduce((a, g) => a + (Number(g && g.plays) || 0), 0) : 0);
  const cnt = (k) => (s) => (mine(s) && s.hol.c[k]) || 0;
  const LV = ["hair", "skin", "teeth", "nose", "eyes"];
  const Q = {
    play: { n: 2, t: "Сыграй 2 раза в мини-игры", v: (s) => sum(s.games), go: "games" },
    hearts: { n: 120, t: "Заработай 120 ❤️ в мини-играх", v: cnt("h"), go: "games" },
    flow: { n: 5, t: "Продай 5 букетов в «Цветочном»", v: (s) => Number(s.fl && s.fl.sold) || 0, fit: (s) => (Number(s.fl && s.fl.sold) || 0) > 0, go: "flowers" },
    cup: { n: 3, t: "Подай 3 чашки кофе на Набережной", v: (s) => Number(s.quay && s.quay.cups) || 0, fit: (s) => (Number(s.quay && s.quay.cups) || 0) > 0, go: "flowers" },
    z: { n: 1, t: "Начни любую процедуру", v: cnt("z"), fit: () => api.zoya(), go: "proc" },
    dress: { t: "Переодень Клаву", sig: (s) => JSON.stringify([s.wear, s.pick.outfit, s.pick.acc]), fit: () => api.outfits() > 1, go: "wardrobe" },
    makeup: { t: "Накрась Клаву по-новому", sig: (s) => JSON.stringify(s.makeup), go: "makeup" },
    scene: { t: "Смени Клаве фон", sig: (s) => String(s.scene), fit: () => api.scenes() > 1, go: "scenes" },
    try: { n: 3, t: "Примерь 3 наряда в «Сиянии»", v: cnt("t"), go: "glow" },
    care: { n: 3, t: "Поухаживай за Клавой и Жорой 3 раза", v: cnt("c"), go: "home" },
    like: { n: 3, t: "Поставь 3 💖 Клавам в топе", v: cnt("k"), fit: () => api.online(), go: "top" },
    story: { n: 1, t: "Посмотри серию «Истории Клавы»", v: cnt("s"), fit: () => api.story(), go: "story" },
  };
  const WEEK = [["play", "hearts", "flow", "play", "cup", "hearts", "flow", "play", "hearts", "cup", "flow", "play", "hearts", "flow"],
    ["z", "dress", "try", "makeup", "z", "scene", "try", "z", "makeup", "dress", "try", "z", "makeup", "dress"],
    ["care", "like", "story", "care", "like", "story", "care", "like", "story", "care", "like", "story", "care", "like"]];
  const SPARE = [["play", "hearts"], ["dress", "makeup", "try"], ["care", "try", "makeup"]];
  const day = () => api.day();
  const on = () => { const d = day(); return d >= DAY0 && d < DAY0 + DAYS; };
  const soon = () => { const d = day(); return d < DAY0 && d >= DAY0 - 5; };
  const after = () => { const d = day(); return d >= DAY0 + DAYS && d < DAY0 + DAYS + KEEP; };
  const base = (q, s) => (q.sig ? hash(q.sig(s)) : q.v(s));
  function roll(s) {   // дела на сегодня: по дню сезона, невыполнимое заменяем запасным
    const h = mine(s) || (s.hol = fresh()), k = day(), i = k - DAY0, ids = [];
    WEEK.forEach((row, j) => { const ok = [row[i], ...SPARE[j]].find((x) => !ids.includes(x) && (!Q[x].fit || Q[x].fit(s))); ids.push(ok || SPARE[j][0]); });
    h.d = { k, q: ids.map((id) => ({ id, n: Q[id].n || 1, b: base(Q[id], s) })) };
  }
  const doneMask = (h) => (h && h.d ? h.days[h.d.k] || 0 : 0);
  function progress(s, i) {
    const h = mine(s), q = h.d.q[i], D = Q[q.id];
    if (doneMask(h) & (1 << i)) return q.n;
    return D.sig ? (hash(D.sig(s)) !== q.b ? 1 : 0) : Math.max(0, Math.min(q.n, D.v(s) - q.b));
  }
  // счётчики, которых нет в сохранении: ❤️ в мини-играх, процедуры, 💖 в топе, примерки, уход, серии
  function ev(k, n) { if (!api || api.frozen() || !on()) return; const s = api.S(), h = mine(s); if (!h) return; h.c[k] = (h.c[k] || 0) + (n == null ? 1 : int(n)); tickAt = 0; }
  let tickAt = 0;
  function tick() {   // раз в полсекунды; само сравнение — раз в полторы
    if (!api || api.frozen() || !api.synced() || Date.now() - tickAt < 1500) return;
    tickAt = Date.now();
    if (!on()) return;
    const s = api.S();
    if (!mine(s) || !s.hol.d || s.hol.d.k !== day()) { roll(s); api.save(); api.refresh(); }
    const h = s.hol; let m = doneMask(h), was = m;
    for (let i = 0; i < 3; i++) if (!(m & (1 << i)) && progress(s, i) >= h.d.q[i].n) m |= 1 << i;
    if (m !== was) {
      const st = stepOf(h); h.days[h.d.k] = m;
      const got = (bits(m) - bits(was)) * PER + (m === 7 ? ALL : 0), up = stepOf(h) > st;
      api.save(); api.refresh(); api.haptic("success"); api.sfx("sparkle");
      api.note(m === 7 ? `❄️ Все три дела сделаны: +${got} снежинок!` : `❄️ Дело сделано: +${got} снежинок${up ? " · новая награда!" : ""}`);
    }
    if (!s.mig.hol27 && api.quiet() && s.login && s.login.lastDay === day() && LV.some((k) => (Number(s.lv[k]) || 0) > 0)) { s.mig.hol27 = 1; api.save(); api.auto(); hello(); }
  }

  // ---------------- награды ----------------
  const name = (r) => (r.i ? api.item(r.i) : r.s ? "Фон «" + api.scene(r.s) + "»" : "");
  const short = (r) => (r.h ? fmt(r.h) : r.g ? r.g : r.t ? "билет" : r.s ? api.scene(r.s) : name(r));   // значок стоит рядом
  const waiting = (h) => { const n = stepOf(h), w = []; if (!h) return w; for (let i = 1; i <= n; i++) { if (!h.got.includes("f" + i)) w.push("f" + i); if (h.gold && !h.got.includes("g" + i)) w.push("g" + i); } return w; };
  function grant(s, k) {
    const r = prize(k), h = mine(s); if (!r || h.got.includes(k)) return null;
    h.got.push(k);
    if (r.h) s.likes += r.h; if (r.g) s.glitter += r.g; if (r.t) s.tickets = (s.tickets || 0) + r.t;
    if (r.i && !s.items.includes(r.i)) s.items.push(r.i);
    if (r.s && !s.ownedScenes.includes(r.s)) s.ownedScenes.push(r.s);
    return r;
  }
  function take() {
    const s = api.S(), h = mine(s), L = waiting(h); if (!L.length) return;
    const got = L.map((k) => grant(s, k)).filter(Boolean), add = (k) => got.reduce((a, r) => a + (r[k] || 0), 0);
    api.saveNow(); api.redraw(); api.confetti(got.some((r) => r.i || r.s) ? 90 : 40); api.haptic("success"); api.sfx("tada");
    const big = got.filter((r) => r.i || r.s), look = big.filter((r) => r.i).pop(), sc = big.find((r) => r.s);
    const list = [add("h") ? `+${fmt(add("h"))} ❤️` : "", add("g") ? `+${add("g")} 💎` : "", add("t") ? `+${add("t")} 🎫` : ""].filter(Boolean);
    api.modal(`<div class="hol-got"><div class="big-t">ТВОИ НАГРАДЫ</div>
      ${look ? `<div class="hol-one">${api.klava(look.i)}</div>` : sc ? `<div class="hol-one sc">${api.sceneSVG(sc.s)}</div>` : ""}
      ${big.length ? `<div class="sub">${big.map((r) => `<b>${name(r)}</b>`).join(", ")} — твоё навсегда</div>` : ""}
      ${list.length ? `<div class="gift-big">${list.join("<br>")}</div>` : ""}
      ${look ? `<button class="btn big" data-act="holWear" data-v="${look.i}">👗 Надеть</button>` : sc ? `<button class="btn big" data-act="holScene" data-v="${sc.s}">🖼 Поставить фон</button>` : ""}
      <button class="btn ${big.length ? "link" : "big"}" data-act="hol">${big.length ? "К наградам" : "Отлично!"}</button></div>`);
  }

  // ---------------- окна ----------------
  const word = (n, a, b, c) => { const x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x >= 2 && x <= 4 && (y < 12 || y > 14) ? b : c; };
  const left = () => DAY0 + DAYS - day();
  const bar = (h) => { const p = points(h), n = stepOf(h), k = n >= TOP ? 1 : (p % STEP) / STEP;
    return `<div class="hol-bar"><i style="width:${Math.round(k * 100)}%"></i><span>${n >= TOP ? "Все 20 ступеней пройдены!" : `Ступень ${n} из ${TOP} · до следующей ${STEP - p % STEP} ❄️`}</span></div>`; };
  function card() {   // в «Бонусах»
    if (!api) return "";
    const s = api.S(), h = mine(s);
    if (soon()) { const n = DAY0 - day();
      return `<div class="card hol"><div class="hol-h"><b>❄️ Каникулы Клавы</b><span>${n === 1 ? "завтра!" : `через ${n} ${word(n, "день", "дня", "дней")}`}</span></div>
        <div class="hol-tz"><i>${api.thumb(LOOK)}</i><div class="sub">С 31 декабря по 13 января каждый день три маленьких дела. За них ❤️, 💎, билеты и фон «Новогодний каток». А в золотом ряду — <b>«Снежная королева»</b></div></div></div>`; }
    const w = waiting(h).length;
    if (after()) return h && (w || h.gold && stepOf(h) < TOP) ? `<div class="card hol"><div class="hol-h"><b>❄️ Каникулы закончились</b><span>награды до 20 января</span></div>${bar(h)}<button class="btn big ${w ? "pulse" : ""}" data-act="hol">🎁 Награды${w ? ` · ${w} ${word(w, "ждёт", "ждут", "ждут")}` : ""}</button></div>` : "";
    if (!on() || !h || !h.d || h.d.k !== day()) return "";
    const m = doneMask(h);
    const rows = h.d.q.map((q, i) => { const ok = !!(m & (1 << i)), p = progress(s, i), D = Q[q.id];
      return `<div class="start-s ${ok ? "ok" : ""}"><em>${ok ? "✓" : "❄️"}</em><span>${D.t}${!ok && q.n > 1 ? ` <small>${fmt(p)} из ${fmt(q.n)}</small>` : ""}</span>${ok ? "" : `<button class="btn mini ready" data-act="holGo" data-v="${D.go}">Пойти</button>`}</div>`; }).join("");
    return `<div class="card hol"><div class="hol-h"><b>❄️ Каникулы Клавы</b><span>${left() === 1 ? "последний день" : `ещё ${left()} ${word(left(), "день", "дня", "дней")}`}</span></div>
      ${bar(h)}${rows}
      <div class="sub hol-n">${m === 7 ? "Сегодня всё сделано! Новые дела — в 04:00 по Москве 💗" : "За каждое дело 10 ❄️, за все три — ещё 10. Завтра будут новые"}</div>
      <button class="btn big ${w ? "pulse" : "gl"}" data-act="hol">🎁 Награды${w ? ` · ${w} ${word(w, "ждёт", "ждут", "ждут")}` : ""}</button></div>`;
  }
  function chip() {   // кружок на сцене
    if (!api || api.frozen()) return "";
    const h = mine(api.S()), w = waiting(h).length;
    if ((on() || after()) && w) return `<button class="st-chip hot" data-act="hol">❄️ Награда!</button>`;
    if (!on() || !h || !h.d || h.d.k !== day()) return "";
    const n = bits(doneMask(h)); return n < 3 ? `<button class="st-chip" data-act="holCard">❄️ ${n}/3</button>` : "";
  }
  const dot = () => { if (!api || api.frozen()) return false; const h = mine(api.S()); return ((on() || after()) && waiting(h).length > 0) || (on() && !!h && h.seen !== day()); };
  function seen() { const h = api && mine(api.S()); if (on() && h && h.seen !== day()) { h.seen = day(); api.save(); } }
  function pic(r) { return r.i ? api.thumb(r.i) : r.s ? api.sceneSVG(r.s) : `<b>${r.h ? "❤️" : r.g ? "💎" : "🎫"}</b>`; }
  function open() {
    const s = api.S(), h = mine(s) || fresh(), n = stepOf(h), w = waiting(h).length;
    const cell = (k, r, row) => { const got = h.got.includes(k), can = +k.slice(1) <= n && (row === "f" || h.gold);
      return `<div class="hol-c ${row} ${got ? "got" : can ? "can" : ""} ${r.i || r.s ? "big" : ""}"><i>${pic(r)}</i><span>${short(r)}</span>${got ? "<em>✓</em>" : row === "g" && !h.gold ? "<em>🔒</em>" : ""}</div>`; };
    const rows = F.map((f, i) => `<div class="hol-r ${i < n ? "on" : ""}">${cell("f" + (i + 1), f, "f")}<u>${i + 1}</u>${cell("g" + (i + 1), G[i], "g")}</div>`).join("");
    api.modal(`<div class="hol-m"><div class="big-t">КАНИКУЛЫ КЛАВЫ</div>
      <div class="hol-top"><div>${api.klava(LOOK2)}<b>Леденец</b><small>золотой ряд, 10</small></div><div class="q">${api.klava(LOOK)}<b>Снежная королева</b><small>золотой ряд, 20</small></div></div>
      ${bar(h)}
      ${w ? `<button class="btn big pulse" data-act="holTake">🎁 Забрать награды · ${w}</button>` : ""}
      ${h.gold ? "" : `<button class="btn big gl" data-act="holGold">🌟 Открыть золотой ряд · ${GOLD} 💎</button>`}
      <div class="hol-hd"><span>Бесплатно</span><span>${h.gold ? "🌟 Золотой ряд" : "🔒 Золотой ряд"}</span></div>
      <div class="hol-l">${rows}</div>
      ${n < TOP && (on() || after()) ? `<button class="btn mini hol-buy" data-act="holBuy">Не успеваешь? +1 ступень · ${BUY} 💎</button>` : ""}
      <div class="fine">${after() ? "Дела закончились 13 января, награды можно забрать до 20 января." : `Дела — до 13 января, награды — до 20 января. Чтобы пройти все ступени, хватит десяти дней из четырнадцати.`}</div>
      <button class="btn link" data-act="close">Закрыть</button></div>`, "full");
  }
  function gold() {
    const s = api.S(), h = mine(s); if (!h || h.gold || !(on() || after())) return;
    const sumG = (k) => G.reduce((a, r) => a + (r[k] || 0), 0);
    api.preview({ title: "ЗОЛОТОЙ РЯД", look: LOOK, cost: GOLD, lines: ["<b>Ещё 20 наград, вдобавок к бесплатным</b>", "«Снежная королева»: платье, корона, туфли, сумка и фон «Ледяной замок»", "Образ «Леденец» и «Снежные наушники»",
      `${sumG("g")} 💎, ${fmt(sumG("h"))} ❤️ и ${sumG("t")} 🎫`, "Каждая награда приходит на своей ступени. За уже пройденные — сразу"],
      run: () => { const h2 = mine(api.S()); if (!h2 || h2.gold || !api.spend(GOLD)) return; h2.gold = 1; api.saveNow(); api.redraw(); api.confetti(80); api.haptic("success"); setTimeout(() => (waiting(h2).length ? take() : open()), 60); } });
  }
  function buy() {
    const h = mine(api.S()); if (!h || stepOf(h) >= TOP || !(on() || after())) return;
    const n = stepOf(h) + 1;
    api.modal(`<div class="hol-got"><div class="big-t">СТУПЕНЬ ${n}</div><div class="hol-r on two"><div class="hol-c f can"><i>${pic(F[n - 1])}</i><span>${short(F[n - 1])}</span></div>${h.gold ? `<div class="hol-c g can"><i>${pic(G[n - 1])}</i><span>${short(G[n - 1])}</span></div>` : ""}</div>
      <div class="sub">Откроется сразу, без дел</div><button class="btn big gl" data-act="holBuyOk" data-v="${n}">Открыть за ${BUY} 💎</button><button class="btn link" data-act="hol">Назад</button></div>`);
  }
  function buyOk(n) { const h = mine(api.S()); if (!h || stepOf(h) + 1 !== +n || !(on() || after())) return open(); if (!api.spend(BUY)) return; h.buy++; api.saveNow(); api.redraw(); take(); }
  function hello() {
    api.modal(`<div class="hol-m"><div class="big-t">КАНИКУЛЫ КЛАВЫ</div>
      <div class="hol-top"><div class="sc">${api.sceneSVG(SCENE)}<b>Новогодний каток</b><small>бесплатно, ступень 20</small></div><div class="q">${api.klava(LOOK)}<b>Снежная королева</b><small>золотой ряд, 20</small></div></div>
      <div class="sub">С 31 декабря по 13 января каждый день — три маленьких дела. За них снежинки ❄️, а за снежинки — подарки: ❤️, 💎, билеты, малиновые наушники и новый фон.</div>
      <button class="btn big" data-act="holCard">❄️ К делам</button><button class="btn link" data-act="hol">Посмотреть награды</button></div>`, "full");
    api.sfx("magic"); api.confetti(70);
  }
  function act(a, v) {
    if (!api || api.frozen()) return a.slice(0, 3) === "hol";
    switch (a) {
      case "hol": open(); return true;
      case "holTake": take(); return true;
      case "holGold": gold(); return true;
      case "holBuy": buy(); return true;
      case "holBuyOk": buyOk(v); return true;
      case "holCard": api.go("earn"); return true;
      case "holGo": api.go(v); return true;
      case "holWear": api.wear(v); return true;
      case "holScene": api.setScene(v); return true;
      default: return false;
    }
  }
  window.KlavaSeason = { init: (x) => { api = x; }, fix, prog, merge, tick, ev, act, card, chip, dot, seen, open, hello, points, stepOf, waiting: () => waiting(mine(api.S())),
    on: () => !!api && on(), DAY0, DAYS, F, G, Q, GOLD, BUY, WEEK };
})();

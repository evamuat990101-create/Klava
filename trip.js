// trip.js — «Касса билетов» и «Отпуск Клавы» (с января 2027).
// Билет 🎫 дают за каждый седьмой день входа подряд, на «Каникулах» и за последнюю серию «Истории». Раньше он умел одно: бесплатный уровень процедуры.
// Теперь на билет можно ещё отправить Клаву в отпуск, открыть золотой сундук или взять образ «Сияния 20» на сутки (сундук и прокат — в game.js).
// Отпуск: один билет — одна поездка на 8 часов, играть можно как обычно. Клава привозит вещь, которой нет в продаже, 500 ❤️ и открытку.
// Четыре поездки — весь город: образ и фон. Новый город — новая запись в конце CITY, вещи и фон к нему — в maison.js.
// S.trip = { v: 1, n: сколько поездок начато, got: { город: сколько чемоданов открыто }, cur: { c: город, k: какая поездка (с нуля), at, until } или null,
//            pc: { город + номер: какой была Клава на открытке } }. Билеты — S.tickets, как раньше.
(function () {
  "use strict";
  const HOURS = 8, MS = HOURS * 36e5, GIVE = 500;
  const INK = "#3A2730", WIDE = 1500, VIEW = "-358 -190 1500 3110";   // на открытке место вокруг Клавы шире: сумка, рукава и подол не режутся
  // k — ключ города, i — номер вещи: лежат в сохранениях, не менять. p — рисунок места (scenes.js), w — место, t — что Клава написала на открытке
  const CITY = [
    { k: "mv", n: "Мальдивы", on: "на Мальдивах", to: "на Мальдивы", from: "с Мальдив", hi: "Привет с Мальдив!", e: "🌴", bg: "trmv", s: [
      { i: "xt001", p: "trmv1", w: "Белый пляж", t: "Три часа искала тень. Нашла кокос. Он упал рядом, теперь мы дружим." },
      { i: "xt002", p: "trmv2", w: "Лодка в лагуне", t: "Каталась на лодке. Капитан сказал, что я сияю. Это был крем от загара." },
      { i: "xt003", p: "trmv3", w: "Светящийся пляж", t: "Ночью здесь светится море. Плакала от красоты, тушь выдержала." },
      { i: "xt004", p: "trmv", w: "Вилла на воде", t: "Живу в домике над водой. Стас звонил. А у меня отпуск!" }] },
  ];
  const NEXT = "в феврале";   // когда откроется следующий город
  const BY = Object.fromEntries(CITY.map((c) => [c.k, c])), KEY = /^[a-z]{2,6}$/, PKEY = /^[a-z]{2,6}\d{1,2}$/;
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const int = (x, max) => Math.max(0, Math.min(max || 1e6, Math.floor(Number(x) || 0)));
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pl = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  let api = null;

  // ---------------- сохранение: чистые функции, game.js зовёт их и до запуска ----------------
  const fresh = () => ({ v: 1, n: 0, got: {}, cur: null, pc: {} });
  function fix(h) {   // привести в порядок; города, которых эта версия не знает, не трогаем
    if (!isObj(h)) return undefined;
    const r = Object.assign({}, h, { v: int(h.v) || 1, n: int(h.n), got: {}, cur: null, pc: {} }), c = h.cur;
    if (isObj(h.got)) for (const k in h.got) if (KEY.test(k) && int(h.got[k], 99)) r.got[k] = int(h.got[k], 99);
    if (isObj(c) && KEY.test(c.c) && Number(c.until) > 0) r.cur = { c: c.c, k: int(c.k, 98), at: Number(c.at) || 0, until: Number(c.until) };
    if (r.cur && r.cur.k < (r.got[r.cur.c] || 0)) r.cur = null;   // этот чемодан уже открыт
    if (isObj(h.pc)) for (const k in h.pc) if (PKEY.test(k) && isObj(h.pc[k])) r.pc[k] = h.pc[k];
    return r;
  }
  const opened = (h) => (isObj(h.got) ? Object.values(h.got).reduce((a, x) => a + int(x, 99), 0) : 0);
  const prog = (h) => (isObj(h) ? int(h.n) + opened(h) : 0);   // только растёт
  // Две копии игры: открытые чемоданы — вместе (вещи и фон переносит сама игра, ❤️ — здесь). Поездка, начатая в другой копии, едет и в этой:
  // билет за неё потратили там, поэтому и здесь он списывается
  function merge(d, s, give) {
    const a = fix(s.trip); if (!a) return 0;
    const b = d.trip = fix(d.trip) || fresh(), was = b.n; let n = 0;
    for (const k in a.got) { const m = a.got[k] - (b.got[k] || 0); if (m > 0) { b.got[k] = a.got[k]; n += m; give(0, GIVE * m); } }
    for (const k in a.pc) if (!b.pc[k]) b.pc[k] = a.pc[k];
    if (b.cur && b.cur.k < (b.got[b.cur.c] || 0)) b.cur = null;
    if (a.cur && !b.cur && a.n > was && a.cur.k >= (b.got[a.cur.c] || 0)) { b.cur = a.cur; n++; d.tickets = Math.max(0, (Number(d.tickets) || 0) - 1); }
    b.n = Math.max(a.n, was);
    return n;
  }

  // ---------------- что сейчас ----------------
  const my = () => { const h = api.S().trip; return isObj(h) ? h : fresh(); };
  const mine = () => { const S = api.S(); return (S.trip = fix(S.trip) || fresh()); };
  const tk = () => int(api.S().tickets);
  const done = (c) => Math.min(c.s.length, int((my().got || {})[c.k], 99)), full = (c) => done(c) >= c.s.length;
  const city = () => { const h = my(); return (h.cur && BY[h.cur.c]) || CITY.find((c) => !full(c)) || CITY[CITY.length - 1]; };
  const wait = (u) => Math.max(0, Math.min(MS, (Number(u.until) || 0) - api.now()));   // часы на телефоне перевели назад — дольше восьми часов всё равно не ждать
  // fly — в пути, back — вернулась, чемодан не открыт, go — билет есть, no — билета нет, full — все города собраны
  function state() {
    const h = my(), u = h.cur;
    if (u && BY[u.c] && BY[u.c].s[u.k]) return wait(u) > 0 ? "fly" : "back";
    return full(city()) ? "full" : tk() ? "go" : "no";
  }
  const left = () => { const t = Math.ceil(wait(my().cur) / 6e4), h = Math.floor(t / 60), m = t % 60; return h ? `${h} ч${m ? ` ${m} мин` : ""}` : `${Math.max(1, m)} мин`; };
  const next = () => { const d = api.nextTicket(); return d <= 0 ? "сегодня, вместе с наградой за вход" : d === 1 ? "завтра, если зайдёшь" : `через ${d} ${pl(d, "день", "дня", "дней")}, если заходить каждый день`; };
  const stage = (id) => `<span class="tr-bg">${api.sceneSVG(id)}</span>`;
  const CASE = `<svg viewBox="0 0 220 210" aria-hidden="true"><g stroke="#3A2730" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M78 52V24q0-12 12-12h40q12 0 12 12v28" fill="none"/><rect x="18" y="50" width="184" height="138" rx="24" fill="#FF7DB8"/><path d="M18 92h184M18 148h184" fill="none" stroke-width="5" opacity=".45"/><rect x="48" y="50" width="22" height="138" fill="#FFD34D" stroke-width="5"/><rect x="150" y="50" width="22" height="138" fill="#FFD34D" stroke-width="5"/><circle cx="110" cy="120" r="29" fill="#BFF1F2" stroke-width="5"/><path d="M52 190v12M168 190v12" stroke-width="12"/></g><path d="M110 138c-1-14 1-22 6-29M116 109c-8-6-17-4-21 3 8-3 15-2 21-3Zm0 0c-3-9-11-13-18-10 8 2 13 5 18 10Zm0 0c4-8 12-10 19-6-8 0-14 2-19 6Zm0 0c8-3 16 1 18 8-6-5-12-7-18-8Z" fill="#3FA66B" stroke="#2E7A4E" stroke-width="2.5" stroke-linejoin="round"/></svg>`;

  // ---------------- касса билетов ----------------
  function desk() {
    const n = tk(), st = state(), c = city(), k = done(c), z = api.zoya(), ch = api.chests(), rn = api.rentIds().length;
    const trip = st === "fly" ? `Клава сейчас ${c.on}, вернётся через <b id="trLeft">${left()}</b>` : st === "back" ? "Клава вернулась, чемодан ждёт!"
      : st === "full" ? `${c.n} собраны. Следующий город откроется ${NEXT}` : "Привезёт вещь, которой нет в продаже, 500 ❤️ и открытку";
    const btn = (on, t, a, v) => (on ? `<button class="btn mini ready" data-act="${a}" data-v="${v || ""}">${t}</button>` : `<button class="btn mini" disabled>${t}</button>`);
    api.modal(`<div class="tr" id="trDesk"><div class="big-t">🎫 КАССА БИЛЕТОВ</div><div class="sub">${n ? `У тебя <b>${n} ${pl(n, "билет", "билета", "билетов")}</b>. Выбирай, на что потратить` : "Билетов пока нет"}</div>
      <button class="tr-main" data-act="trip">${stage((c.s[k] || c.s[c.s.length - 1]).p)}<span><b>✈️ Отпуск Клавы</b><small>${trip}</small></span><em>${st === "back" ? "Открыть" : st === "go" ? "Поехали" : "Смотреть"}</em></button>
      ${z ? `<div class="tr-o"><i>💇‍♀️</i><span><b>Процедура без очереди</b><small>Готово сразу. Самая дорогая стоит ${z} 💎</small></span>${btn(n, "Выбрать", "trZoya")}</div>` : ""}
      ${ch ? `<div class="tr-o"><i>🎁</i><span><b>Золотой сундук</b><small>Новая вещь. Обычно 2 000 ❤️</small></span>${btn(n, "Открыть", "trChest")}</div>` : ""}
      ${rn ? `<div class="tr-o"><i>👗</i><span><b>Дорогой образ на день</b><small>Из «Сияния 20». Обычно 100 💎</small></span>${btn(n, "Выбрать", "trRent")}</div>` : ""}
      <div class="fine">Билет дают за каждый седьмой день входа подряд. Твой следующий — ${next()}.<br>Билеты не сгорают.</div>
      <button class="btn link" data-act="close">Закрыть</button></div>`);
  }
  function rents() {   // образы, которые можно взять на сутки
    const L = api.rentIds();
    if (!L.length) return desk();
    api.modal(`<div class="tr"><div class="big-t">ОБРАЗ НА ДЕНЬ</div><div class="sub">Нажми на образ и примерь. За 1 🎫 он твой на 24 часа</div>
      <div class="tr-rl">${L.map((i) => `<button data-act="trRentIn" data-v="${i}"><i>${api.thumb(i)}</i><b>${esc(api.item(i))}</b></button>`).join("")}</div>
      <button class="btn link" data-act="tickets">← В кассу</button></div>`, "full");
  }

  // ---------------- отпуск ----------------
  const winOn = () => !!document.getElementById("trWin");
  function win() {
    const c = city(), k = done(c), st = state(), u = my().cur, i = st === "fly" || st === "back" ? u.k : Math.min(k, c.s.length - 1), x = c.s[i];
    const all = c.s.slice(0, st === "full" ? c.s.length : i + 1).map((y) => y.i);
    // едет — в том, что надето; ещё не едет — показываем, в чём вернётся; собрала город — весь образ
    const kl = st === "back" ? `<div class="tr-case">${CASE}</div>` : `<div class="tr-kl">${api.klava(st === "fly" ? [] : all)}</div>`;
    const tag = st === "full" ? `${c.n} · всё собрано` : `${c.n} · поездка ${i + 1} из ${c.s.length}`;
    const line = st === "fly" ? `<b>${x.w}.</b> Клава вернётся через <b id="trLeft">${left()}</b>.<br>Играть можно как обычно, а бот напомнит про чемодан`
      : st === "back" ? `Клава вернулась ${c.from}! Что в чемодане?`
      : st === "full" ? `Образ «${esc(api.item(c.s[c.s.length - 1].i))}» и фон «${c.s[c.s.length - 1].w}» твои. Следующий город откроется ${NEXT}. Билеты не сгорают, копи`
      : `Поездка длится ${HOURS} часов. Клава привезёт <b>«${esc(api.item(x.i))}»</b>${i === c.s.length - 1 ? `, фон «${x.w}»` : ""}, 500 ❤️ и открытку`;
    const b = st === "back" ? `<button class="btn big pulse" data-act="trOpen">🧳 Открыть чемодан</button>`
      : st === "go" ? `<button class="btn big pulse" data-act="trGo">✈️ Отправить Клаву · 1 🎫</button><div class="fine">У тебя ${tk()} ${pl(tk(), "билет", "билета", "билетов")}</div>`
      : st === "no" ? `<div class="tr-no"><b>Нужен билет 🎫</b><span>Его дают за седьмой день входа подряд. Твой — ${next()}</span></div>`
      : st === "full" ? `<button class="btn big" data-act="trWear" data-v="${c.s[c.s.length - 1].i}">👗 Надеть весь образ</button>` : "";
    const got = my().got || {}, cards = CITY.flatMap((q) => q.s.slice(0, Math.min(q.s.length, int(got[q.k], 99))).map((y, n) => [q.k + n, y]));
    api.modal(`<div class="tr" id="trWin" data-st="${st}"><div class="big-t">✈️ ОТПУСК КЛАВЫ</div>
      <div class="tr-hero">${stage(x.p)}${kl}<span class="tr-tag">${tag}</span></div>
      <div class="sub tr-line">${line}</div>${b}
      <div class="tr-st">${c.s.map((y, n) => { const g = n < k; return `<div class="${g ? "ok" : n === i && st !== "full" ? "cur" : ""}"><i>${api.thumb(y.i)}</i><b>${esc(api.item(y.i))}</b><small>${g ? "✓ твоё" : n === c.s.length - 1 ? "+ фон" : `поездка ${n + 1}`}</small></div>`; }).join("")}</div>
      ${cards.length ? `<div class="tr-h">Открытки Клавы</div><div class="tr-pcs">${cards.map(([id, y]) => `<button data-act="trCard" data-v="${id}">${stage(y.p)}<span>${esc(y.w)}</span></button>`).join("")}</div>` : ""}
      <button class="btn link" data-act="close">Закрыть</button></div>`, "full");
  }
  function go() {
    const S = api.S(), h = mine(), c = city();
    if (state() !== "go" || !c) return win();
    S.tickets = tk() - 1; h.n++;
    const t = api.now(); h.cur = { c: c.k, k: done(c), at: t, until: t + MS };
    api.saveNow(); api.redraw(); api.sfx("whoosh"); api.haptic("success"); api.confetti(40); api.zhora(c.n + "! " + c.n + "!"); win();
  }
  function take() {
    const S = api.S(), h = mine(), u = h.cur;
    if (state() !== "back" || !u) return win();
    const c = BY[u.c], x = c.s[u.k], last = u.k === c.s.length - 1, id = c.k + u.k;
    h.cur = null; h.got[c.k] = Math.max(int(h.got[c.k], 99), u.k + 1);
    S.likes += GIVE; if (!S.items.includes(x.i)) S.items.push(x.i);
    if (last && c.bg && !S.ownedScenes.includes(c.bg)) S.ownedScenes.push(c.bg);
    const p = api.snap(c.s.slice(0, u.k + 1).map((y) => y.i)); if (p) h.pc[id] = p;
    api.saveNow(); api.redraw(); api.auto();
    api.modal(`<div class="tr tr-got"><div class="big-t">${last ? "ГОРОД СОБРАН!" : "ПОДАРОК ТЕБЕ!"}</div>
      <div class="tr-hero">${stage(x.p)}<div class="tr-kl">${api.pic(p) || api.klava([x.i])}</div><span class="tr-tag">${esc(x.w)}</span></div>
      <div class="tr-new"><i>${api.thumb(x.i)}</i><span><b>«${esc(api.item(x.i))}»</b><small>${last ? `и фон «${x.w}». Весь образ ${c.from} твой` : "Такой вещи нет в продаже"}</small></span><em>+500 ❤️</em></div>
      <button class="btn big" data-act="trWear" data-v="${x.i}">👗 Надеть</button>
      <button class="btn big dark" data-act="trCard" data-v="${id}">💌 Отправить открытку подруге</button>
      <button class="btn link" data-act="close">Потом</button></div>`, "full");
    api.confetti(last ? 90 : 60); api.haptic("success"); api.sfx("tada");
  }

  // ---------------- открытка ----------------
  const find = (id) => { const m = /^([a-z]{2,6})(\d{1,2})$/.exec(String(id)), c = m && BY[m[1]], x = c && c.s[+m[2]]; return x ? { c, x, k: +m[2] } : null; };
  let busy = false;
  function card(id) {
    const q = find(id); if (!q || q.k >= done(q.c)) return;
    const p = (my().pc || {})[id];
    api.modal(`<div class="tr"><div class="tr-post"><div class="tr-pic">${stage(q.x.p)}<div class="tr-kl">${api.pic(p) || api.klava([q.x.i])}</div><b class="tr-hi">${esc(q.c.hi)}</b><span class="tr-mark">${q.c.e}</span></div><p>${esc(q.x.t)} <u>Клава</u></p></div>
      <button class="btn big pulse" id="trSend" data-act="trSend" data-v="${id}">💌 Отправить подруге</button>
      <div class="fine">Подруга откроет игру по твоей открытке и сделает первую процедуру — тебе +300 ❤️</div>
      <button class="btn link" data-act="trip">← К отпуску</button></div>`, "full");
  }
  // Картинка для отправки: место, Клава и надписи на холсте. Не вышло или бот не ответил — уйдёт обычная ссылка с текстом
  async function draw(svg, w, h) {   // рисунок → холст; картинки внутри него вкладываем в него же, иначе холст их не увидит
    const src = [...new Set([...svg.matchAll(/href="((?!data:|blob:|https?:|#)[^"]+\.(?:webp|png|jpe?g)(?:\?[^"]*)?)"/g)].map((m) => m[1]))];
    for (const s of src) {
      const b = await (await fetch(s)).blob(), d = await new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); });
      svg = svg.split(`href="${s}"`).join(`href="${d}"`);
    }
    svg = svg.replace(/^<svg ([^>]*?)style="[^"]*"/, "<svg $1").replace(/^<svg /, `<svg width="${w}" height="${h}" `);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    try {
      const im = new Image(); await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; });
      try { if (im.decode) await im.decode(); } catch (e) { }
      await new Promise((ok) => setTimeout(ok, 60));   // Safari рисует вложенные картинки не сразу
      const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(im, 0, 0, w, h); return c;
    } finally { URL.revokeObjectURL(url); }
  }
  async function paint(q, p) {
    const W = 900, H = 1200, M = 30, PW = W - 2 * M, PH = 968, cv = document.createElement("canvas"), g = cv.getContext("2d"), rr = (x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
    cv.width = W; cv.height = H; g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    const kh = 858, kw = Math.round(kh * WIDE / 3110), bg = await draw(api.sceneSVG(q.x.p), PW, PH), kl = await draw(api.pic(p, VIEW) || api.klava([q.x.i], VIEW), kw, kh);
    g.save(); rr(M, M, PW, PH, 30); g.clip(); g.drawImage(bg, M, M); g.drawImage(kl, (W - kw) / 2, M + 98); g.restore();
    g.lineWidth = 6; g.strokeStyle = INK; rr(M, M, PW, PH, 30); g.stroke();
    try { await Promise.all([document.fonts.load('900 70px "Mont"'), document.fonts.load('600 36px "Fira"')]); } catch (e) { }
    g.textAlign = "center"; g.lineJoin = "round"; g.font = '900 68px "Mont", Arial, sans-serif';
    const tw = PW - 150, fs = Math.min(68, Math.floor(68 * tw / g.measureText(q.c.hi).width)), tx = M + 14 + tw / 2; g.font = `900 ${fs}px "Mont", Arial, sans-serif`; g.lineWidth = 16; g.fillStyle = "#fff"; g.strokeText(q.c.hi, tx, 114); g.fillText(q.c.hi, tx, 114);
    g.save(); g.translate(W - 96, 104); g.rotate(.09); g.fillStyle = "#fff"; g.lineWidth = 4; g.setLineDash([9, 7]); g.beginPath(); g.rect(-43, -50, 86, 100); g.fill(); g.stroke(); g.setLineDash([]); g.fillStyle = "#FFE3EF"; g.fillRect(-32, -39, 64, 78); g.font = "52px sans-serif"; g.fillStyle = INK; g.fillText(q.c.e, 0, 20); g.restore();   // марка
    const L = []; let l = ""; g.font = '600 36px "Fira", Arial, sans-serif';
    for (const w of (q.x.t + " — Клава").split(" ")) { if (l && g.measureText(l + " " + w).width > PW - 30) { L.push(l); l = w; } else l = l ? l + " " + w : w; } L.push(l);
    g.fillStyle = INK; L.forEach((t, n) => g.fillText(t, W / 2, M + PH + (H - M - PH) / 2 + 12 + (n - (L.length - 1) / 2) * 46));
    return cv.toDataURL("image/jpeg", .84);
  }
  async function send(id) {
    const q = find(id); if (!q || busy) return;
    const b = () => document.getElementById("trSend"), text = `${q.c.e} ${q.c.hi} ${q.x.t}\nКлава уехала в отпуск, а ты? Собери свою Клаву из чучела в красотки 💅`;
    const plain = () => api.share(text);
    if (!api.online()) return plain();
    busy = true; if (b()) { b().disabled = true; b().textContent = "Рисую открытку…"; }
    let r = null; try { const pic = await paint(q, (my().pc || {})[id]); r = await api.srv("/card", { c: q.c.k, k: q.k, b: pic.slice(pic.indexOf(",") + 1) }); } catch (e) { console.warn("card", e); }
    busy = false; if (b()) { b().disabled = false; b().textContent = "💌 Отправить подруге"; }
    const T = api.tg();
    if (r && r.id && T && T.shareMessage && T.isVersionAtLeast && T.isVersionAtLeast("8.0")) {
      try { return T.shareMessage(r.id, (ok) => { if (ok) { api.haptic("success"); api.toast("Открытка улетела 💌"); } }); } catch (e) { console.warn("share", e); }
    }
    if (r && r.sent) return api.toast("Открытка пришла тебе в чат с ботом. Перешли её подруге 💌", 5000);
    plain();
  }

  // ---------------- кружок на сцене, карточка в «Бонусах», часы ----------------
  function chip() {
    if (!api || api.frozen()) return "";
    const s = state(); return s === "back" ? `<button class="st-chip hot" data-act="trip">🧳 Чемодан!</button>` : s === "go" ? `<button class="st-chip" data-act="trip">✈️ В отпуск</button>` : "";
  }
  function bonus() {
    const s = state(), c = city(), sub = s === "fly" ? `Клава ${c.on}, вернётся через <span data-tr-left>${left()}</span>` : s === "back" ? "Клава вернулась, чемодан ждёт!" : s === "full" ? `${c.n} собраны. Новый город ${NEXT}`
      : s === "go" ? `Билет есть: отправь её ${c.to}` : `Нужен билет 🎫. Твой следующий — ${next()}`;
    return `<div class="card"><div class="row" data-act="trip"><div class="pn"><b>✈️ Отпуск Клавы</b><div class="sub">${sub}</div></div><button class="btn${s === "back" || s === "go" ? " ready" : ""}" data-act="trip">${s === "back" ? "Открыть" : s === "go" ? "Поехали" : "Смотреть"}</button></div></div>`;
  }
  const dot = () => !!api && state() === "back";
  let was = "", asked = false;
  function tick() {   // раз в полсекунды
    if (!api || api.frozen()) return;
    const s = state(), h = s === "fly" ? left() : "";
    if (h) { const el = document.getElementById("trLeft"); if (el && el.textContent !== h) el.textContent = h; document.querySelectorAll("[data-tr-left]").forEach((e) => { if (e.textContent !== h) e.textContent = h; }); }
    if (s !== was) { const w = was; was = s; api.refresh(); if (w === "fly" && s === "back" && winOn()) win(); }
    if (!api.synced() || !api.quiet()) return;
    const S = api.S();
    // чемодан приехал — окно само, один раз за запуск; первые билеты — один раз рассказать, что их теперь есть куда тратить
    if (s === "back" && !asked) { asked = true; api.auto(); return win(); }
    if (s === "go" && !S.mig.trip) { S.mig.trip = 1; api.save(); api.auto(); return news(); }
  }
  function news() {
    const n = tk(), c = city();
    api.modal(`<div class="tr"><div class="big-t">ПОРА В ОТПУСК!</div><div class="tr-hero">${stage(c.s[0].p)}<div class="tr-kl">${api.klava([c.s[0].i])}</div><span class="tr-tag">${c.n}</span></div>
      <div class="sub">У тебя <b>${n} ${pl(n, "билет", "билета", "билетов")} 🎫</b>. Один билет — одна поездка. Клава привезёт вещи, которых нет в продаже, ❤️ и открытки</div>
      <button class="btn big pulse" data-act="trip">✈️ Собрать чемодан</button><button class="btn link" data-act="close">Потом</button></div>`, "full");
    api.sfx("magic");
  }

  function act(a, v) {
    if (!api || api.frozen()) return true;
    switch (a) {
      case "tickets": desk(); return true;
      case "trip": win(); return true;
      case "trGo": go(); return true;
      case "trOpen": take(); return true;
      case "trCard": card(v); return true;
      case "trSend": send(v); return true;
      case "trWear": api.wear(v); return true;
      case "trZoya": api.goZoya(); return true;
      case "trChest": if (tk()) api.chest(); return true;
      case "trRent": rents(); return true;
      case "trRentIn": api.rent(v); return true;
      default: return false;
    }
  }
  window.KlavaTrip = { init: (x) => { api = x; }, fix, prog, merge, act, chip, card: bonus, dot, tick, state: () => state(), CITY, MS, GIVE };
})();

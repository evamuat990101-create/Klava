// santa.js — «Тайный Санта»: билеты до конца 31.12.2026, подарки в новогоднюю полночь, 1.01.2027 00:00 МСК
// Билет стоит 100 💎. Один билет — один полный образ, одна участница берёт сколько хочет, пока билеты есть (предел присылает бот; 27.12 было 10, потом 20). Каждый образ в одном экземпляре: ни в магазине, ни в
// «Сиянии» его нет, повторов не бывает. Билетов столько, сколько образов; добавим образы (santa-looks.js и бот) — добавятся и билеты.
// Сразу после закрытия бот случайно раздаёт образы по билетам (/santa в worker.js). Образ приходит как подарок (/present, gifts.js) и ложится в гардероб.
// Здесь — полоса под сценой, окно с условиями и покупка билетов. Билеты помнит бот; одна покупка засчитывается один раз.
// S.santa = { y — год, q — оплаченные покупки, о которых бот ещё не ответил: { u — номер, k — сколько билетов, p — списано 💎, m — открытка, t },
//             x — номера покупок, с которыми всё решено, t — номера моих билетов, d — когда окно открылось само }
(function () {
  "use strict";
  const Y = "26", END = Date.UTC(2026, 11, 31, 21), OVER = Date.UTC(2027, 0, 6, 21), PRICE = 100, LIM = 500, DAY = 864e5;   // 21:00 UTC = 00:00 МСК
  const LIST = (window.SANTA_LOOKS || {}).list || [], tier = (i) => (LIST[+String(i).slice(2) - 1] || {}).q || 0;   // уровень образа: 0 — средний, 1 — высокий, 2 — максимальный
  const TIERS = [["m", "Средний"], ["h", "Высокий"], ["x", "Максимальный"]].map(([k, t], q) => ({ k, t, n: LIST.filter((e) => (e.q || 0) === q).length }));
  const SHOW = ["xs004", "xs051", "xs086"];   // образы на витрине: средний, высокий, максимальный
  const CARDS = ["С Новым годом! 🎄", "Ты самая красивая ✨", "Просто так 💖", "Пусть сбудется твоё желание 🌠", "Спасибо, что ты есть 🤍", "Носи на здоровье 💃"];   // порядок не менять: бот знает открытку по номеру
  const UID = /^[0-9a-z]{16}$/, is = (i) => /^xs\d{3}$/.test(String(i));
  let api = null, x = null, at = 0, fails = 0, busy = false, shown = "", card = 0, qty = 1, auto = false;
  const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o), num = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pl = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  const rec = (i) => (window.KlavaGlow && KlavaGlow.byId(i)) || null, nm = (i) => { const r = rec(i); return r ? r.name : "Образ"; };
  const tk = (n) => `${n} ${pl(n, "билет", "билета", "билетов")}`, lk = (n) => `${n} ${pl(n, "образ", "образа", "образов")}`, who = (n) => `${n} ${pl(n, "участница", "участницы", "участниц")}`;

  // ---------- сохранение ----------
  const pend = (p) => isObj(p) && UID.test(p.u), sum = (q) => q.reduce((a, p) => a + p.k, 0);
  const nums = (a) => [...new Set((Array.isArray(a) ? a : []).filter((n) => Number.isInteger(n) && n > 0 && n < 1e5))].sort((a, b) => a - b).slice(0, 1000);
  function fix(s) {
    if (!isObj(s)) return undefined;
    if (s.y !== Y) return s;   // незнакомый год (из будущей версии) не трогаем
    const done = (Array.isArray(s.x) ? s.x : []).filter((u) => UID.test(u)).slice(-30);
    return Object.assign({}, s, { q: (Array.isArray(s.q) ? s.q : []).filter((p) => pend(p) && !done.includes(p.u)).slice(-12).map((p) => ({ u: p.u, k: Math.max(1, num(p.k, LIM)), p: num(p.p, PRICE * LIM), m: num(p.m, CARDS.length - 1), t: num(p.t, 1e14) })),
      x: done, t: nums(s.t), d: num(s.d, 1e6) });
  }
  // из проигравшей копии добираем неотвеченные покупки. Списаны они были с её алмазов, а не с наших, поэтому p = 0: откажет бот — возвращать нечего
  function merge(d, s) {
    if (!isObj(s.santa) || s.santa.y !== Y) return;
    if (!isObj(d.santa) || d.santa.y !== Y) { d.santa = fix(s.santa); return; }
    const a = d.santa, b = s.santa, have = new Set((a.q || []).map((p) => p.u));
    a.x = [...new Set([].concat(b.x || [], a.x || []))].slice(-30); a.q = (a.q || []).concat((b.q || []).filter((p) => pend(p) && !have.has(p.u)).map((p) => Object.assign({}, p, { p: 0 })));
    a.t = nums([].concat(a.t || [], b.t || [])); a.d = Math.max(num(a.d, 1e6), num(b.d, 1e6)); d.santa = fix(a);
  }
  const mine = () => { const S = api.S(); if (!isObj(S.santa) || S.santa.y !== Y) S.santa = { y: Y, q: [], x: [], t: [], d: 0 }; return (S.santa = fix(S.santa)); };
  const uid = () => { let o = ""; const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; }); for (const v of a) o += "0123456789abcdefghijklmnopqrstuvwxyz"[v % 36]; return o; };

  // ---------- время ----------
  const now = () => Date.now() + (x ? x.skew : 0);
  const open = () => now() < (x ? x.end : END), done = () => !!(x && x.done), over = () => now() > OVER;
  const max = () => (x && x.max) || LIST.length || 100, lim = () => (x && x.lim) || LIM, free = () => lim() >= max(), count = () => (x ? x.n : 0), people = () => (x ? x.p : 0), full = () => count() >= max();
  const my = () => { const s = api.S().santa; return isObj(s) && s.y === Y ? s : null; };
  const got = () => { const s = my(); return s ? (s.t || []).length : 0; }, waiting = () => { const s = my(); return s ? sum(s.q || []) : 0; };   // подтверждённые билеты и те, что ждут ответа бота
  const total = () => got() + waiting(), can = () => Math.max(0, Math.min(lim() - total(), max() - count()));
  function left(long) {
    const t = Math.max(0, (x ? x.end : END) - now()), d = Math.floor(t / DAY), h = Math.floor(t % DAY / 36e5), m = Math.floor(t % 36e5 / 6e4), s = Math.floor(t % 6e4 / 1000), p2 = (v) => String(v).padStart(2, "0");
    if (long) return (d ? `${d} ${pl(d, "день", "дня", "дней")} ` : "") + `${p2(h)}:${p2(m)}:${p2(s)}`;
    return d ? `${d} д ${h} ч` : h ? `${h} ч ${m} мин` : `${p2(m)}:${p2(s)}`;
  }

  // ---------- бот ----------
  const srv = (o) => api.srv("/santa", Object.assign({ v: 3 }, o));   // v: 3 — эта страница умеет сколько угодно билетов (v: 2 — до 20, самая первая — до 10)
  async function see() {
    at = Date.now(); let r = null; try { r = await srv({ op: "see" }); } catch (e) { }
    if (!take(r)) { fails++; return; }
    fails = 0; api.refresh(); if (winOn()) draw();
  }
  function take(r) {
    if (!isObj(r) || !Number.isFinite(r.now)) return false;
    const t = Date.now(); x = { p: num(r.p, 1e5), lim: num(r.lim, 1e5) || LIM, i: (Array.isArray(r.i) ? r.i : []).filter(is), skew: Math.abs(r.now * 1000 - t) > 4000 ? r.now * 1000 - t : 0, end: num(r.end, 1e11) * 1000 || END, n: num(r.n, 1e5), max: num(r.max, 1e5) || LIST.length || 100, done: r.done ? 1 : 0, goals: (Array.isArray(r.goals) ? r.goals : []).filter((g) => Array.isArray(g) && g[0] > 0 && g[1] > 0).slice(0, 12) };
    if (Array.isArray(r.t)) { const m = mine(), t = nums(r.t); if (t.join() !== m.t.join()) { m.t = t; api.save(); } }   // билеты помнит бот
    return true;
  }
  const why = (r) => (r.closed ? "Продажа билетов уже закрыта" : r.full ? "Билеты закончились" : r.many ? `Больше ${lim()} билетов взять нельзя` : "");
  async function push(p, live) {
    let r = null; try { r = await srv({ op: "join", u: p.u, k: p.k, m: p.m }); } catch (e) { }
    if (!isObj(r) || (!r.ok && !why(r))) { if (live) api.toast(`${p.k > 1 ? "Билеты оплачены. Подтвердятся сами" : "Билет оплачен. Подтвердится сам"}, как только появится связь`, 4500); return; }
    const M = mine(), i = M.q.findIndex((y) => y.u === p.u); if (i < 0) return;
    M.q.splice(i, 1); M.x = M.x.concat(p.u).slice(-30); take(r);
    const k = r.ok ? Math.min(p.k, num(r.k, LIM)) : 0, back = Math.max(0, p.p - Math.round(p.p / p.k) * k);   // не хватило билетов — алмазы за них назад
    api.S().glitter += back; api.saveNow();
    if (k && live) hello(k); else if (k) api.toast(`🎅 ${k > 1 ? "Билеты подтверждены" : "Билет подтверждён"}: ${runs(mine().t.slice(-k)).join(", ")}`, 4000);
    if (back) api.toast(`${k ? `Досталось ${tk(k)}` : why(r)}. ${api.fmt(back)} 💎 вернулись`, 4500);
    api.redraw(); api.refresh(); if (winOn()) draw();
  }
  async function flush() { if (busy) return; busy = true; for (const p of mine().q.slice()) await push(p, false); busy = false; }

  function tick() {
    if (!api || over()) return;
    paint();
    if (api.frozen() || !api.synced() || !api.online()) return;
    const gap = !x ? (fails < 3 ? 20e3 : 3e5) : winOn() ? 25e3 : !open() && !done() ? 45e3 : 6e5;
    if (Date.now() - at > gap) { const q = isObj(api.S().santa) && (api.S().santa.q || []).length; see().then(() => { if (q) flush(); if (!open() && total()) api.poll(); }); return; }
    if (x && open() && !total() && !full() && !auto && api.daily() && api.quiet() && (api.wow() >= 20 || api.S().glitter >= PRICE)) {   // само открывается один раз и ещё раз в последний день; новеньким в первые минуты не мешаем — у них есть полоса
      const m = mine(), d = api.day(), last = x.end - now() < DAY;
      if (!m.d || (last && m.d < d)) { auto = true; m.d = d; api.save(); api.auto(); win(); } else auto = true;
    }
  }

  // ---------- полоса под сценой ----------
  function bar() {
    if (!api || over() || (!x && !total())) return "";
    const T = total(), all = who(people());
    if (done()) return x.i.length ? row("🎁", x.i.length > 1 ? "Твои подарки от Санты" : "Твой подарок от Санты", x.i.length > 1 ? lk(x.i.length) : `«${esc(nm(x.i[0]))}»`, x.i.every((i) => api.has(i)) ? "" : "Открыть") : row("🎅", "Тайный Санта раздал подарки", `${count()} ${pl(count(), "образ нашёл хозяйку", "образа нашли хозяек", "образов нашли хозяек")}`, "");
    if (!open()) return row("🎅", "Санта раздаёт подарки…", T ? `Для тебя — ${lk(T)}` : all, "");
    if (T) return row("🎅", waiting() ? "Подтверждаем билеты…" : `У тебя ${tk(T)}`, `Тайный Санта · ${all}`, left());
    return row("🎅", "Тайный Санта", full() ? `Билеты разобрали, готовим новые образы<br>${all}` : `${lk(max())}, которых нет нигде<br>${all} · ${tk(count())}`, left());
  }
  const row = (i, t, s, e) => `<i>${i}</i><span><b>${t}</b><small>${s}</small></span>${e ? `<em>${e}</em>` : ""}`;
  function paint() {
    const el = document.getElementById("santaBar"); if (!el) return;
    const h = bar(); el.hidden = !h; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; el.classList.toggle("in", total() > 0); }
    const t = document.getElementById("snT"); if (t) t.textContent = left(true);
  }

  // ---------- окна ----------
  const winOn = () => !!document.getElementById("snWin");
  const pic = (i) => api.klava(i);
  function rules() {
    return `<ol class="sn-r"><li>Один билет стоит <b>${PRICE} 💎</b>. <b>Один билет — один образ.</b></li>
      <li>${free() ? "Билетов можно взять <b>сколько угодно</b>, пока они есть." : `Можно взять <b>до ${lim()} билетов</b>.`} Например, 5 билетов — 5 образов.</li>
      <li><b>Образы не повторяются.</b> Каждый один на всю игру: его нет ни в магазине, ни в «Сиянии», и второго такого не будет.</li>
      <li>В мешке ${lk(LIST.length || max())}: <b>${TIERS[0].n} среднего качества, ${TIERS[1].n} высокого и ${TIERS[2].n} максимального</b>. Какой достанется, решает случай. Билетов станет больше — добавим новые образы, тоже без повторов.</li>
      <li>Билеты продаются до <b>конца 31 декабря, 23:59 по Москве</b>.</li>
      <li>Подарки приходят <b>в новогоднюю полночь, с 31 декабря на 1 января, 00:00 по Москве</b>. <b>Каждый билет выигрывает</b>, без подарка никто не останется.</li>
      <li>Все твои образы лягут в <b>гардероб, в раздел «🎅 Санта»</b>. Места хватит на все, сколько бы билетов у тебя ни было.</li>
      ${x && x.goals.length ? `<li><b>❤️ за проданные билеты.</b> Чем больше билетов продано, тем больше ❤️ получит каждая участница: ${x.goals.map((g) => `${tk(g[0])} — <b>${api.fmt(g[1])} ❤️</b>`).join(", ")}. Это подарок <b>за участие, а не за билет</b>: приходит один раз, сколько бы билетов у тебя ни было, и ступени не складываются. Лайки придут вместе с образами и только тем, кто купил билеты.</li>` : ""}
      <li>💎 за билеты не возвращаются. Образ нельзя обменять или передарить.</li></ol>`;
  }
  // номера билетов; идущие подряд — одной записью: №74–№93
  const runs = (l) => { const o = []; for (const n of l) { const q = o[o.length - 1]; if (q && q[1] === n - 1) q[1] = n; else o.push([n, n]); } return l.length > 6 ? o.map(([a, b]) => (a === b ? `№${a}` : b === a + 1 ? `№${a}, №${b}` : `№${a}–№${b}`)) : l.map((n) => `№${n}`); };
  const chips = (l) => `<div class="sn-ts">${runs(l).map((t) => `<span>${t}</span>`).join("")}</div>`;
  function draw() {
    const el = document.getElementById("snBody"); if (!el) return;
    const n = count(), P = people(), T = total(), have = api.S().glitter, more = PRICE - have, h = shown + [n, P, T, waiting(), full(), open(), done(), more > 0, (x ? x.i : []).map((i) => +api.has(i))].join();
    if (el.dataset.k === h) return; el.dataset.k = h;
    const cnt = `<div class="sn-c"><b>Участниц: ${P} · билетов: ${n} из ${max()}</b><div class="sn-b"><i style="width:${Math.min(100, Math.max(n ? 3 : 0, 100 * n / max()))}%"></i></div></div>`;
    // общий подарок (числа — с сервера): чем больше продано билетов, тем больше ❤️ каждой, кто их купил
    const G = x ? x.goals : [], next = G.find((g) => n < g[0]);
    const goal = G.length && !done() ? `<div class="sn-g"><b style="white-space:normal">Подарок каждой участнице за проданные билеты</b>${G.map((g) => `<span class="${n >= g[0] ? "on" : ""}">${n >= g[0] ? "✅" : "🎁"} ${tk(g[0])} — <b>${api.fmt(g[1])} ❤️</b></span>`).join("")}<small>${next ? `До следующего подарка: ${tk(next[0] - n)}` : "Все подарки открыты!"}<br>Один раз за участие, а не за каждый билет</small></div>` : "";
    const time = open() ? `<div class="sn-t">Раздача подарков через <b id="snT">${left(true)}</b></div>` : "";
    const call = `<button class="btn big" data-act="snShare">📲 Позвать подругу</button>`, buy = (t) => (more > 0 ? `<div class="sn-ok">У тебя ${api.fmt(have)} 💎, на билет не хватает <b>${api.fmt(more)} 💎</b></div><button class="btn big gl pulse" data-act="needGl" data-v="${more}">Пополнить алмазы</button>` : `<button class="btn big gl pulse" data-act="snAsk">${t}</button>`);
    let act;
    if (done() && x.i.length) act = `<div class="sn-ok">${x.i.length > 1 ? "Твои образы:" : "Твой образ:"}</div>${x.i.filter((i) => api.has(i)).length > 1 ? `<button class="btn big gl" data-act="wrSanta">👗 Смотреть в гардеробе</button>` : ""}<div class="sn-my">${x.i.map((i) => (api.has(i) ? `<div><b>«${esc(nm(i))}»</b><button class="btn mini" data-act="snWear" data-v="${i}">👗 Надеть</button></div>` : "")).join("")}</div>${x.i.every((i) => api.has(i)) ? "" : `<button class="btn big pulse" data-act="snGift">🎁 Открыть ${x.i.filter((i) => !api.has(i)).length > 1 ? "подарки" : "подарок"}</button>`}`;
    else if (done()) act = `<div class="sn-ok">Все подарки нашли хозяек. Спасибо каждой участнице!</div>`;
    else if (!open()) act = `<div class="sn-ok">Продажа билетов закрыта. Санта раздаёт подарки, это займёт пару минут.</div>`;
    else if (T) act = `<div class="sn-ok">${waiting() ? `Оплачено, ждём ответ бота: ${tk(waiting())}` : `Ты участвуешь! У тебя <b>${tk(T)}</b>:`}</div>${chips(mine().t)}<div class="sn-ok">В ночь раздачи придёт <b>${lk(T)}</b>, все разные.</div>
      ${T >= lim() ? `<div class="sn-ok">Это максимум: больше ${lim()} билетов взять нельзя.</div>` : full() ? `<div class="sn-ok">Билеты разобрали. Скоро добавим новые образы, загляни позже.</div>` : buy("🎟️ Взять ещё билет")}${call}`;
    else if (full()) act = `<div class="sn-ok">Все билеты разобрали! Скоро добавим новые образы, загляни позже.</div>`;
    else act = buy(`🎅 Участвовать за ${PRICE} 💎`);
    el.innerHTML = cnt + goal + time + act + rules();
  }
  function win() {
    shown = String(Date.now());
    api.modal(`<div class="sn-m" id="snWin"><div class="sn-h"><div class="big-t">ТАЙНЫЙ САНТА</div><div class="sub">${lk(LIST.length || max())}, которых больше нигде нет.<br>Один билет — один образ</div></div>
      <div class="sn-3">${TIERS.map((t, k) => `<button class="sn-l ${t.k}" data-act="snLook" data-v="${k}"><div>${pic(SHOW[k])}</div><b>${t.t}</b><small>${lk(t.n)}</small></button>`).join("")}</div>
      <div class="sn-n">Это три образа из ${LIST.length || max()} на твоей Клаве. Нажми, чтобы рассмотреть</div>
      <div id="snBody"></div><button class="btn link" data-act="close">Закрыть</button></div>`, "full");
    draw(); if (api.online() && Date.now() - at > 8000) see();
  }
  function look(k) {
    const t = TIERS[k], i = SHOW[k]; if (!t) return;
    api.modal(`<div class="sn-m"><div class="big-t">${t.t.toUpperCase()}</div><div class="sn-p ${t.k}"><div class="sn-bg">${api.sceneSVG(["luxbg7", "m20sc6", "luxbg8"][k])}</div>${pic(i)}</div>
      <div class="sn-nm">«${esc(nm(i))}»</div><div class="sub">Один из ${t.n} образов этого уровня. Все разные, и каждый существует в одном экземпляре.</div>
      <div class="sn-nav"><button class="btn mini" data-act="snLook" data-v="${(k + 2) % 3}">←</button><button class="btn" data-act="santa">К условиям</button><button class="btn mini" data-act="snLook" data-v="${(k + 1) % 3}">→</button></div></div>`, "full");
  }
  function ask() {
    if (!open() || !can()) return win();
    if (!api.online() || !x) return api.toast("Нет связи с ботом. Попробуй ещё раз");
    qty = Math.max(1, Math.min(qty, can()));
    api.modal(`<div class="sn-m" id="snAskW"><div class="big-t">СКОЛЬКО БИЛЕТОВ?</div><div class="sub">Один билет — один образ. Повторов нет</div><div id="snQ"></div><div id="snPay"></div>
      <div class="sn-ok">Открытка, которую вместе с образом получит другая участница:</div>
      <div class="gf-cards">${CARDS.map((c, i) => `<button class="${i === card ? "on" : ""}" data-act="snCard" data-v="${i}">${c}</button>`).join("")}</div>
      <div class="fine">Подарки придут в новогоднюю полночь, 1 января в 00:00 по Москве. 💎 за билеты не возвращаются.</div><button class="btn link" data-act="santa">Назад к условиям</button></div>`, "full");
    drawAsk();
  }
  const all = () => Math.max(1, Math.min(can(), Math.floor(api.S().glitter / PRICE)));   // на сколько билетов хватает алмазов
  function drawAsk() {
    const q = document.getElementById("snQ"), p = document.getElementById("snPay"); if (!q || !p) return;
    const have = api.S().glitter, cost = qty * PRICE, more = cost - have, c = can();
    q.innerHTML = `<div class="sn-q"><button data-act="snQty" data-v="0" aria-label="Меньше" ${qty <= 1 ? "disabled" : ""}>−</button><div><b>${qty}</b><small>${pl(qty, "билет", "билета", "билетов")}</small></div><button data-act="snQty" data-v="1" aria-label="Больше" ${qty >= c ? "disabled" : ""}>+</button></div>
      <div class="sn-ok">${total() ? `Уже есть ${total()}. ` : ""}${qty >= c ? (c + total() >= lim() ? `Больше ${lim()} билетов взять нельзя` : `Осталось всего ${tk(c)}`) : free() ? `Осталось ${tk(c)}` : `Можно взять до ${tk(c)}`}</div>
      ${c > 10 ? `<div class="sn-qq"><button data-act="snQty" data-v="-10" ${qty <= 1 ? "disabled" : ""}>−10</button><button data-act="snQty" data-v="10" ${qty >= c ? "disabled" : ""}>+10</button><button data-act="snQty" data-v="all" ${all() < 2 ? "disabled" : ""}>На все 💎</button></div>` : ""}`;
    p.innerHTML = `<div class="pv-price">${tk(qty)}: <b>${api.fmt(cost)} 💎</b><br>${more > 0 ? `У тебя ${api.fmt(have)} 💎, не хватает <b>${api.fmt(more)} 💎</b>` : `У тебя ${api.fmt(have)} 💎 → останется <b>${api.fmt(have - cost)} 💎</b>`}</div>
      ${more > 0 ? `<button class="btn big gl" data-act="needGl" data-v="${more}">Пополнить алмазы</button>` : `<button class="btn big gl" id="snBtn" data-act="snJoin">🎅 Взять ${tk(qty)} за ${api.fmt(cost)} 💎</button>`}`;
  }
  async function join() {
    if (busy || !open() || !can() || !document.getElementById("snAskW")) return; busy = true;
    const k = qty, b = document.getElementById("snBtn"); if (b) { b.disabled = true; b.textContent = "Записываю…"; }
    const back = (m) => { busy = false; api.toast(m, 3500); drawAsk(); };
    let r = null; try { r = await srv({ op: "see" }); } catch (e) { }
    if (!take(r)) return back("Нет ответа от бота. Алмазы не списались");
    if (!open() || !can()) { busy = false; return win(); }
    if (k > can()) { qty = can(); return back(`Осталось всего ${tk(can())}`); }   // пока выбирала, билеты разбирали
    if (!api.spend(PRICE * k)) { busy = false; return; }   // не хватило — открылся магазин
    const p = { u: uid(), k, p: PRICE * k, m: card, t: Date.now() }; mine().q.push(p); qty = 1; api.saveNow(); api.redraw(); api.askWrite();   // сначала записали, что оплачено, потом сообщаем боту
    await push(p, true); busy = false; if (waiting()) win();
  }
  function hello(k) {
    api.sfx("tada"); api.confetti(80); api.haptic("success"); const T = total(), l = mine().t.slice(-k);
    api.modal(`<div class="sn-m"><div class="big-t">ТЫ В ИГРЕ!</div>${k > 1 ? `<div class="sub">Твои новые билеты</div>${chips(l)}` : `<div class="sub">Твой билет</div><div class="sn-no">№${l[0]}</div>`}
      <div class="sub">${T > k ? `Всего у тебя <b>${tk(T)}</b>. ` : ""}Тайный Санта принесёт тебе <b>${lk(T)}</b>. Подарки придут в новогоднюю полночь, 1 января в 00:00 по Москве.</div>
      <button class="btn big pulse" data-act="snShare">📲 Позвать подругу</button>${can() ? `<button class="btn big gl" data-act="snAsk">🎟️ Взять ещё билет</button>` : ""}<button class="btn link" data-act="close">Отлично</button></div>`);
  }
  const share = () => api.share("🎅 Я в «Тайном Санте» у Клавы! Один билет — один наряд, которого больше нигде нет. Все разные, без повторов. Подарки — в новогоднюю полночь, успей взять билет");

  // подарок из рук Санты: подпись для окна «Тебе подарок!» (gifts.js)
  const tierOf = (i) => TIERS[tier(i)] || TIERS[0];
  const label = (i) => (is(i) ? `Эксклюзив · ${tierOf(i).t.toLowerCase()} уровень · один на всю игру` : "");
  const ribbon = (w) => (w && is(w.dress) && rec(w.dress) ? `<div class="sn-ex">❄️ Эксклюзив «${esc(nm(w.dress))}», один на всю игру</div>` : "");   // в окне игрока из топа
  function act(a, v) {
    switch (a) {
      case "santa": win(); break;
      case "snLook": look(num(v, 2)); break;
      case "snAsk": ask(); break;
      case "snCard": card = num(v, CARDS.length - 1); document.querySelectorAll(".sn-m .gf-cards button").forEach((b, i) => b.classList.toggle("on", i === card)); break;
      case "snQty": qty = v === "all" ? all() : Math.max(1, Math.min(can(), qty + (v === "0" || v === 0 ? -1 : Math.max(-10, Math.min(10, Math.trunc(+v) || 0))))); api.haptic("light"); drawAsk(); break;
      case "snJoin": join(); break;
      case "snShare": share(); break;
      case "snWear": api.wear(v); break;
      case "snGift": api.closeModal(); api.openGift(); break;
      default: return false;
    }
    return true;
  }
  // сколько моих подарков ещё не открыто; всё забрано — «Тайного Санты» на экране больше нет (1.01.2027). Образы и раздел «🎅 Санта» в гардеробе остаются
  const todo = () => (api && x && done() && !over() ? x.i.filter((i) => !api.has(i)).length : 0);
  window.KlavaSanta = { todo, init: (o) => { api = o; }, fix, merge, tick, act, bar, paint, label, ribbon, is, CARDS, SHOW, count: total, prog: (s) => (isObj(s) && s.y === Y ? nums(s.t).length : 0) };
})();

// auction.js — «Аукцион» (30.12.2026): образы автора, каждый в одном экземпляре на всю игру. Кто первый купил, тот и хозяйка: второй раз образ купить нельзя.
// Цена твёрдая, в 💎 или ❤️ (auction-looks.js). Списывает её игра, а кому достался образ, решает бот (/auction в worker.js): одна строка на образ.
// Оплатила, а образ успели купить раньше — всё возвращается. Ответ потерялся — игра спросит ещё раз тем же номером, второй раз не спишет.
// Подарить образ (с 31.12.2026): платит дарящая, дальше — обычный подарок (gifts.js). Умеет ли это бот, он говорит сам (g в ответе); без этого кнопки нет.
// S.auc = { q — оплаченные покупки, о которых бот ещё не ответил: { u — номер, i — образ, p — сколько списано, c — чем: gl или h, t }, x — номера покупок, с которыми всё решено, m — мои образы }
(function () {
  "use strict";
  const LIST = ((window.AUCTION_LOOKS || {}).list || []).map((e, n) => ({ i: "xa" + String(n + 1).padStart(3, "0"), n: e.n, p: e.p, c: e.c, k: String(n + 1).padStart(2, "0"), w: e.w || 1, a: [(e.crown || e.head) && "корона", "туфли", "сумка", e.lay && e.lay.n && "украшение", e.lay && e.lay.e && "серьги", e.bg && "свой фон"].filter(Boolean) })), BY = Object.fromEntries(LIST.map((e) => [e.i, e]));
  const UID = /^[0-9a-z]{16}$/, is = (i) => /^xa\d{3}$/.test(String(i));
  let api = null, x = null, at = 0, fails = 0, busy = false;
  const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o), num = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pl = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  const rec = (i) => (window.KlavaGlow && KlavaGlow.byId(i)) || null, nm = (i) => (BY[i] || {}).n || "Образ", lk = (n) => `${n} ${pl(n, "образ", "образа", "образов")}`, n1 = (n) => pl(n, "Остался", "Осталось", "Осталось");
  const cur = (c) => (c === "h" ? "❤️" : "💎"), money = (p, c) => `${api.fmt(p)} ${cur(c)}`, have = (c) => (c === "h" ? api.S().likes : api.S().glitter);

  // ---------- сохранение ----------
  const pend = (p) => isObj(p) && UID.test(p.u) && is(p.i);
  function fix(s) {
    if (!isObj(s)) return undefined;
    const done = [...new Set((Array.isArray(s.x) ? s.x : []).filter((u) => UID.test(u)))].slice(-40);
    return Object.assign({}, s, { q: (Array.isArray(s.q) ? s.q : []).filter((p) => pend(p) && !done.includes(p.u)).slice(-12).map((p) => ({ u: p.u, i: p.i, p: num(p.p, 1e7), c: p.c === "h" ? "h" : "gl", t: num(p.t, 1e14) })),
      x: done, m: [...new Set((Array.isArray(s.m) ? s.m : []).filter(is))].slice(0, 500) });
  }
  // из проигравшей копии добираем неотвеченные покупки. Списаны они были с её счёта, а не с нашего, поэтому p = 0: откажет бот — возвращать нечего
  function merge(d, s) {
    if (!isObj(s.auc)) return;
    if (!isObj(d.auc)) { d.auc = fix(Object.assign({}, s.auc, { q: (Array.isArray(s.auc.q) ? s.auc.q : []).map((p) => (isObj(p) ? Object.assign({}, p, { p: 0 }) : p)) })); return; }
    const a = d.auc, b = s.auc, own = new Set((a.q || []).map((p) => p.u));
    a.x = [...new Set([].concat(b.x || [], a.x || []))].slice(-40); a.q = (a.q || []).concat((b.q || []).filter((p) => pend(p) && !own.has(p.u)).map((p) => Object.assign({}, p, { p: 0 }))); a.m = [].concat(a.m || [], b.m || []); d.auc = fix(a);
  }
  const mine = () => { const S = api.S(); if (!isObj(S.auc)) S.auc = { q: [], x: [], m: [] }; return (S.auc = fix(S.auc)); };
  const my = () => { const s = api.S().auc; return isObj(s) ? s : { q: [], x: [], m: [] }; };
  const uid = () => { let o = ""; const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; }); for (const v of a) o += "0123456789abcdefghijklmnopqrstuvwxyz"[v % 36]; return o; };
  // образ, его корона и фон — в гардероб; уже есть — ничего не меняет
  function give(i) {
    const S = api.S(), r = rec(i); if (!r) return false; let add = false;
    for (const id of [i].concat(r.parts || [])) if (!S.items.includes(id)) { S.items.push(id); add = true; }
    if (r.bg && !S.ownedScenes.includes(r.bg)) { S.ownedScenes.push(r.bg); add = true; }
    return add;
  }
  // автор вернула образ на продажу (/auction вернуть N): у прежней хозяйки он исчезает вместе с короной и фоном. Остальное не трогаем
  function drop(i) {
    const S = api.S(), r = rec(i), M = isObj(S.auc) ? S.auc : null; let n = 0;
    const out = (l, id) => { const k = Array.isArray(l) ? l.indexOf(id) : -1; if (k >= 0) { l.splice(k, 1); n++; } };
    for (const id of [i].concat(((r && r.parts) || []).filter((q) => /^xh\d{3}$/.test(q)))) { out(S.items, id); if (isObj(S.wear)) for (const s in S.wear) if (S.wear[s] === id) { delete S.wear[s]; n++; } }
    if (r && r.bg) { out(S.ownedScenes, r.bg); if (S.scene === r.bg) { S.scene = "room"; n++; api.scene(); } }
    if (M) out(M.m, i);
    return n;
  }

  // ---------- бот ----------
  const srv = (o) => api.srv("/auction", Object.assign({ v: 1 }, o));
  const waits = (i) => (my().q || []).some((p) => p.i === i), owned = (i) => (my().m || []).includes(i), sold = (i) => !!(x && x.s[i] != null), lots = () => (x ? LIST.slice(0, x.n) : LIST), left = () => lots().filter((e) => !sold(e.i)).length;   // бот ещё не знает новых лотов (r.n) — в витрине их нет
  async function see() {
    at = Date.now(); let r = null; try { r = await srv({ op: "see" }); } catch (e) { }
    if (!take(r)) { fails++; return false; }
    fails = 0; api.refresh(); draw(); return true;
  }
  function take(r) {
    if (!isObj(r) || !Array.isArray(r.s)) return false;
    x = { n: num(r.n, 999) || 21, g: r.g === 1, s: Object.fromEntries(r.s.filter((q) => Array.isArray(q) && is(q[0])).map((q) => [q[0], String(q[1] || "")])) };
    if (Array.isArray(r.my) && r.my.length) {   // мои образы помнит бот: на новом телефоне или после сбоя они вернутся сами
      const m = mine(), l = r.my.filter((i) => is(i) && BY[i]), more = l.filter((i) => !m.m.includes(i)), back = l.filter(give);
      if (more.length) m.m = m.m.concat(more); if (more.length || back.length) { api.save(); if (back.length && !busy) { api.saveNow(); api.redraw(); api.toast(`🔨 ${back.length > 1 ? "Твои образы с аукциона" : `«${nm(back[0])}»`} в гардеробе`, 3500); } }
    }
    if (Array.isArray(r.off)) { const l = r.off.filter((i) => is(i) && BY[i] && !(Array.isArray(r.my) && r.my.includes(i)) && drop(i)); if (l.length) { api.saveNow(); api.redraw(); api.toast(`«${nm(l[0])}» вернулся на аукцион`, 4000); } }
    return true;
  }
  async function push(p, live) {
    let r = null; try { r = await srv({ op: "buy", u: p.u, i: p.i }); } catch (e) { }
    if (!isObj(r) || (!r.ok && !r.sold)) { if (live) api.toast("Образ оплачен. Он придёт сам, как только появится связь", 4500); return; }
    const M = mine(), k = M.q.findIndex((y) => y.u === p.u); if (k < 0) return;
    M.q.splice(k, 1); M.x = M.x.concat(p.u).slice(-40);
    if (r.ok) { give(p.i); if (!M.m.includes(p.i)) M.m.push(p.i); }
    else if (p.p) { if (p.c === "h") api.S().likes += p.p; else api.S().glitter += p.p; }   // успели купить раньше — всё назад
    api.saveNow(); take(r); api.redraw(); api.refresh();
    if (r.ok) { if (live) hello(p.i); else api.toast(`🔨 «${nm(p.i)}» теперь твой! Он в гардеробе`, 4500); }
    else { if (live) win(); api.toast(`«${nm(p.i)}» успели купить раньше.${p.p ? ` ${money(p.p, p.c)} вернулись` : ""}`, 5000); }
    draw();
  }
  async function flush() { if (busy) return; busy = true; for (const p of mine().q.slice()) await push(p, false); busy = false; }
  function tick() {
    if (!api || !LIST.length) return;
    paint();
    if (api.frozen() || !api.synced() || !api.online()) return;
    const q = (my().q || []).length, gap = !x ? (fails < 3 ? 20e3 : 3e5) : winOn() ? 20e3 : q ? 45e3 : 6e5;
    if (Date.now() - at > gap && !busy) see().then(() => { if (q) flush(); });
  }

  // ---------- полоса под сценой ----------
  function bar() {
    if (!api || !x || !LIST.length || !left()) return "";
    const n = left();
    return `<i>🔨</i><span><b>Аукцион</b><small>${lk(n)}, каждый один на всю игру</small></span><em>Смотреть</em>`;
  }
  function paint() {
    const el = document.getElementById("aucBar"); if (!el) return;
    const h = bar(); el.hidden = !h; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
    const w = el.parentElement, s = document.getElementById("santaBar"); if (w && w.classList.contains("bars")) w.classList.toggle("two", !!h && !!s && !s.hidden);
  }

  // ---------- картинки ----------
  // Наряд, корона и фон весят до полумегабайта. Пока они не пришли, показываем готовую карточку образа: без наряда Клава стояла бы раздетой
  const got = new Set(), raw = (i) => ((window.AUCTION_LOOKS || {}).list || [])[+String(i).slice(2) - 1] || {};
  const files = (i) => { const l = raw(i); return l.lay ? [`s20/${l.lay.s}.webp`].concat(l.crown ? [`k24-${l.crown[0]}.webp`] : [], l.bg ? [l.bg] : []) : []; };
  const one = (u) => new Promise((ok) => { const m = new Image(), f = () => { got.add(u); ok(true); }; m.onload = () => (m.decode ? m.decode().then(f, f) : f()); m.onerror = () => ok(false); m.src = u; });
  const here = (i) => files(i).every((u) => got.has(u));
  const load = (i, ms) => (here(i) ? Promise.resolve(true) : Promise.race([Promise.all(files(i).filter((u) => !got.has(u)).map(one)).then((r) => r.every(Boolean)), new Promise((ok) => setTimeout(() => ok(false), ms))]));
  const cover = (e) => { const f = "position:absolute;left:0;top:0;width:100%;height:100%;"; return `<img src="auc/a${e.k}.webp" alt="" style="${f}object-fit:cover;filter:blur(14px) brightness(.8);transform:scale(1.15)"><img src="auc/a${e.k}.webp" alt="" style="${f}object-fit:contain"><small style="position:absolute;left:50%;bottom:10px;transform:translateX(-50%);white-space:nowrap;padding:6px 12px;border-radius:999px;background:rgba(42,30,44,.86);color:#fff;font-weight:700;font-size:12.5px;line-height:1.1">Примеряю на твою Клаву…</small>`; };

  // ---------- подарки ----------
  const GF = () => (window.KlavaGifts && KlavaGifts.lotMenu ? KlavaGifts : null), gifts = () => !!(api && x && x.g && GF() && GF().ready() && left());
  const giftTo = () => { const t = gifts() ? GF().mode() : null; return t && !t.w ? t : null; };
  // образ, который подарили: он уже мой — вместе с короной и фоном (game.js, applyGift)
  const got_ = (i) => { if (!BY[i]) return; give(i); const m = mine(); if (!m.m.includes(i)) m.m.push(i); };
  const lot = (i) => (BY[i] ? { p: BY[i].p, c: BY[i].c === "h" ? "h" : "gl", n: BY[i].n, free: !!x && !sold(i) && !waits(i), on: gifts() } : null);

  // ---------- окна ----------
  const winOn = () => !!document.getElementById("auWin");
  const tag = (e) => (owned(e.i) ? `<em class="me">Твой</em>` : waits(e.i) ? `<em class="wt">Ждём бота</em>` : sold(e.i) ? `<em class="no">Продано</em>` : e.w > 1 ? `<em class="nw">✨ Новый</em>` : `<em>1 экземпляр</em>`);
  function card(e, n) {
    const s = sold(e.i), who = s && !owned(e.i) ? `<small>Хозяйка: ${esc(x.s[e.i] || "секрет")}</small>` : `<small class="${e.c}">${money(e.p, e.c)}</small>`;
    return `<button class="au-c${s && !owned(e.i) ? " off" : ""}${e.p >= 10000 && e.c === "gl" ? " vip" : ""}" data-act="auLook" data-v="${e.i}"><span class="au-i"><i style="position:absolute;left:0;right:0;top:46%;font-style:normal;font-weight:700;font-size:12.5px;color:#8A6B8F">Загружаю…</i><img src="auc/a${e.k}.webp" alt="" style="position:relative"${n < 4 ? "" : ` loading="lazy"`} decoding="async" onerror="this.onerror=null;this.src+='?r=1'">${tag(e)}</span><b>${esc(e.n)}</b>${who}</button>`;
  }
  // сначала новые лоты, потом остальные непроданные, в конце проданные
  const order = () => { const f = lots().filter((e) => !sold(e.i)); return f.filter((e) => e.w > 1).concat(f.filter((e) => e.w < 2), lots().filter((e) => sold(e.i))); };
  function draw() {
    const el = document.getElementById("auBody"); if (!el || !x) return;
    const l = order(), h = `<div class="au-m">У тебя ${api.fmt(api.S().glitter)} 💎 и ${api.fmt(api.S().likes)} ❤️</div><div class="au-g">${l.map(card).join("")}</div>
      <ol class="sn-r"><li>Каждый образ существует <b>в одном экземпляре на всю игру</b>. Кто первый купил, тот и хозяйка. Второй раз его не купить никому.</li>
      <li>В образ входит всё, что на картинке: наряд, обувь, сумка, украшения и свой фон. Обувь, сумку и украшения можно менять на свои.</li>
      <li>Имя хозяйки видят все. Скрылась из топа — вместо имени будет «секрет».</li><li>Купленный образ лежит в гардеробе, в разделе «Аукцион». Он остаётся навсегда.</li><li>💎 и ❤️ за образ не возвращаются. Купленный себе образ передарить или обменять нельзя.</li>${x.g ? "<li>Образ можно сразу купить в подарок: подруге по ссылке или игроку из топа. Хозяйкой станет та, кто откроет подарок.</li>" : ""}</ol>`;
    if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
  }
  function win() {
    api.modal(`<div class="sn-m" id="auWin"><div class="au-h"><div class="big-t">🔨 АУКЦИОН</div><div class="sub">${giftTo() ? `🎁 Выбираешь подарок${giftTo().k ? `. Кому: <b>${esc(giftTo().n)}</b>` : " подруге"}` : "Каждый образ — один на всю игру.<br>Купи себе или подари"}</div></div>
      <div id="auBody"><div class="sn-ok">${api.online() ? "Загружаю…" : "Нет связи с ботом. Открой игру через бота"}</div></div><button class="btn link" data-act="close">Закрыть</button></div>`, "full");
    draw(); if (api.online() && Date.now() - at > 5000) see().then((ok) => { const el = document.getElementById("auBody"); if (!ok && el && !x) el.innerHTML = `<div class="sn-ok">Бот не отвечает. Загляни чуть позже</div>`; });
  }
  function look(i) {
    const e = BY[i]; if (!e) return; if (!x) return win();
    const l = order().filter((q) => sold(q.i) === sold(i)), k = l.indexOf(e), go = (d) => l[(k + d + l.length) % l.length].i, r = rec(i), more = e.p - have(e.c), s = sold(i);
    const act = owned(i) ? `<div class="sn-ok">Этот образ твой, такого больше ни у кого нет</div><button class="btn big gl" data-act="auWear" data-v="${i}">Надеть</button>`
      : waits(i) ? `<div class="sn-ok">Образ оплачен. Ждём ответ бота, это займёт минуту</div>`
      : s ? `<div class="sn-ok">Образ продан. Его хозяйка — <b>${esc(x.s[i] || "секрет")}</b></div>`
      : giftTo() ? `<button class="btn big gl pulse" data-act="gfLot" data-v="${i}">🎁 Подарить за ${money(e.p, e.c)}</button><div class="fine">Кому: ${giftTo().k ? esc(giftTo().n) : "подруге по ссылке"}</div>`
      : more > 0 ? `<div class="sn-ok">У тебя ${money(have(e.c), e.c)}, не хватает <b>${money(more, e.c)}</b></div>${e.c === "h" ? `<div class="fine">❤️ зарабатываются в «Играх», в «Цветочном» и в «Салоне Клавы»</div>` : `<button class="btn big gl pulse" data-act="needGl" data-v="${more}">Пополнить алмазы</button>`}`
      : `<button class="btn big gl pulse" data-act="auAsk" data-v="${i}">Купить себе за ${money(e.p, e.c)}</button>${gifts() ? `<button class="btn big tl-gift" data-act="gfLot" data-v="${i}">🎁 Подарить</button>` : ""}`;
    const stage = () => `<div class="sn-bg">${r && r.bg ? api.sceneSVG(r.bg) : ""}</div>${api.klava(i)}`, wait = !here(i);
    api.modal(`<div class="sn-m" id="auLookW" data-i="${i}"><div class="sn-p au-p">${wait ? cover(e) : stage()}</div>
      <div class="sn-nm">«${esc(e.n)}»</div><div class="au-pr">${money(e.p, e.c)}</div><div class="sub">Один на всю игру. ${e.a.length ? `В образе: ${["наряд"].concat(e.a).join(", ")}.` : ""}</div>${act}
      <div class="sn-nav"><button class="btn mini" data-act="auLook" data-v="${go(-1)}" aria-label="Предыдущий">←</button><button class="btn" data-act="auc">Все образы</button><button class="btn mini" data-act="auLook" data-v="${go(1)}" aria-label="Следующий">→</button></div></div>`, "full");
    if (wait) load(i, 60e3).then((ok) => { const el = document.querySelector(`#auLookW[data-i="${i}"] .au-p`); if (!el) return; if (ok) el.innerHTML = stage(); else { const t = el.querySelector("small"); if (t) t.remove(); } });   // не загрузилось — остаётся карточка
  }
  function ask(i) {
    const e = BY[i]; if (!e) return; if (!api.online() || !x) return api.toast("Нет связи с ботом. Попробуй ещё раз"); if (sold(i) || waits(i) || have(e.c) < e.p) return look(i);
    load(i, 60e3);   // к покупке картинки уже будут на месте
    api.modal(`<div class="sn-m" id="auAskW"><div class="big-t">ПОКУПАЕМ?</div><div class="au-one"><img src="auc/a${e.k}.webp" alt=""></div><div class="sn-nm">«${esc(e.n)}»</div>
      <div class="pv-price">Цена: <b>${money(e.p, e.c)}</b><br>У тебя ${money(have(e.c), e.c)} → останется <b>${money(have(e.c) - e.p, e.c)}</b></div>
      <button class="btn big gl" id="auBtn" data-act="auBuy" data-v="${i}">🔨 Купить за ${money(e.p, e.c)}</button><div class="fine">Образ один на всю игру и останется у тебя навсегда. Покупка окончательная: ${cur(e.c)} не возвращаются.</div>
      <button class="btn link" data-act="auLook" data-v="${i}">Назад</button></div>`);
  }
  async function buy(i) {
    const e = BY[i]; if (!e || busy || !document.getElementById("auAskW")) return; busy = true;
    const b = document.getElementById("auBtn"), stop = (m) => { busy = false; api.toast(m, 4000); look(i); }; if (b) { b.disabled = true; b.textContent = "Оформляю…"; }
    let r = null; try { r = await srv({ op: "see" }); } catch (er) { }
    if (!take(r)) return stop("Нет ответа от бота. Ничего не списалось");
    if (sold(i)) return stop(owned(i) ? "Этот образ уже твой" : "Этот образ только что купили. Ничего не списалось");
    if (!(e.c === "h" ? api.spendLikes(e.p) : api.spend(e.p))) { busy = false; return; }   // не хватило — открылся магазин
    const p = { u: uid(), i, p: e.p, c: e.c, t: Date.now() }; mine().q.push(p); api.saveNow(); api.redraw();   // сначала записали, что оплачено, потом сообщаем боту
    await push(p, true); busy = false; if (waits(i)) look(i);
  }
  function hello(i) {
    api.sfx("tada"); api.confetti(90); api.haptic("success");
    api.modal(`<div class="sn-m"><div class="big-t">ОБРАЗ ТВОЙ!</div><div class="au-one"><img src="auc/a${BY[i].k}.webp" alt=""></div><div class="sn-nm">«${esc(nm(i))}»</div><div class="sub">Такой один на всю игру, и он твой навсегда. Лежит в гардеробе, в разделе «Аукцион».</div>
      <button class="btn big gl pulse" data-act="auWear" data-v="${i}">Надеть</button><button class="btn big" data-act="auShare" data-v="${i}">📲 Показать подруге</button><button class="btn link" data-act="auc">К аукциону</button></div>`);
  }
  async function wear(i) {   // сначала картинки, потом надеваем. Закрыла окно, пока ждали, — не надеваем
    const b = document.querySelector('#modal [data-act="auWear"]');
    if (!here(i)) { if (b) { b.disabled = true; b.textContent = "Надеваю…"; } await load(i, 15e3); if (b && !document.contains(b)) return; }
    api.wear(i);
  }
  const share = (i) => api.share(owned(i) ? `🔨 Я купила у Клавы «${nm(i)}» — такой образ один на всю игру! Загляни на аукцион, выбери себе свой` : "🔨 У Клавы аукцион: каждый образ — один на всю игру. Загляни, пока твой не купили");
  // раздел «🔨 Аукцион» в гардеробе (game.js): есть у хозяек и у всех, пока не всё раскуплено. n — сколько образов уже в гардеробе
  const shelfOn = () => !!api && !!LIST.length && (!!(my().m || []).length || !x || left() > 0);
  const shelf = (n) => { const l = x ? left() : 0; return n && x && !l ? "" : `<div class="wr-empty au-w">${n ? "" : `<b>Здесь будут твои образы с аукциона</b><small>Каждый один на всю игру: кто первый купил, тот и хозяйка</small>`}<div class="wr-empty-b"><button class="btn mini gl" data-act="auc">🔨 Открыть аукцион</button></div>${l ? `<small>${n1(l)} ${lk(l)}</small>` : ""}</div>`; };
  const ribbon = (w) => w && /^xg\d{3}$/.test(w.dress) && rec(w.dress) ? `<div class="sn-ex au">👑 «${esc(rec(w.dress).name)}»: подарок Клавы самым красивым, один на всю игру</div>` : (w && is(w.dress) && rec(w.dress) ? `<div class="sn-ex au">🔨 «${esc(nm(w.dress))}» с аукциона, один на всю игру</div>` : "");   // в окне игрока из топа
  function act(a, v) {
    switch (a) {
      case "auc": win(); break;
      case "auLook": look(v); break;
      case "auAsk": ask(v); break;
      case "auBuy": buy(v); break;
      case "auWear": wear(v); break;
      case "auShare": share(v); break;
      default: return false;
    }
    return true;
  }
  window.KlavaAuction = { left: () => (api && x && LIST.length ? left() : 0), lot, gifts, got: got_, again: () => { at = 0; if (api && api.online()) see(); }, init: (o) => { api = o; }, fix, merge, tick, act, bar, paint, ribbon, is, LIST, shelf, shelfOn, prog: (s) => (isObj(s) && Array.isArray(s.m) ? s.m.length : 0) };
})();

// gifts.js — подарки (с 26.12.2026)
// 1) Подарить вещь «Сияния» за 💎: игроку из топа или подруге по ссылке g_<код> (достаётся той, кто откроет первой).
// 2) «Хочу в подарок»: ссылка w_<код>, по ней вещь или алмазы дарят за звёзды Telegram — платит тот, кто открыл ссылку.
// Кому что подарено, помнит бот (/present). Игра получает подписанный подарок и засчитывает его номер один раз (S.claimed, «i:<номер>»).
// S.pres = { q — оплаченные 💎 подарки, о которых бот ещё не ответил: u — номер, i — вещь, p — сколько списано, m — открытка, k и n — кому;
//            x — номера, с которыми всё решено (чтобы старая копия сохранения не отправила подарок ещё раз); n — сколько подарила, g — сколько получила }
(function () {
  "use strict";
  const CARDS = ["С Новым годом! 🎄", "Ты самая красивая ✨", "Просто так 💖", "С днём рождения! 🎂", "Спасибо, что ты есть 🤍", "Носи на здоровье 💃"];   // порядок не менять: бот знает открытку по номеру
  const UID = /^[0-9a-z]{10,24}$/, KEY = /^[0-9a-f]{12}$/, CODE = /^[0-9a-z]{10}$/;
  let api = null, on = false, askAt = 0, tried = 0, again = false, busy = false;
  let to = null;                    // кому выбираем: { k, n, look } — игрок из топа, { link: 1 } — подруга по ссылке, { w: 1 } — подарок себе
  let ask = null, wish = null;      // окно «подарить» { i, m } и окно «мечта» { c, x, m }
  let box = [], wait = [], auto = false, thanked = {};
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x), num = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n || 0).toLocaleString("ru-RU"), rec = (i) => (window.KlavaGlow && KlavaGlow.byId(i)) || null, nm = (i) => { const r = rec(i); return r ? r.name : "Подарок"; };
  const defCard = () => { const d = new Date(Date.now()), m = d.getMonth(), n = d.getDate(); return (m === 11 && n >= 20) || (m === 0 && n <= 14) ? 0 : 2; };

  // ---------- сохранение ----------
  const pend = (p) => isObj(p) && UID.test(p.u) && typeof p.i === "string" && p.i.length < 40;
  function fix(x) {   // вернуть проверенное поле S.pres
    if (!isObj(x)) return undefined;
    const done = (Array.isArray(x.x) ? x.x : []).filter((u) => UID.test(u)).slice(-60);
    const q = (Array.isArray(x.q) ? x.q : []).filter((p) => pend(p) && !done.includes(p.u)).slice(-20).map((p) => Object.assign({ u: p.u, i: p.i, p: num(p.p, 5000), m: num(p.m, CARDS.length - 1), t: num(p.t, 1e14) }, typeof p.k === "string" && KEY.test(p.k) ? { k: p.k, n: String(p.n || "").slice(0, 40) } : {}));
    return { q, x: done, n: num(x.n, 1e6), g: num(x.g, 1e6) };
  }
  // из проигравшей копии добираем неотправленные подарки: 💎 за них списаны, а номер у бота один — второго подарка не будет
  function merge(d, s) {
    if (!isObj(s.pres)) return;
    if (!isObj(d.pres)) d.pres = { q: [], x: [], n: 0, g: 0 };
    d.pres.x = [...new Set([].concat(s.pres.x || [], d.pres.x || []))].slice(-60);
    const have = new Set((d.pres.q || []).map((p) => p.u)); d.pres.q = (d.pres.q || []).concat((s.pres.q || []).filter((p) => pend(p) && !have.has(p.u)));
    d.pres.n = Math.max(num(d.pres.n, 1e6), num(s.pres.n, 1e6)); d.pres.g = Math.max(num(d.pres.g, 1e6), num(s.pres.g, 1e6)); d.pres = fix(d.pres);
  }
  const SAN = () => window.KlavaSanta, isSn = (b) => !!SAN() && SAN().is(b.i);   // подарок «Тайного Санты» (santa.js): своя открытка и подпись
  // подарок от самой Клавы (31.12.2026, xg001…): приходит от бота трём самым красивым в «Сиянии», у каждой свои слова
  const isKg = (b) => /^xg\d{3}$/.test(String(b && b.i));
  const KG = { xg001: "С наступающим, TRICKSTER! 🎄 Ты сияешь ярче всех, и бриллианты в эту ночь твои. Спасибо, что ты со мной. Твоя Клава 💖", xg002: "С наступающим, Maria! 🎄 Рубин для королевы: я выбрала его специально для тебя. Спасибо, что ты рядом. Твоя Клава 💖", xg003: "С наступающим, V! 🎄 Ты сияешь, как хрусталь под ёлкой, глаз не отвести. Спасибо, что ты со мной. Твоя Клава 💖" }; const kgSay = (i) => (KG[i] || "С Новым годом! Твоя Клава 💖").replace("С наступающим,", Date.now() >= Date.UTC(2026, 11, 31, 21) ? "С Новым годом," : "С наступающим,");
  const mine = () => { const S = api.S(); S.pres = fix(S.pres) || { q: [], x: [], n: 0, g: 0 }; return S.pres; };
  const uid = () => { let o = ""; const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; }); for (const x of a) o += "0123456789abcdefghijklmnopqrstuvwxyz"[x % 36]; return o; };

  // ---------- бот ----------
  const srv = (o) => api.srv("/present", o);
  const why = (x) => (x.has ? "У неё это уже есть. Выбери другую вещь" : x.lim ? "На сегодня хватит: 20 подарков в день" : x.gone ? "Этого игрока уже нет в топе" : x.me ? "Это твоя Клава. Подари кому-нибудь другому" : x.no ? "Подарок не отправился" : "");
  const good = (b) => isObj(b) && Number.isSafeInteger(b.id) && typeof b.t === "string" && (b.i === "gl" || !!rec(b.i));
  async function list() {
    const x = await srv({ op: "list" });
    if (!x || x.on !== 1) return;
    on = true; wait = (Array.isArray(x.wait) ? x.wait : []).filter((w) => isObj(w) && CODE.test(w.c) && rec(w.i));
    const all = (Array.isArray(x.box) ? x.box : []).filter(good), old = all.filter((b) => api.claimed(b.id));
    if (old.length) got(old.map((b) => b.id));   // вещь уже в игре, а подтверждение потерялось
    box = all.filter((b) => !api.claimed(b.id)); api.refresh();
  }
  const got = (ids) => srv({ op: "got", ids }).catch(() => { });
  // оплаченный подарок → боту. Ответил — всё решено; отказал — 💎 возвращаются; связи нет — останется в очереди до следующего раза
  async function push(p, live) {
    let x = null;
    try { x = await srv(Object.assign({ op: "send", u: p.u, i: p.i, m: p.m }, p.k ? { k: p.k } : {})); } catch (e) { }
    if (!x || (!x.ok && !why(x))) { if (live) { api.closeModal(); api.toast("Подарок оплачен. Отправится сам, как только появится связь", 4500); } return; }
    const P = mine(), i = P.q.findIndex((y) => y.u === p.u); if (i < 0) return;
    P.q.splice(i, 1); P.x = P.x.concat(p.u).slice(-60);
    if (x.ok) {
      P.n++; api.saveNow(); if (x.c && !wait.some((w) => w.c === x.c)) wait.unshift({ c: x.c, i: p.i });
      if (live) sent(p, x.c); else api.toast(x.c ? `Подарок «${nm(p.i)}» готов: «Бонусы» → «Подарки»` : `Подарок доставлен 🎁 Кому: ${p.n || "подруга"}`, 4000);
    } else {
      api.S().glitter += p.p; api.saveNow(); if (live) api.closeModal(); api.toast(`${why(x)}. ${p.p} 💎 вернулись`, 4500);
    }
    api.redraw();
  }
  async function flush() { for (const p of mine().q.slice()) await push(p, false); }

  function tick() {
    if (!api || api.frozen() || !api.synced() || !api.online()) return;
    if (!askAt || (again && Date.now() - askAt > 60000)) {
      askAt = Date.now(); again = false;
      list().then(flush).catch(() => { if (tried++ < 2) setTimeout(() => { askAt = 0; }, 90000); });
      return;
    }
    if (box.length && !auto && api.daily() && api.quiet()) { auto = true; api.auto(); openBox(); }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && api) again = true; });   // вернулись в игру — вдруг подарили

  // ---------- рисунки ----------
  const BOX = `<svg viewBox="0 0 220 200" aria-hidden="true"><g stroke="#2E2530" stroke-width="6" stroke-linejoin="round"><path d="M34 100H186V180Q186 190 176 190H44Q34 190 34 180Z" fill="#FF5FA2"/><path d="M95 100H125V190H95Z" fill="#FFD34D"/><rect x="20" y="68" width="180" height="36" rx="10" fill="#FF8CC4"/><path d="M95 68H125V104H95Z" fill="#FFE07A"/><path d="M110 66C70 74 40 56 50 32C60 10 100 26 110 66Z" fill="#FFD34D"/><path d="M110 66C150 74 180 56 170 32C160 10 120 26 110 66Z" fill="#FFD34D"/><circle cx="110" cy="62" r="13" fill="#FFE07A"/></g><g fill="#fff"><path d="M52 116q10-5 20 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/><path d="M14 40l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM206 24l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g></svg>`;
  const cardsHTML = (m) => `<div class="gf-cards">${CARDS.map((c, i) => `<button class="${i === m ? "on" : ""}" data-act="gfCard" data-v="${i}">${c}</button>`).join("")}</div>`;

  // ---------- подарить ----------
  const ready = () => on && api.online() && !api.frozen();
  const giftable = (r) => !!r && r.cur !== "likes" && r.sec !== "hair" && r.price > 0 && !r.hidden;
  function start(t) {   // режим выбора: дальше — вкладка «Сияние»
    if (!ready()) return api.toast("Подарки пока недоступны. Проверь подключение");
    if (!api.tier()) return api.toast("Подарки открываются с 20% вау, вместе с «Сиянием»");
    to = t; api.closeModal(); api.goGlow();
  }
  function stop() { if (!to) return; to = null; api.glowRefresh(); }
  function banner() {
    if (!to) return "";
    return `<div class="gl-gift"><span>${to.w ? "💌 Выбери, что тебе подарить" : to.k ? `🎁 Выбираешь подарок. Кому: <b>${esc(to.n)}</b>` : "🎁 Выбираешь подарок подруге"}</span><button data-act="gfStop" aria-label="Отменить">✕</button></div>`;
  }
  function menu(i) {   // 🎁 на полосе примерки
    const r = rec(i); if (!giftable(r)) return;
    if (!ready()) return api.toast("Подарки пока недоступны. Проверь подключение");
    api.modal(`<div class="gf-m"><div class="big-t">🎁 ПОДАРОК</div><div class="gf-pic">${api.pic(i)}</div><div class="gf-n">«${esc(r.name)}»</div>
      <button class="btn big gl" data-act="gfFriend" data-v="${i}">🎁 Подарить подруге · ${fmt(r.price)} 💎</button>
      ${api.owned(i) ? "" : `<button class="btn big pv-wish" data-act="gfWish" data-v="${i}">💌 Хочу в подарок</button><div class="fine">Получишь ссылку. Отправь её подруге, маме или парню: они подарят тебе эту вещь за звёзды Telegram.</div>`}
      <button class="btn link" data-act="close">Закрыть</button></div>`, "full");
  }
  function askWin(i) {
    const r = rec(i); if (!giftable(r) || !to || to.w) return;
    const have = api.S().glitter, more = r.price - have; ask = { i, m: ask && ask.m != null ? ask.m : defCard() };
    api.modal(`<div class="gf-m"><div class="big-t">${to.k ? "ПОДАРОК ИГРОКУ" : "ПОДАРОК ПОДРУГЕ"}</div>${to.k ? `<div class="sub">Кому: <b>${esc(to.n)}</b>. Так это будет на её Клаве</div>` : ""}
      <div class="gf-pic">${api.pic(i, to.look)}</div><div class="gf-n">«${esc(r.name)}»</div>${cardsHTML(ask.m)}
      <div class="pv-price">Цена: <b>${fmt(r.price)} 💎</b><br>${more > 0 ? `У тебя ${fmt(have)} 💎, не хватает <b>${fmt(more)} 💎</b>` : `У тебя ${fmt(have)} 💎 → останется <b>${fmt(-more)} 💎</b>`}</div>
      ${more > 0 ? `<button class="btn big gl" data-act="needGl" data-v="${more}">Пополнить алмазы</button>` : `<button class="btn big gl" id="gfBtn" data-act="gfSend">🎁 Подарить за ${fmt(r.price)} 💎</button>`}
      <div class="fine">${to.k ? "Она получит подарок, когда откроет игру. Вернуть его нельзя." : "После покупки отправишь ссылку. Подарок достанется той, кто откроет её первой. Вернуть его нельзя."}</div>
      <button class="btn link" data-act="close">Не сейчас</button></div>`, "full");
  }
  async function send() {
    const r = ask && rec(ask.i), t = to; if (!r || !t || t.w || busy) return;
    busy = true; const b = document.getElementById("gfBtn"); if (b) { b.disabled = true; b.textContent = "Отправляю…"; }
    const back = (m) => { busy = false; api.toast(m, 3500); if (b && b.isConnected) { b.disabled = false; b.textContent = `🎁 Подарить за ${fmt(r.price)} 💎`; } };
    let x = null; try { x = await srv(Object.assign({ op: "can", i: r.id }, t.k ? { k: t.k } : {})); } catch (e) { }
    if (!x) return back("Нет ответа от бота. Алмазы не списались");
    if (!x.ok) return back(why(x) || "Подарок не отправился. Алмазы не списались");
    if (!api.spend(r.price)) { busy = false; return; }   // не хватило — открылся магазин
    const p = Object.assign({ u: uid(), i: r.id, p: r.price, m: ask.m, t: Date.now() }, t.k ? { k: t.k, n: String(t.n || "").slice(0, 40) } : {});
    mine().q.push(p); api.saveNow(); api.redraw(); api.askWrite();   // сначала записали, что оплачено, потом отправляем
    await push(p, true); busy = false;
  }
  function sent(p, c) {
    to = null; ask = null; api.glowRefresh(); api.sfx("tada"); api.confetti(60); api.haptic("success");
    api.modal(`<div class="gf-m"><div class="big-t">${c ? "ПОДАРОК УПАКОВАН!" : "ПОДАРОК ОТПРАВЛЕН!"}</div><div class="gf-box">${BOX}</div><div class="gf-n">«${esc(nm(p.i))}»</div>
      <div class="sub">${c ? "Отправь ссылку подруге. Подарок достанется той, кто откроет её первой." : `Кому: <b>${esc(p.n)}</b>. Подарок ждёт в игре.`}</div>
      ${c ? `<button class="btn big pulse" data-act="gfShare" data-v="${c}">📲 Отправить подруге</button>` : ""}<button class="btn ${c ? "link" : "big"}" data-act="close">${c ? "Потом" : "Отлично"}</button></div>`);
  }
  const share = (c) => api.share(`🎁 Тебе подарок от моей Клавы: «${nm((wait.find((w) => w.c === c) || {}).i)}»! Открой первой, пока никто не забрал`, "g_" + c);

  // ---------- «Хочу в подарок» ----------
  async function wishFor(i) {
    const r = rec(i); if (!giftable(r) || busy) return;
    if (!ready()) return api.toast("Подарки пока недоступны. Проверь подключение");
    if (api.owned(i)) return api.toast("Эта вещь уже твоя");
    if (r.tier > api.tier()) return api.toast("Попросить можно вещь из открытой коллекции");
    busy = true; let x = null; api.askWrite(); api.pushSave();   // бот сможет написать о подарке, а по ссылке увидят Клаву такой, какая она сейчас
    try { x = await srv({ op: "wish", i }); } catch (e) { }
    busy = false;
    if (!x) return api.toast("Нет ответа от бота. Попробуй ещё раз");
    if (x.has) { askAt = 0; return api.toast("Эту вещь тебе уже подарили. Загляни в «Бонусы»"); }
    if (!CODE.test(x.c)) return api.toast("Не получилось. Попробуй ещё раз");
    stop(); api.closeModal(); api.share(`💌 Моя Клава мечтает: «${r.name}». Подаришь ей?`, "w_" + x.c);
    api.modal(`<div class="gf-m"><div class="big-t">МЕЧТА ЗАГАДАНА!</div><div class="gf-pic">${api.pic(i)}</div><div class="gf-n">«${esc(r.name)}»</div>
      <div class="sub">Тот, кому ты отправила ссылку, может подарить её за ${fmt(num(x.st, 1e4))}\u00a0⭐. Подарок придёт прямо в игру.</div>
      <button class="btn big" data-act="gfAgain" data-v="${x.c}:${i}">📲 Отправить ещё кому-нибудь</button><button class="btn link" data-act="close">Закрыть</button></div>`, "full");
  }
  function wishWin() {   // окно того, кто открыл ссылку
    const { x } = wish, n = esc(x.n), g = isObj(x.gems) ? x.gems : {};
    api.modal(`<div class="gf-m"><div class="big-t">${x.done ? "МЕЧТА СБЫЛАСЬ!" : "МЕЧТА КЛАВЫ"}</div><div class="sub">${x.done ? `<b>${n}</b> уже получила эту вещь` : `<b>${n}</b> мечтает о подарке для своей Клавы`}</div>
      <div class="gf-pic">${api.pic(x.i, x.look || {})}</div><div class="gf-n">«${esc(nm(x.i))}»</div>${cardsHTML(wish.m)}
      ${x.done ? "" : `<button class="btn big pulse" data-act="gfPay" data-v="i">🎁 Подарить за ${fmt(num(x.st, 1e5))} ⭐</button>`}
      <button class="btn big gl" data-act="gfPay" data-v="g">💎 Подарить ${fmt(num(g.gl, 1e5))} алмазов · ${fmt(num(g.st, 1e5))} ⭐</button>
      <div class="fine">Оплата звёздами Telegram. Подарок сразу появится в игре, вернуть его нельзя. <u data-act="terms">Правила</u></div>
      <button class="btn link" data-act="close">Потом</button></div>`, "full");
  }
  async function pay(w) {
    if (!wish || busy || !api.online()) return; const tg = api.tg(); if (!tg || !tg.openInvoice) return api.toast("Обнови Телеграм, чтобы подарить за звёзды");
    busy = true; let x = null; try { x = await srv({ op: "pay", c: wish.c, w, m: wish.m }); } catch (e) { } busy = false;
    if (!x) return api.toast("Проверь подключение и попробуй ещё раз");
    if (x.done) { wish.x.done = 1; wishWin(); return api.toast("Эту вещь уже подарили. Можно подарить алмазы"); }
    if (!String(x.link || "").startsWith("https://t.me/")) return api.toast("Счёт не открылся. Попробуй ещё раз");
    const n = wish.x.n, what = w === "g" ? `${fmt(num((wish.x.gems || {}).gl, 1e5))} 💎` : `«${nm(wish.x.i)}»`;
    tg.openInvoice(x.link, (s) => {
      if (s === "failed") return api.toast("Оплата не прошла, звёзды не списались");
      if (s === "pending") return api.toast("Оплата ещё идёт. Подарок придёт сам, как только она пройдёт", 4500);
      if (s !== "paid") return;
      api.sfx("tada"); api.confetti(90); api.haptic("success");
      api.modal(`<div class="gf-m"><div class="big-t">ПОДАРОК ДОСТАВЛЕН!</div><div class="gf-box">${BOX}</div><div class="gf-n">${esc(what)}</div><div class="sub"><b>${esc(n)}</b> уже может открыть его в игре. Спасибо тебе! 💖</div><button class="btn big" data-act="close">Отлично</button></div>`);
    });
  }

  // ---------- получить ----------
  function openBox() {
    const b = box[0]; if (!b) return;
    const sn = isSn(b);
    if (isKg(b)) {
      api.modal(`<div class="gf-m"><div class="big-t">ПОДАРОК ОТ КЛАВЫ!</div><div class="sub">Клава выбрала трёх <b>самых красивых</b> в «Сиянии», и ты среди них 👑</div><div class="gf-box shake">${BOX}</div><div class="gf-card kg">${kgSay(b.i)}</div>
        <button class="btn big pulse" id="gfOpenBtn" data-act="gfOpen">🎁 Открыть</button><button class="btn link" data-act="close">Потом</button></div>`);
      api.sfx("magic"); return;
    }
    api.modal(`<div class="gf-m${sn ? " sn-gift" : ""}"><div class="big-t">${sn ? "ТАЙНЫЙ САНТА!" : "ТЕБЕ ПОДАРОК!"}</div><div class="sub">${sn ? `Он принёс образ, который есть только у тебя.${box.filter(isSn).length > 1 ? ` Подарков в мешке: <b>${box.filter(isSn).length > 39 ? "40+" : box.filter(isSn).length}</b>.` : ""} Открытку написала другая участница:` : `От кого: <b>${esc(b.n)}</b>`}</div><div class="gf-box shake">${BOX}</div><div class="gf-card">${(sn ? SAN().CARDS : CARDS)[num(b.m, CARDS.length - 1)]}</div>
      <button class="btn big pulse" id="gfOpenBtn" data-act="gfOpen">🎁 Открыть</button>${sn && box.filter(isSn).length > 2 ? `<button class="btn big gl" data-act="gfAll">🎅 Открыть все сразу</button>` : ""}<button class="btn link" data-act="close">Потом</button></div>`);
    api.sfx("magic");
  }
  // все образы Санты сразу: открываем порциями (бот отдаёт до 40), без отдельного окна на каждый; mass — сколько уже открыли
  let mass = null;
  async function openAll() {
    if (busy || !box.some(isSn)) return; busy = true; mass = { n: 0, gl: 0, h: 0 };
    api.modal(`<div class="gf-m sn-gift"><div class="big-t">ОТКРЫВАЕМ…</div><div class="gf-box shake">${BOX}</div><div class="sub" id="gfMass">Достаём образы из мешка</div></div>`); api.sfx("magic");
    for (let g = 0; g < 30; g++) {
      const part = box.filter(isSn);
      if (!part.length) { try { await list(); } catch (e) { } if (!box.some(isSn)) break; continue; }
      const ids = [];
      for (const b of part) {
        try { await api.apply(b.t); } catch (e) { console.warn("gift", e); }
        if (api.claimed(b.id)) ids.push(b.id);
        box = box.filter((y) => y.id !== b.id); const t = document.getElementById("gfMass"); if (t) t.textContent = `Открыто образов: ${mass.n}`;
      }
      if (!ids.length) break;
      for (let k = 0; k < 4 && !(await got(ids)); k++) await new Promise((r) => setTimeout(r, 600));   // связь моргнула — повторяем, иначе бот пришлёт те же сорок
    }
    const m = mass; mass = null; busy = false; api.saveNow(); api.redraw(); api.refresh();
    if (!m.n) { api.closeModal(); return api.toast("Закрой игру и открой снова, тогда подарки появятся", 4500); }
    api.sfx("tada"); api.confetti(160); api.haptic("success");
    api.modal(`<div class="gf-m sn-gift"><div class="big-t">ОБРАЗЫ ТВОИ!</div><div class="gf-box">${BOX}</div>${m.gl || m.h ? `<div class="gift-big">${[m.gl ? `+${fmt(m.gl)} 💎` : "", m.h ? `+${fmt(m.h)} ❤️` : ""].filter(Boolean).join("<br>")}</div>` : ""}
      <div class="sub">Новых образов: <b>${m.n}</b>. Все уже в гардеробе, в разделе «Санта», и таких больше ни у кого нет.</div><button class="btn big pulse" data-act="wrSanta">👗 Посмотреть все</button><button class="btn link" data-act="close">Закрыть</button></div>`);
  }
  async function unwrap() {
    const b = box[0]; if (!b || busy) return; busy = true;
    try { await api.apply(b.t); } catch (e) { console.warn("gift", e); }
    busy = false;
  }
  // подарок уже в сохранении (applyGift): показать. x = { id, i, n, had, gl, h }
  function show(x) {
    if (mass) { mass.n++; mass.gl += x.gl; mass.h += x.h; mine().g++; return; }
    box = box.filter((b) => b.id !== x.id); mine().g++; api.saveNow(); got([x.id]); api.refresh();
    const r = x.i === "gl" ? null : rec(x.i), sn = isSn(x), kg = isKg(x); api.sfx("tada"); api.confetti(sn || kg ? 140 : 80); api.haptic("success");
    api.modal(`<div class="gf-m${sn ? " sn-gift" : ""}"><div class="big-t">${sn || kg ? "ОБРАЗ ТВОЙ!" : "ПОДАРОК ТВОЙ!"}</div>${r && !x.had ? `<div class="gf-pic">${api.pic(x.i)}</div><div class="gf-n">«${esc(r.name)}»</div>` : `<div class="gf-box">${BOX}</div>`}
      ${x.had ? `<div class="sub">«${esc(nm(x.i))}» у тебя уже есть, поэтому вместо неё лайки</div>` : ""}${x.gl || x.h ? `<div class="gift-big">${[x.gl ? `+${fmt(x.gl)} 💎` : "", x.h ? `+${fmt(x.h)} ❤️` : ""].filter(Boolean).join("<br>")}</div>` : ""}
      <div class="sub">${sn ? SAN().label(x.i) : kg ? "Дарит <b>Клава</b>. Такой образ есть только у тебя, больше ни у кого. Лежит в гардеробе, в разделе «От Клавы»." : `Дарит <b>${esc(x.n)}</b>`}</div>
      ${r && !x.had ? `<button class="btn big" data-act="gfWear" data-v="${x.i}">👗 Надеть</button>` : ""}${sn ? "" : `<button class="btn big gl" id="gfThx" data-act="gfThanks" data-v="${x.id}">💖 Сказать спасибо${kg ? " Клаве" : ""}</button>`}
      ${box.length ? `<button class="btn big pulse" data-act="gfBox">🎁 Следующий подарок</button>` : ""}<button class="btn link" data-act="close">Закрыть</button></div>`, r && !x.had ? "full" : "");
  }
  async function open(p) {   // пришли по ссылке g_ или w_
    const k = p[0], c = p.slice(2); api.auto(); auto = true;
    api.modal(`<div class="gf-m"><div class="big-t">🎁</div><div class="sub">${k === "g" ? "Открываю подарок…" : "Загружаю мечту…"}</div></div>`);
    let x = null; try { x = await srv({ op: k === "g" ? "take" : "see", c }); } catch (e) { }
    const end = (m) => { api.closeModal(); api.toast(m, 4500); api.next(); };
    if (!x) return end("Подарок не загрузился. Проверь интернет и открой ссылку ещё раз");
    if (x.gone) return end("Этот подарок уже не действует");
    if (k === "w") {
      if (x.me) { end(x.done ? "Эту мечту уже исполнили 💖" : "Это твоя ссылка. Отправь её тому, кто сделает подарок"); return; }
      if (!rec(x.i)) return end("Открой игру заново: такой вещи в этой версии ещё нет");
      wish = { c, x, m: defCard() }; return wishWin();
    }
    if (x.me) return end(x.used ? `${x.n || "Подруга"} уже открывает твой подарок 💖` : "Это твой подарок. Отправь ссылку подруге");
    if (x.late) return end("Этот подарок уже забрала другая подруга");
    if (x.done) return end("Этот подарок уже у тебя 💖");
    const b = (Array.isArray(x.box) ? x.box : []).filter(good); if (!b.length) return end("Открой игру заново: такой вещи в этой версии ещё нет");
    on = true; if (api.claimed(b[0].id)) { got([b[0].id]); return end("Этот подарок уже у тебя 💖"); }
    box = b.concat(box.filter((y) => y.id !== b[0].id)); openBox();
  }

  // ---------- карточка в «Бонусах» и кружок на сцене ----------
  function card() {
    if (!ready() || !api.tier() && !box.length) return "";
    return `<div class="card gf-c"><div class="row"><div class="gf-i">🎁</div><div class="pn"><b>Подарки</b><div class="sub">Подари подруге наряд из «Сияния» или попроси свой</div></div></div>
      ${box.length ? `<button class="btn big pulse" data-act="gfBox">🎁 Открыть подарок: ${esc(box[0].n)}</button>` : ""}
      ${api.tier() ? `<div class="refbtns"><button class="btn" data-act="gfStart">🎁 Подарить</button><button class="btn" data-act="gfHint">💌 Хочу подарок</button></div>` : ""}
      ${wait.map((w) => `<div class="row gf-w"><div class="pn"><b>«${esc(nm(w.i))}»</b><div class="sub">ждёт подругу</div></div><button class="btn mini" data-act="gfShare" data-v="${w.c}">Отправить ссылку</button></div>`).join("")}</div>`;
  }
  const chip = () => (box.length ? `<button class="st-chip hot" data-act="gfBox">🎁 Тебе подарок!</button>` : "");

  function act(a, v) {
    switch (a) {
      case "gfStop": stop(); break;
      case "gfStart": start({ link: 1 }); break;
      case "gfHint": start({ w: 1 }); break;
      case "gfFriend": to = { link: 1 }; ask = null; askWin(v); break;
      case "gfCard": { const m = num(v, CARDS.length - 1), t = ask && document.getElementById("gfBtn") ? ask : wish || ask; if (ask) ask.m = m; if (wish) wish.m = m; if (t) document.querySelectorAll(".gf-cards button").forEach((b, i) => b.classList.toggle("on", i === m)); break; }
      case "gfSend": send(); break;
      case "gfShare": share(v); break;
      case "gfWish": wishFor(v); break;
      case "gfAgain": { const [c, i] = String(v).split(":"); api.share(`💌 Моя Клава мечтает: «${nm(i)}». Подаришь ей?`, "w_" + c); break; }
      case "gfPay": pay(v === "g" ? "g" : "i"); break;
      case "gfBox": openBox(); break;
      case "gfOpen": unwrap(); break;
      case "gfAll": openAll(); break;
      case "gfWear": api.wear(v); break;
      case "gfThanks": { const id = +v; if (thanked[id]) break; thanked[id] = 1; srv({ op: "thanks", id }).catch(() => { }); const b = document.getElementById("gfThx"); if (b) { b.disabled = true; b.textContent = "Спасибо отправлено 💖"; } api.haptic("light"); break; }
      default: return false;
    }
    return true;
  }
  window.KlavaGifts = { poll: () => { if (Date.now() - askAt > 20000) { askAt = 0; tried = 0; auto = false; } }, init: (o) => { api = o; }, fix, merge, tick, act, open, show, card, chip, banner, menu, ask: askWin, wishFor, start, stop, giftable, ready: () => !!api && ready(), mode: () => to, count: () => box.length, mass: () => !!mass, fromTop: (t) => { ask = null; start(t); } };
})();

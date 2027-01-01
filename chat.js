// chat.js — чат внутри игры (январь 2027). Один общий чат: имя, корона и титул — как в топе. Писать можно с 20% вау.
// Проверяет и хранит сообщения бот (/chat в worker.js): ссылки, ники, телефоны и ругательства он не пропускает.
// «Друзья» (с 1.01.2027, раньше «Личные»): заявку принимают один раз, дальше пишут без запросов. Пожаловалась — автор видит последние 10 сообщений,
// а дружба заканчивается. Сколько друзей и заявок — на главном экране (кнопка «Друзья»).
// Сверху — последние 60 сообщений, старые подгружаются, когда листаешь вверх (op "old", с 1.01.2027).
// Что прочитано и кого игрок скрыл у себя, лежит только на телефоне (localStorage klava_chat), в сохранение игры не входит.
(function () {
  "use strict";
  const LEN = 200, KEY = "klava_chat", QUICK = ["❤️", "😂", "🔥", "👑", "💎", "😍", "👏", "🎄"];
  let api = null, on = false, open = false, me = null, off = false, online = 0, last = 0, L = [], at = 0, peekAt = 0, fails = 0, busy = false, sending = false, ans = null, fresh = 0, unread = 0;
  let view = "all", dir = null, shut = 0, dm = 0, cur = null, D = [], dlast = 0;   // view: all — общий, dir — список личных, pm — переписка с cur; dm — сколько личного ждёт
  let cap = 150, olds = "", oldAt = 0;   // cap — сколько сообщений держим в окне; olds: "" — выше есть ещё, load — грузим, end — это начало чата
  let friends = 0, asks = 0, dirAt = 0, wish0 = "";   // друзей всего и заявок ко мне; dirAt — когда последний раз читали список
  let U = [], ulast = 0, popAt = 0, popT = 0;   // U — непрочитанное из общего чата, пока он закрыт; popAt — когда последний раз показали сообщение над кнопкой
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x), $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let P = { seen: 0, mute: [], ok: 0 };   // seen — последнее прочитанное, mute — кого скрыли, ok — правила прочитаны
  try { const x = JSON.parse(localStorage.getItem(KEY) || "{}"); if (isObj(x)) P = { seen: Number.isSafeInteger(x.seen) ? x.seen : 0, mute: (Array.isArray(x.mute) ? x.mute : []).filter((k) => /^[0-9a-f]{12}$/.test(k)).slice(-200), ok: x.ok ? 1 : 0 }; } catch (e) { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } };
  const srv = (o) => api.srv("/chat", o);
  const uid = () => { let o = ""; const a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; }); for (const v of a) o += "0123456789abcdefghijklmnopqrstuvwxyz"[v % 36]; return o; };
  const hm = (t) => new Date(t * 1000).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  const day = (t) => { const d = new Date(t * 1000), n = new Date(Date.now()), y = new Date(Date.now() - 864e5); return d.toDateString() === n.toDateString() ? "Сегодня" : d.toDateString() === y.toDateString() ? "Вчера" : d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }); };
  const seenBy = (m) => !P.mute.includes(m.k) || m.me;

  // ---------- бот ----------
  function take(r) {
    if (!isObj(r) || !Array.isArray(r.m)) return 0;
    off = !!r.off; if (L.length && r.m.length > 40 && r.m[0].i > last + 1) { L = []; cap = 150; olds = ""; }   // долго не заглядывали: между старым и новым пропуск — показываем новое, остальное листается вверх
    let n = 0; const have = new Set(L.map((m) => m.i));
    for (const m of r.m) if (isObj(m) && Number.isSafeInteger(m.i) && typeof m.x === "string" && !have.has(m.i)) { L.push(m); last = Math.max(last, m.i); n++; if (!m.me && seenBy(m)) fresh++; }
    const h = new Set((Array.isArray(r.h) ? r.h : [])), was = L.length; L = L.filter((m) => !h.has(m.i)).sort((a, b) => a.i - b.i); if (L.length > cap) { L = L.slice(-cap); if (olds === "end") olds = ""; }
    if (r.p != null) dm = Math.max(0, +r.p || 0); counts(r);
    if (r.on) { on = true; online = Math.max(0, +r.n || 0); me = r.can ? { can: 1 } : { why: r.why || "", until: +r.until || 0, need: +r.need || 20 }; }
    return n || (L.length !== was ? -1 : 0);
  }
  const counts = (r) => { if (!Array.isArray(r.f)) return; const a = Math.max(0, +r.f[0] || 0), b = Math.max(0, +r.f[1] || 0); if (a !== friends || b !== asks) { friends = a; asks = b; dirAt = 0; } };
  // кто мне этот игрок: fr — друг, in — прислал заявку, out — я отправила, "" — никто; null — список ещё не читали
  const rel = (k) => { if (!dir) return null; const x = dir.find((y) => y.k === k); return !x ? "" : x.st === 1 ? "fr" : x.st; };
  // кнопка «в друзья» — одна и та же в чате и в карточке игрока из топа
  function friendBtn(k, big) {
    const t = rel(k), c = big ? "btn big tl-gift" : "btn tl-pm";
    return t === "fr" ? `<button class="${c}" data-act="ctAsk" data-v="${k}">💬 Написать · в друзьях ✓</button>` : t === "out" ? `<button class="${c}" data-act="friends">⏳ Заявка отправлена</button>` : t === "in" ? `<button class="${c}" data-act="ctAsk" data-v="${k}">👯‍♀️ Принять в друзья</button>` : `<button class="${c}" data-act="ctAsk" data-v="${k}">👯‍♀️ Добавить в друзья</button>`;
  }
  // ---------- друзья ----------
  async function loadDir() {
    if (busy) return; busy = true; at = Date.now(); let r = null; try { r = await srv({ op: "p_dir" }); } catch (e) { } busy = false;
    if (!isObj(r) || !Array.isArray(r.d)) { fails++; if (open) state(); return; } fails = 0; setDir(r); if (open && view === "dir") { state(); draw(); }
  }
  function setDir(r) { dir = r.d.filter((x) => isObj(x) && /^[0-9a-f]{12}$/.test(x.k)); shut = r.no ? 1 : 0; dirAt = Date.now(); recount(); tabs(); paint(); }
  function recount() { friends = dir.filter((x) => x.st === 1).length; asks = dir.filter((x) => x.st === "in").length; dm = dir.reduce((n, x) => n + (x.st === "in" ? 1 : +x.un || 0), 0); }
  async function loadPm(first) {
    if (busy || !cur) return; busy = true; at = Date.now(); const k = cur.k; let r = null; try { r = await srv({ op: "p_new", k, a: first ? 0 : dlast }); } catch (e) { } busy = false;
    if (!cur || cur.k !== k || view !== "pm") return; if (isObj(r) && (r.end || r.wait)) { api.toast(`${cur.n}: вы больше не в друзьях`); return go("dir"); }
    if (!isObj(r) || !Array.isArray(r.m)) { fails++; return state(); } fails = 0; const low = nearEnd(), n = takePm(r); state(); if (n || first) { draw(); if (first || low) down(); else jump(); }
  }
  function takePm(r) { const have = new Set(D.map((m) => m.i)); let n = 0; for (const m of r.m) if (isObj(m) && Number.isSafeInteger(m.i) && !have.has(m.i)) { D.push(m); dlast = Math.max(dlast, m.i); n++; if (!m.me) fresh++; } D = D.sort((a, b) => a.i - b.i).slice(-150); return n; }
  function go(v, who) {   // сменить вкладку или открыть переписку
    view = v; cur = v === "pm" ? who : null; D = []; dlast = 0; ans = null; fresh = 0; at = 0; const b = $("ctD"); if (b) b.hidden = true; $("ctF").dataset.w = ""; tabs(); state(); draw();
    if (v === "all") { down(); load(!me); } else if (v === "dir") { list().scrollTop = 0; loadDir(); } else loadPm(true);
  }
  function tabs() {
    const t = $("ctTb"); if (!t) return; t.innerHTML = view === "pm" ? `<button class="bk" data-act="ctTab" data-v="dir">←</button><button class="nm" data-act="ctPeer">${who(cur)}</button><button class="bk" data-act="ctPeer" aria-label="Действия">⋯</button>` : `<button class="${view === "all" ? "on" : ""}" data-act="ctTab" data-v="all">Общий</button><button class="${view === "dir" ? "on" : ""}" data-act="ctTab" data-v="dir">👯‍♀️ Друзья${friends ? ` · ${friends}` : ""}${dm ? `<i>${dm > 99 ? "99+" : dm}</i>` : ""}</button>`;
    t.classList.toggle("pm", view === "pm"); if (view === "pm") api.fit(t);
  }
  const who = (m) => { const t = api.tier(m.s); return t ? `<span class="ct-w tg tg-${t.id}">${api.crown(t, m)}${api.frame(m.n)}</span>` : `<b class="ct-p">${esc(m.n)}</b>`; };
  function dirHTML() {
    if (!dir) return `<div class="ct-0">Загружаю…</div>`;
    const inn = dir.filter((x) => x.st === "in"), fr = dir.filter((x) => x.st === 1), out = dir.filter((x) => x.st === "out");
    const row = (x) => `<button class="ct-dg" data-act="ctPm" data-v="${x.k}"><span>${who(x)}<small>${x.st === "out" ? "Заявка отправлена, ждём ответа" : x.x ? `${x.me ? "Ты: " : ""}${esc(x.x)}` : "Можно писать"}</small></span>${x.on ? `<u>в игре</u>` : `<em>${x.st === "out" ? "" : hm(x.t)}</em>`}${x.un ? `<i>${x.un > 99 ? "99+" : x.un}</i>` : ""}</button>`;
    return `<div class="ct-fh"><b>${fr.length ? `Друзей: ${fr.length}` : "Друзей пока нет"}</b><span>${fr.some((x) => x.on) ? `сейчас в игре ${fr.filter((x) => x.on).length}` : fr.length ? "" : "добавь первую подругу"}</span></div>`
      + inn.map((x) => `<div class="ct-as"><div>${who(x)}</div><p>хочет с тобой дружить</p><div class="ct-2"><button class="btn" data-act="ctNo" data-v="${x.k}">Отказаться</button><button class="btn gl" data-act="ctYes" data-v="${x.k}">Принять</button></div></div>`).join("")
      + fr.slice().sort((a, b) => (b.un ? 1 : 0) - (a.un ? 1 : 0) || (b.on ? 1 : 0) - (a.on ? 1 : 0) || b.t - a.t).map(row).join("") + (out.length ? `<div class="ct-day">Ждут ответа</div>${out.map(row).join("")}` : "")
      + `<div class="ct-how"><b>Как найти друзей</b><div>Открой Клаву игрока в топе или нажми на сообщение в общем чате и выбери «Добавить в друзья». Примут заявку — пишите друг другу без запросов.</div><div class="ct-2"><button class="btn" data-act="ctFind">🏆 Открыть топ</button><button class="btn gl" data-act="refShare">💌 Позвать подругу</button></div></div>`;
  }
  async function askPm(k, n, s) {
    let r = null; try { r = await srv({ op: "p_ask", k }); } catch (e) { }
    if (!isObj(r)) return api.toast("Нет связи. Попробуй ещё раз"); api.closeModal();
    if (r.ok && r.st === 1) { if (!open) show(); return go("pm", { k, n, s }); }
    if (r.ok) { dirAt = 0; loadDir(); } api.toast(r.ok ? `Заявка отправлена. ${n} примет её — и вы друзья` : r.me ? "Это твоя Клава 💖" : r.shut ? `${n}: сейчас не принимает заявки` : r.lim ? "На сегодня хватит заявок. Завтра можно ещё" : r.gone ? "Этого игрока сейчас не найти" : r.why === "pm" ? `Добавлять друзей можно с ${r.need}% вау и на следующий день после начала игры` : r.why === "wow" ? `Писать можно с ${r.need}% вау` : r.why === "ban" ? "Писать в чат ты сейчас не можешь" : r.off ? "Чат сейчас закрыт" : "Не получилось. Попробуй ещё раз", 4500);
  }
  async function one2(op, k, then) { let r = null; try { r = await srv({ op, k }); } catch (e) { } if (!isObj(r)) return api.toast("Нет связи. Попробуй ещё раз"); then(r); }

  async function load(first) {
    if (busy) return; busy = true; at = Date.now(); let r = null;
    try { r = await srv(first ? { op: "list", a: 0 } : { op: "new", a: last }); } catch (e) { }
    busy = false;
    if (!isObj(r) || !Array.isArray(r.m)) { fails++; if (open) state(); return; }
    fails = 0; const low = nearEnd(), n = take(r); if (!open) return; tabs(); if (view !== "all") return;
    state(); if (n || first) { draw(); if (first || low) down(); else jump(); }
  }
  // листает вверх — подгружаем, что было раньше. Место, на котором читает, не сдвигается
  async function older() {
    if (olds || view !== "all" || !open || !L.length || L.length > 1400 || Date.now() < oldAt) return;
    olds = "load"; mark(); let r = null; const b = L[0].i; try { r = await srv({ op: "old", b }); } catch (e) { }
    olds = ""; if (!isObj(r) || !Array.isArray(r.m)) { oldAt = Date.now() + 5000; return mark(); } if (!L.length || L[0].i !== b) return mark();
    const A = r.m.filter((m) => isObj(m) && Number.isSafeInteger(m.i) && m.i < b && typeof m.x === "string").sort((x, y) => x.i - y.i); if (r.end || !A.length) olds = "end";
    L = A.concat(L); cap = Math.max(cap, L.length + 60); if (view !== "all" || !open) return; const l = list(), h = l.scrollHeight, top = l.scrollTop; draw(); l.scrollTop = top + l.scrollHeight - h;
  }
  const mark = () => { const e = $("ctOld"); if (e) e.textContent = olds === "load" ? "Загружаю…" : olds === "end" ? "Это начало чата" : "↑ Показать раньше"; };
  // чат закрыт: раз в 45 секунд узнать, сколько нового, — висящая плашка на кнопке (кто чат ещё не открывал — раз в две минуты)
  async function peek() {
    peekAt = Date.now(); const from = Math.max(P.seen, ulast); let r = null; try { r = await srv({ op: "new", a: from }); } catch (e) { }
    if (open || !isObj(r) || !Array.isArray(r.m)) return; on = true; const hid = new Set(Array.isArray(r.h) ? r.h : []), was = dm, add = [];
    for (const m of r.m) if (isObj(m) && Number.isSafeInteger(m.i) && m.i > from && typeof m.x === "string") { ulast = Math.max(ulast, m.i); if (!m.me) add.push(m); }
    U = U.concat(add).filter((m) => m.i > P.seen && !hid.has(m.i)).slice(-150); unread = U.filter(seenBy).length; dm = Math.max(0, +r.p || 0); counts(r); paint(); if (friends + asks && !dirAt) quietDir();
    const m = add.filter((x) => seenBy(x) && !hid.has(x.i)).pop(); if (dm > was) pop("👯‍♀️ Друзья", asks ? "Тебя хотят добавить в друзья" : "Тебе написали"); else if (m && P.ok) pop(m.n, m.x);
  }
  function pop(h, x) {   // последнее сообщение на несколько секунд, не чаще раза в полторы минуты
    const b = $("chatBtn"), o = $("modal"); if (!b || open || Date.now() - popAt < 9e4 || (o && !o.hidden)) return; popAt = Date.now();
    let e = $("ctPop"); if (!e) { e = document.createElement("button"); e.id = "ctPop"; e.className = "ct-pop"; e.dataset.act = "chat"; b.after(e); }
    e.innerHTML = `<b>${esc(h)}</b><span>${esc(x)}</span>`; e.hidden = false; clearTimeout(popT); popT = setTimeout(() => { e.hidden = true; }, 8000);
  }
  // список друзей без открытия чата: чтобы в карточке игрока было видно, что он уже в друзьях
  async function quietDir() { if (busy || open) return; busy = true; let r = null; try { r = await srv({ op: "p_dir" }); } catch (e) { } busy = false; if (isObj(r) && Array.isArray(r.d)) setDir(r); else dirAt = Date.now(); }
  function tick() {
    if (!api || api.frozen() || !api.synced() || !api.online() || document.hidden) return;
    if (open) { if (Date.now() - at > (fails ? 12e3 : view === "dir" ? 7000 : 4500)) { if (view === "all") load(!me); else if (view === "dir") loadDir(); else loadPm(false); } } else if (Date.now() - peekAt > (P.ok ? 45e3 : 12e4)) peek();
  }

  // ---------- кнопка на сцене ----------
  function paint() {
    const fb = $("frBtn"), fn = $("frN"); if (fb) { fb.hidden = !on; fn.hidden = !(friends || asks); fn.textContent = asks ? `+${asks}` : friends; fn.className = asks ? "" : "cnt"; fb.classList.toggle("hot", asks > 0); }   // сколько друзей; пришла заявка — «+1»
    const b = $("chatBtn"); if (!b) return; b.hidden = !on; const n = $("chatN"), q = unread + dm; n.hidden = !q; b.classList.toggle("new", q > 0); b.classList.toggle("pm", dm > 0);
    n.textContent = dm ? (dm > 59 ? "60+" : dm) : unread > 59 ? "60+" : unread; n.className = dm ? "pm" : "";   // личное — фиолетовое
    b.setAttribute("aria-label", q ? `Чат, непрочитанных: ${q}` : "Чат"); if (!q) { const e = $("ctPop"); if (e) e.hidden = true; }
  }

  // ---------- окно ----------
  const box = () => $("chat"), list = () => $("ctL");
  const nearEnd = () => { const l = list(); return !l || l.scrollHeight - l.scrollTop - l.clientHeight < 90; };
  function down() {
    const l = list(); if (!l) return; if (view === "all" && L.length > 260) { L = L.slice(-150); cap = 150; olds = ""; draw(); }   // вернулась вниз — старое больше не держим
    l.scrollTop = l.scrollHeight; fresh = 0; jump(); read();
  }
  function jump() { const b = $("ctD"); if (!b) return; if (nearEnd()) { fresh = 0; read(); } b.hidden = !fresh; b.textContent = `↓ Новые: ${fresh}`; }
  function read() { if (view !== "all") return paint(); if (last > P.seen) { P.seen = last; keep(); } unread = 0; U = []; paint(); }
  function one(m, prev) {
    const head = !prev || prev.k !== m.k || m.t - prev.t > 300 || day(prev.t) !== day(m.t), t = api.tier(m.s), name = who(m);
    const ttl = t && t.id === "empress" ? `<em class="ct-t">${esc(t.title)}</em>` : "";
    return `${!prev || day(prev.t) !== day(m.t) ? `<div class="ct-day">${day(m.t)}</div>` : ""}<div class="ct-m${m.me ? " me" : ""}${t ? " s-" + t.id : ""}${head ? "" : " more"}">${head && !m.me && view === "all" ? `<div class="ct-n">${name}${ttl}</div>` : ""}<button class="ct-b" data-act="ctMsg" data-v="${m.i}">${Array.isArray(m.q) ? `<span class="ct-q"><b>${esc(m.q[0])}</b>${esc(m.q[1])}</span>` : ""}<span class="ct-x">${esc(m.x)}</span><small>${hm(m.t)}</small></button></div>`;
  }
  function draw() {
    const l = list(); if (!l) return; const top = l.scrollTop; l.classList.toggle("dir", view === "dir"); if (view === "dir") { l.innerHTML = dirHTML(); l.scrollTop = top; return api.fit(l); }
    const V = view === "pm" ? D : L.filter(seenBy);
    l.innerHTML = V.length ? (view === "all" ? `<button class="ct-old" id="ctOld" data-act="ctOld"></button>` : "") + V.map((m, i) => one(m, V[i - 1])).join("") : view === "pm" ? `<div class="ct-0"><b>Вы друзья!</b>Переписку видите только вы двое. Телефон, адрес и пароли не отправляй никому</div>` : `<div class="ct-0"><b>Здесь пока тихо</b>Напиши первой: поздоровайся или похвастайся новым образом</div>`;
    if (view === "all") mark(); l.scrollTop = top; api.fit(l);
  }
  function state() {   // строка под списком: писать можно или почему нельзя
    const f = $("ctF"); if (!f) return; $("ctN").textContent = fails > 1 ? "нет связи…" : online > 1 ? `в игре ${online}` : "";
    if (view === "dir") { const h = `dir${shut}`; if (f.dataset.w !== h) { f.dataset.w = h; f.innerHTML = `<label class="ct-no ct-sw"><input type="checkbox" ${shut ? "" : "checked"} data-act="ctShut"> Меня можно добавлять в друзья</label>`; } return; }
    const w = !me ? "Загружаю…" : off ? "Чат сейчас закрыт. Почитать можно, писать пока нельзя" : me.why === "ban" ? (me.until ? `Писать в чат ты сможешь ${new Date(me.until * 1000).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}` : "Писать в чат ты больше не можешь: были жалобы") : me.why === "wow" ? `Писать можно с ${me.need}% вау. У твоей Клавы ${api.wow()}%, читать можно уже сейчас` : "";
    const key = view + ":" + w; if (f.dataset.w === key) return; f.dataset.w = key;
    f.innerHTML = w ? `<div class="ct-no">${esc(w)}</div>` : `<div class="ct-e">${QUICK.map((e) => `<button data-act="ctEmo" data-v="${e}">${e}</button>`).join("")}</div><div class="ct-re" id="ctRe" hidden></div><div class="ct-i"><textarea id="ctT" rows="1" maxlength="${LEN}" placeholder="Сообщение…"></textarea><button id="ctS" data-act="ctSay" aria-label="Отправить"><svg viewBox="0 0 24 24"><path d="M3.4 20.6 22 12 3.4 3.4 3.4 10.1 16 12 3.4 13.9Z" fill="currentColor"/></svg></button></div>`;
    reply();
  }
  function reply() { const r = $("ctRe"); if (!r) return; r.hidden = !ans; r.innerHTML = ans ? `<span><b>Ответ: ${esc(ans.n)}</b>${esc(ans.x.slice(0, 70))}</span><button data-act="ctNoRe" aria-label="Не отвечать">✕</button>` : ""; }
  function size() { const b = box(), v = window.visualViewport; if (!b || b.hidden || !v) return; b.style.height = Math.round(v.height) + "px"; b.style.top = Math.round(v.offsetTop) + "px"; }   // над клавиатурой
  function show(want) {
    wish0 = want || "";
    if (!api.online()) return api.toast("Чат открывается в игре через бота");
    let b = box();
    if (!b) {
      b = document.createElement("div"); b.id = "chat"; b.className = "ct";
      b.innerHTML = `<div class="ct-h"><b>💬 Чат</b><span id="ctN"></span><button data-act="ctRules" aria-label="Правила">📜</button><button data-act="ctClose" aria-label="Закрыть">✕</button></div><div class="ct-tb" id="ctTb"></div><div class="ct-l" id="ctL"></div><button class="ct-d" id="ctD" data-act="ctDown" hidden></button><div class="ct-f" id="ctF"></div>`;
      document.body.appendChild(b); list().addEventListener("scroll", () => { if (nearEnd() && fresh) jump(); if (list().scrollTop < 220 && list().scrollHeight > list().clientHeight + 40) older(); }, { passive: true });
      b.addEventListener("input", (e) => { if (e.target.id === "ctT") grow(e.target); }); b.addEventListener("keydown", (e) => { if (e.target.id === "ctT" && e.key === "Enter" && !e.shiftKey && matchMedia("(hover:hover)").matches) { e.preventDefault(); say(); } });
      if (window.visualViewport) { visualViewport.addEventListener("resize", () => { const n = nearEnd(); size(); if (n) down(); }); visualViewport.addEventListener("scroll", size); }
    }
    open = true; b.hidden = false; document.body.classList.add("ct-on"); api.sfx("click"); { const e = $("ctPop"); if (e) e.hidden = true; } size(); if ((dm || want === "dir") && P.ok) go("dir"); else { go("all"); if (me) load(true); } if (!P.ok) rules();   // ждёт личное — сразу «Личные»
  }
  function hide() { open = false; ans = null; const b = box(); if (b) b.hidden = true; document.body.classList.remove("ct-on"); peekAt = Date.now(); read(); }
  const grow = (t) => { t.style.height = "auto"; t.style.height = Math.min(104, t.scrollHeight) + "px"; };
  function rules() {
    api.modal(`<div class="ct-ru"><div class="big-t">ПРАВИЛА ЧАТА</div><ol><li>Здесь добрые. Не обижай других.</li><li>Не пиши телефон, адрес, школу и пароли. Никому, даже если просят.</li><li>Ссылки, ники и реклама запрещены.</li><li>Не выпрашивай алмазы и подарки.</li><li>Писать лично можно только друзьям, а дружба — когда согласны оба. Пожалуешься — автор игры увидит последние 10 сообщений.</li></ol><div class="fine">Кто нарушает, тот больше не пишет в чат. Увидела плохое — нажми на сообщение, потом «Пожаловаться». Твоё имя видят все: оно такое же, как в топе.</div>${P.mute.length ? `<button class="btn" data-act="ctUnmute">Показать скрытых: ${P.mute.length}</button>` : ""}<button class="btn big" data-act="ctOk">Понятно</button></div>`);
  }
  function menu(i) {
    if (view === "pm") return; const m = L.find((y) => y.i === +i); if (!m) return; const can = me && me.can && !off;
    api.modal(`<div class="ct-me"><div class="ct-mn">${esc(m.n)}</div><div class="ct-mx">${esc(m.x)}</div>${can ? `<button class="btn big" data-act="ctRe" data-v="${m.i}">💬 Ответить</button>` : ""}${m.me ? "" : `<button class="btn big gl" data-act="ctLook" data-v="${m.i}">👀 Посмотреть Клаву</button>${can ? friendBtn(m.k, true) : ""}<div class="ct-2"><button class="btn" data-act="ctRep" data-v="${m.i}">🚩 Пожаловаться</button><button class="btn" data-act="ctMute" data-v="${m.i}">🙈 Скрыть</button></div>`}<button class="btn link" data-act="close">Закрыть</button></div>`);
  }
  async function say() {
    const t = $("ctT"), b = $("ctS"); if (!t || sending) return; const x = t.value.trim(); if (!x) return t.focus(); if (!P.ok) return rules();
    sending = true; b.disabled = true; const pm = view === "pm" && cur ? cur.k : "", o = pm ? { op: "p_say", k: pm, u: uid(), a: dlast, x } : { op: "say", u: uid(), a: last, x, ...(ans ? { r: ans.i } : {}) }; let r = null;
    for (let k = 0; k < 2 && !isObj(r); k++) { if (k) await new Promise((q) => setTimeout(q, 900)); try { r = await srv(o); } catch (e) { } }   // тем же номером: второго сообщения не будет
    sending = false; b.disabled = false;
    if (!isObj(r)) return api.toast("Сообщение не ушло. Проверь интернет и попробуй ещё раз");
    if (pm && (!cur || cur.k !== pm)) return; if (r.end || r.wait) { api.toast("Вы больше не в друзьях"); return go("dir"); }
    if (r.ok && pm) { t.value = ""; grow(t); takePm(r); draw(); down(); api.sfx("pop"); return; }
    if (r.ok) { t.value = ""; grow(t); ans = null; reply(); take(r); draw(); down(); api.sfx("pop"); return; }
    if (r.txt) return api.toast("В чате нельзя ссылки, ники, номера и ругательства. Поправь текст", 4000);
    if (r.slow) return api.toast("Не так быстро! Подожди пару секунд"); if (r.dup) return api.toast("Ты это уже написала");
    if (r.off) { off = true; return state(); } if (r.why) { me = { why: r.why, until: +r.until || 0, need: +r.need || 20 }; state(); }
  }
  function act(a, v) {
    const m = L.find((y) => y.i === +v), g = dir && dir.find((y) => y.k === v);
    switch (a) {
      case "ctTab": go(v === "dir" ? "dir" : "all"); break;
      case "ctAsk": { const y = L.find((q) => q.k === v) || api.row(v) || g; if (y) askPm(v, y.n, y.s); break; }
      case "ctPm": if (g && g.st === 1) go("pm", { k: g.k, n: g.n, s: g.s }); else if (g) api.modal(`<div class="ct-me"><div class="ct-mn">${esc(g.n)}</div><div class="sub">Заявка отправлена. Ждём ответа</div><button class="btn" data-act="ctNo" data-v="${g.k}">Отменить заявку</button><button class="btn link" data-act="close">Закрыть</button></div>`); break;
      case "ctYes": if (g) one2("p_yes", v, () => { g.st = 1; recount(); paint(); go("pm", { k: g.k, n: g.n, s: g.s }); }); break;
      case "ctNo": one2("p_end", v, () => { api.closeModal(); go("dir"); }); break;
      case "ctShut": srv({ op: "p_set", no: shut ? 0 : 1 }).then((r) => { if (isObj(r) && Array.isArray(r.d)) { setDir(r); api.toast(shut ? "Теперь тебя нельзя добавить в друзья" : "Заявки снова приходят"); } $("ctF").dataset.w = ""; state(); }, () => { api.toast("Нет связи. Попробуй ещё раз"); $("ctF").dataset.w = ""; state(); }); break;
      case "ctPeer": if (cur) api.modal(`<div class="ct-me"><div class="ct-mn">${esc(cur.n)}</div><button class="btn big gl" data-act="ctPl">👀 Посмотреть Клаву</button><div class="ct-2"><button class="btn" data-act="ctPr">🚩 Пожаловаться</button><button class="btn" data-act="ctPe">💔 Удалить из друзей</button></div><div class="fine">Пожалуешься — автор игры увидит последние 10 сообщений, а дружба закончится.</div><button class="btn link" data-act="close">Закрыть</button></div>`); break;
      case "ctPl": if (cur) api.look({ k: cur.k, n: cur.n, s: cur.s }); break;
      case "ctPe": if (cur) one2("p_end", cur.k, () => { api.closeModal(); go("dir"); api.toast("Больше не в друзьях"); }); break;
      case "ctPr": if (cur) one2("p_rep", cur.k, () => { api.closeModal(); go("dir"); api.toast("Спасибо! Автор игры посмотрит переписку", 4000); }); break;
      case "chat": show(); break;
      case "friends": api.closeModal(); if (open) go("dir"); else show("dir"); break;
      case "ctFind": hide(); api.closeModal(); api.top(); break;
      case "ctClose": hide(); break;
      case "ctDown": down(); break;
      case "ctOld": oldAt = 0; older(); break;
      case "ctRules": rules(); break;
      case "ctOk": P.ok = 1; keep(); api.closeModal(); if (wish0 === "dir") go("dir"); wish0 = ""; break;
      case "ctUnmute": P.mute = []; keep(); api.closeModal(); draw(); down(); break;
      case "ctEmo": { const t = $("ctT"); if (!t || t.value.length >= LEN - 2) break; const s = t.selectionStart == null ? t.value.length : t.selectionStart; t.value = t.value.slice(0, s) + v + t.value.slice(t.selectionEnd == null ? s : t.selectionEnd); t.selectionStart = t.selectionEnd = s + v.length; grow(t); break; }
      case "ctSay": say(); break;
      case "ctMsg": menu(v); break;
      case "ctRe": if (m) { ans = m; api.closeModal(); reply(); const t = $("ctT"); if (t) t.focus(); } break;
      case "ctNoRe": ans = null; reply(); break;
      case "ctLook": if (m) api.look({ k: m.k, n: m.n, s: m.s }); break;
      case "ctMute": if (m) { P.mute = P.mute.filter((k) => k !== m.k).concat(m.k).slice(-200); keep(); api.closeModal(); draw(); down(); api.toast(`${m.n}: сообщения скрыты только у тебя. Вернуть можно в правилах 📜`, 4000); } break;
      case "ctRep": if (m) { api.closeModal(); srv({ op: "rep", m: m.i }).then((r) => api.toast(r ? "Спасибо! Автор игры посмотрит сообщение" : "Нет связи. Попробуй ещё раз"), () => api.toast("Нет связи. Попробуй ещё раз")); } break;
      default: return false;
    }
    return true;
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && open) at = 0; });
  window.KlavaChat = { init: (o) => { api = o; }, tick, act, isOpen: () => open, ready: () => on && !off, hide, paint, btn: friendBtn, rel, friends: () => friends, asks: () => asks };
})();

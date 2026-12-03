// «Клава: из чучела в красотки» — прототип экрана преображения.
// Время настоящее: «30 мин» в салоне — это реальные 30 минут. Оплата демо, звёзды не списываются.
(function () {
  const A = window.KlavaArt;
  let TG = null;   // Telegram WebApp, если игра открыта внутри Телеграма (скрипт грузится асинхронно)
  function initTG() {
    const w = window.Telegram && window.Telegram.WebApp;
    if (TG || !w || w.platform === "unknown") return;
    TG = w; TG.ready(); TG.expand();
    try { TG.setHeaderColor("#FFF0F6"); TG.setBackgroundColor("#FFF0F6"); } catch (e) { }
    checkInvite(TG.initDataUnsafe && TG.initDataUnsafe.start_param);
  }
  window.__tgLoaded = initTG;
  const HOUR = 3600000;   // настоящий час в миллисекундах
  const TEST = /[?&]test\b/.test(location.search);
  // в тест-режиме своё сохранение: перевод часов не трогает настоящий прогресс и серию входов
  const SAVE = TEST ? "klava_proto_test" : "klava_proto_v1";
  const COURSE_SERIAL = "https://web.tribute.tg/s/1ddB";
  const DONATE = "https://t.me/tribute/app?startapp=dVuB";   // донат автору: в игре ничего не даёт (правило Stars)
  // Ссылка на игру в Телеграме: https://t.me/<имя_бота>/play («play» — короткое имя из /newapp в BotFather)
  const BOT_APP = "https://t.me/klavaijora_bot/play";
  const REF_BONUS = 100;

  const LIKES = [100, 145, 210, 305, 442, 641, 929, 1348, 1954, 2833];
  const HOURS = [0.5, 1, 2, 3, 4, 6, 8, 12, 16, 24];
  const FAIL = [0, 0, 0, 0, 0, 0.1, 0.2, 0.3, 0.4, 0.5];
  const STARS = [10, 15, 25, 40, 55, 75, 110, 150, 215, 305];

  const PROCS = [
    { id: "hair", name: "Волосы", icon: "💇‍♀️" },
    { id: "skin", name: "Кожа и брови", icon: "🧴" },
    { id: "teeth", name: "Зубы", icon: "🦷" },
    { id: "nose", name: "Нос", icon: "👃" },
    { id: "eyes", name: "Глаза", icon: "👓" },
  ];
  const HAIR_STYLES = [
    { id: "nest", name: "Гнездо", lv: 0 }, { id: "kare", name: "Каре", lv: 1 }, { id: "long", name: "Длинные", lv: 4 },
    { id: "waves", name: "Волны", lv: 7 }, { id: "hollywood", name: "Голливуд", lv: 10 },
  ];
  const HAIR_COLORS = [
    { id: "pink", name: "Розовый", c: "#FF8CC4", lv: 1 }, { id: "softpink", name: "Нежно-розовый", c: "#FFB3D4", lv: 1 },
    { id: "choco", name: "Шоколад", c: "#5A3A2E", lv: 2 }, { id: "blond", name: "Блонд", c: "#F3D27A", lv: 2 },
    { id: "ginger", name: "Рыжий", c: "#E8743B", lv: 3 }, { id: "black", name: "Чёрный", c: "#2B2230", lv: 3 },
    { id: "blue", name: "Голубой", c: "#7CC6F2", lv: 3 },
    { id: "berry", name: "Ягодный", c: "#B5476B", price: 30 }, { id: "straw", name: "Клубничный", c: "#FF4F79", price: 30 },
    { id: "lav", name: "Лавандовый", c: "#B79CF0", price: 30 }, { id: "mint", name: "Мятный", c: "#7FDDB9", price: 30 },
    { id: "silver", name: "Серебро", c: "#C9CED8", price: 30 },
  ];
  const NOSES = [
    { id: "pig", name: "Пятачок", lv: 0 }, { id: "drop", name: "Капелька", lv: 3 },
    { id: "button", name: "Пуговка", lv: 6 }, { id: "upturned", name: "Курносый, как в сериале", lv: 9 },
  ];
  const GLASSES = [
    { id: "tape", name: "На изоленте", lv: 0 }, { id: "square", name: "Квадратные", lv: 2 },
    { id: "round", name: "Тонкие круглые", lv: 5 }, { id: "lenses", name: "Линзы", lv: 8 },
  ];
  const FRAME_COLORS = ["#D9A08B", "#E8B931", "#2B2230", "#E84F5E", "#4F8BE8", "#FF8CC4"];
  const OUTFITS = [
    { id: "hoodie_dirty", name: "Худи с динозавром", note: "с пятном кетчупа", wow: 0 },
    { id: "hoodie", name: "Худи, чистое", wow: 5, colors: true, def: "#B9A3E6" },
    { id: "sweater", name: "Свитер", wow: 10, colors: true, def: "#F1E4C8" },
    { id: "sundress", name: "Сарафан в цветочек", wow: 20, colors: true, def: "#A8D8F0" },
    { id: "blazer", name: "Пиджак оверсайз", wow: 40, colors: true, def: "#E9B9AE" },
    { id: "polka", name: "Платье в горошек", wow: 55, colors: true, def: "#E84F5E" },
    { id: "offshoulder", name: "Платье с открытыми плечами", wow: 70, colors: true, def: "#B79CF0" },
    { id: "dress", name: "Платье миди", wow: 80, colors: true, def: "#1FA67A" },
    { id: "leather", name: "Кожанка из сериала", price: 60 },
    { id: "sequin", name: "Платье с пайетками", note: "вечернее — на свадьбу бывшего", price: 120, colors: true, def: "#E8C15A" },
  ];
  // аксессуары: по одному на голову, уши и шею
  const ACCESSORIES = [
    { slot: "head", kind: "bow", name: "Бант", wow: 15 },
    { slot: "ears", kind: "hoops", name: "Серьги-кольца", wow: 30 },
    { slot: "neck", kind: "heart", name: "Цепочка с сердечком", wow: 50 },
    { slot: "neck", kind: "pearls", name: "Жемчужное ожерелье", wow: 60 },
    { slot: "ears", kind: "pearls", name: "Жемчужные серьги", price: 30 },
    { slot: "head", kind: "hat", name: "Соломенная шляпа с Мальдив", price: 40 },
    { slot: "head", kind: "crown", name: "Корона", star: 1 },
    { slot: "head", kind: "cap", name: "Кепка режиссёра", course: true },
  ];
  const accKey = (a) => a.slot + ":" + a.kind;
  const CLOTH_COLORS = ["#B9A3E6", "#F1E4C8", "#E9B9AE", "#1FA67A", "#2EC4C4", "#FF8CC4", "#7CC6F2", "#F3D27A", "#E84F5E", "#2B2230"];
  // Награда за вход: новый день начинается в 04:00 по Москве (= 01:00 UTC, МСК без перехода на летнее время).
  // Считаем от UTC, поэтому часовой пояс телефона не важен. Время здесь настоящее, не ускоренное.
  const DAY = 86400000, RESET_UTC_MS = 1 * 3600000;
  const LOGIN = [100, 150, 200, 250, 300, 350, 400];
  const PACKS = [
    { stars: 100, gl: 100 }, { stars: 500, gl: 525 }, { stars: 1000, gl: 1100 }, { stars: 5000, gl: 5750 },
  ];
  const DEMO_TOP = [
    ["Ксюша 🌸", 100, 7], ["Лерочка", 100, 3], ["Мила_М", 96, 0], ["Настя К.", 88, 0], ["Вика 💅", 81, 0],
    ["Даша", 73, 0], ["Алина_W", 64, 0], ["Соня", 52, 0], ["Карина", 41, 0], ["Полина", 27, 0],
  ];
  const ZOYA_OK = ["Сорок лет стригу — рука не дрогнула!", "Вот, другое дело!", "Ну, Клавдия, держись: Стас упадёт!", "Красота — страшная сила!"];
  const ZOYA_FAIL = {
    hair: "Перекисью перестаралась — волосы позеленели. Ничего, перекрасим!",
    skin: "Маска из огурца оказалась маской из кабачка. Пятнами пошла!",
    teeth: "Отбеливала содой — теперь зубы светятся в темноте. Не годится.",
    nose: "Прищепку передержали. Нос как помидор — подождём, спадёт.",
    eyes: "Перепутала очки — это были мои, для чтения. Всё плывёт!",
  };

  // ---------------- состояние ----------------
  const fresh = () => ({
    likes: 300, glitter: 0, stars: 0,
    lv: { hair: 0, skin: 0, teeth: 0, nose: 0, eyes: 0 },
    pick: { hairStyle: "nest", hairColor: "#FF8CC4", nose: "pig", glasses: "tape", glassesColor: "#D9A08B", gap: true, outfit: "hoodie_dirty", outfitColor: {}, acc: {} },
    ownedColors: [], ownedOutfits: [], ownedAcc: [], salon: null, games: {},
    login: { lastDay: null, streak: 0 }, tickets: 0, timeShift: 0,
    refCode: "", refFriends: [], refBy: null,
    seen50: false, seen100: false, course: false, spent: { day: "", stars: 0 }, open: "hair",
  });
  let S;
  const isNewPlayer = !localStorage.getItem(SAVE);   // приглашение засчитывается только новому игроку
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(SAVE) || "{}")); } catch (e) { S = fresh(); }
  const save = () => localStorage.setItem(SAVE, JSON.stringify(S));
  // старые сохранения: купальник убран из игры (вернуть блёстки), кепка переехала в аксессуары
  let migrateNote = "";
  (function migrate() {
    S.pick.acc = S.pick.acc || {};
    S.ownedAcc = S.ownedAcc || [];
    // свой код для ссылки-приглашения (в настоящей игре его выдаёт сервер и привязывает к игроку)
    if (!S.refCode) S.refCode = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
    S.refFriends = S.refFriends || [];
    // смена в «Лепесток-24» переехала во вкладку «Игры»: перенести её ожидание
    S.games = S.games || {};
    if (S.shiftAt) S.games.petal = Object.assign({ best: 0 }, S.games.petal, { cd: S.shiftAt });
    delete S.shiftAt;
    if (S.pick.cap) S.pick.acc.head = "cap";
    delete S.pick.cap;
    if (S.ownedOutfits.includes("swimsuit")) {
      S.ownedOutfits = S.ownedOutfits.filter((x) => x !== "swimsuit");
      S.glitter += 60; migrateNote = "Купальник убрали из игры — вернули 60 💎";
    }
    if (!OUTFITS.some((o) => o.id === S.pick.outfit)) S.pick.outfit = "hoodie_dirty";
    save();
  })();
  let mood = "normal", moodT = 0, tab = "proc";

  const $ = (id) => document.getElementById(id);
  const fmt = (n) => n.toLocaleString("ru-RU");
  const rub = (stars) => "≈ " + fmt(stars * 2) + " ₽";
  const hoursText = (h) => (h < 1 ? Math.round(h * 60) + " мин" : h + " ч");
  const two = (n) => String(n).padStart(2, "0");
  // таймер салона: 23:59:59 или 29:59
  const clockText = (ms) => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`; };
  // сколько ждать: «2 ч 59 мин», «12 мин», «40 с»
  const waitText = (ms) => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h ? `${h} ч ${m} мин` : m ? `${m} мин` : `${s} с`; };
  const totalLv = () => Object.values(S.lv).reduce((a, b) => a + b, 0);
  const wowOf = (st) => { const t = Object.values(st.lv).reduce((a, b) => a + b, 0);
    return Math.min(100, 2 + Math.round(t / 50 * 98) + (st.pick.gap && st.lv.teeth >= 3 && t < 50 ? 1 : 0)); };
  const wow = () => wowOf(S);
  const stageName = (w) => w >= 80 ? "ЭТАП 3 · «ВАУ»" : w >= 40 ? "ЭТАП 2 · «АПГРЕЙД»" : w >= 10 ? "ЭТАП 1 · «РЕМОНТ»" : "ЭТАП 0 · «ЧУЧЕЛО»";
  const starCost = () => Math.round(200 * Math.pow(1.07, S.stars));
  // ---------------- награда за вход ----------------
  const clock = () => Date.now() + (TEST ? S.timeShift || 0 : 0);   // перевод часов только в тест-режиме (?test)
  const dayIdx = (t) => Math.floor((t - RESET_UTC_MS) / DAY);   // номер «игровых суток» с 04:00 МСК
  const nextResetAt = (t) => (dayIdx(t) + 1) * DAY + RESET_UTC_MS;
  const daysWord = (n) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? "день" : a >= 2 && a <= 4 && (b < 12 || b > 14) ? "дня" : "дней"; };
  function loginInfo() {
    const d = dayIdx(clock()), L = S.login || { lastDay: null, streak: 0 };
    const claimed = L.lastDay === d;
    const cont = L.lastDay === d - 1;
    const streakToday = claimed ? L.streak : cont ? L.streak + 1 : 1;   // какой по счёту день подряд сегодня
    return {
      d, claimed, streakToday, cycleDay: ((streakToday - 1) % 7) + 1,
      broken: !claimed && !cont && L.lastDay !== null,               // пропустил день — серия сначала
    };
  }
  function untilReset() {
    const ms = nextResetAt(clock()) - clock();
    const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
    return h ? `${h} ч ${m} мин` : m ? `${m} мин` : "меньше минуты";
  }

  const starTitle = (n) => n >= 20 ? "Икона стиля" : n >= 10 ? "Звезда Мальдив" : n >= 5 ? "Звезда Москвы" : n >= 1 ? "Звезда района" : "";

  // ---------------- отрисовка Клавы ----------------
  // параметры рисунка для любого состояния: настоящего (S) или примерки перед покупкой
  function optsOf(st, extra) {
    return Object.assign({
      hairStyle: st.pick.hairStyle, hairColor: st.pick.hairColor, skinLv: st.lv.skin, teethLv: st.lv.teeth,
      gap: st.lv.teeth < 3 ? true : st.pick.gap, nose: st.pick.nose, glasses: st.pick.glasses, glassesColor: st.pick.glassesColor,
      outfit: st.pick.outfit, outfitColor: st.pick.outfitColor[st.pick.outfit], mood: "normal", aura: st.stars,
      head: st.pick.acc.head === "cap" && !st.course ? null : st.pick.acc.head, ears: st.pick.acc.ears, neck: st.pick.acc.neck,
    }, extra || {});
  }
  function klavaOpts(extra) { return optsOf(S, Object.assign({ mood }, extra || {})); }
  function drawKlava() { $("klava").innerHTML = A.klavaSVG(klavaOpts()); }
  function setMood(m, ms) { mood = m; drawKlava(); clearTimeout(moodT); moodT = setTimeout(() => { mood = "normal"; drawKlava(); }, ms); }

  function zhora(text) {
    const w = wow();
    const pool = w >= 100 ? ["Клава — икона!", "Саянг!"] : w >= 50 ? ["Клава — красавица!", "Саянг!", "Свадьба!"] : ["Клава — чучело!", "Чучело!", "Кр-р-расота? Нет!"];
    const b = $("zhoraBubble");
    b.textContent = text || pool[Math.floor(Math.random() * pool.length)];
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  }

  function toast(t) {
    const el = $("toast"); el.textContent = t; el.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 2600);
  }

  // ---------------- HUD ----------------
  function drawHud() {
    $("likes").textContent = fmt(S.likes);
    $("glitter").textContent = fmt(S.glitter);
    const w = wow();
    $("wowPct").textContent = w + "%";
    $("wowBar").style.width = w + "%";
    $("stageName").textContent = stageName(w);
    $("ticketPill").hidden = !S.tickets;
    $("tickets").textContent = S.tickets || 0;
    $("starsPill").hidden = S.stars === 0;
    $("stars").textContent = S.stars;
    const t = starTitle(S.stars);
    $("titleBadge").hidden = !t && !S.course;
    $("titleBadge").textContent = [t ? "★ " + t : "", S.course ? "🎬 Автор" : ""].filter(Boolean).join(" · ");
  }

  function drawSalon() {
    const el = $("salonBar");
    if (!S.salon) { el.innerHTML = `<span>💺 Кресло бабы Зои свободно</span>`; return; }
    const p = PROCS.find((x) => x.id === S.salon.proc);
    const left = Math.max(0, S.salon.endsAt - Date.now());
    const cost = Math.max(5, Math.ceil(left / HOUR * 5));
    // кнопку не пересоздаём каждые полсекунды, иначе нажатие может потеряться
    if (!$("salonT")) el.innerHTML = `<span id="salonT"></span><button class="btn mini gl" id="rushBtn" data-act="rush"></button>`;
    $("salonT").innerHTML = `${p.icon} ${p.name} → ур. ${S.salon.to} · <b>${clockText(left)}</b>`;
    $("rushBtn").textContent = `Ускорить · ${cost} 💎`;
  }

  // ---------------- панели ----------------
  function chip(label, on, locked, data) {
    return `<button class="chip ${on ? "on" : ""} ${locked ? "locked" : ""}" ${data}>${locked ? "🔒 " : ""}${label}</button>`;
  }
  function swatch(c, on, locked, data, price) {
    return `<button class="sw ${on ? "on" : ""} ${locked ? "locked" : ""}" style="--c:${c}" ${data}>${price ? `<i>${price}💎</i>` : locked ? "<i>🔒</i>" : ""}</button>`;
  }

  const SKIN_ST = ["7 прыщей, круги под глазами, жирный блеск", "Прыщей меньше, блеск уходит", "Аккуратные брови, круги почти ушли", "Кожа чище", "Последний прыщик", "Чистая кожа", "Ресницы", "Ровный тон", "Сияние ✨", "Сияние ярче", "Кожа как у звезды"];
  const teethSt = (lv) => lv <= 2 ? "Жёлтые «лопатки»" : lv <= 5 ? "Белые «лопатки»" : lv <= 9 ? "Ровная белая улыбка" : "Голливуд ✨";
  function procOptions(id) {
    const lv = S.lv[id];
    if (id === "hair") {
      let h = `<div class="opt-t">Причёска</div><div class="chips">`;
      for (const st of HAIR_STYLES) h += chip(st.name + (lv < st.lv ? ` · ур. ${st.lv}` : ""), S.pick.hairStyle === st.id, lv < st.lv, `data-act="hairStyle" data-v="${st.id}"`);
      h += `</div><div class="opt-t">Цвет ${S.pick.hairStyle === "nest" ? "<small>— сначала смени гнездо на причёску</small>" : ""}</div><div class="sws">`;
      for (const c of HAIR_COLORS) {
        const owned = c.price ? S.ownedColors.includes(c.id) : lv >= c.lv;
        h += swatch(c.c, S.pick.hairStyle !== "nest" && S.pick.hairColor === c.c, !owned && !c.price, `data-act="hairColor" data-v="${c.id}" title="${c.name}"`, c.price && !owned ? c.price : 0);
      }
      return h + `</div>`;
    }
    if (id === "skin") {
      return `<div class="opt-t">Сейчас: ${SKIN_ST[lv]}</div><div class="note">💗 Веснушки и румянец остаются всегда — это фишка Клавы.</div>`;
    }
    if (id === "teeth") {
      return `<div class="opt-t">Сейчас: ${teethSt(lv)}</div>` + (lv >= 3
        ? `<label class="toggle"><input type="checkbox" data-act="gap" ${S.pick.gap ? "checked" : ""}> Оставить щербинку <small>(+1% вау, это же Клава)</small></label>`
        : `<div class="note">Щербинку можно будет оставить или убрать с 3-го уровня.</div>`);
    }
    if (id === "nose") {
      let h = `<div class="opt-t">Форма носа</div><div class="chips">`;
      for (const n of NOSES) h += chip(n.name + (lv < n.lv ? ` · ур. ${n.lv}` : ""), S.pick.nose === n.id, lv < n.lv, `data-act="nose" data-v="${n.id}"`);
      return h + `</div>`;
    }
    if (id === "eyes") {
      let h = `<div class="opt-t">Очки</div><div class="chips">`;
      for (const g of GLASSES) h += chip(g.name + (lv < g.lv ? ` · ур. ${g.lv}` : ""), S.pick.glasses === g.id, lv < g.lv, `data-act="glasses" data-v="${g.id}"`);
      h += `</div>`;
      if (S.pick.glasses === "round") {
        h += `<div class="opt-t">Цвет оправы</div><div class="sws">`;
        for (const c of FRAME_COLORS) h += swatch(c, S.pick.glassesColor === c, false, `data-act="frame" data-v="${c}"`);
        h += `</div>`;
      }
      return h;
    }
    return "";
  }

  function panelProc() {
    const w = wow();
    let h = `<div class="hint">Прототип: оплата не настоящая.</div>`;
    h += w >= 100
      ? `<div class="card star"><div class="row"><div><b>★ Сияние ${S.stars} → ${S.stars + 1}</b><div class="sub">Потолка нет. Каждая ★ — свечение, титул и рамка в топе.</div></div>
         <button class="btn gl" data-act="star">${starCost()} 💎</button></div></div>`
      : `<div class="card star locked"><b>★ Сияние</b><div class="sub">Откроется на 100% вау. Дальше прокачка бесконечная.</div></div>`;
    for (const p of PROCS) {
      const lv = S.lv[p.id], max = lv >= 10, busy = S.salon && S.salon.proc === p.id, open = S.open === p.id;
      h += `<div class="card ${open ? "open" : ""}">
        <div class="row" data-act="open" data-v="${p.id}">
          <div class="pi">${p.icon}</div>
          <div class="pn"><b>${p.name}</b><div class="dots">${Array.from({ length: 10 }, (_, i) => `<i class="${i < lv ? "on" : ""}"></i>`).join("")}</div></div>
          <div class="plv">${max ? "МАКС" : "ур. " + lv}</div>
        </div>`;
      if (!max) {
        h += `<div class="acts">
          <button class="btn zoya" data-act="zoya" data-v="${p.id}" ${S.salon ? "disabled" : ""}>
            <b>У бабы Зои</b><span>${fmt(LIKES[lv])} ❤️ · ${hoursText(HOURS[lv])}${FAIL[lv] ? ` · провал ${FAIL[lv] * 100}%` : ""}</span></button>
          <button class="btn gl" data-act="maldives" data-v="${p.id}" ${busy ? "disabled" : ""}>
            <b>Мальдивы</b><span>${STARS[lv]} 💎 · сразу, без провала</span></button>
        </div>`;
        if (S.tickets > 0) h += `<button class="btn ticket" data-act="ticket" data-v="${p.id}" ${busy ? "disabled" : ""}>🎫 Билет на Мальдивы — бесплатно <small>(есть: ${S.tickets})</small></button>`;
      }
      if (open) h += `<div class="opts">${procOptions(p.id)}</div>`;
      h += `</div>`;
    }
    return h;
  }

  function panelWardrobe() {
    const w = wow();
    let h = `<div class="hint">Одежда на вау не влияет — только на красоту. Наряды из новых серий появятся здесь на 48 часов.</div>`;
    for (const o of OUTFITS) {
      const owned = o.price ? S.ownedOutfits.includes(o.id) : w >= o.wow;
      const on = S.pick.outfit === o.id;
      h += `<div class="card ${on ? "open" : ""}"><div class="row">
        <div class="pn"><b>${o.name}</b><div class="sub">${o.note || (o.price ? "из сериала" : owned ? "доступно" : `откроется на ${o.wow}% вау`)}</div></div>
        ${on ? `<span class="tag">надето</span>` : owned ? `<button class="btn mini" data-act="wear" data-v="${o.id}">Надеть</button>`
          : o.price ? `<button class="btn mini gl" data-act="buyOutfit" data-v="${o.id}">${o.price} 💎</button>` : `<span class="tag lock">🔒 ${o.wow}%</span>`}
      </div>`;
      if (on && o.colors) {
        const cur = S.pick.outfitColor[o.id] || o.def;
        h += `<div class="opts"><div class="sws">${CLOTH_COLORS.map((c) => swatch(c, cur === c, false, `data-act="cloth" data-v="${c}"`)).join("")}</div></div>`;
      }
      h += `</div>`;
    }
    h += `<div class="hint" style="margin-top:14px"><b>Аксессуары</b> · по одному на голову, уши и шею</div>`;
    for (const a of ACCESSORIES) {
      if (a.course && !S.course) continue;   // кепка видна только купившим курс
      const key = accKey(a);
      const owned = a.course ? true : a.price ? S.ownedAcc.includes(key) : a.star ? S.stars >= a.star : w >= a.wow;
      const on = S.pick.acc[a.slot] === a.kind;
      const sub = a.course ? "бонус за курс" : a.price ? (owned ? "куплено навсегда" : "в магазине блёсток")
        : a.star ? (owned ? "за ★ Сияние" : `откроется на ★${a.star}`) : owned ? "доступно" : `откроется на ${a.wow}% вау`;
      h += `<div class="card ${on ? "open" : ""}"><div class="row">
        <div class="pn"><b>${a.name}</b><div class="sub">${sub}</div></div>
        ${on ? `<button class="btn mini" data-act="accOff" data-v="${a.slot}">Снять</button>`
          : owned ? `<button class="btn mini" data-act="acc" data-v="${key}">Надеть</button>`
          : a.price ? `<button class="btn mini gl" data-act="buyAcc" data-v="${key}">${a.price} 💎</button>`
          : `<span class="tag lock">🔒 ${a.star ? "★" + a.star : a.wow + "%"}</span>`}
      </div></div>`;
    }
    return h;
  }

  function panelEarn() {
    return `<div class="card"><div class="row" data-act="daily"><div class="pn"><b>🎁 Награда за вход</b><div class="sub" id="dailySub"></div></div>
        <button class="btn" id="dailyBtn" data-act="daily">Забрать</button></div></div>
      ${refCard()}
      <div class="card locked"><b>Скоро</b><div class="sub">Задания и голосование из новой серии — за всё лайки.</div></div>`;
  }

  // ---------------- приглашения ----------------
  const refLink = () => `${BOT_APP}?startapp=ref_${S.refCode}`;
  function refCard() {
    const n = S.refFriends.length;
    const who = n ? S.refFriends.slice(-3).map((f) => f.name).join(", ") + (n > 3 ? " и ещё " + (n - 3) : "") : "";
    return `<div class="card ref"><div class="pn"><b>👭 Пригласи подругу — +${REF_BONUS} ❤️</b>
        <div class="sub">Сердца придут, когда подруга впервые откроет игру по твоей ссылке. Без лимита.</div></div>
      <div class="reflink">${refLink().replace("https://", "")}</div>
      <div class="refbtns"><button class="btn" data-act="refShare">Отправить подругам</button><button class="btn" data-act="refCopy">Копировать</button></div>
      <div class="sub">${n ? `Пришли по ссылке: <b>${n}</b> · ты получила <b>${fmt(n * REF_BONUS)} ❤️</b><br>${who}` : "Пока никто не пришёл."}</div>
      ${TEST ? `<button class="btn mini" style="margin-top:8px" data-act="refDemo">Тест: подруга пришла по ссылке</button>` : ""}
    </div>`;
  }
  function copyText(t) {
    const done = () => toast("Ссылка скопирована");
    const old = () => {   // запасной способ для старых WebView
      const ta = document.createElement("textarea"); ta.value = t; ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("Не вышло — выдели ссылку и скопируй вручную"); }
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, old); else old();
  }
  function refShare() {
    const link = refLink(), text = "Помоги Клаве из чучела стать красоткой! Заходи по моей ссылке 💅";
    if (TG) TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(text));
    else if (navigator.share) navigator.share({ text, url: link }).catch(() => { });
    else copyText(link);
  }
  // Друг открыл игру по ссылке. В прототипе только запоминаем, кто позвал; в настоящей игре сервер
  // проверит, что игрок новый и это не он сам, начислит пригласившей +100 ❤️ и бот пришлёт ей сообщение.
  function checkInvite(param) {
    const m = /^ref_([A-Za-z0-9]+)$/.exec(param || "");
    if (!m || !S || S.refBy || m[1] === S.refCode || !isNewPlayer) return;
    S.refBy = m[1]; save();
    setTimeout(() => toast("Тебя пригласила подруга — ей придёт +" + REF_BONUS + " ❤️"), 1500);
  }
  const DEMO_FRIENDS = ["Ксюша 🌸", "Лерочка", "Мила_М", "Настя К.", "Вика 💅", "Даша", "Алина_W"];
  // обновляет только таймеры на кнопках, без перерисовки панели (иначе нажатие может потеряться)
  function updateEarn() {
    const db = $("dailyBtn");
    if (!db) return;
    const li = loginInfo();
    db.textContent = li.claimed ? "через " + untilReset() : `+${LOGIN[li.cycleDay - 1]} ❤️`;
    db.classList.toggle("ready", !li.claimed);
    $("dailySub").textContent = li.claimed
      ? `Ты заходишь ${li.streakToday} ${daysWord(li.streakToday)} подряд · новая в 04:00 МСК`
      : `День ${li.cycleDay} из 7${li.cycleDay === 7 ? " · + билет на Мальдивы 🎫" : ""}`;
  }

  function dailyModal(justGot) {
    const li = loginInfo();
    const cells = LOGIN.map((amt, i) => {
      const day = i + 1;
      const st = day < li.cycleDay || (day === li.cycleDay && li.claimed) ? "done" : day === li.cycleDay ? "today" : "";
      return `<div class="day ${st} ${day === 7 ? "d7" : ""}"><span>День ${day}</span><b>${amt} ❤️</b>${day === 7 ? "<em>+ 🎫 билет</em>" : ""}${st === "done" ? "<i>✓</i>" : ""}</div>`;
    }).join("");
    const head = li.claimed
      ? `<div class="sub">${justGot || ""}Ты заходишь <b>${li.streakToday} ${daysWord(li.streakToday)} подряд</b></div>`
      : li.broken
        ? `<div class="sub">Серия прервалась — начинаем с первого дня 💔</div>`
        : `<div class="sub">${li.streakToday > 1 ? `Ты заходишь <b>${li.streakToday} ${daysWord(li.streakToday)} подряд</b>` : "Заходи каждый день — награда растёт"}</div>`;
    const btn = li.claimed
      ? `<div class="next">Следующая награда через <b>${untilReset()}</b><br>в 04:00 по Москве</div><button class="btn big" data-act="close">Отлично</button>`
      : `<button class="btn big" data-act="claim">Забрать ${LOGIN[li.cycleDay - 1]} ❤️${li.cycleDay === 7 ? " + 🎫" : ""}</button>`;
    modal(`<div class="daily"><div class="big-t">НАГРАДА ЗА ВХОД</div>${head}<div class="days">${cells}</div>${btn}
      <div class="fine">🎫 Билет на Мальдивы — один бесплатный уровень любой процедуры, сразу и без провала.<br>Пропустишь день — серия начнётся сначала.</div>
      ${TEST ? `<button class="btn link" data-act="dayTest">⏩ Тест: перевести часы на +1 день</button>` : ""}</div>`);
  }

  function claimLogin() {
    const li = loginInfo();
    if (li.claimed) return dailyModal();
    S.login = { lastDay: li.d, streak: li.streakToday };
    const amt = LOGIN[li.cycleDay - 1];
    S.likes += amt;
    let got = `+${amt} ❤️`;
    if (li.cycleDay === 7) { S.tickets = (S.tickets || 0) + 1; got += " и 🎫 билет на Мальдивы"; zhora("Мальдивы! Мальдивы!"); }
    redraw();
    dailyModal(`<b>${got}</b><br>`);
  }

  // ---------------- игры ----------------
  const KG = window.KlavaGames, GAME_CD = 3 * HOUR;
  const gameWait = (id) => Math.max(0, ((S.games[id] || {}).cd || 0) - Date.now());
  function panelGames() {
    let h = `<div class="hint">Играй — зарабатывай лайки на процедуры у бабы Зои. Каждую игру можно повторить через 3 часа.</div><div class="games">`;
    for (const g of KG.LIST) {
      const best = (S.games[g.id] || {}).best;
      h += `<div class="gcard"><div class="gi">${g.icon}</div><b>${g.name}</b><div class="sub">${g.desc}</div>
        <div class="gm">до ${g.max} ❤️${best ? ` · рекорд ${best}` : ""}</div>
        <button class="btn" id="gb_${g.id}" data-act="play" data-v="${g.id}">Играть</button></div>`;
    }
    h += `</div>`;
    if (TEST) h += `<button class="btn mini" data-act="gamesReset" style="margin-top:4px">Тест: сбросить ожидание игр</button>`;
    return h;
  }
  function updateGames() {   // только кнопки, без перерисовки панели
    for (const g of KG.LIST) {
      const b = $("gb_" + g.id); if (!b) continue;
      const w = gameWait(g.id);
      b.disabled = w > 0; b.textContent = w > 0 ? "через " + waitText(w) : "Играть"; b.classList.toggle("ready", w <= 0);
    }
  }
  function gameEnd(id, res) {
    const g = KG.LIST.find((x) => x.id === id);
    const score = Math.max(0, Math.min(g.max, Math.round(res.score || 0)));
    const old = (S.games[id] || {}).best || 0;
    S.games[id] = { cd: Date.now() + GAME_CD, best: Math.max(old, score) };
    S.likes += score; save();
    modal(`<div class="shop"><div class="big-t">${res.title}</div>
      <div class="sub">${res.text}: <b>+${score} ❤️</b>${score > old && old ? "<br>🏆 Новый рекорд!" : ""}</div>
      <div class="fine">Снова сыграть в «${g.name}» можно через 3 ч. Пока попробуй другие игры!</div>
      <button class="btn big" data-act="close">Забрать</button></div>`);
    if (score >= g.max * 0.7) zhora("Кр-р-расота!");
    redraw();
  }

  function panelTop() {
    const me = ["Ты" + (S.course ? " 🎬" : ""), wow(), S.stars, true];
    const rows = DEMO_TOP.map((r) => [...r, false]).concat([me]).sort((a, b) => b[2] - a[2] || b[1] - a[1]);
    let h = `<div class="hint">Демо-игроки, чтобы почувствовать рейтинг.</div><div class="card">`;
    rows.forEach((r, i) => {
      h += `<div class="top ${r[3] ? "me" : ""}"><span class="n">${i + 1}</span><span class="who">${r[0]}</span><span class="w">${r[2] ? "★" + r[2] : r[1] + "%"}</span></div>`;
    });
    return h + `</div><div class="card locked"><b>⚔️ Битва образов</b><div class="sub">Скоро: две Клавы, голосуешь А или Б — как в сериале.</div></div>`;
  }

  function panelAbout() {
    return `<div class="card about"><b>Клаву нарисовала нейросеть</b><div class="sub">И сериал, и эту игру. Хочешь так же?</div>
        <button class="btn big" data-act="course">🎬 Хочу свой мультсериал</button>
        <button class="btn big" disabled>🎮 Хочу свою игру · скоро</button>
        <div class="note">За курс — кепка режиссёра, значок «Автор» и 5 000 ❤️.</div></div>
      <div class="card"><div class="row"><div class="pn"><b>Проверить бонус</b><div class="sub">В игре бонус придёт сам после покупки в Tribute.</div></div>
        <button class="btn mini" data-act="courseDemo" ${S.course ? "disabled" : ""}>${S.course ? "получен" : "Я купила (демо)"}</button></div></div>
      <div class="card"><div class="row"><div class="pn"><b>💝 Поддержать автора</b><div class="sub">Донат через Tribute. В игре ничего не даёт — просто спасибо за Клаву.</div></div>
        <button class="btn mini" data-act="donate">Поддержать</button></div></div>
      <div class="card"><div class="row"><div class="pn"><b>Начать заново</b><div class="sub">Сбросить прототип к «Чучелу»</div></div>
        <button class="btn mini" data-act="reset">Сбросить</button></div></div>`;
  }

  function drawPanel() {
    const f = { proc: panelProc, wardrobe: panelWardrobe, games: panelGames, earn: panelEarn, top: panelTop, about: panelAbout }[tab];
    $("panel").innerHTML = f();
    if (tab === "earn") updateEarn();
    if (tab === "games") updateGames();
    document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  }
  function redraw() { drawKlava(); drawHud(); drawSalon(); drawPanel(); save(); }

  // ---------------- модальные окна ----------------
  function modal(html, cls) {
    const m = $("modal");
    m.className = "modal " + (cls || "");
    m.innerHTML = `<div class="sheet">${html}</div>`;
    m.hidden = false;
  }
  function closeModal() { $("modal").hidden = true; $("modal").innerHTML = ""; }

  function resultModal(p, ok, to, where) {
    const pic = A.klavaSVG(klavaOpts({ mood: ok ? "sparkle" : "wide" }));
    modal(`<div class="res ${ok ? "ok" : "fail"}">
      <div class="big-t">${ok ? "ГОТОВО!" : "ПРОВАЛ!"}</div>
      <div class="mini-k">${pic}</div>
      <div class="sub">${ok ? `${p.name} — уровень ${to}` : `${p.name}: лайки сгорели, уровень остался`}</div>
      <div class="say"><b>${where === "zoya" ? "ЗОЯ" : "САЛОН НА МАЛЬДИВАХ"}:</b> ${where === "ticket" ? "Билет принят! Без очереди и без провалов ✨" : where === "maldives" ? "Без очереди и без провалов ✨" : ok ? ZOYA_OK[Math.floor(Math.random() * ZOYA_OK.length)] : ZOYA_FAIL[p.id]}</div>
      <button class="btn big" data-act="close">${ok ? "Красота!" : "Ну Зоя…"}</button></div>`);
  }

  function milestone(kind) {
    const isHalf = kind === 50;
    const lines = isHalf
      ? [["ЗОЯ", "Сорок лет стригу — такого не видела. Кто тебя рисует?"], ["КЛАВА", "Нейросеть! И меня, и эту игру. Хочешь, научу?"]]
      : [["СТАС", "Клава?.. Это… ты?!"], ["КЛАВА", "Я. Сделали меня вы, а нарисовала нейросеть. Хочешь свою историю — ссылка ниже."]];
    const body = S.course
      ? `<div class="say"><b>КЛАВА:</b> Ты теперь тоже автор! Держи кепку режиссёра. Жду твой сериал!</div><button class="btn big" data-act="close">Ура!</button>`
      : `${lines.map(([w, t]) => `<div class="say"><b>${w}:</b> ${t}</div>`).join("")}
        <button class="btn big dark" data-act="course">🎬 Хочу свой мультсериал</button>
        <button class="btn big dark" disabled>🎮 Хочу свою игру · скоро</button>
        <div class="fine">За курс — образ «Режиссёр» и 5 000 ❤️ в подарок</div>
        <button class="btn link" data-act="close">Потом, я пока крашусь 💅</button>`;
    modal(`<div class="ms">
      <div class="cap2"><span class="w">${isHalf ? "ПОЛОВИНА" : "КЛАВА"}</span><span class="p">${isHalf ? "ПУТИ" : "НА СТО"}</span></div>
      <div class="mini-k">${A.klavaSVG(klavaOpts({ mood: "sparkle" }))}</div>${body}</div>`, "stripes");
  }

  function checkMilestones() {
    const w = wow();
    if (w >= 100 && !S.seen100) { S.seen100 = true; S.seen50 = true; save(); setTimeout(() => milestone(100), 900); zhora("Клава — икона!"); return; }
    if (w >= 50 && !S.seen50) { S.seen50 = true; save(); setTimeout(() => milestone(50), 900); zhora("Клава — красавица!"); }
  }

  // ---------------- магазин блёсток (демо) ----------------
  function shop(need) {
    modal(`<div class="shop"><div class="big-t">💎 БЛЁСТКИ</div>
      ${need ? `<div class="sub">Не хватает ${need} 💎</div>` : `<div class="sub">Покупаются за звёзды Telegram</div>`}
      ${PACKS.map((p, i) => `<button class="pack" data-act="pack" data-v="${i}"><b>${fmt(p.gl)} 💎</b>${p.gl > p.stars ? `<em>+${fmt(p.gl - p.stars)} бонус</em>` : ""}<span>${fmt(p.stars)} ⭐ · ${rub(p.stars)}</span></button>`).join("")}
      <div class="fine">Прототип: оплата не настоящая, звёзды не списываются.</div>
      <button class="btn link" data-act="close">Закрыть</button></div>`);
  }
  function confirmPack(i, sure) {
    const p = PACKS[i];
    const today = new Date().toDateString();
    if (S.spent.day !== today) S.spent = { day: today, stars: 0 };
    if (!sure && S.spent.stars + p.stars > 1000) {
      modal(`<div class="shop"><div class="big-t">ТОЧНО?</div>
        <div class="sub">Сегодня уже ${fmt(S.spent.stars)} ⭐ (${rub(S.spent.stars)}). С этой покупкой будет ${fmt(S.spent.stars + p.stars)} ⭐ (${rub(S.spent.stars + p.stars)}).</div>
        <button class="btn big" data-act="packSure" data-v="${i}">Да, покупаю</button><button class="btn link" data-act="close">Не сейчас</button></div>`);
      return;
    }
    modal(`<div class="shop"><div class="big-t">ОПЛАТА</div>
      <div class="sub">Ты получишь <b>${fmt(p.gl)} 💎</b> сразу после оплаты.<br>Покупка окончательная.</div>
      <button class="btn big gl" data-act="pay" data-v="${i}">Оплатить ${fmt(p.stars)} ⭐ (демо)</button>
      <button class="btn link" data-act="close">Отмена</button></div>`);
  }

  // ---------------- предпросмотр перед покупкой за блёстки ----------------
  // Игрок видит «Сейчас → После», что изменится, цену и сколько останется. Купить — только отсюда.
  let pendingBuy = null;
  const copyS = () => JSON.parse(JSON.stringify(S));
  function previewBuy(o) {
    pendingBuy = o.run;
    const enough = S.glitter >= o.cost;
    modal(`<div class="pv"><div class="pv-t">${o.title}</div>
      <div class="pv-k"><div class="pv-c"><div class="pv-l">Сейчас</div>${A.klavaSVG(o.before)}</div><div class="pv-a">→</div>
        <div class="pv-c after"><div class="pv-l">После покупки</div>${A.klavaSVG(o.after)}</div></div>
      <ul class="pv-list">${o.lines.filter(Boolean).map((l) => `<li>${l}</li>`).join("")}</ul>
      <div class="pv-price">Цена: <b>${fmt(o.cost)} 💎</b> <span>(${rub(o.cost)})</span><br>
        ${enough ? `У тебя ${fmt(S.glitter)} 💎 → останется <b>${fmt(S.glitter - o.cost)} 💎</b>` : `У тебя ${fmt(S.glitter)} 💎 — не хватает <b>${fmt(o.cost - S.glitter)} 💎</b>`}</div>
      ${enough ? `<button class="btn big gl" data-act="confirmBuy">Купить за ${fmt(o.cost)} 💎</button>`
        : `<button class="btn big gl" data-act="needGl" data-v="${o.cost - S.glitter}">Пополнить блёстки</button>`}
      <button class="btn link" data-act="close">Не сейчас</button></div>`);
  }
  const rushCost = () => Math.max(5, Math.ceil((S.salon.endsAt - Date.now()) / HOUR * 5));
  function previewLevel(id, kind) {   // kind: "maldives" — сразу и без провала; "rush" — ускорить работу Зои
    const p = PROCS.find((x) => x.id === id);
    const from = S.lv[id], T = copyS(), unl = applyLevel(T, id);
    const cost = kind === "rush" ? rushCost() : STARS[from];
    previewBuy({
      title: kind === "rush" ? "УСКОРИТЬ ЗОЮ" : "САЛОН НА МАЛЬДИВАХ",
      before: optsOf(S), after: optsOf(T, { mood: "sparkle" }), cost,
      lines: [`${p.icon} <b>${p.name}: ур. ${from} → ${from + 1}</b>`, unl && "Откроется: " + unl, levelNote(id, from + 1),
        `Вау: ${wowOf(S)}% → <b>${wowOf(T)}%</b>`,
        kind === "rush" && FAIL[from] ? `⚠️ Это ускорение работы Зои — провал всё равно возможен (${FAIL[from] * 100}%). Без провала — только Мальдивы.`
          : kind === "rush" ? "Готово сразу, провала на этом уровне нет ✨" : "Готово сразу и без провала ✨"],
      run: () => kind === "rush" ? (S.salon && spend(rushCost()) && finishSalon()) : (spend(STARS[S.lv[id]]) && levelUp(id, "maldives")),
    });
  }

  function spend(gl) {
    if (S.glitter < gl) { shop(gl - S.glitter); return false; }
    S.glitter -= gl; return true;
  }

  // ---------------- действия ----------------
  // поднимает уровень в переданном состоянии (настоящем или копии для предпросмотра), возвращает, что открылось
  function applyLevel(st, id) {
    st.lv[id]++;
    const lv = st.lv[id];
    let unlocked = "";
    if (id === "hair") {
      const hs = HAIR_STYLES.find((x) => x.lv === lv && x.id !== "nest");
      if (lv === 1) { st.pick.hairStyle = "kare"; st.pick.hairColor = "#FF8CC4"; unlocked = "Каре и цвета"; }
      else if (hs) { st.pick.hairStyle = hs.id; unlocked = hs.name; }
      const cols = HAIR_COLORS.filter((c) => c.lv === lv && lv > 1);
      if (cols.length) unlocked = (unlocked ? unlocked + ", " : "") + "цвета: " + cols.map((c) => c.name.toLowerCase()).join(", ");
    }
    if (id === "nose") { const n = NOSES.find((x) => x.lv === lv); if (n) { st.pick.nose = n.id; unlocked = n.name; } }
    if (id === "eyes") { const g = GLASSES.find((x) => x.lv === lv); if (g) { st.pick.glasses = g.id; unlocked = g.name; } }
    return unlocked;
  }
  // что увидит игрок на новом уровне — для предпросмотра
  function levelNote(id, lv) {
    if (id === "skin") return "Кожа: " + SKIN_ST[lv];
    if (id === "teeth") return "Зубы: " + teethSt(lv);
    const list = id === "hair" ? HAIR_STYLES.filter((x) => x.id !== "nest") : id === "nose" ? NOSES : id === "eyes" ? GLASSES : [];
    const next = list.find((x) => x.lv > lv);
    return next ? `Дальше: «${next.name}» на ур. ${next.lv}` : "";
  }

  function levelUp(id, where) {
    const unlocked = applyLevel(S, id);
    const lv = S.lv[id];
    if (unlocked) setTimeout(() => toast("Открыто: " + unlocked), 300);
    setMood("sparkle", 2500);
    zhora();
    redraw();
    resultModal(PROCS.find((p) => p.id === id), true, lv, where);
  }

  function finishSalon() {
    const s = S.salon; S.salon = null;
    const p = PROCS.find((x) => x.id === s.proc);
    if (Math.random() < FAIL[s.from]) {
      setMood("wide", 2500); zhora("Чучело! Чучело!"); redraw(); resultModal(p, false, s.from, "zoya");
    } else levelUp(s.proc, "zoya");
  }

  function act(a, v, el) {
    switch (a) {
      case "open": S.open = S.open === v ? "" : v; drawPanel(); save(); break;
      case "zoya": {
        if (S.salon) return toast("Кресло занято — Зоя одна.");
        const lv = S.lv[v];
        if (S.likes < LIKES[lv]) return toast(`Не хватает ${fmt(LIKES[lv] - S.likes)} ❤️ — заработай во вкладке «Игры»`);
        S.likes -= LIKES[lv];
        S.salon = { proc: v, from: lv, to: lv + 1, endsAt: Date.now() + HOURS[lv] * HOUR };
        zhora(); redraw(); break;
      }
      case "maldives": if (S.lv[v] < 10) previewLevel(v, "maldives"); break;
      case "rush": if (S.salon) previewLevel(S.salon.proc, "rush"); break;
      case "star": {
        const T = copyS(); T.stars++;
        previewBuy({ title: "★ СИЯНИЕ", before: optsOf(S), after: optsOf(T, { mood: "sparkle" }), cost: starCost(),
          lines: [`<b>★ ${S.stars} → ${T.stars}</b>`, `Титул: <b>${starTitle(T.stars)}</b>`, "Свечение вокруг Клавы ярче, рамка в топе"],
          run: () => { if (spend(starCost())) { S.stars++; setMood("sparkle", 2500); zhora("Сияешь!"); toast("★ " + S.stars + " · " + starTitle(S.stars)); redraw(); } } });
        break;
      }
      case "confirmBuy": { const f = pendingBuy; pendingBuy = null; closeModal(); if (f) f(); break; }
      case "needGl": shop(+v); break;
      case "hairStyle": if (el.classList.contains("locked")) return toast("Откроется на этом уровне волос"); S.pick.hairStyle = v; redraw(); break;
      case "hairColor": {
        const c = HAIR_COLORS.find((x) => x.id === v);
        if (S.pick.hairStyle === "nest") return toast("Сначала выбери причёску — гнездо не красится");
        if (c.price && !S.ownedColors.includes(c.id)) {
          return previewBuy({ title: "НОВЫЙ ЦВЕТ", before: optsOf(S), after: optsOf(S, { hairColor: c.c, mood: "happy" }), cost: c.price,
            lines: [`Цвет волос <b>«${c.name}»</b>`, "Твой навсегда: перекрашивайся в него бесплатно сколько угодно"],
            run: () => { if (spend(c.price)) { S.ownedColors.push(c.id); S.pick.hairColor = c.c; toast("Цвет «" + c.name + "» твой навсегда"); setMood("happy", 1200); redraw(); } } });
        }
        else if (!c.price && S.lv.hair < c.lv) return toast("Откроется на " + c.lv + " уровне волос");
        S.pick.hairColor = c.c; setMood("happy", 1200); redraw(); break;
      }
      case "nose": if (el.classList.contains("locked")) return toast("Ещё рано — прокачай нос"); S.pick.nose = v; redraw(); break;
      case "glasses": if (el.classList.contains("locked")) return toast("Ещё рано — прокачай глаза"); S.pick.glasses = v; redraw(); break;
      case "frame": S.pick.glassesColor = v; redraw(); break;
      case "wear": S.pick.outfit = v; setMood("happy", 1200); redraw(); break;
      case "buyOutfit": {
        const o = OUTFITS.find((x) => x.id === v);
        previewBuy({ title: "ПРИМЕРКА", before: optsOf(S), after: optsOf(S, { outfit: o.id, outfitColor: S.pick.outfitColor[o.id] || o.def, mood: "happy" }), cost: o.price,
          lines: [`<b>${o.name}</b>`, o.note, o.colors && "Цвет можно менять — 10 вариантов", "Навсегда в гардеробе"],
          run: () => { if (spend(o.price)) { S.ownedOutfits.push(v); S.pick.outfit = v; setMood("sparkle", 2000); redraw(); } } });
        break;
      }
      case "cloth": S.pick.outfitColor[S.pick.outfit] = v; redraw(); break;
      case "acc": { const [slot, kind] = v.split(":"); S.pick.acc[slot] = kind; setMood("happy", 1200); redraw(); break; }
      case "accOff": delete S.pick.acc[v]; redraw(); break;
      case "buyAcc": {
        const a = ACCESSORIES.find((x) => accKey(x) === v);
        previewBuy({ title: "ПРИМЕРКА", before: optsOf(S), after: optsOf(S, { [a.slot]: a.kind, mood: "happy" }), cost: a.price,
          lines: [`<b>${a.name}</b>`, a.slot === "head" ? "Шляпа и кепка прячут гнездо" : "", "Навсегда в гардеробе, снять и надеть — бесплатно"],
          run: () => { if (spend(a.price)) { S.ownedAcc.push(v); S.pick.acc[a.slot] = a.kind; setMood("sparkle", 2000); toast("«" + a.name + "» — навсегда в гардеробе"); redraw(); } } });
        break;
      }
      case "play": if (gameWait(v) > 0) return toast("Эта игра отдыхает — попробуй другую"); KG.play(v); break;
      case "gamesReset": for (const k in S.games) S.games[k].cd = 0; save(); updateGames(); toast("Все игры снова доступны"); break;
      case "daily": dailyModal(); break;
      case "claim": claimLogin(); break;
      case "dayTest": S.timeShift = (S.timeShift || 0) + DAY; save(); redraw(); dailyModal(); break;
      case "ticket": if ((S.tickets || 0) > 0 && S.lv[v] < 10) { S.tickets--; levelUp(v, "ticket"); } break;
      case "course": if (TG) TG.openLink(COURSE_SERIAL); else window.open(COURSE_SERIAL, "_blank"); break;
      case "donate": if (TG) TG.openTelegramLink(DONATE); else window.open(DONATE, "_blank"); break;
      case "refShare": refShare(); break;
      case "refCopy": copyText(refLink()); break;
      case "refDemo": {
        const name = DEMO_FRIENDS[S.refFriends.length % DEMO_FRIENDS.length];
        S.refFriends.push({ name, at: Date.now() }); S.likes += REF_BONUS;
        zhora("Подружка! Подружка!"); toast(`${name} пришла по твоей ссылке: +${REF_BONUS} ❤️`); redraw(); break;
      }
      case "courseDemo": S.course = true; S.pick.acc.head = "cap"; S.likes += 5000; closeModal(); toast("Бонус за курс: кепка режиссёра, «Автор» и 5 000 ❤️"); redraw(); break;
      case "reset": if (confirm("Сбросить прототип к «Чучелу»?")) { S = fresh(); closeModal(); tab = "proc"; redraw(); zhora("Клава — чучело!"); } break;
      case "pack": confirmPack(+v, false); break;
      case "packSure": confirmPack(+v, true); break;
      case "pay": { const p = PACKS[+v]; S.glitter += p.gl; S.spent.stars += p.stars; closeModal(); toast(`+${fmt(p.gl)} 💎`); redraw(); break; }
      case "close": closeModal(); checkMilestones(); break;
    }
  }

  // ---------------- события ----------------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (t && !t.disabled) { act(t.dataset.act, t.dataset.v, t); return; }
    const tb = e.target.closest(".tabs button");
    if (tb) { tab = tb.dataset.tab; drawPanel(); }
  });
  document.addEventListener("change", (e) => {
    if (e.target.dataset.act === "gap") { S.pick.gap = e.target.checked; redraw(); }
  });
  $("glitterBtn").addEventListener("click", () => shop(0));
  $("zhora").addEventListener("click", () => zhora());
  $("klava").addEventListener("click", () => setMood("happy", 1200));

  setInterval(() => {
    if (S.salon && Date.now() >= S.salon.endsAt && $("modal").hidden) finishSalon();
    else if (S.salon) drawSalon();
    if (tab === "earn") updateEarn();
    if (tab === "games") updateGames();
    markDaily();
  }, 500);

  // красная точка на вкладке «Лайки», когда награда за вход готова (в т. ч. если 04:00 наступило при открытой игре)
  function markDaily() {
    const b = document.querySelector('.tabs button[data-tab="earn"]');
    if (b) b.classList.toggle("dot", !loginInfo().claimed);
  }

  KG.init({ modal, closeModal, toast, zhora, onEnd: gameEnd });
  initTG();
  if (TEST) { const m = /[?&]ref=([A-Za-z0-9]+)/.exec(location.search); if (m) checkInvite("ref_" + m[1]); }
  $("zhora").innerHTML = A.zhoraSVG();
  redraw();
  markDaily();
  zhora(wow() >= 50 ? undefined : "Клава — чучело!");
  if (!loginInfo().claimed) setTimeout(() => { if ($("modal").hidden) dailyModal(); }, 500);
  if (migrateNote) setTimeout(() => toast(migrateNote), 900);
})();

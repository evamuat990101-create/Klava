// «Клава: из чучела в красотки» — прототип экрана преображения.
// Время настоящее: «2 мин» в салоне — это реальные 2 минуты. Все процедуры можно делать одновременно.
// Оплата: в Телеграме — настоящие звёзды (ссылки на счета PAY_LINKS создаёт бот, папка bot/).
// Пока PAY_LINKS пустой или открыт ?test — оплата демо, звёзды не списываются.
// Игра не ходит ни на какой свой сервер: оплата, подарки и сохранения идут через сам Телеграм.
(function () {
  const A = window.KlavaArt;
  // звуки и голоса (sound.js); если файла нет — игра просто молчит
  const SND = window.KlavaSound || { sfx() { }, voice() { return 0; }, pick() { }, seq() { }, loop() { }, setMuted() { }, isMuted: () => true };
  const SAL = window.KlavaSalon;
  let TG = null;   // Telegram WebApp, если игра открыта внутри Телеграма (скрипт грузится асинхронно)
  function initTG() {
    const w = window.Telegram && window.Telegram.WebApp;
    if (TG || !w || w.platform === "unknown") return;
    TG = w; TG.ready(); TG.expand();
    try { TG.setHeaderColor("#FFF0F6"); TG.setBackgroundColor("#FFF0F6"); } catch (e) { }
    cloudSync().then(() => { applyGift(); checkInvite(TG.initDataUnsafe && TG.initDataUnsafe.start_param); hit(true); });
    if (adOn()) { drawPanel(); setTimeout(() => adLoad().catch(() => { }), 3000); }   // скрипт рекламы — заранее, чтобы ролик открывался быстрее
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
  const BOT_CHAT = "https://t.me/klavaijora_bot";   // приглашения идут через чат с ботом: так бот узнаёт, кто кого позвал
  const REF_BONUS = 100;
  // Реклама за награду — сеть AdsGram (adsgram.ai). Игрок сам жмёт кнопку во вкладке «Бонусы»;
  // досмотрел ролик до конца — +AD_REWARD 💎. AD_PER_DAY — сколько роликов за игровые сутки (с 04:00 МСК), 0 — без лимита.
  // AD_BLOCK — номер блока «Reward» из кабинета partner.adsgram.ai. Пусто — кнопки нет.
  // Ссылка https://t.me/klavaijora_bot/play?startapp=adtest показывает тестовый ролик AdsGram (он не оплачивается).
  const AD_BLOCK = "63434";
  const AD_SDK = "https://sad.adsgram.ai/js/sad.min.js";
  const AD_REWARD = 1, AD_PER_DAY = 0;
  // Счётчик игроков для /stats у владельца бота: при запуске игра шлёт боту подписанный Телеграмом initData и «вау».
  // Ответ не нужен: не дошло (например, Cloudflare в России тормозит) — игра работает как обычно.
  const BOT_API = "https://klava-bot.klavaijora.workers.dev";
  const HIT_URL = BOT_API + "/hit";
  const TOP_URL = BOT_API + "/top";   // настоящий топ игроков (тоже у бота); не загрузился — игра работает, топ покажет «нет связи»
  // Ссылки на счета в звёздах, по одной на пакет. Их выдаёт бот (bot/worker.js → /setup). Пусто — оплата демо.
  const PAY_LINKS = {"gl100":"https://t.me/$-G06CTgaiEh1FwAA6h_zusYDbZA","gl525":"https://t.me/$u1SlcTgaiEh2FwAA82hQEHLcgJA","gl1100":"https://t.me/$0SuohDgaiEh3FwAA3XXtZsML1BE","gl5750":"https://t.me/$M6QXWzgaiEh4FwAAu23eeDk4Xig"};
  const LIVE = !TEST && !!PAY_LINKS.gl100;   // настоящий запуск: настоящая оплата, без демо-кнопок
  // Открытый ключ бота. Подарки (сердца за подругу, блёстки, если окно оплаты закрылось) приходят
  // кнопкой от бота с подписью; игра проверяет её этим ключом, подделать подарок нельзя.
  const GIFT_KEY = {"kty": "EC", "crv": "P-256", "x": "Oxz3FSpRorWVZFTaNBsgiIcniWt8KOTp4iO84Leoe04", "y": "_nwVHKhg3yOA3fE5KH7Ys2wH6jlnqy7qXDsW_icG4u4"};
  const GIFT = new URLSearchParams(location.search).get("gift");
  const TERMS_URL = new URL("terms.html", location.href).href;

  const LIKES = [100, 145, 210, 305, 442, 641, 929, 1348, 1954, 2833];
  // время у Зои в минутах: 2, 5, 10 и дальше вдвое больше с каждым уровнем
  const MINS = [2, 5, 10, 20, 40, 80, 160, 320, 640, 1280];
  const MIN = 60000;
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
  // id совпадают с PACKS в bot/worker.js
  const PACKS = [
    { id: "gl100", stars: 100, gl: 100 }, { id: "gl525", stars: 500, gl: 525 },
    { id: "gl1100", stars: 1000, gl: 1100 }, { id: "gl5750", stars: 5000, gl: 5750 },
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
    ownedColors: [], ownedOutfits: [], ownedAcc: [], jobs: {}, games: {},
    scene: "room", ownedScenes: [], zhoraWear: "", ownedZhora: [], makeup: {}, home: null,
    login: { lastDay: null, streak: 0 }, tickets: 0, timeShift: 0,
    refCode: "", refFriends: [], refBy: null,
    seen50: false, seen100: false, course: false, spent: { day: "", stars: 0 }, open: "hair",
    pays: [], claimed: [], savedAt: 0,   // покупки за звёзды, забранные подарки, время сохранения (для облака)
  });
  let S;
  const isNewPlayer = !localStorage.getItem(SAVE);   // приглашение засчитывается только новому игроку
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(SAVE) || "{}")); } catch (e) { S = fresh(); }
  const body = () => { const t = S.savedAt; S.savedAt = 0; const j = JSON.stringify(S); S.savedAt = t; return j; };
  let lastJson = isNewPlayer ? "" : body();
  let cloud = null, cloudMeta = null, cloudReady = false, cloudBusy = false, cloudDirty = false, cloudTimer = 0;   // облако Телеграма, см. cloudSync
  function save() {
    const j = body();
    if (j === lastJson) return;
    lastJson = j; S.savedAt = Date.now();
    localStorage.setItem(SAVE, JSON.stringify(S));
    cloudSoon();
  }
  // старые сохранения: купальник убран из игры (вернуть блёстки), кепка переехала в аксессуары
  let migrateNote = "";
  function migrate() {
    S.pick.acc = S.pick.acc || {};
    S.ownedAcc = S.ownedAcc || [];
    // свой код для ссылки-приглашения (в настоящей игре его выдаёт сервер и привязывает к игроку)
    if (!S.refCode) S.refCode = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
    S.refFriends = S.refFriends || [];
    // смена в «Лепесток-24» переехала во вкладку «Игры»: перенести её ожидание
    S.games = S.games || {};
    delete S.shiftAt;
    for (const k in S.games) delete S.games[k].cd;   // игры теперь без ожидания
    if (!S.gamesV2) {   // заработок в играх стал втрое меньше — старые рекорды пересчитать так же
      for (const k in S.games) S.games[k].best = Math.round((S.games[k].best || 0) / 3);
      S.gamesV2 = true;
    }
    // одно кресло → все процедуры параллельно: перенести работу, что уже шла
    S.jobs = S.jobs || {};
    if (S.salon) {   // старая работа шла по старому времени (часы) — сократить до нового
      const j = S.salon, OLD_H = [0.5, 1, 2, 3, 4, 6, 8, 12, 16, 24];
      const startAt = j.endsAt - OLD_H[j.from] * HOUR;
      S.jobs[j.proc] = { from: j.from, to: j.to, startAt, endsAt: Math.min(j.endsAt, startAt + MINS[j.from] * MIN) };
    }
    delete S.salon;
    S.scene = S.scene || "room"; S.ownedScenes = S.ownedScenes || [];
    S.zhoraWear = S.zhoraWear || ""; S.ownedZhora = S.ownedZhora || [];
    S.makeup = S.makeup || {};
    if (S.pick.cap) S.pick.acc.head = "cap";
    delete S.pick.cap;
    if (S.ownedOutfits.includes("swimsuit")) {
      S.ownedOutfits = S.ownedOutfits.filter((x) => x !== "swimsuit");
      S.glitter += 60; migrateNote = "Купальник убрали из игры — вернули 60 💎";
    }
    if (!OUTFITS.some((o) => o.id === S.pick.outfit)) S.pick.outfit = "hoodie_dirty";
    S.pays = S.pays || []; S.claimed = S.claimed || [];
    save();
  }
  migrate();
  let mood = "normal", moodT = 0, tab = "proc", wtab = "clothes";

  const $ = (id) => document.getElementById(id);
  const fmt = (n) => n.toLocaleString("ru-RU");
  const rub = (stars) => "≈ " + fmt(stars * 2) + " ₽";
  // «2 мин», «1 ч 20 мин», «21 ч 20 мин»
  const minText = (m) => m < 60 ? m + " мин" : Math.floor(m / 60) + " ч" + (m % 60 ? " " + (m % 60) + " мин" : "");
  const two = (n) => String(n).padStart(2, "0");
  // таймер салона: 23:59:59 или 29:59
  const clockText = (ms) => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`; };
  // коротко для полоски Зои: «2ч39» или «4:05»
  const shortClock = (ms) => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return h ? `${h}ч${two(m)}` : `${m}:${two(s % 60)}`; };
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
      makeup: st.makeup,
    }, extra || {});
  }
  function klavaOpts(extra) { return optsOf(S, Object.assign({ mood }, extra || {})); }
  function drawKlava() { $("klava").innerHTML = A.klavaSVG(klavaOpts()); }
  function setMood(m, ms) { mood = m; drawKlava(); clearTimeout(moodT); moodT = setTimeout(() => { mood = "normal"; drawKlava(); }, ms); }

  // Жора: фраза в облачке, подпрыгивает; облачко само прячется через 5 с
  const ZH_SCENE = { room: "Дом! Дом!", salon: "Зоя! Зоя!", kiosk: "Цветочки! Цветочки!", park: "Гулять! Гулять!",
    city: "Москва! Москва!", maldives: "Мальдивы! Мальдивы!", wedding: "Горько! Горько!" };
  const hungry = () => SAL && SAL.need("food") < 30;
  function zhora(text) {
    const w = wow();
    let pool = w >= 100 ? ["Клава — икона!", "Саянг!"] : w >= 50 ? ["Клава — красавица!", "Саянг!", "Свадьба!"] : ["Клава — чучело!", "Чучело!", "Кр-р-расота? Нет!"];
    pool.push(ZH_SCENE[S.scene] || "Саянг!");
    if (Object.keys(S.jobs).some((id) => !jobLeft(id))) pool.push("Готово! Готово!");
    if (S.zhoraWear) pool.push("Жор-р-ра кр-р-расавчик!");
    if (hungry()) pool = ["Есть хочу! Есть хочу!", "Есть хочу! Есть хочу!", "Клава, покор-р-рми!"];
    const b = $("zhoraBubble");
    b.textContent = text || pool[Math.floor(Math.random() * pool.length)];
    b.classList.remove("pop", "off"); void b.offsetWidth; b.classList.add("pop");
    const zw = document.querySelector(".zhora-wrap");
    zw.classList.remove("hop"); void zw.offsetWidth; zw.classList.add("hop");
    clearTimeout(zhora.h); zhora.h = setTimeout(() => zw.classList.remove("hop"), 700);   // потом снова тихо покачивается
    clearTimeout(zhora.t); zhora.t = setTimeout(() => b.classList.add("off"), 5000);
  }
  const drawZhora = () => { $("zhora").innerHTML = A.zhoraSVG(S.zhoraWear); markHungry(); };
  const markHungry = () => document.querySelector(".zhora-wrap").classList.toggle("hungry", !!hungry());
  // Жора говорит голосом, только когда его потрогали (сам по себе — молча, чтобы не надоедал)
  const ZH_VOICE = { "Клава — чучело!": "z_chuchelo", "Клава — красавица!": "z_krasavica", "Готово! Готово!": "z_ready",
    "Горько! Горько!": "z_gorko", "Кр-р-расота!": "z_beauty", "Жор-р-ра кр-р-расавчик!": "z_beauty" };
  function zhoraTalk(text) {
    zhora(text);
    const v = ZH_VOICE[$("zhoraBubble").textContent];
    if (v) SND.voice(v, 0.15); else SND.sfx("squawk", { rate: 0.95 + Math.random() * 0.15 });
  }
  // фон сцены перерисовываем только при смене (иначе анимации начинались бы заново)
  function drawScene(fade) {
    const el = $("scene");
    el.innerHTML = window.KlavaScenes.svg(S.scene);
    if (fade) { el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); }
  }

  function toast(t) {
    const el = $("toast"); el.textContent = t; el.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 2600);
  }
  function haptic(kind) {   // вибрация в Телеграме: light / success / error
    try {
      const h = TG && TG.HapticFeedback; if (!h) return;
      if (kind === "light") h.impactOccurred("light"); else h.notificationOccurred(kind);
    } catch (e) { }
  }

  // ---------------- живые эффекты ----------------
  const inGame = () => document.body.classList.contains("gs-on");
  // всплывающая надпись «+30 ❤️» у счётчика
  function floatText(anchor, text, good) {
    const r = anchor.getBoundingClientRect(), d = document.createElement("div");
    d.className = "floaty " + (good ? "good" : "bad"); d.textContent = text;
    d.style.left = r.left + r.width / 2 + "px"; d.style.top = r.bottom + 4 + "px";
    document.body.appendChild(d); setTimeout(() => d.remove(), 1500);
  }
  // конфетти по всему экрану
  function confetti(n) {
    const box = document.createElement("div"); box.className = "confetti";
    const cols = ["#FF5FA2", "#FFD84D", "#7FDDB9", "#7CC6F2", "#B79CF0", "#FFFFFF"], H = window.innerHeight + 40;
    for (let i = 0; i < (n || 46); i++) {
      const c = document.createElement("i");
      c.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};width:${6 + Math.random() * 6}px;height:${8 + Math.random() * 8}px`;
      box.appendChild(c);
      if (c.animate) c.animate([{ transform: "translate(0,0) rotate(0deg)" },
        { transform: `translate(${Math.random() * 120 - 60}px,${H}px) rotate(${Math.random() * 900 - 450}deg)` }],
        { duration: 1500 + Math.random() * 1300, delay: Math.random() * 350, easing: "cubic-bezier(.2,.5,.5,1)", fill: "forwards" });
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 3400);
  }
  // сердечки из точки касания
  function hearts(x, y) {
    const E = ["❤️", "💖", "✨", "💕", "💗"];
    for (let i = 0; i < 7; i++) {
      const s = document.createElement("span"); s.className = "fx"; s.textContent = E[i % E.length];
      s.style.left = x + "px"; s.style.top = y + "px"; document.body.appendChild(s);
      const dx = Math.random() * 120 - 60, dy = -60 - Math.random() * 80;
      if (s.animate) s.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.2)`, opacity: 0 }],
        { duration: 900 + Math.random() * 300, easing: "ease-out", fill: "forwards" });
      setTimeout(() => s.remove(), 1300);
    }
  }

  // ---------------- HUD ----------------
  const shown = { likes: null, glitter: null };
  function countTo(key, val) {   // число «добегает» до нового значения, рядом всплывает разница
    const el = $(key), old = shown[key], pill = el.closest(".pill");
    shown[key] = val;
    if (old === null || old === val) { el.textContent = fmt(val); return; }
    floatText(pill, (val > old ? "+" : "−") + fmt(Math.abs(val - old)) + (key === "likes" ? " ❤️" : " 💎"), val > old);
    pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump");
    const t0 = performance.now();
    cancelAnimationFrame(countTo[key]);
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(old + (val - old) * e));
      if (k < 1) countTo[key] = requestAnimationFrame(step);
    };
    countTo[key] = requestAnimationFrame(step);
  }
  function drawHud() {
    if (inGame()) return;   // пока открыта игра, счётчик стоит — «+N ❤️» всплывёт, когда вернёшься к Клаве
    countTo("likes", S.likes);
    countTo("glitter", S.glitter);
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

  // ---------------- работы у Зои (все процедуры параллельно) ----------------
  const jobLeft = (id) => S.jobs[id] ? Math.max(0, S.jobs[id].endsAt - Date.now()) : 0;
  const jobPct = (id) => { const j = S.jobs[id]; return Math.min(100, Math.max(0, (Date.now() - j.startAt) / (j.endsAt - j.startAt) * 100)); };
  const rushCost = (id) => Math.max(5, Math.ceil(jobLeft(id) / HOUR * 5));
  const jobIds = () => PROCS.map((p) => p.id).filter((id) => S.jobs[id]);
  const jobSig = () => jobIds().map((id) => id + (jobLeft(id) ? "" : "!")).join(",");
  function drawSalon(force) {
    const el = $("salonBar"), ids = jobIds(), sig = jobSig();
    // кнопки пересоздаём только когда что-то поменялось, иначе нажатие может потеряться
    if (force || el.dataset.sig !== sig) {
      el.dataset.sig = sig;
      el.innerHTML = !ids.length ? `<span class="sl-free">💺 Зоя свободна — улучшай всё сразу, были бы ❤️</span>`
        : `<span class="sl-l">✂️${ids.length < 4 ? " У Зои" : ""}</span><div class="sl-jobs">${ids.map((id) => {
          const p = PROCS.find((x) => x.id === id), r = !jobLeft(id);
          return `<button class="sj ${r ? "ready" : ""}" data-act="${r ? "collect" : "jobGo"}" data-v="${id}">${p.icon}<b id="sj_${id}">${r ? "Забрать!" : shortClock(jobLeft(id))}</b></button>`;
        }).join("")}</div>`;
    }
    for (const id of ids) { const b = $("sj_" + id); if (b && jobLeft(id)) b.textContent = shortClock(jobLeft(id)); }
  }
  function updateProcTimers() {   // таймеры и полоски на карточках, без перерисовки панели
    for (const id of jobIds()) {
      if (!jobLeft(id)) continue;
      const t = $("jt_" + id); if (!t) continue;
      t.textContent = clockText(jobLeft(id));
      $("jp_" + id).style.width = jobPct(id) + "%";
      $("jr_" + id).textContent = `⚡ Ускорить · ${rushCost(id)} 💎`;
    }
  }
  const announced = new Set();
  let jobsSeen = null;
  function updateJobs() {
    const sig = jobSig();
    const newly = jobIds().filter((id) => !jobLeft(id) && !announced.has(id));
    newly.forEach((id) => announced.add(id));
    if (newly.length && jobsSeen !== null) {   // готово прямо сейчас — позвать игрока
      const p = PROCS.find((x) => x.id === newly[0]);
      toast(newly.length > 1 ? `Зоя закончила ${newly.length} процедуры — забери!` : `${p.icon} ${p.name}: готово — забери у Зои!`);
      zhora("Готово! Готово!"); haptic("success");
      SND.sfx("ding"); SND.voice("z_ready", 0.5);
    }
    if (sig !== jobsSeen) {
      drawSalon(true);
      // карточки перерисуем, когда закроется окно (иначе на них останется старый таймер)
      if (tab !== "proc" || $("modal").hidden) { jobsSeen = sig; if (tab === "proc") drawPanel(); }
    } else { drawSalon(); if (tab === "proc") updateProcTimers(); }
    const pb = document.querySelector('.tabs button[data-tab="proc"]');
    if (pb) pb.classList.toggle("dot", jobIds().some((id) => !jobLeft(id)));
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
    let h = `<div class="hint">Улучшай всё сразу — у Зои хватит рук на все процедуры, были бы ❤️.${LIVE ? "" : " Прототип: оплата не настоящая."}</div>`;
    h += w >= 100
      ? `<div class="card star"><div class="row"><div><b>★ Сияние ${S.stars} → ${S.stars + 1}</b><div class="sub">Потолка нет. Каждая ★ — свечение, титул и рамка в топе.</div></div>
         <button class="btn gl" data-act="star">${starCost()} 💎</button></div></div>`
      : `<div class="card star locked"><b>★ Сияние</b><div class="sub">Откроется на 100% вау. Дальше прокачка бесконечная.</div></div>`;
    for (const p of PROCS) {
      const lv = S.lv[p.id], max = lv >= 10, job = S.jobs[p.id], busy = !!job, open = S.open === p.id;
      h += `<div class="card ${open ? "open" : ""}">
        <div class="row" data-act="open" data-v="${p.id}">
          <div class="pi">${p.icon}</div>
          <div class="pn"><b>${p.name}</b><div class="dots">${Array.from({ length: 10 }, (_, i) => `<i class="${i < lv ? "on" : ""}"></i>`).join("")}</div></div>
          <div class="plv">${max ? "МАКС" : "ур. " + lv}</div>
        </div>`;
      if (job && !jobLeft(p.id)) {
        h += `<button class="btn big pulse" data-act="collect" data-v="${p.id}">✨ Зоя закончила — забрать ур. ${job.to}</button>`;
      } else if (job) {
        h += `<div class="job"><div class="job-l"><span>✂️ Зоя работает → ур. ${job.to}</span><b id="jt_${p.id}">${clockText(jobLeft(p.id))}</b></div>
          <div class="jbar"><i id="jp_${p.id}" style="width:${jobPct(p.id)}%"></i></div>
          <button class="btn mini gl" id="jr_${p.id}" data-act="rush" data-v="${p.id}">⚡ Ускорить · ${rushCost(p.id)} 💎</button></div>`;
      } else if (!max) {
        const poor = S.likes < LIKES[lv];
        h += `<div class="acts">
          <button class="btn zoya ${poor ? "poor" : ""}" data-act="zoya" data-v="${p.id}">
            <b>У бабы Зои</b><span><em>${fmt(LIKES[lv])} ❤️</em> · ⏱ ${minText(MINS[lv])}${FAIL[lv] ? ` · провал ${FAIL[lv] * 100}%` : ""}</span></button>
          <button class="btn gl" data-act="maldives" data-v="${p.id}">
            <b>Мальдивы</b><span>${STARS[lv]} 💎 · сразу, без провала</span></button>
        </div>`;
        if (S.tickets > 0) h += `<button class="btn ticket" data-act="ticket" data-v="${p.id}">🎫 Билет на Мальдивы — бесплатно <small>(есть: ${S.tickets})</small></button>`;
      }
      if (open) h += `<div class="opts">${procOptions(p.id)}</div>`;
      h += `</div>`;
    }
    return h;
  }

  const WTABS = [["clothes", "👗", "Одежда"], ["acc", "💍", "Аксессуары"], ["scenes", "🖼", "Фоны"], ["zhora", "🦜", "Жора"]];
  function panelWardrobe() {
    let h = `<div class="subtabs">${WTABS.map(([k, i, n]) => `<button class="${wtab === k ? "on" : ""}" data-act="wtab" data-v="${k}"><i>${i}</i>${n}</button>`).join("")}</div>`;
    if (wtab === "scenes") return h + panelScenes();
    if (wtab === "zhora") return h + panelZhora();
    const w = wow();
    if (wtab === "clothes") {
      h += `<div class="hint">Одежда на вау не влияет — только на красоту. Наряды из новых серий появятся здесь на 48 часов.</div>`;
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
      return h;
    }
    h += `<div class="hint">По одному на голову, уши и шею.</div>`;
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
  // фоны сцены — за ❤️, навсегда
  const KS = window.KlavaScenes;
  const sceneOwned = (sc) => !sc.price || S.ownedScenes.includes(sc.id);
  function panelScenes() {
    let h = `<div class="hint">Куда отправить Клаву? Фон покупается за ❤️ один раз — и навсегда твой.</div><div class="scenes">`;
    for (const sc of KS.LIST) {
      const on = S.scene === sc.id, owned = sceneOwned(sc);
      h += `<div class="scn ${on ? "on" : ""}"><div class="scn-th">${KS.svg(sc.id, { still: true })}</div>
        <b>${sc.name}</b><div class="sub">${sc.desc}</div>
        ${on ? `<span class="tag">✓ сейчас</span>` : owned ? `<button class="btn mini" data-act="scene" data-v="${sc.id}">Выбрать</button>`
          : `<button class="btn mini ${S.likes >= sc.price ? "ready" : ""}" data-act="buyScene" data-v="${sc.id}">${fmt(sc.price)} ❤️</button>`}</div>`;
    }
    return h + `</div>`;
  }
  // наряды для Жоры — за ❤️, навсегда
  const ZHORA_WEAR = [
    { id: "bow", name: "Бабочка", note: "как у жениха на свадьбе", price: 400 },
    { id: "glasses", name: "Тёмные очки", note: "Жора — звезда района", price: 900 },
    { id: "party", name: "Праздничный колпак", note: "Жора готов к вечеринке", price: 1500 },
    { id: "crown", name: "Корона", note: "король всех попугаев", price: 2500 },
  ];
  function panelZhora() {
    let h = `<div class="hint">Жора тоже хочет красоты! Наряд покупается за ❤️ навсегда, надевать и снимать — бесплатно.</div>`;
    for (const z of ZHORA_WEAR) {
      const on = S.zhoraWear === z.id, owned = S.ownedZhora.includes(z.id);
      h += `<div class="card ${on ? "open" : ""}"><div class="row"><div class="zh-th">${A.zhoraSVG(z.id)}</div>
        <div class="pn"><b>${z.name}</b><div class="sub">${z.note}</div></div>
        ${on ? `<button class="btn mini" data-act="zoff">Снять</button>` : owned ? `<button class="btn mini" data-act="zwear" data-v="${z.id}">Надеть</button>`
          : `<button class="btn mini ${S.likes >= z.price ? "ready" : ""}" data-act="buyZhora" data-v="${z.id}">${fmt(z.price)} ❤️</button>`}</div></div>`;
    }
    return h;
  }

  function panelEarn() {
    return `<div class="card"><div class="row" data-act="daily"><div class="pn"><b>🎁 Награда за вход</b><div class="sub" id="dailySub"></div></div>
        <button class="btn" id="dailyBtn" data-act="daily">Забрать</button></div></div>
      ${adCard()}
      ${refCard()}
      <div class="card locked"><b>Скоро</b><div class="sub">Задания и голосование из новой серии — за всё лайки.</div></div>`;
  }

  // ---------------- реклама за награду (AdsGram) ----------------
  // Работает только внутри Телеграма: AdsGram узнаёт игрока по данным Телеграма.
  const adOn = () => !!AD_BLOCK && !!TG && !!TG.initData;
  const adDebug = () => !!(TG && TG.initDataUnsafe && TG.initDataUnsafe.start_param === "adtest");
  const adsToday = () => S.ads && S.ads.day === dayIdx(clock()) ? S.ads.n : 0;   // сколько роликов досмотрено сегодня
  const adsLeft = () => AD_PER_DAY ? AD_PER_DAY - adsToday() : Infinity;
  let adCtl = null, adSdk = null, adBusy = false, adWhy = "";
  // скрипт AdsGram грузим сами и не сразу: если он медленный или заблокирован, игра от этого не тормозит
  function adLoad() {
    if (window.Adsgram) return Promise.resolve();
    if (!adSdk) adSdk = new Promise((ok, no) => {
      const s = document.createElement("script");
      const fail = () => { adSdk = null; s.remove(); no(new Error("sdk")); };
      const tm = setTimeout(fail, 15000);
      s.src = AD_SDK; s.async = true;
      s.onload = () => { clearTimeout(tm); window.Adsgram ? ok() : fail(); };
      s.onerror = () => { clearTimeout(tm); fail(); };
      document.head.appendChild(s);
    });
    return adSdk;
  }
  function adController() {
    if (adCtl) return adCtl;
    adCtl = window.Adsgram.init({ blockId: AD_BLOCK, debug: adDebug() });
    // по событиям понимаем, почему ролик не засчитался
    adCtl.addEventListener("onSkip", () => { adWhy = "skip"; });
    adCtl.addEventListener("onBannerNotFound", () => { adWhy = "none"; });
    adCtl.addEventListener("onNonStopShow", () => { adWhy = "nonstop"; });
    adCtl.addEventListener("onTooLongSession", () => { adWhy = "long"; });
    adCtl.addEventListener("onError", () => { adWhy = adWhy || "error"; });
    return adCtl;
  }
  function adCard() {
    if (!adOn()) return "";
    const left = adsLeft();
    const btn = adBusy ? `<button class="btn" disabled>Загружаю…</button>`
      : left > 0 ? `<button class="btn ready" data-act="ad">+${AD_REWARD} 💎</button>` : `<button class="btn" disabled>в 04:00</button>`;
    const n = adsToday();
    const sub = !AD_PER_DAY ? `Досмотри ролик до конца — получишь +${AD_REWARD} 💎. Смотри сколько хочешь${n ? ` · сегодня уже ${n}` : ""}`
      : left > 0 ? `Досмотри ролик до конца — получишь +${AD_REWARD} 💎. Осталось сегодня: ${left} из ${AD_PER_DAY}`
      : `На сегодня всё. Новые ролики — в 04:00 по Москве`;
    return `<div class="card"><div class="row"><div class="pn"><b>🎬 Посмотри рекламу</b><div class="sub">${sub}</div></div>${btn}</div></div>`;
  }
  function watchAd() {
    if (adBusy || !adOn()) return;
    if (adsLeft() <= 0) return toast("На сегодня всё — новые ролики в 04:00 по Москве");
    adBusy = true; adWhy = ""; drawPanel();
    const guard = setTimeout(() => { adBusy = false; drawPanel(); }, 120000);   // на случай, если ролик так и не ответил
    adLoad()
      .then(() => adController().show())
      .then((r) => {
        if (r && r.done === false) throw r;
        const d = dayIdx(clock());
        S.ads = { day: d, n: (S.ads && S.ads.day === d ? S.ads.n : 0) + 1 };
        S.glitter += AD_REWARD;
        SND.sfx("sparkle"); haptic("success"); zhora("Блёстки! Блёстки!");
        const left = adsLeft();
        toast(`+${AD_REWARD} 💎 за рекламу · ${!AD_PER_DAY ? `сегодня: ${adsToday()}` : left > 0 ? `осталось сегодня: ${left}` : "на сегодня всё"}`);
      })
      .catch((r) => {
        const why = adWhy || (r && r.message === "sdk" ? "sdk" : "error");
        toast({
          skip: `Ролик закрыт раньше времени — 💎 дают только за досмотренный до конца`,
          none: "Сейчас роликов нет — загляни чуть позже",
          nonstop: "Слишком много рекламы подряд — передохни пару минут",
          long: "Перезапусти игру, чтобы смотреть рекламу дальше",
          sdk: "Реклама не загрузилась — проверь интернет и попробуй ещё раз",
        }[why] || "Реклама не показалась — попробуй ещё раз позже");
      })
      .finally(() => { clearTimeout(guard); adBusy = false; redraw(); });
  }

  // ---------------- приглашения ----------------
  const myId = () => TG && TG.initDataUnsafe && TG.initDataUnsafe.user ? TG.initDataUnsafe.user.id : 0;
  // в настоящей игре ссылка ведёт в чат с ботом: подруга жмёт «Старт», бот проверяет, что она новенькая,
  // и присылает пригласившей кнопку «Забрать +100 ❤️»
  const refLink = () => LIVE && myId() ? `${BOT_CHAT}?start=ref_${myId().toString(36)}` : `${BOT_APP}?startapp=ref_${S.refCode}`;
  function refCard() {
    const n = S.refFriends.length;
    const who = n ? S.refFriends.slice(-3).map((f) => f.name).join(", ") + (n > 3 ? " и ещё " + (n - 3) : "") : "";
    return `<div class="card ref"><div class="pn"><b>👭 Пригласи подругу — +${REF_BONUS} ❤️</b>
        <div class="sub">${LIVE ? "Когда подруга впервые откроет игру по твоей ссылке, бот пришлёт тебе кнопку «Забрать +100 ❤️». Без лимита." : "Сердца придут, когда подруга впервые откроет игру по твоей ссылке. Без лимита."}</div></div>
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
    askWrite();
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
    setTimeout(() => toast("Тебя пригласила подруга 💌"), 1500);
  }
  // чтобы бот мог прислать «Забрать +100 ❤️», ему нужно разрешение писать игроку
  function askWrite() {
    try {
      const u = TG && TG.initDataUnsafe && TG.initDataUnsafe.user;
      if (LIVE && u && !u.allows_write_to_pm && TG.isVersionAtLeast("6.9")) TG.requestWriteAccess();
    } catch (e) { }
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
    S.likes += amt; SND.sfx("coins");
    let got = `+${amt} ❤️`;
    if (li.cycleDay === 7) { S.tickets = (S.tickets || 0) + 1; got += " и 🎫 билет на Мальдивы"; zhora("Мальдивы! Мальдивы!"); }
    redraw();
    dailyModal(`<b>${got}</b><br>`);
  }

  // ---------------- игры ----------------
  const KG = window.KlavaGames;
  function panelGames() {
    let h = `<div class="hint">Играй сколько хочешь — без ожидания. Лайки трать у бабы Зои, на фоны для Клавы и наряды для Жоры.</div><div class="games">`;
    for (const g of KG.LIST) {
      const best = (S.games[g.id] || {}).best;
      h += `<div class="gcard" data-act="play" data-v="${g.id}"><div class="gi">${g.icon}</div><b>${g.name}</b><div class="sub">${g.desc}</div>
        <div class="gm">до ${g.max} ❤️${best ? ` · рекорд ${best}` : ""}</div>
        <button class="btn ready" data-act="play" data-v="${g.id}">▶ Играть</button></div>`;
    }
    return h + `</div>`;
  }
  // игра закончилась: лайки сразу в копилку, счётчик «добежит», когда игрок вернётся к Клаве
  function gameEnd(id, hearts) {
    const g = KG.LIST.find((x) => x.id === id);
    const got = Math.max(0, Math.min(g.max, Math.round(hearts || 0)));
    const old = (S.games[id] || {}).best || 0;
    S.games[id] = { best: Math.max(old, got), plays: ((S.games[id] || {}).plays || 0) + 1 };
    S.likes += got; save();
    if (got >= g.max * 0.5) haptic("success");
    const record = got > old && old > 0;
    SND.sfx(got >= g.max * 0.5 ? "fanfare" : got > 0 ? "coins" : "sad_trombone", { vol: 0.5 });
    if (record) SND.voice("k_record", 0.7);
    return { got, best: Math.max(old, got), record, max: g.max };
  }
  function gameClosed(got) {
    SND.sfx("whoosh", { vol: 0.4 });
    redraw();
    if (got >= 1) zhora(got >= 30 ? "Кр-р-расота!" : "Лайки! Лайки!");
  }

  // ---------------- настоящий топ ----------------
  // Игра отправляет боту свой «вау» и ★ (с подписью Телеграма) и получает топ-50. Последний топ хранится
  // на телефоне, чтобы вкладка открывалась сразу; обновляем не чаще раза в 30 с.
  const TOP_KEY = "klava_top_v1";
  let topData = null;
  try { topData = JSON.parse(localStorage.getItem(TOP_KEY) || "null"); } catch (e) { }
  let topAt = 0, topBusy = false, topErr = false;
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const scoreText = (stars, w) => stars ? "★" + stars : w + "%";
  function loadTop(force, hide) {
    if (!LIVE || !TG || !TG.initData || topBusy) return;
    if (!force && Date.now() - topAt < 30000) return;
    topBusy = true; topErr = false;
    const ctl = window.AbortController ? new AbortController() : null;
    const tm = setTimeout(() => { if (ctl) ctl.abort(); }, 9000);
    const body = { d: TG.initData, w: wow(), s: S.stars };
    if (hide === 0 || hide === 1) body.h = hide;
    fetch(TOP_URL, { method: "POST", body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then((j) => {
        topData = Object.assign(j, { at: Date.now() }); topAt = Date.now();
        try { localStorage.setItem(TOP_KEY, JSON.stringify(topData)); } catch (e) { }
        if (hide === 1) toast("Тебя больше не видно в топе 🙈");
        if (hide === 0) toast("Ты снова в топе 👀");
      })
      .catch(() => { topErr = true; topAt = Date.now() - 20000; })   // без связи: следующая попытка не раньше чем через 10 с
      .finally(() => { clearTimeout(tm); topBusy = false; if (tab === "top") drawPanel(); });
  }
  const BATTLE_CARD = `<div class="card locked"><b>⚔️ Битва образов</b><div class="sub">Скоро: две Клавы, голосуешь А или Б — как в сериале.</div></div>`;
  function panelTopLive() {
    if (!TG || !TG.initData) return `<div class="hint">Топ игроков виден, когда игра открыта в Телеграме.</div>` + BATTLE_CARD;
    loadTop(false);
    const d = topData;
    const retry = `<button class="btn mini" data-act="topReload" ${topBusy ? "disabled" : ""}>${topBusy ? "Обновляю…" : "Обновить"}</button>`;
    if (!d) {
      return `<div class="card"><div class="row"><div class="pn"><b>🏆 Топ игроков</b><div class="sub">${topErr ? "Не получилось загрузить. Проверь интернет и попробуй ещё раз." : "Загружаю…"}</div></div>${topErr ? retry : ""}</div></div>` + BATTLE_CARD;
    }
    const mins = Math.floor((Date.now() - d.at) / 60000);
    const state = topBusy ? "Обновляю…" : topErr ? "Не обновился — нет связи." : mins >= 1 ? `Обновлён ${mins} мин назад.` : "Только что обновлён.";
    let h = `<div class="card"><div class="row"><div class="pn"><b>🏆 Топ игроков</b><div class="sub">Всего в рейтинге: ${d.total}. ${state}</div></div>${retry}</div></div><div class="card">`;
    if (!d.top.length) h += `<div class="sub">Пока здесь никого.</div>`;
    d.top.forEach((r, i) => {
      h += `<div class="top ${r.me ? "me" : ""}"><span class="n">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span><span class="who">${esc(r.n)}${r.me ? " · ты" : ""}</span><span class="w">${scoreText(r.s, r.w)}</span></div>`;
    });
    h += `</div>`;
    const me = d.me || {};
    if (me.hidden === 2) {
      h += `<div class="card"><div class="sub">Тебя убрали из топа. Если это ошибка — напиши боту /paysupport.</div></div>`;
    } else if (me.hidden === 1) {
      h += `<div class="card"><div class="row"><div class="pn"><b>Тебя не видно в топе</b><div class="sub">Другие игроки не видят твоё имя и счёт.</div></div><button class="btn mini" data-act="topHide" data-v="0">Показать меня</button></div></div>`;
    } else {
      if (!d.top.some((r) => r.me)) {
        const last = d.top[d.top.length - 1];
        h += `<div class="card"><div class="sub">Ты пока не в топ-${d.top.length}: у тебя ${scoreText(S.stars, wow())}${last ? `, а у ${d.top.length}-го места — ${scoreText(last.s, last.w)}` : ""}. Улучшай Клаву у бабы Зои!</div></div>`;
      }
      h += `<div class="card"><div class="row"><div class="pn"><b>В топе видно твоё имя из Телеграма</b><div class="sub">Имя и первую букву фамилии.</div></div><button class="btn mini" data-act="topHide" data-v="1">Скрыть меня</button></div></div>`;
    }
    return h + BATTLE_CARD;
  }

  function panelTop() {
    if (LIVE) return panelTopLive();
    const me = ["Ты" + (S.course ? " 🎬" : ""), wow(), S.stars, true];
    const rows = DEMO_TOP.map((r) => [...r, false]).concat([me]).sort((a, b) => b[2] - a[2] || b[1] - a[1]);
    let h = `<div class="hint">${LIVE ? "Это пример. Настоящий топ игроков появится скоро." : "Демо-игроки, чтобы почувствовать рейтинг."}</div><div class="card">`;
    rows.forEach((r, i) => {
      h += `<div class="top ${r[3] ? "me" : ""}"><span class="n">${i + 1}</span><span class="who">${r[0]}</span><span class="w">${r[2] ? "★" + r[2] : r[1] + "%"}</span></div>`;
    });
    return h + `</div><div class="card locked"><b>⚔️ Битва образов</b><div class="sub">Скоро: две Клавы, голосуешь А или Б — как в сериале.</div></div>`;
  }

  function panelAbout() {
    return `<div class="card about"><b>Клаву нарисовала нейросеть</b><div class="sub">И сериал, и эту игру. Хочешь так же?</div>
        <button class="btn big" data-act="course">🎬 Хочу свой мультсериал</button>
        <button class="btn big" disabled>🎮 Хочу свою игру · скоро</button>
        ${LIVE ? "" : `<div class="note">За курс — кепка режиссёра, значок «Автор» и 5 000 ❤️.</div>`}</div>
      ${LIVE ? "" : `<div class="card"><div class="row"><div class="pn"><b>Проверить бонус</b><div class="sub">В игре бонус придёт сам после покупки в Tribute.</div></div>
        <button class="btn mini" data-act="courseDemo" ${S.course ? "disabled" : ""}>${S.course ? "получен" : "Я купила (демо)"}</button></div></div>`}
      <div class="card"><div class="row"><div class="pn"><b>💝 Поддержать автора</b><div class="sub">Донат через Tribute. В игре ничего не даёт — просто спасибо за Клаву.</div></div>
        <button class="btn mini" data-act="donate">Поддержать</button></div></div>
      <div class="card"><div class="row"><div class="pn"><b>📜 Правила и помощь</b><div class="sub">Вопрос по оплате — команда /paysupport в боте.</div></div>
        <button class="btn mini" data-act="terms">Открыть</button></div></div>
      ${LIVE ? "" : `<div class="card"><div class="row"><div class="pn"><b>Начать заново</b><div class="sub">Сбросить прототип к «Чучелу»</div></div>
        <button class="btn mini" data-act="reset">Сбросить</button></div></div>`}`;
  }

  function drawPanel() {
    const f = { proc: panelProc, wardrobe: panelWardrobe, games: panelGames, earn: panelEarn, top: panelTop, about: panelAbout }[tab];
    $("panel").innerHTML = f();
    if (tab === "earn") updateEarn();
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
        ${LIVE ? "" : `<div class="fine">За курс — образ «Режиссёр» и 5 000 ❤️ в подарок</div>`}
        <button class="btn link" data-act="close">Потом, я пока крашусь 💅</button>`;
    modal(`<div class="ms">
      <div class="cap2"><span class="w">${isHalf ? "ПОЛОВИНА" : "КЛАВА"}</span><span class="p">${isHalf ? "ПУТИ" : "НА СТО"}</span></div>
      <div class="mini-k">${A.klavaSVG(klavaOpts({ mood: "sparkle" }))}</div>${body}</div>`, "stripes");
  }

  function checkMilestones() {
    const w = wow();
    if (w >= 100 && !S.seen100) { S.seen100 = true; S.seen50 = true; save(); setTimeout(() => { milestone(100); SND.sfx("fanfare"); }, 900); zhora("Клава — икона!"); return; }
    if (w >= 50 && !S.seen50) { S.seen50 = true; save(); setTimeout(() => { milestone(50); SND.sfx("fanfare"); SND.voice("z_krasavica", 1.2); }, 900); zhora("Клава — красавица!"); }
  }

  // ---------------- магазин блёсток ----------------
  function shop(need) {
    modal(`<div class="shop"><div class="big-t">💎 БЛЁСТКИ</div>
      ${need ? `<div class="sub">Не хватает ${need} 💎</div>` : `<div class="sub">Покупаются за звёзды Telegram</div>`}
      ${PACKS.map((p, i) => `<button class="pack" data-act="pack" data-v="${i}"><b>${fmt(p.gl)} 💎</b>${p.gl > p.stars ? `<em>+${fmt(p.gl - p.stars)} бонус</em>` : ""}<span>${fmt(p.stars)} ⭐ · ${rub(p.stars)}</span></button>`).join("")}
      <div class="fine">${LIVE ? `Оплата звёздами Telegram. Покупая, ты соглашаешься с <u data-act="terms">правилами</u>.` : "Прототип: оплата не настоящая, звёзды не списываются."}</div>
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
      ${LIVE ? `<div class="fine">Нажимая «Оплатить», ты соглашаешься с <u data-act="terms">правилами игры</u>.</div>` : ""}
      <button class="btn big gl" data-act="pay" data-v="${i}">Оплатить ${fmt(p.stars)} ⭐${LIVE ? "" : " (демо)"}</button>
      <button class="btn link" data-act="close">Отмена</button></div>`);
  }

  // оплата: окно оплаты открывает сам Телеграм (openInvoice), блёстки начисляются, когда он скажет «paid».
  // Если окно закрылось раньше, бот пришлёт кнопку «Не пришли? Забрать» (см. applyGift).
  function pay(p) {
    closeModal();
    if (!LIVE) { grant(p, true); return; }
    if (!TG || !TG.openInvoice || !TG.isVersionAtLeast("6.1")) {
      modal(`<div class="shop"><div class="big-t">ТОЛЬКО В ТЕЛЕГРАМЕ</div>
        <div class="sub">Блёстки покупаются за звёзды внутри Телеграма. Открой игру в боте @klavaijora_bot.</div>
        <button class="btn link" data-act="close">Понятно</button></div>`);
      return;
    }
    TG.openInvoice(PAY_LINKS[p.id], (status) => {
      if (status === "paid") grant(p, false);
      else if (status === "failed") toast("Оплата не прошла, звёзды не списались");
      else if (status === "pending") toast("Оплата ещё идёт. Если блёстки не придут — бот пришлёт кнопку «Забрать»");
    });
  }
  function grant(p, demo) {
    S.glitter += p.gl; S.spent.stars += p.stars;
    if (!demo) { S.pays.push({ p: p.id, t: Date.now(), r: null }); S.pays = S.pays.slice(-100); }
    save(); if (!demo) cloudPush();
    SND.sfx("kaching"); SND.voice("k_yay", 0.35); haptic("success"); confetti(40); toast(`+${fmt(p.gl)} 💎`); redraw();
  }

  // ---------------- подарки от бота (подписанная ссылка ?gift=...) ----------------
  const b64d = (x) => Uint8Array.from(atob(x.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((x.length + 3) % 4)), (c) => c.charCodeAt(0));
  async function readGift(tok) {
    try {
      const [d, sig] = tok.split(".");
      const key = await crypto.subtle.importKey("jwk", GIFT_KEY, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
      const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, b64d(sig), new TextEncoder().encode(d));
      return ok ? JSON.parse(new TextDecoder().decode(b64d(d))) : null;
    } catch (e) { return null; }
  }
  async function applyGift() {
    if (!GIFT) return;
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { }   // чтобы не открывать подарок при перезагрузке
    const g = await readGift(GIFT);
    if (!g) { toast("Подарок не открылся: ссылка повреждена"); return; }
    if (g.to !== myId()) { toast("Этот подарок для другого игрока"); return; }
    const id = g.k + ":" + (g.k === "r" ? g.f : g.r);
    if (S.claimed.includes(id)) { toast(g.k === "p" ? "Эта покупка уже в игре ✅" : "Этот подарок уже забран ✅"); return; }
    if (g.k === "r") {
      S.refFriends.push({ name: g.n, at: g.t * 1000, id: g.f }); S.likes += REF_BONUS;
      zhora("Подружка! Подружка!"); SND.sfx("coins"); confetti(30); toast(`${g.n} — по твоей ссылке: +${REF_BONUS} ❤️`);
    } else if (g.k === "p") {
      // окно оплаты уже начислило эту покупку? Ищем такую же без номера, ближайшую по времени (±30 мин)
      let twin = null;
      for (const x of S.pays) if (!x.r && x.p === g.p && Math.abs(x.t - g.t * 1000) < 30 * MIN && (!twin || Math.abs(x.t - g.t * 1000) < Math.abs(twin.t - g.t * 1000))) twin = x;
      if (twin) { twin.r = g.r; toast("Эта покупка уже в игре ✅"); }
      else { S.glitter += g.g; S.pays.push({ p: g.p, t: g.t * 1000, r: g.r }); SND.sfx("kaching"); confetti(40); toast(`+${fmt(g.g)} 💎`); }
    } else if (g.k === "a") {   // подарок от автора игры (/gift в боте)
      const h = Math.max(0, Math.min(1e6, Math.floor(Number(g.h) || 0))), gl = Math.max(0, Math.min(1e5, Math.floor(Number(g.g) || 0)));
      S.likes += h; S.glitter += gl;
      SND.sfx("tada"); confetti(50);
      toast(`🎁 Подарок: ${[h ? "+" + fmt(h) + " ❤️" : "", gl ? "+" + fmt(gl) + " 💎" : ""].filter(Boolean).join(" ")}`);
    } else return;
    S.claimed.push(id); S.claimed = S.claimed.slice(-500); S.pays = S.pays.slice(-100);
    save(); cloudPush(); redraw();
  }

  // ---------------- облачное сохранение в Телеграме ----------------
  // Прогресс дублируется в облако Телеграма (CloudStorage бота): переживёт переустановку и откроется на другом телефоне.
  // Одно значение — до 4096 символов, поэтому сохранение режется на куски. Пишем в запасной слот (a/b),
  // и только потом переключаем на него «m» — если запись оборвётся, старое сохранение останется целым.
  const CHUNK = 4000;
  const cs = (fn, ...a) => new Promise((ok, no) => cloud[fn](...a, (err, v) => (err ? no(err) : ok(v))));
  function cloudSoon() { if (!cloudReady) return; cloudDirty = true; clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudPush, 4000); }
  async function cloudPush() {
    if (!cloudReady) return;
    clearTimeout(cloudTimer);
    if (cloudBusy) { cloudDirty = true; cloudTimer = setTimeout(cloudPush, 1500); return; }
    cloudBusy = true; cloudDirty = false;
    try {
      const j = JSON.stringify(S), slot = cloudMeta && cloudMeta.s === "a" ? "b" : "a", n = Math.ceil(j.length / CHUNK);
      if (n > 250) throw new Error("сохранение слишком большое: " + j.length);
      for (let i = 0; i < n; i++) await cs("setItem", slot + i, j.slice(i * CHUNK, (i + 1) * CHUNK));
      const meta = { s: slot, n, t: S.savedAt };
      await cs("setItem", "m", JSON.stringify(meta));
      cloudMeta = meta;
    } catch (e) { console.warn("cloud save", e); }
    cloudBusy = false;
  }
  async function cloudPull() {
    const m = JSON.parse((await cs("getItem", "m")) || "null");
    if (!m || !m.n) return null;
    const keys = Array.from({ length: m.n }, (_, i) => m.s + i);
    const v = await cs("getItems", keys);
    return { meta: m, data: JSON.parse(keys.map((k) => v[k] || "").join("")) };
  }
  async function cloudSync() {
    if (TEST || !TG || !TG.CloudStorage || !TG.isVersionAtLeast || !TG.isVersionAtLeast("6.9")) return;   // ?test не трогает облако
    cloud = TG.CloudStorage;
    try {
      const c = await cloudPull();
      if (c) {
        cloudMeta = c.meta;
        if (c.data && c.data.pick && (isNewPlayer || (c.data.savedAt || 0) > (S.savedAt || 0))) adopt(c.data);
      }
    } catch (e) { console.warn("cloud load", e); }
    cloudReady = true;
    if (!cloudMeta || (S.savedAt || 0) > (cloudMeta.t || 0)) cloudPush();
  }
  // в облаке свежее (другой телефон или переустановка) — играем с него
  function adopt(d) {
    S = Object.assign(fresh(), d); migrate(); lastJson = body();
    localStorage.setItem(SAVE, JSON.stringify(S));
    closeModal(); tab = "proc"; announced.clear();
    jobIds().filter((id) => !jobLeft(id)).forEach((id) => announced.add(id));
    drawScene(true); drawZhora(); redraw();
    toast("Прогресс загружен из Телеграма ☁️");
    if (!loginInfo().claimed) setTimeout(() => { if ($("modal").hidden) dailyModal(); }, 1200);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (cloudDirty) cloudPush(); hit(false); } });
  // open = запуск игры; при сворачивании шлём ещё раз, только если «вау» вырос — чтобы в /stats был свежий
  let hitKey = "";
  function hit(open) {
    if (!LIVE || !TG || !TG.initData) return;
    const w = wow(), key = w + "/" + S.stars;
    if (!open && key === hitKey) return;
    hitKey = key;
    const body = JSON.stringify({ d: TG.initData, w, s: S.stars, p: TG.platform, o: open ? 1 : 0 });
    try { if (navigator.sendBeacon && navigator.sendBeacon(HIT_URL, body)) return; } catch (e) { }
    try { fetch(HIT_URL, { method: "POST", body, mode: "no-cors", keepalive: true }).catch(() => { }); } catch (e) { }
  }

  // ---------------- предпросмотр перед покупкой за блёстки ----------------
  // Игрок видит «Сейчас → После», что изменится, цену и сколько останется. Купить — только отсюда.
  let pendingBuy = null, pendingYay = true;
  const copyS = () => JSON.parse(JSON.stringify(S));
  // o.cur: "likes" — цена в ❤️ (фоны, Жора), иначе в 💎. before/after — параметры Клавы или готовая картинка (строка)
  function previewBuy(o) {
    pendingBuy = o.run; pendingYay = o.yay !== false;
    const L = o.cur === "likes", have = L ? S.likes : S.glitter, sym = L ? "❤️" : "💎";
    const enough = have >= o.cost;
    const pic = (x) => typeof x === "string" ? x : A.klavaSVG(x);
    modal(`<div class="pv"><div class="pv-t">${o.title}</div>
      <div class="pv-k"><div class="pv-c"><div class="pv-l">Сейчас</div>${pic(o.before)}</div><div class="pv-a">→</div>
        <div class="pv-c after"><div class="pv-l">После покупки</div>${pic(o.after)}</div></div>
      <ul class="pv-list">${o.lines.filter(Boolean).map((l) => `<li>${l}</li>`).join("")}</ul>
      <div class="pv-price">Цена: <b>${fmt(o.cost)} ${sym}</b> ${L ? "" : `<span>(${rub(o.cost)})</span>`}<br>
        ${enough ? `У тебя ${fmt(have)} ${sym} → останется <b>${fmt(have - o.cost)} ${sym}</b>` : `У тебя ${fmt(have)} ${sym} — не хватает <b>${fmt(o.cost - have)} ${sym}</b>`}</div>
      ${enough ? `<button class="btn big gl" data-act="confirmBuy">Купить за ${fmt(o.cost)} ${sym}</button>`
        : L ? `<button class="btn big" data-act="goGames">🎮 Заработать ❤️ в играх</button>`
        : `<button class="btn big gl" data-act="needGl" data-v="${o.cost - S.glitter}">Пополнить блёстки</button>`}
      <button class="btn link" data-act="close">Не сейчас</button></div>`);
  }
  function previewLevel(id, kind) {   // kind: "maldives" — сразу и без провала; "rush" — ускорить работу Зои
    const p = PROCS.find((x) => x.id === id);
    const from = kind === "rush" ? S.jobs[id].from : S.lv[id], T = copyS(), unl = applyLevel(T, id);
    const cost = kind === "rush" ? rushCost(id) : STARS[from];
    previewBuy({
      title: kind === "rush" ? "УСКОРИТЬ ЗОЮ" : "САЛОН НА МАЛЬДИВАХ",
      before: optsOf(S), after: optsOf(T, { mood: "sparkle" }), cost, yay: false,
      lines: [`${p.icon} <b>${p.name}: ур. ${from} → ${from + 1}</b>`, unl && "Откроется: " + unl, levelNote(id, from + 1),
        `Вау: ${wowOf(S)}% → <b>${wowOf(T)}%</b>`,
        kind === "rush" && FAIL[from] ? `⚠️ Это ускорение работы Зои — провал всё равно возможен (${FAIL[from] * 100}%). Без провала — только Мальдивы.`
          : kind === "rush" ? "Готово сразу, провала на этом уровне нет ✨" : "Готово сразу и без провала ✨"],
      run: () => {
        if (kind !== "rush") { if (S.jobs[id]) return toast("Зоя уже работает над этим"); if (spend(STARS[S.lv[id]])) levelUp(id, "maldives"); return; }
        const j = S.jobs[id]; if (!j) return;
        if (!jobLeft(id)) return collect(id);   // пока думала — Зоя уже закончила, платить не нужно
        if (spend(rushCost(id))) { j.endsAt = Date.now(); collect(id); }
      },
    });
  }
  // картинка «сцена + Клава» для предпросмотра фона
  const stageMock = (sceneId) => `<div class="pv-stage">${KS.svg(sceneId)}<div class="pv-kl">${A.klavaSVG(optsOf(S))}</div></div>`;
  function spendLikes(n) {
    if (S.likes < n) { toast(`Не хватает ${fmt(n - S.likes)} ❤️ — заработай во вкладке «Игры»`); return false; }
    S.likes -= n; return true;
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
    confetti(); haptic("success");
    SND.sfx("tada");
    SND.pick(where === "zoya" ? ["k_thanks1", "k_thanks2", "k_thanks3"] : ["k_thanks1", "k_thanks3"], 0.45);   // Клава говорит «Спасибо!»
  }

  // забрать готовую работу у Зои (на высоких уровнях возможен провал)
  function collect(id) {
    const j = S.jobs[id]; if (!j || jobLeft(id) > 0) return;
    delete S.jobs[id]; announced.delete(id);
    const p = PROCS.find((x) => x.id === id);
    if (Math.random() < FAIL[j.from]) {
      setMood("wide", 2500); zhora("Чучело! Чучело!"); haptic("error"); redraw(); resultModal(p, false, j.from, "zoya");
      SND.sfx("sad_trombone", { vol: 0.5 }); SND.seq(["k_oops", "zoya_redo"], 0.9);
    } else levelUp(id, "zoya");
  }

  function act(a, v, el) {
    switch (a) {
      case "open": S.open = S.open === v ? "" : v; drawPanel(); save(); break;
      case "zoya": {
        if (S.jobs[v]) return toast("Зоя уже работает над этим");
        const lv = S.lv[v], p = PROCS.find((x) => x.id === v);
        if (S.likes < LIKES[lv]) return toast(`Не хватает ${fmt(LIKES[lv] - S.likes)} ❤️ — заработай во вкладке «Игры»`);
        S.likes -= LIKES[lv];
        const now = Date.now();
        S.jobs[v] = { from: lv, to: lv + 1, startAt: now, endsAt: now + MINS[lv] * MIN };
        jobsSeen = jobSig(); S.open = v;
        toast(`${p.icon} ${p.name}: Зоя взялась! Готово через ${minText(MINS[lv])}`);
        zhora("Зоя! Зоя!"); haptic("light"); redraw();
        SND.sfx("magic", { vol: 0.5 }); if (Math.random() < 0.4) SND.voice("zoya_power", 0.3);   // «Красота — страшная сила!»
        break;
      }
      case "maldives": if (S.lv[v] < 10 && !S.jobs[v]) previewLevel(v, "maldives"); break;
      case "rush": if (S.jobs[v] && jobLeft(v)) previewLevel(v, "rush"); else collect(v); break;
      case "collect": collect(v); break;
      case "jobGo": {   // нажатие на таймер в полоске Зои — открыть эту процедуру в «Салоне»
        tab = "proc"; S.open = v; drawPanel(); save();
        const c = document.querySelector(`[data-act="open"][data-v="${v}"]`); if (c) c.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
      case "star": {
        const T = copyS(); T.stars++;
        previewBuy({ title: "★ СИЯНИЕ", before: optsOf(S), after: optsOf(T, { mood: "sparkle" }), cost: starCost(),
          lines: [`<b>★ ${S.stars} → ${T.stars}</b>`, `Титул: <b>${starTitle(T.stars)}</b>`, "Свечение вокруг Клавы ярче, рамка в топе"],
          run: () => { if (spend(starCost())) { S.stars++; setMood("sparkle", 2500); zhora("Сияешь!"); toast("★ " + S.stars + " · " + starTitle(S.stars)); redraw(); } } });
        break;
      }
      case "confirmBuy": {
        const f = pendingBuy, yay = pendingYay, had = S.likes + S.glitter * 1e6; pendingBuy = null; closeModal();
        if (f) f();
        if (S.likes + S.glitter * 1e6 < had) { SND.sfx("kaching"); if (yay) SND.voice("k_yay", 0.35); }   // купила — «Ура! Это мне?!»
        break;
      }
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
      case "wear": S.pick.outfit = v; setMood("happy", 1200); SND.sfx("pop", { vol: 0.5 }); redraw(); break;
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
      case "play": SND.sfx("whoosh"); KG.open(v); break;
      case "goGames": closeModal(); tab = "games"; drawPanel(); break;
      case "wtab": wtab = v; drawPanel(); break;
      case "topReload": loadTop(true); drawPanel(); break;
      case "topHide": loadTop(true, +v); drawPanel(); break;
      case "scene": S.scene = v; drawScene(true); setMood("happy", 1200); zhora(); SND.sfx("magic", { vol: 0.5 }); redraw(); break;
      case "buyScene": {
        const sc = KS.LIST.find((x) => x.id === v);
        previewBuy({ title: "НОВЫЙ ФОН", cur: "likes", cost: sc.price, before: stageMock(S.scene), after: stageMock(sc.id),
          lines: [`<b>${sc.name}</b>`, sc.desc, "Фон живой: всё двигается и мерцает", "Навсегда твой — меняй фоны бесплатно"],
          run: () => { if (spendLikes(sc.price)) { S.ownedScenes.push(sc.id); S.scene = sc.id; drawScene(true); setMood("sparkle", 2000);
            zhora(ZH_SCENE[sc.id]); confetti(); haptic("success"); toast(`«${sc.name}» — навсегда твой фон`); redraw(); } } });
        break;
      }
      case "zwear": S.zhoraWear = v; drawZhora(); zhora("Жор-р-ра кр-р-расавчик!"); SND.sfx("squawk"); redraw(); break;
      case "zoff": S.zhoraWear = ""; drawZhora(); redraw(); break;
      case "buyZhora": {
        const z = ZHORA_WEAR.find((x) => x.id === v);
        previewBuy({ title: "НАРЯД ДЛЯ ЖОРЫ", cur: "likes", cost: z.price,
          before: `<div class="pv-zh">${A.zhoraSVG(S.zhoraWear)}</div>`, after: `<div class="pv-zh">${A.zhoraSVG(z.id)}</div>`,
          lines: [`<b>${z.name}</b>`, z.note, "Навсегда в гардеробе Жоры, надеть и снять — бесплатно"],
          run: () => { if (spendLikes(z.price)) { S.ownedZhora.push(z.id); S.zhoraWear = z.id; drawZhora();
            zhora("Жор-р-ра кр-р-расавчик!"); confetti(); haptic("success"); redraw(); } } });
        break;
      }
      case "daily": dailyModal(); break;
      case "ad": watchAd(); break;
      case "claim": claimLogin(); break;
      case "dayTest": S.timeShift = (S.timeShift || 0) + DAY; save(); redraw(); dailyModal(); break;
      case "ticket":
        if (S.jobs[v]) return toast("Зоя уже работает над этим — дождись или ускорь");
        if ((S.tickets || 0) > 0 && S.lv[v] < 10) { S.tickets--; levelUp(v, "ticket"); } break;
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
      case "reset": if (confirm("Сбросить прототип к «Чучелу»?")) { S = fresh(); closeModal(); tab = "proc"; announced.clear(); drawScene(true); drawZhora(); redraw(); zhora("Клава — чучело!"); } break;
      case "beauty": closeModal(); SAL.open(v || "makeup"); break;
      case "pack": confirmPack(+v, false); break;
      case "packSure": confirmPack(+v, true); break;
      case "pay": pay(PACKS[+v]); break;
      case "terms": if (TG) TG.openLink(TERMS_URL); else window.open(TERMS_URL, "_blank"); break;
      case "close": closeModal(); checkMilestones(); break;
    }
  }

  // ---------------- события ----------------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (t && !t.disabled) { act(t.dataset.act, t.dataset.v, t); return; }
    const tb = e.target.closest(".tabs button");
    if (tb && tb.dataset.tab === "beauty") { SAL.open("makeup"); return; }
    if (tb) { tab = tb.dataset.tab; SND.sfx("click", { vol: 0.3 }); drawPanel(); }
  });
  document.addEventListener("change", (e) => {
    if (e.target.dataset.act === "gap") { S.pick.gap = e.target.checked; redraw(); }
  });
  $("glitterBtn").addEventListener("click", () => shop(0));
  // голодный Жора по нажатию зовёт домой — покормить
  $("zhora").addEventListener("click", () => { if (hungry()) { zhora("Есть хочу! Есть хочу!"); SND.sfx("squawk"); SAL.open("home"); return; } zhoraTalk(); haptic("light"); });
  $("klava").addEventListener("click", (e) => { setMood("happy", 1200); hearts(e.clientX, e.clientY); haptic("light"); SND.sfx("smooch", { vol: 0.4, rate: 0.95 + Math.random() * 0.2 }); });
  const drawSound = () => { $("soundBtn").textContent = SND.isMuted() ? "🔇" : "🔊"; };
  $("soundBtn").addEventListener("click", () => { SND.setMuted(!SND.isMuted()); drawSound(); if (!SND.isMuted()) SND.sfx("pop"); toast(SND.isMuted() ? "Звук выключен" : "Звук включён"); });
  $("sceneBtn").addEventListener("click", () => { tab = "wardrobe"; wtab = "scenes"; drawPanel(); });

  setInterval(() => {
    updateJobs();
    if (tab === "earn") updateEarn();
    markDaily();
    markHungry();
  }, 500);
  // Жора иногда сам что-нибудь говорит
  setInterval(() => { if ($("modal").hidden && !inGame() && !document.hidden && Math.random() < 0.6) zhora(); }, 11000);

  // красная точка на вкладке «Лайки», когда награда за вход готова (в т. ч. если 04:00 наступило при открытой игре)
  function markDaily() {
    const b = document.querySelector('.tabs button[data-tab="earn"]');
    if (b) b.classList.toggle("dot", !loginInfo().claimed);
  }

  // в играх каждое касание ещё и звучит
  const gameHaptic = (k) => { haptic(k); SND.sfx(k === "error" ? "boing" : k === "success" ? "sparkle" : "pop", { vol: 0.45, rate: 0.9 + Math.random() * 0.3 }); };
  KG.init({ toast, haptic: gameHaptic, confetti, tg: () => TG, onEnd: gameEnd, onClose: gameClosed });
  SAL.init({
    S: () => S, save, toast, haptic, confetti, tg: () => TG, wow,
    opts: (extra) => optsOf(S, extra), spendLikes, addLikes: (n) => { S.likes += n; save(); },
    dayKey: () => dayIdx(clock()),
    onClose: () => { SND.sfx("whoosh", { vol: 0.4 }); markHungry(); redraw(); },
  });
  drawSound();
  initTG();
  if (TEST) { const m = /[?&]ref=([A-Za-z0-9]+)/.exec(location.search); if (m) checkInvite("ref_" + m[1]); }
  drawZhora();
  drawScene(false);
  jobIds().filter((id) => !jobLeft(id)).forEach((id) => announced.add(id));   // готовое за время отсутствия — без всплывашки
  redraw();
  updateJobs();
  markDaily();
  zhora(hungry() ? "Есть хочу! Есть хочу!" : wow() >= 50 ? undefined : "Клава — чучело!");
  if (!loginInfo().claimed) setTimeout(() => { if ($("modal").hidden) dailyModal(); }, 500);
  if (migrateNote) setTimeout(() => toast(migrateNote), 900);
})();

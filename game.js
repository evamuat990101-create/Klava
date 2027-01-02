// «Клава: из чучела в красотки» — прототип экрана преображения.
// Время настоящее: «2 мин» в салоне — это реальные 2 минуты. Все процедуры можно делать одновременно.
// Оплата: в Телеграме — настоящие звёзды (ссылки на счета PAY_LINKS создаёт бот, папка bot/).
// Пока PAY_LINKS пустой или открыт ?test — оплата демо, звёзды не списываются.
// Игра не ходит ни на какой свой сервер: оплата, подарки и сохранения идут через сам Телеграм.
(function () {
  if (!window.Maison || !window.KlavaGlowShop || window.KlavaGlow?.tierOf?.(20)!==4) { window.__bad?.(); return; }
  if (!window.KlavaUI || !document.getElementById("uiSeg")) {   // в телефоне ещё старая страница, а код уже новый (до 10 минут после обновления): открываем её заново, мимо памяти
    try { if (!/[?&]u=j/.test(location.search)) { const a = new URL(location.href); a.searchParams.set("u", "j"); location.replace(a.href); return; } } catch (e) { }
    window.__bad?.(); return;
  }
  const A = window.KlavaArt;
  // звуки и голоса (sound.js); если файла нет — игра просто молчит
  const SND = window.KlavaSound || { sfx() { }, voice() { return 0; }, pick() { }, seq() { }, loop() { }, setMuted() { }, isMuted: () => true };
  const SAL = window.KlavaSalon;
  const KH = window.KlavaHome;   // «Дом»: уход за Клавой и Жорой — шкалы, сон, мимика (home.js, обновление 16.12)
  const GAMES_V = 7;   // 7 — восемь новых игр (2.01.2027); 6 — «Ожерелье Клавы»; номер набора «Игр»: вырос — на вкладке «Игры» точка «новое» (5 — 1.01.2027: четыре новые мини-игры; 3 — 16.12: туда переехали «Цветочный» и «Герои»)
  const KC = window.KlavaChars;   // «Персонажи»: герои сериала, ступени «лучше / хуже» и их сундуки (chars.js)
  const KF = window.KlavaFlowers;   // «Цветочный»: 3D-остров с Клавиной цветочной лавкой (flowers.js, three.js грузится при первом входе)
  const GFT = window.KlavaGifts;    // подарки: вещь подруге или игроку из топа и «Хочу в подарок» (gifts.js, с 26.12.2026)
  const HOL = window.KlavaSeason;   // «Каникулы Клавы»: дела дня и награды сезона (season.js, с 31.12.2026)
  const TRP = window.KlavaTrip;     // «Касса билетов» и «Отпуск Клавы» (trip.js, с января 2027)
  const CHT = window.KlavaChat;     // чат внутри игры (chat.js, с января 2027)
  const AUC = window.KlavaAuction;  // «Аукцион»: образы в одном экземпляре, кто первый купил — того и образ (auction.js, с 30.12.2026)
  const SAN = window.KlavaSanta;    // «Тайный Санта»: билеты по 100 💎, образы в одном экземпляре (santa.js, 28.12.2026–1.01.2027)
  const STO = window.KlavaStories;   // «История Клавы»: серии с выбором (stories.js, с 25.12)
  const WR = window.KlavaWardrobe, KI = window.KlavaItems;   // гардероб: сундуки, вещи, образы (wardrobe.js, items.js)
  // Глава 2 «Салон Клавы» (рисунок и экран — chapter2.js). Открывается на 100% вау. 6 зон по 5 уровней:
  // ремонт за ❤️ и время, бригада одна (за раз — одна зона). Салон приносит ❤️ от клиенток: 30 в час
  // + 10 за каждый уровень ремонта, копится до 12 часов. Каждые 6 уровней — звезда салона и подарок 💎.
  const C2 = window.KlavaCh2;
  const CH2_ZONES = ["walls", "mirror", "chair", "light", "sofa", "decor"];   // как ZONES в chapter2.js
  const CH2_COST = [300, 900, 2000, 3800, 6000];   // ❤️ за уровень 1…5
  const CH2_MINS = [5, 60, 180, 480, 720];          // минут ремонта
  const CH2_GIFT = [5, 10, 15, 20, 50];             // 💎 за звёзды салона ★1…★5
  const CH2_CAP_H = 12;
  let TG = null;   // Telegram WebApp, если игра открыта внутри Телеграма (скрипт грузится асинхронно)
  function initTG() {
    const w = window.Telegram && window.Telegram.WebApp;
    if (TG || !w || w.platform === "unknown") return;
    TG = w; TG.ready(); TG.expand();
    try { TG.setHeaderColor("#FFF0F6"); TG.setBackgroundColor("#FFF0F6"); } catch (e) { }
    // сначала сверяем копии сохранения (телефон, облако, бот), потом подарки и награда за вход — уже на верном прогрессе
    syncStart().then(() => { applyGift(); checkInvite(TG.initDataUnsafe && TG.initDataUnsafe.start_param); hit(true); if (!giftStart() && !duelStart() && !firstStory()) dailyIfNeeded(); rafStart(); });
    try { TG.onEvent("deactivated", flushAll); } catch (e) { }   // игру свернули в Телеграме — отправить сохранение
    if (adOn()) { drawPanel(); setTimeout(() => adLoad().catch(() => { }), 3000); }   // скрипт рекламы — заранее, чтобы ролик открывался быстрее
  }
  window.__tgLoaded = initTG;
  const HOUR = 3600000;   // настоящий час в миллисекундах
  // Прокат (с 24.12): образ «Сияния 20» на сутки — цена в 💎 и срок (rentTake)
  const RENT_GL = 100, RENT_MS = 24 * HOUR;
  const TEST = /[?&]test\b/.test(location.search);
  // в тест-режиме своё сохранение: перевод часов не трогает настоящий прогресс и серию входов
  const SAVE = TEST ? "klava_proto_test" : "klava_proto_v1";
  const DONATE = "https://t.me/tribute/app?startapp=dVuB";   // донат автору: в игре ничего не даёт (правило Stars)
  const GREET = "https://t.me/multik_pozdrav_bot";   // бот видео-поздравлений от Клавы: мультик с именем и фото ребёнка
  // Курсы — за 💎 прямо в игре (с 10.12; раньше продавались через Tribute). После покупки кнопка курса ведёт
  // в закрытый канал, а бот (/course) записывает покупку и присылает ссылку в личку. Ссылки в коде чуть спрятаны.
  // Бонус за первый курс: кепка режиссёра, значок «Автор» и 5 000 ❤️.
  const COURSES = {
    serial: { name: "Хочу свой мультсериал", icon: "🎬", gl: 300, k: "aVpHTmloQk5qZzJ3dllCVA==",
      about: "Как сделать свой мультсериал с нейросетью — так же, как сериал про Клаву." },
    game: { name: "Хочу свою игру", icon: "🎮", gl: 1000, k: "aUJqTmlWSFdTa1MtRmNYQg==",
      about: "Курс «Игра со звёздами»: как сделать игру в Телеграме без программиста, сервера и домена — как эту." },
  };
  const courseUrl = (c) => "https://t.me/+" + atob(c.k).split("").reverse().join("");
  // Розыгрыш 💎 и ❤️ среди новых покупателей курсов (12–15.12.2026). Сроки и призы — как RAFFLE в bot/worker.js.
  // Участвует первая покупка курса с start до end; места выбирает число drand раунда round (выйдет в draw); до show видны итоги.
  const RAFFLE = {
    start: Date.UTC(2026, 11, 11, 21, 0), end: Date.UTC(2026, 11, 15, 15, 0), draw: Date.UTC(2026, 11, 15, 17, 0), show: Date.UTC(2026, 11, 22, 21, 0),
    round: 34850212, chain: "52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971",
    prizes: { serial: [[15000, 1000], [10000, 750], [7500, 500]], game: [[25000, 5000], [17500, 3000], [15000, 2000]] },   // ❤️ и 💎 за 1, 2 и 3–5 место
  };
  // состояние розыгрыша (ответ бота /raffle) и помощники — здесь, выше всех мест, где их зовут
  let raf = null, rafAt = 0, rafBusy = false, rafSkew = 0, rafWinShown = false, rafPh = "";
  const rafNow = () => Date.now() + rafSkew;
  const rafKey = (x) => (x ? JSON.stringify(Object.assign({}, x, { now: 0 })) : "");
  // поверх игры ничего не открыто — можно показать окно «ТЫ ВЫИГРАЛА!»
  const rafQuiet = () => $("modal").hidden && !inGame() && ![SAL, WR, C2, KC, KF, KH, STO].some((x) => x && x.isOpen && x.isOpen());
  const rafPrizeLeft = () => ((raf && raf.prize) || []).filter((p) => !S.claimed.includes("a:" + p.r));
  // сроки — от бота (он главный), без связи — свои
  const rafT = () => (raf && raf.end ? { start: raf.start * 1000, end: raf.end * 1000, draw: raf.draw * 1000, show: raf.show * 1000 } : RAFFLE);
  const rafPhase = () => { const T = rafT(), t = rafNow(); return t < T.start ? "" : t < T.end ? "open" : t < T.draw ? "closed" : t < T.show ? "done" : ""; };
  const rafPrize = (p) => `${fmt(p[0])} ❤️ + ${fmt(p[1])} 💎`;
  const RAF_PLACE = ["🥇", "🥈", "🥉", "4.", "5."];
  const rafMine = () => Object.keys(COURSES).some((id) => S.courses[id] >= rafT().start && S.courses[id] < rafT().end);
  const rafLs = (k, v) => { try { if (v === undefined) return localStorage.getItem("klava_raf_" + k); localStorage.setItem("klava_raf_" + k, String(v)); } catch (e) { } return null; };
  // Ссылка на игру в Телеграме: https://t.me/<имя_бота>/play («play» — короткое имя из /newapp в BotFather)
  const BOT_APP = "https://t.me/klavaijora_bot/play";
  const BOT_CHAT = "https://t.me/klavaijora_bot";   // приглашения идут через чат с ботом: так бот узнаёт, кто кого позвал
  // за подругу по ссылке (с 27.12.2026): +300 ❤️, и только когда она открыла игру и сделала первую процедуру — это проверяет бот.
  // С 25 по 27.12.2026 было ещё +5 💎, до того +10 💎.
  // Сколько дать, написано в самом подарке (h, g). Подарки, которые бот прислал раньше, — без этих чисел: за них, как обещали, +10 💎 (REF_WAS).
  // До 18.12 было +100 ❤️ — столько и считаем у старых записей без lk/gl.
  // В записи подруги — сколько за неё начислено (lk ❤️, gl 💎): по ним сводка в «Бонусах» и слияние копий
  const REF_BONUS = { h: 300, gl: 0 }, REF_WAS = { h: 300, gl: 10 }, REF_OLD = 100, REF_PRIZE = "+300 ❤️";
  const STAR_BACK = 200;   // 💎 тем, кто купил ★ до 25.12.2026, — цена первой ★ (коллекция «1–5» стала доступна и без неё)
  const refGot = (f) => ({ h: f && f.lk != null ? Math.max(0, Math.min(1000, Math.floor(Number(f.lk) || 0))) : REF_OLD,
    gl: f && f.gl != null ? Math.max(0, Math.min(100, Math.floor(Number(f.gl) || 0))) : 0 });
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
    { id: "waves", name: "Волны", lv: 7 }, { id: "serial", name: "Как в сериале", lv: 10 },
  ];
  const SERIAL_COL = "#975460";   // ягодный цвет волос Клавы в сериале (с 14 серии)
  const HAIR_COLORS = [
    { id: "pink", name: "Розовый", c: "#FF8CC4", lv: 1 }, { id: "softpink", name: "Нежно-розовый", c: "#FFB3D4", lv: 1 },
    { id: "choco", name: "Шоколад", c: "#5A3A2E", lv: 2 }, { id: "blond", name: "Блонд", c: "#F3D27A", lv: 2 },
    { id: "ginger", name: "Рыжий", c: "#E8743B", lv: 3 }, { id: "black", name: "Чёрный", c: "#2B2230", lv: 3 },
    { id: "blue", name: "Голубой", c: "#7CC6F2", lv: 3 }, { id: "serial", name: "Ягодный, как в сериале", c: SERIAL_COL, lv: 10 },
    { id: "berry", name: "Ягодный", c: "#B5476B", price: 30 }, { id: "straw", name: "Клубничный", c: "#FF4F79", price: 30 },
    { id: "lav", name: "Лавандовый", c: "#B79CF0", price: 30 }, { id: "mint", name: "Мятный", c: "#7FDDB9", price: 30 },
    { id: "silver", name: "Серебро", c: "#C9CED8", price: 30 },
    // цвета с фото (12.12): натуральные оттенки и пастель
    { id: "mocha", name: "Мокко", c: "#845F56", price: 30 }, { id: "chestnut", name: "Каштан", c: "#9E5D57", price: 30 },
    { id: "cappuccino", name: "Капучино", c: "#BA8E81", price: 30 }, { id: "latte", name: "Латте", c: "#D0A392", price: 30 },
    { id: "sand", name: "Песочный блонд", c: "#EACAAF", price: 30 }, { id: "pearl", name: "Жемчужный блонд", c: "#EADAD3", price: 30 },
    { id: "rosegold", name: "Розовое золото", c: "#EFA3A8", price: 30 }, { id: "dustyrose", name: "Пыльная роза", c: "#CC7590", price: 30 },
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
  // «Бьюти-процедуры на выбор» — за 💎, один раз и навсегда. Брови — два варианта из голосования 20 серии,
  // ресницы «лиса-лучики» — наращивание Клавы из 20 серии
  const EYE_COLORS = [
    { id: "brown", name: "Свои карие", c: "#8F664F" },
    { id: "honey", name: "Медовые", c: "#C68A2C", price: 20 }, { id: "green", name: "Зелёные", c: "#5B9A4A", price: 20 },
    { id: "emerald", name: "Изумрудные", c: "#159A78", price: 20 }, { id: "blue", name: "Голубые", c: "#4C95DD", price: 20 },
    { id: "grey", name: "Серые", c: "#8D98A8", price: 20 }, { id: "violet", name: "Фиалковые", c: "#8C5FD6", price: 25 },
  ];
  // «Внешность» (обновление 10.12): причёски, глаза, нос, контур лица, кожа и уши. В каждом разделе 10 форм:
  // 5 за 2 500 ❤️ и 5 «вау» за 50 💎. Купила один раз — дальше меняй и возвращай бесплатно. Рисунки — klava.js (бьюти-формы).
  const B_LIKES = 2500, B_GL = 50;
  const bl = (id, name, note) => ({ id, name, note, price: B_LIKES, cur: "likes" });
  const bg = (id, name, note) => ({ id, name, note, price: B_GL, vip: 1 });
  // брови, ресницы и губы (обновление 10.12, вечер): тоже по 10 форм. Пушистые и лисьи брови, лисьи ресницы — прежние, за 💎
  const BROWS = [{ id: "", name: "Свои" }, bl("soft", "Мягкая дуга"), bl("straight", "Прямые корейские"), bl("thin", "Тонкие ниточки"), bl("arch", "С изломом"), bl("bold", "Соболиные"),
    { id: "fluffy", name: "Пушистые", note: "ламинирование: густые, волосок к волоску — вариант из голосования 20 серии", price: 40, vip: 1 },
    { id: "fox", name: "Лисьи", note: "тонкие, с изломом и приподнятым хвостиком — вариант из голосования 20 серии", price: 40, vip: 1 },
    bg("ombre", "Омбре", "от светлой головки к тёмному хвостику, с бликом"), bg("gems", "Со стразами", "кристаллы над хвостиком"), bg("stars", "Звёздная пыль", "золотые блёстки и звёздочка")];
  const LASHES = [{ id: "", name: "Свои" }, bl("natural", "Натуральные", "короткие, частые, ровные"), bl("doll", "Кукольные", "длинные веером и нижние, как у куклы"), bl("squirrel", "Беличьи", "к наружному уголку — кисточка вверх"), bl("wet", "Мокрый эффект", "реснички склеены в блестящие пучки"), bl("lower", "С нижними", "густой ряд снизу"),
    { id: "fox", name: "Лисьи лучики", note: "как в 20 серии: уголок вытянут к виску, реснички к нему всё длиннее, между ними — лучики", price: 50, vip: 1 },
    bg("anime", "Аниме", "толстая чёрная линия и большие пёрышки в уголке"), bg("color", "Радужные", "переливаются от розового к сиреневому и голубому"), bg("gems", "Со стразами", "розовые, голубые и белые кристаллы по линии ресниц"), bg("stars", "Звёздочки", "золотые звёздочки на кончиках")];
  const B_LIPS = [{ id: "", name: "Свои" }, bl("natural", "Естественные"), bl("full", "Пухлые"), bl("bow", "Бантиком"), bl("slim", "Изящные"), bl("pout", "Капризные"),
    bg("glossy", "Кукольные с блеском", "сочный глянец"), bg("heart", "Губки-сердечко", "яркие, с сердечком"), bg("ombre", "Омбре", "яркая середина и нежные края"),
    bg("glitter", "С блёстками", "золотые и белые искорки"), bg("pearl", "Перламутровые", "перелив и звёздочка")];
  // причёски (12.12 — с фото; 16.12 — цены и порядок как на фото №10): 7 за 3 000 ❤️ и 7 «вау» за 50 💎 — пять с фото, пучки с лентами
  // и венок. Покупка хранится по id: у кого «Прямые с чёлкой» и «Волны с чёлкой» уже куплены за ❤️, они остаются своими.
  // Купленные раньше старые причёски заменены на похожие новые бесплатно (HAIR_SWAP, migrateState); старые id на снимках рисуются новыми (klava.js, styleOf)
  const B_HAIR_LIKES = 3000;
  const bh = (id, name, note) => ({ id, name, note, price: B_HAIR_LIKES, cur: "likes" });
  const B_HAIR = [{ id: "", name: "Как в процедурах" }, bh("messybun", "Небрежный пучок", "высокий пучок и тонкие прядки у лица"), bh("hipony", "Высокий хвост", "волнистый хвост и прядки у лица"),
    bh("softwave", "Мягкие волны", "прямой пробор, волны до груди"), bh("twobraids", "Две косы", "прямой пробор, косы на плечах и прядки у лица"),
    bh("clipbraids", "Косички и заколки", "лёгкая чёлка, косички у лица, две заколки"), bh("volume", "Пышные локоны", "много объёма и крупные волны"),
    bh("pigties", "Хвостики с резинками", "короткие хвостики у ушей и бордовые резинки"),
    bg("silk", "Шёлковые до пояса", "прямой пробор и зеркальный блеск"), bg("mermaid", "Русалочьи волны", "длинные крупные волны с сиянием"),
    bg("dollbob", "Кукольное каре", "каре до плеч, лёгкая чёлка и блеск"), bg("lob", "Прямые с чёлкой", "ниже плеч, густая чёлка до бровей"),
    bg("wavebang", "Волны с чёлкой", "лёгкая чёлка и волны ниже плеч"),
    bg("odango", "Пучки с лентами", "волосы из сериала, два пучка и атласные банты"), bg("wreath", "Цветочный венок", "волосы из сериала и венок, как из Клавиного цветочного")];
  // «✨ Сияние» (glow.js): причёски из магазина Сияния — тоже в «Причёсках» (видны только купленные, с ✨). Номер причёски = номер вещи;
  // свой цвет или активный оттенок из Сияния
  if (window.KlavaGlow) for (const r of KlavaGlow.hairs()) B_HAIR.push({ id: r.hair, name: r.name, note: "цвет с блёстками в «Сияние → Волосы» за 20 💎", price: r.price, cur: r.cur, glow: r.tier });
  // старые причёски из бьюти-процедур → новые взамен (купленное переезжает бесплатно)
  const HAIR_SWAP = { glam: "mermaid", crown: "silk", curls: "dollbob", bobfringe: "lob", ponytail: "hipony", bun: "messybun", pigtails: "pigties", braid: "twobraids" };
  const B_EYES = [{ id: "", name: "Свои круглые" }, bl("almond", "Миндалевидные"), bl("cat", "Кошачьи"), bl("doe", "Оленьи"), bl("puppy", "Щенячьи"), bl("foxy", "Лисьи"),
    bg("anime", "Аниме-сияние", "перелив, три блика и отсвет"), bg("stars", "Звёздные", "зрачки-звёздочки"), bg("hearts", "Влюблённые", "зрачки-сердечки"),
    bg("crystal", "Кристальные", "грани, как у драгоценного камня"), bg("galaxy", "Галактика", "целый космос в глазах")];
  const B_NOSE = [{ id: "", name: "Как в процедурах" }, bl("neat", "Аккуратный"), bl("snub", "Курносик"), bl("straight", "Прямой"), bl("roman", "С горбинкой"), bl("soft", "Мягкий"),
    bg("doll", "Кукольный", "розовый кончик и сверкающий блик"), bg("heart", "Носик-сердечко"), bg("fox", "Лисий", "глянцевая спинка"), bg("star", "Звёздный", "звёздочка-блик"),
    bg("gem", "Со стразом", "страз-пирсинг на крыле носа")];
  // «✨ Сияние» (face-looks.js): глаза, ресницы, брови, губы и носы с картинок автора. Покупают их в «Сиянии», здесь видны только купленные
  if (window.KlavaFace) for (const r of KlavaFace.list) ({ bEyes: B_EYES, eyeCol: EYE_COLORS, lash: LASHES, brow: BROWS, bLips: B_LIPS, bNose: B_NOSE })[r.face].push(Object.assign({ id: r.id, name: r.name, price: r.price, glow: r.tier }, r.face === "eyeCol" ? { c: KlavaFace.lensOf(r.id).c, lens: KlavaFace.lensOf(r.id) } : {}));
  if (window.KlavaFace && KlavaFace.COLORS) for (const g of KlavaFace.COLORS) EYE_COLORS.push(...g.list);   // обычные цвета линз — для всех, 20–25 💎 (2.01.2027)
  const B_FACE = [{ id: "", name: "Свой овал" }, bl("oval", "Вытянутое"), bl("round", "Круглое"), bl("heart", "Сердечком"), bl("square", "Мягкий квадрат"), bl("diamond", "Скуластое"),
    bg("doll", "Кукольное", "маленький подбородок и нежный румянец"), bg("vline", "V-линия", "точёный подбородок и сияние"), bg("dimples", "С ямочками"),
    bg("fox", "Лисичка", "высокие скулы"), bg("porcelain", "Фарфоровое", "изящный овал, сияние и румянец")];
  const B_TONE = [{ id: "", name: "Своя" }, bl("porcelain", "Фарфоровая"), bl("peach", "Персиковая"), bl("honey", "Медовая"), bl("tan", "Загар с Мальдив"), bl("bronze", "Бронзовый загар")];
  const B_SKIN = [{ id: "", name: "Без сияния" }, bg("glow", "Стеклянная кожа", "влажное сияние на скулах"), bg("pearl", "Жемчужная", "жемчужинки и перламутр"),
    bg("gold", "Золотая пыльца"), bg("hearts", "Веснушки-сердечки"), bg("stars", "Звёздная пыль")];
  const B_EARS = [{ id: "", name: "Свои" }, bl("small", "Аккуратные"), bl("round", "Круглые"), bl("drop", "Изящные"), bl("elfie", "Эльфийские кончики"), bl("elf", "Эльфийские"),
    bg("elfCuff", "Эльфийские с каффами", "золотые каффы и звёздочка"), bg("fairy", "Ушки феи"), bg("pearl", "Жемчужные каффы"),
    bg("crystal", "Кристальный клаймбер"), bg("fins", "Русалочьи плавники")];
  // зубы (обновление 12.12): три за 2 500 ❤️ и вампирские клыки за 50 💎. Заменяют свои зубы во всех позах рта (klava.js, TEETH_X)
  const B_TEETH = [{ id: "", name: "Свои" }, bl("pearl", "Жемчужная улыбка", "ровные белые зубы с перламутровым отливом"),
    bl("veneers", "Белоснежные виниры", "сияют оба ряда, как у звёзд"), bl("braces", "Цветные брекеты", "замочки с разноцветными резиночками"),
    bg("vamp", "Вампирские клыки", "острые клыки выглядывают, даже когда Клава не улыбается")];
  const FACE_VIEW = "128 262 528 292";   // крупный план глаз и бровей (с лучиками ресниц) — для примерки
  const TEETH_VIEW = "266 574 252 116";   // крупный план улыбки (вместе с искорками у уголков рта) — для «Зубов»
  // для каждой процедуры: где в S.pick лежит выбор, что передать в рисунок, как показать (view), без очков ли (bare)
  // и какая процедура открывает раздел: покупать можно, когда она дошла до 10 уровня (купленное раньше остаётся своим)
  const BEAUTY = {
    eyeCol: { key: "eyes", list: EYE_COLORS, opt: (x) => ({ eyeColor: x.c, lens: x.lens }), line: (x) => `Цветные линзы <b>«${x.name}»</b>`, view: FACE_VIEW, bare: 1, cls: "face", proc: "eyes" },
    brow: { key: "brow", list: BROWS, opt: (x) => ({ browShape: x.id }), line: (x) => `Брови <b>«${x.name}»</b>`, view: FACE_VIEW, bare: 1, cls: "face", proc: "skin" },
    lash: { key: "lash", list: LASHES, opt: (x) => ({ lashExt: x.id }), line: (x) => `Ресницы <b>«${x.name}»</b>`, view: FACE_VIEW, bare: 1, cls: "face", proc: "eyes" },
    bHair: { key: "bHair", list: B_HAIR, opt: (x) => ({ hairStyle: x.id || S.pick.hairStyle }), line: (x) => `Причёска <b>«${x.name}»</b>`, view: "-140 -200 1064 1110", proc: "hair" },
    bEyes: { key: "bEyes", list: B_EYES, opt: (x) => ({ eyeShape: x.id || undefined }), line: (x) => `Глаза <b>«${x.name}»</b>`, view: FACE_VIEW, bare: 1, cls: "face", proc: "eyes" },
    bNose: { key: "bNose", list: B_NOSE, opt: (x) => ({ noseShape: x.id || undefined }), line: (x) => `Нос <b>«${x.name}»</b>`, view: "232 412 320 224", proc: "nose" },
    bFace: { key: "bFace", list: B_FACE, opt: (x) => ({ faceShape: x.id || undefined }), line: (x) => `Лицо <b>«${x.name}»</b>`, view: "40 130 704 680", look: { hairStyle: "bun" }, proc: "skin" },
    bTone: { key: "bTone", list: B_TONE, opt: (x) => ({ skinTone: x.id || undefined }), line: (x) => `Тон кожи <b>«${x.name}»</b>`, view: "90 250 604 520", bare: 1, proc: "skin" },
    bSkin: { key: "bSkin", list: B_SKIN, opt: (x) => ({ skinFx: x.id || undefined }), line: (x) => `Кожа <b>«${x.name}»</b>`, view: "90 250 604 520", bare: 1, proc: "skin" },
    bEars: { key: "bEars", list: B_EARS, opt: (x) => ({ earShape: x.id || undefined }), line: (x) => `Уши <b>«${x.name}»</b>`, view: "-40 250 864 380", cls: "face", look: { hairStyle: "bun" }, proc: "skin" },
    bLips: { key: "bLips", list: B_LIPS, opt: (x) => ({ lipShape: x.id || undefined }), line: (x) => `Губы <b>«${x.name}»</b>`, view: "262 548 260 172", look: { teethLv: 10, gap: false }, proc: "teeth" },
    // зубы: «Свои» — как на 10 уровне (щербинка — как выбрано), варианты рисуются без щербинки (more — строка в примерке)
    bTeeth: { key: "bTeeth", list: B_TEETH, opt: (x) => ({ teethShape: x.id || undefined }), line: (x) => `Зубы <b>«${x.name}»</b>`, view: TEETH_VIEW, cls: "face", look: { teethLv: 10 }, proc: "teeth",
      more: () => S.lv.teeth >= 3 && S.pick.gap && "Щербинки с новыми зубами не видно — она вернётся, если снова выбрать «Свои»" },
  };
  const BEAUTY_N = Object.values(BEAUTY).reduce((a, B) => a + B.list.filter((x) => x.price && !x.glow).length, 0);   // причёски Сияния — не отсюда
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
    { id: "gl100", stars: 100, gl: 100 }, { id: "gl500", stars: 500, gl: 500 },
    { id: "gl1100", stars: 1000, gl: 1100 }, { id: "gl5750", stars: 5000, gl: 5750 },
  ];
  // Подарок к каждой покупке: блёстки (rateOf) и по 10 ❤️ за каждую купленную 💎, но не больше 10 000 ❤️.
  // Тот же расчёт в bot/worker.js: бот пишет игроку, сколько пришло, и кладёт подарок в кнопку «Не пришло? Забрать».
  const KIT = { stars: 50, gl: 200, h: 1500, item: "yny3" };   // «Набор новенькой» (пакет start у бота, с 25.12): 💎, ❤️ и образ «Первый бал»
  const BONUS = { gl: 0.25, h: 10, hMax: 10000, h5: 50000 };
  // со 2.01.2027: чем больше пакет, тем больше 💎 в подарок. Тот же расчёт — bonusRate в worker.js
  const rateOf = (p) => p.gl >= 5000 ? 1 : p.gl >= 1000 ? 0.75 : p.gl >= 500 ? 0.5 : BONUS.gl;
  const bonusOf = (p,rate=rateOf(p)) => ({ gl: Math.round(p.gl * rate), h: rate===2?30*p.gl:rate===1?BONUS.h5:Math.min(BONUS.hMax,p.gl*BONUS.h), co:rate===2?3*p.gl:0 });
  const bonusLine = (b) => [b.gl ? `+${fmt(b.gl)} 💎` : "", b.h ? `+${fmt(b.h)} ❤️` : "",b.co?`+${fmt(b.co)} 🪙`:""].filter(Boolean).join(" и ");
  // демо-топ (?test): по игроку каждой ступени «Сияния» — видно все три короны (★12 божественная, ★7 золотая, ★3 розовая)
  const DEMO_TOP = [
    ["Ангелина", 100, 12], ["Ксюша 🌸", 100, 7], ["Лерочка", 100, 3], ["Мила_М", 96, 0], ["Настя К.", 88, 0], ["Вика 💅", 81, 0],
    ["Даша", 73, 0], ["Алина_W", 64, 0], ["Соня", 52, 0], ["Карина", 41, 0], ["Полина", 27, 0],
  ];
  const ZOYA_OK = ["Сорок лет стригу — рука не дрогнула!", "Вот, другое дело!", "Ну, Клавдия, держись: Стас упадёт!", "Красота — страшная сила!"];

  // «Мои образы» (обновление 12.12): игрок сохраняет, что сейчас на Клаве, и потом надевает это в одно касание.
  // Образ — { id, n: название, t: когда сохранён, p: выбор из S.pick (только то, что не как у новой Клавы; oc — цвет наряда),
  // m: макияж, w: вещи из сундуков }. Всё лежит в сохранении игрока, поэтому образов не больше ML_MAX и не больше ML_SIZE
  // символов вместе. Рисунки кистью бывают большими, поэтому в образе они лежат сжато: m.pz вместо m.paint (28.12: раньше лежали
  // как есть, и с большими рисунками помещалось 6 образов вместо 30). На самой Клаве (S.makeup) рисунок обычный — m.paint.
  const ML_MAX = 30, ML_SIZE = 500000;
  // Мазок строкой: цвет, толщина, «:кисть», апостроф, точки. Первая точка — 4 знака, дальше сдвиг от прошлой — 2 знака, далёкий прыжок —
  // «~» и снова 4 знака. Без потерь: мазок, который не разворачивается точно в тот же самый, остаётся как был.
  const PZ = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%()*+,-./:;=?@[]^_{|}", PZN = PZ.length;
  const pzD = (a) => "M " + a.map((q) => q.join(",")).join(" L ") + (a.length === 1 ? ` L ${a[0][0]},${a[0][1] + 0.5}` : "");   // как dOf в salon.js
  const pzAbs = (v) => PZ[Math.floor((v + 1000) / PZN)] + PZ[(v + 1000) % PZN];
  function pzOut(s) {   // строка → мазок
    if (typeof s !== "string") return s && typeof s === "object" ? s : null;
    const h = /^([0-9A-Fa-f]{6})(\d+(?:\.\d+)?)(?::([a-z0-9]{1,12}))?'/.exec(s), a = [];
    if (!h) return null;
    const v = (i) => PZ.indexOf(s.charAt(i) || "0"), abs = (i) => v(i) * PZN + v(i + 1) - 1000;
    let i = h[0].length, x = 0, y = 0;
    while (i < s.length) {
      if (!a.length || s[i] === "~") { if (a.length) i++; x = abs(i); y = abs(i + 2); i += 4; } else { x += v(i) - 42; y += v(i + 1) - 42; i += 2; }
      a.push([x, y]);
    }
    if (!a.length) return null;
    const o = { c: "#" + h[1], w: +h[2], d: pzD(a) };
    if (h[3]) o.b = h[3];
    return o;
  }
  function pzIn(x) {   // мазок → строка
    try {
      if (!x || typeof x !== "object" || typeof x.d !== "string" || typeof x.w !== "number" || !/^#[0-9A-Fa-f]{6}$/.test(x.c) || Object.keys(x).some((k) => !["c", "w", "d", "b"].includes(k))) return x;
      const n = (x.d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), a = [];
      for (let i = 0; i + 1 < n.length; i += 2) a.push([n[i], n[i + 1]]);
      if (a.length === 2 && pzD([a[0]]) === x.d) a.pop();   // точка: одно касание
      const lim = PZN * PZN - 1001;
      if (!a.length || a.some((q) => q.some((v) => !Number.isInteger(v) || v < -1000 || v > lim))) return x;
      let s = x.c.slice(1) + x.w + (x.b ? ":" + x.b : "") + "'", px = NaN, py = NaN;
      for (const [q, w] of a) {
        const dx = q - px + 42, dy = w - py + 42;
        s += dx >= 0 && dx < PZN && dy >= 0 && dy < PZN ? PZ[dx] + PZ[dy] : (px === px ? "~" : "") + pzAbs(q) + pzAbs(w);
        px = q; py = w;
      }
      const y = pzOut(s);
      return y && y.d === x.d && y.c === x.c && y.w === x.w && y.b === x.b ? s : x;
    } catch (e) { return x; }
  }
  const mlPack = (m) => {   // макияж для образа: рисунок — сжато; уже сжатый не трогает
    if (!m || !Array.isArray(m.paint)) return m;
    const { paint, pz, ...o } = m, l = (Array.isArray(pz) ? pz : []).concat(paint.filter(Boolean).map(pzIn));
    if (l.length) o.pz = l;
    return o;
  };
  const mlOpen = (m) => {   // обратно: рисунок — как рисует klava.js
    if (!m || typeof m !== "object" || (m.pz === undefined && (m.paint === undefined || Array.isArray(m.paint)))) return m;
    const { paint, pz, ...o } = m, l = (Array.isArray(pz) ? pz : []).map(pzOut).filter(Boolean).concat(Array.isArray(paint) ? paint : []);
    if (l.length) o.paint = l.slice(-60);
    return o;
  };
  const mlCache = new Map();   // готовые картинки образов (mlThumb)
  let mlIO = null;              // следит, какие плитки образов видно на экране (mlLazy)
  const mlName = (v) => Array.from(String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f-\u009f<>]/g, "").replace(/\s+/g, " ").trim()).slice(0, 24).join("").trim();

  // ---------------- состояние ----------------
  const fresh = () => ({
    likes: 300, glitter: 0, stars: 0,
    lv: { hair: 0, skin: 0, teeth: 0, nose: 0, eyes: 0 },
    pick: { hairStyle: "nest", hairColor: "#FF8CC4", nose: "pig", glasses: "tape", glassesColor: "#D9A08B", gap: true, outfit: "hoodie_dirty", outfitColor: {}, acc: {},
      eyes: "brown", brow: "", lash: "", bHair: "", bEyes: "", bNose: "", bFace: "", bTone: "", bSkin: "", bEars: "", bLips: "", bTeeth: "" },
    ownedColors: [], ownedOutfits: [], ownedAcc: [], ownedBeauty: [], beautySeen: false, beauty2Seen: false, beauty3Seen: false, jobs: {}, games: {},
    scene: "room", ownedScenes: [], zhoraWear: "", ownedZhora: [], makeup: {}, home: null,
    login: { lastDay: null, streak: 0 }, tickets: 0, timeShift: 0,
    refCode: "", refFriends: [], refBy: null,
    seen50: false, seen100: false, course: false, courses: {}, spent: { day: "", stars: 0 }, open: "hair",
    // «Персонажи»: { герой: { lv — ступень от −5 до +5, n — куплено шагов и сундуков (только растёт), own — вещи, wear — что надето } }
    chars: {}, heroSeen: false,
    items: [], wear: {}, looks: [], chestN: { s: 0, g: 0, d: 0 }, wrSeen: false, gamesSeen: 0,   // вещи из сундуков и образов, что надето
    myLooks: [], mlSeen: false,   // «Мои образы»: сохранённые игроком; заглядывала ли во вкладку (точка «новое»)
    // глава 2: уровни зон, текущий ремонт, с какого момента копятся ❤️ (0 — салон ещё не открывали), накоплено, выданные звёзды
    ch2: { lv: { walls: 0, mirror: 0, chair: 0, light: 0, sofa: 0, decor: 0 }, job: null, at: 0, bank: 0, stars: 0, seen: false },
    pays: [], claimed: [], savedAt: 0,   // покупки за звёзды, забранные подарки, время сохранения (для облака)
    tasks: {},   // отметки заданий, которые были в «Бонусах» 19–25.12.2026 (самих заданий больше нет)
    rev: 0,   // номер сохранения: растёт с каждым изменением, по нему видно, какая копия новее
  });
  // Прогресс лежит в трёх местах: в телефоне (localStorage), в облаке Телеграма и копией у бота.
  // При запуске игра берёт лучшую из копий (cmpSaves): уровни и покупки, которые только растут, важнее времени сохранения.
  // Поэтому пустое или старое сохранение никогда не затрёт настоящий прогресс.
  // SCHEMA — номер формата сохранения (S.schema). Если копия пришла с номером больше — её писала более новая версия игры,
  // а у игрока ещё старые файлы: тогда эта версия ничего не сохраняет и не отправляет (freeze), чтобы не испортить новое.
  const SCHEMA = 2;   // 2 — обновление 16.12: «Сияние», Дом, новые места в гардеробе
  // облако Телеграма берёт до 250 кусков по 4000 знаков, бот — столько же; ближе SAVE_WARN — предупредить игрока
  const SAVE_CAP = 1000000, SAVE_WARN = 800000;
  const BEACON_MAX = 60000;   // sendBeacon и fetch с keepalive не берут больше ~64 КБ (на закрытии игры)
  let S, frozen = false, sizeWarned = 0;   // sizeWarned — о размере сохранения уже предупредили (порог 1 или 2, sizeCheck)
  const readLocal = () => { try { return localStorage.getItem(SAVE); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  const writeLocal = () => {
    if (frozen) return;
    let j = "";
    try { j = JSON.stringify(S); } catch (e) { console.warn("local save", e); return; }
    if (lsSet(SAVE, j)) return;
    // в телефоне кончилось место: запасные копии (до обновления, нечитаемая) уступают его главному сохранению
    try { localStorage.removeItem(SAVE + "_pre1216"); localStorage.removeItem(SAVE + "_bad"); } catch (e) { }
    if (!lsSet(SAVE, j)) console.warn("local save: нет места");
  };
  const parseSave = (txt) => { try { const d = JSON.parse(txt); return d && typeof d === "object" && d.pick && d.lv ? d : null; } catch (e) { return null; } };
  const newerSave = (d) => !!d && Number(d.schema) > SCHEMA;   // копию писала более новая версия игры
  const rawLocal = readLocal();
  const isNewPlayer = !rawLocal;   // приглашение засчитывается только новому игроку
  const localSave = parseSave(rawLocal || "");
  // Запасные копии в телефоне (игра их сама не читает — они на случай, если что-то пойдёт не так и понадобится исправление):
  // нечитаемое сохранение — в «…_bad» (раньше его сразу затирало новое), сохранение до обновления 16.12 — один раз в «…_pre1216»
  if (rawLocal && !localSave) lsSet(SAVE + "_bad", rawLocal);
  else if (localSave && !(Number(localSave.schema) >= 2)) { try { if (localStorage.getItem(SAVE + "_pre1216") === null) lsSet(SAVE + "_pre1216", rawLocal); } catch (e) { } }
  if (newerSave(localSave)) frozen = true;
  S = Object.assign(fresh(), localSave || {});
  const body = () => { const t = S.savedAt; S.savedAt = 0; const j = JSON.stringify(S); S.savedAt = t; return j; };
  let lastJson = "";
  function save() {
    if (frozen) return;
    const j = body();
    if (j === lastJson) return;
    S.rev = (S.rev || 0) + 1; S.savedAt = Date.now();
    lastJson = body();
    writeLocal();
    syncSoon();
    sizeCheck(lastJson.length);
  }
  // что в игре только растёт: уровни, ★, купленные вещи, покупки за звёзды, подарки, подруги
  function progOf(st) {
    const n = (a) => (Array.isArray(a) ? a.length : 0);
    const sum = (o) => (o && typeof o === "object" ? Object.values(o).reduce((a, b) => a + (Number(b) || 0), 0) : 0);
    return [Number(st.restoreN) || 0, sum(st.lv), Number(st.stars) || 0,
      n(st.ownedOutfits) + n(st.ownedAcc) + n(st.ownedColors) + n(st.ownedScenes) + n(st.ownedZhora) + n(st.items) + n(st.ownedBeauty)
        + Object.keys(st.courses && typeof st.courses === "object" ? st.courses : {}).length + (HOL ? HOL.prog(st.hol) : 0) + (STO ? STO.prog(st.story) : 0) + (SAN ? SAN.prog(st.santa) : 0) + (AUC ? AUC.prog(st.auc) : 0) + (TRP ? TRP.prog(st.trip) : 0),
      n(st.pays), n(st.claimed), n(st.refFriends), sum(st.ch2 && st.ch2.lv), KC ? KC.prog(st.chars) : 0, KF ? KF.prog(st.fl, st.quay) : 0];
  }
  // какая копия лучше: 1 — a, -1 — b, 0 — одинаковые. Копия, которую восстановил автор (/restore), главнее всех,
  // что были до восстановления. Дальше прогресс: если у одной всё не меньше и что-то больше, она и есть настоящая
  // (другая — старая или пустая). Иначе — у кого больше номер сохранения, потом — что свежее.
  function cmpSaves(a, b) {
    const na = Number(a.restoreN) || 0, nb = Number(b.restoreN) || 0;
    if (na !== nb) return na > nb ? 1 : -1;
    const pa = progOf(a), pb = progOf(b);
    let ge = true, le = true;
    pa.forEach((x, i) => { if (x < pb[i]) ge = false; if (x > pb[i]) le = false; });
    if (ge && !le) return 1;
    if (le && !ge) return -1;
    const ra = a.rev || 0, rb = b.rev || 0;
    if (ra !== rb) return ra > rb ? 1 : -1;
    const ta = a.savedAt || 0, tb = b.savedAt || 0;
    return ta > tb ? 1 : ta < tb ? -1 : 0;
  }
  // Порядок в сохранении до всех поправок: что должно быть объектом — объект, что списком — список, числа — числа.
  // Иначе шаги ниже падали (например, null в games — и игра открывалась пустой). Купленное не выбрасываем:
  // список, ставший объектом, разворачиваем обратно в список. Повторный запуск ничего не меняет.
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  function tidy(st) {
    const F = fresh();
    // курсы, записанные списком ["serial"], — в обычный вид { serial: 1 } (иначе купленный курс пропал бы)
    if (Array.isArray(st.courses)) { const c = {}; for (const k of st.courses) if (typeof k === "string" && k) c[k] = 1; st.courses = c; }
    for (const k in F) {
      const d = F[k], v = st[k];
      if (Array.isArray(d)) { if (!Array.isArray(v)) st[k] = isObj(v) ? Object.values(v) : []; }
      else if (isObj(d)) { if (!isObj(v)) st[k] = d; }
      else if (typeof d === "number") { const x = Number(v); st[k] = Number.isFinite(x) ? x : 0; }
      else if (typeof d === "string" && typeof v !== "string") st[k] = typeof v === "number" && Number.isFinite(v) ? String(v) : d;   // код приглашения 123 → "123", а не новый
    }
    for (const k in F.pick) {
      if (typeof F.pick[k] === "string" && typeof st.pick[k] !== "string") st.pick[k] = F.pick[k];
      else if (isObj(F.pick[k]) && !isObj(st.pick[k])) st.pick[k] = {};
    }
    if ("gap" in st.pick) st.pick.gap = !!st.pick.gap;
    // уровни — целые не меньше 0 (строка "10" ломала сложение: 10 + 1 давало "101", дробный — цену LIKES[2.7] в «Салоне»);
    // дробный округляем вверх — сумма уровней (прогресс) не уменьшится
    for (const k in st.lv) { const x = Number(st.lv[k]); st.lv[k] = Number.isFinite(x) ? Math.max(0, Math.ceil(x)) : 0; }
    for (const k of ["games", "jobs", "chars"]) for (const id in st[k]) if (!isObj(st[k][id])) delete st[k][id];
    // подруга, записанная просто именем, остаётся подругой (их число — часть прогресса); пустые записи ломали игру
    st.refFriends = st.refFriends.map((f) => (typeof f === "string" && f ? { name: f, at: 0 } : f)).filter(isObj);
    st.pays = st.pays.filter(isObj);
    if (st.home !== null && !isObj(st.home)) st.home = null;
    if (st.home && !Array.isArray(st.home.photos)) st.home.photos = isObj(st.home.photos) ? Object.values(st.home.photos) : [];
    if (st.home) st.home.photos = st.home.photos.filter(isObj);
    if (st.fl != null && !isObj(st.fl)) delete st.fl;
    if (st.quay != null && !isObj(st.quay)) delete st.quay;   // набережная «Цветочного» (с 25.12)
    for (const [k, M] of [["hol", HOL], ["story", STO], ["pres", GFT], ["santa", SAN], ["auc", AUC], ["trip", TRP]]) if (st[k] !== undefined) { const h = M ? M.fix(st[k]) : isObj(st[k]) ? st[k] : undefined; if (h) st[k] = h; else delete st[k]; }   // каникулы и история (с 25.12)
    st.mig = isObj(st.mig) ? st.mig : {};   // разовые отметки обновлений: { upd1216: 1, … } — новые отметки только сюда
  }
  // старые сохранения: купальник убран из игры (вернуть блёстки), кепка переехала в аксессуары
  let migrateNote = "";
  function migrateState(st) {
    let note = "";
    // заметки после обновления копятся по строке и показываются по очереди (раньше место было одно — лишняя ждала запуска)
    const addNote = (t) => { if (t && !note.split("\n").includes(t)) note = note ? note + "\n" + t : t; };
    try { tidy(st); } catch (e) { console.warn("migrate tidy", e); }
    try {   // шаги до 16.12; если какой-то споткнётся о старое сохранение, новые шаги ниже всё равно выполнятся
    st.pick = Object.assign(fresh().pick, st.pick || {});
    st.lv = Object.assign(fresh().lv, st.lv || {});
    st.pick.acc = st.pick.acc || {};
    st.pick.outfitColor = st.pick.outfitColor || {};
    st.ownedAcc = st.ownedAcc || [];
    st.ownedOutfits = st.ownedOutfits || []; st.ownedColors = st.ownedColors || [];
    // свой код для ссылки-приглашения (в настоящей игре его выдаёт сервер и привязывает к игроку)
    if (!st.refCode) st.refCode = Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
    st.refFriends = st.refFriends || [];
    // смена в «Лепесток-24» переехала во вкладку «Игры»: перенести её ожидание
    st.games = st.games || {};
    delete st.shiftAt;
    for (const k in st.games) delete st.games[k].cd;   // игры теперь без ожидания
    if (!st.gamesV2) {   // заработок в играх стал втрое меньше — старые рекорды пересчитать так же
      for (const k in st.games) st.games[k].best = Math.round((st.games[k].best || 0) / 3);
      st.gamesV2 = true;
    }
    // одно кресло → все процедуры параллельно: перенести работу, что уже шла
    st.jobs = st.jobs || {};
    if (st.salon) {   // старая работа шла по старому времени (часы) — сократить до нового
      const j = st.salon, OLD_H = [0.5, 1, 2, 3, 4, 6, 8, 12, 16, 24];
      const startAt = j.endsAt - OLD_H[j.from] * HOUR;
      st.jobs[j.proc] = { from: j.from, to: j.to, startAt, endsAt: Math.min(j.endsAt, startAt + MINS[j.from] * MIN) };
    }
    delete st.salon;
    st.scene = st.scene || "room"; st.ownedScenes = st.ownedScenes || [];
    st.zhoraWear = st.zhoraWear || ""; st.ownedZhora = st.ownedZhora || [];
    st.makeup = mlOpen(st.makeup || {});   // образ надели на странице до 28.12: она не знает сжатых рисунков
    if (!st.home) { const t = Date.now(); st.home = { food: 70, foodAt: t, mood: 70, moodAt: t, photos: [], happyDay: null }; }   // дом Жоры (salon.js)
    if (st.pick.cap) st.pick.acc.head = "cap";
    delete st.pick.cap;
    // бьюти-процедуры: покупки только добавляются; выбрано может быть только своё (или бесплатное «Свои»)
    st.ownedBeauty = Array.isArray(st.ownedBeauty) ? [...new Set(st.ownedBeauty.filter((x) => typeof x === "string"))] : [];
    // курсы за 💎: { serial: когда купила, game: … } — только добавляются
    const cs = st.courses && typeof st.courses === "object" && !Array.isArray(st.courses) ? st.courses : {};
    st.courses = {}; for (const k in COURSES) if (cs[k]) st.courses[k] = Number(cs[k]) || 1;
    if (KF && st.fl) st.fl = KF.fix(st.fl);   // «Цветочный»: проверить сохранение острова
    if (KF && KF.fixQ && st.quay) st.quay = KF.fixQ(st.quay);
    // 12.12: причёски из бьюти-процедур заменили на новые с фото — купленные старые меняем на похожие новые бесплатно
    const swapped = [];
    st.ownedBeauty = [...new Set(st.ownedBeauty.map((k) => { const to = k.startsWith("bHair:") && HAIR_SWAP[k.slice(6)]; if (to) swapped.push(to); return to ? "bHair:" + to : k; }))];
    if (HAIR_SWAP[st.pick.bHair]) st.pick.bHair = HAIR_SWAP[st.pick.bHair];
    if (Array.isArray(st.myLooks)) for (const L of st.myLooks) if (L && L.p && typeof L.p === "object" && HAIR_SWAP[L.p.bHair]) L.p.bHair = HAIR_SWAP[L.p.bHair];
    if (swapped.length) addNote(`💇‍♀️ Новые причёски! Вместо старых у тебя бесплатно: ${swapped.map((id) => "«" + B_HAIR.find((x) => x.id === id).name + "»").join(", ")} — «Бьюти-процедуры» → «Причёски»`);
    for (const a in BEAUTY) {
      const B = BEAUTY[a], x = B.list.find((y) => y.id === st.pick[B.key]);
      // купленная причёска «Сияния», а glow.js не скачался (плохая сеть): её нет в списке только в этот запуск — выбор не сбрасываем
      if (!x && a === "bHair" && !window.KlavaGlow && /^y\d+$/.test(st.pick.bHair) && st.ownedBeauty.includes("bHair:" + st.pick.bHair)) continue;
      if (!x && !window.KlavaFace && /^(?:f[ceblmn]|ec)\d\d$/.test(st.pick[B.key]) && st.ownedBeauty.includes(a + ":" + st.pick[B.key])) continue;   // то же для купленных глаз, губ и носов, если не скачался face-looks.js
      if (!x || (x.price && !st.ownedBeauty.includes(a + ":" + x.id))) st.pick[B.key] = B.list[0].id;
    }
    // «Голливуд» на 10 уровне волос заменили волосами из сериала — сразу показать их в родном ягодном цвете
    if (st.pick.hairStyle === "hollywood") {
      st.pick.hairStyle = "serial"; st.pick.hairColor = SERIAL_COL;
      addNote("💇‍♀️ Новые волосы 10 уровня — как у Клавы в сериале! Другой цвет можно выбрать в «Волосах»");
    }
    if (st.ownedOutfits.includes("swimsuit")) {
      st.ownedOutfits = st.ownedOutfits.filter((x) => x !== "swimsuit");
      st.glitter += 60; addNote("Купальник убрали из игры — вернули 60 💎");
    }
    if (!OUTFITS.some((o) => o.id === st.pick.outfit)) st.pick.outfit = "hoodie_dirty";
    if(!Array.isArray(st.pays))st.pays=[];
    for(const x of st.pays){
      if(x?.r && x.b && [100,500,525,1100,5750].includes(x.bc) && x.bg===2*x.bc && x.p==="gl"+x.bc){
        flowerBonus(st,2*x.bc);x.bc*=3;
      }
    }
    st.pays = st.pays || []; st.claimed = st.claimed || [];
    if (st.pays.some((x) => x.p === "start") && !st.items.includes(KIT.item)) st.items.push(KIT.item);   // набор куплен, а образ не дошёл (кнопку бота нажали в старой версии игры)
    st.likes = Math.max(0, Number(st.likes) || 0); st.glitter = Math.max(0, Number(st.glitter) || 0);
    // гардероб: вещи только добавляются (номера не выбрасываем, даже незнакомые — вдруг каталог не загрузился)
    st.items = Array.isArray(st.items) ? [...new Set(st.items.filter((x) => typeof x === "string"))] : [];
    // First ★20 release shifted the royal sets by one group. Preserve the original
    // entry too, since that ID also denoted an archived dress before ★20.
    for (const tier of [1,2,3]) {
      const prefix='lx'+tier+'x', shifted=prefix+'1x49', original=prefix+'0x49', hair=prefix+'13x49';
      if (!st.items.includes(shifted) || st.items.includes(original) || !st.ownedBeauty.includes('bHair:'+hair)) continue;
      st.items.push(original);
      if (st.wear?.dress===shifted) st.wear.dress=original;
      if (Array.isArray(st.myLooks)) for (const look of st.myLooks) if (look?.w?.dress===shifted) look.w.dress=original;
    }
    st.looks = Array.isArray(st.looks) ? st.looks : [];
    st.wear = st.wear && typeof st.wear === "object" && !Array.isArray(st.wear) ? st.wear : {};
    if (st.rent !== undefined && !rentOn(st)) {   // сутки образа кончились, пока игра была закрыта: Клава снова в своём
      const r = isObj(st.rent) && KI && KI.byId(st.rent.id);
      if (rentEnd(st) && r) addNote(`⏳ Сутки прошли — образ «${r.name}» вернулся в «Сияние»`);
    }
    for (const k in st.wear) {   // надето только своё (или взятое на сутки) и только на своё место; платье не носят поверх верха и низа
      const it = KI && KI.byId(st.wear[k]);
      if (!hasItem(st, st.wear[k]) || (it && it.slot !== k)) delete st.wear[k];
    }
    fixHalves(st.wear);
    if (st.sep !== undefined && (!st.sep || typeof st.sep !== "object" || Array.isArray(st.sep))) delete st.sep;   // 24.12: прежние верх и низ (applyWear)
    // «Мои образы»: только целые записи, без повторов id; доступно ли то, что в образе, проверяется, когда его надевают (fitLook)
    const mlIds = new Set();
    st.myLooks = (Array.isArray(st.myLooks) ? st.myLooks : []).filter((L) => L && typeof L === "object" && typeof L.id === "string" && L.id
      && !mlIds.has(L.id) && mlIds.add(L.id) && L.p && typeof L.p === "object" && !Array.isArray(L.p)).slice(-ML_MAX);
    for (const L of st.myLooks) {
      L.n = mlName(L.n) || "Образ";
      if (!L.m || typeof L.m !== "object" || Array.isArray(L.m)) L.m = {};
      L.m = mlPack(L.m);   // образы, сохранённые до 28.12
      if (!L.w || typeof L.w !== "object" || Array.isArray(L.w)) L.w = {};
      L.t = Number(L.t) || 0;
    }
    if (st.show !== undefined) st.show = (Array.isArray(st.show) ? st.show : []).filter((id, i, a) => mlIds.has(id) && a.indexOf(id) === i).slice(0, 15);   // ★50: образы для «Перевоплощения»
    st.chestN = Object.assign({ s: 0, g: 0, d: 0 }, st.chestN || {});
    // глава 2: уровни 0…5; ремонт оставляем, только если он про следующий уровень этой зоны
    const c2 = st.ch2 && typeof st.ch2 === "object" ? st.ch2 : {}, lv2 = {};
    for (const z of CH2_ZONES) lv2[z] = Math.max(0, Math.min(5, Math.floor(Number(c2.lv && c2.lv[z]) || 0)));
    const j2 = c2.job && typeof c2.job === "object" ? c2.job : null;
    st.ch2 = {
      lv: lv2,
      job: j2 && CH2_ZONES.includes(j2.z) && j2.to === lv2[j2.z] + 1 && j2.to <= 5 && Number(j2.endsAt) > 0
        ? { z: j2.z, to: j2.to, startAt: Number(j2.startAt) || 0, endsAt: Number(j2.endsAt) } : null,
      at: Math.max(0, Number(c2.at) || 0), bank: Math.max(0, Number(c2.bank) || 0),
      stars: Math.max(0, Math.min(5, Math.floor(Number(c2.stars) || 0))), seen: !!c2.seen,
    };
    // 11.12: тушь «Длинные» и «Кукольные» больше не прячет наращивание (и на примерке все плитки «Ресниц» были одинаковые) —
    // один раз сказать тем, у кого наращивание куплено или раздел «Ресницы» уже открыт (заметка встаёт в очередь за другими)
    if (!st.lashFix) {
      st.lashFix = 1;
      if (st.ownedBeauty.some((k) => k.startsWith("lash:"))) addNote("💫 Починили ресницы: купленное наращивание теперь видно всегда, тушь его только красит");
      else if (st.lv && st.lv[BEAUTY.lash.proc] >= 10) addNote("💫 Починили ресницы: на примерке теперь видно все 10 видов наращивания — «Бьюти-процедуры» → «Ресницы»");
    }
    } catch (e) { console.warn("migrate", e); }
    // ---------- 16.12 и дальше: каждый шаг в своём try; только добавляет (объединение, максимум), повтор ничего не меняет ----------
    // 16.12: большое обновление — один раз сказать, что куда переехало (в очередь за другими заметками). Новенькой не нужно: флаг ставим молча
    try {
      if (!st.mig || typeof st.mig !== "object" || Array.isArray(st.mig)) st.mig = {};
      if (!st.mig.upd1216) {
        st.mig.upd1216 = 1;
        if (!isNewPlayer) addNote("✨ Обновление: новый раздел «Сияние», Дом — в меню, Цветочный и Герои — в «Играх», Курсы — в «Бонусах»");
      }
    } catch (e) { console.warn("migrate upd1216", e); }
    // 24.12: прокат образов, дуэль подруг, корона за 7 дней — один раз сказать тем, кто уже играет
    try {
      if (!st.mig.upd1224) {
        st.mig.upd1224 = 1;
        if (!isNewPlayer) addNote("✨ Новое: образы LUXURY на день, дуэль подруг и корона за 7 дней подряд");
      }
    } catch (e) { console.warn("migrate upd1224", e); }
    // 25.12: коллекция «1–5» открыта всем с 20% вау. Кто купил ★ раньше — тем цена первой обратно, один раз (о ней скажет окно newsTick)
    try {
      if (!st.mig.upd1225) {
        st.mig.upd1225 = 1;
        if (Math.floor(Number(st.stars) || 0) >= 1) { st.glitter += STAR_BACK; st.mig.starBack = 1; }
      }
    } catch (e) { console.warn("migrate upd1225", e); }
    // 16.12 «Дом»: уход — новый ключ S.care. Нет его — создаём из старого S.home (сытость Жоры, настроение Клавы), остальные шкалы 80%;
    // есть — только чиним (числа 0…100, сон не дольше 15 минут). S.home не трогаем: там альбом и «Счастливый день».
    // clock() здесь ещё нельзя (объявлен ниже) — время считаем так же, как он
    try { if (KH) KH.fix(st, Date.now() + (TEST ? Number(st.timeShift) || 0 : 0)); } catch (e) { console.warn("migrate care", e); }
    try { if (!(Number(st.schema) > SCHEMA)) st.schema = SCHEMA; } catch (e) { console.warn("migrate schema", e); }   // формат сохранения — последним шагом
    window.KlavaGlow?.migrateDyes?.(st);
    return note;
  }
  // копия из облака или от бота → полноценное состояние игры (те же поправки, что и у своего сохранения)
  const normalize = (d) => { const st = Object.assign(fresh(), JSON.parse(JSON.stringify(d))); migrateState(st); return st; };
  try { migrateNote = migrateState(S); }
  catch (e) { console.warn("migrate", e); if (rawLocal) lsSet(SAVE + "_bad", rawLocal); }   // сюда не должно доходить; исходник — в «…_bad»
  lastJson = body();   // поправки старого сохранения — не новый прогресс: номер и время сохранения не трогаем
  writeLocal();
  let mood = "normal", moodT = 0, tab = "main", ptab = "proc", wtab = "things";
  let etab = "bonus";   // «Бонусы»: подвкладка «🎁 Бонусы» (bonus) или «🎬 Курсы» (courses)
  let expr = "", exprT = 0, exprLast = "";   // мимика главной Клавы (faceTick)
  // вкладки, где главная Клава стоит в полный рост (Гардероб и «Сияние»: видно всю одежду и обувь)
  const stageFull = () => tab !== "proc";   // «Красота» — лицо крупно, остальное — в полный рост (с 1.01.2027)
  const UI = window.KlavaUI;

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

  const EMP = window.Empire || { on: () => false, TITLE: "", gift() { } };   // ★30 «Императрица Вселенной» (empire.js)
  const BRIL = EMP.D || { on: () => false };   // ★40 «Бриллиантовая Богиня»
  const ETE = EMP.E || { on: () => false }, SHW = window.KlavaShow || null;   // ★50 «Владычица Вечности» и «Перевоплощение» (eternity.js)
  const HIGH = (s) => ETE.on(s) ? ETE : BRIL.on(s) ? BRIL : EMP, highKey = (s) => ETE.on(s) ? "emp50" : BRIL.on(s) ? "emp40" : "emp30", highTxt = (E) => E === ETE ? "ete-txt" : E === BRIL ? "bril-txt" : "emp-gold";
  const starTitle = (n) => EMP.on(n) ? EMP.titleOf ? EMP.titleOf(n) : EMP.TITLE : n >= 20 ? "Богиня Сияния" : n >= 10 ? "Звезда Мальдив" : n >= 5 ? "Звезда Москвы" : n >= 1 ? "Звезда района" : "";
  // ступени «Сияния» (★), как на образце №11: корона и рамка имени в топе. ★1–4 — розовое, ★5–9 — золотое,
  // ★10 и выше — божественное (корона с крыльями). Пороги — как у титулов starTitle (5 и 10)
  const GLOW_TIERS = [null,
    { id: "pink", name: "Розовое сияние" },
    { id: "gold", name: "Золотое сияние" },
    { id: "purple", name: "Божественное сияние" },{id:"diamond", name:"Божественная роскошь"}, { id: "empress", name: EMP.NAME }, { id: "bril", name: BRIL.NAME }, { id: "ete", name: ETE.NAME }];
  const glowTier = (s) => { s = Math.floor(+s || 0); return ETE.on(s) ? 7 : BRIL.on(s) ? 6 : EMP.on(s) ? 5 : s >= 20 ? 4 : s >= 10 ? 3 : s >= 5 ? 2 : s >= 1 ? 1 : 0; };
  // Что можно ПОКУПАТЬ в «Сиянии»: первая коллекция «1–5» открыта всем с 20% вау, без ★ (с 25.12.2026), дальше — по ★.
  // Корона, титул, свечение и место в топе — по-прежнему только за ★ (glowTier)
  const GLOW_WOW = 20;
  const glowOpen = (st) => Math.max(glowTier(st.stars), wowOf(st) >= GLOW_WOW ? 1 : 0);
  const tierNeed = (t) => (t === 1 ? GLOW_WOW + "% вау" : "★" + [0, 1, 5, 10, 20, 30, 40, 50][t]);

  // ---------------- отрисовка Клавы ----------------
  // параметры рисунка для любого состояния: настоящего (S) или примерки перед покупкой
  function optsOf(st, extra) {
    return Object.assign({
      hairStyle: st.pick.bHair || st.pick.hairStyle, hairColor: st.pick.hairColor, hairTune:window.KlavaGlow?.tune?.(st,st.pick.hairColor), skinLv: st.lv.skin, teethLv: st.lv.teeth,
      gap: st.lv.teeth < 3 ? true : st.pick.gap, nose: st.pick.nose, glasses: st.pick.glasses, glassesColor: st.pick.glassesColor,
      outfit: st.pick.outfit, outfitColor: st.pick.outfitColor[st.pick.outfit], mood: "normal", aura: st.stars,
      head: st.pick.acc.head === "cap" && !st.course ? null : st.pick.acc.head, ears: st.pick.acc.ears, neck: st.pick.acc.neck,
      makeup: st.makeup, wear: wearOf(st.wear), stage: stageOf(wowOf(st)),
      eyeColor: st.pick.eyes && st.pick.eyes !== "brown" ? (EYE_COLORS.find((e) => e.id === st.pick.eyes) || {}).c : undefined,
      lens: st.pick.eyes && st.pick.eyes !== "brown" ? (EYE_COLORS.find((e) => e.id === st.pick.eyes) || {}).lens : undefined,
      browShape: st.pick.brow || undefined, lashExt: st.pick.lash || undefined,
      // «Внешность» из бьюти-процедур
      eyeShape: st.pick.bEyes || undefined, noseShape: st.pick.bNose || undefined, faceShape: st.pick.bFace || undefined,
      skinTone: st.pick.bTone || undefined, skinFx: st.pick.bSkin || undefined, earShape: st.pick.bEars || undefined,
      lipShape: st.pick.bLips || undefined, teethShape: st.pick.bTeeth || undefined,
    }, extra || {});
  }
  const stageOf = (w) => w >= 80 ? 3 : w >= 40 ? 2 : w >= 10 ? 1 : 0;
  // номера надетых вещей → сами вещи для рисунка
  function wearOf(w) { const W = {}; if (KI && w) for (const k in w) { if(w[k]==="ynt204")continue; const it = KI.byId(w[k]); if (it) W[it.slot] = it; } return W; }
  function klavaOpts(extra) { return optsOf(S, Object.assign({ mood }, extra || {})); }
  // Волосы из сериала и голливудская улыбка — картинки внутри рисунка, а новая картинка появляется не в тот же миг.
  // Поэтому новый рисунок сначала лежит невидимым поверх старого и сменяет его, когда картинки готовы: Клава не мигает.
  // Наряд, которого ещё нет на телефоне, надеваем только когда пришли его картинки: до этого Клава стоит в прежнем (с 30.12)
  let drawN = 0, waitKey = "", waitFrom = 0, hintT = 0, klavaFull = null, klavaTab = null;   // в каком виде Клава нарисована сейчас (полный рост или по пояс) и на какой вкладке
  const HIDE = { position: "absolute", top: "0", left: "50%", transform: "translateX(-50%)", opacity: "0", "pointer-events": "none" };
  function dressHint(on) {   // «Наряд загружается…» — если ждём дольше полсекунды
    let el = $("klHint");
    if (!on) { clearTimeout(hintT); hintT = 0; if (el) el.hidden = true; return; }
    if (hintT) return;
    hintT = setTimeout(() => {
      if (!el) { el = document.createElement("div"); el.id = "klHint"; el.className = "kl-hint"; el.textContent = "👗 Наряд загружается…"; document.querySelector(".stage").appendChild(el); }
      el.hidden = false;
    }, 500);
  }
  // Бальные платья шире экрана: отодвигаем Клаву ровно настолько, чтобы платье вошло целиком. В гардеробе рядом вещи, поэтому там — не больше чем в полтора раза (целиком — кнопка 🔍)
  function wideView(o) {
    const d = o.wear && o.wear.dress, s0 = window.Maison && Maison.span ? [d, ...["coat", "bottom", "top"].map((k) => o.wear && o.wear[k]).filter((x) => x && x.t30)].filter((x) => x && x.key24).map((x) => Maison.span(x.key24)).filter(Boolean).reduce((a, b) => a ? [Math.min(a[0], b[0]), Math.max(a[1], b[1])] : b, null) : null, s1 = window.Maison && Maison.side30 ? Maison.side30(o.wear) : null, s = s0 && s1 ? [Math.min(s0[0], s1[0]), Math.max(s0[1], s1[1])] : s0 || s1, box = $("klava"), W = box.clientWidth, H = box.clientHeight; if (!s || !W || !H) return "";
    const vis = W / Math.min(W / 1004, H / 3110), need = 2 * Math.max(502, 392 - s[0], s[1] - 392) + 70, w = tab === "main" || $("app").classList.contains("solo") ? need : Math.min(need, vis * 1.45);
    return w > vis ? `${Math.round(392 - w / 2)} -190 ${Math.round(w)} 3110` : "";
  }
  // Адреса картинок, в которых Клава сейчас. Отдельный ключ klava_pics, к сохранению игры не относится: index.html заказывает их при
  // следующем открытии сразу, не дожидаясь кода, — и Клава появляется раньше (1.01.2027)
  let picsAt = 0, picsWas = "";
  function keepPics(el) {
    if (tab === "glow" || Date.now() - picsAt < 3000) return; picsAt = Date.now();
    const u = [...new Set([...el.querySelectorAll("image")].map((i) => i.getAttribute("href")))].filter((x) => x && /^[\w./?=-]{5,90}$/.test(x)).slice(0, 8), s = JSON.stringify(u);
    if (s !== picsWas) { picsWas = s; try { localStorage.setItem("klava_pics", s); } catch (e) { } }
  }
  function drawKlava(immediate=false) {
    const o0 = { expr, live: true, full: stageFull() }, cf = careFace();
    if (cf) {   // уход: спит — глаза закрыты и «Zz» (настроение не важно); грустит или устала — такое лицо вместо спокойного
      o0.care = cf.care;
      if (cf.sleep) { o0.expr = "sleep"; o0.mood = "normal"; } else if (!expr && cf.base) o0.expr = cf.base;
    }
    let o = klavaOpts(o0);
    if (tab === "glow" && window.KlavaGlowShop) o = KlavaGlowShop.stage(o);   // «✨ Сияние»: в полный рост и примерка (вещь для головы — по пояс)
    if (tab === "proc" && !o.full && !o.view) o.view = "-110 -170 1004 1190";   // «Красота»: лицо крупнее
    if (o.full && !o.view) { const v = wideView(o); if (v) o.view = v; }
    const full = !!o.full; klavaTab = tab; UI.track();
    if (full !== klavaFull) { klavaFull = full; document.querySelector(".stage").classList.toggle("full", full); }   // в полный рост — без значка титула (он закрыл бы ноги)
    const box = $("klava"), html = A.klavaSVG(o).replace("<svg ", '<svg preserveAspectRatio="xMidYMax meet" '), n = ++drawN, wait = A.picsWait ? A.picsWait(html) : null, old = box.firstElementChild;
    if (!old || old.classList.contains("kl-wait") || !html.includes("<image") || (immediate===true && !wait)) { box.innerHTML = html; waitFrom = 0; dressHint(false); keepPics(box); return; }
    for (const c of [...box.children]) if (c !== old) c.remove();   // ждали другой наряд — он уже не нужен
    box.insertAdjacentHTML("beforeend", html);
    const svg = box.lastElementChild;
    svg.classList.remove("kl-wait");
    let cap = 300;
    if (wait) {   // сколько ещё ждём: 20 секунд от нажатия, а не от последней перерисовки (Клава моргает и меняет лицо)
      const key = Object.values(o.wear || {}).map((w) => (w && (w.id || w.kind)) || w).join(); if (!waitFrom || key !== waitKey) { waitKey = key; waitFrom = Date.now(); }
      cap = Math.max(300, 20000 - (Date.now() - waitFrom));
    } else waitFrom = 0;
    dressHint(!!wait);
    for (const k in HIDE) svg.style.setProperty(k, HIDE[k]);
    const ready = [...svg.querySelectorAll("image")].map((im) => new Promise((ok) => { im.addEventListener("load", ok); im.addEventListener("error", ok); }));
    Promise.race([Promise.all(ready.concat(wait || [])), new Promise((ok) => setTimeout(ok, cap))]).then(() => {
      if (n !== drawN) { svg.remove(); return; }
      waitFrom = 0; dressHint(false); keepPics(svg); if (A.picsFix) A.picsFix(svg);
      for (const k in HIDE) svg.style.removeProperty(k);
      for (const c of [...box.children]) if (c !== svg) c.remove();
    });
  }
  // грустная или уставшая Клава не хохочет, не подмигивает и не шлёт поцелуи — улыбается или смущается
  const GLOOM = { laugh: "smile", wink: "smile", kiss: "shy", sly: "smile" };
  const gloomy = () => { const cf = careFace(); return !!cf && !cf.sleep && !!(cf.k.sad || cf.k.tired); };
  function setMood(m, ms) { if (GLOOM[m] && gloomy()) m = GLOOM[m]; mood = m; expr = ""; drawKlava(); clearTimeout(moodT); moodT = setTimeout(() => { mood = "normal"; drawKlava(); }, ms); }
  // самочувствие из «Дома» для рисунка и мимики (null — home.js не загрузился)
  function careFace(pool) { try { return KH ? KH.face(pool) : null; } catch (e) { console.error(e); return null; } }
  // Мимика: пока Клава ничего не делает, она то улыбается, то косится, то подмигивает, то задумывается.
  // Выражение держится 1,6–3 с, между ними 3,5–7,5 с обычное лицо. Вкладка скрыта, открыта игра на весь экран или Клавы не видно — пауза.
  // Моргает Клава сама (CSS, без перерисовки)
  const IDLE = [["smile", 6], ["lookL", 3], ["lookR", 3], ["lookUp", 2], ["wink", 2], ["laugh", 2], ["think", 2], ["shy", 2], ["dreamy", 2], ["sly", 1], ["wow", 1], ["kiss", 1]];
  const IDLE_W = IDLE.reduce((a, x) => a + x[1], 0);
  // Уход («Дом»): голодная иногда мечтает о еде (облачко 🍔), уставшая зевает, грустная плачет, чумазая стесняется,
  // а когда всё хорошо — сияет чаще и паузы короче. Спит — мимики нет (глаза закрыты)
  function faceTick() {
    clearTimeout(exprT);
    const cf = careFace(IDLE), happy = !!(cf && cf.k.happy);
    if (expr) { expr = ""; if (mood === "normal") drawKlava(); exprT = setTimeout(faceTick, happy ? 2500 + Math.random() * 3000 : 3500 + Math.random() * 4000); return; }
    const box = $("klava");
    if (document.hidden || inGame() || !box || !box.getClientRects().length || mood !== "normal" || (cf && cf.sleep)) { exprT = setTimeout(faceTick, 2000); return; }
    const pool = cf && cf.pool.length ? cf.pool : IDLE, W = cf ? pool.reduce((a, x) => a + x[1], 0) : IDLE_W;
    let e = exprLast, guard = 0;
    while (e === exprLast && guard++ < 20) { let r = Math.random() * W; e = (pool.find((x) => (r -= x[1]) < 0) || pool[0])[0]; }
    expr = exprLast = e; drawKlava();
    if (e === "hungry") careThink("🍔");
    exprT = setTimeout(faceTick, 1600 + Math.random() * 1400);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { clearTimeout(exprT); exprT = setTimeout(faceTick, 1500); } });

  // Жора: фраза в облачке, подпрыгивает; облачко само прячется через 5 с
  const ZH_SCENE = { room: "Дом! Дом!", salon: "Зоя! Зоя!", kiosk: "Цветочки! Цветочки!", park: "Гулять! Гулять!",
    city: "Москва! Москва!", maldives: "Мальдивы! Мальдивы!", wedding: "Горько! Горько!",
    cafe: "Кофейку! Кофейку!", green: "Джунгли! Джунгли!", lavender: "Бабочки! Бабочки!", bday: "Тор-р-рт! Тор-р-рт!",
    newyear: "Ёлочка, гор-р-ри!", balloons: "Летим! Летим!", shell: "Буль-буль! Буль-буль!", dream: "Звёздочка! Звёздочка!", nyrink: "На каток! На каток!" };
  const hungry = () => (KH ? KH.need("z", "food") < 30 : SAL && SAL.need("food") < 30);
  function zhora(text) {
    const w = wow();
    let pool = w >= 100 ? ["Клава — икона!", "Саянг!"] : w >= 50 ? ["Клава — красавица!", "Саянг!", "Свадьба!"] : ["Клава — чучело!", "Чучело!", "Кр-р-расота? Нет!"];
    pool.push(ZH_SCENE[S.scene] || "Саянг!");
    if (Object.keys(S.jobs).some((id) => !jobLeft(id))) pool.push("Готово! Готово!");
    if (S.zhoraWear) pool.push("Жор-р-ра кр-р-расавчик!");
    if (hungry()) pool = ["Есть хочу! Есть хочу!", "Есть хочу! Есть хочу!", "Клава, покор-р-рми!"];
    // уход: спящий Жора сам не болтает; когда ему или Клаве плохо — говорит про это
    if (KH && !text) { if (KH.asleep("z")) return; const cs = KH.zhSay(); if (cs) pool = cs; }
    const b = $("zhoraBubble");
    b.textContent = text || pool[Math.floor(Math.random() * pool.length)];
    b.classList.remove("pop", "off"); void b.offsetWidth; b.classList.add("pop");
    const zw = document.querySelector(".zhora-wrap");
    zw.classList.add("talk"); clearTimeout(zhora.k); zhora.k = setTimeout(() => zw.classList.remove("talk"), 5000);   // пока облачко — без значка 🍽
    if (zw.classList.contains("zs-sad") || zw.classList.contains("zs-sleep")) { clearTimeout(zhora.t); zhora.t = setTimeout(() => b.classList.add("off"), 5000); return; }   // поник — не прыгает
    zw.classList.remove("hop"); void zw.offsetWidth; zw.classList.add("hop");
    clearTimeout(zhora.h); zhora.h = setTimeout(() => zw.classList.remove("hop"), 700);   // потом снова тихо покачивается
    clearTimeout(zhora.t); zhora.t = setTimeout(() => b.classList.add("off"), 5000);
  }
  const drawZhora = () => {
    let st = null;
    try { st = KH ? KH.zh() : null; } catch (e) { console.error(e); }
    $("zhora").innerHTML = A.zhoraSVG(S.zhoraWear, st);
    // уход: спит, поник (грустный, голодный или усталый), чумазый, счастлив (прыгает чаще)
    const zw = document.querySelector(".zhora-wrap"), happy = !!(KH && !st && KH.flags("z").happy);
    zw.classList.toggle("zs-sleep", !!(st && st.sleep));
    zw.classList.toggle("zs-sad", !!(st && !st.sleep && (st.sad || st.hungry || st.tired)));
    zw.classList.toggle("zs-dirty", !!(st && st.dirty));
    zw.classList.toggle("zs-happy", happy);
    markHungry();
  };
  const markHungry = () => document.querySelector(".zhora-wrap").classList.toggle("hungry", !!hungry());
  // Жора говорит голосом, только когда его потрогали (сам по себе — молча, чтобы не надоедал)
  const ZH_VOICE = { "Клава — чучело!": "z_chuchelo", "Клава — красавица!": "z_krasavica", "Готово! Готово!": "z_ready",
    "Горько! Горько!": "z_gorko", "Кр-р-расота!": "z_beauty", "Жор-р-ра кр-р-расавчик!": "z_beauty" };
  function zhoraTalk(text) {
    zhora(text);
    const v = ZH_VOICE[$("zhoraBubble").textContent];
    if (v) SND.voice(v, 0.15); else SND.sfx("squawk", { rate: 0.95 + Math.random() * 0.15 });
  }
  // ---------------- уход на главной сцене («Дом», home.js) ----------------
  // Значок нужд справа под полоской «вау»: до трёх самых низких шкал (ниже 50%) Клавы и Жоры, нажать — открыть «Дом».
  // с 1.01.2027 — кольца справа: сытость, радость, сон (когда пора мыться — чистота). Нажала — открыла «Дом»
  function drawCareBadge() { if (KH && tab === "main") UI.care((n) => KH.need("k", n)); }
  // облачко-мысль над головой Клавы (голодная думает о 🍔)
  function careThink(icon) {
    const st = document.querySelector(".stage"), svg = $("klava").querySelector("svg");
    if (!st || !svg || !svg.viewBox || !svg.viewBox.baseVal) return;
    const vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), sr = st.getBoundingClientRect();
    if (!vb.width || !r.width) return;
    const k = Math.min(r.width / vb.width, r.height / vb.height), ox = r.left + (r.width - vb.width * k) / 2 - sr.left, oy = r.top + (r.height - vb.height * k) / 2 - sr.top;
    let el = $("careThink");
    if (!el) { el = document.createElement("div"); el.id = "careThink"; el.className = "care-think"; el.setAttribute("aria-hidden", "true"); st.appendChild(el); }
    el.innerHTML = `<b>${icon}</b>`;
    el.style.left = Math.max(4, ox + (150 - vb.x) * k) + "px"; el.style.top = Math.max(40, oy + (40 - vb.y) * k) + "px";
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    clearTimeout(careThink.t); careThink.t = setTimeout(() => el.classList.remove("on"), 2400);
  }
  // раз в полсекунды: самочувствие поменялось (проголодалась, уснул, проснулась…) — перерисовать Клаву и Жору
  let careSig = "";
  function careTick(force) {
    if (!KH) return;
    try {
      const sg = KH.sig();
      if (sg !== careSig || force) {
        careSig = sg;
        if (mood === "normal") { expr = ""; drawKlava(); }
        drawZhora();
      }
      drawCareBadge();
    } catch (e) { console.error(e); }
  }
  // фон сцены перерисовываем только при смене (иначе анимации начинались бы заново)
  function drawScene(fade) {
    const el = $("scene");
    el.innerHTML = window.KlavaScenes.svg(S.scene);
    if (fade) { el.classList.remove("in"); void el.offsetWidth; el.classList.add("in"); }
  }

  function toast(t, ms) {   // ms — сколько показывать (длинной заметке после обновления — подольше)
    const el = $("toast"); el.textContent = t; el.style.top = UI.toastTop(); el.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), ms || 2600);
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
    $("ticketPill").hidden = !S.tickets && !(TRP && isObj(S.trip) && S.trip.n);   // ездила в отпуск — касса всегда под рукой
    $("tickets").textContent = S.tickets || 0;
    $("starsPill").hidden = S.stars === 0;
    $("stars").textContent = S.stars;
    const t = starTitle(S.stars);
    $("titleBadge").hidden = !t && !S.course;
    const emp = EMP.on(S.stars), tb = $("titleBadge"); tb.classList.toggle("emp", emp); const ete = ETE.on(S.stars), bril = !ete && BRIL.on(S.stars), shN = ete ? shList().length : 0; for (const q of [tb, $("starsPill")]) { q.classList.toggle("bril", bril); q.classList.toggle("ete", ete); } if (ete) tb.dataset.act = "shPlay"; else delete tb.dataset.act; $("klava").classList.toggle("emp", emp); $("starsPill").classList.toggle("emp", emp);
    if (emp) { const ek = [ete, bril, shN > 1, !!S.course].join(); if (tb.dataset.emp !== ek) { tb.dataset.emp = ek; tb.innerHTML = HIGH(S.stars).badge() + (shN > 1 ? '<i class="et-go">▶</i>' : "") + (S.course ? "<small>🎬 АВТОР</small>" : ""); } }
    else { delete tb.dataset.emp; tb.textContent = [t ? "★ " + t : "", S.course ? "🎬 Автор" : ""].filter(Boolean).join(" · "); }
  }

  // ---------------- работы у Зои (все процедуры параллельно) ----------------
  const jobLeft = (id) => S.jobs[id] ? Math.max(0, S.jobs[id].endsAt - Date.now()) : 0;
  const jobPct = (id) => { const j = S.jobs[id]; return Math.min(100, Math.max(0, (Date.now() - j.startAt) / (j.endsAt - j.startAt) * 100)); };
  const rushCost = (id) => Math.max(5, Math.ceil(jobLeft(id) / HOUR * 5));
  const jobIds = () => PROCS.map((p) => p.id).filter((id) => S.jobs[id]);
  const jobSig = () => jobIds().map((id) => id + (jobLeft(id) ? "" : "!")).join(",");
  // «Главное дело» внизу главного экрана: забрать готовое, начать процедуру, открыть салон или поднять ★ — что сейчас полезнее всего
  const jobChips = (ids) => `<div class="sl-jobs">${ids.map((id) => {
    const p = PROCS.find((x) => x.id === id), r = !jobLeft(id);
    return `<button class="sj ${r ? "ready" : ""}" data-act="${r ? "collect" : "jobGo"}" data-v="${id}">${p.icon}<b id="sj_${id}">${r ? "Забрать!" : shortClock(jobLeft(id))}</b></button>`;
  }).join("")}</div>`;
  function deal() {
    const ids = jobIds(), ready = ids.find((id) => !jobLeft(id)), nm = (id) => PROCS.find((p) => p.id === id);
    const D = (i, b, small, btn) => `<div class="dl"><i>${i}</i><div class="dl-t"><b>${b}</b><small>${small}</small></div>${btn}</div>`, B = (a, v, t, c) => `<button class="btn ${c || ""}" data-act="${a}" data-v="${v}">${t}</button>`;
    if (ready) { const p = nm(ready); return D(p.icon, "Готово!", `${p.name}: уровень ${S.jobs[ready].to} ждёт тебя`, B("collect", ready, "Забрать", "pulse")); }
    if (startOn() && startReady()) return D("🎁", "Образ в подарок", "Три шага пройдены, выбирай", B("startGo", "", "Выбрать", "pulse"));
    const free = PROCS.filter((p) => S.lv[p.id] < 10 && !S.jobs[p.id]).sort((a, b) => S.lv[a.id] - S.lv[b.id]), p = free[0];
    if (p) {
      const lv = S.lv[p.id], c = LIKES[lv], ok = S.likes >= c;
      return D(ids.length ? "✂️" : "💺", ids.length ? "Зоя возьмётся ещё" : "Зоя свободна", `${p.name}: уровень ${lv} → ${lv + 1}`, ok ? B("zoya", p.id, `${fmt(c)} ❤️`) : B("goTab", "games", `Ещё ${fmt(c - S.likes)} ❤️`, "alt"));
    }
    if (ids.length) { const q = ids.slice().sort((a, b) => jobLeft(a) - jobLeft(b))[0]; return D("✂️", "Зоя работает", `${nm(q).name}: уровень ${S.jobs[q].to} скоро`, B("rush", q, `⚡ ${rushCost(q)} 💎`, "gl")); }
    if (C2 && ch2Open() && (!S.ch2.seen || ch2Dot())) return D("💈", S.ch2.seen ? "Клиентки заплатили" : "Глава 2: салон Клавы", S.ch2.seen ? `В копилке ${fmt(ch2BankAt(Date.now()))} ❤️` : "Баба Зоя отдаёт Клаве свой салон", B("ch2", "", "Открыть"));
    return D("🌟", `Сияние ★${S.stars} → ★${S.stars + 1}`, "Свечение, титул и рамка в топе", B("star", "", `${starCost()} 💎`, "gl"));
  }
  let dealH = "";
  function drawSalon(force) {
    const el = $("salonBar"), ids = jobIds(), sig = jobSig();
    let h = ""; try { h = deal(); } catch (e) { console.error(e); }
    // кнопки пересоздаём только когда что-то поменялось, иначе нажатие может потеряться
    if (force || el.dataset.sig !== sig || h !== dealH) { el.dataset.sig = sig; dealH = h; el.innerHTML = (ids.length ? jobChips(ids) : "") + h; }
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
    if (pb) pb.classList.toggle("dot", jobIds().some((id) => !jobLeft(id)) || ch2Dot());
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
      const bx = S.pick.bHair && B_HAIR.find((x) => x.id === S.pick.bHair);
      for (const st of HAIR_STYLES) h += chip(st.name + (lv < st.lv ? ` · ур. ${st.lv}` : ""), !bx && S.pick.hairStyle === st.id, lv < st.lv, `data-act="hairStyle" data-v="${st.id}"`);
      if (bx) h += `</div><div class="note">Сейчас причёска из бьюти-процедур: «${bx.name}». Нажми на любую здесь, чтобы вернуть свою.`;
      const nestNow = S.pick.hairStyle === "nest" && !bx;
      h += `</div><div class="opt-t">Цвет ${nestNow ? "<small>— сначала смени гнездо на причёску</small>" : ""}</div><div class="sws">`;
      if (bx && bx.glow) return h + '</div><div class="note">Примерь новый цвет в разделе «Сияние → Волосы». Цвет с блёстками навсегда за 20 💎.</div>';
      if (window.KlavaGlow?.isDye?.(S.pick.hairColor)) h += '</div><div class="note">Купленные цвета можно бесплатно вернуть в Сиянии.</div><div class="sws">';
      for (const c of HAIR_COLORS) {
        const owned = c.price ? S.ownedColors.includes(c.id) : lv >= c.lv;
        h += swatch(c.c, !nestNow && S.pick.hairColor === c.c, !owned && !c.price, `data-act="hairColor" data-v="${c.id}" title="${c.name}"`, c.price && !owned ? c.price : 0);
      }
      return h + `</div>`;
    }
    if (id === "skin") {
      return `<div class="opt-t">Сейчас: ${SKIN_ST[lv]}</div><div class="note">💗 Веснушки и румянец остаются всегда — это фишка Клавы.</div>`;
    }
    if (id === "teeth") {
      // зубы из бьюти-процедур заменяют свои целиком — щербинку с ними не рисуем (выбор щербинки при этом сохраняется)
      const bt = S.pick.bTeeth && B_TEETH.find((x) => x.id === S.pick.bTeeth);
      return `<div class="opt-t">Сейчас: ${teethSt(lv)}</div>` + (lv >= 3
        ? `<label class="toggle"><input type="checkbox" data-act="gap" ${S.pick.gap ? "checked" : ""}> Оставить щербинку <small>(+1% вау, это же Клава)</small></label>`
          + (bt ? `<div class="note">Сейчас зубы из бьюти-процедур: «${bt.name}» — с ними щербинки не видно. Она вернётся, если выбрать «Свои» в «Бьюти-процедурах на выбор» → «Зубы».</div>` : "")
        : `<div class="note">Щербинку можно будет оставить или убрать с 3-го уровня.</div>`);
    }
    if (id === "nose") {
      let h = `<div class="opt-t">Форма носа</div><div class="chips">`;
      const bn = S.pick.bNose && B_NOSE.find((x) => x.id === S.pick.bNose);
      for (const n of NOSES) h += chip(n.name + (lv < n.lv ? ` · ур. ${n.lv}` : ""), !bn && S.pick.nose === n.id, lv < n.lv, `data-act="nose" data-v="${n.id}"`);
      return h + `</div>` + (bn ? `<div class="note">Сейчас нос из бьюти-процедур: «${bn.name}». Нажми на любой здесь, чтобы вернуть свой.</div>` : "");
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
    if (ptab !== "proc") return beautyPanel(ptab);
    const w = wow();
    let h = startCard() + (w >= 100 ? ch2Card() : "");
    h += `<div class="hint">Улучшай всё сразу — у Зои хватит рук на все процедуры, были бы ❤️.${LIVE ? "" : " Прототип: оплата не настоящая."}</div>`;
    h += w >= 100
      ? `<div class="card star"><div class="row"><div><b>★ Сияние ${S.stars} → ${S.stars + 1}</b><div class="sub">Потолка нет. Каждая ★ — свечение, титул и рамка в топе.</div></div>
         <button class="btn gl" data-act="star">${starCost()} 💎</button></div></div>`
      : w >= GLOW_WOW
        ? `<div class="card star"><div class="row"><div class="pn"><b>✨ Сияние открыто</b><div class="sub">Коллекция «1–5» уже твоя. На 100% вау откроются ★ и остальные</div></div>
         <button class="btn gl" data-act="goTab" data-v="glow">Смотреть</button></div></div>`
        : `<div class="card star"><div class="row"><div class="pn"><b>✨ Сияние — с ${GLOW_WOW}% вау</b><div class="sub">Сейчас у тебя ${w}%. Примерять наряды можно уже сейчас</div></div>
         <button class="btn gl" data-act="goTab" data-v="glow">Примерить</button></div></div>`;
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
            <b>У бабы Зои</b><span><em>${fmt(LIKES[lv])} ❤️</em> · ⏱ ${minText(MINS[lv])}</span></button>
          <button class="btn gl" data-act="maldives" data-v="${p.id}">
            <b>Мальдивы</b><span>${STARS[lv]} 💎 · готово сразу</span></button>
        </div>`;
        if (S.tickets > 0) h += `<button class="btn ticket" data-act="ticket" data-v="${p.id}">🎫 Билет на Мальдивы — бесплатно <small>(есть: ${S.tickets})</small></button>`;
      }
      if (open) h += `<div class="opts">${procOptions(p.id)}</div>`;
      h += `</div>`;
    }
    return w >= 100 ? h : h + ch2Card();
  }

  // «Бьюти-процедуры на выбор»: причёски, глаза и линзы, ресницы, брови, губы, зубы, нос, лицо, кожа, уши —
  // платишь один раз, дальше меняй бесплатно. Каждая форма — плитка с примеркой на Клаве.
  // Раздел открывается, когда его процедура дошла до 10 уровня; купленное раньше остаётся своим и выбирается всегда.
  const BTABS = [["bHair", "💇‍♀️", "Причёски", ["bHair"]], ["bEyes", "👁️", "Глаза", ["bEyes"]], ["eyeCol", "🌈", "Цвет глаз", ["eyeCol"]], ["lash", "💫", "Ресницы", ["lash"]], ["brow", "🤨", "Брови", ["brow"]],
    ["bLips", "💋", "Губы", ["bLips"]], ["bTeeth", "🦷", "Зубы", ["bTeeth"]], ["bNose", "👃", "Нос", ["bNose"]], ["bFace", "🙂", "Лицо", ["bFace"]], ["skin", "✨", "Кожа", ["bTone", "bSkin"]], ["bEars", "🧝‍♀️", "Уши", ["bEars"]]];
  let btab = "bHair";
  const bProc = (a) => PROCS.find((p) => p.id === BEAUTY[a].proc);
  const bOpen = (a) => S.lv[BEAUTY[a].proc] >= 10;
  const bOwn = (a, x) => !x.price || S.ownedBeauty.includes(a + ":" + x.id);
  // примерка «без очков»: снять и свои очки, и очки из сундука — иначе оправа закрывает ресницы, глаза и брови
  const bareOpts = () => { const w = wearOf(S.wear); delete w.eyes; return { glasses: "lenses", wear: w }; };
  function bLockToast(a) { const p = bProc(a); toast(`🔒 Сначала прокачай «${p.name}» до 10 уровня — сейчас ур. ${S.lv[p.id]}`); haptic("error"); }
  // что откроется в бьюти-процедурах, когда процедура id дойдёт до 10 уровня: «причёски» / «глаза, ресницы» …
  const bUnlocks = (id) => BTABS.filter((t) => BEAUTY[t[3][0]].proc === id).map((t) => t[2].toLowerCase()).join(", ");
  function beautyTile(a, x) {
    const B = BEAUTY[a], own = bOwn(a, x), on = S.pick[B.key] === x.id, lock = !own && !bOpen(a);
    const tag = on ? `<i class="bt-p on">✓ выбрано</i>` : own ? `<i class="bt-p">${x.price ? "твоё" : "бесплатно"}</i>`
      : lock ? `<i class="bt-p lk">🔒 ур. 10</i>`
      : `<i class="bt-p ${x.cur === "likes" ? "" : "gl"}">${fmt(x.price)} ${x.cur === "likes" ? "❤️" : "💎"}</i>`;
    return `<button class="bt ${on ? "on" : ""} ${x.vip ? "vip" : ""} ${lock ? "lock" : ""} v-${a}" data-act="bty" data-v="${a}:${x.id}">${x.vip ? `<em>ВАУ</em>` : x.glow ? `<em class="glw">✨ СИЯНИЕ</em>` : ""}<div class="bt-pic" data-bt="${a}:${x.id}" style="aspect-ratio:${B.view.split(" ").slice(2).join("/")}"></div><b>${x.name}</b>${tag}</button>`;
  }
  // Картинки «Лица» и «Причёсок» рисуем, когда карточку видно или вот-вот будет видно, а уехавшие далеко убираем (2.01.2027):
  // 29 причёсок сразу занимали почти гигабайт памяти телефона и рисовались пару секунд
  let btIO = null;
  function btFill(el) {
    if (el.firstChild) return;
    const k = el.dataset.bt, i = k.indexOf(":"), B = BEAUTY[k.slice(0, i)], x = B && B.list.find((q) => String(q.id) === k.slice(i + 1)); if (!x) return;
    try { el.innerHTML = A.klavaSVG(optsOf(S, Object.assign({ view: B.view, tile: 1, mood: "normal" }, B.bare ? bareOpts() : {}, B.look, B.opt(x)))); } catch (e) { console.error("beauty pic", k, e); }
  }
  function btLazy() {
    if (btIO) { btIO.disconnect(); btIO = null; }
    const P = $("panel"), els = [...P.querySelectorAll(".bt-pic[data-bt]")]; if (!els.length) return;
    if (!("IntersectionObserver" in window)) { els.forEach(btFill); return; }
    const box = P.getBoundingClientRect();   // что видно сейчас — сразу, чтобы карточки не мигали пустыми
    els.filter((el) => { const r = el.getBoundingClientRect(); return r.top < box.bottom + 40 && r.bottom > box.top - 40; }).forEach(btFill);
    const keep = !(window.CSS && CSS.supports && CSS.supports("aspect-ratio", "1"));   // старый телефон не держит высоту пустой карточки — там картинки не убираем
    btIO = new IntersectionObserver((ents) => { for (const e of ents) { if (e.isIntersecting) btFill(e.target); else if (!keep && e.target.firstChild) e.target.textContent = ""; } }, { root: P, rootMargin: "320px 0px 320px 0px" });
    els.forEach((el) => btIO.observe(el));
  }
  // причёски Сияния — только купленные (купить — во вкладке «✨ Сияние»)
  const beautyGrid = (a) => `<div class="bt-grid g-${a}">${BEAUTY[a].list.filter((x) => !x.glow || bOwn(a, x)).map((x) => beautyTile(a, x)).join("")}</div>`;
  // «Цвет глаз» (2.01.2027): кружок-радужка, название и цена; линзы ложатся на любую форму глаз. Переливы из «Сияния» — только купленные
  function lensPanel() {
    const cell = (e) => {
      const own = bOwn("eyeCol", e), on = S.pick.eyes === e.id, lk = !own && !bOpen("eyeCol"), G = e.lens ? KlavaFace.lensG(e.lens) : [A.shade(e.c, -0.2), e.c, A.shade(e.c, 0.2)], X = e.lens && e.lens.x ? KlavaFace.lensG(e.lens.x) : null;
      const bg = (g) => `linear-gradient(${e.lens && e.lens.d ? "135deg" : "180deg"},${g.join(",")})`;
      return `<button class="ec ${on ? "on" : ""} ${lk ? "lk" : ""}" data-act="eyeCol" data-v="${e.id}"><i class="ec-i" style="background-image:radial-gradient(circle at 67% 30%,#fff 0 13%,transparent 14.5%),radial-gradient(circle at 34% 68%,#fff 0 5%,transparent 6.5%),radial-gradient(circle,#221820 0 29%,transparent 31%)${e.lens && e.lens.r ? `,radial-gradient(circle,${e.lens.r} 0 38%,transparent 54%)` : ""}${X ? `,linear-gradient(90deg,transparent 50%,${X[1]} 50%)` : ""},${bg(G)}"></i><b>${e.name}</b><small class="${on ? "on" : own || lk ? "" : "gl"}">${on ? "✓ выбрано" : own ? (e.price ? "твоё" : "бесплатно") : lk ? "🔒 ур. 10" : e.price + " 💎"}</small></button>`;
    };
    const sec = (n, l, sub) => l.length ? `<div class="opt-t">${n}${sub ? ` <small>— ${sub}</small>` : ""}</div><div class="ec-grid">${l.map(cell).join("")}</div>` : "";
    return sec("Из «Сияния»", EYE_COLORS.filter((e) => e.glow && bOwn("eyeCol", e)), "с переливами") + sec("Классика", EYE_COLORS.filter((e) => !e.glow && !e.lens), "к любой форме глаз")
      + (window.KlavaFace && KlavaFace.COLORS || []).map((g) => sec(g.name, g.list)).join("");
  }
  // разделы «Лицо» и «Причёски» (с 1.01.2027 — рядом с «Процедурами», раньше — карточка «Бьюти-процедуры на выбор» под ними)
  function beautyPanel(part) {
    const own = (k) => S.ownedBeauty.includes(k), tabs = BTABS.filter((t) => (t[0] === "bHair") === (part === "hair"));
    if (!tabs.some((t) => t[0] === btab)) btab = tabs[0][0];
    if (!S.beauty3Seen) { S.beautySeen = S.beauty2Seen = S.beauty3Seen = true; save(); }
    let h = tabs.length > 1 ? `<div class="bt-tabs">${tabs.map(([k, i, n, sec]) => `<button class="${btab === k ? "on" : ""} ${bOpen(sec[0]) ? "" : "lk"}" data-act="btab" data-v="${k}"><i>${i}</i>${n}${bOpen(sec[0]) ? "" : " 🔒"}</button>`).join("")}</div>` : "";
    const T = BTABS.find((t) => t[0] === btab), a0 = T[3][0];
    if (!bOpen(a0)) {
      const p = bProc(a0), had = T[3].some((a) => S.ownedBeauty.some((k) => k.startsWith(a + ":")));
      h += `<div class="bt-lock">🔒 Откроется, когда процедура «${p.name}» дойдёт до 10 уровня — сейчас ур. ${S.lv[p.id]}.
        ${had ? "Купленное остаётся твоим — меняй бесплатно." : "А пока посмотри, какой станет Клава."}</div>`;
    }
    if (T[0] === "skin") {
      h += `<div class="opt-t">Тон кожи <small>— за ❤️</small></div>${beautyGrid("bTone")}<div class="opt-t">Сияние кожи <small>— «вау» за 💎, ложится на любой тон</small></div>${beautyGrid("bSkin")}`;
    } else {
      const glowN = window.KlavaFace ? KlavaFace.list.filter((r) => r.face === T[0]).length : 0;
      h += T[0] === "eyeCol" ? lensPanel() : beautyGrid(T[0]);
      if (glowN) h += `<div class="note">✨ В «Сиянии» — ещё ${glowN}: с ★10, ★20 и ★30, от 30 💎. Примерять можно всем.</div>`;
      if (T[0] === "bHair") h += `<div class="note">В «Сияние → Волосы» можно примерить 40 оттенков. Цвет с блёстками навсегда за 20 💎.</div>`;
      if (T[0] === "bEyes") h += `<button class="btn ec-go" data-act="btab" data-v="eyeCol">🌈 Цвет глаз — ${((n) => n + (n % 10 === 1 && n % 100 !== 11 ? " оттенок" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? " оттенка" : " оттенков"))(EYE_COLORS.filter((e) => !e.glow).length)}</button>`;
      if (T[0] === "brow") h += `<div class="note">Пушистые и лисьи — варианты из голосования 20 серии.</div>`;
    }
    return `<div class="opts bt-in">${h}<div class="note">Платишь один раз — дальше меняй и возвращай бесплатно. ❤️ — обычные формы, 💎 — «вау» с блеском и сиянием.</div></div>`;
  }
  // примерка процедуры: до и после, крупно то, что меняется
  function buyBeauty(a, x) {
    const B = BEAUTY[a], L = x.cur === "likes";
    const v = Object.assign({ view: B.view, mood: "normal" }, B.bare ? bareOpts() : {}, B.look);
    previewBuy({ title: x.vip ? "БЬЮТИ-ПРОЦЕДУРА «ВАУ»" : "БЬЮТИ-ПРОЦЕДУРА", cls: B.cls || "", cur: L ? "likes" : undefined,
      before: optsOf(S, v), after: optsOf(S, Object.assign({}, v, B.opt(x))),
      cost: x.price, lines: [B.line(x), x.note, B.more && B.more(x), B.look && B.look.hairStyle && "На примерке волосы собраны, чтобы было видно форму", "Твоё навсегда: меняй и возвращай бесплатно"],
      run: () => {
        if (!bOpen(a)) return bLockToast(a);
        if (L ? !spendLikes(x.price) : !spend(x.price)) return;
        S.ownedBeauty.push(a + ":" + x.id); S.pick[B.key] = x.id;
        toast(B.line(x).replace(/<\/?b>/g, "") + " — твоё навсегда"); setMood("sparkle", 2000); redraw();
      } });
  }

  // ---------------- Гардероб (вкладка) ----------------
  // Сверху «🎁 Сундуки» (окно с сундуками) и «💾 Мои образы», ниже разделы: «👚 Мои вещи» — всё своё из сундуков, образов
  // и «Сияния» + «🧥 Наряды» (10 старых нарядов); «👑 Образы» — «💍 Аксессуары» (8 старых) и готовые образы за 💎 и ❤️;
  // «🖼 Фоны»; «🦜 Жора». Клава на сцене в это время — в полный рост (stageFull).
  // До 16.12 здесь были «Одежда» и «Аксессуары», а вещи и образы жили в окне «Сундуки и гардероб» (wardrobe.js).
  const WTABS = [["things", "👚", "Мои вещи"], ["looks", "👑", "Образы"], ["scenes", "🖼", "Фоны"], ["zhora", "🦜", "Жора"]];
  const WT_OLD = { clothes: "things", acc: "looks" };   // старые названия разделов → новые
  const WRU = WR && WR.ui;   // плитки вещей, разделы и карточки образов — общие с окном гардероба (wardrobe.js)
  let wcat = "all", wrShow = "";   // раздел «Моих вещей»; вещь из сундука, которую только что надели (покажем её плитку)
  let boutiqueGroup=0,boutiqueTheme=-1;
  const WIN_I = { "Платья": "👗", "Верх": "👚", "Низ": "👖", "Куртки": "🧥", "Чулки": "🧦", "Обувь": "👟", "Сумки": "👜", "Украшения": "💍", "Головные уборы": "🎩", "Заколки": "🎀" };   // значки разделов «Зимнего бутика»
  function winterShop(){
    const G=window.KlavaGlow;
    return '<div class="card"><b>❄️ Зимний бутик</b><div class="sub">По 20 вещей в разделе · примеряй бесплатно<br>'+fmt(S.likes)+' ❤️ · '+fmt(S.glitter)+' 💎</div>'+
    '<div class="gl-secs" data-dock="top">'+['Все разделы',...themes].map((t,i)=>`<button class="gl-sc${boutiqueTheme===i-1?' on':''}" data-act="winterTheme" data-v="${i-1}">${t}</button>`).join('')+'</div>'+
    (boutiqueTheme>=0?'':'<div class="gl-secs" data-dock="bottom">'+G.collections.map(([cat],i)=>`<button class="gl-sc${i===boutiqueGroup?' on':''}" data-act="winterGroup" data-v="${i}"><i>${WIN_I[cat]||"🛍️"}</i><span class="${cat.length>9?"two":""}">${cat}</span><small>${G.boutique.filter(x=>x.group===i).length}</small></button>`).join('')+'</div>')+
    ['glitter','likes'].filter(cur=>G.boutique.some(x=>(boutiqueTheme<0?x.group===boutiqueGroup:x.theme26===boutiqueTheme)&&x.cur===cur)).map(cur=>`<h4 style="margin:12px 0 6px">${cur==='likes'?'❤️ За лайки':'💎 Особая коллекция'}</h4><div class="wr-grid wr-in">${G.boutique.filter(x=>(boutiqueTheme<0?x.group===boutiqueGroup:x.theme26===boutiqueTheme)&&x.cur===cur).map(x=>`<button class="wr-it" data-act="winterItem" data-v="${x.id}"><i class="wr-th">${KI.thumbHTML(x.id)}</i><span>${x.name}</span><b style="font-size:12px">${S.items.includes(x.id)?wornId(x.id)?'Снять':'Надеть':fmt(x.price)+(cur==='likes'?' ❤️':' 💎')}</b></button>`).join('')}</div>`).join('')+'</div>';
  }
  function winterItem(id){
    const x=KlavaGlow.boutique.find(x=>x.id===id);if(!x)return;
    if(S.items.includes(id)){wearItem(id,false);redraw();return}
    const T=copyS();T.items.push(id);applyWear(T,id,true);
    const full=!['head','hacc','ears','neck'].includes(KI.byId(id).slot);
    previewBuy({title:x.name,before:optsOf(S,{full}),after:optsOf(T,{full}),cur:x.cur,cost:x.price,lines:['Останется в «Моих вещах» навсегда'],run(){
      if(S.items.includes(id)||!(x.cur==='likes'?spendLikes(x.price):spend(x.price)))return;
      S.items.push(id);applyWear(S,id,true);save();syncNow();redraw();toast('Вещь в гардеробе!');
    }});
  }
  // Сверху экрана — «Моё», «Сияние», «Сундуки», «Аукцион», «Бутик» (ui.js); снизу лента: разделы вещей, «Мои образы»,
  // «Образы», «Фоны», «Жора», «Битва» и «Дуэль»; вещи — колонкой справа от Клавы
  function wrStrip(cats) {
    const on = (k) => wtab === "things" && wcat === k, B = (a, v, i, n, o, c) => `<button class="${o ? "on" : ""}" data-act="${a}" data-v="${v}"><i>${i}</i><span class="${n.length > 9 ? "two" : ""}">${n}</span><small>${c || ""}</small></button>`, t = wtab === "things" ? "wrCat" : "uiCat";
    return `<div class="wr-cats" data-dock="bottom">${B("wtab", "mine", "💾", "Мои образы", wtab === "mine", S.mlSeen ? S.myLooks.length || "" : "new")}`
      + cats.map(([k, i, n, c]) => B(t, k, i, n, on(k), c)).join("")
      + B("wtab", "looks", "👑", "Образы", wtab === "looks") + B("wtab", "scenes", "🖼", "Фоны", wtab === "scenes") + B("wtab", "zhora", "🦜", "Жора", wtab === "zhora")
      + (LIVE ? B("snow", "", "⚔️", "Битва") + B("duelCall", "", "👯‍♀️", "Дуэль") : "") + `</div>`;
  }
  const wrMineN = () => { const L = WRU && KI ? WRU.mineOf(S.items.filter((id) => id !== "ynt204" && !retired(id))) : []; return { L, n: WRU ? WRU.countOf(L) : { all: 0 } }; };
  function wrCatsOf(n) {
    const au = !archiveView && !!AUC && !!AUC.shelfOn && AUC.shelfOn();
    return (WRU ? WRU.CATS : [["all", "✨", "Всё"], ["outfits", "🧥", "Наряды"]]).filter(([k]) => k === "all" || k === "outfits" || n[k] || (k === "auc" && au)).map(([k, i, nm]) => [k, i, nm, k === "outfits" ? OUTFITS.filter(outOwned).length : n[k] || ""]);
  }
  function panelWardrobe() {
    wtab = WT_OLD[wtab] || wtab;
    if (wtab !== "winter" && wtab !== "mine" && !WTABS.some(([k]) => k === wtab)) wtab = "things";
    if (wtab === "winter") return winterShop();
    const h = rentCard() + (LIVE ? "" : BATTLE_CARD);
    if (wtab === "things") return h + panelThings();
    const strip = wrStrip(wrCatsOf(wrMineN().n));
    return strip + h + (wtab === "mine" ? panelMine() : wtab === "scenes" ? panelScenes() : wtab === "zhora" ? panelZhora() : panelLooks());
  }
  const wornId = (id) => { const it = KI && KI.byId(id); return !!it && S.wear[it.slot] === id; };

  // «👚 Мои вещи»: разделы, сетка своих вещей (нажала — надела, ещё раз — сняла; что с чем не носят — applyWear),
  // «🧺 Раздеть», «🎲 Случайный», «💾 Сохранить образ». Разделы без вещей не показываем (кроме «Всё» и «Наряды»).
  // Плитки всех вещей лежат в одной сетке: раздел только прячет чужие (wrCat) — переключение мгновенное
  let archiveView=false;
  const retired=id=>!!window.KlavaGlow?.archived?.(id);
  function panelThings() {
    const haveArchive=S.items.some(id=>id!=="ynt204"&&retired(id));
    if(!haveArchive)archiveView=false;
    const list = WRU && KI ? WRU.mineOf(S.items.filter(id=>id!=="ynt204"&&retired(id)===archiveView)) : [], n = WRU ? WRU.countOf(list) : { all: 0 };
    const aucTab = !archiveView && !!AUC && !!AUC.shelfOn && AUC.shelfOn(), shelf = (k) => (k === "auc" && aucTab ? AUC.shelf(n.auc || 0) : "");   // раздел «Аукцион» виден всем (с 30.12): у кого образов нет — там вход в аукцион
    if (wcat !== "all" && wcat !== "outfits" && !n[wcat] && !(wcat === "auc" && aucTab)) wcat = "all";
    let h = wrStrip(wrCatsOf(n)) + (haveArchive?`<button class="btn mini" style="margin:5px 0" data-act="wrArchive">${archiveView?"← К моим вещам":"Архив покупок · "+S.items.filter(retired).length}</button>`:"");
    const more = archiveView?0:300 - (WRU ? WRU.chestGot(S.items) : 300);
    h += `<div class="wr-grid wr-in" id="wrGrid"${wcat === "outfits" || !list.length || (wcat === "auc" && !n.auc) ? " hidden" : ""}>`
      + list.map((it) => WRU.tileHTML(it, wornId(it.id), 'data-act="wrItem"', "", !WRU.inCat(it, wcat))).join("")
      + (more > 0 ? `<button class="wr-it wr-more" data-act="wardrobe" data-v="chests" data-c="more"${wcat === "all" ? "" : " hidden"}><i>🎁</i><span>${WRU.moreText(more)}</span></button>` : "")
      + `</div>`;
    if (!list.length) {
      const glow = document.querySelector('.tabs button[data-tab="glow"]');   // вкладка «✨ Сияние» (если она есть в этой версии)
      h += `<div class="wr-empty" id="wrEmpty"${wcat === "all" ? "" : " hidden"}><b>Пока пусто — открой 🎁 Сундук или загляни в ✨ Сияние</b>
        <div class="wr-empty-b">${WR ? `<button class="btn mini ready" data-act="wardrobe" data-v="chests">🎁 Сундуки</button>` : ""}${glow ? `<button class="btn mini gl" data-act="wrGlow">✨ Сияние</button>` : ""}</div>
        <small>Наряды из сериала — в разделе «🧥 Наряды»</small></div>`;
    }
    return h + `<div id="wrOut">${wcat === "outfits" ? outfitsHTML() : shelf(wcat)}</div>`;
  }
  // «🧥 Наряды» — 10 старых нарядов: открываются на вау или покупаются за 💎 (S.ownedOutfits); надет — когда сверху нет
  // верха или платья из сундука; цвет надетого — бесплатно (10 цветов)
  const outOwned = (o) => (o.price ? S.ownedOutfits.includes(o.id) : wow() >= o.wow);
  const outOn = (o) => S.pick.outfit === o.id && !S.wear.top && !S.wear.dress;
  function putOutfit(st, v) {
    const had = st.wear.dress; sepKeep(st);
    st.pick.outfit = v; delete st.wear.top; delete st.wear.dress;
    if (DRESSY.includes(v)) delete st.wear.bottom;
    else if (had && !st.wear.bottom) { const own = sepBack(st, "bottom"); if (own) st.wear.bottom = own; }   // сняли образ — вернулся свой низ
  }
  function outfitsHTML() {
    return `<div class="hint">Одежда на вау не влияет — только на красоту. Наряды из новых серий появятся здесь на 48 часов.</div>
      <div id="wrColors">${colorsHTML()}</div><div class="wr-grid wr-in">${OUTFITS.map(outTile).join("")}</div>`;
  }
  function colorsHTML() {
    const o = OUTFITS.find(outOn); if (!o || !o.colors) return "";
    const cur = S.pick.outfitColor[o.id] || o.def;
    return `<div class="wr-colors"><b>Цвет: ${o.name}</b><div class="sws">${CLOTH_COLORS.map((c) => swatch(c, cur === c, false, `data-act="wrCloth" data-v="${c}"`)).join("")}</div></div>`;
  }
  // плитки нарядов, аксессуаров и образов: data-st — что у плитки сейчас (надето, своё, цвет); поменялось — плитку
  // перерисует wrSync, а картинку перенесёт в новую плитку
  function outTile(o) {
    const own = outOwned(o), on = outOn(o), c = S.pick.outfitColor[o.id] || "";
    const lb = own ? "" : o.price ? `<em class="wr-lb gl">${o.price} 💎</em>` : `<em class="wr-lb lk">🔒 ${o.wow}%</em>`;
    return `<button class="wr-it wr-o${on ? " on" : ""}${own ? "" : " lock"}" data-act="wrOutfit" data-v="${o.id}" data-k="o" data-st="${+on}${+own}${c}">`
      + `<i class="wr-th" data-th="o:${o.id}" data-sig="${c}"></i><span>${o.name}</span>${lb}</button>`;
  }
  // картинка наряда — на фигуре Клавы без головы, как у вещей из сундуков (items.js: BOX.top, KIND_BOX у платьев — по длине)
  const OUT_BOX = { sundress: "60 800 664 1490", polka: "60 800 664 1420", offshoulder: "60 800 664 1530", dress: "30 800 724 1660", sequin: "-60 800 904 2120" };
  function outPic(o) {
    const KB = window.KlavaBody, c = S.pick.outfitColor[o.id] || o.def, dress = KB.DRESS_OUTFITS.includes(o.id);
    const g = (dress ? KB.skin() : KB.P(KB.TORSO_D, A.h.SKIN) + KB.armsSkin()) + KB.outfit(o.id, c, "low") + KB.armsSkin() + KB.outfit(o.id, c, "up");
    return `<svg viewBox="${OUT_BOX[o.id] || "40 790 704 790"}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  }

  // «👑 Образы»: «💍 Аксессуары» — 8 старых (по одному на голову, уши и шею — S.pick.acc; вещь из сундука на том же месте
  // их закрывает), ниже — готовые образы KI.LOOKS: купить за 💎 или ❤️ (примерка «Сейчас → После покупки»), надеть свой
  const accOwned = (a) => (a.course ? !!S.course : a.price ? S.ownedAcc.includes(accKey(a)) : a.star ? S.stars >= a.star : wow() >= a.wow);
  const accOn = (a) => S.pick.acc[a.slot] === a.kind && !S.wear[a.slot];
  const ACC_VIEW = { head: "-90 -200 964 964", ears: "-4 404 262 262", neck: "212 686 360 360" };   // крупно: голова, ухо, шея
  let wrSigL = "", wrSigA = "";   // как сейчас выглядит Клава — от этого зависят картинки образов и аксессуаров
  function wrSigs() {
    const o = optsOf(S); delete o.wear; delete o.mood;
    wrSigL = hashStr(JSON.stringify(o));
    delete o.head; delete o.ears; delete o.neck;
    wrSigA = hashStr(JSON.stringify(o));
  }
  function hashStr(t) { let x = 2166136261; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); }
  function accTile(a) {
    const own = accOwned(a), on = accOn(a), k = accKey(a);
    const lb = own ? "" : a.price ? `<em class="wr-lb gl">${a.price} 💎</em>` : `<em class="wr-lb lk">🔒 ${a.star ? "★" + a.star : a.wow + "%"}</em>`;
    return `<button class="wr-it wr-a${on ? " on" : ""}${own ? "" : " lock"}" data-act="wrAcc" data-v="${k}" data-k="a" data-st="${+on}${+own}">`
      + `<i class="wr-th" data-th="a:${k}" data-sig="${wrSigA}"></i><span>${a.name}</span>${lb}</button>`;
  }
  const accPic = (a) => A.klavaSVG(optsOf(S, { view: ACC_VIEW[a.slot], mood: "happy", wear: {}, head: null, ears: null, neck: null, [a.slot]: a.kind }));
  function lookTile(L) {
    const mine = S.looks.includes(L.id), on = mine && WRU.lookOn(L, S.wear);
    return WRU.lookCard(L, mine, on, (w, id) => `data-act="wrLook" data-v="${id}"`, `<i class="wr-th" data-th="l:${L.id}" data-sig="${wrSigL}"></i>`,
      `data-k="l" data-v="${L.id}" data-st="${+mine}${+on}"`);
  }
  function panelLooks() {
    wrSigs();
    let h = `<div class="wr-sec"><b>💍 Аксессуары</b><small>по одному на голову, уши и шею</small></div>
      <div class="wr-grid wr-in wr-accs">${ACCESSORIES.filter((a) => !a.course || S.course).map(accTile).join("")}</div>`;   // кепка — только купившим курс
    if (!KI || !WRU) return h;
    const n = S.looks.length;
    return h + `<div class="wr-sec"><b>👑 Готовые образы</b><small>${n ? `твоих ${n} из ${KI.LOOKS.length}` : "покупаются целиком"}</small></div>
      <div class="hint">Нажми на образ — примерь на Клаву, понравится — купи. Покупается навсегда, вещи остаются в «Моих вещах».</div>
      <div class="wr-looks">${KI.LOOKS.map(lookTile).join("")}</div>`;
  }

  // ---- картинки плиток ----
  // Вещей бывают сотни, а образы — 21 Клава в полный рост (≈ 36 КБ разметки каждая), вкладку же перерисовывают после любой
  // покупки. Поэтому готовую картинку (узел SVG) помним (wrPics) и при перерисовке просто переносим в новую плитку,
  // а новую рисуем, только когда плитку видно на экране или вот-вот будет видно (wrLazy)
  const wrPics = new Map();   // "i:s001" / "o:hoodie" / "a:ears:pearls" / "l:school" → { sig, nodes }
  let wrIO = null;
  const wrMove = (from, to) => { while (from.firstChild) to.appendChild(from.firstChild); to.classList.add("ok"); };
  function wrPic(key) {
    const i = key.indexOf(":"), k = key.slice(0, i), v = key.slice(i + 1);
    if (k === "i") return KI.thumbHTML(v);
    if (k === "o") { const o = OUTFITS.find((x) => x.id === v); return o ? outPic(o) : ""; }
    if (k === "a") { const a = ACCESSORIES.find((x) => accKey(x) === v); return a ? accPic(a) : ""; }
    if (k === "l") return A.klavaSVG(optsOf(S, { full: true, wear: lookWear(v), mood: "happy" }));
    return "";
  }
  function wrFill(ph) {
    const key = ph.dataset.th;
    let html = ""; try { html = wrPic(key); } catch (e) { console.error("wardrobe pic", key, e); }
    ph.innerHTML = html; ph.classList.add("ok");
    if (ph.firstChild) { wrPics.delete(key); wrPics.set(key, { sig: ph.dataset.sig || "", nodes: [...ph.childNodes] }); if (wrPics.size > 700) wrPics.delete(wrPics.keys().next().value); }
  }
  function wrLazy() {
    const P = $("panel"), todo = [];
    if (wrIO) wrIO.disconnect();
    for (const ph of P.querySelectorAll(".wr-th:not(.ok)")) {
      const c = wrPics.get(ph.dataset.th);
      if (c && c.sig === (ph.dataset.sig || "")) { ph.append(...c.nodes); ph.classList.add("ok"); } else todo.push(ph);
    }
    if (!todo.length) return;
    if (!("IntersectionObserver" in window)) { todo.forEach(wrFill); return; }
    const box = P.getBoundingClientRect();   // что видно сейчас — рисуем сразу, чтобы плитки не мигали пустыми
    todo.filter((ph) => { const r = ph.getBoundingClientRect(); return r.height > 0 && r.top < box.bottom + 40 && r.bottom > box.top - 40; }).forEach(wrFill);
    if (!wrIO) wrIO = new IntersectionObserver((ents) => { for (const e of ents) if (e.isIntersecting) { wrIO.unobserve(e.target); if (!e.target.classList.contains("ok")) wrFill(e.target); } }, { root: P, rootMargin: "0px 0px 360px 0px" });
    for (const ph of todo) if (!ph.classList.contains("ok")) wrIO.observe(ph);
  }
  // после отрисовки вкладки: картинки; вещь, которую надели из сундука, — показать и подсветить
  function wrAfter() {
    if (wtab !== "things" && wtab !== "looks") return;
    const cats = $("uiStrip").querySelector(".wr-cats"), on = cats && cats.querySelector("button.on");   // выбранный раздел — на виду
    if (on && wcat !== "all") cats.scrollLeft += on.getBoundingClientRect().left - cats.getBoundingClientRect().left - (cats.clientWidth - on.offsetWidth) / 2;
    wrLazy();
    if (!wrShow) return;
    const b = $("panel").querySelector(`.wr-it[data-v="${wrShow}"]`); wrShow = "";
    if (b) { b.scrollIntoView({ block: "center" }); b.classList.add("fresh"); wrLazy(); }
  }
  // после нажатия в гардеробе: отметки «надето», замки и цены — только у плиток, где что-то поменялось
  function wrSync() {
    if (tab !== "wardrobe") return;
    const P = $("panel");
    for (const b of P.querySelectorAll('.wr-it[data-act="wrItem"]')) { const on = wornId(b.dataset.v); if (b.classList.contains("on") !== on) b.classList.toggle("on", on); }
    wrSigs();
    const K = { o: (v) => outTile(OUTFITS.find((x) => x.id === v)), a: (v) => accTile(ACCESSORIES.find((x) => accKey(x) === v)), l: (v) => lookTile(KI.LOOKS.find((x) => x.id === v)) };
    for (const el of P.querySelectorAll("[data-st]")) {
      let html = ""; try { html = K[el.dataset.k](el.dataset.v); } catch (e) { continue; }
      const st = (/ data-st="([^"]*)"/.exec(html) || [])[1];
      if (st === undefined || st === el.dataset.st) continue;
      const t = document.createElement("template"); t.innerHTML = html.trim();
      const nu = t.content.firstElementChild, a = el.querySelector(".wr-th.ok"), b = nu.querySelector(".wr-th");
      if (a && b && a.firstChild && a.dataset.th === b.dataset.th && a.dataset.sig === b.dataset.sig) wrMove(a, b);
      el.replaceWith(nu);
    }
    // Клава поменялась (аксессуар, наряд) — картинки образов и аксессуаров с ней устарели: перерисуем, когда их видно
    for (const ph of P.querySelectorAll('.wr-th[data-th^="l:"], .wr-th[data-th^="a:"]')) {
      const sg = ph.dataset.th[0] === "l" ? wrSigL : wrSigA;
      if (ph.dataset.sig !== sg) { ph.dataset.sig = sg; ph.classList.remove("ok"); ph.textContent = ""; }
    }
    const c = $("wrColors"); if (c) c.innerHTML = colorsHTML();
    wrLazy();
  }
  // раздел «Моих вещей»: прячем чужие плитки, ничего не перерисовываем
  function wrCat(v) {
    if (v === wcat) return;
    wcat = v; SND.sfx("click", { vol: 0.3 });
    const P = $("panel"), g = $("wrGrid"), e = $("wrEmpty"), o = $("wrOut");
    $("uiStrip").querySelectorAll(".wr-cats button").forEach((b) => b.classList.toggle("on", b.dataset.act === "wrCat" && b.dataset.v === v));
    const au = P.querySelectorAll('.wr-it[data-au]').length;
    if (o) o.innerHTML = v === "outfits" ? outfitsHTML() : v === "auc" && AUC && AUC.shelf && !archiveView ? AUC.shelf(au) : "";
    if (g) {
      for (const b of g.children) b.hidden = b.dataset.c === "more" ? v !== "all" : !(v === "all" || (v === "glow" ? !!b.dataset.y : v === "santa" ? !!b.dataset.sn : v === "auc" ? !!b.dataset.au : v === "kg" ? !!b.dataset.kg : b.dataset.c === v));
      g.hidden = v === "outfits" || (v === "auc" && !au) || !g.querySelector(".wr-it:not(.wr-more)");
    }
    if (e) e.hidden = v !== "all";
    P.scrollTop = 0;
    wrLazy();
  }
  function wrWear(id) {
    const on = applyWear(S, id);
    SND.sfx(on ? "pop" : "flip", { vol: 0.6, rate: 0.95 + Math.random() * 0.2 }); haptic("light");
    wrSync();
    if (on) setMood("happy", 900); else drawKlava();
    save();
  }
  function wrRandom() {
    const ids = WRU ? WRU.randomPick(S.items.filter(id=>id!=="ynt204"&&retired(id)===archiveView)) : [];
    if (!ids.length) { toast("Сначала открой сундук 🎁"); haptic("error"); return; }
    S.wear = {}; for (const id of ids) applyWear(S, id, true);
    SND.sfx("magic"); haptic("light"); wrSync(); setMood("sparkle", 1200); save();
  }
  function wrOutfit(v) {
    const o = OUTFITS.find((x) => x.id === v); if (!o) return;
    if (!outOwned(o)) {
      if (o.price) act("buyOutfit", v); else { toast(`«${o.name}» откроется на ${o.wow}% вау — прокачивай Клаву в «Салоне»`); haptic("error"); }
      return;
    }
    if (outOn(o)) return;
    putOutfit(S, v); SND.sfx("pop", { vol: 0.5 }); haptic("light"); wrSync(); setMood("happy", 1200); save();
  }
  function wrAcc(k) {
    const a = ACCESSORIES.find((x) => accKey(x) === k); if (!a || (a.course && !S.course)) return;
    if (accOn(a)) { delete S.pick.acc[a.slot]; delete S.wear[a.slot]; SND.sfx("flip", { vol: 0.5 }); haptic("light"); wrSync(); drawKlava(); save(); return; }   // как «Снять»
    if (!accOwned(a)) {
      if (a.price) act("buyAcc", k);
      else { toast(a.star ? `«${a.name}» откроется на ★${a.star} — «★ Сияние» в «Салоне» на 100% вау` : `«${a.name}» откроется на ${a.wow}% вау`); haptic("error"); }
      return;
    }
    S.pick.acc[a.slot] = a.kind; delete S.wear[a.slot];   // как «Надеть»: на это место — только этот аксессуар
    SND.sfx("pop", { vol: 0.5 }); haptic("light"); wrSync(); setMood("happy", 1200); save();
  }
  function wrLook(id) {
    const L = KI && KI.LOOKS.find((x) => x.id === id); if (!L) return;
    if (!S.looks.includes(id)) { buyLook(id); return; }   // примерка «Сейчас → После покупки», там и покупка
    if (WRU.lookOn(L, S.wear)) return;
    applyLook(S, L); SND.sfx("magic"); haptic("success"); wrSync(); setMood("happy", 1500); save();
  }
  // фоны сцены — за ❤️, навсегда
  const KS = window.KlavaScenes;
  const sceneOwned = (sc) => sc.id==="m20sc10"?S.stars>=20:!sc.price || S.ownedScenes.includes(sc.id);
  let targetTier=0;
  function panelScenes() {
    let h = `<div class="hint">Куда отправить Клаву? Фоны навсегда · за ❤️ или 100 💎 за «Новогодний салют».</div><div class="scenes">`;
    for (const sc of KS.LIST.filter(x=>(x.id!=="m20sc10"||S.stars>=20)&&(!x.prize||sceneOwned(x)||HOL&&HOL.on())&&(!x.auc||sceneOwned(x))).slice().sort((a,b)=>targetTier?Number(b.tier===targetTier)-Number(a.tier===targetTier):0)) {
      const on = S.scene === sc.id, owned = sceneOwned(sc);
      h += `<div class="scn ${on ? "on" : ""}"><div class="scn-th">${KS.svg(sc.id, { still: true })}</div>
        <b>${sc.name}</b><div class="sub">${sc.desc}</div>
        ${on ? `<span class="tag">✓ сейчас</span>` : owned ? `<button class="btn mini" data-act="scene" data-v="${sc.id}">Выбрать</button>`
          : sc.prize?`<button class="btn mini" data-act="hol">❄️ Приз каникул</button>`: sc.tier>glowOpen(S)?`<span class="tag">🔒 ${tierNeed(sc.tier)}</span>`: `<button class="btn mini ${(sc.gem?S.glitter:S.likes) >= sc.price ? "ready" : ""}" data-act="buyScene" data-v="${sc.id}">${fmt(sc.price)} ${sc.gem?"💎":"❤️"}</button>`}</div>`;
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

  // «Бонусы» (с 16.12): сверху подвкладки «🎁 Бонусы» и «🎬 Курсы» — отдельной вкладки «Курсы» больше нет.
  // Точка на подвкладке — что там ждёт: награда за вход или розыгрыш (на открытой подвкладке точки нет)
  const ETABS = [["bonus", "🎁", "Бонусы"], ["courses", "🎬", "Курсы"]];
  const coursesOn = () => tab === "earn" && etab === "courses";   // «Курсы» сейчас на экране
  const etabDot = (k) => k !== etab && (k === "courses" ? rafNew() : !loginInfo().claimed || (!!HOL && HOL.dot()));
  function panelEarn() {
    const h = `<div class="subtabs two">${ETABS.map(([k, i, n]) => `<button class="${etab === k ? "on" : ""}${etabDot(k) ? " dot" : ""}" data-act="etab" data-v="${k}"><i>${i}</i>${n}</button>`).join("")}</div>`;
    if (etab === "courses") return h + panelAbout();
    return h + (HOL ? HOL.card() : "") + kitCard() + `<div class="card"><div class="row" data-act="daily"><div class="pn"><b>🎁 Награда за вход</b><div class="sub" id="dailySub"></div></div>
        <button class="btn" id="dailyBtn" data-act="daily">Забрать</button></div></div>
      ${TRP ? TRP.card() : ""}
      ${GFT ? GFT.card() : ""}
      ${refCard()}
      ${duelCard()}
      ${adCard()}
      ${bellCard()}`;
  }

  // Заданий за 💎 в игре больше нет (решение автора 25.12.2026: их не выполняли, а награду забирали).
  // S.tasks со старыми отметками остаётся в сохранении: если задания вернутся, второй раз за них не заплатим

  // ---------------- реклама за награду (AdsGram) ----------------
  // Работает только внутри Телеграма: AdsGram узнаёт игрока по данным Телеграма.
  const adOn = () => !!AD_BLOCK && !!TG && !!TG.initData;
  const adDebug = () => !!(TG && TG.initDataUnsafe && TG.initDataUnsafe.start_param === "adtest");
  const adsToday = () => S.ads && S.ads.day === dayIdx(clock()) ? S.ads.n : 0;   // сколько роликов досмотрено сегодня
  const adsLeft = () => AD_PER_DAY ? AD_PER_DAY - adsToday() : Infinity;
  let adCtl = null, adSdk = null, adBusy = false, adWhy = "", adPay = null;
  // Сервер AdsGram бывает молчит, а в их скрипте нет предела ожидания: показ висел бы без конца (1.01.2027). Поэтому запрос ролика (adv) обрываем через AD_TRY
  // и зовём показ заново — у каждого повтора своя подпись. adStop — игрок ушла, ролик не нужен. Остальные их запросы — учёт просмотров и награды — не трогаем.
  const AD_ASK = "https://api.adsgram.ai/adv?", AD_TRY = [6000, 6000, 8000];
  let adStop = null, adTry = 0;
  function adPatience() {
    if (window.fetch.adp || !window.AbortController) return;
    const real = window.fetch.bind(window), ask = (u, o) => {
      if (!String((u && u.url) || u).startsWith(AD_ASK)) return real(u, o);
      const c = new AbortController(), cut = (why) => { adWhy = why; c.abort(); }; adStop = () => cut("gone");
      const tm = setTimeout(() => cut("slow"), AD_TRY[adTry] || 8000);   // после ответа не снимаем: замолчит на середине — тоже оборвём. Ответ уже пришёл целиком — обрыв ничего не меняет
      return real(u, Object.assign({}, o, { signal: c.signal })).then((r) => { const j = r.json.bind(r); r.json = () => j().finally(() => clearTimeout(tm)); return r; }, (e) => { clearTimeout(tm); throw e; });
    };
    ask.adp = true; window.fetch = ask;
  }
  // показ с повторами: сервер молчит — пробуем ещё, всего три раза
  function adShow(g) {
    return adController().show().catch((e) => {
      if (adWhy !== "slow" || adTry + 1 >= AD_TRY.length || (g && g.gone())) throw e;
      adTry++; adWhy = ""; if (g && g.slow) g.slow();
      return new Promise((ok) => setTimeout(ok, 500)).then(() => { if (g && g.gone()) throw new Error("gone"); return adShow(g); });
    });
  }
  // скрипт AdsGram грузим сами и не сразу: если он медленный или заблокирован, игра от этого не тормозит
  function adLoad() {
    adPatience();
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
    // «досмотрел до конца» — награда сразу, не дожидаясь, пока ролик закроют
    // (если игрок нажмёт на рекламу и Телеграм свернёт игру, алмаз уже будет начислен и сохранён)
    adCtl.addEventListener("onReward", () => { if (adPay) adPay(); });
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
  // g — ролик на итоге мини-игры (1.01.2027): { h — сколько ❤️ добавить к 💎, gone() — игрок уже ушла с итога, ok(h, gl) — начислено, slow() — ролик долго не отвечает, end(ok) — ролик закончился }
  function watchAd(g) {
    if (adBusy || !adOn()) return false;
    if (adsLeft() <= 0) { toast("На сегодня всё — новые ролики в 04:00 по Москве"); return false; }
    adBusy = true; adWhy = ""; adTry = 0; if (!g) drawPanel();
    const guard = setTimeout(() => { adBusy = false; if (g) g.end(false); else drawPanel(); }, 120000);   // на случай, если ролик так и не ответил
    // один ролик — один алмаз, даже если «досмотрел» придёт дважды (событие и ответ show)
    let paid = false;
    const pay = adPay = () => {
      if (paid) return;
      paid = true;
      const d = dayIdx(clock());
      S.ads = { day: d, n: (S.ads && S.ads.day === d ? S.ads.n : 0) + 1 };
      S.adsAll = (S.adsAll || 0) + 1;
      S.glitter += AD_REWARD;
      const h = g ? Math.max(0, Math.round(+g.h || 0)) : 0; if (h) { S.likes += h; if (HOL) HOL.ev("h", h); }
      save(); syncNow();   // в телефон, облако и боту — сразу
      try {
        SND.sfx("sparkle"); haptic("success"); if (g) return g.ok(h, AD_REWARD);
        zhora("Блёстки! Блёстки!");
        const left = adsLeft();
        toast(`+${AD_REWARD} 💎 за рекламу · ${!AD_PER_DAY ? `сегодня: ${adsToday()}` : left > 0 ? `осталось сегодня: ${left}` : "на сегодня всё"}`);
        redraw();
      } catch (e) { console.error(e); }
    };
    adLoad()
      .then(() => { if (g && g.gone()) throw new Error("gone"); return adShow(g); })
      .then((r) => {
        if (r && r.done === false && !paid) throw r;
        pay();
      })
      .catch((r) => {
        if (paid || (r && r.message === "gone") || (g && g.gone())) return;   // награда уже пришла по событию — ошибку закрытия не показываем
        const why = adWhy || (r && r.message === "sdk" ? "sdk" : /no ads/i.test(String((r && (r.description || r.message)) || "")) ? "none" : "error");
        toast({
          skip: `Ролик закрыт раньше времени — 💎 дают только за досмотренный до конца`,
          none: "Сейчас роликов нет — загляни чуть позже",
          slow: `Реклама сейчас не отвечает, попробуй позже.${g && g.h ? " ❤️ за игру уже у тебя" : ""}`,
          nonstop: "Слишком много рекламы подряд — передохни пару минут",
          long: "Перезапусти игру, чтобы смотреть рекламу дальше",
          sdk: "Реклама не загрузилась — проверь интернет и попробуй ещё раз",
        }[why] || "Реклама не показалась — попробуй ещё раз позже");
      })
      .finally(() => { clearTimeout(guard); adBusy = false; adStop = null; if (adPay === pay) adPay = null; if (g) g.end(paid); else redraw(); });
    return true;
  }

  // ---------------- приглашения ----------------
  const myId = () => TG && TG.initDataUnsafe && TG.initDataUnsafe.user ? TG.initDataUnsafe.user.id : 0;
  // в настоящей игре ссылка ведёт в чат с ботом: подруга жмёт «Старт», бот проверяет, что она новенькая,
  // и ждёт её первую процедуру — тогда пригласившей приходит кнопка «Забрать +300 ❤️» (REF_BONUS)
  const refLink = () => LIVE && myId() ? `${BOT_CHAT}?start=ref_${myId().toString(36)}` : `${BOT_APP}?startapp=ref_${S.refCode}`;
  function refCard() {
    const n = S.refFriends.length, sum = S.refFriends.reduce((a, f) => { const b = refGot(f); a.h += b.h; a.gl += b.gl; return a; }, { h: 0, gl: 0 });
    const who = n ? S.refFriends.slice(-3).map((f) => f.name).join(", ") + (n > 3 ? " и ещё " + (n - 3) : "") : "";
    return `<div class="card ref"><div class="pn"><b>👭 Пригласи подругу — ${REF_PRIZE}</b>
        <div class="sub">Подруга открывает игру по твоей ссылке и делает первую процедуру у Зои — подарок твой. За каждую новую подругу, без лимита.</div></div>
      <div class="reflink">${refLink().replace("https://", "")}</div>
      <div class="refbtns"><button class="btn" data-act="refShare">Отправить подругам</button><button class="btn" data-act="refCopy">Копировать</button></div>
      ${refWaitHTML()}
      <div class="sub">${n ? `Подруг в игре: <b>${n}</b> · ты получила <b>${fmt(sum.h)} ❤️${sum.gl ? ` и ${fmt(sum.gl)} 💎` : ""}</b><br>${who}` : "Пока никто не пришёл."}</div>
      ${TEST ? `<button class="btn mini" style="margin-top:8px" data-act="refDemo">Тест: подруга пришла по ссылке</button>` : ""}
    </div>`;
  }
  // подруги, которые нажали «Старт» по ссылке, но ещё не сделали первую процедуру: список держит бот (/refs)
  let refWait = null, refWaitAt = 0;
  function refWaitHTML() {
    if (srvOn() && Date.now() - refWaitAt > 60000) {
      refWaitAt = Date.now();
      srvCall("/refs", {}).then((x) => {
        const w = x && Number(x.n) > 0 && Array.isArray(x.names) ? { n: Math.floor(Number(x.n)), names: x.names.map(String).slice(0, 3) } : null;
        if (JSON.stringify(w) === JSON.stringify(refWait)) return;
        refWait = w; if (tab === "earn" && etab === "bonus" && $("modal").hidden) drawPanel();
      }).catch(() => { });   // бот не ответил или ещё старый — строки просто нет
    }
    if (!refWait) return "";
    const more = refWait.n - refWait.names.length;
    return `<div class="ref-wait"><span>⏳ Ждём первую процедуру: <b>${refWait.names.map(esc).join(", ")}${more > 0 ? " и ещё " + more : ""}</b></span>
      <button class="btn mini" data-act="refNudge">Напомнить</button></div>`;
  }
  function refNudge() {
    const text = "Ты уже заглянула к Клаве? Сделай ей первую процедуру у Зои, это две минуты 💅";
    if (TG) TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(refLink()) + "&text=" + encodeURIComponent(text));
    else copyText(text + " " + refLink());
  }
  // ---------------- личные напоминания от бота (с 25.12) ----------------
  // «Причёска готова, Зоя ждёт»: бот пишет сам, не чаще раза в день; отключить можно здесь или кнопкой под сообщением.
  // Включено ли — помнит бот (/remind). Кто открыл игру мимо чата с ботом, тому он писать не может, пока игрок не разрешит
  let bell = null, bellAt = 0, bellBusy = false;
  const canWrite = () => { const u = TG && TG.initDataUnsafe && TG.initDataUnsafe.user; return !!(u && u.allows_write_to_pm) || !!(bell && bell.ok); };
  function bellCard() {
    if (!srvOn()) return "";
    if (!bell && Date.now() - bellAt > 60000) {
      bellAt = Date.now();
      srvCall("/remind", { op: "get" }).then((x) => { if (x && "on" in x) { bell = { on: !!x.on }; if (tab === "earn" && etab === "bonus" && $("modal").hidden) drawPanel(); } }).catch(() => { });
    }
    if (!bell) return "";
    const on = bell.on && canWrite();
    return `<div class="card"><div class="row"><div class="pn"><b>${on ? "🔔" : "🔕"} Напоминания от бота</b><div class="sub">${on ? "Напишет, когда Зоя закончит. Не чаще раза в день" : "Включи — бот напишет, когда Зоя закончит процедуру"}</div></div>
      <button class="btn ${on ? "mini" : "ready"}" data-act="bell" ${bellBusy ? "disabled" : ""}>${on ? "Отключить" : "Включить"}</button></div></div>`;
  }
  function bellSet(on) {
    if (bellBusy || !srvOn()) return;
    const go = () => {
      bellBusy = true; drawPanel();
      srvCall("/remind", { op: on ? "on" : "off" }).then((x) => {
        bell = { on: !!(x && x.on), ok: on || (bell && bell.ok) };
        haptic("success"); toast(on ? "Готово! Бот напишет, когда Зоя закончит" : "Больше не напоминаем");
      }).catch(() => toast("Нет ответа от бота. Попробуй ещё раз")).finally(() => { bellBusy = false; drawPanel(); });
    };
    if (!on || canWrite() || !TG.isVersionAtLeast || !TG.isVersionAtLeast("6.9")) return go();
    try { TG.requestWriteAccess((ok) => (ok ? go() : toast("Без разрешения бот не сможет написать"))); } catch (e) { go(); }
  }
  // Ждать долго, а писать боту нельзя — один раз в три дня спросить разрешение: штатное окно Телеграма, сразу после начала процедуры
  function bellAsk(min) {
    if (min < 10 || !srvOn() || canWrite()) return;
    try {
      const k = "klava_bell_ask"; if (Date.now() - (Number(localStorage.getItem(k)) || 0) < 3 * DAY) return;
      localStorage.setItem(k, String(Date.now())); askWrite();
    } catch (e) { }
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
  // проверит, что игрок новый и это не он сам, а после первой процедуры подруги пришлёт пригласившей +300 ❤️.
  function checkInvite(param) {
    const m = /^(?:ref_([A-Za-z0-9]+)|duel_([0-9a-z]+)_[0-9a-f]+)$/.exec(param || ""), by = m && (m[1] || m[2]);   // новенькая по вызову на дуэль — тоже приглашённая
    if (!by || !S || S.refBy || by === S.refCode || !isNewPlayer) return;
    S.refBy = by; save();
    if (m[1]) setTimeout(() => toast("Тебя пригласила подруга 💌"), 1500);
  }
  // чтобы бот мог прислать «Забрать +100 ❤️», ему нужно разрешение писать игроку
  function askWrite() {
    try {
      const u = TG && TG.initDataUnsafe && TG.initDataUnsafe.user;
      if (LIVE && u && !u.allows_write_to_pm && TG.isVersionAtLeast("6.9")) TG.requestWriteAccess();
    } catch (e) { }
  }
  // ---------------- дуэль подруг (с 24.12) ----------------
  // «Вызвать подругу» — ссылка t.me/…/play?startapp=duel_<мой id>_<ключ от бота>. Подруга видит мою Клаву и отвечает своим образом:
  // обеим ❤️ (считает бот: с одной подругой — раз в сутки, за первые DUEL_PAID дуэлей в день). Проигравших нет — Жора даёт каждой звание.
  // S.duel = { k — мой ключ для ссылки, sent — уже вызывала, got — номера дуэлей, за которые ❤️ получены }
  const DUEL_H = 200, DUEL_PAID = 5, DUEL_LS = "klava_duel_in", DUELS = /[?&]duels=1/.test(location.search);
  const DUEL_T = [["Кр-р-расотка дня", "Звезда р-р-района"], ["Сама нежность", "Сама дер-р-рзость"], ["Кор-р-ролева подиума", "Муза Жор-р-ры"],
    ["Огонь!", "Бомба!"], ["Икона стиля", "Гор-р-рдость Зои"], ["Пр-р-ринцесса Мальдив", "Хозяйка бала"]];
  let duelIn = null, duelBusy = false, duelNew = 0, duelDaily = false;   // duelIn — вызов без ответа; duelNew — ответы подруг, которых ещё не видела; duelDaily — награда за вход ждёт за окном дуэли
  const duelSt = () => { if (!isObj(S.duel)) S.duel = {}; if (!Array.isArray(S.duel.got)) S.duel.got = []; return S.duel; };
  const duelGot = (id) => isObj(S.duel) && Array.isArray(S.duel.got) && S.duel.got.includes(id);
  function duelPay(d) {   // ❤️ за дуэль — один раз на её номер
    const h = Math.max(0, Math.min(1000, Math.floor(Number(d.h) || 0)));
    if (frozen || !h || !Number.isSafeInteger(d.id) || duelGot(d.id)) return 0;
    const D = duelSt(); D.got = D.got.concat(d.id).slice(-200); S.likes += h;
    save(); syncNow();
    return h;
  }
  function duelKeep(d) { duelIn = d; try { if (d) localStorage.setItem(DUEL_LS, JSON.stringify({ p: d.p, n: d.n, t: Date.now() })); else localStorage.removeItem(DUEL_LS); } catch (e) { } drawChips(); }
  function duelCard() {
    if (!LIVE) return "";
    return `<div class="card duel"><div class="row"><div class="duel-i">👯‍♀️</div><div class="pn"><b>Дуэль подруг — обеим +${DUEL_H} ❤️</b>
        <div class="sub">Вызови подругу: она увидит твою Клаву и ответит своим образом. Проигравших нет!</div></div></div>
      <div class="refbtns"><button class="btn" data-act="duelCall">📲 Вызвать подругу</button><button class="btn" data-act="duelMine">${duelNew ? "🔴 " : ""}Мои дуэли</button></div>
      <div class="sub">С каждой подругой — раз в день, ❤️ — за ${DUEL_PAID} дуэлей в день. Новенькая подруга — ещё и ${REF_PRIZE}.</div></div>`;
  }
  const DUEL_TAB = `<button class="ml-tab" data-act="duelCall"><i>👯‍♀️</i><span><b>Дуэль подруг</b><small>обеим +${DUEL_H} ❤️</small></span></button>`;
  async function duelCall() {
    if (!srvOn()) return toast("Открой игру в Телеграме — там можно вызвать подругу");
    if (duelBusy) return;
    duelBusy = true;
    try {
      const D = duelSt();
      if (!D.k) {
        const x = await srvCall("/duel", { op: "key" });
        if (!x || !/^[0-9a-f]{8}$/.test(x.k)) throw new Error("key");
        duelSt().k = x.k;
      }
      duelSt().sent = 1; save(); srvPush();   // подруга увидит Клаву такой, какая она сейчас
      askWrite();   // чтобы бот мог написать, когда подруга ответит
      const link = `${BOT_APP}?startapp=duel_${myId().toString(36)}_${S.duel.k}`;
      const text = `⚔️ Вызываю тебя на дуэль образов! Посмотри на мою Клаву и покажи свою — обеим +${DUEL_H} ❤️`;
      TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(text));
    } catch (e) { console.warn("duel", e); toast("Нет ответа от бота — попробуй ещё раз"); }
    duelBusy = false;
  }
  // пришла по вызову подруги (или вернулась к нему кружком ⚔️ на сцене)
  async function duelOpen(p) {
    const m = /^duel_([0-9a-z]{1,13})_([0-9a-f]{8})$/.exec(p || "");
    if (!m || !srvOn() || duelBusy) return;
    duelBusy = true;
    try {
      const x = await srvCall("/duel", { op: "see", a: m[1], k: m[2] });
      duelBusy = false;
      if (x.self) return duelMine();
      if (x.gone || (!x.look && !x.done)) { duelKeep(null); toast("Этот вызов уже не действует"); return duelNext(); }
      if (x.done) { duelKeep(null); return duelShow(x); }   // сегодня с ней уже была дуэль
      duelKeep({ p, a: m[1], k: m[2], n: String(x.n || "Подруга"), look: x.look, h: x.h });
      duelAsk();
    } catch (e) { console.warn("duel", e); duelBusy = false; toast("Вызов подруги не загрузился — проверь интернет"); duelNext(); }
  }
  function duelPic(st, tone) {
    const o = optsOf(st, Object.assign({ full: true, mood: "normal" }, tone ? { hairTune: tone } : {}));
    return `<div class="duel-p">${KS.svg(KS.LIST.some((x) => x.id === st.scene) ? st.scene : "room", { still: true })}<div>${A.klavaSVG(o)}</div></div>`;
  }
  function duelPair(his, n, own, t) {   // подруга слева, я справа
    const tone = (L) => (Array.isArray(L && L.tone) ? L.tone : [50, 0]);
    return `<div class="duel-2"><div>${duelPic(lookState(his), tone(his))}<b>${esc(n)}</b>${t ? `<em>${t[0]}</em>` : ""}</div><i>VS</i>
      <div>${own ? duelPic(lookState(own), tone(own)) : duelPic(S)}<b>Ты</b>${t ? `<em>${t[1]}</em>` : ""}</div></div>`;
  }
  function duelAsk() {
    const d = duelIn; if (!d) return;
    if (!d.look) return duelOpen(d.p);   // после перезапуска образ подруги — ещё раз от бота
    modal(`<div class="duel-m"><div class="big-t">ТЕБЯ ВЫЗЫВАЮТ!</div><div class="sub"><b>${esc(d.n)}</b> зовёт на дуэль образов. Покажи свою Клаву${d.h ? ` — обеим +${d.h} ❤️` : ""}</div>
      ${duelPair(d.look, d.n)}
      <button class="btn big" id="duelBtn" data-act="duelGo">⚔️ Ответить этим образом</button>
      <button class="btn big duel-w" data-act="duelDress">👗 Сначала переодеться</button>
      <button class="btn link" data-act="close">Потом</button></div>`, "full");
  }
  async function duelGo() {
    const d = duelIn; if (!d || duelBusy || !srvOn()) return;
    duelBusy = true; { const b = $("duelBtn"); if (b) { b.disabled = true; b.textContent = "Отправляю…"; } }
    try {
      const mk = isObj(S.makeup) ? S.makeup : {};
      let s = JSON.stringify({ pick: S.pick, lv: S.lv, wear: S.wear, makeup: mk, stars: S.stars, scene: S.scene, course: S.course, hairDyes: S.hairDyes });
      if (s.length > 250000) s = JSON.stringify({ pick: S.pick, lv: S.lv, wear: S.wear, makeup: Object.assign({}, mk, { paint: [] }), stars: S.stars, scene: S.scene, course: S.course, hairDyes: S.hairDyes });
      const x = await srvCall("/duel", { op: "go", a: d.a, k: d.k, s });
      duelBusy = false;
      if (x.error) { duelKeep(null); closeModal(); toast(x.error); return duelNext(); }
      if (x.gone || !x.look) { duelKeep(null); closeModal(); toast("Этот вызов уже не действует"); return duelNext(); }
      duelKeep(null); duelShow(x);
    } catch (e) { console.warn("duel", e); duelBusy = false; toast("Ответ не дошёл — попробуй ещё раз"); const b = $("duelBtn"); if (b) { b.disabled = false; b.textContent = "⚔️ Ответить этим образом"; } }
  }
  function duelShow(x) {   // итог: две Клавы, звания от Жоры и ❤️
    const got = duelPay(x), T = DUEL_T[x.id % DUEL_T.length], f = Math.floor(x.id / DUEL_T.length) % 2 ? [T[1], T[0]] : T;
    const t = x.me ? [f[1], f[0]] : f;   // вызвавшая и ответившая видят одно и то же
    modal(`<div class="duel-m"><div class="big-t">ДУЭЛЬ!</div>${duelPair(x.look, x.n, x.own, t)}
      <div class="duel-r">${got ? `Победила дружба: <b>+${fmt(got)} ❤️</b>` : x.h ? "❤️ за эту дуэль уже у тебя" : "Дуэль для красоты: ❤️ за сегодня уже все твои"}</div>
      <div class="say"><b>ЖОРА:</b> ${got ? "Кр-р-расота! Обе хор-р-роши! Ещё! Ещё!" : "Кр-р-расотки! Обе!"}</div>
      ${duelNew > 0 ? `<button class="btn big" data-act="duelMine">Смотреть следующую</button>` : `<button class="btn big" data-act="duelCall">📲 Вызвать ещё подругу</button>`}
      <button class="btn link" data-act="close">Закрыть</button></div>`, "full");
    if (got) { confetti(); haptic("success"); SND.sfx("tada"); }
    redraw();
  }
  async function duelOne(id) {
    if (duelBusy || !srvOn()) return; duelBusy = true;
    try {
      const x = await srvCall("/duel", { op: "one", id });
      duelBusy = false;
      if (x.gone || !x.look || !x.own) { toast("Этой дуэли уже нет"); return; }
      duelShow(x);
    } catch (e) { duelBusy = false; toast("Нет ответа от бота — попробуй ещё раз"); }
  }
  async function duelMine() {   // непросмотренные ответы — сразу по одному, иначе список
    if (!srvOn()) return toast("Открой игру в Телеграме — там твои дуэли");
    if (duelBusy) return; duelBusy = true;
    try {
      const x = await srvCall("/duel", { op: "list" }), L = Array.isArray(x.list) ? x.list : [];
      duelBusy = false;
      const left = L.filter((d) => d.h > 0 && !duelGot(d.id));
      duelNew = Math.max(0, left.length - 1);
      if (left.length) return duelOne(left[left.length - 1].id);
      const day = (t) => new Date(t * 1000).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
      modal(`<div class="duel-m"><div class="big-t">МОИ ДУЭЛИ</div>${L.length ? L.map((d) => `<div class="row duel-l" data-act="duelOne" data-v="${+d.id}"><div class="pn"><b>${esc(d.n || "Подруга")}</b><div class="sub">${day(+d.at)} · ${d.me ? "вызвала ты" : "вызвала подруга"}${d.h ? ` · +${+d.h} ❤️` : ""}</div></div><button class="btn mini">Смотреть</button></div>`).join("")
        : `<div class="sub">Пока ни одной. Вызови подругу — обе получите по ${DUEL_H} ❤️</div>`}
        <button class="btn big" data-act="duelCall">📲 Вызвать подругу</button><button class="btn link" data-act="close">Закрыть</button></div>`);
    } catch (e) { duelBusy = false; toast("Дуэли не загрузились — проверь интернет"); duelNext(); }
  }
  // запуск игры: true — открываем дуэль, награда за вход подождёт, пока окно закроют
  function duelStart() {
    const p = (TG && TG.initDataUnsafe && TG.initDataUnsafe.start_param) || "";
    if (!srvOn() || frozen) return false;
    if (/^duel_/.test(p)) { duelDaily = true; duelOpen(p); return true; }
    try {   // вызов, на который не ответила (сутки), — кружком на сцене
      const x = JSON.parse(localStorage.getItem(DUEL_LS) || "null");
      if (x && /^duel_/.test(x.p) && Date.now() - x.t < DAY) { duelIn = { p: x.p, n: String(x.n || "Подруга") }; drawChips(); }
    } catch (e) { }
    if (DUELS) {
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { }
      duelDaily = true; duelMine(); return true;
    }
    if (isObj(S.duel) && S.duel.sent) srvCall("/duel", { op: "list" }).then((x) => {   // подруга ответила, пока нас не было
      duelNew = (Array.isArray(x.list) ? x.list : []).filter((d) => d.h > 0 && !duelGot(d.id)).length;
      if (duelNew) { drawChips(); markDaily(); toastWhenFree("⚔️ Подруга ответила на твою дуэль!", 1500); }
    }).catch(() => { });
    return false;
  }
  // пришла по ссылке подарка (g_) или чьей-то мечты (w_): награда за вход подождёт, пока окно закроют
  function giftStart() {
    const p = (TG && TG.initDataUnsafe && TG.initDataUnsafe.start_param) || "";
    if (!GFT || !srvOn() || frozen || !/^[gw]_[0-9a-z]{10}$/.test(p)) return false;
    duelDaily = true; GFT.open(p); return true;
  }
  function duelNext() { if (!duelDaily) return; duelDaily = false; setTimeout(dailyIfNeeded, 700); }   // после дуэли — награда за вход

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
      : `День ${li.cycleDay} из 7${li.cycleDay === 7 ? " · + билет на Мальдивы 🎫" : crownLeft() ? ` · до короны 👑 ${8 - li.cycleDay} ${daysWord(8 - li.cycleDay)}` : ""}`;
  }

  function dailyModal(justGot) {
    const li = loginInfo();
    const cells = LOGIN.map((amt, i) => {
      const day = i + 1;
      const st = day < li.cycleDay || (day === li.cycleDay && li.claimed) ? "done" : day === li.cycleDay ? "today" : "";
      return `<div class="day ${st} ${day === 7 ? "d7" : ""}"><span>День ${day}</span><b>${amt} ❤️</b>${day === 7 ? `<em>+ 🎫 билет${crownLeft() ? " + 👑" : ""}</em>` : ""}${st === "done" ? "<i>✓</i>" : ""}</div>`;
    }).join("");
    const head = li.claimed
      ? `<div class="sub">${justGot || ""}Ты заходишь <b>${li.streakToday} ${daysWord(li.streakToday)} подряд</b></div>`
      : li.broken
        ? `<div class="sub">Серия прервалась — начинаем с первого дня 💔</div>`
        : `<div class="sub">${li.streakToday > 1 ? `Ты заходишь <b>${li.streakToday} ${daysWord(li.streakToday)} подряд</b>` : "Заходи каждый день — награда растёт"}</div>`;
    const btn = li.claimed
      ? `<div class="next">Следующая награда через <b>${untilReset()}</b><br>в 04:00 по Москве</div><button class="btn big" data-act="close">Отлично</button>`
      : `<button class="btn big" data-act="claim">Забрать ${LOGIN[li.cycleDay - 1]} ❤️${li.cycleDay === 7 ? " + 🎫" + (crownLeft() ? " + 👑" : "") : ""}</button>`;
    modal(`<div class="daily"><div class="big-t">НАГРАДА ЗА ВХОД</div>${head}${crownStrip(li)}<div class="days">${cells}</div>${btn}
      <div class="fine">🎫 Билет — отпуск Клавы, процедура без очереди, золотой сундук или дорогой образ на день.<br>Пропустишь день — серия начнётся сначала.</div>
      ${TEST ? `<button class="btn link" data-act="dayTest">⏩ Тест: перевести часы на +1 день</button>` : ""}</div>`);
  }

  // ---------------- корона за 7 дней подряд (с 24.12) ----------------
  // Камень в короне — за каждый день подряд; на седьмой она навсегда в гардеробе (вещь yday7, maison.js). Даётся один раз, билет 🎫 — как и был
  const DAY7 = "yday7";
  const crownLeft = () => !!(KI && KI.byId(DAY7)) && !S.items.includes(DAY7);   // ещё не получила
  const crownDays = (li) => Math.min(7, li.claimed ? li.streakToday : li.streakToday - 1);   // сколько камней уже горит
  function crownStrip(li) {
    if (!crownLeft()) return "";
    const n = crownDays(li), left = 7 - n;
    return `<div class="d7c"><div class="d7c-p">${Maison.crown7("", n)}</div><div class="d7c-t"><b>Корона семи дней</b>${n >= 7
      ? `<span>Все семь камней горят!</span><button class="btn mini ready" data-act="crownGet">👑 Забрать корону</button>`
      : `<span>Камень за каждый день подряд. ${n ? `Горит ${n} из 7, ${left === 1 ? "остался" : "осталось"} ${left} ${daysWord(left)}` : "Собери семь — и корона твоя навсегда"}</span>`}</div></div>`;
  }
  function crownModal(got) {
    const T = copyS(); applyWear(T, DAY7, true);
    modal(`<div class="ms crown-m"><div class="big-t">КОРОНА ТВОЯ!</div><div class="mini-k">${A.klavaSVG(optsOf(T, { mood: "sparkle" }))}</div>
      <div class="sub">${got ? `<b>${got}</b><br>` : ""}Семь дней подряд — и «Корона семи дней» твоя навсегда</div>
      <button class="btn big" data-act="crownWear">👑 Надеть корону</button><button class="btn link" data-act="close">Потом — она в Гардеробе</button></div>`);
    confetti(); haptic("success"); SND.sfx("fanfare");
  }
  function crownGet() {   // серия уже семь дней, а корону ещё не дали (заходила до обновления)
    const li = loginInfo(); if (!crownLeft() || !li.claimed || li.streakToday < 7) return;
    S.items.push(DAY7); save(); syncNow(); redraw(); crownModal();
  }

  // ---------------- подарок за первые шаги (с 24.12) ----------------
  // Новенькая (и та, что ещё не дошла до 40% вау) за три шага выбирает образ «Сияния» себе навсегда. Шаги видны по самому сохранению.
  // Один раз: S.mig.start — какой образ выбрала (mergeOwned переносит отметку между копиями); S.mig.startOn — подарок уже предложили
  const START_LOOKS = ["y004", "y001", "y005", "y009"], START_WOW = 40;
  let startPick = "", startAsked = false;
  const startOn = () => !frozen && !!KI && !!S.mig && !S.mig.start && (!!S.mig.startOn || (wow() < START_WOW && !S.items.some((id) => isLook(id)))) && START_LOOKS.every((id) => KI.byId(id));
  const startSteps = () => [
    { ok: !!S.login && S.login.lastDay !== null, t: "Забери ❤️ за вход", a: "daily", b: "Забрать" },
    { ok: totalLv() > 0 || Object.keys(S.jobs).length > 0, t: "Начни процедуру у Зои", a: "startZoya", b: "К Зое" },
    { ok: Object.values(S.games).some((g) => g && g.plays > 0), t: "Сыграй в любую игру", a: "goTab", v: "games", b: "Играть" }];
  const startReady = () => startSteps().every((x) => x.ok);
  function startCard() {
    if (!startOn()) return "";
    const st = startSteps(), n = st.filter((x) => x.ok).length;
    return `<div class="card start"><div class="start-h"><b>🎁 Образ в подарок</b><span>${n} из 3</span></div>
      <div class="start-l">${START_LOOKS.map((id) => `<i>${KI.thumbHTML(id)}</i>`).join("")}</div>
      ${n === 3 ? `<button class="btn big pulse" data-act="startGo">Выбрать образ</button>`
        : `<div class="sub">Три шага — и один из этих образов твой навсегда</div>` + st.map((x, i) => `<div class="start-s ${x.ok ? "ok" : ""}"><em>${x.ok ? "✓" : i + 1}</em><span>${x.t}</span>${x.ok ? "" : `<button class="btn mini ready" data-act="${x.a}" data-v="${x.v || ""}">${x.b}</button>`}</div>`).join("")}</div>`;
  }
  function startModal() {
    if (!startOn() || !startReady()) return;
    const pics = START_LOOKS.map((id) => {
      const T = copyS(); T.items.push(id); applyWear(T, id, true);
      return `<button class="start-k ${startPick === id ? "on" : ""}" data-act="startPick" data-v="${id}"><div>${A.klavaSVG(optsOf(T, { full: true, mood: "happy" }))}</div><b>${KI.byId(id).name}</b></button>`;
    }).join("");
    modal(`<div class="start-m"><div class="big-t">ТВОЙ ПОДАРОК</div><div class="sub">Выбери один образ — он твой навсегда</div><div class="start-g">${pics}</div>
      <button class="btn big" id="startBtn" data-act="startTake" ${startPick ? "" : "disabled"}>${startPick ? `Забрать «${KI.byId(startPick).name}»` : "Нажми на образ"}</button>
      <button class="btn link" data-act="close">Выберу позже</button></div>`, "full");
  }
  function startChoose(id) {
    if (!START_LOOKS.includes(id)) return;
    startPick = id; SND.sfx("pop", { vol: 0.5 }); haptic("light");
    document.querySelectorAll(".start-k").forEach((b) => b.classList.toggle("on", b.dataset.v === id));
    const b = $("startBtn"); if (b) { b.disabled = false; b.textContent = `Забрать «${KI.byId(id).name}»`; }
  }
  function startTake() {
    const id = startPick, r = KI && KI.byId(id);
    if (!r || !START_LOOKS.includes(id) || !startOn() || !startReady()) return;
    S.mig.start = id; if (!S.items.includes(id)) S.items.push(id);
    applyWear(S, id, true); save(); syncNow();   // в телефон, облако и боту — сразу
    closeModal(); goTab("wardrobe"); redraw(); confetti(); haptic("success"); SND.sfx("tada"); setMood("sparkle", 2500); zhora("Кр-р-расота!");
    toast(`«${r.name}» — твой навсегда! Он в «Моих вещах» 💖`, 4000);
  }
  let autoAt = 0;   // когда последний раз окно открылось само
  const calm = () => rafQuiet() && Date.now() - autoAt > 40000;
  function startTick() {   // все шаги сделаны — позвать к подарку (один раз за запуск, когда экран свободен)
    if (!startOn() || (TG && !synced)) return;
    if (!S.mig.startOn) { S.mig.startOn = 1; save(); redraw(); return; }
    if (startAsked || !startReady() || !rafQuiet()) return;
    startAsked = true; startPick = ""; autoAt = Date.now(); redraw(); startModal();
  }
  // ---------------- «Сияние» открыто с 20% вау (25.12): окно в тот миг, когда коллекция «1–5» стала доступна ----------------
  // Кто уже дошёл до 20% — увидит при первом входе; новенькая — как только дойдёт. S.mig.glowOpen — «открыто» показали, S.mig.news25 — «скоро откроется»
  const NEWS_LOOKS = ["y010", "lx1x0x49", "y005"];
  function newsModal() {
    const w = wow(), star = !!S.mig.starBack, open = w >= GLOW_WOW;
    const pics = NEWS_LOOKS.filter((id) => KI.byId(id)).map((id) => {
      const T = copyS(); if (!T.items.includes(id)) T.items.push(id); applyWear(T, id, true);
      return `<div>${A.klavaSVG(optsOf(T, { full: true, mood: "happy" }))}</div>`;
    }).join("");
    modal(`<div class="news-m"><div class="big-t">${star ? "СПАСИБО, ЗВЕЗДА!" : open ? "СИЯНИЕ ОТКРЫТО" : "СИЯНИЕ БЛИЖЕ"}</div>
      <div class="news-g">${pics}</div>
      <div class="sub">${star ? `Коллекция «1–5» теперь доступна всем с ${GLOW_WOW}% вау. Ты купила ★ раньше, поэтому цена первой — снова у тебя:`
        : open ? "Коллекция «1–5» теперь твоя: платья, образы, короны и причёски от 15 💎 или за ❤️. Примерка бесплатная!"
        : `Коллекция «1–5» теперь открывается на ${GLOW_WOW}% вау, а не на 100%. У тебя уже ${w}%!`}</div>
      ${star ? `<div class="gift-big">+${STAR_BACK} 💎</div><div class="fine">Уже у тебя. Твои ★, корона и место в топе остались как были.</div>` : ""}
      <button class="btn big" data-act="goTab" data-v="glow">${open || star ? "✨ Смотреть коллекцию" : "✨ Примерить наряды"}</button>
      <button class="btn link" data-act="close">Потом</button></div>`, "full");
    SND.sfx(star ? "tada" : "magic"); if (star || open) confetti(60);
  }
  // ---------------- ★30: коронация (один раз; у кого ★30 уже есть — при входе) ----------------
  function crownModal() {
    const E = HIGH(S.stars); S.mig.emp30 = 1; if (BRIL.on(S.stars)) S.mig.emp40 = 1; if (ETE.on(S.stars)) S.mig.emp50 = 1; EMP.gift(S); save(); autoAt = Date.now();   // ★40 — вознесение, ★30 — коронация
    const T = copyS(); T.items.push(E.CROWN_ID); applyWear(T, E.CROWN_ID, true);
    modal(E.crowning(A.klavaSVG(optsOf(T, { mood: "happy", live: true }))), "crowning");
    for (const im of $("modal").querySelectorAll("image")) if ((im.getAttribute("href") || "").includes(E.CROWN)) im.classList.add("cr-drop");
    haptic("success"); SND.sfx("fanfare"); setTimeout(() => { if ($("modal").classList.contains("crowning")) { confetti(90); SND.sfx("tada"); } }, 1350);
  }
  function crownTick() {
    if (frozen || !KI || !S.mig || S.mig[highKey(S.stars)] || !EMP.on(S.stars) || !EMP.crowning || (TG && !synced) || !loginInfo().claimed || !calm()) return;
    crownModal();
  }
  function newsTick() {   // после награды за вход, когда экран свободен
    if (frozen || !KI || !S.mig || S.mig.glowOpen || (TG && !synced) || !loginInfo().claimed || !calm()) return;
    if (wow() >= GLOW_WOW || S.mig.starBack) { S.mig.glowOpen = S.mig.news25 = 1; save(); autoAt = Date.now(); newsModal(); return; }
    if (S.mig.news25) return;
    S.mig.news25 = 1; save();
    if (!isNewPlayer && wow() >= 10) { autoAt = Date.now(); newsModal(); }   // новенькой и так всё новое
  }
  // ---------------- «Набор новенькой» (с 25.12) ----------------
  // Один раз, в первые двое суток игры и только тем, кто ещё ничего не покупал. Срок считает бот по первому входу (/starter),
  // начисляет — только подписанный чек (applyGift). S.mig.kitAsk — окно уже показали само, дальше набор ждёт в кружке, «Бонусах» и магазине
  let kitEnd = 0, kitAt = 0, kitTry = 0, kitBusy = false;
  const kitKey = () => "klava_kit_no_" + myId();   // бот ответил «не для этого игрока» — больше не спрашиваем
  const kitOn = () => kitEnd > Date.now() && !!KI && !!KI.byId(KIT.item) && !S.pays.length && !S.items.includes(KIT.item);
  const kitTime = () => { const m = Math.max(1, Math.ceil((kitEnd - Date.now()) / MIN)); return (m >= 60 ? Math.floor(m / 60) + " ч" + (m < 600 && m % 60 ? ` ${m % 60} мин` : "") : m + " мин").replace(/ /g, " "); };
  const kitCan = () => !!srvOn() && !!TG.openInvoice && !!TG.isVersionAtLeast && TG.isVersionAtLeast("6.1");
  function kitLoad() {
    kitAt = Date.now();
    try { if (localStorage.getItem(kitKey())) return; } catch (e) { }
    if (S.pays.length || S.items.includes(KIT.item)) return;
    srvCall("/starter", {}).then((x) => {
      if (!x || typeof x.left !== "number") return;
      if (x.left > 0) { kitEnd = Date.now() + x.left * 1000; drawChips(); if (tab === "earn" && etab === "bonus" && $("modal").hidden) drawPanel(); return; }
      // набор не для этого игрока. Но вдруг он уже оплачен, а чек не дошёл (игру закрыли сразу после оплаты) — забрать
      return srvCall("/starter", { op: "receipt" }).then((y) => { if (y && y.token) return applyGift(y.token); if (y) try { localStorage.setItem(kitKey(), "1"); } catch (e) { } });
    }).catch(() => { if (kitTry++ < 2) setTimeout(() => { kitAt = 0; }, 120000); });   // бот не ответил — спросить ещё раз позже
  }
  function kitTick() {
    if (frozen || !synced || !kitCan()) return;
    if (!kitAt) return kitLoad();
    if (!kitEnd) return;
    if (kitEnd <= Date.now()) { kitEnd = 0; drawChips(); return; }
    if (!kitOn() || S.mig.kitAsk || totalLv() < 2 || !loginInfo().claimed || !calm()) return;   // не сразу: сначала две процедуры
    S.mig.kitAsk = 1; save(); autoAt = Date.now(); kitModal();
  }
  function kitCard() {
    if (!kitOn()) return "";
    return `<div class="card kit-c"><div class="hol-h"><b>💝 Набор новенькой</b><span>ещё ${kitTime()}</span></div>
      <div class="kit-r"><i>${KI.thumbHTML(KIT.item)}</i><div class="sub">Образ «Первый бал», <b>${KIT.gl} 💎</b> и <b>${fmt(KIT.h)} ❤️</b>. Только один раз</div><button class="btn ready" data-act="kit">${KIT.stars} ⭐</button></div></div>`;
  }
  function kitModal() {
    if (!kitOn()) { closeModal(); toast("Набор уже недоступен"); return; }
    modal(`<div class="kit-m"><div class="big-t">НАБОР НОВЕНЬКОЙ</div>
      <div class="kit-p">${A.klavaSVG(optsOf(klavaIn(KIT.item), { full: true, mood: "happy" }))}<em>ещё ${kitTime()}</em></div>
      <div class="kit-l"><span>👗<b>«Первый бал»</b><small>образ навсегда</small></span><span>💎<b>${KIT.gl}</b><small>алмазов</small></span><span>❤️<b>${fmt(KIT.h)}</b><small>лайков</small></span></div>
      <button class="btn big pulse" data-act="kitBuy">Забрать за ${KIT.stars} ⭐</button>
      <div class="fine">Можно купить один раз, в первые двое суток игры. Оплата звёздами Telegram, покупка окончательная. <u data-act="terms">Правила</u></div>
      <button class="btn link" data-act="close">Потом</button></div>`, "full");
    SND.sfx("magic");
  }
  async function kitBuy() {
    if (kitBusy || !kitOn() || !kitCan()) return;
    kitBusy = true; let x = null;
    try { x = await srvCall("/starter", {}); } catch (e) { }
    kitBusy = false;
    if (!x) return toast("Проверь подключение и попробуй ещё раз");
    if (!(x.left > 0) || !String(x.link || "").startsWith("https://t.me/")) { kitEnd = 0; closeModal(); redraw(); return toast("Набор уже недоступен"); }
    closeModal();
    TG.openInvoice(x.link, (status) => {
      if (status === "paid") kitReceipt();
      else if (status === "failed") toast("Оплата не прошла, звёзды не списались");
      else if (status === "pending") toast("Оплата ещё идёт. Если набор не придёт, бот пришлёт кнопку «Забрать»");
    });
  }
  async function kitReceipt() {   // звёзды ушли — ждём чек от бота (до 10 с), потом — кнопка в чате
    for (let i = 0; i < 7; i++) {
      try { const x = await srvCall("/starter", { op: "receipt" }); if (x && x.token) return applyGift(x.token); } catch (e) { }
      await waitSnow(1300);
    }
    toast("Проверь сообщение бота и нажми «Забрать»", 5000);
  }
  function kitDone() {
    SND.sfx("tada"); confetti(80); autoAt = Date.now();
    modal(`<div class="kit-m"><div class="big-t">НАБОР ТВОЙ!</div><div class="kit-p">${A.klavaSVG(optsOf(klavaIn(KIT.item), { full: true, mood: "sparkle" }))}</div>
      <div class="gift-big">+${KIT.gl} 💎<br>+${fmt(KIT.h)} ❤️</div><div class="fine">Образ «Первый бал» — в «Гардеробе», он твой навсегда.</div>
      <button class="btn big" data-act="kitWear">👗 Надеть</button><button class="btn link" data-act="close">Потом</button></div>`, "full");
  }
  // кружки на сцене слева: подарок за первые шаги — видно с любой вкладки
  function drawChips() {
    const el = $("stageChips"); if (!el) return;
    const c = [];
    if (startOn()) { const n = startSteps().filter((x) => x.ok).length; c.push(`<button class="st-chip ${n === 3 ? "hot" : ""}" data-act="startGo">🎁 ${n === 3 ? "Забрать" : n + "/3"}</button>`); }
    if (duelIn) c.push(`<button class="st-chip duel" data-act="duelAsk">⚔️ Ответить: ${esc(Array.from(duelIn.n).slice(0, 9).join(""))}</button>`);
    if (duelNew) c.push(`<button class="st-chip hot" data-act="duelMine">⚔️ Ответ подруги!</button>`);
    if (GFT && GFT.count()) c.unshift(GFT.chip());
    if (kitOn()) c.push(`<button class="st-chip kit" data-act="kit">💝 Набор · ${kitTime()}</button>`);
    if (TRP) { const x = TRP.chip(); if (TRP.dot()) c.unshift(x); else c.push(x); }
    if (HOL) c.push(HOL.chip());
    if (STO) c.push(STO.chip());
    UI.left(c.filter(Boolean));   // круглые значки слева; что не влезло — в «Ещё»
  }

  function dailyIfNeeded() { if (uiHello()) { const w = setInterval(() => { if ($("modal").hidden) { clearInterval(w); setTimeout(dailyIfNeeded, 350); } }, 400); return; } if (!frozen && !loginInfo().claimed && $("modal").hidden) dailyModal(); }   // старая версия «заморожена» — награду не предлагаем
  // Один раз после обновления 1.01.2027: где теперь что лежит. Тем, кто уже играл; для новеньких это и так первый вид игры. S.mig.ui27
  function uiHello() {
    if (frozen || !S.mig || S.mig.ui27 || !$("modal").hidden) return false;
    S.mig.ui27 = 1; save();
    if (!(totalLv() > 0 || wow() >= 10)) return false;
    const R = (i, b, t) => `<div><i>${i}</i><span><b>${b}</b>${t}</span></div>`;
    modal(`<div class="ui-hi"><div class="big-t">НОВЫЙ ВИД ИГРЫ</div><div class="sub">Клава теперь во весь экран. Всё твоё на месте: вещи, образы, 💎 и ❤️</div>
      ${R("👗", "Гардероб", "твои вещи, ✨ Сияние, сундуки, аукцион и бутик")}${R("💇‍♀️", "Красота", "процедуры, макияж, лицо и причёски")}${R("🍔", "Кружки справа", "забота о Клаве, раньше это был «Дом»")}${R("👯‍♀️", "Друзья", "новое! Добавляй и пиши без запросов")}${R("☰", "Ещё", "все разделы игры одним списком")}
      <button class="btn big" data-act="close">Понятно</button></div>`);
    return true;
  }
  // Новенькая, которая ещё ничего не делала, сначала смотрит первую серию «Истории»: кто такая Клава и зачем ей меняться.
  // Досмотрела или закрыла — награда за вход, как раньше. Один раз: S.mig.story1
  function firstStory() {
    if (frozen || !STO || !isNewPlayer || S.mig.story1 || totalLv() > 0 || Object.keys(S.jobs).length || (S.login && S.login.lastDay !== null) || !$("modal").hidden || inGame()) return false;
    S.mig.story1 = 1; save();
    return STO.first(() => setTimeout(dailyIfNeeded, 450));
  }
  function claimLogin() {
    const li = loginInfo();
    if (li.claimed) return dailyModal();
    S.login = { lastDay: li.d, streak: li.streakToday };
    const amt = LOGIN[li.cycleDay - 1];
    S.likes += amt; SND.sfx("coins");
    let got = `+${amt} ❤️`;
    if (li.cycleDay === 7) { S.tickets = (S.tickets || 0) + 1; got += " и 🎫 билет: Клаве пора в отпуск"; zhora("Мальдивы! Мальдивы!"); }
    const crown = li.streakToday >= 7 && crownLeft();
    if (crown) S.items.push(DAY7);
    redraw();
    if (crown) { syncNow(); return crownModal(got); }
    dailyModal(`<b>${got}</b><br>`);
  }

  // ---------------- игры ----------------
  const KG = window.KlavaGames;
  // «Игры» (с 16.12): сверху две широкие карточки — 3D «Цветочный магазин» и «Герои в игре» (раньше у них были свои вкладки),
  // ниже мини-игры. «NEW» на карточке и точка на вкладке «Игры» — пока туда не заходила
  // новинка: ещё не играла в «Цветочный» — или играет, но не видела Набережную (25.12)
  function flNew() { return !!KF && (!S.fl || ((Number(S.fl.sold) || 0) >= 5 && !(S.quay && S.quay.seen))); }
  function heroNew() { return !S.heroSeen && !!KC; }
  function flowersCard() {
    const coins = S.fl && typeof S.fl === "object" ? Math.max(0, Math.floor(Number(S.fl.coins) || 0)) : -1;
    return `<div class="gcard wide gw-fl" data-act="flowers">${flNew() ? `<span class="gw-new">NEW</span>` : ""}
      <div class="gw-art"><i>🌷</i><em class="e1">🌼</em><em class="e2">🌸</em></div>
      <div class="gw-t"><b>Цветочный магазин</b><div class="sub">3D-остров: цветы, букеты, кофейня у&nbsp;моря и&nbsp;фонтан, где монетки меняются на&nbsp;❤️</div>
        <div class="gw-ft"><button class="btn ready" data-act="flowers">▶ Играть</button>${coins >= 0 ? `<span class="gw-m"><i class="fl-coin"></i> ${fmt(coins)}</span>` : ""}</div></div></div>`;
  }
  // герои — аватарками, какими их сделала игрок (ступень и надетые вещи), и сколько вещей из их сундуков собрано
  function heroCard() {
    let ava = "", got = 0, tot = 0;
    if (KC) {
      const per = Object.keys(KC.ITEMS || {}).length;
      for (const id of KC.ORDER || []) {
        const o = (S.chars && S.chars[id]) || {}, lv = Math.max(-5, Math.min(5, Math.round(Number(o.lv) || 0)));
        try { ava += `<i>${KC.charSVG(id, lv, o.wear && typeof o.wear === "object" ? o.wear : {}, "head")}</i>`; } catch (e) { }
        got += Array.isArray(o.own) ? o.own.length : 0; tot += per;
      }
    }
    return `<div class="gcard wide gw-hr" data-act="goTab" data-v="heroes">${heroNew() ? `<span class="gw-new">NEW</span>` : ""}
      <div class="gw-art"><i>🎭</i></div>
      <div class="gw-t"><b>Герои в игре</b><div class="sub">Сделай героя лучше или хуже&nbsp;— и&nbsp;собери вещи из&nbsp;его сундука</div>
        ${ava ? `<div class="gw-ava">${ava}</div>` : ""}
        <div class="gw-ft"><button class="btn ready" data-act="goTab" data-v="heroes">Открыть</button>${tot ? `<span class="gw-m">🎁 ${got} из ${tot}</span>` : ""}</div></div></div>`;
  }
  function panelGames() {
    let h = `<div class="games">${STO ? STO.card() : ""}${flowersCard()}${heroCard()}
      <div class="hint gw-hint"><b>🎮 Мини-игры</b> — играй сколько хочешь, без ожидания. Лайки трать у бабы Зои, на фоны для Клавы и наряды для Жоры.</div>`;
    for (const g of KG.LIST) {
      const best = (S.games[g.id] || {}).best;
      const fresh = g.isNew && !(S.games[g.id] || {}).plays;
      h += `<div class="gcard" data-act="play" data-v="${g.id}">${fresh ? `<span class="new">NEW</span>` : ""}<div class="gi">${g.icon}</div><b>${g.name}</b><div class="sub">${g.desc}</div>
        <div class="gm">${best ? `рекорд ${fmt(best)} ❤️` : "без лимита ❤️"}</div>
        <button class="btn ready" data-act="play" data-v="${g.id}">▶ Играть</button></div>`;
    }
    return h + `</div>`;
  }
  // игра закончилась: лайки сразу в копилку, счётчик «добежит», когда игрок вернётся к Клаве
  function gameEnd(id, hearts) {
    const g = KG.LIST.find((x) => x.id === id);
    const got = Math.max(0, Math.round(+hearts || 0));   // без потолка: всё, что заработала, — её (с 24.12)
    const old = (S.games[id] || {}).best || 0;
    S.games[id] = { best: Math.max(old, got), plays: ((S.games[id] || {}).plays || 0) + 1 };
    S.likes += got; if (HOL) HOL.ev("h", got); save();
    if (got >= g.max * 0.5) haptic("success");
    const record = got > old && old > 0;
    SND.sfx(got >= g.max * 0.5 ? "fanfare" : got > 0 ? "coins" : "sad_trombone", { vol: 0.5 });
    if (record) SND.voice("k_record", 0.7);
    return { got, best: Math.max(old, got), record };
  }
  function gameClosed(got) {
    SND.sfx("whoosh", { vol: 0.4 });
    redraw();
    if (got >= 1) zhora(got >= 30 ? "Кр-р-расота!" : "Лайки! Лайки!");
  }

  // ---------------- настоящий топ ----------------
  // Игра отправляет боту свой «вау» и ★ (с подписью Телеграма) и получает два топа по 100 (с 24.12). Последний топ хранится
  // на телефоне, чтобы вкладка открывалась сразу; обновляем не чаще раза в 30 с.
  const TOP_SIZE = 100;
  const TOP_KEY = "klava_top_v1", LIKES_SEEN = "klava_likes_seen";
  const byRank=(a,b)=>(+b.s||0)-(+a.s||0)||(!+a.s && ((+b.w||0)-(+a.w||0)))||(+b.l||0)-(+a.l||0);
  let topData = null;
  try { topData = JSON.parse(localStorage.getItem(TOP_KEY) || "null"); } catch (e) { }
  if (!topData || !Array.isArray(topData.top)) topData = null;   // испорченная копия топа — просто загрузим заново
  if(topData)topData.top.sort(byRank);
  let topAt = 0, topBusy = false, topErr = false;
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const scoreText = (stars, w) => stars ? "★" + stars : w + "%";
  let topHidePend = null;   // нажали «Скрыть меня» / «Показать меня», пока топ ещё грузился — отправим сразу следом
  function loadTop(force, hide) {
    if (!LIVE || !TG || !TG.initData) return;
    if (topBusy) { if (hide === 0 || hide === 1) topHidePend = hide; return; }
    if (!force && Date.now() - topAt < 30000) return;
    topBusy = true; topErr = false;
    const ctl = window.AbortController ? new AbortController() : null;
    const tm = setTimeout(() => { if (ctl) ctl.abort(); }, 9000);
    const body = { d: TG.initData, w: wow(), s: S.stars, leagues: 2 };
    if (hide === 0 || hide === 1) body.h = hide;
    fetch(TOP_URL, { method: "POST", body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then((j) => {
        if (!j || !Array.isArray(j.top)) throw new Error("bad top");   // ответ без списка — как нет связи, старый топ не трогаем
        j.top.sort(byRank);
        topData = Object.assign(j, { at: Date.now() }); topAt = Date.now();
        try { localStorage.setItem(TOP_KEY, JSON.stringify(topData)); } catch (e) { }
        if (hide === 1) toast("Тебя больше не видно в топе 🙈");
        if (hide === 0) toast("Ты снова в топе 👀");
        // новые лайки твоей Клаве с прошлого раза
        const got = (j.me && +j.me.l) || 0;
        let seen = 0; try { seen = +localStorage.getItem(LIKES_SEEN) || 0; } catch (e) { }
        if (got > seen) toast(`💖 Твою Клаву лайкнули: +${fmt(got - seen)}`);
        try { localStorage.setItem(LIKES_SEEN, String(got)); } catch (e) { }
      })
      .catch(() => { topErr = true; topAt = Date.now() - 20000; })   // без связи: следующая попытка не раньше чем через 10 с
      .finally(() => {
        clearTimeout(tm); topBusy = false;
        if (topHidePend !== null) { const h = topHidePend; topHidePend = null; loadTop(true, h); }
        if (body.s !== S.stars) topAt=0;
        if (tab === "top") drawPanel();
      });
  }
  const themes=["Розовый гламур","Тёмная королева","Снежная принцесса","Роскошная жизнь","Королева Нового года"];
  let eventStatus=null,offsetWinter=0,stageView=0,winterBusy=false;
  const eventTime=()=>Math.floor(Date.now()/1000)+offsetWinter;
  const promo=()=>eventStatus?.promo===true;
  async function winterCall(obj){
    const res=await srvCall("/winter",obj);
    offsetWinter=res.time-Math.floor(Date.now()/1000);eventStatus=res;
    return res;
  }
  const banner=()=>promo()?'<div class="gift-note">🎁 Тройные алмазы · подарки в каждом пакете</div>':'';
  function packDetails(p,active){
    const b=bonusOf(p,active?2:rateOf(p));
    return `<div style="text-align:left;width:100%;font-size:14px;line-height:1.45;font-weight:600">
     <div style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:17px;color:#41223b">${fmt(p.gl)} 💎</strong><strong style="background:#4a2549;padding:4px 10px;border-radius:12px;color:white">${fmt(p.stars)} ⭐</strong></div>
     <div style="color:#9b1958">+ ${fmt(b.gl)} 💎 в подарок${active?"":` <b style="background:#ffe08a;border-radius:8px;padding:1px 7px;color:#6c235c">+${Math.round(rateOf(p)*100)}%</b>`}</div>
     <div>+ ${fmt(b.h)} ❤️ лайков в подарок</div>
     ${b.co?`<div>+ ${fmt(b.co)} 🪙 для «Цветочного»</div>`:""}
     <div style="border-top:1px dashed #ca93b8;margin-top:4px;padding-top:4px;color:#6c235c;font-weight:900">Итого ${fmt(p.gl+b.gl)} 💎</div></div>`;
  }
  const BATTLE_CARD='<button class="ml-tab" data-act="snow"><i>⚔️</i><span><b>Битва образов</b><small>Зал славы · победители пяти этапов</small></span></button>';
  function battlePic(look){
    if(!look)return '';
    const opts=optsOf(lookState(look),{full:true,mood:'normal',hairTune:look.tone||[50,0]});
    const set=opts.wear?.dress;
    if(set?.royal)return '<div style="height:230px;position:relative;overflow:hidden;border-radius:18px">'+KS.svg(set.bg,{still:true}).replace('<svg ','<svg style="width:100%;height:100%" ')+A.klavaSVG(opts).replace('<svg ','<svg style="position:absolute;inset:0;width:100%;height:100%" ')+'</div>';
    return '<div style="height:230px;background:linear-gradient(#ffecf5,#ddd3ff);border-radius:18px;display:flex;justify-content:center">'+A.klavaSVG(opts).replace('<svg ','<svg style="height:100%;width:100%" ')+'</div>';
  }
  const waitSnow=ms=>new Promise(r=>setTimeout(r,ms));
  async function season(action="view",value=0,page=0){
    if(winterBusy)return;
    if(!srvOn())return toast("Открой игру в Telegram");
    winterBusy=true;
    const button=(a,v,label)=>`<button class="btn mini" data-act="${a}" data-v="${v}">${label}</button>`;
    const close=button("close","","Закрыть");
    try{
      if(action==="join"){
        save();for(let i=0;i<25&&srvBusy;i++)await waitSnow(100);
        await srvPush();
      }
      if(!stageView||action==="open"){
        const status=await winterCall({action:"status"});
        if(status.disabled)return modal("<p>Битва пока недоступна</p>"+close);
        if(status.stage<1)return modal('<b>⚔️ Битва образов</b><p>Старт 21 декабря в 00:00 по Москве.</p>'+close);
        stageView=Math.min(5,status.stage);
      }
      if(action==="stage")stageView=value;
      const n=stageView;
      const res=await winterCall({action,stage:n,page,ticket:value,rev:S.rev});
      if(res.disabled||res.error)return toast(res.error||"Событие пока недоступно");
      if(res.token)await applyGift(res.token);
      const ended=res.ended;
      const timer=ended?"Итоги":(res.vote?"Голосование":"Приём образов")+' · <span id="snowClock" data-end="'+(res.start+((n-1)*2+(res.vote?2:1))*86400)+'"></span>';
      let h=`<div class="big-t">⚔️ Битва образов</div>${banner()}<div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap;margin:10px">${themes.map((name,i)=>i+1<=res.stage?button("snowStage",i+1,(i+1===n?"★ ":"")+(i+1)):"🔒").join("")}</div><b>${n}. ${themes[n-1]}</b><p>${timer}</p>`;
      if(ended){
        h+='<b>🏆 Зал славы</b>';
        if(res.place)h+='<p>'+(res.place<=10?'Твоё место — '+res.place:'Спасибо за участие!')+' '+(S.claimed.includes('a:winter26-'+n)?'Награда получена':button('snowPrize',n,'Забрать приз'))+'</p>';
        h+=res.winners.length?res.winners.map((r,i)=>`<div class="card"><b>${i<3?["🥇","🥈","🥉"][i]:i+1+'.'} ${esc(r.name||'Игрок')}</b> · ${r.votes} ❤️${i<3?battlePic(r.look):''}</div>`).join(''):'Нет участников';
      }else if(res.vote){
        h+=`<div>Образов — ${res.total} · Голосов осталось — ${res.left}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0">${res.entries.map(r=>`<div>${battlePic(r.look)}${r.mine?'Твой образ':r.liked?'❤️ Выбрано':res.left?button('snowVote',r.ticket+','+res.page,'❤️ Голос'):''}</div>`).join("")}</div>`;
        if(res.page)h+=button("snowPage",res.page-1,"← Назад");
        if((res.page+1)*8<res.total)h+=button("snowPage",res.page+1,"Дальше →");
      }else{
        h+=res.own?'<b>Твоя заявка</b>'+battlePic(res.own):'<p>Собери образ и отправь его до начала голосования.</p>';
        h+='<p>Заявка публикует образ, а в топ-10 — имя из рейтинга. Даже если ты скрыта в топе. До конца приёма заявку можно заменить.</p>'+button("snowDress",0,"👗 Гардероб")+" "+button("snowJoin",0,res.own?"Заменить текущим":"Участвовать");
        if(res.total!=null)h+='<p>Участников — '+res.total+'</p>';
      }
      h+='<p>🥇 500 💎 · 🥈 300 💎 · 🥉 150 💎<br>4–10 места по 50 💎 · Остальным 500 ❤️</p><details><summary>Даты и правила</summary>'+themes.map((t,i)=>`<p>${21+i*2}–${22+i*2} декабря · ${t}</p>`).join("")+'Первый день — подача, второй — голосование. Смена в 00:00 по Москве. До 10 разных образов, кроме своего. При равенстве выше более ранняя заявка. Итоги остаются под номером этапа.</details><p>'+close+'</p>';
      modal('<div style="text-align:center">'+h+'</div>');snowTick();
    }catch(e){toast("Не удалось связаться с битвой. Попробуй ещё раз")}finally{winterBusy=false}
  }
  function snowTick(){
    const el=$("snowClock");if(!el)return;
    const left=+el.dataset.end-eventTime();
    el.textContent=left>0?clockText(left*1000):'Этап сменился. Открой битву снова';
  }
  setInterval(snowTick,1000);
  async function paidReceipt(pack,last){
    for(let i=0;i<6;i++){
      try{
        const j=await winterCall({action:'receipt',pack,after:last});
        if(j.token){await applyGift(j.token);return}
      }catch{}
      await waitSnow(1300);
    }
    toast("Проверь сообщение бота и нажми «Забрать»");
  }

  const sameLeague = (r,stars) => (+r.s > 0) === (+stars > 0);
  function leagues(rows,demo=false) {
    return [1,0].map(stars=>{
      const group=rows.filter(r=>sameLeague(r,stars)).sort(byRank).slice(0,TOP_SIZE);
      const title=stars?"✨ Сияющие":"🏆 Обычный топ";
      return `<section class="card league"><div class="row"><b class="pn">${title}</b><span class="sub">${group.length} из ${TOP_SIZE}</span></div>`+
        `<div class="sub">${stars?"Выше тот, у кого больше звёзд Сияния.":"Выше тот, у кого больше % ВАУ."} При равенстве побеждает Клава с большим числом лайков 💖</div>`+
        (group.map((r,i)=>topRow(r,i,demo)).join("")||'<div class="sub">Пока нет участников</div>')+'</section>';
    }).join("");
  }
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
    if (d.top.some((r) => r.k)) h += `<div class="top-tip">Нажми на игрока — увидишь его Клаву 👀</div>`;
    h += `</div>` + leagues(d.top);
    const me = d.me || {};
    if (me.hidden === 2) {
      h += `<div class="card"><div class="sub">Тебя убрали из топа. Если это ошибка — напиши боту /paysupport.</div></div>`;
    } else if (me.hidden === 1) {
      h += `<div class="card"><div class="row"><div class="pn"><b>Тебя не видно в топе</b><div class="sub">Другие игроки не видят твоё имя, счёт и Клаву.</div></div><button class="btn mini" data-act="topHide" data-v="0">Показать меня</button></div></div>`;
    } else {
      if (!d.top.some((r) => r.me)) {
        const own=d.top.filter(r=>sameLeague(r,S.stars)), last=own[TOP_SIZE-1];
        if(last) h += `<div class="card"><div class="sub">Ты пока вне первой сотни. У тебя ${scoreText(S.stars,wow())}, у ${TOP_SIZE}-го места — ${scoreText(last.s,last.w)}.</div></div>`;
      }
      if (+me.l) h += `<div class="card"><b>💖 Твою Клаву лайкнули: ${fmt(+me.l)}</b><div class="sub">Лайки ставят игроки, которые смотрят топ.</div></div>`;
      h += `<div class="card"><div class="row"><div class="pn"><b>В топе видно твоё имя и твою Клаву</b><div class="sub">Имя и первую букву фамилии из Телеграма. Клаву — картинкой, как аватарку.</div></div><button class="btn mini" data-act="topHide" data-v="1">Скрыть меня</button></div></div>`;
    }
    return (GFT && GFT.topBanner ? GFT.topBanner() : "")+BATTLE_CARD+h;
  }
  const topPlace = (i) => (i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1);
  // ★-игрок: корона его ступени (вырезана из образца №11) с местом на значке (1–3 — медаль),
  // имя — в рамке-«пилюле» с украшением на конце (сердечко · золотое сердечко · крыло). Имя целиком, без «…» — fitNames
  const topCrown = (i, t, cls, row) => `<span class="${cls}">${t.id==="ete"?ETE.img():t.id==="bril"?BRIL.img():t.id==="empress"?EMP.img():t.id==="diamond"?Maison.crown("",row.me?S.m20stone:row.stone):`<img src="assets/crown_${t.id}.webp" alt="" draggable="false">`}${i<0?"":i===0?'<b class="m20lead">ТОП 1</b>':`<i class="${i < 3 ? "md" : ""}">${topPlace(i)}</i>`}</span>`;
  const topFrame = (name, you) => `<span class="tg-nf"><span class="tg-nm">${esc(name)}</span>${you ? `<em class="tg-you">ты</em>` : ""}</span>`;
  // строка топа; demo — демо-топ в ?test (в строках без ★ — номер, как раньше; имя «Ты» уже своё). Без ★ — точно как раньше
  function topRow(r, i, demo) {
    const t = GLOW_TIERS[glowTier(r.s)], tag = r.k ? "button" : "div";   // старый ответ бота без ключей — просто строка
    const act = r.k ? ` data-act="topLook" data-v="${esc(r.k)}"` : "";
    const tail = `${+r.l ? `<span class="lk">💖${fmt(+r.l)}</span>` : ""}<span class="w">${scoreText(r.s, r.w)}</span>${r.k ? `<span class="go">›</span>` : ""}`;
    if (!t) return `<${tag} class="top ${r.me ? "me" : ""}"${act}><span class="n">${demo ? i + 1 : topPlace(i)}</span><span class="who">${esc(r.n)}${r.me && !demo ? " · ты" : ""}</span>${tail}</${tag}>`;
    return `<${tag} class="top tg tg-${t.id} ${r.me ? "me" : ""}"${act}>${topCrown(i, t, "n tg-cr",r)}<span class="who tg-nw">${topFrame(r.n, r.me && !demo)}${t.id === "ete" ? `<span class="tg-ttl ete-txt">${ETE.TITLE}</span>` : t.id === "bril" ? `<span class="tg-ttl bril-txt">${BRIL.TITLE}</span>` : t.id === "empress" ? `<span class="tg-ttl emp-gold">${EMP.TITLE}</span>` : ""}</span>${tail}</${tag}>`;
  }
  // имя в рамке — целиком: кегль 14 → 11 px (в окне игрока 19 → 15), не влезло — в две строки поровну; многоточия нет.
  // Измерения и правки — пачками по всему списку (сброс → замер → кегль → перенос → выравнивание строк)
  function fitNames(root) {
    const items = root ? [...root.querySelectorAll(".tg-nf")].map((f) => ({ f, t: f.querySelector(".tg-nm") })).filter((x) => x.t) : [];
    if (!items.length) return;
    items.forEach(({ f, t }) => { f.classList.remove("wrap"); t.style.fontSize = ""; t.style.maxWidth = ""; });
    items.forEach((x) => { x.base = parseFloat(getComputedStyle(x.t).fontSize) || 14; x.room = x.t.clientWidth; x.need = x.t.scrollWidth; });
    const big = items.filter((x) => x.need > x.room + 0.5);
    big.forEach((x) => {
      x.fs = Math.max(x.base * 11 / 14, Math.floor(x.base * x.room / x.need * 2) / 2);
      x.t.style.fontSize = x.fs + "px";
    });
    const wrap = big.filter((x) => (x.one = x.t.scrollWidth) > x.t.clientWidth + 0.5);
    if (!wrap.length) return;
    wrap.forEach((x) => x.f.classList.add("wrap"));
    // строки поровну, чтобы на второй не оставалась одна-две буквы: сужаем имя до «длина / строки + буква»;
    // если от этого строк стало больше — возвращаем как было
    const lines = (x) => Math.round(x.t.getBoundingClientRect().height / (x.fs * 1.12));
    wrap.forEach((x) => { x.n = lines(x); });
    wrap.forEach((x) => { if (x.n > 1) x.t.style.maxWidth = Math.ceil(x.one / x.n + x.fs) + "px"; });
    wrap.forEach((x) => { if (x.n > 1 && lines(x) > x.n) x.t.style.maxWidth = ""; });
  }

  // ---------------- Клава игрока из топа ----------------
  // Нажали на игрока в топе — его Клава открывается картинкой, как аватарка: какая она сейчас, с одеждой, макияжем,
  // всеми процедурами и фоном. Посмотреть и лайкнуть можно, а забрать или примерить чужой образ — нет.
  // Бот присылает только то, из чего рисуется картинка, а игра ещё раз проверяет каждую строку: в рисунок (SVG)
  // попадают только буквы, цифры и # , . - _ пробел — подделанное сохранение не превратится в код на телефоне.
  const LOOK_STR = /^(?:[A-Za-z0-9#][A-Za-z0-9 #,.\-_]*)?$/;
  // служебные имена JavaScript («constructor», «toString»…) — тоже нет: по ним рисунок нашёл бы не вещь, а внутренности языка
  const lookStr = (v, max) => (typeof v === "string" && v.length <= (max || 40) && LOOK_STR.test(v) && !(v in Object.prototype) && !(v in Function.prototype) ? v : undefined);
  function lookDeep(v, depth) {
    if (typeof v === "string") return lookStr(v, 8000);   // длинные — только линии кисти (M 1,2 L 3,4 …)
    if (typeof v === "number") return isFinite(v) ? Math.max(-1e5, Math.min(1e5, v)) : undefined;
    if (typeof v === "boolean") return v;
    if (!v || typeof v !== "object" || depth > 3) return undefined;
    if (Array.isArray(v)) return v.slice(-60).map((x) => lookDeep(x, depth + 1)).filter((x) => x !== undefined);
    const o = {};
    for (const k of Object.keys(v).slice(0, 24)) {
      if (!/^[A-Za-z][A-Za-z0-9_]{0,15}$/.test(k)) continue;
      const x = lookDeep(v[k], depth + 1);
      if (x !== undefined) o[k] = x;
    }
    return o;
  }
  // присланное ботом → состояние, по которому рисуется Клава (как своя из S); чего нет или не прошло проверку — как у новой
  function lookState(L) {
    const st = fresh();
    if (!L || typeof L !== "object") return st;
    const p = L.pick && typeof L.pick === "object" ? L.pick : {};
    for (const k of Object.keys(st.pick)) if (typeof st.pick[k] === "string") { const v = lookStr(p[k]); if (v !== undefined) st.pick[k] = v; }
    if (HAIR_SWAP[st.pick.bHair]) st.pick.bHair = HAIR_SWAP[st.pick.bHair];   // старые снимки (/look): причёска 10.12 → новая взамен
    st.pick.gap = !!p.gap;
    const oc = p.outfitColor && typeof p.outfitColor === "object" ? lookStr(p.outfitColor[st.pick.outfit]) : undefined;
    if (oc) st.pick.outfitColor[st.pick.outfit] = oc;
    const a = p.acc && typeof p.acc === "object" ? p.acc : {};
    for (const k of ["head", "ears", "neck"]) { const v = lookStr(a[k]); if (v) st.pick.acc[k] = v; }
    const lv = L.lv && typeof L.lv === "object" ? L.lv : {};
    for (const k in st.lv) st.lv[k] = Math.max(0, Math.min(100, Math.floor(Number(lv[k]) || 0)));
    if (L.wear && typeof L.wear === "object") {
      for (const k of Object.keys(L.wear).slice(0, 16)) { const v = lookStr(L.wear[k], 16); if (v && /^[a-z]{1,12}$/.test(k)) st.wear[k] = v; }
    }
    const mk = lookDeep(L.makeup, 0);
    if (mk && !Array.isArray(mk)) {
      if (Array.isArray(mk.paint)) mk.paint = mk.paint.filter((x) => x && typeof x.d === "string" && x.d && typeof x.c === "string");
      if (Array.isArray(mk.stickers)) mk.stickers = mk.stickers.filter((x) => x && typeof x.k === "string" && x.k);
      st.makeup = mk;
    }
    st.stars = Math.max(0, Math.min(9999, Math.floor(Number(L.stars) || 0)));
    st.course = true;   // кепку режиссёра бот уже убрал, если курса у игрока нет
    st.scene = KS.LIST.some((x) => x.id === L.scene) ? L.scene : "room";
    return st;
  }
  const lookNote = (t, btn) => `<div class="tl-stage tl-empty"><div class="sub">${t}</div>${btn || ""}</div>`;
  // Клава в топе — без мимики: спокойное лицо, как на главном экране между выражениями (только моргает).
  // С улыбкой глазами (expr «smile») щёчки поднимали нижние веки — глаза щурились, а лицо казалось опухшим
  // Кнопка в углу картинки: «Во весь рост» — Клава целиком, с обувью; «Крупно» — как аватарка (лицо и плечи).
  // Выбор запоминается: листаешь топ стрелками — все Клавы в том же виде
  let lookFull = false;
  try { lookFull = localStorage.getItem("klava_look_full") === "1"; } catch (e) { }
  function lookPic(st) {
    try { return `<div class="tl-stage${ETE.on(st.stars)?" m30stage m50stage":BRIL.on(st.stars)?" m30stage m40stage":EMP.on(st.stars)?" m30stage":st.stars>=20?" m20stage":""}${lookFull ? " full" : ""}">${KS.svg(st.scene)}<div class="tl-kl">${A.klavaSVG(optsOf(st, { mood: "normal", live: true, full: lookFull }))}</div>`
      + `<button class="tl-zoom" data-act="lookZoom">${lookFull ? "🔍 Крупно" : "👗 Во весь рост"}</button></div>`; }
    catch (e) { console.warn("look", e); return lookNote("Не получилось нарисовать эту Клаву 🙈"); }
  }
  // ключ → { look, l, liked, gone, err, at }: пока игра открыта, ту же Клаву минуту не перезагружаем
  const lookCache = new Map();
  let lookK = "", lookBusy = "", lookSig = "";   // lookSig — чья Клава и в каком виде сейчас в окне (лайк не перерисовывает картинку)
  let lookList = [];   // топ, каким он был на экране, когда открыли Клаву: стрелки листают его, даже если топ тем временем обновился
  const lookOn = () => !$("modal").hidden && $("modal").classList.contains("look");
  function openLook(k, fromList) {
    if (fromList || !lookList.length) lookList = topData && topData.top ? topData.top.slice() : [];
    const r = lookList.find((x) => x.k === k);
    if (!r) return;
    lookK = k;
    const c = lookCache.get(k);
    if (r.me) syncSoon(true);   // свою — отправить боту поскорее, чтобы другие увидели её такой же
    else if (!c || c.err || Date.now() - c.at > 60000) fetchLook(k);
    drawLook();
  }
  // Клава игрока из чата: то же окно, что из топа. Место показываем, только если игрок есть в загруженном топе
  function lookFromChat(r) {
    const T = topData && topData.top ? topData.top : [], x = T.find((y) => y.k === r.k);
    lookList = [Object.assign({ w: 0, l: 0 }, x, { k: r.k, n: r.n, s: r.s, me: 0, chat: 1, rank: x ? T.filter((y) => sameLeague(y, x.s)).indexOf(x) : -1 })];
    openLook(r.k);
  }
  function fetchLook(k) {
    if (!k || lookBusy === k || !TG || !TG.initData) return;
    lookBusy = k;
    const c0 = lookCache.get(k);
    if (c0) c0.err = 0;
    srvCall("/look", { k })
      .then((x) => {
        // лайк, который игра уже поставила (ещё летит или бот подтвердил), не пропадает из-за ответа, посчитанного до него:
        // убрать лайк нельзя, а если лайк не дошёл — сердечко уже снято. Тогда счёт и сердечко берём свои
        const c = lookCache.get(k), pend = !!(c && c.pend), keep = pend || !!(c && c.liked && !x.liked);
        lookCache.set(k, { g: +x.g || 0, look: x.look || null, sh: x.sh && Array.isArray(x.sh.l) ? x.sh : null, gone: !!x.gone, l: keep ? c.l : +x.l || 0, liked: keep || !!x.liked, pend, at: Date.now() });
        if (!x.gone && !keep) syncLikes(k, +x.l || 0);
      })
      .catch(() => { const c = lookCache.get(k); if (c) c.err = 1; else lookCache.set(k, { err: 1, at: 0 }); })
      .finally(() => { if (lookBusy === k) lookBusy = ""; if (lookK === k && lookOn()) drawLook(); });
  }
  // тот же счёт лайков — и в списке топа
  function syncLikes(k, l) {
    const r = topData && topData.top && topData.top.find((x) => x.k === k);
    for (const x of lookList) if (x.k === k && x !== r) x.l = l;   // строка в списке для стрелок, если топ уже обновился
    if (!r || r.l === l) return;
    r.l = l;
    topData.top.sort(byRank); lookList.sort(byRank);
    try { localStorage.setItem(TOP_KEY, JSON.stringify(topData)); } catch (e) { }
    if (tab === "top") drawPanel();
  }
  function drawLook() {
    const list = lookList, i = list.findIndex((x) => x.k === lookK);
    if (i < 0) { closeModal(); return; }
    const r = list[i], c = lookCache.get(r.k) || {}, n = list.length;
    const likes = r.me ? Math.max(+((topData.me || {}).l) || 0, +r.l || 0) : c.at ? c.l : +r.l || 0;
    let pic, foot, sig;
    if (r.me) {
      sig = "me"; pic = lookPic(S);   // свою рисуем прямо из игры — она всегда самая свежая
      foot = `<div class="tl-likes">💖 ${fmt(likes)} — столько лайков у твоей Клавы</div><div class="sub">Это твоя Клава — такой её видят другие игроки 💅 Обновки доходят до них за пару минут.</div>`;
    } else {
      if (c.look) { sig = "look" + c.at; pic = lookPic(lookState(c.look)); }
      else if (c.gone) { sig = "gone"; pic = lookNote("Этого игрока уже нет в топе — обнови топ."); }
      else if (c.at) { sig = "none"; pic = lookNote("Игрок давно не заходил в игру — его Клава появится здесь, когда он её откроет."); }
      else if (c.err) { sig = "err"; pic = lookNote("Не получилось загрузить. Проверь интернет.", `<button class="btn mini" data-act="lookRetry">Ещё раз</button>`); }
      else { sig = "load"; pic = lookNote("Загружаю Клаву…"); }
      foot = c.gone ? "" : c.liked
        ? `<div class="tl-like on">💖 Тебе нравится · ${fmt(likes)}</div>`
        : `<button class="btn big tl-like" data-act="lookLike" ${c.look ? "" : "disabled"}>💖 Нравится · ${fmt(likes)}</button>`;
      const pmBtn = (c.look || c.at) && !c.gone && CHT && CHT.ready() ? CHT.btn(r.k) : "";   // «Добавить в друзья» или «Написать», если уже друзья
      if (c.look && GFT && GFT.ready()) foot = `<div class="tl-two">${foot}<button class="btn big tl-gift" data-act="lookGift">🎁 Подарить${c.g ? ` · ${fmt(c.g)}` : ""}</button></div>`;
      foot += pmBtn;
    }
    const arr = n > 1 && list[(i + n - 1) % n].k && list[(i + 1) % n].k
      ? `<button class="tl-arr l" data-act="lookGo" data-v="${esc(list[(i + n - 1) % n].k)}" aria-label="Предыдущий игрок">‹</button>`
        + `<button class="tl-arr r" data-act="lookGo" data-v="${esc(list[(i + 1) % n].k)}" aria-label="Следующий игрок">›</button>` : "";
    const sc = +r.s || 0, sheet = lookOn() && $("modal").firstElementChild;
    sig = r.k + "|" + i + "|" + sc + "|" + sig + (lookFull ? "|full" : "");
    if (sheet && sig === lookSig && sheet.querySelector(".tl-foot")) { sheet.querySelector(".tl-foot").innerHTML = foot; return; }   // та же Клава — только кнопка
    lookSig = sig;
    const t = GLOW_TIERS[glowTier(sc)];   // ★-игрок: большая корона, имя в рамке и название ступени
    const rank = r.chat ? r.rank : list.slice(0,i).filter(x=>sameLeague(x,r.s)).length;
    if(sc>=20&&!r.me){const head=lookCache.get(r.k)?.look?.wear?.head; if(/^ym20queen[0-4]$/.test(head))r.stone=Number(head.slice(-1))}
    const ete = !!t && t.id === "ete", bril = !!t && t.id === "bril", emp = !!t && (ete || bril || t.id === "empress"), HE = ete ? ETE : bril ? BRIL : EMP;
    const head = emp
      ? `<div class="te-top"><img src="${ete || bril ? HE.CROWN : EMP.WINGS}" alt="" draggable="false">${rank < 0 ? "" : rank === 0 ? '<b class="m20lead">ТОП 1</b>' : `<i>${topPlace(rank)}</i>`}</div><div class="tl-h tg tg-${t.id}"><span class="tg-nw">${topFrame(r.n, r.me)}</span></div><div class="te-ttl"><span class="${highTxt(HE)}">${HE.TITLE}</span></div>`
      : t
      ? `<div class="tl-h tg tg-${t.id}">${topCrown(rank, t, "tl-cr",r)}<span class="tg-nw">${topFrame(r.n, r.me)}</span></div>`
      : `<div class="tl-h">${rank < 0 ? "" : `<span class="tl-n">${topPlace(rank)}</span>`}<b>${esc(r.n)}${r.me ? " · ты" : ""}</b></div>`;
    const html = `<div class="tl${emp ? " tl-emp" : ""}${bril ? " tl-bril" : ete ? " tl-ete" : ""}">
      ${head}${SAN ? SAN.ribbon(r.me ? S.wear : (c.look || {}).wear) : ""}${AUC ? AUC.ribbon(r.me ? S.wear : (c.look || {}).wear) : ""}
      <div class="tl-sub">${emp ? `★${sc} · ${t.name}` : sc ? `★${sc} · ${starTitle(sc)}` : `вау ${+r.w || 0}%`}${t && !emp ? ` <span class="tl-tier tg-${t.id}">${t.name}</span>` : ""}</div>
      <div class="tl-wrap">${pic}${arr}</div>
      <div class="tl-foot">${foot}</div>
      <button class="btn link" data-act="close">Закрыть</button></div>`;
    if (sheet) sheet.innerHTML = html; else modal(html, "look");   // окно уже открыто — меняем содержимое, без повторного «выезда»
    if (t) fitNames($("modal"));
    shLook(r, c);
  }
  function likeLook() {
    const k = lookK, c = lookCache.get(k);
    if (!c || !c.look || c.liked || c.pend) return;
    c.liked = true; c.pend = 1; c.l = (c.l || 0) + 1;   // сразу видно, бот подтвердит
    syncLikes(k, c.l); drawLook(); haptic("success"); SND.sfx("smooch", { vol: 0.6 });
    const cur = () => lookCache.get(k) || c;   // пока лайк летел, Клава могла перезагрузиться — правим то, что сейчас в окне
    srvCall("/like", { k })
      .then((x) => {
        const e = cur();
        if (x && x.ok) { e.liked = true; if (typeof x.l === "number") e.l = x.l; if (HOL) HOL.ev("k"); }
        else if (x && x.gone) { e.gone = true; e.look = null; e.liked = false; e.l = Math.max(0, (e.l || 0) - 1); }   // уже не в топе — лайк не засчитан
        else { e.liked = false; e.l = typeof (x && x.l) === "number" ? x.l : Math.max(0, (e.l || 0) - 1); }
        syncLikes(k, e.l);
      })
      .catch(() => { const e = cur(); e.liked = false; e.l = Math.max(0, (e.l || 0) - 1); syncLikes(k, e.l); toast("Лайк не дошёл — проверь интернет"); })
      .finally(() => { cur().pend = 0; if (lookK === k && lookOn()) drawLook(); });
  }

  function panelTop() {
    if (LIVE) return panelTopLive();
    const me = ["Ты" + (S.course ? " 🎬" : ""), wow(), S.stars, true];
    const rows = DEMO_TOP.map((r) => [...r, false]).concat([me]).sort((a, b) => b[2] - a[2] || b[1] - a[1]);
    return '<div class="hint">Демо-рейтинг</div>'+leagues(rows.map(([n,w,s,me])=>({n,w,s,me})),true)+BATTLE_CARD;
  }

  // кнопка курса: купленный — открыть канал, нет — примерка покупки за 💎
  const courseBtn = (id, cls) => {
    const c = COURSES[id], own = S.courses[id];
    return `<button class="btn big ${cls || ""} ${own ? "own" : ""}" data-act="course" data-v="${id}">${c.icon} ${c.name}${own ? ` <small>· открыть канал</small>` : ` <small>· ${fmt(c.gl)} 💎</small>`}</button>`;
  };
  function panelAbout() {
    return `${raffleCard()}<div class="card about"><b>Клаву нарисовала нейросеть</b><div class="sub">И сериал, и эту игру. Хочешь так же?</div>
        ${courseBtn("serial")}
        ${courseBtn("game")}
        <div class="note">${COURSES.game.about}</div>
        <div class="note">Курсы — за 💎 прямо в игре. Купила — кнопка ведёт в закрытый канал курса, а бот пришлёт ссылку в личку.
          ${S.course ? "" : "За первый курс — кепка режиссёра, значок «Автор» и 5 000 ❤️."}</div></div>
      ${greetCard()}
      <div class="card"><div class="row"><div class="pn"><b>💝 Поддержать автора</b><div class="sub">Донат через Tribute. В игре ничего не даёт — просто спасибо за Клаву.</div></div>
        <button class="btn mini" data-act="donate">Поддержать</button></div></div>
      <div class="card"><div class="row"><div class="pn"><b>📜 Правила и помощь</b><div class="sub">Вопрос по оплате — команда /paysupport в боте.</div></div>
        <button class="btn mini" data-act="terms">Открыть</button></div></div>
      ${LIVE ? "" : `<div class="card"><div class="row"><div class="pn"><b>Начать заново</b><div class="sub">Сбросить прототип к «Чучелу»</div></div>
        <button class="btn mini" data-act="reset">Сбросить</button></div></div>`}`;
  }

  // «Герои в игре» — экран внутри «Игр» (скрытая вкладка heroes, горит кнопка «Игры»; сверху «← Игры»):
  // герои сериала (chars.js) и видео-поздравление от Клавы — как была вкладка «Герои» до 16.12
  function panelHeroes() {
    return `<div class="gw-back"><button class="gw-bk" data-act="goTab" data-v="games">← Игры</button><b>Герои в игре</b></div>`
      + (KC ? KC.panel() : `<div class="card locked"><b>🎭 Герои</b><div class="sub">Закрой игру и открой снова — «Герои» догрузятся</div></div>`) + greetCard();
  }
  const greetCard = () => `<div class="card greet"><div class="row"><i class="greet-i">🎅</i><div class="pn"><b>Видео-поздравление от Клавы</b>
      <div class="sub">Мультик с именем и фото ребёнка: поздравят Клава, Дед Мороз и Снегурочка</div></div>
      <button class="btn mini" data-act="greet">Заказать</button></div></div>`;
  function openGreet() { SND.sfx("click", { vol: 0.35 }); if (TG) TG.openTelegramLink(GREET); else window.open(GREET, "_blank"); }

  // «✨ Сияние» (с 16.12): магазин одежды, аксессуаров и причёсок с фото по уровням ★ — glow.js (window.KlavaGlowShop).
  // Его кнопки — data-act="gl…": act() передаёт их в KlavaGlowShop.act. Нет модуля или он сломался — карточка «Скоро»
  function glowNew() { return !!window.KlavaGlowShop && !(S.mig && S.mig.glowSeen); }   // новый раздел — точка, пока не открыла
  function panelGlow() {
    const G = window.KlavaGlowShop;
    if (G && G.panel) { try { return G.panel(); } catch (e) { console.error(e); } }
    return `<div class="card gl-soon"><i>✨</i><b>Сияние — скоро</b><div class="sub">Наряды, аксессуары и причёски с фото — по уровням ★ Сияния. Загляни чуть позже!</div></div>`;
  }

  function drawPanel() {
    if (tab !== "glow" && window.KlavaGlowShop) KlavaGlowShop.leave();   // ушли из «✨ Сияния» — примерка кончилась
    // старые вкладки (до 16.12): «Курсы» теперь в «Бонусах», «Цветочный» — в «Играх»
    if (tab === "about") { tab = "earn"; etab = "courses"; } else if (tab === "flowers") tab = "games";
    const P = { main: () => "", proc: panelProc, wardrobe: panelWardrobe, glow: panelGlow, games: panelGames, heroes: panelHeroes, earn: panelEarn, top: panelTop };
    if (!P[tab]) tab = "main";   // незнакомая вкладка — главный экран, а не ошибка
    if (tab === "wardrobe" && wtab === "mine" && !S.mlSeen) { S.mlSeen = true; save(); markWardrobe(); }   // «Мои образы» — уже не новое
    UI.mode(tab);
    let html;
    try { html = P[tab](); } catch (e) { console.error(e); html = `<div class="card locked"><b>Раздел не открылся</b><div class="sub">Закрой игру и открой снова — прогресс сохранён</div></div>`; }
    $("panel").innerHTML = html; UI.after(tab);
    if (tab === "top") { try { fitNames($("panel")); } catch (e) { console.error(e); } }   // имена в рамках ★-игроков — целиком
    mlLazy();   // картинки «Моих образов» — когда плитка видна
    btLazy();   // «Лицо» и «Причёски» — тоже
    if (tab === "wardrobe") wrAfter();   // картинки плиток «Моих вещей» и «Образов» — из памяти или когда плитку видно
    if (klavaTab !== tab) drawKlava();   // сменили вкладку — Клава заново: в полный рост или снова по пояс
    if (tab === "earn") { updateEarn(); if (HOL && etab === "bonus") HOL.seen(); }
    if (tab === "games" && (S.gamesSeen || 0) < GAMES_V) { S.gamesSeen = GAMES_V; save(); markWardrobe(); }
    if (tab === "heroes" && !S.heroSeen) { S.heroSeen = true; save(); markWardrobe(); }
    if (coursesOn() && rafPhase() && !rafLs("seen")) { rafLs("seen", 1); markWardrobe(); }   // розыгрыш — уже не новое
    if (tab === "glow" && glowNew()) { (S.mig = S.mig || {}).glowSeen = 1; save(); markWardrobe(); }
    const nav = UI.nav(tab);   // «Герои» — внутри «Игр», «Сияние» — внутри «Гардероба»
    document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === nav));
  }
  // перейти на вкладку кнопкой внутри панели («Герои» из «Игр», «← Игры») — с начала, а не с места прокрутки
  function goTab(v) { if(v!=="wardrobe")archiveView=false;tab = v || "main"; SND.sfx("click", { vol: 0.3 }); drawPanel(); $("panel").scrollTop = 0; if (tab === "main") { drawChips(); drawSalon(true); drawCareBadge(); } }
  // «🏠 Дом» (с 16.12 — в главном меню): уход за Клавой и Жорой на весь экран (home.js); нет модуля — дом в салоне, как раньше
  function openHome() {
    const H = window.KlavaHome;
    if (H && H.open) { try { H.open(); return; } catch (e) { console.error(e); } }
    SAL.open("home");
  }
  // сначала сохраняем, потом рисуем: ошибка в рисовании не должна съесть награду или покупку
  // точки «новое» на вкладках: «Гардероб» — пока игрок не заглянул в сундуки; «Игры» — новые игры, «Цветочный» и «Герои»
  // (до 16.12 у них были свои вкладки); «Сияние» — пока не открыла; «Бонусы» — в markDaily
  function markWardrobe() {
    const b = document.querySelector('.tabs button[data-tab="wardrobe"]'); if (b) b.classList.toggle("dot", (!S.wrSeen && !!WR) || !S.mlSeen);   // и «Мои образы», пока не заглянула
    const g = document.querySelector('.tabs button[data-tab="games"]'); if (g) g.classList.toggle("dot", (S.gamesSeen || 0) < GAMES_V || flNew() || heroNew());
    const gl = document.querySelector('.tabs button[data-tab="glow"]'); if (gl) gl.classList.toggle("dot", glowNew());
    markDaily();   // «Бонусы»: награда за вход и розыгрыш — сразу, не ждать полсекунды
    UI.dots();
  }
  function redraw() {
    Maison.gift(S); EMP.gift(S);
    save();
    for (const f of [drawKlava, drawHud, drawSalon, drawPanel, drawChips, markWardrobe, drawCareBadge, () => { if (KH && KH.isOpen()) KH.refresh(); }, () => { if (WR && WR.isOpen()) WR.refresh(); }, () => { if (C2 && C2.isOpen()) C2.refresh(); }, () => { if (KC && KC.isOpen()) KC.refresh(); }, () => { if (KF && KF.isOpen()) KF.refresh(); }]) { try { f(); } catch (e) { console.error(e); } }
  }

  // ---------------- модальные окна ----------------
  function modal(html, cls) {
    const m = $("modal");
    m.className = "modal " + (cls || "");
    m.innerHTML = `<div class="sheet">${html}</div>`;
    m.hidden = false;
  }
  function closeModal() { $("modal").hidden = true; $("modal").innerHTML = ""; }

  function resultModal(p, to, where) {
    modal(`<div class="res ok">
      <div class="big-t">ГОТОВО!</div>
      <div class="mini-k">${A.klavaSVG(klavaOpts({ mood: "sparkle" }))}</div>
      <div class="sub">${p.name} — уровень ${to}</div>
      ${to === 10 && bUnlocks(p.id) ? `<div class="bt-open">✨ Открылось в «Бьюти-процедурах на выбор»: ${bUnlocks(p.id)}</div>` : ""}
      <div class="say"><b>${where === "zoya" ? "ЗОЯ" : "САЛОН НА МАЛЬДИВАХ"}:</b> ${where === "ticket" ? "Билет принят! Без очереди ✨" : where === "maldives" ? "Готово, без всякой очереди ✨" : ZOYA_OK[Math.floor(Math.random() * ZOYA_OK.length)]}</div>
      <button class="btn big" data-act="close">Красота!</button></div>`);
  }

  function milestone(kind) {
    const isHalf = kind === 50;
    const lines = isHalf
      ? [["ЗОЯ", "Сорок лет стригу — такого не видела. Кто тебя рисует?"], ["КЛАВА", "Нейросеть! И меня, и эту игру. Хочешь, научу?"]]
      : [["СТАС", "Клава?.. Это… ты?!"], ["КЛАВА", "Я. Сделали меня вы, а нарисовала нейросеть. Хочешь свою историю — ссылка ниже."]];
    // на 100% — приглашение во вторую главу (и тем, кто купил курс)
    const ch2 = isHalf || !C2 ? "" : `<div class="say"><b>ЗОЯ:</b> Клавдия, ты готова. Забирай мой старый салон — сделай его таким же красивым!</div>
          <button class="btn big" data-act="ch2">💈 Глава 2 · Салон Клавы</button>`;
    const body = S.course
      ? `<div class="say"><b>КЛАВА:</b> Ты теперь тоже автор! Держи кепку режиссёра. Жду твой сериал!</div>${ch2}<button class="btn ${ch2 ? "link" : "big"}" data-act="close">${ch2 ? "Потом" : "Ура!"}</button>`
      : `${lines.map(([w, t]) => `<div class="say"><b>${w}:</b> ${t}</div>`).join("")}
        ${ch2}
        ${courseBtn("serial", "dark")}
        ${courseBtn("game", "dark")}
        <div class="fine">Курс — за 💎 прямо в игре, а в подарок кепка режиссёра и 5 000 ❤️</div>
        ${rafPhase() === "open" ? `<div class="fine rf-fine">🎁 До 15 декабря, 18:00 МСК — розыгрыш 💎 и ❤️ среди новых покупателей курсов</div>` : ""}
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
  let winterQuote=false;
  async function shop(need) {
    if(srvOn())try{await winterCall({action:"status"})}catch{return toast("Не удалось проверить бонус. Открой пополнение ещё раз")}
    winterQuote=promo();
    modal(`<div class="shop"><div class="big-t">💎 АЛМАЗЫ</div>
      ${need ? `<div class="sub">Не хватает ${need} 💎</div>` : `<div class="sub">Покупаются за звёзды Telegram</div>`}
      ${banner()||'<div class="gift-note">🎁 Чем больше пакет, тем больше подарок</div>'}
      ${kitOn() ? `<button class="pack kit" data-act="kit"><i>${KI.thumbHTML(KIT.item)}</i><span><b>Набор новенькой</b><small>${KIT.gl} 💎, ${fmt(KIT.h)} ❤️ и образ<br>ещё ${kitTime()}, один раз</small></span><strong>${KIT.stars} ⭐</strong></button>` : ""}
      ${PACKS.map((p,i)=>`<button class="pack" style="height:auto;display:block;padding:9px 12px" data-act="pack" data-v="${i}">${packDetails(p,winterQuote)}</button>`).join("")}
      <div class="fine">${LIVE ? `Оплата звёздами Telegram. Покупая, ты соглашаешься с <u data-act="terms">правилами</u>.` : "Прототип: оплата не настоящая, звёзды не списываются."}</div>
      <button class="btn link" data-act="close">Закрыть</button></div>`);
  }
  function confirmPack(i, sure) {
    if(winterQuote!==promo())return shop(0);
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
      ${packDetails(p,winterQuote)}<p class="fine">Покупка окончательная.</p>
      ${LIVE ? `<div class="fine">Нажимая «Оплатить», ты соглашаешься с <u data-act="terms">правилами игры</u>.</div>` : ""}
      <button class="btn big gl" data-act="pay" data-v="${i}">Оплатить ${fmt(p.stars)} ⭐${LIVE ? "" : " (демо)"}</button>
      <button class="btn link" data-act="close">Отмена</button></div>`);
  }

  // оплата: окно оплаты открывает сам Телеграм (openInvoice), блёстки начисляются, когда он скажет «paid».
  // Если окно закрылось раньше, бот пришлёт кнопку «Не пришли? Забрать» (см. applyGift).
  async function pay(p) {
    closeModal();
    if (!LIVE) { grant(p, true); return; }
    if (!TG || !TG.openInvoice || !TG.isVersionAtLeast("6.1")) {
      modal(`<div class="shop"><div class="big-t">ТОЛЬКО В ТЕЛЕГРАМЕ</div>
        <div class="sub">Алмазы покупаются за звёзды внутри Телеграма. Открой игру в боте @klavaijora_bot.</div>
        <button class="btn link" data-act="close">Понятно</button></div>`);
      return;
    }
    if(winterQuote!==promo())return shop(0);
    let last,link=PAY_LINKS[p.id];
    try{
      const status=await winterCall({action:"receipt",pack:p.id,invoice:p.id==="gl500"});
      if(status.error||!Number.isInteger(status.last))return toast("Счёт недоступен. Попробуй позже");
      if(status.promo!==winterQuote)return shop(0);
      if(p.id==="gl500")link=status.invoice;
      if(!link||!link.startsWith("https://t.me/"))return toast("Не удалось открыть счёт");
      if(winterQuote)last=status.last;
    }catch{return toast("Проверь подключение и открой магазин снова")}
    TG.openInvoice(link, (status) => {
      if (status === "paid") last!=null?paidReceipt(p.id,last):grant(p,false);
      else if (status === "failed") toast("Оплата не прошла, звёзды не списались");
      else if (status === "pending") toast("Оплата ещё идёт. Если алмазы не придут — бот пришлёт кнопку «Забрать»");
    });
  }
  // b: 1 в записи покупки — подарок к ней уже выдан (кнопка бота «Не пришло? Забрать» его не повторит)
  function flowerBonus(st,n){
    if(!n)return;
    if(!st.fl||typeof st.fl!=="object")st.fl=KF?KF.fix(null):{coins:30};
    st.fl.coins=Math.max(0,Math.floor(Number(st.fl.coins)||0))+n;
  }
  function grant(p, demo) {
    const b = bonusOf(p,demo&&promo()?2:rateOf(p));flowerBonus(S,b.co);
    S.glitter += p.gl + b.gl; S.likes += b.h; S.spent.stars += p.stars;
    if (!demo) { S.pays.push({ p: p.id, t: Date.now(), r: null, b: 1, bg: b.gl, bh: b.h }); S.pays = S.pays.slice(-100); }
    save(); syncNow();
    SND.sfx("kaching"); SND.voice("k_yay", 0.35); haptic("success"); confetti(40); toast(`+${fmt(p.gl)} 💎`); redraw();
    setTimeout(() => giftModal(b), 900);
  }
  function giftModal(b) {
    SND.sfx("tada"); confetti(60);
    modal(`<div class="shop"><div class="big-t">ПОДАРОК 🎁</div>
      <div class="sub">Спасибо за покупку! Клава дарит тебе:</div>
      <div class="mini-k">${A.klavaSVG(klavaOpts({ mood: "sparkle" }))}</div>
      <div class="gift-big">${b.gl ? `+${fmt(b.gl)} 💎` : ""}${b.gl && b.h ? "<br>" : ""}${b.h ? `+${fmt(b.h)} ❤️` : ""}</div>
      <div class="fine">Уже у тебя в игре.</div>
      <button class="btn big" data-act="close">Ура! 💅</button></div>`);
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
  async function applyGift(tok) {
    if (frozen) return;   // эта версия игры ничего не сохраняет — подарок заберёт новая (ссылка остаётся в адресе)
    if (!tok) {
      if (!GIFT) return;
      tok = GIFT;
      try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { }   // чтобы не открывать подарок при перезагрузке
    }
    const g = await readGift(tok); let got = null;
    if (!g) { toast("Подарок не открылся: ссылка повреждена"); return; }
    if (g.to !== myId()) { toast("Этот подарок для другого игрока"); return; }
    const id = g.k + ":" + (g.k === "r" ? g.f : g.r);
    if (g.k !== "p" && S.claimed.includes(id)) { toast("Этот подарок уже забран ✅"); return; }   // покупку проверяем ниже: к ней мог не дойти подарок
    if (g.k === "r") {
      const lim = (x, was, top) => (x == null ? was : Math.max(0, Math.min(top, Math.floor(Number(x) || 0))));
      const b = { h: lim(g.h, REF_WAS.h, 1000), gl: lim(g.g, REF_WAS.gl, 100) };
      S.refFriends.push({ name: g.n, at: g.t * 1000, id: g.f, lk: b.h, gl: b.gl }); S.likes += b.h; S.glitter += b.gl;
      zhora("Подружка! Подружка!"); SND.sfx("coins"); confetti(30); toast(`${g.n} — по твоей ссылке: +${b.h} ❤️${b.gl ? ` и +${b.gl} 💎` : ""}`);
    } else if (g.k === "p") {
      // подарок к покупке (bg 💎, bh ❤️) есть только в ссылках бота с 08.12.2026 — к старым покупкам его не добавляем
      const b = { gl: Math.max(0, Math.min(1e5, Math.floor(Number(g.bg) || 0))), h: Math.max(0, Math.min(1e6, Math.floor(Number(g.bh) || 0))) };
      b.co=(g.bc===g.g && b.gl===g.g*2)?3*g.g:0;
      const hasB = b.gl + b.h > 0;
      // эта покупка уже в игре? Сначала ищем по номеру (кнопку уже нажимали), потом — начисленную окном оплаты:
      // такую же без номера, ближайшую по времени (±30 мин). b: 1 в записи — подарок к ней уже выдан.
      let twin = S.pays.find((x) => x.r === g.r) || null;
      if (!twin && b.gl!==g.g*2) for (const x of S.pays) if (!x.r && x.p === g.p && Math.abs(x.t - g.t * 1000) < 30 * MIN && (!twin || Math.abs(x.t - g.t * 1000) < Math.abs(twin.t - g.t * 1000))) twin = x;
      if (twin && hasB && !twin.b) {   // блёстки пришли, а подарок нет (покупали или жали кнопку в старой версии игры) — отдаём подарок
        twin.r = g.r; twin.b = 1; twin.bg=b.gl;twin.bh=b.h;twin.bc=b.co;flowerBonus(S,b.co); S.glitter += b.gl; S.likes += b.h;
        SND.sfx("tada"); confetti(50); toast(`🎁 Подарок за покупку: ${bonusLine(b)}`);
      } else if (twin && twin.b && twin.bg == null && g.p !== "start" && b.gl > Math.round(g.g * BONUS.gl) && b.gl <= g.g) {
        const more = { gl: b.gl - Math.round(g.g * BONUS.gl), h: Math.max(0, b.h - Math.min(BONUS.hMax, g.g * BONUS.h)) }; twin.r = g.r; twin.bg = b.gl; twin.bh = b.h; S.glitter += more.gl; S.likes += more.h;
        SND.sfx("tada"); confetti(50); toast(`🎁 Подарок за покупку: ${bonusLine(more)}`);
      } else if (twin || S.claimed.includes(id)) { if (twin) twin.r = g.r; toast("Эта покупка уже в игре ✅"); }
      else {
        const pack=PACKS.find(p=>p.id===g.p)||(g.p==="gl525"?{stars:500}:g.p==="start"?KIT:null);
        if(pack&&new Date(g.t*1000).toDateString()===new Date().toDateString()){
          if(S.spent.day!==new Date().toDateString())S.spent={day:new Date().toDateString(),stars:0};
          S.spent.stars+=pack.stars;
        }
        flowerBonus(S,b.co);S.glitter += g.g + b.gl; S.likes += b.h; S.pays.push({ p: g.p, t: g.t * 1000, r: g.r, b: hasB ? 1 : 0, bg:b.gl,bh:b.h,bc:b.co });
        SND.sfx("kaching"); confetti(40); toast(`+${fmt(g.g)} 💎${hasB ? ` и 🎁 ${bonusLine(b)}` : ""}`);
        if (g.p === "start") setTimeout(kitDone, 900);
      }
      if (g.p === "start") { kitEnd = 0; if (!S.items.includes(KIT.item)) S.items.push(KIT.item); }   // образ «Первый бал» — навсегда
    } else if (g.k === "a" || g.k === "a2") {   // подарок от автора игры (/gift в боте); "a2" — с монетками для «Цветочного»
      const h = Math.max(0, Math.min(1e6, Math.floor(Number(g.h) || 0))), gl = Math.max(0, Math.min(1e5, Math.floor(Number(g.g) || 0)));
      const co = g.k === "a2" ? Math.max(0, Math.min(1e6, Math.floor(Number(g.c) || 0))) : 0;
      S.likes += h; S.glitter += gl;
      if (co) {   // «Цветочный» ещё не открывали — остров появится сразу с подаренными монетками (+30 стартовых)
        if (!S.fl || typeof S.fl !== "object") S.fl = KF ? KF.fix(null) : { coins: 30 };
        S.fl.coins = Math.max(0, Math.floor(Number(S.fl.coins) || 0)) + co;
      }
      SND.sfx("tada"); confetti(50);
      toast(`🎁 Подарок: ${[h ? "+" + fmt(h) + " ❤️" : "", gl ? "+" + fmt(gl) + " 💎" : "", co ? "+" + fmt(co) + " 🪙 в «Цветочный»" : ""].filter(Boolean).join(" ")}`);
    } else if (g.k === "i" && GFT) {   // подарок от другого игрока (/present): вещь «Сияния» или 💎, оплаченные звёздами
      const lim = (x, top) => Math.max(0, Math.min(top, Math.floor(Number(x) || 0))), r = g.i === "gl" ? null : window.KlavaGlow && KlavaGlow.byId(g.i);
      if (g.i !== "gl" && !r) { toast("Закрой игру и открой снова, тогда подарок появится"); return; }
      got = { id: g.r, i: g.i, n: String(g.n || "Подруга").slice(0, 40), had: !!r && S.items.includes(r.id) && !(AUC && AUC.is(r.id)), gl: lim(g.g, 1e5), h: lim(g.h, 1e6) };
      if (got.had) got.h += r.price * 50;   // такая вещь уже есть — вместо неё ❤️
      else if (r) { for (const x of [r.id, r.bonus24].concat(r.santa || r.kg ? r.parts || [] : [])) if (x && !S.items.includes(x)) S.items.push(x); if (r.kg && r.bg && !S.ownedScenes.includes(r.bg)) S.ownedScenes.push(r.bg); if (AUC && AUC.got && AUC.is(r.id)) AUC.got(r.id); }   // образ «Тайного Санты» — вместе со своей короной
      S.glitter += got.gl; S.likes += got.h;
    } else return;
    if (!S.claimed.includes(id)) S.claimed.push(id);
    S.claimed = [...new Set([...S.claimed.filter(x=>String(x).startsWith("a:winter26-")), ...S.claimed.slice(-500)])]; S.pays = S.pays.slice(-100);
    save(); if (!(got && GFT.mass && GFT.mass())) { syncNow(); redraw(); }   // открывают все подарки сразу — отправим и перерисуем один раз в конце
    if (got) GFT.show(got);
  }

  // ---------------- облачное сохранение в Телеграме ----------------
  // Прогресс дублируется в облако Телеграма (CloudStorage бота): переживёт переустановку и откроется на другом телефоне.
  // Одно значение — до 4096 символов, поэтому сохранение режется на куски. Пишем в запасной слот (a/b),
  // и только потом переключаем на него «m» — если запись оборвётся, старое сохранение останется целым.
  // Пока облако не прочитано, в него ничего не пишем: иначе при плохой связи пустое сохранение затёрло бы настоящее.
  const CHUNK = 4000;
  let cloud = null, cloudMeta = null, cloudReady = false, cloudBusy = false, cloudTimer = 0, cloudRetry = 0, cloudTries = 0;
  let cloudHas = null;   // что сейчас лежит в облаке (прочитали или записали сами)
  const cloudOn = () => !TEST && TG && TG.CloudStorage && TG.isVersionAtLeast && TG.isVersionAtLeast("6.9");   // ?test не трогает облако
  // вызов облака Телеграма; если Телеграм не ответил за 15 с — ошибка (иначе игра ждала бы вечно)
  const cs = (fn, ...a) => new Promise((ok, no) => {
    const tm = setTimeout(() => no(new Error("cloud timeout")), 15000);
    try { cloud[fn](...a, (err, v) => { clearTimeout(tm); err ? no(err) : ok(v); }); } catch (e) { clearTimeout(tm); no(e); }
  });
  async function cloudPush() {
    if (!cloudReady || frozen) return;
    clearTimeout(cloudTimer);
    if (cloudBusy) { cloudTimer = setTimeout(cloudPush, 1500); return; }
    if (cloudHas && cmpSaves(S, cloudHas) <= 0) return;   // в облаке уже это же (или лучше)
    cloudBusy = true;
    try {
      const j = JSON.stringify(S), snap = JSON.parse(j);
      const slot = cloudMeta && cloudMeta.s === "a" ? "b" : "a", n = Math.ceil(j.length / CHUNK);
      // больше облако не берёт: не повторяем каждые 20 с — ждём, пока сохранение похудеет (игрока предупредили, sizeCheck)
      if (n > 250) { cloudBusy = false; sizeCheck(j.length); console.warn("cloud save: сохранение слишком большое", j.length); return; }
      for (let i = 0; i < n; i++) await cs("setItem", slot + i, j.slice(i * CHUNK, (i + 1) * CHUNK));
      // prev — прошлый слот: если текущий окажется битым, прочитаем его
      const meta = { s: slot, n, t: snap.savedAt, r: snap.rev, prev: cloudMeta && cloudMeta.s ? { s: cloudMeta.s, n: cloudMeta.n } : null };
      await cs("setItem", "m", JSON.stringify(meta));
      cloudMeta = meta; cloudHas = snap;
    } catch (e) { console.warn("cloud save", e); cloudTimer = setTimeout(cloudPush, 20000); }
    cloudBusy = false;
  }
  async function readSlot(m) {
    if (!m || !m.n || (m.s !== "a" && m.s !== "b") || m.n > 250) return null;
    const keys = Array.from({ length: m.n }, (_, i) => m.s + i);
    const v = await cs("getItems", keys);
    return parseSave(keys.map((k) => (v && v[k]) || "").join(""));
  }
  async function cloudPull() {
    let m = null;
    try { m = JSON.parse((await cs("getItem", "m")) || "null"); } catch (e) { if (e instanceof SyntaxError) m = null; else throw e; }
    if (!m || !m.n) return { meta: null, data: null };
    let data = await readSlot(m);
    if (!data && m.prev) data = await readSlot(m.prev);   // текущий слот битый — берём прошлый
    return { meta: m, data };
  }
  async function cloudSync() {
    if (!cloudOn() || cloudReady || frozen) return;
    cloud = TG.CloudStorage;
    clearTimeout(cloudRetry);
    try {
      const c = await cloudPull();
      if (newerSave(c.data)) { freeze(); return; }   // в облаке копия от более новой версии игры — не трогаем её
      cloudMeta = c.meta; cloudHas = c.data ? normalize(c.data) : null;
      if (cloudHas) consider(cloudHas);
      cloudReady = true;
      cloudPush();   // в облаке хуже или пусто — кладём своё
    } catch (e) {
      console.warn("cloud load", e);
      cloudTries++;   // нет связи с облаком — пробуем ещё (через 10 с, 20 с, 40 с … до 2 мин)
      cloudRetry = setTimeout(cloudSync, Math.min(120000, 5000 * Math.pow(2, cloudTries)));
    }
  }
  // ---------------- сверка копий: купленное не пропадает ----------------
  // Из двух копий целиком побеждает одна (cmpSaves), но то, что только копится — вещи, причёски, курсы, уровни, ★, улучшения, —
  // добираем и из проигравшей: купленное на другом телефоне или в старой версии игры не пропадёт. Валюта — победившей копии.
  // Покупки за звёзды и подруг переносим вместе с их 💎 и ❤️: иначе запись есть, а блёсток нет, и кнопка бота «Не пришло?
  // Забрать» ответила бы «уже в игре». Подарки автора не переносим: без записи их можно забрать ещё раз той же кнопкой.
  // Копии до и после восстановления автором (/restore) не смешиваем: восстановление — точка отсчёта.
  // Возвращает { n: сколько всего добавлено, gl, h: сколько 💎 и ❤️ пришло вместе с покупками, подругами и отменёнными работами }
  // «Ожерелье Клавы» (games3.js, 1.01.2027): S.neck = { v: 1, lv: { уровень: звёзды 1–3 }, all: 1 — собраны все 20 и награда выдана }
  const NECK_ALL = 1000;   // ❤️ за собранное ожерелье, один раз
  function neckOf(st) {
    const q = isObj(st.neck) ? st.neck : {}, lv = {}; if (isObj(q.lv)) for (let k = 1; k <= 20; k++) { const v = Math.floor(Number(q.lv[k]) || 0); if (v > 0) lv[k] = Math.min(3, v); }
    return (st.neck = Object.assign({}, q, { v: 1, lv }));
  }
  function neckPut(k, stars) {
    const q = neckOf(S); let got = 0; q.lv[k] = Math.max(q.lv[k] || 0, stars); if (!q.all && Object.keys(q.lv).length >= 20) { q.all = 1; got = NECK_ALL; S.likes += got; } save(); return got;
  }
  function mergeOwned(dst, src) {
    const got = { n: 0, gl: 0, h: 0 }, n = (o) => (isObj(o) ? Object.keys(o).length : 0);
    if (!isObj(src) || !isObj(dst) || (Number(src.restoreN) || 0) !== (Number(dst.restoreN) || 0)) return got;
    const arr = (o, k) => (Array.isArray(o[k]) ? o[k] : (o[k] = []));
    const add = (a, x) => { if (typeof x === "string" && x && !a.includes(x)) { a.push(x); got.n++; } };
    const give = (gl, h) => { dst.glitter = (Number(dst.glitter) || 0) + gl; dst.likes = (Number(dst.likes) || 0) + h; got.gl += gl; got.h += h; };
    for (const k of ["items", "ownedBeauty", "ownedOutfits", "ownedAcc", "ownedColors", "ownedScenes", "ownedZhora", "looks"]) {
      const a = arr(dst, k); if (Array.isArray(src[k])) for (const x of src[k]) add(a, x);
    }
    if (!isObj(dst.courses)) dst.courses = {};
    if (isObj(src.courses)) for (const k in COURSES) if (src.courses[k] && !dst.courses[k]) { dst.courses[k] = Number(src.courses[k]) || 1; got.n++; }
    if (src.course && !dst.course) { dst.course = true; got.n++; }
    // уровни процедур — больший; работа у Зои с меньшего уровня уже не нужна — вернуть за неё ❤️
    if (!isObj(dst.lv)) dst.lv = fresh().lv;
    if (!isObj(dst.jobs)) dst.jobs = {};
    for (const p of PROCS) {
      const v = Math.floor(Number(src.lv && src.lv[p.id]) || 0);
      if (v <= (Number(dst.lv[p.id]) || 0)) continue;
      dst.lv[p.id] = v; got.n++;
      const j = dst.jobs[p.id];
      if (j) { delete dst.jobs[p.id]; give(0, LIKES[j.from] || 0); }
    }
    if (isObj(src.neck)) { const a = neckOf(src), b = neckOf(dst); for (const k in a.lv) if (a.lv[k] > (b.lv[k] || 0)) { if (!b.lv[k]) got.n++; b.lv[k] = a.lv[k]; } if (a.all) b.all = 1; }   // ожерелье: каждый уровень — с большим числом звёзд
    if ((Number(src.stars) || 0) > (Number(dst.stars) || 0)) { dst.stars = Math.floor(Number(src.stars)); got.n++; }
    // глава 2: уровни зон — больший; ремонт к уже сделанному уровню отменить и вернуть за него ❤️
    if (isObj(src.ch2) && isObj(src.ch2.lv) && isObj(dst.ch2) && isObj(dst.ch2.lv)) {
      for (const z of CH2_ZONES) { const v = Math.min(5, Math.floor(Number(src.ch2.lv[z]) || 0)); if (v > (Number(dst.ch2.lv[z]) || 0)) { dst.ch2.lv[z] = v; got.n++; } }
      const j2 = dst.ch2.job;
      if (isObj(j2) && j2.to !== dst.ch2.lv[j2.z] + 1) { dst.ch2.job = null; give(0, CH2_COST[j2.to - 1] || 0); }
    }
    // «Герои»: куплено шагов и сундуков — больше, вещи — вместе (ступень и наряд — как в победившей копии)
    if (isObj(src.chars)) {
      if (!isObj(dst.chars)) dst.chars = {};
      for (const id in src.chars) {
        const a = src.chars[id], b = dst.chars[id];
        if (!isObj(a)) continue;
        if (!isObj(b)) { dst.chars[id] = JSON.parse(JSON.stringify(a)); got.n++; continue; }
        if ((Number(a.n) || 0) > (Number(b.n) || 0)) { b.n = Number(a.n); got.n++; }
        if (Array.isArray(a.own)) for (const x of a.own) add(arr(b, "own"), x);
      }
    }
    // «Цветочный»: купленные улучшения — вместе; не открывала остров — он целиком из другой копии
    const copiedFlower=!isObj(dst.fl)&&isObj(src.fl);
    if (isObj(src.fl)) {
      if (!isObj(dst.fl)) { dst.fl = JSON.parse(JSON.stringify(src.fl)); got.n++; }
      else {
        if (!isObj(dst.fl.up)) dst.fl.up = {};
        if (isObj(src.fl.up)) for (const id in src.fl.up) if (src.fl.up[id] && !dst.fl.up[id] && (!KF || KF.UP.some((u) => u.id === id))) { dst.fl.up[id] = 1; got.n++; }
        for (const k of ["sold", "earned"]) if ((Number(src.fl[k]) || 0) > (Number(dst.fl[k]) || 0)) dst.fl[k] = Number(src.fl[k]);
      }
    }
    // Набережная: покупки, бабочки и подсказки — вместе, счётчики — больший; не была там — целиком из другой копии
    if (isObj(src.quay)) {
      if (!isObj(dst.quay)) { dst.quay = JSON.parse(JSON.stringify(src.quay)); if (n(src.quay.up) + n(src.quay.bf)) got.n++; }
      else {
        const a = src.quay, b = dst.quay, has = (l, id) => !KF || !KF[l] || KF[l].some((u) => u.id === id);
        for (const k of ["up", "bf", "tips"]) if (!isObj(b[k])) b[k] = {};
        if (isObj(a.up)) for (const id in a.up) if (a.up[id] && !b.up[id] && has("TU", id)) { b.up[id] = 1; got.n++; }
        if (isObj(a.bf)) for (const id in a.bf) if ((Number(a.bf[id]) || 0) > (Number(b.bf[id]) || 0) && has("BF", id)) { if (!b.bf[id]) got.n++; b.bf[id] = Number(a.bf[id]); }
        if (isObj(a.tips)) for (const k in a.tips) if (a.tips[k]) b.tips[k] = 1;
        for (const k of ["cups", "trips", "wat", "seen", "bfAll", "catAt"]) if ((Number(a[k]) || 0) > (Number(b[k]) || 0)) b[k] = Number(a[k]);
      }
    }
    // каникулы и история: дела, награды и серии — вместе; за то, чего здесь не было, — и ❤️, 💎, 🎫
    if (HOL) got.n += HOL.merge(dst, src, give);
    if (STO) got.n += STO.merge(dst, src, give);
    if (TRP) got.n += TRP.merge(dst, src, give);   // отпуск: чемоданы и поездка в пути
    if (GFT) GFT.merge(dst, src);
    if (SAN) SAN.merge(dst, src);
    if (AUC) AUC.merge(dst, src);
    if (isObj(src.chestN) && isObj(dst.chestN)) for (const k of ["s", "g", "d"]) if ((Number(src.chestN[k]) || 0) > (Number(dst.chestN[k]) || 0)) dst.chestN[k] = Number(src.chestN[k]);
    // «уже видела» и разовые отметки обновлений — чтобы не показывать их ещё раз
    for (const k of ["beautySeen", "beauty2Seen", "beauty3Seen", "heroSeen", "wrSeen", "mlSeen", "seen50", "seen100"]) if (src[k] && !dst[k]) dst[k] = src[k];
    if ((Number(src.gamesSeen) || 0) > (Number(dst.gamesSeen) || 0)) dst.gamesSeen = Number(src.gamesSeen);
    if (isObj(src.mig)) { if (!isObj(dst.mig)) dst.mig = {}; for (const k in src.mig) if (src.mig[k] && !dst.mig[k]) dst.mig[k] = src.mig[k]; }
    // подруги по ссылке: каждая — то, что за неё начислено (refGot: старые — +100 ❤️), и отметка, что её подарок забран (как в applyGift)
    const claimed = arr(dst, "claimed"), claim = (id) => { if (!claimed.includes(id)) { claimed.push(id); got.n++; } };
    const fk = (f) => (f.id != null ? "i" + f.id : "n" + f.name + "|" + f.at);
    const fr = arr(dst, "refFriends"), have = new Set(fr.filter(isObj).map(fk));
    for (const f of Array.isArray(src.refFriends) ? src.refFriends : []) {
      if (!isObj(f) || have.has(fk(f))) continue;
      have.add(fk(f)); fr.push(Object.assign({}, f)); got.n++; { const b = refGot(f); give(b.gl, b.h); }
      if (f.id != null) claim("r:" + f.id);
    }
    // покупки за звёзды. Одна покупка бывает записана по-разному: окном оплаты (без номера r) и кнопкой бота (с номером),
    // поэтому её «двойника» ищем, как applyGift: по номеру, иначе ту же покупку другого вида записи в пределах 30 минут
    // Записей хранится 100: если у нас их уже 100, то покупки старше самой старой из них могли просто выпасть из списка — их не трогаем
    const P = {gl525:{id:"gl525",stars:500,gl:525},start:{id:"start",stars:KIT.stars,gl:KIT.gl}}; for (const p of PACKS) P[p.id] = p;
    const pays = arr(dst, "pays");
    const oldest = pays.length >= 100 ? Math.min(...pays.map((y) => Number(isObj(y) && y.t) || 0)) : -Infinity;
    for (const x of Array.isArray(src.pays) ? src.pays : []) {
      if (!isObj(x) || !P[x.p] || (Number(x.t) || 0) <= oldest) continue;
      const t = Number(x.t) || 0, near = (y) => x.bg!==P[x.p].gl*2 && y.bg!==P[x.p].gl*2 && y.p === x.p && Math.abs((Number(y.t) || 0) - t) < 30 * MIN;
      const twin = x.r != null
        ? pays.find((y) => isObj(y) && y.r === x.r) || pays.find((y) => isObj(y) && y.r == null && near(y))
        : pays.find((y) => isObj(y) && (y.r == null ? y.p === x.p && (Number(y.t) || 0) === t : near(y)));
      const b = x.p === "start" ? { gl: 0, h: KIT.h } : bonusOf(P[x.p], BONUS.gl); if (x.p !== "start" && Number(x.bg) > 0 && x.bg <= P[x.p].gl) { b.gl = x.bg; if (Number(x.bh) > 0 && x.bh <= 1e5) b.h = x.bh; } if(x.bg===P[x.p].gl*2){
        b.gl=x.bg;
        if(x.bh===3*b.h||x.bh===30*P[x.p].gl)b.h=x.bh;
        if(x.bc===3*P[x.p].gl&&x.b&&!copiedFlower&&!twin?.b)flowerBonus(dst,x.bc);
      }
      if (!twin) { pays.push(Object.assign({}, x)); got.n++; give(P[x.p].gl + (x.b ? b.gl : 0), x.b ? b.h : 0); }
      else {
        if (x.r != null && twin.r == null) twin.r = x.r;   // как в applyGift: теперь эта запись — с номером покупки
        if (x.b && !twin.b) { twin.b = 1; twin.bg=x.bg;twin.bh=x.bh;twin.bc=x.bc;got.n++; give(b.gl, b.h); }   // покупка есть в обеих копиях, а подарок к ней пришёл в другой
      }
      if (x.r != null) claim("p:" + x.r);
    }
    if (got.n) { pays.sort((a, z) => (Number(a.t) || 0) - (Number(z.t) || 0)); dst.pays = pays.slice(-100); dst.claimed = [...new Set([...claimed.filter(x=>String(x).startsWith("a:winter26-")), ...claimed.slice(-500)])]; }
    return got;
  }
  // что сказать игроку после сверки (и сколько 💎 и ❤️ пришло вместе с покупками и подругами из другой копии)
  function mergeNote(got, base) {
    const c = [got.gl ? "+" + fmt(got.gl) + " 💎" : "", got.h ? "+" + fmt(got.h) + " ❤️" : ""].filter(Boolean).join(", ");
    return c ? `${base} (${c})` : base;
  }
  // Копия новее этой версии игры: вышло обновление, а у игрока ещё старые файлы (Телеграм держит их в кэше). Тогда ничего не
  // сохраняем и не отправляем до конца запуска — старый код мог бы испортить новое сохранение — и просим открыть игру заново
  function freeze() {
    frozen = true;
    clearTimeout(cloudTimer); clearTimeout(srvTimer);
    if (document.getElementById("frozen")) return;
    const d = document.createElement("div");
    d.id = "frozen"; d.className = "frozen";
    d.innerHTML = `<div class="frozen-card"><div class="frozen-ic">✨</div><div class="frozen-t">Вышло обновление</div>
      <div class="frozen-s">Закрой игру и открой снова —<br>прогресс сохранён</div>
      <button class="btn big" type="button">Открыть заново 💅</button>
      <div class="frozen-f">Старая версия игры ничего не сохраняет — так прогресс точно не испортится</div></div>`;
    // открыть заново с новым адресом: так телефон не возьмёт старые файлы из кэша (данные Телеграма в # остаются)
    d.querySelector("button").addEventListener("click", () => {
      try { const u = new URL(location.href); u.searchParams.set("upd", Date.now().toString(36)); location.replace(u.href); } catch (e) { location.reload(); }
    });
    document.body.appendChild(d);
  }
  // тосты по очереди, каждый — когда место свободно: у тоста одно место, иначе новый перебьёт тот, что ещё не прочитали
  // (например, «💈 Салон получил ★…» главы 2 или «Прогресс загружен ☁️»). ms не задано — держим по длине текста, чтобы успели дочитать
  function toastWhenFree(list, delay, ms) {
    const a = [].concat(list).filter(Boolean);
    if (!a.length) return;
    const dur = (t) => ms || Math.max(2600, Math.min(7000, String(t).length * 60));
    setTimeout(function next() {
      if (frozen) return;
      if (!$("toast").hidden) return setTimeout(next, 700);
      const t = a.shift();
      toast(t, dur(t));
      if (a.length) setTimeout(next, dur(t) + 500);
    }, delay || 0);
  }
  // Сохранение растёт в основном от селфи в «Доме» (в каждом — копия макияжа с рисунками кистью). Больше SAVE_CAP его не берут
  // ни облако Телеграма, ни бот — прогресс остался бы только в телефоне. Предупреждаем заранее: за запуск — раз на каждый порог
  // (\u00A0 — неразрывный пробел: значок не отрывается от названия вкладки при переносе строки)
  function sizeCheck(n) {
    const lvl = n > SAVE_CAP ? 2 : n > SAVE_WARN ? 1 : 0;
    if (lvl <= sizeWarned) return;
    sizeWarned = lvl;
    toastWhenFree(lvl === 2 ? "⚠️ Сохранение не влезает в облако — копия там не обновляется. Удали лишние селфи («🏠\u00A0Дом» →\u00A0«📔\u00A0Альбом») или рисунки кистью в\u00A0«💄\u00A0Макияже»"
      : "💾 Сохранение почти заполнено. Удали лишние селфи («🏠\u00A0Дом» →\u00A0«📔\u00A0Альбом») или рисунки кистью в\u00A0«💄\u00A0Макияже» — иначе облако перестанет хранить копию");
  }
  // пришла копия из облака или от бота (уже через normalize): если она лучше нашей (другой телефон, переустановка, сбой) — играем с неё.
  // Купленное из проигравшей копии не теряется (mergeOwned): и когда берём чужую копию, и когда оставляем свою
  function consider(st) {
    if (frozen) return;
    if (cmpSaves(st, S) > 0) { adopt(JSON.parse(JSON.stringify(st)), "", true); return; }
    const got = mergeOwned(S, st);
    if (!got.n) return;
    save(); redraw();   // номер сохранения растёт — дополненная копия уйдёт и в облако, и боту
    toast(mergeNote(got, "☁️ Перенесли купленное из другой копии игры"), 4000);
  }
  // merge — добрать купленное из нашей прежней копии (кроме восстановления автором: оно — точка отсчёта)
  function adopt(st, msg, merge) {
    const got = merge ? mergeOwned(st, S) : { n: 0 };
    if (got.n) { st.rev = Math.max(Number(st.rev) || 0, Number(S.rev) || 0) + 1; st.savedAt = Date.now(); }   // дополненная копия новее обеих
    S = st; lastJson = body(); writeLocal();
    closeModal(); tab = "main"; announced.clear();
    jobIds().filter((id) => !jobLeft(id)).forEach((id) => announced.add(id));
    drawScene(true); drawZhora(); redraw();
    toast(msg || (got.n ? mergeNote(got, "☁️ Прогресс загружен — купленное из обеих копий у тебя") : "Прогресс загружен ☁️"), got.n ? 4000 : 0);
    syncSoon(true);   // облако или бот могли хранить копию хуже — обновить
    if (synced && !loginInfo().claimed) setTimeout(() => { if ($("modal").hidden) dailyModal(); }, 1200);
  }

  // ---------------- копия сохранения у бота ----------------
  // Третья копия — на сервере бота. Выручит, если пропали и телефон, и облако Телеграма (или облака нет вовсе).
  // Не дошло (в России Cloudflare бывает медленным) — не страшно: есть телефон и облако.
  // Бот не даст старой копии затереть лучшую: в ответ пришлёт свою, игра сравнит и решит сама.
  let srvSv = "", srvHas = null, srvBusy = false, srvAt = 0, srvTimer = 0;
  const srvOn = () => LIVE && TG && TG.initData;
  async function srvCall(path, obj) {
    const ctl = window.AbortController ? new AbortController() : null;
    const tm = setTimeout(() => { if (ctl) ctl.abort(); }, 12000);
    try {
      const r = await fetch(BOT_API + path, { method: "POST", body: JSON.stringify(Object.assign({ d: TG.initData }, obj)), signal: ctl ? ctl.signal : undefined });
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } finally { clearTimeout(tm); }
  }
  // ответ бота с его копией: восстановление по просьбе автора (/restore) или просто копия лучше нашей
  function srvGot(x) {
    if (!x || !x.sv) return;
    srvSv = x.sv;
    const d = x.s ? parseSave(x.s) : null;
    if (!d) return;
    if (newerSave(d)) { freeze(); return; }   // у бота копия от более новой версии игры — не трогаем её
    srvHas = normalize(d);
    if (x.f && S.restored !== x.sv) {
      const st = normalize(d); st.restored = x.sv; st.restoreN = Number(x.rn) || (Number(S.restoreN) || 0) + 1;
      srvHas = null;   // боту нужно ответить «забрала» (сохранением с b = sv), иначе он будет ждать
      adopt(st, "Прогресс восстановлен ✨");
      return;
    }
    consider(srvHas);
  }
  async function srvLoad() {
    if (!srvOn()) return;
    try { srvGot(await srvCall("/load", {})); } catch (e) { console.warn("srv load", e); }
  }
  // v — формат сохранения этой версии игры: бот не возьмёт копию от старой версии поверх копии новой (там нет v)
  const srvMsg = () => ({ b: srvSv, r: S.rev, t: S.savedAt, p: progOf(S), s: JSON.stringify(S), v: SCHEMA, z: -new Date().getTimezoneOffset() });   // z — часовой пояс в минутах: бот не напоминает ночью
  async function srvPush() {
    clearTimeout(srvTimer);
    if (frozen || !srvOn() || srvBusy || (srvHas && cmpSaves(S, srvHas) <= 0)) return;
    const msg = srvMsg();
    if (msg.s.length > SAVE_CAP) return;   // больше SAVE_CAP бот не берёт — мегабайт впустую не гоняем (о размере предупредил sizeCheck)
    srvBusy = true; srvAt = Date.now();
    try {
      const x = await srvCall("/save", msg);
      if (x && x.ok) { srvSv = x.sv; srvHas = normalize(JSON.parse(msg.s)); }
      else if (x && x.sv) { srvGot(x); srvTimer = setTimeout(srvPush, 3000); }   // у бота другая копия: сравнили, теперь шлём ещё раз
    } catch (e) { console.warn("srv save", e); }
    srvBusy = false;
  }
  // игру сворачивают: отправить без ожидания ответа
  function srvBeacon() {
    if (frozen || !srvOn() || (srvHas && cmpSaves(S, srvHas) <= 0)) return;
    const b = JSON.stringify(Object.assign({ d: TG.initData }, srvMsg()));
    // sendBeacon и keepalive больше ~64 КБ не берут (молча) — большое сохранение уходит обычным запросом;
    // пока играют, такое сохранение и так шлём чаще (syncSoon)
    if (b.length > BEACON_MAX || new TextEncoder().encode(b).length > BEACON_MAX) { srvPush(); return; }
    try { if (navigator.sendBeacon && navigator.sendBeacon(BOT_API + "/save", b)) return; } catch (e) { }
    try { fetch(BOT_API + "/save", { method: "POST", body: b, keepalive: true }).catch(() => { }); } catch (e) { }
  }

  // ---------------- когда отправлять копии ----------------
  // Облако — через 3 с после изменения (блёстки и покупки — через полсекунды). Бот — не чаще раза в минуту
  // (если поменялись блёстки или прогресс) или раз в 5 минут, и обязательно, когда игру сворачивают.
  let synced = false;   // первая сверка копий при запуске закончилась
  const SRV_KEY = (st) => [st.glitter, ...progOf(st)].join(",");
  function syncSoon(urgent) {
    if (frozen) return;
    if (cloudReady) {
      const hot = urgent || !cloudHas || cloudHas.glitter !== S.glitter || progOf(cloudHas).join() !== progOf(S).join();
      clearTimeout(cloudTimer); cloudTimer = setTimeout(cloudPush, hot ? 500 : 3000);
    }
    if (srvOn() && synced && !srvBusy) {
      const hot = urgent || !srvHas || SRV_KEY(srvHas) !== SRV_KEY(S);
      const big = lastJson.length > BEACON_MAX;   // такую копию на закрытии игры не отправить — шлём раз в 2 минуты, а не в 5
      const wait = Math.max(hot ? 2000 : 0, (hot ? 60000 : big ? 120000 : 300000) - (Date.now() - srvAt));
      clearTimeout(srvTimer); srvTimer = setTimeout(srvPush, wait);
    }
  }
  function syncNow() { if (cloudReady) cloudPush(); if (synced) srvPush(); }   // после покупки — сразу
  function flushAll() { if (cloudReady) cloudPush(); if (synced) srvBeacon(); }
  // при запуске: сверить облако и копию бота (ждём не дольше 6 с, остальное доедет позже)
  function syncStart() {
    const all = Promise.all([cloudSync(), srvLoad()]);
    return Promise.race([all, new Promise((ok) => setTimeout(ok, 6000))]).then(() => {
      synced = true;
      all.then(() => syncSoon());
    });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { flushAll(); hit(false); }
    else if (cloudOn() && !cloudReady) cloudSync();   // вернулись в игру — ещё раз попробовать облако
  });
  window.addEventListener("pagehide", flushAll);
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
  // ---------------- гардероб: сундуки, вещи, образы ----------------
  const DRESSY = ["polka", "dress", "sundress", "offshoulder", "sequin"];   // наряды-платья: под ними штанов нет
  function bestTop(st) {   // если к платью надели штаны — переодеть в лучший верх из старого гардероба
    for (const id of ["leather", "blazer", "sweater", "hoodie"]) { const o = OUTFITS.find((x) => x.id === id); if (o.price ? st.ownedOutfits.includes(id) : wowOf(st) >= o.wow) return id; }
    return "hoodie_dirty";
  }
  const HALF = { top: "bottom", bottom: "top" };
  // надеть вещь (on=true — только надеть, иначе надеть/снять). Возвращает true, если теперь надета.
  function applyWear(st, id, on) { if(id==="ynt204")return false;
    const it = KI && KI.byId(id); if (!it || !hasItem(st, id)) return false;
    const W = st.wear;
    if (W[it.slot] === id && !on) {
      delete W[it.slot];
      if (it.slot === "dress") for (const s in HALF) { const own = !W[s] && sepBack(st, s); if (own) W[s] = own; }   // сняла образ — вернулось то, что было до него
      if (it.slot === "top" && W.coat && isLook(W.dress)) delete W.coat;   // под курткой снова открылся верх образа, а поверх образа её не носят
      return false;
    }
    sepKeep(st);
    if(it.maison&&it.parts){if(st.items.includes(id))Maison.equip(st,it);else rentEquip(st,it);if(st===S)drawScene(true);return true}
    if(it.royal){
      st.wear=Object.assign({dress:id},...["wings","pet"].filter(k=>st.wear[k]).map(k=>({[k]:st.wear[k]}))); st.pick.bHair=it.coif; st.pick.acc={}; st.pick.hairColor="#FF8CC4";
      st.scene=it.bg;
      if(!st.ownedScenes.includes(it.bg))st.ownedScenes.push(it.bg);
      if(!st.ownedBeauty.includes("bHair:"+it.coif))st.ownedBeauty.push("bHair:"+it.coif);
      if(st===S)drawScene(true);
      return true;
    }
    W[it.slot] = id;
    // образ из «✨ Сияния» снимает ещё и то, что нарисовано на его картинке (covers: верхняя одежда, обувь, чулки, сумка)
    if (it.slot === "dress") { delete W.top; delete W.bottom; if (isLook(id)) delete W.coat; for (const s of it.covers || []) if (s !== "dress") { delete W[s]; if (s === "head" || s === "ears" || s === "neck") delete st.pick.acc[s]; } }
    // 24.12: обувь, сумка, корона, украшения и вещь в руке меняются прямо на образе: такая же вещь, нарисованная на нём, прячется
    // при рисовании (klava.js, glow.js, maison.js). Одежду поверх образа не надевают: платье и цельный образ снимаются целиком,
    // а у раздельного (верх и низ — две вещи, halves.js) меняется только своя половина
    const other = HALF[it.slot];
    if (other && W.dress && (W[other] || !halfStays(W.dress, other))) {
      delete W.dress;
      if (!W[other]) { const own = sepBack(st, other, true); if (own) W[other] = own; }   // вторая половина — своя, а не джинсы новой Клавы
    }
    if (it.slot === "coat" && !W.top && isLook(W.dress)) {   // куртка встаёт на место верха образа: под ней — свой верх
      const own = sepBack(st, "top", true);
      if (!own || W.bottom || !halfStays(W.dress, "bottom")) delete W.dress;
      for (const s in HALF) if (!W[s] && !(s === "bottom" && W.dress)) { const o = sepBack(st, s, true); if (o) W[s] = o; }
    }
    if (it.slot === "bottom" && !W.top && DRESSY.includes(st.pick.outfit)) st.pick.outfit = bestTop(st);
    if (it.slot === "head" || it.slot === "ears" || it.slot === "neck") delete st.pick.acc[it.slot];
    return true;
  }
  // образ целиком (а не просто платье): верхняя одежда на нём уже есть или не нужна
  function isLook(id) { const d = id && KI.byId(id); return !!d && (d.sec === "look" || d.sec === "legend" || (d.covers || []).includes("coat")); }
  // может ли от образа остаться только верх или только низ
  function halfStays(id, slot) { const G = window.KlavaGlow, d = id && KI && KI.byId(id); return !!(d && G && G.canHalf && G.canHalf(d, slot)); }
  // вместе с образом живёт только одна своя половина и только у раздельного; остальное — ошибка в сохранении
  function fixHalves(W) {
    if (!W.dress) return;
    const keep = W.top && !W.bottom && halfStays(W.dress, "bottom") ? "top" : W.bottom && !W.top && halfStays(W.dress, "top") ? "bottom" : "";
    for (const s of ["top", "bottom"]) if (s !== keep) delete W[s];
  }
  // st.sep — последние отдельные верх и низ. any: своих прежних нет — взять лучшую из купленных
  function sepKeep(st) { for (const s in HALF) if (st.wear[s]) { if (!st.sep || typeof st.sep !== "object") st.sep = {}; st.sep[s] = st.wear[s]; } }
  function sepBack(st, slot, any) {
    const fit = (id) => { const r = typeof id === "string" && id !== "ynt204" && st.items.includes(id) ? KI.byId(id) : null; return r && r.slot === slot ? r : null; };
    const was = st.sep && st.sep[slot];
    if (fit(was)) return was;
    if (!any) return "";
    const rank = (r) => (r.t === "y" ? 10 + (r.tier || 0) : { s: 1, g: 2, d: 3 }[r.t] || 0);
    let best = "", top = -1;
    for (const id of st.items) { const r = fit(id); if (r && rank(r) >= top) { best = id; top = rank(r); } }
    return best;
  }
  function wearItem(id, on) { const r = applyWear(S, id, on); save(); drawKlava(); return r; }
  function applyLook(st, L) { st.wear = {}; for (const id of L.items) applyWear(st, id, true); }
  function lookWear(lid) {   // как сидит образ (для картинки), даже если он ещё не куплен
    const L = KI.LOOKS.find((x) => x.id === lid), T = { items: L.items, wear: {}, pick: JSON.parse(JSON.stringify(S.pick)), ownedOutfits: S.ownedOutfits, lv: S.lv };
    applyLook(T, L); return wearOf(T.wear);
  }
  function openChest(t, by) {   // by "t" — золотой сундук за билет 🎫 (касса)
    const T = KI.TIER[t], left = KI.CHESTS[t].filter((id) => !S.items.includes(id));
    if (!left.length) return null;
    if (by === "t") { if (t !== "g" || !(S.tickets > 0)) return null; S.tickets--; }
    else if (T.cur === "likes" ? !spendLikes(T.price) : !spend(T.price)) return null;
    const id = left[Math.floor(Math.random() * left.length)];
    S.items.push(id); S.chestN[t] = (S.chestN[t] || 0) + 1;
    save(); syncNow();   // потратили валюту — сохраняем сразу во все копии
    return id;
  }
  function buyLook(lid) {
    const L = KI.LOOKS.find((x) => x.id === lid); if (!L) return;
    if (S.looks.includes(lid)) return wearLook(lid);
    const T = copyS(), lk = L.cur === "likes"; T.items = T.items.concat(L.items); applyLook(T, L);
    previewBuy({ title: "ОБРАЗ «" + L.name.toUpperCase() + "»", cls: "full", cur: lk ? "likes" : undefined, before: optsOf(S, { full: true }), after: optsOf(T, { full: true, mood: "happy" }), cost: L.price,
      lines: [L.items.map((id) => KI.byId(id).name).join(" · "), "Навсегда в гардеробе: вещи можно носить и по отдельности"],
      run: () => {
        if (S.looks.includes(lid) || !(lk ? spendLikes(L.price) : spend(L.price))) return;
        S.looks.push(lid); for (const id of L.items) if (!S.items.includes(id)) S.items.push(id);
        applyLook(S, L); setMood("sparkle", 2000); confetti(); haptic("success"); toast(`Образ «${L.name}» — твой навсегда`);
        save(); syncNow(); redraw(); if (WR) WR.refresh();
      } });
  }
  function wearLook(lid) { const L = KI.LOOKS.find((x) => x.id === lid); if (!L || !S.looks.includes(lid)) return; applyLook(S, L); save(); drawKlava(); if (WR) WR.refresh(); }
  function undress() { S.wear = {}; save(); drawKlava(); }

  // ---------------- прокат: образ на сутки (с 24.12) ----------------
  // Полный образ «Сияния 20» можно взять на сутки за RENT_GL 💎, пока до ★20 далеко. S.rent = { id, until, was }.
  // В S.items он НЕ попадает: там только купленное навсегда, по нему сверяются копии сохранения (progOf, mergeOwned).
  // was — что было надето до него: сутки кончатся — Клава снова в своём
  function rentNow(st) { return Date.now() + (TEST ? Number(st && st.timeShift) || 0 : 0); }   // clock() при загрузке сохранения ещё нельзя
  function rentOn(st) {   // действует ли сейчас; часы на телефоне перевели назад — дольше суток всё равно не продлится
    const R = st && st.rent; if (!isObj(R) || typeof R.id !== "string") return null;
    const left = (Number(R.until) || 0) - rentNow(st);
    return left > 0 && left <= RENT_MS + HOUR ? R : null;
  }
  function rentIds(id) { const r = KI && KI.byId(id); return r && r.maison && r.parts ? [id].concat(r.parts) : [id]; }   // образ и его обувь, сумка, украшения
  function hasItem(st, id) { if (st.items.includes(id)) return true; const R = rentOn(st); return !!R && rentIds(R.id).includes(id); }
  function rentEquip(st, it) {   // образ с обувью и сумкой: на Клаву — всё, в купленное — ничего
    const T = { items: st.items.slice(), wear: st.wear, pick: JSON.parse(JSON.stringify(st.pick)), ownedScenes: [], ownedBeauty: [] };
    Maison.equip(T, it); st.wear = T.wear; delete st.pick.acc.neck;
  }
  // снять взятое и вернуть то, что было до него; true — что-то из взятого и правда было надето.
  // За сутки могла переодеться в своё: тогда прежнее возвращается только на места, где стояли взятые вещи, — не поверх её платья
  function rentStrip(st, R) {
    if (!isObj(R) || !isObj(st.wear)) return false;
    const ids = rentIds(R.id), W = st.wear, was = isObj(R.was) ? R.was : {}, gone = [];
    for (const k in W) if (ids.includes(W[k]) && !st.items.includes(W[k])) { delete W[k]; gone.push(k); }
    if (!gone.length) return false;
    const full = gone.includes("dress"), half = full && !!(W.top || W.bottom || W.coat);   // half — вместо верха или низа взятого образа было своё
    for (const k in was) if (!W[k] && st.items.includes(was[k]) && (full || gone.includes(k)) && !(half && k === "dress")) W[k] = was[k];
    if (half && KI) for (const s in HALF) if (!W[s]) { const own = sepBack(st, s, true); if (own) W[s] = own; }
    fixHalves(W);
    return true;
  }
  function rentEnd(st) { const R = st.rent; delete st.rent; return rentStrip(st, R); }
  const rentMine = () => Object.fromEntries(Object.entries(S.wear).filter(([, x]) => S.items.includes(x)));   // своё из надетого
  const rentWorn = () => { const R = rentOn(S); return !!R && S.wear.dress === R.id; };
  const rentLeft = () => { const R = rentOn(S); return R ? waitText(R.until - clock()) : ""; };
  // можно взять: полный образ «Сияния 20», пока сам уровень закрыт. Легенды (своя корона, причёска и фон) и подарок за ★20 — нет.
  // На младших уровнях образ навсегда стоит 15–45 💎 — прокат там не предлагаем
  function rentable(r) {
    return !!r && r.tier === 4 && r.sec === "look" && r.slot === "dress" && !r.royal && !r.hidden && r.id !== "ym20look25" && Maison.available(r)
      && glowTier(S.stars) < r.tier && !S.items.includes(r.id) && (rentOn(S) || {}).id !== r.id;
  }
  function rentModal(id) {
    const r = KI && KI.byId(id); if (!rentable(r) || frozen) return;
    const T = copyS(), cur = rentOn(S), was = cur && KI.byId(cur.id), have = S.glitter, enough = have >= RENT_GL;
    T.items.push(id); applyWear(T, id, true);
    modal(`<div class="pv"><div class="pv-t">👗 ОБРАЗ НА ДЕНЬ</div>
      <div class="pv-k"><div class="pv-c"><div class="pv-l">Сейчас</div>${A.klavaSVG(optsOf(S, { full: true }))}</div><div class="pv-a">→</div>
        <div class="pv-c after"><div class="pv-l">На 24 часа</div>${A.klavaSVG(optsOf(T, { full: true, mood: "happy" }))}</div></div>
      <ul class="pv-list"><li><b>«${r.name}»</b> — твой на 24 часа, в топе Клаву тоже увидят в нём</li>
        <li>Потом она снова наденет своё</li>${was ? `<li>«${was.name}» закончится раньше: на день — только один образ</li>` : ""}
        <li>Навсегда — с ★20 за ${fmt(r.price)} 💎</li></ul>
      <div class="pv-price">Цена: <b>${fmt(RENT_GL)} 💎</b> <span>(${rub(RENT_GL)})</span><br>
        ${enough ? `У тебя ${fmt(have)} 💎 → останется <b>${fmt(have - RENT_GL)} 💎</b>` : `У тебя ${fmt(have)} 💎 — не хватает <b>${fmt(RENT_GL - have)} 💎</b>`}</div>
      ${S.tickets > 0 ? `<button class="btn big pulse" data-act="rentTk" data-v="${id}">Надеть на день за 1 🎫</button>` : ""}
      ${enough ? `<button class="btn big ${S.tickets > 0 ? "dark" : "gl"}" data-act="rentGl" data-v="${id}">Надеть на день за ${RENT_GL} 💎</button>`
        : S.tickets > 0 ? "" : `<button class="btn big gl" data-act="needGl" data-v="${RENT_GL - have}">Пополнить алмазы</button>`}
      <button class="btn link" data-act="close">Не сейчас</button></div>`, "full");
  }
  function rentTake(id, by) {   // by "t" — за билет 🎫
    const r = KI && KI.byId(id); if (frozen || !rentable(r)) return;
    if (by === "t") { if (!(S.tickets > 0)) return; S.tickets--; } else if (!spend(RENT_GL)) return;
    const cur = rentOn(S), was = cur && isObj(cur.was) && rentWorn() ? cur.was : rentMine();   // берёт второй подряд — вернётся то, что было до первого
    S.wear = rentMine();
    S.rent = { id, until: clock() + RENT_MS, was };
    applyWear(S, id, true);
    save(); syncNow();   // в телефон, облако и боту — сразу
    if (window.KlavaGlowShop && KlavaGlowShop.done) KlavaGlowShop.done();   // примерка в «Сиянии» кончилась — Клава и правда в нём
    closeModal(); confetti(); haptic("success"); SND.sfx("tada"); setMood("sparkle", 2000); zhora("Кр-р-расота!");
    toast(`«${r.name}» — твой на 24 часа 💖`); redraw();
  }
  function rentWear(on) {   // взятое: надеть снова или снять (срок идёт)
    const R = rentOn(S); if (!R) return;
    if (on) { R.was = rentMine(); applyWear(S, R.id, true); } else rentStrip(S, R);
    SND.sfx(on ? "pop" : "flip", { vol: 0.5 }); haptic("light"); save(); redraw();
  }
  function rentCard() {   // «Гардероб»: взятый образ и сколько ему осталось
    const R = rentOn(S), r = R && KI && KI.byId(R.id); if (!r || S.items.includes(r.id)) return "";   // за это время купила навсегда
    const on = rentWorn();
    return `<div class="card rent"><div class="row"><div class="rent-i">⏳</div><div class="pn"><b>«${r.name}» на день</b><div class="sub">Ещё <span id="rentLeft">${rentLeft()}</span></div></div>
      <button class="btn mini ${on ? "" : "ready"}" data-act="rentWear" data-v="${on ? "" : 1}">${on ? "Снять" : "Надеть"}</button></div></div>`;
  }
  function rentTick() {   // раз в полсекунды: таймер на карточке; сутки кончились — вернуть своё
    if (!S.rent || frozen) return;
    if (rentOn(S)) { const el = $("rentLeft"); if (el) el.textContent = rentLeft(); return; }
    if (inGame()) return;
    const off = rentEnd(S); save(); redraw();
    if (off) toastWhenFree("⏳ Сутки прошли — Клава снова в своём. Новый образ на день — в «Сиянии»");
  }
  // старый гардероб: без вещей из сундуков, которые закрыли бы примеряемое
  function wearWithout(slots) { const w = Object.assign({}, S.wear); for (const k of slots) delete w[k]; return wearOf(w); }

  // ---------------- «Мои образы» ----------------
  // Игрок сохраняет то, что сейчас на Клаве: одежду и её цвет, вещи из сундуков, аксессуары, причёску и цвет волос, нос, очки,
  // макияж и бьюти-процедуры. Потом надевает образ в одно касание — и всё становится как было. Фон и Жора в образ не входят.
  // Уровни, ★ и покупки образ не трогает: надеть можно только то, что у игрока есть (fitLook).
  const ML_ACC = ["head", "ears", "neck"];
  let mlFresh = "";   // только что сохранённый образ — его плитка мигнёт
  // что сейчас на Клаве — в том виде, в каком образ лежит в сохранении (что как у новой Клавы — не пишем, чтобы было короче)
  function curLook(st) {
    st = st || S;
    const D = fresh().pick, p = {};
    for (const k in D) {
      if (k === "outfitColor") continue;
      if (k === "acc") {
        const a = {};
        for (const s of ML_ACC) if (st.pick.acc && st.pick.acc[s]) a[s] = st.pick.acc[s];
        if (Object.keys(a).length) p.acc = a;
        continue;
      }
      const v = st.pick[k];
      if (v !== undefined && v !== D[k]) p[k] = v;
    }
    const oc = st.pick.outfitColor && st.pick.outfitColor[st.pick.outfit];
    if (oc) p.oc = oc;
    return { p, m: mlPack(JSON.parse(JSON.stringify(st.makeup || {}))), w: Object.assign({}, st.wear || {}) };
  }
  // для сравнения образов: ключи по алфавиту; в макияже и вещах пустое ("", [], {}, null, false) — всё равно что ничего
  function canon(v, drop) {
    if (Array.isArray(v)) return v.map((x) => canon(x, drop));
    if (!v || typeof v !== "object") return v;
    const o = {};
    for (const k of Object.keys(v).sort()) {
      const x = canon(v[k], drop);
      if (drop && (x === "" || x === null || x === undefined || x === false || (typeof x === "object" && !Object.keys(x).length))) continue;
      o[k] = x;
    }
    return o;
  }
  const mlSig = (L) => JSON.stringify([canon(L.p || {}, false), canon(L.m || {}, true), canon(L.w || {}, true)]);
  // образ → какой станет Клава сейчас. Всё из образа было на Клаве, когда его сохраняли, а уровни и покупки только растут,
  // поэтому уровни не проверяем (иначе лишнее «недоступно» из-за старых сохранений): только что такое есть в игре
  // и что купленное (цвета, наряды, аксессуары и бьюти за 💎/❤️, вещи из сундуков) — своё. Чего нет — остаётся как сейчас;
  // miss — сколько такого нашлось
  function fitLook(L, st) {
    const P = L.p || {}, D = fresh().pick, pick = JSON.parse(JSON.stringify(st.pick));
    let miss = 0;
    const val = (k) => (Object.prototype.hasOwnProperty.call(P, k) ? P[k] : D[k]);
    const put = (k, ok) => { const v = val(k); if (ok(v)) pick[k] = v; else if (v !== pick[k]) miss++; };
    put("hairStyle", (v) => HAIR_STYLES.some((x) => x.id === v));
    if (!window.KlavaGlow?.isDye?.(pick.hairColor) && !window.KlavaGlow?.isDye?.(val("hairColor"))) put("hairColor", (v) => v === D.hairColor || HAIR_COLORS.some((c) => c.c === v && (!c.price || st.ownedColors.includes(c.id))));
    put("nose", (v) => NOSES.some((x) => x.id === v));
    put("glasses", (v) => GLASSES.some((x) => x.id === v));
    put("glassesColor", (v) => FRAME_COLORS.includes(v));
    put("gap", (v) => typeof v === "boolean");
    put("outfit", (v) => OUTFITS.some((o) => o.id === v && (!o.price || st.ownedOutfits.includes(v))));
    if (pick.outfit === val("outfit")) {   // цвет наряда — как в образе; в образе нет цвета — родной цвет наряда
      const o = OUTFITS.find((x) => x.id === pick.outfit);
      pick.outfitColor = Object.assign({}, pick.outfitColor);
      if (!P.oc) delete pick.outfitColor[pick.outfit];
      else if (o && o.colors && (CLOTH_COLORS.includes(P.oc) || P.oc === o.def)) pick.outfitColor[o.id] = P.oc;
      else miss++;
    }
    const A0 = P.acc && typeof P.acc === "object" ? P.acc : {};
    pick.acc = Object.assign({}, pick.acc);
    for (const s of ML_ACC) {
      const kind = A0[s];
      if (!kind) { delete pick.acc[s]; continue; }
      const a = ACCESSORIES.find((x) => x.slot === s && x.kind === kind);
      if (a && (a.course ? st.course : !a.price || st.ownedAcc.includes(accKey(a)))) pick.acc[s] = kind;
      else miss++;
    }
    for (const a in BEAUTY) {   // бьюти: бесплатное или купленное (раздел может быть ещё закрыт — купленное всё равно своё)
      const B = BEAUTY[a];
      put(B.key, (v) => B.list.some((x) => x.id === v && (!x.price || st.ownedBeauty.includes(a + ":" + x.id))));
    }
    const wear = {}, W = L.w || {};
    for (const s of Object.keys(W)) {
      const id = W[s], it = KI && KI.byId(id);
      if (typeof id === "string" && hasItem(st, id) && (!KI || (it && it.slot === s))) wear[s] = id; else miss++;
    }
    fixHalves(wear);   // обувь, сумка, корона… живут вместе с образом, верх или низ — только с раздельным
    const makeup = L.m && typeof L.m === "object" && !Array.isArray(L.m) ? mlOpen(JSON.parse(JSON.stringify(L.m))) : {};
    return { pick, makeup, wear, miss };
  }
  // Клава в образе — для картинки: уровни, ★ и кепка режиссёра — свои, остальное — из образа
  function mlPic(L, extra) {
    try {
      const r = fitLook(L, S), st = { pick: r.pick, lv: S.lv, stars: S.stars, course: S.course, makeup: r.makeup, wear: r.wear };
      return A.klavaSVG(optsOf(st, Object.assign({ full: true, mood: "normal" }, extra || {})));
    } catch (e) { console.warn("my look", e); return ""; }
  }
  // Картинка Клавы в полный рост — около 70 КБ разметки, а образов до 30: в сетке рисуем только те, что видно на экране
  // (и чуть ниже), а готовые картинки помним, пока игра открыта — иначе на слабом телефоне вкладка открывалась бы долго
  function mlThumb(L) {
    const r = fitLook(L, S), k = mlSig(curLook({ pick: r.pick, makeup: r.makeup, wear: r.wear })) + JSON.stringify([S.lv, S.stars, !!S.course]);
    let svg = mlCache.get(k);
    if (svg === undefined) {
      svg = mlPic(L);
      if (mlCache.size >= 40) mlCache.delete(mlCache.keys().next().value);
      mlCache.set(k, svg);
    }
    return svg;
  }
  function mlFill(el) { const L = mlFind(el.dataset.ml); el.removeAttribute("data-ml"); if (L) el.innerHTML = mlThumb(L); }
  function mlLazy() {
    if (mlIO) { mlIO.disconnect(); mlIO = null; }
    const els = document.querySelectorAll("#panel .ml-k[data-ml]");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) { els.forEach(mlFill); return; }
    mlIO = new IntersectionObserver((ents, obs) => {
      for (const e of ents) if (e.isIntersecting) { obs.unobserve(e.target); mlFill(e.target); }
    }, { rootMargin: "300px 0px" });
    els.forEach((el) => mlIO.observe(el));
  }
  const mlFind = (id) => S.myLooks.find((x) => x.id === id);
  const mlDate = (t) => { try { return t ? new Date(t).toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) : ""; } catch (e) { return ""; } };
  function mlNext() {   // «Образ 1», «Образ 2»… — следующий номер после самого большого
    let n = S.myLooks.length;
    for (const L of S.myLooks) { const m = /^Образ (\d{1,4})$/.exec(L.n); if (m) n = Math.max(n, +m[1]); }
    return "Образ " + (n + 1);
  }
  // сохранить то, что сейчас на Клаве (кнопка во вкладке «Мои образы» и в «Моих вещах» гардероба — where "wr")
  function saveMyLook(where) {
    const cur = curLook(), sig = mlSig(cur), same = S.myLooks.find((L) => mlSig(L) === sig);
    if (same) { toast(`Этот образ уже сохранён — «${same.n}» ✓`); haptic("light"); return null; }
    if (S.myLooks.length >= ML_MAX) { toast(`Уже ${ML_MAX} образов — удали какой-нибудь, чтобы сохранить новый`); haptic("error"); return null; }
    const L = Object.assign({ id: "l" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: mlNext(), t: Date.now() }, cur);
    const len = JSON.stringify(L).length;
    if (JSON.stringify(S.myLooks).length + len > ML_SIZE || body().length + len > SAVE_CAP * 0.9) {
      toast("Не хватает места — удали какой-нибудь образ. Больше всего места занимают рисунки кистью"); haptic("error"); return null;
    }
    S.myLooks.push(L); mlFresh = L.id;
    save();
    SND.sfx("magic", { vol: 0.6 }); haptic("success"); confetti(24); setMood("sparkle", 1500);
    toast(where === "wr" ? `💾 Сохранено: «${L.n}». Все образы — в «Гардеробе» → «Мои образы»` : where === "tab" ? `💾 «${L.n}» — в «Моих образах»` : `💾 Сохранено: «${L.n}»`);
    if (tab === "wardrobe") drawPanel();
    return L;
  }
  function wearMyLook(id) {
    const L = mlFind(id); if (!L) { closeModal(); return; }
    const r = fitLook(L, S);
    S.pick = r.pick; S.makeup = r.makeup; S.wear = r.wear;
    closeModal();
    setMood("sparkle", 2000); SND.sfx("magic"); haptic("success"); confetti(30);
    toast(r.miss ? `👗 «${L.n}» на Клаве. Кое-что из образа сейчас недоступно — оставили как было` : `👗 «${L.n}» — теперь на Клаве`);
    redraw();
  }
  // ---------------- ★50: «Перевоплощение» (KlavaShow в eternity.js) ----------------
  // S.show — id образов из «Моих образов», S.showFx — какой переход. Бот отдаёт эти образы тем, кто открыл игрока в топе (/look → sh)
  const shList = () => (S.show || []).map(mlFind).filter(Boolean).slice(0, SHW ? SHW.max(S.stars) : 0);
  // у образов «30+», «40+», «50+» свой фон: если он куплен, в показе стоит он, иначе — нынешний фон
  function shScene(dress) { const m = /^y([edt])(\d{3})$/.exec(dress || ""), id = m ? { e: "em", d: "ed", t: "et" }[m[1]] + m[2] : ""; return id && (S.ownedScenes || []).includes(id) && KS.LIST.some((x) => x.id === id) ? id : S.scene; }
  function shState(L) { const q = fitLook(L, S); return { pick: q.pick, lv: S.lv, stars: S.stars, course: S.course, makeup: q.makeup, wear: q.wear, scene: shScene(q.wear.dress) }; }
  function shMain(st) {   // кадр для главного экрана: те же места и размеры, что у настоящей сцены
    const o = optsOf(st, { full: true, mood: "happy", live: true }), v = wideView(o); if (v) o.view = v;
    return `<div class="scene">${KS.svg(st.scene)}</div><div class="klava emp">${A.klavaSVG(o).replace("<svg ", '<svg preserveAspectRatio="xMidYMax meet" ')}</div>`;
  }
  const shTop = (st) => `${KS.svg(st.scene)}<div class="tl-kl">${A.klavaSVG(optsOf(st, { mood: "normal", live: true, full: lookFull }))}</div>`;
  let shRun = null, shTopRun = null;
  function shPlay() {
    if (!SHW || !SHW.can(S.stars)) { act("shDemo"); return; }
    let L = shList(); if (L.length > 1 && mlSig(L[0]) === mlSig(curLook())) L = L.slice(1).concat(L[0]);   // начинаем не с того, что уже на Клаве
    if (L.length < 2) { toast("Отметь ✨ хотя бы два образа, и Клава начнёт перевоплощаться"); act("shSetup"); return; }
    if (shRun) { shRun.stop(); return; }
    closeModal(); if (tab !== "main") goTab("main");
    const host = document.querySelector(".stage"), app = $("app"); app.classList.add("sh-on"); haptic("light");
    shRun = SHW.play(host, L.map((x) => () => shMain(shState(x))), { fx: SHW.fxOf(S.showFx, S.stars), hold: 2600, delay: 320, tap: true, name: (i) => esc(L[i].n).replace(/&#39;/g, "’").replace(/&amp;/g, "&"), onSweep: () => { SND.sfx("magic", { vol: 0.5 }); haptic("light"); }, onEnd: () => { shRun = null; app.classList.remove("sh-on"); } });
  }
  // окно игрока в топе: у ★50 Клава перевоплощается сама. Своя — из игры, чужая — что прислал бот
  function shLook(r, c) {
    if (shTopRun) { shTopRun.stop(); shTopRun = null; }
    const host = $("modal").querySelector(".tl-stage"); if (!SHW || !host || host.classList.contains("tl-empty")) return;
    const L = r.me ? SHW.can(S.stars) ? shList().map(shState) : [] : c.sh && SHW.can(c.look && c.look.stars) ? c.sh.l.slice(0, 15).map(lookState) : []; if (L.length < 2) return;
    const fx = r.me ? SHW.fxOf(S.showFx, S.stars) : SHW.fxOf(+c.sh.f || 0, c.look.stars);
    shTopRun = SHW.play(host, L.map((st) => () => shTop(st)), { fx, hold: 3400, delay: 1700, loop: true, before: host.querySelector(".tl-zoom"), onSweep: () => SND.sfx("sparkle", { vol: 0.22 }) });
  }
  // показать всем, как это будет на ★50: своя Клава в четырёх образах «40+», каждый раз новый переход
  function shDemo() {
    if (!SHW) return; const has = (L) => L.filter((i) => KI && KI.byId(i)), new50 = has(["yt003", "yt004", "yt009", "yt006"]), ids = new50.length > 3 ? new50 : has(["yd009", "yd010", "yd012", "yd015"]); if (ids.length < 2) return;
    const st = (i) => { const T = copyS(); T.wear = {}; T.items.push(i); applyWear(T, i, true); return { pick: T.pick, lv: T.lv, stars: 50, course: T.course, makeup: T.makeup, wear: T.wear, scene: (i[1] === "t" ? "et" : "ed") + i.slice(2) }; };
    modal(`<div class="sh-demo"><h2>✨ ПЕРЕВОПЛОЩЕНИЕ</h2><div class="tl-stage m30stage m50stage full">${KS.svg(S.scene)}<div class="tl-kl">${A.klavaSVG(optsOf(Object.assign(copyS(), { stars: 50 }), { mood: "normal", live: true, full: true }))}</div></div>
      <div class="sub">На ★50 Клава сама меняет любимые образы вместе с фоном. Её такой видят все, кто открывает тебя в топе. Сначала пять образов, дальше плюс один за каждую ★.</div>
      ${SHW.can(S.stars) ? `<button class="btn big" data-act="shSetup">Выбрать образы</button>` : `<button class="btn big" data-act="goTab" data-v="glow">✨ К Сиянию</button>`}<button class="btn link" data-act="close">Закрыть</button></div>`, "full");
    if (shTopRun) shTopRun.stop(); let n = -1;
    shTopRun = SHW.play($("modal").querySelector(".tl-stage"), ids.map((i) => () => { const q = lookFull; lookFull = true; try { return shTop(st(i)); } finally { lookFull = q; } }), { fx: () => n, hold: 2300, delay: 500, loop: true, name: (i) => `${SHW.FX[n].i} ${SHW.FX[n].n} · с ★${SHW.FX[n].from}`, onStep: () => { n = (n + 1) % SHW.FX.length; }, onSweep: () => SND.sfx("magic", { vol: 0.35 }) });
  }
  function shTog(id) {
    if (!SHW || !SHW.can(S.stars) || !mlFind(id)) return; const L = shList().map((x) => x.id), i = L.indexOf(id), m = SHW.max(S.stars);
    if (i >= 0) L.splice(i, 1); else if (L.length >= m) { toast(`В показе уже ${m}. ${m < 15 ? "Ещё один откроет следующая ★" : "Это максимум"}`); haptic("error"); return; } else L.push(id);
    S.show = L; save(); syncSoon(true); SND.sfx("pop", { vol: 0.4 }); haptic("light"); drawHud(); drawPanel();
  }
  function shCard() {   // верх «Моих образов»: у ★50 — настройка показа, с ★20 — что откроется на ★50
    if (!SHW) return "";
    if (!SHW.can(S.stars)) return S.stars >= 20 ? `<button class="sh-tease" data-act="shDemo">${ETE.img()}<span><b>✨ На ★50: перевоплощение</b>Клава будет сама менять эти образы во вспышке света. Посмотреть ›</span></button>` : "";
    const n = shList().length, m = SHW.max(S.stars), f = SHW.fxOf(S.showFx, S.stars);
    return `<div class="sh-card"><h3 class="ete-txt">ПЕРЕВОПЛОЩЕНИЕ</h3><p>Отметь ✨ любимые образы ниже. Клава будет менять их сама, вместе с фоном, и такой её увидят все, кто откроет тебя в топе.</p>
      <div class="sh-fxs">${SHW.FX.map((x, i) => { const ok = SHW.fxOk(i, S.stars); return `<button class="${i === f ? "on" : ""}${ok ? "" : " lk"}" data-act="shFx" data-v="${i}"><i>${ok ? x.i : "🔒"}</i>${x.n}${ok ? "" : ` · ★${x.from}`}</button>`; }).join("")}</div>
      <button class="btn big" data-act="shPlay"${n < 2 ? " disabled" : ""}>▶ Показать</button><small>${n < 2 ? `Отмечено ${n}. Нужно хотя бы два образа, можно до ${m}.` : `В показе ${n} из ${m}.`}${m < 15 ? " Каждая новая ★ добавляет ещё один." : ""}</small></div>`;
  }
  function panelMine() {
    const sig = mlSig(curLook()), same = S.myLooks.find((L) => mlSig(L) === sig), n = S.myLooks.length;
    let h = `<div class="hint">Сохрани образ и надевай в одно касание: одежда, причёска, макияж и лицо. Фон и Жора не меняются.</div>` + shCard();
    h += same ? `<div class="ml-saved">✓ То, что сейчас на Клаве, уже сохранено — «${esc(same.n)}»</div>`
      : n >= ML_MAX ? `<div class="ml-saved full">Сохранено ${ML_MAX} образов — это максимум. Удали какой-нибудь, чтобы сохранить новый.</div>`
      : `<button class="btn big ml-save" data-act="mlSave">💾 Сохранить образ</button>`;
    if (!n) return h + `<div class="ml-empty">Здесь будут твои образы 💖<br>Переодень Клаву, сделай причёску и макияж — и нажми «Сохранить образ».</div>`;
    h += `<div class="ml-count">Сохранено ${n} из ${ML_MAX}. Нажми на образ — посмотреть, переименовать или удалить.</div><div class="ml-grid">`;
    const shOn = SHW && SHW.can(S.stars), shIn = new Set(shOn ? shList().map((x) => x.id) : []);
    for (const L of S.myLooks.slice().reverse()) {   // новые — первыми
      const on = mlSig(L) === sig;
      h += `<div class="ml-it${on ? " on" : ""}${L.id === mlFresh ? " fresh" : ""}" data-act="mlOpen" data-v="${esc(L.id)}">
        <div class="ml-k" data-ml="${esc(L.id)}"></div>${shOn ? `<button class="ml-sh${shIn.has(L.id) ? " on" : ""}" data-act="shTog" data-v="${esc(L.id)}" aria-label="Показывать в «Перевоплощении»">✨</button>` : ""}<b>${esc(L.n)}</b>
        ${on ? `<span class="tag">✓ надето</span>` : `<button class="btn mini" data-act="mlWear" data-v="${esc(L.id)}">👗 Надеть</button>`}</div>`;
    }
    mlFresh = "";
    return h + `</div>`;
  }
  // нажали на образ: «Сейчас → Образ», надеть, переименовать, удалить
  function mlModal(id) {
    const L = mlFind(id); if (!L) { closeModal(); return; }
    const on = mlSig(L) === mlSig(curLook()), r = fitLook(L, S), d = mlDate(L.t), v = esc(L.id);
    modal(`<div class="pv ml-pv"><div class="pv-t">${esc(L.n)}</div>
      ${on ? `<div class="ml-one">${mlPic(L, { mood: "happy" })}</div><div class="ml-now">✓ Этот образ сейчас на Клаве</div>`
        : `<div class="pv-k"><div class="pv-c"><div class="pv-l">Сейчас</div>${A.klavaSVG(optsOf(S, { full: true }))}</div><div class="pv-a">→</div>
          <div class="pv-c after"><div class="pv-l">Образ</div>${mlPic(L, { mood: "happy" })}</div></div>`}
      ${r.miss ? `<div class="ml-note">Кое-что из этого образа сейчас недоступно — это останется как сейчас.</div>` : ""}
      ${d ? `<div class="ml-when">Сохранён ${d}</div>` : ""}
      ${on ? "" : `<button class="btn big" data-act="mlWear" data-v="${v}">👗 Надеть этот образ</button>`}
      <div class="ml-acts"><button class="btn" data-act="mlRename" data-v="${v}">✏️ Название</button><button class="btn" data-act="mlDel" data-v="${v}">🗑 Удалить</button></div>
      <button class="btn link" data-act="close">Закрыть</button></div>`, "full");
  }
  function mlRenameModal(id) {
    const L = mlFind(id); if (!L) { closeModal(); return; }
    modal(`<div class="pv ml-pv"><div class="pv-t">НАЗВАНИЕ ОБРАЗА</div>
      <input id="mlName" class="ml-name" maxlength="24" value="${esc(L.n)}" autocomplete="off" enterkeyhint="done">
      <div class="ml-note">Например: «На свадьбу бывшего», «Для Стаса» или «Мальдивы» 🌴</div>
      <button class="btn big" data-act="mlNameOk" data-v="${esc(L.id)}">Сохранить название</button>
      <button class="btn link" data-act="mlOpen" data-v="${esc(L.id)}">Назад</button></div>`);
    const inp = $("mlName");
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); act("mlNameOk", L.id); } });
    try { inp.focus(); inp.setSelectionRange(0, inp.value.length); } catch (e) { }
  }
  function mlDelModal(id) {
    const L = mlFind(id); if (!L) { closeModal(); return; }
    modal(`<div class="pv ml-pv"><div class="pv-t">УДАЛИТЬ ОБРАЗ?</div><div class="ml-one sm">${mlPic(L)}</div>
      <p class="ml-p">«${esc(L.n)}» пропадёт из «Моих образов». Вещи, причёски и все покупки останутся твоими — удалится только это сохранённое сочетание.</p>
      <button class="btn big dark" data-act="mlDelOk" data-v="${esc(L.id)}">🗑 Удалить</button>
      <button class="btn link" data-act="mlOpen" data-v="${esc(L.id)}">Не надо</button></div>`);
  }

  function previewBuy(o) {
    pendingBuy = o.run; pendingYay = o.yay !== false;
    const L = o.cur === "likes", have = L ? S.likes : S.glitter, sym = L ? "❤️" : "💎";
    const enough = have >= o.cost;
    const pic = (x) => typeof x === "string" ? x : A.klavaSVG(x);
    modal(`<div class="pv"><div class="pv-t">${o.title}</div>
      ${o.show ? `<div class="pv-one">${KS.svg(o.show, { still: true })}<div>${pic(o.after)}</div></div>` : `<div class="pv-k"><div class="pv-c"><div class="pv-l">Сейчас</div>${pic(o.before)}</div><div class="pv-a">→</div>
        <div class="pv-c after"><div class="pv-l">После покупки</div>${pic(o.after)}</div></div>`}
      <ul class="pv-list">${o.lines.filter(Boolean).map((l) => `<li>${l}</li>`).join("")}</ul>
      <div class="pv-price">Цена: <b>${fmt(o.cost)} ${sym}</b> ${L ? "" : `<span>(${rub(o.cost)})</span>`}<br>
        ${enough ? `У тебя ${fmt(have)} ${sym} → останется <b>${fmt(have - o.cost)} ${sym}</b>` : `У тебя ${fmt(have)} ${sym} — не хватает <b>${fmt(o.cost - have)} ${sym}</b>`}</div>
      ${enough ? `<button class="btn big gl" data-act="confirmBuy">Купить за ${fmt(o.cost)} ${sym}</button>`
        : L ? `<button class="btn big" data-act="goGames">🎮 Заработать ❤️ в играх</button>`
        : `<button class="btn big gl" data-act="needGl" data-v="${o.cost - S.glitter}">Пополнить алмазы</button>${o.wish && GFT && GFT.ready() ? `<button class="btn big pv-wish" data-act="gfWish" data-v="${o.wish}">💌 Попросить в подарок</button>` : ""}`}
      <button class="btn link" data-act="close">Не сейчас</button></div>`, o.cls);
  }
  // ---------------- курсы за 💎 ----------------
  function openCourse(id) {
    const url = courseUrl(COURSES[id]);
    if (TG && TG.openTelegramLink) TG.openTelegramLink(url); else window.open(url, "_blank");
  }
  function courseTap(id) {
    if (S.courses[id]) return openCourse(id);
    const c = COURSES[id], first = !S.course;
    const after = optsOf(S, first ? { mood: "sparkle", head: "cap" } : { mood: "sparkle" });
    previewBuy({ title: `${c.icon} КУРС`, before: optsOf(S), after, cost: c.gl,
      lines: [`<b>«${c.name}»</b> — ${c.about}`, "Сразу после покупки кнопка курса откроет закрытый канал, а бот пришлёт ссылку в личку",
        first && "В подарок: кепка режиссёра, значок «Автор» и <b>5 000 ❤️</b>",
        rafPhase() === "open" && `🎁 <b>Розыгрыш среди новых покупателей курса до 15 декабря, 18:00 МСК:</b>
          <span class="rf-nw">🥇 ${rafPrize(RAFFLE.prizes[id][0])}</span> · <span class="rf-nw">🥈 ${rafPrize(RAFFLE.prizes[id][1])}</span> · <span class="rf-nw">3–5 места: ${rafPrize(RAFFLE.prizes[id][2])}</span>`],
      run: () => {
        if (S.courses[id]) return openCourse(id);
        if (!spend(c.gl)) return;
        S.courses[id] = Date.now();
        if (!S.course) { S.course = true; S.pick.acc.head = "cap"; S.likes += 5000; }
        save(); redraw(); setMood("sparkle", 2500); SND.sfx("fanfare");
        courseToBot(id);
        modal(`<div class="ms"><div class="cap2"><span class="w">КУРС</span><span class="p">ТВОЙ!</span></div>
          <div class="mini-k">${A.klavaSVG(klavaOpts({ mood: "sparkle" }))}</div>
          ${rafPhase() === "open" && LIVE && TG && TG.initData ? `<div class="rf-got">🎁 Розыгрыш: сейчас бот пришлёт номер участника. Итоги — 15 декабря в 20:00 МСК</div>` : ""}
          <div class="say"><b>КЛАВА:</b> Ура, ты теперь автор! Жми — откроется закрытый канал курса «${c.name}». Кнопка во вкладке «Бонусы» → «Курсы» теперь всегда ведёт туда.</div>
          <button class="btn big" data-act="courseGo" data-v="${id}">${c.icon} Открыть канал курса</button>
          <button class="btn link" data-act="close">Потом</button></div>`, "stripes");
      } });
  }
  // бот запишет покупку и пришлёт ссылку в личку (не дошло — не страшно: ссылка есть в игре).
  // В ответе rn — номер участника розыгрыша (0 — покупка в розыгрыш не попала)
  function courseToBot(id) {
    if (!LIVE || !TG || !TG.initData) return;
    const open = rafPhase() === "open";
    // ответ бота — во всплывашку и в строку про розыгрыш в окне «КУРС ТВОЙ!», если оно ещё открыто
    const say = (t) => { toast(t); const el = document.querySelector("#modal .rf-got"); if (el) el.textContent = t; };
    try {
      fetch(BOT_API + "/course", { method: "POST", body: JSON.stringify({ d: TG.initData, c: id }), keepalive: true })
        .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then((j) => {
          if (j && j.rn) {
            if (raf && !raf.me[id]) { raf.me[id] = j.rn; raf.n[id] = (raf.n[id] || 0) + 1; }
            if (rafPhase() === "open" || rafPhase() === "closed") say(`🎁 Ты в розыгрыше! Номер участника — №${j.rn}. Итоги — 15 декабря в 20:00 МСК`);
            if (coursesOn()) drawPanel();
          } else if (open) say("Эта покупка не в розыгрыше: он только для тех, кто покупает этот курс впервые");
        }).catch(() => { if (open) say("Нет связи с ботом — открой игру ещё раз до 18:00 МСК 15 декабря, чтобы попасть в розыгрыш"); });
    } catch (e) { }
  }

  // ---------------- розыгрыш среди новых покупателей курсов ----------------
  // Бот (/raffle) отдаёт: сколько участников, мой номер, после закрытия — список, после итогов — места и мой приз.
  // Время берём у бота (rafSkew), чтобы неверные часы телефона не путали этапы.
  function rafLeft() {
    const s = Math.max(0, Math.floor((rafT().end - rafNow()) / 1000)), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return (d ? d + " д " : "") + h + " ч " + String(m).padStart(2, "0") + " мин";
  }
  // при запуске — у тех, кто купил курс в сроки розыгрыша: узнать номер (и дослать покупку) или забрать приз
  function rafStart() { if (rafMine()) loadRaffle(true); }
  function loadRaffle(force) {
    if (!LIVE || !TG || !TG.initData || rafBusy || !rafPhase()) return;
    if (!force && Date.now() - rafAt < 60000) return;
    rafBusy = true; rafAt = Date.now();
    const was = rafKey(raf), knew = (raf && raf.me) || {};
    srvCall("/raffle", {}).then((j) => {
      if (!j || !j.now) return;
      rafSkew = j.now * 1000 - Date.now(); raf = j; raf.n = raf.n || {}; raf.me = Object.assign({}, knew, raf.me || {});
      // курс куплен в сроки, а бот о покупке не знает (не было связи) — отправить отметку ещё раз (не больше двух раз).
      // Только что купленный не трогаем: его отметка, может быть, ещё в пути
      for (const id in COURSES) {
        const at = S.courses[id];
        if (!(at >= rafT().start && at < rafT().end) || raf.me[id] || rafNow() >= rafT().end || Date.now() - at < 120000) continue;
        const tries = Number(rafLs("re_" + id)) || 0;
        if (tries < 2) { rafLs("re_" + id, tries + 1); courseToBot(id); }
      }
      markWardrobe();
    }).catch(() => { rafAt = Date.now() - 45000; })   // без связи: следующая попытка через 15 с
      .finally(() => { rafBusy = false; if (coursesOn() && rafKey(raf) !== was) drawPanel(); });   // перерисовать, только если что-то изменилось
  }
  const rafCol = (id) => { const P = RAFFLE.prizes[id], c = COURSES[id];
    return `<div class="rf-p"><b>${c.icon} «${c.name}»</b><span>🥇 ${rafPrize(P[0])}</span><span>🥈 ${rafPrize(P[1])}</span><span>3–5 места: ${rafPrize(P[2])}</span></div>`; };
  function raffleCard() {
    const ph = rafPhase();
    if (!ph) return "";
    loadRaffle(false);
    const d = raf, n = (id) => (d && d.n[id]) || 0;
    const mine = d ? Object.keys(COURSES).filter((id) => d.me[id]).map((id) => `${COURSES[id].icon} №${d.me[id]}`).join(" · ") : "";
    const cnt = d ? `участников: 🎬 ${n("serial")} · 🎮 ${n("game")}` : "";
    let h = `<div class="card raffle"><b>🎁 Розыгрыш 💎 и ❤️</b>`;
    if (ph === "open") {
      h += `<div class="sub">Купи курс до <b>15 декабря, 18:00 МСК</b> — и ты в розыгрыше. Только для новых покупателей курса. Итоги — 15 декабря в 20:00 МСК.</div>
        <div class="rf-ps">${rafCol("serial")}${rafCol("game")}</div>
        ${mine ? `<div class="rf-me">Ты в розыгрыше: ${mine}</div>` : ""}
        <div class="rf-t">До конца: <b id="rfLeft">${rafLeft()}</b>${cnt ? " · " + cnt : ""}</div>`;
    } else if (!d) {
      h += `<div class="sub">Приём участников закрыт. Нет связи с ботом — итоги пришлёт бот, а здесь они появятся, когда связь вернётся.</div>`;
    } else if (ph === "closed" || !d.res) {
      h += `<div class="sub">Приём участников закрыт. ${ph === "done" ? "Подводим итоги — загляни через минуту." : "Итоги — 15 декабря в 20:00 МСК."}</div>
        ${mine ? `<div class="rf-me">Ты в розыгрыше: ${mine}</div>` : ""}${cnt ? `<div class="rf-t">${cnt[0].toUpperCase() + cnt.slice(1)}</div>` : ""}`;
    } else {
      h += `<div class="sub">Итоги розыгрыша среди новых покупателей курсов</div>` + Object.keys(COURSES).map((id) => {
        const x = d.res.c[id], c = COURSES[id];
        return `<div class="rf-w"><b>${c.icon} «${c.name}»</b>${x && x.win.length ? x.win.map((w) => `<span>${RAF_PLACE[w[0] - 1]} №${w[1]} <bdi>${esc(w[2])}</bdi> — ${rafPrize([w[3], w[4]])}</span>`).join("") : "<span>Участников не было</span>"}</div>`;
      }).join("");
      for (const p of d.prize || []) h += S.claimed.includes("a:" + p.r) ? `<div class="rf-me">Твой приз за ${p.place} место уже в игре ✅</div>`
        : `<button class="btn big gl" data-act="rafPrize" data-v="${esc(p.r)}">🎁 Забрать приз за ${p.place} место: ${rafPrize([p.h, p.g])}</button>`;
    }
    const lbl = d && d.res ? "Правила, список участников и проверка честности" : d && d.list ? "Правила и список участников" : "Правила розыгрыша";
    return h + `<div class="fine"><u data-act="rafRules">${lbl}</u></div></div>`;
  }
  function rafWinModal(p) {
    SND.sfx("fanfare"); confetti(60);
    modal(`<div class="ms"><div class="cap2"><span class="w">ТЫ</span><span class="p">ВЫИГРАЛА!</span></div>
      <div class="mini-k">${A.klavaSVG(klavaOpts({ mood: "sparkle" }))}</div>
      <div class="say"><b>КЛАВА:</b> Розыгрыш среди покупателей курса «${COURSES[p.c].name}» — у тебя ${p.place} место! Держи приз.</div>
      <button class="btn big gl" data-act="rafPrize" data-v="${esc(p.r)}">🎁 Забрать ${rafPrize([p.h, p.g])}</button>
      <button class="btn link" data-act="close">Потом — он ждёт во вкладке «Бонусы» → «Курсы»</button></div>`, "stripes");
  }
  function rafRules() {
    const d = raf, list = d && d.list, res = d && d.res;
    const L = (id) => ((list && list[id]) || []).map(([n, name]) => `<span>№${n} <bdi>${esc(name)}</bdi></span>`).join("") || "<span>никого</span>";
    modal(`<div class="ms rf-rules"><div class="cap2"><span class="w">РОЗЫГРЫШ</span><span class="p">ПРАВИЛА</span></div>
      <ol class="rf-ol">
        <li>Участвует <b>первая покупка курса</b> «${COURSES.serial.name}» или «${COURSES.game.name}» в игре с 12 декабря 00:00 до 15 декабря 18:00 по Москве. Кто купил этот курс раньше, в его розыгрыше не участвует.</li>
        <li>У каждого курса свой розыгрыш и свои призы. Купила оба курса — у тебя два номера.</li>
        <li>Номер участника — по порядку покупки, его пришлёт бот. Покупка засчитывается, когда отметка о ней дошла до бота. Не было связи — игра отправит её при следующем запуске, успей до 18:00.</li>
        <li>В 18:00 приём закрывается, и здесь появляется список участников: номер и имя, как в топе (кто нажал в топе «Скрыть меня» — будет «Игрок»). Автор выложит список в свой канал до итогов.</li>
        <li>Победителей выбирает число <b>drand</b> раунда №${RAFFLE.round} — оно выйдет 15 декабря в 20:00 МСК. drand — публичный «маяк случайности»: новое число каждые 3 секунды, заранее его не знает никто, даже автор игры.</li>
        <li>Для каждого участника считаем SHA-256 строки «число:курс:номер» (курс — serial или game). Чем меньше результат, тем выше место. Первые пятеро — победители: 1 место, 2 место, 3–5 места. Итог зависит только от списка и числа — проверить его может каждый.</li>
        <li>Призы — ❤️ и 💎 в игре. Бот пришлёт кнопку «Забрать приз», а до 23 декабря приз ждёт и здесь, во вкладке «Бонусы» → «Курсы». Обменять призы на деньги или звёзды нельзя.</li>
        <li>Розыгрыш проводит автор игры. Telegram и Instagram его не проводят и за него не отвечают.</li>
      </ol>
      ${list ? `<div class="rf-list"><b>Участники</b><div class="rf-names">🎬 ${L("serial")}</div><div class="rf-names">🎮 ${L("game")}</div></div>` : ""}
      ${res ? `<div class="rf-list"><b>Число drand, раунд №${res.round}</b><div class="rf-hash">${esc(res.rnd)}</div>
        <button class="btn big" data-act="rafCheck">🔍 Проверить итоги</button><div id="rfCheck" class="note"></div></div>` : ""}
      <button class="btn link" data-act="close">Понятно</button></div>`);
  }
  // проверка: берём число прямо у drand (раунд из правил) и сами считаем места и призы по списку участников
  async function rafCheck() {
    const d = raf, say = (t) => { const e = $("rfCheck"); if (e) e.textContent = t; };
    if (!d || !d.res || !d.list) return;
    if (d.res.round !== RAFFLE.round) return say(`❌ Итоги посчитаны не по раунду №${RAFFLE.round} из правил`);
    say("Спрашиваю число у drand…");
    let rnd = "";
    for (const host of ["https://api.drand.sh/", "https://drand.cloudflare.com/"]) {
      try {
        const r = await fetch(host + RAFFLE.chain + "/public/" + RAFFLE.round);
        const j = r.ok ? await r.json() : null;
        if (j && j.round === RAFFLE.round && /^[0-9a-f]{64}$/.test(j.randomness || "")) { rnd = j.randomness; break; }
      } catch (e) { }
    }
    if (!rnd) return say("drand сейчас не отвечает — попробуй позже");
    if (rnd !== d.res.rnd) return say("❌ Число drand не совпадает с числом в итогах");
    const sha = async (x) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(x)))].map((b) => b.toString(16).padStart(2, "0")).join("");
    let ok = true;
    for (const id in COURSES) {
      const x = d.res.c[id] || { n: 0, win: [] }, rows = [], P = RAFFLE.prizes[id];
      for (const [n] of d.list[id] || []) rows.push([await sha(`${rnd}:${id}:${n}`), n]);
      rows.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
      const want = rows.slice(0, 5).map((r, i) => [i + 1, r[1], ...P[Math.min(i, 2)]].join(":"));
      const got = x.win.map((w) => [w[0], w[1], w[3], w[4]].join(":"));
      if (want.join() !== got.join() || rows.length !== x.n) ok = false;
    }
    say(ok ? "✅ Всё сходится: число взято у drand, места и призы посчитаны по правилам" : "❌ Не сходится — напиши автору игры в боте: /paysupport");
  }
  function previewLevel(id, kind) {   // kind: "maldives" — готово сразу; "rush" — ускорить работу Зои
    const p = PROCS.find((x) => x.id === id);
    const from = kind === "rush" ? S.jobs[id].from : S.lv[id], T = copyS(), unl = applyLevel(T, id);
    const cost = kind === "rush" ? rushCost(id) : STARS[from];
    previewBuy({
      title: kind === "rush" ? "УСКОРИТЬ ЗОЮ" : "САЛОН НА МАЛЬДИВАХ",
      before: optsOf(S), after: optsOf(T, { mood: "sparkle" }), cost, yay: false,
      lines: [`${p.icon} <b>${p.name}: ур. ${from} → ${from + 1}</b>`, unl && "Откроется: " + unl, levelNote(id, from + 1),
        from + 1 === 10 && bUnlocks(id) && "✨ В бьюти-процедурах откроются: " + bUnlocks(id),
        `Вау: ${wowOf(S)}% → <b>${wowOf(T)}%</b>`,
        "Готово сразу ✨"],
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

  // ---------------- глава 2 · «Салон Клавы» ----------------
  // ❤️ от клиенток не пишем в сохранение каждую секунду: копилка = bank + (сейчас − at) × доход, но не больше потолка.
  // В сохранение (ch2Settle) — только когда меняется доход (ремонт закончен) или игрок забирает ❤️.
  const ch2Sum = () => CH2_ZONES.reduce((a, z) => a + S.ch2.lv[z], 0);
  const ch2Rate = () => 30 + 10 * ch2Sum();
  const ch2Open = () => wow() >= 100;
  function ch2BankAt(t) {
    const c = S.ch2, cap = ch2Rate() * CH2_CAP_H;
    if (!c.at) return Math.min(cap, c.bank);
    return Math.min(cap, c.bank + Math.max(0, t - c.at) / HOUR * ch2Rate());
  }
  function ch2Settle(t) {
    const c = S.ch2;
    if (!c.at || t <= c.at) return;
    c.bank = ch2BankAt(t); c.at = t;
  }
  const ch2RushCost = () => { const j = S.ch2.job; return j ? Math.max(3, Math.ceil(Math.max(0, j.endsAt - Date.now()) / HOUR * 5)) : 0; };
  const ch2Zone = (z) => (C2 && C2.ZONES.find((x) => x.id === z)) || { icon: "🛠", name: "Ремонт", st: [] };
  // ремонт закончился (по времени или ускорили) — поднять уровень, выдать 💎 за новую звезду салона
  function ch2Tick() {
    const c = S.ch2, j = c.job;
    if (!j || Date.now() < j.endsAt) return;
    ch2Settle(j.endsAt);   // до конца ремонта клиентки платили по старому
    c.job = null;
    c.lv[j.z] = Math.max(c.lv[j.z], j.to);
    const sum = ch2Sum(), st = Math.min(5, Math.floor(sum / 6));
    let gift = 0;
    while (c.stars < st) gift += CH2_GIFT[c.stars++];
    S.glitter += gift;
    save(); syncNow();
    const ev = { z: j.z, lv: c.lv[j.z], star: gift ? c.stars : 0, gift, final: sum >= 30 };
    SND.sfx(gift ? "fanfare" : "tada", { vol: 0.5 }); haptic("success");
    if (gift || ev.final) confetti();
    if (C2 && C2.isOpen()) { C2.celebrate(ev); return; }
    const z = ch2Zone(j.z);
    toast(gift ? `💈 Салон получил ★${c.stars}! +${gift} 💎` : `💈 ${z.icon} ${z.name}: ремонт готов!`);
    redraw();
  }
  function ch2Info() {
    const c = S.ch2, now = Date.now(), sum = ch2Sum(), rate = ch2Rate(), stars = Math.min(5, Math.floor(sum / 6)), j = c.job;
    return {
      lv: Object.assign({}, c.lv), pct: Math.round(sum / 30 * 100), stars, rate, cap: rate * CH2_CAP_H, capH: CH2_CAP_H,
      bank: Math.floor(ch2BankAt(now)),
      job: j ? { z: j.z, to: j.to, left: Math.max(0, j.endsAt - now), rush: ch2RushCost(),
        pct: Math.min(100, Math.max(0, (now - j.startAt) / Math.max(1, j.endsAt - j.startAt) * 100)) } : null,
      costs: CH2_COST, mins: CH2_MINS, nextReward: CH2_GIFT[stars] || 0,
      sig: [CH2_ZONES.map((z) => c.lv[z]).join(""), j ? j.z + j.to : "-", S.likes, S.glitter].join("|"),
    };
  }
  function ch2Upgrade(z) {
    const c = S.ch2;
    if (!CH2_ZONES.includes(z) || !ch2Open()) return false;
    ch2Tick();
    if (c.job) { toast("Бригада занята — дождись конца ремонта или ускорь"); return false; }
    const l = c.lv[z];
    if (l >= 5 || !spendLikes(CH2_COST[l])) return false;
    const now = Date.now();
    if (!c.at) c.at = now;
    c.job = { z, to: l + 1, startAt: now, endsAt: now + CH2_MINS[l] * MIN };
    save(); syncNow();
    haptic("light"); SND.sfx("magic", { vol: 0.5 });
    toast(`🛠 Бригада взялась! Готово через ${minText(CH2_MINS[l])}`);
    return true;
  }
  function ch2Rush() {
    const j = S.ch2.job;
    if (!j) return false;
    if (j.endsAt > Date.now()) {
      if (!spend(ch2RushCost())) return false;   // не хватает 💎 — откроется магазин
      j.endsAt = Date.now();
    }
    ch2Tick();
    return true;
  }
  function ch2Collect() {
    ch2Tick();
    const c = S.ch2;
    ch2Settle(Date.now());
    const got = Math.floor(c.bank);
    if (got < 1) return 0;
    c.bank -= got; S.likes += got;
    save();   // как и ❤️ из мини-игр: в облако через 3 с, боту — с ближайшей отправкой
    SND.sfx("coins", { vol: 0.5 });
    return got;
  }
  function ch2Start() {   // первый вход в главу: с этой минуты клиентки начинают приносить ❤️
    if (!S.ch2.at) { S.ch2.at = Date.now(); save(); }
  }
  // красная точка на «Салоне»: новая глава ещё не открыта или копилка заполнилась наполовину
  const ch2Dot = () => !!C2 && ch2Open() && (!S.ch2.seen || ch2BankAt(Date.now()) >= ch2Rate() * CH2_CAP_H * 0.5);
  function ch2Line() {   // строка на карточке главы во вкладке «Салон»
    const I = ch2Info();
    if (I.job) { const z = ch2Zone(I.job.z); return `🛠 ${z.icon} ${z.name}: ещё ${clockText(I.job.left)}`; }
    if (I.bank >= 1) return `👩‍🦰 Клиентки принесли ${fmt(I.bank)} ❤️ — забери`;
    return I.pct >= 100 ? `👩‍🦰 Клиентки: +${fmt(I.rate)} ❤️ в час` : `Бригада свободна · клиентки: +${fmt(I.rate)} ❤️ в час`;
  }
  function ch2Card() {
    if (!C2) return "";
    if (!ch2Open()) return `<div class="card locked"><b>💈 Глава 2 · Салон Клавы</b><div class="sub">Откроется на 100% вау: баба Зоя отдаст Клаве свой старый салон. Отремонтируешь его — клиентки будут приносить ❤️.</div></div>`;
    const I = ch2Info(), seen = S.ch2.seen;
    return `<button class="c2-entry" data-act="ch2"><div class="c2-entry-pic">${C2.sceneSVG(I.lv)}</div>
      <div class="c2-entry-t"><b>Глава 2 · Салон Клавы</b>
        <span>${seen ? `<em>${"★".repeat(I.stars)}${"☆".repeat(5 - I.stars)}</em> ${I.pct}%` : "Новая глава: баба Зоя отдаёт Клаве свой салон!"}</span>
        <span id="c2cLine">${seen ? ch2Line() : ""}</span></div><i>${seen ? "Открыть" : "NEW"}</i></button>`;
  }
  function updateCh2Card() { const el = $("c2cLine"); if (el && S.ch2.seen) el.textContent = ch2Line(); }

  // ---------------- новый вид: что показать на главном экране и в меню «Ещё» ----------------
  const aucLeft = () => { const b = $("aucBar"); return !!AUC && (AUC.left ? AUC.left() : b ? !b.hidden : 0); };
  UI.init({
    S: () => S, modal, ptab: () => ptab, wtab: () => wtab,
    dots: () => ({ glow: !!document.querySelector('.tabs button[data-tab="glow"].dot'), chests: !S.wrSeen && !!WR }),
    // вернуть прежний наряд: только то, что по-прежнему своё
    restore: (x) => {
      const w = {}; for (const k in x.wear) if (hasItem(S, x.wear[k])) w[k] = x.wear[k];
      S.wear = w; S.pick = x.pick; if (x.scene !== S.scene && KS.LIST.some((sc) => sc.id === x.scene && sceneOwned(sc))) { S.scene = x.scene; drawScene(true); }
      save(); if (tab === "wardrobe") wrSync(); else drawPanel(); drawKlava();
    },
    // постоянные значки слева
    fixed: () => [{ i: "✨", t: "Сияние", a: "goTab", v: "glow", c: "gold", n: window.KlavaGlowShop && KlavaGlowShop.dealNew() ? "−30%" : "" },
      { i: "🎁", t: "Награда", a: "daily", n: loginInfo().claimed ? "" : "1", c: loginInfo().claimed ? "" : "hot" },
      SAN && SAN.todo && SAN.todo() ? { i: "🎅", t: "Санта", a: "santa", n: SAN.todo(), c: "hot" } : null,   // только пока есть неоткрытые подарки: забрала — значок ушёл
      AUC && aucLeft() ? { i: "🔨", t: "Аукцион", a: "auc", c: "auc" } : null].filter(Boolean),
    sections: () => {
      const q = (i, t, a, v, c, n) => ({ i, t, a, v, c, n }), fresh = (x) => (x ? "1" : "");
      return [
        ["Красота", [q("💇‍♀️", "Процедуры", "pseg", "proc"), q("💄", "Макияж", "beauty", "makeup"), q("👱‍♀️", "Причёски", "pseg", "hair"), q("👁️", "Глаза, губы, лицо", "pseg", "face"), q("🔄", "Клава 360°", "beauty", "turn"), q("🏠", "Дом и уход", "home"), q("💈", "Глава 2: салон", "ch2", "", "", fresh(ch2Dot()))]],
        ["Гардероб", [q("✨", "Сияние", "goTab", "glow", "glow"), q("👗", "Мои вещи", "uiW", "things"), q("💾", "Мои образы", "uiW", "mine"), q("👑", "Образы и украшения", "uiW", "looks"), q("🎁", "Сундуки", "wardrobe", "chests"), q("🔨", "Аукцион", "auc"), q("🛍️", "Зимний бутик", "uiW", "winter"), q("🖼", "Фоны", "uiW", "scenes"), q("🦜", "Наряды Жоры", "uiW", "zhora")]],
        ["Игры", [q("🎮", "Мини‑игры", "goTab", "games"), q("📿", "Ожерелье Клавы", "play", "neck"), q("🌷", "Цветочный", "flowers", "", "", fresh(flNew())), STO && q("📖", "История", "story", "", "", fresh(STO.ready && STO.ready())), q("🎭", "Герои", "goTab", "heroes", "", fresh(heroNew())), LIVE && q("⚔️", "Битва образов", "snow"), LIVE && q("👯‍♀️", "Дуэль подруг", "uiE", "bonus")]],
        ["События и подарки", [q("🎁", "Награда за вход", "daily", "", "", loginInfo().claimed ? "" : "1"), TRP && q("✈️", "Отпуск", "trip", "", "", fresh(TRP.dot())), TRP && q("🎫", "Касса билетов", "tickets"), HOL && q("❄️", "Каникулы", "uiE", "bonus", "", fresh(HOL.dot())), GFT && GFT.count() && q("💝", "Тебе подарок", "gfBox", "", "", GFT.count()), kitOn() && q("💝", "Набор", "kit"), SAN && SAN.todo && SAN.todo() && q("🎅", "Тайный Санта", "santa", "", "", SAN.todo())]],
        ["Общение", [CHT && LIVE && q("💬", "Чат", "chat"), CHT && LIVE && q("👯‍♀️", "Друзья", "friends"), q("🏆", "Топ", "goTab", "top"), q("💌", "Пригласить подругу", "uiE", "bonus"), q("🎬", "Курсы", "uiE", "courses"), q("🎅", "Видео‑поздравление", "greet"), q("📜", "Правила", "terms")]],
      ];
    },
  });

  // ---------------- действия ----------------
  // поднимает уровень в переданном состоянии (настоящем или копии для предпросмотра), возвращает, что открылось
  function applyLevel(st, id) {
    st.lv[id]++;
    const lv = st.lv[id];
    let unlocked = "";
    if (id === "hair") {
      const hs = HAIR_STYLES.find((x) => x.lv === lv && x.id !== "nest");
      if (lv === 1) { st.pick.hairStyle = "kare"; if (!window.KlavaGlow?.isDye?.(st.pick.hairColor)) st.pick.hairColor = "#FF8CC4"; unlocked = "Каре и цвета"; }
      else if (hs) { st.pick.hairStyle = hs.id; unlocked = hs.name; if (hs.id === "serial" && !window.KlavaGlow?.isDye?.(st.pick.hairColor)) st.pick.hairColor = SERIAL_COL; }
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
    if (HOL && where !== "zoya" && where !== "rush") HOL.ev("z");   // билет и Мальдивы — тоже процедура
    const unlocked = applyLevel(S, id);
    const lv = S.lv[id];
    if (unlocked) setTimeout(() => toast("Открыто: " + unlocked), 300);
    setMood("sparkle", 2500);
    zhora();
    redraw();
    resultModal(PROCS.find((p) => p.id === id), lv, where);
    confetti(); haptic("success");
    SND.sfx("tada");
    SND.pick(where === "zoya" ? ["k_thanks1", "k_thanks2", "k_thanks3"] : ["k_thanks1", "k_thanks3"], 0.45);   // Клава говорит «Спасибо!»
  }

  // забрать готовую работу у Зои: получается всегда (до 25.12.2026 на высоких уровнях бывал провал)
  function collect(id) {
    const j = S.jobs[id]; if (!j || jobLeft(id) > 0) return;
    delete S.jobs[id]; announced.delete(id);
    levelUp(id, "zoya");
  }

  let triedId = "";
  function act(a, v, el) {
    if (a === "glCard" && HOL && v !== triedId) { triedId = v; HOL.ev("t"); }   // примерила ещё одну вещь
    if (a.slice(0, 2) === "gl" && window.KlavaGlowShop && KlavaGlowShop.act(a, v, el)) return;   // «✨ Сияние» (glow.js)
    if ((a === "chat" || a === "friends" || /^ct[A-Z]/.test(a)) && CHT && CHT.act(a, v)) return;   // чат (chat.js)
    if (/^gf[A-Z]/.test(a) && GFT && GFT.act(a, v)) return;            // подарки (gifts.js)
    if ((a === "tickets" || a === "trip" || /^tr[A-Z]/.test(a)) && TRP && TRP.act(a, v)) return;   // касса и отпуск (trip.js)
    if ((a === "auc" || /^au[A-Z]/.test(a)) && AUC && AUC.act(a, v)) return;   // «Аукцион» (auction.js)
    if ((a === "santa" || /^sn[A-Z]/.test(a)) && SAN && SAN.act(a, v)) return;   // «Тайный Санта» (santa.js)
    if (a.slice(0, 3) === "hol" && HOL && HOL.act(a, v)) return;       // «Каникулы Клавы» (season.js)
    if (a.slice(0, 5) === "story" && STO && STO.act(a, v)) return;     // «История Клавы» (stories.js)
    switch (a) {
      case "open": if (v === "beauty") { act("pseg", "face"); break; } S.open = S.open === v ? "" : v; drawPanel(); save(); break;
      case "btab": btab = v; SND.sfx("click", { vol: 0.3 }); drawPanel(); break;
      case "pseg": closeModal(); if (SAL.isOpen()) SAL.close(); if (v === "makeup") { SAL.open("makeup"); break; } ptab = v === "face" || v === "hair" ? v : "proc"; goTab("proc"); break;   // разделы «Красоты»
      case "uiBack": goTab(tab === "heroes" ? "games" : "main"); break;
      case "uiAll": SND.sfx("click", { vol: 0.35 }); UI.menu(); break;
      case "uiGo": { const [a, x] = String(v).split("|"); closeModal(); act(a, x || ""); break; }
      case "uiW": closeModal(); archiveView = false; wtab = v; if (v === "things") wcat = "all"; goTab("wardrobe"); break;   // раздел гардероба
      case "uiE": closeModal(); etab = v; goTab("earn"); break;
      case "uiCat": archiveView = false; wtab = "things"; wcat = v; SND.sfx("click", { vol: 0.3 }); drawPanel(); $("panel").scrollTop = 0; break;   // раздел вещей из «Образов», «Фонов», «Жоры»
      case "uiUp": UI.up(); haptic("light"); break;
      case "uiSolo": SND.sfx("flip", { vol: 0.35 }); haptic("light"); UI.solo(); drawKlava(true); break;
      case "uiUndo": if (UI.undo()) { SND.sfx("flip", { vol: 0.5 }); haptic("light"); } break;
      case "bty": {   // плитка «Внешности»: своё — надеть, чужое — примерить и купить
        const i = v.indexOf(":"), a2 = v.slice(0, i), id = v.slice(i + 1), B = BEAUTY[a2];
        const x = B && B.list.find((y) => y.id === id); if (!x) break;
        if (!bOwn(a2, x)) { if (x.glow) break; if (bOpen(a2)) buyBeauty(a2, x); else bLockToast(a2); break; }
        if (S.pick[B.key] === x.id) break;
        S.pick[B.key] = x.id; setMood("sparkle", 1500); SND.sfx("pop", { vol: 0.5 }); redraw(); break;
      }
      case "eyeCol": case "brow": case "lash": {
        const B = BEAUTY[a], x = B.list.find((y) => y.id === v); if (!x) break;
        if (!bOwn(a, x)) { if (bOpen(a)) buyBeauty(a, x); else bLockToast(a); break; }
        if (S.pick[B.key] === x.id) break;
        S.pick[B.key] = x.id; setMood("sparkle", 1500); SND.sfx("pop", { vol: 0.5 }); redraw(); break;
      }
      case "zoya": {
        if (S.jobs[v]) return toast("Зоя уже работает над этим");
        const lv = S.lv[v], p = PROCS.find((x) => x.id === v);
        if (S.likes < LIKES[lv]) return toast(`Не хватает ${fmt(LIKES[lv] - S.likes)} ❤️ — заработай во вкладке «Игры»`);
        S.likes -= LIKES[lv];
        const now = Date.now();
        S.jobs[v] = { from: lv, to: lv + 1, startAt: now, endsAt: now + MINS[lv] * MIN }; if (HOL) HOL.ev("z");
        jobsSeen = jobSig(); S.open = v;
        toast(`${p.icon} ${p.name}: Зоя взялась! Готово через ${minText(MINS[lv])}`);
        zhora("Зоя! Зоя!"); haptic("light"); redraw();
        SND.sfx("magic", { vol: 0.5 }); if (Math.random() < 0.4) SND.voice("zoya_power", 0.3);   // «Красота — страшная сила!»
        syncSoon(true); bellAsk(MINS[lv]);   // бот узнает, когда будет готово, и напомнит
        break;
      }
      case "maldives": if (S.lv[v] < 10 && !S.jobs[v]) previewLevel(v, "maldives"); break;
      case "rush": if (S.jobs[v] && jobLeft(v)) previewLevel(v, "rush"); else collect(v); break;
      case "collect": collect(v); break;
      case "jobGo": {   // нажатие на таймер в полоске Зои — открыть эту процедуру в «Салоне»
        tab = "proc"; ptab = "proc"; S.open = v; drawPanel(); save();
        const c = document.querySelector(`[data-act="open"][data-v="${v}"]`); if (c) c.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
      case "star": {
        const T = copyS(); T.stars++;
        previewBuy({ title: "★ СИЯНИЕ", before: optsOf(S), after: optsOf(T, { mood: "sparkle" }), cost: starCost(),
          lines: [`<b>★ ${S.stars} → ${T.stars}</b>`, `Титул: <b>${starTitle(T.stars)}</b>`, ETE.on(T.stars) && !ETE.on(S.stars) ? "♾️ Корона Вечности, звёздные врата и «Перевоплощение»: Клава сама меняет любимые образы" : ETE.on(T.stars) && SHW && SHW.max(T.stars) > SHW.max(S.stars) ? `✨ В «Перевоплощении» станет ${SHW.max(T.stars)} образов` : BRIL.on(T.stars) && !BRIL.on(S.stars) ? "💎 Бриллиантовая корона, сияние с подиумом и коллекция DIAMOND" : EMP.on(T.stars) && !EMP.on(S.stars) ? "👑 Корона Императрицы, золотой нимб и чёрно-золотая строка в топе" : "Свечение вокруг Клавы ярче, рамка в топе"],
          run: () => { if (spend(starCost())) { S.stars++; topAt=0; hit(false); setMood("sparkle", 2500); zhora("Сияешь!"); if (EMP.on(S.stars) && !S.mig[highKey(S.stars)]) setTimeout(crownModal, 700); else toast("★ " + S.stars + " · " + starTitle(S.stars)); redraw(); } } });
        break;
      }
      case "confirmBuy": {
        const f = pendingBuy, yay = pendingYay, had = S.likes + S.glitter * 1e6; pendingBuy = null; closeModal();
        if (f) f();
        if (S.likes + S.glitter * 1e6 < had) { SND.sfx("kaching"); if (yay) SND.voice("k_yay", 0.35); }   // купила — «Ура! Это мне?!»
        break;
      }
      case "needGl": shop(+v); break;
      case "lookGift": { const r = lookList.find((x) => x.k === lookK), c = lookCache.get(lookK); if (GFT && r && c && c.look && CHT && CHT.isOpen()) CHT.hide(); if (GFT && r && c && c.look) GFT.fromTop({ k: r.k, n: r.n, look: c.look }); break; }
      case "hairStyle": if (el.classList.contains("locked")) return toast("Откроется на этом уровне волос"); S.pick.hairStyle = v; S.pick.bHair = ""; redraw(); break;
      case "hairColor": {
        if (window.KlavaGlow?.byId(S.pick.bHair)?.sec === "hair") return toast("Палитра в разделе «Сияние → Волосы»");
        const c = HAIR_COLORS.find((x) => x.id === v);
        if (S.pick.hairStyle === "nest" && !S.pick.bHair) return toast("Сначала выбери причёску — гнездо не красится");
        if (c.price && !S.ownedColors.includes(c.id)) {
          return previewBuy({ title: "НОВЫЙ ЦВЕТ", before: optsOf(S), after: optsOf(S, { hairColor: c.c, mood: "happy" }), cost: c.price,
            lines: [`Цвет волос <b>«${c.name}»</b>`, "Твой навсегда: перекрашивайся в него бесплатно сколько угодно"],
            run: () => { if (spend(c.price)) { S.ownedColors.push(c.id); S.pick.hairColor = c.c; toast("Цвет «" + c.name + "» твой навсегда"); setMood("happy", 1200); redraw(); } } });
        }
        else if (!c.price && S.lv.hair < c.lv) return toast("Откроется на " + c.lv + " уровне волос");
        S.pick.hairColor = c.c; setMood("happy", 1200); redraw(); break;
      }
      case "nose": if (el.classList.contains("locked")) return toast("Ещё рано — прокачай нос"); S.pick.nose = v; S.pick.bNose = ""; redraw(); break;
      case "glasses": if (el.classList.contains("locked")) return toast("Ещё рано — прокачай глаза"); S.pick.glasses = v; redraw(); break;
      case "frame": S.pick.glassesColor = v; redraw(); break;
      case "wear": putOutfit(S, v); setMood("happy", 1200); SND.sfx("pop", { vol: 0.5 }); redraw(); break;
      case "ch2":
        closeModal();
        if (!C2) { toast("Закрой игру и открой снова — глава догрузится"); break; }
        if (!ch2Open()) { toast("Глава 2 откроется на 100% вау"); break; }
        ch2Start(); SND.sfx("whoosh"); C2.open(); break;
      case "wardrobe": if (!WR || !KI) { toast("Закрой игру и открой снова — гардероб догрузится"); break; } S.wrSeen = true; save(); markWardrobe(); SND.sfx("whoosh"); WR.open(v || undefined, v === "chests" ? { solo: true } : undefined); break;
      case "buyOutfit": {
        const o = OUTFITS.find((x) => x.id === v);
        previewBuy({ title: "ПРИМЕРКА", before: optsOf(S), after: optsOf(S, { outfit: o.id, outfitColor: S.pick.outfitColor[o.id] || o.def, mood: "happy", wear: wearWithout(DRESSY.includes(o.id) ? ["top", "dress", "bottom"] : ["top", "dress"]) }), cost: o.price,
          lines: [`<b>${o.name}</b>`, o.note, o.colors && "Цвет можно менять — 10 вариантов", "Навсегда в гардеробе"],
          run: () => { if (spend(o.price)) { S.ownedOutfits.push(v); putOutfit(S, v); setMood("sparkle", 2000); redraw(); } } });
        break;
      }
      case "cloth": S.pick.outfitColor[S.pick.outfit] = v; redraw(); break;
      case "acc": { const [slot, kind] = v.split(":"); S.pick.acc[slot] = kind; delete S.wear[slot]; setMood("happy", 1200); redraw(); break; }
      case "accOff": delete S.pick.acc[v]; delete S.wear[v]; redraw(); break;
      case "buyAcc": {
        const a = ACCESSORIES.find((x) => accKey(x) === v);
        previewBuy({ title: "ПРИМЕРКА", before: optsOf(S), after: optsOf(S, { [a.slot]: a.kind, mood: "happy", wear: wearWithout([a.slot]) }), cost: a.price,
          lines: [`<b>${a.name}</b>`, a.slot === "head" ? "Шляпа и кепка прячут гнездо" : "", "Навсегда в гардеробе, снять и надеть — бесплатно"],
          run: () => { if (spend(a.price)) { S.ownedAcc.push(v); S.pick.acc[a.slot] = a.kind; delete S.wear[a.slot]; setMood("sparkle", 2000); toast("«" + a.name + "» — навсегда в гардеробе"); redraw(); } } });
        break;
      }
      case "play": SND.sfx("whoosh"); KG.open(v); break;
      case "goGames": closeModal(); tab = "games"; drawPanel(); break;
      case "goTab": closeModal(); goTab(v); break;
      case "flowers": if (KF) KF.open(); else toast("Закрой игру и открой снова — «Цветочный» догрузится"); break;   // карточка в «Играх»
      case "etab": if (ETABS.some((x) => x[0] === v) && etab !== v) { etab = v; SND.sfx("click", { vol: 0.3 }); drawPanel(); } break;
      case "home": closeModal(); openHome(); break;
      case "snow":return season("open");
      case "snowStage":return season("stage",+v);
      case "snowDress":closeModal();wtab="things";return goTab("wardrobe");
      case "snowJoin":return season("join");
      case "snowPrize":return season("prize");
      case "snowVote":{const [ticket,p]=v.split(",").map(Number);return season("vote",ticket,p)}
      case "snowPage":return season("view",0,+v);
      case "winterTheme":boutiqueTheme=+v;drawPanel();return;
      case "winterGroup":boutiqueGroup=+v;drawPanel();return;
      case "winterItem":return winterItem(v);
      case "wtab": wtab = WT_OLD[v] || v; SND.sfx("click", { vol: 0.3 }); drawPanel(); break;
      // «Гардероб» во вкладке: вещи, наряды, аксессуары, образы (без перерисовки вкладки — wrSync)
      case "wrCat": wrCat(v); break;
      case "wrItem": wrWear(v); break;
      case "wrSanta": {   // из окна «Тайного Санты» — сразу к своим образам: раздел «🎅 Санта», полоса разделов сверху
        closeModal(); archiveView = false; wtab = "things"; wcat = "santa"; goTab("wardrobe");
        const P = $("panel"), q = P.querySelector(".wr-bar"); if (q) { P.scrollTop += q.getBoundingClientRect().top - P.getBoundingClientRect().top; wrLazy(); }
        break;
      }
      case "wrUndress": undress(); SND.sfx("whoosh", { vol: 0.5 }); haptic("light"); wrSync(); break;
      case "wrArchive": archiveView=!archiveView;wcat="all";drawPanel();break;
      case "wrRandom": wrRandom(); break;
      case "wrSave": saveMyLook("tab"); break;
      case "wrOutfit": wrOutfit(v); break;
      case "wrCloth": if (S.pick.outfitColor[S.pick.outfit] !== v) { S.pick.outfitColor[S.pick.outfit] = v; SND.sfx("pop", { vol: 0.4 }); wrSync(); drawKlava(); save(); } break;
      case "wrAcc": wrAcc(v); break;
      case "wrLook": wrLook(v); break;
      case "wrGlow": { const b = document.querySelector('.tabs button[data-tab="glow"]'); if (b) b.click(); break; }
      // «Мои образы»
      case "shPlay": shPlay(); break;
      case "shDemo": SND.sfx("whoosh", { vol: 0.35 }); shDemo(); break;
      case "shTog": shTog(v); break;
      case "shSetup": closeModal(); goTab("wardrobe"); wtab = "mine"; S.mlSeen = true; drawPanel(); break;
      case "shFx": { const i = +v || 0; if (!SHW || !SHW.can(S.stars)) break; if (!SHW.fxOk(i, S.stars)) { toast(`«${SHW.FX[i].n}» откроется на ★${SHW.FX[i].from}`); haptic("error"); break; } S.showFx = i; save(); syncSoon(true); haptic("light"); SND.sfx("magic", { vol: 0.35 }); drawPanel(); break; }
      case "mlSave": saveMyLook(); break;
      case "mlOpen": SND.sfx("click", { vol: 0.3 }); mlModal(v); break;
      case "mlWear": wearMyLook(v); break;
      case "mlRename": mlRenameModal(v); break;
      case "mlNameOk": {
        const L = mlFind(v), inp = $("mlName");
        if (!L || !inp) { closeModal(); break; }
        const n = mlName(inp.value);
        if (!n) { toast("Напиши название"); haptic("error"); break; }
        L.n = n; save(); if (tab === "wardrobe") drawPanel();
        toast("✏️ Название сохранено"); mlModal(v); break;
      }
      case "mlDel": mlDelModal(v); break;
      case "mlDelOk": {
        const i = S.myLooks.findIndex((x) => x.id === v);
        if (i < 0) { closeModal(); break; }
        const [L] = S.myLooks.splice(i, 1);
        save(); closeModal(); SND.sfx("whoosh", { vol: 0.4 }); toast(`🗑 Удалено: «${L.n}»`);
        if (tab === "wardrobe") drawPanel();
        break;
      }
      case "topReload": loadTop(true); drawPanel(); break;
      case "topLook": SND.sfx("whoosh", { vol: 0.35 }); openLook(v, true); break;
      case "lookGo": SND.sfx("flip", { vol: 0.4 }); openLook(v); break;
      case "lookZoom":
        lookFull = !lookFull; SND.sfx("flip", { vol: 0.4 });
        try { localStorage.setItem("klava_look_full", lookFull ? "1" : ""); } catch (e) { }
        drawLook(); break;
      case "lookLike": likeLook(); break;
      case "lookRetry": fetchLook(lookK); drawLook(); break;
      case "topHide": loadTop(true, +v); drawPanel(); break;
      case "scene": if(!KS.LIST.some(sc=>sc.id===v&&sceneOwned(sc)))break; S.scene = v; drawScene(true); setMood("happy", 1200); zhora(); SND.sfx("magic", { vol: 0.5 }); redraw(); break;
      case "buyScene": {
        const sc = KS.LIST.find((x) => x.id === v);
        if(!sc||sc.prize||sc.auc||sceneOwned(sc)||sc.tier>glowOpen(S))break;
        previewBuy({ title: "НОВЫЙ ФОН", cur: sc.gem?undefined:"likes", cost: sc.price, before: stageMock(S.scene), after: stageMock(sc.id),
          lines: [`<b>${sc.name}</b>`, sc.desc, "Фон живой: всё двигается и мерцает", "Навсегда твой — меняй фоны бесплатно"],
          run: () => { if (!sceneOwned(sc)&&!(sc.tier>glowOpen(S))&&(sc.gem?spend(sc.price):spendLikes(sc.price))) { S.ownedScenes.push(sc.id); S.scene = sc.id; save();syncNow(); drawScene(true); setMood("sparkle", 2000);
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
      case "crownGet": crownGet(); break;
      case "crownWear": applyWear(S, DAY7, true); save(); closeModal(); setMood("sparkle", 2000); SND.sfx("magic"); redraw(); break;
      case "startGo": if (startReady()) { startPick = ""; startModal(); } else { closeModal(); goTab("proc"); } break;
      case "startPick": startChoose(v); break;
      case "startTake": startTake(); break;
      case "startZoya": {   // к первой процедуре, на которую хватает ❤️
        closeModal(); if (tab !== "proc") goTab("proc");
        const c = $("panel").querySelector('[data-act="zoya"]:not(.poor)') || $("panel").querySelector('[data-act="zoya"]');
        if (c) c.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
      case "kit": kitModal(); break;
      case "kitBuy": kitBuy(); break;
      case "kitWear": closeModal(); if (S.items.includes(KIT.item)) { applyWear(S, KIT.item, true); save(); wtab = "things"; goTab("wardrobe"); redraw(); setMood("sparkle", 2500); } break;
      case "rent": rentModal(v); break;
      case "rentGl": rentTake(v); break;
      case "rentTk": rentTake(v, "t"); break;
      case "rentWear": rentWear(!!v); break;
      case "claim": claimLogin(); break;
      case "dayTest": S.timeShift = (S.timeShift || 0) + DAY; save(); redraw(); dailyModal(); break;
      case "ticket":
        if (S.jobs[v]) return toast("Зоя уже работает над этим — дождись или ускорь");
        if ((S.tickets || 0) > 0 && S.lv[v] < 10) { S.tickets--; levelUp(v, "ticket"); } break;
      case "course": if (COURSES[v]) courseTap(v); break;
      case "courseGo": if (COURSES[v] && S.courses[v]) openCourse(v); break;
      case "rafRules": rafRules(); break;
      case "rafCheck": rafCheck(); break;
      case "rafPrize": { const p = raf && (raf.prize || []).find((x) => x.r === v); if (p) { closeModal(); applyGift(p.tok); } break; }
      case "donate": if (TG) TG.openTelegramLink(DONATE); else window.open(DONATE, "_blank"); break;
      case "greet": openGreet(); break;
      case "hero": if (KC) KC.open(v); break;
      case "refNudge": refNudge(); break;
      case "bell": bellSet(!(bell && bell.on && canWrite())); break;
      case "refShare": refShare(); break;
      case "refCopy": copyText(refLink()); break;
      case "refDemo": {
        const name = DEMO_FRIENDS[S.refFriends.length % DEMO_FRIENDS.length];
        S.refFriends.push({ name, at: Date.now(), lk: REF_BONUS.h, gl: REF_BONUS.gl }); S.likes += REF_BONUS.h; S.glitter += REF_BONUS.gl;
        zhora("Подружка! Подружка!"); toast(`${name} пришла по твоей ссылке: ${REF_PRIZE}`); redraw(); break;
      }
      case "reset": if (confirm("Сбросить прототип к «Чучелу»?")) { S = fresh(); closeModal(); tab = "proc"; announced.clear(); drawScene(true); drawZhora(); redraw(); zhora("Клава — чучело!"); } break;
      case "beauty": closeModal(); if (v === "home") openHome(); else SAL.open(v || "makeup"); break;
      case "pack": confirmPack(+v, false); break;
      case "packSure": confirmPack(+v, true); break;
      case "pay": pay(PACKS[+v]); break;
      case "terms": if (TG) TG.openLink(TERMS_URL); else window.open(TERMS_URL, "_blank"); break;
      case "duelCall": duelCall(); break;
      case "duelMine": duelNew = 0; drawChips(); duelMine(); break;
      case "duelOne": duelOne(+v); break;
      case "duelAsk": duelAsk(); break;
      case "duelGo": duelGo(); break;
      case "duelDress": closeModal(); goTab("wardrobe"); toast("Наряжай Клаву! Потом нажми ⚔️ слева на сцене", 4000); break;
      case "close": closeModal(); checkMilestones(); duelNext(); break;
      case "crownOn": applyWear(S, v === "50" ? ETE.CROWN_ID : v === "40" ? BRIL.CROWN_ID : EMP.CROWN_ID, true); save(); closeModal(); redraw(); confetti(); haptic("success"); SND.sfx("magic"); setMood("sparkle", 2500); break;
      default:   // кнопки магазина «✨ Сияние» (glow.js): data-act="gl…", которых нет выше
        if (/^gl/.test(a) && window.KlavaGlowShop && KlavaGlowShop.act) { try { KlavaGlowShop.act(a, v, el); } catch (e) { console.error(e); } }
    }
  }

  // ---------------- события ----------------
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]");
    if (t && !t.disabled) { act(t.dataset.act, t.dataset.v, t); return; }
    const tb = e.target.closest(".tabs button");
    if (tb && tb.dataset.tab !== "glow" && window.KlavaGlowShop) KlavaGlowShop.leave();   // другой экран — примерка в «Сиянии» кончилась
    if (tb && tb.dataset.tab === "beauty") { SAL.open("makeup"); return; }
    if (tb && tb.dataset.tab === "home") { openHome(); return; }   // «Дом» — на весь экран, как «Макияж»
    if (tb) goTab(UI.nav(tab) === tb.dataset.tab && tab === tb.dataset.tab ? "main" : tb.dataset.tab);   // другая вкладка — с начала; нажали на открытую — обратно к Клаве
  });
  document.addEventListener("change", (e) => {
    if (e.target.dataset.act === "gap") { S.pick.gap = e.target.checked; redraw(); }
  });
  $("glitterBtn").addEventListener("click", () => shop(0));
  // голодный Жора по нажатию зовёт домой — покормить
  $("zhora").addEventListener("click", () => {
    if (KH) {   // уход: спящий просыпается; когда ему плохо — жалуется и зовёт в «Дом»
      if (KH.wake("z")) { careTick(true); zhora("Пр-р-роснулся!"); SND.sfx("squawk"); haptic("light"); return; }
      const cs = KH.zhSay(), F = KH.flags("z"), bad = !!(F.hungry || F.tired || F.dirty || F.sad);   // хоть одна шкала Жоры ниже 30%
      if (bad) { zhora(cs ? cs[Math.floor(Math.random() * cs.length)] : undefined); SND.sfx("squawk"); haptic("light"); KH.open("z"); return; }
      zhoraTalk(); haptic("light"); return;
    }
    if (hungry()) { zhora("Есть хочу! Есть хочу!"); SND.sfx("squawk"); openHome(); return; } zhoraTalk(); haptic("light");
  });
  const TAP_FACES = ["laugh", "kiss", "wink", "shy", "happy", "wow"];   // нажали на Клаву — каждый раз своя реакция
  let tapFace = "";
  $("klava").addEventListener("click", (e) => {
    // спит — просыпается (набранная во сне энергия остаётся) и сладко зевает
    if (KH && KH.wake("k")) { careTick(true); setMood("yawn", 1600); zhora("Клава пр-р-роснулась!"); haptic("light"); SND.sfx("pop", { vol: 0.5 }); return; }
    const pool = TAP_FACES.filter((f) => f !== tapFace && !(GLOOM[f] && gloomy())); tapFace = pool[Math.floor(Math.random() * pool.length)];
    setMood(tapFace, 1500); hearts(e.clientX, e.clientY); haptic("light"); SND.sfx("smooch", { vol: 0.4, rate: 0.95 + Math.random() * 0.2 });
  });
  const drawSound = () => { $("soundBtn").textContent = SND.isMuted() ? "🔇" : "🔊"; };
  $("soundBtn").addEventListener("click", () => { SND.setMuted(!SND.isMuted()); drawSound(); if (!SND.isMuted()) SND.sfx("pop"); toast(SND.isMuted() ? "Звук выключен" : "Звук включён"); });
  $("sceneBtn").addEventListener("click", () => act("uiW", "scenes"));

  setInterval(() => {
    if (tab==="top" && !document.hidden && $("modal").hidden && !topBusy) loadTop(false);
    updateJobs();
    if (tab === "main") drawChips();
    if (tab === "earn") updateEarn();
    markDaily();
    markHungry();
    careTick();
    rentTick();
    startTick();
    crownTick(); newsTick();
    kitTick();
    if (GFT) try { GFT.tick(); } catch (e) { console.error(e); }
    if (CHT) try { CHT.tick(); } catch (e) { console.error(e); }
    if (SAN) try { SAN.tick(); } catch (e) { console.error(e); }
    if (AUC) try { AUC.tick(); } catch (e) { console.error(e); }
    if (TRP) try { TRP.tick(); } catch (e) { console.error(e); }
    if (HOL) try { HOL.tick(); } catch (e) { console.error(e); }
    try { ch2Tick(); if (tab === "proc") updateCh2Card(); } catch (e) { console.error(e); }
    const ph = rafPhase();
    if (ph !== rafPh) { rafPh = ph; markWardrobe(); if (coursesOn()) drawPanel(); }
    else if (ph === "open") { const el = $("rfLeft"); if (el) el.textContent = rafLeft(); }
    if (!rafWinShown && rafPrizeLeft().length && rafQuiet()) { rafWinShown = true; rafWinModal(rafPrizeLeft()[0]); }
  }, 500);
  // Жора иногда сам что-нибудь говорит
  setInterval(() => { if ($("modal").hidden && !inGame() && !document.hidden && Math.random() < (KH && KH.zh() && KH.zh().sad ? 0.25 : 0.6)) zhora(); }, 11000);   // грустный — реже

  // красная точка на вкладке «Бонусы»: награда за вход готова (в т. ч. если 04:00 наступило при открытой игре) или розыгрыш
  // (с 16.12 «Курсы» внутри «Бонусов»). Внутри «Бонусов» точка — на подвкладке, где это ждёт
  function rafNew() { return (rafPhase() === "open" && !rafLs("seen")) || rafPrizeLeft().length > 0; }   // приём идёт, а «Курсы» не открывала, или приз ждёт
  function markDaily() {
    const b = document.querySelector('.tabs button[data-tab="earn"]');
    if (b) b.classList.toggle("dot", !loginInfo().claimed || rafNew() || duelNew > 0 || (!!HOL && HOL.dot()) || (!!GFT && GFT.count() > 0) || (!!TRP && TRP.dot()));
    document.querySelectorAll('[data-act="etab"]').forEach((x) => x.classList.toggle("dot", etabDot(x.dataset.v)));
    const g = document.querySelector('.tabs button[data-tab="glow"]');   // новая витрина дня
    if (g) g.classList.toggle("dot", glowNew() || (tab !== "glow" && !!window.KlavaGlowShop && KlavaGlowShop.dealNew()));
    UI.dots();
  }

  // в играх каждое касание ещё и звучит
  const gameHaptic = (k) => { haptic(k); SND.sfx(k === "error" ? "boing" : k === "success" ? "sparkle" : "pop", { vol: 0.45, rate: 0.9 + Math.random() * 0.3 }); };
  KG.init({ toast, haptic: gameHaptic, confetti, tg: () => TG, onEnd: gameEnd, onClose: gameClosed,
    neck: { get: () => neckOf(S), put: neckPut },
    gp: { get: (id) => (S.gp && typeof S.gp === "object" ? S.gp[id] : null), put: (id, v) => { if (!S.gp || typeof S.gp !== "object" || Array.isArray(S.gp)) S.gp = {}; S.gp[id] = Object.assign({}, S.gp[id], v); save(); } },   // уровень, на котором остановилась в новых играх
    ad: { on: () => adOn() && adsLeft() > 0, gl: AD_REWARD, watch: watchAd, stop: () => { if (adStop) adStop(); }, warm: () => { if (adOn()) adLoad().catch(() => { }); } },   // «×2 ❤️ и 💎 за рекламу» на итоге игры
    opts: (extra) => optsOf(S, extra), zhora: () => A.zhoraSVG(S.zhoraWear), sfx: (n, o) => SND.sfx(n, o) });
  if (C2) C2.init({
    S: () => S, info: ch2Info, tick: ch2Tick, upgrade: ch2Upgrade, rush: ch2Rush, collect: ch2Collect,
    seen: () => { S.ch2.seen = true; save(); updateJobs(); }, cost: (z) => CH2_COST[S.ch2.lv[z]], rushCost: ch2RushCost,
    opts: (extra) => optsOf(S, extra), zhora: () => A.zhoraSVG(S.zhoraWear), toast, haptic, confetti, tg: () => TG,
    onClose: () => { SND.sfx("whoosh", { vol: 0.4 }); redraw(); },
  });
  if (WR) WR.init({
    S: () => S, toast, haptic, confetti, tg: () => TG,
    opts: (extra) => optsOf(S, extra), openChest, tickets: () => S.tickets, wear: wearItem, undress, buyLook, wearLook, lookWear, saveLook: () => saveMyLook("wr"),
    // «👗 Надеть» после сундука, открытого кнопкой «🎁 Сундуки»: вещь — на Клаву, во вкладке — её раздел и плитка
    wearGot: (id) => { applyWear(S, id, true); save(); const it = KI.byId(id); tab = "wardrobe"; wtab = "things"; wcat = it ? it.slot : "all"; wrShow = id; setMood("sparkle", 1500); },
    onClose: () => { SND.sfx("whoosh", { vol: 0.4 }); redraw(); if (KF && KF.isOpen()) KF.resume(); },   // гардероб открывали из «Цветочного» — вернуться туда
  });
  if (KF) KF.init({
    S: () => S, save, toast, haptic, confetti, tg: () => TG, test: TEST, now: clock, dayKey: () => dayIdx(clock()),
    likes: () => S.likes, addLikes: (n) => { S.likes += n; save(); drawHud(); },
    opts: (extra) => optsOf(S, extra), gl: () => S.glitter, spend: (gl) => { const ok = spend(gl); if (ok) { save(); drawHud(); } return ok; },
    shop: (need) => shop(need || 0), sfx: (n, o) => SND.sfx(n, o),
    wardrobe: () => { if (!WR || !KI) { toast("Закрой игру и открой снова — гардероб догрузится"); return; } S.wrSeen = true; save(); markWardrobe(); WR.open(S.items.length ? "closet" : undefined); },
    skip: TEST ? (ms) => { S.timeShift = (S.timeShift || 0) + ms; save(); } : null,
    onClose: () => { SND.sfx("whoosh", { vol: 0.4 }); redraw(); },
  });
  if (KC) KC.init({
    S: () => S, save, saveNow: () => { save(); syncNow(); }, spendLikes, toast, haptic, confetti, tg: () => TG, greet: openGreet,
    onClose: () => { SND.sfx("whoosh", { vol: 0.4 }); redraw(); },
  });
  SAL.init({
    S: () => S, save, toast, haptic, confetti, tg: () => TG, wow,
    opts: (extra) => optsOf(S, extra), spendLikes, addLikes: (n) => { S.likes += n; save(); },
    dayKey: () => dayIdx(clock()),
    onClose: () => { SND.sfx("whoosh", { vol: 0.4 }); markHungry(); redraw(); },
  });
  if (KH) KH.init({
    S: () => S, save, toast, haptic, confetti, tg: () => TG, now: clock, dayKey: () => dayIdx(clock()),
    opts: (extra) => optsOf(S, extra), spendLikes, addLikes: (n) => { S.likes += n; save(); drawHud(); },
    makeup: () => SAL.open("makeup"),   // «🪞 Зеркало» → косметичка
    cared: () => { if (HOL) HOL.ev("c"); },   // покормила, искупала, поиграла… — дело дня на каникулах
    onClose: () => { SND.sfx("whoosh", { vol: 0.4 }); careTick(true); redraw(); },
  });
  // Каникулы и история: деньги, окна и рисунки — отсюда, сами правила — в season.js и stories.js
  const sharedApi = {
    S: () => S, save, saveNow: () => { save(); syncNow(); }, redraw, day: () => dayIdx(clock()), wow, frozen: () => frozen, synced: () => !TG || synced, quiet: () => calm(), auto: () => { autoAt = Date.now(); },
    modal, closeModal, confetti, haptic, spend, tg: () => TG, sfx: (n) => SND.sfx(n, { vol: 0.45 }), sceneSVG: (id) => KS.svg(id, { still: true }),
  };
  const klavaIn = (id) => { const T = copyS(); if (!T.items.includes(id)) T.items.push(id); applyWear(T, id, true); return T; };   // Клава игрока в этой вещи
  const goScenes = () => { closeModal(); wtab = "scenes"; goTab("wardrobe"); };
  if (HOL) HOL.init(Object.assign({
    refresh: () => { drawChips(); markDaily(); if (tab === "earn" && etab === "bonus") drawPanel(); }, note: (t) => toastWhenFree(t, 200),
    klava: (id) => A.klavaSVG(optsOf(klavaIn(id), { full: true, mood: "happy" })), thumb: (id) => KI.thumbHTML(id), item: (id) => KI.byId(id).name, scene: (id) => KS.LIST.find((x) => x.id === id).name,
    outfits: () => S.items.length + OUTFITS.filter((o) => (o.price ? S.ownedOutfits.includes(o.id) : wow() >= o.wow)).length, scenes: () => KS.LIST.filter(sceneOwned).length,
    zoya: () => PROCS.some((p) => S.lv[p.id] < 10 && !S.jobs[p.id] && LIKES[S.lv[p.id]] <= S.likes + 200),   // хватит ❤️ хотя бы на одну процедуру
    online: () => !!srvOn(), story: () => !!STO && STO.ready(),
    preview: (o) => previewBuy({ title: o.title, before: optsOf(S, { full: true }), after: optsOf(klavaIn(o.look), { full: true, mood: "sparkle" }), cost: o.cost, lines: o.lines, run: o.run, cls: "full" }),
    wear: (id) => { closeModal(); if (!hasItem(S, id)) return; applyWear(S, id, true); save(); wtab = "things"; goTab("wardrobe"); redraw(); setMood("sparkle", 2000); SND.sfx("magic"); },
    setScene: (id) => { closeModal(); act("scene", id); },
    go: (v) => {
      if (v === "story") return act("story"); if (v === "flowers") { closeModal(); return act("flowers"); } if (v === "makeup") { closeModal(); return SAL.open("makeup"); }
      if (v === "home") { closeModal(); return openHome(); } if (v === "scenes") return goScenes(); if (v === "earn") etab = "bonus";
      closeModal(); goTab(v);
    },
  }, sharedApi));
  if (STO) STO.init(Object.assign({
    klava: (mood) => A.klavaSVG(optsOf(S, { mood })), hero: (id) => { const o = (S.chars && S.chars[id]) || {}; return KC ? KC.charSVG(id, Math.max(-5, Math.min(5, Math.round(Number(o.lv) || 0))), isObj(o.wear) ? o.wear : {}) : ""; },
    ev: () => { if (HOL) HOL.ev("s"); },
    vote: (n, c) => (srvOn() ? srvCall("/story", { n, c }).then((x) => (x && Array.isArray(x.v) && x.v.length === 2 ? x.v.map((y) => Math.max(0, Math.floor(Number(y) || 0))) : null)) : Promise.resolve(null)),
    share: (text) => { if (TG) TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(refLink()) + "&text=" + encodeURIComponent(text)); else copyText(text + " " + refLink()); },
  }, sharedApi));
  if (GFT) GFT.init(Object.assign({
    srv: srvCall, online: () => !!srvOn(), apply: applyGift, claimed: (id) => S.claimed.includes("i:" + id), daily: () => loginInfo().claimed, next: duelNext, askWrite, pushSave: () => { save(); srvPush(); },
    spendLikes, goTop: () => { goTab("top"); $("panel").scrollTop = 0; }, topRefresh: () => { if (tab === "top") drawPanel(); },
    tier: () => glowOpen(S), owned: (i) => S.items.includes(i), toast, goGlow: () => { goTab("glow"); $("panel").scrollTop = 0; }, glowRefresh: () => { if (tab === "glow") drawPanel(); },
    refresh: () => { drawChips(); markDaily(); if (tab === "earn" && etab === "bonus" && $("modal").hidden) drawPanel(); },
    pic: (i, look) => {   // Клава (моя или чужая) в этой вещи; лицо и украшения — крупно
      const T = look ? lookState(look) : copyS(), r = KlavaGlow.byId(i), bust = ["head", "hacc", "jewel", "eyes"].includes(r.sec);
      if (!T.items.includes(i)) T.items.push(i); applyWear(T, i, true);
      return `<div class="gf-sc">${KS.svg(KS.LIST.some((x) => x.id === T.scene) ? T.scene : "room", { still: true })}</div>${A.klavaSVG(optsOf(T, Object.assign({ full: !bust, mood: "happy" }, look && Array.isArray(look.tone) ? { hairTune: look.tone } : {})))}`;
    },
    share: (text, code) => { const url = `${BOT_APP}?startapp=${code}`; if (TG && TG.openTelegramLink) TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(text)); else copyText(text + " " + url); },
    wear: (id) => { closeModal(); if (!hasItem(S, id)) return; applyWear(S, id, true); save(); wtab = "things"; if (/^xg/.test(id)) { archiveView = false; wcat = "kg"; syncNow(); } goTab("wardrobe"); redraw(); setMood("sparkle", 2000); SND.sfx("magic"); },
  }, sharedApi));
  const goldLeft = () => (KI ? KI.CHESTS.g.filter((id) => !S.items.includes(id)).length : 0);
  if (TRP) TRP.init(Object.assign({
    now: clock, toast, online: () => !!srvOn(), srv: srvCall, zhora: (t) => zhora(t),
    refresh: () => { drawChips(); markDaily(); if (tab === "earn" && etab === "bonus" && $("modal").hidden) drawPanel(); },
    thumb: (id) => KI.thumbHTML(id), item: (id) => (KI.byId(id) || {}).name || "",
    klava: (ids, view) => { const T = copyS(); for (const id of ids) if (KI.byId(id)) { if (!T.items.includes(id)) T.items.push(id); applyWear(T, id, true); } return A.klavaSVG(optsOf(T, Object.assign({ full: true, mood: "happy" }, view ? { view } : {}))); },
    // открытка: какой была Клава, когда вернулась. Снимок — как в «Моих образах»; с рисунками кистью он бывает большим, тогда на открытке нынешняя Клава
    snap: (ids) => { const T = copyS(); for (const id of ids) if (KI.byId(id)) { if (!T.items.includes(id)) T.items.push(id); applyWear(T, id, true); } const L = curLook(T); return JSON.stringify(L).length < 6000 ? L : null; },
    pic: (L, view) => (isObj(L) ? mlPic(L, Object.assign({ mood: "happy" }, view ? { view } : {})) : ""),
    nextTicket: () => { const li = loginInfo(); return li.claimed && li.cycleDay === 7 ? 7 : 7 - li.cycleDay; },   // через сколько дней следующий билет; 0 — сегодня
    zoya: () => Math.max(0, ...PROCS.filter((p) => S.lv[p.id] < 10 && !S.jobs[p.id]).map((p) => STARS[S.lv[p.id]])),
    goZoya: () => { const p = PROCS.filter((x) => S.lv[x.id] < 10 && !S.jobs[x.id]).sort((a, b) => S.lv[b.id] - S.lv[a.id])[0]; if (p) S.open = p.id; closeModal(); goTab("proc"); toast("Нажми «🎫 Билет» у нужной процедуры"); },
    chests: goldLeft, chest: () => { if (!WR || !goldLeft() || !(S.tickets > 0)) return; closeModal(); S.wrSeen = true; WR.open("chests", { solo: true }); WR.ticket(); },
    rentIds: () => (window.Maison ? Object.values(Maison.all).filter(rentable).sort((a, b) => b.price - a.price || (a.id < b.id ? -1 : 1)).slice(0, 24).map((r) => r.id) : []), rent: rentModal,
    wear: (id) => { closeModal(); if (!hasItem(S, id)) return; applyWear(S, id, true); save(); syncNow(); archiveView = false; wtab = "things"; wcat = "trip"; goTab("wardrobe"); redraw(); setMood("sparkle", 2000); SND.sfx("magic"); },
    share: (text) => { if (TG) TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(refLink()) + "&text=" + encodeURIComponent(text)); else copyText(text + " " + refLink()); },
  }, sharedApi));
  if (CHT) CHT.init(Object.assign({
    srv: srvCall, online: () => !!srvOn(), toast, fit: fitNames, look: lookFromChat, row: (k) => lookList.find((x) => x.k === k) || null, top: () => goTab("top"),
    tier: (s) => { const t = GLOW_TIERS[glowTier(s)]; return t ? { id: t.id, title: starTitle(s) } : null; }, frame: (n) => topFrame(n, false),
    crown: (t, m) => `<span class="ct-c">${t.id === "ete" ? ETE.img() : t.id === "bril" ? BRIL.img() : t.id === "empress" ? EMP.img() : t.id === "diamond" ? Maison.crown("", 0) : `<img src="assets/crown_${t.id}.webp" alt="" draggable="false">`}</span>`,
  }, sharedApi));
  if (AUC) AUC.init(Object.assign({
    srv: srvCall, online: () => !!srvOn(), toast, fmt, spendLikes, refresh: () => AUC.paint(), scene: () => drawScene(true),
    klava: (i) => A.klavaSVG(optsOf(klavaIn(i), { full: true, mood: "happy" })),
    share: (text) => { if (TG) TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(refLink()) + "&text=" + encodeURIComponent(text)); else copyText(text + " " + refLink()); },
    wear: (id) => { closeModal(); if (!hasItem(S, id)) return; applyWear(S, id, true); save(); syncNow(); archiveView = false; wtab = "things"; wcat = "auc"; goTab("wardrobe"); redraw(); setMood("sparkle", 2000); SND.sfx("magic"); },
  }, sharedApi));
  if (SAN) SAN.init(Object.assign({
    srv: srvCall, online: () => !!srvOn(), toast, fmt, daily: () => loginInfo().claimed, askWrite, poll: () => { if (GFT) GFT.poll(); }, openGift: () => { if (GFT) { GFT.poll(); if (GFT.count()) act("gfBox"); else toast("Подарок загружается, открой ещё раз через минуту"); } },
    has: (i) => S.items.includes(i), refresh: () => { SAN.paint(); markDaily(); },
    klava: (i) => A.klavaSVG(optsOf(klavaIn(i), { full: true, mood: "happy" })),
    share: (text) => { if (TG) TG.openTelegramLink("https://t.me/share/url?url=" + encodeURIComponent(refLink()) + "&text=" + encodeURIComponent(text)); else copyText(text + " " + refLink()); },
    wear: (id) => { closeModal(); if (!hasItem(S, id)) return; applyWear(S, id, true); save(); wtab = "things"; goTab("wardrobe"); redraw(); setMood("sparkle", 2000); SND.sfx("magic"); },
  }, sharedApi));
  // «✨ Сияние»: магазин и примерка (glow.js). Примерка — на копии сохранения; покупка — как другие покупки за 💎/❤️
  if (window.KlavaGlowShop) KlavaGlowShop.init({
    backgrounds(t){targetTier=t;wtab="scenes";goTab("wardrobe");drawPanel();$("panel").scrollTop=0},
    scene(id){$("scene").innerHTML=KS.svg(id||S.scene)},
    S: () => S, copy: copyS, optsOf, applyWear, wow, starCost, previewBuy, spend, spendLikes, save,
    day: () => dayIdx(clock()), dayLeft: untilReset, frozen: () => frozen, marks: () => markDaily(),
    giftTo: () => (GFT ? GFT.mode() : null), giftOn: () => !!GFT && GFT.ready(), giftable: (r) => !!GFT && GFT.giftable(r), giftBanner: () => (GFT ? GFT.banner() : ""),
    giftMenu: (i) => GFT.menu(i), giftAsk: (i) => GFT.ask(i), giftWish: (i) => GFT.wishFor(i), giftStop: () => { if (GFT) GFT.stop(); },
    rentable, rent: rentModal, rentId: () => (rentOn(S) || {}).id || "", rentLeft, rentWear, rentGl: RENT_GL,
    saveNow: () => { save(); syncNow(); }, redraw, drawKlava, drawPanel, toast, haptic, confetti,
    mood: (m, ms) => setMood(m, ms), sfx: (n) => SND.sfx(n, { vol: 0.4 }),
  });
  drawSound();
  initTG();
  // имена в рамках топа меряем заново, когда догрузился шрифт и когда меняется ширина экрана
  const refit = () => { if (tab === "top") fitNames($("panel")); if (lookOn()) fitNames($("modal")); };
  try { if (document.fonts && document.fonts.ready) document.fonts.ready.then(refit); } catch (e) { }
  let refitT = 0;
  window.addEventListener("resize", () => { clearTimeout(refitT); refitT = setTimeout(refit, 150); });
  if (TEST) { const m = /[?&]ref=([A-Za-z0-9]+)/.exec(location.search); if (m) checkInvite("ref_" + m[1]); }
  drawZhora();
  drawScene(false);
  jobIds().filter((id) => !jobLeft(id)).forEach((id) => announced.add(id));   // готовое за время отсутствия — без всплывашки
  redraw();
  exprT = setTimeout(faceTick, 4000);   // мимика: первое выражение через несколько секунд
  updateJobs();
  markDaily();
  markWardrobe();
  if (KH && KH.asleep("z")) $("zhoraBubble").classList.add("off");   // Жора спит — молчит
  else zhora(KH && KH.zhSay() ? undefined : hungry() ? "Есть хочу! Есть хочу!" : wow() >= 50 ? undefined : "Клава — чучело!");
  // в Телеграме награду за вход покажем после сверки сохранений (initTG), иначе — сразу
  setTimeout(() => { if (!TG && !firstStory()) dailyIfNeeded(); }, 1500);
  // заметки после обновления — по одной, когда тост свободен
  if (migrateNote) toastWhenFree(migrateNote.split("\n"), 900);
  if (frozen) freeze();   // сохранение в телефоне от более новой версии игры — попросить открыть игру заново
  else sizeCheck(lastJson.length);
  try { sessionStorage.removeItem("klava_retry"); } catch (e) { }   // загрузились целиком
})();

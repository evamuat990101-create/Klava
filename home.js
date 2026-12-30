// «Дом» (обновление 16.12) — уход за Клавой и Жорой. Своё окно на весь экран (как салон и гардероб), вход — вкладка «🏠 Дом»,
// значок нужд на главной сцене и нажатие на Жору, когда ему плохо.
// У каждого четыре шкалы 0–100: сытость, настроение, энергия, чистота. Шкалы сами падают со временем и тянут друг друга:
// голодная, уставшая, грязная или грустный друг — настроение падает быстрее; голодная быстрее устаёт; во сне силы возвращаются.
// Самочувствие видно на шкалах, на лицах (klava.js: мимика ухода, zhoraSVG(wear, st)) и на главном экране (game.js).
// В сохранении — S.care: значения на момент t и сон. Текущие считаются заново по прошедшему времени шагами по 5 минут
// (не дальше 7 суток назад). В сохранение пишем только по действию игрока — никаких записей «по таймеру».
// В /look, топ, вау и progOf уход не попадает. S.home (альбом, «Счастливый день») остаётся: туда же копируем сытость Жоры
// и настроение Клавы — старая версия игры (Дом в «Макияже») видит понятные значения, а её кормление мы подхватываем.
(function () {
  const A = window.KlavaArt, KS = window.KlavaScenes;
  const SND = window.KlavaSound || { sfx() { }, voice() { return 0; }, loop() { } };
  const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
  const STEP = 5 * MIN, CAP = 7 * DAY, NAP = 15 * MIN;   // шаг расчёта, дальше 7 суток назад не считаем, сон — 15 минут
  // спад за час (из 100): Клава голодает за ≈16 ч, устаёт за ≈20 ч, пачкается за ≈30 ч, грустит за ≈24 ч; Жора голодает за ≈12 ч
  const RATE = { k: { food: 6.25, mood: 4.2, energy: 5, clean: 3.3 }, z: { food: 8.3, mood: 4.2, energy: 5, clean: 4 } };
  const NEEDS = ["food", "mood", "energy", "clean"];
  const OK = 50, LOW = 30, CRIT = 15, HAPPY = 80;   // ок, плохо, совсем плохо, «Счастливый день»
  const HAPPY_BONUS = 30, MAX_PHOTOS = 12;
  // меню Клавы и корм Жоры: ❤️ и сколько прибавят шкалы
  const FOOD = [
    { id: "apple", i: "🍎", n: "Яблоко", cost: 5, food: 20, mood: 0 },
    { id: "pancakes", i: "🥞", n: "Блинчики", cost: 15, food: 45, mood: 5 },
    { id: "cake", i: "🍰", n: "Тортик", cost: 40, food: 70, mood: 15 },
  ];
  const ZFOOD = { seeds: { i: "🌾", cost: 10, food: 40, mood: 0 }, berries: { i: "🍓", cost: 20, food: 60, mood: 10 } };
  const WHO = { k: "Клава", z: "Жора" };
  // значки шкал (на карточках) и нужд (значок на главной сцене)
  const BAR_I = { k: { food: "🍔", mood: "😊", energy: "⚡", clean: "🛁" }, z: { food: "🌾", mood: "😊", energy: "⚡", clean: "💦" } };
  const NEED_I = { k: { food: "🍔", mood: "😢", energy: "💤", clean: "🛁" }, z: { food: "🌾", mood: "😢", energy: "💤", clean: "💦" } };
  const BAR_N = { food: "Сытость", mood: "Настроение", energy: "Энергия", clean: "Чистота" };
  // как выглядит, когда шкала низко: слово под именем
  const STATE_W = { k: { food: "голодная", mood: "грустит", energy: "устала", clean: "чумазая", ok: "хорошо", happy: "счастлива" },
    z: { food: "голодный", mood: "скучает", energy: "устал", clean: "чумазый", ok: "хорошо", happy: "счастлив" } };
  // что говорят (облачка в доме; Жора — и на главной сцене)
  const SAY = {
    k: {
      food: ["Кушать хочется…", "Живот урчит!", "Сейчас бы блинчиков…"], energy: ["Глаза слипаются…", "Я так устала…", "Прилечь бы…"],
      clean: ["Мне бы в ванну!", "Ой, я вся чумазая…"], mood: ["Мне грустно…", "Скучно… Потанцуем?"],
      ok: ["Какой хороший день!", "Жора, ты мой красавчик!", "Жизнь прекрасна!"], happy: ["Я самая счастливая!", "Какой хороший день!"],
    },
    z: {
      food: ["Есть хочу! Есть хочу!", "Клава, покор-р-рми!"], energy: ["Спать хочу! Спать!", "Жор-р-ра устал…"],
      clean: ["Купаться! Купаться!", "Жор-р-ра гр-р-рязный!"], mood: ["Скучно! Скучно!", "Поигр-р-рай со мной!"],
      ok: ["Кр-р-расота!", "Клава — кр-р-расавица!", "Саянг!"], happy: ["Жор-р-ра счастлив!", "Кр-р-расота! Кр-р-расота!"],
    },
  };
  // Жора на главной сцене говорит и про Клаву
  const ZH_ABOUT_K = { food: "Клава голодная!", energy: "Клава устала!", clean: "Клава чумазая!", mood: "Клава гр-р-рустит!" };

  // жёрдочка Жоры с миской (как в старом доме, salon.js)
  const OL = "#3A2730";
  const PERCH_SVG = `<svg viewBox="0 0 140 240" xmlns="http://www.w3.org/2000/svg">
    <path d="M 70,92 L 70,214" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M 70,92 L 70,214" stroke="#C98B5A" stroke-width="5" stroke-linecap="round"/>
    <path d="M 14,92 L 126,92" stroke="${OL}" stroke-width="13" stroke-linecap="round"/><path d="M 14,92 L 126,92" stroke="#E2B36A" stroke-width="6" stroke-linecap="round"/>
    <path d="M 30,226 Q 70,206 110,226 Z" fill="#C98B5A" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M 84,196 Q 108,226 132,196 Z" fill="#7CC6F2" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="100" cy="198" r="3" fill="#E2B35A"/><circle cx="110" cy="196" r="3" fill="#C98670"/><circle cx="118" cy="199" r="3" fill="#E2B35A"/></svg>`;

  let api = null, scr = null, full = false, who = "k", menu = false, timers = [], tickT = 0, busy = 0, ver = 0, memo = null;
  let kExpr = "", kMood = "", kMoodT = 0, faceT = 0, sig = "", talkAt = 0, lastSay = { k: "", z: "" };
  const $ = (id) => document.getElementById(id);
  const S = () => api.S();
  const fmt = (n) => n.toLocaleString("ru-RU");
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const later = (ms, f) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const clamp = (x) => Math.max(0, Math.min(100, x));
  // число из сохранения; null (так JSON пишет NaN), пусто и мусор — значение по умолчанию
  const num = (x, d) => { const n = typeof x === "number" ? x : typeof x === "string" && x.trim() ? Number(x) : NaN; return Number.isFinite(n) ? n : d; };
  const now = () => (api && api.now ? api.now() : Date.now());
  const pct = (x) => (x >= 99.5 ? 100 : Math.floor(x));   // на шкале: 79,6 — это ещё 79%, до «Счастливого дня» не хватает
  const dayStr = (d) => new Date(d * DAY).toISOString().slice(0, 10);   // игровые сутки (с 04:00 МСК) → «2026-12-16»

  // ---------------- модель ----------------
  // старая сытость/настроение из S.home (salon.js: линейно за 12 / 24 часа, по Date.now())
  const oldNeed = (v, at, hrs) => clamp(num(v, 80) - (Date.now() - num(at, Date.now())) / (hrs * HOUR) * 100);
  // первый запуск после обновления: настроение Клавы и сытость Жоры не ниже 75 — обновление встречает довольными героями,
  // а не грустью за дни без старого «Дома» (у 88–95% игроков там давно 0). Кто недавно кормил и радовал — свои значения выше.
  const START = 75;
  function fresh(st, t) {
    const H = st.home && typeof st.home === "object" ? st.home : {};
    return { v: 1, t, k: { food: 80, mood: Math.max(START, oldNeed(H.mood, H.moodAt, 24)), energy: 80, clean: 80 },
      z: { food: Math.max(START, oldNeed(H.food, H.foodAt, 12)), mood: 80, energy: 80, clean: 80 }, ksleep: null, zsleep: null,
      day: H.happyDay != null && Number.isFinite(Number(H.happyDay)) ? dayStr(Number(H.happyDay)) : "", hm: Date.now() };
  }
  // починить S.care (повреждённое, из чужой копии, без каких-то полей): только известные поля, лишнее не трогаем
  function fix(st, t) {
    if (!st.care || typeof st.care !== "object" || Array.isArray(st.care)) st.care = fresh(st, t);
    const c = st.care;
    c.v = 1;
    c.t = num(c.t, t);
    if (c.t > t + DAY) c.t = t;   // время записи из будущего (часы телефона убегали вперёд) — шкалы иначе застыли бы
    for (const w of ["k", "z"]) {
      const o = c[w] && typeof c[w] === "object" && !Array.isArray(c[w]) ? c[w] : (c[w] = {});
      for (const n of NEEDS) o[n] = clamp(num(o[n], 80));
    }
    for (const k of ["ksleep", "zsleep"]) {
      const s = c[k];
      c[k] = s && typeof s === "object" && Number.isFinite(Number(s.from)) && Number(s.until) > Number(s.from) && Number(s.until) - Number(s.from) <= NAP + MIN
        && Number(s.from) <= t + DAY ? { from: Number(s.from), until: Number(s.until) } : null;
    }
    if (typeof c.day !== "string") c.day = "";
    c.hm = num(c.hm, 0);
    return c;
  }
  const asleepAt = (s, t) => !!s && t >= s.from && t < s.until;
  // скорость каждой шкалы в час — по значениям в начале шага; other — друг (его настроение тоже влияет)
  function rates(a, other, sleeping, R) {
    if (sleeping) return { food: -R.food * 0.5, mood: 30, energy: 360, clean: -R.clean };   // во сне: +6 энергии и +0,5 настроения в минуту
    const mm = 1 + (a.food < LOW ? 0.6 : 0) + (a.energy < 25 ? 0.5 : 0) + (a.clean < LOW ? 0.4 : 0) + (other.mood < LOW ? 0.4 : 0);
    return { food: -R.food, mood: -R.mood * mm, energy: -R.energy * (a.food < LOW ? 1.4 : 1), clean: -R.clean };
  }
  // чистый расчёт: что стало со шкалами к моменту at (шаги по 5 минут от c.t; сон начинается и кончается точно в свой момент)
  function sim(c, at) {
    const k = Object.assign({}, c.k), z = Object.assign({}, c.z);
    let t = num(c.t, at);
    if (!(at > t)) return { k, z };   // часы ушли назад — показываем, что было
    if (at - t > CAP) t = at - CAP;
    const t0 = t, ks = c.ksleep, zs = c.zsleep, cuts = [];
    for (const s of [ks, zs]) if (s) cuts.push(s.from, s.until);
    while (t < at) {
      let t1 = Math.min(at, t0 + (Math.floor((t - t0) / STEP) + 1) * STEP);
      for (const b of cuts) if (b > t && b < t1) t1 = b;
      const h = (t1 - t) / HOUR, dk = rates(k, z, asleepAt(ks, t), RATE.k), dz = rates(z, k, asleepAt(zs, t), RATE.z);
      for (const n of NEEDS) { k[n] = clamp(k[n] + dk[n] * h); z[n] = clamp(z[n] + dz[n] * h); }
      t = t1;
    }
    return { k, z };
  }
  function care() {
    const s = S(), t = now(), c = fix(s, t), H = s.home;
    // старая версия игры покормила Жору или порадовала Клаву (S.home новее нашей последней записи) — берём её значения
    if (H && typeof H === "object" && c.hm && (num(H.foodAt, 0) > c.hm + 2000 || num(H.moodAt, 0) > c.hm + 2000)) {
      const v = sim(c, t);
      if (num(H.foodAt, 0) > c.hm + 2000) v.z.food = oldNeed(H.food, H.foodAt, 12);
      if (num(H.moodAt, 0) > c.hm + 2000) v.k.mood = oldNeed(H.mood, H.moodAt, 24);
      write(c, v, t);
    }
    return c;
  }
  // текущие значения: { k, z, ks, zs } (ks/zs — сон, если спит прямо сейчас)
  function cur() {
    const c = care(), t = now();
    if (memo && memo.c === c && memo.ver === ver && memo.t === t) return memo.v;
    const v = sim(c, t);
    v.ks = asleepAt(c.ksleep, t) ? c.ksleep : null; v.zs = asleepAt(c.zsleep, t) ? c.zsleep : null;
    memo = { c, ver, t, v };
    return v;
  }
  const r2 = (o) => { const x = {}; for (const n of NEEDS) x[n] = Math.round(clamp(o[n]) * 100) / 100; return x; };
  // записать значения на момент t (только по действию игрока), скопировать в S.home для старой версии и сохранить
  function write(c, v, t) {
    c.k = r2(v.k); c.z = r2(v.z); c.t = t;
    if (c.ksleep && !(t < c.ksleep.until)) c.ksleep = null;
    if (c.zsleep && !(t < c.zsleep.until)) c.zsleep = null;
    const s = S();
    if (!s.home || typeof s.home !== "object") s.home = { food: 70, foodAt: Date.now(), mood: 70, moodAt: Date.now(), photos: [], happyDay: null };
    const H = s.home, real = Date.now();
    H.food = Math.round(c.z.food); H.foodAt = real; H.mood = Math.round(c.k.mood); H.moodAt = real;
    if (!Array.isArray(H.photos)) H.photos = [];
    c.hm = real;
    ver++; memo = null;
    api.save();
  }
  // изменить шкалы прямо сейчас: f(v) меняет текущие значения, потом всё записывается
  function change(f) {
    const c = care(), t = now(), v = sim(c, t);
    f(v, c, t);
    write(c, v, t);
    return v;
  }
  const lvl = (x) => (x < CRIT ? 2 : x < LOW ? 1 : 0);
  // самочувствие для рисунков: уровни 0/1/2 по каждой нужде, сон, «счастлив» (все свои шкалы от 80%)
  function flags(v, w) {
    const o = v[w], s = !!v[w + "s"];
    return { sleep: s, hungry: lvl(o.food), tired: s ? 0 : lvl(o.energy), dirty: lvl(o.clean), sad: lvl(o.mood),
      happy: NEEDS.every((n) => o[n] >= HAPPY) };
  }
  // самая плохая нужда (ниже 30%) или null
  function worst(v, w) {
    let best = null;
    for (const n of NEEDS) { if (n === "energy" && v[w + "s"]) continue; if (v[w][n] < LOW && (!best || v[w][n] < v[w][best])) best = n; }
    return best;
  }

  // ---------------- для главной сцены (game.js) ----------------
  // мимика Клавы: base — лицо вместо спокойного, pool — выражения в покое (веса), care — пятна и круги под глазами.
  // Лицо ухода главнее обычной мимики: грустная и уставшая не хохочут, не подмигивают и не шлют поцелуи,
  // а косится грустная грустно («sad+lookL» — klava.js берёт брови и рот грустной, а взгляд — из lookL)
  const GLOOM_OFF = ["laugh", "wink", "kiss", "dreamy", "sly"];   // уставшая (и очень голодная) так не смеётся и не подмигивает
  const SAD_OFF = GLOOM_OFF.concat(["smile", "wow", "shy"]);         // грустная ещё и не улыбается
  const LOOK = { lookL: 1, lookR: 1, lookUp: 1 };
  function face(IDLE) {
    const K = flags(cur(), "k");
    const care = K.tired || K.dirty ? { tired: K.tired, dirty: K.dirty } : null;
    if (K.sleep) return { k: K, sleep: true, base: "sleep", pool: [], care };
    const base = K.sad ? "sad" : K.tired ? "tired" : "";
    const off = K.sad ? SAD_OFF : K.tired || K.hungry > 1 ? GLOOM_OFF : [];
    const pool = (IDLE || []).filter((x) => !off.includes(x[0])).map((x) => (base && LOOK[x[0]] ? [base + "+" + x[0], x[1]] : x));
    if (K.hungry) pool.push(["hungry", K.hungry > 1 ? 8 : 5]);
    if (K.tired) pool.push(["yawn", K.tired > 1 ? 5 : 3]);
    if (K.sad) pool.push(["cry", K.sad > 1 ? 4 : 2]);
    if (K.dirty) pool.push(["dirty", 3]);
    if (K.happy) pool.push(["shine", 5], ["dreamy", 2]);
    return { k: K, sleep: false, base, pool, care };
  }
  // Жора для zhoraSVG: null — всё хорошо (рисунок как всегда)
  function zh() {
    const Z = flags(cur(), "z");
    return Z.sleep || Z.hungry || Z.tired || Z.dirty || Z.sad ? { sleep: Z.sleep, hungry: Z.hungry, tired: Z.tired, dirty: Z.dirty, sad: Z.sad } : null;
  }
  // всё, что видно на главной сцене, одной строкой: поменялась — перерисовать
  function sigOf() {
    const v = cur(), K = flags(v, "k"), Z = flags(v, "z");
    return ["k", K.sleep ? 1 : 0, K.hungry, K.tired, K.dirty, K.sad, K.happy ? 1 : 0, "z", Z.sleep ? 1 : 0, Z.hungry, Z.tired, Z.dirty, Z.sad, Z.happy ? 1 : 0].join("");
  }
  // значок на сцене: до трёх самых низких шкал ниже 50% (у спящего энергия не считается — он как раз отдыхает)
  function badge() {
    const v = cur(), list = [];
    for (const w of ["k", "z"]) for (const n of NEEDS) {
      if (n === "energy" && v[w + "s"]) continue;
      if (v[w][n] < OK) list.push({ who: w, n, v: v[w][n], icon: NEED_I[w][n], crit: v[w][n] < CRIT });
    }
    return list.sort((a, b) => a.v - b.v).slice(0, 3);
  }
  // что сказать Жоре на главной сцене: про себя, потом про Клаву; null — как обычно (game.js сам выберет)
  function zhSay() {
    const v = cur();
    if (v.zs) return null;
    const zw = worst(v, "z"); if (zw) return SAY.z[zw];
    if (v.ks) return ["Тс-с-с! Клава спит!"];
    const kw = worst(v, "k"); if (kw) return [ZH_ABOUT_K[kw]];
    return null;
  }
  // разбудить (нажали на спящего): набранная энергия остаётся
  function wake(w) {
    const v = cur(); if (!v[w + "s"]) return false;
    change((x, c) => { c[w + "sleep"] = null; });
    return true;
  }

  // ---------------- «Счастливый день» ----------------
  function happyDone() {
    const s = S(), d = api.dayKey();
    return (s.care && s.care.day === dayStr(d)) || (s.home && s.home.happyDay === d);
  }
  const happyN = (v) => NEEDS.reduce((a, n) => a + (v.k[n] >= HAPPY ? 1 : 0) + (v.z[n] >= HAPPY ? 1 : 0), 0);
  // все 8 шкал от 80% → +30 ❤️ раз в игровые сутки (метка и в S.care.day, и в S.home.happyDay — у старой версии тоже)
  function checkHappy() {
    if (!api || happyDone()) return false;
    const v = cur(); if (happyN(v) < 8) return false;
    const s = S(), d = api.dayKey();
    s.care.day = dayStr(d); if (s.home && typeof s.home === "object") s.home.happyDay = d;
    api.addLikes(HAPPY_BONUS);   // сразу и с сохранением — до всяких анимаций
    if (isOpen()) {
      updLikes(); drawTip(); drawActs();
      say("k", "Какой хороший день!"); SND.voice("k_goodday", 0.2); SND.sfx("fanfare", { vol: 0.45 });
      api.confetti(40); api.haptic("success");
    }
    api.toast(`🌞 Счастливый день! +${HAPPY_BONUS}\u00a0❤️`);   // неразрывный пробел: ❤️ не уезжает на свою строку
    return true;
  }

  // ---------------- окно ----------------
  function tgEnter() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (tg.isVersionAtLeast("8.0") && /^(ios|android)$/.test(tg.platform) && !tg.isFullscreen) { tg.requestFullscreen(); full = true; } } catch (e) { }
    try { tg.BackButton.onClick(back); tg.BackButton.show(); } catch (e) { }
  }
  function tgLeave() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (full && tg.isFullscreen) tg.exitFullscreen(); } catch (e) { }
    full = false;
    try { tg.BackButton.offClick(back); tg.BackButton.hide(); } catch (e) { }
  }
  // кого открыть: кому хуже (самая низкая шкала ниже 50%), иначе Клаву
  function open(w) {
    if (!api) return;
    const b = badge();
    who = w === "z" || w === "k" ? w : b.length ? b[0].who : "k";
    menu = false;
    if (!scr) {
      scr = document.createElement("div"); scr.id = "homeScreen"; scr.className = "gs hm"; scr.hidden = true;
      document.body.appendChild(scr);
      scr.addEventListener("click", onClick);
    }
    const wasHidden = scr.hidden;
    if (wasHidden) {
      scr.hidden = false; document.body.classList.add("gs-on"); tgEnter();
      const missed = now() - num(S().care && S().care.t, now()) > DAY;   // давно не заходила — «Я так скучала!»
      kExpr = ""; kMood = ""; sig = "";
      scr.innerHTML = `<div class="gs-in hm-in">
        <div class="gs-top"><button class="gs-x" data-h="close">✕ Закрыть</button>
          <div class="sl-title">ДОМ</div><div class="pill"><span>❤️</span><b id="hmLikes"></b></div></div>
        <div class="hm-room" id="hmRoom">
          <div class="hm-bg">${KS.svg("room")}</div>
          <div class="hm-night" aria-hidden="true"><i>🌙</i><b></b><b></b><b></b></div>
          <div class="hm-kl" id="hmKl" data-h="tap" data-v="k"></div>
          <div class="hm-perch" id="hmPerch">${PERCH_SVG}<div class="hm-zh" id="hmZh" data-h="tap" data-v="z"></div><div class="hm-seeds" id="hmSeeds"></div></div>
          <div class="hm-say k" id="hmSayk" hidden></div><div class="hm-say z" id="hmSayz" hidden></div>
          <div class="hm-flash" id="hmFlash"></div>
        </div>
        <div class="hm-cards">${["k", "z"].map((w) => `<div class="hm-card ${w}" id="hmCard${w}" data-h="who" data-v="${w}">
          <div class="hm-ch"><b>${w === "k" ? "🎀" : "🦜"} ${WHO[w]}</b><span class="hm-st" id="hmSt${w}"></span></div>
          <div class="hm-bars">${NEEDS.map((n) => `<div class="hm-bar ${n}" id="hmB${w}${n}" title="${BAR_N[n]}"><i>${BAR_I[w][n]}</i><b><u></u></b><em></em></div>`).join("")}</div></div>`).join("")}</div>
        <div class="hm-acts" id="hmActs"></div>
        <div class="hm-tip" id="hmTip"></div></div>`;
      scr.classList.remove("in"); void scr.offsetWidth; scr.classList.add("in");
      SND.sfx("whoosh");
      drawAll();
      later(450, () => {
        const v = cur();
        if (missed && !v.ks) say("k", "Я так скучала!");
        else talk("k");
        later(1400, () => talk("z"));
      });
      clearInterval(tickT); tickT = setInterval(tick, 1000);
      clearTimeout(faceT); faceT = later(2500, faceTick);
    } else drawAll();
  }
  function stopAll() {
    timers.forEach(clearTimeout); timers = [];
    clearInterval(tickT); tickT = 0; clearTimeout(kMoodT);
    SND.loop(null); busy = 0;
    document.querySelectorAll(".hm-fx").forEach((e) => e.remove());
  }
  function back() { if (closeOv()) return; if (menu) { menu = false; drawActs(); return; } close(); }
  function close() {
    if (!scr || scr.hidden) return;
    stopAll(); closeOv();
    scr.hidden = true; scr.innerHTML = "";
    document.body.classList.remove("gs-on");
    tgLeave();
    api.onClose();
  }
  const isOpen = () => !!scr && !scr.hidden;
  function refresh() { if (isOpen()) drawAll(); }
  function drawAll() { updLikes(); drawKl(); drawZh(); drawStats(); drawActs(); drawTip(); sig = sigOf(); }
  const updLikes = () => { const e = $("hmLikes"); if (e) e.textContent = fmt(S().likes); };

  // Клава в доме: по пояс, живая (моргает), лицо — по самочувствию; новый рисунок сменяет старый, когда картинки готовы
  const HOME_IDLE = [["smile", 6], ["lookL", 3], ["lookR", 3], ["lookUp", 2], ["think", 2], ["shy", 2], ["dreamy", 2], ["wink", 1], ["laugh", 1]];
  function swap(box, html) {
    if (!box) return;
    const wait = A.picsWait ? A.picsWait(html) : null, old = box.firstElementChild;   // картинки наряда ещё в пути — Клава пока в прежнем (как в game.js)
    if (!old || old.classList.contains("kl-wait") || !html.includes("<image")) { box.innerHTML = html; return; }
    for (const c of [...box.children]) if (c !== old) c.remove();
    box.insertAdjacentHTML("beforeend", html);
    const svg = box.lastElementChild, css = svg.getAttribute("style") || ""; svg.classList.remove("kl-wait"); svg.style.cssText = css + ";position:absolute;left:0;top:0;opacity:0";
    const n = (swap.n = (swap.n || 0) + 1);
    const ready = [...svg.querySelectorAll("image")].map((im) => new Promise((ok) => { im.addEventListener("load", ok); im.addEventListener("error", ok); }));
    Promise.race([Promise.all(ready.concat(wait || [])), new Promise((ok) => setTimeout(ok, wait ? 20000 : 300))]).then(() => {
      if (n !== swap.n) { svg.remove(); return; }
      svg.style.cssText = css; if (A.picsFix) A.picsFix(svg);
      for (const c of [...box.children]) if (c !== svg) c.remove();
    });
  }
  function drawKl() {
    const f = face(HOME_IDLE);
    const o = f.sleep ? { expr: "sleep", mood: "normal" } : { expr: kExpr || f.base, mood: kMood || "normal" };
    swap($("hmKl"), A.klavaSVG(api.opts(Object.assign({ live: true, care: f.care }, o))));
    const room = $("hmRoom"); if (room) room.classList.toggle("night", f.sleep);
  }
  function drawZh() {
    const z = $("hmZh"); if (!z) return;
    const Z = flags(cur(), "z");
    z.innerHTML = A.zhoraSVG(S().zhoraWear || "", zh());
    z.classList.toggle("zs-sleep", Z.sleep); z.classList.toggle("zs-sad", !Z.sleep && !!(Z.sad || Z.tired || Z.hungry));
    z.classList.toggle("zs-happy", !Z.sleep && Z.happy);
  }
  // временное лицо Клавы в доме (ест, моется, проснулась)
  function kFace(m, ms) {
    kMood = m; kExpr = ""; drawKl();
    clearTimeout(kMoodT); kMoodT = setTimeout(() => { kMood = ""; if (isOpen()) drawKl(); }, ms || 1400);
  }
  // мимика в покое — как на главной сцене, по самочувствию
  let exprLast = "";
  function faceTick() {
    clearTimeout(faceT);
    if (!isOpen()) return;
    if (kExpr) { kExpr = ""; if (!kMood) drawKl(); faceT = later(3000 + Math.random() * 3500, faceTick); return; }
    const f = face(HOME_IDLE);
    if (kMood || f.sleep || !f.pool.length) { faceT = later(2000, faceTick); return; }
    const W = f.pool.reduce((a, x) => a + x[1], 0);
    let e = exprLast, guard = 0;
    while (e === exprLast && guard++ < 20) { let r = Math.random() * W; e = (f.pool.find((x) => (r -= x[1]) < 0) || f.pool[0])[0]; }
    kExpr = exprLast = e; drawKl();
    if (e === "hungry") think("🍔");
    faceT = later(1600 + Math.random() * 1400, faceTick);
  }
  // облачко-мысль у головы Клавы (голодная мечтает о 🍔) — как на главной сцене; если она как раз говорит — хватит и слов
  function think(icon) {
    const room = $("hmRoom"), kl = $("hmKl"), sk = $("hmSayk");
    if (!room || !kl || (sk && !sk.hidden)) return;
    const R = room.getBoundingClientRect(), K = kl.getBoundingClientRect(); if (!K.width) return;
    const k = Math.min(K.width / 1004, K.height / 1490), ox = K.left - R.left + (K.width - 1004 * k) / 2, oy = K.top - R.top + (K.height - 1490 * k) / 2;
    let el = $("hmThink");
    if (!el) { el = document.createElement("div"); el.id = "hmThink"; el.className = "care-think"; el.setAttribute("aria-hidden", "true"); room.appendChild(el); }
    el.innerHTML = `<b>${icon}</b>`;
    el.style.left = Math.max(4, ox + 260 * k) + "px"; el.style.top = Math.max(6, oy + 210 * k) + "px";   // точка (150, 40) рисунка — над левым виском
    el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
    clearTimeout(think.t); think.t = setTimeout(() => el.classList.remove("on"), 2400);
  }
  // шкалы: ширина, проценты, «мало» и «совсем мало» (мигает)
  function drawStats() {
    const v = cur();
    for (const w of ["k", "z"]) {
      for (const n of NEEDS) {
        const e = $("hmB" + w + n); if (!e) continue;
        const x = v[w][n], p = pct(x);
        e.querySelector("u").style.width = Math.max(3, p) + "%";
        e.querySelector("em").textContent = p + "%";
        e.classList.toggle("low", x < LOW); e.classList.toggle("crit", x < CRIT);
      }
      const card = $("hmCard" + w); if (card) card.classList.toggle("on", w === who);
      const st = $("hmSt" + w); if (!st) continue;
      const s = v[w + "s"], bad = worst(v, w), F = flags(v, w);
      st.className = "hm-st" + (s ? " sleep" : bad ? " bad" : F.happy ? " happy" : "");
      st.textContent = s ? `💤 ${Math.max(1, Math.ceil((s.until - now()) / MIN))} мин` : bad ? STATE_W[w][bad] : F.happy ? STATE_W[w].happy : STATE_W[w].ok;
    }
  }
  // действия: у Клавы 7 и «☀️ День», у Жоры 5 и «☀️ День»; «Покормить» Клаву открывает меню на месте кнопок
  function drawActs() {
    const box = $("hmActs"); if (!box) return;
    const v = cur(), s = S(), btn = (a, i, n, sub, cls) => `<button class="hm-a${cls ? " " + cls : ""}" data-h="a" data-v="${a}"><i>${i}</i><b>${n}</b><small>${sub}</small></button>`;
    const sleepB = (w) => v[w + "s"] ? btn("sleep", "☀️", "Разбудить", `ещё ${Math.max(1, Math.ceil((v[w + "s"].until - now()) / MIN))} мин`, "wake")
      : btn("sleep", "😴", "Спать", "15 мин");
    const done = happyDone(), hn = happyN(v);
    const day = `<button class="hm-a hm-day${done ? " done" : hn === 8 ? " ready" : ""}" data-h="a" data-v="day"><i>☀️</i><b>День</b><small>${done ? "✓ сегодня" : hn + " из 8"}</small></button>`;
    box.className = "hm-acts " + who + (menu ? " menu" : "");
    if (who === "k" && menu) {
      box.innerHTML = FOOD.map((f) => `<button class="hm-a food" data-h="a" data-v="eat" data-f="${f.id}"><i>${f.i}</i><b>${f.n}</b>
        <small>+${f.food} 🍔${f.mood ? ` · +${f.mood} 😊` : ""}</small><em>${f.cost} ❤️</em></button>`).join("")
        + `<button class="hm-a back" data-h="a" data-v="back"><i>↩️</i><b>Назад</b></button>`;
      return;
    }
    box.innerHTML = who === "k"
      ? btn("feed", "🍽", "Покормить", "от 5 ❤️") + btn("bath", "🛁", "Ванна", "бесплатно") + sleepB("k")
        + btn("dance", "💃", "Танцы", "+20 😊", v.k.energy < 15 ? "dim" : "")
        + btn("selfie", "🤳", "Селфи", "в альбом") + btn("mirror", "🪞", "Зеркало", "макияж")
        + btn("album", "📔", "Альбом", (s.home && Array.isArray(s.home.photos) ? s.home.photos.length : 0) + " фото") + day
      : btn("seeds", "🌾", "Покормить", "10 ❤️") + btn("berries", "🍓", "Ягодки", "20 ❤️") + btn("zbath", "💦", "Искупать", "бесплатно")
        + btn("play", "🎾", "Поиграть", "+25 😊", v.z.energy < 15 ? "dim" : "") + sleepB("z") + day;
  }
  // каждую секунду: подписи кнопок «Разбудить» и «День», серые «Танцы»/«Поиграть» — меняем текст и классы, кнопки те же
  function updActs() {
    const box = $("hmActs"); if (!box || menu) return;
    const v = cur(), sl = box.querySelector('[data-v="sleep"] small'), s = v[who + "s"];
    if (sl && s) sl.textContent = `ещё ${Math.max(1, Math.ceil((s.until - now()) / MIN))} мин`;
    const d = box.querySelector('[data-v="day"]');
    if (d && !d.classList.contains("done")) { const hn = happyN(v); d.classList.toggle("ready", hn === 8); d.querySelector("small").textContent = hn + " из 8"; }
    const ds = box.querySelector('[data-v="dance"], [data-v="play"]');
    if (ds) ds.classList.toggle("dim", v[who].energy < 15);
  }
  function drawTip() {
    const e = $("hmTip"); if (!e) return;
    const v = cur();
    e.textContent = v.ks ? "💤 Клава спит — нажми на неё, и она проснётся"
      : happyDone() ? "🌞 Счастливый день уже был — новый завтра"
        : `🌞 Все шкалы от 80% — +${HAPPY_BONUS} ❤️ раз в сутки`;
  }
  // раз в секунду: шкалы, таймеры сна, лица, если самочувствие поменялось, «Счастливый день», иногда кто-то что-то говорит
  function tick() {
    if (!isOpen()) return;
    memo = null;
    drawStats();
    const sg = sigOf();
    if (sg !== sig) {
      const wasK = sig.slice(1, 2) === "1", wasZ = sig.slice(sig.indexOf("z") + 1, sig.indexOf("z") + 2) === "1";
      sig = sg; drawKl(); drawZh(); drawActs(); drawTip();
      const v = cur();
      if (wasK && !v.ks) { say("k", "Ах, выспалась!"); kFace("happy", 1500); }   // сон кончился сам
      if (wasZ && !v.zs) say("z", "Пр-р-роснулся!");
    } else updActs();   // «ещё N мин», «7 из 8» — на месте, без перерисовки кнопок (нажатие не потеряется)
    checkHappy();
    if (Date.now() - talkAt > 9000 && !locked()) talk(Math.random() < 0.5 ? "k" : "z");
  }
  // облачко над Клавой или Жорой
  function say(w, text) {
    const e = $("hmSay" + w); if (!e) return;
    // «Жор-р-ра», «гр-р-рязный» не рвём по дефису между строками (текст — как есть, без разметки)
    const t = String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    e.innerHTML = `<b>${WHO[w].toUpperCase()}:</b> ${t.replace(/\S+-\S+/g, (x) => `<span class="nw">${x}</span>`)}`; e.hidden = false;
    placeSay(w);
    e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop");
    clearTimeout(say[w]); say[w] = setTimeout(() => { const x = $("hmSay" + w); if (x) x.hidden = true; }, 2800);
    talkAt = Date.now();
  }
  // где облачко: у Клавы — слева сверху, у Жоры — прямо над его головой; хвостик смотрит на того, кто говорит.
  // Облачко Жоры не заходит на лицо и волосы Клавы, а когда Жора сидит высоко (маленький экран) и облачка оказываются
  // на одной высоте, у каждого своя половина — друг на друга они не налезают
  function placeSay(w) {
    const e = $("hmSay" + w), room = $("hmRoom"), kl = $("hmKl"), pr = $("hmPerch");
    if (!e || e.hidden || !room || !kl || !pr) return;
    const R = room.getBoundingClientRect(), K = kl.getBoundingClientRect(), Pr = pr.getBoundingClientRect();
    if (!R.width || !K.width || !Pr.width) return;
    const W = R.width, k = Math.min(K.width / 1004, K.height / 1490), ox = K.left - R.left + (K.width - 1004 * k) / 2;
    const kHead = ox + 502 * k, kEdge = ox + 870 * k;   // середина головы Клавы (x 392) и край волос справа с запасом (x 760)
    // Жора качается и прыгает — меряем по жёрдочке: макушка на 0,134 ширины жёрдочки выше её верха, голова — на 0,4955 ширины
    const zTop = Pr.top - R.top - 0.134 * Pr.width, zHead = Pr.left - R.left + 0.4955 * Pr.width;
    const zRight = Math.min(W - 8, zHead + 44), zLeft = Math.min(zRight - 110, kEdge + 6), tight = zTop < 140;
    const st = e.style;
    if (w === "k") {
      snug(e, Math.round(Math.max(110, tight ? Math.min(W * 0.6, zLeft - 18) : W * 0.6)));
      st.setProperty("--tail", Math.round(Math.max(12, Math.min(e.offsetWidth - 28, kHead - 16))) + "px");
    } else {
      st.left = "auto"; st.right = Math.round(W - zRight) + "px"; snug(e, Math.round(zRight - zLeft));
      const bw = e.offsetWidth, bh = e.offsetHeight;
      st.top = Math.round(Math.max(8, zTop - 10 - bh)) + "px";
      st.setProperty("--tail", Math.round(Math.max(12, Math.min(bw - 28, zHead - (zRight - bw) - 8))) + "px");
    }
  }
  // ширина облачка по тексту: если фраза в две-три строки — строки почти равные, без одинокого слова внизу
  function snug(e, maxW) {
    // самое длинное неразрывное слово («гр-р-рязный!») влезает целиком: облачко не уже него
    e.style.maxWidth = "none"; e.style.width = "min-content";
    const need = Math.ceil(e.offsetWidth) + 1;
    e.style.width = "";
    maxW = Math.max(maxW, need); e.style.maxWidth = maxW + "px";
    const h0 = e.offsetHeight;
    if (h0 < 40) return;   // одна строка
    let lo = Math.max(Math.min(maxW, 80), need), hi = maxW;
    while (hi - lo > 3) {
      const m = (lo + hi) / 2; e.style.maxWidth = m + "px";
      if (e.offsetHeight > h0) lo = m; else hi = m;
    }
    e.style.maxWidth = Math.ceil(hi) + "px";
  }
  // сказать что-нибудь про своё самочувствие (спящий молчит)
  function talk(w) {
    const v = cur(); if (v[w + "s"]) return;
    const bad = worst(v, w), F = flags(v, w);
    const list = SAY[w][bad || (F.happy ? "happy" : "ok")].filter((x) => x !== lastSay[w]);
    const t = rnd(list.length ? list : SAY[w].ok);
    lastSay[w] = t; say(w, t);
    if (w === "z") { SND.sfx("squawk", { vol: 0.35, rate: 0.95 + Math.random() * 0.15 }); hopZ(); }
  }
  function hopZ(cls) {
    const z = $("hmZh"); if (!z) return;
    const c = cls || "hop";
    z.classList.remove("hop", "peck", "dance", "shake"); void z.offsetWidth; z.classList.add(c);
    later(c === "peck" ? 1300 : c === "shake" ? 1000 : 700, () => { const x = $("hmZh"); if (x) x.classList.remove(c); });
  }

  // ---------------- нажатия ----------------
  function onClick(e) {
    const b = e.target.closest("[data-h]"); if (!b) return;
    const v = b.dataset.v;
    switch (b.dataset.h) {
      case "close": closeOv(); close(); break;   // «✕ Закрыть» — сразу из «Дома» (кнопка «Назад» Телеграма идёт по шагам: фото, меню, окно)
      case "ov": closeOv(); SND.sfx("flip", { vol: 0.4 }); break;
      case "who": if (v !== who) { who = v; menu = false; drawStats(); drawActs(); SND.sfx("click", { vol: 0.35 }); } break;
      case "tap": tapChar(v); break;
      case "a": act(v, b); break;
    }
  }
  // нажали на Клаву или Жору: спящий просыпается, остальные отвечают по настроению
  function tapChar(w) {
    if (who !== w) { who = w; menu = false; drawStats(); drawActs(); }
    if (wake(w)) {
      api.haptic("light");
      if (w === "k") { kFace("yawn", 1600); say("k", "Ой… я проснулась!"); SND.sfx("pop", { vol: 0.5 }); }
      else { say("z", "Пр-р-роснулся!"); SND.sfx("squawk"); hopZ(); }
      afterChange(); return;
    }
    api.haptic("light");
    if (w === "z") { talk("z"); return; }
    const K = flags(cur(), "k");
    SND.sfx("smooch", { vol: 0.45 });
    kFace(K.sad ? "shy" : K.tired ? "yawn" : K.hungry ? "hungry" : "happy", 1300);
    fx($("hmKl"), ["💖", "✨", "💕"], 5);
    talk("k");
  }
  // после любого действия: шкалы, кнопки, подсказка, «Счастливый день»
  function afterChange() { memo = null; updLikes(); drawStats(); drawActs(); drawTip(); sig = sigOf(); drawZh(); checkHappy(); if (api.cared) api.cared(); }
  const lock = (ms) => { busy = Date.now() + ms; };
  const locked = () => busy && Date.now() < busy;
  function act(a, el) {
    if (a === "album") return album();
    if (a === "day") {
      SND.sfx("click", { vol: 0.35 });
      api.toast(happyDone() ? "🌞 Счастливый день сегодня уже был — новый завтра"
        : `🌞 Счастливый день: все 8 шкал Клавы и Жоры от 80% → +${HAPPY_BONUS}\u00a0❤️ раз в сутки. Сейчас ${happyN(cur())}\u00a0из\u00a08`);
      return;
    }
    if (a === "feed") { menu = true; drawActs(); SND.sfx("flip", { vol: 0.4 }); return; }
    if (a === "back") { menu = false; drawActs(); SND.sfx("click", { vol: 0.35 }); return; }
    if (locked()) return;
    const v = cur();
    switch (a) {
      case "eat": return eat(FOOD.find((f) => f.id === el.dataset.f));
      case "bath": return bath();
      case "sleep": return sleep(who);
      case "dance":   // сил меньше 15% — не танцует (а спящую ради танцев не будим: пусть наберётся сил)
        if (v.k.energy < 15) { refuse("k", v.ks ? "💤 Клава спит — пусть наберётся сил" : "Клава устала — сначала поспать", "Сил нет… Поспать бы"); return; }
        return dance();
      case "selfie": return selfie();
      case "mirror": return mirror();
      case "seeds": case "berries": return zfeed(a);
      case "zbath": return zbath();
      case "play":
        if (v.z.energy < 15) { refuse("z", v.zs ? "💤 Жора спит — пусть наберётся сил" : "Жора устал — сначала поспать", "Устал! Спать!"); return; }
        return play();
    }
  }
  // отказ: тост и (если не спит) жалоба, вздох или встряхнулся
  function refuse(w, toast, line) {
    api.toast(toast); api.haptic("error"); SND.sfx("boing", { vol: 0.4 });
    if (cur()[w + "s"]) return;
    say(w, line);
    if (w === "k") kFace("tired", 1400); else hopZ("shake");
  }
  // спящий просыпается, если с ним что-то делают (кроме альбома)
  function wakeFor(w) { if (cur()[w + "s"]) { change((x, c) => { c[w + "sleep"] = null; }); return true; } return false; }

  // ---- Клава ----
  function eat(f) {
    if (!f) return;
    if (cur().k.food >= 95) { say("k", "Я сыта! Потом!"); kFace("smile", 1200); SND.sfx("boing", { vol: 0.35 }); return; }
    if (!api.spendLikes(f.cost)) return;
    wakeFor("k");
    change((v) => { v.k.food += f.food; v.k.mood += f.mood; });   // сразу: ❤️ списаны — шкалы выросли, что бы ни было дальше
    menu = false; afterChange(); lock(700);
    SND.sfx("crinkle"); later(350, () => SND.sfx("gulp")); later(800, () => SND.sfx("gulp", { rate: 1.15 }));
    if (f.id === "cake") SND.voice("k_yay", 0.5);
    say("k", f.id === "cake" ? "Ура! Тортик!" : f.id === "pancakes" ? "Блинчики! Ням!" : "Ням-ням! Хрум!");
    flyFood(f.i); kFace("happy", 1500); api.haptic("success");
  }
  function bath() {
    wakeFor("k");
    change((v) => { v.k.clean = 100; });
    afterChange(); lock(600);
    say("k", "Чистота — залог красоты!"); kFace("shine", 2600);
    bubbles($("hmKl"), 3000); SND.sfx("magic", { vol: 0.5 });
    for (let i = 0; i < 6; i++) later(250 + i * 450, () => SND.sfx("pop", { vol: 0.3, rate: 0.9 + Math.random() * 0.5 }));
    api.haptic("success");
  }
  function sleep(w) {
    const v = cur();
    if (v[w + "s"]) {   // кнопка «Разбудить»
      wake(w); afterChange();
      if (w === "k") { kFace("yawn", 1500); say("k", "Ой… доброе утро!"); } else { say("z", "Пр-р-роснулся!"); hopZ(); }
      SND.sfx("pop", { vol: 0.5 }); return;
    }
    if (v[w].energy >= 90) { say(w, w === "k" ? "Спать? Я полна сил!" : "Не хочу спать! Игр-р-рать!"); if (w === "z") hopZ(); SND.sfx("boing", { vol: 0.35 }); return; }
    change((x, c, t) => { c[w + "sleep"] = { from: t, until: t + NAP }; });
    afterChange(); drawKl();
    if (w === "k") say("k", "Спокойной ночи…"); else say("z", "Спокойной ночи, Жор-р-ра…");
    SND.sfx("whoosh", { vol: 0.35 }); api.haptic("light");
  }
  function dance() {
    wakeFor("k");
    change((v) => { v.k.mood += 20; v.k.energy -= 10; v.k.clean -= 8; });   // сразу; дальше — только танец
    afterChange(); lock(4600);
    SND.voice("k_dance"); say("k", "Танцуем!");
    later(700, () => {
      SND.loop("disco");
      const kl = $("hmKl"), zz = $("hmZh"), zAwake = !cur().zs;
      if (kl) kl.classList.add("dance"); if (zz && zAwake) zz.classList.add("dance");
      kFace("happy", 4000);
      let n = 0;
      const iv = setInterval(() => { fx($("hmKl"), ["🎵", "🎶", "✨", "💖"], 2); if (++n % 2) api.haptic("light"); }, 450);
      timers.push(iv);
      later(3900, () => {
        clearInterval(iv); SND.loop(null);
        const k2 = $("hmKl"), z2 = $("hmZh");
        if (k2) k2.classList.remove("dance"); if (z2) z2.classList.remove("dance");
        const wed = S().scene === "wedding";
        if (zAwake) { SND.voice(wed ? "z_gorko" : "z_beauty"); say("z", wed ? "Горько! Горько!" : "Красота! Красота!"); hopZ(); }
        busy = 0;
      });
    });
  }
  function selfie() {
    wakeFor("k");
    const s = S();
    if (!s.home || typeof s.home !== "object") s.home = { food: 70, foodAt: Date.now(), mood: 70, moodAt: Date.now(), photos: [], happyDay: null };
    if (!Array.isArray(s.home.photos)) s.home.photos = [];
    // фото — сразу в альбом (как всегда: Клава сияет, фон — её фон со сцены), потом вспышка и карточка
    const p = { o: api.opts({ mood: "sparkle" }), sc: s.scene || "room", zw: s.zhoraWear || "", t: Date.now() };
    s.home.photos.unshift(p); if (s.home.photos.length > MAX_PHOTOS) s.home.photos.length = MAX_PHOTOS;
    change((v) => { v.k.mood += 8; });
    afterChange(); lock(1700);
    SND.voice("k_selfie"); say("k", "Улыбочку!");
    later(1000, () => {
      SND.sfx("shutter"); api.haptic("light");
      const f = $("hmFlash"); if (f) { f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); }
      kFace("sparkle", 1500);
      later(600, () => { busy = 0; showPhoto(p); });
    });
  }
  function mirror() {
    wakeFor("k");
    change((v) => { v.k.mood += 5; });
    afterChange(); lock(2000);
    SND.sfx("glint"); SND.voice("k_mirror"); say("k", "Ну красотка же!"); kFace("sparkle", 1800);
    later(1700, () => { busy = 0; close(); if (api.makeup) api.makeup(); });
  }
  // ---- Жора ----
  function zfeed(id) {
    const F = ZFOOD[id];
    if (cur().z.food >= 95) { say("z", "Сыт! Сыт!"); SND.sfx("squawk"); hopZ(); return; }
    if (!api.spendLikes(F.cost)) return;
    wakeFor("z");
    change((v) => { v.z.food += F.food; v.z.mood += F.mood; });
    afterChange(); lock(700);
    SND.voice("k_feed"); say("k", id === "berries" ? "Жора, ягодки!" : "Жора, кушать!");
    seeds(id === "berries" ? "🍓" : "");
    later(700, () => { hopZ("peck"); SND.sfx("gulp"); later(450, () => SND.sfx("gulp", { rate: 1.15 })); });
    later(1500, () => { SND.voice("z_yummy"); say("z", "Вкусно! Вкусно!"); hopZ(); });
    api.haptic("success");
  }
  function zbath() {
    wakeFor("z");
    change((v) => { v.z.clean = 100; });
    afterChange(); lock(600);
    drops($("hmZh"), 2600); hopZ("shake"); say("z", "Бр-р-р! Кр-р-расота!");
    SND.sfx("squawk", { rate: 1.1 }); for (let i = 0; i < 4; i++) later(200 + i * 400, () => SND.sfx("pop", { vol: 0.3, rate: 1 + Math.random() * 0.5 }));
    api.haptic("success");
  }
  function play() {
    wakeFor("z");
    change((v) => { v.z.mood += 25; v.z.energy -= 10; });
    afterChange(); lock(1800);
    say("z", "Игр-р-рать! Игр-р-рать!"); SND.sfx("boing");
    ball(); hopZ("dance"); later(900, () => SND.sfx("boing", { rate: 1.2 }));
    later(1600, () => { hopZ(); SND.sfx("squawk"); busy = 0; });
    api.haptic("success");
  }

  // ---------------- эффекты ----------------
  function fx(host, list, n, cls) {
    if (!host) return;
    const r = host.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span"); s.className = "fx hm-fx " + (cls || ""); s.textContent = rnd(list);
      s.style.left = r.left + r.width * (0.2 + Math.random() * 0.6) + "px"; s.style.top = r.top + r.height * (0.2 + Math.random() * 0.4) + "px";
      document.body.appendChild(s);
      if (s.animate) s.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(-50%, calc(-50% - ${40 + Math.random() * 60}px)) scale(1.1)`, opacity: 0 }],
        { duration: 900 + Math.random() * 400, delay: Math.random() * 200, easing: "ease-out", fill: "forwards" });
      setTimeout(() => s.remove(), 1500);
    }
  }
  // мыльные пузыри над Клавой (3 с)
  function bubbles(host, ms) {
    if (!host) return;
    const r = host.getBoundingClientRect(), end = Date.now() + ms;
    const one = () => {
      if (Date.now() > end || !isOpen()) return;
      const b = document.createElement("i"); b.className = "hm-bub hm-fx";
      const sz = 12 + Math.random() * 22;
      b.style.cssText = `left:${r.left + r.width * (0.15 + Math.random() * 0.7)}px;top:${r.top + r.height * (0.35 + Math.random() * 0.5)}px;width:${sz}px;height:${sz}px`;
      document.body.appendChild(b);
      if (b.animate) b.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 0 }, { opacity: 1, offset: 0.15 },
        { transform: `translate(calc(-50% + ${Math.random() * 40 - 20}px), calc(-50% - ${70 + Math.random() * 90}px)) scale(1)`, opacity: 0 }],
        { duration: 1400 + Math.random() * 700, easing: "ease-out", fill: "forwards" });
      setTimeout(() => b.remove(), 2200);
      later(90, one);
    };
    one();
  }
  // брызги над Жорой
  function drops(host, ms) {
    if (!host) return;
    const r = host.getBoundingClientRect(), end = Date.now() + ms;
    const one = () => {
      if (Date.now() > end || !isOpen()) return;
      const d = document.createElement("i"); d.className = "hm-drop hm-fx";
      d.style.cssText = `left:${r.left + r.width * (0.1 + Math.random() * 0.8)}px;top:${r.top - 10}px`;
      document.body.appendChild(d);
      if (d.animate) d.animate([{ transform: "translate(-50%,0) scale(.7)", opacity: 0 }, { opacity: 1, offset: 0.2 },
        { transform: `translate(-50%, ${r.height * 0.8}px) scale(1)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: "ease-in", fill: "forwards" });
      setTimeout(() => d.remove(), 1100);
      later(70, one);
    };
    one();
  }
  // еда подлетает ко рту Клавы и «съедается»
  function flyFood(icon) {
    const k = $("hmKl"), svg = k && k.querySelector("svg"); if (!svg) return;
    const r = svg.getBoundingClientRect(), x = r.left + r.width * 0.5, y = r.top + r.height * ((640 + 170) / 1490);
    const s = document.createElement("span"); s.className = "fx hm-fx hm-food"; s.textContent = icon;
    s.style.left = x + "px"; s.style.top = y + "px"; document.body.appendChild(s);
    if (s.animate) s.animate([{ transform: "translate(-50%, 60px) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.25)", opacity: 1, offset: 0.35 },
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.6 }, { transform: "translate(-50%,-50%) scale(.2)", opacity: 0 }],
      { duration: 1100, easing: "ease-in-out", fill: "forwards" });
    setTimeout(() => s.remove(), 1200);
    later(700, () => fx($("hmKl"), ["💖", "✨"], 3));
  }
  function seeds(icon) {
    const box = $("hmSeeds"); if (!box) return;
    for (let i = 0; i < 9; i++) {
      const s = document.createElement("i"); s.style.left = 20 + Math.random() * 60 + "%"; s.style.animationDelay = Math.random() * 0.35 + "s";
      if (icon && i % 3 === 0) { s.className = "b"; s.textContent = icon; }
      box.appendChild(s); setTimeout(() => s.remove(), 1500);
    }
  }
  function ball() {
    const room = $("hmRoom"); if (!room) return;
    const b = document.createElement("span"); b.className = "hm-ball"; b.textContent = "🎾";
    room.appendChild(b); setTimeout(() => b.remove(), 1700);
  }

  // ---------------- альбом и фото ----------------
  let ov = null;
  const dateText = (t) => new Date(t).toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
  const photo = (p) => `<div class="sl-ph"><div class="ph-bg">${KS.svg(p.sc, { still: true })}</div>
    <div class="ph-k">${A.klavaSVG(p.o)}</div><div class="ph-z">${A.zhoraSVG(p.zw)}</div></div>`;
  function overlay(html) {
    closeOv();
    ov = document.createElement("div"); ov.className = "sl-ov hm-ov"; ov.innerHTML = html;
    scr.querySelector(".hm-in").appendChild(ov);
  }
  function closeOv() { if (ov) { ov.remove(); ov = null; return true; } return false; }
  function showPhoto(p) {
    if (!isOpen()) return;
    overlay(`<div class="sl-pol big">${photo(p)}<div class="sl-cap">Клава и Жора · ${dateText(p.t)}</div></div>
      <button class="btn big" data-h="ov">В альбом ✓</button>`);
  }
  function album() {
    const H = S().home, ph = H && Array.isArray(H.photos) ? H.photos : [];
    overlay(`<div class="sl-card"><div class="big-t">📔 АЛЬБОМ</div>
      ${ph.length ? `<div class="sl-alb">${ph.map((p) => { try { return `<div class="sl-pol">${photo(p)}<div class="sl-cap">${dateText(p.t)}</div></div>`; } catch (e) { return ""; } }).join("")}</div>`
        : `<div class="sub">Пока пусто — сделай селфи 🤳</div>`}
      <div class="fine">Хранятся последние ${MAX_PHOTOS} фото</div>
      <button class="btn big" data-h="ov">Закрыть</button></div>`);
    SND.sfx("flip", { vol: 0.5 });
  }

  window.addEventListener("resize", () => { if (isOpen()) { drawStats(); placeSay("k"); placeSay("z"); } });

  // до init (или если что-то сломалось) — всё хорошо: игра рисует Клаву и Жору как всегда
  const safe = (f, d) => (...a) => { if (!api) return d; try { return f(...a); } catch (e) { console.error(e); return d; } };
  window.KlavaHome = {
    init: (a) => { api = a; }, open, close, isOpen, refresh,
    now: safe(() => cur(), null), face: safe(face, null), zh: safe(zh, null), sig: safe(sigOf, ""), badge: safe(badge, []), zhSay: safe(zhSay, null),
    wake: safe(wake, false), checkHappy: safe(checkHappy, false),
    asleep: safe((w) => !!cur()[w + "s"], false),
    need: safe((w, n) => cur()[w][n], 100),
    flags: safe((w) => flags(cur(), w), { sleep: false, hungry: 0, tired: 0, dirty: 0, sad: 0, happy: false }),
    // облачко в открытом «Доме»: KlavaHome.say("z", "Кр-р-расота!")
    say: safe((w, text) => { if (isOpen() && (w === "k" || w === "z")) say(w, text); }, undefined),
    // для тестов и миграции: чистый расчёт и починка сохранения
    sim, fix, RATE, NAP,
  };
})();

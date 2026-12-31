// «История Клавы»: десять коротких серий с выбором. Первая открыта сразу, следующая — на каждых 10% вау, одна в игровые сутки бесплатно,
// следующая сразу — за 💎. Клава на экране — та, которую сделал игрок, герои — какими он их сделал в «Героях».
// S.story = { ep: { номер серии: выбор 1 или 2 }, day: игровые сутки последней, alt: { номер: 1 — посмотрела и другой вариант } }
(function () {
  "use strict";
  const NEXT = 15, ALT = 5, N = 10, GIFT = (n) => 100 + 50 * (n - 1);   // ❤️ за серию; за последнюю ещё билет
  const need = (n) => (n - 1) * 10;   // с какого «вау» открывается серия: первая — сразу (с января 2027; раньше с 10%), дальше — каждые 10%
  // Реплика: [кто, текст, настроение Клавы]. Вместо реплики можно поставить функцию от прежних выборов p: она вернёт реплику или null
  const EP = [
    { t: "Золотые буквы", bg: "room", who: "misha", l: [
        ["", "Вечер. В дверь звонят. Клава открывает в тапках-зайцах."],
        ["misha", "Доставка! Конверт. Я старался не мять, тут золотые буквы."],
        ["klava", "Это мне? А от кого?", "wow"],
        ["zhora", "Жених! Жених!"],
        ["klava", "Стас женится. И зовёт меня на свадьбу. По-дружески.", "wide"],
        ["misha", "По-дружески бывших на свадьбу не зовут."],
        ["klava", "Тут ещё приписка мелкими буквами. «Можешь не наряжаться».", "sad"]],
      q: "Что сделать с приглашением?", a: [
        { t: "Пойду. И наряжусь!", l: [["klava", "Миша, стой! Ручка есть?", "sly"], ["misha", "Есть. Только пишите разборчиво."], ["klava", "«Приду. Наряжусь. Клава».", "happy"]] },
        { t: "Порвать на кусочки", l: [["klava", "Вот так. И ещё раз. А букву «С» — отдельно.", "sly"], ["zhora", "Придём! Придём!"], ["misha", "Ой. Он это в рацию крикнул. Диспетчер уже передал ответ."]] }],
      e: [["klava", "Тридцать дней. Мне нужны ножницы, крем и чудо.", "wide"], ["zhora", "Зоя! Зоя!"]],
      ask: "Клаву позвал на свадьбу бывший и приписал: «Можешь не наряжаться». Пойти или порвать приглашение?" },
    { t: "Сантиметр", bg: "salon", who: "zoya", l: [
        ["zoya", "Садись, Клавдия. Кто тебя стриг?"],
        ["klava", "Я сама. На кухне. Свет отключили.", "shy"],
        ["zoya", "Оно и видно. Тут палочка для суши."],
        ["klava", "Я её с весны ищу!", "wow"],
        ["zoya", "Могу сделать чёлку. Могу только кончики. Решай, у меня чайник кипит."],
        ["klava", "Баб Зой, а если мне не пойдёт?", "sad"],
        ["zoya", "Волосы отрастут. А бывший обратно не отрастёт."]],
      q: "Доверить бабе Зое чёлку?", a: [
        { t: "Режь, баб Зой!", l: [["zoya", "Глаза закрой. И рот закрой, туда летит."], ["klava", "Ой… А я ничего так!", "happy"], ["zhora", "Ничего так! Ничего так!"]] },
        { t: "Только кончики!", l: [["zoya", "Кончики так кончики. Сантиметр."], ["", "Через минуту на полу лежит половина гнезда."], ["klava", "Баб Зой, это сантиметр?!", "wide"], ["zoya", "У меня сантиметр ещё бабушкин."]] }],
      e: [["zoya", "Посиди под феном. Ко мне сейчас блондинка придёт, к свадьбе готовится."], ["klava", "К какой ещё свадьбе?", "wide"]],
      ask: "Баба Зоя предлагает Клаве чёлку, а чайник уже кипит. Соглашаться или только кончики?" },
    { t: "Блондинка на три часа", bg: "salon", who: "snezhana", l: [
        ["snezhana", "Мне укладку как у звезды. На свадьбе будет бывшая жениха."],
        ["zoya", "Клавдия, под феном дыши потише."],
        ["snezhana", "Говорят, она такая, что её в автобусе приняли за мешок с вещами."],
        ["klava", "Это было один раз! И зимой…", "shy"],
        ["snezhana", "Девушка, вы что-то сказали? Ой, а кожа у вас какая хорошая!"],
        ["zoya", "Вот и поговорите. А я за чаем."]],
      q: "Снежана не узнала Клаву. Что сделать?", a: [
        { t: "Признаться", l: [["klava", "Очень приятно. Мешок с вещами — это я.", "sly"], ["snezhana", "Вы?.. А какой у вас крем?"], ["klava", "Обида и баба Зоя. Два раза в день.", "happy"]] },
        { t: "Молчать и слушать", l: [["klava", "А жених у вас хороший?", "shy"], ["snezhana", "Хороший. Только телефон прячет. Говорит, сюрприз."], ["klava", "И часто у него сюрпризы?", "sly"], ["snezhana", "Каждый вечер."]] }],
      e: [["snezhana", "Знаете, что странно? Он велел поставить в зале ещё один стул. Прямо напротив себя."], ["klava", "Для кого?", "wide"]],
      ask: "Невеста бывшего сидит рядом с Клавой в салоне и не знает, кто она. Признаться или промолчать?" },
    { t: "Проверка звука", bg: "park", who: "misha", l: [
        ["misha", "Раз-раз. Клава, отойди от колонки, там бас."],
        ["zhora", "Бас! Бас!"],
        ["", "Жора уже сидит внутри колонки."],
        ["klava", "Миш, ты же курьер.", "wow"],
        ["misha", "Днём курьер. А вечером я тот, из-за кого соседи стучат по батарее."],
        ["misha", "Меня зовут играть на свадьбе. Платят хорошо. Но это та самая свадьба."],
        ["misha", "Я ещё не ответил. Хотел сначала тебя спросить."]],
      q: "Мише играть на свадьбе Стаса?", a: [
        { t: "Да! Свой человек за пультом", l: [["klava", "Соглашайся. И включи что-нибудь, когда я войду.", "sly"], ["misha", "Что включить?"], ["klava", "То, под что люди роняют вилки.", "happy"]] },
        { t: "Нет, пусть танцуют под телефон", l: [["misha", "Всё, написал «нет»."], ["", "Телефон тут же пищит."], ["misha", "Они добавили денег. И просят привезти попугая: гости хотят фото."], ["zhora", "Жора согласен! Жора согласен!"]] }],
      e: [["misha", "Потанцуем? Это проверка звука."], ["klava", "Точно проверка звука?", "shy"], ["misha", "Нет."]],
      ask: "Мишу зовут диджеем на свадьбу Клавиного бывшего. Соглашаться ему или нет?" },
    { t: "Девушка, мы знакомы?", bg: "cafe", who: "stas", l: [
        ["", "Кофейня. Клава берёт капучино. За спиной знакомый голос."],
        ["stas", "Девушка, у вас свободно? Таким глазам нельзя сидеть одним."],
        ["klava", "Три года вместе. Он меня не узнал.", "wide"],
        ["stas", "Мы раньше не встречались?"],
        ["klava", "Может, в прошлой жизни.", "sly"],
        ["stas", "Я вообще-то почти женат. Но кофе же не считается?"],
        ["zhora", "Считается! Считается!"],
        ["stas", "У вас сумка разговаривает."]],
      q: "Стас просит номер телефона. Что ответить?", a: [
        { t: "«Стас, это я»", l: [["klava", "Здравствуй, Стас. Приглашение получила.", "sly"], ["stas", "К… Клава?!"], ["zhora", "Кофе на брюках! Кофе на брюках!"]] },
        { t: "Дать номер бабы Зои", l: [["klava", "Записывайте. Звоните после десяти, я ложусь поздно.", "wink"], ["", "22:05. У бабы Зои звонит телефон."], ["zoya", "Алло, милок! Конечно, приходи. Бигуди свои принесёшь?"]] }],
      e: [["klava", "Жора, знаешь, что странно? У меня даже руки не дрожат.", "happy"], ["zhora", "Кр-р-расотка!"]],
      ask: "Бывший не узнал Клаву и просит у неё телефончик! Признаться или дать номер бабы Зои?" },
    { t: "2:14", bg: "city", who: "misha", l: [
        ["", "Ночь. 2:14. На тумбочке светится телефон."],
        ["klava", "«Помнишь, как мы смеялись?» Без подписи. И так ясно, кто.", "sad"],
        ["zhora", "Спать! Спать!"],
        ["klava", "«Кажется, я ошибся». Печатает… Печатает… Перестал.", "wide"],
        ["klava", "Год назад я бы уже бежала к нему. В тапках.", "sad"],
        ["", "Под окном звякает велосипед."],
        ["misha", "Клава, не спишь? У меня заказ отменили. Две пиццы. Горячие."]],
      q: "Что сделает Клава?", a: [
        { t: "Ответит Стасу", l: [["klava", "Пишу: «Помню. Особенно как смеялся ты». Точка.", "sly"], ["zhora", "Точка! Точка!"], ["klava", "Миш, я спускаюсь!", "happy"]] },
        { t: "Выключит телефон — и за пиццей", l: [["misha", "Тебе с грибами или с ананасами?"], ["klava", "Мне с тишиной.", "shy"], ["misha", "Тишина бесплатно. За счёт заведения."]] }],
      e: [["misha", "Слушай, а почему у вас из окна дым?"], ["klava", "Это баба Зоя. Она обещала погладить моё платье…", "wide"]],
      ask: "Два часа ночи, бывший пишет Клаве «Помнишь, как мы смеялись?» Ответить ему или выключить телефон?" },
    { t: "Дырка в форме утюга", bg: "room", who: "zoya", l: [
        ["zoya", "Клавдия, ты только не садись. Нет, лучше сядь."],
        ["klava", "Баб Зой, почему пахнет костром?", "wide"],
        ["zoya", "Платье проветривается. Через дырку."],
        ["klava", "Она в форме утюга!", "wow"],
        ["zoya", "Зато ровная. Сорок лет стажа."],
        ["klava", "До свадьбы пять дней…", "sad"],
        ["zoya", "Могу закрыть бантом. А могу отрезать, и будет мини."]],
      q: "Как спасти платье?", a: [
        { t: "Большой бант!", l: [["zoya", "Бант так бант. А из чего?"], ["klava", "Из штор?", "sly"], ["zoya", "Из моих?!"], ["zhora", "Кр-р-расиво!"]] },
        { t: "Режем в мини!", l: [["zoya", "Держись за стул. Режу."], ["klava", "Баб Зой, это уже не мини. Это шарф.", "wide"], ["zoya", "Значит, будет шарф. А платье купим новое, я с пенсии отложила."], ["klava", "Баб Зой…", "shy"]] }],
      e: [["", "Утро. Клетка открыта. В клетке одно перо."], ["klava", "Жора?.. ЖОРА!", "wide"]],
      ask: "Баба Зоя прожгла Клаве платье за пять дней до свадьбы! Зашить бантом или отрезать в мини?" },
    { t: "Птица принимает", bg: "park", who: "misha", l: [
        ["klava", "Он маленький! Он голубей боится!", "sad"],
        ["misha", "Я весь город объехал. Говорят, в парке какая-то птица гадает за семечки."],
        ["zhora", "Замуж! Скоро замуж! Следующий!"],
        ["klava", "Это он.", "wow"],
        ["misha", "К нему очередь. Человек тридцать."],
        ["zhora", "Жора занят! Запись с утра!"]],
      q: "Как вернуть Жору домой?", a: [
        { t: "Встать в очередь", l: [["klava", "Здравствуйте, птица. Что меня ждёт?", "sly"], ["zhora", "Дом. Ужин. Жора скучал."], ["misha", "Вот теперь и я верю в гадания."]] },
        { t: "Подкупить клубникой", l: [["misha", "Клубника! Свежая клубника!"], ["zhora", "Приём окончен! Все свободны!"], ["klava", "Продал нас за ягоду. Весь в меня.", "laugh"]] }],
      e: [["zhora", "Снежана плачет! Снежана плачет!"], ["klava", "Откуда ты знаешь?", "wow"], ["zhora", "Была на приёме!"]],
      ask: "Жора сбежал и гадает людям за семечки. Встать к нему в очередь или подкупить клубникой?" },
    { t: "Чай на троих", bg: "newyear", who: "snezhana", l: [
        ["", "Вечер перед свадьбой. На пороге Снежана, тушь по щекам."],
        ["snezhana", "Можно к вам? Мне больше не к кому. Смешно, да?"],
        ["klava", "Нет. Заходи.", "sad"],
        ["snezhana", "Я открыла его телефон. Он кому-то писал ночью: «Помнишь, как мы смеялись»."],
        ["klava", "2:14. Я помню.", "wide"],
        ["snezhana", "Ты знаешь, кому?"]],
      q: "Сказать Снежане правду?", a: [
        { t: "Показать сообщение", l: [
          (p) => p[6] === 1 ? ["klava", "Мне. Вот. И вот что я ответила: «Помню. Особенно как смеялся ты».", "sad"] : ["klava", "Мне. Вот, читай. Я не ответила, я ушла за пиццей.", "sad"],
          ["snezhana", "«Кажется, я ошибся»… Он и мне так писал. Слово в слово."], ["zoya", "Девочки, чай стынет."]] },
        { t: "«Спроси у него сама»", l: [["klava", "Это его слова. Пусть он их и объясняет.", "sad"], ["snezhana", "Ты могла меня сейчас добить. Почему не стала?"], ["klava", "Меня добивали. Мне не понравилось.", "sad"]] }],
      e: [["snezhana", "А я ведь тебе завидовала. У тебя Жора. И баба Зоя. И этот, с велосипедом."], ["zoya", "Ешьте варенье. Завтра всем нужны силы."]],
      ask: "К Клаве пришла невеста бывшего вся в слезах и спрашивает, кому он пишет по ночам. Сказать правду?" },
    { t: "Та самая свадьба", bg: "wedding", who: "stas", l: [
        (p) => p[4] === 1 ? ["", "Двери открываются. Миша включает ту самую музыку. Кто-то роняет вилку."] : ["", "Двери открываются. За пультом Миша, рядом Жора в бабочке: гости просили попугая."],
        ["zhora", "Клава — красавица!"],
        (p) => p[5] === 1 ? ["stas", "Клава… Ты пришла?!"] : ["stas", "Клава?.. Это… ты?!"],
        (p) => p[1] === 1 ? ["klava", "Я же написала: «Приду. Наряжусь».", "sly"] : ["klava", "Ты писал: «Можешь не наряжаться». Я решила не слушать.", "sly"],
        ["snezhana", "Стас, у меня вопрос. При всех. Кому ты писал в 2:14?"],
        ["stas", "Зай, это… по работе."],
        ["zhora", "«Помнишь, как мы смеялись»! По работе! По работе!"]],
      q: "Весь зал смотрит на Клаву. Что она сделает?", a: [
        { t: "Скажет тост", l: [["klava", "За всех, кого бросили. И кто не бросил себя.", "happy"], ["snezhana", "Горько. Мне. А тебе — ура!"], ["zoya", "Умница, Клавдия. И спину держит!"]] },
        { t: "Позовёт Мишу танцевать", l: [["klava", "Миш, проверка звука?", "wink"], ["misha", "Нет."], ["zhora", "Горько! Горько!"], ["zoya", "Рано! Дай людям потанцевать."]] }],
      e: [["zoya", "Клавдия, дело есть. Салон мой старый помнишь? Забирай."], ["klava", "Баб Зой, там же потолок падает!", "wow"], ["zoya", "Так и ты у меня была не подарок."]],
      ask: "Клава вошла в зал, и её бывший онемел. Сказать тост или позвать Мишу танцевать?" },
  ];
  const NAME = { klava: "Клава", zoya: "Баба Зоя", zhora: "Жора", stas: "Стас", snezhana: "Снежана", misha: "Миша" };
  const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const int = (x) => Math.max(0, Math.floor(Number(x) || 0));
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let api = null;

  // ---------------- сохранение: чистые функции ----------------
  function fix(h) {
    if (!isObj(h)) return undefined;
    const n = Object.assign({}, h, { ep: {}, alt: {}, day: int(h.day) });
    if (isObj(h.ep)) for (let i = 1; i <= N; i++) if (h.ep[i] === 1 || h.ep[i] === 2) n.ep[i] = h.ep[i];
    if (isObj(h.alt)) for (let i = 1; i <= N; i++) if (h.alt[i]) n.alt[i] = 1;
    return n;
  }
  const prog = (h) => (isObj(h) && isObj(h.ep) ? Object.keys(h.ep).length : 0);
  function merge(dst, src, give) {   // серии из обеих копий вместе; выбор — как в этой; за серию, которой здесь не было, — её ❤️ и билет
    const a = fix(src.story); if (!a) return 0;
    const b = dst.story = fix(dst.story) || { ep: {}, alt: {}, day: 0 }; let n = 0;
    for (const k in a.ep) if (!b.ep[k]) { b.ep[k] = a.ep[k]; n++; give(0, GIFT(+k)); if (+k === N) dst.tickets = (Number(dst.tickets) || 0) + 1; }
    for (const k in a.alt) b.alt[k] = 1;
    b.day = Math.max(b.day, a.day);
    return n;
  }
  const st = () => { const s = api.S(); if (!isObj(s.story) || !isObj(s.story.ep)) s.story = fix(s.story) || { ep: {}, alt: {}, day: 0 }; return s.story; };
  const seenN = () => { let n = 0; const e = (api.S().story || {}).ep || {}; while (e[n + 1]) n++; return n; };   // сколько серий пройдено подряд
  // что со следующей: free — можно сейчас, pay — уже смотрела сегодня (за 💎), wow — не хватает вау, end — все
  function next() {
    const n = seenN() + 1; if (n > N) return { n: N + 1, st: "end" };
    if (api.wow() < need(n)) return { n, st: "wow" };
    return { n, st: (api.S().story || {}).day === api.day() ? "pay" : "free" };
  }
  const ready = () => !!api && next().st === "free";

  // ---------------- карточка и кружок ----------------
  function card() {   // во вкладке «Игры»
    const x = next(), e = EP[x.n - 1], line = x.st === "end" ? "Все десять серий пройдены. Можно пересмотреть и узнать, что было бы иначе"
      : x.st === "wow" ? `Серия ${x.n} откроется на ${need(x.n)}% вау, сейчас ${api.wow()}%` : x.st === "pay" ? `Серия ${x.n} «${e.t}» — завтра. Или прямо сейчас за ${NEXT} 💎` : `Серия ${x.n} «${e.t}» ждёт. Как поступит Клава, решаешь ты`;
    return `<div class="gcard wide gw-st" data-act="story">${x.st === "free" ? `<span class="gw-new">${x.n === 1 ? "NEW" : "НОВАЯ СЕРИЯ"}</span>` : ""}
      <div class="gw-art"><i>📖</i></div>
      <div class="gw-t"><b>История Клавы</b><div class="sub">${line}</div>
        <div class="gw-ft"><button class="btn ready" data-act="story">${x.st === "free" ? "▶ Смотреть" : "Открыть"}</button><span class="gw-m">📖 ${Math.min(N, x.n - 1)} из ${N}</span></div></div></div>`;
  }
  const chip = () => (api && !api.frozen() && ready() ? `<button class="st-chip" data-act="story">📖 Серия ${next().n}</button>` : "");

  // ---------------- список серий ----------------
  function list() {
    const x = next(), h = api.S().story || { ep: {} };
    const rows = EP.map((e, i) => { const n = i + 1, c = (h.ep || {})[n], cur = n === x.n;
      const right = c ? `<button class="btn mini" data-act="storyRe" data-v="${n}">Ещё раз</button>` : cur && x.st === "free" ? `<button class="btn mini ready" data-act="storyGo">▶ Смотреть</button>`
        : cur && x.st === "pay" ? `<button class="btn mini gl" data-act="storyPay">Сейчас · ${NEXT} 💎</button>` : `<span class="tag">${api.wow() >= need(n) ? "по очереди" : `🔒 ${need(n)}% вау`}</span>`;
      return `<div class="sy-r ${c ? "ok" : cur && x.st !== "wow" ? "cur" : "no"}"><em>${n}</em><span><b>${c || cur ? e.t : "?"}</b>${c ? `<small>Твой выбор: ${esc(e.a[c - 1].t)}</small>` : cur && x.st === "pay" ? "<small>бесплатно — завтра</small>" : ""}</span>${right}</div>`; }).join("");
    api.modal(`<div class="sy-lm"><div class="big-t">ИСТОРИЯ КЛАВЫ</div><div class="sub">Каждые 10% вау — новая серия. Одна в день бесплатно, а как поступит Клава, решаешь ты</div>${rows}
      ${x.st === "end" ? `<div class="sub">Продолжение истории — в главе 2 «Салон Клавы» 💈</div>` : ""}<button class="btn link" data-act="close">Закрыть</button></div>`);
  }

  // ---------------- показ серии ----------------
  let P = null;   // { n, e, L — реплики, i, mode: play | ask | tail | end, c — выбор, re — пересмотр, alt — другой вариант }
  const $ = (id) => document.getElementById(id);
  const isOpen = () => !!P;
  function play(n, re, alt) {
    const e = EP[n - 1]; if (!e) return;
    close(true); api.closeModal();
    const el = document.createElement("div"); el.id = "story"; el.className = "story";
    el.innerHTML = `<div class="sy-bg">${api.sceneSVG(e.bg)}</div><div class="sy-top"><b>Серия ${n} · ${e.t}</b><button class="sy-x" data-act="storyX" aria-label="Закрыть">✕</button></div>
      <div class="sy-kl" id="syKl"></div><div class="sy-ch" id="syCh"></div><div class="sy-box" id="syBox"></div>`;
    document.body.appendChild(el); document.body.classList.add("gs-on"); back(true);
    P = { n, e, L: e.l, i: -1, mode: "play", c: 0, re: !!re, alt: !!alt, who: "", mood: "" };
    if (alt) { P.c = 3 - (st().ep[n] || 1); P.mode = "tail"; P.L = e.a[P.c - 1].l; }
    api.sfx("whoosh"); step();
  }
  const lineOf = (x) => (typeof x === "function" ? x(st().ep) : x);
  function step() {
    if (!P) return;
    let x = null; while (!x && ++P.i < P.L.length) x = lineOf(P.L[P.i]);
    if (!x) return P.mode === "play" ? ask() : end();
    say(x);
  }
  function klava(m) { if (P.mood === m && $("syKl").firstChild) return; P.mood = m; $("syKl").innerHTML = api.klava(m || "normal"); }
  function hero(id) { if (P.who === id) return; P.who = id; const c = $("syCh"); c.className = "sy-ch " + id; c.innerHTML = id ? api.hero(id) : ""; }
  function say([who, text, m]) {
    const kl = who === "klava";
    if (kl || !$("syKl").firstChild) klava(kl ? m || "normal" : P.mood || "normal");
    if (who && !kl) hero(who); else if (!P.who) hero(P.e.who);
    $("syKl").classList.toggle("off", !!who && !kl); $("syCh").classList.toggle("off", !who || kl); $("syKl").classList.toggle("dim", !who);
    const b = $("syBox"); b.className = "sy-box" + (who ? "" : " nar") + (kl ? " me" : "");
    b.innerHTML = `${who ? `<u>${NAME[who]}</u>` : ""}<p>${esc(text)}</p><i>▼</i>`;
    b.classList.remove("in"); void b.offsetWidth; b.classList.add("in");
    if (P.i || P.mode !== "play") api.sfx(who === "zhora" ? "squawk" : "pop");
  }
  function ask() {
    if (P.re) { P.mode = "tail"; P.c = st().ep[P.n] || 1; P.L = P.e.a[P.c - 1].l.concat(P.e.e); P.i = -1; return step(); }
    P.mode = "ask"; P.at = Date.now(); api.sfx("magic");
    const b = $("syBox"); b.className = "sy-box ask in"; $("syKl").classList.remove("off", "dim"); klava("normal");
    b.innerHTML = `<p>${esc(P.e.q)}</p>${P.e.a.map((a, i) => `<button class="btn big ${i ? "dark" : ""}" data-act="storyPick" data-v="${i + 1}">${esc(a.t)}</button>`).join("")}
      <button class="btn link" data-act="storyAsk" data-v="${P.n}">💌 Спросить подругу</button>`;
  }
  function pick(c) {
    if (!P || P.mode !== "ask" || (c !== 1 && c !== 2)) return;
    const h = st(), n = P.n, s = api.S();
    if (!h.ep[n]) {   // награда — сразу с выбором: серию закрыли посередине, а ❤️ уже у игрока
      h.ep[n] = c; h.day = api.day(); s.likes += GIFT(n); if (n === N) s.tickets = (s.tickets || 0) + 1;
      api.saveNow(); api.ev(); P.got = 1;
      api.vote(n, c).then((v) => { if (P && P.n === n && v) { P.v = v; if (P.mode === "end") end(); } }).catch(() => { });
    }
    P.c = c; P.mode = "tail"; P.L = P.e.a[c - 1].l.concat(P.e.e); P.i = -1; api.haptic("light"); api.sfx("sparkle"); step();
  }
  function end() {
    if (P.mode !== "end") P.at = Date.now();
    P.mode = "end"; const n = P.n, h = st(), x = next(), a = P.e.a;
    $("syKl").classList.remove("off", "dim"); klava("happy"); $("syCh").classList.add("off");
    const v = P.v, tot = v ? v[0] + v[1] : 0, pc = tot >= 20 ? Math.round(v[P.c - 1] / tot * 100) : -1, b = $("syBox"); b.className = "sy-box ask in";
    const nx = P.alt ? "" : x.st === "end" ? (n === N ? "<small>Это была последняя серия. Дальше — глава 2 «Салон Клавы» 💈</small>" : "")
      : x.st === "pay" ? `<button class="btn big gl" data-act="storyPay">Следующая серия сейчас · ${NEXT} 💎</button><small>Бесплатно — завтра после 04:00 МСК</small>`
      : x.st === "wow" ? `<small>Серия ${x.n} откроется на ${need(x.n)}% вау. Сейчас ${api.wow()}%</small>` : `<button class="btn big" data-act="storyGo">▶ Следующая серия</button>`;
    b.innerHTML = `${P.alt ? "<p>Вот как всё могло бы быть!</p>" : `<p>${P.got ? `Серия пройдена: +${GIFT(n)} ❤️${n === N ? " и 🎫" : ""}` : "Серия закончилась"}</p>`}
      ${pc >= 0 && !P.alt ? `<div class="sy-v"><i style="width:${pc}%"></i><span>Так же решили ${pc}% игроков</span></div>` : ""}${nx}
      ${!P.alt && P.c && !h.alt[n] ? `<button class="btn big dark" data-act="storyAlt" data-v="${n}">👀 «${esc(a[2 - P.c].t)}»: что было бы? · ${ALT} 💎</button>` : ""}
      <button class="btn link" data-act="storyAsk" data-v="${n}">💌 А что выберет подруга?</button><button class="btn link" data-act="storyX">Закрыть</button>`;
    if (P.got && !P.fx) { P.fx = 1; api.confetti(40); api.haptic("success"); api.sfx("tada"); }
  }
  function close(quiet) {
    const el = $("story"); if (el) el.remove();
    if (!P) return; P = null; document.body.classList.remove("gs-on"); back(false);
    if (!quiet) { api.sfx("whoosh"); api.redraw(); if (after) { const f = after; after = null; f(); } }
  }
  // новенькая: первая серия сама, при первом входе. then — что сделать, когда серию досмотрят или закроют
  let after = null;
  function first(then) { const x = next(); if (x.st !== "free" || x.n !== 1) return false; after = then; play(1); return true; }
  const onBack = () => close();
  function back(on) { const tg = api.tg && api.tg(); if (!tg) return; try { if (on) { tg.BackButton.onClick(onBack); tg.BackButton.show(); } else { tg.BackButton.offClick(onBack); tg.BackButton.hide(); } } catch (e) { } }
  function payNext() {
    const x = next(); if (x.st === "free") return play(x.n);
    if (x.st !== "pay") return list();
    if (!api.spend(NEXT)) return close(true);   // не хватило — открылся магазин
    st().day = 0; api.saveNow(); play(x.n);
  }
  function payAlt(n) {
    const h = st(); if (!h.ep[n]) return;
    if (!h.alt[n]) { if (!api.spend(ALT)) return close(true); h.alt[n] = 1; api.saveNow(); }
    play(n, true, true);
  }
  function act(a, v) {
    if (!api || api.frozen()) return a.slice(0, 5) === "story";
    if (P && a !== "storyX" && Date.now() - (P.at || 0) < 450) return true;   // листали быстро — кнопка под пальцем ещё не нажимается
    switch (a) {
      case "story": { const x = next(); if (x.st === "free") play(x.n); else list(); return true; }
      case "storyList": list(); return true;
      case "storyGo": { const x = next(); if (x.st === "free") play(x.n); return true; }
      case "storyPay": payNext(); return true;
      case "storyRe": if (st().ep[v]) play(+v, true, false); return true;
      case "storyAlt": payAlt(+v); return true;
      case "storyPick": pick(+v); return true;
      case "storyAsk": if (EP[v - 1]) api.share(EP[v - 1].ask); return true;
      case "storyX": close(); return true;
      default: return false;
    }
  }
  document.addEventListener("click", (e) => { if (P && (P.mode === "play" || P.mode === "tail") && e.target.closest("#story") && !e.target.closest("[data-act]")) step(); });
  window.KlavaStories = { first, init: (x) => { api = x; }, fix, prog, merge, ready, next: () => next(), act, card, chip, isOpen, close: () => close(), EP, NEXT, ALT, GIFT };
})();

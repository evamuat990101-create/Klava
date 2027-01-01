// Мини-игры для заработка лайков (вкладка «Игры»). Открываются на весь экран, играть можно без ограничений.
// Каждая игра — функция (area, hud, end, api) => stop:
//   area — куда рисовать, hud.time/hud.score — строка над игрой, end({score, title, text}) — конец,
//   stop() — остановить таймеры, если игрок вышел раньше.
// Игры считают очки; в лайки они переводятся делением на RATE (3 очка = 1 ❤️).
(function () {
  "use strict";

  const RATE = 3;   // очков за 1 ❤️
  const toHearts = (p) => Math.round(p / RATE);
  const LIST = [
    { id: "zhora", icon: "🦜", name: "Жора, повтори!", desc: "Жора показывает цепочку — повтори её. С каждым разом длиннее!", maxP: 150 },
    { id: "run", icon: "🏃‍♀️", name: "Бегом на свадьбу", desc: "Клава опаздывает! Прыгай через носки Жоры и котов, лови букеты.", maxP: 180 },
    { id: "diff", icon: "🔍", name: "Найди отличия", desc: "Две Клавы в разных нарядах. Найди все отличия, пока идёт время.", maxP: 180 },
    { id: "words", icon: "📝", name: "Словечки", desc: "Собери слово из букв: косметика, свадьба, салон бабы Зои.", maxP: 180 },
    { id: "petal", icon: "🌷", name: "Смена в «Лепесток-24»", desc: "Лови заказы в цветочном киоске. Жору не трогай!", maxP: 180 },
    { id: "rain", icon: "🌸", name: "Цветочный дождь", desc: "Лови корзинкой цветы с неба. Носки Жоры и кетчуп — мимо!", maxP: 180 },
    { id: "gems", icon: "💠", name: "Кристаллики", desc: "Меняй соседние кристаллики местами: три в ряд — и они твои.", maxP: 200 },
    { id: "pairs", icon: "🃏", name: "Найди пару", desc: "Открывай карточки и запоминай, где какой наряд.", maxP: 150 },
    { id: "nails", icon: "💅", name: "Маникюр", desc: "Жми, когда кисточка над ногтем. Ровно — больше лайков.", maxP: 150 },
    { id: "cake", icon: "🎂", name: "Свадебный торт", desc: "Ставь коржи ровно друг на друга — торт на свадьбу бывшего.", maxP: 180 },
  ];
  // отличный результат: от половины этого числа — фанфары и конфетти. Потолка нет: сколько заработала, столько и забирает (с 24.12)
  LIST.forEach((g) => (g.max = toHearts(g.maxP)));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const EMOJI_FONT = "'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
  const G = {};

  // ---------- 1. Смена в «Лепесток-24»: 20 с, заказ в среднем 7,5 ❤️ ----------
  G.petal = (area, hud, end, api) => {
    const FL = ["💐", "🌹", "🌷", "🌸"], VAL = [10, 8, 6, 6];
    let left = 20, got = 0, cur = -1, isZhora = false, val = 0;
    area.innerHTML = `<div class="grid">${"<button class='cell'></button>".repeat(9)}</div>`;
    const cells = [...area.querySelectorAll(".cell")];
    hud.time(left + " с");
    const step = setInterval(() => {
      cells.forEach((c) => (c.textContent = ""));
      cur = Math.floor(Math.random() * 9); isZhora = Math.random() < 0.18;
      const f = Math.floor(Math.random() * 4); val = VAL[f];
      cells[cur].textContent = isZhora ? "🦜" : FL[f];
    }, 750);
    const timer = setInterval(() => {
      left--; hud.time(left + " с");
      if (left <= 0) { stop(); end({ score: got, title: "СМЕНА ЗАКРЫТА", text: "Римма Аркадьевна довольна" }); }
    }, 1000);
    cells.forEach((c, i) => c.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (i !== cur || !c.textContent) return;
      if (isZhora) { got = Math.max(0, got - 10); c.textContent = "💢"; api.toast("Жора съел заказ! −3 ❤️"); api.haptic("error"); }
      else { got += val; c.textContent = ""; api.haptic("light"); }   // поймала — клетка просто пустеет
      cur = -1; hud.score(got);
    }));
    function stop() { clearInterval(step); clearInterval(timer); }
    return stop;
  };

  // ---------- 2. Цветочный дождь: 30 с, корзинка ездит за пальцем ----------
  G.rain = (area, hud, end, api) => {
    const TIME = 30000;
    const W = area.clientWidth, dpr = window.devicePixelRatio || 1;
    const H = Math.max(320, Math.min(Math.round(W * 1.7), (area.clientHeight || 460) - 28));   // на весь экран
    area.innerHTML = `<canvas class="mg-canvas" style="height:${H}px"></canvas><div class="mg-tip">Води пальцем по полю — корзинка поедет за ним</div>`;
    const cv = area.querySelector("canvas"), ctx = cv.getContext("2d");
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const GOOD = [["🌸", 4, 35], ["🌷", 5, 35], ["🌹", 7, 22], ["💐", 12, 8]];   // цветок, лайки, вес
    const BAD = [["🧦", "Носок Жоры!"], ["🥫", "Кетчуп!"]];
    const pickGood = () => { let r = Math.random() * 100; for (const g of GOOD) if ((r -= g[2]) < 0) return g; return GOOD[0]; };
    const BW = 74, BY = H - 44;
    let bx = W / 2, got = 0, items = [], last = performance.now(), spawnIn = 300, left = TIME, raf = 0, flash = 0;
    const move = (e) => { const r = cv.getBoundingClientRect(); bx = Math.max(BW / 2, Math.min(W - BW / 2, e.clientX - r.left)); };
    cv.addEventListener("pointerdown", (e) => { try { cv.setPointerCapture(e.pointerId); } catch (_) { } move(e); });
    cv.addEventListener("pointermove", move);
    const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#D9F1FF"); sky.addColorStop(1, "#FFE6F2");
    function draw() {
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#BFE8B8"; ctx.fillRect(0, H - 18, W, 18);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `34px ${EMOJI_FONT}`;
      for (const it of items) ctx.fillText(it.e, it.x, it.y);
      ctx.font = `58px ${EMOJI_FONT}`; ctx.fillText("🧺", bx, BY + 4);
      if (flash > 0) { ctx.fillStyle = `rgba(232,79,94,${0.25 * flash / 300})`; ctx.fillRect(0, 0, W, H); }
    }
    function frame(now) {
      const dt = Math.min(50, now - last); last = now; left -= dt; spawnIn -= dt; flash = Math.max(0, flash - dt);
      const prog = 1 - Math.max(0, left) / TIME;
      if (spawnIn <= 0) {
        spawnIn = 900 - 250 * prog;
        const bad = Math.random() < 0.22, b = pickOne(BAD), g = pickGood();
        items.push({ x: rnd(22, W - 22), y: -20, v: (0.11 + 0.08 * prog) * (H / 400) * rnd(0.85, 1.2),
          e: bad ? b[0] : g[0], val: bad ? -10 : g[1], msg: bad ? b[1] : "" });
      }
      items = items.filter((it) => {
        it.y += it.v * dt;
        if (it.y > BY - 16 && it.y < BY + 18 && Math.abs(it.x - bx) < BW / 2 + 6) {
          if (it.val < 0) { got = Math.max(0, got + it.val); flash = 300; api.toast(it.msg + " −3 ❤️"); api.haptic("error"); } else { got += it.val; api.haptic("light"); }
          hud.score(got); return false;
        }
        return it.y < H + 30;
      });
      draw(); hud.time(Math.ceil(Math.max(0, left) / 1000) + " с");
      if (left <= 0) { stop(); end({ score: got, title: "ДОЖДЬ КОНЧИЛСЯ", text: "Полная корзина цветов" }); return; }
      raf = requestAnimationFrame(frame);
    }
    hud.time("30 с"); draw(); raf = requestAnimationFrame(frame);
    function stop() { cancelAnimationFrame(raf); }
    return stop;
  };

  // ---------- 3. Кристаллики: три в ряд, 60 с, 1 ❤️ за кристаллик ----------
  G.gems = (area, hud, end, api) => {
    const N = 7, TYPES = 6, TIME = 60000;
    area.innerHTML = `<div class="gems"></div><div class="mg-tip">Проведи по кристаллику в сторону соседа или нажми на два соседних — поменяются местами</div>`;
    const box = area.querySelector(".gems");
    const size = Math.floor(box.clientWidth / N);
    box.style.height = size * N + "px"; box.style.setProperty("--s", size + "px");
    let grid = [], busy = false, over = false, got = 0, sel = null, start = null;
    const endAt = Date.now() + TIME;
    const pos = (g, r, c, extra) => { g.r = r; g.c = c; g.node.style.transform = `translate(${c * size}px, ${r * size}px)${extra || ""}`; };
    function make(t, r, c, fromRow) {
      const node = document.createElement("div"); node.className = "gem g" + t;
      const g = { t, node }; box.appendChild(node);
      pos(g, fromRow === undefined ? r : fromRow, c); if (fromRow !== undefined) { void node.offsetWidth; pos(g, r, c); }
      return g;
    }
    const at = (r, c) => (r >= 0 && r < N && c >= 0 && c < N ? grid[r][c] : null);
    function fill() {
      box.innerHTML = ""; grid = [];
      for (let r = 0; r < N; r++) {
        grid.push([]);
        for (let c = 0; c < N; c++) {
          let t;
          do { t = Math.floor(Math.random() * TYPES); }
          while ((c >= 2 && grid[r][c - 1].t === t && grid[r][c - 2].t === t) || (r >= 2 && grid[r - 1][c].t === t && grid[r - 2][c].t === t));
          grid[r].push(make(t, r, c));
        }
      }
      if (!hasMoves()) fill();
    }
    function matches(g2) {   // клетки, которые входят в линию из 3+
      const m = new Set(), T = (r, c) => g2[r][c].t;
      for (let r = 0; r < N; r++) for (let c = 0; c < N - 2; c++) if (T(r, c) === T(r, c + 1) && T(r, c) === T(r, c + 2)) [0, 1, 2].forEach((k) => m.add(r * N + c + k));
      for (let c = 0; c < N; c++) for (let r = 0; r < N - 2; r++) if (T(r, c) === T(r + 1, c) && T(r, c) === T(r + 2, c)) [0, 1, 2].forEach((k) => m.add((r + k) * N + c));
      return m;
    }
    function hasMoves() {
      const t = grid.map((row) => row.map((g) => ({ t: g.t })));
      const tryS = (r1, c1, r2, c2) => { [t[r1][c1], t[r2][c2]] = [t[r2][c2], t[r1][c1]]; const ok = matches(t).size > 0; [t[r1][c1], t[r2][c2]] = [t[r2][c2], t[r1][c1]]; return ok; };
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { if (c < N - 1 && tryS(r, c, r, c + 1)) return true; if (r < N - 1 && tryS(r, c, r + 1, c)) return true; }
      return false;
    }
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    async function trySwap(r1, c1, r2, c2) {
      busy = true; setSel(null);
      const a = grid[r1][c1], b = grid[r2][c2];
      grid[r1][c1] = b; grid[r2][c2] = a; pos(a, r2, c2); pos(b, r1, c1);
      await wait(190);
      if (!matches(grid).size) { grid[r1][c1] = a; grid[r2][c2] = b; pos(a, r1, c1); pos(b, r2, c2); await wait(190); busy = false; if (over) finish(); return; }
      let m;
      while ((m = matches(grid)).size) {
        got += m.size; hud.score(got); api.haptic("light");
        m.forEach((k) => { const g = grid[Math.floor(k / N)][k % N]; g.node.style.opacity = "0"; pos(g, g.r, g.c, " scale(0.3)"); });
        await wait(180);
        m.forEach((k) => { const g = grid[Math.floor(k / N)][k % N]; g.node.remove(); grid[g.r][g.c] = null; });
        for (let c = 0; c < N; c++) {   // падение вниз и новые камушки сверху
          let w = N - 1;
          for (let r = N - 1; r >= 0; r--) if (grid[r][c]) { const g = grid[r][c]; grid[r][c] = null; grid[w][c] = g; pos(g, w, c); w--; }
          for (let r = w, k = 1; r >= 0; r--, k++) grid[r][c] = make(Math.floor(Math.random() * TYPES), r, c, -k);
        }
        await wait(230);
      }
      if (!hasMoves()) { await wait(200); fill(); }
      busy = false; if (over) finish();
    }
    function setSel(g) { if (sel) sel.node.classList.remove("sel"); sel = g; if (g) g.node.classList.add("sel"); }
    const cellAt = (e) => { const r = box.getBoundingClientRect(); return [Math.floor((e.clientY - r.top) / size), Math.floor((e.clientX - r.left) / size)]; };
    box.addEventListener("pointerdown", (e) => {
      if (busy || over) return; e.preventDefault();
      const [r, c] = cellAt(e); if (!at(r, c)) return;
      start = { r, c, x: e.clientX, y: e.clientY, moved: false };
      try { box.setPointerCapture(e.pointerId); } catch (_) { }
    });
    box.addEventListener("pointermove", (e) => {
      if (!start || start.moved || busy || over) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < size * 0.35) return;
      start.moved = true;
      const [r2, c2] = Math.abs(dx) > Math.abs(dy) ? [start.r, start.c + Math.sign(dx)] : [start.r + Math.sign(dy), start.c];
      if (at(r2, c2)) trySwap(start.r, start.c, r2, c2);
    });
    box.addEventListener("pointerup", () => {
      if (!start || start.moved || busy || over) { start = null; return; }
      const { r, c } = start; start = null;
      if (sel && Math.abs(sel.r - r) + Math.abs(sel.c - c) === 1) trySwap(sel.r, sel.c, r, c);
      else setSel(sel && sel.r === r && sel.c === c ? null : grid[r][c]);
    });
    fill(); hud.time("60 с");
    const timer = setInterval(() => {
      const left = Math.max(0, endAt - Date.now()); hud.time(Math.ceil(left / 1000) + " с");
      if (left <= 0) { clearInterval(timer); over = true; if (!busy) finish(); }
    }, 250);
    let finished = false;
    function finish() { if (finished) return; finished = true; end({ score: got, title: "ВРЕМЯ!", text: `Кристалликов собрано: ${got}` }); }
    function stop() { clearInterval(timer); over = true; finished = true; }
    return stop;
  };

  // ---------- 4. Найди пару: 8 пар, 60 с, 12 ❤️ за пару + секунды, что остались ----------
  G.pairs = (area, hud, end, api) => {
    const SET = ["👗", "👠", "💄", "💅", "🎀", "👑", "💍", "🦜"];
    const deck = shuffle([...SET, ...SET]);
    area.innerHTML = `<div class="pairs">${deck.map((e, i) => `<button class="pcard" data-i="${i}"><span>${e}</span></button>`).join("")}</div>
      <div class="mg-tip">Открой две карточки. Одинаковые останутся открытыми.</div>`;
    const cards = [...area.querySelectorAll(".pcard")];
    let open = [], found = 0, got = 0, lock = false, left = 60, done = false;
    hud.time(left + " с");
    const timer = setInterval(() => { left--; hud.time(left + " с"); if (left <= 0) finish("ВРЕМЯ!", `Найдено пар: ${found} из ${SET.length}`); }, 1000);
    cards.forEach((card, i) => card.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (lock || done || card.classList.contains("up")) return;
      card.classList.add("up"); open.push(i);
      if (open.length < 2) return;
      const [a, b] = open; open = [];
      if (deck[a] === deck[b]) {
        cards[a].classList.add("done"); cards[b].classList.add("done");
        found++; got += 12; hud.score(got); api.haptic("light");
        if (found === SET.length) { got += left; hud.score(got); finish("ВСЕ ПАРЫ!", `Все пары за ${60 - left} с — бонус за скорость +${toHearts(left)} ❤️`); }
      } else {
        lock = true;
        setTimeout(() => { cards[a].classList.remove("up"); cards[b].classList.remove("up"); lock = false; }, 650);
      }
    }));
    function finish(title, text) { if (done) return; done = true; clearInterval(timer); setTimeout(() => end({ score: got, title, text }), 450); }
    function stop() { done = true; clearInterval(timer); }
    return stop;
  };

  // ---------- 5. Маникюр: 10 ногтей, попадание в полосу — 8 ❤️, в центр — 15 ❤️ ----------
  G.nails = (area, hud, end, api) => {
    const COLORS = ["#FF5FA2", "#E84F5E", "#B79CF0", "#3CC69B", "#FF8CC4"];
    const color = pickOne(COLORS);
    area.innerHTML = `<div class="nails">${Array.from({ length: 10 }, () => `<i class="nail"></i>`).join("")}</div>
      <div class="track"><div class="zone"><i></i></div><div class="brush">💅</div></div>
      <button class="btn big" id="nailGo">Красить!</button>
      <div class="mg-tip">Жми «Красить!», когда 💅 над розовой полосой. Точно в центре — «Идеально!»</div>`;
    const nails = [...area.querySelectorAll(".nail")], zone = area.querySelector(".zone"), brush = area.querySelector(".brush"), go = area.querySelector("#nailGo");
    let i = 0, got = 0, p = 0, dir = 1, speed = 0, zl = 0, zw = 0, raf = 0, last = performance.now(), waiting = false, done = false;
    function setup() {
      zw = 30 - i * 1.6; zl = rnd(4, 96 - zw); speed = 0.045 + i * 0.006;
      zone.style.left = zl + "%"; zone.style.width = zw + "%";
      nails.forEach((n, k) => n.classList.toggle("now", k === i));
      hud.time(`ноготь ${i + 1} из 10`);
    }
    function frame(now) {
      const dt = Math.min(50, now - last); last = now;
      if (!waiting) { p += dir * speed * dt; if (p > 100) { p = 200 - p; dir = -1; } if (p < 0) { p = -p; dir = 1; } brush.style.left = p + "%"; }
      raf = requestAnimationFrame(frame);
    }
    function paint() {
      if (waiting || done) return;
      waiting = true;
      const d = Math.abs(p - (zl + zw / 2)), n = nails[i];
      n.classList.remove("now");
      if (d <= zw * 0.18) { got += 15; n.classList.add("perfect"); n.style.background = color; go.textContent = "Идеально! +5 ❤️"; api.haptic("success"); }
      else if (d <= zw / 2) { got += 8; n.classList.add("ok"); n.style.background = color; go.textContent = "Ровно! +3 ❤️"; api.haptic("light"); }
      else { n.classList.add("miss"); go.textContent = "Клякса!"; api.haptic("error"); }
      hud.score(got);
      setTimeout(() => {
        i++; go.textContent = "Красить!";
        if (i >= 10) { done = true; cancelAnimationFrame(raf); end({ score: got, title: "МАНИКЮР ГОТОВ", text: "Клава любуется ногтями" }); return; }
        setup(); waiting = false;
      }, 550);
    }
    go.addEventListener("pointerdown", (e) => { e.preventDefault(); paint(); });
    area.querySelector(".track").addEventListener("pointerdown", (e) => { e.preventDefault(); paint(); });
    setup(); raf = requestAnimationFrame(frame);
    function stop() { done = true; cancelAnimationFrame(raf); }
    return stop;
  };

  // ---------- 6. Свадебный торт: до 15 коржей, 8 ❤️ за корж, +4 за идеально ровный ----------
  G.cake = (area, hud, end, api) => {
    const W = area.clientWidth, LH = 24, MAXL = 15, BASE = Math.min(170, Math.round(W * 0.5));
    const H = Math.max(340, Math.min(560, (area.clientHeight || 480) - 96));   // на весь экран
    const KEEP = Math.floor((H - 70) / LH);   // сколько коржей видно, дальше торт «едет» вниз
    const COLORS = ["#FFC2DC", "#FFF1D6", "#9A6644", "#FF8CC4", "#FFE3A3"];
    area.innerHTML = `<div class="cake" style="height:${H}px"><div class="plate"></div></div>
      <button class="btn big" id="cakeGo">Положить корж</button>
      <div class="mg-tip">Что свисает — отрезается. Промахнёшься совсем — торт готов, лайки остаются.</div>`;
    const box = area.querySelector(".cake"), go = area.querySelector("#cakeGo");
    const stack = [{ x: (W - BASE) / 2, w: BASE }];
    let cur = null, n = 0, got = 0, speed = 0.16, raf = 0, last = performance.now(), done = false, from = 0;
    const layerEl = (l, k) => {
      const d = document.createElement("div"); d.className = "layer";
      d.style.cssText = `left:${l.x}px;width:${l.w}px;background:${COLORS[k % COLORS.length]}`; box.appendChild(d); return d;
    };
    function place() {   // держим верх торта в кадре
      const shift = Math.max(0, (stack.length - KEEP) * LH);
      stack.forEach((l, k) => { l.el.style.bottom = 18 + k * LH - shift + "px"; });
      if (cur) cur.el.style.bottom = 18 + stack.length * LH - shift + "px";
      box.querySelector(".plate").style.bottom = 8 - shift + "px";
    }
    stack[0].el = layerEl(stack[0], 0);
    function next() {
      const top = stack[stack.length - 1];
      from = 1 - from;
      cur = { x: from ? W - top.w : 0, w: top.w, dir: from ? -1 : 1 };
      cur.el = layerEl(cur, stack.length); place();
      hud.time(`корж ${n + 1} из ${MAXL}`);
    }
    function frame(now) {
      const dt = Math.min(50, now - last); last = now;
      if (cur) {
        cur.x += cur.dir * speed * dt;
        if (cur.x < 0) { cur.x = 0; cur.dir = 1; } if (cur.x > W - cur.w) { cur.x = W - cur.w; cur.dir = -1; }
        cur.el.style.left = cur.x + "px";
      }
      raf = requestAnimationFrame(frame);
    }
    function drop() {
      if (!cur || done) return;
      const top = stack[stack.length - 1], c = cur; cur = null;
      const l = Math.max(c.x, top.x), r = Math.min(c.x + c.w, top.x + top.w);
      if (r - l <= 2) {   // мимо
        c.el.classList.add("fall"); done = true; cancelAnimationFrame(raf);
        setTimeout(() => end({ score: got, title: "ТОРТ ГОТОВ", text: `Коржей: ${n}. Стас будет в шоке` }), 600); return;
      }
      const perfect = Math.abs(c.x - top.x) <= 5;
      api.haptic(perfect ? "success" : "light");
      if (perfect) { c.x = top.x; c.w = top.w; got += 12; } else { c.x = l; c.w = r - l; got += 8; }
      c.el.style.left = c.x + "px"; c.el.style.width = c.w + "px";
      if (perfect) { c.el.classList.add("perfect"); setTimeout(() => c.el.classList.remove("perfect"), 300); }
      stack.push(c); n++; hud.score(got); speed += 0.012;
      if (n >= MAXL) {
        done = true; cancelAnimationFrame(raf);
        const topper = document.createElement("div"); topper.className = "topper"; topper.textContent = "💍"; box.appendChild(topper);
        topper.style.left = c.x + c.w / 2 + "px"; topper.style.bottom = parseFloat(c.el.style.bottom) + LH + "px";
        setTimeout(() => end({ score: got, title: "ТОРТ ГОТОВ!", text: "Все 15 коржей — шедевр" }), 700); return;
      }
      next();
    }
    go.addEventListener("pointerdown", (e) => { e.preventDefault(); drop(); });
    box.addEventListener("pointerdown", (e) => { e.preventDefault(); drop(); });
    next(); raf = requestAnimationFrame(frame);
    function stop() { done = true; cancelAnimationFrame(raf); }
    return stop;
  };

  // ---------- 7. Жора, повтори! 10 раундов: цепочки из 3…12 нажатий, за цепочку 2 очка за нажатие ----------
  // Жора показывает цепочку (у каждой кнопки своя нота), игрок повторяет. Одну ошибку можно — Жора покажет ещё раз.
  G.zhora = (area, hud, end, api) => {
    const PADS = [["💄", "#FF8CC4"], ["👗", "#7FDDB9"], ["👠", "#B79CF0"], ["🎀", "#FFD34D"]];
    const RATES = [0.84, 1, 1.19, 1.41];
    const MAXR = 10;
    area.innerHTML = `<div class="zs">
        <div class="zs-top"><div class="zs-zh" id="zsZh">${api.zhora ? api.zhora() : "🦜"}</div><div class="zs-bub" id="zsBub">Смотр-р-ри!</div></div>
        <div class="zs-pad">${PADS.map(([e, c], i) => `<button class="zs-b" data-k="${i}" style="--c:${c}"><span>${e}</span></button>`).join("")}</div>
        <div class="zs-lives" id="zsLives"></div></div>
      <div class="mg-tip">Жора показывает цепочку — нажми кнопки в том же порядке. Одну ошибку можно.</div>`;
    const btns = [...area.querySelectorAll(".zs-b")], bub = area.querySelector("#zsBub"), zh = area.querySelector("#zsZh"), livesEl = area.querySelector("#zsLives");
    let seq = [], pos = 0, round = 0, lives = 2, got = 0, input = false, done = false;
    const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const r4 = () => Math.floor(Math.random() * 4);
    const say = (t) => { bub.textContent = t; zh.classList.remove("talk"); void zh.offsetWidth; zh.classList.add("talk"); };
    const drawLives = () => { livesEl.innerHTML = lives > 1 ? "Можно ошибиться: 💚" : "Без ошибок: 🤍"; };
    function light(k, ms) {
      const b = btns[k]; b.classList.add("on");
      if (api.sfx) api.sfx("ding", { rate: RATES[k], vol: 0.55 });
      later(() => b.classList.remove("on"), ms);
    }
    function show() {
      input = false; pos = 0; area.classList.add("watch");
      const on = Math.max(250, 470 - round * 20), gap = Math.max(130, 230 - round * 10);
      seq.forEach((k, i) => later(() => light(k, on), 650 + i * (on + gap)));
      later(() => { if (done) return; input = true; area.classList.remove("watch"); say("Твоя очер-р-редь!"); }, 650 + seq.length * (on + gap));
    }
    function nextRound() {
      round++; hud.time(`раунд ${round} из ${MAXR}`);
      if (round === 1) seq = [r4(), r4(), r4()]; else seq.push(r4());
      say(round === 1 ? "Смотр-р-ри и запоминай!" : pickOne(["Ещё длиннее!", "Запоминай!", "Смотр-р-ри!"]));
      show();
    }
    btns.forEach((b, k) => b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (!input || done) return;
      light(k, 180);
      if (k === seq[pos]) {
        pos++;
        if (pos < seq.length) return;
        input = false; got += seq.length * 2; hud.score(got); api.haptic("success");
        if (round >= MAXR) { done = true; say("Кр-р-расота! Всё повтор-р-рила!"); later(() => end({ score: got, title: "ЖОРА В ВОСТОРГЕ", text: "Все 10 цепочек повторены" }), 1000); return; }
        say(pickOne(["Кр-р-расота!", "Умница!", "Бр-р-раво!"])); later(nextRound, 950);
      } else {
        input = false; lives--; drawLives(); api.haptic("error");
        if (api.sfx) api.sfx("squawk", { vol: 0.5 });
        b.classList.add("bad"); later(() => b.classList.remove("bad"), 450);
        if (lives <= 0) { done = true; say("Не то! Не то!"); later(() => end({ score: got, title: "ЖОРА ОБИДЕЛСЯ", text: `Повторено цепочек: ${round - 1} из ${MAXR}` }), 1100); return; }
        say("Не то! Смотр-р-ри ещё р-р-раз!"); later(show, 1200);
      }
    }));
    drawLives(); hud.time(`раунд 1 из ${MAXR}`); later(nextRound, 350);
    function stop() { done = true; timers.forEach(clearTimeout); }
    return stop;
  };

  // ---------- 8. Бегом на свадьбу: 40 с. Касание — прыжок. Букет 6 очков, кольцо 15, препятствие позади 2, врезалась −6 ----------
  // Бежит Клава игрока — в своей причёске и наряде.
  G.run = (area, hud, end, api) => {
    const TIME = 40000;
    const W = area.clientWidth, dpr = window.devicePixelRatio || 1;
    const H = Math.max(300, Math.min(460, (area.clientHeight || 460) - 40));
    const GY = H - 38;                                       // линия земли
    const KH = Math.round(H * 0.4), KW = Math.round(KH * 1004 / 3110), KX = Math.round(Math.max(24, W * 0.1));
    const JH = Math.max(100, H * 0.3), AIR = 640;            // высота и время прыжка
    const GR = 8 * JH / (AIR * AIR), JV = 4 * JH / AIR;
    const A = window.KlavaArt;
    const me = A && api.opts ? A.klavaSVG(api.opts({ full: true, mood: "happy" })) : `<div style="font-size:${KH * 0.6}px">🏃‍♀️</div>`;
    area.innerHTML = `<div class="run" style="height:${H}px"><canvas></canvas>
        <div class="run-k" style="left:${KX}px;width:${KW}px;height:${KH}px;bottom:${H - GY - Math.round(KH * 0.018)}px"><div class="run-in">${me}</div></div></div>
      <div class="mg-tip">Нажимай на поле — Клава прыгает. Перепрыгивай препятствия, лови букеты 💐 и кольца 💍</div>`;
    const box = area.querySelector(".run"), cv = box.querySelector("canvas"), ctx = cv.getContext("2d"), kd = box.querySelector(".run-k");
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const OBST = [["🧦", "Носок Жоры!"], ["🐈", "Кот!"], ["🚧", "Ремонт!"], ["🧳", "Чемодан!"], ["🪣", "Ведро!"]];
    let y = 0, vy = 0, buf = 0, inv = 0, got = 0, left = TIME, last = performance.now(), raf = 0, done = false;
    let dist = 0, nextObst = W * 0.9, nextPick = W * 0.55, nb = 0, nr = 0;
    const obst = [], picks = [];
    const clouds = [[W * 0.2, H * 0.14], [W * 0.65, H * 0.08], [W * 1.05, H * 0.2]];
    const houses = []; for (let x = 0; x < W + 120; x += 70 + Math.random() * 30) houses.push({ x, w: 50 + Math.random() * 26, h: 40 + Math.random() * 60, c: pickOne(["#FFD6E8", "#E5DBFF", "#D6F0FF", "#FFE9C7"]) });
    const sky = ctx.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, "#BFE6FF"); sky.addColorStop(1, "#FFE6F2");
    const jump = () => { if (done) return; if (y <= 0.5) { vy = JV; kd.classList.add("air"); } else buf = 150; };
    box.addEventListener("pointerdown", (e) => { e.preventDefault(); jump(); });
    const speed = () => (W / 1450) * (1 + 0.5 * (1 - Math.max(0, left) / TIME));   // к концу на 50 % быстрее
    function draw() {
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, GY);
      ctx.fillStyle = "#FFF4B8"; ctx.beginPath(); ctx.arc(W - 46, 46, 22, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.9)";
      for (const [cx, cy] of clouds) { ctx.beginPath(); ctx.ellipse(cx, cy, 34, 13, 0, 0, 7); ctx.ellipse(cx + 20, cy - 8, 20, 12, 0, 0, 7); ctx.fill(); }
      for (const h of houses) {
        ctx.fillStyle = h.c; ctx.fillRect(h.x, GY - h.h, h.w, h.h);
        ctx.fillStyle = "rgba(255,255,255,.75)";
        for (let wy = GY - h.h + 10; wy < GY - 14; wy += 18) for (let wx = h.x + 8; wx < h.x + h.w - 12; wx += 16) ctx.fillRect(wx, wy, 8, 9);
      }
      ctx.fillStyle = "#BFE8B8"; ctx.fillRect(0, GY, W, H - GY);
      ctx.fillStyle = "#A6DB9E"; for (let x = -((dist * 1) % 40); x < W; x += 40) ctx.fillRect(x, GY + 14, 20, 5);
      ctx.fillStyle = "#3A2730"; ctx.fillRect(0, GY, W, 3);
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      if (left < 3500) { ctx.font = `${Math.round(KH * 0.7)}px ${EMOJI_FONT}`; ctx.fillText("💒", KX + KW + 30 + (left / 3500) * (W - KX), GY + 4); }
      ctx.font = `32px ${EMOJI_FONT}`;
      for (const o of obst) ctx.fillText(o.e, o.x, GY + 3);
      for (const p of picks) { ctx.font = `${p.ring ? 30 : 30}px ${EMOJI_FONT}`; ctx.fillText(p.ring ? "💍" : "💐", p.x, GY - p.h + 12); }
    }
    function frame(now) {
      const dt = Math.min(50, now - last); last = now; if (done) return;
      left -= dt; inv = Math.max(0, inv - dt); buf = Math.max(0, buf - dt);
      const v = speed(), dx = v * dt; dist += dx;
      // прыжок
      if (y > 0 || vy > 0) { y += vy * dt; vy -= GR * dt; if (y <= 0) { y = 0; vy = 0; kd.classList.remove("air"); if (buf > 0) { buf = 0; jump(); } } }
      kd.style.transform = `translateY(${-y}px)`;
      kd.classList.toggle("hit", inv > 0);
      // фон
      for (const c of clouds) { c[0] -= dx * 0.08; if (c[0] < -70) c[0] = W + 50; }
      for (const h of houses) { h.x -= dx * 0.3; if (h.x + h.w < 0) { h.x += W + 160; h.h = 40 + Math.random() * 60; } }
      // новые препятствия и букеты — по пройденному пути
      nextObst -= dx; nextPick -= dx;
      if (nextObst <= 0 && left > 2500) {
        const o = pickOne(OBST); obst.push({ x: W + 30, e: o[0], msg: o[1], hit: false, passed: false });
        nextObst = v * AIR * 1.15 + 40 + Math.random() * W * 0.55;   // между препятствиями всегда можно приземлиться
      }
      if (nextPick <= 0 && left > 1500) {
        const ring = Math.random() < 0.12, air = ring || Math.random() < 0.55;
        let h = air ? KH * (1 + Math.random() * 0.35) : 22;   // в воздухе — выше головы: только в прыжке
        if (!air && obst.some((o) => Math.abs(o.x - (W + 30)) < 70)) h = KH * 1.05;
        picks.push({ x: W + 30, h, ring });
        nextPick = W * (0.7 + Math.random() * 0.6);
      }
      const kl = KX + KW * 0.3, kr = KX + KW * 0.7;
      for (const o of obst) {
        o.x -= dx;
        if (!o.hit && !o.passed && o.x + 14 > kl && o.x - 14 < kr && y < 28) {
          o.hit = true;
          if (inv <= 0) { got = Math.max(0, got - 6); inv = 1100; hud.score(got); api.toast(o.msg + " −2 ❤️"); api.haptic("error"); }
        }
        if (!o.passed && !o.hit && o.x + 14 < kl) { o.passed = true; got += 2; hud.score(got); }
      }
      for (let i = picks.length - 1; i >= 0; i--) {
        const p = picks[i]; p.x -= dx;
        if (p.x + 16 > kl - 8 && p.x - 16 < kr + 8 && p.h > y - 6 && p.h < y + KH * 0.85) {
          picks.splice(i, 1); if (p.ring) { got += 15; nr++; } else { got += 6; nb++; }
          hud.score(got); api.haptic("light");
        } else if (p.x < -30) picks.splice(i, 1);
      }
      while (obst.length && obst[0].x < -40) obst.shift();
      draw(); hud.time(Math.ceil(Math.max(0, left) / 1000) + " с");
      if (left <= 0) { done = true; kd.classList.remove("air"); end({ score: got, title: "УСПЕЛА НА СВАДЬБУ!", text: `Букетов: ${nb}, колец: ${nr}. Стас в шоке` }); return; }
      raf = requestAnimationFrame(frame);
    }
    hud.time("40 с"); draw(); raf = requestAnimationFrame(frame);
    function stop() { done = true; cancelAnimationFrame(raf); }
    return stop;
  };

  // ---------- 9. Найди отличия: две Клавы, 60 с. Отличие 7 очков, вся картинка ещё 5, промах −3 с ----------
  // Основа — Клава игрока (причёска, нос, макияж), вещи из сундуков подбираются случайно.
  const DIFF = (() => {
    const VIEW = "-60 -160 904 1260";
    const LIPS = ["#D9667A", "#A8325A", "#C8243C", "#F07264", "#7D3C6B", "#F48FB1"];
    const HAIRC = ["#FF8CC4", "#5A3A2E", "#F3D27A", "#E8743B", "#2B2230", "#7CC6F2", "#B79CF0", "#7FDDB9"];
    // где искать каждое отличие (в координатах рисунка Клавы), с запасом
    const REG = {
      head: [[60, -160, 724, 370]], eyes: [[110, 340, 674, 570]], ears: [[30, 430, 215, 730], [569, 430, 754, 730]],
      neck: [[230, 770, 554, 1100]], top: [[60, 800, 724, 1100]], lips: [[280, 575, 504, 725]], nose: [[305, 492, 479, 625]],
      hair: [[-60, -60, 260, 1100], [524, -60, 844, 1100], [60, -60, 724, 240]],
    };
    // волосы — всё вокруг лица, но не само лицо
    const NOT = { hair: (x, y) => ((x - 392) / 272) ** 2 + ((y - 455) / 280) ** 2 < 1 };
    const hit = (t, x, y, m) => !(NOT[t] && NOT[t](x, y)) && REG[t].some((q) => x >= q[0] - (m || 0) && x <= q[2] + (m || 0) && y >= q[1] - (m || 0) && y <= q[3] + (m || 0));
    let POOL = null;
    const pool = () => {
      if (POOL) return POOL;
      const KI = window.KlavaItems, of = (s, skip) => KI.ALL.filter((it) => it.slot === s && !(skip || []).includes(it.kind));
      return (POOL = { top: of("top"), neck: of("neck"), ears: of("ears", ["studs"]), head: of("head", ["veil_hat"]), eyes: of("eyes") });
    };
    // Отличие обязано быть видно (1.01.2027: «пишет 4, а есть только 3»). Причёски «Сияния» не красятся обычным цветом, купленный нос закрывал старый,
    // а серьги, цепочки и помады отличались оттенком, которого не разглядеть. Что с чем не спутать, измерено по точкам на рисунке.
    const far = (a, b, d) => { const p = (c) => (/^#[0-9a-f]{6}$/i.test(c || "") ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : null), x = p(a), y = p(b); return !x || !y || Math.max(...x.map((v, i) => Math.abs(v - y[i]))) >= d; };
    const paints = (st) => st !== "nest" && !(window.KlavaGlow && KlavaGlow.hairs().some((r) => r.hair === st));   // меняет ли причёска цвет
    const BIG = ["hoops", "chandelier"];   // крупные серьги: мелкие и «есть — нет» разглядеть трудно
    const swap = (slot, cur) => pickOne(pool()[slot].filter((it) => !cur || it.kind !== cur.kind));   // другая вещь, а не та же другого цвета
    const toggle = (slot) => (o) => { o.wear[slot] = o.wear[slot] && Math.random() < 0.45 ? undefined : swap(slot, o.wear[slot]); };
    const SHAPE = ["neat", "snub", "straight", "roman", "soft", "doll", "heart", "fox", "star", "gem"];   // носы из «Макияжа» (noseShape), остальные — из процедур (nose)
    const NOSE = { drop: "button pig neat snub soft fox star gem", button: "drop upturned pig neat snub straight roman doll heart fox star gem", upturned: "button pig fox",
      pig: "drop button upturned neat snub straight roman soft doll heart fox star gem", neat: "drop button pig", snub: "drop button pig fox", straight: "button pig fox", roman: "button pig fox",
      soft: "drop pig fox gem", doll: "button pig fox", heart: "button pig fox", fox: "drop button upturned pig snub straight roman soft doll heart", star: "drop button pig", gem: "drop button pig soft" };
    const MUT = {
      top: (o) => { const c = o.wear.top && o.wear.top.c; o.wear.top = pickOne(pool().top.filter((it) => it.c !== c)); }, neck: toggle("neck"), head: toggle("head"), eyes: toggle("eyes"),
      ears: (o) => { const c = o.wear.ears, big = (i) => BIG.includes(i.kind); o.wear.ears = c && big(c) && Math.random() < 0.45 ? undefined : pickOne(pool().ears.filter((i) => (c ? i.kind !== c.kind && (big(i) || big(c)) : big(i)))); },
      lips: (o) => { o.makeup.lips = pickOne(LIPS.filter((c) => far(c, o.makeup.lips, 50))); },
      nose: (o) => { const n = pickOne((NOSE[o.noseShape || o.nose] || "pig").split(" ")); if (SHAPE.includes(n)) o.noseShape = n; else { o.nose = n; o.noseShape = undefined; } },
      hair: (o) => { o.hairColor = pickOne(HAIRC.filter((c) => far(c, o.hairColor, 60))); },
    };
    function look(me) {
      const P = pool(), o = Object.assign({}, me, { mood: "normal", view: VIEW, aura: 0, head: null, ears: null, neck: null, wear: {}, makeup: Object.assign({}, me.makeup || {}) });
      o.wear.top = pickOne(P.top);
      for (const [s, p] of [["neck", 0.6], ["ears", 0.6], ["head", 0.5], ["eyes", 0.35]]) if (Math.random() < p) o.wear[s] = pickOne(P[s]);
      return o;
    }
    const copy = (o) => Object.assign({}, o, { wear: Object.assign({}, o.wear), makeup: Object.assign({}, o.makeup) });
    // раунд: основа, её копия с n отличиями; «волосы» и «голова» вместе не бывают — их места на картинке перекрываются
    function round(me, n) {
      const base = look(me), diffs = [], A = window.KlavaArt, sig = (o) => (A ? A.klavaSVG(o).replace(/(?:\bid="|url\(#|href="#)[\w-]+/g, "") : Math.random());
      let v = copy(base), was = sig(v);
      const types = shuffle(Object.keys(MUT)).filter((t) => t !== "hair" || paints(me.hairStyle));   // «гнездо» и причёски «Сияния» цвет не меняют
      for (const t of types) {
        if (diffs.length >= n) break; if ((t === "hair" && diffs.includes("head")) || (t === "head" && diffs.includes("hair"))) continue;
        const u = copy(v); MUT[t](u); const now = sig(u); if (now === was) continue;   // на рисунке ничего не поменялось — берём другое отличие
        v = u; was = now; diffs.push(t);
      }
      return { base, v, diffs };
    }
    return { VIEW, REG, hit, MUT, look, copy, round };
  })();
  G.diff = (area, hud, end, api) => {
    const A = window.KlavaArt, REG = DIFF.REG, TIME = 60000, HINT = 14000;
    const me = api.opts ? api.opts({ mood: "normal" }) : { hairStyle: "long", hairColor: "#FF8CC4", skinLv: 10, teethLv: 9, nose: "upturned", glasses: "lenses" };
    area.innerHTML = `<div class="df"><div class="df-info" id="dfInfo"></div>
        <div class="df-pics"><div class="df-pic" id="dfL"></div><div class="df-pic" id="dfR"></div></div></div>
      <div class="mg-tip">Нажимай на отличия на любой из картинок. Промах — минус 3 секунды.</div>`;
    const info = area.querySelector("#dfInfo"), picL = area.querySelector("#dfL"), picR = area.querySelector("#dfR");
    let round = 0, diffs = [], found = [], got = 0, total = 0, lock = false, done = false, endAt = Date.now() + TIME, optL = null, optR = null, hintAt = 0;
    const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
    function newRound() {
      round++; found = []; lock = false; hintAt = Date.now() + HINT;
      const r = DIFF.round(me, round >= 3 ? 4 : 3), flip = Math.random() < 0.5;
      diffs = r.diffs; optL = flip ? r.v : r.base; optR = flip ? r.base : r.v;
      picL.innerHTML = A.klavaSVG(optL); picR.innerHTML = A.klavaSVG(optR);
      drawInfo();
    }
    // попали ли пальцем в волосы: у волос свой цвет (и его тень и блик). Волосы из сериала и причёски с фото — картинки:
    // она ловит нажатия всем прямоугольником, даже на лице, поэтому проверяем её прозрачность в этой точке
    function hairAt(el, o, svg, p) {
      if (el.closest && el.closest("[data-hair]")) {
        if (String(el.tagName).toLowerCase() !== "image") return true;
        const href = el.getAttribute("href") || "";
        return !!(A.serialHit && A.serialHit(p.x, p.y, href.includes("back"), href));
      }
      const hc = String(o.hairColor || ""), set = [hc, A.shade(hc, -0.2), A.shade(hc, 0.4)].map((c) => String(c).toLowerCase());
      for (let n = el; n && n !== svg && n.getAttribute; n = n.parentNode) {
        if (set.includes((n.getAttribute("fill") || "").toLowerCase()) || set.includes((n.getAttribute("stroke") || "").toLowerCase())) return true;
      }
      return false;
    }
    const drawInfo = () => { info.innerHTML = `Найди ${diffs.length} отличия <span>${diffs.map((t) => (found.includes(t) ? "●" : "○")).join(" ")}</span>`; };
    function mark(r) {
      for (const pic of [picL, picR]) {
        const svg = pic.querySelector("svg"); if (!svg) continue;
        const [x1, y1, x2, y2] = r;
        svg.insertAdjacentHTML("beforeend", `<ellipse class="df-ok" cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" rx="${(x2 - x1) / 2 + 8}" ry="${(y2 - y1) / 2 + 8}" fill="none" stroke="#FF2F7D" stroke-width="16"/>`);
      }
    }
    // долго не может найти — подсвечиваем одно из оставшихся отличий (1.01.2027)
    const unhint = () => area.querySelectorAll(".df-hint").forEach((x) => x.remove());
    function hint() {
      const t = diffs.find((x) => !found.includes(x)); if (!t || lock) return; hintAt = Date.now() + HINT; unhint();
      for (const pic of [picL, picR]) { const svg = pic.querySelector("svg"); if (svg) for (const r of t === "hair" ? [[70, -40, 714, 250]] : REG[t]) svg.insertAdjacentHTML("beforeend", `<ellipse class="df-hint" cx="${(r[0] + r[2]) / 2}" cy="${(r[1] + r[3]) / 2}" rx="${(r[2] - r[0]) / 2 + 14}" ry="${(r[3] - r[1]) / 2 + 14}"/>`); }
      api.toast("💡 Подсказка: присмотрись сюда");
    }
    function miss(pic, e) {
      const r = pic.getBoundingClientRect(), x = document.createElement("i");
      x.className = "df-x"; x.textContent = "✕"; x.style.left = e.clientX - r.left + "px"; x.style.top = e.clientY - r.top + "px";
      pic.appendChild(x); later(() => x.remove(), 650);
      endAt -= 3000; api.haptic("error");
    }
    function tap(pic, e) {
      e.preventDefault();
      if (lock || done) return;
      const svg = pic.querySelector("svg"); if (!svg || !svg.getScreenCTM()) return;
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(svg.getScreenCTM().inverse());
      let best = null, bestA = Infinity, was = false;
      if (diffs.includes("hair") && !found.includes("hair") && hairAt(e.target, pic === picL ? optL : optR, svg, p)) best = ["hair", [p.x - 80, p.y - 80, p.x + 80, p.y + 80]];
      else for (const m of [0, 14]) { if (best || was) break; for (const t of diffs) if (t !== "hair") for (const r of REG[t]) {   // из подходящих мест берём самое маленькое (серьга важнее одежды вокруг); мимо всех — ищем рядом, с запасом m
        const a = (r[2] - r[0]) * (r[3] - r[1]);
        if (p.x < r[0] - m || p.x > r[2] + m || p.y < r[1] - m || p.y > r[3] + m) continue;
        if (found.includes(t)) was = true; else if (a < bestA) { best = [t, r]; bestA = a; }   // найденное рядом не мешает засчитать новое
      } }
      if (!best) return was ? undefined : miss(pic, e);   // уже найдено — не штрафуем
      found.push(best[0]); hintAt = Date.now() + HINT; unhint(); total++; got += 7; hud.score(got); api.haptic("success"); mark(best[1]); drawInfo();
      if (found.length === diffs.length) { lock = true; got += 5; hud.score(got); info.innerHTML = "Все отличия найдены! ✨"; later(newRound, 900); }
    }
    for (const pic of [picL, picR]) pic.addEventListener("pointerdown", (e) => tap(pic, e));
    area.__st = () => ({ diffs, found, optL, optR, round, got });   // для автотестов
    newRound(); hud.time("60 с");
    const timer = setInterval(() => {
      const left = Math.max(0, endAt - Date.now()); hud.time(Math.ceil(left / 1000) + " с");
      if (left <= 0 && !done) { done = true; clearInterval(timer); end({ score: got, title: "ВРЕМЯ!", text: `Найдено отличий: ${total}` }); }
      else if (!done && !lock && Date.now() > hintAt) hint();
    }, 200);
    function stop() { done = true; clearInterval(timer); timers.forEach(clearTimeout); }
    return stop;
  };

  // ---------- 10. Словечки: собери слово из букв, 60 с. Буква — 3 очка, каждая подсказка −3 ----------
  G.words = (area, hud, end, api) => {
    const WORDS = {
      "Косметика": ["ПОМАДА", "ТУШЬ", "РУМЯНА", "ПУДРА", "ТЕНИ", "БЛЕСК", "КРЕМ", "ДУХИ", "КИСТОЧКА", "МАСКА", "ПОДВОДКА"],
      "Салон бабы Зои": ["СТРИЖКА", "ЛОКОН", "БИГУДИ", "РАСЧЁСКА", "ЗЕРКАЛО", "МАНИКЮР", "КОСА", "ПРИЧЁСКА", "ЧЁЛКА", "ФЕН"],
      "Свадьба": ["НЕВЕСТА", "ЖЕНИХ", "ФАТА", "БУКЕТ", "КОЛЬЦО", "ТОРТ", "ГОСТИ", "ТАНЕЦ", "ЛИМУЗИН", "ГОРЬКО", "ВАЛЬС"],
      "Гардероб": ["ПЛАТЬЕ", "ТУФЛИ", "ЮБКА", "БЛУЗКА", "КОРСЕТ", "ШУБКА", "БЕРЕТ", "СЕРЬГИ", "КОЛЬЕ", "ДИАДЕМА", "СУМОЧКА", "ШАРФ", "КОРОНА"],
      "Из игры": ["КЛАВА", "ЖОРА", "ПОПУГАЙ", "ЧУЧЕЛО", "КРАСОТКА", "МАЛЬДИВЫ", "ЛЕПЕСТОК", "СУНДУК", "САЛОН"],
      "Цветы": ["РОЗА", "ТЮЛЬПАН", "РОМАШКА", "ПИОН", "ЛИЛИЯ", "ОРХИДЕЯ", "ЛАНДЫШ"],
    };
    const all = []; for (const c in WORDS) for (const w of WORDS[c]) all.push([c, w]);
    shuffle(all);
    area.innerHTML = `<div class="wd"><div class="wd-cat" id="wdCat"></div><div class="wd-slots" id="wdSlots"></div><div class="wd-tiles" id="wdTiles"></div>
        <div class="wd-acts"><button class="btn" id="wdBack">⌫ Стереть</button><button class="btn" id="wdHint">💡 Подсказка</button><button class="btn" id="wdSkip">⏭ Другое</button></div></div>
      <div class="mg-tip">Нажимай буквы по порядку. Подсказка ставит верную букву, но слово даст на 1 ❤️ меньше.</div>`;
    const catEl = area.querySelector("#wdCat"), slotsEl = area.querySelector("#wdSlots"), tilesEl = area.querySelector("#wdTiles");
    let k = -1, word = "", cat = "", tiles = [], built = [], hints = 0, got = 0, solved = 0, lock = false, done = false;
    const timers = [], later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const letters = (n) => (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? "буквы" : "букв");
    function next() {
      k = (k + 1) % all.length; [cat, word] = all[k]; hints = 0; built = []; lock = false;
      let ls; do { ls = shuffle(word.split("")); } while (ls.join("") === word);
      tiles = ls.map((ch) => ({ ch, used: false }));
      slotsEl.className = "wd-slots"; render();
    }
    function render() {
      catEl.innerHTML = `${cat} · ${word.length} ${letters(word.length)}`;
      slotsEl.innerHTML = word.split("").map((_, i) => { const b = built[i]; return `<i class="${b ? "on" : ""}${b && b.hint ? " hint" : ""}">${b ? b.ch : ""}</i>`; }).join("");
      tilesEl.innerHTML = tiles.map((t, i) => `<button class="wd-t" data-i="${i}"${t.used ? " disabled" : ""}>${t.ch}</button>`).join("");
    }
    function add(i, hint) {
      const t = tiles[i]; if (!t || t.used) return;
      t.used = true; built.push({ ch: t.ch, i, hint: !!hint }); render();
      if (built.length === word.length) check();
    }
    function check() {
      lock = true;
      if (built.map((b) => b.ch).join("") === word) {
        const pts = Math.max(word.length, word.length * 3 - hints * 3);
        got += pts; solved++; hud.score(got); api.haptic("success");
        slotsEl.className = "wd-slots win"; later(next, 650);
      } else {
        api.haptic("error"); slotsEl.className = "wd-slots bad";
        later(() => { while (built.length && !built[built.length - 1].hint) tiles[built.pop().i].used = false; slotsEl.className = "wd-slots"; lock = false; render(); }, 520);
      }
    }
    tilesEl.addEventListener("pointerdown", (e) => {
      const b = e.target.closest(".wd-t"); if (!b) return; e.preventDefault();
      if (lock || done) return; add(+b.dataset.i);
    });
    area.querySelector("#wdBack").addEventListener("click", () => {
      if (lock || done || !built.length || built[built.length - 1].hint) return;
      tiles[built.pop().i].used = false; render();
    });
    area.querySelector("#wdHint").addEventListener("click", () => {
      if (lock || done) return;
      let p = 0; while (p < built.length && built[p].ch === word[p]) p++;
      while (built.length > p) tiles[built.pop().i].used = false;   // неверный хвост возвращаем
      const i = tiles.findIndex((t) => !t.used && t.ch === word[p]);
      if (i < 0) return;
      hints++; add(i, true);
    });
    area.querySelector("#wdSkip").addEventListener("click", () => {
      if (lock || done) return;
      lock = true; catEl.innerHTML = `Это было слово <b>${word}</b>`; later(next, 900);
    });
    area.__st = () => ({ word, built: built.map((b) => b.ch).join(""), solved, got, hints });   // для автотестов
    next(); hud.time("60 с");
    const endAt = Date.now() + 60000;
    const timer = setInterval(() => {
      const left = Math.max(0, endAt - Date.now()); hud.time(Math.ceil(left / 1000) + " с");
      if (left <= 0 && !done) { done = true; clearInterval(timer); end({ score: got, title: "ВРЕМЯ!", text: `Слов собрано: ${solved}` }); }
    }, 250);
    function stop() { done = true; clearInterval(timer); timers.forEach(clearTimeout); }
    return stop;
  };

  // ---------- запуск: отдельный экран на весь экран ----------
  // В Телеграме на телефоне игра ещё и просит полноэкранный режим (Bot API 8.0), кнопка «Назад» Телеграма = «Закрыть».
  let api = null, running = null, cur = null, scr = null, full = false, lastGot = 0;   // running — stop() текущей игры
  const el = (i) => document.getElementById(i);
  function screen() {
    if (scr) return scr;
    scr = document.createElement("div"); scr.id = "gameScreen"; scr.className = "gs"; scr.hidden = true;
    document.body.appendChild(scr);
    return scr;
  }
  function tgEnter() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (tg.isVersionAtLeast("7.7")) tg.disableVerticalSwipes(); } catch (e) { }   // свайп вниз не сворачивает игру
    try {
      if (tg.isVersionAtLeast("8.0") && /^(ios|android)$/.test(tg.platform) && !tg.isFullscreen) { tg.requestFullscreen(); full = true; }
    } catch (e) { }
    try { tg.BackButton.onClick(back); tg.BackButton.show(); } catch (e) { }
  }
  function tgLeave() {
    const tg = api.tg && api.tg(); if (!tg) return;
    try { if (tg.isVersionAtLeast("7.7")) tg.enableVerticalSwipes(); } catch (e) { }
    try { if (full && tg.isFullscreen) tg.exitFullscreen(); } catch (e) { }
    full = false;
    try { tg.BackButton.offClick(back); tg.BackButton.hide(); } catch (e) { }
  }
  function open(id) {
    const s = screen();
    lastGot = 0;
    if (s.hidden) { s.hidden = false; document.body.classList.add("gs-on"); tgEnter(); }
    start(id);
  }
  function start(id, again) {   // again — нажали «Ещё раз» на итоге: игра с уровнями сразу открывает следующий
    if (running) { running(); running = null; }   // две игры сразу не идут
    const g = LIST.find((x) => x.id === id); cur = id;
    const s = screen(); s.dataset.g = id;
    s.innerHTML = `<div class="gs-in">
      <div class="gs-top"><button class="gs-x" id="gsQuit">✕ Закрыть</button><div class="gs-name"><i>${g.icon}</i><b>${g.name}</b></div></div>
      <div class="gs-st"><span class="gs-t">${g.ic == null ? "⏱ " : g.ic}<b id="mgT"></b></span><span class="gs-s"><b id="mgS">0</b> ❤️</span></div>
      <div class="mg-area gs-area" id="mgA"></div></div>`;
    s.classList.remove("in"); void s.offsetWidth; s.classList.add("in");
    let shownS = 0;
    const hud = {
      time: (t) => { const e = el("mgT"); if (e) e.textContent = t; },
      score: (p) => {   // показываем уже в лайках
        const e = el("mgS"), v = toHearts(p); if (!e || v === shownS) return;
        e.textContent = v; e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); shownS = v;
      },
    };
    let done = false;
    const stop = G[id](el("mgA"), hud, (res) => { if (done) return; done = true; running = null; finish(id, res); }, api, again);
    running = () => { done = true; stop(); };
    el("gsQuit").addEventListener("click", back);
  }
  const offer = (h, gl) => `<b>🎬 ${h ? `Хочешь в 2 раза больше?` : `Хочешь ${gl} 💎?`}</b>${h ? `<small>Ещё <em>+${h} ❤️</em> и <em>+${gl} 💎</em></small>` : ""}<small>Досмотри рекламу до конца</small>`;
  // конец игры: итог прямо на игровом экране, «Ещё раз» или «К Клаве»
  function finish(id, res) {
    const g = LIST.find((x) => x.id === id);
    const r = api.onEnd(id, toHearts(res.score || 0));
    lastGot += r.got;
    const s = screen(), box = document.createElement("div"), ad = api.ad && api.ad.on() ? api.ad : null;   // реклама за награду (AdsGram): только в Телеграме
    box.className = "gs-end";
    box.innerHTML = `<div class="gs-card"><div class="big-t">${res.title}</div>
      <div class="gs-got">+<b id="gsGot">0</b> ❤️<i id="gsGl" hidden>+${ad ? ad.gl : 0} 💎</i></div>
      <div class="sub">${res.text}</div>
      ${r.record ? `<div class="gs-rec">🏆 Новый рекорд!</div>` : `<div class="sub">Рекорд: ${r.best} ❤️</div>`}
      ${ad ? `<button class="gs-ad" id="gsAd">${offer(r.got, ad.gl)}</button>` : ""}
      <button class="btn big" id="gsAgain">${res.again || "▶ Ещё раз"}</button>
      <button class="btn big dark" id="gsBack">← К Клаве</button></div>`;
    s.appendChild(box);
    const n = el("gsGot"), count = (from, to) => { const t0 = performance.now(), step = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / 800)); n.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    count(0, r.got);
    let adAt = 0;   // ролик загружается. Уйти можно в любой момент: тогда он больше не нужен, и запрос обрываем
    if (ad) {
      ad.warm(); const b = el("gsAd");
      b.addEventListener("click", () => {
        if (b.disabled) return;
        b.disabled = true; adAt = 1; b.innerHTML = "<b>Загружаю ролик…</b>";
        const go = ad.watch({ h: r.got, gone: () => !box.isConnected, slow: () => { if (box.isConnected) b.innerHTML = "<b>Загружаю ролик…</b><small>Реклама отвечает долго, пробую ещё раз</small>"; },
          ok: (h, gl) => {   // ролик досмотрен: ❤️ и 💎 уже в копилке
            lastGot += h;
            if (!box.isConnected) return api.toast(`+${h} ❤️ и +${gl} 💎 за рекламу`);
            b.className = "gs-ad done"; b.innerHTML = `<b>✓ ${h ? "Удвоено!" : "Начислено!"} <em>${h ? `+${h} ❤️ ` : ""}+${gl} 💎</em></b>`; el("gsGl").hidden = false; if (h) count(r.got, r.got + h); if (api.confetti) api.confetti(30);
          },
          end: (ok) => { adAt = 0; if (!ok && box.isConnected) { b.disabled = false; b.innerHTML = offer(r.got, ad.gl); } } });
        if (!go) { adAt = 0; b.disabled = false; b.innerHTML = offer(r.got, ad.gl); }
      });
    }
    const leave = () => { if (adAt) ad.stop(); };
    if (r.got >= g.max * 0.5 && api.confetti) api.confetti(36);
    el("gsAgain").addEventListener("click", () => { leave(); start(id, true); });
    el("gsBack").addEventListener("click", () => { leave(); close(); });
  }
  function back() {   // ✕ во время игры: выйти без лайков; после конца — просто вернуться
    if (running) { running(); running = null; close(); api.toast("Игра прервана — лайки за неё не начислены"); }
    else close();
  }
  function close() {
    if (running) { running(); running = null; }
    const s = screen(); if (s.hidden) return;
    s.hidden = true; s.innerHTML = ""; cur = null;
    document.body.classList.remove("gs-on");
    tgLeave();
    api.onClose(lastGot);
  }

  // новые игры из других файлов (games2.js): карточки — в начало списка
  const add = (defs, fns) => { defs.forEach((g) => { g.max = toHearts(g.maxP); }); LIST.unshift(...defs); Object.assign(G, fns); };
  window.KlavaGames = { LIST, open, close, add, init: (a) => { api = a; }, DIFF };
})();

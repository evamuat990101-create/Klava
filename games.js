// Мини-игры для заработка лайков (вкладка «Игры»).
// Каждая игра — функция (area, hud, end, api) => stop:
//   area — куда рисовать, hud.time/hud.score — строка над игрой, end({score, title, text}) — конец,
//   stop() — остановить таймеры, если игрок вышел раньше.
(function () {
  "use strict";

  const LIST = [
    { id: "petal", icon: "🌷", name: "Смена в «Лепесток-24»", desc: "Лови заказы в цветочном киоске. Жору не трогай!", max: 180 },
    { id: "rain", icon: "🌸", name: "Цветочный дождь", desc: "Лови корзинкой цветы с неба. Носки Жоры и кетчуп — мимо!", max: 180 },
    { id: "gems", icon: "💠", name: "Кристаллики", desc: "Меняй соседние кристаллики местами: три в ряд — и они твои.", max: 200 },
    { id: "pairs", icon: "🃏", name: "Найди пару", desc: "Открывай карточки и запоминай, где какой наряд.", max: 150 },
    { id: "nails", icon: "💅", name: "Маникюр", desc: "Жми, когда кисточка над ногтем. Ровно — больше лайков.", max: 150 },
    { id: "cake", icon: "🎂", name: "Свадебный торт", desc: "Ставь коржи ровно друг на друга — торт на свадьбу бывшего.", max: 180 },
  ];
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
      if (isZhora) { got = Math.max(0, got - 10); c.textContent = "💢"; api.toast("Жора съел заказ! −10 ❤️"); }
      else { got += val; c.textContent = ""; }   // поймала — клетка просто пустеет
      cur = -1; hud.score(got);
    }));
    function stop() { clearInterval(step); clearInterval(timer); }
    return stop;
  };

  // ---------- 2. Цветочный дождь: 30 с, корзинка ездит за пальцем ----------
  G.rain = (area, hud, end, api) => {
    const TIME = 30000;
    const W = area.clientWidth, H = Math.min(430, Math.round(W * 1.15)), dpr = window.devicePixelRatio || 1;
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
          if (it.val < 0) { got = Math.max(0, got + it.val); flash = 300; api.toast(it.msg + " −10 ❤️"); } else got += it.val;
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
  G.gems = (area, hud, end) => {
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
        got += m.size; hud.score(Math.min(got, 200));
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
    function finish() { if (finished) return; finished = true; end({ score: Math.min(got, 200), title: "ВРЕМЯ!", text: "Кристаллики собраны" }); }
    function stop() { clearInterval(timer); over = true; finished = true; }
    return stop;
  };

  // ---------- 4. Найди пару: 8 пар, 60 с, 12 ❤️ за пару + секунды, что остались ----------
  G.pairs = (area, hud, end) => {
    const SET = ["👗", "👠", "💄", "💅", "🎀", "👑", "💍", "🦜"];
    const deck = shuffle([...SET, ...SET]);
    area.innerHTML = `<div class="pairs">${deck.map((e, i) => `<button class="pcard" data-i="${i}"><span>${e}</span></button>`).join("")}</div>
      <div class="mg-tip">Открой две карточки. Одинаковые останутся открытыми.</div>`;
    const cards = [...area.querySelectorAll(".pcard")];
    let open = [], found = 0, got = 0, lock = false, left = 60, done = false;
    hud.time(left + " с");
    const timer = setInterval(() => { left--; hud.time(left + " с"); if (left <= 0) finish("ВРЕМЯ!", "Пары найдены"); }, 1000);
    cards.forEach((card, i) => card.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (lock || done || card.classList.contains("up")) return;
      card.classList.add("up"); open.push(i);
      if (open.length < 2) return;
      const [a, b] = open; open = [];
      if (deck[a] === deck[b]) {
        cards[a].classList.add("done"); cards[b].classList.add("done");
        found++; got += 12; hud.score(got);
        if (found === SET.length) { got += left; hud.score(got); finish("ВСЕ ПАРЫ!", `Бонус за скорость +${left} ❤️. Итого`); }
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
  G.nails = (area, hud, end) => {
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
      if (d <= zw * 0.18) { got += 15; n.classList.add("perfect"); n.style.background = color; go.textContent = "Идеально! +15"; }
      else if (d <= zw / 2) { got += 8; n.classList.add("ok"); n.style.background = color; go.textContent = "Ровно +8"; }
      else { n.classList.add("miss"); go.textContent = "Клякса!"; }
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
  G.cake = (area, hud, end) => {
    const W = area.clientWidth, H = 380, LH = 24, MAXL = 15, BASE = 170;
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
      const shift = Math.max(0, (stack.length - 10) * LH);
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

  // ---------- запуск ----------
  let api = null, running = null;   // running — stop() текущей игры
  function play(id) {
    if (running) { running(); running = null; }   // на всякий случай: две игры сразу не идут
    const g = LIST.find((x) => x.id === id);
    api.modal(`<div class="mg"><div class="mg-h"><b>${g.icon} ${g.name}</b><button class="mg-x" id="mgQuit" aria-label="Выйти">✕</button></div>
      <div class="mg-st"><span id="mgT"></span><span><b id="mgS">0</b> ❤️</span></div><div class="mg-area" id="mgA"></div></div>`, "game");
    const el = (i) => document.getElementById(i);
    const hud = { time: (t) => { const e = el("mgT"); if (e) e.textContent = t; }, score: (s) => { const e = el("mgS"); if (e) e.textContent = s; } };
    let done = false;
    const stop = G[id](el("mgA"), hud, (res) => { if (done) return; done = true; running = null; api.onEnd(id, res); }, api);
    running = stop;
    el("mgQuit").addEventListener("click", () => {
      if (done) return; done = true; stop(); running = null; api.closeModal(); api.toast("Игра прервана — лайки не начислены");
    });
  }

  window.KlavaGames = { LIST, play, init: (a) => { api = a; } };
})();

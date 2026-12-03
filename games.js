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
    { id: "petal", icon: "🌷", name: "Смена в «Лепесток-24»", desc: "Лови заказы в цветочном киоске. Жору не трогай!", maxP: 180 },
    { id: "rain", icon: "🌸", name: "Цветочный дождь", desc: "Лови корзинкой цветы с неба. Носки Жоры и кетчуп — мимо!", maxP: 180 },
    { id: "gems", icon: "💠", name: "Кристаллики", desc: "Меняй соседние кристаллики местами: три в ряд — и они твои.", maxP: 200 },
    { id: "pairs", icon: "🃏", name: "Найди пару", desc: "Открывай карточки и запоминай, где какой наряд.", maxP: 150 },
    { id: "nails", icon: "💅", name: "Маникюр", desc: "Жми, когда кисточка над ногтем. Ровно — больше лайков.", maxP: 150 },
    { id: "cake", icon: "🎂", name: "Свадебный торт", desc: "Ставь коржи ровно друг на друга — торт на свадьбу бывшего.", maxP: 180 },
  ];
  LIST.forEach((g) => (g.max = toHearts(g.maxP)));   // 60 / 60 / 67 / 50 / 50 / 60 ❤️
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
        got += m.size; hud.score(Math.min(got, 200)); api.haptic("light");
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
    function finish() { if (finished) return; finished = true; end({ score: Math.min(got, 200), title: "ВРЕМЯ!", text: `Кристалликов собрано: ${got}` }); }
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
  function start(id) {
    if (running) { running(); running = null; }   // две игры сразу не идут
    const g = LIST.find((x) => x.id === id); cur = id;
    const s = screen(); s.dataset.g = id;
    s.innerHTML = `<div class="gs-in">
      <div class="gs-top"><button class="gs-x" id="gsQuit">✕ Закрыть</button><div class="gs-name"><i>${g.icon}</i><b>${g.name}</b></div></div>
      <div class="gs-st"><span class="gs-t">⏱ <b id="mgT"></b></span><span class="gs-s"><b id="mgS">0</b> ❤️ <small>из ${g.max}</small></span></div>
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
    const stop = G[id](el("mgA"), hud, (res) => { if (done) return; done = true; running = null; finish(id, res); }, api);
    running = () => { done = true; stop(); };
    el("gsQuit").addEventListener("click", back);
  }
  // конец игры: итог прямо на игровом экране, «Ещё раз» или «К Клаве»
  function finish(id, res) {
    const g = LIST.find((x) => x.id === id);
    const r = api.onEnd(id, toHearts(res.score || 0));
    lastGot += r.got;
    const s = screen(), box = document.createElement("div");
    box.className = "gs-end";
    box.innerHTML = `<div class="gs-card"><div class="big-t">${res.title}</div>
      <div class="gs-got">+<b id="gsGot">0</b> ❤️</div>
      <div class="sub">${res.text}</div>
      ${r.record ? `<div class="gs-rec">🏆 Новый рекорд!</div>` : `<div class="sub">Рекорд: ${r.best} ❤️ из ${r.max}</div>`}
      <button class="btn big" id="gsAgain">▶ Ещё раз</button>
      <button class="btn big dark" id="gsBack">← К Клаве</button></div>`;
    s.appendChild(box);
    const n = el("gsGot"), t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / 800); n.textContent = Math.round(r.got * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    if (r.got >= g.max * 0.5 && api.confetti) api.confetti(36);
    el("gsAgain").addEventListener("click", () => start(id));
    el("gsBack").addEventListener("click", close);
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

  window.KlavaGames = { LIST, open, close, init: (a) => { api = a; } };
})();

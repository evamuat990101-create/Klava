// games3.js — «Ожерелье Клавы» (январь 2027): игра с прыжками, 20 уровней. Сюжет, враги, уровни, рисунки и музыка свои.
// Ветер порвал бусы, бусины разлетелись по городу. Уровень пройден — бусина вернулась на нитку; карта уровней и есть ожерелье.
// Враги — обиженные вещи: прыгнула сверху — повязала бантик, вещь подобрела. Держишь «прыжок» в падении — раскрывается зонтик, над вентилятором он поднимает вверх.
// SIM — правила без рисования (их же гоняет проверка проходимости), дальше — рисунок и управление. Прогресс — S.neck (game.js, api.neck).
(function () {
  "use strict";
  // ---------- уровни ----------
  // Кусок уровня: первая строка — земля (верх на ряду 10), дальше ряды 9, 8, 7… снизу вверх.
  // # камень, = полка (снизу проходишь), B коробка (рассыпается), S пуфик-пружина, ^ булавки, c кактус, f вентилятор, o монетка, * бусинка, M зеркальце (отсюда продолжишь),
  // K старт, P большая бусина (конец), s носок, v пылесос, m моль, h полка ездит вбок, w полка ездит вверх-вниз
  const C = {
    st: ["##########", ".K........", ".....ooo.."],
    fl: ["############", "............", "..ooo..ooo.."],
    up: ["############", ".....###....", "....ooooo..."],
    g2: ["####..#####", "...........", "....oo.....", "....oo....."],
    g3: ["#####...#####", ".............", "....o...o....", ".....ooo....."],
    la: ["##############", "..............", "...===........", "...ooo........", ".......===....", ".......ooo....", "...===........", "....*........."],
    s1: ["#############", ".......s.....", "...oo...oo..."],
    s2: ["################", "...#...s..s..#..", ".....oo..oo....."],
    pf: ["##############", ".....S........", "..............", "..............", "..............", ".......====...", ".......oooo...", "........*....."],
    pn: ["#############", "....^^^......", ".............", "....ooo......"],
    bx: ["####.......####", "....BB.BB......", "...............", "....oo.oo......"],
    mh: ["####.h......####", "................", "................", ".....oo..oo....."],
    hl: ["################", "...##########...", ".....######.....", ".......##.......", "......oooo......"],
    mo: ["#####...#######", "...............", "..........oo...", "......m........", ".....ooo......."],
    va: ["##################", "..#.......v....#..", "....ooo...ooo....."],
    fa: ["################", ".....f..........", "................", ".....o..........", ".....o..........", ".....o...#####..", ".....o...ooo....", "..........*....."],
    fw: ["##################", ".....f...####.....", ".........####.....", ".....o...####.....", ".....o...####.....", ".....o...####.....", ".....o...oooo....."],
    pp: ["################", "...^^^^^^^^^^...", "...==..==..==...", "...oo..oo..oo..."],
    mi: ["########", "...M....", "........", "..ooo..."],
    gl: ["#####.....######", "................", "................", ".....ooooo......", "......ooo......."],
    gx: ["#####.......######", "..................", "..................", "......oooooo......", ".....oo...........", ".................."],
    ca: ["##############", "....c....c....", "..............", "....o....o...."],
    tu: ["################", "........s.......", "==..............", "..############..", "..oooo.*..oooo.."],
    bs: ["####..........####", "....BB............", "...............oo.", "........BB........", ".........o........", "............BB....", "............oo...."],
    bb: ["####S...S...S.#####", "...................", "...................", "...................", "....o...o...o......", "......o...o........", "...................", "........*.........."],
    mv: ["####..w...#########", "...................", "...................", "..........####.....", "..........####.....", "..........####.....", ".....oo...oooo.....", "...........*......."],
    cl: ["####............####", "....===.............", "....................", ".........===....oo..", ".........ooo........", "..............===...", "..............ooo..."],
    sw: ["####################", "...s...#####...s....", "..oo....###...oo....", ".........#..........", "........ooo........."],
    fp: ["######..........######", "....f.................", "......................", "....o.................", "....o...ooo...........", "....o......ooo........", "..............ooo....."],
    mm: ["####.h......h...####", "....................", "....................", "......oo......oo....", "..........m........."],
    dn: ["####################", "....#####....^^.....", "==..#####...........", "....#####...........", "..==#####....oo.....", "....oo*oo..........."],
    vc: ["######################", "...#......v...c...#...", "......................", "......======..........", "......oooooo.........."],
    ms: ["####...####...####", "..................", "....o.......o.....", "....ooo...ooo.....", ".......m.........."],
    cb: ["####............####", "....BB..............", "........BB..........", "............BB......", "....oo..oo..oo......"],
    pg: ["##########.....#####", "......S.............", "....................", "....................", "..........ooo.......", "........ooooooo.....", "..........*........."],
    sp: ["####################", "....^^..s..^^.......", "...............oo...", "....oo.....oo.......", "........oo.........."],
    fn: ["####............#####", ".f...................", ".....................", ".o......f............", ".o...........oo......", ".o...oo...oo.........", "....................."],
    hi: ["################", "................", "....====........", "................", "..........====..", "..........oooo..", "....====........", "....oooo........", "......*........."],
    wl: ["####...w....########", "....................", "....................", "............########", "............########", "............########", "............########", "............oo..oo..", "..............*....."],
    br: ["##########", "..........", "...oooo..."],
    en: ["#############", ".........P...", ".....ooo....."],
  };
  // w — район: 0 двор, 1 ярмарка, 2 кондитерская, 3 небо. chase — скорость великана-пылесоса, который гонится сзади
  const LV = [
    { w: 0, n: "Первые шаги", m: "st fl up la g2 fl s1 mi up g2 s1 fl en", tip: "Стрелки — бежать, большая кнопка — прыгать. Держишь дольше — прыжок выше" },
    { w: 0, n: "Носочная улица", m: "st s1 g2 la s1 up mi g3 s2 pf hl fl en", tip: "Прыгни на носок сверху — повяжешь бантик, и он подобреет" },
    { w: 0, n: "Пуфики и булавки", m: "st pn pf g3 s1 hi mi pn s2 g2 pf ca fl en", tip: "Розовый пуфик подбрасывает высоко" },
    { w: 0, n: "Зонтик пригодится", m: "st g3 gl fl ca la mi gl s2 pn gl hl en", tip: "Держи прыжок в воздухе — раскроется зонтик, и Клава полетит дальше" },
    { w: 0, n: "Побег от пылесоса", m: "st fl g2 up fl g3 hl mi fl pn g3 up gl fl en", chase: 3.3, tip: "Беги! Великан-пылесос втягивает всё подряд" },
    { w: 1, n: "Вечерняя ярмарка", m: "st fa s1 mh fl pp mi la g3 va fa br en", tip: "Вентилятор поднимает Клаву с раскрытым зонтиком" },
    { w: 1, n: "Шляпные коробки", m: "st bx s1 pf bx mi fw va g3 bs fl en", tip: "Коробки рассыпаются под ногами — не стой на них" },
    { w: 1, n: "Моль и фонари", m: "st mo ca fw mo mi tu ms pf mh s2 br en", tip: "Моль летает вверх-вниз. Подожди, пока поднимется" },
    { w: 1, n: "Крыши палаток", m: "st hi cl va mh mi pp gx br mo bs fa en", tip: "Пылесос тянет к себе, если стоять перед ним" },
    { w: 1, n: "Снова погоня", m: "st fl g3 pn up gl br mi bx fl g3 pp hl gl en", chase: 3.6, tip: "Великан вернулся. Не останавливайся" },
    { w: 2, n: "Карамельная река", m: "st bb s2 cb fw mi mh vc pg la sp en", tip: "С пуфика на пуфик: целься в следующий, пока летишь" },
    { w: 2, n: "Торт в три этажа", m: "st hi mv sw cl mi dn bx va fa mo br en", tip: "Полка-лифт ждать не любит: запрыгивай, когда она внизу" },
    { w: 2, n: "Булавочный пирог", m: "st sp pp mm ca mi cb tu pg fp ms br en", tip: "Булавки — только перепрыгивать" },
    { w: 2, n: "Сквозняк на кухне", m: "st fw fp s2 fn br mi vc gx fa mv mo en", tip: "От вентилятора к вентилятору: зонтик не закрывай" },
    { w: 2, n: "Великан-сладкоежка", m: "st g3 up bx pn gl br mi cb fl ms pp g3 hl en", chase: 3.9, tip: "Он съест и торт, и тебя. Вперёд!" },
    { w: 3, n: "Выше крыш", m: "st cl ms wl mm mi pg fn sw bb br en", tip: "Внизу только облака. Смотри, куда приземлишься" },
    { w: 3, n: "Звёздные полки", m: "st mm bs fp vc mi wl cb mo hi gx en", tip: "Две полки ездят навстречу друг другу" },
    { w: 3, n: "Лунный сквозняк", m: "st fn sp bb dn br mi fp mm va wl pg en", tip: "Зонтик и вентилятор — лучшие друзья" },
    { w: 3, n: "Почти у цели", m: "st bb mv sp mm cb mi vc fn ms wl bs br en", tip: "Самый длинный путь. Зеркальце — на середине" },
    { w: 3, n: "Последняя бусина", m: "st ms gx cb pn br pp mi mm bx gl sp cl g3 hl en", chase: 4.1, tip: "Последняя погоня. Ожерелье почти собрано!" },
  ];
  const ROWS = 24, GR = 20;   // рядов в уровне и ряд, на котором верх земли (запас сверху — для пуфиков и вентиляторов)

  // ---------- правила ----------
  // Всё в клетках и секундах, шаг ровно 1/120 — поэтому одинаково на любом телефоне и в проверке
  const SIM = (() => {
    const DT = 1 / 120, RUN = 5.3, ACC = 46, AIR = 34, JV = 15.4, G1 = 42, G2 = 74, GF = 46, VMAX = 15, GLIDE = 2.5, BW = 0.3, BH = 1.82, WIND = 7, SPRING = 22.4;
    function build(k) {
      const L = LV[k], parts = L.m.split(" ").map((n) => C[n]), w = parts.reduce((a, p) => a + p[0].length, 0), T = Array.from({ length: ROWS }, () => new Array(w).fill("."));
      const E = [], X = [], MV = [], F = []; let x0 = 0, K = { x: 1.5, y: GR }, P = { x: w - 3, y: GR }; const MR = [];
      parts.forEach((p) => {
        const n = p[0].length;
        for (let x = 0; x < n; x++) { if (p[0][x] === "#" || p[0][x] === "S") for (let y = GR; y < ROWS; y++) T[y][x0 + x] = "#"; }
        p.forEach((row, i) => {
          const y = GR - i; if (row.length !== n) throw new Error("ряд " + i + " в куске " + p[0]);
          for (let x = 0; x < n; x++) {
            const ch = row[x], X0 = x0 + x; if (ch === "." || (ch === "#" && !i)) continue;
            if (ch === "#" || ch === "=" || ch === "B") T[y][X0] = ch;
            else if (ch === "S") F.push({ k: "S", x: X0, y: i ? y : GR - 1 + 0.0001 | 0, hit: 0 });
            else if (ch === "^" || ch === "c") F.push({ k: ch, x: X0, y });
            else if (ch === "f") F.push({ k: "f", x: X0, y });
            else if (ch === "o" || ch === "*") X.push({ k: ch, x: X0 + 0.5, y: y + 0.5 });
            else if (ch === "M") MR.push({ x: X0 + 0.5, y: y + 1, on: 0 });
            else if (ch === "K") K = { x: X0 + 0.5, y: y + 1 };
            else if (ch === "P") P = { x: X0 + 0.5, y: y + 1 };
            else if (ch === "h" || ch === "w") MV.push({ k: ch, x: X0, y, n: 2 });
            else E.push({ k: ch, x: X0 + 0.5, y: y + 1, id: E.length });
          }
        });
        x0 += n;
      });
      const sol = (x, y) => (y < 0 ? false : x < 0 || x >= w ? true : y >= ROWS ? false : T[y][x] === "#");
      // полка вбок ходит от стены до стены (или до соседней полки), вверх-вниз — на пять клеток
      MV.forEach((m) => { if (m.k === "w") { m.a = m.y - 6; m.b = m.y; m.sp = 1.5; return; } let a = m.x, b = m.x; while (!sol(a - 1, m.y) && m.x - a < 5) a--; while (!sol(b + 2, m.y) && b - m.x < 7 && !MV.some((q) => q !== m && q.k === "h" && q.x > m.x && b + 2 >= q.x - 1)) b++; MV.forEach((q) => { if (q !== m && q.k === "h" && q.x < m.x && m.x - q.x < 12) a = Math.max(a, m.x - 2); }); m.a = a; m.b = b; m.sp = 2; });
      // носок и пылесос ходят по своей площадке и не падают
      E.forEach((e) => { const y = Math.round(e.y); if (e.k === "m") { e.y0 = e.y - 0.5; return; } let a = Math.floor(e.x), b = a; while (sol(a - 1, y) && !sol(a - 1, y - 1) && !F.some((f) => f.x === a - 1 && f.y === y - 1) && e.x - a < 5) a--; while (sol(b + 1, y) && !sol(b + 1, y - 1) && !F.some((f) => f.x === b + 1 && f.y === y - 1) && b - e.x < 5) b++; e.a = a + 0.5; e.b = b + 0.5; });
      const coins = X.filter((q) => q.k === "o").length;
      return { k, L, w, T, E, X, MV, F, K, P, MR, coins, sol };
    }
    const tri = (t, p) => { const q = ((t / p) % 2 + 2) % 2; return q < 1 ? q : 2 - q; };
    const mvAt = (m, t) => { const d = Math.max(0.001, m.b - m.a), v = tri(t + (m.k === "h" ? (m.x - m.a) / m.sp : 0), d / m.sp); return m.k === "h" ? { x: m.a + d * v, y: m.y } : { x: m.x, y: m.b - d * v }; };
    const enAt = (e, t) => { if (e.k === "m") return { x: e.x + Math.sin(t * 0.9 + e.id) * 0.8, y: e.y0 + Math.sin(t * 1.9 + e.id) * 1.9, d: Math.cos(t * 0.9 + e.id) > 0 ? 1 : -1 }; const d = Math.max(0.001, e.b - e.a), sp = e.k === "v" ? 1.5 : 1.15, q = tri(t + (e.x - e.a) / sp, d / sp), q2 = tri(t + 0.05 + (e.x - e.a) / sp, d / sp); return { x: e.a + d * q, y: e.y - (e.k === "s" ? Math.abs(Math.sin(t * 5 + e.id)) * 0.22 : 0), d: q2 > q ? 1 : -1 }; };
    function start(W, from) {
      const c = from || W.K; return { W, t: 0, x: c.x, y: c.y, vx: 0, vy: 0, g: true, coy: 0, buf: 0, jh: false, gl: false, face: 1, inv: 0, ride: -1, got: 0, beads: 0, lives: 3, done: 0, dead: 0, ck: W.K, box: {}, eaten: {}, tame: {}, fell: 0, ch: W.L.chase ? -7 : null, ev: [] };
    }
    const copy = (s) => Object.assign({}, s, { box: Object.assign({}, s.box), eaten: Object.assign({}, s.eaten), tame: Object.assign({}, s.tame), ev: [] });
    const solid = (s, x, y) => { const W = s.W; if (W.sol(x, y)) return true; return y >= 0 && y < ROWS && x >= 0 && x < W.w && W.T[y][x] === "B" && !(s.box[x + "," + y] < 0); };
    const hitX = (s, x, y) => { const a = Math.floor(x - BW), b = Math.floor(x + BW), c = Math.floor(y - BH), d = Math.floor(y - 0.001); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) if (solid(s, i, j)) return true; return false; };
    function hurt(s, why, fall) {   // потеряла каблучок: вернуться к зеркальцу (если упала) или замигать
      if (s.inv > 0 && !fall) return; s.lives--; s.ev.push(["hurt", why]); if (s.lives <= 0) { s.dead = 1; return; }
      s.inv = 1.8; if (fall) { s.x = s.ck.x; s.y = s.ck.y; s.vx = s.vy = 0; s.g = true; s.ride = -1; s.fell++; if (s.ch != null) s.ch = Math.min(s.ch, s.x - 9); } else { s.vy = -9; s.vx = -s.face * 4; s.g = false; }
    }
    function step(s, I) {   // I: { d: -1|0|1, j: держит прыжок }
      if (s.done || s.dead) return; const W = s.W; s.t += DT; s.inv = Math.max(0, s.inv - DT); const press = I.j && !s.jh; s.jh = !!I.j; if (press) s.buf = 0.12; else s.buf = Math.max(0, s.buf - DT); s.coy = s.g ? 0.1 : Math.max(0, s.coy - DT);
      // вместе с полкой
      if (s.ride >= 0) { const m = W.MV[s.ride], a = mvAt(m, s.t - DT), b = mvAt(m, s.t); if (!hitX(s, s.x + b.x - a.x, s.y)) s.x += b.x - a.x; s.y = b.y; }
      const tgt = I.d * RUN, ac = (s.g ? ACC : AIR) * DT; s.vx += Math.max(-ac, Math.min(ac, tgt - s.vx)); if (I.d) s.face = I.d;
      for (const e of W.E) if (e.k === "v" && !s.tame[e.id]) { const p = enAt(e, s.t), dx = p.x - s.x; if (Math.abs(p.y - s.y) < 1.2 && Math.sign(-dx) === p.d && Math.abs(dx) < 3.4) s.vx += Math.sign(dx) * 11 * DT; }   // пылесос тянет к себе
      if (s.buf > 0 && s.coy > 0) { s.vy = -JV; s.buf = s.coy = 0; s.g = false; s.ride = -1; s.ev.push(["jump"]); }
      let wind = 0; for (const f of W.F) if (f.k === "f" && Math.abs(s.x - f.x - 0.5) < 0.85 && s.y <= f.y + 1 && s.y > f.y - WIND) wind = 1;
      s.gl = !s.g && s.jh && (s.vy > -1 || wind > 0);
      if (s.gl && wind) s.vy += (-5.4 - s.vy) * Math.min(1, DT * 9); else if (s.gl && s.vy >= 0) s.vy += (GLIDE - s.vy) * Math.min(1, DT * 9);   // под зонтиком тяжесть не разгоняет: падает ровно GLIDE
      else s.vy += (s.vy < 0 ? (s.jh ? G1 : G2) : GF) * DT; s.vy = Math.min(s.vy, VMAX);
      // вбок
      let nx = s.x + s.vx * DT; if (hitX(s, nx, s.y)) { nx = s.vx > 0 ? Math.floor(nx + BW) - BW - 0.001 : Math.ceil(nx - BW) + BW + 0.001; if (hitX(s, nx, s.y)) nx = s.x; s.vx = 0; } s.x = Math.max(BW, Math.min(W.w - BW, nx));
      // вверх-вниз
      const oy = s.y, ny = s.y + s.vy * DT, a = Math.floor(s.x - BW), b = Math.floor(s.x + BW); s.g = false; const wasRide = s.ride; s.ride = -1;
      if (s.vy < 0) { const c = Math.floor(ny - BH); let bump = false; for (let i = a; i <= b; i++) if (solid(s, i, c)) bump = true; if (bump) { s.y = c + 1 + BH + 0.001; s.vy = 0; } else s.y = ny; }
      else {
        let land = null; const r0 = Math.floor(oy - 0.001), r1 = Math.floor(ny + 0.02);
        for (let r = r0; r <= r1 && land == null; r++) for (let i = a; i <= b; i++) { if (r < 0 || r >= ROWS || i < 0 || i >= W.w) continue; const q = W.T[r][i], ok = solid(s, i, r) || (q === "=" && oy <= r + 0.03); if (ok && oy <= r + 0.06) { land = r; if (q === "B" && s.box[i + "," + r] == null) s.box[i + "," + r] = 0.55; } }
        for (let i = 0; i < W.MV.length; i++) { const m = W.MV[i], p = mvAt(m, s.t), o = mvAt(m, s.t - DT); if (s.x + BW > p.x && s.x - BW < p.x + m.n && oy <= o.y + 0.08 + (wasRide === i ? 0.2 : 0) && ny >= p.y - 0.03 && (land == null || p.y < land)) { land = p.y; s.ride = i; } }
        if (land != null) { if (s.vy > 6) s.ev.push(["land"]); s.y = land; s.vy = 0; s.g = true; } else s.y = ny;
      }
      for (const key in s.box) if (s.box[key] > 0) { s.box[key] -= DT; if (s.box[key] <= 0) { s.box[key] = -1; s.ev.push(["box", key]); } } else if (s.box[key] < 0) { s.box[key] -= DT; if (s.box[key] < -4) { const [i, j] = key.split(",").map(Number); if (Math.abs(s.x - i - 0.5) > 1.4 || Math.abs(s.y - j) > 2.2) delete s.box[key]; } }   // рассыпалась — через три секунды снова на месте
      // пуфик, булавки, кактус
      for (const f of W.F) { const dx = Math.abs(s.x - f.x - 0.5); if (f.k === "S" && dx < 0.78 && s.vy >= 0 && s.y > f.y + 0.35 && oy <= f.y + 0.75 + (f.y === GR - 1 ? 0.3 : 0)) { s.vy = -SPRING; s.g = false; s.ride = -1; s.y = Math.min(s.y, f.y + 0.4); s.ev.push(["spring", f]); } if ((f.k === "^" && dx < 0.66 && s.y > f.y + 0.52 && s.y - BH < f.y + 1) || (f.k === "c" && dx < 0.6 && s.y > f.y - 0.12 && s.y - BH < f.y + 1)) hurt(s, f.k); }
      // вещи
      for (const e of W.E) { if (s.tame[e.id]) continue; const p = enAt(e, s.t), h = e.k === "v" ? 1.15 : e.k === "m" ? 0.8 : 1.05, hw = e.k === "v" ? 0.72 : 0.45; if (Math.abs(p.x - s.x) < hw + BW && s.y > p.y - h && s.y - BH < p.y) { if (s.vy > 0.5 && oy <= p.y - h + 0.5) { s.tame[e.id] = s.t; s.vy = s.jh ? -12.5 : -8.5; s.g = false; s.ev.push(["tame", e, p]); } else hurt(s, e.k); } }
      for (let i = 0; i < W.X.length; i++) { const q = W.X[i]; if (!s.eaten[i] && Math.abs(q.x - s.x) < 0.75 && q.y > s.y - BH - 0.45 && q.y < s.y + 0.35) { s.eaten[i] = 1; if (q.k === "o") s.got++; else s.beads++; s.ev.push([q.k === "o" ? "coin" : "bead", q]); } }
      for (const m of W.MR) if (!m.on0 && s.ck !== m && Math.abs(m.x - s.x) < 0.9 && Math.abs(m.y - s.y) < 2) { s.ck = m; s.ev.push(["mirror", m]); }
      if (s.ch != null) { const gap = s.x - s.ch; s.ch += W.L.chase * DT * (gap > 11 ? 1.5 : 1); if (gap < 1.3) { hurt(s, "V", true); } }
      if (s.y > ROWS + 1.5) hurt(s, "fall", true);
      if (Math.abs(s.x - W.P.x) < 0.9 && Math.abs(s.y - W.P.y) < 2.6) { s.done = 1; s.ev.push(["win"]); }
    }
    return { DT, build, start, step, copy, mvAt, enAt, WIND, ROWS, GR, BW, BH };
  })();
  window.KlavaNeck = { SIM, LV, C };
  const KG = window.KlavaGames, KT = KG && KG.kit; if (!KT) return;   // без рисования (проверка уровней) дальше не идём
  const { board, ready, frames, spr, put, fs, disk, oval, rr, poly, star, bits, floats, me, line, bulb, BULB, OL, TAU, rnd, pick, clamp, mix } = KT;

  // ---------- рисунки ----------
  const AREA = [
    { n: "Наш двор", a: "#9FE0FF", b: "#FFF2D2", body: "#EDBE90", ln: "#DDA673", top: "#79D893", hi: "#A9EEB6", sh: "#C98E5C", far: "#BFD9F2", near: "#A9D9C0", bead: "#FF7FB6" },
    { n: "Ярмарка", a: "#3A2A7C", b: "#F593AE", body: "#B98258", ln: "#9C6A44", top: "#FF6F91", hi: "#FFF1E6", sh: "#84563A", far: "#6A4E9E", near: "#8A62B0", bead: "#FFC93A" },
    { n: "Кондитерская", a: "#FFDCE9", b: "#FFF8DC", body: "#F7C7A3", ln: "#F2A9B8", top: "#FFF7EE", hi: "#FFFFFF", sh: "#D98C7A", far: "#FBC9DA", near: "#F7B2CC", bead: "#6FD6B4" },
    { n: "Звёздное небо", a: "#1D1B58", b: "#9A62D2", body: "#9486E6", ln: "#7E6FD6", top: "#F4F0FF", hi: "#FFFFFF", sh: "#5D4FB8", far: "#3A348C", near: "#564AAE", bead: "#B48CF2" },
  ];
  const coin = (c, r, k) => { c.save(); c.scale(Math.max(0.16, Math.abs(k)), 1); disk(c, 0, 0, r, "#FFC93A", 2); disk(c, 0, 0, r * 0.7, "#FFE07A", 1.2, "#E0A21E"); c.fillStyle = "#C97F12"; c.font = `900 ${Math.round(r * 1.15)}px Mont, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("К", 0, r * 0.08); c.textBaseline = "alphabetic"; c.restore(); };
  const pearl = (c, r, col) => { disk(c, 0, 0, r, col, Math.max(1.6, r * 0.11)); c.save(); c.beginPath(); c.arc(0, 0, r * 0.94, 0, TAU); c.clip(); disk(c, r * 0.2, r * 0.3, r * 0.95, "rgba(0,0,0,.08)"); c.restore(); oval(c, -r * 0.34, -r * 0.4, r * 0.3, r * 0.18, "rgba(255,255,255,.92)", 0, 0, -0.6); disk(c, r * 0.36, r * 0.38, r * 0.1, "rgba(255,255,255,.55)"); };
  const bow = (c, r, col) => { for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(k * r * 0.5, -r * 1.1, k * r * 1.7, -r * 0.9, k * r * 1.35, 0); c.bezierCurveTo(k * r * 1.7, r * 0.9, k * r * 0.5, r * 0.9, 0, 0); fs(c, col, 1.8); } disk(c, 0, 0, r * 0.36, col, 1.8); };
  const eyes = (c, x, y, d, ok, r) => { for (const k of [-1, 1]) { if (ok) { c.beginPath(); c.arc(x + k * d, y + 1, r, Math.PI, TAU); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); } else { disk(c, x + k * d, y, r, "#fff", 1.6); disk(c, x + k * d * 0.8, y + 0.6, r * 0.45, OL); line(c, [[x + k * (d + r), y - r * 1.5], [x + k * (d - r * 1.1), y - r * 0.75]], 2.2); } } };
  // вещи: размер — в клетках по 34 точки, t — время, ok — уже с бантиком
  const THINGS = {
    s: (c, t, ok, i) => { const q = ok ? 0 : Math.abs(Math.sin(t * 5 + i)); c.save(); c.scale(1 + (0.5 - q) * 0.08, 1 - (0.5 - q) * 0.1); c.beginPath(); c.moveTo(-9, -35); c.lineTo(9, -35); c.lineTo(10, -12); c.quadraticCurveTo(21, -11, 20, -3); c.quadraticCurveTo(18, 1, 8, 0); c.lineTo(-6, 0); c.quadraticCurveTo(-13, -1, -11, -12); c.closePath(); fs(c, "#7FC8FF", 2.3); c.save(); c.clip(); c.fillStyle = "#fff"; c.fillRect(-14, -26, 30, 4); c.fillRect(-14, -10, 36, 3.6); c.restore(); rr(c, -11, -38, 22, 7, 3, "#FF7FB6", 2); eyes(c, 0, -18, 4.6, ok, 3.3); if (!ok) line(c, [[-3, -11.5], [3, -11.5]], 2); else { c.beginPath(); c.arc(0, -13, 3, 0.2, Math.PI - 0.2); c.lineWidth = 2; c.stroke(); c.translate(0, -38); bow(c, 7, "#FFD34D"); } c.restore(); },
    v: (c, t, ok, i) => { disk(c, -12, -5, 5, "#5D4A78", 2); disk(c, 12, -5, 5, "#5D4A78", 2); rr(c, -21, -33, 42, 28, 12, "#FF8A5C", 2.4); rr(c, -21, -17, 42, 6, 2, "#FFD34D", 1.6); c.beginPath(); c.moveTo(17, -27); c.bezierCurveTo(34, -40, 38, -16, 33, -9); c.lineWidth = 7.5; c.strokeStyle = OL; c.stroke(); c.lineWidth = 4; c.strokeStyle = "#9A8FB0"; c.stroke(); poly(c, [[26, -9], [41, -9], [44, 0], [23, 0]], "#7A4BD6", 2.2); if (!ok) { c.globalAlpha = 0.55; for (let k = 0; k < 4; k++) { const q = 1 - ((t * 1.7 + k / 4) % 1); line(c, [[46 + q * 46, -4 - k * 7], [40 + q * 46, -4 - k * 7]], 2, "#fff"); } c.globalAlpha = 1; } eyes(c, -2, -25, 6, ok, 3.8); if (ok) { c.save(); c.translate(-2, -35); bow(c, 8, "#FF5FA2"); c.restore(); } },
    m: (c, t, ok, i) => { const f = Math.sin(t * (ok ? 9 : 16) + i) * 0.55; for (const k of [-1, 1]) { c.save(); c.scale(k, 1); c.rotate(-0.35 + f * 0.6); oval(c, 15, -5, 15, 9.5, ok ? "#FF9AD0" : "#CDBFA8", 2.2, OL, -0.25); oval(c, 12, 6, 9, 6, ok ? "#FFD34D" : "#B8A88E", 2, OL, 0.35); disk(c, 17, -6, 3.2, ok ? "#fff" : "#9C8B70"); c.restore(); } oval(c, 0, 0, 7.5, 11, ok ? "#7A4BD6" : "#A08E74", 2.2); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 2, -10); c.quadraticCurveTo(k * 7, -19, k * 11, -17); c.lineWidth = 2; c.strokeStyle = OL; c.stroke(); } eyes(c, 0, -3, 3.6, ok, 2.8); },
  };
  function prop(c, k, t, o) {   // неподвижные предметы; точка отсчёта — середина низа клетки
    if (k === "S") { const q = clamp(1 - (t - (o.hit || -9)) * 3, 0, 1); c.save(); c.scale(1 + q * 0.16, 1 - q * 0.42); for (const e of [-11, 11]) rr(c, e - 2.5, -6, 5, 7, 1, "#C98345", 1.8); rr(c, -19, -25, 38, 20, 9, "#FF7FB6", 2.4); line(c, [[-6, -24], [-6, -6]], 1.6, "#D9569A"); line(c, [[6, -24], [6, -6]], 1.6, "#D9569A"); oval(c, 0, -24, 19, 6.5, "#FFA9CE", 2.3); disk(c, 0, -24, 2.2, "#D9569A"); c.restore(); }
    else if (k === "^") { oval(c, 0, -3, 15, 6, "#B48CF2", 2.2); for (const [x, h, q] of [[-9, 22, 0], [0, 27, 1], [9, 21, 2]]) { line(c, [[x, -4], [x * 1.15, -h]], 2.4, "#8C93A8"); disk(c, x * 1.15, -h, 3.5, ["#FF5F7E", "#FFD34D", "#5FD0FF"][q], 1.6); } }
    else if (k === "c") { rr(c, -6, -33, 12, 26, 6, "#4DBB82", 2.3); rr(c, -15, -25, 8, 12, 4, "#4DBB82", 2); rr(c, 7, -29, 8, 13, 4, "#4DBB82", 2); for (const [x, y] of [[-2, -27], [3, -20], [-2, -14]]) line(c, [[x, y], [x + 2, y + 2]], 1.6, "#2A7A52"); disk(c, 0, -34, 4, "#FF7FB6", 1.6); poly(c, [[-11, -11], [11, -11], [8, 0], [-8, 0]], "#E07F4F", 2.3); rr(c, -13, -14, 26, 6, 2, "#F09A66", 2); }
    else if (k === "f") { rr(c, -12, -5, 24, 6, 3, "#5D4A78", 2); disk(c, 0, -17, 14, "#E9F4FF", 2.4); c.save(); c.translate(0, -17); c.rotate(t * 15); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); oval(c, 0, -6.5, 3.4, 6.5, "#5B9BFF"); } c.restore(); disk(c, 0, -17, 3, "#FF5FA2", 1.6); c.beginPath(); c.arc(0, -17, 9, 0, TAU); c.lineWidth = 1; c.strokeStyle = "rgba(58,39,48,.35)"; c.stroke(); }
    else if (k === "M") { const on = o.lit; line(c, [[-9, 0], [0, -14], [9, 0]], 3.4, "#A8744F"); oval(c, 0, -37, 15, 22, on ? "#FFD34D" : "#C9B7A4", 2.4); oval(c, 0, -37, 11, 18, on ? "#E6FAFF" : "#BFD3DE", 1.6); line(c, [[-5, -46], [3, -30]], 3, "rgba(255,255,255,.9)"); if (on) for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.1; c.save(); c.translate(Math.cos(a) * 20, -37 + Math.sin(a) * 24); star(c, 4 + Math.sin(t * 5 + i), "#FFE07A", 1.2, 0.4); c.restore(); } }
    else if (k === "B") { rr(c, -15.5, -24, 31, 24, 4, "#8E6BFF", 2.3); rr(c, -17, -33, 34, 10, 4, "#B49BFF", 2.3); c.fillStyle = "#FFD34D"; c.fillRect(-3, -32, 6, 31); c.save(); c.translate(0, -33); bow(c, 6, "#FFD34D"); c.restore(); }
  }
  // фон района: дальний и ближний слой
  function backs(B, k) {
    const A = AREA[k], mk = (near) => spr(B, 440, 260, (c) => {
      c.translate(-220, -130); const col = near ? A.near : A.far;
      for (const o of [-440, 0, 440]) { c.save(); c.translate(o, 0); for (let i = 0, x = 0; x < 440; i++) {   // края продолжаются с другой стороны — стыка не видно
        c.fillStyle = col; const w = 46 + ((i * 37 + near * 19) % 40), h = (near ? 46 : 92) + ((i * 53 + near * 31) % 66), X = x + w / 2, y = 260 - h;
        if (k === 0) { if (near) { c.beginPath(); c.arc(X, y + 20, w * 0.48, 0, TAU); c.fill(); c.beginPath(); c.arc(X - w * 0.28, y + 40, w * 0.34, 0, TAU); c.arc(X + w * 0.28, y + 40, w * 0.34, 0, TAU); c.fill(); c.fillRect(X - 4, y + 30, 8, h); c.fillRect(x - 2, 240, w + 8, 20); } else { c.fillRect(x, y, w, h); c.beginPath(); c.moveTo(x - 4, y); c.lineTo(X, y - 24); c.lineTo(x + w + 4, y); c.fill(); c.fillStyle = "rgba(255,255,255,.55)"; for (let q = y + 14; q < 240; q += 24) for (let p = x + 9; p < x + w - 10; p += 18) c.fillRect(p, q, 9, 12); c.fillStyle = col; } }
        else if (k === 1) { if (near) { c.beginPath(); c.moveTo(x - 6, y + 34); c.lineTo(X, y); c.lineTo(x + w + 6, y + 34); c.fill(); c.fillRect(x + 2, y + 32, w - 4, h); c.fillStyle = "rgba(255,255,255,.16)"; for (let q = 0; q < 3; q++) c.fillRect(x + 6 + q * (w / 3), y + 34, w / 6, h); c.fillStyle = col; } else if (i === 2) { c.lineWidth = 6; c.strokeStyle = col; c.beginPath(); c.arc(X + 22, 130, 74, 0, TAU); c.stroke(); for (let q = 0; q < 10; q++) { const a = (q * TAU) / 10; c.beginPath(); c.moveTo(X + 22, 130); c.lineTo(X + 22 + Math.cos(a) * 74, 130 + Math.sin(a) * 74); c.lineWidth = 3; c.stroke(); disk(c, X + 22 + Math.cos(a) * 74, 130 + Math.sin(a) * 74, 9, BULB[q % 5]); } c.fillStyle = col; c.fillRect(X + 16, 130, 12, 130); } else c.fillRect(x, 214 - (i % 3) * 14, w, 60); }
        else if (k === 2) { if (near) { c.fillRect(X - 3, y + 20, 6, h); disk(c, X, y + 20, w * 0.38, col); c.lineWidth = 4; c.strokeStyle = "rgba(255,255,255,.6)"; c.beginPath(); for (let a = 0; a < 12; a += 0.3) c.lineTo(X + Math.cos(a) * a * 1.35, y + 20 + Math.sin(a) * a * 1.35); c.stroke(); } else { for (let q = 0; q < 3; q++) { const ww = w * (1 - q * 0.26), yy = 260 - h * (q + 1) / 3; c.fillRect(X - ww / 2, yy, ww, h / 3 + 2); c.fillStyle = "rgba(255,255,255,.6)"; for (let p = 0; p < 4; p++) { c.beginPath(); c.arc(X - ww / 2 + ww * (p + 0.5) / 4, yy + 3, ww / 8, 0, Math.PI); c.fill(); } c.fillStyle = col; } disk(c, X, 260 - h - 7, 7, "#FF6F91"); } }
        else { if (near) { for (const [dx, r] of [[-0.3, 0.3], [0, 0.42], [0.32, 0.28]]) { c.beginPath(); c.arc(X + dx * w, 250 - h * 0.35, r * w * 1.3, 0, TAU); c.fill(); } } else if (i % 2) { c.fillRect(X - 9, y, 18, h); c.fillRect(X - 24, y + 34, 48, h); c.beginPath(); c.moveTo(X - 13, y); c.lineTo(X, y - 30); c.lineTo(X + 13, y); c.fill(); for (const e of [-1, 1]) { c.beginPath(); c.moveTo(X + e * 24 - 8, y + 34); c.lineTo(X + e * 20, y + 14); c.lineTo(X + e * 24 + 8, y + 34); c.fill(); } c.fillStyle = "#FFE9A8"; c.fillRect(X - 3, y + 12, 6, 9); c.fillRect(X - 17, y + 50, 5, 8); c.fillRect(X + 12, y + 50, 5, 8); c.fillStyle = col; } }
        x += w;
      } c.restore(); }
    });
    return [mk(0), mk(1)];
  }

  // ---------- музыка: четыре своих мотива, по одному на район. Играет тихо, молчит вместе со звуком игры ----------
  const TUNE = [
    { bpm: 126, sc: [0, 2, 4, 5, 7, 9, 11], root: 60, a: [0, 2, 4, 2, 7, null, 5, 4, 2, 4, 5, null, 4, null, 2, null, 0, 2, 4, 2, 9, null, 7, 5, 4, 5, 2, 4, 0, null, null, null], b: [0, 4, 3, 4, 0, 5, 4, 0] },
    { bpm: 112, sc: [0, 2, 3, 5, 7, 8, 11], root: 57, a: [4, null, 5, 4, 2, null, 4, null, 2, 1, 0, 1, 2, null, null, null, 4, null, 7, 6, 4, null, 5, null, 4, 2, 1, 2, 0, null, null, null], b: [0, 3, 4, 0, 0, 3, 4, 0] },
    { bpm: 132, sc: [0, 2, 4, 5, 7, 9, 11], root: 65, a: [4, 4, null, 2, 4, 7, null, 4, 5, 5, null, 4, 2, null, null, null, 4, 4, null, 2, 4, 9, null, 7, 5, 4, 2, 1, 0, null, 0, null], b: [0, 0, 3, 4, 0, 5, 1, 4] },
    { bpm: 100, sc: [0, 2, 4, 7, 9], root: 62, a: [0, null, 2, null, 4, null, null, 3, 2, null, 4, null, 5, null, null, null, 6, null, 5, 4, 3, null, 2, null, 3, null, 1, null, 0, null, null, null], b: [0, 3, 2, 3, 0, 4, 2, 0] },
  ];
  function music(k) {
    const AC = window.AudioContext || window.webkitAudioContext, M = TUNE[k]; let c = null, g = null, n = 0, at = 0, tm = 0; const off = () => { try { return localStorage.getItem("klava_neck_mus") === "0"; } catch (e) { return false; } };
    const hush = () => off() || !window.KlavaSound || window.KlavaSound.isMuted(), hz = (d, o) => 440 * Math.pow(2, (M.root + o + 12 * Math.floor(d / M.sc.length) + M.sc[((d % M.sc.length) + M.sc.length) % M.sc.length] - 69) / 12);
    const note = (f, t, len, type, v) => { const o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.value = f; e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(v, t + 0.012); e.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(e); e.connect(g); o.start(t); o.stop(t + len + 0.03); };
    const tick = () => { if (!c || document.hidden) { at = 0; return; } if (hush()) { at = 0; return; } const b = 30 / M.bpm; if (at < c.currentTime) at = c.currentTime + 0.05; while (at < c.currentTime + 0.25) { const i = n % M.a.length, d = M.a[i]; if (d != null) note(hz(d, 12), at, b * 1.7, "triangle", 0.5); if (i % 4 === 0) note(hz(M.b[(n >> 2) % M.b.length], -12), at, b * 3.2, "sine", 0.55); if (i % 4 === 2) note(hz(M.b[(n >> 2) % M.b.length] + 2, 0), at, b * 0.8, "triangle", 0.16); at += b; n++; } };
    return { start() { if (!AC || c) return; try { c = new AC(); g = c.createGain(); g.gain.value = 0.075; g.connect(c.destination); if (c.state !== "running") c.resume(); tm = setInterval(tick, 90); } catch (e) { c = null; } }, stop() { clearInterval(tm); if (c) { try { c.close(); } catch (e) { } c = null; } }, off, flip() { try { localStorage.setItem("klava_neck_mus", off() ? "1" : "0"); } catch (e) { } return !off(); } };
  }

  // ---------- карта: ожерелье в четыре нитки ----------
  const F = {}; let nextLv = 0;
  const have = (api) => { const q = api.neck ? api.neck.get() : { lv: {} }; return q && q.lv ? q : { lv: {} }; };
  F.neck = (area, hud, end, api, again) => {
    if (again && nextLv) { const k = nextLv; nextLv = 0; return play(area, hud, end, api, k); }
    nextLv = 0; let inner = null; const Q = have(api).lv, n = Object.keys(Q).length, cur = Math.min(20, [...Array(20)].findIndex((_, i) => !Q[i + 1]) + 1 || 20);
    hud.time(`📿 ${n} из 20`); const at = (i) => { const t = 0.08 + i * 0.21; return [14 + 332 * t, 26 + 4 * 58 * t * (1 - t)]; };
    area.innerHTML = `<div class="nk-map">${AREA.map((A, w) => `<div class="nk-row" style="--a:${A.a};--b:${A.b}"><b>${A.n}</b><svg viewBox="0 0 360 118"><path d="M4 22Q180 142 356 22" fill="none" stroke="#3A2730" stroke-width="5"/><path d="M4 22Q180 142 356 22" fill="none" stroke="#FFE9B8" stroke-width="2"/>${[0, 1, 2, 3, 4].map((i) => { const k = w * 5 + i + 1, [x, y] = at(i), st = Q[k] || 0, open = k <= cur, big = k === cur; return `<g class="nk-b${open ? "" : " lock"}${big ? " cur" : ""}" data-l="${k}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g><circle r="${big ? 28 : 24}" fill="${st ? A.bead : open ? "#fff" : "#CFC4D2"}" stroke="#3A2730" stroke-width="3"/>${st ? `<ellipse cx="-8" cy="-10" rx="7" ry="4.4" transform="rotate(-35 -8 -10)" fill="#fff" opacity=".9"/>` : ""}<text y="6.5" text-anchor="middle" font-family="Mont" font-weight="900" font-size="18" fill="${st ? "#fff" : open ? "#FF2F7D" : "#8F8296"}" ${st ? 'stroke="#3A2730" stroke-width="3.4" paint-order="stroke"' : ""}>${open ? k : "🔒"}</text></g>${st ? `<text y="41" text-anchor="middle" font-size="12.5">${"⭐".repeat(st)}</text>` : ""}</g>`; }).join("")}</svg></div>`).join("")}</div><button class="btn big nk-go" type="button">▶ Уровень ${cur} · ${LV[cur - 1].n}</button>`;
    const go = (k) => { if (inner) return; if (api.sfx) api.sfx("click"); inner = play(area, hud, end, api, k); };
    area.querySelectorAll(".nk-b").forEach((e) => e.addEventListener("click", () => { const k = +e.dataset.l; if (k > cur) return api.toast(`Сначала пройди уровень ${cur}`); go(k); })); area.querySelector(".nk-go").addEventListener("click", () => go(cur));
    area.__st = () => ({ map: 1, cur, n, go }); const el = area.querySelector(".nk-b.cur"); if (el && el.scrollIntoView) el.closest(".nk-row").scrollIntoView({ block: "center" });
    return () => { if (inner) inner(); };
  };

  // ---------- уровень ----------
  function play(area, hud, end, api, k) {
    const W0 = SIM.build(k - 1), L = W0.L, A = AREA[L.w], UMB = `<svg class="nk-u" viewBox="-60 -60 120 130"><path d="M0 -44V66" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M-56 2C-54 -38 -26 -54 0 -54S54 -38 56 2C48 -8 36 -8 28 2C20 -8 8 -8 0 2C-8 -8 -20 -8 -28 2C-36 -8 -48 -8 -56 2Z" fill="#8E6BFF" stroke="${OL}" stroke-width="3.6" stroke-linejoin="round"/><path d="M-28 2C-29 -26 -16 -48 0 -54C-5 -36 -8 -14 0 2C-8 -8 -20 -8 -28 2ZM28 2C29 -26 16 -48 0 -54C5 -36 8 -14 0 2C8 -8 20 -8 28 2Z" fill="#FFE07A" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
    const B = board(area, "g2-nk", `<div class="nk-k"><div class="nk-f">${UMB}<div class="nk-in">${me(api, { full: true })}</div></div></div><button class="nk-m" type="button" aria-label="Музыка">♪</button>
      <div class="nk-pad"><i class="nk-l"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></i><i class="nk-r"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></i><i class="nk-j"><svg viewBox="0 0 24 24"><path d="m5 14 7-7 7 7M5 20l7-7 7 7"/></svg></i></div>`);
    const { W, H, c } = B, PAD = Math.round(clamp(H * 0.17, 90, 126)), VH = H - PAD, TS = clamp(W / 10.4, 26, 44), U = TS / 34, KH = Math.round(TS * 3.1), KW = Math.round(KH * 1004 / 3110), vw = W / TS, vh = VH / TS, $ = (q) => B.box.querySelector(q), kd = $(".nk-k"), kf = $(".nk-f"), ki = $(".nk-in"), ud = $(".nk-u"), BK = backs(B, L.w), bt = bits(B), fl = floats(B), mu = music(L.w);
    B.box.style.setProperty("--pad", PAD + "px"); B.box.style.setProperty("--sh", A.sh); B.box.style.setProperty("--bd", A.body); kd.style.cssText = `width:${KW}px;height:${KH}px`;
    let s = SIM.start(W0), on = false, over = 0, acc = 0, cx = 0, cy = SIM.GR + 2.2 - vh, t = 0, sq = 0, run = 0, flash = 0, shown = -1, ended = false, um = 0, tilt = 0, ap = null, an = 0; const keys = {}, touch = new Map();
    const pat = (() => { const q = spr(B, 68, 68, (x) => { x.translate(-34, -34); x.fillStyle = A.body; x.fillRect(0, 0, 68, 68); x.strokeStyle = A.ln; x.lineWidth = 2.5; x.fillStyle = A.ln; if (L.w === 0) { for (let y = 0; y < 68; y += 17) { line(x, [[0, y], [68, y]], 2, A.ln); for (let p = (y / 17) % 2 ? 17 : 0; p < 68; p += 34) line(x, [[p, y], [p, y + 17]], 2, A.ln); } } else if (L.w === 1) { for (let p = 0; p < 68; p += 17) { line(x, [[p, 0], [p, 68]], 2.2, A.ln); disk(x, p + 8, 10 + (p * 3) % 40, 1.7, A.ln); } } else if (L.w === 2) { x.fillRect(0, 22, 68, 11); x.fillStyle = "#FFF0D6"; x.fillRect(0, 56, 68, 7); BULB.forEach((b, i) => { x.save(); x.translate(8 + i * 13, 10 + (i * 29) % 36); x.rotate(i); x.fillStyle = b; x.fillRect(-4, -1.4, 8, 2.8); x.restore(); }); } else for (let i = 0; i < 5; i++) { x.save(); x.translate(8 + (i * 27) % 62, 10 + (i * 31) % 56); star(x, 4.5, A.ln, 0, 0.4); x.restore(); } }); const p = c.createPattern(q.cv, "repeat"); if (p.setTransform) p.setTransform(new DOMMatrix().scale(U / B.dpr)); return p; })();
    const bar = () => hud.time(s.lives > 0 ? "👠".repeat(s.lives) : "—"), pts = () => hud.score((s.got + s.beads * 10) * 3), sfx = (n, o) => { if (api.sfx) api.sfx(n, o); };
    // ---------- управление: слева — бег (палец можно вести от стрелки к стрелке), справа — прыжок; клавиатура — стрелки и пробел ----------
    const input = () => { let d = 0, j = false; for (const p of touch.values()) { if (p.x > W * 0.56) j = true; else d = p.x < W * 0.235 ? -1 : 1; } if (keys.l) d = -1; if (keys.r) d = 1; if (keys.j) j = true; return { d, j }; };
    const xy = (e) => { const r = B.box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }, pd = (e) => { if (e.target.closest && e.target.closest(".nk-m")) return; e.preventDefault(); touch.set(e.pointerId, xy(e)); try { B.box.setPointerCapture(e.pointerId); } catch (_) { } }, pm = (e) => { if (touch.has(e.pointerId)) touch.set(e.pointerId, xy(e)); }, pu = (e) => touch.delete(e.pointerId);
    B.box.addEventListener("pointerdown", pd); B.box.addEventListener("pointermove", pm); B.box.addEventListener("pointerup", pu); B.box.addEventListener("pointercancel", pu);
    const key = (e) => { const q = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", ArrowUp: "j", Space: "j", KeyW: "j" }[e.code]; if (!q) return; e.preventDefault(); keys[q] = e.type === "keydown"; }; window.addEventListener("keydown", key); window.addEventListener("keyup", key); const blur = () => { touch.clear(); keys.l = keys.r = keys.j = false; }; window.addEventListener("blur", blur); document.addEventListener("visibilitychange", blur);
    const mb = $(".nk-m"); mb.classList.toggle("off", mu.off()); mb.addEventListener("click", () => mb.classList.toggle("off", !mu.flip()));
    const X = (x) => (x - cx) * TS, Y = (y) => (y - cy) * TS, at = (x, y, fn, flip, z) => { c.save(); c.translate(X(x), Y(y)); c.scale((flip || 1) * U * (z || 1), U * (z || 1)); c.strokeStyle = OL; fn(); c.restore(); };
    // верх площадки: травка, навес, глазурь или облако
    function cap(x0, x1, y) {
      const a = X(x0), b = X(x1), v = Y(y), n = x1 - x0, h = TS * 0.34; c.beginPath();
      if (L.w === 3) { c.moveTo(a - 3, v + h); for (let i = 0; i < n * 2; i++) c.arc(a + (i + 0.5) * TS / 2, v + h * 0.35, TS * 0.3, Math.PI, 0); c.lineTo(b + 3, v + h); for (let i = n * 2 - 1; i >= 0; i--) c.quadraticCurveTo(a + (i + 0.5) * TS / 2, v + h * 1.7, a + i * TS / 2, v + h); c.closePath(); fs(c, A.top, 2.4, OL); return; }
      const r = TS * 0.14; c.moveTo(a - 3, v + h); c.lineTo(a - 3, v + r); c.quadraticCurveTo(a - 3, v - 2, a + r, v - 2); c.lineTo(b - r, v - 2); c.quadraticCurveTo(b + 3, v - 2, b + 3, v + r); c.lineTo(b + 3, v + h); const m = n * 2; for (let i = m - 1; i >= 0; i--) { const q = a + (b - a) * i / m, w = (b - a) / m, dr = L.w === 2 ? h * (1.35 + 0.9 * ((i * 7) % 3) / 2) : h * 1.75; c.quadraticCurveTo(q + w * 0.5, v + dr, q - (i ? 0 : 3), v + h); } c.closePath(); fs(c, A.top, 2.4, OL);
      if (L.w === 1) { c.save(); c.clip(); c.fillStyle = A.hi; for (let i = 0; i < m; i += 2) c.fillRect(a + (b - a) * i / m, v - 2, (b - a) / m, h * 2); c.restore(); c.stroke(); } else { line(c, [[a + 5, v + 3.4], [b - 5, v + 3.4]], 2.6, A.hi); if (L.w === 0) for (let i = Math.floor(x0); i < x1; i++) if ((i * 7) % 5 === 1) { const q = X(i + 0.5); for (let p = 0; p < 5; p++) disk(c, q + Math.cos(p * 1.257) * 3, v - 3 + Math.sin(p * 1.257) * 3, 2, "#fff"); disk(c, q, v - 3, 1.8, "#FFD34D"); } }
    }
    function shelf(x0, x1, y) { const a = X(x0), b = X(x1), v = Y(y), h = TS * 0.3; if (L.w === 3) { c.beginPath(); c.moveTo(a, v + h * 1.2); for (let i = 0, m = Math.round((x1 - x0) * 1.6); i < m; i++) c.arc(a + (i + 0.5) * (b - a) / m, v + h * 0.75, (b - a) / m * 0.56, Math.PI, 0); c.lineTo(b, v + h * 1.2); c.closePath(); fs(c, "#fff", 2.3, OL); return; } rr(c, a, v, b - a, h, h * 0.45, ["#E8935F", "#8E6BFF", "#FFDFA8"][L.w], 2.3, OL); line(c, [[a + 5, v + 4], [b - 5, v + 4]], 2.2, "rgba(255,255,255,.55)"); if (L.w === 2) for (let q = a + 8; q < b - 6; q += 11) line(c, [[q, v + 3], [q + 5, v + h - 3]], 1.6, "#E0A96A"); }
    function world() {
      const g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, A.a); g.addColorStop(1, A.b); c.fillStyle = g; c.fillRect(0, 0, W, H);
      if (L.w === 1 || L.w === 3) { c.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i); c.fillRect((i * 83) % W, (i * 47) % (VH * 0.6), 2, 2); } c.globalAlpha = 1; } if (L.w === 3) { disk(c, W - 58, 62, 28, "#FFF3C4"); disk(c, W - 68, 54, 6, "#EFDFA0"); } else if (L.w !== 1) { disk(c, W - 54, 56, 23, "#FFF6CF"); c.globalAlpha = 0.25; disk(c, W - 54, 56, 36, "#FFF6CF"); c.globalAlpha = 1; }
      const hz = Y(SIM.GR) + 14, z = Math.max(1, W / 390); for (let i = 0; i < 2; i++) { const w = 440 * z, off = (cx * TS * (i ? 0.34 : 0.15)) % w; for (let x = -off; x < W; x += w) c.drawImage(BK[i].cv, x, hz - 260 * z + (i ? 6 : -34) + (i ? 0 : (SIM.GR + 2.2 - vh - cy) * TS * 0.12), w, 260 * z); }
      { const q = c.createLinearGradient(0, hz, 0, VH + PAD); q.addColorStop(0, A.near); q.addColorStop(1, A.sh); c.fillStyle = q; c.fillRect(0, hz + 4, W, H); }   // в провалах — глубина, а не небо
      if (L.w === 1) { c.beginPath(); for (let x = 0; x <= W + 60; x += 60) c.quadraticCurveTo(x - 30, 44, x, 20); c.lineWidth = 2; c.strokeStyle = "#2B1D4A"; c.stroke(); for (let x = 8, i = 0; x < W; x += 20, i++) bulb(c, x, 22 + 11 * Math.sin(Math.PI * ((x % 60) / 60)), i, t, 3.4); }
      const a = Math.max(0, Math.floor(cx) - 1), b = Math.min(W0.w - 1, Math.ceil(cx + vw) + 1), r0 = Math.max(0, Math.floor(cy) - 1), r1 = Math.min(ROWS - 1, Math.ceil(cy + vh + PAD / TS)), T = W0.T;
      c.save(); c.translate(-cx * TS, -cy * TS); c.fillStyle = pat; for (let y = r0; y <= r1; y++) { let x = a; while (x <= b) { if (T[y][x] !== "#") { x++; continue; } let e = x; while (e <= b && T[y][e] === "#") e++; c.fillRect(x * TS, y * TS, (e - x) * TS + 0.6, TS + 0.6); x = e; } } if (r1 === ROWS - 1) for (let x = a; x <= b; x++) if (T[ROWS - 1][x] === "#") c.fillRect(x * TS, ROWS * TS, TS + 0.6, H);
      c.lineWidth = 2.4; c.strokeStyle = OL; c.beginPath(); for (let y = r0; y <= r1; y++) for (let x = a; x <= b; x++) if (T[y][x] === "#") { const dn = y === ROWS - 1 ? H : 0; if (x && T[y][x - 1] !== "#") { c.moveTo(x * TS, y * TS); c.lineTo(x * TS, (y + 1) * TS + dn); } if (x < W0.w - 1 && T[y][x + 1] !== "#") { c.moveTo((x + 1) * TS, y * TS); c.lineTo((x + 1) * TS, (y + 1) * TS + dn); } if (y < ROWS - 1 && T[y + 1][x] !== "#") { c.moveTo(x * TS, (y + 1) * TS); c.lineTo((x + 1) * TS, (y + 1) * TS); } } c.stroke(); c.restore();
      for (let y = r0; y <= r1; y++) { let x = a; while (x <= b) { const q = T[y][x]; if (q === "#" && (y === 0 || T[y - 1][x] !== "#")) { let e = x; while (e <= b && T[y][e] === "#" && T[y - 1][e] !== "#") e++; let f = x; while (f > 0 && T[y][f - 1] === "#" && T[y - 1][f - 1] !== "#") f--; while (e < W0.w && T[y][e] === "#" && T[y - 1][e] !== "#") e++; cap(Math.max(f, a - 2), Math.min(e, b + 3), y); x = e; } else if (q === "=") { let e = x, f = x; while (e < W0.w && T[y][e] === "=") e++; while (f > 0 && T[y][f - 1] === "=") f--; shelf(f, e, y); x = e; } else x++; } }
      for (let y = r0; y <= r1; y++) for (let x = a; x <= b; x++) if (T[y][x] === "B") { const q = s.box[x + "," + y]; if (q < 0) continue; at(x + 0.5 + (q > 0 ? Math.sin(t * 60) * 0.05 : 0), y + 1, () => prop(c, "B", t, {})); }
      for (const f of W0.F) { if (f.x < a - 1 || f.x > b + 1) continue; if (f.k === "f") { c.strokeStyle = "rgba(255,255,255,.75)"; for (let i = 0; i < 7; i++) { const q = (t * 0.9 + i / 7) % 1, yy = Y(f.y + 0.4 - q * SIM.WIND), xx = X(f.x + 0.5) + Math.sin(i * 2.4 + t * 3) * TS * 0.55; c.globalAlpha = Math.sin(q * Math.PI) * 0.8; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 5, yy - 9, xx, yy - 18); c.lineWidth = 2.4; c.stroke(); } c.globalAlpha = 1; } at(f.x + 0.5, f.y + 1, () => prop(c, f.k, t, f)); }
      for (const m of W0.MR) at(m.x, m.y, () => prop(c, "M", t, { lit: s.ck === m }));
      for (const m of W0.MV) { const p = SIM.mvAt(m, s.t); if (p.x > b + 2 || p.x + 2 < a - 1) continue; shelf(p.x, p.x + m.n, p.y); for (const e of [0.25, m.n - 0.25]) { c.save(); c.translate(X(p.x + e), Y(p.y) + TS * 0.16); c.scale(U, U); bow(c, 5, "#FF5FA2"); c.restore(); } }
      W0.X.forEach((q, i) => { if (s.eaten[i] || q.x < a - 1 || q.x > b + 1) return; at(q.x, q.y + Math.sin(t * 3 + q.x) * 0.05, () => (q.k === "o" ? coin(c, 9.5, Math.cos(t * 3 + q.x * 0.6)) : pearl(c, 11 + Math.sin(t * 4), A.bead))); });
      for (const e of W0.E) { const tm = s.tame[e.id]; if (tm != null) { const dt = s.t - tm, p = SIM.enAt(e, tm); if (e.k === "m") { if (dt < 4) at(p.x + Math.sin(dt * 3) * 0.6, p.y - dt * 1.8, () => THINGS.m(c, t, true, e.id)); } else if (p.x > a - 2 && p.x < b + 2) at(p.x, e.y, () => THINGS[e.k](c, t, true, e.id), p.d); continue; } const p = SIM.enAt(e, s.t); if (p.x > a - 3 && p.x < b + 3) at(p.x, e.k === "m" ? p.y - 0.4 : p.y, () => THINGS[e.k](c, t, false, e.id), p.d); }
      const P = W0.P; if (P.x > a - 3 && P.x < b + 3 && !s.done) { const py = P.y - 1.5 + Math.sin(t * 2) * 0.12; c.save(); c.translate(X(P.x), Y(py)); c.globalAlpha = 0.5; for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); poly(c, [[-5 * U, 0], [5 * U, 0], [0, -(56 + 8 * Math.sin(t * 4 + i)) * U]], "rgba(255,240,170,.55)"); } c.restore(); at(P.x, py, () => { line(c, [[0, 24], [0, 48]], 4, "#A8744F"); pearl(c, 26, A.bead); c.translate(0, 27); bow(c, 10, "#FFD34D"); }); at(P.x, P.y, () => oval(c, 0, -1, 17, 5, "#FFD34D", 2.2)); }
      if (s.ch != null && s.ch > cx - 4) {   // великан-пылесос
        const x = X(s.ch), q = Math.sin(t * 20) * 2; c.save(); c.translate(x + q, 0); const gy = Y(SIM.GR); c.beginPath(); c.moveTo(-W, -10); c.lineTo(-TS * 1.6, -10); c.bezierCurveTo(TS * 0.4, gy * 0.2, TS * 0.9, gy * 0.35, TS * 0.9, gy * 0.55); c.lineTo(TS * 0.9, gy); c.lineTo(-W, gy); c.closePath(); fs(c, "#FF8A5C", 3.5, OL); c.fillStyle = "#FFD34D"; c.fillRect(-W, gy * 0.42, W + TS * 0.66, TS * 0.3); rr(c, TS * 0.1, gy - TS * 3.1, TS * 1.1, TS * 3, 10, "#3B2A55", 3, OL); for (let i = 0; i < 6; i++) { const p = 1 - ((t * 2 + i / 6) % 1); c.globalAlpha = 0.7 * p; line(c, [[TS * (1.4 + p * 2.6), gy - TS * (0.4 + i * 0.5)], [TS * (1 + p * 2.3), gy - TS * (0.5 + i * 0.46)]], 3, "#fff"); } c.globalAlpha = 1; for (const e of [-1, 1]) { disk(c, -TS * 0.5 + e * TS * 0.55, gy * 0.3, TS * 0.42, "#fff", 2.6); disk(c, -TS * 0.36 + e * TS * 0.5, gy * 0.3 + 2, TS * 0.19, OL); line(c, [[-TS * 0.5 + e * TS * 1, gy * 0.3 - TS * 0.66], [-TS * 0.5 + e * TS * 0.12, gy * 0.3 - TS * 0.36]], 4.5); } c.restore();
      }
    }
    function pose(dt) {
      const I = input(), mv = Math.abs(s.vx); run += dt * mv * 2.3; sq = Math.max(0, sq - dt * 5); um = mix(um, s.gl ? 1 : 0, Math.min(1, dt * 16)); tilt = mix(tilt, s.gl ? s.vx * 1.6 : s.g ? s.vx * 0.9 : clamp(s.vy * 0.5, -7, 6), Math.min(1, dt * 10)); const step = s.g && mv > 0.6, bob = step ? Math.abs(Math.sin(run)) * TS * 0.09 : 0, sw = step ? Math.sin(run) * 4.5 : s.g ? Math.sin(t * 2.4) * 0.8 : 0;
      kd.style.transform = `translate(${(X(s.x) - KW / 2).toFixed(1)}px,${(Y(s.y) - KH + KH * 0.022 - bob).toFixed(1)}px)`; kf.style.transform = `scaleX(${s.face})`; ki.style.transform = `rotate(${(tilt * s.face + sw).toFixed(2)}deg) scale(${(1 + sq * 0.14).toFixed(3)},${(1 - sq * 0.17 + (s.g ? 0 : clamp(-s.vy, 0, 14) * 0.006)).toFixed(3)})`; ud.style.transform = `scale(${um.toFixed(2)})`; ud.style.opacity = um > 0.05 ? 1 : 0; kd.classList.toggle("hit", s.inv > 0 && !s.done);
      B.box.classList.toggle("dl", I.d < 0); B.box.classList.toggle("dr", I.d > 0); B.box.classList.toggle("dj", I.j);
    }
    function events() {
      for (const e of s.ev) { const [n, a, b] = e; if (n === "jump") { sq = 0.5; sfx("boing", { vol: 0.12, rate: rnd(1.6, 1.85) }); } else if (n === "land") { sq = 1; bt.add(X(s.x), Y(s.y), 5, A.hi, 70, 260); } else if (n === "coin") { bt.add(X(a.x), Y(a.y), 4, "#FFE07A", 90, 120); sfx("ding", { vol: 0.16, rate: 1.5 + (s.got % 8) * 0.06 }); pts(); } else if (n === "bead") { fl.add(X(a.x), Y(a.y), "+10"); bt.add(X(a.x), Y(a.y), 14, [A.bead, "#fff", "#FFD34D"], 170); sfx("sparkle", { vol: 0.4 }); api.haptic("light"); pts(); } else if (n === "spring") { a.hit = t; sq = 1; sfx("boing", { vol: 0.35, rate: 0.9 }); } else if (n === "tame") { bt.add(X(b.x), Y(b.y) - TS * 0.6, 16, BULB, 190); sfx("pop", { vol: 0.5 }); api.haptic("light"); fl.add(X(b.x), Y(b.y) - TS, "🎀"); } else if (n === "box") { const [i, j] = a.split(",").map(Number); bt.add(X(i + 0.5), Y(j + 0.5), 14, ["#8E6BFF", "#B49BFF", "#FFD34D"], 150); sfx("crinkle", { vol: 0.35 }); } else if (n === "mirror") { B.say("ЗЕРКАЛЬЦЕ!", "Упадёшь — продолжишь отсюда"); sfx("glint", { vol: 0.6 }); bt.add(X(a.x), Y(a.y) - TS, 18, ["#FFE07A", "#fff"], 180); } else if (n === "hurt") { flash = 0.35; bar(); api.haptic("error"); api.toast({ fall: "Ой, улетела вниз!", s: "Носок кусается!", v: "Пылесос!", V: "Великан догнал!", m: "Моль!", c: "Кактус!", "^": "Булавки!" }[a] || "Ой!"); } else if (n === "win") { B.say(`БУСИНА №${k} ТВОЯ!`); sfx("tada", { vol: 0.6 }); api.haptic("success"); bt.add(X(W0.P.x), Y(W0.P.y - 1.5), 50, [A.bead, "#FFD34D", "#fff"], 320); if (api.confetti) api.confetti(40); } }
      s.ev.length = 0;
    }
    function finish() {
      if (ended) return; ended = true; stop(); const win = s.done, all = W0.coins, st = win ? 1 + (s.got >= all * 0.8 ? 1 : 0) + (s.lives === 3 ? 1 : 0) : 0, hearts = s.got + s.beads * 10 + (win ? 50 + 2 * k : 0), first = win && api.neck ? api.neck.put(k, st) : 0;
      nextLv = win ? Math.min(20, k + 1) : k; if (win && k === 20) nextLv = 0;
      end({ score: hearts * 3, title: win ? `БУСИНА №${k} ТВОЯ!` : "ЕЩЁ РАЗОК?", text: win ? `${"⭐".repeat(st)} Монеток ${s.got} из ${all}${s.beads ? `, бусинок ${s.beads}` : ""}${st < 3 ? `<br>${s.got < all * 0.8 ? "Вторая звезда — за 80% монеток" : "Третья звезда — за уровень без потерь"}` : ""}` : `Монетки твои: ${s.got}. До бусины оставалось ${Math.max(1, Math.round(W0.P.x - s.x))} шагов`, again: win ? (k < 20 ? `▶ Уровень ${k + 1}` : "📿 К ожерелью") : "▶ Попробовать снова" });
      if (first) setTimeout(() => api.toast(`📿 Ожерелье собрано! +${first} ❤️`, 5000), 900);
    }
    const stopF = frames((dt) => {
      t += dt; if (on && !over) { acc = Math.min(acc + dt, 0.1); while (acc >= SIM.DT) { acc -= SIM.DT; SIM.step(s, ap ? ap(an++) : input()); } if (s.ev.length) events(); if (s.done || s.dead) over = s.done ? 1.5 : 0.9; if (s.got + s.beads !== shown) { shown = s.got + s.beads; pts(); } }
      flash = Math.max(0, flash - dt); const tx = clamp(s.x - vw * (s.face > 0 ? 0.37 : 0.55), 0, W0.w - vw), ty = Math.min(SIM.GR + 2.2 - vh, s.y - vh * 0.66); cx = mix(cx, tx, Math.min(1, dt * 5)); cy = mix(cy, Math.max(-1, ty), Math.min(1, dt * (s.gl ? 3 : 4.5)));
      world(); bt.draw(dt); fl.draw(dt); if (flash > 0) { c.fillStyle = `rgba(255,70,110,${(flash * 0.8).toFixed(2)})`; c.fillRect(0, 0, W, VH); } pose(dt); if (over) { over -= dt; if (over <= 0) finish(); }
    });
    cx = clamp(s.x - vw * 0.37, 0, W0.w - vw); bar(); pts(); pose(0); ready(B, "📿", [`<b class="nk-t">Уровень ${k} · ${L.n}</b>`, L.tip], () => { on = true; mu.start(); });
    area.__st = () => ({ W, H, TS, PAD, k, s, W0, on, over, cx, cy, LV: L, press: (I) => { keys.l = I.d < 0; keys.r = I.d > 0; keys.j = !!I.j; }, sim: SIM, auto: (f) => { ap = f; an = 0; } });   // для автотестов
    function stop() { mu.stop(); stopF(); window.removeEventListener("keydown", key); window.removeEventListener("keyup", key); window.removeEventListener("blur", blur); document.removeEventListener("visibilitychange", blur); }
    return stop;
  }
  KG.add([{ id: "neck", icon: "📿", ic: "", name: "Ожерелье Клавы", desc: "20 уровней: прыгай, раскрывай зонтик и собери бусины, которые унёс ветер.", maxP: 540, isNew: 1, wide: 1 }], F);
})();

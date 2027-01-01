// «Жора, лети!» — рогатка: Клава запускает Жору в картонных Стасов на полках. Свои уровни, рисунки и расчёт падающих вещей.
// Мир шириной 360 единиц. Тела — прямоугольники и круги, удары считаются последовательными импульсами: стопки коробок стоят ровно и красиво рушатся.
(function () {
  "use strict";
  const KG = window.KlavaGames, K = KG.kit, P = K.pro, { board, ready, frames, spr, put, fs, disk, oval, rr, poly, star, bits, floats, line, OL, TAU, rnd, pick, clamp, mix } = K;
  // ---------- физика ----------
  function World(g) {
    const B = []; let M = new Map(), id = 0;
    const add = (o) => { const s = o.still, a = o.r ? Math.PI * o.r * o.r : 4 * o.hw * o.hh, m = s ? Infinity : Math.max(0.12, a / 784 * (o.d || 1)), I = s ? Infinity : o.r ? 0.5 * m * o.r * o.r : m * (o.hw * o.hw + o.hh * o.hh) / 3; const b = Object.assign({ a: 0, vx: 0, vy: 0, w: 0, f: 0.55, e: 0, hit: 0, id: ++id, R: o.r || Math.hypot(o.hw, o.hh) }, o, { m, im: s ? 0 : 1 / m, ii: s ? 0 : 1 / I }); B.push(b); return b; };
    // точки касания: нормаль смотрит от A к Б
    function circ(a, b) {   // a — коробка, b — круг
      const c = Math.cos(a.a), s = Math.sin(a.a), dx = b.x - a.x, dy = b.y - a.y, lx = c * dx + s * dy, ly = -s * dx + c * dy, px = clamp(lx, -a.hw, a.hw), py = clamp(ly, -a.hh, a.hh); let nx = lx - px, ny = ly - py, d = Math.hypot(nx, ny), sep;
      if (d > 1e-6) { nx /= d; ny /= d; sep = d - b.r; } else { const ex = a.hw - Math.abs(lx), ey = a.hh - Math.abs(ly); if (ex < ey) { nx = Math.sign(lx) || 1; ny = 0; sep = -ex - b.r; } else { nx = 0; ny = Math.sign(ly) || 1; sep = -ey - b.r; } }
      if (sep > 0) return []; return [{ k: 0, nx: c * nx - s * ny, ny: s * nx + c * ny, s: sep, x: a.x + c * px - s * py, y: a.y + s * px + c * py }];
    }
    function boxes(a, b) {
      const ax = [Math.cos(a.a), Math.sin(a.a)], ay = [-ax[1], ax[0]], bx = [Math.cos(b.a), Math.sin(b.a)], by = [-bx[1], bx[0]], dx = b.x - a.x, dy = b.y - a.y; let best = -1e9, N = null, who = 0, H = 0;
      const ex = (o, ux, uy, n) => o.hw * Math.abs(ux[0] * n[0] + ux[1] * n[1]) + o.hh * Math.abs(uy[0] * n[0] + uy[1] * n[1]);
      for (const [n, w, h] of [[ax, 0, a.hw], [ay, 0, a.hh], [bx, 1, b.hw], [by, 1, b.hh]]) { const d = dx * n[0] + dy * n[1], o = Math.abs(d) - h - (w ? ex(a, ax, ay, n) : ex(b, bx, by, n)); if (o > 0) return []; if (o > best * (best < 0 ? 0.95 : 1) + 0.01 * h) { best = o; const s = (d < 0 ? -1 : 1) * (w ? -1 : 1); N = [n[0] * s, n[1] * s]; who = w; H = h; } }
      const r = who ? b : a, q = who ? a : b, rx = who ? bx : ax, ry = who ? by : ay, qx = who ? ax : bx, qy = who ? ay : by, along = Math.abs(rx[0] * N[0] + rx[1] * N[1]) > 0.5 ? ry : rx, lim = along === rx ? r.hw : r.hh;
      const ux = qx[0] * N[0] + qx[1] * N[1], uy = qy[0] * N[0] + qy[1] * N[1]; let V, ed;
      if (Math.abs(ux) > Math.abs(uy)) { const s = ux > 0 ? -1 : 1; ed = s > 0 ? 0 : 1; V = [1, -1].map((t) => [q.x + qx[0] * q.hw * s + qy[0] * q.hh * t, q.y + qx[1] * q.hw * s + qy[1] * q.hh * t]); } else { const s = uy > 0 ? -1 : 1; ed = s > 0 ? 2 : 3; V = [1, -1].map((t) => [q.x + qy[0] * q.hh * s + qx[0] * q.hw * t, q.y + qy[1] * q.hh * s + qx[1] * q.hw * t]); }
      for (const s of [1, -1]) { const D = V.map((v) => s * ((v[0] - r.x) * along[0] + (v[1] - r.y) * along[1]) - lim); if (D[0] > 0 && D[1] > 0) return []; for (const i of [0, 1]) if (D[i] > 0) { const t = D[i] / (D[i] - D[1 - i]); V[i] = [V[i][0] + (V[1 - i][0] - V[i][0]) * t, V[i][1] + (V[1 - i][1] - V[i][1]) * t]; } }
      const o = []; V.forEach((v, i) => { const s = (v[0] - r.x) * N[0] + (v[1] - r.y) * N[1] - H; if (s <= 0) o.push({ k: who * 16 + ed * 2 + i, nx: who ? -N[0] : N[0], ny: who ? -N[1] : N[1], s, x: v[0] - N[0] * s * 0.5, y: v[1] - N[1] * s * 0.5 }); }); return o;
    }
    const pair = (a, b) => { if (a.r && b.r) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, s = d - a.r - b.r; return s > 0 ? [] : [{ k: 0, nx: dx / d, ny: dy / d, s, x: a.x + dx / d * a.r, y: a.y + dy / d * a.r }]; } if (b.r) return circ(a, b); if (a.r) return circ(b, a).map((c) => Object.assign(c, { nx: -c.nx, ny: -c.ny })); return boxes(a, b); };
    const push = (b, x, y, px, py, s) => { b.vx += s * px * b.im; b.vy += s * py * b.im; b.w += s * (x * py - y * px) * b.ii; };
    function step(dt) {
      const L = new Map(), Q = [];
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j]; if ((!a.im && !b.im) || a.ghost || b.ghost) continue; const dx = a.x - b.x, dy = a.y - b.y, R = a.R + b.R; if (dx * dx + dy * dy > R * R) continue; const C = pair(a, b); if (!C.length) continue; const key = a.id * 4096 + b.id, old = M.get(key); for (const c of C) { const o = old && old.find((z) => z.k === c.k); c.a = a; c.b = b; c.p = o ? o.p : 0; c.t = o ? o.t : 0; c.neu = !o; Q.push(c); } L.set(key, C); }
      M = L; for (const b of B) { b.hit = 0; if (b.im) b.vy += g * dt; }
      for (const c of Q) { const { a, b } = c; c.ax = c.x - a.x; c.ay = c.y - a.y; c.bx = c.x - b.x; c.by = c.y - b.y; const rn = c.ax * c.ny - c.ay * c.nx, sn = c.bx * c.ny - c.by * c.nx, tx = -c.ny, ty = c.nx, rt = c.ax * ty - c.ay * tx, st = c.bx * ty - c.by * tx; c.mn = 1 / (a.im + b.im + rn * rn * a.ii + sn * sn * b.ii); c.mt = 1 / (a.im + b.im + rt * rt * a.ii + st * st * b.ii); c.f = Math.sqrt(a.f * b.f);
        const vn = (b.vx - b.w * c.by - a.vx + a.w * c.ay) * c.nx + (b.vy + b.w * c.bx - a.vy - a.w * c.ax) * c.ny; c.bias = -0.2 / dt * Math.min(0, c.s + 0.4) + (c.neu && vn < -60 ? -vn * Math.max(a.e, b.e) : 0); const px = c.nx * c.p + tx * c.t, py = c.ny * c.p + ty * c.t; push(a, c.ax, c.ay, px, py, -1); push(b, c.bx, c.by, px, py, 1); }
      for (let i = 0; i < 9; i++) for (const c of Q) { const { a, b } = c; let dvx = b.vx - b.w * c.by - a.vx + a.w * c.ay, dvy = b.vy + b.w * c.bx - a.vy - a.w * c.ax; let d = c.mn * (-(dvx * c.nx + dvy * c.ny) + c.bias); const p0 = c.p; c.p = Math.max(0, p0 + d); d = c.p - p0; push(a, c.ax, c.ay, c.nx * d, c.ny * d, -1); push(b, c.bx, c.by, c.nx * d, c.ny * d, 1);
        const tx = -c.ny, ty = c.nx; dvx = b.vx - b.w * c.by - a.vx + a.w * c.ay; dvy = b.vy + b.w * c.bx - a.vy - a.w * c.ax; let t = c.mt * -(dvx * tx + dvy * ty); const m = c.f * c.p, t0 = c.t; c.t = clamp(t0 + t, -m, m); t = c.t - t0; push(a, c.ax, c.ay, tx * t, ty * t, -1); push(b, c.bx, c.by, tx * t, ty * t, 1); }
      for (const c of Q) { c.a.hit = Math.max(c.a.hit, c.p); c.b.hit = Math.max(c.b.hit, c.p); }
      for (const b of B) if (b.im) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.vx *= 0.9995; b.w *= b.r ? 0.985 : 0.996; }
    }
    return { B, add, step, del: (b) => { const i = B.indexOf(b); if (i >= 0) B.splice(i, 1); }, touch: (b) => { for (const C of M.values()) if (C.length && (C[0].a === b || C[0].b === b)) return true; return false; } };
  }

  // ---------- уровни: [середина полки, высота 0…1, ширина, что стоит] ----------
  // S большой Стас, s маленький, b коробка, g ваза, k сейф, цифра перед буквой — стопка; H домик (маленький Стас внутри), буквы после H — на крыше. T — стопка со Стасом наверху
  // Клава с рогаткой стоит на шкафу у стены, полки — напротив (x 190…350): выстрел летит вбок. Высота 0 — под потолком, 1 — прямо на полу. Чётные уровни — зеркально
  const LV = [
    [[275, .6, 130, "b S b"]],
    [[275, .28, 120, "b S"], [275, 1, 130, "S b"]],
    [[272, .55, 150, "S b b S"]],
    [[300, .12, 90, "Tb"], [270, .72, 150, "H b"]],
    [[270, .62, 158, "S H S"]],
    [[285, .16, 110, "s 2b"], [270, .52, 110, "s b b"], [280, 1, 100, "S g"]],
    [[272, .3, 130, "k S k"], [270, .8, 158, "g S g S g"]],
    [[300, .1, 90, "S g"], [270, .7, 158, "Hb S b"]],
    [[300, .08, 90, "Tb"], [250, .46, 90, "Tb"], [270, 1, 150, "S g g S"]],
    [[270, .36, 120, "HS"], [270, 1, 150, "b S S b"]],
    [[270, .26, 158, "k H g"], [275, .82, 140, "T2b S"]],
    [[270, .2, 150, "S b S"], [270, .76, 158, "Hg S"]],
  ];
  const auto = (n) => { const Z = ["b S b", "Tb S", "H b", "S g S", "2b s g", "k S", "Hb", "S b s"], L = [[pick([265, 285]), rnd(.1, .2), 130, pick(Z)], [pick([262, 280]), rnd(.56, .62), 140, pick(Z)]]; if (n % 2) L.push([275, 1, 130, pick(["S b", "s g", "S g", "s b"])]); return L; };
  const SZ = { S: [12, 37], s: [9.5, 28], b: [14, 14], g: [10.5, 16], k: [15, 15], v: [4.5, 30], r: [41, 5] };

  KG.X.rogat = (area, hud, end, api) => {
    const B = board(area, "g4-rg", ""), { W, H } = B, k = W / 360, VH = H / k, GY = VH - 34, PY = Math.round(Math.max(300, VH * 0.66)), SY = PY - 104, PULL = 88, PW = 8.2, G = 640, fg = document.createElement("canvas"); let SX = 108, mir = 0, c = B.c;
    fg.width = B.cv.width; fg.height = B.cv.height; fg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none"; B.box.appendChild(fg); const c0 = B.c, c1 = fg.getContext("2d"); c1.scale(B.dpr, B.dpr); c1.lineJoin = c1.lineCap = "round";
    P.css("rogat", `.gs[data-g="rogat"]{background:linear-gradient(#FFF0DC,#FFE0EC)}`);
    const KH = 168, me = P.hero(B, api, KH * k), fl = floats(B), bt = bits(B); let lv = P.level(api, "rogat"), w = null, got = 0, birds = 0, bird = null, next = 0, drag = null, T = 0, on = false, over = 0, clear = 0, joy = 0, lean = 0, waiting = 0, shake = 0, shots = 0, downs = 0, wave = null, live = false, guide = 0; const kids = [];
    const sfx = (n, v, r) => P.sfx(api, n, v, r), pts = (n, x, y, col) => { got += n; hud.score(got); if (x != null) fl.add(x * k, y * k, "+" + P.hearts(n), col); };
    // картонный Стас: силуэт из картона, на нём рисунок
    const card = (h) => { const im = P.pic("ch_stas.webp"), w0 = h * 191 / 650; return (x) => { if (!im.complete || !im.naturalWidth) return 0; const t = document.createElement("canvas"); t.width = im.naturalWidth; t.height = im.naturalHeight; const q = t.getContext("2d"); q.drawImage(im, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = OL; q.fillRect(0, 0, t.width, t.height); for (let r = 0; r < 12; r++) x.drawImage(t, -w0 / 2 + Math.cos(r * TAU / 12) * 3.4, -h / 2 + Math.sin(r * TAU / 12) * 3.4, w0, h); q.fillStyle = "#F6E7C8"; q.fillRect(0, 0, t.width, t.height); for (let r = 0; r < 12; r++) x.drawImage(t, -w0 / 2 + Math.cos(r * TAU / 12) * 2.2, -h / 2 + Math.sin(r * TAU / 12) * 2.2, w0, h); x.drawImage(im, -w0 / 2, -h / 2, w0, h); return 1; }; };
    const BS = { dpr: B.dpr * Math.max(1, k) }, SP = {}, mk = (n, a, b, f) => { SP[n] = spr(BS, a, b, f); };
    const box = (col, rib) => (x) => { rr(x, -14, -14, 28, 28, 3, col, 2.2); x.fillStyle = rib; x.fillRect(-3, -13, 6, 26); x.fillRect(-13, -3, 26, 6); x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(-12, -12, 8, 3); rr(x, -14, -14, 28, 28, 3, 0, 2.2); disk(x, 0, 0, 3.6, rib, 1.6); };
    ["#FF8FBF", "#8E6BFF", "#5FC8F2", "#FFB24D"].forEach((q, i) => mk("b" + i, 32, 32, box(q, ["#FFE07A", "#FFE07A", "#fff", "#FF5F7E"][i])));
    mk("g", 30, 42, (x) => { x.beginPath(); x.moveTo(-6, -16); x.lineTo(6, -16); x.quadraticCurveTo(5, -8, 10, 0); x.quadraticCurveTo(12, 14, 4, 16); x.lineTo(-4, 16); x.quadraticCurveTo(-12, 14, -10, 0); x.quadraticCurveTo(-5, -8, -6, -16); x.closePath(); fs(x, "rgba(190,236,255,.88)", 2.2); line(x, [[-6, 2], [-5, 9]], 2.6, "rgba(255,255,255,.95)"); x.beginPath(); x.ellipse(0, 4, 9.4, 3, 0, 0, TAU); x.fillStyle = "rgba(120,200,240,.5)"; x.fill(); line(x, [[0, -6], [0, -15]], 2, "#4DBB82"); disk(x, 0, -17, 4.2, "#FF7FB6", 1.6); disk(x, 0, -17, 1.5, "#FFD34D"); });
    mk("k", 34, 34, (x) => { rr(x, -15, -15, 30, 30, 3, "#7E8AA8", 2.4); rr(x, -10.5, -10.5, 21, 21, 2, "#96A2BF", 1.6); disk(x, 0, 0, 5.5, "#C9D1E4", 1.8); for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); line(x, [[0, 0], [0, -7]], 1.8); x.restore(); } });
    mk("v", 14, 64, (x) => { rr(x, -4.5, -30, 9, 60, 2, "#E0A868", 2); line(x, [[-1, -24], [-1, 6]], 1, "#B97F45"); line(x, [[2, -4], [2, 24]], 1, "#B97F45"); });
    mk("r", 88, 14, (x) => { rr(x, -41, -5, 82, 10, 2, "#E0A868", 2); line(x, [[-34, -1], [8, -1]], 1, "#B97F45"); line(x, [[-6, 2], [32, 2]], 1, "#B97F45"); });
    const zh = P.pic("ch_zhora.webp"), stasOK = {}; const stas = (big) => { const q = big ? "S" : "s"; if (!stasOK[q]) { const h = big ? 74 : 56, s = spr({ dpr: BS.dpr * 1.3 }, h * .5, h * 1.16, (x) => { stasOK[q] = card(h)(x); }); if (stasOK[q]) SP[q] = s; else return null; } return SP[q]; };
    function build() {
      mir = lv % 2; SX = mir ? 252 : 108; w = World(G); downs = 0; live = false; const A = lv < LV.length ? LV[lv] : auto(lv);
      w.add({ x: 180, y: GY + 30, hw: 400, hh: 30, still: 1, f: 0.8, n: "floor" }); w.add({ x: mir ? 292 : 68, y: (GY + PY) / 2, hw: 72, hh: (GY - PY) / 2, still: 1, f: 0.7, n: "cab" }); w.add({ x: -12, y: VH / 2, hw: 12, hh: VH, still: 1, n: "wall", e: 0.25 }); w.add({ x: 372, y: VH / 2, hw: 12, hh: VH, still: 1, n: "wall", e: 0.25 });
      for (const [cx0, yf, wd, s0] of A) { const cx = mir ? 360 - cx0 : cx0, s = mir ? s0.split(" ").reverse().join(" ") : s0;
        const y = yf >= 1 ? GY : 158 + (GY - 158) * yf; if (yf < 1) w.add({ x: cx, y: y + 5, hw: wd / 2, hh: 5, still: 1, f: 0.75, n: "shelf" }); const IT = s.split(" ").map((q) => { let n = 1, m = q.match(/^(\d)(.)$/); if (m) { n = +m[1]; q = m[2]; } return { q, n, w: q[0] === "H" ? 86 : q[0] === "T" ? 28 : SZ[q][0] * 2 }; }), full = IT.reduce((a, b) => a + b.w, 0), gap = Math.min(16, Math.max(3, (wd - full - 6) / Math.max(1, IT.length))); let x = cx - (full + gap * (IT.length - 1)) / 2;
        const putb = (t, X, Y) => { const [hw, hh] = SZ[t], S = t === "S" || t === "s", b = w.add({ x: X, y: Y - hh, hw, hh, n: t, sp: t === "b" ? "b" + Math.floor(rnd(0, 4)) : t, d: S ? 0.32 : t === "k" ? 2.6 : t === "g" ? 0.6 : t === "v" || t === "r" ? 0.62 : 0.75, f: S ? 0.6 : 0.62, y0: Y - hh }); if (S) { b.stas = 1; downs++; } return Y - hh * 2; };
        for (const o of IT) { const X = x + o.w / 2; let Y = y; if (o.q[0] === "H") { putb("v", X - 33, Y); putb("v", X + 33, Y); putb("s", X, Y); Y = putb("r", X, Y - 60); for (const t of o.q.slice(1)) Y = putb(t, X, Y); } else if (o.q[0] === "T") { const m = o.q.match(/^T(\d?)(.)$/); for (let i = 0; i < (+m[1] || 1); i++) Y = putb(m[2], X, Y); putb("S", X, Y); } else for (let i = 0; i < o.n; i++) Y = putb(o.q, X, Y); x += o.w + gap; }
      }
      birds = Math.min(7, Math.ceil(downs * 0.8) + 2); bird = null; next = 0.01; clear = 0; over = 0; bar();
    }
    const bar = () => hud.time(`${lv + 1} ур. · 🎯 ${downs} · 🐦 ${birds + (bird && !bird.fly ? 1 : 0)}`);
    function load1() { if (birds <= 0) return; birds--; bird = { x: SX, y: SY, r: 13.5, a: 0, fly: 0, t: 0 }; bar(); }
    const V = () => { const dx = SX - bird.x, dy = SY - bird.y; return [dx * PW, dy * PW]; };
    function shoot() {
      const [vx, vy] = V(); live = true; shots++; const b = w.add({ x: bird.x, y: bird.y, r: 13.5, d: 2.2, vx, vy, w: vx * 0.004, e: 0.32, f: 0.5, n: "bird" }); b.fly = 1; b.t = 0; bird = b; joy = 1; sfx("whoosh", 0.5, 1.1); sfx("squawk", 0.4, 1.15); api.haptic("light"); bar();
    }
    function scream() {   // касание в полёте: Жора кричит — волна роняет всё вокруг
      if (!bird || !bird.fly || bird.cry || bird.t > 4) return; bird.cry = 1; wave = { x: bird.x, y: bird.y, t: 0 }; shake = 0.5; sfx("squawk", 0.8, 0.85); api.haptic("medium");
      for (const b of w.B) { if (!b.im || b === bird) continue; const dx = b.x - bird.x, dy = b.y - bird.y, d = Math.hypot(dx, dy) || 1; if (d > 108) continue; const q = 330 * (1 - d / 125) / Math.sqrt(b.m + 0.4); b.vx += dx / d * q; b.vy += dy / d * q - 50; b.w += rnd(-3, 3); if (b.n === "g") b.die = 1; }
    }
    const at = (e) => { const r = B.box.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; }, aim = (e) => { const [x, y] = at(e); let dx = x - drag[0], dy = y - drag[1]; const d = Math.hypot(dx, dy); if (d > PULL) { dx *= PULL / d; dy *= PULL / d; } bird.x = SX + dx; bird.y = Math.min(PY - 14, SY + dy); };
    const dn = (e) => { e.preventDefault(); if (!on || over || clear) return; if (bird && bird.fly) return scream(); if (!bird) return; const q = at(e); drag = [q[0], q[1]]; }, mv = (e) => { if (drag && bird && !bird.fly) aim(e); }, up = () => { if (!drag || !bird || bird.fly) { drag = null; return; } drag = null; if (Math.hypot(SX - bird.x, SY - bird.y) < 18) { bird.x = SX; bird.y = SY; return; } shoot(); };
    B.box.addEventListener("pointerdown", dn); window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    const sayS = ["Картонка!", "Бум!", "Готов!", "Минус Стас!", "Упал!"];
    function rules(dt) {
      for (const b of w.B.slice()) {
        if (b.stas && !b.down) { if (live && (Math.abs(b.a) > 0.55 || b.y > b.y0 + 30 || b.hit > 170)) { b.down = 0.01; downs--; pts(18, b.x, b.y - 26, "#FF2F7D"); sfx("boing", 0.4, rnd(0.9, 1.2)); if (Math.random() < 0.5) fl.add(b.x * k, (b.y - 48) * k, pick(sayS), "#7A4BD6"); bar(); } }
        else if (b.down) { b.down += dt; if (b.down > 1.1) { bt.add(b.x * k, b.y * k, 10, ["#F6E7C8", "#FF7FB6", "#3158B8"], 130); w.del(b); } }
        if (b.n === "g" && live && (b.die || b.hit > 130)) { bt.add(b.x * k, b.y * k, 12, ["#BFECFF", "#fff", "#FF7FB6"], 190); sfx("glint", 0.5, rnd(0.9, 1.2)); pts(3, b.x, b.y - 10, "#2F9BD6"); w.del(b); }
        else if (b.n === "b" && live && b.hit > 760) { bt.add(b.x * k, b.y * k, 12, ["#FF8FBF", "#FFE07A", "#8E6BFF"], 190); pts(3, b.x, b.y - 10, "#8E6BFF"); sfx("pop", 0.5); w.del(b); }
      }
    }
    function room() {   // комната Стаса: обои, окно, полки на кронштейнах, пол
      const g = c.createLinearGradient(0, 0, 0, VH); const Q = [["#BFA9F2", "#F4C9E4"], ["#9ED9D2", "#FDEBC8"], ["#9CC4F7", "#E4D6FB"], ["#F7A9B8", "#FFE3C2"]][Math.floor(lv / 3) % 4]; g.addColorStop(0, Q[0]); g.addColorStop(1, Q[1]); c.fillStyle = g; c.fillRect(0, 0, 360, VH); c.fillStyle = "rgba(255,255,255,.13)"; for (let x = 6; x < 360; x += 40) c.fillRect(x, 0, 16, VH); c.fillStyle = "rgba(255,255,255,.3)"; for (let y = 24, r = 0; y < GY - 20; y += 46, r++) for (let x = (r % 2) * 20 + 14; x < 360; x += 40) { c.beginPath(); c.arc(x, y, 1.9, 0, TAU); c.fill(); }
      c.globalAlpha = 0.5; for (const [x, y, r, a] of [[46, 92, 19, -0.06], [318, 74, 16, 0.07]]) { c.save(); c.translate(x, y); c.rotate(a); rr(c, -r - 9, -r - 11, r * 2 + 18, r * 2 + 22, 4, "#FFD98A", 2.2); rr(c, -r - 4, -r - 6, r * 2 + 8, r * 2 + 12, 2, "#FFF6E8", 1.6); P.face(c, "stas", 0, 0, r - 1, "#FFE3EE", "#C97F9E"); c.restore(); } c.globalAlpha = 1;
      for (let i = 0; i < 12; i++) { const X = (u) => u * 30, Y = (u) => 5 + Math.sin((u % 6) / 6 * Math.PI) * 17; poly(c, [[X(i) + 2, Y(i)], [X(i + 1) - 2, Y(i + 1 - 1e-6)], [X(i + 0.5), Y(i + 0.5) + 20]], ["#FF7FB6", "#FFD34D", "#7FD3F2", "#fff", "#B48CF2", "#8EDDA0"][i % 6], 2); } c.beginPath(); for (let u = 0; u <= 12; u += 0.25) c.lineTo(u * 30, 5 + Math.sin((Math.min(u, 11.999) % 6) / 6 * Math.PI) * 17); c.lineWidth = 2.6; c.stroke();
      { const X = mir ? 220 : -4, w0 = 144, h = GY - PY; rr(c, X, PY + 4, w0, h - 6, 5, "#FF9CC6", 2.8); for (const q of [0, 1]) { const x = X + 7 + q * (w0 / 2 - 2), ww = w0 / 2 - 12; rr(c, x, PY + 20, ww, h - 42, 5, "#FFB9D7", 2.2); rr(c, x + 6, PY + 27, ww - 12, h - 56, 4, "#FFCBE1", 1.6); disk(c, q ? x + 1 : x + ww - 1, PY + h * 0.5, 4.4, "#FFD34D", 2); } c.fillStyle = "rgba(255,255,255,.5)"; for (const q of [0, 1]) c.fillRect(X + 18 + q * (w0 / 2 - 2), PY + 34, 5, h - 74); rr(c, X - 4, PY - 1, w0 + 8, 11, 4, "#FFF6E8", 2.6); for (const q of [14, w0 - 24]) rr(c, X + q, GY - 9, 12, 10, 3, "#D6487F", 2); }
      c.fillStyle = "#C98C62"; c.fillRect(0, GY, 360, VH - GY); c.fillStyle = "#B97A52"; for (let x = -20; x < 360; x += 58) c.fillRect(x + 28, GY + 4, 2, 40); rr(c, -4, GY - 7, 368, 9, 2, "#FFF6E8", 2.2);
      for (const b of w.B) if (b.n === "shelf") { for (const q of [-1, 1]) { const X = b.x + q * (b.hw - 16); c.beginPath(); c.moveTo(X, b.y + 4); c.lineTo(X, b.y + 22); c.quadraticCurveTo(X - q * 14, b.y + 20, X - q * 15, b.y + 5); fs(c, "#F4B63E", 2); } rr(c, b.x - b.hw, b.y - 5, b.hw * 2, 11, 4, "#FFF6E8", 2.4); c.fillStyle = "rgba(201,140,98,.28)"; c.fillRect(b.x - b.hw + 4, b.y + 1, b.hw * 2 - 8, 3); }
    }
    const bx = (b) => { const X = b.fly || b !== bird ? b.x : b.x; c.save(); c.translate(X, b.y); c.rotate(b.a); if (b.cry) c.scale(1.08, 1.08); if (zh.complete && zh.naturalWidth) c.drawImage(zh, -20, -25, 23 * 1.72, 48.4 * 1.05); else disk(c, 0, 0, 13, "#FCE078", 2); c.restore(); };
    const fork = (front) => { c.lineCap = "round"; const L = (P1, wd, col) => line(c, P1, wd, col); if (!front) { L([[SX + 2, PY + 2], [SX + 2, SY + 42]], 15, OL); L([[SX + 2, SY + 46], [SX + 20, SY - 2]], 13, OL); L([[SX + 2, PY + 2], [SX + 2, SY + 42]], 10, "#B9773F"); L([[SX + 2, SY + 46], [SX + 20, SY - 2]], 8, "#B9773F"); disk(c, SX + 20, SY - 3, 5.4, "#FF7FB6", 2); } else { L([[SX + 1, SY + 46], [SX - 18, SY - 2]], 13, OL); L([[SX + 1, SY + 46], [SX - 18, SY - 2]], 8, "#CF8B4E"); disk(c, SX - 18, SY - 3, 5.4, "#FF7FB6", 2); rr(c, SX - 8, SY + 58, 20, 10, 4, "#FF7FB6", 2); } }, band = (q) => { const X = bird && !bird.fly ? bird.x : SX, Y = bird && !bird.fly ? bird.y + 3 : SY + 4; line(c, [[SX + q * 19, SY - 2], [X + q * 7, Y + 6]], 7, OL); line(c, [[SX + q * 19, SY - 2], [X + q * 7, Y + 6]], 4, "#E8507E"); };
    const stopF = frames((dt) => {
      T += dt; joy = Math.max(0, joy - dt * 0.9); shake = Math.max(0, shake - dt * 2); guide = Math.max(0, guide - dt);
      if (on && next > 0 && !clear && !over) { next -= dt; if (next <= 0) { next = 0; load1(); } }
      if (live) { for (let i = 0; i < 3; i++) { w.step(dt / 3); if (i === 0) rules(dt); else rules(0); } }
      if (bird && bird.fly) { bird.t += dt; const v = Math.hypot(bird.vx, bird.vy); bird.slow = v < 34 ? (bird.slow || 0) + dt : 0; if (bird.slow > 0.55 || bird.t > 6 || bird.y > VH + 60) { bt.add(bird.x * k, bird.y * k, 9, ["#FCE078", "#B7B6C2", "#fff"], 120); w.del(bird); bird = null; next = 0.25; } }
      if (on && !over && !clear && downs <= 0) { clear = 0.01; const left = birds + (bird && !bird.fly ? 1 : 0), ex = 24 + left * 12; pts(ex); joy = 1.4; B.say(pick(["ВСЕ УПАЛИ!", "ЧИСТАЯ РАБОТА!", "БРАВО, ЖОРА!"]), `+${P.hearts(ex)} ❤️${left ? " и запасной Жора" : ""}`); sfx("tada", 0.5); api.haptic("success"); lv++; P.level(api, "rogat", lv); }
      if (clear) { clear += dt; if (clear > 2.1) { build(); B.say(`УРОВЕНЬ ${lv + 1}`); } }
      if (on && !clear && !over && !bird && birds <= 0 && next <= 0) { waiting += dt; const mv = w.B.some((b) => b.im && !b.down && Math.hypot(b.vx, b.vy) > 26); if (waiting > (mv ? 4 : 0.9)) over = 0.01; } else waiting = 0;
      if (over) { over += dt; if (over > 0.5 && over < 9) { over = 10; end({ score: got, title: got ? "ЖОРА УСТАЛ!" : "МИМО!", text: `Остановились на уровне ${lv + 1}. Устояло Стасов: ${downs}`, again: `▶ Уровень ${lv + 1}` }); } }
      c.save(); c.scale(k, k); if (shake) c.translate(Math.sin(T * 70) * shake * 4, 0); room(); c.restore(); c1.clearRect(0, 0, W, H); c = c1; c.save(); c.scale(k, k); if (shake) c.translate(Math.sin(T * 70) * shake * 4, 0); fork(0);
      if (drag && bird && !bird.fly) { const [vx, vy] = V(); if (Math.hypot(vx, vy) > 150) for (let i = 1; i < 13; i++) { const t = i * 0.06, X = bird.x + vx * t, Y = bird.y + vy * t + G * t * t / 2; if (X < 4 || X > 356) break; c.globalAlpha = 1 - i / 14; disk(c, X, Y, 4.2 - i * 0.16, "#fff", 1.4); } c.globalAlpha = 1; }
      band(1); if (bird && !bird.fly) { if (!drag) { bird.x = mix(bird.x, SX, Math.min(1, dt * 14)); bird.y = mix(bird.y, SY + Math.sin(T * 3) * 1.4, Math.min(1, dt * 14)); } bird.a = drag ? Math.atan2(SY - bird.y, SX - bird.x) * (SX >= bird.x ? 1 : 0) + (SX < bird.x ? 0 : 0) : 0; if (drag && SX < bird.x) bird.a = -0.9; bx(bird); } band(-1); fork(1); c.restore(); c = c0; c.save(); c.scale(k, k); if (shake) c.translate(Math.sin(T * 70) * shake * 4, 0);
      for (const b of w.B) { if (b.still || b.n === "bird") continue; const s = b.stas ? stas(b.n === "S") : SP[b.sp]; if (!s) continue; c.globalAlpha = b.down ? clamp(1.5 - b.down, 0, 1) : 1; put(c, s, b.x, b.y, 1, b.a); c.globalAlpha = 1; }
      if (bird && bird.fly) bx(bird);
      if (wave) { wave.t += dt * 2.6; if (wave.t >= 1) wave = null; else for (let i = 0; i < 3; i++) { const q = wave.t - i * 0.12; if (q > 0) { c.globalAlpha = (1 - q) * 0.8; c.beginPath(); c.arc(wave.x, wave.y, q * 112, 0, TAU); c.lineWidth = 5 * (1 - q) + 1; c.strokeStyle = "#fff"; c.stroke(); } } c.globalAlpha = 1; }
      if (on && lv === 0 && shots === 0 && bird && !drag) { const q = (T * 0.7) % 1, X = SX - 56 * q, Y = SY + 24 * q; c.globalAlpha = 0.9 * (q < 0.85 ? 1 : (1 - q) / 0.15); disk(c, X, Y + 8, 10, "rgba(255,255,255,.75)", 2); c.globalAlpha = 1; }
      if (bird && bird.fly && !bird.cry && shots < 4) { c.font = "800 12px Fira, sans-serif"; c.textAlign = "center"; c.lineWidth = 4; c.strokeStyle = "#fff"; const t = "нажми — Жора крикнет!"; c.strokeText(t, 180, 74); c.fillStyle = "#7A4BD6"; c.fillText(t, 180, 74); c.strokeStyle = OL; }
      c.restore(); bt.draw(dt); fl.draw(dt);
      lean = mix(lean, drag && bird && !bird.fly ? clamp((SX - bird.x) / PULL, -1, 1) * -0.12 - (mir ? -0.05 : 0.05) : 0, Math.min(1, dt * 10)); const j = joy > 0 ? Math.abs(Math.sin(joy * 9)) * 15 * Math.min(1, joy * 2) : 0; me.at((mir ? 318 : 42) * k, (PY + 5 - j) * k, lean, 1, 1 - (j < 3 && joy > 0 ? 0.03 : 0));
    });
    build(); ready(B, "🎯", ["Потяни Жору назад и отпусти", "Нажми в полёте — он громко крикнет", "Сбей всех картонных Стасов"], () => { on = true; B.say(`УРОВЕНЬ ${lv + 1}`); });
    area.__st = () => ({ W, H, k, VH, SX, SY, G, PULL, w, on, over, clear, lv, got, birds, bird, downs, shots, T, live, PW, PY, go: (dx, dy) => { bird.x = SX - dx; bird.y = SY - dy; shoot(); }, cry: scream, setLv: (n) => { lv = n; build(); } });   // для автотестов
    return () => { over = 99; stopF(); window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); };
  };
})();

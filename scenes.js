// Фоны сцены за Клавой (покупаются за ❤️ во вкладке «Гардероб → Фоны»).
// Каждый фон — живая SVG-картинка 400×400: облака плывут, огоньки мигают, лепестки падают.
// Анимации — в style.css (классы sc-…). Важное нарисовано по краям: в центре стоит Клава, слева внизу — Жора.
(function () {
  "use strict";
  const OL = "#3A2730";
  const LIST = [
    { id: "room", name: "Комната Клавы", desc: "Гирлянда, окошко и мечты о Мальдивах", price: 0 },
    { id: "salon", name: "Салон бабы Зои", desc: "Зеркало с лампочками и неон «ЗОЯ»", price: 600 },
    { id: "kiosk", name: "Киоск «Лепесток-24»", desc: "Цветы, полосатый навес, летят лепестки", price: 1500 },
    { id: "park", name: "Парк", desc: "Колесо обозрения крутится, шарики улетают", price: 3000 },
    { id: "city", name: "Ночная Москва", desc: "Огни в окнах, звёзды и падающая звезда", price: 5000 },
    { id: "maldives", name: "Мальдивы", desc: "Бирюзовое море, пальма и закат", price: 8000 },
    { id: "wedding", name: "Свадьба бывшего", desc: "Арка из роз, огоньки и свадебный торт", price: 12000 },
  ];

  // одинаковая «случайность» при каждой отрисовке — фон не прыгает
  const seed = (n) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
  const st = (dur, delay) => `style="animation-duration:${dur}s;animation-delay:${delay}s"`;
  const f1 = (x) => (+x).toFixed(1);

  const cloud = (x, y, s, fill) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M -30,12 Q -36,-4 -18,-6 Q -14,-22 4,-18 Q 16,-30 28,-14 Q 44,-12 38,4 Q 42,14 28,14 L -22,14 Q -32,14 -30,12 Z" fill="${fill || "#fff"}" stroke="${OL}" stroke-width="${3 / s}" stroke-linejoin="round"/></g>`;
  const driftCloud = (y, s, dur, delay, fill) => `<g class="sc-drift" ${st(dur, delay)}>${cloud(0, y, s, fill)}</g>`;
  const spark = (x, y, s, dur, delay, col) => `<path class="sc-tw" ${st(dur, delay)} transform="translate(${x},${y}) scale(${s})" d="M0,-10 Q1.6,-1.6 10,0 Q1.6,1.6 0,10 Q-1.6,1.6 -10,0 Q-1.6,-1.6 0,-10 Z" fill="${col || "#fff"}" stroke="${OL}" stroke-width="${f1(1.6 / s)}"/>`;
  const petal = (x, dur, delay, col) => `<g class="sc-fall" ${st(dur, delay)}><path transform="translate(${f1(x)},0)" d="M 0,-7 Q 7,-2 0,8 Q -7,-2 0,-7 Z" fill="${col}" stroke="${OL}" stroke-width="1.5"/></g>`;
  const heart = (x, y, s, col) => `<path transform="translate(${x},${y}) scale(${s})" d="M 0,5 C -12,-4 -7,-14 0,-7 C 7,-14 12,-4 0,5 Z" fill="${col}" stroke="${OL}" stroke-width="${f1(2 / s)}"/>`;
  function garland(x1, y1, x2, y2, sag, n, cols) {   // провод с мигающими лампочками
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag * 2;
    let s = `<path d="M ${x1},${y1} Q ${cx},${cy} ${x2},${y2}" fill="none" stroke="${OL}" stroke-width="2.2"/>`;
    for (let i = 1; i < n; i++) {
      const t = i / n, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      const x = a * x1 + b * cx + c * x2, y = a * y1 + b * cy + c * y2;
      s += `<rect x="${f1(x - 2.5)}" y="${f1(y - 1)}" width="5" height="5" fill="${OL}"/>`
        + `<ellipse class="sc-tw" ${st(1.1 + (i % 3) * 0.45, -((i * 0.53) % 2).toFixed(2))} cx="${f1(x)}" cy="${f1(y + 8)}" rx="4.3" ry="5.6" fill="${cols[i % cols.length]}" stroke="${OL}" stroke-width="1.6"/>`;
    }
    return s;
  }
  function wave(y, amp, col, sw, dur, op) {   // бегущая волна: сдвиг ровно на один период — шов не виден
    let d = `M -80,${y}`;
    for (let x = -80; x < 480; x += 40) d += ` q 10,${-amp} 20,0 q 10,${amp} 20,0`;
    return `<g class="sc-wave" ${st(dur, 0)}><path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"/></g>`;
  }
  const tulip = (x, y, col) => `<path d="M ${x},${y} V ${y + 34}" stroke="#2E9E5B" stroke-width="3"/><path d="M ${x},${y + 22} q -9,-4 -10,-12" fill="none" stroke="#2E9E5B" stroke-width="3"/>`
    + `<path d="M ${x - 6},${y + 2} Q ${x - 8},${y - 10} ${x - 4},${y - 14} L ${x},${y - 8} L ${x + 4},${y - 14} Q ${x + 8},${y - 10} ${x + 6},${y + 2} Z" fill="${col}" stroke="${OL}" stroke-width="2"/>`;
  const rose = (x, y, r, col, dk) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${col}" stroke="${OL}" stroke-width="2"/>`
    + `<path d="M ${f1(x - r * 0.5)},${f1(y)} q ${f1(r * 0.5)},${f1(-r * 0.65)} ${f1(r * 0.7)},${f1(r * 0.05)} q ${f1(-r * 0.15)},${f1(r * 0.5)} ${f1(-r * 0.6)},${f1(r * 0.3)}" fill="none" stroke="${dk}" stroke-width="1.8" stroke-linecap="round"/>`;

  const SC = {};

  // ---------- Комната Клавы (бесплатно) ----------
  SC.room = (u) => `
    <defs>
      <pattern id="rw${u}" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#FFE9F3"/><rect width="13" height="32" fill="#FFDDEC"/><circle cx="23" cy="10" r="2.4" fill="#FFC2DC"/><circle cx="23" cy="26" r="1.6" fill="#FFC2DC"/></pattern>
      <linearGradient id="rs${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD8FF"/><stop offset="1" stop-color="#FFE3F0"/></linearGradient>
      <clipPath id="rc${u}"><rect x="26" y="94" width="84" height="108"/></clipPath>
      <radialGradient id="rl${u}"><stop offset="0" stop-color="#FFF3B0" stop-opacity=".95"/><stop offset="1" stop-color="#FFF3B0" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="-10" y="-10" width="420" height="420" fill="url(#rw${u})"/>
    <rect x="-5" y="322" width="410" height="90" fill="#EBC6A2" stroke="${OL}" stroke-width="3"/>
    <path d="M 0,348 H 400 M 0,376 H 400 M 60,322 V 348 M 170,348 V 376 M 280,322 V 348 M 350,376 V 400 M 110,376 V 400" stroke="#D3A57C" stroke-width="2.5"/>
    <ellipse cx="200" cy="364" rx="162" ry="24" fill="#FF9FCF" stroke="${OL}" stroke-width="3"/>
    <ellipse cx="200" cy="364" rx="132" ry="15" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 7"/>
    <rect x="26" y="94" width="84" height="108" fill="url(#rs${u})"/>
    <g clip-path="url(#rc${u})">
      <circle cx="94" cy="114" r="11" fill="#FFE06B" stroke="${OL}" stroke-width="2.5"/>
      <g class="sc-drift-w" ${st(24, -5)}>${cloud(0, 128, 0.55)}</g>
      <g class="sc-drift-w" ${st(32, -20)}>${cloud(0, 162, 0.42)}</g>
      <path d="M 20,190 Q 50,176 74,186 Q 96,178 116,184 V 210 H 20 Z" fill="#9BE08F" stroke="${OL}" stroke-width="2.5"/>
    </g>
    <rect x="22" y="90" width="92" height="116" fill="none" stroke="#fff" stroke-width="8"/>
    <rect x="17" y="85" width="102" height="126" rx="4" fill="none" stroke="${OL}" stroke-width="3"/>
    <rect x="26" y="94" width="84" height="108" fill="none" stroke="${OL}" stroke-width="2"/>
    <path d="M 68,94 V 202 M 26,148 H 110" stroke="${OL}" stroke-width="9"/><path d="M 68,94 V 202 M 26,148 H 110" stroke="#fff" stroke-width="5"/>
    <rect x="8" y="208" width="120" height="11" rx="4" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <path d="M 84,190 L 104,190 L 101,208 L 87,208 Z" fill="#E8835A" stroke="${OL}" stroke-width="2.5"/>
    <g class="sc-sway" ${st(3.6, -1)}><path d="M 94,190 Q 84,170 76,172 Q 82,184 94,190 Z M 94,190 Q 100,166 110,168 Q 106,182 94,190 Z M 94,190 Q 93,170 96,160" fill="#5DBB63" stroke="${OL}" stroke-width="2.2"/></g>
    <path d="M 0,76 H 140" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>
    <g class="sc-curtain" ${st(5, -1)}><path d="M 4,76 H 40 Q 32,120 42,160 Q 32,200 40,238 Q 22,244 6,238 Q 14,190 6,150 Q 12,110 4,76 Z" fill="#FF8CC4" stroke="${OL}" stroke-width="3"/><path d="M 18,88 Q 15,150 22,228 M 30,88 Q 26,160 31,230" stroke="#E66FA8" stroke-width="3" fill="none"/></g>
    <g class="sc-curtain" ${st(5.6, -3)}><path d="M 134,76 H 98 Q 106,120 96,160 Q 106,200 98,238 Q 116,244 132,238 Q 124,190 132,150 Q 126,110 134,76 Z" fill="#FF8CC4" stroke="${OL}" stroke-width="3"/><path d="M 120,88 Q 123,150 116,228 M 108,88 Q 112,160 107,230" stroke="#E66FA8" stroke-width="3" fill="none"/></g>
    <g transform="rotate(5 344 150)">
      <rect x="300" y="96" width="88" height="114" rx="3" fill="#fff" stroke="${OL}" stroke-width="3"/>
      <rect x="308" y="104" width="72" height="76" fill="#8FE3EE"/>
      <rect x="308" y="150" width="72" height="30" fill="#2FC3D3"/>
      <path d="M 308,170 Q 344,160 380,170 V 180 H 308 Z" fill="#FFE7B8"/>
      <circle cx="364" cy="122" r="9" fill="#FFD36B"/>
      <path d="M 330,174 Q 326,152 336,132" stroke="${OL}" stroke-width="3.5" fill="none"/>
      <path d="M 336,132 Q 322,124 312,134 M 336,132 Q 350,122 360,130 M 336,132 Q 330,116 318,114 M 336,132 Q 346,116 356,114" stroke="#2E9E5B" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <rect x="308" y="104" width="72" height="76" fill="none" stroke="${OL}" stroke-width="2"/>
      <text x="344" y="200" text-anchor="middle" font-family="Mont, Arial, sans-serif" font-weight="900" font-size="12.5" fill="${OL}">МАЛЬДИВЫ</text>
      <rect x="330" y="88" width="28" height="12" fill="#FFE68A" opacity=".85" transform="rotate(-8 344 94)"/>
    </g>
    ${heart(312, 236, 1.1, "#FF5FA2")}${heart(334, 250, 0.8, "#FF8CC4")}
    <ellipse class="sc-glow" ${st(3, -1)} cx="364" cy="272" rx="46" ry="38" fill="url(#rl${u})"/>
    <path d="M 364,256 V 320" stroke="${OL}" stroke-width="5"/>
    <ellipse cx="364" cy="322" rx="20" ry="5" fill="${OL}"/>
    <path d="M 342,258 L 350,226 L 378,226 L 386,258 Z" fill="#FFD84D" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
    ${garland(-10, 44, 410, 44, 22, 15, ["#FF5FA2", "#FFD84D", "#7FDDB9", "#7CC6F2"])}`;

  // ---------- Салон бабы Зои ----------
  SC.salon = (u) => {
    let bulbs = "";
    const pts = [[18, 250], [18, 214], [18, 178], [18, 142]];
    for (const a of [160, 125, 90, 55, 20]) pts.push([66 + 48 * Math.cos(a * Math.PI / 180), 124 - 48 * Math.sin(a * Math.PI / 180)]);
    pts.push([114, 142], [114, 178], [114, 214], [114, 250]);
    pts.forEach(([x, y], i) => { bulbs += `<circle class="sc-tw" ${st(0.9 + (i % 3) * 0.4, -((i * 0.37) % 1.5).toFixed(2))} cx="${f1(x)}" cy="${f1(y)}" r="5.5" fill="#FFF6C4" stroke="${OL}" stroke-width="2"/>`; });
    return `
    <defs>
      <pattern id="st${u}" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#DFF5EE"/><path d="M 26,0 V 26 H 0" fill="none" stroke="#C4EADB" stroke-width="2"/></pattern>
      <pattern id="sf${u}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#F7EEF3"/><rect width="20" height="20" fill="#E3CFDB"/><rect x="20" y="20" width="20" height="20" fill="#E3CFDB"/></pattern>
      <linearGradient id="sm${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2FBFF"/><stop offset="1" stop-color="#B8DCF0"/></linearGradient>
      <filter id="sn${u}" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <rect x="-10" y="-10" width="420" height="420" fill="url(#st${u})"/>
    <rect x="-5" y="318" width="410" height="92" fill="url(#sf${u})" stroke="${OL}" stroke-width="3"/>
    <rect x="-5" y="310" width="410" height="9" fill="#fff" stroke="${OL}" stroke-width="2.5"/>
    <path d="M 18,258 V 124 Q 18,76 66,76 Q 114,76 114,124 V 258 Z" fill="none" stroke="${OL}" stroke-width="16"/>
    <path d="M 18,258 V 124 Q 18,76 66,76 Q 114,76 114,124 V 258 Z" fill="url(#sm${u})" stroke="#E8C15A" stroke-width="9"/>
    <path d="M 36,150 L 64,116 M 40,184 L 88,128 M 72,236 L 96,206" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>
    ${bulbs}
    <rect x="4" y="258" width="128" height="14" rx="4" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <path d="M 14,272 V 312 M 122,272 V 312" stroke="${OL}" stroke-width="4"/>
    <rect x="26" y="234" width="13" height="24" rx="3" fill="#FF8CC4" stroke="${OL}" stroke-width="2.5"/><rect x="29" y="227" width="7" height="8" fill="#fff" stroke="${OL}" stroke-width="2"/>
    <rect x="45" y="242" width="15" height="16" rx="5" fill="#7FDDB9" stroke="${OL}" stroke-width="2.5"/>
    <rect x="92" y="236" width="14" height="22" rx="3" fill="#B79CF0" stroke="${OL}" stroke-width="2.5"/><path d="M 99,236 V 228 H 108" stroke="${OL}" stroke-width="3" fill="none"/>
    <rect x="288" y="58" width="104" height="60" rx="12" fill="${OL}" stroke="#FF8CC4" stroke-width="2"/>
    <text class="sc-neon" ${st(4.5, -1)} x="340" y="95" text-anchor="middle" font-family="Mont, Arial, sans-serif" font-weight="900" font-size="31" fill="#FF8CC4" stroke="#FFD6EA" stroke-width="1" filter="url(#sn${u})">ЗОЯ</text>
    <text x="340" y="111" text-anchor="middle" font-family="Mont, Arial, sans-serif" font-weight="800" font-size="8.5" fill="#FFE3F0" letter-spacing="1">САЛОН КРАСОТЫ</text>
    <path d="M 346,196 V 312" stroke="${OL}" stroke-width="6"/>
    <path d="M 322,314 H 370" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>
    <path d="M 300,196 Q 296,138 346,134 Q 396,138 392,196 Z" fill="#FF8CC4" stroke="${OL}" stroke-width="3"/>
    <path d="M 294,196 H 398" stroke="${OL}" stroke-width="7" stroke-linecap="round"/>
    <path d="M 314,172 Q 318,150 340,145" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
    <circle class="sc-blink" ${st(1.6, -0.4)} cx="378" cy="182" r="4.5" fill="#FF3B5C" stroke="${OL}" stroke-width="1.5"/>
    <rect x="300" y="214" width="76" height="84" rx="4" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <path d="M 316,276 Q 314,232 338,230 Q 362,232 360,276 Z" fill="#FF8CC4" stroke="${OL}" stroke-width="2.5"/>
    <circle cx="338" cy="252" r="13" fill="#FFE1CF" stroke="${OL}" stroke-width="2.5"/>
    <path d="M 325,246 Q 336,232 352,246" fill="#FF8CC4" stroke="${OL}" stroke-width="2.5"/>
    <g transform="rotate(-12 364 222)"><rect x="350" y="212" width="32" height="16" rx="4" fill="#FFD84D" stroke="${OL}" stroke-width="2"/><text x="366" y="224" text-anchor="middle" font-family="Mont, Arial, sans-serif" font-weight="900" font-size="9" fill="${OL}">ХИТ!</text></g>`;
  };

  // ---------- Киоск «Лепесток-24» ----------
  SC.kiosk = (u) => {
    const R = seed(11);
    let scallops = "", petals = "";
    for (let x = -4, i = 0; x < 404; x += 34, i++) scallops += `<path d="M ${x},104 a 17,13 0 0 0 34,0 Z" fill="${i % 2 ? "#fff" : "#FF8CC4"}" stroke="${OL}" stroke-width="3"/>`;
    const PC = ["#FF8CC4", "#FFFFFF", "#FF5F7E", "#FFC2DC"];
    for (let i = 0; i < 10; i++) petals += petal(10 + R() * 380, 8 + R() * 6, -(R() * 14).toFixed(1), PC[i % 4]);
    let roses = "";
    [[44, 226], [58, 220], [72, 228], [52, 234], [66, 236], [80, 222]].forEach(([x, y], i) => { roses += rose(x, y, 8, i % 2 ? "#E84F5E" : "#FF5F7E", "#A82E3F"); });
    return `
    <defs>
      <linearGradient id="ks${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDE8FF"/><stop offset="1" stop-color="#FFF0F7"/></linearGradient>
      <pattern id="ka${u}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#fff"/><rect width="20" height="40" fill="#FF8CC4"/></pattern>
    </defs>
    <rect x="-10" y="-10" width="420" height="420" fill="url(#ks${u})"/>
    ${driftCloud(30, 0.5, 70, -30)}
    <rect x="6" y="100" width="388" height="222" fill="#A8E6CF" stroke="${OL}" stroke-width="3"/>
    <rect x="26" y="132" width="348" height="128" rx="6" fill="#E9FBFF" stroke="${OL}" stroke-width="3"/>
    <path d="M 26,196 H 374" stroke="${OL}" stroke-width="3"/>
    <path d="M 300,140 L 322,140 L 290,190 L 268,190 Z M 336,140 L 346,140 L 314,190 L 304,190 Z" fill="#fff" opacity=".7"/>
    <rect x="290" y="166" width="16" height="30" rx="3" fill="#C6F0FF" stroke="${OL}" stroke-width="2"/>
    <circle cx="292" cy="160" r="6" fill="#FFD84D" stroke="${OL}" stroke-width="1.8"/><circle cx="302" cy="156" r="6" fill="#FF8CC4" stroke="${OL}" stroke-width="1.8"/><circle cx="300" cy="166" r="5" fill="#fff" stroke="${OL}" stroke-width="1.8"/>
    <rect x="330" y="170" width="18" height="26" rx="3" fill="#FFE3F0" stroke="${OL}" stroke-width="2"/>
    ${tulip(334, 156, "#FF5F7E")}${tulip(344, 152, "#FFD84D")}
    <rect x="44" y="168" width="18" height="28" rx="3" fill="#C6F0FF" stroke="${OL}" stroke-width="2"/>
    ${tulip(48, 154, "#B79CF0")}${tulip(58, 150, "#FF8CC4")}
    <rect x="-4" y="66" width="408" height="38" fill="url(#ka${u})" stroke="${OL}" stroke-width="3"/>
    <g class="sc-flap" ${st(2.6, -1)}>${scallops}</g>
    <rect x="112" y="68" width="176" height="31" rx="9" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <text x="200" y="90" text-anchor="middle" font-family="Mont, Arial, sans-serif" font-weight="900" font-size="18" fill="#FF5FA2" letter-spacing=".5">ЛЕПЕСТОК-24</text>
    <rect x="-4" y="262" width="408" height="60" fill="#FFD6E8" stroke="${OL}" stroke-width="3"/>
    <path d="M -4,276 H 404" stroke="#F4B3D0" stroke-width="3"/>
    <path d="M 36,236 L 92,236 L 86,272 L 42,272 Z" fill="#9CC3FF" stroke="${OL}" stroke-width="3"/>
    ${roses}
    ${tulip(306, 214, "#FF5F7E")}${tulip(318, 206, "#FFD84D")}${tulip(330, 212, "#FF8CC4")}${tulip(342, 204, "#E84F5E")}${tulip(354, 214, "#B79CF0")}
    <path d="M 298,240 L 362,240 L 354,276 L 306,276 Z" fill="#FFD84D" stroke="${OL}" stroke-width="3"/>
    <g transform="rotate(-6 338 286)"><rect x="318" y="278" width="44" height="18" rx="4" fill="#fff" stroke="${OL}" stroke-width="2"/><text x="340" y="291" text-anchor="middle" font-family="Mont, Arial, sans-serif" font-weight="900" font-size="10" fill="#E84F5E">−50%</text></g>
    <rect x="-4" y="322" width="408" height="90" fill="#E2D6DF" stroke="${OL}" stroke-width="3"/>
    <path d="M 0,352 H 400 M 0,382 H 400 M 50,322 V 352 M 150,322 V 352 M 250,322 V 352 M 350,322 V 352 M 100,352 V 382 M 200,352 V 382 M 300,352 V 382" stroke="#CDBFCA" stroke-width="2.5"/>
    ${petals}`;
  };

  // ---------- Парк ----------
  SC.park = (u) => {
    let spokes = "", cabins = "", rays = "";
    const CC = ["#FF5F7E", "#FFD84D", "#7CC6F2", "#7FDDB9", "#B79CF0", "#FF8CC4", "#FFB35C", "#5DBB63"];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, x = 72 + 64 * Math.cos(a), y = 168 + 64 * Math.sin(a);
      spokes += `<path d="M 72,168 L ${f1(x)},${f1(y)}" stroke="${OL}" stroke-width="2.5"/>`;
      cabins += `<circle cx="${f1(x)}" cy="${f1(y)}" r="8.5" fill="${CC[i]}" stroke="${OL}" stroke-width="2.5"/>`;
    }
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      rays += `<path d="M ${f1(342 + 28 * Math.cos(a))},${f1(74 + 28 * Math.sin(a))} L ${f1(342 + 37 * Math.cos(a))},${f1(74 + 37 * Math.sin(a))}" stroke="#FFB800" stroke-width="4" stroke-linecap="round"/>`;
    }
    const balloon = (x, col, dur, delay) => `<g class="sc-rise" ${st(dur, delay)}><g transform="translate(${x},430)">
      <path d="M 0,16 Q 5,32 -2,50" fill="none" stroke="${OL}" stroke-width="1.6"/>
      <ellipse cx="0" cy="0" rx="12" ry="15" fill="${col}" stroke="${OL}" stroke-width="2.5"/><path d="M -3,15 L 3,15 L 0,19 Z" fill="${col}" stroke="${OL}" stroke-width="1.5"/>
      <path d="M -5,-7 Q -3,-11 1,-11" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></g>`;
    return `
    <defs><linearGradient id="ps${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CD2FF"/><stop offset=".6" stop-color="#CDEEFF"/><stop offset="1" stop-color="#FFE6F2"/></linearGradient></defs>
    <rect x="-10" y="-10" width="420" height="420" fill="url(#ps${u})"/>
    <g class="sc-spin" ${st(24, 0)}>${rays}</g>
    <circle cx="342" cy="74" r="20" fill="#FFE06B" stroke="${OL}" stroke-width="3"/>
    ${driftCloud(70, 0.8, 60, -12)}${driftCloud(120, 0.6, 80, -50)}${driftCloud(46, 0.5, 70, -40)}
    <path d="M 38,300 L 72,168 L 106,300" fill="none" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
    <g class="sc-spin" ${st(30, 0)}>
      <circle cx="72" cy="168" r="64" fill="none" stroke="${OL}" stroke-width="4.5"/>
      <circle cx="72" cy="168" r="56" fill="none" stroke="#FF8CC4" stroke-width="3"/>
      ${spokes}${cabins}
    </g>
    <circle cx="72" cy="168" r="7" fill="#FFD84D" stroke="${OL}" stroke-width="2.5"/>
    <path d="M -10,262 Q 80,220 170,250 Q 260,214 410,246 V 410 H -10 Z" fill="#A6E3A0" stroke="${OL}" stroke-width="3"/>
    <path d="M -10,300 Q 200,284 410,300 V 410 H -10 Z" fill="#8ED67F" stroke="${OL}" stroke-width="3"/>
    <path d="M 150,410 Q 186,340 200,296 Q 214,340 250,410 Z" fill="#F3DDB5" stroke="${OL}" stroke-width="2.5"/>
    <rect x="338" y="230" width="13" height="74" fill="#9A6644" stroke="${OL}" stroke-width="3"/>
    <g class="sc-sway" ${st(4.2, -1.5)}>
      <circle cx="322" cy="224" r="22" fill="#5DBB63" stroke="${OL}" stroke-width="3"/><circle cx="368" cy="226" r="22" fill="#5DBB63" stroke="${OL}" stroke-width="3"/>
      <circle cx="344" cy="204" r="30" fill="#6CC870" stroke="${OL}" stroke-width="3"/>
      <circle cx="334" cy="196" r="4" fill="#FF5F7E"/><circle cx="356" cy="214" r="4" fill="#FF5F7E"/><circle cx="324" cy="226" r="4" fill="#FF5F7E"/>
    </g>
    <path d="M 386,300 V 258" stroke="${OL}" stroke-width="7"/><path d="M 386,300 V 258" stroke="#9A6644" stroke-width="3"/>
    <circle cx="386" cy="248" r="17" fill="#5DBB63" stroke="${OL}" stroke-width="3"/>
    ${balloon(300, "#FF5F7E", 15, -2)}${balloon(334, "#FFD84D", 18, -9)}${balloon(372, "#7CC6F2", 16, -13)}${balloon(118, "#FF8CC4", 20, -6)}`;
  };

  // ---------- Ночная Москва ----------
  SC.city = (u) => {
    const R = seed(5);
    let stars = "", wins = "";
    for (let i = 0; i < 26; i++) {
      const x = R() * 400, y = 40 + R() * 150, r = 1.2 + R() * 1.2;
      stars += `<circle class="sc-tw" ${st(1.2 + R() * 2, -(R() * 3).toFixed(1))} cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff"/>`;
    }
    const win = (x, y, w, h) => {
      const on = R() < 0.72, blink = R() < 0.35;
      return `<rect ${blink ? `class="sc-win" ${st(5 + R() * 6, -(R() * 8).toFixed(1))}` : ""} x="${x}" y="${y}" width="${w}" height="${h}" fill="${on ? "#FFD86B" : "#2A2152"}"/>`;
    };
    for (let r = 0; r < 6; r++) for (const x of [9, 27]) wins += win(x, 192 + r * 20, 9, 11);
    for (let r = 0; r < 4; r++) for (const x of [56, 74]) wins += win(x, 236 + r * 20, 10, 11);
    for (let r = 0; r < 6; r++) for (const x of [308, 326]) wins += win(x, 184 + r * 20, 9, 11);
    for (let r = 0; r < 8; r++) wins += win(362, 150 + r * 20, 7, 9) + win(380, 146 + r * 20, 7, 9);
    return `
    <defs>
      <linearGradient id="cs${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1747"/><stop offset=".55" stop-color="#3E2A74"/><stop offset="1" stop-color="#A1557F"/></linearGradient>
      <linearGradient id="cz${u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="cm${u}"><rect x="0" y="0" width="400" height="400" fill="#fff"/><circle cx="76" cy="76" r="19" fill="#000"/></mask>
    </defs>
    <rect x="-10" y="-10" width="420" height="420" fill="url(#cs${u})"/>
    ${stars}
    ${spark(140, 70, 0.7, 1.6, -0.5)}${spark(256, 54, 0.8, 2.1, -1.1)}${spark(380, 96, 0.6, 1.8, -0.2)}
    <circle class="sc-glow" ${st(4, -1)} cx="64" cy="84" r="36" fill="#FFF2C2" opacity=".18"/>
    <g mask="url(#cm${u})"><circle cx="64" cy="84" r="22" fill="#FFF2C2" stroke="${OL}" stroke-width="3"/></g>
    <g class="sc-shoot" ${st(9, -3)}><path d="M 330,46 l 54,-26" stroke="url(#cz${u})" stroke-width="3" stroke-linecap="round"/><circle cx="330" cy="46" r="2.6" fill="#fff"/></g>
    <path d="M -10,250 V 214 H 30 V 196 H 60 V 226 H 96 V 188 H 120 V 232 H 160 V 210 H 196 V 230 H 230 V 200 H 262 V 222 H 290 V 194 H 330 V 220 H 410 V 250 Z" fill="#2C2258"/>
    <rect x="0" y="180" width="46" height="142" fill="#3B2F6B" stroke="${OL}" stroke-width="3"/>
    <rect x="46" y="224" width="52" height="98" fill="#4A3A80" stroke="${OL}" stroke-width="3"/>
    <rect x="300" y="170" width="44" height="152" fill="#5A3E7A" stroke="${OL}" stroke-width="3"/>
    <rect x="308" y="140" width="28" height="30" fill="#6A4A8C" stroke="${OL}" stroke-width="3"/>
    <path d="M 306,140 L 322,84 L 338,140 Z" fill="#3B9E6B" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 352,322 V 140 L 404,114 V 322 Z" fill="#4F6BB8" stroke="${OL}" stroke-width="3"/>
    <path d="M 352,186 L 404,168 M 352,236 L 404,222 M 352,286 L 404,276" stroke="#6F8BD8" stroke-width="2"/>
    ${wins}
    <circle class="sc-glow" ${st(2.4, -0.6)} cx="322" cy="78" r="12" fill="#FF3B5C" opacity=".35"/>
    <path d="M 322,68 L 324.6,75 L 332,75 L 326,79.5 L 328.3,86.6 L 322,82.2 L 315.7,86.6 L 318,79.5 L 312,75 L 319.4,75 Z" fill="#FF3B5C" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="-5" y="318" width="410" height="92" fill="#261E45" stroke="${OL}" stroke-width="3"/>
    <path d="M 0,360 H 400" stroke="#FFD86B" stroke-width="3" stroke-dasharray="18 14"/>
    <g class="sc-drive" ${st(9, -4)}><rect x="0" y="330" width="46" height="16" rx="6" fill="#FF8CC4" stroke="${OL}" stroke-width="2.5"/><rect x="8" y="322" width="26" height="11" rx="4" fill="#FFB3D4" stroke="${OL}" stroke-width="2.5"/>
      <circle cx="11" cy="347" r="4.5" fill="${OL}"/><circle cx="35" cy="347" r="4.5" fill="${OL}"/><circle cx="45" cy="336" r="3" fill="#FFF6C4"/></g>
    <path d="M 120,318 V 268" stroke="${OL}" stroke-width="4"/><circle class="sc-glow" ${st(3, 0)} cx="120" cy="264" r="12" fill="#FFF3B0" opacity=".6"/><circle cx="120" cy="264" r="5" fill="#FFF6C4" stroke="${OL}" stroke-width="2"/>`;
  };

  // ---------- Мальдивы ----------
  SC.maldives = (u) => {
    const R = seed(3);
    let glints = "";
    for (let i = 0; i < 6; i++) glints += spark(150 + R() * 240, 232 + R() * 80, 0.45 + R() * 0.3, 1 + R() * 1.5, -(R() * 2).toFixed(1));
    const gull = (y, dur, delay, s) => `<g class="sc-fly" ${st(dur, delay)}><path transform="translate(0,${y}) scale(${s})" d="M -12,0 Q -6,-8 0,0 Q 6,-8 12,0" fill="none" stroke="${OL}" stroke-width="${f1(3 / s)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    return `
    <defs>
      <linearGradient id="ms${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#79D3F2"/><stop offset=".45" stop-color="#BDEBFA"/><stop offset=".75" stop-color="#FFE1C4"/><stop offset="1" stop-color="#FFC9D6"/></linearGradient>
      <linearGradient id="mw${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FD2E0"/><stop offset="1" stop-color="#1B9FB6"/></linearGradient>
      <radialGradient id="mg${u}"><stop offset="0" stop-color="#FFE38A" stop-opacity=".9"/><stop offset="1" stop-color="#FFE38A" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="-10" y="-10" width="420" height="420" fill="url(#ms${u})"/>
    <circle class="sc-glow" ${st(4, -1)} cx="300" cy="206" r="72" fill="url(#mg${u})"/>
    <circle cx="300" cy="206" r="30" fill="#FFD36B" stroke="${OL}" stroke-width="3"/>
    ${driftCloud(78, 0.6, 80, -20, "#FFF4F8")}${driftCloud(130, 0.45, 90, -62, "#FFF4F8")}
    ${gull(70, 26, -6, 1)}${gull(96, 32, -20, 0.75)}
    <rect x="-10" y="214" width="420" height="120" fill="url(#mw${u})"/>
    <path d="M -10,214 H 410" stroke="${OL}" stroke-width="2.5"/>
    <ellipse cx="300" cy="226" rx="34" ry="4" fill="#FFE38A" opacity=".8"/><ellipse cx="300" cy="240" rx="22" ry="3" fill="#FFE38A" opacity=".6"/><ellipse cx="300" cy="254" rx="12" ry="2.5" fill="#FFE38A" opacity=".5"/>
    ${wave(236, 4, "#fff", 3, 4, 0.6)}${wave(262, 5, "#fff", 3, 3.2, 0.7)}${wave(292, 6, "#E9FBFF", 3.5, 2.6, 0.8)}
    ${glints}
    <path d="M 20,258 V 304 M 50,258 V 304 M 80,258 V 304 M 110,258 V 304" stroke="${OL}" stroke-width="4.5"/>
    <rect x="-6" y="252" width="132" height="8" fill="#C98B55" stroke="${OL}" stroke-width="2.5"/>
    <rect x="14" y="206" width="80" height="46" fill="#F7E3C4" stroke="${OL}" stroke-width="3"/>
    <rect x="46" y="220" width="18" height="32" fill="#C98B55" stroke="${OL}" stroke-width="2.5"/>
    <circle cx="80" cy="226" r="7" fill="#8FE3EE" stroke="${OL}" stroke-width="2.5"/><circle cx="28" cy="226" r="7" fill="#8FE3EE" stroke="${OL}" stroke-width="2.5"/>
    <path d="M 2,212 L 54,166 L 106,212 Z" fill="#D9A066" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M 22,206 L 54,178 L 86,206 M 38,206 L 54,190 L 70,206" fill="none" stroke="#B8823F" stroke-width="2.5"/>
    <path d="M -10,334 Q 200,312 410,334 V 410 H -10 Z" fill="#FFE7B8" stroke="${OL}" stroke-width="3"/>
    <path transform="translate(250,368) rotate(12)" d="M 0,-11 L 3,-4 L 11,-3 L 5,2 L 7,10 L 0,6 L -7,10 L -5,2 L -11,-3 L -3,-4 Z" fill="#FF8C69" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M 374,346 Q 362,262 338,178" fill="none" stroke="${OL}" stroke-width="17" stroke-linecap="round"/>
    <path d="M 374,346 Q 362,262 338,178" fill="none" stroke="#B9844E" stroke-width="10" stroke-linecap="round"/>
    <path d="M 362,300 l 12,-3 M 356,264 l 11,-3 M 349,230 l 11,-3 M 343,202 l 10,-3" stroke="${OL}" stroke-width="2.5"/>
    <g class="sc-sway" ${st(3.8, -1)}>
      <path d="M 338,178 Q 300,150 270,176 Q 304,160 338,178 Z" fill="#3CB371" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 338,178 Q 352,138 392,140 Q 360,148 338,178 Z" fill="#3CB371" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 338,178 Q 314,128 282,124 Q 318,140 338,178 Z" fill="#46C17C" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 338,178 Q 380,170 404,204 Q 372,180 338,178 Z" fill="#46C17C" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M 338,178 Q 336,132 352,108 Q 346,140 338,178 Z" fill="#3CB371" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="332" cy="186" r="6.5" fill="#8A5A2E" stroke="${OL}" stroke-width="2.5"/><circle cx="345" cy="188" r="6.5" fill="#8A5A2E" stroke="${OL}" stroke-width="2.5"/>
    </g>`;
  };

  // ---------- Свадьба бывшего ----------
  SC.wedding = (u) => {
    const R = seed(9);
    // точки вдоль арки: боковые стойки + два скруглённых угла
    const pts = [];
    const q = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    for (const y of [300, 262, 224, 188]) pts.push([64, y]);
    for (const t of [0.3, 0.65, 1]) pts.push([q(t, 64, 64, 200), q(t, 176, 60, 60)]);
    for (const t of [0.35, 0.7]) pts.push([q(t, 200, 336, 336), q(t, 60, 60, 176)]);
    for (const y of [188, 224, 262, 300]) pts.push([336, y]);
    let flowers = "", bulbs = "", hearts = "", petals = "";
    pts.forEach(([x, y], i) => {
      flowers += `<ellipse cx="${f1(x - 8)}" cy="${f1(y + 6)}" rx="9" ry="5" fill="#5DBB63" stroke="${OL}" stroke-width="2" transform="rotate(-30 ${f1(x - 8)} ${f1(y + 6)})"/>`
        + rose(x, y, 10, i % 3 === 1 ? "#FFFFFF" : i % 3 === 2 ? "#FFC2DC" : "#FF8CC4", i % 3 === 1 ? "#E0C9D3" : "#D9508E");
      const cx = 200, cy = 190, dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy) || 1;
      if (i % 2 === 0) bulbs += `<circle class="sc-tw" ${st(1 + (i % 3) * 0.5, -((i * 0.41) % 1.6).toFixed(2))} cx="${f1(x + dx / d * 19)}" cy="${f1(y + dy / d * 19)}" r="4" fill="#FFF6C4" stroke="${OL}" stroke-width="1.6"/>`;
    });
    for (let i = 0; i < 6; i++) {
      const x = i < 3 ? 14 + R() * 40 : 346 + R() * 40;
      hearts += `<g class="sc-up" ${st(6 + R() * 4, -(R() * 9).toFixed(1))}>${heart(f1(x), 350, 0.8 + R() * 0.5, i % 2 ? "#FF5FA2" : "#FF8CC4")}</g>`;
    }
    const PC = ["#FFFFFF", "#FFC2DC", "#FF8CC4"];
    for (let i = 0; i < 10; i++) petals += petal(R() * 400, 9 + R() * 6, -(R() * 15).toFixed(1), PC[i % 3]);
    return `
    <defs><linearGradient id="wb${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6FA"/><stop offset="1" stop-color="#FFE0EC"/></linearGradient></defs>
    <rect x="-10" y="-10" width="420" height="420" fill="url(#wb${u})"/>
    <path d="M 0,40 Q 34,46 64,40 Q 52,150 66,330 H -10 V 40 Z" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <path d="M 16,52 Q 12,180 20,326 M 40,50 Q 34,190 44,326" stroke="#F2D3E0" stroke-width="3" fill="none"/>
    <path d="M 400,40 Q 366,46 336,40 Q 348,150 334,330 H 410 V 40 Z" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <path d="M 384,52 Q 388,180 380,326 M 360,50 Q 366,190 356,326" stroke="#F2D3E0" stroke-width="3" fill="none"/>
    <path d="M 64,336 V 176 Q 64,60 200,60 Q 336,60 336,176 V 336" fill="none" stroke="${OL}" stroke-width="22" stroke-linecap="round"/>
    <path d="M 64,336 V 176 Q 64,60 200,60 Q 336,60 336,176 V 336" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/>
    ${flowers}${bulbs}
    <rect x="-5" y="326" width="410" height="86" fill="#F7E7EE" stroke="${OL}" stroke-width="3"/>
    <path d="M 120,412 L 170,326 H 230 L 280,412 Z" fill="#FF8CC4" stroke="${OL}" stroke-width="3"/>
    <path d="M 150,412 L 184,326 M 250,412 L 216,326" stroke="#FFC2DC" stroke-width="3"/>
    <rect x="300" y="300" width="104" height="26" fill="#fff" stroke="${OL}" stroke-width="3"/>
    <path d="M 300,300 Q 320,316 340,300 Q 360,316 380,300 Q 392,312 404,300" fill="none" stroke="#FFC2DC" stroke-width="3"/>
    <rect x="320" y="270" width="64" height="30" rx="4" fill="#FFF6E8" stroke="${OL}" stroke-width="3"/>
    <rect x="330" y="246" width="44" height="24" rx="4" fill="#FFF6E8" stroke="${OL}" stroke-width="3"/>
    <rect x="339" y="226" width="26" height="20" rx="4" fill="#FFF6E8" stroke="${OL}" stroke-width="3"/>
    <path d="M 320,276 q 8,8 16,0 q 8,8 16,0 q 8,8 16,0 q 8,8 16,0 M 330,252 q 7,7 14,0 q 8,7 15,0 q 8,7 15,0" fill="none" stroke="#FF8CC4" stroke-width="3"/>
    ${heart(352, 216, 0.9, "#FF5FA2")}
    ${hearts}${petals}`;
  };

  let n = 0;   // свой номер у каждой картинки: id градиентов не путаются, когда фонов на экране несколько
  function svg(id, o) {
    const f = SC[id] || SC.room;
    n++;
    return `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"${o && o.still ? ' class="still"' : ""}>${f("_" + id + n)}</svg>`;
  }

  window.KlavaScenes = { LIST, svg };
})();

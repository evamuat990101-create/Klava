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
    // 24.12.2026: новые — только в конец этого списка, id не менять (они лежат в сохранениях)
    { id: "cafe", name: "Кофейня", desc: "Тёплые лампы, капучино и котик на окне", price: 2000 },
    { id: "green", name: "Оранжерея", desc: "Стеклянный купол, лимоны и бабочки", price: 2500 },
    { id: "lavender", name: "Лавандовое поле", desc: "Закат, домик и ряды до горизонта", price: 3500 },
    { id: "bday", name: "День рождения", desc: "Арка из шариков, торт и конфетти", price: 4000 },
    { id: "newyear", name: "Новогодний вечер", desc: "Ёлка, камин и снег за окном", price: 4500 },
    { id: "balloons", name: "Воздушные шары", desc: "Рассвет, цветочный луг и шары до облаков", price: 6000 },
    { id: "shell", name: "Ракушка", desc: "Жемчуг, кораллы, рыбки и пузырьки", price: 7000 },
    { id: "dream", name: "Звёздный сон", desc: "Сонный месяц, облака и звёзды на ниточках", price: 9000 },
    { id: "nyrink", name: "Новогодний каток", desc: "Ёлка, гирлянды и лёд под звёздами", price: 1, prize: true },   // не продаётся: приз «Каникул Клавы»
    { id: "trmv", name: "Вилла на воде", desc: "Закат на Мальдивах, из отпуска Клавы", price: 1, auc: true },   // не продаётся: за четыре поездки (trip.js), в списке видна только хозяйке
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

  // ===== 24.12.2026: восемь простых фонов за ❤️ — мягкий фон, одна большая рамка вокруг Клавы, один акцент справа =====
  const sh = (d, fill, w, more) => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${w || 3}" stroke-linejoin="round" stroke-linecap="round" ${more || ""}/>`;
  const ln = (d, col, w, more) => `<path d="${d}" fill="none" stroke="${col || OL}" stroke-width="${w || 3}" stroke-linejoin="round" stroke-linecap="round" ${more || ""}/>`;
  const el = (x, y, rx, ry, fill, w, more) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${fill}"${w ? ` stroke="${OL}" stroke-width="${w}"` : ""} ${more || ""}/>`;
  const box = (x, y, w, h, r, fill, s, more) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${s ? ` stroke="${OL}" stroke-width="${s}"` : ""} ${more || ""}/>`;
  const grad = (id, ...stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const halo = (id, col) => `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity=".9"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
  const back = (fill) => `<rect x="-10" y="-10" width="420" height="420" fill="${fill}"/>`;
  // лист: от черешка (x,y) вверх, повёрнут на a градусов
  const leaf = (x, y, a, l, w, col, vein) => `<g transform="translate(${x},${y}) rotate(${a})">${sh(`M 0,0 C ${-w},${f1(-l * 0.3)} ${f1(-w * 0.8)},${f1(-l * 0.82)} 0,${-l} C ${f1(w * 0.8)},${f1(-l * 0.82)} ${w},${f1(-l * 0.3)} 0,0 Z`, col, 2.6)}${ln(`M 0,-3 V ${f1(-l * 0.84)}`, vein, 2)}</g>`;
  const butterfly = (x, y, s, col, d) => `<g transform="translate(${x},${y}) scale(${s})"><g class="sc-flap" ${st(0.5, d)}>${sh("M 0,2 C -4,-13 -17,-14 -16,-3 C -15,4 -7,5 0,2 Z M 0,2 C 4,-13 17,-14 16,-3 C 15,4 7,5 0,2 Z", col, 2.4)}${sh("M 0,2 C -8,3 -13,9 -8,13 C -4,15 0,8 0,2 Z M 0,2 C 8,3 13,9 8,13 C 4,15 0,8 0,2 Z", col, 2.4)}</g>${ln("M 0,-3 V 9", OL, 3)}</g>`;
  const daisy = (x, y, s, col) => { let p = ""; for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180; p += `<circle cx="${f1(x + 5 * s * Math.cos(a))}" cy="${f1(y + 5 * s * Math.sin(a))}" r="${f1(4 * s)}" fill="${col}" stroke="${OL}" stroke-width="1.8"/>`; } return p + `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3.4 * s)}" fill="#FFD84D" stroke="${OL}" stroke-width="1.6"/>`; };
  const star5 = (x, y, r, col, w) => { let d = ""; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, q = i % 2 ? r * 0.52 : r; d += `${i ? "L" : "M"} ${f1(x + q * Math.cos(a))},${f1(y + q * Math.sin(a))} `; } return sh(d + "Z", col, w || 2.5); };

  // ---------- Кофейня ----------
  SC.cafe = (u) => {
    const W = "M 20,218 V 130 Q 20,82 68,82 Q 116,82 116,130 V 218 Z";
    const lamp = (x, y, col, d) => `<ellipse class="sc-glow" ${st(3.2, d)} cx="${x}" cy="${y + 42}" rx="46" ry="40" fill="url(#cl${u})"/>` + ln(`M ${x},-10 V ${y}`) + el(x, y + 26, 7, 7, "#FFF6C4", 2.5)
      + sh(`M ${x - 27},${y + 25} Q ${x - 25},${y} ${x},${y} Q ${x + 25},${y} ${x + 27},${y + 25} Z`, col) + ln(`M ${x - 16},${y + 17} Q ${x - 13},${y + 8} ${x - 4},${y + 7}`, "#fff", 3.5, 'opacity=".8"');
    const steam = (x, y, d) => ln(`M ${x},${y} q -5,-6 0,-12 q 5,-6 0,-12`, "#D8A48C", 3.2, `class="sc-tw" ${st(1.7, d)}`);
    let panels = "";
    for (let x = -10; x < 400; x += 80) panels += `<rect x="${x + 8}" y="254" width="64" height="54" rx="6" fill="none" stroke="#E79DAE" stroke-width="3"/>`;
    return `
    <defs>
      <pattern id="cw${u}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#FFF4E8"/><rect width="20" height="40" fill="#FDEADB"/></pattern>
      <pattern id="cf${u}" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#FBE9DA"/><rect width="22" height="22" fill="#EBC7AC"/><rect x="22" y="22" width="22" height="22" fill="#EBC7AC"/></pattern>
      ${grad("cs" + u, [0, "#BFE6FA"], [1, "#FFE3EC"])}${halo("cl" + u, "#FFE39A")}<clipPath id="cc${u}"><path d="${W}"/></clipPath>
    </defs>
    ${back(`url(#cw${u})`)}
    ${box(-5, 238, 410, 88, 0, "#F6B9C6", 3)}${panels}${box(-5, 230, 410, 10, 0, "#fff", 2.5)}
    <rect x="-5" y="322" width="410" height="90" fill="url(#cf${u})" stroke="${OL}" stroke-width="3"/>
    <path d="${W}" fill="url(#cs${u})"/>
    <g clip-path="url(#cc${u})"><g class="sc-drift-w" ${st(26, -8)}>${cloud(0, 122, 0.5)}</g>
      ${sh("M 14,222 V 184 L 30,170 L 46,184 V 222 Z", "#FFC9B0", 2.5)}${sh("M 46,222 V 194 H 74 V 222 Z", "#C9B6F5", 2.5)}${sh("M 74,222 V 180 L 96,164 L 118,180 V 222 Z", "#FFB3CC", 2.5)}
      <path d="M 26,192 h 8 v 9 h -8 Z M 54,201 h 7 v 9 h -7 Z" fill="#FFF6C4" stroke="${OL}" stroke-width="2"/></g>
    ${ln("M 68,84 V 216 M 22,146 H 114", OL, 8)}${ln("M 68,84 V 216 M 22,146 H 114", "#fff", 4)}${ln(W, OL, 16)}${ln(W, "#fff", 10)}
    ${box(4, 217, 128, 11, 4, "#fff", 3)}
    <g transform="translate(-7,0)">
    <g class="sc-curtain" ${st(2.6, -1)}>${ln("M 104,214 Q 122,214 120,232 Q 118,246 127,250", OL, 10)}${ln("M 104,214 Q 122,214 120,232 Q 118,246 127,250", "#FFC08A", 4.8)}</g>
    ${sh("M 76,218 Q 73,188 92,186 Q 111,188 108,218 Z", "#fff")}${sh("M 74,164 L 76,145 L 87,153 Q 92,151 97,153 L 108,145 L 110,164 Q 113,183 92,184 Q 71,183 74,164 Z", "#fff")}
    <path d="M 98,154 L 107,147.5 L 108.6,163 Q 101,163 98,154 Z" fill="#FFC08A"/>${ln("M 80,168 q 3.5,3.6 7,0 M 97,168 q 3.5,3.6 7,0 M 89,175 q 3,2.6 6,0", OL, 2.2)}<circle cx="80" cy="175" r="3" fill="#FFB3CC"/><circle cx="104" cy="175" r="3" fill="#FFB3CC"/></g>
    ${box(294, 80, 98, 34, 10, "#8A5A44", 3)}<text x="334" y="103" text-anchor="middle" font-family="Mont, Arial, sans-serif" font-weight="900" font-size="18" fill="#FFF4E8" letter-spacing=".5">КОФЕ</text>${heart(376, 101, 0.95, "#FF8CC4")}
    ${box(290, 172, 106, 9, 3, "#C98B55", 2.5)}
    ${sh("M 300,154 h 22 q 0,18 -11,18 q -11,0 -11,-18 Z", "#7FDDB9", 2.5)}${box(332, 142, 22, 30, 5, "#FFF9F2", 2.5)}<path d="M 334,156 h 18 v 12 q 0,3 -3,3 h -12 q -3,0 -3,-3 Z" fill="#A8714F"/>${box(334, 136, 18, 7, 2, "#FFD84D", 2.5)}
    ${leaf(374, 156, -38, 22, 8, "#5DBB63", "#3F9A4B")}${leaf(374, 156, 34, 22, 8, "#5DBB63", "#3F9A4B")}${leaf(374, 156, 0, 26, 8, "#7ACB6F", "#3F9A4B")}${sh("M 364,155 h 20 l -3,17 h -14 Z", "#FF8CC4", 2.5)}
    ${ln("M 342,258 V 318", OL, 7)}${el(342, 320, 26, 5, OL)}${el(342, 256, 54, 11, "#fff", 3)}
    ${steam(314, 220, 0)}${steam(328, 218, -0.9)}
    ${el(322, 252, 25, 5, "#FFE3F0", 2.5)}${ln("M 340,233 q 13,-1 11,8 q -2,7 -14,5", OL, 7)}${ln("M 340,233 q 13,-1 11,8 q -2,7 -14,5", "#FF8CC4", 2.4)}${sh("M 303,229 H 341 Q 341,251 322,251 Q 303,251 303,229 Z", "#FF8CC4")}${el(322, 229, 19, 4.6, "#A8714F", 2.5)}
    ${sh("M 352,251 Q 354,235 370,235 Q 386,235 389,251 Q 380,245 370,246 Q 360,245 352,251 Z", "#F4B96E", 2.6)}${ln("M 362,237 L 364,245 M 371,235.5 V 245 M 380,238 L 377,245.5", "#C98B45", 2.2)}
    ${lamp(142, 54, "#FF8CC4", -0.6)}${lamp(258, 54, "#FFD84D", -2)}`;
  };

  // ---------- Оранжерея ----------
  SC.green = (u) => {
    const A = "M 34,330 V 168 Q 34,34 200,34 Q 366,34 366,168 V 330";
    const at = (t) => [34 + 166 * t * t, 34 + 134 * (1 - t) * (1 - t)];   // точка на левой половине арки
    const bars = [0.36, 0.7].map((t) => { const [x, y] = at(t); return `M 200,168 L ${f1(x)},${f1(y)} M 200,168 L ${f1(400 - x)},${f1(y)}`; }).join(" ") + " M 34,168 H 366 M 200,36 V 330 M 117,168 V 330 M 283,168 V 330";
    let ivy = "";
    [0.12, 0.26, 0.4, 0.53, 0.66, 0.78, 0.9].forEach((t, i) => {
      const [x, y] = at(t), a = -70 + t * 60, c = i % 2 ? "#7ACB6F" : "#5DBB63", l = 27 - i;
      for (const m of [0, 1]) { const X = m ? 400 - x : x; ivy += leaf(f1(X), f1(y), f1((m ? -1 : 1) * (a - 40)), l, 9, c, "#3F9A4B") + leaf(f1(X), f1(y), f1((m ? -1 : 1) * (a + 120)), l - 4, 8, i % 2 ? "#5DBB63" : "#7ACB6F", "#3F9A4B"); }
    });
    [[0.33, "#fff"], [0.72, "#FFC2DC"]].forEach(([t, c]) => { const [x, y] = at(t); ivy += daisy(x, y, 1.3, c) + daisy(400 - x, y, 1.3, c); });
    return `
    <defs>${grad("gs" + u, [0, "#FFFBE0"], [0.5, "#E2F8EA"], [1, "#C9EFD9"])}
      <pattern id="gf${u}" width="56" height="28" patternUnits="userSpaceOnUse"><rect width="56" height="28" fill="#FBF1DF"/><path d="M 28,0 L 56,14 L 28,28 L 0,14 Z" fill="#F1DDC0"/></pattern></defs>
    ${back("#EAF7E6")}
    <path d="${A} Z" fill="url(#gs${u})"/>
    <path d="M 40,330 V 262 Q 60,236 86,250 Q 104,214 140,232 Q 166,206 200,226 Q 236,204 262,232 Q 298,214 316,250 Q 342,236 360,262 V 330 Z" fill="#B5E5BE"/>
    <g class="sc-tw" ${st(4, -1)}><path d="M 250,40 L 300,60 L 170,330 H 70 Z" fill="#fff" opacity=".35"/><path d="M 322,80 L 344,110 L 250,330 H 212 Z" fill="#fff" opacity=".3"/></g>
    ${ln(bars, OL, 8)}${ln(bars, "#fff", 4)}
    ${ln(A, OL, 18)}${ln(A, "#fff", 12)}
    <rect x="-5" y="326" width="410" height="86" fill="url(#gf${u})" stroke="${OL}" stroke-width="3"/>
    ${ivy}
    <g class="sc-sway" ${st(4.4, -1)}>${leaf(58, 292, -62, 74, 17, "#3FA36B", "#2B7D4F")}${leaf(58, 292, 60, 70, 17, "#3FA36B", "#2B7D4F")}${leaf(58, 292, -32, 104, 21, "#5DBB63", "#3F9A4B")}${leaf(58, 292, 32, 98, 21, "#5DBB63", "#3F9A4B")}${leaf(58, 292, 0, 122, 23, "#7ACB6F", "#3F9A4B")}</g>
    ${sh("M 34,286 H 82 L 76,334 H 40 Z", "#fff")}${sh("M 30,280 H 86 V 292 H 30 Z", "#fff")}
    ${ln("M 340,300 V 238", OL, 11)}${ln("M 340,300 V 238", "#B9844E", 5)}
    <g class="sc-sway" ${st(5, -2)}>${sh("M 306,238 Q 288,230 294,212 Q 284,192 304,184 Q 308,162 330,166 Q 346,152 362,168 Q 384,168 382,190 Q 396,206 382,220 Q 382,240 360,238 Q 342,250 324,240 Q 314,244 306,238 Z", "#6CC870")}
      ${ln("M 306,206 q 6,-8 14,-6 M 352,180 q 8,-2 12,6 M 330,226 q 8,4 16,0", "#4FAE58", 3)}
      ${[[312, 222], [330, 190], [352, 212], [368, 192], [366, 228], [338, 234]].map(([x, y]) => el(x, y, 6.5, 8, "#FFD84D", 2.4)).join("")}</g>
    ${sh("M 316,298 H 364 L 357,334 H 323 Z", "#F0956B")}${sh("M 311,290 H 369 V 303 H 311 Z", "#F7A980")}
    ${butterfly(106, 196, 1, "#FFB3D4", -0.2)}${butterfly(286, 132, 0.8, "#FFE08A", -0.4)}`;
  };

  // ---------- Лавандовое поле ----------
  SC.lavender = (u) => {
    const R = seed(21), VX = 200, VY = 228;
    let field = "", marks = "", dark = "";
    // ряды сходятся к горизонту, на них — короткие мазки-цветочки: дальше мельче, ближе крупнее
    [[-640, -450], [-430, -285], [-265, -145], [-125, -20], [0, 100]].forEach(([a, b], i) => {
      for (const m of [0, 1]) {
        const X = (x) => (m ? 400 - x : x);
        field += `<path d="M ${VX},${VY} L ${X(a)},414 H ${X(b)} Z" fill="${i % 2 ? "#A78BE8" : "#B79CF0"}" stroke="#7257BD" stroke-width="1.8" stroke-linejoin="round"/>`;
        for (let k = 0; k < 13; k++) {
          const t = 0.2 + k * 0.062, x = VX + t * (X(a + (b - a) * (0.2 + 0.6 * R())) - VX), y = VY + t * (414 - VY), d = `M ${f1(x)},${f1(y)} v ${f1(-3 - 11 * t)} `;
          if (x > -5 && x < 405) { if (k % 2) marks += d; else dark += d; }
        }
      }
    });
    const stem = (a, h, c) => {   // веточка лаванды: стебель и колосок
      let s = ln(`M 0,0 V ${-h}`, "#4FA35A", 3);
      for (let j = 0; j < 5; j++) { const w = 5.6 - j * 0.6, y = -h + 16 - j * 8.5; s += el(-w * 0.7, y, w, w * 0.86, j % 2 ? c : "#C9B6F5", 1.8) + el(w * 0.7, y - 2, w, w * 0.86, j % 2 ? "#C9B6F5" : c, 1.8); }
      return `<g transform="rotate(${a})">${s}${el(0, -h - 27, 3, 4.4, c, 1.8)}</g>`;
    };
    const bunch = (x, d) => `<g class="sc-sway" ${st(4.2, d)}><g transform="translate(${x},412)">${stem(-24, 74, "#8E6FE0")}${stem(24, 78, "#8E6FE0")}${stem(-12, 98, "#9F82EA")}${stem(12, 94, "#9F82EA")}${stem(0, 116, "#8E6FE0")}</g></g>`;
    const cypress = (x, y, h) => sh(`M ${x},${y} C ${x - 13},${y - 8} ${x - 9},${f1(y - h * 0.62)} ${x},${y - h} C ${x + 9},${f1(y - h * 0.62)} ${x + 13},${y - 8} ${x},${y} Z`, "#4FA878", 2.6);
    return `
    <defs>${grad("ls" + u, [0, "#B5A6F2"], [0.32, "#E9B9EA"], [0.58, "#FFE0C4"])}${halo("lg" + u, "#FFF0B0")}</defs>
    ${back(`url(#ls${u})`)}
    <circle class="sc-glow" ${st(4, -1)} cx="304" cy="184" r="76" fill="url(#lg${u})"/>
    <circle cx="304" cy="184" r="32" fill="#FFE48F" stroke="${OL}" stroke-width="3"/>
    ${driftCloud(92, 0.7, 76, -14, "#FFF3F8")}${driftCloud(136, 0.5, 92, -62, "#FFF3F8")}
    ${sh("M -10,236 V 212 Q 50,184 122,206 Q 200,178 276,204 Q 340,184 410,204 V 236 Z", "#D9BEF3", 2.6)}
    <rect x="-10" y="228" width="420" height="186" fill="#9CD295"/>${ln("M -10,228 H 410", OL, 2.6)}
    ${field}${ln(marks, "#DCCDFB", 3)}${ln(dark, "#7F63CB", 3)}
    ${sh("M 193,241 L 114,414 H 286 L 207,241 Z", "#FBE3C0", 2.6)}
    ${sh("M -10,240 V 230 Q 6,222 24,229 Q 44,221 66,229 Q 88,222 110,229 Q 134,221 156,229 Q 178,222 200,229 Q 222,222 244,229 Q 266,221 290,229 Q 312,222 334,229 Q 356,221 378,229 Q 396,223 410,230 V 240 Z", "#8CCB88", 2.4)}
    ${cypress(20, 232, 62)}${cypress(98, 232, 50)}
    ${box(36, 196, 46, 36, 0, "#FFF4E4", 2.6)}${sh("M 29,198 L 59,174 L 89,198 Z", "#F0956B", 2.6)}${box(53, 212, 12, 20, 0, "#C98B55", 2.2)}${box(40, 206, 8, 9, 0, "#BFE6FA", 1.8)}${box(70, 206, 8, 9, 0, "#BFE6FA", 1.8)}
    ${bunch(106, -1)}${bunch(300, -2.6)}
    ${butterfly(116, 150, 1, "#FF9CC8", -0.1)}${butterfly(262, 112, 0.85, "#FFE08A", -0.3)}${butterfly(352, 262, 0.9, "#fff", -0.4)}`;
  };

  // ---------- День рождения ----------
  SC.bday = (u) => {
    const R = seed(29), C = ["#FF8CC4", "#FFFFFF", "#FFC2DC", "#C9B6F5", "#FFD9A8", "#FF8CC4", "#FFE08A", "#FFC2DC"];
    const q = (t, a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    const path = (s) => (s < 0.26 ? [78, 322 - (s / 0.26) * 150] : s < 0.6 ? [q((s - 0.26) / 0.34, 78, 78, 200), q((s - 0.26) / 0.34, 172, 50, 50)] : s < 0.94 ? [q((s - 0.6) / 0.34, 200, 322, 322), q((s - 0.6) / 0.34, 50, 50, 172)] : [322, 172 + ((s - 0.94) / 0.06) * 24]);
    const ball = (x, y, r, col) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}" stroke="${OL}" stroke-width="2.6"/>` + ln(`M ${f1(x - r * 0.52)},${f1(y - r * 0.2)} Q ${f1(x - r * 0.46)},${f1(y - r * 0.56)} ${f1(x - r * 0.08)},${f1(y - r * 0.62)}`, "#fff", f1(Math.max(1.8, r * 0.17)), 'opacity=".9"');
    let big = "", small = "", confetti = "";
    for (let i = 0; i <= 27; i++) {   // гирлянда шаров: слева пышная, к правому краю тоньше
      const s = i / 27, k = 1.1 - 0.42 * s, [x, y] = path(s);
      big += ball(x + (R() - 0.5) * 13, y + (R() - 0.5) * 9, (15 + R() * 4.5) * k, C[i % 8]);
      if (i % 3 !== 1) small += ball(x + (i % 2 ? 1 : -1) * (12 + R() * 7) * k, y + (R() - 0.5) * 20, (6.5 + R() * 4) * k, C[(i * 3 + 1) % 8]);
    }
    const CC = ["#FF5FA2", "#FFD84D", "#7FDDB9", "#B79CF0", "#7CC6F2"];
    for (let i = 0; i < 12; i++) confetti += `<g class="sc-fall" ${st(9 + R() * 6, -(R() * 15).toFixed(1))}><rect x="${f1(8 + R() * 384)}" y="-3" width="5" height="9" rx="1.5" fill="${CC[i % 5]}" stroke="${OL}" stroke-width="1.3"/></g>`;
    const candle = (x, col, d) => box(x - 2.5, 172, 5, 16, 1.5, col, 2) + `<path class="sc-tw" ${st(0.7, d)} d="M ${x},158 Q ${x + 6},166 ${x},171 Q ${x - 6},166 ${x},158 Z" fill="#FFD84D" stroke="${OL}" stroke-width="1.8"/>`;
    return `
    <defs>${grad("bs" + u, [0, "#FFF8EE"], [1, "#FFE9E6"])}
      <pattern id="bp${u}" width="52" height="52" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="3" fill="#FFD9E6"/><circle cx="38" cy="38" r="3" fill="#FFE6BF"/><circle cx="38" cy="12" r="2" fill="#E3D8FA"/><circle cx="12" cy="38" r="2" fill="#CFF0E2"/></pattern></defs>
    ${back(`url(#bs${u})`)}${back(`url(#bp${u})`)}
    ${sh("M 78,330 V 172 Q 78,50 200,50 Q 322,50 322,172 V 330 Z", "#FFD3E4")}
    ${ln("M 96,330 V 174 Q 96,68 200,68 Q 304,68 304,174 V 330", "#fff", 3, 'stroke-dasharray="1 10"')}
    <rect x="-5" y="326" width="410" height="86" fill="#F8DFCB" stroke="${OL}" stroke-width="3"/>
    ${ln("M 0,354 H 400 M 0,382 H 400 M 60,328 V 354 M 170,354 V 382 M 280,328 V 354 M 350,382 V 410 M 110,382 V 410", "#E8C6AB", 2.5)}
    ${box(6, 276, 50, 50, 4, "#C9B6F5", 3)}${box(26.5, 276, 9, 50, 0, "#FFE08A", 2.4)}${sh("M 31,276 Q 12,274 13,263 Q 18,254 31,276 Q 44,254 49,263 Q 50,274 31,276 Z", "#FFE08A", 2.6)}
    ${big}${small}
    ${box(318, 268, 70, 60, 3, "#fff", 3)}${el(353, 268, 41, 9, "#fff", 3)}
    ${box(323, 228, 60, 38, 6, "#FFF6E8", 3)}${sh("M 323,236 Q 323,228 330,228 H 376 Q 383,228 383,236 V 243 q -5,9 -10,0 q -5,8 -10,0 q -5,9 -10,0 q -5,8 -10,0 q -5,9 -10,0 q -5,8 -10,0 Z", "#FF8CC4", 2.6)}
    ${box(334, 188, 38, 40, 6, "#FFF6E8", 3)}${sh("M 334,196 Q 334,188 341,188 H 365 Q 372,188 372,196 V 202 q -4.7,8 -9.5,0 q -4.7,8 -9.5,0 q -4.7,8 -9.5,0 q -4.7,8 -9.5,0 Z", "#FFC2DC", 2.6)}
    ${candle(343, "#7CC6F2", 0)}${candle(353, "#FF5FA2", -0.3)}${candle(363, "#7FDDB9", -0.55)}
    ${confetti}`;
  };

  // ---------- Новогодний вечер ----------
  SC.newyear = (u) => {
    const R = seed(17);
    let snow = "", lights = "", balls = "";
    for (let i = 0; i < 26; i++) snow += `<g class="sc-fall" ${st(8 + R() * 6, -(R() * 14).toFixed(1))}><circle cx="${f1(128 + R() * 140)}" cy="0" r="${f1(1.8 + R() * 1.8)}" fill="#fff"/></g>`;
    [[322, 176], [350, 170], [312, 226], [342, 220], [370, 224], [300, 278], [332, 272], [362, 274], [388, 280], [344, 138]].forEach(([x, y], i) => { lights += `<circle class="sc-tw" ${st(0.9 + (i % 3) * 0.4, -(i * 0.37).toFixed(2))} cx="${x}" cy="${y}" r="11" fill="url(#nl${u})"/><circle cx="${x}" cy="${y}" r="3.6" fill="#FFF3B0" stroke="${OL}" stroke-width="1.6"/>`; });
    [[336, 194, "#FF5FA2"], [362, 196, "#FFD84D"], [324, 248, "#fff"], [356, 246, "#FF5FA2"], [382, 252, "#FFD84D"], [314, 300, "#FFD84D"], [346, 298, "#FF5FA2"], [376, 302, "#fff"]].forEach(([x, y, c]) => { balls += `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="${OL}" stroke-width="2.3"/>${ln(`M ${x - 3.5},${y - 1} q 0.5,-3 3,-3.4`, "#fff", 1.8)}`; });
    const sock = (x, col) => sh(`M ${x},238 H ${x + 18} V 262 Q ${x + 18},268 ${x + 24},270 Q ${x + 31},274 ${x + 27},281 Q ${x + 22},285 ${x + 8},281 Q ${x},278 ${x},268 Z`, col, 2.6) + box(x - 3, 232, 24, 9, 3, "#fff", 2.4);
    return `
    <defs>
      ${grad("ns" + u, [0, "#2C3576"], [1, "#8D7CC8"])}${halo("nl" + u, "#FFE39A")}<clipPath id="nc${u}"><rect x="138" y="80" width="124" height="150"/></clipPath>
      <pattern id="nw${u}" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#E2EEF9"/><path d="M 12,6 V 18 M 6,12 H 18 M 8,8 L 16,16 M 16,8 L 8,16" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="36" cy="36" r="2.4" fill="#fff"/></pattern>
    </defs>
    ${back(`url(#nw${u})`)}
    ${box(138, 80, 124, 150, 0, `url(#ns${u})`)}
    <g clip-path="url(#nc${u})"><circle cx="238" cy="112" r="12" fill="#FFF2C2" stroke="${OL}" stroke-width="2.4"/>${sh("M 130,212 Q 170,188 206,206 Q 240,190 270,204 V 236 H 130 Z", "#EAF3FF", 2.4)}${snow}</g>
    ${ln("M 200,82 V 228 M 140,154 H 260", OL, 8)}${ln("M 200,82 V 228 M 140,154 H 260", "#fff", 4)}
    <rect x="134" y="76" width="132" height="158" rx="3" fill="none" stroke="${OL}" stroke-width="15"/><rect x="134" y="76" width="132" height="158" rx="3" fill="none" stroke="#fff" stroke-width="9"/>
    ${box(120, 233, 160, 11, 4, "#fff", 3)}
    <rect x="-5" y="322" width="410" height="90" fill="#EBC6A2" stroke="${OL}" stroke-width="3"/>
    ${ln("M 0,350 H 400 M 0,380 H 400 M 60,324 V 350 M 170,350 V 380 M 280,324 V 350 M 350,380 V 410 M 110,380 V 410", "#D3A57C", 2.5)}
    ${el(200, 370, 128, 21, "#fff", 3)}${el(200, 370, 104, 13, "none", 0, 'stroke="#F3C6D6" stroke-width="3" stroke-dasharray="7 8"')}
    ${box(8, 228, 114, 96, 0, "#fff", 3)}${box(0, 216, 130, 14, 4, "#fff", 3)}
    ${sh("M 34,324 V 276 Q 34,254 65,254 Q 96,254 96,276 V 324 Z", "#6B3B45", 3)}
    <ellipse class="sc-glow" ${st(1.6, -0.5)} cx="65" cy="300" rx="34" ry="30" fill="url(#nl${u})"/>
    <g class="sc-sway" ${st(0.7, -0.2)}>${sh("M 65,316 C 44,316 40,298 50,287 C 50,294 54,296 57,294 C 54,280 62,272 70,264 C 69,276 78,280 82,288 C 88,300 84,316 65,316 Z", "#FF9A4D", 2.6)}<path d="M 66,314 C 54,314 52,302 61,293 C 62,299 66,299 68,290 C 76,298 79,314 66,314 Z" fill="#FFD84D"/></g>
    ${ln("M 47,317 L 83,309 M 47,309 L 83,317", OL, 9)}${ln("M 47,317 L 83,309 M 47,309 L 83,317", "#B9744E", 4)}${box(-6, 318, 142, 11, 3, "#F4E3E0", 3)}
    ${sock(8, "#FF5F8F")}${sock(96, "#5DBB8A")}
    ${box(24, 196, 9, 20, 2, "#FFC2DC", 2.4)}${box(98, 192, 9, 24, 2, "#FFC2DC", 2.4)}<path class="sc-tw" ${st(0.8, 0)} d="M 28.5,180 Q 35,189 28.5,195 Q 22,189 28.5,180 Z" fill="#FFD84D" stroke="${OL}" stroke-width="1.9"/><path class="sc-tw" ${st(0.9, -0.4)} d="M 102.5,176 Q 109,185 102.5,191 Q 96,185 102.5,176 Z" fill="#FFD84D" stroke="${OL}" stroke-width="1.9"/>
    <circle cx="65" cy="142" r="27" fill="none" stroke="${OL}" stroke-width="19"/><circle cx="65" cy="142" r="27" fill="none" stroke="#5DBB73" stroke-width="13"/><circle cx="65" cy="142" r="27" fill="none" stroke="#3F9A57" stroke-width="3" stroke-dasharray="5 7"/>
    ${[[40, 132], [52, 119], [80, 120], [91, 136], [88, 156]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#FF5F7E" stroke="${OL}" stroke-width="1.8"/>`).join("")}${sh("M 65,169 Q 46,156 43,167 Q 43,180 65,172 Q 87,180 87,167 Q 84,156 65,169 Z M 62,172 L 55,188 M 68,172 L 75,188", "#FF5F8F", 2.6)}
    ${box(334, 306, 20, 22, 0, "#B9744E", 3)}
    ${sh("M 344,214 L 404,312 Q 374,324 344,314 Q 314,324 284,312 Z", "#4DB07A")}${sh("M 344,160 L 394,254 Q 368,266 344,256 Q 320,266 294,254 Z", "#57BC84")}${sh("M 344,102 L 380,196 Q 362,208 344,198 Q 326,208 308,196 Z", "#63C98F")}
    ${balls}${lights}
    <circle class="sc-glow" ${st(2.4, -0.4)} cx="344" cy="98" r="30" fill="url(#nl${u})"/>${star5(344, 98, 16, "#FFD84D", 2.8)}
    ${box(282, 296, 38, 32, 3, "#FF8CC4", 3)}${box(297, 296, 8, 32, 0, "#fff", 2.2)}${sh("M 301,296 Q 287,295 288,286 Q 292,280 301,296 Q 310,280 314,286 Q 315,295 301,296 Z", "#fff", 2.4)}`;
  };

  // ---------- Воздушные шары ----------
  SC.balloons = (u) => {
    // шар: полосатый купол с сердечком, стропы и корзинка
    const hab = (x, y, s, a, b, c, d) => `<g transform="translate(${x},${y}) scale(${s})"><g class="sc-sway" ${st(5, d)}>`
      + ln("M -10,56 L -8,74 M 10,56 L 8,74", OL, 2.4) + box(-11, 73, 22, 16, 4, "#C98B55", 2.8) + ln("M -7,81 H 7", "#8A5A2E", 2)
      + `<path d="M -11,54 C -20,36 -50,18 -50,-14 C -50,-44 -27,-62 0,-62 C 27,-62 50,-44 50,-14 C 50,18 20,36 11,54 Z" fill="${a}"/>`
      + `<path d="M -7,54 C -14,36 -33,18 -33,-14 C -33,-44 -18,-62 0,-62 C 18,-62 33,-44 33,-14 C 33,18 14,36 7,54 Z" fill="${b}"/>`
      + `<path d="M -3,54 C -6,36 -14,18 -14,-14 C -14,-44 -8,-62 0,-62 C 8,-62 14,-44 14,-14 C 14,18 6,36 3,54 Z" fill="${c}"/>`
      + ln("M -7,54 C -14,36 -33,18 -33,-14 C -33,-44 -18,-62 0,-62 C 18,-62 33,-44 33,-14 C 33,18 14,36 7,54 M -3,54 C -6,36 -14,18 -14,-14 C -14,-44 -8,-62 0,-62 C 8,-62 14,-44 14,-14 C 14,18 6,36 3,54", OL, 1.8)
      + sh("M -11,54 C -20,36 -50,18 -50,-14 C -50,-44 -27,-62 0,-62 C 27,-62 50,-44 50,-14 C 50,18 20,36 11,54 Z", "none", f1(Math.min(3.4, 2.6 / s))) + box(-12, 52, 24, 7, 2, a, 2.4)
      + ln("M -41,-22 Q -38,-42 -22,-51", "#fff", 4, 'opacity=".75"') + `</g></g>`;
    let flowers = "";
    [[18, 352, 1.1, "#fff"], [52, 338, 0.9, "#FFC2DC"], [88, 362, 1.2, "#FF8CC4"], [112, 336, 0.8, "#fff"], [130, 386, 1.2, "#fff"], [54, 386, 1.2, "#C9B6F5"], [272, 384, 1.2, "#FFC2DC"], [290, 340, 0.9, "#fff"], [318, 364, 1.2, "#C9B6F5"], [346, 338, 0.9, "#FF8CC4"], [382, 358, 1.1, "#fff"], [350, 390, 1.2, "#FF8CC4"], [156, 344, 0.8, "#C9B6F5"], [246, 348, 0.8, "#FF8CC4"]].forEach(([x, y, s, c]) => { flowers += ln(`M ${x},${y} q 2,8 0,${f1(14 * s)}`, "#5DAF62", 2.6) + daisy(x, y, s, c); });
    const gull = (x, y, s) => ln(`M ${x},${y} q ${6 * s},${-8 * s} ${12 * s},0 q ${6 * s},${-8 * s} ${12 * s},0`, OL, 2.6);
    return `
    <defs>${grad("as" + u, [0, "#9FCFF8"], [0.38, "#D3E8FC"], [0.62, "#FFE3DA"], [0.78, "#FFCFDC"])}${halo("ag" + u, "#FFF4C6")}</defs>
    ${back(`url(#as${u})`)}
    <circle class="sc-glow" ${st(4.4, -1)} cx="200" cy="246" r="120" fill="url(#ag${u})"/>
    ${driftCloud(74, 0.6, 84, -50)}${driftCloud(196, 0.8, 96, -20, "#FFF6FA")}${driftCloud(232, 0.55, 74, -62, "#FFF6FA")}
    ${gull(228, 92, 0.8)}${gull(120, 214, 0.65)}
    ${hab(150, 246, 0.3, "#FFD84D", "#fff", "#FF8CC4", -2)}${hab(262, 176, 0.42, "#7FDDB9", "#fff", "#FFE08A", -3)}
    ${sh("M -10,330 V 288 L 34,262 L 74,284 L 120,254 L 168,286 L 214,264 L 262,288 L 312,256 L 356,282 L 410,258 V 330 Z", "#CDBDF2", 2.6)}
    ${sh("M -10,340 V 304 Q 60,276 136,300 Q 214,274 292,300 Q 352,282 410,298 V 340 Z", "#F9C6D8", 2.6)}
    ${hab(68, 142, 1.12, "#FF8CC4", "#fff", "#FFC2DC", -1)}${hab(336, 128, 0.92, "#B79CF0", "#FFF0C9", "#FFB99A", -3.4)}
    ${sh("M -10,412 V 326 C 90,302 300,302 410,326 V 412 Z", "#A9DFA0")}
    ${ln("M 28,372 l 4,-9 l 4,9 M 168,366 l 4,-9 l 4,9 M 232,372 l 4,-9 l 4,9 M 300,358 l 4,-9 l 4,9 M 100,340 l 3,-7 l 3,7 M 366,384 l 4,-9 l 4,9", "#74BE78", 2.6)}
    ${flowers}`;
  };

  // ---------- Ракушка ----------
  SC.shell = (u) => {
    const R = seed(13), N = 9, pt = (i, k) => { const a = (-76 + (152 * i) / N) * Math.PI / 180; return [200 + 166 * k * Math.sin(a), 336 - 276 * k * Math.cos(a)]; };
    // веер раковины: дольки между соседними точками, рёбра сходятся внизу
    const fan = (k, r) => { let d = ""; for (let i = 0; i <= N; i++) { const [x, y] = pt(i, k); if (!i) d = `M ${f1(x)},${f1(y)}`; else { const [a, b] = pt(i - 1, k); d += ` A ${f1(Math.hypot(x - a, y - b) * r)} ${f1(Math.hypot(x - a, y - b) * r)} 0 0 1 ${f1(x)},${f1(y)}`; } } return d; };
    let ribs = "", bubbles = "";
    for (let i = 1; i < N; i++) { const [x, y] = pt(i, 1); ribs += `M ${f1(200 + (i - N / 2) * 7)},330 Q ${f1(200 + (x - 200) * 0.62)},${f1(336 - (336 - y) * 0.42)} ${f1(x)},${f1(y)} `; }
    for (let i = 0; i < 13; i++) { const r = 3.5 + R() * 6, x = i % 2 ? 16 + R() * 110 : 274 + R() * 112; bubbles += `<g class="sc-up" ${st(6 + R() * 5, -(R() * 10).toFixed(1))}><circle cx="${f1(x)}" cy="318" r="${f1(r)}" fill="#fff" fill-opacity=".45" stroke="${OL}" stroke-width="1.8"/><path d="M ${f1(x - r * 0.5)},${f1(318 - r * 0.15)} q ${f1(r * 0.1)},${f1(-r * 0.4)} ${f1(r * 0.45)},${f1(-r * 0.45)}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>`; }
    const pearl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF7FB" stroke="${OL}" stroke-width="2.8"/><path d="M ${x - r * 0.55},${y + r * 0.45} a ${r * 0.75},${r * 0.75} 0 0 0 ${r * 1.2},${-r * 0.1}" fill="none" stroke="#F3C6DA" stroke-width="2.6" stroke-linecap="round"/><circle cx="${x - r * 0.32}" cy="${y - r * 0.35}" r="${r * 0.2}" fill="#fff" stroke="#F3C6DA" stroke-width="1"/>`;
    const fish = (y, s, a, b, dur, d) => `<g class="sc-fly" ${st(dur, d)}><g transform="translate(0,${y}) scale(${s})">${sh("M -14,0 L -28,-11 Q -24,0 -28,11 Z", b, 2.6)}${sh("M -18,0 Q -4,-17 18,-3 Q 21,0 18,3 Q -4,17 -18,0 Z", a, 2.6)}${ln("M -4,-9 Q 0,0 -4,9", b, 3.4)}<circle cx="9" cy="-3" r="2.3" fill="${OL}"/></g></g>`;
    const coral = "M 30,340 V 250 M 30,312 Q 6,304 8,270 M 30,296 Q 56,288 54,246 M 30,272 Q 14,264 18,236", coral2 = "M 374,340 V 236 M 374,304 Q 398,296 396,258 M 374,286 Q 350,278 352,240 M 374,258 Q 390,250 388,224";
    const weed = (x, h, c, d) => `<g class="sc-sway" ${st(3.8, d)}>${sh(`M ${x - 5},342 q -11,${-h * 0.25} 0,${-h * 0.5} q 9,${-h * 0.25} 2,${-h * 0.5} q 18,${h * 0.24} 9,${h * 0.52} q -9,${h * 0.24} 1,${h * 0.48} Z`, c, 2.6)}</g>`;
    return `
    <defs>${grad("hs" + u, [0, "#D3F8F1"], [0.5, "#8FE2E4"], [1, "#4FC0D2"])}${grad("hf" + u, [0, "#FFB0D2"], [0.6, "#FFD3E4"], [1, "#FFF1F6"])}</defs>
    ${back(`url(#hs${u})`)}
    <g class="sc-tw" ${st(4.2, -1)}><path d="M 40,-10 H 92 L 60,340 H -40 Z M 150,-10 H 176 L 190,340 H 110 Z M 292,-10 H 336 L 420,340 H 330 Z" fill="#fff" opacity=".28"/></g>
    ${fish(92, 0.95, "#FFD84D", "#FF9A4D", 24, -7)}
    ${sh(fan(1, 0.54) + " L 232,356 H 168 Z", `url(#hf${u})`, 3.4)}
    ${ln(fan(0.86, 0.56), "#FF9CC8", 3)}${ln(ribs, "#F489B8", 3)}
    ${fish(206, 0.8, "#FF8CC4", "#fff", 30, -21)}
    ${weed(96, 92, "#5DBB8A", -1)}${weed(312, 78, "#7FDDB9", -2.4)}
    ${ln(coral, OL, 15)}${ln(coral, "#FF7F9F", 9)}${ln(coral2, OL, 15)}${ln(coral2, "#B79CF0", 9)}
    ${sh("M -10,412 V 336 Q 60,322 130,334 Q 210,346 280,332 Q 350,322 410,336 V 412 Z", "#FFE9BE")}
    ${ln("M 60,372 q 14,-6 28,0 M 150,392 q 14,-6 28,0 M 262,364 q 12,-5 24,0 M 250,398 q 14,-6 28,0", "#EBCB92", 3)}
    ${pearl(322, 334, 15)}${pearl(294, 346, 8.5)}${pearl(100, 344, 10)}
    <path transform="translate(128,372) rotate(-14)" d="M 0,-13 L 3.6,-4.8 L 13,-3.6 L 6,2.4 L 8.4,12 L 0,7 L -8.4,12 L -6,2.4 L -13,-3.6 L -3.6,-4.8 Z" fill="#FF9A7A" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>
    ${bubbles}`;
  };

  // ---------- Звёздный сон ----------
  SC.dream = (u) => {
    const R = seed(33);
    let stars = "", hang = "";
    for (let i = 0; i < 24; i++) stars += `<circle class="sc-tw" ${st(1.4 + R() * 2.2, -(R() * 3).toFixed(1))} cx="${f1(R() * 400)}" cy="${f1(16 + R() * 230)}" r="${f1(1.2 + R() * 1.3)}" fill="#fff"/>`;
    // звёзды на ниточках — как мобиль над кроваткой
    [[26, 150, 13, "#FFE08A", -1], [62, 92, 10, "#FFC2DC", -3], [94, 186, 11, "#fff", -2], [132, 70, 9, "#FFE08A", -4], [258, 78, 10, "#FFC2DC", -2.6], [378, 226, 12, "#FFE08A", -1.6]].forEach(([x, y, r, c, d]) => { hang += `<g class="sc-curtain" ${st(5.4, d)}>${ln(`M ${x},-10 V ${y - r}`, "#E9D9FF", 1.8)}${star5(x, y, r, c, 2.6)}</g>`; });
    // облачная гряда из полукруглых шапок
    const bank = (x, y, w, fill) => sh(`M ${x},412 V ${y} ` + w.map(([dx, k]) => `a ${f1(dx * 0.53)},${f1(k * 1.45)} 0 0 1 ${dx},0`).join(" ") + ` V 412 Z`, fill);
    return `
    <defs>${grad("ds" + u, [0, "#3A2C7C"], [0.42, "#7A58B8"], [0.72, "#D791CB"], [0.88, "#FFC3D3"])}${halo("dg" + u, "#FFF0B8")}</defs>
    ${back(`url(#ds${u})`)}${stars}
    ${spark(182, 58, 0.8, 1.8, -0.4)}${spark(226, 128, 0.6, 2.2, -1.2)}${spark(150, 150, 0.6, 1.9, -0.8)}${spark(352, 268, 0.7, 2.1, -1.6)}
    <g class="sc-shoot" ${st(11, -4)}><path d="M 236,96 l 46,-22" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><circle cx="236" cy="96" r="3" fill="#fff"/></g>
    <circle class="sc-glow" ${st(4.6, -1)} cx="306" cy="140" r="92" fill="url(#dg${u})" opacity=".8"/>
    ${hang}
    <g class="sc-sway" ${st(6, -2)}><g transform="translate(318,142) rotate(-8) scale(1.12)">${sh("M 14,-48 A 50 50 0 1 0 38,32.5 A 44 44 0 0 1 14,-48 Z", "#FFE9A0", 3)}
      ${ln("M -39,-4 q 5,5 10,0 M -22,-4 q 5,5 10,0", OL, 2.6)}${ln("M -29,9 q 4,4.5 8,0", OL, 2.4)}<ellipse cx="-40" cy="6" rx="4.6" ry="3" fill="#FFB3A8"/><ellipse cx="-11" cy="6" rx="4.6" ry="3" fill="#FFB3A8"/></g></g>
    ${bank(-16, 300, [[74, 34], [58, 24], [80, 36], [66, 22], [84, 34], [72, 26]], "#D9B4EC")}
    ${bank(-30, 330, [[66, 26], [82, 34], [60, 20], [70, 20], [64, 20], [84, 34], [70, 26]], "#F6CDE6")}
    ${bank(-20, 362, [[78, 28], [64, 20], [90, 14], [92, 14], [62, 20], [80, 30]], "#FFEFF7")}
    ${spark(92, 338, 0.6, 1.6, -0.3, "#FFE08A")}${spark(300, 346, 0.6, 1.8, -1, "#FFE08A")}`;
  };

  // ---------- Новогодний каток (приз «Каникул Клавы») ----------
  SC.nyrink = (u) => {
    const R = seed(41), cols = ["#FFD84D", "#FF7BB0", "#8FE3FF", "#fff"];
    let stars = "", snow = "", lamps = "", wins = "";
    for (let i = 0; i < 20; i++) stars += `<circle class="sc-tw" ${st(1.4 + R() * 2, -(R() * 3).toFixed(1))} cx="${f1(R() * 400)}" cy="${f1(14 + R() * 130)}" r="${f1(1 + R() * 1.3)}" fill="#fff"/>`;
    for (let i = 0; i < 24; i++) snow += `<g class="sc-fall" ${st(9 + R() * 8, -(R() * 16).toFixed(1))}><circle cx="${f1(R() * 400)}" cy="0" r="${f1(1.7 + R() * 2.2)}" fill="#fff"/></g>`;
    // домики под снегом: крыша, снежная шапка и тёплые окна
    const house = (x, w, h, wall, roof) => sh(`M ${x},268 V ${268 - h} L ${x + w / 2},${268 - h - w * 0.42} L ${x + w},${268 - h} V 268 Z`, wall, 2.6)
      + sh(`M ${x - 7},${268 - h + 5} L ${x + w / 2},${268 - h - w * 0.46} L ${x + w + 7},${268 - h + 5} L ${x + w + 3},${268 - h - 5} L ${x + w / 2},${268 - h - w * 0.62} L ${x - 3},${268 - h - 5} Z`, roof, 2.6);
    const win = (x, y, d) => `${box(x, y, 13, 15, 3, "#6C5A94", 2.2)}<g class="sc-win" ${st(7 + d, -d * 2)}>${box(x, y, 13, 15, 3, "#FFE08A", 2.2)}</g>${ln(`M ${x + 6.5},${y} v 15 M ${x},${y + 7.5} h 13`, OL, 1.4)}`;
    [[20, 214, 0], [44, 214, 1.4], [20, 238, 2.1], [44, 238, 0.7], [92, 232, 1], [250, 232, 2.4], [346, 212, 0.4], [370, 212, 1.8], [346, 238, 1.2], [370, 238, 0.2]].forEach(([x, y, d]) => { wins += win(x, y, d); });
    // ёлка на площади — справа, за Клавой видно всю
    const tx = 304, tier = (y, w, h, c) => sh(`M ${tx},${y} L ${tx + w},${y + h} Q ${tx + w * 0.5},${y + h + 8} ${tx},${y + h - 1} Q ${tx - w * 0.5},${y + h + 8} ${tx - w},${y + h} Z`, c, 2.8);
    [[tx - 14, 168, 0], [tx + 12, 178, 1], [tx - 22, 204, 2], [tx + 4, 196, 3], [tx + 26, 214, 0], [tx - 34, 242, 1], [tx - 8, 236, 2], [tx + 18, 246, 3], [tx + 40, 250, 1]].forEach(([x, y, c], i) => { lamps += `<circle class="sc-tw" ${st(0.9 + (i % 3) * 0.4, -(i * 0.37).toFixed(2))} cx="${x}" cy="${y}" r="10" fill="url(#kl${u})"/><circle cx="${x}" cy="${y}" r="4.2" fill="${cols[c]}" stroke="${OL}" stroke-width="1.7"/>`; });
    // снеговик слева у бортика
    const man = `${ln("M 50,300 L 28,286 M 28,286 l -7,2 M 28,286 l -3,-7", OL, 3)}<circle cx="68" cy="318" r="21" fill="#fff" stroke="${OL}" stroke-width="2.8"/><circle cx="68" cy="289" r="15" fill="#fff" stroke="${OL}" stroke-width="2.8"/>${ln("M 84,302 L 104,290", OL, 3)}${sh("M 55,299 Q 68,307 81,299 L 82,306 Q 68,314 54,306 Z M 76,305 L 84,322 L 74,323 L 70,307 Z", "#FF5F8F", 2.4)}${sh("M 53,278 Q 54,262 68,261 Q 82,262 83,278 Q 68,272 53,278 Z", "#FF5F8F", 2.4)}<circle cx="68" cy="258" r="5" fill="#fff" stroke="${OL}" stroke-width="2.2"/><circle cx="62" cy="286" r="2" fill="${OL}"/><circle cx="74" cy="286" r="2" fill="${OL}"/>${sh("M 68,289 L 80,292 L 68,294 Z", "#FF9A4D", 1.6)}<circle cx="68" cy="314" r="2" fill="${OL}"/><circle cx="68" cy="323" r="2" fill="${OL}"/>`;
    return `
    <defs>${grad("ks" + u, [0, "#26306E"], [0.45, "#5B55A8"], [0.72, "#B686C9"], [1, "#FFC2D6"])}${grad("ki" + u, [0, "#E9F6FF"], [0.5, "#C4E4FA"], [1, "#9CCBEE"])}${halo("kl" + u, "#FFE39A")}${halo("km" + u, "#FFF6CF")}<clipPath id="kc${u}"><rect x="-10" y="300" width="420" height="112"/></clipPath></defs>
    ${back(`url(#ks${u})`)}${stars}
    <circle class="sc-glow" ${st(4.2, -1)} cx="86" cy="104" r="54" fill="url(#km${u})"/><circle cx="86" cy="104" r="21" fill="#FFF3C9" stroke="${OL}" stroke-width="2.8"/>${ln("M 78,98 q 4,-4 8,-1 M 90,112 q 5,1 7,-3", "#F2D890", 2.6)}
    ${sh("M -10,272 V 214 Q 60,176 132,212 Q 206,170 286,208 Q 352,182 410,206 V 272 Z", "#A79BDC", 2.4)}
    ${house(8, 62, 66, "#F79FC2", "#fff")}${house(76, 46, 46, "#8FD3F0", "#fff")}${house(236, 42, 46, "#FFD08A", "#fff")}${house(334, 62, 66, "#C6A6EE", "#fff")}${wins}
    ${tier(196, 56, 68, "#3F9E6C")}${tier(158, 44, 58, "#4DB37B")}${tier(124, 31, 50, "#5CC48A")}
    ${ln(`M ${tx - 23},180 q 12,9 24,2 q 12,6 22,-1 M ${tx - 35},222 q 16,11 32,3 q 18,9 38,-1`, "#fff", 4)}
    ${lamps}<circle class="sc-glow" ${st(2.4, -0.4)} cx="${tx}" cy="120" r="28" fill="url(#kl${u})"/>${star5(tx, 120, 15, "#FFD84D", 2.8)}
    ${garland(-6, 150, 200, 134, 20, 9, cols)}${garland(200, 134, 406, 150, 20, 9, cols)}
    ${sh("M -10,306 V 268 Q 60,256 130,266 Q 206,256 276,266 Q 346,256 410,268 V 306 Z", "#F4F9FF", 2.8)}
    <rect x="-10" y="300" width="420" height="112" fill="url(#ki${u})" stroke="${OL}" stroke-width="3"/>
    <g clip-path="url(#kc${u})"><path d="M ${tx},408 L ${tx - 44},312 H ${tx + 44} Z" fill="#5CC48A" opacity=".2"/>
      ${ln("M 20,372 Q 120,330 220,366 Q 300,392 392,344 M 40,398 Q 160,352 250,392 M 150,326 Q 236,344 352,320 M 300,402 Q 340,372 404,376", "#fff", 3, 'opacity=".9"')}${ln("M 8,344 l 22,-8 M 366,398 l 20,-7 M 236,330 l 16,-4", "#fff", 5, 'opacity=".7"')}</g>
    ${sh("M -10,312 V 292 Q 0,284 14,290 Q 28,282 44,290 Q 62,282 80,290 Q 98,284 112,292 Q 128,286 140,294 V 312 Q 60,304 -10,312 Z M 410,312 V 290 Q 392,282 376,290 Q 358,282 342,290 Q 326,284 312,294 V 312 Q 360,304 410,312 Z", "#fff", 2.8)}
    ${man}
    ${box(318, 292, 42, 34, 4, "#FF8CC4", 2.8)}${box(334, 292, 9, 34, 0, "#fff", 2)}${sh("M 338,292 Q 323,291 324,281 Q 329,274 338,292 Q 347,274 352,281 Q 353,291 338,292 Z", "#fff", 2.3)}${box(356, 302, 30, 26, 4, "#8FE3FF", 2.8)}${box(367, 302, 7, 26, 0, "#FF5F8F", 2)}
    ${snow}`;
  };

  // ---------- Отпуск Клавы: Мальдивы (trip.js, январь 2027). trmv1…3 — места на открытках, trmv — фон за собранный город ----------
  const palm = (x, y, s, fl, col, trunk) => {   // пальма: ствол от (x, y) вверх, наклон — в сторону кроны
    const c = col || ["#3CB371", "#46C17C", "#2F9E63"], L = (d, k) => `<path d="${d}" fill="${c[k]}" stroke="${OL}" stroke-width="${f1(3 / s)}" stroke-linejoin="round"/>`;
    return `<g transform="translate(${x},${y}) scale(${fl ? -s : s},${s})">${ln("M 0,0 Q 6,-80 44,-152", OL, 19)}${ln("M 0,0 Q 6,-80 44,-152", trunk || "#B9844E", 12.5)}${ln("M -4,-26 l 11,3 M -1,-54 l 12,4 M 7,-82 l 12,5 M 17,-108 l 12,6 M 29,-131 l 11,6", OL, 2.4)}
      <g class="sc-sway" ${st(4.2, -1)}>${L("M 44,-152 Q 100,-176 134,-128 Q 88,-150 44,-152 Z", 2)}${L("M 44,-152 Q -10,-184 -52,-140 Q -4,-156 44,-152 Z", 2)}${L("M 44,-152 Q 92,-212 146,-186 Q 92,-182 44,-152 Z", 0)}${L("M 44,-152 Q 0,-214 -56,-196 Q 0,-186 44,-152 Z", 0)}${L("M 44,-152 Q 36,-216 74,-240 Q 62,-196 44,-152 Z", 1)}${L("M 44,-152 Q 84,-132 92,-88 Q 66,-124 44,-152 Z", 1)}${L("M 44,-152 Q 4,-132 -12,-84 Q 16,-124 44,-152 Z", 1)}
      <circle cx="36" cy="-140" r="8.5" fill="#8A5A2E" stroke="${OL}" stroke-width="${f1(2.6 / s)}"/><circle cx="53" cy="-137" r="8.5" fill="#9C6A38" stroke="${OL}" stroke-width="${f1(2.6 / s)}"/></g></g>`;
  };
  const shellS = (x, y, s, r, col) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})">${sh("M 0,8 L -11,-3 Q -11,-11 -5,-10 Q -4,-15 0,-13 Q 4,-15 5,-10 Q 11,-11 11,-3 Z", col, 2.4)}${ln("M 0,7 L -5,-8 M 0,7 V -11 M 0,7 L 5,-8", OL, 1.3)}</g>`;
  const fishS = (x, y, s, fl, a, b) => `<g transform="translate(${x},${y}) scale(${fl ? -s : s},${s})">${sh("M -13,0 L -25,-9 Q -22,0 -25,9 Z", b, 2.4)}${el(0, 0, 15, 9.5, a, 2.4)}<path d="M 1,-9 Q 6,0 1,9 L -4,9 Q 1,0 -4,-9 Z" fill="${b}"/><circle cx="8" cy="-2.5" r="2.2" fill="${OL}"/></g>`;
  SC.trmv1 = (u) => {
    const R = seed(12); let sp = "", gr = "";
    for (let i = 0; i < 6; i++) sp += spark(60 + R() * 280, 208 + R() * 42, 0.4 + R() * 0.3, 1.1 + R() * 1.4, -(R() * 2).toFixed(1));
    for (let i = 0; i < 26; i++) gr += `<circle cx="${f1(R() * 400)}" cy="${f1(292 + R() * 112)}" r="${f1(0.9 + R() * 1.1)}" fill="#E3BF85"/>`;
    const ray = Array.from({ length: 12 }, (_, i) => `<path d="M 0,-37 L 3.6,-49 L -3.6,-49 Z" transform="rotate(${i * 30})" fill="#FFE38A"/>`).join("");
    return `
    <defs>${grad("va" + u, [0, "#63CDF4"], [0.6, "#B9ECFB"], [1, "#EAFBFF"])}${grad("vb" + u, [0, "#27B4D4"], [0.55, "#46D2DE"], [1, "#A6F1EA"])}${grad("vc" + u, [0, "#FFF6DD"], [1, "#FBDCA4"])}${halo("vd" + u, "#FFF0A8")}</defs>
    ${back(`url(#va${u})`)}<circle class="sc-glow" ${st(4, -1)} cx="250" cy="70" r="74" fill="url(#vd${u})"/><g transform="translate(250,70)">${ray}<circle r="28" fill="#FFD84D" stroke="${OL}" stroke-width="3"/></g>
    ${driftCloud(52, 0.62, 84, -30, "#fff")}${driftCloud(112, 0.46, 96, -70, "#fff")}<g transform="translate(330,118)">${cloud(0, 0, 0.7, "#fff")}</g>
    <rect x="-10" y="188" width="420" height="92" fill="url(#vb${u})" stroke="${OL}" stroke-width="2.6"/>
    ${sh("M 296,192 q 24,-15 52,-2 q 18,-9 36,2 Z", "#8FD6A4", 2.2)}
    <g class="sc-sway" ${st(5, -2)}>${sh("M 142,196 h 34 l -6,9 h -22 Z", "#FF8CC4", 2.4)}${sh("M 157,194 V 158 L 180,190 Z", "#fff", 2.4)}${sh("M 153,194 V 168 L 138,190 Z", "#FFE08A", 2.4)}</g>
    ${wave(214, 4, "#fff", 2.6, 4, 0.65)}${wave(236, 5, "#fff", 3, 3.2, 0.75)}${sp}
    ${sh("M -10,276 Q 60,256 140,270 Q 230,286 300,268 Q 360,256 410,270 V 292 H -10 Z", "#fff", 0)}${sh("M -10,284 Q 60,264 140,278 Q 230,294 300,276 Q 360,264 410,278 V 412 H -10 Z", `url(#vc${u})`, 3)}
    ${gr}${ln("M 128,318 q 20,-7 40,0 q 20,7 40,0 M 236,382 q 18,-6 36,0 q 18,6 36,0 M 20,374 q 16,-6 32,0", "#E9C88E", 3)}
    ${palm(74, 338, 1.06, false)}
    <g transform="translate(6,4)">${ln("M 318,346 L 300,196", OL, 9)}${ln("M 318,346 L 300,196", "#fff", 4.6)}${sh("M 226,216 Q 238,150 296,138 Q 356,136 384,190 Q 362,184 346,196 Q 326,186 306,202 Q 286,196 268,212 Q 246,204 226,216 Z", "#FF6FA8", 3)}${sh("M 268,212 Q 268,164 296,138 Q 300,166 306,202 Q 286,196 268,212 Z M 346,196 Q 332,158 296,138 Q 356,136 384,190 Q 362,184 346,196 Z", "#fff", 2.6)}<circle cx="296" cy="137" r="5" fill="#FFD84D" stroke="${OL}" stroke-width="2.4"/></g>
    ${sh("M 262,344 L 352,330 L 386,300 L 396,308 L 364,346 L 274,360 Z", "#6FD8E6", 2.8)}${ln("M 280,357 l 3,22 M 352,346 l 6,20", OL, 5)}${ln("M 300,338 l 8,14 M 326,334 l 8,14", "#fff", 4)}
    <g transform="translate(236,360)">${el(0, 0, 15, 14, "#8A5A2E", 2.8)}${el(0, -7, 11, 4.6, "#FFF6E3", 2.2)}${ln("M 4,-8 L 15,-30", OL, 5.6)}${ln("M 4,-8 L 15,-30", "#FF6FA8", 2.6)}${sh("M -18,-14 Q -10,-30 2,-22 L -6,-9 Z", "#FFD84D", 2.2)}</g>
    <g transform="translate(118,372)">${ln("M -15,3 l -9,8 M -11,8 l -7,9 M 15,3 l 9,8 M 11,8 l 7,9", OL, 3)}${el(0, 0, 18, 12, "#FF7C5C", 2.8)}${sh("M -16,-7 q -14,-4 -11,-17 q 6,2 6,7 q 5,-5 9,-3 q 0,10 -4,13 Z M 16,-7 q 14,-4 11,-17 q -6,2 -6,7 q -5,-5 -9,-3 q 0,10 4,13 Z", "#FF7C5C", 2.6)}${ln("M -5,-11 v -8 M 5,-11 v -8", OL, 2.4)}<circle cx="-5" cy="-21" r="4.2" fill="#fff" stroke="${OL}" stroke-width="2"/><circle cx="5" cy="-21" r="4.2" fill="#fff" stroke="${OL}" stroke-width="2"/><circle cx="-4.4" cy="-20.6" r="1.7" fill="${OL}"/><circle cx="4.4" cy="-20.6" r="1.7" fill="${OL}"/>${ln("M -5,3 q 5,4 10,0", OL, 2.2)}</g>
    ${shellS(196, 390, 1, -14, "#FFC2DC")}${shellS(332, 388, 0.8, 18, "#FFF1CF")}${star5(60, 384, 13, "#FF9F6E", 2.6)}`;
  };
  SC.trmv2 = (u) => {
    const R = seed(27); let net = "", sp = "";
    for (let i = 0; i < 16; i++) { const x = R() * 400, y = 214 + R() * 128, w = 16 + R() * 22; net += `M ${f1(x)},${f1(y)} q ${f1(w / 2)},${f1(-4 - R() * 4)} ${f1(w)},0 q ${f1(w / 2)},${f1(4 + R() * 3)} ${f1(w)},0 `; }
    for (let i = 0; i < 6; i++) sp += spark(40 + R() * 320, 206 + R() * 110, 0.42 + R() * 0.3, 1 + R() * 1.5, -(R() * 2).toFixed(1));
    const isle = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">${sh("M -46,0 Q -30,-9 0,-10 Q 32,-9 48,0 Z", "#FFEBC0", 3)}${sh("M -34,-6 Q -26,-24 -8,-18 Q 4,-32 20,-18 Q 34,-22 36,-6 Z", "#58BE79", 3)}</g>`;
    return `
    <defs>${grad("la" + u, [0, "#58C6F2"], [0.55, "#BCEBFB"], [1, "#FFEBD8"])}${grad("lb" + u, [0, "#1FA3CC"], [0.3, "#35C6DA"], [0.75, "#6FE4DF"], [1, "#B5F5E6"])}${grad("lc" + u, [0, "#A8683C"], [1, "#7C4726"])}</defs>
    ${back(`url(#la${u})`)}${driftCloud(60, 0.66, 88, -24, "#fff")}${driftCloud(108, 0.5, 100, -66, "#fff")}<g transform="translate(96,86)">${cloud(0, 0, 0.8, "#fff")}</g>
    ${ln("M 146,62 q 8,-9 15,0 q 7,-9 15,0 M 108,128 q 6,-7 11,0 q 5,-7 11,0", OL, 2.8)}
    <rect x="-10" y="182" width="420" height="230" fill="url(#lb${u})" stroke="${OL}" stroke-width="2.6"/>${isle(84, 184, 0.8)}${isle(346, 184, 0.56)}
    <path d="${net}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>${wave(206, 3, "#fff", 2.4, 4.4, 0.55)}
    <ellipse cx="206" cy="304" rx="172" ry="13" fill="#0E7F9E" opacity=".3"/>
    <g class="sc-sway" ${st(5.4, -1)}>${ln("M 262,252 V 62", OL, 9)}${ln("M 262,252 V 62", "#C98B55", 5)}
      ${sh("M 268,66 Q 352,132 350,232 Q 306,218 268,230 Z", "#FFF9EC", 3)}${sh("M 268,112 Q 306,142 326,158 Q 340,178 344,196 Q 304,176 268,178 Z", "#FF8CC4", 0)}${ln("M 268,112 Q 300,134 326,158 M 268,178 Q 304,176 344,196", OL, 2)}${sh("M 256,82 Q 208,150 190,226 Q 226,216 256,226 Z", "#FFE08A", 3)}${sh("M 262,60 l 24,-9 l -24,-9 Z", "#FF6F91", 2.4)}
      ${sh("M 40,212 Q 32,186 54,170 Q 58,178 52,190 Q 56,222 88,242 H 350 Q 366,240 376,226 Q 380,268 340,296 Q 210,314 96,292 Q 52,272 40,212 Z", `url(#lc${u})`, 3.2)}${sh("M 60,232 Q 72,250 96,254 H 344 Q 360,252 372,240 Q 370,250 362,262 Q 210,274 78,262 Q 66,250 60,232 Z", "#FFD9A0", 2.4)}${ln("M 100,282 Q 210,298 338,284", "#5E331A", 3)}
      ${[118, 158, 306, 340].map((x) => el(x, 270, 6.5, 5.4, "#8FE3EE", 2.2)).join("")}</g>
    ${wave(306, 5, "#fff", 3, 3, 0.8)}${sp}
    ${fishS(70, 334, 1, false, "#FFB03B", "#fff")}${fishS(112, 318, 0.66, false, "#FF7BB0", "#FFE08A")}${fishS(336, 332, 0.9, true, "#8E7BEA", "#FFD84D")}
    ${sh("M -10,352 H 410 V 412 H -10 Z", "#D9A066", 3)}${ln("M 34,353 V 412 M 92,353 V 412 M 150,353 V 412 M 208,353 V 412 M 266,353 V 412 M 324,353 V 412 M 382,353 V 412", OL, 2.4)}${ln("M 50,376 h 22 M 110,390 h 18 M 226,374 h 20 M 342,386 h 22 M 168,398 h 16", "#B97F45", 2.6)}
    ${box(52, 318, 13, 46, 5, "#A8683C", 2.8)}${box(334, 318, 13, 46, 5, "#A8683C", 2.8)}${ln("M 59,332 Q 34,350 -8,338 M 341,332 Q 372,350 408,336", OL, 7)}${ln("M 59,332 Q 34,350 -8,338 M 341,332 Q 372,350 408,336", "#FFF1CF", 3.4)}`;
  };
  SC.trmv3 = (u) => {
    const R = seed(63); let stars = "", glow = "", dots = "", foot = "";
    for (let i = 0; i < 34; i++) stars += `<circle class="sc-tw" ${st(1.3 + R() * 2.2, -(R() * 3).toFixed(1))} cx="${f1(R() * 400)}" cy="${f1(6 + R() * 150)}" r="${f1(0.9 + R() * 1.5)}" fill="${i % 5 ? "#fff" : "#FFE9A8"}"/>`;
    for (let i = 0; i < 40; i++) glow += `<circle class="sc-tw" ${st(0.9 + R() * 1.7, -(R() * 2).toFixed(1))} cx="${f1(R() * 400)}" cy="${f1(206 + R() * 90)}" r="${f1(1.2 + R() * 2)}" fill="${i % 3 ? "#8CFBFF" : "#fff"}"/>`;
    for (let i = 0; i < 30; i++) dots += `<circle class="sc-tw" ${st(1.2 + R() * 1.8, -(R() * 2).toFixed(1))} cx="${f1(R() * 400)}" cy="${f1(316 + R() * 92)}" r="${f1(1 + R() * 1.8)}" fill="#7DF3FF"/>`;
    [[118, 396, -16], [138, 378, 12], [116, 360, -14], [136, 342, 12], [118, 326, -12]].forEach(([x, y, a]) => { foot += `<g transform="translate(${x},${y}) rotate(${a}) scale(.8)"><ellipse rx="6" ry="9.5" fill="#6FF0FF" opacity=".85"/><circle cx="-4.4" cy="-13" r="2" fill="#B8FBFF"/><circle cx="0" cy="-14.4" r="2.2" fill="#B8FBFF"/><circle cx="4.6" cy="-13" r="2" fill="#B8FBFF"/></g>`; });
    const lit = (y, a, w, d) => `<g opacity=".5">${wave(y, a, "#1FD9F2", w * 3.4, d, 0.55)}</g>${wave(y, a, "#9DFBFF", w, d, 0.95)}`, dark = ["#1E3F66", "#24507A", "#183355"];
    return `
    <defs>${grad("na" + u, [0, "#131A4A"], [0.5, "#33307F"], [0.82, "#6C4BA6"], [1, "#A565B4"])}${grad("nb" + u, [0, "#1B2C6E"], [0.5, "#1C5B9A"], [1, "#25A6C6"])}${grad("nc" + u, [0, "#5A5AA0"], [1, "#34316F"])}${halo("nd" + u, "#FFF3C4")}${halo("ne" + u, "#59F0FF")}<radialGradient id="nf${u}"><stop offset="0" stop-color="#C9B6FF" stop-opacity=".5"/><stop offset="1" stop-color="#C9B6FF" stop-opacity="0"/></radialGradient></defs>
    ${back(`url(#na${u})`)}<g transform="rotate(-28 200 80)"><ellipse cx="200" cy="80" rx="250" ry="44" fill="url(#nf${u})"/><ellipse cx="220" cy="78" rx="170" ry="18" fill="url(#nf${u})"/></g>${stars}
    <circle class="sc-glow" ${st(4.6, -1)} cx="292" cy="70" r="66" fill="url(#nd${u})"/>${sh("M 302,42 A 30,30 0 1 0 318,86 A 24,24 0 0 1 302,42 Z", "#FFF1BF", 3)}
    <g class="sc-tw" ${st(3.4, -1.2)}>${ln("M 118,44 L 164,64", "#fff", 2.6, 'opacity=".9"')}${star5(168, 66, 7, "#FFF3C4", 1.6)}</g>
    <rect x="-10" y="186" width="420" height="132" fill="url(#nb${u})" stroke="${OL}" stroke-width="2.6"/>${sh("M 286,190 q 22,-13 48,-2 q 18,-8 40,2 Z", "#2A2C66", 2.2)}
    <ellipse class="sc-glow" ${st(3.6, -0.6)} cx="150" cy="286" rx="210" ry="40" fill="url(#ne${u})" opacity=".75"/>
    ${lit(222, 4, 2.4, 5)}${lit(246, 5, 3, 4)}${lit(272, 6, 3.6, 3.2)}${glow}
    ${sh("M -10,302 Q 66,284 150,298 Q 240,312 306,294 Q 364,284 410,298 V 412 H -10 Z", `url(#nc${u})`, 3)}<path d="M -10,302 Q 66,284 150,298 Q 240,312 306,294 Q 364,284 410,298" fill="none" stroke="#8CFBFF" stroke-width="8" opacity=".5"/><path d="M -10,302 Q 66,284 150,298 Q 240,312 306,294 Q 364,284 410,298" fill="none" stroke="#E2FEFF" stroke-width="3.4"/>${dots}${foot}
    ${palm(62, 356, 1.1, false, dark, "#3A2F5C")}${palm(352, 350, 0.92, true, dark, "#3A2F5C")}
    ${garland(104, 176, 312, 196, 22, 9, ["#FFD84D", "#FF9CC8", "#FFE9A8", "#8FE3FF"])}
    <g transform="translate(300,372)">${sh("M -20,8 L 20,-4 L 23,3 L -17,15 Z M -20,-4 L 20,8 L 17,15 L -23,3 Z", "#8A5A3A", 2.6)}<g class="sc-tw" ${st(0.8, 0)}>${sh("M 0,-38 Q 17,-20 13,-4 Q 9,6 0,6 Q -10,6 -13,-4 Q -15,-14 -7,-20 Q -5,-12 -1,-14 Q -4,-26 0,-38 Z", "#FF9A3D", 2.6)}${sh("M 1,-18 Q 9,-8 6,-1 Q 3,4 0,4 Q -6,3 -6,-3 Q -4,-8 1,-18 Z", "#FFE27A", 0)}</g></g>
    ${shellS(196, 390, 0.9, -12, "#CDB9F5")}${star5(248, 398, 10, "#B49CF0", 2.4)}`;
  };
  SC.trmv = (u) => {
    const R = seed(88); let sp = "", refl = "";
    for (let i = 0; i < 7; i++) sp += spark(30 + R() * 250, 216 + R() * 84, 0.42 + R() * 0.3, 1.1 + R() * 1.4, -(R() * 2).toFixed(1), "#FFF3D0");
    for (let i = 0; i < 9; i++) refl += `<rect x="${f1(112 - 34 + i * 2.6 + R() * 8)}" y="${206 + i * 11}" width="${f1(68 - i * 5.2)}" height="4.6" rx="2.3" fill="#FFE9A8" opacity="${f1(0.95 - i * 0.07)}"/>`;
    const hut = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})">${ln("M -34,2 V 34 M -12,2 V 36 M 12,2 V 36 M 34,2 V 34", OL, 6)}${box(-46, -4, 92, 9, 2, "#B97F45", 3)}${box(-34, -40, 68, 36, 2, "#F2CFA2", 3)}${box(-8, -30, 16, 26, 2, "#FFE08A", 2.6)}${box(-28, -28, 14, 13, 3, "#FFE08A", 2.6)}${box(14, -28, 14, 13, 3, "#FFE08A", 2.6)}${sh("M -48,-34 L 0,-78 L 48,-34 Z", "#C98B55", 3)}${ln("M -30,-40 L 0,-66 L 30,-40", "#A56E3B", 3)}</g>`;
    return `
    <defs>${grad("wa" + u, [0, "#6E5BC4"], [0.3, "#C46BB8"], [0.6, "#FF8E9B"], [0.85, "#FFC08A"], [1, "#FFE0A6"])}${grad("wb" + u, [0, "#FFB18C"], [0.22, "#E58AA8"], [0.6, "#7C78C6"], [1, "#3E6DB4"])}${halo("wc" + u, "#FFF0B4")}${halo("wd" + u, "#FFD36B")}${grad("we" + u, [0, "#D9A066"], [1, "#B97842"])}</defs>
    ${back(`url(#wa${u})`)}${Array.from({ length: 12 }, () => `<circle class="sc-tw" ${st(1.6 + R() * 2, -(R() * 3).toFixed(1))} cx="${f1(R() * 400)}" cy="${f1(8 + R() * 70)}" r="${f1(0.9 + R() * 1.1)}" fill="#fff"/>`).join("")}
    <circle class="sc-glow" ${st(4.4, -1)} cx="122" cy="196" r="104" fill="url(#wc${u})"/><circle cx="122" cy="196" r="34" fill="#FFE27A" stroke="${OL}" stroke-width="3"/>
    ${driftCloud(76, 0.66, 96, -22, "#FFD3DE")}${driftCloud(120, 0.5, 110, -70, "#FFC2D0")}<g transform="translate(92,104)">${cloud(0, 0, 0.78, "#FFD9E0")}</g>
    <rect x="-10" y="200" width="420" height="150" fill="url(#wb${u})" stroke="${OL}" stroke-width="2.6"/>${refl}
    ${hut(26, 206, 0.5)}${hut(66, 210, 0.6)}${ln("M -10,216 H 96", OL, 5)}
    ${wave(232, 4, "#FFE6D8", 2.6, 4.2, 0.6)}${wave(262, 5, "#FFD9DA", 3, 3.4, 0.6)}${wave(296, 6, "#E3E6FF", 3.2, 2.8, 0.6)}${sp}
    <ellipse class="sc-glow" ${st(3.4, -0.7)} cx="318" cy="198" rx="104" ry="70" fill="url(#wd${u})" opacity=".55"/>
    <g>${ln("M 238,262 V 344 M 282,262 V 348 M 330,262 V 348 M 376,262 V 344", OL, 11)}${ln("M 238,262 V 344 M 282,262 V 348 M 330,262 V 348 M 376,262 V 344", "#9C6233", 5.6)}
      ${box(218, 250, 194, 16, 3, "#C98B55", 3)}${box(244, 168, 176, 84, 2, "#F7D9AE", 3)}${ln("M 244,190 H 410 M 244,212 H 410 M 244,234 H 410", "#E3B983", 2.4)}
      ${box(296, 186, 44, 66, 3, "#FFE9A8", 3)}${ln("M 318,186 V 252", OL, 2.4)}${sh("M 292,184 Q 300,214 294,252 H 306 Q 312,214 304,184 Z M 344,184 Q 336,214 342,252 H 330 Q 324,214 332,184 Z", "#FF9CC8", 2.4)}
      ${box(256, 194, 28, 28, 4, "#FFE08A", 3)}${ln("M 270,194 v 28 M 256,208 h 28", OL, 2)}${box(356, 194, 28, 28, 4, "#FFE08A", 3)}${ln("M 370,194 v 28 M 356,208 h 28", OL, 2)}
      ${sh("M 220,176 L 318,86 L 424,176 Q 372,164 320,166 Q 268,164 220,176 Z", "#C98B55", 3.2)}${ln("M 246,160 L 318,100 L 396,160 M 272,160 L 318,122 L 366,160 M 298,160 L 318,143 L 340,160", "#A56E3B", 3)}${ln("M 318,86 V 74", OL, 4)}${star5(318, 68, 8, "#FFD84D", 2.2)}
      ${ln("M 224,252 V 226 M 240,252 V 226", OL, 5)}${ln("M 220,228 H 244", OL, 5)}</g>
    ${garland(120, 118, 252, 158, 16, 7, ["#FFD84D", "#FF9CC8", "#fff", "#8FE3FF"])}
    ${sh("M -10,344 H 410 V 412 H -10 Z", `url(#we${u})`, 3)}${ln("M -10,366 H 410 M -10,389 H 410", OL, 2.4)}${ln("M 70,345 V 366 M 190,345 V 366 M 316,345 V 366 M 128,367 V 389 M 262,367 V 389 M 44,390 V 412 M 206,390 V 412 M 350,390 V 412", OL, 2.2)}
    ${[62, 338].map((x, i) => `${ln(`M ${x},346 V 300`, OL, 12)}${ln(`M ${x},346 V 300`, "#9C6233", 6.4)}<ellipse class="sc-glow" ${st(2.6, -i)} cx="${x}" cy="286" rx="34" ry="32" fill="url(#wd${u})"/>${box(x - 11, 272, 22, 28, 5, "#FFE9A8", 2.8)}${ln(`M ${x - 13},271 H ${x + 13} M ${x - 11},301 H ${x + 11}`, OL, 4.4)}<path class="sc-tw" ${st(0.9, -i * 0.4)} d="M ${x},277 q 7,8 3,15 q -3,3 -6,0 q -4,-7 3,-15 Z" fill="#FF9A3D"/>`).join("")}
    <g transform="translate(96,352)">${sh("M -14,-2 H 14 L 10,24 H -10 Z", "#8FE3EE", 2.8)}${leaf(-3, -2, -46, 26, 9, "#46C17C", "#2F9E63")}${leaf(3, -2, 46, 26, 9, "#46C17C", "#2F9E63")}${leaf(0, -4, 4, 30, 9, "#58BE79", "#2F9E63")}${daisy(-13, -20, 1.5, "#FF6F91")}${daisy(11, -25, 1.6, "#FF9CC8")}</g>`;
  };

  let n = 0;   // свой номер у каждой картинки: id градиентов не путаются, когда фонов на экране несколько
  function svg(id, o) {
    const f = SC[id] || SC.room;
    n++;
    return `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"${o && o.still ? ' class="still"' : ""}>${f("_" + id + n)}</svg>`;
  }

  window.KlavaScenes = { LIST, svg };
})();

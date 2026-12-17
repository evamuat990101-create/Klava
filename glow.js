// «✨ Сияние»: одежда, аксессуары и причёски с картинок автора (y001…y177) — данные, рисование на Клаве и магазин.
//   KlavaGlow     — данные и рисование (им пользуются klava.js и items.js);
//   KlavaGlowShop — вкладка магазина (game.js: drawPanel, act, drawKlava).
// Вещь-картинка — один лист assets/glowN/<id>.webp, на нём части. Каждая часть ложится на свой слой Клавы (klava.js):
//   back (крылья — за волосами) · legs (чулки — сразу после кожи) · shoes · bottom · low (до рук) · up (после рук: лиф, рукава) ·
//   bag · hand (в свободной руке) · neck · ears · eyes · hacc (после чёлки) · head (последней) · front (чёлка причёски) · bk (со спины).
// Часть [sx, sy, sw, sh, x, y, w, h]: кусок листа (в пикселях) → прямоугольник в единицах рисунка Клавы (одни и те же в бюсте и в полный рост).
// anchor:"head" — головные уборы и украшения для волос: сдвигаются и растут по макушке причёски (KlavaArt.headDome).
// Образ целиком (раздел look) надевается на место dress и снимает covers: верх, низ, верхнюю одежду, а если они есть на картинке — обувь,
// чулки и сумку. Причёски — в pick.bHair (id = номер вещи), куплено — "bHair:<id>" в ownedBeauty.
// Номера вещей не меняются никогда: по ним вещи лежат в сохранениях. Блок данных пишет генератор картинок
// (черновой — tools/glow_placeholder.py; настоящий — конвейер художника) — руками не править.
// Новую сборку картинок класть в новые папки (assets/glow1b/… — как причёски в assets/hp3/): рамки частей привязаны к листам,
// и у игрока со старым glow.js из кэша останутся его старые листы, а не новые с другой раскладкой.
(() => {
  "use strict";
  /*DATA-BEGIN*/
  // создано tools/final.py (конвейер художника: glow_photo, атласы — tools/atlas.py) — картинки с рисунков автора; не править руками
  const ATLAS = {"1":{"f":"assets/glow1/th.webp","cols":10,"rows":9},"2":{"f":"assets/glow2/th.webp","cols":10,"rows":6},"3":{"f":"assets/glow3/th.webp","cols":10,"rows":4}};
  const DATA = [
    {"id":"y001","key":"g1_look_black_rebel","tier":1,"sec":"look","slot":"dress","name":"Чёрная бунтарка","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","bag"],"img":{"f":"assets/glow1c/y001.webp","W":765,"H":2170,"parts":{"shoes":[0,1803,286,367,205,2398,357,459],"low":[250,0,406,681,167,924,451,757],"up":[0,712,570,672,76,877,633,747],"bag":[0,0,247,709,524,861,309,886],"bk":[0,1387,381,413,75,876,635,689],"bku":[384,1387,381,413,75,876,635,689]}},"th":0},
    {"id":"y002","key":"g1_look_white_puff","tier":1,"sec":"look","slot":"dress","name":"Белое платье-зефир","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow1c/y002.webp","W":710,"H":1484,"parts":{"shoes":[385,851,306,340,198,2465,382,425],"low":[0,0,710,848,-5,874,789,942],"up":[0,1270,509,214,98,874,566,238],"bk":[0,851,382,416,77,870,637,694]}},"th":1},
    {"id":"y003","key":"g1_look_black_street","tier":1,"sec":"look","slot":"dress","name":"Чёрный стритстайл","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow1c/y003.webp","W":894,"H":3165,"parts":{"low":[0,0,483,1971,140,705,537,2190],"up":[0,1974,665,672,23,828,739,747],"bk":[0,2649,448,516,23,705,746,860],"bku":[451,2649,443,443,23,826,739,739]}},"th":2},
    {"id":"y004","key":"g1_look_pink_cardigan","tier":1,"sec":"look","slot":"dress","name":"Розовая милашка","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glowh/y004.webp","t":"assets/glowh/y004t.webp","W":3115,"H":818,"parts":{"low":[0,0,470,818,139.6,845.4,504.9,878.7],"bk":[474,0,459,710,146.0,840.1,493.1,762.7],"up":[937,0,672,676,31.1,847.6,721.9,726.2],"bku":[1613,0,672,672,31.1,851.9,721.9,721.9],"shoes":[2289,0,348,573,205.1,2209.7,373.8,615.5],"bkf":[2289,577,470,210,139.6,1498.6,504.9,225.6],"shoesbk":[2763,0,348,573,205.1,2209.7,373.8,615.5]}},"th":3},
    {"id":"y005","key":"g1_look_gothic_gown","tier":1,"sec":"look","slot":"dress","name":"Готическая королева","cur":"glitter","price":30,"covers":["top","bottom","coat"],"img":{"f":"assets/glow1c/y005.webp","W":850,"H":3803,"parts":{"low":[0,0,850,1681,-70,987,944,1868],"up":[0,1684,741,1216,-37,819,823,1351],"bk":[0,3355,453,448,28,818,755,747],"bku":[0,2903,453,449,27,818,755,748]}},"th":4},
    {"id":"y006","key":"g1_look_plaid_hoodie","tier":1,"sec":"look","slot":"dress","name":"Худи и клетка","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","bag"],"img":{"f":"assets/glow1c/y006.webp","W":764,"H":2580,"parts":{"shoes":[464,1630,300,447,209,2317,375,559],"low":[0,0,369,870,160,714,410,967],"up":[0,873,692,754,23,835,769,838],"bag":[464,2143,269,221,505,1618,336,276],"bk":[0,1630,461,510,23,714,768,850],"bku":[0,2143,461,437,23,836,768,729]}},"th":5},
    {"id":"y007","key":"g1_look_sport_cap","tier":1,"sec":"look","slot":"dress","name":"Спортивный шик","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","head"],"img":{"f":"assets/glow1c/y007.webp","W":700,"H":3737,"parts":{"low":[0,0,504,1864,115,814,560,2071],"up":[0,1867,700,665,-8,814,778,739],"head":[0,3435,594,302,115.0,-83.0,594.0,302.0],"bk":[0,2535,467,451,-8,813,778,751],"bku":[0,2989,467,443,-8,814,778,738]}},"th":6},
    {"id":"y008","key":"g1_look_black_doll","tier":1,"sec":"look","slot":"dress","name":"Чёрная куколка","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","bag"],"img":{"f":"assets/glow1c/y008.webp","W":841,"H":2111,"parts":{"shoes":[475,695,299,531,202,2213,374,664],"low":[0,0,456,692,170,925,507,769],"up":[0,695,472,684,104,779,524,760],"bag":[652,1382,189,352,499,836,236,440],"hand":[0,1857,178,254,18,1539,222,317],"bk":[0,1382,330,472,103,779,550,786],"bku":[333,1382,316,456,103,779,526,760]}},"th":7},
    {"id":"y009","key":"g1_look_cozy_maxi","tier":1,"sec":"look","slot":"dress","name":"Уютная элегантность","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow1c/y009.webp","W":871,"H":3367,"parts":{"shoes":[0,3077,271,290,222,2520,339,362],"low":[0,0,539,1751,132,709,599,1946],"up":[0,1754,651,803,61,800,723,892],"hand":[274,3077,179,186,33,1609,224,233],"bk":[0,2560,434,514,61,709,723,856],"bku":[437,2560,434,459,61,799,723,765]}},"th":8},
    {"id":"y010","key":"g1_look_pink_tracksuit","tier":1,"sec":"look","slot":"dress","name":"Розовый костюм","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","bag"],"img":{"f":"assets/glow1c/y010.webp","W":769,"H":3340,"parts":{"low":[0,0,556,1942,83,717,618,2158],"up":[0,1945,576,645,72,870,640,717],"bag":[0,3104,203,236,455,1327,254,295],"hand":[206,3104,114,155,51,1589,142,194],"bk":[0,2593,383,508,72,717,639,847],"bku":[386,2593,383,402,72,894,639,670]}},"th":9},
    {"id":"y011","key":"g1_look_showcase","tier":1,"sec":"look","slot":"dress","name":"Белый свитер и плиссе","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs","bag"],"img":{"f":"assets/glow1c/y011.webp","W":755,"H":2080,"parts":{"legs":[276,1760,275,217,225,2236,344,271],"shoes":[0,1760,273,320,222,2481,341,400],"low":[0,0,420,716,171,897,467,796],"up":[0,719,569,632,76,901,632,702],"bag":[554,1760,111,183,177,1136,139,229],"bk":[0,1354,376,403,76,894,627,671],"bku":[379,1354,376,398,76,901,627,664]}},"th":10},
    {"id":"y012","key":"g1_top_offshoulder_black","tier":1,"sec":"top","slot":"top","name":"Чёрный топ без плеч","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y012.webp","W":755,"H":1182,"parts":{"low":[0,970,306,212,222,907,340,235],"up":[0,0,564,578,81,896,627,642],"bk":[0,581,376,386,76,895,627,643],"bku":[379,581,376,386,76,895,627,643]}},"th":11},
    {"id":"y013","key":"g1_top_blouse_ribbon","tier":1,"sec":"top","slot":"top","name":"Блузка с бантиком","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y013.webp","W":743,"H":1398,"parts":{"low":[0,1045,305,353,222,842,339,392],"up":[0,0,554,612,86,873,615,680],"bk":[0,615,370,427,82,841,616,712],"bku":[373,615,370,409,82,872,616,681]}},"th":12},
    {"id":"y014","key":"g1_top_corset_cami","tier":1,"sec":"top","slot":"top","name":"Чёрный корсет-топ","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y014.webp","W":514,"H":486,"parts":{"low":[0,0,305,486,222,847,339,540],"bk":[308,0,206,324,217,847,344,540]}},"th":13},
    {"id":"y015","key":"g1_top_cardigan_pink","tier":1,"sec":"top","slot":"top","name":"Розовый кардиган","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y015.webp","W":749,"H":1384,"parts":{"low":[0,1085,305,299,222,835,339,332],"up":[0,0,560,640,81,869,622,711],"bk":[0,643,373,439,81,835,622,731],"bku":[376,643,373,418,81,870,622,696]}},"th":14},
    {"id":"y016","key":"g1_top_hoodie_grey","tier":1,"sec":"top","slot":"top","name":"Серое худи","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y016.webp","W":878,"H":1131,"parts":{"low":[573,0,305,518,222,730,339,576],"up":[0,0,570,628,80,867,633,698],"bk":[0,631,380,500,79,730,633,834],"bku":[383,631,380,416,79,871,633,693]}},"th":15},
    {"id":"y017","key":"g1_top_sweater_stripe","tier":1,"sec":"top","slot":"top","name":"Свитер в полоску","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y017.webp","W":870,"H":1057,"parts":{"low":[560,0,310,484,222,840,344,538],"up":[0,0,557,621,83,871,619,690],"bk":[0,624,372,433,82,840,620,721],"bku":[375,624,371,410,83,871,619,684]}},"th":16},
    {"id":"y018","key":"g1_top_shirt_tie","tier":1,"sec":"top","slot":"top","name":"Рубашка с галстуком","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y018.webp","W":862,"H":1080,"parts":{"low":[557,0,305,488,222,811,339,542],"up":[0,0,554,626,84,867,616,695],"bk":[0,629,370,451,83,810,616,751],"bku":[373,629,370,415,83,870,616,691]}},"th":17},
    {"id":"y019","key":"g1_top_set_shorts","tier":1,"sec":"top","slot":"top","name":"Топ и шортики","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y019.webp","W":898,"H":1177,"parts":{"low":[0,0,341,734,203,832,379,816],"up":[344,0,554,630,84,871,615,700],"bk":[0,737,368,440,86,832,613,733],"bku":[371,737,370,416,83,871,616,694]}},"th":18},
    {"id":"y020","key":"g1_outer_biker_black","tier":1,"sec":"coat","slot":"coat","name":"Чёрная косуха","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y020.webp","W":721,"H":1480,"parts":{"low":[0,617,326,458,211,852,362,509],"up":[0,0,588,614,52,897,653,682],"bk":[329,617,392,429,52,851,653,715],"bku":[0,1078,392,402,52,896,653,670]}},"th":19},
    {"id":"y021","key":"g1_outer_fur_coat","tier":1,"sec":"coat","slot":"coat","name":"Белая шубка","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y021.webp","W":762,"H":1688,"parts":{"low":[0,659,398,610,159,775,442,678],"up":[0,0,541,656,90,867,601,729],"bk":[401,659,361,475,88,774,602,792],"bku":[0,1272,361,416,88,872,602,694]}},"th":20},
    {"id":"y022","key":"g1_outer_parka_grey","tier":1,"sec":"coat","slot":"coat","name":"Серое пальто-худи","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y022.webp","W":757,"H":1871,"parts":{"low":[0,0,440,753,139,760,489,837],"up":[0,756,568,628,77,867,631,698],"bk":[0,1387,375,484,77,760,625,806],"bku":[378,1387,379,416,77,871,631,694]}},"th":21},
    {"id":"y023","key":"g1_outer_puffer_black","tier":1,"sec":"coat","slot":"coat","name":"Чёрный пуховик","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y023.webp","W":727,"H":1927,"parts":{"low":[0,0,437,782,158,745,486,869],"up":[0,785,545,646,93,871,606,718],"bk":[0,1434,362,493,92,744,603,821],"bku":[365,1434,362,416,92,871,603,694]}},"th":22},
    {"id":"y024","key":"g1_bot_skirt_black","tier":1,"sec":"bottom","slot":"bottom","name":"Чёрная юбка-плиссе","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow1c/y024.webp","W":815,"H":463,"parts":{"bottom":[0,0,531,463,98,1285,590,514],"bk":[534,0,281,167,160,1285,469,279]}},"th":23},
    {"id":"y025","key":"g1_bot_skirt_white","tier":1,"sec":"bottom","slot":"bottom","name":"Белая юбка-плиссе","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow1c/y025.webp","W":831,"H":464,"parts":{"bottom":[0,0,541,464,93,1287,601,515],"bk":[544,0,287,167,155,1286,479,278]}},"th":24},
    {"id":"y026","key":"g1_bot_skirt_plaid","tier":1,"sec":"bottom","slot":"bottom","name":"Юбка в клетку","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow1c/y026.webp","W":828,"H":463,"parts":{"bottom":[0,0,539,463,93,1288,599,514],"bk":[542,0,286,166,157,1287,476,277]}},"th":25},
    {"id":"y027","key":"g1_bot_shorts_denim","tier":1,"sec":"bottom","slot":"bottom","name":"Джинсовые шорты","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow1c/y027.webp","W":714,"H":416,"parts":{"bottom":[0,0,446,416,145,1296,495,462],"bk":[449,0,265,161,172,1296,442,268]}},"th":26},
    {"id":"y028","key":"g1_bot_jeans_wide","tier":1,"sec":"bottom","slot":"bottom","name":"Широкие джинсы","cur":"likes","price":2500,"under":1,"img":{"f":"assets/glow1c/y028.webp","W":738,"H":1435,"parts":{"bottom":[0,0,484,1435,117,1274,538,1594],"bk":[487,0,251,175,182,1274,418,291]}},"th":27},
    {"id":"y029","key":"g1_bot_pants_chain","tier":1,"sec":"bottom","slot":"bottom","name":"Чёрные брюки с цепью","cur":"likes","price":2500,"under":1,"img":{"f":"assets/glow1c/y029.webp","W":714,"H":1399,"parts":{"bottom":[0,0,483,1399,119,1256,537,1554],"bk":[486,0,228,185,201,1256,380,309]}},"th":28},
    {"id":"y030","key":"g1_bot_shorts_chain","tier":1,"sec":"bottom","slot":"bottom","name":"Чёрные шорты с цепью","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow1c/y030.webp","W":742,"H":539,"parts":{"bottom":[0,0,459,539,137,1286,510,599],"bk":[462,0,280,167,159,1285,466,279]}},"th":29},
    {"id":"y031","key":"g1_socks_thigh_black","tier":1,"sec":"legs","slot":"legs","name":"Чёрные чулки","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y031.webp","W":274,"H":867,"parts":{"legs":[0,0,274,867,221,1786,342,1084]},"foot":"#342931"},"th":30},
    {"id":"y032","key":"g1_socks_lace_black","tier":1,"sec":"legs","slot":"legs","name":"Чулки с кружевом","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y032.webp","W":282,"H":926,"parts":{"legs":[0,0,282,926,216,1713,352,1157]},"foot":"#3A2E34"},"th":31},
    {"id":"y033","key":"g1_socks_warmers_grey","tier":1,"sec":"legs","slot":"legs","name":"Серые гетры","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y033.webp","W":267,"H":605,"parts":{"legs":[0,0,267,605,225,1961,334,756]}},"th":32},
    {"id":"y034","key":"g1_socks_thigh_bow_white","tier":1,"sec":"legs","slot":"legs","name":"Белые чулки с бантом","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y034.webp","W":282,"H":927,"parts":{"legs":[0,0,282,927,216,1705,353,1159]},"foot":"#E7D1D8"},"th":33},
    {"id":"y035","key":"g1_socks_knee_white","tier":1,"sec":"legs","slot":"legs","name":"Белые гольфы","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y035.webp","W":258,"H":611,"parts":{"legs":[0,0,258,611,231,1953,322,764]}},"th":34},
    {"id":"y036","key":"g1_socks_pattern_grey","tier":1,"sec":"legs","slot":"legs","name":"Чулки с узором","cur":"likes","price":2500,"img":{"f":"assets/glow1c/y036.webp","W":282,"H":925,"parts":{"legs":[0,0,282,925,216,1714,352,1156]},"foot":"#20181C"},"th":35},
    {"id":"y037","key":"g1_shoes_sneakers_white","tier":1,"sec":"shoes","slot":"shoes","name":"Белые кроссовки","cur":"likes","price":2500,"img":{"f":"assets/glow1/y037.webp","W":329,"H":192,"parts":{"shoes":[0,0,329,192,186.1,2628.2,411.2,240.0]}},"th":36},
    {"id":"y038","key":"g1_shoes_platform_bw","tier":1,"sec":"shoes","slot":"shoes","name":"Кеды на платформе","cur":"likes","price":2500,"img":{"f":"assets/glow1/y038.webp","W":378,"H":221,"parts":{"shoes":[0,0,378,221,155.7,2592.8,472.5,276.2]}},"th":37},
    {"id":"y039","key":"g1_shoes_platform_black","tier":1,"sec":"shoes","slot":"shoes","name":"Чёрные кеды-платформы","cur":"likes","price":2500,"img":{"f":"assets/glow1/y039.webp","W":418,"H":200,"parts":{"shoes":[0,0,418,200,131.0,2621.4,522.5,250.0]}},"th":38},
    {"id":"y040","key":"g1_shoes_heels_pink","tier":1,"sec":"shoes","slot":"shoes","name":"Розовые туфли-платформы","cur":"likes","price":2500,"img":{"f":"assets/glow1/y040.webp","W":348,"H":246,"parts":{"shoes":[0,0,348,246,174.7,2563.1,435.0,307.5]}},"th":39},
    {"id":"y041","key":"g1_shoes_boots_lace","tier":1,"sec":"shoes","slot":"shoes","name":"Чёрные ботинки","cur":"likes","price":2500,"img":{"f":"assets/glow1/y041.webp","W":357,"H":355,"parts":{"shoes":[0,0,357,355,169.0,2426.2,446.2,443.8]}},"th":40},
    {"id":"y042","key":"g1_shoes_boots_platform","tier":1,"sec":"shoes","slot":"shoes","name":"Ботинки на платформе","cur":"likes","price":2500,"img":{"f":"assets/glow1/y042.webp","W":424,"H":374,"parts":{"shoes":[0,0,424,374,126.9,2404.7,530.0,467.5]}},"th":41},
    {"id":"y043","key":"g1_bag_shoulder_black","tier":1,"sec":"bag","slot":"bag","name":"Чёрная сумка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y043.webp","W":231,"H":327,"parts":{"bag":[0,0,231,327,568.7,1609.0,231.0,327.0]}},"th":42},
    {"id":"y044","key":"g1_bag_shoulder_white","tier":1,"sec":"bag","slot":"bag","name":"Белая сумка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y044.webp","W":216,"H":312,"parts":{"bag":[0,0,216,312,548.0,1609.0,216.0,312.0]}},"th":43},
    {"id":"y045","key":"g1_bag_bow_pink","tier":1,"sec":"bag","slot":"bag","name":"Сумка с бантом","cur":"likes","price":1500,"img":{"f":"assets/glow1/y045.webp","W":216,"H":314,"parts":{"bag":[0,0,216,314,566.2,1613.7,216.0,314.0]}},"th":44},
    {"id":"y046","key":"g1_bag_cat_black","tier":1,"sec":"bag","slot":"bag","name":"Сумка-кошечка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y046.webp","W":201,"H":316,"parts":{"bag":[0,0,201,316,556.9,1594.1,201.0,316.0]}},"th":45},
    {"id":"y047","key":"g1_bag_saddle_black","tier":1,"sec":"bag","slot":"bag","name":"Чёрная мини-сумка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y047.webp","W":210,"H":205,"parts":{"bag":[0,0,210,205,552.7,1644.3,210.0,205.0]}},"th":46},
    {"id":"y048","key":"g1_bag_bunny","tier":1,"sec":"bag","slot":"bag","name":"Сумка-зайка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y048.webp","W":216,"H":276,"parts":{"bag":[0,0,216,276,551.8,1497.0,216.0,276.0]}},"th":47},
    {"id":"y049","key":"g1_bag_heart_pink","tier":1,"sec":"bag","slot":"bag","name":"Сумка-сердце","cur":"likes","price":1500,"img":{"f":"assets/glow1/y049.webp","W":228,"H":279,"parts":{"bag":[0,0,228,279,540.4,1599.1,228.0,279.0]}},"th":48},
    {"id":"y050","key":"g1_bag_bow_white","tier":1,"sec":"bag","slot":"bag","name":"Белый бант для сумки","cur":"likes","price":1500,"img":{"f":"assets/glow1/y050.webp","W":121,"H":172,"parts":{"bag":[0,0,121,172,593.2,1481.2,121.0,172.0]}},"th":49},
    {"id":"y051","key":"g1_head_headphones_white","tier":1,"sec":"head","slot":"head","name":"Белые наушники","cur":"likes","price":1500,"img":{"f":"assets/glow1/y051.webp","W":750,"H":1136,"parts":{"head":[0,0,750,567,7.7,-2.3,750.0,567.0],"bk":[0,569,750,567,26.3,-2.3,750.0,567.0]},"anchor":"head"},"th":50},
    {"id":"y052","key":"g1_head_beret_black","tier":1,"sec":"head","slot":"head","name":"Чёрный берет","cur":"likes","price":1500,"hides":1,"img":{"f":"assets/glow1/y052.webp","W":661,"H":842,"parts":{"head":[0,0,661,420,77.1,-115.3,661.0,420.0],"bk":[0,422,661,420,45.9,-115.3,661.0,420.0]},"anchor":"head"},"th":51},
    {"id":"y053","key":"g1_head_earmuffs_fur","tier":1,"sec":"head","slot":"head","name":"Меховые наушники","cur":"likes","price":1500,"img":{"f":"assets/glow1/y053.webp","W":721,"H":1222,"parts":{"head":[0,0,721,610,28.3,-33.3,721.0,610.0],"bk":[0,612,721,610,34.7,-33.3,721.0,610.0]},"anchor":"head"},"th":52},
    {"id":"y054","key":"g1_head_cap_black","tier":1,"sec":"head","slot":"head","name":"Чёрная кепка","cur":"likes","price":1500,"hides":1,"img":{"f":"assets/glow1/y054.webp","W":886,"H":674,"parts":{"head":[0,0,886,336,-110.0,-52.0,886.0,336.0],"bk":[0,338,886,336,8.0,-52.0,886.0,336.0]},"anchor":"head"},"th":53},
    {"id":"y055","key":"g1_head_cat_headphones","tier":1,"sec":"head","slot":"head","name":"Наушники с ушками","cur":"likes","price":1500,"img":{"f":"assets/glow1/y055.webp","W":717,"H":1136,"parts":{"head":[0,0,717,567,33.7,0.7,717.0,567.0],"bk":[0,569,717,567,33.3,0.7,717.0,567.0]},"anchor":"head"},"th":54},
    {"id":"y056","key":"g1_head_fur_wrap","tier":1,"sec":"head","slot":"head","name":"Меховая повязка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y056.webp","W":723,"H":1152,"parts":{"head":[0,0,723,575,36.9,8.8,723.0,575.0],"bk":[0,577,723,575,24.1,8.8,723.0,575.0]},"anchor":"head"},"th":55},
    {"id":"y057","key":"g1_head_fur_hat","tier":1,"sec":"head","slot":"head","name":"Пушистая шапка","cur":"likes","price":1500,"hides":1,"img":{"f":"assets/glow1/y057.webp","W":741,"H":984,"parts":{"head":[0,0,741,491,20.0,-106.0,741.0,491.0],"bk":[0,493,741,491,23.0,-106.0,741.0,491.0]},"anchor":"head"},"th":56},
    {"id":"y058","key":"g1_head_earmuffs_bows","tier":1,"sec":"head","slot":"head","name":"Наушники с бантиками","cur":"likes","price":1500,"img":{"f":"assets/glow1/y058.webp","W":687,"H":1174,"parts":{"head":[0,0,687,586,49.3,-8.3,687.0,586.0],"bk":[0,588,687,586,47.7,-8.3,687.0,586.0]},"anchor":"head"},"th":57},
    {"id":"y059","key":"g1_hacc_bow_black","tier":1,"sec":"hacc","slot":"hacc","name":"Чёрный бант","cur":"likes","price":1500,"img":{"f":"assets/glow1/y059.webp","W":252,"H":582,"parts":{"hacc":[0,0,252,290,482.0,13.3,252.0,290.0],"bk":[0,292,252,290,50.0,13.3,252.0,290.0]},"anchor":"head"},"th":58},
    {"id":"y060","key":"g1_hacc_bow_ribbon","tier":1,"sec":"hacc","slot":"hacc","name":"Бант-ленточка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y060.webp","W":217,"H":542,"parts":{"hacc":[0,0,217,270,495.6,57.8,217.0,270.0],"bk":[0,272,217,270,71.4,57.8,217.0,270.0]},"anchor":"head"},"th":59},
    {"id":"y061","key":"g1_hacc_star_pin","tier":1,"sec":"hacc","slot":"hacc","name":"Заколка-звезда","cur":"likes","price":1500,"img":{"f":"assets/glow1/y061.webp","W":149,"H":274,"parts":{"hacc":[0,0,149,136,504.7,89.7,149.0,136.0],"bk":[0,138,149,136,130.3,89.7,149.0,136.0]},"anchor":"head"},"th":60},
    {"id":"y062","key":"g1_hacc_sparkle_clip","tier":1,"sec":"hacc","slot":"hacc","name":"Заколка-искорка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y062.webp","W":127,"H":246,"parts":{"hacc":[0,0,127,122,544.0,106.7,127.0,122.0],"bk":[0,124,127,122,113.0,106.7,127.0,122.0]},"anchor":"head"},"th":61},
    {"id":"y063","key":"g1_hacc_star_pink","tier":1,"sec":"hacc","slot":"hacc","name":"Розовая звёздочка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y063.webp","W":142,"H":276,"parts":{"hacc":[0,0,142,137,527.2,81.4,142.0,137.0],"bk":[0,139,142,137,114.8,81.4,142.0,137.0]},"anchor":"head"},"th":62},
    {"id":"y064","key":"g1_hacc_pins_cross","tier":1,"sec":"hacc","slot":"hacc","name":"Заколки крестиком","cur":"likes","price":1500,"img":{"f":"assets/glow1/y064.webp","W":161,"H":314,"parts":{"hacc":[0,0,161,156,517.3,106.7,161.0,156.0],"bk":[0,158,161,156,105.7,106.7,161.0,156.0]},"anchor":"head"},"th":63},
    {"id":"y065","key":"g1_hacc_sticks_pompom","tier":1,"sec":"hacc","slot":"hacc","name":"Шпильки с помпонами","cur":"likes","price":1500,"img":{"f":"assets/glow1/y065.webp","W":105,"H":490,"parts":{"hacc":[0,0,105,244,560.0,44.5,105.0,244.0],"bk":[0,246,105,244,119.0,44.5,105.0,244.0]},"anchor":"head"},"th":64},
    {"id":"y066","key":"g1_hacc_bow_pink_mini","tier":1,"sec":"hacc","slot":"hacc","name":"Розовый бантик","cur":"likes","price":1500,"img":{"f":"assets/glow1/y066.webp","W":130,"H":208,"parts":{"hacc":[0,0,130,103,553.1,54.2,130.0,103.0],"bk":[0,105,130,103,100.9,54.2,130.0,103.0]},"anchor":"head"},"th":65},
    {"id":"y067","key":"g1_hacc_bow_white","tier":1,"sec":"hacc","slot":"hacc","name":"Белый бант","cur":"likes","price":1500,"img":{"f":"assets/glow1/y067.webp","W":237,"H":380,"parts":{"hacc":[0,0,237,189,483.9,15.9,237.0,189.0],"bk":[0,191,237,189,63.1,15.9,237.0,189.0]},"anchor":"head"},"th":66},
    {"id":"y068","key":"g1_jewel_necklace_chain","tier":1,"sec":"jewel","slot":"neck","name":"Цепочка с кулоном","cur":"likes","price":1500,"img":{"f":"assets/glow1/y068.webp","W":144,"H":89,"parts":{"neck":[0,0,144,89,320.0,802.4,144.0,89.0]}},"th":67},
    {"id":"y069","key":"g1_jewel_earrings_drop","tier":1,"sec":"jewel","slot":"ears","name":"Тёмные серьги-капли","cur":"likes","price":1500,"img":{"f":"assets/glow1/y069.webp","W":883,"H":192,"parts":{"ears":[0,0,883,192,98.3,506.4,588.7,128.0]}},"th":68},
    {"id":"y070","key":"g1_glasses_heart","tier":1,"sec":"eyes","slot":"eyes","name":"Очки-сердечки","cur":"likes","price":1500,"img":{"f":"assets/glow1/y070.webp","W":548,"H":257,"parts":{"eyes":[0,0,548,257,210.5,374.1,365.3,171.3]}},"th":69},
    {"id":"y071","key":"g1_glasses_sun","tier":1,"sec":"eyes","slot":"eyes","name":"Тёмные очки","cur":"likes","price":1500,"img":{"f":"assets/glow1/y071.webp","W":688,"H":236,"parts":{"eyes":[0,0,688,236,161.2,383.5,458.7,157.3]}},"th":70},
    {"id":"y072","key":"g1_glasses_round","tier":1,"sec":"eyes","slot":"eyes","name":"Круглые очки","cur":"likes","price":1500,"img":{"f":"assets/glow1/y072.webp","W":722,"H":284,"parts":{"eyes":[0,0,722,284,159.2,381.2,481.3,189.3]}},"th":71},
    {"id":"y073","key":"g1_held_round_charm","tier":1,"sec":"hand","slot":"hand","name":"Круглый брелок","cur":"likes","price":1500,"img":{"f":"assets/glow1/y073.webp","W":137,"H":115,"parts":{"hand":[0,0,137,115,-6.8,1567.7,137.0,115.0]}},"th":72},
    {"id":"y074","key":"g1_held_paw","tier":1,"sec":"hand","slot":"hand","name":"Кошачья лапка","cur":"likes","price":1500,"img":{"f":"assets/glow1/y074.webp","W":146,"H":116,"parts":{"hand":[0,0,146,116,-14.9,1566.2,146.0,116.0]}},"th":73},
    {"id":"y075","key":"g1_held_plush_kitten","tier":1,"sec":"hand","slot":"hand","name":"Белый котик-плюш","cur":"likes","price":1500,"img":{"f":"assets/glow1/y075.webp","W":198,"H":251,"parts":{"hand":[0,0,198,251,-6.6,1463.2,198.0,251.0]}},"th":74},
    {"id":"y076","key":"g1_held_phone","tier":1,"sec":"hand","slot":"hand","name":"Телефон-сердечко","cur":"likes","price":1500,"img":{"f":"assets/glow1/y076.webp","W":109,"H":174,"parts":{"hand":[0,0,109,174,69.7,1604.6,109.0,174.0]}},"th":75},
    {"id":"y077","key":"g1_held_plush_cat_black","tier":1,"sec":"hand","slot":"hand","name":"Чёрный котик","cur":"likes","price":1500,"img":{"f":"assets/glow1/y077.webp","W":220,"H":241,"parts":{"hand":[0,0,220,241,-17.7,1519.9,220.0,241.0]}},"th":76},
    {"id":"y078","key":"g1_hair_bow_pigtails","tier":1,"sec":"hair","slot":"hair","name":"Хвостики с бантом","cur":"likes","price":2500,"hair":"y078","dome":{"top":120,"halfW":250},"img":{"f":"assets/glowh/y078.webp","t":"assets/glowh/y078t.webp","W":2110,"H":1245,"parts":{"back":[0,0,674,372,68.6,193.6,631.9,348.8],"front":[678,0,715,1245,44.0,-73.6,670.3,1167.2],"bk":[1397,0,709,1243,69.4,-73.6,664.7,1165.3]}},"th":77},
    {"id":"y079","key":"g1_hair_buns_braids","tier":1,"sec":"hair","slot":"hair","name":"Пучки с косичками","cur":"likes","price":2500,"hair":"y079","dome":{"top":114,"halfW":250},"img":{"f":"assets/glowh/y079.webp","t":"assets/glowh/y079t.webp","W":2172,"H":887,"parts":{"back":[0,0,631,372,95.8,193.6,591.6,348.8],"front":[635,0,764,887,33.4,46.0,716.2,831.6],"bk":[1403,0,765,887,34.3,46.0,717.2,831.6]}},"th":78},
    {"id":"y080","key":"g1_hair_braids_bangs","tier":1,"sec":"hair","slot":"hair","name":"Две косы с чёлкой","cur":"likes","price":2500,"hair":"y080","dome":{"top":153,"halfW":232},"img":{"f":"assets/glowh/y080.webp","t":"assets/glowh/y080t.webp","W":1934,"H":969,"parts":{"back":[0,0,636,364,93.2,193.6,596.2,341.2],"front":[640,0,649,969,86.1,151.4,608.4,908.4],"bk":[1293,0,637,966,92.3,155.0,597.2,905.6]}},"th":79},
    {"id":"y081","key":"g1_hair_low_tails_wavy","tier":1,"sec":"hair","slot":"hair","name":"Волнистые хвостики","cur":"likes","price":2500,"hair":"y081","dome":{"top":144,"halfW":235},"img":{"f":"assets/glowh/y081.webp","t":"assets/glowh/y081t.webp","W":2346,"H":1386,"parts":{"back":[0,0,630,373,96.7,193.6,590.6,349.7],"front":[634,0,854,1386,-8.8,142.7,800.6,1299.4],"bk":[1492,0,850,1382,-5.3,146.2,796.9,1295.6]}},"th":80},
    {"id":"y082","key":"g1_hair_low_tails_bangs","tier":1,"sec":"hair","slot":"hair","name":"Хвостики с чёлкой","cur":"likes","price":2500,"hair":"y082","dome":{"top":174,"halfW":214},"img":{"f":"assets/glowh/y082.webp","t":"assets/glowh/y082t.webp","W":2324,"H":1262,"parts":{"back":[0,0,619,369,98.4,193.6,580.3,345.9],"front":[623,0,852,1262,-14.1,172.5,798.8,1183.1],"bk":[1479,0,841,1262,1.8,171.7,788.4,1183.1]}},"th":81},
    {"id":"y083","key":"g1_hair_long_wavy","tier":1,"sec":"hair","slot":"hair","name":"Длинные локоны","cur":"likes","price":2500,"hair":"y083","dome":{"top":108,"halfW":273},"img":{"f":"assets/glowh/y083.webp","t":"assets/glowh/y083t.webp","W":2536,"H":1469,"parts":{"back":[0,0,875,1405,-20.2,193.6,820.3,1317.2],"front":[879,0,782,1145,22.9,105.7,733.1,1073.4],"bk":[1665,0,867,1469,-12.3,105.7,812.8,1377.2]}},"th":82},
    {"id":"y084","key":"g2_look_pink_lolita","tier":2,"sec":"look","slot":"dress","name":"Розовая лолита","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow2c/y084.webp","W":673,"H":1470,"parts":{"legs":[415,860,258,337,231,2309,323,421],"shoes":[0,1248,287,222,213,2584,359,278],"low":[0,0,649,857,3,924,721,952],"bk":[0,860,412,385,32,924,686,641]}},"th":0},
    {"id":"y085","key":"g2_look_cardigan_ruffle","tier":2,"sec":"look","slot":"dress","name":"Кардиган и рюши","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow2c/y085.webp","W":737,"H":2205,"parts":{"legs":[0,1888,263,317,228,2349,329,396],"shoes":[266,1888,258,222,231,2594,323,278],"low":[0,0,566,819,86,873,629,910],"up":[0,822,552,644,85,873,613,715],"bk":[0,1469,367,416,86,872,612,693],"bku":[370,1469,367,415,86,873,612,692]}},"th":1},
    {"id":"y086","key":"g2_look_polka_dress","tier":2,"sec":"look","slot":"dress","name":"Платье в горошек","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow2c/y086.webp","W":890,"H":1075,"parts":{"legs":[257,833,218,219,256,2470,273,274],"shoes":[0,833,254,242,234,2568,317,303],"low":[0,0,553,830,97,877,614,922],"bk":[556,0,334,413,124,876,556,689]}},"th":2},
    {"id":"y087","key":"g2_look_hoodie_bow","tier":2,"sec":"look","slot":"dress","name":"Худи с бантиком","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","bag"],"img":{"f":"assets/glow2c/y087.webp","W":811,"H":3090,"parts":{"low":[0,0,453,1827,149,840,503,2030],"up":[0,1830,606,641,55,867,673,712],"bag":[0,2912,164,178,77,1688,205,222],"bk":[0,2474,404,435,55,840,674,725],"bku":[407,2474,404,416,55,872,674,693]}},"th":3},
    {"id":"y088","key":"g2_look_pink_plaid","tier":2,"sec":"look","slot":"dress","name":"Розовая клетка","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow2c/y088.webp","W":821,"H":2092,"parts":{"legs":[0,1811,244,281,240,2394,305,351],"shoes":[247,1811,260,241,230,2570,325,301],"low":[0,0,518,765,114,866,576,850],"up":[0,768,614,618,51,870,682,687],"bk":[0,1389,409,419,51,866,681,699],"bku":[412,1389,409,407,51,878,681,679]}},"th":4},
    {"id":"y089","key":"g2_look_black_corset","tier":2,"sec":"look","slot":"dress","name":"Чёрный корсет","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow2c/y089.webp","W":854,"H":1709,"parts":{"shoes":[573,733,281,463,217,2292,351,579],"low":[0,0,587,730,66,872,652,811],"up":[0,733,570,558,75,941,633,620],"bk":[0,1294,388,415,67,872,646,692],"bku":[391,1294,380,365,75,952,633,609]}},"th":5},
    {"id":"y090","key":"g2_look_all_white","tier":2,"sec":"look","slot":"dress","name":"Всё в белом","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow2c/y090.webp","W":851,"H":2194,"parts":{"low":[0,0,430,1821,173,848,478,2023],"up":[0,1824,508,370,109,874,565,411],"bk":[433,0,340,430,108,849,566,716],"bku":[511,1824,340,247,108,874,566,412]}},"th":6},
    {"id":"y091","key":"g2_look_beret_plaid","tier":2,"sec":"look","slot":"dress","name":"Берет и клетка","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow2c/y091.webp","W":846,"H":1161,"parts":{"shoes":[463,0,295,488,208,2262,369,610],"low":[0,0,460,739,144,868,511,821],"head":[305,742,541,349,27.9,-96.1,541.0,349.0],"bk":[0,742,302,419,149,867,503,699]}},"th":7},
    {"id":"y092","key":"g2_look_burgundy","tier":2,"sec":"look","slot":"dress","name":"Бордовое платье","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow2c/y092.webp","W":804,"H":1697,"parts":{"shoes":[530,705,274,464,221,2291,343,580],"low":[0,0,589,702,65,925,654,780],"up":[0,705,527,585,99,891,586,650],"bk":[0,1293,386,404,71,891,643,673],"bku":[389,1293,352,390,99,891,586,650]}},"th":8},
    {"id":"y093","key":"g2_look_white_bows","tier":2,"sec":"look","slot":"dress","name":"Белое платье и банты","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow2c/y093.webp","W":862,"H":1151,"parts":{"shoes":[544,0,318,518,194,2224,397,647],"low":[0,0,541,732,93,874,601,813],"bk":[0,735,360,416,93,873,600,693]}},"th":9},
    {"id":"y094","key":"g2_look_pink_princess","tier":2,"sec":"look","slot":"dress","name":"Розовая принцесса","cur":"glitter","price":30,"covers":["top","bottom","coat"],"img":{"f":"assets/glow2c/y094.webp","W":826,"H":2089,"parts":{"low":[0,0,826,1201,-56,724,918,1334],"up":[0,1713,490,376,119,867,545,418],"bk":[0,1204,412,506,61,723,686,843],"bku":[493,1713,328,234,118,895,546,390]}},"th":10},
    {"id":"y095","key":"g2_look_bow_pleats","tier":2,"sec":"look","slot":"dress","name":"Блузка и плиссе","cur":"glitter","price":30,"covers":["top","bottom","coat","legs"],"img":{"f":"assets/glow2c/y095.webp","W":830,"H":2063,"parts":{"legs":[554,0,276,885,219,1764,345,1106],"low":[0,0,551,932,90,783,612,1035],"up":[0,935,594,656,62,867,660,729],"bk":[0,1594,397,469,61,783,661,782],"bku":[400,1594,397,403,61,894,661,671]},"foot":"#FEF3F6"},"th":11},
    {"id":"y096","key":"g2_look_dark_lolita","tier":2,"sec":"look","slot":"dress","name":"Тёмная лолита","cur":"glitter","price":30,"covers":["top","bottom","coat"],"img":{"f":"assets/glowh/y096.webp","t":"assets/glowh/y096t.webp","W":3017,"H":1516,"parts":{"low":[0,0,885,1516,-86.0,805.7,950.7,1628.5],"bkf":[889,0,885,870,-81.7,1498.6,950.7,934.6],"up":[1778,0,676,753,26.8,805.7,726.2,808.9],"bku":[1778,757,676,752,31.1,806.8,726.2,807.8],"bk":[2458,0,555,741,94.4,806.8,596.2,796.0]}},"th":12},
    {"id":"y097","key":"g2_look_cream_cardigan","tier":2,"sec":"look","slot":"dress","name":"Кремовый уют","cur":"glitter","price":30,"covers":["top","bottom","coat","legs"],"img":{"f":"assets/glow2c/y097.webp","W":713,"H":2527,"parts":{"legs":[438,0,275,872,220,1779,344,1090],"low":[0,0,435,957,133,749,483,1063],"up":[0,960,678,662,15,870,753,736],"bk":[0,1625,452,490,15,749,754,816],"bku":[0,2118,452,409,15,883,754,682]},"foot":"#FED4D8"},"th":13},
    {"id":"y098","key":"g2_look_lilac_ruffle","tier":2,"sec":"look","slot":"dress","name":"Сиреневые рюши","cur":"glitter","price":30,"covers":["top","bottom","coat"],"img":{"f":"assets/glow2c/y098.webp","W":820,"H":2281,"parts":{"low":[0,0,741,1110,0,863,823,1233],"up":[0,1113,612,734,52,848,680,815],"bk":[0,1850,408,431,50,847,680,719],"bku":[411,1850,409,431,51,847,681,719]}},"th":14},
    {"id":"y099","key":"g2_look_pink_zip","tier":2,"sec":"look","slot":"dress","name":"Розовый костюм-худи","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow2c/y099.webp","W":793,"H":3070,"parts":{"low":[0,0,485,1933,123,735,539,2148],"up":[0,1936,594,633,62,863,660,703],"bk":[0,2572,395,498,62,735,659,830],"bku":[398,2572,395,421,62,862,659,701]}},"th":15},
    {"id":"y100","key":"g2_look_black_collar","tier":2,"sec":"look","slot":"dress","name":"Чёрный с воротничком","cur":"glitter","price":30,"covers":["top","bottom","coat","legs"],"img":{"f":"assets/glow2c/y100.webp","W":787,"H":2388,"parts":{"legs":[0,2000,248,388,237,2385,310,485],"low":[0,0,608,889,60,811,675,988],"up":[0,892,588,650,65,867,653,722],"bk":[0,1545,392,452,65,811,654,754],"bku":[395,1545,392,418,65,868,654,697]},"foot":"#FEFEFE"},"th":16},
    {"id":"y101","key":"g2_look_white_lolita","tier":2,"sec":"look","slot":"dress","name":"Белая лолита","cur":"glitter","price":30,"covers":["top","bottom","coat"],"img":{"f":"assets/glow2c/y101.webp","W":854,"H":1916,"parts":{"low":[0,0,783,965,-31,958,870,1072],"up":[0,968,638,576,37,950,709,640],"bk":[0,1547,426,369,37,950,710,615],"bku":[429,1547,425,369,38,950,709,615]}},"th":17},
    {"id":"y102","key":"g2_look_wine_dress","tier":2,"sec":"look","slot":"dress","name":"Винное платье","cur":"glitter","price":30,"covers":["top","bottom","coat","legs"],"img":{"f":"assets/glow2c/y102.webp","W":842,"H":2051,"parts":{"legs":[583,907,259,469,230,2284,324,586],"low":[0,0,609,904,53,798,677,1005],"up":[0,907,580,680,69,865,645,756],"bk":[0,1590,376,461,79,797,627,768],"bku":[379,1590,376,420,79,865,627,700]},"foot":"#FDF3F4"},"th":18},
    {"id":"y103","key":"g2_look_lavender_track","tier":2,"sec":"look","slot":"dress","name":"Лавандовый костюм","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow2c/y103.webp","W":716,"H":3477,"parts":{"low":[0,0,384,1914,178,740,427,2127],"up":[0,1917,716,636,-6,861,795,707],"bk":[0,2556,477,496,-6,740,795,826],"bku":[0,3055,477,422,-6,860,795,704]}},"th":19},
    {"id":"y104","key":"g2_top_offshoulder_pink","tier":2,"sec":"top","slot":"top","name":"Топ с розовыми рукавами","cur":"likes","price":2500,"img":{"f":"assets/glow2c/y104.webp","W":846,"H":657,"parts":{"low":[340,395,304,203,223,933,338,226],"up":[0,0,506,392,109,906,562,436],"bk":[509,0,337,262,113,905,561,436],"bku":[0,395,337,262,113,905,561,436]}},"th":20},
    {"id":"y105","key":"g2_top_bow_black","tier":2,"sec":"top","slot":"top","name":"Чёрный топ с бантом","cur":"likes","price":2500,"img":{"f":"assets/glow2c/y105.webp","W":598,"H":621,"parts":{"low":[0,0,325,389,211,929,361,432],"up":[0,392,404,229,166,906,449,254],"bk":[328,0,270,275,167,902,450,459]}},"th":21},
    {"id":"y106","key":"g2_top_blouse_pink_bow","tier":2,"sec":"top","slot":"top","name":"Блузка с розовым бантом","cur":"likes","price":2500,"img":{"f":"assets/glow2c/y106.webp","W":743,"H":1414,"parts":{"low":[0,1022,305,392,222,833,339,435],"up":[0,0,555,598,85,867,617,664],"bk":[0,601,370,418,81,833,617,697],"bku":[373,601,370,395,81,871,617,659]}},"th":22},
    {"id":"y107","key":"g2_top_sweatshirt_white","tier":2,"sec":"top","slot":"top","name":"Белая толстовка","cur":"likes","price":2500,"img":{"f":"assets/glow2c/y107.webp","W":898,"H":1089,"parts":{"low":[593,0,305,509,222,828,339,566],"up":[0,0,590,644,65,866,655,716],"bk":[0,647,394,442,64,829,657,736],"bku":[397,647,394,416,64,871,657,694]}},"th":23},
    {"id":"y108","key":"g2_top_corset_blouse","tier":2,"sec":"top","slot":"top","name":"Корсет с блузкой","cur":"likes","price":2500,"img":{"f":"assets/glow2c/y108.webp","W":786,"H":1471,"parts":{"low":[0,1077,302,394,224,873,335,438],"up":[0,0,586,646,67,863,651,718],"bk":[0,649,392,425,67,857,654,709],"bku":[395,649,391,425,67,857,651,709]}},"th":24},
    {"id":"y109","key":"g2_outer_jacket_fur","tier":2,"sec":"coat","slot":"coat","name":"Куртка с мехом","cur":"likes","price":2500,"img":{"f":"assets/glow2c/y109.webp","W":750,"H":1531,"parts":{"low":[0,1124,316,407,215,790,351,452],"up":[0,0,562,652,80,867,625,725],"bk":[0,655,373,466,83,789,621,776],"bku":[376,655,374,416,81,871,623,694]}},"th":25},
    {"id":"y110","key":"g2_outer_jacket_black","tier":2,"sec":"coat","slot":"coat","name":"Короткая чёрная куртка","cur":"likes","price":2500,"img":{"f":"assets/glow2c/y110.webp","W":772,"H":1428,"parts":{"low":[0,1100,316,328,217,807,351,365],"up":[0,0,579,639,70,869,643,710],"bk":[0,642,383,455,73,807,639,759],"bku":[386,642,386,416,69,872,643,694]}},"th":26},
    {"id":"y111","key":"g2_outer_jacket_pink","tier":2,"sec":"coat","slot":"coat","name":"Чёрно-розовая куртка","cur":"likes","price":2500,"img":{"f":"assets/glow2c/y111.webp","W":699,"H":1505,"parts":{"low":[383,641,316,428,217,827,351,475],"up":[0,0,561,638,81,871,623,709],"bk":[0,641,380,443,76,827,633,739],"bku":[0,1087,380,418,76,870,633,696]}},"th":27},
    {"id":"y112","key":"g2_bot_skirt_lace_black","tier":2,"sec":"bottom","slot":"bottom","name":"Чёрная юбка с кружевом","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow2c/y112.webp","W":845,"H":458,"parts":{"bottom":[0,0,549,458,77,1286,610,509],"bk":[552,0,293,169,142,1285,489,281]}},"th":28},
    {"id":"y113","key":"g2_bot_skirt_tiered_white","tier":2,"sec":"bottom","slot":"bottom","name":"Белая ярусная юбка","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow2c/y113.webp","W":807,"H":765,"parts":{"bottom":[0,0,548,765,87,1285,609,850],"bk":[551,0,256,169,179,1285,427,281]}},"th":29},
    {"id":"y114","key":"g2_bot_skirt_plaid_dark","tier":2,"sec":"bottom","slot":"bottom","name":"Тёмная клетчатая юбка","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow2c/y114.webp","W":832,"H":464,"parts":{"bottom":[0,0,532,464,97,1255,591,515],"bk":[535,0,297,185,144,1255,495,309]}},"th":30},
    {"id":"y115","key":"g2_bot_shorts_white","tier":2,"sec":"bottom","slot":"bottom","name":"Белые бермуды","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow2c/y115.webp","W":711,"H":594,"parts":{"bottom":[0,0,464,594,135,1251,515,660],"bk":[467,0,244,188,188,1250,407,314]}},"th":31},
    {"id":"y116","key":"g2_bot_skirt_veil_black","tier":2,"sec":"bottom","slot":"bottom","name":"Юбка с вуалью","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow2c/y116.webp","W":818,"H":676,"parts":{"bottom":[0,0,546,676,90,1285,607,751],"bk":[549,0,269,169,167,1285,448,281]}},"th":32},
    {"id":"y117","key":"g2_bot_skirt_pink_midi","tier":2,"sec":"bottom","slot":"bottom","name":"Розовая юбка-миди","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow2c/y117.webp","W":760,"H":782,"parts":{"bottom":[0,0,508,782,116,1285,564,869],"bk":[511,0,249,168,187,1285,415,280]}},"th":33},
    {"id":"y118","key":"g2_bot_pants_heart_black","tier":2,"sec":"bottom","slot":"bottom","name":"Брюки с сердечком","cur":"likes","price":2500,"under":1,"img":{"f":"assets/glow2c/y118.webp","W":751,"H":1369,"parts":{"bottom":[0,0,483,1369,126,1285,537,1521],"bk":[486,0,265,167,169,1285,441,279]}},"th":34},
    {"id":"y119","key":"g2_bot_pants_white","tier":2,"sec":"bottom","slot":"bottom","name":"Белые широкие брюки","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow2c/y119.webp","W":727,"H":1024,"parts":{"bottom":[0,0,477,1024,128,1285,530,1138],"bk":[480,0,247,167,188,1285,411,279]}},"th":35},
    {"id":"y120","key":"g2_head_crown_gold","tier":2,"sec":"head","slot":"head","name":"Золотая корона","cur":"glitter","price":10,"img":{"f":"assets/glow2/y120.webp","W":302,"H":410,"parts":{"head":[0,0,302,204,240.8,-97.2,302.0,204.0],"bk":[0,206,302,204,241.2,-97.2,302.0,204.0]},"anchor":"head"},"th":36},
    {"id":"y121","key":"g2_head_tiara_lilac","tier":2,"sec":"head","slot":"head","name":"Сиреневая диадема","cur":"glitter","price":10,"img":{"f":"assets/glow2/y121.webp","W":268,"H":294,"parts":{"head":[0,0,268,146,265.7,-31.8,268.0,146.0],"bk":[0,148,268,146,250.3,-31.8,268.0,146.0]},"anchor":"head"},"th":37},
    {"id":"y122","key":"g2_hacc_bow_ribbons_lilac","tier":2,"sec":"hacc","slot":"hacc","name":"Бант с длинными лентами","cur":"glitter","price":10,"img":{"f":"assets/glow2/y122.webp","W":205,"H":590,"parts":{"hacc":[0,0,205,294,503.8,7.3,205.0,294.0],"bk":[0,296,205,294,75.2,7.3,205.0,294.0]},"anchor":"head"},"th":38},
    {"id":"y123","key":"g2_hacc_stars_lilac","tier":2,"sec":"hacc","slot":"hacc","name":"Лиловые звёздочки","cur":"glitter","price":10,"img":{"f":"assets/glow2/y123.webp","W":533,"H":260,"parts":{"hacc":[0,0,533,129,127.5,92.6,533.0,129.0],"bk":[0,131,533,129,123.5,92.6,533.0,129.0]},"anchor":"head"},"th":39},
    {"id":"y124","key":"g2_hacc_bow_tie_lilac","tier":2,"sec":"hacc","slot":"hacc","name":"Бант-галстук","cur":"glitter","price":10,"img":{"f":"assets/glow2/y124.webp","W":176,"H":428,"parts":{"hacc":[0,0,176,213,511.6,43.4,176.0,213.0],"bk":[0,215,176,213,96.4,43.4,176.0,213.0]},"anchor":"head"},"th":40},
    {"id":"y125","key":"g2_hacc_bow_pink","tier":2,"sec":"hacc","slot":"hacc","name":"Розовый бант","cur":"glitter","price":10,"img":{"f":"assets/glow2/y125.webp","W":253,"H":520,"parts":{"hacc":[0,0,253,259,477.1,15.3,253.0,259.0],"bk":[0,261,253,259,53.9,15.3,253.0,259.0]},"anchor":"head"},"th":41},
    {"id":"y126","key":"g2_jewel_earrings_moon","tier":2,"sec":"jewel","slot":"ears","name":"Серьги-полумесяцы","cur":"glitter","price":10,"img":{"f":"assets/glow2/y126.webp","W":903,"H":132,"parts":{"ears":[0,0,903,132,91.1,506.0,602.0,88.0]}},"th":42},
    {"id":"y127","key":"g2_jewel_earrings_dropl","tier":2,"sec":"jewel","slot":"ears","name":"Сиреневые капельки","cur":"glitter","price":10,"img":{"f":"assets/glow2/y127.webp","W":886,"H":125,"parts":{"ears":[0,0,886,125,98.8,506.0,590.7,83.3]}},"th":43},
    {"id":"y128","key":"g2_jewel_earrings_pearl_pink","tier":2,"sec":"jewel","slot":"ears","name":"Розовые жемчужины","cur":"glitter","price":10,"img":{"f":"assets/glow2/y128.webp","W":903,"H":208,"parts":{"ears":[0,0,903,208,90.9,506.4,602.0,138.7]}},"th":44},
    {"id":"y129","key":"g2_jewel_earrings_crystal","tier":2,"sec":"jewel","slot":"ears","name":"Серьги-кристаллы","cur":"glitter","price":10,"img":{"f":"assets/glow2/y129.webp","W":884,"H":219,"parts":{"ears":[0,0,884,219,97.6,506.0,589.3,146.0]}},"th":45},
    {"id":"y130","key":"g2_jewel_earrings_goldheart","tier":2,"sec":"jewel","slot":"ears","name":"Серьги с сердечком","cur":"glitter","price":10,"img":{"f":"assets/glow2/y130.webp","W":920,"H":199,"parts":{"ears":[0,0,920,199,83.7,481.9,613.3,132.7]}},"th":46},
    {"id":"y131","key":"g2_jewel_necklace_lilac","tier":2,"sec":"jewel","slot":"neck","name":"Колье с сердечком","cur":"glitter","price":10,"img":{"f":"assets/glow2/y131.webp","W":148,"H":139,"parts":{"neck":[0,0,148,139,318.1,802.2,148.0,139.0]}},"th":47},
    {"id":"y132","key":"g2_jewel_earrings_heart","tier":2,"sec":"jewel","slot":"ears","name":"Серьги-сердечки","cur":"glitter","price":10,"img":{"f":"assets/glow2/y132.webp","W":902,"H":212,"parts":{"ears":[0,0,902,212,98.9,513.8,601.3,141.3]}},"th":48},
    {"id":"y133","key":"g2_jewel_earrings_star","tier":2,"sec":"jewel","slot":"ears","name":"Серьги-звёздочки","cur":"glitter","price":10,"img":{"f":"assets/glow2/y133.webp","W":908,"H":215,"parts":{"ears":[0,0,908,215,90.4,506.7,605.3,143.3]}},"th":49},
    {"id":"y134","key":"g2_hair_mint_waves","tier":2,"sec":"hair","slot":"hair","name":"Мятные волны с цветами","cur":"likes","price":2500,"hair":"y134","dome":{"top":85,"halfW":281},"img":{"f":"assets/glowh/y134.webp","t":"assets/glowh/y134t.webp","W":2516,"H":1425,"parts":{"back":[0,0,881,1342,-21.1,193.6,825.9,1258.1],"front":[885,0,776,650,28.1,82.9,727.5,609.4],"bk":[1665,0,847,1425,-3.5,82.9,794.1,1335.9]}},"th":50},
    {"id":"y135","key":"g2_hair_mint_twintails","tier":2,"sec":"hair","slot":"hair","name":"Мятные хвостики","cur":"likes","price":2500,"hair":"y135","dome":{"top":90,"halfW":262},"img":{"f":"assets/glowh/y135.webp","t":"assets/glowh/y135t.webp","W":2829,"H":1187,"parts":{"back":[0,0,711,374,58.9,193.6,666.6,350.6],"front":[715,0,1052,1187,-101.1,-48.9,986.2,1112.8],"bk":[1771,0,1054,1187,-101.9,-48.9,988.1,1112.8]}},"th":51},
    {"id":"y136","key":"g2_hair_bow_tails","tier":2,"sec":"hair","slot":"hair","name":"Бант с хвостиками","cur":"likes","price":2500,"hair":"y136","dome":{"top":100,"halfW":270},"img":{"f":"assets/glowh/y136.webp","t":"assets/glowh/y136t.webp","W":2199,"H":1462,"parts":{"back":[0,0,636,758,86.1,193.6,596.2,710.6],"front":[640,0,787,1462,8.8,-56.0,737.8,1370.6],"bk":[1431,0,764,1422,39.6,-11.2,716.2,1333.1]}},"th":52},
    {"id":"y137","key":"g2_hair_mint_long","tier":2,"sec":"hair","slot":"hair","name":"Мятные пряди с цветами","cur":"likes","price":2500,"hair":"y137","dome":{"top":64,"halfW":327},"img":{"f":"assets/glowh/y137.webp","t":"assets/glowh/y137t.webp","W":2725,"H":1548,"parts":{"back":[0,0,960,1416,-63.3,193.6,900.0,1327.5],"front":[964,0,804,673,10.6,61.8,753.8,630.9],"bk":[1772,0,949,1548,-45.7,60.9,889.7,1451.2]}},"th":53},
    {"id":"y138","key":"g3_look_lilac_fairy","tier":3,"sec":"look","slot":"dress","name":"Сиреневая фея","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glowh/y138.webp","t":"assets/glowh/y138t.webp","W":3553,"H":1969,"parts":{"back":[0,0,927,1969,-104.3,721.9,995.8,2115.1],"low":[931,0,927,1834,-104.3,865.9,995.8,1970.1],"bkf":[1862,0,926,1245,-106.4,1498.6,994.7,1337.4],"wbk":[1862,1249,757,444,-14.1,721.9,813.2,477.0],"up":[1862,1697,307,230,227.6,865.9,329.8,247.1],"bk":[2792,0,757,820,-14.1,721.9,813.2,880.9],"shoes":[2792,824,275,283,244.8,2547.0,295.4,304.0],"shoesbk":[2792,1111,295,161,234.1,2678.1,316.9,172.9]}},"th":0},
    {"id":"y139","key":"g3_look_black_gown","tier":3,"sec":"look","slot":"dress","name":"Чёрное вечернее","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow3c/y139.webp","W":702,"H":2143,"parts":{"shoes":[286,1754,246,104,235,2754,308,130],"low":[0,0,702,1751,33,872,780,1946],"bk":[0,1754,283,389,162,916,471,648]}},"th":1},
    {"id":"y140","key":"g3_look_white_angel","tier":3,"sec":"look","slot":"dress","name":"Белый ангел","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow3c/y140.webp","W":838,"H":1528,"parts":{"back":[0,1210,838,318,-131,745,1047,398],"shoes":[454,0,262,480,229,2284,327,600],"low":[0,0,451,777,143,854,501,863],"bk":[0,780,263,427,174,854,438,711]}},"th":2},
    {"id":"y141","key":"g3_look_lilac_train","tier":3,"sec":"look","slot":"dress","name":"Сиреневый шлейф","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow3c/y141.webp","W":810,"H":2174,"parts":{"back":[0,0,526,814,68,1560,657,1018],"legs":[529,0,281,781,217,1740,351,976],"shoes":[401,1550,257,202,232,2634,321,253],"low":[0,817,593,730,63,850,659,811],"up":[0,1983,328,191,210,871,365,212],"bk":[0,1550,398,430,61,850,663,716]}},"th":3},
    {"id":"y142","key":"g3_look_black_lace","tier":3,"sec":"look","slot":"dress","name":"Чёрное кружево","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow3c/y142.webp","W":891,"H":2310,"parts":{"shoes":[0,2076,270,234,223,2584,337,292],"low":[0,0,575,1696,47,932,639,1884],"up":[0,1699,470,374,131,886,522,415],"bk":[578,0,313,408,131,885,522,680],"bku":[473,1699,313,250,130,885,522,416]}},"th":4},
    {"id":"y143","key":"g3_look_gold_corset","tier":3,"sec":"look","slot":"dress","name":"Чёрное с золотом","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs","bag"],"img":{"f":"assets/glow3c/y143.webp","W":875,"H":1193,"parts":{"legs":[590,767,185,27,277,2208,231,34],"shoes":[593,0,282,532,216,2213,353,665],"low":[0,0,590,764,71,855,655,849],"bag":[380,767,207,211,507,1582,259,264],"bk":[0,767,377,426,93,855,628,710]}},"th":5},
    {"id":"y144","key":"g3_look_cream_blouse","tier":3,"sec":"look","slot":"dress","name":"Кремовая блузка","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow3c/y144.webp","W":789,"H":1234,"parts":{"shoes":[486,0,303,538,203,2201,379,673],"low":[0,0,483,768,111,792,537,853],"bk":[0,771,319,463,111,792,532,772]}},"th":6},
    {"id":"y145","key":"g3_look_black_wide","tier":3,"sec":"look","slot":"dress","name":"Чёрный оверсайз","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","bag"],"img":{"f":"assets/glow3c/y145.webp","W":878,"H":2004,"parts":{"shoes":[452,1537,336,245,182,2565,420,306],"low":[0,0,572,1534,75,931,635,1704],"up":[0,1537,449,270,146,921,499,300],"bag":[0,1810,146,194,28,1648,182,243],"bk":[575,0,303,388,140,920,505,646]}},"th":7},
    {"id":"y146","key":"g3_look_teddy","tier":3,"sec":"look","slot":"dress","name":"Белый топ и мишка","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs","bag"],"img":{"f":"assets/glow3c/y146.webp","W":849,"H":1216,"parts":{"legs":[0,1094,257,122,232,2327,321,152],"shoes":[0,760,279,331,218,2437,349,414],"low":[0,0,400,757,186,920,445,841],"up":[282,760,438,250,148,922,487,278],"bag":[723,760,126,171,587,1675,157,214],"bk":[403,0,293,388,148,919,488,647]}},"th":8},
    {"id":"y147","key":"g3_look_lilac_mini","tier":3,"sec":"look","slot":"dress","name":"Лиловое мини","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow3c/y147.webp","W":772,"H":1190,"parts":{"shoes":[493,0,279,500,218,2256,349,625],"low":[0,0,490,790,120,853,545,878],"bk":[0,793,310,397,134,904,517,662]}},"th":9},
    {"id":"y148","key":"g3_look_lilac_veil","tier":3,"sec":"look","slot":"dress","name":"Лиловая вуаль","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes"],"img":{"f":"assets/glow3c/y148.webp","W":688,"H":2143,"parts":{"low":[0,0,688,1759,14,931,765,1954],"bk":[0,1762,304,381,141,930,506,635]}},"th":10},
    {"id":"y149","key":"g3_look_angel_veil","tier":3,"sec":"look","slot":"dress","name":"Ангельская вуаль","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow3c/y149.webp","W":875,"H":2167,"parts":{"back":[0,1820,838,318,-131,745,1047,398],"legs":[0,2141,229,26,249,2492,286,32],"low":[0,0,572,1817,102,855,635,2019],"bk":[575,0,300,427,154,854,500,712]}},"th":11},
    {"id":"y150","key":"g3_look_starry_night","tier":3,"sec":"look","slot":"dress","name":"Звёздная ночь","cur":"glitter","price":30,"covers":["top","bottom","coat","shoes","legs"],"img":{"f":"assets/glow3c/y150.webp","W":868,"H":1306,"parts":{"legs":[610,917,258,174,231,2316,323,218],"shoes":[347,917,260,325,230,2478,325,406],"low":[0,0,567,914,106,862,630,1016],"bk":[0,917,344,389,116,917,574,648]}},"th":12},
    {"id":"y151","key":"g3_dress_pink_floral","tier":3,"sec":"dress","slot":"dress","name":"Розовое в цветочек","cur":"likes","price":2500,"img":{"f":"assets/glow3c/y151.webp","W":738,"H":2139,"parts":{"low":[0,0,557,1071,83,846,619,1190],"up":[0,1074,523,628,102,867,581,698],"bk":[0,1705,388,434,69,841,647,723],"bku":[391,1705,347,414,103,874,579,690]}},"th":13},
    {"id":"y152","key":"g3_dress_gothic_gold","tier":3,"sec":"dress","slot":"dress","name":"Готика с золотом","cur":"likes","price":2500,"img":{"f":"assets/glow3c/y152.webp","W":868,"H":2217,"parts":{"low":[0,0,482,1210,110,800,535,1345],"up":[0,1213,506,603,111,867,562,670],"bk":[509,1213,359,458,93,800,598,764],"bku":[0,1819,337,398,111,874,562,663]}},"th":14},
    {"id":"y153","key":"g3_dress_white_bow","tier":3,"sec":"dress","slot":"dress","name":"Белое с бантиком","cur":"likes","price":2500,"img":{"f":"assets/glow3c/y153.webp","W":887,"H":2121,"parts":{"low":[0,0,554,1073,83,819,616,1192],"up":[0,1076,519,628,104,867,577,698],"bk":[522,1076,365,448,86,819,608,746],"bku":[0,1707,349,414,102,874,581,690]}},"th":15},
    {"id":"y154","key":"g3_dress_lilac","tier":3,"sec":"dress","slot":"dress","name":"Сиреневое платье","cur":"likes","price":2500,"img":{"f":"assets/glow3c/y154.webp","W":900,"H":2144,"parts":{"low":[0,0,583,1080,81,819,648,1200],"up":[0,1083,523,644,102,848,581,716],"bk":[526,1083,374,447,79,819,624,745],"bku":[0,1730,349,414,102,874,581,690]}},"th":16},
    {"id":"y155","key":"g3_dress_black_bow","tier":3,"sec":"dress","slot":"dress","name":"Чёрное с большим бантом","cur":"likes","price":2500,"img":{"f":"assets/glow3c/y155.webp","W":896,"H":1198,"parts":{"low":[0,0,562,943,80,793,624,1048],"up":[0,946,372,252,188,872,413,280],"bk":[565,0,331,463,117,792,552,772]}},"th":17},
    {"id":"y156","key":"g3_top_blouse_bow_white","tier":3,"sec":"top","slot":"top","name":"Блузка с пышным бантом","cur":"likes","price":2500,"img":{"f":"assets/glow3c/y156.webp","W":894,"H":984,"parts":{"low":[358,591,306,304,222,920,340,338],"up":[0,0,530,588,98,871,589,653],"bk":[533,0,361,424,97,853,602,707],"bku":[0,591,355,393,97,870,591,655]}},"th":18},
    {"id":"y157","key":"g3_top_offshoulder_puff","tier":3,"sec":"top","slot":"top","name":"Чёрный топ-фонарик","cur":"likes","price":2500,"img":{"f":"assets/glow3c/y157.webp","W":757,"H":355,"parts":{"low":[449,0,308,151,220,944,342,168],"up":[0,0,446,204,144,962,495,227],"bk":[0,207,298,148,143,943,497,246]}},"th":19},
    {"id":"y158","key":"g3_top_blouse_laceup","tier":3,"sec":"top","slot":"top","name":"Блузка на шнуровке","cur":"likes","price":2500,"img":{"f":"assets/glow3c/y158.webp","W":857,"H":937,"parts":{"low":[528,0,329,442,217,831,366,491],"up":[0,0,525,545,101,871,583,606],"bk":[0,548,352,389,95,831,587,649],"bku":[355,548,347,364,103,871,579,606]}},"th":20},
    {"id":"y159","key":"g3_bot_skirt_pink_chain","tier":3,"sec":"bottom","slot":"bottom","name":"Плиссе с цепочкой","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow3c/y159.webp","W":842,"H":426,"parts":{"bottom":[0,0,532,426,97,1286,591,473],"bk":[535,0,307,167,136,1286,511,278]}},"th":21},
    {"id":"y160","key":"g3_bot_skirt_black_chain","tier":3,"sec":"bottom","slot":"bottom","name":"Чёрная юбка с цепью","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow3c/y160.webp","W":894,"H":521,"parts":{"bottom":[0,0,574,521,73,1286,638,579],"bk":[577,0,317,167,120,1286,529,279]}},"th":22},
    {"id":"y161","key":"g3_bot_skirt_tiered_purple","tier":3,"sec":"bottom","slot":"bottom","name":"Ярусная юбка с кружевом","cur":"likes","price":2500,"bare":1,"img":{"f":"assets/glow3c/y161.webp","W":617,"H":721,"parts":{"bottom":[0,0,617,551,47,1286,686,612],"bk":[0,554,308,167,142,1286,514,279]}},"th":23},
    {"id":"y162","key":"g3_shoes_maryjane","tier":3,"sec":"shoes","slot":"shoes","name":"Чёрные мэри-джейн","cur":"likes","price":2500,"img":{"f":"assets/glow3/y162.webp","W":354,"H":227,"parts":{"shoes":[0,0,354,227,170.8,2584.2,442.5,283.8]}},"th":24},
    {"id":"y163","key":"g3_shoes_platform_bow","tier":3,"sec":"shoes","slot":"shoes","name":"Платформы с бантиком","cur":"likes","price":2500,"img":{"f":"assets/glow3/y163.webp","W":300,"H":299,"parts":{"shoes":[0,0,300,299,204.4,2495.9,375.0,373.8]}},"th":25},
    {"id":"y164","key":"g3_bag_white_handbag","tier":3,"sec":"bag","slot":"bag","name":"Белая сумочка","cur":"glitter","price":10,"img":{"f":"assets/glow3/y164.webp","W":203,"H":257,"parts":{"bag":[0,0,203,257,561.9,1607.1,203.0,257.0]}},"th":26},
    {"id":"y165","key":"g3_bag_black_handbag","tier":3,"sec":"bag","slot":"bag","name":"Чёрная сумочка","cur":"glitter","price":10,"img":{"f":"assets/glow3/y165.webp","W":215,"H":261,"parts":{"bag":[0,0,215,261,557.5,1604.6,215.0,261.0]}},"th":27},
    {"id":"y166","key":"g3_bag_heart_lock","tier":3,"sec":"bag","slot":"bag","name":"Сумка-сердце с замком","cur":"glitter","price":10,"img":{"f":"assets/glow3/y166.webp","W":220,"H":271,"parts":{"bag":[0,0,220,271,554.6,1603.7,220.0,271.0]}},"th":28},
    {"id":"y167","key":"g3_hacc_bow_black_satin","tier":3,"sec":"hacc","slot":"hacc","name":"Чёрный атласный бант","cur":"glitter","price":10,"img":{"f":"assets/glow3/y167.webp","W":260,"H":540,"parts":{"hacc":[0,0,260,269,483.7,20.8,260.0,269.0],"bk":[0,271,260,269,40.3,20.8,260.0,269.0]},"anchor":"head"},"th":29},
    {"id":"y168","key":"g3_hacc_bow_purple","tier":3,"sec":"hacc","slot":"hacc","name":"Лиловый атласный бант","cur":"glitter","price":10,"img":{"f":"assets/glow3/y168.webp","W":251,"H":530,"parts":{"hacc":[0,0,251,264,496.7,20.0,251.0,264.0],"bk":[0,266,251,264,36.3,20.0,251.0,264.0]},"anchor":"head"},"th":30},
    {"id":"y169","key":"g3_jewel_butterflies","tier":3,"sec":"jewel","slot":"neck","name":"Колье из бабочек","cur":"glitter","price":10,"img":{"f":"assets/glow3/y169.webp","W":251,"H":224,"parts":{"neck":[0,0,251,224,273.3,810.7,251.0,224.0]}},"th":31},
    {"id":"y170","key":"g3_jewel_earrings_cross","tier":3,"sec":"jewel","slot":"ears","name":"Серьги-крестики","cur":"glitter","price":10,"img":{"f":"assets/glow3/y170.webp","W":893,"H":160,"parts":{"ears":[0,0,893,160,94.3,506.4,595.3,106.7]}},"th":32},
    {"id":"y171","key":"g3_jewel_earrings_blue","tier":3,"sec":"jewel","slot":"ears","name":"Серьги с голубым камнем","cur":"glitter","price":10,"img":{"f":"assets/glow3/y171.webp","W":917,"H":212,"parts":{"ears":[0,0,917,212,86.8,506.1,611.3,141.3]}},"th":33},
    {"id":"y172","key":"g3_hair_curly_bangs","tier":3,"sec":"hair","slot":"hair","name":"Кудри с чёлкой","cur":"likes","price":2500,"hair":"y172","dome":{"top":166,"halfW":220},"img":{"f":"assets/glowh/y172.webp","t":"assets/glowh/y172t.webp","W":2422,"H":1465,"parts":{"back":[0,0,623,1407,102.0,193.6,584.1,1319.1],"front":[627,0,902,1440,-31.6,163.8,845.6,1350.0],"bk":[1533,0,885,1465,-30.8,166.4,829.7,1373.4]}},"th":34},
    {"id":"y173","key":"g3_hair_long_braids","tier":3,"sec":"hair","slot":"hair","name":"Длинные косички","cur":"likes","price":2500,"hair":"y173","dome":{"top":166,"halfW":218},"img":{"f":"assets/glowh/y173.webp","t":"assets/glowh/y173t.webp","W":1828,"H":1463,"parts":{"back":[0,0,611,368,106.4,193.6,572.8,345.0],"front":[615,0,598,1463,112.5,163.8,560.6,1371.6],"bk":[1217,0,607,1461,109.0,165.5,569.1,1369.7]}},"th":35},
    {"id":"y174","key":"g3_hair_long_back","tier":3,"sec":"hair","slot":"hair","name":"Длинные волосы","cur":"likes","price":2500,"hair":"y174","dome":{"top":143,"halfW":223},"img":{"f":"assets/glowh/y174.webp","t":"assets/glowh/y174t.webp","W":2293,"H":1498,"parts":{"back":[0,0,817,1452,8.8,193.6,765.9,1361.2],"front":[821,0,699,588,64.2,140.9,655.3,551.2],"bk":[1524,0,765,1498,28.1,147.9,717.2,1404.4]}},"th":36},
    {"id":"y175","key":"g3_hair_mint_bow","tier":3,"sec":"hair","slot":"hair","name":"Мятные волны с бантом","cur":"likes","price":2500,"hair":"y175","dome":{"top":74,"halfW":311},"img":{"f":"assets/glowh/y175.webp","t":"assets/glowh/y175t.webp","W":2734,"H":1598,"parts":{"back":[0,0,965,1455,-59.8,193.6,904.7,1364.1],"front":[969,0,824,661,5.3,72.3,772.5,619.7],"bk":[1797,0,933,1598,-44.8,72.3,874.7,1498.1]}},"th":37},
    {"id":"y176","key":"g3_hair_twin_ribbons","tier":3,"sec":"hair","slot":"hair","name":"Хвосты с лентами","cur":"likes","price":2500,"hair":"y176","dome":{"top":131,"halfW":250},"img":{"f":"assets/glowh/y176.webp","t":"assets/glowh/y176t.webp","W":2365,"H":1492,"parts":{"back":[0,0,695,365,65.9,193.6,651.6,342.2],"front":[699,0,829,1492,3.5,129.5,777.2,1398.8],"bk":[1532,0,829,1492,3.5,129.5,777.2,1398.8]}},"th":38},
    {"id":"y177","key":"g3_hair_dark_bows","tier":3,"sec":"hair","slot":"hair","name":"Тёмные локоны с бантами","cur":"likes","price":2500,"hair":"y177","dome":{"top":90,"halfW":308},"img":{"f":"assets/glowh/y177.webp","t":"assets/glowh/y177t.webp","W":2888,"H":1543,"parts":{"back":[0,0,1020,1405,-87.9,193.6,956.2,1317.2],"front":[1024,0,840,645,-2.6,88.2,787.5,604.7],"bk":[1868,0,1016,1543,-85.2,88.2,952.5,1446.6]}},"th":39},
  ];
  /*DATA-END*/

  // ---------------- данные ----------------
  const TIERS = {
    1: { name: "Розовое сияние", lab: "1–5", from: 1 },
    2: { name: "Золотое сияние", lab: "5–10", from: 5 },
    3: { name: "Божественное сияние", lab: "10–20", from: 10 },
  };
  // уровень Сияния по ★ (тот же, что у рамок в топе): ★1–4 розовое, ★5–9 золотое, ★10+ божественное
  const tierOf = (s) => (s >= 10 ? 3 : s >= 5 ? 2 : s >= 1 ? 1 : 0);
  const SECS = [["look", "👑", "Образы"], ["dress", "👗", "Платья"], ["top", "👚", "Верх"], ["coat", "🧥", "Верхняя одежда"], ["bottom", "👖", "Низ"],
    ["legs", "🧦", "Чулки и носки"], ["shoes", "👠", "Обувь"], ["bag", "👜", "Сумки"], ["head", "🎩", "Головные уборы"], ["hacc", "🎀", "Для волос"],
    ["jewel", "💎", "Украшения"], ["eyes", "🕶️", "Очки"], ["hand", "🧸", "В руках"], ["hair", "💇‍♀️", "Причёски"]];
  const SEC = {}; for (const [k, i, n] of SECS) SEC[k] = { i, n };
  const BY = {}, HAIR = {};
  for (const r of DATA) {
    r.t = "y"; r.kind = "glow";   // для items.js: вещь-картинка (у неё нет векторного рисунка)
    BY[r.id] = r;
    if (r.sec === "hair") HAIR[r.hair || r.id] = r;
  }
  const has = (id) => !!BY[id];
  const byId = (id) => BY[id];
  const ofTier = (t) => DATA.filter((r) => r.tier === t);
  const hairs = () => DATA.filter((r) => r.sec === "hair");

  // ---------------- рисование ----------------
  const n1 = (v) => Math.round(v * 10) / 10;
  let GID = 0;   // номера обрезок: на странице бывает несколько Клав сразу — номера не повторяются
  // картинки — в память при первом показе (как причёски с фото): при перерисовке Клава не мигает без вещи
  const PRE = {};
  function preload(ids) {
    for (const id of [].concat(ids || [])) {
      const r = BY[id]; if (!r || !r.img || PRE[r.img.f] || typeof Image === "undefined") continue;
      const im = new Image(); im.src = r.img.f; PRE[r.img.f] = im;
      if (im.decode) im.decode().catch(() => {});
    }
  }
  // кусок листа → место на Клаве. cut — нарисовать только то, что выше этой высоты (вид со спины: лиф и рукава поверх рук)
  function piece(r, p, cut, hole) {
    let [sx, sy, sw, sh, x, y, w, h] = p;
    if (cut != null) { const k = Math.max(0, Math.min(1, (cut - y) / h)); if (k <= 0) return ""; sh *= k; h *= k; }
    const kx = w / sw, ky = h / sh, id = "glc" + (++GID);
    const box = hole ? `<path clip-rule="evenodd" d="M ${n1(x)},${n1(y)} h ${n1(w)} v ${n1(h)} h ${n1(-w)} Z ${hole.d}"/>` : `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"/>`;
    const edge = hole && hole.edge ? `<path d="${hole.edge}" fill="none" stroke="#2B2230" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` : "";
    return `<clipPath id="${id}">${box}</clipPath>`
      + `<image href="${r.img.f}" x="${n1(x - sx * kx)}" y="${n1(y - sy * ky)}" width="${n1(r.img.W * kx)}" height="${n1(r.img.H * ky)}" preserveAspectRatio="none" clip-path="url(#${id})"/>` + edge;
  }
  // макушка причёски: головные уборы и банты садятся на неё. По умолчанию — макушка своих волос Клавы
  // Вещи на голову вырезаны и подогнаны на Клаве с каре (купол каре в мерках klava.js headDome: верх 42, полуширина 294) —
  // на каре они стоят как есть. На другой причёске — как нарисованные шапки (klava.js headFit): сдвиг к верху её купола,
  // крупнее только на причёсках шире длинных волос (полуширина больше 355, не больше ×1,4)
  const DOME0 = { top: 42, halfW: 294 }, HALF_LONG = 355;
  function dome(o) {
    const g = o && HAIR[o.hairStyle];
    if (g && g.dome) return g.dome;
    const A = window.KlavaArt;
    try { if (A && A.headDome) { const d = A.headDome(o || {}); if (d && isFinite(d.top) && d.halfW > 0) return d; } } catch (e) { }
    return DOME0;
  }
  // y0 — верх части в рисунке под обычный купол. Как у нарисованных шапок (klava.js headFit): верх вещи не выше −165,
  // иначе его срежет рамка сцены (она начинается с −170) — тогда вещь садится глубже в пышные волосы.
  // У образа (раздел look) так же садится его часть на голову и для волос (кепка y007, берет y091), а сам образ не двигается
  const TOP_EXACT = { y120: 1, y121: 1 };
  const onHead = (r, name) => !!r.img.anchor || (r.sec === "look" && (name === "head" || name === "hacc"));
  function anchored(r, s, d, y0, name) {
    if (!s || !onHead(r, name) || !d || (d.top === DOME0.top && d.halfW === DOME0.halfW)) return s;
    const k = Math.min(1.4, Math.max(1, d.halfW / HALF_LONG));
    // ниже, чем на каре, опускаем не больше чем на 60: шапка, наушники и заколки иначе съезжают на глаза и с ушей
    // (у волос с картинок автора макушка низкая). Корона и диадема ложатся точно на макушку
    let ty = TOP_EXACT[r.id] ? d.top : Math.min(d.top, DOME0.top + 60);
    if (isFinite(y0)) { const top = d.top + k * (y0 - DOME0.top); if (top < -165) ty += -165 - top; }
    return `<g transform="translate(392 ${n1(ty)}) scale(${k.toFixed(4)}) translate(-392 ${-DOME0.top})">${s}</g>`;
  }
  const MIRROR = (s) => (s ? `<g transform="translate(784 0) scale(-1 1)">${s}</g>` : "");
  function draw(r, name, ctx, cut) {
    const p = r.img.parts[name]; if (!p) return "";
    const own = ctx && ctx.noSet && OWN[r.id];
    if (own && own.parts.includes(name)) cut = cut == null ? own.y : Math.min(cut, own.y);
    preload(r.id);
    return anchored(r, piece(r, p, cut, HOLE[r.id] && HOLE[r.id][name]), ctx && ctx.dome, p[5], name);
  }
  // что рисовать, когда klava.js просит вещь без части (обувь, низ, сумку, серьги, очки, шапку…)
  const MAIN = { look: "low", dress: "low", top: "up", coat: "up", bottom: "bottom", legs: "legs", shoes: "shoes", bag: "bag", head: "head", hacc: "hacc", eyes: "eyes", hand: "hand" };
  const WAIST = 1252;
  // правки поверх данных конвейера (блок DATA не трогаем):
  // OWN — верх, у которого на картинке ниже пояса нарисован ещё и низ (y019 «Топ и шортики»): с надетым низом эти части срезаются по y
  //   (klava.js передаёт noSet), без надетого низа шорты остаются вместо джинсов по умолчанию (klava.js: ownBottom);
  // HOLE — окно в части картинки (d) и обводка его краёв (edge): в корпус короткой куртки y110 вшит свой топ —
  //   вырезаем его между полами от воротника вниз, чтобы был виден надетый верх; края пол обводим, как на картинке
  const OWN = { y019: { y: 1290, parts: ["low", "bk"] } };
  const HOLE = {};   // y110 — окно вырезано на самой картинке (17.12, refit.py)
  // вещь целиком или её часть — как IT.art(it, ctx) в items.js: ctx.part "low" / "up", ctx.back — вид со спины, ctx.dome — макушка
  function art(it, ctx) {
    const r = typeof it === "string" ? BY[it] : it && BY[it.id];
    if (!r || !r.img) return "";
    ctx = ctx || {};
    const P = r.img.parts, part = ctx.part || (r.sec === "jewel" ? r.slot : MAIN[r.sec]);
    if (!part) return "";
    if (ctx.back) {   // со спины: своя картинка bk; платье — целиком до рук, а выше пояса ещё раз поверх рук (рукава)
      if (P.bk) {
        // у верха и куртки без юбки (нет части low) спина — один раз, поверх рук: дважды — края темнеют
        if (part === "low") return P.low ? draw(r, "bk", ctx) : "";
        if (part === "up") return P.bku ? draw(r, "bku", ctx) : P.low ? draw(r, "bk", ctx, WAIST) : draw(r, "bk", ctx);   // bku — рукава со спины поверх рук
        return draw(r, "bk", ctx);
      }
      return MIRROR(draw(r, part, ctx));   // своей спины нет — спереди, отражённая
    }
    if (ctx.under && part === "low" && P.bkf) return draw(r, "bkf", ctx);   // низ со спины в полный рост — свой, а не перед
    return draw(r, part, ctx);
  }
  // часть образа для места, которое не занято своей вещью: обувь, чулки, сумка, ободок… (если художник вырезал их отдельно)
  function extra(W, slot, ctx) {
    const d = W && W.dress, r = d && BY[d.id];
    if (!r || r.slot === slot || (W[slot] && W[slot] !== d) || !r.img.parts[slot]) return "";
    return draw(r, ctx && ctx.under && r.img.parts[slot + "bk"] ? slot + "bk" : slot, ctx);   // under — вид сзади в полный рост: обувь со спины
  }
  // цвет ступни в чулках и гольфах (своих или из образа) — для обуви с открытым подъёмом
  function footOf(W) {
    const r = W && (W.legs ? BY[W.legs.id] : W.dress && BY[W.dress.id]);
    return (r && r.img && r.img.foot) || "";
  }
  // образ закрывает это место (его вещь нарисована на картинке образа) — своё по умолчанию там не рисуем
  function covers(W, slot) {
    const d = W && W.dress, r = d && BY[d.id];
    return !!(r && r.covers && r.covers.includes(slot));
  }
  // крылья и всё, что за спиной, у надетых вещей
  function backs(W, ctx) {
    let s = "";
    if (W) for (const k in W) { const r = W[k] && BY[W[k].id]; if (r && r.img.parts.back && !(ctx && ctx.under && r.img.parts.wbk)) s += draw(r, "back", ctx); }   // under — подложка вида со спины: свои крылья сзади есть (wbk)
    return s;
  }
  // то же со спины: у крупных картинок крылья сзади нарисованы отдельно (wbk), у остальных — отражённые передние
  function backsBk(W, ctx) {
    let s = "";
    if (W) for (const k in W) { const r = W[k] && BY[W[k].id]; if (r) s += r.img.parts.wbk ? draw(r, "wbk", ctx) : r.img.parts.back ? MIRROR(draw(r, "back", ctx)) : ""; }
    return s;
  }
  // причёска-картинка в формате причёсок klava.js (HAIRX): back — за спиной, front — чёлка и пряди у лица, view — со спины.
  // Цвет у неё свой, с картинки: краска для волос её не меняет
  const HXC = {};
  function hairX(style) {
    const r = HAIR[style]; if (!r || !r.img) return null;
    return HXC[style] || (HXC[style] = {
      img: true, long: true, glow: true, dome: r.dome,
      back: () => draw(r, "back"),
      front: () => draw(r, "front"),
      view: () => (r.img.parts.bk ? draw(r, "bk") : MIRROR(draw(r, "back"))),
    });
  }
  // превью вещи для плиток: клетка общего атласа уровня (одна картинка на уровень — не грузим листы вещей)
  function thumbHTML(id, cls) {
    const r = BY[id], A = r && ATLAS[r.tier]; if (!A || typeof r.th !== "number") return `<div class="glt${cls ? " " + cls : ""}"></div>`;   // клетки нет — пустое место, не чужая вещь
    if (r.img && r.img.t) return `<div class="glt${cls ? " " + cls : ""}" style="background-image:url(${r.img.t});background-size:100% 100%"></div>`;   // крупная картинка — своё превью
    const c = r.th % A.cols, row = Math.floor(r.th / A.cols);
    const px = A.cols > 1 ? (c / (A.cols - 1)) * 100 : 0, py = A.rows > 1 ? (row / (A.rows - 1)) * 100 : 0;
    return `<div class="glt${cls ? " " + cls : ""}" style="background-image:url(${A.f});background-size:${A.cols * 100}% ${A.rows * 100}%;background-position:${px.toFixed(3)}% ${py.toFixed(3)}%"></div>`;
  }

  window.KlavaGlow = { TIERS, SECS, SEC, tierOf, has, byId, ownBottom: (it) => { const r = it && BY[it.id]; return !!(r && OWN[r.id]); }, ofTier, hairs, art, extra, covers, footOf, backs, backsBk, dome, hairX, thumbHTML, preload, all: () => DATA.slice() };

  // ================= магазин «✨ Сияние» =================
  // Смотреть и примерять можно всё. Покупать — вещи своего уровня Сияния и ниже. Примерка — на КОПИИ сохранения:
  // S не меняется, ничего не сохраняется и не покупается; уйти со вкладки, ✕ или другой экран — примерка кончилась.
  let api = null, tierSel = 0, secSel = {}, tryId = "", on = false, bar = null;
  const fmt = (n) => Number(n || 0).toLocaleString("ru-RU");
  const ST = () => api.S();
  const myTier = () => tierOf(Number(ST().stars) || 0);
  const ownedR = (r) => (r.sec === "hair" ? (ST().ownedBeauty || []).includes("bHair:" + r.hair) : (ST().items || []).includes(r.id));
  const wornR = (r) => (r.sec === "hair" ? ST().pick.bHair === r.hair : !!ST().wear && ST().wear[r.slot] === r.id);
  const curSym = (r) => (r.cur === "likes" ? "❤️" : "💎");
  const priceTxt = (r) => `${fmt(r.price)} ${curSym(r)}`;
  // лицо и голова — примерка крупным планом (бюст), остальное — в полный рост
  const BUST = { head: 1, hacc: 1, jewel: 1, eyes: 1, hair: 1 };

  // корона уровня (как в топе): розовая, золотая, сиреневая с крылышками; 0 — серая «ещё нет»
  const CROWN = {
    0: ["#EFE6EB", "#D9CAD2", "#C9B8C1", "#FFFFFF"],
    1: ["#FFC2E0", "#FF8CC4", "#FF5FA2", "#FFFFFF"],
    2: ["#FFE7A3", "#F7C548", "#E6A21C", "#FF8CC4"],
    3: ["#EBD7FF", "#C9A2F7", "#9B5DE5", "#8FE3FF"],
  };
  // картинки корон из топа (assets/crown_*.webp) — если они есть, берём их; пока нет — рисуем корону сами
  const CROWN_IMG = { 1: "assets/crown_pink.webp", 2: "assets/crown_gold.webp", 3: "assets/crown_purple.webp" };
  const crownOk = {};
  let crownProbe = false;
  function probeCrowns() {
    if (crownProbe || typeof Image === "undefined") return;
    crownProbe = true;
    for (const t of [1, 2, 3]) {
      const im = new Image();
      im.onload = () => { if (im.naturalWidth) { crownOk[t] = true; if (on) refresh(); } };
      im.onerror = () => {};
      im.src = CROWN_IMG[t];
    }
  }
  function crown(t, cls) {
    if (crownOk[t]) return `<img class="gl-crown ${cls || ""}" src="${CROWN_IMG[t]}" alt="">`;
    const [a, b, c, gem] = CROWN[t] || CROWN[0], OL = t ? "#2E2530" : "#B9A8B1";
    const wings = t === 3 ? `<path d="M9 25 C1 23 -1 15 2 9 C6 14 9 15 12 16 Z M55 25 C63 23 65 15 62 9 C58 14 55 15 52 16 Z" fill="#fff" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>` : "";
    return `<svg class="gl-crown ${cls || ""}" viewBox="-2 0 68 46" aria-hidden="true">${wings}`
      + `<path d="M13 37 L9 13 L21 23 L32 7 L43 23 L55 13 L51 37 Z" fill="${b}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M15 33 L12.5 18 L21 25.5 L32 11 L32 33 Z" fill="${a}" opacity=".75"/>`
      + `<rect x="12" y="34" width="40" height="8" rx="3" fill="${c}" stroke="${OL}" stroke-width="3"/>`
      + `<circle cx="32" cy="7" r="3.6" fill="${gem}" stroke="${OL}" stroke-width="2.2"/><circle cx="9" cy="13" r="3" fill="${gem}" stroke="${OL}" stroke-width="2"/><circle cx="55" cy="13" r="3" fill="${gem}" stroke="${OL}" stroke-width="2"/>`
      + `<circle cx="32" cy="27" r="4" fill="${gem}" stroke="${OL}" stroke-width="2"/></svg>`;
  }

  // ---------- вёрстка ----------
  function headHTML() {
    const s = Number(ST().stars) || 0, t = myTier(), w100 = api.wow() >= 100;
    const up = w100 ? `<button class="btn gl-up" data-act="star">Поднять Сияние ★${s + 1} за ${fmt(api.starCost())} 💎</button>` : "";
    let sub;
    if (!t) sub = w100 ? "Купи первую ★ — и вещи «1–5» станут твоими. Примерять можно всё" : "Дойди до 100% вау в Салоне и купи первую ★. А примерять можно уже сейчас";
    else if (t === 1) sub = "Покупай вещи «1–5». Золотое сияние — с ★5";
    else if (t === 2) sub = "Покупай вещи «1–5» и «5–10». Божественное — с ★10";
    else sub = "Тебе открыты все вещи Сияния";
    return `<div class="gl-head t${t}"><div class="gl-hc">${crown(t)}</div><div class="gl-ht"><b>${t ? `★${s} · ${TIERS[t].name}` : "Сияние ещё не открыто"}</b><small>${sub}</small></div>${up}</div>`;
  }
  function tiersHTML() {
    const my = myTier();
    return `<div class="gl-tiers">${[1, 2, 3].map((t) => `<button class="gl-tp tp${t}${tierSel === t ? " on" : ""}${my < t ? " lk" : ""}" data-act="glTier" data-v="${t}">`
      + `${crown(t, "sm")}<span><b>${TIERS[t].lab}</b>${my < t ? `<em>🔒 ★${TIERS[t].from}</em>` : `<em class="ok">${my > t ? "открыто" : "твой уровень"}</em>`}</span></button>`).join("")}</div>`;
  }
  function secsOf(t) { const L = ofTier(t); return SECS.filter(([k]) => L.some((r) => r.sec === k)); }
  function curSec() {
    const S2 = secsOf(tierSel);
    if (!S2.some(([k]) => k === secSel[tierSel])) secSel[tierSel] = S2.length ? S2[0][0] : "";
    return secSel[tierSel];
  }
  function chipsHTML() {
    const sec = curSec(), L = ofTier(tierSel);
    return `<div class="gl-secs">${secsOf(tierSel).map(([k, i, n]) => `<button class="gl-sc${k === sec ? " on" : ""}" data-act="glSec" data-v="${k}"><i>${i}</i>${n}<small>${L.filter((r) => r.sec === k).length}</small></button>`).join("")}</div>`;
  }
  function tagHTML(r) {
    if (wornR(r)) return `<i class="gl-pr on">надето</i>`;
    if (ownedR(r)) return `<i class="gl-pr own">твоё ✓</i>`;
    return `<i class="gl-pr ${r.cur === "likes" ? "lk" : "gm"}">${myTier() < r.tier ? "🔒 " : ""}${priceTxt(r)}</i>`;
  }
  function cardHTML(r) {
    const cls = `gl-card t${r.tier}${ownedR(r) ? " own" : ""}${wornR(r) ? " worn" : ""}${tryId === r.id ? " try" : ""}`;
    return `<button class="${cls}" data-act="glCard" data-v="${r.id}"><div class="gl-th">${thumbHTML(r.id)}</div><b class="gl-nm">${r.name}</b>${tagHTML(r)}</button>`;
  }
  function gridHTML() {
    const sec = curSec();
    return `<div class="gl-grid" id="glGrid">${ofTier(tierSel).filter((r) => r.sec === sec).map(cardHTML).join("")}</div>`;
  }
  function panel() {
    if (!api) return `<div class="card"><b>✨ Сияние</b><div class="sub">Скоро</div></div>`;
    if (!tierSel) tierSel = Math.max(1, myTier());
    if (!on) { on = true; document.body.classList.add("gl-on"); probeCrowns(); setTimeout(() => { if (on) api.drawKlava(); }, 0); }
    if (tryId) setTimeout(drawBar, 0);
    // лента разделов после перерисовки — на том же месте, и выбранный раздел виден (иначе «Причёски» уезжают за край)
    const old = document.querySelector("#panel .gl-secs"), sx = old && chipT === tierSel ? old.scrollLeft : 0;
    chipT = tierSel;
    Promise.resolve().then(() => showChip(sx));
    return `<div class="gl-shop t${tierSel}">${headHTML()}${tiersHTML()}${chipsHTML()}${gridHTML()}`
      + `<div class="gl-foot">Примерка бесплатная: нажми на вещь — Клава покажет её на себе. Купленное — навсегда.</div></div>`;
  }
  let chipT = 0;
  function showChip(sx) {
    const s = document.querySelector("#panel .gl-secs"), c = s && s.querySelector(".gl-sc.on"); if (!c) return;
    s.scrollLeft = sx || 0;
    const a = s.getBoundingClientRect(), b = c.getBoundingClientRect();
    if (b.left < a.left + 6) s.scrollLeft += b.left - a.left - 14;
    else if (b.right > a.right - 6) s.scrollLeft += b.right - a.right + 14;
  }
  function refresh() { const p = document.getElementById("panel"); if (on && p && p.querySelector(".gl-shop")) api.drawPanel(); }
  // выбрали уровень или раздел — начало сетки на виду. На низком экране (320×568) панель под Клавой ~110 px, и сетка
  // под лентой разделов оставалась ниже края; прокрутили далеко вниз — сетка уехала вверх. Тогда лента разделов — к верху панели
  function showGrid() {
    const p = document.getElementById("panel"), s = p && p.querySelector(".gl-secs"), g = document.getElementById("glGrid"); if (!s || !g) return;
    const P = p.getBoundingClientRect(), G = g.getBoundingClientRect(), d = s.getBoundingClientRect().top - P.top - 4;
    if (G.top < P.top || G.top > P.bottom - 70) p.scrollTop += G.top < P.top ? d : Math.min(d, G.top - (P.bottom - 70));
  }

  // ---------- примерка ----------
  // копия сохранения с этой вещью: те же правила, что при настоящем надевании (applyWear), но на копии
  function tryState(r) {
    const T = api.copy();
    if (r.sec === "hair") {
      T.pick.bHair = r.hair;
      if (!T.ownedBeauty.includes("bHair:" + r.hair)) T.ownedBeauty.push("bHair:" + r.hair);
    } else {
      if (!T.items.includes(r.id)) T.items.push(r.id);
      api.applyWear(T, r.id, true);
    }
    return T;
  }
  // параметры главной Клавы на вкладке: в полный рост; на примерке — с вещью (лицо и голова — крупно)
  function stage(o) {
    const r = tryId && BY[tryId];
    let t = o;
    if (r) t = api.optsOf(tryState(r), { mood: o.mood, expr: o.expr, live: o.live, care: o.care });   // care — вид «ухода» (устала, чумазая): на примерке тот же
    return Object.assign({}, t, r && BUST[r.sec] ? { full: false } : { full: true });
  }
  function setTry(id) {
    const r = BY[id]; if (!r) return;
    tryId = id;
    preload(id);
    document.body.classList.add("gl-try");
    const g = document.getElementById("glGrid");
    if (g) for (const b of g.querySelectorAll(".gl-card")) b.classList.toggle("try", b.dataset.v === id);
    drawBar();
    api.drawKlava();
  }
  function endTry(redraw) {
    if (!tryId && !bar) return;
    tryId = "";
    document.body.classList.remove("gl-try");
    if (bar) { bar.remove(); bar = null; }
    const g = document.getElementById("glGrid");
    if (g) for (const b of g.querySelectorAll(".gl-card.try")) b.classList.remove("try");
    if (redraw !== false) api.drawKlava();
  }
  // панель примерки — над кнопками разделов, на месте полосы Зои (панель с вещами под ней остаётся целиком видна):
  // превью, название и что можно сделать — купить, надеть/снять или узнать, какая ★ нужна
  let barRO = null;
  function placeBar() {
    if (!bar) return;
    const sl = document.querySelector(".salon"), r = sl && sl.getBoundingClientRect();
    if (r && r.height) {
      bar.classList.remove("low");
      bar.style.cssText = `left:${r.left}px;top:${r.top - 4}px;width:${r.width}px;height:${Math.max(46, r.height + 4)}px`;
    } else { bar.classList.add("low"); bar.style.cssText = ""; }   // полосы Зои нет — внизу экрана
  }
  function drawBar() {
    const r = tryId && BY[tryId]; if (!r) return;
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "glBar"; bar.lang = "ru";   // переносы в длинных названиях
      bar.addEventListener("click", (e) => { const b = e.target.closest("[data-gl]"); if (b) barAct(b.dataset.gl); });
      document.body.appendChild(bar);
      const sl = document.querySelector(".salon");
      if (sl && window.ResizeObserver && !barRO) { barRO = new ResizeObserver(placeBar); barRO.observe(sl); }
    }
    const own = ownedR(r), worn = wornR(r), my = myTier(), s = Number(ST().stars) || 0;
    let btn;
    if (own) btn = worn ? `<button class="gl-bb off" data-gl="off">Снять</button>` : `<button class="gl-bb wear" data-gl="wear">Надеть</button>`;
    else if (my < r.tier) btn = `<button class="gl-bb lock" data-gl="lock">🔒 Нужно ★${TIERS[r.tier].from} · у тебя ★${s}</button>`;
    else btn = `<button class="gl-bb buy ${r.cur === "likes" ? "lk" : "gm"}" data-gl="buy">Купить за ${priceTxt(r)}</button>`;
    bar.className = `gl-bar t${r.tier}${bar.classList.contains("low") ? " low" : ""}`;
    bar.innerHTML = `<div class="gl-bth">${thumbHTML(r.id)}</div><div class="gl-bn"><small>${own ? (worn ? "надето ✓" : "твоё ✓") : "примерка"}</small><b>${r.name}</b></div>${btn}<button class="gl-bx" data-gl="x" aria-label="Закрыть примерку">✕</button>`;
    placeBar();
  }
  function barAct(a) {
    const r = tryId && BY[tryId]; if (!r) return;
    if (a === "x") { api.sfx("click"); return endTry(); }
    if (a === "buy") return buy(r.id);
    if (a === "lock") { api.haptic("error"); return api.toast(`🔒 «${TIERS[r.tier].lab}» — с ★${TIERS[r.tier].from}. ${api.wow() >= 100 ? "Подними Сияние в шапке магазина" : "Сначала 100% вау в Салоне"}`); }
    if (a === "wear") { wear(r, true); return; }
    if (a === "off") { wear(r, false); return; }
  }
  // надеть или снять своё (по-настоящему, в S)
  function wear(r, put) {
    const S = ST();
    if (!ownedR(r)) return;
    if (r.sec === "hair") S.pick.bHair = put ? r.hair : "";
    else if (put) api.applyWear(S, r.id, true);
    else if (S.wear[r.slot] === r.id) delete S.wear[r.slot];
    api.sfx("pop");
    if (!put) tryId = "";
    api.save();
    if (!put) endTry(false);
    api.redraw();
  }
  // ---------- покупка ----------
  function buy(id) {
    const r = BY[id]; if (!r) return;
    if (ownedR(r)) return wear(r, true);   // уже своё — второй раз не платим
    if (myTier() < r.tier) return barAct("lock");
    const S = ST(), L = r.cur === "likes", bust = !!BUST[r.sec];
    const v = bust ? { mood: "normal" } : { full: true, mood: "normal" };
    const hair = r.sec === "hair";
    api.previewBuy({
      title: "✨ СИЯНИЕ", cls: bust ? "glw" : "full glw", cur: L ? "likes" : undefined,   // glw — на низком экране Клавы «до/после» ниже (style.css)
      before: api.optsOf(S, v), after: api.optsOf(tryState(r), Object.assign({}, v, { mood: "happy" })), cost: r.price,
      lines: [`<b>«${r.name}»</b> · ${SEC[r.sec].i} ${SEC[r.sec].n} · ${TIERS[r.tier].lab}`,
        r.covers && r.covers.length ? "Образ целиком: надевается сразу, снимает верх и низ" : "",
        hair ? "Цвет у причёски свой, как на картинке" : "",
        hair ? "Твоё навсегда — в Салоне → «Бьюти-процедуры» → «Причёски»" : "Твоё навсегда — в Гардеробе → «Мои вещи»"],
      run: () => {
        const S2 = ST(), x = BY[id];
        if (ownedR(x)) return;   // уже куплено (двойное нажатие, вторая вкладка) — второй раз не списываем
        if (myTier() < x.tier) return barAct("lock");
        if (L ? !api.spendLikes(x.price) : !api.spend(x.price)) return;
        if (hair) { S2.ownedBeauty.push("bHair:" + x.hair); S2.pick.bHair = x.hair; }
        else { if (!S2.items.includes(x.id)) S2.items.push(x.id); api.applyWear(S2, x.id, true); }
        tryId = "";
        api.saveNow();   // потратили валюту — сразу в сохранение и боту
        endTry(false);
        api.confetti(); api.haptic("success"); api.mood("sparkle", 2000);
        api.toast(hair ? "Куплено! Найдёшь в Салоне → Бьюти-процедуры → Причёски" : "Куплено! Найдёшь в Гардеробе → Мои вещи");
        api.redraw();
      },
    });
  }

  // ---------- нажатия в панели (game.js передаёт сюда data-act="gl…") ----------
  function act(a, v) {
    if (!api) return false;
    switch (a) {
      case "glTier": {
        const t = Number(v) || 1; if (t === tierSel) return true;
        tierSel = t; api.sfx("click"); refresh(); showGrid(); return true;
      }
      case "glSec": secSel[tierSel] = v; api.sfx("click"); refresh(); showGrid(); return true;
      case "glCard": {
        if (!BY[v]) return true;
        if (tryId === v) { drawBar(); return true; }
        api.sfx("pop"); api.haptic("light"); setTry(v); return true;
      }
      default: return false;
    }
  }
  // ушли со вкладки или открыли другой экран — примерка кончилась, Клава снова как есть
  function leave() {
    if (!on) return;
    on = false;
    document.body.classList.remove("gl-on");
    endTry(false);
    if (api) api.drawKlava();
  }
  function init(a) { api = a; window.addEventListener("resize", placeBar); }

  window.KlavaGlowShop = { init, panel, act, stage, leave, isOn: () => on, trying: () => tryId };
})();

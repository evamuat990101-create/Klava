(()=>{
const K=KlavaBody, H=KlavaArt.h, repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(""),pair=s=>s+K.MIR(s);
const scenes=['Сад сакуры','Сладкий Париж','Бал роз','Золото Версаля','Озеро желаний','Хрустальный трон','Звёздный водопад','Пряничный город','Новогодний салют'];
const tierScene=[1,1,1,2,2,3,3,0,0], ids=scenes.map((_,i)=>'luxbg'+i),old=KlavaScenes.svg;
KlavaScenes.LIST.unshift(...scenes.map((name,i)=>({name,id:ids[i],tier:tierScene[i],gem:i===8,price:i===8?100:1800+400*i,desc:i===8?'💎 Праздничный эксклюзив':i===7?'❄️ Новый год':['','🌸 Розовое сияние','🌟 Золотое сияние','💫 Божественное сияние'][tierScene[i]]})).reverse());
KlavaScenes.svg=(id,o)=>{
 const i=ids.indexOf(id);if(i<0)return old(id,o);
 const fireworks=i!==8||o?.still?'':repeat(3,k=>`<g transform="translate(${[74,325,199][k]} ${[159,126,63][k]})"><g stroke="${['#fff5a1','#fff','#fdb7f9'][k]}" stroke-width="2.3" stroke-linecap="round">${repeat(18,n=>`<path transform="rotate(${20*n})" d="M0 26V${n%2?58:44}"/>`)}<animateTransform attributeName="transform" type="scale" values="0;0;1;1.1" keyTimes="0;0.55;0.87;1" dur="4.5s" begin="-${1.5*k}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.55;0.71;1" dur="4.5s" begin="-${1.5*k}s" repeatCount="indefinite"/></g></g>`);
 return `<svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><image href="realms.png" x="${-404*(i%3)-2}" y="${-606*Math.floor(i/3)-3}" width="1212" height="1818" preserveAspectRatio="none"/>${fireworks}${o?.still?'':repeat(14,j=>`<path transform="translate(${(j*139+22)%398} ${(j*73+37)%590})" d="M0 -6 Q1 0 5 0 Q0 1 0 6 Q-1 0 -5 0Q0 -1 0 -6" fill="#fffada"><animate attributeName="opacity" values="0;1;0" dur="${2+j%4}s" begin="-${j*.37}s" repeatCount="indefinite"/></path>`)}</svg>`;
};
const colors=['fba6be e25f93 b43367 ff8ea1 b978c9 f8bcac f77fb6 e3a6ff b55983 f9c9dc','292139 453052 641736 282e59 453341 261f48 24272a 492272 321231 222b45','b8f2ec 769ade a4b6ff 52bac1 e2e7ff 9790cd 79d2ed 4c81ae ada4e8 d1faff','d8ae63 a36245 ffce93 a7937c e88454 f4ba40 c69b85 a97537 fcd787 ea966f','bf243e 14735e 9a1839 305886 319486 dc3c36 762c6a 114c45 b7334e db5745'].map(a=>a.split(' '));
const names=['Роза Пион Сакура Ирис Лилия Сирень Пудра Камелия Малина Орхидея','Тень Ночь Ворон Нуар Оникс Дымка Ежевика Затмение Тайна Бархат','Лёд Иней Облако Вьюга Лагуна Волна Снег Аврора Луна Туман','Мёд Закат Янтарь Луч Карамель Ваниль Шёлк Песок Манго Персик','Остролист Хвоя Рубин Хлопушка Гирлянда Куранты Омела Вишня Ель Пунш'].map(a=>a.split(' '));
const styles=['Сатин','Клетка','Жемчуг','Парча','Атлас','Вуаль','Звёзды','Ленты','Кристалл','Кружево'];
const royal=['','Фея пионов','Солнце Версаля','Богиня космоса'];
function register({BY,HAIR,DATA,boutique,collections,SECS}){
 const roots=Object.keys(HAIR);boutique.length=0;
 function add(t,s,g,i){
 const j=i%5,k=Math.floor(i/5),q=t||+(i>=30),id='lx'+t+'x'+g+'x'+i;
 const r={id,custom:true,t:'y',kind:'glow',tier:t,group:g,theme26:j,sec:s,slot:s==='look'?'dress':s==='jewel'?(k%2?'ears':'neck'):s,img:{parts:{}},i,q,
 name:names[j][k]+' · '+styles[(k*3+j+g+t)%10],cur:t||i>=30?'glitter':'likes',price:t?10+5*t+5*(k%3):i>=30?[10,15,20][i%3]:collections[g][2]+k*100};
 if(!t&&i>=35&&['top','bottom'].includes(s)){
    r.name=['Розовый бант','Гранат','Снежинка','Брызги шампанского','Рождество'][j];r.price=20;r.bare=true;r.under=false;
 }
 if(s==='hair'){
  const root=roots[i===49?[0,13,12,14][t]:(i+t*5)%roots.length];Object.assign(r,{root,hair:id,dome:HAIR[root].dome}); HAIR[id]=r;
 }
 if(s==='bottom'){r.bare=k%4!==1;r.under=k%4===1&&k>2}
 if(s==='look'&&i===49)Object.assign(r,{royal:true,price:500,name:royal[t],bg:ids[[0,2,3,5][t]],coif:'lx'+t+'x13x49',covers:['top','bottom','coat','shoes','legs','bag','eyes','hand','neck','ears','head','hacc']});
 BY[id]=r;(t?DATA:boutique).push(r);
 }
 'dress top bottom coat legs shoes bag jewel head hacc'.split(' ').forEach((s,g)=>{for(let i=0;i<40;i++)add(0,s,g,i)});
 for(let t=1;t<=3;t++)SECS.forEach(([s],g)=>{for(let i=49;i>=0;i--)add(t,s,g,i)});
}
const motifs=['M0 -44Q5 -5 37 0Q5 5 0 44Q-5 5 -37 0Q-5 -5 0 -44','M0 34C-74 -17 -24 -51 0 -21C24 -51 74 -17 0 34','M0 -42L33 -9 0 44 -33 -9Z','M0 0Q-70 -70 -39 10L-49 41 0 11 49 41 39 10Q70 -70 0 0','M0 -45L11 -13 45 -13 18 8 27 40 0 20 -27 40 -18 8 -45 -13 -11 -13Z','M0 -44Q28 -24 15 -14Q54 -15 39 11Q28 26 16 14Q23 48 0 42Q-22 48 -16 14Q-43 30 -45 0Q-42 -22 -15 -14Q-25 -34 0 -44'];
function art(r,ctx={}){
 const {i,tier:t,sec:s,slot,q,theme26:j}=r,k=Math.floor(i/5),a=(i*7+3*k+t*3+r.group)%11,u=(i+3*k+t+r.group)%6;
 const c=r.i===49&&t?['','#dc7199','#ce7134','#3740bc'][t]:'#'+colors[j][(k+t*3+r.group)%10],shade=n=>H.shade(c,n),deep=shade(-.48),hi=shade(.62),m=['#ffedd6','#fff1fa','#ffdc76','#bbffff'][q],id='lux'+H.gid(),f='url(#'+id+')',mesh='url(#'+id+'m)';
 const p=(d,b='none',e=deep,w=6,o=1)=>`<path d="${d}" fill="${b}" stroke="${e}" stroke-width="${w}" opacity="${o}" stroke-linejoin="round"/>`,dot=(x,y,R,b=m)=>`<circle cx="${x}" cy="${y}" r="${R}" fill="${b}"/>`;
 const gem=(x,y,z=1,n=u)=>`<g transform="translate(${x} ${y}) scale(${z})">${p(motifs[n],f,m,5)+dot(0,0,11,m)+dot(-2,-4,5,'white')}</g>`;
 let stops=[deep,c,hi,c,shade(-.29),c,hi,c,deep];if(q===3)stops.splice(5,2,'#ad90fa','#f8fdff');
 const pitch=48+u*10,pattern=(k+j+t)%6;
 let defs=`<defs><linearGradient id="${id}">${stops.map((b,h)=>`<stop offset="${h/8}" stop-color="${b}"/>`).join('')}</linearGradient><pattern id="${id}m" width="${pitch}" height="${pitch}" patternUnits="userSpaceOnUse" patternTransform="rotate(${[0,45,20,-30,0,7][pattern]})">${[dot(14,14,6)+dot(35,36,3),p('M0 0H110M0 0V110','none',m,12),p('M0 10 Q30 40 55 12T110 12','none',m,5),p('M12 0V110M24 0V110','none',m,5),gem(25,25,.42),p('M0 0L100 100M0 100L100 0','none',m,3)][pattern]}</pattern></defs>`;
 const fabric=d=>p(d,f,deep,8)+p(d,mesh,'none',0,.16+.085*q),pearl=(d,w=9)=>`<path d="${d}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="1 ${w*1.65}"/>`;
 const both=ctx.part==null,low=both||ctx.part==='low',up=both||ctx.part==='up';
 let out='';K.topReset();
 if(t===0&&i>=35&&(s==='top'||s==='bottom')){
    const top=s==='top';
    if(top&&!up)return '';
    const [left,right,cx]=top?[[0,321,165],[321,616,470],[616,926,770],[926,1217,1071],[1217,1536,1378]][j]:[[0,312,160],[312,623,470],[623,916,770],[916,1206,1067],[1206,1536,1374]][j];
    const scale=top?[1.4,1.46,1.39,1.38,1.36][j]:[1.9,1.76,2,1.67,1.92][j],sy=top?1.31:1.84,cy=top?141:556;
    const crop=top?340:406;

    const base=top?'':p('M261 1287Q390 1310 523 1287L563 1480H221Z',['#d8759f','#1f1b2c','#94bbe4','#c69361','#aa0928'][j],'none',0);
    return base+`<svg x="${392+(left-cx)*scale}" y="${top?929:1219}" width="${(right-left)*scale}" height="${crop*sy}" viewBox="${left} ${cy} ${right-left} ${crop}" preserveAspectRatio="none" overflow="hidden"><image href="festive.png" width="1536" height="1024"/></svg>`;
 }
 if(r.royal){
 const tile=`<svg x="-160" y="934" width="1104" height="1950" viewBox="${724*(t-1)} 0 724 724" preserveAspectRatio="none" overflow="hidden"><image href="royals.png" width="2172" height="724"/></svg>`;
 if(low)out+=fabric(K.topD({neck:'sweet',len:1325,fit:0,e:3}))+tile;
 if(up)out+=pair(pearl("M232 932Q277 820 318 854",12)+pearl("M221 948Q271 846 318 862",8));
 if(up)out+=K.clipTo('M-180 915H970V1280H-180Z',tile);
 }else{
 if(['dress','bottom','look'].includes(s)&&low){
 const trousers=s==='bottom'&&k%4===1,len=trousers?(k===1?1780:2680):[1740,2030,2450,2690,1880,2240,2790,1940,2300,2700][k]+(a-5)*13;
 const hem=206+a*15+q*23,rise=1250,shape=['flare','pencil','line','flare','line'][j];
 const d=trousers?K.pantsD({rise,len,ob:[7,12,11+a*2,10+a*7]}):K.skirtD({rise,len,hem,shape,hip:9+k*2,curve:18+a*3});
 let detail=repeat(5+a,h=>p(`M${283+h*215/(4+a)} 1254l${(h/(4+a)-.5)*hem*1.65-22} ${len-1190}h54Z`,h%2?'#fff':deep,'none',0,.15));
 detail+=repeat(1+q+(k%2),h=>p(`M-80 ${len-105-h*44} Q392 ${len+48-h*44} 865 ${len-105-h*44}`,'none',m,h?6:17));
 if(s==='look'||k%3===2)detail+=pair(p(`M392 1250Q315 ${len-200} -130 ${len}V1210Z`,f,m,12,.86));
 if(k%4===3||q>=2)detail+=repeat(2+q,h=>pair(p(`M392 ${1290+h*70} Q200 ${1580+h*120} 0 ${1380+h*90}`,'none',m,8)+gem(240,1430+h*90,.53,2)));
 if(q)detail+=repeat(q,h=>pearl(`M134 ${1310+h*57} Q392 ${1540+a*23+h*85} 650 ${1310+h*57}`,13));
 out+=fabric(d)+K.clipTo(d,detail)+K.clipTo(d,p('M180 1277H603','none',deep,48)+p('M180 1266H603','none',m,7))+gem(392,1281,.69+q*.16);
 }
 if(['look','dress','top','coat'].includes(s)&&up){
 const coat=s==='coat',neck=(coat?['deepv','v','high','crew','turtle']:['crew','v','square','sweet','cami','boat','turtle','offsh','scoop','high','deepv'])[coat?a%5:a];
 const len=coat?1220+k*66+j*24:s==='top'?1160+k*21:1266;
 const d=K.topD({neck,len,fit:coat?.8:.08,e:coat?23:8,back:ctx.back,flare:coat?32+a*5:0,bare:!coat&&a===2});
 const sleeve=K.sl((coat?['long','loose','bell']:['short','puff','elbow','cap','long','bell','loose'])[(i+t+k)%(coat?3:7)],{puff:(k%4)*10+q*6});
 if(!K.BUSTS[neck]&&(coat||a!==2))out+=K.sleeves(f,sleeve);
 let trim=pair(p('M239 966 Q340 1130 300 1400','none',m,6)+p('M280 986Q368 1120 348 1340','none',deep,4));
 if(coat)trim=p(`M392 804V${len}`,'none',deep,24)+pair(p('M233 856L368 1176L302 1024L318 1004Z',hi,m))+repeat(3+k,h=>dot(392,1040+h*57,11));
 if(q)trim+=repeat(q,h=>pearl(`M200 ${980+h*30}Q392 ${1190+h*41} 584 ${980+h*30}`,10));
 if(q>1||s==='look')trim+=pair(p("M210 944Q245 1088 385 1090Q272 1155 242 1290Q272 1140 329 1104Z",hi,m,4)+repeat(q+2,h=>gem(266+h*21,1032+h*11,.35,2)));
 out+=fabric(d)+K.clipTo(d,trim+p(`M80 ${len-18}H710`,'none',m,13))+gem(392,1060+a*4,.68+q*.16);
 }
 if(s==='legs'||s==='shoes'){
 const legs=s==='legs',y=1800+((i*131+t*53)%808),x=(K.bodyX(y)+K.innerX(y))/2;
 let one=legs?K.sockL(f,y,{rib:false,foot:true}):k%4===0?K.heelL(f,gem(317,2810,.55),{strap:hi}):k%4===1?K.sneakerL(c,hi,{stripe:m}):K.bootL(f,y,{sole:deep,chunky:k%2,heel:k%2===0,e:7+a});
 if(legs||k%4>1)one+=repeat(1+u%3,h=>p(`M${K.bodyX(y)+1} ${y+8+h*17}H${K.innerX(y)-1}`,'none',m,10))+gem(x,y+35,.5+.09*q)+repeat(q+1,h=>gem(312,2630-h*49,.28));
 else one+=gem(302,2760,.46+.09*q)+pearl('M278 2785Q310 2800 360 2775',7);
 if(legs)one+=repeat(3+q*2,h=>gem(308+14*Math.sin(h*3),y+65+(2550-y)*h/(3+q*2),.26+.035*u,(h+u)%6));
 if(!legs&&k%4>1)one+=repeat(2+q,h=>p(`M278 ${2590-h*44}l61 37m0 -37l-61 37`,'none',m,6));
 out+=pair(one);
 }
 if(s==='bag'){
 const x=650,y=1660+k*12,w=91+a*5,h=78+u*12;
 out+=p(`M${x-w+24} ${y} Q650 ${1250-k*12} ${x+w-24} ${y}`,'none',deep,19)+`<g transform="translate(650 ${y}) scale(${w/110} ${h/100})">`+fabric(['M-105 0H105L135 180H-135Z','M-112 0H112V95Q105 211 0 211Q-105 211 -112 95Z','M0 190C-255 35 -80 -72 0 13C80 -72 255 35 0 190','M-111 0Q0 -70 111 0L132 146Q0 205 -132 146Z','M-124 0H124V130H-124Z'][j])+p('M-105 0Q0 166 105 0Z',f,m)+gem(0,76,1.1)+repeat(q,h=>pearl(`M-89 60Q0 ${160+h*32} 89 60`,8))+'</g>';
 }
 if(s==='eyes')out+=pair(`<g transform="translate(260 415) scale(${.84+k*.02} ${.7+a*.05})">`+p(['M-112 -67Q-19 -112 97 -44Q121 82 -9 83Q-100 84 -112 -67Z','M-114 0A109 96 0 1 1 104 0A109 96 0 1 1 -114 0','M-142 -94L88 -46Q132 86 -27 88Z'][k%3],c,m,14,.63)+gem(-104,-50,.55)+'</g>')+p('M341 405Q392 375 443 405','none',m,14);
 if(slot==='neck')out+=repeat(q+1,h=>pearl(`M310 811Q392 ${942+13*a+38*h} 474 811`,9+k))+gem(392,887+a*6.5+q*19,.7+u*.08);
 if(slot==='ears')out+=pair(p(`M132 508v${65+k*12}`,'none',m,10)+gem(132,503,.5)+gem(132,573+k*12,.74+q*.17)+repeat(q,h=>dot(132,529+h*19,7)));
 if(s==='hand')out+=p('M132 1720L40 1300','none',deep,23)+p('M132 1720L40 1300','none',m,12)+repeat(3+k,h=>gem(40+83*Math.sin(h*6.28/(3+k)),1300+83*Math.cos(h*6.28/(3+k)),.96))+gem(40,1300,1.47);
 }
 if(s==='head'||s==='hacc'||s==='hair'){
 const y=Math.max(-52,ctx.dome?.top??r.dome?.top??42);
 let crown=p('M156 175Q392 -27 628 175','none',m,14);
 if(i===49&&t)crown+=p('M161 155L129 25L261 89L244 -28L343 54L392 -90L441 54L540 -28L523 89L655 25L623 155Q392 10 161 155Z',f,m,9)+gem(392,-40,.82,2);
 if(s==='head'&&k%3===1)crown+=fabric('M91 145Q72 -109 406 -70Q708 -50 689 145Q392 68 91 145Z')+gem(406,-70,1.6);
 else crown+=repeat(5+2*q,h=>{const z=h/(4+2*q)-.5;return gem(392+z*450,73+z*z*390,1.7-Math.abs(z)*1.7,(u+h)%6)});
 if(s==='head')out+=`<g transform="translate(0 ${y-42})">${crown}</g>`;
 else out+=`<g transform="translate(0 ${y-42})">${(k%2?pair:x=>x)(repeat(2+q,h=>gem(147+h*37,230-h*38,1.14-h*.14,(u+h)%6))+pearl(`M145 227Q94 291 129 ${326+a*12}`,11))}</g>`;
 }
 return out?defs+out:'';
}
window.Lux={register,art};
})();

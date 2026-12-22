// Maison ★20. Все координаты в системе KlavaBody. Одна выкройка для примерки, гардероба и топа.
window.Maison=(()=>{
const B=KlavaBody,{P,C,E,twin,MIR,clipTo,bodyX,armO,armI}=B
const each=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
const tones='e7eaff 282337 f36ba4 d1a378 9864e5 272458 86d5fe be173d ffaec6 ffe6b4 93dac9 551a46 f04b63 462c28 3065b0 101823 d4b0ff 941d36 f9e7ef fff8ed 63bed4 f2e1ff eaf3ff 172342 f3bd5a c198ec'.split(' ').map(c=>'#'+c)
const names='Лебединое озеро|Дикая кошка|Розовый алмаз|Ривьера|Крылья ириса|Полночь|Ледяная роза|Премьера|Кукольный дом|Серафима|Мятная опера|Чёрная орхидея|Камелия|Кофе в Париже|Сапфир|Папарацци|Пыльца фей|Гранат|Сакура|Солнечный шёлк|Афродита|Ангел роскоши|Королева бриллиантов|Императрица Вселенной|Богиня Сияния|Первый бал'.split('|')
const roots=[78,79,80,81,82,83,134,135,136,137,172,173,174,175,176,177,'nt240','nt241','nt242','nt243']
const rows=[],all={},add=r=>(all[r.id]=r,rows.push(r),r)
const slots=['dress','look','top','bottom','coat','shoes','bag','neck','hacc','hair']
const cuts=[
'Пачка|Бюстье|Шлейф|Болеро|Пуанты|Ракушка|Жемчуг|Перья',
'Футляр|Косуха|Скинни|Тренч|Ботфорты|Багет|Шипы|Ушки',
'Баллон|Бант|Воланы|Шубка|Лента|Сердце|Сердечко|Бант',
'Запах|Жилет|Палаццо|Пальто|Лоферы|Тоут|Цепь|Гребень',
'Лепестки|Фонарики|Солнце|Кимоно|Крылья|Мотылёк|Бабочка|Мотыльки',
'Русалка|Сеточка|Макси|Фрак|Звёзды|Полумесяц|Луна|Созвездие',
'Каскад|Водолазка|Плиссе|Дублёнка|Унты|Кристалл|Сосульки|Снежинки',
'С разрезом|Драпировка|Годе|Макси|Стилет|Конверт|Рубин|Роза',
'Колокол|Корсет|Мини|Бомбер|Мэри Джейн|Ридикюль|Бантики|Ленты',
'Облако|Туника|Тюль|Пелерина|Золото|Сфера|Нимб|Тиара'].map(x=>x.split('|'))
const short='Лебедь Пантера Алмаз Ривьера Ирис Ночь Лёд Дива Кукла Ангел Мята Орхидея Кораллы Мокко Сапфир Тень Фея Гранат Сакура Солнце'.split(' ')
const sceneNames=['Бал у озера','Подиум оникса','Розовый дворец','Вечер в Париже','Сад бабочек','Лунный балкон','Ледяной замок','Красная дорожка','Дом бантов','Золотой небосвод','Бриллиантовый дворец']
const scenes=sceneNames.map((name,i)=>({id:'m20sc'+i,tier:4,gem:true,name,desc:i===10?'Подарок к ★20':'Коллекция LUXURY',price:i===10?0:100+10*i}))
function catalog(BY,HAIR,DATA){
 for(let i=0;i<26;i++){
  for(const [j,key] of [...slots.entries()].reverse()){
   const special=i>=20,hidden=special&&key!=='look'
   if(hidden&&!['shoes','neck','hair','bag','hacc'].includes(key))continue
   let id='ym20'+key+i,slot=key==='look'?'dress':key,sec=key==='neck'?'jewel':key
   const r=add({id,slot,sec,i,tier:4,t:'y',kind:'glow',maison:true,cur:'glitter',img:{parts:{}},hidden,
    name:special?names[i]:j===1?names[i]:j===9?'Укладка · '+short[i]:cuts[i%10][j===0?0:j-1]+' · '+short[i],
    price:special?(i===25?0:[500,750,1000,1500,2000][i-20]):[50,100,30,30,50,30,30,30,30,50][j]+Math.round([100,150,40,40,50,40,50,70,50,50][j]*((i*7+j*3)%20)/95)*5})
   if(slot==='bottom'){r.under=![1,11,13,15,18].includes(i);r.bare=r.under}
   if(key==='hair'){r.root='y'+String(roots[i<20?i:[6,2,11,15,5,0][i-20]]).padStart(3,'0');r.hair=id;r.dome=HAIR[r.root].dome;HAIR[id]=r;DATA.push(r)}
   if(key==='look'){
    r.parts=['shoes','neck','bag','hacc'].map(k=>'ym20'+k+i)
    if(special)Object.assign(r,{sec:'legend',royal:true,coif:'ym20hair'+i,bg:'m20sc'+[0,4,6,5,9,10][i-20]})
    else { // собственный комплект аксессуаров, отдельный от витрины
     r.parts=r.parts.map((orig,k)=>{
      const sub=add({ ...all[orig],id:'ym20set'+k+'_'+i,hidden:true,name:names[i]+' ✦',variant:true })
      return sub.id
     })
    }
   }
  }
 }
 for(let i=0;i<20;i++)add({id:'ym20wand'+i,i,sec:'hand',slot:'hand',tier:4,t:'y',kind:'glow',maison:true,week:Math.floor(i/5),name:'Жезл · '+short[i],price:45+5*(i%5),cur:'glitter',img:{parts:{}}})
 for(let i=0;i<5;i++)add({id:'ym20queen'+i,i,slot:'head',sec:'head',tier:4,t:'y',kind:'glow',maison:true,hidden:true,name:'Корона · '+['Лёд','Роза','Аметист','Изумруд','Янтарь'][i],price:0,cur:'glitter',img:{parts:{}}})
 Object.assign(BY,all)
}
const ink='#412938',white='#fffaf4'
let serial=0
const shade=(c,p)=>KlavaArt.shade(c,p)
function render(r,ctx={}){
 let {slot,i}=r
 if(slot==='head'){
  const y=Math.max(-161,(ctx.dome?.top??0)-129)
  return '<g transform="translate(247 '+y+') scale(2.42)">'+crown('',i).replace(/^<svg[^>]+>/,'').replace('</svg>','')+'</g>'
 }
 const set=r.sec==='look'||r.sec==='legend'||r.variant, n=i+(set?7:0),k=n%10,a=tones[i],b=[1,3,5,7,9].includes(i%10)?'#ffd382':'#fff3dc',z=shade(a,-.46),l=shade(a,.56),contrast=i%2?'#fce0a0':'#ffffff'
 const uid='mfx'+(++serial),url='url(#'+uid+')',metal='url(#'+uid+'m)'
 const grad=(id,arr)=>'<linearGradient id="'+id+'">'+arr.map((x,j)=>'<stop offset="'+j/(arr.length-1)+'" stop-color="'+x+'"/>').join('')+'</linearGradient>'
 const defs='<defs>'+grad(uid,[z,a,l,a,z,a,l,a,z])+grad(uid+'m',['#a66034','#fff6c4','#e8a65c','#fff','#ae683e'])+'</defs>'
 const at=(x,y,s,g,rot=0)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+s+')">'+g+'</g>'
 const line=(d,c=b,w=6,attr='')=>P(d,'none',c,w,attr)
 const chain=(d,w=9)=>line(d,ink,w+2,'stroke-dasharray="1 '+(w+4)+'"')+line(d,b,w,'stroke-dasharray="1 '+(w+4)+'"')
 const gem=(x,y,s)=>at(x,y,s,P('M0 -30L23 0L0 32L-23 0Z',a,b,5)+P('M0 -29L0 4L-20 0',white,'none')+P('M0 4L22 0L0 29',z,'none')+C(6,-5,4,'white','none'))
 const star=(x,y,s)=>at(x,y,s,P('M0 -28Q3 -2 23 0Q2 3 0 28Q-4 2 -23 0Q-2 -3 0 -28',white,b,2))
 const fan=(n,g)=>each(n,j=>at(0,0,1,g,360*j/n))
 const motif=(x,y,s,j=i%10,rot=0)=>{
 let g
 switch(j){
 case 0:g=each(5,t=>at(0,0,1,P('M0 6Q-26 -35 0 -83Q26 -32 0 6',white,z,3)+line('M0 0V-62',l,3),t*26-52));break
 case 1:g=fan(4,P('M-13 -14L0 -64L13 -14',metal,ink,3));break
 case 2:g=P('M0 46C-95 -22 -30 -69 0 -30C30 -69 95 -22 0 46',url,b,6);break
 case 3:g=E(0,0,43,35,'none',metal,16)+E(0,0,29,24,'none',ink,3);break
 case 4:g=each(2,t=>'<g transform="scale('+(t?-1:1)+' 1)">'+P('M0 0C85 -120 101 -23 35 5C94 32 25 78 0 3',url,b,5)+line('M0 0L52 -36M0 0L34 31',b,4)+'</g>');break
 case 5:g=P('M19 -60A61 61 0 1 0 60 24Q-21 42 19 -60',metal,ink,3);break
 case 6:g=fan(6,line('M0 0V-66M-15 -51L0 -37L15 -51',white,8));break
 case 7:g=fan(7,E(0,-27,22,32,url,z,3))+fan(5,E(0,-14,14,20,a,b,2));break
 case 8:g=B.bowAt(0,-8,1.7,a);break
 default:g=fan(8,P('M0 0Q-30 -39 0 -73Q30 -39 0 0',metal,ink,3))
 }
 return at(x,y,s,g+gem(0,0,.86)+star(13,-14,.6),rot)
 }
 const shine=(d,y,h)=>clipTo(d,each(21,j=>star(120+(j*137)%550,y+(j*97)%h,.17+(j%5)*.09)))
 const necks=['sweet','square','offsh','deepv','scoop','cami','high','v','straight','boat']
 function bodice(coat=false){
  const v=coat?(n+3)%10:n>=10&&i<20?[6,7,0,1,3,9,5,2,4,8][k]:k,neck=coat?['v','high','boat','deepv','turtle'][n%5]:necks[v]
  const len=coat?[1190,1650,1330,1910,1470,1710,1260,2060,1145,1370][k]+(n%3)*32:slot==='top'?[1180,1330,1120,1370,1200,1160,1360,1270,1155,1425][k]:1280
  const e=coat?24+n%4*6:slot==='top'?8+n%4*4:8
  const d=B.topD({neck,len,e,fit:coat?(n%3)*.34:.08,flare:coat?20+12*(n%5):slot==='top'&&v===9?45:0,back:ctx.back})
  let g=P(d,url,ink,8)+silk(d,122,826,540,len-800,i,coat?.9:.75),detail=''
  const sleeve=coat?['long','loose','bell','long','elbow'][n%5]:['','cap','','short','puff','','long','bell','','elbow'][v]
  if(sleeve){
   let opt=B.sl(sleeve,{puff:coat?14+13*(n%4):v===4?53:n>=10?18:2,cuff:metal,cuffH:18+10*(n%5),e0:e+2})
   if(coat)opt.e1+=18
   g+=B.sleeves(url,opt)
   let y=opt.end-opt.cuffH/2
   g+=twin(gem((armI(y)+armO(y))/2,y,.55))
  }
  if(coat){
   detail=line('M392 821V2150',metal,14)+each(Math.max(1,Math.floor((len-963)/94)),j=>C(392,1020+94*j,12,b,ink,4))
   if(n%3!==2)detail+=twin(P('M302 813L225 995L288 1000L246 1058L392 1240Z',n%3?z:l,ink,5))
   else detail+=each(8,j=>line('M130 '+(930+j*93)+'q262 88 524 0',z,9))
   if(len>1450)detail+=twin(P('M205 1330L339 1368L331 1425L204 1399Z',z,b,6))
  }else{
   detail=[twin(line('M290 944Q350 1045 321 1290',metal,10)),twin(line('M225 964L522 1233',b,22)),P('M185 967L603 1122L604 966L207 1117Z',l,z,5),twin(P('M315 831L258 951L392 1095Z',b,z,4)),chain('M203 940Q392 1170 581 940'),each(4,j=>line('M206 '+(966+j*49)+'q165 184 372 -8',b,7)),each(9,j=>line('M'+(232+j*40)+' 860v521',z,3)),P('M224 919Q340 1150 620 1157L590 996Q373 1105 224 919',l,z,5),each(4,j=>line('M343 '+(1000+j*36)+'l98 35m0 -35l-98 35',b,8)),twin(line('M218 883Q357 985 392 1322',metal,20))][v]
  }
  g+=clipTo(d,detail+line(d,b,10))+shine(d,875,len-875)
  if(len>=1260)g+=clipTo(d,B.waistband(1212,43,metal,e+50))
  g+=motif(coat?392:v%2?489:392,coat?1100:v%2?1002:1058,coat?.67:v===2?1.35:.8,i%10)
  if(coat&&[0,2,6,9].includes(k))g+=twin(each(7,j=>plume(235+j*23,957+j*17,.63,-18-j*3)))
  if(!coat&&[2,7,8].includes(i%10))g+=twin(each(3,j=>motif(241+j*31,989+j*22,.72-j*.08,7)))
  if(!coat&&[3,5,9].includes(i%10))g+=motif(484,Math.min(1219,len-25),1.4,8)
  if(!coat&&[4,6].includes(i%10))g+=twin(motif(209,948,1,i%10))
  if(n>=10&&!coat)g+=chain('M253 1092Q395 1195 531 1092',8)
  return g
 }
 // Дополнительные слои. Текстура всегда внутри геометрии выкройки.
 function silk(d,x,y,w,h,j,opacity=.76){
  j=[0,1,2,3,4,5,6,7,8,0,6,1,7,3,5,1,4,7,8,0,6,0,6,5,1,4][j]
  return clipTo(d,'<svg style="width:'+w+'px;height:'+h+'px" opacity="'+opacity+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" viewBox="'+(j%3*400+7)+' '+(Math.floor(j/3)*400+7)+' 386 386" overflow="hidden"><image href="maison-silk.png" width="1200" height="1200" preserveAspectRatio="none"/></svg>')
 }
 function plume(x,y,s,t){
  return at(x,y,s,P('M0 0Q-69 -96 -13 -220Q51 -130 0 0',l,z,4)+line('M0 -1Q-9 -73 -13 -188',b,5)+each(7,j=>line('M-8 '+(-25-j*22)+'l-19 -31m19 31l23 -40',white,3)),t)
 }
 function finish(len,w,mode){
  let s=''
  const edge=(y,W,h,j)=>{
   let d='M'+(392-W+38)+' '+(y-h)+'Q392 '+(y-h+48)+' '+(392+W-38)+' '+(y-h)+'L'+(392+W)+' '+y+each(10,q=>'q-'+W/10+' '+(35+Math.sin(q)*16)+' -'+W/5+' 0')+'Z'
   return P(d,url,z,7)+silk(d,392-W,y-h-5,W*2,h+42,i,.88)+chain(d,6)
  }
  if([0,6,8,12,16,18].includes(mode)||i===21||i===25){
   const layers=mode===8?2:3
   for(let j=0;j<layers;j++)s+=edge(len-j*(len-1380)/layers,w*(1-j*.16),Math.round((len-1360)/layers)+36,j)
  }
  if([3,7,11,13,19].includes(mode)||i===20){
   let d='M251 1251Q177 1489 '+(368-w)+' '+(len-83)+'Q303 '+(len-170)+' 539 1307L517 1253Z'
   s+=P(d,url,z,6)+silk(d,368-w,1248,w+184,len-1239,i)+chain(d,8)
   s+=each(4,j=>motif(250-j*9,1353+j*79,1-j*.09,7))
  }
  if([4,9,14].includes(mode)||i===22||i===24){
   s+=twin(each(3,j=>{let d='M255 1263Q'+(320-w+j*84)+' 1455 '+(360-w+j*98)+' '+(len-125-j*67)+'Q'+(410-j*34)+' '+(len-300)+' 392 1269Z'
   return P(d,url,z,5)+silk(d,300-w,1263,w+104,len-1260,i,.68)+chain(d,6)}))
  }
  if(mode===5||mode===17)s+=edge(len,w,164,0)+edge(len-126,w-68,120,0)
  if(i===0||i===10||i===21)s+=twin(each(6,j=>plume(260+j*25,1325,.98,-130-j*8)))
  if(i===23||i===24)s+=each(7,j=>motif(142+83*j,len-130+Math.sin(j*.54)*60,.8+j%2*.39,i===23?5:9))
  return s
 }
 function skirt(){
  const pants=slot==='bottom'&&[1,3,11,13,15,18].includes(i)
  const mode=slot==='bottom'?i:(set?[3,4,18,1,17,8,19,12,2,14,13,9,5,11,7,0,16,10,6,15][i]??n%20:n%20)
  const len=pants?[2520,2630,1920,1780,2390,2110][[1,3,11,13,15,18].indexOf(i)]:i>=20?[2470,1940,2690,2300,2620,1760][i-20]:[1680,1880,1790,2220,1990,2670,2140,2510,1810,2380,2170,2460,1720,1950,2330,1900,2580,2110,1830,2620][mode]-(slot==='bottom'?35:0)
  const w=i>=20?[344,431,452,408,465,351][i-20]:[399,200,335,267,383,352,335,300,318,440,305,260,309,285,415,228,400,343,400,370][mode]
  let d,details='',overlay=''
  const rise=slot==='bottom'?1205:1240, h=len-rise
  if(pants)d=B.pantsD({rise,len,ob:[12,16,12+i,14+4*i],ib:[6,9,10,17],hemOut:i===3?85:i*2})
  else if(mode===5||mode===17)d='M255 1240Q180 1460 215 1720Q233 '+(len-328)+' '+(392-w)+' '+len+'Q392 '+(len+83)+' '+(392+w)+' '+len+'Q550 '+(len-328)+' 569 1720Q604 1460 529 1240Z'
  else if(mode===2||mode===8||mode===12||mode===18)d='M253 '+rise+'Q'+(335-w*1.5)+' '+(len-130)+' '+(443-w)+' '+len+'Q392 '+(len+74)+' '+(341+w)+' '+len+'Q'+(449+w*1.5)+' '+(len-130)+' 531 '+rise+'Z'
  else d=B.skirtD({rise,len,hem:w,hip:19,shape:mode===1?'pencil':w>300?'flare':'a',curve:25})
  if(pants)details=twin(line('M235 1270Q199 1655 222 2700',metal,19)+P('M200 1310L329 1364L297 1469H191',z,b,5))
  else {
   const folds=[6,9,13,17,21][mode%5]
   details+=each(folds,j=>{
    const t=(j+.5)/folds-.5,x=392+t*w*2
    return P('M'+(392+t*252)+' '+rise+'L'+(x-w/folds)+' '+(len+80)+'H'+(x+w/folds*.6)+'Z',j%2?white:z,'none',0,'opacity=".23"')
   })
   if([0,2,6,9,12,14,16,18].includes(mode)||i>=20){
    const tiers=i>=20?4:2+mode%3
    details+=each(tiers,j=>{
     let y=len-(j+1)*h/(tiers+1)
     let path='M-140 '+y+each(7,q=>'q76 '+(40+mode*3)+' 152 0')
     return line(path,z,19)+line(path,l,12)+chain(path,6)
    })
   }else if(mode%3===1)details+=P('M549 1220Q280 1450 155 '+len+'L-150 '+len+'V1220Z',z,b,9,'opacity=".65"')
   else details+=each(4,j=>chain('M90 '+(1370+j*76)+'Q350 '+(len+280-j*55)+' 741 '+(1330+j*40),8))
   if(mode===4||mode===9||mode===14||i===21)overlay=twin(each(3,j=>P('M392 1255Q'+(105-j*20)+' 1370 '+(103+j*101)+' '+(len-170+j*50)+'Q392 1510 392 1255',j%2?l:url,b,6,'opacity=".85"')))
   if(mode===7||mode===3||mode===13||mode===17)overlay=P('M256 1254Q299 1476 609 '+(len-195)+'Q421 '+(len-39)+' 162 '+(len-187)+'Q118 1630 256 1254',url,b,6)
   if(n>=10)overlay+=each(5,j=>motif(266+j*63,1310+Math.sin(j*.8)*75,.49,i%10))
  }
  return P(d,url,ink,9)+silk(d,-120,rise,1024,h+52,i,pants?.32:.85)+clipTo(d,details+line(d,metal,18)+overlay)+shine(d,1300,h)+(pants?"":finish(len,w,mode))+B.waistband(rise,44,metal,7)+gem(392,rise+23,1)
 }
 let g=''
 if(slot==='dress'){
  if(ctx.part!=='up')g+=skirt()
  if(ctx.part!=='low')g+=bodice()
 }else if(slot==='top'||slot==='coat'){if(ctx.part!=='low')g=bodice(slot==='coat')}
 else if(slot==='bottom')g=skirt()
 else if(slot==='shoes'){
  const y=i===21?2700:i===22?2750:[2710,1830,2535,2690,2760,2260,2120,2700,2740,2420,1990,2670,2720,2380,2590,2085,2730,2470,2640,1890][n%20]
  let shoe=y<2600?B.bootL(a,y,{chunky:k%2===0,heel:k%2===1,e:7+2*k,sole:z}):[0,3,8,11,18].includes(n%20)?B.flatL(a,{strap:k!==3}):i===21||k===4||k===7||k===2?B.heelL(a,'',{strap:k!==4}):B.sneakerL(a,z,b,{hi:k===9,chunky:true})
  if(y<2600)shoe+=line('M'+(bodyX(y)-7)+' '+(y+6)+'Q307 '+(y+36)+' '+(B.innerX(y)+6)+' '+(y+6),metal,15)+each(Math.floor((2640-y)/80),j=>line('M274 '+(y+54+j*80)+(n%2?'l62 46m0 -46l-62 46':'q33 30 66 0'),b,7))
  if([0,12,16].includes(n%20))shoe+=each(3,j=>line('M'+(bodyX(2520+j*61))+' '+(2520+j*61)+'l78 60m0 -60l-78 60',a,13))
  g=twin(shoe+motif(309,y<2600?y+45:2805,.63)+star(283,2819,.6))
 }else if(slot==='hand'){
  let size=1.21+(i%3)*.18
  g=at(132,1596,1,line('M0 138V-260',ink,23)+line('M0 138V-260',metal,14)+gem(0,138,.74)+(i>9?E(0,-275,88,90,'none',metal,10):'')+motif(0,-269,size)+each(3,j=>gem(0,-118-j*31,.53))+star(-45,-194,.8),-20)
 }else if(slot==='bag'){
  const shape=n%20>=10?['M-104 -79Q-148 104 0 119Q148 104 104 -79Z','M-123 0L-71 -85H71L123 0L71 85H-71Z','M-91 -101H91L112 124H-112Z','M-120 -90L-76 94H76L120 -90Z','M-140 -39L-96 -78H102Q149 38 97 89H-70Z','M-120 0Q-60 -135 70 -67L125 -130L120 91H-80Z','M0 -106L113 0L0 112L-113 0Z','M-109 -115H108V0Q0 212 -109 0Z','M-79 -50Q-161 -116 -125 -3Q-148 126 0 94Q150 120 122 0Q158 -125 71 -50Z','M-93 -66H93L104 119L0 80L-104 119Z'][k]:['M-122 34Q-138 -88 -39 -75L0 -42Q118 -141 127 18Q104 135 0 99Q-87 128 -122 34','M-142 -55H142V65H-142Z','M0 117C-288 -46 -64 -173 0 -71C65 -173 288 -46 0 117','M-93 -95H93L136 104H-136Z','M0 0C-184 -236 -163 10 -77 10C-172 99 -21 146 0 12C21 146 172 99 77 10C163 10 184 -236 0 0','M-137 -85Q-6 13 137 -85C136 142 -124 142 -137 -85','M0 -107L128 -17L80 96H-80L-128 -17Z','M-132 -75H132V81H-132Z','M-65 -91H65C221 131 -218 131 -65 -91','M-114 0A114 105 0 1 0 114 0A114 105 0 1 0 -114 0'][k]
  const h=1660+35*(n%4),s=n%20>=10?.78:.96
  g=at(653,h,s,line('M-85 -30Q0 -'+(2*(h-1540)/s)+' 85 -30',ink,16)+line('M-85 -30Q0 -'+(2*(h-1540)/s)+' 85 -30',metal,10)+P(shape,url,ink,9)+silk(shape,-150,-120,300,250,i,.63)+clipTo(shape,n%20>=10?each(9,j=>line('M-170 '+(j*40-240)+'l330 220m0 -220l-330 220',b,3)):line('M-136 -54Q0 62 136 -54',metal,10))+motif(0,5,.66,i%10))
 }else if(slot==='neck'){
  let end=881+(n%6)*24
  g=each(1+(n%3),j=>{let d='M319 822Q392 '+(end*2-822-j*42)+' 465 822';return n%2?chain(d,13):line(d,ink,13)+line(d,metal,9)})+motif(392,end,.64+i%4*.1)
  if(n%20>=10)g+=twin(each(3,j=>gem(332+17*j,end-15+j*14,.48)))
 }else if(slot==='hacc'||slot==='hair'){
  const hair=slot==='hair',y=ctx.dome?.top??r.dome?.top??0
  const m=motif(0,0,hair?.67:1.15,i%10)
  const band=chain('M83 271Q395 -220 701 271',15)
  const parts=[twin(at(127,191,1,m,-34)),at(570,128,1.3,m,26),band+at(392,29,1,m),each(4,j=>at(105+j*39,235-j*46,.62,m)),twin(at(146,130,1,m)+at(93,226,.56,m)),band+twin(at(121,212,.8,m)),at(392,56,1.36,m),at(118,245,1.23,m,-29),twin(at(178,89,1,m,-15)),band+each(5,j=>at(182+j*105,41+Math.pow(j-2,2)*22,.72,m))][(k+(hair?4:0))%10]
  g=at(392,y+(i===17?79:38),i===17?.72:.9,'<g transform="translate(-392 0)">'+parts+'</g>',n%20>=10?5:0)
 }
 if(r.royal&&ctx.part!=='low')g+='<g class="m20dust m20fx'+i+'">'+each(18,j=>star(j%2?8+j*6:767-j*6,920+j*84,1+j%3*.31))+'</g>'
 return g?defs+g:''
}
function hair(r,base){
 const wrap=(fn,decor)=>c=>fn(c)+(decor?render(r):'')
 return {...base,front:wrap(base.front,true),view:wrap(base.view,true)}
}
function thumb(r,hairX){
 let h=r.slot==='hair'?hairX(r.id):null
 const box={head:'212 -181 360 300',hand:"-140 1120 400 660",dress:'-115 800 1014 2000',top:'73 805 638 650',bottom:'-93 1170 970 1540',coat:'40 800 704 1350',bag:'490 1470 316 430',hacc:'-20 -105 824 577',neck:'240 764 304 310',hair:'-177 -188 1138 1550',shoes:'170 1770 444 1130'}
 let v=box[r.slot]
 if(r.slot==='shoes'&&![1,5,6,10,15,19].includes((r.i+(r.variant?7:0))%20))v='155 2270 474 650'
 return '<svg width="100%" height="100%" viewBox="'+v+'">'+(h?h.back('')+h.front(''):render(r))+'</svg>'
}
const stones=['#70d9ff','#fe6aa7','#a584ff','#2addac','#ffa641']
function crown(cls='',j=0){
 const color=stones[j]||stones[0],id='queen'+(++serial)
 return '<svg class="m20c '+cls+'" viewBox="0 0 120 83" aria-label="Корона Сияния 20">'+
 '<defs><linearGradient id="'+id+'" x2=".3" y2="1"><stop stop-color="#fff"/><stop offset=".38" stop-color="#fff0aa"/><stop offset=".57" stop-color="#efa339"/><stop offset=".78" stop-color="#fff8d4"/><stop offset="1" stop-color="#c57b35"/></linearGradient></defs>'+
 each(2,q=>'<g transform="'+(q?'translate(120 0) scale(-1 1)':'')+'">'+P('M41 70Q8 68 6 45L19 50Q3 37 3 20Q18 36 36 34L52 70','#fbfcff','#674070',3)+P('M38 68L21 13L46 39L60 10L60 71Z','url(#'+id+')','#674070',3)+C(21,13,5,color,'#614160',3)+'</g>')+
 P('M28 60L60 66L92 60L90 74Q60 82 30 74Z','url(#'+id+')','#63344d',3)+P('M60 5L81 42L60 70L39 42Z',color,'#673b64',4)+P('M60 8L60 40L42 42Z','#fff','none')+P('M60 40L77 42L60 65Z','#533679','none',0,'opacity=".5"')+each(2,j=>C(36+j*48,68,4,color,white,2))+'<g class="m20dust">'+P('M74 2L77 13L89 17L77 20L74 31L71 20L59 17L71 13',white,'#e7ad49',1)+'</g></svg>'
}
function wings(r){
 if(!r?.maison||!r.royal||r.i===25)return ''
 const n=r.i-20,c=['#91f4ef','#ffffff','#e4f2ff','#8276df','#ffcd54'][n]
 let out=each(6,j=>{
  let x=-103+j*8,y=614+j*153+n*22
  return P('M334 1130Q38 '+(y+340)+' '+x+' '+y+'Q198 '+(y+90)+' 334 1130Z',j%2?white:c,'#ae865d',6)+P('M300 1082L'+(x+29)+' '+(y+70),'none',c,10)
 })
 return twin('<g opacity=".93">'+out+'</g>')
}
function gift(s){
 if(!(s.stars>=20)||!all.ym20look25)return
 const r=all.ym20look25
 for(const id of [r.id,...r.parts,...stones.map((_,j)=>"ym20queen"+j)])if(!s.items.includes(id))s.items.push(id)
 if(!s.ownedScenes.includes(r.bg))s.ownedScenes.push(r.bg)
 if(!s.ownedBeauty.includes('bHair:'+r.coif))s.ownedBeauty.push('bHair:'+r.coif)
}
function equip(s,r){
 s.wear={dress:r.id};s.pick.acc={}
 for(const id of r.parts){
  if(!s.items.includes(id))s.items.push(id)
  s.wear[all[id].slot]=id
 }
 if(r.coif){
  if(!s.ownedBeauty.includes('bHair:'+r.coif))s.ownedBeauty.push('bHair:'+r.coif)
  s.pick.bHair=r.coif;s.scene=r.bg
  if(!s.ownedScenes.includes(r.bg))s.ownedScenes.push(r.bg)
 }
}
const old=KlavaScenes.svg
KlavaScenes.LIST.push(...scenes)
KlavaScenes.svg=(key,opt)=>{
 const i=scenes.findIndex(x=>x.id===key)
 if(i<0)return old(key,opt)
 const wrap=g=>'<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">'+g+'</svg>'
 if(i<9)return wrap('<image href="maison.png" preserveAspectRatio="none" x="'+(-4-i%3*408)+'" y="'+(-4-Math.floor(i/3)*408)+'" width="1224" height="1224"/>')
 return wrap('<image href="maison-palace.png" preserveAspectRatio="none" x="'+(i===9?-3:-409)+'" y="-3" width="812" height="406"/>')
}
const week=()=>Math.floor((Date.now()-Date.UTC(2026,11,20,21))/604800000)
const available=r=>r.week==null||r.week===((week()%4)+4)%4
const remains=()=>{
 const minutes=Math.ceil((Date.UTC(2026,11,20,21)+(week()+1)*604800000-Date.now())/60000)
 return Math.floor(minutes/1440)+' д. '+Math.floor(minutes%1440/60)+' ч. '+minutes%60+' мин.'
}
return {wings,available,week,remains,catalog,rows,all,render,hair,thumb,crown,gift,equip,stones}
})()

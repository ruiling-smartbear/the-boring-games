import {drawArt,drawBackdrop} from './assets.js';
import {FRUITS,MERGE_RADII} from './office-core.js';

const INK='#293b52';
function box(c,x,y,w,h,r,fill,outline=INK,line=2){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=line;c.stroke();}}
function ellipse(c,x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function label(c,text,x,y,size=16,color=INK,align='center'){if(y>=330)return;c.fillStyle=color;c.font=`700 ${size}px "Trebuchet MS","PingFang SC",sans-serif`;c.textAlign=align;c.fillText(text,x,y);}
function bubble(c,x,y,w,text,fill='#fff6d6',size=15){box(c,x-w/2,y-24,w,36,12,fill,INK,2);label(c,text,x,y,size);}
function fallbackPerson(c,x,y,boss=false){ellipse(c,x,y-28,23,25,boss?'#ebad86':'#f4c5a3');box(c,x-34,y-8,68,75,18,boss?'#4c6e9f':'#f5c758');ellipse(c,x-8,y-30,2,3,INK);ellipse(c,x+8,y-30,2,3,INK);}
function backdrop(c,key,w,a,b){const g=c.createLinearGradient(0,0,0,360);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,360);drawBackdrop(c,key,0,0,w,360);}
function balloon(c,b,t,brag=false){
  const scale=brag?Math.min(1,.5+b.age*.7):1,r=b.r;
  c.save();c.translate(b.x,b.y);c.scale(scale,scale);
  c.strokeStyle='#59677388';c.lineWidth=1.2;c.beginPath();c.moveTo(0,r*1.05);c.bezierCurveTo(8,r+17,-6,r+27,2,r+40);c.stroke();
  c.fillStyle=b.color;c.strokeStyle=INK;c.lineWidth=2;
  if(brag&&b.shape==='cow'){
    if(!drawArt(c,'cow-balloon',-r*1.35,-r*.86,r*2.7,r*1.9)){ellipse(c,0,0,r,r*.8,'#fff9df');ellipse(c,-r*.6,0,r*.35,r*.3,'#eaa5a7');ellipse(c,-r*.5,-r*.65,6,12,'#f5d295');ellipse(c,r*.5,-r*.65,6,12,'#f5d295');}
    box(c,-r*1.15,-r*1.44,r*2.3,33,8,'#fff9e9',INK,1.5);
  }else if(brag&&b.shape==='speech'){
    box(c,-r*1.22,-r*.8,r*2.44,r*1.6,13,b.color);
    c.beginPath();c.moveTo(r*.4,r*.8);c.lineTo(r*.75,r*1.13);c.lineTo(r*.64,r*.75);c.fill();c.stroke();
  }else if(brag&&b.shape==='burst'){
    c.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,rad=r*(i%2?.91:1.25);i?c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad):c.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);}c.closePath();c.fill();c.stroke();
  }else if(brag&&b.shape==='pancake'){
    ellipse(c,0,5,r*1.25,r*.7,'#d59655');c.stroke();ellipse(c,0,-2,r*1.25,r*.65,'#ffda88');c.stroke();box(c,r*.45,-r*.64,13,10,2,'#fff1ae',null);
  }else{
    ellipse(c,0,0,r,r*1.13,b.color);c.stroke();ellipse(c,-r*.35,-r*.37,r*.14,r*.27,'#ffffff80');
    c.fillStyle=b.color;c.beginPath();c.moveTo(0,r*1.08);c.lineTo(-4,r*1.23);c.lineTo(5,r*1.23);c.closePath();c.fill();c.stroke();
  }
  if(brag){const chars=[...b.label],font=Math.min(13,r*.32),cy=b.shape==='cow'?-r*1.04:3;if(chars.length>5){label(c,chars.slice(0,5).join(''),0,cy-6,font);label(c,chars.slice(5).join(''),0,cy+10,font);}else label(c,b.label,0,cy+2,font);}
  else if(b.tough)label(c,'★',0,6,21,'#fff9cc');
  c.restore();
}
function slack(c,g,w){
  backdrop(c,'office-break',w,'#b8e0d5','#ffcd9d');
  const x=w*.37,y=222,watch=g.bossPhase==='watch',warning=g.bossPhase==='warning';
  // The physical desk, bouncing fish and monitor are part of the toy-like scene.
  c.save();c.translate(x,y);c.rotate(g.held&&!watch?Math.sin(g.t*12)*.025:0);
  if(!drawArt(c,'office-worker',-82,-98,164,164))fallbackPerson(c,0,-20);c.restore();
  box(c,x-106,271,212,48,10,'#e7a87c');box(c,x-86,307,15,47,3,'#b6795e');box(c,x+71,307,15,47,3,'#b6795e');
  box(c,x-54,230,103,60,6,g.held?'#80d9c5':'#acc7dd');
  if(g.held){label(c,'摸～鱼～',x-2,259,16);ellipse(c,x+10,276,9,6,'#ffb1ba');}
  else{for(let i=0;i<3;i++)box(c,x-43,241+i*10,58+i*8,3,1,'#e8f2f7',null);}
  box(c,x-8,291,20,5,2,INK,null);
  if(g.held&&!watch){for(let i=0;i<3;i++){const fy=200-i*22-Math.sin(g.t*6+i)*7;ellipse(c,x-87-i*9,fy,9,5,['#ffcc77','#ff9caa','#76bbd2'][i]);c.fillStyle='#ffcc77';c.beginPath();c.moveTo(x-81-i*9,fy);c.lineTo(x-74-i*9,fy-5);c.lineTo(x-74-i*9,fy+5);c.fill();}}
  const bx=w-78;
  box(c,bx-49,123,92,177,5,'#805f67');box(c,bx-39,132,72,166,3,watch?'#ffe2a4':'#b4b3c6');
  if(watch||warning){
    c.save();c.translate(bx,watch?215:235);if(warning)c.globalAlpha=.65;
    if(!drawArt(c,'bragging-boss',-60,-89,120,147))fallbackPerson(c,0,0,true);c.restore();
    bubble(c,bx-12,100,warning?114:102,warning?'谁在摸鱼？':'我看看！',warning?'#ffe79f':'#ffb8a7',14);
  }else bubble(c,bx-6,103,100,'开会去了','#d7e9f2',13);
  const safe=g.bossPhase==='away';
  bubble(c,w*.44,84,Math.min(214,w*.52),warning?'快松手！老板回头了':watch?'老板正在盯着你':g.held?'摸鱼使我快乐':'按住，摸一条鱼',safe?'#e4f7ce':warning?'#ffe49a':'#ffc4b1',w<500?13:15);
  const mx=20,mw=Math.min(210,w*.46);
  box(c,mx,323,mw,18,8,'#fff9ea');box(c,mx+3,326,(mw-6)*(watch?Math.min(1,g.suspicion):g.fishProgress),12,5,watch?'#ef7c6c':'#71c7a3',null);
  label(c,watch?'老板怀疑值':'大鱼进度',mx+mw/2,337,11,INK);
}
function brag(c,g,w){
  backdrop(c,'boss-stage',w,'#f6c8a8','#f7d4b0');
  const bx=w-78,scale=1+Math.sin(g.t*3)*.025-g.chomp*.23;
  c.save();c.translate(bx,253);c.scale(scale,scale);
  if(!drawArt(c,'bragging-boss',-80,-133,160,184))fallbackPerson(c,0,-35,true);c.restore();
  box(c,bx-55,293,112,50,5,'#d38667');label(c,'大饼发布会',bx,319,14,'#fff6db');
  for(const b of g.balloons)if(!b.dead)balloon(c,b,g.t,true);
  if(g.status==='ready'){for(let i=0;i<3;i++)balloon(c,{x:w*(.2+i*.18),y:125+(i%2)*44,r:39,color:['#f6b1bd','#b4dcec','#ffdc80'][i],label:['明天上市','年薪百万','马上加薪'][i],shape:['cow','speech','burst'][i],age:2},0,true);}
  if(g.chomp>0)bubble(c,bx-18,101,112,'诶？我饼呢？','#fff3be',13);
  label(c,'点击戳破大饼',20,338,12,INK,'left');
}
function monkey(c,g,w){
  backdrop(c,'monkey-jungle',w,'#a8e3ed','#c4e3a7');
  for(const b of g.balloons)if(!b.dead)balloon(c,b,g.t);
  if(g.status==='ready'){for(let i=0;i<5;i++)balloon(c,{x:w*(.35+i*.11),y:125+(i%2)*43,r:23,color:['#ff9aa3','#85cee3','#ffcf6c','#baa6df','#acd78f'][i],age:2},0);}
  c.save();c.translate(67,284);c.rotate(g.held?Math.sin(g.t*35)*.02:0);
  if(!drawArt(c,'monkey',-59,-68,133,133))fallbackPerson(c,0,-5);c.restore();
  for(const d of g.darts){c.save();c.translate(d.x,d.y);c.rotate(Math.atan2(d.vy,d.vx));c.strokeStyle='#7d4e32';c.lineWidth=3;c.beginPath();c.moveTo(-13,0);c.lineTo(10,0);c.stroke();c.fillStyle='#fff0ba';c.beginPath();c.moveTo(15,0);c.lineTo(5,-4);c.lineTo(5,4);c.closePath();c.fill();c.restore();}
  if(g.held&&!g.keyboardAim){c.save();c.setLineDash([3,6]);c.strokeStyle='#40555355';c.beginPath();c.moveTo(83,259);c.lineTo(g.aim.x,g.aim.y);c.stroke();c.restore();}
  label(c,'一镖串三个！',w/2,42,14,'#365f5f');
}
function wrap(c,g,w){
  const palettes=[['#bcdfe9','#edf9fd','#9dc6d6'],['#f4c5b4','#fff3e9','#d3a08e'],['#c9dcb5','#f1f7e9','#9fb78b']];
  const [base,light,dark]=palettes[(g.sheet-1)%3];c.fillStyle=base;c.fillRect(0,0,w,360);
  for(let i=0;i<w;i+=16){c.strokeStyle='#ffffff22';c.beginPath();c.moveTo(i,0);c.lineTo(i,360);c.stroke();}
  box(c,12,43,w-24,289,14,light,dark,2);
  for(const b of g.cells){
    c.save();c.translate(b.x,b.y);if(b.popped){ellipse(c,0,1,b.r*.88,b.r*.88,base);c.strokeStyle=dark;c.lineWidth=1.1;c.beginPath();c.arc(0,0,b.r*.9,0,Math.PI*2);c.stroke();c.beginPath();c.moveTo(-9,-6);c.lineTo(1,2);c.lineTo(-2,10);c.moveTo(1,2);c.lineTo(9,-5);c.stroke();if(b.pulse>0){c.globalAlpha=b.pulse/.3;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(0,0,b.r+(1-b.pulse/.3)*15,0,Math.PI*2);c.stroke();}}
    else{const gradient=c.createRadialGradient(-b.r*.3,-b.r*.4,1,0,0,b.r);gradient.addColorStop(0,'#fff');gradient.addColorStop(.46,light);gradient.addColorStop(.82,base);gradient.addColorStop(1,dark);ellipse(c,0,0,b.r,b.r,gradient);c.strokeStyle=dark;c.lineWidth=1.3;c.stroke();ellipse(c,-b.r*.29,-b.r*.36,b.r*.23,b.r*.12,'#ffffffc0');}
    c.restore();
  }
  label(c,'没有输赢，只有啵啵啵。',w/2,351,13,'#4c707e');
}
function duck(c,g,w){
  c.fillStyle='#f7e6a9';c.fillRect(0,0,w,360);for(let y=0;y<360;y+=35)for(let x=0;x<w;x+=35){ellipse(c,x,y,2,2,'#e4c77866');}
  const x=w/2,bounce=Math.sin((.65-g.duckBounce)*25)*g.duckBounce*.18;
  ellipse(c,x,288,111+g.squeeze*25,15,'#b6a36d33');
  c.save();c.translate(x,205+g.squeeze*18);c.scale(1+g.squeeze*.2+bounce,1-g.squeeze*.32-bounce);
  if(!drawArt(c,'squeeze-duck',-118,-122,236,219)){ellipse(c,0,0,75,65,'#ffd45a');ellipse(c,55,-20,35,28,'#ffb368');}c.restore();
  for(const d of g.miniDucks){c.save();c.globalAlpha=Math.min(1,d.life);c.translate(d.x,d.y);c.rotate(d.angle);drawArt(c,'squeeze-duck',-22,-22,44,44);c.restore();}
  box(c,w/2-115,311,230,20,9,'#fff8d4');box(c,w/2-111,315,222*g.squeeze,12,5,'#f3ab61',null);label(c,`鸭力 ${Math.round(g.squeeze*100)}% · 松手嘎一声`,w/2,345,13);
}
function keys(c,g,w){
  c.fillStyle='#ead7d4';c.fillRect(0,0,w,360);for(let x=0;x<w;x+=43){c.fillStyle='#f9e8dc55';c.fillRect(x,0,21,360);}
  const first=g.keys[0],last=g.keys[9],width=last.x+last.w-first.x+30;
  box(c,first.x-15,72,width,244,16,'#7189a1');box(c,first.x-15,65,width,244,16,'#bacad5');
  for(const key of g.keys){const down=key.pulse>0?5:0;box(c,key.x,key.y+5,key.w,key.h,6,'#738da2',INK,1.4);const color=key.label==='下班！'?'#f3be70':key.pulse>0?'#fbe69e':['#fff3dd','#f6cfca','#c6dfde'][Math.floor((key.y-83)/53)%3];box(c,key.x,key.y+down,key.w,key.h-3,6,color,INK,1.4);label(c,key.label,key.x+key.w/2,key.y+down+27,key.label==='下班！'?20:w<500?13:17);}
  label(c,'把班味，敲出去。',w/2,345,15,'#76677b');
}
function fruitSprite(c,species,x,y,r,angle=0){
  const spec=FRUITS[species]??FRUITS[0];c.save();c.translate(x,y);c.rotate(angle);if(!drawArt(c,spec.art,-r,-r,r*2,r*2)){ellipse(c,0,0,r,r,spec.color);c.strokeStyle=INK;c.lineWidth=2;c.stroke();}c.restore();
}
function fruit(c,g,w){
  backdrop(c,'fruit-kitchen',w,'#ffdcc3','#f8c295');
  if(g.status==='ready')for(let i=0;i<3;i++)fruitSprite(c,i,w*(.25+i*.25),220,35,(i-1)*.15);
  for(const f of g.fruits){
    if(f.bomb){c.save();c.translate(f.x,f.y);c.rotate(f.angle);ellipse(c,0,0,f.r,f.r,'#344356');c.strokeStyle='#1d2e43';c.lineWidth=2;c.stroke();ellipse(c,-8,-8,6,4,'#6c7a8a');label(c,'!',0,10,25,'#fff1c5');c.strokeStyle='#a47d60';c.beginPath();c.moveTo(3,-f.r);c.quadraticCurveTo(8,-f.r-19,16,-f.r-12);c.stroke();ellipse(c,16,-f.r-12,4,4,'#ffcd62');c.restore();}
    else fruitSprite(c,f.species,f.x,f.y,f.r,f.angle);
  }
  for(const f of g.cuts){c.save();c.globalAlpha=Math.min(1,f.life*2);c.translate(f.x,f.y);c.rotate(f.angle);c.beginPath();c.rect(f.side<0?-f.r-4:0,-f.r-4,f.r+4,f.r*2+8);c.clip();fruitSprite(c,f.species,0,0,f.r);c.restore();c.save();c.globalAlpha=Math.min(1,f.life*2);c.translate(f.x,f.y);c.rotate(f.angle);ellipse(c,0,0,3,f.r*.75,FRUITS[f.species].color);c.restore();}
  if(g.sliceTrail.length>1){c.save();c.lineCap='round';c.lineJoin='round';for(let i=1;i<g.sliceTrail.length;i++){const a=g.sliceTrail[i-1],b=g.sliceTrail[i];c.globalAlpha=Math.min(a.life,b.life)*5;c.strokeStyle='#78d4dc';c.lineWidth=8;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.strokeStyle='#fff8df';c.lineWidth=3;c.stroke();}c.restore();}
}
function mergeSprite(c,b){
  const colors=['#eb6a83','#f67991','#ffc25f','#b3d76d','#ff9e8e','#ac9ad6','#8ac580'];
  if([1,2,6].includes(b.level)){fruitSprite(c,b.level===1?2:b.level===2?1:0,b.x,b.y,b.r);return;}
  c.save();c.translate(b.x,b.y);ellipse(c,0,0,b.r,b.r,colors[b.level]);c.strokeStyle=INK;c.lineWidth=1.6;c.stroke();
  if(b.level===0){ellipse(c,-3,-2,3,3,'#ffb6bf');c.strokeStyle='#568356';c.beginPath();c.moveTo(0,-b.r);c.lineTo(3,-b.r-6);c.stroke();}
  if(b.level===5)for(let i=0;i<5;i++)ellipse(c,Math.cos(i*1.25)*b.r*.45,Math.sin(i*1.25)*b.r*.45,b.r*.32,b.r*.32,i%2?'#c1afe3':'#a18acb');
  ellipse(c,-b.r*.25,-b.r*.3,b.r*.14,b.r*.2,'#ffffff70');ellipse(c,-b.r*.22,b.r*.05,Math.max(1.4,b.r*.06),Math.max(1.8,b.r*.08),INK);ellipse(c,b.r*.2,b.r*.05,Math.max(1.4,b.r*.06),Math.max(1.8,b.r*.08),INK);c.restore();
}
function merge(c,g,w){
  backdrop(c,'fruit-kitchen',w,'#f8ddbb','#f5cfa4');c.fillStyle='#fff6e540';c.fillRect(0,0,w,360);
  const b=g.mergeBounds();box(c,b.left-5,b.top-9,b.right-b.left+10,b.bottom-b.top+14,12,'#fffbe7bd',INK,2.5);
  c.save();c.strokeStyle=g.mergeDanger>0?'#ef7a75':'#c58b6955';c.lineWidth=1.5;c.setLineDash([5,6]);c.beginPath();c.moveTo(b.left+5,b.top+5);c.lineTo(b.right-5,b.top+5);c.stroke();c.restore();
  const x=g.mergeX;mergeSprite(c,{x,y:48,r:MERGE_RADII[g.mergeNext],level:g.mergeNext});c.save();c.setLineDash([2,6]);c.strokeStyle='#ad7b6466';c.beginPath();c.moveTo(x,67);c.lineTo(x,319);c.stroke();c.restore();
  for(const f of g.mergeBalls)mergeSprite(c,f);
  if(w>650){bubble(c,b.left-105,167,142,'两颗一样的','#fff0ca',15);label(c,'碰一起就变大',b.left-105,203,15);fruitSprite(c,0,b.right+105,180,50);label(c,'这瓜，保熟！',b.right+105,252,16);}
}
function pins(c,g,w){
  backdrop(c,'boss-stage',w,'#f4c8a9','#eed29c');
  const x=w/2,y=150;ellipse(c,x,y,55,55,'#f7d486');c.strokeStyle=INK;c.lineWidth=3;c.stroke();
  c.save();c.translate(x,y);c.rotate(g.wheel*.15);drawArt(c,'bragging-boss',-35,-40,70,80);c.restore();
  for(const [i,p]of g.pins.entries()){const a=p+g.wheel;c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x+Math.cos(a)*55,y+Math.sin(a)*55);c.lineTo(x+Math.cos(a)*96,y+Math.sin(a)*96);c.stroke();ellipse(c,x+Math.cos(a)*99,y+Math.sin(a)*99,7,7,['#eb8898','#8bc9dd','#b7d591'][i%3]);c.stroke();}
  for(const pin of g.pinShots){c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x,pin.y);c.lineTo(x,pin.y+30);c.stroke();ellipse(c,x,pin.y+34,7,7,'#f1949e');}
  bubble(c,x,306,180,`还要扎 ${g.pinsLeft} 根`,'#fff4d4',16);
  label(c,'点一下，见缝就扎。',w/2,350,13);
}
export function drawOffice(c,g,w){
  if(g.kind==='slack')slack(c,g,w);else if(g.kind==='brag')brag(c,g,w);else if(g.kind==='monkey')monkey(c,g,w);else if(g.kind==='wrap')wrap(c,g,w);else if(g.kind==='duck')duck(c,g,w);else if(g.kind==='keys')keys(c,g,w);else if(g.kind==='fruit')fruit(c,g,w);else if(g.kind==='merge')merge(c,g,w);else pins(c,g,w);
  for(const p of g.popups){c.save();c.globalAlpha=Math.min(1,p.life*2);c.font='900 19px "Trebuchet MS",sans-serif';c.textAlign='center';c.strokeStyle='#fff4da';c.lineWidth=4;c.strokeText(p.text,p.x,p.y);c.fillStyle=INK;c.fillText(p.text,p.x,p.y);c.restore();}
}

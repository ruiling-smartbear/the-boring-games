import {POUCH_ITEMS,pouchButtons,alpacaMouth} from './animal-core.js';
const ink='#343e43';
function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,Math.PI*2);c.fill();}
function box(c,x,y,w,h,color,r=9){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function line(c,points,color=ink,width=3){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function text(c,t,x,y,size=16,color=ink){if(y>=330)return;c.fillStyle=color;c.font=`700 ${size}px "Trebuchet MS","PingFang SC",sans-serif`;c.textAlign='center';c.fillText(t,x,y);}
function dotEyes(c,x,y,spread=25){for(const side of [-1,1])oval(c,x+side*spread/2,y,3.2,4.2,ink);}
function fish(c,x,y,scale=1,rotten=false){
  c.save();c.translate(x,y);c.scale(scale,scale);c.fillStyle=rotten?'#64884d':'#80b5c7';c.beginPath();c.moveTo(-18,0);c.lineTo(-34,-14);c.lineTo(-34,14);c.closePath();c.fill();oval(c,0,0,26,13,rotten?'#a3b96a':'#a4d1dc');
  if(rotten){line(c,[[8,-7],[16,1]],ink,2);line(c,[[8,1],[16,-7]],ink,2);oval(c,-12,3,4,3,'#718449');oval(c,-2,-5,3,2,'#718449');for(const offset of [-17,0,17])line(c,[[offset,-21],[offset-4,-28],[offset+2,-35]],'#6c8748',2);}
  else oval(c,12,-3,3,3,ink);
  line(c,[[-4,-8],[-10,8]],rotten?'#718449':'#75a6b5',2);c.restore();
}
function capy(c,b,index,time){
  c.save();c.translate(b.x,b.y);if(b.tilt)c.rotate(b.tilt);const face=b.face??1;
  oval(c,0,-3,b.w*.47,4,'#59432b20');box(c,-b.w/2,-34,b.w,30,index%3===0?'#ac8054':'#ba9165',11);
  for(const side of [-1,1]){box(c,side*28-8,-9,16,9,'#8f6946',3);}
  oval(c,face*31,-32,22,17,'#ba9165');oval(c,face*40,-23,21,13,'#ba9165');oval(c,face*24,-47,7,7,'#996d48');oval(c,face*24,-47,3,3,'#cda47a');line(c,[[face*31-5,-34],[face*31+2,-34]],ink,2);oval(c,face*56,-25,2.5,2,ink);line(c,[[face*48,-17],[face*56,-17]],'#745637',1.6);
  if(index%5===4){oval(c,-7,-43,11,11,'#e3a648');line(c,[[-8,-54],[-3,-59]],'#689153',3);}
  c.restore();
}
function drawTower(c,g,w){
  c.fillStyle='#cce4e2';c.fillRect(0,0,w,360);
  for(let i=0;i<7;i++){const cx=((i*199+70-g.t*9)%(w+160)+w+160)%(w+160),cy=65+(i*61+g.camera*.22)%235;oval(c,cx,cy,32,11,'#eff6e9');oval(c,cx+16,cy-7,21,13,'#eff6e9');}
  c.save();c.translate(0,g.camera);const falling=g.towerState==='falling',progress=falling?1.3-g.fallClock:0;
  for(const [i,b] of g.stack.entries()){
    const y=b.y+progress*progress*210;if(y+g.camera<0||y+g.camera>440)continue;
    capy(c,{...b,y,x:b.x+Math.sin(g.t*11+i)*g.wobble*55+progress*(i%2?65:-65),tilt:Math.sin(g.t*10+i*.3)*g.wobble+(falling?progress*(i%2?.8:-.8):0)},i,g.t);
  }
  capy(c,{...g.mover,tilt:falling?(1.3-g.fallClock)*3:0},g.height,g.t);
  if(g.towerState==='moving'){const top=g.stack[g.stack.length-1];c.setLineDash([3,7]);line(c,[[top.x,top.y-91],[top.x,top.y-44]],'#7c9d9677',1);c.setLineDash([]);}
  c.restore();const water=falling?322:322+g.camera;
  if(water<360){c.fillStyle='#79b7bc';c.fillRect(0,water,w,360-water);for(let i=0;i<8;i++)line(c,[[i*139-g.t*17%139,water+12],[i*139+50-g.t*17%139,water+12]],'#b5dad6',2);}
  text(c,falling?'澡堂集合！':`${g.height} 只 · ${g.perfects} 次完美落座`,w/2,345,15);
}
function drawPouch(c,g,w){
  c.fillStyle='#efcf91';c.fillRect(0,0,w,360);c.fillStyle='#d7af72';c.fillRect(0,258,w,102);
  const shake=g.pouchState==='shake'?Math.sin(g.t*44)*6:0,x=w/2+shake;
  oval(c,x,260,100,10,'#99764733');line(c,[[x+53,232],[x+103,256],[x+139,253]],'#b77d47',17);
  oval(c,x,207,63,53,'#c4925d');oval(c,x-28,249,35,14,'#ad7748');oval(c,x+28,249,35,14,'#ad7748');
  oval(c,x-21,103,12,44,'#c4925d');oval(c,x+22,100,12,46,'#c4925d');oval(c,x-21,101,5,29,'#dfaf89');oval(c,x+22,98,5,30,'#dfaf89');
  oval(c,x,140,44,40,'#c4925d');oval(c,x+25,153,29,20,'#d9b18a');oval(c,x+48,149,8,6,ink);dotEyes(c,x+2,133,23);
  oval(c,x,212,42,34,'#ead0a0');oval(c,x,194,37,12,'#86623d');line(c,[[x-34,184],[x-43,207]],'#ad7748',14);line(c,[[x+34,183],[x+43,206]],'#ad7748',14);
  if(g.pouchState==='shake')text(c,'咚？嘎？咕噜？',x,234,14,'#8d653e');
  else if(g.pouchState==='reveal'){
    const item=POUCH_ITEMS[g.options[g.pouchResult]],itemX=x+Math.min(150,w*.29);box(c,itemX-57,96,114,86,'#fff6df',14);text(c,item.icon,itemX,157,55);text(c,item.name,itemX,210,w<500?14:17);text(c,item.line,w/2,278,w<500?12:14);text(c,'点一下，再掏一袋',w/2,316,17);return;
  }else text(c,'？',x,230,29,'#966b3d');
  for(const [i,b] of pouchButtons(w).entries()){
    const selected=g.pouchState==='shake'?g.pouchChoice===i:g.pouchCursor===i;
    box(c,b.x,b.y,b.w,b.h,selected?'#ffe795':'#fff0d1',8);if(selected){c.strokeStyle='#84623e';c.lineWidth=2;c.strokeRect(b.x+3,b.y+3,b.w-6,b.h-6);}
    const item=POUCH_ITEMS[g.options[i]];text(c,item.icon,b.x+b.w/2,b.y+29,25);text(c,`${i+1} · ${item.short}`,b.x+b.w/2,b.y+51,15);
  }
}
function drawAlpaca(c,g,w){
  c.fillStyle='#d8e7ca';c.fillRect(0,0,w,360);oval(c,w*.2,303,84,10,'#8f9b6b33');
  for(const cloud of g.clouds){const y=cloud.y+Math.sin(g.t*1.4+cloud.phase)*8;oval(c,cloud.x,y,cloud.r,cloud.r,'#afbab9');oval(c,cloud.x-11,y-7,cloud.r*.75,cloud.r*.7,'#bdc9c4');text(c,cloud.label,cloud.x,y+5,cloud.label.length>1?13:19,'#4e6260');}
  for(const b of g.bubbles){c.save();c.globalAlpha=Math.min(1,b.life);oval(c,b.x,b.y,b.r,b.r,'#efc9e562');c.strokeStyle='#a9d4dd';c.lineWidth=2;c.beginPath();c.arc(b.x,b.y,b.r,0,Math.PI*2);c.stroke();oval(c,b.x-b.r*.3,b.y-b.r*.35,b.r*.16,b.r*.08,'#ffffffbf');c.restore();}
  const ax=w*.23,blow=g.held?Math.min(10,g.charge*9):0;
  for(const side of [-1,1])box(c,ax-29+side*23,266,14,37,'#e5dec8',5);
  oval(c,ax-16,252,65,33,'#f4efda');box(c,ax-18,164,35,99,'#f4efda',17);oval(c,ax+1,152,38+blow,29,'#f4efda');
  for(const side of [-1,1])oval(c,ax-12+side*17,117,7,27,'#f4efda');
  if(g.hair>0){for(let i=0;i<12;i++)oval(c,ax-11+Math.cos(i*2.4)*30,129+Math.sin(i*2.4)*25,15,15,'#786f73');}else for(let i=0;i<5;i++)oval(c,ax-25+i*10,133,10,11,'#fff9e8');
  dotEyes(c,ax+2,151,21);oval(c,ax+30,165,7,5,'#bc9d8c');
  if(g.held&&g.charge>0){const m=alpacaMouth(g),r=12+g.charge*43;oval(c,m.x+r*.8,m.y,r,r,'#f3b6d783');c.strokeStyle='#c87aa3';c.lineWidth=2;c.beginPath();c.arc(m.x+r*.8,m.y,r,0,Math.PI*2);c.stroke();}
  text(c,g.hair>0?'新发型，免费。':g.held?'差不多就松口！':'一口泡泡，把班味吹走。',w/2,341,15);
}
function drawSeal(c,g,w){
  c.fillStyle='#c3e2e8';c.fillRect(0,0,w,360);box(c,0,267,w,93,'#85bac6',0);const sx=w*.73,excited=g.sealState==='stolen',sealSick=excited&&g.bait==='rotten',reach=excited?45:0;
  oval(c,sx,250,Math.min(85,w*.2),39,'#a5b1b5');oval(c,sx-12-reach,186,Math.min(62,w*.15),59,sealSick?'#b5c693':'#b7c2c2');
  for(const side of [-1,1])oval(c,sx+side*58,270,28,12,'#93a4aa');
  const blink=g.sealState==='wait'&&Math.sin(g.t*1.3)>.6;
  if(blink){line(c,[[sx-38-reach,179],[sx-26-reach,179]],ink,3);line(c,[[sx-9-reach,179],[sx+3-reach,179]],ink,3);}else dotEyes(c,sx-17-reach,179,32);
  oval(c,sx-18-reach,197,7,5,'#59666d');for(const side of [-1,1])for(let i=0;i<3;i++)line(c,[[sx-18-reach+side*12,201],[sx-18-reach+side*42,193+i*8]],'#657579',1.3);
  if(excited){if(g.bait==='sock')text(c,'🧦',sx-18-reach,228,36);else fish(c,sx-18-reach,220,.8,g.bait==='rotten');}
  oval(c,w*.43,258,64,15,'#e4edf0');oval(c,w*.43,256,48,8,'#c4d5d9');
  if(g.sealState==='fish'){if(g.bait==='sock')text(c,'🧦',w*.43,246,40);else fish(c,w*.43,242,1.1,g.bait==='rotten');}
  if(g.sealState==='result'&&g.bait==='fish'){text(c,'✋',w*.43,219,41);fish(c,w*.43,184,.9);}
  if(g.sealState==='sick'){text(c,'✋',w*.43,219,41);fish(c,w*.43,184,.9,true);}
  text(c,g.sealState==='sick'?'这口不该抢的。':g.sealState==='fish'?'先看鱼，再下手！':g.sealState==='wait'?'别急，鱼还没上桌。':g.sealState==='stolen'?(sealSick?'海豹：yue……':'海豹：啊呜。'):'海豹：你礼貌吗？',w/2,325,17);
}
function drawHamster(c,g,w){
  c.fillStyle='#eadcd1';c.fillRect(0,0,w,360);const launch=g.hamsterState==='launch',bank=g.hamsterState==='bank',progress=launch?1-g.hamsterTimer/1.35:0,x=w/2+Math.sin(progress*Math.PI)*Math.min(120,w*.22)*g.lean,y=218-Math.sin(progress*Math.PI)*101;
  oval(c,w/2,294,99,12,'#9b7f6933');
  c.save();c.translate(x,y);if(launch)c.rotate(progress*Math.PI*4*g.lean);const bankScale=bank?clamp01(g.hamsterTimer/.65):1;
  oval(c,0,38,65,41,'#d3a66c');for(const side of [-1,1]){oval(c,side*42,-63,22,24,'#bf8d5c');oval(c,side*42,-63,11,13,'#e3b59c');}
  oval(c,0,-17,65,64,'#ddb77f');oval(c,0,3,48,43,'#f4e1bf');
  for(const [i,count]of g.cheeks.entries()){const side=i===0?-1:1;oval(c,side*(40+count*1.8*bankScale),13,21+count*2.3*bankScale,25+count*1.5*bankScale,'#e9c79c');}
  dotEyes(c,0,-31,43);oval(c,0,-9,6,4,'#b97974');line(c,[[-6,0],[0,5],[6,0]],ink,2);
  box(c,-8,5,7,10,'#fff8e9',2);box(c,1,5,7,10,'#fff8e9',2);for(const side of [-1,1])oval(c,side*29,47,17,9,'#ac8055');
  if(g.held&&!launch&&!bank){text(c,'🌻',0,65,31);for(const side of [-1,1])oval(c,side*16,42,11,8,'#c49b68');}
  c.restore();
  box(c,w-83,246,55,59,'#c7d7d37a',8);line(c,[[w-80,246],[w-31,246]],'#718e89',4);text(c,String(g.stored),w-56,285,17,'#59746e');
  text(c,launch?'囤到起飞，瓜子不能丢。':bank?'偷偷存好，一粒也不分你。':`左脸 ${g.cheeks[0]} 粒 / 右脸 ${g.cheeks[1]} 粒`,w/2,337,15);
}
function clamp01(n){return Math.max(0,Math.min(1,n));}
export function drawAnimal(c,g,w){
  if(g.kind==='capybara')drawTower(c,g,w);
  else if(g.kind==='pouch')drawPouch(c,g,w);
  else if(g.kind==='alpaca')drawAlpaca(c,g,w);
  else if(g.kind==='seal')drawSeal(c,g,w);
  else if(g.kind==='hamster')drawHamster(c,g,w);
}

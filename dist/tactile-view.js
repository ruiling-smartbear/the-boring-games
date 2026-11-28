import {TRICKS,hippoMouth} from './tactile-core.js';
const ink='#293b52';
function oval(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function label(c,t,x,y,size=17,color=ink){if(y>=330)return;c.fillStyle=color;c.font=`700 ${size}px "Trebuchet MS","PingFang SC",sans-serif`;c.textAlign='center';c.fillText(t,x,y);}
function path(c,points,color,width=3){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function box(c,x,y,w,h,color,r=10){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function eyes(c,x,y,space=18){oval(c,x-space/2,y,3,4,ink);oval(c,x+space/2,y,3,4,ink);}
function person(c,x,y,color,face=1,attack=0,out=false){c.save();c.translate(x,y);c.rotate(out?.6:Math.sin(x*.08)*.035);path(c,[[-10,-26],[-15,0],[-27,0]],ink,8);path(c,[[10,-26],[16,0],[27,0]],ink,8);box(c,-20,-74,40,52,color,6);oval(c,0,-87,23,25,'#ffe0ac');eyes(c,face*4,-89,15);path(c,[[-18,-59],[-35,-39]],ink,7);path(c,[[face*14,-62],[face*(attack>0?67:34),-54]],ink,8);if(attack>0){label(c,'啪',face*85,-58,22,'#ef6d5a');}c.restore();}
function piano(c,g,w){
 c.fillStyle='#24303e';c.fillRect(0,0,w,360);const cx=w/2,hop=g.notes.length?Math.sin(g.t*23)*3:0;
 // The cat rests its paws on the keys; every strike lights a different key.
 c.save();c.translate(cx,153+hop);path(c,[[-56,-34],[-50,-85],[-20,-64],[19,-64],[49,-85],[57,-34]],'#d0c6b7',24);oval(c,0,-30,70,53,'#d0c6b7');eyes(c,0,-39,36);oval(c,0,-24,5,3,'#d47777');path(c,[[-4,-17],[-10,-11]],ink,2);path(c,[[4,-17],[10,-11]],ink,2);for(const side of [-1,1])for(let i=0;i<3;i++)path(c,[[side*27,-24+i*7],[side*65,-30+i*11]],ink,1.4);c.restore();
 const left=24,kw=(w-48)/14,top=202;
 for(let i=0;i<14;i++){const on=g.notes.some(n=>n.index===i);box(c,left+i*kw,top,kw-1,110,on?'#f7cd67':'#fffaf0',3);if(on)label(c,'♪',left+(i+.5)*kw,top+83,22);}
 for(let i=0;i<13;i++)if(![2,6,9].includes(i)){box(c,left+(i+1)*kw-kw*.28,top,kw*.56,65,'#141c25',3);}
 for(const x of [-33,33])oval(c,cx+x+(g.lastNote-7)*2,200+hop,21,13,'#d0c6b7');
 for(const n of g.notes)label(c,'♫',left+(n.index+.5)*kw,170-(.8-n.life)*140,24,`rgba(255,218,122,${Math.min(1,n.life*2)})`);
 label(c,'乱按，也能很好听。',cx,341,14,'#d8d0c1');
}
export function drawTactile(c,g,w){
 c.fillStyle={slime:'#efe5f4',noodles:'#fae9c2',magnet:'#dce8ef',mochi:'#e5ead8',rug:'#dbebe8',magic:'#222a3a',brawl:'#e7dfcd',croc:'#e6edc9',hippo:'#bbe0ed'}[g.kind]??'#fff';c.fillRect(0,0,w,360);
 const x=w/2;
 if(g.kind==='piano'){piano(c,g,w);return;}
 if(g.kind==='croc'){
  const closed=g.crocClosed,shift=closed?49:0;
  oval(c,x,299,Math.min(170,w*.39),15,'#708a4233');oval(c,x,135+shift,Math.min(167,w*.41),68,'#77a850');
  for(const side of [-1,1]){oval(c,x+side*70,91+shift,31,37,'#77a850');oval(c,x+side*70,86+shift,18,21,'#fff5c9');oval(c,x+side*66,89+shift,5,8,ink);}
  oval(c,x,203,Math.min(151,w*.37),closed?13:75,'#394c36');
  if(!closed){oval(c,x,245,82,19,'#c97a7b');for(const [i,t] of g.crocTeeth.entries()){if(g.crocPressed.has(i))continue;box(c,t.x-t.r,t.y-t.r,t.r*2,t.r*2,'#fff8d9',6);path(c,[[t.x-t.r+5,t.y+t.r-3],[t.x+t.r-5,t.y+t.r-3]],'#d8d0ac',2);}}
  oval(c,x,278-shift*.4,Math.min(164,w*.4),23,'#86b35a');
  label(c,closed?'啪！再点一下，它就装作无事发生。':'随便挑一颗，别犹豫。',x,337,w<500?13:16);
 }else if(g.kind==='hippo'){
  c.fillStyle='#7fc2d9';c.fillRect(0,285,w,75);for(let i=0;i<9;i++)path(c,[[i*125-g.t*12%125,315],[i*125+44-g.t*12%125,315]],'#a8dce8',2);
  const m=hippoMouth(g),bob=g.chew>0?Math.sin(g.t*24)*3:0;
  oval(c,m.x+30,274,Math.min(107,w*.22),55,'#9a9db5');oval(c,m.x,m.y-19,Math.min(79,w*.17),80,'#abaac2');
  for(const side of [-1,1]){oval(c,m.x+side*52,m.y-87,18,22,'#9a9db5');oval(c,m.x+side*28,m.y-61,18,20,'#c1bfd2');oval(c,m.x+side*28,m.y-62,4,6,ink);}
  oval(c,m.x,m.y+bob,58,m.open?46:13,'#503f56');if(m.open){oval(c,m.x,m.y+22,34,16,'#d68891');for(const side of [-1,1])box(c,m.x+side*28-7,m.y-36,14,23,'#fff5dc',4);}
  for(const side of [-1,1])oval(c,m.x+side*30,m.y-26,5,3,'#72728d');
  if(g.pumpkinRing>0){c.strokeStyle='#e99530';c.lineWidth=13;c.beginPath();c.ellipse(m.x,m.y,68,54,0,0,Math.PI*2);c.stroke();c.strokeStyle='#618956';c.lineWidth=4;c.stroke();}
  label(c,'李小姐',m.x,m.y+103,15,'#4c5a77');
  const from={x:w*.17,y:290};oval(c,from.x,from.y+13,36,9,'#527e8b55');
  const fruit=(px,py,type,a=0)=>{c.save();c.translate(px,py);c.rotate(a);if(type==='pumpkin'){c.strokeStyle='#5f8750';c.lineWidth=6;c.beginPath();c.arc(0,0,22,0,Math.PI*2);c.stroke();c.strokeStyle='#edaa3e';c.lineWidth=10;c.stroke();}else{c.fillStyle='#ef707a';c.beginPath();c.moveTo(-21,-7);c.lineTo(21,-7);c.arc(0,-7,21,0,Math.PI);c.fill();c.strokeStyle='#4c955c';c.lineWidth=5;c.beginPath();c.arc(0,-7,21,0,Math.PI);c.stroke();for(const sx of [-9,0,9])oval(c,sx,1,1.5,2,ink);}c.restore();};
  fruit(from.x,from.y,g.hippoFood);for(const f of g.melons)fruit(f.x,f.y,f.type,f.angle);
  if(g.held){const target=g.pointer??m;path(c,[[target.x-10,target.y],[target.x+10,target.y]],'#fff9dc',2);path(c,[[target.x,target.y-10],[target.x,target.y+10]],'#fff9dc',2);box(c,from.x-30,from.y-40,60*g.charge,5,'#ffe07b',2);}
  label(c,'西瓜要预判，南瓜能套嘴。',x,347,w<500?13:15);
 }else if(g.kind==='slime'){
  oval(c,x,293,Math.min(168,w*.36),15,'#b9a9c333');c.fillStyle='#a6cd74';c.strokeStyle='#496344';c.lineWidth=3;c.beginPath();for(let i=0;i<g.nodes.length;i++){const n=g.nodes[i],next=g.nodes[(i+1)%g.nodes.length];if(!i)c.moveTo((n.x+next.x)/2,(n.y+next.y)/2);else c.quadraticCurveTo(n.x,n.y,(n.x+next.x)/2,(n.y+next.y)/2);}c.closePath();c.fill();c.stroke();oval(c,x-43,151,30,12,'#d8edb1');eyes(c,x,196,32);path(c,[[x-9,212],[x,218],[x+9,212]],ink,2);label(c,g.held?'再拉一点点……':'一团没有 KPI 的泥。',x,337,14);
 }else if(g.kind==='noodles'){
  const span=Math.min(w*.4,120+g.stretch*210),n=Math.min(18,g.folds),left=x-span,right=x+span;
  for(let i=0;i<n;i++){c.strokeStyle=i%2?'#e8b644':'#d5a139';c.lineWidth=Math.max(2,12/Math.sqrt(n));c.beginPath();c.moveTo(left,156+i*3);c.bezierCurveTo(x-span*.4,216+g.stretch*42,x+span*.4,216+g.stretch*42,right,156+i*3);c.stroke();}
  for(const hx of [left,right]){oval(c,hx,144,19,27,'#f4be90');path(c,[[hx-7,127],[hx+7,128]],'#c38660',2);}oval(c,x,294,83,15,'#d69f3933');label(c,`${g.folds} 根 · ${g.held?'拉——':'松手折叠，再拉一轮'}`,x,327,15);
 }else if(g.kind==='magnet'){
  box(c,18,51,w-36,274,'#f5f8f7',12);for(const grain of g.grains){const a=grain.angle+g.t*.1;path(c,[[grain.x-Math.cos(a)*3,grain.y-Math.sin(a)*3],[grain.x+Math.cos(a)*3,grain.y+Math.sin(a)*3]],'#455b67',2);}
  const p=g.pointer??{x:x+Math.sin(g.t*1.4)*Math.min(190,w*.3),y:175+Math.sin(g.t*2)*65};if(g.held){c.strokeStyle='#e66e59';c.lineWidth=15;c.beginPath();c.arc(p.x,p.y-12,22,0,Math.PI);c.stroke();path(c,[[p.x-22,p.y-12],[p.x-22,p.y-27]],'#3e8bb4',15);path(c,[[p.x+22,p.y-12],[p.x+22,p.y-27]],'#3e8bb4',15);}label(c,'吸起来，撒一地，再吸。',x,346,14);
 }else if(g.kind==='mochi'){
  oval(c,x,292,112,18,'#b4b995');box(c,x-92,211,184,78,'#ad8253',15);oval(c,x,213,92,31,'#75583d');const squash=g.impact*70;oval(c,x,208+squash*.25,64+squash,33-squash*.4,'#fff2d8');eyes(c,x,210+squash*.2,27);
  c.save();c.translate(x+50,190-g.mochiPower*95);c.rotate(-.3-g.mochiPower*.5);box(c,-7,-39,14,110,'#80613d',3);box(c,-48,-66,96,42,'#cda36b',5);path(c,[[-31,-61],[-31,-29]],'#ac8556',3);c.restore();label(c,g.held?'蓄一锤大的！':`咚了 ${g.hits} 下，还能再软一点。`,x,336,15);
 }else if(g.kind==='rug'){
  const rw=Math.min(510,w-54),left=(w-rw)/2,top=72,cw=rw/28,ch=229/14;
  box(c,left-7,top-7,rw+14,243,'#f5edda',3);
  for(let i=0;i<g.dirt.length;i++){const col=i%28,row=Math.floor(i/28),pattern=(Math.abs(col-13.5)+Math.abs(row-6.5)*1.6)%9;c.fillStyle=g.dirt[i]?['#777163','#817867','#6e6c60'][(row+col)%3]:pattern<2?'#e4b85f':pattern<4?'#c36554':'#447e85';c.fillRect(left+col*cw,top+row*ch,cw+.5,ch+.5);}
  const p=g.pointer??{x:x+Math.sin(g.t*2.2)*Math.min(210,w*.38),y:78+(g.t*43)%216};if(g.held){for(let i=0;i<7;i++)oval(c,p.x+Math.sin(i*2.4)*27,p.y+Math.cos(i*2.4)*17,8,7,'#efffffaa');box(c,p.x-23,p.y-10,46,20,'#e8b456',4);path(c,[[p.x,p.y-4],[p.x+21,p.y-34]],ink,8);}label(c,`洗掉 ${Math.floor(g.washed/g.dirt.length*100)}% 的烦恼`,x,341,15);
 }else if(g.kind==='brawl'){
  for(let i=0;i<w/100;i++){box(c,i*100-30,75,70,177,i%2?'#c0b8a7':'#d1c4a9',0);for(let j=0;j<3;j++)box(c,i*100-15,95+j*45,16,23,'#f7e5af',1);}c.fillStyle='#c1b69e';c.fillRect(0,270,w,90);path(c,[[0,300],[w,300]],'#a69b88',2);for(const e of g.brawlers)person(c,e.x,e.y,e.flash?'#fff':e.color,Math.sign(g.player.x-e.x),0,e.out);if(g.inv<=0||Math.sin(g.t*35)>0)person(c,g.player.x,270,'#e8b44d',g.player.face,g.player.attack);if(g.combo>1)label(c,`${g.combo} 连击`,w-75,75,22,'#b24a3c');label(c,'烦恼都是纸做的。',x,340,14);
 }else if(g.kind==='magic'){
  const reveal=g.magicState==='reveal',current=reveal?(g.trick+TRICKS.length-1)%TRICKS.length:g.trick;
  for(let i=0;i<14;i++)label(c,'✦',(i*127+41)%w,70+(i*43)%210,12,'#596276');box(c,x-95,246,190,12,'#c46864',4);path(c,[[x-72,257],[x-80,314]],'#a2a4a0',5);path(c,[[x+72,257],[x+80,314]],'#a2a4a0',5);
  box(c,x-45,162,90,81,'#111925',7);oval(c,x,162,66,13,'#111925');box(c,x-44,187,88,13,'#b86c66',0);
  if(g.magicState==='building'){for(let i=0;i<6;i++)label(c,'✦',x+Math.sin(g.t*8+i)*70,140+Math.cos(g.t*8+i)*45,24,'#f5d17a');}
  else if(reveal){const symbols=['🪑','🐟','🪙','📎','🥕','⏰'];label(c,symbols[current],x,126,49,'#fff');label(c,TRICKS[current][1],x,92,Math.min(19,w/24),'#ffe5a1');}
  label(c,TRICKS[current][0],x,335,16,'#d9d9d3');
 }
}

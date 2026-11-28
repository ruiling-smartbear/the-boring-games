import {BEAR_PARTS,BEAR_NAMES,bearFrame,snackLayout,snackSweetSpot} from './playhouse-core.js';
import {drawPaperStage} from './assets.js';
const ink='#333b41',cream='#F3E2B9',blue='#1756B8',mint='#91CDB6',coral='#EF6D5A',gold='#E5A623';
export function line(c,points,color=ink,width=2){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
export function text(c,t,x,y,size=16,color=ink){if(y>=330)return;c.fillStyle=color;c.font=`700 ${size}px "Chalkboard SE","Trebuchet MS","PingFang SC",sans-serif`;c.textAlign='center';c.fillText(t,x,y);}
export function ellipsePath(c,x,y,rx,ry,seed=0){c.beginPath();for(let i=0;i<=48;i++){const a=i*Math.PI/24,r=1+.018*Math.sin(i*2.3+seed)+.008*Math.cos(i*4.7+seed);const px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();}
export function paperOval(c,x,y,rx,ry,color,seed=0,outline=true){
  ellipsePath(c,x,y,rx,ry,seed);c.fillStyle=color;c.fill();if(outline){c.lineWidth=1.8;c.strokeStyle=ink;c.stroke();}
  if(rx<12||ry<9)return;
  c.save();c.clip();c.globalAlpha=.14;for(let i=0;i<32;i++){const px=x-rx+(i*31.73+seed*17)%(rx*2),py=y-ry+(i*19.71+seed*13)%(ry*2);line(c,[[px,py],[px+5+(i%4),py-3]],i%3?cream:'#29271F',.8);}c.restore();
}
export function paperBox(c,x,y,w,h,color,seed=0){
  c.beginPath();c.moveTo(x,y+1);c.lineTo(x+w*.35,y-1);c.lineTo(x+w,y+2);c.lineTo(x+w-1,y+h*.6);c.lineTo(x+w+1,y+h);c.lineTo(x+w*.4,y+h-1);c.lineTo(x,y+h+1);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle=ink;c.lineWidth=1.5;c.stroke();
  c.save();c.clip();c.globalAlpha=.17;for(let i=0;i<28;i++){const px=x+(i*29.3+seed*7)%w,py=y+(i*13.7+seed*5)%h;line(c,[[px,py],[px+10,py-3]],i%3?cream:ink,.8);}c.restore();
}
function drawBearLayer(c,stage){
  for(const [i,p]of BEAR_PARTS.entries()){
    if(p.id==='patch'&&stage!==1)continue;
    const color=stage===0?'#303941':stage===1?(p.black?'#303941':'#fff4d9'):'#fffdf2';
    c.save();c.translate(p.x,p.y);c.rotate(p.angle??0);paperOval(c,0,0,p.rx,p.ry,color,i, p.id!=='patch');c.restore();
    if(p.id==='ear')paperOval(c,p.x,p.y+1,11,12,stage===0?'#4b5961':stage===1?'#53616a':'#c4dfdb',i,false);
  }
  paperOval(c,0,108,28,18,stage===0?'#c6b9a0':'#fff4d9',4,false);
  for(const side of [-1,1]){paperOval(c,side*25,81,2.8,3.6,stage<2?'#fff4d9':ink,side,false);}
  paperOval(c,0,105,7,4.5,ink,7,false);line(c,[[0,110],[0,116]],ink,1.5);
  c.beginPath();c.moveTo(-11,118);c.quadraticCurveTo(-4,125,0,117);c.quadraticCurveTo(5,125,11,118);c.strokeStyle=ink;c.lineWidth=1.7;c.stroke();
  if(stage===2)for(const side of [-1,1]){c.save();c.globalAlpha=.48;paperOval(c,side*42,103,9,4,coral,8,false);c.restore();}
  for(const side of [-1,1])for(let i=0;i<3;i++)line(c,[[side*43-10+i*9,227],[side*43-9+i*9,233]],stage===0?'#65717a':'#9ab8b3',1);
}
function surface(){const c=document.createElement('canvas');c.width=300;c.height=270;return c;}
const bearLayers=[];
function bearLayer(stage){
  if(!bearLayers[stage]){const canvas=surface(),c=canvas.getContext('2d');c.translate(150,10);drawBearLayer(c,stage);bearLayers[stage]=canvas;}return bearLayers[stage];
}
const bearCache=new WeakMap();
function revealLayer(g){
  let entry=bearCache.get(g);if(!entry){entry={canvas:surface(),mask:surface(),revision:-1};bearCache.set(g,entry);}
  if(entry.revision!==g.bearRevision){
    const mask=entry.mask.getContext('2d'),c=entry.canvas.getContext('2d');mask.clearRect(0,0,300,270);
    for(const cell of g.bearCells)if(cell.p>0){mask.fillStyle=`rgba(255,255,255,${cell.p})`;mask.fillRect(150+cell.x-2.6,10+cell.y-2.6,5.2,5.2);}
    c.clearRect(0,0,300,270);c.globalCompositeOperation='source-over';c.drawImage(bearLayer(g.bearStage+1),0,0);c.globalCompositeOperation='destination-in';c.filter='blur(2px)';c.drawImage(entry.mask,0,0);c.filter='none';c.globalCompositeOperation='source-over';entry.revision=g.bearRevision;
  }
  return entry.canvas;
}
function drawWash(c,g,w){
  c.fillStyle='#d0e2cd';c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-bear-bathroom',w,360);
  const f=bearFrame(w);
  // Separate back and front rim leaves every washable patch visible above it.
  paperOval(c,w/2,319,137,22,'#68B7D4',10);paperBox(c,w/2-120,320,240,29,'#b9d9cb',3);
  for(let i=0;i<7;i++)line(c,[[w/2-112+i*35,329],[w/2-97+i*35,330]],'#fff1cd',2);
  c.save();c.translate(f.x,f.y);c.scale(f.scale,f.scale);c.drawImage(bearLayer(g.bearStage),-150,-10);
  if(g.bearStage<2)c.drawImage(revealLayer(g),-150,-10);
  for(const foam of g.foam){c.save();c.globalAlpha=Math.min(1,foam.life*2);paperOval(c,foam.x,foam.y,foam.r,foam.r*.85,'#fff9e5',foam.r,false);line(c,[[foam.x-foam.r*.4,foam.y-2],[foam.x+foam.r*.2,foam.y-3]],'#91CDB6',1);c.restore();}
  if(g.bearBrush&&(g.held||g.pointer)){
    const p=g.bearBrush;c.save();c.translate(p.x,p.y);c.rotate(Math.sin(g.t*27)*.13);paperBox(c,-23,-14,46,28,gold,2);for(let i=0;i<6;i++)line(c,[[-17+i*6,-6],[-16+i*6,7]],'#fff1cb',2);paperOval(c,12,-11,13,8,'#fff3d4',4);c.restore();
  }
  c.restore();
  if(w>520){paperBox(c,w/2-244,178,78,66,'#fff5dc',4);text(c,'洗 熊',w/2-205,204,18,blue);text(c,'越洗越离谱',w/2-205,226,12);}
  paperOval(c,w/2-151,308,25,8,'#c6b78e',5);paperBox(c,w/2-169,289,35,17,coral,8);line(c,[[w/2-161,295],[w/2-146,295]],'#ffeec9',2);
  text(c,g.bearStage===2?'北极熊：够白了，真的够白了。':g.bearStage===1?'黑眼圈、耳朵和爪子，也搓一搓。':'先把肚皮和脸蛋刷出来。',w/2,342,w<500?12:14,blue);
}
function dough(c,x,y,r,coated=false,squash=1,syrup=false){
  paperOval(c,x,y,r/squash,r*squash,coated?'#d2a253':'#fff0ce',7);
  if(coated)for(let i=0;i<17;i++){const a=i*2.4,rad=Math.sqrt((i+.4)/18)*r*.8;paperOval(c,x+Math.cos(a)*rad,y+Math.sin(a)*rad,1,1,i%2?cream:'#98713e',i,false);}
  if(syrup){line(c,[[x-r*.6,y-3],[x+2,y+2],[x+r*.7,y-1]],'#9e4d2b',4);line(c,[[x-4,y-8],[x+5,y-4]],'#ad5a2b',3);}
}
function drawSnack(c,g,w){
  c.fillStyle='#e4e7ce';c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-snack-stall',w,360);const l=snackLayout(w),boardW=Math.min(205,w*.3),trayR=Math.min(84,w*.17);
  // Paper dollhouse counter, with a lower serving shelf.
  paperBox(c,w*.08,243,w*.84,78,'#c69863',2);paperBox(c,w*.07,238,w*.86,12,'#e5c08a',1);
  for(let i=0;i<7;i++)line(c,[[w*.11+i*w*.115,255],[w*.11+i*w*.115,310]],'#a87f51',1);
  paperBox(c,w*.1,315,w*.8,11,'#b17d4a',4);
  paperBox(c,l.boardX-boardW/2,l.boardY-5,boardW,17,'#d5aa72',1);
  for(let i=0;i<3;i++){
    const x=l.boardX+(i-1)*Math.min(38,w*.065),pulse=g.gongPulses[i],y=l.boardY-30;
    line(c,[[x,y+12],[x,l.boardY-6]],'#b5874c',4);
    paperOval(c,x,y,Math.min(21,w*.038)+(pulse>0?Math.sin(g.t*80)*1.5:0),Math.min(16,w*.027),gold,i+1);paperOval(c,x,y,Math.min(13,w*.024),Math.min(10,w*.017),'#e6bf62',i,false);
    if(pulse>0){text(c,'当！',x,y-28,18+Math.sin(pulse*9)*3,blue);line(c,[[x-26,y-12],[x-31,y-18]],coral,2);line(c,[[x+26,y-12],[x+31,y-18]],coral,2);}
  }
  paperOval(c,l.trayX,l.trayY+9,trayR+6,24,'#b58a52',2);paperOval(c,l.trayX,l.trayY,trayR,23,'#dfbf79',3);
  c.save();ellipsePath(c,l.trayX,l.trayY,trayR-3,19,3);c.clip();for(let i=0;i<38;i++)line(c,[[l.trayX-trayR+i*5,l.trayY-21],[l.trayX-trayR+i*5+13,l.trayY+25]],'#b99156',1);c.restore();paperOval(c,l.trayX,l.trayY-2,trayR*.82,15,'#d6b577',7,false);
  text(c,'黄豆粉',l.trayX,l.trayY+40,w<500?12:14,ink);
  paperBox(c,l.handX-31,261,48,46,'#b76845',5);paperBox(c,l.handX-26,255,39,8,'#8d5737',2);text(c,'红糖',l.handX-7,291,12,cream);
  // Bowl sits on the serving ledge, not inside the flour basket.
  if(!['present','served'].includes(g.snackState)){paperOval(c,l.bowlX,l.bowlY+13,51,18,'#1756B8',2);paperOval(c,l.bowlX,l.bowlY,56,16,'#fff4d4',4);}
  for(const b of g.doughs){
    if(['present','served'].includes(g.snackState))continue;
    if(b.phase==='queued')continue;const squish=b.phase==='bounce'&&b.age<.1?.7:1;dough(c,b.x,b.y,b.phase==='done'?14:16,b.coated,squish,g.snackState==='served'||(g.snackState==='syrup'&&g.syrupTimer<.65));
  }
  // A small hand with a cloth sleeve kneads the next ball, no food faces.
  paperBox(c,l.handX-47,151,40,25,coral,2);paperOval(c,l.handX-4,150,25,14,'#f0c79c',5);paperOval(c,l.handX+8,141,12,8,'#f0c79c',6,false);
  if(g.batchCount<3&&g.snackState==='making')dough(c,l.handX+3,128,17+g.charge*5,false,1-g.charge*.25);
  if(g.held&&g.snackState==='making'){const sweet=snackSweetSpot(w);line(c,[[l.handX-36,103],[l.handX+36,103]],'#b6b8a5',9);line(c,[[l.handX-36+72*sweet.min,103],[l.handX-36+72*sweet.max,103]],mint,9);paperOval(c,l.handX-36+g.charge*72,103,4,7,blue,0,false);text(c,'绿区松手',l.handX,85,12,blue);}
  if(g.snackState==='syrup'){
    const flow=1-g.syrupTimer/.85;paperOval(c,l.bowlX-30,239,19,8,'#9b5939',5);line(c,[[l.bowlX-16,237],[l.bowlX+20,217]],'#ae7944',6);if(g.held)line(c,[[l.bowlX-21,243],[l.bowlX-8+Math.sin(flow*20)*12,l.bowlY-9]],'#9e4d2b',5);
  }
  if(['present','served'].includes(g.snackState)){
    const progress=g.snackState==='served'?1:Math.max(0,Math.min(1,1-g.presentTimer/1.5)),ease=1-(1-Math.min(1,progress*2))**3,scale=1+ease*(w<500?.4:.8),x=l.bowlX+(w/2-l.bowlX)*ease,y=l.bowlY-40*ease;
    c.save();c.translate(x,y);c.scale(scale,scale);paperOval(c,0,20,62,15,cream,1);paperOval(c,-53,19,19,8,'#f0c79c',3);paperOval(c,53,19,19,8,'#f0c79c',3);paperOval(c,0,5,52,20,blue,4);paperOval(c,0,-4,56,14,'#fff4d4',2);
    for(let i=0;i<3;i++)dough(c,(i-1)*20,-15-(i===1?12:0),16,true,1,true);
    for(let i=0;i<9;i++){const fall=(g.t*25+i*17)%67;line(c,[[-31+i*8,-75+fall],[-28+i*8,-76+fall]],gold,1.8);}
    c.save();c.translate(59,-42);c.rotate(-.12);paperBox(c,-29,-16,58,32,'#fff4d4',4);text(c,'巴 适',0,6,18,coral);c.restore();c.restore();
  }

  text(c,g.snackState==='failed'?g.failure:g.snackState==='present'?'三大炮，给您端上来咯！':g.snackState==='served'?'三响一碗，巴适。点一下再甩。':g.snackState==='syrup'?(g.held?'红糖汁，慢慢淋。':'三响齐了，按住淋红糖。'):`甩 ${g.batchCount} / 3 颗 · 不用赶，听个响`,w/2,348,w<500?12:15,blue);
}
export function drawPlayhouse(c,g,w){if(g.kind==='bearwash')drawWash(c,g,w);else drawSnack(c,g,w);}

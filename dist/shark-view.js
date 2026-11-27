import {drawArt,drawBackdrop} from './assets.js';
import {FISH_TYPES} from './fish-types.js';
import {SEA_BOSSES,seaStage} from './sea.js';

const ellipse=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
const circle=(c,x,y,r,color)=>ellipse(c,x,y,r,r,color);
function stroke(c,color,width=1){c.strokeStyle=color;c.lineWidth=width;}
function fish(c,x,y,species,t,scale=1){
  const f=FISH_TYPES[species]??FISH_TYPES[0];
  c.save();c.translate(x,y);c.scale(scale,scale);
  if(drawArt(c,'fish-'+f.id,-17,-14,38,28)){c.restore();return;}
  const color=['#ffd05c','#ff966c','#a9e5ef','#ddb1ee','#8ebdec','#f4e387'][species]??'#ffd05c';
  const tail=7+Math.sin(t*12+x*.04)*2;
  c.fillStyle=color;stroke(c,'#285a89',1.4);
  c.beginPath();c.moveTo(7,0);c.lineTo(20,-tail);c.lineTo(20,tail);c.closePath();c.fill();c.stroke();
  if(f.shape==='diamond'){
    c.beginPath();c.moveTo(-14,0);c.lineTo(0,-14);c.lineTo(12,0);c.lineTo(0,14);c.closePath();c.fill();c.stroke();
    stroke(c,'#fff3fd',3);c.beginPath();c.moveTo(0,-9);c.lineTo(0,10);c.stroke();
  }else{
    const rx=f.shape==='slender'?16:f.shape==='swift'?15:f.shape==='tall'?10:12;
    const ry=f.shape==='slender'?5:f.shape==='tall'?12:8;
    ellipse(c,-1,0,rx,ry,color);c.stroke();
    stroke(c,f.shape==='tall'?'#8b9061':'#fff4d8',f.shape==='striped'?3:2);
    if(['striped','tall'].includes(f.shape)){c.beginPath();c.moveTo(-3,-ry+2);c.lineTo(-3,ry-2);c.moveTo(4,-ry+2);c.lineTo(4,ry-2);c.stroke();}
    if(['slender','swift'].includes(f.shape)){c.beginPath();c.moveTo(-12,2);c.lineTo(10,2);c.stroke();}
    if(f.shape==='swift'){c.fillStyle=color;c.beginPath();c.moveTo(-1,-5);c.lineTo(6,-13);c.lineTo(8,-3);c.fill();}
  }
  circle(c,-8,-2,3,'#fffdf3');circle(c,-9,-2,1.6,'#233f65');c.restore();
}
function background(c,g,w){
  const stage=seaStage(g.sea),gradient=c.createLinearGradient(0,0,0,360);
  gradient.addColorStop(0,stage.top);gradient.addColorStop(1,stage.bottom);
  c.fillStyle=gradient;c.fillRect(0,0,w,360);drawBackdrop(c,stage.art,0,0,w,360);
  if(g.transition>0&&g.sea>0){c.save();c.globalAlpha=g.transition/2;drawBackdrop(c,seaStage(g.sea-1).art,0,0,w,360);c.restore();}
  // Slow-moving caustics and bubbles keep the illustrated background alive.
  c.save();c.globalAlpha=.11;stroke(c,'#d7ffff');
  for(let i=0;i<5;i++){const y=60+i*61;c.beginPath();for(let x=0;x<=w;x+=15){const yy=y+Math.sin(x/83+g.t*.55+i)*4;x?c.lineTo(x,yy):c.moveTo(x,yy);}c.stroke();}c.restore();
  for(let i=0;i<14;i++){const x=((i*137-g.t*(8+i%3*5))%(w+60)+w+60)%(w+60),y=340-(g.t*(10+i%3*3)+i*39)%310;c.save();c.globalAlpha=.18+(i%3)*.08;stroke(c,'#dcffff',1.1);c.beginPath();c.arc(x,y,2+i%3,0,Math.PI*2);c.stroke();c.restore();}
}
function projectile(c,b){
  c.save();c.translate(b.x,b.y);
  if(b.type==='ink'){
    ellipse(c,0,0,11,9,'#343e76');circle(c,4,-5,5,'#4a528b');circle(c,-4,2,3,'#747ba5');
    stroke(c,'#a9b2dd',1);c.beginPath();c.arc(0,0,11,0,Math.PI*2);c.stroke();
  }else if(b.type==='shell'){
    c.rotate(b.age*5);circle(c,0,0,10,'#c7e8e9');stroke(c,'#477ea1',2);c.beginPath();for(let a=0;a<Math.PI*4;a+=.1){const r=a*.65;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.stroke();
  }else{
    c.rotate(-Math.PI/2);c.fillStyle='#ffce6b';stroke(c,'#bc804b',1.5);c.beginPath();c.moveTo(0,-10);c.lineTo(7,6);c.lineTo(-7,6);c.closePath();c.fill();c.stroke();
  }c.restore();
}
function boss(c,g,w){
  const b=g.boss;if(!b)return;const config=SEA_BOSSES[b.kind];
  if(b.warn>0){
    c.save();c.globalAlpha=.3+Math.sin(g.t*20)*.1;c.fillStyle=config.color;c.fillRect(45,b.target-10,b.x-65,20);c.restore();
    stroke(c,'#fff1ba',1.5);c.setLineDash([6,7]);c.beginPath();c.moveTo(50,b.target);c.lineTo(b.x-36,b.target);c.stroke();c.setLineDash([]);
  }
  c.save();c.translate(b.x,b.y);const pulse=1+Math.sin(g.t*3)*.025;c.scale(pulse,pulse);
  if(b.hit>0)c.globalAlpha=.65;
  if(!drawArt(c,config.art,-61,-62,124,124))circle(c,0,0,40,config.color);
  c.restore();
  const y=Math.max(53,b.y-73),x=Math.min(w-112,b.x-50);
  c.fillStyle='#063762aa';c.fillRect(x-2,y-2,104,9);c.fillStyle='#deedf34d';c.fillRect(x,y,100,5);c.fillStyle=config.color;c.fillRect(x,y,100*Math.max(0,b.hp)/b.max,5);
}
export function drawShark(c,g,w){
  background(c,g,w);
  for(const o of g.obstacles){
    if(o.dead)continue;
    if(o.type==='fish'){fish(c,o.x+10,o.y,o.species,g.t);continue;}
    c.save();c.translate(o.x+18,o.top?0:360);if(o.top)c.scale(1,-1);
    if(!drawArt(c,'rock',-30,-72,68,72))ellipse(c,0,-20,22,40,'#82a8bf');c.restore();
  }
  boss(c,g,w);
  for(const b of g.bullets)projectile(c,b);
  for(const b of g.bubbles){circle(c,b.x,b.y,5.5,'#baf4ff44');stroke(c,'#dcfbff',1.6);c.beginPath();c.arc(b.x,b.y,5,0,Math.PI*2);c.stroke();circle(c,b.x-1.5,b.y-1.8,1.5,'#fff');}
  for(const b of g.bites){const progress=1-b.life/.28;fish(c,b.x+(139-b.x)*progress,b.y+(g.y-b.y)*progress,b.species,g.t,Math.max(0,1-progress));}
  if(!(g.inv>0&&Math.floor(g.inv*10)%2===0)){
    const growth=Math.min(22,g.foods*1.5),chomp=g.bite/.25;
    c.save();c.translate(100,g.y+Math.sin(g.t*4)*1.2);c.rotate(g.v/1800);c.scale(1+chomp*.1,1-chomp*.07);
    if(!drawArt(c,'shark',-56-growth/2,-29,116+growth,58))ellipse(c,0,0,40,23,'#6ec5f7');
    if(g.bite>0){ellipse(c,40+growth/2,10,8,5+chomp*3,'#22416d');ellipse(c,42+growth/2,13,4,2,'#ffb4bf');}
    c.restore();
  }
  for(const p of g.popups){c.save();c.globalAlpha=Math.min(1,p.life*2);c.font='bold 17px ui-monospace,monospace';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#245e9e';c.strokeText(p.text,p.x,p.y);c.fillStyle='#fff7b5';c.fillText(p.text,p.x,p.y);c.restore();}
}

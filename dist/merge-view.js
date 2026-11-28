import {paperOval as oval,line} from './playhouse-view.js';
import {drawPaperStage} from './assets.js';
import {MERGE_RADII} from './merge-core.js';
const cream='#F3E2B9',ink='#333b41',coral='#EF6D5A',gold='#E5A623',mint='#91CDB6';
function poly(c,points,col,stroke=true){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();if(stroke){c.lineWidth=1.3;c.strokeStyle=ink;c.stroke();}}
function leaf(c,r){poly(c,[[0,-r*.78],[r*.1,-r*1.03],[r*.49,-r*1.03],[r*.3,-r*.78]],mint);}
export function paperFruit(c,x,y,r,level=0,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.lineWidth=1.3;
 const colors=['#9d82aa',coral,'#e9a13e','#e5c154','#9fb66c','#df7357','#e6a39a',gold,'#c4a57c','#719c71','#8fab69'];
 if(level===0){oval(c,0,0,r,r,'#9d82aa',1);for(let i=0;i<5;i++){const a=i*2.4;oval(c,Math.sin(a)*r*.45,Math.cos(a)*r*.4,r*.32,r*.31,i%2?'#aa90b3':'#8c729b',i,false);}leaf(c,r);}
 else if(level===9){oval(c,0,0,r,r,'#6f9b6e',level);oval(c,0,-1,r*.87,r*.86,cream,3,false);oval(c,0,-2,r*.77,r*.75,coral,2,false);for(let i=0;i<11;i++){const a=i*2.4,d=r*(.26+(i%3)*.17);oval(c,Math.cos(a)*d,Math.sin(a)*d,1.3,2.2,ink,i,false);}}
 else{
  oval(c,0,0,r,r,colors[level],level);
  if(level===1){line(c,[[0,-r*.85],[r*.13,-r*1.4],[r*.5,-r*1.55]],'#64816b',1.3);}
  if(level===2){leaf(c,r);for(let i=0;i<8;i++)oval(c,Math.sin(i*2.4)*r*.65,Math.cos(i*2.4)*r*.6,.65,.8,'#be8238',i,false);}
  if(level===3){poly(c,[[-r*.86,-r*.28],[-r*1.05,0],[-r*.86,r*.22]],'#e5c154',false);poly(c,[[r*.85,-r*.25],[r*1.05,0],[r*.85,r*.24]],'#e5c154',false);line(c,[[-r*.55,-r*.35],[r*.35,-r*.45]],cream,1.6);}
  if(level===4){oval(c,0,0,r*.66,r*.66,'#bdcc81',3,false);oval(c,0,0,r*.18,r*.25,cream,4,false);for(let i=0;i<13;i++){const a=i*Math.PI*2/13;line(c,[[Math.cos(a)*r*.33,Math.sin(a)*r*.33],[Math.cos(a)*r*.5,Math.sin(a)*r*.5]],ink,1);}}
  if(level===5){poly(c,[[0,-r*.9],[-r*.34,-r*.64],[-r*.2,-r*.97],[-r*.56,-r*.98],[-r*.13,-r*1.07],[0,-r*1.3],[r*.17,-r*1.05],[r*.56,-r*.9],[r*.2,-r*.84],[r*.28,-r*.59]],'#77976d');}
  if(level===6){line(c,[[r*.05,-r*.7],[-r*.14,-r*.2],[r*.03,r*.7]],'#bd827d',1.6);leaf(c,r);}
  if(level===7){c.save();c.beginPath();c.arc(0,0,r*.94,0,Math.PI*2);c.clip();for(let i=-3;i<4;i++){line(c,[[-r,i*r*.3],[r,i*r*.3+r*.7]],'#bd8f32',1);line(c,[[-r,i*r*.3],[r,i*r*.3-r*.7]],'#bd8f32',1);}c.restore();poly(c,[[-r*.47,-r*.78],[-r*.64,-r*1.24],[-r*.19,-r*1.06],[-r*.13,-r*1.4],[r*.15,-r*1.07],[r*.54,-r*1.22],[r*.42,-r*.78]],'#719c71');}
  if(level===8){line(c,[[-r*.46,-r*.8],[-r*.65,-r*.15],[-r*.5,r*.69]],'#947d60',1.7);line(c,[[r*.49,-r*.8],[r*.61,0],[r*.5,r*.71]],'#947d60',1.7);for(const [px,py]of [[-.13,-.44],[.15,-.43],[0,-.19]])oval(c,px*r,py*r,2,2.6,'#806a52',0,false);}
  if(level===10){c.save();c.beginPath();c.arc(0,0,r*.94,0,Math.PI*2);c.clip();for(let i=-2;i<=2;i++){const px=i*r*.35;line(c,[[px,-r],[px-r*.12,-r*.4],[px+r*.08,r*.2],[px-r*.08,r]],'#527d60',r*.09);}c.restore();line(c,[[0,-r*.88],[r*.13,-r*1.09],[r*.32,-r*1.08]],'#527d60',2.2);}
 }
 c.restore();
}
function caption(c,s,x,y,size=9){c.fillStyle=ink;c.font=`700 ${size}px "Chalkboard SE","PingFang SC",sans-serif`;c.textAlign='center';c.fillText(s,x,y);}
export function drawMerge(c,g,w){
 c.fillStyle=cream;c.fillRect(0,0,w,360);drawPaperStage(c,'moyu-snack-stall',w,360);
 // A quiet paper panel keeps the small fruit silhouettes readable.
 poly(c,[[16,20],[284,22],[282,352],[18,350]],'#f8eccd');
 const b=g.mergeBounds(),floor=g.mergeWalls(b.bottom);
 poly(c,[[b.left-5,65],[b.right+5,65],[floor.right+5,346],[floor.left-5,346]],'#b18b5e');
 poly(c,[[b.left,65],[b.right,65],[floor.right,b.bottom],[floor.left,b.bottom]],'#f5e5c1');
 c.save();c.globalAlpha=.19;for(let i=0;i<38;i++){const y=88+i*6.5;line(c,[[b.left+8,y],[b.left+35+i%5*23,y-1]],'#bda57d',.65);}c.restore();
 c.save();c.setLineDash([3,4]);line(c,[[b.left+4,b.top],[b.right-4,b.top]],g.mergeDanger>0?coral:'#bba783',1);c.restore();
 poly(c,[[20,5],[105,6],[104,28],[19,27]],'#f8eccd');caption(c,'下一颗',70,20,9);paperFruit(c,34,17,Math.min(8,MERGE_RADII[g.mergeAfter]),g.mergeAfter);
 if(g.shot<=0){
  const target=g.mergeBalls.filter(f=>Math.abs(f.x-g.mergeX)<f.r+MERGE_RADII[g.mergeNext]);
  const y=Math.min(b.bottom,...target.map(f=>f.y-Math.sqrt(Math.max(0,(f.r+MERGE_RADII[g.mergeNext])**2-(f.x-g.mergeX)**2))));
  c.save();c.globalAlpha=.4;c.setLineDash([2,4]);line(c,[[g.mergeX,53],[g.mergeX,Math.max(55,y)]],'#8b9b85',.7);c.restore();
  paperFruit(c,g.mergeX,42,MERGE_RADII[g.mergeNext],g.mergeNext);
 }
 for(const f of g.mergeBalls){const bump=(f.bump||0)/.16,birth=f.born?1-.2*f.born/.18:1;c.save();c.translate(f.x,f.y);c.scale(birth*(1+bump*.055),birth*(1-bump*.055));paperFruit(c,0,0,f.r,f.level,f.angle||0);c.restore();}
 for(const f of g.mergeFlashes){const age=1-f.life/.28;c.save();c.globalAlpha=f.life/.28;for(let i=0;i<7;i++){const a=i*Math.PI*2/7,x=f.x+Math.cos(a)*(f.r+5+age*13),y=f.y+Math.sin(a)*(f.r+5+age*13);line(c,[[x,y],[x+Math.cos(a)*4,y+Math.sin(a)*4]],i%2?gold:coral,1.6);}if(f.combo>1)caption(c,'×'+f.combo,f.x,f.y-f.r-5-age*9,12);c.restore();}
 line(c,[[floor.left-4,343],[floor.right+4,343]],'#846d4e',2);
}

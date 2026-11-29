import {pianoInstrument} from './piano-music.js';
// Shared by the arcade and the offline Mac pet. Canvas art stays transparent.
export const PIANO_CATS=[
 {id:'ginger',name:'橘子',coat:'#DBA35B',patch:'#A96339',pattern:'tabby'},
 {id:'tuxedo',name:'燕尾服',coat:'#41464B',patch:'#FFF1D6',pattern:'tuxedo'},
 {id:'calico',name:'三花',coat:'#F5E9CF',patch:'#D18B4C',pattern:'calico'},
 {id:'black',name:'煤球',coat:'#383A40',patch:'#55565B',pattern:'solid'},
 {id:'white',name:'奶盖',coat:'#FFF3DC',patch:'#E7D5BB',pattern:'fluffy'},
 {id:'siamese',name:'挖煤',coat:'#DDCBA8',patch:'#6A584C',pattern:'point'},
 {id:'blue',name:'蓝莓',coat:'#8FADB4',patch:'#5F7E8A',pattern:'solid'},
 {id:'silver',name:'小虎',coat:'#C2C2B6',patch:'#6F7778',pattern:'tabby'},
 {id:'cow',name:'奶牛',coat:'#F3E7CD',patch:'#43494C',pattern:'cow'},
 {id:'tortie',name:'玳瑁',coat:'#55504B',patch:'#C28A50',pattern:'tortie'},
 {id:'fold',name:'年糕',coat:'#C5B1A1',patch:'#948173',pattern:'fold'},
 {id:'ragdoll',name:'布丁',coat:'#EEE1C9',patch:'#969994',pattern:'ragdoll'},
];
export const pianoCat=id=>PIANO_CATS.find(cat=>cat.id===id)??PIANO_CATS[0];
const ink='#333B41',cream='#FFF1D6';
function ovalPath(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,-.025,0,Math.PI*2);}
function paper(c,path,color,seed=0,outline=true){
 c.save();path();c.fillStyle=color;c.fill();c.clip();
 c.globalAlpha=.17;c.lineWidth=.8;
 for(let i=0;i<155;i++){const y=-125+(i*17.71+seed*11)%230,x=-110+(i*31.73+seed*17)%220;c.strokeStyle=i%3?'#FFF2D4':ink;c.beginPath();c.moveTo(x,y+2);c.lineTo(x+3+i%7,y-1-i%3);c.stroke();}
 c.restore();if(outline){path();c.strokeStyle=ink;c.lineWidth=2.2;c.lineJoin='round';c.stroke();}
}
const oval=(c,x,y,rx,ry,color,seed=0,outline=true)=>paper(c,()=>ovalPath(c,x,y,rx,ry),color,seed,outline);
function polygon(c,points,color,outline=true){paper(c,()=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();},color,2,outline);}
function stroke(c,points,color=ink,width=1.6){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
function headPath(c){c.beginPath();c.moveTo(-57,-22);c.bezierCurveTo(-71,-62,-34,-89,0,-78);c.bezierCurveTo(41,-88,72,-57,58,-22);c.bezierCurveTo(49,13,-47,13,-57,-22);c.closePath();}
function outfit(c,id,t){
 if(id==='ginger'){polygon(c,[[-43,8],[43,8],[49,56],[-46,56]],'#91B6A4');stroke(c,[[-34,28],[32,28]],cream,3);polygon(c,[[-8,4],[13,5],[6,34]],'#D67864');}
 if(id==='tuxedo'){polygon(c,[[-44,5],[0,22],[44,5],[52,58],[-51,58]],'#52607A');polygon(c,[[-17,5],[0,14],[-17,23]],'#D77867');polygon(c,[[17,5],[0,14],[17,23]],'#D77867');for(let i=0;i<3;i++)oval(c,0,28+i*9,1.8,1.8,'#E7C981',0,false);}
 if(id==='calico'){polygon(c,[[-24,7],[25,7],[37,59],[-34,59]],'#F1D8B7');stroke(c,[[-20,13],[20,13]],'#D87870',3);oval(c,0,35,12,14,'#D77867',0);for(let i=0;i<5;i++)oval(c,(i%2?5:-5),29+i*3,1,1.2,cream,0,false);polygon(c,[[-11,22],[0,16],[11,22]],'#81A78A',false);}
 if(id==='black'){polygon(c,[[-40,5],[42,5],[48,57],[-46,57]],'#C0D0CE');paper(c,()=>{c.beginPath();c.rect(-20,22,40,24);},'#DFB268');for(let i=0;i<3;i++)oval(c,-11+i*11,32,2,2,['#D87965','#6C9DAD','#F3D688'][i],0,false);}
 if(id==='white'){polygon(c,[[-43,7],[43,7],[48,57],[-46,57]],'#9CB3C7');for(let i=0;i<5;i++){oval(c,(i%3-1)*24,20+Math.floor(i/3)*22,9,4,cream,i,false);}stroke(c,[[0,13],[0,52]],'#708C9C',1);}
 if(id==='siamese'){polygon(c,[[-39,6],[39,6],[52,59],[-51,59]],'#BD9B6E');polygon(c,[[-24,6],[-7,25],[-23,34],[-2,57],[6,19]],'#DFC6A0');for(let i=0;i<2;i++)oval(c,17,31+i*16,2,2,ink,0,false);}
 if(id==='blue'){oval(c,0,43,61,20,'#DCC567',3);oval(c,0,40,39,10,'#92B4B0',2);oval(c,48,30,14,13,'#E5CC76',1);polygon(c,[[59,29],[73,33],[59,36]],'#D27C60');oval(c,51,26,1.5,2,ink,0,false);}
 if(id==='silver'){polygon(c,[[-41,6],[41,6],[48,58],[-47,58]],'#735B76');stroke(c,[[-27,10],[22,56]],'#D5B16E',7);for(const s of [-1,1])for(let i=0;i<3;i++)oval(c,s*34,24+i*9,1.5,1.5,cream,0,false);}
 if(id==='cow'){polygon(c,[[-39,7],[39,7],[48,58],[-47,58]],'#7F9AAB');polygon(c,[[-31,7],[30,7],[0,37]],'#CB7D65');for(let i=0;i<4;i++)oval(c,(i-1.5)*10,14,1,1,cream,0,false);}
 if(id==='tortie'){polygon(c,[[-33,7],[31,7],[42,60],[-41,60]],'#779E9B');for(let i=0;i<7;i++)oval(c,-25+(i*17)%49,20+(i*13)%32,2+i%3,2,['#D87965','#E9C665','#8FA8BD'][i%3],i,false);}
 if(id==='fold'){polygon(c,[[-46,1],[42,3],[39,20],[-44,19]],'#9BB7A4');polygon(c,[[13,10],[34,12],[28,60],[7,56]],'#9BB7A4');for(let i=0;i<4;i++)stroke(c,[[12,26+i*8],[30,28+i*8]],'#E2CD9A',2);}
 if(id==='ragdoll'){polygon(c,[[-43,5],[42,5],[62,58],[-59,58]],'#A39BB7');for(let i=0;i<7;i++)oval(c,-28+i*9,10+Math.abs(i-3)*1.8,6,8,cream,i);oval(c,0,18,5,6,'#79AAA6',0);}
}
function headwear(c,id,t){
 if(id==='ginger'){oval(c,-2,-88,43,13,'#8DAEAC',1);polygon(c,[[28,-91],[49,-104],[49,-80]],'#6F9294');oval(c,-25,-90,1.5,2,ink,0,false);stroke(c,[[-12,-97],[-7,-90],[-12,-83]],'#C7D5BE',2);}
 if(id==='tuxedo'){polygon(c,[[-28,-87],[-25,-112],[25,-111],[29,-85]],'#414A55');oval(c,0,-85,42,5,'#414A55',2);stroke(c,[[-25,-91],[26,-90]],'#D4B16D',5);}
 if(id==='calico'){stroke(c,[[-48,-60],[-41,-84],[0,-93],[40,-84],[48,-60]],'#BA7471',4);oval(c,0,-98,13,15,'#CB7168',2);polygon(c,[[-13,-110],[0,-116],[12,-108],[0,-106]],'#83A188');for(let i=0;i<5;i++)oval(c,(i%2?4:-4),-106+i*4,1,1,cream,0,false);}
 if(id==='black'){c.save();c.globalAlpha=.35;oval(c,0,-43,78,72,'#D5E3DB',2,false);c.restore();c.beginPath();c.ellipse(0,-43,78,72,0,0,Math.PI*2);c.strokeStyle='#A0BFC5';c.lineWidth=4;c.stroke();stroke(c,[[-58,-79],[-48,-91],[-36,-97]],cream,4);oval(c,-72,-40,7,16,'#DAB875',0);oval(c,72,-40,7,16,'#DAB875',1);}
 if(id==='white'){oval(c,0,-91,37,17,'#FFF0D3',0);oval(c,0,-96,15,11,'#DFC166',1,false);}
 if(id==='siamese'){oval(c,0,-89,52,6,'#A08663',1);polygon(c,[[-32,-91],[-27,-112],[27,-111],[35,-89]],'#BDA37B');stroke(c,[[-31,-96],[33,-96]],'#655E55',4);}
 if(id==='blue'){stroke(c,[[-54,-48],[53,-48]],'#CEB46C',5);for(const s of [-1,1]){oval(c,s*22,-43,18,13,'#C9DED2',1);stroke(c,[[s*22-7,-47],[s*22+4,-50]],cream,2);}stroke(c,[[55,-34],[66,-34],[66,-77]],'#D6C16D',6);}
 if(id==='silver'){for(const s of [-1,1])polygon(c,[[s*21,-58],[s*25,-47],[s*37,-47],[s*28,-39],[s*32,-27],[s*21,-34],[s*10,-27],[s*13,-39],[s*5,-47],[s*17,-47]],'#D7BA6C');stroke(c,[[-6,-44],[6,-44]],'#D7BA6C',2);}
 if(id==='cow'){oval(c,0,-87,60,8,'#A98859',1);polygon(c,[[-36,-91],[-25,-114],[-2,-107],[23,-113],[35,-90]],'#C2A16D');stroke(c,[[-33,-94],[32,-94]],'#826A51',4);}
 if(id==='tortie'){oval(c,-2,-91,43,16,'#B77A6B',2);stroke(c,[[-2,-108],[4,-111]],'#745C52',3);lineBrush(c);}
 if(id==='fold'){oval(c,-42,-72,14,11,'#DCC5A0',0);oval(c,42,-72,14,11,'#DCC5A0',1);stroke(c,[[-43,-81],[-24,-104],[25,-104],[43,-81]],'#C1A98E',4);}
 if(id==='ragdoll'){polygon(c,[[-26,-86],[-29,-111],[-13,-100],[0,-117],[13,-100],[28,-111],[25,-86]],'#DEC06E');for(const [x,y]of [[-23,-108],[0,-115],[23,-108]])oval(c,x,y,3,3,'#D18173',0);oval(c,0,-92,3,4,'#80ACA8',0,false);}
}
function lineBrush(c){stroke(c,[[35,-70],[47,-108]],'#D2B575',4);polygon(c,[[43,-108],[49,-120],[52,-107]],'#728D9C');}
export function drawPianoCat(c,{id='ginger',x=0,y=0,scale=1,t=0,active=false,note=7,paws=false}={}){
 const cat=pianoCat(id),p=cat.pattern,bop=active?Math.sin(t*22)*2.5:Math.sin(t*1.5)*.8;
 c.save();c.translate(x,y+bop);c.scale(scale,scale);
 // A slow curling tail, with a sharper flick while playing.
 c.save();c.translate(45,31);c.rotate(Math.sin(t*(active?7:1.8))*.15);stroke(c,[[0,0],[25,-5],[31,-22],[23,-31]],ink,15);stroke(c,[[0,0],[25,-5],[31,-22],[23,-31]],cat.coat,11);c.restore();
 oval(c,0,27,58,39,cat.coat,1);
 if(['tuxedo','ragdoll','point','calico','cow'].includes(p))oval(c,0,30,28,33,cream,2,false);
 outfit(c,id,t);
 if(p==='fold'){
  polygon(c,[[-54,-50],[-65,-83],[-24,-67]],cat.coat);polygon(c,[[24,-67],[62,-80],[55,-48]],cat.coat);
 }else{
  polygon(c,[[-54,-40],[-51,-102],[-16,-72]],cat.coat);polygon(c,[[16,-72],[51,-102],[57,-40]],cat.coat);
  polygon(c,[[-46,-69],[-46,-91],[-30,-74]],'#D99C95',false);polygon(c,[[30,-74],[47,-91],[48,-67]],'#D99C95',false);
 }
 paper(c,()=>headPath(c),cat.coat);
 c.save();headPath(c);c.clip();
 if(p==='tabby'){
  for(const s of [-1,1]){stroke(c,[[s*52,-56],[s*39,-47]],cat.patch,5);stroke(c,[[s*58,-33],[s*45,-30]],cat.patch,4);}
  stroke(c,[[-16,-72],[-12,-57],[-3,-65],[6,-55],[14,-73]],cat.patch,5);
 }
 if(p==='point'||p==='ragdoll'){
  oval(c,0,-38,44,39,cat.patch,3,false);
  if(p==='ragdoll')polygon(c,[[0,-77],[-25,0],[29,0]],cream,false);
 }
 if(p==='tuxedo')polygon(c,[[0,-70],[-18,-23],[-33,-2],[35,0],[17,-23]],cream,false);
 if(['calico','cow','tortie'].includes(p)){
  oval(c,-35,-59,28,31,cat.patch,3,false);oval(c,40,-13,25,21,p==='calico'?'#52504B':cat.patch,4,false);
  if(p!=='cow')oval(c,39,-66,19,17,p==='calico'?'#52504B':'#D4A368',1,false);
 }
 if(p==='fluffy'){stroke(c,[[-55,-24],[-65,-15],[-48,-12]],cat.patch,2);stroke(c,[[55,-24],[65,-15],[48,-12]],cat.patch,2);}
 c.restore();
 const dark=['black','tuxedo','tortie'].includes(id),eye=dark?'#F5D78F':ink,blink=Math.sin(t*.9)> .994;
 for(const s of [-1,1]){
  if(active||blink)stroke(c,[[s*20-5,-41],[s*20,-38],[s*20+5,-42]],eye,2.1);
  else oval(c,s*21,-41,2.7,3.5,eye,0,false);
  for(let i=0;i<2;i++)stroke(c,[[s*31,-22+i*7],[s*66,-28+i*16]],dark?'#C2B8A4':ink,1.2);
 }
 polygon(c,[[-4,-28],[4,-28],[0,-23]],'#D98B83',false);stroke(c,[[-7,-18],[0,-14],[7,-18]],dark?cream:ink,1.3);
 headwear(c,id,t);
 if(paws){for(const s of [-1,1])oval(c,s*30+(note-7)*1.6,66+(active?Math.sin(t*25+s)*4:0),17,11,['tuxedo','point','cow','ragdoll'].includes(p)?(p==='point'?cat.patch:cream):cat.coat,s);}
 c.restore();
}
export function drawCatPaws(c,{id='ginger',x=0,y=0,t=0,active=false,note=7,scale=1}={}){
 const cat=pianoCat(id);c.save();c.translate(x,y);c.scale(scale,scale);
 for(const s of [-1,1]){const px=s*30+(note-7)*1.6,py=active?Math.sin(t*25+s)*4:0;oval(c,px,py,18,11,['tuxedo','cow','ragdoll'].includes(cat.pattern)?cream:cat.pattern==='point'?cat.patch:cat.coat,s);for(let i=-1;i<=1;i++)stroke(c,[[px+i*5,py+4],[px+i*5,py+7]],ink,.8);}
 c.restore();
}
export function drawPetPiano(c,{width=400,height=300,id='ginger',t=0,notes=[],lastNote=7,instrument='upright'}={}){
 c.save();c.scale(width/400,height/300);const active=notes.length>0;
 const piano=pianoInstrument(instrument);
 drawPianoCat(c,{id,x:200,y:164,t,active,note:lastNote});
 polygon(c,[[33,210],[360,210],[370,273],[30,273]],piano.color);
 if(instrument==='grand')polygon(c,[[40,208],[55,186],[345,186],[360,208]],'#41464B');
 if(instrument==='organ')for(let i=0;i<5;i++)oval(c,155+i*22,205,3,3,piano.accent,0);
 if(instrument==='toy')for(let i=0;i<8;i++)oval(c,48+i*43,269,2,2,piano.accent,0,false);
 if(instrument==='musicbox')polygon(c,[[35,211],[55,192],[345,192],[363,211]],piano.accent);
 polygon(c,[[30,273],[370,273],[362,283],[37,283]],'#254861');
 for(let i=0;i<14;i++){
  const hit=notes.some(n=>n.index===i);const x=43+i*22.4;polygon(c,[[x,215],[x+21.5,215],[x+22.3,263],[x-1,263]],hit?'#EDC267':'#FFF0D0');
 }
 for(let i=0;i<13;i++)if(![2,6,9].includes(i)){const x=61+i*22.4;polygon(c,[[x,214],[x+11,214],[x+12,242],[x,242]],ink);}
 drawCatPaws(c,{id,x:200,y:214,t,active,note:lastNote});
 c.fillStyle='#1756B8';c.font='bold 24px Georgia';c.textAlign='center';
 for(const n of notes){c.save();c.globalAlpha=Math.min(1,n.life*2);c.fillText(n.index%2?'♪':'♫',65+n.index*21,166-(.8-n.life)*115);c.restore();}
 c.restore();
}

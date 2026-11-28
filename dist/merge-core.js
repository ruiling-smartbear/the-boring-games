import {clamp} from './core.js';

export const MERGE_RADII=[8,10,13,16,20,24,29,34,39,45,52];
export const MERGE_NAMES=['葡萄','樱桃','橘子','柠檬','猕猴桃','番茄','桃子','菠萝','椰子','半个西瓜','大西瓜'];
export const MERGE_POINTS=[0,1,3,6,10,15,21,28,36,45,55];
export function mergeBounds(width){const size=Math.min(224,width-48);return {left:(width-size)/2,right:(width+size)/2,top:76,bottom:340};}
export function mergeWalls(width,y){const b=mergeBounds(width),inset=6*clamp((y-68)/(b.bottom-68),0,1);return {left:b.left+inset,right:b.right-inset};}
export function dropMergeFruit(g){
 if(g.status!=='running'||g.shot>0)return false;
 const r=MERGE_RADII[g.mergeNext],wall=g.mergeWalls(42);
 g.mergeBalls.push({x:clamp(g.mergeX,wall.left+r,wall.right-r),y:42,r,level:g.mergeNext,vx:(g.random()-.5)*4,vy:12,age:0,angle:0,omega:0,bump:0,born:0});
 g.mergeNext=g.mergeAfter;g.mergeAfter=Math.min(4,Math.floor(g.random()*5));g.shot=.42;g.events.push('drop');return true;
}
function confine(g,b){
 const wall=g.mergeWalls(b.y),slope=6/272;
 if(b.x-b.r<wall.left){b.x=wall.left+b.r;const vn=(b.vx-b.vy*slope)/(1+slope*slope);if(vn<0){b.vx-=vn*1.16;b.vy+=vn*slope*1.16;}b.omega+=(b.vy/b.r-b.omega)*.015;}
 if(b.x+b.r>wall.right){b.x=wall.right-b.r;const vn=(-b.vx-b.vy*slope)/(1+slope*slope);if(vn<0){b.vx+=vn*1.16;b.vy+=vn*slope*1.16;}b.omega+=(-b.vy/b.r-b.omega)*.015;}
 const floor=g.mergeBounds().bottom;
 if(b.y+b.r>floor){b.y=floor-b.r;if(b.vy>0){if(b.vy>55)b.bump=.14;b.vy=b.vy>28?-b.vy*.12:0;}b.vx*=.985;b.omega+=(b.vx/b.r-b.omega)*.15;}
}
function combine(g,a,b){
 const level=a.level+1,m1=a.r*a.r,m2=b.r*b.r,total=m1+m2,x=(a.x*m1+b.x*m2)/total,y=(a.y*m1+b.y*m2)/total;
 a.dead=b.dead=true;g.mergeBalls.push({x,y,r:MERGE_RADII[level],level,vx:(a.vx*m1+b.vx*m2)/total,vy:(a.vy*m1+b.vy*m2)/total,age:Math.min(a.age,b.age),angle:((a.angle||0)+(b.angle||0))/2,omega:((a.omega||0)+(b.omega||0))*.35,bump:.16,born:.18});
 g.score+=MERGE_POINTS[level];g.popped++;g.mergeCombo=g.mergeChainTime>0?g.mergeCombo+1:1;g.mergeChainTime=.85;
 g.mergeFlashes.push({x,y,r:MERGE_RADII[level],life:.28,combo:g.mergeCombo});g.events.push('merge');g.burst(x,y,['#E5A623','#91CDB6','#EF6D5A'][level%3],7);
 if(level===10){g.melonCount++;g.events.push('sheet');g.shake=4;}
}
function solvePair(g,a,b){
 if(a.dead||b.dead)return;
 const dx=b.x-a.x,dy=b.y-a.y,raw=Math.hypot(dx,dy),distance=raw||1,nx=raw?dx/distance:1,ny=raw?dy/distance:0,overlap=a.r+b.r-raw;
 if(overlap<-.15)return;
 if(a.level===b.level&&a.level<MERGE_RADII.length-1){combine(g,a,b);return;}
 const ma=a.r*a.r,mb=b.r*b.r,ia=1/ma,ib=1/mb,sum=ia+ib,correction=Math.max(0,overlap-.015)*.8/sum;
 a.x-=nx*correction*ia;a.y-=ny*correction*ia;b.x+=nx*correction*ib;b.y+=ny*correction*ib;
 const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
 if(speed>=0)return;
 const impulse=-(1+(speed<-45?.14:0))*speed/sum;
 a.vx-=impulse*nx*ia;a.vy-=impulse*ny*ia;b.vx+=impulse*nx*ib;b.vy+=impulse*ny*ib;
 const tx=-ny,ty=nx,vt=(b.vx-a.vx)*tx+(b.vy-a.vy)*ty-a.omega*a.r-b.omega*b.r,jt=clamp(-vt/(3*sum),-impulse*.23,impulse*.23);
 a.vx-=jt*tx*ia;a.vy-=jt*ty*ia;b.vx+=jt*tx*ib;b.vy+=jt*ty*ib;a.omega-=2*jt*ia/a.r;b.omega-=2*jt*ib/b.r;
 if(speed<-65){a.bump=b.bump=.12;}
}
export function tickMerge(g,dt){
 const left=g.mergeDirections.has('ArrowLeft')||g.mergeDirections.has('KeyA'),right=g.mergeDirections.has('ArrowRight')||g.mergeDirections.has('KeyD');
 const wall=g.mergeWalls(42),r=MERGE_RADII[g.mergeNext];g.mergeX=clamp(g.mergeX+(Number(right)-Number(left))*190*dt,wall.left+r,wall.right-r);
 g.mergeChainTime=Math.max(0,g.mergeChainTime-dt);
 for(const f of g.mergeFlashes)f.life-=dt;g.mergeFlashes=g.mergeFlashes.filter(f=>f.life>0);
 g.mergeClock+=dt;
 // Fixed steps keep settling and chain reactions consistent across frame rates.
 while(g.mergeClock>=1/120){
  const h=1/120;g.mergeClock-=h;
  for(const b of g.mergeBalls){b.omega??=0;b.angle??=0;b.bump=Math.max(0,(b.bump||0)-h);b.born=Math.max(0,(b.born||0)-h);b.age+=h;b.vy+=500*h;b.vx*=Math.exp(-.06*h);b.omega*=Math.exp(-.5*h);b.x+=b.vx*h;b.y+=b.vy*h;b.angle+=clamp(b.omega,-12,12)*h;confine(g,b);}
  for(let pass=0;pass<6;pass++){
   const count=g.mergeBalls.length;
   for(let i=0;i<count;i++)for(let j=i+1;j<count;j++)solvePair(g,g.mergeBalls[i],g.mergeBalls[j]);
   g.mergeBalls=g.mergeBalls.filter(b=>!b.dead);for(const b of g.mergeBalls)confine(g,b);
  }
 }
 const danger=g.mergeBalls.some(b=>b.age>1.2&&b.y-b.r<g.mergeBounds().top&&Math.abs(b.vy)<45);
 g.mergeDanger=danger?g.mergeDanger+dt:Math.max(0,g.mergeDanger-dt*2);
 if(g.mergeDanger>2)g.end();
}

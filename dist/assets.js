// Set a slot to a same-site image path when final artwork arrives.
// Empty, loading or unavailable images use the current procedural artwork.
export const ART = {
  'office-worker':'art/office-worker-v1.png',
  'bragging-boss':'art/bragging-boss-v1.png',
  monkey:'art/monkey-v1.png',
  'office-break':'art/office-break-v1.png',
  'boss-stage':'art/boss-stage-v1.png',
  'monkey-jungle':'art/monkey-jungle-v1.png',
  'squeeze-duck':'art/squeeze-duck-v1.png',
  'cow-balloon':'art/cow-balloon-v1.png',
  'fruit-watermelon':'art/fruit-watermelon-v1.png',
  'fruit-orange':'art/fruit-orange-v1.png',
  'fruit-strawberry':'art/fruit-strawberry-v1.png',
  'fruit-kitchen':'art/fruit-kitchen-v1.png',
  bird:'',
  'pipe-top':'',
  'pipe-bottom':'',
  'dino-trex':'',
  'dino-triceratops':'',
  'dino-longneck':'',
  cactus:'',
  shark:'art/shark-v1.png',
  'boss-puffer':'art/boss-puffer-v1.png',
  'boss-octopus':'art/boss-octopus-v1.png',
  'boss-crab':'art/boss-crab-v1.png',
  'sea-reef':'art/sea-reef-v1.png',
  'sea-ruins':'art/sea-ruins-v1.png',
  'sea-abyss':'art/sea-abyss-v1.png',
  rock:'art/rock-v1.png',
  'fish-yellow':'',
  'fish-clown':'',
  'fish-sardine':'',
  'fish-angel':'',
  'fish-tuna':'',
  'fish-butterfly':'',
};
const images=new Map();
function getArt(key){
  const src=ART[key];
  if(!src)return null;
  let entry=images.get(key);
  if(!entry||entry.src!==src){
    const image=new Image();
    entry={src,image};images.set(key,entry);image.src=src;
  }
  const image=entry.image;
  return image.complete&&image.naturalWidth?image:null;
}
export function drawArt(ctx,key,x,y,w,h){
  const image=getArt(key);
  if(!image)return false;
  // Fit inside the existing sprite area; artwork does not change collision rules.
  const scale=Math.min(w/image.naturalWidth,h/image.naturalHeight);
  const dw=image.naturalWidth*scale,dh=image.naturalHeight*scale;
  ctx.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
  return true;
}
export function drawBackdrop(ctx,key,x,y,w,h){
  const image=getArt(key);if(!image)return false;
  const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
  const sw=w/scale,sh=h/scale;
  ctx.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,x,y,w,h);
  return true;
}
export function preloadArt(keys=Object.keys(ART)){for(const key of keys)getArt(key);}

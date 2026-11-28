export const SHELF_SORTS={overall:'综合',fun:'好玩',relax:'解压'};
const ORDERS={
 overall:['hippo','tanghulu','hotpot','wrap','piano','koi','sunflower','corn','threehairs','sandapao','pizza','peeltape','edamame','bearwash','duck','thinice','pens','dino','fruit','brawl','tiles2048','merge','mousetrap','walkhuman','scratch','slime','mochi','pouch','capybara','pigblanket','seal','hamster','pigeon','giraffehat','alpaca','brag','monkey','croc','bird','guesswho','penguin','beaver','magnet','noodles','rug','magic','slack','keys'],
 fun:['hippo','hotpot','threehairs','dino','brawl','walkhuman','fruit','mousetrap','guesswho','merge','tiles2048','monkey','bird','tanghulu','pizza','sandapao','duck','croc','pigblanket','giraffehat','capybara','pouch','seal','hamster','beaver','penguin','brag','pigeon','alpaca'],
 relax:['wrap','sunflower','corn','edamame','peeltape','scratch','slime','mochi','piano','bearwash','pens','thinice','duck','rug','noodles','magnet','koi','tanghulu','pizza','sandapao','pigeon','alpaca','magic','threehairs','keys']
};
export function sortedGames(games,mode='overall'){const ids=ORDERS[mode]||ORDERS.overall,rank=new Map(ids.map((id,i)=>[id,i]));return games.map((game,i)=>({game,i})).sort((a,b)=>(rank.get(a.game.id)??999)-(rank.get(b.game.id)??999)||a.i-b.i).map(p=>p.game);}

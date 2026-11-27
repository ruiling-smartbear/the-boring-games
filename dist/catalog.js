export const GAMES=[
  {id:'slack',name:'摸鱼躲老板',tag:'职场生存',art:'art/office-worker-v1.png',icon:'🐟',color:'#b9dfc8',description:'按住偷偷摸鱼，老板一回头，赶紧装忙。',intro:'老板刚走，摸一条？',controls:'按住摸鱼 · 松开装忙',hint:'听见脚步声就松手。被抓三次下班，摸到大鱼额外加分。',end:'被老板发现了。下次装得像一点。',lives:'☕'},
  {id:'brag',name:'老板吹牛气球',tag:'专治画饼',art:'art/bragging-boss-v1.png',icon:'🎈',color:'#ffc4ac',description:'老板越吹越大？点破他的上市梦。',intro:'这饼，我吃不下。',controls:'点击气球，戳破吹牛 · 空格也能戳',hint:'大饼飞走会少一次机会。每戳破十个，让老板的估值蒸发。',end:'有几张饼飞出去了。再戳一轮？',lives:'🎈'},
  {id:'monkey',name:'猴子打气球',tag:'一镖三响',art:'art/monkey-v1.png',icon:'🐵',color:'#f8dc83',description:'猴哥上班了。拿起小飞镖，气球一个不留。',intro:'猴哥，开工！',controls:'按住连发 · 移动瞄准 · 空格自动瞄准',hint:'飞镖可以串三个气球。金气球要打两下，漏五个就休息。',end:'气球溜走了，猴哥吃根香蕉再来。',lives:'🍌'},
  {id:'wrap',name:'泡泡纸解压',tag:'没有输赢',icon:'🫧',color:'#c3e3ec',description:'不想动脑了。把这一整张捏完。',intro:'先捏它一百下。',controls:'点击 / 拖动捏泡泡 · 按住空格连续捏',hint:'没有倒计时，没有失败。捏完自动来一张新的。',end:'接着捏。'},
  {id:'fruit',name:'水果开切',tag:'忍者手感',art:'art/fruit-watermelon-v1.png',icon:'🍉',color:'#ffc0ad',description:'刀借你。水果切开，烦恼甩出去。',intro:'今天这刀，归你了。',controls:'按住拖动挥刀 · 空格也能切',hint:'经典模式躲炸弹，漏水果会扣机会。纯解压和水果暴雨随便切。',end:'刀法还可以，再切一盘？',lives:'🍉'},
  {id:'merge',name:'合成大西瓜',tag:'今天吃瓜',art:'art/fruit-orange-v1.png',icon:'🍊',color:'#d3e3ad',description:'一样的水果碰一起，看看今天能合出多大的瓜。',intro:'先放一颗小的。',controls:'移动选择位置 · 点击放水果 · 空格居中放',hint:'相同水果相碰就升级。别堆过虚线，合到大西瓜额外加分。',end:'这筐瓜太挤了，清空再来。'},
  {id:'duck',name:'捏捏橡皮鸭',tag:'鸭力释放',art:'art/squeeze-duck-v1.png',icon:'🐤',color:'#f8dc8e',description:'今天鸭力有点大？捏一下，嘎一声。',intro:'这只鸭，脾气很好。',controls:'按住把鸭压扁 · 松手嘎一声',hint:'捏得越扁，叫得越响。捏满再松手，会下小鸭雨。',end:'继续嘎。'},
  {id:'keys',name:'键盘下班',tag:'敲掉班味',icon:'⌨️',color:'#e0c9dd',description:'不用写周报。敲点没用的，敲点快乐的。',intro:'今天不打工，打键盘。',controls:'点击键帽 / 直接打字 · 空格敲下班键',hint:'按键会弹、字母会飞。下班键一按，整把键盘跟着蹦。',end:'继续敲。'},
  {id:'pins',name:'见缝插大饼',tag:'老板别动',art:'art/bragging-boss-v1.png',icon:'📌',color:'#f5bba4',description:'老板的大饼转起来了。找个缝，扎！',intro:'这张饼，扎完下班。',controls:'点击 / 空格扔一根针',hint:'别撞上已有的针。扎完一轮换个方向，三次机会。',end:'撞针了。老板的大饼还是挺硬。',lives:'💛'},
  {id:'shark',name:'贪吃小鲨鱼',tag:'深海加餐',art:'art/shark-v1.png',icon:'🦈',color:'#afd8f2',description:'吃鱼冒泡泡，一路游过三个蓝色海域。',intro:'游一小会儿？',controls:'按住上浮 · 松开下沉 · 自动吐泡泡',hint:'躲开石头，自动吐泡泡打 Boss。过关补一条命，再往深海游。',end:'肚子还没吃饱呢。',lives:'🦈'},
  {id:'dino',name:'喷嚏恐龙',tag:'阿——嚏',icon:'🦖',color:'#cdd9aa',description:'每跳三次打个喷嚏，把仙人掌吹下班。',intro:'跑两步？',controls:'空格 / 点击跳跃',hint:'每第三次跳跃自动打喷嚏。三种小恐龙都能一直跑。',end:'没关系，下次多打两个喷嚏。'},
  {id:'bird',name:'小鸟拆迁队',tag:'暴力通勤',icon:'🐤',color:'#f3cd91',description:'别光躲柱子了，蓄力把它炸开！',intro:'跑什么？拆就完了。',controls:'点按飞行 · 长按后松手，释放冲击波',hint:'冲击波冷却 2.4 秒。按住蓄力时小鸟会缓缓下落。',end:'小鸟撞晕了，柱子还挺结实。'},
];
export const getGame=id=>GAMES.find(game=>game.id===id);

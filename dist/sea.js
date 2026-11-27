export const SEA_STAGES=[
  {id:'reef',name:'珊瑚浅海',art:'sea-reef',top:'#1dbbe8',bottom:'#0878cf',boss:'puffer'},
  {id:'ruins',name:'蓝色遗迹',art:'sea-ruins',top:'#148edb',bottom:'#09509c',boss:'octopus'},
  {id:'abyss',name:'荧光深海',art:'sea-abyss',top:'#074e8e',bottom:'#052957',boss:'crab'},
];
export const SEA_BOSSES={
  puffer:{name:'气鼓鼓河豚',art:'boss-puffer',hp:12,color:'#ffcc59',attack:'thorn',interval:2.5,defeat:'噗——它漏气了。'},
  octopus:{name:'摸鱼章鱼船长',art:'boss-octopus',hp:16,color:'#ff94b0',attack:'ink',interval:2.8,defeat:'船长先下班了。'},
  crab:{name:'暴躁寄居蟹',art:'boss-crab',hp:18,color:'#77e7db',attack:'shell',interval:2.7,defeat:'它缩回壳里摸鱼了。'},
};
export const seaStage=index=>SEA_STAGES[index%SEA_STAGES.length];

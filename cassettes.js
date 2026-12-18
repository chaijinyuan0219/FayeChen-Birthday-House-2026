// src 为随小屋打包的完整音频，share 仅记录原始 QQ 音乐分享页。
window.HOUSE_TAPES = [
  {
    "title": "岩中花述",
    "color": "#995035",
    "share": "https://c6.y.qq.com/base/fcgi-bin/u?__=aWBgEifmUUlo",
    "src": "assets/tapes/陈婧霏-岩中花述（歌词版）.mp3"
  },
  {
    "title": "她不再幻想",
    "color": "#874050",
    "share": "https://c6.y.qq.com/base/fcgi-bin/u?__=4afNHVfmUHyC",
    "src": "assets/tapes/陈婧霏-她不再幻想（暖冬·相拥版）.mp3"
  },
  {
    "title": "生活在别处",
    "color": "#466558",
    "share": "https://c6.y.qq.com/base/fcgi-bin/u?__=EOh8Sw1mUdFd",
    "src": "assets/tapes/陈婧霏-生活在别处（官方MV版）.mp3"
  },
  {
    "title": "In Bloom",
    "color": "#ba8541",
    "share": "https://c6.y.qq.com/base/fcgi-bin/u?__=TPXeRlfmUB7L",
    "src": "assets/tapes/陈婧霏-In_Bloom（官方MV版）.mp3"
  },
  {
    "title": "北海",
    "color": "#415e78",
    "share": "https://c6.y.qq.com/base/fcgi-bin/u?__=DuNHbN1mUa3L",
    "src": "assets/tapes/陈婧霏-北海（婧霏手作版）.mp3"
  },
  {
    "title": "你是我最爱的褪色的幻想",
    "color": "#795978",
    "share": "https://c6.y.qq.com/base/fcgi-bin/u?__=04betQ1mUsER",
    "src": "assets/tapes/陈婧霏-你是我最爱的褪色的幻想（婧霏手作版）.mp3"
  }
];

window.buildTapeDeck = function({group,box,cyl,torus,mat,brass,black,cream,dark}) {
  // 机脚底面与地毯上表面对齐。
  const deck=group(-1.86,.0475,2.5,'tapes');
  deck.scale.setScalar(.8);
  deck.name='cassette-deck';
  deck.rotation.y=.27;
  const enamel=mat('#35544c',{roughness:.38}), ink=mat('#28201e');
  const lamp=mat('#a14326',{emissive:'#ff6835',emissiveIntensity:0});
  const label=mat(HOUSE_TAPES[0].color);
  function face(r,d,x,y,z,m){
    cyl(r,r,d,x,y,z,m,deck).rotation.x=Math.PI/2;
  }
  for(const s of [-1,1]){
    box(.19,.066,.45,s*.52,.033,0,black,deck);
    box(.065,.72,.61,s*.69,.42,0,dark,deck);
    box(.05,.22,.05,s*.47,.89,0,brass,deck);
  }
  box(.99,.064,.068,0,1.01,0,brass,deck);
  box(.81,.079,.08,0,1.01,0,ink,deck);
  box(1.35,.72,.59,0,.42,0,enamel,deck);
  box(1.31,.642,.028,0,.42,.298,brass,deck);
  box(1.28,.608,.028,0,.42,.316,cream,deck);
  face(.256,.021,-.34,.42,.342,ink);
  torus(.259,.013,-.34,.42,.355,brass,deck);
  for(let i=-6;i<=6;i++){
    const dy=i*.036;
    box(2*Math.sqrt(.243**2-dy**2),.012,.018,-.34,.42+dy,.36,enamel,deck);
  }
  box(.61,.34,.042,.27,.493,.354,enamel,deck);
  box(.55,.279,.018,.27,.493,.38,black,deck);
  box(.49,.196,.015,.27,.493,.397,label,deck);
  box(.43,.12,.016,.27,.493,.41,ink,deck);
  const reels=[.14,.40].map(x=>{
    face(.053,.018,x,.493,.427,cream);
    face(.021,.02,x,.493,.44,black);
    return box(.013,.09,.012,x,.493,.454,brass,deck);
  });
  for(let i=0;i<5;i++)box(.067,.071,.055,.02+i*.079,.218,.358,i===0?lamp:ink,deck);
  face(.078,.065,.505,.222,.36,brass);
  face(.052,.02,.505,.222,.4,ink);
  for(let i=0;i<5;i++)box(.074,.055,.15,.065+i*.09,.803,.12,i===0?lamp:cream,deck);
  return {
    sync(i,playing){
      label.color.set(HOUSE_TAPES[i].color);
      lamp.emissiveIntensity=playing?1.6:0;
    },
    update(seconds){for(const reel of reels)reel.rotation.z=-seconds*2.8}
  };
};

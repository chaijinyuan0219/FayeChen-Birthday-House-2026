/* 固定雪夜窗景。背景只绘制一次，复用动态纹理呈现前后层飘雪。 */
window.createSnowNightView=function(T,material){
 const width=768,height=1024;
 const background=document.createElement('canvas');background.width=width;background.height=height;
 const c=background.getContext('2d');let seed=1128;
 function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 function ellipse(x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
 const sky=c.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#080f24');sky.addColorStop(.6,'#23354b');sky.addColorStop(1,'#46566b');c.fillStyle=sky;c.fillRect(0,0,width,height);
 for(let i=0;i<44;i++)ellipse(random()*width,random()*520,.6+random()*.9,.6+random()*.9,'#b9c7d67a');
 const halo=c.createRadialGradient(500,205,5,500,205,140);halo.addColorStop(0,'#cbd9df28');halo.addColorStop(.45,'#a6c2da12');halo.addColorStop(1,'#a6c2da00');c.fillStyle=halo;c.fillRect(350,55,300,300);
 ellipse(500,205,36,36,'#d3dce0');ellipse(488,197,8,6,'#b5c3cc50');ellipse(511,215,11,8,'#b5c3cc40');
 // 远山与积雪庭园，使用月光下的蓝灰层次。
 c.fillStyle='#2c4054';c.beginPath();c.moveTo(0,640);c.bezierCurveTo(180,500,260,650,420,550);c.bezierCurveTo(550,490,650,590,768,530);c.lineTo(768,1024);c.lineTo(0,1024);c.fill();
 c.fillStyle='#60788c';c.beginPath();c.moveTo(0,760);c.bezierCurveTo(230,660,430,810,768,710);c.lineTo(768,1024);c.lineTo(0,1024);c.fill();
 c.fillStyle='#8b9dad';c.beginPath();c.moveTo(0,915);c.bezierCurveTo(250,805,490,925,768,835);c.lineTo(768,1024);c.lineTo(0,1024);c.fill();
 c.fillStyle='#526b81';c.beginPath();c.moveTo(410,735);c.bezierCurveTo(340,830,510,870,510,1024);c.lineTo(350,1024);c.bezierCurveTo(390,870,310,830,395,735);c.fill();
 function pine(x,base,h){
  c.fillStyle='#152a35';c.fillRect(x-h*.018,base-h,h*.036,h);
  for(let i=0;i<6;i++){
   const y=base-h+i*h*.125,w=h*(.06+i*.037);
   c.fillStyle=i%2?'#213b46':'#1b333e';c.beginPath();c.moveTo(x,y);c.lineTo(x-w,y+h*.26);c.quadraticCurveTo(x,y+h*.22,x+w,y+h*.26);c.closePath();c.fill();
   c.fillStyle='#a4b5c1';c.beginPath();c.moveTo(x,y+4);c.lineTo(x-w*.75,y+h*.20);c.quadraticCurveTo(x-w*.22,y+h*.17,x,y+h*.18);c.quadraticCurveTo(x+w*.4,y+h*.2,x+w*.75,y+h*.20);c.closePath();c.fill();
  }
 }
 for(const [x,y,h] of [[35,775,230],[200,760,170],[315,750,120],[690,755,240],[610,765,180]])pine(x,y,h);
 // 远处一扇微暖的窗，呼应室内的复古暖光。
 c.fillStyle='#28353e';c.fillRect(438,696,86,62);c.fillStyle='#a3b2bd';c.beginPath();c.moveTo(425,698);c.lineTo(481,659);c.lineTo(535,698);c.closePath();c.fill();
 c.fillStyle='#b98d55';c.fillRect(470,719,19,24);c.fillStyle='#35414b';c.fillRect(478,719,3,24);c.fillRect(470,730,19,3);
 pine(98,960,475);pine(724,1000,560);
 const output=document.createElement('canvas');output.width=576;output.height=768;const ctx=output.getContext('2d');
 const texture=new T.CanvasTexture(output);texture.encoding=T.sRGBEncoding;texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
 material.map=texture;material.color.set('#ffffff');material.toneMapped=false;material.needsUpdate=true;
 const flakes=Array.from({length:110},(_,i)=>({x:random()*width,y:random()*(height+40),phase:random()*Math.PI*2,speed:13+random()*34,size:.9+random()*2.5,alpha:.3+random()*.5}));
 let previous=null,elapsed=0;
 function draw(){
  ctx.setTransform(.75,0,0,.75,0,0);ctx.globalAlpha=1;ctx.drawImage(background,0,0);
  for(const f of flakes){
   const x=((f.x+elapsed*7+Math.sin(elapsed*.45+f.phase)*18+40)%(width+80))-40;
   const y=((f.y+elapsed*f.speed)%(height+40))-20;
   ctx.globalAlpha=f.alpha;ctx.fillStyle='#dce6ee';ctx.beginPath();ctx.arc(x,y,f.size,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;texture.needsUpdate=true;
 }
 draw();
 return {update(ms){if(document.hidden){previous=null;return}if(previous!==null&&ms-previous<1000/24)return;if(previous!==null)elapsed+=Math.min((ms-previous)/1000,.1);previous=ms;draw()}};
};

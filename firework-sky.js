// 银河、山脊和湖面只在进入或改变窗口大小时绘制。
window.paintFireworkSky = function(canvas) {
  const c=canvas.getContext('2d'), w=canvas.width, h=canvas.height, tau=2*Math.PI;
  let seed=191219;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const field=Float32Array.from({length:65536},rand);
  const mix=(a,b,t)=>a+(b-a)*t;
  function noise(x,y) {
    const i=Math.floor(x), j=Math.floor(y), at=(i,j)=>field[(i&255)+((j&255)<<8)];
    let a=x-i,b=y-j;
    a*=a*(3-2*a);b*=b*(3-2*b);
    return mix(mix(at(i,j),at(i+1,j),a),mix(at(i,j+1),at(i+1,j+1),a),b);
  }
  function clouds(x,y){
    let f=0;
    for(let k=.54;k>.006;k*=.53){
      f+=k*(noise(x,y)-.5);
      [x,y]=[1.7*x+1.23*y+35,1.7*y-1.23*x+7];
    }
    return f;
  }
  const scale=Math.min(w/1200,h/720), horizon=Math.round(h*.798);
  const dust=document.createElement('canvas');
  dust.width=Math.min(1100,w);dust.height=Math.round(horizon*dust.width/w);
  const d=dust.getContext('2d'), image=d.createImageData(dust.width,dust.height);
  for(let y=0,p=0;y<dust.height;y++)for(let x=0;x<dust.width;x++){
    const u=x/dust.width,v=y/dust.height, X=x/dust.height*4,Y=v*4;
    const a=clouds(X+3,Y+19), b=clouds(X*2+120,Y*2+35);
    const offset=v-.84+.82*u+.32*a;
    const mist=Math.exp(-offset*offset*9), band=Math.exp(-Math.pow((offset+.12*b)*8,2));
    const gas=Math.max(0,.52+a*1.5+b*.95)*mist;
    const core=band*Math.max(0,.45+b*2.7+a)*.87, dusk=Math.pow(v,4);
    const grain=rand()*4-2;
    image.data[p++]=5+13*v+gas*45+core*55+dusk*86+grain;
    image.data[p++]=10+11*v+gas*44+core*56+dusk*35+grain;
    image.data[p++]=29+29*v+gas*104+core*55+dusk*47+grain;
    image.data[p++]=255;
  }
  d.putImageData(image,0,0);c.drawImage(dust,0,0,w,horizon);
  function aura(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  c.globalCompositeOperation='lighter';
  for(let i=0;i<Math.min(17000,w*h*.009);i++){
    const u=rand(),v=i%2?rand():.84-u*.82+(rand()+rand()-1)*.38;
    if(v<0||v>1)continue;
    const x=u*w,y=v*horizon,f=Math.pow(rand(),10),r=(.25+f*.9)*Math.max(.9,scale);
    c.globalAlpha=(.24+rand()*.72)*(i%2?1:.63);
    if(f>.84)aura(x,y,r*5,'#687edf8a');
    c.fillStyle=i%4?'#bbccff':'#ffdfc8';c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    if(f>.985){
      c.fillRect(x-.3,y-r*3.5,.6,r*7);c.fillRect(x-r*2.6,y-.3,r*5.2,.6);
    }
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  // 山顶积雪、背光的松林与湖岸灯火。
  const range=Math.min(h,w*1.1);
  for(let layer=0;layer<3;layer++){
    const heights=[];
    for(let x=0;x<w;x++){
      const u=x/w,side=Math.pow(Math.abs(u-.5)*2,1.55), z=x/range;
      const f=clouds(z*4,layer*14+3), relief=Math.abs(f)*.27;
      const high=[.048,.025,.006][layer]+side*[.143,.135,.16][layer]+relief*[.54,.42,.27][layer];
      const y=Math.floor(horizon-range*high);heights.push(y);
      c.fillStyle=['#262949','#181d37','#0a1123'][layer];c.fillRect(x,y,1,horizon-y);
      if(layer===0){
        const snow=Math.max(0,range*((relief-.025)*.15+.009*noise(z*70,4)));
        c.fillStyle=heights[x-4]<y?'#373b59':'#575678';
        c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y+1);
        c.lineTo(x+snow*.74,y+snow);c.fill();
      }
      if(layer===2&&rand()<.42){
        const size=(.004+rand()*.038)*range*(.28+side);
        c.beginPath();c.moveTo(x,y-size);c.lineTo(x+size*.21,y+size*.25);
        c.lineTo(x-size*.21,y+size*.25);c.fill();
      }
    }
  }
  const water=c.createLinearGradient(0,horizon,0,h);
  water.addColorStop(0,'#27233e');water.addColorStop(.33,'#14182d');water.addColorStop(1,'#050919');
  c.fillStyle=water;c.fillRect(0,horizon,w,h-horizon);
  for(let i=0;i<2600;i++){
    const y=rand();c.fillStyle=i%3?'#9595db12':'#02041544';
    c.fillRect(rand()*w,horizon+y*h*.2,rand()*w*.017,rand()*1.5);
  }
  c.globalCompositeOperation='lighter';
  for(const town of [.15,.32,.62,.82]){
    for(let i=0;i<42;i++){
      const x=(town+(rand()+rand()-1)*.085)*w,y=horizon-rand()*range*.019-1;
      c.globalAlpha=rand()*.75+.22;
      aura(x,y,6*scale+1,'#ee732b60');c.fillStyle='#ffc581';c.fillRect(x,y,1+scale,1.2*scale);
      for(let j=0;j<15;j++){
        const t=rand();c.globalAlpha=.27*(1-t);
        c.fillRect(x+(rand()-.5)*t*range*.03,horizon+t*t*range*.088,rand()*5,.9);
      }
    }
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
};

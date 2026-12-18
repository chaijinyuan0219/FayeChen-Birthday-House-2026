// 四组图案共享同一片天空。位置按秒计算，慢设备不延长燃放时间。
(() => {
  'use strict';
  const tau=Math.PI*2, random=Math.random;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const tones=['#ff746e','#ffbd65','#ff94ca','#ff5754'];
  const sideColors=['#90eaff','#ff9dd1','#93ffd2','#ffd089','#c5a6ff'];
  function decode({aspect,points}) {
    const data=atob(points), byte=i=>data.charCodeAt(i), unit=i=>(byte(i)+256*byte(i+1))/65535-.5;
    const stars=[];
    for(let i=0;i<data.length;i+=7){
      const red=byte(i+4),green=byte(i+5),blue=byte(i+6);
      stars.push({x:unit(i),y:unit(i+2),red,green,blue,phase:random()*tau,
        speed:random(),angle:random()*tau,life:random()});
    }
    return {aspect,stars};
  }

  // 在纹理图集中复用柔光粒子，避免逐帧创建渐变。
  function makeAtlas(shapes){
    const atlas=document.createElement('canvas');
    atlas.width=atlas.height=512;
    const c=atlas.getContext('2d'), colors=new Map();
    for(const {stars} of shapes)for(const p of stars){
      const r=p.red>>5,g=p.green>>5,b=p.blue>>5,key=r*64+g*8+b;
      p.sx=(key%32)*16;p.sy=(key>>5)*16;
      if(colors.has(key))continue;
      const color=[r,g,b].map(x=>x*34+17);
      const x=p.sx+8,y=p.sy+8;
      const fill=c.createRadialGradient(x,y,0,x,y,8);
      for(const [t,a] of [[0,1],[.17,.96],[.28,.31],[.5,.095],[1,0]])
        fill.addColorStop(t,'rgba('+color.join(',')+','+a+')');
      c.fillStyle=fill;c.fillRect(x-8,y-8,16,16);colors.set(key,true);
    }
    return atlas;
  }

  function burst(x,y,start,radius,color){
    const rays=Array.from({length:86},(_,i)=>{
      const a=i*2.4,dist=Math.sqrt(1-Math.pow(random(),2))*(.73+.27*random());
      return {x:Math.cos(a)*dist,y:Math.sin(a)*dist,life:1.25+random()*.82,phase:random()*tau};
    });
    return {x,y,start,radius,color,rays};
  }
  function launch(id,time){
    const sides=innerWidth<innerHeight
      ? [[.145,.18,0],[.86,.65,.05],[.25,.64,.31],[.79,.16,.41]]
      : [[.115,.34,0],[.89,.42,.05],[.225,.145,.31],[.785,.16,.41]];
    return {id,time,seed:random()*tau,flowers:sides.map(([x,y,t],i)=>
      burst(x+(random()-.5)*.055,y+(random()-.5)*.07,.71+t,(i<2?.108:.068)+random()*.02,sideColors[(i+id)%5]))};
  }
  function render(c,atlas,shapes,shows,seconds,w,h){
    const unit=Math.min(w,h), s=Math.min(1.55,Math.max(.73,unit/760)), horizon=h*.796;
    c.clearRect(0,0,w,h);
    c.globalCompositeOperation='lighter';
    function glow(x,y,r,col,a){
      c.globalAlpha=clamp(a);
      const gradient=c.createRadialGradient(x,y,0,x,y,r);
      gradient.addColorStop(0,col);gradient.addColorStop(.25,col+'66');gradient.addColorStop(1,col+'00');
      c.fillStyle=gradient;c.fillRect(x-r,y-r,r*2,r*2);
    }
    function lift(x,y,t,col,strength){
      if(t<-.68||t>.25)return;
      const k=clamp(1+t/.68), base=w*.5+(x-w*.5)*.78;
      const px=f=>base+(x-base)*f, py=f=>horizon+(y-horizon)*f*(1.55-.55*f);
      c.fillStyle=col;
      for(let j=1;j<39;j++){
        const f=1+(t-j*.008)/.68;
        if(f<=0||f>1)continue;
        c.globalAlpha=(1-j/39)*.85;
        const size=(1.7+Math.sin(j*13))*s*strength;
        c.fillRect(px(f)+Math.sin(j*9)*j*.1*s,py(f),size,size*1.45);
      }
      if(t<0){
        glow(px(k),py(k),12*s*strength,col,.76);
        c.globalAlpha=1;c.fillStyle='#fff8db';c.beginPath();c.arc(px(k),py(k),2*s*strength,0,tau);c.fill();
      }else{
        const flash=(1-t/.25)**3;
        glow(x,y,unit*.16*strength,col,flash*.48);
        glow(x,y,unit*.036*strength,'#ffe5b9',flash);
      }
    }
    for(const show of shows){
      const age=seconds-show.time;
      if(age<0||age>3.45)continue;
      for(const flower of show.flowers){
        const {x,y,radius,color,rays,start}=flower, t=age-start;
        const X=x*w,Y=y*h,R=unit*radius;
        lift(X,Y,t,color,.67);
        if(t<=0||t>2.15)continue;
        glow(X,Y,R*1.4,color,.12*clamp(1-t));
        c.fillStyle=color;
        for(const ray of rays){
          const fade=clamp((ray.life-t)*1.5);
          if(!fade)continue;
          for(let n=0;n<12;n++){
            const f=t-n*.018;
            if(f<0)break;
            const length=R*(1-Math.exp(-2.7*f));
            const xx=X+length*ray.x, yy=Y+length*ray.y+R*.60*f*f;
            if(yy>horizon-3)continue;
            c.globalAlpha=fade*(1-n/12)*(.58+.34*Math.sin(ray.phase+n*4+t*13));
            const size=(n===0?2:1.38)*s;
            c.fillRect(xx,yy,size,size*1.23);
          }
        }
      }
      const {id,seed}=show, shape=shapes[id], t=age-.72, X=w*.5,Y=h*.403;
      lift(X,Y,t,tones[id],1.32);
      if(t<=0)continue;
      // 升空后迅速扩张，缓慢浮动，最后散开下坠。
      const width=Math.min(w*(w<h?.84:.56),h*(id===3?.565:.475)*shape.aspect),
        height=width/shape.aspect, a=clamp(t/.63), scale=.018+.96*(1-(1-a)**3)+t*.047,
        fall=Math.max(0,t-.94), spread=fall*fall*unit*.066;
      const size=Math.max(2.9,Math.min(10.8,Math.sqrt(width*height/shape.stars.length)*[1.38,1.58,1.06,2.48][id]));
      const density=clamp(Math.min(width,height)/100);
      glow(X,Y,Math.min(unit*.48,width*.78),tones[id],.09*clamp(1.75-t));
      const power=(.16+.84*a**.65)*(.55+.45*density);
      for(const p of shape.stars){
        const fade=clamp((1.49+p.life*.95-t)*1.45);
        if(fade<=0)continue;
        const speed=scale+(p.speed-.5)*(.085*(1-a)+.004+fall*.18);
        const x=X+p.x*width*speed+Math.cos(p.angle+seed)*spread*p.life;
        const y=Y+p.y*height*speed+spread*(1.9+p.speed*1.92+Math.sin(p.angle))+.009*unit*t*t;
        if(y>=horizon)continue;
        const twinkle=.77+.23*Math.sin(p.phase+t*(10+12*p.speed)+seed);
        const d=size*(.67+.58*p.speed)*(1+fall*.16);
        const brightness=id===3?1.12-.44*clamp((p.green-35)/95):1;
        c.globalAlpha=clamp(power*fade*twinkle*brightness);
        c.drawImage(atlas,p.sx,p.sy,16,16,x-d/2,y-d/2,d,d);
      }
      // 湖面随主烟花亮起。
      const light=clamp(t*4)*clamp(1.8-t);
      c.fillStyle=tones[id];
      for(let i=0;i<90;i++){
        const k=i/90, xx=Math.sin(i*25+seed)*(.045+k*.08)*w;
        c.globalAlpha=.18*light*(1-k);
        c.fillRect(X+xx,horizon+4+k*h*.14,2+Math.abs(Math.sin(i*2+t))*unit*.034,s);
      }
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
  }

  window.createFireworks=function(room){
    const dialog=document.querySelector('#fireworks'), sky=dialog.querySelector('.fw-sky'),
      fx=dialog.querySelector('.fw-sparks'), context=fx.getContext('2d'),
      buttons=[...dialog.querySelectorAll('[data-firework]')], back=dialog.querySelector('.fw-back');
    const shapes=FIREWORK_POINTS.map(decode), atlas=makeAtlas(shapes);
    let shows=[],frame=0,last=0,time=0,painted=false;
    function resize(){
      const ratio=Math.min(devicePixelRatio||1,2,1800/Math.max(innerWidth,innerHeight));
      const width=Math.round(innerWidth*ratio),height=Math.round(innerHeight*ratio);
      if(painted&&sky.width===width&&sky.height===height)return;
      sky.width=fx.width=width;
      sky.height=fx.height=height;
      paintFireworkSky(sky);
      painted=true;
    }
    function draw(now){
      frame=0;
      if(!dialog.open)return;
      if(last)time+=Math.min(.095,(now-last)/1000);
      last=now;
      shows=shows.filter(show=>time-show.time<3.45);
      render(context,atlas,shapes,shows,time,fx.width,fx.height);
      buttons.forEach((button,id)=>{
        button.classList.toggle('lit',shows.some(show=>show.id===id&&time-show.time<2.7));
      });
      if(shows.length)frame=requestAnimationFrame(draw);
      else last=0;
    }
    buttons.forEach((button,id)=>{
      button.onclick=()=>{
        if(shows.filter(show=>show.time>time).length>=4)return;
        const prev=shows[shows.length-1];
        shows.push(launch(id,prev?Math.max(time,prev.time+1.38):time));
        button.classList.add('lit');
        if(!frame)frame=requestAnimationFrame(draw);
      };
    });
    back.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{
      cancelAnimationFrame(frame);frame=last=time=0;shows=[];
      context.clearRect(0,0,fx.width,fx.height);
      removeEventListener('resize',resize);
      buttons.forEach(button=>button.classList.remove('lit'));
      document.body.classList.remove('watching-sky');
      room.watchSky(false);
    });
    return function openSky(){
      if(dialog.open)return;
      document.querySelector('#hint').textContent='';
      resize();
      room.watchSky(true);
      document.body.classList.add('watching-sky');
      dialog.showModal();
      addEventListener('resize',resize);
      back.focus({preventScroll:true});
    };
  };
})();

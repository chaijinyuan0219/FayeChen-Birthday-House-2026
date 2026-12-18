// All particles live in the cake's local coordinates, with +Z towards the wish camera.
window.createWishBurst=function(T,root){
  const tau=Math.PI*2, rand=Math.random;
  const between=(a,b)=>a+(b-a)*rand();
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  const group=new T.Group();
  group.name='wish-burst';
  group.visible=false;
  root.add(group);
  const cache={},deck=[];
  let active=null, last, time=0, quiet=false, particles=[];
  const pose=new T.Object3D(),wing=new T.Matrix4(),matrix=new T.Matrix4();
  const tint=new T.Color(),normal=new T.Vector3(),key=new T.Vector3(-.36,.47,.81).normalize();
  const wicks=root.getObjectByName('birthday-candle-flames').children;

  function texture(paint){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');
    paint(ctx);
    const tex=new T.CanvasTexture(canvas);
    tex.encoding=T.sRGBEncoding;
    return tex;
  }
  function foil(c){
    const g=c.createLinearGradient(14,10,243,231);
    ['#fff2af','#ffc653','#ffe6a0','#fffef4','#ffcf58','#d99429','#fff3aa'].forEach((v,i)=>g.addColorStop(i/6,v));
    c.fillStyle=g;c.fillRect(0,0,256,256);
    c.strokeStyle='#fffad8';c.lineWidth=7;c.beginPath();c.arc(128,128,123,0,tau);c.stroke();
  }
  function bubble(c){
    // A thin soap film, with the window reflected in the top left and candlelight below.
    const g=c.createRadialGradient(128,128,0,128,128,124);
    for(const [t,col] of [[0,'#94ebff14'],[.52,'#4cbaff36'],[.78,'#51d6ff7d'],
      [.91,'#9fe8ffbf'],[.965,'#66caee94'],[.99,'#e5fcffef'],[1,'#ffffff00']])g.addColorStop(t,col);
    c.fillStyle=g;c.fillRect(0,0,256,256);
    c.lineCap='round';
    for(const [r,a,b,width,col] of [
      [118,3.65,4.78,5,'#c8ffff'],[116,4.74,5.68,4,'#f4acffbd'],
      [112,.22,1.43,9,'#8efff0bf'],[111,1.8,2.95,6,'#e7b2ff94'],
      [96,3.80,4.25,14,'#ffffffed'],[99,4.41,4.5,9,'#fff'],
      [105,.73,1.08,8,'#fff9c8'],[104,2.47,2.75,4,'#dbffff']]){
      c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.arc(128,128,r,a,b);c.stroke();
    }
    c.fillStyle='#fff';c.beginPath();c.arc(188,208,6,0,tau);c.fill();
  }
  function paper(c){
    const g=c.createLinearGradient(0,0,225,0);
    ['#a8a6aa','#fff','#f2f1ef','#fffbf7'].forEach((v,i)=>g.addColorStop([0,.1,.36,1][i],v));
    c.fillStyle=g;c.fillRect(0,0,256,256);
    c.fillStyle='#5135201c';
    for(let i=0;i<4200;i++)c.fillRect(rand()*256,rand()*256,1.6,1);
  }
  // Trace one half of the four-lobed paper cutout. The two sides hinge at the fold.
  function half(sign){
    const s=new T.Shape();
    s.moveTo(0,.20);
    s.bezierCurveTo(.16,.48,.53,.72,.85,.77);
    s.bezierCurveTo(.98,.78,1.16,.17,.70,-.035);
    s.quadraticCurveTo(.66,-.05,.70,-.10);
    s.bezierCurveTo(.86,-.26,.85,-.68,.76,-.70);
    s.bezierCurveTo(.56,-.75,.15,-.59,0,-.20);
    s.closePath();
    const geo=new T.ShapeGeometry(s,7),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i);
      geo.attributes.uv.setXY(i,x,(y+.72)/1.5);
      p.setXYZ(i,x*sign,y,.13*x*x+.10*x*y);
    }
    geo.computeVertexNormals();
    return geo;
  }
  function batch(name,geo,options,n,colored=false){
    const material=new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false,...options});
    const m=new T.InstancedMesh(geo,material,n);
    m.name=name;
    m.frustumCulled=false;
    m.raycast=()=>{};
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    // r128 allocates colours using the current draw count, which shrinks during playback.
    if(colored){
      m.setColorAt(0,tint);
      m.instanceColor.setUsage(T.DynamicDrawUsage);
    }
    m.visible=false;
    group.add(m);
    return m;
  }
  function create(kind){
    const plane=new T.PlaneGeometry(2,2);
    if(kind==='bubbles'){
      const film=batch('soap-film',plane,{map:texture(bubble),transparent:true,depthWrite:false},80);
      const spray=batch('bubble-spray',new T.CircleGeometry(1,8),{color:0xc9f7ff},400);
      return {film,spray};
    }
    if(kind==='gold'){
      const discs=batch('gold-discs',new T.CircleGeometry(1,28),{map:texture(foil)},220,true);
      const glints=batch('gold-glints',plane,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        map:texture(c=>{
          const g=c.createRadialGradient(128,128,0,128,128,128);
          g.addColorStop(0,'#fff');g.addColorStop(.2,'#ffdc89a0');g.addColorStop(1,'#ffb32400');
          c.fillStyle=g;c.fillRect(0,0,256,256);
          c.fillStyle='#fffdec';
          c.translate(128,128);
          for(let i=0;i<4;i++){
            c.beginPath();c.moveTo(-8,0);c.lineTo(0,-119);c.lineTo(8,0);c.fill();c.rotate(tau/4);
          }
        })},220);
      return {discs,glints};
    }
    const sheet=texture(paper);
    const left=batch('left-paper-wing',half(-1),{map:sheet},112,true);
    const right=batch('right-paper-wing',half(1),{map:sheet},112,true);
    // Print on the same curved surface so the lettering stays put through each fold.
    const print=right.geometry.clone();
    const uv=print.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.03)/.61,(uv.getY(i)-.20)/.60);
    const script=batch('wing-inscription',print,{transparent:true,depthWrite:false,side:T.FrontSide,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
      map:texture(c=>{
        c.fillStyle='#fff';c.textAlign='center';c.font='italic 30px Georgia, serif';
        c.fillText('you can change',128,86,248);
        c.fillText('the script',128,129,248);
        c.fillText('anytime you want',128,172,250);
      })},112);
    const strip=new T.PlaneGeometry(1,1,1,48);
    const v=strip.attributes.position;
    for(let i=0;i<v.count;i++){
      const t=.5-v.getY(i), r=.26+v.getX(i)*.14;
      v.setXYZ(i,r*Math.cos(2.6*tau*t),(.5-t)*4.2,r*Math.sin(2.6*tau*t));
    }
    const curls=batch('paper-streamers',strip,{map:sheet},12,true);
    return {left,right,script,curls};
  }
  function stop(){
    if(active)for(const m of Object.values(active))m.visible=false;
    active=null;particles=[];group.visible=false;
  }
  function start(aspect,reduced){
    stop();
    if(!deck.length){
      deck.push('gold','bubbles','butterflies');
      for(let i=2;i>0;i--){
        const j=Math.floor(rand()*(i+1));
        [deck[i],deck[j]]=[deck[j],deck[i]];
      }
      if(deck[2]===last)[deck[0],deck[2]]=[deck[2],deck[0]];
    }
    last=deck.pop();
    active=cache[last]||(cache[last]=create(last));
    group.userData.kind=last;
    group.visible=true;
    time=0;quiet=reduced;
    const bubbles=last==='bubbles',gold=last==='gold';
    const count=Math.round((gold?220:bubbles?80:112)*(quiet?.16:Math.min(1,.47+aspect*.36)));
    const halfWidth=Math.min(3.45,Math.max(.80,aspect*1.45));
    for(let i=0;i<count;i++){
      const side=i%2?1:-1, wick=i%5===0, origin=wicks[i%wicks.length].position;
      const hero=i%13===0;
      const z=hero?between(.93,1.48):between(-.65,.91);
      const reach=halfWidth*(1-z*.27);
      const x0=wick?origin.x:side*between(.42,.58);
      const y0=wick?origin.y:between(1.74,2.12);
      const xt=side*between(.08,1.13)*reach;
      const size=gold?between(.014,.044):bubbles?between(.026,.091):hero?between(.104,.14):between(.043,.094);
      const blue=i%4<2;
      const color=new T.Color(blue?(i%3?'#46c4f5':'#5493ee'):(i%3?'#ffaf34':'#ff7c37')).convertSRGBToLinear();
      particles.push({x0,y0,z0:wick?origin.z:-.30,xt,z,side,hero,color,curl:i%11===4&&!hero,
        delay:i<6?0:rand()**1.35*(bubbles?2.35:gold?.52:.82),
        rise:bubbles?between(.13,.53):between(3.18,4.68)-y0-(hero?.43:0),
        fall:bubbles?between(.30,.66):gold?between(.87,1.4):between(.62,1.09),
        size:size*(hero?1.55:1)*(aspect<.7?(hero?.66:.78):1),
        phase:rand()*tau, spin:between(3.5,8.4), life:bubbles?between(1.18,2.75):between(2.85,4.12)});
    }
    // Back to front for the transparent films. Quads never hide later bubbles in the depth buffer.
    if(bubbles)particles.sort((a,b)=>a.z-b.z);
    return last;
  }
  function stamp(m,transform,shade){
    const n=m.count++;
    m.setMatrixAt(n,transform);
    if(shade)m.setColorAt(n,shade);
  }
  function disc(p,t,s){
    const a=p.phase+p.spin*t;
    pose.rotation.set(a*1.2,p.phase+.83*a,a*.46);
    pose.scale.setScalar(s);pose.updateMatrix();
    normal.set(0,0,1).applyQuaternion(pose.quaternion);
    const shine=Math.pow(Math.abs(normal.dot(key)),14);
    const light=.38+.52*Math.abs(normal.z)+shine*1.9;
    tint.setRGB(light,light*(.74+.26*shine),light*(.47+shine*.53));
    stamp(active.discs,pose.matrix,tint);
    if(shine>.35&&!quiet){
      pose.rotation.set(-.154,0,p.phase);
      pose.scale.setScalar(s*2.05*shine);pose.updateMatrix();
      stamp(active.glints,pose.matrix);
    }
  }
  function film(p,t,s){
    const pop=clamp((t-p.life+.19)/.19);
    if(pop>0&&!quiet){
      for(let i=0;i<5;i++){
        const a=i*tau/5+p.phase, r=s*(1+pop*1.13);
        matrix.makeScale(s*.09*(1-pop),s*.09*(1-pop),1);
        matrix.setPosition(pose.position.x+Math.cos(a)*r,pose.position.y+Math.sin(a)*r-.03*pop*pop,pose.position.z);
        stamp(active.spray,matrix);
      }
    }
    if(pop>.24)return;
    pose.rotation.set(-.154,0,.18*Math.sin(p.phase+t));
    const w=.03*Math.sin(t*5+p.phase);
    pose.scale.set(s*(1+w+pop),s*(1-w+pop),1);
    pose.updateMatrix();
    stamp(active.film,pose.matrix);
  }
  function butterfly(p,t,s){
    const a=p.phase+t*p.spin;
    if(p.curl){
      pose.rotation.set(.45*Math.sin(a),a,p.side*(.58*Math.sin(a*.58)+.19));
      pose.scale.setScalar(s*1.24);pose.updateMatrix();
      stamp(active.curls,pose.matrix,p.color);
      return;
    }
    // A soft fold with asynchronous tumbling, like falling paper rather than a rigid cutout.
    pose.rotation.set(.56*Math.sin(a*.74),.8*Math.sin(a*.55),p.side*(.68*Math.sin(a*.41)+.31*t)+p.phase*.57-1.6);
    pose.scale.setScalar(s);pose.updateMatrix();
    const fold=.34+.29*Math.sin(a*1.72);
    for(const sign of [-1,1]){
      wing.makeRotationY(-sign*fold);
      matrix.multiplyMatrices(pose.matrix,wing);
      normal.set(0,0,1).transformDirection(matrix);
      tint.copy(p.color).multiplyScalar(.56+.55*Math.abs(normal.dot(key)));
      stamp(sign===1?active.right:active.left,matrix,tint);
      if(sign===1&&normal.z>.15)stamp(active.script,matrix);
    }
  }
  function update(dt){
    if(!active)return;
    time+=dt*.001;
    const bubbles=last==='bubbles',gold=last==='gold';
    const batches=Object.values(active);
    for(const m of batches)m.count=0;
    let alive=false;
    for(const p of particles){
      const t=quiet?time:time-p.delay,life=quiet?1.28:p.life;
      if(t>=life)continue;
      alive=true;
      if(t<=0)continue;
      const u=quiet?.91:t;
      const spread=1-Math.exp(-u*(bubbles?1.84:3.28));
      const drift=spread*(p.hero?.15:.092);
      const x=p.x0+(p.xt-p.x0)*spread+drift*Math.sin(u*3.6+p.phase);
      const y=p.y0+p.rise*spread+(bubbles?1:-1)*p.fall*u+drift*Math.sin(u*4.9+p.phase);
      const z=p.z0+(p.z-p.z0)*spread+drift*Math.cos(u*3+p.phase);
      // Keep falling paper clear of the swans and the top of the table.
      const clearance=Math.max(Math.hypot(x,z)-.57,y-2.59);
      const floor=Math.hypot(x,z)<.96?1.51:.34;
      const fade=quiet?smooth(t/.34)*smooth((life-t)/.49):
        smooth(t/.104)*smooth((y-floor)/.25)*smooth((clearance+.06)/.16)*
        (bubbles?1:smooth((life-t)/.48));
      if(fade<.005)continue;
      pose.position.set(x,y,z);
      const size=p.size*fade;
      if(gold)disc(p,u,size);
      else if(bubbles)film(p,u,size);
      else butterfly(p,u,size);
    }
    for(const m of batches){
      m.visible=m.count>0;
      m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
    }
    if(!alive)stop();
  }
  return {start,update,stop};
};

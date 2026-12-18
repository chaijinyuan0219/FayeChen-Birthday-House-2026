// Birthday decorations in room coordinates. Keep the chandelier and cake lights independent.
window.buildPartyDecor = function (T, scene, fireplace) {
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const color = hex => new T.Color(hex).convertSRGBToLinear();
  const tau = Math.PI * 2;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function place(parent, object, x=0, y=0, z=0) {
    object.position.set(x,y,z);
    parent.add(object);
    return object;
  }
  function group(parent, name, ...xyz) {
    const obj = place(parent, new T.Group(), ...xyz);
    obj.name = name;
    return obj;
  }
  const mesh = (parent,geo,mat,...xyz) => place(parent,new T.Mesh(geo,mat),...xyz);
  const gold = new T.MeshStandardMaterial({color:color('#d59b4f'),metalness:.55,roughness:.31});
  const foil = new T.MeshStandardMaterial({color:color('#e9b869'),metalness:.38,roughness:.32,side:T.DoubleSide});
  const party = group(scene,'birthday-party');
  const canopy = group(party,'chandelier-garlands');
  const mantel = group(fireplace,'mantel-votives');
  const palette = ['#bf2045','#f19b86','#e5a235','#5ba996','#437693','#b476ac','#efbc84','#ad263e'].map(color);

  // Alternating ring planes let the paper links actually interlock around each curve.
  const links = [];
  mesh(canopy,new T.CylinderGeometry(.19,.24,.12,32),gold,0,5.74,-.8);
  for (const side of [-1,1]) {
    for (const [i,z] of [-5.26,.32,5.24].entries()) {
      const end = V(side*6.5,5.805,z);
      const start = V(0,5.74,-.8);
      start.addScaledVector(end.clone().sub(start).normalize(),.24);
      mesh(canopy,new T.CylinderGeometry(.067,.045,.18,12),gold,end.x,5.81,z);
      const sag = [.65,.91,1.07][i];
      const points = [];
      for(let j=0;j<=40;j++){
        const t=j/40, p=start.clone().lerp(end,t);
        p.y -= sag*Math.sin(Math.PI*t)**1.7;
        points.push(p);
      }
      const path = new T.CatmullRomCurve3(points);
      const count = Math.round(path.getLength()/.188);
      for(let j=0;j<=count;j++){
        const t=j/count, along=path.getTangentAt(t);
        const axis=V(-along.z,0,along.x).normalize();
        axis.applyAxisAngle(along, j*Math.PI/2 + .5 + .43*Math.sin(t*tau+i));
        const matrix = new T.Matrix4().makeBasis(along,axis,along.clone().cross(axis));
        matrix.setPosition(path.getPointAt(t));
        links.push([matrix,palette[(j+i*3+(side===1?2:0))%palette.length]]);
      }
    }
  }
  const ring = new T.CylinderGeometry(.117,.117,.099,18,1,true);
  ring.scale(1.12,1,.9);
  const paper = new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.74});
  const chain = place(canopy,new T.InstancedMesh(ring,paper,links.length));
  chain.name='paper-links';
  links.forEach(([matrix,tint],i)=>{chain.setMatrixAt(i,matrix);chain.setColorAt(i,tint)});

  // A little loose foil hanging under each tied neck.
  function curl(parent,y,length,phase){
    const positions=[], indices=[];
    for(let i=0;i<=64;i++){
      const t=i/64, angle=(2.7+t*.8)*tau*t+phase;
      const radius=.045*Math.sin(t*2.3)+.012;
      for(const side of [-1,1]){
        const r=radius+side*.011;
        positions.push(r*Math.cos(angle)-.012*Math.cos(phase)+.065*Math.sin(t*5),
          y-length*t,r*Math.sin(angle)-.012*Math.sin(phase));
      }
      const a=i*2;
      if(i)indices.push(a-2,a-1,a,a,a-1,a+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return mesh(parent,geo,foil);
  }
  const latex = new T.SphereGeometry(1,32,24);
  const verts = latex.attributes.position;
  for(let i=0;i<verts.count;i++){
    const y=verts.getY(i);
    const fullness = 1+.115*y-.19*Math.min(y,0)**2;
    verts.setXYZ(i,verts.getX(i)*fullness,1.21*y,verts.getZ(i)*fullness);
  }
  latex.computeVertexNormals();
  const neck = new T.CylinderGeometry(.044,.118,.15,12);
  const balloons = [];
  function balloon(x,y,z,r,tint,tail,tilt){
    const g=group(party,'floating-balloon',x,y,z);
    const mat=new T.MeshPhongMaterial({color:color(tint),specular:0x77716b,shininess:62});
    const shell=mesh(g,latex,mat);
    shell.scale.setScalar(r);
    mesh(g,neck,mat,0,-1.25*r,0).scale.setScalar(r);
    const phase=balloons.length*2.4;
    const ribbon=curl(g,0,tail,phase);
    ribbon.position.y=-1.3*r;
    balloons.push({g,x,y,z,phase,tilt,ribbon});
  }
  balloon(-5.15,4.23,-2.16,.43,'#bf2441',.79,-.12);
  balloon(-4.32,4.02,-2.49,.39,'#e79836',.69,.11);
  balloon(-4.89,3.57,-1.55,.33,'#539c99',.61,.1);
  balloon( 2.17,4.11,-4.24,.40,'#d95a70',.92,-.09);
  balloon( 3.04,3.71,-3.97,.41,'#467da2',.84,.13);
  balloon( 5.55,4.51, 2.06,.39,'#e49a39',.93,-.13);
  balloon( 5.05,4.07, 2.79,.40,'#b91a40',.8,.12);
  balloon( 5.84,3.77, 2.51,.32,'#ca81a3',.72,-.07);
  balloon(-4.18,5.20, 5.13,.36,'#cc6c82',.54,-.08);
  balloon(-3.37,5.02, 5.14,.37,'#418e89',.4,.13);

  // Coloured votives with brass feet, ivory bows and a soft pool of light on the wood.
  const lightMap=document.createElement('canvas');
  lightMap.width=lightMap.height=128;
  const ctx=lightMap.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [offset,opacity] of [[0,1],[.14,.67],[.42,.22],[.72,.05],[1,0]])
    grad.addColorStop(offset,'rgba(255,255,255,'+opacity+')');
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,128,128);
  const soft=new T.CanvasTexture(lightMap);
  const fire=new T.MeshBasicMaterial({color:0xffdf87,toneMapped:false});
  const satin=new T.MeshStandardMaterial({color:color('#f3dcb0'),roughness:.52});
  const flameGeo=new T.SphereGeometry(1,12,12);
  const fv=flameGeo.attributes.position;
  for(let i=0;i<fv.count;i++){
    const y=fv.getY(i), w=1-.45*y;
    fv.setXYZ(i,fv.getX(i)*w+.22*y*y,y,fv.getZ(i)*w);
  }
  const wicks=[];
  const foot=new T.CylinderGeometry(.146,.132,.027,28);
  const glass=new T.CylinderGeometry(.122,.113,1,28);
  const lip=new T.TorusGeometry(.122,.006,6,28);
  const top=new T.CylinderGeometry(.114,.114,.013,28);
  const loop=new T.TorusGeometry(.035,.009,6,20);
  const knot=new T.SphereGeometry(.022,10,8);
  const spill=new T.MeshBasicMaterial({color:0xff7621,map:soft,opacity:.45,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});
  const pool=new T.PlaneGeometry(.69,.69);
  function votive(parent,x,y,z,h,tint,angle){
    const g=group(parent,'ribbon-votive',x,y,z);
    g.rotation.y=angle;
    mesh(g,pool,spill,0,.003,0).rotation.x=-Math.PI/2;
    mesh(g,foot,gold,0,.014,0);
    const wax=new T.MeshPhongMaterial({color:color(tint),emissive:color(tint),emissiveIntensity:.25,
      shininess:48,specular:0x605653});
    mesh(g,glass,wax,0,h/2+.025,0).scale.y=h;
    mesh(g,lip,gold,0,h+.026,0).rotation.x=Math.PI/2;
    mesh(g,top,fire,0,h+.026,0);
    const bowY=h*.66;
    mesh(g,knot,satin,0,bowY,.128);
    for(const s of [-1,1]){
      const eye=mesh(g,loop,satin,s*.043,bowY+.013,.122);
      eye.scale.set(1.33,.64,1);
      eye.rotation.z=s*.45;
      const tail=mesh(g,new T.BoxGeometry(.022,.10,.007),satin,s*.024,bowY-.041,.123);
      tail.rotation.z=s*.45;
    }
    const flame=mesh(g,flameGeo,fire,0,h+.103,0);
    const glow=place(g,new T.Sprite(new T.SpriteMaterial({map:soft,color:0xff862b,
      transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending})),0,h+.09,0);
    glow.scale.setScalar(.74);
    wicks.push({flame,glow});
  }
  votive(party,-1.47,.985,.69,.41,'#aa1f3c',.49);
  votive(party,-1.06,.985,.89,.27,'#8971b3',.32);
  votive(mantel, .98,2.72,.38,.24,'#e27764',-.16);
  votive(mantel,1.30,2.72,.29,.35,'#9e2339',-.36);

  // Room interaction raycasts should always reach the original furniture.
  function passthrough(o){if(o.isMesh||o.isSprite)o.raycast=()=>{}}
  party.traverse(passthrough);
  mantel.traverse(passthrough);
  return {update(ms,camera){
    const t=still?0:ms*.001;
    for(const {g,x,y,z,phase,tilt,ribbon} of balloons){
      const a=t*.79+phase;
      g.position.set(x+.044*Math.sin(a),y+.055*Math.sin(a*1.4),z+.037*Math.cos(a));
      g.rotation.z=tilt+.036*Math.sin(a+.7);
      ribbon.rotation.z=-g.rotation.z+.065*Math.sin(a-.8);
      g.visible=g.position.distanceToSquared(camera.position)>2.25;
    }
    wicks.forEach(({flame,glow},i)=>{
      const a=t*7+i*2.4, shimmer=1+.085*Math.sin(a)+.06*Math.sin(2.28*a);
      flame.scale.set(.032,.073*shimmer,.032);
      flame.rotation.z=.12*Math.cos(a*.73);
      glow.material.opacity=.68*shimmer;
    });
  }};
};

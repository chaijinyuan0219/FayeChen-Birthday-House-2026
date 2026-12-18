/* 左侧木墙的生日灯串，灯光独立于室内主灯。 */
window.buildBirthdayWall = function(T, wall) {
 const root=new T.Group();root.name='birthday-wall';wall.add(root);
 const brass=new T.MeshStandardMaterial({color:'#a98248',metalness:.72,roughness:.38});
 const wire=new T.MeshStandardMaterial({color:'#332a20',roughness:.9});
 const palette=['#e8b269','#d77591','#65b69a','#8589cf'];
 // 独立于场景曝光映射，避免高曝光与自发光叠加把彩色灯泡冲成白色。
 const bulbCanvas=document.createElement('canvas');bulbCanvas.width=32;bulbCanvas.height=128;
 const bulbContext=bulbCanvas.getContext('2d'),bulbGradient=bulbContext.createLinearGradient(0,0,0,128);
 bulbGradient.addColorStop(0,'#8a8a8a');bulbGradient.addColorStop(.35,'#ffffff');bulbGradient.addColorStop(.7,'#e0e0e0');bulbGradient.addColorStop(1,'#a0a0a0');
 bulbContext.fillStyle=bulbGradient;bulbContext.fillRect(0,0,32,128);
 const bulbTexture=new T.CanvasTexture(bulbCanvas);bulbTexture.encoding=T.sRGBEncoding;
 const bulbColors=palette.map(color=>new T.Color(color).convertSRGBToLinear());
 const bulbs=bulbColors.map(color=>new T.MeshBasicMaterial({color,map:bulbTexture,toneMapped:false}));
 const glowMaterials=[],points=[];let lit=true;
 function mesh(geometry,material,x,y,z,parent=root){const o=new T.Mesh(geometry,material);o.position.set(x,y,z);parent.add(o);return o}
 function cable(points,segments=64){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),segments,.012,6,false),wire,0,0,0)}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'rgba(255,255,255,.8)');g.addColorStop(.2,'rgba(255,255,255,.4)');g.addColorStop(.55,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const glowTexture=new T.CanvasTexture(canvas);
 // 上下等长，中央挂点向左右展开；中心与无书架木墙区域对齐。
 const centerX=-1.55,halfWidth=3.5;
 const rows=[
  {y:5.35,n:13,start:centerX-halfWidth,end:centerX+halfWidth},
  {y:2.3,n:13,start:centerX-halfWidth,end:centerX+halfWidth}
 ];
 const spillGeo=new T.PlaneGeometry(.7,.85);
 const spills=bulbColors.map(color=>new T.MeshBasicMaterial({map:glowTexture,color,transparent:true,opacity:.40,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 const halos=bulbColors.map(color=>new T.SpriteMaterial({map:glowTexture,color,transparent:true,opacity:.24,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));
 glowMaterials.push(...spills,...halos);
 const bulbGeo=new T.SphereGeometry(1,16,12),socketGeo=new T.CylinderGeometry(.033,.033,.075,12);
 rows.forEach((row,r)=>{
  const at=t=>{const distance=Math.abs(t*2-1);return new T.Vector3(row.start+(row.end-row.start)*t,row.y-.38*distance-.18*Math.sin(Math.PI*distance),.35)};
  cable(Array.from({length:13},(_,i)=>at(i/24)));
  cable(Array.from({length:13},(_,i)=>at(.5+i/24)));
  for(let i=0;i<row.n;i++){
   const p=at(i/(row.n-1)),distance=Math.abs(i-(row.n-1)/2),color=(distance+r)%4;
   const drop=.10+(distance%3)*.025;
   cable([p.clone(),p.clone().add(new T.Vector3(.015,-drop/2,.01)),p.clone().add(new T.Vector3(.02,-drop,.015))],8);
   mesh(socketGeo,brass,p.x+.02,p.y-drop,.365);
   const bulb=mesh(bulbGeo,bulbs[color],p.x+.02,p.y-drop-.085,.365);bulb.name='birthday-colored-bulb';bulb.scale.set(.057,.09,.057);
   // 光晕贴着木墙，木纹仍透过柔和的彩光显现。
   mesh(spillGeo,spills[color],p.x+.02,p.y-drop-.085,.218);
   const halo=new T.Sprite(halos[color]);halo.position.set(p.x+.02,p.y-drop-.085,.37);halo.scale.set(.25,.3,1);root.add(halo);
  }
 });
 palette.forEach((color,i)=>{const light=new T.PointLight(color,.27,2.5,2);light.position.set(-3.6+i*1.6,3.6,.6);root.add(light);points.push(light)});
 // 透明底烫金字，保留木墙本身，不覆盖新的幕布或背板。
 const titleCanvas=document.createElement('canvas');titleCanvas.width=2048;titleCanvas.height=1024;
 const text=titleCanvas.getContext('2d');text.textAlign='center';text.textBaseline='middle';
 text.shadowColor='rgba(12,6,2,.9)';text.shadowBlur=8;text.shadowOffsetY=5;
 const gold=text.createLinearGradient(0,150,0,850);gold.addColorStop(0,'#f3dfae');gold.addColorStop(.5,'#c5a16a');gold.addColorStop(1,'#e5c58e');text.fillStyle=gold;
 text.font='176px Gabriola, "Monotype Corsiva", "Palatino Linotype", serif';text.fillText('Happy Birthday',1024,240,1750);
 text.font='italic 74px Gabriola, "Monotype Corsiva", Georgia, serif';text.fillText('to',1024,440);
 text.font='204px Gabriola, "Monotype Corsiva", "Palatino Linotype", serif';text.fillText('Queen Crimson!',1024,650,1900);
 // 手绘对称卷草饰线，呼应复古烫金请柬。
 text.strokeStyle=gold;text.lineWidth=3;text.shadowBlur=3;
 for(const sign of [-1,1]){
  text.save();text.translate(1024,855);text.scale(sign,1);
  text.beginPath();text.moveTo(55,0);text.bezierCurveTo(220,-65,460,55,690,-12);text.bezierCurveTo(780,-40,675,-85,640,-40);text.bezierCurveTo(600,10,790,35,850,-25);text.stroke();text.restore();
 }
 text.beginPath();text.moveTo(1024,833);text.lineTo(1040,855);text.lineTo(1024,877);text.lineTo(1008,855);text.closePath();text.fill();
 const titleTexture=new T.CanvasTexture(titleCanvas);titleTexture.encoding=T.sRGBEncoding;
 const title=mesh(new T.PlaneGeometry(5.1,2.55),new T.MeshBasicMaterial({map:titleTexture,transparent:true,depthWrite:false,alphaTest:.02}),centerX,3.35,.245);title.name='birthday-wall-greeting';
 // 保留挂钉，移除侧边竖向连接线，开关使用隐藏走线。
 for(const row of rows)for(const x of [row.start,centerX,row.end]){const pin=mesh(bulbGeo,brass,x,row.y-(x===centerX?0:.38),.31);pin.scale.setScalar(.03)}
 const control=new T.Group();control.name='birthday-wall-switch';control.userData.action='birthday-lights';control.position.set(-2.8,1.8,.30);root.add(control);
 mesh(new T.BoxGeometry(.26,.38,.08),brass,0,0,0,control);
 const rocker=mesh(new T.BoxGeometry(.13,.20,.07),new T.MeshStandardMaterial({color:'#e6d7b7',roughness:.45}),0,0,.07,control);rocker.rotation.x=-.18;
 function setLit(value){lit=Boolean(value);bulbs.forEach((m,i)=>m.color.copy(bulbColors[i]).multiplyScalar(lit?1:.12));glowMaterials.forEach(m=>m.visible=lit);points.forEach(p=>p.intensity=lit?.27:0);rocker.rotation.x=lit?-.18:.18;return lit}
 return {toggle(){return setLit(!lit)},isLit(){return lit}};
};

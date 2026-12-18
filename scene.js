/* 真实 Three.js 场景；程序纹理无需图片下载。所有外部素材入口位于 config.js。 */
window.buildRoom = function (music) {
 const T=THREE, cfg=HOUSE_CONFIG, scene=new T.Scene(); scene.background=new T.Color('#19140f');
 const renderer=new T.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.6)); renderer.setSize(innerWidth,innerHeight); renderer.outputEncoding=T.sRGBEncoding; renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;document.querySelector('#scene').appendChild(renderer.domElement);
 const camera=new T.PerspectiveCamera(48,innerWidth/innerHeight,.1,80);camera.position.set(6,4.8,10.7);
 const controls=new T.OrbitControls(camera,renderer.domElement);controls.target.set(0,1.9,-.4);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=4;controls.maxDistance=19;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.25;controls.enablePan=false;controls.enabled=false;controls.update();
 let seed=12;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
 function texture(type){let c=document.createElement('canvas');c.width=c.height=512;let x=c.getContext('2d');if(type==='wood'){x.fillStyle='#60381f';x.fillRect(0,0,512,512);for(let i=0;i<2500;i++){x.strokeStyle=rand()>.5?'#26180c35':'#c08a4c28';x.beginPath();let y=rand()*512;x.moveTo(0,y);x.bezierCurveTo(140,y+rand()*12,370,y-rand()*12,512,y+rand()*5);x.stroke()}}else if(type==='rug'){x.fillStyle='#3a2421';x.fillRect(0,0,512,512);for(let i=0;i<8;i++){x.strokeStyle=i%2?'#b08a54':'#6e4234';x.lineWidth=3;x.strokeRect(8+i*6,8+i*6,496-i*12,496-i*12)}for(let y=65;y<450;y+=28)for(let z=65;z<450;z+=28){x.save();x.translate(z,y);x.rotate(Math.PI/4);x.fillStyle='#ab7952';x.fillRect(-7,-7,14,14);x.fillStyle='#452c26';x.fillRect(-3,-3,6,6);x.restore()}x.save();x.translate(256,256);x.scale(1,1.6);x.rotate(Math.PI/4);x.fillStyle='#ac7850';x.fillRect(-65,-65,130,130);x.fillStyle='#422b2a';x.fillRect(-52,-52,104,104);x.fillStyle='#b69b65';x.fillRect(-22,-22,44,44);x.restore()}else{let g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#a9bfaa');g.addColorStop(.5,'#d4c9a0');g.addColorStop(1,'#354d2a');x.fillStyle=g;x.fillRect(0,0,512,512);for(let i=0;i<160;i++){let px=rand()*512,py=100+rand()*430;x.fillStyle=['#435b31','#64794b','#7a8954','#a4aa70'][i%4];x.beginPath();x.ellipse(px,py,20+rand()*70,20+rand()*80,0,0,7);x.fill()}}const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t;}
 const woodTex=texture('wood'),rugTex=texture('rug');
 function mat(c,extra={}){return new T.MeshStandardMaterial({color:c,roughness:.72,...extra})}
 const wood=mat('#886044',{map:woodTex}),dark=mat('#342016',{map:woodTex}),trim=mat('#9a6737',{map:woodTex}),brass=mat('#c49a50',{metalness:.75,roughness:.28}),black=mat('#171a17'),cream=mat('#e4d4ad'),leather=mat('#efa5be',{roughness:.72}),green=mat('#3d4930'),glass=mat('#e8d9b9',{metalness:.3,roughness:.12,transparent:true,opacity:.7}),rug=mat('#ffffff',{map:rugTex});
 const loader=new T.TextureLoader();function replace(key,m){if(cfg.textures[key])loader.load(cfg.textures[key],t=>{t.encoding=T.sRGBEncoding;m.map=t;m.needsUpdate=true},undefined,()=>window.dispatchEvent(new CustomEvent('asseterror',{detail:key})))}replace('wood',wood);replace('rug',rug);
 const objects=[],flames=[],bulbs=[],lights=[];const unitBox=new T.BoxGeometry(1,1,1),unitSphere=new T.SphereGeometry(1,16,12);
 function mesh(geo,m,x,y,z,parent=scene){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function box(w,h,d,x,y,z,m=wood,p=scene){let o=mesh(unitBox,m,x,y,z,p);o.scale.set(w,h,d);return o}
 function ball(r,x,y,z,m,p=scene,s=[1,1,1]){let o=mesh(unitSphere,m,x,y,z,p);o.scale.set(r*s[0],r*s[1],r*s[2]);return o}
 function cyl(r1,r2,h,x,y,z,m,p=scene){return mesh(new T.CylinderGeometry(r1,r2,h,28),m,x,y,z,p)}
 function torus(r,t,x,y,z,m,p=scene){return mesh(new T.TorusGeometry(r,t,8,40),m,x,y,z,p)}
 function group(x,y,z,id,parent=scene){let g=new T.Group();g.position.set(x,y,z);parent.add(g);if(id){g.userData.action=id;objects.push(g)}return g}
 function rod(a,b,r,m,p=scene){let v1=new T.Vector3(...a),v2=new T.Vector3(...b),d=v2.clone().sub(v1),o=cyl(r,r,d.length(),...(v1.clone().add(v2).multiplyScalar(.5).toArray()),m,p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
 function table(x,z,w,d,h=1.1,p=scene){let g=group(x,0,z,null,p);box(w,.14,d,0,h,0,wood,g);box(w+.06,.05,d+.06,0,h+.08,0,brass,g);for(let a of [-1,1])for(let b of [-1,1]){cyl(.065,.09,h,a*(w/2-.12),h/2,b*(d/2-.12),dark,g);ball(.1,a*(w/2-.12),.25,b*(d/2-.12),trim,g)}return g}
 // 人字形木地板、镶板和可随观察方向隐藏的墙体，确保360°观察不被外墙挡住。
 box(14,.2,12,0,-.15,0,dark);for(let i=0;i<24;i++)for(let j=0;j<12;j++){let o=box(.53,.035,.97,-6.6+i*.57,.0,-5.5+j*.99,i%2?wood:dark);o.rotation.y=(i%2?1:-1)*.04}
 const back=group(0,0,-5.6),left=group(-6.8,0,0),right=group(6.8,0,0);left.rotation.y=Math.PI/2;right.rotation.y=-Math.PI/2;
 function wall(g,w){box(w,6,.18,0,3,0,dark,g);for(let x=-w/2+.5;x<w/2;x+=1){box(.07,5.8,.1,x,3,.15,trim,g);box(.8,1.2,.07,x+.5,.8,.15,wood,g)}for(let y of [.15,1.55,5.7,5.9])box(w,.12,.25,0,y,.14,trim,g)}wall(back,13.6);wall(left,11.2);wall(right,11.2);
 function shelf(x,parent,w=2.1){const g=group(x,0,.35,'itinerary',parent);box(w,4.35,.4,0,3.3,0,black,g);for(let a of [-1,1])box(.14,4.7,.68,a*w/2,3.25,.1,trim,g);for(let y=1.2;y<5.7;y+=.66){box(w,.10,.68,0,y,.14,wood,g);for(let xx=-w/2+.16;xx<w/2-.08;){let bw=.06+rand()*.07,h=.30+rand()*.19;const bookMat=bookMats[Math.floor(rand()*bookMats.length)];box(bw,h,.31,xx,y+.05+h/2,.24,bookMat,g);box(bw*.85,.018,.012,xx,y+.16,.402,brass,g);xx+=bw+.026}}box(w+.3,.18,.8,0,5.66,.1,trim,g)}
 const bookMats=['#54442d','#73422b','#3c4a3e','#8a6e45','#582f26','#43403b'].map(c=>mat(c));for(let x of [-5.4,-3,3,5.4])shelf(x,back);shelf(-3.7,right,2.2);shelf(3.7,left,2.2);
 // 拱形窗与褶皱窗帘。
 const windowGroup=group(0,0,-5.26,'fireworks');let shape=new T.Shape();shape.moveTo(-1.35,1);shape.lineTo(1.35,1);shape.lineTo(1.35,4);shape.absarc(0,4,1.35,0,Math.PI,false);shape.lineTo(-1.35,1);const wm=new T.MeshBasicMaterial({color:'#ffffff'});const snowView = createSnowNightView(T, wm);
 // ShapeGeometry 默认 UV 为形状坐标，映射到完整的雪夜窗景。
 const windowGeometry = new T.ShapeGeometry(shape);
 const windowUV = windowGeometry.attributes.uv;
 const windowVertices = windowGeometry.attributes.position;
 for (let i = 0; i < windowUV.count; i++) windowUV.setXY(i, (windowVertices.getX(i) + 1.35) / 2.7, (windowVertices.getY(i) - 1) / 4.35);
 windowUV.needsUpdate = true;
 mesh(windowGeometry,wm,0,0,0,windowGroup);for(let x of [-1.35,0,1.35])box(.075,3.1,.12,x,2.55,.06,trim,windowGroup);for(let y of [1,2,3,4])box(2.7,.07,.12,0,y,.08,trim,windowGroup);let arc=new T.EllipseCurve(0,4,1.4,1.4,0,Math.PI,false);let pts=arc.getPoints(40).map(v=>new T.Vector3(v.x,v.y,.04));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.065,8,false),trim,0,0,0,windowGroup);for(let a=0;a<Math.PI;a+=Math.PI/4)rod([0,4,.08],[Math.cos(a)*1.32,4+Math.sin(a)*1.32,.08],.025,dark,windowGroup);
 const curtain=mat('#99805a');for(let s of [-1,1])for(let i=0;i<9;i++){let o=cyl(.12,.19,4.6,s*(1.48+i*.065),3.1,.12,curtain,windowGroup);o.rotation.z=s*.04}rod([-2,5.4,.2],[2,5.4,.2],.045,brass,windowGroup);
 // 波斯地毯。
 box(9,.025,6.8,0,.035,.6,rug);for(let s of [-1,1])for(let i=0;i<80;i++)box(.018,.018,.18,-4.4+i*.11,.05,.6+s*3.46,cream);
 // 纯粉色沙发：靠背、坐垫、扶手、纽扣和抱枕共用无贴图粉色材质。
 // 去掉原靠背上用于模拟绗缝的深色斜线几何，保留柔和立体纽扣。
 const sofa = group(0, 0, -2.7);
 box(4.7, .42, 1.55, 0, .56, 0, leather, sofa);
 box(4.5, 1.2, .38, 0, 1.35, -.62, leather, sofa);
 for (const x of [-2.2, 2.2]) {
   const arm = cyl(.32, .32, 1.7, x, 1.05, 0, leather, sofa);
   arm.rotation.x = Math.PI / 2;
   for (const z of [-.55, .6]) cyl(.09, .12, .38, x, .21, z, leather, sofa);
 }
 for (let x = -1.85; x < 2; x += .38) {
   for (const y of [1.03, 1.4, 1.76]) ball(.055, x, y, -.39, leather, sofa);
 }
 for (const x of [-1.4, 0, 1.4]) ball(1, x, .88, .1, leather, sofa, [.7, .17, .64]);
 for (const x of [-1.6, 1.6]) {
   const pillow = box(.65, .65, .22, x, 1.28, -.25, leather, sofa);
   pillow.rotation.z = x * .15;
 }
 // 中央茶几与书。
 table(0,.6,3.4,1.9,.88);box(2.8,.08,1.5,0,.28,.6,dark);for(let i=0;i<3;i++)box(1,.12,.7,-.65,.38+i*.12,.6,bookMats[i]);

 // 固定纪念日期台历：2026年12月19日，不随系统日期变化。
 const calendar=group(-.35,.99,.6);calendar.name='desk-calendar';calendar.userData.date='2026-12-19';
 box(.94,.055,.5,0,.028,0,dark,calendar);
 const leaf=group(0,.49,.06,null,calendar);leaf.rotation.x=-.18;
 box(.86,.9,.045,0,0,0,cream,leaf);
 rod([-.35,.04,-.2],[-.35,.91,-.02],.018,brass,calendar);
 rod([.35,.04,-.2],[.35,.91,-.02],.018,brass,calendar);
 const dateCanvas=document.createElement('canvas');dateCanvas.width=768;dateCanvas.height=800;
 const dc=dateCanvas.getContext('2d');dc.fillStyle='#f7edda';dc.fillRect(0,0,768,800);
 dc.fillStyle='#743e37';dc.fillRect(0,0,768,150);dc.textAlign='center';dc.fillStyle='#fff4df';
 dc.font='48px Georgia, serif';dc.fillText('2026 / 12',384,101);
 dc.fillStyle='#743e37';dc.font='bold 350px Georgia, serif';dc.fillText('19',384,535);
 dc.fillRect(85,605,598,2);dc.font='36px Georgia, serif';dc.fillText('SATURDAY',384,690);
 const dateTexture=new T.CanvasTexture(dateCanvas);dateTexture.encoding=T.sRGBEncoding;dateTexture.anisotropy=4;
 mesh(new T.PlaneGeometry(.82,.86),new T.MeshBasicMaterial({map:dateTexture,toneMapped:false}),0,0,.024,leaf);
 for(const x of [-.25,.25]){const ring=torus(.055,.012,x,.45,0,brass,leaf);ring.rotation.y=Math.PI/2;}

 // 打字机，左前方书桌。
 table(-4.5,3.6,2.7,1.5,1.05);const type=group(-4.5,1.18,3.6,'messages');box(1.3,.16,.85,0,.08,0,black,type);box(1.25,.32,.28,0,.24,-.29,black,type);for(let row=0;row<4;row++)for(let col=0;col<10;col++){let o=cyl(.035,.035,.05,-.5+col*.11,.19+row*.025,.31-row*.13,brass,type)}rod([-.7,.38,-.33],[.7,.38,-.33],.075,brass,type);box(.9,.65,.025,0,.64,-.34,cream,type);for(let i=0;i<6;i++)box(.55,.008,.005,-.04,.8-i*.06,-.323,dark,type);box(.6,.04,.07,0,.16,.43,brass,type);
 // 留声机：木箱、黑胶、弯曲铜管、开放喇叭口。
 table(-4.7,-3,1.4,1.2,1.1);const gram=group(-4.7,1.21,-3,'records');box(1,.25,.8,0,.1,0,wood,gram);cyl(.35,.35,.035,0,.25,0,black,gram);cyl(.07,.07,.04,0,.28,0,brass,gram);const path=new T.CatmullRomCurve3([new T.Vector3(.3,.25,0),new T.Vector3(.5,.6,-.1),new T.Vector3(.3,.95,0)]);mesh(new T.TubeGeometry(path,20,.06,8,false),brass,0,0,0,gram);let horn=mesh(new T.CylinderGeometry(.45,.065,.65,12,1,true),new T.MeshStandardMaterial({color:'#b48a45',metalness:.7,roughness:.3,side:T.DoubleSide}),.13,1.12,.1,gram);horn.rotation.z=.65;horn.rotation.x=.4;
 // 蒂凡尼彩色玻璃灯。
 table(-2.9,-1.6,1,1,1.1);const lamp=group(-2.9,1.2,-1.6,'lamp');cyl(.3,.37,.09,0,0,0,brass,lamp);cyl(.035,.09,.9,0,.48,0,brass,lamp);const shadeMats=['#cfa24d','#76946b','#b34832','#e2cb77'].map(c=>mat(c,{emissive:c,emissiveIntensity:.35,side:T.DoubleSide}));for(let row=0;row<3;row++)for(let j=0;j<16;j++){let geo=new T.SphereGeometry(.6,1,1,j*Math.PI/8,Math.PI/8,.15+row*.39,.39);let o=mesh(geo,shadeMats[(j+row*3)%4],0,.87,0,lamp);let edges=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:'#392b16'}));o.add(edges)}cyl(.06,.06,.08,0,1.49,0,brass,lamp);const lampLight=new T.PointLight('#ffd18a',1.7,7);lampLight.position.set(-2.9,2.2,-1.6);scene.add(lampLight);lights.push(lampLight);
 // 电影放映机与双胶卷。
 table(3.2,-.4,1.5,1.3,1.2);const projector=group(3.2,1.32,-.4,'films');box(.85,.8,.55,0,.45,0,black,projector);box(1.1,.07,.8,0,.02,0,brass,projector);for(let y of [.35,1.35]){let reel=torus(.41,.045,.14,y,.34,brass,projector);cyl(.07,.07,.12,.14,y,.35,black,projector).rotation.x=Math.PI/2;for(let a=0;a<6;a++)rod([.14,y,.34],[.14+Math.cos(a*Math.PI/3)*.38,y+Math.sin(a*Math.PI/3)*.38,.34],.025,black,projector)}let lens=cyl(.16,.12,.3,-.52,.65,0,brass,projector);lens.rotation.z=Math.PI/2;ball(.13,-.69,.65,0,glass,projector);for(let y of [.4,.65])ball(.04,-.22,y,.3,brass,projector);
 // 右侧壁炉，石砖、木壁炉架、持续动态火焰。
 const fireplace=group(6.48,0,-1.6,null,right.parent);fireplace.rotation.y=-Math.PI/2;box(2.6,2.8,.6,0,1.4,0,dark,fireplace);box(1.75,1.8,.64,0,1,.08,black,fireplace);const stone=mat('#7c6651');for(let s of [-1,1])for(let j=0;j<6;j++)box(.36,.28,.8,s*1.02,.15+j*.3,.19,stone,fireplace);box(2.5,.35,.7,0,2.05,.13,stone,fireplace);for(let y of [2.45,2.65])box(3,.14,1,0,y,.16,trim,fireplace);box(2.9,.12,1.5,0,.05,.4,stone,fireplace);for(let i=0;i<5;i++){let log=cyl(.12,.12,1.2,0,.3+i*.035,.35,wood,fireplace);log.rotation.z=Math.PI/2;log.rotation.y=i*.4;}const fireMats=['#fa8a22','#ffc05e','#ffdd8a'].map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.87}));for(let i=0;i<13;i++){let f=ball(.15,-.65+rand()*1.3,.45+rand()*.25,.45+rand()*.2,fireMats[i%3],fireplace,[.8,2+rand()*2,.65]);f.userData.base=f.scale.y;flames.push(f)}const fireLight=new T.PointLight('#ff7b21',2.3,7);fireLight.position.set(5.8,1,-1.6);scene.add(fireLight);
 buildItineraryMap(T,fireplace);
 // Blender海报墙位于右侧空白木墙，随墙体一起隐藏。
 if(window.buildPosterWall)buildPosterWall(T,right);
 const birthdayWall=buildBirthdayWall(T,left);
 const mailbox=buildLetterbox(T,left);
 const postFlight=createPostFlight(T,mailbox,scene,renderer);
 // 书梯。
 for(let x of [-.4,.4])rod([-3.1+x,0,-4.2],[-3.1+x,5,-5],.035,trim);for(let y=.3;y<5;y+=.35)rod([-3.5,y,-4.2-y*.16],[-2.7,y,-4.2-y*.16],.027,trim);
 // 水晶吊灯，弯臂、蜡烛灯、垂坠水晶。
 const chandelier=group(0,4.8,-.8);rod([0,0,0],[0,1.6,0],.025,brass,chandelier);cyl(.2,.1,.5,0,.1,0,brass,chandelier);for(let i=0;i<10;i++){let a=i/10*Math.PI*2,x=Math.cos(a),z=Math.sin(a);let curve=new T.CatmullRomCurve3([new T.Vector3(0,.3,0),new T.Vector3(x*.55,-.35,z*.55),new T.Vector3(x,-.1,z),new T.Vector3(x,.3,z)]);mesh(new T.TubeGeometry(curve,20,.026,6,false),brass,0,0,0,chandelier);cyl(.1,.14,.05,x,.3,z,brass,chandelier);cyl(.04,.04,.22,x,.43,z,cream,chandelier);let bm=new T.MeshBasicMaterial({color:'#ffe0a0'});bulbs.push(bm);ball(.06,x,.6,z,bm,chandelier,[.65,1.6,.65]);for(let j=0;j<3;j++){let s=.55+j*.17;rod([x*s,-.15,z*s],[x*s,-.4-j*.1,z*s],.008,brass,chandelier);mesh(new T.OctahedronGeometry(.075),glass,x*s,-.48-j*.1,z*s,chandelier)}}const ceilingLight=new T.PointLight('#ffce90',2.2,15);ceilingLight.position.set(0,4.5,-.8);scene.add(ceilingLight);lights.push(ceilingLight);
 for(let z of [-4,5.35]){const g=group(6.5,3.3,z);rod([0,0,0],[-.25,.15,0],.025,brass,g);cyl(.1,.16,.2,-.25,.28,0,cream,g);const light=new T.PointLight('#ffd28c',.7,6);light.position.set(6.1,3.5,z);scene.add(light);lights.push(light)}
 const ambient=new T.HemisphereLight('#ecd8b5','#503c2c',.75);scene.add(ambient);const sun=new T.DirectionalLight('#ffe1ac',1.8);sun.position.set(-2,7,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:1,far:25});sun.shadow.bias=-.001;scene.add(sun);lights.push(sun);lights.forEach(l=>l.userData.bright=l.intensity);
 // 复古单椅、盆栽与顶部木梁，补足参考图中的层次。
 const chair=group(-3.35,0,.15);chair.rotation.y=.35;box(1.25,.4,1.2,0,.6,0,green,chair);box(1.25,1.2,.3,0,1.3,-.52,green,chair);for(let s of [-1,1]){let arm=cyl(.16,.16,1.2,s*.62,1,0,green,chair);arm.rotation.x=Math.PI/2;for(let z of [-.45,.45])cyl(.05,.08,.4,s*.52,.23,z,trim,chair)}ball(.6,0,.88,0,green,chair,[1,.24,.85]);
 for(let px of [-5.7,5.8]){const plant=group(px,0,-4.9);cyl(.27,.2,.55,0,.28,0,brass,plant);for(let j=0;j<12;j++){let a=j/12*Math.PI*2,h=.7+rand()*.7;rod([0,.4,0],[Math.cos(a)*.4,h,Math.sin(a)*.4],.015,green,plant);let leaf=ball(.23,Math.cos(a)*.4,h,Math.sin(a)*.4,green,plant,[.5,1.4,.45]);leaf.rotation.z=a}}
 for(let x of [-6.5,-3.3,0,3.3,6.5])box(.16,.22,11.2,x,6,0,dark);for(let z of [-5.5,-2.8,0,2.8,5.5])box(13.2,.22,.16,0,6,z,dark);
 wood.name='wood';dark.name='wood';trim.name='wood';rug.name='rug';wm.name='window';
 sofa.name='sofa';type.name='typewriter';gram.name='gramophone';projector.name='projector';lamp.name='tiffany';chair.name='chair';
 // Blender精修模型，材质继续接入原有的灯光切换。
 const architectural=group(0,0,0),telephone=group(.85,.99,.6);telephone.name="telephone";telephone.userData.action="podcasts";telephone.scale.setScalar(.68);
 if(window.applyRefinedFurniture)applyRefinedFurniture(T,{architectural,telephone,sofa,typewriter:type,gramophone:gram,projector,tiffany:lamp,chair}, {wood:dark,brass,black,pink:leather,green,cream,paper:cream,redGlass:shadeMats[2],greenGlass:shadeMats[1],goldGlass:shadeMats[0]});
 const deck=buildTapeDeck({group,box,cyl,torus,mat,brass,black,cream,dark});
 const birthdayCake=buildSwanCake(T,scene);
 const wish=createCakeWish(T,birthdayCake,camera,controls);
 const gifts=buildGifts(T,scene,renderer);
 // 同组同材质的重复几何合批，显著减少书本、地板和装饰的绘制调用。
 function batch(g){[...g.children].filter(c=>c.isGroup).forEach(batch);const batches=new Map();for(const c of [...g.children]){if(!c.isMesh||c.children.length||flames.includes(c))continue;const key=c.geometry.uuid+':'+c.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(c)}for(const list of batches.values()){if(list.length<4)continue;const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);inst.castShadow=true;inst.receiveShadow=true;list.forEach((o,i)=>{o.updateMatrix();inst.setMatrixAt(i,o.matrix);g.remove(o)});g.add(inst)}}batch(scene);
 const party=buildPartyDecor(T,scene,fireplace);
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;

 let bright=true;function toggleLamp(){bright=!bright;lights.forEach(l=>l.intensity=l.userData.bright*(bright?1:.12));ambient.intensity=bright?.75:.20;shadeMats.forEach(m=>m.emissiveIntensity=bright?.35:.02);bulbs.forEach(m=>m.color.set(bright?'#ffe0a0':'#7a5b32'));return bright}
 const ray=new T.Raycaster(),pointer=new T.Vector2();let down=null;function hit(e){const height=tour.active?tour.height:innerHeight;if(e.clientY>height)return null;pointer.set(e.clientX/innerWidth*2-1,-e.clientY/height*2+1);const pickCamera=tour.active?tour.camera:camera;pickCamera.updateMatrixWorld();ray.setFromCamera(pointer,pickCamera);const hits=ray.intersectObjects(scene.children,true);for(const h of hits){if(!h.object.visible)continue;let p=h.object,visible=true,action;while(p){if(!p.visible)visible=false;if(p.userData.action)action=p.userData.action;p=p.parent}if(!visible)continue;return action||null}return null}
 const labels={tapes:'复古磁带机 · 在小屋里听歌',fireworks:'雪夜拱窗 · 点亮星空烟花',mailbox:'复古信箱 · 重读明信片和来信','birthday-lights':'黄铜开关 · 开关生日灯串','annual-itinerary':'中国地图 · 翻开年度行程',podcasts:'复古电话 · 选择播客来电',messages:'复古打字机 · 写一张明信片',films:'电影放映机 · 选择胶卷',records:'留声机 · 聆听黑胶',itinerary:'满墙藏书 · 翻开演出画册',lamp:'蒂凡尼花灯 · 切换氛围',cake:'月夜天鹅蛋糕 · 许愿吹蜡烛'};
 renderer.domElement.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY});renderer.domElement.addEventListener('pointerup',e=>{if((!controls.enabled&&!tour.active)||document.querySelector('dialog[open]')||!down){down=null;return;}let d=Math.hypot(e.clientX-down.x,e.clientY-down.y);down=null;if(d<5){let action=hit(e);if(action)window.dispatchEvent(new CustomEvent('roomaction',{detail:action}))}});renderer.domElement.addEventListener('pointermove',e=>{if((!controls.enabled&&!tour.active)||document.querySelector('dialog[open]'))return;let action=hit(e);renderer.domElement.style.cursor=action?'pointer':'grab';document.querySelector('#hint').textContent=labels[action]||(action?.startsWith('gift:')?'生日礼物 '+action.split(':')[1]+' · 点击拆开':'')});
 // 用独立相机靠近窗户，返回时保留原来的观察角度和缩放。
 let skyCamera=null,skyStart=0;
 const windowTarget=new T.Vector3(0,3.5,-5.26),nearWindow=new T.Vector3(0,3.45,-3.25);
 function watchSky(active){
   controls.enabled=!active&&!tour.active;down=null;renderer.domElement.style.cursor='grab';
   skyCamera=active?camera.clone():null;
   skyStart=performance.now()-(active&&matchMedia('(prefers-reduced-motion: reduce)').matches?850:0);
 }
 const tour=createRoomTour(T,scene,camera,controls);
 let frame=0;function animate(ms){requestAnimationFrame(animate);
   if(postFlight.render(ms))return;
   if(skyCamera){
     if(ms-skyStart>=850)return;
     const v=Math.max(0,(ms-skyStart)/850),k=v*v*(3-2*v);
     skyCamera.position.lerpVectors(camera.position,nearWindow,k);
     skyCamera.lookAt(controls.target.clone().lerp(windowTarget,k));
     renderer.render(scene,skyCamera);return;
   }
   deck.update(music?.currentTime||0);
   snowView.update(ms);birthdayCake.update(ms);gifts.update(ms);
   const wishView=wish.frame(ms);
   const tourView=tour.frame(ms);
   if(!wishView&&!tourView)controls.update();
   const activeCamera=wishView||tourView||camera;
   party.update(ms,activeCamera);
   back.visible=activeCamera.position.z>-5.1;left.visible=activeCamera.position.x>-6.3;right.visible=activeCamera.position.x<6.3;fireplace.visible=right.visible;flames.forEach((f,i)=>{if(f.userData.base)f.scale.y=f.userData.base*(.82+Math.sin(ms*.009+i*2)*.18);else f.scale.y=.11+Math.sin(ms*.008+i)*.015});fireLight.intensity=2+Math.sin(ms*.008)*.25;if(tourView&&!wishView){renderer.setViewport(0,0,innerWidth,innerHeight);renderer.clear();renderer.setViewport(0,innerHeight-tour.height,innerWidth,tour.height)}
   renderer.render(scene,activeCamera);renderer.setViewport(0,0,innerWidth,innerHeight);frame++}requestAnimationFrame(animate);
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();alert('图形上下文已中断，请刷新页面重新进入。')});
 return {tour,deck,postLetter:postFlight.start,watchSky,toggleLamp,toggleBirthdayLights:birthdayWall.toggle,makeWish(sound){down=null;gifts.close();wish.open(sound,tour.active?tour.camera:null)},openGift:gifts.open,closeGift:gifts.close,enter(){controls.enabled=true},pause(v){controls.enabled=!v&&!tour.active},reset(){camera.position.set(6,4.8,10.7);controls.target.set(0,1.9,-.4);controls.update()},renderer,scene};
};




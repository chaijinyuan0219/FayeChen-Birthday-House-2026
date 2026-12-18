/* Blender网格与独立蜡烛动画。许愿倒数结束后吹灭，无需麦克风或外部服务。 */
window.buildSwanCake=function(T,scene){
 const data=window.HOUSE_SWAN_CAKE,root=new T.Group();root.name='birthday-display';root.position.fromArray(data.position);root.rotation.y=data.rotation;scene.add(root);
 const effectScale=data.effectScale||1; const materials={};for(const [key,[color,metalness,roughness]] of Object.entries(data.materials))materials[key]=new T.MeshStandardMaterial({color:new T.Color(...color),metalness,roughness,vertexColors:key==='sky'});
 for(const [key,parts] of Object.entries(data.meshes)){const group=new T.Group();group.name=key;if(key==='swan-cake')group.userData.action='cake';root.add(group);for(const p of parts){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.positions,3));if(p.material==='sky')geo.setAttribute('color',new T.Float32BufferAttribute(p.colors,3));geo.setIndex(p.indices);geo.computeVertexNormals();const mesh=new T.Mesh(geo,materials[p.material]);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}}
 const fire=new T.Group();fire.name='birthday-candle-flames';fire.userData.action='cake';root.add(fire);const flames=[],smoke=[];
 for(const [x,y,z] of data.candles){const f=new T.Mesh(new T.SphereGeometry(1,12,10),new T.MeshBasicMaterial({color:'#ffc760'}));f.position.set(x,y+.068*effectScale,z);f.scale.set(.025*effectScale,.068*effectScale,.025*effectScale);fire.add(f);flames.push(f);const core=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:'#fff3c8'}));core.scale.set(.6,.65,.6);f.add(core);
 const puff=new T.Mesh(new T.SphereGeometry(.025*effectScale,10,8),new T.MeshBasicMaterial({color:'#d8cfc0',transparent:true,opacity:0,depthWrite:false}));puff.userData.origin=[x,y+.025*effectScale,z];puff.visible=false;root.add(puff);smoke.push(puff);}
 const light=new T.PointLight('#ffb456',.65,3);light.name='birthday-candle-light';light.position.fromArray(data.candles[1]);light.position.y+=.05*effectScale;root.add(light);
 let lit=true,amount=1,smokeTime=10,last=null;
 function toggle(){lit=!lit;if(!lit)smokeTime=0;else smokeTime=10;return lit;}
 function update(ms){const dt=last===null?0:Math.min(.05,Math.max(0,(ms-last)/1000));last=ms;amount+=(Number(lit)-amount)*(1-Math.exp(-dt*12));fire.visible=amount>.015;light.intensity=.65*amount;light.visible=fire.visible;
 flames.forEach((f,i)=>{const flicker=1+.1*Math.sin(ms*.011+i*2);f.scale.set(.025*amount*effectScale,.068*amount*flicker*effectScale,.025*amount*effectScale);f.rotation.z=lit?.08*Math.sin(ms*.008+i):-.4*(1-amount);});
 smokeTime+=dt;smoke.forEach((p,i)=>{p.visible=!lit&&smokeTime<1.6;p.material.opacity=p.visible?.25*(1-smokeTime/1.6):0;p.position.fromArray(p.userData.origin);p.position.y+=smokeTime*.23*effectScale;p.position.x+=Math.sin(smokeTime*4+i)*smokeTime*.035*effectScale;p.scale.setScalar(1+smokeTime*2.5);});}
 return {toggle,update,root,isLit:()=>lit};
};


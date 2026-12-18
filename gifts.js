/* Blender 实体网格：盒身和带蝴蝶结的盒盖分别导出，复用几何降低开销。 */
window.buildGifts=function(T,scene,renderer){
 const data=HOUSE_GIFT_MODELS,materials={};
 for(const [key,[rgb,metalness,roughness]] of Object.entries(data.materials))materials[key]=new T.MeshStandardMaterial({color:new T.Color(...rgb),metalness,roughness,side:T.DoubleSide});
 const templates=data.templates.map(t=>Object.fromEntries(Object.entries(t.parts).map(([part,meshes])=>[part,meshes.map(m=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(m.positions,3));g.setIndex(m.indices);g.computeVertexNormals();return {geometry:g,material:materials[m.material]};})])));
 const boxes=data.instances.map(d=>{
  const root=new T.Group();root.name='gift-'+d.id;root.userData.action='gift:'+d.id;root.position.fromArray(d.position);root.rotation.y=d.rotation;root.scale.setScalar(d.scale);scene.add(root);
  const groups={};for(const [part,meshes] of Object.entries(templates[d.design])){const group=new T.Group();group.name=part;root.add(group);groups[part]=group;for(const m of meshes){const mesh=new T.Mesh(m.geometry,m.material);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}}
  const c=document.createElement('canvas');c.width=256;c.height=320;const ctx=c.getContext('2d');ctx.fillStyle='#efe2c8';ctx.fillRect(0,0,256,320);ctx.strokeStyle='#a67a43';ctx.lineWidth=5;ctx.strokeRect(12,12,232,296);ctx.textAlign='center';ctx.fillStyle='#71372c';ctx.font='22px serif';ctx.fillText('FOR YOU',128,80);ctx.font='72px serif';ctx.fillText(String(d.id).padStart(2,'0'),128,180);ctx.font='20px serif';ctx.fillText('一份心意',128,248);
  const texture=new T.CanvasTexture(c);texture.encoding=T.sRGBEncoding;const card=new T.Mesh(new T.PlaneGeometry(.22,.28),new T.MeshStandardMaterial({map:texture,side:T.DoubleSide,roughness:.8}));card.name='gift-card';root.add(card);card.visible=false;
  return {id:d.id,root,lid:groups.lid,card,height:data.templates[d.design].height,t:0,target:0,announced:false};
 });
 let last=null;
 function open(id){const b=boxes.find(b=>b.id===id);if(!b)return false;boxes.forEach(x=>{x.target=x===b?1:0;x.announced=false});return true;}
 function close(){boxes.forEach(b=>{b.target=0;b.announced=false});}
 function update(ms){const dt=last===null?0:Math.min(.05,(ms-last)/1000);last=ms;let moving=false;
  for(const b of boxes){if(b.t!==b.target){b.t=Math.max(0,Math.min(1,b.t+(b.target?1:-1)*dt/0.8));moving=true;}
   const ease=b.t*b.t*(3-2*b.t);b.lid.position.y=ease*.48;b.lid.position.z=-ease*.16;b.lid.rotation.x=-ease*.18;b.card.visible=b.t>.2;b.card.position.set(0,b.height*.5+ease*.43,.04);b.card.scale.setScalar(Math.max(.01,ease));b.card.rotation.y=Math.sin(ms*.001)*.08;
   if(b.t===1&&b.target&&!b.announced){b.announced=true;window.dispatchEvent(new CustomEvent('giftrevealed',{detail:b.id}));}
  }if(moving)renderer.shadowMap.needsUpdate=true;
 }
 return {open,close,update,boxes};
};

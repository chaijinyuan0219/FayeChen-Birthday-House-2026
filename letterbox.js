/* Blender建模信箱，坐标为打字机旁左墙，点击使用既有本地信匣。 */
window.buildLetterbox=function(T,wall){
 const data=window.HOUSE_LETTERBOX,group=new T.Group();group.name='vintage-letterbox';
 group.position.set(-4.65,2.2,.27);group.scale.setScalar(.9);group.userData.action='mailbox';wall.add(group);
 const batches=new Map();
 for(const part of data.parts){if(!batches.has(part.material))batches.set(part.material,{positions:[],normals:[]});const b=batches.get(part.material);for(const v of part.positions)b.positions.push(v);for(const n of part.normals)b.normals.push(n)}
 for(const [name,b] of batches){const def=data.materials[name];const material=new T.MeshStandardMaterial({color:new T.Color(...def.color),metalness:def.metalness,roughness:def.roughness});const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(b.positions,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(b.normals,3));geometry.computeBoundingSphere();const mesh=new T.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)}
 return group;
};

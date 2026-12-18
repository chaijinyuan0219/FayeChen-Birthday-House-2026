/* Blender导出的静态网格；在原交互组内替换模型，保留拾取、音频及灯光逻辑。 */
window.applyRefinedFurniture = function (T, targets, materials) {
 const data=window.HOUSE_REFINED_MODELS;if(!data)return;
 // 参考图专用材质：酒红木漆、旧铜和镍银，色值与Blender线性颜色一致。
 const finishes={mahogany:[[.105,.012,.009],0,.24],burgundy:[[.055,.003,.008],0,.19],antiqueGold:[[.31,.26,.12],.82,.3],antiqueSilver:[[.32,.28,.21],.85,.24],dialBlack:[[.006,.007,.008],.05,.65],ivory:[[.74,.65,.43],0,.52]};
 for(const [key,[color,metalness,roughness]] of Object.entries(finishes)) {
  materials[key]=new T.MeshStandardMaterial({color:new T.Color(...color),metalness,roughness});
 }
 for(const [name,target] of Object.entries(targets)) {
  if(!data[name]||!target)continue;
  while(target.children.length)target.remove(target.children[0]);
  for(const part of data[name]) {
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(part.positions,3));geo.setIndex(part.indices);geo.computeVertexNormals();geo.computeBoundingSphere();
   const mesh=new T.Mesh(geo,materials[part.material]||materials.wood);mesh.castShadow=true;mesh.receiveShadow=true;target.add(mesh);
  }
 }
};

/* 画框几何由 Blender 导出；原图内嵌以支持 file:// 离线打开。 */
window.buildPosterWall=function(T,parent){
 const wall=new T.Group();wall.name='poster-wall';wall.position.z=.28;parent.add(wall);
 const materials={frameWood:new T.MeshStandardMaterial({color:new T.Color(.065,.022,.01),roughness:.38}),frameBrass:new T.MeshStandardMaterial({color:new T.Color(.43,.26,.09),metalness:.75,roughness:.38}),matboard:new T.MeshStandardMaterial({color:new T.Color(.79,.72,.59),roughness:.7})};
 const loader=new T.TextureLoader();
 (window.HOUSE_GALLERY||[]).forEach((item,i)=>{const tex=loader.load(item.src,undefined,undefined,()=>window.dispatchEvent(new CustomEvent('asseterror',{detail:item.title})));tex.encoding=T.sRGBEncoding;tex.anisotropy=4;materials['poster'+i]=new T.MeshBasicMaterial({map:tex,toneMapped:false});});
 const buckets={};
 for(const part of window.HOUSE_GALLERY_MESH||[]){const b=buckets[part.material]??={positions:[],uv:[],indices:[]};const offset=b.positions.length/3;for(const v of part.positions)b.positions.push(v);for(const v of part.uv)b.uv.push(v);for(const v of part.indices)b.indices.push(offset+v);}
 for(const [key,p] of Object.entries(buckets)){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));geo.setIndex(p.indices);geo.computeVertexNormals();const mesh=new T.Mesh(geo,materials[key]);mesh.name=key;mesh.castShadow=!key.startsWith('poster');mesh.receiveShadow=true;wall.add(mesh);}
 wall.userData.posterCount=(window.HOUSE_GALLERY||[]).length;return wall;
};

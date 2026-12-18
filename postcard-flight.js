// 相机和信封使用 Blender 信箱的局部坐标。信口中心 y=.89，正面 z=.16。
window.createPostFlight=function(T,box,scene,renderer){
  let active=null;
  function start(image){
    if(active)return active.promise;
    const texture=new T.Texture(image);texture.encoding=T.sRGBEncoding;texture.needsUpdate=true;
    const geo=new T.PlaneGeometry(.49,.31);
    // 取图六的四角作为贴图坐标，保留信封纸纹和原邮票。
    const uv=geo.attributes.uv;
    [[181,201],[1338,118],[162,922],[1380,872]].forEach(([x,y],i)=>uv.setXY(i,x/1536,1-y/1024));
    const material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false});
    const letter=new T.Mesh(geo,material);box.add(letter);
    const camera=new T.PerspectiveCamera(41,innerWidth/innerHeight,.018,75);
    const visible=box.parent.visible;
    box.parent.visible=true;box.updateWorldMatrix(true,false);
    let resolve;
    const promise=new Promise(done=>resolve=done);
    active={camera,letter,texture,visible,resolve,promise,start:null,
      duration:matchMedia('(prefers-reduced-motion: reduce)').matches?500:3150};
    return promise;
  }
  function render(ms){
    if(!active)return false;
    const a=active,{camera,letter}=a;
    a.start??=ms;
    const t=(ms-a.start)/a.duration;
    const ease=(from,to)=>{
      const x=Math.max(0,Math.min(1,(t-from)/(to-from)));
      return x*x*(3-2*x);
    };
    const focus=ease(0,.55),rise=ease(.09,.54),tilt=ease(.46,.7),feed=ease(.69,.94);
    const world=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(box.matrixWorld);
    camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
    const distance=Math.max(2.6,1.84/camera.aspect);
    camera.position.copy(world(.44*(1-focus),1.18+focus*.34,distance+1.34*(1-focus)));
    camera.lookAt(world(0,.69+focus*.1,.16));
    letter.position.set(.084+.15*(1-rise),.29+.6*rise,1.41-.61*rise-.93*feed);
    letter.rotation.set(-Math.PI*.5*tilt,0,(1-tilt)*(-.13+.21*rise));
    letter.visible=feed<.995;
    renderer.render(scene,camera);
    if(t>=1){
      box.remove(letter);box.parent.visible=a.visible;
      letter.material.dispose();letter.geometry.dispose();a.texture.dispose();
      active=null;a.resolve();
    }
    return true;
  }
  return {start,render};
};

// 许愿特写共用小屋渲染器，保留环视相机和原来的缩放。
window.createCakeWish=function(T,cake,main,controls){
  const burst=createWishBurst(T,cake.root);
  const view=main.clone(), start=new T.Vector3(), aim=new T.Vector3(), target=new T.Vector3();
  let dialog,heading,button,count,playSound;
  let phase='idle',elapsed=0,progress=0,previous=null,reduced=false;
  const ease=x=>x*x*(3-2*x);
  function enterPhase(next){
    phase=next;
    elapsed=0;
    dialog.dataset.phase=next;
    count.textContent=next==='counting'?'3':'';
    count.hidden=next!=='counting';
    button.hidden=next!=='ready'&&next!=='done';
    button.textContent=next==='done'?'再许一个愿望':'吹蜡烛';
    heading.hidden=next==='moving'||next==='leaving';
    if(next==='done')heading.textContent='显化主理人助你新的一年，\n美好的心愿显化成真';
    if(next==='wish')heading.textContent='给陈婧霏和你自己许一个新年愿望吧！';
    if(next==='out'){
      if(cake.isLit())cake.toggle();
      dialog.dataset.burst=burst.start(main.aspect,reduced);
      playSound('blow');
    }
    if(next==='leaving'||next==='wish'){
      burst.stop();
      delete dialog.dataset.burst;
    }
  }
  function leave(){
    if(phase!=='idle'&&phase!=='leaving')enterPhase('leaving');
  }
  function bind(){
    dialog=document.querySelector('#cake-wish');
    heading=document.querySelector('#wish-title');
    button=document.querySelector('#wish-blow');
    count=document.querySelector('#wish-count');
    document.querySelector('#wish-exit').onclick=leave;
    dialog.oncancel=e=>{e.preventDefault();leave()};
    button.onclick=()=>{
      if(phase==='ready')enterPhase('counting');
      else if(phase==='done'){
        if(!cake.isLit())cake.toggle();
        enterPhase('wish');
      }
    };
  }
  function open(sound,fromView){
    if(phase!=='idle')return;
    if(!dialog)bind();
    playSound=sound;
    reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    cake.root.updateWorldMatrix(true,false);
    cake.root.worldToLocal(start.copy((fromView||main).position));
    if(fromView)fromView.getWorldDirection(aim).multiplyScalar(5).add(fromView.position);else aim.copy(controls.target);
    progress=0;previous=null;
    controls.enabled=false;
    if(!cake.isLit())cake.toggle();
    document.querySelector('#hint').textContent='';
    document.body.classList.add('making-wish');
    enterPhase('moving');
    dialog.showModal();
  }
  function frame(ms){
    if(phase==='idle')return null;
    // 切换标签页时暂停，确保回来后仍能看完每个数字。
    const dt=previous===null||document.hidden?0:Math.min(150,Math.max(0,ms-previous));
    previous=ms;
    elapsed+=dt;
    if(phase==='moving'){
      progress=reduced?1:Math.min(1,progress+dt/1450);
      if(progress===1)enterPhase('wish');
    }else if(phase==='wish'&&elapsed>=850){
      enterPhase('ready');
    }else if(phase==='counting'){
      if(elapsed>=3000)enterPhase('out');
      else{
        const digit=String(3-Math.floor(elapsed/1000));
        if(count.textContent!==digit)count.textContent=digit;
      }
    }else if(phase==='out'&&elapsed>=1500){
      enterPhase('done');
    }else if(phase==='leaving'){
      progress=reduced?0:Math.max(0,progress-dt/950);
      if(progress===0){
        phase='idle';
        document.body.classList.remove('making-wish');
        dialog.close();controls.enabled=true;
        return null;
      }
    }

    if(phase==='out'||phase==='done')burst.update(dt);

    // 沿蛋糕周围的弧线靠近，最终对准局部 +Z 的装饰面，避免直线穿过蛋糕。
    const t=ease(progress),angle=Math.atan2(start.x,start.z)*(1-t);
    const distance=Math.max(3.38,1.90/main.aspect);
    const radius=T.MathUtils.lerp(Math.hypot(start.x,start.z),distance,t);
    const y=T.MathUtils.lerp(start.y,2.19+distance*.155,t)+Math.sin(Math.PI*t)*.68;
    view.position.set(Math.sin(angle)*radius,y,Math.cos(angle)*radius).applyMatrix4(cake.root.matrixWorld);
    target.set(0,2.19,0).applyMatrix4(cake.root.matrixWorld);
    target.lerp(aim,1-ease(Math.min(1,progress*1.6)));
    view.aspect=main.aspect;view.fov=T.MathUtils.lerp(main.fov,46,t);
    view.updateProjectionMatrix();view.lookAt(target);
    return view;
  }
  return {open,frame};
};

/* 入屋导览共用场景中的真实物件，独立相机不改变自由探索视角。 */
window.createRoomTour=function(T,scene,camera,controls){
 const steps=[
 ['messages','复古打字机','把散场时没说完的话，写成今天的生日祝福。挑一张明信片，贴上珍藏的照片，留下你与红霞影剧院的回忆。'],
 ['mailbox','红色信箱','将明信片装进信封，轻轻投入信箱。让那晚的心动与今天的祝福留在小屋，等你随时回来重读。'],
 ['tapes','复古磁带机','六盘磁带，六种心情。挑一首在小屋里播放，让熟悉的歌声陪你慢坐，共度这个生日夜晚。'],
 ['records','黑胶留声机','有些前奏一响，就回到红霞影剧院的那一晚。挑一张黑胶，前往网易云重听，让喜欢的旋律陪伴新的一岁。'],
 ['films','私人放映室','今晚，为她留一场放映。选一卷 MV、短片或访谈，前往 B 站重温那些让我们心动的光影。'],
 ['podcasts','复古电话','歌声之外，也想听她慢慢说话。拿起听筒，选一段播客，走近舞台之外的她。'],
 ['itinerary','演出影像画册','把相见装订成册。翻开一座城市的演出照片，重温那晚的红霞，也期待新一岁的下一次相逢。'],
 ['annual-itinerary','年度行程地图','我们从不同的城市出发，在歌声里相遇。点开地图，寻找下一次赴约的方向，愿新一岁的沿途皆有好风景。'],
 ['fireworks','生日烟花','推开雪夜的窗，选一束烟花，把生日祝福写进星空。愿她新的一岁尽兴歌唱，自由去爱。'],
 ['birthday-lights','生日灯串','轻触开关，让彩灯照亮墙上的生日祝福。愿舞台上的她光芒尽兴，生活里的她温暖常伴。'],
 ['lamp','蒂凡尼花灯','轻触花灯，选一种喜欢的明暗。热烈散场后，在这里听歌、读信，也祝她新的一岁有忙碌，有安闲。'],
 ['gifts','生日礼物','十九只礼物盒，藏着十九份心意。挑一份亲手打开，愿今天的惊喜，也成为新一岁里的日常。'],
 ['cake','许愿与吹蜡烛','在天鹅蛋糕前，为陈婧霏，也为自己许一个愿。新的一年，愿我们带着好消息再次相见。']
 ];
 const panel=document.createElement('section');panel.id='room-tour';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-labelledby','tour-title');
 panel.innerHTML='<div class="tour-top"><span id="tour-count"></span><button id="tour-skip">跳过导览 ×</button></div><div aria-live="polite" aria-atomic="true"><h2 id="tour-title"></h2><p id="tour-text"></p></div><div class="tour-bottom"><button id="tour-prev">← 上一步</button><button id="tour-pause">暂停自动介绍</button><button id="tour-next">下一步 →</button></div><div class="tour-track"><i></i></div>';
 document.body.append(panel);const q=s=>panel.querySelector(s),view=camera.clone();
 let active=false,index=0,paused=false,last=0,elapsed=0,start=0,fromPos,fromQuat,toPos,toQuat,focusBefore;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function frameDestination(){
  scene.updateMatrixWorld(true);let object;scene.traverse(o=>{if(!object&&(o.userData.action===steps[index][0]||(steps[index][0]==='gifts'&&o.userData.action?.startsWith('gift:'))))object=o});
  let bounds=object?new T.Box3().setFromObject(object):new T.Box3(new T.Vector3(-1,1,-1),new T.Vector3(1,3,1));
  const action=steps[index][0];
  // These compositions include the complete subject, rather than the first clickable mesh.
  const compositions={
   itinerary:{min:[2.7,1.6,-5.35],max:[6.45,5.35,-4.65],direction:[-.22,.02,1]},
   cake:{min:[4.5,1.35,.15],max:[4.6,4.65,4.85],direction:[-1,.015,0]},
   'birthday-lights':{min:[-6.55,1.55,-2.35],max:[-6.4,5.65,5.45],direction:[1,0,0]}
  };
  const composition=compositions[action];
  if(composition)bounds=new T.Box3(new T.Vector3(...composition.min),new T.Vector3(...composition.max));
  if(action==='gifts'){
   bounds=new T.Box3();
   scene.traverse(o=>{if(o.userData.action?.startsWith('gift:'))bounds.union(new T.Box3().setFromObject(o))});
  }
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  let direction=new T.Vector3(.18,.22,1);
  if(center.x<-6)direction.set(1,.07,.12);else if(center.x>6)direction.set(-1,.07,.12);
  if(composition)direction.fromArray(composition.direction);
  if(action==='gifts')direction.set(0,1,.42);
  direction.normalize();
  const usableHeight=Math.max(150,innerHeight-panel.getBoundingClientRect().height-32);
  view.aspect=innerWidth/usableHeight;view.updateProjectionMatrix();
  const diameter=Math.max(size.x,size.y,size.z,.7);let distance=Math.max(1.8,diameter*.72/Math.tan(view.fov*Math.PI/360)/Math.min(1,view.aspect));
  if(composition||action==='gifts'){
   const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),direction).normalize(),up=new T.Vector3().crossVectors(direction,right).normalize();
   const tan=Math.tan(view.fov*Math.PI/360);distance=0;
   for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
    const delta=new T.Vector3(x,y,z).sub(center),depth=delta.dot(direction);
    distance=Math.max(distance,depth+1.08*Math.max(Math.abs(delta.dot(right))/(tan*view.aspect),Math.abs(delta.dot(up))/tan));
   }
  }
  toPos=center.clone().addScaledVector(direction,distance);const dest=view.clone();dest.position.copy(toPos);dest.lookAt(center);toQuat=dest.quaternion.clone();
  fromPos=view.position.clone();fromQuat=view.quaternion.clone();start=performance.now();
 }
 function show(i){index=i;elapsed=0;q('#tour-count').textContent='小屋导览 · '+String(i+1).padStart(2,'0')+' / '+steps.length;q('#tour-title').textContent=steps[i][1];q('#tour-text').textContent=steps[i][2];q('#tour-prev').disabled=i===0;q('#tour-next').textContent=i===steps.length-1?'开始自由探索 ✓':'下一步 →';frameDestination()}
 function end(){if(!active)return;active=false;panel.hidden=true;controls.enabled=true;document.body.classList.remove('tour-active');document.querySelector('#room-ui').inert=false;document.querySelector('header').inert=false;focusBefore?.focus()}
 function next(){if(index===steps.length-1)end();else show(index+1)}
 function setPaused(value){paused=value;last=performance.now();q('#tour-pause').textContent=paused?'继续自动介绍':'暂停自动介绍'}
 function pause(){setPaused(!paused)}
 function interact(){if(active){setPaused(true);elapsed=0;q('.tour-track i').style.width='0%'}}
 q('#tour-skip').onclick=end;q('#tour-next').onclick=next;q('#tour-prev').onclick=()=>show(Math.max(0,index-1));q('#tour-pause').onclick=pause;
 document.addEventListener('keydown',e=>{if(!active||document.querySelector('dialog[open]')||document.body.classList.contains('post-flight'))return;if(e.key==='Escape'){e.preventDefault();end()}else if(e.key==='ArrowRight'){e.preventDefault();next()}else if(e.key==='ArrowLeft'){e.preventDefault();show(Math.max(0,index-1))}});
 document.addEventListener('visibilitychange',()=>{last=performance.now()});
 addEventListener('resize',()=>{if(active)frameDestination()});
 return {get active(){return active},get camera(){return view},interact,start(){if(active)return;focusBefore=document.activeElement;active=true;paused=reduced.matches;elapsed=0;last=performance.now();view.position.copy(camera.position);view.quaternion.copy(camera.quaternion);controls.enabled=false;panel.hidden=false;document.body.classList.add('tour-active');document.querySelector('#room-ui').inert=true;document.querySelector('header').inert=true;q('#tour-pause').textContent=paused?'继续自动介绍':'暂停自动介绍';show(0);q('#tour-next').focus()},end,frame(ms){if(!active)return null;controls.enabled=false;const blocked=!!document.querySelector('dialog[open]');const dt=Math.max(0,ms-last);last=ms;const t=reduced.matches?1:Math.min(1,Math.max(0,(ms-start)/1400)),k=t*t*(3-2*t);view.position.lerpVectors(fromPos,toPos,k);view.quaternion.slerpQuaternions(fromQuat,toQuat,k);if(!paused&&!blocked&&!document.hidden&&t===1)elapsed+=dt;q('.tour-track i').style.width=(elapsed/8500*100)+'%';if(elapsed>=8500)next();return active?view:null},get height(){return Math.max(150,innerHeight-panel.getBoundingClientRect().height-32)}};
};


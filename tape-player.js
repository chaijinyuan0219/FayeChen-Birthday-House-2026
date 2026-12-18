window.createTapePlayer=function({audio,open,body,make,deck}){
  const tracks=HOUSE_TAPES;
  const local=new Map();
  const mini=document.querySelector('#now-playing');
  let index=0, started=false, error='', panel, activeUrl='', loading=false;
  const time=t=>Number.isFinite(t)?Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'):'0:00';
  function button(text,label,action){
    const b=make('button',text);
    b.type='button';
    b.setAttribute('aria-label',label);
    b.onclick=action;
    return b;
  }
  // 会话内直接使用本地文件。浏览器允许时，记住每盘磁带对应的文件。
  const database=new Promise(resolve=>{
    const request=indexedDB.open('jingfei-cassettes',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('tapes');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=request.onblocked=()=>resolve(null);
  }).catch(()=>null);
  async function store(i,value){
    const db=await database;
    if(!db)return false;
    return new Promise(resolve=>{
      const tx=db.transaction('tapes','readwrite');
      const tapes=tx.objectStore('tapes');
      if(value)tapes.put(value,tracks[i].title);
      else tapes.delete(tracks[i].title);
      tx.oncomplete=()=>resolve(true);
      tx.onabort=()=>resolve(false);
    }).catch(()=>false);
  }
  const changed=new Set();
  database.then(db=>{
    if(!db)return;
    const tapes=db.transaction('tapes').objectStore('tapes');
    tracks.forEach(({title},i)=>{
      const request=tapes.get(title);
      request.onsuccess=()=>{
        if(request.result&&!changed.has(i)&&!(started&&index===i)){
          local.set(i,request.result);
          refresh();
        }
      };
    });
  }).catch(()=>{});

  const miniTitle=button('','打开磁带机',show);
  miniTitle.className='tape-mini-title';
  const step=delta=>select((index+delta+tracks.length)%tracks.length);
  const miniToggle=button('播放','播放',toggle);
  mini.replaceChildren(miniTitle,button('◀','上一首',()=>step(-1)),miniToggle,button('▶','下一首',()=>step(1)));

  function progress(){
    if(!panel?.root.isConnected)return;
    const total=audio.duration;
    panel.seek.disabled=!Number.isFinite(total)||!total;
    panel.seek.value=panel.seek.disabled?0:Math.round(audio.currentTime/total*1000);
    panel.elapsed.textContent=time(audio.currentTime);
    panel.total.textContent=time(total);
    panel.seek.setAttribute('aria-valuetext',time(audio.currentTime)+' / '+time(total));
  }
  function refresh(){
    const track=tracks[index],playing=!audio.paused&&!audio.ended&&!error;
    const action=playing?'暂停':error?'重试':audio.currentTime&&!audio.ended?'继续':'播放';
    const preview=!local.has(index)&&!track.src;
    deck.sync(index,playing);
    mini.hidden=!started;
    miniTitle.textContent=(error?'播放失败 · ':preview?'试听 · ':'♫ ')+track.title;
    miniToggle.textContent=action;
    miniToggle.setAttribute('aria-label',action);
    if(!panel?.root.isConnected)return;
    panel.root.classList.toggle('rolling',playing&&!loading);
    panel.buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===index));
      b.querySelector('small').textContent=local.has(i)?'本地':tracks[i].src?'原曲':'试听';
    });
    panel.title.textContent=track.title;
    panel.toggle.textContent=action;
    panel.toggle.setAttribute('aria-label',action);
    panel.note.textContent=error||(audio.muted?'小屋已静音':loading?'正在载入…':(preview?'Apple Music 试听':local.has(index)?'本地音频':'小屋音频')+' · '+(playing?'播放中':audio.ended?'播放结束':started?'已暂停':'点选磁带播放'));
    panel.remove.hidden=!local.has(index);
    panel.importer.textContent=local.has(index)?'更换本地音频':'为这盘磁带导入音频';
    progress();
  }
  function play(){
    error='';
    loading=true;
    const expected=audio.src;
    audio.play().catch(e=>{
      if(audio.src!==expected||e.name==='AbortError')return;
      loading=false;
      error=e.name==='NotAllowedError'?'请点击播放继续收听':local.has(index)?'文件无法播放，请更换音频':'音频未能载入，请重试或导入本地音频';
      refresh();
    });
    refresh();
  }
  function select(i){
    audio.pause();
    if(activeUrl)URL.revokeObjectURL(activeUrl);
    index=i;
    started=true;
    activeUrl=local.has(i)?URL.createObjectURL(local.get(i)):'';
    audio.src=activeUrl||tracks[i].src||tracks[i].preview;
    play();
  }
  function toggle(){
    if(!started||error)return select(index);
    if(audio.paused)play();
    else audio.pause();
  }
  audio.addEventListener('timeupdate',progress);
  audio.addEventListener('waiting',()=>{loading=!audio.paused;refresh()});
  audio.addEventListener('error',()=>{
    loading=false;
    error=local.has(index)?'文件无法播放，请更换音频':'音频未能载入，请重试或导入本地音频';
    refresh();
  });
  for(const type of ['playing','pause','ended','loadedmetadata','volumechange']){
    audio.addEventListener(type,()=>{
      if(type==='playing'||audio.paused)loading=false;
      refresh();
    });
  }

  function show(){
    open('陈婧霏 · 磁带机','THE CASSETTE COLLECTION');
    const root=make('div',undefined,'tape-player');
    const shelf=make('div',undefined,'tape-shelf');
    const buttons=tracks.map(({title,color},i)=>{
      const b=button('',title,()=>select(i));
      b.style.setProperty('--stripe',color);
      const shell=make('span',undefined,'tape-shell');
      shell.setAttribute('aria-hidden','true');
      const paper=make('span',undefined,'tape-paper');
      paper.append(make('b','A'+(i+1)),make('span','JINGFEI CHEN'),make('small'));
      const windowEl=make('span',undefined,'tape-window');
      windowEl.append(make('i'),make('i'));
      shell.append(paper,windowEl);
      b.append(shell,make('span',title,'tape-name'));
      shelf.append(b);
      return b;
    });
    const transport=make('div',undefined,'tape-transport');
    const title=make('strong'),note=make('span');
    note.setAttribute('role','status');
    const status=make('div',undefined,'tape-status');
    status.append(title,note);
    const seek=make('input'),elapsed=make('span'),total=make('span');
    seek.type='range';seek.min=0;seek.max=1000;
    seek.setAttribute('aria-label','播放进度');
    seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*seek.value/1000};
    const timeline=make('div',undefined,'tape-timeline');
    timeline.append(elapsed,seek,total);
    const controls=make('div',undefined,'tape-keys');
    const main=button('播放','播放',toggle);
    controls.append(button('上一首','上一首',()=>step(-1)),main,button('下一首','下一首',()=>step(1)));
    transport.append(status,timeline,controls);
    const files=make('div',undefined,'tape-files'),input=make('input');
    input.type='file';input.accept='audio/*,.mp3,.m4a,.flac,.wav,.ogg';input.hidden=true;
    const hint=make('div');
    hint.setAttribute('role','status');
    async function assign(file){
      const i=index;
      changed.add(i);
      if(file)local.set(i,file);
      else local.delete(i);
      select(i);
      const saved=await store(i,file);
      if(!saved)hint.textContent='当前浏览器无法保存更改，仅本次打开有效。';
    }
    const importer=button('','导入当前歌曲的本地音频',()=>input.click());
    input.onchange=()=>{
      const file=input.files[0];
      if(file)assign(file);
      input.value='';
    };
    const remove=button('恢复默认音源','恢复默认音源',()=>assign(null));
    files.append(input,importer,remove,hint);
    root.append(shelf,transport,files);
    body.append(root);
    panel={root,buttons,title,note,seek,elapsed,total,toggle:main,importer,remove};
    refresh();
  }
  return {show};
};

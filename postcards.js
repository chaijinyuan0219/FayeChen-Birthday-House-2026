window.createPostOffice=function(room,legacy,sound){
  'use strict';
  const dialog=document.querySelector('#post'), $=q=>dialog.querySelector(q);
  const paper=$('#post-paper'), text=$('#post-text'), author=$('#post-author'), flip=$('.post-flip');
  const titles=['最后一夜','我和春天有个约会','红霞剧场','墨绿的夜'];
  const key='chenjingfei.postcards.v1';
  let art,loading,photo=null,cover=0,day='',draft=false,valid=false,busy=false;
  let page='',revision=0,turn=0,photoToken=0,outputToken=0,sealTimer,archiveView=false;
  const note=s=>$('#post-note').textContent=s;
  function pageTo(next,title){
    revision++;
    page=dialog.dataset.page=next;
    dialog.querySelectorAll('[data-post]').forEach(el=>el.hidden=el.dataset.post!==next);
    $('#post-title').textContent=title;
    dialog.scrollTop=0;note('');
  }
  function loadImage(src){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);img.onerror=()=>reject(Error('图片无法读取'));
      img.src=src;
    });
  }
  function loadArt(){
    if(loading)return loading;
    loading=new Promise((resolve,reject)=>{
      if(window.POSTCARD_ART){resolve();return}
      const tag=document.createElement('script');tag.src='assets/postcard-art.js';
      tag.onload=resolve;tag.onerror=reject;document.head.append(tag);
    }).then(()=>Promise.all(window.POSTCARD_ART.map(loadImage))).then(images=>{
      art=images;
      $('#post-stamp').src=art[5].src;
      titles.forEach((title,id)=>{
        const button=document.createElement('button'), label=document.createElement('span');
        art[id].alt='';label.textContent=title;
        button.append(art[id],label);button.onclick=()=>editor(id,true);
        $('.post-grid').append(button);
      });
    }).catch(e=>{loading=null;throw e});
    return loading;
  }
  // 新明信片按条写入 IndexedDB，旧的文字信件独立保留。
  function store(record){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open(key,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('letters',{keyPath:'id'});
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{
        const db=req.result;
        try{
          const tx=db.transaction('letters',record?'readwrite':'readonly'), list=tx.objectStore('letters');
          const op=record?list.add(record):list.getAll();
          tx.oncomplete=()=>resolve(op.result);
          tx.onabort=()=>reject(tx.error);
        }catch(e){reject(e)}
        finally{db.close()}
      };
    });
  }
  async function persist(record){
    try{await store(record)}
    catch{localStorage.setItem(key+'.'+record.id,JSON.stringify(record))}
  }
  async function inbox(done=false){
    pageTo('inbox',done?'明信片已投入信箱':'小屋信箱');
    const rev=revision,list=$('.post-history');
    list.replaceChildren();note('正在打开信箱…');
    let records=[],failed=false;
    try{records=await store()}catch{failed=true}
    try{
      for(let i=0;i<localStorage.length;i++){
        const id=localStorage.key(i);
        if(id?.startsWith(key+'.'))records.push(JSON.parse(localStorage.getItem(id)));
      }
    }catch{failed=true}
    if(revision!==rev)return;
    note(failed?'部分本地存储不可用，可能有信件未显示。':'');
    if(!records.length){
      const empty=document.createElement('p');empty.textContent='这里会收好你投递的明信片。';list.append(empty);
    }
    for(const item of records.sort((a,b)=>b.id-a.id)){
      const btn=document.createElement('button'),caption=document.createElement('span'),
        date=document.createElement('small'),img=document.createElement('img');
      btn.className='post-entry';img.src=art[item.cover].src;img.alt=titles[item.cover];
      date.textContent=item.day+'  ·  '+(item.author||'未署名');
      caption.append(date,document.createTextNode(item.text));btn.append(img,caption);
      btn.onclick=async()=>{
        const id=revision;
        try{
          const back=await loadImage(item.back);
          if(revision===id)saveView(item.cover,back,true);
        }catch{note('这张明信片暂时无法读取。')}
      };
      list.append(btn);
    }
  }
  function redraw(){
    valid=PostcardPaper.paint(paper,art[4],photo,text.value,author.value.trim(),day);
    $('#post-ink').textContent=text.value?(valid?'':'文字过长，请精简'):'点这里写下祝福';
    $('#post-stick').textContent=photo?'':'＋ 贴一张照片';
    $('#post-remove').hidden=!photo;$('#post-upload').textContent=photo?'更换照片':'＋ 上传照片';
    $('#post-count').textContent=text.value.length+' / 240';
    text.setAttribute('aria-invalid',String(!valid));
    note(!valid?'文字或换行超过可写区域，请删减几行。':'');
  }
  function showBack(value=true){
    flip.classList.toggle('writing',value);
    $('#post-turn').textContent=value?'看正面':'看背面';
    $('.post-back').inert=!value;
  }
  function editor(id,animate){
    cover=id;draft=true;
    if(!day){
      const today=new Date();
      day=[today.getFullYear(),today.getMonth()+1,today.getDate()].map(n=>String(n).padStart(2,'0')).join(' . ');
    }
    pageTo('edit','写给陈婧霏');
    $('.post-front').src=art[cover].src;
    redraw();
    flip.style.transition='none';showBack(!animate);
    void flip.offsetWidth;
    flip.style.transition='';
    if(animate){
      const rev=revision;
      const start=()=>{if(revision===rev)turn=requestAnimationFrame(()=>{if(revision===rev)showBack()})};
      $('.post-front').decode().then(start,start);
    }
  }
  $('#post-change').onclick=()=>pageTo('covers','挑一张明信片');
  $('#post-turn').onclick=()=>{cancelAnimationFrame(turn);showBack(!flip.classList.contains('writing'))};
  $('#post-ink').onclick=()=>text.focus();$('#post-sign').onclick=()=>author.focus();
  for(const field of [text,author]){
    field.onfocus=()=>showBack();
    field.oninput=redraw;
  }
  $('#post-stick').onclick=$('#post-upload').onclick=()=>$('#post-file').click();
  function reading(value){
    for(const id of ['#post-pack','#post-export','#post-change'])$(id).disabled=value;
  }
  $('#post-remove').onclick=()=>{photoToken++;reading(false);photo=null;showBack();redraw()};
  $('#post-file').onchange=async event=>{
    const file=event.target.files[0];event.target.value='';
    if(!file)return;
    const token=++photoToken, url=URL.createObjectURL(file);
    reading(true);note('正在贴照片…');
    try{
      const img=await loadImage(url);
      if(token!==photoToken)return;
      const scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));
      const mini=document.createElement('canvas');
      mini.width=Math.max(1,Math.round(img.naturalWidth*scale));mini.height=Math.max(1,Math.round(img.naturalHeight*scale));
      mini.getContext('2d').drawImage(img,0,0,mini.width,mini.height);
      photo=mini;showBack();redraw();
    }catch{if(token===photoToken)note('无法读取照片，请换一张 JPG、PNG 或浏览器支持的图片。')}
    finally{URL.revokeObjectURL(url);if(token===photoToken)reading(false)}
  };
  function check(){
    if(!valid||!text.value.trim()){
      note(valid?'请先写下想说的话。':'请精简文字或减少换行。');text.focus();return false;
    }
    return true;
  }
  function saveView(id,back,archived){
    archiveView=archived;
    pageTo('save',archived?'重读明信片':'保存明信片');
    $('#post-return').textContent=archived?'返回信箱':'返回编辑';
    $('#post-after-save').hidden=archived;
    const img=$('#post-output'),link=$('#post-download'),share=$('#post-share');
    const choices=dialog.querySelectorAll('[data-side]');
    function choose(side){
      const token=++outputToken;
      choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.side===side)));
      link.removeAttribute('href');share.hidden=true;img.removeAttribute('src');note('正在生成图片…');
      const out=PostcardPaper.exportCanvas(art[id],back,side);
      out.toBlob(blob=>{
        if(token!==outputToken||page!=='save')return;
        if(!blob){note('生成失败，请返回后再试。');return}
        note('');
        const old=link.dataset.url, url=URL.createObjectURL(blob);
        link.dataset.url=link.href=img.src=url;
        if(old)URL.revokeObjectURL(old);
        link.download='陈婧霏明信片-'+titles[id]+'-'+({both:'正反面',front:'封面',back:'手写面'})[side]+'.png';
        if(!navigator.share||!navigator.canShare||!window.File)return;
        const file=new File([blob],link.download,{type:'image/png'});
        if(navigator.canShare({files:[file]})){
          share.hidden=false;
          share.onclick=async()=>{
            try{await navigator.share({files:[file]})}
            catch(e){if(e.name!=='AbortError'&&token===outputToken)note('请长按图片保存，或点击下载图片。')}
          };
        }
      },'image/png');
    }
    choices.forEach(b=>b.onclick=()=>choose(b.dataset.side));
    choose(archived?'back':'both');
  }
  $('#post-export').onclick=()=>{if(check())saveView(cover,paper,false)};
  $('#post-return').onclick=()=>archiveView?inbox():editor(cover,false);

  $('#post-after-save').onclick=$('#post-pack').onclick=()=>{
    if(!check())return;
    $('#post-insert').src=paper.toDataURL('image/jpeg',.96);
    pageTo('pack','装入信封');
    const send=$('#post-send');send.disabled=true;
    clearTimeout(sealTimer);
    sealTimer=setTimeout(()=>{send.disabled=false},matchMedia('(prefers-reduced-motion: reduce)').matches?10:3100);
  };
  $('#post-unpack').onclick=()=>editor(cover,false);
  $('#post-send').onclick=async()=>{
    if(busy||page!=='pack')return;
    busy=true;$('#post-send').disabled=$('#post-unpack').disabled=true;
    const record={id:Date.now(),day,cover,author:author.value.trim(),text:text.value,back:$('#post-insert').src};
    try{
      await persist(record);
    }catch{
      note('本地信箱写入失败。请检查存储空间和隐私设置，或取出明信片先保存图片。');
      busy=false;$('#post-send').disabled=$('#post-unpack').disabled=false;return;
    }
    pageTo('flight','投递明信片');
    document.body.classList.add('post-flight');
    note('正在投向小屋的红色信箱…');
    try{await room.postLetter(art[5])}
    finally{
      document.body.classList.remove('post-flight');
      text.value=author.value=day='';draft=false;photo=null;
      $('#post-insert').removeAttribute('src');
      $('#post-send').disabled=$('#post-unpack').disabled=false;
      busy=false;sound('click');inbox(true);
    }
  };
  $('#post-new').onclick=()=>draft?editor(cover,false):pageTo('covers','挑一张明信片');
  $('#post-inbox').onclick=()=>inbox();
  $('#post-legacy').onclick=()=>{dialog.addEventListener('close',legacy,{once:true});dialog.close()};
  $('#post-close').onclick=()=>{if(!busy)dialog.close()};
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  dialog.addEventListener('close',()=>{
    revision++;photoToken++;outputToken++;reading(false);page='';
    clearTimeout(sealTimer);cancelAnimationFrame(turn);
    const link=$('#post-download');
    if(link.dataset.url){URL.revokeObjectURL(link.dataset.url);delete link.dataset.url}
    $('#post-output').removeAttribute('src');
    room.pause(false);
  });
  return async function show(mailbox){
    if(dialog.open)return;
    room.pause(true);pageTo('loading','小屋邮局');note('正在准备明信片…');
    dialog.showModal();
    const rev=revision;
    try{await loadArt()}
    catch{if(revision===rev)note('明信片素材未能加载，请确认 assets/postcard-art.js 文件完整。');return}
    if(!dialog.open||revision!==rev)return;
    if(mailbox)inbox();else $('#post-new').click();
  };
};

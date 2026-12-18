/* 首页来信：独立于小屋玩法，文案来自作者提供的文字部分.md。 */
(() => {
 'use strict';
 const entries=HOUSE_WELCOME,gate=document.querySelector('#gate .invitation');
 const nav=document.createElement('nav');nav.className='entrance-links';nav.setAttribute('aria-label','关于这间小屋');
 const dialog=document.createElement('dialog');dialog.id='welcome-letter';dialog.setAttribute('aria-labelledby','welcome-title');
 dialog.innerHTML='<button type="button" class="welcome-close" aria-label="关上邀请函">×</button><div class="welcome-stage"><div class="envelope-back" aria-hidden="true"></div><div class="envelope-flap" aria-hidden="true"></div><article class="welcome-paper"><div class="welcome-scroll" tabindex="0"><div class="welcome-eyebrow"></div><h2 id="welcome-title"></h2><div class="welcome-copy"></div><div class="welcome-end" aria-hidden="true">— ♡ —</div></div></article><div class="envelope-front" aria-hidden="true"></div><button type="button" class="envelope-seal" aria-label="打开邀请函"><span aria-hidden="true">❦</span></button><span class="envelope-caption">A LETTER FOR YOU</span></div>';
 document.body.append(dialog);gate.append(nav);
 const q=s=>dialog.querySelector(s),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let state='closed',kind='invitation',opener=null,openingTimer,closingTimer;
 function unfold(){
  if(state!=='sealed')return;
  clearTimeout(openingTimer);state='open';dialog.dataset.state='open';q('.welcome-paper').inert=false;
  q('.envelope-seal').setAttribute('aria-label','关上邀请函');
 }
 function close(){
  if(state==='closed'||state==='closing')return;
  clearTimeout(openingTimer);state='closing';dialog.dataset.state='closing';q('.welcome-paper').inert=true;
  closingTimer=setTimeout(()=>{dialog.close();state='closed';opener?.focus({preventScroll:true})},reduced.matches?0:kind==='invitation'?1100:220);
 }
 function open(key,button){
  if(dialog.open)return;
  clearTimeout(closingTimer);kind=key;opener=button||nav.querySelector('button');
  const entry=entries[key];dialog.dataset.kind=key;dialog.dataset.state='sealed';state='sealed';
  q('.welcome-eyebrow').textContent=entry.eyebrow;q('#welcome-title').textContent=entry.title;
  q('.welcome-close').setAttribute('aria-label',key==='invitation'?'关上邀请函':'关闭'+entry.title);
  const copy=q('.welcome-copy');copy.replaceChildren();
  entry.paragraphs.forEach(text=>{const p=document.createElement('p');p.textContent=text;copy.append(p)});
  q('.welcome-paper').inert=true;q('.envelope-seal').setAttribute('aria-label','打开邀请函');
  dialog.showModal();q('.welcome-scroll').scrollTop=0;q('.welcome-close').focus({preventScroll:true});
  if(key==='invitation')openingTimer=setTimeout(unfold,reduced.matches?0:450);else unfold();
 }
 for(const [key,label] of [['invitation','邀请函'],['statement','作者声明'],['thanks','致谢']]){
  const b=document.createElement('button');b.type='button';b.dataset.welcome=key;b.setAttribute('aria-haspopup','dialog');
  const text=document.createElement('span');text.textContent=label;const arrow=document.createElement('span');arrow.textContent='↗';arrow.setAttribute('aria-hidden','true');b.append(text,arrow);b.onclick=()=>open(key,b);nav.append(b);
 }
 q('.welcome-close').onclick=close;
 q('.envelope-seal').onclick=()=>state==='sealed'?unfold():close();
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 dialog.addEventListener('close',()=>{clearTimeout(openingTimer);clearTimeout(closingTimer);state='closed'});
 // 展示首页时立即送达来信，三维场景可在背后继续加载。
 open('invitation');
})();

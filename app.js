/* UI 与本地留言。旧版文字留言沿用 localStorage，不存储行程、密码或媒体。 */
(() => {
'use strict';
const $=s=>document.querySelector(s),config=HOUSE_CONFIG,modal=$('#modal'),body=$('#modal-body');
let room,entered=false,muted=false,toastTimer,audioContext,letterDraft='';
const music=new Audio();music.controls=true;music.preload='none';let video=null,itinerary=config.itinerary,focusBefore=null;
const KEY='chenjingfei.birthday.messages.v1';
function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3500)}
function sound(kind){if(muted)return;if(config.sounds[kind]){const a=new Audio(config.sounds[kind]);a.volume=.5;a.play().catch(()=>toast('音效暂时无法播放，请检查素材路径'));return}try{audioContext??=new (window.AudioContext||window.webkitAudioContext)();audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;osc.type=kind==='blow'?'triangle':'sine';osc.frequency.setValueAtTime(kind==='door'?330:kind==='blow'?140:740,t);osc.frequency.exponentialRampToValueAtTime(kind==='door'?660:100,t+.22);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.07,t+.02);gain.gain.exponentialRampToValueAtTime(.0001,t+.32);osc.connect(gain).connect(audioContext.destination);osc.start(t);osc.stop(t+.35)}catch{}}
function readLetters(){const raw=localStorage.getItem(KEY);if(raw===null)return [];let list=JSON.parse(raw);if(!Array.isArray(list)||list.some(x=>!x||typeof x.text!=='string'||typeof x.date!=='string'))throw Error('invalid');return list}
function make(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el}
let albumLibrary,pendingGift=null;
function open(title,kicker){modal.classList.remove('itinerary-modal');albumLibrary?.reset();focusBefore=document.activeElement;body.replaceChildren();$('#modal-title').textContent=title;$('#modal-kicker').textContent=kicker;if(!modal.open)modal.showModal();room.pause(true);$('#close').focus()}
function close(){if(video){video.pause();video.removeAttribute('src');video.load();video=null}modal.close()}
$('#close').onclick=close;modal.addEventListener('close',()=>{modal.classList.remove('itinerary-modal');body.querySelector('.itinerary-page')?.remove();room.pause(false);room.closeGift();if(pendingGift!==null){room.openGift(pendingGift);pendingGift=null}focusBefore?.focus()});modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
function messages(){open('把心里话，留在这里。','LETTERS TO JINGFEI');body.append(make('p','在打字机上写下祝福。留言仅保存在当前浏览器，不会上传。','intro'));const form=make('form'),label=make('label','写给陈婧霏');label.htmlFor='letter';const area=make('textarea');area.id='letter';area.maxLength=2000;area.required=true;area.placeholder='生日快乐！愿你…';area.value=letterDraft;const row=make('div',undefined,'submit-row'),count=make('span',`${area.value.length} / 2000`),submit=make('button','存入信匣');submit.type='submit';row.append(count,submit);area.oninput=()=>{letterDraft=area.value;count.textContent=`${area.value.length} / 2000`};form.append(label,area,row);body.append(form,make('h3','信匣里的来信'));const history=make('div');body.append(history);function render(){history.replaceChildren();try{const items=readLetters();if(!items.length)history.append(make('p','还没有来信。让你的祝福成为第一封。','intro'));items.slice().reverse().forEach(item=>{const el=make('article',undefined,'entry');el.append(make('time',new Date(item.date).toLocaleString('zh-CN')),make('div',item.text));history.append(el)})}catch{history.append(make('p','无法读取本地信匣。请检查浏览器存储权限或已有数据；原数据未被覆盖。','intro'))}}render();form.onsubmit=e=>{e.preventDefault();const text=area.value.trim();if(!text){toast('先写下一点心里话吧');return}try{const items=readLetters();items.push({text,date:new Date().toISOString()});localStorage.setItem(KEY,JSON.stringify(items));area.value='';letterDraft='';count.textContent='0 / 2000';sound('click');toast('这封祝福，已收进本地信匣。');render()}catch{toast('保存失败：浏览器存储不可用、已满或原数据异常。文字仍保留在输入框。')}}}
function collection(items,kind,onSelect){const list=make('div',undefined,'collection');items.forEach((item,i)=>{const btn=make('button'),icon=make('span',kind==='film'?'◉':'',kind==='film'?'film-icon':'disc'),text=make('span',item.title);text.append(make('small',item.subtitle));btn.append(icon,text);btn.onclick=()=>onSelect(i);list.append(btn)});body.append(list)}
function films(){
 open('选一卷胶片，让故事上映。','THE PRIVATE CINEMA');
 body.append(make('p',config.films.length+' 卷影像收藏。选择胶卷，在新标签页打开 B 站观看影片、聆听音乐。','intro'));
 const groups=[...new Set(config.films.map(f=>f.group))];
 groups.forEach(group=>{
  const section=make('section',undefined,'film-section');const items=config.films.filter(f=>f.group===group);
  section.append(make('h3',group+' · '+items.length+' 卷','film-section-title'));
  const shelf=make('div',undefined,'film-shelf');
  items.forEach(film=>{
   const link=make('a',undefined,'film-card');link.href=film.url;link.target='_blank';link.rel='noopener noreferrer';link.title=film.title;link.setAttribute('aria-label',film.title+(film.duration?'，时长'+film.duration:'')+'，在新标签页打开B站');link.onclick=()=>music.pause();
   const reel=make('span',undefined,'cinema-reel');reel.setAttribute('aria-hidden','true');for(let i=0;i<5;i++){const hole=make('i');hole.style.setProperty('--hole',String(i));reel.append(hole)}
   const label=make('span',undefined,'film-card-label');label.append(make('small','FILM '+String(film.number).padStart(2,'0'),'film-number'),make('strong',film.displayTitle),make('span',[film.date,film.duration,film.source].filter(Boolean).join(' · '),'film-metadata'),make('span','B站放映 ↗','film-open'));
   link.append(reel,label);shelf.append(link);
  });section.append(shelf);body.append(section);
 });
}
function records(){
 open('挑一张黑胶，听一段故事。','THE RECORD COLLECTION');
 body.append(make('p','选择黑胶，在新标签页打开对应的网易云专辑、单曲或歌单页面收听。','intro'));
 const shelf=make('div',undefined,'record-shelf');
 config.records.forEach((record,i)=>{
  const link=make('a',undefined,'record-card');link.href=record.url;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',record.title+'，在网易云收听，新标签页打开');
  const vinyl=make('span',undefined,'vinyl-disc');vinyl.style.setProperty('--record-hue',String([350,25,10,150,335,210,265,95,45,320,175][i%11]));
  const label=make('span',undefined,'vinyl-label');
  if(record.cover){const cover=make('img');cover.src=record.cover;cover.alt=record.title+'封面';cover.loading='lazy';cover.onerror=()=>{cover.hidden=true};label.append(cover)}
  label.append(make('small','JINGFEI CHEN'),make('strong',record.labelTitle||record.title),make('small',record.date?record.date.slice(0,4):'PLAYLIST'));vinyl.append(label);
  link.append(vinyl,make('strong',record.title,'record-name'),make('span',record.subtitle,'record-meta'),make('span','网易云收听 ↗','record-listen'));shelf.append(link);
 });body.append(shelf);
}
function schedule(){open('下一场，再相见。','LIVE · ON THE ROAD');body.append(make('p','近一年演出安排 · 以下内容可直接编辑。修改仅在本次打开期间保留；长期修改请更新 config.js。','intro'));const label=make('label','演出行程');label.htmlFor='itinerary';const area=make('textarea');area.id='itinerary';area.value=itinerary;area.oninput=()=>itinerary=area.value;body.append(label,area)}
albumLibrary = createAlbumLibrary({modal,body,open,make,sound,schedule});
function giftShelf(){open('拆开一份心意。','NINETEEN LITTLE SURPRISES');const shelf=make('div',undefined,'gift-shelf');HOUSE_GIFTS.forEach(g=>{const b=make('button',g.title);b.onclick=()=>{pendingGift=g.id;close();sound('click')};shelf.append(b)});body.append(shelf)}
addEventListener('giftrevealed',e=>{if(!entered)return;const g=HOUSE_GIFTS.find(g=>g.id===e.detail);if(!g)return;open(g.title,'A GIFT FOR YOU');const card=make('article',undefined,'gift-reveal');if(g.image){const img=make('img');img.src=g.image;img.alt=g.title;img.onerror=()=>{img.remove();card.prepend(make('p','礼物图片暂时无法显示。'))};card.append(img)}else card.append(make('div','✧','gift-emblem'));card.append(make('p',g.text));if(g.url&&/^(https?:\/\/|\.?\.?\/|assets\/)/i.test(g.url)){const link=make('a','查看这份礼物 ↗');link.href=g.url;link.target='_blank';link.rel='noopener noreferrer';card.append(link)}body.append(card)});
let openSky,postOffice,tapes;
function act(action){if(!entered)return;
 if(action==='tour'){room.tour.start();return}
 room.tour.interact();
 if(action==='tapes'){tapes.show();return}
 if(action==='fireworks'){
   openSky??=createFireworks(room);
   openSky();return;
 }
 if(action==='gifts'){giftShelf();return}if(action.startsWith('gift:')){room.openGift(Number(action.split(':')[1]));sound('click');return;}sound('click');if(action==='cake'){room.makeWish(sound);return}if(action==='birthday-lights'){const lit=room.toggleBirthdayLights();const button=document.querySelector('[data-action="birthday-lights"]');button.setAttribute('aria-pressed',String(lit));button.querySelector('span').textContent=lit?'生日灯串 · 开':'生日灯串 · 关';toast(lit?'生日灯串已点亮。':'生日灯串已关闭。');return}if(action==='annual-itinerary')showAnnualItinerary({open,modal,body,make});if(action==='messages'||action==='mailbox'){
   postOffice??=createPostOffice(room,messages,sound);
   postOffice(action==='mailbox');return;
 }if(action==='films')films();if(action==='records')records();if(action==='podcasts')showPhoneCalls({open,body,make,onListen:()=>{music.pause();if(video)video.pause()}});if(action==='itinerary')albumLibrary.catalog();if(action==='lamp')toast(room.toggleLamp()?'灯光亮起，欢迎回到温暖里。':'夜色渐深，留一盏心里的灯。');}
addEventListener('roomaction',e=>act(e.detail));document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>act(b.dataset.action));$('#reset').onclick=()=>room.reset();$('#sound').onclick=()=>{muted=!muted;music.muted=muted;if(video)video.muted=muted;$('#sound').textContent=muted?'声音 · 关':'声音 · 开'};
function normalizeSpell(value){return value.replace(/^you\b/i,'you').replace(/\.$/,'')}
$('#spell-form').onsubmit=async e=>{e.preventDefault();if(!room||entered)return;if(normalizeSpell($('#spell').value)!==normalizeSpell(config.spell)){$('#spell-feedback').textContent='咒语还不对，请检查单词和空格。开头 you 不区分大小写，末尾句号可省略。';$('#spell').setAttribute('aria-invalid','true');return}$('#spell').removeAttribute('aria-invalid');entered=true;$('#spell-form button').disabled=true;$('#spell').disabled=true;
 try{await unlockBirthdayDoor(sound)}catch(error){console.error(error);$('#gate').hidden=true}
 $('#room-ui').hidden=false;room.enter();$('#reset').focus();room.tour.start();
};
addEventListener('asseterror',e=>toast('图片素材无法载入，已使用默认纹理：'+e.detail));
setTimeout(()=>{try{if(!window.THREE)throw Error('Three.js 文件缺失');room=buildRoom(music);tapes=createTapePlayer({audio:music,open,body,make,deck:room.deck});$('#loading').hidden=true}catch(e){$('#loading').replaceChildren(make('p','小屋暂时无法点亮：'+e.message),make('p','请使用支持 WebGL 的桌面浏览器，并确认 vendor 文件夹完整。'));console.error(e)}},80);
})();


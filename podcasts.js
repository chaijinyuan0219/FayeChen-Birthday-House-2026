/* 电话来电记录：仅在用户选择后打开节目链接，不自动请求第三方播放器。 */
window.showPhoneCalls=function({open,body,make,onListen}){
 const episodes=window.HOUSE_PODCASTS||[];
 open('接起电话，听她慢慢说。','INCOMING CALLS · 陈婧，霏');
 const intro=make('div',undefined,'phone-intro');
 const bell=make('span','☎','phone-bell');bell.setAttribute('aria-hidden','true');
 intro.append(bell,make('p',`${episodes.length} 通声音来电 · Silence，Madness\n选择「接听」，在新标签页打开网易云音乐收听对应播客。`));body.append(intro);
 const list=make('div',undefined,'phone-calls');
 episodes.forEach(ep=>{
  const card=make('article',undefined,'phone-call');
  const link=make('a',undefined,'phone-answer');link.href=ep.url;link.target='_blank';link.rel='noopener noreferrer';
  link.setAttribute('aria-label',`接听 ${ep.title}，${ep.duration}，在新标签页打开网易云音乐`);
  link.onclick=()=>{onListen();};
  const cover=make('img');cover.src=ep.cover;cover.alt='';cover.loading='lazy';cover.width=88;cover.height=88;cover.onerror=()=>{cover.hidden=true};
  const info=make('span',undefined,'phone-call-info');
  info.append(make('small',ep.number+' · 陈婧霏来电','phone-call-number'),make('strong',ep.title),make('span',ep.date+' · '+ep.duration,'phone-call-meta'));
  link.append(cover,info,make('span','接听 ↗','phone-answer-label'));card.append(link);
  if(ep.description){const details=make('details',undefined,'phone-description');details.append(make('summary','本期内容'),make('p',ep.description));card.append(details)}
  list.append(card);
 });
 if(!episodes.length)list.append(make('p','还没有来电，稍后再来听听。'));
 body.append(list);
};

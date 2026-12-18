// 编辑器、存档和导出共用同一张 1536 × 1024 画布。
window.PostcardPaper=(()=>{
  const font=size=>size+'px KaiTi, "Kaiti SC", STKaiti, "Songti SC", SimSun, serif';
  const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
  function fitText(ctx,text){
    const units=segmenter?Array.from(segmenter.segment(text),s=>s.segment):Array.from(text);
    for(let size=43;size>=23;size-=2){
      ctx.font=font(size);
      const lines=[''],height=Math.round(size*1.36);
      for(const unit of units){
        const last=lines.length-1;
        if(unit==='\n')lines.push('');
        else if(ctx.measureText(lines[last]+unit).width>570)lines.push(unit);
        else lines[last]+=unit;
      }
      if(lines.length*height<=321)return {lines,height,size};
    }
    return null;
  }
  function paint(paper,back,photo,text,author,date){
    const ctx=paper.getContext('2d');
    ctx.drawImage(back,0,0,paper.width,paper.height);
    if(photo){
      const ratio=Math.min(514/photo.width,436/photo.height);
      const w=photo.width*ratio,h=photo.height*ratio;
      ctx.save();ctx.translate(410,445);ctx.rotate(-.055);
      ctx.fillStyle='#fffaf0';ctx.shadowColor='#43200561';ctx.shadowBlur=15;ctx.shadowOffsetY=7;
      ctx.fillRect(-w/2-16,-h/2-16,w+32,h+44);ctx.shadowColor='transparent';
      ctx.drawImage(photo,-w/2,-h/2,w,h);
      ctx.fillStyle='rgba(204,177,119,.56)';ctx.rotate(.025);
      ctx.fillRect(-78,-h/2-33,156,40);
      ctx.restore();
    }
    ctx.fillStyle='#4d2c23';ctx.textBaseline='top';
    const layout=fitText(ctx,text);
    if(layout){
      const {lines,height}=layout;
      lines.forEach((line,i)=>ctx.fillText(line,831,372+i*height,572));
    }
    ctx.font=font(36);ctx.fillStyle='#65241e';
    if(author)ctx.fillText(author,866,705,490);
    ctx.font='34px Georgia, serif';ctx.fillText(date,866,811,490);
    return !!layout;
  }
  function exportCanvas(front,back,side){
    const out=document.createElement('canvas');
    const both=side==='both';
    out.width=both?1536:side==='front'?1448:1536;
    out.height=both?2194:side==='front'?1086:1024;
    const ctx=out.getContext('2d');
    ctx.fillStyle='#efe1ca';ctx.fillRect(0,0,out.width,out.height);
    if(side!=='back')ctx.drawImage(front,0,0,out.width,both?1152:1086);
    if(side!=='front')ctx.drawImage(back,0,both?1170:0,1536,1024);
    return out;
  }
  return {paint,exportCanvas};
})();

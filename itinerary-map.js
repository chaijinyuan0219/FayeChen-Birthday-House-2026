/* 壁炉上方的中国地图画框。画面在本地 canvas 绘制，无需地图服务。 */
window.buildItineraryMap=function(T,parent){
 // 右墙书柜占据 z=-4.94 至 -2.46；画框整体移入壁炉上方的空白墙面。
 const root=new T.Group();root.name='annual-itinerary-map';root.userData.action='annual-itinerary';root.position.set(.4,4.12,.42);root.scale.setScalar(.76);parent.add(root);
 const wood=new T.MeshStandardMaterial({color:'#402619',roughness:.55});const gold=new T.MeshStandardMaterial({color:'#ba9256',metalness:.65,roughness:.35});
 function box(w,h,d,x,y,z,mat){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;root.add(m);return m;}
 box(2.94,2.25,.10,0,0,0,wood);
 for(const sign of [-1,1]){box(.085,2.32,.13,sign*1.47,0,.015,wood);box(3.02,.085,.13,0,sign*1.125,.015,wood);box(.018,2.12,.018,sign*1.405,0,.076,gold);box(2.83,.018,.018,0,sign*1.06,.076,gold);}
 const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=900;const c=canvas.getContext('2d');
 const bg=c.createLinearGradient(0,0,1200,900);bg.addColorStop(0,'#efdfba');bg.addColorStop(1,'#cbb283');c.fillStyle=bg;c.fillRect(0,0,1200,900);
 c.strokeStyle='#98754455';c.lineWidth=2;c.strokeRect(26,26,1148,848);
 c.fillStyle='#62432c';c.textAlign='center';c.font='34px Georgia';c.fillText('CHEN JINGFEI · ON THE ROAD',600,84);c.font='23px Georgia';c.fillText('2025.12 — 2027.01',600,125);
 // 根据全部轮廓（包括离岛）的实际边界等比例缩放，四周保留安全留白。
 // 标题位于地图绘图区之外，底部保留留白。
 const points=HOUSE_CHINA_RINGS.flat(),longitudeScale=15.6/16.6;
 const xs=points.map(p=>p[0]*longitudeScale),ys=points.map(p=>p[1]);
 const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const area={x:190,y:210,width:820,height:500};
 const scale=Math.min(area.width/(maxX-minX),area.height/(maxY-minY));
 const offsetX=area.x+(area.width-(maxX-minX)*scale)/2;
 const offsetY=area.y+(area.height-(maxY-minY)*scale)/2;
 const project=([lon,lat])=>[offsetX+(lon*longitudeScale-minX)*scale,offsetY+(maxY-lat)*scale];
 // Mainland, Hainan and Taiwan outline; decorative overview, without administrative subdivisions.
 for(const ring of HOUSE_CHINA_RINGS){c.beginPath();ring.forEach((p,i)=>{const [x,y]=project(p);if(i)c.lineTo(x,y);else c.moveTo(x,y)});c.closePath();c.fillStyle='#73714a';c.fill();c.strokeStyle='#49472e';c.lineWidth=2.2;c.stroke();}
 c.save();c.translate(155,265);c.strokeStyle='#987544';c.lineWidth=2;c.beginPath();c.moveTo(-28,0);c.lineTo(28,0);c.moveTo(0,-28);c.lineTo(0,28);c.stroke();c.font='20px Georgia';c.fillStyle='#62432c';c.fillText('N',0,-38);c.restore();
 const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
 const face=new T.Mesh(new T.PlaneGeometry(2.8,2.1),new T.MeshBasicMaterial({map:tex,toneMapped:false}));face.name='china-map-print';face.position.z=.088;root.add(face);return root;
};
window.showAnnualItinerary=function({open,modal,body,make}){
 open('相见的足迹 · 年度行程地图','2025.12 — 2027.01');modal.classList.add('itinerary-modal');
 const frame=make('iframe');frame.className='itinerary-page';frame.title='陈婧霏 2025–2027 行程地图：城市点击、分类筛选与行程联动';
 frame.setAttribute('sandbox','allow-scripts');frame.srcdoc=window.HOUSE_ITINERARY_HTML;body.append(frame);
};

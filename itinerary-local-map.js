/* 本地矢量地图适配层：保留来稿中的 TMap 调用与城市交互，不需要密钥或代理。 */
(()=>{
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs={}){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;}
class LatLng{constructor(lat,lng){this.lat=lat;this.lng=lng;}}
class LatLngBounds{constructor(){this.points=[];}extend(p){this.points.push(p);}}
class MarkerStyle{constructor(options){Object.assign(this,options);}}
class LocalMap{
 constructor(id){
  this.host=document.getElementById(id);this.host.style.cssText='position:relative;overflow:hidden;background:#eee7d6;touch-action:none';this.layers=[];this.zoom=5;this.center=new LatLng(35.5,104.5);
  this.svg=svg('svg',{width:'100%',height:'100%',preserveAspectRatio:'xMidYMid meet','aria-label':'中国行程地图，可拖动和缩放'});this.svg.style.display='block';this.host.append(this.svg);
  const bg=svg('rect',{x:-1000,y:-1000,width:2000,height:2000,fill:'#ede6d7'});this.svg.append(bg);
  for(const ring of window.HOUSE_CHINA_RINGS){const points=ring.map(([x,y])=>`${x},${-y*1.15}`).join(' ');this.svg.append(svg('polygon',{points,fill:'#d4d4b3',stroke:'#989c76','stroke-width':'.13'}));}
  this.pins=document.createElement('div');this.pins.style.cssText='position:absolute;inset:0;pointer-events:none';this.host.append(this.pins);
  const controls=document.createElement('div');controls.style.cssText='position:absolute;right:14px;bottom:65px;display:grid;gap:5px;z-index:11';
  for(const [text,delta] of [['＋',1],['−',-1]]){const b=document.createElement('button');b.textContent=text;b.setAttribute('aria-label',delta>0?'放大地图':'缩小地图');b.style.cssText='width:34px;height:34px;border:1px solid #c5b69d;border-radius:6px;background:white;cursor:pointer;font-size:20px';b.onclick=()=>this.setZoom(this.zoom+delta);controls.append(b);}this.host.append(controls);
  this.host.addEventListener('wheel',e=>{e.preventDefault();this.setZoom(this.zoom+(e.deltaY<0?.35:-.35));},{passive:false});
  let drag=null;this.svg.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,center:this.center};this.svg.setPointerCapture(e.pointerId)});
  this.svg.addEventListener('pointermove',e=>{if(!drag)return;const factor=this.pixelsPerUnit();this.center=new LatLng(drag.center.lat+(e.clientY-drag.y)/factor/1.15,drag.center.lng-(e.clientX-drag.x)/factor);this.draw();});
  const end=()=>drag=null;this.svg.addEventListener('pointerup',end);this.svg.addEventListener('pointercancel',end);this.svg.addEventListener('lostpointercapture',end);
  this.resize=new ResizeObserver(()=>this.draw());this.resize.observe(this.host);this.draw();
 }
 dimensions(){const w=70/2**(this.zoom-5);return {w,h:w*48/70};}
 pixelsPerUnit(){const {w,h}=this.dimensions();return Math.min(this.host.clientWidth/w,this.host.clientHeight/h)||1;}
 draw(){const {w,h}=this.dimensions();this.view={x:this.center.lng-w/2,y:-this.center.lat*1.15-h/2,w,h};this.svg.setAttribute('viewBox',`${this.view.x} ${this.view.y} ${w} ${h}`);for(const layer of this.layers)layer.draw();}
 setZoom(z){this.zoom=Math.max(4,Math.min(9,z));this.draw();}
 setCenter(p){this.center=p;this.draw();}panTo(p){this.setCenter(p);}
 fitBounds(bounds){if(!bounds.points.length)return;const xs=bounds.points.map(p=>p.lng),ys=bounds.points.map(p=>p.lat);const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);this.center=new LatLng((minY+maxY)/2,(minX+maxX)/2);const span=Math.max((maxX-minX)*1.5,(maxY-minY)*1.15*70/48*1.5,10);this.zoom=Math.max(4,Math.min(8,5+Math.log2(70/span)));this.draw();}
}
class MultiMarker{
 constructor({map,styles,geometries}){this.map=map;this.styles=styles;this.geometries=geometries;this.handlers={};this.nodes=[];map.layers.push(this);this.rebuild();}
 on(name,fn){this.handlers[name]=fn;}
 setStyles(styles){this.styles=styles;}setGeometries(g){this.geometries=g;this.rebuild();}
 rebuild(){for(const n of this.nodes)n.remove();this.nodes=[];for(const g of this.geometries){const b=document.createElement('button');b.title=g.id+'：查看行程';b.setAttribute('aria-label',b.title);b.style.cssText='position:absolute;padding:0;border:0;background:transparent;width:76px;height:34px;cursor:pointer;pointer-events:auto;transform:translate(-50%,-100%);filter:drop-shadow(0 2px 2px #49382444)';const img=document.createElement('img');img.src=this.styles[g.styleId].src;img.alt=g.id;img.width=76;img.height=34;b.append(img);b.onclick=()=>this.handlers.click?.({geometry:g});this.map.pins.append(b);this.nodes.push(b);}this.draw();}
 draw(){const m=this.map;if(!m.view)return;const r=m.pixelsPerUnit(),left=(m.host.clientWidth-m.view.w*r)/2,top=(m.host.clientHeight-m.view.h*r)/2;this.geometries.forEach((g,i)=>{const x=left+(g.position.lng-m.view.x)*r,y=top+(-g.position.lat*1.15-m.view.y)*r;this.nodes[i].style.left=x+'px';this.nodes[i].style.top=y+'px';this.nodes[i].hidden=x<0||x>m.host.clientWidth||y<0||y>m.host.clientHeight;});}
}
window.TMap={Map:LocalMap,LatLng,LatLngBounds,MarkerStyle,MultiMarker};
})();

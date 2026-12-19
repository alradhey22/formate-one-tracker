(()=>{
 const el=id=>document.getElementById(id),panel=el('future'),old=el('figure'),cv=el('portrait'),ctx=cv.getContext('2d'),img=new Image();
 const xs=[34,400,774,1150,36,400,778,1155],frames=[],colors={rest:'#448888',ready:'#5478cb',late:'#b85765',praise:'#009e92',win:'#aea630'};
 let index=0,zoom=false,timer,drag,mode=localStorage.getItem('portrait10')!=='classic',failed=false;
 function frame(i){
  if(frames[i])return frames[i];
  const tile=document.createElement('canvas');tile.width=360;tile.height=454;
  const g=tile.getContext('2d');g.drawImage(img,xs[i],i<4?0:498,360,454,0,0,360,454);
  const pixels=g.getImageData(0,0,360,454),d=pixels.data;
  // The cool studio background is brighter and less saturated than hair, skin and knit.
  for(let n=0;n<d.length;n+=4){
    const v=Math.min(d[n],d[n+1],d[n+2]),warm=d[n]-d[n+2];
    if(warm<1 && d[n+2]-d[n]<45)d[n+3]=255*Math.max(0,Math.min(1,(180-v)/42));
  }
  g.putImageData(pixels,0,0);return frames[i]=tile;
 }
 function show(n){
  index=(n+8)%8;el('angle10').value=index*45+'°';
  if(!img.naturalWidth)return;
  ctx.clearRect(0,0,360,454);
  if(zoom)ctx.drawImage(frame(index),46,12,268,338,0,0,360,454);
  else ctx.drawImage(frame(index),0,0);
 }
 function stop(){clearInterval(timer);timer=null;el('spin10').textContent='Spin 360°'}
 function step(n){stop();show(index+n)}
 function switchTo(on){
  stop();mode=on&&!failed;panel.classList.toggle('cartoon',mode);
  el('switch10').textContent=mode?'Use 3D':'Use cartoon';
  el('switch10').disabled=failed;
  if(failed)el('switch10').textContent='Cartoon offline';
  show(0)
 }
 el('switch10').onclick=()=>{switchTo(!mode);localStorage.setItem('portrait10',mode?'cartoon':'classic')};
 el('prev10').onclick=()=>step(-1);el('next10').onclick=()=>step(1);
 el('zoom10').onclick=()=>{zoom=!zoom;el('zoom10').textContent=zoom?'Reset':'Zoom';show(index)};
 el('spin10').onclick=()=>{
  if(timer)return stop();
  let count=0;el('spin10').textContent='Stop';
  timer=setInterval(()=>{show(index+1);if(++count===8)stop()},440);
 };
 cv.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}};
 cv.onpointerdown=e=>{stop();cv.setPointerCapture(e.pointerId);drag=e.clientX};
 cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId)&&Math.abs(e.clientX-drag)>30){step(Math.sign(e.clientX-drag));drag=e.clientX}};
 panel.addEventListener('close',()=>{stop();show(0)});
 new MutationObserver(records=>{
  const p=old.dataset.pose;
  cv.parentElement.style.setProperty('--aura',colors[p]||colors.ready);
  if(mode&&records.some(r=>r.oldValue!==p)&&['win','praise'].includes(p)){
   step(-index);
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches)cv.animate([{transform:'translateY(0)'},{transform:'translateY(-7px)'},{transform:'translateY(0)'}],{duration:450});
  }
 }).observe(old,{attributes:true,attributeFilter:['data-pose'],attributeOldValue:true});
 img.onload=()=>show(index);img.onerror=()=>{failed=true;switchTo(false)};
 switchTo(mode);img.src='portrait.webp';
})();

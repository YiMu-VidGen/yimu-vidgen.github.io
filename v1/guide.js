'use strict';
// The reading guide is part of the Overview chapter. Its section links can
// also be opened directly, without mounting the film or the demo player.
const reportReader=(()=>{
 const one=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
 const toc=all('.railList a'), parts=toc.map(a=>one(a.hash));
 const menu=one('#guideSelect'),rail=one('.railPhone'),bar=one('#bar');
 const viewer=one('#figureViewer'),img=one('#fullFigure'),pan=one('.panFig');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const chinese=()=>document.documentElement.lang==='zh';
 const indexOf=hash=>toc.findIndex(a=>a.hash===hash);
 const has=hash=>indexOf(hash)>=0;
 const offset=()=>bar.offsetHeight+rail.offsetHeight+Math.min(innerHeight*.045,48);
 let active=-1;
 function update(){
  if(document.documentElement.dataset.page!=='overview')return;
  const bottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3;
  const baseline=offset()+12;
  let i=parts.length-1;
  if(!bottom)while(i>0&&parts[i].getBoundingClientRect().top>baseline)i--;
  if(i===active)return;
  active=i;menu.value=parts[i].id;
  toc.forEach((a,j)=>{if(j===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 }
 function go(hash,push=true){
  const part=parts[indexOf(hash)];
  if(!part)return false;
  if(push&&hash!==location.hash)history.pushState(null,'',hash);
  part.focus({preventScroll:true});
  window.scrollTo({top:part.getBoundingClientRect().top+scrollY-offset(),behavior:push&&!reduced.matches?'smooth':'instant'});
  update();
  return true
 }
 menu.addEventListener('change',()=>go('#'+menu.value));
 // Match the reader's position across languages even when paragraphs reflow.
 function bookmark(){
  if(document.documentElement.dataset.page!=='overview'||scrollY<one('.overviewCover').offsetHeight-40)return null;
  const y=offset(),blocks=all('.guidePart > :not([hidden]), .guideEnd');
  const block=blocks.find(n=>n.getBoundingClientRect().bottom>=y);
  if(!block)return null;
  const rect=block.getBoundingClientRect();
  return {block,fraction:(y-rect.top)/Math.max(1,rect.height)}
 }
 function localize(mark){
  for(const node of all('.paperFig img')){
   if(!node.dataset.altEn)node.dataset.altEn=node.alt;
   node.alt=chinese()?node.dataset.altZh:node.dataset.altEn
  }
  menu.value=parts[Math.max(active,0)].id;
  if(mark){
   const rect=mark.block.getBoundingClientRect();
   window.scrollTo({top:scrollY+rect.top+mark.fraction*rect.height-offset(),behavior:'instant'})
  }
  update()
 }
 function choices(group,prefix){
  const set=all(group+' button');
  for(const b of set)b.addEventListener('click',()=>{
   for(const other of set){
    other.setAttribute('aria-pressed',String(other===b));
    one(prefix+other.dataset.key).hidden=other!==b
   }
  })
 }
 choices('#caseChoice','#scene-');
 choices('#metricChoice','#metrics-');
 const stages=all('.stagePick button'), diagram=one('.methodRead');
 function focusStage(key){
  diagram.dataset.focus=key;
  for(const b of stages)b.setAttribute('aria-pressed',String(b.dataset.focus===key))
 }
 for(const b of stages)b.addEventListener('click',()=>{
  const key=diagram.dataset.focus===b.dataset.focus?'':b.dataset.focus;
  focusStage(key);
  const pic=diagram.querySelector('.plate').getBoundingClientRect();
  if(key&&pic.top<offset()-8)window.scrollTo({top:scrollY+pic.top-offset(),behavior:reduced.matches?'instant':'smooth'})
 });

 // Transcribe the five windows in Figure 5. At the comma only the part
 // of an adjacent group that belongs to the current clause is visible.
 const phrases=all('#phraseChoices button'),notes=all('#phraseNote > span');
 const context=[['','light turns'],['When the','green,'],['When the light turns','can cross'],['we','the street.'],['we can cross','']];
 const windowIDs=['W₁','W₂','W₃','W₄','W₅'];
 for(const [i,b] of phrases.entries())b.addEventListener('click',()=>{
  for(const x of phrases)x.setAttribute('aria-pressed',String(x===b));
  notes.forEach((note,j)=>{note.hidden=i!==j});
  one('.windowIndex').textContent=windowIDs[i];
  one('#preceding').textContent=context[i][0]||'—';
  one('#spoken').textContent=b.textContent;
  one('#ahead').textContent=context[i][1]||'—'
 });

 // Keep the full paper figure available at phone widths. Native scrolling
 // provides touch panning, with mouse drag for a zoomed desktop view.
 const fit=one('#fitFigure'),figPages={1:1,3:4,4:5,5:6,7:8,8:9,12:11,13:11,14:12,16:15};
 let zoomed=false,drag=null,wasDragged=false;
 function zoom(on,x,y){
  const prev=img.getBoundingClientRect();
  const px=x===undefined ? .5 : Math.min(1,Math.max(0,(x-prev.left)/prev.width));
  const py=y===undefined ? .5 : Math.min(1,Math.max(0,(y-prev.top)/prev.height));
  zoomed=on;pan.classList.toggle('magnified',on);
  img.style.width=on?Math.max(img.naturalWidth*.8,pan.clientWidth*1.65)+'px':'';
  fit.setAttribute('aria-pressed',String(on));
  fit.querySelector('span').textContent=on?(chinese()?'适应窗口':'Fit'):(chinese()?'放大':'Zoom in');
  pan.scrollLeft=on?img.clientWidth*px-pan.clientWidth/2:0;
  pan.scrollTop=on?img.clientHeight*py-pan.clientHeight/2:0
 }
 function openFigure(fig){
  const src=fig.querySelector('img'),no=fig.querySelector('.plate').dataset.figure;
  one('#figureTitle').textContent=(chinese()?'图 ':'Figure ')+no;
  one('#figureDescription').textContent=no==='4'?src.alt:fig.querySelector('figcaption span:nth-child(2)').textContent;
  one('#sourceFigure').href='https://arxiv.org/pdf/2612.45409#page='+figPages[no];
  img.alt=src.alt;img.src=src.currentSrc||src.src;
  one('#take').pause();viewer.showModal();zoom(false)
 }
 for(const fig of all('.paperFig')){
  fig.querySelector('.plate').addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();openFigure(fig)
  });
  fig.querySelector('.figOpen').onclick=()=>openFigure(fig)
 }
 fit.onclick=()=>zoom(!zoomed);
 one('#closeFigure').onclick=()=>viewer.close();
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
 viewer.addEventListener('keydown',e=>{
  if(['+','=','-','0'].includes(e.key)&&!e.ctrlKey&&!e.metaKey){
   e.preventDefault();zoom(e.key==='+'||e.key==='=')
  }
 });
 viewer.addEventListener('close',()=>{drag=null;wasDragged=false;img.removeAttribute('src')});
 pan.addEventListener('pointerdown',e=>{
  wasDragged=false;
  if(!zoomed||e.pointerType!=='mouse'||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,l:pan.scrollLeft,t:pan.scrollTop}
 });
 pan.addEventListener('pointermove',e=>{
  if(!drag)return;
  const x=drag.x-e.clientX,y=drag.y-e.clientY;
  if(Math.hypot(x,y)>4&&!wasDragged){
   wasDragged=true;pan.setPointerCapture(e.pointerId);pan.classList.add('dragging')
  }
  if(wasDragged){pan.scrollLeft=drag.l+x;pan.scrollTop=drag.t+y}
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture','pointerleave'])pan.addEventListener(event,()=>{
  drag=null;pan.classList.remove('dragging')
 });
 img.onclick=e=>{if(!wasDragged)zoom(!zoomed,e.clientX,e.clientY)};
 return {viewer,has,go,localize,update,bookmark}
})();

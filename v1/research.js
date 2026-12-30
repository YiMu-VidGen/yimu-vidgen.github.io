'use strict';
// Project, credits and paper walkthrough. Reuse the site's player and locale.
(() => {
 const curated = ['bouquet-mixed','ink','denim','corgi','ochre','raincloud'].map(sceneById);
 const highlights = $('#highlightRow');
 $('#sceneCount').textContent = scenes.length;
 for(const [i,scene] of curated.entries()){
  const b = document.createElement('button');
  b.type='button';
  b.innerHTML='<img alt="" src="'+poster(scene)+'"><span class="reel-label">'+icon('play')+'<span></span></span>';
  b.onclick=()=>show(curated,i);
  highlights.append(b);
 }
 function labelReel(){
  [...highlights.children].forEach((b,i)=>{
   b.setAttribute('aria-label',loc(['Play ','播放'])+loc(curated[i].title));
   b.querySelector('.reel-label span').textContent=loc([['Voice control','音色控制'],['Ink painting','水墨画风'],['Body motion','肢体动作'],['Cartoon corgi','手绘柯基'],['Live editing','实时编辑'],['Paper animation','剪纸动画']][i]);
  });
 }

 const credits=$('#credits'), cite=$('#citeBox'), fig=$('#figBox');
 $('.team-open').onclick=()=>credits.showModal();
 for(const b of $$('.cite-open'))b.onclick=()=>{
  if(credits.open) credits.close();
  cite.showModal();
 };
 $('.figureZoom').onclick=()=>fig.showModal();
 for(const dialog of [credits,cite,fig]){
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
   const r=dialog.getBoundingClientRect();
   if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  });
 }
 const copy=$('#copyBib span');
 let resetCopy;
 $('#copyBib').onclick=async()=>{
  const value=$('#bib').textContent;
  let copied=false;
  try{await navigator.clipboard.writeText(value);copied=true}
  catch{
   const selection=window.getSelection(),range=document.createRange();
   range.selectNodeContents($('#bib'));selection.removeAllRanges();selection.addRange(range);
   try{copied=document.execCommand('copy')}catch{}
   if(copied)selection.removeAllRanges();
  }
  copy.textContent=copied?loc(['Copied ✓','已复制 ✓']):loc(['Selected · Ctrl/Cmd+C','已选中，请手动复制']);
  clearTimeout(resetCopy);
  resetCopy=setTimeout(()=>copy.textContent=loc(['Copy BibTeX','复制 BibTeX']),2500);
 };
 const tabs=$$('#methodTabs button'), panels=$$('.method-stage');
 const audio=$('#chunkAudio'), slider=$('#frameSlider'), frame=$('#chunkStill'), listen=$('#chunkPlay');
 let step=0, animationId, preloaded=false;
 const bars=$$('.wave i');
 const frameURL=i=>'assets/method/corgi/frame-'+num(i)+'.jpg';
 function paintFrame(n){
  const i=Math.max(1,Math.min(17,n));
  slider.value=i;
  const src=frameURL(i);
  if(frame.getAttribute('src')!==src) frame.src=src;
  $('#frameNumber').textContent=num(i)+' / 17';
  const p=(i-1)/16;
  bars.forEach((b,j)=>b.classList.toggle('heard',j<8*i));
  $('.peaks').style.setProperty('--played',p*100+'%');
  slider.setAttribute('aria-valuetext',loc(['Frame '+i+' of 17','第 '+i+' 帧，共 17 帧']));
 }
 function audioState(){
  const paused=audio.paused;
  listen.innerHTML=icon(paused?'play':'pause');
  listen.setAttribute('aria-label',loc(paused?['Play excerpt','播放片段']:['Pause','暂停']));
 }
 function tick(){
  paintFrame(Math.floor(audio.currentTime*24)+1);
  if(!audio.paused) animationId=requestAnimationFrame(tick);
 }
 audio.onplay=audioState;
 audio.onplaying=()=>{cancelAnimationFrame(animationId);tick()};
 audio.onpause=()=>{cancelAnimationFrame(animationId);audioState()};
 audio.onended=()=>paintFrame(17);
 listen.onclick=()=>{
  if(!audio.paused){audio.pause();return}
  audio.currentTime=+slider.value===17?0:(+slider.value-1)/24;
  audio.play().catch(()=>audioState());
 };
 slider.oninput=()=>{audio.pause();paintFrame(+slider.value)};
 const methodScene=sceneById('corgi');
 methodFilm.onclick=()=>{if(!methodFilm.parentElement.classList.contains('started')) jump(methodFilm,0)};
 const cues=$('#methodCues');
 watchCues(methodFilm,cues);
 function refreshMethod(){
  if(!methodFilm.hasAttribute('src'))methodFilm.src=file(methodScene);
  setCaptions(methodFilm,methodScene);
  renderCues(cues,methodFilm,[[0,'Patrol','巡逻'],[10.5,'Ask','提问'],[16.17,'Wait','等待'],[31.1,'Reply','回应']]);
  paintFrame(+slider.value);
  audioState();
 }
 function choose(i,focus=false){
  step=(i+tabs.length)%tabs.length;
  audio.pause();methodFilm.pause();
  tabs.forEach((tab,k)=>{
   const current=k===step;
   tab.tabIndex=current?0:-1;
   tab.setAttribute('aria-selected',current);
   panels[k].hidden=!current;
  });
  if(step===1&&!preloaded){
   for(let n=1;n<=17;n++) (new Image()).src=frameURL(n);
   preloaded=true;
  }
  if(focus)tabs[step].focus({preventScroll:true});
 }
 tabs.forEach((b,i)=>{
  b.onclick=()=>choose(i);
  b.onkeydown=e=>{
   const target={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key];
   if(target!==undefined){e.preventDefault();choose(target,true)}
  };
 });
 $$('.method-next').forEach(b=>b.onclick=()=>{
  choose(step+1,true);
  if($('#methodTabs').getBoundingClientRect().top<$('#bar').offsetHeight)$('#methodTabs').scrollIntoView({block:'start'});
 });
 $$('.shot-grid button').forEach(b=>b.onclick=()=>show([methodScene],0,Number(b.dataset.sec)));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()});
 function chapter(){
  if(html.dataset.page==='paper') labelReel();
  if(html.dataset.page==='method') refreshMethod();
  else{methodFilm.pause();audio.pause()}
 }
 document.addEventListener('yimu:chapter',chapter);
 chapter();
})();

'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q)), html=document.documentElement;
let cn=html.lang==='zh', category='all',more=false, sequence=scenes,idx=0;
const loc=pair=>pair[Number(cn)], num=n=>('0'+n).slice(-2);
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const poster=s=>'assets/img/'+s.id+'.jpg', file=s=>'assets/media/'+s.id+'.mp4';
const feature=$('#feature'), example=$('#example'), recording=$('#recording'), modal=$('#viewer'), player=$('#player');
// Don't request the large releases until the viewer explicitly needs one.
const published=location.hostname==='yimu-vidgen.github.io';
function masterURLs(video){
 const name=video.dataset.master,local='assets/media/'+name;
 return published?[
  'https://github.com/YiMu-VidGen/yimu-vidgen.github.io/releases/download/v1-media/'+name,
  'https://media.githubusercontent.com/media/YiMu-VidGen/yimu-vidgen.github.io/main/v1/'+local
 ]:[local];
}
function mountMaster(video){
 if(video.querySelector('source'))return;
 video.prepend(...masterURLs(video).map(url=>{
  const source=document.createElement('source');
  source.type='video/mp4';source.src=url;return source
 }))
}
const resources=$('#bar .resources'), compactNav=matchMedia('(max-width:900px)');
$('footer .brand').after(resources.cloneNode(true));
const rows=$$('[data-zh]');rows.forEach(e=>e.dataset.en=e.innerHTML);
const buttons=$$('#nav > a');
function setCaptions(video,scene){
 // Reuse two native tracks as the dialog steps between videos.
 if(!video._tracks)video._tracks=['en','zh'].map((lang,i)=>video.addTextTrack('subtitles',i?'中文':'English',lang));
 video._tracks.forEach((track,i)=>{
  track.mode='hidden';
  while(track.cues?.length)track.removeCue(track.cues[0]);
  for(const [start,end,en,zh] of subtitles[scene.id]){
   track.addCue(new VTTCue(start,end,i?zh:en))
  }
  track.mode=track.language===html.lang&&track.language!==scene.lang?'showing':'disabled'
 })
}
function persist(k,v){
 try{localStorage.setItem('yimu-'+k,v);const u=new URL(location.href);if(u.searchParams.has(k)){u.searchParams.set(k,v);history.replaceState(null,'',u)}}catch{}
}
function menu(active){$('#nav').classList.toggle('open',active);$('.burger').setAttribute('aria-expanded',active)}
function placeResources(){
 menu(false);
 $(compactNav.matches?'#nav':'#bar .tools').append(resources)
}
compactNav.addEventListener('change',placeResources);
placeResources();
$('.burger').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.burger'))menu(false)});
function theme(){
 const light=html.dataset.theme==='light';
 $('meta[name=theme-color]').content=light?'#f6f6fb':'#070914';
 $('#theme').setAttribute('aria-pressed',light);
}
$('#theme').onclick=()=>{const d=html.dataset;d.theme=d.theme==='dark'?'light':'dark';persist('theme',d.theme);theme()};
$('#language').onclick=()=>{const mark=reportReader.bookmark();cn=!cn;html.lang=cn?'zh':'en';persist('lang',html.lang);render(mark)};
function play(v){
 $('#chunkAudio').pause();
 document.querySelectorAll('video').forEach(other=>{if(other!==v&&!other.paused)other.pause()});
 v.play().catch(e=>{
  if(e.name!=='AbortError')v.closest('.movie')?.classList.remove('started');
 });
}
function jump(v,time){
 v.currentTime=time;
 v.muted=false;play(v);
 const r=v.getBoundingClientRect();
 if(v!==player&&(r.top<0||r.bottom>innerHeight))v.parentElement.scrollIntoView({block:'center'});
}
// Preserve the native aspect ratio. Use the poster's colors only in the
// margins left by the fitted image, never over the video itself.
function loadScene(video,scene){
 video.poster=poster(scene);
 video.parentElement.style.setProperty('--poster','url("'+poster(scene)+'")');
 video.src=file(scene)
}
for(const type of ['play','pause','ended']){
 recording.addEventListener(type,()=>$('#demo').classList.toggle('playing',!recording.paused))
}
// One player owns the opening film. Pause it outside the viewport and while
// an example is playing, without overriding an explicit pause by the viewer.
const theater=$('#screen'), seek=$('#seek'), popup=$('#chaptersPopup'), sound=$('#sound');
const qualityPopup=$('#qualityPopup'), qualityToggle=$('#qualityToggle'), qualityOptions=$$('#qualityPopup button');
const still=$('#filmStill'), filmStatus=$('#filmStatus');
const take=$('#take'), methodFilm=$('#methodFilm'),examples=[example,recording,player,take,methodFilm];
const aura=$('#aura'), sides=aura.getContext('2d');
const filmPickers=$$('#filmPicker [data-film]'), filmPlay=$('#filmPlay');
const subtitlePopup=$('#subtitlePopup'), cc=$('#cc'), subtitleOptions=$$('#subtitlePopup button');
const filmMenus=[[popup,$('#chaptersToggle')],[qualityPopup,qualityToggle],[subtitlePopup,cc]];
const connection=navigator.connection;
const saver=(connection?.saveData||['slow-2g','2g','3g'].includes(connection?.effectiveType)||
 (connection?.downlink>0&&connection.downlink<3));

// Playback preferences belong to each film. Audio and full screen stay on
// the same video element. No video file is loaded before opening Films.
const films={
 explainer:{
  hash:'#film', duration:144, chapters:explainerChapters, name:['Model explainer','模型讲解'],
  poster:'assets/film/explainer/cover.jpg', tracks:'assets/film/explainer/', defaults:['en','dual'],
  sizes:{'1080p':52,'720p':23,'480p':11}, quality:saver?'480p':'1080p',
  source:q=>'assets/film/explainer/'+q+'.mp4'
 },
 showreel:{
  hash:'#showreel', duration:77, chapters:showreelChapters, name:['Showreel','效果展示'],
  poster:'assets/film/cover.webp', tracks:'assets/media/', defaults:['off','zh'],
  sizes:{original:710,'1080p':50,'720p':25,'480p':10}, quality:saver?'480p':'720p',
  source:q=>'assets/film/'+q+'.mp4'
 }
};
let film=films.explainer, inView=false, userPaused=true, idleTimer;
let quality=film.quality, manualQuality=false, resumeAt=null, notice=null;
feature.controls=false;
let noticeTimer, slowTimer, loadTimer;
const tried=new Set();
function filmTime(){return resumeAt??feature.currentTime}
function filmDuration(){return feature.readyState>=1&&Number.isFinite(feature.duration)?feature.duration:film.duration}
function seekFilm(t){
 if(feature.readyState<1)resumeAt=t;
 else{resumeAt=null;feature.currentTime=t}
}
function qualityLabel(){return quality==='original'?loc(['Original','原画']):quality}
function showQuality(){
 const label=qualityLabel();
 qualityToggle.querySelector('span').textContent=label;
 qualityToggle.title=loc(['Video quality · ','画质 · '])+label;
 qualityToggle.setAttribute('aria-label',qualityToggle.title);
 for(const b of qualityOptions){
  const key=b.dataset.quality;
  b.hidden=!(key in film.sizes);
  b.setAttribute('aria-pressed',key===quality);
  if(b.hidden)continue;
  b.querySelector('small').textContent=film.sizes[key]+' MB';
  if(key==='1080p'||key==='720p'){
   const preferred=film===films.explainer?'1080p':'720p';
   b.querySelector('span').textContent=key===preferred?loc(['Default','默认']):loc(['Web','网页版'])
  }
 }
 if(notice)filmStatus.textContent=loc(notice)
}
function showFilmMenu(active=null){
 for(const [menu,button] of filmMenus){
  menu.hidden=menu!==active;button.setAttribute('aria-expanded',menu===active)
 }
 if(active===popup){
  const row=popup.querySelector('.current');
  if(row)popup.scrollTop=row.offsetTop-(popup.clientHeight-row.offsetHeight)/2;
 }
 reveal()
}
function toggleQuality(open){showFilmMenu(open?qualityPopup:null)}
function toggleMenu(open){showFilmMenu(open?popup:null)}
function filmMessage(text,timeout=0){
 clearTimeout(noticeTimer);noticeTimer=null;
 notice=text;filmStatus.hidden=!text;filmStatus.textContent=text?loc(text):'';
 if(timeout)noticeTimer=setTimeout(()=>filmMessage(null),timeout)
}
function stopBuffering(){
 clearTimeout(slowTimer);clearTimeout(loadTimer);
 if(!noticeTimer)filmMessage(null)
}
function buffering(){
 clearTimeout(loadTimer);
 loadTimer=setTimeout(()=>{
  if(feature.readyState<3&&inView&&!feature.error&&!noticeTimer)filmMessage(['Loading '+(quality==='original'?'original':quality)+'…','正在加载'+(quality==='original'?'原画':quality)+'…'])
 },700);
 clearTimeout(slowTimer);
 const lower=quality==='1080p'?'720p':'480p';
 if(!manualQuality&&['1080p','720p'].includes(quality))slowTimer=setTimeout(()=>{
  if(!feature.paused&&inView&&!document.hidden&&feature.readyState<3&&!tried.has(lower)){
   changeQuality(lower);
   filmMessage(['Slow connection · Switched to '+lower,'网络较慢，已切换至 '+lower],2700)
  }
 },4500)
}
function changeQuality(next,sourceIndex=0,newFilm=false){
 const t=filmTime();
 if(!newFilm&&t>0&&feature.readyState>=2&&!feature.seeking&&still.hidden){
  still.width=feature.videoWidth;still.height=feature.videoHeight;
  const ctx=still.getContext('2d');
  if(ctx){ctx.drawImage(feature,0,0);still.hidden=false}
 }
 stopBuffering();filmMessage(null);
 quality=film.quality=next;tried.add(next);showQuality();
 // Keep the requested position until metadata for the new file is available.
 resumeAt=t;
 feature.autoplay=false;
 feature.onerror=()=>{
  if(!feature.error)return;
  if(next==='original'&&masterURLs(feature)[sourceIndex+1]){
   changeQuality(next,sourceIndex+1);return
  }
  const alternatives=next==='original'?['1080p','720p','480p']:['720p','480p','1080p'];
  const backup=alternatives.find(q=>!tried.has(q));
  if(backup){
   changeQuality(backup);
   filmMessage(['Playback switched to '+backup,'已切换至 '+backup],2800)
  }else{
   stopBuffering();userPaused=true;transportState();
   filmMessage(['Video unavailable. Choose a quality to retry.','视频加载失败，请选择画质重试。'])
  }
 };
 feature.src=next==='original'?masterURLs(feature)[sourceIndex]:film.source(next);
 if(!userPaused||t>0)buffering();
 syncFilm()
}
function mountFilm(next=location.hash===films.showreel.hash?films.showreel:films.explainer){
 if(feature.hasAttribute('src')){
  if(next===film)return;
  film.position=feature.ended?0:filmTime();
  feature.pause()
 }
 film=next;
 theater.dataset.film=film===films.explainer?'explainer':'showreel';
 still.hidden=true;
 sides?.clearRect(0,0,aura.width,aura.height);
 tried.clear();
 manualQuality=!!film.manual;
 resumeAt=film.position||0;
 feature.poster=film.poster;
 feature.loop=film===films.showreel;
 const tracks=[['en','English','en'],['zh','简体中文','zh']];
 if(film===films.explainer)tracks.push(['dual','中英双语','zh-en']);
 feature.replaceChildren(...tracks.map(([id,label,path])=>{
  const el=document.createElement('track');
  el.kind='subtitles';el.label=label;el.srclang=id==='dual'?'zh-Hans':id;
  el.dataset.subtitle=id;el.src=film.tracks+path+'.vtt';
  return el
 }));
 showFilmMenu();
 changeQuality(film.quality,0,true);
 renderFilm()
}
for(const b of filmPickers)b.onclick=()=>{
 const next=films[b.dataset.film];
 if(next===film)return;
 history.replaceState(history.state,'',next.hash);
 mountFilm(next)
};
feature.addEventListener('loadedmetadata',()=>{
 if(resumeAt!==null){
  const t=resumeAt;resumeAt=null;
  if(t>0)feature.currentTime=Math.min(t,filmDuration())
 }
 ccState()
});
for(const type of ['playing','seeked','loadeddata','canplay'])feature.addEventListener(type,()=>{
 if(feature.readyState>=2&&!feature.seeking&&resumeAt===null){
  still.hidden=true;stopBuffering()
 }
});
feature.addEventListener('waiting',buffering);
qualityToggle.onclick=()=>toggleQuality(qualityPopup.hidden);
for(const b of qualityOptions)b.onclick=()=>{
 const q=b.dataset.quality;
 film.manual=manualQuality=true;toggleQuality(false);qualityToggle.focus({preventScroll:true});
 if(q===quality&&!feature.error)return;
 tried.clear();
 if(feature.error)userPaused=false;
 else if(feature.paused&&feature.readyState>=2)userPaused=true;
 changeQuality(q)
};
document.addEventListener('click',e=>{
 if(filmMenus.some(([m])=>!m.hidden&&!m.parentElement.contains(e.target)))showFilmMenu()
});
for(const [menu,button] of filmMenus)button.parentElement.addEventListener('focusout',e=>{
 if(!menu.hidden&&e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))showFilmMenu()
});

function paintSides(){
 if(!sides||!inView||feature.readyState<2||Math.abs(theater.clientWidth/theater.clientHeight-16/9)<.004)return;
 sides.drawImage(feature,0,0,aura.width,aura.height);
}
function syncFilm(){
 $('#bar').classList.toggle('away',!inView);
 if(document.hidden||!inView||!feature.hasAttribute('src')||modal.open||userPaused||examples.some(v=>!v.paused)){
  feature.pause();return
 }
 if(!feature.paused)return;
 feature.play().catch(e=>{
  if(e.name==='AbortError'||e.name==='NotSupportedError'||!feature.paused)return;
  if(e.name==='NotAllowedError'&&!feature.muted){feature.muted=true;syncFilm();return}
  userPaused=true;transportState()
 })
}
for(const v of examples){
 v.addEventListener('play',()=>{
  feature.pause();
  for(const other of examples)if(other!==v)other.pause();
  v.closest('.movie')?.classList.add('started')
 });
 v.addEventListener('ended',()=>{v.closest('.movie')?.classList.remove('started');syncFilm()});
 v.addEventListener('pause',syncFilm);
 const button=v.parentElement.querySelector('.bigPlay');
 if(button)button.onclick=()=>jump(v,0)
}
const visibility=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(entry.target===feature){
   inView=html.dataset.page==='film'&&entry.isIntersecting&&entry.intersectionRatio>=.35;
   if(!inView)showFilmMenu();
   syncFilm()
  }else if(!entry.isIntersecting)entry.target.pause()
 }
},{threshold:[0,.35]});
[feature,example,recording].forEach(v=>visibility.observe(v));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)examples.forEach(v=>v.pause());
 syncFilm()
});

function reveal(){
 clearTimeout(idleTimer);
 theater.classList.remove('quiet');
 if(!feature.paused&&filmMenus.every(([menu])=>menu.hidden))idleTimer=setTimeout(()=>{
  if(!theater.querySelector(':focus-visible')&&!seek.matches(':active')&&!$('.transport').matches(':hover'))theater.classList.add('quiet')
 },2100)
}
function control(sel,art,label){
 const button=$(sel);
 button.innerHTML=icon(art);
 button.title=loc(label);button.setAttribute('aria-label',button.title)
}
function transportState(){
 filmPlay.hidden=!feature.paused||filmTime()>0||!!feature.error;
 filmPlay.setAttribute('aria-label',loc(['Play ','播放'])+loc(film.name));
 control('#motion',feature.paused?'play':'pause',feature.paused?['Play','播放']:['Pause','暂停']);
 reveal()
}
function soundState(){
 const audible=!feature.muted,art=audible?'listen':'silent';
 const label=audible?['Mute','静音']:['Unmute','开启原声'];
 sound.setAttribute('aria-pressed',audible);
 sound.setAttribute('aria-label',loc(label));
 sound.innerHTML=icon(art)+'<span>'+loc(label)+'</span>';
 control('#volume',art,label)
}
function switchPlayback(){
 userPaused=!feature.paused;
 syncFilm()
}
function toggleSound(){
 feature.muted=!feature.muted;
 if(!feature.muted&&feature.paused){userPaused=false;syncFilm()}
 soundState();reveal()
}
function timestamp(s){
 return Math.floor(s/60)+':'+num(Math.floor(s%60))
}
function chapterIndex(){
 return Math.max(0,film.chapters.filter(c=>c[0]<=filmTime()).length-1)
}
function goToChapter(i){
 const chapters=film.chapters;
 const next=(i+chapters.length)%chapters.length;
 seekFilm(chapters[next][0]);
 userPaused=false;toggleMenu(false);syncFilm();progress()
}
$('#previousChapter').onclick=()=>goToChapter(chapterIndex()-1);
$('#nextChapter').onclick=()=>goToChapter(chapterIndex()+1);
function progress(){
 const time=filmTime(),duration=filmDuration(),chapters=film.chapters;
 filmPlay.hidden=!feature.paused||time>0||!!feature.error;
 seek.max=duration;
 seek.value=time;
 $('#watched').style.setProperty('--progress',100*time/duration+'%');
 $('#elapsed').textContent=timestamp(time);
 $('#total').textContent=timestamp(Math.round(duration));
 seek.setAttribute('aria-valuetext',timestamp(time)+' / '+timestamp(Math.round(duration)));
 const current=chapterIndex();
 $('#chapterCount').textContent=num(current+1)+' / '+num(chapters.length);
 $('#chapterName').textContent=chapters[current][cn?2:1];
 $$('#markers button').forEach((b,i)=>b.classList.toggle('current',i===current));
 paintSides()
}
function ccState(){
 const choice=film.caption??loc(film.defaults);
 cc.classList.toggle('enabled',choice!=='off');
 for(const option of subtitleOptions){
  const key=option.dataset.subtitle;
  option.hidden=key==='dual'&&film!==films.explainer;
  option.setAttribute('aria-pressed',choice===key);
  if(choice===key){
   cc.title=loc(['Subtitles · ','字幕 · '])+option.textContent;
   cc.setAttribute('aria-label',cc.title)
  }
 }
 for(const el of feature.querySelectorAll('track')){
  el.track.mode=choice===el.dataset.subtitle?'showing':'disabled'
 }
}
function wideState(){
 const full=document.fullscreenElement===theater||document.webkitFullscreenElement===theater;
 control('#wide',full?'restore':'fullscreen',full?['Exit full screen','退出全屏']:['Full screen','全屏']);
 reveal();paintSides()
}
function renderFilm(){
 const chapters=film.chapters;
 feature.setAttribute('aria-label','YiMu · '+loc(film.name));
 for(const b of filmPickers)b.setAttribute('aria-pressed',films[b.dataset.film]===film);
 $('#markers').innerHTML=chapters.map(([time,en,zh])=>'<button><b>'+timestamp(time)+'</b>'+loc([en,zh])+'</button>').join('');
 $('#ticks').innerHTML=chapters.slice(1).map(([time])=>'<i style="left:'+100*time/film.duration+'%"></i>').join('');
 $('#chaptersToggle').setAttribute('aria-label',loc(['Chapters','章节']));
 $$('#markers button').forEach((button,i)=>button.onclick=()=>goToChapter(i));
 showQuality();ccState();soundState();transportState();wideState();progress()
}

theater.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')reveal()},{passive:true});
$('.transport').addEventListener('pointerleave',reveal);
theater.addEventListener('focusin',reveal);
theater.addEventListener('focusout',reveal);
feature.addEventListener('click',()=>{
 if(filmMenus.some(([menu])=>!menu.hidden)){showFilmMenu();return}
 if(theater.classList.contains('quiet')&&matchMedia('(pointer:coarse)').matches&&getComputedStyle($('#filmControls')).position==='absolute'){reveal();return}
 switchPlayback()
});
feature.onplay=()=>{syncFilm();transportState()};
feature.onpause=transportState;
feature.onvolumechange=soundState;
for(const type of ['timeupdate','loadedmetadata','loadeddata','seeked'])feature.addEventListener(type,progress);
filmPlay.onclick=$('#motion').onclick=switchPlayback;
feature.onended=()=>{
 if(!feature.loop){userPaused=true;seekFilm(0);transportState()}
};
sound.onclick=$('#volume').onclick=toggleSound;
seek.oninput=()=>{seekFilm(Number(seek.value));progress();reveal()};
$('#chaptersToggle').onclick=()=>toggleMenu(popup.hidden);
cc.onclick=()=>showFilmMenu(subtitlePopup.hidden?subtitlePopup:null);
for(const b of subtitleOptions)b.onclick=()=>{
 film.caption=b.dataset.subtitle;
 ccState();showFilmMenu();cc.focus({preventScroll:true})
};
$('#wide').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
  else if(theater.requestFullscreen)await theater.requestFullscreen();
  else if(theater.webkitRequestFullscreen)theater.webkitRequestFullscreen();
  else feature.webkitEnterFullscreen?.()
 }catch{feature.webkitEnterFullscreen?.()}
};
document.addEventListener('fullscreenchange',wideState);
document.addEventListener('webkitfullscreenchange',wideState);
document.addEventListener('keydown',e=>{
 if(!inView||modal.open||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button,a,input,summary,video'))return;
 if(e.key===' '){e.preventDefault();switchPlayback()}
 if(e.key.toLowerCase()==='m')toggleSound()
});

function show(set,key,at=0){
 $('.dialogFoot .tools').hidden=set.length<2;
 sequence=set;idx=(key+sequence.length)%sequence.length;
 const s=sequence[idx];$('#type').textContent=loc(categories[s.cat])+'   /   '+num(idx+1)+' – '+num(sequence.length);
 $('#clipTitle').textContent=loc(s.title);$('#cueText').textContent=loc(s.cue);
 if(!modal.open)modal.showModal();
 loadScene(player,s);player.muted=false;setCaptions(player,s);
 renderCues($('#clipCues'),player,voiceCues(s.id),true);
 if(at)player.currentTime=at;
 play(player)
}
$('#dismiss').onclick=()=>modal.close();
$('#prevClip').onclick=()=>show(sequence,idx-1);$('#nextClip').onclick=()=>show(sequence,idx+1);
modal.onclose=()=>{player.pause();player.removeAttribute('src');player.load();syncFilm()};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  menu(false);
  const active=filmMenus.find(([m])=>!m.hidden);
  if(active){showFilmMenu();active[1].focus({preventScroll:true})}
 }
 if(!modal.open||sequence.length<2||e.target.tagName==='VIDEO'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();show(sequence,idx+(e.key==='ArrowLeft'?-1:1))
});
function gallery(){
 const filter=$('#filters'),cards=$('#cards');
 filter.replaceChildren();
 for(const [id,tag] of Object.entries(categories)){
  const b=document.createElement('button');b.textContent=loc(tag);b.setAttribute('aria-pressed',id===category);
  b.onclick=()=>{category=id;more=false;gallery();$('#filters [aria-pressed=true]').focus({preventScroll:true})};filter.append(b)
 }
 const order=category==='voice'?Object.keys(voices):galleryOrder;
 const ranked=[...order.map(id=>scenes.find(s=>s.id===id)).filter(Boolean),...scenes.filter(s=>!order.includes(s.id))];
 const set=ranked.filter(s=>category==='all'||s.cat===category||s.style===category||(category==='long'&&durations[s.id]>45)||(category==='touch'&&['loom','sleeve'].includes(s.id)));
 cards.dataset.category=category;
 cards.replaceChildren();
 for(const [i,s] of set.slice(0,more?set.length:12).entries()){
  const el=document.createElement('button');el.className='item';
  const spoken=s.lang==='zh'?loc(['Mandarin','中文']):loc(['English','英文']);
  el.innerHTML='<div class="picture"><img alt="" loading="lazy" width="700" height="400" src="'+poster(s)+'"><span class="play">'+icon('play')+'</span><time>'+timestamp(Math.round(durations[s.id]))+'</time></div><h3>'+loc(s.title)+'</h3><p>'+loc(categories[s.cat])+'<span class="spoken">'+icon('audio')+spoken+'</span></p>';
  el.onclick=()=>show(set,i);cards.append(el)
 }
 const moreBtn=$('#more');moreBtn.hidden=set.length<=12;
 moreBtn.textContent=more?loc(['Show fewer ↑','收起 ↑']):loc(['View all '+set.length+' clips ↓','查看全部 '+set.length+' 条案例 ↓']);
 moreBtn.onclick=()=>{more=!more;gallery();if(!more)$('#gallery').scrollIntoView();else $$('.item')[12].focus({preventScroll:true})}
}
// Each timestamp addresses the original recording used by the selected example.
const abilities=[
 {name:['Voice control','音色控制'],voices:true,description:['One shot, four voices. Choose a line to hear it again.','同一镜头，四种音色。点选时间标记，重听对应台词。']},
 {name:['Audiovisual conversation','视听对话'],id:'science',description:['The avatar offers a choice of topics, matching its voice to its expression and lip movements.','角色开口询问你想聊旅行还是天文，口型和表情随语音自然变化。'],cues:[[0,'Ask a question','提问'],[3.95,'Follow up','接着回应']]},
 {name:['Live editing','实时编辑'],id:'ochre',description:['The jacket turns from navy to gold. The rain keeps falling as the avatar comments on the new color.','雨还在下，外套从深蓝变成金棕色。角色随即开口，聊起这身新颜色。'],cues:[[0,'Navy jacket','深蓝外套'],[1.08,'Change color','外套变色'],[4.46,'Hear the reply','听他回应']]},
 {name:['Body motion','肢体动作'],id:'rise',description:['After a moment on the bench, the avatar leans forward and stands up.','角色在长凳上短暂休息，随后身体前倾，起身站稳。'],cues:[[0,'Seated','坐着交谈'],[7.9,'Stand up','起身站立']]},
 {name:['Scene interaction','场景交互'],id:'desk',startAt:13.2,description:['Follow the avatar’s hands as he picks up his mug, sets it down and uses the trackpad.','角色伸手拿起杯子喝水，放回桌面，再操作电脑触控板。'],cues:[[0,'Start','从头看'],[13.2,'Lift the mug','拿起杯子'],[29.9,'Use the trackpad','操作触控板']]},
 {name:['Long-horizon generation','长程生成'],id:'aquarium',description:['Watch the same character speak, listen and move throughout a continuous one-minute shot.','在一分钟的连续镜头里，观察同一个角色说话、倾听和整理袖口。'],cues:[[0,'Greeting','问候'],[12,'Aquarium','水族馆'],[24.8,'Adjust a sleeve','整理袖口'],[44,'Next question','再次提问']]},
 {name:['Style generalization','风格泛化'],description:['Choose a scene to compare speech and movement across four visual styles.','点选任意画面，对比不同风格下的语音和动作。'],tiles:[['market','Photorealism','真人写实'],['clay','Clay animation','黏土动画'],['ink','Painting','绘画'],['dig','Comic art','漫画']]},
 {name:categories.characters,category:'characters',
  description:['Watch how animals and cartoon characters speak, listen and respond with different expressions and gestures.','从写实动物到卡通角色，观察它们说话、倾听和回应时的表情与动作。'],
  tiles:scenes.filter(s=>s.cat==='characters').map(s=>[s.id,...s.short])}
];
let choice=0, voiceId='bouquet-mixed';
const sceneById=id=>id==='rise'?{id,lang:'en'}:scenes.find(s=>s.id===id);
function voiceCues(id){
 return voices[id]?.lines.map(([en,zh],i)=>[i*phraseSeconds,en,zh])||[]
}
function renderCues(container,video,cues,precise=false){
 container.replaceChildren();
 for(const [time,en,zh] of cues){
  const button=document.createElement('button');
  button.dataset.at=time;
  const clock=precise?time.toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+'s':timestamp(time);
  button.innerHTML='<b>'+clock+'</b><span>'+loc([en,zh])+'</span>';
  button.onclick=()=>jump(video,time);container.append(button)
 }
 markCue(video,container)
}
function markCue(video,container){
 const time=video.currentTime,buttons=container.children;
 for(const b of buttons){
  const start=Number(b.dataset.at);
  const end=b.nextElementSibling?Number(b.nextElementSibling.dataset.at):video.duration;
  const active=time>=start&&(!b.nextElementSibling||time<end);
  if(b.classList.toggle('current',active)){
   if(!b.hasAttribute('aria-current'))b.setAttribute('aria-current','time');
   b.style.setProperty('--played',end>start?Math.min(100,100*(time-start)/(end-start))+'%':'0%')
  }else b.removeAttribute('aria-current')
 }
}
// Keep short voice changes in sync even when the browser throttles timeupdate.
function watchCues(video,container){
 let frame;
 function update(){
  cancelAnimationFrame(frame);
  if(!container.childElementCount)return;
  markCue(video,container);
  if(!video.paused&&!video.ended)frame=requestAnimationFrame(update)
 }
 for(const type of ['playing','pause','seeked','ended','loadedmetadata'])video.addEventListener(type,update)
}
watchCues(example,$('#cues'));
watchCues(player,$('#clipCues'));
// Leave the voice controls visible while the top row recedes during playback.
const panel=$('#features');
let railTimeout;
function revealRail(){
 clearTimeout(railTimeout);
 panel.classList.remove('watching');
 if(!example.paused)railTimeout=setTimeout(()=>panel.classList.add('watching'),2100)
}
panel.addEventListener('pointermove',revealRail,{passive:true});
panel.addEventListener('pointerdown',revealRail,{passive:true});
example.addEventListener('play',revealRail);
example.addEventListener('pause',revealRail);
example.addEventListener('click',()=>{
 if(!example.parentElement.classList.contains('started'))jump(example,0)
});
function selectAbility(i,start=false){
 const picked=abilities[i],grid=$('#styleGrid'),buttons=$('#cues'),options=$('#voiceOptions');
 choice=i;
 $$('#choices button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 $('#exampleStage').hidden=!!picked.tiles;
 $('#features').classList.toggle('isStyle',!!picked.tiles);
 $('#features').classList.toggle('isVoice',!!picked.voices);
 grid.hidden=!picked.tiles;
 grid.dataset.category=picked.category||'';
 grid.replaceChildren();buttons.replaceChildren();
 options.hidden=!picked.voices;
 for(const b of options.children)b.setAttribute('aria-pressed',b.dataset.id===voiceId);
 $('#explainer').textContent=loc(picked.description);
 if(picked.tiles){
  example.pause();
  const options=picked.tiles.map(([id])=>sceneById(id));
  picked.tiles.forEach(([id,en,zh],j)=>{
   const b=document.createElement('button');
   b.innerHTML='<img alt="" decoding="async" src="'+poster(options[j])+'"><span>'+icon('play')+loc([en,zh])+'</span>';
   b.onclick=()=>show(options,j);grid.append(b)
  });
  return
 }
 const scene=sceneById(picked.voices?voiceId:picked.id);
 if(example.dataset.scene!==scene.id){
  example.pause();example.parentElement.classList.remove('started');
  example.dataset.scene=scene.id;loadScene(example,scene)
 }
 setCaptions(example,scene);
 example.setAttribute('aria-label',loc(picked.name)+(picked.voices?' · '+loc(voices[voiceId].label):''));
 renderCues(buttons,example,picked.voices?voiceCues(scene.id):picked.cues,picked.voices);
 if(start)jump(example,picked.startAt||0);
}
function features(){
 const choices=$('#choices'),options=$('#voiceOptions');
 choices.replaceChildren();options.replaceChildren();
 for(const [id,{label}] of Object.entries(voices)){
  const b=document.createElement('button');
  b.textContent=loc(label);b.dataset.id=id;
  b.onclick=()=>{voiceId=id;selectAbility(0,true)};
  options.append(b)
 }
 abilities.forEach((ability,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<b>'+num(i+1)+'</b><span>'+loc(ability.name)+'</span>';
  b.onclick=()=>selectAbility(i,true);choices.append(b)
 });
 selectAbility(choice)
}
// The overview uses the same unaltered clip as Live editing. Load it only
// when this chapter is opened and keep its audio independent of the film.
const takeCues=$('#takeCues'),figureViewer=reportReader.viewer;
const saveTakeData=connection?.saveData||['slow-2g','2g','3g'].includes(connection?.effectiveType);
let takePaused=false, takeVisible=false;
watchCues(take,takeCues);
function takeState(){
 control('#takeMotion',take.paused?'play':'pause',take.paused?['Play','播放']:['Pause','暂停']);
 control('#takeSound',take.muted?'silent':'listen',take.muted?['Unmute','开启原声']:['Mute','静音']);
 for(const track of take.textTracks)track.mode=track.language===html.lang?'showing':'disabled'
}
function overview(){
 const scene=sceneById('ochre');
 if(!take.hasAttribute('src'))loadScene(take,scene);
 setCaptions(take,scene);
 for(const track of take.textTracks){
  track.mode='hidden';
  for(const cue of track.cues)cue.line=-2
 }
 renderCues(takeCues,take,[
  [0,'In the rain','雨中等候'],
  [1.08,'Turn it gold','换成金棕色'],
  [4.46,'Hear the reply','听听回应']
 ]);
 takeState()
}
function syncTake(){
 if(html.dataset.page!=='overview'||!takeVisible||document.hidden||figureViewer.open){
  take.pause();return
 }
 if(!takePaused&&!motionOff.matches&&!saveTakeData&&take.paused)play(take)
}
const takeObserver=new IntersectionObserver(([entry])=>{
 takeVisible=entry.isIntersecting&&entry.intersectionRatio>=.35;
 syncTake()
},{threshold:[0,.35]});
takeObserver.observe(take);
document.addEventListener('visibilitychange',syncTake);
for(const type of ['play','pause','volumechange'])take.addEventListener(type,takeState);
take.onclick=$('#takeMotion').onclick=()=>{
 takePaused=!take.paused;
 if(takePaused)take.pause();else play(take)
};
$('#takeSound').onclick=()=>{
 take.muted=!take.muted;
 if(!take.muted&&take.paused){takePaused=false;play(take)}
};
takeCues.addEventListener('click',()=>{takePaused=false});
figureViewer.addEventListener('close',syncTake);

function renderChapter(){
 document.dispatchEvent(new CustomEvent('yimu:chapter',{detail:html.dataset.page}));
 switch(html.dataset.page){
  case 'overview':overview();break;
  case 'features':features();break;
  case 'gallery':gallery();break;
  case 'demo':mountMaster(recording);break
 }
}
function render(mark){
 rows.forEach(e=>e.innerHTML=cn?e.dataset.zh:e.dataset.en);
 document.title=loc(['YiMu: Direct Your Avatar in Real Time with Versatile Control','YiMu · 实时交互数字人']);
 renderFilm();
 reportReader.localize(mark);
 if(!html.dataset.page)return;
 renderChapter();
 scrolling()
}

// Keep one live chapter in the document flow. Navigation and gestures use
// the same transition, without cloning players or scrolling past other pages.
const pages=buttons.map(link=>$(link.hash)), footer=$('footer');
const motionOff=matchMedia('(prefers-reduced-motion: reduce)');
const sectionHash=hash=>hash===films.showreel.hash?'#film':hash;
const pageFromURL=()=>{
 const hash=reportReader.has(location.hash)?'#overview':sectionHash(location.hash);
 return Math.max(0,buttons.findIndex(link=>link.hash===hash))
};
let page=pageFromURL(), turning=false, routeVersion=0;
let animation, gestureLocked=false, lastWheel=0, distance=0, scrollingWithin=0;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function scrolling(){
 $('#bar').classList.toggle('sticky',html.dataset.page!=='film');
 reportReader.update();
 const range=html.scrollHeight-innerHeight;
 const fraction=range>1?Math.min(1,Math.max(0,scrollY/range)):0;
 $('#readProgress').style.transform='scaleX('+((page+(page===pages.length-1?1:fraction))/pages.length)+')'
}
function displayPage(index,fromEnd=false,focus=true){
 page=index;
 html.dataset.page=pages[index].id;
 pages.forEach((section,i)=>{
  section.hidden=i!==index;
  section.tabIndex=-1;
  const b=buttons[i];
  b.classList.toggle('active',i===index);
  if(i===index)b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current')
 });
 footer.hidden=index!==pages.length-1;
 inView=html.dataset.page==='film';
 if(inView)mountFilm();
 renderChapter();
 if(!inView)showFilmMenu();
 if(html.dataset.page!=='overview'){take.pause();take.muted=true}
 if(html.dataset.page!=='features')example.pause();
 if(html.dataset.page!=='demo')recording.pause();
 syncFilm();
 if(html.dataset.page!=='overview'||!reportReader.go(location.hash,false)){
  window.scrollTo({top:fromEnd?html.scrollHeight:0,behavior:'instant'});
  if(focus)pages[index].focus({preventScroll:true})
 }
 scrolling()
}
function goPage(index,origin='link',targetHash){
 if(index<0||index>=pages.length||document.querySelector('dialog[open]'))return;
 menu(false);
 const prev=index<page,forward=origin==='step',hash=targetHash||buttons[index].hash;
 if(origin!=='history'&&location.hash!==hash){
  history[forward?'replaceState':'pushState'](null,'',hash)
 }
 const version=++routeVersion;
 animation?.skipTransition?.();
 animation?.cancel?.();
 const change=()=>{if(version===routeVersion)displayPage(index,forward&&prev)};
 const complete=()=>{
  if(version!==routeVersion)return;
  turning=false;animation=null;delete html.dataset.turn
 };
 if(index===page||motionOff.matches||document.hidden){
  change();complete();return
 }
 turning=true;
 html.dataset.turn=prev?'prev':'next';
 if(document.startViewTransition){
  animation=document.startViewTransition(change);
  animation.finished.then(complete,complete)
 }else{
  change();
  const offset=prev?'-8%':'8%';
  animation=$('main').animate([
   {opacity:.25,transform:'translateX('+offset+')',clipPath:prev?'inset(0 90% 0 0)':'inset(0 0 0 90%)'},
   {opacity:1,transform:'none',clipPath:'inset(0)'}
  ],{duration:420,easing:'cubic-bezier(.22,.68,.19,1)'});
  animation.finished.then(complete,complete)
 }
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 if(reportReader.has(link.hash)){e.preventDefault();reportReader.go(link.hash);return}
 const to=buttons.findIndex(b=>b.hash===sectionHash(link.hash));
 if(link.classList.contains('watch-film'))userPaused=false;
 if(link.id==='viewGallery'){category='all';more=false}
 if(link.matches('.featureDock .advance')&&abilities[choice].category){
  category=abilities[choice].category;more=false
 }
 if(to>=0){e.preventDefault();goPage(to,'link',link.hash)}
});
// A language or theme change can alter the query as well as the fragment.
// History traversal still emits popstate even when hashchange is omitted.
window.addEventListener('popstate',()=>{
 if(modal.open)modal.close();
 document.querySelector('.research-dialog[open]')?.close();
 if(figureViewer.open)figureViewer.close();
 if(html.dataset.page==='overview'&&reportReader.go(location.hash,false))return;
 goPage(pageFromURL(),'history')
});
function ignoreGesture(e){
 return e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||document.querySelector('dialog[open]')||
  document.fullscreenElement||document.webkitFullscreenElement||
  e.target.closest?.('#chaptersPopup, #qualityPopup, #subtitlePopup, #nav.open, [contenteditable],textarea,select')
}
const atEdge=dir=>dir<0?scrollY<=2:scrollY+innerHeight>=html.scrollHeight-2;
const canStep=dir=>page+dir>=0&&page+dir<pages.length&&atEdge(dir);
window.addEventListener('wheel',e=>{
 if(ignoreGesture(e)||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
 const now=performance.now(), dir=Math.sign(e.deltaY);
 if(now-lastWheel>155){gestureLocked=false;distance=0;scrollingWithin=0}
 lastWheel=now;
 // One trackpad flick may emit dozens of trailing events on the new page.
 if(turning||gestureLocked){e.preventDefault();return}
 if(!canStep(dir)){distance=0;scrollingWithin=dir;return}
 e.preventDefault();
 // Let momentum run out at the last row before accepting another swipe.
 if(scrollingWithin===dir&&(html.dataset.page==='overview'||(e.deltaMode===0&&Math.abs(e.deltaY)<60)))return;
 if(Math.sign(distance)!==dir)distance=0;
 distance+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
 if(Math.abs(distance)>=38){
  gestureLocked=true;distance=0;goPage(page+dir,'step')
 }
},{passive:false});
let swipe=null;
window.addEventListener('touchstart',e=>{
 swipe=null;
 if(e.touches.length!==1||turning||ignoreGesture(e)||e.target.closest('#seek,.transport,#filmPicker')||window.visualViewport?.scale>1.01)return;
 const {clientX:x,clientY:y}=e.touches[0];
 swipe={x,y,up:canStep(-1),down:canStep(1)}
},{passive:true});
window.addEventListener('touchcancel',()=>{swipe=null});
window.addEventListener('touchend',e=>{
 const start=swipe;swipe=null;
 if(!start||e.touches.length||turning||ignoreGesture(e))return;
 const dx=start.x-e.changedTouches[0].clientX,dy=start.y-e.changedTouches[0].clientY;
 if(Math.abs(dy)<52||Math.abs(dy)<Math.abs(dx)*1.35)return;
 if(dy>0?start.down:start.up)goPage(page+Math.sign(dy),'step')
},{passive:true});
document.addEventListener('keydown',e=>{
 if(ignoreGesture(e)||e.target.closest('video,input,button,a,summary'))return;
 const dir=({PageDown:1,PageUp:-1,ArrowDown:1,ArrowUp:-1})[e.key];
 if(!dir||!canStep(dir))return;
 e.preventDefault();
 if(!turning&&!e.repeat)goPage(page+dir,'step')
});
window.addEventListener('scroll',scrolling,{passive:true});
window.addEventListener('resize',()=>{scrolling();paintSides()});
render();theme();displayPage(page,false,false);

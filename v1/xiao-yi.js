'use strict';
// Fly the original SVG between its orbit and the words of the current title.
(() => {
 const hero = $('.hero-main'), title = $('.paper-words'), launch = $('.yi-launch');
 const yi = $('#xiaoYi'), speech = $('#yiWords'), recall = $('#yiRecall'), auto = $('#yiAuto');
 const words = () => $$('.paper-words button');
 let target = null, flight, timer, greetingTimer, tour = [], intro = true, paused = false;
 const centerX = r => r.left + r.width/2, centerY = r => r.top + r.height/2;
 const artSize = r => Math.min(r.width, r.height * 420/414);
 const home = {x:0,y:0,s:1};
 const pick = choices => choices[Math.floor(Math.random()*choices.length)];
 const greetings = [
  ['Tap a word. I’ll jump!','点个词，我就跳！'],
  ['Hi, I’m Xiao Yi!','你好，我是小 Yi！'],
  ['Another take?','再来一条？'],
  ['Action! 🎬','开拍啦！🎬']
 ];

 // The launch box stays put even as the button moves. Keep all coordinates
 // relative to its centre, so normal scrolling needs no animation updates.
 function perch(word, base) {
  if (!word) return home;
  const r = word.getBoundingClientRect(), x = centerX(r);
  const em = parseFloat(getComputedStyle(title).fontSize);
  const onSecondLine = word.closest('em');
  const below = onSecondLine && x - .78*em < title.querySelector('br').getBoundingClientRect().left;
  const room = $('.team-line').getBoundingClientRect().top - r.bottom;
  const phone = matchMedia('(max-width:680px)').matches;
  const clearOfLogo = x-r.width/2 > $('.paper-brand').getBoundingClientRect().left + 3.8*em;
  const size = below ? Math.min(em*1.55,room*1.02) :
   phone ? Math.min(44,em*1.65) : em*(clearOfLogo ? 1.55 : 1.13);
  const y = below ? r.bottom + size*.51 : r.top + r.height*.055 - size*.39;
  return {x:x-centerX(base), y:y-centerY(base), s:size/artSize(base)};
 }
 const pose = ({x,y,s},angle=0,squash=1) =>
  'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+s/squash+','+s*squash+')';

 // Leave a few tiny glints in the wake, all on the same clock as the jump.
 function glint(p, delay, i) {
  const star = document.createElement('i');
  star.className = 'yi-spark';
  star.setAttribute('aria-hidden','true');
  star.style.cssText = 'left:calc(50% + '+p.x+'px);top:calc(50% + '+p.y+'px);width:'+(i%2?10:16)+'px;background:'+['#07bfb9','#589aff','#ffa54e'][i%3];
  launch.append(star);
  const sparkle = star.animate([
   {opacity:0,transform:'translate(-50%,-50%) scale(.2)'},
   {opacity:.98,transform:'translate(-50%,-50%) rotate(25deg)',offset:.25},
   {opacity:0,transform:'translate(-50%,13px) rotate(102deg) scale(.15)'}
  ],{delay,duration:430,fill:'both'});
  sparkle.onfinish = () => star.remove();
 }
 function leap(from,to,base) {
  const dx = to.x-from.x, dy = to.y-from.y, ds = to.s-from.s;
  const distance = Math.hypot(dx,dy), duration = Math.min(1020,540+distance*.55);
  const bar = $('#bar').getBoundingClientRect().bottom;
  const lift = Math.min(182,45+distance*.2);
  const frames = [{transform:pose(from),offset:0},{transform:pose(from,0,.91),offset:.08}];
  for(let i=1;i<=40;i++){
   const t=i/40, u=t*t*(3-2*t), arc=4*t*(1-t);
   // Shrink before crossing the text and grow only on the way back into orbit.
   const s=from.s+ds*(ds<0 ? 1-(1-t)**4 : t**4);
   const y=from.y+dy*t;
   const headroom = centerY(base)+y-artSize(base)*s*.52-bar-5;
   const p={x:from.x+dx*u, y:y-Math.min(arc*lift,Math.max(0,headroom)), s};
   const offset=.08+.74*t;
   frames.push({transform:pose(p,Math.sign(dx)*arc*15,1+.065*Math.sin(t*2*Math.PI)),offset});
   if(distance>80 && i%5===0 && i<40) glint(p,offset*duration,i/5);
  }
  frames.push({transform:pose(to,0,.86),offset:.87},
              {transform:pose({...to,y:to.y-6},0,1.04),offset:.94},
              {transform:pose(to),offset:1});
  return yi.animate(frames,{duration});
 }
 function greet(){
  clearTimeout(greetingTimer);
  yi.classList.add('greeting');
  greetingTimer=setTimeout(()=>yi.classList.remove('greeting'),1100);
 }
 function jump(word, immediate=false) {
  clearTimeout(timer);
  // A new click may redirect a jump in mid-air without resetting the position.
  const matrix = new DOMMatrixReadOnly(getComputedStyle(yi).transform);
  const from = {x:matrix.m41,y:matrix.m42,s:Math.hypot(matrix.a,matrix.b)};
  flight?.cancel();
  target?.classList.remove('yi-here');
  target=word;
  const base=launch.getBoundingClientRect(), to=perch(word,base);
  const moving=!immediate && !motionOff.matches;
  yi.style.transform=word?pose(to):'';
  if(word)hero.classList.add('yi-away');
  recall.hidden=!word;
  hero.classList.toggle('yi-flying',moving);
  function land(){
   flight=null;
   hero.classList.remove('yi-flying');
   hero.classList.toggle('yi-away',!!word);
   word?.classList.add('yi-here');
   if(!word && !immediate)speech.textContent=loc(pick(greetings));
   if(!immediate)greet();
   schedule();
  }
  if(!moving){land();return}
  flight=leap(from,to,base);
  flight.onfinish=land;
 }

 // Introduce the interaction once, then choose distinct words for each outing.
 function planTour(){
  const pool=words();
  if(intro) return cn ? [pool[0],pool[2],pool[5]] : [pool[2],pool[1],pool[4]];
  const route=[];
  while(route.length<3)route.push(...pool.splice(Math.floor(Math.random()*pool.length),1));
  return route;
 }
 function schedule(){
  clearTimeout(timer);
  if(paused || motionOff.matches || document.hidden || html.dataset.page!=='paper')return;
  const delay=target ? (tour.length ? 1450 : 2600) : (intro ? 3600 : 8500+Math.random()*4500);
  timer=setTimeout(()=>{
   const r=title.getBoundingClientRect();
   if(r.top<$('#bar').offsetHeight || r.bottom>innerHeight || document.querySelector('dialog[open], #nav.open') || yi.matches(':focus-visible')){
    schedule();return;
   }
   if(!target){tour=planTour();intro=false}
   jump(tour.shift() || null);
  },delay);
 }
 function direct(word){
  intro=false;
  tour=[];
  jump(word);
 }
 title.addEventListener('click',e=>{
  const word=e.target.closest('button');
  if(word)direct(word);
 });
 yi.onclick=()=>direct(pick(words().filter(w=>w!==target)));
 recall.onclick=e=>{
  if(!e.detail)yi.focus({preventScroll:true});
  direct(null);
 };
 function updateAuto(){
  auto.hidden=motionOff.matches;
  auto.setAttribute('aria-pressed',String(!paused));
  auto.title=loc(paused ? ['Resume automatic jumps','继续自动跳跃'] : ['Pause automatic jumps','暂停自动跳跃']);
  auto.setAttribute('aria-label',auto.title);
  auto.innerHTML=icon(paused?'play':'pause');
  hero.classList.toggle('yi-still',paused);
 }
 auto.onclick=()=>{
  paused=!paused;
  updateAuto();
  if(!flight)schedule();
 };

 // A small equalizer occupies the empty orbit and doubles as the return button.
 const sound=$('.yi-sound');
 for(let i=0;i<39;i++){
  const bar=document.createElement('i'), x=(i-19)/19;
  const envelope=(1-x*x)*(.57+.32*Math.cos(10*x)+.11*Math.sin(6*x));
  bar.style.height=(5+95*envelope*(.73+.27*Math.cos(i*2.3)))+'%';
  bar.style.animationDelay=(-i*.19)+'s';
  sound.append(bar);
 }
 hero.addEventListener('pointermove',e=>{
  if(motionOff.matches || e.pointerType==='touch' || flight || paused)return;
  const r=yi.getBoundingClientRect();
  const clamp=v=>Math.max(-1,Math.min(1,v));
  yi.style.setProperty('--look-x',6*clamp((e.clientX-centerX(r))*2/r.width)+'px');
  yi.style.setProperty('--look-y',4*clamp((e.clientY-centerY(r))*2/r.height)+'px');
 });
 hero.addEventListener('pointerleave',()=>{
  for(const prop of ['--look-x','--look-y'])yi.style.removeProperty(prop);
 });
 function reset(){
  tour=[];
  clearTimeout(timer);
  if(html.dataset.page!=='paper'){
   flight?.cancel();flight=null;
   return;
  }
  updateAuto();
  speech.textContent=loc(greetings[0]);
  yi.title=loc(['Jump to another word','跳到另一个词']);
  for(const word of words())word.title=loc(['Bring Xiao Yi here','让小 Yi 跳到这里']);
  jump(null,true);
 }
 document.addEventListener('yimu:chapter',reset);
 document.addEventListener('visibilitychange',schedule);
 motionOff.addEventListener('change',reset);
 // Fonts, zoom and wrapping can all shift the landing point.
 const layout=new ResizeObserver(()=>{
  if(target && html.dataset.page==='paper' && target.isConnected) jump(target,true);
 });
 for(const node of [title,launch,hero])layout.observe(node);
 document.fonts.ready.then(()=>{if(target && html.dataset.page==='paper')jump(target,true)});
 reset();
})();

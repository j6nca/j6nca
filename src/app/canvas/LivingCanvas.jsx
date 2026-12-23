'use client';
import {useEffect,useState,useRef} from 'react';
import {layout,edges,edgePath,worldWidth,worldHeight,mobileSpine,desktopSpine} from './journey';
import {proximity,proximityDistance,ENTER_RANGE,EXIT_RANGE} from './proximity.mjs';
import {content} from './content';
import RackLighting,{nearbyLamps} from './RackLighting';
import CoffeeStation,{coffeeNearby} from './CoffeeStation';
import Props from './Props';
import HelloGlobe from './HelloGlobe';
import MainWord from './MainWord';
import Printer from './Printer';
import CatArt from './CatArt';
import CardBody from './CardBody';
import Sprite from './Sprite';
import {ease,cameraAxis,bounds} from './camera.mjs';
import styles from './canvas.module.css';
export default function LivingCanvas(){
 const [theme,setTheme]=useState('system');
 const [mobile,setMobile]=useState(false);
 const previousMobile=useRef(false);
 useEffect(()=>{const mq=window.matchMedia('(orientation: portrait), (pointer: coarse)');const sync=()=>setMobile(mq.matches);sync();mq.addEventListener('change',sync);return()=>mq.removeEventListener('change',sync)},[]);
 useEffect(()=>{setTheme(localStorage.getItem('canvas-theme')||'system')},[]);
 const viewport=useRef(null),world=useRef(null),player=useRef(null);
 const pos=useRef({x:100,y:1390}),keys=useRef(new Set()),target=useRef(null),stick=useRef({x:0,y:0}),frame=useRef(0),last=useRef(0);
 const [facing,setFacing]=useState('down'),[walking,setWalking]=useState(false),[rolling,setRolling]=useState(false);
 const dodge=useRef(null);
 const direction=useRef('down');
 const [seated,setSeated]=useState(false),seat=useRef(null);
 const camera=useRef({x:0,y:0,z:1.35,follow:true}),cameraFrame=useRef(0);
 const cat=useRef(null),catPos=useRef({x:64,y:1410}),catNap=useRef(false),catHop=useRef(null);
 const [visited,setVisited]=useState([]);
 const cinematicRef=useRef(false);
 const chapters=layout(mobile);
 const visibleChapters=chapters.filter(n=>!n.layoutOnly);
 const nodesRef=useRef(visibleChapters);nodesRef.current=visibleChapters;
 // Only cards have a prompt and panel; main-line stops are just words.
 const cards=visibleChapters.filter(n=>!n.main),cardsRef=useRef(cards);cardsRef.current=cards;
 const spot=useRef('hello-world'); // The main-line stop the visitor was taken to, until they move.
 const nearRef=useRef(null),panelRef=useRef(null);
 const automatic=useRef(false),moved=useRef(false);
 const [litLamps,setLitLamps]=useState('');
 const [coffeeActive,setCoffeeActive]=useState(null);
 const [near,setNear]=useState(null),[selected,setSelected]=useState(null);
 function openNode(id,auto=false){automatic.current=auto;if(!auto){target.current=null;}panelRef.current=id;setSelected(id);setVisited(v=>v.includes(id)?v:[...v,id]);window.history.replaceState(null,'','#'+id)}
 function walkToNode(node){if(!node)return;openNode(node.id);target.current={x:node.x,y:node.y,nodeId:node.id};viewport.current?.dispatchEvent(new Event('canvasmove'))}
 function closeNode(){if(!panelRef.current)return;if(panelElement.current?.contains(document.activeElement))viewport.current?.focus({preventScroll:true});panelRef.current=null;setSelected(null);window.history.replaceState(null,'',window.location.pathname+window.location.search)}
 useEffect(()=>{const sync=()=>{const raw=window.location.hash.slice(1);let id=raw==='resume'?'career':raw==='start'||raw==='about'?'hello-world':raw;if(cardsRef.current.some(n=>n.id===id)){openNode(id);return}panelRef.current=null;setSelected(null);if(/^work-/.test(id)&&Object.prototype.hasOwnProperty.call(content,id))id='career';if(nodesRef.current.some(n=>n.main&&n.id===id)){spot.current=id;placePlayer()}};sync();window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[]);
 const panelElement=useRef(null),returnFocus=useRef(null);
 useEffect(()=>{if(selected){if(automatic.current)return;if(!returnFocus.current)returnFocus.current=document.activeElement;panelElement.current?.focus({preventScroll:true})}else{const previous=returnFocus.current;returnFocus.current=null;if(previous?.isConnected)previous.focus({preventScroll:true});else if(panelElement.current?.contains(document.activeElement))viewport.current?.focus({preventScroll:true})}},[selected]);
 useEffect(()=>{const onKey=e=>{if(e.key==='Escape'){if(target.current?.nodeId)target.current=null;closeNode();}if(e.key.toLowerCase()==='e'&&!panelRef.current&&nearRef.current&&!e.target.closest('input,select,textarea,button,a,[contenteditable]'))openNode(nearRef.current)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[]);
 const width=worldWidth,height=worldHeight;
 useEffect(()=>{
 const p=pos.current;if(previousMobile.current!==mobile&&spot.current)previousMobile.current=mobile;if(previousMobile.current!==mobile){const oldSpine=previousMobile.current?mobileSpine:desktopSpine,newSpine=mobile?mobileSpine:desktopSpine;const offset=p.y-oldSpine;const careerSide=Math.abs(p.x-chapters.find(n=>n.id==='career').x)<Math.abs(p.x-chapters.find(n=>n.id==='projects').x);p.y=Math.max(32,Math.min(height-20,newSpine+(mobile?Math.abs(offset):careerSide?-Math.abs(offset):offset)));previousMobile.current=mobile;} placePlayer();
 },[mobile,height,chapters]);
 // Once the visitor walks off, a main-line hash no longer says where they are. An open panel owns its own hash.
 function leaveSpot(){if(!spot.current)return;spot.current=null;if(window.location.hash&&!panelRef.current)window.history.replaceState(null,'',window.location.pathname+window.location.search)}
 function standAt(stop){return stop.standShort&&viewport.current.clientHeight<400?stop.standShort:stop.stand}
 // Puts the visitor at `spot`, if any, and settles everything that depends on where they are.
 function placePlayer(){
 const p=pos.current,stop=nodesRef.current.find(n=>n.id===spot.current);if(stop)Object.assign(p,standAt(stop));
 dodge.current=null;setRolling(false);target.current=null;seat.current=null;setSeated(false);setCoffeeActive(coffeeNearby(p,nodesRef.current));setLitLamps(nearbyLamps(p,nodesRef.current));const nearby=nearestCard(p,nearRef.current);nearRef.current=nearby;setNear(nearby);
 if(player.current)player.current.style.transform='translate('+p.x+'px,'+p.y+'px)';catNap.current=false;catHop.current=null;if(cat.current){cat.current.dataset.napping='false';cat.current.style.setProperty('--cat-lift','0px')}catPos.current={x:p.x-36,y:p.y+20};if(cat.current)cat.current.style.transform='translate('+catPos.current.x+'px,'+catPos.current.y+'px)';
 markStops(p);if(stop)viewport.current?.dispatchEvent(new Event('camerarecenter'));
 }
 // A word that is nearer than any card keeps that card quiet.
 function nearestCard(p,previous){const id=proximity(p,nodesRef.current,previous);return cardsRef.current.some(n=>n.id===id)?id:null}
 function markStops(p){const id=proximity(p,nodesRef.current.filter(n=>n.main),null);if(id)setVisited(v=>v.includes(id)?v:[...v,id])}
 useEffect(()=>{
 const v=viewport.current,w=world.current,cam=camera.current;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const hello=nodesRef.current.find(n=>n.id==='hello-world');
 // Phones under about 350 px wide zoom out slightly so "Hello" and the globe fit.
 cam.z=window.matchMedia('(orientation: portrait), (pointer: coarse)').matches?Math.min(1.15,v.clientWidth/(hello.right+12)):1.65;
 function paint(){v.style.setProperty('--grid-size',24*cam.z+'px');v.style.setProperty('--grid-x',cam.x+'px');v.style.setProperty('--grid-y',cam.y+'px');w.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.z+')'}
 let sample=null,velocity={x:0,y:0};
 function resetMotion(){sample=null;velocity={x:0,y:0}}
 function visibleWidth(){return v.clientWidth}
 function clamp(){if(!mobile){const pad=v.clientWidth/2;cam.x=Math.max(v.clientWidth-width*cam.z-pad,Math.min(pad,cam.x));cam.y=bounds(cam.y,v.clientHeight,height,cam.z);return}if(cinematicRef.current&&!reduced.matches){cam.x=bounds(cam.x,v.clientWidth,width,cam.z);cam.y=bounds(cam.y,v.clientHeight,height,cam.z);return}cam.x=Math.min(Math.max(0,(v.clientWidth-width*cam.z)/2),Math.max(Math.min(0,v.clientWidth-width*cam.z),cam.x));cam.y=Math.min(Math.max(0,(v.clientHeight-height*cam.z)/2),Math.max(Math.min(0,v.clientHeight-height*cam.z),cam.y))}
 function follow(t){cameraFrame.current=0;if(!cam.follow||seat.current){resetMotion();return}const p=pos.current;if(cinematicRef.current&&!reduced.matches){const dt=sample?Math.max(.001,Math.min(.05,(t-sample.t)/1000)):1/60;const a=ease(9,dt);velocity.x+=((sample?(p.x-sample.x)/dt:0)-velocity.x)*a;velocity.y+=((sample?(p.y-sample.y)/dt:0)-velocity.y)*a;sample={x:p.x,y:p.y,t};const ox=cam.x,oy=cam.y;cam.x=cameraAxis(cam.x,p.x,velocity.x,visibleWidth(),cam.z,dt);cam.y=cameraAxis(cam.y,p.y,velocity.y,v.clientHeight,cam.z,dt);clamp();paint();if(frame.current||Math.abs(velocity.x)+Math.abs(velocity.y)>.15||Math.abs(cam.x-ox)+Math.abs(cam.y-oy)>.1)cameraFrame.current=requestAnimationFrame(follow);else resetMotion();return}resetMotion();const sx=p.x*cam.z+cam.x,sy=p.y*cam.z+cam.y;const usable=visibleWidth();const dx=!mobile?usable/2-sx:sx<usable*.35?usable*.35-sx:sx>usable*.65?usable*.65-sx:0;const dy=sy<v.clientHeight*.35?v.clientHeight*.35-sy:sy>v.clientHeight*.65?v.clientHeight*.65-sy:0;const oldX=cam.x,oldY=cam.y;const factor=reduced.matches?1:.2;cam.x+=Math.abs(dx)<1?dx:dx*factor;cam.y+=Math.abs(dy)<1?dy:dy*factor;clamp();paint();if(frame.current||Math.abs(cam.x-oldX)+Math.abs(cam.y-oldY)>.1)cameraFrame.current=requestAnimationFrame(follow)}
 function wakeCamera(){if(!cameraFrame.current)cameraFrame.current=requestAnimationFrame(follow)}
 // In short windows, shift so the whole stop shows, above the joystick or key hints.
 // Keeps the visitor inside follow()'s 35-65% band, so the camera does not drift back.
 function revealStop(){
  const n=nodesRef.current.find(n=>n.id===spot.current);if(!n)return;
  const h=v.clientHeight,joy=document.getElementById('canvas-joystick').offsetHeight,floor=h-(joy?joy+24:44),y=()=>pos.current.y*cam.z+cam.y;
  cam.y+=Math.max(0,Math.min(-((Math.min(n.top,pos.current.y-60)-12)*cam.z+cam.y),h*.65-y()));
  if(mobile)cam.x+=Math.max(0,Math.min(-((n.left-12)*cam.z+cam.x),v.clientWidth*.65-pos.current.x*cam.z-cam.x));
  cam.y-=Math.max(0,Math.min(n.bottom*cam.z+cam.y-floor,y()-h*.35));
 }
 function recenter(){resetMotion();cam.follow=true;cam.x=visibleWidth()/2-pos.current.x*cam.z;cam.y=v.clientHeight/2-pos.current.y*cam.z;revealStop();clamp();paint();wakeCamera()}
 function scale(z,x=v.clientWidth/2,y=v.clientHeight/2){resetMotion();z=Math.max(.12,Math.min(2,z));cam.x=x-(x-cam.x)*z/cam.z;cam.y=y-(y-cam.y)*z/cam.z;cam.z=z;cam.follow=false;clamp();paint()}
 function wheel(e){e.preventDefault();const r=v.getBoundingClientRect();scale(cam.z*Math.exp(-e.deltaY*.001),e.clientX-r.left,e.clientY-r.top)}
 const pointers=new Map();let dragged=false,travel=0;
 // Links under words can start a drag. They are only captured once dragged, so a plain click still opens them.
 function start(e){const link=!!e.target.closest('[data-word-link]');if(!link&&e.target.closest('button,a'))return;const stop=e.target.closest('[data-stop]')?.dataset.stop;if(e.button!==0&&e.button!==1)return;if(!pointers.size){dragged=false;travel=0}else dragged=true;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,stop,link});if(!link)v.setPointerCapture(e.pointerId)}
 function move(e){const old=pointers.get(e.pointerId);if(!old)return;const next={...old,x:e.clientX,y:e.clientY};travel+=Math.hypot(next.x-old.x,next.y-old.y);if(pointers.size===2){const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1];const a=Math.hypot(old.x-other.x,old.y-other.y),b=Math.hypot(next.x-other.x,next.y-other.y);const r=v.getBoundingClientRect();if(a>0)scale(cam.z*b/a,(next.x+other.x)/2-r.left,(next.y+other.y)/2-r.top);dragged=true}else if(dragged||travel>6){dragged=true;cam.follow=false;resetMotion();cam.x+=next.x-old.x;cam.y+=next.y-old.y;clamp();paint()}if(dragged&&old.link&&!v.hasPointerCapture(e.pointerId))v.setPointerCapture(e.pointerId);pointers.set(e.pointerId,next)}
 function click(e){if(dragged&&e.detail&&e.target.closest('[data-word-link]'))e.preventDefault()}
 function end(e){if(e.type==='lostpointercapture'&&e.target!==v)return;const old=pointers.get(e.pointerId);if(!old)return;pointers.delete(e.pointerId);if(!dragged&&!old.link&&!pointers.size&&e.type==='pointerup'){const stop=nodesRef.current.find(n=>n.id===old.stop),r=w.getBoundingClientRect();target.current=stop?{...standAt(stop)}:{x:Math.max(20,Math.min(width-20,(e.clientX-r.left)/cam.z)),y:Math.max(32,Math.min(height-20,(e.clientY-r.top)/cam.z))};cam.follow=true;v.dispatchEvent(new Event('canvasmove'));wakeCamera()}}
 function resize(){clamp();paint();wakeCamera()}
 v.addEventListener('wheel',wheel,{passive:false});v.addEventListener('pointerdown',start);v.addEventListener('pointermove',move);v.addEventListener('pointerup',end);v.addEventListener('pointercancel',end);v.addEventListener('lostpointercapture',end);v.addEventListener('pointerleave',end);v.addEventListener('click',click);v.addEventListener('camerawake',wakeCamera);v.addEventListener('camerarecenter',recenter);
 // Browsers scroll focused links into view, which would shift the canvas under the camera. Move the camera instead.
 function unscroll(){v.scrollLeft=v.scrollTop=0}
 function reveal(e){if(e.target===v||!e.target.matches(':focus-visible'))return;unscroll();const r=e.target.getBoundingClientRect(),b=v.getBoundingClientRect();if(r.left>=b.left&&r.right<=b.right&&r.top>=b.top&&r.bottom<=b.bottom)return;resetMotion();cam.follow=false;cam.x+=(b.left+b.right-r.left-r.right)/2;cam.y+=(b.top+b.bottom-r.top-r.bottom)/2;clamp();paint()}
 v.addEventListener('scroll',unscroll);v.addEventListener('focusin',reveal);window.addEventListener('resize',resize);recenter();
 return()=>{cancelAnimationFrame(cameraFrame.current);cameraFrame.current=0;v.removeEventListener('wheel',wheel);v.removeEventListener('pointerdown',start);v.removeEventListener('pointermove',move);v.removeEventListener('pointerup',end);v.removeEventListener('pointercancel',end);v.removeEventListener('lostpointercapture',end);v.removeEventListener('pointerleave',end);v.removeEventListener('click',click);v.removeEventListener('camerawake',wakeCamera);v.removeEventListener('camerarecenter',recenter);v.removeEventListener('scroll',unscroll);v.removeEventListener('focusin',reveal);window.removeEventListener('resize',resize)}
 },[width,height,mobile]);
 useEffect(()=>{
 const map={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],arrowup:[0,-1],arrowleft:[-1,0],arrowdown:[0,1],arrowright:[1,0]};
 function updateCat(p,dt,t){
 const el=cat.current,desk=nodesRef.current.find(n=>n.id==='contributions');if(!el||!desk)return false;
 const q=catPos.current,distance=proximityDistance(p,desk);
 const desired=distance<=(catNap.current?EXIT_RANGE:ENTER_RANGE);
 if(desired!==catNap.current){catNap.current=desired;catHop.current={from:{...q},to:desired?{x:desk.x+48,y:desk.y-4.5}:{x:desk.x+48,y:desk.y+48},start:t};}
 const hop=catHop.current;
 if(hop){const u=window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(t-hop.start)/420);q.x=hop.from.x+(hop.to.x-hop.from.x)*u;q.y=hop.from.y+(hop.to.y-hop.from.y)*u;el.style.setProperty('--cat-lift',(-Math.sin(Math.PI*u)*22)+'px');if(u===1)catHop.current=null;}
 else if(!catNap.current){const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d>44){const s=Math.min(d-44,260*dt);q.x+=dx/d*s;q.y+=dy/d*s;if(Math.abs(dx)>1)el.dataset.right=String(dx>0);}}
 el.dataset.napping=String(catNap.current&&!catHop.current);el.dataset.walking=String(!catNap.current&&!hop&&Math.hypot(p.x-q.x,p.y-q.y)>44&&dt>0);el.style.transform='translate('+q.x+'px,'+q.y+'px)';return !!catHop.current;
 }
 function tick(t){
 frame.current=0;const dt=last.current?Math.min((t-last.current)/1000,.05):0;last.current=t;
 const p=pos.current;
 if(dodge.current){
  const move=dodge.current,progress=Math.min(1,(t-move.start)/move.duration),travel=move.distance*(1-Math.pow(1-progress,3));
  p.x=Math.max(20,Math.min(width-20,move.x+move.dx*travel));p.y=Math.max(32,Math.min(height-20,move.y+move.dy*travel));
  moved.current=true;leaveSpot();markStops(p);setWalking(false);
  setCoffeeActive(coffeeNearby(p,nodesRef.current));setLitLamps(nearbyLamps(p,nodesRef.current));
  const nearby=nearestCard(p,nearRef.current);if(nearby!==nearRef.current){nearRef.current=nearby;setNear(nearby)}
  if(player.current)player.current.style.transform='translate('+p.x+'px,'+p.y+'px)';
  updateCat(p,dt,t);
  if(progress>=1){dodge.current=null;setRolling(false);last.current=0;}
  frame.current=requestAnimationFrame(tick);return;
 }
 let x=stick.current.x,y=stick.current.y;
 for(const k of keys.current){x+=map[k][0];y+=map[k][1]}
 let distance=Infinity;let arrived=null;
 if(x||y){target.current=null;}
 else if(target.current){x=target.current.x-p.x;y=target.current.y-p.y;distance=Math.hypot(x,y);if(distance<1){arrived=target.current.nodeId;target.current=null;x=0;y=0}}
 const length=Math.hypot(x,y);
 if(!length){setWalking(false);if(arrived){moved.current=false;openNode(arrived,true);}const hopping=updateCat(p,dt,t);if(cat.current)cat.current.dataset.walking='false';if(moved.current){moved.current=false;const nearby=nearestCard(p,null);nearRef.current=nearby;setNear(nearby);if(nearby&&!panelRef.current)openNode(nearby,true)}const desk=nodesRef.current.find(n=>n.id==='contributions');// Chair center is (48, 60) in the 96×84 desk SVG, rendered at 1.5×.
 if(!seat.current&&desk&&Math.hypot(p.x-desk.x,p.y-(desk.y+27))<=48){seat.current={x:p.x,y:p.y};setSeated(true);setFacing('up');direction.current='up';if(player.current)player.current.style.transform='translate('+desk.x+'px,'+(desk.y+32)+'px)';}if(hopping)frame.current=requestAnimationFrame(tick);else last.current=0;return}
 if(seat.current){seat.current=null;setSeated(false);viewport.current.dispatchEvent(new Event('camerawake'));}
 setWalking(true);
 const step=Math.min(220*dt,distance);const nx=Math.max(20,Math.min(width-20,p.x+x/length*step)),ny=Math.max(32,Math.min(height-20,p.y+y/length*step));if(nx!==p.x||ny!==p.y){moved.current=true;leaveSpot();markStops(p);if(panelRef.current&&!target.current?.nodeId)closeNode()}p.x=nx;p.y=ny;setCoffeeActive(coffeeNearby(p,nodesRef.current));setLitLamps(nearbyLamps(p,nodesRef.current));const nearby=nearestCard(p,nearRef.current);if(nearby!==nearRef.current){nearRef.current=nearby;setNear(nearby)}
 const next=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
 if(direction.current!==next){direction.current=next;setFacing(next)}
 if(player.current)player.current.style.transform='translate('+p.x+'px,'+p.y+'px)';
 updateCat(p,dt,t);
 frame.current=requestAnimationFrame(tick);
 }
 function wake(){camera.current.follow=true;viewport.current.dispatchEvent(new Event('camerawake'));if(!frame.current){last.current=0;setWalking(!dodge.current);frame.current=requestAnimationFrame(tick)}}
 function dodgeRoll(){
  if(dodge.current||panelRef.current)return;
  let dx=stick.current.x,dy=stick.current.y;
  for(const key of keys.current){dx+=map[key][0];dy+=map[key][1]}
  if(!dx&&!dy){const facing={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[direction.current];[dx,dy]=facing}
  const length=Math.hypot(dx,dy);dx/=length;dy/=length;
  const next=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
  direction.current=next;setFacing(next);
  const horizontal=Math.abs(dx)>Math.abs(dy),spin=next==='right'||next==='down'?1:-1;
  const rollStyle=player.current?.style;
  rollStyle?.setProperty('--roll-angle-38',(38*spin)+'deg');
  rollStyle?.setProperty('--roll-angle-152',(152*spin)+'deg');
  rollStyle?.setProperty('--roll-angle-270',(270*spin)+'deg');
  rollStyle?.setProperty('--roll-angle-332',(332*spin)+'deg');
  rollStyle?.setProperty('--roll-angle-360',(360*spin)+'deg');
  rollStyle?.setProperty('--roll-stretch-x',horizontal?'1.38':'.72');
  rollStyle?.setProperty('--roll-stretch-y',horizontal?'.72':'1.38');
  rollStyle?.setProperty('--roll-compress-x',horizontal?'1.16':'.84');
  rollStyle?.setProperty('--roll-compress-y',horizontal?'.84':'1.16');
  rollStyle?.setProperty('--roll-arc-x',horizontal?'0px':(spin*18)+'px');
  rollStyle?.setProperty('--roll-arc-y',horizontal?'-20px':'0px');
  rollStyle?.setProperty('--roll-half-arc-x',horizontal?'0px':(spin*10)+'px');
  rollStyle?.setProperty('--roll-half-arc-y',horizontal?'-11px':'0px');
  rollStyle?.setProperty('--roll-quarter-arc-x',horizontal?'0px':(spin*5)+'px');
  rollStyle?.setProperty('--roll-quarter-arc-y',horizontal?'-6px':'0px');
  const p=pos.current;
  dodge.current={x:p.x,y:p.y,dx,dy,start:performance.now(),duration:420,distance:152};
  target.current=null;
  if(seat.current){seat.current=null;setSeated(false);}
  setRolling(true);setWalking(false);wake();
 }
 function down(e){
  const k=e.key.toLowerCase(),editing=e.target.closest('input,select,textarea,[contenteditable]:not([contenteditable=false])');
  const dodgeKey=e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight';
  if(dodgeKey){
   if(e.repeat||editing||e.target.closest('button,a,[role=button],[role=link]'))return;
   e.preventDefault();dodgeRoll();return;
  }
  if(!Object.prototype.hasOwnProperty.call(map,k)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||editing)return;
  if(k.startsWith('arrow')&&e.target.closest('button,a,[role=button],[role=link]')&&!viewport.current.contains(e.target))return;
  e.preventDefault();keys.current.add(k);if(target.current?.nodeId)closeNode();target.current=null;wake();
 }
 function up(e){if(keys.current.delete(e.key.toLowerCase())&&keys.current.size&&!frame.current)wake()}
 function stop(){keys.current.clear();joyUp();target.current=null;if(dodge.current){dodge.current=null;setRolling(false)}}
 const el=viewport.current;
 function joystick(e){const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const magnitude=Math.max(1,Math.hypot(x,y));stick.current={x:x/magnitude,y:y/magnitude};const travel=Math.max(0,(r.width-34)/2-3);joy.style.setProperty('--joy-x',stick.current.x*travel+'px');joy.style.setProperty('--joy-y',stick.current.y*travel+'px');joy.dataset.active='true';if(target.current?.nodeId)closeNode();target.current=null;wake()}
 const joy=document.getElementById('canvas-joystick');
 function joyDown(e){e.currentTarget.setPointerCapture(e.pointerId);joystick(e)}
 function joyMove(e){if(e.currentTarget.hasPointerCapture(e.pointerId))joystick(e)}
 function joyUp(){stick.current={x:0,y:0};joy.style.setProperty('--joy-x','0px');joy.style.setProperty('--joy-y','0px');joy.dataset.active='false'}
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);el.addEventListener('canvasmove',wake);
 joy.addEventListener('pointerdown',joyDown);joy.addEventListener('pointermove',joyMove);joy.addEventListener('lostpointercapture',joyUp);joy.addEventListener('pointercancel',joyUp);joy.addEventListener('pointerup',joyUp);
 return()=>{cancelAnimationFrame(frame.current);frame.current=0;stop();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',stop);el.removeEventListener('canvasmove',wake);joy.removeEventListener('pointerdown',joyDown);joy.removeEventListener('pointermove',joyMove);joy.removeEventListener('lostpointercapture',joyUp);joy.removeEventListener('pointercancel',joyUp);joy.removeEventListener('pointerup',joyUp)}
 },[width,height]);
 const lastWork=chapters.find(n=>n.id==='work-timeplay');
 const resumeDirection=mobile?1:-1;
 const ordered=cards;
 const selectedIndex=ordered.findIndex(n=>n.id===selected);
 const previous=ordered[selectedIndex-1],next=ordered[selectedIndex+1];
 return <main className={styles.shell} data-theme={theme}>
 <header className={styles.hud}><strong>j6n.</strong></header>
 <div className={styles.viewport} ref={viewport} tabIndex={0} role="region" aria-label="Interactive portfolio canvas. Use arrow keys or WASD to move, Space or Shift to dodge roll, or select a card."><div ref={world} className={styles.world} style={{width,height}}>
 <svg className={styles.edges} width={width} height={height} aria-hidden="true">{edges.map(([a,b])=>{const p=chapters.find(n=>n.id===a),q=chapters.find(n=>n.id===b);return <path key={a+b} data-visited={visited.includes(a)&&visited.includes(b)} d={edgePath(p,q)}/>})}</svg>
 <a href="/resume" className={styles.resumeTail} style={{left:lastWork.x,top:lastWork.y+resumeDirection*27,'--tail-direction':resumeDirection}} aria-label="View full résumé and earlier work experience"><span className={styles.resumeTailLine}/><span className={styles.resumeTailLabel}>More experience ↗</span></a>
 <RackLighting nodes={chapters} active={litLamps}/><CoffeeStation nodes={chapters} active={coffeeActive}/><Props nodes={chapters} seated={seated}/><Printer nodes={chapters}/>{chapters.filter(n=>n.prop).map(n=><button key={n.id} className={styles.deskHit} style={{left:n.x,top:n.y}} aria-label={n.title} onClick={()=>openNode(n.id)}/>)}
 {chapters.filter(n=>!n.prop&&!n.layoutOnly).map(n=>n.id==='hello-world'?<HelloGlobe key={n.id} node={n} theme={theme}/>:n.main?<MainWord key={n.id} node={n}/>:<button key={n.id} className={styles.node} data-branch={!!n.branch} data-category={n.category||undefined} data-near={near===n.id} data-visited={visited.includes(n.id)} style={{left:n.x,top:n.y}} onClick={()=>openNode(n.id)}>{n.category&&<span className={styles.nodeCategory}>{n.category}</span>}<span>{n.title}</span></button>)}
 <div ref={cat} className={styles.cat} style={{transform:'translate('+catPos.current.x+'px,'+catPos.current.y+'px)'}} aria-hidden="true"><CatArt/><span className={styles.sleepZs}>{[0,1,2].map(i=><span key={i} style={{'--z-delay':i*.55+'s'}}>z</span>)}</span><span className={styles.entityTip}>Patches</span></div>
 <div ref={player} className={styles.player} data-seated={seated} data-rolling={rolling} aria-hidden="true"><Sprite sheet="/canvas/avatar.svg" facing={facing} walking={walking}/><span className={styles.entityTip}>Me!</span></div>
 </div></div>{near&&!selected&&!walking&&!rolling&&<button className={styles.prompt} onClick={()=>openNode(near)}>Explore {chapters.find(n=>n.id===near)?.title} · E</button>}{selected&&<aside ref={panelElement} tabIndex={-1} className={styles.panel} aria-labelledby="canvas-panel-title"><div className={styles.panelHeading}><h2 id="canvas-panel-title" aria-live="polite">{content[selected].title}</h2><button aria-label="Close information panel" onClick={()=>{if(target.current?.nodeId)target.current=null;closeNode();viewport.current?.focus({preventScroll:true})}}>×</button></div><div className={styles.panelBody} key={selected}><CardBody card={content[selected]}/></div><nav className={styles.panelNav} aria-label="Journey destinations"><button disabled={!previous} onClick={()=>previous&&walkToNode(previous)} aria-label={previous?`Previous: ${previous.title}`:"Previous destination"}>← Previous</button><span aria-label="Destination position">{selectedIndex+1} / {ordered.length}</span><button disabled={!next} onClick={()=>next&&walkToNode(next)} aria-label={next?`Next: ${next.title}`:"Next destination"}>Next →</button></nav></aside>}<div className={styles.controls}>WASD / arrows · Space or Shift to dodge · click or tap to walk</div><div id="canvas-joystick" className={styles.joystick} aria-hidden="true"><span/></div></main>
}

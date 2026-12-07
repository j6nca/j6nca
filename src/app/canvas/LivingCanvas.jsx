'use client';
import {useEffect,useState,useRef} from 'react';
import {layout,edges,worldWidth,worldHeight,mobileSpine,desktopSpine} from './journey';
import {proximity} from './proximity.mjs';
import {content} from './content';
import Props from './Props';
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
 const pos=useRef({x:100,y:1520}),keys=useRef(new Set()),target=useRef(null),stick=useRef({x:0,y:0}),frame=useRef(0),last=useRef(0);
 const [facing,setFacing]=useState('down'),[walking,setWalking]=useState(false);
 const direction=useRef('down');
 const camera=useRef({x:0,y:0,z:1,follow:true}),cameraFrame=useRef(0);
 const cat=useRef(null),catPos=useRef({x:64,y:1540});
 const [companion,setCompanion]=useState(false),[visited,setVisited]=useState([]);
 const companionRef=useRef(false);companionRef.current=companion;
 const [cinematic,setCinematic]=useState(false);
 const cinematicRef=useRef(false);
 const [zoom,setZoom]=useState(1);
 const chapters=layout(mobile);
 const nodesRef=useRef(chapters);nodesRef.current=chapters;
 const nearRef=useRef(null),panelRef=useRef(null);
 const automatic=useRef(false);
 const [near,setNear]=useState(null),[selected,setSelected]=useState(null);
 function openNode(id,auto=false){automatic.current=auto;if(!auto){target.current=null;}panelRef.current=id;setSelected(id);setVisited(v=>v.includes(id)?v:[...v,id]);window.history.replaceState(null,'','#'+id)}
 function closeNode(){if(!panelRef.current)return;if(panelElement.current?.contains(document.activeElement))viewport.current?.focus({preventScroll:true});panelRef.current=null;setSelected(null);window.history.replaceState(null,'',window.location.pathname+window.location.search)}
 useEffect(()=>{const sync=()=>{const raw=window.location.hash.slice(1);const id=raw==='resume'?'career':raw;if(Object.prototype.hasOwnProperty.call(content,id))openNode(id);else{panelRef.current=null;setSelected(null)}};sync();window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[]);
 const panelElement=useRef(null),returnFocus=useRef(null);
 useEffect(()=>{if(selected){if(automatic.current)return;if(!returnFocus.current)returnFocus.current=document.activeElement;panelElement.current?.focus({preventScroll:true})}else{const previous=returnFocus.current;returnFocus.current=null;if(previous?.isConnected)previous.focus({preventScroll:true});else if(panelElement.current?.contains(document.activeElement))viewport.current?.focus({preventScroll:true})}},[selected]);
 useEffect(()=>{const onKey=e=>{if(e.key==='Escape')closeNode();if(e.key.toLowerCase()==='e'&&!panelRef.current&&nearRef.current&&!e.target.closest('input,select,textarea,button,a,[contenteditable]'))openNode(nearRef.current)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[]);
 const width=worldWidth,height=worldHeight;
 useEffect(()=>{
 const p=pos.current;if(previousMobile.current!==mobile){const oldSpine=previousMobile.current?mobileSpine:desktopSpine,newSpine=mobile?mobileSpine:desktopSpine;const offset=p.y-oldSpine;const careerSide=Math.abs(p.x-980)<Math.abs(p.x-1380);p.y=Math.max(32,Math.min(height-20,newSpine+(mobile?Math.abs(offset):careerSide?-Math.abs(offset):offset)));previousMobile.current=mobile;} target.current=null;const nearby=proximity(p,nodesRef.current,nearRef.current);nearRef.current=nearby;setNear(nearby);
 if(player.current)player.current.style.transform='translate('+p.x+'px,'+p.y+'px)';catPos.current={x:p.x-36,y:p.y+20};if(cat.current)cat.current.style.transform='translate('+catPos.current.x+'px,'+catPos.current.y+'px)';
 },[mobile,height]);
 useEffect(()=>{
 const v=viewport.current,w=world.current,cam=camera.current;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 function paint(){w.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.z+')'}
 let sample=null,velocity={x:0,y:0};
 function resetMotion(){sample=null;velocity={x:0,y:0}}
 function clamp(){if(cinematicRef.current&&!reduced.matches){cam.x=bounds(cam.x,v.clientWidth,width,cam.z);cam.y=bounds(cam.y,v.clientHeight,height,cam.z);return}cam.x=Math.min(Math.max(0,(v.clientWidth-width*cam.z)/2),Math.max(Math.min(0,v.clientWidth-width*cam.z),cam.x));cam.y=Math.min(Math.max(0,(v.clientHeight-height*cam.z)/2),Math.max(Math.min(0,v.clientHeight-height*cam.z),cam.y))}
 function follow(t){cameraFrame.current=0;if(!cam.follow){resetMotion();return}const p=pos.current;if(cinematicRef.current&&!reduced.matches){const dt=sample?Math.max(.001,Math.min(.05,(t-sample.t)/1000)):1/60;const a=ease(9,dt);velocity.x+=((sample?(p.x-sample.x)/dt:0)-velocity.x)*a;velocity.y+=((sample?(p.y-sample.y)/dt:0)-velocity.y)*a;sample={x:p.x,y:p.y,t};const ox=cam.x,oy=cam.y;cam.x=cameraAxis(cam.x,p.x,velocity.x,v.clientWidth,cam.z,dt);cam.y=cameraAxis(cam.y,p.y,velocity.y,v.clientHeight,cam.z,dt);clamp();paint();if(frame.current||Math.abs(velocity.x)+Math.abs(velocity.y)>.15||Math.abs(cam.x-ox)+Math.abs(cam.y-oy)>.1)cameraFrame.current=requestAnimationFrame(follow);else resetMotion();return}resetMotion();const sx=p.x*cam.z+cam.x,sy=p.y*cam.z+cam.y;const dx=sx<v.clientWidth*.35?v.clientWidth*.35-sx:sx>v.clientWidth*.65?v.clientWidth*.65-sx:0;const dy=sy<v.clientHeight*.35?v.clientHeight*.35-sy:sy>v.clientHeight*.65?v.clientHeight*.65-sy:0;const oldX=cam.x,oldY=cam.y;const factor=reduced.matches?1:.2;cam.x+=Math.abs(dx)<1?dx:dx*factor;cam.y+=Math.abs(dy)<1?dy:dy*factor;clamp();paint();if(frame.current||Math.abs(cam.x-oldX)+Math.abs(cam.y-oldY)>.1)cameraFrame.current=requestAnimationFrame(follow)}
 function wakeCamera(){if(!cameraFrame.current)cameraFrame.current=requestAnimationFrame(follow)}
 function recenter(){resetMotion();cam.follow=true;cam.x=v.clientWidth/2-pos.current.x*cam.z;cam.y=v.clientHeight/2-pos.current.y*cam.z;clamp();paint();wakeCamera()}
 function scale(z,x=v.clientWidth/2,y=v.clientHeight/2){resetMotion();z=Math.max(.12,Math.min(2,z));cam.x=x-(x-cam.x)*z/cam.z;cam.y=y-(y-cam.y)*z/cam.z;cam.z=z;cam.follow=false;clamp();paint();setZoom(z)}
 function wheel(e){e.preventDefault();const r=v.getBoundingClientRect();scale(cam.z*Math.exp(-e.deltaY*.001),e.clientX-r.left,e.clientY-r.top)}
 const pointers=new Map();let dragged=false,travel=0;
 function start(e){if(e.target.closest('button,a'))return;if(e.button!==0&&e.button!==1)return;if(!pointers.size){dragged=false;travel=0}else dragged=true;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});v.setPointerCapture(e.pointerId)}
 function move(e){const old=pointers.get(e.pointerId);if(!old)return;const next={x:e.clientX,y:e.clientY};travel+=Math.hypot(next.x-old.x,next.y-old.y);if(pointers.size===2){const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1];const a=Math.hypot(old.x-other.x,old.y-other.y),b=Math.hypot(next.x-other.x,next.y-other.y);const r=v.getBoundingClientRect();if(a>0)scale(cam.z*b/a,(next.x+other.x)/2-r.left,(next.y+other.y)/2-r.top);dragged=true}else if(dragged||travel>6){dragged=true;cam.follow=false;resetMotion();cam.x+=next.x-old.x;cam.y+=next.y-old.y;clamp();paint()}pointers.set(e.pointerId,next)}
 function end(e){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(!dragged&&!pointers.size&&e.type==='pointerup'){const r=w.getBoundingClientRect();target.current={x:Math.max(20,Math.min(width-20,(e.clientX-r.left)/cam.z)),y:Math.max(32,Math.min(height-20,(e.clientY-r.top)/cam.z))};cam.follow=true;v.dispatchEvent(new Event('canvasmove'));wakeCamera()}}
 function overview(){scale(Math.min(v.clientWidth/width,v.clientHeight/height));cam.x=(v.clientWidth-width*cam.z)/2;cam.y=(v.clientHeight-height*cam.z)/2;paint()}
 function resize(){clamp();paint();wakeCamera()}
 const buttons=[['canvas-cinematic',()=>{cinematicRef.current=!cinematicRef.current;setCinematic(cinematicRef.current);resetMotion();wakeCamera()}],['canvas-recenter',recenter],['canvas-overview',overview],['canvas-plus',()=>scale(cam.z*1.2)],['canvas-minus',()=>scale(cam.z/1.2)]];
 buttons.forEach(([id,fn])=>document.getElementById(id).addEventListener('click',fn));
 v.addEventListener('wheel',wheel,{passive:false});v.addEventListener('pointerdown',start);v.addEventListener('pointermove',move);v.addEventListener('pointerup',end);v.addEventListener('pointercancel',end);v.addEventListener('lostpointercapture',end);v.addEventListener('camerawake',wakeCamera);window.addEventListener('resize',resize);recenter();
 return()=>{cancelAnimationFrame(cameraFrame.current);cameraFrame.current=0;buttons.forEach(([id,fn])=>document.getElementById(id)?.removeEventListener('click',fn));v.removeEventListener('wheel',wheel);v.removeEventListener('pointerdown',start);v.removeEventListener('pointermove',move);v.removeEventListener('pointerup',end);v.removeEventListener('pointercancel',end);v.removeEventListener('lostpointercapture',end);v.removeEventListener('camerawake',wakeCamera);window.removeEventListener('resize',resize)}
 },[width,height,mobile]);
 useEffect(()=>{
 const map={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],arrowup:[0,-1],arrowleft:[-1,0],arrowdown:[0,1],arrowright:[1,0]};
 function tick(t){
 frame.current=0;const dt=last.current?Math.min((t-last.current)/1000,.05):0;last.current=t;
 let x=stick.current.x,y=stick.current.y;
 for(const k of keys.current){x+=map[k][0];y+=map[k][1]}
 const p=pos.current;let distance=Infinity;
 if(x||y){target.current=null;}
 else if(target.current){x=target.current.x-p.x;y=target.current.y-p.y;distance=Math.hypot(x,y);if(distance<1){target.current=null;x=0;y=0}}
 const length=Math.hypot(x,y);
 if(!length){last.current=0;setWalking(false);return}
 const step=Math.min(220*dt,distance);const nx=Math.max(20,Math.min(width-20,p.x+x/length*step)),ny=Math.max(32,Math.min(height-20,p.y+y/length*step));p.x=nx;p.y=ny;const nearby=proximity(p,nodesRef.current,nearRef.current);if(nearby!==nearRef.current){nearRef.current=nearby;setNear(nearby);if(nearby)openNode(nearby,true)}
 const next=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
 if(direction.current!==next){direction.current=next;setFacing(next)}
 if(player.current)player.current.style.transform='translate('+p.x+'px,'+p.y+'px)';
 if(companionRef.current&&cat.current){const q=catPos.current,dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d>44){const s=Math.min(d-44,260*dt);q.x+=dx/d*s;q.y+=dy/d*s;}cat.current.style.transform='translate('+q.x+'px,'+q.y+'px)';}
 frame.current=requestAnimationFrame(tick);
 }
 function wake(){camera.current.follow=true;viewport.current.dispatchEvent(new Event('camerawake'));if(!frame.current){last.current=0;setWalking(true);frame.current=requestAnimationFrame(tick)}}
 function down(e){const k=e.key.toLowerCase();if(!Object.prototype.hasOwnProperty.call(map,k)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('input,select,textarea,[contenteditable]:not([contenteditable=false])'))return;if(k.startsWith('arrow')&&e.target.closest('button,a,[role=button],[role=link]')&&!viewport.current.contains(e.target))return;e.preventDefault();keys.current.add(k);target.current=null;wake()}
 function up(e){if(keys.current.delete(e.key.toLowerCase())&&keys.current.size&&!frame.current)wake()}
 function stop(){keys.current.clear();joyUp();target.current=null}
 const el=viewport.current;
 function joystick(e){const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const magnitude=Math.max(1,Math.hypot(x,y));stick.current={x:x/magnitude,y:y/magnitude};const travel=Math.max(0,(r.width-34)/2-3);joy.style.setProperty('--joy-x',stick.current.x*travel+'px');joy.style.setProperty('--joy-y',stick.current.y*travel+'px');joy.dataset.active='true';target.current=null;wake()}
 const joy=document.getElementById('canvas-joystick');
 function joyDown(e){e.currentTarget.setPointerCapture(e.pointerId);joystick(e)}
 function joyMove(e){if(e.currentTarget.hasPointerCapture(e.pointerId))joystick(e)}
 function joyUp(){stick.current={x:0,y:0};joy.style.setProperty('--joy-x','0px');joy.style.setProperty('--joy-y','0px');joy.dataset.active='false'}
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);el.addEventListener('canvasmove',wake);
 joy.addEventListener('pointerdown',joyDown);joy.addEventListener('pointermove',joyMove);joy.addEventListener('lostpointercapture',joyUp);joy.addEventListener('pointercancel',joyUp);joy.addEventListener('pointerup',joyUp);
 return()=>{cancelAnimationFrame(frame.current);frame.current=0;stop();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',stop);document.removeEventListener('visibilitychange',stop);el.removeEventListener('canvasmove',wake);joy.removeEventListener('pointerdown',joyDown);joy.removeEventListener('pointermove',joyMove);joy.removeEventListener('lostpointercapture',joyUp);joy.removeEventListener('pointercancel',joyUp);joy.removeEventListener('pointerup',joyUp)}
 },[width,height]);
 const ordered=chapters;
 const selectedIndex=ordered.findIndex(n=>n.id===selected);
 const previous=ordered[selectedIndex-1],next=ordered[selectedIndex+1];
 return <main className={styles.shell} data-theme={theme}>
 <header className={styles.hud}><strong>j6n.</strong><a className={styles.readLink} href="/portfolio">Read portfolio</a><div className={styles.hudSettings}><label>Explore <select aria-label="Jump to destination" value={selected||""} onChange={e=>e.target.value?openNode(e.target.value):closeNode()}><option value="">Choose destination</option>{chapters.map(n=><option key={n.id} value={n.id}>{n.title}</option>)}</select></label><label>Theme <select value={theme} onChange={e=>{setTheme(e.target.value);localStorage.setItem('canvas-theme',e.target.value)}}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label><button aria-pressed={companion} onClick={()=>{catPos.current={x:Math.max(16,pos.current.x-36),y:Math.min(height-16,pos.current.y+20)};setCompanion(v=>!v)}}>Cat {companion?"on":"off"}</button><button id="canvas-cinematic" aria-pressed={cinematic}>Camera: {cinematic?"Cinematic":"Classic"}</button><button id="canvas-recenter">Recenter</button><button id="canvas-overview">Overview</button><button id="canvas-minus" aria-label="Zoom out">−</button><span>{Math.round(zoom*100)}%</span><button id="canvas-plus" aria-label="Zoom in">+</button></div></header>
 <div className={styles.viewport} ref={viewport} tabIndex={0} role="region" aria-label="Interactive portfolio canvas. Use arrow keys or WASD to move, or select a destination."><div ref={world} className={styles.world} style={{width,height}}>
 <svg className={styles.edges} width={width} height={height} aria-hidden="true">{edges.map(([a,b])=>{const p=chapters.find(n=>n.id===a),q=chapters.find(n=>n.id===b);return <path key={a+b} data-visited={visited.includes(a)&&visited.includes(b)} d={'M'+p.x+' '+p.y+' L'+q.x+' '+q.y}/>})}</svg>
 <Props nodes={chapters} portrait={false} near={near}/>
 {chapters.map(n=><button key={n.id} className={styles.node} data-branch={!!n.branch} data-near={near===n.id} data-visited={visited.includes(n.id)} style={{left:n.x,top:n.y}} onClick={()=>openNode(n.id)}>{n.title}</button>)}
 <div ref={cat} className={styles.cat} hidden={!companion} style={{transform:'translate('+catPos.current.x+'px,'+catPos.current.y+'px)'}} aria-hidden="true"><svg viewBox="0 0 20 16" shapeRendering="crispEdges"><path d="M3 4V0h3v3h5V0h3v5h2v8H3z M16 9h3V5h1v7h-4z" fill="#bd906b"/><path d="M5 6h2v2H5z M10 6h2v2h-2z" fill="#37434b"/><path d="M5 13h3v3H5z M11 13h3v3h-3z" fill="#8b624a"/></svg></div>
 <div ref={player} className={styles.player} aria-hidden="true"><Sprite sheet="/canvas/avatar.svg" facing={facing} walking={walking}/></div>
 </div></div>{near&&!selected&&<button className={styles.prompt} onClick={()=>openNode(near)}>Explore {chapters.find(n=>n.id===near)?.title} · E</button>}{selected&&<aside ref={panelElement} tabIndex={-1} className={styles.panel} aria-labelledby="canvas-panel-title"><div className={styles.panelHeading}><h2 id="canvas-panel-title" aria-live="polite">{content[selected].title}</h2><button aria-label="Close information panel" onClick={()=>{closeNode();viewport.current?.focus({preventScroll:true})}}>×</button></div><div className={styles.panelBody} key={selected}><p>{content[selected].text}</p>{content[selected].projects?.map(([name,description,url])=><a key={name} className={styles.project} href={url}><strong>{name} ↗</strong><span>{description}</span></a>)}<div className={styles.links}>{content[selected].links?.map(([label,url])=><a key={url} href={url}>{label} ↗</a>)}</div></div><nav className={styles.panelNav} aria-label="Journey destinations"><button disabled={!previous} onClick={()=>previous&&openNode(previous.id)} aria-label={previous?`Previous: ${previous.title}`:"Previous destination"}>← Previous</button><span aria-label="Destination position">{selectedIndex+1} / {ordered.length}</span><button disabled={!next} onClick={()=>next&&openNode(next.id)} aria-label={next?`Next: ${next.title}`:"Next destination"}>Next →</button></nav></aside>}<div className={styles.controls}>WASD / arrows · click or tap to walk</div><div id="canvas-joystick" className={styles.joystick} aria-hidden="true"><span/></div></main>
}

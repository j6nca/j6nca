import {useEffect,useRef} from 'react';
import {helloGlobe} from './journey';
import {landParticles,rotation,spring} from './globe.mjs';
import styles from './canvas.module.css';

const {r:R}=helloGlobe,SIZE=2*R+64,C=SIZE/2; // Margin leaves room for scattered particles.
// Look and feel knobs. Colors are the --globe-* variables in canvas.module.css.
const TUNE={
 start:-72, // Longitude facing the viewer on load, and in the reduced-motion still.
 speed:9, // Idle spin, degrees per second.
 dot:1.75,farDot:.75, // Particle radii for near-side and far-side land.
 reach:30,push:2600, // Pointer scatter radius and strength.
 face:.8, // Face scale.
};
const BIOMES=['ice','forest','grass','sand'];

function drawFace(ctx,colors,{happy,blink,look}){
 const eye=R*.29,y=-R*.06;
 ctx.lineCap='round';ctx.lineJoin='round';
 const mouth=()=>{ctx.beginPath();if(happy){ctx.moveTo(-15,13);ctx.quadraticCurveTo(0,16,15,13);ctx.bezierCurveTo(14,33,-14,33,-15,13);ctx.closePath()}else{ctx.moveTo(-12,14);ctx.quadraticCurveTo(0,27,12,14)}};
 const eyes=grow=>{for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*eye,y,7+grow,Math.max(1.4,9.5*blink)+grow,0,0,Math.PI*2);ctx.fill()}};
 const cheeks=grow=>{for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*(eye+13),y+15,6.5+grow,4.2+grow,0,0,Math.PI*2);ctx.fill()}};
 // Sticker-like halo keeps the face readable over any continent.
 ctx.fillStyle=ctx.strokeStyle=colors.halo;eyes(3);cheeks(2);ctx.lineWidth=happy?6:10;mouth();if(happy)ctx.fill();ctx.stroke();
 ctx.fillStyle=colors.cheek;cheeks(0);
 ctx.fillStyle=ctx.strokeStyle=colors.face;eyes(0);
 ctx.lineWidth=4.2;mouth();
 if(happy){
  ctx.fill();ctx.save();ctx.clip();ctx.fillStyle=colors.tongue;ctx.beginPath();ctx.ellipse(0,30,9,7,0,0,Math.PI*2);ctx.fill();ctx.restore();
 }else ctx.stroke();
 if(blink>.5){ctx.fillStyle=colors.glint;for(const s of [-1,1]){ctx.beginPath();ctx.arc(s*eye+look.x*2.6-1,y+look.y*3-2.6,2.7,0,Math.PI*2);ctx.fill()}}
}

export default function HelloGlobe({node,theme,visited,onOpen}){
 const canvas=useRef(null),press=useRef(null);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');if(!ctx)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),dark=window.matchMedia('(prefers-color-scheme: dark)');
  const particles=landParticles();
  const look={x:0,y:0};
  let colors,lon=TUNE.start,frame=0,last=0,clock=0,visible=false,cursor=null;
  function readColors(){
   const css=getComputedStyle(el),get=name=>css.getPropertyValue('--globe-'+name).trim();
   colors={face:get('face'),halo:css.getPropertyValue('--bg').trim(),cheek:get('cheek'),tongue:get('tongue'),glint:get('glint'),far:get('far'),lit:BIOMES.map(get),shade:BIOMES.map(b=>get(b+'-shade'))};
  }
  function resize(){
   // The world zooms up to 2x through a CSS transform, so render above CSS resolution.
   const ratio=Math.min(4,(window.devicePixelRatio||1)*2),size=Math.round(SIZE*ratio);
   if(el.width!==size)el.width=el.height=size;
   draw(0);
  }
  function localPointer(){
   if(!cursor)return null;
   const box=el.getBoundingClientRect(),k=SIZE/box.width;
   return {x:(cursor.x-box.left)*k-C,y:(cursor.y-box.top)*k-C};
  }
  function draw(dt){
   const turn=rotation(lon),pointer=dt?localPointer():null;
   const far=new Path2D(),lit=BIOMES.map(()=>new Path2D()),shade=BIOMES.map(()=>new Path2D());
   for(const p of particles){
    const v=turn(p),x=v.x*R,y=-v.y*R;
    if(dt)spring(p,x,y,pointer,dt,TUNE.reach,TUNE.push);
    const px=x+p.ox,py=y+p.oy,front=v.z>0;
    const size=front?TUNE.dot*(.62+.38*v.z):TUNE.farDot;
    // A hard-edged shadow crescent, rather than a gradient, gives the flat look.
    const path=front?(v.x*.62-v.y*.5+v.z*-.6>.12?shade:lit)[BIOMES.indexOf(p.biome)]:far;
    path.moveTo(px+size,py);path.arc(px,py,size,0,Math.PI*2);
   }
   const k=el.width/SIZE;
   ctx.setTransform(k,0,0,k,C*k,C*k);ctx.clearRect(-C,-C,SIZE,SIZE);
   ctx.fillStyle=colors.far;ctx.fill(far);
   BIOMES.forEach((_,i)=>{ctx.fillStyle=colors.lit[i];ctx.fill(lit[i]);ctx.fillStyle=colors.shade[i];ctx.fill(shade[i])});
   const aim=pointer?Math.max(60,Math.hypot(pointer.x,pointer.y)):1,ease=1-Math.exp(-8*dt);
   look.x+=((pointer?pointer.x/aim:0)-look.x)*ease;look.y+=((pointer?pointer.y/aim:0)-look.y)*ease;
   const phase=clock%4.6,blink=phase>4.4?Math.abs(phase-4.5)*10:1;
   ctx.scale(TUNE.face,TUNE.face);
   drawFace(ctx,colors,{happy:!!pointer&&Math.hypot(pointer.x,pointer.y)<R,blink,look});
  }
  function tick(t){
   const dt=last?Math.min((t-last)/1000,1/30):1/60;last=t;clock+=dt;
   lon=(lon-TUNE.speed*dt)%360;draw(dt);frame=requestAnimationFrame(tick);
  }
  function sync(){
   const run=visible&&!document.hidden&&!reduced.matches;
   if(run&&!frame){last=0;frame=requestAnimationFrame(tick)}
   else if(!run&&frame){cancelAnimationFrame(frame);frame=0}
  }
  function motion(){
   if(reduced.matches){lon=TUNE.start;clock=0;look.x=look.y=0;for(const p of particles)p.ox=p.oy=p.vx=p.vy=0;draw(0)}
   sync();
  }
  function recolor(){readColors();draw(0)}
  function track(e){cursor={x:e.clientX,y:e.clientY}}
  function release(e){if(e.type==='pointercancel'||e.pointerType!=='mouse')cursor=null}
  function leave(){cursor=null}
  const seen=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  readColors();resize();seen.observe(el);
  window.addEventListener('pointermove',track,{passive:true});window.addEventListener('pointerdown',track,{passive:true});
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  document.documentElement.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);
  window.addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',motion);dark.addEventListener('change',recolor);
  return()=>{
   cancelAnimationFrame(frame);seen.disconnect();
   window.removeEventListener('pointermove',track);window.removeEventListener('pointerdown',track);
   window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);
   document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('blur',leave);
   window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync);
   reduced.removeEventListener('change',motion);dark.removeEventListener('change',recolor);
  };
 },[theme]);
 // Playing with the particles by dragging should not also open the panel.
 function click(e){const p=press.current;press.current=null;if(e.detail&&p&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>6)return;onOpen()}
 return <>
 <span className={styles.helloPort} data-visited={visited} style={{left:node.port,top:node.y}} aria-hidden="true"/>
 <button type="button" className={styles.hello} aria-label="Hello World" style={{left:node.x+helloGlobe.left,top:node.y-R,width:helloGlobe.x+R-helloGlobe.left,height:2*R}} onPointerDown={e=>{press.current={x:e.clientX,y:e.clientY}}} onClick={click}>
 <svg className={styles.helloWord} viewBox="0 0 135 60" aria-hidden="true"><path d="M6 6V54M6 30H28M28 6V54M40 39H66A13 15 0 1 0 62 50M79 6V54M93 6V54"/><ellipse cx="117" cy="39" rx="13" ry="15"/></svg>
 <canvas ref={canvas} className={styles.helloGlobe} style={{width:SIZE,height:SIZE}} aria-hidden="true"/>
 </button>
 </>;
}

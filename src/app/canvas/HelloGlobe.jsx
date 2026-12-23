import {useEffect,useRef} from 'react';
import {helloGlobe} from './journey';
import {landParticles,rotation,spring} from './globe.mjs';
import styles from './canvas.module.css';

const {r:R}=helloGlobe,SIZE=2*R+64,C=SIZE/2; // Margin leaves room for scattered particles.
// Look and feel knobs. Colors are the --globe-* variables in canvas.module.css.
const TUNE={
 start:-72, // Longitude facing the viewer on load, and in the reduced-motion still.
 speed:9, // Idle spin, degrees per second.
 dot:2.35, // Land dot radius. Dot count is set by scripts/build-globe-land.mjs.
 reach:30,push:2600, // Pointer scatter radius and strength.
 eyeX:.36,eyeY:.11,eye:.065, // Eye offset from the globe center and radius, in globe radii.
 smile:.12,smileY:.07,stroke:.042, // Smile radius, height and line width, in globe radii.
};

// Land dots shrink away around the eyes and smile so the face stays readable.
function clearance(x,y){
 const eyes=Math.hypot(Math.abs(x)-TUNE.eyeX*R,y-TUNE.eyeY*R)-TUNE.eye*R;
 const smile=Math.hypot(x,y-(TUNE.smileY+TUNE.smile*.7)*R)-TUNE.smile*R;
 return Math.max(0,Math.min(1,(Math.min(eyes,smile)-2)/5));
}
function drawFace(ctx,color,blink){
 ctx.fillStyle=ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineWidth=TUNE.stroke*R;
 for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*TUNE.eyeX*R,TUNE.eyeY*R,TUNE.eye*R,TUNE.eye*R*blink,0,0,Math.PI*2);ctx.fill()}
 ctx.beginPath();ctx.arc(0,TUNE.smileY*R,TUNE.smile*R,.2*Math.PI,.8*Math.PI);ctx.stroke();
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
   const css=getComputedStyle(el),get=name=>css.getPropertyValue(name).trim();
   colors={face:get('--ink'),land:get('--globe-land'),ice:get('--globe-ice')};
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
   const aim=pointer?Math.max(R,Math.hypot(pointer.x,pointer.y)):1,ease=1-Math.exp(-8*dt);
   look.x+=((pointer?pointer.x/aim*3.5:0)-look.x)*ease;look.y+=((pointer?pointer.y/aim*3:0)-look.y)*ease;
   const land=new Path2D(),ice=new Path2D();
   for(const p of particles){
    const v=turn(p),x=v.x*R,y=-v.y*R;
    if(dt)spring(p,x,y,pointer,dt,TUNE.reach,TUNE.push);
    if(v.z<=0)continue; // Far-side land stays hidden.
    const px=x+p.ox,py=y+p.oy;
    // Dots are one size, growing in at the horizon so they do not pop.
    const size=TUNE.dot*Math.min(1,v.z*8)*clearance(px-look.x,py-look.y);
    if(size<.1)continue;
    const path=p.ice?ice:land;path.moveTo(px+size,py);path.arc(px,py,size,0,Math.PI*2);
   }
   const k=el.width/SIZE;
   ctx.setTransform(k,0,0,k,C*k,C*k);ctx.clearRect(-C,-C,SIZE,SIZE);
   ctx.fillStyle=colors.land;ctx.fill(land);ctx.fillStyle=colors.ice;ctx.fill(ice);
   const phase=clock%4.6,blink=phase>4.4?Math.max(.12,Math.abs(phase-4.5)*10):1;
   ctx.translate(look.x,look.y);drawFace(ctx,colors.face,blink);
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

import {useEffect,useRef} from 'react';
import {helloGlobe} from './journey';
import {landParticles,rotation,settle,spring,waterParticles} from './globe.mjs';
import styles from './canvas.module.css';

const {r:R}=helloGlobe,SIZE=2*R+64,C=SIZE/2,UNIT=R/150; // Margin leaves room for scattered particles.
// Look and feel knobs. Colors are the --globe-* variables in canvas.module.css.
const TUNE={
 start:-72, // Longitude facing the viewer on load, and in the reduced-motion still.
 speed:9, // Idle spin, degrees per second.
 // Particle sizes, jitter and drift are for a globe of radius 150. Land shapes and dot spacing are in continents.mjs.
 puffs:2400,specks:500, // Blurred water puffs over the whole globe, and fine specks over the ocean.
 drift:1.6, // How far water wanders.
 glow:8,glowGrow:9, // Land glow radius at the horizon, and how much it grows facing the viewer.
 glowEvery:3, // Only every third dot glows, three times as strongly. It looks the same and is much cheaper.
 glowAlpha:{lighter:.033,'source-over':.03}, // Strength per dot, by the theme's --globe-blend.
 dot:.45,dotGrow:.75,jitter:2.2, // Land speck radius, growth facing the viewer, and scatter from the grid.
 land:{reach:30,push:2600,pull:110,drag:11}, // Pointer scatter; see spring() in globe.mjs.
 puff:{reach:31,push:1600,pull:72,drag:7.7},
 speck:{reach:31,push:3600,pull:72,drag:7.7},
 eyeX:.35,eyeY:.222,eye:.062, // Eye offset from the globe center and radius, in globe radii.
 smile:.12,smileBottom:1/3,stroke:.042, // Smile radius, lowest point and line width, in globe radii.
};

// Blurred particles have no fine detail, so they are drawn small and scaled up. This keeps them cheap.
const HAZE_RATIO=2;
function layer(size){const el=document.createElement('canvas');el.width=el.height=size;return el}
function blurredDot(rgb){
 const el=layer(64),ctx=el.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32);
 fade.addColorStop(0,`rgba(${rgb},1)`);fade.addColorStop(.45,`rgba(${rgb},.45)`);fade.addColorStop(1,`rgba(${rgb},0)`);
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64);return el;
}
// Collects round specks and fills them in a few passes of similar opacity.
function speckBatch(){
 const paths=[];
 return {
  add(x,y,r,alpha){const i=Math.round(alpha*10),path=paths[i]||=new Path2D();path.moveTo(x+r,y);path.arc(x,y,r,0,Math.PI*2)},
  fill(ctx,color){ctx.fillStyle=color;paths.forEach((path,i)=>{ctx.globalAlpha=i/10;ctx.fill(path)});ctx.globalAlpha=1}
 };
}
function drawFace(ctx,color,blink){
 ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=TUNE.stroke*R;ctx.lineCap='round';
 for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*TUNE.eyeX*R,TUNE.eyeY*R,TUNE.eye*R,TUNE.eye*R*blink,0,0,Math.PI*2);ctx.fill()}
 ctx.beginPath();ctx.arc(0,(TUNE.smileBottom-TUNE.smile-TUNE.stroke/2)*R,TUNE.smile*R,.2*Math.PI,.8*Math.PI);ctx.stroke();
}

export default function HelloGlobe({node,theme,visited,onOpen}){
 const canvas=useRef(null);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');if(!ctx)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),dark=window.matchMedia('(prefers-color-scheme: dark)');
  const land=landParticles(),water=waterParticles(TUNE.puffs,TUNE.specks);
  const haze=layer(SIZE*HAZE_RATIO),hazeCtx=haze.getContext('2d');
  const look={x:0,y:0};
  let colors,lon=TUNE.start,frame=0,last=0,clock=0,visible=false,cursor=null;
  function readColors(){
   const css=getComputedStyle(el),get=name=>css.getPropertyValue(name).trim();
   colors={face:get('--globe-face'),land:get('--globe-land'),speck:get('--globe-speck'),puff:blurredDot(get('--globe-haze')),glow:blurredDot(get('--globe-glow')),blend:get('--globe-blend')};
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
  // Draws one blurred layer through `paint`, then lays it over the globe.
  function blurred(blend,paint){
   hazeCtx.setTransform(1,0,0,1,0,0);hazeCtx.globalAlpha=1;hazeCtx.globalCompositeOperation='source-over';hazeCtx.clearRect(0,0,haze.width,haze.height);
   hazeCtx.setTransform(HAZE_RATIO,0,0,HAZE_RATIO,C*HAZE_RATIO,C*HAZE_RATIO);hazeCtx.globalCompositeOperation=blend;
   paint((sprite,x,y,r,alpha)=>{hazeCtx.globalAlpha=alpha;hazeCtx.drawImage(sprite,x-r,y-r,r*2,r*2)});
   ctx.globalCompositeOperation=blend;ctx.drawImage(haze,-C,-C,SIZE,SIZE);ctx.globalCompositeOperation='source-over';
  }
  function drawWater(turn,pointer,dt){
   const specks=speckBatch();
   blurred('source-over',stamp=>{
    for(const p of water){
     const v=turn(p);
     if(v.z<=0){settle(p);continue}
     const wander=Math.sin(clock*.6+p.phase)*TUNE.drift*UNIT,x=v.x*R+wander,y=-v.y*R+wander*.6;
     if(dt)spring(p,x,y,pointer,dt,p.puff?TUNE.puff:TUNE.speck);
     const alpha=p.alpha*Math.min(1,v.z*3.5)*(p.puff?.3+v.z*.9:.8); // Thins out into a soft edge.
     if(p.puff)stamp(colors.puff,x+p.ox,y+p.oy,p.size*UNIT,alpha);else specks.add(x+p.ox,y+p.oy,p.size*UNIT,alpha);
    }
   });
   specks.fill(ctx,colors.speck);
  }
  function drawLand(turn,pointer,dt){
   const specks=speckBatch();
   blurred(colors.blend,stamp=>{
    land.forEach((p,i)=>{
     const v=turn(p);
     if(v.z<=0){settle(p);return} // Far-side land stays hidden.
     const x=v.x*R,y=-v.y*R;
     if(dt)spring(p,x,y,pointer,dt,TUNE.land);
     if(i%TUNE.glowEvery===0)stamp(colors.glow,x+p.ox,y+p.oy,(TUNE.glow+TUNE.glowGrow*v.z)*UNIT,TUNE.glowAlpha[colors.blend]*TUNE.glowEvery*(.3+.7*v.z));
     specks.add(x+p.ox+p.jitterX*TUNE.jitter*UNIT,y+p.oy+p.jitterY*TUNE.jitter*UNIT,(TUNE.dot+TUNE.dotGrow*v.z)*UNIT*p.scale,(.3+.55*Math.min(1,v.z*2))*(p.scale>1?1:.6));
    });
   });
   specks.fill(ctx,colors.land);
  }
  function draw(dt){
   const turn=rotation(lon),pointer=dt?localPointer():null;
   const aim=pointer?Math.max(R,Math.hypot(pointer.x,pointer.y)):1,ease=1-Math.exp(-8*dt);
   look.x+=((pointer?pointer.x/aim*3.5:0)-look.x)*ease;look.y+=((pointer?pointer.y/aim*3:0)-look.y)*ease;
   const k=el.width/SIZE;
   ctx.setTransform(k,0,0,k,C*k,C*k);ctx.clearRect(-C,-C,SIZE,SIZE);
   drawWater(turn,pointer,dt);drawLand(turn,pointer,dt);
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
   if(reduced.matches){lon=TUNE.start;clock=0;look.x=look.y=0;land.forEach(settle);water.forEach(settle);draw(0)}
   sync();
  }
  function recolor(){readColors();draw(0)}
  // The info panel and prompt sit outside the canvas viewport, so a pointer over them does not count.
  const viewport=el.closest('[role=region]');
  function track(e){cursor=viewport.contains(e.target)?{x:e.clientX,y:e.clientY}:null}
  function release(e){if(e.type==='pointercancel'||e.pointerType!=='mouse')cursor=null}
  function leave(){cursor=null}
  const seen=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  readColors();resize();seen.observe(el);
  window.addEventListener('pointermove',track,{passive:true});window.addEventListener('pointerover',track,{passive:true});window.addEventListener('pointerdown',track,{passive:true});
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  document.documentElement.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);
  window.addEventListener('resize',resize);document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',motion);dark.addEventListener('change',recolor);
  return()=>{
   cancelAnimationFrame(frame);seen.disconnect();
   window.removeEventListener('pointermove',track);window.removeEventListener('pointerover',track);window.removeEventListener('pointerdown',track);
   window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);
   document.documentElement.removeEventListener('pointerleave',leave);window.removeEventListener('blur',leave);
   window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',sync);
   reduced.removeEventListener('change',motion);dark.removeEventListener('change',recolor);
  };
 },[theme]);
 return <>
 <span className={styles.helloPort} data-visited={visited} style={{left:node.port,top:node.y}} aria-hidden="true"/>
 <button type="button" className={styles.hello} aria-label="Hello World" style={{left:node.x+helloGlobe.left,top:node.y-R,width:helloGlobe.x+R-helloGlobe.left,height:2*R}} data-pannable onClick={onOpen}>
 <svg className={styles.helloWord} viewBox="0 0 135 60" aria-hidden="true"><path d="M6 6V54M6 30H28M28 6V54M40 39H66A13 15 0 1 0 62 50M79 6V54M93 6V54"/><ellipse cx="117" cy="39" rx="13" ry="15"/></svg>
 <canvas ref={canvas} className={styles.helloGlobe} style={{width:SIZE,height:SIZE}} aria-hidden="true"/>
 </button>
 </>;
}

import {useEffect,useRef} from 'react';
import WordArt from './WordArt';
import {helloGlobe} from './journey';
import {intro} from './content';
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
 hazeParts:{touch:4,mouse:2}, // Frames each redraw of the blurred layers is spread over. More is cheaper, but follows the pointer later.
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
// A blurred layer that is stamped out of sight while the last finished one shows.
function blurredLayer(){
 let front=layer(SIZE*HAZE_RATIO).getContext('2d'),back=layer(SIZE*HAZE_RATIO).getContext('2d');
 return {
  begin(blend){
   back.setTransform(1,0,0,1,0,0);back.globalAlpha=1;back.globalCompositeOperation='source-over';back.clearRect(0,0,back.canvas.width,back.canvas.height);
   back.setTransform(HAZE_RATIO,0,0,HAZE_RATIO,C*HAZE_RATIO,C*HAZE_RATIO);back.globalCompositeOperation=blend;
  },
  stamp(sprite,x,y,r,alpha){back.globalAlpha=alpha;back.drawImage(sprite,x-r,y-r,r*2,r*2)},
  swap(){[front,back]=[back,front]},
  show(ctx,blend){ctx.globalCompositeOperation=blend;ctx.drawImage(front.canvas,-C,-C,SIZE,SIZE);ctx.globalCompositeOperation='source-over'}
 };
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

export default function HelloGlobe({node,theme}){
 const canvas=useRef(null);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');if(!ctx)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)'),dark=window.matchMedia('(prefers-color-scheme: dark)');
  const land=landParticles(),particles=waterParticles(TUNE.puffs,TUNE.specks);
  const water={puffs:particles.filter(p=>p.puff),specks:particles.filter(p=>!p.puff)};
  const puffs=blurredLayer(),glow=blurredLayer(),hazeParts=window.matchMedia('(pointer: coarse)').matches?TUNE.hazeParts.touch:TUNE.hazeParts.mouse;
  const look={x:0,y:0};
  let colors,lon=TUNE.start,frame=0,last=0,clock=0,visible=false,cursor=null,part=0,pose=null;
  function readColors(){
   const css=getComputedStyle(el),get=name=>css.getPropertyValue(name).trim();
   colors={face:get('--globe-face'),land:get('--globe-land'),speck:get('--globe-speck'),puff:blurredDot(get('--globe-haze')),glow:blurredDot(get('--globe-glow')),blend:get('--globe-blend')};
  }
  function resize(){
   // The world zooms up to 2x through a CSS transform, so render above CSS resolution.
   const ratio=Math.min(4,(window.devicePixelRatio||1)*2),size=Math.round(SIZE*ratio);
   if(el.width!==size){el.width=el.height=size;draw(0)} // Setting the size clears the canvas.
  }
  function localPointer(){
   if(!cursor)return null;
   const box=el.getBoundingClientRect(),k=SIZE/box.width;
   return {x:(cursor.x-box.left)*k-C,y:(cursor.y-box.top)*k-C};
  }
  // Stamps part of the blurred water and land glow onto the hidden layers, and shows them once complete.
  // Spreading the work over frames keeps phones smooth. Every stamp in a layer has one color, so order does not matter.
  function drawHaze(parts,pointer,dt){
   if(!part){
    // Aim for the middle of the time these layers will be on screen, so they stay in step with the specks.
    pose={turn:rotation(lon-TUNE.speed*dt*parts*1.5),clock};
    puffs.begin('source-over');glow.begin(colors.blend);
   }
   const {turn,clock:time}=pose;
   for(let i=part;i<water.puffs.length;i+=parts){
    const p=water.puffs[i],v=turn(p);
    if(v.z<=0){settle(p);continue}
    const wander=Math.sin(time*.6+p.phase)*TUNE.drift*UNIT,x=v.x*R+wander,y=-v.y*R+wander*.6;
    if(dt)for(let n=0;n<parts;n++)spring(p,x,y,pointer,dt,TUNE.puff);
    puffs.stamp(colors.puff,x+p.ox,y+p.oy,p.size*UNIT,p.alpha*Math.min(1,v.z*3.5)*(.3+v.z*.9)); // Thins out into a soft edge.
   }
   for(let i=part*TUNE.glowEvery;i<land.length;i+=parts*TUNE.glowEvery){
    const p=land[i],v=turn(p);
    if(v.z>0)glow.stamp(colors.glow,v.x*R+p.ox,-v.y*R+p.oy,(TUNE.glow+TUNE.glowGrow*v.z)*UNIT,TUNE.glowAlpha[colors.blend]*TUNE.glowEvery*(.3+.7*v.z));
   }
   part=(part+1)%parts;
   if(!part){puffs.swap();glow.swap()}
  }
  function drawWaterSpecks(turn,pointer,dt){
   const specks=speckBatch();
   for(const p of water.specks){
    const v=turn(p);
    if(v.z<=0){settle(p);continue}
    const wander=Math.sin(clock*.6+p.phase)*TUNE.drift*UNIT,x=v.x*R+wander,y=-v.y*R+wander*.6;
    if(dt)spring(p,x,y,pointer,dt,TUNE.speck);
    specks.add(x+p.ox,y+p.oy,p.size*UNIT,p.alpha*Math.min(1,v.z*3.5)*.8);
   }
   specks.fill(ctx,colors.speck);
  }
  function drawLandSpecks(turn,pointer,dt){
   const specks=speckBatch();
   for(const p of land){
    const v=turn(p);
    if(v.z<=0){settle(p);continue} // Far-side land stays hidden.
    const x=v.x*R,y=-v.y*R;
    if(dt)spring(p,x,y,pointer,dt,TUNE.land);
    specks.add(x+p.ox+p.jitterX*TUNE.jitter*UNIT,y+p.oy+p.jitterY*TUNE.jitter*UNIT,(TUNE.dot+TUNE.dotGrow*v.z)*UNIT*p.scale,(.3+.55*Math.min(1,v.z*2))*(p.scale>1?1:.6));
   }
   specks.fill(ctx,colors.land);
  }
  function draw(dt){
   const turn=rotation(lon),pointer=dt?localPointer():null;
   const aim=pointer?Math.max(R,Math.hypot(pointer.x,pointer.y)):1,ease=1-Math.exp(-8*dt);
   look.x+=((pointer?pointer.x/aim*3.5:0)-look.x)*ease;look.y+=((pointer?pointer.y/aim*3:0)-look.y)*ease;
   const k=el.width/SIZE;
   ctx.setTransform(k,0,0,k,C*k,C*k);ctx.clearRect(-C,-C,SIZE,SIZE);
   if(dt)drawHaze(hazeParts,pointer,dt);else{part=0;drawHaze(1,null,0)} // Stills are drawn whole.
   puffs.show(ctx,'source-over');drawWaterSpecks(turn,pointer,dt);
   glow.show(ctx,colors.blend);drawLandSpecks(turn,pointer,dt);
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
   if(reduced.matches){lon=TUNE.start;clock=0;look.x=look.y=0;land.forEach(settle);particles.forEach(settle);draw(0)}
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
 <span className={styles.helloPort} style={{left:node.right,top:node.y}} aria-hidden="true"/>
 <h1 className={styles.hello} aria-label="Hello World" data-stop={node.id} style={{left:node.x+helloGlobe.left,top:node.y-R,width:helloGlobe.x+R-helloGlobe.left,height:2*R}}>
 <WordArt text="Hello" scale={helloGlobe.scale} className={styles.helloWord}/>
 <canvas ref={canvas} className={styles.helloGlobe} style={{width:SIZE,height:SIZE}} aria-hidden="true"/>
 </h1>
 <p className={styles.intro} style={{left:node.x+(helloGlobe.left+helloGlobe.x+R)/2,top:node.y+node.introTop}}>{intro}</p>
 </>;
}

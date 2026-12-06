'use client';
import {useEffect,useState,useRef} from 'react';
import styles from './canvas.module.css';
export default function LivingCanvas(){
 const [theme,setTheme]=useState('system');
 const [portrait,setPortrait]=useState(false);
 useEffect(()=>{const mq=window.matchMedia('(orientation: portrait)'); const sync=()=>setPortrait(mq.matches);sync();mq.addEventListener('change',sync);setTheme(localStorage.getItem('canvas-theme')||'system');return()=>mq.removeEventListener('change',sync)},[]);
 const viewport=useRef(null),world=useRef(null),player=useRef(null);
 const pos=useRef({x:100,y:440}),keys=useRef(new Set()),target=useRef(null),stick=useRef({x:0,y:0}),frame=useRef(0),last=useRef(0);
 const [facing,setFacing]=useState('down'),[walking,setWalking]=useState(false);
 const direction=useRef('down');
 const chapters=['Start','About','Career','Projects','Life','Contact'];
 const width=portrait?720:2400,height=portrait?2400:720;
 useEffect(()=>{
 const p=pos.current; p.x=portrait?440:100;p.y=portrait?100:440;target.current=null;
 if(player.current)player.current.style.transform='translate('+p.x+'px,'+p.y+'px)';
 },[portrait]);
 useEffect(()=>{
 const map={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],arrowup:[0,-1],arrowleft:[-1,0],arrowdown:[0,1],arrowright:[1,0]};
 function tick(t){
 frame.current=0;const dt=last.current?Math.min((t-last.current)/1000,.05):0;last.current=t;
 let x=stick.current.x,y=stick.current.y;
 for(const k of keys.current){x+=map[k][0];y+=map[k][1]}
 const p=pos.current;let distance=Infinity;
 if(x||y)target.current=null;
 else if(target.current){x=target.current.x-p.x;y=target.current.y-p.y;distance=Math.hypot(x,y);if(distance<1){target.current=null;x=0;y=0}}
 const length=Math.hypot(x,y);
 if(!length){last.current=0;setWalking(false);return}
 const step=Math.min(220*dt,distance);p.x=Math.max(20,Math.min(width-20,p.x+x/length*step));p.y=Math.max(32,Math.min(height-20,p.y+y/length*step));
 const next=Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');
 if(direction.current!==next){direction.current=next;setFacing(next)}
 if(player.current)player.current.style.transform='translate('+p.x+'px,'+p.y+'px)';
 frame.current=requestAnimationFrame(tick);
 }
 function wake(){if(!frame.current){last.current=0;setWalking(true);frame.current=requestAnimationFrame(tick)}}
 function down(e){const k=e.key.toLowerCase();if(!map[k]||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select,textarea,button,a,[contenteditable]'))return;e.preventDefault();keys.current.add(k);target.current=null;wake()}
 function up(e){keys.current.delete(e.key.toLowerCase())}
 function stop(){keys.current.clear();stick.current={x:0,y:0};target.current=null}
 const el=world.current;
 function click(e){const r=el.getBoundingClientRect();target.current={x:e.clientX-r.left,y:e.clientY-r.top};wake()}
 function joystick(e){const r=e.currentTarget.getBoundingClientRect();const x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);stick.current={x,y};target.current=null;wake()}
 const joy=document.getElementById('canvas-joystick');
 function joyDown(e){e.currentTarget.setPointerCapture(e.pointerId);joystick(e)}
 function joyMove(e){if(e.currentTarget.hasPointerCapture(e.pointerId))joystick(e)}
 function joyUp(){stick.current={x:0,y:0}}
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',stop);el.addEventListener('click',click);
 joy.addEventListener('pointerdown',joyDown);joy.addEventListener('pointermove',joyMove);joy.addEventListener('lostpointercapture',joyUp);joy.addEventListener('pointercancel',joyUp);
 return()=>{cancelAnimationFrame(frame.current);frame.current=0;stop();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',stop);el.removeEventListener('click',click);joy.removeEventListener('pointerdown',joyDown);joy.removeEventListener('pointermove',joyMove);joy.removeEventListener('lostpointercapture',joyUp);joy.removeEventListener('pointercancel',joyUp)}
 },[width,height]);
 return <main className={styles.shell} data-theme={theme}>
 <header className={styles.hud}><strong>j6n. / canvas prototype</strong><label>Theme <select value={theme} onChange={e=>{setTheme(e.target.value);localStorage.setItem('canvas-theme',e.target.value)}}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label><a href="/">Portfolio</a></header>
 <div className={styles.viewport} ref={viewport}><div ref={world} className={styles.world} style={{width,height}}>
 <svg className={styles.edges} width={width} height={height} aria-hidden="true"><path d={portrait?'M360 180 V2180':'M180 360 H2180'} /></svg>
 {chapters.map((name,i)=><div key={name} className={styles.node} style={{left:portrait?360:180+i*400,top:portrait?180+i*400:360}}>{name}</div>)}
 <div ref={player} className={styles.player} aria-hidden="true"><svg viewBox="0 0 24 32" className={walking?styles.walk:undefined} shapeRendering="crispEdges"><rect x="4" y="1" width="16" height="17" fill="#34312f"/><rect x="6" y="7" width="12" height="10" fill="#d5ab87"/>{facing==='up'?<rect x="6" y="5" width="12" height="12" fill="#34312f"/>:<path d={facing==='left'?'M7 10h2v3H7z':facing==='right'?'M15 10h2v3h-2z':'M8 10h2v3H8z M14 10h2v3h-2z'} fill="#34312f"/>}<rect x="4" y="18" width="16" height="9" fill="#829c83"/><rect className={styles.legA} x="5" y="27" width="6" height="5" fill="#444d52"/><rect className={styles.legB} x="13" y="27" width="6" height="5" fill="#444d52"/></svg></div>
 </div></div><div className={styles.controls}>WASD / arrows · click or tap to walk</div><div id="canvas-joystick" className={styles.joystick} aria-hidden="true"><span/></div></main>
}

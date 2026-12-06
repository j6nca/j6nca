'use client';
import {useEffect,useState} from 'react';
import styles from './canvas.module.css';
export default function LivingCanvas(){
 const [theme,setTheme]=useState('system');
 const [portrait,setPortrait]=useState(false);
 useEffect(()=>{const mq=window.matchMedia('(orientation: portrait)'); const sync=()=>setPortrait(mq.matches);sync();mq.addEventListener('change',sync);setTheme(localStorage.getItem('canvas-theme')||'system');return()=>mq.removeEventListener('change',sync)},[]);
 const chapters=['Start','About','Career','Projects','Life','Contact'];
 const width=portrait?720:2400,height=portrait?2400:720;
 return <main className={styles.shell} data-theme={theme}>
 <header className={styles.hud}><strong>j6n. / canvas prototype</strong><label>Theme <select value={theme} onChange={e=>{setTheme(e.target.value);localStorage.setItem('canvas-theme',e.target.value)}}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label><a href="/">Portfolio</a></header>
 <div className={styles.viewport}><div className={styles.world} style={{width,height}}>
 <svg className={styles.edges} width={width} height={height} aria-hidden="true"><path d={portrait?'M360 180 V2180':'M180 360 H2180'} /></svg>
 {chapters.map((name,i)=><div key={name} className={styles.node} style={{left:portrait?360:180+i*400,top:portrait?180+i*400:360}}>{name}</div>)}
 </div></div></main>
}

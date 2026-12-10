import {useEffect,useState} from 'react';
import styles from './canvas.module.css';
export function printerPosition(nodes){
 const a=nodes.find(n=>n.id==='projects'),b=nodes.find(n=>n.id==='life');
 return {x:(a.x+b.x)/2,y:a.y-115};
}
export function Gauntlet({snap=false}){return <g shapeRendering="crispEdges">
 <path d="M5 13h14v14H5z " fill="#b58a35"/>
 <path d={snap?"M4 11h3v5H4z M8 9h3v5H8z M12 8h3v6h-3z M16 7h3v5h3v3h-6z M19 13h3v3h-3z":"M4 9h3v7H4z M8 6h3v8H8z M12 5h3v9h-3z M16 7h3v8h-3z M19 13h3v6h-3z"} fill="#b58a35"/>
 <path d="M7 15h10v9H7z M6 25h12v2H6z" fill="#e1bd63"/>
 {['#a96bd5','#6daee0','#e36b62','#83bd71','#e7d35d','#e79c50'].map((color,i)=><rect key={i} x={8+i%3*3} y={15+Math.floor(i/3)*4} width="2" height="2" fill={color}/>)}
 </g>}
export default function Printer({nodes}){
 const [elapsed,setElapsed]=useState(0);
 useEffect(()=>{
  let start=performance.now();
  const timer=setInterval(()=>setElapsed((performance.now()-start)%12000),100);
  return()=>clearInterval(timer);
 },[]);
 const progress=Math.min(1,elapsed/8000),ready=elapsed>=8000;
 const snap=elapsed>=9500&&elapsed<10000,fade=elapsed>=10000&&elapsed<11200,visible=elapsed<11200;
 const gantryY=ready?0:Math.round(29*(1-progress));
 const opacity=fade?1-(elapsed-10000)/1200:1;
 const p=printerPosition(nodes),rack=nodes.find(n=>n.id==='contributions');
 return <><svg className={styles.powerWires} aria-hidden="true"><path stroke="#687e83" d={`M${rack.x+112} ${rack.y+51} C${rack.x+190} ${rack.y+90} ${p.x-85} ${p.y+95} ${p.x+35} ${p.y+43}`}/></svg>
 <div className={styles.printer} style={{left:p.x,top:p.y}} aria-hidden="true">
 <svg viewBox="0 0 100 100" shapeRendering="crispEdges">
 <path d="M13 88h76v4H13z" fill="#293238" opacity=".14"/>
 <path d="M14 76h74v11H14z M17 9h11v67H17z" fill="#b5bdc0"/>
 <path d="M17 9h3v67h-3z" fill="#e0e4e3"/>
 <path d="M22 12h3v61h-3z" fill="#68737a"/>
 <path d="M34 71h47v5H34z" fill="#353b40"/><path d="M37 68h41v3H37z" fill="#626b70"/>
 <path d="M10 83h82v4H10z M18 87h9v3h-9z M76 87h9v3h-9z" fill="#515b61"/>
 <path d="M73 78h11v5H73z" fill="#303c44"/><path d="M75 79h7v2H75z" fill="#84b7a7"/>
 <path d="M8 18h9v3H8z" fill="#7b858b"/><path d="M2 7h11v4h3v18h-3v4H2v-4H0V11h2z" fill="#464b50"/><path d="M4 11h7v18H4z" fill="#d3aa56"/><path d="M6 17h3v6H6z" fill="#626a70"/>
 <g transform={`translate(0 ${gantryY})`}><path d="M23 17h8v12h-8z" fill="#929da2"/><path d="M28 19h57v8H28z" fill="#b5bdc0"/><path d="M28 19h57v2H28z" fill="#e0e4e3"/><path d="M29 25h53v2H29z" fill="#68737a"/></g>
 <g transform="translate(46 41)"><defs><clipPath id="printer-layer"><rect x="0" y={27*(1-progress)} width="25" height={27*progress}/></clipPath></defs>{visible&&<g clipPath="url(#printer-layer)" opacity={opacity}><Gauntlet snap={snap||fade}/></g>}{snap&&<path d="M24 0h2v5h5v2h-5v5h-2V7h-5V5h5z" fill="#e9c875"/>}{fade&&Array.from({length:12},(_,i)=><rect key={i} x={5+i%4*4+((i%4)-1.5)*(1-opacity)*8} y={8+Math.floor(i/4)*5-(1-opacity)*(8+i%3*5)} width="2" height="2" fill="#d7b05b" opacity={opacity}/>)}</g>
 <g transform={`translate(${ready?68:Math.round(48+10*Math.sin(progress*65))} ${gantryY})`}><path d="M0 19h17v16H0z" fill="#e2e5e4"/><path d="M3 23h11v8H3z" fill="#535d64"/><path d="M6 35h5v4H6z" fill="#b8a17b"/></g>
 </svg><span className={styles.entityTip}>Perfectly balanced.</span></div></>
}

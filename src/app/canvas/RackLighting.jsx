import styles from './canvas.module.css';
const lampIds=['hello-world','career','projects','life','contact'];
function lamps(nodes){return lampIds.map(id=>nodes.find(n=>n.id===id)).filter(Boolean).map(n=>({id:n.id,x:n.x+100,y:n.y+100}));}
export function nearbyLamps(p,nodes){return lamps(nodes).filter(n=>Math.hypot(p.x-n.x,p.y-n.y)<=115).map(n=>n.id).join(' ');}
export default function RackLighting({nodes,active}){
 const rack=nodes.find(n=>n.id==='contributions');
 const lights=lamps(nodes);
 const busY=lights[0].y+32;
 const rackX=rack.x+112,rackY=rack.y+60;
 return <>
 <svg className={styles.powerWires} aria-hidden="true">
 <path d={'M'+rackX+' '+rackY+' V'+busY+' H'+lights[0].x+' M'+rackX+' '+busY+' H'+lights[lights.length-1].x}/>
 {lights.map(n=><path key={n.id} d={'M'+n.x+' '+busY+' V'+(n.y+24)}/>)}
 </svg>
 {lights.map(n=><div key={n.id} className={styles.rackLamp} data-lit={active.split(' ').includes(n.id)} style={{left:n.x,top:n.y}} aria-hidden="true">
 <div className={styles.lampGlow}/>
 <svg viewBox="0 0 24 48" shapeRendering="crispEdges">
 <path d="M4 45h16v2H4z" fill="#30363b" opacity=".2"/>
 <path d="M6 42h12v3H6z M10 17h4v25h-4z" fill="#50575b"/>
 <path d="M4 4h16v3h2v12H2V7h2z" fill="#343b40"/>
 <path className={styles.lampGlass} d="M5 8h14v9H5z"/>
 <path d="M2 19h20v2H2z M10 1h4v3h-4z" fill="#555d61"/>
 </svg></div>)}
 </>;
}

import styles from './canvas.module.css';
const designs=[
 {id:'hello-world',dx:135,dy:112,type:'lantern',shade:'#ffd18a',wire:'#927b68'},
 {id:'career',dx:-115,dy:135,type:'floor',shade:'#fff0b8',wire:'#687e83'},
 {id:'projects',dx:120,dy:105,type:'desk',shade:'#a9d9ff',wire:'#81808e'},
 {id:'life',dx:-80,dy:150,type:'globe',shade:'#f4b9a0',wire:'#8b7769'},
 {id:'contact',dx:100,dy:95,type:'post',shade:'#c6e6b1',wire:'#788778'},
 {id:'work-tempo',dx:-96,dy:0,type:'globe',shade:'#f6c8a5',wire:'#887b75'},
 {id:'work-cryptonumerics',dx:98,dy:0,type:'post',shade:'#c0d7ff',wire:'#77858c'},
 {id:'work-rave',dx:-94,dy:0,type:'lantern',shade:'#ffda91',wire:'#927b68'},
 {id:'homelab',dx:96,dy:0,type:'floor',shade:'#c4e8cf',wire:'#788778'},
 {id:'nebula-md',dx:-98,dy:0,type:'globe',shade:'#dec7f5',wire:'#81808e'}
];
function lamps(nodes){return designs.flatMap(d=>{const n=nodes.find(n=>n.id===d.id);return n?[{...d,x:n.x+d.dx,y:n.y+d.dy}]:[]});}
export function nearbyLamps(p,nodes){return lamps(nodes).filter(n=>Math.hypot(p.x-n.x,p.y-n.y)<=115).map(n=>n.id).join(' ');}
function Lamp({type}){
 const metal='#50575b',dark='#343b40';
 return <svg viewBox="0 0 32 48" shapeRendering="crispEdges">
 <path d="M5 45h22v2H5z" fill={dark} opacity=".2"/>
 {type==='lantern'?<>
 <path d="M7 42h18v3H7z M14 19h4v23h-4z M6 5h20v3h3v15H3V8h3z" fill={dark}/>
 <path className={styles.lampGlass} d="M7 9h18v11H7z"/><path d="M15 9h2v11h-2z M13 1h6v4h-6z" fill={metal}/>
 </>:type==='floor'?<>
 <path d="M5 42h22v3H5z M15 16h2v26h-2z" fill={metal}/>
 <path className={styles.lampGlass} d="M9 4h14v3h3v12H6V7h3z"/><path d="M5 19h22v2H5z" fill={dark}/>
 </>:type==='desk'?<>
 <path d="M4 42h24v3H4z M8 39h4V22h5v-9h-4v5H8z" fill={metal}/>
 <path d="M14 7h12v3h3v9H12v-9h2z" fill={dark}/><path className={styles.lampGlass} d="M15 15h12v4H15z"/>
 </>:type==='globe'?<>
 <path d="M7 42h18v3H7z M14 22h4v20h-4z" fill={metal}/>
 <path className={styles.lampGlass} d="M10 3h12v3h4v4h3v9h-3v4h-4v3H10v-3H6v-4H3v-9h3V6h4z"/><path d="M11 26h10v3H11z" fill={dark}/>
 </>:<>
 <path d="M7 42h18v3H7z M14 18h4v24h-4z M4 7h24v3H4z M8 10h16v12H8z" fill={dark}/>
 <path className={styles.lampGlass} d="M10 11h12v9H10z"/><path d="M13 3h6v4h-6z" fill={metal}/>
 </>}
 </svg>;
}
export default function RackLighting({nodes,active}){
 const rack=nodes.find(n=>n.id==='contributions');
 const lights=lamps(nodes);
 if(!rack)return null;
 const rackX=rack.x+112,rackY=rack.y+51;
 return <>
 <svg className={styles.powerWires} aria-hidden="true">
 {lights.map((n,i)=>{const sx=rackX-22+i*44/Math.max(1,lights.length-1),sy=rackY-5+(i%2)*3,ex=n.x,ey=n.y+19,dx=ex-sx,sag=85+(i%5)*27;return <path key={n.id} stroke={n.wire} d={'M'+sx+' '+sy+' C'+(sx+(-1)**i*38)+' '+(sy+sag)+' '+(sx+dx*.18)+' '+(ey+sag)+' '+(sx+dx*.38)+' '+(ey+sag*.65)+' S'+(ex+(-1)**i*70)+' '+(ey+sag)+' '+ex+' '+ey}/>;})}
 </svg>
 {lights.map(n=><div key={n.id} className={styles.rackLamp} data-lit={active.split(' ').includes(n.id)} style={{left:n.x,top:n.y,'--lamp-color':n.shade}} aria-hidden="true">
 <div className={styles.lampGlow}/><Lamp type={n.type}/>
 </div>)}
 </>;
}

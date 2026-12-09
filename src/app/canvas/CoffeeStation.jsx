import {proximityDistance} from './proximity.mjs';
import styles from './canvas.module.css';

export function coffeePositions(nodes){
 const hello=nodes.find(n=>n.id==='hello-world');
 const work=nodes.find(n=>n.id==='career');
 const x=(hello.x+work.x)/2,y=hello.y-100;
 return [{id:'grinder',x:x-46,y},{id:'espresso',x:x+46,y}];
}
export function coffeeNearby(p,nodes){
 const positions=coffeePositions(nodes);
 const center={x:(positions[0].x+positions[1].x)/2,y:positions[0].y};
 return proximityDistance(p,center)<=110;
}
function Grinder(){return <svg viewBox="0 0 48 64" shapeRendering="crispEdges" aria-hidden="true">
 <path d="M4 60h40v3H4z" fill="#34383b" opacity=".2"/>
 <path d="M7 55h34v5H7z M12 19h22v36H12z" fill="#34383b"/>
 <path d="M13 21h5v32h-5z M30 21h3v32h-3z" fill="#53595c"/>
 <path d="M10 15h26v7H10z" fill="#a4a9aa"/><path d="M10 19h26v3H10z" fill="#737a7d"/>
 <path d="M14 4h18v11H14z M12 2h22v3H12z" fill="#282c30"/>
 <path d="M14 6h18v2H14z M14 10h18v2H14z" fill="#565c60"/>
 <path d="M24 25h13v5h-4v5h-5v-5h-4z" fill="#b6b9b9"/>
 <path d="M27 48h13v3H27z M30 51h3v4h-3z" fill="#777e80"/>
 <path d="M23 44h17v3H23z M25 47h13v3H25z M39 45h8v3h-8z" fill="#b9bfc0"/>
 <path d="M40 44h8v5h-8z" fill="#292d30"/>
 <g className={styles.coffeeGrounds} fill="#96613b">{[0,1,2,3,4].map((n)=><rect key={n} x={29+n%3} y="35" width="1.5" height="2" style={{animationDelay:(n*.11)+'s'}}/>)}</g>
 <path className={styles.groundPile} d="M26 44h12v-1h-3v-1h-5v1h-4z" fill="#704526"/>
 </svg>}
function Espresso(){return <svg viewBox="0 0 64 64" shapeRendering="crispEdges" aria-hidden="true">
 <path d="M3 60h58v3H3z" fill="#34383b" opacity=".2"/>
 <path d="M5 4h54v56H5z" fill="#8e969a"/>
 <path d="M7 6h50v17H7z M7 52h50v6H7z" fill="#c3c9ca"/>
 <path d="M8 8h48v2H8z M8 19h48v2H8z" fill="#e0e2df"/>
 <path d="M8 23h48v29H8z" fill="#343b3f"/>
 <path d="M8 23h5v29H8z M51 23h5v29h-5z" fill="#9da5a8"/>
 <path d="M12 12h5v5h-5z M20 12h5v5h-5z M28 12h5v5h-5z" fill="#30363b"/>
 <path d="M42 13h10v2H42z" fill="#747b7e"/>
 <path d="M23 23h20v5H23z M26 28h14v4H26z" fill="#bfc4c4"/>
 <path d="M39 27h14v3H39z" fill="#252a2e"/>
 <path d="M48 31h3v10h-3v5h-2v-6h2z" fill="#bfc4c4"/>
 <path d="M12 54h40v1H12z M12 57h40v1H12z" fill="#555e61"/>
 <path className={styles.espressoStream} d="M31 32h2v12h-2z M35 32h1v12h-1z" fill="#b77a43"/>
 <path d="M24 43h17v8H24z M26 51h13v2H26z M41 44h5v6h-5v-2h3v-2h-3z" fill="#e8e1d1"/>
 <path d="M25 43h15v2H25z" fill="#b6a999"/>
 <path className={styles.espressoCrema} d="M26 43h13v1H26z" fill="#b77a43"/>
 </svg>}
export default function CoffeeStation({nodes,active}){
 const positions=coffeePositions(nodes);
 const x=(positions[0].x+positions[1].x)/2,y=positions[0].y;
 return <><svg className={styles.powerWires} aria-hidden="true"><g transform={'translate('+x+' '+y+')'}>
 <path stroke="#927b68" d="M-46 28 C-65 65 -100 45 -84 65 S-25 77 -12 55"/>
 <path stroke="#687e83" d="M46 28 C65 52 92 37 83 60 S18 86 -5 55"/>
 <rect x="-19" y="52" width="30" height="9" rx="2" fill="#50575b" stroke="none"/><path d="M-13 56h4 M-3 56h4 M5 56h3" stroke="#c4c9c5"/>
 <path stroke="#81808e" d="M10 57 C36 57 34 88 62 76 S92 62 104 80"/>
 <rect x="96" y="73" width="16" height="14" rx="2" fill="#62696b" stroke="none"/><rect x="100" y="77" width="8" height="6" rx="1" fill="#343b40" stroke="none"/><path d="M102 79h4v2h-4z" fill="#a4a9aa" stroke="none"/>
 </g></svg>{positions.map(n=><div key={n.id} className={styles.coffeeProp} data-machine={n.id} data-active={!!active} style={{left:n.x,top:n.y}}>{n.id==='grinder'?<Grinder/>:<Espresso/>}</div>)}</>;
}

import contributions from '../data/contributions.json';
import styles from './canvas.module.css';
const colors=['#26352f','#356347','#48945b','#6bc77a','#a0ed9b'];
const weeks=contributions.weeks.slice(-53);
const paths=colors.map((_,level)=>weeks.flatMap((week,x)=>week.days.filter(day=>day.level===level).map(day=>'M'+x+' '+new Date(day.date+'T00:00:00Z').getUTCDay()+'h.78v.78h-.78z')).join(' '));
export default function Props({nodes}){
 const a=nodes.find(n=>n.id==='career'),b=nodes.find(n=>n.id==='projects');
 return <svg className={styles.desk} style={{left:(a.x+b.x)/2,top:a.y-92}} viewBox="0 0 96 84" shapeRendering="crispEdges" aria-hidden="true">
 <path d="M12 68h72v3H12z" fill="#293238" opacity=".12"/>
 <path d="M15 43h7v23h-7z M74 43h7v23h-7z" fill="#45494b"/>
 <path d="M17 47h3v15h-3z M76 47h3v15h-3z" fill="#777d7d"/>
 <path d="M10 65h17v3H10z M69 65h17v3H69z" fill="#353b3e"/>
 <path d="M5 36h86v7H5z" fill="#93613f"/><path d="M5 36h86v3H5z" fill="#d2a16c"/><path d="M12 40h32v1H12z M56 40h28v1H56z" fill="#b58051"/>
 <path d="M18 5h60v24H18z" fill="#30363b"/><path d="M20 7h56v19H20z" fill="#172722"/>
 <path d="M22 9h17v1H22z M22 22h12v1H22z" fill="#719582"/>
 <g transform="translate(22 13)" shapeRendering="geometricPrecision">
 {paths.map((d,i)=><path key={i} d={d} fill={colors[i]}/>)}
 </g>
 <path d="M45 29h6v5h8v2H37v-2h8z" fill="#343b40"/>
 <path d="M25 32h28v4H25z" fill="#333a40"/><path d="M27 33h24v1H27z M29 35h20v1H29z" fill="#c2c7c2"/>
 <path d="M61 31h5v5h-5z" fill="#343b40"/><path d="M63 31h1v2h-1z" fill="#b6b9b5"/>
 <path d="M82 15h7v2h2v9h-3v-8h-5v8h-3v-9h2z" fill="#30363b"/><path d="M79 23h5v6h-5z M87 23h5v6h-5z" fill="#555d62"/><path d="M85 29h2v7h-2z" fill="#353b3e"/>
 {/* Graphite Aeron: curved mesh back, armrests, lumbar support and five-star base. */}
 <g transform="translate(30 39)">
 <path d="M16 26h4v8h-4z" fill="#33383b"/>
 <path d="M17 32h3v3h11v2H20v3h-3v-3H5v-2h12z M17 34h-3v2H9v3H6v-4h5v-2h6z M20 34h4v2h5v3h3v-4h-5v-2h-7z" fill="#41474a"/>
 <path d="M3 36h4v3H3z M7 39h4v2H7z M16 40h4v2h-4z M28 39h4v2h-4z M31 36h4v3h-4z" fill="#252a2e"/>
 <path d="M5 17h4v8h-4z M27 17h4v8h-4z M2 15h9v3H2z M25 15h9v3h-9z" fill="#30363a"/>
 <path d="M8 22h20v5H8z M11 27h14v2H11z" fill="#30363a"/>
 <path d="M10 1h16v2h3v5h1v10h-2v5H8v-5H6V8h1V3h3z" fill="#292e32"/>
 <path d="M11 4h14v2h2v11h-2v3H11v-3H9V6h2z" fill="#62686a"/>
 {Array.from({length:7},(_,i)=><path key={i} d={'M11 '+(6+i*2)+'h14v1H11z'} fill="#42494c"/>)}
 <path d="M10 13h16v2H10z M14 15h8v4h-8z" fill="#353c40"/>
 <path d="M10 22h16v2H10z" fill="#777d7e"/>
 </g>
 </svg>
}

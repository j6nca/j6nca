import styles from './canvas.module.css';
export default function Props({nodes,seated=false}){
 const desk=nodes.find(n=>n.id==='contributions');
 return <><svg className={styles.powerWires} aria-hidden="true"><g transform={'translate('+desk.x+' '+desk.y+')'}>
 <path stroke="#687e83" strokeWidth="6" d="M44 -4 C65 12 44 48 69 51 S106 65 112 48"/>
 </g></svg><svg className={styles.desk} style={{left:desk.x,top:desk.y}} viewBox="0 0 96 84" shapeRendering="crispEdges" aria-hidden="true">
 <path d="M12 68h72v3H12z" fill="#293238" opacity=".12"/>
 <path d="M15 43h7v23h-7z M74 43h7v23h-7z" fill="#45494b"/>
 <path d="M17 47h3v15h-3z M76 47h3v15h-3z" fill="#777d7d"/>
 <path d="M10 65h17v3H10z M69 65h17v3H69z" fill="#353b3e"/>
 <path d="M5 36h86v7H5z" fill="#93613f"/><path d="M5 36h86v3H5z" fill="#d2a16c"/><path d="M12 40h32v1H12z M56 40h28v1H56z" fill="#b58051"/>
 <path d="M18 5h60v24H18z" fill="#30363b"/><path d="M20 7h56v19H20z" fill="#172722"/>
 {seated?<g>
 <path d="M20 7h56v19H20z" fill="#20232c"/>
 <path d="M48 7h1v19h-1z" fill="#41434e"/>
 <path d="M22 9h12v1H22z" fill="#b5a4df"/>
 <g className={styles.noteTyping}>
 { [21,16,23,12].map((w,i)=><g key={i} className={styles.noteLine} style={{'--line-delay':i*.65+'s'}} transform={'translate(23 '+(13+i*3)+')'}><rect width={w} height="1" fill={i===2?'#a99bd0':'#8e9caa'}/></g>)}
 <rect className={styles.noteCursor} x="36" y="22" width="1" height="2" fill="#d9d0f4"/>
 </g>
 <g className={styles.monitorGraph} shapeRendering="geometricPrecision">
 <path d="M62 16L56 11 68 10 72 17 66 23 55 21 62 16 68 10M56 11L55 21M62 16L72 17M62 16L66 23" fill="none" stroke="#77718f" strokeWidth=".65"/>
 {[[62,16,1.6],[56,11,1],[68,10,1.2],[72,17,1],[66,23,1.1],[55,21,1]].map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r} fill={i===0?'#d0b5ff':i%2?'#9c8ac5':'#b6c4d4'}/>)}
 </g>
 </g>:<><g shapeRendering="crispEdges">
 <rect x="20" y="7" width="56" height="19" fill="#10182e"/>
 <path d="M20 11h56v5H20z" fill="#19263e"/>
 <path d="M20 15h56v5H20z" fill="#30364b"/>
 <path d="M25 9h1v1h-1z M37 11h1v1h-1z M48 8h1v1h-1z M68 10h1v1h-1z M73 8h1v1h-1z" fill="#9ca9c1"/>
 <path d="M20 22h5v-2h5v-2h6v-1h5v-2h5v-2h5v1h4v2h4v2h5v2h6v1h6v5H20z" fill="#625c67"/>
 <path d="M20 24h8v-2h7v-2h6v-2h5v-3h5v2h4v2h5v2h6v2h10v3H20z" fill="#8c807b"/>
 <path d="M20 26v-2h9v-1h8v-2h6v-2h4v-3h4v2h-2v3h-4v2h-5v3z" fill="#a99a89"/>
 <path d="M51 16h3v2h4v2h5v2h6v2h7v2H40v-2h6v-2h3v-3h2z" fill="#393b4e"/>
 <path d="M20 25h9v-1h9v1h9v1H20z M60 25h16v1H60z" fill="#252b3c"/>
 </g></>}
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
 {!seated&&<> <path d="M10 1h16v2h3v5h1v10h-2v5H8v-5H6V8h1V3h3z" fill="#292e32"/>
 <path d="M11 4h14v2h2v11h-2v3H11v-3H9V6h2z" fill="#62686a"/>
 {Array.from({length:7},(_,i)=><path key={i} d={'M11 '+(6+i*2)+'h14v1H11z'} fill="#42494c"/>)}
 <path d="M10 13h16v2H10z M14 15h8v4h-8z" fill="#353c40"/>
 <path d="M10 22h16v2H10z" fill="#777d7e"/></>}
 </g>
 </svg>
 <a className={styles.rackLink} style={{left:desk.x+112,top:desk.y}} href="https://meow.j6n.dev" target="_blank" rel="noopener noreferrer" aria-label="See what I’m running in my homelab! (opens in a new tab)"><svg viewBox="0 0 40 84" shapeRendering="crispEdges" aria-hidden="true">
 <path d="M2 81h36v2H2z" fill="#293238" opacity=".15"/>
 <path d="M3 2h34v76H3z" fill="#292e33"/>
 <path d="M5 4h30v3H5z M5 7h2v69H5z M33 7h2v69h-2z" fill="#666e74"/>
 <path d="M8 8h24v68H8z" fill="#181d21"/>
 {Array.from({length:8},(_,i)=><g key={i} transform={'translate(0 '+(9+i*8)+')'}>
 <path d="M8 0h24v7H8z" fill={i%2?'#424a50':'#50585e'}/>
 <path d="M9 1h22v1H9z" fill="#717a80"/>
 {Array.from({length:5},(_,j)=><rect key={j} x={10+j*2} y="3" width="1" height="3" fill="#22282d"/>)}
 <path d="M22 3h4v2h-4z" fill="#242b30"/>
 <rect x="28" y="3" width="2" height="2" fill={i===2?'#77a8cb':'#82c78d'}/>
 </g>)}
 <path d="M4 78h5v3H4z M31 78h5v3h-5z" fill="#353b40"/>
 </svg><span className={styles.entityTip} aria-hidden="true">See what I’m running in my homelab!</span></a>{seated&&<svg className={styles.chairForeground} style={{left:desk.x,top:desk.y}} viewBox="0 0 96 84" shapeRendering="crispEdges" aria-hidden="true"><g transform="translate(30 39)"> <path d="M10 1h16v2h3v5h1v10h-2v5H8v-5H6V8h1V3h3z" fill="#292e32"/>
 <path d="M11 4h14v2h2v11h-2v3H11v-3H9V6h2z" fill="#62686a"/>
 {Array.from({length:7},(_,i)=><path key={i} d={'M11 '+(6+i*2)+'h14v1H11z'} fill="#42494c"/>)}
 <path d="M10 13h16v2H10z M14 15h8v4h-8z" fill="#353c40"/>
 <path d="M10 22h16v2H10z" fill="#777d7e"/></g></svg>}</>
}

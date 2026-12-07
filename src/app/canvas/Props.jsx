import styles from './canvas.module.css';
export default function Props({nodes}){
 const a=nodes.find(n=>n.id==='career'),b=nodes.find(n=>n.id==='projects');
 return <svg className={styles.desk} style={{left:(a.x+b.x)/2,top:a.y-92}} viewBox="0 0 96 72" shapeRendering="crispEdges" aria-hidden="true">
 <path d="M12 68h72v3H12z" fill="#293238" opacity=".12"/>
 <path d="M15 43h7v23h-7z M74 43h7v23h-7z" fill="#45494b"/>
 <path d="M17 47h3v15h-3z M76 47h3v15h-3z" fill="#777d7d"/>
 <path d="M10 65h17v3H10z M69 65h17v3H69z" fill="#353b3e"/>
 <path d="M5 36h86v7H5z" fill="#93613f"/><path d="M5 36h86v3H5z" fill="#d2a16c"/><path d="M12 40h32v1H12z M56 40h28v1H56z" fill="#b58051"/>
 <path d="M18 5h60v24H18z" fill="#30363b"/><path d="M20 7h56v19H20z" fill="#526a70"/><path d="M22 9h21v15H22z" fill="#394d55"/><path d="M25 12h12v1H25z M25 15h8v1H25z M25 18h14v1H25z" fill="#a9c2ad"/><path d="M47 10h25v2H47z M47 15h17v2H47z M47 20h22v2H47z" fill="#8aa3a3"/>
 <path d="M45 29h6v5h8v2H37v-2h8z" fill="#343b40"/>
 <path d="M25 32h28v4H25z" fill="#333a40"/><path d="M27 33h24v1H27z M29 35h20v1H29z" fill="#c2c7c2"/>
 <path d="M61 31h5v5h-5z" fill="#343b40"/><path d="M63 31h1v2h-1z" fill="#b6b9b5"/>
 <path d="M82 15h7v2h2v9h-3v-8h-5v8h-3v-9h2z" fill="#30363b"/><path d="M79 23h5v6h-5z M87 23h5v6h-5z" fill="#555d62"/><path d="M85 29h2v7h-2z" fill="#353b3e"/>
 </svg>
}

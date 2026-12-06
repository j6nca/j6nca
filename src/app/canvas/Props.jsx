import styles from './canvas.module.css';
const art={
 career:<><path d="M3 4h26v19H3z" fill="#37434b"/><path d="M6 7h20v13H6z" fill="#a6bca3"/><path d="M10 10h8v2h-8z M10 14h12v2H10z" fill="#37434b"/><path d="M14 23h4v5h8v2H6v-2h8z" fill="#657d72"/></>,
 homelab:<><path d="M6 1h20v30H6z" fill="#37434b"/>{[4,12,20].map(y=><g key={y}><rect x="8" y={y} width="16" height="6" fill="#65727b"/><path d={'M10 '+(y+2)+'h7v2h-7z'} fill="#28343a"/><rect className={styles.statusLight} x="20" y={y+2} width="2" height="2" fill="#b6e5a5"/></g>)}</>,
 life:<><path d="M4 4h24v5H4z M4 9h5v19H4z M23 9h5v19h-5z M4 28h24v3H4z" fill="#65727b"/><path d="M10 9h12v5H10z" fill="#37434b"/><path d="M14 14h4v4h-4z" fill="#b58c6c"/><path d="M11 20h10v7H11z M21 21h3v4h-3z" fill="#d5c1a2"/></>,
 projects:<><path d="M8 2h16v4h4v24H4V12h4z" fill="#657d72"/><path d="M9 7h14v12H9z" fill="#28343a"/><path d="M12 10h8v6h-8z" fill="#a6bca3"/><path d="M9 21h14v3H9z" fill="#37434b"/><rect x="11" y="20" width="3" height="3" fill="#d5a276"/><rect x="20" y="21" width="2" height="2" fill="#d5a276"/></>,
 writing:<><path d="M3 8h13v20H3z M16 8h13v20H16z" fill="#b58c6c"/><path d="M5 6h10v19H5z M17 6h10v19H17z" fill="#eee4d0"/><path d="M7 10h6v2H7z M7 15h6v2H7z M19 10h6v2h-6z M19 15h6v2h-6z" fill="#65727b"/></>
};
export default function Props({nodes,portrait,near}){return nodes.filter(n=>art[n.id]).map(n=><svg key={n.id} className={styles.prop} data-active={near===n.id} style={{left:n.x+(portrait?105:0),top:n.y+(portrait?0:-78)}} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">{art[n.id]}</svg>)}

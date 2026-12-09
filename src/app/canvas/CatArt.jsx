import styles from './canvas.module.css';
export default function CatArt(){return <svg viewBox="0 0 28 22" shapeRendering="crispEdges">
 <g className={styles.catAwake}><g className={styles.catTail}><path d="M19 13h4V9h2V5h2v7h-2v4h-6z" fill="#414044"/><path d="M25 5h2v4h-2z M22 13h3v2h-3z" fill="#c17a42"/></g>
 <g className={styles.catLegA}><path d="M6 15h4v6H6z M17 15h4v6h-4z" fill="#39383c"/><path d="M17 19h4v2h-4z" fill="#c17a42"/></g>
 <g className={styles.catLegB}><path d="M10 15h4v5h-4z M21 14h3v6h-3z" fill="#555156"/><path d="M10 18h4v2h-4z" fill="#a96236"/></g>
 <path d="M7 9h14v2h3v6h-3v2H8v-2H5v-6h2z" fill="#454348"/>
 <path d="M11 9h5v3h3v4h-5v-2h-3z M20 12h4v4h-4z" fill="#b76e3c"/>
 <path d="M2 2h3v3h5V2h3v9h-2v3H3v-2H1V5h1z" fill="#38373b"/>
 <path d="M2 3h2v3H2z M11 3h2v4h-2z M8 5h3v4H8z M3 10h4v4H3z" fill="#c9854b"/>
 <path d="M3 8h2v2H3z M9 8h2v2H9z" fill="#c5d49b"/><path d="M6 11h2v1H6z" fill="#c99b8d"/>
 </g><g className={styles.catLoaf}><path d="M5 11h17v2h3v6H3v-5h2z" fill="#454348"/><path d="M15 11h5v4h4v3h-8z" fill="#b76e3c"/><path d="M3 8h3v3h5V8h3v9h-2v2H3z" fill="#38373b"/><path d="M4 9h2v4H4z M10 11h3v4h-3z" fill="#c9854b"/><path d="M4 15h3v1H4z M10 15h3v1h-3z" fill="#c5d49b"/><path d="M20 17h5v2h-5z" fill="#a96236"/></g>
 </svg>}

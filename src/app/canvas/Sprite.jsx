import styles from './canvas.module.css';
// Column zero is idle; remaining columns are walking. Mirror the right row for left-facing frames.
export default function Sprite({sheet,facing='down',walking=false,seated=false,scale=2,frameWidth=24,frameHeight=32,frames=4}){
 if(seated)return <svg className={styles.seatedAvatar} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true"><path d="M6 2h12v2h3v10H3V4h3z" fill="#393639"/><path d="M5 12h14v3H5z" fill="#c5a181"/><path d="M5 15h14v7H5z" fill="#849b82"/><path d="M2 15h3v5H2z M19 15h3v5h-3z" fill="#c5a181"/></svg>;
 const row=({down:0,left:2,right:2,up:3})[facing]??0;
 return <span aria-hidden="true" className={styles.sprite} data-walking={walking} style={{transform:facing==='left'?'scaleX(-1)':undefined,width:frameWidth*scale,height:frameHeight*scale,'--sprite-sheet':'url("'+sheet+'")','--sprite-size':(frames+1)*frameWidth*scale+'px '+4*frameHeight*scale+'px','--sprite-row':-row*frameHeight*scale+'px','--sprite-step':frameWidth*scale+'px','--sprite-end':-(frames+1)*frameWidth*scale+'px','--sprite-frames':frames}}/>;
}

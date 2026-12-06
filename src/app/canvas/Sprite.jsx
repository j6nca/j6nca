import styles from './canvas.module.css';
// Each row is a direction; column zero is idle, remaining columns are walking.
export default function Sprite({sheet,facing='down',walking=false,scale=2,frameWidth=24,frameHeight=32,frames=4}){
 const row=({down:0,left:1,right:2,up:3})[facing]??0;
 return <span aria-hidden="true" className={styles.sprite} data-walking={walking} style={{width:frameWidth*scale,height:frameHeight*scale,'--sprite-sheet':'url("'+sheet+'")','--sprite-size':(frames+1)*frameWidth*scale+'px '+4*frameHeight*scale+'px','--sprite-row':-row*frameHeight*scale+'px','--sprite-step':frameWidth*scale+'px','--sprite-end':-(frames+1)*frameWidth*scale+'px','--sprite-frames':frames}}/>;
}

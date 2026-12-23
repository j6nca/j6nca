import WordArt from './WordArt';
import {wordScale} from './journey';
import {wordLinks} from './content';
import styles from './canvas.module.css';

// A stop on the main line: just its word, with a few small links under some of them.
export default function MainWord({node}){
 const links=wordLinks[node.id];
 return <>
 <h2 className={styles.word} aria-label={node.title} data-stop={node.id} style={{left:node.x,top:node.y}}><WordArt text={node.title} scale={wordScale}/></h2>
 {links&&<ul className={styles.wordLinks} style={{left:node.x,top:node.y+node.linksTop}}>{links.map(([label,url])=><li key={url}><a href={url} data-word-link draggable={false}>{label}</a></li>)}</ul>}
 </>;
}

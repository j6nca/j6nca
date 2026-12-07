import {useEffect,useRef,useState} from 'react';
import styles from './canvas.module.css';

function Media({media}){
 const [reduced,setReduced]=useState(true),[expanded,setExpanded]=useState(false),[playing,setPlaying]=useState(false);
 const video=useRef(null);
 useEffect(()=>{const mq=window.matchMedia('(prefers-reduced-motion: reduce)');const sync=()=>{setReduced(mq.matches);setPlaying(!mq.matches)};sync();mq.addEventListener('change',sync);return()=>mq.removeEventListener('change',sync)},[]);
 useEffect(()=>{const v=video.current;if(!v)return;if(playing)v.play().catch(()=>setPlaying(false));else v.pause()},[playing]);
 const animated=media.type==='gif'||media.type==='video';
 return <figure className={styles.cardMedia} data-expanded={expanded}>
 {media.type==='video'?<video ref={video} src={media.src} poster={media.poster} muted loop playsInline preload={reduced?'none':'metadata'} controls aria-label={media.alt} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}/>:media.type==='gif'&&!playing&&!media.poster?<p>Animation paused.</p>:<img src={media.type==='gif'&&!playing?media.poster:media.src} alt={media.alt} loading="lazy" decoding="async"/>}
 <figcaption>{media.caption||media.alt}</figcaption>
 <div className={styles.mediaActions}>{animated&&<button type="button" onClick={()=>setPlaying(p=>!p)}>{playing?'Pause':'Play'} preview</button>}<button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'Collapse':'Expand'} preview</button></div>
 </figure>
}
export default function CardBody({card}){
 return <>{card.media&&<Media media={card.media}/>}<p>{card.text}</p>{card.tags?.length>0&&<div className={styles.cardTags}>{card.tags.map(tag=><span key={tag}>{tag}</span>)}</div>}{card.details?.map((p,i)=><p key={i}>{p}</p>)}{card.highlights?.length>0&&<section className={styles.cardHighlights}><h3>{card.highlightsTitle||'Highlights'}</h3><ul>{card.highlights.map((h,i)=><li key={i}>{h}</li>)}</ul></section>}{card.projects?.map(([name,description,url])=><a key={name} className={styles.project} href={url}><strong>{name} ↗</strong><span>{description}</span></a>)}<div className={styles.links}>{card.links?.map(([label,url])=><a key={url} href={url}>{label} ↗</a>)}</div></>
}

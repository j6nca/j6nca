import {useEffect,useRef,useState} from 'react';
import contributions from '../data/contributions.json';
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
function ContributionGraph(){
 const colors=['#26352f','#356347','#48945b','#6bc77a','#a0ed9b'];
 const weeks=contributions.weeks;
 return <figure className={styles.contributionGraph}>
 <figcaption><strong>{contributions.totalContributions.toLocaleString()} contributions</strong> in the last year</figcaption>
 <svg viewBox={'0 0 '+weeks.length*10+' 70'} role="img" aria-label="GitHub contribution calendar, Sunday through Saturday">
 {weeks.flatMap((week,x)=>week.days.map(day=><rect key={day.date} x={x*10} y={new Date(day.date+'T00:00:00Z').getUTCDay()*10} width="8" height="8" rx="1" fill={colors[day.level]||colors[0]}><title>{day.date}: {day.count} contributions</title></rect>))}
 </svg>
 <div className={styles.contributionLegend}>Less {colors.map(color=><span key={color} style={{background:color}}/>)} More</div>
 <small>Updated {contributions.updated}</small>
 </figure>
}
export default function CardBody({card}){
 return <>{card.media&&<Media media={card.media}/>}<p>{card.text}</p>{card.contributions&&<ContributionGraph/>}{card.tags?.length>0&&<div className={styles.cardTags}>{card.tags.map(tag=><span key={tag}>{tag}</span>)}</div>}{card.details?.map((p,i)=><p key={i}>{p}</p>)}{card.highlights?.length>0&&<section className={styles.cardHighlights}>{card.highlightsTitle&&<h3>{card.highlightsTitle}</h3>}<ul>{card.highlights.map((h,i)=><li key={i}>{h}</li>)}</ul></section>}{card.projects?.map(([name,description,url])=><a key={name} className={styles.project} href={url}><strong>{name} ↗</strong><span>{description}</span></a>)}<div className={styles.links}>{card.links?.map(([label,url])=><a key={url} href={url}>{label} ↗</a>)}</div></>
}

import {LETTER_HEIGHT,lettering} from './lettering.mjs';
export const desktopSpine=1440, mobileSpine=360;
const main=[['hello-world','Hello World',180],['career','Work',980],['projects','Projects',1380],['life','Hobbies',1780],['contact','Contact',2180]];
// Hello World is drawn as lettering plus a globe instead of a card. Offsets are from its
// node: `left` edge of the lettering, globe centre `x`, radius `r`, and `edge`, where the connector meets its haze.
export const helloGlobe={left:-168,x:36,r:75,edge:77,scale:.785};
// The other main-line stops are words. Links under a word sit in a LINKS_HEIGHT tall row,
// which keeps a 44 px tap area at phone zoom.
export const wordScale=.6;
const LINKS_HEIGHT=42,GAP=10,linked=['career','life','contact'],INTRO_TOP=94;
// Where lines meet each stop (left, right, top, bottom), and where a visitor stands to see it.
function stop(id,title,x,spine,mobile){
 if(id==='hello-world')return {left:x+helloGlobe.left,right:x+helloGlobe.x+helloGlobe.edge,top:spine-helloGlobe.edge,bottom:spine+INTRO_TOP+24,introTop:INTRO_TOP,
  // Above "Hello", clear of the intro line. Very short windows only have room beside the globe.
  stand:{x:100,y:spine-50},standShort:{x:330,y:spine+70}};
 const half=lettering(title).width*wordScale/2,tall=LETTER_HEIGHT*wordScale/2,linksTop=tall-2;
 const bottom=spine+(linked.includes(id)?linksTop+LINKS_HEIGHT:tall+(title.includes('j')?6:0)+GAP);
 // Stand clear of the word, its links and any branch line, and out of range of nearby cards.
 const above=id==='projects'||id==='life'||(id==='career'&&mobile);
 return {left:x-half-GAP,right:x+half+GAP,top:spine-tall-GAP+4,bottom,linksTop,stand:{x,y:spine+(above?-60:130)}};
}
// A connector from p to q, stopping short of lettering. Cards cover their own line ends.
export function edgePath(p,q){
 if(p.y===q.y)return 'M'+(p.right??p.x)+' '+p.y+' L'+(q.left??q.x)+' '+q.y;
 return 'M'+p.x+' '+((q.y>p.y?p.bottom:p.top)??p.y)+' L'+q.x+' '+q.y;
}
const work=[['work-stackadapt','StackAdapt'],['work-tempo','Tempo Software'],['work-timeplay','TimePlay']];
export const projectTree=[
 {id:'homelab',title:'Homelab',children:[
  {id:'observability',title:'Observability',projects:[['beacon','Beacon']]},
  {id:'ai',title:'AI',projects:[['orca-idle','orca-idle']]},
  {id:'kubernetes',title:'Kubernetes',projects:[['kube-cats','Kube Cats']]}
 ]},
 {id:'tools',title:'Tools',projects:[['keeb-test','keeb.test']]}
];
export function pack(mobile=false,tree=projectTree){
 const spine=mobile?mobileSpine:desktopSpine,nodes=[],edges=[];
 const add=(id,title,x,y,extra={})=>{const n={id,title,x,y,axis:x,cross:y,...extra};nodes.push(n);return n};
 const link=(a,b)=>edges.push([a,b]);
 const clear=(x,y)=>nodes.every(n=>Math.abs(n.x-x)>=320||Math.abs(n.y-y)>=250);
 let previous=null;
 for(const [id,title,preferred] of main){
  let x=Math.max(preferred,previous?previous.x+400:preferred);
  while(!clear(x,spine))x+=40;
  const root=add(id,title,x,spine,{main:true,...stop(id,title,x,spine,mobile)});
  if(previous)link(previous.id,id);previous=root;
  if(id==='career'){
   let parent=id;work.forEach(([key,label],i)=>{add(key,label,x,spine+(mobile?1:-1)*180*(i+1),{branch:true,parent:id});link(parent,key);parent=key});
   add('contributions','Contributions',x+200,spine-85,{prop:true});
  }
  if(id==='projects'){
   let row=spine+270;
   function branch(items){
    for(const item of items){
     const projects=item.projects||[];
     if(projects.length){
      while(!clear(x,row))row+=40;
      const y=row,anchor='row-'+item.id;
      add(anchor,item.title,x,y,{layoutOnly:true,parent:'projects'});
      link('projects',anchor);
      let previous=anchor,px=x;
      for(const [key,label] of projects){
       px+=320;while(!clear(px,y))px+=40;
       add(key,label,px,y,{branch:true,parent:previous,category:item.title,project:true});
       link(previous,key);previous=key;
      }
      row+=270;
     }
     if(item.children?.length)branch(item.children);
    }
   }
   branch(tree);
  }
 }
 return {nodes,edges,width:Math.max(2400,...nodes.map(n=>n.x+260)),height:Math.max(2580,...nodes.map(n=>n.y+260))};
}
const desktop=pack(),mobile=pack(true);
export const chapters=desktop.nodes,edges=desktop.edges;
export const worldWidth=Math.max(desktop.width,mobile.width),worldHeight=Math.max(desktop.height,mobile.height);
export function layout(isMobile=false){return (isMobile?mobile:desktop).nodes;}

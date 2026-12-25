export const desktopSpine=1440, mobileSpine=360;
const main=[['hello-world','Hello World',180],['career','Work',980],['projects','Projects',1380],['life','Hobbies',1780],['contact','Contact',2180]];
// Hello World is a word plus a globe instead of a card. Offsets are from its
// node: `left` edge of the word, globe centre `x`, radius `r`, and `edge`, where the connector meets its haze.
// `size` is the font size of the word.
export const helloGlobe={left:-168,x:47,r:75,edge:77,size:50};
// The other main-line stops are words. Links under a word sit in a LINKS_HEIGHT tall row,
// which keeps a 44 px tap area at phone zoom.
export const wordSize=40;
// Widths in em of bold Inter as styled by .word, measured in a browser. Fixed, so the layout never waits for the font;
// the fallback font is up to 6% narrower, which the gaps absorb.
export const wordWidth={Work:2.48,Projects:3.78,Hobbies:3.84,Contact:3.67};
const CAP_HEIGHT=.727,LINKS_HEIGHT=44,GAP=10,linked=['career','life','contact'],INTRO_TOP=94;
// Where lines meet each stop (left, right, top, bottom), and where a visitor stands to see it.
function stop(id,title,x,spine,mobile){
 if(id==='hello-world')return {left:x+helloGlobe.left,right:x+helloGlobe.x+helloGlobe.edge,top:spine-helloGlobe.edge,bottom:spine+INTRO_TOP+24,introTop:INTRO_TOP,
  // Above "Hello", clear of the intro line. Very short windows only have room beside the globe.
  stand:{x:100,y:spine-50},standShort:{x:341,y:spine+70}};
 const half=wordWidth[title]*wordSize/2,tall=CAP_HEIGHT*wordSize/2,linksTop=tall-2;
 const bottom=spine+(linked.includes(id)?linksTop+LINKS_HEIGHT:tall+(title.includes('j')?8:0)+GAP);
 // Stand clear of the word, its links and any branch line, and out of range of nearby cards.
 const above=id==='projects'||id==='life'||(id==='career'&&mobile);
 return {left:x-half-GAP,right:x+half+GAP,top:spine-tall-GAP+4,bottom,linksTop,stand:{x,y:spine+(above?-60:130)}};
}
// A connector from p to q, stopping short of words. Cards cover their own line ends.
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
 {id:'tools',title:'Tools',projects:[['keeb-test','keeb.test']]},
 {id:'3d-printing',title:'3D Printing',projects:[['3d-space','3d-space']]}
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

export const chapters = [
 {id:'start',title:'Start',axis:180,cross:360},
 {id:'about',title:'About',axis:580,cross:360},
 {id:'career',title:'Career',axis:980,cross:360},
 {id:'projects',title:'Projects',axis:1380,cross:360},
 {id:'life',title:'Life',axis:1780,cross:360},
 {id:'contact',title:'Contact',axis:2180,cross:360},
 {id:'resume',title:'Résumé',axis:780,cross:150,branch:true},
 {id:'homelab',title:'Homelab',axis:1180,cross:570,branch:true},
 {id:'writing',title:'Writing',axis:1580,cross:150,branch:true},
];
export const edges=[['start','about'],['about','career'],['career','projects'],['projects','life'],['life','contact'],['about','resume'],['resume','career'],['career','homelab'],['homelab','projects'],['projects','writing'],['writing','life']];
export function layout(portrait){return chapters.map(n=>({...n,x:portrait?n.cross:n.axis,y:portrait?n.axis:n.cross}));}
export function blocked(x,y,nodes){return nodes.some(n=>Math.abs(x-n.x)<86&&Math.abs(y-n.y)<38);}
export function nearest(p,nodes){return nodes.reduce((best,n)=>Math.hypot(p.x-n.x,p.y-n.y)<(best?Math.hypot(p.x-best.x,p.y-best.y):110)?n:best,null);}
export function route(start,end,nodes,width,height){
 // A small grid search only on click, never during animation.
 const cell=24, cols=Math.floor((width-40)/cell)+1,rows=Math.floor((height-52)/cell)+1;
 const point=(i)=>({x:20+i%cols*cell,y:32+Math.floor(i/cols)*cell});
 const index=p=>Math.max(0,Math.min(cols-1,Math.round((p.x-20)/cell)))+cols*Math.max(0,Math.min(rows-1,Math.round((p.y-32)/cell)));
 const a=index(start),b=index(end),queue=[a],prev=new Map([[a,-1]]);
 for(let k=0;k<queue.length;k++){const i=queue[k];if(i===b)break;for(const j of [i%cols>0?i-1:-1,i%cols<cols-1?i+1:-1,i-cols,i+cols]){if(j<0||j>=cols*rows||prev.has(j))continue;const p=point(j);if(blocked(p.x,p.y,nodes))continue;prev.set(j,i);queue.push(j);}}
 if(!prev.has(b))return [];
 const path=[];for(let i=b;i!==a;i=prev.get(i))path.unshift(point(i));return path;
}

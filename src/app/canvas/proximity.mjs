// World-space distances: independent of camera zoom and viewport orientation.
export const ENTER_RANGE=130;
export const EXIT_RANGE=155;
export function proximity(p,nodes,previous){
 const current=nodes.find(n=>n.id===previous);
 if(current&&Math.hypot(p.x-current.x,p.y-current.y)<=EXIT_RANGE)return previous;
 let best=null,distance=ENTER_RANGE;
 for(const n of nodes){const d=Math.hypot(p.x-n.x,p.y-n.y);if(d<=distance){best=n.id;distance=d}}
 return best;
}

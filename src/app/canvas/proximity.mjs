// World-space distances: independent of camera zoom and viewport orientation.
export const ENTER_RANGE=130;
export const EXIT_RANGE=155;
export const VERTICAL_BUFFER=1.5;
export function proximityDistance(p,n){return Math.hypot(p.x-n.x,(p.y-n.y)/VERTICAL_BUFFER)}
export function proximity(p,nodes,previous){
 const current=nodes.find(n=>n.id===previous);
 if(current&&proximityDistance(p,current)<=EXIT_RANGE)return previous;
 let best=null,distance=ENTER_RANGE;
 for(const n of nodes){const d=proximityDistance(p,n);if(d<=distance){best=n.id;distance=d}}
 return best;
}

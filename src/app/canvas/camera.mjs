export function ease(rate,dt){return 1-Math.exp(-rate*Math.max(0,Math.min(dt,.05)))}
export function cameraAxis(value,player,velocity,viewport,zoom,dt){
 const lead=Math.max(-72,Math.min(72,velocity*zoom*.22));
 const desired=viewport*.5-player*zoom-lead;
 const delta=desired-value;
 return Math.abs(delta)<.15?desired:value+delta*ease(5,dt);
}
export function bounds(value,viewport,world,zoom){
 const remaining=viewport-world*zoom;
 return remaining>=0?remaining/2:Math.max(remaining,Math.min(0,value));
}

// Pure geometry and physics for the Hello World globe; no DOM access.
import {CONTINENTS,DOT_SPACING,PILL_HEIGHT} from './continents.mjs';
const RAD=Math.PI/180,PILLS=Object.values(CONTINENTS).flat();

export function isLand(lat,lon){
 const half=PILL_HEIGHT/2;
 return PILLS.some(([middle,west,east])=>{
  const up=lat-middle;if(Math.abs(up)>half)return false;
  // Distance to the pill's center line, with longitude scaled to match latitude.
  const c=Math.cos(middle*RAD);
  return [lon,lon+360].some(l=>{
   const across=Math.max(0,west+half/c-l,l-(east-half/c))*c;
   return across*across+up*up<=half*half;
  });
 });
}
// Seeded, so the globe looks the same on every load and theme change.
function randomizer(seed){return ()=>(seed=(seed*16807)%2147483647)/2147483647}
const atRest={ox:0,oy:0,vx:0,vy:0};
// Dots on an even, staggered grid of latitude rows, kept where there is land.
export function landParticles(){
 const list=[],random=randomizer(7),rows=Math.floor(90/DOT_SPACING);
 for(let r=-rows;r<rows;r++){
  const lat=(r+.5)*DOT_SPACING,c=Math.cos(lat*RAD),y=Math.sin(lat*RAD),n=Math.round(360*c/DOT_SPACING);
  for(let i=0;i<n;i++){
   const lon=-180+(i+(r&1)/2)*360/n;
   // Unit vector with lon 0 facing the viewer: x right, y up, z towards viewer.
   if(isLand(lat,lon))list.push({x:c*Math.sin(lon*RAD),y,z:c*Math.cos(lon*RAD),jitterX:random()-.5,jitterY:random()-.5,scale:.7+random()*.6,...atRest});
  }
 }
 return list;
}
// Blurred puffs spread evenly over the whole sphere, and fine specks scattered over the ocean.
export function waterParticles(puffs,specks){
 const random=randomizer(11),list=[],at=(y,lon)=>{const c=Math.sqrt(1-y*y);return {x:c*Math.sin(lon),y,z:c*Math.cos(lon),phase:random()*Math.PI*2,...atRest}};
 for(let i=0;i<puffs;i++)list.push({...at(1-(2*i+1)/puffs,i*Math.PI*(3-Math.sqrt(5))+random()*.06),puff:true,size:9+random()*11,alpha:.08+random()*.07});
 for(let left=specks;left>0;){
  const y=1-2*random(),lon=random()*360-180;
  if(isLand(Math.asin(y)/RAD,lon))continue;
  list.push({...at(y,lon*RAD),puff:false,size:.55+random()*.75,alpha:.3+random()*.5});left--;
 }
 return list;
}
// Turns the globe so `lon` faces the viewer, then tips the north pole forward.
export function rotation(lon,tilt=18){
 const a=-lon*RAD,t=tilt*RAD,ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t);
 return p=>{const z=p.z*ca-p.x*sa;return {x:p.x*ca+p.z*sa,y:p.y*ct-z*st,z:p.y*st+z*ct}};
}
// One spring step. (px,py) is the resting position; pointer may be null.
// `pull` and `drag` set how fast a particle returns, `reach` and `push` how the pointer scatters it.
export function spring(p,px,py,pointer,dt,{reach,push,pull,drag}){
 let fx=0,fy=0;
 if(pointer){
  const dx=px+p.ox-pointer.x,dy=py+p.oy-pointer.y,d=Math.hypot(dx,dy);
  if(d<reach){const f=push*(1-d/reach);fx=d?dx/d*f:f;fy=d?dy/d*f:0}
 }
 if(!fx&&!fy&&Math.abs(p.ox)+Math.abs(p.oy)<.01&&Math.abs(p.vx)+Math.abs(p.vy)<.1){settle(p);return} // Nothing to do at rest.
 p.vx+=(fx-pull*p.ox-drag*p.vx)*dt;p.vy+=(fy-pull*p.oy-drag*p.vy)*dt;p.ox+=p.vx*dt;p.oy+=p.vy*dt;
}
export function settle(p){p.ox=p.oy=p.vx=p.vy=0}

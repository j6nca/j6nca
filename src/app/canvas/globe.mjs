// Pure geometry and physics for the Hello World globe; no DOM access.
import {POINTS,LAND} from './land.mjs';
const GOLDEN=Math.PI*(3-Math.sqrt(5)),RAD=Math.PI/180;

// Evenly spaced points on a sphere, so land needs only one bit per index.
export function spherePoint(i,total){
 const z=1-(2*i+1)/total;
 return {lat:Math.asin(z)/RAD,lon:((i*GOLDEN/RAD)%360)-180};
}
export function biome(lat,lon){
 if(lat<-60||lat>70||(lat>59&&lon>-56&&lon<-18))return 'ice';
 const box=(s,n,w,e)=>lat>s&&lat<n&&lon>w&&lon<e;
 if(box(15,32,-18,60)||box(24,34,60,73)||box(37,46,55,108)||box(-31,-19,116,143)||box(-29,-17,12,25)||box(23,38,-117,-101)||box(-29,-18,-72,-66))return 'sand';
 return lat>50||Math.abs(lat)<13?'forest':'grass';
}
export function landParticles(){
 const bytes=atob(LAND),list=[];
 for(let i=0;i<POINTS;i++)if(bytes.charCodeAt(i>>3)>>(i&7)&1){
  const {lat,lon}=spherePoint(i,POINTS),c=Math.cos(lat*RAD);
  // Unit vector with lon 0 facing the viewer: x right, y up, z towards viewer.
  list.push({x:c*Math.sin(lon*RAD),y:Math.sin(lat*RAD),z:c*Math.cos(lon*RAD),biome:biome(lat,lon),ox:0,oy:0,vx:0,vy:0});
 }
 return list;
}
// Turns the globe so `lon` faces the viewer, tips the north pole forward, then leans it.
export function rotation(lon,tilt=18,lean=-10){
 const a=-lon*RAD,t=tilt*RAD,l=lean*RAD;
 const ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t),cl=Math.cos(l),sl=Math.sin(l);
 return p=>{
  const x=p.x*ca+p.z*sa,z=p.z*ca-p.x*sa;
  const y=p.y*ct-z*st;
  return {x:x*cl-y*sl,y:x*sl+y*cl,z:p.y*st+z*ct};
 };
}
// One spring step. (px,py) is the resting position; pointer may be null.
export function spring(p,px,py,pointer,dt,reach,push){
 let ax=-110*p.ox-11*p.vx,ay=-110*p.oy-11*p.vy;
 if(pointer){
  const dx=px+p.ox-pointer.x,dy=py+p.oy-pointer.y,d=Math.hypot(dx,dy);
  if(d<reach){const f=push*(1-d/reach),n=d||1;ax+=(d?dx/n:1)*f;ay+=dy/n*f;}
 }
 p.vx+=ax*dt;p.vy+=ay*dt;p.ox+=p.vx*dt;p.oy+=p.vy*dt;
}

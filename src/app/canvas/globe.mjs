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
// Dots on an even, staggered grid of latitude rows, kept where there is land.
export function landParticles(){
 const list=[],rows=Math.floor(90/DOT_SPACING);
 for(let r=-rows;r<rows;r++){
  const lat=(r+.5)*DOT_SPACING,c=Math.cos(lat*RAD),y=Math.sin(lat*RAD),n=Math.round(360*c/DOT_SPACING);
  for(let i=0;i<n;i++){
   const lon=-180+(i+(r&1)/2)*360/n;
   // Unit vector with lon 0 facing the viewer: x right, y up, z towards viewer.
   if(isLand(lat,lon))list.push({x:c*Math.sin(lon*RAD),y,z:c*Math.cos(lon*RAD),ox:0,oy:0,vx:0,vy:0});
  }
 }
 return list;
}
// Turns the globe so `lon` faces the viewer, then tips the north pole forward.
export function rotation(lon,tilt=18){
 const a=-lon*RAD,t=tilt*RAD,ca=Math.cos(a),sa=Math.sin(a),ct=Math.cos(t),st=Math.sin(t);
 return p=>{const z=p.z*ca-p.x*sa;return {x:p.x*ca+p.z*sa,y:p.y*ct-z*st,z:p.y*st+z*ct}};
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {landParticles,rotation,spring,spherePoint} from './globe.mjs';
import {POINTS,LAND} from './land.mjs';
import {pack,helloGlobe} from './journey.js';

const bytes=atob(LAND);
function isLand(lat,lon){
 let best=0,distance=Infinity;
 for(let i=0;i<POINTS;i++){const p=spherePoint(i,POINTS),d=Math.hypot(p.lat-lat,(((p.lon-lon+540)%360)-180)*Math.cos(lat*Math.PI/180));if(d<distance){distance=d;best=i}}
 return !!(bytes.charCodeAt(best>>3)>>(best&7)&1);
}
test('particles cover land only',()=>{
 for(const [lat,lon] of [[45,-100],[-10,-55],[20,10],[60,100],[-25,135],[-85,0],[72,-40]])assert.ok(isLand(lat,lon),lat+','+lon);
 for(const [lat,lon] of [[0,-150],[30,-45],[-30,-15],[-20,80],[-55,-130]])assert.ok(!isLand(lat,lon),lat+','+lon);
 const share=landParticles().length/POINTS;
 assert.ok(share>.26&&share<.32);
});
test('rotation faces the requested longitude and keeps north up',()=>{
 const at=(lat,lon)=>{const a=lat*Math.PI/180,o=lon*Math.PI/180;return {x:Math.cos(a)*Math.sin(o),y:Math.sin(a),z:Math.cos(a)*Math.cos(o)}};
 const turn=rotation(-75);
 assert.ok(turn(at(18,-75)).z>.999);
 assert.ok(turn(at(0,-30)).x>0&&turn(at(0,-120)).x<0);
 assert.ok(turn(at(90,0)).y>.9&&turn(at(0,105)).z<0);
});
test('particles are pushed from the pointer, then spring back',()=>{
 const p={ox:0,oy:0,vx:0,vy:0};
 for(let i=0;i<120;i++)spring(p,10,0,{x:0,y:0},1/60,30,2600);
 assert.ok(p.ox>5&&Math.abs(p.oy)<.01);
 for(let i=0;i<240;i++)spring(p,10,0,null,1/30,30,2600);
 assert.ok(Math.hypot(p.ox,p.oy)<.01);
});
test('the hello-world connector starts at the globe edge',()=>{
 for(const mobile of [false,true]){
  const n=pack(mobile).nodes.find(n=>n.id==='hello-world');
  assert.equal(n.port,n.x+helloGlobe.x+helloGlobe.r);
  assert.ok(n.stand.y>n.y+helloGlobe.r);
 }
});

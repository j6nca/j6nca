import test from 'node:test';
import assert from 'node:assert/strict';
import {isLand,landParticles,rotation,spring,waterParticles} from './globe.mjs';
import {CONTINENTS,PILL_HEIGHT} from './continents.mjs';
import {pack,helloGlobe} from './journey.js';

test('dots fill the continent pills and leave the ocean empty',()=>{
 for(const [lat,lon] of [[45,-100],[-10,-55],[20,10],[60,100],[-25,130]])assert.ok(isLand(lat,lon),lat+','+lon);
 for(const [lat,lon] of [[0,-150],[30,-45],[-30,-15],[-20,80],[-55,-130],[-85,0]])assert.ok(!isLand(lat,lon),lat+','+lon);
 const dots=landParticles();
 assert.ok(dots.length>3000&&dots.length<9000);
 for(const p of dots)assert.ok(Math.abs(Math.hypot(p.x,p.y,p.z)-1)<1e-9);
});
test('pills have round ends and valid spans',()=>{
 const half=PILL_HEIGHT/2,[lat,west]=CONTINENTS.southAmerica.at(-1);
 assert.ok(isLand(lat,west+.5)&&!isLand(lat-half+.2,west+.5));
 assert.ok(isLand(67.5,-178)); // The easternmost pill runs past the date line.
 for(const [,w,e] of Object.values(CONTINENTS).flat())assert.ok(e>w&&w>=-180&&e-w<360);
});
test('rotation faces the requested longitude and keeps north up',()=>{
 const at=(lat,lon)=>{const a=lat*Math.PI/180,o=lon*Math.PI/180;return {x:Math.cos(a)*Math.sin(o),y:Math.sin(a),z:Math.cos(a)*Math.cos(o)}};
 const turn=rotation(-75);
 assert.ok(turn(at(18,-75)).z>.999);
 assert.ok(turn(at(0,-30)).x>0&&turn(at(0,-120)).x<0);
 assert.ok(turn(at(90,0)).y>.9&&turn(at(0,105)).z<0);
});
const feel={reach:30,push:2600,pull:110,drag:11};
test('particles are pushed from the pointer, then spring back to a full stop',()=>{
 const p={ox:0,oy:0,vx:0,vy:0};
 for(let i=0;i<120;i++)spring(p,10,0,{x:0,y:0},1/60,feel);
 assert.ok(p.ox>5&&Math.abs(p.oy)<.01);
 for(let i=0;i<240;i++)spring(p,10,0,null,1/30,feel);
 assert.deepEqual(p,{ox:0,oy:0,vx:0,vy:0});
 spring(p,10,0,{x:100,y:0},1/60,feel);
 assert.deepEqual(p,{ox:0,oy:0,vx:0,vy:0});
});
test('water has the requested puffs, and specks only over the ocean',()=>{
 const water=waterParticles(200,50),specks=water.filter(p=>!p.puff);
 assert.equal(water.length,250);assert.equal(specks.length,50);
 for(const p of specks)assert.ok(!isLand(Math.asin(p.y)*180/Math.PI,Math.atan2(p.x,p.z)*180/Math.PI));
 assert.deepEqual(water,waterParticles(200,50));
});
test('the hello-world connector starts at the globe edge',()=>{
 for(const mobile of [false,true]){
  const n=pack(mobile).nodes.find(n=>n.id==='hello-world');
  assert.equal(n.port,n.x+helloGlobe.x+helloGlobe.edge);
  assert.ok(n.stand.y>n.y+helloGlobe.edge);
 }
});

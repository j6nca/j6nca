import test from 'node:test';
import assert from 'node:assert/strict';
import {isLand,landParticles,rotation,spring,waterParticles} from './globe.mjs';
import {CONTINENTS,PILL_HEIGHT} from './continents.mjs';
import {edgePath,helloGlobe,pack,wordScale} from './journey.js';
import {lettering} from './lettering.mjs';
import {proximity} from './proximity.mjs';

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
for(const mobile of [false,true]){
 const {nodes,edges}=pack(mobile),byId=new Map(nodes.map(n=>[n.id,n])),main=nodes.filter(n=>n.main);
 test('main-line connectors stop short of the words: '+mobile,()=>{
  assert.deepEqual(main.map(n=>n.id),['hello-world','career','projects','life','contact']);
  assert.equal(main[0].right,main[0].x+helloGlobe.x+helloGlobe.edge);
  for(const n of main.slice(1)){
   const half=lettering(n.title).width*wordScale/2;
   assert.ok(n.left<n.x-half&&n.right>n.x+half);
  }
  for(const [a,b] of edges){
   const p=byId.get(a),q=byId.get(b);
   if(p.main&&q.main){assert.equal(edgePath(p,q),'M'+p.right+' '+p.y+' L'+q.left+' '+q.y);assert.ok(q.left>p.right)}
   else if(p.main)assert.equal(edgePath(p,q),'M'+p.x+' '+(q.y>p.y?p.bottom:p.top)+' L'+q.x+' '+q.y);
  }
 });
 test('visitors taken to a word stand out of range of every card: '+mobile,()=>{
  const cards=nodes.filter(q=>!q.main&&!q.layoutOnly);
  for(const n of main)for(const at of [n.stand,n.standShort])if(at)assert.equal(proximity(at,cards,null),null,n.id);
 });
}

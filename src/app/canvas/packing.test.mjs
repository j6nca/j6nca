import test from 'node:test';
import assert from 'node:assert/strict';
import {pack,projectTree} from './journey.js';

test('project canvas stays curated and labels each project by category',()=>{
 const projects=pack().nodes.filter(n=>n.project);
 assert.deepEqual(projects.map(n=>n.id).sort(),['3d-space','beacon','keeb-test','kube-cats','orca-idle']);
 assert.deepEqual(Object.fromEntries(projects.map(n=>[n.id,n.category])),{
  '3d-space':'3D Printing',
  beacon:'Observability',
  'orca-idle':'AI',
  'kube-cats':'Kubernetes',
  'keeb-test':'Tools'
 });
});

for(const mobile of [false,true]){
 test('rightward hierarchy and orthogonal edges: '+mobile,()=>{
  const a=pack(mobile),b=pack(mobile);
  assert.deepEqual(a,b);
  const byId=new Map(a.nodes.map(n=>[n.id,n]));
  assert.equal(byId.size,a.nodes.length);
  for(const [from,to] of a.edges){
   const p=byId.get(from),q=byId.get(to);
   assert.ok(p&&q);
   assert.ok(p.x===q.x||p.y===q.y);
   if(p.y===q.y)assert.ok(q.x>p.x);
  }
  for(const n of a.nodes){
   assert.ok(n.x+72<=a.width&&n.y+27<=a.height);
   if(['beacon','orca-idle','kube-cats'].includes(n.id)){
    assert.ok(n.x>byId.get(n.parent).x);
    assert.equal(n.y,byId.get(n.parent).y);
   }
  }
 });
 test('additional projects expand rightward bounds: '+mobile,()=>{
  const tree=structuredClone(projectTree);
  tree[0].children[2].projects.push(...Array.from({length:10},(_,i)=>['extra-'+i,'Extra '+i]));
  const a=pack(mobile,tree);
  assert.ok(a.width>pack(mobile).width);
  assert.ok(a.nodes.find(n=>n.id==='extra-9').x>a.nodes.find(n=>n.id==='kube-cats').x);
 });
}

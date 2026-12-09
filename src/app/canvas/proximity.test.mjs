import test from 'node:test';
import assert from 'node:assert/strict';
import {proximity} from './proximity.mjs';
const nodes=[{id:'a',x:0,y:0},{id:'b',x:400,y:0}];
test('entry, dismissal latch, exit and re-entry',()=>{
 let near=proximity({x:125,y:0},nodes,null);assert.equal(near,'a');
 // Dismissal does not reset the range latch.
 assert.equal(proximity({x:140,y:0},nodes,near),'a');
 assert.equal(proximity({x:154,y:0},nodes,near),'a');
 near=proximity({x:156,y:0},nodes,near);assert.equal(near,null);
 assert.equal(proximity({x:140,y:0},nodes,near),null);
 assert.equal(proximity({x:129,y:0},nodes,near),'a');
});
test('next destination and vertical distance',()=>{
 assert.equal(proximity({x:400,y:100},nodes,'a'),'b');
 assert.equal(proximity({x:0,y:194},nodes,null),'a');
 assert.equal(proximity({x:0,y:196},nodes,null),null);
 assert.equal(proximity({x:0,y:232},nodes,'a'),'a');
 assert.equal(proximity({x:0,y:233},nodes,'a'),null);
 assert.equal(proximity({x:131,y:0},nodes,null),null);
});

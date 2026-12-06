import test from 'node:test';
import assert from 'node:assert/strict';
import {ease,cameraAxis,bounds} from './camera.mjs';
test('easing is frame rate independent',()=>{assert.ok(Math.abs((1-ease(5,1/60))**60-(1-ease(5,1/120))**120)<1e-10)});
test('look ahead follows direction and is capped',()=>{assert.ok(cameraAxis(0,200,220,400,1,.016)<0);assert.equal(cameraAxis(0,200,10000,400,1,.016),cameraAxis(0,200,1000,400,1,.016))});
test('camera bounds center small worlds and clamp large ones',()=>{assert.equal(bounds(20,400,200,1),100);assert.equal(bounds(-900,400,1000,1),-600);assert.equal(bounds(20,400,1000,1),0)});

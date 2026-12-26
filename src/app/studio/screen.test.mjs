import test from 'node:test'
import assert from 'node:assert/strict'
import { quadMatrix, screenDimensions, screenCenter, screenNormal, screenViewport, galleryScroll, SCREEN_ASPECT } from './screen.mjs'

const transform = (m,x,y) => {
  const w=m[3]*x+m[7]*y+m[15]
  return [(m[0]*x+m[4]*y+m[12])/w,(m[1]*x+m[5]*y+m[13])/w]
}

test('the live browser maps all four corners to the projected screen',()=>{
  for(const q of [[[20,40],[700,40],[700,500],[20,500]],[[200,80],[980,130],[870,590],[110,540]],[[150,200],[900,150],[1150,710],[70,760]]]) {
    const w=1250,h=800,m=quadMatrix(q,w,h)
    assert.ok(m.every(Number.isFinite))
    const corners=[[0,0],[w,0],[w,h],[0,h]]
    corners.forEach(([x,y],i)=>transform(m,x,y).forEach((v,j)=>assert.ok(Math.abs(v-q[i][j])<1e-8)))
  }
  assert.equal(quadMatrix([[0,0],[0,0],[0,0],[0,0]],0,100),null)
})

test('projected screen dimensions hold the display aspect and phone center column',()=>{
  for(const [w,h] of [[1440,900],[390,844],[1024,720]]) {
    const p=screenDimensions(w,h)
    assert.ok(Math.abs(p.width/p.height-SCREEN_ASPECT)<1e-9)
    assert.ok(p.height<h)
    assert.ok(Math.abs(p.height/h-screenViewport(w/h,w<760).heightFraction)<1e-9)
    if(w<760){ assert.ok(p.width>w);assert.ok(p.columnWidth<w) }
    else assert.ok(p.width<w)
  }
  assert.ok(screenCenter()[1]>1)
  assert.ok(Math.abs(Math.hypot(...screenNormal())-1)<1e-9)
})

test('document scrolling is clamped and reversible within the browser',()=>{
  assert.equal(galleryScroll(900,1000,1600),0)
  assert.equal(galleryScroll(1320,1000,1600),320)
  assert.equal(galleryScroll(2900,1000,1600),1600)
  assert.equal(galleryScroll(1320,1000,1600),320)
  assert.equal(galleryScroll(2000,1000,0),0)
})

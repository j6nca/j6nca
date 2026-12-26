import test from 'node:test'
import assert from 'node:assert/strict'
import { buildBeats, workLimit, sampleTimeline, poseFor, interpolatePose, careerOverlayOpacity, stickerFor } from './timeline.mjs'

test('work limit is bounded and configurable', () => {
  assert.equal(workLimit(undefined, 7), 3)
  assert.equal(workLimit('all', 7), 7)
  assert.equal(workLimit('20', 7), 7)
  assert.equal(workLimit('-2', 7), 0)
  assert.equal(workLimit('bad', 2), 2)
})
test('beats return overhead before opening, then projects and contact', () => {
  const beats = buildBeats(3)
  assert.deepEqual(beats.map(b => b.kind), ['intro','overview','experience','experience','experience','overhead','open','projects','projects-end','contact'])
  assert.deepEqual(beats.filter(b => b.kind === 'experience').map(b => b.side), ['right','right','right'])
  assert.equal(new Set(beats.map(b => b.id)).size, beats.length)
})
test('scroll samples are bounded, reversible, and respect unequal section lengths', () => {
  const offsets = [0, 700, 1500, 2800]
  assert.deepEqual(sampleTimeline(1100, offsets), { from:1, to:2, t:.5, active:2 })
  assert.equal(sampleTimeline(-100, offsets).t, 0)
  assert.equal(sampleTimeline(9000, offsets).active, 3)
  assert.equal(sampleTimeline(700, offsets).active, 1)
})
test('portrait and landscape poses are finite, the hinge only opens after overhead', () => {
  const beats = buildBeats(7)
  for (const aspect of [.45, 1, 1.85]) {
    const poses = beats.map(b => poseFor(b, aspect, aspect < 1))
    for (const p of poses) {
      assert.ok(p.distance > 0)
      assert.ok(Object.values(p).flat().every(Number.isFinite))
    }
    const i = beats.findIndex(b => b.kind === 'overhead')
    assert.equal(poses[i].lid, 0)
    assert.ok(poses[i+1].lid < -Math.PI / 2)
    assert.equal(interpolatePose(poses[i], poses[i+1], 0).lid, 0)
    assert.equal(interpolatePose(poses[i], poses[i+1], 1).lid, poses[i+1].lid)
  }
})

test('career stickers pan in one continuous composition with a constant overlay and scale', () => {
  const beats = buildBeats(7)
  const career = beats.filter(b => b.kind === 'experience')
  for (const aspect of [.45,1.8]) {
    const poses = career.map(b=>poseFor(b,aspect,aspect<1))
    for (let i=0;i<career.length-1;i++) {
      const a=poses[i],b=poses[i+1]
      assert.deepEqual(a.position,b.position)
      assert.deepEqual(a.direction,b.direction)
      assert.equal(a.distance,b.distance)
      assert.equal(a.target[0],stickerFor(i).x)
      assert.equal(b.target[2],stickerFor(i+1).z)
      assert.deepEqual(interpolatePose(a,b,0),a)
      assert.deepEqual(interpolatePose(a,b,1),b)
      for (const t of [0,.25,.5,.75,1]) assert.equal(careerOverlayOpacity(career[i],career[i+1],t),1)
    }
    assert.equal(careerOverlayOpacity(beats[1],career[0],0),0)
    assert.equal(careerOverlayOpacity(beats[1],career[0],1),1)
    assert.equal(careerOverlayOpacity(beats[1],career[0],.5),.5)
    assert.equal(careerOverlayOpacity(career[0],beats[1],.5),.5)
    assert.equal(careerOverlayOpacity(career.at(-1),beats.find(b=>b.kind==='overhead'),1),0)
  }
})

test('projects camera remains locked while the browser content scrolls', () => {
  const beats=buildBeats(3)
  for(const [aspect,mobile] of [[1.6,false],[.46,true]]) {
    const a=poseFor(beats.find(b=>b.kind==='projects'),aspect,mobile)
    const b=poseFor(beats.find(b=>b.kind==='projects-end'),aspect,mobile)
    assert.deepEqual(a,b)
    assert.deepEqual(interpolatePose(a,b,.5),a)
  }
})

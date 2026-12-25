import test from 'node:test'
import assert from 'node:assert/strict'
import { buildBeats, workLimit, sampleTimeline, poseFor, interpolatePose } from './timeline.mjs'

test('work limit is bounded and configurable', () => {
  assert.equal(workLimit(undefined, 7), 3)
  assert.equal(workLimit('all', 7), 7)
  assert.equal(workLimit('20', 7), 7)
  assert.equal(workLimit('-2', 7), 0)
  assert.equal(workLimit('bad', 2), 2)
})
test('beats return overhead before opening, then projects and contact', () => {
  const beats = buildBeats(3)
  assert.deepEqual(beats.map(b => b.kind), ['intro','overview','experience','experience','experience','overhead','open','projects','contact'])
  assert.deepEqual(beats.filter(b => b.kind === 'experience').map(b => b.side), ['right','left','right'])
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

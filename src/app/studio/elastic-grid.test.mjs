import test from 'node:test'
import assert from 'node:assert/strict'
import {
  GRID, displaceGridPoint, advanceGridMotion, gridBackingScale,
  drawElasticGrid, mountElasticGrid,
} from './elastic-grid.mjs'

test('grid bends radially near the pointer but not at rest or outside its field', () => {
  const pointer = { x: 300, y: 250, strength: 1 }
  assert.deepEqual(displaceGridPoint(300, 250, pointer), [300, 250])
  const [rx, ry] = displaceGridPoint(345, 250, pointer)
  const [lx, ly] = displaceGridPoint(255, 250, pointer)
  assert.ok(rx > 345 && lx < 255)
  assert.ok(Math.abs(rx + lx - 600) < 1e-8)
  assert.equal(ry, 250)
  assert.equal(ly, 250)
  assert.ok(rx - 345 < GRID.strength)
  assert.deepEqual(displaceGridPoint(1000, 250, pointer), [1000, 250])
  assert.deepEqual(displaceGridPoint(345, 250, { ...pointer, strength: 0 }), [345, 250])
  const edge = pointer.x + GRID.range
  assert.ok(Math.abs(displaceGridPoint(edge - .01, 250, pointer)[0] - edge + .01) < .001)
})

test('damping is time based, reversible, and reaches an exact idle target', () => {
  const initial = { x: 0, y: 0, strength: 0 }
  const target = { x: 100, y: 80, strength: 1 }
  const big = advanceGridMotion(initial, target, .1)
  let small = initial
  for (let i = 0; i < 6; i++) small = advanceGridMotion(small, target, 1 / 60)
  for (const axis of ['x', 'y', 'strength']) assert.ok(Math.abs(big[axis] - small[axis]) < 1e-8)
  let current = initial
  for (let i = 0; i < 120 && current !== target; i++) current = advanceGridMotion(current, target, 1 / 60)
  assert.equal(current, target)
  const rest = { ...target, strength: 0 }
  for (let i = 0; i < 120 && current !== rest; i++) current = advanceGridMotion(current, rest, 1 / 60)
  assert.equal(current, rest)
})

test('backing resolution stays bounded across standard, Retina and ultrawide screens', () => {
  for (const [w, h, dpr] of [[1280, 720, 1], [1440, 900, 2], [3840, 2160, 2], [7680, 4320, 3]]) {
    const scale = gridBackingScale(w, h, dpr)
    assert.ok(scale > 0 && scale <= 1.5 && scale <= dpr)
    assert.ok(w * h * scale ** 2 <= 4_000_001)
  }
})

function context() {
  const stats = { lines: 0, strokes: 0, clears: 0 }
  const ctx = {
    clearRect() { stats.clears++ },
    setTransform() {},
    beginPath() {},
    moveTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)) },
    lineTo(x, y) { assert.ok(Number.isFinite(x) && Number.isFinite(y)); stats.lines++ },
    stroke() { stats.strokes++ },
  }
  return { ctx, stats }
}

test('renderer samples just the local distortion and draws simple lines when idle', () => {
  const { ctx, stats } = context()
  drawElasticGrid(ctx, 2560, 1440, { x: 500, y: 600, strength: 0 }, '#242322')
  const idle = stats.lines
  assert.ok(idle < 200)
  assert.equal(stats.strokes, 2)
  drawElasticGrid(ctx, 2560, 1440, { x: 500, y: 600, strength: 1 }, '#242322')
  const active = stats.lines - idle
  assert.ok(active > idle && active < 4000)
  assert.equal(stats.strokes, 4)
  assert.equal(ctx.globalAlpha, 1)
  assert.equal(ctx.strokeStyle, '#242322')
})

function fixture({ fine = true, reduce = false, supported = true } = {}) {
  const { ctx, stats } = context()
  const events = new Map(), docEvents = new Map(), frames = new Map()
  let seq = 0, time = 0
  function media(matches) {
    const callbacks = new Set()
    return {
      matches, callbacks,
      addEventListener(_, fn) { callbacks.add(fn) },
      removeEventListener(_, fn) { callbacks.delete(fn) },
      set(value) { this.matches = value; for (const fn of callbacks) fn() },
    }
  }
  const hover = media(fine), motion = media(reduce)
  let contextRequests = 0
  const canvas = {
    width: 300, height: 150, dataset: {},
    getContext() { contextRequests++; return supported ? ctx : null },
    getBoundingClientRect() { return { width: 1200, height: 800, left: 0, top: 0 } },
  }
  const win = {
    devicePixelRatio: 2, getComputedStyle() { return { color: '#242322' } },
    document: {
      hidden: false,
      addEventListener(name, fn) { docEvents.set(name, fn) },
      removeEventListener(name, fn) { if (docEvents.get(name) === fn) docEvents.delete(name) },
    },
    matchMedia(query) { return query.includes('any-hover') ? hover : motion },
    requestAnimationFrame(fn) { frames.set(++seq, fn); return seq },
    cancelAnimationFrame(id) { frames.delete(id) },
    addEventListener(name, fn) { events.set(name, fn) },
    removeEventListener(name, fn) { if (events.get(name) === fn) events.delete(name) },
  }
  const emit = (name, event = {}) => events.get(name)?.(event)
  const flush = () => {
    for (let step = 0; step < 200 && frames.size; step++) {
      const pending = [...frames.values()]
      frames.clear()
      time += 1000 / 60
      pending.forEach(fn => fn(time))
    }
    assert.equal(frames.size, 0, 'grid must stop issuing frames at rest')
  }
  return { canvas, win, frames, events, docEvents, stats, hover, motion, emit, flush,
    contextRequests: () => contextRequests }
}

test('desktop pointer animates, settles, leaves smoothly, and does not consume touch input', () => {
  const f = fixture()
  const cleanup = mountElasticGrid(f.canvas, f.win)
  assert.equal(f.canvas.dataset.ready, 'true')
  assert.equal(f.frames.size, 0)
  assert.equal(f.stats.clears, 1)
  f.emit('pointermove', { pointerType: 'touch', clientX: 100, clientY: 100 })
  assert.equal(f.frames.size, 0)
  f.emit('pointermove', { pointerType: 'mouse', clientX: 200, clientY: 300 })
  assert.equal(f.frames.size, 1)
  f.flush()
  const count = f.stats.clears
  assert.ok(count > 1)
  // Moving between elements is not the same as leaving the viewport.
  f.emit('pointerout', { relatedTarget: {} })
  assert.equal(f.frames.size, 0)
  f.emit('pointerout', { relatedTarget: null })
  f.flush()
  assert.ok(f.stats.clears > count)
  cleanup()
  assert.equal(f.events.size, 0)
  assert.equal(f.docEvents.size, 0)
  assert.equal(f.frames.size, 0)
  assert.equal(f.canvas.dataset.ready, undefined)
})

test('coarse pointer, reduced motion and unavailable canvas keep the static fallback', () => {
  for (const options of [{ fine: false }, { reduce: true }, { supported: false }]) {
    const f = fixture(options)
    const cleanup = mountElasticGrid(f.canvas, f.win)
    assert.equal(f.canvas.dataset.ready, undefined)
    assert.equal(f.events.size, 0)
    assert.equal(f.frames.size, 0)
    assert.equal(f.contextRequests(), options.supported === false ? 1 : 0)
    cleanup()
    assert.equal(f.hover.callbacks.size, 0)
    assert.equal(f.motion.callbacks.size, 0)
  }
})

test('changing motion preference stops pending frames and restores the CSS fallback', () => {
  const f = fixture()
  const cleanup = mountElasticGrid(f.canvas, f.win)
  f.emit('pointermove', { pointerType: 'mouse', clientX: 200, clientY: 300 })
  assert.equal(f.frames.size, 1)
  f.motion.set(true)
  assert.equal(f.frames.size, 0)
  assert.equal(f.events.size, 0)
  assert.equal(f.canvas.dataset.ready, undefined)
  f.motion.set(false)
  assert.equal(f.canvas.dataset.ready, 'true')
  cleanup()
})

// All geometry is expressed in viewport CSS pixels. The values are adapted
// from the approved Elastic grid preview, with a slightly softer line weight.
export const GRID = Object.freeze({
  pitch: 25, sample: 6, radius: 104, range: 250,
  strength: 42, opacity: .12, lineWidth: .85,
})

export function displaceGridPoint(x, y, pointer) {
  const dx = x - pointer.x, dy = y - pointer.y
  const r = Math.hypot(dx, dy)
  if (pointer.strength <= 0 || r >= GRID.range) return [x, y]
  // Taper the small tail to exactly zero so the field joins straight lines
  // seamlessly, even when we skip sampling the rest of the viewport.
  const taper = Math.min(1, (GRID.range - r) / (GRID.range - 2 * GRID.radius))
  const f = GRID.strength * pointer.strength * Math.exp(-((r / GRID.radius) ** 2))
    * taper * taper * (3 - 2 * taper) / (r + 19)
  return [x + dx * f, y + dy * f]
}

// Time-based easing makes the effect feel the same on 60 and 120 Hz displays.
// Return the exact target when settled so consumers can stop requesting frames.
export function advanceGridMotion(current, target, seconds) {
  const alpha = 1 - Math.exp(-14 * Math.max(0, seconds))
  const next = {
    x: current.x + (target.x - current.x) * alpha,
    y: current.y + (target.y - current.y) * alpha,
    strength: current.strength + (target.strength - current.strength) * alpha,
  }
  return Math.abs(next.x - target.x) + Math.abs(next.y - target.y) < .25
    && Math.abs(next.strength - target.strength) < .004 ? target : next
}

export function gridBackingScale(width, height, devicePixelRatio = 1) {
  // Cap pixel count as well as device scale on large/high-DPI monitors.
  return Math.min(devicePixelRatio, 1.5, Math.sqrt(4_000_000 / Math.max(1, width * height)))
}

export function drawElasticGrid(ctx, width, height, pointer, color) {
  ctx.clearRect(0, 0, width, height)
  ctx.strokeStyle = color
  ctx.lineWidth = GRID.lineWidth
  ctx.globalAlpha = GRID.opacity
  const active = pointer.strength > 0
  for (const vertical of [true, false]) {
    const fixedLimit = vertical ? width : height
    const alongLimit = vertical ? height : width
    const start = -GRID.pitch, end = alongLimit + GRID.pitch
    const centerAlong = vertical ? pointer.y : pointer.x
    const centerAcross = vertical ? pointer.x : pointer.y
    ctx.beginPath()
    for (let fixed = .5 - GRID.pitch; fixed <= fixedLimit + GRID.pitch; fixed += GRID.pitch) {
      const across = Math.abs(fixed - centerAcross)
      const point = (v, deformed) => {
        const x = vertical ? fixed : v, y = vertical ? v : fixed
        return deformed ? displaceGridPoint(x, y, pointer) : [x, y]
      }
      // Only resample the part of a line inside the small pointer field.
      // Every other line is a single cheap, straight segment.
      if (!active || across >= GRID.range) {
        ctx.moveTo(...point(start, false))
        ctx.lineTo(...point(end, false))
        continue
      }
      const reach = Math.sqrt(GRID.range ** 2 - across ** 2)
      const lo = Math.max(start, centerAlong - reach)
      const hi = Math.min(end, centerAlong + reach)
      if (lo >= hi) {
        ctx.moveTo(...point(start, false))
        ctx.lineTo(...point(end, false))
        continue
      }
      ctx.moveTo(...point(start, lo === start))
      if (lo > start) ctx.lineTo(...point(lo, true))
      for (let v = lo + GRID.sample; v < hi; v += GRID.sample) ctx.lineTo(...point(v, true))
      ctx.lineTo(...point(hi, true))
      if (hi < end) ctx.lineTo(...point(end, false))
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

// DOM-only controller, kept independent of React, WebGL and the timeline.
// The static CSS pattern remains visible if canvas is unavailable.
export function mountElasticGrid(canvas, win = window) {
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const fine = win.matchMedia('(any-hover: hover) and (any-pointer: fine)')
  let stop = null
  const sync = () => {
    if (fine.matches && !motion.matches) {
      if (!stop) stop = startGrid(canvas, win)
    } else if (stop) {
      stop()
      stop = null
    }
  }
  motion.addEventListener('change', sync)
  fine.addEventListener('change', sync)
  sync()
  return () => {
    motion.removeEventListener('change', sync)
    fine.removeEventListener('change', sync)
    stop?.()
  }
}

function startGrid(canvas, win) {
  let ctx
  try { ctx = canvas.getContext('2d') } catch { return null }
  if (!ctx) return null
  const doc = win.document
  let width = 0, height = 0, left = 0, top = 0, color = ''
  let frame = null, previousTime = null
  let target = { x: 0, y: 0, strength: 0 }
  let current = target

  const draw = () => {
    if (width > 0 && height > 0) drawElasticGrid(ctx, width, height, current, color)
  }
  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    width = rect.width; height = rect.height; left = rect.left; top = rect.top
    color = win.getComputedStyle(canvas).color
    const scale = gridBackingScale(width, height, win.devicePixelRatio || 1)
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
    draw()
    canvas.dataset.ready = 'true'
  }
  const tick = timestamp => {
    frame = null
    const dt = previousTime == null ? 1 / 60 : Math.min(.05, (timestamp - previousTime) / 1000)
    previousTime = timestamp
    current = advanceGridMotion(current, target, dt)
    draw()
    if (current !== target) frame = win.requestAnimationFrame(tick)
    else previousTime = null
  }
  const wake = () => {
    if (frame === null) frame = win.requestAnimationFrame(tick)
  }
  const move = event => {
    // Never follow touch gestures or capture interaction from the page.
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return
    const x = event.clientX - left, y = event.clientY - top
    if (current.strength === 0 && target.strength === 0) current = { x, y, strength: 0 }
    target = { x, y, strength: 1 }
    wake()
  }
  const relax = () => {
    if (current.strength === 0 && target.strength === 0) return
    target = { x: current.x, y: current.y, strength: 0 }
    wake()
  }
  const leave = event => { if (!event.relatedTarget) relax() }
  const visibility = () => {
    if (!doc.hidden) return
    if (frame !== null) win.cancelAnimationFrame(frame)
    frame = null; previousTime = null
    target = { x: current.x, y: current.y, strength: 0 }
    current = target
    draw()
  }

  resize()
  win.addEventListener('resize', resize, { passive: true })
  win.addEventListener('pointermove', move, { passive: true })
  win.addEventListener('pointerout', leave, { passive: true })
  win.addEventListener('pointercancel', relax, { passive: true })
  win.addEventListener('blur', relax)
  doc.addEventListener('visibilitychange', visibility)
  return () => {
    if (frame !== null) win.cancelAnimationFrame(frame)
    win.removeEventListener('resize', resize)
    win.removeEventListener('pointermove', move)
    win.removeEventListener('pointerout', leave)
    win.removeEventListener('pointercancel', relax)
    win.removeEventListener('blur', relax)
    doc.removeEventListener('visibilitychange', visibility)
    canvas.width = 1; canvas.height = 1
    delete canvas.dataset.ready
  }
}

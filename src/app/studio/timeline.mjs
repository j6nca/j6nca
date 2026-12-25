// All beats use measured document offsets rather than capturing wheel or touch
// input. The same reversible timeline works with a scrollbar and keyboard.
export const DEFAULT_WORK_LIMIT = 3
export const STICKER_LAYOUT = [
  { x: -.94, z: -.68, width: 1.16, angle: -.09, color: '#e7eef9', ink: '#152d5e' },
  { x: .48, z: -.69, width: 1.12, angle: .07, color: '#f9f9f8', ink: '#1458a0' },
  { x: -1.03, z: .04, width: 1.02, angle: .10, color: '#172942', ink: '#ffffff' },
  { x: .89, z: .05, width: 1.29, angle: -.08, color: '#e6f4f8', ink: '#145a73' },
  { x: -.9, z: .69, width: 1.04, angle: -.06, color: '#f7d75d', ink: '#171717' },
  { x: .11, z: .65, width: .62, angle: .1, color: '#087b42', ink: '#ffffff' },
  { x: .99, z: .67, width: .85, angle: -.10, color: '#f4e7f9', ink: '#693476' },
]

export function workLimit(value, total) {
  if (value === 'all') return total
  if (value == null || value === '') return Math.min(DEFAULT_WORK_LIMIT, total)
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(total, Math.max(0, Math.floor(n))) : Math.min(DEFAULT_WORK_LIMIT, total)
}

export function stickerFor(index) {
  return STICKER_LAYOUT[index] || { x: 0, z: 0, width: .8, angle: 0, color: '#eee', ink: '#222' }
}

export function buildBeats(count) {
  return [
    { id: 'hello', title: 'Introduction', kind: 'intro' },
    { id: 'work', title: 'Work', kind: 'overview' },
    ...Array.from({ length: count }, (_, i) => ({
      id: 'work-' + i, title: 'Experience ' + (i + 1), kind: 'experience', index: i,
      side: i % 2 === 0 ? 'right' : 'left',
    })),
    { id: 'return', title: 'Back to the lid', kind: 'overhead' },
    { id: 'open', title: 'Open the laptop', kind: 'open' },
    { id: 'projects', title: 'Projects', kind: 'projects' },
    { id: 'contact', title: 'Contact', kind: 'contact' },
  ]
}

export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t) }
export const mix = (a, b, t) => a + (b - a) * t

export function sampleTimeline(scroll, offsets) {
  if (offsets.length < 2) return { from: 0, to: 0, t: 0, active: 0 }
  let from = 0
  while (from < offsets.length - 1 && scroll >= offsets[from + 1]) from++
  const to = Math.min(from + 1, offsets.length - 1)
  const span = offsets[to] - offsets[from]
  const t = span > 0 ? clamp((scroll - offsets[from]) / span) : 0
  return { from, to, t, active: t < .5 ? from : to }
}

// Camera target = the subject, direction = unit-ish vector from it to camera;
// placement is in NDC (positive x/right, positive y/up). Fit keeps the device
// inside both portrait and landscape viewports. Separate poses for returning
// overhead and opening avoid an impossible lid/angle jump.
export function poseFor(beat, aspect, mobile) {
  const fit = (w, h, fw, fh) => Math.max(w / (2 * .344 * aspect * fw), h / (2 * .344 * fh))
  const base = { target: [0, .12, 0], direction: [0, 1, .035], position: [0, 0], distance: fit(3.5, 2.4, .72, .55), lid: 0 }
  switch (beat.kind) {
    case 'intro':
      return { ...base, direction: [1.05, 1.12, 1.72], distance: fit(3.8, 1.95, mobile ? .85 : .57, mobile ? .47 : .40), position: [0, mobile ? -.2 : -.25] }
    case 'overview':
      return { ...base, position: [0, -.02], distance: fit(3.5, 2.4, mobile ? .94 : .68, .55) }
    case 'experience': {
      const s = stickerFor(beat.index)
      return { ...base, target: [s.x, .18, s.z], direction: [0, 1, .045],
        distance: fit(s.width + .65, 1.08, mobile ? .90 : .39, mobile ? .4 : .6),
        position: mobile ? [0, .47] : [beat.side === 'right' ? -.46 : .46, .04] }
    }
    case 'overhead':
      return { ...base, position: [0, -.04], distance: fit(3.5, 2.4, mobile ? .94 : .68, .55) }
    case 'open':
      return { ...base, target: [0, .77, -.15], direction: [0, .62, 1.65],
        distance: fit(3.65, 2.3, mobile ? .91 : .64, mobile ? .66 : .48), position: [0, -.12], lid: -Math.PI * .59 }
    case 'projects':
      return { ...base, target: [0, 1.12, -1.42], direction: [0, .19, 1],
        distance: fit(3.34, 2.12, .98, .95), lid: -Math.PI * .59 }
    case 'contact':
      return { ...base, direction: [-.8, 1, 1.43], distance: fit(3.6, 1.75, mobile ? .78 : .42, .42),
        position: mobile ? [0, .43] : [.38, -.05], lid: 0 }
    default: return base
  }
}

export function interpolatePose(a, b, progress) {
  const t = ease(progress)
  return Object.fromEntries(Object.keys(a).map(k => [k, Array.isArray(a[k])
    ? a[k].map((v, i) => mix(v, b[k][i], t)) : mix(a[k], b[k], t)]))
}

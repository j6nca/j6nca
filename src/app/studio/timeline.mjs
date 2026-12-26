// Measured document offsets keep the camera synchronized with native scroll
// snapping, free scrolling within long sections, and programmatic navigation.
import { DEVICE, LID_Y } from './device.mjs'
import { OPEN_LID, SCREEN, SCREEN_FOV_TAN, screenCenter, screenNormal, screenViewport } from './screen.mjs'

export const DEFAULT_WORK_LIMIT = 3
export const STICKER_LAYOUT = [
  { x: -.94, z: -.60, width: .59, height: .67, angle: -.22 },
  { x: .72, z: -.70, width: .61, height: .62, angle: .17 },
  { x: -1.15, z: .48, width: .35, height: .58, angle: .24 },
  { x: .91, z: .49, width: .75, height: .45, angle: -.19 },
  { x: -.62, z: .03, width: .65, height: .23, angle: -.12 },
  { x: 1.20, z: -.17, width: .40, height: .36, angle: .26 },
  { x: -.19, z: .76, width: .45, height: .45, angle: -.16 },
]

export function workLimit(value, total) {
  if (value === 'all') return total
  if (value == null || value === '') return Math.min(DEFAULT_WORK_LIMIT, total)
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(total, Math.max(0, Math.floor(n))) : Math.min(DEFAULT_WORK_LIMIT, total)
}

export function stickerFor(index) {
  return STICKER_LAYOUT[index] || { x: 0, z: 0, width: .8, height: .32, angle: 0 }
}

// Decorative successor-company marks are intentionally independent of the
// résumé entries and their camera anchors. They never add a work beat.
const DECORATIVE_STICKERS = [
  { name: 'Snowflake', placement: { x: -.06, z: -.70, width: .41, height: .41, angle: -.13 } },
]

export function lidStickers(employers) {
  return [
    ...employers.slice(0, STICKER_LAYOUT.length).map((job, i) => ({
      name: job.name, placement: stickerFor(i), workIndex: i,
    })),
    ...DECORATIVE_STICKERS.map(sticker => ({ ...sticker, workIndex: null })),
  ]
}

export function buildBeats(count) {
  return [
    { id: 'hello', title: 'Introduction', kind: 'intro' },
    { id: 'work', title: 'Work', kind: 'overview' },
    ...Array.from({ length: count }, (_, i) => ({
      id: 'work-' + i, title: 'Experience ' + (i + 1), kind: 'experience', index: i,
      side: 'right',
    })),
    { id: 'return', title: 'Back to the lid', kind: 'overhead' },
    { id: 'open', title: 'Open the laptop', kind: 'open' },
    { id: 'projects', title: 'Projects', kind: 'projects' },
    { id: 'projects-end', title: 'Leave the screen', kind: 'projects-end' },
    { id: 'contact', title: 'Contact', kind: 'contact' },
  ]
}

export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t) }
export const mix = (a, b, t) => a + (b - a) * t

export function sampleTimeline(scroll, offsets, viewportHeight = Infinity) {
  if (offsets.length < 2) return { from: 0, to: 0, t: 0, active: 0 }
  let from = 0
  while (from < offsets.length - 1 && scroll >= offsets[from + 1]) from++
  const to = Math.min(from + 1, offsets.length - 1)
  // In an oversized section, hold its camera while visitors read the
  // extra content. Interpolate only through the final viewport of the beat.
  const start = Math.max(offsets[from], offsets[to] - Math.max(1, viewportHeight))
  const span = offsets[to] - start
  const t = span > 0 ? clamp((scroll - start) / span) : 0
  return { from, to, t, active: t < .5 ? from : to }
}

// Camera target = the subject, direction = unit-ish vector from it to camera;
// placement is in NDC (positive x/right, positive y/up). Fit keeps the device
// inside both portrait and landscape viewports. Separate poses for returning
// overhead and opening avoid an impossible lid/angle jump.
export function poseFor(beat, aspect, mobile) {
  const fit = (w, h, fw, fh) => Math.max(w / (2 * .344 * aspect * fw), h / (2 * .344 * fh))
  const base = { target: [0, LID_Y, 0], direction: [0, 1, .035], position: [0, 0], distance: fit(DEVICE.width+.1, DEVICE.depth+.12, .72, .55), lid: 0 }
  switch (beat.kind) {
    case 'intro':
      return { ...base, direction: [.86, 1.48, 2.05], distance: fit(3.5, 1.85, mobile ? .84 : .57, mobile ? .47 : .40), position: [0, mobile ? -.16 : -.22] }
    case 'overview':
      return { ...base, position: [0, -.02], distance: fit(DEVICE.width+.08, DEVICE.depth+.1, mobile ? .9 : .68, .55) }
    case 'experience': {
      const s = stickerFor(beat.index)
      return { ...base, target: [s.x, LID_Y + DEVICE.lidHeight/2, s.z], direction: [0, 1, .04],
        // Same angle, zoom and visual side at every career stop. Only the
        // target changes, so adjacent employers are a continuous pan.
        distance: fit(1.30, .93, mobile ? .88 : .34, mobile ? .4 : .6),
        position: mobile ? [0, .45] : [-.46, .08] }
    }
    case 'overhead':
      return { ...base, position: [0, -.04], distance: fit(DEVICE.width+.08, DEVICE.depth+.1, mobile ? .9 : .68, .55) }
    case 'open':
      return { ...base, target: [0, .90, -.20], direction: [0, .46, 1.70],
        distance: fit(3.40, 2.35, mobile ? .89 : .64, mobile ? .64 : .48), position: [0, -.12], lid: OPEN_LID }
    case 'projects':
    case 'projects-end': {
      const { heightFraction } = screenViewport(aspect, mobile)
      return { ...base, target: screenCenter(), direction: screenNormal(),
        distance: SCREEN.height / (2 * SCREEN_FOV_TAN * heightFraction),
        position: [0, -.035], lid: OPEN_LID }
    }
    case 'contact':
      return { ...base, direction: [-.8, 1, 1.43], distance: fit(3.3, 1.75, mobile ? .78 : .42, .42),
        position: mobile ? [0, .43] : [.38, -.05], lid: 0 }
    default: return base
  }
}

export function interpolatePose(a, b, progress) {
  const t = ease(progress)
  if (t === 0) return a
  if (t === 1) return b
  return Object.fromEntries(Object.keys(a).map(k => [k, Array.isArray(a[k])
    ? a[k].map((v, i) => mix(v, b[k][i], t)) : mix(a[k], b[k], t)]))
}

// Fade the translucent career notes in/out of the timeline without masking
// the scene. All career-to-career segments stay at 1.
export function careerOverlayOpacity(from, to, progress) {
  return mix(from.kind === 'experience' ? 1 : 0, to.kind === 'experience' ? 1 : 0, ease(progress))
}

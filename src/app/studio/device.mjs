// 14-inch MacBook Pro (M3 Pro/Max) footprint and closed height, in decimetres.
// Keep the lid, deck, decals and camera framing on the same coordinate system.
export const DEVICE = Object.freeze({
  width: 3.126, depth: 2.212, closedHeight: .155,
  baseHeight: .098, lidHeight: .042, seam: .007, footHeight: .008,
  corner: .084,
})
export const LID_Y = DEVICE.baseHeight + DEVICE.seam + DEVICE.lidHeight / 2
export const HINGE_Z = -DEVICE.depth / 2 + .012

// Each local artwork file is the real logo, including the older
// Cryptonumerics logo from its investor's portfolio. No remote client fetches.
export const EMPLOYER_ART = Object.freeze({
  'StackAdapt': { file: 'sticker-stackadapt.png' },
  'Tempo Software': { file: 'sticker-tempo.png' },
  'TimePlay': { file: 'sticker-timeplay.png' },
  'Cryptonumerics': { file: 'sticker-cryptonumerics.png' },
  'VIA Rail Canada': { file: 'sticker-via-rail.png' },
  'TD Bank': { file: 'sticker-td.png' },
  'Rave': { file: 'sticker-rave.png' },
  'Snowflake': { file: 'sticker-snowflake.svg' },
})

export function employerArt(name) {
  const key = name.split(' (')[0]
  const art = EMPLOYER_ART[key]
  return art ? { ...art, src: '/studio/employers/' + art.file } : null
}

// The physical display and its single interactive DOM surface share this
// geometry. Coordinates are relative to the rear hinge, before it rotates.
import { DEVICE, HINGE_Z, LID_Y } from './device.mjs'
export const OPEN_LID = -Math.PI * .59
export const SCREEN = Object.freeze({
  width: DEVICE.width - .100, height: DEVICE.depth - .142,
  y: -DEVICE.lidHeight/2 - .0038, z: DEVICE.depth/2 + .034,
})
export const SCREEN_ASPECT = SCREEN.width / SCREEN.height
export const SCREEN_FOV_TAN = Math.tan(38 * Math.PI / 360)

export function screenCenter(angle = OPEN_LID) {
  const c = Math.cos(angle), s = Math.sin(angle)
  return [0, LID_Y + c*SCREEN.y - s*SCREEN.z, HINGE_Z + s*SCREEN.y + c*SCREEN.z]
}

export function screenNormal(angle = OPEN_LID) {
  return [0, -Math.cos(angle), -Math.sin(angle)]
}

// The final frame fixes the logical DOM size once per resize. On phones the
// camera zooms farther into the central, single-column part of the screen;
// the rest of the physical landscape screen extends beyond the viewport.
export function screenViewport(aspect, mobile) {
  const heightFraction = mobile ? .825 : Math.min(.82, .88 * aspect / SCREEN_ASPECT)
  return { heightFraction, widthFraction: heightFraction * SCREEN_ASPECT / aspect }
}

export function screenDimensions(width, height) {
  const {heightFraction} = screenViewport(width / Math.max(height,1), width < 760)
  const h = height * heightFraction
  return { width: h * SCREEN_ASPECT, height: h, columnWidth: width < 760 ? width - 28 : null }
}

// Map a rectangle to four screen corners, preserving perspective. CSS
// matrix3d represents the exact same projective map as the WebGL camera.
// Points are ordered top-left, top-right, bottom-right, bottom-left.
export function quadMatrix(points, width, height) {
  if (width <= 0 || height <= 0 || points.some(p => p.some(v => !Number.isFinite(v)))) return null
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]] = points
  const dx1=x1-x2, dx2=x3-x2, dx3=x0-x1+x2-x3
  const dy1=y1-y2, dy2=y3-y2, dy3=y0-y1+y2-y3
  let g=0,h=0
  if (Math.abs(dx3)+Math.abs(dy3) > 1e-7) {
    const det=dx1*dy2-dx2*dy1
    if (Math.abs(det)<1e-7) return null
    g=(dx3*dy2-dx2*dy3)/det
    h=(dx1*dy3-dx3*dy1)/det
  }
  const a=x1-x0+g*x1, b=x3-x0+h*x3
  const d=y1-y0+g*y1, e=y3-y0+h*y3
  return [a/width,d/width,0,g/width,b/height,e/height,0,h/height,0,0,1,0,x0,y0,0,1]
}

// Native page scrolling advances the screen's actual browser body. The
// projects-end beat holds the camera steady until the full gallery is read.
export function galleryScroll(scroll, start, overflow) {
  return Math.min(Math.max(scroll - start, 0), Math.max(0, overflow))
}

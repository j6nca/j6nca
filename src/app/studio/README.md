# v6 — Laptop timeline

The landing page now renders this studio scene. The previous graph remains at
`/canvas` and its original implementation is unmodified. The printable résumé
remains at `/resume`.

## Configuration

* `NEXT_PUBLIC_PORTFOLIO_WORK_LIMIT`: number of most recent work entries shown
  (default 3), or `all`. Set this at build time for the static export.
* Work content and contact information are read from `resume/resume.json`.
* `data.js` displays only the existing curated `featured` projects from the
  graph, using their descriptions and media. Older résumé projects stay in the
  résumé. Update the featured list to change the showcase; add screenshots to
  local `public/images/projects` and set the relevant `media` field.
* `timeline.mjs` defines the scroll beats, individual sticker positions and
  camera poses. Desktop/portrait positioning is calculated from camera aspect.
* `device.mjs` defines the reference footprint and lid height, local employer
  artwork and source mapping. The 14-inch M3 Pro/Max MacBook Pro dimensions
  follow [Apple's technical specifications](https://support.apple.com/en-gb/117736).
* `LaptopModel.jsx` owns the machined enclosure geometry, keyboard deck,
  trackpad, display, hinge, local studio softboxes, and damped camera rig.
* All seven authentic employer logo assets and the decorative Snowflake successor-company logo live in `public/studio/employers`. Snowflake is not an additional work beat.
  See `SOURCES.md` there for attribution and provenance. Logo artwork is
  never stretched and does not rely on live third-party image fetching.
* Career shots share one angle, zoom, and side of the viewport. The camera
  pans only the target between stickers, and the translucent notes fade continuously
  on entry/exit. A feathered scrim sits behind the notes without masking the laptop.
* The 3D scene is client-only and renders on demand. The document owns scrolling,
  focus and keyboard/touch interaction. Reduced-motion/no-WebGL visitors get a
  static laptop illustration and all the same résumé, project and contact data.

## Validation

`npm run test:canvas` now includes the v6 timeline tests. The existing canvas
validation workflow continues to run lint, build, and its old route size budget.

## Die-cut stickers and continuous screen zoom

The sticker PNGs are symbol-first authentic logo art with transparent cutout
edges and white silhouette backing. The Apple mark is rotated so the stem
points toward the free/opening edge, opposite the rear hinge.

`screen.mjs` defines shared display geometry, the front-on closeup camera,
logical browser dimensions, and a four-corner perspective transform. The
same interactive DOM gallery is projected onto the physical display plane
from the first open-lid view through the zoom and browsing segment. There is
no canvas screenshot or crossfade to a second gallery. The document scroll
advances the clipped browser body; the extra `projects-end` beat holds the
camera still during browsing before pulling away and closing the lid. On
portrait viewports the camera zooms into the central, single-column browser
content. When WebGL/reduced-motion disables the model the gallery is rendered
in normal document flow.

## Scene snapping

The animated studio uses native vertical scroll snapping. Each scene is a
snap stop, except the Projects track: it combines gallery overflow and one
full viewport into an oversized snap area, so all cards remain scrollable
before the next stop (Contact). Longer career sections also remain readable;
the camera holds its pose until the last viewport of that section. Reduced
motion and no-WebGL visitors retain the ordinary document flow without blank
camera-only stages or mandatory snapping.

## Elastic grid

The fixed, monochrome grid is an independent background layer beneath the
laptop, notes and live browser. A cursor-local displacement field gently bends
the lines and eases back on pointer exit; all distant lines remain straight.
Canvas 2D draws only while the pointer is moving or the spring is settling,
with a capped backing resolution. Coarse-pointer and reduced-motion visitors
get a static CSS grid, with no event capture or animation. Theme changes
resynchronize the grid ink color without touching the camera or scroll snap.

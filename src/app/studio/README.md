# v6 — Laptop timeline

The landing page now renders this studio scene. The previous graph remains at
`/canvas` and its original implementation is unmodified. The printable résumé
remains at `/resume`.

## Configuration

* `NEXT_PUBLIC_PORTFOLIO_WORK_LIMIT`: number of most recent work entries shown
  (default 3), or `all`. Set this at build time for the static export.
* Work content and contact information are read from `resume/resume.json`.
* `data.js` uses the existing graph project descriptions and media, then includes
  older projects from the résumé without duplicates. Add screenshots to local
  `public/images/projects` and set the relevant `media` field.
* `timeline.mjs` defines the scroll beats, individual sticker positions and
  camera poses. Desktop/portrait positioning is calculated from camera aspect.
* `LaptopModel.jsx` owns the procedural geometry and lid hinge. First-pass
  employer-name sticker textures are drawn locally; replace these with approved
  company logo art during the visual-polish pass.
* The 3D scene is client-only and renders on demand. The document owns scrolling,
  focus and keyboard/touch interaction. Reduced-motion/no-WebGL visitors get a
  static laptop illustration and all the same résumé, project and contact data.

## Validation

`npm run test:canvas` now includes the v6 timeline tests. The existing canvas
validation workflow continues to run lint, build, and its old route size budget.

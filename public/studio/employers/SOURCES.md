# Local employer logo artwork

These logos identify the employers in Jonathan's own résumé; they are not
implied endorsements. The logos/trademarks belong to their respective owners.
The PNGs preserve original artwork aspect ratios; SVG paths have been
rasterized, transparent padding trimmed, and larger artwork downsampled for
the WebGL textures. No logo artwork is fetched from a third party at runtime.

| Local asset | Source |
| --- | --- |
| stackadapt.png | [StackAdapt media kit](https://www.stackadapt.com/news/media-kit), [official logo ZIP](https://d343x6qscsp61h.cloudfront.net/sites/3/20250617190423/StackAdapt-Logo.zip), black-wordmark SVG |
| tempo.png | [Tempo partner resources](https://www.tempo.io/partners/resources), official embedded header SVG with the site's own CSS colors |
| timeplay.png | [TimePlay official header logo](https://www.timeplay.com/wp-content/uploads/2026/08/Header_Logo.svg) |
| cryptonumerics.png | [Lux Capital's archived company portfolio](https://www.luxcapital.com/companies/cryptonumerics), company's logo art |
| via-rail.png | [VIA Rail official header logo](https://www.viarail.ca/webstatic/dist/generic/svg/logo/logo-viarail.svg) |
| td.png | [TD official site logo](https://www.td.com/content/dam/tdct/images/navigation-header-and-footer/td-logo-desktop.png) |
| rave.png | [Rave official logo](https://rave.io/img/rave-white-logo.png) |
| apple.png | [Simple Icons Apple vector](https://cdn.jsdelivr.net/npm/simple-icons@v16/icons/apple.svg); the Apple mark identifies the modeled device |

The available variants for Tempo and TimePlay are contemporary rather than
necessarily from the employment dates. To change one, replace its corresponding
local artwork or update `src/app/studio/device.mjs`. The geometry and camera
positions are independent of artwork dimensions.

## Symbol-first die-cut stickers

The `sticker-*.png` artwork is derived from the original manufacturer/company
assets. These transparent PNGs preserve original colors and shapes, with
white contour backing generated from the alpha silhouette (not a rectangular
card). The StackAdapt, Tempo, and Cryptonumerics symbols are cropped from the
marks above; VIA omits the secondary wordmark. TD's original green badge
and Rave's original circular app icon retain their intentional shapes.
TimePlay uses its official play-symbol [site icon](https://www.timeplay.com/wp-content/uploads/2026/08/fav_icon-300x300.png);
Rave uses its official [192px app icon](https://rave.io/img/android-icon-192x192.png).
No generative approximation or redrawing of company artwork is involved.

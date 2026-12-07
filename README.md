# Bismark beverage showcase

The demo uses React, TypeScript, Vite, and local media. Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Run `npm run build` to type-check the source and build the site into `dist/`. Use `npm run preview` to verify the production build locally.

- `#top` opens the home page with six featured products.
- `#catalog` opens the full catalog and category filters.
- `#product/energy` is an example of a direct link to a product detail.
- `#about` and `#contact` open the company and contact pages.

Set `VITE_DESIGNER_URL` to the designer's website before building to link the footer credit.

## Standalone HTML (offline demo)

```sh
npm ci
npm run build:standalone
```

Open `dist-standalone/index.html` directly in a modern browser, or send that one file. React, JavaScript, compiled CSS, the local Persian font, product artwork, splash layers, startup logo and other local page assets are embedded. Hash-based navigation works without a web server. External source-photo, map and contact links are retained and require their usual external services when opened. The standalone build is separate from `npm run build` and does not change `dist/`. No extra npm dependencies are needed.

## Styles

Vite compiles `src/styles/main.scss` with Dart Sass. The entry point loads feature-specific partials with `@use`. Shared CSS custom properties live in `_base.scss`, shared Sass mixins in `_mixins.scss`, and viewport and reduced-motion overrides in `_responsive.scss`.

## Tune the parallax scenes

Edit `src/scene-config.ts` to position, resize, rotate, and reorder the products and individual liquid layers.

- `x` measures from the left and `y` from the bottom. Both are percentages of the artwork. Negative `y` moves the image below the baseline.
- `size` sets product height or liquid width as a percentage of the artwork.
- `angle` is in degrees. `z` controls stacking order. `depth` controls pointer and scroll parallax. `lift` moves a layer toward the viewer in CSS pixels.
- For a splash, `hue` rotates the color in degrees, `alpha` controls opacity, and `flip` mirrors the image. Each hero splash starts at its `origin` coordinates before moving to its final position. Array order sets the entrance timing.
- `volumeMl` in `src/products.ts` drives the displayed volume and the image scale relative to a one-litre bottle. Image scale uses the cube root of relative volume and preserves the source aspect ratio. `packageScale` supplies visual estimates for packages without a verified volume.
- `cardPack` and `cardEffects` define the default package position and three splash layers. `cardOverrides[productId]` can override the package and individual effects. For example, `effects: { 1: { x: 64, size: 45, angle: -8 } }` adjusts the second splash.
- In `src/styles/_collection.scss`, `--card-pack-scale` controls package size in the featured and catalog galleries. The splash position and size use the original card artboard dimensions. The hero height, artwork area, and Aurora background are defined by `.hero`, `.hero-scene`, and `.hero-backdrop` in `src/styles/_hero.scss`.

## Product and brand images

The site uses `assets/images/bismark-official.png` for the official logo. The hero, catalog, and product detail pages use the transparent WebP files in `assets/images/products/official/`. These are ImageGen edits based on the official product photos. Each detail page links to its original photo using the source path defined in `src/products.ts`. Hero liquid layers use the new transparent WebP assets in `assets/images/liquid/`.

The home and contact banners use `assets/images/bismark-delivery-truck.webp` with the official logo overlaid on the cargo panel. The contact page displays a local preview drawn from [OpenStreetMap data](https://www.openstreetmap.org/way/482422691) and links to the interactive map. The marker is centered at latitude 35.22999 and longitude 58.6029.

## ImageGen assets

The prompts below document the concept artwork and scene assets. Optimized WebP files are in `assets/images/`, with independent files for each liquid layer.

<details>
<summary>delivery truck · transparent</summary>

Generated using the built-in ImageGen tool.

Create a photorealistic premium commercial product cutout for an Iranian beverage distributor's website. A modern rigid two-axle box delivery truck facing right, viewed from the driver side almost side-on with just a slight front three-quarter view (see a little front grille at right). Whole vehicle, all wheels, full roof and front bumper inside the frame with 5% clear margin. White cab, dark deep navy blue rectangular cargo box, tasteful thin muted gold stripe only along the low side skirt, polished metallic details. Side cargo panel must be completely blank, broad and nearly flat from camera perspective, so an official badge can be placed precisely on it later. No words, no letters, no truck brand, no logos, no markings or license plate text. Bright clean alpine daylight from upper left, realistic proportions and paint reflections, sharp clean wheel silhouettes. True alpha transparency behind and around the cutout; no ground slope, no environment, no sky, no shadow beyond truck outline. Wide 3:2 landscape composition, truck fills the width.

</details>

<details>
<summary>packages · transparent</summary>

Use case: product-mockup. Make one landscape transparent sprite atlas for a Persian-language beverage website. 4 columns x 2 rows of six? exactly EIGHT individually isolated whole upright drinks, each entirely contained in its equal-sized grid cell with generous transparent gutters, no objects crossing boundaries, no gridlines. Each item internally centered, cap/top and bottom fully visible. Top row from left to right: transparent orange soda PET bottle with orange label "ORANGE MANGO"; black and electric-lime metallic energy can "ENERGY"; dark cola PET bottle with black-and-red label "COLA"; slim glass berry bottle with magenta label "BLUEBERRY". Bottom row left to right: bright lime green citrus can "LEMON"; amber glass longneck malt bottle with gold cap and black gold "MALT" label; red and silver slim energy can "ENERGY RED"; orange tropical soda can "TROPICAL". ALL labels have italic "Bismark" in white or deep blue with a little gold crown. Photorealistic frosty beverage ad photography, clear condensation droplets and glossy edge light, front-facing premium packaging, punchy colors. Truly transparent background everywhere between items. No splashes, no ground, no props, no captions. Design labels clean and legible. Use a wide landscape output and products of similar visible height. This atlas will be sliced into eight separate web object images.

</details>

<details>
<summary>liquid · transparent</summary>

Use case: ads-marketing. A landscape transparent 2 x 2 sprite atlas of four separate photoreal high-speed liquid effects for a luxury beverage parallax website. Each object centered in exactly one equal sized quadrant, completely isolated and fully visible with wide clear gutters. Upper left: a substantial wide U-shaped outward splashing clear blue water sheet, crown taller on both sides, crisp curved tendrils and droplets. Upper right: a narrower side jet of crystalline electric blue translucent water curving from bottom right to upper left, with droplets. Lower left: low sweeping thin blue horizontal splash in the foreground with spray, pointed ends and droplets. Lower right: a group of three small irregular crystal-clear ice cubes on the same baseline with a few round droplets. High speed strobe, gorgeous hard highlights and jewel-like transparency, beverage advertising photography. Transparent background, no package, no fruit, no ground, no borders or labels. Water needs to be clean saturated cobalt/cyan so the web implementation can tint it per drink.

</details>

<details>
<summary>hero · opaque</summary>

Use case: ads-marketing. Extra-wide 2:1 empty environmental background for a premium Iranian Bismark soft drinks website hero, like a photoreal beverage advertisement. Bright airy pale blue sky and soft icy white glow in center and upper third, airy clouds, small tasteful multicolored fluid ribbons sweeping around far left and right edges (red on left, cyan and green on right), a few floating droplets and a couple of blurred green leaves at the far edges; blue crystal clear reflective water surface across the bottom quarter with bright white ripples, hints of ice at the far edges. Center area empty for product cutouts and upper center white and bright for website headline. Full bleed atmospheric artwork, crisp, saturated, bright daylight, smooth naturally even exposure. No bottles, cans, products, typography, logos or borders.

</details>

<details>
<summary>banner · opaque</summary>

Use case: ads-marketing. Extra-wide landscape background for a Bismark beverage brand partnership banner on a light Persian website. Bright photoreal cinematic scenery, vivid green alpine meadow and mountains, a tall pole around the left quarter with white fabric flag billowing rightward and printed navy italic "Bismark", small gold crown and red underline. Little yellow wildflowers in the foreground. Bright softly lit blue sky with white hazy clouds on the right so navy website text can overlay there. Horizon through the middle, vivid mountain backdrop. No other typography, no buttons, no framing. Artwork to be cropped to a wide thin website banner, keep logo and flag vertically close to center.

</details>

<details>
<summary>water · transparent</summary>

Use case: product-mockup. One photorealistic upright clear ribbed PET mineral water bottle, full product shot centered with generous clear space and the entire cap and base visible, deep blue plastic cap, refreshing realistic cold condensation and transparent water, front-facing wrap label in royal blue silver and white with stylized small gold crown, exact text "Bismark" and "MINERAL WATER". Cold crisp clear product advertising photography. Completely transparent background, no splash, no ground, no added text.

</details>

<details>
<summary>brand · transparent</summary>

Use case: logo-brand. A clean horizontal single beverage brand wordmark only on real transparent background. Exact title case text "Bismark" drawn in vintage bold italic navy blue serif lettering, small simple gold royal crown above the middle of word, tapered red curved underline rising at right, inspired by a classic blue red gold beverage packaging wordmark. Tight coherent silhouette, high legibility at 100 pixels wide. Give every element generous transparent border, no shadows, no backdrop, no extra captions.

</details>

### Unused hero splash experiment

The alternate ImageGen splash assets are archived in `assets/unused/hero-splashes/`. The site uses the original hero splash set. The archived files are intentionally outside the active liquid asset glob.

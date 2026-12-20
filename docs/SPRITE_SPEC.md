# Sprite requirements for the farm game (for the image generator)

Game: mobile isometric farm. Sprites are placed on a grid of diamond tiles and drawn by code on a canvas.
Every object must fit this grid exactly, otherwise it cannot be placed. Please follow ALL points.

## 1. Camera / projection (identical for EVERY object)
- Strict **2:1 dimetric isometric**, orthographic. **No perspective**, no fisheye, no wide-angle, no tilt variation.
- One ground tile is a diamond exactly **2:1** (width = 2 x height). Reference proportion: 2:1. (Old rule of 320 x 160 px per tile is dropped: the object fills the canvas, see section 5.)
- Viewer looks from the south: the **front facade faces down-LEFT**, the **side wall faces down-RIGHT**. Never show the back. Never rotate the object.
- Light comes from the **upper-left**. Shaded faces are the right side and the underside of overhangs. Same direction for all objects.

## 2. Footprint (the most important rule)
- Each object has a footprint of **N x M tiles** (given in the request). The ground contact of the object must match the red diamond of the supplied guide image **exactly**.
- Object centred horizontally, filling the canvas with a 3 percent margin. The **bottom corner of the footprint diamond is the lowest point of the image content**. No part of the object may go below it.
- Height grows upward from the footprint. Roof overhangs and fences may slightly exceed the diamond, nothing else.
- If a guide image (`guide_NxM.png`) is attached, draw ON it, then remove the grid and the guide colours completely.

## 3. Background and cut-out
- **Transparent PNG (RGBA)**. If transparency is not possible: flat pure **magenta #FF00FF** background, no gradient, no shadow on it, no anti-aliased magenta fringe inside the object.
- **No ground, no grass patch, no soil under the object, no base plate, no reflections, and no shadow cast OUTSIDE the silhouette.** The game draws the ground shadow itself (soft, matching season and time of day).
- **DO paint a soft ambient-occlusion darkening at the foot of the walls, INSIDE the silhouette** (where walls meet the ground), so the object looks seated and not like a sticker. Nothing outside the silhouette. (Exception: small props that belong to the object, such as hay, crates, flowers at the walls, are fine if they stay inside the footprint.)
- Clean edges, no halo, no white outline around the silhouette.

## 4. Style (identical for the whole set)
- Warm, rich, hand-painted cartoon style (cosy farm game, like a premium mobile farm game): saturated but natural colours, soft gradients, visible material detail (individual planks, shingles, leaves), rounded friendly shapes.
- Outlines: **soft coloured outline, darker shade of the object's own colour**. No heavy black lines.
- Warm golden daylight, cool violet-blue shadows. No harsh black shadows.
- Lived-in details: flowers, crates, barrels, hay, lanterns, climbing plants at the walls.
- **No text, no letters, no logos, no watermarks, no UI.** (Signs stay blank; the game writes the text.)
- Same style, same line weight, same level of detail, same colour palette for every object. Generate the whole set in ONE chat and reuse the first approved image as the style reference ("same style as the reference").
- Daytime, summer look by default. Do not paint night, rain, snow or autumn: the game tints these itself. (If asked later: separate version per season.)

## 5. Size and files
- One object per image. Not sprite sheets, not collages, not several variants in one picture.
- **Canvas 2048 x 2048 px** (at least 1536), square, transparent. The object FILLS the canvas with a 3 percent margin; only the PROPORTIONS matter (the game fits the picture by the corners of the footprint diamond, absolute scale per tile is not needed). Bigger canvas = more detail per area. For small objects (1x1) a 1024 x 1024 canvas is enough.
- PNG-32 with alpha (or lossless WebP). Delivered file name = key from the request, for example `coop.png`.

## 6. Object kinds and what to deliver
**Buildings / big objects** - footprint N x M, 1 image per state:
- `name.png` built and finished.
- `name_unbuilt.png` only if asked (construction site / empty plot).
- Windows and doors on the facade. **Lanterns and windows must be plain, not glowing** (night glow is added by code). If useful, give a second image `name_lit.png` with the same picture but warm yellow lit windows.
- Moving parts as **separate transparent images with the same canvas size and position**: windmill blades, flag, weather vane, chimney smoke (leave the chimney empty), animals in a pen. If this is impossible, tell me instead of merging them.

**Crops** - footprint 1 x 1 tile, **plants only, no soil**, centred on the tile:
- 5 growth stages: `crop_s1` seeds/sprout, `crop_s2` young, `crop_s3` half grown, `crop_s4` almost ripe, `crop_s5` ripe and ready to harvest (big, lush, fruit clearly visible).
- Same canvas size and the same bottom anchor for all 5 stages.

**Characters / animals**
- Facing **down-RIGHT** (3/4 front view). I mirror it for the other direction. **No back view.**
- Standing pose + walk cycle of 6 frames + one work pose, each in its own image, identical canvas size and foot position. Height about 1 to 1.2 tiles for a person.
- Chickens, cows, pigs, sheep: standing, walking (4 frames), eating (2 frames).

**Items / icons** (goods in the shop, inventory)
- Square 512 x 512, centred object, transparent background, soft coloured outline, slight top-left highlight, no shadow, no text.

## 7. Checklist before sending an image
1. Is the ground contact exactly on the 2:1 diamond footprint?
2. Does the front face down-left, light from upper-left?
3. Transparent (or flat magenta) background, no ground, no shadow, no text?
4. Same style as the reference picture?
5. One object only, cropped with about 3 percent margin?

If any answer is "no", redo the image.

## 8. Master prompt (copy into the generator, fill the brackets)
```
Create a game sprite for an isometric farm game.
Object: [WHAT IT IS, e.g. a cosy red chicken coop with a small fenced yard].
Footprint: [N x M] tiles. I attach a guide image: draw the object standing exactly on the red diamond, then remove the guide completely.
Camera: strict 2:1 dimetric isometric, orthographic, no perspective. Front facade faces down-left, side wall faces down-right, never show the back. Light from the upper-left.
Style: warm hand-painted cartoon, rich material detail (planks, shingles, leaves), soft coloured outlines (darker shade of each colour, no black), golden daylight, violet-blue soft shadows, lived-in details such as flowers, crates, barrels.
Output: a single object, transparent background (PNG, alpha). No ground, no grass, no shadow outside the silhouette (a soft contact darkening at the foot of the walls INSIDE the silhouette is welcome), no text, no watermark. Crop with a 3 percent margin; the lowest corner of the footprint touches the bottom of the image.
Same style as the reference image [attach first approved sprite].
```

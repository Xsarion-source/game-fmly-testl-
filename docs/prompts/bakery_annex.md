# Промпт: пекарня (пристройка к дому), 20.12

В игре `drawBakery`: пристройка 2×2 к правому боку дома (`x 4…5,95`, `y 1,55…3,6`), односкатная крыша, дверь и окошко на фасаде, окно с полосатым козырьком на правом боку, труба. Вид один для всех 5 уровней пекарни (меняются только рецепты); свечение окна и дым игра рисует сама. Приложить `docs/sprites/bakery_ref_house0.png`, `bakery_ref_house2.png`, `docs/sprite-guides/guide_bakery_2x2.png`.

```
Create a game sprite of a cosy village bakery annex for an isometric farm game. It is a small one-storey annex that is built onto the side wall of the farmer's house. This is the final high-quality version of the annex shown in my reference screenshots (look at the small annex at the right side of the house, NOT at the big house). Keep the same design, shapes, materials and colours, but redraw it richer and cleaner, with more material detail (wood grain, shingles, stone, bricks). Do not stretch the screenshot, repaint it.

I attach three images:
1) bakery_ref_house0.png and 2) bakery_ref_house2.png - the current game, the bakery annex stands against the right wall of the house (the house is shown only to explain where the annex sits; do NOT draw the house).
3) guide_bakery_2x2.png - the exact placement guide. The RED diamond is the ground footprint of the annex. ORANGE edge = FRONT wall (with the door). BLUE edge = SIDE wall (with the awning window). GREEN edge = the back edge where the annex touches the house wall. Remove all guides completely in the final image.

Canvas: exactly 2048 x 2048 px, square, transparent background (RGBA). The footprint diamond must match the guide EXACTLY (left corner x=274 y=1525, bottom corner x=1024 y=1900, right corner x=1774 y=1525, top corner x=1024 y=1150). Do not rescale or move the building to fill the canvas. Nothing may be cut off at the canvas edges.

Geometry (strict 2:1 dimetric isometric, orthographic, no perspective, light from the upper-left):
- The footprint is a square, so on screen a diamond.
- FRONT wall = lower-left face (orange edge), faces DOWN-LEFT. It has a wooden door with iron handle on the left part and a small window with red shutters on the right part.
- SIDE wall = lower-right face (blue edge), faces DOWN-RIGHT. It has one window with a pretty red-and-white striped canvas awning above it (scalloped edge, two small brackets) and a white sill. The window glass is plain daylight blue (the game paints the oven glow itself).
- Low plinth of light grey stone all around the bottom, wooden siding above, white corner trim.
- Single-pitch (lean-to) roof of red shingles, the same red as the house roof. The roof is HIGH along the GREEN edge (against the house wall, with a light white flashing board there) and slopes DOWN toward the BLUE edge, with a small overhang and a white fascia board. Wall height about 0.25 of the footprint width on the low side; the high side of the roof about 0.33.
- A brick chimney with a light stone cap and an EMPTY top (no smoke) sits on the roof near the right corner. About 0.1 of the footprint width taller than the roof.
- The GREEN back side is simply hidden against the house: draw no wall there, only the roof flashing. Show the small triangle of wall under the high edge of the roof on the front wall, like in the reference.

Readability: the game shows this annex small on a phone screen (about one fifth of this image). Use strong clear shapes, a clean silhouette and a limited number of bold details. No tiny noisy details.

Style: warm hand-painted cartoon, rich material detail, soft coloured outlines (a darker shade of each colour, never black), golden daylight, soft violet-blue shadows INSIDE the shapes.

Output: ONLY the annex, transparent PNG. No house, no ground, no grass patch, no path, no fence, no trees, no flour sacks, no bread, no signboard, no people, no smoke, no cast shadow on the ground, no text, no watermark. Soft darkening at the foot of the walls only INSIDE the silhouette. The lowest corner of the walls is the lowest point of the image content.
```

При вставке: ромб основания совпадает с шаблоном (ширина ромба 1500 px = 2 клетки дома), якорь — нижний угол; пристройка рисуется после дома.

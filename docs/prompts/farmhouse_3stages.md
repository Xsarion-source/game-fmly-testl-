# Промпты: дом фермера, 3 стадии (20.12)

Дом в игре: `UPGRADES.house`, `S.up.house` = 0 (простой дом), 1 (веранда и кухня), 2 (второй этаж). Основание 3×3 (на карте ×2: `Дом`, `r [-2,1,1,4]`), дверь и крыльцо — на нижнем левом фасаде, фронтон с круглым окном — на нижнем правом. Все три стадии — на одинаковом основании, в одном масштабе и в одной позиции, чтобы подменять картинку при улучшении.

Приложить к каждому запросу: `docs/sprites/house_ref_stageN.png` (скриншот из игры, N = номер стадии) и `docs/sprite-guides/guide_house_3x3.png`. Холст 2048×2048, прозрачный. Каждый промпт — полный, готов к вставке.

## Стадия 0

```
Create a game sprite of a cosy farmer's house for an isometric farm game. This is the final high-quality version of the house shown in my reference screenshot. Keep the same design, the same shapes, the same materials and the same colours, but redraw it richer and cleaner, with more material detail (wood grain, shingles, stone). Do not stretch the screenshot, repaint it.

I attach two images:
1) house_ref_stage0.png - the current house in the game. It is the design reference: layout of doors, windows, roof, porch, chimney. Keep every element where it is.
2) guide_house_3x3.png - the exact placement guide. The RED diamond is the ground footprint of the house walls, the BLUE rectangle is the porch zone, the ORANGE edge is the front wall. Remove all guides completely in the final image.

Canvas: exactly 2048 x 2048 px, square, transparent background (RGBA). Scale and position: the footprint diamond must match the guide EXACTLY (its left corner at x=224, bottom corner at x=1024 y=1950, right corner at x=1824). The same placement is used for all three stages of the house, so do not rescale or move the building to fill the canvas. Nothing may be cut off at the canvas edges.

Geometry (strict 2:1 dimetric isometric, orthographic, no perspective, light from the upper-left):
- The footprint is a square, so on screen a diamond.
- The FRONT wall is the lower-left face (the orange edge). It runs DOWN-RIGHT and faces DOWN-LEFT. It has the front door and windows.
- The GABLE end is the lower-right face. It faces DOWN-RIGHT, with a round window in the gable.
- The roof ridge runs ALONG the front wall (parallel to the orange edge), so the front shows the long roof slope and the gable shows a triangle.
- Stone foundation (low plinth) all around, wooden siding above, red shingle roof, white trim, red shutters.

STAGE 0 - the plain cottage (the house at the start of the game):
- ONE storey. Wall height about 0.23 of the footprint width, the ridge about 0.45 of the footprint width above the ground. Low, wide, cosy, NOT a tower.
- Front wall: a wooden door in the middle with two small stone steps (no porch roof), one window on each side of the door, red shutters.
- Gable end: one window with red shutters on each side of the centre, round window high in the gable.
- NO chimney, NO porch, NO balcony, NO flower boxes. Plain shingle roof.

Readability: the game shows this house small on a phone screen (about one third of this image). Use strong clear shapes, a clean silhouette and a limited number of bold details. No tiny noisy details.

Style: warm hand-painted cartoon, rich material detail, soft coloured outlines (a darker shade of each colour, never black), golden daylight, soft violet-blue shadows INSIDE the shapes.

Output: ONLY the house, transparent PNG. No ground, no grass patch, no path, no fence, no trees, no people, no signboard, no smoke (the game draws smoke), no cast shadow of the house on the ground, no text, no watermark. Soft darkening at the foot of the walls only INSIDE the silhouette. The lowest corner of the walls is the lowest point of the image content.
```

## Стадия 1

```
Create a game sprite of a cosy farmer's house for an isometric farm game. This is the final high-quality version of the house shown in my reference screenshot. Keep the same design, the same shapes, the same materials and the same colours, but redraw it richer and cleaner, with more material detail (wood grain, shingles, stone). Do not stretch the screenshot, repaint it.

I attach two images:
1) house_ref_stage1.png - the current house in the game. It is the design reference: layout of doors, windows, roof, porch, chimney. Keep every element where it is.
2) guide_house_3x3.png - the exact placement guide. The RED diamond is the ground footprint of the house walls, the BLUE rectangle is the porch zone, the ORANGE edge is the front wall. Remove all guides completely in the final image.

Canvas: exactly 2048 x 2048 px, square, transparent background (RGBA). Scale and position: the footprint diamond must match the guide EXACTLY (its left corner at x=224, bottom corner at x=1024 y=1950, right corner at x=1824). The same placement is used for all three stages of the house, so do not rescale or move the building to fill the canvas. Nothing may be cut off at the canvas edges.

Geometry (strict 2:1 dimetric isometric, orthographic, no perspective, light from the upper-left):
- The footprint is a square, so on screen a diamond.
- The FRONT wall is the lower-left face (the orange edge). It runs DOWN-RIGHT and faces DOWN-LEFT. It has the front door and windows.
- The GABLE end is the lower-right face. It faces DOWN-RIGHT, with a round window in the gable.
- The roof ridge runs ALONG the front wall (parallel to the orange edge), so the front shows the long roof slope and the gable shows a triangle.
- Stone foundation (low plinth) all around, wooden siding above, red shingle roof, white trim, red shutters.

STAGE 1 - the cottage with a veranda and a kitchen (first upgrade):
- ONE storey, same body as the plain cottage: wall height about 0.23 of the footprint width, ridge about 0.45 of the footprint width.
- NEW: a small covered veranda on the middle of the front wall, exactly in the BLUE porch zone: wooden deck raised a little above the ground, two wooden posts, a small red-shingled roof over it, a few wooden steps down toward the lower-left. It sticks out of the front wall by about 0.14 of the footprint side.
- NEW: a brick chimney with a light stone cap and an EMPTY top (no smoke) on the back slope of the roof, near the gable end (the kitchen stove is under it).
- Flower boxes with red and white flowers under the front windows. A lantern next to the door.
- Everything else as in the reference.

Readability: the game shows this house small on a phone screen (about one third of this image). Use strong clear shapes, a clean silhouette and a limited number of bold details. No tiny noisy details.

Style: warm hand-painted cartoon, rich material detail, soft coloured outlines (a darker shade of each colour, never black), golden daylight, soft violet-blue shadows INSIDE the shapes.

Output: ONLY the house, transparent PNG. No ground, no grass patch, no path, no fence, no trees, no people, no signboard, no smoke (the game draws smoke), no cast shadow of the house on the ground, no text, no watermark. Soft darkening at the foot of the walls only INSIDE the silhouette. The lowest corner of the walls is the lowest point of the image content.
```

## Стадия 2

```
Create a game sprite of a cosy farmer's house for an isometric farm game. This is the final high-quality version of the house shown in my reference screenshot. Keep the same design, the same shapes, the same materials and the same colours, but redraw it richer and cleaner, with more material detail (wood grain, shingles, stone). Do not stretch the screenshot, repaint it.

I attach two images:
1) house_ref_stage2.png - the current house in the game. It is the design reference: layout of doors, windows, roof, porch, chimney. Keep every element where it is.
2) guide_house_3x3.png - the exact placement guide. The RED diamond is the ground footprint of the house walls, the BLUE rectangle is the porch zone, the ORANGE edge is the front wall. Remove all guides completely in the final image.

Canvas: exactly 2048 x 2048 px, square, transparent background (RGBA). Scale and position: the footprint diamond must match the guide EXACTLY (its left corner at x=224, bottom corner at x=1024 y=1950, right corner at x=1824). The same placement is used for all three stages of the house, so do not rescale or move the building to fill the canvas. Nothing may be cut off at the canvas edges.

Geometry (strict 2:1 dimetric isometric, orthographic, no perspective, light from the upper-left):
- The footprint is a square, so on screen a diamond.
- The FRONT wall is the lower-left face (the orange edge). It runs DOWN-RIGHT and faces DOWN-LEFT. It has the front door and windows.
- The GABLE end is the lower-right face. It faces DOWN-RIGHT, with a round window in the gable.
- The roof ridge runs ALONG the front wall (parallel to the orange edge), so the front shows the long roof slope and the gable shows a triangle.
- Stone foundation (low plinth) all around, wooden siding above, red shingle roof, white trim, red shutters.

STAGE 2 - the two-storey house (second upgrade):
- TWO storeys. Wall height about 0.41 of the footprint width, ridge about 0.60 of the footprint width above the ground, brick chimney a little higher. The footprint does not change, the house just grows upward.
- Front wall: the veranda (BLUE porch zone) with a wooden deck, posts, steps, and ABOVE the veranda a small wooden BALCONY with a white railing and a door onto it, instead of a roof over the veranda. Windows with red shutters and flower boxes on both storeys.
- Gable end: two windows with red shutters on each storey, round window in the gable.
- Brick chimney with a light stone cap and an EMPTY top (no smoke) on the back slope near the gable end.
- Everything else as in the reference.

Readability: the game shows this house small on a phone screen (about one third of this image). Use strong clear shapes, a clean silhouette and a limited number of bold details. No tiny noisy details.

Style: warm hand-painted cartoon, rich material detail, soft coloured outlines (a darker shade of each colour, never black), golden daylight, soft violet-blue shadows INSIDE the shapes.

Output: ONLY the house, transparent PNG. No ground, no grass patch, no path, no fence, no trees, no people, no signboard, no smoke (the game draws smoke), no cast shadow of the house on the ground, no text, no watermark. Soft darkening at the foot of the walls only INSIDE the silhouette. The lowest corner of the walls is the lowest point of the image content.
```

Как вставлять в игру: ромб основания совпадает с шаблоном (левый угол 224,1550; нижний 1024,1950; правый 1824,1550) — масштаб = 1600 px холста на ширину основания, якорь — нижний угол. Веранда и крыльцо второго этажа выступают за основание вперёд-влево (синий прямоугольник шаблона).

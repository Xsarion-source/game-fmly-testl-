# Промпт: курятник 4×2 (финальный, 20.12)

Приложить к запросу три картинки: `docs/sprite-guides/coop_massing_4x2.png`, `docs/sprite-guides/guide_4x2.png`, одобренный курятник `docs/sprites/coop_2x1.png` (образец стиля).
Если генератор умеет — холст 2048×2048 (минимум 1536×1536).

```
Create a game sprite of a cosy chicken coop for an isometric farm game. This is the LARGE version (4 x 2 tiles) of the approved coop I attach as the style reference. Same style, same materials, same colours, but twice as big in every direction and with proportionally MORE detail (not a stretched copy).

I attach three images:
1) coop_massing_4x2.png - a plain 3D volume with the exact proportions and directions. Paint the real coop ON this volume. Do not change proportions or directions.
2) guide_4x2.png - the ground footprint (red diamond). The building stands exactly on it.
3) the approved small coop - style reference only.
Remove the guides completely in the final image.

Canvas: exactly 2048 x 2048 px, square, transparent background (RGBA). The building must FILL the canvas: scale it so its widest point and its highest point (weathervane) leave only a 3 percent margin to the canvas edges. Keep the exact proportions of the massing model.

Geometry:
- Footprint 4 x 2 tiles.
- The LONG wall (4 tiles) is the MAIN FRONT. It faces DOWN-LEFT and runs DOWN-RIGHT.
- The SHORT wall (2 tiles) is the narrow GABLE END. It faces DOWN-RIGHT.
- The roof ridge runs ALONG the long side.
- The footprint is 6 units wide on screen (4 + 2 tiles); the whole building is about 1.1 times as high as it is wide; wall height about 0.3 of the footprint width, ridge about 0.45. A wide, low, cosy building, NOT a tower, NOT a cube.

Details:
- Main front (long wall): a plank door with iron hinges and a wide wooden ramp for the hens, three windows with flower boxes, one lantern (unlit), climbing ivy at one corner, stone foundation along the whole wall.
- Gable end (short wall): TWO nesting-box egg hatches with small shingled lids, a round vent in the gable.
- Roof: individual terracotta shingles with colour variation, a weathervane on the ridge.
- Soft ambient-occlusion darkening at the foot of the walls, INSIDE the silhouette only.

Camera: strict 2:1 dimetric isometric, orthographic, no perspective. Light from the upper-left.
Style: warm hand-painted cartoon, rich material detail, soft coloured outlines (a darker shade of each colour, no black), golden daylight, violet-blue soft shadows.

Output: ONLY the building, transparent PNG. No ground, no grass patch, no fence, no yard, no chickens, no hay, barrels, crates or bowls, no cast shadow outside the silhouette, no text, no watermark. The lowest corner of the footprint is the lowest point of the image content.
```

Как вставлять в игру: найти в готовой картинке нижний, левый и правый углы основания (ромб участка), масштаб — по ширине участка; якорь — нижний угол. Пилотный код — `docs/pilot/pilot-style-coop.patch`.
Правило генерации: если здание вышло не по болванке (квадрат, башня, фасад не на той стороне) — править одну строку «Geometry», не переписывать весь промпт.

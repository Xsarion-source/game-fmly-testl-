# Промпт: курятник (отправной ассет для генератора) — обновлён 20.12 под карту ×2

**Масштаб после перехода на карту ×2.** Клетка карты стала вдвое крупнее прежней. В новых клетках курятник **2×1** (`docs/map/layout_x2.js`: `fin [9,8,11,9]`; у пользователя `docs/map/user_x2.json`: `r [4,7,6,8]`) — это те же пиксели, что «4×2 в старых клетках». Форма основания и пропорции здания не изменились, поэтому **болванка `coop_massing_4x2.png` и шаблон `guide_4x2.png` остаются верными как форма** (ромб, длинная сторона вдвое длиннее короткой). Генератору называем только пропорции, не «клетки».
Загон кур лежит сразу под длинным фасадом (`Загон кур (3-й ур.)` `fin [9,9,12,11]`), дверь и трап смотрят в загон. Куры, дым трубы и пол загона — отдельными слоями/картинками, их в курятник не рисовать.

Приложить к запросу три картинки: `docs/sprite-guides/coop_massing_4x2.png`, `docs/sprite-guides/guide_4x2.png`, образец стиля `docs/sprites/coop_2x1.png` (первый одобренный курятник).
Холст 2048×2048 (минимум 1536×1536), прозрачный фон.

```
Create a game sprite of a cosy chicken coop for an isometric farm game. This is the large final version of the approved coop I attach as the style reference. Same style, same materials, same colours, but bigger and with MORE detail (not a stretched copy).

I attach three images:
1) coop_massing_4x2.png - a plain 3D volume with the exact proportions and directions. Paint the real coop ON this volume. Do not change proportions or directions.
2) guide_4x2.png - the ground footprint (red diamond). The building stands exactly on it.
3) the approved small coop - style reference only.
Remove the guides completely in the final image.

Canvas: exactly 2048 x 2048 px, square, transparent background (RGBA). The building must FILL the canvas: scale it so its widest point and its highest point (chimney or weathervane) leave only a 3 percent margin to the canvas edges. Keep the exact proportions of the massing model.

Geometry:
- The ground footprint is a diamond whose LONG edge is exactly twice as long as its SHORT edge.
- The LONG wall is the MAIN FRONT. It faces DOWN-LEFT and runs DOWN-RIGHT.
- The SHORT wall is the narrow GABLE END. It faces DOWN-RIGHT.
- The roof ridge runs ALONG the long side.
- The whole building is about 1.1 times as high as it is wide; wall height about 0.3 of the footprint width, ridge about 0.45. A wide, low, cosy building, NOT a tower, NOT a cube. A person standing next to it would be about as tall as the walls, the door is a little taller than a person.

Readability: the game shows this building small on a phone screen (about one third of the size of this image). Use a strong clear silhouette, big readable shapes and a limited number of bold details. Shingles, planks and windows must stay readable at one third size. No tiny noisy details.

Details:
- Main front (long wall): a plank door with iron hinges and a wide wooden ramp for the hens leading down toward the yard, three windows with flower boxes, one lantern (unlit), climbing ivy at one corner, stone foundation along the whole wall.
- Gable end (short wall): TWO nesting-box egg hatches with small shingled lids, a round vent in the gable.
- Roof: individual terracotta shingles with colour variation, a brick chimney with an EMPTY top (no smoke, the game draws smoke), a weathervane on the ridge.
- Soft ambient-occlusion darkening at the foot of the walls, INSIDE the silhouette only.
- The ramp is raised: it rests on the door sill and its lower end touches the ground. Paint a soft, dark, semi-transparent CONTACT SHADOW on the ground directly UNDER the ramp (a tight dark wedge under its right side and under its lower end, fading out within a short distance, about one ramp width). This is the ONLY shadow allowed outside the building silhouette; it is part of the image with a soft alpha, on the transparent background.

Camera: strict 2:1 dimetric isometric, orthographic, no perspective. Light from the upper-left.
Style: warm hand-painted cartoon, rich material detail, soft coloured outlines (a darker shade of each colour, no black), golden daylight, violet-blue soft shadows.

Output: ONLY the building, transparent PNG. No ground, no grass patch, no fence, no yard, no chickens, no smoke, no hay, barrels, crates or bowls, no cast shadow of the building on the ground (ONLY the small contact shadow under the ramp described above), no text, no watermark. The lowest corner of the footprint is the lowest point of the image content.
```

Как вставлять в игру: найти в готовой картинке нижний, левый и правый углы основания (ромб участка), масштаб — по ширине участка; якорь — нижний угол. Пилотный код — `docs/pilot/pilot-style-coop.patch`.
Если здание вышло не по болванке (квадрат, башня, фасад не на той стороне) — править одну строку «Geometry», не переписывать весь промпт.

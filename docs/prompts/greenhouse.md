# Теплица (23.12)

Две одинаковые на карте (`Теплица 1`, `Теплица 2`), 2×1 клетки карты, внутри 6 грядок 3×2. Растения рисует игра, поэтому нужны ДВЕ картинки:
1. целая теплица → `docs/sprites/greenhouse.webp`; приложить `ref_hayday.jpg`, `ref_wc3.jpg`, `style_buildings.png`, `now/greenhouse.png`;
2. она же без крыши и передних стен → `docs/sprites/greenhouse_open.webp`.
В игре: открытая теплица → растения → поверх рама и блики (разница двух картинок).

```
Design a GREENHOUSE for an isometric farm game. Tomatoes, strawberries, lettuce and cucumbers grow inside all year round.

I attach four pictures:
1) A Hay Day screenshot: our target for COLOUR and mood. Look how clean and fresh it is: pure white walls, bright red, cool grey stone, every colour clear and separate on green grass.
2) A Warcraft 3 screenshot: our target for VOLUME and character: heavy roofs, thick beams and stones, strong light and shade, bold silhouettes. Take only the way of painting; our world is a present-day farm.
3) style_buildings.png - finished buildings of our farm: the camera angle, the outline and the level of detail.
4) greenhouse.png - how this building looks in our game today, in old simple graphics. Players know it by its colours and its idea. Keep these two things and redesign everything else: silhouette, roof, proportions, materials.

COLOUR AND LIGHT: clear midday daylight with neutral white balance, like a photo with correct white. White paint is pure clean white. Metal and stone are cool grey. Shadows are cool blue-grey. The main colour of the building is pure and fresh, the same hue as in picture 4. Wood appears only in small parts and has its own natural colour. The colours stay clearly separate from each other, as in Hay Day.

THE BUILDING: a glass greenhouse, light and airy, recognisable at first sight: a slim pure white frame, a gabled glass roof with a small opened roof window, a low base of cool grey stone, a white glass door on the long front side. The glass is really transparent: very clear, with a faint cool blue tint and a few soft white reflections, so everything inside is easy to see through the roof and the walls.

INSIDE: only six empty beds of dark ploughed soil, 3 in a row along the front and 2 deep, equal in size, filling the whole floor. The beds are smooth and free, because the game places the plants there itself. A watering can stands outside by the door.

SHAPE: the long front side with the door goes along the lower-left, the short side faces lower-right. The front is one and a half times as long as the side. The walls are low, the roof is gentle, so the beds are clearly visible from above.

FOUR VERSIONS on one square picture, in a 2 x 2 grid, same angle, same size, free space between them. All four have the same colours; they differ in silhouette, roof shape and details.

CAMERA: classic 2:1 isometric game view, exactly as in picture 3.

STYLE: WC3-cozy / hand-painted Hay Day. Chunky stylized shapes with friendly slightly exaggerated proportions, visible soft brush strokes and painted texture on wood, shingles and stone, soft coloured outlines (a darker shade of each colour). Hand-painted game art. The game shows the building small on a phone screen: strong clear silhouette, big readable shapes, few details.

OUTPUT: only the buildings. Each one is a single compact object: base, glass walls and glass roof. Each one casts one short soft cool-grey shadow on the ground to the right, like the red barn in picture 3: half-transparent, narrow, fading out smoothly, with the building's base still clearly visible. Everything else around it is empty. Fully transparent background.
```

Вторая картинка (в том же чате, когда первая выбрана):

```
Keep this greenhouse exactly as it is: same drawing, same size, same place on the canvas, same colours. Remove only the glass roof and the two front walls (the lower-left one with the door and the lower-right one). What stays: the stone base, the floor with the six soil beds, the two back walls with their white frame, and the shadow on the ground. The inside is fully open and visible from above. Fully transparent background.
```

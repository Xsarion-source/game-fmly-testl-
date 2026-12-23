# Сыроварня и Молочный дом (23.12)

Одно место на карте `[21,7,23,9]`, 2×2. Сначала сыроварня (жёлтая), улучшение `dhouse` перестраивает её в Молочный дом (синяя крыша, белые стены). Две отдельные картинки.
Сыроварня **готова**: `docs/sprites/cheese.webp`, `cut_cheese.py`, на карте 3 клетки из 4, ссылка `#dairy0`. Приложить: `ref_hayday.jpg`, `ref_wc3.jpg`, `style_buildings.png`, `now/cheese.png`. Молочный дом — следом, `now/dairy.png`.

```
Design a CHEESE DAIRY for an isometric farm game. It is a small workshop where milk becomes cheese.

I attach four pictures:
1) A Hay Day screenshot: our target for COLOUR and mood. Look how clean and fresh it is: pure white walls, bright red, cool grey stone, every colour clear and separate on green grass.
2) A Warcraft 3 screenshot: our target for VOLUME and character: heavy roofs, thick beams and stones, strong light and shade, bold silhouettes. Take only the way of painting; our world is a present-day farm.
3) style_buildings.png - finished buildings of our farm: the camera angle, the outline and the level of detail.
4) cheese.png - how this building looks in our game today, in old simple graphics. Players know it by its colours and its idea. Keep these two things and redesign everything else: silhouette, roof, proportions, materials.

COLOUR AND LIGHT: clear midday daylight with neutral white balance, like a photo with correct white. White paint is pure clean white. Metal and stone are cool grey. Shadows are cool blue-grey. The main colour of the building is pure and fresh, the same hue as in picture 4. Wood appears only in small parts and has its own natural colour. The colours stay clearly separate from each other, as in Hay Day.

THE BUILDING: a small cheese workshop, recognisable at first sight: a compact friendly house with sunny lemon-yellow walls, white trim and a brick chimney. Beside the door stand big round wheels of yellow cheese and one or two steel milk cans. A blank wooden sign hangs on an iron bracket at the corner of the building: large, light, with an empty smooth face and no picture on it. The front side with the door faces lower-left. The house has a square base: both visible sides are equally long. The yellow walls are the colour sign of this building; the roof is calm and quiet and lets the walls shine.

FOUR VERSIONS on one square picture, in a 2 x 2 grid, same angle, same size, free space between them. All four have the same colours; they differ in silhouette, roof shape and details.

CAMERA: classic 2:1 isometric game view, exactly as in picture 3. The front side with the door faces lower-left, the other side faces lower-right.

STYLE: WC3-cozy / hand-painted Hay Day. Chunky stylized shapes with friendly slightly exaggerated proportions, visible soft brush strokes and painted texture on wood, shingles and stone, soft coloured outlines (a darker shade of each colour). Hand-painted game art. The game shows the building small on a phone screen: strong clear silhouette, big readable shapes, few details.

OUTPUT: only the buildings. Each one is a single compact object: walls, roof and a few small props close against the walls. Each one casts one short soft cool-grey shadow on the ground to the right, like the red barn in picture 3: half-transparent, narrow, fading out smoothly, with the building's base still clearly visible. Everything else around it is empty. Fully transparent background.
```

## Молочный дом (**готов**, `cut_dairy.py`: своя тень) → `docs/sprites/dairy.webp`, стадия `#dairy1`; приложить `now/dairy.png`

```
Design a MILK HOUSE for an isometric farm game. It is a big dairy where milk becomes butter, sour cream and cheese. On our farm it is built in place of the small yellow cheese dairy, when the farm grows.

I attach four pictures:
1) A Hay Day screenshot: our target for COLOUR and mood. Look how clean and fresh it is: pure white walls, bright red, cool grey stone, every colour clear and separate on green grass.
2) A Warcraft 3 screenshot: our target for VOLUME and character: heavy roofs, thick beams and stones, strong light and shade, bold silhouettes. Take only the way of painting; our world is a present-day farm.
3) style_buildings.png - finished buildings of our farm: the camera angle, the outline and the level of detail.
4) dairy.png - how this building looks in our game today, in old simple graphics. Players know it by its colours and its idea. Keep these two things and redesign everything else: silhouette, roof, proportions, materials.

COLOUR AND LIGHT: clear midday daylight with neutral white balance, like a photo with correct white. White paint is pure clean white. Metal and stone are cool grey. Shadows are cool blue-grey. The main colour of the building is pure and fresh, the same hue as in picture 4. Wood appears only in small parts and has its own natural colour. The colours stay clearly separate from each other, as in Hay Day.

THE BUILDING: a proud, spacious dairy house, recognisable at first sight: a big sky-blue roof, pure white walls, blue doors and blue shutters, a brick chimney. It is the largest workshop on the farm, clearly bigger and richer than a small cottage. By the walls stand a wooden butter churn and a few steel milk cans. A blank wooden sign hangs on an iron bracket at the corner of the building: large, light, with an empty smooth face and no picture on it. The door is on the right side, which faces lower-right, windows are on the left side, which faces lower-left. The house has a square base: both visible sides are equally long. The blue roof is the colour sign of this building.

FOUR VERSIONS on one square picture, in a 2 x 2 grid, same angle, same size, free space between them. All four have the same colours; they differ in silhouette, roof shape and details.

CAMERA: classic 2:1 isometric game view, exactly as in picture 3. One long side faces lower-left, the side with the door faces lower-right.

STYLE: WC3-cozy / hand-painted Hay Day. Chunky stylized shapes with friendly slightly exaggerated proportions, visible soft brush strokes and painted texture on wood, shingles and stone, soft coloured outlines (a darker shade of each colour). Hand-painted game art. The game shows the building small on a phone screen: strong clear silhouette, big readable shapes, few details.

OUTPUT: only the buildings. Each one is a single compact object: walls, roof and a few small props close against the walls. Each one casts one short soft cool-grey shadow on the ground to the right, like the red barn in picture 3: half-transparent, narrow, fading out smoothly, with the building's base still clearly visible. Everything else around it is empty. Fully transparent background.
```

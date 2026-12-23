# Коровник (23.12)

Клеток карты 2×1, длинный фасад влево-вниз. Файл → `docs/sprites/barn_variants.webp`. Мясная пристройка (`butcher`) — потом, отдельным видом.
- Попытка 1 («смелые цвета») — «цирк»; 2 — дорисовал загон; 3 — золото-коричневый фильтр. Попытка 4 — ниже: дневной свет, полные скриншоты — **принята**, `docs/sprites/barn.webp` (`cut_barn.py`).
- Приложить: `ref_hayday.jpg`, `ref_wc3.jpg`, `style_buildings.png`, `now/barn.png`.

```
Design a COW BARN for an isometric farm game. It is the building where the milk comes from.

I attach four pictures:
1) A Hay Day screenshot: our target for COLOUR and mood. Look how clean and fresh it is: pure white walls, bright red, cool grey stone, every colour clear and separate on green grass.
2) A Warcraft 3 screenshot: our target for VOLUME and character: heavy roofs, thick beams and stones, strong light and shade, bold silhouettes. Take only the way of painting; our world is a present-day farm.
3) style_buildings.png - finished buildings of our farm: the camera angle, the outline and the level of detail.
4) barn.png - how this building looks in our game today, in old simple graphics. Players know it by its colours and its idea. Keep these two things and redesign everything else: silhouette, roof, proportions, materials.

COLOUR AND LIGHT: clear midday daylight with neutral white balance, like a photo with correct white. White paint is pure clean white. Metal and stone are cool grey. Shadows are cool blue-grey. The main colour of the building is pure and fresh, the same hue as in picture 4. Wood appears only in small parts and has its own natural colour. The colours stay clearly separate from each other, as in Hay Day.

THE BUILDING: a present-day farm barn, recognisable at first sight: a big barn roof with a hayloft, a wide entrance with white crossed doors, a few steel milk cans. The entrance is on the long front side, which faces lower-left. Clearly long and low: the front is twice as long as the side. Red walls, white trim, dark roof, as in picture 4.

FOUR VERSIONS on one square picture, in a 2 x 2 grid, same angle, same size, free space between them. All four have the same colours; they differ in silhouette, roof shape and details.

CAMERA: classic 2:1 isometric game view, exactly as in picture 3. The long front side goes along the lower-left, the short side faces lower-right.

STYLE: WC3-cozy / hand-painted Hay Day. Chunky stylized shapes with friendly slightly exaggerated proportions, visible soft brush strokes and painted texture on wood, shingles and stone, soft coloured outlines (a darker shade of each colour). Hand-painted game art. The game shows the building small on a phone screen: strong clear silhouette, big readable shapes, few details.

OUTPUT: only the buildings. Each one is a single compact object: walls, roof and a few small props close against the walls. Everything around it is empty. Fully transparent background.
```

## С мясной лавкой (`butcher`) — в том же чате, приложить готовый коровник и `now/barn_butcher.png`

```
Keep this red barn exactly as it is: same drawing, same size, same place on the canvas, same colours. Add one thing: a small butcher's stall built onto the right wall, at the front half of that wall, near the front corner of the barn.

The stall is a little wooden lean-to: a small sloping roof of the same dark shingles that starts at the barn wall below the hayloft window, white painted boards, an open front with a wooden counter facing lower-right. Sausages and two hams hang under the roof, on the counter lies a big fresh steak. A small round hanging sign with a painted steak. The second picture shows how this stall looks in our game today, take the idea from it.

The milk cans now stand on the other side of the barn, by the front wall, right of the big doors. The hayloft window stays open and visible. Same clear daylight, clean white, cool shadows. Only the barn with its stall, the whole picture inside the canvas. Fully transparent background.
```

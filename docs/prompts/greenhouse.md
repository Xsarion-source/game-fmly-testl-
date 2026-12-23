# Теплица (23.12)

Две одинаковые на карте. Лист вариантов — `docs/sprites/greenhouse_variants.webp` (рекомендован верхний левый; остальные — запас для «Стилей построек»).

Решения:
- **Поворачиваем место на карте, а не картинку**: Gemini упорно рисует дверь на коротком торце слева, длинную сторону вправо. Новые места: `Теплица 1` `[10.5,9.5,12,12]`, `Теплица 2` `[15.5,7.5,17,10]` (проба сделана, стоит хорошо, дверь к дорожке). Грядки внутри — 2×3 вместо 3×2.
- **ГОТОВО:** попытка 2 принята в работу — `docs/sprites/greenhouse.webp`, вырезка `cut_greenhouse.py` (в болванке грядки и урожай вшиты в картинку для примера; в игре — живые слои под стеклом).
- **Стекло на листе по-настоящему полупрозрачное**, поэтому нужна ОДНА картинка с пустым нутром (прозрачный пол): под неё игра рисует пол, свои грядки (3 или 6) и растения. Открытая версия и версия на 3 грядки не нужны.

Финал, попытка 1: каменный цоколь не нравится, рама бежевая, коротковата (стороны 1:1,25). Попытка 2 — ниже: стекло до земли, рама МЕТАЛЛ белый (у дерева уходит в беж), длина по ромбу 2×3.
Слои в болванке (пол → 6 грядок → растения → стекло) — готовый скрипт `tools/blockout/cut_greenhouse.py`, проверен на попытке 1; под новую картинку поправить углы Q, S, V.

Финал → `docs/sprites/greenhouse.webp`, новый чат, холст горизонтальный 4:3 (слово square убрано, чтобы не тянуло к квадратному зданию); приложить картинку теплицы (попытка 1) и `guide_2x3.png`:

```
Redraw the greenhouse from picture 1. Keep its design: the steep gabled glass roof, the grey metal ridge ornament with spikes, the wooden door on the short side, the slim bars between the panes, the same camera angle and the same painting style.

I attach two pictures:
1) the greenhouse.
2) guide_2x3.png - the new ground footprint (red diamond), 2 cells wide and 3 cells long. The greenhouse stands exactly on it, corner on corner. The red lines and the green fill are only marks, leave them out of the picture.

Change these things:

LONGER: the ground plan is a RECTANGLE, clearly longer than it is wide. The greenhouse becomes a long house, exactly as long as the footprint in picture 2. The short side with the door goes from the left corner to the bottom corner. The long side goes from the bottom corner to the right corner and is one and a half times as long as the short side. The long side has six equal glass panes in a row, and the roof has six panes above them.

GLASS DOWN TO THE GROUND: the walls are glass from the roof to the grass. Along the ground runs only one thin white rail of the frame, as thin as the bars between the panes.

WHITE FRAME: the frame is metal, painted with fresh pure white paint, smooth and clean, like a new white window. The lit sides are pure white, the shaded sides are pale cool blue-grey. Neutral white balance, clear midday daylight.

EMPTY INSIDE: there are no beds, no floor and no plants inside, only clear air. Where the floor would be, the picture is transparent. The game puts its own garden beds there. The glass is really transparent, almost colourless, with only a few thin soft white reflections.

A blue watering can and two clay pots with herbs stand on the ground beside the door. One short soft cool-grey half-transparent shadow falls on the ground to the right.

OUTPUT: one large greenhouse in the centre of a wide horizontal 4:3 picture, whole, inside the canvas. Fully transparent background.
```

Промпт листа вариантов (приложения: `guide_3x2.png`, `ref_hayday.jpg`, `ref_wc3.jpg`, `style_buildings.png`):

```
Design a GREENHOUSE for an isometric farm game. Tomatoes, strawberries, lettuce and cucumbers grow inside all year round.

I attach four pictures:
1) guide_3x2.png - the ground footprint (red diamond), 3 x 2 cells, seen from our game camera. The greenhouse stands exactly on it. One cell is one garden bed. The free space above is for the height of the building. The red lines, the green fill and the text are only marks, leave them out of the picture.
2) A Hay Day screenshot: our target for COLOUR and mood: clean, fresh, every colour clear and separate on green grass.
3) A Warcraft 3 screenshot: our target for VOLUME and character: strong light and shade, bold solid shapes, a striking silhouette. Take only the way of painting; our world is a present-day farm.
4) style_buildings.png - finished buildings of our farm: the outline, the brush strokes, the level of detail and how tall and characterful our buildings are.

THE BUILDING: the prettiest glass building on the farm, tall and proud, with a silhouette you remember. It stands directly on the ground: its floor is at the level of the grass, and the door opens straight from the grass, without steps. A white wooden frame with thick solid posts and beams, a high beautiful glass roof, one low row of cool grey stones along the bottom of the walls, an inviting door in the middle of the LONG side, which faces lower-left. A blue watering can stands outside beside the door. Add a few charming details of your own.

GLASS: almost invisible, colourless, very clear, with only a few thin soft white reflections. All six beds are clearly seen through the walls and the roof in their full natural colour.

BEDS: exactly six, one in every cell of picture 1 (2 rows of 3), at ground level: dark ploughed soil with soft furrows, narrow light gravel paths between them. The beds are empty, because the game places the plants there itself.

COLOUR AND LIGHT: clear midday daylight with neutral white balance, like a photo with correct white. White paint is pure clean white. Metal and stone are cool grey. Shadows are cool blue-grey. The colours stay clearly separate from each other, as in Hay Day.

FOUR VERSIONS on one square picture, in a 2 x 2 grid, same size, free space between them. All four stand on the same 3 x 2 footprint from picture 1, at the same angle. They are four really different designs: different roof shapes, different silhouettes, different frames and details.

STYLE: WC3-cozy / hand-painted Hay Day. Chunky stylized shapes with friendly slightly exaggerated proportions, visible soft brush strokes and painted texture on wood, shingles and stone, soft coloured outlines (a darker shade of each colour). Hand-painted game art. The game shows the building small on a phone screen: strong clear silhouette, big readable shapes, few details.

OUTPUT: only the greenhouses. Each one casts one short soft cool-grey shadow on the ground to the right, half-transparent, narrow, fading out smoothly. Everything else around them is empty. Fully transparent background.
```

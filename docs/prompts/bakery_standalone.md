> **Устарел (27.12).** Новый промпт — `python3 tools/prompt.py bakery`.

# Промпт: пекарня отдельным зданием с тенью вправо-вниз (21.12)

Замена прежнего варианта «пристройка к дому». Основание — квадрат 2×2 клетки карты; место на карте ещё выбирается (варианты А/Б/В — `docs/map/bakery_places.png`). Приложить `docs/sprites/house_final2.png` (образец стиля) и `docs/sprite-guides/guide_bakery_standalone.png`. Холст 2048×2048. Игра сама рисует дым и свечение окна.

```
Create a game sprite of a cosy village bakery for an isometric farm game. It is a small STANDALONE one-storey building (not attached to anything). It must match the style of the farmer's house I attach as the style reference: same wooden siding, same red shingle roof, same stone plinth, same red shutters, same warm hand-painted look.

I attach two images:
1) house_final2.png - the farmer's house. STYLE REFERENCE ONLY: copy its materials, colours, line work and shadow style. Do NOT copy its shape, it is a different, smaller building.
2) guide_bakery_standalone.png - the exact placement guide. The RED diamond is the ground footprint of the walls. ORANGE edge = FRONT wall. BLUE edge = SIDE wall. The narrow PURPLE strip shows how far the short cast shadow may reach. Remove all guides completely in the final image.

Canvas: exactly 2048 x 2048 px, square. The footprint diamond must match the guide EXACTLY (left corner x=300 y=1500, bottom corner x=950 y=1825, right corner x=1600 y=1500, top corner x=950 y=1175). Do not rescale or move the building to fill the canvas. Nothing may be cut off at the canvas edges, including the shadow.

Geometry (strict 2:1 dimetric isometric, orthographic, no perspective, light from the upper-left):
- The footprint is a square, so on screen a diamond.
- FRONT wall = lower-left face (orange edge), faces DOWN-LEFT. A wooden door with iron handle and two small stone steps in the left part, a window with red shutters and a flower box in the right part.
- SIDE (gable) wall = lower-right face (blue edge), faces DOWN-RIGHT. One window with a red-and-white striped canvas awning (scalloped edge, two small brackets) and a white sill; the window glass is plain daylight blue (the game paints the oven glow itself). A round vent window high in the gable.
- Low plinth of light grey stone all around, wooden siding above, white corner trim.
- Gable roof of red shingles, the same red as the house roof, with the ridge running ALONG the front wall (parallel to the orange edge), small overhang, white fascia boards. Wall height about 0.28 of the footprint width, ridge about 0.55 of the footprint width above the ground.
- A brick chimney with a light stone cap and an EMPTY top (no smoke, the game draws smoke) on the back slope of the roof near the gable end.
- A small hanging bread-shaped wooden sign on an iron bracket next to the door, NO text on it.

Shadow: the light comes from the upper-left, so the building casts a SMALL, NEAT, SHORT shadow on the ground toward the LOWER-RIGHT (the narrow purple strip of the guide). It is a thin soft shadow hugging the two right-hand walls: it sticks out from the walls by only about 8 percent of the footprint width and never more than 10 percent. Do NOT make a long shadow and do NOT cover the ground around the building. Paint it semi-transparent violet-grey, darkest next to the walls, fading out smoothly, in the same neat style as the contact shadow of the farmer's house reference but shorter. This is the ONLY thing allowed outside the building silhouette.

Readability: the game shows this building small on a phone screen (about one fifth of this image). Use strong clear shapes, a clean silhouette and a limited number of bold details. No tiny noisy details.

Style: warm hand-painted cartoon, rich material detail, soft coloured outlines (a darker shade of each colour, never black), golden daylight, soft violet-blue shadows INSIDE the shapes.

Output: ONLY the bakery and its shadow. Transparent background if you can; if you cannot, use ONE plain flat uniform light-grey background with no texture and no gradient. No ground, no grass patch, no path, no fence, no trees, no flour sacks, no bread on the ground, no people, no smoke, no text, no watermark. The lowest corner of the walls is the lowest point of the building.
```

При вставке: ромб основания совпадает с шаблоном (левый угол 300,1500; нижний 950,1825; правый 1600,1500; ширина ромба 1300 px = 2 клетки карты), якорь — нижний угол. Серый фон и тень отделяются скриптом `tests/out/cutbg2.py` (тень сохраняется полупрозрачным слоем).

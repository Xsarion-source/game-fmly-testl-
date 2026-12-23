# Наш стиль — постоянные блоки для КАЖДОГО промпта здания

Правила (решения пользователя 23.12):
- **Без золото-коричневого «ИИ-фильтра»**: не писать warm / golden / dusty / sun-faded / rich / cosy tones, не перечислять straw, cream, brown wood. Свет дневной, белый — чистый белый, тени холодные.
- **Прикладывать 4 файла** из `docs/sprite-guides/`: полные скриншоты `ref_hayday.jpg` (цвет) и `ref_wc3.jpg` (объём; эпоху не брать), `style_buildings.png` (камера, контур), `now/<здание>.png` (узнаваемость и цвет; форма — заново, НЕ «следуй точно»).
- **У каждого здания свой цвет, один главный** — как в игре сейчас (`now/`). Не писать «be brave», «surprise me» — выходит пёстрый «цирк».
- **4 варианта на листе 2×2**, отличаются формой, а не цветом. Удачные остальные — в `docs/sprites/<здание>_variants.webp` (стили построек).
- **Только само здание**: загоны, заборы, пастбища — отдельными картинками; в промпте их не упоминать вовсе.
- Эталоны (дом, мельница, курятник) — отправная точка рисовки, а не ТЗ по цветам и элементам. Обязательных деталей — минимум.
- Без средневековья: не писать «old storybook», «hundred years», фахверк, арки, каменные стены.
- Промпт короткий, описывать то, что должно быть. Каждый раз новый чат.

## Приложения

```
I attach four pictures:
1) A Hay Day screenshot: our target for COLOUR and mood. Look how clean and fresh it is: pure white walls, bright red, cool grey stone, every colour clear and separate on green grass.
2) A Warcraft 3 screenshot: our target for VOLUME and character: heavy roofs, thick beams and stones, strong light and shade, bold silhouettes. Take only the way of painting; our world is a present-day farm.
3) style_buildings.png - finished buildings of our farm: the camera angle, the outline and the level of detail.
4) NAME_now.png - how this building looks in our game today, in old simple graphics. Players know it by its colours and its idea. Keep these two things and redesign everything else: silhouette, roof, proportions, materials.
```

## Цвет и свет

```
COLOUR AND LIGHT: clear midday daylight with neutral white balance, like a photo with correct white. White paint is pure clean white. Metal and stone are cool grey. Shadows are cool blue-grey. The main colour of the building is pure and fresh, the same hue as in picture 4. Wood appears only in small parts and has its own natural colour. The colours stay clearly separate from each other, as in Hay Day.
```

## Варианты

```
FOUR VERSIONS on one square picture, in a 2 x 2 grid, same angle, same size, free space between them. All four have the same colours; they differ in silhouette, roof shape and details.
```

## Стиль

```
STYLE: WC3-cozy / hand-painted Hay Day. Chunky stylized shapes with friendly slightly exaggerated proportions, visible soft brush strokes and painted texture on wood, shingles and stone, soft coloured outlines (a darker shade of each colour). Hand-painted game art. The game shows the building small on a phone screen: strong clear silhouette, big readable shapes, few details.
```

## Вывод

```
OUTPUT: only the buildings. Each one is a single compact object: walls, roof and a few small props close against the walls. Everything around it is empty. Fully transparent background.
```

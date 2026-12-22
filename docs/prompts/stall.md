# СЕЗОННАЯ ЛАВКА: 4 ВЫВЕСКИ — НЕ НУЖЕН: доска очищена, первый товар сезона на неё кладёт код (`SE.sign`), товары — `docs/sprites/goods_season.webp`
Лавка готова: `docs/sprites/season_stand.webp`, в болванке [-3,14,-2,15], `#season1…4`. Прилагать её и `docs/sprite-guides/season_goods_now.png`. Новые вывески код кладёт поверх нарисованной.
```
A sheet with FOUR round wooden signs for the attached seasonal treats stand from a cosy isometric farm game. Canvas 2048×2048 px, 2 columns × 2 rows, one sign in the middle of each cell.

Attached picture 1 is the stand. On its roof there is a round sign with an ice cream. Draw only this sign, four times, large, each time with a different picture on it.

ALL FOUR SIGNS are the same object: the same round cream plank board in the same thick brown wooden frame, on the same two short wooden feet, seen from exactly the same angle and turned the same way as on the stand, the same size and the same place in the cell. Only the painted picture is different.

THE PICTURES, left to right, top row first:
1. SPRING: a tall stack of golden pancakes with a melting piece of butter on top and a pink flower beside it.
2. SUMMER: an ice cream cone with two scoops, white and pink, and a red cherry.
3. AUTUMN: a big slice of orange pumpkin pie with a golden crust and a swirl of white whipped cream.
4. WINTER: a smiling gingerbread man with white icing and two red buttons.

Attached picture 2 shows how these treats look in the game now: the pancakes are the first, the ice cream is the third, the pumpkin pie is the fifth, the gingerbread man is the seventh. Take the idea and the colours from there, but paint them in the rich style of the stand.

Each picture is painted on the board and follows its slant. It is BIG: it fills almost the whole board and nearly touches the frame. In the game the sign is very small, so use one simple bold shape with a thick dark-brown outline, bright clean colours, and no small details.

Style: exactly like the sign in picture 1, as if painted by the same artist: hand-painted brush strokes, visible wood grain, soft light from the top-left, thin dark-brown outline.

Draw only the four signs: no stand, no roof, no shadows, no letters, no numbers, no grid lines.

Output: PNG, 2048×2048 px, fully transparent background (if impossible, one flat plain light grey #d0d0d0 everywhere).
```

---
# СЕЗОННАЯ ЛАВКА — действует (старый промпт с каркасом ниже не использовать)
Приложить: последняя стадия лавки (`docs/sprites/stall_7.webp`), курятник. Два лотка с товаром сезона ставит код.
```
One small building for a cosy isometric farm game: a little SEASONAL TREATS STAND. It stands right next to the attached farm market stall and is its little sister. One picture, 2048×2048 px, one stand in the middle.

The attached pictures: the farm market stall (the big sister) and the chicken coop. Take from them the style, the camera angle and the materials, and invent a new small building.

THE IDEA: a sweet little kiosk where the farmer sells two special treats of the season: ice cream in summer, cakes and cookies in winter. It is much smaller and narrower than the market stall: about half as long, a little lower, tall and slim like a toy house.

THE BUILDING
- A small wooden counter with ONE wide flat shelf on top. The long front faces the lower-left, the short side faces the lower-right, exactly as on the market stall.
- The counter is painted soft dusty blue with cream frames; the shelf is made of clean cream planks.
- Two slim timber posts stand behind the counter, at its back corners. They carry a small rounded barrel-shaped canopy of blue and cream striped fabric, puffy like a cupcake, with a soft scalloped edge.
- On top of the canopy stands a round cream wooden sign in a brown frame, with a big simple painted ice cream cone with two scoops, white and pink, and a red cherry. No letters.
- The space between the counter and the canopy is open, and the background is visible through it: there is no back wall.

THE DETAILS, only a few and big: a small brass bell hanging under the canopy at the right post, and a clay pot with white and blue flowers on the ground near the right side of the counter.

VERY IMPORTANT: the shelf is completely empty from end to end, and nothing covers it: no goods, no jars, no trays, no hanging things in front of it. The game puts the treats there itself. The shelf is evenly lit.

Few, large, clear shapes and a strong silhouette: in the game this stand is small.

Style: exactly like the attached pictures, as if painted by the same artist: hand-painted brush strokes, chunky rounded timber, soft light from the top-left, thin dark-brown outline of the same thickness everywhere.

Draw only the stand: no ground, no grass, no cast shadow on the ground, no people, no letters.

Output: PNG, 2048×2048 px, fully transparent background, also between the counter and the canopy (if impossible, one flat plain light grey #d0d0d0 everywhere).
```

---
# ЛАВКА — действующий способ (22.12): сначала богатая стадия 7, по ней стадии 1–6 одним листом
Стадии 1–2 — простая аккуратная новая лавочка, НЕ развалины (требование пользователя): без слов old/rough/cracks/patched.

## ДЕЙСТВУЕТ: лестница пользователя от 22.12 и промпт стадии 4
1 простая → 2 тент → 3 солома → 4 КРИВАЯ черепица без тента (готова, `stall_4.webp`) → 5 тент + ровная крыша + горшок (`stall_5.webp`, собрана из ячеек 5 и 3 листа) → 6 (последняя, `stall_7.webp`) бочки, фонарь, подвесная корзинка, плющ и покраска. Всего ШЕСТЬ стадий: промежуточную убрал пользователь; ячейка 6 листа и «покраска без плюща» не нужны.
Приложить: `docs/sprite-guides/stall_ref_straw.png`, `docs/sprite-guides/stall_ref_tent.png`, курятник.
```
One building for a cosy isometric farm game: a farm market stall with its FIRST TILED ROOF. One picture, 2048×2048 px, one stall in the middle.

The attached pictures:
1. the stall one step EARLIER, with a straw roof;
2. the same stall one step LATER, with a neat tiled roof and a striped awning;
3. the chicken coop: look at its roof and at the painting style.

Draw the step between 1 and 2. The farmer has just replaced the straw with clay tiles and laid them by hand, all by himself.

THE BUILDING is the same as in pictures 1 and 2: the same camera angle, the same two-step counter of honey-coloured wood, the same four timber posts, the same low plank walls, the grey stone footing as in picture 2, the same size and place in the picture as in picture 2.

THE ROOF is the star of this picture:
- it is charmingly crooked, like the roof of a fairy-tale cottage: the wooden ridge beam sags in the middle in a clearly visible soft curve, and the lower edge of the roof is wavy;
- big chunky rounded clay tiles, noticeably larger than in picture 2, lie in uneven wavy rows, every tile a little different in size and angle, some of them stick out over the edge;
- a mix of colours as on the chicken coop: brick red, orange, terracotta and a few pale brown and pinkish tiles;
- the roof is solid and whole, freshly made and cheerful, with no holes and no missing tiles.

THE SIGN: the same cream board with the curved top and the brown frame, standing on the ridge, blank.

UNDER THE ROOF: no awning and no cloth at all. The front beam and the posts are open, and the counter is well visible and evenly lit.

NO decorations: no flowers, no lantern, no barrel, no ivy. All wood is natural honey-coloured, nothing is painted.

Both long shelves of the counter are clean and completely empty from end to end. The space behind the counter is open, and the background is visible through it: the farmer will stand there.

Style: exactly like the attached pictures, as if painted by the same artist: hand-painted brush strokes, chunky rounded timber, soft light from the top-left, thin dark-brown outline of the same thickness everywhere.

Draw only the stall: no ground, no grass, no cast shadow on the ground, no people, no letters.

Output: PNG, 2048×2048 px, fully transparent background, also inside the stall (if impossible, one flat plain light grey #d0d0d0 everywhere).
```

## ГОТОВО (все 7 стадий в болванке): добор трёх стадий, лист `docs/sprites/stall_sheet2.webp`
Лист `docs/sprites/stall_sheet.webp` готов, но ячейки 3–5 в размере игры неразличимы. Лестница: 1 — простая (перерисовать: на полке лишняя тень тента), 2 — тент (ячейка 2), 3 — СОЛОМЕННАЯ крыша (новая), 4 — черепица (ячейка 3), 5 — цветы+фонарь+бочка разом (ячейка 6), 6 — покраска без плюща (новая), 7 — плющ (`stall_7.webp`). Ячейки 4 и 5 листа не нужны.
Приложить: лист, стадию 7.
```
Three more versions of the farm market stall from the attached pictures. Canvas 3072×1024 px, three equal cells 1024×1024 px in one row, one stall in each cell.

Attached picture 1 is a sheet with six stages of the stall. Attached picture 2 is the finished stall with ivy. Draw the new versions as if they belong to the same sheet: the same two-step counter of the same shape and size, the same camera angle, the same drawing style, the same scale and place in the cell as on the sheet.

CELL 1, the simple little stall. The two-step counter of smooth honey-coloured wood, evenly lit. Behind it stand two neat posts, a little lower than on the sheet. Between their tops, over the whole width, hangs one wide wooden sign board, light and plain. No awning and no roof. Tidy, new and friendly.

CELL 2, the stall with a STRAW ROOF. The same building as in the third cell of the sheet, with four posts and low plank walls, but the whole roof is thick golden straw thatch: puffy, soft, with a rounded ridge, a shaggy lower edge and a few rope bindings. The roof is bright yellow-gold, there is no red anywhere on it. Under it, instead of the striped awning, hangs a short plain cream cloth. The cream sign board with the curved top stands on the ridge. The posts stand on simple wooden beams, without the grey stones. No flowers, no lantern, no barrel.

CELL 3, the PAINTED stall. The same building as in the last cell of the sheet, with the red clay shingle roof, the striped awning, the hanging flowers, the flower pot, the lantern, the barrel of apples, the pumpkin and the basket of carrots. The counter and the low walls are freshly painted as in attached picture 2: cream frame, cream shelves, red panels. The roof and the posts are clean, without ivy.

FOR EVERY CELL:
- both long shelves of the counter are clean and completely empty from end to end;
- the space behind the counter is open, and the background is visible through it;
- the sign is blank;
- there is free space around the stall, nothing touches the border of the cell.

Draw only the three stalls: no ground, no grass, no cast shadows on the ground, no people, no letters, no numbers, no grid lines.

Output: PNG, 3072×1024 px, fully transparent background, also inside the stalls (if impossible, one flat plain light grey #d0d0d0 everywhere).
```

Лист 3×3 ниже не сработал: каркас + старый вид = копия старой лавки, 7 стадий на листе путаются. Теперь: шаг 1 — главная картинка (стадия 7) без старых рефов и каркаса; шаг 2 — стадия 6 правкой главной; стадии 5…1 — правками стадии 6. Ящиков отдельно нет: шесть пустых лотков нарисованы, товар кладёт код.
Прикладывать к шагу 1: только дом и курятник.
```
Design a FARM MARKET STALL for a cosy isometric mobile farm game. One building, one picture, 2048×2048 px.

The attached farmhouse and chicken coop show the art style and the camera. The stall belongs to the same farm and is painted by the same artist: warm hand-painted brush strokes, chunky rounded timber, cream planks, red clay shingles, grey field stones, soft light from the top-left, thin dark-brown outline. Take only the style from them and invent a new building.

THE IDEA: a charming little open-air shop that a farmer built with love and decorated for years. It should look like the most inviting place on the farm.

THE BUILDING
- A wide open stall on a low footing of grey field stones. The long front faces the lower-left, the short side faces the lower-right.
- In front, a display counter made as two wide steps, like a staircase for goods. On each step there are three big square wooden trays, six trays in total, all clean and empty.
- Behind the counter stand two thick, slightly crooked timber posts. They carry a small steep roof of red clay shingles with a gently sagging ridge.
- From under this roof a big fabric awning with wide mustard-yellow and cream stripes swells out over the counter like a sail, with a soft scalloped edge.
- On the roof stands a large cream wooden sign board with a curved top and a carved frame. The board is clean, without any writing.
- Between the counter and the awning you can see straight through the stall to the empty background. The farmer will stand there later.

THE DECORATIONS, big and easy to see
- Lush green ivy with white flowers climbs the left post and covers the left part of the roof.
- Two round baskets overflowing with pink and white flowers hang from the front corners of the awning.
- One large glowing lantern hangs from the roof on the right side.
- On the ground at the right end: a big barrel full of red apples, a big orange pumpkin and a wicker basket of carrots, standing together as one group.
- The front of the counter is painted cream with warm red panels.

COMPOSITION: the whole stall is centred in the picture with free space around it. It is a little taller than it is wide. Classic 2:1 isometric view, vertical lines are vertical, exactly the same angle as the farmhouse.

In the game the stall is small, so use few, large, clear shapes and a strong silhouette.

Transparent background, only the stall itself, without ground, shadow, people or letters.
```

## Шаг 2. Стадии 1–6 одним листом (действует; правки «убери» пользователю не понравились)
Приложить: `docs/sprites/stall_7.webp` (первой), дом, курятник.
```
A sprite sheet for a cosy isometric farm game: ONE farm market stall shown at SIX stages of its growth, from a simple little stall to a rich shop. Canvas 3072×2048 px, a grid of 3 columns × 2 rows, six equal cells 1024×1024 px, one stall in each cell.

The attached stall is the finished building, stage 7. The sheet shows its earlier, smaller and simpler versions. Every version is new, clean, solid and pretty: a player should be happy to own it from the very first one.

The heart of the stall is the wooden counter with two long steps, as in the attached picture. In all six cells the counter has the same shape and size and stands in the same place of the cell, seen from the same camera angle.

THE SIX STAGES, left to right, top row first:

CELL 1, a simple little market stall. Only the counter with two steps, made of smooth warm honey-coloured planks, and two neat straight posts of medium height behind it, with a small plain wooden sign board between their tops. Simple, tidy and friendly.

CELL 2, with an awning. The stall of cell 1 with a light yellow and cream striped fabric awning stretched over the counter on the two posts, and a cream sign board with a curved top and a brown frame above it.

CELL 3, a real little shop. The stall now has a building behind the counter, as in the attached picture: four strong timber posts, a big red clay shingle roof with the cream sign board on top, the big yellow and cream striped awning in front, low plank walls and a footing of grey stones. All the wood is warm and honey-coloured.

CELL 4, with flowers. The stall of cell 3 plus a round hanging basket of pink and white flowers at the left end of the awning, and a big clay pot with the same flowers on the ground at the right end of the counter.

CELL 5, with light. The stall of cell 4 plus a large glowing black lantern on a chain, hanging from the roof beam on the right side.

CELL 6, with goods outside. The stall of cell 5 plus a big barrel of red apples, a big orange pumpkin and a wicker basket of carrots, standing together on the ground along the right wall.

The green ivy and the red-and-cream painted counter belong only to stage 7. In all six cells the counter is natural honey-coloured wood and there is no ivy.

FOR EVERY CELL:
- both long shelves of the counter are clean and completely empty from end to end, the game puts the goods there itself;
- the space behind the counter is open, and the background is visible through it, the farmer will stand there;
- the sign is blank;
- nothing crosses the border of the cell, there is free space around each stall.

Style: exactly like the attached stall, farmhouse and chicken coop, as if painted by the same artist: hand-painted brush strokes, chunky rounded timber, soft light from the top-left, thin dark-brown outline of the same thickness everywhere.

Draw only the six stalls: no ground, no grass, no cast shadows on the ground, no people, no letters, no numbers, no grid lines.

Output: PNG, 3072×2048 px, fully transparent background, also inside the stalls (if impossible, one flat plain light grey #d0d0d0 everywhere).
```

## Запасной путь. Правки (каждая — новый чат, приложить только указанную картинку)
### Правка главной → стадия 7 — приложить: главная картинка
Лотки убираем: мест 3 → 8 (две полки × 4), лотки ставит код (`docs/sprites/stall_tray.webp`, вырезан из главной).
```
Edit this picture. Make three changes.
1. Redraw the counter without the six wooden trays. It still has two steps, a lower shelf in front and an upper shelf behind it, in the same place in front of the stall, with the same cream frame and red panels. Make both shelves a little deeper from front to back. Each shelf is one long plain rectangle of cream planks: the same depth along its whole length, with straight edges and square corners. The right end of the upper shelf is fully visible and nothing cuts into it: the low wall of the stall begins behind the shelf. The front of each step is divided into four equal red panels. Both shelves are clean and completely empty from end to end.
2. Remove the hanging flower basket on the right side of the awning, the one that hangs over the counter. The space behind the counter, under the awning, is open, and the transparent background is visible through it.
3. Put a big clay pot with the same pink and white flowers on the ground in front of the grey stone corner, to the right of the counter.
Keep everything else exactly the same: same size and position in the picture, same camera angle, same drawing style, same colours, transparent background.
```
### Стадия 6 — приложить: стадия 7
```
Edit this picture. Remove all the green ivy from the roof and from the left post, and draw clean red shingles and a clean wooden post there. Change the painted counter, including its cream frame, shelves and red panels, and the painted low walls to natural unpainted light brown wood. Keep everything else exactly the same: same size and position in the picture, same camera angle, same drawing style, same colours, transparent background.
```
### Стадия 5 — приложить: стадия 6
```
Edit this picture. Remove the barrel with apples, the pumpkin and the basket with carrots. Leave empty transparent background in their place and finish the stone footing and the wooden post that were behind them. Keep everything else exactly the same: same size and position in the picture, same camera angle, same drawing style, same colours, transparent background.
```
### Стадия 4 — приложить: стадия 5
```
Edit this picture. Remove the lantern together with its chain, hook and glow. Leave empty transparent background in its place. Keep everything else exactly the same: same size and position in the picture, same camera angle, same drawing style, same colours, transparent background.
```
### Стадия 3 — приложить: стадия 4
```
Edit this picture. Remove the hanging flower basket on the left and the clay pot with flowers on the ground. Leave empty transparent background in their place. Keep everything else exactly the same: same size and position in the picture, same camera angle, same drawing style, same colours, transparent background.
```
### Стадия 2 — приложить: стадия 3
```
Edit this picture. This is an earlier, simpler version of the same stall, before the roof was built. Remove the whole red shingle roof with its beams and the whole yellow striped awning. The timber posts stay, simple and bare, and end at the height where the roof began. The cream sign board with the curved top now hangs between the tops of the two front posts, its bottom edge well above the counter. Everything below stays: the counter with two empty shelves, low walls, stone footing. The space inside is empty and transparent. Without the awning there is no shadow on the shelves: both shelves are evenly lit. Keep everything else exactly the same: same size and position in the picture, same camera angle, same drawing style, same colours, transparent background.
```
### Стадия 1 — приложить: стадия 2
```
Edit this picture. This is the very first, poorest version of the same stall. Replace the cream sign board with one rough dark brown plank, slightly crooked, held by two nails, without any writing. Make the wood of the counter, posts and low walls older and rougher: grey-brown, a few cracks, one patched board. The shape stays the same. Keep everything else exactly the same: same size and position in the picture, same camera angle, same drawing style, same colours, transparent background.
```

Примерка: масштаб 0,143 px мира на px листа 2000, нижний угол прилавка (983, 1855); место на карте: одна лавка 2×2 на участке x −3…1, y 11…15, сезонная рядом; продавец справа внутри, слои «задние стенки → продавец → остальное».

Стадия 7 готова: `docs/sprites/stall_7.webp`. Раскладка 8 лотков (лист 2000), углы полки «передний левый, передний правый, задний правый»: верхняя (357,1204) (1082,1562) (1211,1493); нижняя (235,1354) (960,1715) (1087,1650); лоток ×0,9, зазоры и поля ≈15.

---
# Лавка, 7 уровней (`S.up.sign` 0–6) + ящик отдельно (лист 3×3)
Одна картинка на обе лавки: надпись на вывеске, товар и число ящиков (3→6) — кодом. Просвет между прилавком и тентом прозрачный: за ним стоит продавец. Сезонная пристройка (`drawSeasonStand`) — отдельный предмет, позже.
Прикладывать: `guide_stall.png`, `stall_stages_now.png`, дом, курятник. Шаблон: 3,5 px листа = 1 px мира, нижний угол основания в ячейке (341, 640).
```
Sprite sheet of ONE building in 7 upgrade stages for an isometric farm game: a small wooden FARM MARKET STALL where the farmer sells his goods. 2046×2046 px, 3 columns × 3 rows, every cell is 682×682 px. Cells 1–7 (left to right, top to bottom) are stages 1–7, cell 8 is one separate wooden crate, cell 9 (bottom right) stays completely EMPTY.

Use the attached guide_stall.png: it is an exact wireframe for every cell.
- RED = the footprint, a low wooden platform on the ground;
- ORANGE box = the counter; ORANGE vertical lines = two posts at the back edge of the counter;
- PURPLE = the sloping awning (only in stages 3–7);
- GREEN = the sign board. In stages 1–2 it hangs lower between the posts, in stages 3–7 it stands above the awning;
- BLUE bar = the height of the farmer (224 px).
Follow the wireframe exactly: same position, same size and same direction of every part in all stages, so that the picture does not jump when the stall is upgraded.

The attached stall_stages_now.png shows how the 7 stages look in the game NOW, in the same order. Keep the same logic and parts, but redraw everything completely in the new rich style. Ignore the lettering, the grey shadows and the six crates on the counter there.

It is the SAME stall that gets richer: every next stage keeps everything from the previous one and adds something new. Same angle, same light, same outline in all stages.

VERY IMPORTANT:
1. The stall is OPEN. There is NO back wall. The space between the counter and the awning, between the posts, is EMPTY and fully transparent: the game shows the live farmer standing behind the counter there.
2. The counter top is completely EMPTY and clean: no crates, no goods, no scales, no cloth. The game puts crates with goods there itself.
3. The sign board is completely BLANK: no letters, no pictures. The game writes the text itself.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as the attached farmhouse and chicken coop: we see the top, the long front side facing lower-left and the short side facing lower-right. No perspective, vertical lines stay vertical.

Style: exactly like the attached farmhouse and chicken coop, as if drawn by the same artist for the same farm — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, rounded slightly chunky proportions, thick solid timber with visible wood grain, baked light from the top-left, the right side darker, slightly muted warm palette. Same materials as the farmhouse: brown timber, cream painted planks, the warm red of its roof shingles. Delicate dark-brown outline, the same thickness in all stages. Not glossy, not plastic, not photorealistic, not pixel art.

STAGE 1 — a simple rough stall: a low platform of brown boards, a counter of light brown planks with three framed panels on the front and two on the side, a thick wooden counter top, two timber posts at the back and a rough dark-brown wooden board nailed between them as a sign.
STAGE 2 — the rough board is replaced by a neat cream painted sign board in a thin brown frame.
STAGE 3 — the posts are taller, a big striped fabric awning appears: wide warm red and cream stripes running down the slope, a scalloped lower edge, a wooden front beam and two diagonal wooden braces going to the posts. The cream sign board now stands above the back edge of the awning.
STAGE 4 — a long wooden flower box appears on the platform along the front of the counter, full of big simple flowers: pink, yellow, white, violet, with green leaves.
STAGE 5 — a string of round coloured lamps (yellow, red, blue, green) along the front edge of the awning, above the scallops. The lamps are big and clear, about 12 of them, not glowing.
STAGE 6 — at the right end of the stall, right next to the platform, stand an open wooden barrel full of red apples and in front of it a wicker basket with orange carrots with green tops. They do not cover the counter top. Barrel about 80 px high, basket about 60 px high.
STAGE 7, the final and richest one — the counter is painted: cream frame with warm red panels, like the farmhouse; green ivy with small white flowers climbs around the frame of the sign board, the middle of the board stays clean; the sign has a golden rim. Everything from stage 6 stays. It must look clearly festive and more expensive than stage 6.

CELL 8 — ONE separate open wooden crate, empty, seen from the same isometric camera, with the same direction as the counter: light brown slats, darker corner strips, dark brown inside. A low box: its base is a 2:1 isometric rectangle with the long side along the front of the counter, proportions length 5 : depth 4 : height 2. Draw it big, about 420 px wide, in the middle of the cell. Its outline is proportionally thicker, because the game will make it about 6 times smaller.

Readability: in the game the stall is only about 130 px wide on screen. Clear simple silhouette, large parts, no hair-thin details, no tiny clutter.

Draw ONLY the stall and the crate: no ground tile, no grass, no cast shadow on the ground, no people, no guide lines, no wireframe colours, no blue bar, no text, no letters, no numbers, no arrows.

Output: PNG, 2046×2046 px, fully transparent background, also inside the opening between the counter and the awning (if impossible — flat plain light grey #d0d0d0 everywhere, including this opening).
```

# Сезонная пристройка (`S.up.seasonstand`) — ларёк-холодильник между лавками, без стадий
Два товара сезона кладёт код в отделения. Прикладывать: `guide_season_stand.png`, `season_stand_now.png`, дом, курятник, готовый лист лавки (если уже есть). Шаблон: 7 px листа = 1 px мира, нижний угол клетки (682, 1200).
```
One small building for an isometric farm game: a SEASONAL TREATS STAND — a little wooden refrigerated counter with a striped awning that stands between two farm market stalls and sells two special treats of the season. Canvas 1364×1364 px, one single object.

Use the attached guide_season_stand.png, it is an exact wireframe:
- RED = the footprint on the ground. Corners: top (559, 881), right (872, 1038), bottom (626, 1161), left (312, 1004);
- ORANGE box = the refrigerated counter; ORANGE vertical lines = two thin posts at the BACK edge of the counter;
- CYAN = two open compartments in the counter top, side by side;
- PURPLE = the sloping awning, higher at the back, lower at the front;
- GREEN = a round sign standing above the back edge of the awning;
- BLUE bar = the height of the farmer (448 px).
Follow it exactly: same position, size and direction of every part. The long front side faces lower-left, the short side faces lower-right. Do not mirror it.

The attached season_stand_now.png shows how this stand looks in the game NOW. Keep the idea, the blue-and-white colours and the ice cream sign, but redraw it completely in the new rich style. The posts and the sign there are in front of the goods and cover them: in the new version they are at the back, as in the wireframe. Ignore the food in the compartments and the grey shadow.

If the market stall sheet is attached: this stand is its little sister. Same timber, same shape of the awning with a scalloped edge, same outline, same light, only the fabric is blue instead of red.

VERY IMPORTANT:
1. There is NO back wall. The space between the counter and the awning, between the posts, is EMPTY and fully transparent.
2. Both compartments are EMPTY: no food, no ice cream, no bottles inside. Each one has a clean flat pale blue bottom, like a shallow tray, without ice cubes: the goods are not only ice cream, but also cakes, pancakes and cookies. The game puts the goods on it itself. Nothing covers the compartments: no lids, no posts, no scallops of the awning in front of them.
3. No letters anywhere.

What to draw:
- a low cosy counter on short wooden feet: a chunky brown timber frame with painted pale blue plank panels #cfe6f2, two panels on the front, one on the side, a thick cream wooden counter top around the two compartments;
- a thin white frost edge along the rim of the compartments, a small round brass thermometer on the front panel;
- two brown timber posts at the back and two short diagonal braces holding the awning;
- a fabric awning with wide stripes running down the slope, blue #5ab0e0 and cream, with a scalloped lower edge and a wooden front beam;
- a round cream wooden sign in a brown frame above the back edge of the awning, with a big simple painted ice cream cone: two scoops, white and pink, and a red cherry;
- a small clay pot with white and blue flowers on the ground at the right end, right next to the counter, no higher than half of the counter.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as the attached farmhouse and chicken coop. No perspective, vertical lines stay vertical.

Style: exactly like the attached farmhouse and chicken coop, as if drawn by the same artist for the same farm — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, rounded slightly chunky proportions, visible wood grain, baked light from the top-left, the lower-right side darker, slightly muted warm palette; the blue is soft and a little dusty, not neon. Delicate dark-brown outline of the same thickness everywhere. Not glossy, not plastic, not photorealistic, not pixel art. It is a wooden farm stand, not a modern metal freezer.

Readability: in the game the stand is only about 100 px wide on screen. Clear simple silhouette, large parts, no hair-thin details, no tiny clutter.

Draw ONLY the stand: no ground tile, no grass, no cast shadow on the ground, no people, no guide lines, no wireframe colours, no blue bar, no text, no numbers.

Output: PNG, 1364×1364 px, fully transparent background, also inside the opening between the counter and the awning (if impossible — flat plain light grey #d0d0d0 everywhere, including this opening).
```

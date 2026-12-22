# Поля картинкой: земля грядки и культуры

Одна грядка = 1 клетка карты (ромб 128×64 px мира). Растения отдельно от земли: код кладёт землю (сухую/политую), сверху — картинку стадии.
Стадии по росту: до 35 % · до 75 % · до 100 % · созрело.
Прикладывать: шаблон (`docs/sprite-guides/guide_field_soil.png` или `guide_field_crop.png`), дом, курятник, лист кустиков, скриншот Township с грядками.
Сначала проба: земля + пшеница + морковь. Остальные культуры — тем же промптом после проверки в болванке.

## 1. Земля грядки (сухая и политая)
```
Two ploughed soil plots for an isometric farm game, on one sheet, 2048×1024 px. Use the attached guide image guide_field_soil.png: each plot must fill its red diamond exactly (880 px wide, 440 px high, 2:1), same size and same position in both halves.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as the attached farmhouse and chicken coop. No perspective.

Style: "WC3-cozy / hand-painted Hay Day". Match the attached farmhouse, chicken coop and grass tufts exactly: hand-painted brush strokes, baked light from the top-left, slightly muted warm palette, thin dark-brown / dark-green outline on the outer silhouette. Not glossy, not plastic, not photorealistic, not pixel art, no neon glow.

Subject: one square garden bed of ploughed earth seen in isometric view. Low, soft, slightly raised soil with 5 parallel furrows running from the upper-left edge to the lower-right edge, parallel to the lower-left side of the diamond. Rounded soil ridges, sunlit on the top-left side and darker in the grooves, small crumbs of earth, 2–3 tiny pebbles. The outline of the plot is slightly uneven and crumbly, but stays inside the red diamond. The bed is almost flat: it rises no more than 25 px above the ground. No wooden frame, no fence, no grass, no plants, no shadow outside the plot.

LEFT half — dry soil: warm medium brown, around #8a5c38, ridges up to #a87448, grooves #64402a.
RIGHT half — the same plot freshly watered: identical shape and furrows, only darker and richer, around #5e3c26, with a few soft damp highlights. No puddles.

Both must be clearly darker than the attached sandy path texture, so the field stands out from the paths.

Output: PNG, 2048×1024 px, fully transparent background (if impossible — flat plain light grey #d0d0d0). Do not draw the red guide lines or the green fill. No text, no labels, no frames.
```

## 2. Пшеница, 4 стадии
```
Four growth stages of wheat for an isometric farm game, on one sheet, 2048×2048 px, 2 columns × 2 rows. Use the attached guide image guide_field_crop.png: in every quarter the red diamond (760 px wide, 380 px high) is the garden bed the plants grow on. The plants stand inside the diamond and fill it evenly; leaves may overhang its edges by no more than 30 px. The free space above the diamond is for plant height.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as the attached farmhouse and chicken coop. No perspective.

Style: "WC3-cozy / hand-painted Hay Day". Match the attached farmhouse, chicken coop and grass tufts exactly: hand-painted brush strokes, baked light from the top-left, slightly muted warm palette, thin dark-brown / dark-green outline on the outer silhouette. Not glossy, not plastic, not photorealistic, not pixel art, no neon glow.

Layout of plants: in all four stages the same planting — 3 rows of 3 plants, rows parallel to the lower-left side of the diamond, plants in the same positions. Back plants are drawn first, front plants overlap them. Draw ONLY the plants: no soil, no ground, no garden bed, no diamond. Under each plant only a tiny soft contact shadow.

TOP LEFT — sprouts: short fresh green shoots, 3–4 blades each, about 70 px high.
TOP RIGHT — young: green grassy bunches, about 170 px high, no ears yet.
BOTTOM LEFT — almost ripe: tall bunches about 270 px high, stems still green, ears formed, light yellow-green.
BOTTOM RIGHT — ripe: full golden bunches about 300 px high with large plump ears, warm gold #e0ab35 with sunlit tips #f6d56a and brown-orange shade between the stems, ears slightly bent. Dense, almost a solid golden block.

Readability: in the game one bed is only about 130 px wide on screen, so use big simple shapes, few large leaves and clear colour spots instead of fine detail. The ripe stage must be recognisable at a glance and be clearly different in colour from the three green stages.

Scale: the farmer in the game is about 380 px tall in this scale, so ripe wheat reaches above the waist.

Output: PNG, 2048×2048 px, fully transparent background (if impossible — flat plain light grey #d0d0d0). Do not draw the red guide lines or the green fill. No text, no labels, no frames.
```

## 3. Морковь, 4 стадии
```
Four growth stages of carrots for an isometric farm game, on one sheet, 2048×2048 px, 2 columns × 2 rows. Use the attached guide image guide_field_crop.png: in every quarter the red diamond (760 px wide, 380 px high) is the garden bed the plants grow on. The plants stand inside the diamond and fill it evenly; leaves may overhang its edges by no more than 30 px. The free space above the diamond is for plant height.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as the attached farmhouse and chicken coop. No perspective.

Style: "WC3-cozy / hand-painted Hay Day". Match the attached farmhouse, chicken coop and grass tufts exactly: hand-painted brush strokes, baked light from the top-left, slightly muted warm palette, thin dark-brown / dark-green outline on the outer silhouette. Not glossy, not plastic, not photorealistic, not pixel art, no neon glow.

Layout of plants: in all four stages the same planting — 3 rows of 3 plants, rows parallel to the lower-left side of the diamond, plants in the same positions. Back plants are drawn first, front plants overlap them. Draw ONLY the plants: no soil, no ground, no garden bed, no diamond. Under each plant only a tiny soft contact shadow.

TOP LEFT — sprouts: two tiny green leaves each, about 60 px high.
TOP RIGHT — young: small feathery green tops, about 120 px high, no orange visible.
BOTTOM LEFT — almost ripe: bushy feathery tops about 170 px high, a thin orange rim of the root just showing at the base.
BOTTOM RIGHT — ripe: lush green tops about 190 px high, and under each a big plump orange carrot shoulder sticking out by about 70 px, bright warm orange #ee8a2c with a light highlight on the top-left and a few short brown creases. The orange must be clearly visible on every plant, not hidden by leaves.

Readability: in the game one bed is only about 130 px wide on screen, so use big simple shapes, few large leaves and clear colour spots instead of fine detail. The ripe stage must be recognisable at a glance and be clearly different in colour from the three green stages.

Scale: the farmer in the game is about 380 px tall in this scale, so carrots reach the knee.

Output: PNG, 2048×2048 px, fully transparent background (if impossible — flat plain light grey #d0d0d0). Do not draw the red guide lines or the green fill. No text, no labels, no frames.
```

## 3а. Морковь, созревшая — переделка (ботва короче, чтобы оранжевое было видно на сплошном поле)
```
Redraw ONLY the ripe stage (bottom-right plot) of the attached carrot sheet as a single image, 1024×1024 px. Use the attached guide image guide_field_crop_single.png: the red diamond (760 px wide, 380 px high) is the garden bed the plants grow on. Keep exactly the same style, line thickness, colours, light and the same planting as on the attached sheet: 3 rows of 3 plants in the same positions inside the diamond.

What must change: right now the leaves are so tall that they completely hide the orange roots of the plants behind when many beds stand side by side. Make the leaves short and low: each leafy top is a small compact tuft of 4–5 short feathery leaves, no more than 80 px high above the root and no wider than 130 px. The leaves must not cover the orange root of any other plant.

The orange root: a round plump carrot shoulder sticking out of the soil by about 75 px and about 120 px wide, wider than tall, bright warm orange #ee8a2c, highlight on the top-left, 2 short brown creases. The bottom of the root is cut by an uneven line of soil, so it clearly sits IN the ground and does not stand on it like a stump. All nine orange shoulders must be clearly visible — orange should take about half of the picture's painted area.

Camera: classic 2:1 isometric mobile farm game camera, same as the attached sheet. No perspective. Light from the top-left.

Style: "WC3-cozy / hand-painted Hay Day", hand-painted brush strokes, slightly muted warm palette, thin dark outline on the outer silhouette. Not glossy, not photorealistic, not pixel art.

Draw ONLY the plants with tiny soft contact shadows: no soil plot, no ground, no diamond, no guide lines, no text.

Output: PNG, 1024×1024 px, fully transparent background.
```

---
# Остальные культуры — по одному растению (рабочая схема)

Генератор рисует ОДНО растение на стадию, рассаживает код (`cut_fields.py`, таблица `SHEETS`: 2×2 на клетку; тыква — 1). Пшеница и морковь уже стоят из листа `docs/sprites/crops_wheat_carrot.webp`; разделы 2, 3 и 3а больше не нужны.
Прикладывать: `guide_crops_4x3.png`, `crops_wheat_carrot.webp`, дом, курятник.

## Лист W: пшеница и морковь заново (по одному растению)
Прикладывать: `guide_crops_4x2.png`, дом, курятник, старые листы пшеницы и моркови (только для стиля).
```
Sprite sheet of two farm crops for an isometric farm game: wheat and carrot. 2048×1024 px, 4 columns × 2 rows, every cell is 512×512 px. Each row is one crop, the four columns are its growth stages from left to right: 1 sprout, 2 young plant, 3 almost ripe, 4 ripe. Exactly ONE single plant in every cell, standing alone in the middle of the cell, 8 plants in total.

Use the attached guide image guide_crops_4x2.png: in every cell the plant grows from the short vertical mark in the middle of the red line. The red line is the ground level. Nothing goes below the red line and nothing touches the cell borders. All plants are drawn to one common scale, so small plants stay small.

The attached old wheat and carrot sheets are a reference for STYLE and COLOUR only. They show groups of plants in one cell — do NOT repeat that layout. Never draw a group, a row or a patch of plants: one plant per cell.

Camera: classic 2:1 isometric mobile farm game camera seen slightly from above. No perspective.

Style: exactly like the attached farmhouse and chicken coop — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, baked light from the top-left, slightly muted warm palette, thin dark outline around the silhouette and the main parts. Same outline thickness on every plant. Not glossy, not plastic, not photorealistic, not pixel art, no neon glow.

ROW 1 — WHEAT. One plant is one thick tuft growing from a single narrow base.
1: sprout with 4 narrow blades, 80 px high. 2: lush green tuft of 8 wide grass blades, no ears, 180 px high and 190 px wide. 3: green tuft with 4 plump light-green ears #a9c64a on green stems, 280 px high. 4: golden ripe tuft, 300 px high, with 5 big fat ears spread like a fan, each ear about 115 px long and 48 px wide, warm golden yellow #f0b93c with large simple grains and short awns; stems and a few curved leaves of darker straw gold #c98a2a, so the light ears stand out clearly against them. Plant width up to 240 px.

ROW 2 — CARROT.
1: sprout with two thin feathery leaves, 65 px high. 2: small tuft of 4 feathery green leaves, 130 px high. 3: tuft of 5 feathery leaves, 190 px high, with a thin orange top of the root just showing at the ground line. 4: big plump bright orange carrot root #ee8420 sticking out of the ground, 170 px wide and 130 px high above the red line, rounded shoulders, 2 or 3 short curved creases, a soft highlight on the top-left; above it a compact upright tuft of 5 green feathery leaves, no more than 150 px high. The leaves grow from the top of the root and never cover it. Plant width up to 210 px.

Readability: in the game one plant is only 30–50 px wide on screen. Use big simple shapes, few large leaves, large ears and roots instead of fine detail. The ripe stage must differ from stage 3 at a glance by colour. The carrot root is cut by the red ground line: it sits IN the ground and does not stand on it, its pointed tip is not visible.

Draw ONLY the plants: no soil, no mound, no garden bed, no ground, no shadow, no pots, no grid, no guide lines, no text, no numbers.

Output: PNG, 2048×1024 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

## Спелая пшеница — отдельной картинкой (густой куст на всю клетку)
Прикладывать: `guide_crop_ripe.png`, `crops_wheat_carrot.webp`, дом, курятник. Готово: `docs/sprites/crop_ripe_wheat.webp` (таблица `RIPE` в `cut_fields.py`).
```
One single game sprite: a RIPE WHEAT CLUMP for an isometric farm game. 1024×1024 px, one object in the middle of the image, nothing else.

What it is: one big, lush, dense clump of ripe golden wheat that fills a whole garden bed cell by itself. It must read as ONE solid rich object with one clear silhouette, not as a few separate thin plants. It is a growing plant rooted in the ground, NOT a cut sheaf: no rope, no ribbon, nothing tied around it.

Use the attached guide image guide_crop_ripe.png: the red ellipse is the footprint on the ground, the clump grows from the whole ellipse. The grey frame is the maximum size: the clump fills it almost completely, about 780 px wide and 800 px high. Nothing goes outside the frame.

Shape: a full rounded dome, like a big bouquet. The base is wide, about 480 px, made of many thick stems standing close together, with a rounded front edge that follows the red ellipse (not a flat cut line). The clump widens towards the top, the ears fan out softly to the left and right. No holes and no background visible through the middle of the clump.

Ears: 13–15 big plump ears in three layers: 4 or 5 in the back row, higher; 5 in the middle row; 4 or 5 in the front row, lower and largest. Each front ear is about 210 px long and 90 px wide, with large simple rounded grains and only a few short awns. Every front ear is complete, clearly separated from its neighbours and not covered by anything. The ears lean at slightly different natural angles, no mirrored or copied ears.

Colour: bright sunny gold. Front ears #ffd23f with highlights #ffe98a, middle ears #f0b429, back ears a deeper warm amber #d8922a, so the layers separate well. Stems and a few broad curved leaves are warm straw gold #d9a033, the gaps between the stems at the bottom are dark amber #8a5a1c. The whole clump must look bright and saturated on dark brown soil, never brownish, dull or grey.

Camera: classic 2:1 isometric mobile farm game camera seen slightly from above, the same as the attached crop sheet. No perspective.

Style: exactly like the attached wheat-and-carrot sheet, farmhouse and chicken coop — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, baked light from the top-left, soft shading on the lower right, thin dark-brown outline around the silhouette and around every front ear. Not glossy, not plastic, not photorealistic, not pixel art, no neon glow. The attached sheet is a reference for style only: do not copy its thin wheat plant, draw a much denser and richer one.

Readability: in the game this sprite is only 70–100 px wide on screen. Big simple shapes, large ears, no fine hair-like detail.

Draw ONLY the wheat: no soil, no mound, no garden bed, no ground, no shadow, no grass, no pot, no frame, no guide lines, no text.

Output: PNG, 1024×1024 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

## Лист A: подсолнух, кукуруза, помидор
```
Sprite sheet of three farm crops for an isometric farm game: sunflower, corn, tomato. 2048×1536 px, 4 columns × 3 rows, every cell is 512×512 px. Each row is one crop, the four columns are its growth stages from left to right: 1 sprout, 2 young plant, 3 almost ripe, 4 ripe. Exactly ONE single plant in every cell, standing alone in the middle of the cell, 12 plants in total — the same layout as the attached wheat-and-carrot sheet, only with three rows.

Use the attached guide image guide_crops_4x3.png: in every cell the plant grows from the short vertical mark in the middle of the red line. The red line is the ground level. Nothing goes below the red line and nothing touches the cell borders. All plants are drawn to one common scale, so small plants stay small.

Camera: classic 2:1 isometric mobile farm game camera seen slightly from above, the same as the attached wheat-and-carrot sheet. No perspective.

Style: exactly like the attached wheat-and-carrot sheet, farmhouse and chicken coop — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, baked light from the top-left, slightly muted warm palette, thin dark outline around the silhouette and the main parts. Same outline thickness on every plant. Not glossy, not plastic, not photorealistic, not pixel art, no neon glow.

ROW 1 — SUNFLOWER.
1: sprout with two round leaves, 70 px high. 2: straight green stem with 4 heart-shaped leaves, 190 px high. 3: stem 310 px high with a closed green bud showing a thin yellow rim. 4: stem 360 px high with one huge open flower head about 210 px wide, turned towards the viewer and slightly up: thick golden-yellow petals #f5bf35, large dark-brown centre #5a3420. Plant width up to 230 px.

ROW 2 — CORN.
1: sprout with 3 narrow blades, 80 px high. 2: young stalk with 5 long arching leaves, 200 px high. 3: stalk 340 px high with two closed green cobs and a small pale tassel on top. 4: NO tall stalk — only two huge cobs side by side growing from one short stub at the ground, husks open, plump bright yellow kernels #f4c63a facing the viewer, 310 px high (the tall stalk was hiding the cobs). Plant width up to 240 px.

ROW 3 — TOMATO.
1: sprout with two small jagged leaves, 65 px high. 2: small bush, 160 px high, tied to a thin wooden stake. 3: bush 260 px high on the stake with 4 green tomatoes and 2 small yellow flowers. 4: same bush on the stake, 270 px high, with 5 big round red tomatoes #d9402e, each about 75 px wide with a small highlight on the top-left. Plant width up to 230 px.

Readability: in the game one plant is only 30–50 px wide on screen. Use big simple shapes, few large leaves and large fruits instead of fine detail. The fruits of the ripe stage must be big (exaggerated, toy-like), sit at the front and on top of the leaves, and never be hidden by leaves. The ripe stage must differ from stage 3 at a glance by colour: ripe fruits are bright, clean and saturated, never brownish or dull, because they stand on dark brown soil. Leaves of the ripe stage are compact and do not grow wider than described.

Draw ONLY the plants: no soil, no mound, no garden bed, no ground, no shadow, no pots, no grid, no guide lines, no text, no numbers.

Output: PNG, 2048×1536 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

## Лист B: картофель, свёкла, салат
```
Sprite sheet of three farm crops for an isometric farm game: potato, beet, lettuce. 2048×1536 px, 4 columns × 3 rows, every cell is 512×512 px. Each row is one crop, the four columns are its growth stages from left to right: 1 sprout, 2 young plant, 3 almost ripe, 4 ripe. Exactly ONE single plant in every cell, standing alone in the middle of the cell, 12 plants in total — the same layout as the attached wheat-and-carrot sheet, only with three rows.

Use the attached guide image guide_crops_4x3.png: in every cell the plant grows from the short vertical mark in the middle of the red line. The red line is the ground level. Nothing goes below the red line and nothing touches the cell borders. All plants are drawn to one common scale, so small plants stay small.

Camera: classic 2:1 isometric mobile farm game camera seen slightly from above, the same as the attached wheat-and-carrot sheet. No perspective.

Style: exactly like the attached wheat-and-carrot sheet, farmhouse and chicken coop — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, baked light from the top-left, slightly muted warm palette, thin dark outline around the silhouette and the main parts. Same outline thickness on every plant. Not glossy, not plastic, not photorealistic, not pixel art, no neon glow.

ROW 1 — POTATO.
1: sprout with 3 rounded leaves, 60 px high. 2: low leafy bush, 130 px high. 3: full bush 180 px high with 3 small white flowers with yellow centres. 4: compact low yellowing bush, 140 px high, and in front of it 3 big potatoes half sticking out of the ground at the red line, each about 100 px wide, light golden-brown #cf9a56 with a few dark eyes. Plant width up to 260 px.

ROW 2 — BEET.
1: sprout with two narrow leaves on dark-red stems, 60 px high. 2: tuft of 5 green leaves with dark-red veins, 140 px high. 3: tuft 180 px high, a thin crimson top of the root just showing at the ground line. 4: big round crimson-purple beet root #9c2350 sticking half out of the ground, wide and squat like a dome, 170 px wide and 110 px high above the red line (clearly wider than high), with a highlight on the top-left; above it a compact tuft of 5 green leaves with red stems, no more than 130 px high. Plant width up to 220 px.

ROW 3 — LETTUCE.
1: sprout with 3 tiny light-green leaves, 45 px high. 2: small open rosette, 80 px high and 130 px wide. 3: rosette 110 px high and 190 px wide, medium green. 4: big round full head of lettuce, 150 px high and 230 px wide, very light fresh green-yellow heart #c9e36a in the middle, darker wavy ruffled outer leaves #6fae3a. Clearly lighter and fuller than stage 3.

Readability: in the game one plant is only 30–50 px wide on screen. Use big simple shapes, few large leaves and large fruits instead of fine detail. The fruits of the ripe stage must be big (exaggerated, toy-like), sit at the front and on top of the leaves, and never be hidden by leaves. The ripe stage must differ from stage 3 at a glance by colour: ripe fruits are bright, clean and saturated, never brownish or dull, because they stand on dark brown soil. Leaves of the ripe stage are compact and do not grow wider than described. Roots are cut by the red ground line: they sit IN the ground and do not stand on it.

Draw ONLY the plants: no soil, no mound, no garden bed, no ground, no shadow, no pots, no grid, no guide lines, no text, no numbers.

Output: PNG, 2048×1536 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

## Лист C: клубника, огурец, тыква
```
Sprite sheet of three farm crops for an isometric farm game: strawberry, cucumber, pumpkin. 2048×1536 px, 4 columns × 3 rows, every cell is 512×512 px. Each row is one crop, the four columns are its growth stages from left to right: 1 sprout, 2 young plant, 3 almost ripe, 4 ripe. Exactly ONE single plant in every cell, standing alone in the middle of the cell, 12 plants in total — the same layout as the attached wheat-and-carrot sheet, only with three rows.

Use the attached guide image guide_crops_4x3.png: in every cell the plant grows from the short vertical mark in the middle of the red line. The red line is the ground level. Nothing goes below the red line and nothing touches the cell borders. All plants are drawn to one common scale, so small plants stay small.

Camera: classic 2:1 isometric mobile farm game camera seen slightly from above, the same as the attached wheat-and-carrot sheet. No perspective.

Style: exactly like the attached wheat-and-carrot sheet, farmhouse and chicken coop — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, baked light from the top-left, slightly muted warm palette, thin dark outline around the silhouette and the main parts. Same outline thickness on every plant. Not glossy, not plastic, not photorealistic, not pixel art, no neon glow.

ROW 1 — STRAWBERRY.
1: sprout with two small three-part leaves, 50 px high. 2: low bush with 6 three-part toothed leaves, 110 px high. 3: bush 140 px high with 3 white flowers with yellow centres and 2 small pale-green berries. 4: bush 150 px high with 5 big bright red berries #d8342f, each about 75 px long, with green caps and a few light seeds, hanging in front of the leaves close to the ground. Plant width up to 250 px.

ROW 2 — CUCUMBER.
1: sprout with two round leaves, 60 px high. 2: short vine with 4 broad leaves on a small wooden trellis of two crossed sticks, 170 px high. 3: vine 260 px high on the trellis with 4 yellow flowers and 2 tiny cucumbers. 4: the same vine 270 px high with 4 big hanging cucumbers in front of the leaves, each about 130 px long, fresh green #5fa23a with light stripes and pale tips, clearly different from the darker leaves. Plant width up to 230 px.

ROW 3 — PUMPKIN (this plant is bigger, it takes the whole garden bed).
1: sprout with two thick round leaves, 80 px high and 130 px wide. 2: spreading vine with 5 large leaves, 150 px high and 330 px wide. 3: vine 180 px high and 420 px wide with one orange-yellow flower and one green pumpkin about 150 px wide in the middle. 4: one huge ribbed ripe pumpkin in the middle, 330 px wide and 250 px high, warm orange #e8832a with darker grooves, highlight on the top-left and a thick green-brown stem; a few large leaves and a curl of the vine lie on the ground at its sides, total width 430 px.

Readability: in the game one plant is only 30–50 px wide on screen. Use big simple shapes, few large leaves and large fruits instead of fine detail. The fruits of the ripe stage must be big (exaggerated, toy-like), sit at the front and on top of the leaves, and never be hidden by leaves. The ripe stage must differ from stage 3 at a glance by colour: ripe fruits are bright, clean and saturated, never brownish or dull, because they stand on dark brown soil. Leaves of the ripe stage are compact and do not grow wider than described.

Draw ONLY the plants: no soil, no mound, no garden bed, no ground, no shadow, no pots, no grid, no guide lines, no text, no numbers.

Output: PNG, 2048×1536 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

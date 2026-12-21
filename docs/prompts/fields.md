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

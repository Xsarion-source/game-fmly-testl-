# ИКОНКИ ТОВАРОВ, лист 1 — действует (старый промпт ниже не использовать)
Кукуруза, картошка, клубника, свёкла, салат, огурец, тыква уже вырезаны из листов культур (`tools/blockout/cut_goods.py`).
Приложить: `docs/sprites/goods_season.webp` и `docs/sprites/crops_strawberry_cucumber_pumpkin.webp`. Порядок: wheat carrot tomato sunflower / apple cherry egg milk / flour sugar oil tulip / glad dahlia fern rose. Дальше лист 2: сыр, масло, хлеб и остальные продукты.
```
A sheet of SIXTEEN farm goods for a cosy isometric farm game: fresh harvest, simple products and flowers that the farmer sells at the market stall. Canvas 2048×2048 px, 4 columns × 4 rows, sixteen equal cells 512×512 px, exactly ONE item in the middle of every cell.

The attached pictures show the art style: paint the goods as if the same artist painted them for the same farm.

THE GOODS, left to right, top row first:

ROW 1, harvest:
1. WHEAT. A thick bundle of big fat golden wheat ears, fanned out at the top, tied in the middle with a piece of brown rope, short cut stalks at the bottom. Bright sunny gold.
2. CARROT. One whole plump bright orange carrot, freshly pulled out, with its full pointed tip, lying diagonally, with a few short creases and a bushy green top.
3. TOMATO. Three big round ripe red tomatoes in a little pile, two behind and one in front, each with a green star-shaped leaf on top.
4. SUNFLOWER. One big open sunflower head facing the viewer, golden-yellow petals, dark-brown centre, two green leaves peeking out below, no long stem.

ROW 2, fruit and animals:
5. APPLE. Two big shiny red apples side by side, one a little in front of the other, with short brown stems and one green leaf.
6. CHERRY. Three big dark-red cherries on long green stems joined at the top, with one green leaf.
7. EGGS. Three large smooth hen eggs in a little pile, two cream and one light brown.
8. MILK. A round-bellied glass milk bottle full of white milk, with a light blue cap and a light blue ribbon around the neck.

ROW 3, products from the mill, and the first flower:
9. FLOUR. A small plump sack of light beige cloth, open at the top and full of soft white flour in a heap, with one small golden wheat ear painted on the front of the sack.
10. SUGAR. A small plump sack of light blue cloth, open at the top and full of white sugar cubes, big cubes that are easy to see.
11. SUNFLOWER OIL. A clear glass bottle with a cork, full of bright golden-yellow oil, with one small sunflower tied to its neck.
12. TULIPS. A bunch of three tulips: pink, yellow and red, with a few green leaves and short stems.

ROW 4, flowers:
13. GLADIOLUS. One thick flower spike with big open pink blossoms with light yellow throats, closed buds at the top, one long green leaf.
14. DAHLIA. One big round full flower with many petals, coral in the centre and light peach at the edges, two green leaves below.
15. FERN. A small lush bunch of five arching fern leaves with large simple leaflets, fresh green with light tips.
16. ROSE. One big open red rose with clear large petals, a short stem and two green leaves.

HOW THEY LOOK
- All the goods are seen from the front and slightly from above, like goods on a counter.
- They are equally big and equally heavy: the longer side of every item is about 420 px, nothing touches the border of the cell.
- Fresh, plump, rounded, slightly exaggerated toy-like shapes.
- Hand-painted brush strokes, soft light from the top-left, soft shading at the lower right, rich warm clean colours. Dark-brown outline #4a2a14 around the silhouette, about 9 px thick and the same on all sixteen, thinner lines inside. Not photorealistic, not plastic, not flat vector, not pixel art.

READABILITY: in the game every item is only 25–40 px in size and must be recognised at once. Each one is a single simple shape with a few large details and a strong contrast of light and dark. No hair-thin lines, no tiny decoration.

Draw ONLY the goods: no background plate, no circles, no frames, no table, no shadow under the object, no letters, no numbers, no grid lines.

Output: PNG, 2048×2048 px, fully transparent background (if impossible, one flat plain light grey #d0d0d0 everywhere).
```

---
# Иконки культур и цветов (лист 4×4)
Прикладывать: `guide_icons_4x4.png`, `icons_crops_now.png` (что в какой ячейке), `crops_wheat_carrot.webp`, `crops_sunflower_corn_tomato.webp`, дом. Порядок по строкам: wheat carrot corn potato / tomato strawberry beet lettuce / cucumber pumpkin sunflower tulip / glad dahlia fern rose.
```
Icon set for a farm game: 16 separate inventory icons of harvested crops and flowers. 2048×2048 px, 4 columns × 4 rows, every cell is 512×512 px, exactly ONE icon in the middle of every cell.

Use the attached guide image guide_icons_4x4.png: every icon sits inside the red rounded square of its cell and fills it well: the longer side of every icon is about 400 px. Nothing goes outside the red square, icons never touch each other. All icons must look equally big and equally heavy next to each other.

The attached icons_crops_now.png shows the CURRENT simple icons: it tells you what is in each cell, in the same order. Keep the same objects and the same order, but redraw them completely in the new rich style, do not copy the flat look or the thick outline.

Style: exactly like the attached crop sheets and the farmhouse — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, rounded, plump, slightly exaggerated toy-like shapes, baked light from the top-left, soft shading on the lower right, rich clean saturated colours. Dark-brown outline #4a2a14 around the silhouette, about 9 px thick and the same on all 16 icons, thinner lines inside. Not glossy, not plastic, not photorealistic, not flat vector, not pixel art, no neon glow.

These are picked, clean products lying in an inventory slot, seen from the front — NOT plants growing in the ground.

ROW 1:
1. WHEAT — a small bundle of 5 big fat golden ears, fanned out, bright sunny gold #ffcf3f, short stems at the bottom. No ribbon.
2. CARROT — one whole plump orange carrot #f08a24 with its pointed tip, tilted slightly to the right, 3 or 4 short creases, short bushy green top.
3. CORN — one big cob with plump bright yellow kernels #fbc935, open green husk leaves on both sides.
4. POTATO — two plump potatoes, one in front of the other, warm light golden-brown #d9a662 with a few eyes.
ROW 2:
5. TOMATO — one big round red tomato #e0402c with a green star-shaped calyx.
6. STRAWBERRY — one big heart-shaped bright red strawberry #e0332e with light yellow seeds and a green leafy cap.
7. BEET — one round crimson-purple beet #a3245a with a short thin root tail and a compact top of 3 green leaves with crimson stems.
8. LETTUCE — one round full head of lettuce, light fresh green-yellow heart #cfe86f, ruffled brighter green outer leaves #74b63c.
ROW 3:
9. CUCUMBER — one plump cucumber lying diagonally, fresh green #5fa23a with lighter stripes and a few small bumps.
10. PUMPKIN — one wide round ribbed orange pumpkin #ee8a2c with a thick curved green-brown stem.
11. SUNFLOWER — one big open flower head facing the viewer, golden-yellow petals #ffc62e, dark-brown centre #5a3420, no long stem, two small green leaves peeking out at the bottom.
12. TULIP — a bunch of 3 tulips: one pink, one yellow, one red, with a few green leaves, short stems.
ROW 4:
13. GLADIOLUS — one thick flower spike with big open pink blossoms #f07aa8 with light yellow throats, buds at the top, one long green leaf.
14. DAHLIA — one big round full dahlia flower, many petals from coral #f0705a in the centre to light peach #ffc79a at the edge, two green leaves at the bottom.
15. FERN — a small lush bunch of 5 arching fern leaves with large simple leaflets, fresh green #5aa83f with light tips.
16. ROSE — one big open red rose #d62a3c with clear large petals, a short stem and two green leaves.

Readability: in the game every icon is shown only 20–40 px in size. The silhouette must be recognisable at 24 px: one big simple shape, few large details, strong light-dark contrast, no hair-thin lines, no tiny decoration. Icons must also read well both on a light cream panel and on green grass.

Draw ONLY the objects: no background plate, no circle, no frame, no ground, no shadow under the object, no guide lines, no text, no numbers.

Output: PNG, 2048×2048 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

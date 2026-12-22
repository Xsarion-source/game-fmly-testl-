# Лист 1. Предметы у дома: ящик, будка, колодец / клумба у дома, качели, клумба с гирляндой (3×2)
Прикладывать: `guide_props_3x2.png`, `props_yard_now.png` (как выглядят сейчас), дом (`house_final2.png`), курятник (`coop_final2.png`).
Каждый предмет — одна клетка карты (ромб 128×64 px мира = 500×250 px листа, центр (341, 500) ячейки 682). Тень добавляет код. Собака — отдельно, вместе с животными.
```
Sprite sheet of 6 farmyard props for an isometric farm game. 2046×1364 px, 3 columns × 2 rows, every cell is 682×682 px, exactly ONE prop in every cell.

Use the attached guide image guide_props_3x2.png. The red rhombus in every cell is the footprint of the prop on the ground: a 2:1 isometric tile, 500 px wide and 250 px high. Every prop stands inside this rhombus, centred on it; its base follows the directions of the rhombus sides. Nothing on the ground goes outside the rhombus and nothing touches the cell borders. The blue bar on the right is the height of the farmer (250 px): use it for the size of every prop.

The attached props_yard_now.png shows how these props look in the game NOW, in the same order. Keep the idea, the parts and the orientation of every prop, but redraw them completely in the new rich style. Ignore the grass, rain, speech bubbles, people, dog, trees and buildings around them.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as the attached farmhouse and chicken coop: we see the top, the lower-left side and the lower-right side of every object. No perspective, vertical lines stay vertical.

Style: exactly like the attached farmhouse and chicken coop, as if they were drawn by the same artist for the same farm — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, rounded slightly chunky proportions, visible wood grain, stones and shingles, baked light from the top-left, the right side darker, slightly muted warm palette. Delicate dark-brown outline, the same thickness on all props. Same materials as the farmhouse: warm red shingles, cream painted planks, brown timber, grey rounded field stones. Not glossy, not plastic, not photorealistic, not pixel art.

ROW 1:
1. MAILBOX — a big rounded blue mailbox #4f7fc4 with a small door facing lower-right and a brass knob, a raised red flag on a thin metal arm at its left side — the flag sticks out up and to the left and does not overlap the box; the mailbox stands on one thick wooden post with a small diagonal brace. A little tuft of grass and three small flowers at the foot of the post. Total height 230 px, box about 170 px long.
2. DOG KENNEL — a small cosy kennel in the style of the chicken coop: cream plank walls, gable roof with warm red shingles, the ridge runs from the upper left to the lower right, the gable wall with a round-topped dark entrance faces the lower-right side. A small wooden bone sign above the entrance, a red food bowl at the left wall. No dog. Base about 330×165 px, total height 270 px.
3. WELL — a round well of big rounded grey stones with a stone rim, blue water visible inside, two brown timber posts, a small gable roof with warm red shingles, a wooden roller with rope and handle, a wooden bucket hanging on the rope. A little ivy on the stones. Well ring about 260 px wide, total height 360 px.
ROW 2:
4. ROUND FLOWER BED — a low round bed (an ellipse about 400×200 px) with a border of rounded grey field stones, dark brown soil and a lush, dense mound of big simple flowers: pink tulips at the back, yellow daisies with orange centres, big pink and white blossoms at the front, green leaves between them. About 10 flowers, no empty soil in the middle. Total height 190 px.
5. SWING — a sturdy wooden garden swing: two A-shaped timber frames joined by a thick beam running from the upper left to the lower right, a wide wooden bench seat with a low back hanging on ropes, a red-and-cream checked cushion on the seat. Width of the whole swing 440 px, total height 330 px.
6. FLOWER BED WITH BUNTING — a low rectangular isometric bed (about 420×210 px) with a border of rounded grey field stones, filled with dense small flowers in white, violet and yellow with green leaves; at the left corner a brown timber post with a small wooden birdhouse with a red roof on top, at the right corner a shorter timber post, and a string of 6 small triangular flags (yellow, blue, green, red) hanging between the two posts in front of the flowers. Birdhouse top at 330 px, right post 190 px high.

Readability: in the game every prop is only 60–110 px wide on screen. Clear simple silhouettes, large parts, no hair-thin details, no tiny clutter.

Draw ONLY the props: no ground tile, no grass area, no path, no cast shadow on the ground, no people, no animals, no guide lines, no rhombus, no blue bar, no text, no numbers.

Output: PNG, 2046×1364 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

# Лист 2. Бак удобрений, 5 уровней (`S.up.fert`)
Прикладывать: `guide_props_3x2.png`, `fert_stages_now.png`, дом, курятник.
```
Sprite sheet of ONE farm object in 5 upgrade stages for an isometric farm game: a FERTILIZER BARREL. 2046×1364 px, 3 columns × 2 rows, every cell is 682×682 px. Stages 1, 2, 3 are in the top row, stages 4 and 5 in the bottom row, the last cell (bottom right) stays completely EMPTY.

Use the attached guide image guide_props_3x2.png. The red rhombus in every cell is the footprint on the ground: a 2:1 isometric tile, 500 px wide and 250 px high. Everything stands inside this rhombus. The barrel stands on the same point, the centre of the rhombus, in all 5 stages, so that the picture does not jump when the object is upgraded. The blue bar on the right is the height of the farmer (250 px).

The attached fert_stages_now.png shows how the 5 stages look in the game NOW, in the same order. Keep the same logic, parts and positions, but redraw them completely in the new rich style.

It is the SAME barrel that grows and gets richer: every next stage keeps everything from the previous one and adds something new. Same angle, same light, same outline in all stages.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as the attached farmhouse and chicken coop: we see the top of the barrel and its front. No perspective, vertical lines stay vertical.

Style: exactly like the attached farmhouse and chicken coop, as if they were drawn by the same artist for the same farm — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, rounded slightly chunky proportions, visible wood grain, baked light from the top-left, the right side darker, slightly muted warm palette. Delicate dark-brown outline, the same thickness in all stages. Not glossy, not plastic, not photorealistic, not pixel art.

STAGE 1 — a small simple barrel of light brown planks with two dark iron hoops, open at the top, filled with fresh green liquid fertilizer #7ccf4f with a soft highlight. Nothing else around. Barrel 130 px wide, 170 px high.
STAGE 2 — the barrel is bigger: 160 px wide, 195 px high. A wooden stirring paddle sticks out of the top, leaning to the right. A round cream sign with a green sprout on the front of the barrel. One small cream sack with a green leaf mark stands behind it on the right.
STAGE 3 — the barrel is 180 px wide, 215 px high, with three iron hoops, and stands on a low wooden pallet. A brass tap on the right side of the barrel and a metal bucket with green liquid under it. A second sack stands on the left.
STAGE 4 — the barrel is 200 px wide, 235 px high. A third, bigger sack stands in front on the left, one of the sacks is open and shows dark green granules, a small metal scoop lies on it.
STAGE 5, the final and richest one — the same barrel 200 px wide, 235 px high, painted fresh green #5fae45 with three shiny golden hoops #e2ab2e and a bigger cream sign with the green sprout in a golden rim. Everything from stage 4 stays, and in front of the pallet there is a small wooden seedling box with dark soil and lush green sprouts. It must look clearly festive and more expensive than stage 4.

The whole group in stages 3–5 is not wider than 440 px. The paddle may rise up to 80 px above the barrel.

Readability: in the game the object is only 40–90 px wide on screen. Clear simple silhouettes, large parts, no hair-thin details, no tiny clutter. Every stage must differ from the previous one at a glance.

Draw ONLY the object: no ground tile, no grass, no soil on the ground, no cast shadow on the ground, no people, no guide lines, no rhombus, no blue bar, no text, no numbers, no arrows.

Output: PNG, 2046×1364 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

# Клумба у курятника (отдельно; скворечник и флажки — другие украшения, на ней их нет)
Прикладывать: `guide_flowerbed.png`, `flowerbed_now.png`, дом, курятник, лист `props_yard`.
```
One prop for an isometric farm game: a RECTANGULAR FLOWER BED with a stone border. Canvas 1364×1364 px, one single object.

Use the attached guide_flowerbed.png. The red parallelogram is the exact footprint of the bed on the ground. Corners: top (807, 713), right (1056, 838), bottom (557, 1087), left (308, 962). The outer edge of the stone border at ground level follows these lines exactly. The LONG side runs from the bottom corner UP TO THE RIGHT, the SHORT side runs from the bottom corner up to the left. Do not mirror it and do not turn it. The blue bar is the height of the farmer (500 px).

The attached flowerbed_now.png shows how this bed looks in the game NOW: keep its shape, position and direction, but redraw it completely in the new rich style.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as the attached farmhouse and chicken coop: we see the top of the bed, its short lower-left side and its long lower-right side. No perspective.

What to draw:
- a low border of chunky rounded grey field stones, one row, about 60 px high, the same stones as in the attached round flower bed (props_yard sheet, bottom left);
- dark brown soil inside, almost completely hidden by plants;
- dense lush flowers in 4 clear groups along the long side, from the far right end to the near left end: pink tulips, white daisies with yellow centres, violet flowers, yellow-orange tulips. Big simple blossoms 55–75 px, fresh green leaves between them, a few leaves hang over the stones;
- the plants are 90–150 px high, higher at the back edge and lower at the front edge, so that all groups are visible.
Nothing else: no posts, no birdhouse, no flags, no garland, no fence, no sign.

Style: exactly like the attached farmhouse, chicken coop and round flower bed, as if drawn by the same artist for the same farm — "WC3-cozy / hand-painted Hay Day": hand-painted brush strokes, rounded slightly chunky proportions, baked light from the top-left, so the lower-right side is darker, slightly muted warm palette. Delicate dark-brown outline of the same thickness. Not glossy, not plastic, not photorealistic, not pixel art.

Readability: in the game the bed is only about 100 px wide on screen. Large clear blossoms, no tiny clutter, no hair-thin stems.

Draw ONLY the flower bed: no ground tile, no grass around it, no cast shadow on the ground, no guide lines, no red parallelogram, no blue bar, no text.

Output: PNG, 1364×1364 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

# Почтовый ящик с отдельным флажком (заказа нет — флажок опущен, есть — поднят)
Прикладывать: `mailbox_style.png`, `mailbox_now.png`, дом, курятник.
```
Sprite sheet for an isometric farm game: a MAILBOX with a separate movable flag. 2046×682 px, 3 cells in one row, every cell is 682×682 px.

The attached mailbox_style.png is the mailbox we already have. We like it: keep the same design, colours, proportions, angle and hand-painted style. The only problem is that its red flag is painted onto the box. In the game the flag must go up and down, so now we need the mailbox WITHOUT the flag, and the flag as separate parts.

The attached mailbox_now.png shows the two states in the game: left — no mail, the flag is down; right — there is mail, the flag is up. Use it only to understand the logic, not the style.

CELL 1 (left) — THE MAILBOX WITHOUT ANY FLAG. The same blue mailbox #4f7fc4 with a rounded top, the small door with a brass knob facing lower-right, the same thick wooden post with a small diagonal brace, a little tuft of grass and small white and yellow flowers at the foot of the post. The long side wall facing lower-left is completely clean and fully painted: smooth blue metal, a few small rivets along the lower edge. On this wall, near the door end, at the middle of its height, there is only one small round dark-red metal bolt: the axle on which the flag will turn. No flag, no flag arm, no red strip anywhere. The mailbox is centred in the cell, 460 px high in total, the foot of the post at the bottom at y = 590.

CELL 2 (middle) — ONLY THE FLAG, RAISED. Nothing else in the cell: no box, no post. A red metal arm standing exactly vertically, a round hub with a bolt at its lower end, a rectangular red flag plate at its upper end, pointing to the left. Same shape and same red #d23c34 as in mailbox_style.png. Total height 200 px, exactly the same scale as the mailbox in cell 1.

CELL 3 (right) — ONLY THE SAME FLAG, LOWERED. Nothing else in the cell. The same arm, hub and flag plate, but turned down so that it lies flat along the long side wall of the box: the arm goes from the hub UP TO THE LEFT at the isometric angle (2 px left for every 1 px up, parallel to the lower edge of the long wall), the flag plate at the far left end, below the arm, lying in the plane of the wall. Same thickness, same colour, same size of the hub as in cell 2. Total length 190 px.

The parts will be placed on top of the mailbox by code: the hub goes exactly onto the bolt. So the scale, the light, the outline thickness and the viewing angle must be identical in all three cells.

Camera: classic 2:1 isometric mobile farm game camera, exactly the same as in mailbox_style.png and as the attached farmhouse and chicken coop. No perspective, vertical lines stay vertical.

Style: exactly like mailbox_style.png, the farmhouse and the chicken coop: "WC3-cozy / hand-painted Hay Day", hand-painted brush strokes, rounded slightly chunky proportions, baked light from the top-left, the right side darker, slightly muted warm palette, delicate dark outline. Not glossy, not plastic, not photorealistic, not pixel art. The mailbox is small in the game, so the flag must be thick and clearly visible.

Draw ONLY these three things: no ground tile, no cast shadow on the ground, no cell borders, no guide lines, no arrows, no text, no numbers.

Output: PNG, 2046×682 px, fully transparent background (if impossible — flat plain light grey #d0d0d0).
```

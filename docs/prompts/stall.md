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

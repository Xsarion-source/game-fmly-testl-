# Промпты: пол загона и секция забора (карта ×2, 20.12)

Загон кур в карте ×2 (`user_x2.json`): курятник `r [4,7,6,8]` (2×1 клетки карты), загон под ним `r [4,8,7,10]` (3×2 клетки карты, итоговый уровень), на 1 клетку шире курятника вправо. Схема — `docs/sprite-guides/pen_scheme_x2.png`.
Забор: **задний** (рисуется до кур) — 1 клетка правее курятника по верхнему краю + левый край (2); **передний** (после кур) — нижний край (3) + правый (2). Всего 8 клеток карты по периметру.
Уровни загона (меньше итогового) вырезаются из одного пола по клеткам; границы уровней — при переносе в код.
Пол и забор — модули: пол одной картинкой, секция забора — одна (вторая ось — зеркалом). Куры, кормушка, скамейки — кодом.

Холст везде 2048×2048, прозрачный фон; объект заполняет холст (3% поля), важны только пропорции.

## 1. Пол загона (приложить `docs/sprite-guides/guide_pen_floor_3x2.png` и образец стиля — `docs/sprites/coop_final.png`)
```
Create a game ground sprite for an isometric farm game: the floor of a chicken pen.

Object: a flat patch of packed sandy earth covered with scattered straw, a few small pebbles, tiny feathers, faint chicken footprints and slightly darker worn patches. Warm beige and golden-brown palette. It is ONLY the ground: perfectly flat, nothing standing on it.
Shape: a diamond (isometric rhombus) whose LONG edge is 3 units and SHORT edge is 2 units (ratio 3:2), exactly as in the attached guide image. Fill the WHOLE red diamond completely, to its edges and corners, with straight clean edges, then remove the guide, the grid and the red line completely.
IMPORTANT: I will cut this floor into smaller parts. So spread the details EVENLY over the whole surface; no single big feature in the middle (no big puddle, no central pattern, no border or frame, no darker rim at the edges).
Camera: strict 2:1 dimetric isometric, orthographic, no perspective. Light from the upper-left. The ground is flat, no height.
Style: warm hand-painted cartoon, rich material detail, soft coloured outlines only on small objects (straw, pebbles), no black. Readable when shown at one third of this size: bold straw strokes, no tiny noisy speckle.
Canvas: exactly 2048 x 2048 px, transparent outside the diamond (RGBA). The diamond fills the canvas width with a 3 percent margin.
Output: ONLY the ground diamond. No fence, no coop, no chickens, no feeders, no benches, no grass outside the diamond, no cast shadow, no text, no watermark.
Same style as the reference image [attach the approved coop].
```

## 2. Секция забора (приложить `docs/sprite-guides/guide_fence_section.png` и образец стиля)
Забор стоит на жирной красной линии шаблона: нижняя левая грань ромба, от левого угла к нижнему; он идёт вниз-вправо.
```
Create a game sprite: ONE straight fence section for a chicken pen in an isometric farm game.

Object: a rustic low wooden picket fence section, exactly as long as the red line of the attached guide, with ONE full post at its LEFT end only (no post at the right end, the rails run all the way to the right edge so that several sections placed one after another join seamlessly), two horizontal rails and a row of slightly uneven pickets. Weathered warm wood, a few darker boards, nail details, a little ivy or grass at the very base. The fence must be BOLD and CHUNKY, not fine: EXACTLY 7 wide pickets between the post and the right end (not more), each picket about as wide as a plank of the coop wall. Fence height (the vertical size of a picket on screen) about 0.45 of the section's horizontal length on screen, so the fence is clearly taller and sturdier than a delicate garden fence.
Placement: the fence stands exactly on the thick red line of the guide (the lower-left edge of the diamond, from the LEFT corner to the BOTTOM corner), thin, about 0.1 of its length deep, and rises upward. Place it exactly on that line, then remove the guide completely.
Camera: strict 2:1 dimetric isometric, orthographic, no perspective. The fence runs DOWN-RIGHT and its front faces DOWN-LEFT. Light from the upper-left.
Style: warm hand-painted cartoon, rich wood detail, soft coloured outlines (a darker shade of each colour, no black), golden daylight, soft violet-blue shading. Readable at one third of this size: bold pickets, no tiny noisy details.
Canvas: exactly 2048 x 2048 px, transparent (RGBA). The fence fills the canvas width with a 3 percent margin.
Output: ONLY the fence section. No ground, no grass patch, no cast shadow, no chickens, no text, no watermark.
Same style as the reference image [attach the approved coop].
```
Дальше по желанию (тот же промпт, меняется блок Object): калитка (секция с воротцами), угловой столб.

## 3. Угловой столб (приложить `guide_fence_section.png`, готовый забор `docs/sprites/fence2_final.png` и курятник)
```
Create a game sprite: ONE corner post for a chicken pen fence in an isometric farm game. It is the SAME post as the post at the LEFT end of the attached fence section image, but standing alone and slightly sturdier.

Object: a single thick square wooden post with a flat chamfered top cap, weathered warm wood, a few darker boards, two nail heads on each visible face, a stub of a rail on its right side and a stub of a rail on its left-front side (each stub short, as if two fence sections are attached to it), a little ivy or grass at the very base. BOLD and CHUNKY, same thickness and same height as the post of the attached fence section (the post is about 0.6 of the fence section's horizontal length tall on screen). Nothing else.
Placement: draw the post in EXACTLY the same position and the same size on the canvas as the post at the left end of the attached fence section (same pixel position, same scale), then remove the fence section and the guide completely.
Camera: strict 2:1 dimetric isometric, orthographic, no perspective. Light from the upper-left, the same as the attached fence.
Style: warm hand-painted cartoon, rich wood detail, soft coloured outlines (a darker shade of each colour, no black), golden daylight, soft violet-blue shading. Readable at one third of this size.
Canvas: exactly 2048 x 2048 px, transparent (RGBA).
Output: ONLY the post. No ground, no grass patch, no cast shadow, no chickens, no text, no watermark.
Same style as the attached approved fence and coop.
```

## 4. Калитка (приложить `guide_fence_section.png`, готовый забор `docs/sprites/fence2_final.png` и курятник)
```
Create a game sprite: ONE gate section for a chicken pen fence in an isometric farm game. It must be exactly the same size, position and construction as the attached fence section, except that the middle is a gate.

Object: the same rustic picket fence section as the attached one: ONE full post at its LEFT end only (no post at the right end, the two rails run all the way to the right edge so it joins neighbouring sections seamlessly), the same two horizontal rails, the same chunky weathered pickets with the same nails and ivy. In the middle of the section, instead of 3 pickets, there is a CLOSED wooden gate leaf, as tall as the pickets: a frame of thick boards with a diagonal brace, vertical planks inside, two dark iron hinges on the left side and a simple iron latch with a ring handle on the right side. Total picket-like parts: 2 pickets on the left of the gate, the gate leaf (3 picket-widths wide), 2 pickets on the right. Gate and fence have the same height.
Placement: the section stands exactly on the same line, at the same position and scale as the attached fence section (same pixel position of the post and of the right end), then remove the guide completely.
Camera: strict 2:1 dimetric isometric, orthographic, no perspective. The fence runs DOWN-RIGHT and its front faces DOWN-LEFT. Light from the upper-left.
Style: warm hand-painted cartoon, rich wood detail, soft coloured outlines (a darker shade of each colour, no black), golden daylight, soft violet-blue shading. Readable at one third of this size: bold shapes, no tiny noisy details.
Canvas: exactly 2048 x 2048 px, transparent (RGBA). The section fills the canvas width with a 3 percent margin, as in the attached fence.
Output: ONLY the gate section. No ground, no grass patch, no cast shadow, no chickens, no text, no watermark.
Same style as the attached approved fence and coop.
```

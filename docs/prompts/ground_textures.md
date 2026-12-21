# Земля картинкой: трава, дорожка, кустики (по референсам WC3 / Hay Day / Township + эталон дом и курятник)

К каждой генерации прикладывать: дом (`docs/sprites/house_final2.png`), курятник (`docs/sprites/coop_final2.png`), пол загона (`docs/sprites/pen_floor_final.png`) + скрин WC3.

Что взято из референсов (замеры цвета по картинкам):
- WC3: земля — главный носитель фактуры: тёплая охра (~#8c602f), крупные мазки, трещины, рваные живописные края травяных пятен поверх земли. Трава тёмная (~#265b15) — для нас слишком тёмная.
- Hay Day: трава лайм (~#76b71d), очень ровная, низкий контраст, мелкие светлые «галочки» травинок — фон спокойный, здания читаются.
- Township: трава ~#48952d, светлые травинки + редкие мелкие цветочки-точки; дорога песочная с мягкой кромкой и кустиками вдоль края.
- Эталон (дом/курятник/пол загона): тонкий тёмно-коричневый контур, приглушённая тёплая палитра, пол загона — песок ~#ccA975 с соломинками и камешками в контуре.
Итог: трава — между Township и Hay Day, чуть приглушённая под наш контур (~#60a030); земля — тёплая охра между WC3 и полом загона (~#b07c46); фактура мазком как в WC3; контраст земли НИЖЕ, чем у зданий (фон не спорит с постройками); контура на земле нет, только у камешков — тонкий, как в поле загона.

## 1. Трава
```
Seamless tileable ground texture, 1024×1024 px, square. The four edges must tile perfectly — no visible seams or repeating landmarks when the tile is repeated many times across a big map.

Camera: classic 2:1 isometric mobile farm game camera (same as the attached farmhouse and chicken coop). The ground is flat; grass blades and tufts lean slightly "up" the screen as seen from this high 3/4 view. No horizon, no perspective fade, no vignette, no light gradient across the tile.

Style: "WC3-cozy / hand-painted Hay Day". Hand-painted, visible painterly brush strokes with baked light and shade like Warcraft 3 terrain, but calmer and friendlier like Hay Day. Match the attached farmhouse, chicken coop and pen floor exactly: same warm sunlight from the top-left, same slightly muted warm palette, same level of painterly detail. Not glossy, not plastic, not photorealistic, not pixel art, not vector-flat, no outlines on grass.

Colour: base medium summer green around #60a030; large soft painted patches from slightly yellow-green (#7fb83e) to slightly deeper green (#4e8a2a), so the field is alive but low-contrast. The grass must stay calmer and less contrasted than the buildings so they stand out against it.

Detail: fine short grass blades painted as small light "V"/chevron strokes (like Hay Day) spread evenly; occasional small denser tufts with a darker base and sunlit tips; a few tiny clover clusters; very rare tiny white and pale-yellow wildflower dots (max 6 on the whole tile). Everything evenly distributed — no big standout feature that would reveal tiling. No dirt spots, no stones, no paths, no objects, no object shadows, no text.

Scale: the tile covers a ground area about 1.3× the width of the farmhouse footprint; a grass tuft is about the size of a chicken's foot.

Output: opaque PNG, full-bleed grass only.
```

## 2. Земля дорожки
```
Seamless tileable ground texture, 1024×1024 px, square. The four edges must tile perfectly — no visible seams or repeating landmarks when repeated along long winding paths.

Camera: classic 2:1 isometric mobile farm game camera (same as the attached farmhouse and chicken coop). Flat ground, no horizon, no perspective fade, no vignette, no light gradient across the tile.

Style: "WC3-cozy / hand-painted Hay Day". Hand-painted terrain with visible painterly brush strokes and baked light/shade like the dirt in the attached Warcraft 3 screenshot, but lighter and warmer. Must sit in the same family as the attached chicken-pen floor (sandy ground with thin dark-brown outlined pebbles) and the farmhouse: warm sunlight from the top-left, slightly muted warm palette. Not glossy, not photorealistic, not pixel art.

Colour: warm packed earth around #b07c46, painted patches from lighter trodden sand (#c9a06a) to slightly darker damp earth (#946437). Lower contrast than the buildings.

Detail: soft shallow painted cracks and ruts like WC3 dirt but subtle; faint foot- and cart-trodden streaks running diagonally along the isometric axis; small scattered pebbles drawn like on the pen floor — light grey-beige with a thin dark-brown outline, highlight top-left, tiny soft shadow bottom-right; fine sand grains. Evenly distributed — no big standout stone, crack or mark that would reveal tiling. No grass, no straw, no edges, no objects, no text.

Scale: the tile covers a ground area about 1.3× the width of the farmhouse footprint; pebbles are small — about a chicken's head or smaller.

Output: opaque PNG, full-bleed dirt only.
```

## 3. Кустики и травяная кромка (лист спрайтов)
```
Sprite sheet on a fully transparent background (if transparency is impossible — flat plain light grey #d0d0d0 background, no shadows on it), 2048×1024 px, 4 columns × 2 rows, each sprite centred in its cell with generous empty space around it.

Camera: classic 2:1 isometric mobile farm game camera, same as the attached farmhouse and chicken coop.

Style: "WC3-cozy / hand-painted Hay Day", exactly matching the attached farmhouse, chicken coop and the grass texture: hand-painted strokes with baked light from the top-left, slightly muted warm greens (#4e8a2a–#8fc24a), thin dark green-brown outline only on the outer silhouette, drawn after the shading. Not glossy, not photorealistic.

Row 1 — grass tufts that sit on grass or at the edge of a dirt path: (1) small tuft of 5 blades, (2) medium tuft of 8–10 blades, (3) wide low tuft with 2 tiny white flowers, (4) tall tuft with a few seed heads. Each tuft has a small soft contact shadow under it toward the bottom-right, inside its cell.
Row 2 — ragged grass-edge pieces that overlap the dirt path border like in Warcraft 3 terrain: (5) short straight edge strip along the isometric X axis (going down-right), (6) the same along the Y axis (going down-left), (7) outer corner, (8) small round grass clump. Painted grass with an irregular, slightly overhanging lower edge and a soft shadow onto the dirt.

Scale: a medium tuft is about the size of a chicken; edge strips are about half a farmhouse side long.

Output: PNG with transparency, nothing else on the sheet, no text, no labels, no grid lines.
```

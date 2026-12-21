# Промпт: новый дизайн дома фермера (21.12)

Свободный редизайн, финальная стадия (двухэтажный дом). После одобрения дизайна — промпты стадий 0 и 1 с одобренной картинкой как образцом. Приложить `docs/sprite-guides/guide_house_new.png` и (по желанию, как образец стиля, не формы) `docs/sprites/coop_final2.png`. Основание — 3×3 клетки карты, ромб шириной 1500 px (клетка = 500 px).

```
Create a brand-new design for the FARMER'S HOUSE of a cosy isometric farm game. This is the main home building of the farm: the biggest, friendliest, most charming building the player sees. It is a two-storey country house with a porch or balcony. Design it freely and make it special and memorable (a storybook farmhouse), but obey every rule below.

I attach one image: guide_house_new.png - the exact placement guide. The RED diamond is the ground footprint of the walls (3 x 3 grid cells). ORANGE edge = FRONT wall. BLUE edge = SIDE wall. The narrow PURPLE strip shows how far the short cast shadow may reach. The dashed TEAL line at the top is the highest point the building (chimney or roof top) may reach. Remove all guides completely in the final image.

Canvas: exactly 2048 x 2048 px, square. The footprint diamond must match the guide EXACTLY (left corner x=250 y=1460, bottom corner x=1000 y=1835, right corner x=1750 y=1460, top corner x=1000 y=1085; diamond width 1500 px). The walls must stand exactly on this diamond. Only a porch, steps or a balcony may stick out of the FRONT wall, by at most 12 percent of the footprint width. Do not rescale or move the building to fill the canvas. Nothing may be cut off at the canvas edges, including the shadow.

Geometry (strict 2:1 dimetric isometric, orthographic, no perspective, light from the upper-left):
- The footprint is a square, so on screen a diamond.
- The FRONT wall is the lower-left face (orange edge), faces DOWN-LEFT. It carries the main door (with porch, steps and, above it, a balcony or similar feature) and the main windows.
- The SIDE wall is the lower-right face (blue edge), faces DOWN-RIGHT. It carries windows on both storeys and the gable.
- The roof ridge runs ALONG the front wall (parallel to the orange edge). Gable roof (a charming variation such as a small dormer or a roof overhang is welcome, but NO tower, NO turret).
- Proportions: wall height about 0.40 of the footprint width, ridge about 0.60 of the footprint width above the ground, chimney a little higher. A wide, solid, cosy house, NOT a tall tower. A person standing at the door would be about 0.07 of the footprint width wide and the door about 0.19 of it high.
- A brick chimney with an EMPTY top (no smoke, the game draws smoke). Windows with plain daylight-blue glass (the game paints the night glow itself).

Art style (this is the game's fixed art direction): WC3-cozy / hand-painted Hay Day. Chunky stylized shapes with slightly exaggerated, friendly proportions (thick posts, fat shingles, big shutters), like a Warcraft III style hand-painted game asset made warm and cosy instead of grim. Visible soft brush strokes and painted texture on wood, shingles and stone. Saturated but warm colours: terracotta-red roof, honey-yellow wood, creamy white trim, grey fieldstone plinth, a few touches of red, teal or blue. Soft coloured outlines (a darker shade of each colour, never black). Golden daylight, soft violet-blue shadows INSIDE the shapes. Rich but readable material detail.

Readability: the game shows this house small on a phone screen (about one third of this image). Strong clear silhouette, big readable shapes, a limited number of bold details. No tiny noisy details.

Shadow: the light comes from the upper-left, so the house casts a SMALL, NEAT, SHORT shadow on the ground toward the LOWER-RIGHT (the narrow purple strip of the guide). It is a thin soft shadow hugging the two right-hand walls, sticking out by only about 8 percent of the footprint width and never more than 10 percent. Do NOT make a long shadow and do NOT darken the ground around the house. Semi-transparent violet-grey, darkest next to the walls, fading out smoothly. This is the ONLY thing allowed outside the building silhouette.

Output: ONLY the house and its short shadow. Transparent background if you can; if you cannot, use ONE plain flat uniform light-grey background with no texture and no gradient. No ground, no grass patch, no path, no fence, no trees, no people, no signboard, no smoke, no text, no watermark. The lowest corner of the walls is the lowest point of the building.
```

# Постоянные блоки. Вставляются в КАЖДЫЙ промпт целиком — собирает `tools/prompt.py`, руками не переписывать.
Удачная формулировка нашлась — меняем здесь, и она попадает во все следующие промпты.

## refs
A Hay Day screenshot: our target for COLOUR and mood. Clean, fresh, bright, every colour clear and separate on green grass.
A Warcraft 3 screenshot: our target for VOLUME and character: strong light and shade, bold solid shapes, a clear silhouette. Take only the way of painting; our world is a present-day farm.
style_buildings.png - finished buildings of our farm. Match exactly this camera angle, this outline, these brush strokes, these clean colours and this level of detail.
sun.png - a diagram of the sun on our farm: which sides are lit, and where the shadow lies. Take from it only the direction of the light and of the shadow.

## camera
CAMERA: isometric game view from above, 2:1, orthographic, parallel lines stay parallel, exactly the angle of the finished buildings.

## sun
THE SUN on our farm never moves. It is the same for every object, as in sun.png:
- ALWAYS PAINT THE SHADOW ON THE GROUND. It is a required part of the picture: a soft half-transparent shadow lies on the transparent background, to the right of the object, and touches its base.
- The sun is on the left. Top surfaces are the brightest, sides that face the lower left are lit, sides that face the lower right are in shade.
- Every shadow on the ground starts where the object touches the ground and goes straight to the RIGHT, horizontally across the picture.
- The shadow is short: less than half as long as the object is high.
- The shadow repeats the shape of the object: a post gives a thin strip, an open frame gives an open frame, and something that hangs above the ground gives a shadow a little to the right under it.
- A tree or a bush gives one dense soft oval. It lies flat on the ground AT THE FOOT OF THE TRUNK, at the height of the roots, and stretches from the roots to the right. The trunk stands on its left end. It is a simple oval, without separate leaves and branches.
- To the left of the object the ground is clean and empty.
- The shadow is one even, dark, cool navy blue #272F48, 42% opaque, with soft edges. On green grass it looks like a clearly darker green. It is not a pale grey haze and not solid black.

## color
COLOUR: clear midday daylight, neutral white balance, like a photo with correct white: as clean as Hay Day, as rich and deep as Warcraft 3. There is no yellow-brown photo filter over the picture.
- White paint is real white paint in daylight: clean soft white on the lit sides, light cool grey on the shaded sides. It keeps its volume: visible wood grain, soft brush marks, shadows between the boards.
- The main colours are clean, deep and saturated: red is a true red, blue is a true blue, green is a true green, yellow is a clear sunny yellow.
- Natural wood is a calm medium brown, less orange.
- Stone and metal are neutral cool grey.
- Leaves are fresh green, flowers are bright and clean.
- Cloth and sacks are light natural linen; checks and stripes are pure white and a clean colour.
- The lit sides are bright, the shaded sides are deep and cool, so everything looks heavy and solid. Every colour stays clearly separate from the others.

## style
STYLE: WC3-cozy / hand-painted Hay Day. Chunky stylized shapes with friendly slightly exaggerated proportions, visible soft brush strokes and painted texture, soft coloured outlines (a darker shade of each colour). Hand-painted game art. The game shows it small on a phone screen: strong clear silhouette, big readable shapes, few details.

## variants
FOUR VERSIONS in one picture, in a 2 x 2 grid, same angle, same size, free space between them. All four have the same colours; they differ in silhouette, roof shape and details.

## sign
SIGN: a blank wooden sign hangs on an iron bracket at the corner of the building: large, light, with an empty smooth face and no picture on it.

## out-building
OUTPUT: only the building itself with a few small props close against its walls. Together with the building, on the same transparent background, paint its soft shadow on the ground to the right of the walls and of the props, exactly as in THE SUN: the picture is not finished without it. Apart from the object and its shadow the background is fully transparent. The whole object and the whole shadow are inside the canvas.

## out-object
OUTPUT: only what is described above. Together with each object, on the same transparent background, paint its soft shadow on the ground to its right, exactly as in THE SUN: the picture is not finished without it. Apart from the objects and their shadows the background is fully transparent. Everything is whole and inside the canvas.

## out-ground
OUTPUT: only this flat patch of ground, nothing stands on it. Everything else around it is empty. Fully transparent background.

## shadow-only
Add one thing to a finished game picture: its soft shadow on the ground.

I attach 5 pictures:
1) The finished picture: {PICTURE}. It is approved and stays exactly as it is. It has no shadow on the ground yet, so it seems to float.
2) A scheme of the shadow you paint. The flat grey areas show where the shadow lies and how large it is. The red arrows show its direction. The arrows, the hard edges and the white background are only marks, leave them out of the picture.
3) A finished building of the same farm WITH its shadow: the soft dark strip on the ground to the right of its end wall. Paint the new shadow with the same softness and the same colour.
4) A Hay Day screenshot: look how softly the buildings sit on the ground.
5) A Warcraft 3 screenshot: look how the shadow at the base makes a building heavy and solid.

YOUR TASK: give me picture 1 again with the ground shadow painted UNDER and to the RIGHT of it, as in the scheme.

THE SHADOW:
{PARTS}
- It goes straight to the RIGHT, horizontally across the picture. To the left of the object the ground is empty.
- It touches the base of the object with no gap. It is darkest right at the base and fades out smoothly towards its outer edge.
- Colour: dark cool navy blue #272F48, 42% opaque, so the green grass of the game shows through it and looks clearly darker.
- It lies flat on the ground, behind the object: it never covers the object itself.

THE OBJECT STAYS THE SAME: the same shapes, lines, colours, details and brush strokes, the same size and the same place on the canvas. Laid on top of each other, the two pictures match line for line. The only difference is the new shadow.

OUTPUT: the same object together with its ground shadow. The shadow is a required part: the picture is not finished without it. There is no floor, no grass and no white ground under the object: apart from the object and its half-transparent shadow the background is fully transparent. Sharp clean lines, 2000 x 2000 pixels.

## sun-scene
THE SUN on our farm never moves. It is on the left, exactly as on the trees in picture 1. What faces the upper left and the lower left is lit, what faces the lower right is in shade. A slope that faces the lower right lies as a whole in calm, clear shade and throws one narrow, soft shadow on the meadow along its foot. Every shadow is short, soft, cool navy blue #272F48, 42% opaque, and goes straight to the right.

## out-scene
OUTPUT: the whole picture 1 with the new part painted in: the same size, the same framing, the same camera, filled with colour from edge to edge. Laid on top of picture 1, all the grass and all the objects outside the empty area match it exactly. Nothing of the grey colour is left. There is no frame and no lettering.

## sun-character
LIGHT: the game mirrors the figure to the left and to the right, so the light on it is soft and comes from above and from the front. The top of the hat, the cheeks, the shoulders and the tips of the boots are the brightest. Under the brim, under the chin, under the arms and between the legs lies calm cool shade. The left half and the right half of the figure are equally bright. There is no shadow on the ground, the game paints it.

## camera-character
CAMERA: the figures are seen exactly as in the picture of the characters: turned three quarters, from a little above, the whole body upright and without perspective. They stand among the finished buildings and look natural beside them.

## color-character
COLOUR: clear midday daylight, neutral white balance, like a photo with correct white: as clean as Hay Day, as rich and deep as Warcraft 3. There is no yellow-brown photo filter over the picture.
- The main colours are clean, deep and saturated: red is a true red, blue is a true blue, yellow is a clear sunny yellow. White is clean white.
- Skin is fresh and rosy, leather is a calm deep brown.
- The bright places are bright, the shade is deep and cool, so everything looks heavy and solid. Every colour stays clearly separate from the others.

## variants-character
FOUR VERSIONS of the same person in one picture, in a 2 x 2 grid: the same angle, the same pose, the same clothes and the same colours, the same height, free space between them. They differ in proportions, in the face, in the shape of the hair and in the shape of the hat.

## out-character
OUTPUT: only the figures, each one whole, from the top of the hat to the soles, with free space around it. There is no ground, no grass, no shadow, no frame and no lettering. The background is fully transparent.

## refs-icons
icons_actions.webp - finished icons of our game. The new icons join this set: match exactly the brush strokes, the outline, the plump shapes, the level of detail and the COLOUR. Look at the white of the envelope and of the calendar page: it is cool and neutral. Every white in the new icons is this same white.
A Hay Day screenshot: our target for COLOUR and mood. Clean, fresh, bright, every colour clear and separate.
A Warcraft 3 screenshot: our target for VOLUME and character: strong light and shade, bold solid shapes, a clear silhouette. Take only the way of painting; our world is a present-day farm.

## icons
HOW THE ICONS LOOK
- The canvas is a grid of {N} columns and {N} rows, {COUNT} equal cells. Exactly one icon stands in the middle of every cell, in the order of the list: left to right, top row first.
- All {COUNT} are equally big and equally heavy: the longer side of every icon fills about 82% of its cell. There is free space between neighbours, nothing touches the border of a cell.
- Things are seen from the front and slightly from above, like goods on a counter. Buildings keep the angle of the attached buildings.
- The light comes from the upper left: the upper left side is bright, the lower right side is in deep cool shade. The icon floats freely, there is no shadow on the ground.
- One closed dark-brown outline #4A2A14 goes around every silhouette. It is about 9 px thick on a canvas of 2048 px and the same on all {COUNT}. The lines inside are thinner.
- READABILITY comes first: in the game an icon is only 25-40 px in size, on a light parchment card #FFF7E2 or on a yellow button #FFE27A. Each icon is one simple shape with two or three large details and a strong contrast of light and dark, and is recognised at once. The thing that gives the icon its name fills at least half of it; there are no small extra things around it. All {COUNT} silhouettes are clearly different.
- Every icon is a real thing from our farm with its own material: wood, iron, cloth, paper, leaf. You see how it was made by hand, like the goods in picture 1. It looks at home on a farm, not in a phone keyboard.
- White things (paper, painted boards, cloth, feathers, fleece) are snow white: #F5F7FA on the lit side, cool grey-blue #C6D0DC in the shade. On the parchment card they stand out as clearly whiter than the card.

## out-icons
OUTPUT: only the {COUNT} icons, each one whole. There are no plates, circles or frames behind them, no grid lines, no letters and no numbers. Fully transparent background. 2048 x 2048 pixels, PNG.

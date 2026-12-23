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
- The sun is on the left. Top surfaces are the brightest, sides that face the lower left are lit, sides that face the lower right are in shade.
- Every shadow on the ground starts where the object touches the ground and goes straight to the RIGHT, horizontally across the picture.
- The shadow is short: less than half as long as the object is high.
- The shadow repeats the shape of the object: a post gives a thin strip, an open frame gives an open frame, and something that hangs above the ground gives a shadow a little to the right under it.
- To the left of the object the ground is clean and empty.
- The shadow is an even, half-transparent cool grey with soft edges.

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
OUTPUT: only the building itself with a few small props close against its walls. Its only shadow on the ground is the one described in THE SUN. Everything else around it is empty. The whole object is inside the canvas. Fully transparent background.

## out-object
OUTPUT: only what is described above. The only shadow on the ground is the one described in THE SUN. Everything else around is empty. Everything is whole and inside the canvas. Fully transparent background.

## out-ground
OUTPUT: only this flat patch of ground, nothing stands on it. Everything else around it is empty. Fully transparent background.

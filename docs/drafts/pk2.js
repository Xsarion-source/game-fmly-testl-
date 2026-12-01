// пикап кривыми: вид «передом к нам» (как картинка truck front), в своих координатах 260×191
window.drawPickupF = function (c, loaded) {
  const I = '#5a3a24', RED = '#e8453c', RD = '#bf3029', RL = '#f4675c', W1 = '#efc16e', W2 = '#cf9846', CH = '#dfe2e6', CHD = '#a9adb4';
  const P = (d, fill, lw = 3.4) => { c.beginPath(); d(); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = I; c.stroke(); } };
  const O = (x, y, rx, ry, a, fill, lw = 3.4) => P(() => c.ellipse(x, y, rx, ry, a, 0, 7), fill, lw);
  const wheel = (x, y, r) => { O(x, y, r * .82, r, -.42, '#2e2a26'); O(x + 2, y + 1, r * .5, r * .62, -.42, '#c9ccd2', 2.4); O(x + 2, y + 1, r * .2, r * .25, -.42, '#8a8e96', 1.6); };
  const plank = (ax, ay, bx, by, t) => P(() => { c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(bx, by + t); c.lineTo(ax, ay + t); }, W1, 2.6);
  const post = (x, y, h) => { P(() => { c.roundRect(x - 5, y, 10, h, 3); }, W2, 2.6); P(() => { c.ellipse(x, y + 1, 5, 3, 0, 0, 7); }, W1, 2); };
  // тень
  c.fillStyle = 'rgba(30,40,20,.25)'; c.beginPath(); c.ellipse(140, 150, 96, 18, -.4, 0, 7); c.fill();
  // дальнее переднее колесо и задний бампер
  wheel(226, 150, 16);
  P(() => { c.roundRect(2, 96, 12, 20, 4); }, CH, 2.6);
  // кузов: пол, дальний и задний борт
  P(() => { c.moveTo(22, 44); c.lineTo(70, 20); c.lineTo(120, 44); c.lineTo(92, 66); }, '#8a5a34', 3);
  P(() => { c.moveTo(16, 36); c.lineTo(70, 12); c.lineTo(120, 36); c.lineTo(120, 50); c.lineTo(92, 66); c.lineTo(22, 50); }, '#a8703e', 0);   // изнанка дальних бортов
  plank(70, 14, 118, 36, 8); plank(70, 26, 118, 48, 7);   // дальний борт
  plank(16, 36, 70, 12, 8); plank(16, 50, 70, 26, 7);    // задний борт
  post(70, 4, 40);
  // заднее колесо, красный бок кузова и крыло
  wheel(40, 128, 23);
  P(() => { c.moveTo(4, 64); c.lineTo(10, 60); c.lineTo(12, 106); c.lineTo(6, 112); }, RD, 3);   // задний борт кузова
  P(() => { c.moveTo(10, 60); c.lineTo(92, 94); c.lineTo(94, 142); c.lineTo(66, 136); c.bezierCurveTo(64, 108, 30, 92, 14, 104); c.lineTo(12, 106); }, RED);
  P(() => { c.moveTo(12, 106); c.bezierCurveTo(14, 86, 50, 84, 66, 104); c.bezierCurveTo(72, 112, 72, 126, 70, 138); c.lineTo(60, 136); c.bezierCurveTo(60, 116, 44, 100, 22, 108); c.closePath(); }, RD, 3);   // крыло над задним колесом
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 68); c.lineTo(88, 99); c.stroke();
  // ящики в кузове
  if (loaded) for (const [x, y] of [[30, 44], [56, 54], [46, 32]]) { P(() => { c.moveTo(x, y); c.lineTo(x + 16, y - 7); c.lineTo(x + 30, y); c.lineTo(x + 14, y + 7); }, '#e8c48a', 2.4); P(() => { c.moveTo(x, y); c.lineTo(x + 14, y + 7); c.lineTo(x + 14, y + 20); c.lineTo(x, y + 13); }, '#b8834d', 2.4); P(() => { c.moveTo(x + 14, y + 7); c.lineTo(x + 30, y); c.lineTo(x + 30, y + 13); c.lineTo(x + 14, y + 20); }, '#d9a868', 2.4); }
  // ближний борт: две доски и стойки
  P(() => { c.moveTo(10, 46); c.lineTo(88, 76); c.lineTo(88, 96); c.lineTo(10, 64); }, '#7a4a2a', 0);   // тень внутри кузова за ближним бортом
  plank(10, 44, 88, 74, 9); plank(10, 58, 88, 88, 9);
  post(14, 34, 54); post(86, 64, 36);
  // кабина
  P(() => { c.moveTo(90, 66); c.bezierCurveTo(90, 52, 98, 44, 112, 39); c.lineTo(148, 25); c.bezierCurveTo(166, 19, 180, 28, 184, 42); c.lineTo(194, 70); c.lineTo(152, 92); c.lineTo(152, 146); c.lineTo(94, 146); c.lineTo(92, 100); }, RED);
  P(() => { c.moveTo(112, 39); c.lineTo(148, 25); c.bezierCurveTo(160, 21, 170, 24, 176, 30); c.lineTo(132, 50); c.bezierCurveTo(124, 46, 116, 44, 112, 39); }, RL, 0);   // блик на крыше
  P(() => { c.moveTo(102, 62); c.lineTo(122, 64); c.bezierCurveTo(126, 72, 128, 80, 128, 88); c.lineTo(102, 86); c.closePath(); }, '#9fd8ee', 3);   // боковое окно
  P(() => { c.moveTo(138, 62); c.lineTo(176, 46); c.bezierCurveTo(180, 52, 184, 62, 186, 70); c.lineTo(148, 88); c.bezierCurveTo(144, 80, 140, 70, 138, 62); }, '#9fd8ee', 3);   // лобовое стекло
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(108, 80); c.lineTo(116, 66); c.moveTo(150, 78); c.lineTo(166, 56); c.stroke();
  P(() => { c.roundRect(98, 94, 14, 5, 2.5); }, CH, 2);   // ручка двери
  // капот
  P(() => { c.moveTo(150, 90); c.lineTo(194, 70); c.bezierCurveTo(218, 78, 240, 94, 250, 112); c.lineTo(250, 126); c.lineTo(206, 150); c.lineTo(152, 150); }, RED);
  P(() => { c.moveTo(160, 92); c.lineTo(196, 76); c.bezierCurveTo(214, 82, 230, 94, 240, 106); c.lineTo(200, 124); c.bezierCurveTo(188, 108, 176, 98, 160, 92); }, RL, 0);   // блик на капоте
  // ближнее переднее колесо и крыло
  wheel(152, 160, 22);
  P(() => { c.moveTo(124, 152); c.bezierCurveTo(124, 128, 146, 116, 166, 120); c.bezierCurveTo(186, 124, 198, 140, 198, 160); c.lineTo(186, 158); c.bezierCurveTo(184, 140, 170, 130, 154, 132); c.bezierCurveTo(140, 134, 134, 146, 134, 156); c.closePath(); }, RED, 3);
  // решётка, фары, бампер
  P(() => { c.moveTo(202, 124); c.lineTo(234, 110); c.bezierCurveTo(238, 110, 239, 112, 239, 116); c.lineTo(239, 138); c.lineTo(206, 152); c.bezierCurveTo(203, 152, 202, 150, 202, 146); }, CH, 3);
  c.strokeStyle = CHD; c.lineWidth = 2.4; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(207, 132 + k * 6); c.lineTo(234, 120 + k * 6); c.stroke(); }
  for (const [x, y] of [[190, 141], [246, 118]]) { O(x, y, 8, 9.5, -.3, '#fff0a8', 3); O(x - 2, y - 3, 2.6, 3, 0, '#fff', 0); }
  P(() => { c.moveTo(176, 164); c.lineTo(250, 130); c.bezierCurveTo(258, 127, 261, 134, 259, 140); c.lineTo(182, 178); c.bezierCurveTo(174, 181, 171, 168, 176, 164); }, CH, 3);
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(182, 167); c.lineTo(250, 135); c.stroke();
  // зеркала
  for (const [x, y] of [[126, 94], [194, 62]]) O(x, y, 6, 8, 0, CH, 2.6);
};

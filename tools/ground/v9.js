// Версия 9 (16.12): 8в + «купол» из версии 7. Подключать после v1, v7, v8 (с GRAD_MODE='c').
// Сначала градиент со своим направлением (8в), поверх — мягкая выпуклость (7).
(() => { const dome = window._dome, grad = window.cellBevel; window.cellBevel = (x, y) => { grad(x, y); dome(x, y); }; })();

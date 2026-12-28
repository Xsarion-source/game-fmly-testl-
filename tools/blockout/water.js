// живая вода: рисует видеокарта (WebGL2) на отдельном холсте ПОД холстом игры; в кусках земли на месте воды дырка (riverBake), сквозь неё воду и видно.
// Чтобы телефон не грелся: всё тяжёлое посчитано заранее — поле воды (глубина, край травы, течение), шум и 32 кадра сетки света лежат текстурами, в кадре только выборки;
// слой в точках CSS (не в 3× экрана), только прямоугольник с водой, 15 кадров в секунду (пока карта едет — вместе с ней). Копировать этот холст в основной (drawImage) нельзя — на айфоне это дорого.
// Нет WebGL2 или зима — остаётся вода, запечённая в землю.
const LIVE = (() => {
  const cv3 = document.createElement('canvas'), gl = !TOP && !/still/.test(location.hash) && cv3.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  const o = { ok: false, on: () => o.ok && gSeas !== 'w', draw: () => {} }; if (!gl) return o;
  const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`, HD = `#version 300 es
precision highp float; precision highp sampler3D; out vec4 O; float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
`, NET = HD + `uniform float t; const float N = 10.;   // один кадр сетки света: бесшовный квадрат 10×10 ячеек, за 32 кадра точки проходят полный круг
void main() { vec2 p = gl_FragCoord.xy / 256. * N, i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = mod(i + g, N), d = g + .5 + .42 * sin(t * 6.28318 + 6.28318 * vec2(h1(c + 1.), h1(c + 58.))) - f; float r = length(d); if (r < a) { b = a; a = r; } else if (r < b) b = r; } O = vec4(1. - smoothstep(0., .2, b - a)); }`, FS = HD + `uniform vec4 V, R; uniform float H, t; uniform sampler2D F, T, N, B; uniform sampler3D K; uniform vec3 S; uniform vec2 P[8], M[5]; uniform vec4 E, MB, L; uniform vec2 LR;
void main() {
  vec2 W = V.xy + vec2(gl_FragCoord.x, H - gl_FragCoord.y) * V.zw; vec4 f = texture(F, (W - R.xy) / R.zw); float w = f.r, G = f.g; if (w < -.25 || G < -.25) discard; vec2 fl = f.ba;
  float lake = 1. - smoothstep(.2, .8, length(fl)); vec2 q = (W + vec2(7.8, -4.4) * t) * vec2(1., 1.9);   // вода лежит: по вертикали всё сжато вдвое
  vec2 nr = texture(N, (q / 34. + t * .23) / 32.).rg + texture(N, (q / 22. - t * .31) / 32. + .4).ba - 1.;   // рябь
  vec4 mi = texture(N, W * vec2(1. / 42., 1. / 30.) / 32.), lo = texture(N, W / 190. / 32. + .2);   // неровности: средние и крупные
  float dn = clamp(w / 1.35 + (mi.r - .5) * .2, 0., 1.), dd = dn * dn * (3. - 2. * dn);
  // дно: картинка g_bed (песок, галька, водоросли), преломлённая рябью; по нему бегает сетка света (готовые кадры)
  vec2 b = W + nr * (3. + 9. * dd), wa = texture(N, b / 18. / 32.).rg; vec3 bed = texture(B, b / 512.).rgb * S * mix(vec3(1), vec3(.52, .86, 1.22), dd);
  float ca = texture(K, vec3((b + 9. * wa) * vec2(1., 1.9) / 400., t * .127)).r * (.45 + .55 * mi.a); bed += vec3(.187, .209, .165) * ca * (1. - .5 * dd);
  // вода с картинки: два слоя плывут по течению и сменяют друг друга, поэтому мазки рождаются и тают
  float ph = lo.r + t * .085, p0 = fract(ph), p1 = fract(ph + .5); vec2 dr = fl * 150. + vec2(16., 3.) * lake, U = W + nr * 5.;
  vec3 wt = mix(texture(T, (U - dr * (p0 - .5)) / 512.).rgb, texture(T, (U - dr * (p1 - .5)) / 512. + vec2(.37, .53)).rgb, abs(p0 * 2. - 1.));
  vec3 C = mix(bed, wt * (1.1 - .17 * dd), .16 + .62 * dd) + vec3(.10, .13, .14) * ca * dd * .16;
  C *= mix(vec3(1), vec3(.66, .80, .90), smoothstep(1.2, 9., w)); C *= 1. + (texture(N, (W + vec2(9., -5.) * t) * vec2(1., 2.1) / 420. / 32.).g - .5) * .22 * smoothstep(1.5, 5., w);   // открытое море: темнее вдаль, крупные пятна
  // пена: полоска у берега дышит, следом накатывает вторая
  if (w < .5) { float fo = (1. - smoothstep(.012, .034, abs(w - .045 - .022 * sin(t * 1.1 + mi.g * 7.)))) * (.75 + .25 * wa.r), pw = fract(t * .11 + lo.g * 1.5), f2 = (1. - smoothstep(.008, .03 + .02 * mi.g, abs(w - mix(.40, .07, pw) - .03 * (mi.g - .5)))) * sin(pw * 3.14159) * smoothstep(.35, .6, wa.g);
    C = mix(C, vec3(.97, .99, 1.), clamp(fo * .85 + f2 * (.35 + .35 * lake), 0., 1.)); }
  // пена под водопадом: кипит у подножия и клочьями уплывает по течению
  if (abs(W.x - E.x) < 520. && W.y < E.y + 420.) { vec2 e = E.zw - E.xy, r = W - E.xy; float D = length((r - e * clamp(dot(r, e) / dot(e, e), 0., 1.) - vec2(-14., 10.)) * vec2(1., 1.6)); if (D < 260.) {
    float a = texture(N, (W - vec2(-7., 40.) * t) * vec2(1., 1.9) / 10. / 32.).r, b2 = texture(N, (W - vec2(-12., 27.) * t) * vec2(1., 1.9) / 23. / 32. + .3).g, n = a * .5 + b2 * .5, th = mix(.30, .80, sqrt(D / 260.)), boil = 1. - smoothstep(10., 46., D + 16. * (texture(N, (W * vec2(1., 1.9) + vec2(0., t * 26.)) / 7. / 32.).b - .5));
    C = mix(C, vec3(.80, .92, .98), smoothstep(th - .12, th + .02, n) * .45 * (1. - smoothstep(150., 260., D))); C = mix(C, vec3(.97, .99, 1.), max(boil * (.62 + .38 * a), smoothstep(th, th + .10, n) * .85 * (1. - smoothstep(130., 250., D)))); } }
  // круги у свай
  if (lake < 1.) for (int i = 0; i < 8; i++) { vec2 d = (W - P[i]) * vec2(1., 2.) - fl * 6.; float r2 = dot(d, d); if (r2 < 2200.) { float r = sqrt(r2), s = fract(t * .3 + float(i) * .37), k = fract(s + .5); C = mix(C, vec3(.85, .95, 1.), ((1. - smoothstep(.8, 2.6, abs(r - 13. - 30. * s))) * (1. - s) + (1. - smoothstep(.8, 2.6, abs(r - 13. - 30. * k))) * (1. - k)) * .5 * smoothstep(.02, .15, w)); } }
  // мостки на берегу: у каждой сваи в воде расходятся круги и дышит полоска пены; считается только в прямоугольнике вокруг мостков (MB)
  if (W.x > MB.x && W.x < MB.z && W.y > MB.y && W.y < MB.w) for (int i = 0; i < 5; i++) { vec2 d = (W - M[i]) * vec2(1., 2.); float r2 = dot(d, d); if (r2 < 2900.) { float I = float(i), r = sqrt(r2) + (nr.x + nr.y) * 1.6, s = fract(t * .27 + I * .37), k = fract(s + .5), g = smoothstep(.02, .15, w);
    C = mix(C, vec3(.88, .97, 1.), ((1. - smoothstep(.9, 2.9, abs(r - 13. - 36. * s))) * (1. - s) + (1. - smoothstep(.9, 2.9, abs(r - 13. - 36. * k))) * (1. - k)) * .62 * g);
    C = mix(C, vec3(.97, .99, 1.), (1. - smoothstep(1., 2.8, abs(r - 13.2 - 1.3 * sin(t * 1.7 + I * 2.1)))) * (.45 + .5 * wa.g) * g); } }
  // лодка: вокруг борта по воде расходится рябь. L — середина кормы и нос у воды, LR — ширина там и там
  if (W.x > L.x - 100. && W.x < L.z + 70. && W.y > L.y - 60. && W.y < L.w + 40.) { vec2 k = vec2(1., 2.), p = (W - L.xy) * k, e = (L.zw - L.xy) * k; float h = clamp(dot(p, e) / dot(e, e), 0., 1.); p -= e * h; float r2 = dot(p, p); if (r2 < 9000.) { float r = sqrt(r2) - mix(LR.x, LR.y, h * h * h) + (nr.x + nr.y) * 3.2;
    if (r > -9. && r < 46.) { float s = fract(t * .19), g = fract(s + .5), b = smoothstep(.30, .62, mi.g * .6 + lo.b * .4);
      C = mix(C, vec3(.88, .97, 1.), ((1. - smoothstep(.9, 3., abs(r - 40. * s))) * (1. - s) + (1. - smoothstep(.9, 3., abs(r - 40. * g))) * (1. - g)) * .55 * b);
      C = mix(C, vec3(.97, .99, 1.), (1. - smoothstep(1., 3.2, abs(r - 1.5 - 1.6 * sin(t * 1.33)))) * (.30 + .5 * wa.g)); } } }
  // искры на солнце
  vec2 g = floor(W / vec2(74., 40.)); float hh = h1(g + 17.); if (hh > .45) { vec2 d = abs(W - (g + .2 + .6 * vec2(h1(g + 3.), h1(g + 71.))) * vec2(74., 40.)); if (d.x < 9. && d.y < 2.) C = mix(C, vec3(1), pow(max(0., sin(t * (.7 + .5 * h1(g + 9.)) + 40. * hh)), 14.) * (1. - smoothstep(.6, 1., length(d / vec2(8., 1.6)))) * smoothstep(.15, .4, w)); }
  O = vec4(C * (1. - .36 * (1. - smoothstep(0., .22, G))), 1.);   // под нависшей травой темнее
}`;
  // падающая вода: рисунок пользователя (g_fall) едет вниз двумя сменяющими друг друга слоями, у каждой струи своя фаза; поверх бегут светлые и тёмные нити, на уступе и внизу кипит пена. p — точки картинки
  const FF = HD + `uniform vec4 V, Q, E; uniform float H, t, k; uniform sampler2D A, N;
void main() { vec2 W = V.xy + vec2(gl_FragCoord.x, H - gl_FragCoord.y) * V.zw, p = (W - Q.xy) / k; if (p.x < 0. || p.y < 0. || p.x > Q.z || p.y > Q.w) discard;
  float c1 = 104. + (p.x - 150.) * .36, f1 = 352. + (p.x - 120.) * .42, c2 = 436. + (p.x - 20.) * .30, fo = E.y + (p.x - E.x) * (E.w - E.y) / (E.z - E.x);   // линии: верхний перегиб, подножие верхней струи, нижний перегиб, подножие
  float up = smoothstep(c1 - 14., c1 + 46., p.y) * (1. - smoothstep(f1 - 46., f1 - 6., p.y)), lo = smoothstep(c2 - 10., c2 + 50., p.y), fa = max(up, lo);   // где вода падает, а где лежит
  float ph = t * 1.35 + texture(N, vec2(p.x / 15., .7) / 32.).r * 3., p0 = fract(ph), p1 = fract(ph + .5); vec2 dr = mix(vec2(-13., 9.), vec2(0., 78.), fa);
  vec3 C = mix(texture(A, (p - dr * (p0 - .5)) / Q.zw).rgb, texture(A, (p - dr * (p1 - .5)) / Q.zw).rgb, abs(p0 * 2. - 1.));
  float s1 = texture(N, vec2(p.x / 8., (p.y - 300. * t) / 85.) / 32.).r, s2 = texture(N, vec2(p.x / 4.5 + 9., (p.y - 410. * t) / 120.) / 32.).g, l = texture(N, (p + vec2(34., -22.) * t) / vec2(16., 9.) / 32.).a;
  C += (s1 - .5) * vec3(.16, .15, .12) * fa + (l - .5) * .09 * (1. - fa); C = mix(C, vec3(.93, .98, 1.), smoothstep(.60, .84, s1 * .45 + s2 * .55) * .62 * fa);
  float b = texture(N, (p + vec2(6., 34.) * t) / 13. / 32.).b * .55 + texture(N, (p + vec2(-19., 21.) * t) / 7. / 32. + .5).r * .45, d1 = p.y - f1, d2 = p.y - fo;
  float w1 = exp(-d1 * d1 / 620.), w2 = exp(-d2 * d2 / 900.); C = mix(C, vec3(.97, .99, 1.), max(smoothstep(.72 - .40 * w1, .86 - .40 * w1, b) * w1, smoothstep(.72 - .52 * w2, .84 - .52 * w2, b) * w2) * .9);
  O = vec4(C, (1. - smoothstep(-6., 8., d2 + (b - .5) * 22.)) * smoothstep(-6., 64., p.y - 19. - (p.x - 255.) * .48 + (b - .5) * 24.)); }`;   // вверху струя плавно выходит из реки
  const prog = fs => { const pr = gl.createProgram(); for (const [ty, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const q = gl.createShader(ty); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.warn('вода:', gl.getShaderInfoLog(q)); gl.attachShader(pr, q); } gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); return gl.getProgramParameter(pr, gl.LINK_STATUS) && pr; };
  const pr = prog(FS), net = prog(NET), pf = prog(FF); if (!pr || !net || !pf) return o; let FB = null; const UF = n => gl.getUniformLocation(pf, n), fV = UF('V'), fH = UF('H'), ft = UF('t');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), uV = U('V'), uH = U('H'), ut = U('t'), uS = U('S'), ST = 16, R = [-6600, -2400, 13312, 6800], NX = R[2] / ST, NY = R[3] / ST;
  let FD = null, tex = false;
  const field = () => { FD = new Float32Array(NX * NY * 4); const D = FD;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const u = R[0] + (i + .5) * ST, v = R[1] + (j + .5) * ST, m = (a, b) => { const q = wcell(a, b); return [q[0] / MS, q[1] / MS]; }, [x, y] = m(u, v), k = (j * NX + i) * 4;
      const g2 = wetUp(u, v); if (g2 > -1.5) { D[k + 1] = g2; D[k] = Math.max(-2, wetUp(u, v - UPD)) - .34 + (lerp2(gh, u / 70, v / 40) - .5) * .12; D[k + 2] = -.62; D[k + 3] = .5; continue; } if ((x < 20 || x > 40 || y > 24) && seaD(x, y) < -2.5) { D[k] = D[k + 1] = -2; continue; }
      D[k + 1] = Math.max(-2, wet(x, y)); D[k] = Math.max(-2, wet(...m(u, v - dropH(x, y))) - beach(x, y) + (lerp2(gh, u / 70, v / 40) - .5) * .12);
      const s = (riverC(y + .3)[0] - riverC(y - .3)[0]) / .6, a = s - 1, b = (s + 1) / 2, l = Math.hypot(a, b), z = Math.min(1, Math.max(0, (22.5 - y) / 4)); D[k + 2] = a / l * z; D[k + 3] = b / l * z; } };
  const tx = (u, f) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); f(); };
  const init = () => { field(); tx(0, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, NX, NY, 0, gl.RGBA, gl.FLOAT, FD); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); });
    tx(1, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, GIMG.water); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); });
    tx(4, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, GIMG.bed); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); });
    // шум: 4 независимых слоя, 32×32 ячейки, края сходятся
    tx(2, () => { const n = 256, D = new Uint8Array(n * n * 4), G = Array.from({ length: 4096 }, (_, i) => gh(i * 3 + 1, i % 61 + 5)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x >> 3, Y = y >> 3; let a = (x & 7) / 8, b = (y & 7) / 8; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); for (let c = 0; c < 4; c++) { const v = (i, j) => G[c * 1024 + (Y + j & 31) * 32 + (X + i & 31)]; D[(y * n + x) * 4 + c] = 255 * ((v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b); } }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); });
    // сетка света: 32 кадра рисует сама видеокарта, один раз
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_3D, gl.createTexture()); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.R8, 256, 256, 32); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.REPEAT);
    gl.disable(gl.SCISSOR_TEST); gl.useProgram(net); const fb = gl.createFramebuffer(), nt = gl.getUniformLocation(net, 't'), tx3 = gl.getParameter(gl.TEXTURE_BINDING_3D); gl.bindTexture(gl.TEXTURE_3D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 256, 256);
    for (let i = 0; i < 32; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tx3, 0, i); gl.uniform1f(nt, i / 32); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.bindTexture(gl.TEXTURE_3D, tx3);
    gl.useProgram(pr); gl.uniform1i(U('F'), 0); gl.uniform1i(U('T'), 1); gl.uniform1i(U('N'), 2); gl.uniform1i(U('K'), 3); gl.uniform1i(U('B'), 4); gl.uniform4f(U('R'), ...R);
    // основания свай на картинках мостов (cut_bridges2.py, px 1932) → мир
    piles = () => { pk = L.bridges.filter(bridgeOn).length; const P = []; for (const b of L.bridges.filter(bridgeOn)) { const big = b[3] - b[1] > MS, my = (b[1] + b[3]) / 2, q = iso((riverC(my / MS)[0] + .03) * MS, my), [cx, cy, C, l] = big ? [983, 985, 181, [[690, 1172], [980, 1322]]] : [1018, 1023, 212, [[655, 1178], [848, 1282], [1044, 1386]]]; for (const [x, y] of l) P.push(q.x + (x - cx) / C * 64, q.y + (y - cy) / C * 64); }
    while (P.length < 16) P.push(-9e5, 0); gl.uniform2fv(U('P'), P.slice(0, 16)); }; piles();
    { const A = L.gateArt['Лодка'], g = A && A.stages[0]; if (g) { const q = iso(...g.at), p = ([x, y]) => [q.x + (x - g.a[0]) * g.s, q.y + (y - g.a[1]) * g.s]; gl.uniform4f(U('L'), ...p([84, 130]), ...p([376, 268])); gl.uniform2f(U('LR'), 40, 9); } else gl.uniform4f(U('L'), -9e5, 0, -9e5, 1); }
    { const A = L.gateArt['Мостки'], g = A && gStage(A), M = []; let B = [9e5, 9e5, 9e5, 9e5]; if (g && g.piles) { const q = iso(...g.at); for (const [x, y] of g.piles) M.push(q.x + (x - g.a[0]) * g.s, q.y + (y - g.a[1]) * g.s); const X = M.filter((_, i) => !(i % 2)), Y = M.filter((_, i) => i % 2); B = [Math.min(...X) - 56, Math.min(...Y) - 30, Math.max(...X) + 56, Math.max(...Y) + 30]; } while (M.length < 10) M.push(-9e5, 0); gl.uniform2fv(U('M'), M.slice(0, 10)); gl.uniform4f(U('MB'), ...B); }
    const F = L.fall, q = fallAt(), X = x => q.x + (x - F.at[0]) * F.k, Y = y => q.y + (y - F.at[1]) * F.k, l = F.line; gl.uniform4f(U('E'), X(l[0]), Y(l[1]), X(l[2]), Y(l[3])); FB = [X(F.w[0]), Y(F.w[1]), F.w[2] * F.k, F.w[3] * F.k];
    tx(5, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, GIMG.fall); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); });
    gl.useProgram(pf); gl.uniform1i(UF('A'), 5); gl.uniform1i(UF('N'), 2); gl.uniform1f(UF('k'), F.k); gl.uniform4f(UF('Q'), FB[0], FB[1], F.w[2], F.w[3]); gl.uniform4f(UF('E'), l[0] - F.w[0], l[1] - F.w[1], l[2] - F.w[0], l[3] - F.w[1]); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); tex = true; };
  cv3.addEventListener('webglcontextlost', e => { e.preventDefault(); o.ok = false; GCH.clear(); GFAR.clear(); GLOW.clear(); gLeft = null; lastDraw = -1e9; o.over?.(); });   // телефон отобрал видеокарту — возвращаемся к запечённой воде
  o.ok = true; o.gap = 62; o.time = null; o.res = 1; let box = '', bg = '', lt = -1e9, lc = '', shown = null;
  cv3.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; cv.before(cv3); const show = v => { if (v !== shown) { shown = v; cv3.style.visibility = v ? '' : 'hidden'; } };
  let piles = null, pk = -1;   // пена у свай — только у мостов, которые уже стоят
  o.draw = () => { const L2 = o.on() && GIMG.water.naturalWidth && GIMG.bed.naturalWidth && GIMG.fall.naturalWidth; if (!L2) { o.wet = false; show(false); o.over?.(); return; } if (!tex) init();
    const T = ctx.getTransform(), W = cv.width, H = cv.height, k = Math.min(1, o.res / dpr), w = Math.round(W * k), h = Math.round(H * k), x0 = -T.e / T.a, y0 = -T.f / T.d, dx = W / T.a, dy = H / T.d, now = performance.now(), c = [x0, y0, dx, w, h].join();
    if (c === lc && now - lt < o.gap && o.time === null) return; lt = now;   // карта стоит — хватает 15 кадров в секунду
    if (c !== lc) { lc = c; let i0 = 99, j0 = 99, i1 = -1, j1 = -1; const n = 24; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = Math.floor((x0 + dx * i / n - R[0]) / ST), b = Math.floor((y0 + dy * j / n - R[1]) / ST); if (a >= 0 && b >= 0 && a < NX && b < NY && FD[(b * NX + a) * 4] > -1 && FD[(b * NX + a) * 4 + 1] > -1) { i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j); } }
      box = i1 < 0 ? null : [Math.floor(w * Math.max(0, i0 - 1) / n), Math.floor(h * (1 - Math.min(n, j1 + 1) / n)), Math.ceil(w * (Math.min(n, i1 + 1) - Math.max(0, i0 - 1)) / n) + 1, Math.ceil(h * (Math.min(n, j1 + 1) - Math.max(0, j0 - 1)) / n) + 1]; }
    const fx = (FB[0] - x0) / dx * w, fy = (FB[1] - y0) / dy * h, fw = FB[2] / dx * w, fh = FB[3] / dy * h, fall = fx < w && fy < h && fx + fw > 0 && fy + fh > 0; show(o.wet = !!box || fall); const tm = (o.time ?? now / 1000) % 3600; o.over?.(x0, y0, dx, dy, tm); if (!box && !fall) return;   // воды на экране нет — не тратим ни кадра
    if (cv3.width !== w || cv3.height !== h) { cv3.width = w; cv3.height = h; }
    gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); if (box) { gl.useProgram(pr); if (pk !== L.bridges.filter(bridgeOn).length) piles(); gl.scissor(...box); gl.uniform4f(uV, x0, y0, dx / w, dy / h); gl.uniform1f(uH, h); gl.uniform1f(ut, tm); gl.uniform3f(uS, .84, .96, 1.04); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (fall) { const a = Math.max(0, Math.floor(fx)), b = Math.max(0, Math.floor(h - fy - fh)); gl.useProgram(pf); gl.enable(gl.BLEND); gl.scissor(a, b, Math.max(0, Math.min(w, Math.ceil(fx + fw)) - a), Math.max(0, Math.min(h, Math.ceil(h - fy)) - b)); gl.uniform4f(fV, x0, y0, dx / w, dy / h); gl.uniform1f(fH, h); gl.uniform1f(ft, tm); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); } };
  return window.LIVE = o;
})();

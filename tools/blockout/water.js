// живая вода: рисует видеокарта (WebGL2) на отдельном холсте, он кладётся под куски земли, в которых на месте воды дырка (riverBake).
// Поле воды (глубина, расстояние до края травы, течение) считается один раз. Нет WebGL2 или зима — остаётся вода, запечённая в землю.
const LIVE = (() => {
  const cv3 = document.createElement('canvas'), gl = !TOP && !/still/.test(location.hash) && cv3.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
  const o = { ok: false, on: () => o.ok && gSeas !== 'w', draw: () => {} }; if (!gl) return o;
  const VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`, FS = `#version 300 es
precision highp float; out vec4 O; uniform vec4 V, R; uniform float H, t; uniform sampler2D F, T; uniform vec3 S; uniform vec2 P[8];
float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float caust(vec2 p) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), o = vec2(h1(i + g), h1(i + g + 57.)), d = g + .5 + .42 * sin(t * .8 + 6.2832 * o) - f; float r = length(d); if (r < a) { b = a; a = r; } else if (r < b) b = r; } return 1. - smoothstep(.0, .2, b - a); }   // сетка света на дне
void main() {
  vec2 W = V.xy + vec2(gl_FragCoord.x, H - gl_FragCoord.y) * V.zw; vec4 f = texture(F, (W - R.xy) / R.zw); float w = f.r, G = f.g; vec2 fl = f.ba; if (w < -.08) { O = vec4(0); return; }
  float sp = length(fl), lake = 1. - smoothstep(.2, .8, sp); vec2 e = vec2(1., 1.9);   // вода лежит: по вертикали всё сжато вдвое
  vec2 q = (W - vec2(-.87, .49) * t * 9.) * e; float a1 = ns(q / 34. + t * .23), a2 = ns(q / 21. - t * .31 + 40.), a3 = ns(q.yx / 27. + t * .27 + 9.); vec2 nr = vec2(a1 + a2 - 1., a3 + a1 - 1.);   // рябь
  float dn = clamp(w / 1.35 + (ns(W * vec2(1. / 46., 1. / 24.)) - .5) * .2, 0., 1.), dd = dn * dn * (3. - 2. * dn);
  // дно: песок с волнами, преломлённый рябью, по нему бегают световые блики
  vec2 b = W + nr * (3. + 9. * dd); float rid = sin((b.y * 2. + b.x * .35 + 14. * ns(b / 40.)) / 7.5);
  vec3 bed = S * (.93 + .05 * rid + .1 * (ns(b / 26.) - .5)) * vec3(.80, .95, 1.06);
  float ca = caust((b + 9. * vec2(ns(b / 19.), ns(b / 17. + 5.))) * e / 40.) * (.45 + .55 * ns(b / 50. + t * .1)); bed += vec3(.17, .19, .15) * ca * (1. - .5 * dd) * 1.1;
  // вода с картинки: два слоя плывут по течению и сменяют друг друга, поэтому мазки рождаются и тают
  float ph = ns(W / 210.) + t * .085, p0 = fract(ph), p1 = fract(ph + .5), L = 150.; vec2 dr = fl * L + vec2(16., 3.) * lake, wb = nr * 5.;
  vec3 c0 = texture(T, (W - dr * (p0 - .5) + wb) / 512.).rgb, c1 = texture(T, (W - dr * (p1 - .5) + wb) / 512. + vec2(.37, .53)).rgb, wt = mix(c0, c1, abs(p0 * 2. - 1.));
  float al = .2 + .72 * dd; vec3 C = mix(bed, wt * (1.1 - .17 * dd), al); C += vec3(.10, .13, .14) * ca * dd * .16;
  // пена: полоска у берега дышит, следом накатывает вторая
  float nb = ns(W / 38.), br = .045 + .022 * sin(t * 1.1 + nb * 7.), fo = 1. - smoothstep(.012, .034, abs(w - br)); fo *= .75 + .25 * ns(W / 9. + t * .2);
  float pw = fract(t * .11 + ns(W / 170.) * 1.5), w2 = mix(.40, .07, pw), f2 = (1. - smoothstep(.008, .03 + .02 * nb, abs(w - w2 - .03 * (nb - .5)))) * sin(pw * 3.14159) * smoothstep(.35, .6, ns(W / 22. + 3.));
  C = mix(C, vec3(.97, .99, 1.), clamp(fo * .85 + f2 * (.35 + .35 * lake), 0., 1.));
  // круги у свай
  for (int i = 0; i < 8; i++) { vec2 d = (W - P[i]) * vec2(1., 2.); d -= fl * 6.; float r = length(d); if (r < 60.) for (int j = 0; j < 2; j++) { float k = fract(t * .3 + float(i) * .37 + float(j) * .5), rr = 13. + 30. * k; C = mix(C, vec3(.85, .95, 1.), (1. - smoothstep(.8, 2.6, abs(r - rr))) * (1. - k) * .5 * smoothstep(.02, .15, w)); } }
  // искры на солнце
  vec2 cs = vec2(74., 40.), g = floor(W / cs); vec2 at = (g + .2 + .6 * vec2(h1(g + 3.), h1(g + 71.))) * cs, d = abs(W - at); float tw = pow(max(0., sin(t * (.7 + .5 * h1(g + 9.)) + 40. * h1(g + 5.))), 14.);
  C = mix(C, vec3(1), tw * step(.45, h1(g + 17.)) * (1. - smoothstep(.6, 1., length(d / vec2(8., 1.6)))) * smoothstep(.15, .4, w));
  C *= 1. - .36 * (1. - smoothstep(0., .22, G));   // под нависшей травой темнее
  O = vec4(clamp(C, 0., 1.), 1.);
}`;
  const sh = (ty, s) => { const q = gl.createShader(ty); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) console.warn('вода:', gl.getShaderInfoLog(q)); gl.attachShader(pr, q); }, pr = gl.createProgram(); sh(gl.VERTEX_SHADER, VS); sh(gl.FRAGMENT_SHADER, FS); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return o;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), uV = U('V'), uH = U('H'), ut = U('t'), uS = U('S'), ST = 10, R = [-420, -420, 4800, 2900], NX = R[2] / ST, NY = R[3] / ST;
  let FD = null, tex = false;
  const field = () => { FD = new Float32Array(NX * NY * 4); const D = FD;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const u = R[0] + (i + .5) * ST, v = R[1] + (j + .5) * ST, m = (a, b) => { const q = wcell(a, b); return [q[0] / MS, q[1] / MS]; }, [x, y] = m(u, v), k = (j * NX + i) * 4; if (x < 22 || x > 46 || y > 36) { D[k] = D[k + 1] = -2; continue; }
      D[k + 1] = Math.max(-2, wet(x, y)); D[k] = Math.max(-2, wet(...m(u, v - dropH(x, y))) - .34 + (lerp2(gh, u / 70, v / 40) - .5) * .12);
      const s = (riverC(y + .3)[0] - riverC(y - .3)[0]) / .6, a = s - 1, b = (s + 1) / 2, l = Math.hypot(a, b), z = Math.min(1, Math.max(0, (22.5 - y) / 4)); D[k + 2] = a / l * z; D[k + 3] = b / l * z; } };
  const tx = (u, f) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); f(); };
  const init = () => { field(); tx(0, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, NX, NY, 0, gl.RGBA, gl.FLOAT, FD); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); });
    tx(1, () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, GIMG.water); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); });
    gl.uniform1i(U('F'), 0); gl.uniform1i(U('T'), 1); gl.uniform4f(U('R'), ...R);
    // основания свай на картинках мостов (cut_bridges2.py, px 1932) → мир
    const P = []; for (const b of L.bridges) { const big = b[3] - b[1] > MS, my = (b[1] + b[3]) / 2, q = iso((riverC(my / MS)[0] + .03) * MS, my), [cx, cy, C, l] = big ? [983, 985, 181, [[690, 1172], [980, 1322]]] : [1018, 1023, 212, [[655, 1178], [848, 1282], [1044, 1386]]]; for (const [x, y] of l) P.push(q.x + (x - cx) / C * 64, q.y + (y - cy) / C * 64); }
    while (P.length < 16) P.push(-9e5, 0); gl.uniform2fv(U('P'), P.slice(0, 16)); tex = true; };
  cv3.addEventListener('webglcontextlost', e => { e.preventDefault(); o.ok = false; GCH.clear(); GFAR.clear(); GLOW.clear(); gLeft = null; lastDraw = -1e9; });   // телефон отобрал видеокарту — возвращаемся к запечённой воде
  o.ok = true; o.time = null;
  o.draw = () => { if (!o.on() || !GIMG.water.naturalWidth) return; if (!tex) init();
    const T = ctx.getTransform(), W = ctx.canvas.width, H = ctx.canvas.height, k = Math.min(1, 1.5 / dpr), w = Math.round(W * k), h = Math.round(H * k), x0 = -T.e / T.a, y0 = -T.f / T.d, dx = W / T.a, dy = H / T.d;
    let see = false; for (let j = 0; j <= 14 && !see; j++) for (let i = 0; i <= 14; i++) { const a = Math.floor((x0 + dx * i / 14 - R[0]) / ST), b = Math.floor((y0 + dy * j / 14 - R[1]) / ST); if (a >= 0 && b >= 0 && a < NX && b < NY && FD[(b * NX + a) * 4] > -.9) { see = true; break; } } if (!see) return;   // воды на экране нет — не тратим ни кадра
    if (cv3.width !== w || cv3.height !== h) { cv3.width = w; cv3.height = h; } gl.viewport(0, 0, w, h); gl.uniform4f(uV, x0, y0, dx / w, dy / h); gl.uniform1f(uH, h); gl.uniform1f(ut, (o.time ?? performance.now() / 1000) % 3600); const s = hex3(WATER({ p: 'spring', a: 'autumn' }[gSeas] || 'summer').sand); gl.uniform3f(uS, s[0] / 255, s[1] / 255, s[2] / 255); gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cv3, 0, 0, W, H); ctx.restore(); };
  return window.LIVE = o;
})();

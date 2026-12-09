// La piazza viva: la foto d'apertura passa in WebGL — aria calda che vibra, una luce
// che scivola, onde dove passa il mouse. Se WebGL non c'è, resta la foto normale.
const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `
precision mediump float;
uniform sampler2D u_img; uniform vec2 u_res; uniform vec2 u_imgRes;
uniform float u_t; uniform vec2 u_mouse; uniform float u_forza; uniform float u_scroll; uniform float u_entra; uniform float u_moto;
varying vec2 v;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), u.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), u.x), u.y); }
vec2 cover(vec2 uv){ float rs = u_res.x/u_res.y, ri = u_imgRes.x/u_imgRes.y;
  vec2 s = rs < ri ? vec2(rs/ri, 1.) : vec2(1., ri/rs); return (uv - .5) * s + .5; }
void main(){
  vec2 uv = v;
  float z = 1.06 + (.025 * sin(u_t * .17) + (1. - u_entra) * .12) * u_moto + u_scroll * .14;
  uv = (uv - .5) / z + .5 + vec2(.008 * sin(u_t * .11) * u_moto, u_scroll * .06 + .01);
  uv += (vec2(n(uv * 5. + u_t * .13), n(uv * 5. - u_t * .11)) - .5) * .0045;
  vec2 asp = vec2(u_res.x / u_res.y, 1.);
  vec2 d = (v - u_mouse) * asp; float r = length(d);
  float onda = sin(r * 42. - u_t * 6.) * exp(-r * 6.) * u_forza;
  uv += (d / (r + 1e-4)) * onda * .011 / asp;
  vec2 c = cover(uv);
  float ab = .003 * u_forza * exp(-r * 3.5) + .0007;
  vec3 col = vec3(texture2D(u_img, c + vec2(ab, 0.)).r, texture2D(u_img, c).g, texture2D(u_img, c - vec2(ab, 0.)).b);
  col = mix(col, col * vec3(1.08, .97, .84), .6);
  vec2 lp = vec2(.82 + .12 * sin(u_t * .21), .78 + .06 * cos(u_t * .17));
  float luce = smoothstep(.75, 0., length((v - lp) * vec2(1.1, 1.)));
  col += vec3(1., .62, .34) * luce * .2;
  col += (h(v * u_res + fract(u_t) * 91.) - .5) * .06;
  col *= 1. - .38 * pow(length(v - .5) * 1.2, 2.2);
  col *= mix(.2, 1., u_entra);
  gl_FragColor = vec4(col, 1.);
}`;

export function accendiLuce(hero, img, { scroll: getScroll, moto: getMoto, entrata = true }) {
  const canvas = document.createElement("canvas");
  canvas.className = "hero-gl";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  // senza GPU vera (rendering software: SwiftShader, llvmpipe…) l'effetto costerebbe troppo: resta la foto
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gpu)) return null;

  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = (k) => gl.getUniformLocation(prog, k);
  const u = { res: U("u_res"), imgRes: U("u_imgRes"), t: U("u_t"), mouse: U("u_mouse"), forza: U("u_forza"), scroll: U("u_scroll"), entra: U("u_entra"), moto: U("u_moto") };

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch { return null; }
  gl.uniform2f(u.imgRes, img.naturalWidth, img.naturalHeight);

  hero.querySelector(".hero-foto").appendChild(canvas);

  let w = 0, hgt = 0;
  const misura = () => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = canvas.width = Math.round(hero.clientWidth * dpr);
    hgt = canvas.height = Math.round(hero.clientHeight * dpr);
    gl.viewport(0, 0, w, hgt);
    gl.uniform2f(u.res, w, hgt);
  };
  misura();
  addEventListener("resize", misura);

  let mx = .5, my = .5, tx = .5, ty = .5, forza = 0, entra = entrata ? 0 : 1, visibile = true;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width; ty = 1 - (e.clientY - r.top) / r.height;
    forza = Math.min(1, forza + .08);
  }, { passive: true });
  new IntersectionObserver(([v]) => { visibile = v.isIntersecting; if (visibile) requestAnimationFrame(frame); }).observe(hero);

  const t0 = performance.now();
  function frame(now) {
    if (!visibile || document.hidden) return;
    mx += (tx - mx) * .08; my += (ty - my) * .08;
    forza *= .965; entra = Math.min(1, entra + .012);
    gl.uniform1f(u.t, (now - t0) / 1000);
    gl.uniform2f(u.mouse, mx, my);
    gl.uniform1f(u.forza, forza);
    gl.uniform1f(u.scroll, getScroll());
    gl.uniform1f(u.entra, 1 - Math.pow(1 - entra, 3));
    gl.uniform1f(u.moto, getMoto() ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visibile) requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
  requestAnimationFrame(() => hero.classList.add("gl-pronto"));
  return canvas;
}

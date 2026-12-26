/* Home hero: the film plays once, then she keeps looking at the visitor's pointer, blinking and breathing. */
(() => {
  "use strict";
  const video = document.querySelector(".fh-204 > video");
  if (!video) return;
  const END = video.dataset.end, W = 1920, H = 1080;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { video.poster = END; return; }

  // Edges of the two eye openings and the irises, in pixels of the last frame.
  const at = (ox, oy, list) => list.map(([x, y]) => [ox + x / 5, oy + y / 5]);
  const eyes = [
    { c: [786.4, 396.2], r: 35.2, up: at(660, 325, [[225, 452], [262, 408], [300, 345], [340, 302], [400, 265], [480, 240], [560, 228], [640, 226], [720, 236], [800, 262], [880, 310], [950, 390], [1015, 512]]), low: at(660, 325, [[225, 453], [300, 468], [400, 474], [520, 474], [640, 470], [760, 470], [850, 472], [930, 485], [1015, 513]]) },
    { c: [1156.4, 390], r: 36.6, up: at(1060, 315, [[98, 531], [150, 430], [220, 340], [300, 285], [400, 248], [480, 240], [560, 242], [640, 258], [720, 285], [800, 335], [860, 400], [915, 467]]), low: at(1060, 315, [[98, 532], [180, 510], [280, 498], [400, 494], [560, 496], [700, 496], [820, 490], [880, 479], [915, 468]]) },
  ];
  const N = 48;
  const curve = (pts, x) => {
    let i = 0;
    while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
    const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    const slope = (a, b) => (b[1] - a[1]) / ((b[0] - a[0]) || 1), d = p[2][0] - p[1][0], t = (x - p[1][0]) / d;
    const m1 = slope(p[0], p[2]) * d, m2 = slope(p[1], p[3]) * d;
    return (2 * t ** 3 - 3 * t * t + 1) * p[1][1] + (t ** 3 - 2 * t * t + t) * m1 + (3 * t * t - 2 * t ** 3) * p[2][1] + (t ** 3 - t * t) * m2;
  };
  const edges = new Float32Array(N * 4);
  eyes.forEach((e, k) => {
    e.x0 = e.up[0][0]; e.x1 = e.up[e.up.length - 1][0];
    for (let i = 0; i < N; i++) { const x = e.x0 + (e.x1 - e.x0) * i / (N - 1), low = curve(e.low, x); edges.set([Math.min(curve(e.up, x), low), low], (k * N + i) * 2); }
  });

  const FRAG = `#version 300 es
precision highp float;
out vec4 o; in vec2 uv;
uniform sampler2D pic; uniform vec2 K[${N * 2}]; uniform vec2 gaze, head; uniform float blink, t, on;
const vec2 S = vec2(1920., 1080.);
vec3 pick(vec2 p) { return texture(pic, p / S).rgb; }
vec2 edge(int k, float x0, float x1, float x) { float f = clamp((x - x0) / (x1 - x0), 0., 1.) * ${N - 1}.; int i = min(int(f), ${N - 2}); return mix(K[k * ${N} + i], K[k * ${N} + i + 1], f - float(i)); }
vec3 iris(vec2 c, vec2 d) {
  vec3 a = pick(c + d), b = pick(c + vec2(d.y, -d.x) * (d.y > 0. ? 1. : -1.));
  return mix(a, b, smoothstep(19., 22., abs(d.y)));
}
vec3 eye(int k, vec2 c, float r, float x0, float x1, vec2 p, vec3 base) {
  if (p.x <= x0 || p.x >= x1 || abs(p.y - c.y) > 75.) return base;
  vec2 e = edge(k, x0, x1, p.x); float gap = e.y - e.x, top = e.x - 30.;
  float shut = clamp(max(blink, max(gaze.y, 0.) * .022), 0., 1.), lid = e.x + gap * shut;
  if (p.y > e.y) return base;
  vec3 col = base;
  float inside = smoothstep(-.4, 1.2, p.y - e.x) * smoothstep(-.4, 1.2, e.y - p.y);
  if (inside > 0.) {
    vec3 ball = base; vec2 d0 = p - c; float r0 = length(d0);
    if (r0 < r + 5.) {
      float xl = c.x - r - 6., xr = c.x + r + 6.;
      vec3 a = pick(vec2(xl, clamp(p.y, edge(k, x0, x1, xl).x + 5., edge(k, x0, x1, xl).y - 5.))), b = pick(vec2(xr, clamp(p.y, edge(k, x0, x1, xr).x + 5., edge(k, x0, x1, xr).y - 5.)));
      ball = mix(base, mix(a, b, smoothstep(xl, xr, p.x)), smoothstep(r + 5., r + 1., r0));
    }
    vec2 d = d0 - gaze; float rr = length(d);
    vec3 ir = iris(c, d) * (1. + .07 * sin(t * 1.7));
    float moved = smoothstep(0., 3., length(gaze));
    ir *= mix(1., mix(.62, 1., smoothstep(0., 9., p.y - lid)), moved);
    ball = mix(ball, ir, smoothstep(r + 1.2, r - 1.6, rr));
    col = mix(base, ball, inside);
  }
  if (shut > .001 && p.y > top && p.y < lid + 1.) {
    float rim = 11., y = p.y > lid - rim ? p.y - (lid - e.x) : top + (p.y - top) * (e.x - rim - top) / max(lid - rim - top, 1.);
    vec3 skin = pick(vec2(p.x, y)); skin *= 1. - .16 * shut * smoothstep(top, lid, p.y);
    col = mix(col, skin, smoothstep(lid + 1., lid - .6, p.y));
  }
  return col;
}
void main() {
  vec2 p = uv * S;
  float w = smoothstep(1.22, .30, length((p - vec2(965., 470.)) / vec2(400., 580.)));
  vec2 n = p - vec2(968., 590.);
  p -= on * (head * vec2(15., 9.) * w + head * vec2(6., 4.) * exp(-dot(n, n) / 19000.));
  p.y -= on * w * 1.8 * sin(t * 1.25);
  p += on * (1. - w) * 2.6 * vec2(sin(t * .8 + p.y * .008 + p.x * .003), .6 * sin(t * .65 + p.x * .009));
  p = clamp(p, vec2(1.), S - 1.);
  vec3 c = pick(p);
  c = eye(0, vec2(${eyes[0].c}), ${eyes[0].r.toFixed(2)}, ${eyes[0].x0.toFixed(2)}, ${eyes[0].x1.toFixed(2)}, p, c);
  c = eye(1, vec2(${eyes[1].c.map((v) => v.toFixed(2))}), ${eyes[1].r.toFixed(2)}, ${eyes[1].x0.toFixed(2)}, ${eyes[1].x1.toFixed(2)}, p, c);
  o = vec4(c, 1.);
}`;
  const VERT = "#version 300 es\nout vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(uv.x * 2. - 1., 1. - uv.y * 2., 0, 1); }";

  let canvas, gl, loc, running = false, visible = true, ended = false, raf = 0, begun = 0, last = 0;
  const gaze = { x: 0, y: 0 }, head = { x: 0, y: 0 }, want = { x: 0, y: 0 };
  let movedAt = -1e9, nextBlink = 0, blinkAt = -1e9, glanceAt = 0;

  const load = () => new Promise((done, fail) => { const img = new Image(); img.onload = () => done(img); img.onerror = fail; img.src = END; });
  const build = (img) => {
    canvas = document.createElement("canvas");
    // No larger than it is shown, so that older graphics cards keep up.
    canvas.width = Math.round(Math.min(1440, Math.max(960, video.clientWidth))); canvas.height = Math.round(canvas.width * H / W);
    canvas.setAttribute("aria-hidden", "true");
    gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    loc = (name) => gl.getUniformLocation(prog, name);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.uniform2fv(loc("K"), edges);
    loc = Object.fromEntries(["gaze", "head", "blink", "t", "on"].map((k) => [k, gl.getUniformLocation(prog, k)]));
    canvas.addEventListener("webglcontextlost", () => { running = false; cancelAnimationFrame(raf); canvas.remove(); });
    video.after(canvas);
    return true;
  };

  // Where the middle of her eyes is on the screen, given how the picture is cropped.
  const look = (x, y) => {
    const b = canvas.getBoundingClientRect(), s = Math.max(b.width / W, b.height / H);
    const [px, py] = getComputedStyle(canvas).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const ex = b.left + (b.width - W * s) * px + 971 * s, ey = b.top + (b.height - H * s) * py + 393 * s;
    want.x = Math.tanh((x - ex) / (innerWidth * .30)); want.y = Math.tanh((y - ey) / (innerHeight * .42));
    movedAt = performance.now();
  };
  addEventListener("pointermove", (e) => { if (canvas) look(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", (e) => { if (canvas) look(e.clientX, e.clientY); }, { passive: true });

  const shut = (now) => {
    const a = now - blinkAt;
    if (a < 85) return a / 85; if (a < 125) return 1; if (a < 310) { const k = 1 - (a - 125) / 185; return k * k * (3 - 2 * k); }
    return 0;
  };
  // Thirty pictures a second are enough. If the computer struggles, draw fewer pixels, then hold still.
  const menu = document.getElementsByClassName("aics-mega-trigger-wrap");
  let ticks = 0, tickStart = 0, eased = 0;
  const watchLoad = (now) => {
    if (!ticks++) { tickStart = now; return true; }
    if (ticks < 45) return true;
    const average = (now - tickStart) / (ticks - 1); ticks = 0;
    if (average < 40) return true;
    if (++eased > 2) { running = false; ended = false; return false; }
    canvas.width = Math.round(canvas.width * .66); canvas.height = Math.round(canvas.width * H / W);
    return true;
  };
  const frame = (now) => {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (!watchLoad(now)) { cancelAnimationFrame(raf); return; }
    if (now - last < 30 || (menu[0] && menu[0].classList.contains("is-open"))) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    // With no pointer for a while she looks at the visitor, with a small glance now and then.
    if (now - movedAt > 5000 && now > glanceAt) {
      const away = want.x === 0 && want.y === 0 && Math.random() < .55;
      want.x = away ? (Math.random() - .5) * 1.1 : 0; want.y = away ? (Math.random() - .4) * .5 : 0;
      glanceAt = now + (away ? 900 + Math.random() * 900 : 2200 + Math.random() * 2600);
    }
    if (now > nextBlink) { blinkAt = now; nextBlink = now + (Math.random() < .16 ? 420 : 2300 + Math.random() * 3200); }
    const quick = 1 - Math.exp(-dt / .075), slow = 1 - Math.exp(-dt / .42);
    gaze.x += (want.x - gaze.x) * quick; gaze.y += (want.y - gaze.y) * quick;
    head.x += (want.x - head.x) * slow; head.y += (want.y - head.y) * slow;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(loc.gaze, gaze.x * 20, gaze.y * (gaze.y > 0 ? 9 : 10));
    gl.uniform2f(loc.head, head.x, head.y);
    gl.uniform1f(loc.blink, shut(now)); gl.uniform1f(loc.t, now / 1000 % 6283);
    gl.uniform1f(loc.on, Math.min(1, (now - begun) / 1600));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const run = () => {
    const go = ended && canvas && canvas.isConnected && visible && !document.hidden;
    if (go && !running) { running = true; ticks = 0; last = performance.now(); raf = requestAnimationFrame(frame); }
    if (!go) { running = false; cancelAnimationFrame(raf); }
  };
  let picture;
  const ready = () => picture ??= load();
  video.addEventListener("playing", () => ready().catch(() => { picture = null; }), { once: true });
  const alive = async () => {
    try {
      const img = await ready();
      if (canvas || !build(img)) return;
      ended = true; begun = performance.now(); nextBlink = begun + 1300; glanceAt = begun + 2500;
      run(); requestAnimationFrame(() => requestAnimationFrame(() => canvas.classList.add("is-live")));
    } catch { /* The film's last frame stays in place. */ }
  };
  video.addEventListener("ended", alive, { once: true });
  // If the film cannot be read, try twice more, then go straight to the living picture.
  let tries = 0;
  const film = video.getAttribute("src");
  const failed = () => {
    if (ended) return;
    if (++tries > 2) { alive(); return; }
    setTimeout(() => { video.src = `${film}&try=${tries}`; if (visible) video.play().catch(() => {}); }, 400 * tries);
  };
  video.addEventListener("error", failed);
  if (video.error) failed();
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (!ended && !video.ended) { if (visible) video.play().catch(() => {}); else video.pause(); }
    run();
  }, { threshold: .1 }).observe(video);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible && !ended && !video.ended) video.play().catch(() => {}); run(); });
})();

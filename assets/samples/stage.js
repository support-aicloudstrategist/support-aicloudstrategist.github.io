/* Draws one full-canvas picture on the graphics chip. While things move it draws at most 30 light frames a second.
   When nothing moves it builds one fully smooth picture and then stops working until something changes. */
window.stage = (canvas, fragment, { max = 1.5, alpha = false } = {}) => {
  const gl = canvas.getContext("webgl", { alpha, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const program = (src) => { const p = gl.createProgram(); gl.attachShader(p, make(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}")); gl.attachShader(p, make(gl.FRAGMENT_SHADER, "precision highp float;uniform vec2 R;\n" + src)); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); return p; };
  const main = program("uniform vec2 J;\n" + fragment);
  // Smooths stair-step edges while the picture is moving.
  const show = program(`uniform sampler2D S; uniform float K; float l(vec4 c){return dot(c.rgb,vec3(.3,.59,.11));}
  void main(){ vec2 p=1./R,u=gl_FragCoord.xy*p; vec4 m=texture2D(S,u); if(K<.5){gl_FragColor=m;return;}
  float a=l(texture2D(S,u+vec2(-1,-1)*p)),b=l(texture2D(S,u+vec2(1,-1)*p)),c=l(texture2D(S,u+vec2(-1,1)*p)),d=l(texture2D(S,u+p)),e=l(m),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));
  vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); float r=max((a+b+c+d)*.03,.008); g=clamp(g/(min(abs(g.x),abs(g.y))+r),-8.,8.)*p;
  vec4 A=.5*(texture2D(S,u-g/6.)+texture2D(S,u+g/6.)),B=A*.5+.25*(texture2D(S,u-g*.5)+texture2D(S,u+g*.5)); float k=l(B); gl_FragColor=k<lo||k>hi?A:B; }`);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const at = {}, loc = (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(main, n))), old = {};
  const smooth = (w) => [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  gl.activeTexture(gl.TEXTURE1); const film = gl.createTexture(), box = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, film); smooth();
  let q = .8, tick = 0, last = 0, on = false, dirty = true, n = 0, W = 0, H = 0; const still = 16, px = new Uint8Array(4);
  const size = (k) => {
    const r = Math.min(max, devicePixelRatio || 1) * k, w = Math.max(1, Math.round(canvas.clientWidth * r)), h = Math.max(1, Math.round(canvas.clientHeight * r)); if (W === w && H === h) return;
    W = canvas.width = w; H = canvas.height = h; gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, film); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, box); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, film, 0); n = 0;
  };
  const pass = (moving) => {
    size(moving ? q : 1); gl.useProgram(main); gl.uniform2f(loc("R"), W, H); if (moving) n = 0;
    const jx = moving ? 0 : ((n * .7549) % 1) - .5, jy = moving ? 0 : ((n * .5698) % 1) - .5; gl.uniform2f(loc("J"), jx, jy); gl.uniform1f(loc("tm"), (tick % 97) / 9.7);
    gl.bindFramebuffer(gl.FRAMEBUFFER, box); if (n) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (n + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.BLEND); n++;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(show); gl.uniform2f(gl.getUniformLocation(show, "R"), W, H); gl.uniform1i(gl.getUniformLocation(show, "S"), 1); gl.uniform1f(gl.getUniformLocation(show, "K"), n < 3 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const self = {
    set(o) { gl.useProgram(main); for (const k in o) { const v = o[k], a = typeof v === "number" ? [v] : v; if (old[k] && a.every((x, i) => Math.abs(x - old[k][i]) < 6e-4)) continue; old[k] = [...a]; dirty = true; gl[`uniform${a.length}fv`](loc(k), a); } },
    planes(k, v) { gl.useProgram(main); gl.uniform4fv(loc(k + "[0]"), v); },
    picture(source) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, self.t || (self.t = gl.createTexture())); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); smooth(); dirty = true; },
    draw() { tick++; n = 0; for (let i = 0; i < 6; i++) pass(false); },
    run(fn) {
      const frame = (t) => {
        if (!on) return; requestAnimationFrame(frame);
        if (t - last < 30) return; const dt = Math.min(.05, (t - last) / 1000); last = t; fn(t / 1000, dt);
        const moving = dirty; dirty = false; if (!moving && n >= still) return; tick++;
        const s = performance.now(); pass(moving);
        if (moving && tick % 12 === 0) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const cost = performance.now() - s; self.cost = cost; if (cost > 22 && q > .5) q *= .88; else if (cost < 9 && q < .99) q = Math.min(1, q * 1.08); }
      };
      new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(frame); }).observe(canvas); addEventListener("resize", () => { dirty = true; });
    },
    info: () => ({ q, n, cost: self.cost, W, H }),
  };
  return (canvas.stage = self);
};

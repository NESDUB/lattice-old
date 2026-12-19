// WebGL2 endless-canvas renderer. Pass 1 casts one ray per pixel using the
// camera basis exported by `ChainCamera.ray_basis` (the same formula as the
// core's `screen_to_plane`, checked in bindings/tests/parity.test.mjs) onto an
// unbounded plane: a flat void in the theme's canvas colour, a procedural
// world-aligned dot grid, and the transparent map ink composited on top.
// Optical depth goes to alpha. Pass 2 applies depth of field from a lookup
// table sampled from the core's `Focus::blur_at_depth`, so the curve is not
// re-implemented here. Provisional (Phase 6).

const VS = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

const FS_SHEET = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes;      // physical pixels
uniform float uDpr;
uniform vec3 uT, uR, uD, uB;
uniform float uDist, uZoom, uPersp, uPlaneZ;
uniform sampler2D uInk; // premultiplied map ink, transparent elsewhere
uniform vec4 uRect;     // ink texture x, y, w, h in world units
uniform vec3 uVoid;     // canvas role
uniform vec4 uGrid;     // rgb, opacity
uniform vec2 uGridSize; // step, dot diameter (world units)
uniform float uFar;

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;
  vec2 px = frag - 0.5 * uRes / uDpr;
  vec3 org, dir;
  if (uPersp > 0.5) {
    float f = uDist * uZoom;
    org = uT + uB * uDist;
    dir = uR * (px.x / f) + uD * (px.y / f) - uB;
  } else {
    org = uT + uR * (px.x / uZoom) + uD * (px.y / uZoom) + uB * uDist;
    dir = -uB;
  }
  float t = abs(dir.z) < 1e-9 ? -1.0 : (uPlaneZ - org.z) / dir.z;
  if (t <= 0.0) { o = vec4(uVoid, uFar); return; }
  vec2 hit = (org + dir * t).xy;

  // Endless world-aligned dot grid, faded out before it can alias.
  vec2 cell = hit / uGridSize.x;
  vec2 d = (fract(cell + 0.5) - 0.5) * uGridSize.x;
  float aa = max(length(fwidth(hit)), 1e-4);
  float r = 0.5 * uGridSize.y;
  float dot_ = 1.0 - smoothstep(r - aa * 0.5, r + aa * 0.5, length(d));
  float fade = clamp(1.0 - aa / (uGridSize.x * 0.18), 0.0, 1.0);
  vec3 col = mix(uVoid, uGrid.rgb, dot_ * uGrid.a * fade);

  vec2 uv = (hit - uRect.xy) / uRect.zw;
  if (all(greaterThanEqual(uv, vec2(0.0))) && all(lessThanEqual(uv, vec2(1.0)))) {
    vec4 ink = texture(uInk, uv);
    col = col * (1.0 - ink.a) + ink.rgb;
  }
  o = vec4(col, t);
}`;

const FS_FOCUS = `#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D uImg;
uniform sampler2D uLut;   // R32F, width N: blur radius (logical px) over [uNear, uFar]
uniform vec2 uRes;
uniform float uDpr, uNear, uFar, uEnabled;
uniform int uN;

float blurAt(float d) {
  if (uEnabled < 0.5) return 0.0;
  float x = clamp((d - uNear) / (uFar - uNear), 0.0, 1.0) * float(uN - 1);
  int i = int(floor(x));
  int j = min(i + 1, uN - 1);
  float a = texelFetch(uLut, ivec2(i, 0), 0).r;
  float b = texelFetch(uLut, ivec2(j, 0), 0).r;
  return mix(a, b, x - float(i)) * uDpr;
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec4 c0 = texture(uImg, uv);
  float r0 = blurAt(c0.a);
  vec3 sum = c0.rgb;
  float wsum = 1.0;
  if (r0 > 0.35) {
    const int N = 28;
    for (int k = 0; k < N; k++) {
      float fk = float(k) + 0.5;
      float rad = sqrt(fk / float(N)) * r0;
      float ang = fk * 2.39996323;
      vec2 off = vec2(cos(ang), sin(ang)) * rad / uRes;
      vec4 s = texture(uImg, uv + off);
      // Sharper samples in front must not smear into a blurred background.
      float w = clamp(blurAt(s.a) / max(rad, 1e-3), 0.0, 1.0);
      sum += s.rgb * w;
      wsum += w;
    }
  }
  o = vec4(sum / wsum, 1.0);
}`;

export function createPaper(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false, alpha: false });
  if (!gl) throw new Error('WebGL2 is not available in this browser.');
  const floatTargets = !!gl.getExtension('EXT_color_buffer_float');
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');

  const sheet = program(gl, VS, FS_SHEET);
  const focus = program(gl, VS, FS_FOCUS);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const ink = gl.createTexture();
  const lut = gl.createTexture();
  let lutSize = 0;
  let rect = null;
  let fbo = null;
  let target = null;
  let size = [0, 0];

  function ensureTarget(w, h) {
    if (!floatTargets || (size[0] === w && size[1] === h && fbo)) return;
    if (target) gl.deleteTexture(target);
    if (fbo) gl.deleteFramebuffer(fbo);
    target = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, target);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, target, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    size = [w, h];
  }

  return {
    maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
    depthOfField: floatTargets,
    /** Upload the printed sheet and its world rectangle. */
    setInk(source, worldRect) {
      rect = worldRect;
      gl.bindTexture(gl.TEXTURE_2D, ink);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      if (aniso) {
        gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      }
    },
    /** Blur radii (logical px) sampled by the core over [near, far]. */
    setBlurTable(values) {
      lutSize = values.length;
      gl.bindTexture(gl.TEXTURE_2D, lut);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, lutSize, 1, 0, gl.RED, gl.FLOAT, Float32Array.from(values));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    },
    /**
     * Draw one frame. `basis` is `ChainCamera.ray_basis()`; `lutRange` is the
     * [near, far] the blur table was sampled over.
     */
    render({ basis, dpr, voidColor, grid, focusEnabled, lutRange }) {
      if (!rect) return;
      const w = canvas.width;
      const h = canvas.height;
      const useFocus = floatTargets && focusEnabled && lutSize > 1;
      if (useFocus) ensureTarget(w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, useFocus ? fbo : null);
      gl.viewport(0, 0, w, h);
      gl.useProgram(sheet.p);
      const u = sheet.u;
      gl.uniform2f(u.uRes, w, h);
      gl.uniform1f(u.uDpr, dpr);
      gl.uniform3f(u.uT, basis[0], basis[1], basis[2]);
      gl.uniform3f(u.uR, basis[3], basis[4], basis[5]);
      gl.uniform3f(u.uD, basis[6], basis[7], basis[8]);
      gl.uniform3f(u.uB, basis[9], basis[10], basis[11]);
      gl.uniform1f(u.uDist, basis[12]);
      gl.uniform1f(u.uZoom, basis[13]);
      gl.uniform1f(u.uPersp, basis[14]);
      gl.uniform1f(u.uPlaneZ, basis[15]);
      gl.uniform4f(u.uRect, rect.x, rect.y, rect.w, rect.h);
      gl.uniform3f(u.uVoid, voidColor[0] / 255, voidColor[1] / 255, voidColor[2] / 255);
      gl.uniform4f(u.uGrid, grid.color[0] / 255, grid.color[1] / 255, grid.color[2] / 255, grid.opacity);
      gl.uniform2f(u.uGridSize, grid.step, grid.dotDiameter);
      gl.uniform1f(u.uFar, lutRange ? lutRange[1] : 1e5);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ink);
      gl.uniform1i(u.uInk, 0);
      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!useFocus) return;

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(focus.p);
      const f = focus.u;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, target);
      gl.uniform1i(f.uImg, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, lut);
      gl.uniform1i(f.uLut, 1);
      gl.uniform2f(f.uRes, w, h);
      gl.uniform1f(f.uDpr, dpr);
      gl.uniform1f(f.uNear, lutRange[0]);
      gl.uniform1f(f.uFar, lutRange[1]);
      gl.uniform1f(f.uEnabled, 1);
      gl.uniform1i(f.uN, lutSize);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}

function program(gl, vs, fs) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'p');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

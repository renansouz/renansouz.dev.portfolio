/**
 * Revelação líquida do retrato (WebGL puro, sem dependências).
 * Um rastro do cursor é desenhado num canvas 2D pequeno; o shader usa esse rastro,
 * deforma a borda com ruído animado e refrata a foto perto da borda.
 * Carregado sob demanda pelo Portrait, só em telas com mouse e sem reduced-motion.
 */

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D uPhoto;
uniform sampler2D uTrail;
uniform float uTime;
uniform vec2 uAspect;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  vec2 q = uv * uAspect * 4.0;
  float n = fbm(q + vec2(uTime * 0.18, -uTime * 0.12));
  float n2 = fbm(q * 1.7 - vec2(uTime * 0.1, uTime * 0.21));

  float trail = texture2D(uTrail, uv + (vec2(n, n2) - 0.5) * 0.05).a;
  float field = trail + (n - 0.5) * 0.55;
  float m = smoothstep(0.43, 0.47, field);
  float edge = smoothstep(0.36, 0.45, field) * (1.0 - smoothstep(0.45, 0.56, field));

  // refração: a foto escorre perto da borda e ondula de leve por dentro
  vec2 disp = (vec2(n2, n) - 0.5) * (0.045 * edge + 0.006 * m);
  vec4 c = texture2D(uPhoto, uv + disp);
  float r = texture2D(uPhoto, uv + disp * 1.9 + vec2(0.004, 0.0) * edge).r;
  float b = texture2D(uPhoto, uv + disp * 0.4 - vec2(0.004, 0.0) * edge).b;
  vec3 col = vec3(r, c.g, b);

  // brilho fino na borda, como menisco de líquido
  col += vec3(0.85, 0.95, 1.0) * smoothstep(0.6, 1.0, edge) * m * 0.22;

  float a = c.a * m;
  gl_FragColor = vec4(col * a, a);
}
`;

export type LiquidReveal = {
  pointer: (x: number, y: number) => void;
  active: (on: boolean) => void;
  destroy: () => void;
};

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

export async function createLiquidReveal(canvas: HTMLCanvasElement, src: string): Promise<LiquidReveal | null> {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;

  const img = await loadImage(src).catch(() => null);
  if (!img) return null;

  const shader = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const texture = (unit: number, source: TexImageSource) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return t;
  };

  // rastro: canvas pequeno, o shader suaviza o resto
  const trail = document.createElement("canvas");
  trail.width = 144;
  trail.height = 180;
  const tx = trail.getContext("2d")!;

  texture(0, img);
  const trailTex = texture(1, trail);
  gl.uniform1i(gl.getUniformLocation(prog, "uPhoto"), 0);
  gl.uniform1i(gl.getUniformLocation(prog, "uTrail"), 1);
  const uTime = gl.getUniformLocation(prog, "uTime");
  gl.uniform2f(gl.getUniformLocation(prog, "uAspect"), 1, img.height / img.width);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  const ro = new ResizeObserver(() => {
    resize();
    if (!raf) draw(performance.now());
  });
  ro.observe(canvas);
  resize();

  const target = { x: 0.5, y: 0.35 };
  const pos = { x: 0.5, y: 0.35 };
  let on = false;
  let radius = 0;
  let energy = 0;
  let raf = 0;
  const t0 = performance.now();

  const blob = (x: number, y: number, r: number) => {
    const g = tx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(0.5, "rgba(0,0,0,0.7)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    tx.fillStyle = g;
    tx.beginPath();
    tx.arc(x, y, r, 0, Math.PI * 2);
    tx.fill();
  };

  const draw = (now: number) => {
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const frame = (now: number) => {
    radius += ((on ? 1 : 0) - radius) * (on ? 0.09 : 0.12);

    // o rastro some devagar, como líquido assentando
    tx.globalCompositeOperation = "destination-out";
    tx.fillStyle = "rgba(0,0,0,0.075)";
    tx.fillRect(0, 0, trail.width, trail.height);
    tx.globalCompositeOperation = "source-over";

    const px = pos.x, py = pos.y;
    pos.x += (target.x - pos.x) * 0.2;
    pos.y += (target.y - pos.y) * 0.2;
    const r = radius * trail.width * 0.2;
    if (r > 0.5) {
      const steps = Math.min(8, Math.ceil(Math.hypot(pos.x - px, pos.y - py) * trail.width / 3) + 1);
      for (let i = 1; i <= steps; i++) {
        const k = i / steps;
        blob((px + (pos.x - px) * k) * trail.width, (py + (pos.y - py) * k) * trail.height, r);
      }
    }

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, trailTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trail);
    draw(now);

    energy = on ? 90 : energy - 1;
    raf = energy > 0 ? requestAnimationFrame(frame) : 0;
  };

  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  return {
    pointer(x, y) {
      target.x = x;
      target.y = y;
      if (!on && radius < 0.02) {
        pos.x = x;
        pos.y = y;
      }
    },
    active(v) {
      on = v;
      if (v) energy = 90;
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

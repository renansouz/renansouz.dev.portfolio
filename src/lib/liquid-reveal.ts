/**
 * Revelação líquida do retrato (WebGL puro, sem dependências).
 *
 * Campo de "tinta": cada movimento do mouse solta várias gotas que herdam a
 * velocidade do cursor, seguem andando com inércia, esticam na direção do
 * movimento e encolhem até sumir. No canvas 2D elas se somam (metaball/gooey).
 * O shader corta esse campo com borda ondulada e rasga em faixas horizontais
 * que se deslocam conforme a velocidade, como tinta escorrendo. Parou o mouse,
 * a velocidade volta a zero, as faixas se realinham e a mancha some.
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
uniform vec2 uVel;
uniform float uAspect;

float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x),
             mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec2 q = vec2(uv.x, uv.y * uAspect);

  // faixas horizontais de altura irregular, com a borda entre elas ondulando
  float rows = 16.0;
  float wob = (noise(vec2(q.x * 3.0 + uTime * 0.4, q.y * 2.0)) - 0.5) * 0.9;
  float band = floor(uv.y * rows + wob);
  float r = hash(band) - 0.5;

  // cada faixa anda um tanto diferente na direção do movimento
  vec2 shift = uVel * (0.5 + r * 3.0);
  vec2 tuv = uv - shift;

  float n = noise(q * 7.0 + vec2(uTime * 0.6, -uTime * 0.5));
  float field = texture2D(uTrail, tuv).a + (n - 0.5) * 0.22;
  float m = smoothstep(0.47, 0.53, field);

  // a foto escorre junto, mas bem menos que a máscara: sem fantasma quando para
  vec4 c = texture2D(uPhoto, uv - shift * 0.35);
  float a = c.a * m;
  gl_FragColor = vec4(c.rgb * a, a);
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

type Drop = { x: number; y: number; vx: number; vy: number; r: number; life: number; decay: number };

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

  // campo da tinta: canvas pequeno, o shader suaviza o resto
  const trail = document.createElement("canvas");
  trail.width = 200;
  trail.height = 250;
  const tx = trail.getContext("2d")!;
  const W = trail.width, H = trail.height;

  texture(0, img);
  const trailTex = texture(1, trail);
  gl.uniform1i(gl.getUniformLocation(prog, "uPhoto"), 0);
  gl.uniform1i(gl.getUniformLocation(prog, "uTrail"), 1);
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uVel = gl.getUniformLocation(prog, "uVel");
  gl.uniform1f(gl.getUniformLocation(prog, "uAspect"), img.height / img.width);

  let raf = 0;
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
    if (!raf) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  });
  ro.observe(canvas);
  resize();

  const target = { x: 0.5, y: 0.35 };
  const pos = { x: 0.5, y: 0.35 };
  const vel = { x: 0, y: 0 }; // velocidade suavizada, em px do campo por quadro
  let drops: Drop[] = [];
  let on = false;
  const t0 = performance.now();
  const R = W * 0.11;

  const blob = (d: Drop) => {
    const sp = Math.hypot(d.vx, d.vy);
    const k = Math.pow(d.life, 0.6);
    const r = d.r * (0.35 + 0.65 * k);
    const stretch = 1 + Math.min(sp / 2.2, 2.4); // estica na direção do movimento
    tx.save();
    tx.translate(d.x, d.y);
    tx.rotate(Math.atan2(d.vy, d.vx));
    tx.scale(stretch, 1 / Math.sqrt(stretch));
    const g = tx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(0,0,0,${0.95 * k})`);
    g.addColorStop(0.55, `rgba(0,0,0,${0.55 * k})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    tx.fillStyle = g;
    tx.beginPath();
    tx.arc(0, 0, r, 0, Math.PI * 2);
    tx.fill();
    tx.restore();
  };

  const frame = (now: number) => {
    // cursor com inércia
    const px = pos.x * W, py = pos.y * H;
    pos.x += (target.x - pos.x) * 0.22;
    pos.y += (target.y - pos.y) * 0.22;
    const x = pos.x * W, y = pos.y * H;
    const dx = x - px, dy = y - py;
    vel.x += (dx - vel.x) * 0.25;
    vel.y += (dy - vel.y) * 0.25;
    const d = Math.hypot(dx, dy);

    // várias gotas por trecho, espalhadas de lado, herdando a velocidade
    if (on && d > 0.3) {
      const n = Math.min(14, Math.ceil(d / 2.5) + 2);
      const nx = -dy / (d || 1), ny = dx / (d || 1);
      const sp = Math.min(d / 6, 1);
      for (let i = 0; i < n; i++) {
        const k = Math.random();
        const side = (Math.random() - 0.5) * R * (0.6 + sp);
        drops.push({
          x: px + dx * k + nx * side,
          y: py + dy * k + ny * side,
          vx: dx * (0.35 + Math.random() * 0.5),
          vy: dy * (0.35 + Math.random() * 0.5),
          r: R * (0.7 + Math.random() * 0.6) * (0.8 + sp * 0.5),
          life: 1,
          decay: 0.018 + Math.random() * 0.014,
        });
      }
      if (drops.length > 260) drops = drops.slice(-260);
    }

    tx.clearRect(0, 0, W, H);
    tx.globalCompositeOperation = "lighter";
    drops = drops.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.9; // a tinta desacelera
      p.vy *= 0.9;
      p.life -= p.decay;
      if (p.life <= 0) return false;
      blob(p);
      return true;
    });
    tx.globalCompositeOperation = "source-over";

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, trailTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, trail);
    // velocidade em unidades de uv, com teto para não rasgar demais
    const cap = (v: number) => Math.max(-0.1, Math.min(0.1, v));
    gl.uniform2f(uVel, cap((vel.x / W) * 2.2), cap((-vel.y / H) * 2.2));
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const moving = Math.hypot(vel.x, vel.y) > 0.02 || Math.hypot(target.x - pos.x, target.y - pos.y) > 0.0005;
    raf = drops.length > 0 || (on && moving) ? requestAnimationFrame(frame) : 0;
  };

  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  return {
    pointer(x, y) {
      target.x = x;
      target.y = y;
      if (!on && !raf) {
        pos.x = x;
        pos.y = y;
      }
      if (on) wake();
    },
    active(v) {
      on = v;
      wake();
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

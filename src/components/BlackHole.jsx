import { useEffect, useRef } from 'react';

/**
 * Hero black hole, rendered with a custom WebGL fragment shader.
 * Accretion disk with differential rotation + fbm streaks, doppler
 * brightening on the approaching side, a lensed photon ring, a black
 * event-horizon shadow, faint polar jets and orbiting particles.
 * The canvas is transparent so the fixed starfield shows through.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uCenter;
uniform float uScale;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.55;
  }
  return v;
}

void main() {
  vec2 p = (gl_FragCoord.xy * 2.0 - uRes) / min(uRes.x, uRes.y);
  p -= uCenter;
  p /= uScale;
  float t = uTime;

  float dist = length(p);

  // Ambient violet glow around the hole
  vec3 col = vec3(0.36, 0.16, 0.85) * exp(-dist * 1.55) * 0.55;
  col += vec3(0.10, 0.35, 0.95) * exp(-dist * 2.6) * 0.30;
  float alpha = clamp(exp(-dist * 1.55) * 0.85, 0.0, 1.0);

  // --- Accretion disk (tilted ellipse) ---
  float tilt = -0.16;
  mat2 rot = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt));
  vec2 rp = rot * p;
  vec2 q = vec2(rp.x, rp.y / 0.30);
  float r = length(q);
  float ang = atan(q.y, q.x);

  // Differential rotation: inner material orbits faster
  float swirl = ang + 2.4 / (r + 0.35) - t * (0.55 / (r + 0.45));
  vec2 nCoord = vec2(cos(swirl), sin(swirl)) * 1.6 + vec2(r * 3.4, -r * 2.2);
  float streaks = fbm(nCoord * 1.7 + vec2(0.0, t * 0.03));
  float fine = fbm(vec2(swirl * 3.0, r * 14.0 - t * 0.25));
  float texture_ = 0.35 + 0.85 * streaks + 0.35 * fine;

  float band = smoothstep(0.40, 0.58, r) * (1.0 - smoothstep(0.85, 1.75, r));
  // Doppler beaming: the side rotating towards us burns brighter
  float doppler = 0.72 + 0.85 * smoothstep(0.9, -0.9, q.x / max(r, 0.001));
  float diskI = band * texture_ * doppler;

  // Colour ramp: white-hot inner edge -> amber -> violet outer rim
  vec3 diskCol = mix(vec3(1.0, 0.98, 0.94), vec3(1.0, 0.62, 0.22), smoothstep(0.42, 0.78, r));
  diskCol = mix(diskCol, vec3(0.62, 0.30, 1.0), smoothstep(0.78, 1.55, r));

  // Far side of the disk is hidden behind the shadow; near side passes in front
  float shadowR = 0.335;
  float behind = step(0.0, rp.y);
  float occluded = behind * (1.0 - smoothstep(shadowR, shadowR + 0.05, dist));
  float diskVis = diskI * (1.0 - occluded);

  // --- Lensed halo: disk light bent over and under the shadow ---
  float halo = exp(-abs(dist - 0.455) * 9.0) * (0.35 + 0.65 * fbm(vec2(atan(p.y, p.x) * 2.0 - t * 0.2, dist * 6.0)));
  vec3 haloCol = mix(vec3(1.0, 0.72, 0.38), vec3(0.66, 0.36, 1.0), smoothstep(-0.4, 0.6, p.y));

  // --- Photon ring ---
  float ring = exp(-abs(dist - 0.358) * 55.0) * 1.6;

  // --- Polar jets ---
  float jet = exp(-abs(p.x + p.y * 0.16) * 16.0) * exp(-abs(p.y) * 1.15)
            * smoothstep(0.30, 0.55, abs(p.y)) * (0.5 + 0.5 * noise(vec2(p.y * 6.0 - t * 1.4, 3.7)));
  vec3 jetCol = vec3(0.45, 0.55, 1.0);

  // Composite back-to-front
  col += haloCol * halo * 0.85;
  col += jetCol * jet * 0.55;
  alpha = max(alpha, clamp(halo * 0.9 + jet * 0.6, 0.0, 1.0));

  // Event horizon: pure black, soft edge
  float shadow = 1.0 - smoothstep(shadowR - 0.012, shadowR + 0.012, dist);
  col = mix(col, vec3(0.0), shadow);
  alpha = max(alpha, shadow);

  // Near-side disk + photon ring in front of the shadow
  col += diskCol * diskVis * 1.25;
  col += vec3(1.0, 0.90, 0.78) * ring;
  alpha = max(alpha, clamp(diskVis * 1.4 + ring, 0.0, 1.0));

  // --- Orbiting particles caught in the disk plane ---
  for (int i = 0; i < 26; i++) {
    float fi = float(i);
    float seed = hash(vec2(fi, 7.31));
    float orbitR = 0.55 + seed * 1.05;
    float speed = 0.55 / (orbitR + 0.4);
    float a = seed * 6.2831 - t * speed;
    vec2 pos = vec2(cos(a) * orbitR, sin(a) * orbitR * 0.30);
    pos = rot * pos;
    float d = length(p - pos);
    float spark = exp(-d * d * 14000.0) * (0.6 + seed);
    // Particles behind the shadow disappear
    spark *= 1.0 - step(0.0, pos.y) * (1.0 - smoothstep(shadowR, shadowR + 0.04, length(pos)));
    col += mix(vec3(1.0, 0.80, 0.55), vec3(0.75, 0.55, 1.0), seed) * spark;
    alpha = max(alpha, clamp(spark, 0.0, 1.0));
  }

  // Filmic-ish tonemap so highlights roll off instead of clipping
  col = 1.0 - exp(-col * 1.35);
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
}
`;

export default function BlackHole({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false });
    if (!gl) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uCenter = gl.getUniformLocation(prog, 'uCenter');
    const uScale = gl.getUniformLocation(prog, 'uScale');

    let raf = 0;
    let visible = true;
    const start = performance.now();

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    }

    function frame(now) {
      resize();
      const w = canvas.width;
      const h = canvas.height;
      const minSide = Math.min(w, h);
      // Sit the hole right-of-centre on desktop, upper-centre on mobile
      const desktop = canvas.clientWidth >= 900;
      const cx = desktop ? (0.36 * w) / minSide : 0;
      const cy = desktop ? 0.04 : (0.42 * h) / minSide;
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, reduced ? 14 : (now - start) / 1000);
      gl.uniform2f(uCenter, cx, cy);
      gl.uniform1f(uScale, desktop ? 0.88 : 0.72);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!reduced && visible) raf = requestAnimationFrame(frame);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        const was = visible;
        visible = entry.isIntersecting;
        if (visible && !was && !reduced) raf = requestAnimationFrame(frame);
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}

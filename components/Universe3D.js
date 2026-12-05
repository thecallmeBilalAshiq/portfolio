'use client';

import { useEffect, useRef } from 'react';

// Living aurora in deep space: domain-warped light fields + two parallax star layers, rendered by
// one full-screen fragment shader at reduced resolution (soft light needs no more). Its palette
// blends to match whichever section is in the middle of the screen.

const VERT = `attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes, uMouse;
uniform float uTime, uScroll, uIntro, uVel;
uniform vec3 uC1, uC2, uC3;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
float stars(vec2 p, float density, float seed){
  vec2 g = p * density, id = floor(g), f = fract(g) - 0.5;
  float h = hash(id + seed);
  if (h < 0.93) return 0.0;
  vec2 o = vec2(hash(id + seed + 1.7), hash(id + seed + 9.1)) - 0.5;
  vec2 e = f - o * 0.6;
  e.y /= 1.0 + abs(uVel) * 0.22;                                 // warp streaks while scrolling fast
  float d = length(e);
  float tw = 0.55 + 0.45 * sin(uTime * (0.6 + h * 2.0) + h * 60.0);
  return smoothstep(0.16, 0.0, d) * tw * (h - 0.93) * 14.0;
}

float meteor(vec2 p, float seed){
  float k = uTime / 7.0 + seed, cyc = floor(k), ph = fract(k);
  if (ph > 0.14) return 0.0;
  vec2 dir = normalize(vec2(-1.0, -0.42));
  vec2 start = vec2(hash(vec2(cyc, seed)) * 1.4 - 0.2, 0.25 + hash(vec2(seed, cyc)) * 0.3);
  vec2 rel = p - (start + dir * (ph / 0.14) * 1.1);
  float along = dot(rel, -dir), across = abs(rel.x * dir.y - rel.y * dir.x);
  return step(0.0, along) * smoothstep(0.28, 0.0, along) * smoothstep(0.005, 0.0, across) * (1.0 - ph / 0.14);
}

void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.035;

  // aurora: slow domain warping, drifting with scroll (far layer) and leaning toward the pointer
  vec2 a = p * 1.25 + vec2(0.0, uScroll * 0.00012) + uMouse * 0.06;
  vec2 q = vec2(fbm(a + t), fbm(a - t + 5.2));
  vec2 r = vec2(fbm(a + 1.8 * q + vec2(1.7, 9.2) + t * 1.4), fbm(a + 1.8 * q + vec2(8.3, 2.8) - t * 1.1));
  float f = fbm(a + 2.2 * r);

  vec3 col = mix(uC1, uC2, smoothstep(0.25, 0.75, f));
  col = mix(col, uC3, smoothstep(0.55, 1.05, length(r) * f));
  float light = smoothstep(0.32, 0.95, f) * (0.55 + 0.45 * length(q));
  vec3 sky = vec3(0.012, 0.02, 0.05) + col * light * 0.7;

  // soft vignette keeps the edges deep and the reading area calm
  sky *= 1.0 - 0.45 * smoothstep(0.35, 1.25, length(p * vec2(0.85, 1.0)));

  // stars: far layer barely moves, near layer moves more -> depth when scrolling
  vec2 sp = gl_FragCoord.xy / uRes.y;
  sky += vec3(0.85, 0.86, 1.0) * stars(sp + vec2(0.0, uScroll * 0.00005), 70.0, 3.0) * 0.55;
  sky += vec3(1.0, 0.93, 0.88) * stars(sp + vec2(0.0, uScroll * 0.00016), 34.0, 11.0) * 0.8;

  sky += vec3(0.75, 0.92, 1.0) * (meteor(p, 0.0) + meteor(p, 0.47));   // shooting stars

  sky *= uIntro;
  sky += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;   // dither: no gradient banding
  gl_FragColor = vec4(sky, 1.0);
}`;

// one palette per section, cycled: [deep, mid, highlight]
const PALETTES = [
  [[0.04, 0.1, 0.32], [0.12, 0.42, 0.98], [0.2, 0.86, 1.0]], // electric blue
  [[0.12, 0.07, 0.38], [0.42, 0.3, 0.98], [0.3, 0.78, 1.0]], // violet nebula
  [[0.02, 0.17, 0.28], [0.06, 0.55, 0.72], [0.55, 0.92, 1.0]], // deep teal
  [[0.06, 0.07, 0.34], [0.28, 0.36, 0.98], [0.72, 0.52, 1.0]], // indigo
  [[0.03, 0.12, 0.36], [0.16, 0.5, 1.0], [0.62, 0.45, 1.0]], // cobalt
  [[0.16, 0.05, 0.36], [0.55, 0.26, 0.92], [0.24, 0.84, 1.0]], // aurora violet-cyan
]

export default function Universe3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl || gl.isContextLost()) return; // no WebGL: the CSS gradient on the canvas still shows

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    try {
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) {
      console.warn('Universe3D disabled:', e.message);
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(
      ['uRes', 'uMouse', 'uTime', 'uScroll', 'uIntro', 'uVel', 'uC1', 'uC2', 'uC3'].map((k) => [k, gl.getUniformLocation(prog, k)])
    );

    const scale = window.innerWidth < 768 ? 0.4 : 0.5;
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    // section centres, re-measured whenever the page height changes
    let marks = [];
    const measure = () => {
      marks = [...document.querySelectorAll('main section, footer')]
        .map((el) => el.getBoundingClientRect().top + window.scrollY + el.offsetHeight / 2)
        .sort((x, y) => x - y);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.documentElement);
    measure();

    const mouse = { x: 0, y: 0 }, cur = { x: 0, y: 0 }, vel = { v: 0, lastY: window.scrollY };
    const onPointer = (e) => {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = 0.5 - e.clientY / window.innerHeight;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    // palette for the section at the middle of the screen, blended toward the next one
    const target = () => {
      const mid = window.scrollY + window.innerHeight / 2;
      let i = 0;
      while (i < marks.length - 1 && marks[i + 1] < mid) i++;
      const next = marks[i + 1];
      const k = next === undefined ? 0 : Math.min(1, Math.max(0, (mid - marks[i]) / (next - marks[i])));
      const A = PALETTES[i % PALETTES.length], B = PALETTES[(i + 1) % PALETTES.length];
      return A.map((c, j) => c.map((v, n) => v + (B[j][n] - v) * k));
    };
    const pal = target();

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0, last = -1e9;
    const frame = (now) => {
      if (!still) raf = requestAnimationFrame(frame);
      // the light drifts slowly: ~30 fps looks identical and halves the GPU work (and battery drain)
      if (!still && now - last < 30) return;
      last = now;
      const t = (now - start) / 1000;
      const goal = target();
      pal.forEach((c, j) => c.forEach((v, n) => { c[n] = v + (goal[j][n] - v) * (still ? 1 : 0.04); }));
      cur.x += (mouse.x - cur.x) * 0.03;
      cur.y += (mouse.y - cur.y) * 0.03;
      gl.uniform1f(u.uTime, still ? 20 : t + 20);
      vel.v += (window.scrollY - vel.lastY - vel.v) * 0.2;
      vel.lastY = window.scrollY;
      gl.uniform1f(u.uScroll, window.scrollY);
      gl.uniform1f(u.uVel, still ? 0 : vel.v);
      gl.uniform1f(u.uIntro, still ? 1 : Math.min(1, t / 1.6));
      gl.uniform2f(u.uMouse, cur.x, cur.y);
      gl.uniform3fv(u.uC1, pal[0]);
      gl.uniform3fv(u.uC2, pal[1]);
      gl.uniform3fv(u.uC3, pal[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // reduced motion: one still frame, redrawn only when scrolling changes the section colours
    const onScrollStill = () => frame(performance.now());
    if (still) window.addEventListener('scroll', onScrollStill, { passive: true });
    raf = requestAnimationFrame(frame);
    // a dead canvas paints white; hide it so the dark page background shows instead
    const onLost = (e) => { e.preventDefault(); cancelAnimationFrame(raf); canvas.style.visibility = 'hidden'; };
    canvas.addEventListener('webglcontextlost', onLost);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('webglcontextlost', onLost);
      window.removeEventListener('scroll', onScrollStill);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="universe-3d" aria-hidden="true" />;
}
